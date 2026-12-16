'use strict';
const http=require('node:http'),crypto=require('node:crypto');
const ORIGIN='https://bim-specialist-library.onrender.com';
const allowed=new Set(['invalid','challenge','rate','busy','unavailable']);
function makeServer({endpoint=process.env.GOOGLE_CONTACT_WEB_APP_URL,upstream=fetch}={}){
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint||''))throw Error('Missing valid Apps Script deployment URL');
 // Bounded process-local controls: no personal addresses or message contents stored.
 const key=crypto.randomBytes(32), rates=new Map(), consumed=new Map();
 let windowStart=Date.now(),calls=0,active=0;
 const digest=value=>crypto.createHmac('sha256',key).update(value).digest('hex');
 const now=()=>Date.now();
 function sweep(map){for(const [k,v] of map)if(v.until<=now())map.delete(k)}
 function rate(){if(now()-windowStart>=60000){windowStart=now();calls=0}return ++calls<=90}
 function emailRate(email){sweep(rates);const k=digest(email.trim().toLowerCase());let v=rates.get(k);
  if(!v){if(rates.size>=2000)return false;v={count:0,until:now()+600000};rates.set(k,v)}return ++v.count<=5}
 function consume(token){sweep(consumed);const k=digest(token);if(consumed.has(k)||consumed.size>=4000)return false;consumed.set(k,{until:now()+900000});return true}
 return http.createServer(async(req,res)=>{
  const origin=req.headers.origin;
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin','Referrer-Policy':'no-referrer'};
  if(origin===ORIGIN){headers['Access-Control-Allow-Origin']=ORIGIN;headers['Access-Control-Allow-Methods']='POST, OPTIONS';headers['Access-Control-Allow-Headers']='Content-Type';headers['Access-Control-Max-Age']='600'}
  function reply(status,body){if(res.destroyed||res.writableEnded)return;res.writeHead(status,headers);res.end(status===204?'':JSON.stringify(body))}
  if(req.url==='/healthz'&&req.method==='GET')return reply(200,{ok:true});
  if(!['/api/challenge','/api/contact'].includes(req.url))return reply(404,{ok:false,code:'invalid'});
  if(origin!==ORIGIN)return reply(403,{ok:false,code:'invalid'});
  if(req.method==='OPTIONS')return reply(204,null);
  if(req.method!=='POST'||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(405,{ok:false,code:'invalid'});
  if(!rate()||active>=8)return reply(429,{ok:false,code:'rate'});
  active++;
  try{
   let total=0;const chunks=[];
   for await(const chunk of req){total+=chunk.length;if(total>24000){reply(413,{ok:false,code:'invalid'});req.resume();return}chunks.push(chunk)}
   let data;try{data=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return reply(400,{ok:false,code:'invalid'})}
   if(!data||typeof data!=='object'||Array.isArray(data))return reply(400,{ok:false,code:'invalid'});
   const action=req.url==='/api/challenge'?'challenge':'contact';
   let body={action};
   if(action==='contact'){
    const sizes={name:100,email:254,subject:150,message:4000,token:80,answer:10,website:150};
    for(const [k,n] of Object.entries(sizes)){
     if(typeof data[k]!=='string'||data[k].length>n)return reply(400,{ok:false,code:'invalid'});
     body[k]=data[k];
    }
    if(data.privacy!==true||body.website||!body.name.trim()||!body.subject.trim()||!body.message.trim()||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(body.email)||/[\r\n]/.test(body.name+body.email+body.subject)||!/^[0-9a-f-]{36}$/i.test(body.token))return reply(400,{ok:false,code:'invalid'});
    if(!/^\d{1,2}$/.test(body.answer.trim()))return reply(400,{ok:false,code:'invalid'});
    if(!emailRate(body.email))return reply(429,{ok:false,code:'rate'});
    if(!consume(body.token))return reply(409,{ok:false,code:'challenge'});
    body.privacy=true;
   }
   const r=await upstream(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'follow',signal:AbortSignal.timeout(25000)});
   if(!r.ok||!/^application\/json\b/i.test(r.headers.get('content-type')||''))return reply(502,{ok:false,code:action==='contact'?'unknown':'unavailable'});
   const text=await r.text();if(text.length>4096)return reply(502,{ok:false,code:action==='contact'?'unknown':'unavailable'});
   const result=JSON.parse(text);
   if(action==='challenge'&&result.ok===true&&/^[0-9a-f-]{36}$/i.test(result.token||'')&&/^\d{1,2} \+ \d{1,2} = \?$/.test(result.question||''))return reply(200,{ok:true,token:result.token,question:result.question});
   if(action==='contact'&&result.ok===true&&/^BIM-[A-F0-9]{8}$/.test(result.id||''))return reply(200,{ok:true,id:result.id});
   if(result.ok===false&&allowed.has(result.code))return reply(200,{ok:false,code:result.code});
   return reply(502,{ok:false,code:action==='contact'?'unknown':'unavailable'});
  }catch{return reply(502,{ok:false,code:req.url==='/api/contact'?'unknown':'unavailable'})}finally{active--}
 });
}
if(require.main===module)makeServer().listen(Number(process.env.PORT)||10000,'0.0.0.0');
module.exports={makeServer};
