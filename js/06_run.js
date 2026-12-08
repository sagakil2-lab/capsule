/* ---------------- 원정: 소환 · 합성 ---------------- */
/* ---------------- 원정 카드 · 뽑기 공 ---------------- */
const POOL_BASE=20,POOL_MAX=40,BALLC=['#9aa6bd','#4aa3ff','#b36bff','#ffb02e'];
function classIdOf(u){if(u.job2){const[a,b]=[u.job,u.job2].sort((x,y)=>JOB_KEYS.indexOf(x)-JOB_KEYS.indexOf(y));return a+'_'+b+'_'+(u.tier>=6?6:2)}const g=stageOfTier(u.tier);return g<2?u.job+'_1':u.job+'_'+g+(u.path||'A')}
function markOwned(u){const id=classIdOf(u);if(CLS[id])S.owned[id]=1}
function hasCard(id){return!!(S.run&&S.run.cards&&S.run.cards.some(c=>c.id===id))}
function cardN(id){return S.run&&S.run.cards?S.run.cards.filter(c=>c.id===id).length:0}
/* 직업 가중치: 카드(직업의 물결·직업 배제)와 유물(운명의 실타래)로 공의 직업 확률을 올리거나 내립니다 */
function jobW(j){const r=S.run;if(r&&r.jobs&&!JOBS[j].sup&&!r.jobs.includes(j))return 0;let w=((r&&r.jw&&r.jw[j])||1)*(JOBS[j].sup?(r&&r.jobs?.27:.45):1);const L=relicLv('loom');if(L){if(S.favJob===j)w*=1.3+.15*L;if(S.banJob===j)w*=Math.max(.1,.7-.1*L)}return w}
function jobPick(){const ws=JOB_KEYS.map(jobW),t=ws.reduce((a,b)=>a+b,0);let x=Math.random()*t;for(let i=0;i<JOB_KEYS.length;i++){x-=ws[i];if(x<=0)return JOB_KEYS[i]}return JOB_KEYS[0]}
/* ===== 직업 룰렛: 원정 시작 시 3직업 (앞줄 1 · 뒷줄 1 · 자유 1), 1회 다시 돌리기 ===== */
const ROLE_F=['soldier','rogue'],ROLE_B=['archer','mage','priest'],ROLE_N=['앞줄','뒷줄','자유'],ROLE_I=['🛡️','🏹','🎲'];
function rollSlot(i,cur){const used=cur.filter((x,k)=>k!==i&&x);const pool=(i===0?ROLE_F:i===1?ROLE_B:FIGHT_KEYS).filter(j=>!used.includes(j)&&j!==cur[i]);return pick(pool.length?pool:(i===0?ROLE_F:i===1?ROLE_B:FIGHT_KEYS).filter(j=>!used.includes(j)))}
function rollJobs(){const c=[null,null,null];for(let i=0;i<3;i++)c[i]=rollSlot(i,c);return c}
function needRoulette(){const r=S.run;if(!r||r.jobs)return false;if(r.round===1&&!r.units.length)return true;r.jobs=FIGHT_KEYS.slice();return false}
function rouletteHtml(){const r=S.run,J=r.jobsTmp;const bonds=[[0,1],[0,2],[1,2]].map(([a,b])=>bondOf(J[a],J[b]));
  return`<h2 class="hd" style="text-align:center;margin:0">🎰 원정 직업 룰렛</h2><p class="dim" style="text-align:center;font-size:12px;margin:2px 0 10px">이번 원정의 캡슐에서는 이 세 직업만 나옵니다 (점성가는 가끔 섞여 나옴)</p>
   <div class="jrl">${J.map((j,i)=>`<div class="jrs" data-i="${i}"><div class="jro">${IC('role_'+['front','back','free'][i],ROLE_I[i])} ${ROLE_N[i]}</div><div class="jrr"><div class="jrf">${hcv(j,1,'',96)}</div></div><b class="jrj">${JOBS[j].ico} ${JOBS[j].name}</b><button class="btn ghost sm" data-act="rre" data-i="${i}" ${r.jreroll>0?'':'disabled'}>🎲 다시 돌리기</button></div>`).join('')}</div>
   <div class="jrbs"><div class="dim" style="font-size:11px;margin-bottom:4px">이 조합으로 만들 수 있는 <b>결속</b> 시너지</div>${bonds.map(b=>`<div class="jrb">${IC(b.img,b.ico)} <b>${b.n}</b> <span class="dim">${JOBS[b.a].name}+${JOBS[b.b].name}</span><br><small>${b.d[0]} → 2명씩: ${b.d[1]}</small></div>`).join('')}</div>
   <div class="dim" style="font-size:11px;text-align:center;margin:6px 0">다시 돌리기 ${r.jreroll}회 남음 · 앞줄 칸은 병사·도적, 뒷줄 칸은 궁사·마법사·사제 중에서 나옵니다</div>
   <button class="btn big" style="width:100%" data-act="rgo">⚔️ 이 직업들로 원정 시작</button>`}
function rouletteSpin(idx){const els=[...document.querySelectorAll('#mroot .jrs')].filter(e=>idx==null||+e.dataset.i===idx);sfx('spin');
  els.forEach((el,k)=>{const i=+el.dataset.i,face=el.querySelector('.jrf'),pool=i===0?ROLE_F:i===1?ROLE_B:FIGHT_KEYS;el.classList.add('spin');let n=0;const iv=setInterval(()=>{face.innerHTML=hcv(pool[n++%pool.length],1,'',96);paintAll(face)},70);
    setTimeout(()=>{clearInterval(iv);face.innerHTML=hcv(S.run.jobsTmp[i],1,'',96);paintAll(face);el.classList.remove('spin');el.classList.add('land');sfx('route_select');setTimeout(()=>el.classList.remove('land'),500)},700+k*350)})}
function openRoulette(spin){const r=S.run;if(!r.jobsTmp){r.jobsTmp=rollJobs();r.jreroll=r.jreroll==null?1+(S.up.jreroll||0):r.jreroll;save()}openModal(rouletteHtml(),'wide rltm');paintAll($('#mroot'));if(spin)rouletteSpin()}
ACT.rre=d=>{const r=S.run;if(!r||!r.jobsTmp||r.jreroll<=0)return;const i=+d.i;r.jobsTmp[i]=rollSlot(i,r.jobsTmp);r.jreroll--;save();openRoulette();rouletteSpin(i)};
ACT.rgo=()=>{const r=S.run;if(!r||!r.jobsTmp)return;r.jobs=r.jobsTmp.slice();delete r.jobsTmp;(r.pool||[]).forEach(b=>{if(!JOBS[b.job].sup||Math.random()>.27/3.27)b.job=jobPick()});save();sfx('ok');closeModal();R.draw()};
function mkBall(g,job){const r=S.run;if(g==null){g=rollGrade();if(hasCard('luck_up'))g=Math.max(g,rollGrade())}return{id:(r.bid=(r.bid||0)+1),job:job||jobPick(),grade:g}}
function refillPool(){const r=S.run;r.pool=r.pool||[];while(r.pool.length<POOL_BASE)r.pool.push(mkBall())}
function addBalls(g,n,job){const r=S.run;for(let i=0;i<n&&r.pool.length<POOL_MAX;i++)r.pool.push(mkBall(g,job))}
function removeBalls(pred,n){const r=S.run;let k=0;for(let i=r.pool.length-1;i>=0&&k<n;i--)if(pred(r.pool[i])){r.pool.splice(i,1);k++}return k}
const CRAR=[{n:'일반',w:60},{n:'희귀',w:30},{n:'영웅',w:10}];
const CARDS={
 gold_ball:{n:'황금 공',ico:'🌟',r:1,st:1,d:()=>'기계에 전설 공 1개와 영웅 공 2개를 넣습니다',ap:()=>{addBalls(3,1);addBalls(2,2)}},
 purge:{n:'불량 공 회수',ico:'🧹',r:0,st:1,d:()=>'기계에서 일반 공을 최대 6개 빼고 희귀 공 2개를 넣습니다',ap:()=>{removeBalls(b=>b.grade===0,6);addBalls(1,2)}},
 job_fav:{n:'직업 편애',ico:'🎯',r:0,st:1,d:c=>`${JOBS[c.job].ico} ${JOBS[c.job].name} 공 5개를 넣습니다 (희귀 이상 1개 포함)`,ap:c=>{addBalls(null,4,c.job);addBalls(1+(Math.random()<.3?1:0),1,c.job)}},
 job_tide:{n:'직업의 물결',ico:'🌊',r:0,st:1,d:c=>`앞으로 채워지는 공에서 ${JOBS[c.job].ico} ${JOBS[c.job].name} 확률 크게 증가 (×2.5)`,ap:c=>{const r=S.run;r.jw=r.jw||{};r.jw[c.job]=(r.jw[c.job]||1)*2.5}},
 job_ban:{n:'직업 배제',ico:'🚫',r:0,st:1,d:c=>`${JOBS[c.job].ico} ${JOBS[c.job].name} 공을 기계에서 모두 빼고, 앞으로 거의 나오지 않게 합니다 (×0.2)`,ap:c=>{const r=S.run;r.jw=r.jw||{};r.jw[c.job]=(r.jw[c.job]||1)*.2;removeBalls(b=>b.job===c.job,99);refillPool()}},
 star_bless:{n:'별의 축복',ico:'⭐',r:1,st:1,d:()=>'이번 원정 뽑기에서 2성 영웅 확률 +15%',ap:()=>{S.run.s2=(S.run.s2||0)+.15}},
 galaxy:{n:'은하의 축복',ico:'🌌',r:2,st:1,minSt:12,d:()=>'이번 원정 뽑기에서 3성 영웅 확률 +6%',ap:()=>{S.run.s3=(S.run.s3||0)+.06}},
 discount:{n:'할인 쿠폰',ico:'🎟️',r:0,d:()=>'이번 원정의 뽑기 비용 -20%'},
 freeze:{n:'가격 동결',ico:'⏸️',r:1,d:()=>'지금부터 뽑기 비용이 더 오르지 않습니다',ap:()=>{S.run.freeze=S.run.pulls}},
 gamble:{n:'도박사의 동전',ico:'🪙',r:1,d:()=>'뽑을 때마다 30% 확률로 비용을 돌려받고, 15% 확률로 비용을 한 번 더 냅니다'},
 twin:{n:'쌍둥이 공',ico:'👯',r:1,d:()=>'뽑기 때 15% 확률로 같은 영웅 1명이 더 나옵니다'},
 awaken:{n:'각성의 공',ico:'💠',r:1,st:1,d:()=>'다음 뽑기 5회는 한 단계 높은 영웅이 나옵니다',ap:()=>{S.run.awaken=(S.run.awaken||0)+5}},
 scope:{n:'투시경',ico:'🔭',r:1,d:()=>'다음에 나올 공이 기계 안에 표시됩니다'},
 luck_up:{n:'행운의 클로버',ico:'🍀',r:1,d:()=>'새로 채워지는 공의 등급을 두 번 굴려 높은 쪽으로 정합니다'},
 chaos:{n:'혼돈의 공',ico:'🌀',r:2,st:1,d:()=>'기계 안 모든 공의 등급을 세 번 굴려 가장 높은 등급으로 다시 정합니다',ap:()=>{S.run.pool.forEach(b=>{b.grade=Math.max(rollGrade(),rollGrade(),rollGrade())});MS.shake=1}},
 iron:{n:'강철 의지',ico:'🛡️',r:0,d:()=>'병사 계열 체력 +30%'},
 eagle:{n:'매의 눈',ico:'🏹',r:0,d:()=>'궁사 계열 공격 +30%'},
 overload:{n:'마력 폭주',ico:'🔮',r:0,d:()=>'마법사 계열 스킬 쿨타임 -25%'},
 grace:{n:'은총',ico:'✨',r:0,d:()=>'사제 계열 치유량 +50%'},
 poison:{n:'독날',ico:'🗡️',r:0,d:()=>'도적 계열 치명타 피해 +60%'},
 warcry:{n:'전투 함성',ico:'📯',r:0,d:()=>'전투 시작 6초간 아군이 주는 피해 +40%'},
 loot:{n:'전리품 사냥',ico:'💰',r:0,d:()=>'처치 금화 +40%'},
 alchemy:{n:'연금술',ico:'⚗️',r:0,d:()=>'영웅 판매 금화 2배'},
 hybrid_bless:{n:'혼혈의 축복',ico:'🧬',r:1,d:()=>'복합 직업 모든 능력치 +25%'},
 elite:{n:'소수 정예',ico:'👑',r:1,d:()=>'편성 영웅이 4명 이하면 공격·체력 +25%'},
 mine:{n:'큐브 광맥',ico:'⛏️',r:1,st:1,d:()=>'즉시 큐브 +3, 라운드 승리 큐브 +1',ap:()=>{S.run.cubes+=3}},
 versatile:{n:'다재다능',ico:'🎭',r:2,d:()=>'편성에 있는 모든 직업의 시너지 인원 +1'},
 army:{n:'증원',ico:'🚩',r:2,st:1,d:()=>'편성 칸 +1 (이미 최대면 큐브 +3)',ap:()=>{const r=S.run;if(r.slots<SLOT_MAX)r.slots++;else r.cubes+=3}},
 cursed:{n:'저주받은 금화',ico:'💀',r:2,st:1,d:()=>'즉시 뽑기 6회분 금화를 받지만, 적 능력치 +15%',ap:()=>{S.run.gold+=pullCost()*6}}};
function rollCards(n){const out=[],taken=new Set((S.run.cards||[]).map(c=>c.id));
  for(let k=0;k<40&&out.length<n;k++){const x=Math.random()*100,rr=x<60?0:x<90?1:2;const ids=Object.keys(CARDS).filter(id=>CARDS[id].r===rr&&(!CARDS[id].minSt||S.run.stage>=CARDS[id].minSt)&&(CARDS[id].st||!taken.has(id))&&!out.some(o=>o.id===id));if(!ids.length)continue;const id=pick(ids);out.push({id,job:pick(S.run.jobs?S.run.jobs.concat(['astro']):JOB_KEYS)})}return out}
function cardDesc(c){return CARDS[c.id].d(c)}
function cardHtml(c,i){const C=CARDS[c.id];const fr=ASSET[['card_frame_common','card_frame_rare','card_frame_epic'][C.r]],ico=IC('card_'+c.id,['job_fav','job_tide','job_ban'].includes(c.id)?JOBS[c.job].ico:C.ico),pill=`<span class="pill" style="background:${['#9aa6bd','#4aa3ff','#b36bff'][C.r]};color:#111">${CRAR[C.r].n}</span>`;
  if(fr)return`<button class="card fr r${C.r}" data-act="cpick" data-i="${i}"><div class="cfr" style="background-image:url(${fr.url})"><span class="ci">${ico}</span><b class="cn">${C.n}</b>${pill}</div><span class="cd">${cardDesc(c)}</span></button>`;
  return`<button class="card r${C.r}" data-act="cpick" data-i="${i}"><span class="ci">${ico}</span><b>${C.n}</b>${pill}<span class="cd">${cardDesc(c)}</span></button>`}
