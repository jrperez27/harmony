using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Collections.Concurrent;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Server.Kestrel.Https;

var root = Environment.GetEnvironmentVariable("DTR_HOME") ?? AppContext.BaseDirectory;
var htmlPath = Path.GetFullPath(Environment.GetEnvironmentVariable("DTR_HTML") ?? Path.Combine(root, "ISUFST-DTR.html"));
var storePath = Path.GetFullPath(Environment.GetEnvironmentVariable("DTR_DATA_FILE") ?? Path.Combine(root, "data", "server-snapshot.json"));
var accountSessionsPath = Path.ChangeExtension(storePath, ".active-user-sessions.json");
var pfxPath = Environment.GetEnvironmentVariable("DTR_TLS_PFX") ?? "";
var tlsPassword = Environment.GetEnvironmentVariable("DTR_TLS_PASSWORD");
var syncKey = Environment.GetEnvironmentVariable("DTR_SYNC_KEY") ?? "";
var port = int.TryParse(Environment.GetEnvironmentVariable("DTR_PORT"), out var parsedPort) ? parsedPort : 8443;
const long maxBodySize = 128L * 1024 * 1024;

if (syncKey.Length != 8 || syncKey.Any(character => character < '0' || character > '9'))
    throw new InvalidOperationException("DTR_SYNC_KEY must contain exactly eight digits.");
if (!File.Exists(pfxPath)) throw new FileNotFoundException("Set DTR_TLS_PFX to an HTTPS certificate in PFX format.", pfxPath);
if (!File.Exists(htmlPath)) throw new FileNotFoundException("Attendance HTML file not found.", htmlPath);

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = maxBodySize;
    options.Listen(IPAddress.Any, port, listen => listen.UseHttps(pfxPath, tlsPassword));
});
var app = builder.Build();
var gate = new SemaphoreSlim(1, 1);
var state = ReadStore(storePath);
var syncKeyFailures = new ConcurrentDictionary<string, (int Count, long WindowStarted, long LockedUntil)>(StringComparer.Ordinal);
var accountSessions = ReadActiveUserSessions(accountSessionsPath);
var accountSessionsGate = new SemaphoreSlim(1, 1);

IResult? RequireSyncKey(HttpContext context)
{
    if (IsSyncKeyLocked(context)) return SyncKeyRateLimited(context);
    if (!HasValidKey(context, syncKey))
    {
        RecordSyncKeyFailure(context);
        return Results.Json(new { error = "A valid eight-digit LAN sync key is required." }, statusCode: 401);
    }
    ClearSyncKeyFailures(context);
    return null;
}

async Task<JsonObject?> ReadObjectBody(HttpContext context)
{
    try
    {
        return await JsonNode.ParseAsync(context.Request.Body, cancellationToken: context.RequestAborted) as JsonObject;
    }
    catch (JsonException)
    {
        return null;
    }
}

bool PruneExpiredAccountSessions()
{
    var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    var expired = accountSessions.Where(pair => pair.Value.ExpiresAt <= now).Select(pair => pair.Key).ToArray();
    foreach (var userId in expired) accountSessions.Remove(userId);
    return expired.Length > 0;
}

