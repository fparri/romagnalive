"""Optional browser QA with synthetic responses; no external source calls."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import json, sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'web'
base='https://romagnalive.test/'
stops=[dict(basin='rimini',stopId=f'TEST{i}',targetId=str(i),name=n,routes=['9'],lat=44.0,lon=12.0) for i,n in enumerate(['Fermata sintetica 1','Fermata sintetica 2','Fermata sintetica 3','Fermata sintetica 4','Fermata sintetica 5'])]
arrival=dict(line='9',destination='Destinazione sintetica',status='estimate',waitMinutes=4,scheduledTime='10:00',predictedTime='10:04',rawStatus='4 min',tripId='TEST')
def fake(route):
 u=urlparse(route.request.url)
 if u.netloc!='romagnalive.test':return route.abort()
 if u.path=='/api.php':
  action=parse_qs(u.query).get('action',[''])[0]
  data={'catalog':{'version':'fixture','stops':stops},'arrivals':[arrival]}.get(action,[])
  return route.fulfill(json={'schemaVersion':1,'state':'ok','data':data})
 path=root/('app.html' if u.path=='/' else u.path.lstrip('/'))
 if path.is_file():return route.fulfill(path=path)
 route.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1440,'height':900},color_scheme='light',service_workers='block')
 context.route('**/*',fake); page=context.new_page(); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(base);page.get_by_role('button',name='Esplora',exact=True).click();page.get_by_role('textbox',name='Cerca fermata',exact=True).fill('sintetica');page.get_by_text('5 fermate trovate',exact=True).wait_for()
 assert page.locator('main .stop').count()==5
 assert page.locator('nav').evaluate("el=>getComputedStyle(el).position")== 'fixed'
 if len(sys.argv)>1:page.screenshot(path=sys.argv[1])
 page.get_by_role('button',name='Fermata sintetica 1',exact=False).click();page.get_by_text('~4 min',exact=True).wait_for();assert page.locator('#search-preview').is_visible();assert page.locator('#search-preview .selected').count()==1
 assert abs(page.locator('main').bounding_box()['y']-page.locator('#search-preview').bounding_box()['y'])<3
 page.locator('#search-preview').get_by_role('button',name='Fermata sintetica 2',exact=False).click();page.get_by_role('heading',name='Fermata sintetica 2').wait_for();assert page.locator('#search-preview .selected').count()==1
 for width in [1920,1440,1280,1024,900,768,390,320]:
  page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
  assert page.locator('#search-preview').is_visible()==(width>=1200),width
 page.get_by_role('button',name='Torna alle fermate').click();page.get_by_text('5 fermate trovate',exact=True).wait_for();assert page.get_by_role('textbox',name='Cerca fermata',exact=True).input_value()=='sintetica'
 page.get_by_role('textbox',name='Cerca fermata',exact=True).fill('non trovato');page.get_by_text('0 fermate trovate',exact=True).wait_for()
 assert not errors,errors
 browser.close()
 print('Desktop UI: ricerca, split view, selezione, ritorno mobile e 8 viewport OK (fixture).')
