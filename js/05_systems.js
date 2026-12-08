/* ---------------- 화면 설정 · 단축키 · 툴팁 ---------------- */
const RES=[[1280,720],[1280,800],[1600,900],[1920,1080],[2560,1440]],UIS=[.8,.9,1,1.1,1.25,1.4];
window.addEventListener('load',()=>{fitStage();if(curFit)curFit()});
function applyUI(){document.documentElement.style.setProperty('--ui',document.body.classList.contains('stage')?1:(S.set.ui||1));fitStage();if(typeof curFit==='function'&&curFit)curFit()}
ACT.fs=()=>{try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(_){}setTimeout(()=>{if(cur==='settings')R.settings()},300)};
ACT.res=()=>{S.set.res=((S.set.res||0)+1)%RES.length;save();const [w,h]=RES[S.set.res];if(window.capsuleNative&&window.capsuleNative.setResolution)window.capsuleNative.setResolution(w,h);R.settings()};
ACT.uiscale=()=>{const i=UIS.indexOf(S.set.ui||1);S.set.ui=UIS[(i+1)%UIS.length];save();applyUI();R.settings()};
ACT.lang=()=>{S.set.lang=S.set.lang==='en'?'ko':'en';save();if(window.applyLang)applyLang();R.settings()};
const TIP=document.createElement('div');TIP.className='tipbox';document.body.appendChild(TIP);
function TIPH(){TIP.style.display='none'}
function tipShow(html,x,y){TIP.innerHTML=html;TIP.style.fontSize=(12*Math.max(1,UIZ))+'px';TIP.style.maxWidth=(290*Math.max(1,UIZ))+'px';TIP.style.display='block';TIP.style.left=Math.min(x+14,innerWidth-TIP.offsetWidth-8)+'px';TIP.style.top=Math.min(y+16,innerHeight-TIP.offsetHeight-8)+'px'}
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(!el){if(!TIP.dataset.cv)TIPH();return}TIP.dataset.cv='';tipShow(el.dataset.tip,e.clientX,e.clientY)});
document.addEventListener('mousemove',e=>{if(TIP.style.display==='block'&&!TIP.dataset.cv){TIP.style.left=Math.min(e.clientX+14,innerWidth-TIP.offsetWidth-8)+'px';TIP.style.top=Math.min(e.clientY+16,innerHeight-TIP.offsetHeight-8)+'px'}});
document.addEventListener('pointerdown',()=>TIPH());
const qa=s=>String(s).replace(/"/g,'&quot;');
const STI=(k,t)=>ASSET['icon_stat_'+k]?`<img class="ici" src="${ASSET['icon_stat_'+k].url}" alt="${t}">`:t;
function unitTip(u){const s=stats(u);return qa(`<b>${unitName(u)}</b> ${starTxt(u.star||1)} · ${GR[u.grade].n}<br>${[u.job].concat(u.job2?[u.job2]:[]).map(j=>JOBS[j].name).join(' + ')} · ${u.tier}단계<br>${STI('health','체력')} ${fmt(s.hp)} · ${STI('attack','공격')} ${fmt(s.atk)} · ${STI('defense','방어')} ${fmt(s.def)}<br>전투력 ${fmt(s.pw)} · 품질 ×${gmOf(u).toFixed(2)}${(u.tr||[]).filter(t=>TRAITS[t]).map(t=>'<br>'+TRAITS[t].ico+' '+TRAITS[t].n+' — '+TRAITS[t].d).join('')}`)}
function canvasTip(e){if(!B||(window.DGON))return;const p=cvPos(e.clientX,e.clientY);let best=null,bd=26;for(const u of B.units){if(u.dead)continue;const d=Math.hypot(u.x-p.x,(u.y-18)-p.y);if(d<bd){bd=d;best=u}}
  if(!best){if(TIP.dataset.cv){TIP.dataset.cv='';TIPH()}return}TIP.dataset.cv='1';
  let h;if(best.side==='a')h=`<b>${best.name}</b><br>체력 ${fmt(best.hp)}/${fmt(best.mhp)} · 공격 ${fmt(best.atk)}`;else{const ek=EK[best.kind]||{};h=`<b>${best.boss?best.name:(ek.n||ENAME[best.kind]||best.kind)}</b>${best.boss?'<br>스킬: '+(BOSS_SK[best.bi]||['wave']).map(k=>BSK_N[k]).join(' · '):best.role?'<br>'+ROLEN[best.role]:''}<br>체력 ${fmt(best.hp)}/${fmt(best.mhp)} · 공격 ${fmt(best.atk)}`}
  tipShow(h,e.clientX,e.clientY)}
document.addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key,m=$('#mroot .mod');
  if(k==='F11'||(e.altKey&&k==='Enter')){e.preventDefault();ACT.fs();return}
  if(k==='Escape'){if(m&&!m.dataset.lock){closeModal();return}if(!m&&cur!=='main'&&cur!=='title')ACT.navback();return}
  if($('#mroot .rmap')&&/^[abAB]$/.test(k)){ACT.rpick({s:k.toUpperCase()});return}const cards=$('#mroot .cards');if(cards&&/^[1-3]$/.test(k)){const b=cards.querySelectorAll('[data-act=cpick],[data-act=mbuy]')[+k-1];if(b&&!b.disabled)b.click();return}
  if(k==='Enter'){const nb=$('#mroot [data-act=nextround]')||$('#mroot [data-act=nextstage]')||$('#mroot [data-act=retry]');if(nb){nb.click();return}}
  if(cur==='draw'&&!m){if(k===' '){e.preventDefault();ACT.bstart()}else if(k==='r'||k==='R')ACT.draw();else if(k==='1'||k==='2'||k==='3'){S.set.speed=+k;if(B)B.speed=+k;save();const b=$('#bspd');if(b)b.textContent='x'+k}else if(k==='c'||k==='C')openCshop();else if(k==='e'||k==='E')ACT.autoeq();else if(k==='s'||k==='S')ACT.lstat()}});
