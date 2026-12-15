const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const D=require('../web/assets/arrivals.js');
const rows=fs.readFileSync(path.join(__dirname,'../shared/fixtures/arrival-display.tsv'),'utf8').trimEnd().split('\n').slice(1);
const num=x=>x===''?null:Number(x);
for(const row of rows){
  const [status,rawStatus,delay,wait,predictedTime,age,state,failed,fresh,label,tone,eta,note,key,scheduledTime,clock]=row.split('\t');
  const a={status,rawStatus,delayMinutes:num(delay),waitMinutes:num(wait),predictedTime,scheduledTime};
  const valid=D.fresh(+age,state,failed==='true');
  assert.equal(valid,fresh==='true',row);
  assert.deepEqual(D.describe(a,valid),{label,tone,eta,note},row);
  assert.equal(D.sortKey(a,valid,clock),+key,row);
}
console.log(rows.length+' casi di presentazione JS OK (3 verifiche/caso)');

const key=(status,waitMinutes,scheduledTime,predictedTime,clock,fresh=true)=>D.sortKey({status,waitMinutes,scheduledTime,predictedTime},fresh,clock);
assert.ok(key('no_info',null,'15:32',null,'15:30')<key('early',21,'15:52','15:51','15:30'));
assert.equal(key('no_info',null,'00:03',null,'23:58'),5);
assert.equal(key('no_info',null,'24:03',null,'23:58'),5);
assert.equal(key('no_info',null,'23:58',null,'00:03'),-5);
assert.equal(key('delayed',20,'09:26','09:28','09:08',false),18);
assert.equal(D.lineLabel('MetroMare'),'M');assert.equal(D.lineLabel('9'),'9');
console.log('7 ulteriori regressioni ordine / badge JS OK');

const filters=fs.readFileSync(path.join(__dirname,'../shared/fixtures/favorite-filter.tsv'),'utf8').trimEnd().split('\n').slice(1);
for(const row of filters){const [line,destination,l,d,expected]=row.split('\t');assert.equal(D.matchesFavorite({line,destination},l,d),expected==='true',row);}console.log(filters.length+' filtri preferiti JS OK');
