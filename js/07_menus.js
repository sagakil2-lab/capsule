/* ---------------- 직업 도감 ---------------- */
let jSel='soldier';
R.jobs=()=>{
  const tabs=`<div class="tabs">${['dex',...JOB_KEYS,'hyb'].map(k=>`<button class="tab ${jSel===k?'on':''}" data-act="jf" data-k="${k}">${k==='dex'?'📚 수집':k==='hyb'?'🔗 복합':IC('icon_job_'+k,JOBS[k].ico)+' '+JOBS[k].name}</button>`).join('')}</div>`;
  const total=CLIST.length,have=CLIST.filter(c=>isOwned(c.id)).length;
  const hint=id=>{const st=Object.keys(STORY_REWARD).find(k=>STORY_REWARD[k]===id);return '합성·전직으로 발견'};
  const card=c=>{const own=isOwned(c.id);return`<div class="hc ${own?'':'lock'}" style="--gc:${GR[c.grade].c}"><span class="tr">${GR[c.grade].n}</span>${hcv(c.job,c.tier,c.path,64,c.job2||'')}<b>${own?c.name:'???'}</b><span class="dim" style="font-size:10px;line-height:1.2">${own?(c.job2?'복합':c.stage===1?'기본':TREE[c.job][c.path].n+'계'):hint(c.id)}</span></div>`};
  if(jSel==='dex'){
    V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">캐릭터 도감</h2>${tabs}
     <div class="panel" style="margin-bottom:8px"><b>수집 ${have}/${total}</b><div class="bar" style="margin-top:6px"><i style="width:${have/total*100}%"></i></div><div class="dim" style="font-size:12px;line-height:1.6;margin-top:6px">모든 캐릭터는 원정 중 <b>합성·전직</b>으로 만들 수 있습니다. 처음 만든 캐릭터가 도감에 등록됩니다.</div></div>
     <div class="grid3" style="grid-template-columns:repeat(6,1fr);gap:6px">${CLIST.map(card).join('')}</div></div>${navBar('jobs')}</div>`;paintAll(V);return}
  if(jSel==='hyb'){
    const pairs=Object.keys(HYB);
    V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">캐릭터 도감</h2>${tabs}
     <div class="panel dim" style="font-size:12px;line-height:1.6;margin-bottom:8px">서로 다른 직업의 3성 영웅 2명(같은 단계)을 합성하면 두 직업의 중간 직업이 됩니다. 해금한 복합 캐릭터로만 합성할 수 있습니다.</div>
     <div class="col">${pairs.map(k=>{const[a,b]=k.split('+'),o1=isOwned(a+'_'+b+'_2'),o2=isOwned(a+'_'+b+'_6');return`<div class="item" style="cursor:default"><span style="width:62px;flex:none">${hcv(a,2,'',56,b)}</span><span class="tx"><b>${HYB[k].ico} ${o1?HYB[k].n[0]:'???'} → ${o2?HYB[k].n[1]:'???'}</b><br><span class="dim">${JOBS[a].name} + ${JOBS[b].name}</span><br>${JOBS[a].sk.n} · ${JOBS[b].sk.n}</span></div>`}).join('')}</div></div>${navBar('jobs')}</div>`;paintAll(V);return}
  const j=JOBS[jSel],T=TREE[jSel];
  const base=stats({job:jSel,tier:1,star:1,path:'',grade:0});
  const nodes=p=>[2,3,4,5,6,7,8,9,10].map(r=>{const id=jSel+'_'+stageOfTier(r)+p,st=[2,4,7,10].includes(r),lock=st&&!isOwned(id);return`<span class="node ${st?'on':''}">${r} ${lock?'🔒 ???':className(jSel,p,r)}</span>`}).join('');
  V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">캐릭터 도감</h2>${tabs}
   <div class="grid3" style="grid-template-columns:repeat(6,1fr);gap:6px">${[[1,''],[2,'A'],[4,'B'],[10,'A']].map(([t,p])=>`<div class="hc" style="--gc:#ffd36b"><span class="tl">${t}단계</span>${hcv(jSel,t,p,64)}</div>`).join('')}</div>
   <div class="panel" style="margin-top:10px">${SPRD.por[jSel]?`<img src="${SPRD.por[jSel]}" alt="" style="float:right;width:84px;height:84px;object-fit:contain;margin:0 0 6px 8px">`:''}<b>${j.ico} ${j.name}</b> <span class="dim">· ${j.role}</span><div style="font-size:13px;margin:6px 0"><b>${j.sk.n}</b> — ${j.sk.d}</div>
    <div class="stat"><div><span>체력</span><b>${fmt(base.hp)}</b></div><div><span>공격</span><b>${fmt(base.atk)}</b></div><div><span>방어</span><b>${fmt(base.def)}</b></div></div><div class="dim" style="font-size:11px;margin-top:4px">1단계 1성 일반 등급 기준 · 전용 무기: ${WICO[jSel]} ${WNAME[jSel].join(', ')}</div></div>
   <h3>전직 트리 <span class="dim" style="font-weight:400;font-size:11px" data-tip="${qa('강조된 단계에서 외형이 바뀝니다<br>🔒 표시는 아직 얻지 못한 캐릭터입니다')}">ⓘ</span></h3><div style="line-height:2"><div><span class="node">1 ${T.r1}</span></div><div><b style="font-size:11px">${T.A.n}계 (${PROF[jSel]?PROF[jSel].A.pro:''})</b> ${nodes('A')}${pskHtml(jSel,'A',10,true)}</div><div><b style="font-size:11px">${T.B.n}계 (${PROF[jSel]?PROF[jSel].B.pro:''})</b> ${nodes('B')}${pskHtml(jSel,'B',10,true)}</div></div></div>${navBar('jobs')}</div>`;paintAll(V)};
ACT.jf=d=>{sfx('click');jSel=d.k;R.jobs()};

/* ---------------- 연구소 ---------------- */
let labTab='tree';
const TB=[{n:'전투',ico:'⚔️'},{n:'수호',ico:'🛡️'},{n:'운영',ico:'💰'},{n:'직업 특화',ico:'🎖️'},{n:'소환술',ico:'🎰'},{n:'원정술',ico:'🗺️'},{n:'별의 각인',ico:'🌟'}];
const TREE_N=[
 {b:0,k:'atk',n:'공격 훈련',ico:'⚔️',max:10,c0:300,d:l=>'모든 영웅 공격 +'+(l*5)+'%'},
 {b:0,k:'crit',n:'급소 연구',ico:'💥',max:8,c0:700,d:l=>'치명타 확률 +'+(l*2)+'%'},
 {b:0,k:'spd',n:'신속의 비결',ico:'💨',max:8,c0:1500,d:l=>'공격 속도 +'+(l*3)+'%'},
 {b:0,k:'critd',n:'치명 일격',ico:'🩸',max:8,c0:2600,d:l=>'치명타 피해 +'+(l*10)+'%'},
 {b:0,k:'skill',n:'비전 심화',ico:'🔮',max:5,c0:3500,d:l=>'스킬 피해·치유 +'+(l*6)+'%'},
 {b:0,k:'pierce',n:'갑옷 꿰뚫기',ico:'🗡️',max:5,c0:6000,d:l=>'적 방어 무시 '+(l*6)+'%'},
 {b:0,k:'opening',n:'선제 기습',ico:'⚡',max:5,c0:9000,d:l=>'전투 시작 6초간 주는 피해 +'+(l*8)+'%'},
 {b:1,k:'hp',n:'체력 단련',ico:'❤️',max:10,c0:300,d:l=>'모든 영웅 체력 +'+(l*5)+'%'},
 {b:1,k:'def',n:'갑주 연마',ico:'🛡️',max:10,c0:700,d:l=>'모든 영웅 방어 +'+(l*5)+'%'},
 {b:1,k:'shield',n:'수호의 가호',ico:'🔰',max:5,c0:1500,d:l=>'전투 시작 시 최대 체력 '+(l*4)+'% 보호막'},
 {b:1,k:'regen',n:'생명의 숨결',ico:'🌿',max:5,c0:2600,d:l=>'초당 최대 체력 '+(l*0.3).toFixed(1)+'% 회복'},
 {b:1,k:'rslot',n:'유물 공명',ico:'🏺',max:4,c0:4000,d:l=>'유물 장착 칸 +'+l+' (총 '+(2+l)+'칸)'},
 {b:1,k:'dodge',n:'몸놀림',ico:'🌀',max:8,c0:6000,d:l=>'회피 +'+(l*1.5).toFixed(1)+'%'},
 {b:1,k:'life',n:'불굴의 맹세',ico:'❤️',max:2,c0:15000,g:4,d:l=>'원정 목숨 +'+l+' (총 '+(3+l)+'개)'},
 {b:1,k:'guard',n:'불굴의 진형',ico:'🏯',max:8,c0:9000,d:l=>'받는 피해 -'+(l*2)+'%'},
 {b:2,k:'gold0',n:'원정 자금',ico:'🏅',max:3,c0:400,d:l=>'시작 금화 +'+l+'회 뽑기분'},
 {b:2,k:'cube0',n:'큐브 비축',ico:'🧊',max:3,c0:900,d:l=>'원정 시작 큐브 +'+l},
 {b:2,k:'killg',n:'전리품 감정',ico:'💰',max:8,c0:1600,d:l=>'처치 금화 +'+(l*6)+'%'},
 {b:2,k:'luck',n:'행운의 별',ico:'🍀',max:5,c0:1800,d:l=>'영웅 '+(8.5+4*l)+'% · 전설 '+(1.5+2*l)+'%'},
 {b:2,k:'discount',n:'흥정술',ico:'🏷️',max:8,c0:3000,d:l=>'뽑기 비용 -'+(l*2)+'%'},
 {b:2,k:'tierp',n:'각성 소환',ico:'💠',max:5,c0:3800,d:l=>'뽑기에서 전직 영웅 등장 확률 '+(2+3*l)+'%'},
 {b:3,k:'sol',n:'병사 교본',ico:'🛡️',max:6,c0:1200,d:l=>'병사 계열 체력·방어 +'+(l*6)+'%'},
 {b:3,k:'arc',n:'궁사 교본',ico:'🏹',max:6,c0:1800,d:l=>'궁사 계열 공격 +'+(l*6)+'%'},
 {b:3,k:'mag',n:'마법사 교본',ico:'🔮',max:6,c0:2600,d:l=>'마법사 계열 스킬 피해 +'+(l*8)+'%'},
 {b:3,k:'pri',n:'사제 교본',ico:'✨',max:6,c0:3600,d:l=>'사제 계열 치유량 +'+(l*8)+'%'},
 {b:3,k:'rog',n:'도적 교본',ico:'🗡️',max:6,c0:5000,d:l=>'도적 계열 치명 피해 +'+(l*8)+'%'},
 {b:3,k:'hyb',n:'혼합 비전',ico:'🧬',max:6,c0:7000,d:l=>'복합 직업 모든 능력치 +'+(l*5)+'%'},
 {b:4,k:'bag0',n:'넓은 가방',ico:'🎒',max:4,c0:1000,d:l=>'원정 시작 가방 칸 +'+l},
 {b:4,k:'mercy',n:'빈 캡슐 회수',ico:'🧹',max:5,c0:2000,d:l=>'꽝 확률 -'+l+'%p (그만큼 영웅으로)'},
 {b:4,k:'ballR',n:'희귀 공 주입',ico:'🔵',max:5,c0:3200,d:l=>'원정 시작 시 희귀 공 +'+l+'개'},
 {b:4,k:'slot0',n:'선봉 확장',ico:'⚔️',max:2,c0:8000,d:l=>'원정 시작 편성 칸 +'+l},
 {b:4,k:'ballE',n:'영웅 공 주입',ico:'💜',max:3,c0:12000,d:l=>'원정 시작 시 영웅 공 +'+l+'개'},
 {b:5,k:'winG',n:'승전 수당',ico:'🎖️',max:8,c0:1400,d:l=>'라운드 승리 금화 +'+(l*8)+'%'},
 {b:5,k:'cubeW',n:'큐브 채굴',ico:'⛏️',max:5,c0:2400,d:l=>'라운드 승리 시 '+(l*6)+'% 확률로 큐브 +1'},
 {b:5,k:'elite',n:'정찰대',ico:'🔭',max:5,c0:4000,d:l=>'위험한 길의 적 강화 -'+(l*10)+'%'},
 {b:5,k:'bossd',n:'토벌 전술',ico:'🎯',max:5,c0:6000,d:l=>'보스에게 주는 피해 +'+(l*6)+'%'},
 {b:6,k:'star',n:'별의 각인',ico:'🌟',max:999,c0:30000,g:1.3,d:l=>'모든 영웅 체력·공격·방어 ×'+Math.pow(1.03,l).toFixed(2)+' (30스테이지 클리어 후 · 무한 강화)'},
 {b:5,k:'clearG',n:'개선 행진',ico:'🏆',max:8,c0:8000,d:l=>'스테이지 클리어 골드 +'+(l*8)+'%'}];
const treeCost=(nd,l)=>Math.round(nd.c0*Math.pow(nd.g||CFG.treeG,l));
/* 격자형 스킬 트리: [열,행,부모들,모양(c원·s사각·o팔각)] — 11열×9행 */
const TPOS={atk:[1,0,[],'c'],hp:[3,0,[],'c'],gold0:[5,0,[],'c'],bag0:[7,0,[],'c'],winG:[9,0,[],'c'],
 crit:[0,1,['atk'],'c'],spd:[2,1,['atk'],'c'],def:[3,1,['hp'],'c'],cube0:[5,1,['gold0'],'c'],killg:[6,1,['gold0'],'c'],mercy:[7,1,['bag0'],'c'],cubeW:[9,1,['winG'],'c'],
 critd:[0,2,['crit'],'c'],skill:[2,2,['spd'],'c'],shield:[4,2,['def'],'s'],luck:[6,2,['cube0','killg'],'c'],ballR:[8,2,['mercy'],'c'],elite:[10,2,['cubeW'],'c'],
 pierce:[1,3,['critd','skill'],'c'],regen:[3,3,['shield'],'c'],discount:[5,3,['luck'],'c'],tierp:[7,3,['luck','ballR'],'s'],bossd:[9,3,['elite'],'s'],
 opening:[0,4,['pierce'],'s'],dodge:[2,4,['regen','pierce'],'c'],rslot:[4,4,['regen','discount'],'s'],slot0:[8,4,['tierp'],'s'],clearG:[10,4,['bossd'],'c'],
 life:[1,5,['dodge'],'s'],guard:[3,5,['dodge','rslot'],'c'],ballE:[7,5,['slot0','tierp'],'s'],
 sol:[1,6,['life'],'c'],arc:[3,6,['guard'],'c'],mag:[5,6,['rslot','ballE'],'c'],pri:[7,6,['ballE'],'c'],rog:[9,6,['clearG'],'c'],
 hyb:[5,7,['arc','mag','pri'],'s'],star:[5,8,['hyb'],'o']};
const TCOLS=11,TROWS=9;
const parReady=k=>{const p=TREE_N.find(x=>x.k===k);return S.up[k]>=Math.min(2,p.max)};
const nodeOpen=nd=>{const t=TPOS[nd.k];if(nd.k==='star'&&S.best<CFG.stages)return false;if(!t||!t[2].length)return true;return t[2].some(parReady)};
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
 banner:{n:'군단의 깃발',ico:'🚩',d:l=>`편성 영웅이 6명 이상이면 공격 +${8+4*l}%`},
 thorn:{n:'가시 갑옷',ico:'🌵',d:l=>`근접 공격을 받으면 피해의 ${10+5*l}%를 되돌려 줌`},
 fang:{n:'흡혈 송곳니',ico:'🦷',d:l=>`모든 아군 흡혈 +${3+1.5*l}%`},
 hourglass:{n:'모래시계',ico:'⏳',d:l=>`스킬 쿨타임 -${6+3*l}%`},
 lens:{n:'정밀 렌즈',ico:'🔍',d:l=>`치명타 확률 +${5+2*l}%`},
 heart:{n:'거인의 심장',ico:'💗',d:l=>`모든 아군 체력 +${10+5*l}%`},
 whet:{n:'숫돌',ico:'🪨',d:l=>`모든 아군 공격 +${8+4*l}%`},
 boots:{n:'바람 장화',ico:'👢',d:l=>`공격 속도 +${6+3*l}%`},
 aegis:{n:'별빛 방패',ico:'🛡️',d:l=>`전투 시작 시 최대 체력 ${8+4*l}% 보호막`},
 mirror:{n:'거울 부적',ico:'🪞',d:l=>`회피 +${4+2*l}%`},
 axe:{n:'처형인의 도끼',ico:'🪓',d:l=>`체력 30% 이하 적에게 주는 피해 +${20+10*l}%`},
 giant:{n:'거인 사냥꾼',ico:'🏹',d:l=>`보스에게 주는 피해 +${12+6*l}%`},
 swarm:{n:'무리 사냥꾼',ico:'🐺',d:l=>`일반 적에게 주는 피해 +${8+4*l}%`},
 aid:{n:'구급 상자',ico:'🩹',d:l=>`아군 체력이 처음 50% 아래로 떨어지면 ${20+8*l}% 회복`},
 stand:{n:'최후의 저항',ico:'🔥',d:l=>`마지막 남은 아군 공격·공속 +${30+15*l}%`},
 blood:{n:'피의 갈망',ico:'🍷',d:l=>`적을 처치한 아군 공격 +${3+1.5*l}% (전투 중 10회까지 누적)`},
 frostorb:{n:'서리 구슬',ico:'❄️',d:l=>`아군 공격 시 ${6+3*l}% 확률로 적 둔화`},
 venom:{n:'독 주머니',ico:'🧪',d:l=>`아군 공격 시 ${8+4*l}% 확률로 적 중독`},
 thunder:{n:'뇌신의 북',ico:'⛈️',d:l=>`8초마다 무작위 적 3명에게 번개 (공격력 ${60+30*l}%)`},
 halo:{n:'천사의 후광',ico:'😇',d:l=>`받는 피해 -${4+2*l}%`},
 resolve:{n:'불굴의 의지',ico:'💢',d:l=>`체력 25% 이하 아군 받는 피해 -${15+5*l}%`},
 piggy:{n:'돼지 저금통',ico:'🐷',d:l=>`라운드 승리 시 남은 원정 금화의 ${3+1.5*l}% 이자`},
 seven:{n:'행운의 7',ico:'🎰',d:l=>`뽑기 때 ${5+2.5*l}% 확률로 비용 반환`},
 magnet:{n:'금화 자석',ico:'🧲',d:l=>`스테이지 클리어 골드 +${10+5*l}%`},
 compass:{n:'탐험가 나침반',ico:'🧭',d:l=>`갈림길에서 한쪽 길의 정체가 보임 · 위험한 길 적 강화 -${5*l}%`},
 forge:{n:'휴대용 대장간',ico:'⚒️',d:l=>`장비 효과 +${10+5*l}%`},
 cubebag:{n:'큐브 주머니',ico:'👝',d:l=>`원정 시작 큐브 +${l}`},
 dust:{n:'별가루 병',ico:'✨',d:l=>`원정 시작 시 희귀 공 ${1+l}개 추가`},
 mentor:{n:'스승의 일지',ico:'📜',d:l=>`뽑은 영웅이 ${4+2*l}% 확률로 2성으로 등장`},
 loom:{n:'운명의 실타래',ico:'🧶',d:l=>`선호 직업 공 확률 +${30+15*l}% · 기피 직업 공 확률 -${Math.round((1-Math.max(.1,.7-.1*l))*100)}% (카드 아래에서 직업 선택)`}};
const RELIC_MAX=5,relicCost=l=>Math.round(900*Math.pow(3,l-1)),relicSlots=()=>2+S.up.rslot;
const relicLv=id=>S.requip.includes(id)?(S.relics[id]||0):0;
function grantRelic(){const ids=Object.keys(RELICS),un=ids.filter(i=>!S.relics[i]);let id;if(un.length){id=pick(un);S.relics[id]=1}else{const up=ids.filter(i=>S.relics[i]<RELIC_MAX);if(!up.length){S.gold+=Math.round(500*Math.pow(1.15,S.best));return null}id=pick(up);S.relics[id]++}
  if(S.requip.length<relicSlots()&&!S.requip.includes(id))S.requip.push(id);sfx('relic_get');return{id,lv:S.relics[id]}}
function relicCard(o){setTimeout(()=>{const el=$('#mroot .relicc');if(el)domFx('relic_get',el,160,1)},80);const R=RELICS[o.id];return`<div class="panel relicc" style="margin-bottom:8px"><div class="row"><span style="font-size:34px">${IC('relic_'+o.id,R.ico)}</span><div style="font-size:13px;line-height:1.5"><b>🏺 유물 ${o.lv>1?'레벨 업':'획득'}</b><br><span class="hd" style="font-size:17px">${R.n} Lv.${o.lv}</span><br><span class="dim">${R.d(o.lv)}</span></div></div></div>`}
R.lab=()=>{const tabs=`<div class="tabs"><button class="tab ${labTab==='tree'?'on':''}" data-act="ltab" data-k="tree">🌳 스킬트리</button><button class="tab ${labTab==='relic'?'on':''}" data-act="ltab" data-k="relic">🏺 유물</button></div>`;let body='';
  if(labTab==='tree'){body=treeView()}
  else body=relicView();
  V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">성장</h2>${tabs}${body}</div>${navBar('lab')}</div>`;paintAll(V)};