function statList(){if(!B||!B.allies)return[];return B.allies.map(a=>{const o=(B.stat||{})[a.id]||{d:0,h:0,t:0};return{name:a.name,d:Math.round(o.d),h:Math.round(o.h),t:Math.round(o.t),dead:a.dead}}).sort((a,b)=>b.d-a.d)}
function statsHtml(L){if(!L||!L.length)return'';const mx=Math.max(1,...L.map(o=>Math.max(o.d,o.h,o.t)));
  return`<div class="panel" style="padding:8px 10px;margin:6px 0"><div style="font-size:12px;font-weight:900;margin-bottom:4px">📊 전투 통계 <span class="dim" style="font-weight:400">${IC('stat_dmg','')}<i style="display:inline-block;width:10px;height:6px;background:#e2843a;border-radius:3px"></i> 피해 ${IC('stat_heal','')}<i style="display:inline-block;width:10px;height:6px;background:#52d08a;border-radius:3px"></i> 치유 ${IC('stat_taken','')}<i style="display:inline-block;width:10px;height:6px;background:#e25a6a;border-radius:3px"></i> 받은 피해</span></div>${L.map(o=>`<div class="statrow"><span style="${o.dead?'opacity:.5':''}">${o.name}</span><span class="bars"><i style="width:${o.d/mx*100}%;background:#e2843a"></i>${o.h?`<i style="width:${o.h/mx*100}%;background:#52d08a"></i>`:''}<i style="width:${o.t/mx*100}%;background:#e25a6a"></i></span><span style="text-align:right">${fmt(o.d)}</span></div>`).join('')}</div>`}
ACT.lstat=()=>{const r=S.run;if(!r||!r.lastStat){toast('아직 전투 기록이 없습니다');return}openModal(`<h2 class="hd" style="text-align:center;margin:0">지난 전투</h2>${statsHtml(r.lastStat)}<button class="btn ghost" style="width:100%;margin-top:8px" data-act="close">닫기</button>`)};

/* ---------------- 튜토리얼 ---------------- */
const TUT=[
 {sel:'.lcol [data-act=draw].btn',txt:'🎰 <b>뽑기</b>를 눌러 첫 영웅을 뽑으세요. 기계 속 공 하나하나가 다음에 나올 영웅입니다. (단축키 R)',done:()=>S.run.units.length>0},
 {sel:'.zone.b .du',txt:'가방에 들어온 영웅을 <b>전장 왼쪽</b>으로 끌어다 놓으면 배치됩니다. 원하는 위치에 자유롭게 놓으세요.',done:()=>fUnits().length>0},
 {sel:'.lcol [data-act=draw].btn',txt:'<b>같은 영웅</b>끼리 겹쳐 놓으면 별이 오릅니다 (1성+1성=2성, 2성+1성=3성). 3성끼리 합치면 상위 직업으로 전직합니다. 몇 번 더 뽑아 보세요.',done:()=>S.run.pulls>=4||S.run.units.some(u=>(u.star||1)>1),manual:1},
 {sel:'#bstart',txt:'준비가 되면 <b>전투 시작</b>! 영웅들이 알아서 싸웁니다. (Space)',done:()=>S.run.round>1||(B&&B.state!=='ready')},
 {sel:'.cshopbtn',txt:'라운드를 이기면 <b>🧊 큐브</b>를 얻습니다. 큐브는 이번 원정에서만 쓰며, 편성 칸 해금·가방 확장·공 추가에 씁니다.',done:()=>S.run.round>2,manual:1},
 {sel:'.cardlist',txt:'3·6·9라운드를 이기면 <b>카드</b>를 1장 고릅니다. 카드 효과는 이번 원정 내내 유지되고, 마우스를 올리면 설명이 보입니다.',done:()=>S.run.round>3,manual:1}];