app.MapGet("/", () => Results.File(File.ReadAllBytes(htmlPath), "text/html; charset=utf-8"));
app.MapGet("/ISUFST-DTR.html", () => Results.File(File.ReadAllBytes(htmlPath), "text/html; charset=utf-8"));
app.MapGet("/healthz", () => Results.Json(new { ok = true, revision = ReadRevision(state) }));
app.MapPost("/api/account-sessions/claim", async (HttpContext context) =>
{
    if (RequireSyncKey(context) is { } denied) return denied;
    var body = await ReadObjectBody(context);
    if (body is null) return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);
    var userId = ScalarText(body["userId"]);
    var sessionHash = ScalarText(body["sessionHash"]);
    if (!Guid.TryParse(userId, out _) || !IsSessionHash(sessionHash))
        return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);

    await accountSessionsGate.WaitAsync(context.RequestAborted);
    try
    {
        var pruned = PruneExpiredAccountSessions();
        var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        // Multiple simultaneous sign-ins per account are allowed: each browser session is tracked on its own.
        if (accountSessions.TryGetValue(SessionKey(userId, sessionHash), out var current))
        {
            if (pruned) SaveActiveUserSessions(accountSessionsPath, accountSessions);
            return Results.Json(new { active = true, expiresAt = current.ExpiresAt, serverTime = now });
        }
        var expiresAt = now + (long)TimeSpan.FromHours(12).TotalMilliseconds;
        accountSessions[SessionKey(userId, sessionHash)] = (sessionHash, expiresAt);
        SaveActiveUserSessions(accountSessionsPath, accountSessions);
        return Results.Json(new { active = true, expiresAt, serverTime = now });
    }
    catch (OperationCanceledException)
    {
        return Results.Json(new { error = "The account session request was cancelled." }, statusCode: 408);
    }
    catch (Exception)
    {
        return Results.Json(new { error = "The account session could not be saved." }, statusCode: 500);
    }
    finally
    {
        accountSessionsGate.Release();
    }
});
app.MapGet("/api/account-sessions/check", async (HttpContext context) =>
{
    if (RequireSyncKey(context) is { } denied) return denied;
    var userId = context.Request.Query["userId"].ToString();
    var sessionHash = context.Request.Query["sessionHash"].ToString();
    if (!Guid.TryParse(userId, out _) || !IsSessionHash(sessionHash))
        return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);

    await accountSessionsGate.WaitAsync(context.RequestAborted);
    try
    {
        var pruned = PruneExpiredAccountSessions();
        if (pruned) SaveActiveUserSessions(accountSessionsPath, accountSessions);
        var active = accountSessions.TryGetValue(SessionKey(userId, sessionHash), out var current) && FixedHashEquals(current.TokenHash, sessionHash);
        return Results.Json(new { active });
    }
    catch (OperationCanceledException)
    {
        return Results.Json(new { error = "The account session check was cancelled." }, statusCode: 408);
    }
    finally
    {
        accountSessionsGate.Release();
    }
});
app.MapPost("/api/account-sessions/release", async (HttpContext context) =>
{
    if (RequireSyncKey(context) is { } denied) return denied;
    var body = await ReadObjectBody(context);
    if (body is null) return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);
    var userId = ScalarText(body["userId"]);
    var sessionHash = ScalarText(body["sessionHash"]);
    if (!Guid.TryParse(userId, out _) || !IsSessionHash(sessionHash))
        return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);

    await accountSessionsGate.WaitAsync(context.RequestAborted);
    try
    {
        var pruned = PruneExpiredAccountSessions();
        var removed = accountSessions.Remove(SessionKey(userId, sessionHash));
        if (pruned || removed) SaveActiveUserSessions(accountSessionsPath, accountSessions);
        return Results.Json(new { released = true });
    }
    catch (OperationCanceledException)
    {
        return Results.Json(new { error = "The account session release was cancelled." }, statusCode: 408);
    }
    catch (Exception)
    {
        return Results.Json(new { error = "The account session could not be released." }, statusCode: 500);
    }
    finally
    {
        accountSessionsGate.Release();
    }
});
app.MapPost("/api/account-sessions/revoke", async (HttpContext context) =>
{
    if (RequireSyncKey(context) is { } denied) return denied;
    var body = await ReadObjectBody(context);
    if (body is null) return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);
    var userId = ScalarText(body["userId"]);
    if (!Guid.TryParse(userId, out _))
        return Results.Json(new { error = "Invalid account session request." }, statusCode: 400);

    await accountSessionsGate.WaitAsync(context.RequestAborted);
    try
    {
        foreach (var key in accountSessions.Keys.Where(k => k.StartsWith(userId + ":", StringComparison.Ordinal)).ToArray())
            accountSessions.Remove(key);
        SaveActiveUserSessions(accountSessionsPath, accountSessions);
        return Results.Json(new { revoked = true });
    }
    catch (OperationCanceledException)
    {
        return Results.Json(new { error = "The account session revocation was cancelled." }, statusCode: 408);
    }
    catch (Exception)
    {
        return Results.Json(new { error = "The account session could not be revoked." }, statusCode: 500);
    }
    finally
    {
        accountSessionsGate.Release();
    }
});
app.MapGet("/api/sync", (HttpContext context) =>
{
    if (IsSyncKeyLocked(context)) return SyncKeyRateLimited(context);
    if (!HasValidKey(context, syncKey))
    {
        RecordSyncKeyFailure(context);
        return Results.Json(new { error = "A valid eight-digit LAN sync key is required." }, statusCode: 401);
    }
    ClearSyncKeyFailures(context);
    var snapshot = (state["snapshot"] as JsonObject)?.DeepClone();
    return Results.Json(new { snapshot, revision = ReadRevision(state) });
});
app.MapPost("/api/sync", async (HttpContext context) =>
{
    if (IsSyncKeyLocked(context)) return SyncKeyRateLimited(context);
    if (!HasValidKey(context, syncKey))
    {
        RecordSyncKeyFailure(context);
        return Results.Json(new { error = "A valid eight-digit LAN sync key is required." }, statusCode: 401);
    }
    ClearSyncKeyFailures(context);
    JsonObject? body;
    try
    {
        body = await JsonNode.ParseAsync(context.Request.Body, cancellationToken: context.RequestAborted) as JsonObject;
    }
    catch (JsonException)
    {
        return Results.Json(new { error = "Invalid JSON sync request." }, statusCode: 400);
    }
    if (body is null) return Results.Json(new { error = "Invalid sync payload." }, statusCode: 400);

    await gate.WaitAsync(context.RequestAborted);
    try
    {
        var current = state["snapshot"] as JsonObject;
        if (body["snapshot"] is JsonObject fullSnapshot)
        {
            var snapshot = current is null ? Clean(fullSnapshot) : MergeSnapshot(current, fullSnapshot);
            var patch = current is null ? null : DiffSnapshots(current, snapshot);
            if (current is null || HasChanges(patch!))
            {
                var nextRevision = ReadRevision(state) + 1;
                var journal = current is null ? new JsonArray() : AppendJournal(state["journal"] as JsonArray, nextRevision, patch!);
                var nextState = new JsonObject
                {
                    ["revision"] = nextRevision,
                    ["snapshot"] = snapshot.DeepClone(),
                    ["journal"] = journal
                };
                SaveStore(storePath, nextState);
                state = nextState;
            }
            return Results.Json(new { snapshot = snapshot.DeepClone(), revision = ReadRevision(state) });
        }
        if (body["changes"] is not JsonObject changes)
            return Results.Json(new { error = "Provide a database snapshot or a changes patch." }, statusCode: 400);
        if (current is null)
            return Results.Json(new { error = "A full snapshot is needed to initialize the server.", needsFullSync = true }, statusCode: 409);

        var sinceRevision = body["sinceRevision"] is null ? -1 : (long)Number(body["sinceRevision"]);
        var nextSnapshot = ApplyChanges(current, changes);
        var actualChanges = DiffSnapshots(current, nextSnapshot);
        if (HasChanges(actualChanges))
        {
            var nextRevision = ReadRevision(state) + 1;
            var journal = AppendJournal(state["journal"] as JsonArray, nextRevision, actualChanges);
            var nextState = new JsonObject
            {
                ["revision"] = nextRevision,
                ["snapshot"] = nextSnapshot.DeepClone(),
                ["journal"] = journal
            };
            SaveStore(storePath, nextState);
            state = nextState;
        }
        return Results.Json(BuildSyncResponse(state, sinceRevision));
    }    catch (OperationCanceledException)
    {
        return Results.Json(new { error = "The sync request was cancelled." }, statusCode: 408);
    }
    catch (Exception)
    {
        return Results.Json(new { error = "The sync operation could not be saved." }, statusCode: 500);
    }
    finally
    {
        gate.Release();
    }
});
app.Run();

