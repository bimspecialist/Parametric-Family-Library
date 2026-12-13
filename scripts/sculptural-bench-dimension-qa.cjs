const fs=require('node:fs'),assert=require('node:assert/strict');
const h=fs.readFileSync('families/sculptural-landmark-bench/index.html','utf8'),source=fs.readFileSync('assets/reference-furniture.js','utf8');
const start=h.indexOf('function geometry(id,p,mount)'),end=h.indexOf('});</script>',start);
assert(start>=0&&end>start,'geometry kit missing');
const build=new Function('id','p','mount',source+'\nreturn ('+h.slice(start,end+1)+')(id,p,mount);');
const defaults={width:2600,depth:1000,seat:450,height:1200,count:5},cases=[defaults];
for(const width of [1600,4000])for(const depth of [650,1600])for(const seat of [400,520])for(const height of [700,1800])for(const count of [3,9])cases.push({width,depth,seat,height,count});
let checks=0;
for(const p of cases){const parts=build('sculptural-landmark-bench',p,'Floor'),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
for(const o of parts){const edges=new Map();for(const v of o.v){assert(v.every(Number.isFinite));for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}}for(const f of o.f)for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],key=[Math.min(a,b),Math.max(a,b)].join('/'),q=edges.get(key)||[0,0];q[0]++;q[1]+=a<b?1:-1;edges.set(key,q)}assert([...edges.values()].every(q=>q[0]===2&&q[1]===0),o.name);checks++;}
assert(Math.abs(lo[2])<1e-6,'floor datum');for(const [i,n] of [p.width,p.depth,p.height].entries())assert(Math.abs(hi[i]-lo[i]-n)<1e-6,'Envelope axis '+i);}
console.log('PASS '+cases.length+' bench dimension cases and '+checks+' closed-edge checks; visual, clash and Revit approval not established');
