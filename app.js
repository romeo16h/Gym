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
const K={bw:'gym.bw',log:'gym.log.v2',seeded:'gym.seeded.v2',day:'gym.day',rest:'gym.rest',lastDay:'gym.lastDay'};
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

/* ================= المظهر ================= */
if(!ls.get('gym.lightDefault',false)){ls.set('gym.theme','light');ls.set('gym.lightDefault',true)} // الفاتح صار الأساسي (مرة وحدة، وبعدها يبقى اختيارك)
const theme=()=>ls.get('gym.theme','light');
const mqDark=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){const t=theme(),light=t==='light'||(t==='auto'&&!mqDark.matches);document.documentElement.dataset.theme=light?'light':'dark';const m=document.querySelector('meta[name=theme-color]');if(m)m.content=light?'#f3f4f6':'#0f1318'}
applyTheme();try{mqDark.addEventListener('change',applyTheme)}catch(_){}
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
const openSet=new Set(),histSet=new Set();

function renderHeader(){
  $('#date').textContent=dstr(Date.now(),{weekday:'long',day:'numeric',month:'long'});
  const now=new Date(),m=new Set(allTs().filter(t=>{const d=new Date(t);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()}).map(dayKey));
  $('#mcount').textContent=m.size;
  $('#days').innerHTML=DAYS.map((d,i)=>{
    const done=d.ex.some(s=>todayOf(s).length);
    return `<button class="day${i===cur?' on':''}" data-i="${i}">${done?'<i class="dot"></i>':''}<b>${d.d}</b><span>${d.k}</span></button>`}).join('');
}
$('#days').addEventListener('click',e=>{const b=e.target.closest('.day');if(!b)return;cur=+b.dataset.i;ls.set(K.day,cur);ls.set('gym.dayDate',TODAY());openSet.clear();renderHeader();renderWork();scrollTo({top:0,behavior:'smooth'})});


