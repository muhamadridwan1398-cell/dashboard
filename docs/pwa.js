/* Pendaftaran aplikasi (PWA): service worker, tombol Menu saat berjalan sebagai aplikasi, dan pasang aplikasi. */
(function(){
  var me=document.currentScript,base=me?new URL('.',me.src).href:location.href;
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
    var had=!!navigator.serviceWorker.controller,rl=false;
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(!had||rl||window.self!==window.top)return;rl=true;try{if(sessionStorage.getItem('qbigSwReload')==='1')return;sessionStorage.setItem('qbigSwReload','1')}catch(e){}location.reload()});
    window.addEventListener('load',function(){navigator.serviceWorker.register(new URL('sw.js',base).href,{scope:base}).catch(function(){})})}
  /* cek versi baru saat halaman dibuka dan saat kembali ke halaman (HP sering memakai halaman lama yang masih terbuka) */
  var lastCk=0;
  function bar(){if(document.getElementById('qbNew'))return;var d=document.createElement('div');d.id='qbNew';d.setAttribute('role','status');
    d.style.cssText='position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483001;display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 10px 10px 16px;border-radius:12px;background:#14284b;color:#fff;font:600 14px/1.35 "Segoe UI",system-ui,Arial,sans-serif;box-shadow:0 8px 24px rgba(10,20,50,.4)';
    d.innerHTML='<span>Ada versi baru dashboard.</span><button type="button" style="border:0;border-radius:9px;background:#f2a71b;color:#2a1d00;font:700 14px/1 inherit;font-family:inherit;padding:13px 16px;cursor:pointer;white-space:nowrap">Muat ulang</button>';
    d.lastChild.onclick=function(){this.textContent='Memuat...';location.reload()};document.body.appendChild(d)}
  function cekBaru(){if(location.protocol==='file:'||Date.now()-lastCk<120000)return;lastCk=Date.now();
    fetch(location.href.replace(/[?#].*$/,''),{method:'HEAD',cache:'no-store'}).then(function(r){var h=r.ok&&r.headers.get('last-modified');if(h&&new Date(h)-new Date(document.lastModified)>2000)bar()}).catch(function(){});
    if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(function(g){if(g)g.update().catch(function(){})}).catch(function(){})}
  window.addEventListener('load',function(){setTimeout(cekBaru,3000)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)cekBaru()});window.addEventListener('pageshow',function(e){if(e.persisted)cekBaru()});
  var sa=function(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true};
  window.qbigStandalone=sa;
  var home=location.href.replace(/[?#].*$/,'')!==base&&location.href.replace(/[?#].*$/,'')!==base+'index.html';
  if(sa()&&home){
    var st=document.createElement('style');st.textContent='#qbHome{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:flex;align-items:center;gap:6px;padding:9px 14px 9px 11px;border-radius:999px;background:#14284b;color:#fff;font:600 13px/1 "Segoe UI",system-ui,Arial,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(10,20,50,.35);opacity:.92}#qbHome:hover,#qbHome:focus-visible{opacity:1;outline:2px solid #f2a71b;outline-offset:2px}@media print{#qbHome{display:none}}body.capture-mode #qbHome{display:none}';
    document.head.appendChild(st);
    var a=document.createElement('a');a.id='qbHome';a.href=base;a.setAttribute('aria-label','Kembali ke menu dashboard');a.innerHTML='<span aria-hidden="true">◂</span> Menu';
    (document.body?Promise.resolve():new Promise(function(r){document.addEventListener('DOMContentLoaded',r)})).then(function(){document.body.appendChild(a)})}
  /* tombol pasang (dipakai di halaman menu) */
  var dp=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;document.dispatchEvent(new Event('qbig-installable'))});
  window.addEventListener('appinstalled',function(){dp=null;document.dispatchEvent(new Event('qbig-installed'))});
  window.qbigInstall=function(){if(!dp)return Promise.resolve('none');dp.prompt();return dp.userChoice.then(function(c){dp=null;return c.outcome})};
  window.qbigCanInstall=function(){return !!dp};

  /* ringkasan angka untuk kartu menu: ditulis dari dashboard, dibaca halaman menu */
  (function(){
    var pg=(location.pathname.match(/\/(akurasi|awt|outstandingnp)\/?(?:index\.html)?$/)||[])[1];if(!pg)return;
    var tx=function(id){var e=document.getElementById(id);return e?e.textContent.trim():''};
    var get={
      akurasi:function(){var c=document.querySelector('#accuracyCards .card');var m=c&&c.textContent.match(/(\d+(?:[.,]\d+)?)\s*%/);return m?{v:m[1]+'%',l:'akurasi WMS vs NAV'}:null},
      awt:function(){var n=parseInt(tx('kpi-total-val').replace(/\D/g,''),10)||0;if(!n)return null;return {v:tx('kpi-pct-noawt-val'),l:'nota sesuai SLA ≤ 30 menit ('+n.toLocaleString('id-ID')+' nota)'}},
      outstandingnp:function(){try{var n=S&&S.rows?S.rows.length:0;if(!n)return null;return {v:n.toLocaleString('id-ID'),l:'baris OTS NP'+(S.reportLabel?' · '+S.reportLabel:'')}}catch(e){return null}}
    }[pg],last='';
    function tick(){try{var r=get();if(!r)return;var j=JSON.stringify({v:r.v,l:r.l,t:Date.now()});var k=r.v+'|'+r.l;if(k===last)return;last=k;localStorage.setItem('qbig_sum_'+pg,j)}catch(e){}}
    setInterval(tick,4000);setTimeout(tick,1500);
  })();
})();
