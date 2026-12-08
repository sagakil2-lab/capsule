/* ---------------- 아트(절차적 치비 스프라이트) ---------------- */
const OUT='#141a30';
const JCOL={soldier:{a:'#c9d3e6',a2:'#8a97b5',t:'#3f78d8',hair:'#243a7a'},archer:{a:'#86c77a',a2:'#4a8a4a',t:'#e3c35a',hair:'#8a5a2a'},
 mage:{a:'#a68be0',a2:'#6a4fb0',t:'#ffd86b',hair:'#dfe3ff'},priest:{a:'#f4f1e6',a2:'#cfc9b0',t:'#ffcf5a',hair:'#e8b96a'},rogue:{a:'#515670',a2:'#303449',t:'#e0484f',hair:'#b9bfd6'},astro:{a:'#3b4a8f',a2:'#24306a',t:'#ffd86b',hair:'#cfe6ff'}};
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function FS(c,fill,lw=2){c.fillStyle=fill;c.fill();c.lineWidth=lw;c.strokeStyle=OUT;c.stroke()}
function circ(c,x,y,r,fill,lw){c.beginPath();c.arc(x,y,r,0,7);FS(c,fill,lw)}
function drawHeroProc(c,job,tier,path,t,sw,job2){
  const wj=job2||job,K=job2?Object.assign({},JCOL[job],{t:JCOL[job2].t,hair:JCOL[job2].hair}):JCOL[job],bob=Math.sin(t*5)*1.2,acc=path==='A'?'#ffd36b':path==='B'?'#6fe0ff':K.t;
  c.lineJoin='round';c.lineCap='round';
  c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(0,0,17,5,0,0,7);c.fill();
  if(job2){c.strokeStyle=JCOL[job2].t;c.lineWidth=2.5;c.beginPath();c.ellipse(0,0,21,7,0,0,7);c.stroke()}
  if(tier>=7){const g=c.createRadialGradient(0,-32,4,0,-32,46);g.addColorStop(0,acc+'77');g.addColorStop(1,acc+'00');c.fillStyle=g;c.beginPath();c.arc(0,-32,46,0,7);c.fill()}
  if(tier>=10)for(const s of[-1,1]){c.beginPath();c.moveTo(s*8,-34+bob);c.quadraticCurveTo(s*42,-72+bob,s*36,-16+bob);c.quadraticCurveTo(s*22,-28+bob,s*8,-24+bob);c.closePath();FS(c,'#f4fbff')}
  if(tier>=4){c.beginPath();c.moveTo(-10,-34+bob);c.lineTo(10,-34+bob);c.lineTo(15+Math.sin(t*3)*2,-6);c.lineTo(-15+Math.sin(t*3)*2,-6);c.closePath();FS(c,K.t)}
  for(const x of[-9,2]){rr(c,x,-14,7,14,3);FS(c,K.a2)}
  rr(c,-12,-35+bob,24,22,7);FS(c,K.a);
  rr(c,-12,-21+bob,24,4,1);FS(c,'#7a5230',1.5);
  circ(c,0,-28+bob,4.6,K.t,1.5);
  if(job==='priest'){c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();c.moveTo(0,-31+bob);c.lineTo(0,-25+bob);c.moveTo(-3,-28+bob);c.lineTo(3,-28+bob);c.stroke()}
  if(tier>=2){circ(c,-12,-33+bob,4.6,acc,1.5);circ(c,12,-33+bob,4.6,acc,1.5)}
  // 왼팔 + 방패
  circ(c,-14,-24+bob,4.5,K.a);
  if(job==='soldier'){c.beginPath();c.ellipse(-18,-23+bob,7,10,0,0,7);FS(c,K.t);if(path==='A'){c.strokeStyle='#ffd36b';c.lineWidth=2;c.stroke()}}
  // 오른팔 + 무기
  c.save();c.translate(13,-24+bob);c.rotate(.3+(sw||0)*1.5);
  if(wj==='soldier'){if(tier>=4){const g=c.createRadialGradient(0,-20,2,0,-20,26);g.addColorStop(0,'#9fe3ff99');g.addColorStop(1,'#9fe3ff00');c.fillStyle=g;c.beginPath();c.arc(0,-20,26,0,7);c.fill()}
    rr(c,-2.5,-38,5,34,2);FS(c,'#e4f6ff',1.8);rr(c,-8,-6,16,4,2);FS(c,'#f0c050',1.5)}
  else if(wj==='archer'){c.strokeStyle=OUT;c.lineWidth=5;c.beginPath();c.arc(5,-8,17,-1.25,1.25);c.stroke();c.strokeStyle='#a8743a';c.lineWidth=3;c.beginPath();c.arc(5,-8,17,-1.25,1.25);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.moveTo(5+17*Math.cos(-1.25),-8+17*Math.sin(-1.25));c.lineTo(5+17*Math.cos(1.25),-8+17*Math.sin(1.25));c.stroke()}
  else if(wj==='mage'){rr(c,-1.8,-42,3.6,48,1.5);FS(c,'#8a5a2a',1.6);circ(c,0,-45,5.5,K.t,1.6);if(tier>=4){c.strokeStyle=acc;c.lineWidth=1.5;c.beginPath();c.arc(0,-45,9,0,7);c.stroke()}}
  else if(wj==='priest'){rr(c,-1.8,-40,3.6,46,1.5);FS(c,'#e0b040',1.6);rr(c,-6,-46,12,3.4,1.5);FS(c,'#ffe27a',1.4);rr(c,-1.8,-52,3.6,14,1.5);FS(c,'#ffe27a',1.4)}
  else{rr(c,-2,-22,4,22,1.5);FS(c,'#dfe6f2',1.6);rr(c,-5,-3,10,3,1.2);FS(c,'#e0484f',1.3)}
  c.restore();
  if(wj==='rogue'){c.save();c.translate(-14,-24+bob);c.rotate(.5);rr(c,-2,-20,4,20,1.5);FS(c,'#dfe6f2',1.6);c.restore()}
  // 머리
  const hy=-47+bob;
  if(job==='archer'||job==='mage'||job==='rogue'||job==='priest'){rr(c,-16,hy-3,5,12,2);FS(c,K.hair,1.5);rr(c,11,hy-3,5,12,2);FS(c,K.hair,1.5)}
  circ(c,0,hy,15,'#f9dcc0');
  c.fillStyle='#1d2238';for(const x of[-5.5,5.5]){c.beginPath();c.ellipse(x,hy+1.5,2.3,3,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+.8,hy+.5,.9,0,7);c.fill();c.fillStyle='#1d2238'}
  c.fillStyle='rgba(255,120,120,.35)';for(const x of[-9,9]){c.beginPath();c.ellipse(x,hy+6,2.6,1.6,0,0,7);c.fill()}
  // 머리 장식
  if(job==='soldier'){c.beginPath();c.arc(0,hy-1,16.5,Math.PI,0);c.lineTo(16.5,hy+2);c.lineTo(-16.5,hy+2);c.closePath();FS(c,'#d5dded');rr(c,-12,hy-2,24,5,2);FS(c,'#3b4666',1.4);
    rr(c,-16.5,hy-3,5,15,2);FS(c,K.hair,1.4);
    c.beginPath();c.moveTo(-6,hy-16);c.quadraticCurveTo(-26,hy-30+Math.sin(t*4)*2,-20,hy-4);c.quadraticCurveTo(-14,hy-16,-6,hy-16);FS(c,tier>=4?'#ffd36b':'#3a6fe0',1.6)}
  else if(job==='archer'){c.beginPath();c.arc(0,hy-2,16.5,Math.PI,0);c.lineTo(20,hy-3);c.lineTo(-16.5,hy-3);c.closePath();FS(c,K.a2);c.beginPath();c.moveTo(8,hy-14);c.quadraticCurveTo(24,hy-30,26,hy-14);c.quadraticCurveTo(18,hy-16,8,hy-14);FS(c,'#fff',1.2)}
  else if(job==='mage'){c.beginPath();c.ellipse(0,hy-8,21,5,0,0,7);FS(c,K.a2);c.beginPath();c.moveTo(-14,hy-9);c.lineTo(3,hy-42-(tier>=4?6:0));c.lineTo(14,hy-9);c.closePath();FS(c,K.a);circ(c,0,hy-14,3,K.t,1.2)}
  else if(job==='priest'){c.beginPath();c.arc(0,hy-1,16.5,Math.PI,0);c.lineTo(16.5,hy+4);c.lineTo(11,hy+8);c.lineTo(-11,hy+8);c.lineTo(-16.5,hy+4);c.closePath();FS(c,K.a);
    c.fillStyle='#f9dcc0';c.beginPath();c.ellipse(0,hy+2,11,9,0,0,7);c.fill();rr(c,-1.6,hy-13,3.2,9,1);FS(c,K.t,1.2);rr(c,-4.5,hy-10,9,3.2,1);FS(c,K.t,1.2);
    if(tier>=7){c.strokeStyle='#ffe27a';c.lineWidth=2.4;c.beginPath();c.ellipse(0,hy-22,12,3.6,0,0,7);c.stroke()}}
  else{c.beginPath();c.arc(0,hy-1,16.5,Math.PI,0);c.lineTo(16.5,hy+5);c.lineTo(-16.5,hy+5);c.closePath();FS(c,K.a2);c.fillStyle='#f9dcc0';c.beginPath();c.ellipse(0,hy+2,10.5,8,0,0,7);c.fill();
    rr(c,-11,hy+5,22,8,3);FS(c,K.t,1.4);c.beginPath();c.moveTo(11,hy+8);c.quadraticCurveTo(26,hy+10+Math.sin(t*5)*3,30,hy+2);c.lineTo(28,hy+12);c.quadraticCurveTo(20,hy+14,11,hy+12);c.closePath();FS(c,K.t,1.3)}
  if(tier>=10){c.strokeStyle='#ffe27a';c.lineWidth=2.4;c.beginPath();c.ellipse(0,hy-(job==='mage'?50:21),12,3.6,0,0,7);c.stroke()}
}
/* ---------------- 스프라이트(애니메이션 이미지) ---------------- */

