import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),on=(id,fn)=>$(id).onclick=fn
const types={
 sofa:['أريكة',2.6,1,.84,'#c57845',2],chair:['كرسي',.58,.6,.85,'#50746a',2],table:['طاولة',2,.96,.76,'#b98253',2],bed:['سرير',1.95,2.2,.96,'#557674',2],rug:['سجادة',3.6,2.55,.022,'#e4d3b9',2],shelf:['مكتبة',1.8,.37,2,'#ad7952',2],wall:['جدار',3,.18,2.9,'#faf4e6',1],floor:['أرضية',4,4,.12,'#e4c9a4',1],glass:['واجهة زجاجية',3,.12,2.7,'#98cbd9',1],island:['جزيرة مطبخ',2.5,1,.94,'#b89d7c',2],pot:['نبتة',.86,.86,1.5,'#407452',3],pool:['مسبح',3,6,.14,'#4cbfd7',3],deck:['برجولة',3,3,2.7,'#bf8851',3],sunbed:['كرسي استرخاء',.77,2,.65,'#f6e9cd',3],tree:['شجرة',2,2,3.5,'#588157',3],land:['مسطح أخضر',12,10,.1,'#8aab65',3]}
const names=['ألواح خشب','باركيه','رخام أبيض','رخام أسود','خرسانة','نسيج','جلد','عشب','فسيفساء','رصف','طوب','خشب داكن']
const pane=$('scene'),r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),canvas=r.domElement
pane.append(canvas);r.setPixelRatio(Math.min(devicePixelRatio,1.7));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),world=new T.Group(),cam=new T.OrthographicCamera(-10,10,10,-10,.05,500),ctrl=new OrbitControls(cam,canvas)
ctrl.maxPolarAngle=Math.PI*.485;ctrl.minZoom=.12;ctrl.maxZoom=14
const sky=new T.HemisphereLight(0xfffaff,0xe2c8af,1.78),sun=new T.DirectionalLight(0xfff4db,2.25)
sun.position.set(-8,18,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17});sun.shadow.normalBias=.018
const border=new T.Box3Helper(new T.Box3(),0x18dafa)
const grid=new T.GridHelper(100,100,0x90bec9,0x596c7a)
grid.position.y=-.42;grid.visible=false
scene.add(sky,sun,world,border,grid)
let queued=false
function paint(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;r.render(scene,cam)})}}
ctrl.addEventListener('change',paint)
const textures=Object.values(finishes).map(src=>{let t=new T.TextureLoader().load(src,paint);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})
let list=[],selected=-1,plan=false,drawing=false,anchor=null,history=[],future=[],dark=false
const floor=t=>['land','floor','rug','pool'].includes(t)
function item(t,x=0,z=0,a=0,y=0,m=-1,w=types[t][1],d=types[t][2],h=types[t][3]){return {t,x,z,w,d,h,a,y,m,c:types[t][4]}}
function villa(){
 list=[]
 const add=(...v)=>list.push(item(...v))
 add('land',0,0,0,-.38,7,19,14,.1);add('floor',0,0,0,-.28,9,16.8,11.8,.12)
 add('floor',-2,0,0,-.16,0,12,9,.16)
 add('pool',6.35,.4,0,-.16,8,3.05,7,.16)
 add('wall',-2,-4.5,0,0,-1,12.2);add('wall',-8,0,90,0,-1,9)
 add('wall',-3,-2.55,90,0,-1,3.72);add('wall',-5.5,.5,0,0,-1,4.82)
add('glass',4,-2.25,90,0,-1,4.5)
 add('glass',-6,4.5,0,0,-1,4.15)
 add('rug',-5.55,-1.7,0,0,-1,3.75,3.5);add('bed',-5.55,-3,0,.022)
 add('pot',-7.35,-3.8);add('shelf',-3.34,-2,90)
 add('rug',-5.4,2.45);add('sofa',-5.5,1.25,0,.022);add('table',-5.5,2.6,0,.022,2,1.48,.72,.42)
 add('chair',-7.17,2.55,90,.022);add('pot',-3.54,3.85)
 add('island',.5,-3.82,0,0,11,5.6,.94);add('island',.48,-1.7,0,0,0,3.4)
 add('table',.65,1.6,0,0,0,2.6,1.1)
 for(let x of [-.18,.65,1.48]){add('chair',x,.68);add('chair',x,2.52,180)}
 add('pot',3.36,-.62);add('shelf',-2.72,-2.3,90)
 add('deck',6.26,-4.68,0,-.16,0,3.25,2.35);add('sofa',6.28,-4.82,0,-.16)
 for(let x of [4.7,6.1,7.5])add('sunbed',x,4.91,0,-.16,-1,.8,1.86)
 for(let x of [-8.5,-4,1.4,8.56])add('tree',x,-5.96,0,-.28)
 add('tree',-8.53,5.7,0,-.28);add('tree',8.72,2,0,-.28)
 selected=list.findIndex(o=>o.t==='sofa')
}
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,16,12),cyl=new T.CylinderGeometry(.45,.5,1,24),soft=new RoundedBoxGeometry(1,1,1,3,.13)
function model(o,thumb=false){
 const g=new T.Group(),{t,w,d,h,m,c}=o,wood='#966341',ink='#29343a',ivory='#fff1d8'
 const mat=new T.MeshStandardMaterial({color:m<0?c:0xffffff,roughness:.76})
 if(m>=0){mat.map=textures[m].clone();mat.map.repeat.set(Math.max(1,w/3),Math.max(1,(floor(t)?d:h)/3));mat.map.needsUpdate=true}
 function b(x,y,z,W,H,D,color=mat,geo=cube){
 const obj=new T.Mesh(geo,color===mat?mat:new T.MeshStandardMaterial({color}));obj.position.set(x*w,y*h,z*d);obj.scale.set(W*w,H*h,D*d);obj.castShadow=true;obj.receiveShadow=true;g.add(obj);return obj}
 function legs(y){for(let x of [-.4,.4])for(let z of [-.37,.37])b(x,y/2,z,.055,y,.07,ink)}
 switch(t){
 case 'chair':case 'sofa':{
 const s=t==='sofa';legs(s?.16:.46);b(0,s?.31:.52,0,1,s?.32:.14,1,mat,soft);b(0,.73,-.4,1,.54,.2,mat,soft)
 if(s){for(let side of [-1,1]){b(.45*side,.45,0,.1,.57,1,mat,soft);b(.22*side,.65,-.2,.15,.44,.27,ivory,soft).rotation.z=.18*side}
 for(let i=-1;i<=1;i++)b(i*.262,.49,.08,.255,.14,.72,mat,soft)}break}
 case 'table':legs(.89);b(0,.945,0,1,.11,1,mat,soft);break
 case 'island':b(0,.45,0,.96,.9,.94);b(0,.95,0,1,.1,1,ivory);for(let i=-2;i<=2;i++)b(i*.17,.45,.471,.006,.83,.005,ink);break
 case 'bed':b(0,.2,0,1,.4,1,mat,soft);b(0,.5,-.46,1,1,.08,mat,soft);b(0,.47,.04,.97,.21,.91,ivory,soft);b(0,.57,.19,.99,.12,.63,mat,soft);for(let x of [-.24,.24])b(x,.65,-.28,.42,.2,.22,ivory,soft);break
 case 'sunbed':legs(.28);b(0,.32,0,1,.12,1,wood);b(0,.47,.15,.95,.18,.68,mat,soft);b(0,.72,-.31,.95,.15,.32,mat,soft).rotation.x=.47;break
 case 'shelf':b(0,.5,-.46,1,1,.08);for(let x of [-.48,0,.48])b(x,.5,0,.04,1,1)
 for(let j=0;j<=5;j++){b(0,.012+j*.195,0,1,.024,1);if(j<5)for(let i=0;i<7;i++)b(-.4+i*.065+(j%2)*.45,j*.195+.09,0,.045,.125,.7,[ink,ivory,'#c77749','#789c91'][i%4])}break
 case 'glass':{let a=b(0,.5,0,1,1,.28);a.material.transparent=true;a.material.opacity=.27;a.castShadow=false;for(let x of [-.49,-.25,0,.25,.49])b(x,.5,0,.017,1,1,ink);for(let y of [.01,.99])b(0,y,0,1,.02,1,ink);break}
 case 'deck':for(let x of [-.47,.47])for(let z of [-.47,.47])b(x,.47,z,.05,.94,.06)
 for(let z of [-.47,.47])b(0,.94,z,1,.045,.06)
 for(let i=0;i<13;i++)b(-.48+i*.08,.98,0,.04,.04,1);break
 case 'tree':case 'pot':{
 if(t==='pot')b(0,.155,0,.62,.31,.62,ivory,cyl)
 b(0,.34,0,.085,.68,.085,wood,cyl)
 for(let i=0;i<14;i++){let a=i*2.4,k=i/14;let leaf=b(Math.sin(a)*.23,.52+k*.3,Math.cos(a)*.23,.44,.35,.43,i%3?mat:'#78934d',orb)
 if(t==='pot'){leaf.scale.set(.17*w,.4*h,.12*d);leaf.rotation.set(Math.cos(a)*.7,0,-Math.sin(a)*.7)}}break}
 case 'pool':b(0,.4,0,1,.8,1);{const water=b(0,.92,0,1,.13,1,'#00bfe7');water.material.transparent=true;water.material.opacity=.48;water.material.roughness=.1}break
 default:b(0,.5,0,1,1,1)
 }
 g.rotation.y=o.a*Math.PI/180;g.position.set(o.x,o.y,o.z);return g
}
const pictures={}
function dispose(g){let ms=new Set(g.children.map(v=>v.material));for(let m of ms){m.map?.dispose();m.dispose()}}
function previews(){
 const c=new T.OrthographicCamera(-1,1,1,-1,.01,60);c.position.set(6,5,8);c.lookAt(0,0,0);r.setSize(145,145);border.visible=false
 for(const t of Object.keys(types)){
 const o=item(t),g=model(o,true);g.position.y=-o.h/2;world.add(g);c.zoom=1.36/Math.max(o.w,o.d,o.h);c.updateProjectionMatrix();r.render(scene,c);pictures[t]=canvas.toDataURL();world.remove(g);dispose(g)}
}
function library(){
 $('items').replaceChildren()
 for(let [t,v] of Object.entries(types)){
 if(($('cat').selectedIndex&&$('cat').selectedIndex!==v[5])||!(v[0]+t).includes($('search').value.trim().toLowerCase()))continue
 let btn=document.createElement('button');btn.innerHTML='<img alt="" src="'+pictures[t]+'">'+v[0];btn.onclick=()=>{let o=item(t,round(ctrl.target.x),round(ctrl.target.z));if(floor(t)&&t!=='rug')o.y=-o.h;add(o)};$('items').append(btn)}
}
const round=n=>Math.round(n*20)/20
function outline(){border.visible=selected>=0;if(border.visible)border.box.setFromObject(world.children[selected]);paint()}
function build(){
 world.children.forEach(dispose);world.clear()
 list.forEach((o,i)=>{const g=model(o);g.userData.i=i;world.add(g)})
 outline();sync()
}
function sync(){
 const o=list[selected];$('editor').hidden=!o
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
 $('status').textContent=drawing?(anchor?'حدّد نهاية الجدار':'حدّد بداية الجدار'):list.length+' عنصر  ·  '+(plan?'مخطط':'منظور')+'  ·  شبكة 5 سم'
 if(!o)return
 $('focus').innerHTML='<img alt="" src="'+pictures[o.t]+'">'+types[o.t][0]
 for(const k of keys)$(k).value=o[k]
 $('color').value=o.c;[...$('samples').children].forEach((e,i)=>e.classList.toggle('chosen',o.m===i))
}
function record(){history.push(JSON.stringify(list));if(history.length>60)history.shift();future=[]}
function restore(a,b){if(!a.length)return;b.push(JSON.stringify(list));list=JSON.parse(a.pop());selected=-1;build()}
function add(o){record();selected=list.push(o)-1;build()}
const keys=['w','d','h','y','x','z','a']
const valid=(k,n)=>Number.isFinite(n)&&(k==='a'?Math.abs(n)<=36000:['w','d','h'].includes(k)?n>=.01&&n<=100:Math.abs(n)<=500)
keys.forEach((k,i)=>{
 const label=document.createElement('label');label.textContent=['العرض','العمق','الارتفاع','المنسوب','X','Z','الدوران °'][i]
 let f=document.createElement('input');f.type='number';f.id=k;f.step=k==='a'?15:.01;label.append(f);$('fields').append(label)
 f.onchange=()=>{let n=f.valueAsNumber;if(!valid(k,n))return sync();record();list[selected][k]=n;build()}
})
Object.values(finishes).forEach((src,i)=>{let btn=document.createElement('button');btn.title=names[i];btn.style.backgroundImage='url('+src+')';btn.onclick=()=>{record();list[selected].m=i;build()};$('samples').append(btn)})
$('color').onchange=e=>{record();Object.assign(list[selected],{m:-1,c:e.target.value});build()}
on('turn',()=>{record();list[selected].a=(list[selected].a+90)%360;build()})
on('copy',()=>{let o=list[selected];add({...o,x:o.x+.45,z:o.z+.45})})
on('del',()=>{if(selected<0)return;record();list.splice(selected,1);selected=-1;build()})
on('undo',()=>restore(history,future));on('redo',()=>restore(future,history))
$('cat').onchange=library;$('search').oninput=library
function resize(){const w=pane.clientWidth,h=pane.clientHeight;r.setSize(w,h);cam.left=-10*w/h;cam.right=-cam.left;cam.updateProjectionMatrix();paint()}
function fit(){
 const box=new T.Box3().setFromObject(world),target=box.getCenter(new T.Vector3())
 if(!list.length)box.setFromCenterAndSize(target,new T.Vector3(14,1,10))
 ctrl.target.copy(target);cam.position.copy(target).add(plan?new T.Vector3(0,65,.0001):new T.Vector3(22,36,36));ctrl.enableRotate=!plan;ctrl.update();cam.updateMatrixWorld()
 const size=box.applyMatrix4(cam.matrixWorldInverse).getSize(new T.Vector3())
 cam.zoom=Math.min(cam.right*2/size.x,20/size.y,13)*.88;cam.updateProjectionMatrix();paint()
}
function view(p,draw=false){plan=p;grid.visible=p;guide.visible=false;drawing=draw;anchor=null;canvas.style.cursor=draw?'crosshair':'grab'
 $('view3').classList.toggle('active',!p);$('view2').classList.toggle('active',p);$('draw').classList.toggle('active',draw);fit();sync()}
