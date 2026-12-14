'use strict';
// Cloudflare preview staging only. The GitHub Pages release and its original ZIP remain unchanged.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const stage=path.resolve(process.argv[2]||'_site'),mode=process.argv[3]||'verify';
const publisher='pub-5386218928692257';
const meta='<meta name="google-adsense-account" content="ca-'+publisher+'">';
const ads='google.com, '+publisher+', DIRECT, f08c47fec0942fa0\n';
const index=path.join(stage,'index.html');
let html=fs.readFileSync(index,'utf8');
assert(/<\/head>/i.test(html),'Home page head missing');
if(!html.includes(meta)){assert(!/name=["']google-adsense-account["']/i.test(html),'Existing publisher must be reviewed');html=html.replace(/<\/head>/i,meta+'</head>');fs.writeFileSync(index,html);}
fs.writeFileSync(path.join(stage,'ads.txt'),ads);
assert.equal(fs.readFileSync(path.join(stage,'ads.txt'),'utf8'),ads);
assert(fs.readFileSync(index,'utf8').includes(meta));
if(mode==='verify'){console.log('AdSense verification prepared; no ad script loaded.');process.exit(0);}
assert.equal(mode,'r2');
const key=process.argv[4],zip=path.join(stage,'downloads','BIM-Specialist-Offline.zip');
assert(/^offline\/[0-9a-f]{64}\.zip$/.test(key),'Invalid content-addressed key');
assert(fs.existsSync(zip),'Original archive missing');
// Only called after independent S3 round-trip checksum verification in CI.
const worker=`export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname!=='/downloads/BIM-Specialist-Offline.zip')return env.ASSETS.fetch(request);
    if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
    if(!env.OFFLINE_LIBRARY)return new Response('Download temporarily unavailable',{status:503});
    const key=${JSON.stringify(key)};
    const object=request.method==='HEAD'?await env.OFFLINE_LIBRARY.head(key):await env.OFFLINE_LIBRARY.get(key);
    if(!object)return new Response('Download temporarily unavailable',{status:503});
    const headers=new Headers({'Content-Type':'application/zip','Content-Disposition':'attachment; filename="BIM-Specialist-Offline.zip"','Content-Length':String(object.size),'ETag':object.httpEtag,'Cache-Control':'public, max-age=3600'});
    return new Response(request.method==='HEAD'?null:object.body,{headers});
  }
};\n`;
assert(!fs.existsSync(path.join(stage,'_worker.js')),'Existing Worker must be reviewed');
assert(!fs.existsSync(path.join(stage,'_routes.json')),'Existing route configuration must be reviewed');
fs.writeFileSync(path.join(stage,'_worker.js'),worker);
fs.writeFileSync(path.join(stage,'_routes.json'),JSON.stringify({version:1,include:['/downloads/BIM-Specialist-Offline.zip'],exclude:[]})+'\n');
// Preserve local validated archive outside the deployable asset tree.
const backup=path.resolve(process.env.RUNNER_TEMP||path.dirname(stage),'BIM-Specialist-Offline-'+key.split('/')[1]);
assert(!fs.existsSync(backup),'Backup already exists');
fs.copyFileSync(zip,backup);assert.equal(fs.statSync(backup).size,fs.statSync(zip).size);
fs.unlinkSync(zip);console.log('R2 route prepared; original archive retained outside stage.');
