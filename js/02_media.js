/* ---------------- 에셋(이미지 교체) ---------------- */
const ASSET={};
const DB={db:null,open(){return new Promise(r=>{try{const q=indexedDB.open('cc_assets',1);q.onupgradeneeded=()=>q.result.createObjectStore('a');q.onsuccess=()=>{DB.db=q.result;r(true)};q.onerror=()=>r(false)}catch(e){r(false)}})},
 put(k,b){return new Promise(r=>{if(!DB.db)return r(false);try{const t=DB.db.transaction('a','readwrite');t.objectStore('a').put(b,k);t.oncomplete=()=>r(true);t.onerror=()=>r(false)}catch(e){r(false)}})},
 all(){return new Promise(r=>{if(!DB.db)return r([]);const o=[];try{const q=DB.db.transaction('a').objectStore('a').openCursor();q.onsuccess=()=>{const c=q.result;if(c){o.push([c.key,c.value]);c.continue()}else r(o)};q.onerror=()=>r(o)}catch(e){r(o)}})},
 clear(){return new Promise(r=>{if(!DB.db)return r(false);try{const t=DB.db.transaction('a','readwrite');t.objectStore('a').clear();t.oncomplete=()=>r(true);t.onerror=()=>r(false)}catch(e){r(false)}})}};
async function cleanImage(file){
  try{const bmp=await createImageBitmap(file),W=bmp.width,H=bmp.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(bmp,0,0);
    const id=c.getImageData(0,0,W,H),d=id.data;if(d[3]<250)return file;
    const px=(x,y)=>(y*W+x)*4,cs=[px(2,2),px(W-3,2),px(2,H-3),px(W-3,H-3)],bg=[0,1,2].map(i=>cs.reduce((a,q)=>a+d[q+i],0)/4);
    const near=q=>Math.abs(d[q]-bg[0])+Math.abs(d[q+1]-bg[1])+Math.abs(d[q+2]-bg[2])<=40,seen=new Uint8Array(W*H),st=[];
    const push=(x,y)=>{const i=y*W+x;if(!seen[i]&&near(i*4)){seen[i]=1;st.push(i)}};
    for(let x=0;x<W;x++){push(x,0);push(x,H-1)}for(let y=0;y<H;y++){push(0,y);push(W-1,y)}
    while(st.length){const i=st.pop(),x=i%W,y=(i/W)|0;if(x>0)push(x-1,y);if(x<W-1)push(x+1,y);if(y>0)push(x,y-1);if(y<H-1)push(x,y+1)}
    let x0=W,y0=H,x1=0,y1=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(seen[i]){d[i*4+3]=0}else{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    if(x1<=x0||y1<=y0)return file;
    c.putImageData(id,0,0);const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(cv,x0,y0,o.width,o.height,0,0,o.width,o.height);
    return await new Promise(r=>o.toBlob(b=>r(b||file),'image/png'))}catch(e){return file}}
function setAsset(k,blob){return new Promise(res=>{const url=URL.createObjectURL(blob);const im=new Image();im.onload=()=>{ASSET[k]={img:im,url};res(true)};im.onerror=()=>res(false);im.src=url})}
async function loadAssets(){await DB.open();for(const[k,b]of await DB.all()){if(k.startsWith('snd_'))setSnd(k.slice(4),b);else await setAsset(k,b)}}
function artKey(job,tier,path,job2){if(job2)return job+'_'+job2+'_'+(tier>=6?6:2);const st=tier>=10?10:tier>=7?7:tier>=4?4:tier>=2?2:1;return job+'_'+st+(st>1?(path||'A'):'')}
const heroImg=(job,tier,job2,path)=>{const base=job2?job+'_'+job2:job,a=ASSET[artKey(job,tier,path,job2)]||ASSET[base+'_'+tier]||ASSET[base];return a?a.img:null};

/* ---------------- 오디오 ---------------- */
const AU={x:null,sg:null,bg:null,bt:0,mode:'',iv:0};
function au(){if(!AU.x){try{const X=new(window.AudioContext||window.webkitAudioContext)();AU.x=X;AU.sg=X.createGain();AU.bg=X.createGain();AU.sg.connect(X.destination);AU.bg.connect(X.destination);applyVol();decodeAllSnd()}catch(e){return null}}
  if(AU.x.state==='suspended')AU.x.resume().catch(()=>{});return AU.x}
function applyVol(){if(BGA)BGA.volume=Math.min(1,S.set.bgm*.5);if(!AU.x)return;AU.sg.gain.value=S.set.sfx;AU.bg.gain.value=S.set.bgm*.45}
function tone(f,d,type='square',v=.2,sl=0,dl=0,dest){const X=au();if(!X)return;const t=X.currentTime+dl,o=X.createOscillator(),g=X.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||AU.sg);o.start(t);o.stop(t+d+.03)}
function noise(d,v=.2,f=2000,dl=0,dest){const X=au();if(!X)return;const n=Math.floor(X.sampleRate*d),b=X.createBuffer(1,n,X.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=X.createBufferSource();s.buffer=b;const fl=X.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;const g=X.createGain();g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(dest||AU.sg);s.start(X.currentTime+dl)}
const SFXD={
 click:()=>tone(720,.05,'square',.1),
 back:()=>tone(440,.07,'square',.1,-120),
 hit:()=>{noise(.07,.22,1400);tone(160,.08,'square',.1,-60)},
 crit:()=>{noise(.1,.3,2400);tone(520,.12,'sawtooth',.14,-300)},
 shoot:()=>tone(900,.1,'triangle',.1,-500),
 sword:()=>noise(.1,.18,3500),
 s_soldier:()=>{tone(110,.25,'square',.25,-60);noise(.2,.3,600)},
 s_archer:()=>{for(let i=0;i<4;i++)tone(1000,.08,'triangle',.1,-600,i*.08)},
 s_mage:()=>{noise(.5,.3,500);tone(200,.5,'sawtooth',.18,-140)},
 s_astro:()=>{[784,988,1175,1568,1976].forEach((f,i)=>tone(f,.35,'triangle',.12,0,i*.06));noise(.4,.06,9000,.2)},
 s_priest:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.25,'sine',.14,0,i*.07))},
 s_rogue:()=>{noise(.12,.25,5000);tone(1200,.1,'sawtooth',.12,-900)},
 boss:()=>{tone(70,.6,'sawtooth',.3,-30);noise(.5,.3,300)},
 coin:()=>{tone(1319,.08,'square',.12);tone(1760,.16,'square',.12,0,.07)},
 spin:()=>{for(let i=0;i<10;i++)tone(300+i*45,.08,'square',.09,0,i*.09)},
 open:()=>{noise(.18,.22,2500);tone(660,.15,'triangle',.18,300)},
 g0:()=>tone(520,.15,'triangle',.15),
 g1:()=>{tone(660,.15,'triangle',.16);tone(880,.2,'triangle',.16,0,.1)},
 g2:()=>{[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.18,0,i*.09))},
 g3:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'sine',.22,0,i*.1));noise(.6,.15,6000,.3)},
 win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.3,'square',.15,0,i*.12))},
 lose:()=>{[392,330,262,196].forEach((f,i)=>tone(f,.35,'sawtooth',.13,0,i*.15))},
 evolve:()=>{[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,'triangle',.18,0,i*.08));noise(.7,.14,5000,.4)},
 ok:()=>{tone(880,.08,'square',.12);tone(1175,.14,'square',.12,0,.08)},
 fail:()=>{tone(220,.25,'sawtooth',.16,-80)}
};
const sfxT={};

