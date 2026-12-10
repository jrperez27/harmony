import sys
src=sys.argv[1]
lines=[l for l in open(src,encoding='utf-8').read().split('\n') if len(l)<20000]
txt='\n'.join(lines)
a=txt.index('(() => {\n  // ../ISUFST-DTR-html/public/js/dom.js')
b=txt.index('  // ../ISUFST-DTR-html/public/js/state.js')
body=txt[a:b]
body=body.replace('(() => {','(() => {',1)
body+='\n  globalThis.__T = { route, DB: () => DB, resetDB: () => { DB = null; stale = true; }, setTok, getTok, normalizeUsers, ensureCampuses, parsePersonnel, nextId, syncClean, syncDiff, campusNow, kioskMethods: (v) => kioskMethods(v), BIOMETRIC_METHODS };\n})();\n'
open('harness_core.js','w',encoding='utf-8').write(body)
print(len(body))
