const { loadCore, rngOf, makeFinger, capture, encode } = require('./fp-sim.js');
const C = loadCore(); const L = C.FP_LIMITS;
// 1) pairwise: 300k impostor comparisons per model
for (const model of ['uniform', 'field']) {
  const r = rngOf(99 + model.length); const NF = 500;
  const caps = Array.from({ length: NF }, () => { const f = makeFinger(r, model); return [C.fpTemplate(encode(capture(f, r))), C.fpTemplate(encode(capture(f, r), 'ISO19794-2'))]; });
  let max = 0, over = 0, maxM = 0; const T = 100000, t0 = Date.now();
  for (let k = 0; k < T; k++) { const i = Math.floor(r() * NF); let j = Math.floor(r() * NF); if (i === j) j = (j + 1) % NF; const x = C.fpCompare(caps[i][0], caps[j][1]); if (x.score > max) max = x.score; if (x.matched > maxM) maxM = x.matched; if (x.score >= L.accept && x.matched >= L.minMatched) over++; }
  const gen = caps.map(([a, b]) => C.fpCompare(a, b).score), tar = gen.filter((s) => s >= L.accept).length / NF;
  console.log(`[${model}] ANSI-vs-ISO mix: 100k impostor pairs -> accepted ${over}, max score ${max.toFixed(1)}, max mated ${maxM}; genuine TAR@${L.accept} = ${(tar * 100).toFixed(1)}%  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
// 2) 1:N identification, 300 people x 2 fingers x 3 samples, 1 probe per attempt, field model
const r = rngOf(31337), N = 300; const people = [], ids = [];
for (let p = 0; p < N; p++) { const fs = [makeFinger(r, 'field'), makeFinger(r, 'field')]; people.push(fs); ids.push('P' + p); }
const rows = people.map((fs, p) => ({ employeeId: ids[p], template: { v: 1, fingers: fs.map((f, k) => ({ finger: C.FP_FINGERS[k][0], samples: [0, 1, 2].map(() => encode(capture(f, r))) })) } }));
const trials = 150; let accepted = 0, wrong = 0, rejected = 0, falseAcc = 0, t0 = Date.now(), retryAccepted = 0;
for (let i = 0; i < trials; i++) {
  const p = Math.floor(r() * N), f = people[p][Math.floor(r() * 2)];
  let m = C.matchFingerprint([encode(capture(f, r))], rows);
  if (!m) { rejected++; m = C.matchFingerprint([encode(capture(f, r))], rows); if (m && m.employeeId === ids[p]) retryAccepted++; }
  else if (m.employeeId === ids[p]) accepted++; else wrong++;
}
const ms = (Date.now() - t0) / (trials * 1.2);
for (let i = 0; i < trials; i++) { const f = makeFinger(r, 'field'); if (C.matchFingerprint([encode(capture(f, r))], rows)) falseAcc++; }
console.log(`[1:N, ${N} people, ${rows.length * 6} templates] genuine first-try accepted ${accepted}/${trials} (${(accepted / trials * 100).toFixed(1)}%), wrong person ${wrong}, rejected ${rejected} (accepted on 2nd try: ${retryAccepted}); unenrolled impostors accepted ${falseAcc}/${trials}; ~${ms.toFixed(0)} ms per identification`);