const PORT={};

/* 선택 에셋: 파일을 assets/img/ 에 넣으면 자동으로 쓰이고, 없으면 기존 그림으로 대체됩니다 */
const ARTO={por_miyo:'assets/img/por_miyo.png',por_miyo_tut:'assets/img/por_miyo_tut.png',por_you:'assets/img/por_you.png',por_nox:'assets/img/por_nox.png',main_capsules:'assets/img/main_capsules.png'};
function loadOptArt(){for(const k of Object.keys(ARTO)){if(ARTD[k])continue;const im=new Image();im.onload=()=>{ASSET[k]={img:im,url:im.src}};im.onerror=()=>{};im.src=ARTO[k]}}
/* 로딩 진행률: 각 이미지 로드를 LDR에 등록합니다 */
const LDR={tot:0,done:0,cb:null,add(p){this.tot++;p.then(()=>{this.done++;if(this.cb)this.cb()});return p},img(o,src){return this.add(new Promise(r=>{const im=o||new Image();let n=0;im.onload=()=>r(im);im.onerror=()=>{/* 네트워크 실패 시 2번까지 다시 받기 */if(n++<2)setTimeout(()=>{im.src=src+(src.includes('?')?'&':'?')+'retry='+n},400*n);else r(im)};im.src=src}))}};
/* 그리기 직전 확인: 받기에 실패한 프레임은 한 번 더 받아 봅니다 (모션이 멈춘 초상화로 바뀌는 것을 막음) */
const frameOk=f=>{if(!f||!f.im)return false;if(f.im.complete&&f.im.naturalWidth)return true;if(f.im.complete&&!f._re){f._re=1;f.im.src=f.u+(f.u.includes('?')?'&':'?')+'re=1'}return false};
function loadArt(){try{loadOptArt()}catch(e){}const ps=[];for(const k of Object.keys(ARTD))ps.push(LDR.img(new Image(),ARTD[k]).then(im=>{if(im.naturalWidth)ASSET[k]={img:im,url:im.src}}));
  return Promise.all(ps).then(()=>{for(const k of['gold','blue','darkred']){const a=ASSET['banner_'+k];if(a)document.documentElement.style.setProperty('--bn-'+k,'url('+a.url+')')}
    let nb=0;for(const k of['gold','blue','gray','red']){const a=ASSET['btn_'+k];if(a){document.documentElement.style.setProperty('--btn-'+k,'url('+a.url+')');nb++}}if(nb===4)document.documentElement.classList.add('skin');
    let nf=0;for(let g=0;g<4;g++){const a=ASSET['frame_hero_'+['N','R','SR','SSR'][g]];if(a){document.documentElement.style.setProperty('--fr'+g,'url('+a.url+')');nf++}}if(nf===4)document.documentElement.classList.add('skinf');
    if(ASSET.bg_run)document.documentElement.style.setProperty('--bg-run','url('+ASSET.bg_run.url+')');
    for(const k of['slot_empty','slot_locked','slot_bag','stage_current','stage_clear','stage_locked','tooltip_frame'])if(ASSET[k]){document.documentElement.style.setProperty('--'+k.replace('_','-'),'url('+ASSET[k].url+')');document.documentElement.classList.add('has-'+k.replace('_','-'))}
    if(ASSET.ui_panel){document.documentElement.style.setProperty('--panel-img','url('+ASSET.ui_panel.url+')');document.documentElement.classList.add('skinp')}
    if(ASSET.merge_panel)document.documentElement.style.setProperty('--mp-img','url('+ASSET.merge_panel.url+')')})}

