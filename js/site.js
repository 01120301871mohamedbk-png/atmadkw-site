
var _y=document.getElementById('yr');if(_y)_y.textContent=new Date().getFullYear();
const nav=document.getElementById('nav');
const onScroll=()=>nav.classList.toggle('scrolled',window.scrollY>40);
onScroll();window.addEventListener('scroll',onScroll,{passive:true});
const mb=document.getElementById('menuBtn');if(mb)mb.addEventListener('click',()=>{const o=document.getElementById('links').classList.toggle('open');mb.textContent=o?'✕':'☰'});
document.querySelectorAll('#links a').forEach(a=>a.addEventListener('click',()=>{document.getElementById('links').classList.remove('open');mb.textContent='☰'}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%4)*90+'ms';io.observe(el)});

if(document.getElementById('leadForm')){
let mode='sell';
const lbl={sell:{purpose:'الغرض',price:'السعر المطلوب (د.ك)',notes:'تفاصيل إضافية'},buy:{purpose:'تبي',price:'الميزانية (د.ك)',notes:'مواصفات تبيها'}};
document.querySelectorAll('.ftabs .tab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.ftabs .tab').forEach(x=>x.classList.remove('on'));b.classList.add('on');mode=b.dataset.f;
  document.getElementById('purpose').innerHTML=mode==='sell'?'<option>للبيع</option><option>للإيجار</option>':'<option>شراء</option><option>إيجار</option>';
  document.getElementById('purposeLbl').textContent=lbl[mode].purpose;document.getElementById('priceLbl').textContent=lbl[mode].price;document.getElementById('notesLbl').textContent=lbl[mode].notes;document.getElementById('priceReq').style.display=mode==='buy'?'inline':'none';
  document.getElementById('fdone').style.display='none';
}));
document.getElementById('leadForm').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;const v=n=>(f.elements[n].value||'').trim();
  const need=mode==='buy'?['name','phone','area','price']:['name','phone','area'];
  need.forEach(n=>f.elements[n].style.borderColor='');
  const miss=need.filter(n=>!v(n));
  if(miss.length){miss.forEach(n=>f.elements[n].style.borderColor='#e5484d');document.getElementById('fmsg').style.display='block';f.elements[miss[0]].focus();return}
  document.getElementById('fmsg').style.display='none';
  if(window.gtag)gtag('event','generate_lead',{form_type:mode==='buy'?'request':'listing',area:v('area')});
  const head=mode==='sell'?'📌 عرض عقار جديد من الموقع':'🔎 طلب عقار جديد من الموقع';
  const lines=[head,'الاسم: '+v('name'),'الرقم: '+v('phone'),'النوع: '+v('type'),(mode==='sell'?'الغرض: ':'يبي: ')+v('purpose'),'المنطقة: '+v('area')];
  if(v('block'))lines.push('القطعة: '+v('block'));if(v('size'))lines.push('المساحة: '+v('size')+' م²');
  if(v('price'))lines.push((mode==='sell'?'السعر: ':'الميزانية: ')+v('price'));if(v('notes'))lines.push('تفاصيل: '+v('notes'));
  const a=document.getElementById('waLink');a.href='https://wa.me/96598926543?text='+encodeURIComponent(lines.join('\n'));
  document.getElementById('fdone').style.display='block';a.scrollIntoView({behavior:'smooth',block:'center'});
});

}


