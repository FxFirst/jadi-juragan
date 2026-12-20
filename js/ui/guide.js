// Panduan pemain baru: gelembung tips kontekstual (#coach) + halaman Bantuan (#help).
// Prinsip: jangan menjelaskan semuanya di awal. Tiap tips hanya muncul SEKALI, tepat saat situasinya terjadi.
const GKEY='jn-guide-v1';
const GST=(()=>{try{const d=JSON.parse(localStorage.getItem(GKEY));if(d&&typeof d==='object')return{seen:d.seen||{},off:!!d.off}}catch(e){}return{seen:{},off:false}})();
const gSave=()=>{try{localStorage.setItem(GKEY,JSON.stringify(GST))}catch(e){}};
let gShown=null;   // id tips yang sedang tampil
let gKey='';       // penanda isi gelembung, supaya DOM tidak dibangun ulang tiap render

function gPick(){
  if(GST.off||U.screen!=='game'||!S.players.length||S.phase==='over')return null;
  if(U.pop!=null||U.info||U.helpOpen)return null;
  const canTurn=canAct();
  for(const g of GUIDE_TIPS){
    if(GST.seen[g.id])continue;
    if(g.turn!==false&&!canTurn)continue;
    let ok=false;try{ok=g.when()}catch(e){ok=false}
    if(ok)return g;
  }
  return null;
}
function gClearHL(){document.querySelectorAll('.coach-hl').forEach(e=>e.classList.remove('coach-hl'))}
function gApplyHL(g){
  gClearHL();
  if(!g||!g.at)return;
  const all=document.querySelectorAll(g.at);
  // '#mbar .btn' menyorot semua tombol aksi; selector lain hanya elemen pertama.
  (g.at.includes('.btn')?[...all]:[...all].slice(0,1)).forEach(e=>e.classList.add('coach-hl'));
}
function guideUpdate(){
  const el=$('coach');if(!el)return;
  const g=gPick();
  // Tips yang tadinya tampil lalu hilang karena pemain sudah melangkah (bukan ditutup): anggap sudah dipahami.
  if(gShown&&(!g||g.id!==gShown)){GST.seen[gShown]=true;gSave();}
  gShown=g?g.id:null;
  if(!g||g.card){if(!el.hidden){el.hidden=true;el.innerHTML='';gKey=''}gClearHL();return}
  const n=Object.keys(GST.seen).length,k=g.id;
  if(gKey!==k){
    gKey=k;
    el.innerHTML=`<div class="cv" aria-hidden="true">💡</div><div class="cb"><b class="ct">${g.t}</b><p>${g.x}</p><div class="cr"><button class="btn s gold" data-a="gok">Mengerti</button>${g.help?`<button class="btn s" data-a="help" data-t="${g.help}">Selengkapnya</button>`:''}<button class="cx" data-a="gtoff">Matikan panduan</button></div></div>`;
    el.hidden=false;
    el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
  }
  gApplyHL(g);
}
function guideOk(){if(gShown){GST.seen[gShown]=true;gSave()}gShown=null;gKey='';render()}
// Tips yang menempel pada kartu di tengah layar (kartu beli): tampil di dalam kartu, bukan gelembung, supaya tombolnya tidak tertutup.
function cardHintHTML(){const g=gPick();if(!g||!g.card)return '';gShown=g.id;return `<div class="chint"><b>💡 ${g.t}</b><p>${g.x}</p><div class="cr"><button class="btn s gold" data-a="gok">Mengerti</button><button class="cx" data-a="gtoff">Matikan panduan</button></div></div>`}
function guideOff(){GST.off=true;gSave();gShown=null;gKey='';render();flash('Panduan dimatikan. Bisa dinyalakan lagi di Bantuan (ikon ❓).')}
function guideReset(){GST.seen={};GST.off=false;gSave();gShown=null;gKey='';flash('Panduan dinyalakan lagi dari awal.')}

// ---------- Halaman Bantuan ----------
function helpListHTML(open){
  return HELP_TOPICS.map(h=>`<details class="ht" id="ht-${h.id}"${(open?open===h.id:h.q)?' open':''}><summary><i>${h.i}</i><span>${h.t}</span></summary><div class="hb">${h.x.map(p=>`<p>${p}</p>`).join('')}</div></details>`).join('');
}
function helpHTML(){
  const off=GST.off;
  return `<div class="hcard" role="dialog" aria-modal="true" aria-labelledby="htitle"><header class="hhead"><h2 id="htitle">❓ Bantuan</h2><button class="btn s" data-a="closehelp" aria-label="Tutup bantuan">✕</button></header>
<div class="hbody"><p class="hlead">Baru pertama main? Tenang, game ini dijelaskan sambil jalan. Buka bagian yang kamu butuhkan saja.</p>${helpListHTML(U.helpTopic)}
<div class="hfoot"><p class="qt">Tips yang muncul saat bermain: <b>${off?'mati':'menyala'}</b></p><div class="acts">${off?`<button class="btn s gold" data-a="guideon">Nyalakan panduan</button>`:`<button class="btn s" data-a="gtoff">Matikan panduan</button>`}<button class="btn s" data-a="greset">Ulangi panduan dari awal</button></div></div></div></div>`;
}
function helpRender(){
  const el=$('help');if(!el)return;
  el.hidden=!U.helpOpen;
  if(U.helpOpen){setH(el,helpHTML())}
}
function helpOpen(topic){
  U.helpOpen=true;U.helpTopic=topic||null;
  helpRender();guideUpdate();
  if(topic){const d=document.getElementById('ht-'+topic);if(d){d.scrollIntoView({block:'start'})}}
}
function helpClose(){U.helpOpen=false;U.helpTopic=null;helpRender();guideUpdate()}
