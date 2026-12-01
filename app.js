/* 2Q MENU（2q.akirunner.com）
 * 計算（下の「menus」「week」まで）は akirunner.com の記事「フルマラソンの2Q練習メニュー作成ツール」（2026-11-02）のツールそのまま。
 * 変えたのは保存キー（akmenu_blog_v3 → 2qmenu_v1）だけ。画面は 2.0.0 で練習・全体計画・設定のタブに作り直した（計算は変えていない）。
 */
(function(){
const DAYS_MON=['月','火','水','木','金','土','日'],DAYS_SUN=['日','月','火','水','木','金','土'];let DAYS=DAYS_SUN;
const DEF={raceDate:'2027-03-14',peak:100,auto:true,km:100,pct:100,q1:'mlong',q2:'tcruise',cp:308,mPct:85,vRace:58,vGoal:61,tp3:85,tp2:70,tp1:50,mCap:20,tCap:10,sunStart:true,q1Day:0,q2Day:3,restDay:1,weeks:{}};
const KEY='2qmenu_v1';
let S=JSON.parse(JSON.stringify(DEF));
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v){const old=!('sunStart' in v);S=Object.assign(S,v);if(old){if('q1Day' in v){S.q1Day=(v.q1Day+1)%7;S.q2Day=(v.q2Day+1)%7;S.restDay=(v.restDay+1)%7}S.weeks={}}}}catch(e){}
DAYS=S.sunStart?DAYS_SUN:DAYS_MON;
if(!S.weeks)S.weeks={};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=id=>document.getElementById('akm-'+id);
const r1=x=>Math.round(x*10)/10;
const f1=x=>(Math.round(x*10)/10).toFixed(1).replace(/\.0$/,'');
const DAY=864e5;
const vo2=v=>-4.60+0.182258*v+0.000104*v*v;
const vFor=o=>{const a=0.000104,b=0.182258,c=-4.60-o;return(-b+Math.sqrt(b*b-4*a*c))/(2*a)};
const pct=t=>0.8+0.1894393*Math.exp(-0.012778*t)+0.2989558*Math.exp(-0.1932605*t);
const vdotOf=(d,sec)=>{const t=sec/60;return vo2(d/t)/pct(t)};
const timeFor=(d,V)=>{let lo=60,hi=40000;for(let k=0;k<80;k++){const m=(lo+hi)/2;if(vdotOf(d,m)>V)lo=m;else hi=m}return(lo+hi)/2};
const paceTxt=secPerKm=>{let m=Math.floor(secPerKm/60),s=Math.round(secPerKm-m*60);if(s===60){m++;s=0}return m+':'+String(s).padStart(2,'0')};
/* ダニエルズ：初期6週は「直近レースのVDOT」と「予想VDOT−2」の低いほう。中期6週は+1、最終期6週はさらに+1 */
const baseV=()=>Math.round(Math.min(S.vRace,S.vGoal-2)*10)/10;
const tvFor=n=>{const b=baseV();if(!S.auto||n==null)return{v:b,lb:'初期'};if(n<=0)return{v:b,lb:'レース後'};if(n>=13)return{v:b,lb:'初期'};if(n>=7)return{v:Math.round((b+1)*10)/10,lb:'中期'};return{v:Math.round((b+2)*10)/10,lb:'最終期'}};
let TV={v:58,lb:'初期'};
const paceAt=fr=>paceTxt(1000/vFor(TV.v*fr)*60);
const mPace=()=>paceTxt(timeFor(42195,TV.v)/42.195);
const pz=v=>{const at=fr=>paceTxt(1000/vFor(v*fr)*60);return{e:at(.74)+'〜'+at(.59),m:paceTxt(timeFor(42195,v)/42.195),t:at(.88)}};
const parseT=s=>{s=String(s||'').trim().replace(/[：.．]/g,':');if(!s)return null;if(/^\d{3,6}$/.test(s)){const d=s.padStart(6,'0');s=d.slice(0,2)+':'+d.slice(2,4)+':'+d.slice(4)}const p=s.split(':').map(Number);if(p.some(isNaN))return null;return p.reduce((a,b)=>a*60+b,0)};
/* 1.3.2 数字だけの入力（25154 → 2:51:54）を見やすい形で返す */
const showT=sec=>{sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const Z=()=>(!S.cp?{eW:'',mW:'',tW:'',eP:paceAt(.74)+'〜'+paceAt(.59),mP:mPace(),tP:paceAt(.88)}:{eW:Math.round(S.cp*.68)+'〜'+Math.round(S.cp*.76),eP:paceAt(.74)+'〜'+paceAt(.59),mW:Math.round(S.cp*S.mPct/100),mP:mPace(),tW:Math.round(S.cp*.94)+'〜'+Math.round(S.cp*.97),tP:paceAt(.88)});
const WS=()=>S.sunStart?0:1;
const idxOf=d=>(d.getDay()-WS()+7)%7;
const mondayOf=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-idxOf(x));return x};
/* レースが週の初日に来るときは、前の週の続き（8日目）として扱う */
const raceAnchor=r=>mondayOf(new Date(r.getTime()-DAY));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const md=d=>(d.getMonth()+1)+'/'+d.getDate();
const parseISO=s=>{const p=String(s||'').split('-').map(Number);return p.length===3&&p[0]?new Date(p[0],p[1]-1,p[2]):null};
let weekOffset=0;
const todayIdx=()=>idxOf(new Date());
let viewDay=todayIdx();
let openEditor=null;
const curMonday=()=>{const m=mondayOf(new Date());m.setDate(m.getDate()+weekOffset*7);return m};
const wkey=()=>iso(curMonday());
const W8=()=>{if(!S.weeks[wkey()])S.weeks[wkey()]={edits:{}};if(!S.weeks[wkey()].edits)S.weeks[wkey()].edits={};return S.weeks[wkey()]};
const wo=()=>S.weeks[wkey()]||{edits:{}};

/* ---------- phases (own scheme; uses Daniels' % caps for distances) ---------- */
function weeksToRace(){const r=parseISO(S.raceDate);if(!r)return null;return Math.round((raceAnchor(r)-curMonday())/(7*DAY))+1}
const raceIdx=()=>{const r=parseISO(S.raceDate);if(!r)return null;return Math.round((r-curMonday())/DAY)};
function plan(n){
  if(n===null)return null;
  if(n>18)return {phase:'準備期',pct:.8,q1:'elong',q2:'tcruise',note:'まだ18週より前。土台作りの時期'};
  if(n>=15)return {phase:'基礎期',pct:.85,q1:n%2?'elong':'mlong',q2:'tcruise',note:'Eのロング（水だけ）とMのロングを交互に'};
  if(n>=11)return {phase:'強化期',pct:.9,q1:n%2?'msplit':'mlong',q2:n%2?'tshort':'tcruise',note:'Mの入ったロング走を中心に'};
  if(n>=4)return {phase:'ピーク期',pct:n===8?.9:1,q1:n===6?'mlong':(n%2?'msplit':'mlong'),q2:n<=5?'tmix':'tcruise',note:n===6?'Mがいちばん長くなる週。本番と同じ補給で':n===8?'少し距離を落として回復する週':'ベースの週間距離をキープ'};
  if(n===3)return {phase:'テーパー',pct:S.tp3/100,q1:'mlong',q2:'tmix',note:'ここから距離を落としていく'};
  if(n===2)return {phase:'テーパー',pct:S.tp2/100,q1:'mlong',q2:'tmset',note:'量は減らして、強さは残す'};
  if(n===1)return {phase:'レース週',pct:S.tp1/100,race:true,note:'疲れを抜く週。カーボローディングもこの週'};
  return {phase:'レース後',pct:.4,recover:true,note:'回復の期間。Qは入れず、Eだけ'};
}

