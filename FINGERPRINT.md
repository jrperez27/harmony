# Fingerprint enrollment and verification (default primary kiosk method)

**Reversal notice.** The previous README said fingerprint support was *retired* and the page and server deleted any
fingerprint data. This release deliberately brings fingerprint back, with a new design. The old purge now only removes
records from the retired design (anything whose `algorithm` is not `fp-minutiae-v1`). The earlier palm/face behaviour is unchanged.

## How it works
```
 finger -> USB scanner -> scanner vendor's local service on the kiosk PC -> this page (browser)
                                    (ANSI-378 / ISO 19794-2 template)        |-- matches against enrolled templates
                                                                             '-- records the punch (method = FINGERPRINT)
```
Browsers cannot read USB fingerprint readers, so each enrollment/kiosk PC needs the scanner vendor's local service (or a
small bridge) running. The page asks it for a standard minutiae template; matching is done inside this page.

**Kiosk.** Fingerprint is listed first and selected by default. It scans continuously ("touch and go"): place a finger, it
is identified against the kiosk campus's enrolled people and punched in the selected mode (Auto, AM IN, ...). If the
scanner cannot be reached when the kiosk opens, it switches to the next allowed method (Face) and says why. Admins control
the allowed methods per kiosk (Kiosks & locations -> Methods). New kiosks get Fingerprint + Face. **Existing kiosks were
given Fingerprint once** on first load of this version (a marker `fpDefaultApplied` is stored); if you later untick it for a
kiosk, it stays off.

**Enrollment** (Personnel Roster -> Biometrics -> Fingerprint tab, the default tab). Consent box, choose a finger (10
available), *Capture 3 fingerprint samples* (each is a fresh placement; the three must agree with each other). Enroll a
second finger as a backup. Only minutiae templates are stored, never fingerprint images. A finger already enrolled for
another person is refused. *Remove fingerprint* deletes all of that person's fingerprint templates.

## Scanner setup (per computer: Punch Station or enrollment dialog -> *Scanner settings*)
| Driver | Use for | Default address |
| --- | --- | --- |
| SecuGen WebAPI (SgiBioSrv) | SecuGen readers (e.g. Hamster Pro 20) | `https://localhost:8000` (enter your license string if required) |
| Generic HTTP bridge | any other reader, via a small bridge you or the vendor writes | `http://localhost:8787` |

Use *Test scanner* to confirm the template format and minutiae count. Output **must be ANSI INCITS 378-2004 or ISO/IEC
19794-2:2005** (not a vendor-proprietary format, not ISO 2011 compact). The first request from a kiosk to the local service
may trigger the browser's "local network access" permission prompt: allow it. If the service uses HTTPS, its certificate
must be trusted by that browser.

**Generic bridge contract**
```
GET  {url}/status   -> {"ready": true, "device": "Model name"}            (ready:false + "message" if not ready)
POST {url}/capture  {"timeoutMs":10000,"quality":50,"format":"ANSI378"}
     -> {"ok":true,"template":"<base64 record>","format":"ANSI378","quality":0-100,"device":"..."}
     -> {"ok":false,"error":"timeout"}      (no finger placed)   or  {"ok":false,"error":"<message>"}
Responses need CORS for the kiosk origin and "Access-Control-Allow-Private-Network: true" on preflight.
```
`tools/fp-mock-bridge.js` implements both contracts with virtual fingers, for development and testing only.

## Matching and thresholds (PROVISIONAL)
Minutiae are aligned by Hough voting over rotation/translation, refined by least squares, and scored as
mated^2 / (overlapA x overlapB) on a 0-100 scale. Defaults (`FP_LIMITS` in the page): accept score 32, at least 10 mated
minutiae, 14+ minutiae per template, best-vs-second margin 10, enrollment consistency 30.

Results on **synthetic** fingerprints (generated minutiae with rotation, shift, skin distortion, dropout and spurious
points; impostors include a "ridge-flow" model that makes angles correlate, which is harder than uniform random):

| Test | Result |
| --- | --- |
| 100,000 impostor pairs per model | 0 accepted; worst impostor score 21-22 vs threshold 32 |
| Genuine pairs, single comparison | 92.6-95.4% accepted |
| 1:N, 300 people x 2 fingers x 3 samples, 150 genuine attempts | 99.3% first try, 0 wrong person, 1 retry succeeded |
| 150 unenrolled impostor attempts against 1,800 templates | 0 accepted |
| Identification time at 300 people | about 150 ms |

**What this does and does not show.** It shows the algorithm separates genuine from impostor on modelled data and is fast.
It does **not** measure false-accept/false-reject rates for real fingers: real prints have more distortion, partial
contact, dry/worn skin, and your scanner has its own quality. Zero errors in 100,000 trials only bounds the per-pair false
accept rate near 3 in 100,000, which is not enough for a 300-person 1:N search.

**Acceptance test before going live (use your scanner):** enroll 30+ staff; have each do 10 genuine verifications (record
rejects) and have 10 people each try 10 times as an unenrolled person against the gallery (record any accepts). Any false
accept means raise `accept`; a high reject rate means improve placement guidance or lower it cautiously. Repeat after any
scanner or firmware change.

## Limitations and unverified items
1. **No real scanner was available.** The SecuGen driver follows the documented SgiBioSrv `SGIFPCapture` form (Timeout, Quality,
   TemplateFormat, Licstr; JSON with ErrorCode and TemplateBase64) but was tested only against the mock. I assumed
   ErrorCode 54 means "timeout"; confirm with your SDK. Other error codes are reported as "scanner error N".
2. Template conformance: ANSI uses a 26-byte header and 2-degree angle units; ISO uses a 24-byte header with 4-byte length
   and 360/256-degree units. If your scanner's template does not parse, *Test scanner* says so.
3. **No presentation-attack (fake finger) detection** is performed by this software. Use a reader with live-finger detection
   if buddy-punching with replicas is a concern.
4. Templates sync to every browser holding the sync key, like face and palm data (see MULTI-CAMPUS.md). Treat them as
   sensitive personal information and make sure consent and retention rules are met.
5. Edits were made in the single-file build. The source project (`ISUFST-DTR-html`) and `palm-src` need the same changes.

## Layout changes in this release
The new buttons (campus filter, leave/E-201/DTR-tracking controls, fingerprint controls) were audited in a real browser at
1366x768, 1024x768, 768x1024 and 390x844 for overlapping controls, clipped controls and sideways scrolling (see tests/).
Fixed: the method selector overlapped the guide on the punch station (a pre-existing `top: -20px` nudge, also affecting Face and
Palm); Month/date fields collided with Export/Mark received; table action buttons stacked into very tall rows and fell off
screen (tables now use compact two-line cells); the station toolbar and enrollment dialog overflowed at phone widths; the tab
bar's Sign out no longer leaves a lone tab on its own row.
