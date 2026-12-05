/* رسم حي للعقار في صفحة "كم يسوى بيتك؟" — يقرأ الاختيارات من الصفحة ويرسم الواجهة + مخطط الموقع */
(function(){
const svg=document.getElementById('model'),card=document.getElementById('valCard');if(!svg||!card||!window.VAL_DATA)return;
const D=window.VAL_DATA,NS='http://www.w3.org/2000/svg';
const C={line:'#9FD8DF',dim:'#FF5A1F',fill:'rgba(159,216,223,.12)',win:'rgba(159,216,223,.45)',txt:'#E6F0EB'};
const GY=200; let lastN=-1,lastType='';
const el=(tag,a,parent)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);(parent||svg).appendChild(e);return e};
const txt=(s,x,y,a,p)=>{const t=el('text',Object.assign({x,y,fill:C.txt,'font-family':'IBM Plex Sans Arabic, Cairo, sans-serif','font-size':12,'text-anchor':'middle'},a||{}),p);t.textContent=s;return t};
const on=id=>{const b=document.querySelector('#'+id+' button.on:not(.tog)');return b?b.dataset.v:null};
const toLatin=s=>(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));

function state(){
  const size=+toLatin(document.getElementById('sizeIn').value)||0;
  return {type:on('typeSel')||'house',fl:on('floorSel'),bs:!!document.querySelector('#floorSel .tog.on'),pos:on('posSel'),
    size,area:document.getElementById('areaIn').value.trim(),block:toLatin(document.getElementById('blockIn').value),
    feats:[...document.querySelectorAll('#featSel button.on')].map(b=>b.dataset.v)};
}

function windows(g,x,y,w,h,cols){const ww=Math.min(18,(w-16)/cols-8);const gap=(w-cols*ww)/(cols+1);
  for(let i=0;i<cols;i++)el('rect',{x:x+gap+i*(ww+gap),y:y+h*0.28,width:ww,height:h*0.42,fill:C.win,stroke:C.line,'stroke-width':1},g)}