/* ---------------- 적 스프라이트 ---------------- */

const EBASE={slime:46,goblin:64,beast:54,skeleton:70,imp:62,orc:78,shaman:64,golem:84,sniper:70,bomber:58,summoner:72,stalker:56,berserk:80,frost:48,toxic:48,thief:58,splitter:60};
function loadEspr(){const ps=[],ld=o=>{const im=new Image();o.im=im;ps.push(LDR.img(im,o.u))};
  for(const k of Object.keys(ESPRD.k)){const d=ESPRD.k[k];for(const q of Object.keys(d))d[q].forEach(ld)}return Promise.all(ps)}
/* 적 스프라이트 좌우 반전표: 원본 프레임이 오른쪽을 보는 경우 1 → 모든 적이 왼쪽(아군 방향)을 보도록 */
const EF_ALL={idle0:1,idle1:1,atk0:1,atk1:1,hit:1};
const EFLIP={beast:{idle0:1,idle1:1,atk0:1,hit:1},golem:EF_ALL,shaman:EF_ALL,summoner:EF_ALL,slime:EF_ALL,sniper:{atk0:1,atk1:1}};
let DRAWF='';
function drawEnemySpr(c,u,x,y,t){
  const own=!u.boss&&!!ESPRD.k[u.kind],ek=EK[u.kind]||{},bk=own?u.kind:(ek.base||u.kind),key=u.boss?'b'+(u.bi||1):(bk==='skel'?'skeleton':bk),d=ESPRD.k[key];if(!d)return false;
  let f;const p=u.anim&&u.animT<u.animDur?u.animT/u.animDur:-1;
  let fk;
  if(u.dead){f=(d.dead||d.hit)[0];fk=d.dead?'dead':'hit'}
  else if(u.stun>0||u.hitT>0){f=d.hit[0];fk='hit'}
  else if(p>=0){const i=p<.45?0:1;f=d.atk[i];fk='atk'+i}
  else if(u.moving){const i=Math.floor(t*5+u.ph)%2;f=d.idle[i];fk='idle'+i}else{f=d.idle[0];fk='idle0'}
  const fl=(EFLIP[key]||{})[fk];
  if(!f||!f.im||!f.im.complete||!f.im.naturalWidth)return false;
  const H=(u.boss?88:(EBASE[key]||60)),k=H*u.sc/170,bob=u.moving&&!u.dead?-Math.abs(Math.sin(t*10+u.ph))*2:0;
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y,20*u.sc,5*u.sc,0,0,7);c.fill();
  const br=!u.moving&&!u.dead&&!(p>=0)&&!(u.hitT>0)?Math.sin(t*2.2+u.ph*3):0,sx=1-.01*br,sy=1+.025*br,lx=(-ESPRD.cw/2*k+f.x*k)*sx,ty=(-ESPRD.base*k+f.y*k)*sy,w=f.im.naturalWidth*k*sx,h=f.im.naturalHeight*k*sy;
  {const hf=ek.hue&&!u.boss&&!own?'hue-rotate('+ek.hue+'deg) saturate('+(ek.sat||1.3)+')':'',ff=(hf+' '+DRAWF).trim();if(ff)c.filter=ff}if(fl){c.save();c.translate(x,0);c.scale(-1,1);c.drawImage(f.im,lx,y+bob+ty,w,h);c.restore()}else c.drawImage(f.im,x+lx,y+bob+ty,w,h);c.filter='none';return true}

