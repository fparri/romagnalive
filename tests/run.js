const P=require('../web/assets/planner.js'),assert=require('node:assert/strict');let n=0;function check(v){assert.ok(v);n++}check(P.minutes('25:15')===1515);check(P.minutes('11:99')===null);check(P.runs(['a'],{a:{add:['20261215'],days:[0,0,0,0,0,0,0]}},'20261215'));check(!P.runs(['a'],{a:{add:['20261215'],remove:['20261215']}},'20261215'));const d={stops:[['A','A',44,12],['B','B',44,12],['C','C',44,12]],trips:[['1',[],[[0,600,600],[1,610,610]]],['2',[],[[1,615,615],[2,625,625]]],['3',[],[[0,610,610],[2,640,640]]]],calendar:{}};const r=P.journey(d,'A','C','20261215',590);check(r.length===2);check(r[0].length===2&&r[0][1].arrival===625);check(r[1].length===1);check(P.journey(d,'A','C','20261215',700).length===0);check(!P.runs(['missing'],{},'20261215'));check(!P.runs([],{},'invalid'));check(!P.runs([],{},'20260230'));check(P.runs([],{},'20261215'));const grouped=P.groups([{dest:'A',time:'05:30'},{dest:'B',time:'05:30'},{dest:'A',time:'05:30'},{dest:'A',time:'25:15'}]);check(grouped.size===2);check(grouped.get('A').get('05').join(',')==='30,30');check(grouped.get('A').get('25')[0]==='15');const summary=P.journeySummary([{departure:955,arrival:971},{departure:983,arrival:989}]);check(summary.duration===34&&summary.transfers[0]===12);check(summary.departure===955&&summary.arrival===989);console.log(n+' verifiche JavaScript riuscite');
// Parallel stress/duplicate/service-day regressions (JourneySearchTest.java).
const duplicate={...d,trips:[...d.trips,d.trips[2]]};check(P.journey(duplicate,'A','C','20261215',590).length===2);
const stress={stops:[...d.stops,['D','D']],trips:[],calendar:{}};
for(let i=0;i<99;i++)stress.trips.push(['A'+i,[],[[0,600,600],[1,610,610]]]);
for(let i=0;i<1600;i++)stress.trips.push(['X'+i,[],[[1,615,615],[3,625,625]]]);
stress.trips.push(['D',[],[[0,620,620],[2,630,630]]]);
const stressResult=P.journey(stress,'A','C','20261215',590);check(stressResult.length===1);check(stressResult[0][0].route==='D');
const night={...d,trips:[['A',[],[[0,1430,1430],[1,1440,1440]]],['early',[],[[1,1442,1442],[2,1450,1450]]],['B',[],[[1,1443,1443],[2,1460,1460]]],['late',[],[[1,1531,1531],[2,1540,1540]]]]};
const nightResult=P.journey(night,'A','C','20261215',1420);check(nightResult.length===1);check(nightResult[0][1].departure===1443);check(nightResult[0][1].arrival===1460);
const malformed={...d,trips:[['bad',[],[[0,-5,-5],[2,625,625]]],['bad2',[],[[0,600,600],[2,2880,2880]]]]};check(P.journey(malformed,'A','C','20261215',590).length===0);
console.log(n+' verifiche JavaScript complessive riuscite');
const rank=(name,stopId,routes,q)=>P.stopRank({name,stopId,routes},q);
assert.deepEqual([rank('Via Roma','A009',['19'],'A009'),rank('Forlì FS','B1',[],'forli fs'),rank('Via Roma','A1',['9'],'9'),rank('Via Roma','A1',['19','90'],'9'),rank('Rimembranze 1','A00347',['9'],'rimem'),rank('Centro','ABC1',[],'abc'),rank('Via Roma','A1',[],'roma'),rank('Via Roma','A1',[],'')],[0,1,2,-1,3,4,5,0]);
check(P.searchStops([{name:'Via ABC',stopId:'A1',routes:['19']},{name:'Centro',stopId:'A2',routes:['9']}],'9').length===1);
check(P.searchStops([{name:'A009',stopId:'A1'},{name:'Via Roma',stopId:'A009'}],'A009')[0].stopId==='A009');
check(P.searchStops([{name:'Via Roma',stopId:'A1',routes:['9']}],'9',false).length===0);
console.log('8 casi rank + 3 verifiche ordinamento/linea OK');

