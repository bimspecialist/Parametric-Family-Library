/* Orthographic depth-buffered rendering on the existing downloadable canvas. */
window.drawFamilyMesh = function (canvas, mesh, view, yaw, pitch, finishes) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.max(320, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(260, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(width, height);
  const rgb = new Uint32Array(pixels.data.buffer);
  const depth = new Float32Array(rgb.length).fill(-Infinity);
  const pack = (r,g,b) => (255 << 24) | (b << 16) | (g << 8) | r;
  for (let y = 0; y < height; y++) {
    const dim = Math.round(14*y/height);
    rgb.fill(pack(248-dim,250-dim,251-dim), y*width,(y+1)*width);
  }
  const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
  function project([x,y,z]) {
    if (view === 'front') return [x,-z,-y];
    if (view === 'side') return [y,-z,x];
    if (view === 'top') return [x,-y,z];
    const forward=x*sy+y*cy;
    return [y*sy-x*cy,forward*sp-z*cp,forward*cp+z*sp];
  }
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  const objects=mesh.map(part=>{
    const vertices=part.v.map(project);
    for(const [x,y] of vertices){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
    return {part,vertices};
  });
  const scale=.84*Math.min(width/Math.max(1,right-left),height/Math.max(1,bottom-top));
  const palette={};
  for(const slot of ['main','support','accent']){
    const hex=document.getElementById(slot).value;
    palette[slot]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  }
  for(const {part,vertices} of objects){
    const base=palette[part.mat] || palette.main;
    const finish=finishes?.[part.mat];
    const pattern=['oak','walnut'].includes(finish)?7:['fabric','felt','sand','charcoal'].includes(finish)?5:0;
    for(const v of vertices){v[0]=(v[0]-(left+right)/2)*scale+width/2;v[1]=(v[1]-(top+bottom)/2)*scale+height/2;v[2]*=scale;}
    for(const face of part.f){
      const points=face.map(i=>vertices[i]);
      let nx=0,ny=0,nz=0,min=height,max=0;
      for(let i=0;i<points.length;i++){
        const a=points[i], b=points[(i+1)%points.length];
        nx+=(a[1]-b[1])*(a[2]+b[2]); ny+=(a[2]-b[2])*(a[0]+b[0]); nz+=(a[0]-b[0])*(a[1]+b[1]);
        min=Math.min(min,a[1]);max=Math.max(max,a[1]);
      }
      const shade=.63+.37*Math.abs((-.42*nx-.52*ny+.74*nz)/(Math.hypot(nx,ny,nz)||1));
      const color=pack(...base.map(c=>Math.round(c*shade)));
      const grain=pack(...base.map(c=>Math.round(c*shade*.96)));
      for(let y=Math.max(0,Math.ceil(min-.5));y<Math.min(height,Math.ceil(max-.5));y++){
        const scan=y+.5, hits=[];
        for(let i=0;i<points.length;i++){
          const a=points[i],b=points[(i+1)%points.length];
          if((a[1]>scan)===(b[1]>scan))continue;
          const t=(scan-a[1])/(b[1]-a[1]);
          hits.push([a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2])]);
        }
        hits.sort((a,b)=>a[0]-b[0]);
        const tint=pattern && y%pattern===0?grain:color;
        for(let i=1;i<hits.length;i+=2){
          const [a,b]=[hits[i-1],hits[i]], slope=(b[1]-a[1])/(b[0]-a[0]||1);
          const start=Math.max(0,Math.ceil(a[0]-.5)),end=Math.min(width,Math.ceil(b[0]-.5));
          let z=a[1]+(start+.5-a[0])*slope;
          for(let x=start;x<end;x++,z+=slope){const pixel=y*width+x;if(z>=depth[pixel]){depth[pixel]=z;rgb[pixel]=tint;}}
        }
      }
    }
  }
  ctx.putImageData(pixels,0,0);
};
