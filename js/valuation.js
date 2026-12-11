(function(){
const D=window.VAL_DATA; if(!D) return;
const $=id=>document.getElementById(id);
const st={type:'house',pos:null,ipos:null,cond:null,plot:'plot',floor:null,bs:false,fin:'asis',desc:'',feats:new Set()};
const fmt=n=>Math.round(n).toLocaleString('en-US');
const norm=s=>(s||'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const toLatin=s=>(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

// قائمة المناطق: السكن الخاص (D.areas) منفصل عن الاستثماري (D.inv)
const isInv=t=>(t||st.type)==='inv'||(t||st.type)==='bldg';
D.curList=D.areas;
const dl=$('areaList');
D.areas.forEach(a=>{const o=document.createElement('option');o.value=a.n;o.label=a.g;dl.appendChild(o)});
function findArea(txt,list){
  const t=' '+norm(txt)+' ';let best=null,len=0;
  (list||D.curList).forEach(a=>[a.n,...a.a].forEach(k=>{
    const nk=norm(k), bare=nk.replace(/^ال/,'');
    [nk,bare].forEach(x=>{ if(x.length>=3 && t.includes(x) && x.length>len){best=a;len=x.length} });
  }));
  return best;
}

// اختيار الشيبس
function bindChips(id,key,cb){
  $(id).querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{setChip(id,key,b.dataset.v);cb&&cb()}));
}
function setChip(id,key,v){
  st[key]=v;$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));
  if(key==='type'){ $('rentFld').hidden=v!=='bldg'; const f=$('floorFld'); if(f) f.hidden=!(v==='house'||v==='villa');
    const inv=isInv(v);D.curList=inv?D.inv:D.areas;$('posFld').hidden=inv;$('posFldInv').hidden=!inv;const bi=$('blockIn');if(bi&&bi.closest('.fl'))bi.closest('.fl').hidden=inv;if(bi&&bi.closest('.fl-row'))bi.closest('.fl-row').style.gridTemplateColumns=inv?'1fr':'';const bf=$('bldgFld');if(bf)bf.hidden=v!=='bldg';const fs=$('featStep');if(fs)fs.hidden=inv;
    const ai=$('areaIn');if(ai.value&&!D.curList.some(a=>norm(a.n)===norm(ai.value))){ai.value='';ai.dispatchEvent(new Event('change'))}
    if(typeof syncPlot==='function')syncPlot(); }
}
bindChips('typeSel','type');bindChips('posSel','pos');bindChips('posSelInv','ipos');bindChips('condSel','cond');bindChips('plotSel','plot');if($('finSel'))bindChips('finSel','fin');
Object.entries(D.feats).forEach(([k,v])=>{const b=document.createElement('button');b.type='button';b.dataset.v=k;b.textContent=v.t;if(v.f<0)b.className='neg';
  b.addEventListener('click',()=>{st.feats.has(k)?st.feats.delete(k):st.feats.add(k);b.classList.toggle('on',st.feats.has(k))});$('featSel').appendChild(b)});
function setFeat(k){st.feats.add(k);const b=$('featSel').querySelector('[data-v='+k+']');b&&b.classList.add('on')}
$('floorSel').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.v==='bs'){st.bs=!st.bs;b.classList.toggle('on',st.bs)}else setFloor(b.dataset.v)}));
function setFloor(v){st.floor=v;$('floorSel').querySelectorAll('button:not(.tog)').forEach(x=>x.classList.toggle('on',x.dataset.v===v))}
function setBs(v){st.bs=v;$('floorSel').querySelector('.tog').classList.toggle('on',v)}
function curArea(){return D.curList.find(a=>norm(a.n)===norm($('areaIn').value))||null}
function syncPlot(){const a=curArea();$('plotFld').hidden=!(a&&a.mixed&&!isInv());const h=$('sizeHint');if(h){h.textContent=a&&a.sizes?'المساحات المعتادة في '+a.n+': '+a.sizes:'';h.hidden=!(a&&a.sizes)}}
$('areaIn').addEventListener('input',syncPlot);$('areaIn').addEventListener('change',syncPlot);

