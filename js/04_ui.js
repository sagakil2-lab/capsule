/* ---------------- 캔버스 유틸 / 페인트 ---------------- */
let UIZ=1;
function fitStage(){const W=innerWidth,H=innerHeight,a=W/H,app=document.getElementById('app'),u=(typeof S!=='undefined'&&S&&S.set&&S.set.ui)||1;
  if(W<820||a<1.15){document.body.classList.remove('stage');app.style.width=app.style.height=app.style.transform=app.style.left=app.style.top='';UIZ=1;return}
  let DW,DH;if(a>=16/9){DH=900/u;DW=Math.min(2100/u,DH*a)}else{DH=900/u;DW=Math.max(1280/u,DH*a);if(DW>DH*a)DH=Math.min(1100/u,DW/a)}
  const z=Math.min(W/DW,H/DH);UIZ=z;document.body.classList.add('stage');
  app.style.width=DW+'px';app.style.height=DH+'px';app.style.transform='scale('+z+')';app.style.left=Math.round((W-DW*z)/2)+'px';app.style.top=Math.round((H-DH*z)/2)+'px'}
function cvSetup(cv,lw,lh){const pe=cv.parentElement,p={width:pe.clientWidth,height:pe.clientHeight},dpr=Math.min(3,(window.devicePixelRatio||1)*UIZ);
  const k=lh?Math.min(p.width/lw,p.height/lh):1,cw=lh?lw*k:p.width,ch=lh?lh*k:p.height;
  cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=Math.max(1,Math.round(cw*dpr));cv.height=Math.max(1,Math.round(ch*dpr));
  const c=cv.getContext('2d'),W=lh?lw:cw,H=lh?lh:ch;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);return{c,W,H}}
function imgBox(im){if(im._bb)return im._bb;try{const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,160/Math.max(w,h)),cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k)),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const g=cv.getContext('2d');g.drawImage(im,0,0,cw,ch);const d=g.getImageData(0,0,cw,ch).data;let x0=cw,y0=ch,x1=-1,y1=-1;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>30){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  im._bb=x1<0?{x:0,y:0,w,h}:{x:x0/k,y:y0/k,w:(x1-x0+1)/k,h:(y1-y0+1)/k}}catch(e){im._bb={x:0,y:0,w:im.naturalWidth,h:im.naturalHeight}}return im._bb}
function cardImg(job,tier,path,job2){if(tier===1&&!job2&&SPRD.spr[job]){const f=SPRD.spr[job].idle[0];return f&&f.im}return heroImg(job,tier,job2,path)}
function drawCardFit(c,W,H,job,tier,path,job2){const im=cardImg(job,tier,path,job2);if(!im||!im.complete||!im.naturalWidth)return false;const b=imgBox(im),k=Math.min(W*.94/b.w,H*.95/b.h),dw=b.w*k,dh=b.h*k;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(W/2,H-4,dw*.32,H*.035,0,0,7);c.fill();c.drawImage(im,b.x,b.y,b.w,b.h,(W-dw)/2,H-2-dh,dw,dh);return true}
function hcv(job,tier,path,w=84,job2=''){return `<canvas data-h="${job},${tier},${path||''},${job2||''}" width="${w*2}" height="${Math.round(w*2.1)}"></canvas>`}
function IC(k,emo){const a=ASSET[k];return a?`<img class="ici" src="${a.url}" alt="">`:emo}
/* 화면 글자 속 이모지를 게임 아이콘 그림으로 바꿉니다. 키가 여럿이면 먼저 있는 그림을 씁니다(새 그림을 넣으면 자동으로 우선 적용). */
const EMO_ICON={'🧊':'icon_cube','🪙':'icon_coin','🪄':'icon_wand','🪨':'trait_iron','💠':'icon_stone','⚔':'icon_stat_attack','❤':'icon_stat_health','🛡':'icon_stat_defense','💨':'icon_stat_speed','💥':'icon_stat_critical','💎':'icon_gem',
 '🏹':'icon_job_archer','🔮':'icon_job_mage','🔭':'icon_job_astro','🍀':'tree_luck','🎁':'shop_daily','🎒':'shop_bag','🎰':['icon_gacha','gacha_machine'],'🧳':['nav_shop','npc_merchant'],
 '🔒':'icon_lock','📖':'nav_story','🌳':'nav_lab','🧙':'nav_jobs','🏠':'nav_main','⚙':'icon_settings','📊':'icon_stats','🏆':'icon_trophy','🌀':'icon_abyss','🔥':'icon_fire','⭐':'icon_star','🌟':'icon_star','👑':'icon_crown','💀':'icon_skull','🚫':'icon_ban','⚡':'icon_bolt','🔗':'nav_hyb','📚':'nav_dex'};
