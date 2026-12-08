'use strict';
/* =====================================================================
   캡슐 크로니클 · 별빛 원정대
   - 밸런스/규모 상수는 CFG 에서 조정하세요.
   - 이미지 교체: 설정 > 에셋 불러오기 (파일명: soldier_1.png, archer.png, bg_main.png 등)
   ===================================================================== */
const $=(s,r=document)=>r.querySelector(s);
const rand=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rand(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>{n=Math.floor(n);if(typeof S!=='undefined'&&S&&S.set&&S.set.lang==='en'){if(n>=1e9)return (n/1e9).toFixed(1)+'B';if(n>=1e6)return (n/1e6).toFixed(1)+'M';if(n>=1e4)return (n/1e3).toFixed(n>=1e5?0:1)+'K';return n.toLocaleString('en-US')}if(n>=1e8)return (n/1e8).toFixed(1)+'억';if(n>=1e4)return (n/1e4).toFixed(n>=1e5?0:1)+'만';return n.toLocaleString('en-US')};

const CFG={stoneBase:.42,stoneGrow:.05,stoneCap:1.6,stoneCost:[1,1,2,3],stoneStarTier:7,eRamp:1.008,stages:30,rounds:10,itemMax:24,enemyGrowth:1.36,lateGrowth:1.30,lateFrom:15,abyssGrowth:1.22,tierGrowth:2.1,resGrowth:1.2,tierEvery:4,eBase:1.6,midEase:1,lives:3,wallK:[1,1,1.5,1.45,1.3,1.15,1.05,1],metaExp:.8,treeG:2.1,goldBase:18,pullCost:22,startPulls:4,startPullsAdd:.2,startPullsMax:10,winPulls:2,winPullsAdd:.05,winPullsMax:4,baseSlots:6,bagStart:2,bagMax:6,diff:[0.8,1,1.3],eAtk:.85,eHp:.85};/* eAtk·eHp: 적 공격력·체력 배율 (1 = 원래 값, 낮출수록 쉬움) */
/* 스테이지별 뽑기 기회: 초반은 적게, 뒤로 갈수록 많게 (시작 금화·라운드 승리 금화를 '뽑기 몇 회분'으로 계산)
   시작: 1스테이지 4회 → 6스테이지 5회 → … → 30스테이지 9회 (최대 10회) · 라운드 승리: 2회분 → 30스테이지 3.45회분 (최대 4회분) */
const startPullsOf=st=>Math.min(CFG.startPullsMax,Math.floor(CFG.startPulls+CFG.startPullsAdd*(st-1)));
const winPullsOf=st=>Math.min(CFG.winPullsMax,CFG.winPulls+CFG.winPullsAdd*(st-1));
const STATU={atk:{ico:'⚔️',n:'공격력',per:4},hp:{ico:'❤️',n:'체력',per:4},def:{ico:'🛡️',n:'방어력',per:4},spd:{ico:'💨',n:'공격 속도',per:2},crit:{ico:'💥',n:'치명타 확률',per:1.5}};
const STAT_MAX=20,statCost=l=>Math.ceil(1+l*.5);
const BW=640,BH=300,AX0=30,AX1=300,AY0=112,AY1=288;
const UP0=()=>({atk:0,hp:0,def:0,spd:0,crit:0,skill:0,shield:0,rslot:0,gold0:0,cube0:0,luck:0,tierp:0,critd:0,pierce:0,opening:0,regen:0,dodge:0,guard:0,killg:0,discount:0,star:0,sol:0,arc:0,mag:0,pri:0,rog:0,hyb:0,bag0:0,slot0:0,ballR:0,ballE:0,mercy:0,winG:0,cubeW:0,bossd:0,clearG:0,elite:0,life:0});
const PROBU={luck:{ico:'🍀',n:'소환 등급 확률',max:5,cost:[3,6,10,15,22],d:l=>'영웅 '+(8.5+4*l)+'% · 전설 '+(1.5+2*l)+'%'},
 tierp:{ico:'💠',n:'고단계 소환 확률',max:5,cost:[4,8,13,19,27],d:l=>'소환 영웅이 한 단계 높게 나올 확률 '+(l*10)+'%'}};
const BAG_COST=[3,6,10,15],GRADE_COST=[0,2,5,12];
const JOBS={
 soldier:{name:'병사',ico:'🛡️',role:'전열 · 방어',hp:160,atk:14,def:6,spd:.9,rng:0,sk:{n:'방패 강타',cd:6,d:'적 1체를 강타하고 기절시킵니다.'}},
 archer:{name:'궁사',ico:'🏹',role:'원거리 · 연사',hp:90,atk:20,def:2,spd:1.1,rng:1,sk:{n:'일제 사격',cd:5.5,d:'화살 4발을 무작위 적에게 퍼붓습니다.'}},
 mage:{name:'마법사',ico:'🔮',role:'원거리 · 광역',hp:80,atk:24,def:2,spd:.8,rng:1,sk:{n:'화염 폭발',cd:6.5,d:'적 무리를 폭발로 휩씁니다.'}},
 priest:{name:'사제',ico:'✨',role:'지원 · 치유',hp:105,atk:9,def:3,spd:.9,rng:1,sk:{n:'치유의 빛',cd:7,d:'아군 전체를 회복시킵니다.'}},
 rogue:{name:'도적',ico:'🗡️',role:'전열 · 암습',hp:95,atk:22,def:3,spd:1.3,rng:0,sk:{n:'암습',cd:5,d:'체력이 가장 낮은 적을 치명타로 베어냅니다.'}},
 astro:{name:'점성가',ico:'🔭',role:'보조 · 소환·버프',sup:1,hp:70,atk:4,def:2,spd:.7,rng:1,sk:{n:'별자리 축복',cd:9,d:'아군 전체의 공격력과 공격 속도를 잠시 올리고 작은 보호막을 씌웁니다.'}}
};
/* 보조 직업: 전투력은 매우 약하지만 편성(전장)에 있으면 뽑기 성급·전직 영웅 확률을 올리거나 아군을 강화합니다 */
const SUP_KEYS=Object.keys(JOBS).filter(k=>JOBS[k].sup),FIGHT_KEYS=Object.keys(JOBS).filter(k=>!JOBS[k].sup);
const JOB_KEYS=Object.keys(JOBS);
const TREE={
 soldier:{r1:'견습병',A:{n:'수호',st:['방패병','성기사','천공기사','수호왕']},B:{n:'검투',st:['검투사','광전사','용기사','전장의 신']}},
 archer:{r1:'견습 궁수',A:{n:'저격',st:['저격수','매의 눈','신궁','별빛 궁성']},B:{n:'연사',st:['연발 궁수','질풍 사수','숲의 명사수','바람의 화신']}},
 mage:{r1:'견습 마법사',A:{n:'화염',st:['화염술사','폭염 마도사','화룡술사','태양의 현자']},B:{n:'빙뇌',st:['냉기술사','뇌전술사','별의 마도사','원소 대마도사']}},
 priest:{r1:'수련 사제',A:{n:'치유',st:['치유사','주교','성인','세라핌']},B:{n:'심판',st:['심판관','퇴마사','빛의 집행자','신의 대리인']}},
 rogue:{r1:'견습 도적',A:{n:'암살',st:['암살자','섀도 블레이드','밤의 처형자','그림자 왕']},B:{n:'쌍검',st:['쌍검객','괴도','환영 검무사','도적왕']}},
 astro:{r1:'견습 점성가',A:{n:'성운',st:['점성술사','별읽는 자','운명술사','별의 예언자']},B:{n:'축복',st:['축복술사','성가 시인','별빛 합창장','천구의 지휘자']}}
};
const stageIdx=r=>r>=10?3:r>=7?2:r>=4?1:0;
function className(job,path,r){if(r<=1)return TREE[job].r1;const p=TREE[job][path||'A'],si=stageIdx(r),off=r-[2,4,7,10][si];return(off===1?'상급 ':off>=2?'정예 ':'')+p.st[si]}
const GR=[{n:'일반',m:1,c:'#9aa6bd'},{n:'희귀',m:1.12,c:'#4aa3ff'},{n:'영웅',m:1.3,c:'#b36bff'},{n:'전설',m:1.6,c:'#ffb02e'}];
const RAR=[{n:'일반',m:1,c:'#9aa6bd'},{n:'고급',m:1.4,c:'#4fd08a'},{n:'희귀',m:2,c:'#4aa3ff'},{n:'영웅',m:3,c:'#b36bff'},{n:'전설',m:4.5,c:'#ffb02e'}];
const SLOT={weapon:{n:'무기',ico:'🗡️'},helm:{n:'투구',ico:'⛑️'},armor:{n:'방어구',ico:'🧥'},acc:{n:'장신구',ico:'💍'}};
const EQS=['weapon','helm','armor','acc'];
const IPRE=['낡은','단단한','빛나는','고귀한','신화의'];
const IBASE={weapon:['장검','단궁','마법봉','성구','단검'],helm:['투구','머리띠','두건','전투 투구'],armor:['판금갑옷','로브','가죽옷','방패'],acc:['반지','목걸이','부적','허리띠','귀걸이']};
const THEMES=[
 {n:'별빛 초원',c1:'#173a66',c2:'#5ea6d8',g:'#2f6a3e',t:'#6bd36b',k:['slime','goblin','beast','thief'],s:['초원 입구','바람 언덕','고블린 야영지'],b:['슬라임 킹','고블린 대장','늑대왕 펜리르']},
 {n:'속삭이는 숲',c1:'#0f2a2a',c2:'#3d7a63',g:'#214a36',t:'#58b08a',k:['goblin','beast','slime','shaman','toxic'],s:['안개 숲길','고목 군락','독버섯 늪'],b:['고목 수호자','독안개 마녀','이끼 거인']},
 {n:'버려진 폐광',c1:'#1c1a26',c2:'#5a4a66',g:'#3a3140',t:'#b9a07a',k:['skel','goblin','slime','golem','thief'],s:['갱도 입구','수정 광맥','붕괴된 심층'],b:['곡괭이 해골왕','수정 골렘','광부 유령대장']},
 {n:'붉은 사막',c1:'#4a2a1a',c2:'#e0a45a',g:'#b8803f',t:'#e0b060',k:['beast','skel','orc','sniper','splitter'],s:['모래 언덕','오아시스 폐허','태양 신전'],b:['거대 독전갈','모래폭풍 정령','태양의 파라오']},
 {n:'서리 설원',c1:'#17264a',c2:'#a9d4f2',g:'#cfe3f2',t:'#9fd8ff',k:['beast','imp','orc','frost','golem'],s:['얼어붙은 고개','빙하 동굴','눈보라 요새'],b:['서리 늑대','빙룡의 새끼','설원의 여왕']},
 {n:'불꽃 화산',c1:'#2a0e0e',c2:'#d2552a',g:'#4a1f1a',t:'#ff7b4a',k:['imp','orc','slime','bomber','berserk'],s:['용암 길','화염 협곡','불의 제단'],b:['용암 거인','화염 마인','불사조 이그니스']},
 {n:'지하 묘지',c1:'#0c1022',c2:'#3a4470',g:'#262c4a',t:'#aab0d8',k:['skel','imp','beast','summoner','sniper'],s:['오래된 납골당','저주받은 회랑','왕가의 무덤'],b:['리치 견습생','죽음의 기사','망자의 왕']},
 {n:'구름 위 섬',c1:'#2a5a9a',c2:'#bfe4ff',g:'#7fa86a',t:'#cfe9ff',k:['imp','beast','orc','stalker','shaman'],s:['부유섬 다리','바람의 신전','천공 회랑'],b:['폭풍 그리폰','번개 정령왕','천공의 수호룡']},
 {n:'마계 균열',c1:'#240a3a',c2:'#8a2ab0',g:'#3a1858',t:'#c05cff',k:['imp','orc','skel','berserk','bomber','stalker'],s:['균열의 문턱','타락한 성채','혼돈의 심장'],b:['임프 대공','타락 기사단장','혼돈의 대악마']},
 {n:'공허의 성',c1:'#05030c',c2:'#3a2a6a',g:'#16102a',t:'#8a5ad8',k:['skel','imp','orc','slime','summoner','frost','splitter','toxic'],s:['그림자 정원','허무의 옥좌 앞','공허의 옥좌'],b:['공허의 사도','심연의 기사','공허의 군주 녹스']}
];
const EK={slime:{hp:1.3,atk:.7,def:.2,spd:.8,rng:0,sc:1},goblin:{hp:1,atk:1,def:.5,spd:1,rng:0,sc:1},beast:{hp:.9,atk:1.25,def:.3,spd:1.3,rng:0,sc:1},
 skel:{hp:1.1,atk:1,def:.9,spd:.9,rng:1,sc:1},imp:{hp:.7,atk:1.4,def:.2,spd:1,rng:1,sc:.95},orc:{hp:2.2,atk:1.2,def:1,spd:.7,rng:0,sc:1.2},
  shaman:{hp:.9,atk:.6,def:.3,spd:.9,rng:1,sc:1,role:'heal',base:'goblin',hue:150,n:'고블린 주술사'},
  golem:{hp:3.2,atk:.8,def:1.6,spd:.6,rng:0,sc:1.25,role:'guard',base:'orc',hue:200,sat:.35,n:'바위 골렘'},
  sniper:{hp:.8,atk:1.9,def:.3,spd:.6,rng:1,sc:1,role:'snipe',base:'skel',hue:30,n:'해골 저격수'},
  bomber:{hp:.8,atk:1.1,def:.2,spd:1.2,rng:0,sc:.9,role:'bomb',base:'imp',hue:-40,n:'폭탄 임프'},
  summoner:{hp:1.2,atk:.7,def:.5,spd:.8,rng:1,sc:1,role:'summon',base:'skel',hue:250,n:'해골 강령술사'},
  stalker:{hp:.9,atk:1.5,def:.3,spd:1.4,rng:0,sc:1,role:'dive',base:'beast',hue:260,n:'그림자 늑대'},
  berserk:{hp:1.8,atk:1.3,def:.8,spd:.8,rng:0,sc:1.15,role:'rage',base:'orc',hue:-30,n:'광전사 오크'},
  frost:{hp:1.3,atk:.8,def:.4,spd:.8,rng:1,sc:1,role:'frost',base:'slime',hue:170,n:'서리 슬라임'},
  toxic:{hp:1.2,atk:.7,def:.3,spd:.9,rng:0,sc:1,role:'poison',base:'slime',hue:80,n:'독 슬라임'},
  thief:{hp:.6,atk:.9,def:.2,spd:1.6,rng:0,sc:.95,role:'thief',base:'goblin',hue:45,n:'도둑 고블린'},
  splitter:{hp:1.6,atk:.8,def:.4,spd:.8,rng:0,sc:1.2,role:'split',base:'slime',hue:300,n:'분열 슬라임'}};
const ENAME={slime:'슬라임',goblin:'고블린',beast:'늑대',skel:'해골 병사',imp:'임프',orc:'오크'};
const ROLEN={heal:'아군 회복',guard:'주변 아군 피해 -30%',snipe:'체력 낮은 영웅 저격',bomb:'쓰러질 때 폭발',summon:'해골 소환',dive:'후열 기습',rage:'체력 50% 이하 광폭화',frost:'공격 시 둔화',poison:'공격 시 중독',thief:'처치 시 금화 3배',split:'쓰러질 때 분열'};
/* 스테이지 성장 배율: 15스테이지까지 1.36배씩, 30까지 1.30배씩, 심연(31~)은 1.22배씩 (후반은 메타 성장이 다 차므로 완만하게) */
const stG=st=>{const a=Math.min(st,CFG.lateFrom)-1,b=Math.max(0,Math.min(st,30)-CFG.lateFrom),c=Math.max(0,st-30);return Math.pow(CFG.enemyGrowth,a)*Math.pow(CFG.lateGrowth,b)*Math.pow(CFG.abyssGrowth,c)};
/* 31스테이지부터는 '심연 원정' — 테마가 다시 순환하며 끝없이 강해집니다 */
const thIdx=s=>s<=30?Math.floor((s-1)/3):(Math.floor((s-31)/3)+3)%10;
const isAbyss=s=>s>30;
const themeOf=s=>THEMES[thIdx(s)];
/* 테마별 적 구성 강도 보정: 테마가 바뀔 때 생기던 난이도 벽을 줄입니다 */
const themePow=th=>{if(th._p)return th._p;const p=th.k.map(k=>{const e=EK[k];return Math.sqrt(e.hp*(1+e.def*.3)*e.atk*e.spd)});return th._p=clamp(1.1/(p.reduce((a,b)=>a+b)/p.length),.86,1.08)};
const stageName=s=>(isAbyss(s)?'심연 '+(s-30)+'층 · ':'')+themeOf(s).s[(s-1)%3];
const bossName=s=>(isAbyss(s)?'심연의 ':'')+themeOf(s).b[(s-1)%3];
const STAR_M=[1,1.75,3];// 전직 직후 1성 = 직전 단계 3성의 70% (tierGrowth 2.1 ÷ 3)
const ROMAN=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ'];
const HYB={'soldier+archer':{n:['궁기사','천궁 기사'],ico:'🐎'},'soldier+mage':{n:['마법검사','마검왕'],ico:'⚔️'},'soldier+priest':{n:['십자군','성전 대원수'],ico:'✝️'},'soldier+rogue':{n:['섀도 나이트','암흑 기사단장'],ico:'🌑'},'archer+mage':{n:['마법궁수','성좌 궁수'],ico:'🌠'},'archer+priest':{n:['성궁사','천사 궁수'],ico:'🕊️'},'archer+rogue':{n:['추적자','그림자 사냥꾼'],ico:'🎯'},'mage+priest':{n:['신성 마도사','대현자'],ico:'🌟'},'mage+rogue':{n:['환술사','환영 마술왕'],ico:'🌀'},'priest+rogue':{n:['암흑 사제','타락 대주교'],ico:'🕯️'}};
const SP={miyo:{n:'미오',c:'#ff9fc4'},akira:{n:'아키라',c:'#7fb2ff'},you:{n:'지휘관',c:'#ffd36b'},nox:{n:'녹스',c:'#c08aff'}};
const STORY={
 prologue:{t:'프롤로그 · 잠든 별의 캡슐',l:[
  ['miyo','…깨어났구나, 지휘관! 오래 잠들어 있던 “별의 캡슐 머신”이 네 손길에 반응했어!',{e:'happy',m:'!',fx:'gold',cg:'prologue_machine'}],
  ['you','여긴 어디지? 왕국이… 전부 폐허잖아.',{e:'serious',m:'?',cg:'prologue_ruins'}],
  ['miyo','공허의 군주 녹스가 별빛을 삼켜 버렸어. 하지만 캡슐 속에는 아직 별의 영웅들이 잠들어 있어.',{e:'worried',m:'…',fx:'dark',cg:'prologue_nox_shadow'}],
  ['akira','(캡슐이 갈라지며) 병사 아키라, 지금부터 지휘관님의 검이 되겠습니다!',{e:'determined',m:'✨',fx:'flash shake light',cg:'prologue_akira_awaken'}],
  ['miyo','캡슐마다 병사, 궁사, 마법사, 사제, 도적이 잠들어 있어. 전투 전에 캡슐을 돌려 오늘 함께 싸울 영웅을 깨우는 거야!',{e:'happy',m:'♪',nocg:1}],
  ['miyo','같은 직업 둘을 합치면 별이 올라가고, 별 셋이 되면 상위 직업으로 전직해. 다른 직업의 3성끼리 합치면 두 직업의 중간 직업이 되지!',{e:'smug'}],
  ['you','좋아, 첫 캡슐부터 돌려 보자.',{e:'smile'}]]},
 c0:{t:'제1장 · 별빛 초원',l:[['miyo','여기가 첫 번째 별빛 조각이 떨어진 초원이야. 슬라임들이 몰려오고 있어!',{e:'surprised',m:'!',fx:'shake'}],['akira','제가 앞장서겠습니다. 모두 뒤를 부탁드립니다!',{e:'determined'}],['miyo','전투 시작을 누르면 모두 알아서 싸워. 지휘관은 영웅을 키우고 장비를 맞춰 줘!',{e:'happy',m:'♪'}]]},
 c1:{t:'제2장 · 속삭이는 숲',l:[['miyo','숲의 나무들이 공허에 물들었어. 독안개를 조심해!',{e:'worried',m:'💦'}],['akira','사제의 치유가 있으면 오래 버틸 수 있을 겁니다.',{e:'serious'}],['you','좋아, 균형 잡힌 파티를 짜자.',{e:'serious'}]]},
 c2:{t:'제3장 · 버려진 폐광',l:[['miyo','이 광산 깊은 곳에 진화석 광맥이 있어. 영웅들을 한 단계 더 성장시킬 수 있지!',{e:'happy',m:'✨',fx:'gold'}],['akira','진화… 저도 더 강해질 수 있다는 뜻이군요.',{e:'surprised',m:'!'}],['miyo','직업마다 갈래길이 있어. 첫 전직 때 신중하게 골라야 해!',{e:'serious'}]]},
 c3:{t:'제4장 · 붉은 사막',l:[['miyo','모래 아래에서 오래된 장비들이 반짝여. 이번 원정에서 주운 장비는 이번 원정에서 다 써 버리자!',{e:'happy',m:'!'}],['akira','무기는 주인을 닮는 법이죠.',{e:'smile'}],['you','계속 나아가자.',{e:'serious'}]]},
 c4:{t:'제5장 · 서리 설원',l:[['miyo','눈보라 때문에 시야가 나빠. 그래도 별빛은 더 선명해졌어.',{e:'worried',m:'💦'}],['akira','추위쯤이야, 투구 속은 따뜻합니다.',{e:'smile',m:'♪'}],['miyo','그 파란 깃털, 멋지긴 해.',{e:'smug',m:'♥'}]]},
 c5:{t:'제6장 · 불꽃 화산',l:[['miyo','화산 한가운데 불의 제단이 있어. 녹스의 수하가 힘을 모으고 있대.',{e:'serious',m:'!',fx:'shake'}],['akira','서둘러야겠습니다.',{e:'determined'}],['you','모두, 방심하지 마.',{e:'serious'}]]},
 c6:{t:'제7장 · 지하 묘지',l:[['miyo','여기는 예전 왕국의 병사들이 잠든 곳이야.',{e:'worried',m:'…',fx:'dark'}],['akira','선배들의 안식을 방해하는 자를 용서할 수 없습니다.',{e:'angry',m:'💢'}],['miyo','공허가 그들을 일으켜 세운 거야. 돌려보내 주자.',{e:'serious',fx:'light'}]]},
 c7:{t:'제8장 · 구름 위 섬',l:[['miyo','하늘섬까지 올라왔네! 저 멀리 녹스의 성이 보여.',{e:'surprised',m:'!',cg:'c7_castle_far'}],['akira','처음 캡슐에서 깨어났을 때가 아득합니다.',{e:'smile',m:'…',nocg:1}],['you','여기까지 왔어. 끝까지 가 보자.',{e:'smile'}]]},
 c8:{t:'제9장 · 마계 균열',l:[['miyo','균열 너머에서 목소리가 들려…',{e:'worried',m:'?',fx:'dark'}],['nox','작은 별빛들이 감히 내 앞까지 왔구나.',{e:'smirk',fx:'void shake',cg:'c8_nox_rift'}],['akira','별빛은 꺼지지 않습니다. 반드시 막겠습니다!',{e:'angry',m:'💢',nocg:1}]]},
 c9:{t:'제10장 · 공허의 성',l:[['nox','별을 삼키면 모든 것이 고요해질 것이다.',{e:'smirk',fx:'void dark',cg:'c9_throne'}],['you','고요해지는 건 네 쪽이야.',{e:'serious',m:'💢',nocg:1}],['akira','지휘관님, 명령을!',{e:'determined',m:'!'}],['miyo','마지막 캡슐을 열자. 모두의 별빛을 모아서!',{e:'serious',m:'✨',fx:'gold light',cg:'c9_final_capsule'}]]},
 epi:{t:'에필로그 · 돌아온 별빛',l:[['miyo','…별빛이 돌아왔어. 하늘이 다시 반짝이고 있어!',{e:'happy',m:'✨',fx:'gold',cg:'epi_sky'}],['akira','지휘관님, 임무 완수입니다.',{e:'smile',nocg:1}],['you','모두 함께였기에 가능했어.',{e:'smile',m:'♥'}],['miyo','그런데 캡슐 머신 안쪽에서 또 다른 빛이 반짝이는데…? 다음 모험이 시작되려나 봐!',{e:'surprised',m:'?',fx:'flash',cg:'epi_new_light'}]]}
};

/* ---------------- 전직 계통별 능력치 성향 ----------------
   m   : 2단계(첫 전직)부터 곱해지는 기본 배율 — 장점과 단점이 함께 있습니다
   per : 전직 단계(2·4·7·10단계)마다 쌓이는 특수 능력치
   crit·cdr·dodge 는 %p, critD 는 치명 피해 배율(+), ls·dr·skP·healP·shP 는 비율(0.05 = 5%) */
const PROF={
 soldier:{A:{m:{hp:1.25,def:1.4,atk:.85},per:{dr:.04,shP:.05},pro:'단단함 · 피해 감소 · 시작 보호막',con:'공격력 -15%'},
          B:{m:{atk:1.25,hp:1.05,def:.85},per:{ls:.04,crit:3},pro:'공격력 · 흡혈 · 치명',con:'방어력 -15%'}},
 archer:{A:{m:{atk:1.4,spd:.82,hp:.9},per:{crit:5,critD:.15},pro:'한 발의 위력 · 치명 · 치명 피해',con:'공격 속도 -18% · 체력 -10%'},
         B:{m:{spd:1.2,atk:.92},per:{spdP:.04,cdr:4},pro:'공격 속도 · 쿨타임 감소',con:'공격력 -8%'}},
 mage:{A:{m:{atk:1.3,hp:.85,def:.85},per:{skP:.12},pro:'공격력 · 스킬 피해',con:'체력·방어 -15%'},
       B:{m:{atk:1.05,def:1.15},per:{cdr:6,skP:.04},pro:'쿨타임 감소 · 방어력',con:'한 방 위력은 화염계보다 낮음'}},
 priest:{A:{m:{hp:1.2,atk:.9},per:{healP:.15,shP:.03},pro:'치유량 · 체력 · 보호막',con:'공격력 -10%'},
         B:{m:{atk:1.35,def:.9},per:{crit:3,skP:.06,healP:-.08},pro:'공격력 · 치명 · 스킬 피해',con:'치유량 감소 · 방어 -10%'}},
 rogue:{A:{m:{atk:1.15,hp:.85},per:{crit:5,critD:.2},pro:'치명 · 치명 피해',con:'체력 -15%'},
        B:{m:{spd:1.15,atk:.95},per:{dodge:5,ls:.03},pro:'공격 속도 · 회피 · 흡혈',con:'공격력 -5%'}},
 astro:{A:{m:{atk:.9},per:{},pro:'편성 시 뽑기 2성·3성·전직 영웅 확률 크게 증가',con:'전투 능력 거의 없음'},
        B:{m:{hp:1.15},per:{shP:.04},pro:'편성 시 아군 공격·공속 상시 증가 · 축복 스킬 강화',con:'전투 능력 거의 없음'}}};
const promoN=t=>t>=10?4:t>=7?3:t>=4?2:t>=2?1:0;
/* SSR(전설) 영웅만 갖고 태어나는 특성 — 합성하면 결과 영웅이 이어받습니다 (최대 2개) */
const TRAITS={
 vamp:{n:'흡혈귀의 피',ico:'🩸',d:'입힌 피해의 8% 회복',v:{ls:.08}},
 swift:{n:'질풍',ico:'🌪️',d:'공격 속도 +15%',v:{spdP:.15}},
 fortune:{n:'행운의 별',ico:'🍀',d:'치명 +12% · 치명 피해 +30%',v:{crit:12,critD:.3}},
 iron:{n:'불굴',ico:'🪨',d:'받는 피해 -12%',v:{dr:.12}},
 focus:{n:'집중',ico:'🎯',d:'스킬 쿨타임 -15%',v:{cdr:15}},
 aegis:{n:'별의 가호',ico:'🌟',d:'전투 시작 시 최대 체력 25% 보호막',v:{shP:.25}},
 phantom:{n:'잔상',ico:'👤',d:'회피 +12%',v:{dodge:12}}};
const TRAIT_K=Object.keys(TRAITS);
const gmOf=u=>u.gq||GR[u.grade||0].m;
const gradeOfQ=q=>{let g=0;for(let i=0;i<GR.length;i++)if(q>=GR[i].m-1e-6)g=i;return g};

/* 점성가 보조 효과: 전장에 배치된 점성가의 성급(★)·전직 단계에 비례
   견습/성운계 : 뽑기 2성 확률, 3성 확률(2차 전직부터), 전직 영웅 확률
   축복계      : 아군 공격·공격 속도 상시 증가 */
function astroPow(u){const rk=u.tier>=10?4:u.tier>=7?3:u.tier>=4?2:u.tier>=2?1:0;return{rk,st:u.star||1}}
function astroFx(u){const{rk,st}=astroPow(u),A=u.path!=='B';return A?{s2:(.03+.02*rk)*st,s3:rk>=2?(.01*(rk-1))*st:0,pr:(.01+.01*rk)*st,atk:0,spd:0}:{s2:.01*st,s3:0,pr:0,atk:(.03+.025*rk)*st,spd:(.02+.015*rk)*st}}
function astroSum(){const r=S.run;const o={s2:0,s3:0,pr:0,atk:0,spd:0};if(!r)return o;for(const u of r.units){if(u.pos!=='f'||u.job!=='astro')continue;const f=astroFx(u);for(const k in o)o[k]+=f[k]}o.s2=Math.min(.45,o.s2);o.s3=Math.min(.15,o.s3);o.pr=Math.min(.2,o.pr);o.atk=Math.min(.6,o.atk);o.spd=Math.min(.4,o.spd);return o}
function astroTxt(u){const f=astroFx(u),p=v=>Math.round(v*100)+'%';return[f.s2?'뽑기 2성 +'+p(f.s2):'',f.s3?'3성 +'+p(f.s3):'',f.pr?'전직 영웅 +'+p(f.pr):'',f.atk?'아군 공격 +'+p(f.atk):'',f.spd?'공속 +'+p(f.spd):''].filter(Boolean).join(' · ')}

/* 초반 벽: 3스테이지부터 적 배율을 올려, 메타 성장(스킬트리·유물) 없이 3스테이지를 넘기 어렵게. 7스테이지 이후는 마지막 값 유지 */
const wallM=st=>{const w=CFG.wallK;return w[Math.min(st,w.length)-1]};
