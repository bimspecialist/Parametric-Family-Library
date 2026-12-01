const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const catalog=JSON.parse(fs.readFileSync('families.json','utf8')), fresh=catalog.slice(26);
assert(catalog.length>=130);assert.equal(new Set(catalog.map(f=>f.id)).size,catalog.length);
for(const f of catalog)assert(fs.existsSync(f.url),f.url);
const root=process.cwd(),types={'.html':'text/html; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});res.end(b)})});
function objCheck(s,expected){let vertices=0,objects=0,faces=0;for(const l of s.split('\n')){if(l.startsWith('v ')){let q=l.slice(2).split(/\s+/).map(Number);assert.equal(q.length,3);assert(q.every(Number.isFinite));vertices++}else if(l.startsWith('o '))objects++;else if(l.startsWith('f ')){let q=l.slice(2).split(/\s+/).map(Number);assert(q.length>=3);assert(q.every(i=>Number.isInteger(i)&&i>=1&&i<=vertices));faces++}}assert(vertices>0&&faces>0);assert.equal(objects,expected);assert(s.includes('mtllib '));}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';const browser=await chromium.launch({headless:true,args:['--no-sandbox']});let failures=[];
try{const page=await browser.newPage({viewport:{width:1360,height:900},acceptDownloads:true});for(const f of fresh){let errors=[],warnings=[];const onerr=e=>errors.push(e.message),onconsole=m=>{if(m.type()==='warning'||m.type()==='error')warnings.push(m.text())};page.on('pageerror',onerr);page.on('console',onconsole);try{await page.goto(base+f.url);await page.waitForFunction(()=>document.querySelector('#exportPart')?.options.length>1);assert(await page.locator('.bs-brand-row img').evaluate(e=>e.complete&&e.naturalWidth>0));const capture=async(id,target=page)=>{const stage=id+' / '+await target.locator('#mount').inputValue()+' / '+await target.locator('#preset').inputValue()+' / '+await target.locator('#exportPart').inputValue();try{const [d]=await Promise.all([target.waitForEvent('download',{timeout:15000}),target.locator('#'+id).click()]);const file=await d.path();return fs.readFileSync(file)}catch(e){throw new Error(stage+': '+e.message+'; page errors: '+JSON.stringify(errors)+'; browser warnings: '+JSON.stringify(warnings.slice(-6)))}};
for(const mount of await page.locator('#mount option').evaluateAll(es=>es.map(e=>e.value))){await page.locator('#mount').selectOption(mount);for(const preset of ['.8','1','1.2']){await page.locator('#preset').selectOption(preset);let n=await page.locator('#exportPart option').count()-1;assert(n>0);await page.locator('#exportPart').selectOption('all');objCheck((await capture('obj')).toString(),n);await page.locator('#exportPart').selectOption({index:n});objCheck((await capture('obj')).toString(),1);}}
if(f.id==='mobile-flip-top-table'){
  // Chromium rate-limits a burst of downloads from the same page. Exercise
  // the local conversion workflow as a separate visit, like the PNG check.
  const nativePage=await browser.newPage({acceptDownloads:true});
  try{
    await nativePage.goto(base+f.url);
    await nativePage.locator('#exportPart').selectOption('all');
    const switches=nativePage.locator('.optional-components');
    await switches.locator('summary').click();
    await switches.getByRole('checkbox',{name:/Wheels/}).uncheck();
    const expected=await nativePage.evaluate(()=>window.bimExportParts().parts.map(part=>part.name));
    assert(expected.length>0&&!expected.some(n=>n.startsWith('Caster_')));
    await nativePage.locator('summary').filter({hasText:'RFA · RVT · DWG'}).click();
    for(const fmt of ['RFA','RVT']){
      const [download]=await Promise.all([nativePage.waitForEvent('download'),nativePage.getByRole('button',{name:fmt+' via Dynamo (.dyn)',exact:true}).click()]);
      const graph=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
      assert.equal(graph.View.Dynamo.RunType,'Manual');
      const data=JSON.parse(graph.Nodes[0].InputValue);
      assert.equal(data.format,fmt);
      assert.deepEqual(data.parts.map(p=>p.name),expected);
      assert(data.parts.every(p=>p.faces.length>0&&p.vertices.length>=3));
    }
  }finally{await nativePage.close();}
}
if(await page.locator('#mainFinish').count()){for(const [slot,finish] of [['main','walnut'],['support','aluminium'],['accent','fabric']])await page.locator('#'+slot+'Finish').selectOption(finish);const material=(await capture('mtl')).toString();assert(material.includes('Finish: Walnut')&&material.includes('Finish: Brushed aluminium')&&material.includes('Finish: Woven upholstery')&&material.includes('Ks ')&&material.includes('Ns '));const settings=JSON.parse((await capture('json')).toString());assert.deepEqual(settings.finishes,{main:'walnut',support:'aluminium',accent:'fabric'});await page.locator('#mainFinish').selectOption('oak');await page.locator('#load').setInputFiles({name:'materials.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(settings))});await page.waitForFunction(()=>document.getElementById('mainFinish').value==='walnut');}
const mtl=(await capture('mtl')).toString();for(const k of ['main','support','accent'])assert(mtl.includes('newmtl '+k));const saved=await capture('json');const q=JSON.parse(saved);assert.equal(q.id,f.id);await page.locator('#reset').click();await page.locator('#load').setInputFiles({name:'settings.json',mimeType:'application/json',buffer:saved});await page.waitForFunction(p=>Object.entries(p).every(([k,v])=>Number(document.getElementById(k).value)===v),q.p);for(const view of ['front','side','top','3d'])await page.locator('#view').selectOption(view);
// Test PNG in its own browser context so the earlier export burst does not block this download.
const pngPage=await browser.newPage({viewport:{width:1360,height:900},acceptDownloads:true});
pngPage.on('pageerror',onerr);
try{
  await pngPage.goto(base+f.url);
  await pngPage.locator('#mount').selectOption(await page.locator('#mount').inputValue());
  await pngPage.locator('#preset').selectOption(await page.locator('#preset').inputValue());
  const png=await capture('png',pngPage);
  assert.equal(png.subarray(1,4).toString(),'PNG');
}finally{await pngPage.close()}
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);console.log('PASS',f.id);}
catch(e){failures.push(f.id+': '+e.message);console.error('FAIL',f.id,e.message)}finally{page.off('pageerror',onerr);page.off('console',onconsole);await page.setViewportSize({width:1360,height:900})}}}finally{await browser.close();server.close()}assert.deepEqual(failures,[]);console.log('PASS all '+fresh.length+' new family pages')})().catch(e=>{console.error(e);process.exitCode=1});
