const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
function normalizeGenerator(html,id){
 const marker='window.bimExportParts=()=>{';
 if(!html.includes(marker))throw Error(id+' missing mesh adapter');
 const begin=html.indexOf(marker),end=html.indexOf(';const disabledComponents=',begin);
 if(end<0)throw Error(id+' unexpected adapter');
 const old=html.slice(begin,end),adapter=old.replace('parts:selection==="all"?mesh:mesh.filter(part=>part.name===selection)','parts:exportSelection(selection)');
 if(adapter===old)throw Error(id+' unexpected selection');
 const helper=`function exportSelection(selection){if(selection==="all")return mesh;return mesh.filter(part=>part.name===selection).map(part=>{const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const v of part.v)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}const off=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]];return {...part,v:part.v.map(v=>v.map((n,k)=>n-off[k]))};})}
 function canonicalOBJ(selection=$("exportPart").value){let parts=exportSelection(selection),offset=0,lines=["# millimeters Z-up","mtllib "+d.id+".mtl"];for(const o of parts){lines.push("o "+o.name,"usemtl "+o.mat,...o.v.map(q=>"v "+q.map(x=>x.toFixed(5)).join(" ")),...o.f.map(f=>"f "+f.map(i=>i+offset+1).join(" ")));offset+=o.v.length}return lines.join("\\n")}
 `;
 html=html.slice(0,begin)+helper+adapter+';window.bimExportOBJ=()=>canonicalOBJ();window.bimExportMTL=()=>typeof enhancedMTL==="function"?enhancedMTL():mtl()'+html.slice(end);
 const start=html.indexOf('$("obj").onclick=()=>{let sel=$("exportPart").value,parts=');if(start<0)throw Error(id+' missing OBJ button');
 const stop=html.indexOf(';$("mtl").onclick=',start);if(stop<0)throw Error(id+' missing MTL button');
 const handler=html.slice(start,stop),dl=handler.slice(handler.lastIndexOf('dl(d.id+')).replace('lines.join("\\n")','canonicalOBJ(sel)');
 if(!dl.includes('canonicalOBJ(sel)'))throw Error(id+' missing actual download');
 html=html.slice(0,start)+'$("obj").onclick=()=>{let sel=$("exportPart").value;'+dl+html.slice(stop);
 return html;
}
const catalog=JSON.parse(fs.readFileSync('families.json','utf8'));let count=0;for(const f of catalog){let html=fs.readFileSync(f.url,'utf8');if(!html.includes('const disabledComponents=new Set()')||!html.includes('window.bimExportParts=()=>{'))continue;const updated=normalizeGenerator(html,f.id);new vm.Script(updated.match(/<script>([\s\S]*?)<\/script>/)[1]);fs.writeFileSync(f.url,updated);count++;}assert(count>=174);console.log('PASS normalized actual OBJ/MTL adapters and local piece origins for '+count+' generator pages');