/* ---------- menus ---------- */
function q1Options(W){
  const m1=r1(W*S.mCap/100),half=r1(m1/2),longMax=r1(W*.30),longMid=r1(W*.27),tq=r1(Math.min(W*S.tCap/100,8));
  return [
    {id:'mlong',name:'Mのロング（つなぎ）',type:'M',parts:[['E',3.2],['M',m1],['E',3.2]],memo:'本番と同じ補給で。Mは週間距離の'+S.mCap+'%まで'},
    {id:'msplit',name:'Mのロング（2分割）',type:'M',parts:[['E',3.2],['M',half],['E',1.6],['M',r1(m1-half)],['E',3.2]],memo:'途中のE 1.6kmでつなぐ。合計のMは上限と同じ'},
    {id:'elong',name:'Eのロング（水だけ）',type:'E',parts:[['E',Math.min(longMid,32)]],memo:'週間距離の25〜30%か150分の短いほう。土台作りの時期に'},
    {id:'tlong',name:'T＋Eのロング',type:'T',parts:[['E',3.2],['T',r1(tq*.6)],['E',Math.max(6,r1(longMax-6.4-tq))],['T',r1(tq*.4)],['E',1.6]],memo:'Tの合計は週間距離の'+S.tCap+'%まで'}
  ];
}
function q2Options(W){
  const tMax=Math.min(W*S.tCap/100,12),n32=Math.max(1,Math.floor(tMax/3.2)),n16=Math.max(2,Math.floor(tMax/1.6));
  return [
    {id:'tcruise',name:'Tのクルーズ（3.2km）',type:'T',parts:[['E',3.2],['T',r1(n32*3.2)],['E',3.2]],txt:'E 3.2km＋（T 3.2km・休2分）×'+n32+'＋E 3.2km',memo:'Tは1回あたり週間距離の'+S.tCap+'%まで'},
    {id:'tshort',name:'Tのクルーズ（1.6km）',type:'T',parts:[['E',3.2],['T',r1(n16*1.6)],['E',3.2]],txt:'E 3.2km＋（T 1.6km・休1分）×'+n16+'＋E 3.2km',memo:'1本を短くして本数を増やす'},
    {id:'tmset',name:'T＋Mのセット×2（間にE）',type:'T',parts:[['E',6.4],['T',1.6],['M',3.2],['E',1.6],['T',1.6],['M',3.2],['E',3.2]],memo:'TのあとにそのままMへ。疲れた状態でMを保つ練習'},
    {id:'tmix',name:'T＋Mの組み合わせ',type:'T',parts:[['E',4.8],['T',1.6],['M',3.2],['T',1.6],['M',3.2],['E',3.2]],memo:'レース前の仕上げに。TとMの切り替えを練習する'},
    {id:'eq2',name:'Eに変える（脚に張りがある日）',type:'E',parts:[['E',r1(W*.12)]],memo:'着地で痛みが出たら、その日のQはEに変える'}
  ];
}
const total=p=>r1(p.reduce((a,x)=>a+x[1],0));
/* 区間の文字列（例 E6.4-T1.6-M3.2）を読む */
const parseSeg=str=>{let t=String(str||'').replace(/[Ａ-Ｚａ-ｚ０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).toUpperCase();const parts=[];t.replace(/([EMT])\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(?:KM)?/g,(m,a,b)=>{parts.push([a,parseFloat(b)]);return''});const rest=t.replace(/([EMT])\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(?:KM)?/g,'').replace(/[\s\-－ー―＋+・,、→>]/g,'');return parts.length?(rest?null:parts):null};
const partsTxt=o=>o.txt||o.parts.map(p=>p[0]+' '+f1(p[1])+'km').join('＋');
const dayObj=(i,o)=>Object.assign({i,d:DAYS[i]},o);

/* ---------- week ---------- */
function weekSetup(){
  const n=S.auto?weeksToRace():null;const p=S.auto?plan(n):null;const o=wo();
  const autoPct=p?Math.round(p.pct*100):null;
  const pct=o.pct!=null?o.pct:(autoPct!=null?autoPct:S.pct);
  const km=o.km!=null&&o.pct==null?o.km:Math.round(S.peak*pct/100);
  const q1=o.q1||(p&&p.q1)||S.q1, q2=o.q2||(p&&p.q2)||S.q2;
  return {n,p,km,pct,autoPct,q1,q2,o};
}
function buildWeek(){
  const {n,p,km,q1:q1id,q2:q2id,o}=weekSetup();
  let days;
  if(p&&p.race){days=raceWeek(km)}
  else if(p&&p.recover){days=DAYS.map((d,i)=>dayObj(i,{kind:'E'}));const n0=days.length-1;days[S.restDay]=dayObj(S.restDay,{kind:'R',title:'休養',txt:'完全休養',km:0,zones:[]});fillE(days,km,'回復のE。ゆっくりでいい');const ri=raceIdx();if(ri!==null){if(ri>=0){if(ri<7){days[ri]=dayObj(ri,{kind:'RACE',title:'レース本番',txt:'42.195km',km:42.195,countKm:false,zones:['M'],memo:'お疲れさまでした'});if(ri+1<7)days[ri+1]=dayObj(ri+1,{kind:'R',title:'回復',txt:'休養',km:0,zones:[]})}}}}
  else{
    const q1=q1Options(km).find(x=>x.id===q1id)||q1Options(km)[0];
    const q2=q2Options(km).find(x=>x.id===q2id)||q2Options(km)[0];
    days=DAYS.map((d,i)=>dayObj(i,{kind:'E'}));
    days[S.q1Day]=dayObj(S.q1Day,{kind:'Q1',title:'Q1：'+q1.name,txt:partsTxt(q1),km:total(q1.parts),zones:[...new Set(q1.parts.map(x=>x[0]))],memo:q1.memo,parts:q1.parts});
    if(S.q2Day!==S.q1Day)days[S.q2Day]=dayObj(S.q2Day,{kind:'Q2',title:'Q2：'+q2.name,txt:partsTxt(q2),km:total(q2.parts),zones:[...new Set(q2.parts.map(x=>x[0]))],memo:q2.memo,parts:q2.parts});
    if(S.restDay!==S.q1Day&&S.restDay!==S.q2Day)days[S.restDay]=dayObj(S.restDay,{kind:'R',title:'休養',txt:'完全休養',km:0,zones:[],memo:'休養も練習の一部（ダニエルズ）'});
    fillE(days,km);
  }
  Object.keys(o.edits||{}).forEach(k=>{const e=o.edits[k];if(e&&days[k])days[k]=Object.assign({},days[k],e,{edited:true})});
  return days;
}
function fillE(days,km,memo){
  const fixed=days.filter(x=>x.kind!=='E');const eDays=days.filter(x=>x.kind==='E');
  const rest=Math.max(0,km-fixed.reduce((a,x)=>a+(x.countKm===false?0:x.km),0));const per=eDays.length?rest/eDays.length:0;
  eDays.forEach(x=>{const st=!memo&&x.i===((S.q2Day+2)%7);
    days[x.i]=Object.assign(x,{title:'E'+(st?'＋流し':''),txt:'E '+f1(per)+'km'+(st?'＋流し':''),km:r1(per),zones:['E'],memo:memo||(per>=16?'長い日は朝夕に分けてもいい':'Eの範囲の下のほうで十分')})});
}
function raceWeek(km){
  const ri=raceIdx();
  const days=DAYS.map((d,i)=>dayObj(i,{kind:'E'}));
  if(ri<7)days[ri]=dayObj(ri,{kind:'RACE',title:'レース本番',txt:'42.195km',km:42.195,countKm:false,zones:['M'],memo:'当日のペースは、直前のレース結果で決めたM'});
  for(let i=ri+1;i<7;i++)days[i]=dayObj(i,{kind:'R',title:'回復',txt:'休養',km:0,zones:[]});
  const qi=ri-4;let used=0;
  if(qi>=0){const parts=[['E',3.2],['T',4.8],['E',3.2]];days[qi]=dayObj(qi,{kind:'Q2',title:'Q2：仕上げのT',txt:'E 3.2km＋（T 1.6km・休2分）×3＋E 3.2km',km:total(parts),zones:['T'],memo:'刺激だけ入れる。追い込まない',parts});used=total(parts)}
  if(ri-1>=0)days[ri-1]=dayObj(ri-1,{kind:'E',title:'E（軽く）',txt:'E 20〜30分',km:r1(Math.min(5,km*.08)),zones:['E'],memo:'前日は軽く動かすだけ',fixedE:true});
  const free=days.filter(x=>x.kind==='E'&&!x.fixedE&&x.i<ri);
  const rest=Math.max(0,km-used-(ri-1>=0?days[ri-1].km:0));const per=free.length?rest/free.length:0;
  free.forEach(x=>{days[x.i]=Object.assign(x,{title:'E',txt:'E '+f1(per)+'km',km:r1(per),zones:['E'],memo:x.i>=ri-2?'カーボローディングの時期。糖質を多めに':'疲れを抜く。Eの範囲の下のほうで'})});
  return days;
}

/* =====================================================================
 * 2.0.0 画面（練習・全体計画・設定のタブ、今週のメニューを変える）
 * ここから下は表示と操作だけ。メニューや距離の計算は上の関数（plan・buildWeek など）をそのまま使う
 * ===================================================================== */
const PH={'準備期':'準備','基礎期':'基礎','強化期':'強化','ピーク期':'ピーク','テーパー':'テーパー','レース週':'本番','レース後':'回復'};
const LOSS=['準備期','基礎期','強化期'];
const fmtT=t=>{t=Math.round(t);return Math.floor(t/3600)+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nm=t=>String(t||'').replace(/^Q[12]：/,'');
const dname=x=>x.kind==='R'?'休養':x.kind==='RACE'?'レース本番':(x.title==='E'?'Eランニング':nm(x.title));
const wdOf=d=>'日月火水木金土'[d.getDay()];
const mdw=d=>md(d)+'（'+wdOf(d)+'）';
const today0=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
/* ゾーンのパワーとペース。E・M・T 以外（I・R など）が来ても同じ形で出す */
const ZC={E:'',M:'m',T:'t',I:'t',R:'t'};
function zinfo(z){const q=Z();
  if(z==='E')return{w:q.eW,p:q.eP};if(z==='M')return{w:q.mW,p:q.mP};if(z==='T')return{w:q.tW,p:q.tP};
  return{w:'',p:'—'}}
const dash=s=>String(s).replace(/〜/g,'–');
function dayZones(x){if(x.kind==='RACE'||x.countKm===false||!(+x.km))return{};
  let ps=null;if(x.edited&&x.eparts)ps=x.eparts;else if(!x.edited&&x.parts)ps=x.parts;else{ps=parseSeg(x.txt);if(!ps)ps=[[(x.zones&&x.zones[0])||'E',+x.km]]}
  const o={};ps.forEach(q=>{o[q[0]]=(o[q[0]]||0)+q[1]});return o}
const segsOf=x=>{if(x.edited&&x.eparts)return x.eparts;if(!x.edited&&x.parts)return x.parts;const ps=parseSeg(x.txt);if(ps)return ps;return (x.zones&&x.zones.length)?[[x.zones[0],+x.km]]:[]};
function weekData(){const {n,p,km,pct,autoPct}=weekSetup();const days=buildWeek();const z={E:0,M:0,T:0};let mMax=0,tMax=0;
  days.forEach(x=>{const d=dayZones(x);['E','M','T'].forEach(k=>{z[k]+=d[k]||0});mMax=Math.max(mMax,d.M||0);tMax=Math.max(tMax,d.T||0)});
  return {n,p,km,pct,autoPct,days,z,mMax,tMax}}
/* 今週からレース週までの全部の週 */
let WKS=null;
function allWeeks(){const keep=weekOffset;weekOffset=0;const n0=S.auto?weeksToRace():null;const ws=[];
  if(S.auto&&n0!=null&&n0>=1){for(let o=0;o<n0;o++){weekOffset=o;const w=weekData();w.o=o;w.mon=curMonday();ws.push(w)}}
  weekOffset=keep;return ws}
// 減量の目安（ダニエルズの本の数字ではない）：準備期〜強化期で減らし、ピーク期からはキープ。1週間の上限の目安は体重の0.5%
function weightPlan(ws){const wn=+S.wNow,wg=+S.wGoal;if(!(wn>0)||!(wg>0)||!ws.length)return null;
  const need=r1(wn-wg),loss=ws.map(w=>!!(w.p&&LOSS.includes(w.p.phase))),L=loss.filter(Boolean).length;
  const rate=need>0&&L?need/L:0,cap=wn*0.005;let cur=wn;const t=ws.map((w,i)=>{const v=Math.round(cur*10)/10;if(loss[i]&&rate>0)cur=Math.max(wg,cur-rate);return v});
  let last=-1;loss.forEach((v,i)=>{if(v)last=i});return {now:wn,goal:wg,need,L,rate,cap,loss,t,last}}
function effortOf(n,p){if(!p)return null;if(p.race)return 'レース週';if(p.recover)return '回復の時期';if(n===8)return '抑える週（回復）';if(n<=3)return '量を減らす週';if(p.phase==='強化期'||p.phase==='ピーク期')return '頑張る時期';return 'ふつうに積む'}
/* 時期の何週目か（レースまでの週数 n から。準備期は始まりが決まっていないので出さない） */
const phaseWeek=n=>n>=15&&n<=18?[19-n,4]:n>=11&&n<=14?[15-n,4]:n>=4&&n<=10?[11-n,7]:n===3||n===2?[4-n,2]:null;
const phaseSpan=(ws,i)=>{const ph=ws[i].p.phase;let a=i,b=i;while(a>0&&ws[a-1].p.phase===ph)a--;while(b<ws.length-1&&ws[b+1].p.phase===ph)b++;return [a,b]};
function milestones(ws,from){const ms=[];ws.forEach((w,i)=>{if(i<=from)return;if(w.p.phase==='ピーク期'&&ws[i-1]&&ws[i-1].p.phase!=='ピーク期')ms.push([i,'ピーク期に入る']);if(w.n===6)ms.push([i,'Mがいちばん長い週（M '+f1(w.mMax)+'km）']);if(w.n===3)ms.push([i,'テーパーに入る']);if(w.n===1)ms.push([i,'レース週'])});return ms}

/* ---------- 表（ゾーン・距離・パワー・ペース） ---------- */
function zoneTable(rows,withKm){const cp=!!S.cp;
  let h='<table class="v-tbl"><thead><tr><th></th>'+(withKm?'<th>距離（km）</th>':'')+(cp?'<th>パワー（W）</th>':'')+'<th>ペース（/km）</th></tr></thead><tbody>';
  rows.forEach(r=>{const z=zinfo(r[0]);h+='<tr><td><span class="v-z '+(ZC[r[0]]||'')+'">'+esc(r[0])+'</span></td>'+(withKm?'<td class="num">'+f1(r[1])+'</td>':'')+(cp?'<td class="num v-w">'+(z.w?dash(z.w):'—')+'</td>':'')+'<td class="num v-p">'+dash(z.p)+'</td></tr>'});
  return h+'</tbody></table>'}

/* ---------- 練習タブ ---------- */
let qOpen={};
function renderPractice(ws){
  const {n,p,km,pct,autoPct}=weekSetup();TV=tvFor(n);const days=buildWeek();
  {const rr=p&&(p.race||p.recover);const bw=weekData();const bb=document.getElementById('akm-vBal');const bh_=rr?'':'<h3 class="v-h3">今週の練習バランス</h3>'+balRows(km,bw,rr,false)+BAL_LEG;if(bb)bb.innerHTML=bh_;const bb2=document.getElementById('akm-vBal2');if(bb2)bb2.innerHTML=bh_}const mon=curMonday();const sun=new Date(mon.getTime()+6*DAY);const t0=today0();
  // レースと今の時期
  const r=parseISO(S.raceDate);const dl=r?Math.round((r-t0)/DAY):null;
  const w0=ws.length?ws[0]:null;let meta='';
  if(S.auto&&w0&&w0.p){const e=effortOf(w0.n,w0.p);const pw=phaseWeek(w0.n);meta=w0.p.race?esc(String(w0.p.note).split('。')[0]):'<b>'+w0.p.phase+'</b>'+(pw?' '+pw[0]+'週目':'')+(e&&e!==w0.p.phase?' ・ '+e:'')}
  else if(!S.auto)meta='自動で組まない設定';
  const tv0=tvFor(w0?w0.n:null);
  const raceName=S.raceName?esc(S.raceName):'レース';
  $('vRace').innerHTML='<div class="v-rn">'+raceName+(r?' ・ '+mdw(r):'')+'</div>'
    +'<div class="v-rrow"><div class="v-days num">'+(dl===null?'レース日を設定':dl>0?'あと'+dl+'<small>日</small>':dl===0?'今日がレース':'レースは終わりました')+'</div><div class="v-wk">'+(w0?(w0.n>1?w0.n+'週前':'レース週'):'')+'</div></div>'
    +'<div class="v-meta"><span>'+meta+'</span><span>練習VDOT <b class="num">'+tv0.v+'</b></span></div>';
  // 今日（見ている日）のカード
  const t=days[viewDay];const dd=new Date(mon.getTime()+viewDay*DAY);const rel=Math.round((dd-t0)/DAY);const isToday=rel===0;
  const lab=isToday?'今日の練習':'練習';const relTxt=rel===1?'・明日':rel===-1?'・昨日':'';
  const simple=t.kind==='R'||t.kind==='RACE'||t.txt==='E '+f1(t.km)+'km';
  const zs=(()=>{const sg=t.kind==='RACE'?[]:segsOf(t);const u=[...new Set(sg.map(q=>q[0]))];return u.length?u:(t.zones||[])})();const cp=!!S.cp;
  let zh='';if(zs.length){zh='<div class="v-tz'+(cp?'':' nocp')+'"><span></span>'+(cp?'<span class="v-lbl">目安パワー</span>':'')+'<span class="v-lbl">目安ペース</span>';
    zs.forEach(z=>{const i=zinfo(z);zh+='<span class="v-z '+(ZC[z]||'')+'">'+z+'</span>'+(cp?'<span class="v-bw num">'+(i.w?dash(i.w)+'<small>W</small>':'—')+'</span>':'')+'<span class="v-bp num">'+dash(i.p)+'<small>/km</small></span>'});zh+='</div>'}
  let nx='';{let nd=null,nDate=new Date(dd.getTime()+DAY);if(viewDay<6)nd=days[viewDay+1];else{weekOffset++;nd=buildWeek()[0];weekOffset--}
    if(nd){const nr=rel+1;nx='<button type="button" class="v-next" id="akm-nextDay2"><span>'+(isToday?'明日':'翌日')+' '+mdw(nDate)+'：'+((nd.kind==='Q1'||nd.kind==='Q2')?'<b class="v-q">'+nd.kind+'</b> ':'')+esc(dname(nd))+(+nd.km&&nd.kind!=='RACE'?' <span class="num">'+f1(nd.km)+'</span>km':'')+'</span><span aria-hidden="true">›</span></button>'}}
  $('vToday').className='v-today'+(isToday?' is-today':'');
  $('vToday').innerHTML='<div class="v-th"><span class="v-tl">'+lab+'</span><span class="v-td">'+mdw(dd)+relTxt+(t.edited?' <span class="v-ed">変更あり</span>':'')+'</span><button class="v-ib" type="button" id="akm-prevDay" aria-label="前の日">‹</button><button class="v-ib" type="button" id="akm-nextDay" aria-label="次の日">›</button></div>'
    +'<div class="v-tm"><span class="v-tt'+(dname(t).length>9?' long':'')+'">'+((t.kind==='Q1'||t.kind==='Q2')?'<b class="v-q">'+t.kind+'</b>':'')+esc(dname(t))+'</span><span class="v-tk num">'+(t.kind==='RACE'?'42.195':(t.km?f1(t.km):'0'))+'<small>km</small></span></div>'
    +(simple?'':'<p class="v-detail">'+esc(t.txt)+'</p>')+zh
    +(t.memo?'<p class="v-memo">'+esc(t.memo)+'</p>':'')
    +(t.kind==='RACE'?'':'<button type="button" class="v-next v-tedit" id="akm-editDay"><span>'+IC.pen+'この日を変える</span><span aria-hidden="true">›</span></button>')+nx;
  const go=d=>{viewDay+=d;if(viewDay<0){weekOffset--;viewDay=6}if(viewDay>6){weekOffset++;viewDay=0}render()};
  {const ebt=document.getElementById('akm-editDay');if(ebt)ebt.onclick=()=>openDay(viewDay)}
  $('prevDay').onclick=()=>go(-1);$('nextDay').onclick=()=>go(1);const n2=document.getElementById('akm-nextDay2');if(n2)n2.onclick=()=>go(1);
  const back=$('vBack');back.hidden=isToday;if(!isToday){const td=t0;back.textContent='今日に戻る（'+md(td)+' '+wdOf(td)+'）';back.onclick=()=>{weekOffset=0;viewDay=todayIdx();render()}}
  // 週のカレンダー
  $('vWeekLabel').innerHTML='<b class="num">'+md(mon)+' 〜 '+md(sun)+'</b><small>'+(S.auto&&n!==null?(n>1?'レース'+n+'週前':n===1?'レース週':'レース後')+(p&&n>1?' ・ '+p.phase:''):'')+(weekOffset===0?'（今週）':'')+'</small>';
  {const sm=r1(days.reduce((a,x)=>a+(x.countKm===false||x.kind==='RACE'?0:(+x.km||0)),0));const df=r1(sm-km);const st=df>=1?'up':df<=-1?'dn':'ok';
   $('vWeekSum').className='v-wsum2 '+st;
   $('vWeekSum').innerHTML='<div class="v-wr"><span>週間距離<small>（予定の合計 / 目標）</small></span><b class="num">'+f1(sm)+'<em> / '+km+'</em><small> km</small></b></div>'
    +'<div class="v-wb"><i style="width:'+Math.min(100,km?sm/Math.max(sm,km)*100:0)+'%"></i><u style="left:'+(km?Math.min(100,km/Math.max(sm,km)*100):100)+'%"></u></div>'
    +'<div class="v-wf"><span>ピーク週の'+pct+'%</span><b>'+(st==='up'?'目標より +'+f1(df)+'km':st==='dn'?'目標より −'+f1(-df)+'km':'目標どおり')+'</b></div>'}
  $('vStrip').innerHTML=days.map((x,i)=>{const d=new Date(mon.getTime()+i*DAY);const rl=Math.round((d-t0)/DAY);const lb=x.kind==='R'?'休':x.kind==='RACE'?'本番':x.kind;
    return '<button type="button" class="v-d'+(x.kind==='Q1'||x.kind==='Q2'||x.kind==='RACE'?' q':'')+(rl===0?' now':'')+(i===viewDay&&rl!==0?' sel':'')+(rl<0?' past':'')+'" data-di="'+i+'"><span class="v-dw">'+x.d+'</span><span class="v-dd num">'+md(d)+'</span><span class="v-ty">'+lb+'</span><span class="v-dk num">'+(x.kind==='RACE'?'':(+x.km?f1(x.km):'–'))+'</span></button>'}).join('');
  $('vStrip').querySelectorAll('[data-di]').forEach(b=>b.onclick=()=>{viewDay=+b.dataset.di;render()});
  // ポイント練習
  const qs=days.filter(x=>x.kind==='Q1'||x.kind==='Q2');const wk=wkey();
  if(!qs.length){$('vQs').innerHTML='<p class="v-note">'+(p&&p.recover?'回復の時期なので、ポイント練習はありません。':'この週はポイント練習がありません。')+'</p>'}
  else{
    /* 最初は次に来るほう（なければ先頭）だけ開く。押して開け閉めしたものはそれを覚える */
    if(!qOpen[wk])qOpen[wk]={};const up=qs.find(x=>Math.round((new Date(mon.getTime()+x.i*DAY)-t0)/DAY)>=0)||qs[0];const isOpen=i=>(i in qOpen[wk])?qOpen[wk][i]:i===up.i;
    /* 2.3.0 開いたカードに「ほかの案」。押すとその週のQ1・Q2をその案に替える（今週のメニューを変えると同じ動き） */
    const st=weekSetup();const noAlt=p&&(p.race||p.recover);
    const altHTML=x=>{if(noAlt)return '';const slot=x.kind==='Q1'?'q1':'q2';const cur=slot==='q1'?st.q1:st.q2;const rec=st.p?st.p[slot]:(slot==='q1'?S.q1:S.q2);
      const opts=slot==='q1'?q1Options(km):q2Options(km);if(opts.length<2)return '';const k=wk+slot;const op=!!altOpen[k];const isRec=cur===rec;
      return '<div class="v-alt'+(op?' open':'')+'"><button type="button" class="v-alth" data-altt="'+k+'" aria-expanded="'+op+'"><span>メニューを替える'+(isRec?'':'<span class="v-altchg">おすすめから変更中</span>')+'</span><span class="v-cv" aria-hidden="true"></span></button>'
        +(op?'<p class="v-note v-altnote">押すと、この週の'+x.kind+'がその案に替わります。「おすすめ」は、この時期の基本のメニューです。</p><div class="v-altl">'+opts.map(o=>{const on=o.id===cur;return '<button type="button" class="v-altb'+(on?' on':'')+'" data-alt="'+slot+'" data-id="'+o.id+'" data-day="'+x.i+'" aria-pressed="'+on+'"><span class="v-altr" aria-hidden="true"></span><span class="v-altn">'+esc(o.name)+(o.id===rec?'<span class="v-altrec">おすすめ</span>':'')+'</span><span class="v-altk num">'+f1(total(o.parts))+'<small>km</small></span></button>'}).join('')+'</div>'+(isRec?'':'<button type="button" class="v-lnk v-altback" data-alt="'+slot+'" data-id="'+rec+'" data-day="'+x.i+'">おすすめに戻す</button>'):'')+'</div>'};
    $('vQs').innerHTML=qs.map(x=>{const d=new Date(mon.getTime()+x.i*DAY);const rl=Math.round((d-t0)/DAY);const op=isOpen(x.i);
      const segs=segsOf(x);const showTxt=x.txt&&segs.length>1;
      return '<div class="v-qp'+(op?' open':'')+'"><button type="button" class="v-qh" data-q="'+x.i+'" aria-expanded="'+op+'"><span class="v-q">'+x.kind+'</span><span>'+mdw(d)+(rl===0?'・今日':rl===1?'・明日':'')+'</span><span class="v-cv" aria-hidden="true"></span></button>'
        +'<div class="v-qm"><span class="v-qt">'+esc(nm(x.title))+(x.edited?' <span class="v-ed">変更あり</span>':'')+'</span><span class="v-qk num">'+f1(x.km)+'<small>km</small></span></div>'
        +(op?((showTxt?'<p class="v-bd">'+esc(x.txt)+'</p>':'')+(segs.length?zoneTable(segs,true):'')+altHTML(x)+'<button type="button" class="v-next v-tedit" data-qe="'+x.i+'"><span>'+IC.pen+'この練習を変える</span><span aria-hidden="true">›</span></button>'):'')+'</div>'}).join('');
    $('vQs').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=+b.dataset.q;qOpen[wk][k]=!isOpen(k);render()});
    $('vQs').querySelectorAll('[data-qe]').forEach(b=>b.onclick=()=>openDay(+b.dataset.qe));
    $('vQs').querySelectorAll('[data-altt]').forEach(b=>b.onclick=()=>{altOpen[b.dataset.altt]=!altOpen[b.dataset.altt];render()});
    $('vQs').querySelectorAll('[data-alt]').forEach(b=>b.onclick=()=>{const slot=b.dataset.alt,id=b.dataset.id,di=+b.dataset.day;const w8=W8();if(id===(slot==='q1'?st.q1:st.q2))return;
      const go=()=>{if(slot==='q1'){w8.q1=id;delete w8.edits[S.q1Day];if(!S.auto)S.q1=id}else{w8.q2=id;delete w8.edits[S.q2Day];if(!S.auto)S.q2=id}save();render()};
      if(w8.edits&&w8.edits[di])askConfirm('この日は書き換えてあります。ほかの案に替えると、書き換えた中身は消えます。',go,'替える');else go()});
  }
}