/* ================= خريطة العضلات ================= */
const MM={"sil":"M91,46C87.8,48.0 92.5,55.3 90,58C87.5,60.7 80.7,61.0 76,62C71.3,63.0 66.3,62.3 62,64C57.7,65.7 53.0,68.3 50,72C47.0,75.7 45.2,80.7 44,86C42.8,91.3 43.3,97.0 43,104C42.7,111.0 42.5,120.3 42,128C41.5,135.7 41.0,142.0 40,150C39.0,158.0 37.0,168.3 36,176C35.0,183.7 34.7,190.0 34,196C33.3,202.0 31.7,207.7 32,212C32.3,216.3 34.0,221.0 36,222C38.0,223.0 42.3,221.7 44,218C45.7,214.3 45.0,207.0 46,200C47.0,193.0 48.3,184.3 50,176C51.7,167.7 54.3,158.0 56,150C57.7,142.0 58.3,134.3 60,128C61.7,121.7 64.3,112.7 66,112C67.7,111.3 69.3,117.7 70,124C70.7,130.3 70.0,142.3 70,150C70.0,157.7 70.7,163.3 70,170C69.3,176.7 67.0,181.7 66,190C65.0,198.3 64.0,208.3 64,220C64.0,231.7 65.0,247.3 66,260C67.0,272.7 69.7,286.0 70,296C70.3,306.0 68.3,311.0 68,320C67.7,329.0 67.0,339.3 68,350C69.0,360.7 72.7,375.0 74,384C75.3,393.0 76.3,399.0 76,404C75.7,409.0 69.7,412.3 72,414C74.3,415.7 86.7,416.7 90,414C93.3,411.3 91.3,405.3 92,398C92.7,390.7 93.7,379.7 94,370C94.3,360.3 94.3,350.0 94,340C93.7,330.0 92.0,320.0 92,310C92.0,300.0 93.3,290.0 94,280C94.7,270.0 95.3,261.3 96,250C96.7,238.7 97.3,219.3 98,212C98.7,204.7 99.7,207.0 100,206C100.3,205.0 99.7,205.0 100,206C100.3,207.0 101.3,204.7 102,212C102.7,219.3 103.3,238.7 104,250C104.7,261.3 105.3,270.0 106,280C106.7,290.0 108.0,300.0 108,310C108.0,320.0 106.3,330.0 106,340C105.7,350.0 105.7,360.3 106,370C106.3,379.7 107.3,390.7 108,398C108.7,405.3 106.7,411.3 110,414C113.3,416.7 125.7,415.7 128,414C130.3,412.3 124.3,409.0 124,404C123.7,399.0 124.7,393.0 126,384C127.3,375.0 131.0,360.7 132,350C133.0,339.3 132.3,329.0 132,320C131.7,311.0 129.7,306.0 130,296C130.3,286.0 133.0,272.7 134,260C135.0,247.3 136.0,231.7 136,220C136.0,208.3 135.0,198.3 134,190C133.0,181.7 130.7,176.7 130,170C129.3,163.3 130.0,157.7 130,150C130.0,142.3 129.3,130.3 130,124C130.7,117.7 132.3,111.3 134,112C135.7,112.7 138.3,121.7 140,128C141.7,134.3 142.3,142.0 144,150C145.7,158.0 148.3,167.7 150,176C151.7,184.3 153.0,193.0 154,200C155.0,207.0 154.3,214.3 156,218C157.7,221.7 162.0,223.0 164,222C166.0,221.0 167.7,216.3 168,212C168.3,207.7 166.7,202.0 166,196C165.3,190.0 165.0,183.7 164,176C163.0,168.3 161.0,158.0 160,150C159.0,142.0 158.5,135.7 158,128C157.5,120.3 157.3,111.0 157,104C156.7,97.0 157.2,91.3 156,86C154.8,80.7 153.0,75.7 150,72C147.0,68.3 142.3,65.7 138,64C133.7,62.3 128.7,63.0 124,62C119.3,61.0 112.5,60.7 110,58C107.5,55.3 112.2,48.0 109,46C105.8,44.0 94.2,44.0 91,46Z","F":{"traps":"M92,54C89.7,53.8 76.3,61.3 76,63C75.7,64.7 87.3,65.5 90,64C92.7,62.5 94.3,54.2 92,54ZM108,54C110.3,53.8 123.7,61.3 124,63C124.3,64.7 112.7,65.5 110,64C107.3,62.5 105.7,54.2 108,54Z","fdelt":"M74,66C72.7,64.2 65.3,65.3 62,67C58.7,68.7 55.3,71.8 54,76C52.7,80.2 52.7,90.0 54,92C55.3,94.0 59.3,90.3 62,88C64.7,85.7 68.0,81.7 70,78C72.0,74.3 75.3,67.8 74,66ZM126,66C127.3,64.2 134.7,65.3 138,67C141.3,68.7 144.7,71.8 146,76C147.3,80.2 147.3,90.0 146,92C144.7,94.0 140.7,90.3 138,88C135.3,85.7 132.0,81.7 130,78C128.0,74.3 124.7,67.8 126,66Z","sdelt":"M60,66C59.5,65.5 52.5,69.7 50,73C47.5,76.3 45.7,81.5 45,86C44.3,90.5 44.8,99.0 46,100C47.2,101.0 50.8,96.0 52,92C53.2,88.0 51.7,80.3 53,76C54.3,71.7 60.5,66.5 60,66ZM140,66C140.5,65.5 147.5,69.7 150,73C152.5,76.3 154.3,81.5 155,86C155.7,90.5 155.2,99.0 154,100C152.8,101.0 149.2,96.0 148,92C146.8,88.0 148.3,80.3 147,76C145.7,71.7 139.5,66.5 140,66Z","chest":"M98,70C94.2,65.2 80.8,68.0 76,70C71.2,72.0 70.0,77.7 69,82C68.0,86.3 68.5,92.3 70,96C71.5,99.7 74.3,102.5 78,104C81.7,105.5 88.5,105.8 92,105C95.5,104.2 98.0,104.8 99,99C100.0,93.2 101.8,74.8 98,70ZM102,70C105.8,65.2 119.2,68.0 124,70C128.8,72.0 130.0,77.7 131,82C132.0,86.3 131.5,92.3 130,96C128.5,99.7 125.7,102.5 122,104C118.3,105.5 111.5,105.8 108,105C104.5,104.2 102.0,104.8 101,99C100.0,93.2 98.2,74.8 102,70Z","biceps":"M53,98C51.2,100.7 48.8,107.3 48,112C47.2,116.7 47.0,122.3 48,126C49.0,129.7 52.0,134.3 54,134C56.0,133.7 58.7,128.7 60,124C61.3,119.3 62.2,110.7 62,106C61.8,101.3 60.5,97.3 59,96C57.5,94.7 54.8,95.3 53,98ZM147,98C148.8,100.7 151.2,107.3 152,112C152.8,116.7 153.0,122.3 152,126C151.0,129.7 148.0,134.3 146,134C144.0,133.7 141.3,128.7 140,124C138.7,119.3 137.8,110.7 138,106C138.2,101.3 139.5,97.3 141,96C142.5,94.7 145.2,95.3 147,98Z","forearms":"M48,140C45.5,143.0 44.3,152.3 43,160C41.7,167.7 39.5,181.0 40,186C40.5,191.0 43.8,193.3 46,190C48.2,186.7 51.0,174.0 53,166C55.0,158.0 58.8,146.3 58,142C57.2,137.7 50.5,137.0 48,140ZM152,140C154.5,143.0 155.7,152.3 157,160C158.3,167.7 160.5,181.0 160,186C159.5,191.0 156.2,193.3 154,190C151.8,186.7 149.0,174.0 147,166C145.0,158.0 141.2,146.3 142,142C142.8,137.7 149.5,137.0 152,140Z","obliques":"M83,110C81.5,105.0 74.7,109.3 73,116C71.3,122.7 72.3,141.3 73,150C73.7,158.7 75.0,164.7 77,168C79.0,171.3 84.2,173.7 85,170C85.8,166.3 82.3,156.0 82,146C81.7,136.0 84.5,115.0 83,110ZM117,110C118.5,105.0 125.3,109.3 127,116C128.7,122.7 127.7,141.3 127,150C126.3,158.7 125.0,164.7 123,168C121.0,171.3 115.8,173.7 115,170C114.2,166.3 117.7,156.0 118,146C118.3,136.0 115.5,115.0 117,110Z","quads":"M80,196C77.0,198.7 72.8,211.0 71,222C69.2,233.0 68.3,250.3 69,262C69.7,273.7 72.3,286.3 75,292C77.7,297.7 82.3,299.7 85,296C87.7,292.3 89.7,280.7 91,270C92.3,259.3 93.3,242.7 93,232C92.7,221.3 91.2,212.0 89,206C86.8,200.0 83.0,193.3 80,196ZM120,196C123.0,198.7 127.2,211.0 129,222C130.8,233.0 131.7,250.3 131,262C130.3,273.7 127.7,286.3 125,292C122.3,297.7 117.7,299.7 115,296C112.3,292.3 110.3,280.7 109,270C107.7,259.3 106.7,242.7 107,232C107.3,221.3 108.8,212.0 111,206C113.2,200.0 117.0,193.3 120,196Z","adductors":"M91,206C90.3,210.7 94.7,229.7 95,240C95.3,250.3 92.5,267.3 93,268C93.5,268.7 97.0,253.3 98,244C99.0,234.7 100.2,218.3 99,212C97.8,205.7 91.7,201.3 91,206ZM109,206C109.7,210.7 105.3,229.7 105,240C104.7,250.3 107.5,267.3 107,268C106.5,268.7 103.0,253.3 102,244C101.0,234.7 99.8,218.3 101,212C102.2,205.7 108.3,201.3 109,206Z","calves":"M73,312C70.5,316.3 70.3,330.3 71,340C71.7,349.7 75.0,365.0 77,370C79.0,375.0 81.3,375.0 83,370C84.7,365.0 86.5,349.3 87,340C87.5,330.7 88.3,318.7 86,314C83.7,309.3 75.5,307.7 73,312ZM127,312C129.5,316.3 129.7,330.3 129,340C128.3,349.7 125.0,365.0 123,370C121.0,375.0 118.7,375.0 117,370C115.3,365.0 113.5,349.3 113,340C112.5,330.7 111.7,318.7 114,314C116.3,309.3 124.5,307.7 127,312Z","abs":"M98,110C96.2,107.0 89.0,107.0 87,110C85.0,113.0 84.2,125.0 86,128C87.8,131.0 96.0,131.0 98,128C100.0,125.0 99.8,113.0 98,110ZM102,110C103.8,107.0 111.0,107.0 113,110C115.0,113.0 115.8,125.0 114,128C112.2,131.0 104.0,131.0 102,128C100.0,125.0 100.2,113.0 102,110ZM98,132C96.0,129.0 88.0,129.0 86,132C84.0,135.0 84.0,147.0 86,150C88.0,153.0 96.0,153.0 98,150C100.0,147.0 100.0,135.0 98,132ZM102,132C104.0,129.0 112.0,129.0 114,132C116.0,135.0 116.0,147.0 114,150C112.0,153.0 104.0,153.0 102,150C100.0,147.0 100.0,135.0 102,132ZM98,154C96.0,150.0 87.7,151.0 86,154C84.3,157.0 86.0,168.0 88,172C90.0,176.0 96.3,181.0 98,178C99.7,175.0 100.0,158.0 98,154ZM102,154C104.0,150.0 112.3,151.0 114,154C115.7,157.0 114.0,168.0 112,172C110.0,176.0 103.7,181.0 102,178C100.3,175.0 100.0,158.0 102,154Z"},"B":{"traps":"M99,48C97.8,40.7 95.8,49.5 92,52C88.2,54.5 77.0,60.0 76,63C75.0,66.0 82.7,67.2 86,70C89.3,72.8 93.8,75.7 96,80C98.2,84.3 98.5,101.3 99,96C99.5,90.7 100.2,55.3 99,48ZM101,48C102.2,40.7 104.2,49.5 108,52C111.8,54.5 123.0,60.0 124,63C125.0,66.0 117.3,67.2 114,70C110.7,72.8 106.2,75.7 104,80C101.8,84.3 101.5,101.3 101,96C100.5,90.7 99.8,55.3 101,48Z","rdelt":"M74,66C72.3,64.8 65.3,65.3 62,67C58.7,68.7 55.2,72.2 54,76C52.8,79.8 53.3,88.7 55,90C56.7,91.3 61.2,86.7 64,84C66.8,81.3 70.3,77.0 72,74C73.7,71.0 75.7,67.2 74,66ZM126,66C127.7,64.8 134.7,65.3 138,67C141.3,68.7 144.8,72.2 146,76C147.2,79.8 146.7,88.7 145,90C143.3,91.3 138.8,86.7 136,84C133.2,81.3 129.7,77.0 128,74C126.3,71.0 124.3,67.2 126,66Z","sdelt":"M60,66C59.5,65.5 52.5,69.7 50,73C47.5,76.3 45.7,81.5 45,86C44.3,90.5 44.8,99.0 46,100C47.2,101.0 50.8,96.0 52,92C53.2,88.0 51.7,80.3 53,76C54.3,71.7 60.5,66.5 60,66ZM140,66C140.5,65.5 147.5,69.7 150,73C152.5,76.3 154.3,81.5 155,86C155.7,90.5 155.2,99.0 154,100C152.8,101.0 149.2,96.0 148,92C146.8,88.0 148.3,80.3 147,76C145.7,71.7 139.5,66.5 140,66Z","triceps":"M53,96C51.2,98.7 48.8,104.7 48,110C47.2,115.3 47.0,124.0 48,128C49.0,132.0 52.0,134.7 54,134C56.0,133.3 58.7,129.0 60,124C61.3,119.0 62.2,109.0 62,104C61.8,99.0 60.5,95.3 59,94C57.5,92.7 54.8,93.3 53,96ZM147,96C148.8,98.7 151.2,104.7 152,110C152.8,115.3 153.0,124.0 152,128C151.0,132.0 148.0,134.7 146,134C144.0,133.3 141.3,129.0 140,124C138.7,119.0 137.8,109.0 138,104C138.2,99.0 139.5,95.3 141,94C142.5,92.7 145.2,93.3 147,96Z","forearms":"M48,140C45.5,143.0 44.3,152.3 43,160C41.7,167.7 39.5,181.0 40,186C40.5,191.0 43.8,193.3 46,190C48.2,186.7 51.0,174.0 53,166C55.0,158.0 58.8,146.3 58,142C57.2,137.7 50.5,137.0 48,140ZM152,140C154.5,143.0 155.7,152.3 157,160C158.3,167.7 160.5,181.0 160,186C159.5,191.0 156.2,193.3 154,190C151.8,186.7 149.0,174.0 147,166C145.0,158.0 141.2,146.3 142,142C142.8,137.7 149.5,137.0 152,140Z","midback":"M99,100C98.7,95.0 96.3,88.3 94,84C91.7,79.7 88.2,75.0 85,74C81.8,73.0 77.0,75.7 75,78C73.0,80.3 71.2,84.7 73,88C74.8,91.3 82.2,93.7 86,98C89.8,102.3 93.8,113.7 96,114C98.2,114.3 99.3,105.0 99,100ZM101,100C101.3,95.0 103.7,88.3 106,84C108.3,79.7 111.8,75.0 115,74C118.2,73.0 123.0,75.7 125,78C127.0,80.3 128.8,84.7 127,88C125.2,91.3 117.8,93.7 114,98C110.2,102.3 106.2,113.7 104,114C101.8,114.3 100.7,105.0 101,100Z","lats":"M72,92C69.8,93.0 70.2,99.7 71,106C71.8,112.3 74.2,122.7 77,130C79.8,137.3 84.7,148.0 88,150C91.3,152.0 96.0,147.3 97,142C98.0,136.7 96.2,125.0 94,118C91.8,111.0 87.7,104.3 84,100C80.3,95.7 74.2,91.0 72,92ZM128,92C130.2,93.0 129.8,99.7 129,106C128.2,112.3 125.8,122.7 123,130C120.2,137.3 115.3,148.0 112,150C108.7,152.0 104.0,147.3 103,142C102.0,136.7 103.8,125.0 106,118C108.2,111.0 112.3,104.3 116,100C119.7,95.7 125.8,91.0 128,92Z","lowback":"M99,144C97.7,139.7 93.0,149.3 91,154C89.0,158.7 85.7,167.7 87,172C88.3,176.3 97.0,184.7 99,180C101.0,175.3 100.3,148.3 99,144ZM101,144C102.3,139.7 107.0,149.3 109,154C111.0,158.7 114.3,167.7 113,172C111.7,176.3 103.0,184.7 101,180C99.0,175.3 99.7,148.3 101,144Z","abductors":"M84,176C82.2,174.3 74.8,173.3 72,176C69.2,178.7 66.8,188.7 67,192C67.2,195.3 70.3,197.0 73,196C75.7,195.0 81.2,189.3 83,186C84.8,182.7 85.8,177.7 84,176ZM116,176C117.8,174.3 125.2,173.3 128,176C130.8,178.7 133.2,188.7 133,192C132.8,195.3 129.7,197.0 127,196C124.3,195.0 118.8,189.3 117,186C115.2,182.7 114.2,177.7 116,176Z","glutes":"M99,184C96.7,177.7 89.3,178.0 85,180C80.7,182.0 75.0,190.3 73,196C71.0,201.7 71.0,209.3 73,214C75.0,218.7 80.7,223.3 85,224C89.3,224.7 96.7,224.7 99,218C101.3,211.3 101.3,190.3 99,184ZM101,184C103.3,177.7 110.7,178.0 115,180C119.3,182.0 125.0,190.3 127,196C129.0,201.7 129.0,209.3 127,214C125.0,218.7 119.3,223.3 115,224C110.7,224.7 103.3,224.7 101,218C98.7,211.3 98.7,190.3 101,184Z","hamstrings":"M73,228C70.5,233.7 70.3,249.3 71,260C71.7,270.7 74.3,286.3 77,292C79.7,297.7 84.5,299.0 87,294C89.5,289.0 90.5,272.7 92,262C93.5,251.3 97.0,236.0 96,230C95.0,224.0 89.8,226.3 86,226C82.2,225.7 75.5,222.3 73,228ZM127,228C129.5,233.7 129.7,249.3 129,260C128.3,270.7 125.7,286.3 123,292C120.3,297.7 115.5,299.0 113,294C110.5,289.0 109.5,272.7 108,262C106.5,251.3 103.0,236.0 104,230C105.0,224.0 110.2,226.3 114,226C117.8,225.7 124.5,222.3 127,228Z","calves":"M73,306C70.8,310.7 69.0,322.0 69,330C69.0,338.0 71.0,349.3 73,354C75.0,358.7 78.3,360.3 81,358C83.7,355.7 87.5,347.7 89,340C90.5,332.3 91.2,318.3 90,312C88.8,305.7 84.8,303.0 82,302C79.2,301.0 75.2,301.3 73,306ZM127,306C129.2,310.7 131.0,322.0 131,330C131.0,338.0 129.0,349.3 127,354C125.0,358.7 121.7,360.3 119,358C116.3,355.7 112.5,347.7 111,340C109.5,332.3 108.8,318.3 110,312C111.2,305.7 115.2,303.0 118,302C120.8,301.0 124.8,301.3 127,306Z"}};
const MN={chest:'الصدر',fdelt:'الكتف الأمامي',sdelt:'الكتف الجانبي',rdelt:'الكتف الخلفي',traps:'الترابيس',biceps:'الباي',triceps:'التراي',forearms:'الساعد',abs:'البطن',obliques:'الجوانب',quads:'أمامية الفخذ',adductors:'الفخذ الداخلي',abductors:'الورك الخارجي',glutes:'الأرداف',hamstrings:'خلفية الفخذ',calves:'السمانة',lats:'المجنص (اللاتس)',midback:'منتصف الظهر',lowback:'أسفل الظهر'};
const MUS={
 'incline-bench-press':{p:['chest','fdelt'],s:['triceps']},
 'chest-fly':{p:['chest'],s:['fdelt']},
 'close-grip-pulldown':{p:['lats'],s:['biceps','midback','rdelt']},
 'wide-grip-row':{p:['midback','traps'],s:['lats','rdelt','biceps']},
 'lateral-raise':{p:['sdelt'],s:['traps']},
 'rear-delts':{p:['rdelt'],s:['midback','traps']},
 'preacher-curl':{p:['biceps'],s:['forearms']},
 'triceps-pushdown':{p:['triceps'],s:[]},
 'leg-extension':{p:['quads'],s:[]},
 'leg-curl':{p:['hamstrings'],s:['calves']},
 'hack-squat':{p:['quads','glutes'],s:['adductors','hamstrings']},
 'deadlift':{p:['hamstrings','glutes','lowback'],s:['traps','quads','forearms','lats']},
 'calves':{p:['calves'],s:[]},
 'bench-press':{p:['chest'],s:['fdelt','triceps']},
 'dips':{p:['chest','triceps'],s:['fdelt']},
 'wide-grip-pulldown':{p:['lats'],s:['biceps','midback']},
 'close-grip-row':{p:['midback','lats'],s:['biceps','rdelt']},
 'shoulder-press':{p:['fdelt','sdelt'],s:['triceps','traps']},
 'hammer-curl':{p:['biceps','forearms'],s:[]},
 'hip-adduction':{p:['adductors'],s:[]},
 'hip-abduction':{p:['abductors'],s:['glutes']},
};
function fig(side,m){
  let h=`<circle cx="100" cy="28" r="17" class="sk"/><path d="${MM.sil}" class="sk"/>`;
  for(const k in MM[side]){const c=m.p.includes(k)?'mp':m.s.includes(k)?'ms':'m0';h+=`<path d="${MM[side][k]}" class="${c}"/>`}
  return `<svg viewBox="0 0 200 420" class="fig">${h}</svg>`;
}
function bodyMap(s){
  const m=MUS[s]||{p:[],s:[]};
  return `<div class="mm"><div class="figs"><div>${fig('F',m)}<small>أمام</small></div><div>${fig('B',m)}<small>خلف</small></div></div>
   <div class="leg">${m.p.map(k=>`<span class="mc1">${MN[k]}</span>`).join('')}${m.s.map(k=>`<span class="mc2">${MN[k]}</span>`).join('')}</div>
   <div class="key"><i class="k1"></i>أساسية <i class="k2"></i>مساعدة</div></div>`;
}


