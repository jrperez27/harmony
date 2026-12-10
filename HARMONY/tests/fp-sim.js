// Synthetic fingerprint simulator + template writers (ANSI-378 / ISO 19794-2) for calibration and tests.
const fs = require('fs');
function loadCore() {
  const src = fs.readFileSync(__dirname + '/fp-core.js', 'utf8');
  return new Function(src + '\n return { FP_LIMITS, fpParse, fpTemplate, fpCompare, fpScore, fpRank, fpDecide, matchFingerprint, fpNormalizeTemplate, FP_ALGORITHM, FP_FINGERS };')();
}
function rngOf(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const normal = (r) => { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
// finger = list of {x,y (mm, y-up), a (rad), t}
function makeFinger(r, model) {
  const W = 8, H = 10, pts = [], N = 34 + Math.floor(r() * 22);
  const cls = Math.floor(r() * 3), cx = (r() - .5) * 4, cy = (r() - .5) * 4, off = r() * 6.28, k = 0.5 + r() * 0.8;
  const flow = (x, y) => cls === 0 ? Math.atan2(y - cy, x - cx) + 1.57 : cls === 1 ? k * Math.atan2(y - cy, x - cx) + off : 0.35 * Math.sin(x * 0.4 + off) + 0.2 * (y - cy) * 0.1;
  let guard = 0;
  while (pts.length < N && guard++ < 5000) {
    const x = (r() * 2 - 1) * W, y = (r() * 2 - 1) * H;
    if ((x / W) ** 2 + (y / H) ** 2 > 1) continue;
    if (pts.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 0.45 ** 2)) continue;
    const a = model === 'field' ? flow(x, y) + (r() < 0.5 ? 0 : Math.PI) + normal(r) * 0.28 : r() * 2 * Math.PI;
    pts.push({ x, y, a: (a % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), t: r() < 0.55 ? 1 : 2 });
  }
  return pts;
}
function capture(finger, r, o = {}) {
  const drop = o.drop ?? 0.12, spur = o.spur ?? 4, rotSd = o.rotSd ?? 0.25, trSd = o.trSd ?? 1.6, posSd = o.posSd ?? 0.16, angSd = o.angSd ?? 0.1;
  const rot = Math.max(-0.7, Math.min(0.7, normal(r) * rotSd)), tx = normal(r) * trSd, ty = normal(r) * trSd;
  const sc = 1 + normal(r) * 0.02, shear = normal(r) * 0.02, frac = 0.72 + r() * 0.28, wx = (r() - .5) * 3, wy = (r() - .5) * 3;
  const c = Math.cos(rot), s = Math.sin(rot), out = [];
  for (const p of finger) {
    if (((p.x - wx) / (8 * frac)) ** 2 + ((p.y - wy) / (10 * frac)) ** 2 > 1) continue;
    if (r() < drop) continue;
    let x = p.x * sc + shear * p.y, y = p.y * sc;
    const rad = Math.hypot(x, y); x += normal(r) * posSd + x * rad * 0.004; y += normal(r) * posSd + y * rad * 0.004;
    out.push({ x: x * c - y * s + tx, y: x * s + y * c + ty, a: p.a + rot + normal(r) * angSd, t: r() < 0.1 ? 3 - p.t : p.t });
  }
  const ns = Math.max(0, Math.round(spur + normal(r) * 2));
  for (let i = 0; i < ns; i++) { const x = (r() * 2 - 1) * 7 * frac + tx, y = (r() * 2 - 1) * 9 * frac + ty; out.push({ x, y, a: r() * 6.28, t: r() < .5 ? 1 : 2 }); }
  return out;
}
// encode: minutiae (mm, y-up) -> template bytes (px/cm = 197 -> 500 dpi, 256x360 image, origin top-left, y-down)
function encode(m, format = 'ANSI378', quality = 70) {
  const xres = 197, yres = 197, width = 256, height = 360, cx = width / 2, cy = height / 2;
  const list = m.map((p) => ({ x: Math.round(p.x * xres / 10 + cx), y: Math.round(-p.y * yres / 10 + cy), a: ((p.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), t: p.t }))
    .filter((p) => p.x >= 0 && p.x < width && p.y >= 0 && p.y < height).slice(0, 120);
  const ansi = format === 'ANSI378', header = ansi ? 26 : 24, total = header + 4 + list.length * 6 + 2;
  const b = new Uint8Array(total), dv = new DataView(b.buffer);
  dv.setUint32(0, 0x464D5200); dv.setUint32(4, 0x20323000);
  if (ansi) { dv.setUint16(8, total); dv.setUint16(10, 0); dv.setUint16(12, 0); dv.setUint16(14, 0); dv.setUint16(16, width); dv.setUint16(18, height); dv.setUint16(20, xres); dv.setUint16(22, yres); b[24] = 1; b[25] = 0; }
  else { dv.setUint32(8, total); dv.setUint16(12, 0); dv.setUint16(14, width); dv.setUint16(16, height); dv.setUint16(18, xres); dv.setUint16(20, yres); b[22] = 1; b[23] = 0; }
  let o = header; b[o] = 0; b[o + 1] = 0; b[o + 2] = quality; b[o + 3] = list.length; o += 4;
  for (const p of list) {
    dv.setUint16(o, (p.t << 14) | p.x); dv.setUint16(o + 2, p.y);
    b[o + 4] = ansi ? Math.round(p.a * 180 / Math.PI / 2) % 180 : Math.round(p.a * 256 / (2 * Math.PI)) % 256;
    b[o + 5] = 60; o += 6;
  }
  dv.setUint16(o, 0);
  return Buffer.from(b).toString('base64');
}
module.exports = { loadCore, rngOf, normal, makeFinger, capture, encode };
