'use strict';
/* ================= المكتبة الصوتية — الملفات تنحفظ على الجهاز فقط ================= */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tm=t=>{t=Math.max(0,Math.floor(t||0));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
const mb=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
const lsg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}};
const lss=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};

/* ---------- التخزين ---------- */
function open(){return new Promise((res,rej)=>{const r=indexedDB.open('gym-audio',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('meta',{keyPath:'id'});d.createObjectStore('blob')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
let dbp=null;const db=()=>dbp||(dbp=open());
function tx(stores,mode,fn){return db().then(d=>new Promise((res,rej)=>{const t=d.transaction(stores,mode);let out;try{out=fn(t)}catch(e){rej(e);return}t.oncomplete=()=>res(out&&'result' in out?out.result:out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('abort'))}))}
const getAll=()=>tx(['meta'],'readonly',t=>t.objectStore('meta').getAll());
const getBlob=id=>tx(['blob'],'readonly',t=>t.objectStore('blob').get(id));
const putMeta=m=>tx(['meta'],'readwrite',t=>{t.objectStore('meta').put(m)});
const delTrack=id=>tx(['meta','blob'],'readwrite',t=>{t.objectStore('meta').delete(id);t.objectStore('blob').delete(id)});

let LIB=[];                      // [{id,name,kind,size,dur,added,pos}]
let tab=lsg('gym.au.tab','song'); // song | pod
let queue=[],qi=-1,cur=null,url=null;
let shuffle=lsg('gym.au.shuffle',false),repeat=lsg('gym.au.repeat',false),rate=lsg('gym.au.rate',1);
const au=new Audio();au.preload='auto';au.setAttribute('playsinline','');document.body.appendChild(au);

function durationOf(blob){return new Promise(res=>{const a=new Audio(),u=URL.createObjectURL(blob);let done=false;const fin=d=>{if(done)return;done=true;URL.revokeObjectURL(u);res(isFinite(d)?d:0)};a.preload='metadata';a.onloadedmetadata=()=>fin(a.duration);a.onerror=()=>fin(0);setTimeout(()=>fin(0),8000);a.src=u})}

async function importFiles(files){
  const list=[...files].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|opus|flac|m4b)$/i.test(f.name));
  if(!list.length){window.toast&&toast('اختر ملفات صوتية');return}
  let ok=0;
  for(const f of list){
    const id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    const name=f.name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim()||'بدون اسم';
    try{
      const dur=await durationOf(f);
      await tx(['meta','blob'],'readwrite',t=>{t.objectStore('blob').put(f,id);t.objectStore('meta').put({id,name,kind:tab,size:f.size,dur,added:Date.now(),pos:0})});
      ok++;
    }catch(e){window.toast&&toast(e&&e.name==='QuotaExceededError'?'المساحة ما تكفي':'ما قدرت أضيف '+name);}
  }
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
  await refresh();
  if(ok&&window.toast)toast(`تمت إضافة ${ok} ${ok>1?'ملفات':'ملف'}`);
}
async function refresh(){try{LIB=(await getAll()).sort((a,b)=>a.added-b.added)}catch(_){LIB=[]}render()}

/* ---------- التشغيل ---------- */
const list=k=>LIB.filter(x=>x.kind===k);
function buildQueue(startId){
  const L=list(cur?cur.kind:tab).map(x=>x.id);
  if(shuffle&&(cur?cur.kind:tab)==='song'){const r=L.filter(i=>i!==startId);for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}queue=[startId,...r];qi=0}
  else{queue=L;qi=L.indexOf(startId)}
}
async function play(id,fromQueue){
  const m=LIB.find(x=>x.id===id);if(!m)return;
  savePos();
  const blob=await getBlob(id).catch(()=>null);if(!blob){window.toast&&toast('الملف مو موجود');return}
  if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);
  cur=m;if(!fromQueue)buildQueue(id);
  au.src=url;au.playbackRate=m.kind==='pod'?rate:1;
  const startAt=m.kind==='pod'&&m.pos>5&&m.dur&&m.pos<m.dur-10?m.pos:0;
  au.addEventListener('loadedmetadata',function once(){au.removeEventListener('loadedmetadata',once);if(startAt)au.currentTime=startAt},{once:true});
  try{await au.play()}catch(_){}
  lss('gym.au.last',id);media();render();
}
function next(auto){
  if(!queue.length)return;
  if(qi<queue.length-1){qi++;play(queue[qi],true)}
  else if(repeat||!auto){qi=0;play(queue[0],true)}
  else{au.pause();render()}
}
function prev(){if(au.currentTime>4||qi<=0){au.currentTime=0;return}qi--;play(queue[qi],true)}
function toggle(){if(!cur){const L=list(tab);if(L.length)play((lsg('gym.au.last',null)&&L.find(x=>x.id===lsg('gym.au.last',null))||L[0]).id);return}au.paused?au.play().catch(()=>{}):au.pause()}
function skip(s){au.currentTime=Math.max(0,Math.min((au.duration||0)-1,au.currentTime+s))}
let lastSave=0;
function savePos(){if(cur&&cur.kind==='pod'&&isFinite(au.currentTime)&&au.currentTime>0){cur.pos=au.currentTime;putMeta(cur).catch(()=>{})}}
au.addEventListener('timeupdate',()=>{updBar();if(cur&&cur.kind==='pod'&&Date.now()-lastSave>5000){lastSave=Date.now();savePos()}});
au.addEventListener('play',()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}render();media()});
au.addEventListener('pause',()=>{try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}savePos();render()});
au.addEventListener('ended',()=>{if(cur&&cur.kind==='pod'){cur.pos=0;putMeta(cur).catch(()=>{})}next(true)});
addEventListener('pagehide',savePos);
document.addEventListener('visibilitychange',()=>{if(document.hidden)savePos()});

