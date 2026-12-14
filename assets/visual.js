// Shared navigation and decorative graphics. Keep the native controls and event handlers.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
const text=(en,ar,zh,es)=>{
 const words={en,ar,zh,es},p=BIMLanguage.preferences;
 return [p.primary,p.secondary].filter(Boolean).map(k=>words[k]||en).join(' / ');
};
const paths={
 All:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Architecture:'M2 21h20M4 21V7l9-4v18M13 9l7-2v14M7 10h2m-2 4h2m-2 4h2m7-6h1m-1 4h1',
 Structural:'M3 3h18v4H3z M9 7h6v10H9z M3 17h18v4H3z',
 'Interior Design':'M5 12V7Q5 4 8 4h8q3 0 3 3v5M6 14h12v-2a2 2 0 0 1 4 0v6H2v-6a2 2 0 0 1 4 0zM5 18v3m14-3v3',
 Lighting:'M8 16q0-2-2-4a7 7 0 1 1 12 0q-2 2-2 4zM9 19h6m-5 3h4M12 16v-5l3-3m-3 3L9 8',
 Landscape:'M12 22v-9m0 4L8 13m4 1 4-4M7 18C-2 16 4 6 12 2c8 4 14 14 5 16z',
 'ELV & ICT':'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 Electrical:'M14 2 4 14h7l-1 8 10-12h-7z',
 Mechanical:'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 1v4m0 14v4M1 12h4m14 0h4',
 HVAC:'M2 8h12a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M2 16h11a3 3 0 1 1-3 3',
 Plumbing:'M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13M9 15l2 3',
 Piping:'M3 4h10a7 7 0 0 1 7 7v10h-6V11a1 1 0 0 0-1-1H3zM3 2v10m9 9h10',
 'Fire Protection':'M12 2C16 7 9 9 15 12l3-5q9 12-6 15Q0 20 5 10l2 3q5-3 5-11Z',
 Infrastructure:'M2 19h20M5 19V4m14 15V4M2 8q10 13 20 0M9 14v5m6-5v5',
 'Special Equipment':'M8 3h8m-6 0v7L3 21h18l-7-11V3M7 15h10',
 cube:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10',
 q:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',sort:'M4 5h12M4 10h9M4 15h6M18 9v12m-4-4 4 4 4-4',
 room:'M4 21V3h16v18M4 3l11 3v15H4M11 13h1',
 suite:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 mount:'M4 2v20M4 17h16V8h-9v9M11 12H4',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h5',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',download:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
 paint:'M3 3h15v7H3zM18 6h3v7h-9v3M10 16h4v6h-4z',
 save:'M3 3h14l4 4v14H3zM8 3v6h8V3M8 21v-7h8v7',
 folder:'M2 6h8l2 2h10l-3 12H2zM2 6V3h7l3 3h8v2',
 fit:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 photo:'M3 4h18v16H3zM3 16l6-6 6 6 3-3 3 3M16 8h1'
};
function icon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','bs-symbol');const line=document.createElementNS(svg.namespaceURI,'path');
 line.setAttribute('d',Object.hasOwn(paths,key)?paths[key]:paths.cube);svg.append(line);return svg;
}
function desk(){
 const rail=make('aside','bs-rail'),main=document.querySelector('main'),stage=make('dialog','bs-stage');
 const frame=make('iframe','bs-frame'),bar=make('div','bs-stage-bar'),open=make('a','bs-configure'),name=make('strong','bs-model');
 const hero=main.querySelector('.library-hero');
 main.prepend(rail);document.body.append(stage);rail.append(hero,$('discipline-panel'),main.querySelector('.tools'));
 const close=make('button','bs-close');
 close.type='button';close.textContent='×';close.autofocus=true;
 name.id='bs-preview-title';stage.setAttribute('aria-labelledby',name.id);
 bar.append(name,open,close);stage.append(bar);
 close.onclick=()=>stage.close();
 stage.onclick=e=>{if(e.target===stage)stage.close()};
 stage.onclose=()=>{frame.remove();frame.removeAttribute('src')};
 const title=make('h1','bs-library-title');
 document.querySelector('.bs-results').prepend(title);
 function labels(){
  title.textContent=text('Family library','مكتبة الفمليات','族库','Biblioteca de familias');
  close.setAttribute('aria-label',text('Close preview','إغلاق المعاينة','关闭预览','Cerrar vista previa'));
 }
 labels();document.addEventListener('bim-language-change',labels);
 function show(current,label){
  const url=new URL(current,location.href);
  url.hash='';
  for(const [key,v] of Object.entries({lang:BIMLanguage.preferences.primary,lang2:BIMLanguage.preferences.secondary||'',theme:$('bs-theme').value,unit:$('bs-unit')?.value||'mm'}))url.searchParams.set(key,v);
  name.textContent=label;
  open.textContent=text('Configure & export ↗','تعديل وتصدير ↗','配置和导出 ↗','Configurar y exportar ↗');
  open.href=url.href;frame.title=name.textContent;url.hash='bs-embed';
  frame.src=url.href;stage.append(frame);stage.showModal();
 }
 $('grid').addEventListener('click',e=>{
  const a=e.target.closest('.thumb a');if(!a||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();show(a.href,a.closest('.card').querySelector('h2').textContent);
 },true);
}
function decorateCatalog(){

 const panel=$('discipline-panel'),nav=$('disciplines'),more=make('button','bs-more');
 more.type='button';more.setAttribute('aria-controls','disciplines');panel.insertBefore(more,nav);
 function update(){
  for(const b of nav.children)if(!b.querySelector('svg')){
   b.prepend(icon(b.dataset.discipline));
   if(b.dataset.preview){
    const photo=new Image();photo.alt='';photo.className='bs-mini';photo.decoding='async';
    photo.onerror=()=>photo.remove();photo.src=b.dataset.preview;b.append(photo);
   }
  }
  const expanded=panel.classList.contains('bs-all');
  more.hidden=!nav.querySelector('[data-empty=true]');
  more.setAttribute('aria-expanded',String(expanded));
  more.textContent=expanded?text('Show fewer','عرض أقل','收起','Ver menos'):text('All disciplines +','كل التخصصات +','全部专业 +','Todas las disciplinas +');
 }
 more.onclick=()=>{panel.classList.toggle('bs-all');update()};
 new MutationObserver(update).observe(nav,{childList:true});update();
 for(const [id,key] of Object.entries({q:'q',facility:'Architecture',subcategory:'All',room:'room',suite:'suite',sort:'sort','format-filter':'file','mounting-filter':'mount'})){
  const field=$(id),wrap=make('div','bs-field');field.before(wrap);wrap.append(icon(key),field);
 }
 const tools=document.querySelector('.tools');
 tools.prepend($('q').parentElement);
 document.querySelector('.library-hero').append($('q').parentElement);
 const group=make('div','bs-catalog-actions');
 group.append($('favorites'),$('offline'));$('status').after(group);
 const row=make('div','bs-results');$('status').before(row);row.append($('status'),group);
 $('studio-link').prepend(icon('paint'));desk();
}
function materialGallery(){
 const library=document.querySelector('.workspace>.library'),grid=$('presets');
 const launch=make('button','bs-gallery-open'),dialog=make('dialog','bs-material-dialog');
 const close=make('button','bs-gallery-close'),bar=make('div','bs-gallery-head');
 const title=make('strong','bs-gallery-title'),filters=make('div','bs-gallery-filters');
 const fields=[$('material-search'),$('material-category'),$('material-origin').closest('label'),grid];
 const marks=fields.map(field=>{const mark=document.createComment('library');field.before(mark);return mark});
 launch.type=close.type='button';launch.setAttribute('aria-haspopup','dialog');
 title.id='bs-gallery-title';dialog.setAttribute('aria-labelledby',title.id);
 library.querySelector('h2').after(launch);bar.append(title,close);dialog.append(bar,filters);
 document.querySelector('main').append(dialog);
 const refresh=()=>{
  const count=grid.querySelectorAll('.swatch').length;
  launch.textContent=text('View gallery','عرض المعرض','查看图库','Ver galería')+' ('+count+')';
  title.textContent=text('Materials','الخامات','材质','Materiales')+' · '+count;
  close.textContent=text('Close','إغلاق','关闭','Cerrar')+' ×';
 };
 refresh();new MutationObserver(refresh).observe(grid,{childList:true});
 document.addEventListener('bim-language-change',refresh);
 launch.onclick=()=>{
  filters.append(...fields.slice(0,3));dialog.append(grid);dialog.showModal();
  grid.scrollTop=0;close.focus();
 };
 dialog.onclose=()=>{fields.forEach((field,i)=>marks[i].after(field));launch.focus()};
 close.onclick=()=>dialog.close();
 grid.addEventListener('click',e=>{if(dialog.open&&e.target.closest('.swatch'))dialog.close()});
}
function decorateStudio(){
 materialGallery();
 const header=document.querySelector('.studio-header');
 header.querySelector('.studio-nav')?.remove();
 const toolbar=document.querySelector('.studio-toolbar');
 const first=make('div','bs-project-tools'),second=make('div','bs-output-tools');
 for(const [i,node] of [...toolbar.children].entries()){
  node.prepend(icon(['fit','save','folder','cube','file','photo','download','file'][i]));
  (i<3?first:second).append(node);
 }
 toolbar.append(first,second);
 const info=document.querySelector('#external-import p.hint');
 if(info){
  const help=make('details','bs-import-help'),title=document.createElement('summary');
  const localize=()=>title.textContent=text('Supported files and limits','الصيغ المدعومة والقيود','支持的格式和限制','Formatos admitidos y límites');
  localize();document.addEventListener('bim-language-change',localize);
  info.before(help);help.append(title,info);
 }
 const empty=$('empty'),holder=make('div','bs-samples');
 for(const id of ['Wood049','Marble006','Metal010']){
  const img=new Image();img.src='assets/material-bundled/'+id+'-sphere.webp';img.alt='';holder.append(img);
 }
 empty.prepend(holder);
 const actions=make('div','bs-start'),browse=make('a','bs-browse'),upload=make('button','bs-load');
 browse.href='index.html';upload.type='button';
 const labels=()=>{
  browse.textContent=text('Browse families','تصفّح الفمليات','浏览族','Explorar familias');
  upload.textContent=text('Import model','استيراد نموذج','导入模型','Importar modelo');
 };
 labels();document.addEventListener('bim-language-change',labels);
 upload.onclick=()=>{const panel=$('external-import');panel.open=true;panel.querySelector('input').focus()};
 actions.append(browse,upload);empty.append(actions);
 $('external-import').open=false;
 for(const [sel,k] of [['.library h2','paint'],['.editor h2','cube'],['#external-import summary','folder'],['.studio-lighting summary','Lighting']])document.querySelector(sel)?.prepend(icon(k));
}
function home(){
 const row=document.querySelector('header.bs-brand-row,header .bs-brand-row'),logo=row?.querySelector('img');
 if(!logo)return;
 let a=logo.closest('a');if(!a){a=make('a','bs-brand-home');logo.before(a);a.append(logo)}
 a.href='../../index.html';a.setAttribute('aria-label','BIM Specialist · Library');a.classList.add('bs-brand-home');
 row.querySelectorAll('.bs-brand-return').forEach(n=>{if(n!==a)n.remove()});
 if(row.matches('header'))return;
 const header=row.closest('header'),title=make('div','bs-page-title');
 for(const n of [...header.childNodes])if(n!==row&&n.id!=='bs-settings')title.append(n);
 row.after(title);header.classList.add('bs-family-header');
}
function setup(){
 if(/Win/.test(navigator.platform))document.documentElement.classList.add('bs-flag-fallback');
 const settings=$('bs-settings'),choice=$('bs-theme');
 if(!settings||!choice)return;
 const colors=make('div','bs-palettes');choice.closest('label').after(colors);
 const chips=[];
 for(const key of ['light','dark','lagoon','dune','iris']){
  const b=make('button','bs-chip');b.type='button';b.dataset.color=key;
  b.onclick=()=>{choice.value=key;choice.dispatchEvent(new Event('change',{bubbles:true}));};
  colors.append(b);chips.push(b);
 }
 function refresh(){
  for(const b of chips){
   b.title=choice.querySelector('option[value="'+b.dataset.color+'"]').textContent;
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(b.dataset.color===choice.value));
  }
  for(const key of ['lang-primary','lang-secondary']){
   const e=$(key);if(e)e.dataset.flag=e.value;
  }
 }
 refresh();new MutationObserver(refresh).observe(choice,{childList:true});
 document.addEventListener('bim-settings-change',refresh);document.addEventListener('bim-language-change',refresh);
 const motion=make('button','bs-motion');motion.type='button';colors.after(motion);
 function motionState(off){
  document.documentElement.toggleAttribute('data-still',off);motion.setAttribute('aria-pressed',String(off));
  motion.textContent=off?text('Resume motion','تشغيل الحركة','恢复动效','Activar movimiento'):text('Pause motion','إيقاف الحركة','暂停动效','Pausar movimiento');
 }
 let off=false;try{off=localStorage.getItem('bs-still')==='true'}catch{}
 motionState(off);motion.onclick=()=>{off=!off;motionState(off);try{localStorage.setItem('bs-still',String(off))}catch{}};
 document.addEventListener('bim-language-change',()=>motionState(off));
}
function start(){
 const studio=$('studio-link'),head=document.querySelector('header.studio-header');
 if(studio||head){
  const link=make('a','bs-space-link');link.href='space-studio.html';link.textContent='Space Studio';
  if(studio)studio.after(link);else head.querySelector('div').after(link);
 }
 if($('bs-wave'))decorateCatalog();
 else if(document.body.classList.contains('bs-scientific-studio'))decorateStudio();
 else {
  if(self!==top&&location.hash==='#bs-embed'&&document.querySelector('.bs-preview-panel canvas')){
   document.body.classList.add('bs-embedded');
   requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  home();
  for(const b of document.querySelectorAll('.bs-format-button,#bs-material-studio')){
   if(!b.querySelector('svg')&&b.tagName==='BUTTON')b.prepend(icon(b.id==='bs-material-studio'?'paint':'download'));
  }
 }
 setup();
}
document.addEventListener('DOMContentLoaded',()=>setTimeout(start,0),{once:true});
})();
