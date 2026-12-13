/* Presentation only: move existing live controls, never clone handlers or rebuild geometry. */
(()=>{'use strict';
const $=id=>document.getElementById(id),el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const guide=[
 ['OBJ + MTL','Mesh exchange / تبادل المجسم','Download OBJ and MTL together. Keep both in one folder; import the OBJ in a compatible mesh application with millimetres and Z-up. MTL contains basic shading, not native Revit appearance assets.','نزّل OBJ وMTL في المجلد نفسه، ثم استورد OBJ بوحدة mm ومحور Z. الخامات الأساسية فقط.'],
 ['GLB','3D visualization / العرض ثلاثي الأبعاد','Download GLB and open in a compatible glTF 2.0 viewer or Blender. Metres, Y-up; basic generator materials. Use Material Studio before export for advanced PBR textures.','افتح GLB في عارض يدعم glTF أو Blender. الوحدة متر ومحور Y. للخامات المتقدمة استخدم Material Studio.'],
 ['glTF','Web and 3D apps / الويب','Import into a compatible glTF 2.0 tool; keep any supplied resources with the model. Metres, Y-up. Generator exports basic material colors.','استورد في برنامج يدعم glTF 2.0. الوحدة متر ومحور Y؛ احتفظ بأي ملفات مرافقة.'],
 ['IFC','BIM coordination / التنسيق الهندسي','Open or link IFC in a compatible BIM tool. Generic IFC4 tessellated proxies, millimetres; inspect placement and classification. Not native editable RFA.','افتح أو اربط IFC في برنامج BIM، ثم تحقق من الموقع والتصنيف. مجسمات IFC4 عامة وليست RFA بارامترية.'],
 ['DXF','CAD geometry / الرسم الهندسي','Open DXF in a compatible CAD tool; units mm, Z-up, 3D faces. Check extents and units before use.','افتح DXF في برنامج CAD يدعم الأوجه ثلاثية الأبعاد، وتحقق من الوحدة mm والمحور Z.'],
 ['DWG','AutoCAD conversion / تحويل أوتوكاد','Download DXF using the DWG via AutoCAD button, open in AutoCAD, then Save As DWG. This is not a direct DWG export.','نزّل DXF ثم افتحه في AutoCAD واختر Save As بصيغة DWG. ليس تصديراً مباشراً.'],
 ['STL','3D printing / الطباعة ثلاثية الأبعاد','Open in a slicer or mesh tool using millimetres, Z-up. Check watertightness, thickness, scale and printability. No materials.','استورد في برنامج الطباعة بوحدة mm ومحور Z؛ تحقق من سماكة الأجزاء وإغلاق الشبكة. دون خامات.'],
 ['PLY','Mesh tools / أدوات المجسمات','Open in a compatible mesh application; millimetres, Z-up, vertex colors where provided. No full PBR material library.','افتح في برنامج يدعم PLY؛ الوحدة mm ومحور Z. الألوان السطحية فقط حسب الملف.'],
 ['PNG','Image / صورة','Download the generator image or display texture (depending on this family). Use it in presentations or documentation; not a model.','نزّل صورة المعاينة أو صورة سطح العرض حسب الفملي. لا تحتوي على هندسة.'],
 ['JSON','Editable settings / الإعدادات','Save JSON to restore parameters in this same generator. Use Load JSON to restore. This is a settings file, not an exchange mesh or RFA.','احفظ JSON ثم استخدم Load JSON في المولد نفسه لاستعادة الإعدادات؛ ليس ملف مجسم.'],
 ['Material Studio','PBR materials / محرر الخامات','Configure dimensions and components first, then open Material Studio. It receives the full visible assembly; assign materials and export GLB or save its project.','عدّل الأبعاد والمكونات أولاً ثم افتح محرر الخامات لكامل المجسم الظاهر. عدّل الخامات وصدّر GLB أو احفظ المشروع.']
];
function labelOf(input){if(!input)return null;const l=input.closest('label')||[...input.labels||[]].find(x=>x.htmlFor===input.id);return l&&l.querySelectorAll('input,select,button').length<2?l:null;}
function addControl(parent,input){if(!input)return;const label=labelOf(input);if(label&&label.contains(input)){parent.append(label);return}if(label)parent.append(label);parent.append(input);}
function mount(){
 const main=document.querySelector('main'),obj=$('obj');if(!main||!obj||$('bs-export-workspace'))return;
 document.body.classList.add('bs-modern-family');main.classList.add('bs-family-main');const primary=main.querySelector('#preview,#canvas,canvas');const layout=main.querySelector('.layout')||main;layout.classList.add('bs-generator-layout');
 const params=[...layout.children].find(n=>n.matches('aside,section')&&!n.contains(primary)&&n.querySelector('input,select'));
 const view=[...layout.children].find(n=>n.contains(primary));if(params)params.classList.add('bs-parameter-panel');if(view)view.classList.add('bs-preview-panel');
 if(params?.matches('aside')&&params.querySelector('#controls')){const controls=params.querySelector('#controls');controls.classList.add('bs-dimension-controls');const sectionTitle=el('h3','bs-control-heading','Dimensions / الأبعاد');controls.before(sectionTitle);
 const colors=[...params.querySelectorAll('input[type=color],select[id$=Finish]')].map(labelOf).filter(Boolean);if(colors.length){const group=el('div','bs-color-controls');group.append(el('h3','bs-control-heading','Finishes / الخامات'));for(const label of new Set(colors))group.append(label);controls.after(group);}
 }
 const existing=main.querySelector('.downloads'),panel=existing||el('section','bs-export-panel');panel.id='bs-export-workspace';panel.classList.add('bs-export-panel');panel.setAttribute('aria-labelledby','bs-export-title');
 if(!existing){if(view&&view.tagName==='SECTION'&&layout===main&&params?.tagName==='ASIDE')view.append(panel);else main.after(panel);}else{const h=panel.querySelector('h2');if(h)h.remove();}
 const heading=el('div','bs-export-heading');const title=el('h2','', 'Export & workflow / التصدير والاستخدام');title.id='bs-export-title';heading.append(title,el('p','','Choose components, then select the format for your workflow. / اختر الأجزاء وصيغة التصدير المناسبة.'));panel.prepend(heading);
 const top=el('div','bs-export-top'),selection=el('div','bs-export-selection');const sel=$('exportPart')||$('exportGroup')||$('part');if(sel){addControl(selection,sel);if(!selection.querySelector('label')){const l=el('label','','Export selection / الأجزاء');l.htmlFor=sel.id;selection.prepend(l);}top.append(selection);}
 const studio=$('bs-material-studio');if(studio){studio.classList.add('bs-studio-launch');top.append(studio);}heading.after(top);
 const cards=el('div','bs-export-groups');top.after(cards);const extra=[...document.querySelectorAll('.bim-extra-exports button')];const button=name=>extra.find(b=>b.textContent.trim()===name);
 const group=(title,desc,items)=>{const buttons=items.filter(Boolean);if(!buttons.length)return;const card=el('div','bs-export-group');card.append(el('h3','',title),el('p','',desc));const actions=el('div','bs-format-buttons');for(const b of buttons){b.classList.add('bs-format-button');actions.append(b);}card.append(actions);cards.append(card);};
 const shade=[...main.querySelectorAll('button')].find(b=>b.textContent.startsWith('Shaded 3D'));
 group('3D & materials / المجسم والخامات','Mesh exchange and rendering / العرض وتبادل المجسم',[$('obj'),$('mtl'),button('GLB'),button('glTF'),shade]);
 group('BIM & CAD / الهندسة','Coordination and CAD / التنسيق والرسم',[button('IFC'),button('DXF')]);
 group('Mesh & printing / الشبكات والطباعة','Geometry formats / صيغ المجسم',[button('STL'),button('PLY')]);
 group('Images & settings / الصور والإعدادات','Save a view or restore a design / حفظ واستعادة التصميم',[$('png'),$('json')]);
 const load=$('load');if(load){const restore=el('div','bs-restore-settings');addControl(restore,load);if(!restore.querySelector('label')){const l=el('label','','Load JSON / استعادة الإعدادات');l.htmlFor=load.id;restore.prepend(l);}panel.append(restore);}
 const dwg=[...document.querySelectorAll('details')].find(d=>d.querySelector('summary')?.textContent.startsWith('DWG via AutoCAD'));if(dwg){dwg.classList.add('bs-dwg');panel.append(dwg);}
 for(const empty of document.querySelectorAll('.bim-extra-exports')){const note=empty.nextElementSibling;if(note?.tagName==='SMALL'&&note.textContent.startsWith('STL / PLY / DXF')){note.classList.add('bs-export-units');panel.append(note);}if(!empty.children.length)empty.remove();}
 // Existing family-specific notes are preserved; avoid duplicated legacy export headings.
 const legacy=[...main.querySelectorAll('h3')].find(h=>/^Revit workflow$/i.test(h.textContent.trim()));
 if(legacy){const notes=el('details','bs-original-notes');notes.append(el('summary','','Family-specific notes / ملاحظات الفملي'));let node=legacy.nextElementSibling;while(node&&node.tagName==='P'&&!node.id){const next=node.nextElementSibling;notes.append(node);node=next;}legacy.remove();if(notes.children.length>1)panel.append(notes);}
 for(const h of main.querySelectorAll('h3'))if(/^Export for Revit$/i.test(h.textContent.trim()))h.remove();
 const how=el('details','bs-workflow-guide');how.id='bs-format-guide';how.append(el('summary','','How to use each format / طريقة استخدام كل صيغة'));
 const intro=el('p','','These are mesh exchange workflows, not native RFA creation. Check the destination application, units and materials before use. / تحقق من توافق البرنامج والوحدات والخامات؛ لا تنتج هذه الصيغ فملي RFA أصلية.');how.append(intro);
 const list=el('div','bs-guide-grid');for(const [name,kind,en,ar] of guide){const item=el('article','bs-guide-item');item.dataset.format=name;item.append(el('h4','',name),el('small','',kind),el('p','',en));const arabic=el('p','',ar);arabic.lang='ar';arabic.dir='rtl';item.append(arabic);list.append(item);}how.append(list);panel.append(how);
 // Do not move any live geometry widgets or validation messages. Preserve all original IDs.
 document.documentElement.dataset.familyWorkspace='ready';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();