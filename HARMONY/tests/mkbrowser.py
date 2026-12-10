import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
marker='  // app.js'
i=s.index(marker, s.index('(() => {\n  // ../ISUFST-DTR-html/public/js/dom.js'))
hook="  globalThis.__T = { route, S, api2, auth2, refresh, drawMain, drawNav, DBget: () => DB, setTok };\n"
open(dst,'w',encoding='utf-8').write(s[:i]+hook+s[i:])
print('ok')
