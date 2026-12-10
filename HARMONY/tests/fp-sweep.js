const { loadCore, rngOf, makeFinger, capture, encode } = require('./fp-sim.js');
const C = loadCore(); const r = rngOf(2024); const L = C.FP_LIMITS;
const NF = 400, model = 'field';
const fingers = Array.from({ length: NF }, () => makeFinger(r, model));
const caps = fingers.map((f) => [0, 1, 2].map(() => C.fpTemplate(encode(capture(f, r)))));
const pairsG = Array.from({ length: NF }, (_, i) => [caps[i][0], caps[i][1]]);
const pairsI = []; for (let k = 0; k < 40000; k++) { const i = Math.floor(r() * NF); let j = Math.floor(r() * NF); if (i === j) j = (j + 1) % NF; pairsI.push([caps[i][0], caps[j][1]]); }
const configs = [
  { distTol: 1.0, angTol: 0.52, minMatched: 10 },
  { distTol: 0.9, angTol: 0.44, minMatched: 10 },
  { distTol: 0.8, angTol: 0.40, minMatched: 10 },
  { distTol: 0.8, angTol: 0.40, minMatched: 12 },
  { distTol: 0.7, angTol: 0.35, minMatched: 10 },
  { distTol: 0.9, angTol: 0.44, minMatched: 12 },
];
for (const cfg of configs) {
  Object.assign(L, cfg);
  const g = pairsG.map(([a, b]) => C.fpCompare(a, b).score), im = pairsI.map(([a, b]) => C.fpCompare(a, b));
  const is = im.map((x) => x.score), mx = Math.max(...is), mm = Math.max(...im.map(x => x.matched));
  const row = [20, 25, 30, 35].map((t) => `${t}:TAR ${(g.filter(s => s >= t).length / NF * 100).toFixed(1)}% FA ${is.filter(s => s >= t).length}`).join(' | ');
  console.log(JSON.stringify(cfg), `impostor max score ${mx.toFixed(1)} max matched ${mm}\n    ${row}`);
}
