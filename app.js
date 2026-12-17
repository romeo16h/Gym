'use strict';
/* ================= البرنامج ================= */
const YTQ=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
const EX={
 'incline-bench-press':{n:'Incline Bench Press',m:'Incline Bench · Barbell',t:'Upper Chest',y:'how to incline barbell bench press proper form'},
 'chest-fly':{n:'Chest Fly',m:'Matrix Pec Fly Machine',t:'Chest',y:'Matrix pec fly machine how to'},
 'close-grip-pulldown':{n:'Close-Grip Pulldown',m:'Matrix Lat Pulldown · V-Handle',t:'Lats',y:'close grip lat pulldown v handle proper form'},
 'wide-grip-row':{n:'Wide-Grip Row',m:'Matrix Seated Row · Wide Bar',t:'Upper Back',y:'wide grip seated cable row proper form'},
 'lateral-raise':{n:'Lateral Raise',m:'Matrix Lateral Raise Machine',t:'Side Delts',y:'Matrix lateral raise machine how to'},
 'rear-delts':{n:'Rear Delts',m:'Matrix Rear Delt / Pec Fly',t:'Rear Delts',y:'rear delt fly machine reverse pec deck proper form'},
 'preacher-curl':{n:'Preacher Curl',m:'Preacher Curl Bench',t:'Biceps',y:'preacher curl proper form'},
 'triceps-pushdown':{n:'Triceps Pushdown',m:'Matrix Cable Station',t:'Triceps',y:'triceps pushdown cable proper form'},
 'leg-extension':{n:'Leg Extension',m:'Matrix Leg Extension',t:'Quads',y:'Matrix leg extension machine how to'},
 'leg-curl':{n:'Leg Curl',m:'Matrix Prone Leg Curl',t:'Hamstrings',y:'Matrix prone leg curl machine how to'},
 'hack-squat':{n:'Hack Squat',m:'Matrix Hack Squat',t:'Quads · Glutes',y:'hack squat machine proper form'},
 'deadlift':{n:'Deadlift',m:'Olympic Barbell',t:'Back · Hamstrings',y:'how to deadlift proper form'},
 'calves':{n:'Calves',m:'Matrix Standing Calf',t:'Calves',y:'standing calf raise machine proper form'},
 'bench-press':{n:'Bench Press',m:'Flat Bench · Barbell',t:'Chest',y:'how to bench press proper form'},
 'dips':{n:'Dips',m:'Dip Station',t:'Chest · Triceps',y:'chest dips proper form'},
 'wide-grip-pulldown':{n:'Wide-Grip Pulldown',m:'Matrix Lat Pulldown · Wide Bar',t:'Lats',y:'wide grip lat pulldown proper form'},
 'close-grip-row':{n:'Close-Grip Row',m:'Matrix Seated Row · V-Handle',t:'Mid Back',y:'close grip seated cable row proper form'},
 'shoulder-press':{n:'Shoulder Press',m:'Matrix Shoulder Press',t:'Shoulders',y:'Matrix shoulder press machine how to'},
 'hammer-curl':{n:'Hammer Curl',m:'Dumbbells',t:'Biceps · Forearms',y:'hammer curl proper form'},
 'hip-adduction':{n:'Hip Adduction',m:'Matrix Hip Adductor',t:'Inner Thighs',y:'hip adduction machine proper form'},
 'hip-abduction':{n:'Hip Abduction',m:'Matrix Hip Abductor',t:'Outer Hips · Glutes',y:'hip abduction machine proper form'},
};
const DAYS=[
 {d:'اليوم 1',k:'Upper',ex:['incline-bench-press','chest-fly','close-grip-pulldown','wide-grip-row','lateral-raise','rear-delts','preacher-curl','triceps-pushdown']},
 {d:'اليوم 2',k:'Legs', ex:['leg-extension','leg-curl','hack-squat','deadlift','calves']},
 {d:'اليوم 3',k:'Upper',ex:['bench-press','dips','wide-grip-pulldown','close-grip-row','shoulder-press','hammer-curl','triceps-pushdown']},
 {d:'اليوم 4',k:'Legs', ex:['hack-squat','leg-extension','leg-curl','hip-adduction','hip-abduction']},
];

/* ================= التخزين ================= */
const K={log:'gym.log.v2',seeded:'gym.seeded.v2',day:'gym.day',rest:'gym.rest',lastDay:'gym.lastDay'};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},
          set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}}};
