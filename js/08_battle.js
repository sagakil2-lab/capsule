/* ---------------- 전투 ---------------- */
let B=null,CV={},CURST=1;
function newBattle(st,rd){
  CURST=st;
  const th=themeOf(st),boss=rd===CFG.rounds;let scale=Math.pow(CFG.eRamp,Math.min(st,30)-1)*CFG.eBase*(st===1?.8:st===2?.9:st>4?CFG.midEase:1)*wallM(st)*themePow(th)*stG(st)*(1+(rd-1)*.1)*CFG.diff[S.set.diff]*Math.pow(1.15,cardN('cursed'));const RT=curRoute()||ROUTES.flat;scale*=RT.em>1?1+(RT.em-1)*(1-.1*S.up.elite)*(1-.05*relicLv('compass')):RT.em;
  const FU=S.run.units.filter(u=>u.pos==='f');squadLayout(FU.filter(u=>u.fx==null),[250,195,140],[[200],[165,235],[135,200,265]]).forEach(p=>{p.u.fx=p.x;p.u.fy=p.y});const allies=FU.map(u=>mkAlly(u,clamp(u.fx,AX0,AX1),clamp(u.fy,AY0,AY1),FU.length>6?.84:.95));
  const enemies=[];
  /* 라운드마다 적 구성은 한 번만 정하고 저장 (뽑기·재배치로 화면을 다시 그려도 적이 바뀌지 않음) */
  const EC=S.run?(S.run.enc=S.run.enc||{}):{},ek=(EC[st+'_'+rd]=EC[st+'_'+rd]||Array.from({length:8},()=>pick(th.k)));
  if(boss){enemies.push(mkEnemy('boss',scale,475,205,th,true));const m=Math.min(3,1+Math.floor(st/8));[[392,140],[392,270],[385,205]].slice(0,m).forEach((p,i)=>enemies.push(mkEnemy(ek[i],scale*.8,p[0],p[1],th)))}
  else{const n=Math.max(1,Math.min(7,2+Math.ceil(rd*.5)+(st>=3?1:0)+(st>=10?1:0)+RT.n2-(st===1&&rd<=2?1:0)));const sl=[[390,200],[390,262],[390,138],[445,170],[445,232],[500,140],[500,260]];for(let i=0;i<n;i++)enemies.push(mkEnemy(ek[i],scale,sl[i][0],sl[i][1],th))}
  const xf=(S.run&&S.run.foes&&S.run.foes[rd])||[],xs=[[455,112],[455,288],[520,200],[540,120],[540,280],[575,200]];xf.forEach((k,i)=>{const p=xs[i%xs.length];enemies.push(mkEnemy(EK[k]?k:pick(th.k),scale,p[0]+(i>=xs.length?-20:0),p[1],th))});
  const Bn={route:RT,stage:st,round:rd,boss,th,allies,enemies,units:[...allies,...enemies],proj:[],parts:[],flo:[],ev:[],drops:[],fx:[],warn:[],stat:{},loot:{gold:0,items:[],sold:0,cubes:0},time:0,fightT:0,state:'ready',speed:S.set.speed,shake:0,flash:0,endT:0,done:false};applyMods(Bn,FU);return Bn}
function applyMods(Bn,F){const c=synCount(F),L=j=>synLv(c[j]),n=F.length,R=relicLv,BNS=activeBonds(c),LS=starSynLv(F),LR=rankSynLv(F);
  for(const a of Bn.allies){const has=j=>a.jobs.includes(j),bs=a.bs||{};let df=1,as=1,cd=1,cr=0,cdm=1.6+(bs.critD||0),sk=(1+S.up.skill*.06)*(1+(bs.skP||0)),dr=bs.dr||0,hm=Math.max(.3,1+(bs.healP||0)),rg=0,all=1,at=1;
    {const M={df,as,cd,cr,cdm,sk,dr,hm,rg,all,at};for(const b of BNS)b.f(b.L,M);({df,as,cd,cr,cdm,sk,dr,hm,rg,all,at}=M)}
    if(LS)all*=1+STAR_SYN.v[LS-1];if(LR)at*=LR>1?1.2:1.1;if(LR>1)cd*=.9;
    {const AS=Bn._as||(Bn._as=astroSum());at*=1+AS.atk;as*=1+AS.spd;if(L('astro')>1)at*=1.08}
    if(R('core')&&has('mage'))sk*=1.15+.07*R('core');
    if(R('hawk')&&has('archer'))cdm+=.2+.1*R('hawk');
    if(R('bulwark')&&has('soldier'))dr+=.06+.03*R('bulwark');
    if(R('grail')&&has('priest'))hm*=1.15+.07*R('grail');
    if(R('cloak')&&has('rogue'))cr+=.08+.03*R('cloak');
    if(R('seal')&&a.job2)all*=1.08+.04*R('seal');
    if(R('crown')&&n<=4)all*=1.08+.04*R('crown');
    if(R('banner')&&n>=6)at*=1.08+.04*R('banner');
    let hpm=1;const U=S.up,rl=(k,a,b)=>R(k)?a+b*R(k):0;
    cdm+=.1*U.critd;if(has('rogue'))cdm+=.08*U.rog;if(has('soldier')){hpm*=1+.06*U.sol;df*=1+.06*U.sol}if(has('archer'))at*=1+.06*U.arc;if(has('mage'))sk*=1+.08*U.mag;if(has('priest'))hm*=1+.08*U.pri;if(a.job2)all*=1+.05*U.hyb;
    rg+=.003*U.regen;dr+=.02*U.guard+rl('halo',.04,.02);cr+=rl('lens',.05,.02);hpm*=1+rl('heart',.1,.05);at*=1+rl('whet',.08,.04);as*=1+rl('boots',.06,.03);cd*=1-rl('hourglass',.06,.03);
    if(hasCard('iron')&&has('soldier'))hpm*=1.3;if(hasCard('eagle')&&has('archer'))at*=1.3;if(hasCard('overload')&&has('mage'))cd*=.75;if(hasCard('grace')&&has('priest'))hm*=1.5;if(hasCard('poison')&&has('rogue'))cdm+=.6;if(hasCard('hybrid_bless')&&a.job2)all*=1.25;if(hasCard('elite')&&n<=4){at*=1.25;hpm*=1.25}a.mhp*=hpm;
    a.mhp*=all;a.hp=a.mhp;a.atk*=all*at;a.def*=all*df;a.spd*=as;a.cd*=cd;a.crit=Math.min(.9,a.crit+cr);a.cdm=cdm;a.skd=sk;a.dr=Math.min(.6,dr);a.healm=hm;a.regen=rg;a.ls=(bs.ls||0)+rl('fang',.03,.015);a.dodge=Math.min(.6,(bs.dodge||0)/100+.015*U.dodge+rl('mirror',.04,.02));a.sh=a.mhp*(S.up.shield*.04+(bs.shP||0)+rl('aegis',.08,.04)+[0,.08,.16][L('astro')])}
  const rv=(k,a,b)=>R(k)?a+b*R(k):0;Bn.mods={pierce:Math.min(.6,.06*S.up.pierce),open:.08*S.up.opening,bossd:.06*S.up.bossd+rv('giant',.12,.06),swarm:rv('swarm',.08,.04),axe:rv('axe',.2,.1),thorn:rv('thorn',.1,.05),aid:rv('aid',.2,.08),stand:rv('stand',.3,.15),blood:rv('blood',.03,.015),frost:rv('frostorb',.06,.03),venom:rv('venom',.08,.04),thunder:rv('thunder',.6,.3),resolve:rv('resolve',.15,.05),war:hasCard('warcry'),gold:1+(R('greed')?.1+.05*R('greed'):0)+(hasCard('loot')?.4:0)+.06*S.up.killg,drumT:R('drum')?8:0,drumV:.2+.1*R('drum'),rev:R('phoenix')?.2+.1*R('phoenix'):0,revUsed:false}}
function mkAlly(u,x,y,sc){const s=stats(u),jb=[u.job].concat(u.job2?[u.job2]:[]),j=JOBS[u.job],P=pskOf(u),cdv=P?P.sk.cd:jb.reduce((a,k)=>a+JOBS[k].sk.cd,0)/jb.length;return{side:'a',id:u.id,job:u.job,job2:u.job2||'',jobs:jb,pk:P?u.job+u.path:'',rk:RK(u.tier),star:u.star||1,skIdx:0,anim:'',animT:9,animDur:.4,animV:0,tier:u.tier,path:u.path,name:unitName(u),x,y,hp:s.hp,mhp:s.hp,atk:s.atk,def:s.def,spd:s.spd,crit:s.crit/100,cd:cdv/(1+s.cdr/100),bs:{critD:s.critD,ls:s.ls,dodge:s.dodge,dr:s.dr,skP:s.skP,healP:s.healP,shP:s.shP},skm:skmU(u),rng:j.rng,range:j.rng?({archer:140,mage:130,priest:122}[u.job]||130):24,mv:52,moving:false,atkT:rand(0,.6),skT:rand(1,3),stun:0,sc:sc||1.2,ph:rand(0,6),dead:false,dd:0,hitT:0,lt:0,lx:0,ly:0,swT:0}}
function mkEnemy(kind,scale,x,y,th,boss){const e=boss?{hp:9,atk:1.6,def:1.2,spd:.8,rng:0,sc:1.7}:EK[kind];const hp=150*scale*e.hp*CFG.eHp;
  return{side:'e',kind,role:boss?'':(e.role||''),s0:scale,bi:boss?thIdx(CURST)+1:0,boss:!!boss,name:boss?bossName(CURST):'',col:th.t,x,y,hp,mhp:hp,atk:20*scale*e.atk*CFG.eAtk,def:3*scale*e.def,spd:e.spd,crit:.05,cd:7,rng:e.rng,range:e.rng?(e.role==='snipe'?280:130):(boss?32:24),mv:boss?36:(e.spd>=1.3?62:46),dr:e.role==='guard'?.2:0,moving:false,atkT:rand(0,1),skT:rand(3,5),stun:0,sc:boss?e.sc*.6:e.sc*.7,ph:rand(0,6),dead:false,dd:0,hitT:0,lt:0,lx:0,ly:0,swT:0}}