ACT.ltab=d=>{labTab=d.k;sfx('click');R.lab()};
/* ---------- 스킬트리: 격자 네트워크 ---------- */
let labSel='atk';
const TBC=['#ff7a5c','#5cb8ff','#ffd35c','#c48bff','#5cffb0','#ff9ee0','#fff1a8'];
function treeView(){const CW=100,RH=100,W=TCOLS*CW,H=TROWS*RH+40,px=c=>c*CW+CW/2,py=r=>r*RH+RH/2+30;let lines='',lit='',nodes='',labs='';
  for(const nd of TREE_N){const t=TPOS[nd.k];if(!t)continue;
    for(const pk of t[2]){const q=TPOS[pk],rd=parReady(pk),on=rd&&S.up[nd.k]>0,ln=`x1="${px(q[0])}" y1="${py(q[1])}" x2="${px(t[0])}" y2="${py(t[1])}"`;
      if(on)lit+=`<line ${ln} stroke="#f5b82e" stroke-width="7" stroke-linecap="round"/>`;
      else lines+=`<line ${ln} stroke="${rd?'#8d96a8':'#4a5468'}" stroke-width="${rd?6:5}" stroke-linecap="round"/>`}}
  for(const nd of TREE_N){const t=TPOS[nd.k];if(!t)continue;const l=S.up[nd.k],op=nodeOpen(nd),mx=l>=nd.max,can=op&&!mx&&S.gold>=treeCost(nd,l);
    nodes+=`<button class="tn sh-${t[3]} ${op?'op':'lock'} ${l?'got':''} ${mx?'max':''} ${can?'can':''} ${labSel===nd.k?'sel':''}" style="left:${px(t[0])/W*100}%;top:${py(t[1])/H*100}%;--bc:${TBC[nd.b]}" data-act="tsel" data-k="${nd.k}" aria-label="${nd.n}"><span class="ti2">${IC('tree_'+nd.k,nd.ico)}</span><em>${nd.max>99?l:l+'/'+nd.max}</em></button>`;
    if(!t[2].length)labs+=`<div class="tbl" style="left:${px(t[0])/W*100}%;top:${(py(t[1])-58)/H*100}%;color:${TBC[nd.b]}">${TB[nd.b].n}</div>`}
  labs+=`<div class="tbl" style="left:${px(0)/W*100}%;top:${py(6)/H*100}%;color:${TBC[3]}">${TB[3].n}</div>`;
  const nd=TREE_N.find(n=>n.k===labSel)||TREE_N[0],l=S.up[nd.k],mx=l>=nd.max,op=nodeOpen(nd),c=treeCost(nd,l),pars=(TPOS[nd.k]||[0,0,[]])[2].map(k=>TREE_N.find(x=>x.k===k));
  const sh={c:'패시브',s:'핵심',o:'궁극'}[(TPOS[nd.k]||[])[3]]||'';
  const det=`<div class="tdet panel"><div class="tdi">${IC('tree_'+nd.k,nd.ico)}</div><div class="tdt"><div class="row" style="gap:6px;align-items:baseline;flex-wrap:wrap"><b class="hd" style="font-size:18px">${nd.n}</b><span class="pill">${TB[nd.b].ico} ${TB[nd.b].n}</span><span class="pill">${sh}</span><span class="pill">Lv.${l}${nd.max>99?'':'/'+nd.max}</span></div>
    <div style="font-size:13px;margin-top:4px">${l?'현재: <b>'+nd.d(l)+'</b>':'<span class="dim">아직 배우지 않음</span>'}</div>${mx?'':`<div style="font-size:13px;color:#3fcf6a">다음: <b>${nd.d(l+1)}</b></div>`}
    ${op?'':`<div class="dim" style="font-size:12px;margin-top:2px">🔒 ${nd.k==='star'&&S.best<CFG.stages?'30스테이지를 클리어하면 열립니다':pars.map(p=>'「'+p.n+'」').join(' 또는 ')+'을(를) Lv.'+Math.min(2,pars[0].max)+'까지 올리세요'}</div>`}</div>
    <div class="tdb">${mx?'<b class="dim">MAX</b>':`<button class="btn" data-act="tup" data-k="${nd.k}" ${!op||S.gold<c?'disabled':''}>🪙 ${fmt(c)}<br><span style="font-size:11px">${l?'강화':'배우기'}</span></button>`}</div></div>`;
  const spent=TREE_N.reduce((a,n)=>a+S.up[n.k],0);
  return`<div class="dim" style="font-size:12px;margin-bottom:6px" data-tip="${qa('<b>스킬트리</b><br>맨 위 5개에서 시작합니다<br>연결된 노드를 Lv.2(최대 1이면 Lv.1)까지 올리면 아래 노드가 열립니다<br>사용한 포인트 '+spent)}">🪙 골드로 노드를 배우고 강화합니다 ⓘ</div>
   <div class="tlay"><div class="tview tgrid" style="aspect-ratio:${W}/${H}"><svg viewBox="0 0 ${W} ${H}">${lines}${lit}</svg>${labs}${nodes}</div>${det}</div>`}