static JsonObject Fresh() => new()
{
    ["_v"] = 0,
    ["campuses"] = SeedCampuses(),
    ["departments"] = new JsonArray(),
    ["personnel"] = new JsonArray(),
    ["idSequences"] = new JsonObject(),
    ["enrollments"] = new JsonArray(),
    ["imports"] = new JsonArray(),
    ["auditLog"] = new JsonArray(),
    ["attendance"] = new JsonArray(),
    ["reportSettings"] = new JsonObject(),
    ["kiosks"] = new JsonArray(),
    ["punchLocations"] = new JsonArray(),
    ["punchEvents"] = new JsonArray(),
    ["overrideCredentials"] = new JsonArray(),
    ["overrideGrants"] = new JsonArray(),
    ["users"] = new JsonArray(),
    ["sessions"] = new JsonArray(),
    ["leaveRequests"] = new JsonArray(),
    ["leaveCredits"] = new JsonArray(),
    ["e201Docs"] = new JsonArray(),
    ["issuances"] = new JsonArray(),
    ["dtrSubmissions"] = new JsonArray(),
    ["harmonyRecords"] = new JsonArray()
};


static JsonArray SeedCampuses()
{
    var seeds = new[]
    {
        ("TWI", "Main Campus \u2013 Tiwi Site"),
        ("POB", "Main Campus \u2013 Poblacion Site"),
        ("DGL", "Dingle Campus"),
        ("DMG", "Dumangas Campus"),
        ("SEN", "San Enrique Campus")
    };
    var rows = new JsonArray();
    foreach (var (id, name) in seeds)
        rows.Add(new JsonObject { ["id"] = id, ["code"] = id, ["name"] = name, ["timezone"] = "Asia/Manila" });
    return rows;
}

static void EnsureCampuses(JsonObject data)
{
    if (data["campuses"] is not JsonArray rows)
    {
        rows = new JsonArray();
        data["campuses"] = rows;
    }
    var have = new HashSet<string>(rows.OfType<JsonObject>().Select(row => ScalarText(row["id"])), StringComparer.Ordinal);
    foreach (var seed in SeedCampuses().OfType<JsonObject>())
        if (!have.Contains(ScalarText(seed["id"]))) rows.Add(seed.DeepClone());
}

static JsonObject Clean(JsonObject? source)
{
    var output = Fresh();
    if (source is not null)
    {
        foreach (var pair in source)
        {
            if (pair.Key is "_v" or "sessions" or "fingerprintTemplates" or "platformCredentials") continue;
            output[pair.Key] = pair.Value?.DeepClone();
        }
    }
    if (output["enrollments"] is JsonArray enrollments)
        output["enrollments"] = new JsonArray(enrollments
            .Where(row => row is JsonObject enrollment && !IsRetiredFingerprint(enrollment))
            .Select(row => row?.DeepClone())
            .ToArray());
    output.Remove("_v");
    output["sessions"] = new JsonArray();
    EnsureCampuses(output);
    NormalizePersonnel(output);
    return output;
}

