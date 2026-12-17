"""Synthetic only: intercept every map image, no OSM/Start calls."""
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
import base64,os
root=Path(__file__).resolve().parents[1]/'web'
requests=[]
retailer_requests=[]
# Valid 256x256 synthetic PNG; no network or external image library.
import struct,zlib
def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',256,256,8,2,0,0,0))+chunk(b'IDAT',zlib.compress((b'\x00'+b'\xe5\xe8\xdf'*256)*256))+chunk(b'IEND',b'')
def fake(route):
 u=urlparse(route.request.url)
 if u.netloc=='tile.openstreetmap.org':
  requests.append(u.path);return route.fulfill(body=png,content_type='image/png')
 if u.netloc!='romagnalive.test':return route.abort()
 if u.path=='/api.php':
  q=parse_qs(u.query);a=q['action'][0]
  if a=='retailers':
   assert route.request.method=='POST';retailer_requests.append(route.request.post_data_json);return route.fulfill(json={'schemaVersion':1,'state':'ok','data':{'receivedAt':'2026-12-16T09:00:00+01:00','rows':[{'name':'Rivendita test','lat':44.06,'lon':12.56,'address':'Via test','hours':'8-19','closed':'','subscription':'','seasonal':False,'ferry':False,'distance':0}]}})
  if a=='catalog':return route.fulfill(json={'schemaVersion':1,'state':'ok','data':{'version':'fixture','stops':[{'basin':'rimini','stopId':'T1','name':'Fermata test','lat':44.06,'lon':12.56,'routes':['9']}]}})
  if a=='official':return route.fulfill(status=502,json={'schemaVersion':1,'state':'unavailable','message':'Fonte non disponibile (HTTP 500)'})
  return route.fulfill(json={'schemaVersion':1,'state':'ok','data':{'stops':[]}})
 path=root/('app.html' if u.path=='/' else u.path.lstrip('/'))
 return route.fulfill(path=path) if path.is_file() else route.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('RL_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),headless=True,args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':1440,'height':900},service_workers='block');ctx.route('**/*',fake);page=ctx.new_page();page.set_default_timeout(10000);page.goto('https://romagnalive.test/',timeout=5000)
 page.evaluate("main.replaceChildren(schematic([[44.06,12.56],[44.02,12.62]]))")
 assert not requests
 page.get_by_role('button',name='Mostra mappa').click();page.locator('.map-surface img').first.wait_for();page.wait_for_function("document.querySelector('.map-surface img')?.naturalWidth === 256");assert requests
 assert page.get_by_role('link',name='© OpenStreetMap contributors').is_visible();assert page.locator('.map-route').count()==1
 for w in [1440,768,390,320]:
  page.set_viewport_size({'width':w,'height':900});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),w
 page.get_by_role('button',name='Solo schema').click();assert page.locator('.map-surface').count()==0
 page.evaluate('retailersView()');assert not retailer_requests;page.get_by_role('button',name='Scegli fermata di riferimento',exact=True).click();page.get_by_label('Fermata o località').fill('Fermata');page.get_by_role('button',name='Fermata test T1',exact=False).click();assert not retailer_requests;page.get_by_role('button',name='Cerca rivendite',exact=True).click();page.get_by_role('heading',name='Rivendita test').wait_for();assert retailer_requests==[{'lat':44.06,'lon':12.56,'radius':1000}];assert page.get_by_role('link',name='Ricerca ufficiale Start Romagna').get_attribute('href')=='https://www.startromagna.it/biglietti/punti-vendita/';before=len(requests);page.get_by_role('button',name='Mostra mappa').click();page.locator('.map-marker').first.wait_for();page.locator('.map-marker').first.focus();page.keyboard.press('Enter');assert 'Rivendita test' in page.locator('.map-selection').inner_text();assert page.locator('.map-route').count()==0;assert len(requests)>=before;page.get_by_label('Filtra rivendite').fill('inesistente');page.get_by_text('Nessun risultato per questa ricerca.').wait_for();assert len(retailer_requests)==1
 browser.close();print('Map and retailer error UI: synthetic OK')
