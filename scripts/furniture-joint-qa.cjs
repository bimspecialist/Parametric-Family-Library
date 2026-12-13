// Exercise the actual factory with the catalog defaults and both endpoint presets.
// This screen covers aligned cuboids only. Rotated, curved and nested meshes need review.
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const buildReferenceFurniture = require('../assets/reference-furniture.js');
const catalog = JSON.parse(fs.readFileSync('families.json','utf8'));
const failures = [];
let models = 0;
function alignedBox(part) {
  if (part.v.length !== 8 || part.f.length < 6) return null;
  const vertices = part.v.map(v => v.map(x => Math.round(x*1e5)/1e5));
  if (new Set(vertices.map(v => v.join(','))).size !== 8) return null;
  const axes = [0,1,2].map(i => [...new Set(vertices.map(v => v[i]))].sort((a,b)=>a-b));
  return axes.every(axis => axis.length===2) ? {name:part.name, axes} : null;
}
for (const family of catalog.slice(130,200)) {
  const script = fs.readFileSync(family.url,'utf8').split('<script>')[1].split('</script>')[0];
  const start = script.indexOf('})({');
  assert(start>=0,family.id);
  const {d,g} = vm.runInNewContext('((d,g)=>({d,g}))'+script.slice(start+2),{buildReferenceFurniture});
  assert.equal(d.id,family.id);
  for (const [label,column] of [['default',4],['minimum',2],['maximum',3]]) {
    const params = Object.fromEntries(d.controls.map(c=>[c[0],c[column]]));
    const parts = g(d.id,params,'Floor');
    assert(parts.length>0,d.id);
    const boxes = parts.map(alignedBox).filter(Boolean);
    for (const [i,a] of boxes.entries()) for (const b of boxes.slice(i+1)) {
      const depth = a.axes.map(([lo,hi],k)=>Math.min(hi,b.axes[k][1])-Math.max(lo,b.axes[k][0]));
      if (depth.every(v=>v>0.5)) failures.push({id:d.id,label,a:a.name,b:b.name,depth});
    }
    models++;
  }
}
assert.equal(models,210);
assert.deepEqual(failures,[]);
console.log('PASS',models,'furniture configurations, aligned-box screen at 0.5 mm');
