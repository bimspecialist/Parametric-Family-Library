const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const catalog=JSON.parse(fs.readFileSync('families.json','utf8')),newFamilies=catalog.slice(130,200);
assert.equal(newFamilies.length,70);
const finishes={
oak:{name:'Natural oak / خشب بلوط',color:'#b89060',ks:.13,ns:24,kind:'wood'},
walnut:{name:'Walnut / خشب جوز',color:'#765039',ks:.15,ns:28,kind:'wood'},
fabric:{name:'Woven upholstery / قماش منسوج',color:'#6b8176',ks:.04,ns:8,kind:'fabric'},
felt:{name:'Acoustic felt finish / تشطيب لباد',color:'#78818a',ks:.03,ns:5,kind:'fabric'},
steel:{name:'Powder-coated steel / فولاذ مطلي',color:'#454c54',ks:.32,ns:62,kind:'metal'},
aluminium:{name:'Brushed aluminium / ألمنيوم',color:'#b6bec5',ks:.55,ns:96,kind:'metal'},
laminate:{name:'Matte laminate / لامينيت مطفي',color:'#e0ded6',ks:.16,ns:30,kind:'solid'},
plastic:{name:'Moulded polymer / بوليمر',color:'#366779',ks:.24,ns:50,kind:'solid'},
glass:{name:'Tinted glass appearance / مظهر زجاج ملون',color:'#a5d2d6',ks:.65,ns:120,kind:'glass'},
rubber:{name:'Rubber / مطاط',color:'#292d30',ks:.03,ns:7,kind:'solid'},
};
const roleDefaults=i=>i===66?['laminate','steel','walnut']:i===67?['felt','steel','oak']:i===68?['laminate','steel','walnut']:i===69?['oak','steel','oak']:i<30?['fabric','steel','felt']:i<50?['oak','steel','laminate']:i<60?['oak','steel','fabric']:['fabric','steel','walnut'];
const materialCode=String.raw`
const finishLibrary=__FINISHES__,defaultFinishes=__DEFAULTS__,slots=['main','support','accent'];
const labels=['Primary','Structure','Accent'];const finishState={};
for(let i=0;i<slots.length;i++){const k=slots[i],input=$(k),label=document.createElement('label'),select=document.createElement('select');select.id=k+'Finish';label.textContent=labels[i]+' material / الخامة';for(const [key,f] of Object.entries(finishLibrary))select.add(new Option(f.name,key));select.value=defaultFinishes[i];finishState[k]=select.value;input.value=finishLibrary[select.value].color;label.append(select);input.closest('label').before(label);select.onchange=()=>{finishState[k]=select.value;input.value=finishLibrary[select.value].color;render()}}
function saveFinishes(){return {...finishState}}
function loadFinishes(q){for(const k of slots)if(finishLibrary[q?.[k]]){finishState[k]=q[k];$(k+'Finish').value=q[k]}}
function faceMaterial(f){let k=slots.includes(f.mat)?f.mat:'main',m=finishLibrary[finishState[k]],rgb=[1,3,5].map(i=>parseInt($(k).value.slice(i,i+2),16)),a=f.v[0],b=f.v[1],c=f.v[2],u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,light=Math.abs((n[0]*-.42+n[1]*-.56+n[2]*.71)/l),shade=.64+.36*light;
ctx.fillStyle='rgb('+rgb.map(x=>Math.round(x*shade)).join(',')+')';ctx.fill();
if(m.kind==='wood'||m.kind==='fabric'||m.kind==='metal'){ctx.save();ctx.clip();let minX=Math.min(...f.v.map(v=>wcoord(v)[0])),maxX=Math.max(...f.v.map(v=>wcoord(v)[0])),minY=Math.min(...f.v.map(v=>wcoord(v)[1])),maxY=Math.max(...f.v.map(v=>wcoord(v)[1]));ctx.lineWidth=.65;ctx.strokeStyle=m.kind==='wood'?'#2f180e20':m.kind==='metal'?'#ffffff1e':'#ffffff19';let step=m.kind==='wood'?7:m.kind==='metal'?4:5;for(let y=Math.floor(minY/step)*step;y<maxY;y+=step){ctx.beginPath();ctx.moveTo(minX,y);ctx.lineTo(maxX,y+(m.kind==='wood'?Math.sin(y*.18)*3:0));ctx.stroke()}ctx.restore()}
}
let wcoord=()=>[0,0];
function enhancedMTL(){return slots.map(k=>{let f=finishLibrary[finishState[k]],rgb=[1,3,5].map(i=>(parseInt($(k).value.slice(i,i+2),16)/255).toFixed(5));return ['# Finish: '+f.name,'newmtl '+k,'Ka '+rgb.map(x=>(Number(x)*.2).toFixed(4)).join(' '),'Kd '+rgb.join(' '),'Ks '+[f.ks,f.ks,f.ks].join(' '),'Ns '+f.ns,'d 1','illum 2'].join('\n')}).join('\n\n')}
`;
function replaceRequired(s,a,b,id){assert(s.includes(a),id+' missing patch: '+a.slice(0,90));return s.replace(a,b)}
function optional(s,a,b){return s.includes(a)?s.replaceAll(a,b):s}
function patchGeometry(s,id){
 // Repair mistaken ball radius/material argument order in duplicated furniture builders.
 // Existing ball(name,x,y,z,r,mat,rz) calls already supply the correct arguments.
 // Distinct island modules sized to both radial and neighbour clearances.
 s=optional(s,'let r=w*.34;for(let i=0;i<n;i++){let a=2*P*i/n,x=r*.56*Math.cos(a),y=r*.56*Math.sin(a);ellipse("Island_"+i,x,y,s-90,r*.38,r*.30,90,i%2?"accent":"main");ellipse("Base_"+i,x,y,0,r*.27,r*.21,s-90,"support")}ellipse("Center",0,0,s-80,r*.22,r*.22,80,"accent")','let r=Math.min(w,d)*.48,orbit=r*.72,rr=Math.min(orbit*Math.sin(P/n)*.88,r*.30);for(let i=0;i<n;i++){let a=2*P*i/n,x=orbit*Math.cos(a),y=orbit*Math.sin(a);ellipse("Island_"+i,x,y,s-90,rr,rr,90,i%2?"accent":"main");ellipse("Base_"+i,x,y,0,rr*.8,rr*.8,s-90,"support")}ellipse("Center",0,0,s-80,r*.18,r*.18,80,"accent");ellipse("Center_base",0,0,0,r*.15,r*.15,s-80,"support")');
 s=optional(s,'[w*.42,0,s],[w*.42,0,s+230]','[w*.42,-d*.20,s],[w*.42,-d*.20,s+230]');
 s=optional(s,'let j=k-20,W=w*.69,D=d*.56;pad("Seat",0,-d*.08,W,D,s-75,75);legs("Leg",0,-d*.08,W,D,s-75);back("Back",0,d*.17,W,s,Math.min(h-s,420),j===4?d*.13:0);','let j=k-20,curved=j===0||j===5,W=w*(curved?.48:.69),D=d*(curved?.36:j===4?.45:.56),Y=j===4?d*.05:-d*.08;pad("Seat",0,Y,W,D,s-75,75);legs("Leg",0,Y,W,D,s-75);back("Back",0,Y+D*.43,W,s,Math.min(h-s,420),j===4?d*.10:0);');
 s=optional(s,'let a=.45+P*1.63*i/12,b=.45+P*1.63*(i+1)/12','let a=-P/2+P*.29+P*1.42*i/12,b=-P/2+P*.29+P*1.42*(i+1)/12');
 s=optional(s,'pad("Daybed_extension",0,-d*.34,W,d*.29,s-75,75)','pad("Daybed_extension",0,-d*.32,W,d*.28,s-75,75);legs("Extension_leg",0,-d*.32,W,d*.28,s-75)');
 s=optional(s,'box("Rear",-w/2,d/2-t,0,w,t,h,"accent");for(let a of [-1,1])box("Side_"+a,a*(w/2-t/2)-t/2,-d/2,0,t,d*(j===3?.66:1),h*(j===3?.8:1),"accent");','let roof=j===1||j===6,H=roof?h-t:h;box("Rear",-w/2,d/2-t,0,w,t,H,"accent");for(let a of [-1,1])box("Side_"+a,a*(w/2-t/2)-t/2,-d/2,0,t,Math.min(d-t,d*(j===3?.66:1)),H*(j===3?.8:1),"accent");');
 s=optional(s,'box("Hood",-w/2,-d*.35,h-t,w,d*.85,t,"support")','box("Hood",-w/2,-d/2,h-t,w,d,t,"support")');
 s=optional(s,'box("Side_"+a,a*w/2-t/2,-D/2,50,t,D,H-50,"support")','box("Side_"+a,a*(w-t)/2-t/2,-D/2,50,t,D,H-50,"support")');
 s=optional(s,'box("Back",-w/2,D/2-15,50,w,15,H-50,"accent")','box("Back",-w/2+t,D/2,50,w-2*t,15,H-50,"accent")');
 s=optional(s,'box("Divider_"+i,-w/2+i*w/n-t/2,-d/2,0,t,d,z-t,"support")','box("Divider_"+i,Math.max(-w/2,Math.min(w/2-t,-w/2+i*w/n-t/2)),-d/2,t,t,d-t,z-2*t,"support")');
 s=optional(s,'function seat(name,x,y,W,D,z,back=0){','function seat(name,x,y,W,D,z,back=0,dir=1){');
 s=optional(s,'if(back)box(name+"_back",x-W/2,y+D*.4,z,W,45,back,"accent")','if(back)box(name+"_back",x-W/2,y+dir*D*.4-22.5,z,W,45,back,"accent")');
 s=optional(s,'seat("Booth_"+a,0,a*d*.36,w*.86,d*.27,450,j===4?h-450:420)','seat("Booth_"+a,0,a*d*.36,w*.86,d*.27,450,j===4?h-450:420,a)');
 // Correct the signature-furniture seating direction and floor-plan arrangement.
 s=optional(s,'function seat(name,x,y,W,D,H=0){','function seat(name,x,y,W,D,H=0,dir=1){');
 s=optional(s,'if(H)box(name+"_back",x-W/2,y+D*.4,s,W,55,H,"accent")','if(H)box(name+"_back",x-W/2,y+dir*D*.4-27.5,s,W,55,H,"accent")');
 s=optional(s,'seat("Media_chair",-w*.22,0,w*.40,d*.58,Math.min(h-s,500));table("Control_desk",w*.24,0,w*.37,d*.65,750);box("Monitor",w*.055,d*.26,900,w*.37,35,Math.max(220,Math.min(450,h-900)),"accent");beam("Monitor_support",[w*.24,d*.27,750],[w*.24,d*.27,900],25);if(k===7){box("Game_console",w*.08,-d*.24,750,w*.29,d*.3,45,"support");for(let a of [-1,1])beam("Armrest_"+a,[-w*.22+a*w*.21,-d*.18,s+140],[-w*.22+a*w*.21,d*.18,s+140],22,"accent")}', 'let D=Math.max(d,1400),W=Math.min(w*.48,850);seat("Media_chair",0,-D*.27,W,D*.34,Math.min(h-s,500),-1);table("Control_desk",0,D*.24,Math.min(w*.80,1800),D*.32,750);box("Monitor",-W*.40,D*.31,900,W*.8,35,Math.max(220,Math.min(450,h-900)),"accent");beam("Monitor_support",[0,D*.32,750],[0,D*.32,900],25);if(k===7){box("Game_console",W*.47,D*.12,750,Math.min(w*.18,250),D*.16,45,"support");for(let a of [-1,1]){beam("Armrest_"+a,[a*W*.47,-D*.39,s+140],[a*W*.47,-D*.16,s+140],22,"accent");beam("Armrest_post_"+a,[a*W*.47,-D*.26,s],[a*W*.47,-D*.26,s+140],16)}}');
 s=optional(s,'for(let a of [-1,1])seat("Interview_chair_"+a,a*w*.28,0,w*.35,d*.65,Math.min(h-s,450));table("Interview_table",0,-d*.22,w*.20,d*.50,650);for(let a of [-1,1]){beam("Microphone_arm_"+a,[a*w*.06,-d*.22,650],[a*w*.20,0,1000],10);ball("Microphone_"+a,a*w*.20,0,1000,25,"accent")}','let W=Math.min(w*.24,700),D=Math.min(d*.6,700),gap=Math.max(100,w*.04),TW=Math.min(w*.18,450),X=TW/2+gap+D/2;for(let a of [-1,1]){let before=g.out.length;seat("Interview_chair_"+a,0,0,W,D,Math.min(h-s,450));for(let o of g.out.slice(before))o.v=o.v.map(([x,y,z])=>[a*X+a*y,-a*x,z])}table("Interview_table",0,0,TW,Math.min(d*.45,550),650);for(let a of [-1,1]){beam("Microphone_arm_"+a,[a*TW*.28,0,650],[a*(TW/2+gap*.6),0,1000],10);ball("Microphone_"+a,a*(TW/2+gap*.6),0,1000,25,"accent")}');
 s=optional(s,'[X,d*.25-y*Math.sin(a),s+y*Math.cos(a)+z]','[X,d*.3-8-y*Math.cos(a)+z*Math.sin(a),s+y*Math.sin(a)+z*Math.cos(a)]');
 s=optional(s,'[x-q*.43,d*.25,s],[x+q*.43,d*.25,s]','[x-q*.43,d*.3-8,s],[x+q*.43,d*.3-8,s]');
 s=optional(s,'beam("Display_arm",[0,0,s],[r*Math.cos(a),r*Math.sin(a),s+220],20);box("Display_panel",r*Math.cos(a)-r*.4,r*Math.sin(a)-15,s+220,r*.8,30,300,"accent")','let R=r+90,X=R*Math.cos(a),Y=R*Math.sin(a);beam("Display_arm",[r*.82*Math.cos(a),r*.82*Math.sin(a),55],[X,Y,s+220],20);box("Display_panel",X-r*.4,Y-15,s+220,r*.8,30,300,"accent")');
 // Apply minimum depth to paired media/desk geometry rather than silently expanding it.
 if(id==='gaming-lounge-station'||id==='interactive-media-chair')s=optional(s,'["depth","Overall depth",650,1600,1000]','["depth","Overall depth",1400,2000,1600]');
 return s;
}
function patchApp(s,f,i){let id=f.id;
 s=replaceRequired(s,"$(\"png\").onclick=()=>{let a=document.createElement(\"a\");a.download=d.id+\".png\";a.href=canvas.toDataURL();a.click()};","$(\"png\").onclick=()=>{canvas.toBlob(blob=>{if(!blob){alert(\"PNG export failed\");return}dl(d.id+\".png\",blob,\"image/png\")},\"image/png\")};",id);
 s=replaceRequired(s,'function draw(){',materialCode.replace('__FINISHES__',JSON.stringify(finishes)).replace('__DEFAULTS__',JSON.stringify(roleDefaults(i)))+'\nfunction draw(){',id);
 s=replaceRequired(s,'ctx.fillStyle="#eff4f8";ctx.fillRect(0,0,w,h);','let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#f8fafb");bg.addColorStop(1,"#dfe6eb");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);',id);
 s=replaceRequired(s,'let s=.85*Math.min(w/Math.max(1,xmax-xmin),h/Math.max(1,ymax-ymin));','let s=.80*Math.min(w/Math.max(1,xmax-xmin),h/Math.max(1,ymax-ymin));wcoord=q=>[w/2+(q[0]-(xmin+xmax)/2)*s,h/2+(q[1]-(ymin+ymax)/2)*s];',id);
 s=replaceRequired(s,id==='sculptural-landmark-bench'?'ctx.fillStyle=$(f.mat).value;ctx.fill();ctx.strokeStyle="#17283b12";ctx.lineWidth=.4;ctx.stroke()':'ctx.fillStyle=$(f.mat).value;ctx.fill();ctx.strokeStyle="#17283b50";ctx.lineWidth=1;ctx.stroke()',
  id==='sculptural-landmark-bench'?'faceMaterial(f);ctx.strokeStyle="#17283b12";ctx.lineWidth=.4;ctx.stroke()':'faceMaterial(f);ctx.strokeStyle="#17283b24";ctx.lineWidth=.65;ctx.stroke()',id);
 s=replaceRequired(s,'$("mtl").onclick=()=>dl(d.id+".mtl",mtl());','$("mtl").onclick=()=>dl(d.id+".mtl",enhancedMTL());',id);
 s=replaceRequired(s,'colors:Object.fromEntries(["main","support","accent"].map(k=>[k,$(k).value]))','finishes:saveFinishes(),colors:Object.fromEntries(["main","support","accent"].map(k=>[k,$(k).value]))',id);
 s=replaceRequired(s,'if(d.mounts.includes(q.mount))$("mount").value=q.mount;','if(d.mounts.includes(q.mount))$("mount").value=q.mount;loadFinishes(q.finishes);',id);
 s=replaceRequired(s,'usemtl "+o.mat','usemtl "+(slots.includes(o.mat)?o.mat:"main")',id);
 s=replaceRequired(s,'<h3>Revit workflow</h3>','<p><small>Material presets control the preview finish, color and MTL shading values. Preview grain is illustrative; no UV texture map or native Revit material asset is included.</small></p><h3>Revit workflow</h3>',id);
 return s;
}
function checkGeometry(html,f){let j=html.split('<script>')[1].split('</script>')[0];new vm.Script(j);let start=j.indexOf('})({');assert(start>=0,f.id);let x=vm.runInNewContext('((d,g)=>({d,g}))'+j.slice(start+2));let d=x.d,defaults=Object.fromEntries(d.controls.map(c=>[c[0],c[4]])),cases=[defaults,...[2,3].map(i=>Object.fromEntries(d.controls.map(c=>[c[0],c[i]]))),...d.controls.flatMap(c=>[2,3].map(i=>({...defaults,[c[0]]:c[i]})))];for(let p of cases){let m=x.g(d.id,p,'Floor');assert(m.length,f.id+' empty');for(let o of m){assert(o.v.every(v=>v.length===3&&v.every(Number.isFinite)),f.id+' invalid vertex '+o.name);assert(['main','support','accent'].includes(o.mat),f.id+' invalid material '+o.name);let ed=new Map();for(let face of o.f){assert(face.length>=3&&face.every(k=>Number.isInteger(k)&&k>=0&&k<o.v.length));for(let i=0;i<face.length;i++){let a=face[i],b=face[(i+1)%face.length],k=[Math.min(a,b),Math.max(a,b)].join(',');ed.set(k,(ed.get(k)||0)+1)}}assert([...ed.values()].every(n=>n===2),f.id+' open mesh '+o.name)}}return cases.length}
let total=0;for(let [i,f] of newFamilies.entries()){let html=fs.readFileSync(f.url,'utf8');if(html.includes('const finishLibrary=')){console.log('Already upgraded',f.id);continue}html=patchApp(patchGeometry(html,f.id),f,i);total+=checkGeometry(html,f);fs.writeFileSync(f.url,html);console.log('PASS upgraded',f.id)}console.log('PASS '+newFamilies.length+' furniture material upgrades and '+total+' geometry cases');
