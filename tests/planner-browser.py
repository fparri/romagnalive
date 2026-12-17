"""Optional UI QA using synthetic responses; no live upstream traffic."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'web'
base='https://romagnalive.test/'
stops=[dict(basin='rimini',stopId='A1',name='Stazione test',routes=['9'],lat=44.0,lon=12.0),dict(basin='rimini',stopId='A2',name='Stazione test',routes=['4'],lat=44.001,lon=12.0),dict(basin='rimini',stopId='B1',name='Arrivo test',routes=['9'])]
requests=[]
def fake(route):
 u=urlparse(route.request.url)
 if u.netloc!='romagnalive.test':return route.abort()
 if u.path=='/api.php':
  q=parse_qs(u.query);a=q['action'][0];requests.append(q)
  data={'catalog':{'version':'fixture','stops':stops},'journey':{'stops':[['A1','Stazione test'],['A2','Stazione test'],['B1','Arrivo test']],'trips':[['9',[],[[0,600,600],[2,615,615]]]],'calendar':{}},'fare':{'zones':2,'status':'ok'},'service-rides':({'verified':True,'rows':[{'code':'A1','time':'10:00','affected':True},{'code':'B1','time':'10:15','affected':True}]} if 'ride' in q else {'date':__import__('datetime').datetime.now(__import__('zoneinfo').ZoneInfo('Europe/Rome')).date().isoformat(),'updatedAt':'2026-12-16T09:00:00+01:00','unverified':0,'rows':[{'id':'a'*64,'line':'9','from':'Stazione test','to':'Arrivo test','start':'10:00','end':'10:15','partial':False}]})}.get(a,[])
  return route.fulfill(json={'schemaVersion':1,'state':'ok','data':data})
 path=root/('app.html' if u.path=='/' else u.path.lstrip('/'))
 if path.is_file():return route.fulfill(path=path)
 route.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':1440,'height':900},service_workers='block');ctx.route('**/*',fake);page=ctx.new_page();page.set_default_timeout(4000)
 page.goto(base,timeout=5000);page.get_by_role('button',name='Altro',exact=True).click();assert page.get_by_role('button',name='Località',exact=True).count()==0
 page.get_by_role('button',name='Pianifica',exact=True).click();page.get_by_label('Partenza',exact=True).fill('Stazione');page.get_by_label('Destinazione',exact=True).fill('Arrivo')
 page.get_by_role('button',name='Cerca collegamenti').click();page.get_by_text('Seleziona due fermate diverse dai suggerimenti.').wait_for();assert not any(r['action']==['journey'] for r in requests)
 page.get_by_role('button',name='Stazione test A1',exact=False).click();page.get_by_text('Paline vicine (entro 300 m)',exact=True).click();assert page.get_by_role('button',name='Stazione test · A2 · 111 m').is_visible();page.get_by_text('Paline vicine (entro 300 m)',exact=True).click();page.get_by_role('button',name='Arrivo test B1',exact=False).click();page.get_by_label('Criterio',exact=True).select_option('depart');page.get_by_label('Orario',exact=True).fill('09:55');page.get_by_role('button',name='Cerca collegamenti').click();page.get_by_text('min · Diretto',exact=False).wait_for();assert page.locator('.journey-chart svg rect').count()==1;page.get_by_text('Possibile corsa non garantita · percorso e orari corrispondenti').wait_for()
 page.get_by_role('button',name='Calcola zone').click();page.get_by_text('Zone tariffarie: 2 (prezzo non disponibile)').wait_for();fare_request=[r for r in requests if r['action']==['fare']][-1];assert fare_request['fromStop']==['A1'] and fare_request['toStop']==['B1']
 page.get_by_role('button',name='Inverti',exact=False).click();assert 'B1' in page.get_by_label('Partenza',exact=True).input_value();assert 'A1' in page.get_by_label('Destinazione',exact=True).input_value();assert page.get_by_text('min · Diretto',exact=False).count()==0
 page.get_by_label('Partenza',exact=True).fill('Stazione');assert page.get_by_text('min · Diretto',exact=False).count()==0
 for w in [1440,1024,768,390,320]:
  page.set_viewport_size({'width':w,'height':900});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),w
 browser.close();print('Planner UI OK')
