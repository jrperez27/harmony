(() => {
  // ../ISUFST-DTR-html/public/js/dom.js
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "value") el.value = v;
      else if (k === "checked" || k === "disabled" || k === "selected" || k === "hidden" || k === "required" || k === "multiple") el[k] = !!v;
      else if (k.length > 2 && k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    add(el, kids);
    return el;
  }
  function add(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return el;
  }
  function fill(el, ...kids) {
    el.replaceChildren();
    return add(el, kids);
  }
  var $ = (sel, root3 = document) => root3.querySelector(sel);
  var svg = (path, size = 16) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", size);
    s.setAttribute("height", size);
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = path;
    return s;
  };
  var ICONS = {
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 9v9M17 5v13"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M17 4.5a3.5 3.5 0 0 1 0 7M22 20c0-2.5-1.5-4.5-4-5.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    sheet: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M8 13h8M8 17h8M8 9h2"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="11" r="3"/><path d="M7 17c1-2 3-3 5-3s4 1 5 3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'
  };

  // ../ISUFST-DTR-html/shared/hrmo.js
  var SLOTS = [
    "amIn",
    "amOut",
    "pmIn",
    "pmOut",
    "otIn",
    "otOut"
  ];
  var MODES = [
    {
      value: "AUTO",
      label: "Auto",
      detail: "Flexi-Shift"
    },
    {
      value: "AM_IN",
      label: "AM IN",
      detail: "Morning arrival"
    },
    {
      value: "AM_OUT",
      label: "AM OUT",
      detail: "Morning departure"
    },
    {
      value: "PM_IN",
      label: "PM IN",
      detail: "Afternoon arrival"
    },
    {
      value: "PM_OUT",
      label: "PM OUT",
      detail: "Afternoon departure"
    },
    {
      value: "OVERTIME",
      label: "Overtime Punch",
      detail: "OT IN, then OT OUT"
    }
  ];
  var SLOT_LABELS = {
    amIn: "AM IN",
    amOut: "AM OUT",
    pmIn: "PM IN",
    pmOut: "PM OUT",
    otIn: "OT IN",
    otOut: "OT OUT"
  };
  var DEFAULT_SIGNATORIES = {
    cscVerifierName: "",
    cscVerifierPosition: "In-Charge",
    cscApproverName: "",
    cscApproverPosition: "Campus Administrator",
    reportPreparedName: "",
    reportPreparedPosition: "Administrative Aide",
    reportVerifiedName: "",
    reportVerifiedPosition: "HRMO Coordinator",
    reportApprovedName: "",
    reportApprovedPosition: "Campus Administrator",
    leaveHrName: "",
    leaveHrPosition: "HRMO Coordinator",
    leaveRecommenderName: "",
    leaveRecommenderPosition: "Department Head",
    leaveApproverName: "",
    leaveApproverPosition: "Campus Administrator"
  };
  var personName = (p) => `${p.lastName}, ${p.firstName}${p.middleInitial ? ` ${p.middleInitial}.` : ""}`;
  function campusNow(date = /* @__PURE__ */ new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(date);
    const get = (key) => parts.find((p) => p.type === key).value;
    return {
      date: `${get("year")}-${get("month")}-${get("day")}`,
      minute: Number(get("hour")) * 60 + Number(get("minute"))
    };
  }
  var validDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && (/* @__PURE__ */ new Date(`${v}T00:00:00Z`)).toISOString().slice(0, 10) === v;
  function daysBetween(start, end) {
    if (!validDate(start) || !validDate(end) || start > end) throw new Error("Choose a valid date range.");
    const count = (Date.parse(end) - Date.parse(start)) / 864e5 + 1;
    if (count > 366) throw new Error("Choose a date range of at most 366 days.");
    return Array.from({
      length: count
    }, (_, i) => new Date(Date.parse(start) + i * 864e5).toISOString().slice(0, 10));
  }
  function clock(minute) {
    if (minute == null) return "\u2014";
    return `${String(Math.floor(minute / 60) % 12 || 12).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")} ${minute < 720 ? "AM" : "PM"}`;
  }
  function hours(record) {
    const interval = (a, b) => a == null || b == null || b < a ? 0 : b - a;
    const regular = interval(record.amIn, record.amOut) + interval(record.pmIn, record.pmOut);
    const overtime = record.otIn == null || record.otOut == null ? 0 : (record.otOut - record.otIn + 1440) % 1440;
    const overtimeEnd = record.otIn != null && record.otOut != null ? record.otOut + (record.otOut < record.otIn ? 1440 : 0) : 0;
    const overlap = record.otIn == null ? 0 : [
      [
        record.amIn,
        record.amOut
      ],
      [
        record.pmIn,
        record.pmOut
      ]
    ].reduce((total, [arrival, departure]) => {
      if (arrival == null || departure == null || departure < arrival) return total;
      return total + Math.max(0, Math.min(departure, overtimeEnd) - Math.max(arrival, record.otIn));
    }, 0);
    const complete = [
      record.amIn,
      record.amOut,
      record.pmIn,
      record.pmOut
    ].every((v) => v != null);
    return {
      regular: Math.min(480, regular),
      overtime: Math.max(0, overtime - overlap) + Math.max(0, regular - 480),
      undertime: complete ? Math.max(0, 480 - regular) : 0,
      complete
    };
  }
  function punchSlot(mode, minute, record) {
    if (mode === "OVERTIME") return record?.otIn == null ? "otIn" : "otOut";
    const auto = minute < 660 ? "amIn" : minute < 780 ? "amOut" : minute < 960 ? "pmIn" : "pmOut";
    return {
      AM_IN: "amIn",
      AM_OUT: "amOut",
      PM_IN: "pmIn",
      PM_OUT: "pmOut"
    }[mode] ?? auto;
  }
  function validatePunch(slot, minute, record) {
    if (record[slot] != null) throw new Error(`${SLOT_LABELS[slot]} is already recorded. Duplicate punch blocked.`);
    const before = {
      amOut: "amIn",
      pmOut: "pmIn",
      otOut: "otIn"
    };
    const after = {
      amIn: "amOut",
      pmIn: "pmOut"
    };
    const previous = before[slot];
    if (previous && record[previous] == null) throw new Error(`Record ${SLOT_LABELS[previous]} first.`);
    if (previous && slot !== "otOut" && minute <= record[previous]) throw new Error("Departure must follow arrival.");
    const next = after[slot];
    if (next && record[next] != null && minute >= record[next]) throw new Error("Arrival must precede departure.");
    const index = SLOTS.indexOf(slot);
    if (SLOTS.some((key, i) => record[key] != null && (i < index && record[key] > minute || i > index && record[key] < minute))) throw new Error("Punch time conflicts with an existing arrival or departure.");
    if (slot === "pmIn" && record.amOut != null && minute < record.amOut) throw new Error("PM arrival must follow AM departure.");
  }
  function evaluation(logs, start, end, today2 = campusNow().date) {
    const workdays = daysBetween(start, end).filter((d) => d <= today2 && ![
      0,
      6
    ].includes((/* @__PURE__ */ new Date(`${d}T00:00:00Z`)).getUTCDay())).length;
    const elapsedLogs = logs.filter((r) => r.date >= start && r.date <= end && r.date <= today2);
    const days = new Set(elapsedLogs.map((r) => r.date)).size;
    const totals = elapsedLogs.reduce((a, r) => {
      const h2 = hours(r);
      return {
        regular: a.regular + h2.regular,
        overtime: a.overtime + h2.overtime,
        complete: a.complete + Number(h2.regular >= 480),
        onTime: a.onTime + Number(r.amIn != null && r.amIn <= 540)
      };
    }, {
      regular: 0,
      overtime: 0,
      complete: 0,
      onTime: 0
    });
    const attendance = workdays ? Math.min(100, days / workdays * 100) : 0;
    const punctuality = days ? totals.onTime / days * 100 : 0;
    const efficiency = days ? totals.complete / days * 100 : 0;
    const overtime = Math.min(100, totals.overtime / 600 * 100);
    const score = attendance * 0.4 + punctuality * 0.3 + efficiency * 0.2 + overtime * 0.1;
    const rating = !days ? "No records" : score >= 95 ? "Outstanding" : score >= 85 ? "Very Satisfactory" : score >= 75 ? "Satisfactory" : score >= 50 ? "Unsatisfactory" : "Poor";
    return {
      days,
      workdays,
      attendance,
      punctuality,
      efficiency,
      score,
      rating,
      ...totals
    };
  }
  function classification(p) {
    const category = p.category.toUpperCase();
    if (/COS|CONTRACT/.test(category)) return "COS";
    if (/JO|JOB ORDER/.test(category)) return "JO";
    if (/FACULTY/.test(category) || /PROFESSOR|INSTRUCTOR/.test(p.position.toUpperCase())) return "FACULTY";
    return "STAFF";
  }

  // ../ISUFST-DTR-html/shared/personnel-import.js
  var WORKBOOK_DEPARTMENTS = [
    {
      code: "ADM",
      name: "ADMINISTRATION",
      head: ""
    },
    {
      code: "COED",
      name: "COED",
      head: ""
    },
    {
      code: "CICI",
      name: "CICI",
      head: ""
    },
    {
      code: "CBMSD",
      name: "CBMSD",
      head: ""
    }
  ];
  var norm = (v) => String(v ?? "").trim();
  var identityKey = (last, first, middle) => [
    last,
    first,
    middle
  ].map((x) => x.normalize("NFKC").toLowerCase().replace(/[.\s]+/g, " ").trim()).join("|");
  function parsePersonnel(rows, known = /* @__PURE__ */ new Set(), campusId = "DMG") {
    const [header2 = [], ...body] = rows;
    const index = (names) => header2.findIndex((h2) => names.includes(norm(h2).toLowerCase()));
    const cols = {
      last: index([
        "last name",
        "surname",
        "lastname"
      ]),
      first: index([
        "first name",
        "firstname",
        "given name"
      ]),
      middle: index([
        "m.i.",
        "mi",
        "middle initial",
        "middle name"
      ]),
      position: index([
        "position",
        "designation"
      ]),
      department: index([
        "department",
        "dept",
        "office",
        "college"
      ]),
      category: index([
        "category",
        "type"
      ]),
      email: index([
        "email",
        "e-mail"
      ])
    };
    if (cols.last < 0 || cols.first < 0 || cols.department < 0) throw new Error("Required columns: Last Name, First Name, Department.");
    const seen = new Set(known);
    return body.flatMap((row, i) => {
      if (!row.some((c) => norm(c))) return [];
      const get = (key2) => norm(row[cols[key2]]);
      const firstName = get("first"), lastName = get("last"), middleInitial = get("middle");
      const department = WORKBOOK_DEPARTMENTS.find((d) => [
        d.code,
        d.name
      ].includes(get("department").toUpperCase()))?.code;
      const key = `${String(campusId || "DMG").toLowerCase()}|${identityKey(lastName, firstName, middleInitial)}`;
      let error = !firstName || !lastName ? "Missing first or last name" : !department ? `Unknown department: ${get("department")}` : "";
      if (!error && seen.has(key)) error = "Duplicate personnel (name and middle initial)";
      const email = get("email");
      if (!error && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error = "Invalid email address";
      if (!error) seen.add(key);
      return [
        {
          row: i + 2,
          source: `${lastName}, ${firstName}`,
          error,
          record: error ? null : {
            identityKey: key,
            homeCampusId: campusId,
            firstName,
            lastName,
            middleInitial,
            department,
            category: get("category") || "Unspecified",
            position: get("position") || "Unassigned",
            email
          }
        }
      ];
    });
  }

  // ../ISUFST-DTR-html/shared/face-matching.js
  function normalizeDescriptor(value) {
    if (!Array.isArray(value) || value.length !== 1024 || !value.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
    const norm2 = Math.hypot(...value);
    if (!Number.isFinite(norm2) || norm2 < 1e-8) return null;
    return value.map((n) => n / norm2);
  }
  function descriptorSimilarity(a, b) {
    let dot = 0;
    for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
    return Math.max(-1, Math.min(1, dot));
  }
  function combineFaceSamples(samples) {
    const normalized = samples.map(normalizeDescriptor);
    if (!samples.length || normalized.some((v) => !v)) throw new Error("Invalid face samples. Capture again.");
    const vectors = normalized;
    for (let i = 0; i < vectors.length; i++) for (let j = 0; j < i; j++) if (descriptorSimilarity(vectors[i], vectors[j]) < 0.85) throw new Error("Face changed between samples. Keep one person facing the camera and retry.");
    return normalizeDescriptor(vectors[0].map((_, i) => vectors.reduce((sum, v) => sum + v[i], 0) / vectors.length));
  }
  function matchFace(embedding, rows) {
    const probe = normalizeDescriptor(embedding);
    if (!probe) return null;
    let best = null;
    let runnerUp = -Infinity;
    for (const row of rows) {
      const vector = normalizeDescriptor(row.template);
      if (!vector) continue;
      const similarity = descriptorSimilarity(probe, vector);
      if (!best || similarity > best.similarity) {
        if (best) runnerUp = best.similarity;
        best = {
          employeeId: row.employeeId,
          similarity
        };
      } else runnerUp = Math.max(runnerUp, similarity);
    }
    return best && best.similarity >= 0.75 && best.similarity - runnerUp >= 0.08 ? best : null;
  }

  // ../ISUFST-DTR-html/shared/palm-matching.js
  // Palm templates are sparse "orientation fields": for a rectified 128x128 palm region (downsampled to
  // 64x64) every pixel on a palm line stores which of 6 line orientations responded most strongly; pixels
  // with no clear line are marked invalid. Two fields are compared by the normalised cross-correlation of
  // their doubled-angle unit vectors, searched over a small shift window. Random palms score near 0.
  var PALM_ALGORITHM = "palm-orient-v1";
  var PALM_ROI = 128;
  var PALM_GRID = 64;
  var PALM_CELLS = PALM_GRID * PALM_GRID;
  var PALM_INVALID = 7;
  var PALM_SHIFT = 3;
  var PALM_PACKED_BYTES = PALM_CELLS * 3 / 8;
  var PALM_PACKED_CHARS = Math.ceil(PALM_PACKED_BYTES / 3) * 4;
  var PALM_KEEP = 0.3;
  var PALM_SMOOTH = 2;
  var PALM_MIN_VALID = 600;
  var PALM_MAX_VALID = 1200;
  var PALM_HANDS = ["right", "left"];
  var PALM_MIN_SAMPLES = 2;
  var PALM_MAX_SAMPLES_PER_HAND = 5;
  // Provisional decision thresholds. They were set on synthetic palms (1:300 search: no false accepts, all clean
  // genuine probes accepted) and MUST be confirmed on real people
  // with the acceptance test in PALM.md before palm punches are relied on. Raise them to trade convenience
  // for safety; lower values accept more genuine palms but also more look-alikes.
  var PALM_LIMITS = {
    enrollConsistency: 0.62,
    probeConsistency: 0.55,
    probeMin: 0.62,
    accept: 0.7,
    margin: 0.1,
    candidates: 6,
    shortlist: 40
  };

  var PALM_COS6 = [1, 0.5, -0.5, -1, -0.5, 0.5];
  var PALM_PAIR = (() => {
    const t = new Float32Array(36);
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) t[a * 6 + b] = PALM_COS6[(a - b + 6) % 6];
    return t;
  })();
  var PALM_KERNELS = (() => {
    const radius = 5, size = radius * 2 + 1, sigmaAcross = 1.4, sigmaAlong = 3.2, list = [];
    for (let k = 0; k < 6; k++) {
      const theta = k * Math.PI / 6, cos = Math.cos(theta), sin = Math.sin(theta), kernel = new Float32Array(size * size);
      let sum = 0;
      for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
        const along = dx * cos + dy * sin, across = -dx * sin + dy * cos;
        const value = -(1 - across * across / (sigmaAcross * sigmaAcross)) * Math.exp(-across * across / (2 * sigmaAcross * sigmaAcross)) * Math.exp(-along * along / (2 * sigmaAlong * sigmaAlong));
        kernel[(dy + radius) * size + dx + radius] = value;
        sum += value;
      }
      let norm = 0;
      for (let i = 0; i < kernel.length; i++) {
        kernel[i] -= sum / kernel.length;
        norm += kernel[i] * kernel[i];
      }
      norm = Math.sqrt(norm);
      for (let i = 0; i < kernel.length; i++) kernel[i] /= norm;
      list.push(kernel);
    }
    return { radius, size, list };
  })();
  function palmBlur(src, width, height, sigma) {
    const radius = Math.ceil(sigma * 2.5), weights = new Float32Array(radius * 2 + 1);
    let total = 0;
    for (let i = -radius; i <= radius; i++) {
      weights[i + radius] = Math.exp(-i * i / (2 * sigma * sigma));
      total += weights[i + radius];
    }
    for (let i = 0; i < weights.length; i++) weights[i] /= total;
    const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let i = -radius; i <= radius; i++) acc += weights[i + radius] * src[y * width + Math.min(width - 1, Math.max(0, x + i))];
      tmp[y * width + x] = acc;
    }
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let i = -radius; i <= radius; i++) acc += weights[i + radius] * tmp[Math.min(height - 1, Math.max(0, y + i)) * width + x];
      out[y * width + x] = acc;
    }
    return out;
  }
  // gray: PALM_ROI x PALM_ROI luminance (0-255). Returns the 64x64 orientation code map.
  function palmCodesFromGray(gray, keep = PALM_KEEP) {
    if (!gray || gray.length !== PALM_ROI * PALM_ROI) throw new Error("Invalid palm image.");
    const g = PALM_GRID, small = new Float32Array(PALM_CELLS);
    for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
      const i = y * 2 * PALM_ROI + x * 2;
      small[y * g + x] = (gray[i] + gray[i + 1] + gray[i + PALM_ROI] + gray[i + PALM_ROI + 1]) / 4;
    }
    const mean = palmBlur(small, g, g, 8), dev = new Float32Array(PALM_CELLS);
    for (let i = 0; i < PALM_CELLS; i++) dev[i] = (small[i] - mean[i]) ** 2;
    const variance = palmBlur(dev, g, g, 8), norm = new Float32Array(PALM_CELLS);
    for (let i = 0; i < PALM_CELLS; i++) norm[i] = (small[i] - mean[i]) / Math.sqrt(variance[i] + 25);
    const { radius, size, list } = PALM_KERNELS, best = new Uint8Array(PALM_CELLS), peak = new Float32Array(PALM_CELLS);
    const margin = radius, interior = [];
    for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
      let bestK = 0, bestV = -Infinity;
      for (let k = 0; k < 6; k++) {
        const kernel = list[k];
        let acc = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const yy = Math.min(g - 1, Math.max(0, y + dy)) * g;
          for (let dx = -radius; dx <= radius; dx++) acc += kernel[(dy + radius) * size + dx + radius] * norm[yy + Math.min(g - 1, Math.max(0, x + dx))];
        }
        if (acc > bestV) {
          bestV = acc;
          bestK = k;
        }
      }
      best[y * g + x] = bestK;
      peak[y * g + x] = bestV;
      if (x >= margin && x < g - margin && y >= margin && y < g - margin) interior.push(bestV);
    }
    interior.sort((a, b) => a - b);
    const cut = Math.max(interior[Math.floor(interior.length * (1 - keep))], 0), codes = new Uint8Array(PALM_CELLS).fill(PALM_INVALID);
    let valid = 0, lineSum = 0, flatSum = 0, flatCount = 0;
    for (let y = margin; y < g - margin; y++) for (let x = margin; x < g - margin; x++) {
      const i = y * g + x;
      if (peak[i] >= cut && peak[i] > 0) {
        codes[i] = best[i];
        valid++;
        lineSum += peak[i];
      } else {
        flatSum += Math.max(peak[i], 0);
        flatCount++;
      }
    }
    const contrast = valid && flatCount ? lineSum / valid / Math.max(flatSum / flatCount, 1e-3) : 0;
    return { codes, valid, contrast };
  }
  function palmPack(codes) {
    const bytes = new Uint8Array(PALM_PACKED_BYTES);
    let bit = 0;
    for (let i = 0; i < PALM_CELLS; i++) {
      const value = codes[i];
      for (let b = 2; b >= 0; b--, bit++) if ((value >> b) & 1) bytes[bit >> 3] |= 128 >> (bit & 7);
    }
    let text = "";
    for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i]);
    return btoa(text);
  }
  function palmUnpack(text) {
    if (typeof text !== "string" || text.length !== PALM_PACKED_CHARS || !/^[A-Za-z0-9+/]+=*$/.test(text)) return null;
    let raw;
    try {
      raw = atob(text);
    } catch {
      return null;
    }
    if (raw.length !== PALM_PACKED_BYTES) return null;
    const codes = new Uint8Array(PALM_CELLS);
    let bit = 0;
    for (let i = 0; i < PALM_CELLS; i++) {
      let value = 0;
      for (let b = 0; b < 3; b++, bit++) value = value << 1 | (raw.charCodeAt(bit >> 3) >> 7 - (bit & 7) & 1);
      if (value > 5 && value !== PALM_INVALID) return null;
      codes[i] = value;
    }
    return codes;
  }
  var PALM_SIN6 = [0, Math.sqrt(3) / 2, Math.sqrt(3) / 2, 0, -Math.sqrt(3) / 2, -Math.sqrt(3) / 2];
  // Turns a code map into a lightly smoothed, int8-quantised complex orientation field (tolerates small skin warp),
  // plus a 32x32 copy used to shortlist candidates quickly.
  function palmField(codes) {
    if (!(codes instanceof Uint8Array) || codes.length !== PALM_CELLS) return null;
    let n = 0;
    const re = new Float32Array(PALM_CELLS), im = new Float32Array(PALM_CELLS);
    for (let i = 0; i < PALM_CELLS; i++) {
      const c = codes[i];
      if (c === PALM_INVALID) continue;
      n++;
      re[i] = PALM_COS6[c];
      im[i] = PALM_SIN6[c];
    }
    if (n < PALM_MIN_VALID || n > PALM_MAX_VALID) return null;
    const sr = palmBlur(re, PALM_GRID, PALM_GRID, PALM_SMOOTH), si = palmBlur(im, PALM_GRID, PALM_GRID, PALM_SMOOTH);
    const fr = new Int8Array(PALM_CELLS), fi = new Int8Array(PALM_CELLS), half = PALM_GRID / 2, cr = new Int8Array(half * half), ci = new Int8Array(half * half);
    let norm = 0, coarseNorm = 0;
    for (let i = 0; i < PALM_CELLS; i++) {
      fr[i] = Math.round(sr[i] * 127);
      fi[i] = Math.round(si[i] * 127);
      norm += fr[i] * fr[i] + fi[i] * fi[i];
    }
    for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
      const i = y * 2 * PALM_GRID + x * 2, o = y * half + x;
      cr[o] = Math.round((fr[i] + fr[i + 1] + fr[i + PALM_GRID] + fr[i + PALM_GRID + 1]) / 4);
      ci[o] = Math.round((fi[i] + fi[i + 1] + fi[i + PALM_GRID] + fi[i + PALM_GRID + 1]) / 4);
      coarseNorm += cr[o] * cr[o] + ci[o] * ci[o];
    }
    if (!norm || !coarseNorm) return null;
    return { codes, n, re: fr, im: fi, norm: Math.sqrt(norm), cre: cr, cim: ci, cnorm: Math.sqrt(coarseNorm) };
  }
  function palmCorrelate(ar, ai, br, bi, size, shift) {
    let best = -Infinity;
    for (let sy = -shift; sy <= shift; sy++) {
      const y0 = Math.max(0, -sy), y1 = Math.min(size, size - sy);
      for (let sx = -shift; sx <= shift; sx++) {
        const x0 = Math.max(0, -sx), x1 = Math.min(size, size - sx);
        let acc = 0;
        for (let y = y0; y < y1; y++) {
          let i = y * size + x0, j = (y + sy) * size + x0 + sx;
          for (let x = x0; x < x1; x++, i++, j++) acc += ar[i] * br[j] + ai[i] * bi[j];
        }
        if (acc > best) best = acc;
      }
    }
    return best;
  }
  // Highest normalised correlation of two fields over +/- PALM_SHIFT pixels. Range -1..1; unrelated palms stay well below genuine ones.
  function palmSimilarity(a, b) {
    if (!a || !b) return -1;
    return palmCorrelate(a.re, a.im, b.re, b.im, PALM_GRID, PALM_SHIFT) / (a.norm * b.norm);
  }
  function palmCoarseSimilarity(a, b) {
    return palmCorrelate(a.cre, a.cim, b.cre, b.cim, PALM_GRID / 2, 2) / (a.cnorm * b.cnorm);
  }
  // Enrollment: every sample must resemble every other one, otherwise the person moved, swapped hands or showed the back of the hand.
  function palmCheckConsistency(fields, minimum) {
    for (let i = 0; i < fields.length; i++) for (let j = 0; j < i; j++) {
      if (palmSimilarity(fields[i], fields[j]) < minimum) throw new Error("The palm changed between samples. Keep one open palm still and facing the camera, then retry.");
    }
  }
  var palmFieldCache = /* @__PURE__ */ new Map();
  function palmFieldFromPacked(text) {
    let field = palmFieldCache.get(text);
    if (field === void 0) {
      const codes = palmUnpack(text);
      field = codes ? palmField(codes) : null;
      if (palmFieldCache.size > 6000) palmFieldCache.clear();
      palmFieldCache.set(text, field);
    }
    return field;
  }
  // template: { v: 1, samples: [{ hand: "right" | "left", code: <packed> }] } or null when malformed.
  function palmNormalizeTemplate(template) {
    if (!template || typeof template !== "object" || Array.isArray(template) || template.v !== 1 || !Array.isArray(template.samples)) return null;
    const counts = { right: 0, left: 0 }, samples = [];
    for (const sample of template.samples) {
      if (!sample || typeof sample !== "object" || !PALM_HANDS.includes(sample.hand) || !palmFieldFromPacked(sample.code)) return null;
      if (++counts[sample.hand] > PALM_MAX_SAMPLES_PER_HAND) return null;
      samples.push({ hand: sample.hand, code: sample.code });
    }
    if (!samples.length || PALM_HANDS.some((hand) => counts[hand] > 0 && counts[hand] < PALM_MIN_SAMPLES)) return null;
    return { v: 1, samples };
  }
  // probes: packed palm codes captured in one verification (normally 3). rows: [{ employeeId, template }].
  // Stage 0 shortlists people on a cheap 32x32 comparison, stage 1 ranks the shortlist with the first probe at full
  // size, stage 2 re-scores the best few with every probe. Returns the raw ranking; palmDecide applies the thresholds.
  function palmRank(probes, rows) {
    if (!Array.isArray(probes) || probes.length < 2 || probes.length > 4) return null;
    const fields = probes.map(palmFieldFromPacked);
    if (fields.some((f) => !f)) return null;
    let people = [];
    for (const row of rows) {
      const template = palmNormalizeTemplate(row.template);
      if (template) people.push({ employeeId: row.employeeId, fields: template.samples.map((s) => palmFieldFromPacked(s.code)) });
    }
    if (!people.length) return null;
    const bestOf = (person, probe, score) => {
      let top = -1;
      for (const f of person.fields) top = Math.max(top, score(probe, f));
      return top;
    };
    if (people.length > PALM_LIMITS.shortlist) people = people.map((person) => ({ person, score: bestOf(person, fields[0], palmCoarseSimilarity) })).sort((a, b) => b.score - a.score).slice(0, PALM_LIMITS.shortlist).map((x) => x.person);
    const first = people.map((person) => ({ person, score: bestOf(person, fields[0], palmSimilarity) })).sort((a, b) => b.score - a.score).slice(0, PALM_LIMITS.candidates);
    const scored = first.map(({ person, score }) => {
      const each = [score, ...fields.slice(1).map((probe) => bestOf(person, probe, palmSimilarity))];
      return { employeeId: person.employeeId, each, mean: each.reduce((sum, v) => sum + v, 0) / each.length };
    }).sort((a, b) => b.mean - a.mean);
    const top = scored[0], second = scored[1];
    return { employeeId: top.employeeId, each: top.each, mean: top.mean, margin: second ? top.mean - second.mean : top.mean, probes: fields.length };
  }
  function palmDecide(rank, limits = PALM_LIMITS) {
    if (!rank) return null;
    const strong = rank.each.filter((v) => v >= limits.probeMin).length;
    if (rank.mean < limits.accept || strong < Math.max(2, rank.probes - 1) || rank.margin < limits.margin) return null;
    return { employeeId: rank.employeeId, similarity: rank.mean, margin: rank.margin };
  }
  function matchPalm(probes, rows) {
    return palmDecide(palmRank(probes, rows));
  }

  // ../ISUFST-DTR-html/server/attendance-import.js
  function importedMinute(value) {
    if (value == null || value === "" || value === "\u2014") return null;
    if (typeof value === "number") {
      const minute2 = value >= 0 && value < 1 ? Math.round(value * 1440) : value;
      if (Number.isInteger(minute2) && minute2 >= 0 && minute2 < 1440) return minute2;
      throw new Error("Time must be minutes since midnight or an Excel time fraction.");
    }
    const match = String(value).trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
    if (!match) throw new Error("Use HH:MM or HH:MM AM/PM for times.");
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3]?.toUpperCase();
    if (minute > 59 || (period ? hour < 1 || hour > 12 : hour > 23)) throw new Error("Invalid time.");
    if (period) hour = hour % 12 + (period === "PM" ? 12 : 0);
    return hour * 60 + minute;
  }
  function normalizeAttendance(rows, known) {
    if (!rows.length || rows.length > 5e3) throw new Error("Import between 1 and 5,000 records.");
    const seen = /* @__PURE__ */ new Set();
    return rows.map((source, index) => {
      try {
        const row = Object.fromEntries(Object.entries(source).map(([k, v]) => [
          k.toLowerCase().replace(/[^a-z0-9]/g, ""),
          v
        ]));
        const employeeId = String(row.employeeid ?? row.personnelid ?? row.idno ?? "").trim();
        let date = row.date;
        if (date instanceof Date) date = date.toISOString().slice(0, 10);
        if (typeof date === "number") date = new Date(Date.UTC(1899, 11, 30) + date * 864e5).toISOString().slice(0, 10);
        if (!known.has(employeeId)) throw new Error("Unknown personnel ID. Import personnel first or use an existing generated ID.");
        if (!validDate(date)) throw new Error("Date must be YYYY-MM-DD.");
        const key = `${employeeId}:${date}`;
        if (seen.has(key)) throw new Error("Duplicate personnel/date in this import.");
        const times = Object.fromEntries(SLOTS.map((slot) => [
          slot,
          importedMinute(row[slot.toLowerCase()])
        ]));
        if (SLOTS.every((s) => times[s] == null)) throw new Error("At least one punch is required.");
        if (times.amOut != null && (times.amIn == null || times.amOut <= times.amIn) || times.pmOut != null && (times.pmIn == null || times.pmOut <= times.pmIn) || times.otOut != null && times.otIn == null || times.pmIn != null && times.amOut != null && times.pmIn < times.amOut) throw new Error("Punch sequence is invalid or an arrival is missing.");
        seen.add(key);
        return {
          row: index + 2,
          error: "",
          record: {
            employeeId,
            date,
            ...times,
            method: "IMPORT"
          }
        };
      } catch (e) {
        return {
          row: index + 2,
          error: e instanceof Error ? e.message : "Invalid row.",
          record: null
        };
      }
    });
  }

  // ../ISUFST-DTR-html/server/method-policy.js
  var BIOMETRIC_METHODS = [
    "fingerprint",
    "face",
    "palm"
  ];
  var DEFAULT_KIOSK_METHODS = [
    "fingerprint",
    "face"
  ];
  var OVERRIDE_WINDOW_MS = 10 * 60 * 1e3;
  var OVERRIDE_MAX_PUNCHES = 20;
  var ID_QR_DISABLED = "QR badge sign-in is disabled on kiosks. Ask an administrator for an emergency override.";
  function kioskMethods(value) {
    if (!Array.isArray(value)) return [
      ...DEFAULT_KIOSK_METHODS
    ];
    return BIOMETRIC_METHODS.filter((m) => value.includes(m));
  }
  function decideMethod(method, ctx) {
    if (ctx.kiosk) {
      if (method === "fingerprint" || method === "face" || method === "palm") return ctx.allowed.includes(method) ? {
        allowed: true,
        override: false
      } : {
        allowed: false,
        error: `This kiosk does not accept ${method} verification.`
      };
      if (method === "qr") return {
        allowed: true,
        override: true
      };
      return {
        allowed: false,
        error: ID_QR_DISABLED
      };
    }
    if (method === "fingerprint" || method === "face" || method === "palm" || method === "qr") return {
      allowed: true,
      override: false
    };
    return {
      allowed: false,
      error: ID_QR_DISABLED
    };
  }

  // ../ISUFST-DTR-html/shared/fingerprint-matching.js
  // Fingerprint templates are the standard minutiae records that scanner SDKs/bridges emit: ANSI INCITS 378-2004
  // (26-byte header, angle unit 2 degrees) or ISO/IEC 19794-2:2005 (24-byte header, angle unit 360/256 degrees).
  // Matching is done here, not by the scanner vendor: probe and gallery minutiae are aligned with a Hough vote over
  // rotation/translation, refined with a least-squares fit, and scored as mated^2 / (overlapA * overlapB).
  // Thresholds are PROVISIONAL: they were set on synthetic fingerprints (see FINGERPRINT.md). Measure false-accept
  // and false-reject rates with real fingers on your scanner before relying on them.
  var FP_ALGORITHM = "fp-minutiae-v1";
  var FP_FINGERS = [
    ["R2", "Right index"], ["R1", "Right thumb"], ["R3", "Right middle"], ["R4", "Right ring"], ["R5", "Right little"],
    ["L2", "Left index"], ["L1", "Left thumb"], ["L3", "Left middle"], ["L4", "Left ring"], ["L5", "Left little"]
  ];
  var FP_LIMITS = {
    minMinutiae: 14, maxMinutiae: 70, minMatched: 10, minOverlap: 12,
    accept: 32, margin: 10, enrollConsistency: 30, duplicate: 32,
    minSamples: 2, maxSamples: 5, shortlist: 10,
    distTol: 0.9, angTol: 0.44, maxRot: 1.1
  };
  var FP_ENROLL_SAMPLES = 3;
  function fpBytes(b64) {
    if (typeof b64 !== "string" || b64.length < 40 || b64.length > 24000 || !/^[A-Za-z0-9+/]+=*$/.test(b64)) return null;
    try {
      const bin = atob(b64), out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    } catch {
      return null;
    }
  }
  function fpParseLayout(b, layout) {
    if (b.length < layout.header + 6) return null;
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (dv.getUint32(0) !== 0x464D5200 || dv.getUint32(4) !== 0x20323000) return null;
    const total = layout.lenBytes === 2 ? dv.getUint16(8) : dv.getUint32(8);
    if (total !== b.length) return null;
    const o = layout.size;
    const width = dv.getUint16(o), height = dv.getUint16(o + 2), xres = dv.getUint16(o + 4), yres = dv.getUint16(o + 6), views = b[o + 8];
    if (!(width > 0 && height > 0 && xres >= 20 && yres >= 20 && views >= 1)) return null;
    let off = layout.header;
    const quality = b[off + 2], n = b[off + 3];
    off += 4;
    if (n < 1 || quality > 100 || off + n * 6 + 2 > b.length) return null;
    const minutiae = [];
    for (let i = 0; i < n; i++, off += 6) {
      const w1 = dv.getUint16(off), w2 = dv.getUint16(off + 2), type = w1 >> 14, x = w1 & 16383, y = w2 & 16383;
      const raw = b[off + 4];
      if (layout.angleUnit === 2 && raw > 179) return null;
      if (x > width * 1.1 + 8 || y > height * 1.1 + 8) return null;
      minutiae.push({ x: x / xres * 10, y: -(y / yres) * 10, a: raw * layout.angleUnit * Math.PI / 180, t: type, q: b[off + 5] });
    }
    const ext = dv.getUint16(off);
    if (views === 1 && off + 2 + ext !== b.length) return null;
    return { format: layout.name, width, height, xres, yres, quality, minutiae };
  }
  var FP_LAYOUTS = [
    { name: "ANSI378", header: 26, lenBytes: 2, size: 16, angleUnit: 2 },
    { name: "ISO19794-2", header: 24, lenBytes: 4, size: 14, angleUnit: 360 / 256 }
  ];
  function fpParse(b64) {
    const b = fpBytes(b64);
    if (!b) return null;
    for (const layout of FP_LAYOUTS) {
      let t = null;
      try {
        t = fpParseLayout(b, layout);
      } catch {
        t = null;
      }
      if (t) return t;
    }
    return null;
  }
  var fpCache = /* @__PURE__ */ new Map();
  function fpTemplate(b64) {
    let t = fpCache.get(b64);
    if (t === void 0) {
      const parsed = fpParse(b64);
      if (parsed) {
        const list = [...parsed.minutiae].sort((p, q) => q.q - p.q).slice(0, FP_LIMITS.maxMinutiae);
        t = { n: list.length, x: Float64Array.from(list, (m) => m.x), y: Float64Array.from(list, (m) => m.y), a: Float64Array.from(list, (m) => m.a), quality: parsed.quality, format: parsed.format };
      } else t = null;
      if (fpCache.size > 8000) fpCache.clear();
      fpCache.set(b64, t);
    }
    return t;
  }
  var fpWrap = (d) => {
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return d;
  };
  function fpMates(A, B, nA, rot, tx, ty) {
    const c = Math.cos(rot), s = Math.sin(rot), L = FP_LIMITS, used = new Uint8Array(B.n), pairs = [];
    for (let i = 0; i < nA; i++) {
      const px = A.x[i] * c - A.y[i] * s + tx, py = A.x[i] * s + A.y[i] * c + ty, pa = A.a[i] + rot;
      let best = -1, bestCost = 1e9;
      for (let j = 0; j < B.n; j++) {
        if (used[j]) continue;
        const dx = B.x[j] - px, dy = B.y[j] - py, d2 = dx * dx + dy * dy;
        if (d2 > L.distTol * L.distTol) continue;
        const da = Math.abs(fpWrap(B.a[j] - pa));
        if (da > L.angTol) continue;
        const cost = Math.sqrt(d2) / L.distTol + da / L.angTol;
        if (cost < bestCost) {
          bestCost = cost;
          best = j;
        }
      }
      if (best >= 0) {
        used[best] = 1;
        pairs.push([i, best]);
      }
    }
    return pairs;
  }
  function fpFit(A, B, pairs) {
    let ax = 0, ay = 0, bx = 0, by = 0;
    for (const [i, j] of pairs) {
      ax += A.x[i];
      ay += A.y[i];
      bx += B.x[j];
      by += B.y[j];
    }
    const n = pairs.length;
    ax /= n;
    ay /= n;
    bx /= n;
    by /= n;
    let sc = 0, ss = 0;
    for (const [i, j] of pairs) {
      const px = A.x[i] - ax, py = A.y[i] - ay, qx = B.x[j] - bx, qy = B.y[j] - by;
      sc += px * qx + py * qy;
      ss += px * qy - py * qx;
    }
    const rot = Math.atan2(ss, sc), c = Math.cos(rot), s = Math.sin(rot);
    return [rot, bx - (ax * c - ay * s), by - (ax * s + ay * c)];
  }
  function fpOverlap(A, B, nA, rot, tx, ty) {
    const L = FP_LIMITS, c = Math.cos(rot), s = Math.sin(rot);
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let j = 0; j < B.n; j++) {
      if (B.x[j] < minX) minX = B.x[j];
      if (B.x[j] > maxX) maxX = B.x[j];
      if (B.y[j] < minY) minY = B.y[j];
      if (B.y[j] > maxY) maxY = B.y[j];
    }
    let oA = 0;
    for (let i = 0; i < nA; i++) {
      const px = A.x[i] * c - A.y[i] * s + tx, py = A.x[i] * s + A.y[i] * c + ty;
      if (px >= minX - L.distTol && px <= maxX + L.distTol && py >= minY - L.distTol && py <= maxY + L.distTol) oA++;
    }
    let aMinX = 1e9, aMaxX = -1e9, aMinY = 1e9, aMaxY = -1e9;
    for (let i = 0; i < nA; i++) {
      const px = A.x[i] * c - A.y[i] * s + tx, py = A.x[i] * s + A.y[i] * c + ty;
      if (px < aMinX) aMinX = px;
      if (px > aMaxX) aMaxX = px;
      if (py < aMinY) aMinY = py;
      if (py > aMaxY) aMaxY = py;
    }
    let oB = 0;
    for (let j = 0; j < B.n; j++) if (B.x[j] >= aMinX - L.distTol && B.x[j] <= aMaxX + L.distTol && B.y[j] >= aMinY - L.distTol && B.y[j] <= aMaxY + L.distTol) oB++;
    return [oA, oB];
  }
  // Compares two prepared templates. Returns { score 0..100, matched }. `fast` uses the strongest 30 minutiae and no refinement.
  function fpCompare(A, B, fast = false) {
    const L = FP_LIMITS, none = { score: 0, matched: 0 };
    if (!A || !B || A.n < L.minMinutiae || B.n < L.minMinutiae) return none;
    const nA = fast ? Math.min(A.n, 30) : A.n, nB = fast ? Math.min(B.n, 30) : B.n;
    const RS = 0.2618, TS = 1.6, bins = /* @__PURE__ */ new Map();
    for (let i = 0; i < nA; i++) for (let j = 0; j < nB; j++) {
      const d = fpWrap(B.a[j] - A.a[i]);
      if (d > L.maxRot || d < -L.maxRot) continue;
      const c = Math.cos(d), s = Math.sin(d), dx = B.x[j] - (A.x[i] * c - A.y[i] * s), dy = B.y[j] - (A.x[i] * s + A.y[i] * c);
      for (let g = 0; g < 2; g++) {
        const h = g * 0.5, key = g * 1e12 + ((Math.floor(d / RS + h) + 40) * 4096 + Math.floor(dx / TS + h) + 2048) * 4096 + Math.floor(dy / TS + h) + 2048;
        const e = bins.get(key);
        if (e) {
          e.n++;
          e.d += d;
          e.dx += dx;
          e.dy += dy;
        } else bins.set(key, { n: 1, d, dx, dy });
      }
    }
    const top = [...bins.values()].sort((p, q) => q.n - p.n).slice(0, fast ? 5 : 12);
    let best = none;
    for (const e of top) {
      if (e.n < 3) break;
      let rot = e.d / e.n, tx = e.dx / e.n, ty = e.dy / e.n, pairs = fpMates(A, B, nA, rot, tx, ty);
      if (pairs.length < 3) continue;
      const rounds = fast ? 1 : 3;
      for (let r = 0; r < rounds && pairs.length >= 3; r++) {
        [rot, tx, ty] = fpFit(A, B, pairs);
        const next = fpMates(A, B, nA, rot, tx, ty);
        if (next.length < pairs.length) break;
        pairs = next;
      }
      const m = pairs.length;
      if (m < L.minMatched) continue;
      const [oA, oB] = fpOverlap(A, B, nA, rot, tx, ty);
      if (oA < L.minOverlap || oB < L.minOverlap) continue;
      const score = 100 * m * m / (Math.max(oA, m) * Math.max(oB, m));
      if (score > best.score) best = { score, matched: m };
    }
    return best;
  }
  var fpScore = (a, b) => fpCompare(fpTemplate(a), fpTemplate(b)).score;
  function fpNormalizeTemplate(template) {
    if (!template || typeof template !== "object" || template.v !== 1 || !Array.isArray(template.fingers)) return null;
    const fingers = [];
    for (const f of template.fingers) {
      if (!f || !FP_FINGERS.some(([id]) => id === f.finger) || !Array.isArray(f.samples) || f.samples.length < 1 || f.samples.length > FP_LIMITS.maxSamples) return null;
      if (!f.samples.every((s) => fpTemplate(s))) return null;
      fingers.push({ finger: f.finger, samples: f.samples.slice() });
    }
    return fingers.length ? { v: 1, fingers } : null;
  }
  // probes: base64 templates captured in one verification (1-3). rows: [{ employeeId, template }].
  // Stage 1 shortlists people with a fast pass; stage 2 re-scores the shortlist with every sample. Returns the raw ranking.
  function fpRank(probes, rows) {
    const P = probes.map(fpTemplate).filter(Boolean);
    if (!P.length) return [];
    const people = [];
    for (const row of rows) {
      const t = fpNormalizeTemplate(row.template);
      if (t) people.push({ employeeId: row.employeeId, samples: t.fingers.flatMap((f) => f.samples.map(fpTemplate)) });
    }
    const best = (person, fast) => {
      let top = { score: 0, matched: 0 };
      for (const probe of P) for (const g of person.samples) {
        const r = fpCompare(probe, g, fast);
        if (r.score > top.score) top = r;
      }
      return top;
    };
    let pool = people.map((person) => ({ person, ...best(person, true) }));
    if (pool.length > FP_LIMITS.shortlist) pool = pool.sort((p, q) => q.score - p.score).slice(0, FP_LIMITS.shortlist);
    return pool.map((x) => ({ employeeId: x.person.employeeId, ...best(x.person, false) })).sort((p, q) => q.score - p.score).slice(0, 5);
  }
  function fpDecide(rank, limits = FP_LIMITS) {
    const [a, b] = rank;
    if (!a || a.score < limits.accept || a.matched < limits.minMatched) return null;
    if (b && a.score - b.score < limits.margin) return null;
    return { employeeId: a.employeeId, score: a.score };
  }
  function matchFingerprint(probes, rows) {
    return fpDecide(fpRank(probes, rows));
  }

  // ../ISUFST-DTR-html/public/js/fingerprint-scanner.js
  // Browsers cannot read USB fingerprint readers directly. Each enrollment/kiosk PC runs the scanner vendor's local
  // service (for example SecuGen WebAPI "SgiBioSrv") or any bridge that follows the generic contract in FINGERPRINT.md,
  // and this page asks it for a standard ANSI-378 / ISO 19794-2 template. Settings are stored per computer.
  var FP_SCANNER_KEY = "isufst-dtr-fp-scanner-v1";
  var FP_DRIVERS = [
    ["secugen", "SecuGen WebAPI (SgiBioSrv)", "https://localhost:8000"],
    ["bridge", "Generic HTTP bridge", "http://localhost:8787"]
  ];
  var fpClamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  var fpSleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function fpScannerConfig() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(FP_SCANNER_KEY) || "{}") || {};
    } catch {
      saved = {};
    }
    const driver = FP_DRIVERS.some(([d]) => d === saved.driver) ? saved.driver : "secugen";
    const url = typeof saved.url === "string" && /^https?:\/\/[^\s]+$/.test(saved.url) ? saved.url.replace(/\/+$/, "") : FP_DRIVERS.find(([d]) => d === driver)[2];
    return { driver, url, licstr: typeof saved.licstr === "string" ? saved.licstr.slice(0, 500) : "", quality: fpClamp(Number(saved.quality) || 50, 20, 100), timeoutMs: fpClamp(Number(saved.timeoutMs) || 1e4, 2e3, 3e4) };
  }
  function fpSaveScannerConfig(cfg) {
    try {
      localStorage.setItem(FP_SCANNER_KEY, JSON.stringify(cfg));
    } catch {
    }
  }
  async function fpFetchJson(url, init, timeoutMs, signal) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeoutMs);
    const onAbort = () => ctl.abort();
    signal?.addEventListener("abort", onAbort, { once: true });
    try {
      const res = await fetch(url, { ...init, signal: ctl.signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (e) {
      if (signal?.aborted) throw Object.assign(new Error("Scanning cancelled."), { code: "cancelled" });
      if (ctl.signal.aborted) throw Object.assign(new Error("The scanner did not respond in time."), { code: "timeout" });
      throw Object.assign(new Error(`The fingerprint scanner service could not be reached at ${url.split("/").slice(0, 3).join("/")}. Check that it is running, then allow this site to use local network devices if the browser asks.`), { code: "unreachable" });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  }
  var fpNfiqScore = (n) => ({ 1: 100, 2: 80, 3: 60, 4: 40, 5: 20 })[Number(n)] ?? null;
  async function fpCapture(cfg, signal) {
    if (cfg.driver === "bridge") {
      const r = await fpFetchJson(`${cfg.url}/capture`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ timeoutMs: cfg.timeoutMs, quality: cfg.quality, format: "ANSI378" }) }, cfg.timeoutMs + 4e3, signal);
      if (!r || r.ok !== true || typeof r.template !== "string") throw Object.assign(new Error(r?.error === "timeout" ? "No finger was detected." : r?.error || "The scanner could not capture."), { code: r?.error === "timeout" ? "timeout" : "device" });
      return { template: r.template, format: String(r.format || ""), quality: Number.isFinite(r.quality) ? r.quality : null, device: String(r.device || "") };
    }
    const body = new URLSearchParams({ Timeout: String(cfg.timeoutMs), Quality: String(cfg.quality), TemplateFormat: "ANSI378" });
    if (cfg.licstr) body.set("Licstr", cfg.licstr);
    const r = await fpFetchJson(`${cfg.url}/SGIFPCapture`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body }, cfg.timeoutMs + 4e3, signal);
    if (!r || Number(r.ErrorCode) !== 0 || typeof r.TemplateBase64 !== "string") {
      const code = Number(r?.ErrorCode);
      throw Object.assign(new Error(code === 54 ? "No finger was detected." : `The scanner reported error ${Number.isFinite(code) ? code : "unknown"}.`), { code: code === 54 ? "timeout" : "device" });
    }
    return { template: r.TemplateBase64, format: "ANSI378", quality: fpNfiqScore(r.NFIQ), device: [r.Manufacturer, r.Model].filter(Boolean).join(" ") || "SecuGen" };
  }
  async function fpScannerStatus(cfg) {
    if (cfg.driver === "bridge") {
      const r = await fpFetchJson(`${cfg.url}/status`, {}, 4e3);
      if (r?.ready === false) throw Object.assign(new Error(r.message || "The fingerprint scanner is not ready."), { code: "device" });
      return { device: String(r?.device || "Fingerprint scanner") };
    }
    try {
      const cap = await fpCapture({ ...cfg, timeoutMs: 1e3 });
      return { device: cap.device };
    } catch (e) {
      if (e.code === "timeout") return { device: "SecuGen" };
      throw e;
    }
  }
  async function fpReadProbe(cfg, opts = {}) {
    const cap = await fpCapture(cfg, opts.signal), t = fpTemplate(cap.template);
    if (!t) throw Object.assign(new Error("The scanner returned a template this system cannot read. Set the scanner to ANSI-378 or ISO 19794-2 output."), { code: "format" });
    if (t.n < FP_LIMITS.minMinutiae) throw Object.assign(new Error("Fingerprint not clear enough. Place the finger flat, centered and a little firmer."), { code: "quality" });
    return cap.template;
  }
  // Enrollment: `samples` mutually consistent captures of one finger (each from a fresh placement).
  async function captureFingerprintSequence(cfg, o) {
    let accepted = [], attempts = 0, clashes = 0, last = "Place one finger on the scanner.";
    while (accepted.length < o.samples) {
      if (!o.isActive()) throw new Error("Fingerprint capture cancelled.");
      if (++attempts > o.samples * 5 + 3) throw new Error(`Fingerprint capture incomplete (${accepted.length}/${o.samples}). ${last}`);
      o.onProgress(accepted.length ? `Sample ${accepted.length} of ${o.samples} accepted. Place the same finger again.` : "Place the finger on the scanner.");
      let tpl;
      try {
        tpl = await fpReadProbe(cfg, { signal: o.signal });
      } catch (e) {
        if (e.code === "timeout") {
          last = "No finger was detected.";
          continue;
        }
        if (e.code === "quality") {
          last = e.message;
          o.onProgress(last);
          await fpSleep(900);
          continue;
        }
        throw e;
      }
      if (accepted.includes(tpl)) {
        last = "That is the same image as before. Lift the finger completely and place it again.";
        o.onProgress(last);
        await fpSleep(900);
        continue;
      }
      if (accepted.some((a) => fpScore(a, tpl) < FP_LIMITS.enrollConsistency)) {
        last = "This sample does not match the previous one. Use one finger and place it the same way.";
        o.onProgress(last);
        if (accepted.length === 1 && ++clashes >= 2) {
          accepted = [tpl];
          clashes = 0;
        }
        await fpSleep(900);
        continue;
      }
      accepted.push(tpl);
      o.onProgress(`Sample ${accepted.length} of ${o.samples} accepted. Lift the finger.`);
      await fpSleep(1200);
    }
    return accepted;
  }
  function fpSettingsPanel(opts = {}) {
    const cfg = fpScannerConfig();
    const driver = h("select", { "aria-label": "Scanner service type" }, FP_DRIVERS.map(([id, label]) => h("option", { value: id, selected: id === cfg.driver }, label)));
    const url = h("input", { value: cfg.url, placeholder: "https://localhost:8000", "aria-label": "Scanner service address" });
    const lic = h("input", { value: cfg.licstr, type: "password", autocomplete: "off", "aria-label": "Scanner license string" });
    const quality = h("input", { type: "number", min: "20", max: "100", value: cfg.quality, "aria-label": "Capture quality" });
    const out = h("p", { class: "hr-mini", role: "status" });
    driver.addEventListener("change", () => {
      url.value = FP_DRIVERS.find(([d]) => d === driver.value)[2];
    });
    const read = () => ({ driver: driver.value, url: url.value.trim().replace(/\/+$/, ""), licstr: lic.value.trim(), quality: fpClamp(Number(quality.value) || 50, 20, 100), timeoutMs: 1e4 });
    const save = button("Save", { tone: "plain", onClick: () => {
      const c = read();
      if (!/^https?:\/\/[^\s]+$/.test(c.url)) {
        out.textContent = "Enter the scanner service address, for example https://localhost:8000.";
        return;
      }
      fpSaveScannerConfig(c);
      out.textContent = "Saved for this computer.";
      opts.onSaved?.();
    } });
    const test = button("Test scanner", { tone: "blue", onClick: async () => {
      test.disabled = true;
      opts.before?.();
      out.textContent = "Place a finger on the scanner\u2026";
      try {
        const cap = await fpCapture(read()), t = fpTemplate(cap.template);
        out.textContent = t ? `Scanner OK: ${cap.device || "device"}, ${t.format}, ${t.n} minutiae${cap.quality != null ? `, quality ${cap.quality}` : ""}.${t.n < FP_LIMITS.minMinutiae ? " Too few minutiae for reliable matching \u2014 press more firmly." : ""}` : "The scanner answered, but the template is not ANSI-378 or ISO 19794-2.";
      } catch (e) {
        out.textContent = e.code === "timeout" ? "The scanner is reachable, but no finger was detected." : e.message;
      } finally {
        test.disabled = false;
      }
    } });
    return h("details", { class: "hr-fp-settings" }, h("summary", null, "Scanner settings (this computer)"), h("div", { class: "hr-fp-settings-grid" }, field("Scanner service", driver), field("Service address", url), field("License string (SecuGen)", lic), field("Capture quality", quality)), h("div", { class: "hr-actions" }, test, save), out);
  }

  // xlsx.js
  var td = new TextDecoder();
  var te = new TextEncoder();
  var unxml = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, "&");
  var xml = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  async function inflate(raw) {
    return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  }
  async function readZip(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 101010256) {
      eocd = i;
      break;
    }
    if (eocd < 0) throw new Error("Not a zip file");
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const files = /* @__PURE__ */ new Map();
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 33639248) throw new Error("Corrupt zip");
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = td.decode(buf.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (usize > 50 * 1024 * 1024) throw new Error("Workbook too large");
      const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), raw = buf.subarray(start, start + csize);
      files.set(name, method === 0 ? raw : method === 8 ? await inflate(raw) : null);
    }
    return files;
  }
  var colIndex = (ref) => {
    let n = 0;
    for (const ch of ref.replace(/[^A-Z]/gi, "").toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
    return n - 1;
  };
  async function readSheet(buf) {
    const files = await readZip(buf), text2 = (n) => {
      const f = files.get(n);
      return f ? td.decode(f) : void 0;
    };
    const wb = text2("xl/workbook.xml");
    if (!wb) throw new Error("Not an XLSX workbook");
    const rid = /<sheet\b[^>]*\br:id="([^"]+)"/.exec(wb)?.[1];
    const rels = text2("xl/_rels/workbook.xml.rels") ?? "";
    let target = "worksheets/sheet1.xml";
    for (const m of rels.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
      if (new RegExp(`Id="${rid}"`).test(m[1])) target = /Target="([^"]+)"/.exec(m[1])?.[1] ?? target;
    }
    const sheet = text2(target.startsWith("/") ? target.slice(1) : `xl/${target}`) ?? text2("xl/worksheets/sheet1.xml");
    if (!sheet) throw new Error("Worksheet not found");
    const shared = [];
    const sst = text2("xl/sharedStrings.xml");
    if (sst) for (const si of sst.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g))
      shared.push(unxml([...si[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")));
    const rows = [];
    for (const r of sheet.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
      const rowNo = Number(/\br="(\d+)"/.exec(r[1])?.[1] ?? rows.length + 1);
      const row = [];
      for (const c of r[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = /\br="([A-Z]+\d+)"/.exec(c[1])?.[1];
        const type = /\bt="([^"]+)"/.exec(c[1])?.[1];
        const body = c[2] ?? "";
        let v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
        let value = null;
        if (type === "inlineStr") value = unxml([...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""));
        else if (v != null) {
          if (type === "s") value = shared[Number(v)] ?? null;
          else if (type === "str") value = unxml(v);
          else if (type === "b") value = v === "1";
          else if (type === "e") value = null;
          else value = Number(v);
        }
        const idx = ref ? colIndex(ref) : row.length;
        row[idx] = value;
      }
      while (rows.length < rowNo - 1) rows.push([]);
      rows[rowNo - 1] = Array.from(row, (x) => x === void 0 ? null : x);
    }
    return rows;
  }
  var crcTable = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    return c;
  });
  var crc32 = (buf) => {
    let c = -1;
    for (const b of buf) c = crcTable[(c ^ b) & 255] ^ c >>> 8;
    return (c ^ -1) >>> 0;
  };
  var concat = (arrs) => {
    const out = new Uint8Array(arrs.reduce((s, a) => s + a.length, 0));
    let o = 0;
    for (const a of arrs) {
      out.set(a, o);
      o += a.length;
    }
    return out;
  };
  function zip(entries) {
    const parts = [], central = [];
    let offset = 0;
    for (const [name, data] of entries) {
      const nb = te.encode(name), body = typeof data === "string" ? te.encode(data) : data, crc = crc32(body);
      const l = new DataView(new ArrayBuffer(30));
      l.setUint32(0, 67324752, true);
      l.setUint16(4, 20, true);
      l.setUint16(6, 2048, true);
      l.setUint32(14, crc, true);
      l.setUint32(18, body.length, true);
      l.setUint32(22, body.length, true);
      l.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(l.buffer), nb, body);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 33639248, true);
      c.setUint16(4, 20, true);
      c.setUint16(6, 20, true);
      c.setUint16(8, 2048, true);
      c.setUint32(16, crc, true);
      c.setUint32(20, body.length, true);
      c.setUint32(24, body.length, true);
      c.setUint16(28, nb.length, true);
      c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), nb);
      offset += 30 + nb.length + body.length;
    }
    const cd = concat(central), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 101010256, true);
    e.setUint16(8, entries.length, true);
    e.setUint16(10, entries.length, true);
    e.setUint32(12, cd.length, true);
    e.setUint32(16, offset, true);
    return concat([...parts, cd, new Uint8Array(e.buffer)]);
  }
  var colName = (i) => {
    let s = "";
    for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s;
    return s;
  };
  function writeXlsx(sheets) {
    const entries = [
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
      ["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xml(s.name.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ];
    sheets.forEach((s, si) => {
      const body = s.rows.map((row, r) => `<row r="${r + 1}">${row.map((v, c) => {
        if (v == null || v === "") return "";
        const ref = `${colName(c)}${r + 1}`, st = r === 0 ? ' s="1"' : "";
        return typeof v === "number" && Number.isFinite(v) ? `<c r="${ref}"${st}><v>${v}</v></c>` : `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
      }).join("")}</row>`).join("");
      const cols = (s.rows[0] ?? []).map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(40, Math.max(10, ...s.rows.slice(0, 200).map((r) => String(r[i] ?? "").length + 2)))}" customWidth="1"/>`).join("");
      entries.push([`xl/worksheets/sheet${si + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols ? `<cols>${cols}</cols>` : ""}<sheetData>${body}</sheetData></worksheet>`]);
    });
    return zip(entries);
  }

  // backend.js
  var E = class extends Error {
    constructor(m, status2 = 400) {
      super(m);
      this.status = status2;
    }
  };
  var ROLES = ["super_admin", "admin", "hr_officer", "viewer"];
  var HR_ROLES = ROLES.slice(0, 3);
  var ADMIN_ROLES = ROLES.slice(0, 2);
  var SESSION_MS = 12 * 36e5;
  var LOCK_MS = 5 * 6e4;
  var PIN_PATTERN = /^\d{6,10}$/;
  var XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  var enc = new TextEncoder();
  var dec = new TextDecoder();
  var hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  var unhex = (s) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
  var sha = async (s) => hex(await crypto.subtle.digest("SHA-256", typeof s === "string" ? enc.encode(s) : s));
  var rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
  var sixDigitCode = () => {
    const range = 1_000_000;
    const ceiling = Math.floor(0x100000000 / range) * range;
    const random = new Uint32Array(1);
    do crypto.getRandomValues(random); while (random[0] >= ceiling);
    return String(random[0] % range).padStart(6, "0");
  };
  var uuid = () => crypto.randomUUID?.() ?? `${rnd(4)}-${rnd(2)}-${rnd(2)}-${rnd(2)}-${rnd(6)}`;
  var DUMMY = `pbkdf2$${"00".repeat(16)}$${"00".repeat(32)}`;
  async function kdf(secret, salt) {
    const k = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 15e4 }, k, 256));
  }
  var hashSecret = async (s) => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    return `pbkdf2$${hex(salt)}$${await kdf(s, salt)}`;
  };
  async function verifySecret(secret, stored) {
    const [scheme, salt, key] = (stored || DUMMY).split("$");
    if (scheme !== "pbkdf2" || !salt || !key) return false;
    return await kdf(secret, unhex(salt)) === key && !!stored;
  }
  var b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  var LEGACY_CAMPUS_ID = "DMG";
  var CAMPUS_ADMIN_ASSIGNABLE = ["hr_officer", "viewer"];
  var CAMPUS_SEED = [
    { id: "TWI", code: "TWI", name: "Main Campus \u2013 Tiwi Site", timezone: "Asia/Manila" },
    { id: "POB", code: "POB", name: "Main Campus \u2013 Poblacion Site", timezone: "Asia/Manila" },
    { id: "DGL", code: "DGL", name: "Dingle Campus", timezone: "Asia/Manila" },
    { id: "DMG", code: "DMG", name: "Dumangas Campus", timezone: "Asia/Manila" },
    { id: "SEN", code: "SEN", name: "San Enrique Campus", timezone: "Asia/Manila" }
  ];
  function ensureCampuses(data) {
    const rows = Array.isArray(data.campuses) ? data.campuses : [];
    const have = new Set(rows.map((c) => c?.id));
    let changed = !Array.isArray(data.campuses);
    for (const seed of CAMPUS_SEED) if (!have.has(seed.id)) {
      rows.push({ ...seed });
      changed = true;
    }
    data.campuses = rows;
    return changed;
  }
  function normalizeUsers(data) {
    let changed = false;
    if (!Array.isArray(data.users)) return changed;
    for (const u of data.users) {
      if (!u || typeof u !== "object") continue;
      const roles = Array.isArray(u.roles) ? u.roles : [];
      let next;
      if (roles.includes("super_admin")) next = [];
      else if (Array.isArray(u.campusIds)) next = [...new Set(u.campusIds.filter((id) => typeof id === "string"))];
      else next = [LEGACY_CAMPUS_ID];
      if (JSON.stringify(u.campusIds ?? null) !== JSON.stringify(next)) {
        u.campusIds = next;
        changed = true;
      }
    }
    return changed;
  }
  var campusPart = (v) => String(v || LEGACY_CAMPUS_ID).normalize("NFKC").toLowerCase().replace(/[.\s]+/g, " ").trim();
  var scopedIdentityKey = (campusId, last, first, middle) => `${campusPart(campusId)}|${identityKey(last, first, middle)}`;
  var fresh = () => ({
    _v: 0,
    campuses: CAMPUS_SEED.map((c) => ({ ...c })),
    departments: [],
    personnel: [],
    idSequences: {},
    enrollments: [],
    imports: [],
    auditLog: [],
    attendance: [],
    reportSettings: {},
    kiosks: [],
    punchLocations: [],
    punchEvents: [],
    overrideCredentials: [],
    overrideGrants: [],
    users: [],
    sessions: [],
    leaveRequests: [],
    leaveCredits: [],
    e201Docs: [],
    issuances: [],
    dtrSubmissions: []
  });
  var TABLES = Object.keys(fresh());
  var DB = null;
  var stale = true;
  var dirty = false;
  var memoryOnly = false;
  var bc = typeof BroadcastChannel === "function" ? new BroadcastChannel("ISUFSTDTR-db") : null;
  if (bc) bc.onmessage = () => {
    stale = true;
  };
  var idb = () => new Promise((res, rej) => {
    const r = indexedDB.open("ISUFSTDTR", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  async function kv(mode, fn) {
    const d = await idb();
    return new Promise((res, rej) => {
      const t = d.transaction("kv", mode), out = fn(t.objectStore("kv"));
      t.oncomplete = () => {
        d.close();
        res(out.result);
      };
      t.onerror = t.onabort = () => rej(t.error);
    });
  }
  var syncShadow = null;
  var syncRevision = null;
  var syncLocalVersion = null;
  var syncBusy = false;
  var syncAgain = false;
  var syncTimer = null;
  var syncStatusEl = null;
  var syncLastSucceeded = false;
  var syncKeyName = "ISUFSTDTR-sync-key";
  var syncTimeName = "ISUFSTDTR-sync-time";
  var SYNC_ARRAY_KEYS = {
    campuses: (r) => r.id,
    departments: (r) => r.code,
    personnel: (r) => r.employeeId,
    enrollments: (r) => JSON.stringify([r.employeeId, r.method]),
    fingerprintTemplates: (r) => JSON.stringify([r.employeeId, r.finger]),
    platformCredentials: (r) => r.credentialId || r.id,
    imports: (r) => r.id,
    auditLog: (r) => r.id,
    attendance: (r) => JSON.stringify([r.employeeId, r.date]),
    kiosks: (r) => r.id,
    punchLocations: (r) => r.id,
    punchEvents: (r) => r.id,
    overrideCredentials: (r) => r.kioskId || r.id || r.adminUserId,
    overrideGrants: (r) => r.id,
    users: (r) => r.id,
    leaveRequests: (r) => r.id,
    leaveCredits: (r) => r.id,
    e201Docs: (r) => r.id,
    issuances: (r) => r.id,
    dtrSubmissions: (r) => r.id
  };
  function syncClone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function stripLegacyBiometricData(out) {
    out.enrollments = Array.isArray(out.enrollments) ? out.enrollments.filter((row) => !(row?.method === "fingerprint" && row?.algorithm !== FP_ALGORITHM)) : [];
    delete out.fingerprintTemplates;
    delete out.platformCredentials;
    out.kiosks = Array.isArray(out.kiosks) ? out.kiosks.map((k) => {
      if (!k || typeof k !== "object") return k;
      const cleanKiosk = { ...k };
      delete cleanKiosk.bridgePublicKey;
      const allowedMethods = kioskMethods(k.allowedMethods);
      return { ...cleanKiosk, allowedMethods: allowedMethods.length ? allowedMethods : [...DEFAULT_KIOSK_METHODS] };
    }) : [];
    return out;
  }
  function syncToken() {
    try {
      const value = String(localStorage.getItem(syncKeyName) || "").trim();
      if (/^\d{8}$/.test(value)) return value;
      if (value) localStorage.removeItem(syncKeyName);
      return "";
    } catch {
      return "";
    }
  }
  function syncClean(value) {
    const out = stripLegacyBiometricData({ ...fresh(), ...syncClone(value || fresh()) });
    delete out._v;
    out.sessions = [];
    out.overrideCredentials = Array.isArray(out.overrideCredentials) ? out.overrideCredentials.map((row) => row && !row.id && row.adminUserId ? { ...row, id: row.adminUserId } : row) : [];
    ensureCampuses(out);
    normalizeUsers(out);
    normalizePersonnel(out);
    return out;
  }
  function syncStamp(value) {
    const parse = (item) => typeof item === "number" ? item : Date.parse(item) || 0;
    return Math.max(parse(value.updatedAt), parse(value.createdAt), parse(value.lastSeenAt), parse(value.consentAt));
  }
  function syncMergeRow(table, oldRow, newRow) {
    if (!oldRow) return newRow;
    if (table === "attendance") {
      const winner = syncStamp(newRow) >= syncStamp(oldRow) ? newRow : oldRow;
      const merged = { ...oldRow, ...newRow };
      for (const field of ["amIn", "amOut", "pmIn", "pmOut", "otIn", "otOut"]) {
        merged[field] = oldRow[field] == null ? newRow[field] : newRow[field] == null ? oldRow[field] : winner[field];
      }
      merged.updatedAt = Math.max(syncStamp(oldRow), syncStamp(newRow));
      return merged;
    }
    return syncStamp(newRow) >= syncStamp(oldRow) ? newRow : oldRow;
  }
  function normalizePersonnel(data) {
    const originalPeople = Array.isArray(data.personnel) ? data.personnel : [];
    const peopleById = new Map();
    const rank = (person) => [person.archivedAt ? 1 : 0, Number(person.createdAt) || 0, String(person.employeeId || "")];
    const earlier = (a, b) => {
      const left = rank(a), right = rank(b);
      for (let i = 0; i < left.length; i++) {
        if (left[i] === right[i]) continue;
        return left[i] < right[i];
      }
      return false;
    };
    for (const person of originalPeople) {
      if (!person || typeof person !== "object") continue;
      const id = String(person.employeeId || "").trim();
      if (!id) continue;
      const existing = peopleById.get(id);
      if (!existing || earlier(person, existing)) peopleById.set(id, { ...person, homeCampusId: person.homeCampusId || LEGACY_CAMPUS_ID });
    }
    const groups = new Map();
    for (const person of peopleById.values()) {
      const identity = identityKey(person.lastName, person.firstName, person.middleInitial);
      const key = identity === "||" ? "employee:" + person.employeeId : campusPart(person.homeCampusId) + "|" + identity;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(person);
    }
    const remap = new Map();
    const canonical = [];
    for (const group of groups.values()) {
      group.sort((a, b) => earlier(a, b) ? -1 : earlier(b, a) ? 1 : 0);
      const winner = { ...group[0] };
      const winnerId = String(winner.employeeId);
      winner.identityKey = identityKey(winner.lastName, winner.firstName, winner.middleInitial) === "||" ? "employee:" + winner.employeeId : scopedIdentityKey(winner.homeCampusId, winner.lastName, winner.firstName, winner.middleInitial);
      for (const person of group) {
        remap.set(String(person.employeeId), winnerId);
        for (const [field, value] of Object.entries(person)) {
          if (["employeeId", "identityKey", "archivedAt", "createdAt"].includes(field)) continue;
          if ((winner[field] == null || winner[field] === "") && value != null && value !== "") winner[field] = value;
        }
      }
      canonical.push(winner);
    }
    canonical.sort((a, b) => String(a.employeeId).localeCompare(String(b.employeeId)));
    let changed = JSON.stringify(originalPeople) !== JSON.stringify(canonical);
    data.personnel = canonical;
    const remappedEmployee = (row) => {
      if (!row || typeof row !== "object") return row;
      const id = String(row.employeeId || "");
      const canonicalId = remap.get(id);
      return canonicalId && canonicalId !== id ? { ...row, employeeId: canonicalId } : row;
    };
    const originalEnrollments = Array.isArray(data.enrollments) ? data.enrollments : [];
    const enrollments = new Map();
    for (const source of originalEnrollments) {
      const row = remappedEmployee(source);
      const key = JSON.stringify([row.employeeId, row.method]);
      enrollments.set(key, enrollments.has(key) ? syncMergeRow("enrollments", enrollments.get(key), row) : row);
    }
    data.enrollments = [...enrollments.values()];
    changed ||= JSON.stringify(originalEnrollments) !== JSON.stringify(data.enrollments);
    const originalAttendance = Array.isArray(data.attendance) ? data.attendance : [];
    const attendance = new Map(), attendanceIdMap = new Map();
    for (const source of originalAttendance) {
      const row = remappedEmployee(source);
      const key = JSON.stringify([row.employeeId, row.date]);
      const prior = attendance.get(key);
      if (!prior) {
        attendance.set(key, row);
        if (row.id != null) attendanceIdMap.set(String(row.id), String(row.id));
        continue;
      }
      const stableId = prior.id ?? row.id;
      const merged = syncMergeRow("attendance", prior, row);
      if (stableId != null) merged.id = stableId;
      attendance.set(key, merged);
      if (row.id != null && stableId != null) attendanceIdMap.set(String(row.id), String(stableId));
    }
    data.attendance = [...attendance.values()];
    changed ||= JSON.stringify(originalAttendance) !== JSON.stringify(data.attendance);
    const originalLocations = Array.isArray(data.punchLocations) ? data.punchLocations : [];
    data.punchLocations = originalLocations.map((row) => {
      const canonicalId = attendanceIdMap.get(String(row?.attendanceId || ""));
      return canonicalId && canonicalId !== row.attendanceId ? { ...row, attendanceId: canonicalId } : row;
    });
    changed ||= JSON.stringify(originalLocations) !== JSON.stringify(data.punchLocations);
    const originalEvents = Array.isArray(data.punchEvents) ? data.punchEvents : [];
    data.punchEvents = originalEvents.map(remappedEmployee);
    changed ||= JSON.stringify(originalEvents) !== JSON.stringify(data.punchEvents);
    return changed;
  }
  function syncDiff(baseValue, currentValue) {
    const base = baseValue || fresh(), current = currentValue || fresh();
    const patch = { upserts: {}, deletes: {} };
    for (const [table, keyOf] of Object.entries(SYNC_ARRAY_KEYS)) {
      const oldRows = new Map((base[table] || []).map((row) => [String(keyOf(row)), row]));
      const newRows = new Map((current[table] || []).map((row) => [String(keyOf(row)), row]));
      const upserts = [];
      const deletes = [];
      for (const [key, row] of newRows) {
        if (!oldRows.has(key) || JSON.stringify(oldRows.get(key)) !== JSON.stringify(row)) upserts.push(row);
      }
      for (const key of oldRows.keys()) if (!newRows.has(key)) deletes.push(key);
      if (upserts.length) patch.upserts[table] = upserts;
      if (deletes.length) patch.deletes[table] = deletes;
    }
    for (const objectName of ["idSequences", "reportSettings"]) {
      const oldObject = base[objectName] || {}, newObject = current[objectName] || {};
      const upserts = {}, deletes = [];
      for (const [key, value] of Object.entries(newObject)) {
        if (!Object.prototype.hasOwnProperty.call(oldObject, key) || JSON.stringify(oldObject[key]) !== JSON.stringify(value)) upserts[key] = value;
      }
      for (const key of Object.keys(oldObject)) if (!Object.prototype.hasOwnProperty.call(newObject, key)) deletes.push(key);
      if (Object.keys(upserts).length) patch.upserts[objectName] = upserts;
      if (deletes.length) patch.deletes[objectName] = deletes;
    }
    return patch;
  }
  function syncHasChanges(patch) {
    return Object.keys(patch.upserts).length > 0 || Object.keys(patch.deletes).length > 0;
  }
  function syncApply(snapshotValue, patch) {
    const out = syncClean(snapshotValue);
    for (const [table, keyOf] of Object.entries(SYNC_ARRAY_KEYS)) {
      const rows = new Map((out[table] || []).map((row) => [String(keyOf(row)), row]));
      for (const key of patch.deletes?.[table] || []) rows.delete(String(key));
      for (const row of patch.upserts?.[table] || []) {
        const key = String(keyOf(row));
        rows.set(key, syncMergeRow(table, rows.get(key), row));
      }
      out[table] = [...rows.values()];
    }
    for (const objectName of ["idSequences", "reportSettings"]) {
      const object = { ...(out[objectName] || {}) };
      for (const key of patch.deletes?.[objectName] || []) delete object[key];
      for (const [key, value] of Object.entries(patch.upserts?.[objectName] || {})) {
        object[key] = objectName === "idSequences" ? Math.max(Number(object[key]) || 0, Number(value) || 0) : value;
      }
      out[objectName] = object;
    }
    return stripLegacyBiometricData(out);
  }
  function syncSetStatus(message, state) {
    if (syncStatusEl) {
      syncStatusEl.textContent = message;
      syncStatusEl.dataset.state = state || "";
    }
    window.dispatchEvent(new Event("dtr:sync-state"));
  }
  function hasCompletedLanSync() {
    if (!syncToken()) return false;
    try {
      const last = Number(localStorage.getItem(syncTimeName));
      return Number.isFinite(last) && last > 0;
    } catch {
      return false;
    }
  }
  function syncStatusText() {
    if (!syncToken()) return "Local data saved · LAN sync not configured";
    if (!navigator.onLine) return "Offline · data saved on this kiosk";
    try {
      const last = localStorage.getItem(syncTimeName);
      return last ? "Synced " + new Date(Number(last)).toLocaleTimeString() : "Waiting for first sync";
    } catch {
      return "LAN sync ready";
    }
  }
  function scheduleSync(delay = 1200) {
    if (syncBusy) {
      syncAgain = true;
      return;
    }
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      syncNow();
    }, delay);
  }
  async function syncNow() {
    if (syncBusy) {
      syncAgain = true;
      return;
    }
    const key = syncToken();
    if (!DB || !key || location.protocol === "file:") {
      syncLastSucceeded = false;
      syncSetStatus(syncStatusText(), key ? "offline" : "");
      return;
    }
    if (!navigator.onLine) {
      syncLastSucceeded = false;
      syncSetStatus(syncStatusText(), "offline");
      return;
    }
    syncBusy = true;
    syncLastSucceeded = false;
    syncAgain = false;
    syncSetStatus("Syncing local changes…", "syncing");
    const startVersion = DB._v;
    const needsFullSnapshot = !syncShadow || syncRevision == null;
    const hasLocalChanges = needsFullSnapshot || syncLocalVersion == null || syncLocalVersion !== startVersion;
    const localAtStart = hasLocalChanges ? syncClean(DB) : null;
    const payload = needsFullSnapshot ? { snapshot: localAtStart } : {
      sinceRevision: syncRevision,
      changes: hasLocalChanges ? syncDiff(syncShadow, localAtStart) : { upserts: {}, deletes: {} }
    };
    const controller = new AbortController();
    const requestTimer = setTimeout(() => controller.abort(), 20000);
    try {
      const sendSync = (value) => fetch(new URL("/api/sync", location.origin), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-DTR-Sync-Key": key },
        body: JSON.stringify(value),
        signal: controller.signal
      });
      let response = await sendSync(payload);
      let data = await response.json();
      if (data.needsFullSync) {
        response = await sendSync({ snapshot: localAtStart });
        data = await response.json();
      }
      if (!response.ok || (!data.snapshot && !Array.isArray(data.patches))) throw new Error(data.error || "LAN sync failed.");
      if (DB._v !== startVersion || dirty) {
        syncLastSucceeded = false;
        syncAgain = true;
        return;
      }
      if (!data.snapshot && data.patches.length === 0 && !hasLocalChanges && Number(data.revision) === syncRevision) {
        try {
          localStorage.setItem(syncTimeName, String(Date.now()));
        } catch {}
        syncLastSucceeded = true;
        syncSetStatus(syncStatusText(), "synced");
        return;
      }
      let canonical;
      if (data.snapshot) canonical = syncClean(data.snapshot);
      else {
        canonical = localAtStart || syncClean(DB);
        for (const patch of data.patches) canonical = syncApply(canonical, patch);
      }
      const during = { upserts: {}, deletes: {} };
      const merged = syncApply(canonical, during);
      merged.sessions = DB.sessions || [];
      merged._v = DB._v;
      DB = { ...fresh(), ...merged };
      const previousRevision = syncRevision;
      syncShadow = canonical;
      syncRevision = Number(data.revision) || 0;
      syncLocalVersion = DB._v;
      const remoteChanged = !!data.snapshot || data.patches.length > 0;
      try {
        await kv("readwrite", (s) => {
          if (hasLocalChanges || remoteChanged) s.put(DB, "db");
          if (remoteChanged || previousRevision !== syncRevision) {
            s.put(syncShadow, "syncShadow");
            s.put(syncRevision, "syncRevision");
          }
          return s.put(syncLocalVersion, "syncLocalVersion");
        });
        if (hasLocalChanges || remoteChanged) bc?.postMessage(DB._v);
      } catch {
        memoryOnly = true;
      }
      try {
        localStorage.setItem(syncTimeName, String(Date.now()));
      } catch {}
      syncLastSucceeded = true;
      syncSetStatus(syncStatusText(), "synced");
      if (syncHasChanges(during)) syncAgain = true;
    } catch (error) {
      const detail = error instanceof Error ? error.message : "LAN sync failed.";
      syncLastSucceeded = false;
      syncSetStatus(detail + " · data saved on this kiosk", "offline");
    } finally {
      clearTimeout(requestTimer);
      syncBusy = false;
      if (syncAgain) scheduleSync(1000);
    }
  }
  function showSyncSettings() {
    modal("LAN data sync", (body, dialog) => {
      const secret = h("input", { type: "password", inputmode: "numeric", maxlength: 8, pattern: "[0-9]{8}", autocomplete: "new-password", value: syncToken(), "aria-label": "8-digit LAN sync key" });
      const message = h("p", { class: "hr-mini", "aria-live": "polite" }, "Enter the eight-digit sync key shown by the LAN server. Attendance and enrollment updates stay in this kiosk's IndexedDB until a connection is available.");
      secret.addEventListener("input", () => { secret.value = secret.value.replace(/\D/g, "").slice(0, 8); });
      const saveButton = button("Save key and sync", { tone: "blue", onClick: async () => {
        const value = secret.value.trim();
        if (!/^\d{8}$/.test(value)) {
          message.textContent = "Enter exactly eight digits from the LAN server.";
          secret.focus();
          return;
        }
        try {
          if (syncToken() !== value) localStorage.removeItem(syncTimeName);
          localStorage.setItem(syncKeyName, value);
        } catch {}
        dialog.close();
        await syncNow();
      } });
      const clearButton = button("Clear key", { tone: "plain", onClick: async () => {
        try {
          localStorage.removeItem(syncKeyName);
        } catch {}
        dialog.close();
        syncSetStatus(syncStatusText(), "");
      } });
      fill(body, message, field("8-digit LAN sync key", secret), h("div", { class: "hr-actions" }, saveButton, clearButton));
    });
  }
  function mountSyncControl() {
    syncStatusEl = document.createElement("span");
    syncStatusEl.className = "hr-footer-sync-status";
    syncStatusEl.setAttribute("aria-label", "LAN synchronization status");
    syncStatusEl.setAttribute("role", "status");
    syncStatusEl.setAttribute("aria-live", "polite");
    syncStatusEl.textContent = syncStatusText();
    window.addEventListener("online", () => scheduleSync(100));
    window.addEventListener("offline", () => syncSetStatus(syncStatusText(), "offline"));
    setInterval(() => {
      if (navigator.onLine) scheduleSync(0);
    }, 60000);
  }
  async function save() {
    DB._v++;
    dirty = false;
    if (memoryOnly) return;
    try {
      await kv("readwrite", (s) => s.put(DB, "db"));
      bc?.postMessage(DB._v);
      scheduleSync();
    } catch {
      memoryOnly = true;
    }
  }
  async function load() {
    if (DB && !stale) return;
    let saved = null;
    let shadow = null;
    let revision = null;
    let localVersion = null;
    try {
      saved = await kv("readonly", (s) => s.get("db"));
      shadow = await kv("readonly", (s) => s.get("syncShadow"));
      revision = await kv("readonly", (s) => s.get("syncRevision"));
      localVersion = await kv("readonly", (s) => s.get("syncLocalVersion"));
    } catch {
      memoryOnly = true;
    }
    syncShadow = shadow || null;
    syncRevision = revision == null ? null : Number(revision);
    syncLocalVersion = localVersion == null ? null : Number(localVersion);
    const previousDB = saved ? { ...fresh(), ...saved } : null;
    DB = stripLegacyBiometricData({ ...fresh(), ...(saved || {}) });
    let migrated = !!previousDB && JSON.stringify(previousDB) !== JSON.stringify(DB);
    if (normalizePersonnel(DB)) migrated = true;
    if (ensureCampuses(DB)) migrated = true;
    if (normalizeUsers(DB)) migrated = true;
    if (DB.reportSettings && !DB.reportSettings.fpDefaultApplied) {
      for (const k of DB.kiosks) if (Array.isArray(k.allowedMethods) && !k.allowedMethods.includes("fingerprint")) k.allowedMethods = kioskMethods([...k.allowedMethods, "fingerprint"]);
      DB.reportSettings.fpDefaultApplied = Date.now();
      migrated = true;
    }
    if (Array.isArray(DB.overrideCredentials) && DB.overrideCredentials.some((row) => row && !row.id && row.adminUserId)) {
      DB.overrideCredentials = DB.overrideCredentials.map((row) => row && !row.id && row.adminUserId ? { ...row, id: row.adminUserId } : row);
      migrated = true;
    }
    if (migrated) {
      DB._v = Math.max(Number(DB._v) || 0, Number(localVersion) || 0) + 1;
      try {
        await kv("readwrite", (s) => s.put(DB, "db"));
        bc?.postMessage(DB._v);
      } catch {
        memoryOnly = true;
      }
    }
    stale = false;
    await syncNow();
    if (!saved && !DB.users.length && !DB.personnel.length && !DB.enrollments.length && !DB.attendance.length) await seed();
  }
  async function seed() {
    DB.departments = WORKBOOK_DEPARTMENTS.map((d) => ({ ...d }));
    const b = globalThis.__PERSONNEL_XLSX__;
    if (b) {
      for (const { record: r } of parsePersonnel(await readSheet(b64(b)))) if (r) insertPerson(r);
    }
    await save();
  }
  var iso = (ms) => ms == null ? null : new Date(ms).toISOString();
  var audit = (actor, action, target) => {
    DB.auditLog.push({ id: uuid(), actor, action, target, createdAt: Date.now() });
  };
  var text = (v, max = 160) => {
    if (typeof v !== "string" || v.length > max) throw new E(`Fields must be text under ${max} characters.`);
    return v.trim();
  };
  var ok = (data, extra = {}) => ({ status: 200, data, ...extra });
  var needBody = (c) => {
    if (!c.body || typeof c.body !== "object" || Array.isArray(c.body)) throw new E("Invalid request.");
    return c.body;
  };
  var hasRole = (u, ...r) => !!u && u.roles.some((x) => r.includes(x));
  function requireRole(u, roles) {
    if (!u) throw new E("Sign in to continue.", 401);
    if (!hasRole(u, ...roles)) throw new E("Your account does not have access to this operation.", 403);
  }
  var store = (k) => {
    try {
      return k === "session" ? sessionStorage : localStorage;
    } catch {
      return null;
    }
  };
  var mem = {};
  var getTok = (k) => {
    try {
      return store(k).getItem(`ISUFSTDTR-${k}`);
    } catch {
      return mem[k] ?? null;
    }
  };
  var setTok = (k, v) => {
    try {
      v ? store(k).setItem(`ISUFSTDTR-${k}`, v) : store(k).removeItem(`ISUFSTDTR-${k}`);
    } catch {
      mem[k] = v;
    }
  };
  var pub = (u) => ({ id: u.id, email: u.email, name: u.name, roles: [...u.roles], campusIds: u.roles.includes("super_admin") ? [] : [...u.campusIds ?? []], allCampuses: u.roles.includes("super_admin"), disabled: !!u.disabledAt, createdAt: u.createdAt });
  var meOut = (u) => ({ id: u.id, email: u.email, name: u.name, roles: u.roles, campusIds: [...u.campusIds ?? []], allCampuses: !!u.allCampuses });
  var personOut = (p, enrolled = [], fingers = []) => ({
    employeeId: p.employeeId,
    firstName: p.firstName,
    lastName: p.lastName,
    middleInitial: p.middleInitial,
    department: p.department,
    position: p.position,
    category: p.category,
    email: p.email,
    archivedAt: iso(p.archivedAt),
    homeCampusId: p.homeCampusId,
    enrolled: ["qr", ...enrolled],
    fingers
  });
  var recordOut = (r) => ({ ...r, updatedAt: iso(r.updatedAt) });
  var enrollmentMap = () => {
    const m = /* @__PURE__ */ new Map();
    for (const e of DB.enrollments) m.set(e.employeeId, [...m.get(e.employeeId) ?? [], e.method]);
    return m;
  };
  var byName = (a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName);
  var peopleOut = (list) => {
    const e = enrollmentMap();
    const fp = new Map(DB.enrollments.filter((x) => x.method === "fingerprint").map((x) => [x.employeeId, (fpNormalizeTemplate(x.template)?.fingers ?? []).map((f) => f.finger)]));
    return [...list].sort(byName).map((p) => personOut(p, e.get(p.employeeId), fp.get(p.employeeId)));
  };
  var kioskOut = (k) => ({
    id: k.id,
    name: k.name,
    location: k.location,
    campusId: k.campusId,
    allowOtherCampuses: !!k.allowOtherCampuses,
    allowedMethods: kioskMethods(k.allowedMethods),
    paired: !!k.sessionHash,
    revoked: !!k.revokedAt,
    pairingExpiresAt: iso(k.pairingExpiresAt),
    sessionExpiresAt: iso(k.sessionExpiresAt),
    lastSeenAt: iso(k.lastSeenAt),
    createdAt: iso(k.createdAt)
  });
  var campusOf = (p) => p?.homeCampusId || LEGACY_CAMPUS_ID;
  var campusCode = (campusId) => DB.campuses.find((c) => c.id === campusId)?.code ?? campusId;
  function nextId(dep, campusId = LEGACY_CAMPUS_ID) {
    const year = (/* @__PURE__ */ new Date()).getUTCFullYear();
    const key = campusId === LEGACY_CAMPUS_ID ? `${year}-${dep}` : `${campusId}-${year}-${dep}`;
    let id;
    do {
      const n = DB.idSequences[key] = (DB.idSequences[key] ?? 0) + 1;
      id = `${campusCode(campusId)}-${String(year).slice(-2)}-${dep}-${String(n).padStart(4, "0")}`;
    } while (DB.personnel.some((p) => p.employeeId === id));
    return id;
  }
  function insertPerson(r) {
    const campusId = r.homeCampusId || LEGACY_CAMPUS_ID;
    const employeeId = nextId(r.department, campusId);
    DB.personnel.push({
      employeeId,
      identityKey: r.identityKey,
      firstName: r.firstName,
      lastName: r.lastName,
      middleInitial: r.middleInitial,
      department: r.department,
      position: r.position,
      category: r.category,
      email: r.email,
      archivedAt: null,
      homeCampusId: campusId,
      createdAt: Date.now()
    });
    return employeeId;
  }
  async function recordUpload(kind, filename, raw, actor, added) {
    const id = uuid();
    DB.imports.push({ id, kind, filename, fileKey: await sha(raw), added, createdBy: actor, createdAt: Date.now() });
    return id;
  }
  var kioskSession = async () => {
    const t = getTok("kiosk");
    if (!t || !/^[a-f0-9]{64}$/.test(t)) return null;
    const h2 = await sha(t);
    return DB.kiosks.find((k) => k.sessionHash === h2 && !k.revokedAt && k.sessionExpiresAt > Date.now()) ?? null;
  };
  var activeGrant = (kid) => DB.overrideGrants.find((g) => g.kioskId === kid && !g.endedAt && g.expiresAt > Date.now() && g.used < g.maxPunches);
  async function sessionUser() {
    const t = getTok("session");
    if (!t || !/^[a-f0-9]{64}$/.test(t)) return null;
    const h2 = await sha(t), s = DB.sessions.find((x) => x.tokenHash === h2 && x.expiresAt > Date.now());
    const u = s && DB.users.find((x) => x.id === s.userId && !x.disabledAt);
    if (!s || !u) {
      if (s) {
        DB.sessions = DB.sessions.filter((x) => x.tokenHash !== h2);
        dirty = true;
        releaseAccountSession(s.userId, h2);
      }
      setTok("session", null);
      return null;
    }
    if (syncToken() && location.protocol !== "file:") {
      let result;
      try {
        result = await accountSessionCall(s.centralized ? "check" : "claim", { userId: s.userId, sessionHash: h2 });
      } catch (error) {
        if (!s.centralized && error?.status === 409) {
          DB.sessions = DB.sessions.filter((x) => x.tokenHash !== h2);
          dirty = true;
          setTok("session", null);
          return null;
        }
        throw new E("The LAN server is unavailable, so this account's session cannot be verified.", 503);
      }
      if (!result?.active) {
        DB.sessions = DB.sessions.filter((x) => x.tokenHash !== h2);
        dirty = true;
        setTok("session", null);
        return null;
      }
      if (!s.centralized) {
        const remainingLease = Number(result.expiresAt) - Number(result.serverTime);
        if (Number.isFinite(remainingLease) && remainingLease > 0) s.expiresAt = Date.now() + remainingLease;
        s.centralized = true;
        dirty = true;
      }
    }
    return pub(u);
  }
  var isSuperUser = (u) => !!u && Array.isArray(u.roles) && u.roles.includes("super_admin");
  function userCampusIds(u) {
    if (!u) return [];
    const row = DB.users.find((x) => x.id === u.id) ?? u;
    const valid = DB.campuses.map((c) => c.id);
    if (isSuperUser(row)) return valid;
    const mine = new Set(Array.isArray(row.campusIds) ? row.campusIds : []);
    return valid.filter((id) => mine.has(id));
  }
  var canAccessCampus = (u, campusId) => userCampusIds(u).includes(campusId);
  function requireCampusAccess(u, campusId, what = "that campus") {
    if (!canAccessCampus(u, campusId)) throw new E(`Your account does not have access to ${what}.`, 403);
  }
  function campusScope(u, requested) {
    const allowed = userCampusIds(u);
    if (!allowed.length) throw new E("Your account is not assigned to a campus. Ask an administrator to assign one.", 403);
    const wanted = typeof requested === "string" ? requested.trim() : "";
    if (!wanted || wanted === "all") return new Set(allowed);
    if (!allowed.includes(wanted)) throw new E("Your account does not have access to that campus.", 403);
    return new Set([wanted]);
  }
  var campusListOut = (ids) => DB.campuses.filter((c) => ids.includes(c.id)).map(({ id, code, name }) => ({ id, code, name }));
  var kioskScope = (k) => new Set([k.campusId || LEGACY_CAMPUS_ID, ...k.allowOtherCampuses ? DB.campuses.map((c) => c.id) : []]);
  function cleanCampusIds(list) {
    if (list == null) return [];
    if (!Array.isArray(list)) throw new E("Choose valid campuses.");
    const valid = new Set(DB.campuses.map((c) => c.id));
    const out = [...new Set(list.map(String))];
    if (out.some((id) => !valid.has(id))) throw new E("Choose valid campuses.");
    return out;
  }
  var signatoriesFor = (campusId) => ({
    ...DEFAULT_SIGNATORIES,
    ...campusId === LEGACY_CAMPUS_ID ? DB.reportSettings.signatories ?? {} : {},
    ...DB.reportSettings[`signatories:${campusId}`] ?? {}
  });
  async function route(ctx) {
    const { url, method } = ctx, action = url.searchParams.get("action");
    try {
      await load();
      const publicAuthAction = url.pathname === "/api/auth" && ["status", "setup", "login", "logout"].includes(action);
      const publicKioskStatus = url.pathname === "/api/kiosks" && method === "GET" && action === "status";
      const kioskPunch = url.pathname === "/api/hrmo" && ctx.kioskMode && method === "POST" && action === "punch";
      const publicAction = publicAuthAction || publicKioskStatus || kioskPunch;
      const c = { ...ctx, action, user: publicAction ? null : await sessionUser() };
      switch (url.pathname) {
        case "/api/auth":
          return await authApi(c);
        case "/api/hrmo":
          return await hrmoApi(c);
        case "/api/personnel":
          return await personnelApi(c);
        case "/api/kiosks":
          return await kiosksApi(c);
        case "/api/users":
          return await usersApi(c);
        case "/api/campuses":
          return await campusesApi(c);
        case "/api/leave":
          return await leaveApi(c);
        case "/api/e201":
          return await e201Api(c);
        case "/api/dtr-tracking":
          return await dtrTrackingApi(c);
        case "/api/export":
          return exportApi(c);
        case "/api/database":
          return await databaseApi(c);
        default:
          return { status: 404, data: { error: "Not found." } };
      }
    } catch (e) {
      if (e instanceof E) return { status: e.status, data: { error: e.message } };
      console.error(e);
      return { status: 500, data: { error: "The operation could not complete. Please retry." } };
    } finally {
      if (DB && (method !== "GET" || dirty)) await save();
    }
  }
  var pwProblem = (p) => typeof p !== "string" || p.length < 10 ? "Password must be at least 10 characters." : p.length > 200 ? "Password is too long." : null;
  async function createUser({ email, name = "", password, roles, campusIds = [] }) {
    email = String(email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && !/^[a-z0-9._-]{3,}$/.test(email)) throw new E("Enter a valid email address or username.");
    const problem = pwProblem(password);
    if (problem) throw new E(problem);
    if (!Array.isArray(roles) || !roles.length || roles.some((r) => !ROLES.includes(r))) throw new E(`Roles must be from: ${ROLES.join(", ")}.`);
    const superUser = roles.includes("super_admin");
    const campuses = cleanCampusIds(campusIds);
    if (!superUser && !campuses.length) throw new E("Assign the account to at least one campus.");
    if (DB.users.some((u2) => String(u2.email || "").trim().toLowerCase() === email)) throw new E("An account with that email or username already exists.", 409);
    const u = { id: uuid(), email, name: String(name).trim().slice(0, 120), passwordHash: await hashSecret(password), roles: [...new Set(roles)], campusIds: superUser ? [] : campuses, failedAttempts: 0, lockedUntil: null, disabledAt: null, createdAt: Date.now(), updatedAt: Date.now() };
    DB.users.push(u);
    return pub(u);
  }
  async function startSession(u) {
    const savedToken = getTok("pending-session");
    const token = savedToken && /^[a-f0-9]{64}$/.test(savedToken) ? savedToken : rnd(32);
    setTok("pending-session", token);
    const now = Date.now();
    DB.sessions = DB.sessions.filter((s) => s.expiresAt > now);
    await flushPendingAccountSessionRelease();
    const tokenHash = await sha(token);
    const localExpiry = now + SESSION_MS;
    const lease = syncToken() && location.protocol !== "file:"
      ? await accountSessionCall("claim", { userId: u.id, sessionHash: tokenHash })
      : null;
    const remainingLease = Number(lease?.expiresAt) - Number(lease?.serverTime);
    const expiresAt = Number.isFinite(remainingLease) && remainingLease > 0 ? Date.now() + remainingLease : localExpiry;
    DB.sessions.push({ tokenHash, userId: u.id, expiresAt, centralized: !!lease, createdAt: now });
    setTok("session", token);
    setTok("pending-session", null);
  }
  async function setPassword(id, password, keepHash) {
    const problem = pwProblem(password);
    if (problem) throw new E(problem);
    const u = DB.users.find((x) => x.id === id);
    u.passwordHash = await hashSecret(password);
    u.failedAttempts = 0;
    u.lockedUntil = null;
    DB.sessions = DB.sessions.filter((s) => s.userId !== id || s.tokenHash === keepHash);
  }
  async function authApi(c) {
    const { user, action } = c;
    if (c.method === "GET" && action === "me") return ok({ user: user && meOut(user) });
    const waitingForSync = !!syncToken() && location.protocol !== "file:" && !hasCompletedLanSync();
    if (c.method === "GET" && action === "status") return ok({ needsSetup: DB.users.length === 0 && !waitingForSync, waitingForSync: DB.users.length === 0 && waitingForSync, persistent: !memoryOnly });
    if (c.method !== "POST") throw new E("Method not allowed.", 405);
    if (action === "logout") {
      const t = getTok("session");
      if (t) {
        const h2 = await sha(t);
        const session = DB.sessions.find((x) => x.tokenHash === h2);
        DB.sessions = DB.sessions.filter((s) => s.tokenHash !== h2);
        if (session) await releaseAccountSession(session.userId, h2);
      }
      setTok("session", null);
      return ok({ ok: true });
    }
    const b = needBody(c), me = meOut;
    if (action === "setup") {
      if (DB.users.length) throw new E("Setup is already complete.", 403);
      if (waitingForSync) throw new E("Finish the first LAN sync before creating the Super Admin. Accounts already exist on the server.", 409);
      const u = await createUser({ email: b.email, name: b.name, password: b.password, roles: ["super_admin"] });
      audit(u.id, "user_create", u.id);
      await startSession(u);
      return ok({ user: me(u) });
    }
    if (action === "login") {
      const email = String(b.email || "").trim().toLowerCase();
      const now = Date.now();
      const matches = DB.users.filter((x) => String(x.email || "").trim().toLowerCase() === email).sort((a, b2) => (a.createdAt || 0) - (b2.createdAt || 0));
      const live = matches.filter((x) => !x.disabledAt);
      if (matches.length && matches.every((x) => x.lockedUntil > now)) throw new E("Too many failed attempts. Try again in a few minutes.", 429);
      let u = null;
      for (const candidate of live) {
        if (candidate.lockedUntil > now) continue;
        if (await verifySecret(String(b.password || ""), candidate.passwordHash)) {
          u = candidate;
          break;
        }
      }
      if (!live.length) await verifySecret(String(b.password || ""), null);
      if (!u) {
        for (const candidate of matches) {
          const f = (candidate.failedAttempts || 0) + 1;
          candidate.failedAttempts = f >= 5 ? 0 : f;
          candidate.lockedUntil = f >= 5 ? Date.now() + LOCK_MS : null;
        }
        if (!DB.users.length && waitingForSync) throw new E("This browser has not finished its first LAN sync. Open Sync settings, wait for a successful sync, then reload.", 401);
        throw new E("Incorrect email or password.", 401);
      }
      u.failedAttempts = 0;
      u.lockedUntil = null;
      await startSession(u);
      return ok({ user: me(pub(u)) });
    }
    if (action === "password") {
      if (!user) throw new E("Sign in first.", 401);
      const row = DB.users.find((x) => x.id === user.id);
      if (!await verifySecret(String(b.currentPassword || ""), row.passwordHash)) throw new E("Current password is incorrect.", 403);
      await setPassword(user.id, b.newPassword, await sha(getTok("session")));
      return ok({ ok: true });
    }
    throw new E("Unknown action.");
  }
  var userCampusOverlap = (actor, target) => {
    const mine = new Set(userCampusIds(actor));
    return (target.campusIds || []).some((id) => mine.has(id));
  };
  function canManageUser(actor, target) {
    if (isSuperUser(actor)) return true;
    if (!hasRole(actor, "admin")) return false;
    if (!target.roles.every((r) => CAMPUS_ADMIN_ASSIGNABLE.includes(r))) return false;
    const mine = new Set(userCampusIds(actor));
    return (target.campusIds || []).length > 0 && target.campusIds.every((id) => mine.has(id));
  }
  async function usersApi(c) {
    requireRole(c.user, ADMIN_ROLES);
    const actor = c.user, superActor = isSuperUser(actor);
    const assignable = superActor ? [...ROLES] : [...CAMPUS_ADMIN_ASSIGNABLE];
    const ownCampuses = () => new Set(userCampusIds(actor));
    if (c.method === "GET") {
      const counts = new Map();
      for (const u of DB.users) {
        const e = String(u.email || "").trim().toLowerCase();
        counts.set(e, (counts.get(e) || 0) + 1);
      }
      const visible = DB.users.filter((u) => superActor || !isSuperUser(u) && userCampusOverlap(actor, u));
      return ok({
        users: [...visible].sort((a, b2) => a.createdAt - b2.createdAt).map((u) => ({ ...pub(u), confirmed: !u.disabledAt, manageable: canManageUser(actor, u), duplicateEmail: counts.get(String(u.email || "").trim().toLowerCase()) > 1 })),
        campuses: campusListOut(userCampusIds(actor)),
        assignableRoles: assignable
      });
    }
    const b = needBody(c);
    if (c.action === "create") {
      const roles = Array.isArray(b.roles) ? b.roles : [];
      if (roles.some((r) => !assignable.includes(r))) throw new E("You can only create HR Officer and Viewer accounts for your own campus.", 403);
      const campusIds = cleanCampusIds(b.campusIds);
      if (!superActor) {
        const mine = ownCampuses();
        if (!campusIds.length || campusIds.some((id) => !mine.has(id))) throw new E("Choose one or more of your own campuses.", 403);
      }
      const u = await createUser({ email: b.email, name: b.name, password: b.password, roles, campusIds });
      audit(actor.id, "user_create", `${u.id}:${u.campusIds.join(",")}`);
      return ok({ user: u });
    }
    const target = DB.users.find((u) => u.id === String(b.id || ""));
    if (!target || !(superActor || !isSuperUser(target) && userCampusOverlap(actor, target))) throw new E("Account not found.", 404);
    if (!canManageUser(actor, target)) throw new E("Your account cannot manage that account.", 403);
    const lastSuper = () => DB.users.filter((u) => !u.disabledAt && u.roles.includes("super_admin")).length <= 1 && target.roles.includes("super_admin");
    if (c.action === "reset-password") {
      await setPassword(target.id, b.password);
      target.updatedAt = Date.now();
      await revokeAccountSessions(target.id);
      audit(actor.id, "user_password_reset", target.id);
      return ok({ saved: true });
    }
    if (c.action === "set-roles" || c.action === "set-access") {
      if (!Array.isArray(b.roles) || !b.roles.length || b.roles.some((r) => !ROLES.includes(r))) throw new E("Choose valid roles.");
      if (b.roles.some((r) => !assignable.includes(r))) throw new E("You can only assign HR Officer and Viewer roles.", 403);
      const nextRoles = [...new Set(b.roles)], nextSuper = nextRoles.includes("super_admin");
      if (!nextSuper && lastSuper()) throw new E("At least one active Super Admin is required.");
      let nextCampuses = b.campusIds === void 0 ? [...target.campusIds || []] : cleanCampusIds(b.campusIds);
      if (nextSuper) nextCampuses = [];
      else {
        if (!superActor) {
          const mine = ownCampuses();
          if (nextCampuses.some((id) => !mine.has(id))) throw new E("Choose one or more of your own campuses.", 403);
        }
        if (!nextCampuses.length) throw new E("Assign the account to at least one campus.");
      }
      target.roles = nextRoles;
      target.campusIds = nextCampuses;
      target.updatedAt = Date.now();
      audit(actor.id, "user_access", `${target.id}:${nextRoles.join(",")}:${nextCampuses.join(",")}`);
      return ok({ saved: true });
    }
    if (c.action === "set-disabled") {
      if (target.id === actor.id) throw new E("You cannot disable your own account.");
      if (b.disabled && lastSuper()) throw new E("At least one active Super Admin is required.");
      target.disabledAt = b.disabled ? Date.now() : null;
      target.updatedAt = Date.now();
      if (b.disabled) {
        DB.sessions = DB.sessions.filter((s) => s.userId !== target.id);
        await revokeAccountSessions(target.id);
      }
      audit(actor.id, b.disabled ? "user_disable" : "user_enable", target.id);
      return ok({ saved: true });
    }
    throw new E("Unknown action.");
  }
  // ---------------- E-201 file, leave / LWOP issuances, DTR submission tracking ----------------
  var LEAVE_TYPES = [
    { id: "vacation", label: "Vacation Leave", ref: "Sec. 51, Rule XVI, Omnibus Rules Implementing E.O. No. 292", credit: "vacation" },
    { id: "mandatory", label: "Mandatory/Forced Leave", ref: "Sec. 25, Rule XVI, Omnibus Rules Implementing E.O. No. 292", credit: "vacation" },
    { id: "sick", label: "Sick Leave", ref: "Sec. 43, Rule XVI, Omnibus Rules Implementing E.O. No. 292", credit: "sick" },
    { id: "maternity", label: "Maternity Leave", ref: "R.A. No. 11210 / IRR issued by CSC, DOLE and SSS", credit: null },
    { id: "paternity", label: "Paternity Leave", ref: "R.A. No. 8187 / CSC MC No. 71, s. 1998, as amended", credit: null },
    { id: "special_privilege", label: "Special Privilege Leave", ref: "Sec. 21, Rule XVI, Omnibus Rules Implementing E.O. No. 292", credit: null },
    { id: "solo_parent", label: "Solo Parent Leave", ref: "R.A. No. 8972 / CSC MC No. 8, s. 2004", credit: null },
    { id: "study", label: "Study Leave", ref: "Sec. 68, Rule XVI, Omnibus Rules Implementing E.O. No. 292", credit: null },
    { id: "vawc", label: "10-Day VAWC Leave", ref: "R.A. No. 9262 / CSC MC No. 15, s. 2005", credit: null },
    { id: "rehabilitation", label: "Rehabilitation Privilege", ref: "Sec. 55, Rule XVI, Omnibus Rules Implementing E.O. No. 292", credit: null },
    { id: "special_women", label: "Special Leave Benefits for Women", ref: "R.A. No. 9710 / CSC MC No. 25, s. 2010", credit: null },
    { id: "special_emergency", label: "Special Emergency (Calamity) Leave", ref: "CSC MC No. 2, s. 2012, as amended", credit: null },
    { id: "adoption", label: "Adoption Leave", ref: "R.A. No. 8552", credit: null },
    { id: "others", label: "Others (specify)", ref: "", credit: null }
  ];
  var LEAVE_DETAIL = {
    vacation: ["within_ph", "abroad"],
    special_privilege: ["within_ph", "abroad"],
    sick: ["hospital", "outpatient"],
    special_women: ["illness"],
    study: ["masters", "bar_review"],
    others: ["monetization", "terminal"]
  };
  var LEAVE_DETAIL_LABEL = {
    within_ph: "Within the Philippines",
    abroad: "Abroad (specify)",
    hospital: "In Hospital (specify illness)",
    outpatient: "Out Patient (specify illness)",
    illness: "Specify illness",
    masters: "Completion of Master's Degree",
    bar_review: "BAR/Board Examination Review",
    monetization: "Monetization of Leave Credits",
    terminal: "Terminal Leave"
  };
  var E201_TYPES = [
    ["pds", "Personal Data Sheet (CS Form No. 212)", true],
    ["appointment", "Appointment (CS Form No. 33-B) / Contract", true],
    ["oath", "Oath of Office", true],
    ["assumption", "Assumption to Duty (CS Form No. 4)", true],
    ["service_record", "Service Record", true],
    ["eligibility", "Civil Service Eligibility / PRC License", true],
    ["education", "Diploma / Transcript of Records", true],
    ["birth", "PSA Birth Certificate", true],
    ["nbi", "NBI / Police Clearance", true],
    ["medical", "Medical Certificate", true],
    ["saln", "Statement of Assets, Liabilities and Net Worth (SALN)", true],
    ["performance", "Performance Rating (SPMS / IPCR)", true],
    ["marriage", "PSA Marriage Certificate (if applicable)", false],
    ["trainings", "Training / Seminar Certificates", false],
    ["position", "Position Description Form (CS Form No. 1)", false],
    ["designation", "Designation / Special Orders / Memoranda", false],
    ["other", "Other document", false]
  ];
  var r3 = (n) => Math.round(n * 1e3) / 1e3;
  var optText = (v, max) => v == null ? "" : text(v, max);
  function numIn(v, label, { min = 0, max = 9999 } = {}) {
    const n = Number(v);
    if (v === "" || v == null || !Number.isFinite(n) || n < min || n > max) throw new E(`${label} must be a number from ${min} to ${max}.`);
    return r3(n);
  }
  function workingDays(from, to) {
    let n = 0;
    for (let t = Date.parse(`${from}T00:00:00Z`), end = Date.parse(`${to}T00:00:00Z`); t <= end; t += 864e5) {
      const d = new Date(t).getUTCDay();
      if (d !== 0 && d !== 6) n++;
    }
    return n;
  }
  function scopedPerson(u, employeeId, allowArchived = false) {
    const p = DB.personnel.find((x) => x.employeeId === String(employeeId || ""));
    if (!p || !allowArchived && p.archivedAt) throw new E("Personnel not found.", 404);
    requireCampusAccess(u, campusOf(p), "this person's campus");
    return p;
  }
  function nextControl(prefix, campusId) {
    const year = campusNow().date.slice(0, 4), key = `${prefix}-${campusId}-${year}`;
    let no;
    do {
      const n = DB.idSequences[key] = (DB.idSequences[key] ?? 0) + 1;
      no = `${prefix}-${campusCode(campusId)}-${year}-${String(n).padStart(4, "0")}`;
    } while (DB.leaveRequests.some((r) => r.controlNo === no) || DB.issuances.some((i) => i.controlNo === no));
    return no;
  }
  var creditKeyOf = (typeId) => LEAVE_TYPES.find((t) => t.id === typeId)?.credit ?? null;
  function snapshotCredits(employeeId) {
    const cr = DB.leaveCredits.find((x) => x.employeeId === employeeId);
    return cr ? { asOf: cr.asOf, vacation: cr.vacation, sick: cr.sick } : null;
  }
  function leaveFields(b, kind) {
    const type = kind === "lwop" ? { id: "lwop" } : LEAVE_TYPES.find((t) => t.id === b.leaveType);
    if (!type) throw new E("Choose a type of leave.");
    const dateFrom = String(b.dateFrom || ""), dateTo = String(b.dateTo || "");
    if (!validDate(dateFrom) || !validDate(dateTo) || dateTo < dateFrom) throw new E("Enter valid inclusive dates (From must not be after To).");
    const span = Math.round((Date.parse(`${dateTo}T00:00:00Z`) - Date.parse(`${dateFrom}T00:00:00Z`)) / 864e5) + 1;
    if (span > 366) throw new E("One application cannot cover more than 366 days.");
    const auto = b.days === void 0 || b.days === null || b.days === "";
    const days = auto ? workingDays(dateFrom, dateTo) : numIn(b.days, "Number of working days", { min: 0.5, max: span });
    if (days < 0.5) throw new E("The selected dates have no working days. Enter the number of days manually.");
    if (Math.abs(days * 2 - Math.round(days * 2)) > 1e-9) throw new E("Days must be whole or half days.");
    const allowed = LEAVE_DETAIL[type.id] ?? [];
    const leaveDetail = b.leaveDetail ? String(b.leaveDetail) : "";
    if (leaveDetail && !allowed.includes(leaveDetail)) throw new E("Choose a valid leave detail.");
    const reason = optText(b.reason, 500);
    if (kind === "lwop" && !reason) throw new E("State the reason for the leave without pay.");
    if (type.id === "others" && !optText(b.detailText, 300)) throw new E("Specify the type of leave under Others.");
    return {
      leaveType: type.id,
      leaveDetail,
      detailText: optText(b.detailText, 300),
      dateFrom,
      dateTo,
      days,
      commutation: kind === "lwop" ? "not_requested" : b.commutation === "requested" ? "requested" : "not_requested",
      reason,
      filedOn: validDate(b.filedOn) ? b.filedOn : campusNow().date
    };
  }
  function assertNoOverlap(employeeId, from, to, exceptId) {
    if (DB.leaveRequests.some((x) => x.employeeId === employeeId && x.id !== exceptId && (x.status === "pending" || x.status === "approved") && x.dateFrom <= to && x.dateTo >= from)) throw new E("This employee already has a pending or approved application overlapping these dates.", 409);
  }
  async function leaveApi(c) {
    const { user, method } = c;
    requireRole(user, method === "GET" ? [...HR_ROLES, "viewer"] : HR_ROLES);
    if (method === "GET") {
      const scope = campusScope(user, c.url.searchParams.get("campus"));
      const people = new Set(DB.personnel.filter((p) => scope.has(campusOf(p))).map((p) => p.employeeId));
      const eid = c.url.searchParams.get("employeeId"), st = c.url.searchParams.get("status");
      const requests = DB.leaveRequests.filter((r) => people.has(r.employeeId) && (!eid || r.employeeId === eid) && (!st || st === "all" || r.status === st)).sort((a, b2) => b2.createdAt - a.createdAt).slice(0, 1e3);
      return ok({ requests, credits: DB.leaveCredits.filter((x) => people.has(x.employeeId)), campuses: campusListOut(userCampusIds(user)) });
    }
    const b = needBody(c), action = c.action, actor = user.id;
    if (action === "set-credits") {
      const p = scopedPerson(user, b.employeeId);
      const asOf = validDate(b.asOf) ? b.asOf : campusNow().date;
      const vacation = numIn(b.vacation, "Vacation leave credits"), sick = numIn(b.sick, "Sick leave credits");
      const row = DB.leaveCredits.find((x) => x.employeeId === p.employeeId);
      if (row) Object.assign(row, { asOf, vacation, sick, campusId: campusOf(p), updatedAt: Date.now() });
      else DB.leaveCredits.push({ id: p.employeeId, employeeId: p.employeeId, campusId: campusOf(p), asOf, vacation, sick, createdAt: Date.now(), updatedAt: Date.now() });
      audit(actor, "leave_credits_set", `${p.employeeId}:${vacation}:${sick}`);
      return ok({ saved: true });
    }
    if (action === "create") {
      const kind = b.kind === "lwop" ? "lwop" : "leave";
      const p = scopedPerson(user, b.employeeId);
      const f = leaveFields(b, kind);
      assertNoOverlap(p.employeeId, f.dateFrom, f.dateTo, null);
      const r = {
        id: uuid(),
        controlNo: nextControl(kind === "lwop" ? "LW" : "LV", campusOf(p)),
        kind,
        employeeId: p.employeeId,
        campusId: campusOf(p),
        ...f,
        status: "pending",
        recommendation: "",
        recommendationReason: "",
        daysWithPay: 0,
        daysWithoutPay: 0,
        approvedOthers: "",
        disapprovedReason: "",
        decidedOn: null,
        decidedBy: null,
        credits: snapshotCredits(p.employeeId),
        deducted: null,
        createdBy: actor,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      DB.leaveRequests.push(r);
      audit(actor, "leave_create", `${r.controlNo}:${r.employeeId}`);
      return ok({ request: r });
    }
    const r = DB.leaveRequests.find((x) => x.id === String(b.id || ""));
    if (!r) throw new E("Application not found.", 404);
    const p = scopedPerson(user, r.employeeId, true);
    if (action === "update") {
      if (r.status !== "pending") throw new E("Only pending applications can be edited.", 409);
      const f = leaveFields(r.kind === "lwop" ? { ...b } : b, r.kind);
      assertNoOverlap(r.employeeId, f.dateFrom, f.dateTo, r.id);
      Object.assign(r, f, { credits: snapshotCredits(r.employeeId), updatedAt: Date.now() });
      audit(actor, "leave_edit", r.controlNo);
      return ok({ request: r });
    }
    if (action === "decide") {
      if (r.status !== "pending") throw new E("This application has already been decided.", 409);
      const before = snapshotCredits(r.employeeId);
      const decidedOn = validDate(b.decidedOn) ? b.decidedOn : campusNow().date;
      const recommendation = ["approval", "disapproval"].includes(b.recommendation) ? b.recommendation : "";
      const recommendationReason = optText(b.recommendationReason, 300);
      if (b.decision === "disapproved") {
        const why = optText(b.disapprovedReason, 300);
        if (!why) throw new E("State the reason for disapproval.");
        Object.assign(r, { status: "disapproved", disapprovedReason: why, daysWithPay: 0, daysWithoutPay: 0 });
      } else if (b.decision === "approved") {
        const key = r.kind === "lwop" ? null : creditKeyOf(r.leaveType);
        const blank = (v) => v === void 0 || v === null || v === "";
        let pay, without;
        if (r.kind === "lwop") {
          pay = 0;
          without = r.days;
        } else {
          pay = blank(b.daysWithPay) ? r.days : numIn(b.daysWithPay, "Days with pay", { min: 0, max: r.days });
          without = blank(b.daysWithoutPay) ? r3(r.days - pay) : numIn(b.daysWithoutPay, "Days without pay", { min: 0, max: r.days });
        }
        if (Math.abs(r3(pay + without) - r.days) > 5e-4) throw new E(`Days with pay and without pay must add up to ${r.days}.`);
        let deducted = null;
        if (key && pay > 0) {
          const cr = DB.leaveCredits.find((x) => x.employeeId === r.employeeId);
          if (!cr) throw new E("Record this employee's leave credits first (E-201 file \u2192 Leave credits).", 409);
          if (cr[key] < pay) throw new E(`Insufficient ${key} leave credits: ${cr[key]} available, ${pay} requested. Approve fewer days with pay and the rest without pay.`, 409);
          cr[key] = r3(cr[key] - pay);
          cr.updatedAt = Date.now();
          deducted = { key, days: pay };
        }
        Object.assign(r, { status: "approved", daysWithPay: pay, daysWithoutPay: without, approvedOthers: optText(b.approvedOthers, 200), deducted });
      } else throw new E("Choose approved or disapproved.");
      Object.assign(r, { recommendation, recommendationReason, credits: before, decidedOn, decidedBy: actor, updatedAt: Date.now() });
      audit(actor, `leave_${r.status}`, r.controlNo);
      return ok({ request: r });
    }
    if (action === "cancel") {
      if (r.status !== "pending" && r.status !== "approved") throw new E("This application can no longer be cancelled.", 409);
      if (r.deducted) {
        const cr = DB.leaveCredits.find((x) => x.employeeId === r.employeeId);
        if (cr) {
          cr[r.deducted.key] = r3(cr[r.deducted.key] + r.deducted.days);
          cr.updatedAt = Date.now();
        }
        r.deducted = null;
      }
      Object.assign(r, { status: "cancelled", cancelReason: optText(b.reason, 300), updatedAt: Date.now() });
      audit(actor, "leave_cancel", r.controlNo);
      return ok({ request: r });
    }
    if (action === "issue") {
      if (r.status === "cancelled") throw new E("A cancelled application cannot be issued.", 409);
      const iss = { id: uuid(), controlNo: r.controlNo, kind: r.kind, employeeId: r.employeeId, campusId: campusOf(p), refId: r.id, copy: DB.issuances.filter((x) => x.refId === r.id).length + 1, purpose: optText(b.purpose, 200), issuedBy: actor, issuedByName: user.name || user.email, issuedAt: Date.now(), createdAt: Date.now(), updatedAt: Date.now() };
      DB.issuances.push(iss);
      audit(actor, "issuance_leave", `${iss.controlNo}:copy${iss.copy}`);
      return ok({ issuance: iss, request: r });
    }
    throw new E("Unknown action.");
  }
  var e201Required = E201_TYPES.filter((t) => t[2]).map((t) => t[0]);
  function e201Summary(p) {
    const docs = DB.e201Docs.filter((d) => d.employeeId === p.employeeId && !d.removedAt);
    const have = new Set(docs.map((d) => d.type));
    const missing = e201Required.filter((t) => !have.has(t));
    return { docs, missing, onFile: e201Required.length - missing.length, required: e201Required.length };
  }
  async function e201Api(c) {
    const { user, method } = c;
    requireRole(user, HR_ROLES);
    if (method === "GET") {
      const eid = c.url.searchParams.get("employeeId");
      if (eid) {
        const p = scopedPerson(user, eid, true), sum = e201Summary(p);
        return ok({
          person: peopleOut([p])[0],
          docs: sum.docs.sort((a, b2) => b2.createdAt - a.createdAt),
          missing: sum.missing,
          onFile: sum.onFile,
          required: sum.required,
          credits: DB.leaveCredits.find((x) => x.employeeId === p.employeeId) ?? null,
          leaves: DB.leaveRequests.filter((r) => r.employeeId === p.employeeId).sort((a, b2) => b2.createdAt - a.createdAt),
          issuances: DB.issuances.filter((i) => i.employeeId === p.employeeId).sort((a, b2) => b2.issuedAt - a.issuedAt)
        });
      }
      const scope = campusScope(user, c.url.searchParams.get("campus"));
      const people = DB.personnel.filter((p) => scope.has(campusOf(p)));
      if (c.url.searchParams.get("view") === "issuances") {
        const ids = new Set(people.map((p) => p.employeeId));
        return ok({ issuances: DB.issuances.filter((i) => ids.has(i.employeeId)).sort((a, b2) => b2.issuedAt - a.issuedAt).slice(0, 1e3), campuses: campusListOut(userCampusIds(user)) });
      }
      const rows = people.filter((p) => !p.archivedAt).sort(byName).map((p) => {
        const sum = e201Summary(p);
        const last = DB.issuances.filter((i) => i.employeeId === p.employeeId && i.kind === "e201").sort((a, b2) => b2.issuedAt - a.issuedAt)[0];
        return { employeeId: p.employeeId, lastName: p.lastName, firstName: p.firstName, middleInitial: p.middleInitial, department: p.department, campusId: campusOf(p), docCount: sum.docs.length, onFile: sum.onFile, required: sum.required, missing: sum.missing.length, lastIssuedAt: last?.issuedAt ?? null };
      });
      return ok({ rows, campuses: campusListOut(userCampusIds(user)) });
    }
    const b = needBody(c), action = c.action, actor = user.id;
    const p = scopedPerson(user, b.employeeId, action === "remove-doc");
    const docFields = () => {
      const type = String(b.type || "");
      if (!E201_TYPES.some((t) => t[0] === type)) throw new E("Choose a document type.");
      const title = optText(b.title, 160);
      if (type === "other" && !title) throw new E("Describe the document under Other.");
      const docDate = b.docDate ? String(b.docDate) : "";
      if (docDate && !validDate(docDate)) throw new E("Enter a valid document date.");
      return { type, title, refNo: optText(b.refNo, 80), docDate, remarks: optText(b.remarks, 300) };
    };
    if (action === "add-doc") {
      if (DB.e201Docs.filter((d) => d.employeeId === p.employeeId && !d.removedAt).length >= 300) throw new E("This E-201 file already has the maximum number of documents.");
      const d = { id: uuid(), employeeId: p.employeeId, campusId: campusOf(p), ...docFields(), removedAt: null, createdBy: actor, createdAt: Date.now(), updatedAt: Date.now() };
      DB.e201Docs.push(d);
      audit(actor, "e201_doc_add", `${p.employeeId}:${d.type}`);
      return ok({ doc: d });
    }
    if (action === "update-doc" || action === "remove-doc") {
      const d = DB.e201Docs.find((x) => x.id === String(b.id || "") && x.employeeId === p.employeeId && !x.removedAt);
      if (!d) throw new E("Document not found.", 404);
      if (action === "update-doc") Object.assign(d, docFields(), { updatedAt: Date.now() });
      else Object.assign(d, { removedAt: Date.now(), updatedAt: Date.now() });
      audit(actor, action === "update-doc" ? "e201_doc_edit" : "e201_doc_remove", `${p.employeeId}:${d.type}`);
      return ok({ saved: true });
    }
    if (action === "issue") {
      const sum = e201Summary(p);
      const iss = { id: uuid(), controlNo: nextControl("E201", campusOf(p)), kind: "e201", employeeId: p.employeeId, campusId: campusOf(p), refId: null, copy: 1, purpose: optText(b.purpose, 200), snapshot: { onFile: sum.onFile, required: sum.required, missing: sum.missing }, issuedBy: actor, issuedByName: user.name || user.email, issuedAt: Date.now(), createdAt: Date.now(), updatedAt: Date.now() };
      DB.issuances.push(iss);
      audit(actor, "issuance_e201", iss.controlNo);
      return ok({ issuance: iss });
    }
    throw new E("Unknown action.");
  }
  var periodOk = (v) => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
  var DTR_STATUSES = ["received", "verified", "returned"];
  function dtrDueDay(campusId) {
    const n = Number(DB.reportSettings[`dtrDueDay:${campusId}`] ?? DB.reportSettings.dtrDueDay);
    return Number.isInteger(n) && n >= 1 && n <= 28 ? n : 5;
  }
  function dtrDueDate(period, campusId) {
    let y = Number(period.slice(0, 4)), m = Number(period.slice(5, 7)) + 1;
    if (m === 13) {
      m = 1;
      y++;
    }
    return `${y}-${String(m).padStart(2, "0")}-${String(dtrDueDay(campusId)).padStart(2, "0")}`;
  }
  async function dtrTrackingApi(c) {
    const { user, method } = c;
    requireRole(user, method === "GET" ? [...HR_ROLES, "viewer"] : HR_ROLES);
    const today = campusNow().date;
    if (method === "GET") {
      let period = c.url.searchParams.get("period");
      if (!period) period = today.slice(0, 7);
      if (!periodOk(period)) throw new E("Choose a valid month.");
      const scope = campusScope(user, c.url.searchParams.get("campus"));
      const people = DB.personnel.filter((p) => !p.archivedAt && scope.has(campusOf(p))).sort(byName);
      const subs = new Map(DB.dtrSubmissions.filter((x) => x.period === period).map((x) => [x.employeeId, x]));
      const logDays = /* @__PURE__ */ new Map();
      for (const a of DB.attendance) if (a.date.startsWith(period) && SLOTS.some((k) => a[k] != null)) logDays.set(a.employeeId, (logDays.get(a.employeeId) || 0) + 1);
      const nameOf = (id) => {
        const u = DB.users.find((x) => x.id === id);
        return u ? u.name || u.email : "";
      };
      const rows = people.map((p) => {
        const sub = subs.get(p.employeeId), dueDate = dtrDueDate(period, campusOf(p));
        const st = sub?.status ?? "pending";
        return {
          employeeId: p.employeeId, lastName: p.lastName, firstName: p.firstName, middleInitial: p.middleInitial,
          department: p.department, campusId: campusOf(p), category: p.category,
          logDays: logDays.get(p.employeeId) || 0,
          status: st, dueDate,
          submittedOn: sub?.submittedOn ?? null, receivedAt: sub?.receivedAt ?? null, receivedByName: sub ? nameOf(sub.receivedBy) : "",
          verifiedAt: sub?.verifiedAt ?? null, verifiedByName: sub ? nameOf(sub.verifiedBy) : "",
          returnReason: sub?.returnReason ?? "", remarks: sub?.remarks ?? "",
          late: !!sub?.submittedOn && sub.submittedOn > dueDate,
          overdue: (st === "pending" || st === "returned") && today > dueDate,
          history: (sub?.history ?? []).slice(-10)
        };
      });
      const summary = { total: rows.length, pending: 0, received: 0, verified: 0, returned: 0, late: 0, overdue: 0 };
      const dep = /* @__PURE__ */ new Map();
      for (const r of rows) {
        summary[r.status]++;
        if (r.late) summary.late++;
        if (r.overdue) summary.overdue++;
        const d = dep.get(r.department) ?? { department: r.department, total: 0, submitted: 0, verified: 0, pending: 0 };
        d.total++;
        if (r.status === "received" || r.status === "verified") d.submitted++;
        if (r.status === "verified") d.verified++;
        if (r.status === "pending" || r.status === "returned") d.pending++;
        dep.set(r.department, d);
      }
      const one = scope.size === 1 ? [...scope][0] : null;
      return ok({ period, rows, summary, byDepartment: [...dep.values()].sort((a, b2) => a.department.localeCompare(b2.department)), campuses: campusListOut(userCampusIds(user)), campus: one ?? "all", dueDay: one ? dtrDueDay(one) : null });
    }
    const b = needBody(c), action = c.action, actor = user.id;
    if (action === "set-due-day") {
      requireRole(user, ADMIN_ROLES);
      const campusId = String(b.campusId || "");
      if (!DB.campuses.some((x) => x.id === campusId)) throw new E("Choose a campus.");
      requireCampusAccess(user, campusId);
      const day = Number(b.day);
      if (!Number.isInteger(day) || day < 1 || day > 28) throw new E("Due day must be a whole number from 1 to 28.");
      DB.reportSettings[`dtrDueDay:${campusId}`] = day;
      audit(actor, "dtr_due_day", `${campusId}:${day}`);
      return ok({ saved: true });
    }
    if (!periodOk(b.period)) throw new E("Choose a valid month.");
    const ids = [...new Set((Array.isArray(b.employeeIds) ? b.employeeIds : b.employeeId ? [b.employeeId] : []).map(String))];
    if (!ids.length) throw new E("Select at least one employee.");
    if (ids.length > 500) throw new E("Select no more than 500 employees at a time.");
    const persons = ids.map((id) => scopedPerson(user, id));
    const nameNow = user.name || user.email;
    const rowOf = (p) => DB.dtrSubmissions.find((x) => x.id === `${p.employeeId}|${b.period}`);
    const push = (row, st, remarks) => {
      (row.history ??= []).push({ status: st, at: Date.now(), by: actor, byName: nameNow, remarks });
      if (row.history.length > 50) row.history = row.history.slice(-50);
      row.updatedAt = Date.now();
    };
    let changed = 0, skipped = 0;
    if (action === "receive") {
      const submittedOn = b.submittedOn ? String(b.submittedOn) : today;
      if (!validDate(submittedOn) || submittedOn > today) throw new E("Enter a valid submission date that is not in the future.");
      const remarks = optText(b.remarks, 300);
      for (const p of persons) {
        let row = rowOf(p);
        if (row?.status === "verified") {
          skipped++;
          continue;
        }
        if (!row) {
          row = { id: `${p.employeeId}|${b.period}`, employeeId: p.employeeId, campusId: campusOf(p), period: b.period, status: "received", history: [], createdAt: Date.now() };
          DB.dtrSubmissions.push(row);
        }
        Object.assign(row, { status: "received", submittedOn, receivedAt: Date.now(), receivedBy: actor, returnReason: "", remarks: remarks || row.remarks || "" });
        push(row, "received", remarks);
        changed++;
      }
    } else if (action === "verify") {
      const remarks = optText(b.remarks, 300);
      for (const p of persons) {
        const row = rowOf(p);
        if (row?.status !== "received") {
          skipped++;
          continue;
        }
        Object.assign(row, { status: "verified", verifiedAt: Date.now(), verifiedBy: actor });
        push(row, "verified", remarks);
        changed++;
      }
    } else if (action === "return") {
      const reason = optText(b.reason, 300);
      if (!reason) throw new E("State why the DTR is being returned.");
      for (const p of persons) {
        const row = rowOf(p);
        if (!row || row.status === "returned") {
          skipped++;
          continue;
        }
        Object.assign(row, { status: "returned", returnReason: reason, returnedAt: Date.now(), returnedBy: actor });
        push(row, "returned", reason);
        changed++;
      }
    } else if (action === "reset") {
      requireRole(user, ADMIN_ROLES);
      for (const p of persons) {
        const i = DB.dtrSubmissions.findIndex((x) => x.id === `${p.employeeId}|${b.period}`);
        if (i < 0) {
          skipped++;
          continue;
        }
        DB.dtrSubmissions.splice(i, 1);
        changed++;
      }
    } else throw new E("Unknown action.");
    audit(actor, `dtr_${action}`, `${b.period}:${changed}`);
    return ok({ changed, skipped });
  }
  async function campusesApi(c) {
    requireRole(c.user, ADMIN_ROLES);
    if (c.method === "GET") {
      const rows = campusListOut(userCampusIds(c.user)).map((campus) => ({
        ...campus,
        personnel: DB.personnel.filter((p) => !p.archivedAt && campusOf(p) === campus.id).length,
        kiosks: DB.kiosks.filter((k) => !k.revokedAt && (k.campusId || LEGACY_CAMPUS_ID) === campus.id).length,
        accounts: DB.users.filter((u) => !u.disabledAt && !isSuperUser(u) && (u.campusIds || []).includes(campus.id)).length
      }));
      return ok({ campuses: rows });
    }
    requireRole(c.user, ["super_admin"]);
    const b = needBody(c);
    if (c.action === "rename") {
      const target = DB.campuses.find((x) => x.id === String(b.id || ""));
      if (!target) throw new E("Campus not found.", 404);
      const name = text(b.name, 120);
      if (!name) throw new E("Enter a campus name.");
      target.name = name;
      target.updatedAt = Date.now();
      audit(c.user.id, "campus_rename", target.id);
      return ok({ saved: true });
    }
    throw new E("Unknown operation.");
  }
  async function personnelApi(c) {
    requireRole(c.user, HR_ROLES);
    const { user, action } = c;
    if (c.method === "GET") {
      const scope = campusScope(user, c.url.searchParams.get("campus"));
      return ok({ people: peopleOut(DB.personnel.filter((p) => !p.archivedAt && scope.has(campusOf(p)))), departments: [...DB.departments].sort((a, b2) => a.code.localeCompare(b2.code)), campuses: campusListOut(userCampusIds(user)) });
    }
    if (action === "preview" || action === "import") {
      if (!c.raw?.length || c.raw.length > 5e6) throw new E("Choose an XLSX workbook under 5 MB.");
      const filename = c.url.searchParams.get("filename") || "personnel.xlsx";
      if (!/\.xlsx$/i.test(filename)) throw new E("Choose an XLSX workbook under 5 MB.");
      const allowedCampuses = userCampusIds(user), wantedCampus = c.url.searchParams.get("campus");
      const importCampus = wantedCampus && wantedCampus !== "all" ? wantedCampus : allowedCampuses.length === 1 ? allowedCampuses[0] : "";
      if (!importCampus) throw new E("Choose the campus to import into.");
      requireCampusAccess(user, importCampus);
      let rows;
      try {
        rows = await readSheet(c.raw);
      } catch {
        throw new E("Unable to read this workbook. Choose a valid XLSX file using the personnel template.");
      }
      if (rows.length > 5001) throw new E("Maximum 5,000 rows per workbook.");
      let preview;
      try {
        preview = parsePersonnel(rows, new Set(DB.personnel.filter((p) => campusOf(p) === importCampus).map((p) => p.identityKey)), importCampus);
      } catch (e) {
        throw new E(e.message);
      }
      if (action === "preview") return ok({ rows: preview });
      let n = 0;
      for (const row of preview) if (row.record) {
        insertPerson(row.record);
        n++;
      }
      audit(user.id, "personnel_import", await recordUpload("personnel", filename, c.raw, user.id, n));
      return ok({ added: n });
    }
    const b = needBody(c);
    if (action === "enroll" || action === "revoke") {
      const { employeeId, method } = b;
      if (typeof employeeId !== "string" || !["face", "palm", "fingerprint"].includes(method)) throw new E("Invalid enrollment request.");
      const enrollee = DB.personnel.find((p) => p.employeeId === employeeId && !p.archivedAt);
      if (!enrollee) throw new E("Personnel not found.", 404);
      requireCampusAccess(user, campusOf(enrollee), "this person's campus");
      if (action === "enroll") {
        if (b.consent !== true) throw new E("Personnel consent is required.");
        if (typeof b.algorithm !== "string" || !b.algorithm.trim() || b.algorithm.length > 120) throw new E("Template algorithm is required.");
        if (method === "face") {
          if (!normalizeDescriptor(b.template)) throw new E("Invalid face descriptor.");
          if (b.algorithm !== "human-faceres-v2") throw new E("Unsupported face model.");
          if (typeof b.photo !== "string" || b.photo.length > 150000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(b.photo)) throw new E("A valid local enrollment photo is required.");
        } else if (method === "fingerprint") {
          if (b.algorithm !== FP_ALGORITHM) throw new E("Unsupported fingerprint format.");
          if (!FP_FINGERS.some(([id]) => id === b.finger)) throw new E("Choose which finger is being enrolled.");
          if (!Array.isArray(b.template) || b.template.length < FP_LIMITS.minSamples || b.template.length > FP_LIMITS.maxSamples || !b.template.every((t) => fpTemplate(t) && fpTemplate(t).n >= FP_LIMITS.minMinutiae)) throw new E("Invalid fingerprint samples. Capture again.");
          for (let i = 0; i < b.template.length; i++) for (let j = i + 1; j < b.template.length; j++) if (fpScore(b.template[i], b.template[j]) < FP_LIMITS.enrollConsistency) throw new E("The fingerprint samples are inconsistent. Use one finger, placed the same way each time.");
          const others = DB.enrollments.filter((e) => e.method === "fingerprint" && e.algorithm === FP_ALGORITHM && e.employeeId !== employeeId).map((e) => ({ employeeId: e.employeeId, template: e.template }));
          const dup = fpRank(b.template, others)[0];
          if (dup && dup.score >= FP_LIMITS.duplicate && dup.matched >= FP_LIMITS.minMatched) {
            const who = DB.personnel.find((p) => p.employeeId === dup.employeeId);
            throw new E(`This fingerprint is already enrolled for ${who ? `${who.lastName}, ${who.firstName}` : dup.employeeId}.`, 409);
          }
        } else {
          if (b.algorithm !== PALM_ALGORITHM) throw new E("Unsupported palm model.");
          if (!PALM_HANDS.includes(b.hand)) throw new E("Choose the right or left palm.");
          if (!Array.isArray(b.template) || b.template.length < PALM_MIN_SAMPLES || b.template.length > PALM_MAX_SAMPLES_PER_HAND || !b.template.every((code) => palmFieldFromPacked(code))) throw new E("Invalid palm samples. Capture again.");
        }
      }
      const same = (r) => r.employeeId === employeeId;
      const priorPalm = method === "palm" && action === "enroll" ? palmNormalizeTemplate(DB.enrollments.find((e) => same(e) && e.method === "palm")?.template) : null;
      const priorFp = method === "fingerprint" && action === "enroll" ? fpNormalizeTemplate(DB.enrollments.find((e) => same(e) && e.method === "fingerprint")?.template) : null;
      DB.enrollments = DB.enrollments.filter((e) => !(same(e) && e.method === method));
      if (action === "enroll") {
        const now = Date.now();
        const palmTemplate = method === "palm" ? { v: 1, samples: [...(priorPalm?.samples ?? []).filter((s) => s.hand !== b.hand), ...b.template.map((code) => ({ hand: b.hand, code }))] } : null;
        DB.enrollments.push({ employeeId, method, template: method === "palm" ? palmTemplate : method === "fingerprint" ? { v: 1, fingers: [...(priorFp?.fingers ?? []).filter((f) => f.finger !== b.finger), { finger: b.finger, samples: b.template.slice() }] } : b.template, algorithm: b.algorithm, photo: method === "face" ? b.photo : null, consentAt: now, createdBy: user.id, createdAt: now });
      }
      audit(user.id, action === "revoke" ? "biometric_revoke" : "biometric_enroll", employeeId + ":" + method);
      return ok({ saved: true });
    }
    throw new E("Unknown operation.");
  }
  async function hrmoApi(c) {
    const { user, action, method } = c;
    const kiosk2 = c.kioskMode ? await kioskSession() : null;
    if (!(method === "POST" && action === "punch" && kiosk2)) requireRole(user, method === "GET" ? [...HR_ROLES, "viewer"] : HR_ROLES);
    const now = campusNow(), actor = user?.id ?? `kiosk:${kiosk2?.id}`;
    if (method === "GET") {
      const start = c.url.searchParams.get("start") || now.date.slice(0, 8) + "01", end = c.url.searchParams.get("end") || now.date;
      try {
        daysBetween(start, end);
      } catch (e) {
        throw new E(e.message);
      }
      const scope = campusScope(user, c.url.searchParams.get("campus"));
      const scoped = DB.personnel.filter((p) => scope.has(campusOf(p)));
      const scopedIds = new Set(scoped.map((p) => p.employeeId));
      const scopedAttendance = DB.attendance.filter((r) => scopedIds.has(r.employeeId));
      const inRange = (r) => r.date >= start && r.date <= end, byId = new Map(scopedAttendance.map((a) => [a.id, a]));
      return ok({
        campuses: campusListOut(userCampusIds(user)),
        campus: scope.size === 1 ? [...scope][0] : "all",
        people: peopleOut(scoped),
        departments: [...DB.departments].sort((a, b2) => a.code.localeCompare(b2.code)),
        logs: scopedAttendance.filter(inRange).sort((a, b2) => a.date.localeCompare(b2.date) || a.employeeId.localeCompare(b2.employeeId)).map(recordOut),
        todayRecords: scopedAttendance.filter((r) => r.date === now.date).sort((a, b2) => a.updatedAt - b2.updatedAt).map(recordOut),
        punchLocations: DB.punchLocations.filter((p) => byId.has(p.attendanceId) && inRange(byId.get(p.attendanceId))).map((p) => ({
          attendanceId: p.attendanceId,
          employeeId: byId.get(p.attendanceId).employeeId,
          date: byId.get(p.attendanceId).date,
          slot: p.slot,
          kioskId: p.kioskId,
          location: p.location,
          method: p.method,
          createdAt: iso(p.createdAt)
        })),
        settings: scope.size === 1 ? signatoriesFor([...scope][0]) : { ...DEFAULT_SIGNATORIES },
        settingsByCampus: Object.fromEntries([...scope].map((id) => [id, signatoriesFor(id)]))
      });
    }
    if (method !== "POST") throw new E("Method not allowed.", 405);
    if (action === "preview-logs" || action === "import-logs") {
      if (!c.raw?.length || c.raw.length > 5e6) throw new E("Choose an XLSX or JSON file under 5 MB.");
      const filename = c.url.searchParams.get("filename") || "";
      if (!/\.(xlsx|json)$/i.test(filename)) throw new E("Choose an XLSX or JSON file under 5 MB.");
      let rows;
      if (/\.json$/i.test(filename)) {
        let v;
        try {
          v = JSON.parse(dec.decode(c.raw));
        } catch {
          throw new E("Invalid JSON file.");
        }
        rows = Array.isArray(v) ? v : v?.records;
        if (!Array.isArray(rows) || rows.some((r) => !r || typeof r !== "object" || Array.isArray(r))) throw new E("JSON must contain a records array.");
      } else {
        let values;
        try {
          values = await readSheet(c.raw);
        } catch {
          throw new E("Unable to read this workbook. Choose a valid XLSX file using the attendance template.");
        }
        const [header2 = [], ...body] = values;
        rows = body.filter((r) => r.some((v) => v != null)).map((r) => Object.fromEntries(header2.map((h2, i) => [String(h2), r[i]])));
      }
      const logScope = campusScope(user, c.url.searchParams.get("campus"));
      const known = new Set(DB.personnel.filter((p) => logScope.has(campusOf(p))).map((p) => p.employeeId));
      let preview;
      try {
        preview = normalizeAttendance(rows, known);
      } catch (e) {
        throw new E(e.message);
      }
      if (action === "preview-logs") return ok({ rows: preview });
      if (preview.some((r) => r.error)) throw new E("Resolve all preview errors before importing.");
      const plan = preview.map(({ record: r }) => {
        const old = DB.attendance.find((a) => a.employeeId === r.employeeId && a.date === r.date);
        if (!old) return { r };
        if (SLOTS.some((s) => r[s] != null && old[s] != null && r[s] !== old[s])) throw new E(`Conflicting existing punches for ${r.employeeId} on ${r.date}. No rows imported.`);
        const merged = Object.fromEntries(SLOTS.map((s) => [s, old[s] ?? r[s]])), [v] = normalizeAttendance([{ ...r, ...merged }], known);
        if (v.error) throw new E(`Invalid merged punches for ${r.employeeId} on ${r.date}: ${v.error}`);
        return { old, merged };
      });
      for (const { r, old, merged } of plan) {
        if (old) Object.assign(old, merged, { updatedAt: Date.now() });
        else DB.attendance.push({ id: uuid(), employeeId: r.employeeId, date: r.date, ...Object.fromEntries(SLOTS.map((s) => [s, r[s] ?? null])), method: "IMPORT", updatedAt: Date.now() });
      }
      audit(actor, "attendance_import", await recordUpload("attendance", filename, c.raw, actor, preview.length));
      return ok({ added: preview.length });
    }
    const b = needBody(c);
    if (action === "punch") return await punch(c, b, kiosk2, now, actor);
    requireRole(user, HR_ROLES);
    if (action === "settings") {
      const v = b.settings;
      if (!v || typeof v !== "object") throw new E("Invalid signatory settings.");
      const sigCampus0 = String(b.campusId || "");
      const current = DB.campuses.some((x) => x.id === sigCampus0) ? signatoriesFor(sigCampus0) : { ...DEFAULT_SIGNATORIES };
      const s = Object.fromEntries(Object.keys(DEFAULT_SIGNATORIES).map((k) => {
        if (v[k] === void 0) return [k, current[k]];
        if (typeof v[k] !== "string" || v[k].length > 160) throw new E("Signatory values must be text under 160 characters.");
        return [k, v[k].trim()];
      }));
      const sigCampus = String(b.campusId || "");
      if (!DB.campuses.some((x) => x.id === sigCampus)) throw new E("Choose a campus before saving signatories.");
      requireCampusAccess(user, sigCampus);
      DB.reportSettings[`signatories:${sigCampus}`] = s;
      audit(actor, "report_settings", `signatories:${sigCampus}`);
      return ok({ saved: true });
    }
    if (action === "save-person") {
      const f = Object.fromEntries(["firstName", "lastName", "middleInitial", "department", "position", "category", "email"].map((k) => [k, text(b[k])]));
      if (!f.firstName || !f.lastName || !f.position || !f.category) throw new E("Name, position, and classification are required.");
      if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) throw new E("Enter a valid email address.");
      if (!DB.departments.some((d) => d.code === f.department)) throw new E("Choose a valid department.");
      const id = String(b.employeeId || "");
      const existing = id ? DB.personnel.find((x) => x.employeeId === id && !x.archivedAt) : null;
      if (id && !existing) throw new E("Personnel record not found.");
      const allowed = userCampusIds(user);
      const targetCampus = typeof b.homeCampusId === "string" && b.homeCampusId ? b.homeCampusId : existing ? campusOf(existing) : allowed.length === 1 ? allowed[0] : "";
      if (!targetCampus) throw new E("Choose the campus this person belongs to.");
      if (!DB.campuses.some((x) => x.id === targetCampus)) throw new E("Choose a valid campus.");
      requireCampusAccess(user, targetCampus);
      if (existing) requireCampusAccess(user, campusOf(existing), "this person's current campus");
      const key = scopedIdentityKey(targetCampus, f.lastName, f.firstName, f.middleInitial);
      const dup = DB.personnel.find((p) => p.identityKey === key);
      if (dup && dup.employeeId !== id) throw new E("This person already exists on this campus, including archived records.");
      if (existing) {
        const moved = campusOf(existing) !== targetCampus;
        Object.assign(existing, f, { identityKey: key, homeCampusId: targetCampus, updatedAt: Date.now() });
        audit(actor, moved ? "personnel_transfer" : "personnel_edit", moved ? `${id}:${targetCampus}` : id);
      } else audit(actor, "personnel_create", insertPerson({ ...f, identityKey: key, homeCampusId: targetCampus }));
      return ok({ saved: true });
    }
    if (action === "archive-person" || action === "clear-logs") {
      if (b.confirm !== true) throw new E("Confirmation is required.");
      if (action === "archive-person") {
        const p = DB.personnel.find((x) => x.employeeId === String(b.employeeId || ""));
        if (p) {
          requireCampusAccess(user, campusOf(p), "this person's campus");
          p.archivedAt = Date.now();
          p.updatedAt = Date.now();
        }
        audit(actor, "personnel_archive", String(b.employeeId));
      } else {
        try {
          daysBetween(String(b.start), String(b.end));
        } catch (e) {
          throw new E(e.message);
        }
        const clearScope = campusScope(user, typeof b.campus === "string" ? b.campus : null);
        const clearIds = new Set(DB.personnel.filter((p) => clearScope.has(campusOf(p))).map((p) => p.employeeId));
        const gone = new Set(DB.attendance.filter((r) => r.date >= b.start && r.date <= b.end && clearIds.has(r.employeeId)).map((r) => r.id));
        DB.attendance = DB.attendance.filter((r) => !gone.has(r.id));
        DB.punchLocations = DB.punchLocations.filter((p) => !gone.has(p.attendanceId));
        audit(actor, "attendance_clear", `${b.start}:${b.end}`);
      }
      return ok({ saved: true });
    }
    throw new E("Unknown operation.");
  }
  async function punch(c, b, kiosk2, now, actor) {
    if (!MODES.some((m) => m.value === b.mode)) throw new E("Choose a valid punch type.");
    const method = String(b.method);
    if (!["qr", "face", "palm", "fingerprint"].includes(method)) throw new E("Text-based personnel ID verification is disabled.");
    const decision = decideMethod(method, { kiosk: !!kiosk2, allowed: kiosk2 ? kioskMethods(kiosk2.allowedMethods) : [] });
    if (!decision.allowed) throw new E(decision.error);
    const punchScope = kiosk2 ? kioskScope(kiosk2) : campusScope(c.user, null);
    let employeeId = String(b.employeeId || "").trim().toUpperCase();
    if (method === "face") {
      if (!normalizeDescriptor(b.embedding)) throw new E("Invalid face descriptor.");
      const live2 = new Set(DB.personnel.filter((p) => !p.archivedAt && punchScope.has(campusOf(p))).map((p) => p.employeeId));
      const templates = DB.enrollments.filter((e) => e.method === "face" && e.algorithm === "human-faceres-v2" && live2.has(e.employeeId)).map((e) => ({ employeeId: e.employeeId, template: e.template }));
      const match = matchFace(b.embedding, templates);
      if (!match) throw new E("No confident face match. Try again, ask an administrator, or re-enroll with HRMO.");
      employeeId = match.employeeId;
    }
    if (method === "fingerprint") {
      if (!Array.isArray(b.probes) || b.probes.length < 1 || b.probes.length > 3 || !b.probes.every((t) => fpTemplate(t))) throw new E("Invalid fingerprint sample. Try again.");
      const liveFp = new Set(DB.personnel.filter((p) => !p.archivedAt && punchScope.has(campusOf(p))).map((p) => p.employeeId));
      const fpRows = DB.enrollments.filter((e) => e.method === "fingerprint" && e.algorithm === FP_ALGORITHM && liveFp.has(e.employeeId)).map((e) => ({ employeeId: e.employeeId, template: e.template }));
      const fpMatch = matchFingerprint(b.probes, fpRows);
      if (!fpMatch) throw new E("Fingerprint not recognized. Lift your finger and place it again, centered and flat, or use another method.");
      employeeId = fpMatch.employeeId;
    }
    if (method === "palm") {
      if (!Array.isArray(b.probes) || b.probes.length < 2 || b.probes.length > 4 || !b.probes.every((code) => palmFieldFromPacked(code))) throw new E("Invalid palm samples. Try again.");
      const livePalm = new Set(DB.personnel.filter((p) => !p.archivedAt && punchScope.has(campusOf(p))).map((p) => p.employeeId));
      const palmRows = DB.enrollments.filter((e) => e.method === "palm" && e.algorithm === PALM_ALGORITHM && livePalm.has(e.employeeId)).map((e) => ({ employeeId: e.employeeId, template: e.template }));
      const palmMatch = matchPalm(b.probes, palmRows);
      if (!palmMatch) throw new E("No confident palm match. Try again, use face, or ask an administrator.");
      employeeId = palmMatch.employeeId;
    }
    const person = DB.personnel.find((p) => p.employeeId === employeeId && !p.archivedAt);
    if (!person) throw new E("Personnel ID not found in the active roster.");
    if (!punchScope.has(campusOf(person))) throw new E("This person belongs to another campus. Use a kiosk at their home campus.", 403);
    const grant = decision.override ? activeGrant(kiosk2.id) : null;
    if (decision.override && !grant) throw new E(ID_QR_DISABLED);
    const old = DB.attendance.find((a) => a.employeeId === employeeId && a.date === now.date);
    const slot = punchSlot(b.mode, now.minute, old);
    try {
      validatePunch(slot, now.minute, old || {});
    } catch (e) {
      throw new E(e.message);
    }
    if (grant) grant.used++;
    let rec = old;
    if (old) Object.assign(old, { [slot]: now.minute, method: method.toUpperCase(), updatedAt: Date.now() });
    else DB.attendance.push(rec = { id: uuid(), employeeId, date: now.date, ...Object.fromEntries(SLOTS.map((s) => [s, null])), [slot]: now.minute, method: method.toUpperCase(), updatedAt: Date.now() });
    if (kiosk2) {
      DB.punchLocations.push({ id: uuid(), attendanceId: rec.id, slot, kioskId: kiosk2.id, location: kiosk2.location, method: method.toUpperCase(), createdAt: Date.now() });
      kiosk2.lastSeenAt = Date.now();
    }
    DB.punchEvents.push({
      id: uuid(),
      employeeId,
      campusId: kiosk2?.campusId ?? person.homeCampusId ?? null,
      kioskId: kiosk2?.id ?? null,
      slot,
      method: method.toUpperCase(),
      occurredDate: now.date,
      occurredMinute: now.minute,
      source: kiosk2 ? "kiosk" : "console",
      status: "accepted",
      overrideGrantId: grant?.id ?? null,
      receivedAt: Date.now()
    });
    audit(actor, grant ? "attendance_punch_override" : "attendance_punch", `${rec.id}:${slot}${grant ? `:${grant.id}` : ""}`);
    return ok({ record: recordOut(rec), slot: SLOT_LABELS[slot], name: `${person.lastName}, ${person.firstName}`, lastName: person.lastName, firstName: person.firstName, department: person.department, photo: DB.enrollments.find((e) => e.employeeId === employeeId && e.method === "face")?.photo ?? null, overridden: decision.override });
  }
  async function kiosksApi(c) {
    const { user, action, method } = c;
    if (action === "status" && method === "GET") {
      const k2 = await kioskSession();
      if (!k2) throw new E("This kiosk is unpaired, expired, or revoked.", 401);
      k2.lastSeenAt = Date.now();
      dirty = true;
      const g = activeGrant(k2.id);
      return ok({
        name: k2.name,
        location: k2.location,
        campusId: k2.campusId || LEGACY_CAMPUS_ID,
        campus: DB.campuses.find((x) => x.id === (k2.campusId || LEGACY_CAMPUS_ID))?.name ?? null,
        expiresAt: iso(k2.sessionExpiresAt),
        allowedMethods: kioskMethods(k2.allowedMethods),
        override: g ? { expiresAt: iso(g.expiresAt), remaining: g.maxPunches - g.used } : null
      });
    }
    if (action === "pair" && method === "POST") {
      const b2 = needBody(c);
      if (typeof b2.code !== "string" || !/^\d{6}$/.test(b2.code)) throw new E("Invalid or expired pairing code.");
      const h2 = await sha(b2.code), k2 = DB.kiosks.find((x) => x.pairingHash === h2 && x.pairingExpiresAt > Date.now() && !x.revokedAt);
      if (!k2) throw new E("Invalid or expired pairing code.");
      const token = rnd(32);
      Object.assign(k2, { pairingHash: null, sessionHash: await sha(token), sessionExpiresAt: Date.now() + 30 * 864e5, lastSeenAt: Date.now() });
      audit(`kiosk:${k2.id}`, "kiosk_paired", k2.id);
      setTok("kiosk", token);
      return ok({ paired: true });
    }
    if ((action === "override-start" || action === "override-end") && method === "POST") {
      const k2 = await kioskSession();
      if (!k2) throw new E("This kiosk is unpaired, expired, or revoked.", 401);
      if (action === "override-end") {
        for (const g of DB.overrideGrants) if (g.kioskId === k2.id && !g.endedAt) g.endedAt = Date.now();
        return ok({ ended: true });
      }
      const b2 = needBody(c), email = typeof b2.email === "string" ? b2.email.trim().toLowerCase() : "", pin = typeof b2.pin === "string" ? b2.pin : "", reason = typeof b2.reason === "string" ? b2.reason.trim() : "";
      if (reason.length < 5 || reason.length > 200) throw new E("Enter the emergency reason (5 to 200 characters).");
      const admin = email ? DB.users.find((u) => String(u.email || "").trim().toLowerCase() === email) : null;
      const cred = admin ? DB.overrideCredentials.find((x) => x.adminUserId === admin.id) : void 0;
      if (cred?.lockedUntil > Date.now()) {
        await verifySecret(pin, null);
        throw new E("Override is temporarily locked. Try again later.", 429);
      }
      const pinOk = PIN_PATTERN.test(pin) && await verifySecret(pin, cred?.pinHash);
      if (!pinOk || !cred || !admin || admin.disabledAt || !hasRole(admin, ...ADMIN_ROLES) || !canAccessCampus(admin, k2.campusId || LEGACY_CAMPUS_ID)) {
        if (cred) {
          cred.failedAttempts++;
          if (cred.failedAttempts >= 5) cred.lockedUntil = Date.now() + LOCK_MS;
        }
        audit(`kiosk:${k2.id}`, "override_denied", k2.id);
        throw new E("Invalid administrator email or PIN.", 403);
      }
      for (const g of DB.overrideGrants) if (g.kioskId === k2.id && !g.endedAt) g.endedAt = Date.now();
      cred.failedAttempts = 0;
      cred.lockedUntil = null;
      const id = uuid(), expiresAt = Date.now() + OVERRIDE_WINDOW_MS;
      DB.overrideGrants.push({ id, kioskId: k2.id, adminUserId: cred.adminUserId, reason, expiresAt, maxPunches: OVERRIDE_MAX_PUNCHES, used: 0, endedAt: null, createdAt: Date.now() });
      audit(cred.adminUserId, "override_granted", `${k2.id}:${id}`);
      return ok({ expiresAt: iso(expiresAt), remaining: OVERRIDE_MAX_PUNCHES });
    }
    requireRole(user, ADMIN_ROLES);
    const myCampuses = userCampusIds(user);
    if (method === "GET") return ok({ kiosks: [...DB.kiosks].filter((k3) => myCampuses.includes(k3.campusId || LEGACY_CAMPUS_ID)).sort((a, b2) => a.createdAt - b2.createdAt).map(kioskOut), campuses: campusListOut(myCampuses) });
    const b = needBody(c);
    if (action === "create") {
      if (![b.name, b.location].every((v) => typeof v === "string" && v.trim() && v.length <= 120)) throw new E("Enter a name and location, each under 120 characters.");
      const campusId = typeof b.campusId === "string" && b.campusId ? b.campusId : myCampuses.length === 1 ? myCampuses[0] : "";
      if (!campusId) throw new E("Choose the campus this kiosk belongs to.");
      if (!DB.campuses.some((x) => x.id === campusId)) throw new E("Choose a valid campus.");
      requireCampusAccess(user, campusId);
      let code, pairingHash;
      do {
        code = sixDigitCode();
        pairingHash = await sha(code);
      } while (DB.kiosks.some((x) => x.pairingHash === pairingHash && x.pairingExpiresAt > Date.now() && !x.revokedAt));
      const id = uuid();
      DB.kiosks.push({
        id,
        name: b.name.trim(),
        location: b.location.trim(),
        campusId,
        allowedMethods: [...DEFAULT_KIOSK_METHODS],
        pairingHash,
        pairingExpiresAt: Date.now() + 10 * 6e4,
        sessionHash: null,
        sessionExpiresAt: null,
        revokedAt: null,
        lastSeenAt: null,
        createdBy: user.id,
        createdAt: Date.now()
      });
      audit(user.id, "kiosk_created", id);
      return ok({ code });
    }
    const k = typeof b.id === "string" ? DB.kiosks.find((x) => x.id === b.id) : null;
    if (k) requireCampusAccess(user, k.campusId || LEGACY_CAMPUS_ID, "this kiosk's campus");
    if (action === "revoke" && typeof b.id === "string") {
      if (k) Object.assign(k, { revokedAt: Date.now(), sessionHash: null, pairingHash: null });
      audit(user.id, "kiosk_revoked", b.id);
      return ok({ revoked: true });
    }
    if (action === "delete" && typeof b.id === "string") {
      if (!k) throw new E("Kiosk not found.", 404);
      if (!k.revokedAt) throw new E("Only revoked kiosks can be deleted. Revoke the kiosk first.", 409);
      DB.kiosks = DB.kiosks.filter((x) => x.id !== k.id);
      DB.overrideGrants = DB.overrideGrants.filter((g) => g.kioskId !== k.id);
      audit(user.id, "kiosk_deleted", b.id);
      return ok({ deleted: true });
    }
    if (action === "set-override-pin") {
      if (typeof b.pin !== "string" || !PIN_PATTERN.test(b.pin)) throw new E("Use a PIN of 6 to 10 digits.");
      const row = { id: user.id, adminUserId: user.id, email: user.email, pinHash: await hashSecret(b.pin), failedAttempts: 0, lockedUntil: null, updatedAt: Date.now() };
      DB.overrideCredentials = [...DB.overrideCredentials.filter((x) => x.adminUserId !== user.id), row];
      audit(user.id, "override_pin_set", user.id);
      return ok({ saved: true });
    }
    if (action === "set-other-campuses" && typeof b.id === "string") {
      if (!k) throw new E("Kiosk not found.", 404);
      k.allowOtherCampuses = b.allow === true;
      audit(user.id, "kiosk_other_campuses_set", `${b.id}:${k.allowOtherCampuses}`);
      return ok({ saved: true });
    }
    if (action === "set-methods" && typeof b.id === "string") {
      const methods = kioskMethods(b.allowedMethods);
      if (!methods.length) throw new E(`Enable at least one of: ${BIOMETRIC_METHODS.join(", ")}.`);
      if (k) k.allowedMethods = methods;
      audit(user.id, "kiosk_methods_set", `${b.id}:${methods.join(",")}`);
      return ok({ saved: true });
    }
    throw new E("Unknown operation.");
  }
  var hhmm = (m) => m == null ? "" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  function exportApi(c) {
    requireRole(c.user, HR_ROLES);
    const kind = c.url.searchParams.get("kind");
    const xlsx = (name, sheets) => ({ status: 200, file: { name: `${name}.xlsx`, type: XLSX_TYPE, body: writeXlsx(sheets) } });
    if (kind === "rows") {
      const b = needBody(c), okCell = (v) => v == null || typeof v === "string" || typeof v === "number";
      if (typeof b.name !== "string" || !Array.isArray(b.header) || !Array.isArray(b.rows) || b.rows.length > 2e4 || ![b.header, ...b.rows].every((r) => Array.isArray(r) && r.every(okCell))) throw new E("Invalid export request.");
      return xlsx(b.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "export", [{ name: "Report", rows: [b.header, ...b.rows] }]);
    }
    if (kind === "attendance") {
      const start = c.url.searchParams.get("start") ?? "", end = c.url.searchParams.get("end") ?? "";
      try {
        daysBetween(start, end);
      } catch (e) {
        throw new E(e.message);
      }
      const exportScope = campusScope(c.user, c.url.searchParams.get("campus"));
      const people = new Map(DB.personnel.filter((p) => exportScope.has(campusOf(p))).map((p) => [p.employeeId, p]));
      const rows = DB.attendance.filter((a) => a.date >= start && a.date <= end && people.has(a.employeeId)).sort((a, b) => a.date.localeCompare(b.date) || people.get(a.employeeId).lastName.localeCompare(people.get(b.employeeId).lastName));
      return xlsx(`attendance-${start}-to-${end}`, [{ name: "Attendance", rows: [
        ["Employee ID", "Name", "Department", "Campus", "Date", "AM In", "AM Out", "PM In", "PM Out", "OT In", "OT Out", "Method"],
        ...rows.map((r) => {
          const p = people.get(r.employeeId);
          return [r.employeeId, `${p.lastName}, ${p.firstName}`, p.department, campusOf(p), r.date, ...SLOTS.map((s) => hhmm(r[s])), r.method];
        })
      ] }]);
    }
    if (kind === "roster") {
      const rosterScope = campusScope(c.user, c.url.searchParams.get("campus"));
      return xlsx("personnel-roster", [{ name: "Personnel", rows: [
        ["Employee ID", "Campus", "Last Name", "First Name", "M.I.", "Department", "Position", "Category", "Email"],
        ...[...DB.personnel.filter((p) => !p.archivedAt && rosterScope.has(campusOf(p)))].sort(byName).map((p) => [p.employeeId, campusOf(p), p.lastName, p.firstName, p.middleInitial, p.department, p.position, p.category, p.email])
      ] }]);
    }
    if (kind === "template-attendance") return xlsx("attendance-template", [{ name: "Attendance", rows: [["Employee ID", "Date", "AM In", "AM Out", "PM In", "PM Out", "OT In", "OT Out"], ["DMG-26-ADM-0001", campusNow().date, "08:00", "12:00", "13:00", "17:00", "", ""]] }]);
    if (kind === "template-personnel") return xlsx("personnel-template", [{ name: "Personnel", rows: [["Last Name", "First Name", "M.I.", "Position", "Department", "Category", "Email"], ["Dela Cruz", "Juan", "A.", "Instructor I", "COED", "FACULTY", "juan@example.edu"]] }]);
    throw new E("Unknown export.");
  }
  async function databaseApi(c) {
    requireRole(c.user, ["super_admin"]);
    if (c.action === "backup") {
      audit(c.user.id, "database_backup", "json");
      return { status: 200, file: { name: `ISUFSTDTR-backup-${campusNow().date}.json`, type: "application/json", body: enc.encode(JSON.stringify({ "ISUFSTDTR": 1, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), db: DB })) } };
    }
    if (c.action === "restore" && c.method === "POST") {
      let v;
      try {
        v = JSON.parse(dec.decode(c.raw));
      } catch {
        throw new E("This is not a valid ISUFSTDTR backup.");
      }
      if (v?.["ISUFSTDTR"] !== 1 || !v.db || TABLES.some((t) => t !== "_v" && v.db[t] == null) || !v.db.users.some((u) => u.roles?.includes("super_admin"))) throw new E("This is not a valid ISUFSTDTR backup.");
      audit(c.user.id, "database_restore", "json");
      const log = DB.auditLog.at(-1);
      DB = stripLegacyBiometricData({ ...fresh(), ...v.db, _v: DB._v });
      ensureCampuses(DB);
      normalizeUsers(DB);
      DB.auditLog.push(log);
      setTok("session", null);
      return ok({ restored: true });
    }
    throw new E("Unknown operation.");
  }

  // api.js
  var ApiError = class extends Error {
    constructor(message, status2) {
      super(message);
      this.status = status2;
    }
  };
  var events = new EventTarget();
  var kioskMode = () => location.hash === "#kiosk";
  async function call(path, search, { method, body, raw } = {}) {
    const url = new URL(`http://ISUFSTDTR.local/api/${path}`);
    for (const [k, v] of Object.entries(search)) url.searchParams.set(k, v);
    const r = await route({ url, method: method ?? (body === void 0 && !raw ? "GET" : "POST"), body, raw, kioskMode: kioskMode() });
    if (r.status !== 200) {
      if (r.status === 401) events.dispatchEvent(new Event("unauthorized"));
      throw new ApiError(r.data?.error || "Request failed.", r.status);
    }
    return r;
  }
  async function api(path, { action, query = {}, body, method } = {}) {
    return (await call(path, { ...action ? { action } : {}, ...query }, { method, body })).data;
  }
  async function upload(path, action, file) {
    return (await call(path, { action, filename: file.name }, { method: "POST", raw: new Uint8Array(await file.arrayBuffer()) })).data;
  }
  async function download(href, fallbackName, init) {
    const u = new URL(href, "http://ISUFST-DTR.local");
    const r = await call(u.pathname.replace(/^\/api\//, ""), Object.fromEntries(u.searchParams), { method: init?.method, body: init?.body ? JSON.parse(init.body) : void 0 });
    if (!r.file) throw new ApiError("Download failed.", 500);
    save2(new Blob([r.file.body], { type: r.file.type }), r.file.name ?? fallbackName);
  }
  function save2(blob, name) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
  }
  async function restoreDatabase(file) {
    return upload("database", "restore", file);
  }
  var auth = {
    me: () => api("auth", { action: "me" }).then((d) => d.user),
    status: () => api("auth", { action: "status" }),
    setup: (email, name, password) => api("auth", { action: "setup", body: { email, name, password } }).then((d) => d.user),
    login: (email, password) => api("auth", { action: "login", body: { email, password } }).then((d) => d.user),
    logout: () => api("auth", { action: "logout", body: {} }),
    changePassword: (currentPassword, newPassword) => api("auth", { action: "password", body: { currentPassword, newPassword } })
  };

  // ../ISUFST-DTR-html/public/js/api.js
  var ApiError2 = class extends Error {
    constructor(message, status2) {
      super(message);
      this.status = status2;
    }
  };
  var events2 = new EventTarget();
  var kioskMode2 = () => location.hash === "#kiosk";
  async function call2(path, search, { method, body, raw } = {}) {
    const url = new URL(`http://ISUFST-DTR.local/api/${path}`);
    for (const [k, v] of Object.entries(search)) url.searchParams.set(k, v);
    const r = await route({ url, method: method ?? (body === void 0 && !raw ? "GET" : "POST"), body, raw, kioskMode: kioskMode2() });
    if (r.status !== 200) {
      if (r.status === 401) events2.dispatchEvent(new Event("unauthorized"));
      throw new ApiError2(r.data?.error || "Request failed.", r.status);
    }
    return r;
  }
  async function api2(path, { action, query = {}, body, method } = {}) {
    return (await call2(path, { ...action ? { action } : {}, ...query }, { method, body })).data;
  }
  async function upload2(path, action, file, extra = {}) {
    return (await call2(path, { action, filename: file.name, ...extra }, { method: "POST", raw: new Uint8Array(await file.arrayBuffer()) })).data;
  }
  async function download2(href, fallbackName, init) {
    const u = new URL(href, "http://ISUFST-DTR.local");
    const r = await call2(u.pathname.replace(/^\/api\//, ""), Object.fromEntries(u.searchParams), { method: init?.method, body: init?.body ? JSON.parse(init.body) : void 0 });
    if (!r.file) throw new ApiError2("Download failed.", 500);
    save3(new Blob([r.file.body], { type: r.file.type }), r.file.name ?? fallbackName);
  }
  function save3(blob, name) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
  }
  var auth2 = {
    me: () => api2("auth", { action: "me" }).then((d) => d.user),
    status: () => api2("auth", { action: "status" }),
    setup: (email, name, password) => api2("auth", { action: "setup", body: { email, name, password } }).then((d) => d.user),
    login: (email, password) => api2("auth", { action: "login", body: { email, password } }).then((d) => d.user),
    logout: () => api2("auth", { action: "logout", body: {} }),
    changePassword: (currentPassword, newPassword) => api2("auth", { action: "password", body: { currentPassword, newPassword } })
  };
  var pendingAccountSessionReleaseKey = "ISUFSTDTR-pending-account-session-release";
  async function accountSessionCall(action, value) {
    const key = syncToken();
    if (!key || location.protocol === "file:") return null;
    const url = new URL("/api/account-sessions/" + action, location.origin);
    const options = { method: action === "check" ? "GET" : "POST", headers: { "X-DTR-Sync-Key": key }, cache: "no-store" };
    if (action === "check") {
      url.searchParams.set("userId", value.userId);
      url.searchParams.set("sessionHash", value.sessionHash);
    } else {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(value);
    }
    let response;
    const controller = new AbortController();
    const requestTimer = setTimeout(() => controller.abort(), 8000);
    try {
      response = await fetch(url, { ...options, signal: controller.signal });
    } catch {
      throw new E("The LAN server could not be reached to verify account sign-in.", 503);
    } finally {
      clearTimeout(requestTimer);
    }
    let result = {};
    try { result = await response.json(); } catch {}
    if (!response.ok) throw new E(result.error || "The LAN server rejected account sign-in.", response.status);
    return result;
  }
  async function flushPendingAccountSessionRelease() {
    if (!syncToken() || location.protocol === "file:") return;
    let pending = [];
    try {
      const saved = JSON.parse(localStorage.getItem(pendingAccountSessionReleaseKey) || "[]");
      pending = Array.isArray(saved) ? saved : saved?.userId && saved?.sessionHash ? [saved] : [];
    } catch {}
    for (const session of pending) {
      if (!session?.userId || !session?.sessionHash) continue;
      await accountSessionCall("release", session);
    }
    try { localStorage.removeItem(pendingAccountSessionReleaseKey); } catch {}
  }
  function queueAccountSessionRelease(pending) {
    try {
      const saved = JSON.parse(localStorage.getItem(pendingAccountSessionReleaseKey) || "[]");
      const queue = Array.isArray(saved) ? saved : saved?.userId && saved?.sessionHash ? [saved] : [];
      const next = queue.filter((session) => session?.userId !== pending.userId || session?.sessionHash !== pending.sessionHash);
      next.push(pending);
      localStorage.setItem(pendingAccountSessionReleaseKey, JSON.stringify(next));
    } catch {}
  }
  async function releaseAccountSession(userId, sessionHash) {
    if (!userId || !sessionHash) return;
    const pending = { userId, sessionHash };
    if (!syncToken() || location.protocol === "file:") {
      queueAccountSessionRelease(pending);
      return;
    }
    try {
      await accountSessionCall("release", pending);
      await flushPendingAccountSessionRelease();
    } catch {
      queueAccountSessionRelease(pending);
    }
  }
  async function revokeAccountSessions(userId) {
    if (!userId || !syncToken() || location.protocol === "file:") return;
    try { await accountSessionCall("revoke", { userId }); } catch {}
  }

  // ../ISUFST-DTR-html/public/js/state.js
  var today = campusNow().date;
  var S = {
    user: null,
    campus: "all",
    data: { people: [], departments: [], logs: [], todayRecords: [], punchLocations: [], settings: DEFAULT_SIGNATORIES, campuses: [], campus: "all", settingsByCampus: {} },
    start: `${today.slice(0, 8)}01`,
    end: today
  };
  var isAdmin = () => S.user?.roles.some((r) => ["admin", "super_admin"].includes(r));
  var isSuper = () => S.user?.roles.includes("super_admin");
  var canHr = () => S.user?.roles.some((r) => ["admin", "super_admin", "hr_officer"].includes(r));
  var isViewer = () => !!S.user && !canHr() && S.user.roles.includes("viewer");
  var VIEWER_TABS = ["dtr", "evaluation", "analytics", "logs"];
  var canRead = () => canHr() || isViewer();
  var __bannerSeen = new WeakSet();
  function syncBannerHeight() {
    const b = document.querySelector(".hr-banner");
    if (!b) return;
    const set = () => { try { document.documentElement.style.setProperty("--fx-banner-h", b.offsetHeight + "px"); } catch (e) {} };
    set();
    if (!__bannerSeen.has(b)) { __bannerSeen.add(b); try { new ResizeObserver(set).observe(b); } catch (e) {} }
  }
  function applyViewerLock() { try { document.body.classList.toggle("viewer-readonly", isViewer()); } catch (e) {} }
  async function refresh() {
    try {
      S.data = await api2("hrmo", { query: { start: S.start, end: S.end, campus: S.campus } });
    } catch (e) {
      if (e?.status !== 403 || S.campus === "all") throw e;
      S.campus = "all";
      S.data = await api2("hrmo", { query: { start: S.start, end: S.end, campus: "all" } });
    }
  }
  function campusSwitcher() {
    const list = S.data.campuses ?? [];
    if (list.length === 1) return h("span", { class: "hr-tag" }, list[0].name);
    if (list.length < 2) return null;
    return h("label", { class: "hr-campus-switch" }, "Campus ", select([["all", "All campuses"], ...list.map((x) => [x.id, x.name])], S.campus, async (v) => {
      S.campus = v;
      await refresh().catch(() => {
      });
      drawMain();
      drawNav();
    }, { "aria-label": "Campus filter" }));
  }
  var activePeople = () => S.data.people.filter((p) => !p.archivedAt);

  // ../ISUFST-DTR-html/public/js/ui.js
  var button = (label, { tone = "blue", onClick, disabled, icon, type = "button", ...rest } = {}) => h("button", { type, class: `hr-button hr-button-${tone}`, onClick, disabled, ...rest }, icon && svg(ICON[icon] ?? icon), label);
  var ICON = {};
  var field = (label, input, className = "") => h("label", { class: `hr-field ${className}` }, h("span", null, label), input);
  var panel = (title, detail, action, ...kids) => h(
    "section",
    { class: "hr-panel" },
    title && h("div", { class: "hr-panel-heading" }, h("div", null, h("h2", null, title), detail && h("p", null, detail)), action),
    ...kids
  );
  var status = (msg, good = false) => h("div", { class: good ? "hr-notice hr-notice-good" : "hr-notice", role: good ? "status" : "alert" }, msg);
  var empty = (msg = "No records for the selected filters.") => h("div", { class: "hr-empty" }, msg);
  var select = (options, value, onChange, attrs = {}) => h("select", { onChange: (e) => onChange(e.target.value), ...attrs }, options.map(([v, label]) => h("option", { value: v, selected: v === value }, label)));
  var table = (head, rows, { className = "hr-table", foot } = {}) => h("div", { class: "hr-table-scroll" }, h(
    "table",
    { class: className },
    h("thead", null, h("tr", null, head.map((c) => h("th", { scope: "col" }, c)))),
    h("tbody", null, rows),
    foot && h("tfoot", null, foot)
  ));
  var live;
  function messages() {
    live = h("div", { class: "no-print", "aria-live": "polite" });
    return live;
  }
  var notify = (msg) => live && fill(live, status(msg, true));
  var fail = (e) => live && fill(live, status(e instanceof Error ? e.message : String(e)));
  var clearMessages = () => live && fill(live);
  async function task(work, success, ...buttons) {
    buttons.forEach((b) => b && (b.disabled = true));
    clearMessages();
    try {
      await work();
      if (success) notify(success);
    } catch (e) {
      fail(e);
    } finally {
      buttons.forEach((b) => b && (b.disabled = false));
    }
  }
  function modal(title, build, { wide = false, full = false, onClose } = {}) {
    const opener = document.activeElement;
    const body = h("div", null);
    const overlay = h("div", { class: `hr-modal-overlay${full ? " hr-modal-overlay-full" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": title, tabindex: "-1" });
    const close = () => {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      onClose?.();
      opener?.focus?.();
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = [...overlay.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled && n.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };
    overlay.append(h(
      "div",
      { class: `hr-modal ${wide ? "hr-modal-wide" : ""}${full ? " hr-modal-full" : ""}` },
      h("div", { class: "hr-modal-heading" }, h("h2", null, title), h("button", { type: "button", "aria-label": `Close ${title}`, class: "hr-icon-button", onClick: close }, "\u2715")),
      body
    ));
    document.body.append(overlay);
    document.addEventListener("keydown", onKey);
    const api3 = { el: overlay, body, close };
    build(body, api3);
    (overlay.querySelector("input, select, textarea, button:not(.hr-icon-button)") ?? overlay).focus();
    return api3;
  }
  function confirmTyped(title, text2, word, onConfirm, label = "Confirm") {
    modal(title, (body, m) => {
      const input = h("input", { autocomplete: "off" });
      const go2 = button(label, { tone: "danger", disabled: true, onClick: () => task(async () => {
        await onConfirm();
        m.close();
      }, void 0, go2) });
      input.addEventListener("input", () => {
        go2.disabled = input.value !== word;
      });
      fill(body, h("p", null, text2), field(`Type ${word} to confirm`, input), h("div", { class: "hr-actions" }, go2, button("Cancel", { tone: "plain", onClick: m.close })));
    });
  }
  var fmt = {
    hours: (min) => (min / 60).toFixed(1),
    pct: (v) => `${Math.round(v)}%`
  };

  // ../ISUFST-DTR-html/public/js/reports.js
  var F = { employeeId: "", department: "all", category: "all", search: "" };
  var TITLES = { dtr: "Individual Daily Time Record", evaluation: "Personnel Performance Evaluation", analytics: "QMS Analytics Dashboard", logs: "Raw Attendance Logs", report: "Warm Bodies Attendance & Overtime Summary" };
  var ICON2 = { dtr: "file", evaluation: "award", analytics: "chart", logs: "clock", report: "users" };
  function exportRows(name, header2, rows) {
    return download2("/api/export?kind=rows", `${name}.xlsx`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, header: header2, rows })
    });
  }
  function scope() {
    const people = activePeople().filter((p) => (F.department === "all" || p.department === F.department) && (F.category === "all" || classification(p) === F.category) && `${personName(p)} ${p.employeeId}`.toLowerCase().includes(F.search.toLowerCase()));
    const ids = new Set(people.map((p) => p.employeeId));
    const logs = S.data.logs.filter((r) => ids.has(r.employeeId));
    const rows = people.map((p) => ({ person: p, metrics: evaluation(logs.filter((r) => r.employeeId === p.employeeId), S.start, S.end) }));
    return { people, logs, rows };
  }
  function renderReports(view, body, ctx) {
    const results = h("div");
    let refreshTimer = null, refreshInFlight = false, disposed = false;
    const draw2 = () => {
      const sc = scope();
      fill(results, ...{ dtr: dtrView, evaluation: evaluationView, analytics: analyticsView, logs: logsView, report: reportView }[view](sc, ctx, draw2).filter(Boolean));
    };
    const search = h("input", { type: "search", placeholder: "Name or ID", value: F.search, onInput: (e) => {
      F.search = e.target.value;
      draw2();
    } });
    const filters = h(
      "div",
      { class: "hr-filters no-print" },
      field("Department", select([["all", "All departments"], ...S.data.departments.map((d) => [d.code, d.code])], F.department, (v) => {
        F.department = v;
        draw2();
      })),
      field("Classification", select([["all", "All classifications"], ...["STAFF", "FACULTY", "COS", "JO"].map((c) => [c, c])], F.category, (v) => {
        F.category = v;
        draw2();
      })),
      field("Search", search)
    );
    fill(body, h("div", { class: "hr-reports" }, filters, results));
    draw2();
    if (view === "logs") {
      const refreshLogs = async () => {
        if (disposed || refreshInFlight) return;
        refreshInFlight = true;
        try {
          await refresh();
          if (!disposed && tab === "logs" && body.isConnected) draw2();
        } catch {
          // Keep showing the last loaded records and retry on the next interval.
        } finally {
          refreshInFlight = false;
        }
      };
      void refreshLogs();
      refreshTimer = setInterval(refreshLogs, 5_000);
      return () => {
        disposed = true;
        clearInterval(refreshTimer);
      };
    }
  }
  var heading = (view, action) => panel(
    h("span", null, svg(ICONS[{ file: "file", award: "award", chart: "chart", clock: "clock", users: "users" }[ICON2[view]]]), " ", TITLES[view]),
    view === "dtr" ? (isViewer() ? "Review Civil Service Form No. 48 for the selected period (view only)." : "Generate, review, and print Civil Service Form No. 48 for the selected period.") : view === "logs" ? "Live attendance records. This view refreshes every 5 seconds." : "Live database records for the selected reporting period.",
    action
  );
  function dtrView(sc, ctx, draw2) {
    const people = sc.people;
    const printPeople = people.filter((p) => sc.logs.some((r) => r.employeeId === p.employeeId && r.date >= S.start && r.date <= S.end && SLOTS.some((slot) => r[slot] != null)));
    const person = people.find((p) => p.employeeId === F.employeeId) ?? people[0];
    const pick = select(people.map((p) => [p.employeeId, `${personName(p)} \u2014 ${p.employeeId}`]), person?.employeeId, (v) => {
      F.employeeId = v;
      draw2();
    }, { "aria-label": "Personnel" });
    const printTitle = F.category === "all" ? "Select a classification to enable bulk printing." : printPeople.length ? `Print ${printPeople.length} matching ${F.category} DTRs with attendance from ${S.start} through ${S.end}.` : `No matching ${F.category} personnel have attendance records from ${S.start} through ${S.end}.`;
    const actions = h("div", { class: "hr-actions" }, pick, isViewer() ? null : button("Print DTR", { tone: "green", disabled: !person, onClick: () => window.print() }), isViewer() ? null : button("Print Class DTRs", { tone: "plain", disabled: !printPeople.length || F.category === "all", title: printTitle, onClick: () => printDTRs(printPeople) }));
    return [heading("dtr", actions), isViewer() ? null : signatoryEditor("dtr"), person ? csc48(person, S.data.logs.filter((r) => r.employeeId === person.employeeId)) : empty("No personnel match the filters.")];
  }
  function printDTRs(people) {
    const documents = people.map((person) => csc48(person, S.data.logs.filter((r) => r.employeeId === person.employeeId && r.date >= S.start && r.date <= S.end)));
    printSheet(h("div", { class: "hr-dtr-print-sheet" }, documents), "printing-dtrs");
  }
  function csc48(person, logs) {
    const dates = daysBetween(S.start, S.end), today2 = campusNow().date, s = S.data.settingsByCampus?.[person.homeCampusId] ?? S.data.settings;
    const totals = logs.reduce((t, r) => {
      const x = hours(r);
      return { u: t.u + x.undertime, o: t.o + x.overtime };
    }, { u: 0, o: 0 });
    const sig = (label, name, pos) => h("div", { class: "hr-signature" }, h("p", null, label), h("strong", null, name || "\xA0"), h("span", null, pos));
    const sameMonth = dates.length <= 31 && S.start.slice(0, 7) === S.end.slice(0, 7);
    const logsTable = () => h("div", { class: "hr-csc48-log" },
      h("div", { class: "hr-table-scroll" }, h(
        "table",
        { class: "hr-csc-table" },
        h(
          "thead",
          null,
          h("tr", null, h("th", { rowspan: 2, scope: "col" }, "Day"), h("th", { colspan: 2, scope: "colgroup" }, "A. M."), h("th", { colspan: 2, scope: "colgroup" }, "P. M."), h("th", { colspan: 2, scope: "colgroup" }, "Undertime"), h("th", { rowspan: 2, scope: "col" }, "Overtime", h("br"), "(hours)")),
          h("tr", null, ["Arrival", "Departure", "Arrival", "Departure", "Hours", "Minutes"].map((t) => h("th", { scope: "col" }, t)))
        ),
        h("tbody", null, dates.map((date) => {
          const r = logs.find((x2) => x2.date === date), x = r && hours(r), weekend = [0, 6].includes((/* @__PURE__ */ new Date(`${date}T00:00:00Z`)).getUTCDay());
          return h(
            "tr",
            { class: weekend ? "hr-weekend" : "" },
            h("th", { scope: "row" }, sameMonth ? Number(date.slice(-2)) : date),
            r ? [SLOTS.slice(0, 4).map((k) => h("td", null, clock(r[k]))), h("td", null, x.complete ? Math.floor(x.undertime / 60) : "\u2014"), h("td", null, x.complete ? x.undertime % 60 : "\u2014"), h("td", null, x.overtime ? (x.overtime / 60).toFixed(1) : "")] : [h("td", { colspan: 4 }, weekend ? "Weekend" : date > today2 ? "" : "No record"), h("td"), h("td"), h("td")]
          );
        })),
        h("tfoot", null, h("tr", null, h("th", { colspan: 5, scope: "row" }, "TOTAL:"), h("td", null, Math.floor(totals.u / 60)), h("td", null, totals.u % 60), h("td", null, (totals.o / 60).toFixed(1))))
      ))
    );
    return h(
      "section",
      { class: "hr-paper hr-csc48 hr-print-document" },
      h("p", { class: "hr-csc-form-label" }, "Civil Service Form No. 48"),
      h("h2", null, "DAILY TIME RECORD"),
      h("p", { class: "hr-csc-divider" }, "-----o0o-----"),
      h(
        "div",
        { class: "hr-csc-person" },
        h("div", null, h("span", null, "Name: ", h("strong", null, personName(person))), h("span", null, "ID No: ", h("strong", null, person.employeeId))),
        h("div", null, h("span", null, "Department / Office: ", h("strong", null, `${person.department} (${classification(person)})`)), h("span", null, "Period Covered: ", h("strong", null, `${S.start} to ${S.end}`))),
        h("p", null, "Official hours: Regular 8:00 AM \u2013 5:00 PM / Flexi-Window: 7:00 AM \u2013 9:00 AM")
      ),
      h("div", { class: "hr-csc48-logs" }, logsTable(), logsTable()),
      h("p", { class: "hr-certification" }, "I certify on my honor that the above is a true and correct report of the hours of work performed, record of which was made daily at the time of arrival and departure from office."),
      h("div", { class: "hr-person-signature" }, h("strong", null, personName(person)), h("span", null, "Signature of Personnel")),
      h("div", { class: "hr-signatures" }, sig("Verified as to prescribed office hours:", s.cscVerifierName, s.cscVerifierPosition))
    );
  }
  function signatoryEditor(kind) {
    const keys = kind === "dtr" ? [["cscVerifier", "Verifier"]] : kind === "leave" ? [["leaveHr", "HRMO (certifies credits)"], ["leaveRecommender", "Recommending"], ["leaveApprover", "Approving"]] : [["reportPrepared", "Prepared by"], ["reportVerified", "Verified by"], ["reportApproved", "Approved by"]];
    const inputs = {};
    const fields = keys.flatMap(([k, label]) => ["Name", "Position"].map((part) => {
      const key = `${k}${part}`;
      inputs[key] = h("input", { value: S.data.settings[key] ?? DEFAULT_SIGNATORIES[key], maxlength: 160 });
      return field(`${label} ${part.toLowerCase()}`, inputs[key]);
    }));
    const save4 = button("Save signatories", { tone: "plain", onClick: () => task(async () => {
      const settings = { ...S.data.settings, ...Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value])) };
      await api2("hrmo", { action: "settings", body: { settings, campusId: S.data.campus } });
      S.data.settings = settings;
      if (S.data.settingsByCampus) S.data.settingsByCampus[S.data.campus] = settings;
    }, "Signatories saved.", save4) });
    save4.disabled = S.data.campus === "all";
    return h("details", { class: `hr-signatory-editor no-print${kind === "dtr" ? " hr-dtr-signatory-editor" : ""}` }, h("summary", null, "Edit printed signatories"), h("div", { class: "hr-signatory-fields" }, fields), S.data.campus === "all" ? h("p", { class: "hr-mini" }, "Signatories are kept per campus. Choose a single campus in the campus filter to edit them.") : null, save4);
  }
  function evaluationView(sc) {
    const exp = button("Export Excel", { tone: "green", disabled: !sc.rows.length, onClick: () => task(() => exportRows(
      "performance-evaluation",
      ["Personnel ID", "Name", "Department", "Classification", "Days Present", "Regular Hours", "Overtime Hours", "Attendance %", "Punctuality %", "Efficiency %", "Overall Score", "Rating"],
      sc.rows.map(({ person: p, metrics: m }) => [p.employeeId, personName(p), p.department, classification(p), m.days, +(m.regular / 60).toFixed(2), +(m.overtime / 60).toFixed(2), +m.attendance.toFixed(1), +m.punctuality.toFixed(1), +m.efficiency.toFixed(1), +m.score.toFixed(1), m.rating])
    ), null, exp) });
    return [
      heading("evaluation", isViewer() ? null : exp),
      h("p", { class: "hr-evaluation-note" }, "Score = Attendance 40% + Punctuality 30% (AM arrival by 9:00) + Efficiency 20% (8 regular hours) + Overtime 10% (10 hours = full). Only elapsed workdays count."),
      sc.rows.length ? table(
        ["Name", "Dept", "Class", "Days", "Attendance", "Punctuality", "Efficiency", "Score", "Rating"],
        sc.rows.map(({ person: p, metrics: m }) => h(
          "tr",
          null,
          h("th", { scope: "row" }, personName(p)),
          h("td", null, p.department),
          h("td", null, classification(p)),
          h("td", null, `${m.days}/${m.workdays}`),
          h("td", null, fmt.pct(m.attendance)),
          h("td", null, fmt.pct(m.punctuality)),
          h("td", null, fmt.pct(m.efficiency)),
          h("td", null, m.score.toFixed(1)),
          h("td", null, h("span", { class: "hr-tag" }, m.rating))
        ))
      ) : empty()
    ];
  }
  function analyticsView(sc) {
    const { people, logs } = sc;
    const reg = logs.reduce((s, r) => s + hours(r).regular, 0), ot = logs.reduce((s, r) => s + hours(r).overtime, 0);
    const metric = (title, value) => h("div", { class: "hr-metric" }, h("span", null, title), h("strong", null, value));
    const depts = S.data.departments.map((d) => {
      const ids = new Set(people.filter((p) => p.department === d.code).map((p) => p.employeeId)), m = logs.filter((r) => ids.has(r.employeeId));
      return { code: d.code, people: ids.size, reg: m.reduce((s, r) => s + hours(r).regular, 0) / 60, ot: m.reduce((s, r) => s + hours(r).overtime, 0) / 60 };
    });
    const max = Math.max(1, ...depts.map((d) => d.reg + d.ot));
    const byDay = /* @__PURE__ */ new Map();
    for (const r of logs) byDay.set(r.date, (byDay.get(r.date) ?? 0) + 1);
    const days = [...byDay.entries()].sort().slice(-31), maxDay = Math.max(1, ...days.map(([, n]) => n));
    const onTime = logs.filter((r) => r.amIn != null && r.amIn <= 540).length, late = logs.filter((r) => r.amIn != null && r.amIn > 540).length;
    return [
      h("div", { class: "hr-stats" }, metric("Personnel in scope", people.length), metric("Recorded work hours", fmt.hours(reg)), metric("Overtime hours", fmt.hours(ot)), metric("Personnel with attendance", new Set(logs.map((r) => r.employeeId)).size)),
      h(
        "div",
        { class: "hr-chart-grid" },
        panel(
          "Departmental Hours & Overtime Comparison",
          "Completed punch pairs only; open punches do not add hours.",
          null,
          depts.map((d) => h("div", { class: "hr-bar-row" }, h("strong", null, `${d.code} (${d.people})`), h(
            "div",
            { class: "hr-bar-track", role: "img", "aria-label": `${d.code}: ${d.reg.toFixed(1)} regular and ${d.ot.toFixed(1)} overtime hours` },
            h("i", { style: `width:${d.reg / max * 100}%` }),
            h("i", { class: "gold", style: `width:${d.ot / max * 100}%` })
          ), h("span", { class: "hr-mini" }, `${d.reg.toFixed(1)} h + ${d.ot.toFixed(1)} OT`)))
        ),
        panel(
          "Arrival Punctuality",
          "AM arrivals by 9:00 AM are on time.",
          null,
          h("div", { class: "hr-bar-track" }, h("i", { style: `width:${onTime + late ? onTime / (onTime + late) * 100 : 0}%` })),
          h("p", { class: "hr-mini" }, `${onTime} on time \xB7 ${late} late \xB7 ${logs.filter((r) => r.amIn == null).length} without AM arrival`)
        ),
        panel(
          "Daily Attendance Count",
          "Personnel with a record per day.",
          null,
          days.length ? days.map(([d, n]) => h("div", { class: "hr-bar-row" }, h("span", { class: "hr-mini" }, d.slice(5)), h("div", { class: "hr-bar-track" }, h("i", { style: `width:${n / maxDay * 100}%` })), h("span", { class: "hr-mini" }, n))) : empty()
        )
      )
    ];
  }
  function logsView(sc, ctx) {
    const byId = new Map(S.data.people.map((p) => [p.employeeId, p]));
    const places = /* @__PURE__ */ new Map();
    for (const l of S.data.punchLocations ?? []) {
      const k = `${l.employeeId}:${l.date}`;
      places.set(k, [.../* @__PURE__ */ new Set([...places.get(k) ?? [], l.location])]);
    }
    const exp = button("Export Excel", { tone: "green", disabled: !sc.logs.length, onClick: () => task(() => download2(`/api/export?kind=attendance&start=${S.start}&end=${S.end}&campus=${S.campus}`, "attendance.xlsx"), null, exp) });
    const clear = button("Clear logs\u2026", { tone: "danger", disabled: !S.data.logs.length, onClick: () => confirmTyped(
      "Clear attendance logs",
      `This permanently removes ALL attendance records from ${S.start} through ${S.end}, across every department. Filters do not restrict this. Personnel and biometric enrollments are kept.`,
      "CLEAR",
      async () => {
        await api2("hrmo", { action: "clear-logs", body: { start: S.start, end: S.end, campus: S.campus, confirm: true } });
        await ctx.reload();
      },
      "Clear records"
    ) });
    return [
      heading("logs", isViewer() ? null : h("div", { class: "hr-actions" }, exp, clear)),
      sc.logs.length ? table(
        ["Date", "Name", "ID", "AM In", "AM Out", "PM In", "PM Out", "OT In", "OT Out", "Method", "Location"],
        sc.logs.map((r) => {
          const p = byId.get(r.employeeId);
          return h(
            "tr",
            null,
            h("td", null, r.date),
            h("th", { scope: "row" }, p ? personName(p) : r.employeeId),
            h("td", { class: "hr-mono" }, r.employeeId),
            SLOTS.map((k) => h("td", null, clock(r[k]))),
            h("td", null, h("span", { class: "hr-tag" }, r.method)),
            h("td", null, (places.get(`${r.employeeId}:${r.date}`) ?? []).join(", "))
          );
        })
      ) : empty()
    ];
  }
  function reportView(sc) {
    const s = S.data.settings, reg = sc.logs.reduce((t, r) => t + hours(r).regular, 0), ot = sc.logs.reduce((t, r) => t + hours(r).overtime, 0);
    const exp = button("Export Excel", { tone: "green", disabled: !sc.rows.length, onClick: () => task(() => exportRows(
      "warm-bodies-summary",
      ["Personnel ID", "Name", "Department", "Classification", "Days Present", "Regular Hours", "Overtime Hours"],
      sc.rows.map(({ person: p, metrics: m }) => [p.employeeId, personName(p), p.department, classification(p), m.days, +(m.regular / 60).toFixed(2), +(m.overtime / 60).toFixed(2)])
    ), null, exp) });
    const sig = (label, name, pos) => h("div", { class: "hr-signature" }, h("p", null, label), h("strong", null, name || "\xA0"), h("span", null, pos));
    return [
      heading("report", h("div", { class: "hr-actions" }, exp, button("Print report", { tone: "plain", onClick: () => window.print() }))),
      signatoryEditor("report"),
      h(
        "section",
        { class: "hr-paper hr-print-document" },
        h(
          "div",
          { class: "hr-report-letterhead" },
          h("img", { src: __LOGO__, width: 60, height: 60, alt: "ISUFST university logo" }),
          h("p", null, "Republic of the Philippines"),
          h("h2", null, "ILOILO STATE UNIVERSITY OF FISHERIES SCIENCE AND TECHNOLOGY"),
          h("p", null, "HUMAN RESOURCE MANAGEMENT OFFICE")
        ),
        h("h3", { class: "hr-report-title" }, "WARM BODIES ATTENDANCE & OVERTIME SUMMARY"),
        h("p", { class: "hr-report-period" }, `${S.start} to ${S.end} \xB7 ${F.department === "all" ? "All departments" : F.department} \xB7 ${F.category === "all" ? "All classifications" : F.category}`),
        table(
          ["No.", "Name", "Department", "Classification", "Days present", "Regular hours", "OT hours"],
          sc.rows.map(({ person: p, metrics: m }, i) => h("tr", null, h("td", null, i + 1), h("th", { scope: "row" }, personName(p)), h("td", null, p.department), h("td", null, classification(p)), h("td", null, m.days), h("td", null, fmt.hours(m.regular)), h("td", null, fmt.hours(m.overtime)))),
          { className: "hr-table hr-official-table", foot: h("tr", null, h("th", { colspan: 4, scope: "row" }, `TOTAL \xB7 ${sc.rows.length} personnel`), h("td", null, sc.rows.reduce((t, r) => t + r.metrics.days, 0)), h("td", null, fmt.hours(reg)), h("td", null, fmt.hours(ot))) }
        ),
        !sc.rows.length && empty(),
        h("div", { class: "hr-signatures" }, sig("Prepared by:", s.reportPreparedName, s.reportPreparedPosition), sig("Verified by:", s.reportVerifiedName, s.reportVerifiedPosition), sig("Approved by:", s.reportApprovedName, s.reportApprovedPosition))
      )
    ];
  }

  // ../ISUFST-DTR-html/public/vendor/qrcode.esm.js
  var defs = {
    "QR8bitByte": function(module, exports, require2) {
      var QRMode = require2("./QRMode");
      function QR8bitByte(data) {
        this.mode = QRMode.MODE_8BIT_BYTE;
        this.data = data;
      }
      QR8bitByte.prototype = {
        getLength: function() {
          return this.data.length;
        },
        write: function(buffer) {
          for (var i = 0; i < this.data.length; i++) {
            buffer.put(this.data.charCodeAt(i), 8);
          }
        }
      };
      module.exports = QR8bitByte;
    },
    "QRBitBuffer": function(module, exports, require2) {
      function QRBitBuffer() {
        this.buffer = [];
        this.length = 0;
      }
      QRBitBuffer.prototype = {
        get: function(index) {
          var bufIndex = Math.floor(index / 8);
          return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
        },
        put: function(num, length) {
          for (var i = 0; i < length; i++) {
            this.putBit((num >>> length - i - 1 & 1) == 1);
          }
        },
        getLengthInBits: function() {
          return this.length;
        },
        putBit: function(bit) {
          var bufIndex = Math.floor(this.length / 8);
          if (this.buffer.length <= bufIndex) {
            this.buffer.push(0);
          }
          if (bit) {
            this.buffer[bufIndex] |= 128 >>> this.length % 8;
          }
          this.length++;
        }
      };
      module.exports = QRBitBuffer;
    },
    "QRErrorCorrectLevel": function(module, exports, require2) {
      module.exports = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
      };
    },
    "QRMaskPattern": function(module, exports, require2) {
      module.exports = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
    },
    "QRMath": function(module, exports, require2) {
      var QRMath = {
        glog: function(n) {
          if (n < 1) {
            throw new Error("glog(" + n + ")");
          }
          return QRMath.LOG_TABLE[n];
        },
        gexp: function(n) {
          while (n < 0) {
            n += 255;
          }
          while (n >= 256) {
            n -= 255;
          }
          return QRMath.EXP_TABLE[n];
        },
        EXP_TABLE: new Array(256),
        LOG_TABLE: new Array(256)
      };
      for (var i = 0; i < 8; i++) {
        QRMath.EXP_TABLE[i] = 1 << i;
      }
      for (var i = 8; i < 256; i++) {
        QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
      }
      for (var i = 0; i < 255; i++) {
        QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;
      }
      module.exports = QRMath;
    },
    "QRMode": function(module, exports, require2) {
      module.exports = {
        MODE_NUMBER: 1 << 0,
        MODE_ALPHA_NUM: 1 << 1,
        MODE_8BIT_BYTE: 1 << 2,
        MODE_KANJI: 1 << 3
      };
    },
    "QRPolynomial": function(module, exports, require2) {
      var QRMath = require2("./QRMath");
      function QRPolynomial(num, shift) {
        if (num.length === void 0) {
          throw new Error(num.length + "/" + shift);
        }
        var offset = 0;
        while (offset < num.length && num[offset] === 0) {
          offset++;
        }
        this.num = new Array(num.length - offset + shift);
        for (var i = 0; i < num.length - offset; i++) {
          this.num[i] = num[i + offset];
        }
      }
      QRPolynomial.prototype = {
        get: function(index) {
          return this.num[index];
        },
        getLength: function() {
          return this.num.length;
        },
        multiply: function(e) {
          var num = new Array(this.getLength() + e.getLength() - 1);
          for (var i = 0; i < this.getLength(); i++) {
            for (var j = 0; j < e.getLength(); j++) {
              num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
            }
          }
          return new QRPolynomial(num, 0);
        },
        mod: function(e) {
          if (this.getLength() - e.getLength() < 0) {
            return this;
          }
          var ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
          var num = new Array(this.getLength());
          for (var i = 0; i < this.getLength(); i++) {
            num[i] = this.get(i);
          }
          for (var x = 0; x < e.getLength(); x++) {
            num[x] ^= QRMath.gexp(QRMath.glog(e.get(x)) + ratio);
          }
          return new QRPolynomial(num, 0).mod(e);
        }
      };
      module.exports = QRPolynomial;
    },
    "QRRSBlock": function(module, exports, require2) {
      var QRErrorCorrectLevel2 = require2("./QRErrorCorrectLevel");
      function QRRSBlock(totalCount, dataCount) {
        this.totalCount = totalCount;
        this.dataCount = dataCount;
      }
      QRRSBlock.RS_BLOCK_TABLE = [
        // L
        // M
        // Q
        // H
        // 1
        [1, 26, 19],
        [1, 26, 16],
        [1, 26, 13],
        [1, 26, 9],
        // 2
        [1, 44, 34],
        [1, 44, 28],
        [1, 44, 22],
        [1, 44, 16],
        // 3
        [1, 70, 55],
        [1, 70, 44],
        [2, 35, 17],
        [2, 35, 13],
        // 4		
        [1, 100, 80],
        [2, 50, 32],
        [2, 50, 24],
        [4, 25, 9],
        // 5
        [1, 134, 108],
        [2, 67, 43],
        [2, 33, 15, 2, 34, 16],
        [2, 33, 11, 2, 34, 12],
        // 6
        [2, 86, 68],
        [4, 43, 27],
        [4, 43, 19],
        [4, 43, 15],
        // 7		
        [2, 98, 78],
        [4, 49, 31],
        [2, 32, 14, 4, 33, 15],
        [4, 39, 13, 1, 40, 14],
        // 8
        [2, 121, 97],
        [2, 60, 38, 2, 61, 39],
        [4, 40, 18, 2, 41, 19],
        [4, 40, 14, 2, 41, 15],
        // 9
        [2, 146, 116],
        [3, 58, 36, 2, 59, 37],
        [4, 36, 16, 4, 37, 17],
        [4, 36, 12, 4, 37, 13],
        // 10		
        [2, 86, 68, 2, 87, 69],
        [4, 69, 43, 1, 70, 44],
        [6, 43, 19, 2, 44, 20],
        [6, 43, 15, 2, 44, 16],
        // 11
        [4, 101, 81],
        [1, 80, 50, 4, 81, 51],
        [4, 50, 22, 4, 51, 23],
        [3, 36, 12, 8, 37, 13],
        // 12
        [2, 116, 92, 2, 117, 93],
        [6, 58, 36, 2, 59, 37],
        [4, 46, 20, 6, 47, 21],
        [7, 42, 14, 4, 43, 15],
        // 13
        [4, 133, 107],
        [8, 59, 37, 1, 60, 38],
        [8, 44, 20, 4, 45, 21],
        [12, 33, 11, 4, 34, 12],
        // 14
        [3, 145, 115, 1, 146, 116],
        [4, 64, 40, 5, 65, 41],
        [11, 36, 16, 5, 37, 17],
        [11, 36, 12, 5, 37, 13],
        // 15
        [5, 109, 87, 1, 110, 88],
        [5, 65, 41, 5, 66, 42],
        [5, 54, 24, 7, 55, 25],
        [11, 36, 12],
        // 16
        [5, 122, 98, 1, 123, 99],
        [7, 73, 45, 3, 74, 46],
        [15, 43, 19, 2, 44, 20],
        [3, 45, 15, 13, 46, 16],
        // 17
        [1, 135, 107, 5, 136, 108],
        [10, 74, 46, 1, 75, 47],
        [1, 50, 22, 15, 51, 23],
        [2, 42, 14, 17, 43, 15],
        // 18
        [5, 150, 120, 1, 151, 121],
        [9, 69, 43, 4, 70, 44],
        [17, 50, 22, 1, 51, 23],
        [2, 42, 14, 19, 43, 15],
        // 19
        [3, 141, 113, 4, 142, 114],
        [3, 70, 44, 11, 71, 45],
        [17, 47, 21, 4, 48, 22],
        [9, 39, 13, 16, 40, 14],
        // 20
        [3, 135, 107, 5, 136, 108],
        [3, 67, 41, 13, 68, 42],
        [15, 54, 24, 5, 55, 25],
        [15, 43, 15, 10, 44, 16],
        // 21
        [4, 144, 116, 4, 145, 117],
        [17, 68, 42],
        [17, 50, 22, 6, 51, 23],
        [19, 46, 16, 6, 47, 17],
        // 22
        [2, 139, 111, 7, 140, 112],
        [17, 74, 46],
        [7, 54, 24, 16, 55, 25],
        [34, 37, 13],
        // 23
        [4, 151, 121, 5, 152, 122],
        [4, 75, 47, 14, 76, 48],
        [11, 54, 24, 14, 55, 25],
        [16, 45, 15, 14, 46, 16],
        // 24
        [6, 147, 117, 4, 148, 118],
        [6, 73, 45, 14, 74, 46],
        [11, 54, 24, 16, 55, 25],
        [30, 46, 16, 2, 47, 17],
        // 25
        [8, 132, 106, 4, 133, 107],
        [8, 75, 47, 13, 76, 48],
        [7, 54, 24, 22, 55, 25],
        [22, 45, 15, 13, 46, 16],
        // 26
        [10, 142, 114, 2, 143, 115],
        [19, 74, 46, 4, 75, 47],
        [28, 50, 22, 6, 51, 23],
        [33, 46, 16, 4, 47, 17],
        // 27
        [8, 152, 122, 4, 153, 123],
        [22, 73, 45, 3, 74, 46],
        [8, 53, 23, 26, 54, 24],
        [12, 45, 15, 28, 46, 16],
        // 28
        [3, 147, 117, 10, 148, 118],
        [3, 73, 45, 23, 74, 46],
        [4, 54, 24, 31, 55, 25],
        [11, 45, 15, 31, 46, 16],
        // 29
        [7, 146, 116, 7, 147, 117],
        [21, 73, 45, 7, 74, 46],
        [1, 53, 23, 37, 54, 24],
        [19, 45, 15, 26, 46, 16],
        // 30
        [5, 145, 115, 10, 146, 116],
        [19, 75, 47, 10, 76, 48],
        [15, 54, 24, 25, 55, 25],
        [23, 45, 15, 25, 46, 16],
        // 31
        [13, 145, 115, 3, 146, 116],
        [2, 74, 46, 29, 75, 47],
        [42, 54, 24, 1, 55, 25],
        [23, 45, 15, 28, 46, 16],
        // 32
        [17, 145, 115],
        [10, 74, 46, 23, 75, 47],
        [10, 54, 24, 35, 55, 25],
        [19, 45, 15, 35, 46, 16],
        // 33
        [17, 145, 115, 1, 146, 116],
        [14, 74, 46, 21, 75, 47],
        [29, 54, 24, 19, 55, 25],
        [11, 45, 15, 46, 46, 16],
        // 34
        [13, 145, 115, 6, 146, 116],
        [14, 74, 46, 23, 75, 47],
        [44, 54, 24, 7, 55, 25],
        [59, 46, 16, 1, 47, 17],
        // 35
        [12, 151, 121, 7, 152, 122],
        [12, 75, 47, 26, 76, 48],
        [39, 54, 24, 14, 55, 25],
        [22, 45, 15, 41, 46, 16],
        // 36
        [6, 151, 121, 14, 152, 122],
        [6, 75, 47, 34, 76, 48],
        [46, 54, 24, 10, 55, 25],
        [2, 45, 15, 64, 46, 16],
        // 37
        [17, 152, 122, 4, 153, 123],
        [29, 74, 46, 14, 75, 47],
        [49, 54, 24, 10, 55, 25],
        [24, 45, 15, 46, 46, 16],
        // 38
        [4, 152, 122, 18, 153, 123],
        [13, 74, 46, 32, 75, 47],
        [48, 54, 24, 14, 55, 25],
        [42, 45, 15, 32, 46, 16],
        // 39
        [20, 147, 117, 4, 148, 118],
        [40, 75, 47, 7, 76, 48],
        [43, 54, 24, 22, 55, 25],
        [10, 45, 15, 67, 46, 16],
        // 40
        [19, 148, 118, 6, 149, 119],
        [18, 75, 47, 31, 76, 48],
        [34, 54, 24, 34, 55, 25],
        [20, 45, 15, 61, 46, 16]
      ];
      QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
        var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
        if (rsBlock === void 0) {
          throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
        }
        var length = rsBlock.length / 3;
        var list = [];
        for (var i = 0; i < length; i++) {
          var count = rsBlock[i * 3 + 0];
          var totalCount = rsBlock[i * 3 + 1];
          var dataCount = rsBlock[i * 3 + 2];
          for (var j = 0; j < count; j++) {
            list.push(new QRRSBlock(totalCount, dataCount));
          }
        }
        return list;
      };
      QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {
        switch (errorCorrectLevel) {
          case QRErrorCorrectLevel2.L:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
          case QRErrorCorrectLevel2.M:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
          case QRErrorCorrectLevel2.Q:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
          case QRErrorCorrectLevel2.H:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
      module.exports = QRRSBlock;
    },
    "QRUtil": function(module, exports, require2) {
      var QRMode = require2("./QRMode");
      var QRPolynomial = require2("./QRPolynomial");
      var QRMath = require2("./QRMath");
      var QRMaskPattern = require2("./QRMaskPattern");
      var QRUtil = {
        PATTERN_POSITION_TABLE: [
          [],
          [6, 18],
          [6, 22],
          [6, 26],
          [6, 30],
          [6, 34],
          [6, 22, 38],
          [6, 24, 42],
          [6, 26, 46],
          [6, 28, 50],
          [6, 30, 54],
          [6, 32, 58],
          [6, 34, 62],
          [6, 26, 46, 66],
          [6, 26, 48, 70],
          [6, 26, 50, 74],
          [6, 30, 54, 78],
          [6, 30, 56, 82],
          [6, 30, 58, 86],
          [6, 34, 62, 90],
          [6, 28, 50, 72, 94],
          [6, 26, 50, 74, 98],
          [6, 30, 54, 78, 102],
          [6, 28, 54, 80, 106],
          [6, 32, 58, 84, 110],
          [6, 30, 58, 86, 114],
          [6, 34, 62, 90, 118],
          [6, 26, 50, 74, 98, 122],
          [6, 30, 54, 78, 102, 126],
          [6, 26, 52, 78, 104, 130],
          [6, 30, 56, 82, 108, 134],
          [6, 34, 60, 86, 112, 138],
          [6, 30, 58, 86, 114, 142],
          [6, 34, 62, 90, 118, 146],
          [6, 30, 54, 78, 102, 126, 150],
          [6, 24, 50, 76, 102, 128, 154],
          [6, 28, 54, 80, 106, 132, 158],
          [6, 32, 58, 84, 110, 136, 162],
          [6, 26, 54, 82, 110, 138, 166],
          [6, 30, 58, 86, 114, 142, 170]
        ],
        G15: 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0,
        G18: 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0,
        G15_MASK: 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1,
        getBCHTypeInfo: function(data) {
          var d = data << 10;
          while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= QRUtil.G15 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15);
          }
          return (data << 10 | d) ^ QRUtil.G15_MASK;
        },
        getBCHTypeNumber: function(data) {
          var d = data << 12;
          while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= QRUtil.G18 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18);
          }
          return data << 12 | d;
        },
        getBCHDigit: function(data) {
          var digit = 0;
          while (data !== 0) {
            digit++;
            data >>>= 1;
          }
          return digit;
        },
        getPatternPosition: function(typeNumber) {
          return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
        },
        getMask: function(maskPattern, i, j) {
          switch (maskPattern) {
            case QRMaskPattern.PATTERN000:
              return (i + j) % 2 === 0;
            case QRMaskPattern.PATTERN001:
              return i % 2 === 0;
            case QRMaskPattern.PATTERN010:
              return j % 3 === 0;
            case QRMaskPattern.PATTERN011:
              return (i + j) % 3 === 0;
            case QRMaskPattern.PATTERN100:
              return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
            case QRMaskPattern.PATTERN101:
              return i * j % 2 + i * j % 3 === 0;
            case QRMaskPattern.PATTERN110:
              return (i * j % 2 + i * j % 3) % 2 === 0;
            case QRMaskPattern.PATTERN111:
              return (i * j % 3 + (i + j) % 2) % 2 === 0;
            default:
              throw new Error("bad maskPattern:" + maskPattern);
          }
        },
        getErrorCorrectPolynomial: function(errorCorrectLength) {
          var a = new QRPolynomial([1], 0);
          for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
          }
          return a;
        },
        getLengthInBits: function(mode, type) {
          if (1 <= type && type < 10) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 10;
              case QRMode.MODE_ALPHA_NUM:
                return 9;
              case QRMode.MODE_8BIT_BYTE:
                return 8;
              case QRMode.MODE_KANJI:
                return 8;
              default:
                throw new Error("mode:" + mode);
            }
          } else if (type < 27) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 12;
              case QRMode.MODE_ALPHA_NUM:
                return 11;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 10;
              default:
                throw new Error("mode:" + mode);
            }
          } else if (type < 41) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 14;
              case QRMode.MODE_ALPHA_NUM:
                return 13;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 12;
              default:
                throw new Error("mode:" + mode);
            }
          } else {
            throw new Error("type:" + type);
          }
        },
        getLostPoint: function(qrCode) {
          var moduleCount = qrCode.getModuleCount();
          var lostPoint = 0;
          var row = 0;
          var col = 0;
          for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount; col++) {
              var sameCount = 0;
              var dark = qrCode.isDark(row, col);
              for (var r = -1; r <= 1; r++) {
                if (row + r < 0 || moduleCount <= row + r) {
                  continue;
                }
                for (var c = -1; c <= 1; c++) {
                  if (col + c < 0 || moduleCount <= col + c) {
                    continue;
                  }
                  if (r === 0 && c === 0) {
                    continue;
                  }
                  if (dark === qrCode.isDark(row + r, col + c)) {
                    sameCount++;
                  }
                }
              }
              if (sameCount > 5) {
                lostPoint += 3 + sameCount - 5;
              }
            }
          }
          for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
              var count = 0;
              if (qrCode.isDark(row, col)) count++;
              if (qrCode.isDark(row + 1, col)) count++;
              if (qrCode.isDark(row, col + 1)) count++;
              if (qrCode.isDark(row + 1, col + 1)) count++;
              if (count === 0 || count === 4) {
                lostPoint += 3;
              }
            }
          }
          for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
              if (qrCode.isDark(row, col) && !qrCode.isDark(row, col + 1) && qrCode.isDark(row, col + 2) && qrCode.isDark(row, col + 3) && qrCode.isDark(row, col + 4) && !qrCode.isDark(row, col + 5) && qrCode.isDark(row, col + 6)) {
                lostPoint += 40;
              }
            }
          }
          for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
              if (qrCode.isDark(row, col) && !qrCode.isDark(row + 1, col) && qrCode.isDark(row + 2, col) && qrCode.isDark(row + 3, col) && qrCode.isDark(row + 4, col) && !qrCode.isDark(row + 5, col) && qrCode.isDark(row + 6, col)) {
                lostPoint += 40;
              }
            }
          }
          var darkCount = 0;
          for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
              if (qrCode.isDark(row, col)) {
                darkCount++;
              }
            }
          }
          var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
          lostPoint += ratio * 10;
          return lostPoint;
        }
      };
      module.exports = QRUtil;
    },
    "index": function(module, exports, require2) {
      var QR8bitByte = require2("./QR8bitByte");
      var QRUtil = require2("./QRUtil");
      var QRPolynomial = require2("./QRPolynomial");
      var QRRSBlock = require2("./QRRSBlock");
      var QRBitBuffer = require2("./QRBitBuffer");
      function QRCode2(typeNumber, errorCorrectLevel) {
        this.typeNumber = typeNumber;
        this.errorCorrectLevel = errorCorrectLevel;
        this.modules = null;
        this.moduleCount = 0;
        this.dataCache = null;
        this.dataList = [];
      }
      QRCode2.prototype = {
        addData: function(data) {
          var newData = new QR8bitByte(data);
          this.dataList.push(newData);
          this.dataCache = null;
        },
        isDark: function(row, col) {
          if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
            throw new Error(row + "," + col);
          }
          return this.modules[row][col];
        },
        getModuleCount: function() {
          return this.moduleCount;
        },
        make: function() {
          if (this.typeNumber < 1) {
            var typeNumber = 1;
            for (typeNumber = 1; typeNumber < 40; typeNumber++) {
              var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);
              var buffer = new QRBitBuffer();
              var totalDataCount = 0;
              for (var i = 0; i < rsBlocks.length; i++) {
                totalDataCount += rsBlocks[i].dataCount;
              }
              for (var x = 0; x < this.dataList.length; x++) {
                var data = this.dataList[x];
                buffer.put(data.mode, 4);
                buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
                data.write(buffer);
              }
              if (buffer.getLengthInBits() <= totalDataCount * 8)
                break;
            }
            this.typeNumber = typeNumber;
          }
          this.makeImpl(false, this.getBestMaskPattern());
        },
        makeImpl: function(test, maskPattern) {
          this.moduleCount = this.typeNumber * 4 + 17;
          this.modules = new Array(this.moduleCount);
          for (var row = 0; row < this.moduleCount; row++) {
            this.modules[row] = new Array(this.moduleCount);
            for (var col = 0; col < this.moduleCount; col++) {
              this.modules[row][col] = null;
            }
          }
          this.setupPositionProbePattern(0, 0);
          this.setupPositionProbePattern(this.moduleCount - 7, 0);
          this.setupPositionProbePattern(0, this.moduleCount - 7);
          this.setupPositionAdjustPattern();
          this.setupTimingPattern();
          this.setupTypeInfo(test, maskPattern);
          if (this.typeNumber >= 7) {
            this.setupTypeNumber(test);
          }
          if (this.dataCache === null) {
            this.dataCache = QRCode2.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
          }
          this.mapData(this.dataCache, maskPattern);
        },
        setupPositionProbePattern: function(row, col) {
          for (var r = -1; r <= 7; r++) {
            if (row + r <= -1 || this.moduleCount <= row + r) continue;
            for (var c = -1; c <= 7; c++) {
              if (col + c <= -1 || this.moduleCount <= col + c) continue;
              if (0 <= r && r <= 6 && (c === 0 || c === 6) || 0 <= c && c <= 6 && (r === 0 || r === 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                this.modules[row + r][col + c] = true;
              } else {
                this.modules[row + r][col + c] = false;
              }
            }
          }
        },
        getBestMaskPattern: function() {
          var minLostPoint = 0;
          var pattern = 0;
          for (var i = 0; i < 8; i++) {
            this.makeImpl(true, i);
            var lostPoint = QRUtil.getLostPoint(this);
            if (i === 0 || minLostPoint > lostPoint) {
              minLostPoint = lostPoint;
              pattern = i;
            }
          }
          return pattern;
        },
        createMovieClip: function(target_mc, instance_name, depth) {
          var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
          var cs = 1;
          this.make();
          for (var row = 0; row < this.modules.length; row++) {
            var y = row * cs;
            for (var col = 0; col < this.modules[row].length; col++) {
              var x = col * cs;
              var dark = this.modules[row][col];
              if (dark) {
                qr_mc.beginFill(0, 100);
                qr_mc.moveTo(x, y);
                qr_mc.lineTo(x + cs, y);
                qr_mc.lineTo(x + cs, y + cs);
                qr_mc.lineTo(x, y + cs);
                qr_mc.endFill();
              }
            }
          }
          return qr_mc;
        },
        setupTimingPattern: function() {
          for (var r = 8; r < this.moduleCount - 8; r++) {
            if (this.modules[r][6] !== null) {
              continue;
            }
            this.modules[r][6] = r % 2 === 0;
          }
          for (var c = 8; c < this.moduleCount - 8; c++) {
            if (this.modules[6][c] !== null) {
              continue;
            }
            this.modules[6][c] = c % 2 === 0;
          }
        },
        setupPositionAdjustPattern: function() {
          var pos = QRUtil.getPatternPosition(this.typeNumber);
          for (var i = 0; i < pos.length; i++) {
            for (var j = 0; j < pos.length; j++) {
              var row = pos[i];
              var col = pos[j];
              if (this.modules[row][col] !== null) {
                continue;
              }
              for (var r = -2; r <= 2; r++) {
                for (var c = -2; c <= 2; c++) {
                  if (Math.abs(r) === 2 || Math.abs(c) === 2 || r === 0 && c === 0) {
                    this.modules[row + r][col + c] = true;
                  } else {
                    this.modules[row + r][col + c] = false;
                  }
                }
              }
            }
          }
        },
        setupTypeNumber: function(test) {
          var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
          var mod;
          for (var i = 0; i < 18; i++) {
            mod = !test && (bits >> i & 1) === 1;
            this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
          }
          for (var x = 0; x < 18; x++) {
            mod = !test && (bits >> x & 1) === 1;
            this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
          }
        },
        setupTypeInfo: function(test, maskPattern) {
          var data = this.errorCorrectLevel << 3 | maskPattern;
          var bits = QRUtil.getBCHTypeInfo(data);
          var mod;
          for (var v = 0; v < 15; v++) {
            mod = !test && (bits >> v & 1) === 1;
            if (v < 6) {
              this.modules[v][8] = mod;
            } else if (v < 8) {
              this.modules[v + 1][8] = mod;
            } else {
              this.modules[this.moduleCount - 15 + v][8] = mod;
            }
          }
          for (var h2 = 0; h2 < 15; h2++) {
            mod = !test && (bits >> h2 & 1) === 1;
            if (h2 < 8) {
              this.modules[8][this.moduleCount - h2 - 1] = mod;
            } else if (h2 < 9) {
              this.modules[8][15 - h2 - 1 + 1] = mod;
            } else {
              this.modules[8][15 - h2 - 1] = mod;
            }
          }
          this.modules[this.moduleCount - 8][8] = !test;
        },
        mapData: function(data, maskPattern) {
          var inc = -1;
          var row = this.moduleCount - 1;
          var bitIndex = 7;
          var byteIndex = 0;
          for (var col = this.moduleCount - 1; col > 0; col -= 2) {
            if (col === 6) col--;
            while (true) {
              for (var c = 0; c < 2; c++) {
                if (this.modules[row][col - c] === null) {
                  var dark = false;
                  if (byteIndex < data.length) {
                    dark = (data[byteIndex] >>> bitIndex & 1) === 1;
                  }
                  var mask = QRUtil.getMask(maskPattern, row, col - c);
                  if (mask) {
                    dark = !dark;
                  }
                  this.modules[row][col - c] = dark;
                  bitIndex--;
                  if (bitIndex === -1) {
                    byteIndex++;
                    bitIndex = 7;
                  }
                }
              }
              row += inc;
              if (row < 0 || this.moduleCount <= row) {
                row -= inc;
                inc = -inc;
                break;
              }
            }
          }
        }
      };
      QRCode2.PAD0 = 236;
      QRCode2.PAD1 = 17;
      QRCode2.createData = function(typeNumber, errorCorrectLevel, dataList) {
        var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
        var buffer = new QRBitBuffer();
        for (var i = 0; i < dataList.length; i++) {
          var data = dataList[i];
          buffer.put(data.mode, 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
          data.write(buffer);
        }
        var totalDataCount = 0;
        for (var x = 0; x < rsBlocks.length; x++) {
          totalDataCount += rsBlocks[x].dataCount;
        }
        if (buffer.getLengthInBits() > totalDataCount * 8) {
          throw new Error("code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")");
        }
        if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
          buffer.put(0, 4);
        }
        while (buffer.getLengthInBits() % 8 !== 0) {
          buffer.putBit(false);
        }
        while (true) {
          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(QRCode2.PAD0, 8);
          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(QRCode2.PAD1, 8);
        }
        return QRCode2.createBytes(buffer, rsBlocks);
      };
      QRCode2.createBytes = function(buffer, rsBlocks) {
        var offset = 0;
        var maxDcCount = 0;
        var maxEcCount = 0;
        var dcdata = new Array(rsBlocks.length);
        var ecdata = new Array(rsBlocks.length);
        for (var r = 0; r < rsBlocks.length; r++) {
          var dcCount = rsBlocks[r].dataCount;
          var ecCount = rsBlocks[r].totalCount - dcCount;
          maxDcCount = Math.max(maxDcCount, dcCount);
          maxEcCount = Math.max(maxEcCount, ecCount);
          dcdata[r] = new Array(dcCount);
          for (var i = 0; i < dcdata[r].length; i++) {
            dcdata[r][i] = 255 & buffer.buffer[i + offset];
          }
          offset += dcCount;
          var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
          var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);
          var modPoly = rawPoly.mod(rsPoly);
          ecdata[r] = new Array(rsPoly.getLength() - 1);
          for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
            ecdata[r][x] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
          }
        }
        var totalCodeCount = 0;
        for (var y = 0; y < rsBlocks.length; y++) {
          totalCodeCount += rsBlocks[y].totalCount;
        }
        var data = new Array(totalCodeCount);
        var index = 0;
        for (var z = 0; z < maxDcCount; z++) {
          for (var s = 0; s < rsBlocks.length; s++) {
            if (z < dcdata[s].length) {
              data[index++] = dcdata[s][z];
            }
          }
        }
        for (var xx = 0; xx < maxEcCount; xx++) {
          for (var t = 0; t < rsBlocks.length; t++) {
            if (xx < ecdata[t].length) {
              data[index++] = ecdata[t][xx];
            }
          }
        }
        return data;
      };
      module.exports = QRCode2;
    }
  };
  var cache = {};
  function load2(id) {
    const key = id.replace(/^\.\//, "").replace(/\.js$/, "");
    if (cache[key]) return cache[key].exports;
    const module = { exports: {} };
    cache[key] = module;
    defs[key](module, module.exports, load2);
    return module.exports;
  }
  var QRCode = load2("index");
  var QRErrorCorrectLevel = load2("QRErrorCorrectLevel");
  var qrcode_esm_default = QRCode;

  // ../ISUFST-DTR-html/public/js/qr.js
  function qrPayload(employeeId) {
    let sum = 0;
    for (const ch of employeeId) sum = (sum * 31 + ch.charCodeAt(0)) % 9973;
    return `ISUFST-DTR:${employeeId}:${sum.toString(36).toUpperCase()}`;
  }
  function parseQrPayload(value) {
    const text2 = String(value || "").trim();
    const match = /^ISUFST-DTR:([^:]+):([0-9A-Z]+)$/.exec(text2);
    if (!match || qrPayload(match[1]) !== text2) throw new Error("This is not a valid ISUFST-DTR personnel badge QR code.");
    return match[1].toUpperCase();
  }
  function assertScannable(text2) {
    if (typeof text2 !== "string" || !/^[\x20-\x7E]+$/.test(text2) || text2.length > 200) {
      throw new Error("Badge text must be printable ASCII (200 characters or fewer).");
    }
  }
  function qrMatrix(text2) {
    assertScannable(text2);
    const qr = new qrcode_esm_default(0, QRErrorCorrectLevel.M);
    qr.addData(text2);
    qr.make();
    return { size: qr.getModuleCount(), dark: (r, c) => qr.isDark(r, c) };
  }
  function qrCanvas(text2, scale = 6, quiet = 4) {
    const m = qrMatrix(text2);
    const px = (m.size + quiet * 2) * scale;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = "#000";
    for (let r = 0; r < m.size; r++)
      for (let c = 0; c < m.size; c++)
        if (m.dark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
    return canvas;
  }
  function qrDataUrl(text2, scale = 6) {
    return qrCanvas(text2, scale).toDataURL("image/png");
  }

  // ../ISUFST-DTR-html/public/js/camera.js
  async function openCamera(video) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("A camera and a secure (HTTPS) connection are required.");
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" }, audio: false });
    try {
      video.srcObject = stream;
      await video.play();
      return stream;
    } catch (error) {
      closeCamera(stream, video);
      throw error;
    }
  }
  var closeCamera = (stream, video) => {
    stream?.getTracks().forEach((t) => t.stop());
    if (video) video.srcObject = null;
  };

  // human-loader.js
  var HUMAN_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.6/dist/human.esm.js";
  var MODELS = ["blazeface.json", "blazeface.bin", "facemesh.json", "facemesh.bin", "faceres.json", "faceres.bin"];
  var installed = false;
  function serveModels() {
    if (installed) return;
    installed = true;
    const real = window.fetch.bind(window), cache2 = /* @__PURE__ */ new Map();
    window.fetch = async (input, init) => {
      const m = /ISUFST-DTR-models\/([\w.]+)$/.exec(String(input?.url ?? input).split("?")[0]);
      if (!m || !MODELS.includes(m[1])) return real(input, init);
      if (!cache2.has(m[1])) cache2.set(m[1], await (await real(`data:application/octet-stream;base64,${document.getElementById(`model-${m[1]}`).textContent.trim()}`)).arrayBuffer());
      const buf = cache2.get(m[1]);
      return new Response(buf.slice(0), { status: 200, headers: { "Content-Type": m[1].endsWith(".json") ? "application/json" : "application/octet-stream", "Content-Length": String(buf.byteLength) } });
    };
  }
  async function loadHuman() {
    serveModels();
    try {
      return await import(
        /* @vite-ignore */
        HUMAN_URL
      );
    } catch {
      throw new Error("The face library could not be downloaded. Connect to the internet once (the browser then caches it) and try again.");
    }
  }

  // ../ISUFST-DTR-html/public/js/face-capture.js
  var faceConfig = {
    modelBasePath: "ISUFST-DTR-models/",
    backend: "webgl",
    cacheSensitivity: 0,
    face: {
      enabled: true,
      detector: {
        enabled: true,
        maxDetected: 2,
        skipFrames: 0,
        skipTime: 0
      },
      mesh: {
        enabled: true
      },
      description: {
        enabled: true,
        skipFrames: 0,
        skipTime: 0
      },
      iris: {
        enabled: false
      },
      emotion: {
        enabled: false
      },
      antispoof: {
        enabled: false
      },
      liveness: {
        enabled: false
      }
    },
    body: {
      enabled: false
    },
    hand: {
      enabled: false
    },
    object: {
      enabled: false
    },
    gesture: {
      enabled: false
    }
  };
  function disposeFaceModel(human) {
    for (const model of Object.values(human.models.models)) model?.dispose();
    human.models.reset();
  }
  async function createFaceModel() {
    let mod;
    try {
      mod = await loadHuman();
    } catch (e) {
      throw e;
    }
    const Human = mod.Human ?? mod.default;
    if (typeof Human !== "function") throw new Error("Face library is invalid. Reload the page and try again.");
    const human = new Human(faceConfig);
    try {
      await human.load();
      await human.warmup();
      return human;
    } catch (error) {
      disposeFaceModel(human);
      throw error;
    }
  }
  async function startFaceSession(video, currentHuman) {
    let stream = null, human = currentHuman, failed = false;
    const cameraPromise = openCamera(video).then((opened) => {
      if (failed) closeCamera(opened, video);
      else stream = opened;
      return opened;
    });
    const modelPromise = currentHuman ? Promise.resolve(currentHuman) : createFaceModel().then((loaded) => {
      if (failed) disposeFaceModel(loaded);
      else human = loaded;
      return loaded;
    });
    try {
      await Promise.all([cameraPromise, modelPromise]);
      return { stream, human };
    } catch (error) {
      failed = true;
      if (stream) closeCamera(stream, video);
      if (human && human !== currentHuman) disposeFaceModel(human);
      throw error;
    }
  }
  function validateFaceCapture(faces) {
    if (faces.length !== 1) throw new Error("Keep exactly one face in the frame and try again.");
    const face = faces[0];
    if (!Number.isFinite(face.faceScore) || face.faceScore < 0.8 || !face.box.every(Number.isFinite) || !Number.isFinite(face.box[2]) || face.box[2] < 120 || !Number.isFinite(face.box[3]) || face.box[3] < 120 || !normalizeDescriptor(face.embedding)) throw new Error("Move closer, face the camera and improve lighting, then retry.");
    const angles = face.rotation?.angle;
    if (angles && Object.values(angles).some((angle) => !Number.isFinite(angle) || Math.abs(angle) > 0.35)) throw new Error("Face the camera straight on and keep your head level.");
    return face.embedding;
  }
  async function captureFaceDescriptor(human, video) {
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight || video.paused) throw new Error("Wait for the live camera preview before capturing.");
    const result = await human.detect(video);
    const embedding = validateFaceCapture(result.face);
    const [x, y, width, height] = result.face[0].box;
    if (x < 0 || y < 0 || x + width > video.videoWidth || y + height > video.videoHeight) throw new Error("Move back slightly so your whole face is visible.");
    return embedding;
  }
  function captureFacePhoto(video) {
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight || video.paused) throw new Error("Wait for the live camera preview before saving the enrollment photo.");
    const size = Math.min(video.videoWidth, video.videoHeight);
    const x = (video.videoWidth - size) / 2;
    const y = (video.videoHeight - size) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser could not prepare the enrollment photo.");
    context.drawImage(video, x, y, size, size, 0, 0, 320, 320);
    return canvas.toDataURL("image/jpeg", 0.72);
  }
  async function captureFaceSequence(human, video, options) {
    const samples = [];
    const started = performance.now();
    let lastIssue = "Keep your face steady in good lighting.";
    for (let attempt = 0; attempt < options.samples * 3; attempt++) {
      if (!options.isActive()) throw new Error("Face capture cancelled.");
      if (performance.now() - started > 2e4) break;
      try {
        const sample = await captureFaceDescriptor(human, video);
        if (!options.isActive()) throw new Error("Face capture cancelled.");
        combineFaceSamples([
          ...samples,
          sample
        ]);
        samples.push(sample);
        options.onProgress(`Accepted ${samples.length} of ${options.samples}. Keep facing the camera.`, samples.length);
        if (samples.length === options.samples) return combineFaceSamples(samples);
      } catch (error) {
        if (!options.isActive()) throw new Error("Face capture cancelled.");
        lastIssue = error instanceof Error ? error.message : "Unable to read face.";
        options.onProgress(lastIssue, samples.length);
      }
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    throw new Error(`Capture incomplete (${samples.length}/${options.samples}). ${lastIssue} Try again.`);
  }

  // ../ISUFST-DTR-html/public/js/palm-capture.js
  // Hand landmarks come from MediaPipe's Hand Landmarker (downloaded once from a CDN, then cached by the browser,
  // like the face library). They are used only to find and rectify the palm; recognition is palm-matching.js.
  var PALM_MP_VERSIONS = ["0.10.14", "0.10.21"];
  var PALM_MP_MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
  var PALM_CACHE = "isufst-dtr-palm-v1";
  var PALM_VIEW = { minWidth: 0.2, maxWidth: 0.55, margin: 0.02, straight: 0.85, tilt: 25, motion: 0.035, minLight: 45, maxLight: 215, maxSaturated: 0.08 };
  var palmCanvas = null;
  async function palmModelBytes() {
    let cache = null;
    try {
      cache = await caches.open(PALM_CACHE);
      const hit = await cache.match(PALM_MP_MODEL);
      if (hit) return new Uint8Array(await hit.arrayBuffer());
    } catch {
      cache = null;
    }
    const response = await fetch(PALM_MP_MODEL);
    if (!response.ok) throw new Error("model download failed");
    const bytes = new Uint8Array(await response.arrayBuffer());
    try {
      await cache?.put(PALM_MP_MODEL, new Response(bytes.slice()));
    } catch {
    }
    return bytes;
  }
  async function createPalmDetector() {
    let lastError = null;
    for (const version of PALM_MP_VERSIONS) {
      try {
        const base = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${version}`;
        const vision = await import(
          /* @vite-ignore */
          `${base}/vision_bundle.mjs`
        );
        const fileset = await vision.FilesetResolver.forVisionTasks(`${base}/wasm`);
        const bytes = await palmModelBytes();
        const make = (delegate) => vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetBuffer: bytes, delegate },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6
        });
        let landmarker;
        try {
          landmarker = await make("GPU");
        } catch {
          landmarker = await make("CPU");
        }
        let lastTs = 0;
        return {
          detect(video) {
            lastTs = Math.max(lastTs + 1, Math.round(performance.now()));
            const r = landmarker.detectForVideo(video, lastTs);
            return { hands: r.landmarks?.length ?? 0, landmarks: r.landmarks?.[0] ?? null, world: r.worldLandmarks?.[0] ?? null };
          },
          close() {
            try {
              landmarker.close();
            } catch {
            }
          }
        };
      } catch (error) {
        lastError = error;
      }
    }
    throw new Error("The palm library could not be downloaded. Connect to the internet once (the browser then caches it) and try again.");
  }
  async function openPalmCamera(video) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("A camera and a secure (HTTPS) connection are required.");
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: false });
    try {
      video.srcObject = stream;
      await video.play();
      return stream;
    } catch (error) {
      closeCamera(stream, video);
      throw error;
    }
  }
  async function startPalmSession(video, currentDetector) {
    let stream = null, detector = currentDetector, failed = false;
    const cameraPromise = openPalmCamera(video).then((opened) => {
      if (failed) closeCamera(opened, video);
      else stream = opened;
      return opened;
    });
    const detectorPromise = currentDetector ? Promise.resolve(currentDetector) : createPalmDetector().then((loaded) => {
      if (failed) loaded.close();
      else detector = loaded;
      return loaded;
    });
    try {
      await Promise.all([cameraPromise, detectorPromise]);
      return { stream, detector };
    } catch (error) {
      failed = true;
      if (stream) closeCamera(stream, video);
      if (detector && detector !== currentDetector) detector.close();
      throw error;
    }
  }
  // lm: 21 normalised landmarks (MediaPipe order). Returns { issue } or { roi, width, anchors }.
  function palmGeometry(lm, world, width, height) {
    if (!Array.isArray(lm) || lm.length !== 21) return { issue: "Show your open palm to the camera." };
    const V = PALM_VIEW, P = lm.map((p) => [p.x * width, p.y * height]);
    if (lm.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < V.margin || p.x > 1 - V.margin || p.y < V.margin || p.y > 1 - V.margin)) return { issue: "Keep your whole hand inside the camera view." };
    const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
    const w = dist(5, 17), minDim = Math.min(width, height);
    if (w < V.minWidth * minDim) return { issue: "Move your hand a little closer to the camera." };
    if (w > V.maxWidth * minDim) return { issue: "Move your hand a little further from the camera." };
    for (const [m, a, b, t] of [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]) {
      const path = dist(m, a) + dist(a, b) + dist(b, t);
      if (!path || dist(m, t) / path < V.straight) return { issue: "Open your hand and straighten your fingers." };
    }
    const pts = world && world.length === 21 ? world.map((p) => [p.x, p.y, p.z]) : lm.map((p) => [p.x * width, p.y * height, p.z * width]);
    const a = pts[5].map((v, i) => v - pts[0][i]), b = pts[17].map((v, i) => v - pts[0][i]);
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nl = Math.hypot(...n);
    if (!nl || Math.acos(Math.min(1, Math.abs(n[2]) / nl)) * 180 / Math.PI > V.tilt) return { issue: "Hold your palm flat and facing the camera." };
    const norm = (v) => {
      const l = Math.hypot(v[0], v[1]) || 1;
      return [v[0] / l, v[1] / l];
    };
    const mcp = [5, 9, 13, 17], M = [mcp.reduce((s, i) => s + P[i][0], 0) / 4, mcp.reduce((s, i) => s + P[i][1], 0) / 4];
    const d1 = norm([M[0] - P[0][0], M[1] - P[0][1]]), t = norm([P[5][0] - P[17][0], P[5][1] - P[17][1]]);
    let d2 = [-t[1], t[0]];
    if (d2[0] * d1[0] + d2[1] * d1[1] < 0) d2 = [t[1], -t[0]];
    const up = norm([d1[0] + d2[0], d1[1] + d2[1]]), down = [-up[0], -up[1]], right = [down[1], -down[0]];
    const size = 0.8 * w;
    return { roi: { cx: M[0] + 0.55 * w * down[0], cy: M[1] + 0.55 * w * down[1], ux: right[0], uy: right[1], vx: down[0], vy: down[1], size }, width: w, anchors: [0, 5, 9, 13, 17].map((i) => P[i]) };
  }
  function palmMotion(previous, anchors, width) {
    if (!previous) return Infinity;
    let sum = 0;
    for (let i = 0; i < anchors.length; i++) sum += Math.hypot(anchors[i][0] - previous[i][0], anchors[i][1] - previous[i][1]);
    return sum / anchors.length / width;
  }
  function palmExposureIssue(gray) {
    let sum = 0, saturated = 0;
    for (let i = 0; i < gray.length; i++) {
      sum += gray[i];
      if (gray[i] >= 250) saturated++;
    }
    const mean = sum / gray.length;
    if (mean < PALM_VIEW.minLight) return "The image is too dark. Add light in front of your palm.";
    if (mean > PALM_VIEW.maxLight || saturated / gray.length > PALM_VIEW.maxSaturated) return "The image is too bright or has glare. Reduce direct light on your palm.";
    return null;
  }
  function palmExtractGray(video, roi) {
    if (!palmCanvas) {
      palmCanvas = document.createElement("canvas");
      palmCanvas.width = palmCanvas.height = PALM_ROI;
    }
    const ctx = palmCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("This browser could not prepare the palm image.");
    const k = PALM_ROI / roi.size;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, PALM_ROI, PALM_ROI);
    ctx.setTransform(k * roi.ux, k * roi.vx, k * roi.uy, k * roi.vy, PALM_ROI / 2 - k * (roi.ux * roi.cx + roi.uy * roi.cy), PALM_ROI / 2 - k * (roi.vx * roi.cx + roi.vy * roi.cy));
    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const data = ctx.getImageData(0, 0, PALM_ROI, PALM_ROI).data, gray = new Float32Array(PALM_ROI * PALM_ROI);
    for (let i = 0; i < gray.length; i++) gray[i] = 0.15 * data[i * 4] + 0.75 * data[i * 4 + 1] + 0.1 * data[i * 4 + 2];
    return gray;
  }
  // Collects `samples` mutually consistent palm frames. Resolves to packed code strings.
  async function capturePalmSequence(detector, video, options) {
    const accepted = [], started = performance.now(), timeout = options.timeoutMs ?? 25e3;
    let previous = null, lastAt = 0, lastIssue = "Hold your open palm toward the camera.", clashes = 0;
    const report = (text) => {
      lastIssue = text;
      options.onProgress(text, accepted.length);
    };
    while (performance.now() - started < timeout) {
      if (!options.isActive()) throw new Error("Palm capture cancelled.");
      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight || video.paused) {
        report("Wait for the live camera preview.");
        await new Promise((r) => setTimeout(r, 120));
        continue;
      }
      const W = video.videoWidth, H = video.videoHeight;
      let found = detector.detect(video);
      if (found.hands > 1) {
        previous = null;
        report("Show only one hand to the camera.");
      } else if (!found.landmarks) {
        previous = null;
        report("Show your open palm to the camera.");
      } else {
        const geo = palmGeometry(found.landmarks, found.world, W, H);
        if (geo.issue) {
          previous = null;
          report(geo.issue);
        } else {
          const moved = palmMotion(previous, geo.anchors, geo.width);
          previous = geo.anchors;
          if (moved > PALM_VIEW.motion) report("Hold your hand still.");
          else if (performance.now() - lastAt < 500) {
          } else {
            const gray = palmExtractGray(video, geo.roi), light = palmExposureIssue(gray);
            if (light) report(light);
            else {
              const { codes } = palmCodesFromGray(gray), field = palmField(codes);
              if (!field) report("The palm lines are not clear enough. Improve lighting and focus, then hold still.");
              else {
                const agrees = accepted.every((s) => palmSimilarity(s.field, field) >= options.consistency);
                lastAt = performance.now();
                if (!agrees) {
                  if (++clashes >= 3) {
                    accepted.length = 0;
                    clashes = 0;
                  }
                  report("The palm changed between samples. Keep one open palm still and facing the camera.");
                } else {
                  clashes = 0;
                  accepted.push({ field, code: palmPack(codes) });
                  options.onProgress(`Accepted ${accepted.length} of ${options.samples}. Keep your palm steady.`, accepted.length);
                  if (accepted.length === options.samples) return accepted.map((s) => s.code);
                }
              }
            }
          }
        }
      }
      await new Promise((r) => setTimeout(r, 70));
    }
    throw new Error(`Palm capture incomplete (${accepted.length}/${options.samples}). ${lastIssue} Try again.`);
  }

  // ---------- Face / QR scan guides ----------
  var SCAN_GUIDES = {
    fingerprint: {
      title: "Fingerprint guide \u2014 how to verify",
      tag: "PLACE FINGER ON THE SCANNER",
      idle: "Fingerprint",
      steps: [
        ["Use your enrolled finger", "Place the same finger that was enrolled, flat on the glass, with the center of the fingertip on the sensor."],
        ["Press gently and hold", "Press firmly but not hard, keep the finger still until the scanner light turns off."],
        ["Clean, dry fingers", "Wipe wet, oily or dusty fingers. Very dry fingers work better after a light touch of the back of your hand to your forehead or a little moisture."],
        ["Try again if needed", "If it is not recognized, lift the finger completely and place it again, centered and flat. Use Face if it keeps failing."]
      ],
      tips: [],
      note: "Tip: if your fingerprint keeps failing, ask the HRMO to enroll a second finger or re-enroll this one."
    },
    face: {
      title: "Face scan guide \u2014 how to verify",
      tag: "ALIGN FACE IN THE OVAL",
      idle: "Camera is off \u2014 press Start camera",
      steps: [
        ["Position yourself", "Stand about 40\u201360 cm (arm\u2019s length) from the camera and center your face inside the oval."],
        ["Light your face", "Face a light source. Avoid windows or bright lamps behind you and strong shadows on your face."],
        ["Clear your face", "Remove sunglasses, face mask, cap or anything covering your eyes, nose or mouth. Keep a neutral expression."],
        ["Verify and hold still", "Press Start camera, then Verify Face. Look straight ahead and stay still while the samples are captured."],
        ["Wait for confirmation", "Your name and punch type appear when verified. The next person may scan after 10 seconds."]
      ],
      tips: ["1 \u00B7 Stand 40\u201360 cm from the camera", "2 \u00B7 Center your face inside the oval", "3 \u00B7 Face the light \u2014 no backlight", "4 \u00B7 Remove mask, cap and sunglasses", "5 \u00B7 Look straight and hold still"],
      note: "Tip: if verification keeps failing, wipe the camera lens, move closer to the light and try again, or ask the HRMO to re-enroll your face."
    },
    palm: {
      title: "Palm scan guide \u2014 how to verify",
      tag: "HOLD OPEN PALM IN THE OUTLINE",
      idle: "Camera is off \u2014 press Start camera",
      steps: [
        ["Show your palm", "Hold one open hand about 25\u201335 cm from the camera with the PALM facing the camera, fingers straight and slightly spread."],
        ["Fit your hand in the outline", "Keep the whole hand inside the frame, upright and level. Do not tilt it toward or away from the camera."],
        ["Light your palm", "Use even light on the palm. Avoid glare, deep shadows, gloves, bandages or wet hands."],
        ["Hold still", "Press Verify Palm, then keep the hand steady until three samples are captured."],
        ["Wait for confirmation", "Your name and punch type appear when verified. The next person may scan after 10 seconds."]
      ],
      tips: ["1 \u00B7 Palm toward the camera, fingers open", "2 \u00B7 Whole hand inside the outline", "3 \u00B7 Keep the hand flat, not tilted", "4 \u00B7 Even light, no glare", "5 \u00B7 Hold still until confirmed"],
      note: "Tip: use the same hand you enrolled. If verification keeps failing, wipe the lens, improve the lighting, or ask the HRMO to re-enroll your palm."
    },
    qr: {
      title: "QR badge scan guide \u2014 how to scan",
      tag: "ALIGN QR CODE IN THE SQUARE",
      idle: "Starting QR camera\u2026",
      steps: [
        ["Show your badge", "Hold your ISUFST-DTR personnel badge with the QR code facing the camera."],
        ["Fit the code in the square", "Keep the whole QR code inside the square, about 15\u201325 cm from the camera. Do not cover its edges."],
        ["Avoid glare", "Tilt the badge slightly if the lamination reflects light. Keep the badge flat and steady."],
        ["Hold until confirmed", "Stay still until your name and punch type appear. The next scan may start after 10 seconds."]
      ],
      tips: ["1 \u00B7 Face the QR code toward the camera", "2 \u00B7 Keep the whole code inside the square", "3 \u00B7 Hold 15\u201325 cm away, flat and steady", "4 \u00B7 Tilt slightly if there is glare"],
      note: "Tip: only official ISUFST-DTR badge QR codes are accepted. A damaged or smudged code should be reprinted by the HRMO."
    }
  };
  function scanFrame(videoEl, kind) {
    const g = SCAN_GUIDES[kind];
    const tip = h("div", { class: "fx-tip", "aria-live": "off" }, g.tips[0]);
    const frame = h(
      "div",
      { class: `fx-scan-frame fx-${kind}` },
      videoEl,
      h("div", { class: "fx-overlay", "aria-hidden": "true" },
        h("i", { class: "fx-c fx-tl" }), h("i", { class: "fx-c fx-tr" }), h("i", { class: "fx-c fx-bl" }), h("i", { class: "fx-c fx-br" }),
        h("div", { class: "fx-target" }), h("b", { class: "fx-sweep" }), h("span", { class: "fx-tag" }, g.tag)
      ),
      h("div", { class: "fx-idle", "aria-hidden": "true" }, h("b", null, kind === "qr" ? "\u25A3" : kind === "palm" ? "\u270B\uFE0E" : "\u25EF"), g.idle),
      tip
    );
    let n = 0, misses = 0;
    const timer = setInterval(() => {
      if (!frame.isConnected) { if (++misses > 20) clearInterval(timer); return; }
      misses = 0;
      frame.classList.toggle("is-live", !!videoEl.srcObject && !videoEl.paused);
      if (++n % 5 === 0) tip.textContent = g.tips[(n / 5) % g.tips.length];
    }, 700);
    return frame;
  }
  function scanGuide(kind, openOverride) {
    const g = SCAN_GUIDES[kind];
    return h("details", { class: "fx-guide", open: openOverride ?? !document.body.classList.contains("kiosk-shell") },
      h("summary", null, g.title),
      h("ol", null, g.steps.map(([t, d]) => h("li", null, h("strong", null, t), h("span", null, d)))),
      h("p", { class: "fx-note" }, g.note)
    );
  }

  // ../ISUFST-DTR-html/public/js/enroll.js
  function enrollDialog(person, onSaved) {
    let stream = null, human = null, alive = true, capturing = false, palmStream = null, palmDetector = null, fpCtl = null;
    const video = h("video", { class: "hr-video", muted: true, playsinline: true, "aria-label": "Face enrollment camera preview" });
    const palmVideo = h("video", { class: "hr-video", muted: true, playsinline: true, "aria-label": "Palm enrollment camera preview" });
    const msg = h("div", { "aria-live": "polite" });
    const say = (text2, good = false) => fill(msg, text2 ? status(text2, good) : null);
    const consent = h("input", { type: "checkbox" });
    const cleanup = () => {
      alive = false;
      fpCtl?.abort();
      closeCamera(stream, video);
      stream = null;
      closeCamera(palmStream, palmVideo);
      palmStream = null;
      if (human && !capturing) {
        disposeFaceModel(human);
        human = null;
      }
      if (palmDetector && !capturing) {
        palmDetector.close();
        palmDetector = null;
      }
    };
    modal(`Biometric enrollment \u2014 ${personName(person)}`, (body, m) => {
      const camBtn = button("Start camera", { tone: "plain" }), capBtn = button("Capture 5 face samples", { disabled: true });
      camBtn.onclick = () => task(async () => {
        closeCamera(palmStream, palmVideo);
        palmStream = null;
        palmCapBtn.disabled = true;
        say("Starting camera and face model\u2026");
        const currentHuman = human;
        const session = await startFaceSession(video, currentHuman);
        if (!alive) {
          closeCamera(session.stream, video);
          if (session.human !== currentHuman) disposeFaceModel(session.human);
          return;
        }
        stream = session.stream;
        human = session.human;
        capBtn.disabled = false;
        say("Ready. Select \u201CCapture 5 face samples\u201D and hold steady.", true);
      }, null, camBtn);
      capBtn.onclick = () => task(async () => {
        if (!consent.checked) throw new Error("Confirm the personnel\u2019s consent first.");
        capturing = true;
        try {
          const template = await captureFaceSequence(human, video, { samples: 5, isActive: () => alive && !!stream, onProgress: (t) => say(t) });
          const photo = captureFacePhoto(video);
          await api2("personnel", { action: "enroll", body: { employeeId: person.employeeId, method: "face", template, photo, algorithm: "human-faceres-v2", consent: true } });
        } finally {
          capturing = false;
        }
        await onSaved();
        say("Face enrolled from five consistent samples. The display photo is stored in this browser database.", true);
      }, null, capBtn);
      const hand = h("select", null, [["right", "Right palm"], ["left", "Left palm"]].map(([v, l]) => h("option", { value: v }, l)));
      const palmCamBtn = button("Start camera", { tone: "plain" }), palmCapBtn = button("Capture 3 palm samples", { disabled: true });
      palmCamBtn.onclick = () => task(async () => {
        try {
          closeCamera(stream, video);
          stream = null;
          capBtn.disabled = true;
          say("Starting camera and palm model\u2026");
          const currentDetector = palmDetector;
          const session = await startPalmSession(palmVideo, currentDetector);
          if (!alive) {
            closeCamera(session.stream, palmVideo);
            if (session.detector !== currentDetector) session.detector.close();
            return;
          }
          palmStream = session.stream;
          palmDetector = session.detector;
          palmCapBtn.disabled = false;
          say("Ready. Choose the hand, then select \u201CCapture 3 palm samples\u201D and hold the open palm steady.", true);
        } catch (e) {
          say(e.message || "The palm camera could not start.");
        }
      }, null, palmCamBtn);
      palmCapBtn.onclick = () => task(async () => {
        capturing = true;
        try {
          if (!consent.checked) throw new Error("Confirm the personnel\u2019s consent first.");
          const samples = await capturePalmSequence(palmDetector, palmVideo, { samples: 3, consistency: PALM_LIMITS.enrollConsistency, isActive: () => alive && !!palmStream, onProgress: (t) => say(t) });
          await api2("personnel", { action: "enroll", body: { employeeId: person.employeeId, method: "palm", hand: hand.value, template: samples, algorithm: PALM_ALGORITHM, consent: true } });
          await onSaved();
          if (!person.enrolled.includes("palm")) person.enrolled = [...person.enrolled, "palm"];
          say(`${hand.value === "right" ? "Right" : "Left"} palm enrolled from 3 consistent samples. No palm photo is stored. Enroll the other hand the same way if wanted.`, true);
        } catch (e) {
          say(e.message || "Palm enrollment failed. Try again.");
        } finally {
          capturing = false;
        }
      }, null, palmCapBtn);
      const revoke = (method) => button(`Remove ${method}`, { tone: "danger", disabled: !person.enrolled.includes(method), onClick: () => task(async () => {
        await api2("personnel", { action: "revoke", body: { employeeId: person.employeeId, method } });
        person.enrolled = person.enrolled.filter((x) => x !== method);
        if (method === "fingerprint") person.fingers = [];
        await onSaved();
        say(`${method} enrollment removed.`, true);
      }) });
      const fingerLabel = (id) => FP_FINGERS.find(([f]) => f === id)?.[1] ?? id;
      const fingerSel = h("select", { "aria-label": "Finger to enroll" }, FP_FINGERS.map(([id, label]) => h("option", { value: id }, `${label}${person.fingers?.includes(id) ? " \u2713" : ""}`)));
      const fpCapBtn = button(`Capture ${FP_ENROLL_SAMPLES} fingerprint samples`, { onClick: () => task(async () => {
        if (!consent.checked) throw new Error("Confirm the personnel\u2019s consent first.");
        capturing = true;
        fpCtl = new AbortController();
        try {
          say("Place the finger on the scanner\u2026");
          const samples = await captureFingerprintSequence(fpScannerConfig(), { samples: FP_ENROLL_SAMPLES, isActive: () => alive, signal: fpCtl.signal, onProgress: (t) => alive && say(t) });
          await api2("personnel", { action: "enroll", body: { employeeId: person.employeeId, method: "fingerprint", finger: fingerSel.value, template: samples, algorithm: FP_ALGORITHM, consent: true } });
          await onSaved();
          person.fingers = [.../* @__PURE__ */ new Set([...person.fingers ?? [], fingerSel.value])];
          if (!person.enrolled.includes("fingerprint")) person.enrolled = [...person.enrolled, "fingerprint"];
          say(`${fingerLabel(fingerSel.value)} enrolled from ${FP_ENROLL_SAMPLES} consistent samples. Only the fingerprint template is stored, never an image. Enroll a second finger as a backup.`, true);
        } catch (e) {
          if (alive) say(e.message || "Fingerprint enrollment failed. Try again.");
        } finally {
          capturing = false;
          fpCtl = null;
        }
      }, null, fpCapBtn) });
      const fpView = h("div", { class: "hr-enroll-view hr-fp-view" }, h("div", { class: "hr-fp-panel" }, h("div", { class: "hr-fp-icon", "aria-hidden": "true" }), h("p", { class: "hr-fp-state" }, person.fingers?.length ? `Enrolled: ${person.fingers.map(fingerLabel).join(", ")}.` : "No fingerprint enrolled yet."), fpSettingsPanel({ before: () => fpCtl?.abort() })), h("div", { class: "hr-actions" }, field("Finger", fingerSel), fpCapBtn, revoke("fingerprint")));
      const faceView = h("div", { class: "hr-enroll-view", hidden: true }, scanFrame(video, "face"), h("div", { class: "hr-actions" }, camBtn, capBtn, revoke("face")));
      const palmView = h("div", { class: "hr-enroll-view", hidden: true }, scanFrame(palmVideo, "palm"), h("div", { class: "hr-actions" }, field("Hand", hand), palmCamBtn, palmCapBtn, revoke("palm")));
      const faceGuide = scanGuide("face", window.innerHeight >= 820), palmGuide = scanGuide("palm", window.innerHeight >= 820), fpGuide = scanGuide("fingerprint", window.innerHeight >= 820);
      faceGuide.hidden = true;
      palmGuide.hidden = true;
      const tabButtons = {};
      const showTab = (which) => {
        if (which !== "face") {
          closeCamera(stream, video);
          stream = null;
          capBtn.disabled = true;
        }
        if (which !== "palm") {
          closeCamera(palmStream, palmVideo);
          palmStream = null;
          palmCapBtn.disabled = true;
        }
        if (which !== "fingerprint") fpCtl?.abort();
        fpView.hidden = which !== "fingerprint";
        faceView.hidden = which !== "face";
        palmView.hidden = which !== "palm";
        fpGuide.hidden = which !== "fingerprint";
        faceGuide.hidden = which !== "face";
        palmGuide.hidden = which !== "palm";
        for (const [k, btn] of Object.entries(tabButtons)) btn.setAttribute("aria-pressed", String(k === which));
      };
      const camTabs = h("div", { class: "hr-segment", role: "group", "aria-label": "Enrollment method" }, [["fingerprint", "Fingerprint"], ["face", "Face"], ["palm", "Palm"]].map(([k, l]) => tabButtons[k] = h("button", { type: "button", "aria-pressed": String(k === "fingerprint"), onClick: () => showTab(k) }, l)));
      fill(
        body,
        h(
          "div",
          { class: "hr-enroll" },
          h(
            "div",
            { class: "hr-enroll-top" },
            h("p", { class: "hr-mini" }, "Fingerprint templates are minutiae codes, never images. Face photos and descriptors are stored in this browser database. Palm templates are line-pattern codes; no palm photo is stored."),
            h("label", { class: "hr-checkbox" }, consent, " The person has given informed consent to biometric enrollment.")
          ),
          h(
            "div",
            { class: "hr-enroll-grid" },
            h("section", { class: "hr-enroll-card hr-enroll-face" },
              camTabs,
              fpView,
              faceView,
              palmView,
              fpGuide,
              faceGuide,
              palmGuide
            )
          ),
          h("div", { class: "hr-enroll-foot" }, msg, button("Close", { tone: "plain", onClick: m.close }))
        )
      );
    }, { wide: true, full: true, onClose: cleanup });
  }

  // backup-ui.js
  function backupPanel() {
    const file = h("input", { type: "file", accept: ".json", "aria-label": "Choose backup file" });
    const backup = button("Download database backup", { tone: "green", onClick: () => task(() => download("/api/database?action=backup", "ISUFST-DTR-backup.json"), null, backup) });
    const restore = button("Restore from backup\u2026", { tone: "danger", onClick: () => {
      if (!file.files[0]) return task(async () => {
        throw new Error("Choose a backup file first.");
      });
      confirmTyped(
        "Restore database",
        "This REPLACES every personnel record, attendance log, biometric template, account and kiosk in this browser with the backup. You will be signed out.",
        "RESTORE",
        async () => {
          await restoreDatabase(file.files[0]);
          location.reload();
        },
        "Restore"
      );
    } });
    return panel(
      "Database (stored in this browser)",
      "All data lives in this browser\u2019s IndexedDB. It replaces the server\u2019s ISUFST-DTR.db, so back it up regularly and keep copies off this computer.",
      null,
      h("div", { class: "hr-data-actions" }, backup),
      h("div", { class: "hr-inline hr-backup-restore" }, field("Backup file", file), restore),
      h("p", { class: "hr-mini" }, "The backup contains accounts (hashed passwords) and biometric templates. Store it securely. Clearing the browser\u2019s site data deletes the database.")
    );
  }

  // ../ISUFST-DTR-html/public/js/data.js
  function renderData(body, ctx) {
    const act = (label, tone, fn) => {
      const b = button(label, { tone, onClick: () => task(fn, null, b) });
      return b;
    };
    fill(body, h(
      "div",
      { class: "hr-data-grid" },
      panel("Export DTR & Overtime Data", "Download database records for the selected report period.", null, h(
        "div",
        { class: "hr-data-actions" },
        act("Export Attendance Excel", "green", () => download2(`/api/export?kind=attendance&start=${S.start}&end=${S.end}&campus=${S.campus}`, "attendance.xlsx")),
        act("Download Attendance JSON", "plain", async () => save3(new Blob([JSON.stringify({ version: 1, start: S.start, end: S.end, records: S.data.logs }, null, 2)], { type: "application/json" }), "ISUFST-DTR-backup.json")),
        act("Export Personnel Excel", "plain", () => download2(`/api/export?kind=roster&campus=${S.campus}`, "personnel-roster.xlsx")),
        act("Download Attendance Template", "plain", () => download2("/api/export?kind=template-attendance", "attendance-template.xlsx")),
        act("Download Personnel Template", "plain", () => download2("/api/export?kind=template-personnel", "personnel-template.xlsx"))
      )),
      panel("Import Attendance", "Upload XLSX (template) or a JSON backup. Existing punches are never overwritten; conflicts block the import.", null, importPanel("logs", ctx)),
      isSuper() ? backupPanel() : null
    ));
  }
  function importPanel(kind, ctx) {
    const input = h("input", { type: "file", accept: kind === "logs" ? ".xlsx,.json" : ".xlsx", "aria-label": `Choose ${kind} file` });
    let importCampus = S.campus !== "all" ? S.campus : S.data.campuses[0]?.id ?? "";
    const campusSel = kind === "personnel" && S.data.campuses.length > 1 ? field("Import into campus", select(S.data.campuses.map((x) => [x.id, x.name]), importCampus, (v) => {
      importCampus = v;
    })) : null;
    const extra = () => kind === "personnel" ? importCampus ? { campus: importCampus } : {} : { campus: S.campus };
    const result = h("div"), box = h("div", { class: "hr-import-preview" });
    const path = kind === "logs" ? "hrmo" : "personnel", previewAction = kind === "logs" ? "preview-logs" : "preview", importAction = kind === "logs" ? "import-logs" : "import";
    let rows = null;
    const doImport = button("Import valid rows", { disabled: true, onClick: () => task(async () => {
      const r = await upload2(path, importAction, input.files[0], extra());
      fill(result);
      fill(box);
      rows = null;
      doImport.disabled = true;
      input.value = "";
      await ctx.reload();
      notify(`Imported ${r.added} ${kind === "logs" ? "attendance records" : "personnel"}.`);
    }, null, doImport) });
    const prev = button("Preview", { tone: "plain", onClick: () => task(async () => {
      if (!input.files[0]) throw new Error("Choose a file first.");
      const r = await upload2(path, previewAction, input.files[0], extra());
      rows = r.rows;
      const bad = rows.filter((x) => x.error).length;
      fill(
        box,
        status(`${rows.length - bad} valid row(s), ${bad} with errors.${kind === "personnel" && bad ? " Rows with errors are skipped." : " Fix errors before importing."}`, !bad),
        rows.length ? table(["Row", kind === "logs" ? "Record" : "Person", "Result"], rows.slice(0, 200).map((x) => h(
          "tr",
          null,
          h("td", null, x.row),
          h("td", null, x.source ?? (x.record ? `${x.record.employeeId} \xB7 ${x.record.date}` : "")),
          h("td", null, x.error ? h("span", { class: "hr-danger-text" }, x.error) : "OK")
        ))) : empty()
      );
      doImport.disabled = kind === "logs" ? bad > 0 : rows.length === bad;
    }, null, prev) });
    input.addEventListener("change", () => {
      doImport.disabled = true;
      fill(box);
    });
    return h("div", null, h("div", { class: "hr-inline hr-import-actions" }, campusSel, field("File", input), h("div", { class: "hr-actions" }, prev, doImport)), result, box);
  }

  // ../ISUFST-DTR-html/public/js/roster.js
  function renderRoster(body, ctx) {
    let query = "", dept = "all", showImport = false;
    const list = h("div"), importBox = h("div");
    const draw2 = () => {
      const multi = S.data.campuses.length > 1;
      const people = activePeople().filter((p) => (dept === "all" || p.department === dept) && `${personName(p)} ${p.employeeId} ${p.position}`.toLowerCase().includes(query.toLowerCase()));
      const row = (p) => h(
        "tr",
        null,
        h("td", { class: "hr-mono" }, p.employeeId),
        h("th", { scope: "row" }, personName(p)),
        multi ? h("td", null, p.homeCampusId) : null,
        h("td", null, p.department),
        h("td", null, p.position),
        h("td", null, classification(p)),
        h("td", null, h("div", { class: "hr-chip-row" }, ["fingerprint", "face", "palm"].map((m) => h("span", { class: `hr-chip ${p.enrolled.includes(m) ? "on" : ""}` }, m)))),
        h("td", null, h(
          "div",
          { class: "hr-actions" },
          button("Biometrics", { tone: "plain", onClick: () => enrollDialog(p, ctx.reload) }),
          button("Badge", { tone: "plain", onClick: () => task(() => badgeDialog(p)) }),
          button("Edit", { tone: "plain", onClick: () => personDialog(p, ctx) }),
          button("Archive", { tone: "danger", onClick: () => archive(p, ctx) })
        ))
      );
      fill(list, people.length ? table(["ID", "Name", ...multi ? ["Campus"] : [], "Dept", "Position", "Class", "Enrolled", "Actions"], people.map(row)) : empty());
    };
    const toggle = button("Import XLSX", { tone: "plain", onClick: () => {
      showImport = !showImport;
      fill(importBox, showImport ? importPanel("personnel", ctx) : null);
    } });
    fill(
      body,
      panel(
        `Personnel Roster (${activePeople().length})`,
        "Manage personnel, face and palm enrollment, and printable QR badges.",
        h("div", { class: "hr-actions" }, toggle, button("Print all badges", { tone: "plain", onClick: () => task(() => printBadges(activePeople())) }), button("Add personnel", { onClick: () => personDialog(null, ctx) })),
        h(
          "div",
          { class: "hr-filters" },
          field("Department", select([["all", "All departments"], ...S.data.departments.map((d) => [d.code, d.code])], dept, (v) => {
            dept = v;
            draw2();
          })),
          field("Search", h("input", { type: "search", placeholder: "Name, ID or position", onInput: (e) => {
            query = e.target.value;
            draw2();
          } }))
        )
      ),
      importBox,
      list
    );
    draw2();
  }
  function archive(p, ctx) {
    confirmTyped(
      "Archive personnel",
      `${personName(p)} will be removed from the active roster and stop appearing at kiosks. Attendance history is kept.`,
      "ARCHIVE",
      async () => {
        await api2("hrmo", { action: "archive-person", body: { employeeId: p.employeeId, confirm: true } });
        await ctx.reload();
        notify("Personnel archived.");
      },
      "Archive"
    );
  }
  function personDialog(person, ctx) {
    modal(person ? "Edit personnel" : "Add personnel", (body, m) => {
      const v = (k) => person?.[k] ?? "";
      const el = {
        lastName: h("input", { value: v("lastName"), required: true }),
        firstName: h("input", { value: v("firstName"), required: true }),
        middleInitial: h("input", { value: v("middleInitial"), maxlength: 4 }),
        position: h("input", { value: v("position"), required: true }),
        category: h("input", { value: v("category"), required: true, placeholder: "STAFF, FACULTY, COS, JO\u2026" }),
        email: h("input", { type: "email", value: v("email") }),
        department: h("select", null, S.data.departments.map((d) => h("option", { value: d.code, selected: d.code === person?.department }, `${d.code} \u2014 ${d.name}`))),
        homeCampusId: h("select", { disabled: S.data.campuses.length <= 1 }, S.data.campuses.map((x) => h("option", { value: x.id, selected: x.id === (person?.homeCampusId ?? (S.campus !== "all" ? S.campus : S.data.campuses[0]?.id)) }, x.name)))
      };
      const save4 = button("Save", { onClick: () => task(async () => {
        await api2("hrmo", { action: "save-person", body: { employeeId: person?.employeeId ?? "", ...Object.fromEntries(Object.entries(el).map(([k, n]) => [k, n.value])) } });
        m.close();
        await ctx.reload();
        notify("Personnel saved.");
      }, null, save4) });
      fill(body, h(
        "div",
        { class: "hr-form-grid" },
        field("Last name", el.lastName),
        field("First name", el.firstName),
        field("M.I.", el.middleInitial),
        field("Campus", el.homeCampusId),
        field("Department", el.department),
        field("Position", el.position),
        field("Classification", el.category),
        field("Email", el.email)
      ), h("div", { class: "hr-actions" }, save4, button("Cancel", { tone: "plain", onClick: m.close })));
    });
  }
  function badge(p, url) {
    return h(
      "article",
      { class: "hr-badge" },
      h("div", null, h("img", { src: __LOGO__, alt: "", width: 30, height: 30 }), h("div", null, h("small", null, "ISUFST-DTR"), h("strong", null, "EMPLOYEE ID"))),
      h("strong", null, personName(p)),
      h("p", null, `${p.position} \xB7 ${p.department}`),
      h("img", { src: url, alt: `QR code for ${p.employeeId}`, width: 120, height: 120 }),
      h("code", null, p.employeeId)
    );
  }
  async function badgeDialog(p) {
    const url = qrDataUrl(qrPayload(p.employeeId));
    modal(`ID badge \u2014 ${personName(p)}`, (body, m) => fill(body, badge(p, url), h(
      "div",
      { class: "hr-actions" },
      button("Print", { tone: "green", onClick: () => printBadges([p]) }),
      button("Download QR PNG", { tone: "plain", onClick: () => {
        const a = Object.assign(document.createElement("a"), { href: qrDataUrl(qrPayload(p.employeeId), 12), download: `${p.employeeId}-qr.png` });
        a.click();
      } }),
      button("Close", { tone: "plain", onClick: m.close })
    )));
  }
  function printSheet(sheet, bodyClass) {
    document.body.append(sheet);
    document.body.classList.add(bodyClass);
    const done = () => {
      sheet.remove();
      document.body.classList.remove(bodyClass);
    };
    window.addEventListener("afterprint", done, { once: true });
    setTimeout(() => window.print(), 150);
  }
  async function printBadges(list) {
    const items = list.map((p) => badge(p, qrDataUrl(qrPayload(p.employeeId))));
    printSheet(h("div", { class: "hr-badge-sheet" }, items), "printing-badges");
  }

  // ../ISUFST-DTR-html/public/js/admin.js
  var ROLE_LABEL = { super_admin: "Super Admin", admin: "Admin", hr_officer: "HR Officer", viewer: "Viewer" };
  function renderKioskAdmin() {
    const root3 = h("div", { class: "hr-compact" });
    const load3 = async () => {
      const { kiosks, campuses } = await api2("kiosks");
      const campusName = (id) => campuses.find((x) => x.id === id)?.name ?? id ?? "\u2014";
      fill(
        root3,
        panel("Kiosks & locations", "Pair each attendance PC once. Kiosks use enabled face or palm verification. QR badge scans require an administrator override.", h(
          "div",
          { class: "hr-actions" },
          button("Set my override PIN", { tone: "plain", onClick: pinDialog }),
          button("Add kiosk", { onClick: () => addDialog(load3, campuses) })
        )),
        kiosks.length ? table(["Name", "Campus", "Location", "Status", "Methods", "Other campuses", "Last seen", "Actions"], kiosks.map((k) => h(
          "tr",
          null,
          h("th", { scope: "row" }, k.name),
          h("td", null, campusName(k.campusId)),
          h("td", null, k.location),
          h("td", null, h("span", { class: "hr-tag" }, k.revoked ? "REVOKED" : k.paired ? "PAIRED" : "WAITING TO PAIR")),
          h("td", null, ["face", "palm"].map((m) => h("label", { class: "hr-checkbox" }, h("input", { type: "checkbox", checked: k.allowedMethods.includes(m), disabled: k.revoked, onChange: (e) => methodChange(k, m, e.target.checked, load3) }), ` ${m}`))),
          h("td", null, h("label", { class: "hr-checkbox", title: "Also recognise personnel from other campuses at this kiosk" }, h("input", { type: "checkbox", checked: k.allowOtherCampuses, disabled: k.revoked, onChange: (e) => otherCampusesChange(k, e.target.checked, load3) }), " allow")),
          h("td", null, k.lastSeenAt ? new Date(k.lastSeenAt).toLocaleString() : "\u2014"),
          h("td", null, k.revoked ? button("Delete", { tone: "danger", onClick: () => confirmTyped("Delete kiosk permanently", `${k.name} (${k.location}) will be permanently removed and cannot be restored. Attendance records already captured by this kiosk are kept.`, "DELETE", async () => {
            await api2("kiosks", { action: "delete", body: { id: k.id } });
            await load3();
          }, "Delete permanently") }) : button("Revoke", { tone: "danger", onClick: () => confirmTyped("Revoke kiosk", `${k.name} will stop working immediately.`, "REVOKE", async () => {
            await api2("kiosks", { action: "revoke", body: { id: k.id } });
            await load3();
          }, "Revoke") }))
        ))) : empty("No kiosks yet.")
      );
    };
    task(load3);
    return root3;
  }
  async function methodChange(k, m, on, reload) {
    const next = on ? [.../* @__PURE__ */ new Set([...k.allowedMethods, m])] : k.allowedMethods.filter((x) => x !== m);
    await task(async () => {
      await api2("kiosks", { action: "set-methods", body: { id: k.id, allowedMethods: next } });
      await reload();
    });
  }
  async function otherCampusesChange(k, allow, reload) {
    await task(async () => {
      await api2("kiosks", { action: "set-other-campuses", body: { id: k.id, allow } });
      await reload();
    });
  }
  function addDialog(reload, campuses = []) {
    modal("Add kiosk", (body, m) => {
      const name = h("input", { maxlength: 120, placeholder: "e.g. Main Gate PC" }), loc = h("input", { maxlength: 120, placeholder: "e.g. Administration Building lobby" });
      const out = h("div");
      const campus = h("select", null, campuses.map((x) => h("option", { value: x.id, selected: x.id === (S.campus !== "all" ? S.campus : campuses[0]?.id) }, x.name)));
      const go2 = button("Create pairing code", { onClick: () => task(async () => {
        const { code } = await api2("kiosks", { action: "create", body: { name: name.value, location: loc.value, campusId: campus.value } });
        const url = `${location.href.split("#")[0]}#kiosk`;
        fill(out, status("6-digit pairing code created. It works once and expires in 10 minutes.", true), h("p", null, "On the kiosk screen open ", h("strong", null, url), " and enter this code:"), h("input", { class: "hr-pair-code", value: code, readonly: true, inputmode: "numeric", "aria-label": "6-digit pairing code", onFocus: (e) => e.target.select() }));
        go2.disabled = true;
        await reload();
      }, null, go2) });
      fill(body, field("Campus", campus), field("Kiosk name", name), field("Location", loc), go2, out, h("div", { class: "hr-actions" }, button("Close", { tone: "plain", onClick: m.close })));
    });
  }
  function pinDialog() {
    modal("Emergency override PIN", (body, m) => {
      const pin = h("input", { type: "password", inputmode: "numeric", autocomplete: "off", maxlength: 10 });
      const go2 = button("Save PIN", { onClick: () => task(async () => {
        await api2("kiosks", { action: "set-override-pin", body: { pin: pin.value } });
        m.close();
        notify("Override PIN saved.");
      }, null, go2) });
      fill(body, h("p", null, "This 6\u201310 digit PIN is linked to your administrator account. On the kiosk, use this account's email with this PIN to authorise QR badge punches for 10 minutes (max 20 punches). Keep it private."), field("New PIN", pin), go2);
    });
  }
  function renderUsers() {
    const root3 = h("div", { class: "hr-compact" });
    const load3 = async () => {
      const [{ users, campuses, assignableRoles }, overview] = await Promise.all([api2("users"), api2("campuses")]);
      const campusName = (id) => campuses.find((x) => x.id === id)?.code ?? id;
      const accessText = (u) => u.allCampuses ? "All campuses" : u.campusIds.map(campusName).join(", ") || "\u2014";
      fill(
        root3,
        panel("Campuses", "Personnel, kiosks and accounts for each campus you manage.", null, table(["Code", "Campus", "Personnel", "Kiosks", "Accounts", isSuper() ? "Actions" : ""].filter((x) => x !== "" || isSuper()), overview.campuses.map((x) => h(
          "tr",
          null,
          h("th", { scope: "row" }, x.code),
          h("td", null, x.name),
          h("td", null, x.personnel),
          h("td", null, x.kiosks),
          h("td", null, x.accounts),
          isSuper() ? h("td", null, button("Rename", { tone: "plain", onClick: () => renameCampusDialog(x, load3) })) : null
        )))),
        panel("Accounts", isSuper() ? "Create HRMO, campus administrator and Super Admin accounts. Campus administrators can manage HR Officer and Viewer accounts for their own campus." : "Create and manage HR Officer and Viewer accounts for your campus. Passwords are never shown or stored in plain text.", button("Create account", { onClick: () => createDialog(load3, campuses, assignableRoles) })),
        table(["Email / username", "Name", "Roles", "Campus access", "Status", "Actions"], users.map((u) => h(
          "tr",
          null,
          h("th", { scope: "row" }, u.email, u.duplicateEmail ? h("span", { class: "hr-tag", title: "Several accounts share this email. Disable the extras." }, " DUPLICATE") : null),
          h("td", null, u.name),
          h("td", null, u.roles.map((r) => ROLE_LABEL[r]).join(", ")),
          h("td", null, accessText(u)),
          h("td", null, h("span", { class: "hr-tag" }, u.disabled ? "DISABLED" : "ACTIVE")),
          h("td", null, u.manageable ? h(
            "div",
            { class: "hr-actions" },
            button("Access", { tone: "plain", onClick: () => accessDialog(u, load3, campuses, assignableRoles) }),
            button("Reset password", { tone: "plain", onClick: () => resetDialog(u) }),
            u.id === S.user.id ? null : button(u.disabled ? "Enable" : "Disable", { tone: u.disabled ? "green" : "danger", onClick: () => task(async () => {
              await api2("users", { action: "set-disabled", body: { id: u.id, disabled: !u.disabled } });
              await load3();
            }) })
          ) : h("span", { class: "hr-mini" }, "View only"))
        )))
      );
    };
    task(load3);
    return root3;
  }
  var roleBoxes = (selected, allowed = Object.keys(ROLE_LABEL)) => Object.entries(ROLE_LABEL).filter(([r]) => allowed.includes(r)).map(([r, l]) => h("label", { class: "hr-checkbox" }, h("input", { type: "checkbox", value: r, checked: selected.includes(r) }), ` ${l}`));
  var campusBoxes = (campuses, selected) => campuses.map((x) => h("label", { class: "hr-checkbox" }, h("input", { type: "checkbox", value: x.id, checked: selected.includes(x.id) }), ` ${x.name}`));
  var picked = (el) => [...el.querySelectorAll("input:checked")].map((i) => i.value);
  function createDialog(reload, campuses, assignableRoles) {
    modal("Create account", (body, m) => {
      const email = h("input", { autocomplete: "off" }), name = h("input"), pw = h("input", { type: "password", autocomplete: "new-password" }), roles = h("div", null, roleBoxes(["hr_officer"], assignableRoles));
      const campusEl = h("div", null, campusBoxes(campuses, S.campus !== "all" ? [S.campus] : campuses.length === 1 ? [campuses[0].id] : []));
      const message = h("div", { "aria-live": "polite" });
      const go2 = button("Create", { onClick: async () => {
        go2.disabled = true;
        fill(message);
        try {
          await api2("users", { action: "create", body: { email: email.value, name: name.value, password: pw.value, roles: picked(roles), campusIds: picked(campusEl) } });
        } catch (e) {
          fill(message, status(e?.status === 409
            ? "An account with this email or username already exists. Enter a different one."
            : e.message || "The account could not be created."));
          go2.disabled = false;
          return;
        }
        m.close();
        await reload();
        notify("Account created.");
      } });
      fill(body, field("Email or username", email), field("Full name", name), field("Temporary password (10+ characters)", pw), h("fieldset", null, h("legend", null, "Roles"), roles), h("fieldset", null, h("legend", null, "Campus access"), campusEl, h("p", { class: "hr-mini" }, "Super Admin accounts always have access to every campus.")), message, go2);
    });
  }
  function accessDialog(u, reload, campuses, assignableRoles) {
    modal(`Access \u2014 ${u.email}`, (body, m) => {
      const roles = h("div", null, roleBoxes(u.roles, assignableRoles));
      const campusEl = h("div", null, campusBoxes(campuses, u.campusIds));
      const message = h("div", { "aria-live": "polite" });
      const go2 = button("Save access", { onClick: async () => {
        go2.disabled = true;
        fill(message);
        try {
          await api2("users", { action: "set-access", body: { id: u.id, roles: picked(roles), campusIds: picked(campusEl) } });
        } catch (e) {
          fill(message, status(e.message || "The access could not be saved."));
          go2.disabled = false;
          return;
        }
        m.close();
        await reload();
      } });
      fill(body, h("fieldset", null, h("legend", null, "Roles"), roles), h("fieldset", null, h("legend", null, "Campus access"), campusEl), message, go2);
    });
  }
  function renameCampusDialog(x, reload) {
    modal(`Rename campus \u2014 ${x.code}`, (body, m) => {
      const name = h("input", { value: x.name, maxlength: 120 });
      const go2 = button("Save", { onClick: () => task(async () => {
        await api2("campuses", { action: "rename", body: { id: x.id, name: name.value } });
        m.close();
        await reload();
      }, null, go2) });
      fill(body, h("p", { class: "hr-mini" }, "The campus code is part of every employee ID and cannot be changed."), field("Campus name", name), go2);
    });
  }
  function resetDialog(u) {
    modal(`Reset password \u2014 ${u.email}`, (body, m) => {
      const pw = h("input", { type: "password", autocomplete: "new-password" });
      const go2 = button("Reset password", { tone: "danger", onClick: () => task(async () => {
        await api2("users", { action: "reset-password", body: { id: u.id, password: pw.value } });
        m.close();
        notify("Password reset. The account was signed out everywhere.");
      }, null, go2) });
      fill(body, field("New password (10+ characters)", pw), go2);
    });
  }

  // ../ISUFST-DTR-html/public/js/station.js
  function renderStation(body, opts = {}) {
    const { remote = false, allowedMethods = ["fingerprint", "face"], override = null, onPunch } = opts;
    const offered = remote ? ["fingerprint", "face", "palm"].filter((m) => allowedMethods.includes(m)) : ["fingerprint", "face", "palm", "qr"];
    if (override && !offered.includes("qr")) offered.push("qr");
    let fpRun = false, fpAbort = null, lastPunchError = "";
    let method = offered[0] ?? "face", mode = "AUTO", stream = null, palmStream = null, palmDetector = null, qrStream = null, qrScanTimer = null, qrScanning = false, qrStarting = false, qrInvalidNoticeAt = 0, lastSuccessfulQr = null, qrClearFrames = 0, human = null, alive = true, busy = false, verificationCooldown = false, cooldownTimer = null;
    const video = h("video", { class: "hr-video", muted: true, playsinline: true, "aria-label": "Camera preview" });
    const qrVideo = h("video", { class: "hr-video", muted: true, playsinline: true, "aria-label": "Personnel badge QR camera preview" });
    const palmVideo = h("video", { class: "hr-video", muted: true, playsinline: true, "aria-label": "Palm camera preview" });
    const qrCanvas = document.createElement("canvas");
    const qrContext = qrCanvas.getContext("2d", { willReadFrequently: true });
    const feedback = h("div", { "aria-live": "polite" }), verified = h("div");
    const ui = h("div", { class: "hr-station-grid" });
    const say = (msg, good = false) => fill(feedback, msg ? status(msg, good) : null);
    const stopCamera = () => {
      closeCamera(stream, video);
      stream = null;
    };
    const stopQrCamera = () => {
      qrScanning = false;
      if (qrScanTimer) clearTimeout(qrScanTimer);
      qrScanTimer = null;
      closeCamera(qrStream, qrVideo);
      qrStream = null;
    };
    const stopPalmCamera = () => {
      closeCamera(palmStream, palmVideo);
      palmStream = null;
    };
    const cleanup = () => {
      alive = false;
      stopFp();
      if (cooldownTimer) clearTimeout(cooldownTimer);
      window.speechSynthesis?.cancel();
      stopCamera();
      stopQrCamera();
      stopPalmCamera();
      if (human && !busy) {
        disposeFaceModel(human);
        human = null;
      }
      if (palmDetector && !busy) {
        palmDetector.close();
        palmDetector = null;
      }
    };
    function announceVerifiedPerson(lastName, firstName) {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`Verification successful. ${lastName}, ${firstName}.`);
      utterance.lang = navigator.language || "en-US";
      window.speechSynthesis.speak(utterance);
    }
    async function punch2(capture, extra) {
      if (verificationCooldown) return false;
      busy = true;
      lastPunchError = "";
      try {
        const r = await api2("hrmo", { action: "punch", body: { mode, method: capture, ...extra } });
        if (!alive) return false;
        const displayName = `${r.lastName}, ${r.firstName}`;
        say(`Verification successful for ${displayName}. ${r.slot} recorded. Please wait 10 seconds before the next verification.`, true);
        fill(verified, h("div", { class: "hr-verified" }, r.photo ? h("img", { class: "hr-avatar hr-avatar-photo", src: r.photo, alt: displayName + " enrolled photo", width: 55, height: 55 }) : h("span", { class: "hr-avatar" }, (r.firstName.slice(0, 1) + r.lastName.slice(0, 1)).toUpperCase()), h("div", null, h("strong", null, displayName), h("p", null, `Verification successful \xB7 ${r.department} \xB7 ${r.slot} \xB7 ${clock(r.record[{ "AM IN": "amIn", "AM OUT": "amOut", "PM IN": "pmIn", "PM OUT": "pmOut", "OT IN": "otIn", "OT OUT": "otOut" }[r.slot]])}${r.overridden ? " \xB7 override" : ""}`))));
        announceVerifiedPerson(r.lastName, r.firstName);
        startVerificationCooldown();
        await onPunch?.();
        return true;
      } catch (e) {
        lastPunchError = e.message || "";
        if (alive) say(e.message);
        return false;
      } finally {
        busy = false;
      }
    }
    async function startCamera(btn) {
      btn.disabled = true;
      try {
        say("Starting camera and face model\u2026");
        stopCamera();
        const currentHuman = human;
        const session = await startFaceSession(video, currentHuman);
        if (!alive) {
          closeCamera(session.stream, video);
          if (session.human !== currentHuman) disposeFaceModel(session.human);
          return;
        }
        stream = session.stream;
        human = session.human;
        stream.getVideoTracks()[0]?.addEventListener("ended", () => {
          if (alive) {
            stopCamera();
            say("Camera disconnected. Reconnect and start again.");
          }
        });
        say("Ready. Select Verify Face and hold steady.", true);
        verifyBtn.disabled = verificationCooldown;
      } catch (e) {
        stopCamera();
        say(e.message || "Camera access failed.");
      } finally {
        if (alive) btn.disabled = false;
      }
    }
    async function scanQrFrame() {
      if (!alive || !qrScanning || !qrStream) return;
      try {
        if (qrVideo.readyState >= 2 && qrVideo.videoWidth && qrVideo.videoHeight) {
          const width = Math.min(qrVideo.videoWidth, 640);
          const height = Math.max(1, Math.round(qrVideo.videoHeight * width / qrVideo.videoWidth));
          if (qrCanvas.width !== width || qrCanvas.height !== height) {
            qrCanvas.width = width;
            qrCanvas.height = height;
          }
          qrContext.drawImage(qrVideo, 0, 0, width, height);
          const frame = qrContext.getImageData(0, 0, width, height);
          const decoded = window.jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "dontInvert" });
          if (decoded) {
            if (decoded.data === lastSuccessfulQr) {
              qrClearFrames = 0;
            } else {
              if (lastSuccessfulQr) {
                lastSuccessfulQr = null;
                qrClearFrames = 0;
              }
              let employeeId = null;
              try {
                employeeId = parseQrPayload(decoded.data);
              } catch {
                if (Date.now() - qrInvalidNoticeAt > 2500) {
                  qrInvalidNoticeAt = Date.now();
                  say("That QR code is not an ISUFST-DTR badge. Keep scanning for a valid badge.");
                }
              }
              if (employeeId) {
                qrScanning = false;
                const recorded = await punch2("qr", { employeeId });
                if (recorded) {
                  lastSuccessfulQr = decoded.data;
                  qrClearFrames = 0;
                } else {
                  stopQrCamera();
                }
                return;
              }
            }
          } else if (lastSuccessfulQr && ++qrClearFrames >= 12) {
            lastSuccessfulQr = null;
            qrClearFrames = 0;
          }
        }
      } catch (e) {
        stopQrCamera();
        if (alive) say(e.message || "QR scan failed. Try again.");
        return;
      }
      qrScanTimer = setTimeout(scanQrFrame, 180);
    }
    async function startQrCamera() {
      if (busy || verificationCooldown || qrScanning || qrStarting) return;
      qrStarting = true;
      qrBtn.disabled = true;
      try {
        if (typeof window.jsQR !== "function" || !qrContext) throw new Error("The QR scanner could not load. Reload the kiosk and try again.");
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("A camera and secure (HTTPS) connection are required.");
        stopQrCamera();
        say("Starting QR camera…");
        const opened = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 720, facingMode: { ideal: "environment" } }, audio: false });
        if (!alive || method !== "qr" || verificationCooldown) {
          closeCamera(opened, qrVideo);
          return;
        }
        qrStream = opened;
        qrVideo.srcObject = qrStream;
        await qrVideo.play();
        qrScanning = true;
        qrStream.getVideoTracks()[0]?.addEventListener("ended", () => {
          if (alive) {
            stopQrCamera();
            say("QR camera disconnected. Reconnect and start scanning again.");
          }
        });
        say("Ready. Hold the personnel badge QR code in front of the camera.", true);
        scanQrFrame();
      } catch (e) {
        stopQrCamera();
        if (alive) say(e.message || "QR camera could not start.");
      } finally {
        qrStarting = false;
        if (alive) qrBtn.disabled = verificationCooldown;
      }
    }
    async function startPalmCamera(btn) {
      btn.disabled = true;
      try {
        say("Starting camera and palm model\u2026");
        stopPalmCamera();
        const currentDetector = palmDetector;
        const session = await startPalmSession(palmVideo, currentDetector);
        if (!alive) {
          closeCamera(session.stream, palmVideo);
          if (session.detector !== currentDetector) session.detector.close();
          return;
        }
        palmStream = session.stream;
        palmDetector = session.detector;
        palmStream.getVideoTracks()[0]?.addEventListener("ended", () => {
          if (alive) {
            stopPalmCamera();
            say("Camera disconnected. Reconnect and start again.");
          }
        });
        say("Ready. Select Verify Palm, then hold your open palm steady.", true);
        verifyPalmBtn.disabled = verificationCooldown;
      } catch (e) {
        stopPalmCamera();
        say(e.message || "Camera access failed.");
      } finally {
        if (alive) btn.disabled = false;
      }
    }
    const startPalmBtn = button("Start camera", { tone: "plain", onClick: () => startPalmCamera(startPalmBtn) });
    const verifyPalmBtn = button("Verify Palm", { tone: "green", disabled: true, onClick: async () => {
      if (busy || verificationCooldown) return;
      busy = true;
      verifyPalmBtn.disabled = true;
      say("Checking palm\u2026");
      try {
        const probes = await capturePalmSequence(palmDetector, palmVideo, { samples: 3, consistency: PALM_LIMITS.probeConsistency, timeoutMs: 15e3, isActive: () => alive && !!palmStream, onProgress: (t) => alive && say(t) });
        busy = false;
        await punch2("palm", { probes });
      } catch (e) {
        busy = false;
        if (alive) say(e.message);
      } finally {
        if (alive) verifyPalmBtn.disabled = !palmStream || verificationCooldown;
      }
    } });
    const startBtn = button("Start camera", { tone: "plain", onClick: () => startCamera(startBtn) });
    const verifyBtn = button("Verify Face", { tone: "green", disabled: true, onClick: async () => {
      if (busy || verificationCooldown) return;
      busy = true;
      verifyBtn.disabled = true;
      say("Checking face\u2026");
      try {
        const embedding = await captureFaceSequence(human, video, { samples: 3, isActive: () => alive && !!stream, onProgress: (t) => alive && say(t) });
        busy = false;
        await punch2("face", { embedding });
      } catch (e) {
        busy = false;
        if (alive) say(e.message);
      } finally {
        if (alive) verifyBtn.disabled = !stream || verificationCooldown;
      }
    } });
    const qrBtn = button("Restart QR scan", { tone: "plain", disabled: verificationCooldown, onClick: () => {
      lastSuccessfulQr = null;
      qrClearFrames = 0;
      stopQrCamera();
      startQrCamera();
    } });
    function startVerificationCooldown() {
      verificationCooldown = true;
      stopQrCamera();
      verifyBtn.disabled = true;
      verifyPalmBtn.disabled = true;
      qrBtn.disabled = true;
      cooldownTimer = setTimeout(() => {
        cooldownTimer = null;
        verificationCooldown = false;
        if (!alive) return;
        fill(verified);
        say("");
        verifyBtn.disabled = !stream;
        verifyPalmBtn.disabled = !palmStream;
        qrBtn.disabled = false;
        if (method === "qr") startQrCamera();
      }, 10_000);
    }
    // ---- fingerprint: primary method. Scans continuously ("touch and go") while this tab is selected. ----
    const fpState = h("p", { class: "hr-fp-state", role: "status", "aria-live": "polite" }, "");
    const fpToggleBtn = button("Pause scanning", { tone: "plain", onClick: () => {
      if (fpRun) {
        stopFp();
        setFpState("Scanning paused.");
      } else initFp();
    } });
    const fpPanel = h("div", { class: "hr-fp-panel" }, h("div", { class: "hr-fp-icon", "aria-hidden": "true" }), fpState, fpSettingsPanel({ before: () => stopFp(), onSaved: () => {
      stopFp();
      if (method === "fingerprint") initFp();
    } }));
    function setFpState(text, tone = "") {
      fpState.textContent = text;
      fpState.dataset.tone = tone;
      fpPanel.classList.toggle("is-scanning", fpRun && !tone);
      fpToggleBtn.textContent = fpRun ? "Pause scanning" : "Start scanning";
    }
    function stopFp() {
      fpRun = false;
      fpAbort?.abort();
      fpAbort = null;
      fpToggleBtn.textContent = "Start scanning";
      fpPanel.classList.remove("is-scanning");
    }
    async function startFp() {
      if (fpRun) return;
      fpRun = true;
      const ctl = fpAbort = new AbortController(), cfg = fpScannerConfig();
      let misses = 0;
      setFpState("Place your finger on the scanner.");
      while (alive && fpRun && method === "fingerprint" && !ctl.signal.aborted) {
        if (verificationCooldown || busy) {
          await fpSleep(400);
          continue;
        }
        try {
          const tpl = await fpReadProbe(cfg, { signal: ctl.signal });
          if (!alive || !fpRun || method !== "fingerprint") break;
          setFpState("Checking fingerprint\u2026");
          const recorded = await punch2("fingerprint", { probes: [tpl] });
          misses = recorded ? 0 : misses + 1;
          if (!recorded) {
            setFpState(lastPunchError || "Not recognized. Lift your finger and place it again, centered and flat.");
            await fpSleep(2200);
          }
          if (alive && fpRun && !verificationCooldown) setFpState("Place your finger on the scanner.");
        } catch (e) {
          if (e.code === "cancelled" || ctl.signal.aborted) break;
          if (e.code === "timeout") continue;
          if (e.code === "quality") {
            setFpState(e.message);
            await fpSleep(1200);
            continue;
          }
          setFpState(e.message, "bad");
          fpRun = false;
          break;
        }
      }
      if (fpAbort === ctl) {
        fpAbort = null;
        fpRun = false;
      }
      if (alive) setFpState(fpState.dataset.tone === "bad" ? fpState.textContent : "Scanning paused.", fpState.dataset.tone);
    }
    async function initFp() {
      setFpState("Checking the fingerprint scanner\u2026");
      try {
        await fpScannerStatus(fpScannerConfig());
        if (!alive || method !== "fingerprint") return;
        startFp();
      } catch (e) {
        if (!alive || method !== "fingerprint") return;
        const fallback = offered.find((m2) => m2 !== "fingerprint");
        if (fallback) {
          method = fallback;
          draw2();
          say(`Fingerprint scanner not available \u2014 switched to ${{ face: "Face", palm: "Palm", qr: "QR scan" }[fallback]}. ${e.message}`);
          if (fallback === "qr") startQrCamera();
        } else setFpState(e.message, "bad");
      }
    }
    const faceFrame = scanFrame(video, "face"), qrFrame = scanFrame(qrVideo, "qr"), palmFrame = scanFrame(palmVideo, "palm");
    function draw2() {
      const panels = {
        fingerprint: [fpPanel, scanGuide("fingerprint")],
        face: [faceFrame, scanGuide("face")],
        palm: [palmFrame, scanGuide("palm")],
        qr: [h("p", { class: "hr-notice" }, remote ? "Emergency override active: the camera starts automatically. Hold the personnel badge QR code in the frame." : "The camera starts automatically. Hold the personnel badge QR code inside the square."), qrFrame, qrBtn, scanGuide("qr")]
      };
      const fpActions = h("div", { class: "hr-actions" }, fpToggleBtn);
      const faceActions = h("div", { class: "hr-actions" }, startBtn, verifyBtn);
      const palmActions = h("div", { class: "hr-actions" }, startPalmBtn, verifyPalmBtn);
      const methodSelector = h("div", { class: "hr-segment", role: "group", "aria-label": "Verification method" }, offered.map((m) => h("button", { type: "button", "aria-pressed": String(m === method), onClick: () => {
        if (m !== method) {
          if (method === "qr") {
            lastSuccessfulQr = null;
            qrClearFrames = 0;
          }
          stopFp();
          stopCamera();
          stopQrCamera();
          stopPalmCamera();
          verifyBtn.disabled = true;
          verifyPalmBtn.disabled = true;
          if (!verificationCooldown) say("");
        }
        method = m;
        draw2();
        if (m === "qr") startQrCamera();
        if (m === "fingerprint") initFp();
      } }, { fingerprint: "Fingerprint", face: "Face", palm: "Palm", qr: "QR scan" }[m])));
      const punchTypes = h("div", { class: "hr-punch-types", role: "group", "aria-label": "Punch type" }, MODES.map((m) => h("button", { type: "button", "aria-pressed": String(m.value === mode), title: m.detail, onClick: () => {
        mode = m.value;
        draw2();
      } }, m.label)));
      const modeContent = panels[method] ?? [h("p", null, "No verification method is enabled for this kiosk.")];
      const captureContent = method === "fingerprint"
        ? [punchTypes, ...modeContent, methodSelector, fpActions]
        : method === "face"
        ? [punchTypes, ...modeContent, methodSelector, faceActions]
        : method === "palm"
          ? [punchTypes, ...modeContent, methodSelector, palmActions]
          : [methodSelector, punchTypes, ...modeContent];
      fill(
        ui,
        h("div", { class: "hr-station-capture" }, ...captureContent),
        h("div", { class: "hr-station-side" }, panel("Punch Verification", null, null, verified, feedback))
      );
    }
    draw2();
    fill(body, ui);
    if (method === "fingerprint") initFp();
    return cleanup;
  }

  // ../ISUFST-DTR-html/public/js/hr.js

  // ---------------- 201 Files, Leave / LWOP issuances and DTR tracking ----------------
  var AGENCY_NAME = "ILOILO STATE UNIVERSITY OF FISHERIES SCIENCE AND TECHNOLOGY";
  var REC = { view: "leave", employeeId: null, status: "all", q: "", credits: [] };
  var TRK = { period: null, dept: "all", status: "all", q: "", selected: /* @__PURE__ */ new Set() };
  var LEAVE_LABEL = Object.fromEntries(LEAVE_TYPES.map((t) => [t.id, t.label]));
  var leaveTypeLabel = (r) => r.kind === "lwop" ? "Leave Without Pay (LWOP)" : r.leaveType === "others" ? `Others: ${r.detailText}` : LEAVE_LABEL[r.leaveType] ?? r.leaveType;
  var fmtDate = (d) => d ? (/* @__PURE__ */ new Date(`${d}T00:00:00Z`)).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" }) : "\u2014";
  var fmtStamp = (ms) => ms ? new Date(ms).toLocaleDateString("en-US", { timeZone: "Asia/Manila", year: "numeric", month: "short", day: "numeric" }) : "\u2014";
  var campusLabel = (id) => S.data.campuses.find((x) => x.id === id)?.name ?? id;
  var sigFor = (campusId) => S.data.settingsByCampus?.[campusId] ?? S.data.settings;
  var peopleMap = () => new Map(S.data.people.map((p) => [p.employeeId, p]));
  var tag = (txt, extra = "") => h("span", { class: `hr-tag ${extra}` }, txt);
  var WORKDAYS = (a, b2) => {
    let n = 0;
    for (let t = Date.parse(`${a}T00:00:00Z`), end = Date.parse(`${b2}T00:00:00Z`); t <= end; t += 864e5) {
      const d = new Date(t).getUTCDay();
      if (d !== 0 && d !== 6) n++;
    }
    return n;
  };
  function printForms(nodes) {
    printSheet(h("div", { class: "hr-dtr-print-sheet" }, nodes), "printing-dtrs");
  }
  var cb = (on, label) => h("span", { class: "hr-cb" }, on ? "\u2612" : "\u2610", " ", label);
  var ln = (v) => h("span", { class: "hr-line" }, v === void 0 || v === null || v === "" ? "\xA0" : String(v));
  function sigBlock(name, pos, caption) {
    return h("div", { class: "hr-f6-sig" }, h("strong", null, name || "\xA0"), h("span", null, pos), caption ? h("em", null, caption) : null);
  }
  function form6Document(r, person, credits) {
    const campusId = person.homeCampusId ?? r.campusId, s2 = sigFor(campusId);
    const isL = r.kind === "lwop", t = r.leaveType, key = isL ? null : creditKeyOf(t);
    const dates = r.dateFrom === r.dateTo ? fmtDate(r.dateFrom) : `${fmtDate(r.dateFrom)} to ${fmtDate(r.dateTo)}`;
    const det = (d) => r.leaveDetail === d, detTxt = (d) => det(d) ? r.detailText : "";
    const less = (k) => key === k ? r.status === "pending" ? r.days : r.daysWithPay : "";
    const tot = (k) => credits ? credits[k] : "";
    const bal = (k) => credits ? key === k ? r3(credits[k] - less(k)) : credits[k] : "";
    const decided = r.status === "approved" || r.status === "disapproved";
    return h(
      "section",
      { class: "hr-paper hr-print-document hr-f6" },
      h("div", { class: "hr-f6-top" }, h("em", null, "Civil Service Form No. 6", h("br"), "Revised 2020"), h("div", { class: "hr-f6-stamp" }, "Stamp of Date of Receipt")),
      h("div", { class: "hr-f6-head" }, h("p", null, "Republic of the Philippines"), h("strong", null, AGENCY_NAME), h("p", null, campusLabel(campusId))),
      h("h2", null, "APPLICATION FOR LEAVE"),
      h("p", { class: "hr-f6-ctrl" }, "Control No. ", h("strong", null, r.controlNo)),
      h("table", { class: "hr-f6-table" }, h(
        "tbody",
        null,
        h("tr", null, h("td", { colspan: 2 }, "1. OFFICE/DEPARTMENT", h("br"), h("strong", null, `${person.department} \u2014 ${campusLabel(campusId)}`)), h("td", { colspan: 2 }, "2. NAME (Last) (First) (Middle)", h("br"), h("strong", null, `${person.lastName}, ${person.firstName} ${person.middleInitial ? person.middleInitial + "." : ""}`))),
        h("tr", null, h("td", null, "3. DATE OF FILING", h("br"), h("strong", null, fmtDate(r.filedOn))), h("td", { colspan: 2 }, "4. POSITION", h("br"), h("strong", null, person.position)), h("td", null, "5. SALARY", h("br"), ln(""))),
        h("tr", null, h("th", { colspan: 4 }, "6. DETAILS OF APPLICATION")),
        h(
          "tr",
          null,
          h(
            "td",
            { colspan: 2, class: "hr-f6-cell" },
            h("p", null, h("strong", null, "6.A TYPE OF LEAVE TO BE AVAILED OF")),
            LEAVE_TYPES.filter((x) => x.id !== "others").map((x) => h("p", null, cb(!isL && t === x.id, x.label), x.ref ? h("small", null, ` (${x.ref})`) : null)),
            h("p", null, cb(isL || t === "others", "Others:"), " ", ln(isL ? "Leave Without Pay (LWOP)" : t === "others" ? r.detailText : ""))
          ),
          h(
            "td",
            { colspan: 2, class: "hr-f6-cell" },
            h("p", null, h("strong", null, "6.B DETAILS OF LEAVE")),
            h("p", null, h("em", null, "In case of Vacation/Special Privilege Leave:")),
            h("p", null, cb(!isL && det("within_ph"), "Within the Philippines"), " ", ln("")),
            h("p", null, cb(!isL && det("abroad"), "Abroad (Specify)"), " ", ln(detTxt("abroad"))),
            h("p", null, h("em", null, "In case of Sick Leave:")),
            h("p", null, cb(det("hospital"), "In Hospital (Specify Illness)"), " ", ln(detTxt("hospital"))),
            h("p", null, cb(det("outpatient"), "Out Patient (Specify Illness)"), " ", ln(detTxt("outpatient"))),
            h("p", null, h("em", null, "In case of Special Leave Benefits for Women:")),
            h("p", null, "(Specify Illness) ", ln(detTxt("illness"))),
            h("p", null, h("em", null, "In case of Study Leave:")),
            h("p", null, cb(det("masters"), "Completion of Master's Degree")),
            h("p", null, cb(det("bar_review"), "BAR/Board Examination Review")),
            h("p", null, h("em", null, "Other purpose:")),
            h("p", null, cb(det("monetization"), "Monetization of Leave Credits")),
            h("p", null, cb(det("terminal"), "Terminal Leave")),
            r.reason ? h("p", null, h("em", null, "Reason / remarks: "), r.reason) : null
          )
        ),
        h(
          "tr",
          null,
          h("td", { colspan: 2, class: "hr-f6-cell" }, h("p", null, h("strong", null, "6.C NUMBER OF WORKING DAYS APPLIED FOR")), h("p", null, ln(`${r.days} day${r.days === 1 ? "" : "s"}`)), h("p", null, h("strong", null, "INCLUSIVE DATES")), h("p", null, ln(dates))),
          h(
            "td",
            { colspan: 2, class: "hr-f6-cell" },
            h("p", null, h("strong", null, "6.D COMMUTATION")),
            h("p", null, cb(r.commutation !== "requested", "Not Requested")),
            h("p", null, cb(r.commutation === "requested", "Requested")),
            h("div", { class: "hr-f6-sig" }, h("strong", null, `${person.firstName} ${person.middleInitial ? person.middleInitial + ". " : ""}${person.lastName}`), h("em", null, "(Signature of Applicant)"))
          )
        ),
        h("tr", null, h("th", { colspan: 4 }, "7. DETAILS OF ACTION ON APPLICATION")),
        h(
          "tr",
          null,
          h(
            "td",
            { colspan: 2, class: "hr-f6-cell" },
            h("p", null, h("strong", null, "7.A CERTIFICATION OF LEAVE CREDITS")),
            h("p", null, "As of ", ln(credits?.asOf ? fmtDate(credits.asOf) : "")),
            h("table", { class: "hr-f6-credits" }, h("thead", null, h("tr", null, h("th"), h("th", null, "Vacation Leave"), h("th", null, "Sick Leave"))), h(
              "tbody",
              null,
              h("tr", null, h("td", null, "Total Earned"), h("td", null, tot("vacation")), h("td", null, tot("sick"))),
              h("tr", null, h("td", null, "Less this application"), h("td", null, less("vacation")), h("td", null, less("sick"))),
              h("tr", null, h("td", null, "Balance"), h("td", null, bal("vacation")), h("td", null, bal("sick")))
            )),
            sigBlock(s2.leaveHrName, s2.leaveHrPosition, "(Authorized Officer)")
          ),
          h(
            "td",
            { colspan: 2, class: "hr-f6-cell" },
            h("p", null, h("strong", null, "7.B RECOMMENDATION")),
            h("p", null, cb(r.recommendation === "approval", "For approval")),
            h("p", null, cb(r.recommendation === "disapproval", "For disapproval due to:"), " ", ln(r.recommendation === "disapproval" ? r.recommendationReason : "")),
            sigBlock(s2.leaveRecommenderName, s2.leaveRecommenderPosition, "(Authorized Officer)")
          )
        ),
        h(
          "tr",
          null,
          h(
            "td",
            { colspan: 2, class: "hr-f6-cell" },
            h("p", null, h("strong", null, "7.C APPROVED FOR:")),
            h("p", null, ln(r.status === "approved" ? r.daysWithPay : ""), " days with pay"),
            h("p", null, ln(r.status === "approved" ? r.daysWithoutPay : ""), " days without pay"),
            h("p", null, ln(r.status === "approved" ? r.approvedOthers : ""), " others (Specify)")
          ),
          h("td", { colspan: 2, class: "hr-f6-cell" }, h("p", null, h("strong", null, "7.D DISAPPROVED DUE TO:")), h("p", null, ln(r.status === "disapproved" ? r.disapprovedReason : "")))
        ),
        h("tr", null, h("td", { colspan: 4, class: "hr-f6-cell hr-f6-final" }, sigBlock(s2.leaveApproverName, s2.leaveApproverPosition, `(Authorized Official)${decided ? ` \u2014 decided ${fmtDate(r.decidedOn)}` : ""}`)))
      ))
    );
  }
  function e201Document(person, data, iss) {
    const s2 = sigFor(person.homeCampusId), have = /* @__PURE__ */ new Map();
    for (const d of data.docs) (have.get(d.type) ?? have.set(d.type, []).get(d.type)).push(d);
    const rows = E201_TYPES.flatMap(([type, label, req]) => {
      const docs = have.get(type) ?? [];
      if (!docs.length) return [h("tr", null, h("td", null, label), h("td", null, req ? "Required" : "Optional"), h("td", { class: req ? "hr-e201-missing" : "" }, req ? "MISSING" : "\u2014"), h("td", null), h("td", null), h("td", null))];
      return docs.map((d, i) => h("tr", null, h("td", null, i ? "" : label, d.title ? ` ${i ? "" : "\u2014 "}${d.title}` : ""), h("td", null, req ? "Required" : "Optional"), h("td", null, "On file"), h("td", null, d.refNo), h("td", null, fmtDate(d.docDate)), h("td", null, d.remarks)));
    });
    const cr = data.credits, leaves = data.leaves.filter((x) => x.status !== "cancelled").slice(0, 12);
    return h(
      "section",
      { class: "hr-paper hr-print-document hr-e201" },
      h("div", { class: "hr-f6-head" }, h("p", null, "Republic of the Philippines"), h("strong", null, AGENCY_NAME), h("p", null, `${campusLabel(person.homeCampusId)} \u2014 Human Resource Management Office`)),
      h("h2", null, "EMPLOYEE 201 FILE \u2014 INDIVIDUAL RECORD AND CHECKLIST"),
      h("p", { class: "hr-f6-ctrl" }, "Control No. ", h("strong", null, iss.controlNo), ` \u00B7 Issued ${fmtStamp(iss.issuedAt)}${iss.purpose ? ` \u00B7 Purpose: ${iss.purpose}` : ""}`),
      h(
        "table",
        { class: "hr-f6-table" },
        h(
          "tbody",
          null,
          h("tr", null, h("td", null, "Employee ID", h("br"), h("strong", null, person.employeeId)), h("td", { colspan: 2 }, "Name", h("br"), h("strong", null, personName(person)))),
          h("tr", null, h("td", null, "Office / Department", h("br"), h("strong", null, person.department)), h("td", null, "Position", h("br"), h("strong", null, person.position)), h("td", null, "Classification", h("br"), h("strong", null, classification(person))))
        )
      ),
      h("h3", null, `Document checklist \u2014 ${iss.snapshot?.onFile ?? data.onFile} of ${iss.snapshot?.required ?? data.required} required documents on file`),
      h("table", { class: "hr-f6-table hr-e201-table" }, h("thead", null, h("tr", null, ["Document", "Status", "On file", "Reference no.", "Date", "Remarks"].map((x) => h("th", null, x)))), h("tbody", null, rows)),
      h("h3", null, "Leave credits"),
      h("p", null, cr ? `As of ${fmtDate(cr.asOf)}: Vacation Leave ${cr.vacation} \xB7 Sick Leave ${cr.sick}` : "No leave credits recorded."),
      h("h3", null, "Leave and LWOP applications (latest 12)"),
      leaves.length ? h("table", { class: "hr-f6-table" }, h("thead", null, h("tr", null, ["Control no.", "Type", "Inclusive dates", "Days", "Status"].map((x) => h("th", null, x)))), h("tbody", null, leaves.map((x) => h("tr", null, h("td", null, x.controlNo), h("td", null, leaveTypeLabel(x)), h("td", null, `${fmtDate(x.dateFrom)} \u2013 ${fmtDate(x.dateTo)}`), h("td", null, x.days), h("td", null, x.status))))) : h("p", null, "None on record."),
      h("div", { class: "hr-signatures" }, sigBlock(s2.leaveHrName, s2.leaveHrPosition, "Prepared by"), sigBlock(s2.leaveApproverName, s2.leaveApproverPosition, "Noted by"))
    );
  }
  function renderRecords(body, ctx) {
    const root3 = h("div", { class: "hr-compact" });
    fill(body, root3);
    const draw = async () => {
      const nav = h("div", { class: "hr-chip-row no-print" }, [["leave", "Leave & LWOP"], ["e201", "E-201 Files"], ["issuances", "Issuance Register"]].map(([id, l]) => h("button", { type: "button", class: `hr-chip${REC.view === id ? " on" : ""}`, onClick: () => {
        REC.view = id;
        REC.employeeId = null;
        draw();
      } }, l)));
      let content;
      try {
        content = REC.view === "leave" ? await leaveView(draw) : REC.view === "e201" ? REC.employeeId ? await e201Detail(draw) : await e201List(draw) : await issuanceView();
      } catch (e) {
        content = status(e.message || String(e));
      }
      fill(root3, nav, content);
    };
    task(draw);
  }
  var personOptions = () => [...S.data.people].filter((p) => !p.archivedAt).sort((a, b2) => a.lastName.localeCompare(b2.lastName) || a.firstName.localeCompare(b2.firstName)).map((p) => [p.employeeId, `${personName(p)} (${p.employeeId})`]);
  async function leaveView(draw) {
    const { requests, credits } = await api2("leave", { query: { campus: S.campus, status: REC.status } });
    REC.credits = credits;
    const pm = peopleMap(), multi = S.data.campuses.length > 1;
    const tone = { pending: "", approved: "hr-tag-good", disapproved: "hr-tag-bad", cancelled: "" };
    const printIt = (r) => task(async () => {
      const { request } = await api2("leave", { action: "issue", body: { id: r.id } });
      const person = pm.get(r.employeeId);
      const cr = request.status === "pending" ? REC.credits.find((x) => x.employeeId === r.employeeId) ?? request.credits : request.credits;
      printForms([form6Document(request, person, cr)]);
    });
    return panel(
      "Leave & LWOP applications",
      "File CSC Form No. 6 applications and leave without pay (LWOP), record the decision, and print the individual issuance with a control number.",
      h(
        "div",
        { class: "hr-actions" },
        button("File leave (CSC Form 6)", { onClick: () => leaveDialog("leave", null, draw) }),
        button("File LWOP", { tone: "plain", onClick: () => leaveDialog("lwop", null, draw) }),
        select([["all", "All statuses"], ["pending", "Pending"], ["approved", "Approved"], ["disapproved", "Disapproved"], ["cancelled", "Cancelled"]], REC.status, (v) => {
          REC.status = v;
          draw();
        }, { "aria-label": "Status filter" })
      ),
      requests.length ? table(["Control No.", "Employee", "Type", "Dates & days", "Status", "Actions"], requests.map((r) => {
        const p = pm.get(r.employeeId);
        return h(
          "tr",
          null,
          h("th", { scope: "row" }, r.controlNo, h("small", { class: "hr-sub" }, `Filed ${fmtDate(r.filedOn)}`)),
          h("td", null, p ? personName(p) : r.employeeId, multi ? h("small", { class: "hr-sub" }, campusLabel(r.campusId)) : null),
          h("td", null, leaveTypeLabel(r)),
          h("td", null, r.dateFrom === r.dateTo ? fmtDate(r.dateFrom) : `${fmtDate(r.dateFrom)} \u2013 ${fmtDate(r.dateTo)}`, h("small", { class: "hr-sub" }, r.status === "approved" ? `${r.days} day(s): ${r.daysWithPay} paid / ${r.daysWithoutPay} unpaid` : `${r.days} day(s)`)),
          h("td", null, tag(r.status.toUpperCase(), tone[r.status])),
          h(
            "td",
            null,
            h(
              "div",
              { class: "hr-actions hr-actions-compact" },
              r.status !== "cancelled" && p ? button("Print", { tone: "green", onClick: () => printIt(r) }) : null,
              r.status === "pending" ? button("Decide", { tone: "plain", onClick: () => decideDialog(r, draw) }) : null,
              r.status === "pending" ? button("Edit", { tone: "plain", onClick: () => leaveDialog(r.kind, r, draw) }) : null,
              r.status === "pending" || r.status === "approved" ? button("Cancel", { tone: "danger", onClick: () => cancelLeave(r, draw) }) : null
            )
          )
        );
      })) : empty("No leave or LWOP applications yet.")
    );
  }
  function cancelLeave(r, draw) {
    modal(`Cancel ${r.controlNo}`, (body, m) => {
      const why = h("input", { maxlength: 300 });
      const go2 = button("Cancel application", { tone: "danger", onClick: () => task(async () => {
        await api2("leave", { action: "cancel", body: { id: r.id, reason: why.value } });
        m.close();
        await draw();
      }, null, go2) });
      fill(body, h("p", { class: "hr-mini" }, r.status === "approved" && r.deducted ? `The ${r.deducted.days} day(s) deducted from ${r.deducted.key} leave credits will be restored.` : "This marks the application as cancelled."), field("Reason (optional)", why), go2);
    });
  }
  function leaveDialog(kind, existing, draw) {
    modal(existing ? `Edit ${existing.controlNo}` : kind === "lwop" ? "File leave without pay (LWOP)" : "File application for leave (CSC Form 6)", (body, m) => {
      const emp = h("select", { disabled: !!existing }, personOptions().map(([v, l]) => h("option", { value: v, selected: v === (existing?.employeeId ?? REC.employeeId) }, l)));
      const typeSel = kind === "lwop" ? null : h("select", null, LEAVE_TYPES.map((x) => h("option", { value: x.id, selected: x.id === (existing?.leaveType ?? "vacation") }, x.label)));
      const detailBox = h("div"), detailSel = h("select"), detailText = h("input", { maxlength: 300, value: existing?.detailText ?? "" });
      const drawDetail = () => {
        const opts = kind === "lwop" ? [] : LEAVE_DETAIL[typeSel.value] ?? [];
        detailSel.replaceChildren(...[h("option", { value: "" }, "\u2014")].concat(opts.map((o) => h("option", { value: o, selected: o === existing?.leaveDetail }, LEAVE_DETAIL_LABEL[o]))));
        fill(detailBox, h("div", null, opts.length ? field("Details of leave", detailSel) : null, kind !== "lwop" ? field(typeSel.value === "others" ? "Specify the type of leave" : "Specify (place / illness)", detailText) : null));
      };
      typeSel?.addEventListener("change", drawDetail);
      const today = campusNow().date;
      const from = h("input", { type: "date", value: existing?.dateFrom ?? today }), to = h("input", { type: "date", value: existing?.dateTo ?? today });
      const days = h("input", { type: "number", step: "0.5", min: "0.5", value: existing?.days ?? "" });
      let touched = !!existing;
      days.addEventListener("input", () => {
        touched = true;
      });
      const autoDays = () => {
        if (!touched && validDate(from.value) && validDate(to.value) && to.value >= from.value) days.value = WORKDAYS(from.value, to.value) || "";
      };
      from.addEventListener("change", autoDays);
      to.addEventListener("change", autoDays);
      if (!existing) autoDays();
      const comm = h("select", null, h("option", { value: "not_requested", selected: existing?.commutation !== "requested" }, "Not requested"), h("option", { value: "requested", selected: existing?.commutation === "requested" }, "Requested"));
      const reason = h("input", { maxlength: 500, value: existing?.reason ?? "" });
      const filed = h("input", { type: "date", value: existing?.filedOn ?? today });
      const creditNote = h("p", { class: "hr-mini" });
      const showCredits = () => {
        const cr = REC.credits.find((x) => x.employeeId === emp.value);
        creditNote.textContent = kind === "lwop" ? "LWOP does not use leave credits." : cr ? `Leave credits as of ${fmtDate(cr.asOf)}: Vacation ${cr.vacation} \xB7 Sick ${cr.sick}` : "No leave credits recorded for this employee yet (E-201 file \u2192 Leave credits).";
      };
      emp.addEventListener("change", showCredits);
      showCredits();
      drawDetail();
      const go2 = button(existing ? "Save changes" : "File application", { onClick: () => task(async () => {
        const payload = { employeeId: emp.value, kind, leaveType: typeSel?.value, leaveDetail: detailSel.value, detailText: detailText.value, dateFrom: from.value, dateTo: to.value, days: days.value, commutation: comm.value, reason: reason.value, filedOn: filed.value };
        if (existing) await api2("leave", { action: "update", body: { ...payload, id: existing.id } });
        else {
          const { request } = await api2("leave", { action: "create", body: payload });
          notify(`Filed ${request.controlNo}.`);
        }
        m.close();
        await draw();
      }, null, go2) });
      fill(body, field("Employee", emp), typeSel ? field("Type of leave", typeSel) : null, detailBox, h("div", { class: "hr-inline" }, field("From", from), field("To", to), field("Working days", days)), h("p", { class: "hr-mini" }, "Working days are counted Monday\u2013Friday and do not account for holidays \u2014 adjust if needed (half days allowed)."), kind === "lwop" ? null : field("Commutation", comm), field(kind === "lwop" ? "Reason for LWOP (required)" : "Reason / remarks (optional)", reason), field("Date of filing", filed), creditNote, go2);
    });
  }
  function decideDialog(r, draw) {
    modal(`Decision \u2014 ${r.controlNo}`, (body, m) => {
      const key = r.kind === "lwop" ? null : creditKeyOf(r.leaveType), cr = REC.credits.find((x) => x.employeeId === r.employeeId);
      const dec = select([["approved", "Approved"], ["disapproved", "Disapproved"]], "approved", () => draw2());
      const rec = h("select", null, h("option", { value: "approval" }, "For approval"), h("option", { value: "disapproval" }, "For disapproval"));
      const recWhy = h("input", { maxlength: 300 });
      const pay = h("input", { type: "number", step: "0.5", min: "0", max: r.days, value: r.kind === "lwop" ? 0 : r.days, disabled: r.kind === "lwop" });
      const without = h("input", { type: "number", step: "0.5", min: "0", max: r.days, value: r.kind === "lwop" ? r.days : 0, disabled: r.kind === "lwop" });
      pay.addEventListener("input", () => {
        without.value = Math.max(0, r3(r.days - Number(pay.value || 0)));
      });
      const others = h("input", { maxlength: 200 }), why = h("input", { maxlength: 300 }), on = h("input", { type: "date", value: campusNow().date });
      const box = h("div");
      const draw2 = () => fill(box, h("div", null, ...dec.value === "approved" ? [h("div", { class: "hr-inline" }, field("Days with pay", pay), field("Days without pay", without)), field("Others (specify)", others)] : [field("Reason for disapproval (required)", why)]));
      draw2();
      const go2 = button("Save decision", { onClick: () => task(async () => {
        await api2("leave", { action: "decide", body: { id: r.id, decision: dec.value, recommendation: rec.value, recommendationReason: recWhy.value, daysWithPay: pay.value, daysWithoutPay: without.value, approvedOthers: others.value, disapprovedReason: why.value, decidedOn: on.value } });
        m.close();
        await draw();
      }, null, go2) });
      fill(body, h("p", { class: "hr-mini" }, `${leaveTypeLabel(r)} \xB7 ${r.days} day(s) \xB7 ${fmtDate(r.dateFrom)} \u2013 ${fmtDate(r.dateTo)}`), key ? h("p", { class: "hr-mini" }, cr ? `Available ${key} credits: ${cr[key]} (as of ${fmtDate(cr.asOf)}). Days with pay are deducted on approval.` : `No ${key} credits recorded \u2014 record them first or approve as days without pay.`) : null, field("Recommendation (7.B)", rec), field("Recommendation reason (if disapproval)", recWhy), field("Decision (7.C / 7.D)", dec), box, field("Date of decision", on), go2);
    });
  }
  async function e201List(draw) {
    const { rows } = await api2("e201", { query: { campus: S.campus } });
    const multi = S.data.campuses.length > 1;
    const q = h("input", { type: "search", value: REC.q, placeholder: "Search name or ID", "aria-label": "Search" });
    q.addEventListener("change", () => {
      REC.q = q.value;
      draw();
    });
    const shown = rows.filter((r) => `${r.lastName} ${r.firstName} ${r.employeeId}`.toLowerCase().includes(REC.q.toLowerCase()));
    return panel(
      "Employee E-201 files",
      "Track which required documents are on file for each employee and issue an individual E-201 record with a control number.",
      q,
      shown.length ? table(["Employee", "Dept", "Required on file", "Docs", "Last issued", "Actions"], shown.map((r) => h(
        "tr",
        null,
        h("th", { scope: "row" }, `${r.lastName}, ${r.firstName}`, h("small", { class: "hr-sub hr-mono" }, multi ? `${r.employeeId} \xB7 ${r.campusId}` : r.employeeId)),
        h("td", null, r.department),
        h("td", null, tag(`${r.onFile}/${r.required}`, r.missing ? "" : "hr-tag-good")),
        h("td", null, r.docCount),
        h("td", null, fmtStamp(r.lastIssuedAt)),
        h("td", null, h("div", { class: "hr-actions hr-actions-compact" }, button("Open file", { tone: "plain", onClick: () => {
          REC.employeeId = r.employeeId;
          draw();
        } })))
      ))) : empty("No personnel match.")
    );
  }
  async function e201Detail(draw) {
    const data = await api2("e201", { query: { employeeId: REC.employeeId } });
    const person = data.person, byType = /* @__PURE__ */ new Map();
    for (const d of data.docs) (byType.get(d.type) ?? byType.set(d.type, []).get(d.type)).push(d);
    const back = button("\u2190 All files", { tone: "plain", onClick: () => {
      REC.employeeId = null;
      draw();
    } });
    const issue = button("Issue E-201 record (print)", { tone: "green", onClick: () => issueE201Dialog(person, data, draw) });
    const credits = button(data.credits ? "Edit leave credits" : "Set leave credits", { tone: "plain", onClick: () => creditsDialog(person, data.credits, draw) });
    return [
      panel(`${personName(person)} \u2014 ${person.employeeId}`, `${person.department} \xB7 ${person.position} \xB7 ${campusLabel(person.homeCampusId)} \xB7 ${data.onFile}/${data.required} required documents on file`, h("div", { class: "hr-actions" }, back, credits, button("Add document", { onClick: () => docDialog(person, null, draw) }), issue), h("p", null, data.credits ? `Leave credits as of ${fmtDate(data.credits.asOf)}: Vacation ${data.credits.vacation} \xB7 Sick ${data.credits.sick}` : "No leave credits recorded.")),
      panel("Document checklist", null, null, table(["Document", "Status", "Documents", "Actions"], E201_TYPES.map(([type, label, req]) => {
        const docs = byType.get(type) ?? [];
        return h(
          "tr",
          null,
          h("th", { scope: "row" }, label, req ? null : h("small", null, " (optional)")),
          h("td", null, docs.length ? tag("ON FILE", "hr-tag-good") : req ? tag("MISSING", "hr-tag-bad") : "\u2014"),
          h("td", null, docs.length ? docs.map((d) => h("div", null, [d.title, d.refNo, d.docDate ? fmtDate(d.docDate) : "", d.remarks].filter(Boolean).join(" \xB7 ") || "(no details)", " ", button("Edit", { tone: "plain", onClick: () => docDialog(person, d, draw) }), " ", button("Remove", { tone: "danger", onClick: () => removeDoc(person, d, draw) }))) : "\u2014"),
          h("td", null, button("Add", { tone: "plain", onClick: () => docDialog(person, { type }, draw) }))
        );
      }))),
      panel("Leave & LWOP history", null, null, data.leaves.length ? table(["Control No.", "Type", "Dates", "Days", "Status"], data.leaves.map((r) => h("tr", null, h("th", { scope: "row" }, r.controlNo), h("td", null, leaveTypeLabel(r)), h("td", null, `${fmtDate(r.dateFrom)} \u2013 ${fmtDate(r.dateTo)}`), h("td", null, r.days), h("td", null, r.status)))) : empty("No leave records.")),
      panel("Issuances", null, null, data.issuances.length ? table(["Control No.", "Kind", "Issued", "By", "Purpose"], data.issuances.map((i) => h("tr", null, h("th", { scope: "row" }, i.controlNo, i.copy > 1 ? ` (copy ${i.copy})` : ""), h("td", null, i.kind === "e201" ? "E-201 file" : i.kind === "lwop" ? "LWOP" : "Leave (Form 6)"), h("td", null, fmtStamp(i.issuedAt)), h("td", null, i.issuedByName), h("td", null, i.purpose || "\u2014")))) : empty("Nothing issued yet."))
    ];
  }
  function issueE201Dialog(person, data, draw) {
    modal("Issue E-201 record", (body, m) => {
      const purpose = h("input", { maxlength: 200, placeholder: "e.g. Transfer of records, requirement for promotion" });
      const go2 = button("Issue and print", { tone: "green", onClick: () => task(async () => {
        const { issuance } = await api2("e201", { action: "issue", body: { employeeId: person.employeeId, purpose: purpose.value } });
        const fresh2 = await api2("e201", { query: { employeeId: person.employeeId } });
        m.close();
        printForms([e201Document(fresh2.person, fresh2, issuance)]);
        await draw();
      }, null, go2) });
      fill(body, h("p", { class: "hr-mini" }, `${data.onFile} of ${data.required} required documents are on file. A new control number is assigned and logged in the issuance register.`), field("Purpose (optional)", purpose), go2);
    });
  }
  function creditsDialog(person, cr, draw) {
    modal(`Leave credits \u2014 ${personName(person)}`, (body, m) => {
      const asOf = h("input", { type: "date", value: cr?.asOf ?? campusNow().date }), vac = h("input", { type: "number", step: "0.001", min: "0", value: cr?.vacation ?? 0 }), sick = h("input", { type: "number", step: "0.001", min: "0", value: cr?.sick ?? 0 });
      const go2 = button("Save credits", { onClick: () => task(async () => {
        await api2("leave", { action: "set-credits", body: { employeeId: person.employeeId, asOf: asOf.value, vacation: vac.value, sick: sick.value } });
        m.close();
        await draw();
      }, null, go2) });
      fill(body, h("p", { class: "hr-mini" }, "Enter the balance from the official leave card. Approved leave with pay is deducted automatically from these balances."), field("As of", asOf), h("div", { class: "hr-inline" }, field("Vacation leave balance", vac), field("Sick leave balance", sick)), go2);
    });
  }
  function docDialog(person, doc, draw) {
    modal(doc?.id ? "Edit document" : "Add document to E-201 file", (body, m) => {
      const type = h("select", null, E201_TYPES.map(([v, l]) => h("option", { value: v, selected: v === doc?.type }, l)));
      const title = h("input", { maxlength: 160, value: doc?.title ?? "" }), ref = h("input", { maxlength: 80, value: doc?.refNo ?? "" }), date = h("input", { type: "date", value: doc?.docDate ?? "" }), rem = h("input", { maxlength: 300, value: doc?.remarks ?? "" });
      const go2 = button(doc?.id ? "Save" : "Add", { onClick: () => task(async () => {
        await api2("e201", { action: doc?.id ? "update-doc" : "add-doc", body: { employeeId: person.employeeId, id: doc?.id, type: type.value, title: title.value, refNo: ref.value, docDate: date.value, remarks: rem.value } });
        m.close();
        await draw();
      }, null, go2) });
      fill(body, field("Document type", type), field("Title / description (required for Other)", title), field("Reference no.", ref), field("Document date", date), field("Remarks", rem), go2);
    });
  }
  function removeDoc(person, d, draw) {
    modal("Remove document", (body, m) => {
      const go2 = button("Remove", { tone: "danger", onClick: () => task(async () => {
        await api2("e201", { action: "remove-doc", body: { employeeId: person.employeeId, id: d.id } });
        m.close();
        await draw();
      }, null, go2) });
      fill(body, h("p", null, "Remove this entry from the E-201 checklist? It is kept in the audit trail."), go2);
    });
  }
  async function issuanceView() {
    const { issuances } = await api2("e201", { query: { view: "issuances", campus: S.campus } });
    const pm = peopleMap();
    return panel("Issuance register", "Every individual E-201 record, Leave (CSC Form 6) and LWOP issued, with its control number.", null, issuances.length ? table(["Control No.", "Employee", "Kind", "Issued", "Purpose"], issuances.map((i) => h(
      "tr",
      null,
      h("th", { scope: "row" }, i.controlNo, i.copy > 1 ? ` (copy ${i.copy})` : ""),
      h("td", null, pm.get(i.employeeId) ? personName(pm.get(i.employeeId)) : i.employeeId, h("small", { class: "hr-sub" }, i.campusId)),
      h("td", null, i.kind === "e201" ? "E-201 file" : i.kind === "lwop" ? "LWOP" : "Leave (Form 6)"),
      h("td", null, fmtStamp(i.issuedAt), h("small", { class: "hr-sub" }, `by ${i.issuedByName}`)),
      h("td", null, i.purpose || "\u2014")
    ))) : empty("No issuances yet."));
  }
  // ---- DTR submission tracking ----
  function defaultPeriod() {
    const d = campusNow().date, y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7));
    if (Number(d.slice(8, 10)) >= 25) return d.slice(0, 7);
    return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  }
  function renderTracking(body, ctx) {
    TRK.period ??= defaultPeriod();
    const root3 = h("div", { class: "hr-compact" });
    fill(body, root3);
    const load3 = async () => {
      const d = await api2("dtr-tracking", { query: { period: TRK.period, campus: S.campus } });
      const multi = d.campuses.length > 1, depts = [...new Set(d.rows.map((r) => r.department))].sort();
      const shown = d.rows.filter((r) => (TRK.dept === "all" || r.department === TRK.dept) && (TRK.status === "all" || (TRK.status === "overdue" ? r.overdue : TRK.status === "late" ? r.late : r.status === TRK.status)) && `${r.lastName} ${r.firstName} ${r.employeeId}`.toLowerCase().includes(TRK.q.toLowerCase()));
      const canWrite = !isViewer(), sum = d.summary;
      const pct = (n) => sum.total ? Math.round(n / sum.total * 100) : 0;
      const sel = () => [...TRK.selected].filter((id) => d.rows.some((r) => r.employeeId === id));
      const act = (action, extra = {}, ids = sel()) => task(async () => {
        if (!ids.length) throw new Error("Select at least one employee.");
        const res = await api2("dtr-tracking", { action, body: { period: TRK.period, employeeIds: ids, ...extra } });
        TRK.selected.clear();
        await load3();
        notify(`${res.changed} updated${res.skipped ? `, ${res.skipped} skipped (not applicable to their current status)` : ""}.`);
      });
      const month = h("input", { type: "month", value: TRK.period, "aria-label": "DTR month" });
      month.addEventListener("change", () => {
        if (/^\d{4}-\d{2}$/.test(month.value)) {
          TRK.period = month.value;
          TRK.selected.clear();
          task(load3);
        }
      });
      const q = h("input", { type: "search", value: TRK.q, placeholder: "Search name or ID", "aria-label": "Search" });
      q.addEventListener("change", () => {
        TRK.q = q.value;
        task(load3);
      });
      const subDate = h("input", { type: "date", value: campusNow().date, max: campusNow().date, "aria-label": "Date submitted" });
      const count = h("strong", null, `${TRK.selected.size} selected`);
      const exp = button("Export Excel", { tone: "green", disabled: !shown.length, onClick: () => task(() => exportRows(`dtr-tracking-${TRK.period}`, ["Employee ID", "Name", "Department", "Campus", "Status", "Date submitted", "Received by", "Verified", "Due date", "Late", "Overdue", "Days with logs", "Remarks / return reason"], shown.map((r) => [r.employeeId, `${r.lastName}, ${r.firstName}`, r.department, r.campusId, r.status, r.submittedOn ?? "", r.receivedByName, r.verifiedAt ? fmtStamp(r.verifiedAt) : "", r.dueDate, r.late ? "Yes" : "", r.overdue ? "Yes" : "", r.logDays, r.returnReason || r.remarks])), null, exp) });
      const tone = { pending: "", received: "", verified: "hr-tag-good", returned: "hr-tag-bad" };
      const dueEditor = () => {
        if (!d.dueDay || !isAdmin()) return null;
        const day = h("input", { type: "number", min: "1", max: "28", value: d.dueDay, "aria-label": "Due day" });
        return h("div", { class: "hr-inline no-print" }, field("Due day of the following month", day), button("Save due day", { tone: "plain", onClick: () => task(async () => {
          await api2("dtr-tracking", { action: "set-due-day", body: { campusId: d.campus, day: Number(day.value) } });
          await load3();
        }) }));
      };
      fill(
        root3,
        panel("DTR submission tracking", "Record when each employee's Daily Time Record (CSC Form 48) is received, verified or returned for correction.", h("div", { class: "hr-actions" }, field("Month", month), exp)),
        h("div", { class: "hr-chip-row no-print" }, [["all", `All ${sum.total}`], ["pending", `Pending ${sum.pending}`], ["received", `Received ${sum.received}`], ["verified", `Verified ${sum.verified}`], ["returned", `Returned ${sum.returned}`], ["late", `Late ${sum.late}`], ["overdue", `Overdue ${sum.overdue}`]].map(([id, l]) => h("button", { type: "button", class: `hr-chip${TRK.status === id ? " on" : ""}`, onClick: () => {
          TRK.status = id;
          task(load3);
        } }, l))),
        h("div", { class: "hr-bar-track", role: "img", "aria-label": `${pct(sum.verified)}% verified, ${pct(sum.received)}% received` }, h("i", { style: `width:${pct(sum.verified)}%` }), h("i", { class: "gold", style: `width:${pct(sum.received)}%` })),
        h("p", { class: "hr-mini" }, d.dueDay ? `Due on day ${d.dueDay} of the following month.` : "Due dates follow each campus's setting."),
        dueEditor(),
        h("div", { class: "hr-inline no-print" }, field("Department", select([["all", "All departments"], ...depts.map((x) => [x, x])], TRK.dept, (v) => {
          TRK.dept = v;
          task(load3);
        })), field("Search", q)),
        canWrite ? h(
          "div",
          { class: "hr-inline hr-tracking-bulk no-print" },
          count,
          button("Select shown", { tone: "plain", onClick: () => {
            shown.forEach((r) => TRK.selected.add(r.employeeId));
            task(load3);
          } }),
          button("Clear", { tone: "plain", onClick: () => {
            TRK.selected.clear();
            task(load3);
          } }),
          field("Date submitted", subDate),
          button("Mark received", { tone: "blue", onClick: () => act("receive", { submittedOn: subDate.value }) }),
          button("Verify", { tone: "green", onClick: () => act("verify") }),
          button("Return\u2026", { tone: "danger", onClick: () => returnDialog(sel().length ? sel() : [], (reason) => act("return", { reason })) })
        ) : null,
        shown.length ? table([canWrite ? "" : null, "Employee", "Dept", "Log days", "Status", "Submitted", "Notes", canWrite ? "Actions" : null].filter((x) => x !== null), shown.map((r) => h(
          "tr",
          null,
          canWrite ? h("td", null, h("input", { type: "checkbox", checked: TRK.selected.has(r.employeeId), "aria-label": `Select ${r.lastName}`, onChange: (e) => {
            e.target.checked ? TRK.selected.add(r.employeeId) : TRK.selected.delete(r.employeeId);
            count.textContent = `${TRK.selected.size} selected`;
          } })) : null,
          h("th", { scope: "row" }, `${r.lastName}, ${r.firstName}`, h("small", { class: "hr-sub hr-mono" }, multi ? `${r.employeeId} \xB7 ${r.campusId}` : r.employeeId)),
          h("td", null, r.department),
          h("td", null, r.logDays),
          h("td", null, h("div", { class: "hr-tag-row" }, tag(r.status.toUpperCase(), tone[r.status]), r.late ? tag("LATE", "hr-tag-bad") : null, r.overdue ? tag("OVERDUE", "hr-tag-bad") : null)),
          h("td", null, r.submittedOn ? fmtDate(r.submittedOn) : "\u2014", h("small", { class: "hr-sub" }, r.verifiedByName ? `Verified: ${r.verifiedByName}` : r.receivedByName ? `Received: ${r.receivedByName}` : "")),
          h("td", null, r.returnReason ? `Returned: ${r.returnReason}` : r.remarks || ""),
          canWrite ? h("td", null, h(
            "div",
            { class: "hr-actions hr-actions-compact" },
            r.status === "pending" || r.status === "returned" ? button("Receive", { tone: "plain", onClick: () => act("receive", { submittedOn: subDate.value }, [r.employeeId]) }) : null,
            r.status === "received" ? button("Verify", { tone: "plain", onClick: () => act("verify", {}, [r.employeeId]) }) : null,
            r.status === "received" || r.status === "verified" ? button("Return", { tone: "plain", onClick: () => returnDialog([r.employeeId], (reason) => act("return", { reason }, [r.employeeId])) }) : null,
            isAdmin() && r.status !== "pending" ? button("Reset", { tone: "danger", onClick: () => act("reset", {}, [r.employeeId]) }) : null
          )) : null
        ))) : empty("No employees match."),
        panel("By department", null, null, table(["Department", "Total", "Submitted", "Verified", "Outstanding"], d.byDepartment.map((x) => h("tr", null, h("th", { scope: "row" }, x.department), h("td", null, x.total), h("td", null, `${x.submitted} (${x.total ? Math.round(x.submitted / x.total * 100) : 0}%)`), h("td", null, x.verified), h("td", null, x.pending)))))
      );
    };
    task(load3);
  }
  function returnDialog(ids, onSubmit) {
    modal("Return DTR for correction", (body, m) => {
      const why = h("input", { maxlength: 300, placeholder: "e.g. Missing signature, incomplete entries" });
      const go2 = button("Return", { tone: "danger", onClick: () => {
        if (!why.value.trim()) return fail(new Error("State why the DTR is being returned."));
        m.close();
        onSubmit(why.value);
      } });
      fill(body, h("p", { class: "hr-mini" }, ids.length > 1 ? `${ids.length} employees selected.` : "The employee will show as overdue again until the corrected DTR is received."), field("Reason (required)", why), go2);
    });
  }
  var TABS = [
    ["dtr", "Individual DTR", "file"],
    ["evaluation", "Performance Evaluation", "award"],
    ["analytics", "QMS Analytics", "chart"],
    ["roster", "Personnel Roster", "users"],
    ["records", "201 Files & Leave", "award"],
    ["tracking", "DTR Tracking", "clock"],
    ["logs", "Raw Logs", "clock"],
    ["report", "Warm Bodies Summary", "print"],
    ["data", "Excel Export/Import", "sheet"],
    ["station", "Punch Station", "scan"]
  ];
  var tab = "analytics";
  var panelView = null;
  var root;
  var main;
  var clock2;
  var navEl;
  var ticker;
  var stop = null;
  const DTR_THEME_KEY = "ISUFSTDTR-color-theme-v2";
  const DTR_THEMES = [
    ["cyber", "Neon Cyber (futuristic)"],
    ["ocean", "Ocean blue"],
    ["forest", "Forest green"],
    ["violet", "Violet"],
    ["sunset", "Sunset"],
    ["rose", "Rose"],
    ["slate", "Slate"],
    ["dark", "Dark mode"]
  ];
  function setDtrTheme(theme) {
    const value = DTR_THEMES.some(([id]) => id === theme) ? theme : "cyber";
    document.documentElement.dataset.dtrTheme = value;
    try { localStorage.setItem(DTR_THEME_KEY, value); } catch {}
    return value;
  }
  function dtrFooter() {
    let savedTheme = "cyber";
    try { savedTheme = localStorage.getItem(DTR_THEME_KEY) || savedTheme; } catch {}
    const theme = setDtrTheme(savedTheme);
    const picker = h("select", { "aria-label": "Color theme" }, DTR_THEMES.map(([id, label]) => h("option", { value: id, selected: id === theme }, label)));
    picker.addEventListener("change", () => setDtrTheme(picker.value));
    const footerEl = h("footer", { class: "hr-footer no-print", "aria-label": "Developer and copyright details" },
      h("span", { class: "hr-footer-copy" }, `\u00a9 ${new Date().getFullYear()} Iloilo State University of Fisheries Science and Technology. All rights reserved.`),
      h("span", { class: "hr-footer-credit" }, "Developed by ", h("strong", null, "JOHN RAY F. PEREZ, MIT")),
      h("label", { class: "hr-theme-control" }, h("span", null, "Color theme"), picker),
      syncStatusEl,
      isViewer() ? null : h("button", { class: "hr-footer-sync-button", type: "button", onClick: showSyncSettings }, "Sync settings")
    );
    // Keep the page content clear of the frozen footer, whatever height it wraps to.
    const syncFooterHeight = () => { try { document.documentElement.style.setProperty("--fx-footer-h", footerEl.offsetHeight + "px"); } catch (e) {} };
    try { new ResizeObserver(syncFooterHeight).observe(footerEl); } catch (e) {}
    requestAnimationFrame(syncFooterHeight);
    return footerEl;
  }
  function mountHr(el) {
    root = el;
    const hash = location.hash.slice(1);
    if (TABS.some(([id]) => id === hash)) tab = hash;
    events2.addEventListener("unauthorized", () => {
      if (S.user) {
        S.user = null;
        draw();
      }
    });
    window.addEventListener("hashchange", () => {
      const t = location.hash.slice(1);
      if (TABS.some(([id]) => id === t) && t !== tab) go(t);
    });
    auth2.me().then(async (u) => {
      S.user = u;
      if (canRead()) await refresh().catch(() => {
      });
      draw();
    }).catch(() => draw());
  }
  function go(id) {
    if (isViewer() && !VIEWER_TABS.includes(id)) id = "dtr";
    tab = id;
    panelView = null;
    if (location.hash.slice(1) !== id) history.replaceState(null, "", `#${id}`);
    drawMain();
    drawNav();
  }
  function header() {
    clock2 = h("time", null, "\u2014:\u2014:\u2014");
    clearInterval(ticker);
    ticker = setInterval(() => {
      clock2.textContent = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", { timeZone: "Asia/Manila" });
    }, 1e3);
    return h("header", { class: "hr-banner" }, h(
      "div",
      { class: "hr-banner-inner" },
      h(
        "div",
        { class: "hr-brand" },
        h("img", { src: __LOGO__, alt: "ISUFST university logo", width: 56, height: 56 }),
        h("div", null, h("p", null, "Republic of the Philippines"), h("h1", null, "ILOILO STATE UNIVERSITY OF FISHERIES SCIENCE AND TECHNOLOGY"), h("span", null, "ISUFST DTR \u2022 Human Resource Management Office"))
      ),
      h("div", { class: "hr-clock" }, clock2, h("span", null, h("i", { "aria-hidden": "true" }), "Flexi-Shift: 7:00 \u2013 9:00 AM"))
    ));
  }
  function drawNav() {
    const nav = h("nav", { class: "hr-nav no-print", "aria-label": "HRMO sections" }, h(
      "div",
      null,
      TABS.filter(([id]) => !isViewer() || VIEWER_TABS.includes(id)).map(([id, label, icon]) => h(
        "button",
        { type: "button", "aria-current": tab === id && !panelView ? "page" : null, onClick: () => go(id) },
        svg(ICONS[icon]),
        label,
        id === "roster" && S.user ? ` (${activePeople().length})` : ""
      )),
      h("button", { type: "button", class: "hr-access", onClick: S.user ? signOut : () => main.querySelector("input")?.focus() }, svg(ICONS.lock, 14), S.user ? "Sign Out" : "Admin Sign In")
    ));
    navEl ? navEl.replaceWith(nav) : null;
    navEl = nav;
  }
  async function signOut() {
    stop?.();
    await auth2.logout().catch(() => {
    });
    S.user = null;
    location.hash = "";
    location.reload();
  }
  function draw() {
    applyViewerLock();
    requestAnimationFrame(syncBannerHeight);
    if (location.hash !== "#kiosk") { document.body.classList.remove("kiosk-shell", "admin-station"); }
    stop?.();
    stop = null;
    navEl = null;
    fill(root, h("a", { class: "skip-link", href: "#main-content" }, "Skip to content"), header());
    navEl = h("nav");
    root.append(navEl);
    drawNav();
    main = h("main", { id: "main-content", tabindex: "-1", class: "hr-main" });
    root.append(main);
    root.append(dtrFooter());
    drawMain();
  }
  function loginView() {
    const email = h("input", { type: "text", autocomplete: "username", required: true });
    const pw = h("input", { type: "password", autocomplete: "current-password", required: true });
    const msg = h("div", { "aria-live": "polite" });
    const submit = button("Sign in", { type: "submit", tone: "blue" });
    const form = h(
      "form",
      { onSubmit: async (e) => {
        e.preventDefault();
        submit.disabled = true;
        fill(msg);
        try {
          S.user = await auth2.login(email.value, pw.value);
          if (canRead()) await refresh();
          draw();
        } catch (err) {
          fill(msg, status(err.message));
          pw.value = "";
        } finally {
          submit.disabled = false;
        }
      } },
      field("Email or username", email),
      field("Password", pw),
      submit,
      msg,
      h("p", { class: "hr-mini" }, "Forgot your password? Ask a server administrator to reset it.")
    );
    return h(
      "div",
      { class: "hr-login" },
      panel("Admin Sign In", "Sign in with your HRMO or administrator account.", null, form),
      h("p", { class: "hr-mini" }, h("a", { href: "#kiosk" }, "Open the attendance kiosk station"))
    );
  }
  function drawMain() {
    stop?.();
    stop = null;
    const stationLayout = !!S.user && tab === "station" && !panelView && location.hash !== "#kiosk" && canHr();
    document.body.classList.toggle("kiosk-shell", stationLayout);
    document.body.classList.toggle("admin-station", stationLayout);
    fill(main);
    const date = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { timeZone: "Asia/Manila", dateStyle: "full" });
    main.append(h(
      "div",
      { class: "hr-section-label no-print" },
      h("span", null, svg(ICONS.shield, 14), S.user ? (isViewer() ? "Viewer Session \xB7 Read-only access" : "Admin Management \xB7 Authorized HRMO session") : "Admin Management"),
      h(
        "span",
        null,
        date,
        S.user && campusSwitcher(),
        S.user && isAdmin() && h("button", { type: "button", onClick: () => {
          panelView = panelView === "kiosks" ? null : "kiosks";
          drawMain();
          drawNav();
        } }, "Kiosks & locations"),
        S.user && isAdmin() && h("button", { type: "button", onClick: () => {
          panelView = panelView === "users" ? null : "users";
          drawMain();
          drawNav();
        } }, "Manage accounts"),
        S.user && !isViewer() && h("button", { type: "button", onClick: passwordDialog }, "Change password")
      )
    ));
    main.append(messages());
    if (!S.user) return void main.append(loginView());
    if (!canRead()) return void main.append(status("Your account has no HRMO access. Ask a Super Admin to assign a role."));
    if (!S.user.allCampuses && !(S.user.campusIds ?? []).length) return void main.append(status("Your account is not assigned to a campus. Ask an administrator to assign one."));
    if (isViewer()) {
      panelView = null;
      if (!VIEWER_TABS.includes(tab)) { tab = "dtr"; try { history.replaceState(null, "", "#dtr"); } catch (e) {} }
    }
    if (panelView === "kiosks") return void main.append(renderKioskAdmin());
    if (panelView === "users") return void main.append(renderUsers());
    if (tab !== "station" && tab !== "records" && tab !== "tracking") main.append(rangeBar());
    let stationClock = null;
    if (tab === "station") {
      const clockEl2 = h("time", { class: "hr-mono" });
      const tick2 = () => { clockEl2.textContent = (/* @__PURE__ */ new Date()).toLocaleString("en-US", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "medium" }); };
      tick2();
      stationClock = setInterval(tick2, 1e3);
      main.append(h("div", { class: "kiosk-toolbar" }, clockEl2, h("span", { class: "hr-tag" }, "Admin console \xB7 Fingerprint, Face, Palm and QR punching")));
    }
    const body = h("div", { id: "view", class: tab === "station" ? "kiosk-station-host" : null });
    main.append(body);
    const ctx = { body, rerender: () => drawMain(), reload: async () => {
      await refresh();
      drawMain();
      drawNav();
    } };
    if (["dtr", "evaluation", "analytics", "logs", "report"].includes(tab)) stop = renderReports(tab, body, ctx);
    else if (tab === "roster") renderRoster(body, ctx);
    else if (tab === "records") renderRecords(body, ctx);
    else if (tab === "tracking") renderTracking(body, ctx);
    else if (tab === "data") renderData(body, ctx);
    else if (tab === "station") {
      const stopStationUi = renderStation(body, { remote: false, onPunch: () => refresh().catch(() => {}) });
      stop = () => { clearInterval(stationClock); stopStationUi?.(); };
    }
  }
  function rangeBar() {
    const s = h("input", { type: "date", class: "hr-start-date", value: S.start }), e = h("input", { type: "date", value: S.end });
    const apply = button("Apply", { tone: "blue", onClick: () => task(async () => {
      if (!validDate(s.value) || !validDate(e.value) || s.value > e.value) throw new Error("Choose a valid date range.");
      S.start = s.value;
      S.end = e.value;
      await refresh();
      drawMain();
    }, null, apply) });
    return h(
      "div",
      { class: "hr-range no-print" },
      h("div", null, h("strong", null, "Report period"), h("p", null, "All reports use the selected dates.")),
      field("Start date", s),
      field("End date", e),
      apply
    );
  }
  function passwordDialog() {
    modal("Change password", (body, m) => {
      const cur = h("input", { type: "password", autocomplete: "current-password" }), n1 = h("input", { type: "password", autocomplete: "new-password" });
      const go2 = button("Save password", { onClick: () => task(async () => {
        await auth2.changePassword(cur.value, n1.value);
        m.close();
        notify("Password changed. Other sessions were signed out.");
      }, null, go2) });
      fill(body, field("Current password", cur), field("New password (10+ characters)", n1), h("div", { class: "hr-actions" }, go2, button("Cancel", { tone: "plain", onClick: m.close })));
    });
  }

  // ../ISUFST-DTR-html/public/js/kiosk.js
  function mountKiosk(root3) {
    let stopStation = null, timer = null, pairSyncHandler = null;
    const pairAttemptKey = "ISUFSTDTR-kiosk-pair-attempts";
    const readPairAttempts = () => {
      try {
        const state = JSON.parse(localStorage.getItem(pairAttemptKey) || "null");
        if (Number(state?.lockUntil) > Date.now()) return state;
        if (Number(state?.lockUntil) > 0) {
          localStorage.removeItem(pairAttemptKey);
          return { attempts: 0, lockUntil: 0 };
        }
        return { attempts: Number(state?.attempts) || 0, lockUntil: 0 };
      } catch {
        return { attempts: 0, lockUntil: 0 };
      }
    };
    const fullScreenButton = button("Full screen", { tone: "plain", onClick: async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      } catch {}
    } });
    document.addEventListener("fullscreenchange", () => {
      fullScreenButton.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
    });
    const header2 = (sub) => h("header", { class: "hr-banner" }, h("div", { class: "hr-banner-inner" }, h(
      "div",
      { class: "hr-brand" },
      h("img", { src: __LOGO__, alt: "ISUFST university logo", width: 56, height: 56 }),
      h("div", null, h("p", null, "Republic of the Philippines"), h("h1", null, "ILOILO STATE UNIVERSITY OF FISHERIES SCIENCE AND TECHNOLOGY"), h("span", null, sub))
    ), h("div", { class: "kiosk-header-actions" }, fullScreenButton)));
    const shell = (...kids) => fill(root3, h("a", { class: "skip-link", href: "#main-content" }, "Skip to content"), ...kids, dtrFooter());
    function pairing(message) {
      stopStation?.();
      stopStation = null;
      clearInterval(timer);
      if (pairSyncHandler) window.removeEventListener("dtr:sync-state", pairSyncHandler);
      syncLastSucceeded = false;
      const code = h("input", { class: "kiosk-pair-input", inputmode: "numeric", maxlength: 6, pattern: "[0-9]{6}", autocomplete: "one-time-code", spellcheck: "false", placeholder: "000000", "aria-label": "6-digit pairing code" }), msg = h("div", { "aria-live": "polite" });
      const syncNotice = h("div");
      const syncButton = button("Open LAN Sync settings", { tone: "plain", onClick: showSyncSettings });
      const go2 = button("Pair this kiosk", { disabled: true, onClick: async () => {
        if (!hasCompletedLanSync()) {
          fill(msg, status("Complete the first LAN Sync before pairing this kiosk."));
          refreshSyncNotice();
          return;
        }
        const attempts = readPairAttempts();
        if (attempts.lockUntil > Date.now()) {
          fill(msg, status(`Too many incorrect codes. Try again in ${Math.ceil((attempts.lockUntil - Date.now()) / 1000)} seconds.`));
          return;
        }
        go2.disabled = true;
        fill(msg);
        try {
          await api2("kiosks", { action: "pair", body: { code: code.value.trim() } });
          try { localStorage.removeItem(pairAttemptKey); } catch {}
          await load3();
        } catch (e) {
          if (e.message === "Invalid or expired pairing code.") {
            const nextAttempts = attempts.attempts + 1;
            const locked = nextAttempts >= 5;
            try {
              localStorage.setItem(pairAttemptKey, JSON.stringify({ attempts: locked ? 0 : nextAttempts, lockUntil: locked ? Date.now() + 60_000 : 0 }));
            } catch {}
            fill(msg, status(locked ? "Too many incorrect codes. Try again in one minute." : e.message));
          } else fill(msg, status(e.message));
        } finally {
          go2.disabled = code.value.length !== 6 || !hasCompletedLanSync();
        }
      } });
      function refreshSyncNotice() {
        const ready = hasCompletedLanSync() && syncLastSucceeded;
        const detail = syncStatusEl?.textContent || syncStatusText();
        fill(syncNotice,
          status(ready
            ? "LAN Sync is configured and the first sync is complete."
            : "Before pairing, configure LAN Sync and wait for the roster and kiosk settings to sync. Current status: " + detail, ready),
          ready ? null : syncButton);
        go2.disabled = code.value.length !== 6 || !ready;
      }
      pairSyncHandler = refreshSyncNotice;
      window.addEventListener("dtr:sync-state", pairSyncHandler);
      code.addEventListener("input", () => {
        code.value = code.value.replace(/\D/g, "").slice(0, 6);
        refreshSyncNotice();
      });
      refreshSyncNotice();
      syncNow();
      shell(header2("Attendance kiosk"), h("main", { id: "main-content", class: "hr-kiosk-wrap hr-main" }, h(
        "div",
        { class: "hr-login" },
        panel("Pair this kiosk", "An administrator creates a one-time 6-digit pairing code under Kiosks & locations. It expires in 10 minutes.", null, syncNotice, field("6-digit pairing code", code), go2, message && status(message), msg),
        h("p", { class: "hr-mini" }, h("a", { href: "#" }, "Administrator sign in"))
      )));
    }
    async function load3() {
      let info;
      try {
        info = await api2("kiosks", { action: "status" });
      } catch (e) {
        return pairing(e instanceof ApiError2 && e.status === 401 ? "" : e.message);
      }
      if (pairSyncHandler) {
        window.removeEventListener("dtr:sync-state", pairSyncHandler);
        pairSyncHandler = null;
      }
      stopStation?.();
      clearInterval(timer);
      const body = h("div", { class: "kiosk-station-host" }), msgs = messages();
      const expired = new Date(info.expiresAt) < /* @__PURE__ */ new Date();
      const clockEl = h("time", { class: "hr-mono" });
      const tick = () => {
        clockEl.textContent = (/* @__PURE__ */ new Date()).toLocaleString("en-US", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "medium" });
      };
      tick();
      const overrideBar = info.override ? h(
        "div",
        { class: "hr-notice" },
        `Emergency override active \xB7 ${info.override.remaining} punches left \xB7 until ${new Date(info.override.expiresAt).toLocaleTimeString()} `,
        button("End override", { tone: "plain", onClick: () => task(async () => {
          await api2("kiosks", { action: "override-end", body: {} });
          await load3();
        }) })
      ) : null;
      shell(header2(`${info.name} \xB7 ${info.location}`), h(
        "main",
        { id: "main-content", class: "hr-kiosk-wrap hr-main" },
        h(
          "div",
          { class: "kiosk-toolbar" },
          clockEl,
          info.override ? null : button("Emergency override", { tone: "plain", onClick: () => overrideDialog(load3) }),
          button("Admin sign in \u00B7 Enrollment", { tone: "plain", onClick: () => adminLoginDialog() })
        ),
        msgs,
        overrideBar,
        expired ? status("This kiosk\u2019s pairing expired. Ask an administrator to pair it again.") : body
      ));
      if (!expired) stopStation = renderStation(body, { remote: true, allowedMethods: info.allowedMethods, override: info.override });
      timer = setInterval(() => {
        tick();
      }, 1e3);
      const poll = setInterval(async () => {
        try {
          const s = await api2("kiosks", { action: "status" });
          if (!!s.override !== !!info.override || JSON.stringify(s.allowedMethods) !== JSON.stringify(info.allowedMethods)) {
            clearInterval(poll);
            load3();
          }
        } catch (e) {
          if (e instanceof ApiError2 && e.status === 401) {
            clearInterval(poll);
            pairing("This kiosk was revoked or expired.");
          }
        }
      }, 6e4);
      const prev = stopStation;
      stopStation = () => {
        clearInterval(poll);
        prev?.();
      };
    }
    const ADMIN_ENROLL_IDLE_MS = 5 * 60 * 1e3;
    function adminLoginDialog() {
      modal("Administrator sign in \u2014 enrollment", (body, m) => {
        const box = "width:98%;height:auto;min-height:34px;padding:10px;margin:10px 0;box-sizing:border-box";
        const email = h("input", { type: "text", autocomplete: "username", style: box });
        const pw = h("input", { type: "password", autocomplete: "current-password", style: box });
        const dlgMsgs = messages();
        const go2 = button("Sign in", { tone: "blue", onClick: () => task(async () => {
          const u = await auth2.login(email.value, pw.value);
          if (!u.roles.some((r) => ["admin", "super_admin", "hr_officer"].includes(r))) {
            await auth2.logout().catch(() => {
            });
            S.user = null;
            throw new Error("This account is not allowed to enroll personnel.");
          }
          S.user = u;
          pw.value = "";
          m.close();
          await adminEnrollView();
        }, null, go2) });
        fill(body, h("p", null, "Sign in with an administrator or HR account to enroll face and palm on this kiosk. You are signed out automatically after 5 minutes without activity."), field("Email or username", email), field("Password", pw), go2, dlgMsgs);
        pw.addEventListener("keydown", (e) => {
          if (e.key === "Enter") go2.click();
        });
      });
    }
    async function adminEnrollView() {
      stopStation?.();
      stopStation = null;
      clearInterval(timer);
      let people = [], idle = null;
      const msgs = messages();
      const listHost = h("div", null);
      const search = h("input", { type: "search", placeholder: "Search name or ID", "aria-label": "Search personnel", autocomplete: "off" });
      const bump = () => {
        clearTimeout(idle);
        idle = setTimeout(() => {
          if (document.querySelector(".hr-modal-overlay")) return bump();
          leave();
        }, ADMIN_ENROLL_IDLE_MS);
      };
      const events = ["pointerdown", "keydown"];
      async function leave() {
        clearTimeout(idle);
        events.forEach((ev) => document.removeEventListener(ev, bump, true));
        try {
          await auth2.logout();
        } catch {
        }
        S.user = null;
        await load3();
      }
      events.forEach((ev) => document.addEventListener(ev, bump, true));
      const render = () => {
        const q = search.value.trim().toLowerCase();
        const rows = people.filter((x) => !x.archivedAt && (!q || `${personName(x)} ${x.employeeId}`.toLowerCase().includes(q))).slice(0, 100).map((x) => h(
          "tr",
          null,
          h("td", null, personName(x)),
          h("td", { class: "hr-mono" }, x.employeeId),
          h("td", null, h("div", { class: "hr-chip-row" }, ["fingerprint", "face", "palm"].map((mth) => h("span", { class: `hr-chip ${x.enrolled?.includes(mth) ? "on" : ""}` }, mth)))),
          h("td", null, button("Enroll / manage", { tone: "blue", onClick: () => enrollDialog(x, reloadPeople) }))
        ));
        fill(listHost, rows.length ? table(["Name", "ID", "Enrolled", "Action"], rows) : empty("No matching personnel."));
      };
      async function reloadPeople() {
        const d = await api2("hrmo", { query: { start: today, end: today } });
        people = d.people;
        render();
      }
      search.addEventListener("input", render);
      shell(header2("Administrator enrollment mode"), h(
        "main",
        { id: "main-content", class: "hr-kiosk-wrap hr-main" },
        h("div", { class: "kiosk-toolbar" }, h("span", { class: "hr-tag" }, `Signed in: ${S.user?.name || S.user?.email}`), button("Sign out \u00B7 Back to kiosk", { tone: "plain", onClick: () => leave() })),
        msgs,
        panel("Enroll personnel on this kiosk", "Choose a person, then enroll face or palm.", null, field("Search", search), listHost)
      ));
      await task(reloadPeople);
      bump();
    }
    auth2.logout().catch(() => {
    });
    S.user = null;
    load3();
  }
  function overrideDialog(reload) {
    modal("Emergency override", (body, m) => {
      const email = h("input", { type: "text", autocomplete: "off", style: "width:98%;height:auto;min-height:34px;padding:10px;margin:10px 0;box-sizing:border-box" }), pin = h("input", { type: "password", inputmode: "numeric", autocomplete: "off", maxlength: 10, style: "width:98%;height:auto;min-height:34px;padding:10px;margin:10px 0;box-sizing:border-box" }), reason = h("input", { maxlength: 200, placeholder: "e.g. Camera unavailable", style: "width:98%;height:auto;min-height:34px;padding:10px;margin:10px 0;box-sizing:border-box" });
      const go2 = button("Start 10-minute override", { style: "margin-top:5px", onClick: () => task(async () => {
        await api2("kiosks", { action: "override-start", body: { email: email.value, pin: pin.value, reason: reason.value } });
        m.close();
        await reload();
      }, null, go2) });
      fill(body, h("p", null, "Enter the email and PIN for the same administrator account that saved the override PIN. QR badge punches are authorised for 10 minutes or 20 punches, and are audited."), field("Administrator email", email), field("Override PIN", pin), field("Reason", reason), go2);
    });
  }

  // setup.js
  function mountSetup(root3, done) {
    const email = h("input", { type: "text", autocomplete: "username", required: true }), name = h("input", { autocomplete: "name" });
    const pw = h("input", { type: "password", autocomplete: "new-password", required: true }), pw2 = h("input", { type: "password", autocomplete: "new-password", required: true });
    const msg = h("div", { "aria-live": "polite" }), submit = button("Create administrator", { type: "submit" });
    const form = h("form", { onSubmit: async (e) => {
      e.preventDefault();
      fill(msg);
      if (pw.value !== pw2.value) return fill(msg, status("Passwords do not match."));
      submit.disabled = true;
      try {
        await auth.setup(email.value, name.value, pw.value);
        done();
      } catch (err) {
        fill(msg, status(err.message));
        submit.disabled = false;
      }
    } }, field("Email or username", email), field("Full name", name), field("Password (10+ characters)", pw), field("Confirm password", pw2), submit, msg);
    fill(
      root3,
      h("header", { class: "hr-banner" }, h("div", { class: "hr-banner-inner" }, h(
        "div",
        { class: "hr-brand" },
        h("img", { src: __LOGO__, alt: "ISUFST university logo", width: 56, height: 56 }),
        h("div", null, h("p", null, "Republic of the Philippines"), h("h1", null, "ILOILO STATE UNIVERSITY OF FISHERIES SCIENCE AND TECHNOLOGY"), h("span", null, "ISUFST-DTR first-time setup"))
      ))),
      h("main", { class: "hr-main" }, h("div", { class: "hr-login" }, panel("Create the Super Admin account", "No accounts exist yet. This account manages kiosks, roles and the database. Data is stored in this browser.", null, form))),
      dtrFooter()
    );
  }


  globalThis.__U={S,route,renderUsers,renderKioskAdmin,renderRoster,personDialog,createDialog,accessDialog,addDialog,campusSwitcher,refresh,api2,auth2,signatoryEditor,csc48,importPanel,renderData,setTok,getTok,renderRecords,renderTracking,leaveDialog,decideDialog,creditsDialog,docDialog,issueE201Dialog,returnDialog,form6Document,e201Document,printForms,campusNow,LEAVE_TYPES,E201_TYPES,REC,TRK,leaveView,e201List,e201Detail,issuanceView,DBget:()=>DB,setPrint:(f)=>{printSheet=f}};
})();
