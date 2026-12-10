import json, urllib.request
from playwright.sync_api import sync_playwright
SEED = open('browser_base.py').read().split('SEED = r"""')[1].split('"""')[0]
BR='http://localhost:8787'
def bridge(path, data=None):
    req=urllib.request.Request(BR+path, data=json.dumps(data).encode() if data is not None else None, headers={'Content-Type':'application/json'}, method='POST' if data is not None else 'GET')
    return json.loads(urllib.request.urlopen(req, timeout=20).read())
def boot(p, html='test.html', w=1366, h=768, scanner=True):
    b=p.chromium.launch(args=['--no-sandbox']); ctx=b.new_context(viewport={'width':w,'height':h}); page=ctx.new_page()
    page.goto('http://localhost:8080/'+html); page.wait_for_function('globalThis.__T'); page.wait_for_timeout(500)
    page.evaluate(SEED)
    if scanner: page.evaluate("localStorage.setItem('isufst-dtr-fp-scanner-v1', JSON.stringify({driver:'bridge', url:'http://localhost:8787', quality:50}))")
    page.reload(); page.wait_for_function('globalThis.__T'); page.wait_for_timeout(800)
    page.click('#startup-splash')
    try: page.click('#startup-splash', timeout=1500)
    except Exception: pass
    page.wait_for_selector('#startup-splash', state='detached', timeout=30000); page.wait_for_timeout(800)
    return b, page