function tutClear(){const b=$('#tutbox'),r=$('#tutring');if(b)b.style.display='none';if(r)r.style.display='none'}
function tutTick(){if(cur!=='draw'||!S.run||S.tutDone||$('#mroot .mod')||(B&&B.state==='fight'&&S.tut!==3)){tutClear();return}
  S.tut=S.tut||0;while(S.tut<TUT.length&&TUT[S.tut].done()){S.tut++;save()}
  if(S.tut>=TUT.length){S.tutDone=true;save();tutClear();return}
  const st=TUT[S.tut],el=$(st.sel);if(!el){tutClear();return}
  let b=$('#tutbox'),rg=$('#tutring');if(!b){b=document.createElement('div');b.id='tutbox';b.className='tutbox';document.body.appendChild(b);rg=document.createElement('div');rg.id='tutring';rg.className='tutring';document.body.appendChild(rg)}
  const r=el.getBoundingClientRect();rg.style.display='block';rg.style.left=(r.left-6)+'px';rg.style.top=(r.top-6)+'px';rg.style.width=(r.width+12)+'px';rg.style.height=(r.height+12)+'px';
  if(b.dataset.k!==String(S.tut)){sfx('tutorial_pop');b.innerHTML=tr(`${(ASSET.por_miyo_tut||ASSET.por_miyo)?`<img src="${(ASSET.por_miyo_tut||ASSET.por_miyo).url}" alt="" style="float:left;width:56px;margin:-6px 8px 0 -4px">`:''}${ASSET.tut_pointer?`<img src="${ASSET.tut_pointer.url}" alt="" style="float:right;width:34px;margin:-4px -2px 0 6px">`:''}<div class="tt">튜토리얼 ${S.tut+1}/${TUT.length}</div>${st.txt}<div class="row" style="justify-content:flex-end;gap:6px;margin-top:6px">${st.manual?'<button class="btn sm" data-act="tutnext">다음</button>':''}<button class="btn ghost sm" data-act="tutskip">건너뛰기</button></div>`);b.dataset.k=S.tut}
  b.style.fontSize=(13*Math.max(1,UIZ))+'px';b.style.maxWidth=(310*Math.max(1,UIZ))+'px';b.style.display='block';const below=r.bottom+14+b.offsetHeight<innerHeight;b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,r.left))+'px';b.style.top=(below?r.bottom+14:Math.max(8,r.top-b.offsetHeight-14))+'px'}
ACT.tutnext=()=>{S.tut=(S.tut||0)+1;save();const b=$('#tutbox');if(b)b.dataset.k='';tutTick()};
ACT.tutskip=()=>{S.tutDone=true;save();tutClear()};
ACT.tutreset=()=>{S.tut=0;S.tutDone=false;save();toast('튜토리얼을 처음부터 다시 보여 줍니다')};
/* ---------------- 언어 (한국어 / English) ---------------- */