(function(){
  var URL_=location.href.split('#')[0];
  var TXT='شركة الاعتماد الدولية العقارية 🏡\nبيع وشراء وتأجير السكن الخاص في جميع مناطق الكويت\nتصفح عروضنا 👇\n'+URL_;
  var ov=document.getElementById('shareOv'),toast=document.getElementById('shareToast'),tt;
  function show(m){toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},3200)}
  function open(){ov.classList.add('open');ov.setAttribute('aria-hidden','false')}
  function close(){ov.classList.remove('open');ov.setAttribute('aria-hidden','true')}
  function copy(t){
    if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(t).catch(fb)}
    fb();return Promise.resolve();
    function fb(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}
  }
  window.openShare=open;
  document.querySelectorAll('[data-share-open]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open()})});
  document.getElementById('shareClose').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  ov.querySelectorAll('.share-opt').forEach(function(b){b.addEventListener('click',function(){
    var s=b.dataset.s;
    if(s==='wa'){window.open('https://wa.me/?text='+encodeURIComponent(TXT),'_blank','noopener');close()}
    else if(s==='ig'){copy(TXT).then(function(){show('تم نسخ الرابط ✔ الصقه في رسالة انستجرام');setTimeout(function(){window.open('https://www.instagram.com/direct/inbox/','_blank','noopener')},700)});close()}
    else if(s==='cp'){copy(URL_).then(function(){show('تم نسخ رابط الموقع ✔')});close()}
    else{if(navigator.share){navigator.share({title:'شركة الاعتماد الدولية العقارية',text:TXT.replace('\n'+URL_,''),url:URL_}).catch(function(){})}else{copy(URL_).then(function(){show('تم نسخ رابط الموقع ✔')})}close()}
  })});
})();

/* old one-page links (#sold, #listings ...) -> new pages */
(function(){
  var p=location.pathname.split('/').pop();
  if(p&&p!=='index.html')return;
  var m={'#listings':'for-sale.html','#sold':'sold.html','#request':'request.html','#areas':'areas.html','#faq':'faq.html','#about':'about.html','#reviews':'reviews.html','#services':'about.html#services','#contact':'contact.html'};
  if(m[location.hash])location.replace(m[location.hash]);
})();

/* tracking: WhatsApp and phone clicks -> GA4 */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||!window.gtag)return;
  var h=a.getAttribute('href')||'',where=a.closest('.mbar')?'bottom_bar':a.classList.contains('wa-float')?'float_button':a.closest('footer')?'footer':a.closest('.card,.sold')?'listing_card':a.id==='waLink'?'form':'page';
  var page=location.pathname.split('/').pop()||'index.html';
  if(/wa\.me\/96598926543|api\.whatsapp\.com/.test(h))gtag('event','whatsapp_click',{link_location:where,page_name:page});
  else if(h.indexOf('tel:')===0)gtag('event','phone_click',{link_location:where,page_name:page});
},true);

// تطبيق الاعتماد (PWA): تسجيل الـ service worker وزرار "ثبّت التطبيق" في الأندرويد
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){window.addEventListener('load',function(){navigator.serviceWorker.getRegistration('/').then(function(r){if(!r)return navigator.serviceWorker.register('/sw.js')}).catch(function(){})})}
(function(){
  var ev=null,KEY='atmadAppHide';
  function hidden(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();ev=e;if(hidden()||document.getElementById('appPill'))return;
    var p=document.createElement('div');p.id='appPill';p.setAttribute('role','dialog');p.setAttribute('aria-label','تثبيت التطبيق');
    p.innerHTML='<img src="img/app/icon-192.png" alt=""><span><b>ثبّت تطبيق الاعتماد</b><small>العروض والتقييم على جوالك</small></span><button type="button" class="ap-go">تثبيت</button><button type="button" class="ap-x" aria-label="إغلاق">×</button>';
    p.style.cssText='position:fixed;z-index:9999;left:12px;right:12px;bottom:84px;display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #DCE3EC;border-radius:16px;padding:10px 12px;box-shadow:0 18px 40px -16px rgba(14,36,88,.45);font-family:inherit;direction:rtl;max-width:460px;margin:0 auto';
    var s=document.createElement('style');s.textContent='#appPill img{width:42px;height:42px;border-radius:50%}#appPill span{flex:1;line-height:1.35}#appPill b{display:block;font-size:15px;color:#0E2458}#appPill small{font-size:12.5px;color:#556885}#appPill .ap-go{border:0;background:#1D4395;color:#fff;border-radius:999px;padding:9px 18px;font:600 14px inherit;cursor:pointer}#appPill .ap-x{border:0;background:none;font-size:22px;color:#556885;cursor:pointer;padding:0 4px}';
    document.head.appendChild(s);document.body.appendChild(p);
    p.querySelector('.ap-go').onclick=function(){p.remove();if(ev){ev.prompt();ev.userChoice.then(function(c){if(window.gtag)gtag('event','app_install_'+c.outcome)});ev=null}};
    p.querySelector('.ap-x').onclick=function(){p.remove();try{localStorage.setItem(KEY,'1')}catch(e){}};
  });
  window.addEventListener('appinstalled',function(){var p=document.getElementById('appPill');if(p)p.remove();if(window.gtag)gtag('event','app_installed')});
})();