const emoKey=k=>(Array.isArray(k)?k:[k]).find(x=>ASSET[x]);
function emoIcons(root){if(!root)return;for(const[e,k0]of Object.entries(EMO_ICON)){const k=emoKey(k0),a=k&&ASSET[k];if(!a)continue;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())if(w.currentNode.nodeValue.includes(e))ns.push(w.currentNode);
  for(const n of ns){const f=document.createDocumentFragment();n.nodeValue.split(e).forEach((p,i)=>{if(i){p=p.replace(/^️/,'');const im=document.createElement('img');im.className='gi';im.src=a.url;im.alt='';f.appendChild(im)}f.appendChild(document.createTextNode(p))});n.parentNode.replaceChild(f,n)}}}
function goldIcons(root){emoIcons(root);const a=ASSET.icon_gold;if(!a||!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())if(w.currentNode.nodeValue.includes('🏅'))ns.push(w.currentNode);
  for(const n of ns){const f=document.createDocumentFragment();n.nodeValue.split('🏅').forEach((p,i)=>{if(i){const im=document.createElement('img');im.className='gi';im.src=a.url;im.alt='금화';f.appendChild(im)}f.appendChild(document.createTextNode(p))});n.parentNode.replaceChild(f,n)}}
function paintAll(root){goldIcons(root);
  root.querySelectorAll('.hc').forEach(el=>{const g=el.style.getPropertyValue('--gc').trim().toLowerCase();const m={'#9aa6bd':0,'#4aa3ff':1,'#b36bff':2,'#ffb02e':3}[g];if(m!==undefined)el.classList.add('fr'+m)});
  root.querySelectorAll('canvas[data-h]').forEach(cv=>{const[j,t,p,j2]=cv.dataset.h.split(',');const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);if(!drawCardFit(c,cv.width,cv.height,j,+t,p,j2||'')){const s=cv.width/105;drawHeroAuto(c,cv.width/2,cv.height-8,s,j,+t,p,0,0,j2||'',{card:1})}});
  root.querySelectorAll('canvas[data-sp]').forEach(cv=>drawSpeaker(cv,cv.dataset.sp))}
function drawSpeaker(cv,who){const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
  {const pa=ASSET['por_'+who];if(pa&&pa.img.naturalWidth){const im=pa.img,r=Math.min(W*.96/im.naturalWidth,H*.94/im.naturalHeight);c.drawImage(im,(W-im.naturalWidth*r)/2,H-im.naturalHeight*r-4,im.naturalWidth*r,im.naturalHeight*r);return}}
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
window.addEventListener('resize',()=>{fitStage();if(curFit)curFit()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(BGA)BGA.pause()}else if(BGA&&S.set.bgm>0)plA(BGA)});
document.addEventListener('pointerdown',()=>{if(!AU.pre){AU.pre=1;preloadSfx()}if(BGA&&BGA.paused&&!document.hidden&&S.set.bgm>0&&BGA.loop)plA(BGA)},true);
const curBar=()=>`<div class="top">${cur!=='title'?'<button class="chip" data-act="navback" aria-label="뒤로" style="font-weight:900">◀</button>':''}<span class="chip">🪙 ${fmt(S.gold)}</span><span class="sp"></span><button class="chip" data-act="goto" data-to="settings" aria-label="설정">⚙️</button></div>`;
const navBar=on=>{const n=[['jobs','🧙','직업'],['lab','🌳','성장'],['shop','🧳','상인'],['story','📖','스토리'],['main','🏠','메인']].filter(a=>feat('meta')||!['jobs','lab','shop'].includes(a[0]));return`<nav class="bar">${n.map(([k,i,l])=>`<button class="${on===k?'on':''}" data-act="goto" data-to="${k}"><span class="i">${i}</span>${l}</button>`).join('')}</nav>`};
let prevScr='main';
ACT.goto=d=>{sfx('click');if(d.to==='settings')prevScr=cur;go(d.to)};
ACT.navback=()=>{sfx('back');closeModal();if(cur==='main'){go('title');return}go('main')};ACT.close=()=>{sfx('back');closeModal()};

