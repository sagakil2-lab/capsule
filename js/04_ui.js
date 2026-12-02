/* ---------------- 캔버스 유틸 / 페인트 ---------------- */
function cvSetup(cv,lw,lh){const p=cv.parentElement.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
  const k=lh?Math.min(p.width/lw,p.height/lh):1,cw=lh?lw*k:p.width,ch=lh?lh*k:p.height;
  cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=Math.max(1,Math.round(cw*dpr));cv.height=Math.max(1,Math.round(ch*dpr));
  const c=cv.getContext('2d'),W=lh?lw:cw,H=lh?lh:ch;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);return{c,W,H}}
function hcv(job,tier,path,w=84,job2=''){return `<canvas data-h="${job},${tier},${path||''},${job2||''}" width="${w*2}" height="${Math.round(w*2.1)}"></canvas>`}
function IC(k,emo){const a=ASSET[k];return a?`<img class="ici" src="${a.url}" alt="">`:emo}
const EMO_ICON={'🧊':'icon_cube','🪙':'icon_coin'};
function emoIcons(root){if(!root)return;for(const[e,k]of Object.entries(EMO_ICON)){const a=ASSET[k];if(!a)continue;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())if(w.currentNode.nodeValue.includes(e))ns.push(w.currentNode);
  for(const n of ns){const f=document.createDocumentFragment();n.nodeValue.split(e).forEach((p,i)=>{if(i){const im=document.createElement('img');im.className='gi';im.src=a.url;im.alt='';f.appendChild(im)}f.appendChild(document.createTextNode(p))});n.parentNode.replaceChild(f,n)}}}
function goldIcons(root){emoIcons(root);const a=ASSET.icon_gold;if(!a||!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())if(w.currentNode.nodeValue.includes('🏅'))ns.push(w.currentNode);
  for(const n of ns){const f=document.createDocumentFragment();n.nodeValue.split('🏅').forEach((p,i)=>{if(i){const im=document.createElement('img');im.className='gi';im.src=a.url;im.alt='금화';f.appendChild(im)}f.appendChild(document.createTextNode(p))});n.parentNode.replaceChild(f,n)}}
function paintAll(root){goldIcons(root);
  root.querySelectorAll('.hc').forEach(el=>{const g=el.style.getPropertyValue('--gc').trim().toLowerCase();const m={'#9aa6bd':0,'#4aa3ff':1,'#b36bff':2,'#ffb02e':3}[g];if(m!==undefined)el.classList.add('fr'+m)});
  root.querySelectorAll('canvas[data-h]').forEach(cv=>{const[j,t,p,j2]=cv.dataset.h.split(',');const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);const s=cv.width/105;drawHeroAuto(c,cv.width/2,cv.height-8,s,j,+t,p,0,0,j2||'',{card:1})});
  root.querySelectorAll('canvas[data-sp]').forEach(cv=>drawSpeaker(cv,cv.dataset.sp))}