function loadFx(){const ps=[];for(const n of Object.keys(FXD))FXD[n].im=FXD[n].f.map(u=>{const i=new Image();ps.push(LDR.img(i,u));return i});return Promise.all(ps)}
/* 전직 캐릭터 애니메이션 프레임을 미리 모두 불러옵니다 (전투 중 그림이 늦게 뜨는 현상 방지) */
function normInit(){if(typeof SPRC_NORM==='undefined')return;const put=(d,n)=>{if(!d||!n)return;for(const an of['idle','walk','react','skill'])if(d[an]&&n[an])d[an].forEach((f,i)=>{if(n[an][i])f.n=n[an][i]});if(d.atk&&n.atk)d.atk.forEach((q,j)=>q.forEach((f,i)=>{if(n.atk[j]&&n.atk[j][i])f.n=n.atk[j][i]}))};
  if(typeof SPRC!=='undefined')for(const k of Object.keys(SPRC))put(SPRC[k],SPRC_NORM[k]);for(const j of Object.keys(SPRD.spr))put(SPRD.spr[j],SPRC_NORM['hero_'+j])}
normInit();
function loadCls(){if(typeof SPRC==='undefined')return Promise.resolve();const ps=[];for(const key of Object.keys(SPRC)){const d=SPRC[key];if(d._ld)continue;d._ld=1;d.fl=(typeof SPRC_FLIP!=='undefined'&&SPRC_FLIP[key])||{};for(const a of[d.idle,d.walk,d.skill,d.react,...d.atk])for(const f of a)if(!f.im){f.im=new Image();ps.push(LDR.img(f.im,f.u))}}return Promise.all(ps)}
const fxOk=n=>{const d=FXD[n];return!!(d&&d.im&&d.im[0].complete&&d.im[0].naturalWidth)};
function playFx(n,x,y,size,dur=.45,o={}){if(!B||!B.fx||!fxOk(n))return;B.fx.push({n,x,y,size,dur,t:0,from:o.from||0,to:o.to==null?5:o.to,flip:o.flip,a:o.a||0})}
function domFx(n,el,size,dur=.6,o={}){if(!fxOk(n)||!el)return;const r=el.getBoundingClientRect(),d=FXD[n],im0=d.im[0],w=size?size*UIZ:r.width*1.4,h=w*im0.naturalHeight/im0.naturalWidth,dpr=Math.min(2,window.devicePixelRatio||1);
  const c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.cssText=`position:fixed;left:${r.left+r.width/2-w/2+(o.dx||0)*UIZ}px;top:${r.top+r.height/2-h/2+(o.dy||0)*UIZ}px;width:${w}px;height:${h}px;pointer-events:none;z-index:1000`;document.body.appendChild(c);
  const x=c.getContext('2d'),t0=performance.now();(function step(now){const p=(now-t0)/1000/dur;if(p>=1){c.remove();return}const f=d.im[Math.min(d.im.length-1,Math.floor(p*d.im.length))];x.clearRect(0,0,c.width,c.height);if(f&&f.complete)x.drawImage(f,0,0,c.width,c.height);requestAnimationFrame(step)})(t0)}