ACT.tsel=d=>{labSel=d.k;sfx('click');R.lab();setTimeout(()=>{const e=$('.tdet');if(e&&e.getBoundingClientRect().top>innerHeight-120)e.scrollIntoView({behavior:'smooth',block:'nearest'})},30)};
/* ---------- 유물: 카드형 ---------- */
let relFilter='all';
function relicCardHtml(id,small){const R=RELICS[id],l=S.relics[id]||0,on=S.requip.includes(id);
  if(!l)return`<div class="rcard unk"><div class="rci"><span class="evq" style="width:56px;height:56px">?</span></div><b>???</b><span class="dim rcd">스테이지 3·6·9… 첫 클리어 보상 또는 상점 유물 상자</span></div>`;
  const mx=l>=RELIC_MAX,c=relicCost(l);
  return`<div class="rcard${on?' on':''}"><div class="rcl">Lv.${l}/${RELIC_MAX}</div>${on?'<div class="rce">장착</div>':''}<div class="rci">${IC('relic_'+id,R.ico)}</div><b>${R.n}</b><span class="rcd">${R.d(l)}</span>${mx?'':`<span class="rcn">→ ${R.d(l+1)}</span>`}
    ${id==='loom'?`<div class="loomsel"><span>선호</span>${JOB_KEYS.map(j=>`<button class="chip ${S.favJob===j?'on':''}" data-act="favj" data-k="${j}" title="${JOBS[j].name}">${JOBS[j].ico}</button>`).join('')}</div><div class="loomsel"><span>기피</span>${JOB_KEYS.map(j=>`<button class="chip ${S.banJob===j?'on':''}" data-act="banj" data-k="${j}" title="${JOBS[j].name}">${JOBS[j].ico}</button>`).join('')}</div>`:''}<div class="rcb"><button class="btn sm ${on?'ghost':'blue'}" data-act="${on?'runeq':'reqp'}" data-k="${id}">${on?'해제':'장착'}</button>${mx?'<span class="dim" style="font-size:11px">MAX</span>':`<button class="btn sm" data-act="rup" data-k="${id}" ${S.gold<c?'disabled':''}>🪙 ${fmt(c)}</button>`}</div></div>`}
