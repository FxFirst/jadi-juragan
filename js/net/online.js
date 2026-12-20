// Mode online (room, sinkronisasi Firebase).
/* ---------- Online ---------- */
const ON={db:null,user:null,me:null,code:null,room:null,lobby:[],unsubs:[],q:Promise.resolve(),ready:false,tried:false};
const U={screen:'menu',tab:0,err:'',name:'',char:0,jcode:'',busy:false};
const CHN=['Bang Peci','Neng Hijab','Kang Iket','Mbak Sanggul'];
let PR={};
try{PR=JSON.parse(localStorage.getItem('juragan-prefs'))||{}}catch(e){}
U.name=PR.name||'';U.char=PR.char|0;
const savePrefs=()=>{try{localStorage.setItem('juragan-prefs',JSON.stringify({name:U.name,char:U.char,code:ON.code||null}))}catch(e){}};
const canAct=()=>S.mode!=='online'||(!!cur()&&cur().uid===ON.me);
const myIdx=()=>S.mode==='online'?S.players.findIndex(p=>p.uid===ON.me):S.turn;
const isHost=()=>!!ON.room&&ON.room.host===ON.me;
const LOCALK=['sel','busy','mover','rolling','confirmEnd','confirmNew','mode','code','anim'];
function push(){
  if(S.mode!=='online'||!ON.db||!S.code)return;
  S.v=(S.v||0)+1;
  const o={};for(const k in S)if(!LOCALK.includes(k))o[k]=S[k];
  ON.db.doc('rooms/'+S.code).update({state:JSON.stringify(o),v:S.v,status:'play'}).catch(()=>toast('Gagal menyimpan ke server. Cek koneksi.'));
}
function toast(m){U.err=m;if(U.screen==='game')$('act').insertAdjacentHTML('afterbegin',`<p class="warn">${esc(m)}</p>`);else renderMenu()}
async function initOnline(){
  if(ON.tried)return;ON.tried=true;
  try{
    ON.db=await window.claude?.use?.('db');
    ON.user=await window.claude?.use?.('user');
    if(ON.user&&ON.user.id)ON.me=await ON.user.id();
  }catch(e){}
  ON.ready=!!(ON.db&&ON.me);
  if(U.screen!=='game')renderMenu();
}
function unsub(){ON.unsubs.forEach(f=>{try{f()}catch(e){}});ON.unsubs=[]}
function subscribe(code){
  unsub();
  ON.unsubs.push(ON.db.doc('rooms/'+code).onSnapshot(s=>{
    if(!s.exists)return;
    ON.room=s.data();
    if(ON.room.status==='play'&&ON.room.state)ON.q=ON.q.then(()=>applyRemote(ON.room)).catch(()=>{});
    else if(U.screen==='lobby')renderMenu();
  },()=>toast('Koneksi ke room terputus.')));
  ON.unsubs.push(ON.db.collection('rooms/'+code+'/cpns').onSnapshot(s=>{ON.cpns={};s.docs.forEach(d=>{const v=d.data();if(v&&v.uid)ON.cpns[v.uid]=v})},()=>{}));
  ON.unsubs.push(ON.db.collection('rooms/'+code+'/votes').onSnapshot(s=>{ON.votes={};s.docs.forEach(d=>{const v=d.data();if(v&&v.uid)ON.votes[v.uid]=v});if(U.screen==='game'&&S.mode==='online'){if(canAct()&&!S.busy&&checkVotes())push();render()}},()=>{}));
  ON.unsubs.push(ON.db.collection('rooms/'+code+'/answers').onSnapshot(s=>{ON.answers={};s.docs.forEach(d=>{const v=d.data();if(v&&v.uid)ON.answers[v.uid]=v})},()=>{}));
  ON.unsubs.push(ON.db.collection('rooms/'+code+'/players').onSnapshot(s=>{
    ON.lobby=s.docs.map(d=>d.data()).filter(p=>p&&p.uid).sort((a,b)=>a.at-b.at);
    if(U.screen==='lobby')renderMenu();
  },()=>{}));
}
async function applyRemote(r){
  let ns;try{ns=JSON.parse(r.state)}catch(e){return}
  const same=S.mode==='online'&&S.code===ON.code&&S.players.length;
  if(same&&(ns.v||0)<=(S.v||0))return;
  if(ns.ver!==GAME_VER&&!U.verWarn){U.verWarn=true;setTimeout(()=>flash('Versi game kamu berbeda dengan temanmu. Muat ulang halaman (Ctrl+Shift+R) supaya sama.',9000),300)}
  if(same&&U.screen==='game'&&ns.roll&&(!S.roll||ns.roll.id!==S.roll.id)){
    S=Object.assign(ns,{mode:'online',code:ON.code,sel:S.sel,busy:true});
    try{await animRoll(ns.roll)}finally{S.busy=false;render()}
    return;
  }
  const sel=S.sel;
  S=Object.assign(ns,{mode:'online',code:ON.code,sel,busy:false});
  if(U.screen==='lobby'||U.screen==='game')go('game');
}
const roomCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random()*24)]).join('');
async function createRoom(){
  if(!ON.ready||U.busy)return;
  if(!U.name.trim()){U.err='Isi nama panggilan dulu.';return renderMenu()}
  U.busy=true;U.err='';renderMenu();
  const code=roomCode();
  try{
    await ON.db.doc('rooms/'+code).set({host:ON.me,status:'lobby',v:0,at:Date.now()});
    await joinRoom(code);
  }catch(e){
    console.error('createRoom gagal:',e);
    const c=(e&&e.code)||'';
    U.err=c==='permission-denied'?'Ditolak server (permission-denied). Tempel isi firebase/firestore.rules ke Firebase → Firestore → Rules, lalu Publish.'
      :c==='unavailable'||c==='failed-precondition'||c==='not-found'?'Database Firestore belum dibuat atau tidak terjangkau ('+c+'). Buat dulu di Firebase → Firestore Database → Create database.'
      :'Gagal membuat room'+(c?' ('+c+')':'')+'. Cek koneksi internet dan aturan Firestore, lalu coba lagi.';
  }
  U.busy=false;renderMenu();
}
async function joinRoom(code){
  code=(code||'').trim().toUpperCase();
  if(!ON.ready||!code)return;
  if(!U.name.trim()){U.err='Isi nama panggilan dulu.';return renderMenu()}
  U.busy=true;U.err='';renderMenu();
  try{
    const rs=await ON.db.doc('rooms/'+code).get();
    if(!rs.exists){U.err='Room '+code+' tidak ditemukan.';return}
    const r=rs.data(),ps=(await ON.db.collection('rooms/'+code+'/players').get()).docs.map(d=>d.data());
    const mine=ps.find(p=>p&&p.uid===ON.me);
    if(r.status!=='lobby'&&!mine){U.err='Permainan di room ini sudah dimulai.';return}
    if(!mine&&ps.length>=4){U.err='Room sudah penuh (4 pemain).';return}
    if(r.status==='lobby')await ON.db.doc(`rooms/${code}/players/${ON.me}`).set({uid:ON.me,name:U.name.trim().slice(0,14),char:U.char,at:mine?mine.at:Date.now()});
    ON.code=code;ON.room=r;savePrefs();
    U.screen='lobby';
    subscribe(code);
  }catch(e){U.err='Tidak bisa masuk room. Cek koneksi internet lalu coba lagi.'}
  finally{U.busy=false;if(U.screen!=='game')renderMenu()}
}
async function startOnline(){
  if(!isHost()||ON.lobby.length<2||U.busy)return;
  U.busy=true;
  const players=ON.lobby.slice(0,4).map((p,i)=>mkP(String(p.name||'Pemain').slice(0,14),i,(p.char|0)%4,p.uid));
  S=newState(players);S.mode='online';S.code=ON.code;
  log(`Permainan online dimulai! Tiap pemain menerima warisan ${fmt(START_MONEY)}. Giliran ${players[0].name}.`);
  S.v=1;
  const o={};for(const k in S)if(!LOCALK.includes(k))o[k]=S[k];
  try{await ON.db.doc('rooms/'+ON.code).update({status:'play',state:JSON.stringify(o),v:1});go('game')}
  catch(e){U.err='Gagal memulai permainan.';renderMenu()}
  U.busy=false;
}
async function leaveRoom(){
  const code=ON.code;
  if(S.mode==='online'&&S.code===code&&(S.phase==='roll'||S.phase==='act')){
    const mi=myIdx();
    if(mi>=0&&!S.players[mi].out){bankrupt(mi,'keluar dari permainan');push()}
  }else if(code&&ON.room&&ON.room.status==='lobby'){try{await ON.db.doc(`rooms/${code}/players/${ON.me}`).delete()}catch(e){}}
  unsub();ON.code=null;ON.room=null;ON.lobby=[];savePrefs();
  S=blank();go('menu');
}