function loadSpr(){const pend=[],ld=o=>{const im=new Image();o.im=im;pend.push(LDR.img(im,o.u))};
  for(const j of Object.keys(SPRD.spr)){const d=SPRD.spr[j];for(const k of Object.keys(d)){if(k==='atk')d.atk.forEach(q=>q.forEach(ld));else d[k].forEach(ld)}}
  for(const j of Object.keys(SPRD.por)){const im=new Image();PORT[j]=im;pend.push(LDR.img(im,SPRD.por[j]))}
  return Promise.all(pend)}
function pickFrame(job,an,t,dd){const d=dd||SPRD.spr[job];if(!d)return null;an=an||{st:'idle'};let f=null;
  const pi=a=>a[Math.min(a.length-1,Math.max(0,Math.floor((an.p||0)*a.length)))];
  if(an.st==='atk'&&d.atk)f=pi(d.atk[(an.v||0)%d.atk.length]);
  else if(an.st==='skl'&&d.skill)f=pi(d.skill);
  else if(d.react&&an.st==='hit')f=d.react[0];
  else if(an.st==='walk'&&d.walk)f=d.walk[Math.floor(t*7)%d.walk.length];else if(an.st==='win')f=d.react?d.react[1]:d.idle[2];
  else if(d.react&&an.st==='kneel')f=d.react[2];
  else if(d.react&&an.st==='dead')f=d.react[3];
  if(!f)f=d.idle[0];
  return f}
function sprFx(c,x,y,s,tier,path,t,job,job2,back){
  const acc=path==='A'?'#ffd36b':path==='B'?'#6fe0ff':(JCOL[job]?JCOL[job].t:'#ffd36b');
  if(back){
    if(job2){c.strokeStyle=JCOL[job2].t;c.lineWidth=2.5*s;c.beginPath();c.ellipse(x,y,21*s,7*s,0,0,7);c.stroke()}
    if(tier>=4){const r=(tier>=7?52:40)*s,g=c.createRadialGradient(x,y-34*s,4*s,x,y-34*s,r);g.addColorStop(0,acc+(tier>=7?'88':'55'));g.addColorStop(1,acc+'00');c.fillStyle=g;c.beginPath();c.arc(x,y-34*s,r,0,7);c.fill()}
    if(tier>=10)for(const q of[-1,1]){c.beginPath();c.moveTo(x+q*8*s,y-44*s);c.quadraticCurveTo(x+q*46*s,y-84*s,x+q*40*s,y-20*s);c.quadraticCurveTo(x+q*24*s,y-34*s,x+q*8*s,y-30*s);c.closePath();c.fillStyle='#f4fbff';c.fill();c.lineWidth=2;c.strokeStyle=OUT;c.stroke()}
  }else{
    if(tier>=7){c.fillStyle=acc;for(let i=0;i<4;i++){const a=t*1.6+i*1.57,px=x+Math.cos(a)*26*s,py=y-40*s+Math.sin(a*1.3)*28*s;c.globalAlpha=.5+.5*Math.sin(t*5+i);c.beginPath();c.arc(px,py,1.8*s,0,7);c.fill()}c.globalAlpha=1}
    if(tier>=10){c.strokeStyle='#ffe27a';c.lineWidth=2.6*s;c.beginPath();c.ellipse(x,y-84*s,12*s,3.6*s,0,0,7);c.stroke()}
  }}
