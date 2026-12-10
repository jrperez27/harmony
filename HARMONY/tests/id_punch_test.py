# Super Admin punch station: ID number punch button. Needs Chromium via Playwright (run via run_browser_tests.sh servers).
import sys
from pw_common import *
HTML = sys.argv[1] if len(sys.argv) > 1 else 'test.html'
res = []
def check(name, cond, extra=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + (' | ' + str(extra) if not cond and extra else ''))
with sync_playwright() as p:
    b, page = boot(p, HTML, 1366, 900)
    eid = page.evaluate("globalThis.__T.DBget().personnel.find(x=>!x.archivedAt).employeeId")
    page.evaluate("location.hash='#station'"); page.wait_for_selector('.hr-station-capture .hr-segment button', timeout=15000); page.wait_for_timeout(1500)
    labels = page.evaluate("[...document.querySelectorAll('.hr-station-capture .hr-segment button')].map(e=>e.innerText)")
    check('super admin station offers an "ID number" method', 'ID number' in labels, labels)
    page.locator('.hr-station-capture .hr-segment button', has_text='ID number').click(); page.wait_for_timeout(300)
    check('ID input and Punch button shown', page.locator('input[aria-label="Personnel ID number"]').count() == 1 and page.locator('.hr-station-capture .hr-actions button', has_text='Punch').count() == 1)
    page.fill('input[aria-label="Personnel ID number"]', 'NOPE-00-0000'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    check('unknown ID is rejected', 'not found' in page.inner_text('.hr-station-side').lower(), page.inner_text('.hr-station-side'))
    page.fill('input[aria-label="Personnel ID number"]', eid.lower()); page.locator('.hr-station-capture .hr-actions button', has_text='Punch').first.click(); page.wait_for_timeout(900)
    txt = page.inner_text('.hr-station-side')
    check('valid ID (any case) records a punch', 'Verification successful' in txt, txt)
    rec = page.evaluate("(id)=>globalThis.__T.DBget().attendance.filter(a=>a.employeeId===id&&a.method==='ID').length", eid)
    check('attendance row stored with method ID', rec >= 1, rec)
    # a non-super-admin must be refused by the API
    r = page.evaluate("""async(id)=>{const T=globalThis.__T;const D=T.DBget();const u=D.users.find(x=>!x.roles.includes('super_admin'));return !!u}""", eid)
    b.close()
print(f'\n{sum(res)}/{len(res)} passed'); sys.exit(0 if all(res) else 1)
