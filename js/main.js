// Titik masuk: simpan/muat, render utama, event, boot.
function save(){if(S.mode==='local')try{localStorage.setItem('juragan-nusantara-v2',JSON.stringify(S))}catch(e){}}
// Simpanan bisa terambil saat animasi lempar dadu berjalan (render() menyimpan tiap kali). Bersihkan penanda animasi
// supaya permainan yang dilanjutkan tidak macet di "dadu dilempar, bidak berjalan...". Hasil lemparan sudah final di state.
function load(){try{const d=JSON.parse(localStorage.getItem('juragan-nusantara-v2'));if(d&&d.phase&&d.players&&d.players.length){d.busy=false;d.anim=null;d.mover=null;d.rolling=false;return d}}catch(e){}return null}

function render(){
  if(U.screen!=='game'||!S.players.length)return;
  if(autoBroke()){render();return}
  if(!S.startAt)S.startAt=Date.now();
  setH($('board'),T.map(tileHTML).join('')+MID);
  setH($('hud'),hudHTML());
  setH($('mbar'),barHTML());
  {const ch=choiceHTML(),ce=$('choice');ce.hidden=!ch;setH(ce,ch)}
  setH($('act'),actHTML());
  setH($('gbar'),gbarHTML());
  if(S.phase==='over'){if(!U.overSeen){U.overSeen=true;U.pop=0}}else U.overSeen=false;
  {const qa=quizAny(),qh=S.busy?'':qa,cp=cur(),pq=cp&&cp.quiz&&cp.quiz.type==='pick'&&canAct()&&!S.busy&&(S.phase==='roll'||S.phase==='act')?cp.quiz.id:null;
   // Buka panel soal otomatis sekali per tes yang baru tersedia: tawaran kerja, tes kenaikan jabatan, atau tes CPNS.
   const aq=cp&&cp.quiz&&cp.quiz.type==='ask'&&canAct()?cp.quiz.id:null,cq=S.cpns&&qh&&cpnsHTML()?'cpns:'+S.cpns.id:null,qk=pq||aq||cq;
   if(qk&&U.quizOpened!==qk&&!U.info&&!bkHTML()&&!invHTML()&&!S.busy&&(S.phase==='roll'||S.phase==='act')){U.quizOpened=qk;U.pop=3}
   if(!qa&&U.pop===3)U.pop=null;$('quiz').hidden=!qh||U.pop!==3;setH($('quiz'),qh);
   $('act').hidden=U.pop!==0;$('pbox').hidden=U.pop!==1&&U.pop!==2;$('pop').hidden=U.pop==null;
   $('ptitle').textContent=POPS[U.pop]?POPS[U.pop][2]:'';setH($('dock'),dockHTML(!!qa))}
  setH($('tabs'),TABS.map((n,i)=>U.pop===2&&i>0?`<button class="tab${i===(U.tab|0)?' on':''}" data-a="tab" data-i="${i}">${n}</button>`:'').join(''));
  setH($('pane'),paneHTML());
  {const ip=$('ipop');ip.hidden=!(U.info&&S.sel!=null);if(!ip.hidden)setH(ip,`<div class="icard" role="dialog" aria-label="Info petak"><button class="btn s ix" data-a="closeinfo" aria-label="Tutup">Tutup</button>${infoHTML()}</div>`)}
  spawnPops();watchSound();helpRender();guideUpdate();
  if(S.ires&&U.iresTimer!==S.ires.id){const id=S.ires.id;U.iresTimer=id;setTimeout(()=>{if(S.ires&&S.ires.id===id&&U.iresHide!==id){U.iresHide=id;render()}},6500)}
  if(S.bk&&U.bkTimer!==S.bk.id){const id=S.bk.id;U.bkTimer=id;setTimeout(()=>{if(S.bk&&S.bk.id===id&&U.bkHide!==id){U.bkHide=id;render()}},5000)}
  save();
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');
  if(b){if(b.disabled)return;if(!/^(snd|rollp|rollk)$/.test(b.dataset.a))SFX.click();act(b.dataset.a,+b.dataset.i,b.dataset.t);return}
  const t=e.target.closest('.tile');
  if(t){S.sel=+t.dataset.i;U.info=true;render();return}
  if(e.target.id==='ipop'){U.info=false;render()}
  else if(e.target.id==='help')helpClose();
  else if(e.target.id==='pop'){U.pop=null;render()}
});
document.addEventListener('keydown',e=>{
  const t=e.target.closest&&e.target.closest('.tile');
  if(t&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault();const i=+t.dataset.i;S.sel=i;U.info=true;render();
    const n=document.querySelector(`.tile[data-i="${i}"]`);if(n)n.focus();
  }
  if(e.key==='Enter'&&e.target.id==='jcode')joinRoom(U.jcode);
  if(e.key==='Escape'&&U.helpOpen)helpClose();
  else if(e.key==='Escape'&&U.info){U.info=false;render()}
  else if(e.key==='Escape'&&U.pop!=null){U.pop=null;render()}
  if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.h-br')){e.preventDefault();act('hidecard')}
});
document.addEventListener('input',e=>{
  if(e.target.id==='nick'){U.name=e.target.value;savePrefs()}
  if(e.target.id==='jcode'){e.target.value=e.target.value.toUpperCase();U.jcode=e.target.value}
});
document.addEventListener('change',e=>{
  if(e.target.id==='cnt'){const n=+e.target.value;document.querySelectorAll('.pn').forEach(l=>{const h=+l.dataset.k>=n;l.hidden=h;l.style.display=h?'none':'flex'})}
});
setInterval(()=>{
  if(U.screen!=='game'||!S.players.length)return;
  const g=$('gtv');if(g)g.textContent=mmss(playMs());
  const cv=canVote();if(cv!==U.cvShown&&!S.busy){U.cvShown=cv;render()}
},1000);
setInterval(()=>{if(U.screen==='game'&&S.mode==='online'&&!S.busy&&!canAct()){setH($('act'),actHTML());setH($('mbar'),barHTML())}},10000);