function drawSpeaker(cv,who){const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
  if(who==='akira'&&PORT.soldier&&PORT.soldier.complete&&PORT.soldier.naturalWidth){const im=PORT.soldier,r=Math.min(W*.92/im.naturalWidth,H*.86/im.naturalHeight);c.drawImage(im,(W-im.naturalWidth*r)/2,H-im.naturalHeight*r-8,im.naturalWidth*r,im.naturalHeight*r);return}
  c.save();c.translate(W/2,H-10);const s=H/92;c.scale(s,s);
  if(who==='akira'){drawHeroAuto(c,0,0,1,'soldier',1,'',0,0)}
  else if(who==='miyo'){c.lineJoin='round';c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,0,24,6,0,0,7);c.fill();c.beginPath();c.arc(0,-38,30,Math.PI,0);FS(c,'#ffd9ec');c.beginPath();c.arc(0,-38,30,0,Math.PI);FS(c,'#ff8fb8');
    c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-12,-56,6,3,-.6,0,7);c.fill();for(const x of[-9,9]){c.fillStyle='#1d2238';c.beginPath();c.ellipse(x,-38,3,4,0,0,7);c.fill()}
    c.strokeStyle='#1d2238';c.lineWidth=2;c.beginPath();c.arc(0,-31,4,.1,Math.PI-.1);c.stroke();circ(c,0,-72,5,'#ffd36b',1.6)}
  else if(who==='nox'){const g=c.createRadialGradient(0,-48,4,0,-48,60);g.addColorStop(0,'#c08aff88');g.addColorStop(1,'#c08aff00');c.fillStyle=g;c.beginPath();c.arc(0,-48,60,0,7);c.fill();
    c.lineJoin='round';c.beginPath();c.arc(0,-46,32,0,7);FS(c,'#1a1030');for(let i=0;i<8;i++){const a=i/8*6.283;c.beginPath();c.moveTo(Math.cos(a-.2)*30,-46+Math.sin(a-.2)*30);c.lineTo(Math.cos(a)*46,-46+Math.sin(a)*46);c.lineTo(Math.cos(a+.2)*30,-46+Math.sin(a+.2)*30);c.closePath();FS(c,'#2a1850',1.6)}
    c.fillStyle='#ff4a6a';c.beginPath();c.ellipse(0,-46,13,8,0,0,7);c.fill();c.fillStyle='#160a24';c.beginPath();c.ellipse(0,-46,3.4,8,0,0,7);c.fill()}
  else{const g=c.createRadialGradient(0,-48,4,0,-48,50);g.addColorStop(0,'#ffd36b99');g.addColorStop(1,'#ffd36b00');c.fillStyle=g;c.beginPath();c.arc(0,-48,50,0,7);c.fill();
    c.beginPath();for(let i=0;i<10;i++){const a=-1.57+i*.628,r=i%2?12:30;c.lineTo(Math.cos(a)*r,-48+Math.sin(a)*r)}c.closePath();FS(c,'#ffd36b',2)}
  c.restore()}

/* ---------------- UI 공통 ---------------- */
const V=$('#view');let cur='title',anim=null,curFit=null;
const R={},ACT={};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.i);toast.i=setTimeout(()=>t.classList.remove('on'),1800)}
function openModal(html,cls='',center=false){closeModal();const m=document.createElement('div');m.className='mod'+(center?' center':'');m.innerHTML=`<div class="sheet ${cls}">${html}</div>`;
  m.addEventListener('click',e=>{if(e.target===m&&!m.dataset.lock)closeModal()});$('#mroot').appendChild(m);paintAll(m);return m}
function closeModal(){$('#mroot').innerHTML=''}
function confirmBox(msg,yes,label='확인'){openModal(`<p style="margin:6px 0 14px;font-size:15px;line-height:1.55;text-align:center">${msg}</p><div class="row"><button class="btn ghost" style="flex:1" data-act="close">취소</button><button class="btn red" style="flex:1" id="cy">${label}</button></div>`,'mid',true);$('#cy').onclick=()=>{closeModal();yes()}}
function go(name,arg){document.body.classList.add('wide');TIPH();if(typeof tutClear==='function')tutClear();cur=name;anim=null;curFit=null;closeModal();R[name](arg)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;au();const f=ACT[el.dataset.act];if(f)f(el.dataset,el)});
document.addEventListener('input',e=>{const el=e.target.closest('[data-set]');if(!el)return;const k=el.dataset.set;S.set[k]=el.type==='range'?+el.value:el.value;applyVol();save()});
window.addEventListener('resize',()=>{if(curFit)curFit()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(BGA)BGA.pause()}else if(BGA&&S.set.bgm>0)plA(BGA)});
document.addEventListener('pointerdown',()=>{if(!AU.pre){AU.pre=1;preloadSfx()}if(BGA&&BGA.paused&&!document.hidden&&S.set.bgm>0&&BGA.loop)plA(BGA)},true);
const curBar=()=>`<div class="top">${cur!=='title'?'<button class="chip" data-act="navback" aria-label="뒤로" style="font-weight:900">◀</button>':''}<span class="chip">🪙 ${fmt(S.gold)}</span><span class="sp"></span><button class="chip" data-act="goto" data-to="settings" aria-label="설정">⚙️</button></div>`;
const navBar=on=>{const n=[['jobs','🧙','직업'],['gear','⚔️','장비'],['lab','🌳','성장'],['shop','🧳','상인'],['story','📖','스토리'],['main','🏠','메인']];return`<nav class="bar">${n.map(([k,i,l])=>`<button class="${on===k?'on':''}" data-act="goto" data-to="${k}"><span class="i">${i}</span>${l}</button>`).join('')}</nav>`};
let prevScr='main';
ACT.goto=d=>{sfx('click');if(d.to==='settings')prevScr=cur;go(d.to)};
ACT.navback=()=>{sfx('back');closeModal();if(cur==='main'){go('title');return}go('main')};ACT.close=()=>{sfx('back');closeModal()};

