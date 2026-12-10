# ISUFST-DTR LAN Deployment Guide

This guide deploys the attendance page on one Windows server and connects multiple kiosk browsers over the local network. The app is a single HTML file; the small companion .NET server provides HTTPS and the shared sync endpoint required by multiple kiosks.

## Deployment at a glance

- Server page: <https://192.168.1.14:8443/>
- Kiosk page: <https://192.168.1.14:8443/#kiosk>
- Health check: <https://192.168.1.14:8443/healthz>
- HTTPS certificate to copy to kiosks: [`cert/ISUFST-DTR-server.cer`](./cert/ISUFST-DTR-server.cer)
- Shared eight-digit sync key on the server: [`data/sync.key`](./data/sync.key)
- Central sync database: `D:\DTR\data\server-snapshot.json`

Fingerprint enrollment and verification are available again and are the default primary kiosk method (see
[`FINGERPRINT.md`](./FINGERPRINT.md)). Kiosks fall back to Face automatically when no scanner is reachable. Fingerprint
records from the earlier, retired design are still removed from browser databases on load and from the server snapshot on
the next server start; records in the current `fp-minutiae-v1` format are kept. Face remains available; palm is optional.

### Current deployment status (2026-11-20)

The server is listening on `192.168.1.14:8443`. Reserve that address in DHCP so it remains stable. At the time this guide was written, `/healthz` reported revision `0`, so the initial browser database had not synced yet. This Windows account is not an administrator and no inbound firewall rule has been added; follow Step 3 before connecting other computers. Update this note after LAN access and the first sync are confirmed.

## 1. Prepare the Windows server

1. Keep these files together in `D:\DTR`:
   - [`ISUFST-DTR.html`](./ISUFST-DTR.html)
   - [`Program.cs`](./Program.cs)
   - [`DTR.LanServer.csproj`](./DTR.LanServer.csproj)
   - [`Start-LAN.ps1`](./Start-LAN.ps1)
2. Install the .NET 10 SDK. Confirm it is available in PowerShell:

   ```powershell
   dotnet --list-sdks
   ```

   The output should include a `10.x` SDK.
3. Assign the server a stable LAN IP or DNS name. The current certificate and server address are set up for `192.168.1.14`; use that address unless you plan to reissue the certificate for a different name or IP.

## 2. Start the HTTPS server

Open PowerShell on the server using the Windows account that will run the server and own its certificate files:

```powershell
Set-Location D:\DTR
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Start-LAN.ps1 -DnsName 192.168.1.14 -Port 8443
```

The `-ExecutionPolicy Bypass` option applies to this PowerShell process only, so the script can run on systems where the default policy blocks local scripts. If Group Policy enforces a stricter policy, ask the administrator to approve or sign the script. On first run, it creates a self-signed TLS certificate and a random eight-digit numeric sync key, then imports the certificate into that account's trusted root store. It prints the sync key at startup; the same value is stored in `D:\DTR\data\sync.key`. Enter it only in trusted browsers on the LAN. Existing installations with a different key format automatically receive a new key, which must be saved in Sync settings on every browser. For security, the server pauses sync requests from an IP for five minutes after ten invalid keys in one minute.

The script runs the server in the foreground. Leave that PowerShell window open while kiosks are in use; press **Ctrl+C** there to stop it. Run the same command after a server reboot. Do not start a second copy while one is already using port `8443`.

Check the server from PowerShell on the host:

```powershell
Invoke-RestMethod https://192.168.1.14:8443/healthz
```

Expected output resembles `ok: True` and `revision: 0` before the first sync. Open <https://192.168.1.14:8443/> in a browser to reach the admin page.

## 3. Allow kiosk traffic through Windows Firewall

The server listens on all network interfaces. If clients cannot connect, open **PowerShell as Administrator** on the server and add an inbound rule limited to the local subnet:

```powershell
New-NetFirewallRule `
  -DisplayName "ISUFST-DTR HTTPS" `
  -Direction Inbound `
  -Action Allow `
  -Protocol TCP `
  -LocalPort 8443 `
  -RemoteAddress LocalSubnet
```

