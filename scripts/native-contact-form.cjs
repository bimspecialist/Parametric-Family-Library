'use strict';
module.exports=function nativeContactForm(api){
 if(api!=='https://bim-specialist-contact-api.onrender.com')throw Error('Unexpected contact API origin');
 const labels={
 en:['Contact BIM Specialist','Name','Your email','Subject','Message / requirements','Verification','I have read the privacy notice.','Privacy','Send','Load verification','Preparing verification. The free service may need time to start.','Sending…','Message accepted. Reference: ','Unable to verify delivery. Your message is retained; check before sending again.','Unable to send. Review the fields and try again.','Verification expired or incorrect. Load a new question.','Please wait before sending again.','Contact temporarily unavailable. Load verification to try again.'],
 ar:['تواصل مع BIM Specialist','الاسم','بريدك الإلكتروني','الموضوع','الرسالة أو المتطلبات','التحقق','قرأت سياسة الخصوصية.','الخصوصية','إرسال','تحميل التحقق','جارٍ تجهيز التحقق. قد تحتاج الخدمة المجانية وقتاً للتشغيل.','جارٍ الإرسال…','تم قبول الرسالة. الرقم المرجعي: ','تعذر تأكيد وصول الرسالة. تم الاحتفاظ بالنص؛ تحقق قبل إعادة الإرسال.','تعذر الإرسال. راجع الحقول وحاول مجدداً.','انتهى التحقق أو الإجابة غير صحيحة. حمّل سؤالاً جديداً.','انتظر قبل إعادة الإرسال.','خدمة التواصل غير متاحة مؤقتاً. أعد تحميل التحقق.'],
 zh:['联系 BIM Specialist','姓名','电子邮箱','主题','消息或需求','验证','我已阅读隐私声明。','隐私','发送','加载验证','正在准备验证，免费服务可能需要启动时间。','正在发送…','消息已接受，编号：','无法确认送达。文本已保留，请确认后再发送。','发送失败，请检查字段并重试。','验证过期或答案错误，请加载新问题。','请稍后再发送。','联系服务暂不可用，请重新加载验证。'],
 es:['Contactar con BIM Specialist','Nombre','Tu correo electrónico','Asunto','Mensaje o requisitos','Verificación','He leído el aviso de privacidad.','Privacidad','Enviar','Cargar verificación','Preparando la verificación. El servicio gratuito puede tardar en iniciar.','Enviando…','Mensaje aceptado. Referencia: ','No se pudo confirmar la entrega. Se conserva el texto; comprueba antes de reenviar.','No se pudo enviar. Revisa los campos e inténtalo de nuevo.','Verificación caducada o incorrecta. Carga una nueva pregunta.','Espera antes de volver a enviar.','Servicio temporalmente no disponible. Vuelve a cargar la verificación.']};
 const html='<section class="bs-contact" aria-labelledby="contact-title"><h2 id="contact-title" data-contact-label="0">Contact BIM Specialist</h2><form id="native-contact" autocomplete="on"><label for="contact-name" data-contact-label="1">Name</label><input id="contact-name" name="name" required maxlength="100" autocomplete="name"><label for="contact-email" data-contact-label="2">Your email</label><input id="contact-email" name="email" required maxlength="254" type="email" autocomplete="email"><label for="contact-subject" data-contact-label="3">Subject</label><input id="contact-subject" name="subject" required maxlength="150"><label for="contact-message" data-contact-label="4">Message / requirements</label><textarea id="contact-message" name="message" rows="6" required maxlength="4000"></textarea><div class="bs-contact-trap" aria-hidden="true"><label for="contact-website">Website</label><input id="contact-website" name="website" autocomplete="off" tabindex="-1" maxlength="150"></div><label for="contact-answer" data-contact-label="5">Verification</label><p id="contact-question" dir="ltr" aria-live="polite"></p><input id="contact-answer" name="answer" required maxlength="10" inputmode="numeric" autocomplete="off" aria-describedby="contact-question"><div class="bs-contact-consent"><label><input type="checkbox" id="contact-privacy" required> <span data-contact-label="6">I have read the privacy notice.</span></label> <a href="privacy.html" target="_blank" rel="noopener noreferrer" data-contact-label="7">Privacy</a></div><div class="bs-contact-actions"><button id="contact-send" type="submit" disabled data-contact-label="8">Send</button><button id="contact-retry" type="button" data-contact-label="9">Load verification</button></div><p id="contact-status" role="status" aria-live="polite"></p></form></section>';
 const css='<style>.bs-contact{position:relative;background:var(--surface);border:1px solid var(--edge);border-radius:14px;padding:clamp(18px,4vw,36px);margin-bottom:16px}.bs-contact h2{margin:0 0 18px}.bs-contact label{display:block;margin:14px 0 6px;font-weight:600}.bs-contact input:not([type=checkbox]),.bs-contact textarea{box-sizing:border-box;width:100%;padding:11px;border:1px solid var(--edge);border-radius:8px;color:var(--fg);background:var(--paper);font:inherit}.bs-contact textarea{resize:vertical}.bs-contact button{font:inherit;font-weight:600;padding:10px 18px;border-radius:8px;border:1px solid var(--edge);cursor:pointer;color:var(--fg);background:var(--paper)}.bs-contact #contact-send{background:#075e91;color:white}.bs-contact button:disabled{opacity:.55;cursor:default}.bs-contact-consent label{display:inline;font-weight:400}.bs-contact-consent{margin:18px 0}.bs-contact-actions{display:flex;gap:10px;flex-wrap:wrap}.bs-contact-trap{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}#contact-status{margin-top:12px;overflow-wrap:anywhere}</style>';
 const script=function(api,labels){
  const f=document.getElementById('native-contact'),send=document.getElementById('contact-send'),retry=document.getElementById('contact-retry'),status=document.getElementById('contact-status'),question=document.getElementById('contact-question'),primary=document.getElementById('primary-language'),privacy=document.getElementById('contact-privacy');
  let token='',busy=false,loading=false,msg=-1,suffix='';
  const t=()=>labels[primary.value]||labels.en;
  function statusText(i,extra=''){msg=i;suffix=extra;status.textContent=i<0?'':t()[i]+extra}
  function localize(){for(const e of f.parentElement.querySelectorAll('[data-contact-label]'))e.textContent=t()[Number(e.dataset.contactLabel)];statusText(msg,suffix);}
  function controls(){send.disabled=!token||busy||loading;retry.disabled=busy||loading;}
  async function call(path,body,timeout){const a=new AbortController(),timer=setTimeout(()=>a.abort(),timeout);try{
   const r=await fetch(api+path,{method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:a.signal});
   if(!/^application\/json\b/i.test(r.headers.get('content-type')||''))throw Error('Unexpected response');return await r.json();
  }finally{clearTimeout(timer)}}
  async function refresh(note=-1,extra=''){if(busy||loading)return;loading=true;token='';question.textContent='';f.elements.answer.value='';controls();statusText(10);
   try{const r=await call('/api/challenge',{},105000);if(!r.ok||typeof r.token!=='string'||typeof r.question!=='string')throw Error('Unavailable');token=r.token;question.textContent=r.question;statusText(note,extra)}
   catch{statusText(17)}finally{loading=false;controls()}
  }
  retry.addEventListener('click',()=>refresh());
  primary.addEventListener('change',()=>queueMicrotask(localize));
  f.addEventListener('submit',async e=>{e.preventDefault();if(busy||loading||!token||!f.reportValidity())return;
   const data=Object.fromEntries(new FormData(f));data.privacy=privacy.checked;data.token=token;
   busy=true;token='';controls();statusText(11);
   try{const r=await call('/api/contact',data,50000);
    if(r.ok===true&&/^BIM-[A-F0-9]{8}$/.test(r.id)){f.reset();statusText(12,r.id);}
    else statusText({unknown:13,challenge:15,rate:16,unavailable:17,busy:16}[r.code]||14);
   }catch{statusText(13)}finally{busy=false;controls()}
  });
  // Load only when contact is opened, not when catalog visitors browse.
  window.addEventListener('DOMContentLoaded',()=>{localize();refresh()});
 };
 return html+css+'<script>('+script.toString()+')('+JSON.stringify(api)+','+JSON.stringify(labels)+');</script>';
};
