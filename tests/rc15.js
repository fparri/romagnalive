'use strict';
const assert=require('node:assert/strict'),P=require('../web/assets/planner.js');
const d={stops:[['A','A',44,12],['B','B',44.0005,12],['C','C',44.03,12]],calendar:{},trips:[['N',[],[[0,1450,1450],[2,1470,1470]]],['M',[],[[0,330,330],[2,350,350]]],['W',[],[[1,600,600],[2,620,620]]]]};
let r=P.civilJourney(d,'A','C','20261217',0);assert.equal(P.journeySummary(r[0]).departure,10);assert.equal(r[0][0].serviceDay,'20261216');
const morning={...d,trips:[d.trips[1]]};r=P.civilJourney(morning,'A','C','20261217',0);assert.equal(P.journeySummary(r[0]).departure,330);
const walk={...d,trips:[d.trips[2]]};assert.equal(P.civilJourney(walk,'A','C','20261217',580).length,0);r=P.civilJourney(walk,'A','C','20261217',580,false,true);assert.ok(r.length);assert.ok(P.journeySummary(r[0]).departure<600);assert.equal(P.civilClock(1450),'00:10 (+1 g)');assert.equal(P.civilClock(-10),'23:50 (-1 g)');assert.throws(()=>P.civilJourney(d,'A','C','20261025',0));
console.log('RC15: 9 verifiche planner civile, attesa, pedonale e DST OK');