static void NormalizePersonnel(JsonObject data)
{
    if (data["personnel"] is not JsonArray sourcePeople) return;
    var byEmployeeId = new Dictionary<string, JsonObject>(StringComparer.Ordinal);
    foreach (var row in sourcePeople.OfType<JsonObject>())
    {
        var id = ScalarText(row["employeeId"]).Trim();
        if (id.Length == 0) continue;
        var candidate = (JsonObject)row.DeepClone();
        if (ScalarText(candidate["homeCampusId"]).Length == 0) candidate["homeCampusId"] = "DMG";
        if (!byEmployeeId.TryGetValue(id, out var existing) || ComparePersonnel(candidate, existing) < 0)
            byEmployeeId[id] = candidate;
    }

    var groups = byEmployeeId.Values.GroupBy(PersonnelIdentityKey, StringComparer.Ordinal);
    var identityRemap = new Dictionary<string, string>(StringComparer.Ordinal);
    var canonicalPeople = new List<JsonObject>();
    foreach (var group in groups)
    {
        var ordered = group.OrderBy(row => row, Comparer<JsonObject>.Create(ComparePersonnel)).ToArray();
        var winner = (JsonObject)ordered[0].DeepClone();
        var canonicalId = ScalarText(winner["employeeId"]);
        winner["identityKey"] = PersonnelIdentityKey(winner);
        foreach (var row in ordered)
        {
            identityRemap[ScalarText(row["employeeId"])] = canonicalId;
            MergeMissingPersonnelFields(winner, row);
        }
        canonicalPeople.Add(winner);
    }
    canonicalPeople.Sort((left, right) => string.Compare(ScalarText(left["employeeId"]), ScalarText(right["employeeId"]), StringComparison.Ordinal));
    data["personnel"] = ToArray(canonicalPeople);

    var enrollments = new Dictionary<string, JsonObject>(StringComparer.Ordinal);
    if (data["enrollments"] is JsonArray enrollmentRows)
    {
        foreach (var source in enrollmentRows.OfType<JsonObject>())
        {
            var row = RemapEmployee(source, identityRemap);
            var key = RowKey("enrollments", row);
            enrollments[key] = MergeRow("enrollments", enrollments.GetValueOrDefault(key), row);
        }
        data["enrollments"] = ToArray(enrollments.Values);
    }

    var attendance = new Dictionary<string, JsonObject>(StringComparer.Ordinal);
    var attendanceIdRemap = new Dictionary<string, string>(StringComparer.Ordinal);
    if (data["attendance"] is JsonArray attendanceRows)
    {
        foreach (var source in attendanceRows.OfType<JsonObject>())
        {
            var row = RemapEmployee(source, identityRemap);
            var oldAttendanceId = ScalarText(source["id"]);
            var key = RowKey("attendance", row);
            if (!attendance.TryGetValue(key, out var existing))
            {
                attendance[key] = row;
                var id = ScalarText(row["id"]);
                if (oldAttendanceId.Length > 0 && id.Length > 0) attendanceIdRemap[oldAttendanceId] = id;
                continue;
            }
            var stableId = ScalarText(existing["id"]);
            var merged = MergeRow("attendance", existing, row);
            if (stableId.Length > 0) merged["id"] = stableId;
            attendance[key] = merged;
            if (oldAttendanceId.Length > 0 && stableId.Length > 0) attendanceIdRemap[oldAttendanceId] = stableId;
        }
        data["attendance"] = ToArray(attendance.Values);
    }

    if (data["punchLocations"] is JsonArray locations)
    {
        var remappedLocations = new JsonArray();
        foreach (var source in locations.OfType<JsonObject>())
        {
            var location = (JsonObject)source.DeepClone();
            var oldAttendanceId = ScalarText(location["attendanceId"]);
            if (attendanceIdRemap.TryGetValue(oldAttendanceId, out var canonicalAttendanceId))
                location["attendanceId"] = canonicalAttendanceId;
            remappedLocations.Add(location);
        }
        data["punchLocations"] = remappedLocations;
    }

    if (data["punchEvents"] is JsonArray punchEvents)
    {
        var remappedEvents = new JsonArray();
        foreach (var source in punchEvents.OfType<JsonObject>())
            remappedEvents.Add(RemapEmployee(source, identityRemap));
        data["punchEvents"] = remappedEvents;
    }
}

static int ComparePersonnel(JsonObject left, JsonObject right)
{
    var leftArchived = left["archivedAt"] is null ? 0 : 1;
    var rightArchived = right["archivedAt"] is null ? 0 : 1;
    var compare = leftArchived.CompareTo(rightArchived);
    if (compare != 0) return compare;
    compare = Number(left["createdAt"]).CompareTo(Number(right["createdAt"]));
    if (compare != 0) return compare;
    return string.Compare(ScalarText(left["employeeId"]), ScalarText(right["employeeId"]), StringComparison.Ordinal);
}

static string PersonnelIdentityKey(JsonObject row)
{
    static string Part(JsonNode? value) =>
        Regex.Replace(ScalarText(value).Normalize(NormalizationForm.FormKC).ToLowerInvariant(), @"[.\s]+", " ").Trim();
    var key = string.Join("|", Part(row["lastName"]), Part(row["firstName"]), Part(row["middleInitial"]));
    if (key == "||") return "employee:" + ScalarText(row["employeeId"]);
    var campus = Part(row["homeCampusId"]);
    return (campus.Length == 0 ? "dmg" : campus) + "|" + key;
}

