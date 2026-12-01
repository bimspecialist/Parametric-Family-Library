const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const catalog=JSON.parse(fs.readFileSync('families.json','utf8')),newFamilies=catalog.slice(130,200);
assert.equal(newFamilies.length,70);
const finishes={
oak:{name:'Natural oak / خشب بلوط',color:'#b89060',ks:.13,ns:24,kind:'wood'},
walnut:{name:'Walnut / خشب جوز',color:'#765039',ks:.15,ns:28,kind:'wood'},
fabric:{name:'Woven upholstery / قماش منسوج',color:'#6b8176',ks:.04,ns:8,kind:'fabric'},
sand:{name:'Sand upholstery / قماش رملي',color:'#baa996',ks:.04,ns:8,kind:'fabric'},
charcoal:{name:'Charcoal upholstery / قماش فحمي',color:'#555454',ks:.04,ns:8,kind:'fabric'},
felt:{name:'Acoustic felt finish / تشطيب لباد',color:'#78818a',ks:.03,ns:5,kind:'fabric'},
steel:{name:'Powder-coated steel / فولاذ مطلي',color:'#454c54',ks:.32,ns:62,kind:'metal'},
aluminium:{name:'Brushed aluminium / ألمنيوم',color:'#b6bec5',ks:.55,ns:96,kind:'metal'},
laminate:{name:'Matte laminate / لامينيت مطفي',color:'#e0ded6',ks:.16,ns:30,kind:'solid'},
plastic:{name:'Moulded polymer / بوليمر',color:'#366779',ks:.24,ns:50,kind:'solid'},
glass:{name:'Tinted glass appearance / مظهر زجاج ملون',color:'#a5d2d6',ks:.65,ns:120,kind:'glass'},
rubber:{name:'Rubber / مطاط',color:'#292d30',ks:.03,ns:7,kind:'solid'},
};
function roleDefaults(i){
 if(i===18)return ['sand','steel','fabric'];
 if([48,49,52,57].includes(i))return ['sand','steel','oak'];
 const primary=i<7?'charcoal':i<30?'sand':i===54?'sand':i<60?'oak':
   [60,61,69].includes(i)?'oak':i===67?'charcoal':'sand';
 return [primary,'steel',(i===50?'laminate':'oak')];
}
const materialCode=String.raw`
const finishLibrary=__FINISHES__,defaultFinishes=__DEFAULTS__,slots=['main','support','accent'];
const labels=['Primary','Structure','Accent'];const finishState={};
for(let i=0;i<slots.length;i++){const k=slots[i],input=$(k),label=document.createElement('label'),select=document.createElement('select');select.id=k+'Finish';label.textContent=labels[i]+' material / الخامة';for(const [key,f] of Object.entries(finishLibrary))select.add(new Option(f.name,key));select.value=defaultFinishes[i];finishState[k]=select.value;input.value=finishLibrary[select.value].color;label.append(select);input.closest('label').before(label);select.onchange=()=>{finishState[k]=select.value;input.value=finishLibrary[select.value].color;render()}}
function saveFinishes(){return {...finishState}}
function loadFinishes(q){for(const k of slots)if(finishLibrary[q?.[k]]){finishState[k]=q[k];$(k+'Finish').value=q[k]}}
function enhancedMTL(){return buildReferenceFurniture.detailMTL()+slots.map(k=>{let f=finishLibrary[finishState[k]],rgb=[1,3,5].map(i=>(parseInt($(k).value.slice(i,i+2),16)/255).toFixed(5));return ['# Finish: '+f.name,'newmtl '+k,'Ka '+rgb.map(x=>(Number(x)*.2).toFixed(4)).join(' '),'Kd '+rgb.join(' '),'Ks '+[f.ks,f.ks,f.ks].join(' '),'Ns '+f.ns,'d 1','illum 2'].join('\n')}).join('\n\n')}
`;
function replaceRequired(s,a,b,id){assert(s.includes(a),id+' missing patch: '+a.slice(0,90));return s.replace(a,b)}
function patchApp(s,f,i){let id=f.id;
 s=replaceRequired(s,"$(\"png\").onclick=()=>{let a=document.createElement(\"a\");a.download=d.id+\".png\";a.href=canvas.toDataURL();a.click()};","$(\"png\").onclick=()=>{canvas.toBlob(blob=>{if(!blob){alert(\"PNG export failed\");return}dl(d.id+\".png\",blob,\"image/png\")},\"image/png\")};",id);
 s=replaceRequired(s,'function draw(){',materialCode.replace('__FINISHES__',JSON.stringify(finishes)).replace('__DEFAULTS__',JSON.stringify(roleDefaults(i)))+'\nfunction draw(){',id);
 s=replaceRequired(s,'$("mtl").onclick=()=>dl(d.id+".mtl",mtl());','$("mtl").onclick=()=>dl(d.id+".mtl",enhancedMTL());',id);
 s=replaceRequired(s,'colors:Object.fromEntries(["main","support","accent"].map(k=>[k,$(k).value]))','finishes:saveFinishes(),colors:Object.fromEntries(["main","support","accent"].map(k=>[k,$(k).value]))',id);
 s=replaceRequired(s,'if(d.mounts.includes(q.mount))$("mount").value=q.mount;','if(d.mounts.includes(q.mount))$("mount").value=q.mount;loadFinishes(q.finishes);',id);
 s=replaceRequired(s,'<h3>Revit workflow</h3>','<p><small>Material presets control the preview finish, color and MTL shading values. Preview grain is illustrative; no UV texture map or native Revit material asset is included.</small></p><h3>Revit workflow</h3>',id);
 return s;
}
function checkGeometry(html,f){let j=html.split('<script>')[1].split('</script>')[0];new vm.Script(j);let start=j.indexOf('})({');assert(start>=0,f.id);let x=vm.runInNewContext('((d,g)=>({d,g}))'+j.slice(start+2),{buildReferenceFurniture:require('../assets/reference-furniture.js')});let d=x.d,defaults=Object.fromEntries(d.controls.map(c=>[c[0],c[4]])),cases=[defaults,...[2,3].map(i=>Object.fromEntries(d.controls.map(c=>[c[0],c[i]]))),...d.controls.flatMap(c=>[2,3].map(i=>({...defaults,[c[0]]:c[i]})))];for(let p of cases){let m=x.g(d.id,p,'Floor');assert(m.length,f.id+' empty');for(let o of m){assert(o.v.every(v=>v.length===3&&v.every(Number.isFinite)),f.id+' invalid vertex '+o.name);assert((['main','support','accent'].includes(o.mat)||Object.hasOwn(require('../assets/reference-furniture.js').detailColors,o.mat)),f.id+' invalid material '+o.name);let ed=new Map();for(let face of o.f){assert(face.length>=3&&face.every(k=>Number.isInteger(k)&&k>=0&&k<o.v.length));for(let i=0;i<face.length;i++){let a=face[i],b=face[(i+1)%face.length],k=[Math.min(a,b),Math.max(a,b)].join(',');ed.set(k,(ed.get(k)||0)+1)}}assert([...ed.values()].every(n=>n===2),f.id+' open mesh '+o.name)}}return cases.length}
let total=0;for(let [i,f] of newFamilies.entries()){let html=fs.readFileSync(f.url,'utf8');if(html.includes('const finishLibrary=')){console.log('Already upgraded',f.id);continue}html=patchApp(html,f,i);total+=checkGeometry(html,f);fs.writeFileSync(f.url,html);console.log('PASS upgraded',f.id)}console.log('PASS '+newFamilies.length+' furniture material upgrades and '+total+' geometry cases');
