'use strict';
const assert=require('node:assert/strict');
const Plan=require('../web/assets/planner.js');
const d={stops:[['A','Partenza'],['B','Cambio'],['C','Arrivo']],calendar:{},trips:[
 ['L1',[],[[0,480,480],[1,510,510]]],['L2',[],[[1,515,515],[2,540,540]]],
 ['L3',[],[[0,500,500],[2,560,560]]],['L4',[],[[0,530,530],[2,575,575]]]
]};
const rows=Plan.journeyArrivingBy(d,'A','C','20261216',570);
assert.ok(rows.length>0);assert.ok(rows.every(x=>Plan.journeySummary(x).arrival<=570));
assert.ok(rows[0][0].departure>=rows.at(-1)[0].departure);
assert.throws(()=>Plan.journeyArrivingBy(d,'A','C','20261216',-1));
assert.throws(()=>Plan.journeyArrivingBy(d,'A','C','20261216',2880));

// Direction labels are derived from the ordered endpoints of the official scheduled variant.
assert.deepEqual(Plan.variantDirection({stops:[{name:'Rimini FS'},{name:'Riccione FS'}]}),{from:'Rimini FS',to:'Riccione FS',known:true});
assert.deepEqual(Plan.variantDirection({stops:[{name:'Riccione FS'},{name:'Rimini FS'}]}),{from:'Riccione FS',to:'Rimini FS',known:true});
assert.equal(Plan.variantDirection({stops:[{name:'Anello'},{name:'Anello'}]}).known,false);
assert.equal(Plan.variantDirection({stops:[{id:'X',name:'Piazza A'},{id:'X',name:'Piazza B'}]}).known,false,'same stop ID with inconsistent names is not a direction');
assert.equal(Plan.variantDirection({stops:[{id:'X',name:'Piazza A'},{id:'Y',name:'Piazza B'}]}).known,true,'distinct stop IDs with distinct endpoints');
assert.equal(Plan.variantDirection({stops:[]}).known,false);
assert.equal(Plan.variantDirection({stops:[{id:'X',name:'Piazza A'}]}).known,false);
const directions=Plan.journey(d,'A','C','20261216',470);
assert.ok(directions.length>0&&directions.every(legs=>legs.every(leg=>typeof leg.direction==='string'&&leg.direction.length>0)));
assert.equal(directions.find(legs=>legs.length===1)?.[0].direction,'Arrivo');
// GTFS service-day dates remain the selected calendar date across DST weekends;
// extended HH:mm values remain attached to that service day, not the wall-clock date.
const all={wd:{start:'20260101',end:'20261231',days:[1,1,1,1,1,1,1],add:[],remove:[]}};
for(const date of ['20260328','20260329','20261024','20261025'])assert.equal(Plan.runs(['wd'],all,date),true,date);
all.wd.remove=['20260329'];assert.equal(Plan.runs(['wd'],all,'20260329'),false,'DST spring exception');
all.wd.remove=[];all.wd.add=['20260329'];assert.equal(Plan.runs(['wd'],all,'20260329'),true,'DST spring added service');
assert.equal(Plan.minutes('25:15'),1515,'extended GTFS time');
assert.equal(Plan.minutes('26:40'),1600,'extended GTFS time 2');
assert.equal(Plan.runs(['wd'],all,'20261301'),false,'invalid calendar date');
console.log('planner arrive-by + service-day/DST + capolinea checks: 22 OK');
