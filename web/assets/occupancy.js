'use strict';
// Times refer to the measurement, never to the page refresh.
const OccupancyDisplay = {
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

// A single on-demand snapshot. No automatic requests, disk cache or inferred GPS.
let occupancyNext=0, occupancyBusy=false, occupancyBlocked=false;
function occupancyView(initial=null){
  searchContext=null;const g=reset('occupancy');
  title('Capienza e mezzi','Rilevazioni di Start Romagna · non posizione GPS');
  if(initial) say('Ricerca per identificativi della corsa: corrispondenza tra le fonti non ancora verificata.','warn');
  const area=select([['all','Tutti i bacini'],...Object.entries(basins)],initial?.basin||basin);
  const q=el('input');q.placeholder='Linea, fermata, codice o veicolo';q.value=initial?.vehicleId||'';
  const level=select([['all','Tutti gli stati'],['full','Completo'],['normal','Normale'],['unavailable','Non disponibile'],['unknown','Sconosciuto']],'all');
  const controls=el('div','','occupancy-controls'),info=el('p','','muted'),out=el('section','','occupancy-board');
  info.setAttribute('role','status');let snapshot=null, loadedAt=0;
  const render=()=>{
    if(g!==generation||!snapshot)return;
    const query=norm(q.value.trim());
    const rows=snapshot.data.filter(r=>(area.value==='all'||area.value===r.basin)&&(level.value==='all'||level.value===r.level)&&(!query||(initial?.vehicleId && q.value.trim()===initial.vehicleId?r.vehicleId===initial.vehicleId:norm([r.line,r.stopName,r.stopId,r.vehicleId].join(' ')).includes(query))));
    out.replaceChildren();info.textContent=`${rows.length} rilevazioni${rows.length>100?' · prime 100 mostrate':''} · acquisite alle ${new Date(loadedAt*1000).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome'})}${snapshot.state==='partial'?' · risposta parziale':''}`;
    if(!rows.length){out.append(el('p','Nessuna rilevazione corrispondente.','panel'));return;}
    for(const r of rows.slice(0,100)){
      const d=OccupancyDisplay.describe(r,loadedAt), card=el('article','','occupancy-row'), details=el('div','','arrival-body'), status=el('div','','occupancy-status');
      add(details,el('strong',r.stopName),el('small',`${basins[r.basin]} · ${r.stopId} · Veicolo ${r.vehicleId}`));
      add(status,el('span',d.label+' al rilevamento','arrival-status '+d.tone),el('small',d.note+' al caricamento'),el('small',r.sourceTime));
      const open=btn('Apri fermata',async()=>{
        open.disabled=true;try{const c=await getCatalog(r.basin);if(g!==generation)return;const found=c.stops.filter(s=>s.stopId===r.stopId);if(found.length!==1)throw Error('Palina non associabile al catalogo');openStop(found[0]);}catch(e){if(g===generation)info.textContent=e.message;}finally{open.disabled=false;}
      },'occupancy-link');
      add(card,el('span',r.line,'badge'),details,status,open);out.append(card);
    }
  };
  const refreshButton=btn('Carica rilevazioni',async()=>{
    if(occupancyBlocked){info.textContent='Accesso negato dalla fonte. Non verranno inviate altre richieste in questa sessione.';return;}
    if(occupancyBusy||Date.now()<occupancyNext){info.textContent='Attendi prima di richiedere un nuovo rilevamento.';return;}
    occupancyBusy=true;occupancyNext=Date.now()+60000;refreshButton.disabled=true;snapshot=null;out.replaceChildren();info.textContent='Caricamento…';
    try{const r=await api('occupancy');if(g!==generation)return;if(!Array.isArray(r.data))throw Error('Rilevazioni non valide');snapshot=r;loadedAt=Math.floor(Date.now()/1000);refreshButton.textContent='Aggiorna rilevazioni';render();}
    catch(e){if(e.status===403)occupancyBlocked=true;if(e.status===429)occupancyNext=Math.max(occupancyNext,Date.now()+Math.max(120000,e.retryAfter||0));if(g===generation)info.textContent=e.message;}
    finally{occupancyBusy=false;refreshButton.disabled=false;}
  },'primary');
  area.onchange=q.oninput=level.onchange=render;
  add(controls,field('Bacino',area),field('Cerca',q),field('Capienza rilevata',level),refreshButton);
  add(main,controls,info,out);info.textContent='Carica una rilevazione su richiesta. Nessun aggiornamento automatico.';
}

