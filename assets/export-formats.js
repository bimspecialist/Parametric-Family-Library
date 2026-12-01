/* Mesh exports for the parametric family generators. Geometry is in millimeters, Z up. */
(function () {
  'use strict';
  const encoder = new TextEncoder();
  const button = document.getElementById('obj');
  if (!button || (!window.bimExportParts && !window.bimExportOBJ)) return;
  const names = ['STL', 'PLY', 'DXF', 'glTF', 'GLB', 'IFC'];
  const graphURL=new URL('revit-graph.js',document.currentScript.src).href;
  let graphLoad;
  function currentSelection(){
    const source=window.bimExportParts?window.bimExportParts():{id:location.pathname.split('/').filter(Boolean).slice(-2)[0]||'family',selection:'all',parts:parseOBJ(window.bimExportOBJ())};
    if(!source.parts.length)throw Error('No geometry is available for this selection.');
    const safe=value=>String(value).replace(/[^a-z0-9_-]/gi,'_');
    return {...source,base:safe(source.id||'family')+'-'+safe(source.selection||'all')};
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  const controls = document.createElement('span');
  controls.className = 'bim-extra-exports';
  controls.style.display = 'inline-flex';
  controls.style.flexWrap = 'wrap';
  button.after(controls);
  for (const format of names) {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = format;
    item.title = format === 'DXF' ? '3D faces in millimeters' : format === 'STL' ? 'Triangle mesh without materials' : '3D mesh export';
    item.onclick = () => {
      try {
        const source=currentSelection();
        download(exportMesh(source.parts,format,source.colors||{}),source.base+'.'+format.toLowerCase());
      } catch (error) { alert('Export failed: ' + error.message); }
    };
    controls.append(item);
  }
  const note=document.createElement('small');
  note.style.display='block';
  note.textContent='STL / PLY / DXF: mm, Z-up. glTF / GLB: metres, Y-up. IFC4: generic tessellated BIM elements (mm); review classification and properties in your BIM software.';
  controls.after(note);
  const local=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='RFA · RVT · DWG — Local Autodesk export / التصدير المحلي';
  local.append(summary);note.after(local);
  const revitHelp=document.createElement('p');
  revitHelp.textContent='Revit 2025/2026: download a .dyn file, then open it in Manage → Dynamo and click Run to save. The file contains the selected geometry and materials. Edit dimensions on the website before exporting. / نزّل ملف Dynamo، ثم افتحه في Revit من إدارة ← Dynamo واضغط Run واختر مكان الحفظ. تُضبط الأبعاد والمكونات في الموقع قبل التصدير.';
  local.append(revitHelp);
  for(const format of ['RFA','RVT']){
    const item=document.createElement('button');item.type='button';item.textContent=format+' via Dynamo (.dyn)';
    item.onclick=async()=>{
      item.disabled=true;
      try{
        const source=currentSelection();
        if(!window.bimRevitGraph){
          graphLoad??=new Promise((resolve,reject)=>{
            const lib=document.createElement('script');lib.src=graphURL;
            lib.onload=resolve;lib.onerror=()=>{lib.remove();reject(Error('Could not load the Dynamo exporter.'));};
            document.head.append(lib);
          }).catch(error=>{graphLoad=undefined;throw error;});
          await graphLoad;
        }
        const colors={...source.colors};
        for(const [slot,m] of readMaterials())if(m.rgb)colors[slot]='#'+m.rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('');
        download(window.bimRevitGraph(format,source.base,triangles(source.parts),colors),source.base+'-to-'+format+'.dyn');
      }catch(error){alert(error.message);}finally{item.disabled=false;}
    };
    local.append(item);
  }
  const cadHelp=document.createElement('p');
  cadHelp.textContent='AutoCAD: open the 3D DXF and use Save As → AutoCAD Drawing (.dwg). Units are millimetres. / افتح ملف DXF في AutoCAD واختر حفظ باسم ثم DWG. الوحدة مليمتر.';
  const cad=document.createElement('button');cad.type='button';cad.textContent='DWG via AutoCAD (.dxf)';
  cad.onclick=()=>{try{const s=currentSelection();download(exportMesh(s.parts,'DXF',s.colors||{}),s.base+'.dxf');}catch(error){alert(error.message);}};
  local.append(cadHelp,cad);
  function readMaterials(){
    const materials=new Map();
    if(!window.bimExportMTL)return materials;
    let current;
    for(const line of window.bimExportMTL().split(/\r?\n/)){
      const [op,...args]=line.trim().split(/\s+/);
      if(op==='newmtl'){current={};materials.set(args.join(' '),current);}
      else if(current){
        if(op==='Kd')current.rgb=args.slice(0,3).map(Number);
        if(op==='Ns')current.gloss=Number(args[0]);
        if(op==='d'||op==='Tr')current.alpha=op==='d'?Number(args[0]):1-Number(args[0]);
      }
    }
    return materials;
  }
  // The original interactive exhibits draw custom technical views. Offer a
  // studio view of their current OBJ selection alongside those controls.
  if(!window.bimExportParts&&window.bimExportMTL){
    const rendererURL=new URL('mesh-preview.js',document.currentScript.src).href;
    let renderer;
    const open=document.createElement('button');
    open.textContent='Shaded 3D / معاينة الخامات';
    button.before(open);
    open.onclick=async()=>{
      open.disabled=true;
      try{
        if(!window.drawFamilyMesh){
          renderer??=new Promise((resolve,reject)=>{
            const script=document.createElement('script');script.onload=resolve;
            script.onerror=()=>{renderer=undefined;reject(Error('Could not load the material preview'));};
            script.src=rendererURL;document.head.append(script);
          });
          await renderer;
        }
        const mesh=parseOBJ(window.bimExportOBJ()).map(part=>{
          const indices=[...new Set(part.f.flat())],remap=new Map(indices.map((i,j)=>[i,j]));
          return {...part,v:indices.map(i=>part.v[i]),f:part.f.map(face=>face.map(i=>remap.get(i)))};
        });
        const colors={},opacity={};
        for(const [name,mat] of readMaterials()){
          if(mat.rgb)colors[name]='#'+mat.rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('');
          opacity[name]=Math.min(1,Math.max(0,mat.alpha??1));
        }
        const dialog=document.createElement('dialog');dialog.setAttribute('aria-label',open.textContent);
        dialog.style='width:min(88vw,1150px);border:0;border-radius:12px;padding:12px;color:#213042';
        const canvas=document.createElement('canvas'),close=document.createElement('button');
        canvas.tabIndex=0;canvas.setAttribute('aria-label','Rotate with arrow keys or drag / اسحب لتدوير المجسم');
        canvas.style='width:100%;height:min(64vh,610px);display:block;touch-action:none;cursor:grab';
        close.textContent='Close / إغلاق';close.onclick=()=>dialog.close();
        dialog.append(canvas,close);document.body.append(dialog);
        let yaw=2.82,pitch=.30,frame=0;
        const render=()=>window.drawFamilyMesh(canvas,mesh,'3d',yaw,pitch,{}, {colors,opacity});
        const move=(dx,dy)=>{yaw+=dx;pitch=Math.max(-1.45,Math.min(1.45,pitch+dy));if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});};
        let last;
        canvas.onpointerdown=e=>{last=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
        canvas.onpointermove=e=>{if(!last)return;move((e.clientX-last[0])*.009,(e.clientY-last[1])*.008);last=[e.clientX,e.clientY];};
        canvas.onlostpointercapture=()=>last=null;
        canvas.onkeydown=e=>{const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(d){e.preventDefault();move(...d);}};
        dialog.onclose=()=>{cancelAnimationFrame(frame);dialog.remove();open.focus();};
        dialog.showModal();render();
      }catch(error){alert(error.message);}
      finally{open.disabled=false;}
    };
  }

  function parseOBJ(text) {
    const vertices = [], parts = [];
    let current = {name:'model',mat:'main',v:vertices,f:[]};
    parts.push(current);
    for (const raw of text.split(/\r?\n/)) {
      const line=raw.trim(), values=line.split(/\s+/), op=values.shift();
      if (op==='v') vertices.push(values.slice(0,3).map(Number));
      else if (op==='o' || op==='g') {current={name:values.join('_')||'part',mat:current.mat,v:vertices,f:[]};parts.push(current);}
      else if (op==='usemtl') {const material=values.join(' ');if (current.f.length) {current={name:current.name,mat:material,v:vertices,f:[]};parts.push(current);} else current.mat=material;}
      else if (op==='f') current.f.push(values.map(value=>{const n=Number(value.split('/')[0]);return n>0?n-1:vertices.length+n;}));
    }
    return parts.filter(part=>part.f.length);
  }

  function triangulateFace(vertices) {
    const fan = () => vertices.slice(2).map((v,i)=>[vertices[0], vertices[i+1], v]);
    if(vertices.length<=3)return fan();
    // Project onto the dominant plane. Concave profiles (arches, shelves and
    // folded timber) need interior diagonals to preserve their open spaces.
    const normal=[0,0,0];
    vertices.forEach((a,i)=>{
      const b=vertices[(i+1)%vertices.length];
      for(let k=0;k<3;k++)normal[k]+=(a[(k+1)%3]-b[(k+1)%3])*(a[(k+2)%3]+b[(k+2)%3]);
    });
    const axis=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs)));
    const turn=(a,b,c)=>Math.sign(normal[axis])*((b[(axis+1)%3]-a[(axis+1)%3])*(c[(axis+2)%3]-a[(axis+2)%3])-(b[(axis+2)%3]-a[(axis+2)%3])*(c[(axis+1)%3]-a[(axis+1)%3]));
    if(vertices.every((v,i)=>turn(vertices[(i+vertices.length-1)%vertices.length],v,vertices[(i+1)%vertices.length])>=-1e-8))return fan();
    const ring=[...vertices], result=[];
    while(ring.length>3){
      const ear=ring.findIndex((b,i)=>{
        const a=ring[(i+ring.length-1)%ring.length], c=ring[(i+1)%ring.length];
        if(turn(a,b,c)<=1e-8)return false;
        return !ring.some(v=>v!==a&&v!==b&&v!==c&&turn(a,b,v)>=-1e-8&&turn(b,c,v)>=-1e-8&&turn(c,a,v)>=-1e-8);
      });
      if(ear<0){
        const flat=ring.findIndex((b,i)=>Math.abs(turn(ring[(i+ring.length-1)%ring.length],b,ring[(i+1)%ring.length]))<=1e-8);
        if(flat<0)return fan();
        ring.splice(flat,1);
      }else{
        result.push([ring[(ear+ring.length-1)%ring.length],ring[ear],ring[(ear+1)%ring.length]]);
        ring.splice(ear,1);
      }
    }
    result.push(ring);
    return result;
  }
  function triangles(parts) {
    const result = [];
    for (const part of parts) for (const face of part.f) {
      const vertices=face.map(index=>part.v[index]);
      if(vertices.some(v=>!v||v.length<3||v.some(n=>!Number.isFinite(n))))throw Error('Invalid mesh coordinates');
      for (const tri of triangulateFace(vertices)) {
        result.push({ name: part.name || 'part', mat: part.mat || 'main', v: tri });
      }
    }
    if (!result.length) throw Error('Mesh has no faces');
    return result;
  }
  function normal([a, b, c]) {
    const u = b.map((n, i) => n - a[i]), v = c.map((n, i) => n - a[i]);
    const n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    const length = Math.hypot(...n) || 1;
    return n.map(x => x / length);
  }
  function color(hex) {
    const value = /^#[\da-f]{6}$/i.test(hex || '') ? hex : '#b7a58b';
    return [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16));
  }
  function exportMesh(parts, format, colors) {
    const tris = triangles(parts);
    if (format === 'STL') {
      const lines = ['solid family'];
      for (const t of tris) {
        lines.push('facet normal ' + normal(t.v).join(' '), 'outer loop');
        for (const v of t.v) lines.push('vertex ' + v.join(' '));
        lines.push('endloop', 'endfacet');
      }
      lines.push('endsolid family');
      return new Blob([lines.join('\n')], { type: 'model/stl' });
    }
    if (format === 'PLY') {
      const vertices = tris.flatMap(t => t.v.map(v => [...v, ...color(colors[t.mat])]));
      const header = ['ply', 'format ascii 1.0', 'comment units millimeters Z-up', 'element vertex ' + vertices.length,
        'property float x', 'property float y', 'property float z', 'property uchar red', 'property uchar green', 'property uchar blue',
        'element face ' + tris.length, 'property list uchar int vertex_indices', 'end_header'];
      const faces = tris.map((_, i) => '3 ' + [3*i, 3*i+1, 3*i+2].join(' '));
      return new Blob([[...header, ...vertices.map(v => v.join(' ')), ...faces].join('\n')], { type: 'application/octet-stream' });
    }
    if (format === 'DXF') {
      const lines = ['0','SECTION','2','HEADER','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES'];
      for (const t of tris) {
        lines.push('0','3DFACE','8',t.name.replace(/[^\w-]/g, '_').slice(0, 200));
        for (let i = 0; i < 4; i++) {
          const v = t.v[Math.min(i, 2)];
          lines.push(String(10+i),String(v[0]),String(20+i),String(v[1]),String(30+i),String(v[2]));
        }
      }
      lines.push('0','ENDSEC','0','EOF');
      return new Blob([lines.join('\n')], { type: 'application/dxf' });
    }
    if (format === 'IFC') {
      const guid=()=>{const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';const bytes=crypto.getRandomValues(new Uint8Array(16));let value=0n;for(const byte of bytes)value=(value<<8n)|BigInt(byte);let out='';for(let i=0;i<22;i++){out=alphabet[Number(value%64n)]+out;value/=64n;}return out;};
      const safe=s=>String(s).replace(/'/g,"''").replace(/[^\x20-\x7e]/g,'_');
      const lines=["ISO-10303-21;","HEADER;","FILE_DESCRIPTION(('ViewDefinition [DesignTransferView]'),'2;1');","FILE_NAME('family.ifc','',('BIM Specialist'),('BIM Specialist'),'BIM Specialist','BIM Specialist','');","FILE_SCHEMA(('IFC4'));","ENDSEC;","DATA;"];
      let id=0;const add=(name,args)=>{lines.push(`#${++id}=${name}(${args});`);return `#${id}`;};
      const origin=add('IFCCARTESIANPOINT','(0.,0.,0.)');
      const axis=add('IFCAXIS2PLACEMENT3D',`${origin},$,$`);
      const placement=add('IFCLOCALPLACEMENT',`$,${axis}`);
      const length=add('IFCSIUNIT','*,.LENGTHUNIT.,.MILLI.,.METRE.');
      const angle=add('IFCSIUNIT','*,.PLANEANGLEUNIT.,$,.RADIAN.');
      const units=add('IFCUNITASSIGNMENT',`(${length},${angle})`);
      const context=add('IFCGEOMETRICREPRESENTATIONCONTEXT',`$,'Model',3,1.E-05,${axis},$`);
      const project=add('IFCPROJECT',`'${guid()}',$,'${safe(parts[0].name)}',$,$,$,$,(${context}),${units}`);
      const site=add('IFCSITE',`'${guid()}',$,'Site',$,$,${placement},$,$,.ELEMENT.,$,$,$,$,$`);
      const building=add('IFCBUILDING',`'${guid()}',$,'Building',$,$,${placement},$,$,.ELEMENT.,$,$,$`);
      const storey=add('IFCBUILDINGSTOREY',`'${guid()}',$,'Level 0',$,$,${placement},$,$,.ELEMENT.,0.`);
      add('IFCRELAGGREGATES',`'${guid()}',$,$,$,${project},(${site})`);
      add('IFCRELAGGREGATES',`'${guid()}',$,$,$,${site},(${building})`);
      add('IFCRELAGGREGATES',`'${guid()}',$,$,$,${building},(${storey})`);
      const elements=[], materials=new Map();
      for(const part of parts){
        const faces=triangles([part]);
        if(!faces.length)continue;
        const vertices=faces.flatMap(t=>t.v);
        const coords=add('IFCCARTESIANPOINTLIST3D','('+vertices.map(v=>'('+v.map(n=>Number(n).toFixed(5)).join(',')+')').join(',')+')');
        const indices=faces.map((_,i)=>`(${i*3+1},${i*3+2},${i*3+3})`).join(',');
        const shape=add('IFCTRIANGULATEDFACESET',`${coords},$,.F.,(${indices}),$`);
        const representation=add('IFCSHAPEREPRESENTATION',`${context},'Body','Tessellation',(${shape})`);
        const productShape=add('IFCPRODUCTDEFINITIONSHAPE',`$,$,(${representation})`);
        const element=add('IFCBUILDINGELEMENTPROXY',`'${guid()}',$,'${safe(part.name)}',$,$,${placement},${productShape},$,.NOTDEFINED.`);
        elements.push(element);
        const materialName=safe(part.mat || 'Generic mesh');
        if(!materials.has(materialName))materials.set(materialName,add('IFCMATERIAL',`'${materialName}',$,$`));
        add('IFCRELASSOCIATESMATERIAL',`'${guid()}',$,$,$,(${element}),${materials.get(materialName)}`);
      }
      add('IFCRELCONTAINEDINSPATIALSTRUCTURE',`'${guid()}',$,$,$,(${elements.join(',')}),${storey}`);
      lines.push('ENDSEC;','END-ISO-10303-21;');
      return new Blob([lines.join('\n')],{type:'application/x-step'});
    }
    const mtl=readMaterials();
    const gltf={asset:{version:'2.0',generator:'BIM Specialist'},scene:0,scenes:[{nodes:[]}],
      nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[]};
    const materialIds=new Map(),clamp=v=>Math.min(1,Math.max(0,v));
    function materialIndex(slot){
      if(materialIds.has(slot))return materialIds.get(slot);
      const imported=mtl.get(slot)||{};
      const finish=document.getElementById(slot+'Finish')?.value||slot;
      const srgb=imported.rgb||color(colors?.[slot]).map(c=>c/255);
      const linear=srgb.map(c=>c<=.04045?clamp(c)/12.92:((clamp(c)+.055)/1.055)**2.4);
      const metallic=/aluminium|chrome|steel|brass|metal/i.test(finish);
      const roughness=imported.gloss!==undefined?Math.max(.18,(2/(2+Math.max(0,imported.gloss)))**.25):
        metallic?.36:/fabric|felt|charcoal|sand/.test(finish)?.92:/glass/.test(finish)?.16:.64;
      const alpha=clamp(imported.alpha??1);
      const mat={name:slot===finish?slot:slot+' / '+finish,doubleSided:true,
        pbrMetallicRoughness:{baseColorFactor:[...linear,alpha],metallicFactor:metallic?(finish==='steel'?.28:.82):0,roughnessFactor:roughness}};
      if(alpha<1)mat.alphaMode='BLEND';
      if(slot==='diffuser')mat.emissiveFactor=linear.map(v=>v*.7);
      const i=gltf.materials.push(mat)-1;materialIds.set(slot,i);return i;
    }
    // Keep each component in the scene. Triangle lists are contiguous by part
    // and material, so all accessors can share the same interleaved buffer.
    const attributes=new Float32Array(tris.length*18);
    let first=0;
    while(first<tris.length){
      const firstTriangle=tris[first];
      let end=first;
      const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
      while(end<tris.length&&tris[end].name===firstTriangle.name&&tris[end].mat===firstTriangle.mat){
        const triangle=tris[end],n=normal(triangle.v);
        if(!n.some(Boolean))n[2]=1;
        triangle.v.forEach(([x,y,z],j)=>{
          const i=end*18+j*6;
          attributes.set([x/1000,z/1000,-y/1000,n[0],n[2],-n[1]],i);
          for(let k=0;k<3;k++){min[k]=Math.min(min[k],attributes[i+k]);max[k]=Math.max(max[k],attributes[i+k]);}
        });
        end++;
      }
      const count=(end-first)*3,offset=first*72;
      const position=gltf.accessors.push({bufferView:0,byteOffset:offset,componentType:5126,count,type:'VEC3',min,max})-1;
      const normals=gltf.accessors.push({bufferView:0,byteOffset:offset+12,componentType:5126,count,type:'VEC3'})-1;
      const mesh=gltf.meshes.push({name:firstTriangle.name,primitives:[{attributes:{POSITION:position,NORMAL:normals},material:materialIndex(firstTriangle.mat)}]})-1;
      gltf.scenes[0].nodes.push(gltf.nodes.push({mesh,name:firstTriangle.name})-1);
      first=end;
    }
    const binary=new Uint8Array(attributes.buffer);
    gltf.bufferViews.push({buffer:0,byteOffset:0,byteLength:binary.length,byteStride:24,target:34962});
    gltf.buffers.push({byteLength:binary.length});
    if (format === 'glTF') {
      let text = ''; for (let i = 0; i < binary.length; i += 8192) text += String.fromCharCode(...binary.subarray(i, i+8192));
      gltf.buffers[0].uri = 'data:application/octet-stream;base64,' + btoa(text);
      return new Blob([JSON.stringify(gltf)], { type:'model/gltf+json' });
    }
    const json = encoder.encode(JSON.stringify(gltf));
    const jsonLength = (json.length + 3) & ~3, binLength = (binary.length + 3) & ~3;
    const out = new Uint8Array(12 + 8 + jsonLength + 8 + binLength);
    const view = new DataView(out.buffer);
    view.setUint32(0,0x46546c67,true); view.setUint32(4,2,true); view.setUint32(8,out.length,true);
    view.setUint32(12,jsonLength,true); view.setUint32(16,0x4e4f534a,true);
    out.fill(32,20,20+jsonLength); out.set(json,20);
    const offset=20+jsonLength;
    view.setUint32(offset,binLength,true); view.setUint32(offset+4,0x004e4942,true); out.set(binary,offset+8);
    return new Blob([out], { type:'model/gltf-binary' });
  }
  window.bimExportMesh = exportMesh;
  window.bimParseOBJ = parseOBJ;
})();
