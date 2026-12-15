#!/usr/bin/env bash
set -euo pipefail
# Fixed, previously validated public release. No cloud credentials needed in Render.
TAG=render-library-2026-12-14-3480280
SHA=a36bbc427969d36812899f4d4d08ada6a940623265fedd7dbfb0482d75fc459b
URL="https://github.com/bimspecialist/Parametric-Family-Library/releases/download/$TAG/BIM-Specialist-Offline.zip"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
curl --fail --location --silent --show-error --retry 3 --connect-timeout 20 --max-time 600 "$URL" -o "$WORK/library.zip"
printf '%s  %s\n' "$SHA" "$WORK/library.zip" | sha256sum -c -
unzip -tq "$WORK/library.zip"
test ! -e _site || { echo 'Refusing to overwrite an existing _site'; exit 1; }
mkdir _site
unzip -q "$WORK/library.zip" -d _site
node scripts/cloudflare-commercial-stage.cjs _site verify
node - "$URL" <<'JS'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const url=process.argv[2],base=path.resolve('_site'),home=path.join(base,'index.html');
let html=fs.readFileSync(home,'utf8');
// Remove only the full-library offline download UI, not individual model exports.
const offlineAnchor='<a id="offline" class="offline" href="downloads/BIM-Specialist-Offline.zip" download>Download offline ZIP</a>';
const offlineHandler="$('offline').textContent=tr('Download offline ZIP','تحميل المكتبة ZIP');$('offline').hidden=location.protocol==='file:';";
assert.equal(html.split(offlineAnchor).length,2,'Expected exactly one existing offline download button');
assert.equal(html.split(offlineHandler).length,2,'Expected exactly one existing offline button localization handler');
html=html.replace(offlineAnchor,'').replace(offlineHandler,'');
fs.writeFileSync(home,html);
assert(!html.includes('id="offline"'),'Full-library offline button remains');
assert(!html.includes("$('offline')"),'Orphaned offline UI handler remains');
assert(!html.includes('BIM-Specialist-Offline.zip')&&!html.includes(url),'Public full-library download link remains');
assert(html.includes('name="google-adsense-account" content="ca-pub-5386218928692257"'));
assert(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),'Live ad script must not be injected');
assert(fs.existsSync(path.join(base,'ads.txt')));
for(const name of ['material-studio.html','space-studio.html','custom-family.html','families.json'])assert(fs.existsSync(path.join(base,name)),name);
const catalog=JSON.parse(fs.readFileSync(path.join(base,'families.json'),'utf8'));
assert(catalog.length>=200);
for(const item of catalog.flatMap(f=>f.variants||[f]))for(const key of ['url','preview'])assert(fs.existsSync(path.join(base,item[key])),item[key]);
for(const item of catalog)assert(fs.existsSync(path.join(base,item.preview)),item.preview);
assert(!fs.existsSync(path.join(base,'downloads','BIM-Specialist-Offline.zip')),'Large archive must not be served by Render');
assert(!fs.existsSync(path.join(base,'_worker.js')),'Cloudflare runtime must not be published');
console.log('PASS Render staged catalog, links, static assets, AdSense metadata, no public full-library ZIP button.');
JS

node scripts/render-public-pages.cjs _site

# Apply presentation-only changes to every generated design in the pinned archive.
node - <<'JS'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.resolve('_site');
const catalog=JSON.parse(fs.readFileSync(path.join(base,'families.json'),'utf8'));
const designs=catalog.flatMap(f=>f.variants||[f]);
const target=new Set(designs.map(f=>path.resolve(base,f.url)));
assert.equal(target.size,designs.length,'Duplicate catalog route');
let changed=0,verified=0;
for(const p of target){
 assert(p.startsWith(base+path.sep)&&fs.existsSync(p),p);
 let h=fs.readFileSync(p,'utf8');
 const start='<div class="bs-detail-card" id="bs-sources"><h3>Design sources & requirements';
 const end='<h3>Verification / حالة التحقق</h3>';
 if(h.includes(start)){
   const a=h.indexOf(start),b=h.indexOf(end,a);
   assert(b>a&&h.indexOf(start,a+1)===-1,p+' unexpected source markup');
   h=h.slice(0,a)+'<div class="bs-detail-card" id="bs-verification">'+h.slice(b);
   const old='<a href="#bs-sources">Sources / المصادر</a>';
   assert.equal(h.split(old).length,2,p+' source navigation');
   h=h.replace(old,'<a href="#bs-verification">Verification / حالة التحقق</a>');
   fs.writeFileSync(p,h);changed++;
 }
 assert(!/Design sources\s*(?:&amp;|&)\s*requirements|id="bs-sources"|href="#bs-sources"/i.test(h),p+' stale source section');
 assert(h.includes('id="bs-verification"')&&h.includes('class="bs-verification"')&&h.includes('Technical evidence'),p+' verification lost');
 for(const id of ['bs-family-details','bs-compare','bs-description','bs-dimensions'])assert(h.includes('id="'+id+'"'),p+' missing '+id);
 verified++;
}
function walk(d){for(const x of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,x.name);if(x.isDirectory())walk(p);else if(x.isFile()&&p.endsWith('.html')){const h=fs.readFileSync(p,'utf8');assert(!/<h[1-6][^>]*>\s*Design sources\s*(?:&amp;|&)\s*requirements/i.test(h),p+' unexpected legacy public heading');}}}
walk(base);
console.log('PASS removed design sources from '+changed+' pages; verified '+verified+' catalog design routes; retained verification, descriptions and dimensions.');
JS
