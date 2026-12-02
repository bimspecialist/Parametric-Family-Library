/* Scan-convert closed polygons, including concave faces, without WebGL. All
   projections retain depth. Lighting and finish coordinates use model space. */
(() => {
  const shadowCache = new WeakMap();
  const light = [-.56,-.70,1]; // direction from a surface towards the softbox
  const lightLength = Math.hypot(...light);
  const textures = {};
  function texture(kind) {
    if (textures[kind]) return textures[kind];
    const tile = new Int8Array(128*128);
    for(let j=0;j<128;j++)for(let i=0;i<128;i++){
      const a=i*Math.PI/64,b=j*Math.PI/64;
      const phase=8*b+1.4*Math.sin(a)+.7*Math.sin(2*a+b);
      const fibre=Math.sin(phase)+.38*Math.sin(3*phase);
      const hash=Math.imul((i+137)*(j+37),2654435761)>>>24;
      tile[j*128+i]=kind==='wood'?7*fibre+(hash-128)*.024:
        kind==='cloth'?((i%4<2)===(j%4<2)?4:-4)+(hash-128)*.030:
        kind==='metal'?2*Math.sin(31*b)+(hash-128)*.012:
        kind==='marble'?18*Math.pow(Math.max(0,Math.cos(a+b+1.4*Math.sin(b)+.5*Math.sin(3*a))),18)-2:
        kind==='travertine'?4*Math.sin(6*b+Math.sin(a))-(hash>247?10:0):
        kind==='stone'?(hash-128)*.028:
        kind==='boucle'?4*Math.sin(26*a+Math.sin(23*b))+(hash-128)*.045:
        kind==='velvet'?3*Math.sin(a+b)+(hash-128)*.016:
        kind==='leather'?2*Math.cos(12*a+2*Math.sin(13*b))+(hash-128)*.021:0;
    }
    return textures[kind]=tile;
  }
  function finishType(finish,name) {
    if(finish) {
      if(/oak|walnut/.test(finish))return 'wood';
      if(/fabric|felt|sand|charcoal/.test(finish))return 'cloth';
      if(/steel|aluminium/.test(finish))return 'metal';
      return finish;
    }
    if(/timber|wood|oak|flute|veneer|bookcase/i.test(name))return 'wood';
    if(/cushion|upholst|pillow|fabric|curtain|felt/i.test(name))return 'cloth';
    if(/metal|steel|hinge|axle|bolt|spoke|chrome/i.test(name))return 'metal';
    return 'matte';
  }
  function scan(points,width,height,span) {
    let low=height,high=0;
    for(const v of points){low=Math.min(low,v[1]);high=Math.max(high,v[1]);}
    for(let y=Math.max(0,Math.ceil(low-.5));y<Math.min(height,Math.ceil(high-.5));y++){
      const scanY=y+.5,hits=[];
      for(let i=0;i<points.length;i++){
        const a=points[i],b=points[(i+1)%points.length];
        if((a[1]>scanY)===(b[1]>scanY))continue;
        const t=(scanY-a[1])/(b[1]-a[1]);
        hits.push([a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2])]);
      }
      hits.sort((a,b)=>a[0]-b[0]);
      for(let i=1;i<hits.length;i+=2){
        const [a,b]=[hits[i-1],hits[i]];
        const start=Math.max(0,Math.ceil(a[0]-.5)),end=Math.min(width,Math.ceil(b[0]-.5));
        if(start>=end)continue;
        const dz=(b[1]-a[1])/(b[0]-a[0]);
        span(y,start,end,a[1]+(start+.5-a[0])*dz,dz);
      }
    }
  }
  function bounds(objects) {
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(const vertices of objects)for(const v of vertices)for(let k=0;k<3;k++){
      min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k]);
    }
    return {min,max};
  }
  function shadowMap(mesh){
    if(shadowCache.has(mesh))return shadowCache.get(mesh);
    const size=256;
    const projected=mesh.map(o=>o.v.map(([x,y,z])=>[x-light[0]*z,y-light[1]*z,z]));
    const {min,max}=bounds(projected);
    const zoom=(size-4)/Math.max(1,max[0]-min[0],max[1]-min[1]);
    const ox=2-min[0]*zoom,oy=2-min[1]*zoom,depth=new Float32Array(size*size).fill(-Infinity);
    mesh.forEach((part,k)=>{
      const vertices=projected[k].map(([x,y,z])=>[x*zoom+ox,y*zoom+oy,z]);
      for(const face of part.f)scan(face.map(i=>vertices[i]),size,size,(y,l,r,z,dz)=>{
        for(let x=l;x<r;x++,z+=dz){const n=y*size+x;if(z>depth[n])depth[n]=z;}
      });
    });
    const mask=document.createElement('canvas');mask.width=mask.height=size;
    const ctx=mask.getContext('2d'),image=ctx.createImageData(size,size);
    for(let i=0;i<depth.length;i++)if(Number.isFinite(depth[i])){
      image.data.set([39,34,30,65],i*4);
    }
    ctx.putImageData(image,0,0);
    const map={size,zoom,ox,oy,depth,floor:min[2],mask};
    shadowCache.set(mesh,map);return map;
  }
  function normal(points) {
    const n=[0,0,0];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);
    }
    const length=Math.hypot(...n)||1;
    return n.map(v=>v/length);
  }
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  window.drawFamilyMesh=function(canvas,mesh,view,yaw,pitch,finishes,appearance={}){
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const W=Math.max(320,Math.round(canvas.clientWidth*ratio)),H=Math.max(260,Math.round(canvas.clientHeight*ratio));
    if(canvas.width!==W)canvas.width=W;if(canvas.height!==H)canvas.height=H;
    const ctx=canvas.getContext('2d');
    const backdrop=ctx.createLinearGradient(0,0,0,H);
    backdrop.addColorStop(0,'#f8f8f5');backdrop.addColorStop(.60,'#eeeeea');backdrop.addColorStop(1,'#dfdfda');
    ctx.fillStyle=backdrop;ctx.fillRect(0,0,W,H);
    if(!mesh.length)return;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const basis=view==='front'?[[1,0,0],[0,0,-1],[0,-1,0]]:
      view==='side'?[[0,1,0],[0,0,-1],[1,0,0]]:view==='top'?[[1,0,0],[0,-1,0],[0,0,1]]:
      [[-cy,sy,0],[sy*sp,cy*sp,-cp],[sy*cp,cy*cp,sp]];
    const projected=mesh.map(part=>part.v.map(v=>basis.map(b=>dot(v,b))));
    const {min,max}=bounds(projected);
    const scale=.82*Math.min(W/Math.max(1,max[0]-min[0]),H/Math.max(1,max[1]-min[1]));
    const ox=W/2-scale*(min[0]+max[0])/2,oy=H/2-scale*(min[1]+max[1])/2;
    const shadow=shadowMap(mesh);
    if(view==='3d'&&pitch>0&&(appearance.floor??(document.getElementById('mount')?.value==='Floor'))){
      const z=shadow.floor;
      const origin=[-shadow.ox/shadow.zoom+light[0]*z,-shadow.oy/shadow.zoom+light[1]*z,z];
      ctx.save();ctx.globalAlpha=.65;ctx.filter='blur('+Math.max(3,H*.017)+'px)';
      const step=scale/shadow.zoom;
      ctx.transform(basis[0][0]*step,basis[1][0]*step,basis[0][1]*step,basis[1][1]*step,ox+scale*dot(origin,basis[0]),oy+scale*dot(origin,basis[1]));
      ctx.drawImage(shadow.mask,0,0);ctx.restore();
    }
    const image=ctx.getImageData(0,0,W,H),rgb=new Uint32Array(image.data.buffer);
    const depth=new Float32Array(W*H).fill(-Infinity),palette={};
    const colors={...window.buildReferenceFurniture?.detailColors,...appearance.colors};
    for(const slot of ['main','support','accent'])colors[slot]??=document.getElementById(slot)?.value||'#a89377';
    for(const [key,hex] of Object.entries(colors)){
      palette[key]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    }
    const toWorld=(x,y,z)=>[0,1,2].map(k=>((x-ox)*basis[0][k]+(y-oy)*basis[1][k])/scale+z*basis[2][k]);
    const lightHalf=light.map((v,k)=>v/lightLength+basis[2][k]);
    const halfLen=Math.hypot(...lightHalf)||1;
    const tables=new Map();
    const order=Array.from(mesh.keys()).sort((a,b)=>{
      const transparentA=(appearance.opacity?.[mesh[a].mat]??1)<1,transparentB=(appearance.opacity?.[mesh[b].mat]??1)<1;
      return Number(transparentA)-Number(transparentB);
    });
    for(const index of order){
      const part=mesh[index],alpha=appearance.opacity?.[part.mat]??1;
      const verts=projected[index];
      for(const v of verts){v[0]=ox+v[0]*scale;v[1]=oy+v[1]*scale;}
      const material=finishType(finishes?.[part.mat],part.name);
      const grain=texture(material);
      const metallic=material==='metal',glossy=metallic||material==='glass';
      const base=palette[part.mat]||palette.main;
      const tableKey=part.mat;
      if(!tables.has(tableKey)){
        const table=new Uint32Array(384);
        for(let i=0;i<table.length;i++){
          const values=base.map(c=>Math.min(255,Math.round(c*Math.min(i,256)/200+Math.max(0,i-256)*.64)));
          table[i]=(255<<24)|(values[2]<<16)|(values[1]<<8)|values[0];
        }
        tables.set(tableKey,table);
      }
      const table=tables.get(tableKey);
      const partBounds=bounds([part.v]),extent=partBounds.max.map((v,k)=>v-partBounds.min[k]);
      for(const face of part.f){
        const N=normal(face.map(i=>part.v[i]));
        // The library contains both winding conventions. Shade the visible side.
        if(dot(N,basis[2])<0)for(let k=0;k<3;k++)N[k]*=-1;
        const diffuse=Math.max(0,dot(N,light)/lightLength);
        const shine=Math.pow(Math.max(0,dot(N,lightHalf)/halfLen),glossy?26:12)*(glossy?95:9);
        const ambient=part.mat==='diffuser'?209:122+16*N[2], direct=85*diffuse+shine;
        const axes=[0,1,2].sort((a,b)=>Math.abs(N[b])-Math.abs(N[a])).slice(1);
        if(extent[axes[0]]<extent[axes[1]])axes.reverse();
        const [u,v]=axes,texScale=material==='wood'?.25:material==='cloth'?1.25:.5;
        const textureStrength=Math.min(1,scale/(texScale*.7));
        const bias=(1.6+Math.min(4,1/(diffuse+.12)))/shadow.zoom;
        scan(face.map(i=>verts[i]),W,H,(y,l,r,z,dz)=>{
          const world=toWorld(l+.5,y+.5,z);
          const step=basis[0].map((b,k)=>b/scale+dz*basis[2][k]);
          let U=world[u]*texScale,V=world[v]*texScale,Z=world[2];
          let X=(world[0]-light[0]*Z)*shadow.zoom+shadow.ox,Y=(world[1]-light[1]*Z)*shadow.zoom+shadow.oy;
          const dx=(step[0]-light[0]*step[2])*shadow.zoom,dy=(step[1]-light[1]*step[2])*shadow.zoom;
          const du=step[u]*texScale,dv=step[v]*texScale;
          for(let x=l;x<r;x++,z+=dz,X+=dx,Y+=dy,Z+=step[2],U+=du,V+=dv){
            const pixel=y*W+x;if(z<depth[pixel])continue;if(alpha>=1)depth[pixel]=z;
            const sx=Math.floor(X),sy=Math.floor(Y),k=sy*shadow.size+sx;
            let visibility=1;
            if(sx>=0&&sy>=0&&sx<shadow.size-1&&sy<shadow.size-1){
              const threshold=Z+bias,fx=X-sx,fy=Y-sy,D=shadow.depth,S=shadow.size;
              const occlusion=(1-fy)*((D[k]>threshold)*(1-fx)+(D[k+1]>threshold)*fx)+fy*((D[k+S]>threshold)*(1-fx)+(D[k+S+1]>threshold)*fx);
              visibility-=.76*occlusion;
            }
            const tone=ambient+visibility*direct+grain[((Math.floor(V)&127)<<7)+(Math.floor(U)&127)]*textureStrength;
            const color=table[Math.max(0,Math.min(383,Math.round(tone)))];
            if(alpha>=1)rgb[pixel]=color;
            else{
              const prior=rgb[pixel],mix=shift=>Math.round(((color>>>shift)&255)*alpha+((prior>>>shift)&255)*(1-alpha));
              rgb[pixel]=(255<<24)|(mix(16)<<16)|(mix(8)<<8)|mix(0);
            }
          }
        });
      }
    }
    ctx.putImageData(image,0,0);
  };
})();
