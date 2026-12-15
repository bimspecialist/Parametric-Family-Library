'use strict';
// Render staging only. Never alter generator geometry, controls, exports or reference artwork.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base=path.resolve(process.argv[2]||'_site'),origin='https://bim-specialist-library.onrender.com/';
const catalog=JSON.parse(fs.readFileSync(path.join(base,'families.json'),'utf8'));
const designs=catalog.flatMap(f=>(f.variants||[f]).map(v=>({...v,category:v.category||f.category||'Other',parentTitle:f.title})));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const filename=p=>{assert(typeof p==='string'&&p.length&&/^[a-zA-Z0-9._/-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').includes('..'),'Unsafe public path '+p);return path.join(base,p);};
const read=p=>fs.readFileSync(filename(p),'utf8'),write=(p,s)=>fs.writeFileSync(filename(p),s);
const url=p=>new URL(p==='index.html'?'':p,origin).href;
const same=new Set(designs.map(d=>d.url));assert.equal(same.size,designs.length);
const sitePages={
 'index.html':['BIM Specialist | Parametric Family Library','Browse the BIM Specialist engineering design catalog. Configure conceptual 3D models, inspect dimensions and reference views, and choose a supported export format.'],
 'about.html':['About BIM Specialist','Learn what the BIM Specialist library provides, how conceptual models differ from native Revit families, and how custom design requests work.'],
 'privacy.html':['Privacy notice | BIM Specialist','How BIM Specialist handles browser preferences, hosting, contact messages, advertising choices and privacy inquiries.'],
 'terms.html':['Terms of use | BIM Specialist','Review access, asset rights, engineering limits and the conditions for requesting custom design work.'],
 'contact.html':['Contact BIM Specialist','Send a private support inquiry, report a broken model or link, or request a quotation for custom BIM concept design.'],
 'custom-family.html':['Custom family brief | BIM Specialist','Prepare a local parametric model design brief, record requirements and use the contact form to request a quotation.'],
 'material-studio.html':['Material Studio | BIM Specialist','Edit materials for imported or generated mesh assemblies, inspect individual components, and save or export the supported visualization formats.'],
 'space-studio.html':['Space Studio | BIM Specialist','Arrange catalog furniture and building elements in a concept layout, inspect 2D and 3D views, and save a project or export GLB and PNG.'],
 'knowledge.html':['BIM Knowledge Center | BIM Specialist','Practical guides for the library: units, model selection, IFC and mesh exchange, materials, space planning, verification and troubleshooting.'],
 'asset-rights.html':['Asset rights and provenance | BIM Specialist','Understand the separate rights status of original geometry, concept artwork, bundled CC0 textures and user-provided files.'],
 'catalog-index.html':['All model pages | BIM Specialist','A text index of the released catalog and its design variants, organized by category with direct links to their model generators.']
};
const navItems=[
 ['index.html','Library','المكتبة','资源库','Biblioteca'],
 ['catalog-index.html','All models','جميع التصاميم','全部模型','Todos los modelos'],
 ['knowledge.html','Guides','الأدلة','指南','Guías'],
 ['about.html','About','عن الموقع','关于','Acerca de'],
 ['privacy.html','Privacy','الخصوصية','隐私','Privacidad'],
 ['terms.html','Terms','الشروط','条款','Condiciones'],
 ['asset-rights.html','Asset rights','حقوق الأصول','资源权利','Derechos'],
 ['contact.html','Contact','تواصل','联系','Contacto']
];
const css='.bs-release-nav{position:static!important;transform:none!important;display:flex!important;flex-wrap:wrap;justify-content:center;gap:8px 16px;margin:16px 0 0;padding:16px;background:var(--surface,#fff);color:var(--fg,#102941);border-top:1px solid var(--edge,#91a8ba);font:14px system-ui,sans-serif;white-space:normal;box-sizing:border-box}.bs-release-nav a{background:transparent;color:var(--key,#075e91);border:0;padding:6px;text-decoration:underline;text-underline-offset:3px}.bs-release-nav a:focus-visible{outline:2px solid currentColor;outline-offset:2px}';
const rel=(from,to)=>path.posix.relative(path.posix.dirname(from),to)||'index.html';
const nav=from=>'<div class="bs-release-nav" role="navigation" aria-label="BIM Specialist information" data-no-localize>'+navItems.map(([u,...labels])=>'<a href="'+esc(rel(from,u))+'" data-bs-nav-labels="'+esc(JSON.stringify(labels))+'">'+esc(labels[0])+'</a>').join('')+'</div><script>(function(){function apply(){let p={primary:"en",secondary:""};try{p={...p,...JSON.parse(localStorage.getItem("bim-site-language-v2")||"null")}}catch{}const l=["en","ar","zh","es"],q=new URLSearchParams(location.search);if(q.has("lang"))p.primary=q.get("lang");if(q.has("lang2"))p.secondary=q.get("lang2");for(const a of document.querySelectorAll("[data-bs-nav-labels]")){const t=JSON.parse(a.dataset.bsNavLabels),i=Math.max(0,l.indexOf(p.primary)),j=l.indexOf(p.secondary);a.textContent=t[i]+(j>=0&&j!==i?" / "+t[j]:"");const u=new URL(a.href,location.href);u.searchParams.set("lang",l[i]);u.searchParams.set("lang2",j>=0&&j!==i?l[j]:"");a.href=u.href;}}apply();document.addEventListener("change",()=>queueMicrotask(apply));})();</script>';
function shell(title,body){return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/visual.css"><style>body{margin:0;background:var(--paper,#edf2f8);color:var(--fg,#102941);font:16px/1.6 system-ui,sans-serif}main{max-width:1100px;padding:24px;margin:auto}article{background:var(--surface,#fff);padding:20px;border-radius:12px;border:1px solid var(--edge,#c6d6e2)}h1{line-height:1.2}h2{margin-top:24px}a{color:var(--key,#075e91)}ul{padding-inline-start:22px}.bs-catalog-text{columns:2;column-gap:32px}.bs-catalog-text li{break-inside:avoid;padding:4px 0;overflow-wrap:anywhere}@media(max-width:680px){main{padding:12px}.bs-catalog-text{columns:1}}</style></head><body><main>'+body+'</main></body></html>';}
const groups=new Map();
for(const d of designs){assert(fs.existsSync(filename(d.url)),d.url);assert(fs.existsSync(filename(d.preview)),d.preview);if(!groups.has(d.category))groups.set(d.category,[]);groups.get(d.category).push(d);}
write('catalog-index.html',shell('All model pages | BIM Specialist','<article><h1>All model pages / جميع التصاميم</h1><p>This text index lists '+designs.length+' released design routes, including variants. It is not a count of independently verified native Revit families. Use the individual generator to inspect actual geometry and documented review status.</p><p lang="ar" dir="rtl">فهرس نصي لصفحات التصاميم المنشورة بما فيها المتغيرات. راجع المجسم الفعلي وحالة التحقق في كل صفحة.</p><p><a href="index.html">Interactive catalog</a> · <a href="knowledge.html">How to use a model</a></p>'+[...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,ds])=>'<section><h2>'+esc(k)+' ('+ds.length+')</h2><ul class="bs-catalog-text">'+ds.map(d=>'<li><a href="'+esc(d.url)+'">'+esc(d.title||d.parentTitle||d.id)+'</a>'+(d.ar?' <span lang="ar" dir="rtl">'+esc(d.ar)+'</span>':'')+'</li>').join('')+'</ul></section>').join('')+'</article>'));
write('404.html',shell('Page not found | BIM Specialist','<article><h1>Page not found / الصفحة غير موجودة</h1><p>The requested address may have moved or may be incorrect. Return to the catalog or report a broken link.</p><p><a href="/">Open the library</a> · <a href="/contact.html">Report a broken link</a></p></article>'));
function headEdit(h,fn){
 if(/<head(?:\s[^>]*)?>/i.test(h)){const m=h.match(/<head(?:\s[^>]*)?>[\s\S]*?<\/head\s*>/i);assert(m,'Unclosed explicit head');return h.slice(0,m.index)+fn(m[0],true)+h.slice(m.index+m[0].length);}
 // The older Space Studio and some generators use an implicit HTML head.
 const m=h.match(/<html(?:\s[^>]*)?>/i);assert(m,'Missing HTML tag');const start=m.index+m[0].length;
 const b=h.slice(start).search(/<(?:body|header|main)\b/i);assert(b>=0,'Cannot locate implicit head');
 return h.slice(0,start)+fn(h.slice(start,start+b),false)+h.slice(start+b);
}
function addHead(h,part){return headEdit(h,(s,explicit)=>explicit?s.replace(/<\/head\s*>/i,()=>part+'</head>'):s+part);}
function stripMeta(h){return headEdit(h,s=>s.replace(/<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/gi,'').replace(/<meta\b(?=[^>]*\b(?:name|property)\s*=\s*["'](?:description|og:title|og:description|og:url|og:image|og:type|referrer)["'])[^>]*>/gi,''));}
function addFooter(h,p){if(/class=["'][^"']*\bbs-policy-nav\b/.test(h)){return h.replace(/(<nav\b[^>]*class="bs-policy-nav"[^>]*>[\s\S]*?)(<\/nav>)/i,(_all,a,b)=>a+'<a href="'+esc(rel(p,'catalog-index.html'))+'">All models / جميع التصاميم</a>'+b);}const n=nav(p);if(/<\/body\s*>/i.test(h))return h.replace(/<\/body\s*>/i,()=>n+'</body>');assert(/<\/html\s*>/i.test(h),p+' missing close html');return h.replace(/<\/html\s*>/i,()=>n+'</html>');}
const inventory=new Map();for(const [p,[title,desc]] of Object.entries(sitePages)){assert(fs.existsSync(filename(p)),p);inventory.set(p,{title,desc,image:'assets/brand-logo.webp'});}
let missingEnvelope=0,descriptionFallback=0;const descFreq=new Map(),licenseStatus={specified:0,unspecified:0};
for(const d of designs){
 const h=read(d.url),title=plain(d.title||d.parentTitle||d.id)+' | BIM Specialist';
 const block=h.match(/<div\b[^>]*id="bs-description"[^>]*>[\s\S]*?<p\b[^>]*>([\s\S]*?)<\/p>/i),intro=plain(block?.[1]||'');
 const dims=h.match(/data-bs-mm-envelope="([^"]+)"/)?.[1]?.split(',').map(Number);
 const envelope=dims?.length===3&&dims.every(Number.isFinite)?dims.map(n=>Math.round(n*100)/100).join(' × ')+' mm':null;
 if(!envelope)missingEnvelope++;if(!intro||/consult the generator controls/i.test(intro))descriptionFallback++;
 const norm=intro.toLowerCase();descFreq.set(norm,(descFreq.get(norm)||0)+1);
 const desc=[plain(d.title||d.id),intro&&intro.toLowerCase()!==plain(d.title||d.id).toLowerCase()?intro:'',envelope?'Recorded default mesh envelope: '+envelope+'.':'', 'Configure the concept model and inspect supported exports.'].filter(Boolean).join('. ').replace(/\.\./g,'.').slice(0,275);
 inventory.set(d.url,{title,desc,image:d.modelPreview&&fs.existsSync(filename(d.modelPreview))?d.modelPreview:d.preview});
 if(d.license||d.licence||d.licenseUrl)licenseStatus.specified++;else licenseStatus.unspecified++;
}
assert.equal(inventory.size,designs.length+Object.keys(sitePages).length);
let optimizedBytes=0;
for(const [p,m] of inventory){
 let h=read(p);const u=url(p),data=p==='index.html'?{'@context':'https://schema.org','@type':'WebSite',name:'BIM Specialist',url:u,description:m.desc}:{'@context':'https://schema.org','@type':'WebPage',name:m.title,url:u,description:m.desc,isPartOf:{'@type':'WebSite',name:'BIM Specialist',url:origin}};
 assert(fs.existsSync(filename(m.image)),p+' missing OG asset');
 h=stripMeta(h);h=headEdit(h,s=>s.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i,()=>'<title>'+esc(m.title)+'</title>'));
 const meta='<link rel="canonical" href="'+esc(u)+'"><meta name="description" content="'+esc(m.desc)+'"><meta name="referrer" content="strict-origin-when-cross-origin"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(m.title)+'"><meta property="og:description" content="'+esc(m.desc)+'"><meta property="og:url" content="'+esc(u)+'"><meta property="og:image" content="'+esc(url(m.image))+'"><script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
 h=addHead(h,meta+'<style>'+css+'</style>');
 h=addFooter(h,p);
 if(p==='space-studio.html'){
  // Preserve texture bytes exactly; move bundled JPEGs out of the large HTML response
  // so they can be cached independently. No change to renderer or texture scale.
  const re=/<script>const finishes=(\{[^\n]*?\});/;
  if(h.includes('<script>const finishes={')){assert(re.test(h),'Unexpected embedded texture inventory');
   h=h.replace(re,(all,json)=>{const old=JSON.parse(json),next={};for(const [k,v] of Object.entries(old)){assert(/^[A-Za-z0-9_-]+$/.test(k)&&v.startsWith('data:image/jpeg;base64,'),k);const f='assets/material-bundled/'+k+'.jpg';const a=Buffer.from(v.split(',')[1],'base64'),b=fs.readFileSync(filename(f));assert(a.equals(b),'Texture differs '+k);next[k]=f;}const replacement='<script>const finishes='+JSON.stringify(next)+';';optimizedBytes=Buffer.byteLength(all)-Buffer.byteLength(replacement);return replacement;});

  }
 }
 assert.equal((h.match(/rel="canonical"/g)||[]).length,1,p+' canonical count');
 assert(!h.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),p+' ads activated');
 write(p,h);
}
let notFound=read('404.html');notFound=addHead(notFound,'<meta name="robots" content="noindex,follow">');write('404.html',notFound);
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n');
const urls=[...inventory.keys()].map(url);assert.equal(new Set(urls).size,urls.length);
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(filename(f))).digest('hex');
const byCover=new Map();for(const d of designs){const k=sha(d.preview);byCover.set(k,(byCover.get(k)||0)+1);}
const report={catalogCards:catalog.length,designRoutes:designs.length,sitemapUrls:urls.length,missingEnvelope,descriptionFallback,sharedDescriptionGroups:[...descFreq.values()].filter(n=>n>1).length,identicalPreviewFileGroups:[...byCover.values()].filter(n=>n>1).length,licenseMetadata:licenseStatus,spaceStudioHtmlBytesSaved:optimizedBytes,disclaimer:'Duplicate text or preview bytes are screening signals only. Geometry/visual/Revit/rights approval requires separate evidence.'};
// Exclude the uncompiled source template from the public static output only.
// build-space.cjs emits space-studio.html from this template; it is not a runtime route.
const sourceTemplate='assets/space.html';
if(fs.existsSync(filename(sourceTemplate))){
 const raw=read(sourceTemplate);
 assert(raw.includes('LOGO_SRC')&&raw.includes('/*APP*/'),'Refusing to remove unexpected space template');
 assert(fs.existsSync(filename('space-studio.html')),'Compiled studio missing');
 fs.unlinkSync(filename(sourceTemplate));
 console.log('PASS excluded uncompiled Space Studio source template from published assets; source repository unchanged');
}
const otherHtml=[];function walk(d){for(const x of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,x.name);if(x.isDirectory())walk(p);else if(x.isFile()&&p.endsWith('.html')){const k=path.relative(base,p).split(path.sep).join('/');if(!inventory.has(k)&&k!=='404.html')otherHtml.push(k);}}}walk(base);report.otherHtml=otherHtml;
console.log('PASS release SEO inventory: '+JSON.stringify(report));