let LOG=ls.get(K.log,{});

function mergeInto(target,src){ // يدمج بدون تكرار (حسب وقت التسجيل) — ما يحذف شي
  let added=0;
  for(const s in src){
    if(!Array.isArray(src[s]))continue;
    const have=new Set((target[s]||[]).map(x=>x.ts));
    const add=src[s].filter(x=>x&&typeof x.ts==='number'&&x.w>0&&x.r>0&&!have.has(x.ts));
    if(add.length){target[s]=[...(target[s]||[]),...add].sort((a,b)=>a.ts-b.ts);added+=add.length}
  }
  return added;
}
if(!ls.get(K.seeded,false)&&window.SEED_LOG){
  mergeInto(LOG,window.SEED_LOG);
  if(ls.set(K.log,LOG)) ls.set(K.seeded,true);
}
const saveLog=()=>ls.set(K.log,LOG);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}

/* ================= أدوات ================= */
const $=s=>document.querySelector(s);
const fmt=n=>(Math.round(n*10)/10).toString();
const dayKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const TODAY=()=>dayKey(Date.now());
const dstr=(ts,o={day:'numeric',month:'short'})=>{try{return new Date(ts).toLocaleDateString('ar-SA-u-nu-latn-ca-gregory',o)}catch(_){return new Date(ts).toISOString().slice(0,10)}};
const entries=s=>(LOG[s]||[]).slice().sort((a,b)=>a.ts-b.ts);
const best=s=>entries(s).reduce((a,b)=>!a||b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a,null);
const last=s=>{const e=entries(s);return e[e.length-1]||null};
const todayOf=s=>entries(s).filter(x=>dayKey(x.ts)===TODAY());
const allTs=()=>Object.values(LOG).flat().map(x=>x.ts);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function toast(msg,pr){const t=$('#toast');t.textContent=msg;t.className='toast on'+(pr?' pr':'');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='toast'+(pr?' pr':''),2200)}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(_){}}

/* اقتراح اليوم التالي */
function lastDayDone(){
  const saved=ls.get(K.lastDay,null);
  // نحسب من السجل: التمارين الخاصة بكل يوم
  const cnt={};DAYS.forEach(d=>d.ex.forEach(s=>cnt[s]=(cnt[s]||0)+1));
  let bi=-1,bt=0;
  DAYS.forEach((d,i)=>d.ex.filter(s=>cnt[s]===1).forEach(s=>{const l=last(s);if(l&&l.ts>bt){bt=l.ts;bi=i}}));
  if(saved&&saved.ts>=bt)return saved;
  return bi<0?null:{i:bi,ts:bt};
}
function suggested(){
  const l=lastDayDone();if(!l)return 0;
  return dayKey(l.ts)===TODAY()?l.i:(l.i+1)%DAYS.length;
}

/* ================= الواجهة: الأيام ================= */
let cur=ls.get(K.day,null);
const sug=suggested();
if(cur==null||ls.get('gym.dayDate','')!==TODAY())cur=sug;
const openSet=new Set();

function renderHeader(){
  $('#date').textContent=dstr(Date.now(),{weekday:'long',day:'numeric',month:'long'});
  const now=new Date(),m=new Set(allTs().filter(t=>{const d=new Date(t);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()}).map(dayKey));
  $('#mcount').textContent=m.size;
  $('#days').innerHTML=DAYS.map((d,i)=>{
    const done=d.ex.some(s=>todayOf(s).length);
    return `<button class="day${i===cur?' on':''}" data-i="${i}">${done?'<i class="dot"></i>':''}<b>${d.d}</b><span>${d.k}</span></button>`}).join('');
}
$('#days').addEventListener('click',e=>{const b=e.target.closest('.day');if(!b)return;cur=+b.dataset.i;ls.set(K.day,cur);ls.set('gym.dayDate',TODAY());openSet.clear();renderHeader();renderWork();scrollTo({top:0,behavior:'smooth'})});

/* ================= شاشة التمرين ================= */
function ring(p){const C=2*Math.PI*24;return `<svg class="ring" viewBox="0 0 58 58"><circle class="bgc" cx="29" cy="29" r="24"/><circle class="fgc" cx="29" cy="29" r="24" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}" transform="rotate(-90 29 29)"/><text x="29" y="34" text-anchor="middle">${Math.round(p*100)}%</text></svg>`}