/* ---------------- 적 역할 · 보스 스킬 · 전투 통계 ---------------- */
function statAdd(u,k,v){if(!B||!B.stat||!u||u.side!=='a')return;const o=B.stat[u.id]||(B.stat[u.id]={d:0,h:0,t:0});o[k]+=v}
function spawnEnemy(kind,scale,x,y,minion){const e=mkEnemy(kind,scale,clamp(x,330,BW-20),clamp(y,110,BH-12),B.th);e.minion=!!minion;B.enemies.push(e);B.units.push(e);ring(e.x,e.y,'#c07aff',36,.5);return e}
function battleOpenFx(){if(!B)return;document.querySelectorAll('.rtool .chip.syn.on').forEach((el,i)=>setTimeout(()=>domFx('synergy_on',el,el.getBoundingClientRect().height*2.6,.8),i*80));const A=B.allies;if(B.mods&&B.mods.war){sfx('boss_enrage');for(const a of A)playFx('warcry',a.x,a.y-24,80,.6)}if(B.mods&&B.mods.drumT){for(const a of A)playFx('haste',a.x,a.y-2,42,.6)}if(A.some(a=>a.sh>0)){sfx('shield');for(const a of A)if(a.sh>0)playFx('shield',a.x,a.y-24*a.sc,62,.8)}}
function roleTick(u,dt){u.rt=(u.rt||0)+dt;const R=u.role;if(R==='guard'){u.gt=(u.gt||0)+dt;if(u.gt>2.2){u.gt=0;playFx('guard_aura',u.x,u.y-6,130,.9)}}
  if(R==='heal'&&u.rt>4){u.rt=0;const t=alive('e').filter(e=>e.hp<e.mhp).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(t){heal(t,t.mhp*.18);sfx('enemy_heal');ring(t.x,t.y,'#7dffb0',36,.5);playFx('heal',t.x,t.y-12,36,.6)}}
  else if(R==='summon'&&u.rt>7){u.rt=0;if(B.enemies.filter(e=>e.minion&&!e.dead).length<3){{const e=spawnEnemy('skel',u.s0*.55,u.x+rand(-30,30),u.y+rand(-34,34),true);playFx('summon_portal',e.x,e.y-14,60,.6)}flo(u.x,u.y-46*u.sc,'소환!','#c07aff',1)}}
  else if(R==='dive'&&!u.dived){u.dived=1;const t=alive('a').sort((a,b)=>a.x-b.x)[0];if(t){u.x=Math.max(20,t.x-20);u.y=t.y;rise(u.x,u.y,'#8a5ad8',10);flo(u.x,u.y-46*u.sc,'기습!','#d98aff',1)}}
  else if(R==='rage'&&!u.raged&&u.hp<u.mhp*.5){u.raged=1;playFx('enrage',u.x,u.y-30,90,.8);u.atk*=1.8;u.spd*=1.3;flo(u.x,u.y-50*u.sc,'광폭화!','#ff5a5a',1);ring(u.x,u.y,'#ff5a5a',46,.5)}}
function drawRoleMark(c,e){const ek=EK[e.kind]||{},bk=ek.base||e.kind,H=(EBASE[e.kind]||EBASE[bk==='skel'?'skeleton':bk]||60)*e.sc,x=e.x+10*e.sc,y=e.y-H-4;const ri=ASSET['role_'+e.role];if(ri&&ri.img.naturalWidth){c.drawImage(ri.img,x-7,y-7,14,14);return}
  const col={heal:'#3fcf6a',guard:'#4a90e2',snipe:'#e24a4a',bomb:'#ff8a2a',summon:'#9a5ae2',dive:'#5a4a8a',rage:'#d8343a',frost:'#5ad8f0',poison:'#7ac24a',thief:'#e2b42a',split:'#e25ab4'}[e.role]||'#888';
  c.save();c.fillStyle='rgba(10,14,30,.85)';c.beginPath();c.arc(x,y,6.5,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,5,0,7);c.fill();c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=1.4;c.beginPath();
  const R=e.role;if(R==='heal'){c.fillRect(x-1,y-3.2,2,6.4);c.fillRect(x-3.2,y-1,6.4,2)}else if(R==='guard'){c.moveTo(x-3,y-3);c.lineTo(x+3,y-3);c.lineTo(x+3,y);c.lineTo(x,y+3.4);c.lineTo(x-3,y);c.closePath();c.stroke()}
  else if(R==='snipe'){c.arc(x,y,2.6,0,7);c.moveTo(x-4,y);c.lineTo(x+4,y);c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke()}else if(R==='rage'||R==='bomb'){c.moveTo(x,y-3.6);c.lineTo(x+3,y+3);c.lineTo(x-3,y+3);c.closePath();c.fill()}
  else if(R==='frost'){for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(x-Math.cos(a)*3.6,y-Math.sin(a)*3.6);c.lineTo(x+Math.cos(a)*3.6,y+Math.sin(a)*3.6)}c.stroke()}else if(R==='poison'){c.arc(x,y+1,2.4,0,7);c.fill()}
  else if(R==='summon'){for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;i?c.lineTo(x+Math.cos(a)*3.4,y+Math.sin(a)*3.4):c.moveTo(x+Math.cos(a)*3.4,y+Math.sin(a)*3.4)}c.closePath();c.stroke()}
  else if(R==='dive'){c.moveTo(x-3,y-3);c.lineTo(x+1,y+3);c.moveTo(x,y-3);c.lineTo(x+3,y+2);c.stroke()}else if(R==='thief'){c.arc(x,y,2.6,0,7);c.stroke()}else if(R==='split'){c.arc(x-1.6,y,1.8,0,7);c.moveTo(x+3.4,y);c.arc(x+1.6,y,1.8,0,7);c.stroke()}
  c.restore()}
const BSK_N={wave:'공허의 파동',slam:'대지 강타',summon:'부하 소환',heal:'재생',enrage:'분노',meteor:'낙하 공격',freeze:'빙결',charge:'돌진',drain:'생명 흡수',poison:'독안개',shield:'수호막',chain:'연쇄 번개'};
const BOSS_SK={1:['slam','summon','heal'],2:['freeze','heal','summon'],3:['shield','slam','meteor'],4:['poison','summon','charge'],5:['freeze','meteor','shield'],6:['meteor','enrage','slam'],7:['summon','drain','wave'],8:['chain','charge','freeze'],9:['enrage','poison','meteor','drain'],10:['wave','meteor','summon','freeze','drain']};
function bossSkill(u){const list=BOSS_SK[u.bi]||['wave'],sk=list[(u.si=((u.si==null?-1:u.si)+1))%list.length],A=alive('a');sfx({slam:'boss_slam',meteor:'boss_meteor',freeze:'boss_freeze',poison:'boss_poison',chain:'boss_chain',summon:'boss_summon',enrage:'boss_enrage',drain:'boss_drain'}[sk]||'boss');flo(u.x,u.y-110*u.sc,BSK_N[sk]+'!','#d98aff',2);
  if(sk==='wave'){B.flash=.5;playFx('boss_wave',u.x,u.y-30,180,.7);B.shake=.8;after(.5,()=>{for(const a of alive('a'))hit(u,a,u.atk*1.1)})}
  else if(sk==='slam'){B.shake=.9;playFx(fxOk('slam')?'slam':'shieldbash',u.x-40,u.y-6,190,.6);after(.3,()=>{for(const a of alive('a'))if(Math.abs(a.x-u.x)<140)hit(u,a,u.atk*1.7,{stun:.8})})}
  else if(sk==='summon'){const th=B.th;playFx('summon_portal',u.x-40,u.y-20,110,.8);for(let i=0;i<2;i++)if(B.enemies.filter(e=>e.minion&&!e.dead).length<5)spawnEnemy(pick(th.k.slice(0,3)),u.s0*.5,u.x-40+rand(-10,10),u.y+(i?50:-50),true)}
  else if(sk==='heal'){heal(u,u.mhp*.15);playFx('heal',u.x,u.y-20,110,.7)}
  else if(sk==='enrage'){playFx('enrage',u.x,u.y-40,150,.8);u.enr=(u.enr||0)+1;if(u.enr<=3){u.atk*=1.25;u.spd*=1.15}ring(u.x,u.y,'#ff5a5a',90,.6);B.flash=.3}
  else if(sk==='meteor'){A.slice().sort(()=>Math.random()-.5).slice(0,3).forEach(a=>{const w={x:a.x,y:a.y,r:42,t:0,dur:1.2};B.warn.push(w);after(.75,()=>playFx('meteor',w.x-10,w.y-30,110,.45,{from:0,to:2}));after(1.2,()=>{playFx(fxOk('meteor')?'meteor':'fireball',w.x,w.y-14,100,.5,{from:3,to:5});B.shake=.5;for(const b of alive('a'))if(Math.hypot(b.x-w.x,b.y-w.y)<w.r)hit(u,b,u.atk*1.6)})})}
  else if(sk==='freeze'){B.flash=.3;for(const a of A){a.stun=Math.max(a.stun,1);playFx(fxOk('freeze')?'freeze':'stun',a.x,a.y-26*a.sc,70,1)}}
  else if(sk==='charge'){const t=A.slice().sort((a,b)=>a.x-b.x)[0];if(t){playFx('charge',(u.x+t.x)/2,(u.y+t.y)/2-24,Math.max(140,u.x-t.x),.5,{flip:1});const y0=u.y;for(const a of A)if(Math.abs(a.y-(y0+t.y)/2)<45)hit(u,a,u.atk*1.5);ring(u.x,u.y,'#ffd36b',60,.4);u.x=Math.max(30,t.x+26);u.y=t.y;ring(u.x,u.y,'#ffd36b',60,.4);B.shake=.6}}
  else if(sk==='drain'){const t=A.slice().sort((a,b)=>b.hp-a.hp)[0];playFx('drain',u.x,u.y-40,120,.9);if(t)shoot(u,t,'bolt',()=>{const d=hit(u,t,u.atk*1.4);heal(u,d||0)})}
  else if(sk==='poison'){playFx('poison_cloud',150,200,240,1);for(const a of A){a.psn={d:u.atk*.25,t:4};ring(a.x,a.y,'#7ac24a',30,.6)}}
  else if(sk==='shield'){u.sh=(u.sh||0)+u.mhp*.2;sfx('shield');playFx(fxOk('boss_shield')?'boss_shield':'shieldbash',u.x,u.y-34,150,.7)}
  else if(sk==='chain'){A.slice().sort(()=>Math.random()-.5).slice(0,4).forEach((a,i)=>after(i*.15,()=>{if(!a.dead){hit(u,a,u.atk*1.0);ring(a.x,a.y-20,'#7fe3ff',30,.3);playFx('chain_lightning',a.x+20,a.y-30,90,.35,{a:-.6});playFx('hit_spark',a.x,a.y-22,40,.3)}}))}}
