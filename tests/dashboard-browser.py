"""Optional UI regression with synthetic data; never calls Start Romagna."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'web'
base='https://romagnalive.test/'
requests=[]
stops=[dict(basin='rimini',stopId='A1',name='Fermata uno',routes=['9']),dict(basin='rimini',stopId='A2',name='Fermata due',routes=['4'])]
arrival=dict(line='9',destination='Destinazione test',status='estimate',waitMinutes=4,scheduledTime='10:00',predictedTime='10:04',rawStatus='4 min')
def fake(route):
 u=urlparse(route.request.url)
 if u.netloc!='romagnalive.test':return route.abort()
 if u.path=='/api.php':
  q=parse_qs(u.query);a=q['action'][0];requests.append(q)
  data={'arrivals':[arrival],'metro':[dict(arrival,line='Metromare',destination='Rimini',scheduledTime=None,predictedTime=None),dict(arrival,line='Metromare',destination='Riccione',scheduledTime=None,predictedTime=None)],'catalog':{'stops':stops},'service-rides':{'date':__import__('datetime').datetime.now(__import__('zoneinfo').ZoneInfo('Europe/Rome')).date().isoformat(),'rows':[],'unverified':0,'updatedAt':'2026-12-16T09:00:00+01:00'}}.get(a,[])
  return route.fulfill(json={'schemaVersion':1,'state':'ok','data':data})
 path=root/('app.html' if u.path=='/' else u.path.lstrip('/'))
 if path.is_file():return route.fulfill(path=path)
 route.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':1440,'height':900},service_workers='block');ctx.route('**/*',fake);page=ctx.new_page();page.set_default_timeout(10000)
 page.on('pageerror',lambda e: print('PAGE ERROR:',e,flush=True))
 try:
  page.add_init_script("localStorage.setItem('rl-/-favorites',JSON.stringify("+__import__('json').dumps(stops)+"))")
  page.goto(base,timeout=5000);page.get_by_role('heading',name='Fermata uno').wait_for();assert not requests
  refresh=page.locator('.favorite-card').nth(0).get_by_role('button',name='Aggiorna anteprima');assert refresh.locator('svg[aria-hidden=true]').count()==1;assert refresh.inner_text().strip()=='Aggiorna'
  page.get_by_role('button',name='Altro',exact=True).click();assert page.locator('.task-card .task-glyph').count()==8;page.get_by_role('button',name='Preferiti',exact=True).click();assert not requests
  page.locator('.favorite-card').nth(0).get_by_role('button',name='Aggiorna anteprima').click();page.get_by_text('Verso Destinazione test',exact=True).wait_for();assert sum(q['action']==['arrivals'] for q in requests)==1;page.wait_for_function("!serviceBusy && stopRisks.size===1");assert page.get_by_text('Nessuna segnalazione pertinente',exact=False).count()==0;assert page.locator('.favorite-card').nth(0).get_by_text('Aggiornato alle',exact=False).is_visible();assert sum(q['action']==['service-rides'] for q in requests)==1
  page.wait_for_timeout(5100);page.locator('.favorite-card').nth(1).get_by_role('button',name='Aggiorna anteprima').click();page.get_by_text('Verso Destinazione test',exact=True).nth(1).wait_for();assert sum(q['action']==['arrivals'] for q in requests)==2
  page.wait_for_function("!serviceBusy");card=page.locator('.favorite-card').nth(0);card.get_by_text('Gestisci preferito',exact=True).click();card.get_by_role('button',name='Linea e direzione').click();card.get_by_label('Linea',exact=True).fill('19');card.get_by_role('button',name='Salva').click();page.get_by_text('Nessuna corsa corrispondente al filtro.',exact=True).wait_for();assert sum(q['action']==['arrivals'] for q in requests)==2
  page.get_by_role('button',name='Esplora',exact=True).click();page.get_by_role('button',name='Esplora linee').click();page.get_by_role('heading',name='Linea 9',exact=True).wait_for();page.locator('.line-result').filter(has_text='Linea 9').get_by_role('button',name='Fermate della linea').click();page.get_by_role('button',name='Fermata uno',exact=False).wait_for();assert page.get_by_role('button',name='Fermata due',exact=False).count()==0
  page.get_by_role('button',name='Pianifica',exact=True).click();page.get_by_label('Bacino',exact=True).wait_for();assert page.get_by_role('combobox',name='Bacino',exact=True).count()==1;assert page.locator('nav [data-tab=planner]').get_attribute('aria-current')=='page'
  page.get_by_role('button',name='Metromare',exact=True).click();page.wait_for_timeout(5100);page.get_by_role('button',name='Kennedy',exact=False).click();page.get_by_role('heading',name='Direzione Riccione',exact=True).wait_for();assert page.locator('#search-preview').is_visible();assert page.locator('#search-preview .selected').count()==1;assert page.locator('.metro-directions .metro-summary').count()==2;assert page.locator('.metro-next').count()==2;assert page.get_by_label('Filtro arrivi').count()==0
  for width in [1920,1440,1200,1024,768,390,320]:
   page.set_viewport_size({'width':width,'height':900});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
   assert page.locator('#search-preview').is_visible()==(width>=1200)
 except Exception:
  try:
   print('Vista al fallimento:',page.locator('main').inner_text(timeout=1000),flush=True)
  except Exception as diagnostic:
   print('Vista non disponibile:',diagnostic,flush=True)
  try:
   Path('qa-artifacts').mkdir(exist_ok=True)
   page.screenshot(path='qa-artifacts/dashboard-failure.png',full_page=True,timeout=3000)
  except Exception as diagnostic:
   print('Screenshot non disponibile:',diagnostic,flush=True)
  raise
 browser.close();print('Dashboard, planner, Metromare, responsive OK (fixture)')