/* ---------------- 타이틀 ---------------- */
R.title=()=>{
  bgm('title');
  const hasSave=S.started;
  V.innerHTML=`<div class="screen title"><div class="bgimg" id="tbg"></div><canvas id="cvt"></canvas><div class="ver">v1.0 · 프로토타입</div>
   <div class="logo">${ASSET.logo_emblem?`<img class="emb" src="${ASSET.logo_emblem.url}" alt="">`:''}<div class="sub">별빛 원정대 · 자동전투 캡슐 RPG</div><h1>캡슐<br>크로니클</h1></div>
   <div class="tbtns"><button class="btn" data-act="start">${hasSave?'이어하기':'게임 시작'}</button>${hasSave?'<button class="btn ghost" data-act="newgame">새로 시작</button>':''}<button class="btn ghost" data-act="goto" data-to="settings">설정</button></div></div>`;
  {const tb=ASSET.bg_title_wide||ASSET.bg_title;if(tb)$('#tbg').style.backgroundImage=`url(${tb.url})`}
  let ctx,W,H;const fit=()=>{const r=cvSetup($('#cvt'),0,0);ctx=r.c;W=r.W;H=r.H};fit();curFit=fit;
  const stars=Array.from({length:70},(_,i)=>({x:Math.random(),y:Math.random(),s:rand(.5,2),p:rand(0,6)}));
  const caps=Array.from({length:7},(_,i)=>({x:Math.random(),y:Math.random(),v:rand(.02,.05),p:rand(0,6),c:['#ff8fb8','#7fb2ff','#ffd36b','#8affc0'][i%4]}));
  const cast=[['soldier',10,'A'],['archer',7,'B'],['priest',4,'A'],['mage',7,'A'],['rogue',10,'B']];
  let tt=0;anim=(dt)=>{tt+=dt;if(ASSET.bg_title)ctx.clearRect(0,0,W,H);else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#060a1c');g.addColorStop(.6,'#122350');g.addColorStop(1,'#1d3a7a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    if(!ASSET.bg_title){for(const s of stars){ctx.globalAlpha=.3+.7*Math.abs(Math.sin(tt*1.2+s.p));ctx.fillStyle='#cfe0ff';ctx.fillRect(s.x*W,s.y*H*.8,s.s,s.s)}ctx.globalAlpha=1;
      for(const k of caps){k.y-=k.v*dt;if(k.y<-.1)k.y=1.1;const x=k.x*W+Math.sin(tt+k.p)*14,y=k.y*H;ctx.fillStyle=k.c;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.4;ctx.fillRect(x-7,y-1,14,2)}ctx.globalAlpha=1}
    const sc=Math.min(1.9,W/230);const base=Math.min(H*.6,H-250);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,base+4,W,H);
    cast.forEach((h,i)=>{const x=W*(.12+i*.19),y=base+(i%2?10:-4);drawHeroAuto(ctx,x,y,sc*(i===0?1.1:1),h[0],h[1],h[2],tt+i,0)})}};