/* ================= شريط المستوى ================= */
const BW=()=>ls.get(K.bw,0);
function levelChip(s){const L=levelOf(s,BW(),entries(s));return L?`<span class="chip lvc" style="color:${L.li<0?LVC[0]:LVC[L.li]}">● ${L.li<0?LV[0]:LV[L.li]}</span>`:''}
function levelBar(s){
  if(!STD_OF[s])return `<div class="lvl"><p class="lvn">ما فيه معيار مستوى لهذا التمرين</p></div>`;
  if(!(BW()>0))return `<div class="lvl"><button class="lvset" data-go="set">⚖️ اكتب وزن جسمك عشان نعرف مستواك</button></div>`;
  const L=levelOf(s,BW(),entries(s));
  if(!L)return `<div class="lvl"><p class="lvn">سجّل أول مجموعة عشان يطلع مستواك</p></div>`;
  const name=L.li<0?LV[0]:LV[L.li],col=L.li<0?LVC[0]:LVC[L.li];
  const segs=[[.1,.3],[.3,.5],[.5,.7],[.7,.9],[.9,1]].map(([a,b],j)=>`<i style="left:${a*100}%;width:${(b-a)*100}%;background:${LVC[j]}"></i>`).join('');
  const labels=LV.map((n,j)=>`<span style="${j===Math.max(0,L.li)?'color:'+LVC[j]+';font-weight:700':''}">${n}</span>`).join('');
  return `<div class="lvl"><div class="lvh"><span>مستواك</span><b style="color:${col}">${name}</b></div>
   <div class="lvb" dir="ltr">${segs}<em style="left:${L.pos*100}%"></em></div>
   <div class="lvt" dir="ltr">${labels}</div>
   <p class="lvn">أقصى وزن تقدر ترفعه مرة وحدة (تقديري): <span class="en">${Math.round(L.best)} kg</span>${L.next?` · باقي <span class="en">${Math.ceil(L.next-L.best)} kg</span> لمستوى ${LV[L.li+1]}`:' · وصلت أعلى مستوى 🔥'}</p></div>`;
}


