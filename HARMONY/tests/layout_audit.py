import json, sys
from pw_common import *
from overlap import JS as BASE_JS
JS = BASE_JS.replace("const vis = (el) => {", "const fixedAnc = (el) => !!el.closest('footer, .dtr-footer, .hr-footer, #startup-splash');\n  const vis = (el) => { if (fixedAnc(el)) return false;")
VIEWS = [('analytics','#analytics',None),('roster','#roster',None),('records','#records',None),('records-e201','#records',"e201"),('records-reg','#records',"reg"),('tracking','#tracking',None),('dtr','#dtr',None),('data','#data',None),('station','#station',None),('kiosks','#roster','kiosks'),('accounts','#roster','accounts')]
VP = [(1366,768),(1024,768),(768,1024),(390,844)]
def go(page, hash_, extra):
    page.evaluate(f"location.hash='{hash_}'"); page.wait_for_timeout(500)
    if extra=='kiosks': page.click("button:has-text('Kiosks & locations')")
    elif extra=='accounts': page.click("button:has-text('Manage accounts')")
    elif extra=='e201': page.click(".hr-chip:has-text('E-201 Files')")
    elif extra=='reg': page.click(".hr-chip:has-text('Issuance Register')")
    page.wait_for_timeout(900)
def reset(page):
    page.evaluate("location.hash='#analytics'"); page.wait_for_timeout(300)
    # close any open panel view
    for t in ["Kiosks & locations","Manage accounts"]:
        pass
def audit(html, only=None, shots=True):
    total=0; rows=[]
    with sync_playwright() as p:
        b,page=boot(p, html)
        errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
        for (w,h) in VP:
            page.set_viewport_size({'width':w,'height':h}); page.wait_for_timeout(300)
            for name,hash_,extra in VIEWS:
                if only and name not in only: continue
                page.evaluate("location.hash='#analytics'"); page.wait_for_timeout(250)
                try: go(page, hash_, extra)
                except Exception as e: rows.append((f'{w}x{h}',name,'NAV-FAIL '+str(e)[:60])); continue
                r=page.evaluate(JS)
                bad=len(r['overlaps'])+len(r['clipped'])+len(r['textOver'])+(1 if r['hscroll']>2 else 0)
                total+=bad
                rows.append((f'{w}x{h}',name,r))
                if shots: page.screenshot(path=f'/tmp/shots/{w}x{h}_{name}.png')
        b.close()
    return rows,total,errs
if __name__=='__main__':
    html=sys.argv[1]; only=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
    rows,total,errs=audit(html, only)
    for vp,name,r in rows:
        if isinstance(r,str): print(f'{vp:9s} {name:14s} {r}'); continue
        bad=len(r['overlaps'])+len(r['clipped'])+len(r['textOver'])+(1 if r['hscroll']>2 else 0)
        print(f"{vp:9s} {name:14s} controls={r['count']:3d} overlaps={len(r['overlaps'])} clipped={len(r['clipped'])} textOver={len(r['textOver'])} hscroll={r['hscroll']}" + ('   <-- ' + '; '.join(' x '.join(o[:2]) for o in r['overlaps'][:2]) if r['overlaps'] else '') + ('   CLIP: ' + '; '.join(c[0]+' '+c[1][:34] for c in r['clipped'][:2]) if r['clipped'] else ''))
    print('TOTAL ISSUES:', total, '| page errors:', errs[:2])
    json.dump([(a,b,c) for a,b,c in rows], open('/tmp/shots/audit.json','w'))
