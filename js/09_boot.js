/* ---------------- 시작 ---------------- */
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(anim){try{anim(dt,now/1000)}catch(e){console.error(e)}}requestAnimationFrame(loop)}
if(S.set.lang==null){S.set.lang=(navigator.language||'ko').toLowerCase().startsWith('ko')?'ko':'en';save()}document.documentElement.lang=S.set.lang;applyTheme();applyUI();document.body.classList.add('wide');
requestAnimationFrame(loop);

/* ---------------- 로딩 화면 ----------------
   모든 이미지(배경·UI·영웅·적·이펙트·전직 프레임)와 글꼴을 다 불러온 뒤 '눌러서 시작'으로 게임에 들어갑니다.
   선택 그림: assets/img/loading_bg · loading_logo · loading_bar · loading_fill · loading_capsule (.webp 또는 .png) */
const LD_TIPS=['같은 영웅을 겹치면 별이 오릅니다. 1성+1성=2성, 2성+1성=3성!','3성 두 명을 합치면 상위 직업으로 전직합니다.','갈림길에서 어느 쪽이 위험한지는 가 봐야 압니다.','SSR 영웅의 특성은 합성해도 이어집니다.','장비는 그 원정에서만 쓰입니다. 아끼지 말고 장착하세요!','유물은 최대 6개까지 장착할 수 있습니다.','30스테이지 뒤에는 끝없는 심연 원정이 기다립니다.','전직 계통마다 강점과 약점이 다릅니다. 신중하게 고르세요.'];
function ldImg(key){return new Promise(r=>{const srcs=[];if(ARTD[key])srcs.push(ARTD[key]);srcs.push('assets/img/'+key+'.webp','assets/img/'+key+'.png');let i=0;const im=new Image();im.onload=()=>r(im);im.onerror=()=>{i++;if(i<srcs.length)im.src=srcs[i];else r(null)};im.src=srcs[0]})}
function bootLoad(){const el=$('#loading');if(!el){R.title();loadArt().then(loadAssets);loadEspr();loadFx();loadSpr();loadSound().then(loadSoundRest);return}
  const fill=$('#ldfill'),cap=$('#ldcap'),pct=$('#ldpct'),tip=$('#ldtip'),txt=$('#ldtxt'),bar=$('#ldbar');
  const T=s=>typeof tr==='function'?tr(s):s;el.querySelectorAll('.ld-t1,.ld-t2').forEach(x=>x.textContent=T(x.textContent));txt.textContent=T('불러오는 중');$('#ldgo').textContent=T('화면을 눌러 시작하세요');
  let ti=Math.floor(Math.random()*LD_TIPS.length);const showTip=()=>{tip.textContent=T(LD_TIPS[ti++%LD_TIPS.length])};showTip();const tipIv=setInterval(showTip,3200);
  // 로딩 화면 전용 그림(있으면 사용)
  ldImg('loading_bg').then(im=>{const u=im?im.src:(ARTD.bg_title_wide||'');if(u){const b=el.querySelector('.ld-bg');b.style.backgroundImage=`url("${u}")`;b.classList.add('on')}});
  ldImg('loading_logo').then(im=>{if(im&&S.set.lang!=='en'){const t=el.querySelector('.ld-title');t.innerHTML=`<div class="ld-lw"><img class="ld-logo" src="${im.src}" alt="캡슐 크로니클"><span class="ld-rb">별빛 원정대</span></div>`}});
  ldImg('loading_bar').then(im=>{if(im){bar.classList.add('img');bar.style.backgroundImage=`url("${im.src}")`}});
  ldImg('loading_fill').then(im=>{if(im){fill.style.background=`url("${im.src}") left/100% 100% no-repeat`}});
  ldImg('loading_capsule').then(im=>{if(im){cap.classList.add('img');cap.style.backgroundImage=`url("${im.src}")`}});
  let shown=0;const upd=()=>{const p=LDR.tot?LDR.done/LDR.tot:0;shown=Math.max(shown,p);const w=Math.round(shown*1000)/10;if(bar.classList.contains('img')){fill.style.width=(w*.78)+'%';cap.style.left=(11+w*.78)+'%'}else{fill.style.width=`calc(${w}% - 6px)`;cap.style.left=w+'%'}pct.textContent=Math.floor(w)+'%'};LDR.cb=upd;
  const fonts=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))]):Promise.resolve();
  const all=Promise.all([loadArt().then(loadAssets).catch(()=>{}),loadEspr(),loadSpr(),loadFx(),loadCls(),LDR.add(fonts),loadSound(p=>LDR.add(p))]);
  const t0=performance.now();
  Promise.race([all,new Promise(r=>setTimeout(r,45000))]).then(()=>{const wait=Math.max(0,700-(performance.now()-t0));setTimeout(()=>{loadSoundRest();shown=1;upd();pct.textContent='100%';txt.textContent=T('준비 완료');el.classList.add('ready');
    let go=false;const start=e=>{if(go)return;go=true;clearInterval(tipIv);try{au()}catch(_){}el.classList.add('out');R.title();setTimeout(()=>el.remove(),700);removeEventListener('keydown',start)};el.addEventListener('pointerup',start);addEventListener('keydown',start)},wait)})}
bootLoad();