/* ---------- 全体計画タブ ---------- */
function renderPlanTab(ws){
  const box=$('vPlan');const r=parseISO(S.raceDate);const t0=today0();
  if(!S.auto||!ws.length){box.innerHTML='<div class="v-pt"><h2 class="v-title">レースまでの全体</h2><p class="v-note">'+(!S.auto?'「レース日から自動で組む」がオフのときは、全体の計画は出ません。設定で切り替えられます。':'レース日が過ぎているか、まだ入っていません。設定でレース日を入れてください。')+'</p></div>';return}
  const dl=r?Math.round((r-t0)/DAY):null;
  let h='<div class="v-pt"><div class="v-rn">'+(S.raceName?esc(S.raceName)+' ・ ':'')+(r?mdw(r):'')+(dl>0?' ・ あと'+dl+'日':'')+'</div><h2 class="v-title">レースまでの全体</h2></div>';
  // 時期のバー
  const segs=[];ws.forEach((w,i)=>{const lb=PH[w.p.phase]||w.p.phase;if(!segs.length||segs[segs.length-1].lb!==lb)segs.push({lb,a:i,b:i});else segs[segs.length-1].b=i});
  h+='<div class="v-phase" style="grid-template-columns:'+segs.map(s=>'minmax(46px,'+(s.b-s.a+1)+'fr)').join(' ')+'">'+segs.map(s=>'<div class="v-pb'+(s.a===0?' on':'')+'"><i></i><b>'+s.lb+'</b><span class="num">'+(s.a===0?'〜'+md(new Date(ws[s.b].mon.getTime()+6*DAY)):md(ws[s.a].mon)+'〜')+'</span></div>').join('')+'</div>';
  const ms=milestones(ws,0);if(ms.length)h+='<p class="v-nx">次の山場：<b>'+ms[0][0]+'週後（'+md(ws[ms[0][0]].mon)+'〜）'+ms[0][1]+'</b></p>';
  // 週間距離のグラフ
  const unit=S.chartUnit==='%'?'%':'km';const sel=Math.max(0,Math.min(ws.length-1,weekOffset));
  h+='<div class="v-sec"><div class="v-sech"><h2 class="v-h2">週間走行距離</h2><div class="v-seg" role="group" aria-label="単位"><button type="button" data-unit="km" aria-pressed="'+(unit==='km')+'">km</button><button type="button" data-unit="%" aria-pressed="'+(unit==='%')+'">%</button></div></div>'
    +'<div class="v-legend2"><span><i class="lg be"></i>E</span><span><i class="lg bm"></i>M</span><span><i class="lg bt"></i>T</span><span><i class="lg tgl"></i>目標</span><span class="v-of">ピーク週 '+S.peak+'km</span></div>'
    +'<div class="v-chart" id="akm-vChart"></div>';
  const sw=ws[sel];const se=new Date(sw.mon.getTime()+6*DAY);
  h+='<div class="v-cur"><div class="v-curt"><div><div class="v-lbl" style="color:var(--acc)">'+(sel===0?'今週':'選んだ週')+'・'+(sw.n>1?sw.n+'週前':'レース週')+'</div><div class="v-cvn num">'+sw.km+'<small>km</small></div><div class="v-of">'+md(sw.mon)+'〜'+md(se)+(sw.n>1?' ・ '+sw.p.phase:'')+'</div></div><div class="v-of">ピーク週の'+sw.pct+'%</div></div>'
    +'<button type="button" class="v-curgo" id="akm-goWeek"><span>この週の練習を見る</span><span aria-hidden="true">›</span></button></div>'
    +'<p class="v-note">棒を押すと、その週を選べます。</p></div>';
  // 目標タイム
  const tN=S.vRace?fmtT(timeFor(42195,S.vRace)):'—',tG=S.vGoal?fmtT(timeFor(42195,S.vGoal)):'—';
  h+='<div class="v-sec"><div class="v-sech"><h2 class="v-h2">目標タイム</h2><span class="v-r">VDOTからのフル換算</span></div><div class="v-goal"><div><div class="v-lbl">今の実力</div><div class="v-gv num">'+tN+'</div><div class="v-of">直近のレース・VDOT '+S.vRace+'</div></div><div><div class="v-lbl">本番の目標</div><div class="v-gv num">'+tG+'</div><div class="v-of">予想VDOT '+S.vGoal+'</div></div></div></div>';
  // 練習ペースの切り替わり
  const b=baseV();const vs=[['初期','〜13週前',b,n=>n>=13],['中期','12〜7週前',r1(b+1),n=>n>=7&&n<=12],['最終期','6週前〜',r1(b+2),n=>n<=6]];const cn=ws[0].n;const q=Z();
  h+='<div class="v-sec"><div class="v-sech"><h2 class="v-h2">練習ペースの切り替わり</h2><span class="v-r">/km</span></div><table class="v-tbl v-vt"><thead><tr><th>時期</th><th>VDOT</th><th>E</th><th>M</th><th>T</th></tr></thead><tbody>'
    +vs.map(v=>{const z=pz(v[2]);const on=v[3](cn);return '<tr'+(on?' class="on"':'')+'><td>'+v[0]+'<small>'+v[1]+'</small></td><td class="num">'+v[2]+'</td><td class="num v-p">'+dash(z.e)+'</td><td class="num v-p">'+z.m+'</td><td class="num v-p">'+z.t+'</td></tr>'}).join('')
    +(S.cp?'<tr><td>パワー<small>全期間・W</small></td><td></td><td class="num">'+dash(q.eW)+'</td><td class="num">'+q.mW+'</td><td class="num">'+dash(q.tW)+'</td></tr>':'')+'</tbody></table>'
    +'<p class="v-note">ダニエルズの決め方：初期は「直近のレースのVDOT」と「予想VDOT−2」の低いほう、中期は+1、最終期はさらに+1。'+(S.cp?'パワーは CP '+S.cp+'W から。':'')+'</p></div>';
  // 体重
  const WP=weightPlan(ws);
  if(WP){let w='';if(WP.need<=0)w='目標に届いています。体重キープ';else if(!WP.L)w='減量する時期は過ぎています。体重キープ';else{const end=new Date(ws[0].mon.getTime()+((WP.last+1)*7-1)*DAY);w='−'+WP.rate.toFixed(2)+'kg/週・'+md(end)+'まで'}
    h+='<div class="v-sec"><div class="v-sech"><h2 class="v-h2">体重の目安</h2></div><div class="v-wrow"><span class="v-wv num">'+WP.now.toFixed(1)+' → '+WP.goal.toFixed(1)+'<small> kg</small></span><span class="v-of num">'+w+'</span></div>'
      +(WP.rate>WP.cap+1e-9&&WP.need>0&&WP.L?'<p class="v-warn">1週間 '+WP.rate.toFixed(2)+'kg は速すぎます（目安は体重の0.5%＝'+WP.cap.toFixed(2)+'kg/週まで）</p>':'')
      +'<div class="v-wchart" id="akm-vWChart"></div><p class="v-note">準備期〜強化期で減らし、ピーク期からはキープ。ダニエルズの本の数字ではなく目安です。</p></div>'}
  box.innerHTML=h;
  drawChart(ws,unit,sel);if(WP)drawWeight(ws,WP);
  $('goWeek').onclick=()=>{weekOffset=sel;viewDay=sel===0?todayIdx():0;showTab('practice')};
  box.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{S.chartUnit=b.dataset.unit;save();render()});
}
function drawChart(ws,unit,sel){
  const el=$('vChart');const cw=el.clientWidth||358;const x0=30,top=22,h=150,y0=top+h;
  const per=(cw-x0-2)/ws.length,gap=Math.max(2,Math.min(8,per*.22)),bw=Math.min(per-gap,40),pad=(per-bw)/2;
  const val=w=>unit==='%'?w.pct:w.km;const maxV=unit==='%'?Math.max(100,...ws.map(w=>w.pct)):Math.max(S.peak,...ws.map(w=>Math.max(w.km,w.z.E+w.z.M+w.z.T)),1);const sc=h/maxV;
  let g='';const ticks=unit==='%'?[0,50,100]:[0,Math.round(S.peak/2),S.peak];
  ticks.forEach(v=>{const y=y0-v*sc;g+='<line x1="'+(x0-2)+'" x2="'+cw+'" y1="'+y+'" y2="'+y+'" class="gl"/><text x="'+(x0-6)+'" y="'+(y+4)+'" text-anchor="end" class="ax">'+v+'</text>'});
  g+='<text x="'+(x0-6)+'" y="10" text-anchor="end" class="ax">'+unit+'</text>';
  const k=unit==='%'?(w=>w.km?w.pct/w.km:0):(()=>1);
  ws.forEach((w,i)=>{const x=x0+i*per+pad;let y=y0;const f=k(w);
    g+='<g class="wk'+(i===sel?' sel':'')+(i===0?' cur':'')+'" data-wo="'+i+'"><rect class="hit" x="'+(x0+i*per)+'" y="0" width="'+per+'" height="'+(y0+40)+'"/>';
    if(i===sel)g+='<rect class="selbox" x="'+(x-2)+'" y="'+(top-16)+'" width="'+(bw+4)+'" height="'+(h+34)+'" rx="5"/>';
    [['E','be'],['M','bm'],['T','bt']].forEach(([z,c])=>{const v=w.z[z]*f;if(v>0){g+='<rect class="'+c+'" x="'+x+'" y="'+(y-v*sc)+'" width="'+bw+'" height="'+(v*sc)+'"/>';y-=v*sc}});
    const ty=y0-val(w)*sc;g+='<line class="tg" x1="'+(x-2)+'" x2="'+(x+bw+2)+'" y1="'+ty+'" y2="'+ty+'"/>';
    if(i===0||i===sel||val(w)!==val(ws[i-1]))g+='<text x="'+(x+bw/2)+'" y="'+(Math.min(ty,y)-5)+'" text-anchor="middle" class="pc'+(i===0?' now':'')+'">'+val(w)+'</text>';
    g+='<text x="'+(x+bw/2)+'" y="'+(y0+14)+'" text-anchor="middle" class="ax'+(i===0?' now':'')+'">'+w.n+'</text></g>'});
  let prev=null,ps=0;const segs=[];ws.forEach((w,i)=>{const lb=PH[w.p.phase]||w.p.phase;if(lb!==prev){if(prev!==null)segs.push([ps,i-1,prev]);prev=lb;ps=i}});segs.push([ps,ws.length-1,prev]);
  segs.forEach(([a,b,l])=>{const xa=x0+a*per+pad,xb=x0+b*per+pad+bw;g+='<line class="sg" x1="'+xa+'" x2="'+xb+'" y1="'+(y0+24)+'" y2="'+(y0+24)+'"/>'+((xb-xa)>22?'<text x="'+((xa+xb)/2)+'" y="'+(y0+39)+'" text-anchor="middle" class="sl">'+l+'</text>':'')});
  g+='<text x="'+(x0-6)+'" y="'+(y0+14)+'" text-anchor="end" class="ax">週前</text>';
  el.innerHTML='<svg viewBox="0 0 '+cw+' '+(y0+46)+'" width="100%" style="display:block" role="img" aria-label="レースまでの週ごとの距離">'+g+'</svg>';
  el.querySelectorAll('[data-wo]').forEach(n=>n.addEventListener('click',()=>{const o=+n.dataset.wo;weekOffset=o;viewDay=o===0?todayIdx():0;render()}));
}
function drawWeight(ws,WP){const el=$('vWChart');const cw=el.clientWidth||358,x0=30,h=50,top=18,y0=top+h;const per=(cw-x0-2)/ws.length;
  const lo=Math.min(...WP.t,WP.goal),hi=Math.max(...WP.t),rg=Math.max(hi-lo,0.5);const pts=WP.t.map((v,i)=>[x0+i*per+per/2,y0-(v-lo)/rg*h]);
  let g='<polyline class="wl" points="'+pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')+'"/>';
  pts.forEach((q,i)=>{if(i===0||(i===WP.last+1&&i<pts.length-1)||i===pts.length-1){g+='<circle class="wd" cx="'+q[0]+'" cy="'+q[1]+'" r="2.5"/><text x="'+q[0]+'" y="'+(q[1]-6)+'" text-anchor="middle" class="ax">'+WP.t[i].toFixed(1)+'</text>'}});
  ws.forEach((w,i)=>{if(i===0||i===ws.length-1||w.n%5===0)g+='<text x="'+(x0+i*per+per/2)+'" y="'+(y0+24)+'" text-anchor="middle" class="ax">'+w.n+'</text>'});
  g+='<text x="'+(x0-6)+'" y="12" text-anchor="end" class="ax">kg</text><line x1="'+x0+'" x2="'+cw+'" y1="'+(y0+10)+'" y2="'+(y0+10)+'" class="gl"/><text x="'+(x0-6)+'" y="'+(y0+24)+'" text-anchor="end" class="ax">週前</text>';
  el.innerHTML='<svg viewBox="0 0 '+cw+' '+(y0+30)+'" width="100%" style="display:block" role="img" aria-label="体重の目安">'+g+'</svg>'}

