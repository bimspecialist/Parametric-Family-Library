const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:950}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'_site','space-studio.html')).href)
 const click=id=>p.click('#'+id)
 assert.equal(await p.locator('#items button').count(),16)
 await click('new');await click('draw')
 const c=p.locator('canvas'),box=await c.boundingBox()
 await c.click({position:{x:210,y:320}});await c.click({position:{x:420,y:320}})
 assert(+await p.inputValue('#w')>0)
 await click('view3');await p.locator('#items button').first().click()
 await p.fill('#w','3.5');await p.press('#w','Tab');await click('turn')
 await p.locator('#samples button').nth(2).click()
 await click('copy');await click('del');await click('undo');await click('redo')
 const get=async id=>{const [dl]=await Promise.all([p.waitForEvent('download'),click(id)]);return fs.readFileSync(await dl.path())}
 const data=JSON.parse(await get('save'));assert.equal(data.list.length,2);assert.equal(data.list[1].w,3.5);assert.equal(data.list[1].m,2);assert.equal(data.list[1].a,90)
 await click('new');await p.setInputFiles('#file',{name:'Space.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('2 '))
 assert.deepEqual(JSON.parse(await get('save')),data)
 assert((await get('png')).length>1000)
 await click('new');await p.locator('#items button').first().click()
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width/2+100,box.y+box.height/2,{steps:4});await p.mouse.up()
 assert(+await p.inputValue('#x')>0)
 for(let width of [320,390,768,1024,1440]){await p.setViewportSize({width,height:850});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width))}
 assert.deepEqual(errors,[]);console.log('PASS wall, placement, dimensions, finishes, undo/redo, JSON roundtrip, PNG, drag, layouts')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
