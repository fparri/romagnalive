'use strict';
const $=id=>document.getElementById(id), main=$('main'), preview=$('search-preview'), basins={rimini:'Rimini',ravenna:'Ravenna','forli-cesena':'Forlì-Cesena'}, metro=['Rimini Station','Kennedy','Pascoli','Lagomaggio','Toscanini','Bellariva','Marebello','Rivazzurra','Fiabilandia','Miramare Station','Miramare Airport','Marano',"D'Annunzio Nord",'Alba','Dante','Porto','Ceccarini Riccione Station'];
const scopeKey='rl-'+new URL('./',location.href).pathname+'-';const store={get(k,d){try{return JSON.parse(localStorage.getItem(scopeKey+k))??d}catch{return d}},set(k,v){try{localStorage.setItem(scopeKey+k,JSON.stringify(v))}catch{}}};const favoriteSnapshots=new Map();let  navSection='home';let fav=store.get('favorites',[]),theme=store.get('theme','system'),offline=store.get('offline',false),basin=store.get('basin','rimini'),catalogs={},generation=0,timer=null,expiryTimer=null,inflight=false,failures=0,nextAllowed=0,blocked=false,view='home',current=null,filter='',last=null,installPrompt=null,searchContext=null, localAgeTimer=null;document.documentElement.dataset.theme=theme;
function el(tag,txt='',cl=''){const e=document.createElement(tag);e.textContent=txt;if(cl)e.className=cl;return e}function add(parent,...nodes){parent.append(...nodes);return parent}// Local original vector icons; text remains the accessible name of each action.
const glyphPaths={"refresh":"M20 9 A8 8 0 1 0 20 15 M20 3 V9 H14","calendar":"M4 5 H20 V21 H4 Z M8 3 V7 M16 3 V7 M4 10 H20 M8 14 H10 M14 14 H16 M8 17 H10","clock":"M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 M12 7 V12 L16 14","back":"M19 12 H5 M11 6 L5 12 L11 18","next":"M9 5 L16 12 L9 19","search":"M10 3 A7 7 0 1 0 10 17 A7 7 0 1 0 10 3 M15 15 L21 21","pin":"M12 22 C9 18 5 14 5 9 A7 7 0 1 1 19 9 C19 14 15 18 12 22 Z M12 6 A3 3 0 1 0 12 12 A3 3 0 1 0 12 6","bus":"M5 18 V6 Q5 3 8 3 H16 Q19 3 19 6 V18 Z M5 10 H19 M8 14 H9 M15 14 H16 M7 18 V21 M17 18 V21","bell":"M5 17 H19 L17 14 V9 A5 5 0 0 0 7 9 V14 Z M10 20 Q12 23 14 20","route":"M5 3 A2 2 0 1 0 5 7 A2 2 0 1 0 5 3 M19 17 A2 2 0 1 0 19 21 A2 2 0 1 0 19 17 M7 5 H16 Q21 5 21 9 Q21 12 16 12 H8 Q3 12 3 16 Q3 19 8 19 H17","swap":"M8 3 V21 M4 7 L8 3 L12 7 M16 21 V3 M12 17 L16 21 L20 17","filter":"M3 5 H21 L14 13 V20 L10 18 V13 Z","edit":"M4 16 L15 5 L19 9 L8 20 H4 Z M13 7 L17 11 M17 3 L21 7","up":"M12 20 V4 M6 10 L12 4 L18 10","down":"M12 4 V20 M6 14 L12 20 L18 14","star":"M12 3 L15 9 L22 10 L17 15 L18 22 L12 19 L6 22 L7 15 L2 10 L9 9 Z","check":"M4 12 L9 17 L20 6","warning":"M12 3 L22 21 H2 Z M12 9 V14 M12 17 V18","zone":"M3 7 L9 4 L15 7 L21 4 V17 L15 20 L9 17 L3 20 Z M9 4 V17 M15 7 V20","settings":"M9 3 H15 L16 6 L19 6 L22 11 L20 14 L20 17 L16 18 L14 21 H10 L8 18 L4 17 L4 14 L2 11 L5 6 H8 Z M12 8 A4 4 0 1 0 12 16 A4 4 0 1 0 12 8"};
const actionGlyphs={"Aggiorna":"refresh","Aggiorna anteprima":"refresh","Carica rilevazioni":"refresh","Carica / aggiorna rilevazioni":"refresh","Orari":"clock","Tutti gli arrivi ›":"clock","Tutti gli arrivi":"clock","Arrivi alla fermata":"clock","Arrivi ›":"clock","Cerca una fermata":"search","Cerca fermata":"search","Consulta":"search","Esplora linee":"search","Fermate della linea":"search","Vicino a me":"pin","Capienza e mezzi":"bus","Rilevazioni della linea":"bus","Avvisi del bacino":"bell","Avvisi di servizio":"bell","Dati ufficiali":"zone","Biglietti e zone":"zone","Percorsi e varianti":"route","Fermate della zona":"search","Zona tariffaria":"zone","Avvisi linea":"bell","Avvisi ufficiali":"bell","Corse non garantite":"warning","Cerca collegamenti":"route","Percorso ›":"route","↕ Inverti":"swap","Inverti":"swap","Linea e direzione":"filter","Arrivi filtrati ›":"filter","Azzera filtri":"filter","Mostra tutti":"filter","Rinomina":"edit","↑":"up","↓":"down","Salva":"check","Calcola zone":"zone","⚙":"settings","Impostazioni":"settings","Torna agli arrivi":"back","Torna alle fermate":"back","‹ Altro":"back","‹ Indietro":"back","‹ Torna agli arrivi":"back","‹ Torna alle fermate":"back","‹ Tutte le linee":"back","‹ Torna a capienza e mezzi":"back"};
const shortActions={"Arrivi alla fermata":"Arrivi","Aggiorna anteprima":"Aggiorna","Tutti gli arrivi ›":"Tutti gli arrivi","Arrivi filtrati ›":"Arrivi filtrati","Arrivi ›":"Arrivi","Percorso ›":"Percorso","↕ Inverti":"Inverti","↑":"","↓":"","⚙":"","‹ Altro":"Altro","‹ Indietro":"Indietro","‹ Torna agli arrivi":"Torna agli arrivi","‹ Torna alle fermate":"Torna alle fermate","‹ Tutte le linee":"Tutte le linee","‹ Torna a capienza e mezzi":"Torna a capienza e mezzi"};
function glyph(name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('ui-glyph');path.setAttribute('d',glyphPaths[name]);svg.append(path);return svg;}
function actionLabel(b,text){const key=Object.hasOwn(actionGlyphs,text)?actionGlyphs[text]:null;b.replaceChildren();b.classList.remove('icon-action');b.removeAttribute('aria-label');b.removeAttribute('title');if(key){b.classList.add('icon-action');b.append(glyph(key));const visible=Object.hasOwn(shortActions,text)?shortActions[text]:text;if(visible)b.append(el('span',visible));if(visible!==text){b.setAttribute('aria-label',text);b.title=text;}}else b.append(document.createTextNode(text));return b;}
function btn(text,fn,cl=''){const b=el('button','',cl);actionLabel(b,text);b.onclick=fn;return b}
function title(t,sub=''){main.append(el('h1',t));if(sub)main.append(el('p',sub,'muted'))}function say(t,cl='muted'){main.append(el('p',t,cl))}function reset(v){if(['home','search','metro','more','planner'].includes(v))navSection=v;else if(['occupancy','alerts'].includes(v))navSection='more';generation++;clearInterval(localAgeTimer);localAgeTimer=null;clearTimeout(timer);clearTimeout(expiryTimer);timer=null;expiryTimer=null;failures=0;blocked=false;view=v;current=null;last=null;main.replaceChildren();main.dataset.view=v;preview.replaceChildren();preview.hidden=true;preview.setAttribute('aria-label','Risultati della ricerca');$('settings').setAttribute('aria-current',v==='settings'?'page':'false');document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===(['arrivals','schedule','trip','metroLive'].includes(v)?navSection:['occupancy','alerts'].includes(v)?'more':v)?'page':'false'));return generation}function norm(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}function select(values,chosen){const s=el('select');for(const [v,t] of values){const o=el('option',t);o.value=v;s.append(o)}s.value=chosen;return s}function dateToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date())}function clock(){return new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())}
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
  const arrow=glyph('next');arrow.classList.add('stop-arrow');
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
  searchContext=null;reset('home');title('Preferiti');main.append(btn('Cerca una fermata',()=>search(),'primary'));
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
function field(label,control){const wrap=el('label','','field');control.setAttribute('aria-label',label);add(wrap,el('span',label),control);return wrap}
async function search(initial=''){
  searchContext=null;const g=reset('search');title('Esplora','Fermate, linee e dintorni');main.append(add(el('div','','row'),btn('Esplora linee',()=>lineExplorer(),'secondary'),btn('Dati ufficiali',()=>officialView(basin,'stops',search),'secondary')));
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
      out.append(add(el('div','','row'),btn('Percorsi e varianti',()=>lineVariants(chosen,l,back)),btn('Rilevazioni della linea',()=>occupancyView({basin:chosen,route:l,back}))));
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

function openLive(s,isMetro,back=null,preferred=false){const origin=view; if(!back){if(origin==='home')back=home;else if(origin==='metro'||origin==='metroLive')back=metroList;else if(origin==='search'&&!searchContext)back=search;}const ctx=!isMetro&&['search','arrivals','trip','schedule'].includes(view)?searchContext:null;searchContext=ctx;const g=reset(isMetro?'metroLive':'arrivals');current={s,isMetro,back,preferred};filter='';if(back)main.append(btn('‹ '+(origin==='occupancy'?'Torna a capienza e mezzi':'Indietro'),back,'context-back'));const head=el('div','','stop-heading');add(head,el('h1',s.name||s.station),btn(favorite(s)?'★':'☆',e=>{}));const star=head.lastChild;star.classList.add('icon-action','favorite-star');star.replaceChildren(glyph('star'));star.setAttribute('aria-label','Preferito');star.setAttribute('aria-pressed',String(favorite(s)));star.onclick=()=>{toggle(s);star.setAttribute('aria-pressed',String(favorite(s)))};add(main,head,el('p',isMetro?'Metromare · attese riportate':`${basins[s.basin]} · ${s.stopId}`,'muted'));const f=el('input');f.placeholder='Filtra linea o destinazione';f.setAttribute('aria-label','Filtro arrivi');f.oninput=()=>{filter=norm(f.value);renderLive()};const controls=el('div','','row live-controls');add(main,controls,...(isMetro?[]:[f]),el('h2','Prossimi arrivi','section-heading'));controls.append(btn('Aggiorna',()=>{blocked=false;refresh(g)},'primary'));if(!isMetro&&s.routes?.length)controls.append(btn('Orari',()=>schedule(s)));if(!isMetro&&s.stopId){const info=el('small'),z=btn('Zona tariffaria',async()=>{z.disabled=true;info.textContent='Caricamento…';try{const r=await api('stop-zone',{basin:s.basin,stopId:s.stopId});if(g===generation){info.textContent=r.data.zone?`${r.data.name||'Zona'} (${r.data.zone})`:'Zona non disponibile';z.remove();}}catch(e){if(g===generation)info.textContent=e.message;if(e.status!==403&&e.status!==429)z.disabled=false;}},'detail');add(controls,z,info);}if(isMetro){const details=el('details','','metro-technical');details.append(el('summary','Orari e dettagli delle paline'));controls.append(details);const i=metro.indexOf(s.station)+1;for(const n of [i,35-i])details.append(btn('Palina TRC'+String(n).padStart(3,'0'),async()=>{try{const c=await getCatalog('rimini');if(g!==generation)return;const st=c.stops.find(x=>x.stopId==='TRC'+String(n).padStart(3,'0'));if(st)openStop(st,()=>openLive(s,true,back))}catch(e){if(g===generation)say(e.message,'warn')}}))}if(preferred){const selectedFilter=el('div','','row');add(selectedFilter,el('small','Filtro: '+[s.favoriteLine,s.favoriteDestination].filter(Boolean).join(' · ')),btn('Mostra tutti',()=>{current.preferred=false;selectedFilter.remove();renderLive()},'secondary'));main.append(selectedFilter);}const live=el('section','','live');live.append(el('p','Caricamento arrivi…','muted'));main.append(live);if(isMetro)showMetroPreview(s);if(ctx){main.prepend(btn('Torna alle fermate',()=>search(ctx.query),'back-to-search context-back'));showSearchPreview(s)}refresh(g)}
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
  const info=el('p',`Ricevuti alle ${new Date(last.at).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome'})} · ${fresh?'attese al rilevamento':'realtime non aggiornato'}`,'live-meta '+(fresh?'muted':'warn'));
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
    board.classList.add('metro-summary');const first=ArrivalDisplay.describe(group[0],true);add(board,el('p',first.eta,'metro-next'),el('p','Prossimo passaggio','muted'));if(group.length>1)add(board,el('p','Successivi','muted'),el('p',group.slice(1).map(a=>ArrivalDisplay.describe(a,true).eta).join(' · '),'metro-follow'));continue;
  }
  for(const a of group) {
    const d=ArrivalDisplay.describe(a,fresh),card=el('article','','arrival'),body=el('div','','arrival-body'),eta=el('div','','eta');
    body.append(el('strong',a.destination));if(d.label!==d.eta)body.append(el('span',d.label,'arrival-status '+d.tone));else eta.classList.add('imminent');
    const scheduledOnly=d.eta==='—'&&a.scheduledTime&&a.status!=='cancelled';if(a.scheduledTime&&!scheduledOnly)add(body,el('small','Programmato '+a.scheduledTime));if(fresh&&a.status==='unknown'&&a.rawStatus)body.append(el('small','Fonte: '+a.rawStatus));
    eta.textContent=scheduledOnly?a.scheduledTime:d.eta;if(scheduledOnly)eta.append(el('small','Solo programmato'));const note=d.note==='Attesa al rilevamento'?'':d.note.replace(' · al rilevamento','');if(note)eta.append(el('small',note));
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
function schematic(points){const wrap=el('section','','panel');wrap.append(el('p','Tracciato schematico · non navigazione','muted'));if(!RouteMap.valid(points))return wrap;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 200');svg.setAttribute('class','map');svg.setAttribute('role','img');svg.setAttribute('aria-label','Tracciato geografico schematico');const projected=points.map(p=>RouteMap.project(p,0)),xs=projected.map(p=>p[0]),ys=projected.map(p=>-p[1]),lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys),scale=Math.min(300/Math.max(1e-8,hi-lo),180/Math.max(1e-8,top-bot));const line=document.createElementNS(ns,'polyline');line.setAttribute('points',projected.map(p=>[10+(p[0]-lo)*scale,10+(top+p[1])*scale].join(',')).join(' '));line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');svg.append(line);wrap.append(svg);const mapButton=btn('Mostra mappa',()=>{if(map){map.remove();map=null;svg.removeAttribute('hidden');mapButton.textContent='Mostra mappa'}else{svg.setAttribute('hidden','');map=RouteMap.mount(wrap,points);mapButton.textContent='Solo schema'}},'secondary');let map=null;wrap.append(mapButton);mapButton.title='Carica lo sfondo OpenStreetMap direttamente dal fornitore';return wrap}
function more() {
  searchContext=null;reset('more');
  title('Altro');
  const b=select(Object.entries(basins),basin), controls=el('section','','task-grid');
  function task(name,description,action){const button=btn('',action,'task-card');const image=glyph(actionGlyphs[name]||'zone');image.classList.add('task-glyph');const copy=add(el('span','','task-copy'),el('strong',name),el('small',description));add(button,image,copy,glyph('next'));controls.append(button);}
  task('Capienza e mezzi','Affollamento e ultime rilevazioni',()=>occupancyView({basin:b.value}));
  task('Avvisi di servizio','Deviazioni e modifiche',()=>alertsView(b.value));
  task('Biglietti e zone','Rivendite e informazioni tariffarie',()=>officialView(b.value,'retailers',more));
  add(main,field('Bacino',b),controls);
}
async function alertsView(b){
  const g=reset('alerts');main.append(btn('‹ Altro',more,'context-back'));title('Avvisi di servizio','Archivio ufficiale · tutti i bacini');
  const official=el('div','','official-links row');for(const [label,url] of [['Avvisi ufficiali','https://www.startromagna.it/infobus/'],['Corse non garantite','https://www.startromagna.it/corse-non-garantite/']]){const link=el('a','','icon-action');add(link,glyph(actionGlyphs[label]),el('span',label));link.href=url;official.append(link);}const out=el('section','','official-list');main.append(official,el('p','Apri un avviso per verificarne validità, linee e date.','muted'),out);out.setAttribute('role','status');out.textContent='Caricamento…';
  try{const rows=await officialRows('archive',b);if(g!==generation)return;if(!rows.length)throw Error('Archivio non disponibile');out.replaceChildren();out.removeAttribute('role');for(const x of rows){if(!/^https:\/\/www\.startromagna\.it\/infobus\/[a-zA-Z0-9%_-]+\/?$/.test(x.url))continue;const link=el('a','','official-row');link.href=x.url;add(link,el('strong',x.title),glyph('next'));out.append(link);}if(!out.childElementCount)throw Error('Archivio non riconosciuto');}
  catch(e){if(g===generation){out.replaceChildren();out.append(add(el('div','','official-empty'),el('h2','Consulta gli avvisi ufficiali'),el('p','Elenco interno non disponibile.','muted'),el('small',e.message)));}}
}
const officialFamilies={stops:'Fermate e zone',lines:'Linee ufficiali',localities:'Località e zone',retailers:'Rivendite',zones:'Zone tariffarie',matrix:'Matrice zonale'};
const officialCache=new Map();let officialNext=0,officialBlocked=false,officialBusy=false;
async function officialRows(family,b){const key=['matrix','archive'].includes(family)?family:b+':'+family,old=officialCache.get(key);if(old&&Date.now()-old.at<(family==='archive'?300000:86400000))return old.data;if(officialBlocked)throw Error('Accesso alla fonte negato');if(officialBusy||Date.now()<officialNext)throw Error('Attendi prima di consultare un altro dataset.');officialBusy=true;officialNext=Date.now()+1000;try{const r=(await api(family==='archive'?'archive':'official',{basin:b,family})).data;if(!Array.isArray(family==='archive'?r:r?.rows))throw Error('Dati ufficiali non riconosciuti');officialCache.set(key,{at:Date.now(),data:r});return r;}catch(e){if(e.status===403)officialBlocked=true;if(e.status===429)officialNext=Date.now()+Math.max(120000,e.retryAfter||0);throw e;}finally{officialBusy=false;}}
function officialView(b,family,back,zoneFilter='',initialQuery=''){
  searchContext=null;const g=reset(back===more?'more':'search');main.append(btn('‹ Indietro',back,'context-back'));title(officialFamilies[family],zoneFilter?'Fermate della zona '+zoneFilter:'Start Romagna · Open Data');
  const area=select(Object.entries(basins),b),kind=select(Object.entries(officialFamilies),family),q=el('input');q.placeholder=family==='matrix'?'Origine e destinazione, nome o codice':'Cerca per nome o codice';q.value=initialQuery;
  const controls=el('div','','official-tools'),out=el('section','','official-list'),status=el('p','','muted');status.setAttribute('role','status');const source=el('a','Fonte e licenza CC BY 3.0 Italia','official-source');source.href='https://servizi.startromagna.it/opendata/';add(controls,field('Bacino',area),field('Dati',kind));add(main,controls,field('Cerca',q),btn('Consulta',load,'primary'),status,out,source);if(family==='retailers'){const link=el('a','Cerca sul sito Start Romagna','official-source');link.href='https://www.startromagna.it/biglietti/punti-vendita/';status.after(link);}if(family==='matrix')status.before(el('small','Relazione fra zone di origine e destinazione; non è il prezzo né una verifica dell’itinerario.'));
  let rows=null,request=0;area.disabled=family==='matrix';
  area.onchange=kind.onchange=()=>officialView(area.value,kind.value,back);
  function render(){if(!rows)return;out.replaceChildren();const terms=norm(q.value).trim().split(/\s+/).filter(Boolean);const selected=rows.rows.filter(x=>(!zoneFilter||x.zone===zoneFilter||x.zone?.endsWith(' ('+zoneFilter+')'))&&terms.every(t=>norm([x.title,x.detail,x.id,x.zone,x.origin,x.destination].filter(Boolean).join(' ')).includes(t)));status.textContent=selected.length+' risultati'+(selected.length>100?' · primi 100':'')+(rows.rejected?' · '+rows.rejected+' record non riconosciuti':'');if(!selected.length)out.append(el('p','Nessun risultato.','official-empty'));for(const x of selected.slice(0,100)){const card=el('article','','official-row'),copy=el('div');add(copy,el('h3',x.title),el('small',[family==='stops'||family==='lines'?x.id:'',x.detail].filter(Boolean).join(' · ')));card.append(copy);if(family==='matrix')card.append(el('strong',x.zones+' zone'));if(family==='stops')card.append(btn('Arrivi alla fermata',async()=>{try{const c=await getCatalog(b);if(g!==generation)return;const found=c.stops.filter(s=>s.stopId===x.id);if(found.length!==1)throw Error('Palina non associabile al catalogo arrivi');openStop(found[0],()=>officialView(b,family,back,zoneFilter,q.value));}catch(e){if(g===generation)status.textContent=e.message;}}));if(family==='lines')card.append(btn('Percorsi e varianti',()=>lineVariants(b,x.id,()=>officialView(b,family,back,'',q.value))));if(family==='localities'||family==='zones')card.append(btn('Fermate della zona',()=>officialView(b,'stops',()=>officialView(b,family,back,'',q.value),x.zone||x.id)));out.append(card);}}
  async function load(){const token=++request;status.textContent='Caricamento…';try{const r=await officialRows(family,b);if(g!==generation||token!==request)return;rows=r;render();}catch(e){if(g===generation&&token===request){rows=null;out.replaceChildren();status.textContent=e.message+(family==='retailers'?' · consulta la ricerca ufficiale.':'');}}}
  q.oninput=render;load();
}
async function lineVariants(b,route,back){searchContext=null;const g=reset('search');main.append(btn('‹ Indietro',back,'context-back'));title('Linea '+route,'Percorsi programmati · varianti');const out=el('section');main.append(out);out.textContent='Caricamento…';try{const d=(await api('schedule',{basin:b,route})).data.dataset;if(g!==generation)return;if(!Array.isArray(d?.variants)||!d.variants.length)throw Error('Varianti non disponibili');const v=select(d.variants.map((x,i)=>[String(i),x.label||'Variante '+(i+1)]),'0'),content=el('section','','variant-content');out.replaceChildren(field('Variante',v),content);function render(){const a=d.variants[Number(v.value)];content.replaceChildren();if(!Array.isArray(a.stops))return;content.append(schematic(a.shape));const list=el('ol','','route-timeline');for(const stop of a.stops){const li=el('li','','route-point');add(li,el('strong',stop.name||stop.id));if(stop.id)li.append(btn('Arrivi ›',async()=>{try{const c=await getCatalog(b);if(g!==generation)return;const m=c.stops.filter(s=>s.stopId===stop.id);if(m.length!==1)throw Error('Palina non associabile');openStop(m[0],()=>lineVariants(b,route,back));}catch(e){if(g===generation)say(e.message,'warn');}},'detail'));list.append(li);}content.append(list);}v.onchange=render;render();}catch(e){if(g===generation)out.textContent=e.message+' · verifica la corrispondenza della linea nel catalogo orari.';}}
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