function sprCls(job,tier,path,job2){if(typeof SPRC==='undefined'||(tier===1&&!job2))return null;const key=artKey(job,tier,path,job2),d=SPRC[key];if(!d)return null;
  if(!d._ld){d._ld=1;d.fl=(typeof SPRC_FLIP!=='undefined'&&SPRC_FLIP[key])||{};for(const a of[d.idle,d.walk,d.skill,d.react,...d.atk])for(const f of a)if(!f.im){f.im=new Image();f.im.src=f.u}}
  return d}
function drawSprHero(c,x,y,s,job,tier,path,t,job2,an,dd){
  let f=pickFrame(job,an,t,dd);
  /* 이 동작의 프레임이 아직 없으면 같은 캐릭터의 대기 프레임으로 대신 그림 (정지된 초상화로 바뀌지 않게) */
  if(!frameOk(f)){const d=dd||SPRD.spr[job];f=d&&d.idle?d.idle.find(frameOk):null;if(!f)return false}
  const k=s*0.42;
  if(!dd)sprFx(c,x,y,s,tier,path,t,job,job2,true);else if(job2){c.strokeStyle=JCOL[job2].t;c.lineWidth=2.5*s;c.beginPath();c.ellipse(x,y,21*s,7*s,0,0,7);c.stroke()}
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y,17*s,5*s,0,0,7);c.fill();
  const flip=dd&&dd.fl&&(f.s==='1'?dd.fl.m:f.s==='2'?dd.fl.a:dd.fl.r);
  /* 프레임 크기 보정(SPRC_NORM): 프레임마다 키·발 위치가 달라 흔들려 보이는 것을 맞춥니다 */
  const N=f.n,ns=N?N[2]:1,fx=N?N[0]:f.x,fy=N?N[1]:f.y;
  /* 대기 숨쉬기: 프레임을 바꾸지 않고 발을 기준으로 세로로 살짝 늘었다 줄어듭니다 (2.4초 주기) */
  const br=(!an||an.st==='idle')?Math.sin(t*2.6):0,bx=1-.006*br,by=1+.016*br;
  const iw=f.im.naturalWidth/(f.r||1)*k*ns*bx,ih=f.im.naturalHeight/(f.r||1)*k*ns*by,lx=(-SPRD.cw/2*k+fx*k)*bx,ty=(-SPRD.base*k+fy*k)*by;
  if(DRAWF)c.filter=DRAWF;
  if(flip){c.save();c.translate(x,0);c.scale(-1,1);c.drawImage(f.im,lx,y+ty,iw,ih);c.restore()}
  else c.drawImage(f.im,x+lx,y+ty,iw,ih);
  if(DRAWF)c.filter='none';
  if(!dd)sprFx(c,x,y,s,tier,path,t,job,job2,false);
  return true}
function drawHeroAuto(c,x,y,s,job,tier,path,t,sw,job2,an){
  const dd=an&&an.card?null:sprCls(job,tier,path,job2);if(dd&&drawSprHero(c,x,y,s,job,tier,path,t,job2,an,dd))return;
  const animated=tier===1&&!job2&&SPRD.spr[job],im0=animated?null:heroImg(job,tier,job2,path);
  if(!im0&&drawSprHero(c,x,y,s,job,tier,path,t,job2,an))return;
  c.save();c.translate(x,y);c.scale(s,s);const im=im0;
  if(im){const gs=tier>=10?1.2:tier>=7?1.12:tier>=4?1.06:1,h=76*gs,w=h*im.width/im.height,b=Math.sin(t*4)*1.2;
    if(job2){c.strokeStyle=JCOL[job2].t;c.lineWidth=2.5;c.beginPath();c.ellipse(0,0,21,7,0,0,7);c.stroke()}
    c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,0,17,5,0,0,7);c.fill();c.drawImage(im,-w/2,-h+b,w,h)}
  else drawHeroProc(c,job,tier,path,t,sw,job2);
  c.restore()}
