/* Same polygon triangulation as canonical BIM mesh exports. */
export function triangulateFace(vertices) {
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
export function partGeometry(part){const positions=[],uvs=[],normals=[];for(const face of part.f)for(const tri of triangulateFace(face.map(i=>part.v[i]))){const [a,b,c]=tri;const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const axis=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs)));if(!normal.some(n=>Math.abs(n)>1e-12))continue;for(const vertex of tri){const [x,y,z]=vertex;positions.push(x/1000,z/1000,-y/1000);const k=face.find(i=>part.v[i]===vertex);const p=[x,y,z];uvs.push(...(part.uv?.[k]||[p[(axis+1)%3]/1000,p[(axis+2)%3]/1000]));if(part.normals?.[k]){const [nx,ny,nz]=part.normals[k];normals.push(nx,nz,-ny);}}}if(!positions.length)throw Error('Component has no nondegenerate faces: '+part.name);return {positions,uvs,normals};}
export function sourceBounds(parts){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const p of parts)for(const v of p.v)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i]);}return {min,max,dimensions:max.map((v,i)=>v-min[i])};}
export function objMtl(snapshot,assignments,normalize){let offset=0;const obj=['# BIM Specialist Material Studio, millimetres, Z-up','mtllib '+safe(snapshot.id)+'.mtl'],mtl=['# Basic material properties only; use GLB for PBR textures'];for(const p of snapshot.parts){const slot=safe(p.id),m=normalize(assignments[p.id]);obj.push('o '+safe(p.name),'usemtl '+slot,...p.v.map(v=>'v '+v.join(' ')),...p.f.map(f=>'f '+f.map(i=>i+1+offset).join(' ')));offset+=p.v.length;const rgb=[1,3,5].map(i=>parseInt(m.color.slice(i,i+2),16)/255);mtl.push('newmtl '+slot,'# '+safe(m.name),'Kd '+rgb.join(' '),'Ks '+[.3,.3,.3].join(' '),'Ns '+Math.round(Math.min(1000,2/(m.roughness**4)-2)),'d '+m.opacity,'Pm '+m.metalness,'Pr '+m.roughness,'illum 2','');}return {obj:obj.join('\n'),mtl:mtl.join('\n')};}
export function safe(x){return String(x||'family').replace(/[^a-z0-9_.-]/gi,'_').slice(0,120)||'family';}
