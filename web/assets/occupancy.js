'use strict';
// Times refer to the measurement, never to the page refresh.
const OccupancyDisplay = {
  matchesLine(line, selected) { return selected==='all'||line===selected; },
  age(observed, now) {
    if (!Number.isSafeInteger(observed) || !Number.isFinite(now) || observed > now) return 'future';
    const seconds=now-observed;
    return seconds<=90?'recent':seconds<=300?'old':'stale';
  },
  label(level) { return ({full:'Completo',normal:'Normale',unavailable:'Non disponibile',unknown:'Stato sconosciuto'})[level] || 'Stato sconosciuto'; },
  describe(row,now) {
    const age=this.age(row.observedAt,now), label=this.label(row.level);
    return {age,label,tone:age==='recent'?(row.level==='full'?'danger':row.level==='normal'?'good':'neutral'):'neutral',
      note:({recent:'Rilevazione recente',old:'Ultimo dato noto',stale:'Dato obsoleto',future:'Orario non utilizzabile'})[age]};
  }
};
if(typeof module!=='undefined') module.exports=OccupancyDisplay;

// One in-memory snapshot, reused on return. No polling or persistent storage.
let occupancyNext=0, occupancyBusy=false, occupancyBlocked=false, occupancySnapshot=null, occupancyLoaded=0;
function occupancyView(initial={}){
  searchContext=null;const g=reset('occupancy');
  main.append(btn('‹ '+(initial.back?'Indietro':'Altro'),initial.back||more,'context-back'));
  title('Capienza e mezzi','Capienza e fermata al momento della rilevazione · non posizione GPS');
  if(initial.vehicleId) say('Ricerca per ID veicolo: corrispondenza tra le fonti non ancora verificata.','warn');
  const area=select([['all','Tutti i bacini'],...Object.entries(basins)],initial.basin||basin);
  const q=el('input');q.placeholder='Fermata, codice o veicolo';q.value=initial.query??initial.vehicleId??'';
  const route=select([['all','Tutte le linee']], 'all');
  const level=select([['all','Tutti gli stati'],['full','Completo'],['normal','Normale'],['unavailable','Non disponibile'],['unknown','Sconosciuto']],initial.level||'all');
  const controls=el('div','','occupancy-controls'),info=el('p','','muted'),notice=el('p','','warn'),out=el('section','','occupancy-board');
  info.setAttribute('role','status');notice.setAttribute('role','status');let routeChoice=initial.route||'all', ages=[];
  const now=()=>Math.floor(Date.now()/1000);
  function updateAge(){if(g!==generation||document.hidden)return;for(const {r,status,age} of ages){const d=OccupancyDisplay.describe(r,now()),seconds=now()-r.observedAt;status.className='arrival-status '+d.tone;age.textContent=d.age==='future'?d.note:(seconds<60?seconds+' s':Math.floor(seconds/60)+' min')+(d.age==='stale'?' · obsoleto':d.age==='old'?' · ultimo dato noto':'');}}
  function lines(){const values=[...new Set((occupancySnapshot?.data||[]).filter(r=>area.value==='all'||area.value===r.basin).map(r=>r.line))].sort((a,b)=>a.localeCompare(b,'it',{numeric:true}));route.replaceChildren();for(const v of ['all',...values]){const o=el('option',v==='all'?'Tutte le linee':v);o.value=v;route.append(o);}route.value=values.includes(routeChoice)?routeChoice:'all';routeChoice=route.value;}
  function render(){if(g!==generation||!occupancySnapshot)return;const snapshot=occupancySnapshot,query=norm(q.value.trim());
    const rows=snapshot.data.filter(r=>(area.value==='all'||area.value===r.basin)&&OccupancyDisplay.matchesLine(r.line,route.value)&&(level.value==='all'||level.value===r.level)&&(!query||(initial.vehicleId&&q.value.trim()===initial.vehicleId?r.vehicleId===initial.vehicleId:norm([r.stopName,r.stopId,r.vehicleId].join(' ')).includes(query))));
    ages=[];out.replaceChildren();info.textContent=`${rows.length} rilevazioni${rows.length>100?' · prime 100 mostrate':''} · acquisite alle ${new Date(occupancyLoaded*1000).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome'})}`;notice.textContent=(snapshot.warnings||[]).join(' · ')||(snapshot.state==='partial'?'Risposta parziale':'');
    if(!rows.length){out.append(el('p','Nessuna rilevazione corrispondente.','panel'));return;}
    const table=el('table','','occupancy-table'),thead=el('thead'),header=el('tr'),tbody=el('tbody');table.setAttribute('aria-label','Rilevazioni capienza');for(const name of ['Linea','Fermata rilevata','Mezzo','Capienza','Età del dato','Azioni']){const th=el('th',name);th.scope='col';header.append(th);}thead.append(header);add(table,thead,tbody);out.append(table);
    function cell(tr,label,node){const td=el('td');td.dataset.label=label;td.append(node);tr.append(td);}
    for(const r of rows.slice(0,100)){
      const d=OccupancyDisplay.describe(r,now()),tr=el('tr','','occupancy-row'),details=el('div','','arrival-body'),status=el('span',d.label,'arrival-status '+d.tone),age=el('small'),ageWrap=el('div','','arrival-body');
      add(details,el('strong',r.stopName),el('small',`${basins[r.basin]} · ${r.stopId}`));add(ageWrap,age,el('small',r.sourceTime));ages.push({r,status,age});
      const open=btn('Arrivi alla fermata',async()=>{open.disabled=true;try{const c=await getCatalog(r.basin);if(g!==generation)return;const found=c.stops.filter(s=>s.stopId===r.stopId);if(found.length!==1)throw Error('Palina non associabile al catalogo');const saved={...initial,basin:area.value,query:q.value,route:route.value,level:level.value};openStop(found[0],()=>occupancyView(saved));}catch(e){if(g===generation)notice.textContent=e.message;}finally{open.disabled=false;}},'occupancy-link');
      const tag=el('span',/^metromare$/i.test(r.line)?'M':r.line,'badge');tag.title=r.line;tag.setAttribute('aria-label',r.line);
      cell(tr,'Linea',tag);cell(tr,'Fermata',details);cell(tr,'Mezzo',el('span',r.vehicleId));cell(tr,'Capienza al rilevamento',status);cell(tr,'Età del dato',ageWrap);cell(tr,'',open);tbody.append(tr);
    }updateAge();
  }
  async function load(){if(occupancyBlocked){notice.textContent='Accesso negato dalla fonte. Richieste sospese in questa sessione.';return;}if(occupancyBusy||Date.now()<occupancyNext){notice.textContent='Attendi prima di richiedere un nuovo rilevamento.';return;}
    occupancyBusy=true;occupancyNext=Date.now()+60000;refreshButton.disabled=true;notice.textContent='Caricamento…';
    try{const r=await api('occupancy');if(!Array.isArray(r.data))throw Error('Rilevazioni non valide');occupancySnapshot=r;occupancyLoaded=now();if(g===generation){lines();render();}}
    catch(e){if(e.status===403)occupancyBlocked=true;if(e.status===429)occupancyNext=Math.max(occupancyNext,Date.now()+Math.max(120000,e.retryAfter||0));if(g===generation)notice.textContent=e.message;}
    finally{occupancyBusy=false;refreshButton.disabled=false;refreshButton.textContent=occupancySnapshot?'Aggiorna':'Carica rilevazioni';}
  }
  const refreshButton=btn(occupancySnapshot?'Aggiorna':'Carica rilevazioni',load,'primary');
  area.onchange=()=>{lines();render();};route.onchange=()=>{routeChoice=route.value;render();};q.oninput=level.onchange=render;
  add(controls,field('Bacino',area),field('Linea',route),field('Cerca',q),field('Capienza al rilevamento',level),refreshButton);add(main,controls,info,notice,out);
  if(occupancySnapshot){lines();render();}else load();localAgeTimer=setInterval(updateAge,1000);
}