function relicView(){const sl=relicSlots(),eq=S.requip,ids=Object.keys(RELICS),own=ids.filter(i=>S.relics[i]);
  const list=relFilter==='own'?own:relFilter==='eq'?eq.slice():ids;
  return`<h3 style="margin-top:0">장착 ${eq.length}/${sl} <span class="dim" style="font-weight:400;font-size:11px">장착한 유물만 원정에서 효과가 있습니다</span></h3>
   <div class="rslots">${Array.from({length:6},(_,i)=>{const id=eq[i];return i<sl?(id?`<button class="rslot on" data-act="runeq" data-k="${id}" data-tip="${qa('<b>'+RELICS[id].n+' Lv.'+S.relics[id]+'</b><br>'+RELICS[id].d(S.relics[id])+'<br><span class=dim>누르면 해제</span>')}">${IC('relic_'+id,RELICS[id].ico)}<span>${RELICS[id].n}</span></button>`:'<div class="rslot"><span class="dim">빈 칸</span></div>'):'<div class="rslot lk" data-tip="스킬트리 「유물 공명」으로 열림">🔒</div>'}).join('')}</div>
   <div class="row" style="gap:6px;margin:10px 0 6px;align-items:center"><b>보유 ${own.length}/${ids.length}</b><span style="flex:1"></span>${[['all','전체'],['own','보유'],['eq','장착']].map(([k,n])=>`<button class="chip ${relFilter===k?'on':''}" data-act="rflt" data-k="${k}">${n}</button>`).join('')}</div>
   <div class="rgrid">${list.map(id=>relicCardHtml(id)).join('')}</div>`}