/* ---------- 2.1.0 アイコン・日ごとの書き換え（時間とペースから距離を出す） ---------- */
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const IC={trend:svg('<path d="M3 17l5-5 4 4 8-8"/><path d="M15 8h5v5"/>'),cal:svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  gauge:svg('<circle cx="12" cy="13" r="8"/><path d="M12 13l4-3M12 3v2"/>'),pen:svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  ok:svg('<path d="M5 12l4 4 10-10"/>'),up:svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),dn:svg('<path d="M12 5v14M6 13l6 6 6-6"/>'),no:svg('<path d="M7 12h10"/>')};
// ゾーンの目安ペース（秒/km）。E は幅の真ん中。上の計算（vFor・timeFor）をそのまま使う
const secAt=fr=>1000/vFor(TV.v*fr)*60;
const zSec=z=>z==='M'?timeFor(42195,TV.v)/42.195:z==='T'?secAt(.88):(secAt(.74)+secAt(.59))/2;
const minTxt=sec=>Math.round(sec/60)+'分';
// 区間：「E15分-T20分-E10分」「E3.2-T6.4-E3.2」。分は各ゾーンの目安ペースで km に直す
// 区間：「E15分-T20分-E10分」「E3.2-T6.4-E3.2」。くり返しは「T2x2」「T1×5」「T3.2 3セット」「(T1-E0.4)x5」。「休2分」「レスト90秒」はつなぎとして読み、距離には入れない
function parseSegT(str){let t=String(str||'').replace(/[Ａ-Ｚａ-ｚ０-９．（）＊]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).toUpperCase().replace(/[×*]/g,'X');let i=0;
  const sep=()=>{while(i<t.length&&/[\s\-－ー―＋+・,、→>\/]/.test(t[i]))i++};
  const rep=()=>{const m=/^\s*(?:X\s*(\d+)\s*(?:SET|セット|本|回)?|(\d+)\s*(?:SET|セット|本|回))/.exec(t.slice(i));if(!m)return 1;i+=m[0].length;return Math.max(1,parseInt(m[1]||m[2],10))};
  const seq=()=>{const out=[];for(;;){sep();if(i>=t.length||t[i]===')')return out;const s=t.slice(i);let m;
    if(t[i]==='('){i++;const g=seq();if(g===null||t[i]!==')')return null;i++;if(!g.length)return null;out.push({g,n:rep()});continue}
    if(m=/^([EMT])\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(分|MIN|KM)?/.exec(s)){i+=m[0].length;const v=parseFloat(m[2]);const mn=m[3]==='分'||m[3]==='MIN';out.push({z:m[1],min:mn?v:null,km:mn?r1(v*60/zSec(m[1])):v,n:rep()});continue}
    if(m=/^(?:休憩?|レスト|REST|つなぎ|ジョグ)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(分|秒|MIN|SEC|S|M)?/.exec(s)){i+=m[0].length;const v=parseFloat(m[1]);const sec=/^(秒|SEC|S)$/.test(m[2]||'');out.push({rest:sec?v+'秒':(m[2]==='M'?v+'m':f1(v)+'分')});continue}
    return null}};
  const items=seq();if(!items||i<t.length)return null;
  const flat=[];const walk=(a,k)=>{for(let r=0;r<k;r++)a.forEach(x=>{if(x.g)walk(x.g,x.n);else if(x.z)for(let j=0;j<x.n;j++)flat.push({z:x.z,min:x.min,km:x.km})})};walk(items,1);
  if(!flat.length)return null;flat.items=items;return flat}
