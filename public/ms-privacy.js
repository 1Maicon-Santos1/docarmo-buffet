/* Choices are local. No external script is requested here without explicit permission. */
(function (c) {
  'use strict';
  if (window.msPrivacy) return;
  const lang = c.en ? 1 : 0;
  const tr=(pt,en)=>lang?en:pt;
  const key='ms_privacy_v2_'+c.id, ttl=180*864e5;
  const privateRoute=()=>/^\/(?:admin|auth|login|account|dashboard|checkout|reset-password|painel)(?:\/|$)/i.test(location.pathname);
  const gpc=()=>navigator.globalPrivacyControl===true || navigator.doNotTrack==='1';
  function read() {
    try {
      if(sessionStorage.getItem(key+'_deny')==='1') return null;
      const p=JSON.parse(localStorage.getItem(key));
      if (p && p.v===2 && typeof p.at==='number' && p.at<=Date.now() && Date.now()-p.at<ttl &&
        typeof p.ads==='boolean' && typeof p.analytics==='boolean') return p;
    } catch {}
    return null;
  }
  let choice=read(), dialog, trigger, prompt, loaded=false;
  const allowed=name=> !!(choice && (name==='ads'||name==='analytics') && c[name]===true && choice[name]===true &&
        choice.at<=Date.now() && Date.now()-choice.at<ttl && !privateRoute() && !gpc());
  function start(){
    if (!allowed('ads') || !c.pixel || loaded) return;
    loaded=true;
    if (!window.fbq) {
      const fb=function(){if(!allowed('ads') && !(arguments[0]==='consent' && arguments[1]==='revoke')) return; if(fb.callMethod) fb.callMethod.apply(fb,arguments); else fb.queue.push(arguments)};
      fb.push=fb; fb.loaded=true; fb.version='2.0'; fb.queue=[];
      window._fbq=window.fbq=fb;
    }
    window.fbq('consent','grant');
    window.fbq('set','autoConfig',false,c.pixel);
    window.fbq('init',c.pixel);
    window.fbq('trackSingle',c.pixel,'PageView');
    const tag=document.createElement('script');
    tag.async=true;tag.referrerPolicy='no-referrer';tag.src='https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(tag);
  }
  function clean(){
    const names=document.cookie.split(';').map(k=>k.split('=')[0].trim()).filter(k=>/^(_ga(?:_|$)|_gid$|_gcl_|_fbp$|_fbc$|_gat)/.test(k));
    for(const name of names) {
      if ((/^(_fb|_gcl)/.test(name)?allowed('ads'):allowed('analytics'))) continue;
      const h=location.hostname;
      for(const domain of ['',h,h.replace(/^www\./,'')]) {
        try {document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');} catch {}
      }
    }
    if(!allowed('analytics'))try {
      localStorage.removeItem('pc_analytics_visitor_id');
      sessionStorage.removeItem('pc_analytics_session');
      sessionStorage.removeItem('pc_analytics_traffic_source');
    } catch {}
  }
  function apply(next,persist) {
    const revoked=choice&&((choice.ads&&!next?.ads)||(choice.analytics&&!next?.analytics));
    if (revoked) {
      try{window.fbq?.('consent','revoke')}catch{}
      try{window.gtag?.('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'})}catch{}
    }
    choice=next;
    if(persist){
      try { localStorage.setItem(key,JSON.stringify(next)); sessionStorage.removeItem(key+'_deny'); }
      catch {
        // A full store must not restore an earlier grant after a withdrawal.
        try { localStorage.removeItem(key); } catch {}
        try { sessionStorage.setItem(key+'_deny','1'); } catch {}
        choice=null;
      }
    }
    scheduleExpiry();
    try{clean()}catch{}
    if(dialog?.open) dialog.close();
    prompt?.remove();
    if(revoked){location.reload();return}
    start();
    window.dispatchEvent(new Event('ms:consent'));
  }
  function save(analytics,ads) {
    apply({v:2,at:Date.now(),analytics:!!(analytics&&c.analytics&&!gpc()),ads:!!(ads&&c.ads&&!gpc())},true);
  }
  window.msPrivacy=Object.freeze({allows:allowed,open:()=>dialog?.showModal()});
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(gpc()?null:read(),false)});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(gpc()?null:read(),false)});
  let expiry;
  function scheduleExpiry(){
    clearTimeout(expiry);
    if(!choice || (!choice.ads && !choice.analytics)) return;
    const left=choice.at+ttl-Date.now();
    expiry=setTimeout(()=>{
      const now=Date.now();
      if(choice && (choice.at>now || now-choice.at>=ttl || gpc())) apply(null,false);
      else scheduleExpiry();
    }, Math.min(86400000,Math.max(1,left)));
  }
  scheduleExpiry();
  try{clean()}catch{}
  if (!privateRoute()) { try{start()}catch{} }
  function mount() {
    if (privateRoute()||document.querySelector('#ms-privacy-root')) return;
    const root=document.createElement('aside'); root.id='ms-privacy-root';
    root.setAttribute('aria-label',tr('Privacidade','Privacy'));
    const shadow=root.attachShadow({mode:'open'});
    const css=document.createElement('style');
    css.textContent=':host{display:block!important;color-scheme:light}*{box-sizing:border-box;font:inherit}section,footer,dialog{color:#142c36;background:#fff;font:14px/1.48 system-ui,Arial,sans-serif;text-align:left}footer{font-size:13px;background:#f5f7f8;padding:16px max(16px,5vw) 22px;display:flex;gap:9px 18px;align-items:center;justify-content:center;flex-wrap:wrap;border-top:1px solid #dde4e7}strong{font-weight:700}a,button{color:#0c5160;text-underline-offset:3px}button{border:1px solid #456269;background:#fff;border-radius:9px;padding:10px 13px;cursor:pointer;font-weight:620}footer button{border:0;background:none;font-size:13px;text-decoration:underline;padding:3px}button:focus-visible,a:focus-visible{outline:3px solid #e2ab49;outline-offset:3px}button:hover{background:#eef4f5}section,dialog{border-radius:16px;padding:21px;border:1px solid #c7d5da;box-shadow:0 10px 44px #102e3633;width:min(430px,calc(100vw - 30px));max-height:calc(100dvh - 40px);overflow:auto}section{position:fixed;z-index:2147483560;bottom:max(16px, env(safe-area-inset-bottom));left:15px}dialog{position:fixed;margin:auto}dialog::backdrop{background:#0a273c85}p{margin:9px 0 14px}h2{margin:0;font-size:18px;font-weight:710}nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}nav button{flex:1}label{display:flex;gap:10px;align-items:center;padding:10px 0}input{width:18px;height:18px;accent-color:#115663}.plain{padding:5px 0;border:0;text-decoration:underline;font-size:13px;margin-top:7px}.item{display:block}details{padding-top:10px}summary{cursor:pointer;font-weight:700}@media(max-width:480px){section{padding:15px}button{padding:10px 6px}footer{padding-bottom:86px}}';
    shadow.append(css);
    function make(parent,tag,text,action) {
      const el=document.createElement(tag); if (text)el.textContent=text;
      if(tag==='button'){el.type='button';el.addEventListener('click',action)}
      parent.append(el);return el;
    }
    const link=(p,text,url)=>{const a=make(p,'a',text);a.href=url;a.rel='noopener noreferrer';return a};
    const f=make(shadow,'footer');make(f,'strong',c.name);
    link(f,tr('Privacidade','Privacy'),'/ms-privacy.html#privacy');
    link(f,tr('Termos de uso','Terms of use'),'/ms-privacy.html#terms');
    link(f,tr('Cookies','Cookies'),'/ms-privacy.html#cookies');
    link(f,tr('Meus dados','My data'),'/ms-privacy.html#rights');
    if(c.contact)link(f,tr('Atendimento','Contact'),c.contact);
    if(c.ads||c.analytics) {
      dialog=make(shadow,'dialog');dialog.setAttribute('aria-label',tr('Preferências de privacidade','Privacy settings'));
      make(dialog,'h2',tr('Preferências de privacidade','Privacy settings'));
      make(dialog,'p',tr('Recursos necessários ficam ativos. Mude sua escolha neste rodapé quando quiser.','Essential features stay active. You can change your choices here at any time.'));
      const inputs={};
      for(const [k,label] of [['analytics',tr('Medição de uso','Usage measurement')],['ads',tr('Publicidade e medição de anúncios','Advertising and ad measurement')]]) {
        if(!c[k])continue;
        const line=make(dialog,'label'),input=make(line,'input');input.type='checkbox';input.disabled=gpc();inputs[k]=input;make(line,'span',label);
      }
      if(gpc())make(dialog,'p',tr('O sinal de privacidade do navegador mantém os recursos opcionais desativados.','Your browser privacy signal keeps optional tools off.'));
      const show=()=>{for(const k in inputs)inputs[k].checked=allowed(k);if(!dialog.open)dialog.showModal()};
      const nav=make(dialog,'nav');
      make(nav,'button',tr('Salvar','Save'),()=>save(inputs.analytics?.checked,inputs.ads?.checked));
      make(nav,'button',tr('Recusar opcionais','Decline optional'),()=>save(false,false));
      make(nav,'button',tr('Fechar','Close'),()=>dialog.close());
      trigger=make(f,'button',tr('Preferências','Cookie settings'),show);
      if(!choice&&!gpc()){
        prompt=make(shadow,'section');prompt.setAttribute('aria-label',tr('Escolha de cookies','Cookie choices'));
        make(prompt,'h2',tr('Sua privacidade','Your privacy'));
        make(prompt,'p',tr('Você pode continuar com os recursos essenciais. Só ativamos a medição e a publicidade opcionais com a sua autorização.','You can continue with essential features only. Optional measurement and advertising require your permission.'));
        link(prompt,tr('Como usamos os dados','How we use data'),'/ms-privacy.html#cookies').target='_blank';
        const actions=make(prompt,'nav');
        make(actions,'button',tr('Só essenciais','Essential only'),()=>save(false,false));
        make(actions,'button',tr('Aceitar todos','Accept all'),()=>save(true,true));
        make(prompt,'button',tr('Personalizar','Customize'),show).className='plain';
      }
    }
    document.body.append(root);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})({"id":"public19","name":"Buffet José do Carmo","en":false,"contact":"https://wa.me/5519991773857","ads":false,"analytics":false,"pixel":null});