function exCard(s,k){
  const e=EX[s],L=last(s),B=best(s),T=todayOf(s),done=T.length>0,open=openSet.has(s);
  const chips=done?`<span class="chip ok">✓ <b>${T.length}</b> ${T.length>1?'مجموعات':'مجموعة'} اليوم</span>`:
    (L?`<span class="chip">آخر <b>${fmt(L.w)}×${L.r}</b></span><span class="chip pr">أفضل <b>${fmt(B.w)}×${B.r}</b></span>`:`<span class="chip">جديد</span>`);
  const w=L?fmt(L.w):'',r=L?L.r:'';
  return `<article class="ex${done?' done':''}${open?' open':''}" data-s="${s}">
   <div class="exh"><div class="num">${done?'✓':k+1}</div>
     <div class="thumb"><img src="img/${s}.gif" alt="" loading="lazy"></div>
     <div class="exi"><div class="nm">${e.n}</div><div class="mc">${e.m}</div><div class="chips">${chips}</div></div>
     <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
   </div>
   <div class="exb">
     <div class="gif"><img src="img/${s}.gif" alt="${e.n}" loading="lazy"></div>
     <a class="yt" href="${YTQ(e.y)}" target="_blank" rel="noopener"><svg width="22" height="22" viewBox="0 0 24 24"><path fill="#ff0000" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8z"/><path fill="#fff" d="M9.7 15.1 15.5 12 9.7 8.9z"/></svg>شرح التمرين على يوتيوب</a>
     <div class="logbox"><h3>سجّل المجموعة · <span class="en">${esc(e.t)}</span></h3>
       <div class="steps">
         <div class="stp"><label>الوزن (kg)</label><div class="ctl"><button data-a="w-">−</button><input class="w" type="number" inputmode="decimal" step="0.5" min="0" value="${w}" placeholder="0"><button data-a="w+">+</button></div></div>
         <div class="stp"><label>التكرارات</label><div class="ctl"><button data-a="r-">−</button><input class="r" type="number" inputmode="numeric" step="1" min="0" value="${r}" placeholder="0"><button data-a="r+">+</button></div></div>
       </div>
       <button class="save" data-a="save">حفظ المجموعة</button>
       ${done?`<div class="today">${T.map(x=>`<span class="chip"><b>${fmt(x.w)}×${x.r}</b></span>`).join('')}</div>`:''}
     </div>
   </div></article>`;
}

function renderWork(){
  const D=DAYS[cur],n=D.ex.filter(s=>todayOf(s).length).length,p=n/D.ex.length;
  const sugTxt=cur===sug?'':`<div class="sugg">المقترح اليوم: ${DAYS[sug].d} (${DAYS[sug].k})</div>`;
  $('#v-work').innerHTML=`<div class="dsum"><div><h2>${D.d} · <span class="en">${D.k}</span></h2><p>${D.ex.length} تمارين · خلصت ${n}</p>${sugTxt}</div>${ring(p)}</div>`+D.ex.map(exCard).join('');
}

$('#v-work').addEventListener('click',e=>{
  const card=e.target.closest('.ex');if(!card)return;const s=card.dataset.s;
  const a=e.target.closest('[data-a]')?.dataset.a;
  if(!a){ if(e.target.closest('.exh')){card.classList.toggle('open');card.classList.contains('open')?openSet.add(s):openSet.delete(s)} return}
  const wi=card.querySelector('.w'),ri=card.querySelector('.r');
  if(a==='w+'||a==='w-'){const st=(EX[s].m.includes('Dumbbell')||EX[s].m.includes('Barbell'))?2.5:1;wi.value=fmt(Math.max(0,(parseFloat(wi.value)||0)+(a==='w+'?st:-st)));buzz(8);return}
  if(a==='r+'||a==='r-'){ri.value=Math.max(0,(parseInt(ri.value)||0)+(a==='r+'?1:-1));buzz(8);return}
  if(a==='save'){
    const w=parseFloat(wi.value),r=parseInt(ri.value);
    if(!(w>0)||!(r>0)){toast('اكتب الوزن وعدد التكرارات');return}
    const B=best(s),isPR=B&&(w>B.w);
    const ent={w,r,ts:Date.now()};
    LOG[s]=[...(LOG[s]||[]),ent];
    if(!saveLog()){LOG[s].pop();toast('ما قدرت أحفظ، جرّب مرة ثانية');return}
    ls.set(K.lastDay,{i:cur,ts:ent.ts});ls.set('gym.dayDate',TODAY());ls.set(K.day,cur);
    buzz(isPR?[30,60,30,60,80]:25);
    toast(isPR?`🔥 رقم قياسي جديد! ${fmt(w)} kg`:'✓ تم الحفظ',isPR);
    openSet.add(s);renderHeader();renderWork();startTimer();
  }
});

