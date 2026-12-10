// Unit tests for the fingerprint template parser and matcher (uses an independent synthetic encoder).
const { loadCore, rngOf, makeFinger, capture, encode } = require('./fp-sim.js');
const C = loadCore(); const L = C.FP_LIMITS; let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('  FAIL:', m)); };
const r = rngOf(8675309);
// --- parser ---
const f = makeFinger(r, 'field'), cap = capture(f, r);
for (const fmt of ['ANSI378', 'ISO19794-2']) {
  const t = C.fpParse(encode(cap, fmt)); ok(t && t.format === fmt && t.minutiae.length > 10, `parse ${fmt} round trip (${t?.minutiae.length} minutiae)`);
  ok(t && Math.abs(t.xres - 197) < 1 && t.width === 256 && t.height === 360, `${fmt} header fields`);
}
const a = Buffer.from(encode(cap, 'ANSI378'), 'base64');
ok(C.fpParse(a.toString('base64')) !== null, 'valid template parses');
const trunc = a.subarray(0, a.length - 7).toString('base64'); ok(C.fpParse(trunc) === null, 'truncated template rejected');
const badMagic = Buffer.from(a); badMagic[0] = 0x00; ok(C.fpParse(badMagic.toString('base64')) === null, 'wrong magic rejected');
const badLen = Buffer.from(a); badLen.writeUInt16BE(a.length + 3, 8); ok(C.fpParse(badLen.toString('base64')) === null, 'record-length mismatch rejected');
const badAng = Buffer.from(a); badAng[26 + 4 + 4] = 250; ok(C.fpParse(badAng.toString('base64')) === null, 'ANSI angle > 179 rejected');
for (const junk of ['', 'AAAA', '!!!notbase64!!!', 'A'.repeat(30000), null, 123, 'Rk1SACAyMA==']) ok(C.fpParse(junk) === null, `junk rejected: ${String(junk).slice(0, 14)}`);
// ANSI and ISO encodings of the same capture score as the same finger
const sa = C.fpScore(encode(cap, 'ANSI378'), encode(cap, 'ISO19794-2')); ok(sa > 80, `same capture ANSI vs ISO scores high (${sa.toFixed(0)})`);
// --- matcher: separation ---
const NF = 150, fingers = Array.from({ length: NF }, () => makeFinger(r, 'field')), a1 = fingers.map((x) => encode(capture(x, r))), a2 = fingers.map((x) => encode(capture(x, r)));
const gen = a1.map((t, i) => C.fpScore(t, a2[i])); const tar = gen.filter((s) => s >= L.accept).length / NF;
ok(tar > 0.88, `genuine acceptance > 88% (${(tar * 100).toFixed(1)}%)`);
let imp = 0, maxImp = 0; for (let k = 0; k < 15000; k++) { const i = Math.floor(r() * NF); let j = Math.floor(r() * NF); if (i === j) j = (j + 1) % NF; const s = C.fpScore(a1[i], a2[j]); if (s > maxImp) maxImp = s; if (s >= L.accept) imp++; }
ok(imp === 0, `no impostor pair accepted in 15,000 (max score ${maxImp.toFixed(1)} vs threshold ${L.accept})`);
ok(maxImp < L.accept - 5, 'impostor scores keep >=5 points of headroom below the threshold');
// rotation / translation invariance
const rot = capture(f, r, { rotSd: 0, trSd: 0, drop: 0, spur: 0, posSd: 0.05, angSd: 0.03 });
const moved = rot.map((p) => { const c = Math.cos(0.5), s = Math.sin(0.5); return { x: p.x * c - p.y * s + 2, y: p.x * s + p.y * c - 1.5, a: p.a + 0.5, t: p.t }; });
ok(C.fpScore(encode(rot), encode(moved)) > 70, 'invariant to 29-degree rotation and 2.5mm shift');
// too few minutiae
const few = encode(cap.slice(0, 8)); ok(C.fpScore(few, encode(cap)) === 0 && C.fpTemplate(few).n < L.minMinutiae, 'sparse template cannot match');
// --- 1:N ranking, ambiguity and margin ---
const rows = fingers.slice(0, 60).map((fi, i) => ({ employeeId: 'E' + i, template: { v: 1, fingers: [{ finger: 'R2', samples: [encode(capture(fi, r)), encode(capture(fi, r)), encode(capture(fi, r))] }] } }));
let right = 0; for (let i = 0; i < 40; i++) { const m = C.matchFingerprint([encode(capture(fingers[i], r))], rows); if (m && m.employeeId === 'E' + i) right++; ok(!m || m.employeeId === 'E' + i, `1:N never returns a wrong person (probe ${i})`); }
ok(right >= 36, `1:N identifies >= 90% on first try (${right}/40)`);
ok(C.matchFingerprint([encode(capture(makeFinger(r, 'field'), r))], rows) === null, 'unenrolled finger rejected');
// duplicate enrollment under two IDs -> ambiguity rejected by margin
const dupRows = [...rows.slice(0, 5), { employeeId: 'DUP', template: rows[0].template }];
ok(C.matchFingerprint([encode(capture(fingers[0], r))], dupRows) === null, 'identical enrollment under two IDs is ambiguous and rejected');
ok(C.fpNormalizeTemplate({ v: 1, fingers: [{ finger: 'ZZ', samples: ['x'] }] }) === null && C.fpNormalizeTemplate(null) === null, 'template normalizer rejects bad input');
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