const alive=side=>B.units.filter(u=>u.side===side&&!u.dead);
const after=(d,fn)=>B.ev.push({t:B.time+d,fn});
/* 같은 대상에 짧은 간격으로 들어온 피해는 숫자 하나로 합쳐 튀어 오르게 합니다 */
function dnum(t,dmg,cr){if(!S.set.dmg)return;const f=B.flo.find(q=>q.tg===t&&q.t<.45&&q.v!=null);if(f){f.v+=dmg;f.txt=fmt(Math.round(f.v));f.pop=.14;f.t=Math.min(f.t,.12);if(cr&&!f.cr){f.cr=1;f.big=1;f.col='#ffd24a'}return}B.flo.push({x:t.x+rand(-8,8),y:t.y-50*t.sc,txt:fmt(Math.round(dmg)),v:dmg,tg:t,cr,col:cr?'#ffd24a':(t.side==='a'?'#ff8a8a':'#fff'),t:0,big:cr?1:0,pop:.14})}
function flo(x,y,txt,col,big){if(!S.set.dmg&&typeof txt==='number')return;const s=typeof txt==='number'?fmt(Math.round(txt)):String(txt).replace(/\d+\.\d+/g,m=>fmt(Math.round(+m)));B.flo.push({x:x+rand(-6,6),y,txt:s,col,t:0,big:big||0})}
function spark(x,y,col,n=6,sp=110,life=.4){for(let i=0;i<n;i++){const a=rand(0,6.28),v=rand(.3,1)*sp;B.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:life*rand(.6,1),col,r:rand(1.5,3.2),g:0})}}
function ring(x,y,col,max=60,life=.4){B.parts.push({ring:1,x,y,t:0,life,col,max})}
function rise(x,y,col,n=8){for(let i=0;i<n;i++)B.parts.push({x:x+rand(-14,14),y:y-rand(0,20),vx:0,vy:-rand(30,70),t:0,life:.8,col,r:rand(1.5,3),g:0})}
function shoot(src,tgt,kind,cb,delay=0){B.proj.push({sx:src.x+14,sy:src.y-30*src.sc,tx:tgt.x,ty:tgt.y-24*tgt.sc,t:-delay,dur:kind==='arrow'?.22:.32,kind,cb})}
function hit(src,t,raw,o={}){if(t.dead)return 0;if(t.inv>0){flo(t.x,t.y-50*t.sc,'무적','#9fd0ff');return 0}
  if(!o.nododge&&(t.stl>0||(t.dodge&&Math.random()<t.dodge))){flo(t.x,t.y-50*t.sc,'회피','#cfe6ff');
    if(t.pk==='rogueB'&&t.rk>=3&&!src.dead)after(.1,()=>{if(t.dead||src.dead)return;lunge(t,src);flo(t.x,t.y-62*t.sc,'반격','#c9b7ff');hit(t,src,t.atk,{nododge:1})});return 0}
  const M=B.mods||{},sa=src.side==='a';
  let dmg=raw/(1+(o.pierce?0:t.def*(sa?1-(M.pierce||0):1))/(raw*1.2))*rand(.92,1.08);
  if(sa){if(src.buffT>0)dmg*=1+(src.buffA||0);if(src.pk==='soldierB'&&src.rk>=2)dmg*=1+.4*(1-src.hp/src.mhp);if(src.pk==='rogueA'&&src.rk>=2&&t.hp<t.mhp*.3)dmg*=1.35;if(t.mark>0)dmg*=1.1;if(t.frzA>0)dmg*=1.25;if(M.open&&B.fightT<6)dmg*=1+M.open;if(t.boss)dmg*=1+(M.bossd||0);else dmg*=1+(M.swarm||0);if(M.axe&&t.hp<t.mhp*.3)dmg*=1+M.axe;if(src.bl)dmg*=1+src.bl*M.blood;if(M.stand&&B.aliveA===1)dmg*=1+M.stand}
  else if(t.side==='a'&&M.resolve&&t.hp<t.mhp*.25)dmg*=1-M.resolve;
  if(t.side==='a'){if(t.wallT>0)dmg*=.7;if(B.allies.some(g=>g.pk==='soldierA'&&g.rk>=2&&!g.dead&&Math.hypot(g.x-t.x,g.y-t.y)<130))dmg*=.88}
  const cr=o.crit||src.fate>0||src.acT>0||Math.random()<src.crit+(src.pk==='archerA'&&src.rk>=2&&t.hp<t.mhp*.5?.25:0);if(src.side==='a'&&B.mods&&B.mods.war&&B.fightT<6)dmg*=1.4;if(cr)dmg*=src.cdm||1.6;if(t.dr)dmg*=1-t.dr;if(t.side==='e'&&!t.boss&&B.enemies.some(g=>g.role==='guard'&&!g.dead&&g!==t&&Math.hypot(g.x-t.x,g.y-t.y)<120))dmg*=.7;dmg=Math.max(1,Math.round(dmg));if(t.sh>0){const ab=Math.min(t.sh,dmg);t.sh-=ab;dmg=Math.max(0,dmg-ab)}
  t.hp-=dmg;t.hitT=.15;statAdd(src,'d',dmg);
  if(sa&&t.side==='e'&&!t.dead){if(M.frost&&Math.random()<M.frost)t.slow=1.5;if(M.venom&&Math.random()<M.venom)t.psn={d:src.atk*.3,t:3}}
  if(t.side==='a'&&src.side==='e'){if(M.thorn&&!src.rng&&!src.dead){src.hp-=dmg*M.thorn;if(src.hp<=0)die(src)}if(M.aid&&!t.aidU&&t.hp>0&&t.hp<t.mhp*.5){t.aidU=1;heal(t,t.mhp*M.aid)}}
  if(sa&&t.side==='e'){if(src.pk==='priestB'&&src.rk>=2)t.mark=4;if(t.hp<=0)t.killer=src}
  if(sa&&t.side==='e'&&t.hp<=0&&M.blood)src.bl=Math.min(10,(src.bl||0)+1);const LS=(src.ls||0)+(src.lsT>0?.2:0);if(LS>0&&!src.dead&&src.hp<src.mhp){const lh=Math.min(src.mhp-src.hp,dmg*LS);src.hp+=lh;statAdd(src,'h',lh)}statAdd(t,'t',dmg);if(src.side==='e'&&!t.dead){if(src.role==='frost'){if(!(t.slow>0))playFx('slow',t.x,t.y-24*t.sc,50,.7);t.slow=2}else if(src.role==='poison')t.psn={d:src.atk*.2,t:3}}dnum(t,dmg,cr?1:0);if(cr){B.hs=Math.max(B.hs||0,.05);B.shake=Math.max(B.shake,.14)}spark(t.x,t.y-26*t.sc,cr?'#ffd24a':'#fff',cr?8:4);sfx(cr?'crit':'hit');if(cr)playFx('critical',t.x,t.y-24*t.sc,40,.35);else if(!src.rng)playFx('hit_spark',t.x+(src.side==='a'?-4:4),t.y-22*t.sc,30,.3);
  if(o.stun&&!t.dead){t.stun=Math.max(t.stun,t.boss?.5:o.stun);playFx('stun',t.x,t.y-58*t.sc,34,.9)}if(t.hp<=0)die(t);return dmg}
function heal(t,a,src){if(t.dead)return;const h=Math.min(t.mhp-t.hp,a);
  if(src&&src.pk==='priestA'&&src.rk>=2&&a>h){const cap=t.mhp*.2,s0=t.sh||0;if(s0<cap)t.sh=Math.min(cap,s0+(a-Math.max(0,h))*.5)}if(h<=0)return;t.hp+=h;if(src)statAdd(src,'h',h);flo(t.x,t.y-50*t.sc,'+'+Math.round(h),'#7dffb0');rise(t.x,t.y-20,'#7dffb0',4)}
function die(u){if(u.side==='a'&&B.mods&&B.mods.rev&&!B.mods.revUsed){B.mods.revUsed=true;u.hp=u.mhp*B.mods.rev;sfx('revive');playFx(fxOk('revive')?'revive':'heal',u.x,u.y-28,80,.8);flo(u.x,u.y-40*u.sc,'부활!','#ffd36b',1);rise(u.x,u.y-10,'#ffd36b',12);return}u.dead=true;u.hp=0;spark(u.x,u.y-20,u.side==='a'?'#9fc4ff':'#ffd36b',14,150,.6);if(u.boss){B.shake=1;sfx('boss')}if(u.side==='e'){dropLoot(u);
    if(u.psn&&u.psn.t>0&&u.psn.k==='burn'&&u.psn.ember&&u.psn.src){const s=u.psn.src;u.psn=null;playFx(fxOr('ember_burst','fireball'),u.x,u.y-14,80,.45,fxOk('ember_burst')?{}:{from:3,to:5});ring(u.x,u.y-10,'#ff7a3a',70,.4);for(const f of alive('e'))if(Math.hypot(f.x-u.x,f.y-u.y)<75)hit(s,f,s.atk*.8*(s.skm||1)*(s.skd||1))}if(u.role==='bomb'){sfx('enemy_bomb');if(fxOk('bomb'))playFx('bomb',u.x,u.y-16,110,.55);else playFx('fireball',u.x,u.y-14,80,.5,{from:3,to:5});B.shake=.4;for(const a of alive('a'))if(Math.hypot(a.x-u.x,a.y-u.y)<70)hit(u,a,u.atk*2.2)}if(u.role==='split'&&!u.minion){playFx('split',u.x,u.y-14,90,.5);for(const d of[-16,16]){const e=spawnEnemy('slime',u.s0*.45,u.x+d,u.y+d*.6,true);e.sc*=.8}}}}
/* 큐브 획득: 라운드 승리 시 확률(스테이지가 오를수록 증가: 1스테이지 33% → 26스테이지 이후 100%), 보스 승리는 +1 확정 */
const cubeChance=st=>Math.min(1,.3+.027*st);
function dropLoot(u){const r=S.run,st=B.stage,g=stG(st);
  const amt=Math.round(CFG.goldBase*g*rand(.8,1.2)*(u.boss?7:1)*(u.role==='thief'?3:1)*(u.killer&&u.killer.pk==='rogueB'&&u.killer.rk>=2?1.5:1)*(u.minion?.3:1)*(1+(B.round-1)*.08)*(B.mods?B.mods.gold:1)*(B.route?B.route.gm:1));
  const gy=clamp(u.y+4,112,BH-10),mk=(k,o)=>Object.assign({k,sx:u.x,sy:u.y-22,lx:clamp(u.x+rand(-30,30),24,BW-24),ly:clamp(gy+rand(-8,8),112,BH-10),t:-rand(0,.15)},o);
  B.drops.push(mk('gold',{amt,big:u.boss}));sfx('coin');
  if(!u.boss&&Math.random()<Math.min(.05,.012+.0012*st))B.drops.push(mk('cube',{}));
  if(feat('gear')&&Math.random()<(u.boss?1:.09*(B.route?B.route.im:1)))B.drops.push(mk('item',{it:genItem(st,u.boss?1:0)}))}
const DROP_T={fall:.45,sit:1.25,fly:1.75};
function collectDrop(d){if(d.got)return;d.got=1;const r=S.run;if(!r)return;
  if(d.k==='gold'){r.gold+=d.amt;S.gold+=Math.round(d.amt*.35);B.loot.gold+=d.amt}
  else if(d.k==='cube'){r.cubes=(r.cubes||0)+1;B.loot.cubes++;sfx('cube_get');playFx('cube_pickup',BW-62,16,46,.5)}
  else if(d.k==='item'){if(addItem(d.it))B.loot.items.push(d.it);else B.loot.sold++;sfx('open')}}
function flushDrops(){if(B&&B.drops){for(const d of B.drops)collectDrop(d);B.drops.length=0}}
function lunge(u,t){u.lx=(t.x-u.x)*.55;u.ly=(t.y-u.y)*.55;u.lt=.28}
function nearest(u,arr){let b=null,d=1e9;for(const e of arr){const q=(e.x-u.x)**2+(e.y-u.y)**2;if(q<d){d=q;b=e}}return b}
function setAtk(u){u.anim='atk';u.animT=0;u.animDur=.36;u.animV=(u.animV||0)+1}
function basic(u){const foes=alive(u.side==='a'?'e':'a');
  if(u.job==='priest'&&u.side==='a'){const al=alive('a').filter(a=>a.hp<a.mhp*.75).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(al){u.atkT=1/u.spd;u.swT=.25;setAtk(u);shoot(u,al,'heal',()=>heal(al,u.atk*1.1*(u.healm||1),u));return}}
  if(!foes.length)return;
  const inr=foes.filter(f=>Math.hypot(f.x-u.x,f.y-u.y)<=u.range+(f.boss?10:4));if(!inr.length)return;
  u.atkT=1/u.spd;setAtk(u);const tz=tauntOf(u),t=tz&&inr.includes(tz)?tz:u.role==='snipe'?inr.slice().sort((a,b)=>a.hp-b.hp)[0]:u.rng?pick(inr):nearest(u,inr);
  if(u.rng){u.swT=.25;const kind=u.job==='archer'?'arrow':u.job==='mage'?'orb':'bolt';sfx('shoot');shoot(u,t,kind,()=>{hit(u,t,u.atk);if(u.pk==='mageB'&&u.rk>=2)chainBounce(u,t)});
    if(u.pk==='archerB'){const o=inr.filter(x=>x!==t);if(u.rk>=2&&Math.random()<.25){const t2=pick(inr);shoot(u,t2,'arrow',()=>hit(u,t2,u.atk*.6),.08)}if(u.dbl>0&&o.length){const t3=pick(o);shoot(u,t3,'arrow',()=>hit(u,t3,u.atk),.04)}}}
  else{lunge(u,t);u.swT=.28;sfx('sword');after(.12,()=>{hit(u,t,u.atk);if(u.side==='a')playFx('slash',t.x-4,t.y-22*t.sc,34,.28)})}}
