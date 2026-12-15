'use strict';
const $=id=>document.getElementById(id), main=$('main'), preview=$('search-preview'), basins={rimini:'Rimini',ravenna:'Ravenna','forli-cesena':'Forlì-Cesena'}, metro=['Rimini Station','Kennedy','Pascoli','Lagomaggio','Toscanini','Bellariva','Marebello','Rivazzurra','Fiabilandia','Miramare Station','Miramare Airport','Marano',"D'Annunzio Nord",'Alba','Dante','Porto','Ceccarini Riccione Station'];
const scopeKey='rl-'+new URL('./',location.href).pathname+'-';const store={get(k,d){try{return JSON.parse(localStorage.getItem(scopeKey+k))??d}catch{return d}},set(k,v){try{localStorage.setItem(scopeKey+k,JSON.stringify(v))}catch{}}};const favoriteSnapshots=new Map();let  navSection='home';let fav=store.get('favorites',[]),theme=store.get('theme','system'),offline=store.get('offline',false),basin=store.get('basin','rimini'),catalogs={},generation=0,timer=null,expiryTimer=null,inflight=false,failures=0,nextAllowed=0,blocked=false,view='home',current=null,filter='',last=null,installPrompt=null,searchContext=null, localAgeTimer=null;document.documentElement.dataset.theme=theme;
function el(tag,txt='',cl=''){const e=document.createElement(tag);e.textContent=txt;if(cl)e.className=cl;return e}function add(parent,...nodes){parent.append(...nodes);return parent}function btn(text,fn,cl=''){const b=el('button',text,cl);b.onclick=fn;return b}function title(t,sub=''){add(main,el('h1',t),el('p',sub,'muted'))}function say(t,cl='muted'){main.append(el('p',t,cl))}function reset(v){if(['home','search','metro','more','planner'].includes(v))navSection=v;else if(['occupancy','alerts'].includes(v))navSection='more';generation++;clearInterval(localAgeTimer);localAgeTimer=null;clearTimeout(timer);clearTimeout(expiryTimer);timer=null;expiryTimer=null;failures=0;blocked=false;view=v;current=null;last=null;main.replaceChildren();main.dataset.view=v;preview.replaceChildren();preview.hidden=true;preview.setAttribute('aria-label','Risultati della ricerca');$('settings').setAttribute('aria-current',v==='settings'?'page':'false');document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===(['arrivals','schedule','trip','metroLive'].includes(v)?navSection:['occupancy','alerts'].includes(v)?'more':v)?'page':'false'));return generation}function norm(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}function select(values,chosen){const s=el('select');for(const [v,t] of values){const o=el('option',t);o.value=v;s.append(o)}s.value=chosen;return s}function dateToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date())}function clock(){return new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())}
async function api(action,p={}){const r=await fetch('api.php?'+new URLSearchParams({action,...p}),{cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(60000):undefined});let d;try{d=await r.json()}catch{d={};}if(!r.ok||d?.schemaVersion!==1){const e=Error(d?.message||(r.status===429?'Limite richieste: attendere':'Risposta non valida'));e.status=r.status;const retry=r.headers.get('Retry-After');if(retry)e.retryAfter=/^\d+$/.test(retry)?Number(retry)*1000:Math.max(0,Date.parse(retry)-Date.now());throw e;}return d}
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('romagnalive-'+new URL('./',location.href).pathname.replace(/[^a-z0-9]/gi,'_'),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}async function disk(k,value){if(!offline)return null;try{const d=await db();return await new Promise((ok,no)=>{const tx=d.transaction('data',value===undefined?'readonly':'readwrite'),s=tx.objectStore('data'),r=value===undefined?s.get(k):s.put(value,k);tx.oncomplete=()=>{d.close();ok(r.result)};tx.onerror=()=>{d.close();no(tx.error)}})}catch{return null}}
async function getCatalog(b){if(catalogs[b]&&Date.now()-catalogs[b].at<86400000)return catalogs[b].data;try{const r=await api('catalog',{basin:b});if(!Array.isArray(r.data?.stops))throw Error('Catalogo non valido');catalogs[b]={at:Date.now(),data:r.data};await disk('catalog-'+b,r.data);return r.data}catch(e){const old=catalogs[b]?.data||await disk('catalog-'+b);if(old)return {...old,stale:true};throw e}}
function favorite(s){return fav.some(x=>x.basin===s.basin&&x.stopId===s.stopId&&x.station===s.station)}function toggle(s){if(favorite(s))favoriteSnapshots.delete(stopKey(s));fav=favorite(s)?fav.filter(x=>!(x.basin===s.basin&&x.stopId===s.stopId&&x.station===s.station)):[...fav,s];store.set('favorites',fav)}function openStop(s,back=null,preferred=false){openLive(s,!!s.station,back,preferred)}function lineTag(line,cl='badge'){const tag=el('span',ArrivalDisplay.lineLabel(line),cl);tag.title=line;tag.setAttribute('aria-label','Linea '+line);return tag}
function stopButton(s,label=''){
  const b=btn('',()=>openStop(s),'stop');
  const body=el('span','','stop-body');
  add(body,el('strong',s.name||s.station),el('small',label||`${basins[s.basin]||'Metromare'} · ${s.stopId||'Metromare'}`));
  const routes=el('span','','stop-routes');
  if(!label)for(const route of s.routes||[])routes.append(lineTag(route,'route-chip'));
  if(routes.childElementCount)routes.setAttribute('aria-label','Linee '+s.routes.join(', '));
  const arrow=el('span','›','stop-arrow');arrow.setAttribute('aria-hidden','true');
  add(b,body,routes,arrow);return b;
}
function stopList(parent,stops){const list=el('section','','stop-list');for(const s of stops)list.append(stopButton(s));parent.append(list);return list}
function stopKey(s){return JSON.stringify([s.basin,s.stopId||null,s.station??null]);}
function snapshot(r){return {r,at:Date.now(),mono:performance.now(),error:null,clock:(r.state==='stale'?'':r.sourceTime||'').match(/\b\d{1,2}:\d{2}\b/)?.[0]||clock()};}
function snapshotAge(s){return Math.max(Date.now()-s.at,performance.now()-s.mono);}
function liveRequest(s,isMetro){return api(isMetro?'metro':'arrivals',isMetro?{station:s.station}:{basin:s.basin,stopId:s.stopId,...(s.targetId?{targetId:s.targetId}:{})});}
function rememberFavorite(s,snap){if(favorite(s))favoriteSnapshots.set(stopKey(s),snap);}
async function refreshFavorite(s,button,out){
  if(inflight||Date.now()<nextAllowed){out.textContent='Attendi prima di aggiornare.';return;}
  const key=stopKey(s),old=favoriteSnapshots.get(key);
  if(old&&snapshotAge(old)<60000){out.textContent='Attendi almeno 60 secondi tra gli aggiornamenti della stessa fermata.';return;}
  if(document.hidden)return;
  const g=generation;inflight=true;nextAllowed=Date.now()+5000;button.disabled=true;out.textContent='Aggiornamento…';
  try{const r=await liveRequest(s,!!s.station);if(g===generation){rememberFavorite(s,snapshot(r));home();}}
  catch(e){favoriteSnapshots.delete(key);if(e.status===429)nextAllowed=Date.now()+Math.max(120000,Number.isFinite(e.retryAfter)?e.retryAfter:0);else if(e.status===403)nextAllowed=Date.now()+60000;if(g===generation){out.textContent=e.message;out.classList.add('warn');}}
  finally{inflight=false;if(g===generation)button.disabled=false;}
}
function home(){
  searchContext=null;reset('home');title('Preferiti','Le fermate che usi più spesso');main.append(btn('Cerca una fermata',()=>search(),'primary'));
  if(!fav.length){say('Salva le fermate con la stella per ritrovarle qui.');return;}
  const list=el('section','','favorite-grid');const expirations=[];
  for(const s of fav){
    const card=el('article','','panel favorite-card'),head=el('div','','row');
    add(head,el('h2',s.alias||s.name||s.station));const manage=el('details','','favorite-manage'),order=el('div','','row');add(order,btn('↑',()=>moveFavorite(s,-1)),btn('↓',()=>moveFavorite(s,1)),btn('Rinomina',()=>renameFavorite(s,card)),btn('Linea e direzione',()=>editFavoriteFilter(s,card)));order.children[0].setAttribute('aria-label','Sposta '+s.name+' prima');order.children[1].setAttribute('aria-label','Sposta '+s.name+' dopo');add(manage,el('summary','Gestisci preferito'),order);
    add(card,head,el('small',`${s.alias?(s.name||s.station)+' · ':''}${basins[s.basin]} · ${s.stopId||'Metromare'}`));
    if(s.favoriteLine||s.favoriteDestination)card.append(el('p',[s.favoriteLine?'Linea '+s.favoriteLine:'',s.favoriteDestination].filter(Boolean).join(' · '),'favorite-filter-label'));
    const out=el('div','','favorite-preview');out.setAttribute('role','status');const snap=favoriteSnapshots.get(stopKey(s));
    if(snap&&ArrivalDisplay.fresh(snapshotAge(snap),snap.r.state,false)&&Array.isArray(snap.r.data)){
      const rows=snap.r.data.filter(a=>ArrivalDisplay.matchesFavorite(a,s.favoriteLine,s.favoriteDestination)).sort((a,b)=>ArrivalDisplay.sortKey(a,true,snap.clock)-ArrivalDisplay.sortKey(b,true,snap.clock)).slice(0,2);
      for(const a of rows){const d=ArrivalDisplay.describe(a,true);add(out,add(el('div','','favorite-arrival'),lineTag(a.line),el('strong',a.destination),el('span',a.status==='cancelled'?'Soppressa':d.eta==='—'?(a.scheduledTime?'Prog. '+a.scheduledTime:'—'):a.predictedTime?'Prev. '+a.predictedTime:d.eta+' al rilevamento')));}
      if(!rows.length)out.append(el('p',s.favoriteLine||s.favoriteDestination?'Nessuna corsa corrispondente al filtro.':'Nessuna corsa restituita.','muted'));
      out.append(el('small','Rilevamento · '+new Date(snap.at).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome'})));expirations.push({out,snap});
    }else out.append(el('p',snap?'Rilevazione non aggiornata.':'Consulta i prossimi passaggi.','muted'));
    const refreshButton=btn('Aggiorna anteprima',()=>refreshFavorite(s,refreshButton,out),'secondary');
    const actions=el('div','','row favorite-actions');add(actions,refreshButton,btn('Tutti gli arrivi ›',()=>openStop(s,home),'secondary'));if(s.favoriteLine||s.favoriteDestination)actions.append(btn('Arrivi filtrati ›',()=>openStop(s,home,true),'secondary'));add(card,out,actions,manage);list.append(card);
  }
  main.append(list);const g=generation;
  function expirePreviews(){if(g!==generation)return;let next=Infinity;for(const entry of expirations){if(entry.done)continue;const remaining=90000-snapshotAge(entry.snap);if(remaining<=0){entry.done=true;if(!entry.out.closest('.favorite-card')?.querySelector('button:disabled'))entry.out.replaceChildren(el('p','Rilevazione non aggiornata.','muted'));}else next=Math.min(next,remaining);}if(Number.isFinite(next))expiryTimer=setTimeout(expirePreviews,Math.max(1,next));}expirePreviews();
}
function renameFavorite(s,card){if(card.querySelector('.favorite-edit'))return;const edit=el('div','','favorite-edit'),q=el('input');q.value=s.alias||'';q.maxLength=80;q.placeholder=s.name||s.station;q.setAttribute('aria-label','Nome preferito');const actions=el('div','','row');add(actions,btn('Salva',()=>{s.alias=q.value.trim();if(!s.alias)delete s.alias;store.set('favorites',fav);home()},'primary'),btn('Annulla',()=>edit.remove()));add(edit,field('Nome personalizzato (facoltativo)',q),actions);card.append(edit);q.focus()}
function editFavoriteFilter(s,card){
  if(card.querySelector('.favorite-filter-edit'))return;
  const edit=el('div','','favorite-filter-edit'),sample=favoriteSnapshots.get(stopKey(s));
  const line=el('input'),dest=el('input');line.maxLength=80;dest.maxLength=160;line.value=s.favoriteLine||'';dest.value=s.favoriteDestination||'';line.placeholder='Tutte le linee';dest.placeholder='Tutte le destinazioni';
  const options=el('div','','row');const seen=new Set();for(const a of sample?.r?.data||[]){if(!a.line||!a.destination)continue;const key=JSON.stringify([a.line,a.destination]);if(seen.has(key)||seen.size>=12)continue;seen.add(key);options.append(btn(a.line+' · '+a.destination,()=>{line.value=a.line;dest.value=a.destination}));}
  function save(l,d){s.favoriteLine=l.trim();s.favoriteDestination=d.trim();store.set('favorites',fav);home()}
  add(edit,el('p','Filtro esatto dell’anteprima. Vuoto = tutte; scegli un passaggio osservato oppure inserisci il testo della fonte.','muted'),options,field('Linea',line),field('Destinazione',dest),add(el('div','','row'),btn('Salva',()=>save(line.value,dest.value),'primary'),btn('Azzera filtri',()=>save('','')),btn('Annulla',()=>edit.remove())));card.append(edit);line.focus();
}
function sameStop(a,b){return a.basin===b.basin&&a.stopId===b.stopId&&a.station===b.station}
function moveFavorite(s,delta){const i=fav.findIndex(x=>sameStop(x,s)),k=i+delta;if(i<0||k<0||k>=fav.length)return;[fav[i],fav[k]]=[fav[k],fav[i]];store.set('favorites',fav);home()}
function matched(c,q){return Plan.searchStops(c.stops,q)}
function renderResults(out,ctx,selected=null){
  const results=matched(ctx.catalog,ctx.query), shown=results.slice(0,100);
  out.replaceChildren();const info=el('div','','results-head');
  const count=el('strong',`${results.length.toLocaleString('it-IT')} ${results.length===1?'fermata trovata':'fermate trovate'}`);count.setAttribute('role','status');
  add(info,count,el('small',`${ctx.catalog.stops.length.toLocaleString('it-IT')} paline nel catalogo${results.length>100?' · prime 100 mostrate':''}`));
  out.append(info);const list=stopList(out,shown);
  if(!results.length)out.append(el('p','Nessuna fermata trovata. Prova con un altro nome, codice o linea.','panel'));
  if(selected)shown.forEach((s,i)=>{if(s.basin===selected.basin&&s.stopId===selected.stopId){list.children[i].classList.add('selected');list.children[i].setAttribute('aria-current','true')}});
  if(ctx.catalog.stale)out.append(el('p','Catalogo precedente (cache)','warn'));const metadata=el('details','','dataset-version');add(metadata,el('summary','Informazioni catalogo'),el('p',ctx.catalog.version||'Versione non indicata'));out.append(metadata);
}
function field(label,control){const wrap=el('label','','field');add(wrap,el('span',label),control);return wrap}
async function search(initial=''){
  searchContext=null;const g=reset('search');title('Esplora','Fermate, linee e dintorni');main.append(btn('Esplora linee',()=>lineExplorer(),'secondary'));
  const bs=select(Object.entries(basins),basin),q=el('input');q.value=initial;q.placeholder='Nome, palina o linea';q.setAttribute('aria-label','Ricerca fermata');
  const controls=el('section','','search-controls');controls.setAttribute('aria-label','Filtri ricerca');add(controls,field('Bacino',bs),field('Cerca fermata',q),btn('Vicino a me',nearby,'nearby-button'));
  const list=el('section','','results');add(main,controls,list);bs.onchange=()=>{basin=bs.value;store.set('basin',basin);search(q.value)};list.textContent='Caricamento catalogo…';
  try{const c=await getCatalog(basin);if(g!==generation)return;searchContext={catalog:c,query:q.value,basin};const render=()=>{searchContext.query=q.value;renderResults(list,searchContext)};q.oninput=render;render()}catch(e){if(g===generation)list.textContent=e.message}
}
async function lineExplorer(chosen=basin,initial='',activeLine=null){
  searchContext=null;
  const g=reset('search');main.append(btn('‹ Torna alle fermate',()=>search(),'context-back'));
  title('Esplora linee','Fermate associate nel catalogo · non ordine del percorso');
  const b=select(Object.entries(basins),chosen),q=el('input');q.placeholder='Cerca linea';q.value=initial;
  const out=el('section','','results');add(main,field('Bacino',b),field('Linea',q),out);
  b.onchange=()=>{basin=b.value;store.set('basin',basin);lineExplorer(b.value)};out.textContent='Caricamento…';
  try{
    const c=await getCatalog(chosen);if(g!==generation)return;
    const lines=new Map();
    for(const stop of c.stops)for(const route of new Set((stop.routes||[]).filter(x=>typeof x==='string'&&x.trim()))){
      if(!lines.has(route))lines.set(route,[]);lines.get(route).push(stop);
    }
    function staleNotice(){if(c.stale)out.append(el('p','Catalogo precedente (cache)','warn'));}
    function showLine(l){
      const stops=lines.get(l)||[];out.replaceChildren();
      add(out,btn('‹ Tutte le linee',render),el('h2','Linea '+l),el('p','Paline del catalogo, non sequenza né direzione della corsa.','muted'));staleNotice();
      const back=()=>lineExplorer(chosen,l,l);
      out.append(btn('Rilevazioni della linea',()=>occupancyView({basin:chosen,route:l,back})));
      const list=el('section','','stop-list');for(const stop of [...stops].sort((a,b)=>a.name.localeCompare(b.name,'it')).slice(0,100)){
        const button=stopButton(stop);button.onclick=()=>openStop(stop,back);list.append(button);
      }
      out.append(list);if(stops.length>100)out.append(el('p','Prime 100 paline mostrate.','muted'));
    }
    function render(){
      out.replaceChildren();staleNotice();
      const found=[...lines].filter(([l])=>Plan.normalize(l).includes(Plan.normalize(q.value))).sort(([a],[b])=>a.localeCompare(b,'it',{numeric:true}));
      for(const [l,stops] of found.slice(0,100)){
        const card=el('article','','panel line-result');add(card,el('h2','Linea '+l),el('p',stops.length+' paline associate','muted'),btn('Fermate della linea',()=>showLine(l)));out.append(card);
      }
      if(!found.length)out.append(el('p','Nessuna linea trovata.','muted'));else if(found.length>100)out.append(el('p','Prime 100 linee mostrate: affina la ricerca.','muted'));
    }
    q.oninput=render;if(activeLine&&lines.has(activeLine))showLine(activeLine);else render();
  }catch(e){if(g===generation)out.textContent=e.message;}
}
function showSearchPreview(s) {
  if(!searchContext||s.basin!==searchContext.basin)return;
  const ctx=searchContext;preview.hidden=false;
  const q=el('input');q.value=ctx.query;q.placeholder='Nome, palina o linea';
  const results=el('section','','results');
  add(preview,el('h2','Fermate'),el('p',basins[ctx.basin],'muted'),field('Filtra risultati',q),btn('Cambia bacino',()=>search(ctx.query),'secondary'),results);
  q.oninput=()=>{ctx.query=q.value;renderResults(results,ctx,s)};
  renderResults(results,ctx,s);
}
async function nearby(){searchContext=null;if(!navigator.geolocation){say('Posizione non disponibile');return}const g=reset('search');title('Vicino a me','Distanze in linea d’aria · posizione solo sul dispositivo');say('Richiesta posizione…');navigator.geolocation.getCurrentPosition(async p=>{try{const all=[];for(const b of Object.keys(basins)){try{all.push(...(await getCatalog(b)).stops)}catch{} if(g!==generation)return}if(!all.length)throw Error('Cataloghi non disponibili');const c={stops:all};const lat=p.coords.latitude,lon=p.coords.longitude,dist=s=>Math.hypot((s.lat-lat)*110540,(s.lon-lon)*111320*Math.cos(lat*Math.PI/180));main.replaceChildren();title('Fermate vicine','Tutti i bacini disponibili · precisione GPS '+Math.round(p.coords.accuracy)+' m');c.stops.filter(s=>Number.isFinite(s.lat)&&Number.isFinite(s.lon)).map(s=>({s,d:dist(s)})).sort((a,b)=>a.d-b.d).slice(0,30).forEach(x=>main.append(stopButton(x.s,Math.round(x.d)+' m · '+basins[x.s.basin]+' · '+x.s.stopId)))}catch(e){if(g===generation)say(e.message,'warn')}},()=>{if(g===generation)say('Permesso negato o posizione non disponibile','warn')},{timeout:15000,maximumAge:60000})}
function metroTimeline(active=null){const list=el('ol','','route-timeline metro-timeline');metro.forEach((station,i)=>{const li=el('li','','route-point'+(station===active?' selected':''));const b=stopButton({station,name:station,basin:'rimini'},'Stazione '+(i+1));if(station===active)b.setAttribute('aria-current','true');b.onclick=()=>{navSection='metro';openLive({station,name:station,basin:'rimini'},true,metroList);};li.append(b);list.append(li)});return list;}
function metroList(){searchContext=null;reset('metro');title('Metromare','Rimini ↔ Riccione · 17 stazioni');main.append(metroTimeline());}
function showMetroPreview(s){preview.setAttribute('aria-label','Stazioni Metromare');add(preview,el('h2','Metromare'),metroTimeline(s.station));preview.hidden=false;}

function openLive(s,isMetro,back=null,preferred=false){const origin=view; if(!back){if(origin==='home')back=home;else if(origin==='metro'||origin==='metroLive')back=metroList;else if(origin==='search'&&!searchContext)back=search;}const ctx=!isMetro&&['search','arrivals','trip','schedule'].includes(view)?searchContext:null;searchContext=ctx;const g=reset(isMetro?'metroLive':'arrivals');current={s,isMetro,back,preferred};filter='';if(back)main.append(btn('‹ '+(origin==='occupancy'?'Torna a capienza e mezzi':'Indietro'),back,'context-back'));const head=el('div','','stop-heading');add(head,el('h1',s.name||s.station),btn(favorite(s)?'★':'☆',e=>{}));const star=head.lastChild;star.setAttribute('aria-label','Preferito');star.setAttribute('aria-pressed',String(favorite(s)));star.onclick=()=>{toggle(s);star.textContent=favorite(s)?'★':'☆';star.setAttribute('aria-pressed',String(favorite(s)))};add(main,head,el('p',isMetro?'Metromare · attese riportate':`${basins[s.basin]} · ${s.stopId}`,'muted'));const f=el('input');f.placeholder='Filtra linea o destinazione';f.setAttribute('aria-label','Filtro arrivi');f.oninput=()=>{filter=norm(f.value);renderLive()};const controls=el('div','','row live-controls');add(main,controls,...(isMetro?[]:[f]),el('h2','Prossimi arrivi','section-heading'));controls.append(btn('Aggiorna',()=>{blocked=false;refresh(g)},'primary'));if(!isMetro&&s.routes?.length)controls.append(btn('Orari',()=>schedule(s)));if(isMetro){const details=el('details','','metro-technical');details.append(el('summary','Orari e dettagli delle paline'));controls.append(details);const i=metro.indexOf(s.station)+1;for(const n of [i,35-i])details.append(btn('Palina TRC'+String(n).padStart(3,'0'),async()=>{try{const c=await getCatalog('rimini');if(g!==generation)return;const st=c.stops.find(x=>x.stopId==='TRC'+String(n).padStart(3,'0'));if(st)openStop(st,()=>openLive(s,true,back))}catch(e){if(g===generation)say(e.message,'warn')}}))}if(preferred){const selectedFilter=el('div','','row');add(selectedFilter,el('small','Filtro: '+[s.favoriteLine,s.favoriteDestination].filter(Boolean).join(' · ')),btn('Mostra tutti',()=>{current.preferred=false;selectedFilter.remove();renderLive()},'secondary'));main.append(selectedFilter);}const live=el('section','','live');live.append(el('p','Caricamento arrivi…','muted'));main.append(live);if(isMetro)showMetroPreview(s);if(ctx){main.prepend(btn('Torna alle fermate',()=>search(ctx.query),'back-to-search context-back'));showSearchPreview(s)}refresh(g)}
// One foreground request at a time; expiry is a local repaint, never a request.
async function refresh(g) {
  if(g!==generation||!current||document.hidden||blocked)return;
  clearTimeout(timer);
  if(inflight){timer=setTimeout(()=>refresh(g),1000);return;}
  if(Date.now()<nextAllowed){timer=setTimeout(()=>refresh(g),Math.min(2147483647,nextAllowed-Date.now()));return;}
  inflight=true;nextAllowed=Math.max(nextAllowed,Date.now()+5000);const c=current;
  try {
    const r=await liveRequest(c.s,c.isMetro);
    if(g!==generation)return;
    failures=0;last=snapshot(r);if(Array.isArray(r.data))rememberFavorite(c.s,last);
    clearTimeout(expiryTimer);expiryTimer=setTimeout(()=>{if(g===generation&&!document.hidden)renderLive()},90000);
    renderLive();
  } catch(e) {
    if(g===generation){favoriteSnapshots.delete(stopKey(c.s));failures=Math.min(failures+1,3);blocked=e.status===403;last={...last,error:e.message};renderLive();}
    if(e.status===429)nextAllowed=Date.now()+Math.max(120000,Number.isFinite(e.retryAfter)?e.retryAfter:0);
  } finally {
    inflight=false;
    if(g===generation){clearTimeout(timer);if(!document.hidden&&!blocked)timer=setTimeout(()=>refresh(g),Math.min(2147483647,Math.max(60000*2**Math.min(failures,3),nextAllowed-Date.now())));}
  }
}
function renderLive() {
  const list=main.querySelector('.live');if(!list||!current)return;
  list.replaceChildren();
  if(last?.error)list.append(el('p',last.error,'warn live-notice'));
  if(!last?.r){if(!last?.error)list.append(el('p','Caricamento arrivi…','muted'));return;}
  const age=Math.max(Date.now()-last.at,performance.now()-last.mono);
  const fresh=ArrivalDisplay.fresh(age,last.r.state,!!last.error);
  const info=el('p',`Ricevuti alle ${new Date(last.at).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome'})} · ${fresh?'ultimo rilevamento':'realtime non aggiornato'}`,'live-meta '+(fresh?'muted':'warn'));
  info.setAttribute('role','status');list.append(info);
  if(last.r.sourceTime)info.append(document.createTextNode(' · '+last.r.sourceTime));
  for(const w of last.r.warnings||[])list.append(el('p',w,'warn'));
  if(last.r.state==='partial')list.append(el('p','Risposta parziale','warn'));
  const data=last.r.data||[], rows=data.filter(a=>(!current.preferred||ArrivalDisplay.matchesFavorite(a,current.s.favoriteLine,current.s.favoriteDestination))&&(!filter||norm(a.line+' '+a.destination).includes(filter)));
  if(!rows.length){list.append(el('p',data.length?'Nessuna corsa corrisponde al filtro.':'Nessuna corsa restituita.','panel'));return;}
  const sorted=[...rows].sort((a,b)=>ArrivalDisplay.sortKey(a,fresh,last.clock)-ArrivalDisplay.sortKey(b,fresh,last.clock));
  const groups=current.isMetro?[...new Set(sorted.map(a=>a.destination))].map(dest=>[dest,sorted.filter(a=>a.destination===dest)]):[['',sorted]];
  const layout=el('div','',current.isMetro?'metro-directions':'');list.append(layout);
  for(const [dest,group] of groups){const board=el('section','','arrival-board');if(dest)board.append(el('h3',dest));layout.append(board);
  if(current.isMetro&&fresh&&group.every(a=>a.status==='estimate'&&Number.isInteger(a.waitMinutes)&&a.waitMinutes>=0&&!a.tripId&&!a.scheduledTime&&!a.predictedTime)){
    board.classList.add('metro-summary');const first=ArrivalDisplay.describe(group[0],true);add(board,el('p',first.eta,'metro-next'),el('p','Prossimo passaggio al rilevamento','muted'));if(group.length>1)add(board,el('p','Successivi','muted'),el('p',group.slice(1).map(a=>ArrivalDisplay.describe(a,true).eta).join(' · '),'metro-follow'));continue;
  }
  for(const a of group) {
    const d=ArrivalDisplay.describe(a,fresh),card=el('article','','arrival'),body=el('div','','arrival-body'),eta=el('div','','eta');
    body.append(el('strong',a.destination));if(d.label!==d.eta)body.append(el('span',d.label,'arrival-status '+d.tone));else eta.classList.add('imminent');
    if(a.scheduledTime)add(body,el('small','Programmato '+a.scheduledTime));if(fresh&&a.status==='unknown'&&a.rawStatus)body.append(el('small','Fonte: '+a.rawStatus));
    eta.textContent=d.eta==='—'&&a.scheduledTime&&a.status!=='cancelled'?a.scheduledTime:d.eta;if(d.eta==='—'&&a.scheduledTime&&a.status!=='cancelled')eta.append(el('small','Solo programmato'));if(d.note)eta.append(el('small',d.note));
    add(card,lineTag(a.line),body,eta);
    if(a.tripId){const stop=current.s;card.append(btn('Percorso ›',()=>tripView(stop,a),'detail'));}
    board.append(card);
  }}
}
async function tripView(s,a,back=current?.back){const g=reset('trip');const reopen=()=>tripViewFrom(s,a,back);main.append(btn('‹ Torna agli arrivi',()=>openStop(s,back),'context-back'));title(a.line+' · '+a.destination,'Percorso programmato · non posizione GPS');if(a.line)main.append(btn('Rilevazioni della linea',()=>occupancyView({basin:s.basin,route:a.line,back:reopen})));const out=el('ol','','route-timeline');main.append(out);try{const r=await api('trip',{basin:s.basin,stopId:s.stopId,tripId:a.tripId});if(g!==generation)return;for(const p of r.data){const li=el('li','','route-point'+(p.selected?' selected':''));add(li,el('span',p.scheduledArrival,'route-time'),el('strong',p.name));if(p.selected)li.append(el('small','Fermata scelta'));else if(p.stopId)li.append(btn('Arrivi ›',async()=>{try{const c=await getCatalog(s.basin);if(g!==generation)return;const matches=c.stops.filter(x=>x.stopId===p.stopId);if(matches.length===1)openStop(matches[0],reopen);else say('Palina non associabile','warn')}catch(e){if(g===generation)say(e.message,'warn')}},'detail'));out.append(li)}if(!r.data.length)say('Nessuna fermata restituita');}catch(e){if(g===generation)say(e.message,'warn')}}
function tripViewFrom(s,a,back){tripView(s,a,back)}
async function schedule(s) {
  const back=current?.back;const g=reset('schedule');title('Orari programmati',s.name);main.append(btn('Torna agli arrivi',()=>openStop(s,back),'context-back'));
  const routes=select(s.routes.map(r=>[r,r]),s.routes[0]), date=el('input');date.type='date';date.value=dateToday();
  const list=el('section'), controls=el('div','','tool-actions');let request=0;
  const valid=token=>g===generation&&token===request;
  function invalidate(){request++;list.replaceChildren();}
  routes.onchange=invalidate;date.onchange=invalidate;
  add(controls,btn('Consulta',load,'primary'),btn('Avvisi linea',async()=>{
    const token=++request, route=routes.value;list.textContent='Caricamento…';
    try{const r=await api('alerts',{basin:s.basin,route});if(!valid(token))return;list.replaceChildren();r.data.forEach(x=>list.append(el('div',x.title+' · '+x.date+' '+x.excerpt,'panel')));if(!r.data.length)list.textContent='Nessun avviso restituito';}
    catch(e){if(valid(token))list.textContent=e.message;}
  }));
  add(main,field('Linea',routes),field('Data di servizio (25:15 = giorno seguente)',date),controls,list);
  async function load(){
    const token=++request, route=routes.value, day=date.value.replaceAll('-','');
    if(!Plan.runs([],{},day)){list.textContent='Data non valida';return;}
    list.textContent='Caricamento…';
    try{const key='line-'+s.basin+'-'+route;let d;
      try{d=(await api('schedule',{basin:s.basin,route})).data;await disk(key,d)}catch(e){d=await disk(key);if(!d)throw e;d={...d,stale:true}}
      if(!valid(token))return;
      const rows=Plan.schedule(d.dataset,s.stopId,day);list.replaceChildren(el('p',`${rows.length} passaggi programmati${d.stale?' · cache offline':''}`,'muted'));
      renderTimetable(list,rows);if(rows[0])list.append(schematic(rows[0].variant.shape));
    }catch(e){if(valid(token))list.textContent=e.message;}
  }
}
function renderTimetable(parent,rows){const by=Plan.groups(rows);for(const [dest,hours] of by){const section=el('section','','panel timetable');section.append(el('h2',dest));const table=el('table');const head=el('tr');for(const label of ['Ora','Minuti']){const th=el('th',label);th.scope='col';head.append(th)}table.append(add(el('thead'),head));const body=el('tbody');for(const [h,mins] of hours){const tr=el('tr'),th=el('th',h);th.scope='row';const td=el('td');for(const m of mins)td.append(el('span',m,'minute-chip'));add(tr,th,td);body.append(tr)}table.append(body);section.append(table);parent.append(section)}if(!rows.length)parent.append(el('p','Nessun passaggio programmato.','panel'))}
function schematic(points){const wrap=el('section','','panel');wrap.append(el('p','Tracciato schematico · non navigazione','muted'));if(!Array.isArray(points)||points.length<2||points.length>20000||!points.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])))return wrap;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 200');svg.setAttribute('class','map');svg.setAttribute('role','img');svg.setAttribute('aria-label','Tracciato geografico schematico');const xs=points.map(p=>p[1]),ys=points.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys),scale=Math.min(300/Math.max(1e-8,hi-lo),180/Math.max(1e-8,top-bot));const line=document.createElementNS(ns,'polyline');line.setAttribute('points',points.map(p=>[10+(p[1]-lo)*scale,10+(top-p[0])*scale].join(',')).join(' '));line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');svg.append(line);wrap.append(svg);return wrap}
function more() {
  searchContext=null;reset('more');
  title('Altro','Organizza il tuo viaggio e consulta le informazioni di servizio');
  const b=select(Object.entries(basins),basin), controls=el('section','','task-grid');
  function task(name,description,action){const button=btn('',action,'task-card');add(button,el('strong',name),el('small',description),el('span','›','stop-arrow'));controls.append(button);}
  task('Capienza e mezzi','Consulta l’affollamento e le fermate associate alle rilevazioni.',()=>occupancyView({basin:b.value}));
  task('Avvisi del bacino','Controlla deviazioni e modifiche al servizio.',()=>alertsView(b.value));
  add(main,field('Bacino',b),controls);
}
async function alertsView(b){
  const g=reset('alerts');main.append(btn('‹ Altro',more,'context-back'));title('Avvisi di servizio',basins[b]);
  const official=el('div','','official-links row');for(const [label,url] of [['Avvisi ufficiali','https://www.startromagna.it/infobus/?b='+b],['Corse non garantite','https://www.startromagna.it/corse-non-garantite/']]){const link=el('a',label);link.href=url;official.append(link);}const out=el('section','','tool-results');main.append(official,out);out.textContent='Caricamento…';
  try{const r=await api('alerts',{basin:b});if(g!==generation)return;out.replaceChildren();if(!r.data.length){out.textContent='Nessun avviso restituito da questa fonte; non significa assenza di deviazioni.';}for(const x of r.data){const card=el('article','','panel');add(card,el('h2',x.title),el('small',x.date),el('p',x.excerpt));out.append(card);}}
  catch(e){if(g===generation)out.textContent=e.message;}
}
// A selected catalog entry is required; free text never becomes a stop ID.
function stopPicker(stops,label,changed){
  const wrap=el('div','','stop-picker'),q=el('input'),options=el('div','','picker-options'),chosen=el('div','','muted picker-chosen');
  let selected=null;q.placeholder='Nome o codice fermata';q.autocomplete='off';chosen.setAttribute('role','status');
  function set(stop){selected=stop;q.value=stop?stop.name+' · '+stop.stopId:'';options.replaceChildren();chosen.replaceChildren();if(stop){const nearby=Plan.nearbyStops(stops,stop);if(nearby.length){const details=el('details','','nearby-options');details.append(el('summary','Paline vicine (entro 300 m)'),el('small','Distanza in linea d’aria; verifica il percorso a piedi.'));for(const x of nearby)details.append(btn(x.stop.name+' · '+x.stop.stopId+' · '+Math.round(x.meters)+' m',()=>set(x.stop),'picker-option'));chosen.append(details);}}changed();}
  function render(){selected=null;chosen.replaceChildren();options.replaceChildren();changed();if(!q.value.trim())return;const found=Plan.searchStops(stops,q.value,false);
    for(const s of found.slice(0,12)){const button=btn('',()=>{set(s);q.focus()},'picker-option');add(button,el('strong',s.name),el('small',s.stopId+' · '+(s.routes||[]).join(', ')));options.append(button);}
    if(!found.length)options.append(el('p','Nessuna fermata trovata','muted'));else if(found.length>12)options.append(el('small','Affina la ricerca per vedere altre paline.'));
  }
  q.oninput=render;q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&options.querySelector('button')){e.preventDefault();options.querySelector('button').focus()}if(e.key==='Escape')options.replaceChildren();});
  options.addEventListener('keydown',e=>{if(e.key==='Escape'){options.replaceChildren();q.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){const buttons=[...options.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);if(i>=0){e.preventDefault();const next=i+(e.key==='ArrowDown'?1:-1);if(next<0)q.focus();else buttons[Math.min(next,buttons.length-1)].focus();}}});
  add(wrap,field(label,q),chosen,options);return {wrap,get:()=>selected,set};
}
function journeyBar(legs){
  const wrap=el('div','','journey-chart'),segments=Plan.journeySegments(legs),total=segments.reduce((n,x)=>n+x.minutes,0);if(total<=0)return wrap;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 12');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');let x=0;const labels=el('div','','journey-labels');labels.setAttribute('aria-hidden','true');
  const legend=el('div','','journey-legend');for(const seg of segments){const width=300*seg.minutes/total,rect=document.createElementNS(ns,'rect');rect.setAttribute('x',String(x));rect.setAttribute('y','0');rect.setAttribute('width',String(width));rect.setAttribute('height','12');rect.setAttribute('class',seg.kind==='wait'?'journey-wait':seg.kind==='ride2'?'journey-ride2':'journey-ride');svg.append(rect);if(seg.minutes>0){const label=el('span',width>=55?(seg.kind==='wait'?seg.minutes+'′':ArrivalDisplay.lineLabel(seg.route)):'');label.style.flexGrow=String(seg.minutes);labels.append(label);}x+=width;legend.append(el('span',(seg.kind==='wait'?'Cambio':'Linea '+seg.route)+' · '+seg.minutes+' min',seg.kind));}const graphic=el('div','','journey-graphic');add(graphic,svg,labels);add(wrap,graphic,legend);return wrap;
}
async function planner(b){
  searchContext=null;const g=reset('planner');title('Pianifica viaggio','Orari programmati · massimo un cambio alla stessa palina');const basinSelect=select(Object.entries(basins),b);basinSelect.onchange=()=>planner(basinSelect.value);main.append(field('Bacino',basinSelect));
  const panel=el('section','','planner-form panel'),out=el('section','','tool-results'),fare=el('p','','muted');out.setAttribute('role','status');main.append(panel,out,fare);panel.textContent='Caricamento fermate…';
  try{const c=await getCatalog(b);if(g!==generation)return;panel.replaceChildren();let request=0,fareRequest=0;
    function invalidate(){request++;fareRequest++;out.replaceChildren();fare.textContent='';}
    const from=stopPicker(c.stops,'Partenza',invalidate),to=stopPicker(c.stops,'Destinazione',invalidate),d=el('input'),t=el('input');d.type='date';d.value=dateToday();t.type='time';t.value=clock();d.onchange=t.onchange=invalidate;
    const dates=el('div','','planner-dates'),actions=el('div','','tool-actions');add(dates,field('Data',d),field('Partenza dalle',t));
    function pair(){const f=from.get(),z=to.get();if(!f||!z||f.stopId===z.stopId){out.textContent='Seleziona due fermate diverse dai suggerimenti.';return null;}return [f.stopId,z.stopId];}
    add(actions,btn('Cerca collegamenti',async()=>{const p=pair();if(!p)return;const day=d.value.replaceAll('-',''),after=Plan.minutes(t.value);if(after===null||!Plan.runs([],{},day)){out.textContent='Data o ora non valida';return;}const token=++request;fareRequest++;out.textContent='Calcolo…';fare.textContent='';try{const r=await api('journey',{basin:b});if(g!==generation||token!==request)return;const found=Plan.journey(r.data,...p,day,after);out.replaceChildren(el('h2','Collegamenti programmati'));if(!found.length)out.append(el('p','Nessun collegamento trovato nei limiti della ricerca. Prova le paline vicine, se disponibili, oppure consulta gli orari ufficiali.','panel'));for(const legs of found){const card=el('article','','panel journey-result');const fmt=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),summary=Plan.journeySummary(legs);add(card,el('h2',fmt(summary.departure)+' – '+fmt(summary.arrival)),el('p',Plan.duration(summary.duration)+' · '+(legs.length===1?'Diretto':'1 cambio a '+legs[0].to+' · attesa '+Plan.duration(summary.transfers[0])),'muted'));card.append(journeyBar(legs));const detail=el('details','','journey-detail');detail.append(el('summary','Dettaglio viaggio'));legs.forEach((l,i)=>{if(i)detail.append(el('p','Cambio · '+summary.transfers[i-1]+' min','transfer'));detail.append(add(el('div','','journey-leg'),lineTag(l.route),el('p',fmt(l.departure)+' '+l.from+' → '+fmt(l.arrival)+' '+l.to)));});card.append(detail);out.append(card);}out.append(el('small','Ricerca limitata alle paline selezionate: massimo un cambio alla stessa palina.'));}catch(e){if(g===generation&&token===request)out.textContent=e.message;}},'primary'),btn('Calcola zone',async()=>{const p=pair();if(!p)return;const token=++fareRequest;fare.textContent='Calcolo zone…';try{const r=await api('fare',{basin:b,fromStop:p[0],toStop:p[1]});if(g===generation&&token===fareRequest)fare.textContent=r.data.zones>0?'Zone tariffarie: '+r.data.zones+' (prezzo non disponibile)':r.data.status;}catch(e){if(g===generation&&token===fareRequest)fare.textContent=e.message;}}));
    const swap=btn('↕ Inverti',()=>{const f=from.get(),z=to.get();if(f&&z){from.set(z);to.set(f);}},'swap-stops');swap.disabled=true;const updateSwap=()=>{swap.disabled=!(from.get()&&to.get());};panel.addEventListener('input',updateSwap);panel.addEventListener('click',updateSwap);add(panel,from.wrap,swap,to.wrap,dates,actions);if(c.stale)panel.append(el('p','Catalogo precedente (cache)','warn'));
  }catch(e){if(g===generation)panel.textContent=e.message;}
}
function settings(){searchContext=null;const g=reset('settings');title('Impostazioni');const s=select([['system','Sistema'],['light','Chiaro'],['dark','Scuro']],theme);s.onchange=()=>{theme=s.value;store.set('theme',theme);document.documentElement.dataset.theme=theme};const check=el('input');check.type='checkbox';check.checked=offline;check.onchange=()=>{offline=check.checked;store.set('offline',offline)};add(main,field('Tema',s),field('Memorizza cataloghi e orari offline (solo se autorizzato)',check),btn('Cancella dati offline',async()=>{offline=false;store.set('offline',false);check.checked=false;catalogs={};try{await new Promise((ok,no)=>{let r=indexedDB.deleteDatabase('romagnalive-'+new URL('./',location.href).pathname.replace(/[^a-z0-9]/gi,'_'));r.onsuccess=ok;r.onerror=no;r.onblocked=no});if(g===generation)say('Dati offline rimossi; preferiti conservati')}catch{if(g===generation)say('Impossibile rimuovere i dati; chiudi le altre schede','warn')}}));if(installPrompt)main.append(btn('Installa PWA',()=>installPrompt.prompt()));say('Per installare usa anche il menu del browser. Nessun aggiornamento in background.');const a=el('a','Infobus ufficiale');a.href='https://infobus.startromagna.it/';main.append(a)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>({home,search,metro:metroList,planner:()=>planner(basin),more}[b.dataset.tab])());$('settings').onclick=settings;function resumeLive(){clearTimeout(timer);if(!document.hidden&&view==='home'&&!inflight){home();return;}if(!document.hidden&&current){renderLive();clearTimeout(expiryTimer);if(last?.r){const g=generation;expiryTimer=setTimeout(()=>{if(g===generation)renderLive()},Math.max(0,90000-Math.max(Date.now()-last.at,performance.now()-last.mono)))}refresh(generation)}}document.addEventListener('visibilitychange',resumeLive);window.addEventListener('pageshow',e=>{if(e.persisted)resumeLive()});window.addEventListener('pagehide',()=>{clearTimeout(timer);clearTimeout(expiryTimer)});window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{if(reg.waiting)console.info('Aggiornamento disponibile al riavvio')}).catch(()=>{});home();