/* ================= مؤقت الراحة ================= */
let tEnd=0,tInt=null;
const restSec=()=>ls.get(K.rest,90);
let actx=null;
function beep(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();[0,.25,.5].forEach(d=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,actx.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+d+.2);o.connect(g).connect(actx.destination);o.start(actx.currentTime+d);o.stop(actx.currentTime+d+.22)})}catch(_){}}
function startTimer(){if(!restSec())return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(_){}
  tEnd=Date.now()+restSec()*1000;$('#timer').className='timer on';$('#tl').textContent='راحة';clearInterval(tInt);tInt=setInterval(tick,250);tick()}
function tick(){const left=Math.max(0,Math.ceil((tEnd-Date.now())/1000));$('#tt').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  if(left<=0){clearInterval(tInt);$('#timer').className='timer on end';$('#tl').textContent='يلا المجموعة الجاية 💪';beep();buzz([200,100,200,100,300]);setTimeout(()=>{if(Date.now()>=tEnd)$('#timer').className='timer'},6000)}}
$('#tplus').onclick=()=>{tEnd=Math.max(tEnd,Date.now())+15000;$('#timer').className='timer on';clearInterval(tInt);tInt=setInterval(tick,250);tick()};
$('#tx').onclick=()=>{clearInterval(tInt);$('#timer').className='timer'};

/* ================= شاشة التقدّم ================= */
function spark(s){
  const E=entries(s);if(E.length<2)return '<svg class="spark"></svg>';
  const ws=E.map(x=>x.w),mn=Math.min(...ws),mx=Math.max(...ws),W=90,H=36,pad=4;
  const pts=E.map((x,i)=>[pad+i*(W-2*pad)/(E.length-1),H-pad-(mx===mn?.5:(x.w-mn)/(mx-mn))*(H-2*pad)]);
  // RTL: نعكس الاتجاه عشان الأحدث يكون على اليسار؟ لا — نخليه زمني من اليسار لليمين مثل أي رسم
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const lp=pts[pts.length-1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#ff7a3d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${lp[0]}" cy="${lp[1]}" r="3" fill="#ff7a3d"/></svg>`;
}
function delta(s){const E=entries(s);if(E.length<2)return '<span class="delta fl">—</span>';
  const f=E[0].w,b=best(s).w,p=f>0?Math.round((b-f)/f*100):0;return `<span class="delta ${p>0?'up':p<0?'dn':'fl'}">${p>0?'+':''}${p}%</span>`}

function renderProg(){
  const ts=allTs(),days=new Set(ts.map(dayKey));
  const prs=Object.keys(LOG).reduce((n,s)=>{let m=0,c=0;entries(s).forEach((x,i)=>{if(i&&x.w>m)c++;m=Math.max(m,x.w)});return n+c},0);
  // آخر 5 أسابيع
  const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-start.getDay()-28);
  let cal='';for(let i=0;i<35;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=dayKey(d.getTime());cal+=`<i class="${days.has(k)?'on':''}${k===TODAY()?' td':''}"></i>`}
  const seen=new Set(),list=[];DAYS.forEach(D=>D.ex.forEach(s=>{if(!seen.has(s)){seen.add(s);list.push(s)}}));
  const rows=list.map(s=>{const B=best(s);return `<button class="prow" data-s="${s}"><div class="thumb" style="width:46px;height:54px;border-radius:12px"><img src="img/${s}.gif" alt="" loading="lazy"></div>
    <div class="exi"><div class="nm">${EX[s].n}</div><div class="mc" style="direction:rtl;font-family:inherit">${B?`أفضل: <span class="en">${fmt(B.w)} kg × ${B.r}</span>`:'ما فيه تسجيل'}</div></div>${spark(s)}${delta(s)}</button>`}).join('');
  $('#v-prog').innerHTML=`<div class="stats"><div class="stat"><b class="en">${days.size}</b><small>يوم تمرين</small></div><div class="stat"><b class="en">${ts.length}</b><small>مجموعة</small></div><div class="stat"><b class="en" style="color:var(--acc)">${prs}</b><small>رقم قياسي</small></div></div>
   <div class="sec">آخر ٥ أسابيع</div><div class="cal">${cal}</div><div class="calh"><span>أقدم</span><span>اليوم</span></div>
   <div class="sec">التمارين</div>${rows}`;
}
$('#v-prog').addEventListener('click',e=>{const b=e.target.closest('.prow');if(b)openDetail(b.dataset.s)});

