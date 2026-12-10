const store = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), clear: () => m.clear() }; };
globalThis.localStorage = store(); globalThis.sessionStorage = store();
globalThis.location = { protocol: 'file:', hash: '', origin: 'https://x', href: 'https://x/' };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {};
globalThis.navigator = { onLine: false };
globalThis.document = new Proxy({}, { get: () => () => ({ style: {}, append() {}, setAttribute() {}, addEventListener() {} }) });
globalThis.BroadcastChannel = undefined;
globalThis.Node = class {};
// minimal in-memory indexedDB
const dbs = {};
globalThis.indexedDB = { open(name) {
  const req = {};
  setTimeout(() => {
    const data = dbs[name] ??= new Map();
    const api = { transaction: () => {
      const t = {}; let pending = 0; const result = { result: undefined };
      const storeObj = { get: k => { const r = { result: data.get(k) }; return r; }, put: (v, k) => { data.set(k, JSON.parse(JSON.stringify(v))); return {}; } };
      setTimeout(() => t.oncomplete && t.oncomplete(), 0);
      const origGet = storeObj.get;
      t.objectStore = () => storeObj;
      return t;
    }, close() {} };
    req.result = { createObjectStore() {}, ...api };
    req.onupgradeneeded && req.onupgradeneeded();
    req.onsuccess && req.onsuccess();
  }, 0);
  return req;
} };
