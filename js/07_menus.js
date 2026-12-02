/* ---------------- 직업 도감 ---------------- */
let jSel='soldier';
R.jobs=()=>{
  const tabs=`<div class="tabs">${['dex',...JOB_KEYS,'hyb'].map(k=>`<button class="tab ${jSel===k?'on':''}" data-act="jf" data-k="${k}">${k==='dex'?'📚 수집':k==='hyb'?'🔗 복합':JOBS[k].ico+' '+JOBS[k].name}</button>`).join('')}</div>`;
  const total=CLIST.length,have=CLIST.filter(c=>isOwned(c.id)).length;
  const hint=id=>{const st=Object.keys(STORY_REWARD).find(k=>STORY_REWARD[k]===id);return '합성·전직으로 발견'};
  const card=c=>{const own=isOwned(c.id);return`<div class="hc ${own?'':'lock'}" style="--gc:${GR[c.grade].c}"><span class="tr">${GR[c.grade].n}</span>${hcv(c.job,c.tier,c.path,64,c.job2||'')}<b>${own?c.name:'???'}</b><span class="dim" style="font-size:10px;line-height:1.2">${own?(c.job2?'복합':c.stage===1?'기본':TREE[c.job][c.path].n+'계'):hint(c.id)}</span></div>`};
  if(jSel==='dex'){
    V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">캐릭터 도감</h2>${tabs}
     <div class="panel" style="margin-bottom:8px"><b>수집 ${have}/${total}</b><div class="bar" style="margin-top:6px"><i style="width:${have/total*100}%"></i></div><div class="dim" style="font-size:12px;line-height:1.6;margin-top:6px">모든 캐릭터는 원정 중 <b>합성·전직</b>으로 만들 수 있습니다. 처음 만든 캐릭터가 도감에 등록됩니다.</div></div>
     <div class="grid3" style="grid-template-columns:repeat(4,1fr);gap:6px">${CLIST.map(card).join('')}</div></div>${navBar('jobs')}</div>`;paintAll(V);return}
  if(jSel==='hyb'){
    const pairs=Object.keys(HYB);
    V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">캐릭터 도감</h2>${tabs}
     <div class="panel dim" style="font-size:12px;line-height:1.6;margin-bottom:8px">서로 다른 직업의 3성 영웅 2명(같은 단계)을 합성하면 두 직업의 중간 직업이 됩니다. 해금한 복합 캐릭터로만 합성할 수 있습니다.</div>
     <div class="col">${pairs.map(k=>{const[a,b]=k.split('+'),o1=isOwned(a+'_'+b+'_2'),o2=isOwned(a+'_'+b+'_6');return`<div class="item" style="cursor:default"><span style="width:62px;flex:none">${hcv(a,2,'',56,b)}</span><span class="tx"><b>${HYB[k].ico} ${o1?HYB[k].n[0]:'???'} → ${o2?HYB[k].n[1]:'???'}</b><br><span class="dim">${JOBS[a].name} + ${JOBS[b].name}</span><br>${JOBS[a].sk.n} · ${JOBS[b].sk.n}</span></div>`}).join('')}</div></div>${navBar('jobs')}</div>`;paintAll(V);return}
  const j=JOBS[jSel],T=TREE[jSel];
  const base=stats({job:jSel,tier:1,star:1,path:'',grade:0});
  const nodes=p=>[2,3,4,5,6,7,8,9,10].map(r=>{const id=jSel+'_'+stageOfTier(r)+p,st=[2,4,7,10].includes(r),lock=st&&!isOwned(id);return`<span class="node ${st?'on':''}">${r} ${lock?'🔒 ???':className(jSel,p,r)}</span>`}).join('');
  V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">캐릭터 도감</h2>${tabs}
   <div class="grid3" style="grid-template-columns:repeat(4,1fr);gap:6px">${[[1,''],[2,'A'],[4,'B'],[10,'A']].map(([t,p])=>`<div class="hc" style="--gc:#ffd36b"><span class="tl">${t}단계</span>${hcv(jSel,t,p,64)}</div>`).join('')}</div>
   <div class="panel" style="margin-top:10px">${SPRD.por[jSel]?`<img src="${SPRD.por[jSel]}" alt="" style="float:right;width:84px;height:84px;object-fit:contain;margin:0 0 6px 8px">`:''}<b>${j.ico} ${j.name}</b> <span class="dim">· ${j.role}</span><div style="font-size:13px;margin:6px 0"><b>${j.sk.n}</b> — ${j.sk.d}</div>
    <div class="stat"><div><span>체력</span><b>${fmt(base.hp)}</b></div><div><span>공격</span><b>${fmt(base.atk)}</b></div><div><span>방어</span><b>${fmt(base.def)}</b></div></div><div class="dim" style="font-size:11px;margin-top:4px">1단계 1성 일반 등급 기준 · 전용 무기: ${WICO[jSel]} ${WNAME[jSel].join(', ')}</div></div>
   <h3>전직 트리 <span class="dim" style="font-weight:400;font-size:11px">강조된 단계에서 외형이 바뀝니다 · 🔒는 미보유 캐릭터</span></h3><div style="line-height:2"><div><span class="node">1 ${T.r1}</span></div><div><b style="font-size:11px">${T.A.n}계 (체력·방어↑)</b> ${nodes('A')}</div><div><b style="font-size:11px">${T.B.n}계 (공격·공속↑)</b> ${nodes('B')}</div></div></div>${navBar('jobs')}</div>`;paintAll(V)};
ACT.jf=d=>{sfx('click');jSel=d.k;R.jobs()};

/* ---------------- 연구소 ---------------- */
let labTab='tree';
const TB=[{n:'전투',ico:'⚔️'},{n:'수호',ico:'🛡️'},{n:'운영',ico:'💰'}];
const TREE_N=[
 {b:0,k:'atk',n:'공격 훈련',ico:'⚔️',max:10,c0:300,d:l=>'모든 영웅 공격 +'+(l*5)+'%'},
 {b:0,k:'crit',n:'급소 연구',ico:'💥',max:8,c0:700,d:l=>'치명타 확률 +'+(l*2)+'%'},
 {b:0,k:'spd',n:'신속의 비결',ico:'💨',max:8,c0:1500,d:l=>'공격 속도 +'+(l*3)+'%'},
 {b:0,k:'skill',n:'비전 심화',ico:'🔮',max:5,c0:3500,d:l=>'스킬 피해·치유 +'+(l*6)+'%'},
 {b:1,k:'hp',n:'체력 단련',ico:'❤️',max:10,c0:300,d:l=>'모든 영웅 체력 +'+(l*5)+'%'},
 {b:1,k:'def',n:'갑주 연마',ico:'🛡️',max:10,c0:700,d:l=>'모든 영웅 방어 +'+(l*5)+'%'},
 {b:1,k:'shield',n:'수호의 가호',ico:'🔰',max:5,c0:1500,d:l=>'전투 시작 시 최대 체력 '+(l*4)+'% 보호막'},
 {b:1,k:'rslot',n:'유물 공명',ico:'🏺',max:2,c0:4000,d:l=>'유물 장착 칸 +'+l+' (총 '+(2+l)+'칸)'},
 {b:2,k:'gold0',n:'원정 자금',ico:'🏅',max:3,c0:400,d:l=>'시작 금화 +'+l+'회 뽑기분'},
 {b:2,k:'cube0',n:'큐브 비축',ico:'🧊',max:3,c0:900,d:l=>'원정 시작 큐브 +'+l},
 {b:2,k:'luck',n:'행운의 별',ico:'🍀',max:5,c0:1800,d:l=>'영웅 '+(8.5+4*l)+'% · 전설 '+(1.5+2*l)+'%'},
 {b:2,k:'tierp',n:'각성 소환',ico:'💠',max:5,c0:3800,d:l=>'한 단계 높은 영웅 '+(l*10)+'%'}];
const treeCost=(nd,l)=>Math.round(nd.c0*Math.pow(1.75,l));
const nodeOpen=nd=>{const br=TREE_N.filter(x=>x.b===nd.b),i=br.indexOf(nd);return i===0||S.up[br[i-1].k]>=2};
const RELICS={drum:{n:'전쟁의 북',ico:'🥁',d:l=>`전투 시작 8초간 아군 공격 속도 +${20+10*l}%`},
 phoenix:{n:'불사조 깃털',ico:'🪶',d:l=>`전투마다 처음 쓰러진 아군 1명이 체력 ${20+10*l}%로 부활`},
 greed:{n:'탐욕의 주머니',ico:'💰',d:l=>`처치 금화 +${10+5*l}%`},
 crystal:{n:'큐브 결정',ico:'🔷',d:l=>`라운드 승리 시 ${20+10*l}% 확률로 큐브 +1`},
 twin:{n:'쌍둥이 캡슐',ico:'💊',d:l=>`뽑기 때 ${4+2*l}% 확률로 같은 영웅 1명 추가`},
 scale:{n:'상인의 저울',ico:'⚖️',d:l=>`영웅 판매 금화 +${20+10*l}%`},
 core:{n:'원소의 핵',ico:'🔥',d:l=>`마법사 계열 스킬 피해 +${15+7*l}%`},
 hawk:{n:'매의 깃',ico:'🦅',d:l=>`궁사 계열 치명타 피해 +${20+10*l}%`},
 bulwark:{n:'성채의 방패',ico:'🏰',d:l=>`병사 계열 받는 피해 -${6+3*l}%`},
 grail:{n:'성배',ico:'🏆',d:l=>`사제 계열 치유량 +${15+7*l}%`},
 cloak:{n:'그림자 망토',ico:'🦇',d:l=>`도적 계열 치명타 확률 +${8+3*l}%`},
 seal:{n:'혼혈의 인장',ico:'🧬',d:l=>`복합 직업 모든 능력치 +${8+4*l}%`},
 crown:{n:'고독한 왕관',ico:'👑',d:l=>`편성 영웅이 4명 이하면 모든 능력치 +${8+4*l}%`},
 banner:{n:'군단의 깃발',ico:'🚩',d:l=>`편성 영웅이 6명 이상이면 공격 +${8+4*l}%`}};
const RELIC_MAX=5,relicCost=l=>Math.round(600*Math.pow(2.6,l-1)),relicSlots=()=>2+S.up.rslot;
const relicLv=id=>S.requip.includes(id)?(S.relics[id]||0):0;
function grantRelic(){const ids=Object.keys(RELICS),un=ids.filter(i=>!S.relics[i]);let id;if(un.length){id=pick(un);S.relics[id]=1}else{const up=ids.filter(i=>S.relics[i]<RELIC_MAX);if(!up.length){S.gold+=Math.round(500*Math.pow(1.15,S.best));return null}id=pick(up);S.relics[id]++}
  if(S.requip.length<relicSlots()&&!S.requip.includes(id))S.requip.push(id);sfx('relic_get');return{id,lv:S.relics[id]}}
function relicCard(o){setTimeout(()=>{const el=$('#mroot .relicc');if(el)domFx('relic_get',el,160,1)},80);const R=RELICS[o.id];return`<div class="panel relicc" style="margin-bottom:8px"><div class="row"><span style="font-size:34px">${IC('relic_'+o.id,R.ico)}</span><div style="font-size:13px;line-height:1.5"><b>🏺 유물 ${o.lv>1?'레벨 업':'획득'}</b><br><span class="hd" style="font-size:17px">${R.n} Lv.${o.lv}</span><br><span class="dim">${R.d(o.lv)}</span></div></div></div>`}
R.lab=()=>{const tabs=`<div class="tabs"><button class="tab ${labTab==='tree'?'on':''}" data-act="ltab" data-k="tree">🌳 스킬트리</button><button class="tab ${labTab==='relic'?'on':''}" data-act="ltab" data-k="relic">🏺 유물</button></div>`;let body='';
  if(labTab==='tree'){body=`<div class="dim" style="font-size:12px;margin-bottom:8px">🪙 골드로 배우고 강화합니다. 아래 노드는 바로 위 노드가 Lv.2 이상이어야 열립니다.</div><div class="tree">${TB.map((b,bi)=>`<div class="tbr"><div class="tbh">${b.ico} ${b.n}</div>${TREE_N.filter(n=>n.b===bi).map((nd,i)=>{const l=S.up[nd.k],mx=l>=nd.max,op=nodeOpen(nd),c=treeCost(nd,l);return`${i?'<div class="tln"></div>':''}<div class="tnode ${op?'':'lock'} ${l?'got':''}"><div class="ti">${IC('tree_'+nd.k,nd.ico)}</div><b>${nd.n}</b><span class="pill">Lv.${l}/${nd.max}</span><div class="td">${nd.d(Math.max(l,1))}${!mx&&l?'<br><span class="dim">→ '+nd.d(l+1)+'</span>':''}</div>${mx?'<div class="dim" style="font-size:11px">MAX</div>':op?`<button class="btn sm" data-act="tup" data-k="${nd.k}" ${S.gold<c?'disabled':''}>🪙 ${fmt(c)}</button>`:'<div class="dim" style="font-size:10px">🔒 위 노드 Lv.2</div>'}</div>`}).join('')}</div>`).join('')}</div>`}
  else{const sl=relicSlots(),eq=S.requip;
    body=`<h3 style="margin-top:0">장착 ${eq.length}/${sl} <span class="dim" style="font-weight:400;font-size:11px">장착한 유물만 원정에서 효과가 있습니다</span></h3><div class="grid3" style="grid-template-columns:repeat(4,1fr);gap:6px">${Array.from({length:4},(_,i)=>{const id=eq[i];return i<sl?(id?`<button class="slot" data-act="runeq" data-k="${id}" style="border:2px solid var(--gold2)"><span>${IC('relic_'+id,RELICS[id].ico)}</span><b>${RELICS[id].n}</b><span class="dim" style="font-size:10px">Lv.${S.relics[id]} · 해제</span></button>`:'<div class="slot"><span>➕</span><b>빈 칸</b></div>'):'<div class="slot" style="opacity:.5"><span>🔒</span><b style="font-size:10px">스킬트리<br>유물 공명</b></div>'}).join('')}</div>
     <h3>보유 유물 ${Object.keys(S.relics).length}/${Object.keys(RELICS).length}</h3><div class="col">${Object.keys(RELICS).map(id=>{const R=RELICS[id],l=S.relics[id]||0,on=eq.includes(id);if(!l)return`<div class="item" style="cursor:default;opacity:.55"><span class="ic">❔</span><span class="tx"><b>???</b><br><span class="dim">3·6·9… 스테이지 첫 클리어 보상 또는 상점 유물 상자로 획득</span></span></div>`;const mx=l>=RELIC_MAX,c=relicCost(l);return`<div class="item" style="cursor:default;${on?'border-color:var(--gold2)':''}"><span class="ic">${IC('relic_'+id,R.ico)}</span><span class="tx"><b>${R.n}</b> <span class="pill">Lv.${l}/${RELIC_MAX}</span>${on?' <span class="pill" style="background:var(--gold2);color:#111">장착</span>':''}<br>${R.d(l)}${mx?'':'<br><span class="dim">→ '+R.d(l+1)+'</span>'}</span><div class="col" style="gap:4px;flex:none"><button class="btn sm ${on?'ghost':'blue'}" data-act="${on?'runeq':'reqp'}" data-k="${id}">${on?'해제':'장착'}</button>${mx?'':`<button class="btn sm" data-act="rup" data-k="${id}" ${S.gold<c?'disabled':''}>🪙 ${fmt(c)}</button>`}</div></div>`}).join('')}</div>`}
  V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">성장</h2>${tabs}${body}</div>${navBar('lab')}</div>`;paintAll(V)};
