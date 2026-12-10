require('./stubs.js');
(0,eval)(require('fs').readFileSync('./harness_core.js','utf8'));
const T=globalThis.__T;
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('  FAIL:',m))};
const call=(path,{action,query={},body,method}={})=>{const url=new URL('http://x/api/'+path);if(action)url.searchParams.set('action',action);for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);return T.route({url,method:method??(body===undefined?'GET':'POST'),body,kioskMode:false});};
const login=async(e,p='longpassword1')=>{await call('auth',{action:'logout',body:{}});return call('auth',{action:'login',body:{email:e,password:p}})};
const PW='longpassword1';
(async()=>{
  await call('auth',{action:'setup',body:{email:'root@x.ph',name:'Root',password:PW}});
  const D=()=>T.DB(); D().departments.push({code:'ADM',name:'ADM',head:''},{code:'COED',name:'COED',head:''});
  const mk=(e,roles,c)=>call('users',{action:'create',body:{email:e,name:e,password:PW,roles,campusIds:c}});
  await mk('adm.dmg@x.ph',['admin'],['DMG']); await mk('hr.dmg@x.ph',['hr_officer'],['DMG']); await mk('hr.twi@x.ph',['hr_officer'],['TWI']); await mk('view.dmg@x.ph',['viewer'],['DMG']);
  const P=(o={})=>({firstName:'Ana',lastName:'Reyes',middleInitial:'B.',department:'ADM',position:'Instructor I',category:'FACULTY',email:'',homeCampusId:'DMG',...o});
  await call('hrmo',{action:'save-person',body:P()});
  await call('hrmo',{action:'save-person',body:P({firstName:'Ben',lastName:'Cruz'})});
  await call('hrmo',{action:'save-person',body:P({firstName:'Tina',lastName:'Lim',homeCampusId:'TWI'})});
  const ana=D().personnel.find(p=>p.firstName==='Ana'), ben=D().personnel.find(p=>p.firstName==='Ben'), tina=D().personnel.find(p=>p.firstName==='Tina');

  await login('hr.dmg@x.ph');
  // ---- credits & leave ----
  let r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'vacation',dateFrom:'2026-12-07',dateTo:'2026-12-11',reason:'rest'}});
  ok(r.status===200 && r.data.request.days===5 && r.data.request.status==='pending' && /^LV-DMG-2026-0001$/.test(r.data.request.controlNo),'create leave, auto 5 working days, control no: '+JSON.stringify(r.data).slice(0,200));
  const L1=r.data.request;
  ok(r.data.request.credits===null,'no credits snapshot yet');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',dateFrom:'2026-12-10',dateTo:'2026-12-12'}}); ok(r.status===409,'overlap rejected');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',dateFrom:'2026-12-12',dateTo:'2026-12-13'}}); ok(r.status===400,'weekend-only needs manual days: '+r.status);
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'bogus',dateFrom:'2026-12-20',dateTo:'2026-12-21'}}); ok(r.status===400,'bad type');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',dateFrom:'2026-12-22',dateTo:'2026-12-21'}}); ok(r.status===400,'reverse dates');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',dateFrom:'2026-12-22',dateTo:'2026-12-22',days:2}}); ok(r.status===400,'days exceed span');
  r=await call('leave',{action:'create',body:{employeeId:tina.employeeId,kind:'leave',leaveType:'sick',dateFrom:'2026-12-22',dateTo:'2026-12-22'}}); ok(r.status===403,'cannot file for other campus: '+r.status);
  // approve without credits -> error
  r=await call('leave',{action:'decide',body:{id:L1.id,decision:'approved'}}); ok(r.status===409,'approve w/o credits blocked: '+JSON.stringify(r.data));
  r=await call('leave',{action:'set-credits',body:{employeeId:ana.employeeId,asOf:'2026-11-30',vacation:3,sick:10}}); ok(r.status===200,'set credits');
  r=await call('leave',{action:'decide',body:{id:L1.id,decision:'approved'}}); ok(r.status===409 && /Insufficient/.test(r.data.error||r.data.message||JSON.stringify(r.data)),'insufficient credits: '+JSON.stringify(r.data));
  r=await call('leave',{action:'decide',body:{id:L1.id,decision:'approved',daysWithPay:3,daysWithoutPay:1}}); ok(r.status===400,'pay+without must equal days');
  r=await call('leave',{action:'decide',body:{id:L1.id,decision:'approved',daysWithPay:3,daysWithoutPay:2,recommendation:'approval'}}); 
  ok(r.status===200 && r.data.request.status==='approved' && r.data.request.deducted.days===3,'approve 3 paid + 2 unpaid');
  ok(D().leaveCredits[0].vacation===0 && D().leaveCredits[0].sick===10,'credits deducted from vacation only');
  ok(r.data.request.credits.vacation===3,'snapshot is pre-deduction');
  r=await call('leave',{action:'update',body:{id:L1.id,leaveType:'vacation',dateFrom:'2026-12-07',dateTo:'2026-12-08'}}); ok(r.status===409,'cannot edit decided');
  r=await call('leave',{action:'cancel',body:{id:L1.id,reason:'changed plans'}}); ok(r.status===200 && D().leaveCredits[0].vacation===3,'cancel restores credits');
  r=await call('leave',{action:'cancel',body:{id:L1.id}}); ok(r.status===409,'cannot cancel twice');
  // sick leave deducts sick; mandatory deducts vacation; maternity none
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',leaveDetail:'hospital',detailText:'flu',dateFrom:'2026-12-14',dateTo:'2026-12-15'}});
  const L2=r.data.request; ok(r.status===200 && r.data.request.credits.sick===10,'sick leave w/ detail; fresh credit snapshot');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',leaveDetail:'abroad',dateFrom:'2026-12-30',dateTo:'2026-12-30'}}); ok(r.status===400,'detail not valid for type');
  r=await call('leave',{action:'update',body:{id:L2.id,leaveType:'sick',leaveDetail:'outpatient',detailText:'checkup',dateFrom:'2026-12-14',dateTo:'2026-12-16'}}); ok(r.status===200 && r.data.request.days===3,'edit pending');
  r=await call('leave',{action:'decide',body:{id:L2.id,decision:'approved'}}); ok(r.status===200 && D().leaveCredits[0].sick===7,'sick deducted 3');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'maternity',dateFrom:'2027-01-04',dateTo:'2027-01-08'}});
  r=await call('leave',{action:'decide',body:{id:r.data.request.id,decision:'approved'}}); ok(r.status===200 && D().leaveCredits[0].sick===7 && D().leaveCredits[0].vacation===3,'maternity: no deduction');
  // disapprove requires reason
  r=await call('leave',{action:'create',body:{employeeId:ben.employeeId,kind:'leave',leaveType:'vacation',dateFrom:'2026-12-14',dateTo:'2026-12-14'}}); const L3=r.data.request;
  r=await call('leave',{action:'decide',body:{id:L3.id,decision:'disapproved'}}); ok(r.status===400,'disapprove needs reason');
  r=await call('leave',{action:'decide',body:{id:L3.id,decision:'disapproved',disapprovedReason:'exigency of service'}}); ok(r.status===200 && r.data.request.status==='disapproved','disapproved');
  ok(r.data.request.controlNo==='LV-DMG-2026-0004'||/^LV-DMG-2026-\d{4}$/.test(r.data.request.controlNo),'control no format '+r.data.request.controlNo);
  // LWOP
  r=await call('leave',{action:'create',body:{employeeId:ben.employeeId,kind:'lwop',dateFrom:'2027-02-01',dateTo:'2027-02-05'}}); ok(r.status===400,'LWOP requires reason');
  r=await call('leave',{action:'create',body:{employeeId:ben.employeeId,kind:'lwop',dateFrom:'2027-02-01',dateTo:'2027-02-05',reason:'family matters',commutation:'requested'}});
  const W1=r.data.request; ok(r.status===200 && /^LW-DMG-2026-0001$/.test(W1.controlNo) && W1.leaveType==='lwop' && W1.commutation==='not_requested','LWOP created, own sequence');
  r=await call('leave',{action:'decide',body:{id:W1.id,decision:'approved',daysWithPay:5}}); ok(r.status===200 && r.data.request.daysWithPay===0 && r.data.request.daysWithoutPay===5 && !r.data.request.deducted,'LWOP: all days without pay, no deduction');
  // issuance
  r=await call('leave',{action:'issue',body:{id:W1.id}}); ok(r.status===200 && r.data.issuance.copy===1 && r.data.issuance.controlNo===W1.controlNo,'issue LWOP');
  r=await call('leave',{action:'issue',body:{id:W1.id,purpose:'reprint'}}); ok(r.data.issuance.copy===2,'reissue increments copy');
  r=await call('leave',{action:'issue',body:{id:L1.id}}); ok(r.status===409,'cancelled cannot be issued');
  // listing and scope
  r=await call('leave'); ok(r.status===200 && r.data.requests.every(x=>x.campusId==='DMG') && r.data.credits.length===1,'list scoped to DMG');
  r=await call('leave',{query:{status:'pending'}}); ok(r.data.requests.every(x=>x.status==='pending'),'status filter');
  await login('hr.twi@x.ph');
  r=await call('leave'); ok(r.data.requests.length===0,'TWI hr sees no DMG leave');
  r=await call('leave',{action:'decide',body:{id:L2.id,decision:'approved'}}); ok(r.status===403,'TWI hr cannot decide DMG request: '+r.status);
  r=await call('leave',{action:'issue',body:{id:L2.id}}); ok(r.status===403,'TWI hr cannot issue DMG request');
  r=await call('leave',{action:'set-credits',body:{employeeId:ana.employeeId,vacation:99,sick:99}}); ok(r.status===403,'TWI hr cannot set DMG credits');
  r=await call('leave',{action:'create',body:{employeeId:tina.employeeId,kind:'leave',leaveType:'vacation',dateFrom:'2026-12-14',dateTo:'2026-12-14'}}); ok(r.status===200 && /^LV-TWI-2026-0001$/.test(r.data.request.controlNo),'TWI control numbers are separate: '+r.data.request?.controlNo);
  await login('view.dmg@x.ph');
  r=await call('leave'); ok(r.status===200,'viewer can read leave list');
  r=await call('leave',{action:'create',body:{employeeId:ana.employeeId,kind:'leave',leaveType:'sick',dateFrom:'2027-03-01',dateTo:'2027-03-01'}}); ok(r.status===403,'viewer cannot file');
  r=await call('e201'); ok(r.status===403,'viewer cannot see E-201');

  // ---- E-201 ----
  await login('hr.dmg@x.ph');
  r=await call('e201'); ok(r.status===200 && r.data.rows.length===2 && r.data.rows.every(x=>x.onFile===0 && x.missing===12 && x.required===12),'E-201 list: nothing on file');
  r=await call('e201',{action:'add-doc',body:{employeeId:ana.employeeId,type:'pds',refNo:'PDS-2026',docDate:'2026-01-05'}}); ok(r.status===200,'add PDS');
  await call('e201',{action:'add-doc',body:{employeeId:ana.employeeId,type:'oath'}});
  await call('e201',{action:'add-doc',body:{employeeId:ana.employeeId,type:'trainings',title:'Data privacy seminar'}});
  r=await call('e201',{action:'add-doc',body:{employeeId:ana.employeeId,type:'other'}}); ok(r.status===400,'other needs title');
  r=await call('e201',{action:'add-doc',body:{employeeId:ana.employeeId,type:'nope'}}); ok(r.status===400,'bad doc type');
  r=await call('e201',{query:{employeeId:ana.employeeId}}); ok(r.data.onFile===2 && r.data.missing.length===10 && r.data.docs.length===3 && r.data.leaves.length>=3 && r.data.credits.sick===7,'E-201 detail: 2/12 required on file (optional docs not counted)');
  const pdsDoc=r.data.docs.find(d=>d.type==='pds');
  r=await call('e201',{action:'update-doc',body:{employeeId:ana.employeeId,id:pdsDoc.id,type:'pds',refNo:'PDS-2027'}}); ok(r.status===200,'update doc');
  r=await call('e201',{action:'remove-doc',body:{employeeId:ana.employeeId,id:pdsDoc.id}}); ok(r.status===200,'remove doc (soft)');
  r=await call('e201',{query:{employeeId:ana.employeeId}}); ok(r.data.onFile===1 && D().e201Docs.some(d=>d.id===pdsDoc.id&&d.removedAt),'removed doc not counted; row retained');
  r=await call('e201',{action:'issue',body:{employeeId:ana.employeeId,purpose:'Transfer of records'}}); ok(r.status===200 && /^E201-DMG-2026-0001$/.test(r.data.issuance.controlNo) && r.data.issuance.snapshot.onFile===1,'issue E-201: '+r.data.issuance?.controlNo);
  r=await call('e201',{action:'issue',body:{employeeId:ben.employeeId}}); ok(/-0002$/.test(r.data.issuance.controlNo),'E-201 sequence increments');
  r=await call('e201',{query:{view:'issuances'}}); ok(r.data.issuances.length>=4 && r.data.issuances.some(i=>i.kind==='e201') && r.data.issuances.some(i=>i.kind==='lwop'),'issuance register');
  r=await call('e201',{query:{employeeId:tina.employeeId}}); ok(r.status===403,'cannot open other-campus E-201');
  r=await call('e201',{action:'add-doc',body:{employeeId:tina.employeeId,type:'pds'}}); ok(r.status===403,'cannot add other-campus doc');
  await login('hr.twi@x.ph'); r=await call('e201'); ok(r.data.rows.length===1 && r.data.rows[0].employeeId===tina.employeeId,'TWI sees only TWI E-201 list');

  // ---- DTR tracking ----
  await login('hr.dmg@x.ph');
  const today=T.campusNow().date;
  r=await call('dtr-tracking',{query:{period:'2026-01'}}); ok(r.status===200 && r.data.rows.length===2 && r.data.summary.pending===2 && r.data.summary.overdue===2 && r.data.rows[0].dueDate==='2026-02-05','tracking: all pending & overdue for old period; due day 5');
  r=await call('dtr-tracking',{query:{period:'2026-13'}}); ok(r.status===400,'bad period');
  r=await call('dtr-tracking',{action:'receive',body:{period:'2026-01',employeeIds:[ana.employeeId,ben.employeeId],submittedOn:'2026-02-10'}}); ok(r.status===200 && r.data.changed===2,'bulk receive');
  r=await call('dtr-tracking',{query:{period:'2026-01'}}); ok(r.data.summary.received===2 && r.data.summary.late===2 && r.data.summary.overdue===0 && r.data.rows[0].receivedByName,'received, late flagged, no longer overdue');
  r=await call('dtr-tracking',{action:'receive',body:{period:'2026-01',employeeId:ana.employeeId,submittedOn:'2999-01-01'}}); ok(r.status===400,'future submission date rejected');
  r=await call('dtr-tracking',{action:'verify',body:{period:'2026-01',employeeIds:[ana.employeeId]}}); ok(r.data.changed===1,'verify');
  r=await call('dtr-tracking',{action:'receive',body:{period:'2026-01',employeeIds:[ana.employeeId]}}); ok(r.data.changed===0 && r.data.skipped===1,'verified cannot be re-received');
  r=await call('dtr-tracking',{action:'return',body:{period:'2026-01',employeeIds:[ben.employeeId]}}); ok(r.status===400,'return needs reason');
  r=await call('dtr-tracking',{action:'return',body:{period:'2026-01',employeeIds:[ben.employeeId],reason:'Missing signature'}}); ok(r.data.changed===1,'return');
  r=await call('dtr-tracking',{query:{period:'2026-01'}}); const bb=r.data.rows.find(x=>x.employeeId===ben.employeeId);
  ok(bb.status==='returned' && bb.returnReason==='Missing signature' && bb.overdue===true && bb.history.length===2,'returned is overdue again, history kept');
  r=await call('dtr-tracking',{action:'verify',body:{period:'2026-01',employeeIds:[ben.employeeId]}}); ok(r.data.skipped===1,'cannot verify returned');
  r=await call('dtr-tracking',{action:'receive',body:{period:'2026-01',employeeIds:[ben.employeeId],submittedOn:'2026-02-12'}}); ok(r.data.changed===1,'resubmission after return');
  r=await call('dtr-tracking',{action:'receive',body:{period:'2026-01',employeeIds:[tina.employeeId]}}); ok(r.status===403,'cannot receive other-campus DTR');
  r=await call('dtr-tracking',{action:'reset',body:{period:'2026-01',employeeIds:[ben.employeeId]}}); ok(r.status===403,'hr officer cannot reset');
  r=await call('dtr-tracking',{action:'set-due-day',body:{campusId:'DMG',day:10}}); ok(r.status===403,'hr officer cannot set due day');
  await login('adm.dmg@x.ph');
  r=await call('dtr-tracking',{action:'reset',body:{period:'2026-01',employeeIds:[ben.employeeId]}}); ok(r.status===200 && r.data.changed===1,'admin can reset');
  r=await call('dtr-tracking',{action:'set-due-day',body:{campusId:'DMG',day:15}}); ok(r.status===200,'admin sets due day');
  r=await call('dtr-tracking',{action:'set-due-day',body:{campusId:'TWI',day:15}}); ok(r.status===403,'admin cannot set other campus due day');
  r=await call('dtr-tracking',{action:'set-due-day',body:{campusId:'DMG',day:31}}); ok(r.status===400,'due day range');
  r=await call('dtr-tracking',{query:{period:'2026-01'}}); ok(r.data.rows[0].dueDate==='2026-02-15' && r.data.dueDay===15 && r.data.byDepartment.length===1,'custom due day applied; department summary');
  await login('root@x.ph');
  r=await call('dtr-tracking',{query:{period:'2026-01'}}); ok(r.data.rows.length===3 && r.data.dueDay===null && r.data.campus==='all','super sees all campuses; mixed due days');
  r=await call('dtr-tracking',{query:{period:'2026-01',campus:'TWI'}}); ok(r.data.rows.length===1 && r.data.rows[0].dueDate==='2026-02-05','TWI keeps default due day');
  r=await call('dtr-tracking',{action:'receive',body:{period:'2026-01',employeeIds:[]}}); ok(r.status===400,'empty selection');

  // sync normalisation keeps new tables
  const snap=JSON.parse(JSON.stringify(D()));
  const cleaned=T.syncClean(snap);
  ok(cleaned.leaveRequests.length===D().leaveRequests.length && cleaned.dtrSubmissions.length===D().dtrSubmissions.length && cleaned.e201Docs.length===D().e201Docs.length && cleaned.issuances.length===D().issuances.length && cleaned.leaveCredits.length===1,'syncClean preserves new tables');
  const diff=T.syncDiff(T.syncClean({}),cleaned); ok(Object.keys(diff.upserts).includes('leaveRequests') && Object.keys(diff.upserts).includes('dtrSubmissions'),'new tables sync as upserts');
  // settings accept leave signatories
  r=await call('hrmo',{action:'settings',body:{campusId:'DMG',settings:{...Object.fromEntries(Object.keys((await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-02'}})).data.settings).map(k=>[k,'x']))}}}); ok(r.status===200,'leave signatories accepted by settings');
  r=await call('hrmo',{query:{start:'2026-11-01',end:'2026-11-02',campus:'DMG'}}); ok(r.data.settings.leaveHrName==='x' && 'leaveApproverPosition' in r.data.settings,'leave signatories returned');
  console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.stack);process.exit(2)});
