const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'_site');
const url=f=>pathToFileURL(path.join(root,f)).href;
(async()=>{
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'families.json'),'utf8'));
 const pages=catalog.flatMap(f=>f.variants||[f]);
 for(const f of pages){
  const html=fs.readFileSync(path.join(root,f.url),'utf8');
  const header=html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0]||'';
  assert(header.includes('class="bs-brand-home"')&&!header.includes('class="bs-brand-return"'),f.id);
  assert.equal((header.match(/<a /g)||[]).length,1,f.id);
  assert(html.includes('assets/visual.css')&&html.includes('assets/visual.js'),f.id);
 }
 const b=await chromium.launch({headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000);
  for(const file of ['index.html','material-studio.html','families/wave-wall/index.html','families/reading-lounge-chair/index.html','families/sidr-wing-chair/index.html']){
   await p.goto(url(file)+'?lang=ar&lang2=en&theme=light');
   await p.waitForSelector('.bs-chip',{state:'attached'});
   assert.equal(await p.locator('.bs-chip').count(),5);
   assert.equal(await p.locator('#lang-primary option').count(),4);
   assert.equal(await p.locator('.bs-brand-return').count(),0);
   for(const [width,palette] of [[320,'dark'],[390,'dune'],[768,'lagoon'],[1024,'iris'],[1440,'light']]){
    await p.setViewportSize({width,height:920});
    const state=await p.evaluate(palette=>{
      document.querySelector('[data-color="'+palette+'"]').click();
      return [document.documentElement.dataset.palette,document.documentElement.scrollWidth];
    },palette);
    assert.deepEqual(state,[palette,width],file+' '+state);
   }
   if(file==='index.html'){
    assert(await p.locator('#disciplines .bs-symbol').count()>=6);
    assert.equal(await p.locator('.bs-frame').count(),0);
    const card=p.locator('#grid .thumb a').first();
    const target=await card.evaluate(a=>new URL(a.href).pathname);
    await card.click();
    await p.frameLocator('.bs-frame').locator('canvas').first().waitFor();
    assert.equal(await p.locator('.bs-configure').evaluate(a=>new URL(a.href).pathname),target);
    await p.keyboard.press('Escape');
    await p.waitForSelector('.bs-frame',{state:'detached'});
    await p.locator('.bs-more').click();
    assert(await p.locator('#disciplines [data-empty=true]').first().isVisible());
    await p.locator('[data-discipline="Architecture"]').click();
    assert(await p.locator('#grid .card').count()>0);
    await p.locator('#clear-filters').click();
    await p.locator('#bs-settings-toggle').click();
    await p.locator('[data-color="iris"]').click();
    await p.locator('#bs-settings-toggle').click();
    await p.reload();await p.waitForSelector('html[data-palette=iris]');
   }
   if(file.startsWith('families/')){
    await p.locator('header .bs-brand-home').click();
    await p.waitForURL(u=>u.pathname.endsWith('/index.html')&&!u.pathname.includes('/families/'));
   }
   console.log('PASS',file);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',pages.length,'logo links and five palettes at five widths');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
