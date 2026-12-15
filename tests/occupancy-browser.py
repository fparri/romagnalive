"""Optional Playwright QA; synthetic data, no upstream requests. Dev-only."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import time
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'web'
base='https://romagnalive.test/'
rows=[dict(basin='rimini',line='4',stopName='Fermata test A',stopId='TESTA',vehicleId='TESTV1',level='normal',observedAt=int(time.time())-10,sourceTime='15/12/2026 14:42:12'),dict(basin='forli-cesena',line='2 Forlì',stopName='Fermata test B',stopId='TESTB',vehicleId='TESTV2',level='full',observedAt=int(time.time())-400,sourceTime='15/12/2026 14:42:03')]
rows.append(dict(rows[0],line='19',stopName='Fermata test C',stopId='TESTC',vehicleId='TESTV3'))
requests=[]
def fake(route):
 u=urlparse(route.request.url)
 if u.netloc!='romagnalive.test':return route.abort()
 if u.path=='/api.php':
  action=parse_qs(u.query).get('action',[''])[0];requests.append(action)
  return route.fulfill(json={'schemaVersion':1,'state':'ok','data':rows if action=='occupancy' else {'version':'fixture','stops':[dict(basin='rimini',stopId='TESTA',targetId='1',name='Fermata test A',routes=['4'])]} if action=='catalog' else []})
 path=root/('app.html' if u.path=='/' else u.path.lstrip('/'))
 if path.is_file():return route.fulfill(path=path)
 route.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1440,'height':900},service_workers='block');context.route('**/*',fake)
 page=context.new_page();page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(base,timeout=5000);page.get_by_role('button',name='Altro',exact=True).click();page.get_by_role('button',name='Capienza e mezzi').click()
 page.get_by_text('Fermata test A',exact=True).wait_for()
 assert page.locator('.occupancy-link').first.inner_text().strip()=='Arrivi'
 assert page.locator('.occupancy-link').first.bounding_box()['height']<=52
 assert page.locator('.occupancy-row').first.bounding_box()['height']<=112
 page.get_by_label('Bacino',exact=True).select_option('all');assert page.locator('.occupancy-row').count()==3
 page.get_by_label('Linea',exact=True).select_option('4');assert page.locator('.occupancy-row').count()==1
 page.get_by_label('Cerca',exact=True).fill('TESTV1');assert page.locator('.occupancy-row').count()==1
 page.get_by_role('button',name='Arrivi alla fermata').click();page.get_by_role('heading',name='Fermata test A').wait_for()
 page.get_by_role('button',name='‹ Torna a capienza e mezzi').click();page.get_by_role('heading',name='Capienza e mezzi').wait_for()
 assert page.get_by_label('Linea',exact=True).input_value()=='4'
 assert page.get_by_label('Cerca',exact=True).input_value()=='TESTV1'
 page.get_by_label('Linea',exact=True).select_option('all');page.get_by_label('Cerca',exact=True).fill('')
 page.get_by_label('Capienza al rilevamento').select_option('full');assert page.locator('.occupancy-row').count()==1
 assert page.get_by_text('obsoleto',exact=False).count()>0
 page.get_by_label('Capienza al rilevamento').select_option('all')
 for width in [1920,1440,1024,768,390,320]:
  page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
  assert page.locator('.occupancy-link').first.bounding_box()['height']<=52,width
 assert requests.count('occupancy')==1,requests
 assert not errors,errors
 browser.close();print('Occupancy browser QA OK')
