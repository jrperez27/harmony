import sys, json
from pw_common import *
from overlap import JS
DLG = [
 ('enroll-fingerprint','#roster',"tr:first-child button:has-text('Biometrics')",None),
 ('person-edit','#roster',"tr:first-child button:has-text('Edit')",None),
 ('leave-new','#records',"button:has-text('File leave (CSC Form 6)')",None),
 ('lwop-new','#records',"button:has-text('File LWOP')",None),
 ('leave-decide','#records',"button:has-text('Decide')",None),
 ('account-new','#roster',"button:has-text('Create account')","button:has-text('Manage accounts')"),
 ('kiosk-add','#roster',"button:has-text('Add kiosk')","button:has-text('Kiosks & locations')"),
 ('return-dtr','#tracking',"button:has-text('Return…')",None),
]
def run(html):
    bad=0
    with sync_playwright() as p:
        b,page=boot(p, html)
        page.evaluate("""async()=>{const T=globalThis.__T;const p=T.DBget().personnel[0];await T.api2('leave',{action:'create',body:{employeeId:p.employeeId,kind:'leave',leaveType:'vacation',dateFrom:'2027-02-01',dateTo:'2027-02-03'}}).catch(()=>{});}""")
        for (w,h) in [(1366,768),(1024,768),(390,844)]:
            page.set_viewport_size({'width':w,'height':h}); page.wait_for_timeout(300)
            for name,hash_,btn,pre in DLG:
                page.evaluate("location.hash='#analytics'"); page.wait_for_timeout(250)
                page.evaluate(f"location.hash='{hash_}'"); page.wait_for_timeout(700)
                try:
                    if pre: page.click(pre); page.wait_for_timeout(700)
                    page.locator(btn).first.click(); page.wait_for_timeout(900)
                except Exception as e:
                    print(f'{w}x{h} {name:20s} could not open: {str(e)[:50]}'); continue
                r=page.evaluate(JS)
                n=len(r['overlaps'])+len(r['clipped'])+len(r['textOver'])+(1 if r['hscroll']>2 else 0); bad+=n
                print(f"{w}x{h:<4} {name:20s} controls={r['count']:3d} overlaps={len(r['overlaps'])} clipped={len(r['clipped'])} textOver={len(r['textOver'])} hscroll={r['hscroll']}"+('  <-- '+'; '.join(' x '.join(o[:2]) for o in r['overlaps'][:2]) if r['overlaps'] else '')+('  CLIP '+'; '.join(c[0]+' '+c[1][:30] for c in r['clipped'][:2]) if r['clipped'] else ''))
                page.screenshot(path=f'/tmp/shots/dlg_{w}x{h}_{name}.png')
                page.keyboard.press('Escape'); page.wait_for_timeout(250)
        b.close()
    print('DIALOG ISSUES:',bad)
run(sys.argv[1])
