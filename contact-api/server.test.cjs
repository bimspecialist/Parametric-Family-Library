'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{makeServer}=require('./server.cjs');
test('native contact proxy: CORS, validation, challenge, successful and ambiguous responses',async()=>{
 const origin='https://bim-specialist-library.onrender.com',token='12345678-1234-1234-1234-123456789abc';let count=0,broken=false;
 const server=makeServer({endpoint:'https://script.google.com/macros/s/MOCK/exec',upstream:async(url,opts)=>{count++;const x=JSON.parse(opts.body);assert.equal(opts.redirect,'follow');assert(!('to' in x));if(broken)throw Error('timeout');return new Response(JSON.stringify(x.action==='challenge'?{ok:true,token,question:'4 + 2 = ?'}:{ok:true,id:'BIM-ABC12345'}),{headers:{'Content-Type':'application/json'}})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port,post=(p,d,o=origin)=>fetch(base+p,{method:'POST',headers:{Origin:o,'Content-Type':'application/json'},body:JSON.stringify(d)});
 try{
  assert.equal((await fetch(base+'/healthz')).status,200);
  assert.equal((await post('/api/challenge',{},'https://evil.example')).status,403);assert.equal(count,0);
  const pre=await fetch(base+'/api/contact',{method:'OPTIONS',headers:{Origin:origin}});assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),origin);
  let r=await post('/api/challenge',{});assert.deepEqual(await r.json(),{ok:true,token,question:'4 + 2 = ?'});
  assert.equal((await post('/api/contact',{})).status,400);assert.equal(count,1);
  const valid={name:'Test',email:'test@example.com',subject:'test',message:'test',privacy:true,website:'',token,answer:'6',to:'other@example.com'};
  r=await post('/api/contact',valid);assert.deepEqual(await r.json(),{ok:true,id:'BIM-ABC12345'});
  r=await post('/api/contact',valid);assert.equal(r.status,409);assert.equal(count,2,'Replay rejected before upstream');
  broken=true;r=await post('/api/contact',{...valid,token:'12345678-1234-1234-1234-123456789abd'});assert.deepEqual(await r.json(),{ok:false,code:'unknown'});
  assert.equal(count,3,'No automatic submission retry');
  broken=false;for(let i=0;i<2;i++){const token='12345678-1234-1234-1234-123456789ab'+i;assert.equal((await post('/api/contact',{...valid,token})).status,200)}
  assert.equal((await post('/api/contact',{...valid,token:'12345678-1234-1234-1234-123456789ab9'})).status,429,'Per-address limit');
 }finally{await new Promise(r=>server.close(r))}
});
