require('./stubs.js');
(0,eval)(require('fs').readFileSync('./harness_core.js','utf8'));
const T=globalThis.__T; let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('  FAIL:',m))};
const call=(path,{action,query={},body,method}={})=>{const url=new URL('http://x/api/'+path);if(action)url.searchParams.set('action',action);for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);return T.route({url,method:method??(body===undefined?'GET':'POST'),body,kioskMode:false});};
const D=()=>T.DB();
(async()=>{
  await call('auth',{action:'setup',body:{email:'root@x.ph',name:'Root',password:'longpassword1'}});
  await call('kiosks',{action:'create',body:{name:'K1',location:'Gate',campusId:'DMG'}});
  const k=D().kiosks[0];
  // simulate a pre-fingerprint install: explicit face-only kiosk, migration flag absent
  k.allowedMethods=['face']; delete D().reportSettings.fpDefaultApplied;
  await call('kiosks',{action:'set-override-pin',body:{pin:'123456'}}); T.resetDB(); await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-02'}});
  ok(JSON.stringify(D().kiosks[0].allowedMethods)==='["fingerprint","face"]','existing face-only kiosk gains fingerprint (primary) once: '+JSON.stringify(D().kiosks[0].allowedMethods));
  ok(!!D().reportSettings.fpDefaultApplied,'migration marker set');
  // admin disables fingerprint on that kiosk; it must stay disabled after reload
  let r=await call('kiosks',{action:'set-methods',body:{id:D().kiosks[0].id,allowedMethods:['face']}}); ok(r.status===200,'admin sets face only');
  T.resetDB(); await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-02'}});
  ok(JSON.stringify(D().kiosks[0].allowedMethods)==='["face"]','admin choice is respected on reload');
  r=await call('kiosks',{action:'set-methods',body:{id:D().kiosks[0].id,allowedMethods:['fingerprint']}}); ok(r.status===200 && JSON.stringify(D().kiosks[0].allowedMethods)==='["fingerprint"]','fingerprint-only kiosk allowed');
  console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.stack);process.exit(2)});
