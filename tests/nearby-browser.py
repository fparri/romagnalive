"""Synthetic geolocation and catalog fixtures; no upstream requests."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import os
from playwright.sync_api import sync_playwright, expect
root = Path(__file__).resolve().parents[1] / 'web'
base = 'https://romagnalive.test/'
requests = []
def stop(id, name, lat, basin='rimini'):
    return dict(stopId=id, targetId=id, name=name, lat=lat, lon=12, basin=basin, routes=['9'])
stops = [stop('A1', 'Palina vicina', 44.001), stop('A2', 'Palina media',44.007), stop('A3', 'Palina larga',44.015), stop('A4','Palina lontana',44.025), stop('A5','Palina senza coordinate',None)]
def fake(route):
    u = urlparse(route.request.url)
    if u.netloc != 'romagnalive.test': return route.abort()
    if u.path == '/api.php':
        q = parse_qs(u.query); requests.append(q)
        assert not any(k in q for k in ('lat','lon','latitude','longitude'))
        a = q['action'][0]
        if a == 'catalog' and q['basin'] == ['ravenna']:
            return route.fulfill(status=502,json={'state':'error','message':'Fixture non disponibile'})
        data = {'stops':stops if q.get('basin') == ['rimini'] else []} if a=='catalog' else []
        return route.fulfill(json={'schemaVersion':1,'state':'ok','data':data})
    path = root / ('app.html' if u.path=='/' else u.path.lstrip('/'))
    return route.fulfill(path=path) if path.is_file() else route.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='block');ctx.route('**/*',fake)
    page=ctx.new_page();page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script("""Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok,fail){window.testPosition=ok;window.testError=fail;}}});""")
    main=page.locator('main')
    try:
        page.goto(base);page.get_by_role('button',name='Esplora',exact=True).click();expect(main.locator('.stop')).to_have_count(5)
        nearby_button = main.get_by_role('button', name='Cerca fermate vicine alla mia posizione', exact=True)
        expect(nearby_button).to_have_text('Vicino a me')
        nearby_button.click();page.evaluate('testError({code:1})');expect(main.get_by_role('status')).to_have_text('Posizione non autorizzata. Usa la ricerca manuale.')
        main.get_by_role('button',name='Rileva di nuovo',exact=True).click();page.evaluate('testError({code:3})');expect(main.get_by_role('status')).to_have_text('Tempo scaduto. Riprova.')
        main.get_by_role('button',name='Rileva di nuovo',exact=True).click();page.evaluate('testPosition({coords:{latitude:44,longitude:12,accuracy:25},timestamp:Date.now()})')
        expect(main.get_by_role('heading',name='Fermate vicine',exact=True)).to_be_visible();expect(main.get_by_text('Cataloghi non disponibili: Ravenna',exact=True)).to_be_visible()
        expect(main.get_by_role('status')).to_have_text('2 fermate entro il raggio');expect(main.locator('.stop')).to_have_count(2)
        count=len(requests);radius=main.get_by_role('combobox',name='Raggio di ricerca',exact=True);radius.select_option('500');expect(main.locator('.stop')).to_have_count(1);radius.select_option('2000');expect(main.locator('.stop')).to_have_count(3);assert len(requests)==count
        expect(main.get_by_role('button',name='Palina lontana',exact=False)).to_have_count(0)
        main.get_by_role('button',name='Palina vicina',exact=False).click();expect(main.get_by_role('heading',name='Palina vicina',exact=True)).to_be_visible();expect(main.get_by_text('Nessuna corsa restituita.',exact=True)).to_be_visible();main.get_by_role('button',name='‹ Indietro',exact=True).click();expect(radius).to_have_value('2000');expect(main.locator('.stop')).to_have_count(3)
        assert sum(q['action']==['catalog'] for q in requests)==3
        main.get_by_role('button',name='Rileva di nuovo',exact=True).click();page.get_by_role('button',name='Preferiti',exact=True).click();count=len(requests);page.evaluate('testPosition({coords:{latitude:44,longitude:12,accuracy:25},timestamp:Date.now()})');expect(main.get_by_role('heading',name='Preferiti',exact=True)).to_be_visible();assert len(requests)==count
        assert not errors,errors
    except Exception:
        try:
            print('Vista al fallimento:',main.inner_text(timeout=1000),flush=True);Path('qa-artifacts').mkdir(exist_ok=True);page.screenshot(path='qa-artifacts/nearby-failure.png',full_page=True,timeout=3000)
        except Exception as diagnostic: print('Diagnostica non disponibile:',diagnostic,flush=True)
        raise
    finally: browser.close()
print('Nearby browser QA OK (fixture)')
