/* ---------------- 상태 ---------------- */
const KEY='capsule_chronicle_v5';
const defSet=()=>({bgm:.5,sfx:.8,speed:1,dmg:true,shake:true,theme:'auto',diff:1});
function defaults(){const gear={};JOB_KEYS.forEach(j=>gear[j]={});return{gold:300,gems:60,items:[],gear,owned:{soldier_1:1,archer_1:1,mage_1:1,priest_1:1,rogue_1:1},bag:[],relics:{drum:1},requip:['drum'],uid:1,best:0,sel:1,run:null,up:UP0(),daily:{d:'',free:0,ad:0},seen:{},set:defSet(),started:false}}
let S=load();
function load(){try{const r=localStorage.getItem(KEY);if(r){const o=Object.assign(defaults(),JSON.parse(r));o.set=Object.assign(defSet(),o.set);o.up=Object.assign(UP0(),o.up);o.relics=o.relics||{};o.requip=o.requip||[];JOB_KEYS.forEach(j=>{o.gear[j]=o.gear[j]||{}});o.owned=Object.assign({soldier_1:1,archer_1:1,mage_1:1,priest_1:1,rogue_1:1},o.owned);return o}}catch(e){}return defaults()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const itemById=id=>S.items.find(i=>i.id===id);
/* ---------------- 캐릭터 도감 / 장비 장착 / 합성 제한 ---------------- */
/* 전직 단계: 합성 전직은 1→2→4→7→10 (견습·1차·2차·3차·4차)으로 한 계단씩, 능력치는 계단(RK) + 원정 강화(lv)로 계산 */
const NT=t=>t<2?2:t<4?4:t<7?7:10,RK=t=>t>=10?4:t>=7?3:t>=4?2:t>=2?1:0,RKN=['견습','1차 전직','2차 전직','3차 전직','4차 전직'];
const skmU=u=>{const s=RK(u.tier)+(u.lv||0);return 1+(s>=3?.2:0)+(s>=6?.25:0)+(s>=9?.35:0)};
const stageOfTier=t=>t>=10?10:t>=7?7:t>=4?4:t>=2?2:1;
const STAGE_MAX={1:1,2:3,4:6,7:9,10:10};
const STORY_REWARD={};const STORY_REWARD_OLD={1:'soldier_2A',2:'archer_2B',3:'mage_2A',4:'priest_2A',5:'rogue_2B',6:'soldier_2B',7:'archer_2A',8:'mage_2B',9:'priest_2B',10:'rogue_2A',12:'soldier_4A',15:'priest_4A',18:'mage_4A',21:'archer_4B',24:'rogue_4B',27:'soldier_4B',30:'priest_4B'};
const CLIST=[],CLS={};
(function(){const add=c=>{CLIST.push(c);CLS[c.id]=c};
  for(const j of JOB_KEYS){add({id:j+'_1',job:j,tier:1,path:'',stage:1,name:TREE[j].r1,grade:0});
    for(const p of['A','B'])[2,4,7,10].forEach((stg,i)=>add({id:j+'_'+stg+p,job:j,tier:stg,path:p,stage:stg,name:TREE[j][p].st[i],grade:[1,2,3,3][i]}))}
  for(const k of Object.keys(HYB)){const[a,b]=k.split('+');[2,6].forEach((stg,i)=>add({id:a+'_'+b+'_'+stg,job:a,job2:b,tier:stg,path:'',stage:stg,name:HYB[k].n[i],grade:i?3:2}))}})();
const isOwned=id=>!!S.owned[id];
const nameOfClass=id=>CLS[id]?CLS[id].name:id;
const rarBetter=(a,b)=>b.r-a.r||b.lv-a.lv||b.st-a.st;
const WNAME={soldier:['장검','롱소드'],archer:['단궁','장궁'],mage:['마법봉','수정 지팡이'],priest:['성구','메이스'],rogue:['단검','쌍단검'],astro:['별자리 지팡이','천구의']};
const EQK={weapon:{soldier:'sword',archer:'bow',mage:'staff',priest:'mace',rogue:'dagger',astro:'astrostaff'},helm:{'투구':'helmet','머리띠':'helmet','두건':'helmet'},armor:{'판금갑옷':'plate','로브':'robe','가죽옷':'leather','방패':'shield','사슬갑옷':'helmet'},acc:{'반지':'ring','목걸이':'necklace','부적':'amulet','허리띠':'belt','귀걸이':'earring'}};
function itemKey(it){if(!it)return'';if(it.slot==='weapon')return'equip_'+(EQK.weapon[it.cls]||'sword');const m=EQK[it.slot]||{};for(const b in m)if(it.name&&it.name.endsWith(b))return'equip_'+m[b];return''}
function itemIco(it){const k=itemKey(it);return k&&ASSET[k]?`<img class="ici" src="${ASSET[k].url}" alt="">`:it.ico}
const WICO={soldier:'🗡️',archer:'🏹',mage:'🪄',priest:'🔨',rogue:'🔪',astro:'🔭'};
function clampClass(job,t){const sg=stageOfTier(t);return sg<2?{tier:1,path:''}:{tier:Math.min(t,STAGE_MAX[sg]),path:pick(['A','B'])}}
function clampClassOld(job,t){let stg=stageOfTier(t);while(stg>=2){const ps=['A','B'].filter(p=>S.owned[job+'_'+stg+p]);if(ps.length)return{tier:Math.min(t,STAGE_MAX[stg]),path:pick(ps)};stg=stg===10?7:stg===7?4:stg===4?2:1}return{tier:1,path:''}}
function resultIds(a,b,type){if(type==='star')return[];const nt=NT(a.tier);
  if(type==='hybrid'){const[j1,j2]=[a.job,b.job].sort((x,y)=>JOB_KEYS.indexOf(x)-JOB_KEYS.indexOf(y));return[j1+'_'+j2+'_'+(nt>=6?6:2)]}
  if(a.job2)return nt===6?[a.job+'_'+a.job2+'_6']:[];
  if(stageOfTier(nt)===stageOfTier(a.tier))return[];
  if(a.tier===1)return['A','B'].map(p=>a.job+'_2'+p);
  return[a.job+'_'+stageOfTier(nt)+a.path]}
function evoInfo(u){const out=[],st=u.star||1;
  if(st<3){out.push({t:st===1?'같은 영웅 1성과 합성':'같은 영웅 1성·2성과 합성',n:'★'+(st+1===2&&st===1?2:3)+'성으로 상승',own:true});if(st===1)out.push({t:'같은 영웅 2성과 합성',n:'★3성으로 상승',own:true});return out}
  if(u.tier>=10)return out;const nt=NT(u.tier),ids=resultIds(u,u,'rank');
  if(!ids.length)out.push({t:'같은 직업 3성 합성',n:className(u.job,u.path,nt)+' (같은 계열)',own:true});
  else ids.forEach(id=>out.push({t:u.tier===1?'같은 직업 3성 합성 (계통 선택)':'같은 직업 3성 합성',n:nameOfClass(id),own:true}));
  if(!u.job2&&!JOBS[u.job].sup&&u.tier===1)FIGHT_KEYS.filter(j=>j!==u.job).forEach(j=>{const[a,b]=[u.job,j].sort((x,y)=>JOB_KEYS.indexOf(x)-JOB_KEYS.indexOf(y)),id=a+'_'+b+'_'+(nt>=6?6:2);out.push({t:JOBS[j].name+' 3성과 합성',n:nameOfClass(id),own:true})});
  return out}
function eqItems(u){return EQS.map(k=>itemById((u.eq||{})[k])).filter(Boolean)}
const weaponOk=(u,it)=>it.slot!=='weapon'||u.job===it.cls||u.job2===it.cls;
const unitAny=id=>(S.run&&S.run.units.find(u=>u.id===id))||S.bag.find(u=>u.id===id);
const ownerName=id=>{const u=unitAny(id);return u?unitName(u):''};
function equipUnit(u,it){if(!weaponOk(u,it))return false;if(it.on){const o=unitAny(it.on);if(o&&o.eq&&o.eq[it.slot]===it.id)delete o.eq[it.slot]}u.eq=u.eq||{};const old=itemById(u.eq[it.slot]);if(old)old.on='';u.eq[it.slot]=it.id;it.on=u.id;return true}
function unequipUnit(u,slot){const it=itemById((u.eq||{})[slot]);if(it)it.on='';if(u.eq)delete u.eq[slot]}
function detachAll(){S.items.forEach(i=>i.on='')}
/* 장비는 원정(스테이지) 단위 — 새 스테이지를 시작하거나 원정이 끝나면 모두 사라집니다 */
function resetRunItems(){S.items=[]}
function inheritEq(a,b,nu){const cand=[...eqItems(a),...eqItems(b)];nu.eq={};
  for(const slot of EQS){const c=cand.filter(i=>i.slot===slot&&weaponOk(nu,i)).sort(rarBetter);if(c.length){nu.eq[slot]=c[0].id;c[0].on=nu.id}}
  let det=0;for(const it of cand)if(nu.eq[it.slot]!==it.id){it.on='';det++}return det}
function autoEquipAll(){const us=S.run?S.run.units.filter(u=>u.pos==='f').sort((a,b)=>stats(b).pw-stats(a).pw):[];
  for(const slot of EQS)for(const u of us){const cur=itemById((u.eq||{})[slot]);const pool=S.items.filter(i=>i.slot===slot&&!i.on&&weaponOk(u,i)).sort(rarBetter);const best=pool[0];if(best&&(!cur||rarBetter(cur,best)>0))equipUnit(u,best)}}
function charGacha(n){const res=[];
  for(let i=0;i<n;i++){const locked=CLIST.filter(c=>c.grade>=1&&!isOwned(c.id));if(!locked.length){S.gems+=15;res.push(null);continue}
    const x=Math.random()*100,g=x<60?1:x<88?2:3;let pool=locked.filter(c=>c.grade===g);if(!pool.length)pool=locked;const c=pick(pool);S.owned[c.id]=1;res.push(c)}
  save();sfx('open');setTimeout(()=>sfx('g'+Math.max(0,...res.map(c=>c?c.grade:0))),200);
  openModal(`<h2 class="hd" style="text-align:center">캐릭터 해금</h2><div class="grid3" ${n===1?'style="grid-template-columns:1fr;max-width:150px;margin:0 auto"':''}>${res.map((c,i)=>c?`<div class="hc reveal" style="--gc:${GR[c.grade].c};animation-delay:${i*.08}s"><span class="tr">${GR[c.grade].n}</span>${hcv(c.job,c.tier,c.path,78,c.job2||'')}<b>${c.name}</b><span class="dim" style="font-size:10px">${c.job2?'복합':TREE[c.job][c.path].n+'계'}</span></div>`:'<div class="hc dim" style="padding:20px 6px;font-size:11px">모두 보유<br>💎 +15</div>').join('')}</div><button class="btn" style="width:100%;margin-top:12px" data-act="shopok">확인</button>`);if(res.some(c=>c&&c.grade>=3))setTimeout(()=>domFx('legend_reveal',document.querySelector('#mroot .sheet'),240,1),120)}

const unitName=u=>u.job2?HYB[u.job+'+'+u.job2].n[u.tier>=6?1:0]+' '+ROMAN[u.tier]:className(u.job,u.path,u.tier);
const skm=t=>1+(t>=4?.2:0)+(t>=7?.25:0)+(t>=10?.35:0);
function itemVal(it){const rm=RAR[it.r].m,q=1+it.lv*.25;
  if(it.slot==='weapon')return{atkP:8*rm*q};if(it.slot==='armor')return{hpP:10*rm*q,defP:10*rm*q};if(it.slot==='helm')return{hpP:9*rm*q,dodge:Math.min(15,1.5*rm)};
  return{crit:Math.min(40,3*rm*(1+it.lv*.1)),cdr:Math.min(30,2*rm*(1+it.lv*.1))}}
/* 별빛 공명: 소환 단계는 4스테이지마다 오르므로, 그 사이 스테이지마다 영웅 능력치를 조금씩 올려 난이도 벽(5·10·15…)을 완만하게 만듭니다 */
const resLv=()=>{if(!S.run)return 0;const st=S.run.stage;return st>CFG.tierEvery*7?Math.min(st-CFG.tierEvery*7-1,3):(st-1)%CFG.tierEvery},resM=()=>Math.pow(CFG.resGrowth,resLv());
function stats(u){const tm=Math.pow(CFG.tierGrowth,RK(u.tier)+(u.lv||0)),sm=STAR_M[(u.star||1)-1],gm=gmOf(u),gs=[u.job].concat(u.job2?[u.job2]:[]),n=gs.length,hb=u.job2?1.12:1;
  const av=f=>gs.reduce((a,k)=>a+JOBS[k][f],0)/n,spd0=av('spd');
  let hp=av('hp')*tm*sm*gm*hb,atk=av('atk')*tm*sm*gm*hb,def=av('def')*tm*sm*gm*hb,spd=spd0,crit=5,cdr=0,hP=0,aP=0,dP=0;
  const x={critD:0,ls:0,dodge:0,dr:0,skP:0,healP:0,shP:0,spdP:0};
  const addV=(v,k=1)=>{for(const q in v){if(q==='crit')crit+=v[q]*k;else if(q==='cdr')cdr+=v[q]*k;else x[q]=(x[q]||0)+v[q]*k}};
  const pf=u.path&&PROF[u.job]&&PROF[u.job][u.path],pn=promoN(u.tier);
  if(pf){const m=pf.m;hp*=m.hp||1;atk*=m.atk||1;def*=m.def||1;spd*=m.spd||1;addV(pf.per,pn)}
  else if(u.job2){addV({crit:2,cdr:3},pn)}
  for(const t of(u.tr||[]))if(TRAITS[t])addV(TRAITS[t].v);
  const fg=typeof relicLv==='function'&&relicLv('forge')?1.1+.05*relicLv('forge'):1;for(const it of eqItems(u)){const v0=itemVal(it),v={};for(const q in v0)v[q]=v0[q]*fg;aP+=v.atkP||0;hP+=v.hpP||0;dP+=v.defP||0;crit+=v.crit||0;cdr+=v.cdr||0;x.dodge+=v.dodge||0}
  const rs=resM()*Math.pow(1.03,S.up.star||0);hp*=(1+hP/100)*rs;atk*=(1+aP/100)*rs;def*=(1+dP/100)*rs;hp*=1+S.up.hp*.05;atk*=1+S.up.atk*.05;def*=1+S.up.def*.05;spd*=(1+S.up.spd*.03)*(1+x.spdP);crit+=S.up.crit*2;
  crit=Math.min(crit,80);cdr=Math.min(cdr,50);x.dodge=Math.min(x.dodge,40);x.dr=Math.min(x.dr,.5);x.ls=Math.min(x.ls,.4);
  const cdm=1.6+x.critD,off=(1+crit/100*(cdm-1))*(spd/spd0)*(1+x.skP*.4)*(1+cdr/250),dfn=(1/(1-x.dr))*(1/(1-x.dodge/100))*(1+x.ls*1.2)*(1+x.shP*.6)*(1+Math.max(-.5,x.healP)*(u.job==='priest'?.3:0));
  return{hp,atk,def,spd,crit,cdr,critD:x.critD,ls:x.ls,dodge:x.dodge,dr:x.dr,skP:x.skP,healP:x.healP,shP:x.shP,pw:Math.round((hp/6+def*2)*dfn+atk*3*off)}}
/* 능력치 표 (전직 미리보기 · 영웅 정보) */
const STROW=[['hp','체력','icon_stat_health',v=>fmt(v)],['atk','공격','icon_stat_attack',v=>fmt(v)],['def','방어','icon_stat_defense',v=>fmt(v)],['spd','공속','icon_stat_speed',v=>v.toFixed(2)],['crit','치명','icon_stat_critical',v=>v.toFixed(0)+'%'],['critD','치명 피해','',v=>'+'+Math.round(v*100)+'%'],['cdr','쿨감','',v=>v.toFixed(0)+'%'],['ls','흡혈','',v=>Math.round(v*100)+'%'],['dodge','회피','',v=>v.toFixed(0)+'%'],['dr','피해 감소','',v=>Math.round(v*100)+'%'],['skP','스킬 피해','',v=>'+'+Math.round(v*100)+'%'],['healP','치유량','',v=>(v>=0?'+':'')+Math.round(v*100)+'%'],['shP','시작 보호막','',v=>Math.round(v*100)+'%']];
function statTable(s,s0,all,vs){return`<div class="stt">${STROW.filter(([k])=>all||['hp','atk','def','spd','crit'].includes(k)||Math.abs(s[k]||0)>1e-3||(s0&&Math.abs(s0[k]||0)>1e-3)).map(([k,n,ic,f])=>{const v=s[k]||0,o=s0?(s0[k]||0):null,d=o==null?0:v-o,rel=o?d/Math.abs(o):d;const cls=o==null||Math.abs(rel)<.005?'':d>0?'up':'dn';
  return`<div class="${cls}"><span>${ic&&ASSET[ic]?`<img class="sti2" src="${ASSET[ic].url}" alt="">`:''}${n}</span><b>${o!=null&&cls&&!vs?`<i>${f(o)}</i>→`:''}${f(v)}</b></div>`}).join('')}</div>`}
const traitHtml=u=>(u.tr||[]).filter(t=>TRAITS[t]).map(t=>`<span class="chip trait" data-tip="${qa('<b>'+TRAITS[t].n+'</b><br>'+TRAITS[t].d+'<br><span class=dim>SSR 특성 · 합성 시 계승</span>')}">${TRAITS[t].ico} ${TRAITS[t].n}</span>`).join('');
function skillName(u){const P=pskOf(u);if(P)return P.sk.n;const b=[u.job].concat(u.job2?[u.job2]:[]).map(k=>JOBS[k].sk.n).join(' / ');return u.tier>=10?b+' · 신':u.tier>=7?b+' · 극':u.tier>=4?b+' · 강':b}
function genItem(stage,minR=0,slot){
  const w=[60,25,10,4,1];let r=0,x=Math.random()*100,a=0;for(let i=0;i<5;i++){a+=w[i];if(x<a){r=i;break}}
  r=Math.max(r,minR);slot=slot||pick(EQS);
  if(slot==='weapon'){const cls=pick(S.run&&S.run.jobs?S.run.jobs.concat(['astro']):JOB_KEYS);return{id:S.uid++,slot,r,st:stage,lv:0,cls,name:IPRE[r]+' '+pick(WNAME[cls]),ico:WICO[cls],on:''}}
  return{id:S.uid++,slot,r,st:stage,lv:0,name:IPRE[r]+' '+pick(IBASE[slot]),ico:SLOT[slot].ico,on:''}}
function addItem(it){if(S.items.length>=CFG.itemMax){if(S.run)S.run.gold+=sellVal(it);else S.gold+=sellVal(it);return false}S.items.push(it);return true}
const sellVal=it=>Math.round(25*stG(it.st)*RAR[it.r].m*(1+it.lv*.3));
const enhCost=it=>Math.round(60*stG(it.st)*RAR[it.r].m*(1+it.lv*.5));
const ENH_RATE=[100,100,100,100,90,80,70,60,50,40,30,25,20,15,10];
function itemTxt(it){const v=itemVal(it);if(it.slot==='weapon')return'공격 +'+v.atkP.toFixed(0)+'% · '+JOBS[it.cls||'soldier'].name+'용';if(it.slot==='armor')return'체력·방어 +'+v.hpP.toFixed(0)+'%';if(it.slot==='helm')return'체력 +'+v.hpP.toFixed(0)+'% · 회피 +'+v.dodge.toFixed(1)+'%';return'치명 +'+v.crit.toFixed(1)+'% · 쿨감 +'+v.cdr.toFixed(1)+'%'}
function recPower(s){return Math.round(REC0*stG(s))}
const REC0=300;
function runPower(){return S.run?S.run.units.filter(u=>u.pos==='f').reduce((a,u)=>a+stats(u).pw,0):0}
