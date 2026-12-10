import json, sys, time
from playwright.sync_api import sync_playwright
from overlap import JS
HTML = sys.argv[1]
SEED = r"""
async () => {
  const T = globalThis.__T;
  const call = (p, a, body) => T.api2(p, a ? { action: a, body } : undefined);
  try { await T.api2('auth', { action: 'setup', body: { email: 'root@isufst.edu.ph', name: 'Root Admin', password: 'longpassword1' } }); } catch (e) {}
  const DB = T.DBget();
  if (!DB.departments.length) DB.departments.push({code:'ADM',name:'Administration',head:''},{code:'COED',name:'College of Education',head:''},{code:'CAS',name:'Arts and Sciences',head:''});
  const mk = (e, r, c) => T.api2('users', { action: 'create', body: { email: e, name: e.split('@')[0], password: 'longpassword1', roles: r, campusIds: c } }).catch(() => {});
  await mk('admin.dmg@isufst.edu.ph', ['admin'], ['DMG']); await mk('hr.twi@isufst.edu.ph', ['hr_officer'], ['TWI', 'DMG']);
  const names = [['Ana','Reyes'],['Ben','Cruz'],['Carla','Santos'],['Dan','Lim'],['Ella','Tan'],['Fe','Garcia'],['Gil','Bautista'],['Hana','Ramos']];
  for (const [i,[f,l]] of names.entries()) { try { await T.api2('hrmo', { action: 'save-person', body: { firstName: f, lastName: l, middleInitial: 'B.', department: ['ADM','COED','CAS'][i%3], position: 'Instructor I', category: 'FACULTY', email: '', homeCampusId: i%2 ? 'TWI' : 'DMG' } }); } catch (e) {} }
  const people = DB.personnel.slice(0, 4);
  try { await T.api2('leave', { action: 'set-credits', body: { employeeId: people[0].employeeId, asOf: '2026-11-30', vacation: 12, sick: 8 } }); await T.api2('leave', { action: 'create', body: { employeeId: people[0].employeeId, kind: 'leave', leaveType: 'vacation', dateFrom: '2026-12-07', dateTo: '2026-12-09' } }); } catch (e) {}
  try { await T.api2('kiosks', { action: 'create', body: { name: 'Gate 1', location: 'Main Gate', campusId: 'DMG' } }); } catch (e) {}
  return DB.personnel.length;
}
"""
VIEWPORTS = [(1366, 768), (1024, 768), (768, 1024), (390, 844)]
TABS = ['analytics','roster','records','tracking','dtr','data','station']
def main():
    out = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 1366, 'height': 768})
        page = ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.goto('file://' + HTML); page.wait_for_function('globalThis.__T', timeout=20000)
        page.wait_for_timeout(500)
        print('seeded persons:', page.evaluate(SEED))
        page.reload(); page.wait_for_function('globalThis.__T'); page.wait_for_timeout(800)
        page.click('#startup-splash'); page.wait_for_timeout(300)
        try: page.click('#startup-splash', timeout=1500)
        except Exception: pass
        page.wait_for_selector('#startup-splash', state='detached', timeout=30000); page.wait_for_timeout(800)
        for (w, h) in VIEWPORTS:
            page.set_viewport_size({'width': w, 'height': h})
            for t in TABS:
                page.evaluate(f"location.hash = '#{t}'"); page.wait_for_timeout(700)
                r = page.evaluate(JS)
                key = f'{w}x{h}/{t}'
                out[key] = r
                page.screenshot(path=f'/tmp/shots/{w}x{h}_{t}.png', full_page=False)
                bad = len(r['overlaps']) + len(r['clipped']) + len(r['textOver']) + (1 if r['hscroll'] > 2 else 0)
                print(f"{key:24s} controls={r['count']:3d} overlaps={len(r['overlaps'])} clipped={len(r['clipped'])} textOver={len(r['textOver'])} hscroll={r['hscroll']}")
        print('page errors:', errs[:3])
        json.dump(out, open('/tmp/shots/report.json', 'w'), indent=1)
        b.close()
main()
