const fs=require('node:fs'),assert=require('node:assert/strict'),D=require('../web/assets/occupancy.js');
let count=0;
for(const row of fs.readFileSync('shared/fixtures/occupancy-rules.tsv','utf8').trim().split('\n')){
 if(row.startsWith('#'))continue;
 const [type,input,expected]=row.split('\t');if(type!=='age')continue;
 assert.equal(D.age(1000,1000+Number(input)),expected);count++;
}
for(const [level,age,tone] of [['normal',0,'good'],['full',0,'danger'],['full',91,'neutral'],['normal',301,'neutral'],['unavailable',0,'neutral'],['unknown',0,'neutral'],['full',-1,'neutral']]){
 assert.equal(D.describe({level,observedAt:1000},1000+age).tone,tone);count++;
}
assert.equal(D.age(null,1000),'future');count++;
console.log(`${count} verifiche capienza JS riuscite`);