ACT.start=()=>{sfx('ok');bgm('menu');if(S.started)go('main');else newGame()};
ACT.newgame=()=>confirmBox('저장된 데이터가 모두 사라집니다.<br>정말 새로 시작할까요?',()=>{try{localStorage.removeItem(KEY)}catch(e){}const set=S.set;S=defaults();S.set=set;newGame()},'새로 시작');
function newGame(){S.started=true;S.seen.prologue=1;save();playStory('prologue',()=>go('main'))}

/* ---------------- 스토리 ---------------- */
function playStory(key,done){const st=STORY[key];if(!st){done&&done();return}if(!(key==='epi'&&jingle('jingle_ending')))bgm('story');
  const ov=document.createElement('div');ov.className='dlg';ov.innerHTML=`<div class="ttl">${st.t}</div><button class="skip" id="dsk">건너뛰기</button><div class="pt"><canvas id="dpt" width="260" height="320" style="height:min(46vh,320px);width:auto"></canvas></div><div class="box" id="dbx"><div class="who" id="dwho"></div><div class="tx" id="dtx"></div></div>`;
  $('#app').appendChild(ov);let i=0,ch=0,timer=0,full='';
  const finish=()=>{clearInterval(timer);ov.remove();S.seen[key]=1;save();done&&done()};
  const show=()=>{const[w,tx]=st.l[i];const sp=SP[w];$('#dwho',ov).textContent=sp.n;$('#dwho',ov).style.color=sp.c;full=tx;ch=0;$('#dtx',ov).textContent='';clearInterval(timer);
    const cv=$('#dpt',ov);cv.dataset.sp=w;drawSpeaker(cv,w);timer=setInterval(()=>{ch++;$('#dtx',ov).textContent=full.slice(0,ch);if(ch%3===0)tone(500+Math.random()*80,.03,'square',.04);if(ch>=full.length)clearInterval(timer)},28)};
  $('#dbx',ov).onclick=()=>{if(ch<full.length){clearInterval(timer);ch=full.length;$('#dtx',ov).textContent=full;return}sfx('click');i++;if(i>=st.l.length)finish();else show()};
  $('#dsk',ov).onclick=e=>{e.stopPropagation();finish()};show()}
R.story=()=>{
  const rows=[['prologue','프롤로그 · 잠든 별의 캡슐',true]];for(let i=0;i<10;i++)rows.push(['c'+i,STORY['c'+i].t,S.best>=i*3||(i===0)||S.seen['c'+i]]);rows.push(['epi','에필로그 · 돌아온 별빛',S.best>=CFG.stages||S.seen.epi]);
  V.innerHTML=`<div class="screen">${curBar()}<div class="body"><h2 class="hd">스토리</h2><div class="col">${rows.map(([k,t,ok])=>`<button class="item ${ok?'':'off'}" style="${ok?'':'opacity:.45;pointer-events:none'}" data-act="story" data-k="${k}"><span class="ic">${ok?'📖':'🔒'}</span><span class="tx"><b>${t}</b><br><span class="dim">${ok?'다시 보기':'스테이지를 진행하면 열립니다'}</span></span></button>`).join('')}</div></div>${navBar('story')}</div>`};
ACT.story=d=>{sfx('click');playStory(d.k)};

/* ---------------- 메인 ---------------- */
function squadLayout(arr,xs0,ysS){const fj=u=>u.job==='soldier'||u.job==='rogue',cols=[[],[],[]];
  arr.filter(fj).forEach(u=>{(cols[0].length<3?cols[0]:cols[1].length<3?cols[1]:cols[2]).push(u)});
  arr.filter(u=>!fj(u)).forEach(u=>{(cols[2].length<3?cols[2]:cols[1].length<3?cols[1]:cols[0]).push(u)});
  const xs=xs0||[170,114,58],out=[];cols.forEach((a,ci)=>{const ys=ysS?ysS[a.length-1]:a.length===1?[255]:a.length===2?[215,295]:[180,255,330];a.forEach((u,i)=>out.push({u,x:xs[ci],y:ys[i]}))});return out}