Check reachability from each kiosk:

```powershell
Test-NetConnection 192.168.1.14 -Port 8443
```

`TcpTestSucceeded` should be `True`. The current host uses the Public Wi-Fi profile, so the firewall rule is a required setup step unless an existing organization firewall rule already permits this connection.

## 4. Trust the HTTPS certificate on every kiosk

Camera access on a LAN address requires HTTPS with a trusted certificate. Copy `cert\ISUFST-DTR-server.cer` to each kiosk using an approved local method. Then, while signed in as the kiosk's Windows user, run:

```powershell
Import-Certificate `
  -FilePath .\ISUFST-DTR-server.cer `
  -CertStoreLocation Cert:\CurrentUser\Root
```

Close and reopen Chrome or Edge after importing the certificate. Use the same server name or IP that appears in the certificate. The current deployment uses `192.168.1.14`; a different URL can produce a certificate warning and block camera access.

## 5. Initialize or migrate the admin database

### New installation

1. Open <https://192.168.1.14:8443/> on the admin computer.
2. On first use, create the Super Admin account. Use a unique password with at least 10 characters.
3. Use **Sync settings** at the lower-right of the page. Enter the value from `D:\DTR\data\sync.key` and choose **Save key and sync**.
4. Wait for the sync status to show a successful sync. Check `/healthz` again; the revision should advance from `0` after data is uploaded.
5. Import the personnel roster and enroll faces from the admin page as needed. The kiosk offers voice guidance for verification; tap **Hear instructions** to replay it.

An account can be signed in on several browsers or devices at the same time. A Super Admin password reset revokes all of that account's active sessions; sessions also expire after 12 hours.

### Move an existing browser database to the LAN server

Browser IndexedDB is isolated by browser origin. Data stored under `file://` or another URL does not appear automatically at the LAN HTTPS address.

1. At the old origin, sign in as a Super Admin and open **Data > Database**.
2. Select **Download database backup**. Store the downloaded JSON file securely; it contains account password hashes, attendance data, face descriptors, and enrollment photos.
3. Open the LAN admin URL. If it is a new browser database, create the initial Super Admin account so the backup screen is accessible.
4. Open **Data > Database**, select the backup file, and choose **Restore from backup**. Confirm the replacement. Restore replaces the current browser database and signs you out.
5. Sign in with an account from the restored backup. Open **Sync settings**, enter the eight-digit key printed by the server, and select **Save key and sync**.
6. Wait for a successful sync before setting up kiosks. Confirm that `/healthz` shows a revision greater than `0`.

## 6. Set up each kiosk

Repeat these steps on every kiosk computer:

1. Import and trust the public certificate as described in Step 4.
2. To run the kiosk automatically in full-screen mode, copy [`Start-Kiosk.cmd`](./Start-Kiosk.cmd) to each kiosk, edit its `KIOSK_URL` if the server address differs, and double-click it. It launches Microsoft Edge in full-screen kiosk mode with a dedicated persistent profile, so kiosk IndexedDB data remains available after Edge closes or the network drops. To open the page without kiosk mode, use <https://192.168.1.14:8443/#kiosk> in Edge. Do not use InPrivate mode.
3. Before pairing, select **Sync settings**, enter the eight-digit key printed by the server, and save it. Wait for the roster and kiosk configuration to sync. The kiosk pairing screen displays the sync status and keeps pairing disabled until a fresh sync succeeds.
4. On the admin page, open **Kiosks & locations** and select **Add kiosk**. Configure its name, location, and allowed methods; **face** is enabled by default. **Palm** is optional and off by default; tick it only after reading `PALM.md`. Text-based personnel ID verification is disabled; QR badge punches require an administrator override.
5. Enter the one-time 6-digit pairing code on the kiosk. The code expires after 10 minutes; create a new one if it expires.
6. Allow camera access when prompted. Enroll each person from the admin roster. Enrollment stores the face descriptor and a 320 x 320 JPEG display photo in the browser's IndexedDB. A successful face-verified punch displays the enrolled photo.
7. Check the kiosk's sync status and complete a sample punch while connected before putting it into service.

