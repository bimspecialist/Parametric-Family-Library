const fs=require('fs'),path=require('path')
const url=(p,t)=>'data:image/'+t+';base64,'+fs.readFileSync('assets/'+p).toString('base64')
const textures=Object.fromEntries(['WoodFloor007','WoodFloor021','Marble001','Marble006','Concrete034','Fabric026','Leather001','Grass001','Tiles020','PavingStones036','Bricks030','Wood051'].map(k=>[k,url('material-bundled/'+k+'.jpg','jpeg')]))
const code=require('esbuild').buildSync({entryPoints:['assets/space.js'],write:false,bundle:true,minify:true,format:'iife'}).outputFiles[0].text
const html=fs.readFileSync('assets/space.html','utf8').replace('LOGO_SRC',url('brand-logo.webp','webp')).replace('/*APP*/',()=> 'const finishes='+JSON.stringify(textures)+';'+code.replaceAll('</script','<\\/script'))
fs.writeFileSync(path.join(process.argv[2]||'_site','space-studio.html'),html+'<!--'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'-->')
