'use strict';
// ASSETS BEGIN
const version="0.1.0-beta.1-rc.14";
const integrity={
  "assets/favorites.js?v=0.1.0-beta.1-rc.14": "sha256-HHEPzYVVQ98duVawpawYR3X6RKMwn76UaBJJUV8AjI4=",
  "assets/style.css?v=0.1.0-beta.1-rc.14": "sha256-G18NmFyEmpijAPaWrn/3ChHCbt4FE+5yA0Wuvr3Czus=",
  "assets/planner.js?v=0.1.0-beta.1-rc.14": "sha256-tFbliOcG+btV1r1epTpfyL3OXhqMFRJ5qzXZYGS3lTQ=",
  "assets/arrivals.js?v=0.1.0-beta.1-rc.14": "sha256-v2jqa/HVucc9CucFniS9Pd5+Tu5wGctlXQDE3+eTOTs=",
  "assets/occupancy.js?v=0.1.0-beta.1-rc.14": "sha256-GZbI91Mp0oYDSBSC6ISakJhiJxeBB7dvv3WJSI9nfrM=",
  "assets/maps.js?v=0.1.0-beta.1-rc.14": "sha256-mizrCwP7p/EBQPyB8QJTOlQVdNc4h6ik3t98xFj2m1o=",
  "assets/app.js?v=0.1.0-beta.1-rc.14": "sha256-o9tqu5mgWPc1/JsG6LNwgnkfPhmVFsl+7CYgh/WqvK8=",
  "assets/service.js?v=0.1.0-beta.1-rc.14": "sha256-hffkxftJ6iOHrubovTfep6dZE9S7iZinCDYg8Shpw04="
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