/* ================= صورك الخاصة (تنحفظ على الجهاز فقط) ================= */
const IMG={};let idb=null;
function idbOpen(){return new Promise((res,rej)=>{try{const r=indexedDB.open('gym-img',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
function idbDo(mode,fn){return idbOpen().then(db=>new Promise((res,rej)=>{const tx=db.transaction('img',mode),st=tx.objectStore('img');const out=fn(st);tx.oncomplete=()=>res(out&&out.result);tx.onerror=()=>rej(tx.error)}))}
async function loadImgs(){try{await idbDo('readonly',st=>{const c=st.openCursor();c.onsuccess=()=>{const k=c.result;if(k){IMG[k.key]=URL.createObjectURL(k.value);k.continue()}};return null})}catch(_){}}
const imgSrc=s=>IMG[s]||`img/${s}.gif`;
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const M=900,k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),'image/jpeg',.82)};im.onerror=rej;im.src=u})}
async function setImg(s,file){const b=await shrink(file);await idbDo('readwrite',st=>st.put(b,s));if(IMG[s])URL.revokeObjectURL(IMG[s]);IMG[s]=URL.createObjectURL(b)}
async function delImg(s){await idbDo('readwrite',st=>st.delete(s));if(IMG[s])URL.revokeObjectURL(IMG[s]);delete IMG[s]}
let picking=null;
const picker=document.createElement('input');picker.type='file';picker.accept='image/*';picker.hidden=true;document.body.appendChild(picker);
picker.addEventListener('change',async()=>{const f=picker.files[0],s=picking;picker.value='';if(!f||!s)return;
  try{await setImg(s,f);toast('✓ تم تغيير الصورة');renderAll();if(detailS)renderDetail()}catch(_){toast('ما قدرت أحفظ الصورة')}});

/* ================= شاشة التمرين ================= */
function ring(p){const C=2*Math.PI*24;return `<svg class="ring" viewBox="0 0 58 58"><circle class="bgc" cx="29" cy="29" r="24"/><circle class="fgc" cx="29" cy="29" r="24" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}" transform="rotate(-90 29 29)"/><text x="29" y="34" text-anchor="middle">${Math.round(p*100)}%</text></svg>`}

function histBar(s){
  const E=entries(s);if(!E.length)return '';
  const g=[];E.slice().reverse().forEach(x=>{const k=dayKey(x.ts);const L=g[g.length-1];if(L&&L.k===k)L.x.push(x);else g.push({k,ts:x.ts,x:[x]})});
  let m=0;const prSet=new Set();E.forEach((x,i)=>{if(i&&x.w>m)prSet.add(x.ts);m=Math.max(m,x.w)});
  const op=histSet.has(s);
  const rows=g.map(d=>`<div class="hrow"><em>${d.k===TODAY()?'اليوم':dstr(d.ts,{weekday:'short',day:'numeric',month:'short'})}</em><div class="hset">${d.x.slice().reverse().map(x=>`<span class="hv${prSet.has(x.ts)?' pr':''}">${prSet.has(x.ts)?'🔥 ':''}${fmt(x.w)}×${x.r}</span>`).join('')}</div></div>`).join('');
  return `<div class="hbar${op?' on':''}"><button class="hhead" data-a="hist"><span>📋 آخر الأوزان <small>${g.length} ${g.length>2&&g.length<11?'مرات':'مرة'}</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="hbody">${rows}</div></div>`;
}

function exCard(s,k){
  const e=EX[s],L=last(s),B=best(s),T=todayOf(s),done=T.length>0,open=openSet.has(s);
  const chips=done?`<span class="chip ok">✓ <b>${T.length}</b> ${T.length>1?'مجموعات':'مجموعة'} اليوم</span>`:
    (L?`<span class="chip">آخر <b>${fmt(L.w)}×${L.r}</b></span><span class="chip pr">أفضل <b>${fmt(B.w)}×${B.r}</b></span>`:`<span class="chip">جديد</span>`);
  const chips2=chips+levelChip(s);
  const w=L?fmt(L.w):'',r=L?L.r:'';
  return `<article class="ex${done?' done':''}${open?' open':''}" data-s="${s}">
   <div class="exh"><div class="num">${done?'✓':k+1}</div>
     <div class="thumb"><img src="${imgSrc(s)}" alt="" loading="lazy"></div>
     <div class="exi"><div class="nm">${e.n}</div><div class="mc">${e.m}</div><div class="chips">${chips2}</div></div>
     <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
   </div>
   <div class="exb">
     <div class="logbox"><h3>سجّل المجموعة · <span class="en">${esc(e.t)}</span></h3>
       <div class="steps">
         <div class="stp"><label>الوزن (kg)</label><div class="ctl"><button data-a="w-">−</button><input class="w" type="number" inputmode="decimal" step="0.5" min="0" value="${w}" placeholder="0"><button data-a="w+">+</button></div></div>
         <div class="stp"><label>التكرارات</label><div class="ctl"><button data-a="r-">−</button><input class="r" type="number" inputmode="numeric" step="1" min="0" value="${r}" placeholder="0"><button data-a="r+">+</button></div></div>
       </div>
       <button class="save" data-a="save">حفظ المجموعة</button>
       <div class="qrow">${L?`<button class="again" data-a="again">↻ نفس المرة الماضية <span class="en">${fmt(L.w)}×${L.r}</span></button>`:''}${restOn()?`<button class="restc" data-a="rest" title="مدة الراحة">⏱ <span class="en">${mmss(restFor(s))}</span></button>`:''}</div>
       ${done?`<div class="today">${T.map(x=>`<span class="chip"><b>${fmt(x.w)}×${x.r}</b></span>`).join('')}</div>`:''}
     </div>
     ${histBar(s)}
     <div class="gif${IMG[s]?' own':''}"><img src="${imgSrc(s)}" alt="${e.n}" loading="lazy"></div>
     <div class="imgact"><button data-a="pick">📷 ${IMG[s]?'غيّر الصورة':'حط صورتك'}</button>${IMG[s]?'<button data-a="unpick">↺ الرسمة الأصلية</button>':''}</div>
     ${levelBar(s)}
     ${bodyMap(s)}
     <a class="yt" href="${YTQ(e.y)}" target="_blank" rel="noopener"><svg width="22" height="22" viewBox="0 0 24 24"><path fill="#ff0000" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8z"/><path fill="#fff" d="M9.7 15.1 15.5 12 9.7 8.9z"/></svg>شرح التمرين على يوتيوب</a>
   </div></article>`;
}

function renderWork(){
  const D=DAYS[cur],n=D.ex.filter(s=>todayOf(s).length).length,p=n/D.ex.length;
  const sugTxt=cur===sug?'':`<div class="sugg">المقترح اليوم: ${DAYS[sug].d} (${DAYS[sug].k})</div>`;
  $('#v-work').innerHTML=`<div class="dsum"><div><h2>${D.d} · <span class="en">${D.k}</span></h2><p>${D.ex.length} تمارين · خلصت ${n}</p>${sugTxt}<button class="fmode" data-go2="focus">عرض تمرين تمرين ←</button></div>${ring(p)}</div>`+D.ex.map(exCard).join('');
}

$('#v-work').addEventListener('click',e=>{
  if(e.target.closest('[data-go2]')){const D=DAYS[cur];let i=D.ex.findIndex(x=>todayOf(x).length<setsFor(x));focusStart(i<0?0:i);return}
  if(e.target.closest('[data-go]')){go('set');return}
  const pa=e.target.closest('[data-a]')?.dataset.a;const cs=e.target.closest('.ex')?.dataset.s;
  if(pa==='pick'&&cs){picking=cs;picker.click();return}
  if(pa==='unpick'&&cs){delImg(cs).then(()=>{toast('رجعت الرسمة الأصلية');renderAll()}).catch(()=>{});return}
  const card=e.target.closest('.ex');if(!card)return;const s=card.dataset.s;
  const a=e.target.closest('[data-a]')?.dataset.a;
  if(!a){ if(e.target.closest('.exh')){card.classList.toggle('open');card.classList.contains('open')?openSet.add(s):openSet.delete(s)} return}
  const wi=card.querySelector('.w'),ri=card.querySelector('.r');
  if(a==='w+'||a==='w-'){const st=(EX[s].m.includes('Dumbbell')||EX[s].m.includes('Barbell'))?2.5:1;wi.value=fmt(Math.max(0,(parseFloat(wi.value)||0)+(a==='w+'?st:-st)));buzz(8);return}
  if(a==='r+'||a==='r-'){ri.value=Math.max(0,(parseInt(ri.value)||0)+(a==='r+'?1:-1));buzz(8);return}
  if(a==='save'){
    const w=parseFloat(wi.value),r=parseInt(ri.value);
    if(!(w>0)||!(r>0)){toast('اكتب الوزن وعدد التكرارات');return}
    saveSet(s,w,r);return;
  }
  if(a==='hist'){const h=card.querySelector('.hbar');h.classList.toggle('on');h.classList.contains('on')?histSet.add(s):histSet.delete(s);buzz(8);return}
  if(a==='again'){const L=last(s);if(L)saveSet(s,L.w,L.r);return}
  if(a==='rest'){const o=ls.get('gym.restEx',{}),c=restFor(s),i=REST_OPTS.indexOf(c);o[s]=REST_OPTS[(i+1)%REST_OPTS.length];ls.set('gym.restEx',o);renderWork();buzz(8);return}
});

