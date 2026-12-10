require('./stubs.js');
const fs=require('fs');
(0,eval)(fs.readFileSync(process.argv[2]||'./harness_core.js','utf8'));
const T=globalThis.__T;
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++;} else {fail++; console.log('  FAIL:',m);} };
const call=(path,{action,query={},body,method,raw}={})=>{
  const url=new URL('http://x/api/'+path); if(action)url.searchParams.set('action',action); for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);
  return T.route({url,method:method??(body===undefined&&!raw?'GET':'POST'),body,raw,kioskMode:false});
};
const login=async(email,pw)=>{ await call('auth',{action:'logout',body:{}}); return call('auth',{action:'login',body:{email,password:pw}}); };
const PW='longpassword1';
const denied=(r,code)=>r.status===code;
(async()=>{
  // setup
  let r=await call('auth',{action:'setup',body:{email:'root@isufst.edu.ph',name:'Root',password:PW}});
  ok(r.status===200,'setup'); 
  ok(T.DB().campuses.length===5,'5 campuses seeded: '+T.DB().campuses.length);
  ok(['TWI','POB','DGL','DMG','SEN'].every(id=>T.DB().campuses.some(c=>c.id===id)),'campus ids');
  T.DB().departments.push({code:'ADM',name:'ADMINISTRATION',head:''},{code:'COED',name:'COED',head:''});

  // super creates accounts
  const mk=async(email,roles,campusIds)=>call('users',{action:'create',body:{email,name:email,password:PW,roles,campusIds}});
  r=await mk('admin.dmg@x.ph',['admin'],['DMG']); ok(r.status===200,'create DMG admin '+JSON.stringify(r.data));
  r=await mk('hr.twi@x.ph',['hr_officer'],['TWI']); ok(r.status===200,'create TWI hr');
  r=await mk('hr.dgl@x.ph',['hr_officer'],['DGL']); ok(r.status===200,'create DGL hr');
  r=await mk('view.sen@x.ph',['viewer'],['SEN']); ok(r.status===200,'create SEN viewer');
  r=await mk('multi@x.ph',['hr_officer'],['DMG','TWI']); ok(r.status===200,'create multi-campus hr');
  r=await mk('nocampus@x.ph',['hr_officer'],[]); ok(r.status===400,'non-super without campus rejected: '+r.status);
  r=await mk('badcampus@x.ph',['hr_officer'],['XXX']); ok(r.status===400,'invalid campus rejected');
  r=await mk('super2@x.ph',['super_admin'],['DMG']); ok(r.status===200 && r.data.user.campusIds.length===0,'super ignores campusIds');

  // HR TWI creates person
  await login('hr.twi@x.ph',PW);
  const person=(o={})=>({firstName:'Juan',lastName:'Dela Cruz',middleInitial:'A.',department:'ADM',position:'Instructor I',category:'FACULTY',email:'',...o});
  r=await call('hrmo',{action:'save-person',body:person()}); ok(r.status===200,'TWI hr create person '+JSON.stringify(r.data));
  let twi=T.DB().personnel.find(p=>p.homeCampusId==='TWI');
  ok(twi && twi.employeeId.startsWith('TWI-'+String(new Date().getUTCFullYear()).slice(-2)+'-ADM-0001'),'TWI id prefix: '+twi?.employeeId);
  r=await call('hrmo',{action:'save-person',body:person({firstName:'Maria',homeCampusId:'DGL'})}); ok(r.status===403,'TWI hr cannot create in DGL: '+r.status);
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30'}}); ok(r.status===200 && r.data.people.length===1 && r.data.campus==='TWI' && r.data.campuses.length===1,'TWI hr sees only own campus');
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30',campus:'DGL'}}); ok(r.status===403,'TWI hr cannot request DGL view');
  // signatories per campus
  const sig={cscVerifierName:'A',cscVerifierPosition:'B',cscApproverName:'C',cscApproverPosition:'D',reportPreparedName:'',reportPreparedPosition:'x',reportVerifiedName:'',reportVerifiedPosition:'y',reportApprovedName:'',reportApprovedPosition:'z'};
  r=await call('hrmo',{action:'settings',body:{settings:sig,campusId:'TWI'}}); ok(r.status===200,'save TWI signatories');
  r=await call('hrmo',{action:'settings',body:{settings:sig,campusId:'DGL'}}); ok(r.status===403,'cannot save DGL signatories');
  // console punch
  r=await call('hrmo',{action:'punch',body:{mode:'AM_IN',method:'qr',employeeId:twi.employeeId}}); ok(r.status===200,'TWI hr punches TWI person: '+JSON.stringify(r.data));
  // export scoped
  r=await call('export',{query:{kind:'roster'}}); ok(r.status===200,'roster export');

  // HR DGL
  await login('hr.dgl@x.ph',PW);
  r=await call('hrmo',{action:'save-person',body:person()}); ok(r.status===200,'same name at DGL allowed: '+JSON.stringify(r.data));
  r=await call('hrmo',{action:'save-person',body:person()}); ok(r.status===400,'duplicate within DGL rejected');
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30'}}); ok(r.data.people.length===1 && r.data.people[0].homeCampusId==='DGL','DGL sees only DGL people');
  r=await call('hrmo',{action:'save-person',body:person({employeeId:twi.employeeId,position:'Hacked'})}); ok(r.status===403,'DGL hr cannot edit TWI person: '+r.status);
  r=await call('hrmo',{action:'archive-person',body:{employeeId:twi.employeeId,confirm:true}}); ok(r.status===403,'DGL hr cannot archive TWI person');
  r=await call('personnel',{action:'enroll',body:{employeeId:twi.employeeId,method:'face',consent:true}}); ok(r.status===403,'DGL hr cannot enroll TWI person: '+r.status);
  r=await call('hrmo',{action:'punch',body:{mode:'AM_IN',method:'qr',employeeId:twi.employeeId}}); ok(r.status===403,'DGL console cannot punch TWI person: '+r.status);
  ok(!T.DB().personnel.find(p=>p.employeeId===twi.employeeId).archivedAt && T.DB().personnel.find(p=>p.employeeId===twi.employeeId).position==='Instructor I','TWI record untouched');
  r=await call('hrmo',{action:'clear-logs',body:{start:'2026-01-01',end:'2026-12-31',confirm:true}}); ok(r.status===200,'DGL clear logs');
  ok(T.DB().attendance.length>=1,'DGL clear-logs did not delete TWI attendance ('+T.DB().attendance.length+')');
  r=await call('users'); ok(r.status===403,'hr officer cannot list users');
  r=await call('database',{action:'backup'}); ok(r.status===403,'hr cannot back up db');
  r=await call('kiosks'); ok(r.status===403,'hr cannot manage kiosks');

  // Viewer
  await login('view.sen@x.ph',PW);
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30'}}); ok(r.status===200 && r.data.people.length===0 && r.data.campus==='SEN','viewer reads own campus only');
  r=await call('hrmo',{action:'save-person',body:person({homeCampusId:'SEN'})}); ok(r.status===403,'viewer cannot write');

  // Campus admin DMG: delegated account management
  await login('admin.dmg@x.ph',PW);
  r=await call('users'); 
  ok(r.status===200 && r.data.users.every(u=>!u.roles.includes('super_admin')) && r.data.users.some(u=>u.email==='multi@x.ph') && !r.data.users.some(u=>u.email==='hr.twi@x.ph'),'DMG admin sees only DMG-overlapping, non-super accounts: '+r.data.users.map(u=>u.email));
  ok(r.data.users.find(u=>u.email==='multi@x.ph').manageable===false,'multi-campus account not manageable by DMG admin');
  ok(JSON.stringify(r.data.assignableRoles)==='["hr_officer","viewer"]','assignable roles');
  r=await mk('new.dmg@x.ph',['hr_officer'],['DMG']); ok(r.status===200,'DMG admin creates DMG hr');
  r=await mk('x1@x.ph',['hr_officer'],['TWI']); ok(r.status===403,'DMG admin cannot create TWI account');
  r=await mk('x2@x.ph',['hr_officer'],['DMG','TWI']); ok(r.status===403,'DMG admin cannot create cross-campus account');
  r=await mk('x3@x.ph',['admin'],['DMG']); ok(r.status===403,'DMG admin cannot mint admin');
  r=await mk('x4@x.ph',['super_admin'],[]); ok(r.status===403,'DMG admin cannot mint super');
  const root=T.DB().users.find(u=>u.email==='root@isufst.edu.ph');
  const twiHr=T.DB().users.find(u=>u.email==='hr.twi@x.ph');
  const multi=T.DB().users.find(u=>u.email==='multi@x.ph');
  const newDmg=T.DB().users.find(u=>u.email==='new.dmg@x.ph');
  r=await call('users',{action:'reset-password',body:{id:root.id,password:'hackedpassword1'}}); ok(r.status===404,'cannot reset super: '+r.status);
  r=await call('users',{action:'reset-password',body:{id:twiHr.id,password:'hackedpassword1'}}); ok(r.status===404,'cannot reset other-campus user: '+r.status);
  r=await call('users',{action:'set-disabled',body:{id:multi.id,disabled:true}}); ok(r.status===403,'cannot disable multi-campus user: '+r.status);
  r=await call('users',{action:'set-access',body:{id:newDmg.id,roles:['hr_officer'],campusIds:['DMG','TWI']}}); ok(r.status===403,'cannot expand user into other campus');
  r=await call('users',{action:'set-access',body:{id:newDmg.id,roles:['admin'],campusIds:['DMG']}}); ok(r.status===403,'cannot promote to admin');
  r=await call('users',{action:'set-access',body:{id:newDmg.id,roles:['viewer'],campusIds:['DMG']}}); ok(r.status===200,'can change role within campus');
  r=await call('users',{action:'set-access',body:{id:newDmg.id,roles:['viewer'],campusIds:[]}}); ok(r.status===400,'cannot leave account without campus');
  r=await call('users',{action:'reset-password',body:{id:newDmg.id,password:'anotherpass123'}}); ok(r.status===200,'reset password of own-campus user');
  const self=T.DB().users.find(u=>u.email==='admin.dmg@x.ph');
  r=await call('users',{action:'set-access',body:{id:self.id,roles:['super_admin'],campusIds:[]}}); ok(r.status===403||r.status===404,'cannot self-escalate: '+r.status);
  r=await call('database',{action:'backup'}); ok(r.status===403,'campus admin cannot download full DB backup');
  r=await call('campuses'); ok(r.status===200 && r.data.campuses.length===1 && r.data.campuses[0].id==='DMG','campus overview scoped');
  r=await call('campuses',{action:'rename',body:{id:'DMG',name:'X'}}); ok(r.status===403,'campus admin cannot rename campus');
  // kiosks
  r=await call('kiosks',{action:'create',body:{name:'K',location:'L',campusId:'TWI'}}); ok(r.status===403,'DMG admin cannot create TWI kiosk');
  r=await call('kiosks',{action:'create',body:{name:'K',location:'L'}}); ok(r.status===200,'DMG admin creates kiosk defaulting to own campus');
  ok(T.DB().kiosks.at(-1).campusId==='DMG','kiosk campus DMG');

  // Super: everything, campuses, kiosks cross-campus
  await login('root@isufst.edu.ph',PW);
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30'}}); ok(r.data.people.length===2 && r.data.campuses.length===5 && r.data.campus==='all','super sees all');
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30',campus:'TWI'}}); ok(r.data.people.length===1,'super can filter by campus');
  r=await call('campuses',{action:'rename',body:{id:'SEN',name:'San Enrique Campus (Main)'}}); ok(r.status===200 && T.DB().campuses.find(c=>c.id==='SEN').updatedAt,'super renames campus');
  r=await call('hrmo',{action:'save-person',body:person({employeeId:twi.employeeId,homeCampusId:'POB'})}); ok(r.status===200 && T.DB().personnel.find(p=>p.employeeId===twi.employeeId).homeCampusId==='POB','super transfers person between campuses');
  r=await call('hrmo',{action:'save-person',body:person({homeCampusId:'POB'})}); ok(r.status===400,'transfer target duplicate check applies');
  r=await call('users',{action:'set-access',body:{id:multi.id,roles:['hr_officer'],campusIds:['SEN','POB']}}); ok(r.status===200,'super sets campuses');
  r=await call('database',{action:'backup'}); ok(r.status===200,'super can back up');
  r=await call('users'); ok(r.data.users.every(u=>u.manageable),'super manages all');
  // last super protection still works
  const supers=T.DB().users.filter(u=>u.roles.includes('super_admin'));
  ok(supers.length===2,'2 supers');

  // IDs: sequences per campus; legacy key for DMG
  r=await call('hrmo',{action:'save-person',body:person({lastName:'A1',homeCampusId:'DMG'})});
  r=await call('hrmo',{action:'save-person',body:person({lastName:'A2',homeCampusId:'DMG'})});
  const y=new Date().getUTCFullYear();
  ok(T.DB().idSequences[`${y}-ADM`]===2,'DMG legacy sequence key: '+JSON.stringify(T.DB().idSequences));
  ok(T.DB().personnel.some(p=>p.employeeId===`DMG-${String(y).slice(-2)}-ADM-0002`),'DMG ids continue');
  ok(T.DB().idSequences[`TWI-${y}-ADM`]===1,'TWI separate sequence');

  // duplicate-email login tolerance
  const D=T.DB();
  const {hashSecret}= {};
  r=await call('auth',{action:'logout',body:{}});
  // craft duplicates via API-created users bypass: push raw
  const base=D.users.find(u=>u.email==='hr.dgl@x.ph');
  const alt=JSON.parse(JSON.stringify(base)); alt.id=crypto.randomUUID(); alt.createdAt=base.createdAt+5; 
  // give alt a different password by resetting via API as super then copying hash
  await login('root@isufst.edu.ph',PW);
  const reset=await call('users',{action:'reset-password',body:{id:base.id,password:'secondpassword9'}});
  alt.passwordHash=T.DB().users.find(u=>u.id===base.id).passwordHash; // alt has new pw
  T.DB().users.find(u=>u.id===base.id).passwordHash=(await (async()=>{ // restore base to PW by creating temp user
     await call('users',{action:'create',body:{email:'tmp@x.ph',name:'t',password:PW,roles:['viewer'],campusIds:['DMG']}}); return T.DB().users.find(u=>u.email==='tmp@x.ph').passwordHash;})());
  T.DB().users.push(alt);
  let l1=await login('hr.dgl@x.ph',PW); ok(l1.status===200,'dup email: first account password works');
  let l2=await login('hr.dgl@x.ph','secondpassword9'); ok(l2.status===200,'dup email: second account password works');
  let l3=await login('hr.dgl@x.ph','wrongpassword99'); ok(l3.status===401,'dup email: wrong password rejected');
  await login('root@isufst.edu.ph',PW);
  r=await call('users'); ok(r.data.users.filter(u=>u.email==='hr.dgl@x.ph').every(u=>u.duplicateEmail),'duplicates flagged');
  r=await mk('HR.DGL@x.ph',['viewer'],['DGL']); ok(r.status===409,'cannot create another duplicate email');

  // migration: legacy user without campusIds; same-name people in different campuses survive a reload/normalize
  const legacy={id:crypto.randomUUID(),email:'old@x.ph',name:'Old',passwordHash:null,roles:['hr_officer'],failedAttempts:0,lockedUntil:null,disabledAt:null,createdAt:1};
  T.DB().users.push(legacy);
  T.DB().personnel.push({employeeId:'LEGACY-1',identityKey:'x|y|z',firstName:'Juan',lastName:'Dela Cruz',middleInitial:'A.',department:'ADM',position:'P',category:'STAFF',email:'',archivedAt:null,createdAt:2});
  T.DB().personnel.push({employeeId:'LEGACY-2',identityKey:'x|y|z',firstName:'Juan',lastName:'Dela Cruz',middleInitial:'A.',department:'ADM',position:'P',category:'STAFF',email:'',archivedAt:null,homeCampusId:'SEN',createdAt:3});
  await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-02'}}); // triggers save? GET with dirty? force save via harmless POST
  await call('kiosks',{action:'set-override-pin',body:{pin:'123456'}});
  T.resetDB();
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-30'}});
  const d2=T.DB();
  ok(d2.users.find(u=>u.email==='old@x.ph').campusIds.join()==='DMG','legacy non-super user migrated to DMG');
  ok(d2.personnel.find(p=>p.employeeId==='LEGACY-1').homeCampusId==='DMG','legacy person defaults to DMG');
  ok(d2.personnel.some(p=>p.employeeId==='LEGACY-2'),'same-name person on another campus NOT merged');
  ok(d2.personnel.filter(p=>p.lastName==='Dela Cruz'&&p.firstName==='Juan').length>=4,'all same-name people retained: '+d2.personnel.filter(p=>p.lastName==='Dela Cruz').length);
  ok(d2.campuses.length===5,'campuses still 5 after reload');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e);process.exit(2);});
