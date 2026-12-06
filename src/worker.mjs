const HOST = 'devkrishna1-github-io.devkrishnavijayaradhan.workers.dev';
const KEYS = ['EMAILJS_SERVICE_ID','EMAILJS_TEMPLATE_ID','EMAILJS_PUBLIC_KEY','EMAILJS_PRIVATE_KEY','TURNSTILE_SECRET_KEY','TURNSTILE_SITE_KEY'];
const reasons = new Set(['Professional opportunity','Project collaboration','Technical discussion','Feedback','General enquiry','Privacy or data protection request']);
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
const configured=env=>KEYS.every(k=>typeof env[k]==='string'&&env[k].trim())&&typeof env.CONTACT_LIMIT?.limit==='function';
const available=env=>configured(env)&&env.CONTACT_ENABLED==='true';
async function readJson(req){
  const reader=req.body?.getReader();if(!reader)throw Error('body');
  const chunks=[];let size=0;
  try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();throw Error('size');}chunks.push(value)}}finally{reader.releaseLock()}
  const buffer=new Uint8Array(size);let offset=0;for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.length}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer));
}
export function validate(p){
  if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.replyRequested!=='boolean')return null;
  if(typeof p.name!=='string'||typeof p.message!=='string'||typeof p.reason!=='string'||typeof p.token!=='string'||typeof p.email!=='string')return null;
  const name=p.name.trim(),message=p.message.trim(),email=p.replyRequested?p.email.trim():'';
  if(name.length>100||!message||message.length>3000||!reasons.has(p.reason)||!p.token||p.token.length>2048||/[\r\n\u0000]/.test(name))return null;
  if(p.replyRequested&&(email.length>254||!/^([^\s@<>]+)@([^\s@<>]+\.[^\s@<>]+)$/.test(email)))return null;
  return {name:name||'Anonymous',reason:p.reason,message,email,replyRequested:p.replyRequested,token:p.token};
}
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(url.hostname!==HOST)return json({message:'Not found.'},404);
  if(url.pathname==='/api/contact/config'&&req.method==='GET'){
    // TEMPORARY: boolean-only configuration diagnostics for live Worker logs.
    // Never log secret values, request headers, IP addresses or enquiry contents.
    const checks=Object.fromEntries(KEYS.map(k=>[k,typeof env[k]==='string'&&env[k].trim().length>0]));
    console.info('CONTACT_CONFIG_DIAGNOSTICS',JSON.stringify({
      enabled:available(env),
      contactEnabledExact:env.CONTACT_ENABLED==='true',
      contactEnabledPresent:typeof env.CONTACT_ENABLED==='string'&&env.CONTACT_ENABLED.trim().length>0,
      rateLimiterAvailable:typeof env.CONTACT_LIMIT?.limit==='function',
      ...checks
    }));
    return json({enabled:available(env),siteKey:available(env)?env.TURNSTILE_SITE_KEY:null});
  }
  if(url.pathname!=='/api/contact')return json({message:'Not found.'},404);
  if(req.method!=='POST')return json({message:'Method not allowed.'},405,{Allow:'POST'});
  if(req.headers.get('Origin')!==url.origin)return json({message:'Request not permitted.'},403);
  if(!available(env))return json({message:'Contact service is temporarily unavailable. Please use LinkedIn.'},503);
  if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return json({message:'Unsupported request.'},415);
  try{
    const ip=req.headers.get('CF-Connecting-IP');if(!ip)return json({message:'Request not permitted.'},403);
    const {success}=await env.CONTACT_LIMIT.limit({key:ip});if(!success)return json({message:'Too many attempts. Please try again in a minute.'},429,{'retry-after':'60'});
    let payload;try{payload=await readJson(req)}catch{return json({message:'Invalid or oversized request.'},400)}
    const p=validate(payload);if(!p)return json({message:'Please check your form entries.'},400);
    const verified=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:p.token}),signal:AbortSignal.timeout(8000)});
    if(!verified.ok)return json({message:'Verification unavailable. Please try again.'},503);
    const result=await verified.json();
    if(!result.success||result.hostname!==HOST||result.action!=='contact')return json({message:'Security verification failed. Please try again.'},400);
    const sent=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({service_id:env.EMAILJS_SERVICE_ID,template_id:env.EMAILJS_TEMPLATE_ID,user_id:env.EMAILJS_PUBLIC_KEY,accessToken:env.EMAILJS_PRIVATE_KEY,template_params:{name:p.name,reason:p.reason,reply_requested:p.replyRequested?'Yes':'No',email:p.email||'Not provided',timestamp:new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'long',timeZone:'Europe/London'}).format(new Date()),message:p.message}}),signal:AbortSignal.timeout(12000)});
    if(!sent.ok)return json({message:'The email service could not accept your message. Please try later or use LinkedIn.'},502);
    return json({message:'Your message has been accepted for delivery. Thank you.'});
  }catch{return json({message:'Contact service temporarily unavailable. Please try later or use LinkedIn.'},503)}
}};

// Redeployment trigger for contact configuration diagnostics.
