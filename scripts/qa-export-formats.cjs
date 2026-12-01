const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ids=process.argv.includes('--all')?require('../families.json').map(x=>x.id):process.argv.slice(2).length?process.argv.slice(2):['digital-sand-table','collaboration-orchestra'];
for(const id of ids){
  const dir=path.resolve(__dirname,'..','families',id),source=path.join(dir,'index.html'),file=path.join(dir,'.export-test.html');
  const test=`<script>(async()=>{try{const data=window.bimExportParts?window.bimExportParts():{parts:window.bimParseOBJ(window.bimExportOBJ())};const result={buttons:[...document.querySelectorAll('.bim-extra-exports button')].map(x=>x.textContent),parts:data.parts.length,formats:{}};for(const format of ['STL','PLY','DXF','glTF','GLB','IFC']){const blob=window.bimExportMesh(data.parts,format,data.colors||{});result.formats[format]=blob.size;}const toggle=document.querySelector('.optional-components:not([hidden]) input[type=checkbox]');if(toggle){toggle.click();result.optionalParts=window.bimExportParts().parts.length;toggle.click();result.restoredParts=window.bimExportParts().parts.length;}document.body.insertAdjacentHTML('beforeend','<pre id="export-result">'+JSON.stringify(result)+'</pre>')}catch(e){document.body.insertAdjacentHTML('beforeend','<pre id="export-result">'+JSON.stringify({error:e.message})+'</pre>')}})()</script>`;
  fs.writeFileSync(file,fs.readFileSync(source,'utf8')+test);
  const run=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--dump-dom','--virtual-time-budget=3000',pathToFileURL(file).href],{encoding:'utf8',windowsHide:true,maxBuffer:5e6,timeout:30000});
  fs.unlinkSync(file);
  const found=run.stdout.match(/<pre id="export-result">(\{[^<]+\})<\/pre>/);
  if(!found)throw Error(id+': '+run.stderr.slice(0,200)+' '+run.stdout.slice(-200));
  const result=JSON.parse(found[1]);
  if(result.error||result.buttons.length!==6||!result.parts||Object.values(result.formats).some(n=>n<100)||result.optionalParts>=result.parts||result.restoredParts!==undefined&&result.restoredParts!==result.parts)throw Error(id+': '+JSON.stringify(result));
  console.log(id,JSON.stringify(result));
}