// Penjaga macet: kalau animasi lempar dadu tidak kunjung selesai (tab di-background lama, animasi dibatalkan browser,
// error di tengah jalan), lepaskan kunci setelah ~28 detik supaya permainan tidak membeku.
setInterval(()=>{
  if(U.screen==='game'&&S.busy){
    U.busyTicks=(U.busyTicks|0)+1;
    if(U.busyTicks>=14){U.busyTicks=0;S.busy=false;S.anim=null;S.mover=null;const t=$('toss'),w=$('wl');if(t)t.innerHTML='';if(w)w.innerHTML='';render()}
  }else U.busyTicks=0;
},2000);

function boot(d){
  {const m=/^#([A-Z]{5})$/.exec(location.hash||'');if(m){U.jcode=m[1];history.replaceState(null,'',location.pathname);S=blank();go('online');initOnline();return}}
  if(d&&d.S&&d.S.mode==='local'&&d.U&&d.U.screen==='game'){S=d.S;S.busy=false;S.mover=null;U.tab=d.U.tab|0;go('game')}
  else{S=blank();go('menu')}
  if(PR.code)initOnline();
}
const bd=$('board'),ro=new ResizeObserver(()=>{const t=(bd.offsetWidth/HX.W)+'px';bd.style.setProperty('--t',t);$('wl').style.setProperty('--t',t)});ro.observe(bd);setZoom(defZoom());[PORT,LAND].forEach(m=>m.addEventListener?.('change',()=>setZoom(defZoom())));
const H=window.claude?.hot;
H?.snapshot?.(()=>({S,U}));
ASSETS_READY.then(()=>{buildBoard();H?.ready?H.ready(boot):boot(H?.data??{})}).catch(e=>{document.body.insertAdjacentHTML('afterbegin','<p style="padding:16px;font:600 16px sans-serif">Gagal memuat aset: '+esc(e.message)+'. Jalankan lewat server lokal (lihat README), jangan buka file langsung.</p>');console.error(e)});