function bigChart(s){
  const E=entries(s);if(!E.length)return '';
  const W=340,H=190,pl=36,pr=14,pt=18,pb=26,ws=E.map(x=>x.w);let mn=Math.min(...ws),mx=Math.max(...ws);
  if(mx===mn){mx+=5;mn=Math.max(0,mn-5)}const r=(mx-mn)*.12;mn=Math.max(0,mn-r);mx+=r;
  const X=i=>E.length===1?(pl+W-pr)/2:pl+i*(W-pl-pr)/(E.length-1),Y=w=>pt+(1-(w-mn)/(mx-mn))*(H-pt-pb);
  let g='';for(let k=0;k<=3;k++){const v=mn+(mx-mn)*k/3,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#2a323e"/><text x="${pl-6}" y="${y+4}" text-anchor="end" fill="#8b96a5" font-size="10" font-family="Inter">${Math.round(v)}</text>`}
  const d=E.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x.w).toFixed(1)).join(' ');
  const area=d+` L${X(E.length-1)} ${H-pb} L${X(0)} ${H-pb} Z`;
  const dots=E.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.w)}" r="3.5" fill="#1b212a" stroke="#ff7a3d" stroke-width="2"/>`).join('');
  const lab=[0,E.length-1].filter((v,i,a)=>a.indexOf(v)===i).map(i=>`<text x="${X(i)}" y="${H-8}" text-anchor="${i===0?'start':'end'}" fill="#8b96a5" font-size="10">${dstr(E[i].ts)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="direction:ltr"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a3d" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#ga)"/><path d="${d}" fill="none" stroke="#ff7a3d" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lab}</svg>`;
}
let detailS=null;
function openDetail(s){detailS=s;renderDetail();$('#sbg').classList.add('on');$('#sheet').classList.add('on')}
function closeSheet(){$('#sbg').classList.remove('on');$('#sheet').classList.remove('on');detailS=null}
function renderDetail(){
  const s=detailS,E=entries(s),B=best(s);let m=0;const prSet=new Set();E.forEach((x,i)=>{if(i&&x.w>m)prSet.add(x.ts);m=Math.max(m,x.w)});
  $('#sheet').innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><h2 style="padding-left:44px">${EX[s].n}</h2><div class="sub en" style="text-align:right">${esc(EX[s].m)} · ${esc(EX[s].t)}</div>
   ${E.length?bigChart(s):''}
   ${B?`<div class="stats" style="margin-top:6px"><div class="stat"><b class="en">${fmt(E[0].w)}</b><small>البداية</small></div><div class="stat"><b class="en" style="color:var(--acc)">${fmt(B.w)}</b><small>الأفضل</small></div><div class="stat"><b class="en">${E.length}</b><small>تسجيل</small></div></div>`:'<div class="empty">ما سجّلت هذا التمرين بعد</div>'}
   <ul class="hist">${E.slice().reverse().map(x=>`<li><em>${dstr(x.ts,{weekday:'short',day:'numeric',month:'short'})}</em><div>${prSet.has(x.ts)?'<b class="pr">🔥 PR</b> ':''}<span class="v">${fmt(x.w)} kg × ${x.r}</span><button class="del" data-ts="${x.ts}" aria-label="حذف">×</button></div></li>`).join('')}</ul>`;
}
$('#sbg').onclick=closeSheet;
$('#sheet').addEventListener('click',e=>{if(e.target.closest('[data-close]')){closeSheet();return}const d=e.target.closest('.del');if(!d)return;const ts=+d.dataset.ts,x=(LOG[detailS]||[]).find(v=>v.ts===ts);if(!x)return;
  if(!confirm(`تحذف التسجيل ${fmt(x.w)} kg × ${x.r}؟`))return;
  const prev=LOG[detailS];LOG[detailS]=prev.filter(v=>v.ts!==ts);if(!saveLog()){LOG[detailS]=prev;toast('ما قدرت أحذف');return}
  renderDetail();renderProg();renderWork();renderHeader();toast('تم الحذف')});
// سحب لتحت لإغلاق الورقة
(()=>{let y0=null;const sh=$('#sheet');sh.addEventListener('touchstart',e=>{y0=sh.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
 sh.addEventListener('touchend',e=>{if(y0!=null&&e.changedTouches[0].clientY-y0>90)closeSheet();y0=null},{passive:true})})();

/* ================= الإعدادات ================= */
function renderSet(){
  const n=allTs().length,r=restSec();
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  $('#v-set').innerHTML=`
  <div class="sec">مؤقت الراحة</div>
  <div class="set"><div class="it col"><div class="l"><div class="ic" style="background:#2a1a10">⏱️</div><div>مدة الراحة<small>يشتغل تلقائياً بعد كل حفظ</small></div></div>
   <div class="seg" id="rest">${[0,60,90,120,180].map(v=>`<button data-v="${v}" class="${v===r?'on':''}">${v?(v>=60?(v/60)+'m':v+'s'):'Off'}</button>`).join('').replace('1.5m','1:30')}</div></div></div>
  <div class="sec">النسخ الاحتياطي</div>
  <div class="set">
   <button class="it" id="exp"><div class="l"><div class="ic" style="background:#173829">⬇️</div><div>تصدير نسخة احتياطية<small>ملف فيه كل أوزانك (${n} تسجيل)</small></div></div></button>
   <button class="it" id="imp"><div class="l"><div class="ic" style="background:#1a2638">⬆️</div><div>استيراد نسخة احتياطية<small>يدمج مع الموجود بدون ما يحذف شي</small></div></div></button>
  </div>
  <input type="file" id="file" accept="application/json,.json" hidden>
  <p class="info">الأوزان محفوظة على جهازك. ننصحك تسوي تصدير كل فترة وتحفظ الملف في الملفات أو iCloud، عشان لو غيّرت الجوال أو مسحت بيانات المتصفح ترجعها بالاستيراد.</p>
  ${standalone?'':`<div class="sec">ثبّت التطبيق</div><div class="set"><div class="it"><div class="l"><div class="ic" style="background:#2a1a10">📲</div><div>أضفه للشاشة الرئيسية<small>آيفون: من Safari اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية». أندرويد: من قائمة Chrome ⋮ ثم «تثبيت التطبيق».</small></div></div></div></div>`}
  <p class="info" style="text-align:center;margin-top:18px">Workout Plan · v2.0</p>`;
}
$('#v-set').addEventListener('click',async e=>{
  const rb=e.target.closest('#rest button');if(rb){ls.set(K.rest,+rb.dataset.v);renderSet();return}
  if(e.target.closest('#exp')){
    const data=JSON.stringify({app:'workout-plan',version:2,exported:new Date().toISOString(),log:LOG},null,1);
    const name='workout-backup-'+new Date().toISOString().slice(0,10)+'.json';
    const file=new File([data],name,{type:'application/json'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return}}catch(err){if(err&&err.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('تم تصدير النسخة');return}
  if(e.target.closest('#imp'))$('#file').click();
});
$('#v-set').addEventListener('change',async e=>{if(e.target.id!=='file')return;const f=e.target.files[0];if(!f)return;
  try{const j=JSON.parse(await f.text());const src=j&&j.log?j.log:j;const copy=JSON.parse(JSON.stringify(LOG));const n=mergeInto(copy,src);
    LOG=copy;if(!saveLog())throw 0;toast(n?`تمت إضافة ${n} تسجيل`:'كل التسجيلات موجودة أصلاً');renderAll()}
  catch(_){toast('الملف غير صالح')}e.target.value=''});

/* ================= التنقل ================= */
let view='work';
const TITLES={work:'التمرين',prog:'التقدّم',set:'الإعدادات'};
function go(v){view=v;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  $('#days').style.display=v==='work'?'':'none';$('#title').textContent=TITLES[v];
  if(v==='prog')renderProg();if(v==='set')renderSet();scrollTo({top:0})}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)});
addEventListener('scroll',()=>$('#top').classList.toggle('sc',scrollY>4),{passive:true});

function renderAll(){renderHeader();renderWork();if(view==='prog')renderProg();if(view==='set')renderSet()}
renderAll();
// تحديث لو انفتح التطبيق في يوم جديد
document.addEventListener('visibilitychange',()=>{if(!document.hidden){LOG=ls.get(K.log,LOG);renderAll()}});

if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