To start full-screen automatically after a kiosk user signs in to Windows, create a shortcut to `Start-Kiosk.cmd` and place it in that user's Startup folder. Open the folder with **Win+R**, enter `shell:startup`, and press **Enter**. The launcher uses Microsoft's Edge kiosk flags; a normal browser page cannot request full-screen automatically without a user action.

## 7. Offline operation and syncing

- Each browser saves app changes to its local IndexedDB before attempting a network sync. A network outage therefore does not immediately discard attendance punches.
- The client syncs after changes, when the network comes back, and periodically while online. It sends changed records to the central server rather than uploading the entire database on every poll.
- The server stores the merged database at `D:\DTR\data\server-snapshot.json`. Its `/healthz` revision increases as updates arrive.
- After connectivity returns, leave the kiosk browser open until **Sync settings** shows a recent successful sync.
- If two disconnected kiosks record the same employee's same punch slot, the app cannot prevent the duplicate while offline. Punch events are retained; review them after sync.
- Do not clear browser site data or use temporary/private profiles on kiosks. That removes the kiosk's local IndexedDB database.

## 8. Backups and maintenance

- Active account sign-in hashes are stored in `D:\DTR\data\server-snapshot.active-user-sessions.json`. The server creates this file; deleting it signs out users on their next request.
- Keep a separate, access-controlled backup of `D:\DTR\data\server-snapshot.json`, `D:\DTR\data\sync.key`, and the certificate files in `D:\DTR\cert`.
- Protect database backups as biometric and attendance records. Limit access to authorized administrators and kiosks.
- `data\pfx-password.dpapi` is protected for the Windows account that created it. Run the server under that same account after a restart; moving the protected password file to a different Windows account will not make it usable there.
- The server is currently started interactively, not installed as a Windows service. Start it again after reboot and keep its PowerShell process running.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Kiosk times out connecting | Confirm the server process is running, the kiosk uses `192.168.1.14:8443`, and the firewall permits TCP 8443 from the local subnet. Run `Test-NetConnection`. |
| Browser shows a certificate warning or camera is unavailable | Import `ISUFST-DTR-server.cer` into the kiosk user's `Cert:\CurrentUser\Root`, reopen the browser, and use the exact IP/name covered by the certificate. |
| Sync says it is not configured | Enter the exact value from `D:\DTR\data\sync.key` in **Sync settings** on that browser. Check `/healthz` and verify that the revision advances. |
| Existing records are missing | Open the old origin and export its database backup, then restore it at the LAN origin. IndexedDB is not shared between origins. |
| Camera permission is denied | Use the HTTPS kiosk URL in a current Chrome or Edge browser, trust the certificate, and allow camera access for the site. |
| PowerShell says running scripts is disabled | In that PowerShell window, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force`, then rerun `.\Start-LAN.ps1 -DnsName 192.168.1.14 -Port 8443`. This applies only to that PowerShell process. If Group Policy enforces the setting, ask the administrator to approve or sign the script. |
| Edge does not launch in full-screen kiosk mode | Confirm Microsoft Edge is installed and the kiosk shortcut points to `Start-Kiosk.cmd`. Edit `KIOSK_URL` in the launcher to match the HTTPS host and port in the trusted certificate. |
| Port 8443 is already in use | Stop the existing server with **Ctrl+C** in its PowerShell window before starting it again. |

## Palm verification

Palm is an optional camera-based method (palm-line pattern, no palm photo stored). It is less accurate than face, has no liveness detection, and its thresholds must be confirmed with the acceptance test in `PALM.md` before use. Like the face library, it needs internet access once per kiosk browser to download the hand-tracking library, then works from the browser cache.

## Face verification and privacy

The page uses the embedded Human model, five consistent enrollment samples, three verification samples, and face detection and pose checks with a conservative descriptor threshold. It does **not** perform active liveness detection; a printed photo or video replay may spoof verification. Do not describe this deployment as liveness-secured. Obtain consent for biometric enrollment and restrict access to photos, face descriptors, backups, and attendance records.
