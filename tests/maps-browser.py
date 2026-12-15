"""Synthetic only: intercept every map image, no OSM/Start calls."""
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
import base64,os
root=Path(__file__).resolve().parents[1]/'web'
requests=[]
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
 page.evaluate("officialView('rimini','retailers',more)");page.get_by_text('Fonte non disponibile (HTTP 500)',exact=False).wait_for();assert page.get_by_role('link',name='Cerca sul sito Start Romagna').get_attribute('href')=='https://www.startromagna.it/biglietti/punti-vendita/'
 browser.close();print('Map and retailer error UI: synthetic OK')
