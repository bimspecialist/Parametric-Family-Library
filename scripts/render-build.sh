#!/usr/bin/env bash
set -euo pipefail
# Only explicitly promoted, checksum-pinned releases are served.
PIN="$(node -e 'const m=require("./scripts/render-release.json");if(!/^render-library-[A-Za-z0-9._-]+$/.test(m.tag)||!/^[a-f0-9]{64}$/.test(m.sha256)||!/^[a-f0-9]{40}$/.test(m.sourceCommit))throw Error("Invalid release manifest");process.stdout.write(m.tag+" "+m.sha256)')"
read -r TAG SHA <<< "$PIN"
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

# Metadata, navigation, original guidance, and catalog completeness.
npm install --no-save --no-package-lock --no-audit --no-fund esbuild@0.25.10 three@0.180.0
node scripts/render-space-optimized.cjs _site
node scripts/render-release-quality.cjs _site

# Track rights separately from geometry and verify bundled texture integrity.
node scripts/render-asset-register.cjs _site

# Search Console verification is public metadata, not a credential.
# Keep it in every promoted release; preserve existing AdSense verification.
node - <<'JS'
const fs=require('node:fs'),assert=require('node:assert/strict');
const p='_site/index.html',token="-i4jAMVdaTflk_umnPm5NRQEIzhF9HLPTMTNqzYUUT8";
const tag='<meta name="google-site-verification" content="'+token+'" />';
let h=fs.readFileSync(p,'utf8');
assert.equal((h.match(/<\/head\s*>/gi)||[]).length,1,'Expected one closing head');
const head=h.match(/<head\b[^>]*>[\s\S]*?<\/head\s*>/i);
assert(head,'Missing HTML head');
assert(!/name\s*=\s*["']google-site-verification["']/i.test(head[0]),'Existing Search Console tag requires review');
h=h.replace(/<\/head\s*>/i,tag+'\n</head>');
fs.writeFileSync(p,h);
assert(h.match(/<head\b[^>]*>[\s\S]*?<\/head\s*>/i)[0].includes(tag));
assert(h.includes('name="google-adsense-account" content="ca-pub-5386218928692257"'));
console.log('PASS Search Console ownership metadata in homepage head; AdSense metadata preserved.');
JS


# Do not expose the project's repository or alternate GitHub Pages address in the Render release.
# Scan generated HTML, scripts, styles, metadata and public documentation, not only the catalog.
node - <<'JS'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.resolve('_site');
const ownRepo=/(?:bimspecialist\s*\/\s*parametric-family-library|bimspecialist\.github\.io|github\.com\/bimspecialist(?:\/|["'\s?#<]|$))/i;
const navLabels=/>\s*(?:Open project repository|Project repository|Public issue tracker(?: \(if available\))?|فتح مستودع المشروع|مستودع المشروع|打开项目代码库|项目代码库|Abrir repositorio|Repositorio del proyecto)\s*</i;
function decode(s){return s.replace(/\\u002f|\\x2f|\\\//gi,'/').replace(/\\u002e|\\x2e/gi,'.').replace(/&#(?:x2f|47);/gi,'/').replace(/&#(?:x2e|46);/gi,'.').replace(/%2f/gi,'/').replace(/%2e/gi,'.').replace(/%3a/gi,':');}
let files=0,html=0;const violations=[];
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.isFile()&&/\.(?:html?|js|mjs|cjs|json|css|md|txt|svg|xml|map)$/i.test(e.name)){files++;if(/\.html?$/i.test(e.name))html++;const s=decode(fs.readFileSync(p,'utf8'));const hit=s.match(ownRepo)||(/\.html?$/i.test(e.name)&&s.match(navLabels));if(hit)violations.push(path.relative(base,p)+': '+hit[0]);}}}
walk(base);
assert(html>=704,'Expected full design-page inventory');
assert.equal(violations.length,0,'Public repository references remain:\n'+violations.slice(0,50).join('\n'));
console.log('PASS no project GitHub repository URL or repository-navigation labels in '+html+' HTML pages and '+files+' total text assets; internal build archive URL not published.');
JS
