/* 2Q MENU（2q.akirunner.com）
 * 計算と画面の動きは akirunner.com の記事「フルマラソンの2Q練習メニュー作成ツール」（2026-11-02）のツールそのまま。
 * 変えたのは保存キー（akmenu_blog_v3 → 2qmenu_v1）だけ。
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

/* ---------- render ---------- */
function zoneLine(z){const q=Z();
  if(z==='E')return '<div class="tgt"><span class="pill p-E">E</span><span class="num">'+(q.eW?q.eW+'W・':'')+q.eP+'/km</span><span class="note">'+(S.cp?'CPの68〜76%・':'')+'VDOT '+TV.v+'</span></div>';
  if(z==='M')return '<div class="tgt"><span class="pill p-M">M</span><span class="num">'+(q.mW?q.mW+'W・':'')+q.mP+'/km</span><span class="note">'+(S.cp?'CPの'+S.mPct+'%・':'')+'VDOT '+TV.v+'</span></div>';
  if(z==='T')return '<div class="tgt"><span class="pill p-T">T</span><span class="num">'+(q.tW?q.tW+'W・':'')+q.tP+'/km</span><span class="note">'+(S.cp?'CPの94〜97%・':'')+'VDOT '+TV.v+'</span></div>';
  return '';
}
const pillFor=x=>x.kind==='Q1'||x.kind==='Q2'?'<span class="pill p-Q">'+x.kind+'</span>':x.kind==='R'?'<span class="pill p-R">休</span>':x.kind==='RACE'?'<span class="pill p-RACE">本番</span>':'<span class="pill p-E">E</span>';
function render(){
  const {n,p,km,pct,autoPct,q1,q2,o}=weekSetup();TV=tvFor(n);const days=buildWeek();const mon=curMonday();const sun=new Date(mon.getTime()+6*DAY);
  // race panel
  $('raceDate').value=S.raceDate;$('autoMode').checked=!!S.auto;
  const n0=(()=>{const r=parseISO(S.raceDate);if(!r)return null;return Math.round((raceAnchor(r)-mondayOf(new Date()))/(7*DAY))+1})();
  const taperLine='<span class="note">テーパー：3週前 '+Math.round(S.peak*S.tp3/100)+'km → 2週前 '+Math.round(S.peak*S.tp2/100)+'km → レース週 '+Math.round(S.peak*S.tp1/100)+'km（ベースの'+S.tp3+'・'+S.tp2+'・'+S.tp1+'%）</span>';
  $('raceBar').innerHTML=(n0===null?'<span class="note">レース日を入れてください</span>':(n0>=1?'<span>今日からレースまで</span><span class="big">'+n0+'</span><span>週</span><span class="note">（レース週を1週目と数えています）</span>':'<span class="note">レース日は過ぎています</span>'))+(n0!==null?'<div style="flex-basis:100%"></div>'+taperLine:'');
  // week label
  $('weekLabel').innerHTML=(S.auto&&n!==null?(n>1?'レース'+n+'週前':n===1?'レース週':'レース後')+' <span class="phase">'+p.phase+'</span>':'この週')+'<small>'+md(mon)+'〜'+md(sun)+(weekOffset===0?'（今週）':'')+'</small>';
  // chips
  const ovr=S.auto&&(o.pct!=null||o.km!=null);
  /* 自動で組むときは、その週の自動の%（おすすめ）に印を付ける。一覧にない%（回復期の40%など）は足す */
  const chipList=[50,60,70,75,80,85,90,95,100,105,110];const rec=S.auto&&autoPct!=null?autoPct:null;if(rec!=null&&!chipList.includes(rec)){chipList.push(rec);chipList.sort((a,b)=>a-b)}
  $('kmChips').innerHTML=chipList.map(k=>'<button type="button" class="chip num'+(k===rec?' rec':'')+'" aria-pressed="'+(pct===k)+'" data-pct="'+k+'">'+k+'%'+(k===rec?'<small>おすすめ</small>':'')+'</button>').join('')+(ovr?'<button type="button" class="chip link" id="akm-autoKm">自動に戻す</button>':'');
  $('peakKm').value=S.peak;$('pctInput').value=pct;$('kmOut').textContent=km;
  $('kmNote').textContent=S.auto&&p?((ovr?'自動なら'+autoPct+'%。いまは自分で変えています':'自動：ベースの'+autoPct+'%')+'（'+p.note+'）'):'ベース距離に対して、この週を何%にするか選んでください'+'。ダニエルズは、いちばん多い週の80〜100%で組むのを勧めています';
  const raceOrRec=p&&(p.race||p.recover);
  $('q1Sel').disabled=$('q2Sel').disabled=!!raceOrRec;
  $('q1Sel').innerHTML=q1Options(km).map(x=>'<option value="'+x.id+'"'+(x.id===q1?' selected':'')+'>'+x.name+'</option>').join('');
  $('q2Sel').innerHTML=q2Options(km).map(x=>'<option value="'+x.id+'"'+(x.id===q2?' selected':'')+'>'+x.name+'</option>').join('');
  if(raceOrRec){$('q1Sel').innerHTML='<option>'+(p.race?'レース週は自動':'回復期は自動')+'</option>';$('q2Sel').innerHTML=$('q1Sel').innerHTML}
  // today card
  const t=days[viewDay];const dd=new Date(mon.getTime()+viewDay*DAY);const isToday=weekOffset===0&&viewDay===todayIdx();
  /* 今日のカード（1.3.0 コンパクト版：表示だけ。中身は buildWeek のまま） */
  const simple=t.kind==='R'||t.kind==='RACE'||t.txt==='E '+f1(t.km)+'km';
  const zq=Z(),zMini=z=>z==='E'?['E',(zq.eW?zq.eW+'W・':'')+zq.eP]:z==='M'?['M',(zq.mW?zq.mW+'W・':'')+zq.mP]:z==='T'?['T',(zq.tW?zq.tW+'W・':'')+zq.tP]:null;
  const zs=(t.zones||[]).map(zMini).filter(Boolean);
  $('today').innerHTML='<div class="today-top"><div class="today-day">'+(isToday?'<b>今日</b> ':'')+md(dd)+'（'+t.d+'）'+(t.edited?'<span class="edited">変更あり</span>':'')+'</div><button class="navbtn" type="button" id="akm-prevDay" aria-label="前の日">‹</button><button class="navbtn" type="button" id="akm-nextDay" aria-label="次の日">›</button></div>'
   +'<div class="t-main">'+pillFor(t)+'<p class="today-title">'+String(t.title).replace(/^Q[12]：/,'')+'</p><div class="today-km">'+(t.kind==='RACE'?'42.195':(t.km?f1(t.km):'0'))+'<small>km</small></div></div>'
   +(simple?'':'<div class="detail">'+t.txt+'</div>')
   +(zs.length?'<div class="targets">'+zs.map(z=>'<div class="tgt"><span class="pill p-'+z[0]+'">'+z[0]+'</span><span class="num">'+z[1]+'/km</span></div>').join('')+'</div>':'')
   +'<div class="t-foot">'+(t.memo?'<p class="note">'+t.memo+'</p>':'')+'</div>';
  $('prevDay').onclick=()=>{if(viewDay===0){weekOffset--;viewDay=6}else viewDay--;openEditor=null;render()};
  $('nextDay').onclick=()=>{if(viewDay===6){weekOffset++;viewDay=0}else viewDay++;openEditor=null;render()};
  // week list
  const wk=$('week');wk.innerHTML='';
  days.forEach(x=>{
    const b=document.createElement('button');b.type='button';b.className='day'+(weekOffset===0&&x.i===todayIdx()?' is-today':'');
    const dd2=new Date(mon.getTime()+x.i*DAY);
    b.innerHTML='<span class="dn">'+x.d+'<br><span class="note num">'+md(dd2)+'</span></span><span class="ttl"><b>'+pillFor(x)+' '+x.title+(x.edited?'<span class="edited">変更あり</span>':'')+'</b><span class="sub">'+x.txt+'</span>'+((x.kind==='Q1'||x.kind==='Q2')?'<span class="sub num">'+(()=>{const q=Z();return (x.zones||[]).filter(z=>z!=='E').map(z=>z+' '+(z==='M'?q.mP:q.tP)).join('・')})()+' /km</span>':'')+'</span><span class="km">'+(x.kind==='RACE'?'本番':f1(x.km)+'km')+'</span>';
    b.onclick=()=>{openEditor=openEditor===x.i?null:x.i;viewDay=x.i;render()};
    wk.appendChild(b);
    if(openEditor===x.i){
      const ed=document.createElement('div');ed.className='editor';
      ed.innerHTML='<div class="grid2"><label>内容<input id="ed_title" type="text"></label><label>距離（km）<input id="ed_km" type="number" step="0.1" inputmode="decimal"></label></div><label>メニュー<input id="ed_txt" type="text" placeholder="例 E6.4-T1.6-M3.2-E1.6-T1.6-M3.2-E3.2"></label><p class="note" id="ed_hint">E・M・Tと距離を並べると（例 E6.4-T1.6-M3.2-E3.2）、距離とペースが自動で入ります</p><label>種類<select id="ed_kind"><option value="E">E</option><option value="Q1">Q1</option><option value="Q2">Q2</option><option value="R">休養</option></select></label><div class="row"><button class="btn" type="button" id="ed_save">この日を変更</button><button class="btn ghost" type="button" id="ed_rest">休養にする</button><button class="btn ghost" type="button" id="ed_clear">元に戻す</button></div>';
      wk.appendChild(ed);
      ed.querySelector('#ed_title').value=x.title||'';ed.querySelector('#ed_km').value=x.km;ed.querySelector('#ed_txt').value=x.txt||'';ed.querySelector('#ed_kind').value=['E','Q1','Q2','R'].includes(x.kind)?x.kind:'E';
      const edTxt=ed.querySelector('#ed_txt'),edKm=ed.querySelector('#ed_km'),edHint=ed.querySelector('#ed_hint');
      edTxt.oninput=()=>{const ps=parseSeg(edTxt.value);if(ps){edKm.value=total(ps);edHint.innerHTML='合計 <b class="num">'+f1(total(ps))+'km</b>（'+['E','M','T'].map(z=>{const k=r1(ps.filter(q=>q[0]===z).reduce((a,q)=>a+q[1],0));return k?z+' '+f1(k)+'km':''}).filter(Boolean).join('・')+'）'}};
      ed.querySelector('#ed_save').onclick=()=>{const kind=ed.querySelector('#ed_kind').value;const ps=parseSeg(edTxt.value);const old=x.zones?x.zones:[];W8().edits[x.i]={title:ed.querySelector('#ed_title').value,txt:ps?partsTxt({parts:ps}):edTxt.value,km:ps?total(ps):(parseFloat(edKm.value)||0),kind,zones:kind==='R'?[]:(ps?[...new Set(ps.map(q=>q[0]))]:(old.length?old:['E'])),countKm:true};save();openEditor=null;render()};
      ed.querySelector('#ed_rest').onclick=()=>{W8().edits[x.i]={title:'休養',txt:'完全休養',km:0,kind:'R',zones:[],memo:'休養も練習の一部（ダニエルズ）',countKm:true};save();openEditor=null;render()};
      ed.querySelector('#ed_clear').onclick=()=>{delete W8().edits[x.i];save();openEditor=null;render()};
    }
  });
  const sumKm=r1(days.reduce((a,x)=>a+(x.countKm===false?0:(+x.km||0)),0));const diff=r1(sumKm-km);
  const d1=days.find(x=>x.kind==='Q1'),d2=days.find(x=>x.kind==='Q2');
  $('sum').innerHTML='<span>合計 <b class="num">'+f1(sumKm)+'km</b>'+(Math.abs(diff)>=1?'（目標と <span class="warn num">'+(diff>0?'+':'')+f1(diff)+'km</span>）':'')+(days.some(x=>x.kind==='RACE')?'＋レース':'')+'</span><span>Q1 <b class="num">'+(d1?f1(d1.km):'-')+'</b> ／ Q2 <b class="num">'+(d2?f1(d2.km):'-')+'</b> km</span><span>走る日 <b class="num">'+days.filter(x=>x.km>0).length+'</b>日</span>';
  {const q=Z();$('paceBar').innerHTML='<span class="note">VDOT <b class="num">'+TV.v+'</b>'+(S.auto?'（'+TV.lb+'）':'')+'</span><span><span class="pill p-E">E</span> <b class="num">'+q.eP+'</b></span><span><span class="pill p-M">M</span> <b class="num">'+q.mP+'</b></span><span><span class="pill p-T">T</span> <b class="num">'+q.tP+'</b></span><span class="note">/km</span>'}
  // library
  const lib=$('lib');lib.innerHTML='';
  const mk=(op,slot)=>{const d=document.createElement('div');d.className='opt';
    d.innerHTML='<div class="h"><b><span class="pill p-'+op.type+'">'+op.type+'</span> '+op.name+'</b><span class="num">'+f1(total(op.parts))+'km</span></div><p>'+partsTxt(op)+'</p><div class="meta">'+op.memo+'</div>';
    const btn=document.createElement('button');btn.type='button';btn.className='btn ghost';btn.textContent=slot==='q1'?'Q1にする':'Q2にする';
    const cur=slot==='q1'?q1===op.id:q2===op.id;if(cur){btn.textContent='選択中';btn.disabled=true}
    if(raceOrRec)btn.disabled=true;
    btn.onclick=()=>{const w=W8();if(slot==='q1'){w.q1=op.id;delete w.edits[S.q1Day]}else{w.q2=op.id;delete w.edits[S.q2Day]}if(!S.auto){if(slot==='q1')S.q1=op.id;else S.q2=op.id}save();render()};
    const r=document.createElement('div');r.className='row';r.appendChild(btn);d.appendChild(r);lib.appendChild(d)};
  const h1=document.createElement('p');h1.className='note';h1.innerHTML='<b>Q1（ロング走）</b>';lib.appendChild(h1);q1Options(km).forEach(x=>mk(x,'q1'));
  const h2=document.createElement('p');h2.className='note';h2.innerHTML='<b>Q2（T）</b>';lib.appendChild(h2);q2Options(km).forEach(x=>mk(x,'q2'));
  // settings
  ['cp','mPct','vRace','vGoal','tp3','tp2','tp1','mCap','tCap'].forEach(k=>{$('s_'+k).value=k==='cp'?(S.cp||''):S[k]});
  {const b=baseV();const vs=[['初期6週',b],['中期6週',Math.round((b+1)*10)/10],['最終期6週',Math.round((b+2)*10)/10]];$('vdotNote').innerHTML='練習に使うVDOTとペース（/km）'+(S.auto?'。この週は'+TV.lb+'・'+TV.v:'')+'<table class="ptab"><thead><tr><th></th><th>VDOT</th><th>E</th><th>M</th><th>T</th></tr></thead><tbody>'+vs.map(x=>{const q=pz(x[1]);return '<tr><td>'+x[0]+'</td><td class="num">'+x[1]+'</td><td class="num">'+q.e+'</td><td class="num">'+q.m+'</td><td class="num">'+q.t+'</td></tr>'}).join('')+'</tbody></table>'}
  $('s_sunStart').value=S.sunStart?'1':'0';
  ['q1Day','q2Day','restDay'].forEach(k=>{$('s_'+k).innerHTML=DAYS.map((d,i)=>'<option value="'+i+'"'+(S[k]===i?' selected':'')+'>'+d+'曜日</option>').join('')});
  renderPlan();renderStatus();
}


