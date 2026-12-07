// قوائم منسدلة بسيطة لصفحة التقييم (على طريقة بوشملان): كل خانة قائمة واحدة، والعنوان يطلع فوق لما تختار
(function(){
const D=window.VAL_DATA;if(!D)return;
const $=id=>document.getElementById(id);
const norm=s=>(s||'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const chev='<svg class="dd-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
let openDD=null;
function closeAll(except){document.querySelectorAll('.dd.open,.fl-area.open').forEach(e=>{if(e!==except){e.classList.remove('open');const l=e.querySelector('.dd-list');if(l)l.hidden=true}});openDD=except||null}
document.addEventListener('click',e=>{if(!e.target.closest('.dd,.fl-area'))closeAll()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});

// قوائم الاختيار (نوع العقار، الموقع، الأدوار)
document.querySelectorAll('.dd[data-for]').forEach(dd=>{
  const src=$(dd.dataset.for);const opts=[...src.querySelectorAll('button:not(.tog)')];
  dd.innerHTML='<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="dd-v"></span><span class="dd-l">'+dd.dataset.label+'</span>'+chev+'</button><div class="dd-list" role="listbox" hidden></div>';
  const btn=dd.querySelector('.dd-btn'),list=dd.querySelector('.dd-list'),val=dd.querySelector('.dd-v');
  opts.forEach(o=>{const r=document.createElement('button');r.type='button';r.className='dd-o';r.setAttribute('role','option');
    const b=o.querySelector('b'),sm=o.querySelector('small');r.innerHTML='<b>'+(b?b.textContent:o.textContent)+'</b>'+(sm?'<small>'+sm.textContent+'</small>':'');
    r.addEventListener('click',()=>{o.click();closeAll();btn.focus()});list.appendChild(r)});
  function sync(){const on=opts.find(o=>o.classList.contains('on'));const b=on&&on.querySelector('b');val.textContent=on?(b?b.textContent:on.textContent):'';dd.classList.toggle('has',!!on);
    [...list.children].forEach((r,i)=>r.classList.toggle('on',opts[i]===on))}
  btn.addEventListener('click',()=>{const o=!dd.classList.contains('open');closeAll(o?dd:null);dd.classList.toggle('open',o);list.hidden=!o;btn.setAttribute('aria-expanded',o);
    if(o){const s=list.querySelector('.on');if(s)s.scrollIntoView({block:'nearest'})}});
  new MutationObserver(sync).observe(src,{subtree:true,attributes:true,attributeFilter:['class']});sync();
});

// السرداب
const tog=$('floorSel')&&$('floorSel').querySelector('.tog'),chk=$('bsChk');
if(tog&&chk){chk.addEventListener('change',()=>{if(chk.checked!==tog.classList.contains('on'))tog.click()});
  new MutationObserver(()=>{chk.checked=tog.classList.contains('on')}).observe(tog,{attributes:true,attributeFilter:['class']})}

// المنطقة: قائمة كاملة تنفلتر وانت تكتب
const box=$('areaBox'),inp=$('areaIn'),list=$('areaDD');
if(box&&inp&&list){
  let act=-1;
  function render(){const q=norm(inp.value).replace(/^ال/,'');
    const items=(D.curList||D.areas).filter(a=>!q||[a.n,...(a.a||[])].some(k=>norm(k).includes(q)));
    list.innerHTML=items.length?'':'<div class="dd-none">ما لقينا المنطقة، جرّب اسم ثاني</div>';
    items.forEach(a=>{const r=document.createElement('button');r.type='button';r.className='dd-o';r.setAttribute('role','option');r.innerHTML='<b>'+a.n+'</b><small>'+a.g+'</small>';
      r.addEventListener('mousedown',e=>e.preventDefault());
      r.addEventListener('click',()=>pick(a.n));list.appendChild(r)});act=-1}
  function show(){closeAll(box);box.classList.add('open');list.hidden=false;inp.setAttribute('aria-expanded','true');render()}
  function pick(n){inp.value=n;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));closeAll();inp.setAttribute('aria-expanded','false');const b=$('blockIn');if(b&&!b.value)b.focus()}
  inp.addEventListener('focus',show);inp.addEventListener('click',()=>{if(list.hidden)show()});
  inp.addEventListener('input',e=>{if(e.isTrusted){if(list.hidden)show();else render()}});
  box.querySelector('.dd-ch').addEventListener('click',()=>{list.hidden?(inp.focus(),show()):closeAll()});
  inp.addEventListener('keydown',e=>{const rs=[...list.querySelectorAll('.dd-o')];if(list.hidden||!rs.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+rs.length)%rs.length;rs.forEach((r,i)=>r.classList.toggle('act',i===act));rs[act].scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'){e.preventDefault();(rs[act]||rs[0]).click()}});
}
})();
