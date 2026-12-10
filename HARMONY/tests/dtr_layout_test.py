# Individual DTR (CSC Form 48): header/certification/signatory once, logs table in two columns, one page per employee. Needs Chromium via Playwright.
import sys, subprocess
from pw_common import *
from pypdf import PdfReader
HTML = sys.argv[1] if len(sys.argv) > 1 else 'test.html'
M = {'top': '8mm', 'bottom': '8mm', 'left': '8mm', 'right': '8mm'}
res = []
def check(name, cond, extra=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + (' | ' + str(extra) if not cond and extra else ''))
SEED = """async()=>{const T=globalThis.__T;const D=T.DBget();const fac=D.personnel.filter(x=>x.category==='FACULTY').slice(0,3);D.attendance=[];
  for(const per of fac){for(let d=1;d<=31;d++){const date='2026-10-'+String(d).padStart(2,'0');const wd=new Date(date+'T00:00:00Z').getUTCDay();if(wd===0||wd===6)continue;
    D.attendance.push({id:crypto.randomUUID(),employeeId:per.employeeId,date,amIn:470+d%7,amOut:720,pmIn:780,pmOut:1020-(d%5===0?30:0),otIn:null,otOut:null,method:'FINGERPRINT',updatedAt:Date.now()});}}
  T.S.start='2026-10-01';T.S.end='2026-10-31';await T.refresh();T.drawMain();return fac.map(x=>x.employeeId)}"""
def pdf(page, fmt, name):
    path = f'/tmp/shots/{name}.pdf'; page.pdf(path=path, format=fmt, print_background=True, margin=M); return PdfReader(path)
with sync_playwright() as p:
    b, page = boot(p, HTML, 1366, 900)
    ids = page.evaluate(SEED); page.evaluate("location.hash='#dtr'"); page.wait_for_timeout(900); page.evaluate("globalThis.__T.drawMain()"); page.wait_for_timeout(500)
    # structure
    logs = page.evaluate("document.querySelectorAll('.hr-csc48 .hr-csc48-logs > .hr-csc48-log').length"); check('logs table is rendered twice', logs == 2, logs)
    check('only one header and one certification', page.evaluate("[document.querySelectorAll('.hr-csc48 .hr-csc-form-label').length, document.querySelectorAll('.hr-csc48 .hr-certification').length]") == [1, 1])
    check('each logs table has 31 day rows', page.evaluate("[...document.querySelectorAll('.hr-csc48 .hr-csc-table tbody tr')].length") == 62)
    check('screen: logs in two columns on a wide window', page.evaluate("getComputedStyle(document.querySelector('.hr-csc48-logs')).gridTemplateColumns.split(' ').length") == 2)
    sig = page.evaluate("[...document.querySelectorAll('.hr-csc48 .hr-signature')].map(e=>e.innerText.replace(/\\s+/g,' '))")
    check('exactly one signatory block', len(sig) == 1, sig)
    check('the "Approved" signatory is gone', not any('Approved' in s for s in sig), sig)
    check('the remaining signatory is "Verified as to prescribed office hours"', len(sig) == 1 and 'Verified as to prescribed office hours' in sig[0])
    # print: single page on common paper sizes, with real margins
    for fmt in ['A4', 'Letter', 'Legal']:
        r = pdf(page, fmt, 'dtr_' + fmt); check(f'prints on ONE {fmt} page (31-day month)', len(r.pages) == 1, len(r.pages))
        t = r.pages[0].extract_text(); check(f'{fmt}: single header/signatory, logs twice', t.count('Civil Service Form No. 48') == 1 and t.count('Verified as to prescribed office hours') == 1 and t.count('SIGNATURE OF PERSONNEL') == 1 and t.count('TOTAL:') == 2)
        check(f'{fmt}: no "Approved:" text printed', 'Approved:' not in t)
    # long text + 28-day month
    page.evaluate("""()=>{const T=globalThis.__T;const D=T.DBget();const per=D.personnel.find(x=>x.employeeId===T.S.data.people[0].employeeId);per.lastName='AAA DELOS SANTOS-VILLANUEVA-MONTEMAYOR';per.firstName='MARIA CRISTINA ELIZABETH';
      D.reportSettings['signatories:DMG']={cscVerifierName:'DR. ALEXANDRA CHRISTINE FERNANDEZ-RODRIGUEZ, PhD, CPA',cscVerifierPosition:'Campus Human Resource Management Officer and Records Custodian'};}""")
    page.evaluate("globalThis.__T.refresh().then(()=>globalThis.__T.drawMain())"); page.wait_for_timeout(600)
    check('very long name + signatory still one Letter page', len(pdf(page, 'Letter', 'dtr_long').pages) == 1)
    page.evaluate("""async()=>{const T=globalThis.__T;T.S.start='2027-02-01';T.S.end='2027-02-28';await T.refresh();T.drawMain();}"""); page.wait_for_timeout(500)
    check('28-day month prints on one Letter page', len(pdf(page, 'Letter', 'dtr_feb').pages) == 1)
    page.evaluate("""async()=>{const T=globalThis.__T;T.S.start='2026-10-01';T.S.end='2026-10-31';await T.refresh();T.drawMain();}"""); page.wait_for_timeout(400)
    # tablet width stacks, no sideways scroll
    page.set_viewport_size({'width': 1024, 'height': 800}); page.wait_for_timeout(500)
    check('screen: stacks to one column below 1180px', page.evaluate("getComputedStyle(document.querySelector('.hr-csc48-logs')).gridTemplateColumns.split(' ').length") == 1)
    check('screen: no sideways scroll at 1024px', page.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 2)
    check('screen: keeps the 13px minimum font', page.evaluate("parseFloat(getComputedStyle(document.querySelector('.hr-csc48-log .hr-csc-table tbody td')).fontSize)") >= 13)
    page.set_viewport_size({'width': 1366, 'height': 900})
    # signatory editor
    page.evaluate("location.hash='#dtr'"); page.wait_for_timeout(500)
    page.locator('.hr-signatory-editor summary').first.click(); page.wait_for_timeout(300)
    labs = page.evaluate("[...document.querySelectorAll('.hr-signatory-editor .hr-field > span')].map(e=>e.innerText)")
    check('signatory editor lists only the Verifier (no Approver)', any('Verifier' in l for l in labs) and not any('Approver' in l for l in labs), labs)
    # bulk print: one page per employee, two copies each
    page.evaluate("globalThis.__T.drawMain()"); page.wait_for_timeout(400)
    page.locator("label:has-text('Classification') select").select_option('FACULTY'); page.wait_for_timeout(600)
    for fmt in ['A4', 'Letter']:
        page.evaluate("window.print=()=>{}"); page.locator('.hr-actions button', has_text='Print Class DTRs').first.click(); page.wait_for_timeout(600)
        r = pdf(page, fmt, 'dtr_bulk_' + fmt); check(f'bulk print: 3 employees -> 3 {fmt} pages, one DTR each', len(r.pages) == 3 and all(pg.extract_text().count('Civil Service Form No. 48') == 1 for pg in r.pages), len(r.pages))
    b.close()
print(f'\n{sum(res)}/{len(res)} passed'); sys.exit(0 if all(res) else 1)
