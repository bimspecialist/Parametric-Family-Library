'use strict';
// Inventory and integrity evidence, NOT an ownership assertion or a commercial license grant.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'_site');
const file=p=>{assert(typeof p==='string'&&!p.startsWith('/')&&!p.split('/').includes('..')&&/^[\w./-]+$/.test(p),'Unsafe path '+p);return path.join(root,p)};
const read=p=>fs.readFileSync(file(p),'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const catalog=JSON.parse(read('families.json')),designs=catalog.flatMap(f=>(f.variants||[f]).map(v=>({parent:f.id,...v})));
const entries=[],images=new Map(),known=new Set();
function image(p,role){
 if(!p||typeof p!=='string'||!/\.(?:png|webp|jpe?g|svg|avif|gif)$/i.test(p))return;
 const normalized=path.posix.normalize(p);if(!fs.existsSync(file(normalized)))throw Error('Missing listed image '+normalized);
 if(!images.has(normalized))images.set(normalized,{path:normalized,sha256:sha(fs.readFileSync(file(normalized))),roles:[],rightsStatus:'REVIEW',note:'File integrity only. Owner authorization and any third-party rights require evidence.'});
 const o=images.get(normalized);if(!o.roles.includes(role))o.roles.push(role);
}
for(const d of designs){
 assert(!known.has(d.url));known.add(d.url);
 image(d.preview,'catalog preview');image(d.modelPreview,'actual-model preview');
 for(const p of Object.values(d.artwork||{}))image(p,'concept artwork (catalog metadata)');
 const html=read(d.url),paths=new Set();
 for(const match of html.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)){
  const p=match[1].split(/[?#]/)[0];if(/^(?:[a-z]+:|\/\/)/i.test(p))continue;
  const rel=path.posix.normalize(p.startsWith('/')?p.slice(1):path.posix.join(path.posix.dirname(d.url),p));
  if(/\.(?:png|webp|jpe?g|svg|avif|gif)$/i.test(rel)){image(rel,'design-page image');paths.add(rel)}
 }
 const declared=d.license||d.licence||d.licenseUrl||null;
 entries.push({id:d.id||d.parent,url:d.url,preview:d.preview,images:[...paths],geometry:{declaredLicense:declared,rightsStatus:'REVIEW'},note:'No ownership or commercial-use clearance inferred from geometry or generated previews.'});
}
for(const f of catalog){image(f.preview,'catalog card preview');for(const p of Object.values(f.artwork||{}))image(p,'concept artwork (catalog metadata)')}
// Separate recorded provenance from legal clearance: catalog artwork paths
// and generated cover/view conventions are evidence labels, not title deeds.
const origins={conceptArtwork:0,generatedView:0,brand:0,other:0};
for(const o of images.values()){
 if(o.roles.includes('concept artwork (catalog metadata)')||o.path.startsWith('artwork/')){
  o.provenanceClass='CONCEPT_ARTWORK';o.provenanceEvidence='Catalog artwork metadata or artwork path; the concept gallery labels such illustrations as AI-generated. Original generation records still require review.';origins.conceptArtwork++;
 }else if(o.path.startsWith('covers/')||o.path.startsWith('previews/')){
  o.provenanceClass='MODEL_VIEW_OR_BOARD';o.provenanceEvidence='Release preview/cover conventions and documented generator rendering workflow; source geometry rights still require review.';origins.generatedView++;
 }else if(o.path==='assets/brand-logo.webp'){
  o.provenanceClass='BRAND_ASSET';o.provenanceEvidence='Project brand asset; owner authorization still requires review.';origins.brand++;
 }else{o.provenanceClass='OTHER_REVIEW';o.provenanceEvidence='No verified origin classification.';origins.other++}
}
assert.equal(Object.values(origins).reduce((a,b)=>a+b,0),images.size);
const textures=JSON.parse(read('assets/material-bundled/provenance.json')),materialIds=new Set();
let verifiedMaps=0;
for(const t of textures){
 const id=t.source?.id;assert(/^[A-Za-z0-9_-]+$/.test(id||'')&&!materialIds.has(id),'Invalid or duplicate texture identifier');materialIds.add(id);
 assert(t.source.provider==='ambientCG'&&t.source.license==='CC0-1.0'&&t.source.url==='https://ambientcg.com/view?id='+id);
 assert(/^[a-f0-9]{64}$/.test(t.archive_sha256),'Missing archive hash');
 const raw=read('assets/material-bundled/'+id+'.js'),prefix='window.BIMBundledMaps['+JSON.stringify(id)+']=';
 assert(raw.startsWith(prefix)&&raw.trimEnd().endsWith(';'),'Unexpected texture file '+id);
 const maps=JSON.parse(raw.trimEnd().slice(prefix.length,-1));
 assert.deepEqual(Object.keys(maps).sort(),Object.keys(t.map_sha256).sort(),'Texture keys mismatch '+id);
 for(const [k,v] of Object.entries(maps)){assert(typeof v==='string'&&v.startsWith('data:image/jpeg;base64,'),id+' '+k);assert.equal(sha(Buffer.from(v.split(',')[1],'base64')),t.map_sha256[k],id+' '+k+' digest');verifiedMaps++}
}
assert(textures.length>0);
const notice=read('assets/three-LICENSE.txt');assert(/MIT License/i.test(notice)&&/Permission is hereby granted/i.test(notice),'Missing Three.js license notice');
const info={schemaVersion:1,scope:'Catalog routes, referenced local images, bundled material packs and Three.js notice. Not a full legal or visual audit.',summary:{catalogCards:catalog.length,designs:entries.length,geometryRightsPending:entries.length,referencedImages:images.size,imageRightsPending:images.size,imageProvenanceClasses:origins,documentedCC0Packs:textures.length,verifiedMapDigests:verifiedMaps},materialSource:{provider:'ambientCG',license:'CC0-1.0',licenseTerms:'https://docs.ambientcg.com/license/',provenance:'assets/material-bundled/provenance.json',evidence:'Published source metadata and matching packaged map digests; not independent verification of every original archive.'},softwareNotices:[{name:'Three.js',notice:'assets/three-LICENSE.txt',sha256:sha(Buffer.from(notice))}],designs:entries,images:[...images.values()].sort((a,b)=>a.path.localeCompare(b.path))};
fs.writeFileSync(file('asset-register.json'),JSON.stringify(info,null,2)+'\n');
console.log('PASS asset integrity register '+JSON.stringify(info.summary));
