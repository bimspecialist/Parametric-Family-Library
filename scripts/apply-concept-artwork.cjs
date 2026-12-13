const fs=require('node:fs'),assert=require('node:assert/strict');
const catalog=JSON.parse(fs.readFileSync('families.json','utf8'));
const kinds=[['cover','Concept cover / الغلاف التصوري'],['use','Application scenarios / سيناريوهات الاستخدام'],['exploded','Concept assembly / تفكيك تصوري'],['parameters','Concept configuration / تكوين تصوري']];
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
let count=0;
for(const f of catalog){
 const files=kinds.map(([k])=>'artwork/'+f.id+'/'+k+'.webp'),present=files.map(p=>fs.existsSync(p));
 if(!present.some(Boolean))continue;
 assert(present.every(Boolean),f.id+' incomplete artwork set');
 for(const p of files){const b=fs.readFileSync(p);assert(b.length>10000&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP',p+' invalid WebP')}
 let html=fs.readFileSync(f.url,'utf8');
 const section='<section class="bim-family-gallery bim-ai-artwork" aria-label="Concept artwork"><h2>Concept design illustrations / صور التصميم التصورية</h2><p>AI-generated design concepts. Appearance, components, dimensions and performance shown may differ from the downloadable model. The live generator and its controls define the actual available geometry. / صور تصورية مولدة بالذكاء الاصطناعي؛ قد تختلف التفاصيل والأبعاد عن المجسم القابل للتنزيل. اعتمد إعدادات المولد الفعلية.</p><div class="bim-gallery-grid">'+files.map((p,i)=>'<figure><a href="../../'+p+'" target="_blank" rel="noopener"><img src="../../'+p+'" alt="'+esc(f.title+' — '+kinds[i][1])+'" loading="lazy" width="1448" height="1086"></a><figcaption>'+esc(kinds[i][1])+'</figcaption></figure>').join('')+'</div></section>';
 assert(html.includes('class="bim-family-gallery"'),f.id+' missing original gallery');
 html=html.replace(/<section class="bim-family-gallery bim-ai-artwork"[\s\S]*?<\/section>/g,'');
 html=html.replace('<section class="bim-family-gallery"',section+'<section class="bim-family-gallery"');
 fs.writeFileSync(f.url,html);
 f.conceptArtwork=false;f.artwork=Object.fromEntries(kinds.map(([k],i)=>[k,files[i]]));assert(f.preview.startsWith('covers/'),f.id+' actual cover missing');count++;console.log('PASS concept artwork paths',f.id);
}
fs.writeFileSync('families.json',JSON.stringify(catalog,null,2)+'\n');
console.log('Actual concept artwork sets included: '+count+' / '+catalog.length);