const segItemTxt=a=>a.map(x=>x.rest?'休'+x.rest:x.g?'（'+segItemTxt(x.g)+'）×'+x.n:x.z+' '+(x.min!=null?f1(x.min)+'分':f1(x.km)+'km')+(x.n>1?'×'+x.n:'')).join('＋');
const segTxt=sg=>sg.items?segItemTxt(sg.items):sg.map(q=>q.z+' '+(q.min!=null?f1(q.min)+'分':f1(q.km)+'km')).join('＋');
const hasQ=x=>x.g?x.g.some(hasQ):(x.z&&x.z!=='E');
let ED=null;const altOpen={};
function initED(x,fromToday){const h=x.how||{};const kind=['E','Q1','Q2','R'].includes(x.kind)?x.kind:'E';const sg=x.kind==='R'?[]:segsOf(x);
  const multi=sg.length>1;const src=h.mode==='seg'?h.src:(multi?sg.map(q=>q[0]+f1(q[1])).join('-'):'');
  const mode=h.mode==='time'||h.mode==='km'?h.mode:(x.edited?'km':(S.edMode||'time'));
  const lr=S.lastRun;const eSec=zSec('E');
  ED={kind,mode,segOpen:h.mode==='seg'||multi,seg:src,seg0:src,km:+x.km||0,
    sec:h.sec||(lr?lr.sec:Math.max(1800,Math.round((+x.km||10)*eSec/300)*300)),pace:h.pace||Math.round(eSec),
    memo:x.edited?(x.memo||''):'',fromToday:!!fromToday,err:''}}
const selOpts=(a,b,cur,pad)=>{let o='';for(let i=a;i<=b;i++)o+='<option value="'+i+'"'+(i===cur?' selected':'')+'>'+(pad?String(i).padStart(2,'0'):i)+'</option>';return o};
function edHTML(){const e=ED;const z=zinfo('E');const cp=!!S.cp;
  const seg=(k,opts,cur)=>'<div class="v-seg">'+opts.map(o=>'<button type="button" data-'+k+'="'+o[0]+'" aria-pressed="'+(o[0]===cur)+'">'+o[1]+'</button>').join('')+'</div>';
  const tph=tplHTML();let h='<div class="v-editor'+(tph?' has-tp':'')+'">'+(tph?'<div class="v-ec1">'+tph+'</div>':'')+'<div class="v-ec2"><div><div class="v-lab">種類</div>'+seg('ek',[['E','E'],['Q1','Q1'],['Q2','Q2'],['R','休養']],e.kind)+'</div>';
  if(e.kind!=='R'){
    if(!e.segOpen){
      h+='<div><div class="v-lab">入れ方</div>'+seg('em',[['km','距離'],['time','時間']],e.mode)+'</div>';
      if(e.mode==='km')h+='<label>距離（km）<input id="ed_km" type="number" step="0.1" min="0" inputmode="decimal" value="'+(e.km?f1(e.km):'')+'"></label>';
      else{const lr=S.lastRun;
        if(lr&&!TPL().length)h+='<button type="button" class="v-last" id="ed_last"><span>前回と同じ：<b class="num">'+minTxt(lr.sec)+'・'+paceTxt(lr.pace)+'/km</b></span><span class="v-use">使う</span></button>';
        const hh=Math.floor(e.sec/3600),mm=Math.round(e.sec%3600/60),pm=Math.floor(e.pace/60),ps=Math.round(e.pace%60);
        h+='<div><div class="v-lab">時間</div><div class="tsel two"><label><select id="ed_h" aria-label="時間">'+selOpts(0,5,hh)+'</select><span>時間</span></label><label><select id="ed_m" aria-label="分">'+selOpts(0,59,mm,true)+'</select><span>分</span></label></div></div>'
          +'<div><div class="v-lab">ペース（/km）</div><div class="tsel two"><label><select id="ed_pm" aria-label="ペースの分">'+selOpts(2,9,pm)+'</select><span>分</span></label><label><select id="ed_ps" aria-label="ペースの秒">'+selOpts(0,59,ps,true)+'</select><span>秒</span></label></div>'
          +'<p class="v-note">E の目安　'+dash(z.p)+'/km'+(cp&&z.w?' ・ '+dash(z.w)+'W':'')+'</p></div>'
          +'<div class="v-res"><span>距離</span><span><b class="num" id="ed_res"></b> km</span></div>'}
    }
    h+='<button type="button" class="v-more" id="ed_more" aria-expanded="'+e.segOpen+'">'+(e.segOpen?'▾ 区間で入れる（閉じると距離・時間で入れる）':'▸ くわしく：区間で入れる')+'</button>';
    if(e.segOpen)h+='<label>区間（E・M・T と距離か分）<input id="ed_seg" type="text" autocomplete="off" placeholder="例 E3.2-T2x2-E3.2" value="'+esc(e.seg)+'"></label><p class="v-note" id="ed_hint"></p>';
  }
  if(e.kind!=='R'&&!e.segOpen)h+=tplSaveHTML();
  h+='<label>メモ（任意）<input id="ed_memo" type="text" autocomplete="off" placeholder="例 予定は25km" value="'+esc(e.memo)+'"></label>'
    +'<div class="v-acts"><button type="button" id="ed_clear">元に戻す</button><button type="button" class="pr" id="ed_save">この日を変更</button></div></div></div>';
  return h}
function segHint(){const el=ED.root.querySelector('#ed_hint');if(!el)return;const sg=parseSegT(ED.seg);
  if(!ED.seg.trim()){el.innerHTML='例 E3.2-T2x2-E3.2、(T1-休1分)x5、E15分-T20分。分は各ゾーンの目安ペースで km に直します。休みは距離に入れません。';return}
  if(!sg){el.innerHTML='<span class="v-err">読めませんでした。E・M・T のあとに距離（km）か「分」、くり返しは x2・3セットのように書いてください。</span>';return}
  const t=r1(sg.reduce((a,q)=>a+q.km,0));const by=['E','M','T'].map(z=>{const k=r1(sg.filter(q=>q.z===z).reduce((a,q)=>a+q.km,0));return k?z+' '+f1(k)+'km':''}).filter(Boolean).join('・');
  el.innerHTML='合計 <b class="num">'+f1(t)+'km</b>（'+by+'）'+(sg.some(q=>q.min!=null)?' ・ 分は目安ペースで換算':'')}
