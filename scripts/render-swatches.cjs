// Render local previews at build time. The browser never needs full map packs for browsing.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {outputFiles}=require('esbuild').buildSync({entryPoints:['scripts/material-spheres.js'],bundle:true,write:false});
(async()=>{
 const dir=path.resolve('assets/material-bundled');
 const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage();
  await page.addScriptTag({path:path.join(dir,'index.js')});
  await page.addScriptTag({content:outputFiles[0].text});
  const ids=await page.evaluate(()=>window.finishIds);
  for(const id of ids){
   if(!/^([A-Za-z0-9]+|preset-\d+)$/.test(id))throw Error(id);
   if(!id.startsWith('preset-'))await page.addScriptTag({path:path.join(dir,id+'.js')});
   const data=await page.evaluate(id=>window.renderFinish(id),id);
   const bytes=Buffer.from(data.split(',')[1],'base64');
   if(bytes.length<1000)throw Error('Empty render '+id);
   fs.writeFileSync(path.join(dir,id+'-sphere.webp'),bytes);
  }
  console.log('Rendered',ids.length,'material previews');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