function saveSet(s,w,r){
    const B=best(s),isPR=B&&(w>B.w);
    const ent={w,r,ts:Date.now()};
    LOG[s]=[...(LOG[s]||[]),ent];
    if(!saveLog()){LOG[s].pop();toast('ما قدرت أحفظ، جرّب مرة ثانية');return}
    ls.set(K.lastDay,{i:cur,ts:ent.ts});ls.set('gym.dayDate',TODAY());ls.set(K.day,cur);
    buzz(isPR?[30,60,30,60,80]:25);
    toast(isPR?`🔥 رقم قياسي جديد! \u2066${fmt(w)} kg\u2069`:`✓ تم الحفظ \u2066${fmt(w)}×${r}\u2069`,isPR);
    openSet.add(s);renderHeader();renderWork();startTimer(s);
}

/* ================= وضع التمرين (قائمة المجموعات) ================= */
const FK='gym.focus';
const setsFor=s=>ls.get('gym.sets',{})[s]||3;
let F=null; // {day,i}
/* مؤقت التمرين: المستخدم يشغّله ويطفيه بنفسه — يعتمد على ساعة الجهاز فيكمل حتى لو تقفل التطبيق */
const TK='gym.timer';let TM=ls.get(TK,null); // {start,day}
const SK='gym.sessions',MIN=60000;
const sessions=()=>{const v=ls.get(SK,[]);return Array.isArray(v)?v:[]};
const hms=ms=>{const t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t/60)%60,p=n=>String(n).padStart(2,'0');return (h?h+':'+p(m):m)+':'+p(t%60)};
const clock=ts=>new Date(ts).toLocaleTimeString('ar-SA-u-nu-latn',{hour:'numeric',minute:'2-digit'});
const setsIn=(a,b)=>Object.keys(LOG).flatMap(s=>LOG[s].filter(x=>x.ts>=a&&x.ts<=b).map(x=>({s,ts:x.ts})));
const lastSetTs=f=>setsIn(f.start,Date.now()).reduce((m,x)=>Math.max(m,x.ts),0);
function timerPaint(){document.querySelectorAll('.wt').forEach(b=>{b.classList.toggle('run',!!TM);b.setAttribute('aria-label',TM?'إيقاف مؤقت التمرين':'تشغيل مؤقت التمرين');b.innerHTML=`<i>${TM?'■':'▶'}</i><b class="en">${TM?hms(Date.now()-TM.start):'0:00'}</b>`})}
function timerTick(){if(TM)document.querySelectorAll('.wt b').forEach(b=>b.textContent=hms(Date.now()-TM.start))}
setInterval(timerTick,1000);
function timerSet(v){TM=v;ls.set(TK,v);timerPaint()}
function sessionSave(end){const x={start:TM.start,end,day:TM.day};ls.set(SK,[...sessions().filter(v=>v.start!==x.start),x]);return x}
function timerToggle(){
  buzz(15);
  if(!TM){timerSet({start:Date.now(),day:F?F.day:cur});return}
  const now=Date.now();
  if(now-TM.start<MIN&&!lastSetTs(TM)){timerSet(null);toast('أقل من دقيقة، ما انحفظ');return}
  const x=sessionSave(now);timerSet(null);showSummary(x)}
function timerCheck(){ // نسيه شغّال: 3 ساعات بدون أي مجموعة → يوقف عند آخر مجموعة
  if(!TM)return;const L=lastSetTs(TM);if(Date.now()-Math.max(TM.start,L)<=180*MIN)return;
  if(L)sessionSave(L);timerSet(null);toast(L?'المؤقت كان شغّال، وقّفته عند آخر مجموعة':'المؤقت كان شغّال بدون تسجيل، صفّرته')}