// تحليل الوصف (صوت أو كتابة)
const WORDNUM=[[/الف(ين)?\s*و\s*خمس?م(ي|ائ)ه/,1500],[/الفين/,2000],[/الف/,1000],[/تسعم(ي|ائ)ه/,900],[/ثمانم(ي|ائ)ه|ثمنم(ي|ائ)ه/,800],[/سبعم(ي|ائ)ه\s*و\s*خمسين/,750],[/سبعم(ي|ائ)ه/,700],[/ستم(ي|ائ)ه/,600],[/خمسم(ي|ائ)ه/,500],[/(اربع|أربع)م(ي|ائ)ه/,400],[/ثلاثم(ي|ائ)ه\s*و\s*خمسه?\s*و\s*سبعين/,375],[/(ثلاث|تلات|ثلث)م(ي|ائ)ه/,300]];
function parse(raw){
  const t=norm(toLatin(raw));const got=[];
  if(/عماره|بنايه/.test(t)){setChip('typeSel','type','bldg');got.push('عمارة')}
  else if(/استثماري/.test(t)){setChip('typeSel','type','inv');got.push('أرض استثمارية')}
  else if(/فيلا|فله|فيله/.test(t)){setChip('typeSel','type','villa');got.push('فيلا')}
  else if(/هدام|قديم/.test(t)){setChip('typeSel','type','old');got.push('بيت قديم')}
  else if(/ارض|قسيمه/.test(t)){setChip('typeSel','type','land');got.push('أرض')}
  else if(/بيت|منزل|بيتي/.test(t)){setChip('typeSel','type','house');got.push('بيت')}
  const T3='(?:3|ثلاث|ثلاثه|تلات|تلاته)\\s*(?:ادوار|دور)';
  const fl=[[new RegExp(T3+'\\s*و\\s*نص'),'f35','3 أدوار ونص'],[new RegExp(T3+'\\s*و\\s*ربع'),'f325','3 أدوار وربع'],[new RegExp(T3),'f3','3 أدوار'],
    [/دورين\s*و\s*نص/,'f25','دورين ونص'],[/دورين\s*و\s*ربع/,'f225','دورين وربع'],[/دورين/,'f2','دورين'],[/دور\s*و\s*ربع/,'f125','دور وربع'],[/دور واحد|ارضي فقط|دور ارضي/,'f1','دور واحد']];
  for(const[r,v,lbl]of fl){if(r.test(t)){setFloor(v);got.push(lbl);break}}
  if(/سرداب|قبو/.test(t)){setBs(true);got.push('سرداب')}
  if(/ساحه|حديقه/.test(t)){setFeat('sq');got.push('مقابل ساحة')}
  if(/خدمات|جمعيه/.test(t)){setFeat('svc');got.push('قريب من الخدمات')}
  if(/مدخل\s*و\s*مخرج/.test(t)){setFeat('easy');got.push('مدخل ومخرج سهل')}
  if(/ارتداد/.test(t)){setFeat('setb');got.push('ارتداد')}
  if(/سكه\s*جانبي/.test(t)){setFeat('sidea');got.push('سكة جانبية')}
  if(/سكه\s*(خلفي|ورا|وراء)/.test(t)){setFeat('backa');got.push('سكة خلفية')}
  if(/مسجد/.test(t)){setFeat('mosque')}
  if($('finSel')){if(/هدام/.test(t)&&st.type!=='old')setChip('finSel','fin','hadam');else if(/سوبر\s*ديلوكس|ديلوكس|تشطيب\s*(ممتاز|فاخر|راقي)/.test(t))setChip('finSel','fin','lux');else if(/جيد\s*جدا|زين\s*وايد/.test(t))setChip('finSel','fin','vgood');else if(/مجدد|مرمم|تشطيب\s*(جيد|زين|حلو)/.test(t))setChip('finSel','fin','good');else if(/على\s*وضعه|ع\s*وضعه/.test(t))setChip('finSel','fin','asis')}
  if(/راس|3 جهات|ثلاث جهات|3 شوارع|ثلاث شوارع/.test(t)){setChip('posSel','pos','ras');got.push('راس 3 شوارع')}
  else if(/سكه/.test(t)&&!/سكه\s*(جانبي|خلفي|ورا|وراء)/.test(t)){setChip('posSel','pos','sikka');got.push('شارع وسكة')}
  else if(/بطن\s*و\s*ظهر/.test(t)){setChip('posSel','pos','two');got.push('بطن وظهر')}
  else if(/زاويه|زاوية|ركن/.test(t)){setChip('posSel','pos','corner');got.push('زاوية')}
  else if(/رئيسي|شارع عام|طريق/.test(t)){setChip('posSel','pos','main');got.push('شارع رئيسي')}
  else if(/داخلي|شارع واحد/.test(t)){setChip('posSel','pos','inner');got.push('شارع داخلي')}
  // المساحة
  let size=null;const m=t.match(/(\d{3,4})\s*(م|متر|مربع)/)||t.match(/مساحه?\s*(\d{3,4})/)||t.match(/\b(\d{3,4})\b/);
  if(m){const v=+m[1];if(v>=100&&v<=5000)size=v}
  if(!size){for(const[r,v]of WORDNUM){if(r.test(t)){size=v;break}}}
  if(size){$('sizeIn').value=size;got.push(size+' م²')}
  // الإيجار
  const r=t.match(/(ايجار|دخل)[^\d]{0,15}(\d{3,6})/);if(r){$('rentIn').value=r[2];got.push('إيجار '+r[2])}
  if(/حكومي|حكومه|اسكان/.test(t)){setChip('plotSel','plot','gov');got.push('بيت حكومي')}
  else if(/قسيمه/.test(t)){setChip('plotSel','plot','plot')}
  const bk=t.match(/(?:^|\s)(?:ق|قطعه|قطعة)\s*(\d{1,2})(?!\d)/);if(bk){$('blockIn').value=bk[1];got.push('قطعة '+bk[1])}
  let a=findArea(t);
  if(!a){const ia=findArea(t,D.inv);if(ia&&!findArea(t,D.areas)&&!isInv()){setChip('typeSel','type',/عماره|بنايه/.test(t)?'bldg':'inv');got.push(D.type[st.type].t)}a=findArea(t)}
  if(a){$('areaIn').value=a.n;got.push(a.n)}
  if(st.type==='bldg'){if(/هدام/.test(t))setChip('condSel','cond','hadam');else if(/جديد/.test(t))setChip('condSel','cond','new');else if(/قديم/.test(t))setChip('condSel','cond','old');const fm=t.match(/(\d{1,2})\s*(?:دور|ادوار|أدوار)/);if(fm)$('bldgFloors').value=fm[1];if(/سرداب/.test(t))$('bldgBs').checked=true;if(/محل/.test(t))$('bldgShop').checked=true;if(/زاويه/.test(t)&&$('invCorner'))$('invCorner').checked=true}
  if(isInv()){if(/الخليج|ساحلي|بحر/.test(t)){setChip('posSelInv','ipos','coast')}else if(/دائري|سريع|طريق المطار|طريق الفحيحيل/.test(t)){setChip('posSelInv','ipos','hw')}else if(/رئيسي/.test(t)){setChip('posSelInv','ipos','main')}else if(/داخلي|شارع واحد/.test(t)){setChip('posSelInv','ipos','int')}}
  syncPlot();
  st.desc=raw.trim();
  return got;
}
function showGot(got,el){
  el.hidden=false;
  el.innerHTML='<div class="heard">«'+st.desc.replace(/[<>]/g,'')+'»</div>'+(got.length?'<div class="got">'+got.map(g=>'<span>✓ '+g+'</span>').join('')+'</div><div class="gotok">عبّينا البيانات تحت، راجعها واضغط احسب</div>':'<div class="gotno">ما قدرنا نفهم كل التفاصيل، كمّلها تحت</div>');
}

