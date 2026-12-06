const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),hash=require('node:crypto').createHash;
const {suites,types,rooms}=require('./interior-specs.cjs'),build=require('../assets/interior-model.js');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||root);
const read=(file)=>fs.readFileSync(path.join(root,file),'utf8');
const template=read('scripts/interior-page.html');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const catalog=JSON.parse(read('families.json')).filter(f=>!f.interiorSuite);
const ids=new Set(catalog.map(f=>f.id)),hashes=new Set(),groups=new Map();
const angles=['3d','front','top'],captions=['Perspective / منظور','Elevation / واجهة','Plan / مسقط'];
fs.mkdirSync(out,{recursive:true});
if(out!==root){
  fs.mkdirSync(path.join(out,'assets'),{recursive:true});
  for(const file of ['mesh-preview.js','export-formats.js','interior-editor.js','interior-model.js','interior-materials.js','interior.css','brand-logo.webp','favicon.webp'])
    fs.copyFileSync(path.join(root,'assets',file),path.join(out,'assets',file));
}
function validate(mesh,id){
  assert(mesh.length>=4,id+' empty furniture');
  assert.equal(new Set(mesh.map(p=>p.name)).size,mesh.length,id+' repeated parts');
  for(const p of mesh){
    assert(p.v.every(v=>v.length===3&&v.every(Number.isFinite)),id+' '+p.name);
    const edges=new Map();
    for(const f of p.f){
      assert(f.length>=3&&f.every(k=>Number.isInteger(k)&&k>=0&&k<p.v.length),id+' invalid face');
      for(let i=0;i<f.length;i++){
        const a=f[i],b=f[(i+1)%f.length],key=Math.min(a,b)+'/'+Math.max(a,b);
        assert.notEqual(a,b,id+' repeated edge');
        edges.set(key,(edges.get(key)||0)+(a<b?1:-1));
      }
    }
    assert([...edges.values()].every(x=>x===0),id+' open or reversed edge '+p.name);
  }
}
let tested=0;
for(const suite of suites)for(const type of types){
  const id=suite.id+'-'+type.id,title=suite.en+' · '+type.en,ar=type.ar+' — '+suite.ar;
  assert(!ids.has(id),id+' repeated URL');ids.add(id);
  for(const scale of [1,.76,1.25]){
    const dimensions=Object.fromEntries(['width','depth','height'].map(k=>[k,Math.round(type[k]*scale)]));
    const mesh=build(type,suite,dimensions);validate(mesh,id);tested++;
    if(scale===1){
      const shape=hash('sha256').update(JSON.stringify(mesh.map(p=>p.v))).digest('hex');
      assert(!hashes.has(shape),id+' duplicates another design');hashes.add(shape);
    }
  }
  const url='families/'+id+'/index.html',preview='previews/'+id+'-3d.webp';
  const gallery=angles.map((v,i)=>{
    const file='../../previews/'+id+'-'+v+'.webp';
    return '<figure><a href="'+file+'"><img width="840" height="520" loading="lazy" src="'+file+'" alt="'+esc(title+' · '+captions[i])+'"></a><figcaption>'+captions[i]+'</figcaption></figure>';
  }).join('\n');
  const replacements={NAME:esc(title),ARABIC:esc(ar),ROOM:rooms[type.room].map(esc).join(' / '),GALLERY:gallery,DATA:JSON.stringify({id,type,suite}).replaceAll('<','\\u003c')};
  fs.mkdirSync(path.dirname(path.join(out,url)),{recursive:true});
  fs.writeFileSync(path.join(out,url),template.replace(/\{\{(\w+)\}\}/g,(_,k)=>replacements[k]));
  const variant={id,title,ar,category:'Furniture',url,preview,interiorSuite:suite.id,suiteName:[suite.en,suite.ar],room:rooms[type.room]};
  if(!groups.has(type.id))groups.set(type.id,{...variant,title:type.en,ar:type.ar,interiorType:type.id,variants:[]});
  groups.get(type.id).variants.push(variant);
}
for(const family of groups.values()){
  assert.equal(family.variants.length,suites.length,family.interiorType+' missing style');
  catalog.push(family);
}
assert.equal(groups.size,types.length,'Missing family types');
fs.writeFileSync(path.join(out,'families.json'),JSON.stringify(catalog,null,2)+'\n');
console.log(hashes.size+' distinct interiors, '+tested+' geometry configurations, '+catalog.length+' total library entries');
