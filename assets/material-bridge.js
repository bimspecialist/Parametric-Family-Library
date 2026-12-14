/* Capture current geometry; never edit generator dimensions, presets or references. */
(()=>{'use strict';
const all=(e)=>[...e.options].find(o=>/^(all|assembly|\*)$/i.test(o.value)||/^all (visible |parts|pieces|groups|assembly)/i.test(o.textContent));
function snapshot(){
 const selectors=[...document.querySelectorAll('select#exportPart,select#exportGroup,select#part')];
 const old=selectors.map(e=>[e,e.value]);let source,mtl;
 try{for(const e of selectors){const o=all(e);if(o)e.value=o.value;else if(e.options.length>1)throw Error('Whole assembly selection is not available: '+e.id);}
 const button=document.getElementById('obj');if(button?.disabled)throw Error('Correct invalid generator parameters first.');
 source=window.bimExportParts?.()||{parts:window.bimParseOBJ(window.bimExportOBJ()),colors:{}};
 if(!source?.parts?.length)throw Error('No visible model geometry.');
 mtl=window.bimExportMTL?.()||'';
 const parts=source.parts.map((p,i)=>{const ids=[...new Set(p.f.flat())],remap=new Map(ids.map((n,j)=>[n,j]));return {id:'part-'+i,name:String(p.name||'Part '+(i+1)),mat:String(p.mat||'main'),v:ids.map(n=>{const v=p.v[n];if(!v||v.length!==3||!v.every(Number.isFinite))throw Error('Invalid mesh vertex');return v.slice()}),f:p.f.map(face=>face.map(n=>remap.get(n)))};});
 return {version:1,id:String(source.id||location.pathname.split('/').filter(Boolean).at(-2)||'family'),title:document.querySelector('h1')?.textContent||document.title,unit:'mm',up:'Z',parts,colors:source.colors||{},mtl};
 }finally{for(const [e,value] of old)e.value=value;}
}
function launch(){
 let data;try{data=snapshot()}catch(e){alert(e.message);return}
 const token=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join('-'),origin=location.protocol==='file:'?'*':location.origin;
 const url=new URL('../../material-studio.html',location.href);url.hash=token;if(window.BIMLanguage){url.searchParams.set('lang',BIMLanguage.preferences.primary);url.searchParams.set('lang2',BIMLanguage.preferences.secondary);}if(window.BIMSettings){url.searchParams.set('unit',BIMSettings.preferences.unit);url.searchParams.set('theme',BIMSettings.preferences.theme);}
 let child;const receive=e=>{if(e.source!==child||e.data?.type!=='bim-material-ready'||e.data?.token!==token||(origin!=='*'&&e.origin!==origin))return;child.postMessage({type:'bim-material-snapshot',token,data},origin);window.removeEventListener('message',receive);clearTimeout(timer)};
 window.addEventListener('message',receive);child=window.open(url.href,'_blank');if(!child){window.removeEventListener('message',receive);alert('Allow pop-ups to open Material Studio.');return}
 const timer=setTimeout(()=>window.removeEventListener('message',receive),60000);
}
function mount(){const obj=document.getElementById('obj');if(!obj||(!window.bimExportParts&&!window.bimExportOBJ)||document.getElementById('bs-material-studio'))return;const b=document.createElement('button');b.id='bs-material-studio';b.type='button';b.textContent='Material Studio ↗ / محرر الخامات';b.title='Open the current full visible assembly in a separate tab';b.style.cssText='background:#075e91;color:white;font-weight:700;border:1px solid #096c9e;padding:10px 14px;border-radius:8px;cursor:pointer';obj.before(b);b.onclick=launch;}
window.bimMaterialSnapshot=snapshot;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
// Reply only to the embedding Space Studio window and its one-time request.
if(parent!==window&&location.hash==='#space-insert'){
 window.addEventListener('message',event=>{
  if(event.source!==parent||event.data?.type!=='space:read'||(location.protocol==='file:'?!['null','file://'].includes(event.origin):event.origin!==location.origin)||!event.ports[0])return;
  try{event.ports[0].postMessage({snapshot:window.bimMaterialSnapshot()})}
  catch(error){event.ports[0].postMessage({error:error.message})}
 });
}
