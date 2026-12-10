import json, sys, time, urllib.request
from playwright.sync_api import sync_playwright
BR='http://localhost:8787'
def bridge(path, data=None):
    req=urllib.request.Request(BR+path, data=json.dumps(data).encode() if data is not None else None, headers={'Content-Type':'application/json'}, method='POST' if data is not None else 'GET')
    return json.loads(urllib.request.urlopen(req, timeout=20).read())
def place(f): return bridge('/__place', {'finger': f})
SEED = open('browser_base.py').read().split('SEED = r"""')[1].split('"""')[0]
res=[]
def check(name, cond, extra=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ')+name+(' | '+str(extra) if extra and not cond else ''))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']); ctx=b.new_context(viewport={'width':1366,'height':768}); page=ctx.new_page()
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
    page.goto('http://localhost:8080/test.html'); page.wait_for_function('globalThis.__T'); page.wait_for_timeout(500)
    page.evaluate(SEED)
    page.evaluate("""localStorage.setItem('isufst-dtr-fp-scanner-v1', JSON.stringify({driver:'bridge', url:'http://localhost:8787', quality:50}))""")
    page.reload(); page.wait_for_function('globalThis.__T'); page.wait_for_timeout(800)
    page.click('#startup-splash'); 
    try: page.click('#startup-splash', timeout=1500)
    except Exception: pass
    page.wait_for_selector('#startup-splash', state='detached', timeout=30000); page.wait_for_timeout(800)
    people=page.evaluate("globalThis.__T.DBget().personnel.slice(0,4).map(p=>({id:p.employeeId,n:p.lastName}))"); print('people',people)
    # ---- 1) enrollment through the real dialog (UI) ----
    page.evaluate("location.hash='#roster'"); page.wait_for_timeout(900)
    btns=page.evaluate("[...document.querySelectorAll('.hr-table tbody tr:first-child button')].map(b=>b.textContent.trim())"); print('roster row buttons:',btns)
    idx=[i for i,x in enumerate(btns) if 'iometric' in x][0]
    page.click(f".hr-table tbody tr:first-child button >> nth={idx}"); page.wait_for_timeout(900)
    check('enroll dialog opens on Fingerprint tab by default', page.evaluate("document.querySelector('.hr-segment button[aria-pressed=true]')?.innerText")=='Fingerprint')
    check('fingerprint view visible, face/palm hidden', page.is_visible('.hr-fp-panel') and not page.is_visible('.hr-video'))
    page.screenshot(path='/tmp/shots/enroll_fp.png')
    # consent unchecked -> error
    page.click("button:has-text('Capture 3 fingerprint samples')"); page.wait_for_timeout(500)
    check('consent required before capture', 'consent' in page.inner_text('body').lower() and not page.evaluate("globalThis.__T.DBget().enrollments.some(e=>e.method==='fingerprint')"))
    page.check('.hr-enroll-top input[type=checkbox]'); place('ana')
    page.click("button:has-text('Capture 3 fingerprint samples')")
    page.wait_for_function("document.querySelector('.hr-enroll-foot')?.innerText.includes('enrolled from')", timeout=30000)
    check('3-sample enrollment completes through the UI', True); print('   ->', page.inner_text('.hr-enroll-foot')[:140])
    enr=page.evaluate("globalThis.__T.DBget().enrollments.filter(e=>e.method==='fingerprint').map(e=>({id:e.employeeId,fingers:e.template.fingers.map(f=>f.finger+':'+f.samples.length)}))"); print('   stored:',enr)
    check('enrollment stored: 1 finger x 3 samples', len(enr)==1 and enr[0]['fingers']==['R2:3'])
    # same finger for another person is refused (dedupe) - API
    r=page.evaluate("""async (id)=>{try{await globalThis.__T.api2('personnel',{action:'enroll',body:{employeeId:id,method:'fingerprint',finger:'R2',template:window.__s,algorithm:'fp-minutiae-v1',consent:true}});return 'ok'}catch(e){return e.message}}""", people[1]['id']) if False else None
    page.click("button:has-text('Close')"); page.wait_for_timeout(300); place(None)
    # enroll two more people via API with other virtual fingers
    ENROLL_JS = """async ([id,t])=>{try{await globalThis.__T.api2('personnel',{action:'enroll',body:{employeeId:id,method:'fingerprint',finger:'R2',template:t,algorithm:'fp-minutiae-v1',consent:true}});return 'ok'}catch(e){return e.message}}"""
    for i,(nm) in enumerate(['ben','cora']):
        out=''
        for attempt in range(6):   # like a user: if the 3 samples disagree, capture again
            out=page.evaluate(ENROLL_JS,[people[i+1]['id'],bridge(f'/__sample?finger={nm}&n=3')['samples']])
            if out=='ok': break
        check(f'API enroll {nm}', out=='ok', out)
    # duplicate finger for a different person must be refused
    out=''
    for attempt in range(6):
        s=bridge('/__sample?finger=ana&n=3')['samples']
        out=page.evaluate("""async ([id,t])=>{try{await globalThis.__T.api2('personnel',{action:'enroll',body:{employeeId:id,method:'fingerprint',finger:'R1',template:t,algorithm:'fp-minutiae-v1',consent:true}});return 'ok'}catch(e){return e.message}}""",[people[3]['id'],s])
        if 'inconsistent' not in out: break
    check('same finger cannot be enrolled for a 2nd person', 'already enrolled' in out, out)
    # ---- 2) station: fingerprint is the default primary method; continuous scan ----
    page.evaluate("location.hash='#station'"); page.wait_for_timeout(1500)
    sel=page.evaluate("document.querySelector('.hr-segment[aria-label=\"Verification method\"] button[aria-pressed=true]')?.innerText")
    check('station default primary method = Fingerprint', sel=='Fingerprint', sel)
    order=page.evaluate("[...document.querySelectorAll('.hr-segment[aria-label=\"Verification method\"] button')].map(b=>b.innerText)"); check('method order: Fingerprint first', order[0]=='Fingerprint', order)
    page.wait_for_timeout(600); page.screenshot(path='/tmp/shots/station_fp.png')
    st=page.inner_text('.hr-fp-state'); check('scanning state shown', 'Place your finger' in st, st)
    page.click("button:has-text('AM IN')"); page.wait_for_timeout(300)
    place('ben')
    page.wait_for_function("document.body.innerText.includes('Verification successful')", timeout=15000)
    txt=page.evaluate("[...document.querySelectorAll('[role=status]')].map(e=>e.innerText).join(' | ')")
    check('Ben verified by fingerprint at the station', people[1]['n'] in txt, txt[:200])
    rec=page.evaluate("globalThis.__T.DBget().attendance.find(a=>a.employeeId==='%s')?.method"%people[1]['id']); check('attendance method = FINGERPRINT', rec=='FINGERPRINT', rec)
    page.screenshot(path='/tmp/shots/station_fp_ok.png')
    # cooldown 10s then unknown finger -> not recognized
    place('stranger-xyz'); page.wait_for_timeout(11500)
    page.wait_for_function("document.querySelector('.hr-fp-state')?.innerText.toLowerCase().includes('not recognized')", timeout=20000)
    check('unenrolled finger is refused with guidance', True)
    place(None)
    # ---- 3) SecuGen driver path ----
    page.evaluate("localStorage.setItem('isufst-dtr-fp-scanner-v1', JSON.stringify({driver:'secugen', url:'http://localhost:8787'}))")
    page.evaluate("location.hash='#analytics'"); page.wait_for_timeout(400); page.evaluate("location.hash='#station'"); page.wait_for_timeout(1500)
    page.click("button:has-text('AM IN')"); page.wait_for_timeout(300)
    place('cora'); page.wait_for_function("[...document.querySelectorAll('[role=status]')].some(e=>e.innerText.includes('%s'))"%people[2]['n'] , timeout=25000)
    check('SecuGen-format driver identifies Cora', True); place(None)
    # ---- 4) scanner down -> automatic fallback to Face ----
    page.evaluate("localStorage.setItem('isufst-dtr-fp-scanner-v1', JSON.stringify({driver:'bridge', url:'http://localhost:9'}))")
    page.evaluate("location.hash='#analytics'"); page.wait_for_timeout(400); page.evaluate("location.hash='#station'"); page.wait_for_timeout(3000)
    sel=page.evaluate("document.querySelector('.hr-segment[aria-label=\"Verification method\"] button[aria-pressed=true]')?.innerText")
    msg=page.inner_text('body')
    check('scanner unreachable -> falls back to Face with explanation', sel=='Face' and 'switched to Face' in msg, (sel, msg[msg.find('Fingerprint scanner'):][:200]))
    page.screenshot(path='/tmp/shots/station_fp_fallback.png')
    # ---- 5) settings Test scanner button ----
    page.evaluate("localStorage.setItem('isufst-dtr-fp-scanner-v1', JSON.stringify({driver:'bridge', url:'http://localhost:8787'}))")
    page.evaluate("location.hash='#analytics'"); page.wait_for_timeout(400); page.evaluate("location.hash='#station'"); page.wait_for_timeout(1500)
    page.click('.hr-fp-settings summary'); place('ana'); page.click("button:has-text('Test scanner')"); page.wait_for_timeout(1200)
    t=page.inner_text('.hr-fp-settings'); check('Test scanner reports minutiae count', 'minutiae' in t and 'Scanner OK' in t, t[-160:]); place(None)
    page.screenshot(path='/tmp/shots/station_fp_settings.png')
    print('page errors:', [e for e in errs if 'favicon' not in e][:4])
    b.close()
print(f"\n{sum(res)}/{len(res)} passed"); sys.exit(0 if all(res) else 1)
