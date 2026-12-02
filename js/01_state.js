/* ---------------- 상태 ---------------- */
const KEY='capsule_chronicle_v5';
const defSet=()=>({bgm:.5,sfx:.8,speed:1,dmg:true,shake:true,theme:'auto',diff:1});
function defaults(){const gear={};JOB_KEYS.forEach(j=>gear[j]={});return{gold:300,gems:60,items:[],gear,owned:{soldier_1:1,archer_1:1,mage_1:1,priest_1:1,rogue_1:1},bag:[],relics:{drum:1},requip:['drum'],uid:1,best:0,sel:1,run:null,up:UP0(),daily:{d:'',free:0,ad:0},seen:{},set:defSet(),started:false}}
let S=load();
function load(){try{const r=localStorage.getItem(KEY);if(r){const o=Object.assign(defaults(),JSON.parse(r));o.set=Object.assign(defSet(),o.set);o.up=Object.assign(UP0(),o.up);o.relics=o.relics||{};o.requip=o.requip||[];JOB_KEYS.forEach(j=>{o.gear[j]=o.gear[j]||{}});o.owned=Object.assign({soldier_1:1,archer_1:1,mage_1:1,priest_1:1,rogue_1:1},o.owned);return o}}catch(e){}return defaults()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const itemById=id=>S.items.find(i=>i.id===id);
/* ---------------- 캐릭터 도감 / 장비 장착 / 합성 제한 ---------------- */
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
const WNAME={soldier:['장검','롱소드'],archer:['단궁','장궁'],mage:['마법봉','수정 지팡이'],priest:['성구','메이스'],rogue:['단검','쌍단검']};
const EQK={weapon:{soldier:'sword',archer:'bow',mage:'staff',priest:'mace',rogue:'dagger'},armor:{'판금갑옷':'plate','로브':'robe','가죽옷':'leather','사슬갑옷':'helmet'},acc:{'반지':'ring','목걸이':'necklace','부적':'amulet','귀걸이':'earring'}};
function itemKey(it){if(!it)return'';if(it.slot==='weapon')return'equip_'+(EQK.weapon[it.cls]||'sword');const m=EQK[it.slot]||{};for(const b in m)if(it.name&&it.name.endsWith(b))return'equip_'+m[b];return''}
function itemIco(it){const k=itemKey(it);return k&&ASSET[k]?`<img class="ici" src="${ASSET[k].url}" alt="">`:it.ico}
const WICO={soldier:'🗡️',archer:'🏹',mage:'🪄',priest:'🔨',rogue:'🔪'};
function clampClass(job,t){const sg=stageOfTier(t);return sg<2?{tier:1,path:''}:{tier:Math.min(t,STAGE_MAX[sg]),path:pick(['A','B'])}}
function clampClassOld(job,t){let stg=stageOfTier(t);while(stg>=2){const ps=['A','B'].filter(p=>S.owned[job+'_'+stg+p]);if(ps.length)return{tier:Math.min(t,STAGE_MAX[stg]),path:pick(ps)};stg=stg===10?7:stg===7?4:stg===4?2:1}return{tier:1,path:''}}
function resultIds(a,b,type){if(type==='star')return[];const nt=a.tier+1;
  if(type==='hybrid'){const[j1,j2]=[a.job,b.job].sort((x,y)=>JOB_KEYS.indexOf(x)-JOB_KEYS.indexOf(y));return[j1+'_'+j2+'_'+(nt>=6?6:2)]}
  if(a.job2)return nt===6?[a.job+'_'+a.job2+'_6']:[];
  if(stageOfTier(nt)===stageOfTier(a.tier))return[];
  if(a.tier===1)return['A','B'].map(p=>a.job+'_2'+p);
  return[a.job+'_'+stageOfTier(nt)+a.path]}
function evoInfo(u){const out=[],st=u.star||1;
  if(st<3){out.push({t:'같은 직업·같은 성급 합성',n:'★'+(st+1)+'성으로 상승',own:true});return out}
  if(u.tier>=10)return out;const nt=u.tier+1,ids=resultIds(u,u,'rank');
  if(!ids.length)out.push({t:'같은 직업 3성 합성',n:className(u.job,u.path,nt)+' (같은 계열)',own:true});
  else ids.forEach(id=>out.push({t:u.tier===1?'같은 직업 3성 합성 (계통 선택)':'같은 직업 3성 합성',n:nameOfClass(id),own:true}));
  if(!u.job2)JOB_KEYS.filter(j=>j!==u.job).forEach(j=>{const[a,b]=[u.job,j].sort((x,y)=>JOB_KEYS.indexOf(x)-JOB_KEYS.indexOf(y)),id=a+'_'+b+'_'+(nt>=6?6:2);out.push({t:JOBS[j].name+' 3성과 합성',n:nameOfClass(id),own:true})});
  return out}
function eqItems(u){return['weapon','armor','acc'].map(k=>itemById((u.eq||{})[k])).filter(Boolean)}
const weaponOk=(u,it)=>it.slot!=='weapon'||u.job===it.cls||u.job2===it.cls;
const unitAny=id=>(S.run&&S.run.units.find(u=>u.id===id))||S.bag.find(u=>u.id===id);
const ownerName=id=>{const u=unitAny(id);return u?unitName(u):''};
function equipUnit(u,it){if(!weaponOk(u,it))return false;if(it.on){const o=unitAny(it.on);if(o&&o.eq&&o.eq[it.slot]===it.id)delete o.eq[it.slot]}u.eq=u.eq||{};const old=itemById(u.eq[it.slot]);if(old)old.on='';u.eq[it.slot]=it.id;it.on=u.id;return true}
function unequipUnit(u,slot){const it=itemById((u.eq||{})[slot]);if(it)it.on='';if(u.eq)delete u.eq[slot]}
function detachAll(){S.items.forEach(i=>i.on='')}
function inheritEq(a,b,nu){const cand=[...eqItems(a),...eqItems(b)];nu.eq={};
  for(const slot of['weapon','armor','acc']){const c=cand.filter(i=>i.slot===slot&&weaponOk(nu,i)).sort(rarBetter);if(c.length){nu.eq[slot]=c[0].id;c[0].on=nu.id}}
  let det=0;for(const it of cand)if(nu.eq[it.slot]!==it.id){it.on='';det++}return det}
function autoEquipAll(){const us=S.run?S.run.units.filter(u=>u.pos==='f').sort((a,b)=>stats(b).pw-stats(a).pw):[];
  for(const slot of['weapon','armor','acc'])for(const u of us){const cur=itemById((u.eq||{})[slot]);const pool=S.items.filter(i=>i.slot===slot&&!i.on&&weaponOk(u,i)).sort(rarBetter);const best=pool[0];if(best&&(!cur||rarBetter(cur,best)>0))equipUnit(u,best)}}
function charGacha(n){const res=[];
  for(let i=0;i<n;i++){const locked=CLIST.filter(c=>c.grade>=1&&!isOwned(c.id));if(!locked.length){S.gems+=15;res.push(null);continue}
    const x=Math.random()*100,g=x<60?1:x<88?2:3;let pool=locked.filter(c=>c.grade===g);if(!pool.length)pool=locked;const c=pick(pool);S.owned[c.id]=1;res.push(c)}
  save();sfx('open');setTimeout(()=>sfx('g'+Math.max(0,...res.map(c=>c?c.grade:0))),200);
  openModal(`<h2 class="hd" style="text-align:center">캐릭터 해금</h2><div class="grid3" ${n===1?'style="grid-template-columns:1fr;max-width:150px;margin:0 auto"':''}>${res.map((c,i)=>c?`<div class="hc reveal" style="--gc:${GR[c.grade].c};animation-delay:${i*.08}s"><span class="tr">${GR[c.grade].n}</span>${hcv(c.job,c.tier,c.path,78,c.job2||'')}<b>${c.name}</b><span class="dim" style="font-size:10px">${c.job2?'복합':TREE[c.job][c.path].n+'계'}</span></div>`:'<div class="hc dim" style="padding:20px 6px;font-size:11px">모두 보유<br>💎 +15</div>').join('')}</div><button class="btn" style="width:100%;margin-top:12px" data-act="shopok">확인</button>`);if(res.some(c=>c&&c.grade>=3))setTimeout(()=>domFx('legend_reveal',document.querySelector('#mroot .sheet'),240,1),120)}

const unitName=u=>u.job2?HYB[u.job+'+'+u.job2].n[u.tier>=6?1:0]+' '+ROMAN[u.tier]:className(u.job,u.path,u.tier);
const skm=t=>1+(t>=4?.2:0)+(t>=7?.25:0)+(t>=10?.35:0);
function itemVal(it){const rm=RAR[it.r].m,q=1+it.lv*.25;
  if(it.slot==='weapon')return{atkP:8*rm*q};if(it.slot==='armor')return{hpP:10*rm*q,defP:10*rm*q};
  return{crit:Math.min(40,3*rm*(1+it.lv*.1)),cdr:Math.min(30,2*rm*(1+it.lv*.1))}}
function stats(u){const tm=Math.pow(CFG.tierGrowth,u.tier-1),sm=STAR_M[(u.star||1)-1],gm=GR[u.grade].m,gs=[u.job].concat(u.job2?[u.job2]:[]),n=gs.length,hb=u.job2?1.12:1;
  const av=f=>gs.reduce((a,k)=>a+JOBS[k][f],0)/n;
  let hp=av('hp')*tm*sm*gm*hb,atk=av('atk')*tm*sm*gm*hb,def=av('def')*tm*sm*gm*hb,spd=av('spd'),crit=5,cdr=0,hP=0,aP=0,dP=0;
  if(u.path==='A'){hp*=1.15;def*=1.2}else if(u.path==='B'){atk*=1.15;spd*=1.06}
  for(const it of eqItems(u)){const v=itemVal(it);aP+=v.atkP||0;hP+=v.hpP||0;dP+=v.defP||0;crit+=v.crit||0;cdr+=v.cdr||0}
  hp*=1+hP/100;atk*=1+aP/100;def*=1+dP/100;hp*=1+S.up.hp*.05;atk*=1+S.up.atk*.05;def*=1+S.up.def*.05;spd*=1+S.up.spd*.03;crit+=S.up.crit*2;
  return{hp,atk,def,spd,crit:Math.min(crit,80),cdr:Math.min(cdr,50),pw:Math.round(hp/6+atk*3+def*2)}}
function skillName(u){const b=[u.job].concat(u.job2?[u.job2]:[]).map(k=>JOBS[k].sk.n).join(' / ');return u.tier>=10?b+' · 신':u.tier>=7?b+' · 극':u.tier>=4?b+' · 강':b}
function genItem(stage,minR=0,slot){
  const w=[60,25,10,4,1];let r=0,x=Math.random()*100,a=0;for(let i=0;i<5;i++){a+=w[i];if(x<a){r=i;break}}
  r=Math.max(r,minR);slot=slot||pick(['weapon','armor','acc']);
  if(slot==='weapon'){const cls=pick(JOB_KEYS);return{id:S.uid++,slot,r,st:stage,lv:0,cls,name:IPRE[r]+' '+pick(WNAME[cls]),ico:WICO[cls],on:''}}
  return{id:S.uid++,slot,r,st:stage,lv:0,name:IPRE[r]+' '+pick(IBASE[slot]),ico:SLOT[slot].ico,on:''}}
function addItem(it){if(S.items.length>=CFG.itemMax){S.gold+=sellVal(it);return false}S.items.push(it);return true}
const sellVal=it=>Math.round(25*Math.pow(CFG.enemyGrowth,it.st-1)*RAR[it.r].m*(1+it.lv*.3));
const enhCost=it=>Math.round(60*Math.pow(CFG.enemyGrowth,it.st-1)*RAR[it.r].m*(1+it.lv*.5));
const ENH_RATE=[100,100,100,100,90,80,70,60,50,40,30,25,20,15,10];
function itemTxt(it){const v=itemVal(it);if(it.slot==='weapon')return'공격 +'+v.atkP.toFixed(0)+'% · '+JOBS[it.cls||'soldier'].name+'용';if(it.slot==='armor')return'체력·방어 +'+v.hpP.toFixed(0)+'%';return'치명 +'+v.crit.toFixed(1)+'% · 쿨감 +'+v.cdr.toFixed(1)+'%'}
function recPower(s){return Math.round(REC0*Math.pow(CFG.enemyGrowth,s-1))}
const REC0=300;
function runPower(){return S.run?S.run.units.filter(u=>u.pos==='f').reduce((a,u)=>a+stats(u).pw,0):0}
