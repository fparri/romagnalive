'use strict';
// ASSETS BEGIN
const version="0.1.0-beta.1-rc.16";
const integrity={
  "assets/favorites.js?v=0.1.0-beta.1-rc.16": "sha256-tKaufN2q5t07iEJWbSZXCrSgCxYtc0xKMKmV9tWL79I=",
  "assets/style.css?v=0.1.0-beta.1-rc.16": "sha256-G18NmFyEmpijAPaWrn/3ChHCbt4FE+5yA0Wuvr3Czus=",
  "assets/planner.js?v=0.1.0-beta.1-rc.16": "sha256-aCn4xJoJ5E8Jrlu7FibNBl4iTgc2TyWxRp77MCegWA4=",
  "assets/arrivals.js?v=0.1.0-beta.1-rc.16": "sha256-v2jqa/HVucc9CucFniS9Pd5+Tu5wGctlXQDE3+eTOTs=",
  "assets/occupancy.js?v=0.1.0-beta.1-rc.16": "sha256-v73dj5tvuPPWTL1aYlBTFXgQlhieP+kFhiJEIwcqFEI=",
  "assets/maps.js?v=0.1.0-beta.1-rc.16": "sha256-mizrCwP7p/EBQPyB8QJTOlQVdNc4h6ik3t98xFj2m1o=",
  "assets/app.js?v=0.1.0-beta.1-rc.16": "sha256-t9gk5lkswA50H4RAVPhG7LHCfa2TbUMXiE1bIdk+Gpk=",
  "assets/service.js?v=0.1.0-beta.1-rc.16": "sha256-uANNstpcJjy3hBHNxbmziqppnUcssKXaY9PZ9PFQ5fU="
};
// ASSETS END
const prefix='romagnalive-'+self.registration.scope+'-';
const cache=prefix+version;
const files=['app.html',...Object.keys(integrity),'manifest.webmanifest','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable.png'];
const scoped=path=>new URL(path,self.registration.scope);
async function loadAsset(path){
  const url=scoped(path);
  const response=await fetch(url,{cache:'reload',redirect:'error',...(integrity[path]?{integrity:integrity[path]}:{})});
  if(!response.ok||response.redirected||response.url!==url.href||(!path.endsWith('.html')&&(response.headers.get('content-type')||'').includes('text/html')))throw Error('Asset non valido: '+path);
  if(path==='app.html'&&!(await response.clone().text()).includes('assets/app.js?v='+version))throw Error('Shell non valida');
  return response;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const storage=await caches.open(cache);
  try{for(const path of files)await storage.put(scoped(path),await loadAsset(path));}
  catch(error){await caches.delete(cache);throw error;}
  // No skipWaiting: let already-open pages keep their version.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cache)await caches.delete(key);
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(event.request.mode==='navigate'&&['','index.php','app.html'].some(p=>scoped(p).pathname===url.pathname)){
    event.respondWith((async()=>{
      const saved=()=>caches.open(cache).then(c=>c.match(scoped('app.html')));
      try{const response=await fetch(event.request);if(!response.ok||response.redirected||!(response.headers.get('content-type')||'').includes('text/html'))return response;
        const html=await response.clone().text();if(html.includes('assets/app.js?v='+version+'"'))return response;
        // Only substitute a recognized Romagna Live shell, never arbitrary login/error HTML.
        if(html.includes('id="main"')&&html.includes('assets/app.js?v='))return await saved()||response;return response;
      }catch{const offline=await saved();if(offline)return offline;throw Error('Shell offline non disponibile');}
    })());return;
  }
  const path=files.find(f=>scoped(f).href===url.href);
  if(path)event.respondWith(caches.open(cache).then(async c=>await c.match(event.request)||loadAsset(path)));
  // API and other requests are deliberately not cached.
});
