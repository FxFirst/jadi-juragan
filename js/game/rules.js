// Aturan inti: sewa, bayar, penjara, kartu, mendarat di petak.
function cell(i){
  if(i<=7)return[8,8-i];
  if(i<=14)return[8-(i-7),1];
  if(i<=21)return[1,1+(i-14)];
  return[1+(i-21),8];
}
function full(g,pi){return T.every((x,j)=>x.t!=='p'||x.g!==g||(S.own[j]&&S.own[j].o===pi))}
function rent(i){
  const t=T[i],o=S.own[i];
  if(t.t==='p'){const b=base(t);return o.h?b*MULT[o.h]:b*(full(t.g,o.o)?2:1)}
  if(t.t==='tr'){const n=T.reduce((s,x,j)=>s+(x.t==='tr'&&S.own[j]&&S.own[j].o===o.o?1:0),0);return RENT_TR*2**(n-1)}
  return (S.rolled||7)*RENT_UT;
}
// Denda tilang: 10% dari tabungan pemain, dibulatkan ke Rp 2.000, minimal Rp 50.000 (atau semua saldo kalau kurang).
const fineOf=p=>{const m=Math.max(0,p.money);return Math.min(m,Math.max(FINE_MIN,Math.floor(m*FINE_PCT/10)*10))};
function worth(i){
  return S.players[i].money+invWorth(S.players[i])+Object.entries(S.own).reduce((s,[j,o])=>{
    if(o.o!==i)return s;const t=T[j];
    return s+(o.m?Math.floor(t.p/2):t.p)+(t.t==='p'?o.h*hc(t):0);
  },0);
}
function pay(p,to,amt){
  p.money-=amt;
  if(to==null)S.pot+=amt;else S.players[to].money+=amt;
  if(p.money<0)p.debtTo=to;
}
function toJail(p){p.pos=6;p.inJail=true;p.jail=0;S.again=false;S.doubles=0;p.rec=true;fx(S.players.indexOf(p),'sad','Tilang!',0);
  if(p.cpnsOk){p.cpnsOk=false;log(`${p.name} punya catatan TILANG, pelantikan PNS-nya dibatalkan.`)}
  if(p.job==='pns'){if((p.lvl||1)>1){p.lvl--;log(`${p.name} kena kasus, turun pangkat jadi ${jtitle(p)}.`)}else{p.job=null;p.lvl=0;log(`${p.name} kena kasus dan diberhentikan dari PNS.`)}}}
