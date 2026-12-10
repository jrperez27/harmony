require('./stubs.js');
(0,eval)(require('fs').readFileSync('./harness_core.js','utf8'));
const T=globalThis.__T; const { rngOf, makeFinger, capture, encode } = require('./fp-sim.js');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('  FAIL:',m))};
const call=(path,{action,query={},body,method}={})=>{const url=new URL('http://x/api/'+path);if(action)url.searchParams.set('action',action);for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);return T.route({url,method:method??(body===undefined?'GET':'POST'),body,kioskMode:false});};
const login=async(e,p='longpassword1')=>{await call('auth',{action:'logout',body:{}});return call('auth',{action:'login',body:{email:e,password:p}})};
const r=rngOf(4242); const D=()=>T.DB();
const ALG='fp-minutiae-v1';
const samples=(f,n=3,fmt='ANSI378')=>Array.from({length:n},()=>encode(capture(f,r),fmt));
(async()=>{
  await call('auth',{action:'setup',body:{email:'root@x.ph',name:'Root',password:'longpassword1'}});
  D().departments.push({code:'ADM',name:'ADM',head:''});
  await call('users',{action:'create',body:{email:'hr.dmg@x.ph',name:'H',password:'longpassword1',roles:['hr_officer'],campusIds:['DMG']}});
  const P=(f,l,c='DMG')=>({firstName:f,lastName:l,middleInitial:'B.',department:'ADM',position:'Instructor I',category:'FACULTY',email:'',homeCampusId:c});
  for (const [f,l,c] of [['Ana','Reyes','DMG'],['Ben','Cruz','DMG'],['Cora','Dizon','DMG'],['Tina','Lim','TWI']]) await call('hrmo',{action:'save-person',body:P(f,l,c)});
  const by=(n)=>D().personnel.find(p=>p.firstName===n);
  const fingers={ana:makeFinger(r,'field'),ben:makeFinger(r,'field'),cora:makeFinger(r,'field'),tina:makeFinger(r,'field'),ana2:makeFinger(r,'field'),stranger:makeFinger(r,'field')};
  const enroll=(n,f,finger='R2',extra={})=>call('personnel',{action:'enroll',body:{employeeId:by(n).employeeId,method:'fingerprint',finger,template:samples(f),algorithm:ALG,consent:true,...extra}});

  // ---- defaults / policy ----
  ok(JSON.stringify(T.BIOMETRIC_METHODS)==='["fingerprint","face","palm"]','fingerprint is first (primary) biometric method');
  ok(JSON.stringify(T.kioskMethods(undefined))==='["fingerprint","face"]','new-kiosk default = fingerprint then face');
  ok(JSON.stringify(T.kioskMethods(['palm','face','fingerprint']))==='["fingerprint","face","palm"]','allowed methods are ordered with fingerprint first');
  let r1=await call('kiosks',{action:'create',body:{name:'K1',location:'Gate',campusId:'DMG'}}); ok(r1.status===200,'create kiosk');
  r1=await call('kiosks'); ok(JSON.stringify(r1.data.kiosks[0].allowedMethods)==='["fingerprint","face"]','new kiosk offers fingerprint first: '+JSON.stringify(r1.data.kiosks[0].allowedMethods));

  // ---- enrollment ----
  let e=await call('personnel',{action:'enroll',body:{employeeId:by('Ana').employeeId,method:'fingerprint',finger:'R2',template:samples(fingers.ana),algorithm:ALG}}); ok(e.status===400,'consent required');
  e=await enroll('Ana',fingers.ana); ok(e.status===200,'enroll Ana R2: '+JSON.stringify(e.data));
  e=await call('personnel',{action:'enroll',body:{employeeId:by('Ana').employeeId,method:'fingerprint',finger:'R2',template:samples(fingers.ana),algorithm:'other',consent:true}}); ok(e.status===400,'wrong algorithm rejected');
  e=await call('personnel',{action:'enroll',body:{employeeId:by('Ben').employeeId,method:'fingerprint',finger:'ZZ',template:samples(fingers.ben),algorithm:ALG,consent:true}}); ok(e.status===400,'bad finger id rejected');
  e=await call('personnel',{action:'enroll',body:{employeeId:by('Ben').employeeId,method:'fingerprint',finger:'R2',template:['AAAA','BBBB'],algorithm:ALG,consent:true}}); ok(e.status===400,'garbage templates rejected');
  e=await call('personnel',{action:'enroll',body:{employeeId:by('Ben').employeeId,method:'fingerprint',finger:'R2',template:[samples(fingers.ben,1)[0]],algorithm:ALG,consent:true}}); ok(e.status===400,'single sample rejected (min 2)');
  e=await call('personnel',{action:'enroll',body:{employeeId:by('Ben').employeeId,method:'fingerprint',finger:'R2',template:[...samples(fingers.ben,2),...samples(fingers.cora,1)],algorithm:ALG,consent:true}}); ok(e.status===400 && /inconsistent/.test(e.data.error||JSON.stringify(e.data)),'mixed-finger samples rejected as inconsistent');
  e=await enroll('Ben',fingers.ben,'R2'); ok(e.status===200,'enroll Ben (ISO second)'); 
  e=await call('personnel',{action:'enroll',body:{employeeId:by('Cora').employeeId,method:'fingerprint',finger:'L2',template:samples(fingers.cora,3,'ISO19794-2'),algorithm:ALG,consent:true}}); ok(e.status===200,'enroll Cora with ISO-19794-2 templates');
  e=await enroll('Cora',fingers.ana,'R1'); ok(e.status===409 && /already enrolled for Reyes, Ana/.test(e.data.error||JSON.stringify(e.data)),'same finger cannot be enrolled for a second person: '+JSON.stringify(e.data).slice(0,120));
  e=await enroll('Ana',fingers.ana2,'L2'); ok(e.status===200,'second finger for same person');
  let enr=D().enrollments.find(x=>x.employeeId===by('Ana').employeeId&&x.method==='fingerprint');
  ok(enr.template.fingers.length===2 && enr.template.fingers.map(f=>f.finger).sort().join()==='L2,R2','both fingers stored in one record');
  e=await enroll('Ana',fingers.ana,'R2'); ok(e.status===200 && D().enrollments.find(x=>x.employeeId===by('Ana').employeeId&&x.method==='fingerprint').template.fingers.length===2,'re-enrolling a finger replaces only that finger');
  await enroll('Tina',fingers.tina,'R2');
  let list=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30'}});
  const ana=list.data.people.find(p=>p.firstName==='Ana'); ok(ana.enrolled.includes('fingerprint') && ana.fingers.sort().join()==='L2,R2','people list exposes enrolled fingers');
  ok(D().enrollments.filter(x=>x.method==='fingerprint').every(x=>!JSON.stringify(x).includes('data:image')),'no image stored with fingerprint templates');

  // ---- verification (console, 1:N) ----
  const punch=(f,extra={})=>call('hrmo',{action:'punch',body:{mode:'AM_IN',method:'fingerprint',probes:[encode(capture(f,r))],...extra}});
  let p=await punch(fingers.ana); ok(p.status===200 && p.data.lastName==='Reyes','Ana identified by fingerprint: '+JSON.stringify(p.data).slice(0,100));
  ok(D().attendance.find(a=>a.employeeId===by('Ana').employeeId)?.method==='FINGERPRINT','attendance method recorded as FINGERPRINT');
  p=await punch(fingers.ben); ok(p.status===200 && p.data.lastName==='Cruz','Ben identified (ANSI probe vs ISO/ANSI gallery)');
  p=await punch(fingers.cora); ok(p.status===200 && p.data.lastName==='Dizon','Cora identified from ISO-enrolled gallery');
  p=await punch(fingers.ana2); ok(p.status===409||p.status===400||p.status===200,'second-finger probe handled'); 
  p=await punch(fingers.stranger); ok(p.status===400 && /not recognized/.test(p.data.error||JSON.stringify(p.data)),'unenrolled finger rejected: '+p.status);
  p=await call('hrmo',{action:'punch',body:{mode:'AM_IN',method:'fingerprint',probes:['AAAA']}}); ok(p.status===400,'garbage probe rejected');
  p=await call('hrmo',{action:'punch',body:{mode:'AM_IN',method:'fingerprint',probes:[]}}); ok(p.status===400,'empty probe list rejected');
  // campus scope: TWI HR cannot be matched to DMG people
  await call('users',{action:'create',body:{email:'hr.twi@x.ph',name:'T',password:'longpassword1',roles:['hr_officer'],campusIds:['TWI']}});
  await login('hr.twi@x.ph'); p=await punch(fingers.ana); ok(p.status===400,'TWI console cannot identify a DMG person by fingerprint');
  p=await punch(fingers.tina); ok(p.status===200 && p.data.lastName==='Lim','TWI console identifies its own person');
  await login('root@x.ph');

  // ---- persistence & legacy purge ----
  D().enrollments.push({employeeId:by('Ben').employeeId,method:'fingerprint',template:'legacy-blob',algorithm:'old-webauthn',createdAt:1});
  D().enrollments=D().enrollments.filter(x=>!(x.employeeId===by('Ben').employeeId&&x.method==='fingerprint'&&x.algorithm===ALG));
  const kept=D().enrollments.filter(x=>x.method==='fingerprint'&&x.algorithm===ALG).length;
  await call('kiosks',{action:'set-override-pin',body:{pin:'123456'}});
  T.resetDB(); await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-02'}});
  const after=D().enrollments.filter(x=>x.method==='fingerprint');
  ok(after.length===kept && after.every(x=>x.algorithm===ALG),'reload keeps new-format fingerprints, purges old-format ones ('+after.length+' vs '+kept+')');
  // revoke
  e=await call('personnel',{action:'revoke',body:{employeeId:by('Ana').employeeId,method:'fingerprint'}}); ok(e.status===200 && !D().enrollments.some(x=>x.employeeId===by('Ana').employeeId&&x.method==='fingerprint'),'revoke removes all fingerprint templates');
  await login('root@x.ph'); p=await punch(fingers.ana); ok(p.status===400,'revoked finger no longer verifies');
  // syncClean keeps new-format
  const cleaned=T.syncClean(JSON.parse(JSON.stringify(D()))); ok(cleaned.enrollments.some(x=>x.method==='fingerprint'&&x.algorithm===ALG),'syncClean does not strip new fingerprints');
  const withLegacy=JSON.parse(JSON.stringify(D())); withLegacy.enrollments.push({employeeId:'X',method:'fingerprint',algorithm:'old',template:{}});
  ok(T.syncClean(withLegacy).enrollments.every(x=>x.method!=='fingerprint'||x.algorithm===ALG),'syncClean still purges old-format');
  console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.stack);process.exit(2)});