function skill(u){if(u.side==='e')return castSkill(u,'');const n=u.jobs.length;for(let k=0;k<n;k++){const jb=u.jobs[(u.skIdx+k)%n];if(castSkill(u,jb)){u.skIdx=(u.skIdx+k+1)%n;u.anim='skl';u.animT=0;u.animDur=.75;return true}}return false}
function castSkill(u,jb){const foes=alive(u.side==='a'?'e':'a'),m=(u.skm||1)*(u.skd||1);
  if(u.side==='e'){if(!u.boss)return false;u.skT=u.cd*.85;setAtk(u);u.animDur=.8;bossSkill(u);return true}
  if(u.pk&&jb===u.job)return!!foes.length&&pathSkill(u,m);
  if(jb==='astro'){if(!foes.length)return false;u.skT=u.cd;u.swT=.5;sfx('s_astro');flo(u.x,u.y-76,JOBS.astro.sk.n,'#cfe6ff',3);const pw=m;for(const a of alive('a')){bless(a,pw,5);playFx(fxOk('astro_bless')?'astro_bless':'haste',a.x,a.y-20,56,.7)}playFx(fxOk('astro_cast')?'astro_cast':'synergy_on',u.x,u.y-40,110,.8);setTimeout(()=>sfx('astro_buff'),350);ring(u.x,u.y,'#cfe6ff',90,.6);return true}
  if(jb==='priest'){if(!alive('a').some(a=>a.hp<a.mhp*.9))return false;u.skT=u.cd;u.swT=.4;sfx('s_priest');flo(u.x,u.y-76,JOBS.priest.sk.n,'#7dffb0',3);for(const a of alive('a')){heal(a,u.atk*2.2*m*(u.healm||1),u);ring(a.x,a.y,'#7dffb0',40,.5);playFx('heal',a.x,a.y-12,40,.65)}return true}
  if(!foes.length)return false;if(jb!=='priest'){const t0=nearest(u,foes),dd=Math.hypot(t0.x-u.x,t0.y-u.y);if(dd>(jb==='rogue'?150:u.range*1.1+6+(t0.boss?10:0)))return false}u.skT=u.cd;sfx('s_'+jb);flo(u.x,u.y-76,JOBS[jb].sk.n,'#ffe27a',3);
  if(jb==='soldier'){const t=nearest(u,foes);lunge(u,t);u.swT=.4;after(.15,()=>{playFx('shieldbash',t.x,t.y-18,62,.45);ring(t.x,t.y-10,'#9fd0ff',70,.4);hit(u,t,u.atk*2.2*m,{stun:1.4});B.shake=.5})}
  else if(jb==='archer'){u.swT=.5;for(let i=0;i<4;i++){const t=pick(foes);shoot(u,t,'volley',()=>hit(u,t,u.atk*.9*m),i*.1)}}
  else if(jb==='mage'){u.swT=.5;let best=foes[0],bc=-1;for(const f of foes){const c=foes.filter(g=>(g.x-f.x)**2+(g.y-f.y)**2<5600).length;if(c>bc){bc=c;best=f}}
    shoot(u,best,'fireball',()=>{playFx('fireball',best.x,best.y-14,96,.5,{from:3,to:5});ring(best.x,best.y-10,'#ff9a4a',80,.5);spark(best.x,best.y-20,'#ff7a3a',22,170,.6);B.shake=.6;for(const f of alive('e'))if((f.x-best.x)**2+(f.y-best.y)**2<6400)hit(u,f,u.atk*1.8*m)});B.proj[B.proj.length-1].dur=.4}
  else{const t=foes.slice().sort((a,b)=>a.hp-b.hp)[0];u.x=Math.max(20,t.x-18);u.y=t.y+4;lunge(u,t);u.swT=.4;spark(u.x,u.y-20,'#c9b7ff',10);after(.12,()=>{playFx('shadow_stab',t.x,t.y-20,64,.4);hit(u,t,u.atk*3*m,{crit:true});spark(t.x,t.y-26,'#ff6a7a',12,160)})}
  return true}
/* ---------------- 계통 전용 스킬 · 패시브 · 궁극기 (이름·설명: js/data/skills.js) ----------------
   전용 이펙트(assets/fx/<이름>_f_0~5.webp)가 아직 없으면 fxOr 로 기존 이펙트를 대신 씁니다. */
const fxOr=(n,f)=>fxOk(n)?n:f;
const TMR=['inv','tzT','frzA','mark','stl','hst','fate','acT','dbl','wallT','lsT'];
const tauntOf=u=>u.side==='e'&&u.tzT>0&&u.tz&&!u.tz.dead?u.tz:null;
function bless(a,pw,dur,regen){const on=a.buffT>0;a.buffA=Math.max(on?a.buffA||0:0,.15*pw);a.buffS=Math.max(on?a.buffS||0:0,.12*pw);a.buffT=Math.max(a.buffT||0,dur);a.sh=(a.sh||0)+a.mhp*.06*pw;if(regen)a.buffR=regen}
function cluster(foes,r2){let best=null,bc=-1;for(const f of foes){const c=foes.filter(g=>(g.x-f.x)**2+(g.y-f.y)**2<r2).length;if(c>bc){bc=c;best=f}}return best}
function chainBounce(u,t){const o=alive('e').filter(f=>f!==t&&Math.hypot(f.x-t.x,f.y-t.y)<110).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y)).slice(0,2);
  o.forEach((f,i)=>after(.08*(i+1),()=>{if(f.dead)return;hit(u,f,u.atk*.5);playFx(fxOr('chain_spark','chain_lightning'),(f.x+t.x)/2,(f.y+t.y)/2-26,70,.3,{a:Math.atan2(f.y-t.y,f.x-t.x)})}))}
function pathSkill(u,m){const P=PSK[u.pk],rk=u.rk,foes=alive('e'),A=alive('a'),say=c=>flo(u.x,u.y-76,P.sk.n,c,1);
  const inR=()=>{const t0=nearest(u,foes);return t0&&Math.hypot(t0.x-u.x,t0.y-u.y)<=u.range*1.1+6+(t0.boss?10:0)};
  switch(u.pk){
  case'soldierA':{const near=foes.filter(f=>Math.hypot(f.x-u.x,f.y-u.y)<170);if(!near.length)return false;u.skT=u.cd;u.swT=.4;sfx('s_soldier');say('#9fd0ff');
    for(const f of near){f.tz=u;f.tzT=3}u.sh=(u.sh||0)+u.mhp*.2*m;flo(u.x,u.y-60*u.sc,'도발!','#9fd0ff');playFx(fxOr('taunt_shout','warcry'),u.x,u.y-30,120,.6);ring(u.x,u.y,'#9fd0ff',170,.5);
    if(rk>=3)for(const a of A){if(a!==u)a.sh=(a.sh||0)+a.mhp*.08*m;playFx('shield',a.x,a.y-24*a.sc,52,.6)}return true}
  case'soldierB':{const R=rk>=3?120:80,near=foes.filter(f=>Math.hypot(f.x-u.x,f.y-u.y)<R);if(!near.length)return false;u.skT=u.cd;u.swT=.45;sfx('s_soldier');say('#ffb27a');
    playFx(fxOr('whirl_slash','slash'),u.x,u.y-20,R*2,.4);ring(u.x,u.y-8,'#ffb27a',R,.4);B.shake=.4;
    after(.12,()=>{let tot=0;for(const f of near)tot+=hit(u,f,u.atk*1.6*m,rk>=3?{stun:1}:{})||0;if(tot)heal(u,tot*.3,u)});return true}
  case'archerA':{const t=foes.slice().sort((a,b)=>b.hp-a.hp)[0];u.skT=u.cd;u.swT=.6;sfx('s_archer');say('#ffe27a');playFx(fxOr('aim_mark','critical'),t.x,t.y-24*t.sc,50,.8);
    after(.6,()=>{if(t.dead||u.dead)return;shoot(u,t,'arrow',()=>{hit(u,t,u.atk*4.2*m,{pierce:1});playFx(fxOr('aim_shot','critical'),t.x,t.y-24*t.sc,70,.4);if(rk>=3&&t.dead){u.skT=Math.min(u.skT,u.cd*.5);flo(u.x,u.y-60*u.sc,P.e.n,'#ffe27a')}})});return true}
  case'archerB':{if(!inR())return false;u.skT=u.cd;u.swT=.6;sfx('s_archer');say('#ffe27a');const c=cluster(foes,6400);playFx(fxOr('arrow_rain','arrow_volley'),c.x,c.y-30,120,.8);
    for(let i=0;i<8;i++)after(i*.3,()=>{const F=alive('e');if(!F.length||u.dead)return;const t=pick(F);shoot(u,t,'volley',()=>{hit(u,t,u.atk*.6*m);if(rk>=3&&!t.dead)t.slow=Math.max(t.slow||0,1.5)})});return true}
  case'mageA':{if(!inR())return false;u.skT=u.cd;u.swT=.5;sfx('s_mage');say('#ff9a4a');
    const boom=(c,k)=>shoot(u,c,'fireball',()=>{const own=fxOk('flame_burst');playFx(own?'flame_burst':'fireball',c.x,c.y-14,120,.5,own?{}:{from:3,to:5});ring(c.x,c.y-10,'#ff9a4a',95,.5);spark(c.x,c.y-20,'#ff7a3a',22,170,.6);B.shake=.6;
      for(const f of alive('e'))if((f.x-c.x)**2+(f.y-c.y)**2<9025){hit(u,f,u.atk*1.6*m*k);if(!f.dead)f.psn={d:u.atk*.25*m*k,t:3,k:'burn',src:u,ember:rk>=2}}});
    const c1=cluster(foes,9025);boom(c1,1);if(rk>=3){const rest=foes.filter(f=>(f.x-c1.x)**2+(f.y-c1.y)**2>=9025),c2=rest.length?cluster(rest,9025):null;if(c2)after(.25,()=>boom(c2,.7))}return true}
  case'mageB':{if(!inR())return false;const c=cluster(foes,7225);u.skT=u.cd;u.swT=.5;sfx('s_mage');say('#9fe8ff');
    shoot(u,c,'orb',()=>{playFx(fxOr('frost_storm','freeze'),c.x,c.y-20,130,.6);ring(c.x,c.y-10,'#9fe8ff',85,.5);for(const f of alive('e'))if((f.x-c.x)**2+(f.y-c.y)**2<7225){hit(u,f,u.atk*1.1*m,{stun:1.6});if(rk>=3)f.frzA=3}});return true}
  case'priestA':{if(!A.some(a=>a.hp<a.mhp*.9))return false;u.skT=u.cd;u.swT=.4;sfx('s_priest');say('#7dffb0');const hm=u.healm||1;
    for(const a of A){heal(a,u.atk*1.8*m*hm,u);a.hot={v:.03*hm,t:4,src:u,acc:0};if(rk>=3){a.psn=null;a.slow=0;a.stun=0}playFx(fxOr('life_spring','heal'),a.x,a.y-12,50,.7)}ring(u.x,u.y,'#7dffb0',90,.6);return true}
  case'priestB':{const t=foes.slice().sort((a,b)=>b.atk-a.atk)[0];u.skT=u.cd;u.swT=.5;sfx('s_priest');say('#fff3a0');
    const strike=(f,k)=>{playFx(fxOr('judgment_light','revive'),f.x,f.y-40,90,.6);ring(f.x,f.y,'#fff3a0',50,.4);return hit(u,f,u.atk*k*m)||0};
    after(.2,()=>{if(u.dead)return;let d=t.dead?0:strike(t,3);if(rk>=3)for(const f of alive('e'))if(f!==t&&f.mark>0)d+=strike(f,1.2);if(d)for(const a of alive('a').sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp).slice(0,2))heal(a,d*.4*(u.healm||1),u)});return true}
  case'rogueA':{const t0=nearest(u,foes);if(Math.hypot(t0.x-u.x,t0.y-u.y)>150)return false;const t=foes.slice().sort((a,b)=>a.hp-b.hp)[0];u.skT=u.cd;sfx('s_rogue');say('#c9b7ff');
    u.x=Math.max(20,t.x-18);u.y=t.y+4;lunge(u,t);u.swT=.4;spark(u.x,u.y-20,'#c9b7ff',10);
    after(.12,()=>{if(u.dead)return;playFx(fxOr('shadow_ambush','shadow_stab'),t.x,t.y-20,70,.4);hit(u,t,u.atk*3.2*m,{crit:true});if(rk>=3&&!t.dead)t.psn={d:u.atk*.4*m,t:4,src:u};if(t.dead){u.stl=1.5;u.skT=Math.min(u.skT,u.cd*.5);flo(u.x,u.y-60*u.sc,'은신','#c9b7ff')}});return true}
  case'rogueB':{const t=nearest(u,foes);if(Math.hypot(t.x-u.x,t.y-u.y)>150)return false;u.skT=u.cd;sfx('s_rogue');say('#ff8ab0');u.x=Math.max(20,t.x-20);u.y=t.y+2;u.swT=.7;
    for(let i=0;i<6;i++)after(i*.1,()=>{if(t.dead||u.dead)return;lunge(u,t);const d=hit(u,t,u.atk*.55*m)||0;if(d)heal(u,d*.15,u);if(i%2===0)playFx(fxOr('blade_storm','slash'),t.x-4,t.y-22*t.sc,64,.3)});return true}
  case'astroA':{const tg=A.filter(a=>a!==u&&!a.jobs.includes('astro')).sort((a,b)=>b.atk-a.atk).slice(0,rk>=3?2:1);if(!tg.length)return false;u.skT=u.cd;u.swT=.5;sfx('s_astro');say('#cfe6ff');
    for(const a of tg){a.fate=6;playFx(fxOr('fate_star','astro_bless'),a.x,a.y-40,70,.8);ring(a.x,a.y,'#ffe27a',50,.5)}return true}
  case'astroB':{u.skT=u.cd;u.swT=.5;sfx('s_astro');say('#cfe6ff');const pw=1.6*m,dur=rk>=3?8:5;for(const a of A){bless(a,pw,dur,rk>=2?.01:0);playFx(fxOr('astro_bless','haste'),a.x,a.y-20,56,.7)}
    playFx(fxOr('astro_cast','synergy_on'),u.x,u.y-40,110,.8);setTimeout(()=>sfx('astro_buff'),350);ring(u.x,u.y,'#cfe6ff',90,.6);return true}}
  return false}
