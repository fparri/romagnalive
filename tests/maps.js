const assert=require('node:assert/strict'),m=require('../web/assets/maps.js');
assert.deepEqual(m.project([0,0],0),[128,128]);assert(m.project([45,12],10)[1]<m.project([44,12],10)[1]);assert(m.project([44,13],10)[0]>m.project([44,12],10)[0]);
const p=[[44.06,12.56],[44.02,12.62]];assert(m.valid(p));assert(!m.valid([[90,12],[44,12]]));assert(!m.valid([[44,12],[44,'12']]));assert(!m.valid([[44,12]]));
const f=m.fit(p,400,300);for(const q of p){const a=m.project(q,f.z);assert(Math.abs(a[0]-f.x)<=176);assert(Math.abs(a[1]-f.y)<=126)}
assert.equal(m.tiles(3,256,256,256,256).length,4);assert(m.tiles(3,0,0,256,256).every(t=>t.i>=0&&t.j>=0));assert.equal(m.tiles(3,128,128,256,256).length,1);console.log('Map geometry JS: 14 checks OK (synthetic)');