const SND=Object.assign({bgm_menu:SNDD.bgm_main},SNDD);const SUSER={};function setSnd(k,blob){SND[k]=URL.createObjectURL(blob);SUSER[k]=1;delete SRAW[k];delete SBUF[k];delete SLOAD[k];return true}
/* 사운드 미리 받기: 로딩 화면에서 파일을 메모리에 받아 두어, 시작 직후 효과음·배경음이 바로 나오게 합니다.
   효과음은 원본 바이트(SRAW)를 보관했다가 오디오가 켜지는 순간(au) 한꺼번에 디코딩하고,
   배경음은 메모리 주소(blob URL)로 바꿔 네트워크를 기다리지 않고 재생합니다. */
const SRAW={},SPRE={};
const SND_MIME={mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4'};
function fetchSnd(k){const u=SND[k];if(!u||SPRE[k]||SUSER[k]||/^(blob|data):/.test(u))return Promise.resolve();
  SPRE[k]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(buf=>{if(SUSER[k])return;
    const bu=URL.createObjectURL(new Blob([buf],{type:SND_MIME[(u.split('.').pop()||'').toLowerCase()]||''}));
    for(const q in SND)if(SND[q]===u&&!SUSER[q])SND[q]=bu;
    if(!/^(bgm|jingle)_/.test(k)){SRAW[k]=buf;if(AU.x)decodeSnd(k)}}).catch(()=>{});return SPRE[k]}
/* 로딩 화면에서 기다릴 것: 효과음 전부 + 타이틀·메뉴 배경음. 나머지 배경음은 loadSoundRest()로 뒤에서 받습니다 */
const SND_FIRST=k=>!/^(bgm|jingle)_/.test(k)||k==='bgm_title'||k==='bgm_main';
function loadSound(add){const ps=[];for(const k of Object.keys(SNDD))if(SND_FIRST(k)){const p=fetchSnd(k);ps.push(add?add(p):p)}return Promise.all(ps)}
function loadSoundRest(){const ks=Object.keys(SNDD).filter(k=>!SND_FIRST(k));let i=0;const next=()=>{if(i<ks.length)fetchSnd(ks[i++]).then(next)};next();next()}
function decodeSnd(k){const X=AU.x,b=SRAW[k];if(!X||!b||SBUF[k])return;SLOAD[k]=1;delete SRAW[k];
  try{const q=X.decodeAudioData(b.slice(0),buf=>{SBUF[k]=buf},()=>{SLOAD[k]=2});if(q&&q.catch)q.catch(()=>{SLOAD[k]=2})}catch(e){SLOAD[k]=2}}
function decodeAllSnd(){for(const k in SRAW)decodeSnd(k)}
const SFX_FB={merge:'ok',boss_slam:'boss',boss_meteor:'boss',boss_freeze:'boss',boss_poison:'boss',boss_chain:'crit',boss_summon:'boss',boss_enrage:'boss',boss_drain:'boss',enemy_bomb:'crit',enemy_heal:'ok',merchant_bell:'coin',tutorial_pop:'click',ball_shuffle:'spin',ball_drop:'open',card_flip:'spin',card_pick:'evolve',route_select:'click',slot_unlock:'open',relic_get:'evolve',revive:'win',shield:'ok',cube_get:'coin',tree_up:'evolve'};
const SBUF={},SLOAD={};
function loadBuf(k){const X=AU.x;if(!X||SLOAD[k]||!SND[k])return;if(SRAW[k]){decodeSnd(k);return}if(SPRE[k]&&!SUSER[k]){SPRE[k].then(()=>{if(SRAW[k])decodeSnd(k)});return}SLOAD[k]=1;fetch(SND[k]).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>X.decodeAudioData(b,ok,no))).then(buf=>{SBUF[k]=buf}).catch(()=>{SLOAD[k]=2})}
function preloadSfx(){if(!au())return;for(const k in SND)if(!/^(bgm|jingle)_/.test(k))loadBuf(k)}
function jingle(k){if(!SND[k])return false;clearInterval(AU.iv);AU.iv=null;if(BGA)BGA.pause();BGA=new Audio(SND[k]);BGA.loop=false;BGA.volume=Math.min(1,S.set.bgm*.5);AU.mode='jingle_'+k;plA(BGA);return true}
function sfx(n){if(S.set.sfx<=0)return;const t=performance.now();if(sfxT[n]&&t-sfxT[n]<(n==='hit'?90:60))return;sfxT[n]=t;if(SND[n]){const X=AU.x;if(X&&SBUF[n]){try{const src=X.createBufferSource();src.buffer=SBUF[n];src.connect(AU.sg);src.start()}catch(e){}return}if(X)loadBuf(n);try{const a=new Audio(SND[n]);a.volume=Math.min(1,S.set.sfx);plA(a)}catch(e){}return}const f=SFXD[n]||SFXD[SFX_FB[n]];if(f)try{f()}catch(e){}}
function bgmTick(){if(!AU.x||S.set.bgm<=0||document.hidden)return;const i=++AU.bt,b=AU.mode==='battle'?196:174.6,SC=[0,3,5,7,10,12,15,17];
  if(i%2===0)tone(b*Math.pow(2,SC[(i*3+(i>>3)*2)%8]/12)*2,.22,'triangle',.16,0,0,AU.bg);
  if(i%4===0)tone(b/2*Math.pow(2,[0,0,5,3][(i>>2)%4]/12),.4,'sine',.3,0,0,AU.bg);
  if(AU.mode==='battle'&&i%2===1)noise(.04,.05,6000,0,AU.bg)}
var BGA=null;function plA(a){try{const q=a.play();if(q&&q.catch)q.catch(()=>{})}catch(e){}}
function bgm(mode){const k='bgm_'+mode;if(SND[k]){if(AU.mode===mode&&BGA)return;AU.mode=mode;clearInterval(AU.iv);AU.iv=null;if(BGA)BGA.pause();BGA=new Audio(SND[k]);BGA.loop=true;BGA.volume=Math.min(1,S.set.bgm*.5);plA(BGA);return}
  if(BGA){BGA.pause();BGA=null}if(AU.mode===mode&&AU.iv)return;AU.mode=mode;clearInterval(AU.iv);AU.iv=setInterval(bgmTick,mode==='battle'?190:290)}