/* 궁극기: 10단계(4차 전직) 영웅이 전투마다 한 번, 조건이 되면 자동 발동 */
function ultReady(u){const T=B.fightT;switch(u.pk){case'soldierA':return u.hp<u.mhp*.3;case'priestA':return B.allies.some(a=>a.dead)||alive('a').some(a=>a.hp<a.mhp*.35);case'astroA':return T>=3;case'mageA':case'mageB':case'priestB':return T>=4.5;case'astroB':return T>=5;default:return T>=4}}
function ultSkill(u){B.hs=Math.max(B.hs||0,.09);const P=PSK[u.pk].u,m=(u.skm||1)*(u.skd||1),F=alive('e'),A=alive('a');flo(u.x,u.y-90,P.n+'!','#ffd36b',2);ring(u.x,u.y,'#ffd36b',110,.7);B.flash=.25;u.anim='skl';u.animT=0;u.animDur=.75;u.swT=.6;
  switch(u.pk){
  case'soldierA':sfx('shield');u.inv=4;for(const a of A){a.wallT=4;playFx(fxOr('ult_wall','boss_shield'),a.x,a.y-30,80,.8)}break;
  case'soldierB':sfx('boss_enrage');u.hst=10;u.hsv=.5;u.lsT=10;playFx(fxOr('ult_roar','warcry'),u.x,u.y-30,130,.8);break;
  case'archerA':{const t=F.find(f=>f.boss)||F.slice().sort((a,b)=>b.hp-a.hp)[0];if(!t)break;sfx('boss_meteor');playFx(fxOr('aim_mark','critical'),t.x,t.y-24*t.sc,60,1);
    after(.7,()=>{if(t.dead)return;const own=fxOk('ult_meteor_arrow');playFx(own?'ult_meteor_arrow':'meteor',t.x,t.y-30,130,.5,own?{}:{from:3,to:5});B.shake=.8;hit(u,t,u.atk*9*m,{pierce:1});for(const f of alive('e'))if(f!==t&&Math.hypot(f.x-t.x,f.y-t.y)<80)hit(u,f,u.atk*2*m)});break}
  case'archerB':sfx('astro_buff');u.hst=6;u.hsv=1;u.dbl=6;playFx(fxOr('ult_storm','haste'),u.x,u.y-20,110,.8);break;
  case'mageA':{sfx('boss_meteor');B.shake=1;const own=fxOk('ult_sun');for(const f of F){playFx(own?'ult_sun':'meteor',f.x,f.y-30,110,.6,own?{}:{from:3,to:5});after(.4,()=>{if(f.dead)return;hit(u,f,u.atk*2.4*m);if(!f.dead)f.psn={d:u.atk*.25*m,t:3,k:'burn',src:u,ember:true}})}break}
  case'mageB':sfx('boss_freeze');for(const f of F){f.stun=Math.max(f.stun,f.boss?.5:2.5);f.frzA=Math.max(f.frzA||0,3);playFx(fxOr('ult_elemental','freeze'),f.x,f.y-26*f.sc,70,1)}
    after(.6,()=>{sfx('boss_chain');for(const f of alive('e')){hit(u,f,u.atk*1.8*m);playFx('chain_lightning',f.x+20,f.y-30,90,.35,{a:-.6})}});break;
  case'priestA':{sfx('revive');const d=B.allies.find(a=>a.dead);if(d){d.dead=false;d.dd=0;d.hp=d.mhp*.5;d.stun=0;d.psn=null;playFx(fxOr('ult_angel','revive'),d.x,d.y-30,100,.9);flo(d.x,d.y-50*d.sc,'부활!','#ffd36b',1)}
    else for(const a of A){heal(a,a.mhp*.4,u);playFx(fxOr('ult_angel','revive'),a.x,a.y-30,70,.8)}break}
  case'priestB':sfx('boss_slam');B.flash=.5;for(const f of F){playFx(fxOr('ult_judgment','boss_wave'),f.x,f.y-30,90,.6);if(!f.boss&&f.hp<f.mhp*.2){flo(f.x,f.y-60*f.sc,'소멸!','#fff3a0',1);f.killer=u;f.hp=0;die(f)}else hit(u,f,u.atk*2.2*m)}break;
  case'rogueA':{sfx('s_rogue');F.slice().sort(()=>Math.random()-.5).slice(0,5).forEach((t,i)=>after(i*.18,()=>{if(t.dead||u.dead)return;u.x=Math.max(20,t.x-18);u.y=t.y+4;lunge(u,t);playFx(fxOr('ult_shadow_dance','shadow_stab'),t.x,t.y-20,70,.35);hit(u,t,u.atk*2*m,{crit:true})}));break}
  case'rogueB':sfx('crit');u.acT=6;u.hst=6;u.hsv=.3;playFx(fxOr('ult_kings','critical'),u.x,u.y-40,90,.8);break;
  case'astroA':sfx('boss_freeze');B.flash=.4;for(const f of F){f.stun=Math.max(f.stun,f.boss?1.2:3);playFx(fxOr('ult_timestop','freeze'),f.x,f.y-26*f.sc,60,1)}break;
  case'astroB':sfx('astro_star');for(const a of A){a.skT=0;a.buffT=Math.max(a.buffT||0,6);a.buffA=Math.max(a.buffA||0,.3);playFx(fxOr('ult_symphony','astro_bless'),a.x,a.y-30,70,.8)}break}}
function stepUnit(u,dt){u.animT+=dt;if(u.hitT>0)u.hitT-=dt;if(u.lt>0)u.lt-=dt;if(u.swT>0)u.swT-=dt;if(u.dead){u.dd+=dt;return}
  if(B.state!=='fight'){u.moving=false;return}
  for(const k of TMR)if(u[k]>0)u[k]-=dt;
  if(u.hot&&u.hot.t>0){u.hot.t-=dt;u.hot.acc+=dt;if(u.hot.acc>=1){u.hot.acc-=1;heal(u,u.mhp*u.hot.v,u.hot.src)}}
  if(u.buffR&&u.buffT>0){u.brA=(u.brA||0)+dt;if(u.brA>=1){u.brA-=1;heal(u,u.mhp*u.buffR)}}
  if(u.psn&&u.psn.t>0){u.psn.t-=dt;const pd=u.psn.d*dt,bn=u.psn.k==='burn';u.hp-=pd;statAdd(u.psn.src,'d',pd);statAdd(u,'t',pd);u.pf=(u.pf||0)+dt;if(u.pf>.6){u.pf=0;playFx(bn?fxOr('burn_tick','poison_tick'):'poison_tick',u.x,u.y-24*u.sc,40,.5);flo(u.x,u.y-46*u.sc,bn?'화상':'독',bn?'#ff9a4a':'#8fdc5a')}if(u.hp<=0){die(u);return}}if(u.slow>0)u.slow-=dt;if(u.stun>0){u.stun-=dt;u.moving=false;return}
  if(u.side==='e'&&u.role)roleTick(u,dt);
  if(u.buffT>0)u.buffT-=dt;u.atkT-=dt*(u.hst>0?1+(u.hsv||0):1)*(u.buffT>0?1+(u.buffS||0):1)*(u.side==='a'&&B.mods&&B.mods.stand&&B.aliveA===1?1+B.mods.stand:1)*(u.slow>0?.6:1)*(u.side==='a'&&B.mods&&B.fightT<B.mods.drumT?1+B.mods.drumV:1);u.skT-=dt;if(u.regen){u.hp=Math.min(u.mhp,u.hp+u.mhp*u.regen*dt);u.rgT=(u.rgT||rand(0,3))+dt;if(u.rgT>3.5&&u.hp<u.mhp){u.rgT=0;playFx('regen',u.x,u.y-20*u.sc,50,.7)}}
  const foes=alive(u.side==='a'?'e':'a');if(!foes.length){u.moving=false;return}
  if(u.pk){if(u.rk>=4&&!u.ultD&&ultReady(u)){u.ultD=1;ultSkill(u);return}
    if(u.pk==='astroA'&&u.rk>=2&&!u.omen){u.omen=1;for(const e of foes){e.slow=Math.max(e.slow||0,3);playFx('slow',e.x,e.y-24*e.sc,50,.7)}flo(u.x,u.y-76,PSK.astroA.p.n,'#cfe6ff',1)}}
  if(u.skT<=0){if(skill(u))return;u.skT=.5}
  const tgt=tauntOf(u)||nearest(u,foes),dx=tgt.x-u.x,dy=tgt.y-u.y,d=Math.hypot(dx,dy)||1,reach=u.range+(tgt.boss?10:0);
  if(d<=reach){u.moving=false;if(u.atkT<=0)basic(u)}
  else{if(u.atkT<=0&&u.job==='priest'&&u.side==='a'&&alive('a').some(a=>a.hp<a.mhp*.75))basic(u);
    u.moving=true;const step=Math.min(u.mv*dt*(u.slow>0?.6:1),d-reach*.92);if(step>0){u.x+=dx/d*step;u.y+=dy/d*step*.85}}}
