#!/usr/bin/env node
// Mock fingerprint scanner service for development and testing (NOT for production).
// Speaks the generic bridge contract (GET /status, POST /capture) and the SecuGen WebAPI form
// (POST /SGIFPCapture). A "finger" is placed on the virtual sensor with POST /__place {"finger":"ana"}.
// Run:  node fp-mock-bridge.js [port]     (default 8787)
const http = require('http');
const path = require('path');
const { makeFinger, capture, encode, rngOf } = require(path.join(__dirname, '..', 'tests', 'fp-sim.js'));
const port = Number(process.argv[2]) || 8787;
let placed = null, captures = 0, fmt = 'ANSI378';
const fingers = new Map();
const seedOf = (name) => [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const finger = (name) => fingers.get(name) ?? (fingers.set(name, makeFinger(rngOf(seedOf(name)), 'field')), fingers.get(name));
const rnd = rngOf(Date.now() & 0xffffff);
const sample = (name, format = fmt) => encode(capture(finger(name), rnd), format);
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Private-Network': 'true' };
const body = (req) => new Promise((ok) => { let d = ''; req.on('data', (c) => d += c); req.on('end', () => ok(d)); });
const waitFinger = async (ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (placed) return placed; await new Promise((r) => setTimeout(r, 60)); } return null; };
http.createServer(async (req, res) => {
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', ...cors }); res.end(JSON.stringify(obj)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const url = new URL(req.url, 'http://x'), raw = await body(req);
  if (url.pathname === '/status') return send(200, { ready: true, device: 'Mock Scanner 500dpi' });
  if (url.pathname === '/__place') { placed = raw ? JSON.parse(raw).finger : null; return send(200, { placed }); }
  if (url.pathname === '/__format') { fmt = JSON.parse(raw).format; return send(200, { fmt }); }
  if (url.pathname === '/__sample') return send(200, { samples: Array.from({ length: Number(url.searchParams.get('n') || 3) }, () => sample(url.searchParams.get('finger'), url.searchParams.get('format') || fmt)) });
  if (url.pathname === '/__stats') return send(200, { captures });
  if (url.pathname === '/capture') {
    const o = raw ? JSON.parse(raw) : {}, f = await waitFinger(Math.min(Number(o.timeoutMs) || 10000, 4000));
    if (!f) return send(200, { ok: false, error: 'timeout' });
    captures++; return send(200, { ok: true, template: sample(f), format: fmt, quality: 70, device: 'Mock Scanner' });
  }
  if (url.pathname === '/SGIFPCapture') {
    const p = new URLSearchParams(raw), f = await waitFinger(Math.min(Number(p.get('Timeout')) || 10000, 4000));
    if (!f) return send(200, { ErrorCode: 54 });
    captures++; return send(200, { ErrorCode: 0, Manufacturer: 'SecuGen', Model: 'Mock', TemplateBase64: sample(f, 'ANSI378'), NFIQ: 2 });
  }
  send(404, { error: 'not found' });
}).listen(port, () => console.log(`fp-mock-bridge listening on http://localhost:${port}`));
