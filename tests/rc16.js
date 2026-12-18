'use strict';
const assert=require('node:assert/strict'), F=require('../web/assets/favorites.js'), A=require('../web/assets/arrivals.js'), P=require('../web/assets/planner.js');
const original=[{name:'A'}], next=[...original,{name:'B'}];let raw=JSON.stringify(original);
const storage={setItem(k,v){throw Error('quota')}};
assert.throws(()=>F.persist(storage,'favorites',next));assert.equal(raw,JSON.stringify(original));assert.equal(original.length,1);
assert.equal(F.persist({setItem(k,v){raw=v}},'favorites',next),next);assert.equal(raw,JSON.stringify(next));
assert.throws(()=>F.persist({setItem(){throw Error('must not write')}},'favorites',Array(501).fill({})));
assert.equal(A.fresh(1000,'ok',true),false);assert.equal(P.variantDirection({stops:[{id:'A',name:'Origine'},{id:'A',name:'Altro'}]}).known,false);
assert.equal(P.runs(['missing'],{},'20261218'),false);assert.equal(P.runs(['A'],{A:{start:'20260101',end:'20261231',days:[1,1,1,1,1,1,1],remove:['20261218']}},'20261218'),false);
console.log('10 verifiche RC16 JS OK');
// Run exactly the loader/wrapper used by app.js with an inert-shell stand-in.
const vm=require('node:vm'), fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'../web/assets/app.js'),'utf8');
const loader=src.slice(src.indexOf('let occupancyLoading=null;'),src.indexOf('function saveFavorites(next)'));
(async()=>{
 let inserted=[], removed=0, rendered=[], errors=[];
 const source={getAttribute(k){return k==='src'?'assets/occupancy.js?v=test':'sha256-test'}};
 const c=vm.createContext({$:()=>({content:{querySelector:()=>source}}),generation:1,
   document:{createElement:()=>({remove(){removed++}}),head:{append(s){inserted.push(s)}}},say:t=>errors.push(t)});
 vm.runInContext(loader,c);
 const a=c.occupancyView({x:1}), b=c.occupancyView({x:2});
 assert.equal(inserted.length,1);assert.equal(inserted[0].integrity,'sha256-test');
 inserted[0].onerror();await Promise.all([a,b]);assert.equal(removed,1);assert.equal(errors.length,2);
 const retry=c.occupancyView({x:3});assert.equal(inserted.length,2);
 c.generation=2;c.renderOccupancyView=x=>rendered.push(x);inserted[1].onload();await retry;assert.equal(rendered.length,0);
 await c.occupancyView({x:4});assert.equal(rendered[0].x,4);assert.equal(inserted.length,2);
 console.log('8 verifiche RC16 caricamento differito (DOM simulato) OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