// 区間を書き換えたら、名前は E 以外の区間から付ける（例「T 20分」）。区間がもとのままなら名前もそのまま
const segName=(e,keep)=>{if(keep&&e.seg===e.seg0)return keep;const sg=parseSegT(e.seg);const c=sg?sg.items.filter(hasQ):[];return c.length?segItemTxt(c):(keep||'ポイント練習')};
function edSave(x){const e=ED;let ed;
  if(e.kind==='R')ed={title:'休養',txt:'完全休養',km:0,kind:'R',zones:[],eparts:null,memo:e.memo||'休養も練習の一部（ダニエルズ）',how:{mode:'km'},countKm:true};
  else{let parts,txt,how;
    if(e.segOpen){const sg=parseSegT(e.seg);if(!sg){segHint();const i=ED.root.querySelector('#ed_seg');if(i)i.focus();return false}
      parts=sg.map(q=>[q.z,q.km]);txt=segTxt(sg);how={mode:'seg',src:e.seg}}
    else if(e.mode==='time'){if(!(e.sec>0&&e.pace>0))return false;parts=[['E',r1(e.sec/e.pace)]];txt='ペース '+paceTxt(e.pace)+'/km';how={mode:'time',sec:e.sec,pace:e.pace};S.lastRun={sec:e.sec,pace:e.pace}}
    else{const k=r1(+e.km||0);if(!(k>0)){const i=ED.root.querySelector('#ed_km');if(i)i.focus();return false}parts=[['E',k]];txt='E '+f1(k)+'km';how={mode:'km'}}
    const km=r1(total(parts));const keep=x.kind===e.kind?nm(x.title):'';let title;
    if(e.kind==='E')title=how.mode==='time'?'E '+minTxt(e.sec):how.mode==='seg'?'Eランニング':'E';
    else if(e.kind==='Q1')title='Q1：'+(how.mode==='time'?'ロング走 '+minTxt(e.sec):how.mode==='seg'?segName(e,keep||'ロング走'):(keep||'ロング走'));
    else title='Q2：'+(how.mode==='seg'?segName(e,keep):(keep||'ポイント練習'));
    ed={title,txt,km,kind:e.kind,zones:[...new Set(parts.map(q=>q[0]))],eparts:parts,memo:e.memo,how,countKm:true}}
  W8().edits[x.i]=ed;if(e.kind!=='R'&&!e.segOpen)S.edMode=e.mode;save();return true}
/* ---------- 今週のメニューを変える ---------- */
let eOpen={};
const edlg=$('edit');
function openEdit(day){eOpen={};openEditor=null;const one=typeof day==='number';
  if(one){TV=tvFor(weekSetup().n);const x=buildWeek()[day];if(!x||x.kind==='RACE')return;eOpen.days=true;openEditor=day;initED(x,true)}
  try{edlg.showModal()}catch(e){edlg.setAttribute('open','')}renderEdit();const c=document.querySelector('#akm .v-edit-in');if(c)c.scrollTop=0;
  if(one){const r=document.querySelector('#akm .v-dr.open');if(r)r.scrollIntoView({block:'start'})}}
/* 2.3.0 今週の練習バランス（今週のメニューを変える・練習タブの両方で使う）。total=false なら合計の行を出さない */
function balRows(km,w,raceOrRec,total){
  const mCap=r1(km*S.mCap/100),tCap=r1(km*S.tCap/100),hi=r1(km*.30);
  const sum=r1(w.z.E+w.z.M+w.z.T);const q1d=w.days.find(x=>x.kind==='Q1');const lk=q1d?+q1d.km:0;const kmV=k=>f1(k)+'<small>km</small>';
  const brow=(st,label,sub,val,word,ratio)=>'<div class="v-b '+st+'"><span class="v-st">'+IC[st]+'</span><div><div class="v-bn">'+label+'</div><div class="v-bs">'+sub+'</div></div><div class="v-br num">'+val+'<small>'+word+'</small></div><div class="v-bb"><i style="width:'+Math.max(0,Math.min(100,ratio*100))+'%"></i></div></div>';
  const df=r1(sum-km);let bh=total?brow(df>=1?'up':df<=-1?'dn':'ok','合計','目標 <span class="num">'+km+'</span>km',kmV(sum),df>=1?f1(df)+'km 多い':df<=-1?f1(-df)+'km 少ない':'目標どおり',km?sum/km:0):'';
  if(!raceOrRec){const lp=km?lk/km*100:0;
    bh+=brow(!lk?'no':lp>30.5?'up':lp<24.5?'dn':'ok','ロング走（Q1）','目安 25〜30% ・ <span class="num">'+f1(lk)+'</span>km',Math.round(lp)+'%',!lk?'なし':lp>30.5?'多い':lp<24.5?'少ない':'範囲内',hi?lk/hi:0);
    const cap=(lab,v,c)=>brow(!v?'no':v>c+0.05?'up':'ok',lab,'上限 <span class="num">'+f1(c)+'</span>km',kmV(v),!v?'なし':v>c+0.05?'上限を超える':'範囲内',c?v/c:0);
    bh+=cap('M（1回）',w.mMax,mCap)+cap('T（1回）',w.tMax,tCap)}
  return bh}
const BAL_LEG='<p class="v-note v-leg"><span class="ok">'+IC.ok+'範囲内</span><span class="up">'+IC.up+'多い</span><span class="dn">'+IC.dn+'少ない</span><span class="no">'+IC.no+'なし</span></p>';
function renderEdit(){if(!edlg.open&&!edlg.hasAttribute('open'))return;
  const {n,p,km,pct,autoPct,q1,q2,o}=weekSetup();TV=tvFor(n);const days=buildWeek();const mon=curMonday();const sun=new Date(mon.getTime()+6*DAY);
  const raceOrRec=p&&(p.race||p.recover);const ovr=S.auto&&(o.pct!=null||o.km!=null);const w=weekData();const q=Z();
  const acc=(id,ic,title,sum,val,body)=>'<div class="v-acc'+(eOpen[id]?' open':'')+'"><button type="button" class="v-acch" data-acc="'+id+'" aria-expanded="'+!!eOpen[id]+'">'+ic+'<span class="v-at"><b>'+title+'</b><small>'+sum+'</small></span><span class="v-av num">'+val+'</span><span class="v-cv" aria-hidden="true"></span></button>'+(eOpen[id]?'<div class="v-accb">'+body+'</div>':'')+'</div>';
  const ico=(c,inner)=>'<span class="v-ic'+(c?' '+c:'')+'" aria-hidden="true">'+inner+'</span>';const kmV=k=>f1(k)+'<small>km</small>';
  let h='<div class="v-eh"><button type="button" class="v-x" id="akm-closeEdit" aria-label="閉じる">✕</button><h2>今週のメニューを変える</h2></div>'
    +'<p class="v-sub">'+md(mon)+'〜'+md(sun)+(S.auto&&n!==null?' ・ '+(n>1?n+'週前':n===1?'レース週':'レース後')+(p&&n>1?' ・ '+p.phase:''):'')+'</p>'
    +'<p class="v-saved">'+IC.ok+'変更はすぐ保存（この週だけ）</p>';
  h+='<div class="v-ecols"><div class="v-ecl">';
  // 週間距離
  const chipList=[50,60,70,75,80,85,90,95,100,105,110];const rec=S.auto&&autoPct!=null?autoPct:null;if(rec!=null&&!chipList.includes(rec)){chipList.push(rec);chipList.sort((a,b)=>a-b)}
  h+=acc('km',ico('',IC.trend),'週間目標距離','ピーク週の <span class="num">'+pct+'%</span>'+(ovr?' ・ 自分で変更':''),kmV(km),
    '<div class="v-big num">'+km+'<small>km</small></div><div class="v-chips">'+chipList.map(k=>'<button type="button" class="v-chip num" aria-pressed="'+(pct===k)+'" data-pct="'+k+'">'+k+'%'+(k===rec?'<small>おすすめ</small>':'')+'</button>').join('')+'</div>'
    +'<p class="v-note">ピーク週 '+S.peak+'km × '+pct+'% ＝ '+km+'km。'+(S.auto&&p?(ovr?'自動なら'+autoPct+'%。いまは自分で変えています。':'自動：'+p.phase+'は'+autoPct+'%（'+p.note+'）'):'ダニエルズは、いちばん多い週の80〜100%で組むのを勧めています。')+'</p>'
    +'<div class="v-row"><label class="v-inl">ほかの%<input id="akm-pctInput" type="number" min="20" max="130" step="5" inputmode="numeric" value="'+pct+'"></label>'+(ovr?'<button type="button" class="v-link" id="akm-autoKm">自動に戻す</button>':'')+'</div>'
    +'<p class="v-note">%を変えると、この週の日ごとの書き換えは消えます（書き換えがあるときは確認が出ます）。</p>');
  // Q1・Q2
  const qList=(slot,opts,cur)=>raceOrRec?'<p class="v-note">'+(p.race?'レース週':'回復の時期')+'は自動で組みます。</p>':opts.map(op=>'<button type="button" class="v-opt" data-pick="'+slot+'" data-id="'+op.id+'" aria-pressed="'+(op.id===cur)+'"><span class="v-rd"></span><span class="v-ot">'+op.name+(S.auto&&p&&p[slot]===op.id?' <small>自動</small>':'')+'</span><span class="v-ok num">'+f1(total(op.parts))+'km</span><span class="v-ob">'+partsTxt(op)+'<br>'+op.memo+'</span></button>').join('')+'<p class="v-note">距離はこの週の上限（Mは週間距離の'+S.mCap+'%、Tは1回'+S.tCap+'%）から計算しています。</p>';
  const o1=q1Options(km).find(x=>x.id===q1),o2=q2Options(km).find(x=>x.id===q2);
  const qd=k=>{const d=days.find(x=>x.kind===k);return d?' ・ '+d.d:''};
  h+=acc('q1',ico('q','Q1'),'ロング走',raceOrRec?'自動で組みます':(o1?esc(o1.name)+qd('Q1'):'—'),raceOrRec||!o1?'':kmV(total(o1.parts)),qList('q1',q1Options(km),q1));
  h+=acc('q2',ico('q q2','Q2'),'ポイント練習',raceOrRec?'自動で組みます':(o2?esc(o2.name)+qd('Q2'):'—'),raceOrRec||!o2?'':kmV(total(o2.parts)),qList('q2',q2Options(km),q2));
  // 日ごと
  const ne=Object.keys(o.edits||{}).length;
  let dh='<div class="v-dl">';days.forEach(x=>{const d=new Date(mon.getTime()+x.i*DAY);const zc=x.kind==='R'?'l':x.kind==='RACE'?'t':x.kind==='Q1'||x.kind==='Q2'?'t':'';
    dh+='<button type="button" class="v-dr'+(openEditor===x.i?' open':'')+'" data-day="'+x.i+'"><span class="v-dw2">'+x.d+'<small class="num">'+md(d)+'</small></span><span class="v-z '+zc+'">'+(x.kind==='R'?'休':x.kind==='RACE'?'本':x.kind)+'</span><span class="v-dn">'+esc(dname(x))+(x.edited?' <span class="v-ed">変更あり</span>':'')+(x.txt&&!(x.txt==='E '+f1(x.km)+'km')?'<small>'+esc(x.txt)+'</small>':'')+'</span><span class="v-dkm num">'+(x.kind==='RACE'?'本番':f1(x.km)+'km')+'</span></button>';
    if(openEditor===x.i&&ED)dh+=edHTML()});
  const sumKm=r1(days.reduce((a,x)=>a+(x.countKm===false?0:(+x.km||0)),0));
  dh+='<div class="v-dsum"><span>合計 ・ 走る日 '+days.filter(x=>x.km>0).length+'日</span><b class="num">'+f1(sumKm)+'km</b></div></div>';
  h+=acc('days',ico('',IC.cal),'日ごとに書き換える'+(ne?'<span class="v-badge">変更 '+ne+'日</span>':''),'7日間の中身・距離・時間','',dh);
  // ペースと上限
  const mCap=r1(km*S.mCap/100),tCap=r1(km*S.tCap/100),lo=r1(km*.25),hi=r1(km*.30);const cp=!!S.cp;
  const lim='<table class="v-tbl"><thead><tr><th></th>'+(cp?'<th>パワー（W）</th>':'')+'<th>ペース（/km）</th><th>1回の上限</th></tr></thead><tbody>'
    +[['E','',q.eW,q.eP,'残りの距離'],['M','m',q.mW,q.mP,f1(mCap)+'km'],['T','t',q.tW,q.tP,f1(tCap)+'km']].map(r=>'<tr><td><span class="v-z '+r[1]+'">'+r[0]+'</span></td>'+(cp?'<td class="num v-w">'+dash(r[2])+'</td>':'')+'<td class="num v-p">'+dash(r[3])+'</td><td class="v-c">'+r[4]+'</td></tr>').join('')
    +'<tr><td><span class="v-z l">L</span></td>'+(cp?'<td></td>':'')+'<td class="v-p" style="text-align:left">ロング走</td><td class="v-c num">'+f1(lo)+'〜'+f1(hi)+'km</td></tr></tbody></table><p class="v-note">VDOT '+TV.v+(S.auto?'（'+TV.lb+'）':'')+(cp?' ・ CP '+S.cp+'W':'')+'</p>';
  h+=acc('lim',ico('',IC.gauge),'練習ペース・距離の目安','E・M・T の'+(cp?'パワーと':'')+'ペース','<span class="s">VDOT</span>'+TV.v,lim);
  // 練習バランス（いつも出す）
  const bh=balRows(km,w,raceOrRec,true);
  h+='</div><div class="v-ecr">';
  h+='<div class="v-sec v-bal"><h2 class="v-h2">今週の練習バランス</h2>'+bh+BAL_LEG+'<p class="v-note">ダニエルズの上限：Mは1回で週間距離の'+S.mCap+'%、Tは1回で'+S.tCap+'%、ロング走は25〜30%。</p></div>';
  h+='<button type="button" class="v-reset" id="akm-resetWeek"'+(S.weeks[wkey()]?'':' disabled')+'>この週を元に戻す</button>';
  h+='</div></div>';
  $('vEdit').innerHTML=h;
  // 操作
  $('closeEdit').onclick=()=>edlg.close();
  $('vEdit').querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{eOpen[b.dataset.acc]=!eOpen[b.dataset.acc];renderEdit()});
  $('vEdit').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const w8=W8(),id=b.dataset.id;if(b.dataset.pick==='q1'){w8.q1=id;delete w8.edits[S.q1Day];if(!S.auto)S.q1=id}else{w8.q2=id;delete w8.edits[S.q2Day];if(!S.auto)S.q2=id}save();render()});
  const pi=document.getElementById('akm-pctInput');if(pi)pi.onchange=e=>{const v=parseInt(e.target.value,10);if(v>=20&&v<=130)setPct(v)};
  $('vEdit').querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{const i=+b.dataset.day;openEditor=openEditor===i?null:i;if(openEditor!==null)initED(days[i],false);renderEdit()});
  if(openEditor!==null&&ED)wireED($('vEdit'),days[openEditor],renderEdit,()=>{openEditor=null;ED=null;render()});
  const rw=$('resetWeek');rw.onclick=()=>askConfirm(md(mon)+'〜'+md(sun)+' の週を、自動の内容に戻しますか？ この週で変えた%・Q1・Q2・日ごとの書き換えが消えます。',()=>{delete S.weeks[wkey()];save();openEditor=null;render()});
}
/* ---------- 2.2.0 いつものジョグ（テンプレート）。この端末に S.tpls として保存。最大5つ ---------- */
const TPL=()=>Array.isArray(S.tpls)?S.tpls:(S.tpls=[]);
const tplSub=t=>t.mode==='time'?minTxt(t.sec)+' ・ '+paceTxt(t.pace)+'/km':f1(t.km)+'km ・ 距離';
const tplKm=t=>t.mode==='time'?r1(t.sec/t.pace):r1(t.km);
function tplHTML(){const ts=TPL();if(!ts.length)return '';const e=ED;
  return '<div><div class="v-lab v-labr"><span>いつものジョグ</span><button type="button" class="v-lnk" id="tp_edit">'+(e.tplEdit?'終わる':'並べ替え・削除')+'</button></div><div class="v-tps">'
    +ts.map((t,i)=>'<div class="v-tp'+(e.tpl===i&&!e.tplEdit?' on':'')+'">'+(e.tplEdit?'<span class="v-tpn"><b>'+esc(t.name)+'</b><small>'+tplSub(t)+'</small></span><span class="v-tpb"><button type="button" data-tup="'+i+'" aria-label="上へ"'+(i?'':' disabled')+'>↑</button><button type="button" data-tdel="'+i+'" aria-label="削除">✕</button></span>'
      :'<button type="button" class="v-tpa" data-tp="'+i+'"><span class="v-tpn"><b>'+esc(t.name)+'</b><small>'+tplSub(t)+'</small></span><span class="v-tpk num">'+f1(tplKm(t))+'<small>km</small></span></button>')+'</div>').join('')+'</div></div>'}
