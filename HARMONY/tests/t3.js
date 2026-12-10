require('./fakedom.js');
(0,eval)(require('fs').readFileSync('./ui_core.js','utf8'));
const U=globalThis.__U;
const txt=n=>n.textContent.replace(/\s+/g,' ');
const call=(p,o={})=>{const url=new URL('http://x/api/'+p);if(o.action)url.searchParams.set('action',o.action);return U.route({url,method:o.body?'POST':'GET',body:o.body,kioskMode:false});};
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
(async()=>{
  await call('auth',{action:'setup',body:{email:'root@x.ph',name:'R',password:'longpassword1'}});
  U.DBget().departments.push({code:'ADM',name:'ADM',head:''});
  for(const [e,r,c] of [['admin.dmg@x.ph',['admin'],['DMG']],['hr.twi@x.ph',['hr_officer'],['TWI']],['hr.multi@x.ph',['hr_officer'],['TWI','DGL']]])
    await call('users',{action:'create',body:{email:e,name:e,password:'longpassword1',roles:r,campusIds:c}});
  await call('hrmo',{action:'save-person',body:{firstName:'A',lastName:'B',middleInitial:'',department:'ADM',position:'P',category:'STAFF',email:'',homeCampusId:'TWI'}});
  // wire app-level auth
  U.S.user=(await U.auth2.me());
  ok(U.S.user.allCampuses===true,'S.user from me() has allCampuses');
  await U.refresh(); ok(U.S.data.campuses.length===5,'refresh gets 5 campuses');
  const sw=U.campusSwitcher(); ok(sw && txt(sw).includes('Campus'),'switcher renders for super');
  let root=U.renderUsers(); await new Promise(r=>setTimeout(r,50));
  let t=txt(root); ok(t.includes('Main Campus')&&t.includes('Dumangas')&&t.includes('Rename')&&t.includes('Campus access'),'users UI (super): '+t.slice(0,160));
  ok(t.includes('TWI')&&t.includes('TWI, DGL'),'campus access column');
  root=U.renderKioskAdmin(); await new Promise(r=>setTimeout(r,50)); ok(txt(root).includes('No kiosks yet')||txt(root).includes('Campus'),'kiosk UI renders');
  // roster
  const body=new N('div'); U.renderRoster(body,{reload:async()=>{}}); ok(txt(body).includes('Campus')&&txt(body).includes('TWI'),'roster shows campus column');
  U.personDialog(null,{reload(){}}); U.createDialog(()=>{},U.S.data.campuses,['super_admin','admin','hr_officer','viewer']);
  U.addDialog(()=>{},U.S.data.campuses);
  U.signatoryEditor('dtr');
  // campus admin
  await call('auth',{action:'logout',body:{}});
  await call('auth',{action:'login',body:{email:'admin.dmg@x.ph',password:'longpassword1'}});
  U.S.user=await U.auth2.me(); U.S.campus='all'; await U.refresh();
  ok(U.S.user.allCampuses===false && U.S.user.campusIds[0]==='DMG','campus admin identity');
  ok(txt(U.campusSwitcher()).includes('Dumangas'),'single campus tag');
  root=U.renderUsers(); await new Promise(r=>setTimeout(r,50)); t=txt(root);
  ok(!t.includes('Rename') && t.includes('Create account'),'campus admin: no rename');
  const body2=new N('div'); U.renderData(body2,{reload(){}}); ok(!txt(body2).includes('Restore from backup'),'campus admin: no DB backup panel');
  // multi-campus HR sees switcher
  await call('auth',{action:'logout',body:{}});
  await call('auth',{action:'login',body:{email:'hr.multi@x.ph',password:'longpassword1'}});
  U.S.user=await U.auth2.me(); U.S.campus='all'; await U.refresh();
  ok(U.S.data.campuses.length===2 && U.S.data.campus==='all','multi-campus HR scope');
  U.S.campus='TWI'; await U.refresh(); ok(U.S.data.people.length===1,'switch to TWI');
  U.S.campus='DGL'; await U.refresh(); ok(U.S.data.people.length===0,'switch to DGL');
  console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.stack);process.exit(2)});