static void MergeMissingPersonnelFields(JsonObject target, JsonObject source)
{
    foreach (var pair in source)
    {
        if (pair.Key is "employeeId" or "identityKey" or "archivedAt" or "createdAt") continue;
        var current = ScalarText(target[pair.Key]);
        if ((target[pair.Key] is null || current.Length == 0) && pair.Value is not null)
            target[pair.Key] = pair.Value.DeepClone();
    }
}

static JsonObject RemapEmployee(JsonObject source, Dictionary<string, string> identityRemap)
{
    var row = (JsonObject)source.DeepClone();
    var employeeId = ScalarText(row["employeeId"]);
    if (identityRemap.TryGetValue(employeeId, out var canonicalId)) row["employeeId"] = canonicalId;
    return row;
}

static long ReadRevision(JsonObject value) => (long)Number(value["revision"]);

static JsonObject ReadStore(string path)
{
    if (!File.Exists(path)) return new JsonObject { ["revision"] = 0, ["snapshot"] = null, ["journal"] = new JsonArray() };
    var parsed = JsonNode.Parse(File.ReadAllText(path, Encoding.UTF8)) as JsonObject;
    if (parsed is null) throw new InvalidDataException("The saved LAN database file is invalid.");
    parsed["revision"] ??= 0;
    parsed["journal"] ??= new JsonArray();
    if (parsed["snapshot"] is JsonObject stored)
    {
        var cleaned = Clean(stored);
        var patch = DiffSnapshots(stored, cleaned);
        if (HasRetiredFingerprintData(stored))
        {
            var retiredDeletes = FingerprintRetirementPatch(stored)["deletes"] as JsonObject;
            var patchDeletes = patch["deletes"] as JsonObject ?? new JsonObject();
            if (patch["deletes"] is null) patch["deletes"] = patchDeletes;
            if (retiredDeletes is not null)
                foreach (var pair in retiredDeletes) patchDeletes[pair.Key] = pair.Value?.DeepClone();
        }
        if (stored.ToJsonString() != cleaned.ToJsonString())
        {
            var revision = ReadRevision(parsed) + 1;
            parsed["snapshot"] = cleaned;
            parsed["revision"] = revision;
            parsed["journal"] = AppendJournal(parsed["journal"] as JsonArray, revision, patch);
            SaveStore(path, parsed);
        }
    }
    return parsed;
}

static bool HasRetiredFingerprintData(JsonObject snapshot) =>
    snapshot.ContainsKey("fingerprintTemplates") ||
    snapshot.ContainsKey("platformCredentials") ||
    snapshot["enrollments"] is JsonArray enrollments && enrollments.Any(row => row is JsonObject enrollment && IsRetiredFingerprint(enrollment));

// Fingerprint records written by the current "fp-minutiae-v1" format are live data. Only records from the
// earlier, retired fingerprint design (any other algorithm) are purged.
static bool IsRetiredFingerprint(JsonObject enrollment) =>
    ScalarText(enrollment["method"]) == "fingerprint" && ScalarText(enrollment["algorithm"]) != "fp-minutiae-v1";

static JsonObject FingerprintRetirementPatch(JsonObject snapshot)
{
    var deletes = new JsonObject();
    var templates = new JsonArray();
    if (snapshot["fingerprintTemplates"] is JsonArray fingerprintTemplates)
    {
        foreach (var row in fingerprintTemplates.OfType<JsonObject>())
        {
            var key = RowKey("fingerprintTemplates", row);
            if (key.Length > 0) templates.Add(key);
        }
    }
    if (templates.Count > 0) deletes["fingerprintTemplates"] = templates;

    var credentials = new JsonArray();
    if (snapshot["platformCredentials"] is JsonArray platformCredentials)
    {
        foreach (var row in platformCredentials.OfType<JsonObject>())
        {
            var key = FirstNonempty(ScalarText(row["credentialId"]), ScalarText(row["id"]));
            if (key.Length > 0) credentials.Add(key);
        }
    }
    if (credentials.Count > 0) deletes["platformCredentials"] = credentials;

    var enrollments = new JsonArray();
    if (snapshot["enrollments"] is JsonArray enrollmentRows)
    {
        foreach (var row in enrollmentRows.OfType<JsonObject>().Where(row => IsRetiredFingerprint(row)))
        {
            enrollments.Add("[" + JsonSerializer.Serialize(ScalarText(row["employeeId"])) + ",\"fingerprint\"]");
        }
    }
    if (enrollments.Count > 0) deletes["enrollments"] = enrollments;
    return new JsonObject { ["upserts"] = new JsonObject(), ["deletes"] = deletes };
}

static void SaveStore(string path, JsonObject value)
{
    Directory.CreateDirectory(Path.GetDirectoryName(path)!);
    var tempPath = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
    File.WriteAllText(tempPath, value.ToJsonString(), new UTF8Encoding(false));
    File.Move(tempPath, path, true);
}

