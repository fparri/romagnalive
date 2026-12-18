'use strict';
// Algoritmo autonomo: orari programmati, interscambi pedonali stimati e ricerca limitata.
const Plan={
 normalize(s){return String(s??'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase().trim()},
 stopRank(stop,query,includeLines=true){const q=this.normalize(query),n=this.normalize(stop.name),k=this.normalize(stop.stopId);if(!q||k===q)return 0;if(n===q)return 1;if(includeLines&&(stop.routes||[]).some(r=>this.normalize(r)===q))return 2;if(n.startsWith(q))return 3;if(k.startsWith(q))return 4;if((n+' '+k).includes(q))return 5;const tokens=s=>s.replace(/[^a-z0-9]+/g," ").trim().split(/\s+/).filter(Boolean);const a=tokens(q),b=tokens(n);return a.length>1&&a.every(x=>b.some(y=>x===y||(/^[a-z]+$/.test(x)&&/^[a-z]+$/.test(y)&&((x.length>=1&&y.startsWith(x))||(y.length>=1&&x.startsWith(y))))))?6:-1},
 searchStops(stops,query,includeLines=true){return stops.map(s=>({s,rank:this.stopRank(s,query,includeLines)})).filter(x=>x.rank>=0).sort((a,b)=>a.rank-b.rank).map(x=>x.s)},
 minutes(t){const m=/^(\d{1,2}):([0-5]\d)$/.exec(t);return m&&+m[1]<=47?+m[1]*60+ +m[2]:null},
 runs(ids,calendar,date){if(!Array.isArray(ids)||!calendar||typeof calendar!=='object')return false;if(typeof date!=='string'||!/^\d{8}$/.test(date))return false;const d=new Date(date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6,8)+'T12:00:00Z'),day=(d.getUTCDay()+6)%7;if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10).replaceAll('-','')!==date)return false;if(!ids.length)return true;return ids.some(id=>{const c=calendar[id];return c&&!c.remove?.includes(date)&&(c.add?.includes(date)||(c.start&&c.end&&date>=c.start&&date<=c.end&&+c.days?.[day]===1))})},
 schedule(d,id,date){const out=[];for(const s of d.services||[]){if(!this.runs(s.service_ids,d.calendar,date))continue;const v=d.variants.find(x=>x.id===s.variant);if(!v||v.stops.length!==s.times?.length)continue;v.stops.forEach((p,i)=>{if(String(p.id)===id&&i<v.stops.length-1&&this.minutes(s.times[i][1])!==null)out.push({time:s.times[i][1],dest:this.variantDirection(v).known?v.stops.at(-1).name:'',variant:v})})}return out.sort((a,b)=>this.minutes(a.time)-this.minutes(b.time))},
 variantDirection(variant){const stops=Array.isArray(variant?.stops)?variant.stops:[];const first=stops[0],last=stops.at(-1);const from=typeof first?.name==='string'?first.name.trim():'';const to=typeof last?.name==='string'?last.name.trim():'';const sameId=first?.id!=null&&last?.id!=null&&String(first.id)===String(last.id);return {from:from||null,to:to||null,known:!!from&&!!to&&!sameId&&this.normalize(from)!==this.normalize(to)}},
 groups(rows){const by=new Map();for(const x of rows){if(!by.has(x.dest))by.set(x.dest,new Map());const [hour,minute]=x.time.split(':');const h=hour.padStart(2,'0'),hours=by.get(x.dest);if(!hours.has(h))hours.set(h,[]);hours.get(h).push(minute);}return by},
 // Geodesic distance for the explicit nearby search; no coordinates leave the device.
 validCoordinates(lat,lon){return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180},
 distanceMeters(lat,lon,otherLat,otherLon){if(!this.validCoordinates(lat,lon)||!this.validCoordinates(otherLat,otherLon)||(otherLat===0&&otherLon===0))return Infinity;const rad=Math.PI/180,a=Math.sin((otherLat-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(otherLat*rad)*Math.sin((otherLon-lon)*rad/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,a))))},
 nearbyResults(stops,lat,lon,radius=1000){return stops.map(stop=>({stop,meters:this.distanceMeters(lat,lon,stop.lat,stop.lon)})).filter(x=>x.meters<=radius).sort((a,b)=>a.meters-b.meters)},
 nearbyStops(stops,anchor,radius=300){if(!anchor||!Number.isFinite(anchor.lat)||!Number.isFinite(anchor.lon)||Math.abs(anchor.lat)>90||Math.abs(anchor.lon)>180||(!anchor.lat&&!anchor.lon))return [];return stops.filter(s=>s.stopId!==anchor.stopId&&Number.isFinite(s.lat)&&Number.isFinite(s.lon)&&Math.abs(s.lat)<=90&&Math.abs(s.lon)<=180&&(s.lat!==0||s.lon!==0)).map(s=>({stop:s,meters:this.distanceMeters(anchor.lat,anchor.lon,s.lat,s.lon)})).filter(x=>x.meters<=radius).sort((a,b)=>a.meters-b.meters).slice(0,8)},
 duration(m){return m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min'},
 frontier(rows){const start=a=>this.journeySummary(a).departure,end=a=>this.journeySummary(a).arrival;const sorted=[...rows].sort((a,b)=>end(a)-end(b)||a.length-b.length||start(b)-start(a)),best=[-Infinity,-Infinity,-Infinity],out=[];for(let i=0;i<sorted.length;){const a=sorted[i],dep=start(a),arr=end(a),n=a.length;let k=i+1;while(k<sorted.length&&sorted[k].length===n&&start(sorted[k])===dep&&end(sorted[k])===arr)k++;if(Math.max(...best.slice(0,n+1))<dep){for(let m=i;m<k;m++)out.push(sorted[m]);}best[n]=Math.max(best[n],dep);i=k;}return out},
 journeySegments(legs){return legs.flatMap((l,i)=>[...(i?[...(l.transferWalk?[{kind:'walk',minutes:l.transferWalk}]:[]),{kind:'wait',minutes:l.departure-legs[i-1].arrival-(l.transferWalk||0)}]:l.walkBefore?[{kind:'walk',minutes:l.walkBefore}]:[]),{kind:i?'ride2':'ride',route:l.route,minutes:l.arrival-l.departure},...(l.walkAfter?[{kind:'walk',minutes:l.walkAfter}]:[])]);},
 journeySummary(legs){const offset=legs[0].dayOffset||0,departure=legs[0].departure-(legs[0].walkBefore||0)+offset,arrival=legs.at(-1).arrival+(legs.at(-1).walkAfter||0)+offset;return {departure,arrival,duration:arrival-departure,transfers:legs.slice(1).map((l,i)=>l.departure-legs[i].arrival)}},
 // The search is in the same basin; nearby stops are optional and coordinates are static.
 // Distance is straight-line, multiplied by 1.4 and divided by 60 m/min; not a pedestrian route.
 walkIndex(stops){const cache=new Map(),grid=new Map(),cell=0.005;stops.forEach((s,i)=>{if(!this.validCoordinates(s[2],s[3])||(!s[2]&&!s[3]))return;const key=Math.floor(s[2]/cell)+','+Math.floor(s[3]/cell);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);});return i=>{if(cache.has(i))return cache.get(i);const result=new Map([[i,0]]),s=stops[i];if(s&&this.validCoordinates(s[2],s[3])&&(s[2]||s[3])){const lat=Math.floor(s[2]/cell),lon=Math.floor(s[3]/cell),near=[];for(let x=lat-1;x<=lat+1;x++)for(let y=lon-1;y<=lon+1;y++)for(const n of grid.get(x+','+y)||[]){if(n===i)continue;const t=stops[n],m=this.distanceMeters(s[2],s[3],t[2],t[3]);if(m<=300)near.push({n,m});}near.sort((a,b)=>a.m-b.m||a.n-b.n).slice(0,8).forEach(({n,m})=>result.set(n,Math.max(1,Math.ceil(m*1.4/60))));}cache.set(i,result);return result;};},
 civilClock(min){const day=Math.floor(min/1440),m=((min%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+(day===0?'':day>0?' (+'+day+' g)':' ('+day+' g)');},
 previousDate(date){const d=new Date(date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6,8)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10).replaceAll('-','');},
 clockTransition(date){const d=new Date(date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6,8)+'T12:00:00Z'),fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',hourCycle:'h23'});const hours=[-36,-12,12,36].map(h=>fmt.format(new Date(d.getTime()+h*3600000)));return new Set(hours).size!==1;},
 civilJourney(d,from,to,date,minute,arrive=false,walking=false){if(!this.runs([],{},date)||!Number.isInteger(minute)||minute<0||minute>=1440)throw Error('Data o ora non valida');if(this.clockTransition(date))throw Error('Cambio ora legale/solare: conversione orari non verificata. Consulta gli orari ufficiali.');const walk=walking?this.walkIndex(d.stops):null,previous=this.previousDate(date);let latest=0;for(const trip of d.trips||[]){const e=trip[2]?.at?.(-1);if(Array.isArray(e)&&Number.isInteger(e[2]))latest=Math.max(latest,e[2]);}const collect=(after,window)=>{const all=[];for(const [service,offset] of [[previous,-1440],[date,0]]){if(offset&&latest<after-offset)continue;const lo=Math.max(0,after-offset),hi=Math.min(2879,after+window-offset);if(lo>hi)continue;const rows=this.journey(d,from,to,service,lo,3000,{walk,window:hi-lo});for(const legs of rows){const dated=legs.map(l=>({...l,serviceDay:service,dayOffset:offset}));const sum=this.journeySummary(dated);if(sum.departure>=after&&sum.departure<=after+window&&(!arrive||sum.arrival<=minute))all.push(dated);}}return this.frontier(all);};if(arrive)return collect(minute-180,180).sort((a,b)=>this.journeySummary(b).departure-this.journeySummary(a).departure||this.journeySummary(a).duration-this.journeySummary(b).duration).slice(0,6);for(let n=0;n<8;n++){const after=minute+n*180;if(after>=1440)break;const rows=collect(after,Math.min(180,1439-after));if(rows.length)return rows.slice(0,6);}return [];},
 // Search direct trips first, then bounded transfers. Duplicate visible itineraries are not alternatives.
 journey(d,from,to,date,after,limit=6,options={}){
  if(!Array.isArray(d.stops)||!Array.isArray(d.trips)||!d.calendar||d.trips.length>150000)throw Error('Schema planner non riconosciuto');
  const f=d.stops.findIndex(s=>String(s[0])===from),t=d.stops.findIndex(s=>String(s[0])===to);
  if(f<0||t<0||f===t)return [];
  const near=options.walk||((i)=>new Map([[i,0]])),origins=near(f),targets=near(t),window=options.window??180;
  const byStop=new Map(),runCounts=new Map();
  for(const [route,ids,events] of d.trips){
   if(!this.runs(ids,d.calendar,date)||!Array.isArray(events))continue;
   if(!events.every((e,i)=>Array.isArray(e)&&Number.isInteger(e[0])&&d.stops[e[0]]&&Number.isInteger(e[1])&&Number.isInteger(e[2])&&e[1]>=0&&e[1]<=e[2]&&e[2]<2880&&(!i||events[i-1][2]<=e[1])))continue;
   if(!events.length)continue;const full=events.map(e=>[String(d.stops[e[0]][0]),e[1],e[2]]),signature=JSON.stringify(full);runCounts.set(signature,(runCounts.get(signature)||0)+1);const trip={route,events,full,signature,lastTarget:events.reduce((last,e,i)=>targets.has(e[0])?i:last,-1)};
   events.forEach((e,i)=>{if(i===events.length-1)return;let a=byStop.get(e[0]);if(!a)byStop.set(e[0],a=[]);a.push({trip,i,dep:e[2]})});
  }
  for(const a of byStop.values())a.sort((x,y)=>x.dep-y.dep);
  const allStarts=[];for(const [stop,walk] of origins)for(const x of byStop.get(stop)||[])if(x.dep-walk>=after&&x.dep-walk<=after+window)allStarts.push({...x,walk});allStarts.sort((x,y)=>x.dep-x.walk-y.dep+y.walk);const starts=allStarts.slice(0,100),out=[],seen=new Set();
  const leg=(trip,i,j,walkBefore=0,walkAfter=0,transferWalk=0)=>({walkBefore,walkAfter,transferWalk,route:trip.route,from:d.stops[trip.events[i][0]][1],to:d.stops[trip.events[j][0]][1],fromId:String(d.stops[trip.events[i][0]][0]),toId:String(d.stops[trip.events[j][0]][0]),departure:trip.events[i][2],arrival:trip.events[j][1],stopIds:trip.events.slice(i,j+1).map(e=>String(d.stops[e[0]][0])),direction:this.variantDirection({stops:[{id:String(d.stops[trip.events[0][0]][0]),name:String(d.stops[trip.events[0][0]][1]??'')},{id:String(d.stops[trip.events.at(-1)[0]][0]),name:String(d.stops[trip.events.at(-1)[0]][1]??'')}]}).known?String(d.stops[trip.events.at(-1)[0]][1]).trim():null,run:{full:trip.full,unique:runCounts.get(trip.signature)===1,firstId:String(d.stops[trip.events[0][0]][0]),lastId:String(d.stops[trip.events.at(-1)[0]][0]),firstName:String(d.stops[trip.events[0][0]][1]??''),lastName:String(d.stops[trip.events.at(-1)[0]][1]??''),start:trip.events[0][2],end:trip.events.at(-1)[1]}});
  const add=legs=>{const key=JSON.stringify(legs.map(l=>[l.route,l.fromId,l.toId,l.departure,l.arrival]));if(!seen.has(key)){seen.add(key);out.push(legs);return true;}return false;};
  const destination=(trip,i)=>{let best=-1,time=Infinity;for(let j=i+1;j<trip.events.length;j++){const e=trip.events[j],walk=targets.get(e[0]);if(walk!==undefined&&e[1]+walk<time){best=j;time=e[1]+walk;}}return best;};
  for(const x of allStarts){const j=destination(x.trip,x.i);if(j>=0)add([leg(x.trip,x.i,j,x.walk,targets.get(x.trip.events[j][0]))]);}
  const lower=(a,time)=>{let l=0,r=a.length;while(l<r){const m=(l+r)>>>1;if(a[m].dep<time)l=m+1;else r=m;}return l;};
  // Index only boards that can actually reach the selected destination.
  const onward=new Map();for(const [stop,rows] of byStop){const eligible=rows.filter(y=>y.i<y.trip.lastTarget);if(eligible.length)onward.set(stop,eligible);}
  let budget=150000,transfers=0;
  outer:for(const x of starts){for(let j=x.i+1;j<x.trip.events.length;j++){
   const e=x.trip.events[j];if(targets.has(e[0]))break;
   for(const [board,walk] of near(e[0])){const candidates=onward.get(board)||[];
   for(let n=lower(candidates,e[1]+3+walk);n<candidates.length&&candidates[n].dep<=e[1]+90;n++){
    if(--budget<0||transfers>=3000)break outer;
    const y=candidates[n];if(y.trip===x.trip)continue;
    const k=destination(y.trip,y.i);if(k>=0&&add([leg(x.trip,x.i,j,x.walk),leg(y.trip,y.i,k,0,targets.get(y.trip.events[k][0]),walk)]))transfers++;
   }}
  }}
  return this.frontier(out).slice(0,Math.max(1,Math.min(3000,limit)));
 },
 // Arrivo entro: ricerca limitata alle 3 ore precedenti, poi conserva solo itinerari
 // che arrivano entro il limite. Non trasforma mai orari programmati in tempo reale.
 journeyArrivingBy(d,from,to,date,arriveBy){
  if(!Number.isInteger(arriveBy)||arriveBy<0||arriveBy>=2880)throw Error('Orario di arrivo non valido');
  const rows=this.journey(d,from,to,date,Math.max(0,arriveBy-180),3000).filter(legs=>this.journeySummary(legs).arrival<=arriveBy);
  return rows.sort((a,b)=>b[0].departure-a[0].departure||this.journeySummary(a).duration-this.journeySummary(b).duration).slice(0,6);
 }
};
if(typeof module!=='undefined')module.exports=Plan;