function cardPick(){const r=S.run;if(!r)return;if(!r.cardOpts)r.cardOpts=rollCards(3);save();showCards()}
function showCards(){const r=S.run;sfx('card_flip');setTimeout(()=>document.querySelectorAll('#mroot .card').forEach((c,i)=>setTimeout(()=>domFx('card_reveal',c,c.getBoundingClientRect().width*1.3,.5),i*90)),30);openModal(`<h2 class="hd" style="text-align:center;margin:0 0 4px">🃏 카드 선택</h2><p class="dim" style="text-align:center;font-size:12px;margin:0 0 10px">ROUND ${r.round-1} 돌파 보상 · 고른 카드는 이번 원정 동안 유지됩니다</p><div class="cards">${r.cardOpts.map(cardHtml).join('')}</div><button class="btn ghost sm" style="width:100%;margin-top:10px" data-act="creroll" ${r.cubes<1?'disabled':''}>🔄 다시 뽑기 🧊1 (보유 ${r.cubes})</button>`,'mid',true);$('#mroot .mod').dataset.lock=1}
ACT.cpickOld=0;ACT.cpick=d=>{const r=S.run;if(!r||!r.cardOpts)return;{const el=document.querySelectorAll('#mroot .card')[+d.i];if(el)domFx('card_pick',el,el.getBoundingClientRect().width*1.6,.7)}const c=r.cardOpts[+d.i];if(!c)return;r.cards=r.cards||[];r.cards.push(c);if(CARDS[c.id].ap)CARDS[c.id].ap(c);r.cardDone=r.cardDone||{};const sch=[4,7,10].includes(r.round)&&!r.cardDone[r.round];if(sch)r.cardDone[r.round]=1;else if(r.extraCard>0)r.extraCard--;r.cardOpts=null;save();sfx('card_pick');closeModal();toast('카드 획득: '+CARDS[c.id].n);if(cur==='draw')R.draw();setTimeout(nextStep,250)};
ACT.creroll=()=>{const r=S.run;if(!r||r.cubes<1){sfx('fail');return}r.cubes--;r.cardOpts=rollCards(3);save();sfx('spin');showCards()};
const CSHOP=[{k:'stone',ico:'💠',n:'전직석 +1',c:4,inc:2},{k:'bag',ico:'🎒',n:'가방 +2',c:2},{k:'b2',ico:'💜',n:'영웅 공 +1',c:2},{k:'b3',ico:'🌟',n:'전설 공 +1',c:5},{k:'clean',ico:'🧹',n:'일반 공 -3',c:1},{k:'sq2',ico:'⭐',n:'별빛 주입 · 다음 뽑기 3회 2성 확정',c:3},{k:'sq3',ico:'🌌',n:'성운 주입 · 다음 뽑기 1회 3성 확정',c:6,minSt:10},{k:'pdisc',ico:'🏷️',n:'흥정 · 뽑기 비용 -8%',c:3,max:3},{k:'pslow',ico:'📉',n:'가격 안정 · 뽑기 비용 상승률 절반',c:4,max:1}];
const cshopCost=(it,r)=>it.c+(it.inc?(it.inc*((r&&r.stoneBuy)||0)):0);
ACT.cshop=d=>{const r=S.run;if(!r)return;if(B&&B.state==='fight'){toast('전투 중에는 사용할 수 없어요');return}const it0=CSHOP.find(x=>x.k===d.k);if(!it0)return;const it=Object.assign({},it0,{c:cshopCost(it0,r)});if(r.cubes<it.c){toast('🧊 큐브가 부족합니다');sfx('fail');return}
  if(it.k==='stone'){r.stones=(r.stones||0)+1;r.stoneBuy=(r.stoneBuy||0)+1;toast('💠 전직석 +1 (보유 '+r.stones+')')}
  else if(it.k==='bag'){if(r.bagCap>=BAG_MAX){toast('가방이 최대입니다');return}r.bagCap=Math.min(BAG_MAX,r.bagCap+2)}
  else if(it.k==='b2'||it.k==='b3'){if(r.pool.length>=POOL_MAX){toast('기계가 가득 찼습니다');return}addBalls(it.k==='b2'?2:3,1);MS.shake=.5;FXQ.push(['ball_add','#cvm',140,.7])}
  else if(it.k==='clean'){if(!removeBalls(b=>b.grade===0,3)){toast('일반 공이 없습니다');return}refillPool();MS.shake=.5}
  else if(it.k==='sq2'){r.sq2=(r.sq2||0)+3;toast('⭐ 다음 뽑기 3회는 2성!')}
  else if(it.k==='sq3'){if(r.stage<10)return;r.sq3=(r.sq3||0)+1;toast('🌌 다음 뽑기 1회는 3성!')}
  else if(it.k==='pdisc'){if((r.pdisc||0)>=3){toast('더 이상 깎을 수 없어요');return}r.pdisc=(r.pdisc||0)+1;toast('🏷️ 뽑기 비용 -8% (×'+r.pdisc+')')}
  else if(it.k==='pslow'){if(r.pslowAt!=null){toast('이미 적용했어요');return}r.pslowAt=r.pulls;toast('📉 앞으로 뽑기 비용이 절반 속도로 오릅니다')}
  r.cubes-=it.c;save();sfx('open');R.draw()};
function openCshop(){const r=S.run;if(!r)return;if(B&&B.state==='fight'){toast('전투 중에는 사용할 수 없어요');return}
  const row=(act,k,ico,n,c,dis,tip)=>`<button class="btn ghost cso" data-act="${act}" ${k?`data-k="${k}"`:''} ${dis?'disabled':''}><span class="csi">${ico}</span><span class="tx"><b>${n}</b><span class="dim">${tip}</span></span><span class="cc">🧊${c}</span></button>`;
  openModal(`<h2 class="hd" style="text-align:center;margin:0">🧊 큐브 상점</h2><p class="dim" style="text-align:center;font-size:12px;margin:2px 0 10px">보유 큐브 <b style="color:var(--ink)">${r.cubes}</b>개 · 이번 원정에서만 쓰입니다</p><div class="col">
   ${r.slots<SLOT_MAX?row('slotup','',IC('shop_slot','🔓'),'편성 칸 +1 ('+r.slots+' → '+(r.slots+1)+')',SLOT_COST[r.slots-4],r.cubes<SLOT_COST[r.slots-4],'전장에 세울 수 있는 영웅 수가 늘어납니다'):''}
   ${CSHOP.filter(it=>!it.minSt||r.stage>=it.minSt).map(it=>row('cshop',it.k,IC({bag:'shop_bag',b2:'shop_ball_epic',b3:'shop_ball_legend',clean:'shop_clean',sq2:'shop_star2',sq3:'shop_star3',pdisc:'shop_discount',pslow:'shop_slow',stone:'shop_stone'}[it.k],it.ico),it.n+(it.k==='pdisc'?' ('+(r.pdisc||0)+'/3)':it.k==='pslow'&&r.pslowAt!=null?' (적용됨)':'')+(it.k==='sq2'&&r.sq2?' · 남은 '+r.sq2+'회':'')+(it.k==='stone'?' (보유 '+(r.stones||0)+')':''),cshopCost(it,r),r.cubes<cshopCost(it,r)||(it.k==='pdisc'&&(r.pdisc||0)>=3)||(it.k==='pslow'&&r.pslowAt!=null),{stone:'3성 영웅을 짝 없이 전직시키는 돌. 살 때마다 값이 2씩 오릅니다',bag:'가방 칸이 2개 늘어납니다 (최대 '+BAG_MAX+')',b2:'뽑기 기계에 영웅 등급 공을 넣습니다',b3:'뽑기 기계에 전설 등급 공을 넣습니다',clean:'기계 속 일반 공을 3개 빼냅니다',sq2:'뽑기로 나오는 영웅이 2성으로 나옵니다 (합성 2번 아낌)',sq3:'뽑기로 나오는 영웅이 3성으로 나옵니다 (10스테이지부터)',pdisc:'이번 원정 뽑기 비용이 8% 싸집니다 (최대 3번)',pslow:'이번 원정에서 뽑을 때마다 오르는 비용이 절반만 오릅니다'}[it.k])).join('')}
  </div><button class="btn ghost" style="width:100%;margin-top:10px" data-act="close">닫기</button>`,'mid');$('#mroot .mod').classList.add('cshopm')}
ACT.cshopo=()=>{sfx('click');openCshop()};
const ROUTES={
 flat:{n:'평탄한 길',ico:'🌿',em:1,n2:0,gm:1,im:1,d:'기본 난이도 · 기본 보상'},
 short:{n:'지름길',ico:'🏃',em:.8,n2:-1,gm:.6,im:0,d:'적 1명 감소·능력치 -20% · 처치 금화 -40% · 장비 드랍 없음'},
 supply:{n:'보급로',ico:'⛺',em:1,n2:0,gm:.7,im:1,cube:1,d:'기본 난이도 · 처치 금화 -30% · 승리 시 큐브 +1'},
 lucky:{n:'행운의 오솔길',ico:'🍀',em:.9,n2:0,gm:.5,im:1,balls:[1,2],d:'적 능력치 -10% · 처치 금화 -50% · 승리 시 희귀 공 2개'},
 elite:{n:'정예의 길',ico:'⚔️',em:1.4,n2:0,gm:1.7,im:1.5,cube:1,d:'적 능력치 +40% · 처치 금화 +70% · 승리 시 큐브 +1'},
 horde:{n:'습격로',ico:'👹',em:1,n2:2,gm:1.5,im:2,d:'적 2명 증가 · 처치 금화 +50% · 장비 드랍 2배'},
 canyon:{n:'황금 협곡',ico:'💰',em:1.3,n2:0,gm:1.2,im:1,balls:[3,1],d:'적 능력치 +30% · 처치 금화 +20% · 승리 시 전설 공 1개'},
 curse:{n:'저주받은 길',ico:'💀',em:1.6,n2:0,gm:1,im:1,card:1,d:'적 능력치 +60% · 승리 시 카드 1장 추가 선택'},
 bossA:{n:'정면 돌파',ico:'🛡️',em:1,n2:0,gm:1,im:1,d:'기본 보스 전투 · 기본 보상'},
 bossB:{n:'분노한 보스',ico:'🔥',em:1.35,n2:0,gm:1.3,im:1,boss:1.6,d:'보스 능력치 +35% · 클리어 골드 ×1.6'},
 merchant:{n:'상인의 길',ico:'🧳',em:1,n2:0,gm:.8,im:1,merchant:1,d:'처치 금화 -20% · 승리 후 떠돌이 상인 방문'}};
function routeOpts(rd){const r=S.run;r.routes=r.routes||{};if(!r.routes[rd]){const o=rd===CFG.rounds?['bossA','bossB']:[pick(['flat','short','supply','lucky','merchant']),pick(['elite','horde','canyon','curse'])];if(Math.random()<.5)o.reverse();r.routes[rd]=o;const pool=REGION[thIdx(r.stage)]||REGION[0],a=Math.floor(Math.random()*pool.length);let b=Math.floor(Math.random()*(pool.length-1));if(b>=a)b++;(r.rgn=r.rgn||{})[rd]=[[pool[a],ri(5,45)],[pool[b],ri(55,95)]]}return r.routes[rd]}
/* 갈림길 지역 이름 (테마별) — 어느 쪽이 안전한지는 숨기고 지역 이름·풍경만 보여 줍니다 */
const REGION=[
 ['양치기 언덕','들꽃 개울','풍차 고개','민들레 들판','오래된 돌다리','반딧불 둔덕'],
 ['이끼 낀 오솔길','버섯 그늘','속삭이는 샘','덩굴 터널','고목의 뿌리','안개 늪가'],
 ['녹슨 레일','수정 갱도','버려진 승강기','박쥐 동굴','무너진 지지대','광부의 쉼터'],
 ['붉은 모래톱','말라붙은 우물','뼈의 협곡','신기루 언덕','바람 깎인 바위','상인의 폐허'],
 ['눈꽃 숲','얼음 다리','서리 동굴','빙벽 계단','털복숭이 고개','눈보라 야영지'],
 ['검은 재 들판','용암 개울','유황 동굴','불씨 계단','흑요석 다리','끓는 샘'],
 ['무너진 납골당','촛불 회랑','해골 정원','녹슨 철문','망자의 계단','종지기 탑'],
 ['떠도는 섬','무지개 다리','바람개비 탑','구름 웅덩이','깃털 둥지','번개 기둥'],
 ['갈라진 대지','핏빛 성문','뒤틀린 숲','악마의 시장','타락한 예배당','불타는 해자'],
 ['그림자 회랑','부서진 별 정원','침묵의 홀','거울 미궁','허공 계단','끝없는 복도']];
function needRoute(){const r=S.run;return !!(r&&r.round>1&&!(r.rsel||{})[r.round])}
function curRoute(){const r=S.run;if(r&&r.round===1)return ROUTES.flat;if(!r||!r.rsel||!r.rsel[r.round])return null;const o=routeOpts(r.round);return ROUTES[o[r.rsel[r.round]==='A'?0:1]]}
function routeHtml(r){const R=curRoute();return R&&r.round>1?`<span class="chip rnow" data-tip="${qa('<b>'+R.n+'</b><br>'+R.d)}">${IC('route_'+routeOpts(r.round)[(r.rsel||{})[r.round]==='B'?1:0],R.ico)} ${R.n}</span>`:''}
function routeMap(){const r=S.run;if(!r||!needRoute())return;const o=routeOpts(r.round),rd=r.round,boss=rd===CFG.rounds;
  const far=Array.from({length:CFG.rounds-rd},(_,i)=>rd+1+i);
  const rg=(r.rgn||{})[rd]||[['갈림길 왼쪽',20],['갈림길 오른쪽',80]],bgk='bg_wide_theme'+(thIdx(r.stage)+1),bgu=ASSET[bgk]?ASSET[bgk].url:'';
  const node=(k,i)=>`<button class="rnode ${k} hid" data-act="rpick" data-s="${k}" style="top:${i?'60%':'4%'}"><span class="rimg" style="${bgu?`background-image:url('${bgu}');`:''}background-position:${rg[i][1]}% ${i?70:40}%;${i?'filter:hue-rotate(-14deg) saturate(1.1)':''}"></span><span class="rtx"><span class="rt">${k} 갈래 길</span><b>${rg[i][0]}</b><span class="rd">${boss?'보스가 기다립니다 · ':''}${relicLv('compass')&&i===0?'🧭 '+ROUTES[o[i]].n+' — '+ROUTES[o[i]].d:'무엇이 기다릴지는 가 봐야 압니다'}</span></span></button>`;
  openModal(`<h2 class="hd" style="text-align:center;margin:0">🗺️ ${boss?'보스로 가는 길':'ROUND '+rd+' · 갈림길'}</h2><p class="dim" style="text-align:center;font-size:12px;margin:2px 0 8px">어느 길이 안전한지는 알 수 없습니다. 한 번 고른 길은 되돌릴 수 없고, 고르면 바로 적이 나타납니다.</p>
   <div class="rmap"><svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
    <path class="road A" d="M70 150 C120 150,130 62,186 62"/><path class="road B" d="M70 150 C120 150,130 238,186 238"/>
    ${far.length?`<path class="road far" d="M462 62 C500 62,500 150,522 150 M462 238 C500 238,500 150,522 150 M522 150 L560 150"/>`:''}
    <circle class="camp" cx="70" cy="150" r="20"/><text x="70" y="157" text-anchor="middle" font-size="20">⛺</text>
    ${far.length?`<circle class="fnode" cx="522" cy="150" r="9"/><circle class="fnode boss" cx="565" cy="150" r="17"/><text x="565" y="157" text-anchor="middle" font-size="18">💀</text>`:''}
    <text x="70" y="190" text-anchor="middle" class="lbl">ROUND ${rd-1} 클리어</text>${far.length?`<text x="560" y="190" text-anchor="middle" class="lbl">보스</text>`:''}
   </svg>${node('A',0)}${node('B',1)}</div>
   <div class="dim" style="text-align:center;font-size:11px;margin-top:6px"><kbd>A</kbd> / <kbd>B</kbd> 키로도 고를 수 있습니다</div>`,'wide',true);$('#mroot .mod').dataset.lock=1;$('#mroot .mod').classList.add('rmapm')}
ACT.rpick=d=>{const r=S.run;if(!r||!needRoute())return;r.rsel=r.rsel||{};r.rsel[r.round]=d.s;save();sfx('route_select');{const RT=curRoute();if(RT)setTimeout(()=>toast(`${RT.ico} ${RT.n} — ${RT.d}`),600)}
  const m=$('#mroot .rmap');if(m){m.classList.add('pick'+d.s);m.querySelectorAll('button').forEach(b=>b.disabled=true)}
  setTimeout(()=>{closeModal();if(cur==='draw'){R.draw();if(B){for(const e of B.enemies){e.spawnT=.5;playFx('route_'+d.s,e.x,e.y-14,76,.8)}B.shake=.3}}else go('draw')},550)};
ACT.rsel=ACT.rpick;
function nextStep(){const r=S.run;if(!r||$('#mroot .mod'))return;if(r.merchant){openMerchant();return}if(feat('card')&&(([4,7,10].includes(r.round)&&!(r.cardDone||{})[r.round])||r.extraCard>0)){cardPick();return}if(feat('route')&&needRoute())routeMap()}
ACT.rsel=d=>{const r=S.run;if(!r||(B&&B.state==='fight'))return;r.rsel=r.rsel||{};r.rsel[r.round]=d.s;save();sfx('route_select');{const RT=curRoute();if(RT)setTimeout(()=>toast(`${RT.ico} ${RT.n} — ${RT.d}`),600)}R.draw()};
/* ---------------- 뽑기 기계 (캔버스) ---------------- */
function sizeField(w){const col=w.parentElement;if(!col)return;w.style.width=w.style.height='';const cs=getComputedStyle(col),gap=parseFloat(cs.rowGap)||0;let used=0,n=0;for(const ch of col.children){if(ch===w)continue;used+=ch.offsetHeight;n++}
  const avail=col.clientHeight-used-gap*n-2,cw=col.clientWidth,h=Math.max(160,Math.min(cw*BH/BW,avail));w.style.height=h+'px';w.style.width=Math.min(cw,h*BW/BH)+'px'}