// التبويبات
document.querySelectorAll('.vtab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.vtab').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.vpane').forEach(p=>p.classList.toggle('on',p.dataset.p===b.dataset.m));
}));
$('parseBtn').addEventListener('click',()=>{
  const v=$('freeText').value;if(!v.trim())return;
  const got=parse(v);
  let box=document.getElementById('textGot');
  if(!box){box=document.createElement('div');box.id='textGot';box.className='transcript';$('parseBtn').after(box)}
  showGot(got,box);
  document.getElementById('typeSel').scrollIntoView({behavior:'smooth',block:'center'});
});

// الصوت
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,listening=false;
if(!SR){$('noSup').hidden=false;$('orb').classList.add('off')}
$('orb').addEventListener('click',()=>{
  if(!SR){document.querySelector('.vtab[data-m=text]').click();return}
  if(listening){rec&&rec.stop();return}
  rec=new SR();rec.lang='ar-KW';rec.interimResults=true;rec.maxAlternatives=1;rec.continuous=false;
  let final='';
  rec.onstart=()=>{listening=true;$('orb').classList.add('live');$('orbLbl').textContent='نسمعك... تكلم';$('transcript').hidden=false;$('transcript').innerHTML='<div class="heard">...</div>'};
  rec.onresult=e=>{let s='';for(const r of e.results){s+=r[0].transcript}final=s;$('transcript').innerHTML='<div class="heard">«'+s.replace(/[<>]/g,'')+'»</div>'};
  rec.onerror=e=>{ $('orbLbl').textContent=e.error==='not-allowed'?'اسمح للمايك من المتصفح':'ما وصلنا صوت، جرّب مرة ثانية'};
  rec.onend=()=>{listening=false;$('orb').classList.remove('live');
    if(final){$('orbLbl').textContent='اضغط وتكلم مرة ثانية';showGot(parse(final),$('transcript'));
      if(window.gtag)gtag('event','valuation_voice')}
    else if($('orbLbl').textContent==='نسمعك... تكلم'){$('orbLbl').textContent='اضغط وتكلم'}};
  try{rec.start()}catch(_){}
});