static Dictionary<string, (string TokenHash, long ExpiresAt)> ReadActiveUserSessions(string path)
{
    var result = new Dictionary<string, (string TokenHash, long ExpiresAt)>(StringComparer.Ordinal);
    if (!File.Exists(path)) return result;
    JsonArray? rows;
    try
    {
        rows = JsonNode.Parse(File.ReadAllText(path, Encoding.UTF8)) as JsonArray;
    }
    catch (JsonException exception)
    {
        throw new InvalidDataException("The saved account session file is invalid.", exception);
    }
    if (rows is null) throw new InvalidDataException("The saved account session file is invalid.");
    var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    foreach (var row in rows.OfType<JsonObject>())
    {
        var userId = ScalarText(row["userId"]);
        var tokenHash = ScalarText(row["tokenHash"]);
        var expiresAt = (long)Number(row["expiresAt"]);
        if (Guid.TryParse(userId, out _) && IsSessionHash(tokenHash) && expiresAt > now)
            result[SessionKey(userId, tokenHash)] = (tokenHash, expiresAt);
    }
    return result;
}

static void SaveActiveUserSessions(string path, Dictionary<string, (string TokenHash, long ExpiresAt)> sessions)
{
    var rows = new JsonArray();
    foreach (var pair in sessions.OrderBy(pair => pair.Key, StringComparer.Ordinal))
    {
        rows.Add(new JsonObject
        {
            ["userId"] = pair.Key.Split(':')[0],
            ["tokenHash"] = pair.Value.TokenHash,
            ["expiresAt"] = pair.Value.ExpiresAt
        });
    }
    Directory.CreateDirectory(Path.GetDirectoryName(path)!);
    var tempPath = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
    File.WriteAllText(tempPath, rows.ToJsonString(), new UTF8Encoding(false));
    File.Move(tempPath, path, true);
}

static string SessionKey(string userId, string sessionHash) => userId + ":" + sessionHash;

static bool IsSessionHash(string value) =>
    value.Length == 64 && value.All(character => character is >= '0' and <= '9' or >= 'a' and <= 'f');

static bool FixedHashEquals(string left, string right)
{
    if (!IsSessionHash(left) || !IsSessionHash(right)) return false;
    return CryptographicOperations.FixedTimeEquals(Convert.FromHexString(left), Convert.FromHexString(right));
}

static bool HasValidKey(HttpContext context, string expected)
{
    var supplied = context.Request.Headers["X-DTR-Sync-Key"].ToString();
    if (string.IsNullOrEmpty(supplied)) return false;
    var left = Encoding.UTF8.GetBytes(supplied);
    var right = Encoding.UTF8.GetBytes(expected);
    return left.Length == right.Length && CryptographicOperations.FixedTimeEquals(left, right);
}

bool IsSyncKeyLocked(HttpContext context)
{
    var address = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    if (!syncKeyFailures.TryGetValue(address, out var failure)) return false;
    if (failure.LockedUntil > DateTime.UtcNow.Ticks) return true;
    if (failure.LockedUntil != 0) syncKeyFailures.TryRemove(address, out _);
    return false;
}

void RecordSyncKeyFailure(HttpContext context)
{
    var address = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    var now = DateTime.UtcNow.Ticks;
    syncKeyFailures.AddOrUpdate(address, _ => (1, now, 0), (_, previous) =>
    {
        if (previous.LockedUntil > now) return previous;
        if (now - previous.WindowStarted >= TimeSpan.FromMinutes(1).Ticks) return (1, now, 0);
        var count = previous.Count + 1;
        return count >= 10 ? (0, now, now + TimeSpan.FromMinutes(5).Ticks) : (count, previous.WindowStarted, 0);
    });
}

void ClearSyncKeyFailures(HttpContext context)
{
    var address = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    syncKeyFailures.TryRemove(address, out _);
}

IResult SyncKeyRateLimited(HttpContext context)
{
    context.Response.Headers["Retry-After"] = "300";
    return Results.Json(new { error = "Too many invalid sync keys. Try again in five minutes." }, statusCode: 429);
}

static JsonObject BuildSyncResponse(JsonObject state, long sinceRevision)
{
    var revision = ReadRevision(state);
    var snapshot = state["snapshot"] as JsonObject;
    var journal = state["journal"] as JsonArray ?? new JsonArray();
    if (snapshot is null || sinceRevision < 0 || sinceRevision > revision)
        return new JsonObject { ["snapshot"] = snapshot?.DeepClone(), ["revision"] = revision };
    if (sinceRevision == revision)
        return new JsonObject { ["snapshot"] = null, ["patches"] = new JsonArray(), ["revision"] = revision };
    if (journal.Count == 0)
        return new JsonObject { ["snapshot"] = snapshot.DeepClone(), ["revision"] = revision };
    var firstRevision = Number((journal[0] as JsonObject)?["revision"]);
    if (sinceRevision < firstRevision - 1)
        return new JsonObject { ["snapshot"] = snapshot.DeepClone(), ["revision"] = revision };
    var patches = new JsonArray();
    foreach (var entry in journal)
    {
        if (entry is not JsonObject item || Number(item["revision"]) <= sinceRevision || item["changes"] is null) continue;
        patches.Add(item["changes"]!.DeepClone());
    }
    return new JsonObject { ["snapshot"] = null, ["patches"] = patches, ["revision"] = revision };
}

