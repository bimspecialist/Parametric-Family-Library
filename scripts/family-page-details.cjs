const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const local=s=>{assert(typeof s==='string'&&/^(?:previews|covers|artwork)\/[a-zA-Z0-9._/-]+$/.test(s)&&!s.split('/').includes('..'),'Unsafe image path '+s);return '../../'+esc(s)};
const fnum=n=>Number.isFinite(n)?String(Math.round(n*100)/100):'—';
function render(f,record,audit,desc,revision){
 const actual=f.preview,reference=record.reference?.path;
 const bounds=audit?.default,dimensions=bounds?.min&&bounds?.max?bounds.max.map((n,i)=>n-bounds.min[i]):null;
 const params=Array.isArray(audit?.parameters)?audit.parameters:[];
 const title=f.title,code=f.code||'BS-'+f.id.toUpperCase();
 const img=(src,label)=>'<figure><a href="'+local(src)+'"><img src="'+local(src)+'" alt="'+esc(title+' — '+label)+'" loading="lazy" decoding="async"></a><figcaption>'+esc(label)+'</figcaption></figure>';
 const descText=desc[f.id]||(f.interiorSuite?f.title+' — coordinated floor-standing furniture for '+(f.room?.[0]||'interior spaces')+'.':'Concept model; consult the generator controls and model views for its available configuration.');
 const rows=params.map(p=>{const label=p.label||p.id,length=/\(\s*mm\s*\)/i.test(label);return '<tr>'+[label,p.value,p.min??'—',p.max??'—',p.step??'—'].map((v,i)=>'<td'+(length?(i===0?' data-bs-length-label':Number.isFinite(Number(v))&&v!==''?' data-bs-mm="'+esc(v)+'"':''):'')+'>'+esc(v)+'</td>').join('')+'</tr>';}).join('');
 const formats=Object.entries(audit?.formats||{}).map(([k,v])=>k+': '+(v.status==='pass'?'structure checked':'review')).join(' · ');
 const mounts=(audit?.mounts||[]).map(m=>m.label||m.value).filter(Boolean).join(' · ');
 const reasons=(record.reasons||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
 const application=f.id==='suspended-bookshelf'?['Ceiling-suspended book display for reading areas, libraries and exhibitions. Set length, shelf depth, number of levels and suspension drop; select components before exporting. Verify ceiling support, load, restraint and clearances with the project engineer.','رف كتب معلّق للمكتبات ومناطق القراءة والمعارض. اضبط الطول والعمق وعدد الرفوف وطول التعليق، ثم حدد المكونات. تحقق من قدرة السقف على التحمل والتثبيت والخلوص مع مهندس المشروع.']:['Configure the available mounting mode, dimensions and optional components for '+title+'. Review the actual model and export a format suitable for the destination tool.','اضبط وضع التثبيت والأبعاد والمكونات المتاحة لهذا النموذج، وراجع المعاينة ثم اختر صيغة التصدير المناسبة للبرنامج المستهدف.'];
 const citations=(f.designReferences||[]).filter(x=>x&&typeof x==='object').map(x=>'<li>'+esc([x.source,x.edition,x.year,x.page?'p. '+x.page:'',x.parameter,x.value,x.unit,x.status].filter(v=>v!=null&&v!=='').join(' · '))+'</li>').join('');
 return '<section id="bs-family-details" class="bs-family-details" aria-labelledby="bs-detail-title"><div class="bs-detail-header"><div class="bs-detail-code">'+esc(code)+'</div><h2 id="bs-detail-title">Family information / معلومات الفملي</h2><p>'+esc(title)+' · '+esc(f.ar)+'</p><nav class="bs-detail-nav" aria-label="Family information sections"><a href="#bs-compare">Reference / المرجع</a><a href="#bs-description">Description / الوصف</a><a href="#bs-dimensions">Dimensions / الأبعاد</a><a href="#bs-verification">Verification / حالة التحقق</a></nav></div>'+
 '<div class="bs-detail-card" id="bs-compare"><h3>Reference vs actual model / المرجع والمجسم الفعلي</h3><p class="bs-detail-note">Visual review pending. The concept and actual model are shown separately. / المطابقة البصرية قيد المراجعة؛ المرجع والمجسم معروضان بصورة مستقلة.</p><div class="bs-detail-grid">'+(reference?img(reference,'Original concept reference / الصورة التصورية الأصلية'):'<figure><figcaption>No separate reference recorded / لا يوجد مرجع مستقل موثق</figcaption></figure>')+img(actual,'Actual default model / المجسم الافتراضي الفعلي')+'</div></div>'+
 '<div class="bs-detail-card" id="bs-description"><h3>Description & application / الوصف والاستخدام</h3><p>'+esc(descText)+'</p><p>'+esc(application[0])+'</p><p lang="ar" dir="rtl">'+esc(application[1])+'</p><div class="bs-detail-meta"><span>'+esc(f.category)+'</span>'+(mounts?'<span>'+esc(mounts)+'</span>':'')+'<span>Concept geometry / مجسم تصوري</span></div></div>'+
 '<div class="bs-detail-card" id="bs-dimensions"><h3>Dimensions & parameters / الأبعاد والبارامترات</h3><p>Measured default export envelope (X × Y × Z): '+(dimensions?'<span data-bs-mm-envelope="'+esc(dimensions.join(','))+'">'+esc(dimensions.map(fnum).join(' × ')+' mm')+'</span>':'NOT TESTED')+'. / الأبعاد الكلية المقاسة من هندسة التصدير الافتراضية.</p><p>Control values below are read from the generator, not from Neufert or a building code. Units follow the original control label; the envelope is not a required clearance. / قيم المولد وليست أبعاداً معتمدة من مرجع هندسي.</p>'+(rows?'<div class="bs-detail-table"><table><thead><tr><th>Parameter / البارامتر</th><th>Default</th><th>Min</th><th>Max</th><th>Step</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>No numeric control values captured / لم تُلتقط قيم رقمية.</p>')+'</div>'+
 '<div class="bs-detail-card" id="bs-verification"><h3>Verification / حالة التحقق</h3><div class="bs-verification"><div><small>Mesh audit / فحص المجسم</small><strong>'+esc(record.technicalDefault)+'</strong></div><div><small>Visual / المطابقة البصرية</small><strong>'+esc(record.visual)+'</strong></div><div><small>Revit / ريفيت</small><strong>'+esc(record.revit)+'</strong></div></div><p class="bs-detail-note">Concept geometry; no fabrication, engineering or code certification. / مجسم تصوري غير معتمد للتصنيع أو التنفيذ الهندسي.</p><details><summary>Technical evidence / تفاصيل التحقق</summary><p>'+esc(formats||'Export structure results not recorded')+'</p><ul>'+reasons+'</ul><p class="bs-revision">Source revision: '+esc(revision||'not recorded')+'</p></details></div></section>';
}
function enrich(html,section){
 assert(!html.includes('id="bs-family-details"'),'Already enriched');
 // Both the main generators and interior variants use the brand as their single home link.
 html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,header=>{
   const trimmed=header.replace(/<a\b[^>]*class="bs-brand-return"[^>]*>[\s\S]*?<\/a>/gi,'');
   if(trimmed.includes('class="bs-brand-home"'))return trimmed;
   return trimmed.replace(/<img\b[^>]*brand-logo\.webp[^>]*>/i,img=>'<a class="bs-brand-home" href="../../index.html" aria-label="BIM Specialist · Library">'+img+'</a>');
 });
 const css='<link rel="stylesheet" href="../../assets/family-details.css"><link rel="stylesheet" href="../../assets/site-language.css"><link rel="stylesheet" href="../../assets/visual.css"><script defer src="../../assets/visual.js"></script><script src="../../assets/site-language-data.js" defer></script><script src="../../assets/site-language.js" defer></script><script src="../../assets/site-settings.js" defer></script>';section+='<script src="../../assets/material-bridge.js" defer></script><script src="../../assets/family-workspace.js" defer></script><script src="../../assets/family-units.js" defer></script><script src="../../assets/site-language-mount.js" defer></script>';
 if(/<\/head>/i.test(html))html=html.replace(/<\/head>/i,css+'</head>');
 else if(/<header\b/i.test(html))html=html.replace(/<header\b/i,css+'<header');
 else throw Error('Page header missing');
 const re=/<\/body\s*>/i;if(re.test(html))return html.replace(re,()=>section+'</body>');
 if(/<\/html\s*>/i.test(html))return html.replace(/<\/html\s*>/i,()=>section+'</html>');
 return html+'\n'+section;
}
function main(){
 const catalog=JSON.parse(fs.readFileSync('families.json','utf8')),designs=catalog.flatMap(f=>f.variants||[f]);
 const index=JSON.parse(fs.readFileSync('quality-reports/design-review-index.json','utf8')),audit=JSON.parse(fs.readFileSync('quality-reports/release-audit.json','utf8')),desc=JSON.parse(fs.readFileSync('scripts/reference-functions.json','utf8'));
 const records=new Map(index.records.map(x=>[x.id,x])),audits=new Map(audit.families.map(x=>[x.id,x]));
 assert.equal(new Set(designs.map(f=>f.id)).size,designs.length);assert.equal(records.size,designs.length);
 for(const f of designs){const record=records.get(f.id);assert(record,f.id+' missing review record');assert(fs.existsSync(f.preview),f.id+' missing actual cover');if(record.reference?.path)assert(fs.existsSync(record.reference.path),f.id+' missing reference');const html=fs.readFileSync(f.url,'utf8'),section=render(f,record,audits.get(f.id),desc,record.sourceCommit);fs.writeFileSync(f.url,enrich(html,section));}
 const queue=index.records.slice().sort((a,b)=>a.priority.localeCompare(b.priority)||(b.rectangularCandidates||0)-(a.rectangularCandidates||0)||(b.overlapCandidates||0)-(a.overlapCandidates||0));
 fs.writeFileSync('quality-reports/visual-review-queue.json',JSON.stringify({catalogCards:catalog.length,actualDesigns:designs.length,approvedVisual:0,note:'Automated inventory only. Visual inspection and per-feature evidence are required before PASS.',records:queue},null,2));
 console.log('Enriched '+designs.length+' design pages from '+catalog.length+' catalog cards; visual review queue created');
}
if(require.main===module)main();module.exports={render,enrich};