ACT.ltab=d=>{labTab=d.k;sfx('click');R.lab()};
ACT.tup=d=>{const nd=TREE_N.find(n=>n.k===d.k),l=S.up[d.k],c=treeCost(nd,l);if(l>=nd.max||!nodeOpen(nd)||S.gold<c){sfx('fail');return}S.gold-=c;S.up[d.k]++;save();sfx('tree_up');FXQ.push(['tree_up','[data-act=tup][data-k="'+d.k+'"]',120,.8]);setTimeout(()=>{const q=FXQ.splice(0);q.forEach(([n,sel,sz,du])=>{const el=$(sel);if(el)domFx(n,el,sz,du)})},60);toast(nd.n+' Lv.'+S.up[d.k]);R.lab()};
ACT.reqp=d=>{if(S.requip.length>=relicSlots()){toast('유물 칸이 가득 찼습니다. 먼저 해제하세요');sfx('fail');return}if(!S.requip.includes(d.k))S.requip.push(d.k);save();sfx('ok');R.lab()};
ACT.runeq=d=>{S.requip=S.requip.filter(x=>x!==d.k);save();sfx('click');R.lab()};
ACT.rup=d=>{const l=S.relics[d.k];if(!l||l>=RELIC_MAX)return;const c=relicCost(l);if(S.gold<c){sfx('fail');return}S.gold-=c;S.relics[d.k]++;save();sfx('tree_up');R.lab();setTimeout(()=>{const el=$('[data-act=rup][data-k="'+d.k+'"]');if(el)domFx('tree_up',el,120,.8)},60)};