document.addEventListener('click',e=>{if(e.target.closest('.wt'))timerToggle()});
function showSummary(x){
  const L=setsIn(x.start,x.end),n=L.length,e=new Set(L.map(v=>v.s)).size,sh=$('#sheet');sh.onclick=null;detailS=null;
  sh.innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><div class="sumr"><p>💪 وقت تمرينك</p><b class="en">${hms(x.end-x.start)}</b><small>من ${clock(x.start)} إلى ${clock(x.end)}</small></div>
   ${n?`<div class="stats"><div class="stat"><b class="en">${e}</b><small>تمارين</small></div><div class="stat"><b class="en">${n}</b><small>مجموعة</small></div></div>`:''}<div class="fbtn"><button class="fsave" data-close>تم</button><button class="fsame" data-resume>كمّل الوقت</button></div>`;
  sh.onclick=ev=>{if(!ev.target.closest('[data-resume]'))return;sh.onclick=null;ls.set(SK,sessions().filter(v=>v.start!==x.start));timerSet({start:x.start,day:x.day});closeSheet()};
  $('#sbg').classList.add('on');sh.classList.add('on')}
function focusStart(i){F={day:cur,i:i||0,date:TODAY()};ls.set(FK,F);document.body.classList.add('infocus');renderFocus();buzz(15)}
function focusEnd(){F=null;ls.set(FK,null);document.body.classList.remove('infocus');$('#focus').innerHTML='';renderAll()}
function focusPrev(s){const T=todayOf(s);return T.length?T[T.length-1]:last(s)}
function renderFocus(){
  const el=$('#focus');if(!F){el.innerHTML='';return}
  const D=DAYS[F.day],s=D.ex[F.i],e=EX[s],T=todayOf(s),tgt=Math.max(setsFor(s),T.length),P=focusPrev(s);
  const prevAll=entries(s).filter(x=>dayKey(x.ts)!==TODAY()),lastDayK=prevAll.length?dayKey(prevAll[prevAll.length-1].ts):null;
  const lastSess=lastDayK?prevAll.filter(x=>dayKey(x.ts)===lastDayK):[];
  const doneEx=D.ex.filter(x=>todayOf(x).length>=setsFor(x)).length;
  const L=levelOf(s,BW(),entries(s));
  let rows='';
  for(let k=0;k<Math.max(tgt,T.length+ (T.length>=tgt?0:1));k++){
    if(k<T.length){const x=T[k];rows+=`<button class="fr done" data-f="edit" data-ts="${x.ts}"><span>مجموعة ${k+1}</span><span class="en">${fmt(x.w)} × ${x.r} ✓</span></button>`;continue}
    if(k===T.length){
      const w=P?fmt(P.w):'',r=P?P.r:'';
      rows+=`<div class="fr curr"><div class="frh"><span>مجموعة ${k+1}</span><span class="tag">الحالية</span></div>
        <div class="fin"><div class="fst"><label>الوزن kg</label><div class="ctl"><button data-f="w-">−</button><input id="fw" type="number" inputmode="decimal" step="0.5" value="${w}" placeholder="0"><button data-f="w+">+</button></div></div>
        <div class="fst"><label>تكرارات</label><div class="ctl"><button data-f="r-">−</button><input id="fr" type="number" inputmode="numeric" value="${r}" placeholder="0"><button data-f="r+">+</button></div></div></div>
        <div class="fbtn"><button class="fsave" data-f="save">✓ حفظ</button>${P?`<button class="fsame" data-f="same">↻ نفس السابقة <span class="en">${fmt(P.w)}×${P.r}</span></button>`:''}</div></div>`;
      continue}
    const h=lastSess[k];rows+=`<div class="fr"><span>مجموعة ${k+1}</span><span class="en dim">${h?`آخر مرة ${fmt(h.w)}×${h.r}`:'— × —'}</span></div>`;
  }
  const done=T.length>=tgt;
  el.innerHTML=`<div class="fwrap">
   <div class="ftop"><button class="fx" data-f="end">خروج</button><button class="wt"></button><span>تمرين <span class="en">${F.i+1}</span> من <span class="en">${D.ex.length}</span> </span></div>
   <div class="fpg">${D.ex.map((x,j)=>`<i class="${todayOf(x).length>=setsFor(x)?'ok':''}${j===F.i?' now':''}"></i>`).join('')}</div>
   <div class="fhead"><button class="fimg" data-f="img"><img src="${imgSrc(s)}" alt=""></button>
     <div class="fhi"><div class="nm">${(()=>{const E=entries(s);if(E.length<2)return "";const f=E[0].w,b=best(s).w,p=f>0?Math.round((b-f)/f*100):0;return p?`<span class="fpct">${p>0?"+":""}${p}%</span> `:""})()}${e.n}</div><div class="fsub">${L?`<b style="color:${LVC[Math.max(0,L.li)]}">${LV[Math.max(0,L.li)]}</b> · `:''}<span class="en">${esc(e.t)}</span></div>
     <div class="ftgt">الهدف <button data-f="t-">−</button><b class="en">${setsFor(s)}</b><button data-f="t+">+</button> مجموعات</div></div></div>
   ${F.big?`<div class="fbig"><img src="${imgSrc(s)}" alt="${e.n}"></div>`:''}
   <div class="flist">${rows}</div>
   ${done?`<div class="fdone">✓ خلصت ${e.n}<div class="fbtn"><button class="fsave" data-f="next">${F.i<D.ex.length-1?'التمرين التالي ←':'تم'}</button><button class="fsame" data-f="extra">＋ مجموعة زيادة</button></div></div>`:''}
   <div class="fnav"><button data-f="prev" ${F.i?'':'disabled'}>→ ${F.i?EX[D.ex[F.i-1]].n:''}</button><button data-f="nextx" ${F.i<D.ex.length-1?'':'disabled'}>${F.i<D.ex.length-1?EX[D.ex[F.i+1]].n:''} ←</button></div>
  </div>`;
  timerPaint();
}
$('#focus').addEventListener('click',e=>{
  const b=e.target.closest('[data-f]');if(!b||!F)return;const a=b.dataset.f,D=DAYS[F.day],s=D.ex[F.i];
  const wi=$('#fw'),ri=$('#fr');
  const go=i=>{F.i=Math.max(0,Math.min(D.ex.length-1,i));F.big=false;ls.set(FK,F);renderFocus();$('#focus').scrollTop=0};
  if(a==='end'){focusEnd();return}
  if(a==='edit'){editSet(s,+b.dataset.ts,()=>renderFocus());return}
  if(a==='img'){F.big=!F.big;renderFocus();return}
  if(a==='w+'||a==='w-'){const st=(EX[s].m.includes('Dumbbell')||EX[s].m.includes('Barbell'))?2.5:1;wi.value=fmt(Math.max(0,(parseFloat(wi.value)||0)+(a==='w+'?st:-st)));buzz(8);return}
  if(a==='r+'||a==='r-'){ri.value=Math.max(0,(parseInt(ri.value)||0)+(a==='r+'?1:-1));buzz(8);return}
  if(a==='t+'||a==='t-'){const o=ls.get('gym.sets',{});o[s]=Math.max(1,Math.min(10,setsFor(s)+(a==='t+'?1:-1)));ls.set('gym.sets',o);renderFocus();return}
  if(a==='save'){const w=parseFloat(wi.value),r=parseInt(ri.value);if(!(w>0)||!(r>0)){toast('اكتب الوزن وعدد التكرارات');return}cur=F.day;saveSet(s,w,r);renderFocus();return}
  if(a==='same'){const P=focusPrev(s);if(P){cur=F.day;saveSet(s,P.w,P.r);renderFocus()}return}
  if(a==='extra'){const o=ls.get('gym.sets',{});o[s]=todayOf(s).length+1;ls.set('gym.sets',o);renderFocus();return}
  if(a==='next'){if(F.i<D.ex.length-1)go(F.i+1);else focusEnd();return}
  if(a==='prev'){go(F.i-1);return}
  if(a==='nextx'){go(F.i+1);return}
});
(()=>{let x0=null,y0=null;const el=$('#focus');el.addEventListener('touchstart',e=>{if(e.target.closest('input,.ctl'))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{if(x0==null||!F)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dy)<50){const D=DAYS[F.day];F.i=Math.max(0,Math.min(D.ex.length-1,F.i+(dx<0?1:-1)));F.big=false;ls.set(FK,F);renderFocus()}},{passive:true})})();


/* تعديل مجموعة محفوظة */
function editSet(s,ts,cb){
  const x=(LOG[s]||[]).find(v=>v.ts===ts);if(!x)return;
  const T=todayOf(s),idx=T.findIndex(v=>v.ts===ts);
  const sh=$('#sheet'),bg=$('#sbg');detailS=null;
  sh.innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><h2 style="padding-left:44px;font-family:inherit;direction:rtl">تعديل مجموعة ${idx>=0?idx+1:''}</h2><div class="sub en" style="text-align:right">${EX[s].n}</div>
   <div class="fin" style="margin-top:16px"><div class="fst"><label>الوزن kg</label><div class="ctl"><button data-e="w-">−</button><input id="ew" type="number" inputmode="decimal" step="0.5" value="${fmt(x.w)}"><button data-e="w+">+</button></div></div>
   <div class="fst"><label>تكرارات</label><div class="ctl"><button data-e="r-">−</button><input id="er" type="number" inputmode="numeric" value="${x.r}"><button data-e="r+">+</button></div></div></div>
   <button class="fsave" data-e="save" style="width:100%;margin-top:12px">حفظ التعديل</button>
   <button class="edel" data-e="del">حذف المجموعة</button>`;
  bg.classList.add('on');sh.classList.add('on');
  const close=()=>{bg.classList.remove('on');sh.classList.remove('on')};
  sh.onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;const k=b.dataset.e,wi=$('#ew'),ri=$('#er');
    if(k==='w+'||k==='w-'){const st=(EX[s].m.includes('Dumbbell')||EX[s].m.includes('Barbell'))?2.5:1;wi.value=fmt(Math.max(0,(parseFloat(wi.value)||0)+(k==='w+'?st:-st)));return}
    if(k==='r+'||k==='r-'){ri.value=Math.max(0,(parseInt(ri.value)||0)+(k==='r+'?1:-1));return}
    if(k==='save'){const w=parseFloat(wi.value),r=parseInt(ri.value);if(!(w>0)||!(r>0)){toast('اكتب الوزن وعدد التكرارات');return}
      const old={w:x.w,r:x.r};x.w=w;x.r=r;if(!saveLog()){x.w=old.w;x.r=old.r;toast('ما قدرت أحفظ');return}close();sh.onclick=null;toast('✓ تم التعديل');renderAll();cb&&cb();return}
    if(k==='del'){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='متأكد؟ اضغط مرة ثانية';return}
      const prev=LOG[s];LOG[s]=prev.filter(v=>v.ts!==ts);if(!saveLog()){LOG[s]=prev;toast('ما قدرت أحذف');return}close();sh.onclick=null;toast('تم الحذف');renderAll();cb&&cb();}
  };
}

/* ================= مؤقت الراحة ================= */
let tEnd=0,tInt=null;
const REST_DEF={'deadlift':180,'hack-squat':150,'bench-press':150,'incline-bench-press':150,'dips':120,'shoulder-press':120,'close-grip-pulldown':120,'wide-grip-pulldown':120,'wide-grip-row':120,'close-grip-row':120,'chest-fly':90,'leg-extension':75,'leg-curl':75,'preacher-curl':75,'lateral-raise':60,'rear-delts':60,'triceps-pushdown':60,'hammer-curl':60,'calves':60,'hip-adduction':60,'hip-abduction':60};
const REST_OPTS=[45,60,75,90,120,150,180,240];
const restOn=()=>ls.get('gym.restOn',ls.get(K.rest,90)!==0);
const restFor=s=>{const o=ls.get('gym.restEx',{});return o[s]||REST_DEF[s]||90};
const mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
let actx=null;
function beep(){try{if(navigator.audioSession&&!(window.AUDIO&&AUDIO.playing()))navigator.audioSession.type='ambient'}catch(_){}try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();[0,.25,.5].forEach(d=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,actx.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+d+.2);o.connect(g).connect(actx.destination);o.start(actx.currentTime+d);o.stop(actx.currentTime+d+.22)})}catch(_){}}
function startTimer(s){if(!restOn())return;try{if(navigator.audioSession&&!(window.AUDIO&&AUDIO.playing()))navigator.audioSession.type='ambient'}catch(_){}try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(_){}
  tEnd=Date.now()+restFor(s)*1000;$('#timer').className='timer on';$('#tl').textContent='راحة';clearInterval(tInt);tInt=setInterval(tick,250);tick()}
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