R.main=()=>{
  bgm('menu');S.sel=clamp(S.sel,1,Math.min(CFG.stages,S.best+1));const st=S.sel,th=themeOf(st),r=S.run&&S.run.stage===st?S.run:null;
  V.innerHTML=`<div class="screen">${curBar()}<div class="mainwrap">
   <div class="mleft">
    <div class="panel"><div class="dim" style="font-size:12px">${th.n} · 권장 전투력 ${fmt(recPower(st))}</div><div class="hd" style="font-size:24px">STAGE ${st} <span style="font-size:16px">${stageName(st)}</span></div><div class="dim" style="font-size:12px">보스 ${bossName(st)} · ${r?'원정 진행 중 · ROUND '+r.round+'/10':'편성 4칸으로 시작 · 금화로 캡슐 소환'}</div></div>
    <div class="stgrid">${Array.from({length:CFG.stages},(_,i)=>{const n=i+1,lock=n>S.best+1;return`<button class="stg ${n===st?'on':''} ${n<=S.best?'clr':''}" data-act="stgo" data-n="${n}" ${lock?'disabled':''} data-tip="${lock?'이전 스테이지를 클리어하면 열립니다':'<b>STAGE '+n+'</b><br>'+themeOf(n).n+' · '+stageName(n)}">${n}</button>`}).join('')}</div>
    <button class="btn big" style="width:100%" data-act="sortie">${r?'⚔️ 이어하기':'⚔️ 출격'}</button>
    <div class="grid2"><button class="btn ghost" data-act="goto" data-to="lab">🌳 성장</button><button class="btn ghost" data-act="goto" data-to="story">📖 스토리</button></div>
   </div>
   <div class="mright"><div class="cvwrap"><canvas id="cvm"></canvas></div></div>
  </div>${navBar('main')}</div>`;
  let ctx;const MWm=640,MHm=360;const fit=()=>{ctx=cvSetup($('#cvm'),MWm,MHm).c};fit();curFit=fit;
  const lay=r?squadLayout(r.units.filter(u=>u.pos==='f'),[400,330,260],[[250],[215,285],[195,250,305]]):[];let tt=0;
  anim=(dt)=>{tt+=dt;ctx.clearRect(0,0,MWm,MHm);drawBgScene(ctx,th,tt,MWm,MHm,ASSET.bg_main_wide?'bg_main_wide':'bg_main');
    [...lay].sort((a,b)=>a.y-b.y).forEach((p,i)=>drawHeroAuto(ctx,p.x,p.y,1.05,p.u.job,p.u.tier,p.u.path,tt+i,0,p.u.job2));
    if(!lay.length){['#ff8fb8','#7fb2ff','#ffd36b'].forEach((c,i)=>{const x=230+i*90,y=250+Math.sin(tt*2+i)*8;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.fill();ctx.strokeStyle='#141a30';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(x-24,y-2,48,4)});
      ctx.fillStyle='#fff';ctx.font='900 16px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.fillText('캡슐을 돌려 영웅을 깨우세요',MWm/2,330)}}};
ACT.stgo=d=>{S.sel=+d.n;save();sfx('click');R.main()};
ACT.stg=d=>{sfx('click');S.sel+=+d.d;save();R.main()};
ACT.sortie=()=>{const st=S.sel,k='c'+Math.floor((st-1)/3),first=(st-1)%3===0&&!S.seen[k];
  const begin=()=>{if(!S.run||S.run.stage!==st)startRun(st);go('draw')};
  const next=()=>{if(S.run&&S.run.stage!==st)confirmBox('진행 중인 STAGE '+S.run.stage+' 원정이 사라집니다.<br>새로 시작할까요?',begin,'새로 시작');else begin()};
  if(first)playStory(k,next);else next()};