const MW=260,MH=300,MC={c:null},MS={b:{},shake:0,drop:null};
function machGeom(){const em=ASSET.gacha_machine_empty&&ASSET.gacha_machine_empty.img.naturalWidth?ASSET.gacha_machine_empty.img:null;const im=em||(ASSET.gacha_machine&&ASSET.gacha_machine.img&&ASSET.gacha_machine.img.naturalWidth?ASSET.gacha_machine.img:null);MS.empty=!!em;const h=MH-6,w=im?h*im.naturalWidth/im.naturalHeight:h*.59,x=(MW-w)/2,y=3;if(em)return{im,x,y,w,h,cx:x+w*.473,cy:y+h*.365,R:w*.44,floor:y+h*.545,exitX:x+w*.49,exitY:y+h*.885};return{im,x,y,w,h,cx:x+w*.5,cy:y+h*.278,R:w*.45,exitX:x+w*.5,exitY:y+h*.885}}
function ballSlots(g,br,n){const out=[],R=g.R-br-3;for(let row=0;out.length<n&&row<20;row++){const y=Math.min(g.cy+R-br,(g.floor||1e9)-br-2)-row*br*1.72;if(y<g.cy-R+br)break;const half=Math.sqrt(Math.max(0,R*R-(y-g.cy)**2))-br,k=Math.max(1,Math.floor(half*2/(br*2.02))+1);for(let i=0;i<k&&out.length<n;i++)out.push({x:k===1?g.cx:g.cx-half+i*(half*2/(k-1)),y})}while(out.length<n)out.push({x:g.cx+rand(-20,20),y:g.cy});return out}
function machStep(dt){const r=S.run;if(!r||!r.pool)return;const g=machGeom(),br=r.pool.length>30?9:r.pool.length>22?10.5:12,sl=ballSlots(g,br,r.pool.length),R=g.R-br-3;const shaking=MS.shake>0;
  if(shaking&&!MS.kick){MS.kick=1;r.pool.forEach(b=>{const q=MS.b[b.id];if(q){q.vx=rand(-160,160);q.vy=-rand(180,420)}})}
  r.pool.forEach((b,i)=>{let q=MS.b[b.id];if(!q)q=MS.b[b.id]={x:g.cx+rand(-20,20),y:g.cy-R*.6,vx:0,vy:0};
    if(shaking){q.vy+=700*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(g.floor&&q.y>g.floor-br){q.y=g.floor-br;q.vy=-Math.abs(q.vy)*.7-rand(80,200)}const dx=q.x-g.cx,dy=q.y-g.cy,dd=Math.hypot(dx,dy);if(dd>R){const nx=dx/dd,ny=dy/dd;q.x=g.cx+nx*R;q.y=g.cy+ny*R;const vn=q.vx*nx+q.vy*ny;q.vx-=2*vn*nx;q.vy-=2*vn*ny;if(ny>.3){q.vy-=rand(120,300);q.vx+=rand(-90,90)}}}
    else{const k=1-Math.exp(-dt*7);q.x+=(sl[i].x-q.x)*k;q.y+=(sl[i].y-q.y)*k}});
  if(shaking){MS.shake-=dt;if(MS.shake<=0){MS.shake=0;MS.kick=0}}
  if(MS.drop){MS.drop.t+=dt;if(MS.drop.t>.45)MS.drop=null}}
function drawBall(c,x,y,br,b,hi){const bi=ASSET['ball_'+['N','R','SR','SSR'][b.grade]];if(bi&&bi.img.naturalWidth){c.drawImage(bi.img,x-br,y-br,br*2,br*2);const ji=ASSET['icon_job_'+b.job];if(ji&&ji.img.naturalWidth)c.drawImage(ji.img,x-br*.55,y-br*.55,br*1.1,br*1.1);else{c.font=`${Math.round(br*1.05)}px "Noto Sans KR","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(JOBS[b.job].ico,x,y+1);c.textBaseline='alphabetic'}if(hi){c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x,y,br+3,0,7);c.stroke()}return}const col=BALLC[b.grade];const gr=c.createRadialGradient(x-br*.35,y-br*.4,br*.1,x,y,br);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,col);gr.addColorStop(1,col);c.fillStyle=gr;c.beginPath();c.arc(x,y,br,0,7);c.fill();c.lineWidth=1.6;c.strokeStyle='rgba(15,20,40,.85)';c.stroke();
  c.font=`${Math.round(br*1.05)}px "Noto Sans KR","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(JOBS[b.job].ico,x,y+1);c.textBaseline='alphabetic';
  if(b.grade){const mx=x,my=y-br*.66,ms=br*.3;c.fillStyle='#fff';c.strokeStyle='rgba(15,20,40,.9)';c.lineWidth=1;c.beginPath();if(b.grade===1)c.arc(mx,my,ms*.7,0,7);else if(b.grade===2){c.moveTo(mx,my-ms);c.lineTo(mx+ms,my);c.lineTo(mx,my+ms);c.lineTo(mx-ms,my);c.closePath()}else{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?ms*.45:ms*1.1;i?c.lineTo(mx+Math.cos(a)*rr,my+Math.sin(a)*rr):c.moveTo(mx+Math.cos(a)*rr,my+Math.sin(a)*rr)}c.closePath()}c.fill();c.stroke()}
  if(hi){c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x,y,br+3+Math.sin(performance.now()/150)*1.5,0,7);c.stroke()}}
function machDraw(){const c=MC.c;if(!c)return;const r=S.run;c.clearRect(0,0,MW,MH);const g=machGeom();
  const sh=MS.shake>0?Math.sin(performance.now()/30)*2:0;c.save();c.translate(sh,0);
  if(g.im)c.drawImage(g.im,g.x,g.y,g.w,g.h);else{c.fillStyle='#c33';c.fillRect(g.x+g.w*.12,g.cy+g.R*.8,g.w*.76,g.h-(g.cy+g.R*.8)+g.y-4)}
  const gl=c.createRadialGradient(g.cx-g.R*.3,g.cy-g.R*.4,g.R*.1,g.cx,g.cy,g.R);const ga=MS.empty?.18:.97;gl.addColorStop(0,`rgba(240,250,255,${ga})`);gl.addColorStop(1,`rgba(185,215,240,${ga})`);if(!MS.empty){c.fillStyle=gl;c.beginPath();c.arc(g.cx,g.cy,g.R,0,7);c.fill()}
  c.save();if(MS.empty){c.beginPath();c.rect(0,0,MW,g.floor);c.clip();c.beginPath();c.arc(g.cx,g.cy,g.R+2,0,7);c.clip()}
  if(r&&r.pool){const br=r.pool.length>30?9:r.pool.length>22?10.5:12;const pk=hasCard('scope')&&r.peek!=null?r.pool[r.peek]:null;r.pool.forEach(b=>{const q=MS.b[b.id];if(q)drawBall(c,q.x,q.y,br,b,pk===b)})}
  c.restore();if(MS.empty){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=4;c.beginPath();c.arc(g.cx,g.cy,g.R*.86,Math.PI*1.12,Math.PI*1.4);c.stroke()}else{
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.beginPath();c.arc(g.cx,g.cy,g.R*.82,Math.PI*1.08,Math.PI*1.42);c.stroke();
  c.strokeStyle='rgba(20,30,60,.9)';c.lineWidth=3;c.beginPath();c.arc(g.cx,g.cy,g.R,0,7);c.stroke()}
  if(MS.drop){const q=Math.min(1,MS.drop.t/.45),x=g.cx+(g.exitX-g.cx)*q,y=g.cy+g.R*.7+(g.exitY-g.cy-g.R*.7)*q;drawBall(c,x,y,11,MS.drop.ball)}
  c.restore()}