function bUpdate(dt){if(B.hs>0){B.hs-=dt;dt*=.12}B.time+=dt;if(B.shake>0)B.shake-=dt*2;if(B.flash>0)B.flash-=dt;
  for(let i=B.ev.length-1;i>=0;i--)if(B.ev[i].t<=B.time){const e=B.ev.splice(i,1)[0];e.fn()}
  if(B.state==='fight'){B.fightT+=dt;B.aliveA=B.allies.filter(a=>!a.dead).length;const M=B.mods||{};
    if(M.thunder){B.thT=(B.thT||0)+dt;if(B.thT>=8){B.thT=0;const al=B.allies.filter(a=>!a.dead).sort((a,b)=>b.atk-a.atk)[0],es=alive('e').sort(()=>Math.random()-.5).slice(0,3);if(al)es.forEach((e,i)=>after(i*.12,()=>{if(!e.dead){hit(al,e,al.atk*M.thunder,{nododge:1});playFx('chain_lightning',e.x+20,e.y-30,90,.35,{a:-.6})}}))}}}
  for(const u of B.units)stepUnit(u,dt);
  const lv=B.units.filter(u=>!u.dead);for(let i=0;i<lv.length;i++)for(let j=i+1;j<lv.length;j++){const a=lv[i],b=lv[j],ddx=a.x-b.x,ddy=a.y-b.y,dd=Math.hypot(ddx,ddy),mn=a.side===b.side?16:22;if(dd<mn&&dd>.01){const pp=(mn-dd)/2*.8;/* 아군·적이 겹치면 적만 밀려남 (적의 공격·이동·기습에 아군 진형이 뒤로 밀리지 않게) */if(a.side!==b.side){const e=a.side==='e'?a:b,s=e===a?1:-1;e.x+=s*ddx/dd*pp*2;e.y+=s*ddy/dd*pp*2}else{a.x+=ddx/dd*pp;a.y+=ddy/dd*pp;b.x-=ddx/dd*pp;b.y-=ddy/dd*pp}}}
  for(const u of lv){u.x=clamp(u.x,16,BW-16);u.y=clamp(u.y,105,BH-12)}
  for(let i=B.warn.length-1;i>=0;i--){const w=B.warn[i];w.t+=dt;if(w.t>=w.dur)B.warn.splice(i,1)}
  for(let i=B.fx.length-1;i>=0;i--){const f=B.fx[i];f.t+=dt;if(f.t>=f.dur)B.fx.splice(i,1)}
  for(let i=B.drops.length-1;i>=0;i--){const dd=B.drops[i];dd.t+=dt;if(dd.t>=DROP_T.fly){collectDrop(dd);B.drops.splice(i,1);if(dd.k!=='gold')spark(dd.k==='item'?BW-28:BW-60,14,'#ffe27a',6,80,.4)}}
  for(const e of B.enemies)if(e.spawnT>0)e.spawnT-=dt;
  for(let i=B.proj.length-1;i>=0;i--){const p=B.proj[i];p.t+=dt;if(p.t>=p.dur){B.proj.splice(i,1);p.cb&&p.cb()}}
  for(let i=B.parts.length-1;i>=0;i--){const p=B.parts[i];p.t+=dt;if(p.t>=p.life){B.parts.splice(i,1);continue}if(!p.ring){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}}
  for(let i=B.flo.length-1;i>=0;i--){const f=B.flo[i];f.t+=dt;if(f.pop>0)f.pop-=dt;f.y-=(f.t<.25?52:10)*dt;if(f.t>.9)B.flo.splice(i,1)}
  if(B.state==='fight'){const a=alive('a').length,e=alive('e').length;if(!e){B.state='win';B.endT=0}else if(!a||B.fightT>150){B.state='lose';B.endT=0}}
  if((B.state==='win'||B.state==='lose')&&!B.done){B.endT+=dt;if(B.endT>1.1&&(B.state==='lose'||!B.drops.length||B.endT>4)){B.done=true;flushDrops();endBattle(B.state==='win')}}}