on('draw',()=>view(true,!drawing));on('view3',()=>view(false));on('view2',()=>view(true));on('fit',fit)
for(const [id,factor] of [['plus',1.2],['minus',1/1.2]])on(id,()=>{cam.zoom=T.MathUtils.clamp(cam.zoom*factor,.12,14);cam.updateProjectionMatrix();paint()})
on('sun',()=>{dark=!dark;sky.intensity=dark?.69:1.78;sun.intensity=dark?1.65:2.25;sun.color.set(dark?0xffaf68:0xfff4db);$('sun').textContent=dark?'☾':'☀';paint()})
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
const guide=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0x6ee3fa,depthTest:false}))
guide.renderOrder=999;guide.visible=false;scene.add(guide)
let drag=null
function point(e){const a=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-a.left)/a.width-1,y:1-2*(e.clientY-a.top)/a.height},cam);return ray.ray.intersectPlane(plane,new T.Vector3())}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 let p=point(e);if(!p)return
 if(drawing){
 e.stopImmediatePropagation()
 if(!anchor){anchor=p;sync();return}
 let x=round(p.x-anchor.x),z=round(p.z-anchor.z),w=Math.hypot(x,z);if(w<.15||w>100)return
 add(item('wall',round(anchor.x+x/2),round(anchor.z+z/2),Math.round(-Math.atan2(z,x)*1800/Math.PI)/10,0,-1,+w.toFixed(3)));anchor=null;guide.visible=false;sync();return}
 const hit=ray.intersectObjects(world.children,true)[0];if(!hit){selected=-1;outline();sync();return}
 selected=hit.object.parent.userData.i;outline();sync()
 const o=list[selected];if(floor(o.t)&&o.t!=='rug'&&!plan)return
 e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);drag={p,x:o.x,z:o.z,old:JSON.stringify(list)}
},true)
canvas.addEventListener('pointermove',e=>{
 if(drawing&&anchor){
  const q=point(e);if(!q)return
  const width=Math.hypot(round(q.x-anchor.x),round(q.z-anchor.z))
  $('status').textContent='طول الجدار '+width.toFixed(2)+' م'
  guide.geometry.setFromPoints([anchor,q]);guide.geometry.computeBoundingSphere();guide.visible=true;paint();return
 }
 if(!drag)return;let p=point(e);if(!p)return
 const o=list[selected];if(!o)return
 o.x=round(drag.x+p.x-drag.p.x);o.z=round(drag.z+p.z-drag.p.z);world.children[selected].position.set(o.x,o.y,o.z);outline();$('x').value=o.x;$('z').value=o.z
})
function end(){if(drag&&drag.old!==JSON.stringify(list)){history.push(drag.old);future=[];sync()}drag=null}
canvas.onpointerup=end;canvas.onpointercancel=end
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)}
on('save',()=>download(new Blob([JSON.stringify({version:1,list})],{type:'application/json'}),'Space.json'))
on('png',()=>{border.visible=false;r.render(scene,cam);canvas.toBlob(b=>download(b,'Space.png'));outline()})
on('open',()=>$('file').click())
$('file').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>2000000)throw Error()
 let data=JSON.parse(await file.text());if(data.version!==1||!Array.isArray(data.list)||data.list.length>1000||!data.list.every(o=>Object.hasOwn(types,o.t)&&keys.every(k=>valid(k,o[k]))&&Number.isInteger(o.m)&&o.m>=-1&&o.m<textures.length&&/^#[a-f0-9]{6}$/i.test(o.c)))throw Error()
 record();list=data.list;selected=-1;build();view(false)
 }catch{alert('تعذر فتح المشروع. اختر ملف Space Studio صالحًا.')}finally{e.target.value=''}}
on('new',()=>{record();list=[];selected=-1;build();view(true)})
on('example',()=>{record();villa();build();view(false)})
window.onkeydown=e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape')view(plan);if(e.key==='Delete')$('del').click();if(e.ctrlKey&&e.key==='z')$('undo').click()}
previews();library();villa();resize();build();view(false);new ResizeObserver(resize).observe(pane)