/* ---------------- 장비 ---------------- */
let gFilter='all';
const jobTag=j=>j&&JOBS[j]?JOBS[j].ico+' '+JOBS[j].name:'';
R.gear=()=>{
  const list=S.items.filter(i=>gFilter==='all'||i.slot===gFilter).sort((a,b)=>b.r-a.r||b.lv-a.lv||b.st-a.st);
  V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">장비</h2>
   <div class="tabs">${['all','weapon','armor','acc'].map(k=>`<button class="tab ${gFilter===k?'on':''}" data-act="gf" data-k="${k}">${k==='all'?'전체':SLOT[k].ico+' '+SLOT[k].n}</button>`).join('')}</div>
   <div class="row" style="margin:2px 0 8px"><span class="dim" style="font-size:11px;flex:1">보유 ${S.items.length}/${CFG.itemMax} · 장비는 원정 중 영웅 화면에서 장착합니다</span><button class="btn ghost sm" data-act="bulk">일반·고급 일괄 판매</button></div>
   <div class="col">${list.map(it=>`<button class="item" style="--gc:${RAR[it.r].c}" data-act="item" data-i="${it.id}"><span class="ic">${itemIco(it)}</span><span class="tx"><b style="color:${RAR[it.r].c}">${it.name} +${it.lv}</b> <span class="pill">${RAR[it.r].n}</span><br>${itemTxt(it)}${it.on?`<br><span class="dim">${ownerName(it.on)} 장착 중</span>`:''}</span></button>`).join('')||'<div class="dim" style="padding:20px;text-align:center">장비가 없습니다.<br>전투에서 적을 처치하면 드롭됩니다.</div>'}</div></div>${navBar('gear')}</div>`};
ACT.gf=d=>{sfx('click');gFilter=d.k;R.gear()};
ACT.bulk=()=>{const t=S.items.filter(i=>!i.on&&i.r<=1&&i.lv===0);if(!t.length){toast('판매할 장비가 없습니다');return}const g=t.reduce((a,i)=>a+sellVal(i),0);
  confirmBox(`미장착 일반·고급 장비 ${t.length}개를 판매할까요?<br>🪙 ${fmt(g)} 획득`,()=>{S.items=S.items.filter(i=>!t.includes(i));S.gold+=g;save();sfx('coin');R.gear()},'판매')};
ACT.item=d=>{sfx('click');itemModal(+d.i)};
function itemModal(id){const it=itemById(id);if(!it){closeModal();return}const rate=ENH_RATE[it.lv]??0;
  openModal(`<div class="item" style="--gc:${RAR[it.r].c}"><span class="ic">${itemIco(it)}</span><span class="tx"><b style="color:${RAR[it.r].c};font-size:16px">${it.name} +${it.lv}</b><br>${RAR[it.r].n} · ${SLOT[it.slot].n}<br>${itemTxt(it)}</span></div>
   ${it.on?`<div class="dim" style="margin:6px 0;font-size:12px">${ownerName(it.on)} 장착 중</div>`:''}
   <div class="panel" style="margin-top:8px;font-size:13px">${it.lv>=15?'최대 강화입니다.':`강화 +${it.lv+1}: 성공률 <b>${rate}%</b> · 🪙 ${fmt(enhCost(it))}<br><span class="dim" style="font-size:11px">실패해도 장비는 파괴되거나 하락하지 않습니다.</span>`}</div>
   <div class="grid2" style="margin-top:8px"><button class="btn" data-act="enh" data-i="${it.id}" ${it.lv>=15?'disabled':''}>강화</button><div class="dim" style="font-size:11px;align-self:center;text-align:center">장착은 원정 중<br>영웅 화면에서</div></div>
   <div class="grid2" style="margin-top:8px"><button class="btn ghost" data-act="selli" data-i="${it.id}" ${it.on?'disabled':''}>판매 🪙${fmt(sellVal(it))}</button><button class="btn ghost" data-act="close">닫기</button></div>`)}
ACT.enh=d=>{const it=itemById(+d.i),c=enhCost(it);if(it.lv>=15)return;if(S.gold<c){toast('골드가 부족합니다');sfx('fail');return}S.gold-=c;
  const ok=Math.random()*100<ENH_RATE[it.lv];if(ok){it.lv++;sfx('ok');toast('강화 성공! +'+it.lv)}else{sfx('fail');toast('강화 실패… (골드만 소모)')}save();itemModal(it.id);domFx(ok?'enhance_success':'enhance_fail',document.querySelector('#mroot .ic')||document.querySelector('#mroot .sheet'),ok?130:120,.7);refreshTop();if(cur==='gear')R.gear();if(cur==='jobs')R.jobs()};
function refreshTop(){const t=$('.top');if(t)t.outerHTML=curBar()}
ACT.selli=d=>{const it=itemById(+d.i);if(it.on)return;S.gold+=sellVal(it);S.items=S.items.filter(i=>i!==it);save();sfx('coin');closeModal();R.gear()};

/* ---------------- 상점 ---------------- */
const today=()=>new Date().toISOString().slice(0,10);
function dailyReset(){if(S.daily.d!==today())S.daily={d:today(),free:0,ad:0}}
R.shop=()=>{dailyReset();const gp=n=>Math.round(n*50*Math.pow(1.15,S.best));
  const rows=[[IC('shop_daily','🎁'),'일일 보급',`하루 1회 · 🪙 ${fmt(gp(8))} · 오늘 ${S.daily.free?'받음':'받을 수 있음'}`,'free',0,S.daily.free?'받음':'무료',S.daily.free],
   [IC('shop_box','📦'),'장비 상자 (1개)','고급 이상 보장','box',gp(14),'🪙 '+fmt(gp(14)),S.gold<gp(14)],
   [IC('shop_box','🧰'),'장비 상자 (5개)','고급 이상 보장 · 영웅 이상 1개 보장','box5',gp(60),'🪙 '+fmt(gp(60)),S.gold<gp(60)],
   [IC('shop_relic_box','🏺'),'유물 상자','무작위 유물 획득 · 보유 중이면 레벨 업','relic',gp(45),'🪙 '+fmt(gp(45)),S.gold<gp(45)]];
  V.innerHTML=`<div class="screen">${curBar()}<div class="body">${ASSET.npc_merchant?`<img src="${ASSET.npc_merchant.url}" alt="" style="float:right;height:120px;margin:0 0 6px 8px">`:''}<h2 class="hd">떠돌이 상인</h2><div class="panel dim" style="font-size:12px;line-height:1.6;margin-bottom:10px">원정에서 모은 🪙 골드로 장비와 유물을 삽니다. 원정 중 <b style="color:var(--ink)">상인의 길</b>을 고르면 그 원정의 금화로 공·카드·큐브를 살 수 있습니다.</div><div class="col">${rows.map(r=>`<div class="item" style="cursor:default"><span class="ic">${r[0]}</span><span class="tx"><b>${r[1]}</b><br><span class="dim">${r[2]}</span></span><button class="btn sm ${r[6]?'off':''}" data-act="buy" data-k="${r[3]}" data-v="${r[4]}">${r[5]}</button></div>`).join('')}</div></div>${navBar('shop')}</div>`};
ACT.buy=d=>{dailyReset();const k=d.k,v=+d.v;
  const pay=n=>{if(S.gold<n){toast('골드가 부족합니다');sfx('fail');return false}S.gold-=n;return true};
  if(k==='free'){if(S.daily.free)return;S.daily.free=1;S.gold+=Math.round(8*50*Math.pow(1.15,S.best));sfx('coin')}
  else if(k==='relic'){if(!pay(v))return;const o=grantRelic();save();sfx('open');openModal((o?relicCard(o):'<p style="text-align:center">모든 유물이 최대 레벨입니다. 골드를 돌려받았습니다.</p>')+'<button class="btn" style="width:100%" data-act="shopok">확인</button>');return}
  else if(k==='box'||k==='box5'){if(!pay(v))return;const n=k==='box'?1:5,g=[];for(let i=0;i<n;i++)g.push(genItem(Math.max(1,S.best+1),i===0&&k==='box5'?3:1));g.forEach(addItem);sfx('open');save();openModal(`<h2 class="hd" style="text-align:center">장비 획득</h2><div class="col">${g.map(it=>`<div class="item" style="--gc:${RAR[it.r].c}"><span class="ic">${itemIco(it)}</span><span class="tx"><b style="color:${RAR[it.r].c}">${it.name}</b> <span class="pill">${RAR[it.r].n}</span><br>${itemTxt(it)}</span></div>`).join('')}</div><button class="btn" style="width:100%;margin-top:10px" data-act="shopok">확인</button>`);return}
  save();R.shop()};
ACT.shopok=()=>{closeModal();R.shop()};

const SHEETS={sheet_balls:{rows:[5],k:['ball_N','ball_R','ball_SR','ball_SSR','gacha_machine_knob']},
 sheet_card_frames:{rows:[4],k:['card_frame_common','card_frame_rare','card_frame_epic','card_back']},
 sheet_card_icons_1:{rows:[3,3,3],k:['gold_ball','purge','job_fav','chaos','luck_up','awaken','scope','twin','gamble'].map(x=>'card_'+x)},
 sheet_card_icons_2:{rows:[3,3,3],k:['discount','freeze','iron','eagle','overload','grace','poison','warcry','loot'].map(x=>'card_'+x)},
 sheet_card_icons_3:{rows:[4,3],k:['alchemy','hybrid_bless','elite','mine','versatile','army','cursed'].map(x=>'card_'+x)},
 sheet_route_plates:{rows:[2],k:['route_plate_A','route_plate_B']},
 sheet_route_icons:{rows:[5,5],k:['flat','short','supply','lucky','bossA','elite','horde','canyon','curse','bossB'].map(x=>'route_'+x)},
 sheet_slots:{rows:[3],k:['slot_empty','slot_locked','slot_bag']},
 sheet_cube_shop:{rows:[3,3],k:['icon_cube','shop_slot','shop_bag','shop_ball_epic','shop_ball_legend','shop_clean']},
 sheet_synergy:{rows:[3,3],k:['syn_soldier','syn_archer','syn_mage','syn_priest','syn_rogue','syn_harmony']},
 sheet_tree:{rows:[4,4,4],k:['atk','crit','spd','skill','hp','def','shield','rslot','gold0','cube0','luck','tierp'].map(x=>'tree_'+x)},
 sheet_relics_1:{rows:[4,4],k:['drum','phoenix','greed','crystal','twin','scale','core','hawk'].map(x=>'relic_'+x)},
 sheet_relics_2:{rows:[3,3],k:['bulwark','grail','cloak','seal','crown','banner'].map(x=>'relic_'+x)},
 sheet_stage_tiles:{rows:[3],k:['stage_current','stage_clear','stage_locked']},
 sheet_roles:{rows:[4,4,3],k:['heal','guard','snipe','bomb','summon','dive','rage','frost','poison','thief','split'].map(x=>'role_'+x)},
 sheet_ui_icons:{rows:[3,3,3],k:['route_merchant','stat_dmg','stat_heal','stat_taken','tut_pointer','key_cap','shop_daily','shop_box','shop_relic_box']}};
function iconKeys(){const k=[];Object.values(SHEETS).forEach(s=>k.push(...s.k));k.push('gacha_machine_empty','icon_coin','icon_gold','npc_merchant','tooltip_frame',...JOB_KEYS.map(j=>'icon_job_'+j),...Object.keys(ROUTES).map(x=>'route_'+x));return k}
async function sliceSheet(file,spec){const bmp=await createImageBitmap(file),W=bmp.width,H=bmp.height,nr=spec.rows.length,mc=Math.max(...spec.rows),out=[];let idx=0;
  for(let ri=0;ri<nr;ri++){const n=spec.rows[ri],cw=W/mc,ch=H/nr,off=(mc-n)*cw/2;for(let ci=0;ci<n;ci++){const cv=document.createElement('canvas');cv.width=Math.round(cw);cv.height=Math.round(ch);cv.getContext('2d').drawImage(bmp,off+ci*cw,ri*ch,cw,ch,0,0,cv.width,cv.height);const blob=await new Promise(r=>cv.toBlob(r,'image/png'));out.push([spec.k[idx++],blob])}}return out}
const SND_KEYS=()=>[...Object.keys(SFXD),...Object.keys(SFX_FB),'bgm_menu','bgm_battle'];
/* ---------------- 설정 ---------------- */
R.settings=()=>{
  const sl=(k,l)=>`<div class="tog"><span>${l}</span><input type="range" min="0" max="1" step=".05" value="${S.set[k]}" data-set="${k}" style="width:50%"></div>`;
  const tg=(k,l)=>`<div class="tog"><span>${l}</span><button class="btn sm ${S.set[k]?'blue':'ghost'}" data-act="tg" data-k="${k}">${S.set[k]?'켜짐':'꺼짐'}</button></div>`;
  V.innerHTML=`<div class="screen"><div class="top"><button class="btn ghost sm" data-act="back">◀ 뒤로</button><span class="sp"></span><b>설정</b><span class="sp"></span></div><div class="body">
   <div class="panel"><h3 style="margin-top:0">소리</h3>${sl('bgm','배경음악')}${sl('sfx','효과음')}</div>
   <div class="panel" style="margin-top:10px"><h3 style="margin-top:0">화면</h3><div class="tog"><span>전체화면 <span class="keys"><kbd>F11</kbd></span></span><button class="btn sm ghost" data-act="fs">${document.fullscreenElement?'켜짐':'꺼짐'}</button></div><div class="tog"><span>해상도 (창 크기)</span><button class="btn sm ghost" data-act="res">${RES[S.set.res||0].join(' × ')}</button></div><div class="tog"><span>UI 크기</span><button class="btn sm ghost" data-act="uiscale">${Math.round((S.set.ui||1)*100)}%</button></div><div class="tog"><span>언어 / Language</span><button class="btn sm ghost" data-act="lang">${S.set.lang==='en'?'English':'한국어'}</button></div><div class="dim" style="font-size:11px;line-height:1.5;margin-top:4px">해상도는 데스크톱(스팀) 버전에서 창 크기로 적용됩니다. 스팀덱·작은 화면에서는 UI 크기를 키우세요.</div></div>
    <div class="panel" style="margin-top:10px"><h3 style="margin-top:0">전투</h3>${tg('dmg','데미지 숫자 표시')}${tg('shake','화면 흔들림')}
    <div class="tog"><span>기본 전투 속도</span><button class="btn sm ghost" data-act="spd">x${S.set.speed}</button></div>
    <div class="tog"><span>난이도</span><button class="btn sm ghost" data-act="diff">${['쉬움','보통','어려움'][S.set.diff]}</button></div>
    <div class="tog"><span>화면 테마</span><button class="btn sm ghost" data-act="theme">${{auto:'시스템',light:'밝게',dark:'어둡게'}[S.set.theme]}</button></div></div>
   <div class="panel" style="margin-top:10px"><h3 style="margin-top:0">에셋 불러오기</h3><div class="dim" style="font-size:12px;line-height:1.6;margin-bottom:8px">흰 배경 이미지를 그대로 선택해도 배경을 자동으로 지우고 캐릭터만 잘라 적용합니다.<br>전직 캐릭터: soldier_2A.png · soldier_2B.png · soldier_4A.png · soldier_7B.png · soldier_10A.png (직업_단계계통)<br>복합 직업: soldier_archer_2.png (2~5단계) · soldier_archer_6.png (6~10단계)<br>직업: soldier · archer · mage · priest · rogue<br>배경: bg_title.png · bg_main.png · bg_battle.png</div>
    <input type="file" id="fa" multiple accept="image/*,audio/*" style="display:none"><div class="grid2"><button class="btn blue sm" data-act="fa">파일 선택</button><button class="btn ghost sm" data-act="fclear">불러온 에셋 삭제</button></div><div class="dim" id="fainfo" style="font-size:11px;margin-top:6px">불러온 에셋 ${Object.keys(ASSET).length}개</div></div>
   <div class="panel" style="margin-top:10px"><h3 style="margin-top:0">도움말</h3><button class="btn ghost sm" style="width:100%" data-act="tutreset">튜토리얼 다시 보기</button></div>
    <div class="panel" style="margin-top:10px"><h3 style="margin-top:0">데이터</h3><div class="grid2"><button class="btn ghost sm" data-act="export">저장 데이터 보기/복사</button><button class="btn ghost sm" data-act="import">데이터 불러오기</button></div><button class="btn red sm" style="width:100%;margin-top:8px" data-act="reset">모든 데이터 초기화</button></div>
   <div class="panel dim" style="margin-top:10px;font-size:12px;line-height:1.6">캡슐 크로니클 v1.0 프로토타입<br>병사 · 궁사 · 마법사 · 사제 · 도적 / 직업별 10단계 진화 / 10라운드 × 30스테이지</div></div></div>`;
  $('#fa').onchange=async e=>{let ok=0,bad=0;const IK={};iconKeys().forEach(x=>IK[x.toLowerCase()]=x);const SK={};SND_KEYS().forEach(x=>SK[x.toLowerCase()]=x);for(const f of e.target.files){let k=f.name.toLowerCase().replace(/\.[a-z0-9]+$/,'');
     if(/^audio\//.test(f.type)||/\.(wav|mp3|ogg|m4a)$/i.test(f.name)){const sk=SK[k];if(sk){setSnd(sk,f);await DB.put('snd_'+sk,f);ok++}else bad++;continue}
     if(SHEETS[k]){for(const[kk,blob]of await sliceSheet(f,SHEETS[k])){const cb=await cleanImage(blob);if(await setAsset(kk,cb)){await DB.put(kk,cb);ok++}}continue}
     if(IK[k]){const cb=await cleanImage(f);if(await setAsset(IK[k],cb)){await DB.put(IK[k],cb);ok++}else bad++;continue}
    k=k.replace(/_(\d+)([ab])$/,(m,n,l)=>'_'+n+l.toUpperCase());
    const isChar=/^(soldier|archer|mage|priest|rogue)(_(soldier|archer|mage|priest|rogue))?(_\d+[AB]?)?$/.test(k);
    if(isChar||/^bg_(title|main|battle(_theme\d+)?)$/.test(k)){const blob=isChar?await cleanImage(f):f;if(await setAsset(k,blob)){await DB.put(k,blob);ok++}else bad++}else bad++}
    $('#fainfo').textContent=`불러옴 ${ok}개 · 규칙에 맞지 않음 ${bad}개 · 총 ${Object.keys(ASSET).length}개`;toast(ok?'에셋을 적용했습니다':'파일명 규칙을 확인해 주세요')}};
ACT.back=()=>{sfx('back');go(prevScr||'main')};
ACT.tg=d=>{S.set[d.k]=!S.set[d.k];save();R.settings()};
ACT.spd=()=>{S.set.speed=S.set.speed%3+1;save();R.settings()};
ACT.diff=()=>{S.set.diff=(S.set.diff+1)%3;save();R.settings()};
ACT.theme=()=>{const o=['auto','light','dark'];S.set.theme=o[(o.indexOf(S.set.theme)+1)%3];applyTheme();save();R.settings()};
function applyTheme(){const r=document.documentElement;if(S.set.theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',S.set.theme)}
ACT.fa=()=>$('#fa').click();
ACT.fclear=()=>confirmBox('불러온 이미지를 모두 삭제하고 기본 그래픽으로 되돌릴까요?',async()=>{await DB.clear();for(const k of Object.keys(ASSET))delete ASSET[k];toast('삭제했습니다');R.settings()},'삭제');
ACT.export=()=>{openModal(`<h2 class="hd">저장 데이터</h2><textarea id="ta" readonly>${JSON.stringify(S)}</textarea><div class="grid2" style="margin-top:8px"><button class="btn sm" data-act="copyex">복사</button><button class="btn ghost sm" data-act="close">닫기</button></div>`)};
ACT.copyex=()=>{const t=$('#ta');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('복사했습니다'),()=>{document.execCommand('copy');toast('복사했습니다')})}catch(e){try{document.execCommand('copy');toast('복사했습니다')}catch(_){toast('텍스트를 직접 선택해 복사하세요')}}};
ACT.import=()=>{openModal(`<h2 class="hd">데이터 불러오기</h2><textarea id="ta" placeholder="저장 데이터를 붙여넣으세요"></textarea><div class="grid2" style="margin-top:8px"><button class="btn sm" data-act="doimp">불러오기</button><button class="btn ghost sm" data-act="close">닫기</button></div>`)};
ACT.doimp=()=>{try{const o=JSON.parse($('#ta').value);if(!o||!o.gear)throw 0;S=Object.assign(defaults(),o);S.set=Object.assign(defSet(),S.set);save();applyTheme();toast('불러왔습니다');go('title')}catch(e){toast('올바르지 않은 데이터입니다')}};
ACT.reset=()=>confirmBox('모든 진행 데이터가 삭제됩니다.<br>되돌릴 수 없습니다.',()=>{try{localStorage.removeItem(KEY)}catch(e){}S=defaults();applyTheme();go('title')},'초기화');
