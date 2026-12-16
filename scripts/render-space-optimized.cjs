'use strict';
// Rebuild only the Space Studio application bundle. Keep the tested HTML shell,
// original embedded texture inventory, model data, and every other route unchanged.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'_site'),target=path.join(root,'space-studio.html');
const html=fs.readFileSync(target,'utf8');
const start=html.indexOf('<script>const finishes=');
assert(start>=0&&html.indexOf('<script>const finishes=',start+1)<0,'Unexpected Space Studio script');
const payload=html.indexOf('};',start)+2,end=html.indexOf('</script>',payload);
assert(payload>start&&end>payload,'Cannot isolate existing studio bundle');
const old=html.slice(payload,end);
assert(old.includes('libraryPaint'),'Expected material gallery absent');
const code=require('esbuild').buildSync({entryPoints:['assets/space.js'],write:false,bundle:true,minify:true,format:'iife'}).outputFiles[0].text;
assert(code.includes('material-paging')&&code.includes('material-next')&&code.includes('libraryPaint'),'Missing paging implementation');
fs.writeFileSync(target,html.slice(0,payload)+code.replaceAll('</script','<\\/script')+html.slice(end));
console.log('PASS Space Studio optimized bundle staged; material library paginated and HTML shell preserved.');