let TRX=null;const TRC=new Map();
function trBuild(){const ks=Object.keys(I18N).filter(k=>k).sort((a,b)=>b.length-a.length);TRX=new RegExp(ks.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g')}
function tr(s){if(typeof S==='undefined'||!S||!S.set||S.set.lang!=='en'||typeof s!=='string'||!/[가-힣]/.test(s))return s;let v=TRC.get(s);if(v!=null)return v;if(!TRX)trBuild();v=s.replace(TRX,m=>I18N[m]);TRC.set(s,v);return v}
function trNode(root){if(!S||!S.set||S.set.lang!=='en'||!root)return;if(root.nodeType===3){if(/[가-힣]/.test(root.nodeValue)){const t=tr(root.nodeValue);if(t!==root.nodeValue)root.nodeValue=t}return}const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);for(const n of ns)if(/[가-힣]/.test(n.nodeValue)){const t=tr(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t}
  const els=root.querySelectorAll?[root,...root.querySelectorAll('[data-tip],[title],[placeholder],[aria-label]')]:[];for(const el of els){if(!el.getAttribute)continue;for(const a of['data-tip','title','placeholder','aria-label']){const v=el.getAttribute(a);if(v&&/[가-힣]/.test(v)){const t=tr(v);if(t!==v)el.setAttribute(a,t)}}}}
new MutationObserver(ms=>{if(!S||!S.set||S.set.lang!=='en')return;for(const m of ms){if(m.type==='characterData')trNode(m.target);else if(m.type==='attributes'){const v=m.target.getAttribute(m.attributeName);if(v&&/[가-힣]/.test(v)){const t=tr(v);if(t!==v)m.target.setAttribute(m.attributeName,t)}}else m.addedNodes.forEach(trNode)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-tip','title','placeholder','aria-label']});
if(typeof CanvasRenderingContext2D!=='undefined'){const P=CanvasRenderingContext2D.prototype,f=P.fillText,st=P.strokeText;P.fillText=function(t,...a){return f.call(this,tr(t),...a)};P.strokeText=function(t,...a){return st.call(this,tr(t),...a)}}
function applyLang(){document.documentElement.lang=S.set.lang==='en'?'en':'ko';TRC.clear();if(typeof R!=='undefined'&&R[cur]&&!$('.dlg'))R[cur]();trNode(document.body)}
/* ---------------- 단계적 기능 공개 ----------------
   1스테이지는 뽑기·합성·배치만. 스테이지를 깰 때마다(S.best) 시스템을 하나씩 엽니다.
   이미 진행한 세이브는 처음 불러올 때 열린 기능을 모두 '본 것'으로 처리해 안내가 몰려 나오지 않게 합니다. */
const FEAT={
 meta:{b:1,ico:'🌳',n:'성장 · 상인 · 직업 도감',d:'원정에서 번 골드로 영구 능력을 올리고 유물을 삽니다.'},
 syn:{b:1,ico:'🔗',n:'시너지',d:'같은 직업을 여러 명 편성하면 추가 효과가 발동합니다. 전장 위쪽 막대에서 확인하세요.'},
 card:{b:1,ico:'🃏',n:'카드',d:'4·7·10라운드를 이기면 카드 3장 중 1장을 고릅니다. 효과는 원정 내내 유지됩니다.'},
 route:{b:2,ico:'🗺️',n:'경로 선택',d:'라운드마다 두 갈래 길 중 하나를 고릅니다. 강한 적 대신 큰 보상, 상인 방문 같은 선택지가 있습니다.'},
 risk:{b:2,ico:'⚠️',n:'위험한 캡슐',d:'이제 캡슐에서 적이나 빈 캡슐이 나올 수 있습니다. 공이 적을 때는 한 번 더 돌릴지 신중하게!'},
 gear:{b:3,ico:'🗡️',n:'장비',d:'캡슐과 적 처치로 장비를 얻습니다. 영웅에게 끌어다 놓거나 자동 버튼으로 장착하세요.'},
 cshop:{b:4,ico:'🧊',n:'큐브 상점',d:'라운드 보상 큐브로 가방 확장, 공 추가, 전직석 등을 삽니다.'},
 stone:{b:4,ico:'💠',n:'전직석',d:'3성 영웅을 짝 없이 바로 전직시킵니다. 라운드 승리와 큐브 상점에서 얻습니다.'}};
function feat(k){const f=FEAT[k];return !f||(S.best||0)>=f.b}
function featNew(){if(!S.featSeen){S.featSeen={};for(const k in FEAT)if(feat(k))S.featSeen[k]=1;save();return[]}return Object.keys(FEAT).filter(k=>feat(k)&&!S.featSeen[k])}
function featNotice(){const ks=featNew();if(!ks.length||$('#mroot .mod'))return;ks.forEach(k=>S.featSeen[k]=1);save();sfx('relic_get');
  openModal(`<h2 class="hd" style="text-align:center;margin:0 0 4px">새 기능이 열렸습니다</h2><div class="col" style="gap:6px;margin:8px 0">${ks.map(k=>{const f=FEAT[k];return`<div class="item" style="display:flex;gap:10px;align-items:center;text-align:left"><span style="font-size:28px;flex:none">${f.ico}</span><div><b>${f.n}</b><div class="dim" style="font-size:12px;margin-top:2px">${f.d}</div></div></div>`}).join('')}</div><button class="btn" style="width:100%" data-act="close">확인</button>`)}
/* 메인 화면에 돌아올 때 새로 열린 기능을 안내 */
{const _m=R.main;R.main=()=>{_m();setTimeout(()=>{if(cur==='main')featNotice()},450)}}
