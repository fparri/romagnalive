"""Optional QA only. Synthetic API; does not contact Start Romagna."""
import json,sys,subprocess,time,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
port=18765
server=subprocess.Popen(['php','-S',f'127.0.0.1:{port}','-t',str(root/'web')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
base=f'http://127.0.0.1:{port}/'
try:
 time.sleep(.5)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=__import__('os').environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox'])
  context=browser.new_context(viewport={'width':390,'height':844},color_scheme='dark',service_workers='allow')
  page=context.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  from urllib.parse import urlparse,parse_qs
  stop={'basin':'rimini','stopId':'A00149','targetId':'148','name':'Autostazione (fixture)','lat':44.06,'lon':12.57,'routes':['124']}
  arrival={'line':'124','destination':'Morciano (fixture)','scheduledTime':'10:47','predictedTime':'10:51','rawStatus':'+ 4 minuti','status':'delayed','delayMinutes':4,'waitMinutes':1,'tripId':'TEST1'}
  def fake(route):
   q=parse_qs(urlparse(route.request.url).query);a=q.get('action',[''])[0]
   if a=='arrivals': assert q.get('targetId')==['148'] and 'stopToken' not in q
   if a=='trip': assert q.get('tripId')==['TEST1'] and 'token' not in q
   data={'catalog':{'version':'fixture','stops':[stop]},'arrivals':[arrival],'metro':[{'line':'Metromare','destination':'RICCIONE FS','status':'estimate','rawStatus':'10 min','waitMinutes':10,'scheduledTime':None}],'trip':[{'name':'Fermata sintetica','scheduledArrival':'10:48','selected':True}],'alerts':[{'title':'Avviso sintetico','date':'','excerpt':'Fixture'}]}.get(a,[])
   route.fulfill(status=200,content_type='application/json',body=json.dumps({'schemaVersion':1,'state':'ok','data':data,'sourceTime':'Adesso sono le 10:50'}))
  page.route('**/api.php?*',fake);page.goto(base);page.get_by_role('button',name='Esplora',exact=True).click();page.get_by_role('button',name='Autostazione (fixture)',exact=False).click();page.get_by_text('Verso Morciano (fixture)',exact=True).wait_for();assert page.get_by_text('1 min',exact=True).is_visible();page.get_by_role('button',name='Preferito',exact=True).click();page.get_by_role('button',name='Percorso ›',exact=True).click();page.get_by_text('Fermata scelta',exact=True).wait_for();page.get_by_role('button',name='Preferiti',exact=True).click();page.get_by_role('heading',name='Autostazione (fixture)',exact=True).wait_for();page.get_by_role('button',name='Metromare',exact=True).click();page.get_by_role('button',name='Kennedy',exact=False).click();page.get_by_text('~10 min',exact=True).wait_for();assert not errors,errors
  page.set_viewport_size({'width':320,'height':720});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  if len(sys.argv)>1:page.screenshot(path=sys.argv[1],full_page=True)
  page.evaluate('navigator.serviceWorker.ready');page.wait_for_timeout(500);context.set_offline(True);page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Preferiti',exact=True).wait_for();assert page.get_by_role('heading',name='Autostazione (fixture)',exact=True).is_visible();assert not errors,errors
  print('Browser Chromium: ricerca, arrivi, preferito, percorso, Metromare, 320px, offline shell OK (fixture).')
  browser.close()
finally:
 server.terminate();server.wait(timeout=5)
