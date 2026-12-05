/* "ملف العقار": يتعبّى مباشرة مع اختيارات العميل */
(function(){
const card=document.getElementById('valCard'),sum=document.getElementById('summary');if(!card||!sum||!window.VAL_DATA)return;
const D=window.VAL_DATA;
const on=id=>{const b=document.querySelector('#'+id+' button.on:not(.tog)');return b?b.dataset.v:null};
const L=s=>(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const set=(k,v)=>{const dd=sum.querySelector('[data-k='+k+']');dd.textContent=v||'—';dd.classList.toggle('set',!!v)};
function draw(){
  const ty=on('typeSel')||'house',fl=on('floorSel'),bs=!!document.querySelector('#floorSel .tog.on'),pos=on('posSel');
  const area=document.getElementById('areaIn').value.trim(),blk=L(document.getElementById('blockIn').value),size=L(document.getElementById('sizeIn').value);
  const gov=!document.getElementById('plotFld').hidden&&on('plotSel')==='gov';
  set('type',{house:'بيت',villa:'فيلا حديثة',old:'بيت قديم (هدام)',land:'أرض',bldg:'عمارة'}[ty]+(gov?' حكومي':''));
  set('area',area?area+(blk?'، قطعة '+blk:''):'');
  set('size',size?Number(size).toLocaleString('en-US')+' م²':'');
  set('pos',pos?D.pos[pos].t:'');
  set('fl',(ty==='house'||ty==='villa')&&fl?D.floors[fl].t+(bs?' + سرداب':''):(ty==='land'||ty==='old'?'قيمة الأرض':''));
  const f=[...document.querySelectorAll('#featSel button.on')].map(b=>b.textContent);
  set('feats',f.length?f.join('، '):'');
  const done=[area,blk,size,pos].filter(Boolean).length+((ty==='house'||ty==='villa')?(fl?1:0):1);
  document.getElementById('readout').textContent=done>=5?'البيانات كاملة، اضغط «اعرض تقييم عقاري»':'باقي '+(5-done)+' من البيانات الأساسية';
}
let t=0;const later=()=>{clearTimeout(t);t=setTimeout(draw,30)};
['click','input','change'].forEach(e=>card.addEventListener(e,later));
new MutationObserver(later).observe(card,{attributes:true,subtree:true,attributeFilter:['class','hidden']});
draw();
})();