assert.deepEqual(P.journeySegments([{route:"124",departure:955,arrival:971},{route:"9",departure:983,arrival:989}]),[{kind:"ride",route:"124",minutes:16},{kind:"wait",minutes:12},{kind:"ride2",route:"9",minutes:6}]);
assert.deepEqual(P.journeySegments([{route:"M",departure:1435,arrival:1450}]),[{kind:"ride",route:"M",minutes:15}]);
console.log("2 regressioni barra viaggio OK");
// Alpha.8: reproduce the user's dominated San Vito alternatives with synthetic IDs.
const dom={stops:[['A','Dei Mille'],['B','San Vito Piazza'],['C','Melucci-Denza']],calendar:{},trips:[
 ['9',[],[[0,994,994],[1,1016,1016]]],['9',[],[[0,1024,1024],[1,1047,1047]]],['9',[],[[0,1054,1054],[1,1077,1077]]],
 ['9',[],[[1,1060,1060],[2,1098,1098]]],['9',[],[[1,1090,1090],[2,1128,1128]]]]};
assert.deepEqual(P.journey(dom,'A','C','20261215',983).map(l=>[l[0].departure,l.at(-1).arrival]),[[1024,1098],[1054,1128]]);
const directLate={...stress,trips:[...Array.from({length:110},(_,i)=>['A'+i,[],[[0,600,600],[1,610,610]]]),['D',[],[[0,620,620],[2,630,630]]]]};
assert.equal(P.journey(directLate,'A','C','20261215',590)[0][0].route,'D');
// Compare the efficient skyline against an exhaustive definition; ties remain distinct.
let seed=17;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
for(let run=0;run<50;run++){const rows=Array.from({length:80},(_,i)=>{const departure=600+random(15),arrival=650+random(15);return random(2)?[{departure,arrival,i}]:[{departure,arrival:620,i},{departure:630,arrival}]});const dominates=(a,b)=>a[0].departure>=b[0].departure&&a.at(-1).arrival<=b.at(-1).arrival&&a.length<=b.length&&(a[0].departure>b[0].departure||a.at(-1).arrival<b.at(-1).arrival||a.length<b.length);assert.deepEqual(new Set(P.frontier(rows)),new Set(rows.filter(a=>!rows.some(b=>dominates(b,a)))));}
const anchor={stopId:'A',lat:44,lon:12};assert.deepEqual(P.nearbyStops([anchor,{stopId:'B',lat:44.001,lon:12},{stopId:'C',lat:44.01,lon:12},{stopId:'D',lat:null,lon:12},{stopId:'E',lat:0,lon:0}],anchor).map(x=>x.stop.stopId),['B']);assert.deepEqual(P.nearbyStops([], {lat:null,lon:null}),[]);assert.equal(P.duration(104),'1 h 44 min');
console.log('Alpha.8: 55 verifiche planner, dominanza (50 confronti esaustivi), prossimità e durata OK');
// Shared nearby distance fixtures; keep planner's separate 300 m suggestions unchanged.
for(const row of require('fs').readFileSync(require('path').join(__dirname,'../shared/fixtures/nearby-distance.tsv'),'utf8').trim().split('\n').filter(x=>!x.startsWith('#'))){const [a,b,c,d,expected]=row.split('\t');const actual=P.distanceMeters(+a,+b,+c,+d);assert.equal(Number.isFinite(actual)?String(Math.round(actual)):'invalid',expected,row)}
const nearFixture=[{stopId:'far',lat:44.025,lon:12},{stopId:'middle',lat:44,lon:12.01},{stopId:'close',lat:44.001,lon:12},{stopId:'null',lat:null,lon:12},{stopId:'zero',lat:0,lon:0},{stopId:'wide',lat:44.015,lon:12}];
assert.deepEqual(P.nearbyResults(nearFixture,44,12,500).map(x=>x.stop.stopId),['close']);
assert.deepEqual(P.nearbyResults(nearFixture,44,12).map(x=>x.stop.stopId),['close','middle']);
assert.deepEqual(P.nearbyResults(nearFixture,44,12,2000).map(x=>x.stop.stopId),['close','middle','wide']);
assert.deepEqual(P.nearbyResults(nearFixture,45,12),[]);
console.log('Nearby: 11 fixture condivise + 4 filtri riusciti');
