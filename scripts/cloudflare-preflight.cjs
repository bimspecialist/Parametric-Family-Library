'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'_site'),limit=25*1024*1024,maxFiles=20000;
if(!fs.existsSync(root)||!fs.statSync(root).isDirectory()){console.error('Missing staged release: '+root);process.exit(2);}
let count=0,bytes=0;const oversized=[],symlinks=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name),rel=path.relative(root,p).split(path.sep).join('/');if(entry.isSymbolicLink()){symlinks.push(rel);continue;}if(entry.isDirectory()){walk(p);continue;}if(entry.isFile()){const n=fs.statSync(p).size;count++;bytes+=n;if(n>limit)oversized.push({path:rel,bytes:n});}}}
walk(root);const report={root,files:count,bytes,limits:{files:maxFiles,bytesPerFile:limit},oversized,symlinks,pass:count<=maxFiles&&oversized.length===0&&symlinks.length===0&&fs.existsSync(path.join(root,'index.html'))};console.log(JSON.stringify(report,null,2));if(!report.pass)process.exitCode=1;