/* 머리 위 성급 별: 1성 작게 · 2성 중간 · 3성 크게+빛, 전투 중엔 숨김 */
function drawHeadStar(c,u,x,y,t){if(B._sT!==t){const dt=Math.min(.1,Math.max(0,t-(B._sT==null?t:B._sT)));B._sT=t;const tg=B.state==='fight'?0:1;B.starA=B.starA==null?tg:B.starA+(tg-B.starA)*Math.min(1,dt*(tg?5:9))}
  const A=B.starA;if(A<.02||u.hide)return;const n=Math.max(1,Math.min(3,u.star||1)),hh=[12,16,21][n-1],pop=A<1?1+.25*Math.sin(Math.PI*A):1,bob=n===3?Math.sin(t*3+u.ph)*1.5:0,gs=u.tier>=10?1.2:u.tier>=7?1.12:u.tier>=4?1.06:1,cy=y-(80*gs+8)*u.sc-hh/2+bob;
  c.save();c.globalAlpha=A;c.translate(x,cy);c.scale(pop,pop);
  if(n>=2){const g=c.createRadialGradient(0,0,0,0,0,hh*(n===3?1.5:1.1));g.addColorStop(0,n===3?'rgba(255,220,110,.55)':'rgba(255,230,150,.35)');g.addColorStop(1,'rgba(255,220,110,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,hh*(n===3?1.5:1.1)*(n===3?1+.08*Math.sin(t*4):1),0,7);c.fill()}
  const si=ASSET['star_'+n];if(si&&si.img.naturalWidth){const sw=hh*si.img.naturalWidth/si.img.naturalHeight;c.shadowColor='rgba(0,0,0,.85)';c.shadowBlur=4;c.drawImage(si.img,-sw/2,-hh/2,sw,hh)}
  else{c.font='900 '+hh+'px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='#3a2400';const tx='★'.repeat(n);c.strokeText(tx,0,1);c.fillStyle=n===3?'#ffe27a':n===2?'#ffd36b':'#f0c060';c.fillText(tx,0,1)}
  {const ru=S.run&&S.run.units.find(v=>v.id===u.id),its=ru?eqItems(ru):[];if(its.length){const sz=13,gap=2,tw=its.length*(sz+gap)-gap;let ix=-tw/2;const iy=-hh/2-sz-3;c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=3;
    for(const it of its){const a=ASSET[itemKey(it)];if(a&&a.img.naturalWidth){c.fillStyle='rgba(10,14,30,.55)';c.beginPath();c.arc(ix+sz/2,iy+sz/2,sz/2+1.5,0,7);c.fill();c.drawImage(a.img,ix,iy,sz,sz)}else{c.font=sz+'px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='left';c.textBaseline='top';c.fillText(it.ico,ix,iy)}ix+=sz+gap}c.shadowBlur=0}}
  if(n===3){for(let i=0;i<3;i++){const a=t*2+i*2.1+u.ph,r=hh*.9;c.fillStyle='rgba(255,250,210,'+(.5+.5*Math.sin(t*6+i))+')';c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r*.5,1.6,0,7);c.fill()}}
  c.restore()}
function drawUnit(c,u,t){if(u.dead&&u.dd>.6)return;const k=u.lt>0?Math.sin(Math.PI*(1-u.lt/.28)):0,hk=u.hitT>0&&!u.dead?u.hitT/.15:0,x=u.x+u.lx*k-(u.side==='a'?1:-1)*5*hk,y=u.y+u.ly*k-(B.state==='win'&&u.side==='a'?Math.abs(Math.sin(t*7+u.ph))*7:0);
  c.save();if(u.dead)c.globalAlpha=1-u.dd/.6;
  if(u.side==='a'&&(u.mok||u.mhov)&&!u.dead){c.save();c.strokeStyle=u.mhov?'#ffd36b':'#7fe0a0';c.lineWidth=u.mhov?3.5:2.5;c.globalAlpha=.6+.4*Math.sin(t*8);c.beginPath();c.ellipse(u.x,u.y,26*u.sc,8*u.sc,0,0,7);c.stroke();c.restore();if(u.mhov){c.fillStyle='#ffd36b';c.font='bold 11px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';c.fillText('합성',u.x,u.y-64*u.sc)}}
  if(u.side==='a'&&u.noeq&&!u.dead){c.save();c.strokeStyle='#ff5a5a';c.lineWidth=2.5;c.globalAlpha=.85;c.beginPath();c.ellipse(u.x,u.y,26*u.sc,8*u.sc,0,0,7);c.stroke();c.globalAlpha=1;const ty=u.y-66*u.sc;c.font='bold 11px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';const tw=c.measureText('🚫 장착 불가').width+10;c.fillStyle='rgba(60,8,16,.85)';rr(c,u.x-tw/2,ty-12,tw,17,8);c.fill();c.fillStyle='#ffb3b3';c.fillText(tr('🚫 장착 불가'),u.x,ty);c.restore()}
  DRAWF=hk>0?`brightness(${(1+1.4*hk).toFixed(2)}) saturate(${(1-.5*hk).toFixed(2)})`:'';
  if(u.side==='a'){let an;if(u.dead)an={st:'dead'};else if(B.state==='win')an={st:'win'};else if(u.stun>0)an={st:'hit'};else if(u.anim&&u.animT<u.animDur)an={st:u.anim,p:u.animT/u.animDur,v:u.animV};else if(u.hitT>0)an={st:'hit'};else if(u.hp<u.mhp*.25)an={st:'kneel'};else if(u.moving)an={st:'walk'};else an={st:'idle'};
    drawHeroAuto(c,x,y,u.sc,u.job,u.tier,u.path,t+u.ph,u.swT>0?(1-u.swT/.3):0,u.job2,an)}
  else{if(!drawEnemySpr(c,u,x,y,t)){c.save();c.translate(x,y);c.scale(u.sc,u.sc);drawEnemyProc(c,u.kind,u.col,t,u.ph);c.restore()}}
  DRAWF='';
  if(u.stun>0){c.fillStyle='#ffe27a';c.font='bold 14px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';c.fillText('★',x-8+Math.sin(t*8)*4,y-66*u.sc);c.fillText('★',x+8+Math.cos(t*8)*4,y-62*u.sc)}
  if(!u.dead){const w=24*(u.boss?1.8:1),by=y+6;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x-w/2-1,by-1,w+2,6);c.fillStyle=u.side==='a'?'#52e08a':'#ff5a6a';c.fillRect(x-w/2,by,w*clamp(u.hp/u.mhp,0,1),4);if(u.side==='a')drawHeadStar(c,u,x,y,t)}
  c.restore()}
function bDraw(t){const c=CV.c;c.save();c.clearRect(0,0,BW,BH);if(B.shake>0&&S.set.shake)c.translate(rand(-1,1)*B.shake*5,rand(-1,1)*B.shake*5);
  {const tn=thIdx(B.stage)+1;drawBgScene(c,B.th,t,BW,BH,ASSET['bg_wide_theme'+tn]?'bg_wide_theme'+tn:ASSET['bg_battle_theme'+tn]?'bg_battle_theme'+tn:'bg_battle')}
  if(window.DGON&&B.state==='ready'){c.save();c.fillStyle='rgba(82,224,138,.10)';c.strokeStyle='rgba(82,224,138,.7)';c.setLineDash([6,5]);c.lineWidth=2;c.fillRect(AX0-14,AY0-30,AX1-AX0+28,AY1-AY0+44);c.strokeRect(AX0-14,AY0-30,AX1-AX0+28,AY1-AY0+44);c.restore()}
  for(const w of B.warn){const q=w.t/w.dur;c.save();c.strokeStyle='rgba(255,70,70,.9)';c.lineWidth=2;c.beginPath();c.ellipse(w.x,w.y,w.r,w.r*.5,0,0,7);c.stroke();c.fillStyle=`rgba(255,60,60,${.12+.25*q})`;c.beginPath();c.ellipse(w.x,w.y,w.r*q,w.r*.5*q,0,0,7);c.fill();c.restore()}
  [...B.units].sort((a,b)=>a.y-b.y).forEach(u=>{if(u.hide)return;if(u.spawnT>0){c.save();c.globalAlpha=Math.max(0,1-u.spawnT/.5);drawUnit(c,u,t);c.restore()}else drawUnit(c,u,t)});for(const e of B.enemies)if(!e.dead&&e.role)drawRoleMark(c,e);
  for(const p of B.proj){if(p.t<0)continue;const q=p.t/p.dur,x=p.sx+(p.tx-p.sx)*q,y=p.sy+(p.ty-p.sy)*q-Math.sin(Math.PI*q)*(p.kind==='arrow'?4:16);
    if((p.kind==='volley'&&fxOk('arrow_volley'))||(p.kind==='fireball'&&fxOk('fireball'))){const vo=p.kind==='volley',d=FXD[vo?'arrow_volley':'fireball'],im=d.im[vo?Math.min(3,Math.floor(q*4)):Math.min(2,Math.floor(q*3))],w=vo?44:40,h=w*im.naturalHeight/im.naturalWidth;c.save();c.translate(x,y);c.rotate(Math.atan2(p.ty-p.sy,p.tx-p.sx));c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
    else if(p.kind==='arrow'||p.kind==='volley'){const a=Math.atan2(p.ty-p.sy,p.tx-p.sx);c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.moveTo(-9,0);c.lineTo(5,0);c.stroke();c.fillStyle='#ffe27a';c.beginPath();c.moveTo(9,0);c.lineTo(4,-3);c.lineTo(4,3);c.fill();c.restore()}
    else{const col=p.kind==='heal'?'#7dffb0':p.kind==='orb'?'#ff9a4a':'#c9b7ff',r=p.kind==='orb'?7:4.5;const g=c.createRadialGradient(x,y,1,x,y,r*2.4);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.4,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.5,0,7);c.fill()}}
  for(const p of B.parts){const q=p.t/p.life;if(p.ring){c.strokeStyle=p.col;c.globalAlpha=1-q;c.lineWidth=4*(1-q)+1;c.beginPath();c.ellipse(p.x,p.y,p.max*q,p.max*q*.55,0,0,7);c.stroke();c.globalAlpha=1}
    else{c.globalAlpha=1-q;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();c.globalAlpha=1}}
  for(const f of B.fx){const d=FXD[f.n],n=f.to-f.from+1,im=d.im[f.from+Math.min(n-1,Math.floor(f.t/f.dur*n))];if(!im||!im.complete||!im.naturalWidth)continue;const w=f.size,h=w*im.naturalHeight/im.naturalWidth;c.save();c.translate(f.x,f.y);if(f.flip)c.scale(-1,1);if(f.a)c.rotate(f.a);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
  c.textAlign='center';for(const f of B.flo){c.globalAlpha=clamp(1.6-f.t*1.6,0,1);c.font=`900 ${f.big===2?24:f.big===3?11:f.big?17:13}px "Noto Sans KR","Noto Color Emoji",sans-serif`;c.lineWidth=3;c.strokeStyle='rgba(10,14,30,.9)';const pk=f.pop>0?1+f.pop/.14*.6:1;c.save();c.translate(f.x,f.y);c.scale(pk,pk);c.strokeText(f.txt,0,0);c.fillStyle=f.col;c.fillText(f.txt,0,0);c.restore();c.globalAlpha=1}
  if(B.flash>0){c.fillStyle=`rgba(190,90,255,${B.flash*.5})`;c.fillRect(0,0,BW,BH)}
  if(B.boss&&B.state!=='ready'){const b=B.enemies.find(e=>e.boss);if(b&&!b.dead){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(BW/2-120,8,240,20);c.fillStyle='#ff5a6a';c.fillRect(BW/2-118,10,236*clamp(b.hp/b.mhp,0,1),16);c.fillStyle='#fff';c.font='800 12px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';c.fillText(b.name,BW/2,22)}}
  for(const d of B.drops){if(d.t<0)continue;const tt=d.t,T=DROP_T;let x,y,a=1,sh=1;
    if(tt<T.fall){const q=tt/T.fall;x=d.sx+(d.lx-d.sx)*q;y=d.sy+(d.ly-d.sy)*q-Math.sin(q*Math.PI)*34;sh=q}
    else if(tt<T.sit){const q=(tt-T.fall)/(T.sit-T.fall);x=d.lx;y=d.ly-(q<.25?Math.sin(q/.25*Math.PI)*7:0)}
    else{const q=Math.min(1,(tt-T.sit)/(T.fly-T.sit)),e=q*q,tx=d.k==='gold'?16:d.k==='cube'?BW-62:BW-30;x=d.lx+(tx-d.lx)*e;y=d.ly+(14-d.ly)*e-Math.sin(q*Math.PI)*24;a=1-q*.3;sh=1-q}
    if(sh>0){c.fillStyle=`rgba(0,0,0,${.28*sh})`;c.beginPath();c.ellipse(tt<T.sit?d.lx:x,d.ly+6,(d.k==='item'?11:7)*sh,3*sh,0,0,7);c.fill()}
    c.globalAlpha=a;const pulse=tt>=T.fall&&tt<T.sit?.5+.5*Math.sin(tt*12):0;
    if(d.k==='cube'){c.fillStyle='#7fe3ff';c.beginPath();c.moveTo(x,y-8);c.lineTo(x+7,y);c.lineTo(x,y+8);c.lineTo(x-7,y);c.closePath();c.fill();c.lineWidth=2;c.strokeStyle='#14406a';c.stroke()}
    else if(d.k==='gold'){const rr=d.big?9:5.5;c.fillStyle='#ffd24a';c.beginPath();c.arc(x,y,rr,0,7);c.fill();c.lineWidth=2;c.strokeStyle='#8a5a10';c.stroke();c.fillStyle='#fff3b0';c.fillRect(x-1,y-3,2,6)}
    else{const col=RAR[d.it.r].c;if(pulse){c.save();c.globalAlpha=a*(.35+.35*pulse);c.fillStyle=col;c.beginPath();c.arc(x,y,16+pulse*3,0,7);c.fill();c.restore();c.globalAlpha=a}
      if(d.it.r>=2&&tt>=T.fall&&tt<T.sit){c.save();c.globalAlpha=.25;c.fillStyle=col;c.fillRect(x-3,y-60,6,52);c.restore();c.globalAlpha=a}
      c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(x-11,y-11,22,22,5);else c.rect(x-11,y-11,22,22);c.fill();c.lineWidth=2;c.strokeStyle='#141a30';c.stroke();{const ik=ASSET[itemKey(d.it)];if(ik&&ik.img.naturalWidth)c.drawImage(ik.img,x-10,y-10,20,20);else{c.font='14px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(d.it.ico,x,y+5)}}}
    c.globalAlpha=1}
  c.font='900 13px "Noto Sans KR","Noto Color Emoji",sans-serif';c.lineWidth=3;c.strokeStyle='rgba(10,14,30,.9)';c.textAlign='left';c.fillStyle='#ffe27a';{const gi=ASSET.icon_gold,ok=gi&&gi.img.complete&&gi.img.naturalWidth,gt=(ok?'':'🏅 ')+fmt(S.run?S.run.gold:0),tx=ok?28:8;if(ok)c.drawImage(gi.img,6,5,18,18);c.strokeText(gt,tx,19);c.fillText(gt,tx,19)}c.textAlign='right';c.fillStyle='#bfe0ff';{const it='🧊'+(S.run?S.run.cubes:0)+'  🎒 +'+B.loot.items.length;c.strokeText(it,BW-8,18);c.fillText(it,BW-8,18)}
  if(B.state==='ready'){{const bk=ASSET[B.boss?'banner_darkred':'banner_blue'];if(bk&&bk.img.complete&&bk.img.naturalWidth){const bw=250,bh=bw*bk.img.naturalHeight/bk.img.naturalWidth;c.drawImage(bk.img,BW/2-bw/2,44-bh/2,bw,bh)}else{c.fillStyle='rgba(0,0,0,.45)';c.fillRect(BW/2-100,27,200,34)}}c.fillStyle='#fff';c.font='900 14px "Noto Sans KR","Noto Color Emoji",sans-serif';c.textAlign='center';c.fillText((B.boss?'⚠ 보스':'ROUND '+B.round)+(S.run&&S.run.rsel&&S.run.rsel[B.round]?' · '+B.route.n:''),BW/2,49)}
  c.restore()}
R.battle=()=>{const r=S.run;if(!r){go('main');return}normRun();if(!fUnits().length){go('draw');return}bgm('battle');const st=r.stage,rd=r.round;B=newBattle(st,rd);
  V.innerHTML=`<div class="screen"><div class="bhud"><button class="btn ghost sm" data-act="retreat">◀ 뒤로</button><div style="flex:1;text-align:center;line-height:1.2"><b class="hd" style="font-size:17px">STAGE ${st}</b> <span style="font-size:12px;font-weight:700">${stageName(st)}</span><div class="pips" id="pips" style="justify-content:center;margin-top:3px"></div></div><span class="chip" id="ecount"></span></div>
   <div class="cvwrap"><canvas id="cvb"></canvas></div><div class="synrow">${synHtml(fUnits(),true)}</div><div class="bbar"><button class="btn ghost" data-act="bspd" id="bspd">x${B.speed}</button><button class="btn ghost" data-act="slotup" id="bslot" style="font-size:13px">🧊${r.cubes}<br>칸+${r.slots<SLOT_MAX?SLOT_COST[r.slots-4]:''}</button><button class="btn big" data-act="bstart" id="bstart">전투 시작</button></div></div>`;
  const fit=()=>{CV.c=cvSetup($('#cvb'),360,430).c};fit();curFit=fit;updHud();let tt=0;
  anim=(dt)=>{tt+=dt;let rem=dt*B.speed;while(rem>0){const s=Math.min(rem,.033);bUpdate(s);rem-=s}bDraw(tt);const ec=$('#ecount');if(ec)ec.textContent='적 '+alive('e').length+'/'+B.enemies.length}};
function updHud(){const p=$('#pips');if(!p)return;p.innerHTML=Array.from({length:CFG.rounds},(_,i)=>`<i class="${i+1<B.round?'d':i+1===B.round?'c':''}"></i>`).join('')}
ACT.bstart=()=>{if(!S.run||pulling)return;if(!B||B.state!=='ready')return;if(!fUnits().length){toast(S.run.units.length?'가방의 영웅을 편성 칸으로 끌어 배치하세요':'먼저 캡슐을 뽑아 영웅을 깨우세요');sfx('fail');return}if(needRoute()){routeMap();return}msel=0;B.state='fight';battleOpenFx();bgm(B.boss?'boss':'battle');sfx('click');const b=$('#bstart');if(b){b.textContent='전투 중…';b.classList.add('off')}const w=$('.runwrap');if(w)w.classList.add('busy')};
ACT.bspd=()=>{const v=(S.set.speed||1)%3+1;S.set.speed=v;if(B)B.speed=v;save();const e=$('#bspd');if(e)e.textContent='x'+v};
ACT.retreat=()=>{if(B.state==='fight')confirmBox('후퇴하면 이번 라운드 전투를 처음부터 다시 시작합니다.',()=>{flushDrops();go('draw')},'후퇴');else go('draw')};
function endBattle(win){const r=S.run;if(r)r.lastStat=statList();
  if(!win){sfx('lose');if(r){r.lives=(r.lives==null?CFG.lives+(S.up.life||0):r.lives)-1;save()}const lv=r?r.lives:0;
    if(lv<=0){openModal(`<div class="bn red"><span>원정 실패</span></div><p style="text-align:center;font-size:14px;line-height:1.6">남은 목숨이 없습니다. 이번 원정은 여기까지입니다.<br>모은 🪙 골드로 <b>스킬트리</b>와 <b>유물</b>을 강화해 더 강해진 뒤 다시 도전하세요.</p>${statsHtml(statList())}<button class="btn" style="width:100%" data-act="giveup2">돌아가서 강해지기</button>`,'mid',true);$('#mroot .mod').dataset.lock=1;return}
    openModal(`<div class="bn red"><span>패배…</span></div><p style="text-align:center;font-size:14px;line-height:1.6">영웅들이 쓰러졌습니다. 남은 목숨 <b style="color:#ff6a6a">${'❤️'.repeat(lv)}${'🖤'.repeat(Math.max(0,CFG.lives+(S.up.life||0)-lv))}</b><br>위로 금화가 조금 주어집니다. 소환과 합성, 장비 장착으로 전열을 정비해 재도전하세요.</p>${statsHtml(statList())}<div class="grid2"><button class="btn ghost" data-act="giveup2">원정 포기</button><button class="btn" data-act="retry">재도전 준비</button></div>`,'mid',true);$('#mroot .mod').dataset.lock=1;return}
  if(!(B.boss&&jingle('jingle_stage_clear')))sfx('win');const st=B.stage,g=stG(st),loot=B.loot;let gems=0,stn=0,gst=0,bonus=0,newChar=null,newRel=null;
  const winG=Math.round(baseCost(st)*winPullsOf(st)*(1+.08*S.up.winG));r.gold+=winG;if(relicLv('piggy')&&!B.boss)r.gold+=Math.round(r.gold*(.03+.015*relicLv('piggy')));
  let clear=false,first=false;
  if(B.boss){clear=true;first=st>S.best;const mg=Math.pow(g,CFG.metaExp);bonus+=Math.round(800*mg*(first?1.4:.5)*(1+.08*S.up.clearG)*(1+(relicLv('magnet')?.1+.05*relicLv('magnet'):0)));
    const rw=STORY_REWARD[st];if(first&&rw&&!S.owned[rw]){S.owned[rw]=1;newChar=CLS[rw]}if(first&&st%3===0)newRel=grantRelic()}
  const RT=B.route||ROUTES.flat;let rwTxt='';if(clear&&RT.boss){bonus=Math.round(bonus*RT.boss);gems=Math.round(gems*RT.boss);rwTxt='골드 ×'+RT.boss}if(!clear){if(RT.cube){r.cubes=(r.cubes||0)+RT.cube;rwTxt+='큐브 +'+RT.cube+' '}if(RT.balls&&r.pool){addBalls(RT.balls[0],RT.balls[1]);rwTxt+=GR[RT.balls[0]].n+' 공 +'+RT.balls[1]+' '}if(RT.card){r.extraCard=(r.extraCard||0)+1;rwTxt+='카드 +1'}if(RT.merchant){r.merchant=1;rwTxt+='상인 방문'}}
  S.gold+=bonus;S.gems+=gems;if(!clear){stn=(Math.random()<cubeChance(st)?1:0)+(B.boss?1:0)+cardN('mine')+(relicLv('crystal')&&Math.random()<.2+.1*relicLv('crystal')?1:0);if(Math.random()<.06*S.up.cubeW)stn++;r.cubes=(r.cubes||0)+stn;if(feat('stone')){gst+=stoneRoll(st);if(B.boss)gst++}if(gst)r.stones=(r.stones||0)+gst}
  if(clear){const left=Math.round(r.gold*.5*Math.pow(g,CFG.metaExp-1));S.gold+=left;bonus+=left;if(first)S.best=Math.max(S.best,st);resetRunItems();S.run=null;if(first&&(st<CFG.stages||isAbyss(st)||S.seen.epi))S.sel=st+1}else{if(r.foes)delete r.foes[r.round];r.round++}save();
  openModal(`<div class="bn ${clear?'gold':'blue'}"><span>${clear?'STAGE CLEAR!':'ROUND '+B.round+' 클리어'}</span></div>
   <div class="row" style="justify-content:center;flex-wrap:wrap;margin:6px 0 10px"><span class="chip">🏅 +${fmt(loot.gold+winG)}</span>${bonus?`<span class="chip">🪙 +${fmt(bonus)}</span>`:''}${stn?`<span class="chip">🧊 +${stn}</span>`:''}${gst?`<span class="chip" style="background:#2b6fd6;color:#fff">💠 전직석 +${gst}</span>`:''}</div>
   <div class="dim" style="text-align:center;font-size:11px;margin:-4px 0 8px">처치 금화 ${fmt(loot.gold)} + 승리 보너스 ${fmt(winG)}</div>${rwTxt?`<div style="text-align:center;font-size:12px;margin:-4px 0 8px">${RT.ico} ${RT.n} 보상: <b>${rwTxt}</b></div>`:''}
   ${newChar?`<div class="panel" style="border-color:var(--gold2);margin-bottom:8px"><div class="row"><div class="hc reveal" style="--gc:${GR[newChar.grade].c};width:84px;flex:none"><span class="tr">${GR[newChar.grade].n}</span>${hcv(newChar.job,newChar.tier,newChar.path,70,newChar.job2||'')}</div><div style="font-size:13px;line-height:1.5"><b>🎁 스토리 보상 · 새 캐릭터</b><br><span class="hd" style="font-size:18px">${newChar.name}</span><br><span class="dim">이제 이 캐릭터로 전직할 수 있습니다</span></div></div></div>`:''}
   ${statsHtml(statList())}${newRel?relicCard(newRel):''}${loot.items.length?`<div class="col">${loot.items.map(it=>`<div class="item" style="--gc:${RAR[it.r].c}"><span class="ic">${itemIco(it)}</span><span class="tx"><b style="color:${RAR[it.r].c}">${it.name}</b> <span class="pill">${RAR[it.r].n}</span><br>${itemTxt(it)}</span></div>`).join('')}</div>`:'<div class="dim" style="text-align:center;font-size:12px">이번 전투에서 장비 드롭은 없었습니다</div>'}${loot.sold?`<div class="dim" style="text-align:center;font-size:11px;margin-top:6px">보관함이 가득 차 장비 ${loot.sold}개가 자동 판매되었습니다</div>`:''}
   <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-act="retreat2">메인으로</button><button class="btn" data-act="${clear?'nextstage':'nextround'}">${clear?(st>=CFG.stages?'완료':'확인'):'다음 라운드 준비'}</button></div>`,'mid',true);$('#mroot .mod').dataset.lock=1;paintAll($('#mroot'));if(clear)setTimeout(()=>{const bn=$('#mroot .bn');domFx('stage_clear',bn,200,1.1,{dy:-40});domFx('stage_clear',bn,150,1.1,{dx:-110,dy:-20});domFx('stage_clear',bn,150,1.1,{dx:110,dy:-20})},60)}
ACT.retreat2=()=>{sfx('click');go('main')};
ACT.retry=()=>{const r=S.run;r.gold+=pullCost()*2;save();go('draw')};
ACT.giveup2=()=>{resetRunItems();S.run=null;save();go('main')};
function postRound(){nextStep()}
ACT.nextround=()=>{closeModal();go('draw');postRound()};
const WARES=[{k:'b2',n:'영웅 공 2개',ico:'💜',c:2.2,fn:()=>addBalls(2,2)},{k:'b3',n:'전설 공 1개',ico:'🌟',c:4.5,fn:()=>addBalls(3,1)},{k:'gear',n:'장비 (희귀 이상)',ico:'🗡️',c:2.5,fn:()=>{const it=genItem(S.run.stage,2);addItem(it)}},{k:'cube',n:'큐브 2개',ico:'🧊',c:3,fn:()=>{S.run.cubes+=2}},{k:'card',n:'카드 1장 선택',ico:'🃏',c:4,fn:()=>{S.run.extraCard=(S.run.extraCard||0)+1}},{k:'aw',n:'각성 뽑기 3회',ico:'💠',c:3.5,fn:()=>{S.run.awaken=(S.run.awaken||0)+3}}];
function openMerchant(){const r=S.run;if(!r.mwares)sfx('merchant_bell');if(!r.mwares)r.mwares=WARES.slice().sort(()=>Math.random()-.5).slice(0,3).map(w=>({k:w.k,p:Math.round(baseCost(r.stage)*w.c),sold:0}));save();
  openModal(`${ASSET.npc_merchant?`<img src="${ASSET.npc_merchant.url}" alt="" style="display:block;height:110px;margin:0 auto 4px">`:''}<h2 class="hd" style="text-align:center;margin:0 0 4px">🧳 떠돌이 상인</h2><p class="dim" style="text-align:center;font-size:12px;margin:0 0 10px">이번 원정의 금화로 살 수 있습니다 · 보유 🏅 ${fmt(r.gold)}</p><div class="cards">${r.mwares.map((m,i)=>{const w=WARES.find(x=>x.k===m.k);return`<button class="card r1" data-act="mbuy" data-i="${i}" ${m.sold||r.gold<m.p?'disabled':''} style="${m.sold?'opacity:.4':''}"><span class="ci">${w.ico}</span><b>${w.n}</b><span class="cd">${m.sold?'판매 완료':'🏅 '+fmt(m.p)}</span></button>`}).join('')}</div><button class="btn ghost" style="width:100%;margin-top:10px" data-act="mleave">떠나기</button>`,'mid',true);$('#mroot .mod').dataset.lock=1}
ACT.mbuy=d=>{const r=S.run,m=r&&r.mwares&&r.mwares[+d.i];if(!m||m.sold)return;if(r.gold<m.p){sfx('fail');return}r.gold-=m.p;m.sold=1;WARES.find(x=>x.k===m.k).fn();save();sfx('coin');openMerchant()};
ACT.mleave=()=>{const r=S.run;r.merchant=0;r.mwares=null;save();closeModal();if(cur==='draw')R.draw();setTimeout(nextStep,200)};
ACT.nextstage=()=>{closeModal();if(S.best>=CFG.stages&&!S.seen.epi){playStory('epi',()=>go('main'));return}go('main')};