function media(){
  if(!('mediaSession' in navigator)||!cur)return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:cur.name,artist:cur.kind==='pod'?'بودكاست':'Workout',album:'Workout Plan',artwork:[{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(_){}
  const h={play:()=>au.play(),pause:()=>au.pause(),previoustrack:prev,nexttrack:()=>next(false),seekbackward:d=>skip(-(d&&d.seekOffset||15)),seekforward:d=>skip(d&&d.seekOffset||30),seekto:d=>{if(d&&d.seekTime!=null)au.currentTime=d.seekTime}};
  for(const k in h){try{navigator.mediaSession.setActionHandler(k,h[k])}catch(_){}}
}


/* ---------- يوتيوب (مشغّل يوتيوب الرسمي داخل التطبيق) ---------- */
let YT=lsg('gym.yt',[]),ytNow=null;
function parseYT(u){
  u=(u||'').trim();let m;
  const list=(m=u.match(/[?&]list=([\w-]{10,})/))?m[1]:null;
  const vid=(m=u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/))?m[1]:(/^[\w-]{11}$/.test(u)?u:null);
  if(list&&!vid)return {t:'list',id:list};
  if(vid)return {t:'video',id:vid,list};
  if(list)return {t:'list',id:list};
  return null;
}
function ytSrc(x){
  const p='playsinline=1&autoplay=1&rel=0&modestbranding=1';
  return x.t==='list'?`https://www.youtube.com/embed/videoseries?list=${x.id}&${p}`:`https://www.youtube.com/embed/${x.id}?${p}${x.list?'&list='+x.list:''}`;
}
const ytMusic=x=>x.t==='list'?`https://music.youtube.com/playlist?list=${x.id}`:`https://music.youtube.com/watch?v=${x.id}${x.list?'&list='+x.list:''}`;
const ytThumb=x=>x.t==='video'?`https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`:'';
function renderYT(){
  return `<div class="ytadd"><input id="yturl" type="url" inputmode="url" placeholder="الصق رابط أغنية أو قائمة تشغيل من يوتيوب" dir="ltr"><button id="ytgo">إضافة</button></div>
  ${ytNow?`<div class="ytbox"><iframe src="${ytSrc(ytNow)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><button class="ytx" id="ytclose">✕ إيقاف</button></div>`:''}
  ${YT.length?`<ul class="mlist">${YT.map((x,i)=>`<li class="${ytNow&&ytNow.id===x.id?'on':''}"><a class="mrow" href="${ytMusic(x)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><span class="mic ytic">${ytThumb(x)?`<img src="${ytThumb(x)}" alt="">`:'▶︎'}</span><span class="mt"><b>${esc(x.name)}</b><small>${x.t==='list'?'قائمة تشغيل':'أغنية'} · تفتح في YouTube Music</small></span></a><button class="ythere" data-yt="${i}">هنا</button><button class="mmore" data-ytmore="${i}" aria-label="خيارات">⋯</button></li>`).join('')}</ul>`:
  `<div class="empty">ما أضفت شي من يوتيوب بعد<br><small>انسخ الرابط من تطبيق يوتيوب (زر المشاركة ← نسخ الرابط) والصقه فوق.</small></div>`}
  <div class="ythow"><b>كيف تشغّلها وهي تشتغل في الخلفية:</b><ol><li>اضغط على الأغنية، تنفتح في تطبيق YouTube Music وتبدأ (اشتراكك يخليها تكمل في الخلفية).</li><li>ارجع لتطبيق التمارين، والصوت يكمل وأنت تسجّل أوزانك.</li><li>تتحكم فيها من شاشة القفل أو مركز التحكم.</li></ol><small>زر «هنا» يشغّلها داخل التطبيق، بس يوقف لو قفلت الشاشة.</small></div>`;
}

/* ---------- الواجهة ---------- */
const ICON={
 play:'<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
 pause:'<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
 next:'<svg viewBox="0 0 24 24"><path d="M6 6l8.5 6L6 18zM16 6h2.2v12H16z" fill="currentColor"/></svg>',
 prev:'<svg viewBox="0 0 24 24"><path d="M18 6l-8.5 6L18 18zM5.8 6H8v12H5.8z" fill="currentColor"/></svg>',
 shuf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
 rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
};
function render(){
  const v=$('#v-music');if(!v)return;
  const L=list(tab),playing=!au.paused;
  const tabs=`<div class="mtabs"><button data-t="song" class="${tab==='song'?'on':''}">الأغاني</button><button data-t="pod" class="${tab==='pod'?'on':''}">البودكاست</button><button data-t="yt" class="${tab==='yt'?'on':''}">يوتيوب</button></div>`;
  if(tab==='yt'){v.innerHTML=tabs+renderYT();renderMini();return}
  v.innerHTML=tabs+`
   <button class="madd" id="madd">＋ أضف ${tab==='pod'?'حلقات بودكاست':'أغاني'} من الملفات</button>
   ${tab==='song'&&L.length?`<div class="mopts"><button id="mshuf" class="${shuffle?'on':''}">${ICON.shuf} عشوائي</button><button id="mrep" class="${repeat?'on':''}">${ICON.rep} تكرار</button><button id="mall">${ICON.play} شغّل الكل</button></div>`:''}
   ${L.length?`<ul class="mlist">${L.map(x=>{const on=cur&&cur.id===x.id;const pr=x.kind==='pod'&&x.dur&&x.pos>5?Math.min(100,x.pos/x.dur*100):0;
     return `<li class="${on?'on':''}" data-id="${x.id}"><button class="mrow" data-play="${x.id}"><span class="mic">${on&&playing?'<i class="eq"><b></b><b></b><b></b></i>':(x.kind==='pod'?'🎙️':'🎵')}</span>
       <span class="mt"><b>${esc(x.name)}</b><small><span class="en">${x.dur?tm(x.dur):'—'}</span> · <span class="en">${mb(x.size)}</span>${pr?` · وقفت عند <span class="en">${tm(x.pos)}</span>`:''}</small>${pr?`<i class="mpr"><i style="width:${pr}%"></i></i>`:''}</span></button>
       <button class="mmore" data-more="${x.id}" aria-label="خيارات">⋯</button></li>`}).join('')}</ul>`:
     `<div class="empty">${tab==='pod'?'ما أضفت بودكاست بعد':'ما أضفت أغاني بعد'}<br><small>اضغط الزر فوق واختر ملفات صوتية من تطبيق الملفات في جوالك (MP3 أو M4A).</small></div>`}
   <p class="info">الملفات تنحفظ داخل التطبيق على جوالك بس، وتشتغل بدون إنترنت. تقدر تقفل الشاشة والصوت يكمل، وتتحكم فيه من شاشة القفل.</p>`;
  renderMini();
}
function renderMini(){
  const m=$('#mini');if(!m)return;
  document.body.classList.toggle('hasmini',!!cur);
  if(!cur){m.innerHTML='';return}
  const pod=cur.kind==='pod',p=!au.paused;
  m.innerHTML=`<div class="mbar"><input type="range" id="mseek" min="0" max="1000" value="0" dir="ltr"></div>
   <div class="mrow2"><div class="mname"><b>${esc(cur.name)}</b><small dir="ltr"><span id="mcur">0:00</span> / <span id="mdur">${tm(cur.dur)}</span></small></div>
   <div class="mctl" dir="ltr">${pod?`<button id="mb15" class="txt">-15</button>`:`<button id="mprev">${ICON.prev}</button>`}
     <button id="mpp" class="big">${p?ICON.pause:ICON.play}</button>
     ${pod?`<button id="mf30" class="txt">+30</button><button id="mrate" class="txt">${rate}x</button>`:`<button id="mnext">${ICON.next}</button>`}</div></div>`;
  updBar();
}
let seeking=false;
function updBar(){if(seeking)return;const s=$('#mseek');if(!s||!cur)return;const d=au.duration||cur.dur||0;s.value=d?Math.round(au.currentTime/d*1000):0;const c=$('#mcur');if(c)c.textContent=tm(au.currentTime);const dd=$('#mdur');if(dd&&d)dd.textContent=tm(d)}

/* أحداث */
const picker=document.createElement('input');picker.type='file';picker.accept='audio/*,.mp3,.m4a,.aac,.wav,.m4b';picker.multiple=true;picker.hidden=true;document.body.appendChild(picker);
picker.addEventListener('change',()=>{const f=picker.files;if(f&&f.length)importFiles(f);picker.value=''});
document.addEventListener('click',async e=>{
  const v=e.target.closest('#v-music'),mini=e.target.closest('#mini');
  if(v){
    const t=e.target.closest('[data-t]');if(t){tab=t.dataset.t;lss('gym.au.tab',tab);render();return}
    if(e.target.closest('#madd')){picker.click();return}
    if(e.target.closest('#ytgo')){const inp=$('#yturl'),x=parseYT(inp.value);if(!x){window.toast&&toast('الرابط مو رابط يوتيوب');return}
      if(YT.some(y=>y.id===x.id)){window.toast&&toast('موجود في القائمة');return}
      x.name=x.t==='list'?'قائمة تشغيل '+(YT.filter(y=>y.t==='list').length+1):'أغنية '+(YT.filter(y=>y.t==='video').length+1);YT.push(x);lss('gym.yt',YT);render();window.toast&&toast('تمت الإضافة — تقدر تغيّر الاسم من ⋯');return}
    if(e.target.closest('#ytclose')){ytNow=null;render();return}
    const yb=e.target.closest('[data-yt]');if(yb){if(!au.paused)au.pause();ytNow=YT[+yb.dataset.yt];render();scrollTo({top:0,behavior:'smooth'});return}
    const ym=e.target.closest('[data-ytmore]');if(ym){ytMore(+ym.dataset.ytmore);return}
    if(e.target.closest('#mshuf')){shuffle=!shuffle;lss('gym.au.shuffle',shuffle);if(cur)buildQueue(cur.id);render();return}
    if(e.target.closest('#mrep')){repeat=!repeat;lss('gym.au.repeat',repeat);render();return}
    if(e.target.closest('#mall')){const L=list('song');if(L.length){cur=null;const first=shuffle?L[Math.floor(Math.random()*L.length)]:L[0];play(first.id)}return}
    const pb=e.target.closest('[data-play]');if(pb){const id=pb.dataset.play;if(cur&&cur.id===id){toggle();render()}else play(id);return}
    const mo=e.target.closest('[data-more]');if(mo){more(mo.dataset.more);return}
  }
  if(mini){
    if(e.target.closest('#mpp')){toggle();return}
    if(e.target.closest('#mnext')){next(false);return}
    if(e.target.closest('#mprev')){prev();return}
    if(e.target.closest('#mb15')){skip(-15);return}
    if(e.target.closest('#mf30')){skip(30);return}
    if(e.target.closest('#mrate')){const R=[1,1.25,1.5,1.75,2,.75];rate=R[(R.indexOf(rate)+1)%R.length];lss('gym.au.rate',rate);au.playbackRate=rate;renderMini();return}
  }
});
document.addEventListener('input',e=>{if(e.target.id==='mseek'){seeking=true;const d=au.duration||cur&&cur.dur||0;const c=$('#mcur');if(c)c.textContent=tm(e.target.value/1000*d)}});
document.addEventListener('change',e=>{if(e.target.id==='mseek'){const d=au.duration||0;if(d)au.currentTime=e.target.value/1000*d;seeking=false}});

/* قائمة الخيارات: إعادة تسمية / نقل / حذف */
function more(id){
  const m=LIB.find(x=>x.id===id);if(!m)return;
  const sh=$('#sheet'),bg=$('#sbg');
  sh.innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><h2 style="padding-left:44px;font-family:inherit;direction:rtl">${esc(m.name)}</h2>
   <div class="set" style="margin-top:16px">
    <div class="it" style="flex-direction:column;align-items:stretch;gap:8px"><small style="color:var(--mute)">الاسم</small><input id="mren" class="mren" value="${esc(m.name)}"></div>
    <button class="it" id="mmove"><div class="l"><div class="ic" style="background:#1a2638">↔️</div><div>انقله إلى ${m.kind==='pod'?'الأغاني':'البودكاست'}</div></div></button>
    ${m.kind==='pod'&&m.pos?`<button class="it" id="mreset"><div class="l"><div class="ic" style="background:#2a1a10">⏮️</div><div>ابدأ الحلقة من أولها</div></div></button>`:''}
    <button class="it" id="mdel"><div class="l"><div class="ic" style="background:#3a1a1a">🗑️</div><div style="color:var(--bad)">احذف من التطبيق</div></div></button>
   </div>`;
  bg.classList.add('on');sh.classList.add('on');
  const close=()=>{bg.classList.remove('on');sh.classList.remove('on')};
  const ren=$('#mren');ren.addEventListener('change',async()=>{const n=ren.value.trim();if(n){m.name=n;await putMeta(m).catch(()=>{});if(cur&&cur.id===m.id){cur.name=n;media()}render()}});
  $('#mmove').onclick=async()=>{m.kind=m.kind==='pod'?'song':'pod';await putMeta(m).catch(()=>{});close();render();window.toast&&toast('تم النقل')};
  const rs=$('#mreset');if(rs)rs.onclick=async()=>{m.pos=0;await putMeta(m).catch(()=>{});if(cur&&cur.id===m.id)au.currentTime=0;close();render()};
  const del=$('#mdel');del.onclick=async()=>{
    if(!del.classList.contains('sure')){del.classList.add('sure');del.querySelector('div div:last-child').textContent='متأكد؟ اضغط مرة ثانية للحذف';return}
    if(cur&&cur.id===m.id){au.pause();au.removeAttribute('src');au.load();cur=null;queue=[];qi=-1}
    await delTrack(m.id).catch(()=>{});close();await refresh();window.toast&&toast('تم الحذف')};
}

function ytMore(i){
  const x=YT[i];if(!x)return;const sh=$('#sheet'),bg=$('#sbg');
  sh.innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><h2 style="padding-left:44px;font-family:inherit;direction:rtl">${esc(x.name)}</h2>
   <div class="set" style="margin-top:16px"><div class="it" style="flex-direction:column;align-items:stretch;gap:8px"><small style="color:var(--mute)">الاسم</small><input id="ytren" class="mren" value="${esc(x.name)}"></div>
   <a class="it" href="${x.t==='list'?'https://www.youtube.com/playlist?list='+x.id:'https://www.youtube.com/watch?v='+x.id}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><div class="l"><div class="ic" style="background:#2a1717">▶︎</div><div>افتحه في تطبيق يوتيوب<small>هناك يشتغل في الخلفية مع الاشتراك</small></div></div></a>
   <button class="it" id="ytdel"><div class="l"><div class="ic" style="background:#3a1a1a">🗑️</div><div style="color:var(--bad)">احذف من القائمة</div></div></button></div>`;
  bg.classList.add('on');sh.classList.add('on');const close=()=>{bg.classList.remove('on');sh.classList.remove('on')};
  const r=$('#ytren');r.addEventListener('change',()=>{const n=r.value.trim();if(n){x.name=n;lss('gym.yt',YT);render()}});
  const d=$('#ytdel');d.onclick=()=>{if(!d.classList.contains('sure')){d.classList.add('sure');d.querySelector('div div:last-child').textContent='متأكد؟ اضغط مرة ثانية';return}
    if(ytNow&&ytNow.id===x.id)ytNow=null;YT.splice(i,1);lss('gym.yt',YT);close();render()};
}
au.addEventListener('play',()=>{if(ytNow){ytNow=null;if(tab==='yt')render()}});
try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}
window.AUDIO={render,refresh,playing:()=>!au.paused};
refresh();
})();