/* ================= جاهزية العضلات + الأرقام القياسية ================= */
const GROUPS=[
 {n:'الصدر',m:['chest'],h:72},
 {n:'الظهر',m:['lats','midback','traps','lowback'],h:72},
 {n:'الأكتاف',m:['fdelt','sdelt','rdelt'],h:48},
 {n:'الذراعين',m:['biceps','triceps','forearms'],h:48},
 {n:'الأرجل',m:['quads','hamstrings','glutes','adductors','abductors','calves'],h:72},
];
function readiness(){
  const now=Date.now(),H=3600e3;
  return GROUPS.map(g=>{
    let need=0; // أقرب وقت تكون فيه جاهزة
    for(const s in LOG){const M=MUS[s];if(!M)continue;
      const prim=M.p.some(m=>g.m.includes(m)),sec=M.s.some(m=>g.m.includes(m));if(!prim&&!sec)continue;
      const L=entries(s);if(!L.length)continue;const t=L[L.length-1].ts;
      need=Math.max(need,t+(prim?g.h:24)*H);
    }
    const left=Math.max(0,(need-now)/H),r=need?Math.min(1,1-left/g.h):1;
    return {n:g.n,m:g.m,left,r};
  });
}
function readyHTML(){
  const R=readiness();
  const col=x=>x.left<=0?'var(--good)':x.r>=.6?'#f5c542':'var(--bad)';
  const dayScore=D=>{const ms=new Set(D.ex.flatMap(s=>(MUS[s]||{p:[]}).p));const gs=R.filter(g=>g.m.some(m=>ms.has(m)));return gs.length?gs.reduce((t,g)=>t+g.r,0)/gs.length:1};
  let bi=sug,bs=-1;DAYS.forEach((D,i)=>{const sc=dayScore(D)+(i===sug?.05:0);if(sc>bs){bs=sc;bi=i}});
  return `<div class="sec">جاهزية العضلات</div><div class="rdy">${R.map(x=>`<div class="rrow"><div class="rh"><span>${x.n}</span><span style="color:${col(x)}">${x.left<=0?'جاهزة':`باقي <span class="en">${Math.ceil(x.left)}h</span>`}</span></div><div class="rbar"><i style="width:${Math.round(x.r*100)}%;background:${col(x)}"></i></div></div>`).join('')}
   <div class="rsug">اقتراح اليوم: <b>${DAYS[bi].d} · <span class="en">${DAYS[bi].k}</span></b></div></div>`;
}
function prHTML(){
  const seen=new Set(),list=[];DAYS.forEach(D=>D.ex.forEach(s=>{if(!seen.has(s)&&entries(s).length){seen.add(s);list.push(s)}}));
  if(!list.length)return '';
  return `<div class="sec">أرقامك القياسية</div><div class="prg">${list.map(s=>{const E=entries(s),B=best(s),f=E[0].w,p=f>0?Math.round((B.w-f)/f*100):0;
    return `<button class="prc" data-s="${s}"><span class="pn">${EX[s].n}</span><b class="en">${fmt(B.w)}<small> kg</small></b><span class="pd">${p>0?`<span class="en up">+${p}%</span> · `:''}${dstr(B.ts)}</span></button>`}).join('')}</div>`;
}


function dayDetail(t){
  const k=dayKey(t),items=[];
  const seen=new Set();DAYS.forEach(D=>D.ex.forEach(s=>{if(seen.has(s))return;seen.add(s);const L=entries(s).filter(x=>dayKey(x.ts)===k);if(L.length)items.push([s,L])}));
  if(!items.length)return;
  const sets=items.reduce((n,[,L])=>n+L.length,0),vol=items.reduce((n,[,L])=>n+L.reduce((m,x)=>m+x.w*x.r,0),0);
  const done=new Set(items.map(([s])=>s));let di=-1,bs=0;DAYS.forEach((D,i)=>{const c=D.ex.filter(s=>done.has(s)).length/D.ex.length;if(c>bs){bs=c;di=i}});
  const isPR=(s,x)=>{const prev=entries(s).filter(v=>v.ts<x.ts);return prev.length&&x.w>Math.max(...prev.map(v=>v.w))};
  const dur=sessions().filter(x=>dayKey(x.start)===k).reduce((n,x)=>n+x.end-x.start,0);
  const sh=$('#sheet'),bg=$('#sbg');sh.onclick=null;detailS=null;
  sh.innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><h2 style="padding-left:44px;font-family:inherit;direction:rtl">${dstr(t,{weekday:'long',day:'numeric',month:'long'})}${di>=0?` · <span class="en">${DAYS[di].k}</span>`:''}</h2>
   <div class="sub">${items.length} تمارين · ${sets} ${sets>2&&sets<11?'مجموعات':'مجموعة'} · رفعت ${vol>=1000?`<span class="en">${Math.round(vol/100)/10}</span> طن`:`<span class="en">${Math.round(vol)}</span> كيلو`}</div>${dur?`<div class="ddur">⏱ مدة التمرين <b class="en">${hms(dur)}</b></div>`:''}
   <div class="dlist">${items.map(([s,L])=>`<div class="ditem"><button class="dname" data-open="${s}">${EX[s].n}</button><div class="dsets">${L.map(x=>`<span class="en${isPR(s,x)?' pr':''}">${fmt(x.w)}×${x.r}${isPR(s,x)?' 🏆':''}</span>`).join('')}</div></div>`).join('')}</div>`;
  bg.classList.add('on');sh.classList.add('on');
  sh.onclick=e=>{const o=e.target.closest('[data-open]');if(o){sh.onclick=null;openDetail(o.dataset.open)}};
}

function renderProg(){
  const ts=allTs(),days=new Set(ts.map(dayKey));
  const prs=Object.keys(LOG).reduce((n,s)=>{let m=0,c=0;entries(s).forEach((x,i)=>{if(i&&x.w>m)c++;m=Math.max(m,x.w)});return n+c},0);
  // آخر 5 أسابيع
  const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-start.getDay()-28);
  let cal='';for(let i=0;i<35;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=dayKey(d.getTime());cal+=days.has(k)?`<button class="on${k===TODAY()?' td':''}" data-day="${d.getTime()}" aria-label="${dstr(d.getTime())}"></button>`:`<i class="${k===TODAY()?'td':''}"></i>`}
  const seen=new Set(),list=[];DAYS.forEach(D=>D.ex.forEach(s=>{if(!seen.has(s)){seen.add(s);list.push(s)}}));
  const rows=list.map(s=>{const B=best(s);return `<button class="prow" data-s="${s}"><div class="thumb" style="width:46px;height:54px;border-radius:12px"><img src="${imgSrc(s)}" alt="" loading="lazy"></div>
    <div class="exi"><div class="nm">${EX[s].n}</div><div class="mc" style="direction:rtl;font-family:inherit">${B?`أفضل: <span class="en">${fmt(B.w)} kg × ${B.r}</span>`:'ما فيه تسجيل'}</div></div>${spark(s)}${delta(s)}</button>`}).join('');
  $('#v-prog').innerHTML=`<div class="stats"><div class="stat"><b class="en">${days.size}</b><small>يوم تمرين</small></div><div class="stat"><b class="en">${ts.length}</b><small>مجموعة</small></div><div class="stat"><b class="en" style="color:var(--acc)">${prs}</b><small>رقم قياسي</small></div></div>
   ${readyHTML()}
   ${prHTML()}
   <div class="sec">آخر ٥ أسابيع</div><div class="cal">${cal}</div><div class="calh"><span>أقدم</span><span>اليوم</span></div>
   <div class="sec">التمارين</div>${rows}`;
}
$('#v-prog').addEventListener('click',e=>{const dd=e.target.closest('[data-day]');if(dd){dayDetail(+dd.dataset.day);return}const b=e.target.closest('.prow,.prc');if(b)openDetail(b.dataset.s)});

function bigChart(s){
  const E=entries(s);if(!E.length)return '';
  const W=340,H=190,pl=36,pr=14,pt=18,pb=26,ws=E.map(x=>x.w);let mn=Math.min(...ws),mx=Math.max(...ws);
  if(mx===mn){mx+=5;mn=Math.max(0,mn-5)}const r=(mx-mn)*.12;mn=Math.max(0,mn-r);mx+=r;
  const X=i=>E.length===1?(pl+W-pr)/2:pl+i*(W-pl-pr)/(E.length-1),Y=w=>pt+(1-(w-mn)/(mx-mn))*(H-pt-pb);
  let g='';for(let k=0;k<=3;k++){const v=mn+(mx-mn)*k/3,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#2a323e"/><text x="${pl-6}" y="${y+4}" text-anchor="end" fill="#8b96a5" font-size="10" font-family="Inter">${Math.round(v)}</text>`}
  const d=E.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x.w).toFixed(1)).join(' ');
  const area=d+` L${X(E.length-1)} ${H-pb} L${X(0)} ${H-pb} Z`;
  const dots=E.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.w)}" r="3.5" style="fill:var(--card)" stroke="#ff7a3d" stroke-width="2"/>`).join('');
  const lab=[0,E.length-1].filter((v,i,a)=>a.indexOf(v)===i).map(i=>`<text x="${X(i)}" y="${H-8}" text-anchor="${i===0?'start':'end'}" fill="#8b96a5" font-size="10">${dstr(E[i].ts)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="direction:ltr"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a3d" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#ga)"/><path d="${d}" fill="none" stroke="#ff7a3d" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lab}</svg>`;
}
let detailS=null;
function openDetail(s){$('#sheet').onclick=null;detailS=s;renderDetail();$('#sbg').classList.add('on');$('#sheet').classList.add('on')}
function closeSheet(){$('#sbg').classList.remove('on');$('#sheet').classList.remove('on');detailS=null}
function renderDetail(){
  const s=detailS,E=entries(s),B=best(s);let m=0;const prSet=new Set();E.forEach((x,i)=>{if(i&&x.w>m)prSet.add(x.ts);m=Math.max(m,x.w)});
  $('#sheet').innerHTML=`<div class="grab"></div><button class="x" data-close>✕</button><h2 style="padding-left:44px">${EX[s].n}</h2><div class="sub en" style="text-align:right">${esc(EX[s].m)} · ${esc(EX[s].t)}</div>
   ${E.length?bigChart(s):''}
   ${levelBar(s)}
   ${bodyMap(s)}
   ${B?`<div class="stats" style="margin-top:6px"><div class="stat"><b class="en">${fmt(E[0].w)}</b><small>البداية</small></div><div class="stat"><b class="en" style="color:var(--acc)">${fmt(B.w)}</b><small>الأفضل</small></div><div class="stat"><b class="en">${E.length}</b><small>تسجيل</small></div></div>`:'<div class="empty">ما سجّلت هذا التمرين بعد</div>'}
   <ul class="hist">${E.slice().reverse().map(x=>`<li><em>${dstr(x.ts,{weekday:'short',day:'numeric',month:'short'})}</em><div>${prSet.has(x.ts)?'<b class="pr">🔥 PR</b> ':''}<span class="v">${fmt(x.w)} kg × ${x.r}</span><button class="del" data-ts="${x.ts}" aria-label="حذف">×</button></div></li>`).join('')}</ul>`;
}
$('#sbg').onclick=closeSheet;
$('#sheet').addEventListener('click',e=>{if(e.target.closest('[data-go]')){closeSheet();go('set');return}if(e.target.closest('[data-close]')){closeSheet();return}const d=e.target.closest('.del');if(!d)return;const ts=+d.dataset.ts,x=(LOG[detailS]||[]).find(v=>v.ts===ts);if(!x)return;
  if(!confirm(`تحذف التسجيل ${fmt(x.w)} kg × ${x.r}؟`))return;
  const prev=LOG[detailS];LOG[detailS]=prev.filter(v=>v.ts!==ts);if(!saveLog()){LOG[detailS]=prev;toast('ما قدرت أحذف');return}
  renderDetail();renderProg();renderWork();renderHeader();toast('تم الحذف')});
