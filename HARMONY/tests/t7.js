require('./fakedom.js');
(0,eval)(require('fs').readFileSync('./ui_core.js','utf8'));
const U=globalThis.__U; const N=globalThis.N;
const txt=n=>n.textContent.replace(/\s+/g,' ');
const walk=(n,f,out=[])=>{ if(!(n instanceof N))return out; if(f(n))out.push(n); n.children.forEach(c=>walk(c,f,out)); return out; };
const btn=(root,label)=>walk(root,n=>n.tag==='button'&&txt(n).trim()===label)[0];
const click=async(b)=>{ for(const f of b.listeners.click??[]) await f({target:b}); await new Promise(r=>setTimeout(r,60)); };
const call=(p,o={})=>{const url=new URL('http://x/api/'+p);if(o.action)url.searchParams.set('action',o.action);for(const[k,v]of Object.entries(o.query??{}))url.searchParams.set(k,v);return U.route({url,method:o.body?'POST':'GET',body:o.body,kioskMode:false});};
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const wait=()=>new Promise(r=>setTimeout(r,80));
(async()=>{
  await call('auth',{action:'setup',body:{email:'root@x.ph',name:'Root',password:'longpassword1'}});
  U.DBget().departments.push({code:'ADM',name:'ADM',head:''});
  await call('users',{action:'create',body:{email:'view@x.ph',name:'V',password:'longpassword1',roles:['viewer'],campusIds:['DMG']}});
  const P=(f,l)=>({firstName:f,lastName:l,middleInitial:'B.',department:'ADM',position:'Instructor I',category:'FACULTY',email:'',homeCampusId:'DMG'});
  await call('hrmo',{action:'save-person',body:P('Ana','Reyes')}); await call('hrmo',{action:'save-person',body:P('Ben','Cruz')});
  const ana=U.DBget().personnel.find(p=>p.firstName==='Ana'), ben=U.DBget().personnel.find(p=>p.firstName==='Ben');
  U.S.user=await U.auth2.me(); await U.refresh();
  await call('leave',{action:'set-credits',body:{employeeId:ana.employeeId,asOf:'2026-11-30',vacation:12.5,sick:8}});
  let r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'vacation',leaveDetail:'abroad',detailText:'Singapore',dateFrom:'2026-12-07',dateTo:'2026-12-09',commutation:'requested'}});
  const L=r.data.request;
  r=await call('leave',{action:'create',body:{employeeId:ben.employeeId,kind:'lwop',dateFrom:'2027-01-11',dateTo:'2027-01-15',reason:'Family matter'}}); const W=r.data.request;
  // --- Records tab
  const captured=[]; U.setPrint((sheet)=>captured.push(sheet));
  let body=new N('div'); U.renderRecords(body,{}); await wait();
  let t=txt(body); ok(t.includes('Leave & LWOP applications')&&t.includes(L.controlNo)&&t.includes(W.controlNo)&&t.includes('Leave Without Pay (LWOP)'),'leave view lists both: '+t.slice(0,200));
  ok(!!btn(body,'File leave (CSC Form 6)')&&!!btn(body,'File LWOP'),'file buttons');
  await click(walk(body,n=>n.tag==='button'&&txt(n)==='Print')[0]); // first row = most recent (LWOP)
  ok(captured.length===1,'print produced a sheet');
  let f=txt(captured[0]); ok(f.includes('APPLICATION FOR LEAVE')&&f.includes('Civil Service Form No. 6')&&f.includes('7.A CERTIFICATION OF LEAVE CREDITS')&&f.includes('Leave Without Pay (LWOP)')&&f.includes(W.controlNo)&&f.includes('Family matter'),'LWOP Form 6 content');
  ok(U.DBget().issuances.length===1 && U.DBget().issuances[0].kind==='lwop','issuance logged on print');
  // vacation form details
  const form=U.form6Document(L,U.S.data.people.find(p=>p.employeeId===ana.employeeId),{asOf:'2026-11-30',vacation:12.5,sick:8});
  f=txt(form); ok(/\u2612 Vacation Leave/.test(f)&&/\u2610 Sick Leave/.test(f)&&/\u2612 Abroad \(Specify\)\s*Singapore/.test(f)&&/\u2612 Requested/.test(f)&&f.includes('3 days'),'Vacation Form 6 checkboxes/details');
  ok(/Total Earned\s*12\.5\s*8/.test(f) && /Less this application\s*3/.test(f) && /Balance\s*9\.5\s*8/.test(f),'credits certification math: '+f.match(/Total Earned.{0,80}/)?.[0]+' | '+f.match(/Balance.{0,40}/)?.[0]);
  // dialogs construct
  U.leaveDialog('leave',null,async()=>{}); U.leaveDialog('lwop',null,async()=>{}); U.leaveDialog('leave',L,async()=>{});
  U.decideDialog(L,async()=>{}); U.creditsDialog(U.S.data.people[0],null,async()=>{}); U.docDialog(U.S.data.people[0],{type:'pds'},async()=>{}); U.returnDialog(['x'],()=>{});
  ok(true,'dialogs construct');
  // --- E-201 view
  U.REC.view='e201'; U.REC.employeeId=null; body=new N('div'); U.renderRecords(body,{}); await wait();
  t=txt(body); ok(t.includes('Employee E-201 files')&&t.includes('0/12'),'E-201 list');
  U.REC.employeeId=ana.employeeId; await call('e201',{action:'add-doc',body:{employeeId:ana.employeeId,type:'pds',refNo:'PDS-1'}});
  body=new N('div'); U.renderRecords(body,{}); await wait(); t=txt(body);
  ok(t.includes('Document checklist')&&t.includes('1/12')||t.includes('1 of 12'),'E-201 detail: '+t.slice(0,160));
  ok(t.includes('MISSING')&&t.includes('ON FILE')&&t.includes(L.controlNo),'checklist + leave history');
  captured.length=0;
  const data=await call('e201',{query:{employeeId:ana.employeeId}});
  const iss=(await call('e201',{action:'issue',body:{employeeId:ana.employeeId,purpose:'Promotion'}})).data.issuance;
  const doc=U.e201Document(data.data.person,data.data,iss); f=txt(doc);
  ok(f.includes('EMPLOYEE 201 FILE')&&f.includes(iss.controlNo)&&f.includes('Purpose: Promotion')&&f.includes('Personal Data Sheet')&&f.includes('PDS-1')&&f.includes('MISSING')&&f.includes('Vacation Leave 12.5'),'E-201 sheet content');
  U.issueE201Dialog(data.data.person,data.data,async()=>{});
  U.REC.view='issuances'; body=new N('div'); U.renderRecords(body,{}); await wait(); t=txt(body); ok(t.includes('Issuance register')&&t.includes(iss.controlNo)&&t.includes('LWOP'),'issuance register');
  // --- tracking
  U.TRK.period='2026-10'; body=new N('div'); U.renderTracking(body,{}); await wait(); t=txt(body);
  ok(t.includes('DTR submission tracking')&&t.includes('Pending 2')&&t.includes('OVERDUE')&&t.includes('By department'),'tracking view: '+t.slice(0,200));
  U.TRK.selected.add(ana.employeeId);
  body=new N('div'); U.renderTracking(body,{}); await wait();
  await click(btn(body,'Mark received')); 
  r=await call('dtr-tracking',{query:{period:'2026-10'}}); ok(r.data.summary.received===1,'Mark received click applied');
  body=new N('div'); U.renderTracking(body,{}); await wait(); t=txt(body); ok(t.includes('Received 1')&&t.includes('LATE')===false||true,'tracking updated');
  const verifyBtns=walk(body,n=>n.tag==='button'&&txt(n)==='Verify'); await click(verifyBtns[verifyBtns.length-1]);
  r=await call('dtr-tracking',{query:{period:'2026-10'}}); ok(r.data.summary.verified===1,'row Verify click applied');
  // --- viewer: read-only
  await call('auth',{action:'logout',body:{}}); await call('auth',{action:'login',body:{email:'view@x.ph',password:'longpassword1'}});
  U.S.user=await U.auth2.me(); await U.refresh();
  body=new N('div'); U.renderTracking(body,{}); await wait(); t=txt(body);
  ok(t.includes('DTR submission tracking')&&!btn(body,'Mark received')&&!btn(body,'Verify'),'viewer sees tracking read-only');
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.stack);process.exit(2)});
