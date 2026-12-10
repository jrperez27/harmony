import sys
src=sys.argv[1]
t='\n'.join(l for l in open(src,encoding='utf-8').read().split('\n') if len(l)<20000)
a=t.index('(() => {\n  // ../ISUFST-DTR-html/public/js/dom.js'); b=t.index('  // app.js',a)
names="S,route,renderUsers,renderKioskAdmin,renderRoster,personDialog,createDialog,accessDialog,addDialog,campusSwitcher,refresh,api2,auth2,signatoryEditor,csc48,importPanel,renderData,setTok,getTok,renderRecords,renderTracking,leaveDialog,decideDialog,creditsDialog,docDialog,issueE201Dialog,returnDialog,form6Document,e201Document,printForms,campusNow,LEAVE_TYPES,E201_TYPES,REC,TRK,leaveView,e201List,e201Detail,issuanceView"
body=t[a:b]+"\n  globalThis.__U={"+names+",DBget:()=>DB,setPrint:(f)=>{printSheet=f}};\n})();\n"
open('ui_core.js','w').write(body)
