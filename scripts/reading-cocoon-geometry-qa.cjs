const fs=require('node:fs');
function getGeometry(html){const j=html.match(/<script>([\s\S]*?)<\/script>/)[1],i=j.indexOf('})({');return new Function('return ((d,g)=>({d,g}))'+j.slice(i+2))()}
function check(p,parts){
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],names=new Set();
 for(let o of parts){if(names.has(o.name))throw Error("duplicate "+o.name);names.add(o.name);let edges=new Map(),vol=0;
 for(let v of o.v){if(v.length!==3||v.some(x=>!Number.isFinite(x)))throw Error("bad vertex");for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}}
 for(let f of o.f){for(let j=0;j<f.length;j++){let a=f[j],b=f[(j+1)%f.length],key=[Math.min(a,b),Math.max(a,b)].join(","),e=edges.get(key)||[0,0];if(!o.v[a]||a===b)throw Error("bad edge");e[0]++;e[1]+=a<b?1:-1;edges.set(key,e)}for(let j=1;j<f.length-1;j++){let [a,b,c]=[o.v[f[0]],o.v[f[j]],o.v[f[j+1]]];vol+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6}}
 if([...edges.values()].some(e=>e[0]!==2||e[1]!==0)||!(vol>0))throw Error("Invalid solid "+o.name+" "+vol)}
 for(let [i,v] of [p.diam,p.depth,p.height].entries())if(Math.abs(hi[i]-lo[i]-v)>1e-6)throw Error("Dimension "+i);
 if(Math.abs(lo[2])>1e-6)throw Error("Floor datum");
 if(parts.filter(o=>o.name.startsWith("Timber_rib_")).length!==p.count)throw Error("Rib count");
 for(let k of ["Shell","Rear_timber_panel","Acoustic_felt_panel","Integrated_light","Seat_cushion","Back_cushion","Storage_shelf_0","Power_plate"])if(!names.has(k))throw Error("Missing "+k);
 const boxes=parts.filter(o=>o.v.length===8&&[0,1,2].every(k=>new Set(o.v.map(v=>v[k])).size===2)).map(o=>({name:o.name,b:[0,1,2].map(k=>[Math.min(...o.v.map(v=>v[k])),Math.max(...o.v.map(v=>v[k]))])}));
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)if(boxes[i].b.every((a,k)=>Math.min(a[1],boxes[j].b[k][1])-Math.max(a[0],boxes[j].b[k][0])>1e-7))throw Error("Box overlap "+boxes[i].name+" "+boxes[j].name);
 return {parts:parts.length,dimensions:hi.map((v,i)=>v-lo[i])};
}
function testAll(d,g){const defaults=Object.fromEntries(d.controls.map(x=>[x[0],x[4]])),cases=[defaults];for(let c of d.controls)for(let i of [2,3])cases.push({...defaults,[c[0]]:c[i]});for(let scale of [.8,1.2])cases.push(Object.fromEntries(d.controls.map(c=>[c[0],Math.round(Math.max(c[2],Math.min(c[3],c[4]*scale)))])));for(let mask=0;mask<256;mask++)cases.push(Object.fromEntries(d.controls.map((c,i)=>[c[0],c[2+((mask>>i)&1)]])));let sum=0;for(let p of cases)sum+=check(p,g(d.id,p,"Floor")).parts;return {cases:cases.length,solidChecks:sum,default:check(defaults,g(d.id,defaults,"Floor"))}}
const {d,g}=getGeometry(fs.readFileSync('families/reading-cocoon/index.html','utf8'));console.log('PASS Reading Cocoon '+JSON.stringify(testAll(d,g)));