/* ---------------- 타이틀 ---------------- */
R.title=()=>{
  bgm('title');
  const hasSave=S.started;
  V.innerHTML=`<div class="screen title tw"><div class="bgimg" id="tbg"></div><canvas id="cvt"></canvas><div class="ver">v1.0 · 프로토타입</div>
   <div class="logo">${ASSET.logo_emblem?`<img class="emb" src="${ASSET.logo_emblem.url}" alt="">`:''}<div class="ltx"><h1>캡슐 크로니클</h1><div class="sub">별빛 원정대 · 자동전투 캡슐 RPG</div></div></div>
   <div class="tbtns"><button class="btn" data-act="start">${hasSave?'이어하기':'게임 시작'}</button>${hasSave?'<button class="btn ghost" data-act="newgame">새로 시작</button>':''}<button class="btn ghost" data-act="goto" data-to="settings">설정</button></div></div>`;
  {const tb=ASSET.bg_title_wide||ASSET.bg_title;if(tb)$('#tbg').style.backgroundImage=`url(${tb.url})`}
  let ctx,W,H;const fit=()=>{const r=cvSetup($('#cvt'),0,0);ctx=r.c;W=r.W;H=r.H};fit();curFit=fit;
  // 타이틀 배역: [직업, 단계, 계통, x(비율), 바닥y(비율), 크기, 왼쪽을 보는지, 스킬 이펙트]
  const cast=[['priest',7,'A',.095,.865,.9,0,'heal'],['soldier',10,'A',.215,.925,1.06,0,'shieldbash'],['rogue',7,'B',.335,.885,.94,0,'shadow_stab'],
              ['mage',10,'A',.695,.915,1.04,1,'fireball'],['archer',7,'B',.85,.87,.92,1,'arrow_volley']];
  const H0=cast.map((h,i)=>({job:h[0],tier:h[1],path:h[2],x:h[3],y:h[4],s:h[5],left:!!h[6],fx:h[7],st:'idle',t0:0,next:1.4+i*1.15+Math.random()*1.5,ph:Math.random()*6,hop:0}));
  H0.forEach(h=>sprCls(h.job,h.tier,h.path,''));
  const caps=[],sparks=[],flies=Array.from({length:22},()=>({x:Math.random(),y:.72+Math.random()*.25,p:Math.random()*6,v:.2+Math.random()*.6})),tfx=[];
  const CAPC=[['#ff6a8a','#ffd0dc'],['#4aa3ff','#cfe6ff'],['#b36bff','#ead6ff'],['#ffb02e','#fff0c8'],['#52e08a','#d4ffe6']];
  let tt=0,capT=0;
  const frameOf=(h,d)=>{if(h.st==='skl'){const q=Math.min(.999,(tt-h.t0)/.75);return d.skill[Math.floor(q*d.skill.length)]}
    if(h.st==='win')return d.react[1]||d.idle[0];const n=d.idle.length;return d.idle[Math.floor((tt*2.4+h.ph))%n]};
  const drawF=(f,x,y,k,flip,sy)=>{if(!f||!f.im||!f.im.complete||!f.im.naturalWidth)return false;const iw=f.im.naturalWidth/(f.r||1)*k,ih=f.im.naturalHeight/(f.r||1)*k,dx=-SPRD.cw/2*k+f.x*k,dy=-SPRD.base*k+f.y*k;
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.scale(1,sy);ctx.drawImage(f.im,dx,dy,iw,ih);ctx.restore();return true};
  const addFx=(n,x,y,size,dur,flip)=>{if(fxOk(n))tfx.push({n,x,y,size,dur,t:0,flip})};
  anim=(dt)=>{tt+=dt;ctx.clearRect(0,0,W,H);
    // 반짝이는 별
    ctx.fillStyle='#e8f0ff';for(let i=0;i<40;i++){const x=((i*157.3)%1)*W,y=((i*73.7)%1)*H*.32,a=Math.max(0,Math.sin(tt*1.6+i*1.7));ctx.globalAlpha=a*.8;const r=i%5===0?2.2:1.3;ctx.fillRect(x-r/2,y-r/2,r,r)}ctx.globalAlpha=1;
    // 캡슐 분수
    capT-=dt;if(capT<=0){capT=.18+Math.random()*.22;const c=CAPC[Math.floor(Math.random()*CAPC.length)],dir=Math.random()<.5?-1:1;
      caps.push({x:W*.5+rand(-8,8),y:H*.345,vx:dir*rand(50,300),vy:-rand(330,560),r:rand(0,6),vr:rand(-6,6),c,a:1,b:0,s:rand(.8,1.25)})}
    const gy=H*.93;
    for(let i=caps.length-1;i>=0;i--){const k=caps[i];k.vy+=760*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.r+=k.vr*dt;
      if(k.y>gy&&k.vy>0){if(k.b<1){k.b++;k.vy*=-.35;k.vx*=.6;k.y=gy;for(let n=0;n<4;n++)sparks.push({x:k.x,y:gy,vx:rand(-60,60),vy:-rand(40,120),t:0,c:k.c[0]})}else{k.a-=dt*2.5}}
      if(Math.random()<.35)sparks.push({x:k.x,y:k.y,vx:rand(-15,15),vy:rand(-15,15),t:.3,c:k.c[1]});
      if(k.a<=0||k.x<-40||k.x>W+40){caps.splice(i,1);continue}
      ctx.save();ctx.globalAlpha=k.a;ctx.translate(k.x,k.y);ctx.rotate(k.r);const L=13*k.s,R2=6*k.s;
      ctx.shadowColor=k.c[0];ctx.shadowBlur=12;ctx.fillStyle=k.c[0];ctx.beginPath();ctx.arc(-L/2,0,R2,Math.PI/2,Math.PI*1.5);ctx.lineTo(0,-R2);ctx.lineTo(0,R2);ctx.closePath();ctx.fill();
      ctx.fillStyle='#f4f6ff';ctx.beginPath();ctx.arc(L/2,0,R2,-Math.PI/2,Math.PI/2);ctx.lineTo(0,R2);ctx.lineTo(0,-R2);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
      ctx.lineWidth=1.6;ctx.strokeStyle='rgba(20,26,48,.85)';ctx.beginPath();ctx.moveTo(-L/2,-R2);ctx.lineTo(L/2,-R2);ctx.arc(L/2,0,R2,-Math.PI/2,Math.PI/2);ctx.lineTo(-L/2,R2);ctx.arc(-L/2,0,R2,Math.PI/2,Math.PI*1.5);ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(-L/2,-R2*.55,L*.7,R2*.3);ctx.restore()}
    // 반딧불
    for(const f of flies){const x=(f.x+Math.sin(tt*f.v+f.p)*.02)*W,y=(f.y+Math.sin(tt*f.v*1.7+f.p)*.015)*H,a=.35+.65*Math.max(0,Math.sin(tt*2*f.v+f.p));ctx.globalAlpha=a;ctx.fillStyle='#bfffd8';ctx.shadowColor='#7dffb0';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill()}
    ctx.shadowBlur=0;ctx.globalAlpha=1;
    // 영웅들
    const base=H*.255/180;
    for(const h of H0){const d=sprCls(h.job,h.tier,h.path,'');if(!d)continue;
      if(h.st==='idle'&&tt>=h.next){h.st=Math.random()<.68?'skl':'win';h.t0=tt;h.fired=0;if(h.st==='win')h.hop=1}
      if(h.st==='skl'&&!h.fired&&tt-h.t0>.38){h.fired=1;const k=base*h.s,hx=W*h.x,hy=H*h.y,dir=h.left?-1:1;
        if(h.fx==='heal'){addFx('heal',hx,hy-90*k,150*k,.9)}else if(h.fx==='fireball'){addFx('fireball',hx+dir*150*k,hy-150*k,170*k,.75,h.left)}
        else if(h.fx==='arrow_volley'){addFx('arrow_volley',hx+dir*170*k,hy-160*k,200*k,.7,h.left)}else if(h.fx==='shieldbash'){addFx('shieldbash',hx+dir*70*k,hy-70*k,150*k,.55,h.left)}
        else addFx('shadow_stab',hx+dir*80*k,hy-80*k,150*k,.5,h.left)}
      if(h.st!=='idle'&&tt-h.t0>(h.st==='skl'?1.05:1.5)){h.st='idle';h.next=tt+3.5+Math.random()*4.5}
      const k=base*h.s,hx=W*h.x,hop=h.st==='win'?Math.max(0,Math.sin(Math.min(1,(tt-h.t0)/.45)*Math.PI))*22*k:0,hy=H*h.y-hop,breathe=h.st==='idle'?1+Math.sin(tt*2.6+h.ph)*.012:1;
      ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(hx,H*h.y,44*k*(1-hop/(80*k)),11*k,0,0,7);ctx.fill();
      const f=frameOf(h,d),flip=(h.left?1:0)^((f&&f.s&&d.fl&&(f.s==='1'?d.fl.m:f.s==='2'?d.fl.a:d.fl.r))?1:0);drawF(f,hx,hy,k,flip,breathe)}
    // 이펙트
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=tfx.length-1;i>=0;i--){const e=tfx[i];e.t+=dt;if(e.t>=e.dur){tfx.splice(i,1);continue}const fr=FXD[e.n].im,im=fr[Math.min(fr.length-1,Math.floor(e.t/e.dur*fr.length))],w=e.size,h=w*im.naturalHeight/im.naturalWidth;
      ctx.save();ctx.translate(e.x,e.y);if(e.flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()}
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.t+=dt;if(p.t>.8){sparks.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;ctx.globalAlpha=1-p.t/.8;ctx.fillStyle=p.c;ctx.fillRect(p.x-1.5,p.y-1.5,3,3)}
    ctx.restore();ctx.globalAlpha=1}};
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
  bgm('menu');S.sel=clamp(S.sel,1,S.best>=CFG.stages?S.best+1:Math.min(CFG.stages,S.best+1));const st=S.sel,th=themeOf(st),r=S.run&&S.run.stage===st?S.run:null;
  V.innerHTML=`<div class="screen">${curBar()}<div class="mainwrap">
   <div class="mleft">
    <div class="panel"><div class="dim" style="font-size:12px">${th.n} · 권장 전투력 ${fmt(recPower(st))}</div><div class="hd" style="font-size:24px">STAGE ${st} <span style="font-size:16px">${stageName(st)}</span></div><div class="dim" style="font-size:12px">보스 ${bossName(st)}${r?' · 원정 진행 중 · ROUND '+r.round+'/10':''}</div></div>
    <div class="stgrid">${Array.from({length:CFG.stages},(_,i)=>{const n=i+1,lock=n>S.best+1;return`<button class="stg ${n===st?'on':''} ${n<=S.best?'clr':''}" data-act="stgo" data-n="${n}" ${lock?'disabled':''} data-tip="${lock?'이전 스테이지를 클리어하면 열립니다':'<b>STAGE '+n+'</b><br>'+themeOf(n).n+' · '+stageName(n)}">${n}</button>`}).join('')}</div>
    ${S.best>=CFG.stages?`<div class="abyssrow"><button class="btn ghost sm" data-act="stg" data-d="-1" ${st<=31?'disabled':''}>◀</button><button class="abyssb ${st>30?'on':''}" data-act="stgo" data-n="${st>30?st:S.best+1}" data-tip="${qa('<b>심연 원정</b><br>30스테이지 이후 끝없이 이어지는 도전. 3층마다 첫 돌파 시 유물, 적은 층마다 강해집니다.')}">🌀 심연 ${(st>30?st:S.best+1)-30}층 <span class="dim" style="font-size:10px">최고 ${Math.max(0,S.best-30)}층</span></button><button class="btn ghost sm" data-act="stg" data-d="1" ${st>S.best?'disabled':''}>▶</button></div>`:''}
    <button class="btn big" style="width:100%" data-act="sortie">${r?'⚔️ 이어하기':'⚔️ 출격'}</button>
    <div class="grid2">${feat('meta')?'<button class="btn ghost" data-act="goto" data-to="lab">🌳 성장</button>':''}<button class="btn ghost" data-act="goto" data-to="story" ${feat('meta')?'':'style="grid-column:1/-1"'}>📖 스토리</button></div>
   </div>
   <div class="mright"><div class="cvwrap"><canvas id="cvm"></canvas></div></div>
  </div>${navBar('main')}</div>`;
  let ctx;const MWm=640;let MHm=360;const fit=()=>{const p=$('#cvm').parentElement;MHm=Math.round(MWm*Math.max(.35,Math.min(1,p.clientHeight/Math.max(1,p.clientWidth))));ctx=cvSetup($('#cvm'),MWm,MHm).c};fit();curFit=fit;
  const gy=()=>MHm*.78,lay=r?squadLayout(r.units.filter(u=>u.pos==='f'),[400,330,260],[[0],[-35,35],[-55,0,55]]):[];let tt=0;
  anim=(dt)=>{tt+=dt;ctx.clearRect(0,0,MWm,MHm);drawBgScene(ctx,th,tt,MWm,MHm,ASSET.bg_main_wide?'bg_main_wide':'bg_main');
    [...lay].sort((a,b)=>a.y-b.y).forEach((p,i)=>drawHeroAuto(ctx,p.x,gy()+p.y,1.05*MHm/360,p.u.job,p.u.tier,p.u.path,tt+i,0,p.u.job2));
    {const bu={boss:true,bi:thIdx(st)+1,kind:'boss',sc:1.25*MHm/360,ph:0,anim:'',animT:9,stun:0,hitT:0,moving:false,dead:false};const bx=MWm*.8,by=gy()+6;
      if(st>S.best){ctx.save();ctx.globalAlpha=.9;drawEnemySpr(ctx,bu,bx,by,tt);ctx.restore()}else drawEnemySpr(ctx,bu,bx,by,tt);
      ctx.fillStyle='#fff';ctx.font='900 13px "Noto Sans KR","Noto Color Emoji",sans-serif';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillText('BOSS · '+bossName(st),bx,by+24);ctx.shadowBlur=0}
    if(!lay.length){const mc=ASSET.main_capsules;if(mc&&mc.img.naturalWidth){const h=MHm*.25,w=h*mc.img.naturalWidth/mc.img.naturalHeight,y=gy()-h+10+Math.sin(tt*1.6)*3;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(MWm*.36,gy()+10,w*.42,9,0,0,7);ctx.fill();ctx.drawImage(mc.img,MWm*.36-w/2,y,w,h)}
      ctx.fillStyle='#fff';ctx.font='900 15px "Noto Sans KR","Noto Color Emoji",sans-serif';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillText('캡슐을 돌려 영웅을 깨우세요',MWm*.36,gy()+45);ctx.shadowBlur=0}}};
ACT.stgo=d=>{S.sel=+d.n;save();sfx('click');R.main()};
ACT.stg=d=>{sfx('click');S.sel+=+d.d;save();R.main()};
ACT.sortie=()=>{const st=S.sel,k='c'+Math.floor((st-1)/3),first=(st-1)%3===0&&!S.seen[k];
  const begin=()=>{if(!S.run||S.run.stage!==st)startRun(st);go('draw')};
  const next=()=>{if(S.run&&S.run.stage!==st)confirmBox('진행 중인 STAGE '+S.run.stage+' 원정이 사라집니다.<br>새로 시작할까요?',begin,'새로 시작');else begin()};
  if(first)playStory(k,next);else next()};
