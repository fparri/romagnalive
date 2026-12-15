'use strict';
// ASSETS BEGIN
const version="0.1.0-beta.1-rc.4";
const integrity={
  "assets/style.css?v=0.1.0-beta.1-rc.4": "sha256-PgVVRdq+be+Tp+UmDUzkYdo9lKy31Kt7HFqg17imyFo=",
  "assets/planner.js?v=0.1.0-beta.1-rc.4": "sha256-E3ajVBURZtrh+Ssb2KDvzTKWHX+YFnrRe1qO8ejk7sE=",
  "assets/arrivals.js?v=0.1.0-beta.1-rc.4": "sha256-v2jqa/HVucc9CucFniS9Pd5+Tu5wGctlXQDE3+eTOTs=",
  "assets/occupancy.js?v=0.1.0-beta.1-rc.4": "sha256-GZbI91Mp0oYDSBSC6ISakJhiJxeBB7dvv3WJSI9nfrM=",
  "assets/maps.js?v=0.1.0-beta.1-rc.4": "sha256-UZSMo9liIsAZxwrnGRb071D3i3pEuP9KPvSRHWDMCa8=",
  "assets/app.js?v=0.1.0-beta.1-rc.4": "sha256-UunAK/4RB+DJW5wFRtflxus3k/hT3GTT3LvUhJdM33c="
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
    event.respondWith(fetch(event.request).catch(()=>caches.open(cache).then(c=>c.match(scoped('app.html')))));return;
  }
  const path=files.find(f=>scoped(f).href===url.href);
  if(path)event.respondWith(caches.open(cache).then(async c=>await c.match(event.request)||loadAsset(path)));
  // API and other requests are deliberately not cached.
});
