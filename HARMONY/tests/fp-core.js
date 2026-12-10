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
