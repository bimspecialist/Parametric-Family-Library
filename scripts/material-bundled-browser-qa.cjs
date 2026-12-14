const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{const root=process.argv[2]||'.',browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const audit=JSON.parse(fs.readFileSync(path.join(root,'assets/material-bundled/provenance.json'),'utf8'));assert.equal(audit.length,60);for(const a of audit){assert.equal(a.source.license,'CC0-1.0');for(const k of ['base','normal','roughness'])assert.match(a.map_sha256[k],/^[a-f0-9]{64}$/);}
const p=await browser.newPage({acceptDownloads:true,viewport:{width:1440,height:1000}}),errors=[],network=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',q=>{if(/^https?:/.test(q.url()))network.push(q.url())});await p.goto(pathToFileURL(path.resolve(root,'material-studio.html')).href+'?theme=light&lang=en&unit=mm');await p.locator('#material-origin').selectOption('licensed');assert.equal(await p.locator('.swatch[data-pack]').count(),audit.length);assert.equal(await p.evaluate(()=>Object.keys(window.BIMBundledMaps).length),0);
await p.locator('.bs-gallery-open').click();
assert.equal(await p.locator('dialog[open] .swatch').count(),audit.length);
await p.locator('dialog .swatch-sphere').evaluateAll(nodes=>{
 for(const el of nodes)if(el.offsetWidth<80||Math.abs(el.offsetWidth-el.offsetHeight)>1)throw Error('Distorted material sphere');
});
await p.locator('dialog .swatch[data-pack=Marble001]').click();
await p.waitForSelector('.library #presets');
await p.waitForSelector('.single-finish img');
assert.equal(await p.locator('.single-finish img').evaluate(async img=>{await img.decode();return img.naturalWidth}),512);
assert.equal(await p.evaluate(()=>Object.keys(window.BIMBundledMaps).length),0);
const part={id:'part-0',name:'Fixture',mat:'wood',v:[[0,0,0],[1000,0,0],[1000,500,0],[0,500,0],[0,0,300],[1000,0,300],[1000,500,300],[0,500,300]],f:[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]};const snapshot={version:1,id:'fixture',unit:'mm',up:'Z',parts:[part],colors:{wood:'#825b40'},mtl:''};await p.locator('#load-project').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,snapshot}))});await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Model loaded'),{},{timeout:60000});
const search=p.locator('#material-search');
for(const [term,n] of [['باركيه',7],['بلاط',12],['رخام 008',1],['خشب',11],['موزاييك',5]]){
 await search.fill(term);
 assert.equal(await p.locator('.swatch').count(),n,term);
}
await search.fill('  ambientCG  ');
assert.equal(await p.locator('.swatch').count(),audit.length);
await search.fill('unmatched-xyz');
assert.equal(await p.locator('#presets [role=status]').count(),1);
await search.fill('');
// Hold the first local pack until after a newer manual edit.
await p.evaluate(()=>{
 const append=document.head.append.bind(document.head);
 document.head.append=(...nodes)=>{
   if(!nodes[0]?.src?.endsWith('/Wood001.js'))return append(...nodes);
   document.head.append=append;
   window.releasePack=()=>append(...nodes);
 };
 document.querySelector('[data-pack="Wood001"]').click();
 const field=document.querySelector('#roughness');
 field.value='0.37';
 field.dispatchEvent(new Event('input'));
 window.releasePack();
});
await p.waitForFunction(()=>Boolean(window.BIMBundledMaps.Wood001));
assert.equal(await p.locator('#roughness').inputValue(),'0.37');
for(const a of audit){console.log('Checking',a.source.id);await p.locator('.swatch[data-pack="'+a.source.id+'"]').click();await p.waitForFunction(id=>document.querySelector('#status').textContent.startsWith('Material applied:')&&Boolean(window.BIMBundledMaps[id]),a.source.id,{timeout:30000});await p.waitForFunction(()=>!document.querySelector('#export-glb').disabled);assert.equal(await p.locator('#color').inputValue(),'#ffffff');}
const save=async()=>{const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#save-project').click()]);return JSON.parse(fs.readFileSync(await dl.path(),'utf8'));};
assert.equal(await p.evaluate(()=>Object.keys(window.BIMBundledMaps).length),audit.length);const data=await save();assert.deepEqual(data.snapshot.parts,snapshot.parts);assert.equal(data.assignments['part-0'].source.id,'Metal010');assert(Object.keys(data.assignments['part-0'].maps).includes('metalness'));
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.locator('#export-glb').click()]);const buf=fs.readFileSync(await dl.path());assert.equal(buf.readUInt32LE(0),0x46546c67);const gltf=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());assert(gltf.images.length>=3);assert.equal(gltf.meshes.length,1);await p.locator('#undo-material').click();assert.equal(await p.locator('#name').inputValue(),'Dark marble 006');
// Fit a known solid fixture before native drag; keep the start and target visible.
await p.locator('#front').click();await p.locator('#scope').selectOption('all');
const source=p.locator('.swatch[data-pack=Wood001]'),target=p.locator('#view canvas');
await source.scrollIntoViewIfNeeded();await target.scrollIntoViewIfNeeded();
await p.evaluate(()=>{window.__dragEvents=[];for(const type of ['dragstart','dragenter','dragover','drop','dragend'])document.addEventListener(type,e=>{if(window.__dragEvents.length<80)window.__dragEvents.push({type,tag:e.target.tagName,id:e.target.id,classes:String(e.target.className),x:e.clientX,y:e.clientY});},true);});
const a=await source.boundingBox(),v=await target.boundingBox();assert(a&&v,'Drag elements missing');const start={x:a.x+a.width/2,y:a.y+a.height/2},end={x:v.x+v.width/2,y:v.y+v.height/2};
assert(await p.evaluate(({start,end})=>document.elementFromPoint(start.x,start.y)?.closest('.swatch[data-pack=Wood001]')&&document.elementFromPoint(end.x,end.y)?.closest('#view')?true:false,{start,end}),'Drag source and model center must both be visible');
await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(start.x+8,start.y,{steps:4});await p.mouse.move(end.x,end.y,{steps:16});await p.mouse.move(end.x+1,end.y,{steps:2});await p.mouse.move(end.x,end.y,{steps:2});await p.mouse.up();
try{await p.waitForFunction(()=>document.querySelector('#name').value==='Light wood 001',{},{timeout:10000});}catch(e){console.error('Native drag diagnostics',await p.evaluate(()=>({events:window.__dragEvents,status:document.querySelector('#status').textContent,material:document.querySelector('#name').value,hint:document.querySelector('#drop-hint').textContent})));throw e;}
assert.equal(await p.locator('#scope').inputValue(),'selected');const dropped=await save();assert.deepEqual(dropped.snapshot.parts,snapshot.parts);assert.equal(dropped.assignments['part-0'].source.id,'Wood001');assert.deepEqual(network,[]);assert.deepEqual(errors,[]);console.log('PASS 60 downloaded CC0 map packs, lazy local loading, geometry preservation, undo, drop and embedded GLB maps (not visual realism certification)');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