// إشعارات العروض الجديدة (OneSignal): الإذن بضغطة بس على كل الأجهزة (شريط بعد ما الزائر يتفرج، وزرار في صفحة للبيع). آيفون من التطبيق المثبت بس
(function(){
  if(!('serviceWorker' in navigator)||location.protocol!=='https:')return;
  var KEY='atmadPushHide',ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),
      standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if(ios&&!standalone)return; // آيفون مبيدعمش الإشعارات غير من التطبيق المثبت
  window.OneSignalDeferred=window.OneSignalDeferred||[];
  var sc=document.createElement('script');sc.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';sc.defer=true;document.head.appendChild(sc);
  function hidden(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
  OneSignalDeferred.push(async function(OneSignal){
    await OneSignal.init({appId:'79e470ec-84b9-42a4-995c-3ca7553c1c5c',safari_web_id:'web.onesignal.auto.1560ab56-4a76-4fcb-b8cd-3f5423fe1d6c',
      serviceWorkerPath:'sw.js',serviceWorkerParam:{scope:'/'},notifyButton:{enable:false},welcomeNotification:{disable:false,title:'الاعتماد العقارية',message:'تمام! هيوصلك إشعار بكل عرض جديد'}});
    if(!OneSignal.Notifications.isPushSupported()||OneSignal.Notifications.permission||Notification.permission!=='default')return;
    var p,btn;
    function ask(){if(p)p.remove();OneSignal.Notifications.requestPermission().then(function(){if(Notification.permission!=='default'&&btn)btn.remove()})}
    var sale=document.querySelector('.phero.t-sale .wrap');
    if(sale){btn=document.createElement('button');btn.type='button';btn.id='pushBtn';btn.textContent='بلّغني بكل عرض جديد';
      btn.style.cssText='margin-top:16px;border:0;background:#CB9C58;color:#fff;border-radius:999px;padding:12px 24px;font-family:inherit;font-weight:600;font-size:15px;cursor:pointer';
      btn.onclick=ask;sale.appendChild(btn)}
    if(hidden())return;
    p=document.createElement('div');p.id='pushPill';p.setAttribute('role','dialog');p.setAttribute('aria-label','إشعارات العروض');
    p.innerHTML='<img src="img/app/icon-192.png" alt=""><span><b>إشعار بكل عرض جديد</b><small>أول ما ننزل بيت أو أرض يوصلك على طول</small></span><button type="button" class="ap-go">تفعيل</button><button type="button" class="ap-x" aria-label="إغلاق">×</button>';
    p.style.cssText='position:fixed;z-index:9999;left:12px;right:12px;bottom:84px;display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #DCE3EC;border-radius:16px;padding:10px 12px;box-shadow:0 18px 40px -16px rgba(14,36,88,.45);font-family:inherit;direction:rtl;max-width:460px;margin:0 auto';
    var st=document.createElement('style');st.textContent='#pushPill img{width:42px;height:42px;border-radius:50%}#pushPill span{flex:1;line-height:1.35}#pushPill b{display:block;font-size:15px;color:#0E2458}#pushPill small{font-size:12.5px;color:#556885}#pushPill .ap-go{border:0;background:#CB9C58;color:#fff;border-radius:999px;padding:9px 18px;font:600 14px inherit;cursor:pointer}#pushPill .ap-x{border:0;background:none;font-size:22px;color:#556885;cursor:pointer;padding:0 4px}';
    document.head.appendChild(st);
    var shown=false;function show(){if(shown||Notification.permission!=='default')return;shown=true;removeEventListener('scroll',onS);document.body.appendChild(p)}
    function onS(){if(window.scrollY>500)show()}
    addEventListener('scroll',onS,{passive:true});setTimeout(show,15000);
    p.querySelector('.ap-go').onclick=ask;
    p.querySelector('.ap-x').onclick=function(){p.remove();try{localStorage.setItem(KEY,'1')}catch(e){}};
  });
})();