ACT.rflt=d=>{relFilter=d.k;sfx('click');R.lab()};
ACT.favj=d=>{S.favJob=S.favJob===d.k?'':d.k;if(S.banJob===S.favJob)S.banJob='';save();sfx('click');R.lab()};ACT.banj=d=>{S.banJob=S.banJob===d.k?'':d.k;if(S.favJob===S.banJob)S.favJob='';save();sfx('click');R.lab()};
ACT.tup=d=>{const nd=TREE_N.find(n=>n.k===d.k),l=S.up[d.k],c=treeCost(nd,l);if(l>=nd.max||!nodeOpen(nd)||S.gold<c){sfx('fail');return}S.gold-=c;S.up[d.k]++;save();sfx('tree_up');FXQ.push(['tree_up','.tn[data-k="'+d.k+'"]',150,.8]);setTimeout(()=>{const q=FXQ.splice(0);q.forEach(([n,sel,sz,du])=>{const el=$(sel);if(el)domFx(n,el,sz,du)})},60);toast(nd.n+' Lv.'+S.up[d.k]);R.lab()};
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
R.shop=()=>{dailyReset();const gp=n=>Math.round(n*50*Math.pow(1.2,Math.min(S.best,60)));
  const rows=[[IC('shop_daily','🎁'),'일일 보급',`하루 1회 · 🪙 ${fmt(gp(8))} · 오늘 ${S.daily.free?'받음':'받을 수 있음'}`,'free',0,S.daily.free?'받음':'무료',S.daily.free],
   [IC('shop_relic_box','🏺'),'유물 상자','무작위 유물 획득 · 보유 중이면 레벨 업','relic',gp(45),'🪙 '+fmt(gp(45)),S.gold<gp(45)]];
  V.innerHTML=`<div class="screen">${curBar()}<div class="body">${ASSET.npc_merchant?`<img src="${ASSET.npc_merchant.url}" alt="" style="float:right;height:120px;margin:0 0 6px 8px">`:''}<h2 class="hd">떠돌이 상인</h2><div class="panel dim" style="font-size:12px;line-height:1.6;margin-bottom:10px"><span data-tip="${qa('장비는 원정 안에서만 쓰이며 스테이지가 바뀌면 사라집니다<br>원정 중 <b>상인의 길</b>을 고르면 그 원정의 금화로 공·카드·큐브를 살 수 있습니다')}">🪙 골드로 유물을 삽니다 ⓘ</span></div><div class="col">${rows.map(r=>`<div class="item" style="cursor:default"><span class="ic">${r[0]}</span><span class="tx"><b>${r[1]}</b><br><span class="dim">${r[2]}</span></span><button class="btn sm ${r[6]?'off':''}" data-act="buy" data-k="${r[3]}" data-v="${r[4]}">${r[5]}</button></div>`).join('')}</div></div>${navBar('shop')}</div>`};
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
 sheet_tree_2:{rows:[4,4,4],k:['critd','pierce','opening','regen','dodge','guard','killg','discount','sol','arc','mag','pri'].map(x=>'tree_'+x)},
 sheet_tree_3:{rows:[4,4,4],k:['rog','hyb','bag0','mercy','ballR','slot0','ballE','winG','cubeW','elite','bossd','clearG'].map(x=>'tree_'+x)},
 sheet_relics_3:{rows:[4,4,4],k:['thorn','fang','hourglass','lens','heart','whet','boots','aegis','mirror','axe','giant','swarm'].map(x=>'relic_'+x)},
 sheet_relics_4:{rows:[4,4,4],k:['aid','stand','blood','frostorb','venom','thunder','halo','resolve','piggy','seven','magnet','compass'].map(x=>'relic_'+x)},
 sheet_relics_5:{rows:[5],k:['relic_forge','relic_cubebag','relic_dust','relic_mentor','tree_star']},
 sheet_icons_v36:{rows:[3,3,3],k:['card_job_tide','card_job_ban','card_star_bless','card_galaxy','relic_loom','shop_star2','shop_star3','shop_discount','shop_slow']},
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
    <div class="tog"><span>화면 테마</span><button class="btn sm ghost" data-act="theme">${{auto:'기본',light:'밝게',dark:'어둡게'}[S.set.theme]}</button></div></div>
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