function tplSaveHTML(){const e=ED;
  if(!e.tplNaming)return '<button type="button" class="v-lnk v-tpsave" id="tp_new">＋ この内容をテンプレートに保存</button>';
  if(TPL().length>=5)return '<p class="v-note">テンプレートは5つまでです。「並べ替え・削除」で消してから保存してください。 <button type="button" class="v-lnk" id="tp_cancel">閉じる</button></p>';
  return '<div class="v-tpform"><label>テンプレートの名前（空なら「'+esc(tplAuto())+'」）<input id="tp_name" type="text" autocomplete="off" maxlength="16" placeholder="例 いつものコース"></label><div class="v-acts"><button type="button" id="tp_cancel">やめる</button><button type="button" class="pr" id="tp_ok">保存</button></div></div>'}
const tplAuto=()=>ED.mode==='time'?minTxt(ED.sec)+'・'+paceTxt(ED.pace):'E '+f1(ED.km)+'km';
function wireTpl(q_,rerender){const ts=TPL();
  const te=q_('#tp_edit');if(te)te.onclick=()=>{ED.tplEdit=!ED.tplEdit;rerender()};
  ED.root.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{const t=ts[+b.dataset.tp];ED.kind='E';ED.segOpen=false;ED.mode=t.mode;if(t.mode==='time'){ED.sec=t.sec;ED.pace=t.pace}else ED.km=t.km;ED.tpl=+b.dataset.tp;ED.tplNaming=false;rerender()});
  ED.root.querySelectorAll('[data-tup]').forEach(b=>b.onclick=()=>{const i=+b.dataset.tup;if(i<1)return;[ts[i-1],ts[i]]=[ts[i],ts[i-1]];save();rerender()});
  ED.root.querySelectorAll('[data-tdel]').forEach(b=>b.onclick=()=>{const i=+b.dataset.tdel;askConfirm('テンプレート「'+ts[i].name+'」を消しますか？',()=>{ts.splice(i,1);if(!ts.length)ED.tplEdit=false;ED.tpl=null;save();rerender()},'消す')});
  const tn=q_('#tp_new');if(tn)tn.onclick=()=>{if(ED.mode==='km'&&!(ED.km>0)){const i=q_('#ed_km');if(i)i.focus();return}ED.tplNaming=true;rerender();const i=q_('#tp_name');if(i)i.focus()};
  const tc=q_('#tp_cancel');if(tc)tc.onclick=()=>{ED.tplNaming=false;rerender()};
  const tk=q_('#tp_ok');if(tk)tk.onclick=()=>{const nm_=(q_('#tp_name').value||'').trim()||tplAuto();
    const t=ED.mode==='time'?{name:nm_,mode:'time',sec:ED.sec,pace:ED.pace}:{name:nm_,mode:'km',km:r1(ED.km)};
    if(ts.length>=5)return;ts.push(t);ED.tpl=ts.length-1;ED.tplNaming=false;save();rerender()}}
function wireED(ed,x,rerender,done){const q_=s=>ed.querySelector(s);ED.root=ed;wireTpl(q_,rerender);
    ed.querySelectorAll('[data-ek]').forEach(b=>b.onclick=()=>{ED.tpl=null;ED.kind=b.dataset.ek;rerender()});
    ed.querySelectorAll('[data-em]').forEach(b=>b.onclick=()=>{ED.tpl=null;ED.mode=b.dataset.em;rerender()});
    const unT=()=>{ED.tpl=null;ed.querySelectorAll('.v-tp.on').forEach(d=>d.classList.remove('on'))};
    const res=()=>{const r=q_('#ed_res');if(r)r.textContent=ED.sec>0&&ED.pace>0?f1(r1(ED.sec/ED.pace)):'—'};res();
    ['#ed_h','#ed_m'].forEach(k=>{const el=q_(k);if(el)el.onchange=()=>{ED.sec=(+q_('#ed_h').value)*3600+(+q_('#ed_m').value)*60;unT();res()}});
    ['#ed_pm','#ed_ps'].forEach(k=>{const el=q_(k);if(el)el.onchange=()=>{ED.pace=(+q_('#ed_pm').value)*60+(+q_('#ed_ps').value);unT();res()}});
    const la=q_('#ed_last');if(la)la.onclick=()=>{ED.sec=S.lastRun.sec;ED.pace=S.lastRun.pace;rerender()};
    const ek=q_('#ed_km');if(ek)ek.oninput=()=>{ED.km=parseFloat(ek.value)||0;unT()};
    const mo=q_('#ed_more');if(mo)mo.onclick=()=>{ED.segOpen=!ED.segOpen;rerender();if(ED.segOpen){const i=q_('#ed_seg');if(i&&!ED.seg)i.focus()}};
    const sg=q_('#ed_seg');if(sg){sg.oninput=()=>{ED.seg=sg.value;segHint()};segHint()}
    const me=q_('#ed_memo');me.oninput=()=>{ED.memo=me.value};
    q_('#ed_save').onclick=()=>{if(!edSave(x))return;done()};
    q_('#ed_clear').onclick=()=>{delete W8().edits[x.i];save();done()};
  }
/* ---------- 2.1.1 1日だけを変える画面（7日のマス・今日のカード・ポイント練習から開く） ---------- */
const ddlg=$('day');let dayIdx=null;
function openDay(i){TV=tvFor(weekSetup().n);const x=buildWeek()[i];if(!x||x.kind==='RACE')return;
  openEditor=null;$('vEdit').innerHTML='';dayIdx=i;initED(x,true);
  try{ddlg.showModal()}catch(e){ddlg.setAttribute('open','')}renderDay();const c=$('vDay');if(c)c.scrollTop=0}
function renderDay(){if(dayIdx===null||!ED)return;TV=tvFor(weekSetup().n);const x=buildWeek()[dayIdx];const d=new Date(curMonday().getTime()+dayIdx*DAY);
  $('vDay').innerHTML='<div class="v-eh"><button type="button" class="v-x" id="akm-closeDay" aria-label="閉じる">✕</button><h2>'+mdw(d)+' の練習を変える</h2></div>'
    +'<p class="v-sub">いま：'+((x.kind==='Q1'||x.kind==='Q2')?'<b class="v-q">'+x.kind+'</b> ':'')+esc(dname(x))+(x.kind!=='R'?' ・ <span class="num">'+f1(x.km)+'</span>km':'')+(x.edited?' <span class="v-ed">変更あり</span>':'')+'</p>'
    +'<p class="v-saved">'+IC.ok+'保存すると、この日だけが変わります</p>'+edHTML()
    +'<p class="v-note v-dayfoot">週の距離や Q1・Q2 の選び直しは「今週のメニューを変える」から。</p>';
  $('closeDay').onclick=()=>ddlg.close();
  wireED($('vDay'),x,renderDay,()=>{ddlg.close();render()})}