// سحب لتحت لإغلاق الورقة
(()=>{let y0=null;const sh=$('#sheet');sh.addEventListener('touchstart',e=>{y0=sh.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
 sh.addEventListener('touchend',e=>{if(y0!=null&&e.changedTouches[0].clientY-y0>90)closeSheet();y0=null},{passive:true})})();

/* ================= الإعدادات ================= */
function renderSet(){
  const n=allTs().length;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  $('#v-set').innerHTML=`
  <div class="sec">وزن جسمك</div>
  <div class="set"><div class="it"><div class="l"><div class="ic" style="background:#1a2638">⚖️</div><div>وزنك بالكيلو<small>نستخدمه عشان نحسب مستواك في كل تمرين</small></div></div>
   <input id="bw" type="number" inputmode="decimal" min="30" max="250" step="0.5" value="${BW()||''}" placeholder="—" class="bwin"></div></div>
  <p class="info">المستويات مبنية على معايير strengthlevel.com للرجال، ونحسب أقصى وزن تقدر ترفعه مرة وحدة من أفضل مجموعة لك. أوزان الأجهزة تختلف من شركة لشركة، فاعتبر المستوى تقريبي.</p>
  <div class="sec">مؤقت الراحة</div>
  <div class="set"><div class="it"><div class="l"><div class="ic" style="background:#2a1a10">⏱️</div><div>مؤقت الراحة<small>يشتغل بعد كل مجموعة، ومدته حسب التمرين</small></div></div>
   <div class="seg" id="rest"><button data-v="0" class="${restOn()?'':'on'}">إيقاف</button><button data-v="1" class="${restOn()?'on':''}">تشغيل</button></div></div></div>
  <p class="info">التمارين الكبيرة مثل الديدلفت والهاك سكوات راحتها أطول، والصغيرة أقصر. تقدر تغيّر مدة أي تمرين من زر ⏱ تحت زر الحفظ.</p>
  <div class="sec">المظهر</div>
  <div class="set"><div class="it"><div class="l"><div class="ic" style="background:#1a2638">🌓</div><div>الوضع</div></div>
   <div class="seg" id="theme">${[['light','فاتح'],['dark','داكن'],['auto','تلقائي']].map(([v,n])=>`<button data-v="${v}" class="${theme()===v?'on':''}">${n}</button>`).join('')}</div></div></div>
  <div class="sec">النسخ الاحتياطي</div>
  <div class="set">
   <button class="it" id="exp"><div class="l"><div class="ic" style="background:#173829">⬇️</div><div>تصدير نسخة احتياطية<small>ملف فيه كل أوزانك (${n} تسجيل)</small></div></div></button>
   <button class="it" id="imp"><div class="l"><div class="ic" style="background:#1a2638">⬆️</div><div>استيراد نسخة احتياطية<small>يدمج مع الموجود بدون ما يحذف شي</small></div></div></button>
  </div>
  <input type="file" id="file" accept="application/json,.json" hidden>
  <p class="info">الأوزان محفوظة على جهازك. ننصحك تسوي تصدير كل فترة وتحفظ الملف في الملفات أو iCloud، عشان لو غيّرت الجوال أو مسحت بيانات المتصفح ترجعها بالاستيراد.</p>
  ${standalone?'':`<div class="sec">ثبّت التطبيق</div><div class="set"><div class="it"><div class="l"><div class="ic" style="background:#2a1a10">📲</div><div>أضفه للشاشة الرئيسية<small>آيفون: من Safari اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية». أندرويد: من قائمة Chrome ⋮ ثم «تثبيت التطبيق».</small></div></div></div></div>`}
  <p class="info" style="text-align:center;margin-top:18px">Workout Plan · v3.9</p>`;
}
$('#v-set').addEventListener('click',async e=>{
  const rb=e.target.closest('#rest button');if(rb){ls.set('gym.restOn',rb.dataset.v==='1');renderSet();renderWork();return}
  const tb=e.target.closest('#theme button');if(tb){ls.set('gym.theme',tb.dataset.v);applyTheme();renderSet();return}
  if(e.target.closest('#exp')){
    const data=JSON.stringify({app:'workout-plan',version:2,exported:new Date().toISOString(),log:LOG,sessions:sessions()},null,1);
    const name='workout-backup-'+new Date().toISOString().slice(0,10)+'.json';
    const file=new File([data],name,{type:'application/json'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return}}catch(err){if(err&&err.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('تم تصدير النسخة');return}
  if(e.target.closest('#imp'))$('#file').click();
});
$('#v-set').addEventListener('change',async e=>{if(e.target.id==='bw'){const v=parseFloat(e.target.value);ls.set(K.bw,v>=30&&v<=250?v:0);renderWork();renderHeader();toast(v>=30?'تم حفظ وزنك':'تم مسح الوزن');return}if(e.target.id!=='file')return;const f=e.target.files[0];if(!f)return;
  try{const j=JSON.parse(await f.text());const src=j&&j.log?j.log:j;const copy=JSON.parse(JSON.stringify(LOG));const n=mergeInto(copy,src);
    LOG=copy;if(!saveLog())throw 0;
    if(Array.isArray(j.sessions)){const A=sessions(),h=new Set(A.map(x=>x.start));ls.set(SK,[...A,...j.sessions.filter(x=>x&&Number.isFinite(x.start)&&Number.isFinite(x.end)&&x.end>=x.start&&!h.has(x.start))].sort((p,q)=>p.start-q.start))}
    toast(n?`تمت إضافة ${n} تسجيل`:'كل التسجيلات موجودة أصلاً');renderAll()}
  catch(_){toast('الملف غير صالح')}e.target.value=''});

/* ================= التنقل ================= */
let view='work';
const TITLES={work:'التمرين',prog:'التقدّم',music:'الصوتيات',set:'الإعدادات'};
function go(v){view=v;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  $('#days').style.display=v==='work'?'':'none';$('#title').textContent=TITLES[v];
  if(v==='prog')renderProg();if(v==='set')renderSet();if(v==='music'&&window.AUDIO)AUDIO.render();scrollTo({top:0})}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)});
addEventListener('scroll',()=>$('#top').classList.toggle('sc',scrollY>4),{passive:true});

function renderAll(){renderHeader();renderWork();if(view==='prog')renderProg();if(view==='set')renderSet()}
renderAll();
{const f=ls.get(FK,null);if(f&&f.start){if(!TM)timerSet({start:f.start,day:f.day});delete f.start;ls.set(FK,f)} // ترحيل من v3.8
 if(f&&f.date===TODAY()&&DAYS[f.day]){F=f;cur=f.day;document.body.classList.add('infocus');renderFocus()}}
timerCheck();timerPaint();
loadImgs().then(()=>{if(Object.keys(IMG).length){renderAll();renderFocus()}});
// تحديث لو انفتح التطبيق في يوم جديد
document.addEventListener('visibilitychange',()=>{if(!document.hidden){LOG=ls.get(K.log,LOG);TM=ls.get(TK,null);timerCheck();timerPaint();renderAll();renderFocus();if(tEnd&&Date.now()<tEnd+6000){clearInterval(tInt);tInt=setInterval(tick,250);tick()}}});

if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