const MACH=`<svg class="mach" id="mach" style="max-width:190px" viewBox="0 0 240 300" aria-label="캡슐 머신"><rect x="76" y="14" width="88" height="18" rx="7" fill="#e0a22a" stroke="#141a30" stroke-width="3"/>
 <g class="caps">${[[88,88,'#ff8fb8'],[122,78,'#7fb2ff'],[152,96,'#ffd36b'],[100,118,'#8affc0'],[136,124,'#ff8fb8'],[74,128,'#ffd36b'],[166,130,'#7fb2ff'],[118,100,'#c08aff'],[96,60,'#8affc0'],[146,64,'#ff9a6a']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="17" fill="${c}" stroke="#141a30" stroke-width="2.5"/><path d="M${x-17} ${y}h34" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`).join('')}</g>
 <circle cx="120" cy="100" r="74" fill="#cfe6ff" fill-opacity=".22" stroke="#141a30" stroke-width="4"/><path d="M72 62a62 62 0 0 1 36-22" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>
 <rect x="42" y="158" width="156" height="120" rx="24" fill="#d8453f" stroke="#141a30" stroke-width="4"/><rect x="42" y="158" width="156" height="14" rx="7" fill="#f6c850" stroke="#141a30" stroke-width="3"/>
 <g class="knob"><circle cx="120" cy="205" r="22" fill="#f6c850" stroke="#141a30" stroke-width="4"/><rect x="111" y="193" width="18" height="24" rx="5" fill="#fff4c4" stroke="#141a30" stroke-width="3"/></g>
 <rect x="82" y="240" width="76" height="32" rx="10" fill="#241018" stroke="#141a30" stroke-width="3"/><circle class="drop" cx="120" cy="252" r="14" fill="#ffd36b" stroke="#141a30" stroke-width="3"/></svg>`;
const slotCap=()=>CFG.baseSlots;
const baseCost=st=>CFG.pullCost*stG(st);
/* n회 뽑기에 정확히 필요한 금화 (뽑을 때마다 비용이 PULL_INC씩 오르는 것까지 반영) */
const pullsGold=(st,n)=>Math.ceil(baseCost(st)*(n+PULL_INC*n*(n-1)/2));
const PULL_INC=.06,pullN=()=>{const r=S.run;let n=r.freeze!=null?Math.min(r.pulls,r.freeze):r.pulls;if(r.pslowAt!=null&&n>r.pslowAt)n=r.pslowAt+(n-r.pslowAt)*.5;return n},pullCost=()=>{const r=S.run,n=pullN();return Math.floor(baseCost(r.stage)*(1+PULL_INC*n)*(hasCard('discount')?.8:1)*(1-.02*S.up.discount)*Math.pow(.92,r.pdisc||0))};
const unitSell=u=>Math.max(1,Math.round(12*stG(S.run?S.run.stage:1)*Math.pow(1.8,RK(u.tier))*STAR_M[(u.star||1)-1]*gmOf(u)*(1+(relicLv('scale')?.2+.1*relicLv('scale'):0))*(hasCard('alchemy')?2:1)));
function startRun(st){resetRunItems();S.run={lives:CFG.lives+(S.up.life||0),stage:st,round:1,units:[],pulls:0,gold:pullsGold(st,startPullsOf(st)+S.up.gold0),cubes:1+S.up.cube0+relicLv('cubebag'),stones:(S.up.stone0||0),slots:4+S.up.slot0,bagCap:Math.min(12,8+S.up.bag0),pool:[],cards:[],cardDone:{},bid:0};refillPool();{const nR=S.up.ballR+(relicLv('dust')?1+relicLv('dust'):0);if(nR)addBalls(1,nR);if(S.up.ballE)addBalls(2,S.up.ballE)}MS.b={};LAST=null;msel=0;save()}
function rollGrade(){const l=S.up.luck,w=[62-9*l,28+3*l,8.5+4*l,1.5+2*l];let x=Math.random()*100,a=0;for(let i=0;i<4;i++){a+=w[i];if(x<a)return i}return 0}
const baseTier=st=>Math.min(8,1+Math.floor((st-1)/CFG.tierEvery));
/* 뽑기는 기본적으로 견습(1단계). 전직된 영웅은 낮은 확률(2% + 각성 소환 노드)로만 등장. 스테이지 성장은 원정 강화(lv)로 반영 */
const promoChance=()=>.02+.03*S.up.tierp+astroSum().pr;
/* 성급 소환: 스테이지가 오를수록 기본 확률이 조금씩 오르고, 카드·큐브 상점·유물로 크게 올릴 수 있습니다 */
function starRoll(){const r=S.run,st=r?r.stage:1;if(r&&r.sq3>0){r.sq3--;return 3}if(r&&r.sq2>0){r.sq2--;return 2}
  const AS=astroSum(),p3=Math.min(.3,(st>=15?.008*(st-14):0)+((r&&r.s3)||0)+AS.s3),p2=Math.min(.75,.02*(st-1)+((r&&r.s2)||0)+AS.s2+(relicLv('mentor')?.04+.02*relicLv('mentor'):0));const x=Math.random();return x<p3?3:x<p3+p2?2:1}
function newPullUnit(ball){const r=S.run,job=ball?ball.job:pick(JOB_KEYS);let up=Math.random()<promoChance()?1:0;if(r&&r.awaken>0){up=1;r.awaken--}const c=up?{tier:2,path:pick(['A','B'])}:{tier:1,path:''};const lv=Math.max(0,baseTier(r?r.stage:1)-1);const g=ball?ball.grade:rollGrade();return{id:S.uid++,job,job2:'',star:starRoll(),tier:c.tier,path:c.path,lv,grade:g,gq:GR[g].m,tr:g>=3?[pick(TRAIT_K)]:[],eq:{}}}
const starTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const starHtml=n=>{const a=ASSET['star_'+Math.max(1,Math.min(3,n||1))];return a?`<img class="sti s${n}" src="${a.url}" alt="${n}성">`:starTxt(n)};
const cardCv=(u,w)=>hcv(u.job,u.tier,u.path,w,u.job2);
const unitCard=(u,i)=>`<div class="hc reveal" style="--gc:${GR[u.grade].c};animation-delay:${(i||0)*.08}s"><span class="tr">${GR[u.grade].n}</span><span class="tl">${starTxt(u.star||1)}</span>${cardCv(u,78)}<b>${unitName(u)}</b></div>`;
let pulling=false,LAST=null,msel=0;
const keyOf=u=>u.job2?u.job+'+'+u.job2:u.job;
function canMerge(a,b){
  if(!a||!b||a.id===b.id)return{ok:false,why:'다른 영웅을 고르세요'};
  if(a.tier!==b.tier)return{ok:false,why:'같은 단계의 영웅끼리만 합성할 수 있어요'};
  let type;
  if(keyOf(a)===keyOf(b)){
    /* 전직 영웅(2단계 이상)은 같은 전직 캐릭터(같은 계통)끼리만 — 성급 합성도 포함 */
    if(a.tier>=2&&!a.job2&&(a.path||'A')!==(b.path||'A'))return{ok:false,why:'전직 영웅은 같은 전직 캐릭터끼리만 합성할 수 있어요'};
    if(a.star<3||b.star<3){if(a.star>=3||b.star>=3)return{ok:false,why:'3성은 3성끼리만 합칠 수 있어요 (1성·2성끼리는 자유롭게 합성)'};return{ok:true,type:'star'}}
    if(a.tier>=10)return{ok:false,why:'이미 최종 단계입니다'};
    if(a.tier>=2&&a.path!==b.path)return{ok:false,why:'같은 계통끼리만 전직할 수 있어요'};
    type='rank'}
  else{
    if(a.job2||b.job2)return{ok:false,why:'복합 직업은 같은 직업끼리만 합성할 수 있어요'};
    if(JOBS[a.job].sup||JOBS[b.job].sup)return{ok:false,why:'보조 직업(점성가)은 같은 점성가끼리만 합성할 수 있어요'};
    if(a.tier>=2)return{ok:false,why:'전직 영웅은 같은 전직 캐릭터끼리만 합성할 수 있어요 (복합 직업은 견습 3성끼리)'};
    if(a.star<3||b.star<3)return{ok:false,why:'다른 직업과의 전직은 3성끼리만 가능해요'};
    if(a.tier>=10)return{ok:false,why:'이미 최종 단계입니다'};
    type='hybrid'}
  return{ok:true,type}}
/* 등급 혼합: 결과 품질 = 두 재료 품질의 평균 (N 1.00 · R 1.12 · SR 1.30 · SSR 1.60). SSR 특성은 합쳐서 최대 2개까지 계승 */
function mergeQ(a,b){return Math.round((gmOf(a)+gmOf(b))/2*1000)/1000}
function mergeTr(a,b){const t=[...new Set([...(a.tr||[]),...(b.tr||[])])];return t.slice(0,2)}
function previewMerge(a,b,type,path){const q=Math.min(1.6,mergeQ(a,b)+(type==='star'&&a.star===2&&b.star===2?.06:0)),g=gradeOfQ(q),tr=mergeTr(a,b);
  const lv=Math.max(a.lv||0,b.lv||0);if(type==='star')return{id:0,job:a.job,job2:a.job2,star:Math.min(3,Math.max(a.star,b.star)+1),tier:a.tier,path:a.path,lv,grade:g,gq:q,tr};
  if(type==='rank')return{id:0,job:a.job,job2:a.job2,star:1,tier:NT(a.tier),path:a.job2?'':(a.tier===1?(path||''):a.path),lv,grade:g,gq:q,tr};
  const[j1,j2]=[a.job,b.job].sort((x,y)=>JOB_KEYS.indexOf(x)-JOB_KEYS.indexOf(y));return{id:0,job:j1,job2:j2,star:1,tier:NT(a.tier),path:'',lv,grade:g,gq:q,tr}}
const MTAG={star:'성급 상승',rank:'상위 직업으로 전직',hybrid:'복합 직업으로 전직'};
const SLOT_COST=[2,3,5,7],SLOT_MAX=8,BAG_MAX=12;
/* 가방 자동 정렬: 직업 → 복합 직업 → 전직 단계(높은 순) → 계통 → 성급 → 등급 */
const bagOrder=(a,b)=>JOB_KEYS.indexOf(a.job)-JOB_KEYS.indexOf(b.job)||(a.job2?JOB_KEYS.indexOf(a.job2)+1:0)-(b.job2?JOB_KEYS.indexOf(b.job2)+1:0)||b.tier-a.tier||String(a.path).localeCompare(String(b.path))||(b.star||1)-(a.star||1)||b.grade-a.grade;
const fUnits=()=>S.run?S.run.units.filter(u=>u.pos==='f'):[];
const bUnits=()=>S.run?S.run.units.filter(u=>u.pos!=='f'):[];
function normRun(){const r=S.run;if(!r)return;if(r.slots==null)r.slots=4;if(r.bagCap==null)r.bagCap=8;if(r.cubes==null)r.cubes=1;if(r.stones==null)r.stones=0;let f=0;r.units.forEach(u=>{if(u.pos!=='f'&&u.pos!=='b')u.pos=f<r.slots?'f':'b';if(u.pos==='f')f++})}
const SYN={soldier:{n:'철벽',ico:'🛡️',d:['아군 방어 +25%','아군 방어 +50% · 병사 받는 피해 -15%']},
 archer:{n:'속사',ico:'🏹',d:['아군 공격 속도 +12%','아군 공격 속도 +25% · 궁사 치명 +20%']},
 mage:{n:'비전',ico:'🔮',d:['아군 스킬 쿨타임 -12%','스킬 쿨타임 -20% · 스킬 피해 +35%']},
 priest:{n:'축복',ico:'✨',d:['아군 초당 체력 1% 회복','초당 2% 회복 · 치유량 +30%']},
 rogue:{n:'급소',ico:'🗡️',d:['아군 치명 +10%','아군 치명 +18% · 치명 피해 +40%']},
 astro:{n:'별자리',ico:'🔭',d:['전투 시작 보호막 +8%','전투 시작 보호막 +16% · 아군 공격 +8%']}};
function synCount(units){const c={};JOB_KEYS.forEach(j=>c[j]=0);units.forEach(u=>{c[u.job]++;if(u.job2)c[u.job2]++});if(hasCard('versatile'))JOB_KEYS.forEach(j=>{if(c[j]>0)c[j]++});return c}
const synLv=n=>n>=4?2:n>=2?1:0;
/* ===== 시너지 v2: 직업이 룰렛으로 고정되므로 "직업 수" 대신
   ① 결속(두 직업 쌍) ② 성좌(3성 영웅 수) ③ 전직 공명(2차 전직 이상 수) ④ 별자리(점성가) ===== */
const BONDS={
 soldier_archer:{n:'방진 사격',ico:'🎯',d:['방어 +15% · 공격 속도 +6%','방어 +30% · 공격 속도 +12%'],f:(L,m)=>{m.df*=1+.15*L;m.as*=1+.06*L}},
 soldier_mage:{n:'마법 방벽',ico:'🔰',d:['받는 피해 -6% · 스킬 피해 +10%','받는 피해 -12% · 스킬 피해 +20%'],f:(L,m)=>{m.dr+=.06*L;m.sk*=1+.1*L}},
 soldier_priest:{n:'성기사단',ico:'⚜️',d:['받는 피해 -8% · 치유량 +15%','받는 피해 -15% · 치유량 +30%'],f:(L,m)=>{m.dr+=L>1?.15:.08;m.hm*=1+.15*L}},
 soldier_rogue:{n:'양동 작전',ico:'⚔️',d:['치명 +8% · 방어 +10%','치명 +15% · 방어 +20%'],f:(L,m)=>{m.cr+=L>1?.15:.08;m.df*=1+.1*L}},
 archer_mage:{n:'원소 화살',ico:'🌈',d:['스킬 피해 +15% · 공격 속도 +5%','스킬 피해 +30% · 공격 속도 +10%'],f:(L,m)=>{m.sk*=1+.15*L;m.as*=1+.05*L}},
 archer_priest:{n:'축복의 화살',ico:'🕊️',d:['초당 체력 0.8% 회복 · 공격 속도 +6%','초당 1.5% 회복 · 공격 속도 +12%'],f:(L,m)=>{m.rg+=L>1?.015:.008;m.as*=1+.06*L}},
 archer_rogue:{n:'사냥꾼의 눈',ico:'🦅',d:['공격 속도 +10% · 치명 +5%','공격 속도 +20% · 치명 +10%'],f:(L,m)=>{m.as*=1+.1*L;m.cr+=.05*L}},
 mage_priest:{n:'현자의 지혜',ico:'📖',d:['스킬 쿨타임 -10% · 치유량 +10%','스킬 쿨타임 -18% · 치유량 +20%'],f:(L,m)=>{m.cd*=L>1?.82:.9;m.hm*=1+.1*L}},
 mage_rogue:{n:'그림자 마법',ico:'🌑',d:['치명 피해 +25% · 스킬 피해 +10%','치명 피해 +50% · 스킬 피해 +20%'],f:(L,m)=>{m.cdm+=.25*L;m.sk*=1+.1*L}},
 priest_rogue:{n:'어둠 속 기도',ico:'🕯️',d:['공격 +8% · 초당 체력 0.5% 회복','공격 +16% · 초당 1% 회복'],f:(L,m)=>{m.at*=1+.08*L;m.rg+=.005*L}}};
function bondOf(a,b){const[x,y]=[a,b].sort((p,q)=>JOB_KEYS.indexOf(p)-JOB_KEYS.indexOf(q)),k=x+'_'+y,B0=BONDS[k];return Object.assign({k,a:x,b:y,img:'bond_'+k},B0||{n:'?',ico:'❔',d:['',''],f:()=>{}})}
const bondLv=(c,b)=>{const m=Math.min(c[b.a]||0,c[b.b]||0);return m>=2?2:m>=1?1:0};
function runBonds(){const r=S.run,J=(r&&r.jobs&&r.jobs.length<=3)?r.jobs:null;if(J)return[[0,1],[0,2],[1,2]].map(([i,k])=>bondOf(J[i],J[k]));return Object.keys(BONDS).map(k=>bondOf(...k.split('_')))}
function activeBonds(c){return runBonds().map(b=>Object.assign(b,{L:bondLv(c,b)})).filter(b=>b.L>0)}
const STAR_SYN={n:'성좌',ico:'🌟',need:[2,4,6],v:[.06,.12,.2]},RANK_SYN={n:'전직 공명',ico:'🔱',need:[2,4]};
const starSynLv=F=>{const n=F.filter(u=>(u.star||1)>=3).length;return n>=6?3:n>=4?2:n>=2?1:0};
const rankSynLv=F=>{const n=F.filter(u=>RK(u.tier)>=2).length;return n>=4?2:n>=2?1:0};
function synHtml(units,compact){const c=synCount(units),r=S.run,legacy=!(r&&r.jobs&&r.jobs.length<=3);
  const bonds=runBonds().map(b=>Object.assign(b,{L:bondLv(c,b)})).filter(b=>!legacy||b.L>0);
  const chip=(on,img,ico,label,tip)=>`<span class="chip syn${on?' on':''}" data-tip="${qa(tip)}">${IC(img,ico)} ${label}</span>`;
  const n3=units.filter(u=>(u.star||1)>=3).length,ls=starSynLv(units),nr=units.filter(u=>RK(u.tier)>=2).length,lr=rankSynLv(units);
  let chips=bonds.map(b=>chip(b.L,b.img,b.ico,`${b.n} ${Math.min(c[b.a],c[b.b])}/${b.L>=1?2:1}`,`<b>결속 · ${b.n}</b> (${JOBS[b.a].name} + ${JOBS[b.b].name})<br>각 1명 이상: ${b.d[0]}<br>각 2명 이상: ${b.d[1]}`)).join('');
  chips+=chip(ls,'syn_star','🌟',`성좌 ${n3}/${STAR_SYN.need[Math.min(2,ls)]}`,'<b>성좌</b> — 전장의 3성 영웅 수<br>2명: 모든 능력치 +6%<br>4명: +12%<br>6명: +20%');
  chips+=chip(lr,'syn_rank','🔱',`공명 ${nr}/${RANK_SYN.need[Math.min(1,lr)]}`,'<b>전직 공명</b> — 2차 전직 이상 영웅 수<br>2명: 공격 +10%<br>4명: 공격 +20% · 스킬 쿨타임 -10%');
  if(c.astro>0){const l=synLv(c.astro),y=SYN.astro;chips+=chip(l,'syn_astro',y.ico,`${y.n} ${c.astro}/${l>=1?4:2}`,'<b>'+y.n+'</b><br>2명: '+y.d[0]+'<br>4명: '+y.d[1])}
  if(compact){/* 상단 막대에는 발동한 시너지만 보이고, 나머지는 '+N' 칩의 툴팁으로 모읍니다 */
    const all=chips.match(/<span class="chip syn[^]*?<\/span>/g)||[],on=all.filter(h=>h.startsWith('<span class="chip syn on"')),off=all.length-on.length;
    const offTip=all.filter(h=>!h.startsWith('<span class="chip syn on"')).map(h=>(h.match(/data-tip="([^"]*)"/)||[])[1]||'').map(t=>t.replace(/&quot;/g,'"').split('<br>')[0]).join('<br>');
    return on.join('')+(off?`<span class="chip syn more" data-tip="${qa('<b>미발동 시너지</b> '+off+'<br>'+offTip)}">+${off}</span>`:'')||'<span class="dim" style="font-size:11px">시너지 없음</span>'}
  const act=bonds.filter(b=>b.L).map(b=>`<div>${b.ico} <b>${b.n}</b> — ${b.d[b.L-1]}</div>`).join('')+(ls?`<div>🌟 <b>성좌</b> — 모든 능력치 +${[6,12,20][ls-1]}%</div>`:'')+(lr?`<div>🔱 <b>전직 공명</b> — ${lr>1?'공격 +20% · 스킬 쿨타임 -10%':'공격 +10%'}</div>`:'');
  return`<div class="syn">${chips}</div>${act?`<div style="font-size:11px;line-height:1.6">${act}</div>`:''}`}
const tile=u=>`<div class="hc du" data-uid="${u.id}" data-tip="${unitTip(u)}" style="--gc:${GR[u.grade].c}"><span class="tl" style="color:#e0a22a">${starHtml(u.star||1)}</span>${eqItems(u).length?`<span class="eqhd">${eqItems(u).map(eqIcon).join('')}</span>`:''}<span class="tr" style="font-size:9px">${['N','R','SR','SSR'][u.grade]}</span><canvas class="tcv" data-h="${u.job},${u.tier},${u.path||''},${u.job2||''}" width="180" height="180"></canvas><b>${unitName(u)}</b></div>`;
/* 뽑기 화면 왼쪽 '적용 효과' 아이콘 줄: 원정 카드 · 장착 유물 · 뽑기 버프를 아이콘으로 모아 보여 줍니다 (마우스를 올리면 설명) */
function runFx(r){const out=[],cg={};
  for(const c of r.cards||[]){const C=CARDS[c.id];if(!C)continue;const jc=['job_fav','job_tide','job_ban'].includes(c.id),k=c.id+(jc?'_'+c.job:'');
    if(cg[k]){cg[k].c++;continue}cg[k]={ico:IC('card_'+c.id,jc?JOBS[c.job].ico:C.ico)+(jc?`<i class="fxj">${IC('icon_job_'+c.job,JOBS[c.job].ico)}</i>`:''),n:C.n,d:cardDesc(c),c:1,col:['#9aa6bd','#4aa3ff','#b36bff'][C.r],t:'원정 카드'};out.push(cg[k])}
  const A=astroSum(),p=v=>Math.round(v*100)+'%';
  if(r.awaken)out.push({ico:'💠',n:'각성 뽑기',d:'다음 뽑기 '+r.awaken+'회는 한 단계 높은 영웅이 나옵니다',c:r.awaken,col:'#4aa3ff',t:'뽑기 효과'});
  if(r.sq2)out.push({ico:'⭐',n:'별빛 주입',d:'다음 뽑기 '+r.sq2+'회 2성 확정',c:r.sq2,col:'#ffd36b',t:'뽑기 효과'});
  if(r.sq3)out.push({ico:'🌌',n:'성운 주입',d:'다음 뽑기 '+r.sq3+'회 3성 확정',c:r.sq3,col:'#b36bff',t:'뽑기 효과'});
  if(r.pdisc)out.push({ico:'🏷️',n:'흥정',d:'뽑기 비용 -'+Math.round((1-Math.pow(.92,r.pdisc))*100)+'%',c:r.pdisc,col:'#4fd08a',t:'뽑기 효과'});
  if(r.pslowAt!=null)out.push({ico:'📉',n:'가격 안정',d:'뽑기 비용 상승률 절반',col:'#4fd08a',t:'뽑기 효과'});
  if(A.s2||A.s3||A.pr||A.atk||A.spd)out.push({ico:IC('icon_job_astro','🔭'),n:'점성가',d:[A.s2?'2성 +'+p(A.s2):'',A.s3?'3성 +'+p(A.s3):'',A.pr?'전직 영웅 +'+p(A.pr):'',A.atk?'아군 공격 +'+p(A.atk):'',A.spd?'공속 +'+p(A.spd):''].filter(Boolean).join(' · '),col:'#cfe6ff',t:'편성 효과'});
  for(const id of S.requip||[]){const R=RELICS[id],l=relicLv(id);if(R&&l)out.push({ico:IC('relic_'+id,R.ico),n:R.n+' Lv.'+l,d:R.d(l),col:'#ffb02e',t:'장착 유물',rel:1})}
  return out}
function runFxHtml(r){const L=runFx(r);if(!L.length)return'<span class="dim" style="font-size:11px">적용 중인 카드·효과가 없어요</span>';
  return L.map(f=>`<span class="fxi${f.rel?' rel':''}" style="--fc:${f.col}" data-tip="${qa('<b>'+f.n+'</b>'+(f.c>1?' ×'+f.c:'')+'<br>'+f.d+'<br><span class=dim>'+f.t+'</span>')}">${f.ico}${f.c>1?`<b>${f.c}</b>`:''}</span>`).join('')}
/* 뽑기 버튼 툴팁: 예전 버튼 아래 문구(가격 상승·할인 등)를 옮겨 둔 곳 */
function pullTip(r){return'<b>'+(r.pulls+1)+'번째 뽑기</b> (R)<br>기본가 +'+Math.round(PULL_INC*pullN()*100)+'%'+(hasCard('discount')?' · 할인 -20%':'')+(r.freeze!=null?' · 가격 동결':'')+(r.pdisc?' · 흥정 -'+Math.round((1-Math.pow(.92,r.pdisc))*100)+'%':'')+(r.pslowAt!=null?' · 상승 절반':'')}
R.draw=()=>{const r=S.run;if(!r){go('main');return}normRun();const _rlt=needRoulette();if(!r.pool){r.pool=[];r.cards=r.cards||[];r.cardDone=r.cardDone||{};refillPool()}
  const fighting=!!(B&&B.state==='fight'&&B.stage===r.stage&&B.round===r.round);
  if(!fighting){B=newBattle(r.stage,r.round);bgm('draw')}
  if(hasCard('scope')&&(r.peek==null||!r.pool[r.peek]))r.peek=Math.floor(Math.random()*r.pool.length);
  const ec=pullCost(),F=fUnits(),BG=bUnits().sort(bagOrder),A=msel?r.units.find(u=>u.id===msel):null;if(msel&&!A)msel=0;
  const fz=Array.from({length:SLOT_MAX},(_,i)=>i<F.length?tile(F[i]):i<r.slots?'<div class="dz" data-zone="f">빈 자리</div>':i===r.slots?`<button class="dz lock" data-act="slotup">🔒<br>🧊${SLOT_COST[r.slots-4]}</button>`:'<div class="dz lock2">🔒</div>').join('');
  const bz=Array.from({length:BAG_MAX},(_,i)=>i<BG.length?tile(BG[i]):i<r.bagCap?'<div class="dz" data-zone="b"></div>':'<div class="dz lock2"></div>').join('');
  const gc=[0,0,0,0],jc={};JOB_KEYS.forEach(j=>jc[j]=0);r.pool.forEach(b=>{gc[b.grade]++;jc[b.job]++});
  V.innerHTML=`<div class="screen"><div class="runwrap${fighting?' busy':''}">
   <div class="lcol">
    <div class="rframe rhud"><div class="row" style="gap:6px"><button class="chip" data-act="navback" aria-label="메인으로" style="font-weight:900">◀</button><div style="flex:1;line-height:1.2;min-width:0"><b class="hd" style="font-size:18px">STAGE ${r.stage}</b> <span class="dim" style="font-size:12px">${stageName(r.stage)}</span><div class="pips" style="margin-top:3px">${Array.from({length:CFG.rounds},(_,i)=>`<i class="${i+1<r.round?'d':i+1===r.round?'c':''}"></i>`).join('')}</div></div><button class="chip lockable" data-act="giveup" aria-label="원정 포기" data-tip="원정 포기">🏳️</button><button class="chip" data-act="goto" data-to="settings" aria-label="설정">⚙️</button></div>
    <div class="row" style="gap:4px;flex-wrap:wrap"><span class="chip">🏅 ${fmt(r.gold)}</span><span class="chip">🧊 ${r.cubes}</span>${feat('stone')?'':'<!--'}<span class="chip" data-tip="${qa('<b>💠 전직석</b><br>3성 영웅 1장을 짝 없이 전직시킵니다 (1·2차 1개, 3차 2개, 4차 3개)<br>라운드 승리 · 중간 보스 · 큐브 상점에서 얻습니다')}">${IC('icon_stone','💠')} ${r.stones||0}</span>${feat('stone')?'':'-->'}<span class="chip" data-tip="남은 목숨 · 라운드에서 지면 하나씩 줄고, 모두 잃으면 원정 실패">${'❤️'.repeat(Math.max(0,r.lives==null?CFG.lives:r.lives))}</span><span class="chip">ROUND ${r.round}/10${r.round===CFG.rounds?' · 보스':''}</span></div></div>
    <div class="rframe rmach"><div class="mcwrap lockable" data-act="draw" title="눌러서 뽑기"><canvas id="cvm"></canvas></div>
    <button class="btn lockable" data-act="draw" style="width:100%" data-tip="${qa(pullTip(r))}">🎰 뽑기 🏅${fmt(ec)}</button>
    ${feat('card')?`<div class="fxbar">${runFxHtml(r)}</div>`:''}</div>
    <div class="panel" style="padding:6px 8px"><div style="font-size:12px;font-weight:900;margin-bottom:3px;display:flex;align-items:center;gap:4px">기계 속 공 ${r.pool.length}개<span style="margin-left:auto;display:flex;gap:2px" data-tip="${qa('<b>이번 원정 직업</b><br>'+(r.jobs||[]).map(j=>JOBS[j].name).join(' · ')+'<br>점성가는 가끔 섞여 나옵니다')}">${(r.jobs&&r.jobs.length<5?r.jobs:[]).map(j=>`<span class="rjb">${IC('icon_job_'+j,JOBS[j].ico)}</span>`).join('')}</span></div><div class="poolg">${gc.map((n,g)=>`<span data-tip="${qa('<b>'+GR[g].n+' 공 '+n+'개</b><br>다음 뽑기에서 나올 확률 '+Math.round(n/Math.max(1,r.pool.length)*100)+'%')}"><i style="background:${BALLC[g]}"></i>${['','●','◆','★'][g]}${GR[g].n} ${n}</span>`).join('')}</div><div class="poolg" style="margin-top:3px">${JOB_KEYS.map(j=>`<span>${IC('icon_job_'+j,JOBS[j].ico)}${jc[j]}</span>`).join('')}</div><div class="dim" style="font-size:10px;margin-top:3px" data-tip="${qa('<b>캡슐 내용 확률</b><br>캐릭터 '+PULL_P.hero+'% · 장비 '+PULL_P.item+'%<br>적 '+PULL_P.enemy+'% · 꽝 '+PULL_P.miss+'%'+(r.pulls<3?'<br>첫 3회는 캐릭터 보장':''))}">캡슐 확률 ⓘ${r.pulls<3?' · 첫 3회 캐릭터 보장':''}</div></div>
    ${LAST?`<div class="panel lastp" style="padding:5px 8px"><div class="row"><div style="width:48px;flex:none;text-align:center">${LAST.u?cardCv(LAST.u,46):`<span style="font-size:32px;line-height:48px;filter:drop-shadow(0 0 6px ${LAST.col})">${LAST.ico}</span>`}</div><div style="font-size:11px;line-height:1.4"><b>${LAST.tag}</b><br>${LAST.u?unitName(LAST.u)+' · '+GR[LAST.u.grade].n:LAST.name}</div></div></div>`:''}
    ${A?`<div class="panel" style="padding:6px 8px;font-size:12px"><b>${unitName(A)}</b> 와(과) 합성할 영웅을 누르세요 <button class="btn ghost sm" data-act="mcancel">취소</button></div>`:''}
    ${feat('gear')?'':'<!--'}<div class="panel eqbar" style="padding:6px 8px"><div style="font-size:12px;font-weight:900;margin-bottom:4px;display:flex;align-items:center;gap:6px">🗡️ 원정 장비 ${S.items.filter(i=>!i.on).length}<button class="btn ghost sm lockable" data-act="autoeq" style="margin-left:auto;padding:2px 8px;font-size:11px" data-tip="${qa('<b>장비 자동 (E)</b><br>편성된 영웅에게 좋은 장비를 알아서 장착합니다<br><span class=dim>영웅에게 끌어다 놓아 직접 장착할 수도 있습니다</span>')}">🎒 자동</button></div><div class="eqgrid">${S.items.filter(i=>!i.on).sort((a,b)=>(a.on?1:0)-(b.on?1:0)||EQS.indexOf(a.slot)-EQS.indexOf(b.slot)||rarBetter(a,b)).map(it=>`<div class="eqi${it.on?' worn':''}" data-iid="${it.id}" data-tip="${itemTip(it)}" style="--rc:${RAR[it.r].c}">${eqIcon(it)}${it.on?'<em>장착</em>':''}</div>`).join('')||'<span class="dim" style="font-size:11px;grid-column:1/-1">아직 장비가 없어요. 캡슐·적 처치로 얻습니다</span>'}</div></div>${feat('gear')?'':'-->'}
   </div>
   <div class="rcol">
    <div class="rtool"><button class="btn ghost sm" data-act="bspd" id="bspd">x${S.set.speed}</button><span class="chip" id="ecount"></span>${routeHtml(r)}<button class="btn ghost sm" data-act="lstat" data-tip="지난 전투 통계 (S)">📊</button>${feat('syn')?`<div class="syn">${synHtml(F,true)}</div>`:'<div class="syn"></div>'}<span class="keys"><kbd>Space</kbd>전투 <kbd>R</kbd>뽑기 <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>속도</span></div>
    <div class="cvwrap"><canvas id="cvb"></canvas><button class="btn big bstartov${fighting?' off':''}" id="bstart" data-act="bstart">${fighting?'전투 중…':'⚔️ 전투 시작'}</button></div>
    <div class="rframe rbag"><div class="zhead">⚔️ 편성 ${F.length}/${r.slots} · 전투력 ${fmt(runPower())} <span class="dim hint" style="font-weight:400" data-tip="${qa('<b>배치 방법</b><br>가방의 영웅을 전장 왼쪽에 끌어다 놓으면 배치<br>같은 영웅끼리 겹치면 합성<br>전장의 영웅을 가방으로 끌면 해제')}">· 끌어서 배치 · 겹치면 합성 ⓘ</span></div>
    <div class="row" style="align-items:stretch;gap:8px"><div style="flex:1;min-width:0"><div class="zhead" style="display:flex;align-items:center;gap:8px">🎒 가방 ${BG.length}/${r.bagCap} <span style="margin-left:auto"></span><div class="dz trash lockable" data-zone="trash" data-tip="영웅을 여기로 끌어다 놓으면 판매합니다 (3성·전직 영웅은 한 번 더 확인)">🗑️ 판매</div>${feat('cshop')?'':'<!--'}<button class="btn sm cshopbtn lockable" data-act="cshopo" style="margin-left:6px">🧊 큐브 상점 <b>${r.cubes}</b></button>${feat('cshop')?'':'-->'}</div><div class="zone b lockable" data-zone="b">${bz}</div></div></div></div>
   </div></div></div>`;
  paintAll(V);bindDnD();bindCanvasDnD();bindEqBar();if(_rlt&&!$('#mroot .rltm'))setTimeout(()=>openRoulette(true),60);{const cvb=$('#cvb');if(cvb){cvb.addEventListener('mousemove',canvasTip);cvb.addEventListener('mouseleave',()=>{TIP.dataset.cv='';TIPH()})}}
  if(A)V.querySelectorAll('.du').forEach(t=>{const b=r.units.find(u=>u.id===+t.dataset.uid);if(b===A)t.classList.add('sel');else if(b&&canMerge(A,b).ok)t.classList.add('mok');else t.style.opacity=.4});
  const fit=()=>{const a=$('#cvb'),m=$('#cvm');if(a){sizeField(a.parentElement);CV.c=cvSetup(a,BW,BH).c}if(m)MC.c=cvSetup(m,MW,MH).c};fit();curFit=fit;let tt=0;
  anim=dt=>{tt+=dt;if(B){let rem=dt*(B.state==='fight'?B.speed:1);while(rem>0){const st=Math.min(rem,.033);bUpdate(st);rem-=st}if(CV.c)bDraw(tt);const ec2=$('#ecount');if(ec2)ec2.textContent='적 '+alive('e').length+'/'+B.enemies.length}machStep(dt);machDraw();tutT=(tutT||0)+dt;if(tutT>.35){tutT=0;tutTick()}};
  if(typeof FXQ!=='undefined'&&FXQ.length){const q=FXQ.splice(0);setTimeout(()=>q.forEach(([n,sel,sz,du])=>{const el=$(sel);if(el)domFx(n,el,sz,du)}),40)}
  if($('#mroot .cshopm'))openCshop();
  if(r.cardOpts&&!$('#mroot .cards'))showCards();else if(!$('#mroot .mod')&&!fighting)setTimeout(nextStep,0)};
R.battle=()=>go('draw');
function pullGate(){const r=S.run;if(pulling)return false;if(B&&B.state==='fight'){toast('전투 중에는 뽑을 수 없어요');return false}if(bUnits().length>=r.bagCap){toast('가방이 가득 찼습니다. 합성·배치·판매로 자리를 만드세요');sfx('fail');return false}return true}
ACT.draw=()=>{const r=S.run,c=pullCost();if(!pullGate())return;if(r.gold<c){toast('금화가 부족합니다. 전투로 금화를 모으세요');sfx('fail');return}r.gold-=c;r.pulls++;if(relicLv('seven')&&Math.random()<.05+.025*relicLv('seven')){r.gold+=c;setTimeout(()=>toast('🎰 행운의 7! 뽑기 비용 반환'),300)}
  if(hasCard('gamble')){const x=Math.random();if(x<.3){r.gold+=c;toast('🪙 동전 앞면! 비용 반환')}else if(x<.45){r.gold=Math.max(0,r.gold-c);toast('💀 동전 뒷면! 비용 한 번 더')}}doDraw()};
const PULL_P={hero:76,item:10,enemy:7,miss:7};
function pullOutcome(ball){const r=S.run;if(r.pulls<=3)return'hero';const mc=Math.min(PULL_P.miss,S.up.mercy),P={hero:PULL_P.hero+mc,item:PULL_P.item,enemy:PULL_P.enemy,miss:PULL_P.miss-mc};if(!feat('gear')){P.hero+=P.item;P.item=0}if(!feat('risk')){P.hero+=P.enemy+P.miss;P.enemy=P.miss=0}const x=Math.random()*100;let a=0;for(const k of['hero','item','enemy','miss']){a+=P[k];if(x<a)return k}return'hero'}
function pullOther(oc,ball){const r=S.run;let tag,ico,name,col='#9aa6bd';
  if(oc==='item'){const it=genItem(r.stage,Math.min(3,ball.grade));LAST={ik:itemKey(it)};if(addItem(it)){tag='장비가 나왔어요!';name=it.name+' · '+RAR[it.r].n}else{tag='보관함이 가득 차 장비를 팔았어요';name=it.name}ico=itemIco(it);col=RAR[it.r].c;sfx('coin')}
  else if(oc==='enemy'){const th=themeOf(r.stage),k=pick(th.k);LAST={ek:k};r.foes=r.foes||{};(r.foes[r.round]=r.foes[r.round]||[]).push(k);tag='적이 튀어나왔어요! 이번 라운드 적 +1';ico='👾';name=(EK[k]&&EK[k].n)||ENAME[k]||k;col='#e25a6a';sfx('crit')}
  else{tag='꽝! 빈 캡슐이에요';ico='💨';name='아무것도 들어 있지 않습니다';sfx('fail')}
  const _x=LAST||{};LAST={tag,ico,name,col,ek:_x.ek,ik:_x.ik};save();pulling=false;
  {let art,kind='pull o-'+oc;if(oc==='enemy'){const k=LAST.ek,d=ESPRD&&ESPRD.k&&ESPRD.k[k];art=d&&d.idle&&d.idle[0]?`<img class="rvl-img flip" src="${d.idle[0].im&&d.idle[0].im.src||d.idle[0].u}" alt="">`:`<span class="rvl-emo">👾</span>`}
   else if(oc==='item'){const k=LAST.ik;art=k&&ASSET[k]?`<img class="rvl-img" src="${ASSET[k].url}" alt="">`:`<span class="rvl-emo">${ico}</span>`}
   else art=ASSET.capsule_N?`<img class="rvl-img dim" src="${ASSET.capsule_N.url}" alt=""><span class="rvl-emo puff">💨</span>`:`<span class="rvl-emo">💨</span>`;
   revealFx({kind,col,tag:oc==='miss'?'꽝!':oc==='enemy'?'⚠️ 적 등장!':'🎁 장비 획득',art,title:name,sub:oc==='enemy'?'이번 라운드 적 +1':oc==='item'?tag:'빈 캡슐이에요',ms:1300,fx:oc==='enemy'?[['summon_portal',220,.7]]:oc==='item'?[['enhance_success',200,.6]]:[]})}
  if(cur==='draw'){const cm=$('#cvm');if(cm){const rr=cm.getBoundingClientRect();domFx(oc==='miss'?'enhance_fail':'capsule_open',cm,120,.6,{dy:rr.height*.38})}R.draw();if(oc==='enemy'&&B){const e=B.enemies[B.enemies.length-1];if(e){e.spawnT=.5;playFx('summon_portal',e.x,e.y-14,80,.8);B.shake=.3}}}}
/* 화면 가운데 결과 연출: 뽑기 결과 · 합성 결과를 전장 가운데에 크게 보여 줍니다 (클릭하면 바로 닫힘) */
function revealFx(o){const tgt=(cur==='draw'&&$('.rcol .cvwrap'))||$('#app');if(!tgt)return;document.querySelectorAll('.rvl').forEach(e=>e.remove());const host=$('#app'),ar=host.getBoundingClientRect(),z=ar.width/(host.offsetWidth||ar.width)||1,r0=tgt.getBoundingClientRect(),rc={left:(r0.left-ar.left)/z,top:(r0.top-ar.top)/z,width:r0.width/z,height:r0.height/z};
  const d=document.createElement('div');d.className='rvl '+(o.kind||'')+(o.big?' big':'');Object.assign(d.style,{position:'absolute',left:rc.left+'px',top:rc.top+'px',width:rc.width+'px',height:rc.height+'px',right:'auto',bottom:'auto',borderRadius:'14px',overflow:'hidden'});d.style.setProperty('--rc',o.col||'#ffd36b');
  d.innerHTML=`<div class="rvl-rays"></div><div class="rvl-box"><div class="rvl-tag">${o.tag||''}</div><div class="rvl-art">${o.art||''}</div><div class="rvl-title">${o.title||''}</div>${o.sub?`<div class="rvl-sub">${o.sub}</div>`:''}</div>`;
  host.appendChild(d);paintAll(d);/* 연출 중에도 바로 다음 합성·뽑기를 할 수 있게: 화면 어디든 누르면 즉시 닫힘 (입력은 그대로 아래로 전달) */const off=()=>{document.removeEventListener('pointerdown',off,true);d.classList.add('out');setTimeout(()=>d.remove(),200)};setTimeout(()=>document.addEventListener('pointerdown',off,true),0);
  requestAnimationFrame(()=>d.classList.add('in'));if(o.fx)setTimeout(()=>{const a=d.querySelector('.rvl-art');if(a)o.fx.forEach(([n,sz,du])=>domFx(n,a,sz,du))},60);
  setTimeout(()=>{document.removeEventListener('pointerdown',off,true);d.classList.add('out');setTimeout(()=>d.remove(),450)},o.ms||1500)}
function shakeApp(ms=380){const a=$('#app');if(!a)return;a.classList.remove('shk');void a.offsetWidth;a.classList.add('shk');setTimeout(()=>a.classList.remove('shk'),ms)}
function flashApp(col){const f=document.createElement('div');f.className='flashov';f.style.background=col||'#fff';document.body.appendChild(f);setTimeout(()=>f.remove(),650)}
function doDraw(){const r=S.run;pulling=true;msel=0;sfx('ball_shuffle');{const cm=$('#cvm');if(cm)domFx('ball_shuffle',cm,180,.9,{dy:-cm.getBoundingClientRect().height*.18})}MS.shake=.9;MS.kick=0;
  const idx=hasCard('scope')&&r.peek!=null&&r.pool[r.peek]?r.peek:Math.floor(Math.random()*r.pool.length),ball=r.pool[idx];
  const ge=$('.runwrap');if(ge)ge.classList.add('busy');
  setTimeout(()=>{r.pool.splice(r.pool.indexOf(ball),1);delete MS.b[ball.id];refillPool();r.peek=null;MS.drop={ball,t:0};sfx('ball_drop');
    const oc=pullOutcome(ball);if(oc!=='hero'){setTimeout(()=>{pullOther(oc,ball)},450);return}
    setTimeout(()=>{const u=newPullUnit(ball);u.pos='b';r.units.push(u);markOwned(u);let tag='새 영웅이 가방에 들어왔어요!';
      const tw=relicLv('twin'),tc=hasCard('twin');if(((tw&&Math.random()<.04+.02*tw)||(tc&&Math.random()<.15))&&bUnits().length<r.bagCap){r.units.push(Object.assign({},u,{id:S.uid++,eq:{}}));tag='쌍둥이! 같은 영웅 2명'}
      LAST={u,tag};save();pulling=false;sfx('open');setTimeout(()=>sfx('g'+u.grade),150);if(((u.star||1)>=2||u.tier>=2)&&S.run.units.some(x=>x.pos==='f'&&x.job==='astro'))setTimeout(()=>sfx('astro_star'),450);
      revealFx({kind:'pull g'+u.grade,col:GR[u.grade].c,tag:(u.tier>=2?'✨ 전직 영웅! ':'')+['N','R','SR','SSR'][u.grade]+' · '+GR[u.grade].n,art:cardCv(u,170),title:unitName(u),sub:tag+((u.tr||[]).length?' · '+(u.tr||[]).map(t=>TRAITS[t].ico+' '+TRAITS[t].n).join(' '):''),ms:u.grade>=2||u.tier>=2?1900:1300,fx:u.grade>=3||u.tier>=2?[['legend_reveal',300,1]]:u.grade>=2?[['card_reveal',240,.8]]:[]});if(u.grade>=3||u.tier>=2){flashApp('rgba(255,220,120,.55)');shakeApp()}
      if(cur==='draw'){const cm=$('#cvm');if(cm){const rr=cm.getBoundingClientRect();domFx('capsule_open',cm,120,.6,{dy:rr.height*.38})}R.draw();if(u.grade>=3)setTimeout(()=>domFx('legend_reveal',$('.lastp')||$('#cvm'),240,1),80)}},450)},900)}
let DG=null,tutT=0;const FXQ=[];
function ghostCv(u){return`<canvas data-h="${u.job},${u.tier},${u.path||''},${u.job2||''}" width="200" height="220"></canvas>`}
function ghostEl(u){const g=document.createElement('div');g.className='ghostdrag bare';g.style.width=Math.round(90*UIZ)+'px';g.innerHTML=ghostCv(u);paintAll(g);return g}
function bindDnD(){V.querySelectorAll('.du').forEach(el=>{
  el.addEventListener('pointerdown',e=>{if(e.button>0||pulling)return;DG={id:+el.dataset.uid,el,x:e.clientX,y:e.clientY,drag:false};try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{if(!DG||DG.el!==el)return;if(!DG.drag&&Math.hypot(e.clientX-DG.x,e.clientY-DG.y)>8)dgStart();if(DG&&DG.drag){DG.gh.style.left=e.clientX+'px';DG.gh.style.top=e.clientY+'px';dgHover(e.clientX,e.clientY);hoverField(DG.a,e.clientX,e.clientY)}});
  el.addEventListener('pointerup',e=>{if(!DG||DG.el!==el)return;const st=DG;DG=null;if(!st.drag){if(msel){ACT.mpick({id:st.id});return}sfx('click');unitModal(st.id);return}dgEnd(st,e.clientX,e.clientY)});
  el.addEventListener('pointercancel',()=>{dgClear();DG=null})})}
function dgStart(){const r=S.run,a=r.units.find(u=>u.id===DG.id);if(!a){DG=null;return}if(B&&B.state==='fight'&&cur==='draw'){toast('전투 중에는 편성을 바꿀 수 없어요');DG=null;return}DG.drag=true;DG.a=a;sfx('click');
  const g=ghostEl(a);g.style.left=DG.x+'px';g.style.top=DG.y+'px';document.body.appendChild(g);DG.gh=g;DG.el.classList.add('dragging');
  V.querySelectorAll('.du').forEach(t=>{const b=r.units.find(u=>u.id===+t.dataset.uid);if(b&&b!==a&&canMerge(a,b).ok)t.classList.add('mok')});
  markFieldMerge(a);window.DGON=true;const fFree=fUnits().length<r.slots,bFree=bUnits().length<r.bagCap;V.querySelectorAll('.dz[data-zone]').forEach(z=>{const zz=z.dataset.zone;if(zz==='trash'){z.classList.add('on');return}if(zz!==a.pos&&(zz==='f'?fFree:bFree))z.classList.add('on')})}
function dgHover(x,y){V.querySelectorAll('.hov').forEach(e=>e.classList.remove('hov'));const el=document.elementFromPoint(x,y),t=el&&(el.closest('.du')||el.closest('.dz'));if(t&&(!DG||t!==DG.el))t.classList.add('hov')}
function dgClear(){window.DGON=false;if(B&&B.allies)B.allies.forEach(a=>{a.hide=false;a.mok=false;a.mhov=false});document.querySelectorAll('.ghostdrag').forEach(g=>g.remove());V.querySelectorAll('.mok,.hov,.on,.dragging').forEach(e=>e.classList.remove('mok','hov','on','dragging'))}
function dgEnd(st,x,y){const el=document.elementFromPoint(x,y);dgClear();dropOn(st.a,el,x,y)}
function cvPos(x,y){const cv=$('#cvb');if(!cv)return{x:0,y:0};const rr=cv.getBoundingClientRect();return{x:(x-rr.left)/rr.width*BW,y:(y-rr.top)/rr.height*BH}}
function allyAt(px,py,ex){if(!B||!B.allies)return null;let best=null,bd=1e9;for(const a of B.allies){if(a.id===ex||a.dead)continue;const dx=Math.abs(a.x-px),dy=py-a.y;if(dx>30*a.sc||dy<-62*a.sc||dy>14)continue;const d=dx+Math.abs(dy+24*a.sc)*.5;if(d<bd){bd=d;best=a}}return best}
/* 드래그 중 전장 위 합성 가능한 아군 표시 */
function markFieldMerge(u){if(!B||!B.allies)return;for(const al of B.allies){const b=S.run.units.find(v=>v.id===al.id);al.mok=!!(b&&b!==u&&canMerge(u,b).ok);al.mhov=false}}
function hoverField(u,x,y){if(!B||!B.allies)return;const cv=$('#cvb');let tg=null;if(cv){const rr=cv.getBoundingClientRect();if(x>=rr.left&&x<=rr.right&&y>=rr.top&&y<=rr.bottom){const p=cvPos(x,y);tg=allyAt(p.x,p.y,u.id)}}for(const al of B.allies)al.mhov=al===tg&&al.mok}
function freeSpot(){const F=fUnits();for(const y of[200,140,260,170,230])for(const x of[250,200,150,100,60]){if(!F.some(u=>u.fx!=null&&Math.hypot(u.fx-x,u.fy-y)<38))return{x,y}}return{x:rand(AX0,AX1),y:rand(AY0,AY1)}}
function bindCanvasDnD(){const cv=$('#cvb');if(!cv)return;let st=null;
  cv.addEventListener('pointerdown',e=>{if(!B||B.state!=='ready'||pulling)return;const p=cvPos(e.clientX,e.clientY),al=allyAt(p.x,p.y);if(!al)return;st={id:al.id,x:e.clientX,y:e.clientY,drag:false,al};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(!st)return;if(!st.drag&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>6){const u=S.run.units.find(v=>v.id===st.id);if(!u){st=null;return}st.drag=true;st.al.hide=true;window.DGON=true;const g=ghostEl(u);g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';document.body.appendChild(g);st.gh=g;sfx('click');
      markFieldMerge(u);st.u=u;V.querySelectorAll('.du').forEach(t=>{const b=S.run.units.find(v=>v.id===+t.dataset.uid);if(b&&canMerge(u,b).ok)t.classList.add('mok')});V.querySelectorAll('.dz[data-zone=b]').forEach(z=>{if(bUnits().length<S.run.bagCap)z.classList.add('on')});V.querySelectorAll('.trash').forEach(z=>z.classList.add('on'))}
    if(st&&st.drag&&st.gh){st.gh.style.left=e.clientX+'px';st.gh.style.top=e.clientY+'px';hoverField(st.u,e.clientX,e.clientY);dgHover(e.clientX,e.clientY)}});
  cv.addEventListener('pointerup',e=>{if(!st)return;const s=st;st=null;if(!s.drag){sfx('click');unitModal(s.id);return}const u=S.run.units.find(v=>v.id===s.id),el=document.elementFromPoint(e.clientX,e.clientY);dgClear();dropOn(u,el,e.clientX,e.clientY)});
  cv.addEventListener('pointercancel',()=>{st=null;dgClear()})}
function dropOn(a,el,x,y){const r=S.run;if(!el||!a)return;
  if(el.closest&&el.closest('.trash')){trashSell(a);return}
  if(el.closest&&el.closest('#cvb')&&x!=null){if(B&&B.state==='fight')return;const p=cvPos(x,y),tg=allyAt(p.x,p.y,a.id);
    if(tg){const b=r.units.find(u=>u.id===tg.id);if(b&&b!==a){const m=canMerge(a,b);if(m.ok){if(m.type==='star'){doMerge(a,b,'star',a.path);return}mergeModal(a,b,m.type);return}if(a.pos!=='f'){b.pos='b';a.pos='f';a.fx=b.fx;a.fy=b.fy;save();sfx('click');R.draw();return}}}
    if(a.pos!=='f'&&fUnits().length>=r.slots){toast('편성 인원이 가득 찼습니다. 🧊 큐브로 칸을 늘리거나 영웅을 가방으로 옮기세요');sfx('fail');return}
    a.pos='f';a.fx=clamp(p.x,AX0,AX1);a.fy=clamp(p.y+14,AY0,AY1);save();sfx('click');R.draw();return}
  const tu=el.closest&&el.closest('.du');if(tu){const b=r.units.find(u=>u.id===+tu.dataset.uid);if(!b||b===a)return;const m=canMerge(a,b);
    if(m.ok){if(m.type==='star'){doMerge(a,b,'star',a.path);return}mergeModal(a,b,m.type);return}
    if(a.pos!==b.pos){const t=a.pos;a.pos=b.pos;b.pos=t;if(a.pos==='f'){a.fx=b.fx;a.fy=b.fy}else{b.fx=a.fx;b.fy=a.fy}save();sfx('click');R.draw();return}
    toast(m.why);sfx('fail');return}
  const z=el.closest&&el.closest('[data-zone]');if(z)moveUnit(a,z.dataset.zone)}
function moveUnit(u,z){const r=S.run;if(!u||u.pos===z)return;if(z==='f'&&fUnits().length>=r.slots){toast('편성 칸이 가득 찼습니다. 🧊 큐브로 칸을 해금하세요');sfx('fail');return}if(z==='b'&&bUnits().length>=r.bagCap){toast('가방이 가득 찼습니다');sfx('fail');return}if(z==='f'&&u.fx==null){const q=freeSpot();u.fx=q.x;u.fy=q.y}u.pos=z;save();sfx('click');if(cur==='draw')R.draw()}
ACT.upos=d=>{const u=S.run&&S.run.units.find(x=>x.id===+d.id);closeModal();moveUnit(u,d.z)};
ACT.slotup=()=>{const r=S.run;if(!r)return;if(r.slots>=SLOT_MAX){toast('편성 칸이 최대입니다');return}if(B&&B.state==='fight'){toast('전투 중에는 해금할 수 없어요');return}
  const c=SLOT_COST[r.slots-4];if(r.cubes<c){toast('🧊 큐브가 부족합니다 (필요 '+c+'). 라운드 승리와 적 처치로 얻습니다');sfx('fail');return}
  r.cubes-=c;r.slots++;sfx('slot_unlock');FXQ.push(['slot_unlock','#cvb',260,.8]);toast('편성 칸 '+r.slots+'칸 해금!');
  if(cur==='battle'){const best=bUnits().sort((a,b)=>stats(b).pw-stats(a).pw)[0];if(best){best.pos='f';toast(unitName(best)+' 자동 배치')}save();R.battle();return}save();R.draw()};
ACT.bagup=()=>{const r=S.run;if(!r||r.bagCap>=BAG_MAX)return;if(r.cubes<2){toast('🧊 큐브가 부족합니다');sfx('fail');return}r.cubes-=2;r.bagCap=Math.min(BAG_MAX,r.bagCap+2);save();sfx('open');R.draw()};
ACT.mcancel=()=>{sfx('back');msel=0;R.draw()};
ACT.mstart=d=>{msel=+d.id;closeModal();sfx('click');R.draw()};
ACT.mpick=d=>{const r=S.run,a=r.units.find(u=>u.id===msel),b=r.units.find(u=>u.id===+d.id);if(!a||!b){msel=0;R.draw();return}
  if(a===b){msel=0;R.draw();return}const m=canMerge(a,b);if(!m.ok){toast(m.why);sfx('fail');return}mergeModal(a,b,m.type)};
const noEq=u=>Object.assign({},u,{eq:{}});
const qTxt=u=>`<span style="color:${GR[u.grade].c};font-weight:900">${['N','R','SR','SSR'][u.grade]}</span> <span class="dim">품질 ×${gmOf(u).toFixed(2)}</span>`;
function gradeNote(a,b,pv){if(gmOf(a)===gmOf(b))return'';const hi=Math.max(gmOf(a),gmOf(b));return`<div class="gnote">⚖️ 서로 다른 등급을 섞으면 품질이 두 재료의 <b>평균</b>이 됩니다 (×${gmOf(a).toFixed(2)} + ×${gmOf(b).toFixed(2)} → <b>×${gmOf(pv).toFixed(2)}</b>${gmOf(pv)<hi?' · 높은 쪽보다 낮아짐':''})</div>`}
function mergeModal(a,b,type){const pv=previewMerge(a,b,type,'');const pathLater=type==='rank'&&a.tier===1;const s0=stats(noEq(a)),s1=pathLater?null:stats(pv);
  openModal(`<h2 class="hd" style="text-align:center">${MTAG[type]}</h2>
   ${ASSET.merge_panel?`<div class="mpanel" style="aspect-ratio:640/224"><div class="s c" style="left:15.2%">${cardCv(a,64)}</div><div class="s c" style="left:46.1%">${cardCv(b,64)}</div><div class="s q" style="left:81%">${cardCv(pv,84)}</div></div><div class="row" style="justify-content:space-between;font-size:11px;line-height:1.3;text-align:center"><span style="flex:1">${unitName(a)}<br>${qTxt(a)}</span><span style="flex:1">${unitName(b)}<br>${qTxt(b)}</span><span style="flex:1.3"><b>결과</b><br>${qTxt(pv)}</span></div>`:`<div class="row" style="justify-content:center;align-items:center;gap:4px"><div style="width:84px">${unitCard(a,0)}</div><b>＋</b><div style="width:84px">${unitCard(b,0)}</div><b>→</b><div style="width:92px">${unitCard(pv,1)}</div></div>`}
   <div style="text-align:center;margin:8px 0 4px;font-size:14px;line-height:1.5"><b>${pathLater?'상위 직업 (다음 화면에서 계통 선택)':unitName(pv)}</b> <span style="color:#e0a22a">${starTxt(pv.star)}</span>${type==='hybrid'?'<br><span class="dim" style="font-size:12px">'+JOBS[pv.job].sk.n+' / '+JOBS[pv.job2].sk.n+' 스킬을 번갈아 사용</span>':''}</div>
   ${gradeNote(a,b,pv)}${(pv.tr||[]).length?`<div class="row" style="justify-content:center;gap:4px;margin:4px 0">${traitHtml(pv)}<span class="dim" style="font-size:11px">계승</span></div>`:''}
   ${s1?`<div class="sttwrap"><div class="row" style="justify-content:space-between"><b style="font-size:12px">능력치 변화 <span class="dim" style="font-weight:400">(장비 제외)</span></b><button class="btn ghost sm" data-act="sttall">모든 능력치</button></div>${statTable(s1,s0)}<div class="sttfull">${statTable(s1,s0,true)}</div><div class="dim" style="font-size:11px;text-align:right">전투력 ${fmt(s0.pw)} → <b style="color:var(--ink)">${fmt(s1.pw)}</b></div></div>`:''}
   <div class="dim" style="font-size:11px;text-align:center;margin:6px 0 8px">장착한 장비는 새 영웅이 이어받고, 슬롯이 겹치거나 맞지 않는 장비는 가방 보관함으로 돌아갑니다.</div>
   <div class="grid2"><button class="btn ghost" data-act="close">취소</button><button class="btn" data-act="mdo" data-a="${a.id}" data-b="${b.id}" data-t="${type}">${pathLater?'계통 고르기':'합성'}</button></div>`)}
ACT.sttall=(d,el)=>{const w=el.closest('.sttwrap')||el.closest('.pcol')||el.closest('.sheet');if(w)w.classList.toggle('full');el.textContent=w&&w.classList.contains('full')?'간단히':'모든 능력치'};
const perTxt=per=>Object.entries(per).map(([k,v])=>{const r=STROW.find(x=>x[0]===k);const n=r?r[1]:k==='spdP'?'공격 속도':k;return n+' '+(v>0?'+':'')+(k==='crit'||k==='cdr'||k==='dodge'?v+'%':Math.round(v*100)+'%')}).join(' · ');
const mTxt=m=>Object.entries(m).map(([k,v])=>({hp:'체력',atk:'공격',def:'방어',spd:'공속'}[k])+' '+(v>=1?'+':'')+Math.round((v-1)*100)+'%').join(' · ');
ACT.mdo=d=>{const r=S.run,a=r.units.find(u=>u.id===+d.a),b=r.units.find(u=>u.id===+d.b);if(!a||!b)return;if(d.t==='rank'&&a.tier===1){pathModal(a,b);return}doMerge(a,b,d.t,a.path)};
function pathModal(a,b){const T=TREE[a.job];sfx('evolve');const base=previewMerge(a,b,'rank',''),s0=stats(noEq(a));
  openModal(`<h2 class="hd" style="text-align:center">전직 계통 선택</h2><p class="dim" style="text-align:center;font-size:12px;margin:0 0 8px">${T.r1} 2명이 합쳐져 상위 직업으로 전직합니다. 계통마다 강해지는 능력치와 약점이 다르고, 이후 전직(4·7·10단계)마다 그 특기가 더 커집니다. <b>선택은 되돌릴 수 없습니다.</b><br>지금 영웅 전투력 ${fmt(s0.pw)} → 전직 직후 1성은 약 70%에서 다시 시작합니다.</p>
   <div class="grid2 pgrid">${['A','B'].map(p=>{const pf=PROF[a.job][p],pu=Object.assign({},base,{path:p}),s1=stats(pu),sO=stats(Object.assign({},base,{path:p==='A'?'B':'A'}));return`<div class="hc pcol" style="--gc:${p==='A'?'#ffd36b':'#6fe0ff'};padding:8px 6px">${hcv(a.job,2,p,84)}<b>${T[p].st[0]} <span class="dim" style="font-size:10px">${T[p].n}계</span></b><span class="dim" style="font-size:10px;line-height:1.4">${T[p].st.join(' → ')}</span>
     <div class="pros">▲ ${pf.pro}</div><div class="cons">▼ ${pf.con}</div>${pskHtml(a.job,p,2,true)}<div class="dim" style="font-size:10px;margin:2px 0 4px">전직할 때마다(4·7·10단계): ${perTxt(pf.per)}</div>
     <div class="dim" style="font-size:10px">초록 = 다른 계통보다 높음 · 빨강 = 낮음</div>${statTable(s1,sO,false,1)}<div class="sttfull">${statTable(s1,sO,true,1)}</div><div class="dim" style="font-size:11px">전투력 <b style="color:var(--ink)">${fmt(s1.pw)}</b> · 3성까지 키우면 약 ${fmt(stats(Object.assign({},pu,{star:3})).pw)}</div>
     <div class="row" style="gap:4px;margin-top:6px"><button class="btn ghost sm" style="flex:1" data-act="sttall">모든 능력치</button><button class="btn sm" style="flex:1.4" data-act="mpath" data-a="${a.id}" data-b="${b.id}" data-p="${p}">선택</button></div></div>`}).join('')}</div><button class="btn ghost" style="width:100%;margin-top:10px" data-act="close">취소</button>`,'wide')}
ACT.mpath=d=>{const r=S.run,a=r.units.find(u=>u.id===+d.a),b=r.units.find(u=>u.id===+d.b);if(a&&b)doMerge(a,b,'rank',d.p)};
function doMerge(a,b,type,path){const r=S.run,nu=previewMerge(a,b,type,path);nu.id=S.uid++;const fo=b.pos==='f'?b:a.pos==='f'?a:null;nu.pos=fo?'f':'b';nu.fx=fo?fo.fx:b.fx;nu.fy=fo?fo.fy:b.fy;markOwned(nu);const det=inheritEq(a,b,nu);r.units=r.units.filter(u=>u!==a&&u!==b);r.units.push(nu);msel=0;
  LAST={u:nu,tag:MTAG[type]+'!'+(det?' (장비 '+det+'개 탈착)':'')};save();sfx(type==='star'?'star_up':type==='hybrid'?'merge':'evolve');closeModal();if(cur==='draw'){R.draw();setTimeout(()=>{const el=V.querySelector('.du[data-uid="'+nu.id+'"]');if(el){domFx('merge',el,180,.7);domFx(type==='star'?'star_up':type==='rank'?'promote':'hybrid',el,type==='star'?160:220,.9)}
    if(nu.pos==='f'&&B){const al=B.allies.find(x=>x.id===nu.id);if(al){playFx('merge',al.x,al.y-30,150,.7);playFx(type==='star'?'star_up':'promote',al.x,al.y-40,180,.9);B.shake=.35}}},30)}
  {const big=type!=='star',col=type==='rank'?'#ffd36b':type==='hybrid'?'#c08aff':'#7fe0ff';
   revealFx({kind:'merge m-'+type,big,col,tag:type==='star'?'★'.repeat(nu.star)+' 성급 상승!':type==='rank'?'✨ 전직 성공! · '+RKN[RK(nu.tier)]:'🧬 복합 직업 탄생!',art:cardCv(nu,big?210:170),title:unitName(nu),sub:'전투력 '+fmt(stats(nu).pw)+((nu.tr||[]).length?' · '+(nu.tr||[]).map(t=>TRAITS[t].ico).join(''):''),ms:big?2200:1500,
     fx:type==='star'?[['merge',260,.7],['star_up',300,.9]]:[['merge',320,.8],['promote',420,1.1]]});
   flashApp(type==='star'?'rgba(140,220,255,.45)':'rgba(255,225,140,.7)');shakeApp(type==='star'?260:480);if(big)setTimeout(()=>sfx('g3'),250);else setTimeout(()=>sfx('g2'),150)}}
ACT.unit=d=>{sfx('click');unitModal(+d.id)};
/* 영웅 정보 + 장비 통합 창: 가운데 영웅, 위 투구 · 왼쪽 무기 · 오른쪽 장신구 · 아래 방어구. 아이콘을 끌어다 놓아 장착/해제 */
const EQPOS={helm:'t',weapon:'l',acc:'r',armor:'b'};
const itemTip=it=>qa(`<b style="color:${RAR[it.r].c}">${it.name}</b> · ${RAR[it.r].n}<br>${itemTxt(it)}${it.on?'<br><span class=dim>'+ownerName(it.on)+' 장착 중</span>':''}`);
const eqIcon=it=>{const k=itemKey(it);return k&&ASSET[k]?`<img src="${ASSET[k].url}" alt="" draggable="false">`:`<span class="emo">${it.ico}</span>`};
/* 전직 경로 그림: 본 적 있는 직업은 그림, 처음 보는 직업은 ? 로 표시 */
/* 합성 미리보기: 이 영웅을 무엇과 합치면 무엇이 되는지 (보유 중이면 바로 합성) */
function mergePreviewHtml(u){const r=S.run;if(!r)return'';const st=u.star||1,rows=[];
  const seenOf=pv=>{if(pv.tier===1&&!pv.job2)return true;try{return isOwned(classIdOf(pv))}catch(e){return true}};
  const cell=(x,res)=>{const nw=res&&!seenOf(x);return`<div class="mxc${res?' res':''}">${hcv(x.job,x.tier,x.path||(x.tier>1&&!x.job2?'A':''),44,x.job2)}<b>${'★'.repeat(x.star||1)}</b>${nw?'<em class="mxnew">NEW</em>':''}</div>`};
  const add=(dum,type,note,path)=>{const pv=previewMerge(u,dum,type,path);const sn=seenOf(pv);
    const own=r.units.filter(b=>b!==u&&canMerge(u,b).ok&&canMerge(u,b).type===type&&(type!=='hybrid'||b.job===dum.job)&&(type!=='star'||(b.star||1)===dum.star));
    rows.push(`<div class="mxr${own.length?' can':''}">${cell(u)}<span class="op">+</span>${cell(dum)}<span class="op">=</span><div class="mxn" style="display:flex;align-items:center;gap:6px">${cell(pv,1)}<div><b>${unitName(pv)}</b> <span style="color:#e0a22a">${'★'.repeat(pv.star)}</span>${sn?'':' <span style="color:#ffcf4a;font-size:10px;font-weight:900">처음 만나는 직업</span>'}<small>${note}${own.length?' · <b style="color:#3fcf6a">보유 '+own.length+'</b>':''}</small></div></div>${own.length?`<button class="btn blue" data-act="mxgo" data-a="${u.id}" data-b="${own[0].id}">합성</button>`:'<span></span>'}</div>`)};
  const twin=Object.assign({},u,{id:-1,eq:{},tr:[],lv:0});
  if(canStoneStar(u)){const have=r.stones||0,pv=Object.assign({},u,{star:st+1});rows.push(`<div class="mxr${have>=1?' can':''}">${cell(u)}<span class="op">+</span><div class="mxc"><span style="font-size:26px;line-height:44px;display:block">${IC('icon_stone','💠')}</span><b style="color:#7fc0ff">×1</b></div><span class="op">=</span><div class="mxn" style="display:flex;align-items:center;gap:6px">${cell(pv,1)}<div><b>${unitName(u)}</b> <span style="color:#e0a22a">${'★'.repeat(st+1)}</span><small>3차 전직 이상은 전직석 1개로 별 +1 · 보유 💠${have}</small></div></div>${have>=1?`<button class="btn blue" data-act="ustar" data-id="${u.id}">별+1</button>`:'<span></span>'}</div>`)}
  if(st<3){const t1=Object.assign({},twin,{star:1}),t2=Object.assign({},twin,{star:2});
    if(st===1){add(t1,'star','같은 영웅 1성과 합성 → 2성');add(t2,'star','같은 영웅 2성과 합성 → 3성')}
    else{add(t1,'star','같은 영웅 1성과 합성 → 3성 (가장 효율적)');add(t2,'star','같은 영웅 2성과 합성 → 3성 · 품질 소폭 상승')}}
  else if(u.tier<10){
    const t3=Object.assign({},twin,{star:3}),cm=canMerge(u,t3);
    if(cm.ok&&cm.type==='rank'&&!u.job2){const c=scrollCost(u),have=r.stones||0;(u.tier===1?['A','B']:[u.path]).forEach(p=>{const pv=previewMerge(u,u,'rank',p),sn=seenOf(pv);
      rows.push(`<div class="mxr${have>=c?' can':''}">${cell(u)}<span class="op">+</span><div class="mxc"><span style="font-size:26px;line-height:44px;display:block">${IC('icon_stone','💠')}</span><b style="color:#7fc0ff">×${c}</b></div><span class="op">=</span><div class="mxn" style="display:flex;align-items:center;gap:6px">${cell(pv,1)}<div><b>${unitName(pv)}</b> <span style="color:#e0a22a">★</span>${sn?'':' <span style="color:#ffcf4a;font-size:10px;font-weight:900">처음 만나는 직업</span>'}<small>전직석 ${c}개로 혼자 전직${u.tier===1?' · '+TREE[u.job][p].n+'계':''} · 보유 💠${have}</small></div></div>${have>=c?`<button class="btn blue" data-act="uscroll" data-id="${u.id}">전직</button>`:'<span></span>'}</div>`)})}
    if(cm.ok&&cm.type==='rank'){if(u.tier===1&&!u.job2)['A','B'].forEach(p=>add(t3,'rank',`같은 직업 3성과 합성 → ${TREE[u.job][p].n}계 전직 (결과 화면에서 선택)`,p));else add(t3,'rank','같은 직업 3성과 합성 → 상위 전직')}
    if(!u.job2&&!JOBS[u.job].sup)(r.jobs||FIGHT_KEYS).filter(j=>j!==u.job&&!JOBS[j].sup).forEach(j=>{const o=Object.assign({},t3,{job:j,job2:'',path:u.tier>1?'A':''});const c=canMerge(u,o);if(c.ok&&c.type==='hybrid')add(o,'hybrid',`${JOBS[j].name} 3성(같은 단계)과 합성 → 복합 직업`)})}
  if(!rows.length)return'<div class="dim" style="font-size:12px">최종 단계입니다. 더 이상 합성할 수 없습니다.</div>';
  return`<div class="mxp">${rows.join('')}</div><div class="dim" style="font-size:10px;margin-top:3px">초록 줄 = 지금 가방·전장에 짝이 있음 (합성 버튼으로 바로 진행) · NEW = 아직 만나지 못한 직업 · 등급(N~SSR)은 두 재료의 평균</div>`}
ACT.mxgo=d=>{const r=S.run,a=r.units.find(x=>x.id===+d.a),b=r.units.find(x=>x.id===+d.b);if(!a||!b)return;const m=canMerge(a,b);if(!m.ok){toast(m.why);return}closeModal();if(m.type==='star'){doMerge(a,b,'star',a.path);return}mergeModal(a,b,m.type)};
function evoPathHtml(u){const T=[1,2,4,7,10],cur=RK(u.tier);
  const node=(t,p,j2)=>{const fake={job:u.job,job2:j2||'',tier:t,path:p};const id=t===1&&!j2?u.job+'_1':classIdOf(fake),here=RK(t)===cur&&(j2?u.job2===j2:(t===1||u.path===p)),seen=here||isOwned(id)||(t===1&&!j2);
    return`<div class="evn${here?' here':''}${seen?'':' unk'}" data-tip="${qa(seen?'<b>'+(j2?HYB[u.job+'+'+j2]?unitName(fake):'':className(u.job,p,t))+'</b><br>'+RKN[RK(t)]:'아직 만나지 못한 직업')}">${seen?hcv(u.job,t,p,52,j2):'<div class="evq">?</div>'}<span>${seen?(j2?unitName(fake):className(u.job,p,t)):'???'}</span><i>${RKN[RK(t)]}</i></div>`};
  const row=(p,j2)=>`<div class="evrow">${(j2?T.slice(1):T).map((t,i)=>(i?'<b class="eva">▶</b>':'')+node(t,p,j2)).join('')}</div>`;
  if(u.job2)return row('',u.job2);
  const ps=u.tier>=2&&u.path?[u.path]:['A','B'];return ps.map(p=>`${ps.length>1?`<div class="evlab">${TREE[u.job][p].n}계</div>`:''}${row(p)}`).join('')}
/* 전직석: 3성 영웅 1장 + 전직석으로 짝 없이 다음 단계 전직 (1차·2차 1개, 3차 2개, 4차 3개) */
const scrollCost=u=>CFG.stoneCost[RK(u.tier)]||CFG.stoneCost[3];
const stoneChance=st=>Math.min(CFG.stoneCap,CFG.stoneBase+CFG.stoneGrow*st);
/* 라운드 승리당 전직석 기대 개수 (1을 넘으면 2개도 나옴) */
const stoneRoll=st=>{const e=stoneChance(st);return Math.floor(e)+(Math.random()<e%1?1:0)};
/* 3차 전직 이상: 같은 영웅 대신 전직석 1개로 별 +1 (3성까지) */
const canStoneStar=u=>u&&u.tier>=CFG.stoneStarTier&&(u.star||1)<3;
ACT.ustar=d=>{const r=S.run,u=r&&r.units.find(x=>x.id===+d.id);if(!canStoneStar(u))return;if((r.stones||0)<1){toast('💠 전직석이 부족합니다');sfx('fail');return}
  r.stones--;u.star=(u.star||1)+1;markOwned(u);save();sfx('star_up');toast('💠 '+unitName(u)+' '+u.star+'성!');unitModal(u.id);if(cur==='draw')R.draw();setTimeout(()=>{const el=$('#mroot .dc');if(el)domFx('star_up',el,160,.8)},30)};
ACT.uscroll=d=>{const r=S.run,u=r&&r.units.find(x=>x.id===+d.id);if(!u)return;const c=scrollCost(u);if((r.stones||0)<c){toast('💠 전직석이 부족합니다 (필요 '+c+') · 라운드 승리·중간 보스·큐브 상점에서 얻습니다');sfx('fail');return}
  if(u.tier===1){const T=TREE[u.job],s0=stats(noEq(u));openModal(`<h2 class="hd" style="text-align:center">💠 전직석 전직 · 계통 선택</h2><div class="grid2 pgrid">${['A','B'].map(p=>{const pu=Object.assign(previewMerge(u,u,'rank',p),{path:p}),s1=stats(pu),sO=stats(Object.assign({},pu,{path:p==='A'?'B':'A'})),pf=PROF[u.job][p];return`<div class="hc pcol" style="padding:8px 6px">${hcv(u.job,2,p,84)}<b>${T[p].st[0]} <span class="dim" style="font-size:10px">${T[p].n}계</span></b><div class="pros">▲ ${pf.pro}</div><div class="cons">▼ ${pf.con}</div>${pskHtml(u.job,p,2,true)}${statTable(s1,sO,false,1)}<button class="btn sm" data-act="uscroll2" data-id="${u.id}" data-p="${p}">선택 (💠${c})</button></div>`}).join('')}</div><button class="btn ghost" style="width:100%;margin-top:10px" data-act="close">취소</button>`,'wide');return}
  ACT.uscroll2({id:u.id,p:u.path})};
ACT.uscroll2=d=>{const r=S.run,u=r&&r.units.find(x=>x.id===+d.id);if(!u)return;const c=scrollCost(u);if((r.stones||0)<c)return;r.stones-=c;
  const nu=previewMerge(u,u,'rank',d.p);nu.id=S.uid++;nu.pos=u.pos;nu.fx=u.fx;nu.fy=u.fy;nu.eq=Object.assign({},u.eq||{});for(const k in nu.eq){const it=itemById(nu.eq[k]);if(it)it.on=nu.id}
  markOwned(nu);r.units=r.units.map(x=>x===u?nu:x);LAST={u:nu,tag:'💠 전직석으로 전직!'};save();sfx('evolve');closeModal();if(cur==='draw')R.draw();
  revealFx({kind:'merge m-rank',big:true,col:'#ffd36b',tag:'📜 전직 성공! · '+RKN[RK(nu.tier)],art:cardCv(nu,210),title:unitName(nu),sub:'전투력 '+fmt(stats(nu).pw),ms:2200,fx:[['promote',420,1.1]]});flashApp('rgba(255,225,140,.7)');shakeApp(480);setTimeout(()=>sfx('g3'),250)};
/* 뽑기 화면 왼쪽 아래 장비 막대: 아이콘을 가방 영웅 칸이나 전장의 영웅에게 끌어다 놓으면 장착 */
function bindEqBar(){const bar=$('.eqbar');if(!bar)return;let st=null;const clear=()=>{document.querySelectorAll('.eqghost').forEach(g=>g.remove());V.querySelectorAll('.du.mok,.du.hov,.du.noeq').forEach(t=>t.classList.remove('mok','hov','noeq'));if(B&&B.allies)B.allies.forEach(a=>{a.mok=false;a.mhov=false;a.noeq=false})};
  const target=(x,y)=>{const t=document.elementFromPoint(x,y),tile=t&&t.closest('.du[data-uid]');if(tile)return{u:S.run.units.find(v=>v.id===+tile.dataset.uid),el:tile};const cv=$('#cvb');if(cv&&B){const rr=cv.getBoundingClientRect();if(x>=rr.left&&x<=rr.right&&y>=rr.top&&y<=rr.bottom){const p=cvPos(x,y),a=allyAt(p.x,p.y,-1);if(a)return{u:S.run.units.find(v=>v.id===a.id),al:a}}}return null};
  bar.querySelectorAll('.eqi[data-iid]').forEach(el=>{
    el.addEventListener('pointerdown',e=>{if(e.button>0||(B&&B.state==='fight'))return;st={el,id:+el.dataset.iid,x:e.clientX,y:e.clientY,drag:false};try{el.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
    el.addEventListener('pointermove',e=>{if(!st||st.el!==el)return;const it=itemById(st.id);if(!it)return;
      if(!st.drag&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>6){st.drag=true;TIPH();const g=document.createElement('div');g.className='eqghost';g.innerHTML=el.querySelector('img,.emo').outerHTML;document.body.appendChild(g);st.g=g;
        V.querySelectorAll('.du[data-uid]').forEach(t=>{const u=S.run.units.find(v=>v.id===+t.dataset.uid);if(u){const ok=weaponOk(u,it);t.classList.add(ok?'mok':'noeq');if(!ok)t.dataset.noeq=tr('🚫 장착 불가')}});if(B&&B.allies)B.allies.forEach(a=>{const u=S.run.units.find(v=>v.id===a.id);a.mok=!!(u&&weaponOk(u,it));a.noeq=!!(u&&!a.mok)})}
      if(st.drag){st.g.style.left=e.clientX+'px';st.g.style.top=e.clientY+'px';V.querySelectorAll('.du.hov').forEach(t=>t.classList.remove('hov'));if(B&&B.allies)B.allies.forEach(a=>a.mhov=false);const tg=target(e.clientX,e.clientY);if(tg){if(tg.el)tg.el.classList.add('hov');if(tg.al)tg.al.mhov=tg.al.mok}}});
    el.addEventListener('pointerup',e=>{if(!st||st.el!==el)return;const q=st;st=null;const tg=q.drag?target(e.clientX,e.clientY):null;clear();const it=itemById(q.id);if(!it)return;
      if(!q.drag){toast(it.name+' · '+itemTxt(it)+' — 영웅에게 끌어다 놓으세요');return}
      if(!tg||!tg.u){return}if(!equipUnit(tg.u,it)){toast(JOBS[it.cls].name+' 전용 무기입니다');sfx('fail');return}
      save();sfx('ok');toast(unitName(tg.u)+'에게 '+it.name+' 장착');const uid=tg.u.id;R.draw();setTimeout(()=>{const t2=V.querySelector('.du[data-uid="'+uid+'"]');if(t2)domFx('enhance_success',t2,110,.6);else if(B){const a=B.allies.find(x=>x.id===uid);if(a)playFx('enhance_success',a.x,a.y-30,90,.6)}},30)});
    el.addEventListener('pointercancel',()=>{st=null;clear()})})}
function unitModal(id){const r=S.run,u=r&&r.units.find(x=>x.id===id);if(!u){closeModal();return}const s=stats(u),jb=[u.job].concat(u.job2?[u.job2]:[]);
  const partners=r.units.filter(x=>x!==u&&canMerge(u,x).ok).length;
  const slot=k=>{const it=itemById((u.eq||{})[k]);return`<div class="eqs p${EQPOS[k]}${it?' has':''}" data-s="${k}" ${it?`data-iid="${it.id}" data-tip="${itemTip(it)}" style="--rc:${RAR[it.r].c}"`:`data-tip="${qa('<b>'+SLOT[k].n+'</b><br>보관함의 장비를 여기로 끌어 놓으세요')}"`}>${it?eqIcon(it):`<span class="ph">${SLOT[k].ico}</span>`}<i>${SLOT[k].n}</i></div>`};
  const inv=S.items.filter(it=>!it.on).sort((a,b)=>EQS.indexOf(a.slot)-EQS.indexOf(b.slot)||rarBetter(a,b));
  const ok=it=>weaponOk(u,it);
  const evo=evoInfo(u).map(e=>`<div style="font-size:12px;line-height:1.7">✅ <span class="dim">${e.t}</span> → <b>${e.n}</b></div>`).join('')||'<div class="dim" style="font-size:12px">최종 단계입니다</div>';
  const pf=u.path&&PROF[u.job]&&PROF[u.job][u.path];
  openModal(`<div class="uhead"><div class="hd" style="font-size:21px">${unitName(u)}</div><div class="dim" style="font-size:12px">${jb.map(k=>JOBS[k].ico+' '+JOBS[k].name).join(' + ')}${u.path?' · '+TREE[u.job][u.path].n+'계':''} · <b style="color:var(--ink)">${RKN[RK(u.tier)]}</b>${u.lv?` · 원정 강화 +${u.lv}`:''} · <span style="color:#e0a22a">${starTxt(u.star||1)}</span> · ${qTxt(u)} · ⚡ ${fmt(s.pw)}</div>${(u.tr||[]).length?`<div class="row" style="gap:4px;margin-top:3px">${traitHtml(u)}</div>`:''}</div>
   <div class="ugrid"><div class="ucol ua">
   <div class="ubody"><div class="doll" style="--gc:${GR[u.grade].c}">${slot('helm')}${slot('weapon')}<div class="dc">${cardCv(u,150)}</div>${slot('acc')}${slot('armor')}</div>
    <div class="ust sttwrap"><div class="row" style="justify-content:space-between;margin-bottom:2px"><b style="font-size:12px">능력치</b><button class="btn ghost sm" data-act="sttall">모든 능력치</button></div>${statTable(s)}<div class="sttfull">${statTable(s,null,true)}</div>
     ${pf?`<div class="pros" style="margin-top:4px">▲ ${pf.pro}</div><div class="cons">▼ ${pf.con}</div>`:''}</div></div>
   <div class="panel" style="margin-top:8px;padding:6px 8px;font-size:12px">${pskOf(u)?pskHtml(u.job,u.path,u.tier):jb.map(k=>`<div><b>${JOBS[k].sk.n}</b> — ${JOBS[k].sk.d}</div>`).join('')+(u.tier===1?'<div class="dim" style="font-size:11px">첫 전직(2단계)에서 계통을 고르면 계통 전용 스킬로 바뀝니다</div>':'')}<span class="dim">스킬 위력 ×${skmU(u).toFixed(2)}${jb.length>1?' · 두 스킬을 번갈아 사용':''}</span></div>
   ${u.job==='astro'?`<div class="panel astrop" style="margin-top:8px;padding:6px 8px;font-size:12px">🔭 <b>보조 효과</b> (전장에 배치했을 때) — ${astroTxt(u)}<br><span class="dim">성급과 전직 단계가 오를수록 커집니다 · 점성가끼리만 합성 · 성운계 = 뽑기 강화, 축복계 = 아군 강화</span></div>`:''}
   </div><div class="ucol ub">
   <div class="panel" style="margin-top:6px;padding:6px 8px"><div style="font-size:12px;font-weight:900;margin-bottom:4px">🧬 합성 미리보기 <span class="dim" style="font-weight:400">· 이 영웅을 무엇과 합치면 무엇이 되는지</span></div>${mergePreviewHtml(u)}</div><div class="panel" style="margin-top:6px;padding:6px 8px"><div style="font-size:12px;font-weight:900;margin-bottom:4px">🔮 전직 경로 <span class="dim" style="font-weight:400">· ? 는 아직 한 번도 만나지 못한 직업</span></div>${evoPathHtml(u)}<details style="margin-top:4px"><summary style="font-size:11px;cursor:pointer" class="dim">합성 방법 보기</summary>${evo}</details></div>
   </div><div class="ucol uc">
   <div class="row" style="justify-content:space-between;margin-top:8px"><b style="font-size:13px">🎒 원정 장비 보관함 <span class="dim" style="font-weight:400;font-size:11px">${S.items.length}/${CFG.itemMax} · 끌어서 장착 · 슬롯의 장비를 여기로 끌면 해제 · 스테이지가 끝나면 사라집니다</span></b></div>
   <div class="inv">${inv.map(it=>`<div class="eqi${ok(it)?'':' no'}${it.on?' worn':''}" data-iid="${it.id}" data-tip="${itemTip(it)}" style="--rc:${RAR[it.r].c}">${eqIcon(it)}${it.on?'<em>장착</em>':''}</div>`).join('')||'<div class="dim" style="font-size:12px;padding:8px;grid-column:1/-1">장비가 없습니다. 캡슐과 전투에서 쓰러진 적이 장비를 떨어뜨립니다.</div>'}</div>
   <div class="grid3" style="margin-top:10px">${u.pos==='f'?`<button class="btn ghost" data-act="upos" data-id="${u.id}" data-z="b">🎒 가방으로</button>`:`<button class="btn blue" data-act="upos" data-id="${u.id}" data-z="f">⚔️ 배치</button>`}<button class="btn blue" data-act="mstart" data-id="${u.id}" ${partners?'':'disabled'}>합성 (${partners})</button><button class="btn ghost" data-act="usell" data-id="${u.id}">판매 🏅${fmt(unitSell(u))}</button></div>${!u.job2&&u.tier<10&&(u.star||1)>=3?`<button class="btn blue" style="width:100%;margin-top:8px" data-act="uscroll" data-id="${u.id}" ${(r.stones||0)<scrollCost(u)?'disabled':''}>💠 전직석 전직 — 짝 없이 혼자 전직 (💠 ${scrollCost(u)} · 보유 ${r.stones||0})</button>`:''}
   ${canStoneStar(u)?`<button class="btn blue" style="width:100%;margin-top:8px" data-act="ustar" data-id="${u.id}" ${(r.stones||0)<1?'disabled':''}>💠 전직석으로 별 올리기 — ${u.star||1}성 → ${(u.star||1)+1}성 (💠1 · 보유 ${r.stones||0})</button>`:''}<button class="btn ghost" style="width:100%;margin-top:8px" data-act="close">닫기</button></div></div>`,'wide unitm one');bindEqDnD(u)}
function eqApply(u,it,toSlot){if(!u||!it)return;if(toSlot&&toSlot!==it.slot){toast(SLOT[it.slot].n+' 슬롯에만 장착할 수 있어요');sfx('fail');return}if(!equipUnit(u,it)){toast(JOBS[it.cls].name+' 전용 무기입니다');sfx('fail');return}save();sfx('ok');unitModal(u.id);setTimeout(()=>{const el=$('#mroot .eqs[data-s="'+it.slot+'"]');if(el)domFx('enhance_success',el,90,.5)},20);if(cur==='draw')R.draw()}
function bindEqDnD(u){const root=$('#mroot .unitm');if(!root)return;let st=null;
  root.querySelectorAll('[data-iid]').forEach(el=>{
    el.addEventListener('pointerdown',e=>{if(e.button>0)return;st={el,id:+el.dataset.iid,x:e.clientX,y:e.clientY,drag:false,from:el.classList.contains('eqs')?el.dataset.s:''};try{el.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
    el.addEventListener('pointermove',e=>{if(!st||st.el!==el)return;if(!st.drag&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>6){st.drag=true;TIPH();const g=document.createElement('div');g.className='eqghost';g.innerHTML=el.querySelector('img,.emo').outerHTML;document.body.appendChild(g);st.g=g;el.classList.add('dragging');const it=itemById(st.id);root.querySelectorAll('.eqs').forEach(z=>{if(it&&z.dataset.s===it.slot&&weaponOk(u,it))z.classList.add('on')});if(st.from)root.querySelector('.inv').classList.add('on')}
      if(st.drag){st.g.style.left=e.clientX+'px';st.g.style.top=e.clientY+'px';root.querySelectorAll('.hov').forEach(x=>x.classList.remove('hov'));const t=document.elementFromPoint(e.clientX,e.clientY),z=t&&(t.closest('.eqs')||t.closest('.inv'));if(z)z.classList.add('hov')}});
    el.addEventListener('pointerup',e=>{if(!st||st.el!==el)return;const q=st;st=null;document.querySelectorAll('.eqghost').forEach(g=>g.remove());root.querySelectorAll('.on,.hov,.dragging').forEach(x=>x.classList.remove('on','hov','dragging'));const it=itemById(q.id);if(!it)return;
      if(!q.drag){if(q.from){unequipUnit(u,q.from);save();sfx('click');unitModal(u.id);if(cur==='draw')R.draw()}else eqApply(u,it);return}
      const t=document.elementFromPoint(e.clientX,e.clientY),z=t&&t.closest('.eqs'),inv=t&&t.closest('.inv');
      if(z&&z.dataset.s!==q.from)eqApply(u,it,z.dataset.s);else if(inv&&q.from){unequipUnit(u,q.from);save();sfx('click');unitModal(u.id);if(cur==='draw')R.draw()}});
    el.addEventListener('pointercancel',()=>{st=null;document.querySelectorAll('.eqghost').forEach(g=>g.remove())})})}
ACT.autoeq=()=>{autoEquipAll();save();sfx('ok');toast('장비를 자동으로 장착했습니다');R.draw()};
function sellUnit(u,fx){const r=S.run;if(!r||!u)return;const g=unitSell(u);eqItems(u).forEach(i=>i.on='');r.units=r.units.filter(x=>x!==u);r.gold+=g;msel=0;save();sfx('coin');toast(unitName(u)+' 판매 · 🪙 +'+fmt(g));R.draw();setTimeout(()=>{const t=$('.trash');if(t)domFx('hit_spark',t,80,.4)},30)}
function trashSell(u){if(B&&B.state==='fight'){toast('전투 중에는 판매할 수 없어요');return}if(S.run.units.length<=1){toast('마지막 영웅은 판매할 수 없어요');sfx('fail');return}
  if((u.star||1)>=3||RK(u.tier)>=1||u.job2)confirmBox(`<b>${unitName(u)}</b> <span style="color:#e0a22a">${starTxt(u.star||1)}</span><br>판매하고 🪙 <b>${fmt(unitSell(u))}</b>을 받을까요?`,()=>{closeModal();sellUnit(u)},'판매');else sellUnit(u)}
ACT.usell=d=>{const r=S.run,u=r.units.find(x=>x.id===+d.id);if(!u)return;eqItems(u).forEach(i=>i.on='');r.units=r.units.filter(x=>x!==u);r.gold+=unitSell(u);msel=0;save();sfx('coin');closeModal();R.draw()};
ACT.tobattle=()=>{ACT.bstart()};ACT.tobattleOld=()=>{normRun();if(!fUnits().length){toast(S.run.units.length?'가방의 영웅을 편성 칸으로 끌어 배치하세요':'먼저 캡슐을 뽑아 영웅을 깨우세요');sfx('fail');return}msel=0;go('battle')};
ACT.giveup=()=>confirmBox('이번 원정을 포기하면 소환한 영웅이 모두 사라집니다.<br>획득한 골드는 유지되지만, 이번 원정의 장비는 모두 사라집니다.',()=>{resetRunItems();S.run=null;save();go('main')},'포기');
