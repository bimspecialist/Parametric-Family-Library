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
const old='href="downloads/BIM-Specialist-Offline.zip"';
assert.equal(html.split(old).length,2,'Expected exactly one existing offline download link');
html=html.replace(old,'href="'+url+'"');
fs.writeFileSync(home,html);
assert(html.includes(url));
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
console.log('PASS Render staged catalog, links, static assets, AdSense metadata and external offline download.');
JS

node scripts/render-public-pages.cjs _site