/* ---------- 全体のグラフ・今週のチェック・ペースと上限（表示だけ。計算は上の buildWeek をそのまま使う） ---------- */
const PH={'準備期':'準備','基礎期':'基礎','強化期':'強化','ピーク期':'ピーク','テーパー':'テーパー','レース週':'レース','レース後':'回復'};
function dayZones(x){if(x.kind==='RACE'||x.countKm===false||!(+x.km))return{};
  let ps=null;if(!x.edited&&x.parts)ps=x.parts;else{ps=parseSeg(x.txt);if(!ps)ps=[[(x.zones&&x.zones[0])||'E',+x.km]]}
  const o={};ps.forEach(q=>{o[q[0]]=(o[q[0]]||0)+q[1]});return o}
function weekData(){const {n,p,km,pct}=weekSetup();const days=buildWeek();const z={E:0,M:0,T:0};let mMax=0,tMax=0;
  days.forEach(x=>{const d=dayZones(x);['E','M','T'].forEach(k=>{z[k]+=d[k]||0});mMax=Math.max(mMax,d.M||0);tMax=Math.max(tMax,d.T||0)});
  return {n,p,km,pct,days,z,mMax,tMax}}
function renderPlan(){
  const keep=weekOffset;
  // 今週から見たレースまでの週数
  weekOffset=0;const n0=S.auto?weeksToRace():null;
  const box=$('plan');WP=null;WKS=null;
  if(!S.auto||n0==null||n0<1){box.hidden=true}else{
    box.hidden=false;const ws=[];
    for(let o=0;o<n0;o++){weekOffset=o;const w=weekData();w.o=o;ws.push(w)}
    WKS=ws;
    const cw=$('planChart').clientWidth||560,per=Math.max(16,Math.min(36,(cw-36)/ws.length)),gap=per>=30?8:3,bw=per-gap,narrow=per<32,x0=30,top=26,h=150,y0=top+h,maxKm=Math.max(...ws.map(w=>Math.max(w.km,w.z.E+w.z.M+w.z.T)),1),sc=h/maxKm;
    const W=x0+ws.length*(bw+gap)+4;let g='';
    const step=maxKm>120?50:maxKm>60?25:10;
    for(let v=0;v<=maxKm;v+=step){const y=y0-v*sc;g+='<line x1="'+(x0-4)+'" x2="'+W+'" y1="'+y+'" y2="'+y+'" class="gl"/><text x="'+(x0-8)+'" y="'+(y+4)+'" text-anchor="end" class="ax">'+v+'</text>'}
    let prev=null,ps=0;const segs=[];
    ws.forEach((w,i)=>{const x=x0+i*(bw+gap);let y=y0;
      g+='<g class="wk'+(w.o===keep?' sel':'')+'" data-wo="'+w.o+'"><rect class="hit" x="'+(x-gap/2)+'" y="0" width="'+(bw+gap)+'" height="'+(y0+40)+'"/>';
      [['E','be'],['M','bm'],['T','bt']].forEach(([k,c])=>{const v=w.z[k];if(v>0){g+='<rect class="'+c+'" x="'+x+'" y="'+(y-v*sc)+'" width="'+bw+'" height="'+(v*sc)+'"/>';y-=v*sc}});
      const ty=y0-w.km*sc;g+='<line class="tg" x1="'+(x-3)+'" x2="'+(x+bw+3)+'" y1="'+ty+'" y2="'+ty+'"/>';
      if(!narrow||i===0||w.pct!==ws[i-1].pct)g+='<text x="'+(x+bw/2)+'" y="'+(Math.min(ty,y)-6)+'" text-anchor="middle" class="pc'+(w.n===8?' rec8':'')+'">'+w.pct+(narrow?'':'%')+'</text>';
      g+='<text x="'+(x+bw/2)+'" y="'+(y0+14)+'" text-anchor="middle" class="ax">'+w.n+'</text></g>';
      const lb=w.p?PH[w.p.phase]||w.p.phase:'';if(lb!==prev){if(prev!==null)segs.push([ps,i-1,prev]);prev=lb;ps=i}});
    segs.push([ps,ws.length-1,prev]);
    segs.forEach(([a,b,l])=>{const xa=x0+a*(bw+gap),xb=x0+b*(bw+gap)+bw;g+='<line class="sg" x1="'+xa+'" x2="'+xb+'" y1="'+(y0+24)+'" y2="'+(y0+24)+'"/><text x="'+((xa+xb)/2)+'" y="'+(y0+39)+'" text-anchor="middle" class="sl">'+(narrow&&l==='レース'?'本番':l)+'</text>'});
    WP=weightPlan(ws);let extraH=0;
    if(WP){const wy0=y0+66,wh=30,lo=Math.min(...WP.t),hi=Math.max(...WP.t),rg=Math.max(hi-lo,0.5);
      const pts=WP.t.map((v,i)=>[x0+i*(bw+gap)+bw/2,wy0+wh-(v-lo)/rg*wh]);
      g+='<text x="'+(x0-8)+'" y="'+(wy0+wh/2+4)+'" text-anchor="end" class="ax">kg</text><polyline class="wl" points="'+pts.map(q=>q[0]+','+q[1]).join(' ')+'"/>';
      pts.forEach((q,i)=>{if(i===0||(i===WP.last+1&&i<pts.length-1)||i===pts.length-1){g+='<circle class="wd" cx="'+q[0]+'" cy="'+q[1]+'" r="2.5"/><text x="'+q[0]+'" y="'+(q[1]-6)+'" text-anchor="middle" class="ax wt">'+WP.t[i].toFixed(1)+'</text>'}});
      extraH=62}
    g+='<text x="'+(x0-8)+'" y="'+(y0+14)+'" text-anchor="end" class="ax">週前</text>'+(narrow?'<text x="'+(x0-8)+'" y="12" text-anchor="end" class="ax">%</text>':'');
    $('planChart').innerHTML='<svg viewBox="0 0 '+W+' '+(y0+46+extraH)+'" width="'+W+'" style="display:block" class="'+(narrow?'nr':'')+'" role="img" aria-label="レースまでの週ごとの距離">'+g+'</svg>';
    $('planChart').querySelectorAll('[data-wo]').forEach(el=>el.addEventListener('click',()=>{weekOffset=+el.dataset.wo;openEditor=null;render()}));
  }
  weekOffset=keep;
  // 今週のチェック（いま開いている週）
  const w=weekData(),q=Z(),km=w.km;const raceOrRec=w.p&&(w.p.race||w.p.recover);
  const sum=r1(w.z.E+w.z.M+w.z.T),mCap=r1(km*S.mCap/100),tCap=r1(km*S.tCap/100),lo=r1(km*.25),hi=r1(km*.30);
  const q1=w.days.find(x=>x.kind==='Q1');const lk=q1?+q1.km:0;
  const bar=(label,txt,v,mx,over)=>'<div class="ck'+(over?' over':'')+'"><div class="ckh"><span>'+label+'</span><span class="num">'+txt+'</span></div><div class="ckb"><i style="width:'+Math.min(100,mx?v/mx*100:0)+'%"></i></div></div>';
  let h=bar('合計 / 目標',f1(sum)+' / '+km+'km',sum,km,sum-km>=1);
  if(!raceOrRec){
    h+=bar('ロング走（Q1）',f1(lk)+'km＝'+(km?Math.round(lk/km*100):0)+'%（25〜30%）',lk,hi,lk>hi+0.05);
    h+=bar('M（1回）',f1(w.mMax)+' / '+f1(mCap)+'km',w.mMax,mCap,w.mMax>mCap+0.05);
    h+=bar('T（1回）',f1(w.tMax)+' / '+f1(tCap)+'km',w.tMax,tCap,w.tMax>tCap+0.05);
  }
  $('check').innerHTML=h+'<p class="note">上限はダニエルズの考え方：Mは1回で週間距離の'+S.mCap+'%、Tは1回で'+S.tCap+'%、ロング走は25〜30%（この週の目標'+km+'kmに対して）。超えたら赤で出ます。</p>';
  $('limits').innerHTML=[['E','p-E',(q.eW?q.eW+'W・':'')+q.eP+'/km','残りの距離'],['M','p-M',(q.mW?q.mW+'W・':'')+q.mP+'/km','1回 '+f1(mCap)+'kmまで'],['T','p-T',(q.tW?q.tW+'W・':'')+q.tP+'/km','1回 '+f1(tCap)+'kmまで'],['L','p-R','ロング走',f1(lo)+'〜'+f1(hi)+'km']].map(r=>'<div class="lim"><span class="pill '+r[1]+'">'+r[0]+'</span><span class="num">'+r[2]+'</span><span class="note">'+r[3]+'</span></div>').join('');
}