function draw(){
  const s=state();svg.innerHTML='';
  // الأرض
  el('line',{x1:0,y1:GY,x2:360,y2:GY,stroke:C.line,'stroke-width':1.5});
  for(let x=4;x<360;x+=10)el('line',{x1:x,y1:GY+1,x2:x-6,y2:GY+7,stroke:C.line,'stroke-width':.6,opacity:.5});
  const sz=s.size||400;const W=Math.max(110,Math.min(220,150*Math.sqrt(sz/400)));const x0=200-W/2;
  const n=s.fl&&D.floors[s.fl]?D.floors[s.fl].n:(s.type==='house'||s.type==='villa'||s.type==='old'?2:0);
  const grow=(n!==lastN||s.type!==lastType);
  const fh=30;

  if(s.type==='land'){
    el('polygon',{points:`${x0},${GY} ${x0+W},${GY} ${x0+W-18},${GY-26} ${x0+18},${GY-26}`,fill:C.fill,stroke:C.line,'stroke-width':1.5,'stroke-dasharray':'5 4'});
    [[x0,GY],[x0+W,GY],[x0+W-18,GY-26],[x0+18,GY-26]].forEach(([x,y])=>{el('line',{x1:x,y1:y,x2:x,y2:y-16,stroke:C.dim,'stroke-width':2});el('polygon',{points:`${x},${y-16} ${x+9},${y-13} ${x},${y-10}`,fill:C.dim})});
    txt('أرض فضاء',200,GY-38,{'font-size':13});
  } else if(s.type==='bldg'){
    const bw=Math.min(W,150),bx=200-bw/2,floors=6;const g=el('g',grow?{class:'pop'}:{});
    for(let i=0;i<floors;i++){const y=GY-(i+1)*24;el('rect',{x:bx,y,width:bw,height:24,fill:C.fill,stroke:C.line,'stroke-width':1.2},g);windows(g,bx,y,bw,24,4)}
    el('rect',{x:bx+bw/2-9,y:GY-20,width:18,height:20,fill:'none',stroke:C.line},g);
  } else {
    const g=el('g',grow?{class:'pop'}:{});const full=Math.floor(n),frac=n-full;const old=s.type==='old',villa=s.type==='villa';
    for(let i=0;i<full;i++){const y=GY-(i+1)*fh;el('rect',{x:x0,y,width:W,height:fh,fill:C.fill,stroke:C.line,'stroke-width':1.4,'stroke-dasharray':old?'6 3':'none'},g);
      if(villa){el('rect',{x:x0+8,y:y+7,width:W*0.55,height:fh-14,fill:C.win,stroke:C.line},g);windows(g,x0+W*0.6,y,W*0.4,fh,1)}else windows(g,x0,y,W,fh,Math.max(2,Math.round(W/45)))}
    if(frac>0){const rw=W*(frac<0.4?0.36:0.56),y=GY-full*fh-fh;el('rect',{x:x0+W-rw,y,width:rw,height:fh,fill:C.fill,stroke:C.line,'stroke-width':1.4},g);windows(g,x0+W-rw,y,rw,fh,1)}
    const topY=GY-full*fh-(frac>0?fh:0);
    if(villa)el('line',{x1:x0-10,y1:GY-full*fh,x2:x0+W+10,y2:GY-full*fh,stroke:C.line,'stroke-width':3},g);
    else el('rect',{x:x0-2,y:GY-full*fh-4,width:W+4,height:4,fill:C.line},g);
    if(old){el('path',{d:`M${x0+W*0.3} ${GY-fh*0.2} l8 -10 l-6 -7 l9 -9`,stroke:C.dim,fill:'none','stroke-width':1.5},g)}
    el('rect',{x:x0+W*0.12,y:GY-fh*0.75,width:16,height:fh*0.75,fill:'none',stroke:C.line,'stroke-width':1.2},g);
    if(s.bs){el('rect',{x:x0,y:GY+2,width:W,height:22,fill:'rgba(255,90,31,.10)',stroke:C.dim,'stroke-width':1.2,'stroke-dasharray':'4 3',class:'pop'});txt('سرداب',x0+W/2,GY+17,{'font-size':11,fill:C.dim})}
    // ارتفاع
    if(n>0){const hx=x0+W+14;el('line',{x1:hx,y1:GY,x2:hx,y2:topY,stroke:C.dim,'stroke-width':1});
      el('line',{x1:hx-4,y1:topY,x2:hx+4,y2:topY,stroke:C.dim});el('line',{x1:hx-4,y1:GY,x2:hx+4,y2:GY,stroke:C.dim});
      txt(D.floors[s.fl]?D.floors[s.fl].t:'',hx+6,topY+(GY-topY)/2+4,{'text-anchor':'end','font-size':11,fill:C.dim})}
  }
  // مقاس الأرض
  const dy=s.bs?GY+40:GY+30;
  el('line',{x1:x0,y1:dy,x2:x0+W,y2:dy,stroke:C.dim,'stroke-width':1.2});
  el('polygon',{points:`${x0},${dy} ${x0+7},${dy-4} ${x0+7},${dy+4}`,fill:C.dim});el('polygon',{points:`${x0+W},${dy} ${x0+W-7},${dy-4} ${x0+W-7},${dy+4}`,fill:C.dim});
  el('line',{x1:x0,y1:dy-8,x2:x0,y2:dy+8,stroke:C.dim});el('line',{x1:x0+W,y1:dy-8,x2:x0+W,y2:dy+8,stroke:C.dim});
  const lbl=txt(s.size?s.size+' م²':'المساحة؟',200,dy+18,{'font-size':13,fill:C.dim,'font-weight':700});

  // مميزات: شجر للساحة، مسجد
  if(s.feats.includes('sq'))[0,1].forEach(i=>{const tx=x0-30-i*20;el('line',{x1:tx,y1:GY,x2:tx,y2:GY-16,stroke:C.line,'stroke-width':1.5});el('circle',{cx:tx,cy:GY-24,r:10-i*2,fill:'rgba(159,216,223,.25)',stroke:C.line})});
  if(s.feats.includes('mosque')){const mx=x0+W+46;el('path',{d:`M${mx-14} ${GY} v-22 a14 14 0 0 1 28 0 v22`,fill:C.fill,stroke:C.line,'stroke-width':1.3});el('rect',{x:mx+20,y:GY-56,width:7,height:56,fill:C.fill,stroke:C.line});el('circle',{cx:mx+23.5,cy:GY-60,r:3,fill:C.line})}

  // مخطط الموقع (الزاوية العلوية)
  const px=18,py=16,ps=56;
  el('rect',{x:px-8,y:py-8,width:ps+16,height:ps+16,fill:'rgba(6,43,42,.6)',stroke:'rgba(159,216,223,.3)'});
  el('rect',{x:px+8,y:py+8,width:ps-16,height:ps-16,fill:'rgba(159,216,223,.18)',stroke:C.line,'stroke-width':1.5});
  const road=(x,y,w,h,thin)=>el('rect',{x,y,width:w,height:h,fill:C.dim,opacity:thin?.6:1});
  const P=s.pos;
  if(P){road(px-8,py+ps-2,ps+16,P==='main'?10:6);
    if(P==='main')el('line',{x1:px-6,y1:py+ps+3,x2:px+ps+6,y2:py+ps+3,stroke:'#fff','stroke-dasharray':'4 3'});
    if(P==='corner'||P==='ras')road(px-8,py-8,6,ps+16);
    if(P==='ras')road(px+ps+2,py-8,6,ps+16);
    if(P==='two')road(px-8,py-8,ps+16,6);
    if(P==='sikka')road(px-8,py-8,3,ps+16,true);
    txt(D.pos[P].t,px+ps/2,py+ps+28,{'font-size':11,fill:C.dim});
  } else txt('الموقع؟',px+ps/2,py+ps/2+4,{'font-size':11});

  // دبوس المنطقة
  if(s.area){const t=s.area+(s.block?' ق'+s.block:'');const pinX=300;
    el('path',{d:`M${pinX} 58 c-11 -13 -16 -20 -16 -28 a16 16 0 0 1 32 0 c0 8 -5 15 -16 28z`,fill:C.dim});
    el('circle',{cx:pinX,cy:30,r:6,fill:'#062B2A'});txt(t,pinX,78,{'font-size':13,'font-weight':700})}

  lastN=n;lastType=s.type;
  // سطر وصف
  const parts=[];const ty={house:'بيت',villa:'فيلا حديثة',old:'بيت قديم',land:'أرض',bldg:'عمارة'}[s.type];parts.push(ty);
  if(s.fl&&s.type!=='land'&&s.type!=='bldg')parts.push(D.floors[s.fl].t+(s.bs?' + سرداب':''));
  if(s.pos)parts.push(D.pos[s.pos].t);if(s.size)parts.push(s.size+' م²');if(s.area)parts.push(s.area+(s.block?' قطعة '+s.block:''));
  document.getElementById('readout').textContent=parts.length>1?parts.join('، '):'اختر التفاصيل وشوف عقارك يتبني قدامك';
}
let raf=0;const later=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>setTimeout(draw,0))};
card.addEventListener('click',later);card.addEventListener('input',later);card.addEventListener('change',later);
new MutationObserver(later).observe(card,{attributes:true,subtree:true,attributeFilter:['class']});
draw();
})();