static JsonArray AppendJournal(JsonArray? existing, long revision, JsonObject changes)
{
    var result = new JsonArray();
    if (existing is not null)
        foreach (var entry in existing)
            if (entry is not null) result.Add(entry.DeepClone());
    result.Add(new JsonObject { ["revision"] = revision, ["changes"] = changes.DeepClone() });
    while (result.Count > 1000) result.RemoveAt(0);
    return result;
}

static JsonObject DiffSnapshots(JsonObject beforeValue, JsonObject afterValue)
{
    var before = beforeValue;
    var after = afterValue;
    var upserts = new JsonObject();
    var deletes = new JsonObject();
    foreach (var table in TableNames())
    {
        var oldRows = ReadRows(before[table], table);
        var newRows = ReadRows(after[table], table);
        var changed = new JsonArray();
        var removed = new JsonArray();
        foreach (var pair in newRows)
        {
            if (!oldRows.TryGetValue(pair.Key, out var oldRow) || oldRow.ToJsonString() != pair.Value.ToJsonString())
                changed.Add(pair.Value.DeepClone());
        }
        foreach (var key in oldRows.Keys)
            if (!newRows.ContainsKey(key)) removed.Add(key);
        if (changed.Count > 0) upserts[table] = changed;
        if (removed.Count > 0) deletes[table] = removed;
    }
    foreach (var name in new[] { "idSequences", "reportSettings" })
    {
        var oldObject = before[name] as JsonObject ?? new JsonObject();
        var newObject = after[name] as JsonObject ?? new JsonObject();
        var changed = new JsonObject();
        var removed = new JsonArray();
        foreach (var pair in newObject)
        {
            if (!oldObject.ContainsKey(pair.Key) || oldObject[pair.Key]?.ToJsonString() != pair.Value?.ToJsonString())
                changed[pair.Key] = pair.Value?.DeepClone();
        }
        foreach (var key in oldObject.Select(pair => pair.Key))
            if (!newObject.ContainsKey(key)) removed.Add(key);
        if (changed.Count > 0) upserts[name] = changed;
        if (removed.Count > 0) deletes[name] = removed;
    }
    return new JsonObject { ["upserts"] = upserts, ["deletes"] = deletes };
}

static bool HasChanges(JsonObject patch)
{
    static bool HasEntries(JsonNode? node) => node switch
    {
        JsonObject value => value.Count > 0,
        JsonArray value => value.Count > 0,
        _ => false
    };
    return HasEntries(patch["upserts"]) || HasEntries(patch["deletes"]);
}
static string[] TableNames() =>
[
    "campuses", "departments", "personnel", "enrollments",
    "imports", "auditLog", "attendance", "kiosks", "punchLocations", "punchEvents",
    "overrideCredentials", "overrideGrants", "users",
    "leaveRequests", "leaveCredits", "e201Docs", "issuances", "dtrSubmissions", "harmonyRecords"
];

static JsonObject MergeSnapshot(JsonObject oldValue, JsonObject newValue)
{
    var oldState = Clean(oldValue);
    var incoming = Clean(newValue);
    var output = Clean(oldState);
    foreach (var table in TableNames())
    {
        var rows = ReadRows(output[table], table);
        foreach (var row in ReadRows(incoming[table], table).Values)
        {
            var key = RowKey(table, row);
            if (key.Length == 0) continue;
            rows[key] = MergeRow(table, rows.GetValueOrDefault(key), row);
        }
        output[table] = ToArray(rows.Values);
    }
    output["idSequences"] = MergeMaxObject(oldState["idSequences"] as JsonObject, incoming["idSequences"] as JsonObject);
    output["reportSettings"] = MergeObject(oldState["reportSettings"] as JsonObject, incoming["reportSettings"] as JsonObject);
    return Clean(output);
}

static JsonObject ApplyChanges(JsonObject oldValue, JsonObject patch)
{
    var output = Clean(oldValue);
    var upserts = patch["upserts"] as JsonObject ?? new JsonObject();
    var deletes = patch["deletes"] as JsonObject ?? new JsonObject();
    foreach (var table in TableNames())
    {
        var rows = ReadRows(output[table], table);
        if (deletes[table] is JsonArray deleted)
        {
            foreach (var key in deleted)
                if (key is not null) rows.Remove(ScalarText(key));
        }
        if (upserts[table] is JsonArray changed)
        {
            foreach (var node in changed)
            {
                if (node is not JsonObject row) continue;
                var key = RowKey(table, row);
                if (key.Length == 0) continue;
                rows[key] = MergeRow(table, rows.GetValueOrDefault(key), row);
            }
        }
        output[table] = ToArray(rows.Values);
    }
    output["idSequences"] = ApplyObjectChanges(output["idSequences"] as JsonObject, upserts["idSequences"] as JsonObject, deletes["idSequences"] as JsonArray, true);
    output["reportSettings"] = ApplyObjectChanges(output["reportSettings"] as JsonObject, upserts["reportSettings"] as JsonObject, deletes["reportSettings"] as JsonArray, false);
    return Clean(output);
}

