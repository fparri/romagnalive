'use strict';
const $=id=>document.getElementById(id), main=$('main'), preview=$('search-preview'), basins={rimini:'Rimini',ravenna:'Ravenna','forli-cesena':'Forlì-Cesena'}, metro=['Rimini Station','Kennedy','Pascoli','Lagomaggio','Toscanini','Bellariva','Marebello','Rivazzurra','Fiabilandia','Miramare Station','Miramare Airport','Marano',"D'Annunzio Nord",'Alba','Dante','Porto','Ceccarini Riccione Station'];
const scopeKey='rl-'+new URL('./',location.href).pathname+'-';const store={get(k,d){try{return JSON.parse(localStorage.getItem(scopeKey+k))??d}catch{return d}},set(k,v){try{localStorage.setItem(scopeKey+k,JSON.stringify(v))}catch{}}};let fav=store.get('favorites',[]),theme=store.get('theme','system'),offline=store.get('offline',false),basin=store.get('basin','rimini'),catalogs={},generation=0,timer=null,expiryTimer=null,inflight=false,failures=0,nextAllowed=0,blocked=false,view='home',current=null,filter='',last=null,installPrompt=null,searchContext=null, localAgeTimer=null;document.documentElement.dataset.theme=theme;
function el(tag,txt='',cl=''){const e=document.createElement(tag);e.textContent=txt;if(cl)e.className=cl;return e}function add(parent,...nodes){parent.append(...nodes);return parent}function btn(text,fn,cl=''){const b=el('button',text,cl);b.onclick=fn;return b}function title(t,sub=''){add(main,el('h1',t),el('p',sub,'muted'))}function say(t,cl='muted'){main.append(el('p',t,cl))}function reset(v){generation++;clearInterval(localAgeTimer);localAgeTimer=null;clearTimeout(timer);clearTimeout(expiryTimer);timer=null;expiryTimer=null;failures=0;blocked=false;view=v;current=null;last=null;main.replaceChildren();main.dataset.view=v;preview.replaceChildren();preview.hidden=true;$('settings').setAttribute('aria-current',v==='settings'?'page':'false');document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===(['arrivals','schedule','trip'].includes(v)?'search':['occupancy','planner','alerts'].includes(v)?'more':v)?'page':'false'));return generation}function norm(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}function select(values,chosen){const s=el('select');for(const [v,t] of values){const o=el('option',t);o.value=v;s.append(o)}s.value=chosen;return s}function dateToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date())}function clock(){return new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())}
async function api(action,p={}){const r=await fetch('api.php?'+new URLSearchParams({action,...p}),{cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(60000):undefined});let d;try{d=await r.json()}catch{d={};}if(!r.ok||d?.schemaVersion!==1){const e=Error(d?.message||(r.status===429?'Limite richieste: attendere':'Risposta non valida'));e.status=r.status;const retry=r.headers.get('Retry-After');if(retry)e.retryAfter=/^\d+$/.test(retry)?Number(retry)*1000:Math.max(0,Date.parse(retry)-Date.now());throw e;}return d}
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('romagnalive-'+new URL('./',location.href).pathname.replace(/[^a-z0-9]/gi,'_'),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}async function disk(k,value){if(!offline)return null;try{const d=await db();return await new Promise((ok,no)=>{const tx=d.transaction('data',value===undefined?'readonly':'readwrite'),s=tx.objectStore('data'),r=value===undefined?s.get(k):s.put(value,k);tx.oncomplete=()=>{d.close();ok(r.result)};tx.onerror=()=>{d.close();no(tx.error)}})}catch{return null}}
async function getCatalog(b){if(catalogs[b]&&Date.now()-catalogs[b].at<86400000)return catalogs[b].data;try{const r=await api('catalog',{basin:b});if(!Array.isArray(r.data?.stops))throw Error('Catalogo non valido');catalogs[b]={at:Date.now(),data:r.data};await disk('catalog-'+b,r.data);return r.data}catch(e){const old=catalogs[b]?.data||await disk('catalog-'+b);if(old)return {...old,stale:true};throw e}}
function favorite(s){return fav.some(x=>x.basin===s.basin&&x.stopId===s.stopId&&x.station===s.station)}function toggle(s){fav=favorite(s)?fav.filter(x=>!(x.basin===s.basin&&x.stopId===s.stopId&&x.station===s.station)):[...fav,s];store.set('favorites',fav)}function openStop(s,back=null){openLive(s,!!s.station,back)}function stopButton(s,label=''){
  const b=btn('',()=>openStop(s),'stop');
  const body=el('span','','stop-body');
  add(body,el('strong',s.name||s.station),el('small',label||`${basins[s.basin]||'Metromare'} · ${s.stopId||'Metromare'}`));
  const routes=el('span','','stop-routes');
  if(!label)for(const route of s.routes||[])routes.append(el('span',route,'route-chip'));
  if(routes.childElementCount)routes.setAttribute('aria-label','Linee '+s.routes.join(', '));
  const arrow=el('span','›','stop-arrow');arrow.setAttribute('aria-hidden','true');
  add(b,body,routes,arrow);return b;
}
function stopList(parent,stops){const list=el('section','','stop-list');for(const s of stops)list.append(stopButton(s));parent.append(list);return list}
function home(){searchContext=null;reset('home');title('Preferiti','Le fermate che usi più spesso');main.append(btn('Cerca una fermata',()=>search(),'primary'));if(!fav.length)say('Salva le fermate con la stella per ritrovarle qui.');stopList(main,fav)}
function matched(c,q){const v=norm(q.trim());return c.stops.filter(s=>!v||norm(s.name+' '+s.stopId+' '+(s.routes||[]).join(' ')).includes(v))}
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
  searchContext=null;const g=reset('search');title('Fermate','Trova una fermata e consulta i prossimi passaggi');
  const bs=select(Object.entries(basins),basin),q=el('input');q.value=initial;q.placeholder='Nome, palina o linea';q.setAttribute('aria-label','Ricerca fermata');
  const controls=el('section','','search-controls');controls.setAttribute('aria-label','Filtri ricerca');add(controls,field('Bacino',bs),field('Cerca fermata',q),btn('Vicino a me',nearby,'nearby-button'));
  const list=el('section','','results');add(main,controls,list);bs.onchange=()=>{basin=bs.value;store.set('basin',basin);search(q.value)};list.textContent='Caricamento catalogo…';
  try{const c=await getCatalog(basin);if(g!==generation)return;searchContext={catalog:c,query:q.value,basin};const render=()=>{searchContext.query=q.value;renderResults(list,searchContext)};q.oninput=render;render()}catch(e){if(g===generation)list.textContent=e.message}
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
function metroList(){searchContext=null;reset('metro');title('Metromare','17 stazioni · entrambe le direzioni');const list=el('section','','stop-list');metro.forEach((station,i)=>list.append(stopButton({station,name:station,basin:'rimini'},'Stazione '+(i+1))));main.append(list)}
function openLive(s,isMetro,back=null){const origin=view; if(!back){if(origin==='home')back=home;else if(origin==='metro')back=metroList;else if(origin==='search'&&!searchContext)back=search;}const ctx=!isMetro&&['search','arrivals','trip','schedule'].includes(view)?searchContext:null;searchContext=ctx;const g=reset(isMetro?'metro':'arrivals');current={s,isMetro,back};filter='';if(back)main.append(btn('‹ '+(origin==='occupancy'?'Torna a capienza e mezzi':'Indietro'),back,'context-back'));const head=el('div','','stop-heading');add(head,el('h1',s.name||s.station),btn(favorite(s)?'★':'☆',e=>{}));const star=head.lastChild;star.setAttribute('aria-label','Preferito');star.setAttribute('aria-pressed',String(favorite(s)));star.onclick=()=>{toggle(s);star.textContent=favorite(s)?'★':'☆';star.setAttribute('aria-pressed',String(favorite(s)))};add(main,head,el('p',isMetro?'Metromare · attese riportate':`${basins[s.basin]} · ${s.stopId}`,'muted'));const f=el('input');f.placeholder='Filtra linea o destinazione';f.setAttribute('aria-label','Filtro arrivi');f.oninput=()=>{filter=norm(f.value);renderLive()};const controls=el('div','','row live-controls');add(main,controls,f,el('h2','Prossimi arrivi','section-heading'));controls.append(btn('Aggiorna',()=>{blocked=false;refresh(g)},'primary'));if(!isMetro&&s.routes?.length)controls.append(btn('Orari',()=>schedule(s)));if(isMetro){const i=metro.indexOf(s.station)+1;for(const n of [i,35-i])controls.append(btn('Palina TRC'+String(n).padStart(3,'0'),async()=>{try{const c=await getCatalog('rimini');if(g!==generation)return;const st=c.stops.find(x=>x.stopId==='TRC'+String(n).padStart(3,'0'));if(st)openStop(st)}catch(e){if(g===generation)say(e.message,'warn')}}))}const live=el('section','','live');live.append(el('p','Caricamento arrivi…','muted'));main.append(live);if(ctx){main.prepend(btn('Torna alle fermate',()=>search(ctx.query),'back-to-search context-back'));showSearchPreview(s)}refresh(g)}
// One foreground request at a time; expiry is a local repaint, never a request.
async function refresh(g) {
  if(g!==generation||!current||document.hidden||blocked)return;
  clearTimeout(timer);
  if(inflight){timer=setTimeout(()=>refresh(g),1000);return;}
  if(Date.now()<nextAllowed){timer=setTimeout(()=>refresh(g),Math.min(2147483647,nextAllowed-Date.now()));return;}
  inflight=true;nextAllowed=Math.max(nextAllowed,Date.now()+5000);const c=current;
  try {
    const r=await api(c.isMetro?'metro':'arrivals',c.isMetro?{station:c.s.station}:{basin:c.s.basin,stopId:c.s.stopId,...(c.s.targetId?{targetId:c.s.targetId}:{})});
    if(g!==generation)return;
    failures=0;last={r,at:Date.now(),mono:performance.now(),error:null};
    clearTimeout(expiryTimer);expiryTimer=setTimeout(()=>{if(g===generation&&!document.hidden)renderLive()},90000);
    renderLive();
  } catch(e) {
    if(g===generation){failures=Math.min(failures+1,3);blocked=e.status===403;last={...last,error:e.message};renderLive();}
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
  const data=last.r.data||[], rows=data.filter(a=>!filter||norm(a.line+' '+a.destination).includes(filter));
  if(!rows.length){list.append(el('p',data.length?'Nessuna corsa corrisponde al filtro.':'Nessuna corsa restituita.','panel'));return;}
  const board=el('section','','arrival-board');list.append(board);
  for(const a of [...rows].sort((a,b)=>ArrivalDisplay.sortKey(a,fresh)-ArrivalDisplay.sortKey(b,fresh))) {
    const d=ArrivalDisplay.describe(a,fresh),card=el('article','','arrival'),body=el('div','','arrival-body'),eta=el('div','','eta');
    body.append(el('strong',a.destination));if(d.label!==d.eta)body.append(el('span',d.label,'arrival-status '+d.tone));else eta.classList.add('imminent');
    if(a.scheduledTime)add(body,el('small','Programmato '+a.scheduledTime));if(fresh&&a.status==='unknown'&&a.rawStatus)body.append(el('small','Fonte: '+a.rawStatus));
    eta.textContent=d.eta;if(d.note)eta.append(el('small',d.note));
    add(card,el('span',a.line,'badge'),body,eta);
    if(a.tripId){const stop=current.s;card.append(btn('Percorso ›',()=>tripView(stop,a),'detail'));}
    board.append(card);
  }
}
async function tripView(s,a){const back=current?.back;const g=reset('trip');title(a.line+' · '+a.destination,'Percorso programmato · non posizione GPS');main.append(btn('Torna agli arrivi',()=>openStop(s,back),'context-back'));if(a.vehicleId)main.append(btn('Cerca rilevazioni veicolo',()=>occupancyView({basin:s.basin,vehicleId:a.vehicleId,back:()=>{openStop(s,back)}})));try{const r=await api('trip',{basin:s.basin,stopId:s.stopId,tripId:a.tripId});if(g!==generation)return;for(const p of r.data)main.append(el('div',p.scheduledArrival+' · '+p.name+(p.selected?' · Fermata scelta':''),'timeline '+(p.selected?'selected':'')))}catch(e){if(g===generation)say(e.message,'warn')}}
async function schedule(s) {
  const back=current?.back;const g=reset('schedule');title('Orari programmati',s.name);main.append(btn('Torna agli arrivi',()=>openStop(s,back),'context-back'));
  const routes=select(s.routes.map(r=>[r,r]),s.routes[0]), date=el('input');date.type='date';date.value=dateToday();
  const list=el('section'), controls=el('div','','tool-actions');let request=0;
  const valid=token=>g===generation&&token===request;
  function invalidate(){request++;list.replaceChildren();}
  routes.onchange=invalidate;date.onchange=invalidate;
  add(controls,btn('Consulta',load,'primary'),btn('Avvisi linea (P2)',async()=>{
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
      rows.forEach(x=>list.append(el('p',x.time+' → '+x.dest,'panel')));if(rows[0])list.append(schematic(rows[0].variant.shape));
    }catch(e){if(valid(token))list.textContent=e.message;}
  }
}
function schematic(points){const wrap=el('section','','panel');wrap.append(el('p','Tracciato schematico · non navigazione','muted'));if(!Array.isArray(points)||points.length<2||points.length>20000||!points.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])))return wrap;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 200');svg.setAttribute('class','map');svg.setAttribute('role','img');svg.setAttribute('aria-label','Tracciato geografico schematico');const xs=points.map(p=>p[1]),ys=points.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys),scale=Math.min(300/Math.max(1e-8,hi-lo),180/Math.max(1e-8,top-bot));const line=document.createElementNS(ns,'polyline');line.setAttribute('points',points.map(p=>[10+(p[1]-lo)*scale,10+(top-p[0])*scale].join(',')).join(' '));line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');svg.append(line);wrap.append(svg);return wrap}
function more() {
  searchContext=null;reset('more');
  title('Altro','Organizza il tuo viaggio e consulta le informazioni di servizio');
  const b=select(Object.entries(basins),basin), controls=el('section','','task-grid');
  function task(name,description,action){const button=btn('',action,'task-card');add(button,el('strong',name),el('small',description),el('span','›','stop-arrow'));controls.append(button);}
  task('Pianifica viaggio','Scegli le fermate, l’orario e consulta le zone tariffarie.',()=>planner(b.value));
  task('Capienza e mezzi','Consulta l’affollamento e le fermate associate alle rilevazioni.',()=>occupancyView({basin:b.value}));
  task('Avvisi del bacino','Controlla deviazioni e modifiche al servizio.',()=>alertsView(b.value));
  add(main,field('Bacino',b),controls);say('Strumenti sperimentali: disponibilità subordinata all’attivazione sul server.');
}
async function alertsView(b){
  const g=reset('alerts');main.append(btn('‹ Altro',more,'context-back'));title('Avvisi di servizio',basins[b]);
  const out=el('section','','tool-results');main.append(out);out.textContent='Caricamento…';
  try{const r=await api('alerts',{basin:b});if(g!==generation)return;out.replaceChildren();if(!r.data.length)out.textContent='Nessun avviso restituito';for(const x of r.data){const card=el('article','','panel');add(card,el('h2',x.title),el('small',x.date),el('p',x.excerpt));out.append(card);}}
  catch(e){if(g===generation)out.textContent=e.message;}
}
// A selected catalog entry is required; free text never becomes a stop ID.
function stopPicker(stops,label,changed){
  const wrap=el('div','','stop-picker'),q=el('input'),options=el('div','','picker-options'),chosen=el('p','','muted');
  let selected=null;q.placeholder='Nome o codice fermata';q.autocomplete='off';
  function render(){selected=null;chosen.textContent='';options.replaceChildren();changed();const value=norm(q.value.trim());if(!value)return;const found=stops.filter(s=>norm(s.name+' '+s.stopId).includes(value));
    for(const s of found.slice(0,12)){const button=btn('',()=>{selected=s;q.value=s.name+' · '+s.stopId;options.replaceChildren();chosen.textContent='Palina selezionata: '+s.stopId;changed();},'picker-option');add(button,el('strong',s.name),el('small',s.stopId+' · '+(s.routes||[]).join(', ')));options.append(button);}
    if(!found.length)options.append(el('p','Nessuna fermata trovata','muted'));else if(found.length>12)options.append(el('small','Affina la ricerca per vedere altre paline.'));
  }
  q.oninput=render;add(wrap,field(label,q),chosen,options);return {wrap,get:()=>selected};
}
async function planner(b){
  const g=reset('planner');main.append(btn('‹ Altro',more,'context-back'));title('Pianifica viaggio',basins[b]+' · Orari programmati · massimo un cambio alla stessa palina');
  const panel=el('section','','planner-form panel'),out=el('section','','tool-results'),fare=el('p','','muted');out.setAttribute('role','status');main.append(panel,out,fare);panel.textContent='Caricamento fermate…';
  try{const c=await getCatalog(b);if(g!==generation)return;panel.replaceChildren();let request=0,fareRequest=0;
    function invalidate(){request++;fareRequest++;out.replaceChildren();fare.textContent='';}
    const from=stopPicker(c.stops,'Partenza',invalidate),to=stopPicker(c.stops,'Destinazione',invalidate),d=el('input'),t=el('input');d.type='date';d.value=dateToday();t.type='time';t.value=clock();d.onchange=t.onchange=invalidate;
    const dates=el('div','','planner-dates'),actions=el('div','','tool-actions');add(dates,field('Data',d),field('Partenza dalle',t));
    function pair(){const f=from.get(),z=to.get();if(!f||!z||f.stopId===z.stopId){out.textContent='Seleziona due fermate diverse dai suggerimenti.';return null;}return [f.stopId,z.stopId];}
    add(actions,btn('Cerca collegamenti',async()=>{const p=pair();if(!p)return;const day=d.value.replaceAll('-',''),after=Plan.minutes(t.value);if(after===null||!Plan.runs([],{},day)){out.textContent='Data o ora non valida';return;}const token=++request;fareRequest++;out.textContent='Calcolo…';fare.textContent='';try{const r=await api('journey',{basin:b});if(g!==generation||token!==request)return;const found=Plan.journey(r.data,...p,day,after);out.replaceChildren(el('h2','Collegamenti programmati'));if(!found.length)out.append(el('p','Nessun collegamento trovato nei limiti della ricerca.','panel'));for(const legs of found){const card=el('article','','panel journey-result');card.append(el('strong',legs.length===1?'Diretto':'1 cambio'));for(const l of legs)card.append(el('p',`${l.route} · ${Math.floor(l.departure/60)}:${String(l.departure%60).padStart(2,'0')} ${l.from} → ${Math.floor(l.arrival/60)}:${String(l.arrival%60).padStart(2,'0')} ${l.to}`));out.append(card);}out.append(el('small','Ricerca limitata: non garantisce tutte le coincidenze.'));}catch(e){if(g===generation&&token===request)out.textContent=e.message;}},'primary'),btn('Calcola zone',async()=>{const p=pair();if(!p)return;const token=++fareRequest;fare.textContent='Calcolo zone…';try{const r=await api('fare',{basin:b,fromStop:p[0],toStop:p[1]});if(g===generation&&token===fareRequest)fare.textContent=r.data.zones>0?r.data.zones+' zone · non è un prezzo':r.data.status;}catch(e){if(g===generation&&token===fareRequest)fare.textContent=e.message;}}));
    add(panel,from.wrap,to.wrap,dates,actions);if(c.stale)panel.append(el('p','Catalogo precedente (cache)','warn'));
  }catch(e){if(g===generation)panel.textContent=e.message;}
}
function settings(){searchContext=null;const g=reset('settings');title('Impostazioni');const s=select([['system','Sistema'],['light','Chiaro'],['dark','Scuro']],theme);s.onchange=()=>{theme=s.value;store.set('theme',theme);document.documentElement.dataset.theme=theme};const check=el('input');check.type='checkbox';check.checked=offline;check.onchange=()=>{offline=check.checked;store.set('offline',offline)};add(main,field('Tema',s),field('Memorizza cataloghi e orari offline (solo se autorizzato)',check),btn('Cancella dati offline',async()=>{offline=false;store.set('offline',false);check.checked=false;catalogs={};try{await new Promise((ok,no)=>{let r=indexedDB.deleteDatabase('romagnalive-'+new URL('./',location.href).pathname.replace(/[^a-z0-9]/gi,'_'));r.onsuccess=ok;r.onerror=no;r.onblocked=no});if(g===generation)say('Dati offline rimossi; preferiti conservati')}catch{if(g===generation)say('Impossibile rimuovere i dati; chiudi le altre schede','warn')}}));if(installPrompt)main.append(btn('Installa PWA',()=>installPrompt.prompt()));say('Per installare usa anche il menu del browser. Nessun aggiornamento in background.');const a=el('a','Infobus ufficiale');a.href='https://infobus.startromagna.it/';main.append(a)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>({home,search,metro:metroList,more}[b.dataset.tab])());$('settings').onclick=settings;document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden&&current){renderLive();clearTimeout(expiryTimer);if(last?.r){const g=generation;expiryTimer=setTimeout(()=>{if(g===generation)renderLive()},Math.max(0,90000-Math.max(Date.now()-last.at,performance.now()-last.mono)))}refresh(generation)}});window.addEventListener('pagehide',()=>{clearTimeout(timer);clearTimeout(expiryTimer)});window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(reg=>{if(reg.waiting)console.info('Aggiornamento disponibile al riavvio')}).catch(()=>{});home();
