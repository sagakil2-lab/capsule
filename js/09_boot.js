/* ---------------- 시작 ---------------- */
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(anim){try{anim(dt,now/1000)}catch(e){console.error(e)}}requestAnimationFrame(loop)}
if(S.set.lang==null){S.set.lang=(navigator.language||'ko').toLowerCase().startsWith('ko')?'ko':'en';save()}document.documentElement.lang=S.set.lang;applyTheme();applyUI();document.body.classList.add('wide');
R.title();
loadArt().then(loadAssets).then(()=>{if(['title','main','jobs','draw'].includes(cur)&&!$('.dlg'))R[cur]()});
loadEspr();loadFx();
loadSpr().then(()=>{if(['title','main','jobs','draw'].includes(cur)&&!$('.dlg'))R[cur]()});
requestAnimationFrame(loop);