static Dictionary<string, JsonObject> ReadRows(JsonNode? node, string table)
{
    var result = new Dictionary<string, JsonObject>(StringComparer.Ordinal);
    if (node is not JsonArray array) return result;
    foreach (var entry in array)
    {
        if (entry is not JsonObject row) continue;
        var key = RowKey(table, row);
        if (key.Length == 0) continue;
        result[key] = (JsonObject)row.DeepClone();
    }
    return result;
}

static string RowKey(string table, JsonObject row)
{
    static string Composite(string first, string second) => "[" + JsonSerializer.Serialize(first) + "," + JsonSerializer.Serialize(second) + "]";
    return table switch
    {
        "enrollments" => Composite(ScalarText(row["employeeId"]), ScalarText(row["method"])),
        "fingerprintTemplates" => Composite(ScalarText(row["employeeId"]), ScalarText(row["finger"])),
        "attendance" => Composite(ScalarText(row["employeeId"]), ScalarText(row["date"])),
        "overrideCredentials" => FirstNonempty(ScalarText(row["kioskId"]), ScalarText(row["id"])),
        "" => FirstNonempty(ScalarText(row["id"]), ScalarText(row["code"]), ScalarText(row["employeeId"])),
        "departments" => ScalarText(row["code"]),
        "personnel" => ScalarText(row["employeeId"]),
        _ => ScalarText(row["id"])
    };
}

static string FirstNonempty(params string[] values) => values.FirstOrDefault(value => value.Length > 0) ?? "";

static string ScalarText(JsonNode? node)
{
    if (node is null) return "";
    if (node is JsonValue value && value.TryGetValue<string>(out var text)) return text;
    return node.ToJsonString();
}

static JsonObject MergeRow(string table, JsonObject? oldRow, JsonObject newRow)
{
    if (oldRow is null) return (JsonObject)newRow.DeepClone();
    if (table == "attendance")
    {
        var winner = Stamp(newRow) >= Stamp(oldRow) ? newRow : oldRow;
        var merged = (JsonObject)oldRow.DeepClone();
        foreach (var pair in newRow) merged[pair.Key] = pair.Value?.DeepClone();
        foreach (var field in new[] { "amIn", "amOut", "pmIn", "pmOut", "otIn", "otOut" })
        {
            var oldValue = oldRow[field];
            var newValue = newRow[field];
            merged[field] = oldValue is null ? newValue?.DeepClone() : newValue is null ? oldValue.DeepClone() : winner[field]?.DeepClone();
        }
        merged["updatedAt"] = Math.Max(Stamp(oldRow), Stamp(newRow));
        return merged;
    }
    return Stamp(newRow) >= Stamp(oldRow) ? (JsonObject)newRow.DeepClone() : (JsonObject)oldRow.DeepClone();
}

static double Stamp(JsonObject row)
{
    return new[] { row["updatedAt"], row["createdAt"], row["lastSeenAt"], row["consentAt"] }.Select(StampValue).Max();
}

static double StampValue(JsonNode? node)
{
    if (node is null) return 0;
    if (node is JsonValue value)
    {
        if (value.TryGetValue<double>(out var number)) return number;
        if (value.TryGetValue<long>(out var integer)) return integer;
    }
    return DateTimeOffset.TryParse(ScalarText(node), CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var date) ? date.ToUnixTimeMilliseconds() : 0;
}

static JsonArray ToArray(IEnumerable<JsonObject> values)
{
    var array = new JsonArray();
    foreach (var value in values) array.Add(value.DeepClone());
    return array;
}

static JsonObject MergeMaxObject(JsonObject? oldValue, JsonObject? newValue)
{
    var result = oldValue is null ? new JsonObject() : (JsonObject)oldValue.DeepClone();
    if (newValue is null) return result;
    foreach (var pair in newValue)
    {
        var oldNumber = Number(result[pair.Key]);
        var newNumber = Number(pair.Value);
        result[pair.Key] = Math.Max(oldNumber, newNumber);
    }
    return result;
}

static JsonObject MergeObject(JsonObject? oldValue, JsonObject? newValue)
{
    var result = oldValue is null ? new JsonObject() : (JsonObject)oldValue.DeepClone();
    if (newValue is null) return result;
    foreach (var pair in newValue) result[pair.Key] = pair.Value?.DeepClone();
    return result;
}

static JsonObject ApplyObjectChanges(JsonObject? current, JsonObject? upserts, JsonArray? deletes, bool maxValues)
{
    var result = current is null ? new JsonObject() : (JsonObject)current.DeepClone();
    if (deletes is not null)
        foreach (var node in deletes)
            if (node is not null) result.Remove(ScalarText(node));
    if (upserts is not null)
    {
        foreach (var pair in upserts)
        {
            result[pair.Key] = maxValues ? Math.Max(Number(result[pair.Key]), Number(pair.Value)) : pair.Value?.DeepClone();
        }
    }
    return result;
}

static double Number(JsonNode? node)
{
    if (node is JsonValue value && value.TryGetValue<double>(out var number)) return number;
    if (node is not null && double.TryParse(ScalarText(node), NumberStyles.Any, CultureInfo.InvariantCulture, out var parsed)) return parsed;
    return 0;
}