function jumpTo(p,dest){
  const old=p.pos;
  p.pos=dest;
  if(dest<=old)lap(p);
}
function draw(p,kind){
  const deck=kind==='ks'?KS:DU;
  if(!S[kind]||!S[kind].length)S[kind]=shuffle([...deck.keys()]);
  const k=S[kind].shift();S[kind].push(k);
  const c=deck[k];
  S.card={k:kind,t:c.t,id:rid()};
  log(`${kind==='ks'?'Kesempatan':'Dana Umum'} untuk ${p.name}: ${c.t}`);
  if(c.a!=null){if(c.a>=0){p.money+=c.a;fx(S.turn,'happy','+'+sh(c.a),1)}else{pay(p,null,-c.a);fx(S.turn,'sad','-'+sh(-c.a),0)}}
  else if(c.go!=null){jumpTo(p,c.go);land(p)}
  else if(c.back){p.pos=(p.pos-c.back+NT)%NT;land(p)}
  else if(c.phk){
    if(p.job==='pns')log(`${p.name} PNS, kebal PHK. Aman!`);
    else if(p.job){p.job=null;p.lvl=0;p.jl=0;fx(S.turn,'sad','PHK!',0);log(`${p.name} kena PHK, sekarang pengangguran.`)}
    else log(`${p.name} memang belum kerja, jadi aman.`);
  }
  else if(c.offer){
    if(p.cpnsOk){p.money+=OFFER_BONUS;fx(S.turn,'happy','+'+sh(OFFER_BONUS),1);log(`${p.name} sudah lulus CPNS dan tinggal menunggu pelantikan, tidak butuh tawaran kerja. Dapat bonus ${fmt(OFFER_BONUS)}.`)}
    else if(!p.job&&!p.quiz&&(p.tc||0)<JOB_FROM_TURN){p.money+=OFFER_BONUS;fx(S.turn,'happy','+'+sh(OFFER_BONUS),1);log(`${p.name} dapat tawaran kerja, tapi lowongan baru dibuka di putaran kedua. Sebagai gantinya dapat bonus ${fmt(OFFER_BONUS)}.`)}
    else if(!p.job&&!p.quiz){p.quiz={id:rid(),type:'pick',cpns:false};log(`${p.name} dapat tawaran tes kerja!`)}
    else{p.money+=OFFER_BONUS;fx(S.turn,'happy','+'+sh(OFFER_BONUS),1);log(`${p.name} sudah kerja, dapat bonus ${fmt(OFFER_BONUS)}.`)}
  }
  else if(c.free){p.free=(p.free||0)+1}
  else if(c.jail){toJail(p)}
  else if(c.rep){
    let h=0,r=0;
    for(const o of Object.values(S.own))if(o.o===S.turn){if(o.h===4)r++;else h+=o.h}
    const amt=h*c.rep[0]+r*c.rep[1];
    if(amt){pay(p,null,amt);fx(S.turn,'sad','-'+sh(amt),0)}
    log(`Total renovasi ${p.name}: ${fmt(amt)}.`);
  }
  else if(c.each){
    S.players.forEach((q,qi)=>{
      if(qi===S.turn||q.out)return;
      if(c.each>0){pay(q,S.turn,c.each);fx(qi,'sad','-'+sh(c.each),0)}else{pay(p,qi,-c.each);fx(qi,'happy','+'+sh(-c.each),1)}
    });
  }
}
function land(p){
  const i=p.pos,t=T[i];
  S.canBuy=false;S.bank=false;
  if(t.t==='p'||t.t==='tr'||t.t==='ut'){
    const o=S.own[i];
    if(!o){S.canBuy=true;log(`${p.name} mampir di ${t.n}. Tanahnya masih kosong, harga ${fmt(t.p)}.`)}
    else if(o.o===S.turn)log(`${p.name} santai di tanah sendiri, ${t.n}.`);
    else if(o.m)log(`${t.n} sedang digadai. ${p.name} lewat gratis.`);
    else{const r=rent(i);pay(p,o.o,r);fx(o.o,'happy','+'+sh(r),1);fx(S.turn,'sad','-'+sh(r),0);log(`${p.name} bayar sewa ${fmt(r)} ke ${S.players[o.o].name} di ${t.n}.`)}
  }
  else if(t.t==='tax'){pay(p,null,t.v);fx(S.turn,'sad','-'+sh(t.v),0);log(`${p.name} kena Pajak Gengsi ${fmt(t.v)}. Masuk Kas Pajak.`)}
  else if(t.t==='tol'){pay(p,null,TOL);log(`${p.name} masuk JALAN TOL, bayar ${fmt(TOL)} lalu melaju bebas hambatan ke BANSOS.`);p.pos=18;land(p)}
  else if(t.t==='bank'){S.bank=true;log(`${p.name} mampir ke BANK JURAGAN. Bisa investasi atau pinjam KUR.`)}
  else if(t.t==='leb'){const amt=p.job?JOBS[p.job].g[(p.lvl||1)-1]:ANGPAU;p.money+=amt;fx(S.turn,'happy','THR +'+sh(amt),1);log(`${p.name} libur Lebaran, dapat ${p.job?'THR':'angpau keluarga'} ${fmt(amt)}.`)}
  else if(t.t==='park'){
    // Kas Pajak diambil SEMUA oleh pemain yang mendarat di BANSOS (bukan dibagi ke semua pemain).
    const take=S.pot;
    if(take>0){
      p.money+=take;S.pot=0;fx(S.players.indexOf(p),'happy','Bansos +'+sh(take),1);
      log(`${p.name} mendarat di BANSOS dan mengambil seluruh Kas Pajak ${fmt(take)}!`);
    }
    else log(`${p.name} mampir ke posko BANSOS. Kas Pajak masih kosong.`);
  }
  else if(t.t==='gojail'){log(`${p.name} kena RAZIA! Langsung ke pos TILANG.`);toJail(p)}
  else if(t.t==='du'||t.t==='ks')draw(p,t.t);
  else if(t.t==='jail')log(`${p.name} cuma lewat pos TILANG.`);
}
async function walk(p,n){
  S.mover=S.players.indexOf(p);if(S.mood)S.mood[S.mover]=null;
  for(let k=0;k<n;k++){
    p.pos=(p.pos+1)%NT;
    if(p.pos===0){p.money+=200;log(`${p.name} lewat GAJIAN, +${fmt(200)}.`);fx(S.players.indexOf(p),'happy','+'+sh(200),1)}
    render();
    await sleep(reduce?0:150);
  }
  S.mover=null;
}
