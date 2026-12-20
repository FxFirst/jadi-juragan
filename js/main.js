// Titik masuk: simpan/muat, render utama, event, boot.
function save(){if(S.mode==='local')try{localStorage.setItem('juragan-nusantara-v2',JSON.stringify(S))}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem('juragan-nusantara-v2'));if(d&&d.phase&&d.players&&d.players.length)return d}catch(e){}return null}

function render(){
  if(U.screen!=='game'||!S.players.length)return;
  if(!S.startAt)S.startAt=Date.now();
  $('board').innerHTML=T.map(tileHTML).join('')+MID;
  $('hud').innerHTML=hudHTML();
  $('mbar').innerHTML=barHTML();
  {const ch=choiceHTML(),ce=$('choice');ce.hidden=!ch;if(ce.innerHTML!==ch)ce.innerHTML=ch}
  $('act').innerHTML=actHTML();
  $('gbar').innerHTML=gbarHTML();
  if(S.phase==='over'){if(!U.overSeen){U.overSeen=true;U.pop=0}}else U.overSeen=false;
  {const qh=quizHTML();if(!qh&&U.pop===3)U.pop=null;$('quiz').hidden=!qh||U.pop!==3;$('quiz').innerHTML=qh;
   $('act').hidden=U.pop!==0;$('pbox').hidden=U.pop!==1&&U.pop!==2;$('pop').hidden=U.pop==null;
   $('ptitle').textContent=POPS[U.pop]?POPS[U.pop][2]:'';$('dock').innerHTML=dockHTML(!!qh)}
  $('tabs').innerHTML=TABS.map((n,i)=>`<button class="tab${i===(U.tab===1?1:0)?' on':''}" data-a="tab" data-i="${i}">${n}</button>`).join('');
  $('pane').innerHTML=paneHTML();
  {const ip=$('ipop');ip.hidden=!(U.info&&S.sel!=null);if(!ip.hidden)ip.innerHTML=`<div class="icard" role="dialog" aria-label="Info petak"><button class="btn s ix" data-a="closeinfo" aria-label="Tutup">Tutup</button>${infoHTML()}</div>`}
  save();
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');
  if(b){if(b.disabled)return;act(b.dataset.a,+b.dataset.i);return}
  const t=e.target.closest('.tile');
  if(t){S.sel=+t.dataset.i;U.info=true;render();return}
  if(e.target.id==='ipop'){U.info=false;render()}
  else if(e.target.id==='pop'){U.pop=null;render()}
});
document.addEventListener('keydown',e=>{
  const t=e.target.closest&&e.target.closest('.tile');
  if(t&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault();const i=+t.dataset.i;S.sel=i;U.info=true;render();
    const n=document.querySelector(`.tile[data-i="${i}"]`);if(n)n.focus();
  }
  if(e.key==='Enter'&&e.target.id==='jcode')joinRoom(U.jcode);
  if(e.key==='Escape'&&U.info){U.info=false;render()}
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
  const g=$('gtime');if(g)g.textContent='Main '+mmss(playMs());
  const cv=canVote();if(cv!==U.cvShown&&!S.busy){U.cvShown=cv;render()}
},1000);
setInterval(()=>{if(U.screen==='game'&&S.mode==='online'&&!S.busy&&!canAct()){$('act').innerHTML=actHTML();$('mbar').innerHTML=barHTML()}},10000);

function boot(d){
  {const m=/^#([A-Z]{5})$/.exec(location.hash||'');if(m){U.jcode=m[1];history.replaceState(null,'',location.pathname);S=blank();go('online');initOnline();return}}
  if(d&&d.S&&d.S.mode==='local'&&d.U&&d.U.screen==='game'){S=d.S;S.busy=false;S.mover=null;U.tab=d.U.tab|0;go('game')}
  else{S=blank();go('menu')}
  if(PR.code)initOnline();
}
const bd=$('board'),ro=new ResizeObserver(()=>{const t=(bd.offsetWidth/HX.W)+'px';bd.style.setProperty('--t',t);$('wl').style.setProperty('--t',t)});ro.observe(bd);setZoom(PORT.matches?1.8:1);PORT.addEventListener?.('change',()=>setZoom(PORT.matches?1.8:1));
const H=window.claude?.hot;
H?.snapshot?.(()=>({S,U}));
ASSETS_READY.then(()=>{buildBoard();H?.ready?H.ready(boot):boot(H?.data??{})}).catch(e=>{document.body.insertAdjacentHTML('afterbegin','<p style="padding:16px;font:600 16px sans-serif">Gagal memuat aset: '+esc(e.message)+'. Jalankan lewat server lokal (lihat README), jangan buka file langsung.</p>');console.error(e)});
