/* Mesh exports for the parametric family generators. Geometry is in millimeters, Z up. */
(function () {
  'use strict';
  const encoder = new TextEncoder();
  const button = document.getElementById('obj');
  if (!button || (!window.bimExportParts && !window.bimExportOBJ)) return;
  const names = ['STL', 'PLY', 'DXF', 'glTF', 'GLB', 'IFC'];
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
        const source = window.bimExportParts ? window.bimExportParts() : {id:document.title.split('|').pop().trim(),selection:'all',parts:parseOBJ(window.bimExportOBJ())};
        const parts = source.parts;
        if (!parts.length) throw Error('No geometry is available for this selection.');
        const base = (source.id || 'family').replace(/[^a-z0-9_-]/gi, '_') + '-' + (source.selection || 'all').replace(/[^a-z0-9_-]/gi, '_');
        const output = exportMesh(parts, format, source.colors || {});
        const url = URL.createObjectURL(output);
        const link = document.createElement('a');
        link.href = url;
        link.download = base + '.' + format.toLowerCase();
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      } catch (error) { alert('Export failed: ' + error.message); }
    };
    controls.append(item);
  }
  const note=document.createElement('small');
  note.style.display='block';
  note.textContent='STL / PLY / DXF: mm, Z-up. glTF / GLB: metres, Y-up. IFC4: generic tessellated BIM elements (mm); review classification and properties in your BIM software.';
  controls.after(note);

  function parseOBJ(text) {
    const vertices = [], parts = [];
    let current = {name:'model',mat:'main',v:vertices,f:[]};
    parts.push(current);
    for (const raw of text.split(/\r?\n/)) {
      const line=raw.trim(), values=line.split(/\s+/), op=values.shift();
      if (op==='v') vertices.push(values.slice(0,3).map(Number));
      else if (op==='o' || op==='g') {current={name:values.join('_')||'part',mat:current.mat,v:vertices,f:[]};parts.push(current);}
      else if (op==='usemtl') {if (current.f.length) {current={name:current.name,mat:values[0],v:vertices,f:[]};parts.push(current);} else current.mat=values[0];}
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
    const positions = new Float32Array(tris.length * 9);
    const indices = new Uint32Array(tris.length * 3);
    let min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
    tris.forEach((t, i) => t.v.forEach((v, j) => {
      const p = [v[0]/1000, v[2]/1000, -v[1]/1000];
      p.forEach((n, k) => { positions[9*i+3*j+k] = n; min[k] = Math.min(min[k], n); max[k] = Math.max(max[k], n); });
      indices[3*i+j] = 3*i+j;
    }));
    const vertexBytes = new Uint8Array(positions.buffer);
    const indexBytes = new Uint8Array(indices.buffer);
    const binary = new Uint8Array(vertexBytes.length + indexBytes.length);
    binary.set(vertexBytes); binary.set(indexBytes, vertexBytes.length);
    const gltf = { asset:{version:'2.0',generator:'BIM Specialist'}, scene:0, scenes:[{nodes:[0]}], nodes:[{mesh:0}],
      meshes:[{primitives:[{attributes:{POSITION:0},indices:1,mode:4}]}], buffers:[{byteLength:binary.length}],
      bufferViews:[{buffer:0,byteOffset:0,byteLength:vertexBytes.length,target:34962},{buffer:0,byteOffset:vertexBytes.length,byteLength:indexBytes.length,target:34963}],
      accessors:[{bufferView:0,componentType:5126,count:positions.length/3,type:'VEC3',min,max},{bufferView:1,componentType:5125,count:indices.length,type:'SCALAR'}] };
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