function drawEnemyProc(c,kind,col,t,ph){
  const b=Math.sin(t*4+ph)*1.5;c.lineJoin='round';
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,0,21,5,0,0,7);c.fill();
  const eye=(x,y,r=2.6,cl='#fff')=>{c.fillStyle=cl;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#161a2c';c.beginPath();c.arc(x-.7,y,r*.5,0,7);c.fill()};
  switch(kind){
  case'slime':c.beginPath();c.moveTo(-21,0);c.bezierCurveTo(-27,-30,-9,-46+b*2,0,-46+b*2);c.bezierCurveTo(9,-46+b*2,27,-30,21,0);c.closePath();FS(c,col);c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-9,-34+b,5,3,-.5,0,7);c.fill();eye(-7,-22+b);eye(7,-22+b);break;
  case'goblin':c.save();c.translate(-17,-16);c.rotate(-.5);rr(c,-2.5,-22,5,26,2);FS(c,'#8a5a2a');rr(c,-5,-31,10,13,4);FS(c,'#6b4421');c.restore();
    rr(c,-9,-27+b,18,17,5);FS(c,'#8c6a3c');for(const s of[-1,1]){c.beginPath();c.moveTo(s*11,-41+b);c.lineTo(s*26,-47+b);c.lineTo(s*12,-32+b);c.closePath();FS(c,col)}
    circ(c,0,-37+b,13,col);eye(-5,-38+b,3,'#ffe36b');eye(5,-38+b,3,'#ffe36b');c.fillStyle='#fff';c.fillRect(-4,-30+b,2,3);c.fillRect(2,-30+b,2,3);
    for(const x of[-8,2]){rr(c,x,-11,6,11,3);FS(c,'#5c4326')}break;
  case'beast':for(const x of[-14,-6,8,16]){rr(c,x,-12,5,12,2);FS(c,'#4a3f55',1.6)}
    c.beginPath();c.ellipse(4,-22+b,21,13,0,0,7);FS(c,col);c.beginPath();c.moveTo(24,-26+b);c.quadraticCurveTo(38,-36+b,32,-14+b);c.lineTo(24,-18+b);c.closePath();FS(c,col);
    for(const s of[-1,1]){c.beginPath();c.moveTo(-22+s*5,-36+b);c.lineTo(-24+s*8,-48+b);c.lineTo(-14+s*6,-37+b);c.closePath();FS(c,'#5a4a66',1.6)}
    circ(c,-20,-28+b,11,col);eye(-23,-30+b,2.6,'#ffd24a');c.fillStyle='#fff';c.fillRect(-30,-24+b,2,4);c.fillRect(-25,-24+b,2,4);break;
  case'skel':rr(c,-10,-26+b,20,18,3);FS(c,'#e8e6d6');c.strokeStyle=OUT;c.lineWidth=1.6;for(let y=-22;y<-10;y+=5){c.beginPath();c.moveTo(-8,y+b);c.lineTo(8,y+b);c.stroke()}
    circ(c,0,-38+b,12.5,'#f0eee0');c.fillStyle='#161a2c';c.beginPath();c.arc(-4.5,-39+b,3.4,0,7);c.arc(4.5,-39+b,3.4,0,7);c.fill();c.fillStyle='#ff5a5a';c.fillRect(-5,-39+b,2,2);c.fillRect(3,-39+b,2,2);
    rr(c,-5,-30+b,10,4,1);FS(c,'#f0eee0',1.2);for(const x of[-8,3]){rr(c,x,-9,5,9,2);FS(c,'#e8e6d6',1.6)}
    c.save();c.translate(-15,-18);c.rotate(-.4);rr(c,-1.8,-28,3.6,30,1.5);FS(c,'#b8c0d0',1.5);c.restore();break;
  case'imp':for(const s of[-1,1]){c.beginPath();c.moveTo(s*8,-28+b);c.quadraticCurveTo(s*34,-52+b+Math.sin(t*9)*4,s*30,-22+b);c.quadraticCurveTo(s*18,-26+b,s*8,-20+b);c.closePath();FS(c,'#5a2a7a')}
    c.beginPath();c.ellipse(0,-22+b,11,13,0,0,7);FS(c,col);for(const s of[-1,1]){c.beginPath();c.moveTo(s*6,-44+b);c.lineTo(s*11,-56+b);c.lineTo(s*12,-42+b);c.closePath();FS(c,'#f3e6b0',1.4)}
    circ(c,0,-38+b,11,col);eye(-4,-39+b,3,'#ffe36b');eye(4,-39+b,3,'#ffe36b');c.strokeStyle=OUT;c.lineWidth=1.6;c.beginPath();c.arc(0,-33+b,3,.1,Math.PI-.1);c.stroke();break;
  case'orc':for(const x of[-11,3]){rr(c,x,-12,9,12,3);FS(c,'#4a5a3a')}
    rr(c,-17,-38+b,34,28,8);FS(c,col);rr(c,-17,-20+b,34,5,1);FS(c,'#6a4a2a',1.5);circ(c,-19,-30+b,6.5,col);circ(c,19,-30+b,6.5,col);
    circ(c,0,-47+b,12.5,col);eye(-5,-48+b,2.7,'#ff6b3a');eye(5,-48+b,2.7,'#ff6b3a');c.fillStyle='#fff';c.beginPath();c.moveTo(-6,-41+b);c.lineTo(-4,-35+b);c.lineTo(-2,-41+b);c.moveTo(6,-41+b);c.lineTo(4,-35+b);c.lineTo(2,-41+b);c.fill();
    c.save();c.translate(-22,-20);c.rotate(-.3);rr(c,-3,-30,6,36,2);FS(c,'#6a4a2a');rr(c,-8,-38,16,14,4);FS(c,'#8a8fa0');c.restore();break;
  case'boss':c.beginPath();c.ellipse(0,-30+b,25,27,0,0,7);FS(c,col);c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,-22+b,17,17,0,0,7);c.fill();
    for(const s of[-1,1]){circ(c,s*28,-30+b,8,col);c.beginPath();c.moveTo(s*14,-60+b);c.quadraticCurveTo(s*38,-78+b,s*30,-96+b);c.quadraticCurveTo(s*26,-76+b,s*10,-62+b);c.closePath();FS(c,'#f3e6b0',1.8)}
    circ(c,0,-62+b,17,col);const gl=c.createRadialGradient(0,-62+b,2,0,-62+b,26);gl.addColorStop(0,'#ff4a6a88');gl.addColorStop(1,'#ff4a6a00');c.fillStyle=gl;c.beginPath();c.arc(0,-62+b,26,0,7);c.fill();
    c.fillStyle='#ff4a6a';for(const x of[-7,7]){c.beginPath();c.ellipse(x,-63+b,3.6,5,0,0,7);c.fill()}
    c.fillStyle='#fff';c.beginPath();c.moveTo(-8,-52+b);c.lineTo(-5,-46+b);c.lineTo(-2,-52+b);c.moveTo(8,-52+b);c.lineTo(5,-46+b);c.lineTo(2,-52+b);c.fill();
    for(const x of[-14,-5,5,14]){c.beginPath();c.moveTo(x-3,-76+b);c.lineTo(x,-88+b);c.lineTo(x+3,-76+b);c.closePath();FS(c,'#ffd36b',1.3)}
    for(const x of[-12,4]){rr(c,x,-8,9,8,3);FS(c,col)}break;
  }
}
function drawBgScene(c,th,t,W,H,key='bg_battle'){
  const im=ASSET[key]&&ASSET[key].img;
  if(im){const r=Math.max(W/im.width,H/im.height);c.drawImage(im,(W-im.width*r)/2,(H-im.height*r)/2,im.width*r,im.height*r);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,0,W,H);return}
  const g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,th.c1);g.addColorStop(1,th.c2);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<26;i++){const x=(i*97)%W,y=(i*53)%110,tw=.4+.6*Math.abs(Math.sin(t*1.4+i));c.globalAlpha=tw*.7;c.fillRect(x,y,i%3===0?2:1.2,i%3===0?2:1.2)}c.globalAlpha=1;
  c.fillStyle='rgba(255,246,210,.85)';c.beginPath();c.arc(W-70,52,20,0,7);c.fill();
  c.fillStyle=th.g;c.globalAlpha=.55;c.beginPath();c.moveTo(0,150);for(let x=0;x<=W;x+=12)c.lineTo(x,128+Math.sin(x*.03+1)*14+Math.sin(x*.011)*10);c.lineTo(W,150);c.fill();c.globalAlpha=1;
  const gg=c.createLinearGradient(0,130,0,H);gg.addColorStop(0,th.g);gg.addColorStop(1,'#06080f');c.fillStyle=gg;c.fillRect(0,140,W,H-140);
  c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;for(let i=0;i<9;i++){c.beginPath();c.moveTo(0,150+i*i*4.4);c.lineTo(W,150+i*i*4.4);c.stroke()}
}