// الحساب
function err(m){const e=$('ferr');e.textContent=m;e.hidden=!m}
function countUp(el,to){
  const t0=performance.now(),dur=1400;
  (function f(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=fmt(to*e);if(p<1)requestAnimationFrame(f)})(t0);
}
function calcInv(){
  const area=D.inv.find(a=>norm(a.n)===norm($('areaIn').value))||findArea($('areaIn').value,D.inv);
  const size=+toLatin($('sizeIn').value);
  if(!area){err('اختر المنطقة من القائمة (المناطق الاستثمارية)');$('areaIn').focus();return}
  if(!size||size<100||size>10000){err('اكتب مساحة الأرض بالمتر (مثلاً 750)');$('sizeIn').focus();return}
  if(!st.ipos){err('اختر موقع العقار');$('posFldInv').scrollIntoView({behavior:'smooth',block:'center'});return}
  err('');$('areaIn').value=area.n;
  const corner=$('invCorner')&&$('invCorner').checked;
  const ppm=(area[st.ipos]||area.main||area.int)*(corner?1+D.invCorner:1);const posT=D.invPos[st.ipos].t+(corner?' زاوية':'');const rent=+toLatin($('rentIn').value);
  const landV=ppm*size;let mid=landV,basis='';let fl=0,cond=null;
  if(st.type==='bldg'){
    fl=+toLatin($('bldgFloors').value);
    if(!st.cond){err('اختر حالة العمارة');$('bldgFld').scrollIntoView({behavior:'smooth',block:'center'});return}
    if(st.cond!=='hadam'&&(!fl||fl<1||fl>30)){err('اكتب عدد أدوار العمارة');$('bldgFloors').focus();return}
    cond=D.bldgCond[st.cond];const bIn=+toLatin(($('bldgBuilt')||{}).value||'');
    const built=bIn>=100?Math.min(bIn,size*D.bldgMaxBuilt):size*Math.min(D.bldgRatioMax,fl*D.bldgRatioPerFloor);
    let costV=built*cond.v;if($('bldgBs')&&$('bldgBs').checked)costV+=size*0.8*cond.v*D.bldgBsmt;
    mid=(landV+costV)*(($('bldgShop')&&$('bldgShop').checked&&st.cond!=='hadam')?1+D.bldgShop:1);basis='قيمة الأرض ('+fmt(landV)+') + البنيان ('+fmt(costV)+')';
    if(rent>0){const incV=rent*12/(area.yld/100);mid=(incV*2+mid)/3;basis='على أساس دخل الإيجار ('+fmt(rent)+' د.ك شهرياً وعائد '+area.yld+'%) مع قيمة الأرض والبنيان'}
  }
  const shown=Math.floor((mid-D.startBelow)/5000)*5000;
  const r=$('valRes');r.hidden=false;
  $('resSub').textContent=D.type[st.type].t+' في '+area.n+'، مساحة الأرض '+fmt(size)+' م²، '+posT+(st.type==='bldg'?'، '+(st.cond==='hadam'?'هدام':fl+' أدوار، '+cond.t+($('bldgBs').checked?'، سرداب':'')+($('bldgShop').checked?'، محل':'')):'');
  $('resPpm').textContent=(basis?basis+'. ':'')+'متوسط سعر متر الاستثماري في '+area.n+' ('+posT+') حوالي '+fmt(ppm)+' د.ك حسب تقارير السوق';
  $('resNote').textContent=(st.type==='bldg'&&!rent?'التقييم من غير الدخل تقريبي (ممكن يفرق لحد 15%)، اكتب الإيجار الشهري عشان يبقى أدق. ':'')+'تقدير مبدئي للعقار الاستثماري من متوسطات السوق، مش تثمين رسمي. السعر الفعلي يختلف حسب نسبة البناء وحالة العمارة والدخل الفعلي.';
  countUp($('resMid'),shown);
  const msg='السلام عليكم، سويت تقييم لعقاري من موقعكم وأبي تقييم دقيق:\n- النوع: '+D.type[st.type].t+'\n- المنطقة: '+area.n+'\n- مساحة الأرض: '+size+' م²\n- الموقع: '+posT+(st.type==='bldg'?'\n- العمارة: '+(st.cond==='hadam'?'هدام':fl+' أدوار، '+cond.t+($('bldgBs').checked?'، سرداب':'')+($('bldgShop').checked?'، محل':'')+(+toLatin($('bldgBuilt').value)>=100?'، مساحة البناء '+toLatin($('bldgBuilt').value)+' م²':'')):'')+(st.type==='bldg'&&rent?'\n- الإيجار الشهري: '+fmt(rent)+' د.ك':'')+'\n- التقييم المبدئي: حوالي '+fmt(shown/1000)+' ألف د.ك'+(st.desc?'\n- الوصف: '+st.desc:'');
  $('waBtn').href='https://wa.me/96598926543?text='+encodeURIComponent(msg);
  r.scrollIntoView({behavior:'smooth',block:'start'});
  if(window.gtag)gtag('event','valuation_done',{area:area.n,type:st.type});
}
$('calcBtn').addEventListener('click',()=>{
  if(isInv())return calcInv();
  const area=D.areas.find(a=>norm(a.n)===norm($('areaIn').value))||findArea($('areaIn').value);
  const size=+toLatin($('sizeIn').value);
  if(!area){const ia=findArea($('areaIn').value,D.inv);err(ia&&$('areaIn').value.trim()?ia.n+' منطقة استثمارية، اختر نوع العقار (عمارة) أو (أرض استثمارية)':'اختر المنطقة من القائمة');$('areaIn').focus();return}
  if(!size||size<100||size>5000){err('اكتب المساحة بالمتر (مثلاً 400)');$('sizeIn').focus();return}
  const block=+toLatin($('blockIn').value);
  if(!block||block<1||block>20){err('اكتب رقم القطعة');$('blockIn').focus();return}
  const needFl=st.type==='house'||st.type==='villa';
  if(needFl&&!st.floor){err('اختر عدد الأدوار');$('floorFld').scrollIntoView({behavior:'smooth',block:'center'});return}
  if(!st.pos){err('اختر موقع العقار على الشارع');$('posFld').scrollIntoView({behavior:'smooth',block:'center'});return}
  err('');$('areaIn').value=area.n;
  const rent=+toLatin($('rentIn').value);
  let mid,basis;
  let ppm=(area.src==='list'?area.ppm*(1-D.listDisc):area.ppm);
  const gF=area.govF!=null?area.govF:D.govF;
  // نوع القطعة تلقائي: govB قطع بيوت حكومية، plotB قطع قسايم. baseGov = متوسط المنطقة على مستوى الحكومي
  const inGovB=!!(area.govB&&area.govB.includes(block)),inPlotB=!!(area.plotB&&area.plotB.includes(block));
  const isGov=inGovB||(area.mixed&&st.plot==='gov'),isPlotB=inPlotB&&!isGov;
  const lMul=area.baseGov?(isPlotB?1/gF:1):(isGov?gF:1);ppm*=lMul;
  const bld=(fl,bs,sz,villa)=>((D.floors[fl]?D.floors[fl].n:2.5)*D.floorCost400+(bs?D.basementCost400:0))*Math.pow(sz/400,D.floorExp||1)*(villa?D.villaF:1);
  // المقارنة: أسعار المكتب الفعلية أولاً، وإلا عروض المواقع (بعد الخصم). القطعة تأثيرها محدود بـ blockCap
  let compsUsed=0,compsReal=false,blockAdj=0;
  const effOf=(c,disc)=>{const landC=c.p*(1-disc)-bld(c.fl,c.bs,c.sz,false);return landC/(c.sz*D.sizeF(c.sz)*D.pos[c.pos||'inner'].f)};
  const median=a=>{a=a.slice().sort((x,y)=>x-y);return a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2};
  let pool=null,disc=0;
  if(area.real&&area.real.length){pool=area.real;disc=0;compsReal=true}
  else if(area.comps&&area.comps.length>=3){pool=area.comps;disc=D.listDisc}
  if(pool){
    ppm=median(pool.map(c=>effOf(c,disc)))*lMul;compsUsed=pool.length;
    const bc=(area.comps||[]).filter(c=>c.b===block);
    if(bc.length>=2&&area.comps.length>=3){
      const all=median(area.comps.map(c=>effOf(c,D.listDisc))),blk=median(bc.map(c=>effOf(c,D.listDisc)));
      blockAdj=Math.max(-D.blockCap,Math.min(D.blockCap,(blk-all)*size));
    }
  }
  // لو المنطقة ليها houseM: سعر متر الأرض = (البيت المعتاد − قيمة بنائه المعتادة) عشان الأرض والهدام يمشوا مع البيوت
  if(area.houseM&&!compsReal){
    const tF0=area.typFl||D.houseTypFloors,tB0=area.typBs!=null?area.typBs:D.houseTypBs;
    const typB0=(tF0*D.floorCost400+tB0*D.basementCost400)*Math.pow(size/400,D.floorExp||1);
    const typ0=area.houseM*((area.sizeE&&size>400)?400*Math.pow(size/400,area.sizeE):size*D.sizeF(size)/1.03);
    ppm=Math.max(area.ppm,(typ0-typB0)/(size*D.sizeF(size)))*lMul;
  }
  const PF=(area.posF&&area.posF[st.pos])||D.pos[st.pos].f;
  let ff=0;st.feats.forEach(k=>ff+=D.feats[k].f);ff=Math.max(-D.featCap,Math.min(D.featCap,ff));
  const land=(1+ff)*ppm*D.sizeF(size)*PF*size;
  // الأراضي والهدام: سعر متر أرض خاص (landPpm من عروض الأراضي وصفقات الوزارة) وفروق مواقع أكبر من البيوت (landPos)
  const LPF=(area.landPosF&&area.landPosF[st.pos])||(D.landPos&&D.landPos[st.pos])||PF;
  const ppmL=area.landPpm?area.landPpm*lMul:ppm;
  const landV=(1+ff)*ppmL*D.sizeF(size)*LPF*size;
  if(st.type==='land'||st.type==='old'||st.type==='bldg')ppm=ppmL;
  // أسعار القطع من صفقات وزارة العدل: تأثيرها محدود بـ 5000 د.ك
  if(!blockAdj&&!inGovB&&!inPlotB&&area.blocks&&area.blocks[block])blockAdj=Math.max(-D.blockCap,Math.min(D.blockCap,(area.blocks[block]-1)*land));
  if(st.type==='bldg'&&rent>0){mid=rent*12/D.bldgYield;basis='على أساس دخل الإيجار ('+fmt(rent)+' د.ك شهرياً)'}
  else if(st.type==='bldg'){mid=landV;basis='قيمة الأرض فقط، أضف الإيجار الشهري عشان نحسب العمارة بالدخل'}
  else if(st.type==='house'||st.type==='villa'){
    const build=bld(st.floor,st.bs,size,st.type==='villa');const FIN=(D.finish&&D.finish[st.fin])||null;
    if(area.houseM&&!compsReal){
      // مباشرة من صفقات بيوت وزارة العدل: بيت معتاد (3 أدوار، شارع واحد) = houseM × المساحة، وبعدين نعدّل الفرق
      const Seff=(area.sizeE&&size>400)?400*Math.pow(size/400,area.sizeE):size*D.sizeF(size)/1.03;const xb=Math.min(270,0.45*area.houseM),landPart=(area.houseM-xb)*Seff;
      const typ=area.houseM*Seff;
      const tF=area.typFl||D.houseTypFloors,tB=area.typBs!=null?area.typBs:D.houseTypBs;
      const typBuild=(tF*D.floorCost400+tB*D.basementCost400)*Math.pow(size/400,D.floorExp||1);
      const flAdj=build-typBuild;
      mid=typ+flAdj+landPart*((1+ff)*PF-1)+landPart*(lMul-1)+blockAdj;
    } else mid=land+build+blockAdj;
    if(FIN){if(FIN.hadam)mid=landV+blockAdj;else if(FIN.add)mid+=FIN.add*Math.pow(size/300,D.floorExp||1)}
    basis=''}
  else {mid=landV*D.type[st.type].f;basis=''}
  if(!(st.type==='house'||st.type==='villa'))mid+=blockAdj;
  const shown=Math.floor((mid-D.startBelow)/5000)*5000;
  const r=$('valRes');r.hidden=false;
  $('resSub').textContent=D.type[st.type].t+(isGov?' حكومي':isPlotB?' قسيمة':'')+' في '+area.n+'، قطعة '+block+'، مساحة '+size+' م²، '+D.pos[st.pos].t+((st.type==='house'||st.type==='villa')?'، '+D.floors[st.floor].t+(st.bs?' وسرداب':'')+(st.fin&&st.fin!=='asis'&&D.finish&&D.finish[st.fin]?(st.fin==='hadam'?'، هدام':'، تشطيب '+D.finish[st.fin].t):''):'');
  
  $('resPpm').textContent=(basis?basis+'. ':'')+('متوسط سعر المتر في '+area.n+(isGov?' (قطعة بيوت حكومية)':isPlotB?' (قطعة قسايم)':'')+' حوالي '+fmt(ppm)+' د.ك'+(compsReal?' حسب صفقات حقيقية في المنطقة':area.src==='moj'?' حسب صفقات وزارة العدل والعروض الحالية':''));
  $('resNote').textContent='تقدير مبدئي من متوسطات السوق (تحديث '+D.updated+') وما يعتبر تثمين رسمي. السعر الفعلي يختلف حسب حالة البناء والتشطيب والموقع الدقيق.';
  
  countUp($('resMid'),shown);
  const msg='السلام عليكم، سويت تقييم لعقاري من موقعكم وأبي تقييم دقيق:\n'+
    '- النوع: '+D.type[st.type].t+(isGov?' (حكومي)':isPlotB?' (قسيمة)':'')+'\n- المنطقة: '+area.n+' قطعة '+block+((st.type==='house'||st.type==='villa')?'\n- الأدوار: '+D.floors[st.floor].t+(st.bs?' + سرداب':'')+(D.finish&&D.finish[st.fin]?'\n- التشطيب: '+D.finish[st.fin].t:''):'')+'\n- المساحة: '+size+' م²\n- الموقع: '+D.pos[st.pos].t+
    (st.type==='bldg'&&rent?'\n- الإيجار الشهري: '+fmt(rent)+' د.ك':'')+
    '\n- التقييم المبدئي: حوالي '+fmt(shown/1000)+' ألف د.ك'+(st.desc?'\n- الوصف: '+st.desc:'');
  $('waBtn').href='https://wa.me/96598926543?text='+encodeURIComponent(msg);
  r.scrollIntoView({behavior:'smooth',block:'start'});
  if(window.gtag)gtag('event','valuation_done',{area:area.n,type:st.type});
});
$('waBtn').addEventListener('click',()=>{if(window.gtag)gtag('event','valuation_whatsapp')});
$('againBtn').addEventListener('click',()=>{$('valRes').hidden=true;$('valCard').scrollIntoView({behavior:'smooth'})});
})();
