(()=>{const root=document.documentElement;const toggle=document.getElementById('theme');const media=matchMedia('(prefers-color-scheme: dark)');const current=()=>root.dataset.theme||'light';const label=()=>{toggle.setAttribute('aria-label','Switch to '+(current()==='dark'?'light':'dark')+' mode');toggle.textContent=current()==='dark'?'☀ Light':'◐ Dark'};label();toggle.addEventListener('click',()=>{root.dataset.theme=current()==='dark'?'light':'dark';try{localStorage.setItem('dk-theme',root.dataset.theme)}catch(e){}label()});media.addEventListener('change',label);const filters=[...document.querySelectorAll('[data-filter]')];const cards=[...document.querySelectorAll('[data-category]')];filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));cards.forEach(card=>{card.hidden=button.dataset.filter!=='All'&&card.dataset.category!==button.dataset.filter})}));})();
(()=>{const form=document.getElementById('contact-form');if(!form)return;
const apiBase=location.origin==='https://devkrishna1.github.io'?'https://devkrishna1-github-io.devkrishnavijayaradhan.workers.dev':'';
const reply=document.getElementById('want-reply'),field=document.getElementById('reply-field'),email=document.getElementById('visitor-email'),send=document.getElementById('contact-send'),availability=document.getElementById('availability'),status=document.getElementById('contact-result');
let token='',widget=null,busy=false,ready=false;
function sync(){field.hidden=!reply.checked;email.disabled=!reply.checked;email.required=reply.checked;if(!reply.checked)email.value='';}
function refresh(){send.disabled=!ready||!token||busy;}
function clearToken(){token='';refresh();}
reply.addEventListener('change',sync);sync();
form.addEventListener('submit',async e=>{e.preventDefault();if(!ready||!token||busy||!form.reportValidity())return;
busy=true;refresh();status.textContent='Sending your message…';
try{const res=await fetch(apiBase+'/api/contact',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:document.getElementById('visitor-name').value,reason:document.getElementById('reason').value,message:document.getElementById('message').value,replyRequested:reply.checked,email:reply.checked?email.value:'',token}),cache:'no-store'});
const data=await res.json();status.textContent=typeof data.message==='string'?data.message:'Unable to send. Please try again.';if(res.ok){form.reset();sync();}}
catch{status.textContent='Unable to confirm delivery. Please use LinkedIn if you are unsure whether your message was sent.';}
finally{busy=false;clearToken();if(widget!==null)window.turnstile.reset(widget);refresh();}
});
(async()=>{try{const res=await fetch(apiBase+'/api/contact/config',{credentials:'omit',cache:'no-store'});if(!res.ok)throw Error();const config=await res.json();if(!config.enabled||!config.siteKey)throw Error();
availability.textContent='Security verification protects this form from automated abuse.';
const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
script.onload=()=>{try{widget=window.turnstile.render('#contact-challenge',{sitekey:config.siteKey,action:'contact',callback:t=>{token=t;ready=true;refresh();},'expired-callback':clearToken,'timeout-callback':clearToken,'error-callback':()=>{clearToken();status.textContent='Security verification unavailable. Please retry or use LinkedIn.';}});}catch{availability.textContent='Security verification unavailable. Please use LinkedIn.';}};
script.onerror=()=>{availability.textContent='Security verification unavailable. Please use LinkedIn.';};document.head.append(script);
}catch{availability.textContent='Contact form is not available yet. Please use LinkedIn for now.';}})();
})();
/* Section-aware navigation and reading progress. No tracking or storage. */
(()=>{const nav=document.querySelector('.nav');if(!nav)return;const links=[...nav.querySelectorAll('nav a[href^="#"]')];const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);let pending=false;function update(){pending=false;const max=document.documentElement.scrollHeight-innerHeight;nav.style.setProperty('--progress',(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%');let active=null;const edge=nav.getBoundingClientRect().bottom+90;for(const section of sections){if(section.getBoundingClientRect().top<=edge)active=section.id;}for(const a of links){if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();})();
