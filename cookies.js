(function(){
  var KEY='rgl_cookies';
  function get(){ try{ return localStorage.getItem(KEY); }catch(e){ return null; } }
  function save(v){ try{ localStorage.setItem(KEY, v); }catch(e){} }
  function grant(on){
    if(!window.gtag) return;
    var g = on ? 'granted' : 'denied';
    window.gtag('consent','update',{analytics_storage:g,ad_storage:g,ad_user_data:g,ad_personalization:g});
  }
  function btn(label, primary, fn){
    var x=document.createElement('button');
    x.type='button'; x.textContent=label;
    x.style.cssText='font:inherit;font-weight:800;padding:8px 12px;border-radius:10px;border:2px solid #0d2f4a;cursor:pointer;'+
      (primary ? 'background:#ffc22e;color:#3a2405' : 'background:#fff;color:#0d2f4a');
    x.onclick=fn; return x;
  }
  function banner(){
    if(get()) return;
    var b=document.createElement('div');
    b.setAttribute('role','dialog'); b.setAttribute('aria-label','Aviso de cookies');
    b.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:80;max-width:620px;margin:0 auto;background:#fff;color:#0d2f4a;'+
      'border:3px solid #0d2f4a;border-radius:16px;box-shadow:0 5px 0 #0d2f4a;padding:12px 14px;font:600 14px/1.4 system-ui,sans-serif;'+
      'display:flex;flex-wrap:wrap;gap:8px;align-items:center';
    var t=document.createElement('span'); t.style.flex='1 1 240px';
    t.textContent='Usamos cookies de medição e publicidade (Google) para melhorar o site. Você escolhe. ';
    var a=document.createElement('a'); a.href='/privacidade.html'; a.textContent='Política de privacidade';
    a.style.color='#7a3cf0'; t.appendChild(a);
    function close(v){ save(v); grant(v==='all'); b.parentNode && b.parentNode.removeChild(b); }
    b.appendChild(t);
    b.appendChild(btn('Só essenciais', false, function(){ close('essential'); }));
    b.appendChild(btn('Aceitar', true, function(){ close('all'); }));
    document.body.appendChild(b);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', banner); else banner();
})();
