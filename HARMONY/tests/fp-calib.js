const { loadCore, rngOf, makeFinger, capture, encode } = require('./fp-sim.js');
const C = loadCore();
const r = rngOf(12345);
const stats = (a) => { a = [...a].sort((x, y) => x - y); const q = (p) => a[Math.min(a.length - 1, Math.floor(p * a.length))]; return `n=${a.length} min=${q(0).toFixed(1)} p1=${q(.01).toFixed(1)} p5=${q(.05).toFixed(1)} med=${q(.5).toFixed(1)} p99=${q(.99).toFixed(1)} p999=${q(.999).toFixed(1)} max=${a[a.length-1].toFixed(1)}`; };
const NF = 300;
for (const model of ['uniform', 'field']) {
  const fingers = Array.from({ length: NF }, () => makeFinger(r, model));
  const caps = fingers.map((f) => [0, 1].map(() => encode(capture(f, r))));
  const gen = [], genM = []; 
  for (let i = 0; i < NF; i++) { const res = C.fpCompare(C.fpTemplate(caps[i][0]), C.fpTemplate(caps[i][1])); gen.push(res.score); genM.push(res.matched); }
  const imp = [], impM = []; let t0 = Date.now(); const T = 60000;
  for (let k = 0; k < T; k++) { const i = Math.floor(r() * NF); let j = Math.floor(r() * NF); if (i === j) j = (j + 1) % NF; const res = C.fpCompare(C.fpTemplate(caps[i][0]), C.fpTemplate(caps[j][1])); imp.push(res.score); impM.push(res.matched); }
  const ms = (Date.now() - t0) / T;
  console.log(`\n[${model}] genuine score: ${stats(gen)}\n         genuine matched: ${stats(genM)}\n         impostor score:  ${stats(imp)}\n         impostor matched:${stats(impM)}  (${ms.toFixed(3)} ms/compare)`);
  for (const th of [20, 25, 30, 35, 40]) console.log(`   threshold ${th}: genuine accepted ${(gen.filter(s => s >= th).length / NF * 100).toFixed(1)}%  impostor accepted ${imp.filter(s => s >= th).length}/${T}`);
}
