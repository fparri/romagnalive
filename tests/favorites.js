const assert=require('node:assert/strict'),fs=require('node:fs'),b=require('../web/assets/favorites.js');
const raw=fs.readFileSync('shared/fixtures/favorites-v1.json','utf8'),rows=b.parse(raw);
assert.equal(rows.length,2);assert.equal(rows[0].stopId,'001');assert.equal(rows[1].station,'Kennedy');assert.deepEqual(b.parse(b.encode(rows)),rows);
assert.deepEqual(b.merge(rows,[{...rows[0],alias:'Other'}]),rows);assert.equal(b.merge([],rows.concat(rows)).length,2);
for(const bad of [raw.replace('"schemaVersion":1','"schemaVersion":2'),raw.replace('"001"','"../bad"'),raw.replace('"Kennedy"','"Fake"'),raw.replace('"rimini"','"unknown"'),'{', 'x'.repeat(b.MAX+1)])assert.throws(()=>b.parse(bad));
assert.throws(()=>b.encode(Array(501).fill(rows[0])));assert.equal(b.parse(b.encode([{...rows[0],lat:999}]))[0].lat,null);
const filteredA={...rows[0],favoriteLine:'11',favoriteDestination:'Stazione'},filteredB={...rows[0],favoriteLine:'12',favoriteDestination:'Mare'};assert.notEqual(b.key(filteredA),b.key(filteredB));assert.equal(b.merge([filteredA],[filteredB]).length,2);assert.equal(b.key({...filteredA,favoriteLine:' 11 ' }),b.key(filteredA));
console.log('17 favorites backup checks passed');
