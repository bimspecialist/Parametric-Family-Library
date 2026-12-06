const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const root=path.resolve(process.argv[2]||'.');
const designs=JSON.parse(fs.readFileSync(path.join(root,'families.json'))).filter(f=>f.interiorSuite).flatMap(f=>f.variants||[f]);
async function main(){
  fs.mkdirSync(path.join(root,'previews'),{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.INTERIOR_CHROMIUM||undefined,args:['--no-sandbox']});
  const hashes=new Set();
  try{
    const page=await browser.newPage({viewport:{width:1320,height:900},deviceScaleFactor:1});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const [index,f] of designs.entries()){
      await page.goto(pathToFileURL(path.join(root,f.url)).href);
      await page.addStyleTag({content:'#preview{width:840px;height:520px}'});
      for(const view of ['3d','front','top']){
        const bytes=await page.evaluate(view=>{
          const selector=document.getElementById('view');selector.value=view;selector.dispatchEvent(new Event('change'));
          const canvas=document.getElementById('preview');
          if(canvas.width!==840||canvas.height!==520)throw Error('Unexpected render resolution');
          return canvas.toDataURL('image/webp',.87).split(',')[1];
        },view);
        const buffer=Buffer.from(bytes,'base64');
        assert.equal(buffer.toString('ascii',8,12),'WEBP');assert(buffer.length>1800,f.id+' blank image');
        fs.writeFileSync(path.join(root,'previews',f.id+'-'+view+'.webp'),buffer);
        if(view==='3d'){
          const hash=createHash('sha256').update(buffer).digest('hex');
          assert(!hashes.has(hash),f.id+' repeated cover');hashes.add(hash);
        }
      }
      await page.evaluate(async()=>{
        const get=id=>document.getElementById(id),ensure=(ok,why)=>{if(!ok)throw Error(why);};
        const names=()=>window.bimExportParts().parts.map(p=>p.name);
        const before=names(),width=get('width'),initial=width.value;
        width.value=width.max;width.dispatchEvent(new Event('input'));
        const expanded=window.bimExportOBJ();get('reset').click();
        ensure(width.value===initial&&expanded!==window.bimExportOBJ(),'Resizing and reset');
        const toggle=document.querySelector('#components input');ensure(toggle,'Expected optional components');toggle.click();
        const {parts,colors}=window.bimExportParts(),after=names();
        ensure(after.length<before.length&&after.length>0,'Visibility');
        const obj=window.bimExportOBJ(),mtl=window.bimExportMTL();
        ensure(obj.split('\n').filter(l=>l.startsWith('o ')).length===after.length,'OBJ visibility');
        ensure(parts.every(p=>mtl.includes('newmtl '+p.mat+'\n')),'MTL references');
        for(const format of ['STL','PLY','DXF','glTF','GLB','IFC']){
          const blob=window.bimExportMesh(parts,format,colors);ensure(blob.size>100,format);
          if(format==='glTF'){
            const doc=JSON.parse(await blob.text());
            ensure(JSON.stringify(doc.nodes.map(n=>n.name))===JSON.stringify(after),'glTF visibility');
          }
          if(format==='GLB')ensure(new DataView(await blob.arrayBuffer()).getUint32(0,true)===0x46546c67,'GLB header');
          if(format==='IFC')ensure((await blob.text()).split('=IFCBUILDINGELEMENTPROXY(').length-1===after.length,'IFC geometry');
        }
        toggle.click();get('exportPart').selectedIndex=1;
        ensure(window.bimExportParts().parts.length===1,'Individual part');
        const swatch=document.querySelector('#finishes select');
        const prior=window.bimExportMTL();swatch.selectedIndex=(swatch.selectedIndex+1)%swatch.length;swatch.dispatchEvent(new Event('change'));
        ensure(window.bimExportMTL()!==prior,'Finish mutation');
      });
      assert.equal(errors.length,0,f.id+': '+errors.join(' '));
      if((index+1)%36===0)console.log('Validated '+(index+1)+' furniture designs');
    }
    assert.equal(hashes.size,designs.length);
    console.log(designs.length*3+' real-mesh views and '+designs.length*6+' mesh exports');
  }finally{await browser.close();}
}
main().catch(err=>{console.error(err);process.exitCode=1;});
