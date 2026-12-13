const assert=require('node:assert/strict'),fs=require('node:fs');function mod(path,names){return new Function(fs.readFileSync(path,'utf8').replace(/\bexport\s+(?=(?:const|function)\b)/g,'')+'\nreturn {'+names.join(',')+'};')()}
const {presets,normalizeMaterial,originalMaterials,validateSnapshot}=mod('assets/material-presets.js',['presets','normalizeMaterial','originalMaterials','validateSnapshot']);
const {partGeometry,sourceBounds,objMtl}=mod('assets/material-geometry.js',['partGeometry','sourceBounds','objMtl']);
const p={id:'part-0',name:'test',mat:'wood',v:[[0,0,0],[1000,0,0],[1000,500,0],[0,500,0],[0,0,300],[1000,0,300],[1000,500,300],[0,500,300]],f:[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]};
const snapshot={version:1,id:'fixture',unit:'mm',up:'Z',parts:[p],colors:{wood:'#825b40'},mtl:'newmtl wood\nKd 0.5 0.25 0\nNs 20\nPm 0.2'};
assert.equal(validateSnapshot(snapshot),snapshot);const before=JSON.stringify(snapshot);const m=originalMaterials(snapshot);assert.equal(m['part-0'].color,'#804000');assert.equal(m['part-0'].metalness,.2);assert(presets.length>=30);assert.equal(new Set(presets.map(p=>p.name)).size,presets.length);
assert.equal(normalizeMaterial({roughness:-2,metalness:9,maps:{base:'https://example.com/texture.png'}}).roughness,.02);assert.equal(normalizeMaterial({metalness:9}).metalness,1);assert.deepEqual(normalizeMaterial({maps:{base:'https://example.com'}}).maps,{});
const geom=partGeometry(p);assert.equal(geom.positions.length,108);assert.equal(geom.uvs.length,72);assert.deepEqual(sourceBounds(snapshot.parts).dimensions,[1000,500,300]);assert.equal(Math.max(...geom.positions.filter((_,i)=>i%3===0)),1);
const x=objMtl(snapshot,m,normalizeMaterial);assert(x.obj.includes('mtllib fixture.mtl'));assert(x.obj.includes('v 1000 500 300'));assert(x.mtl.includes('newmtl part-0'));assert.equal(JSON.stringify(snapshot),before);
assert.throws(()=>validateSnapshot({...snapshot,parts:[{...p,f:[[0,1,99]]}]}));
console.log('PASS material presets, source units, geometry preservation, original colors, map validation and OBJ/MTL structure');
