const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const D=require('../web/assets/arrivals.js');
const rows=fs.readFileSync(path.join(__dirname,'../shared/fixtures/arrival-display.tsv'),'utf8').trimEnd().split('\n').slice(1);
const num=x=>x===''?null:Number(x);
for(const row of rows){
  const [status,rawStatus,delay,wait,predictedTime,age,state,failed,fresh,label,tone,eta,note,key]=row.split('\t');
  const a={status,rawStatus,delayMinutes:num(delay),waitMinutes:num(wait),predictedTime};
  const valid=D.fresh(+age,state,failed==='true');
  assert.equal(valid,fresh==='true',row);
  assert.deepEqual(D.describe(a,valid),{label,tone,eta,note},row);
  assert.equal(D.sortKey(a,valid),+key,row);
}
console.log(rows.length+' casi di presentazione JS OK (3 verifiche/caso)');
