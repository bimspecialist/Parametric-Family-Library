(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const {id,type,suite}=JSON.parse(byId('design').textContent);
  const dimNames={width:'Width / العرض',depth:'Depth / العمق',height:'Height / الارتفاع'};
  if(type.form==='seat'&&!['ottoman','footstool','bed-bench','recamier','daybed'].includes(type.id))
    dimNames.rake='Back rake / ميل الظهر';
  const slots=Object.keys(interiorSlots);
  const initialDimensions=Object.fromEntries(Object.keys(dimNames).map(k=>[k,k==='rake'?suite.rake:type[k]]));
  const initialPalette=Object.fromEntries(slots.map((k,i)=>[k,suite.palette[i]]));
  const limits=Object.fromEntries(Object.entries(initialDimensions).map(([k,n])=>[k,k==='rake'?[5,21]:[Math.round(n*.76),Math.round(n*1.25)]]));
  const groupNames={arms:'Arms / الذراعان',backrest:'Backrest / مسند الظهر',bedding:'Bedding / المرتبة والمفروشات',canopy:'Canopy / هيكل المظلّة',accessories:'Accessories / الملحقات',fronts:'Cabinet fronts / واجهات الخزانة',shelves:'Shelves / الرفوف',trim:'Edge detailing / تفاصيل الحواف',drawer:'Drawer / الدرج',mirror:'Mirror / المرآة',companion:'Second table / الطاولة الثانية',lowerTray:'Lower tray / الصينية السفلية'};
  const slotNames={upholstery:'Upholstery / التنجيد',timber:'Timber / الخشب',metal:'Metal / المعدن',stone:'Stone / الحجر'};
  let dimensions={...initialDimensions},palette={...initialPalette},hidden=new Set(),model=[],visible=[];
  let yaw=2.73,pitch=.29;
  const canvas=byId('preview'),partSelect=byId('exportPart');
  const initialModel=interiorModel(type,suite,dimensions);
  const groups=[...new Set(initialModel.map(p=>p.group))].filter(g=>g!=='body');
  const materials=[...new Set(initialModel.map(p=>p.mat))];
  function finish(slot){return interiorFixed[slot]||interiorMaterials[palette[slot]];}
  function colorMap(){return Object.fromEntries(materials.map(k=>[k,finish(k)[2]]));}
  for(const [k,label] of Object.entries(dimNames)){
    const el=document.createElement('label'),input=document.createElement('input');
    el.textContent=label+(k==='rake'?' (°)':' (mm)');
    Object.assign(input,{type:'number',id:k,min:limits[k][0],max:limits[k][1],step:1,value:dimensions[k]});
    input.oninput=()=>{if(input.value!==''&&input.validity.valid){dimensions[k]=Number(input.value);rebuild();}};
    input.onchange=()=>{const n=input.valueAsNumber;if(Number.isFinite(n))dimensions[k]=Math.max(input.min,Math.min(input.max,Math.round(n)));input.value=dimensions[k];rebuild();};
    el.append(input);byId('dimensions').append(el);
  }
  for(const k of materials.filter(k=>slots.includes(k))){
    const el=document.createElement('label'),name=document.createElement('span'),swatch=document.createElement('i'),select=document.createElement('select');
    name.textContent=slotNames[k];el.className='finish';select.id=k+'Finish';swatch.id=k+'Swatch';
    for(const opt of interiorSlots[k])select.add(new Option(interiorMaterials[opt].slice(0,2).join(' / '),opt));
    select.onchange=()=>{palette[k]=select.value;sync();draw();};el.append(name,swatch,select);byId('finishes').append(el);
  }
  for(const g of groups){
    const el=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.id='group-'+g;
    box.onchange=()=>{if(box.checked)hidden.delete(g);else hidden.add(g);refresh();};
    el.append(box,' '+groupNames[g]);byId('components').append(el);
  }
  byId('components').parentElement.hidden=!groups.length;
  function sync(){
    for(const [k,v] of Object.entries(dimensions))byId(k).value=v;
    for(const k of materials.filter(k=>slots.includes(k))){byId(k+'Finish').value=palette[k];byId(k+'Swatch').style.background=finish(k)[2];}
    for(const g of groups)byId('group-'+g).checked=!hidden.has(g);
  }
  function draw(){
    const finishes=Object.fromEntries(materials.map(k=>[k,finish(k)[3]]));
    drawFamilyMesh(canvas,visible,byId('view').value,yaw,pitch,finishes,{colors:colorMap(),opacity:{glass:.31},floor:true});
  }
  function refresh(){
    visible=model.filter(p=>!hidden.has(p.group));
    const previous=partSelect.value;
    partSelect.replaceChildren(new Option('All visible parts / جميع الأجزاء الظاهرة','all'),...visible.map(p=>new Option(p.name.replaceAll('_',' '),p.name)));
    if(visible.some(p=>p.name===previous))partSelect.value=previous;
    byId('stats').textContent=visible.length+' parts / أجزاء · mm · Z-up';draw();
  }
  function rebuild(){model=interiorModel(type,{...suite,rake:dimensions.rake??suite.rake},dimensions);refresh();}
  const selected=()=>{if(partSelect.value==='all')return visible;return visible.filter(p=>p.name===partSelect.value).map(p=>{const off=[0,1,2].map(i=>{let lo=Math.min(...p.v.map(v=>v[i])),hi=Math.max(...p.v.map(v=>v[i]));return i===2?lo:(lo+hi)/2});return {...p,v:p.v.map(v=>v.map((x,i)=>x-off[i]))}})};
  window.bimExportParts=()=>({id,selection:partSelect.value,parts:selected(),colors:colorMap()});
  window.bimExportMTL=()=>materials.map(k=>{
    const [name,,hex,,gloss,metallic,opacity=1]=finish(k),rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
    return ['newmtl '+k,'# Finish: '+name,'Kd '+rgb.join(' '),'Ks '+Array(3).fill(metallic?.7:.16).join(' '),'Ns '+gloss,'Pm '+metallic,'d '+opacity].join('\n');
  }).join('\n\n');
  window.bimExportOBJ=()=>{
    const lines=['# millimetres Z-up','mtllib '+id+'.mtl'];let offset=0;
    for(const p of selected()){
      lines.push('o '+p.name,'usemtl '+p.mat);
      for(const v of p.v)lines.push('v '+v.map(x=>x.toFixed(4)).join(' '));
      for(const f of p.f)lines.push('f '+f.map(i=>i+offset+1).join(' '));
      offset+=p.v.length;
    }
    return lines.join('\n');
  };
  function save(suffix,contents,mime){
    const blob=contents instanceof Blob?contents:new Blob([contents],{type:mime}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=id+suffix;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  byId('obj').onclick=()=>save('-'+partSelect.value+'.obj',window.bimExportOBJ(),'text/plain');
  byId('mtl').onclick=()=>save('.mtl',window.bimExportMTL(),'text/plain');
  byId('png').onclick=()=>canvas.toBlob(blob=>{if(blob)save('.png',blob,'image/png');});
  byId('json').onclick=()=>save('.json',JSON.stringify({id,dimensions,palette,hidden:[...hidden]},null,2),'application/json');
  byId('load').onchange=async event=>{
    try{
      const file=event.target.files[0];if(!file)return;
      const settings=JSON.parse(await file.text());if(settings.id!==id)throw Error('Family mismatch / الملف يخص فملي آخر');
      const next={...initialDimensions},nextPalette={...initialPalette};
      for(const k of Object.keys(next)){
        const v=settings.dimensions?.[k];if(Number.isFinite(v))next[k]=Math.max(limits[k][0],Math.min(limits[k][1],Math.round(v)));
      }
      for(const k of slots)if(interiorSlots[k].includes(settings.palette?.[k]))nextPalette[k]=settings.palette[k];
      hidden=new Set(groups.filter(g=>Array.isArray(settings.hidden)&&settings.hidden.includes(g)));dimensions=next;palette=nextPalette;
      sync();rebuild();byId('feedback').textContent='Settings loaded / تم تحميل الإعدادات';
    }catch(e){byId('feedback').textContent=e.message;}finally{event.target.value='';}
  };
  byId('reset').onclick=()=>{dimensions={...initialDimensions};palette={...initialPalette};hidden.clear();sync();rebuild();};
  byId('view').onchange=draw;
  let pointer=null;
  function orbit(dx,dy){yaw+=dx;pitch=Math.max(-1.25,Math.min(1.4,pitch+dy));byId('view').value='3d';draw();}
  canvas.onpointerdown=e=>{pointer=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(pointer){orbit((e.clientX-pointer[0])*.01,(e.clientY-pointer[1])*.01);pointer=[e.clientX,e.clientY];}};
  canvas.onpointerup=canvas.onpointercancel=()=>{pointer=null;};
  canvas.onkeydown=e=>{const shift={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]}[e.key];if(shift){e.preventDefault();orbit(...shift);}};
  window.addEventListener('resize',draw);sync();rebuild();
})();