ddlg.addEventListener('close',()=>{dayIdx=null;ED=null;$('vDay').innerHTML=''});
[edlg,ddlg].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
/* 2.3.1 スマホ：下にスワイプで閉じる（つまみ・見出しから、または中身がいちばん上のとき） */
[edlg,ddlg].forEach(d=>{let y0=null,dy=0,t0=0,ok=false;const sc=()=>d.querySelector('.v-edit-in');const mob=()=>matchMedia('(max-width:699px)').matches;
  d.addEventListener('touchstart',e=>{if(!mob()||e.touches.length!==1)return;const s_=sc();const t=e.target;
    if(t.closest&&t.closest('input,select,textarea'))return;
    ok=!!(t.closest&&t.closest('.v-eh'))||(s_&&s_.scrollTop<=0);if(!ok)return;y0=e.touches[0].clientY;dy=0;t0=Date.now()},{passive:true});
  d.addEventListener('touchmove',e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;
    if(dy<=0){d.style.transform='';return}const s_=sc();if(s_&&s_.scrollTop>0&&!(e.target.closest&&e.target.closest('.v-eh'))){y0=null;d.style.transform='';return}
    e.preventDefault();d.classList.add('v-drag');d.style.transition='none';d.style.transform='translateY('+dy+'px)'},{passive:false});
  d.addEventListener('touchend',()=>{if(y0===null)return;const v=dy/Math.max(1,Date.now()-t0);y0=null;d.style.transition='transform .2s ease-out';
    if(dy>110||(dy>40&&v>0.6)){d.style.transform='translateY(100%)';setTimeout(()=>d.close(),190)}else d.style.transform=''});
  d.addEventListener('close',()=>{d.style.transition='';d.style.transform='';d.classList.remove('v-drag')});
});
const cdlg=$('confirm');let cYes=null;
function askConfirm(msg,yes,label){$('confirmMsg').textContent=msg;$('confirmYes').textContent=label||'元に戻す';cYes=yes;try{cdlg.showModal()}catch(e){if(confirm(msg))yes()}}
$('confirmNo').onclick=()=>cdlg.close();$('confirmYes').onclick=()=>{cdlg.close();if(cYes)cYes()};

/* ---------- タブ ---------- */
let TAB='practice';
function showTab(t){TAB=t;document.querySelectorAll('#akm .v-tab').forEach(s=>s.hidden=s.dataset.tab!==t);document.querySelectorAll('#akm-tabs [data-go]').forEach(b=>{if(b.dataset.go===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  try{history.replaceState(null,'',t==='practice'?location.pathname+location.search:'#'+t)}catch(e){}window.scrollTo(0,0);render()}
document.querySelectorAll('#akm-tabs [data-go]').forEach(b=>b.onclick=()=>showTab(b.dataset.go));

/* ---------- 設定タブの値 ---------- */
function renderSettings(){
  $('raceDate').value=S.raceDate;$('autoMode').checked=!!S.auto;$('s_raceName').value=S.raceName||'';
  const r=parseISO(S.raceDate);const n0=r?Math.round((raceAnchor(r)-mondayOf(new Date()))/(7*DAY))+1:null;
  $('raceBar').innerHTML=(n0===null?'<span class="note">レース日を入れてください</span>':(n0>=1?'<span>今日からレースまで</span><span class="big">'+n0+'</span><span>週</span><span class="note">（レース週を1週目と数えています）</span>':'<span class="note">レース日は過ぎています</span>'))+(n0!==null?'<div style="flex-basis:100%"></div><span class="note">テーパー：3週前 '+Math.round(S.peak*S.tp3/100)+'km → 2週前 '+Math.round(S.peak*S.tp2/100)+'km → レース週 '+Math.round(S.peak*S.tp1/100)+'km（ピーク週の'+S.tp3+'・'+S.tp2+'・'+S.tp1+'%）</span>':'');
  $('peakKm').value=S.peak;
  ['cp','mPct','vRace','vGoal','tp3','tp2','tp1','mCap','tCap'].forEach(k=>{$('s_'+k).value=k==='cp'?(S.cp||''):S[k]});
  $('s_wNow').value=S.wNow||'';$('s_wGoal').value=S.wGoal||'';
  $('s_sunStart').value=S.sunStart?'1':'0';
  ['q1Day','q2Day','restDay'].forEach(k=>{$('s_'+k).innerHTML=DAYS.map((d,i)=>'<option value="'+i+'"'+(S[k]===i?' selected':'')+'>'+d+'曜日</option>').join('')});
}

/* ---------- まとめて描く ---------- */
function render(){
  WKS=allWeeks();
  renderPractice(WKS);
  if(TAB==='plan')renderPlanTab(WKS);
  if(TAB==='set')renderSettings();
  renderEdit();
}

/* ---------- 操作 ---------- */
const root=document.getElementById('akm');
root.addEventListener('click',e=>{
  const k=e.target.closest('[data-pct]');if(k){setPct(+k.dataset.pct);return}
  if(e.target.id==='akm-autoKm'){delete W8().km;delete W8().pct;save();render()}
});
function setPct(v){const go=()=>{if(S.auto){W8().pct=v;delete W8().km}else S.pct=v;W8().edits={};save();render()};
  const ne=Object.keys(wo().edits||{}).length;if(ne)askConfirm('この週は '+ne+'日分を手で書き換えています。週間目標距離を'+v+'%に変えると、その書き換えは消えます。変えますか？',go,'変える');else go()}
$('openEdit').addEventListener('click',openEdit);
$('prevWeek').addEventListener('click',()=>{weekOffset--;render()});
$('nextWeek').addEventListener('click',()=>{weekOffset++;render()});
$('raceDate').addEventListener('change',e=>{S.raceDate=e.target.value;save();render()});
$('s_raceName').addEventListener('change',e=>{S.raceName=e.target.value.trim().slice(0,40);save();render();$('saveNote').textContent='保存しました'});
$('peakKm').addEventListener('change',e=>{const v=parseInt(e.target.value,10);if(v>=30&&v<=200){S.peak=v;save();render()}});
$('autoMode').addEventListener('change',e=>{S.auto=e.target.checked;save();render()});
['cp','mPct','vRace','vGoal','tp3','tp2','tp1','mCap','tCap'].forEach(k=>$('s_'+k).addEventListener('change',e=>{const v=k==='cp'?(parseFloat(e.target.value)||0):parseFloat(e.target.value);if(!isNaN(v)){S[k]=v;save();render();$('saveNote').textContent='保存しました'}}));
let calcV=null;const calc=()=>{const sec=parseT($('c_time').value);const d=+$('c_dist').value;if(!sec){calcV=null;$('c_out').textContent='—';return}calcV=Math.round(vdotOf(d,sec)*10)/10;$('c_out').textContent=showT(sec)+' → VDOT '+calcV+'（フル換算 '+fmtT(timeFor(42195,calcV))+'）'};
$('c_time').addEventListener('input',calc);$('c_dist').addEventListener('change',calc);
$('c_toSpeed').addEventListener('click',()=>{if(calcV){S.vRace=calcV;save();render();$('saveNote').textContent='直近のレースのVDOTを更新しました'}});
$('c_toMara').addEventListener('click',()=>{if(calcV){S.vGoal=calcV;save();render();$('saveNote').textContent='予想VDOTを更新しました'}});
$('s_sunStart').addEventListener('change',e=>{const v=e.target.value==='1';if(v===S.sunStart)return;const sh=v?1:6;S.q1Day=(S.q1Day+sh)%7;S.q2Day=(S.q2Day+sh)%7;S.restDay=(S.restDay+sh)%7;S.sunStart=v;DAYS=v?DAYS_SUN:DAYS_MON;S.weeks={};viewDay=todayIdx();save();render();$('saveNote').textContent='保存しました'});
['q1Day','q2Day','restDay'].forEach(k=>$('s_'+k).addEventListener('change',e=>{S[k]=+e.target.value;S.weeks={};save();render();$('saveNote').textContent='保存しました'}));
$('resetAll').addEventListener('click',()=>askConfirm('すべての設定と書き換えを初期値に戻しますか？',()=>{S=JSON.parse(JSON.stringify(DEF));DAYS=DAYS_SUN;save();openEditor=null;weekOffset=0;viewDay=todayIdx();render();$('saveNote').textContent='初期値に戻しました'},'初期値に戻す'));
['wNow','wGoal'].forEach(k=>$('s_'+k).addEventListener('change',e=>{const v=parseFloat(e.target.value);S[k]=v>0?v:0;save();render();$('saveNote').textContent='保存しました'}));

const firstRun=(()=>{try{return localStorage.getItem(KEY)===null}catch(e){return false}})();
const fd=$('first');let fV=null;
const fCalc=()=>{const sec=parseT($('f_time').value),d=+$('f_dist').value;fV=sec?Math.round(vdotOf(d,sec)*10)/10:null;$('f_out').textContent=fV?showT(sec)+' → VDOT '+fV+'（フル換算 '+fmtT(timeFor(42195,fV))+'）':'タイムからVDOTを出します'};
$('f_time').addEventListener('input',fCalc);$('f_dist').addEventListener('change',fCalc);
$('f_go').addEventListener('click',()=>{const rd=$('f_race').value,pk=parseInt($('f_peak').value,10),cp=parseFloat($('f_cp').value)||0;
  if(!parseISO(rd)||!fV||!(pk>=30&&pk<=200)){$('f_err').textContent='レース日・タイム・距離（30〜200km）を入れてください';return}
  S=JSON.parse(JSON.stringify(DEF));S.raceDate=rd;S.vRace=fV;S.vGoal=fV;S.peak=pk;S.cp=cp;DAYS=DAYS_SUN;weekOffset=0;viewDay=todayIdx();save();fd.close();render()});
$('f_skip').addEventListener('click',()=>{S.raceName=S.raceName||'とくしまマラソン2027';save();fd.close();render()});
if(firstRun){try{fd.showModal()}catch(e){fd.setAttribute('open','')}}
{const h=location.hash.replace('#','');if(h==='plan'||h==='set')TAB=h;document.querySelectorAll('#akm .v-tab').forEach(s=>s.hidden=s.dataset.tab!==TAB);document.querySelectorAll('#akm-tabs [data-go]').forEach(b=>{if(b.dataset.go===TAB)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
render();
let rsz;window.addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(()=>{if(TAB==='plan')render()},150)});
/* 1.3.3 タイムは 時間・分・秒 のセレクトで選ぶ（iPhone ではホイールになる）。選んだ値を隠しの入力欄に入れて、これまでの計算に渡す */
(()=>{const opt=(n,w)=>'<option value="">–</option>'+Array.from({length:n},(_,i)=>'<option value="'+i+'">'+(w?String(i).padStart(2,'0'):i)+'</option>').join('');
 document.querySelectorAll('#akm .tsel').forEach(box=>{const hid=$(box.dataset.for),sel=u=>box.querySelector('[data-u="'+u+'"]');
  sel('h').innerHTML=opt(8,false);sel('m').innerHTML=opt(60,true);sel('s').innerHTML=opt(60,true);
  const put=()=>{const v=['h','m','s'].map(u=>sel(u).value);if(v.every(x=>x==='')){hid.value='';}else{const [a,b,c]=v.map(x=>+x||0);hid.value=a+':'+String(b).padStart(2,'0')+':'+String(c).padStart(2,'0')}hid.dispatchEvent(new Event('input'))};
  box.addEventListener('change',put);
  const fill=()=>{const t=parseT(hid.value);if(!t)return;sel('h').value=String(Math.floor(t/3600));sel('m').value=String(Math.floor(t%3600/60));sel('s').value=String(t%60)};fill();
 });})();
})();


/* ---------- 広告（AdSense）・フッター ---------- */
(function(){
// slotBottom に広告ユニットの番号を入れると出る。空なら出ない。?ads=demo で枠の位置だけ見られる
const ADSENSE={client:'ca-pub-2476309358811533',slotBottom:'5731407935'};
const el=document.getElementById('ad-bottom');
if(new URLSearchParams(location.search).get('ads')==='demo'){el.hidden=false;el.classList.add('demo');el.querySelector('.adbox').textContent='Ad';}
else if(ADSENSE.client&&ADSENSE.slotBottom){
  el.hidden=false;
  el.querySelector('.adbox').innerHTML='<ins class="adsbygoogle" style="display:block" data-ad-client="'+ADSENSE.client+'" data-ad-slot="'+ADSENSE.slotBottom+'" data-ad-format="auto" data-full-width-responsive="true"></ins>';
  try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}
}
document.getElementById('year').textContent=new Date().getFullYear();
})();

