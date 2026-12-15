"""Optional Playwright QA; synthetic data, no upstream requests. Dev-only."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import time
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'web'
base='https://romagnalive.test/'
rows=[dict(basin='rimini',line='4',stopName='Fermata test A',stopId='TESTA',vehicleId='TESTV1',level='normal',observedAt=int(time.time())-10,sourceTime='15/12/2026 14:42:12'),dict(basin='forli-cesena',line='2 Forlì',stopName='Fermata test B',stopId='TESTB',vehicleId='TESTV2',level='full',observedAt=int(time.time())-400,sourceTime='15/12/2026 14:42:03')]
requests=[]
def fake(route):
 u=urlparse(route.request.url)
 if u.netloc!='romagnalive.test':return route.abort()
 if u.path=='/api.php':
  action=parse_qs(u.query).get('action',[''])[0];requests.append(action)
  return route.fulfill(json={'schemaVersion':1,'state':'ok','data':rows if action=='occupancy' else []})
 path=root/('app.html' if u.path=='/' else u.path.lstrip('/'))
 if path.is_file():return route.fulfill(path=path)
 route.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1440,'height':900},service_workers='block');context.route('**/*',fake)
 page=context.new_page();page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(base,timeout=5000);page.get_by_role('button',name='Altro',exact=True).click();page.get_by_role('button',name='Capienza e mezzi').click()
 assert not requests
 page.get_by_label('Bacino',exact=True).select_option('all');page.get_by_role('button',name='Carica rilevazioni').click();page.get_by_text('Fermata test A',exact=True).wait_for()
 assert page.locator('.occupancy-row').count()==2
 page.get_by_label('Capienza rilevata').select_option('full');assert page.locator('.occupancy-row').count()==1
 assert page.locator('.occupancy-status').get_by_text('Dato obsoleto al caricamento').is_visible()
 page.get_by_label('Capienza rilevata').select_option('all');page.get_by_label('Cerca',exact=True).fill('TESTV1');assert page.locator('.occupancy-row').count()==1
 for width in [1920,1440,1024,768,390,320]:
  page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
 assert requests==['occupancy'],requests
 assert not errors,errors
 browser.close();print('Occupancy browser QA OK')