/* ---------- 上の帯（時期・頑張りどころ・減量）と設定の画面 ---------- */
let WP=null;
const LOSS=['準備期','基礎期','強化期'];
// 減量の目安（ダニエルズの本の数字ではない）：準備期〜強化期で減らし、ピーク期からはキープ。1週間の上限の目安は体重の0.5%
function weightPlan(ws){const wn=+S.wNow,wg=+S.wGoal;if(!(wn>0)||!(wg>0))return null;
  const need=r1(wn-wg),loss=ws.map(w=>!!(w.p&&LOSS.includes(w.p.phase))),L=loss.filter(Boolean).length;
  const rate=need>0&&L?need/L:0,cap=wn*0.005;let cur=wn;const t=ws.map((w,i)=>{const v=Math.round(cur*10)/10;if(loss[i]&&rate>0)cur=Math.max(wg,cur-rate);return v});
  let last=-1;loss.forEach((v,i)=>{if(v)last=i});return {now:wn,goal:wg,need,L,rate,cap,loss,t,last}}
function effortOf(n,p){if(!p)return null;if(p.race)return 'レース週';if(p.recover)return '回復の時期';if(n===8)return '抑える週（回復）';if(n<=3)return '量を減らす週';if(p.phase==='強化期'||p.phase==='ピーク期')return '頑張る時期';return 'ふつうに積む'}
const fmtT=t=>{t=Math.round(t);return Math.floor(t/3600)+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
let WKS=null;
function renderStatus(){
  const {n,p,km}=weekSetup();const r=parseISO(S.raceDate);const days=buildWeek();const mon=curMonday();
  const n0=(()=>{if(!r)return null;return Math.round((raceAnchor(r)-mondayOf(new Date()))/(7*DAY))+1})();
  if(!S.done)S.done={};
  // 細い帯
  $('stRace').innerHTML=!r?'レース日を設定してください':(n0>=1?'レースまで <b class="num">'+n0+'</b> 週・'+md(r):'レース '+md(r)+'（過ぎています）');
  const tags=[];if(S.auto&&p){tags.push('<span class="tg-ph">'+p.phase+'</span>');const e=effortOf(n,p);if(e&&e!==p.phase)tags.push('<span class="tg-ef'+(e==='頑張る時期'?' hard':'')+'">'+e+'</span>')}
  $('stTags').innerHTML=tags.join('');
  // 今日のカード：チェックと明日
  const vd=new Date(mon.getTime()+viewDay*DAY),vk=iso(vd),t=days[viewDay],dn=!!S.done[vk];
  const tc=$('today');const ck=document.createElement('button');ck.type='button';ck.className='dchk'+(dn?' on':'');ck.setAttribute('aria-pressed',dn);ck.setAttribute('aria-label',dn?'チェックを外す':'走ったらチェック');ck.textContent='✓';
  ck.onclick=()=>{if(S.done[vk])delete S.done[vk];else S.done[vk]={km:(t.countKm===false||t.kind==='R')?0:+t.km||0,k:t.kind};save();render()};
  const top=tc.querySelector('.today-top');if(top)top.insertBefore(ck,top.lastElementChild);
  const nd=viewDay<6?days[viewDay+1]:null;if(nd){const p2=document.createElement('p');p2.className='note tmr';p2.textContent='明日：'+nd.title.replace(/^Q[12]：/,'')+(+nd.km?' '+f1(nd.km)+'km':'');(tc.querySelector('.t-foot')||tc).appendChild(p2)}
  // 今週：進み具合・7マス・箇条書き
  let dkm=0;days.forEach((x,i)=>{const o=S.done[iso(new Date(mon.getTime()+i*DAY))];if(o)dkm+=o.km});
  $('wkProg').innerHTML='<div class="wp-h"><span>チェック済み</span><span class="num"><b>'+f1(dkm)+'</b> / '+km+'km</span></div><div class="ckb"><i style="width:'+Math.min(100,km?dkm/km*100:0)+'%"></i></div>';
  $('strip').innerHTML=days.map((x,i)=>{const k=iso(new Date(mon.getTime()+i*DAY)),lb=x.kind==='R'?'休':x.kind==='RACE'?'本番':x.kind;
    return '<button type="button" class="sc'+(x.kind==='Q1'||x.kind==='Q2'?' q':'')+(x.kind==='RACE'?' rc':'')+(i===viewDay?' sel':'')+(weekOffset===0&&i===todayIdx()?' now':'')+(S.done[k]?' done':'')+'" data-di="'+i+'"><span class="sd">'+x.d+'</span><span class="sk">'+lb+'</span><span class="sm num">'+(x.kind==='RACE'?'':(+x.km?f1(x.km):'–'))+'</span>'+(S.done[k]?'<span class="sv">✓</span>':'')+'</button>'}).join('');
  $('strip').querySelectorAll('[data-di]').forEach(b=>b.onclick=()=>{viewDay=+b.dataset.di;openEditor=null;render()});
  const li=[],nm=t=>String(t||'').replace(/^Q[12]：/,'');
  days.filter(x=>x.kind==='Q1'||x.kind==='Q2').forEach(x=>li.push(['<span class="pill p-Q">'+x.kind+'</span>',x.d+'　'+nm(x.title),f1(x.km)+'km']));
  const es=days.filter(x=>x.kind==='E'&&+x.km>0);
  if(es.length){const ks=es.map(x=>+x.km),lo=Math.min(...ks),hi=Math.max(...ks);li.push(['<span class="pill p-E">E</span>','ジョグ '+es.length+'日',(lo===hi?f1(lo):f1(lo)+'〜'+f1(hi))+'km'])}
  const rs=days.filter(x=>x.kind==='R');if(rs.length)li.push(['<span class="pill p-R">休</span>','休養 '+rs.map(x=>x.d).join('・'),'']);
  const rc=days.find(x=>x.kind==='RACE');if(rc)li.push(['<span class="pill p-RACE">本番</span>','レース '+rc.d,'42.195km']);
  $('stNote').innerHTML='<ul class="st-list">'+li.map(r=>'<li>'+r[0]+'<span>'+r[1]+'</span><b class="num">'+r[2]+'</b></li>').join('')+'</ul>';
  // 見通し
  const o=[];const base=mondayOf(new Date());const wd=i=>md(new Date(base.getTime()+i*7*DAY));
  if(S.auto&&WKS&&weekOffset>=0&&weekOffset<WKS.length){const ph=WKS[weekOffset].p.phase;let a=weekOffset,b=weekOffset;while(a>0&&WKS[a-1].p.phase===ph)a--;while(b<WKS.length-1&&WKS[b+1].p.phase===ph)b++;
    let line=ph+' '+(weekOffset-a+1)+'/'+(b-a+1)+'週目';if(b+1<WKS.length)line+='　次は'+WKS[b+1].p.phase+'（'+wd(b+1)+'〜）';o.push(['時期',line]);
    const ms=[];WKS.forEach((w,i)=>{if(i<=weekOffset)return;if(w.p.phase==='ピーク期'&&WKS[i-1]&&WKS[i-1].p.phase!=='ピーク期')ms.push([i,'ピーク期に入る']);if(w.n===6)ms.push([i,'Mがいちばん長い週（M '+f1(w.mMax)+'km）']);if(w.n===3)ms.push([i,'テーパーに入る']);if(w.n===1)ms.push([i,'レース週'])});
    if(ms.length)o.push(['次の山場',(ms[0][0]-weekOffset)+'週後（'+wd(ms[0][0])+'〜）'+ms[0][1]])}
  const dv=Object.values(S.done);if(dv.length){const tk=dv.reduce((a,x)=>a+(+x.km||0),0),tq=dv.filter(x=>x.k==='Q1'||x.k==='Q2').length;o.push(['ここまで',dv.length+'日・'+f1(tk)+'km・Q '+tq+'回'])}
  const tN=S.vRace?fmtT(timeFor(42195,S.vRace)):'',tG=S.vGoal?fmtT(timeFor(42195,S.vGoal)):'';
  let h='<div class="hh">見通し</div><ul class="ol">'+o.map(r=>'<li><span>'+r[0]+'</span><span>'+r[1]+'</span></li>').join('')+'</ul>';
  h+='<div class="tiles"><div class="tile"><span>今の実力・VDOT '+S.vRace+'</span><b class="num">'+tN+'</b></div><div class="tile"><span>本番の目標・VDOT '+S.vGoal+'</span><b class="num">'+tG+'</b></div>';
  if(WP){const inLoss=weekOffset>=0&&weekOffset<WP.loss.length&&WP.loss[weekOffset];let w='';
    if(WP.need<=0)w='目標に届いています。体重キープ';else if(!WP.L)w='減量する時期は過ぎています。体重キープ';
    else{const end=new Date(base.getTime()+((WP.last+1)*7-1)*DAY);w=(inLoss?'−'+WP.rate.toFixed(2)+'kg/週・':'この週は体重キープ・')+md(end)+'までに目標'}
    if(p&&p.race)w='体重キープ（カーボで少し増えてもいい）';
    h+='<div class="tile wide"><span>体重</span><b class="num">'+WP.now.toFixed(1)+' → '+WP.goal.toFixed(1)+'kg</b><small>'+w+'</small>'+(WP.rate>WP.cap+1e-9&&WP.need>0&&WP.L&&inLoss?'<small class="warn">1週間 '+WP.rate.toFixed(2)+'kg は速すぎます（目安は体重の0.5%＝'+WP.cap.toFixed(2)+'kg/週まで）</small>':'')+'</div>'}
  h+='</div><p class="note">タイムはダニエルズのVDOTからのフル換算。体重は目安（準備期〜強化期で減らし、ピーク期からはキープ）。</p>';
  $('outlook').innerHTML=h;
  $('peakKmView').value=S.peak;$('s_wNow').value=S.wNow||'';$('s_wGoal').value=S.wGoal||'';
}

/* ---------- events ---------- */
const root=document.getElementById('akm');
root.addEventListener('click',e=>{
  const k=e.target.closest('[data-pct]');if(k){setPct(+k.dataset.pct);return}
  if(e.target.id==='akm-autoKm'){delete W8().km;delete W8().pct;save();render()}
});
function setPct(v){if(S.auto){W8().pct=v;delete W8().km}else S.pct=v;W8().edits={};save();render()}
$('pctInput').addEventListener('change',e=>{const v=parseInt(e.target.value,10);if(v>=20&&v<=130)setPct(v)});
$('q1Sel').addEventListener('change',e=>{W8().q1=e.target.value;if(!S.auto)S.q1=e.target.value;delete W8().edits[S.q1Day];save();render()});
$('q2Sel').addEventListener('change',e=>{W8().q2=e.target.value;if(!S.auto)S.q2=e.target.value;delete W8().edits[S.q2Day];save();render()});
$('resetWeek').addEventListener('click',()=>{delete S.weeks[wkey()];save();openEditor=null;render()});
$('prevWeek').addEventListener('click',()=>{weekOffset--;openEditor=null;render()});
$('nextWeek').addEventListener('click',()=>{weekOffset++;openEditor=null;render()});
$('raceDate').addEventListener('change',e=>{S.raceDate=e.target.value;save();render()});
$('peakKm').addEventListener('change',e=>{const v=parseInt(e.target.value,10);if(v>=30&&v<=200){S.peak=v;save();render()}});
$('autoMode').addEventListener('change',e=>{S.auto=e.target.checked;save();render()});
['cp','mPct','vRace','vGoal','tp3','tp2','tp1','mCap','tCap'].forEach(k=>$('s_'+k).addEventListener('change',e=>{const v=k==='cp'?(parseFloat(e.target.value)||0):parseFloat(e.target.value);if(!isNaN(v)){S[k]=v;save();render();$('saveNote').textContent='保存しました'}}));
let calcV=null;const calc=()=>{const sec=parseT($('c_time').value);const d=+$('c_dist').value;if(!sec){calcV=null;$('c_out').textContent='—';return}calcV=Math.round(vdotOf(d,sec)*10)/10;$('c_out').textContent=showT(sec)+' → VDOT '+calcV+'（フル換算 '+(()=>{const t=Math.round(timeFor(42195,calcV));return Math.floor(t/3600)+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')})()+'）'};
$('c_time').addEventListener('input',calc);$('c_dist').addEventListener('change',calc);
$('c_toSpeed').addEventListener('click',()=>{if(calcV){S.vRace=calcV;save();render();$('saveNote').textContent='直近のレースのVDOTを更新しました'}});
$('c_toMara').addEventListener('click',()=>{if(calcV){S.vGoal=calcV;save();render();$('saveNote').textContent='予想VDOTを更新しました'}});
$('s_sunStart').addEventListener('change',e=>{const v=e.target.value==='1';if(v===S.sunStart)return;const sh=v?1:6;S.q1Day=(S.q1Day+sh)%7;S.q2Day=(S.q2Day+sh)%7;S.restDay=(S.restDay+sh)%7;S.sunStart=v;DAYS=v?DAYS_SUN:DAYS_MON;S.weeks={};viewDay=todayIdx();save();render();$('saveNote').textContent='保存しました'});
['q1Day','q2Day','restDay'].forEach(k=>$('s_'+k).addEventListener('change',e=>{S[k]=+e.target.value;S.weeks={};save();render();$('saveNote').textContent='保存しました'}));
$('resetAll').addEventListener('click',()=>{S=JSON.parse(JSON.stringify(DEF));DAYS=DAYS_SUN;save();openEditor=null;weekOffset=0;viewDay=todayIdx();render();$('saveNote').textContent='初期値に戻しました'});

const dlg=$('settings');
$('openSet').addEventListener('click',()=>{try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}});
$('closeSet').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
['wNow','wGoal'].forEach(k=>$('s_'+k).addEventListener('change',e=>{const v=parseFloat(e.target.value);S[k]=v>0?v:0;save();render();$('saveNote').textContent='保存しました'}));

const firstRun=(()=>{try{return localStorage.getItem(KEY)===null}catch(e){return false}})();
const fd=$('first');let fV=null;
const fCalc=()=>{const sec=parseT($('f_time').value),d=+$('f_dist').value;fV=sec?Math.round(vdotOf(d,sec)*10)/10:null;$('f_out').textContent=fV?showT(sec)+' → VDOT '+fV+'（フル換算 '+fmtT(timeFor(42195,fV))+'）':'タイムからVDOTを出します'};
$('f_time').addEventListener('input',fCalc);$('f_dist').addEventListener('change',fCalc);
$('f_go').addEventListener('click',()=>{const rd=$('f_race').value,pk=parseInt($('f_peak').value,10),cp=parseFloat($('f_cp').value)||0;
  if(!parseISO(rd)||!fV||!(pk>=30&&pk<=200)){$('f_err').textContent='レース日・タイム・距離（30〜200km）を入れてください';return}
  S=JSON.parse(JSON.stringify(DEF));S.raceDate=rd;S.vRace=fV;S.vGoal=fV;S.peak=pk;S.cp=cp;S.done={};DAYS=DAYS_SUN;weekOffset=0;viewDay=todayIdx();save();fd.close();render()});
$('f_skip').addEventListener('click',()=>{save();fd.close()});
if(firstRun){try{fd.showModal()}catch(e){fd.setAttribute('open','')}}
render();
let rsz;window.addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(renderPlan,150)});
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

