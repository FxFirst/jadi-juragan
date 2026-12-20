// Render panel HUD, aksi, pemain, aset, info, kuis.
// Saldo & kas yang DITAMPILKAN: selama dadu dilempar dan bidak berjalan, tampilkan angka sebelum lemparan
// supaya hasilnya baru terlihat setelah bidak sampai.
const preRoll=()=>S.busy&&S.roll&&S.roll.pre?S.roll.pre:null;
const dMoney=i=>{const r=preRoll();return r&&r.m[i]!=null?r.m[i]:S.players[i].money};
const dPot=()=>{const r=preRoll();return r?r.pot:S.pot};
const CPNSVG=`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="7" width="22" height="29" rx="3" fill="#fff" stroke="#1b1b1b" stroke-width="2.4"/><rect x="15" y="4" width="10" height="6" rx="2" fill="#d7263d" stroke="#1b1b1b" stroke-width="2"/><path d="M14 17h12M14 22h12M14 27h7" stroke="#1b1b1b" stroke-width="2.2" stroke-linecap="round"/><path d="M24 28l3 3 5-6" fill="none" stroke="#139a4f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const POTSVG=`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 15h22l-2 19q-9 4-18 0Z" fill="#ffe9a8" stroke="#1b1b1b" stroke-width="2.4" stroke-linejoin="round"/><rect x="7" y="10" width="26" height="6" rx="2" fill="#f5c518" stroke="#1b1b1b" stroke-width="2.4"/><rect x="16" y="11.6" width="8" height="2.6" rx="1.3" fill="#1b1b1b"/><circle cx="20" cy="25" r="5.4" fill="#f5c518" stroke="#1b1b1b" stroke-width="2"/><text x="20" y="27.4" font-size="6.4" font-weight="700" text-anchor="middle" fill="#1b1b1b" font-family="Rubik,sans-serif">Rp</text></svg>`;
function hudHTML(){
  const p=S.players[S.turn],live=p&&(S.phase==='roll'||S.phase==='act');
  let h=`<div class="h-tl"><div class="hlogo">Juragan<br>Nusantara</div></div>`;
  const pot=dPot();
  const left=cpnsLeft(),open=!!S.cpns;
  h+=`<div class="h-tr">${live?`<span class="chip turn">${dot(p)}<span class="tn"><small>Giliran </small>${esc(p.name)}</span><span class="jt">${esc(jtitle(p))}</span></span>`:''}${S.players.length?`<div class="icos"><button class="ico cpn${open?' hot':''}${U.tip===1?' on':''}" data-a="tip" data-i="1" aria-label="${open?'Tes CPNS dibuka':'Tes CPNS '+left+' putaran lagi'}" title="Tes CPNS">${CPNSVG}<b>${open?'Buka!':left+' put.'}</b></button><button class="ico pot${U.tip===0?' on':''}" data-a="tip" data-i="0" aria-label="Kas Pajak ${fmt(pot)}" title="Kas Pajak">${POTSVG}<b>${sh(pot)}</b></button></div>`:''}${U.tip===0&&S.players.length?`<div class="tip">Kas Pajak <b>${fmt(pot)}</b><small>Dari pajak, denda, dan tol. Seluruhnya diambil oleh pemain yang mendarat di BANSOS.</small></div>`:''}${U.tip===1&&S.players.length?`<div class="tip">${open?'Tes CPNS sedang dibuka!':'Tes CPNS <b>'+left+' putaran lagi</b>'}<small>${open?'Calon PNS dan PNS yang mau naik pangkat bisa ikut. Buka ikon soal di kiri.':'Dibuka untuk calon PNS baru dan PNS yang mau naik pangkat. 5 soal, lulus minimal 4 benar.'}</small></div>`:''}</div>`;
  const rollable=live&&S.phase==='roll'&&!S.busy&&canAct();
  const pr=preRoll(),empty=S.busy&&S.anim&&S.anim.hide;
  h+=`<div class="h-bl${rollable?' ready':''}"><div class="ember${empty?' empty':''}" id="ember" data-a="skin" role="button" tabindex="0" aria-label="Ganti skin dadu" title="Ketuk untuk ganti skin dadu">${emberSVG(pr&&pr.d||S.dice)}</div></div>`;
  if(S.card&&!S.busy&&U.cardHide!==S.card.id)h+=`<div class="h-br" data-a="hidecard" role="button" tabindex="0" aria-label="Tutup kartu" title="Ketuk untuk menutup"><div class="cardx ${S.card.k}"><b>${S.card.k==='ks'?'Kesempatan':'Dana Umum'}</b>${esc(S.card.t)}</div></div>`;
  return h;
}
// Kartu di tengah layar: pengumuman bangkrut, peringatan saldo minus, atau keputusan beli.
function bkHTML(){
  if(!S.bk||U.bkHide===S.bk.id)return '';
  return `<div class="ccard bkc" role="alertdialog" aria-label="Bangkrut"><div class="cband" style="background:#d7263d">Bangkrut</div><div class="bkic">💸</div><h3>${esc(S.bk.n)} bangkrut!</h3><p class="cdesc">${esc(S.bk.t)}</p><div class="cbtn one">${btn('bkhide','Oke','gold')}</div></div>`;
}
function debtHTML(){
  if(S.busy||!canAct()||(S.phase!=='roll'&&S.phase!=='act')||U.pop!=null||U.info)return '';
  const p=cur();if(!p||p.out||p.money>=0)return '';
  return `<div class="ccard bkc" role="alertdialog" aria-label="Saldo minus"><div class="cband" style="background:#d7263d">Saldo minus</div><div class="bkic">⚠️</div><h3>${fmt(p.money)}</h3><p class="cdesc">Jual bangunan, gadai tanah, atau cairkan investasi sampai saldo tidak minus lagi. Kalau tidak sanggup, nyatakan bangkrut.</p><div class="cbtn">${btn('bankrupt','Bangkrut','danger')}${btn('goaset','Atur aset','gold')}</div></div>`;
}
// Kartu hasil investasi/cicilan yang jatuh tempo di awal giliran: tampil di tengah layar beberapa detik.
const INVIC=['🏦','📊','📈','₿'];
function invHTML(){
  const r=S.ires;if(!r||U.iresHide===r.id||S.busy||r.pi!==S.turn||S.phase==='over')return '';
  const p=S.players[r.pi];if(!p)return '';
  const net=r.items.reduce((s,x)=>s+x.g,0),up=net>=0;
  const rows=r.items.map(x=>{
    const gg=x.g>=0;
    return `<div class="irow"><span class="iic">${x.loan?'💳':INVIC[x.k]||'💰'}</span><div class="itx"><b>${esc(x.n)}</b><small>${x.loan?'Dibayar dari saldo':'Modal '+sh(x.amt)+' → cair '+sh(x.out)}</small></div><div class="ign ${gg?'up':'dn'}">${gg?'+':'−'}${sh(Math.abs(x.g))}${x.loan?'':`<small>${gg?'+':'−'}${Math.abs(x.pct)}%</small>`}</div></div>`;
  }).join('');
  const loanOnly=r.items.every(x=>x.loan);
  return `<div class="ccard ivc" role="dialog" aria-label="Investasi cair"><div class="cband" style="background:${loanOnly?'#8a5a2b':up?'#139a4f':'#d7263d'}">${loanOnly?'Cicilan jatuh tempo':'Investasi cair'} · ${esc(p.name)}</div><div class="irows">${rows}</div>${r.items.length>1?`<div class="itot ${up?'up':'dn'}">Total ${up?'untung':'rugi'} ${fmt(Math.abs(net))}</div>`:`<div class="itot ${up?'up':'dn'}">${loanOnly?'Saldo berkurang':up?'Untung':'Rugi'} ${fmt(Math.abs(net))}</div>`}<div class="cbtn one">${btn('ireshide','Oke','gold')}</div></div>`;
}
function choiceHTML(){return bkHTML()||debtHTML()||invHTML()||buyHTML()}
function buyHTML(){
  if(S.busy||!canAct()||S.phase!=='act'||!S.canBuy||U.pop!=null||U.info)return '';
  const p=cur();if(!p||p.money<0)return '';
  const t=T[p.pos],bp=buyPrice(p,t),col=t.t==='p'?G[t.g].c:'#5b6b7c';
  const grp=t.t==='p'?G[t.g].n:t.t==='tr'?'Transportasi':'Utilitas';
  const sewa=t.t==='p'?fmt(base(t)):t.t==='tr'?fmt(RENT_TR):'dadu × '+fmt(RENT_UT);
  const short=p.money<bp;
  return `<div class="ccard" role="dialog" aria-label="Beli ${esc(t.n)}?">
<div class="cband" style="background:${col}">${grp}</div>
<div class="cart"><svg viewBox="0 0 40 30">${ART[t.a]||''}</svg></div>
<h3>${t.n}</h3>${(()=>{const h=cardHintHTML();return h||`<p class="cdesc">${t.d}</p>`})()}
<div class="cstats"><div><small>Harga</small><b>${fmt(bp)}</b>${bp<t.p?'<em>harga nawar</em>':''}</div><div><small>Sewa</small><b>${sewa}</b></div></div>
<p class="cmoney${short?' neg':''}">Saldo ${esc(p.name)}: ${fmt(p.money)}${short?' · belum cukup':''}</p>
<div class="cbtn">${btn('end','Lewati','')}${btn('buy','Beli','gold',short)}</div></div>`;
}
function turnsLeft(pi){
  const N=S.players.length,act=S.players.filter(p=>!p.out).length;
  if(pi===S.turn)return act;
  let n=0,t=S.turn;
  for(let k=0;k<N;k++){t=(t+1)%N;if(S.players[t].out)continue;n++;if(t===pi)return n}
  return n;
}
const quizAny=()=>cpnsHTML()+jobQuizHTML();
function quizHTML(){return S.busy?'':quizAny()}
function jobQuizHTML(){
  if(S.phase!=='roll'&&S.phase!=='act')return '';
  const list=S.players.map((p,pi)=>({p,pi})).filter(x=>!x.p.out&&x.p.quiz&&(S.mode!=='online'||x.p.uid===ON.me));
  return list.map(({p,pi})=>{
    const q=p.quiz,on=S.mode==='online',who=on?'kamu':esc(p.name),myTurn=pi===S.turn&&canAct()&&!S.busy;
    if(q.type==='pick'){
      const opts=JOBLIST.filter(j=>j==='pns'?q.cpns:!q.only);
      return `<div class="qz"><b class="qh">${q.only?'Pendaftaran CPNS dibuka':'Tawaran kerja'} untuk ${who}</b><p class="qt">${q.only?'Mau banting setir jadi PNS? Pilih lalu kerjakan soal CPNS.':'Pilih pekerjaan, lalu kerjakan soal tesnya.'}${myTurn?'':' Pilihan hanya bisa diambil di giliran ini.'}</p><div class="qo">${opts.map(j=>`<button class="btn s" data-a="pickjob" data-i="${JOBLIST.indexOf(j)}"${myTurn?'':' disabled'}><b>${JOBS[j].n}</b><small>gaji ${sh(JOBS[j].g[0])}${j==='pns'?' + tunjangan':''}</small></button>`).join('')}<button class="btn s" data-a="skipjob"${myTurn?'':' disabled'}>${q.only?'Tetap di pekerjaan sekarang':'Nanti saja'}</button></div></div>`;
    }
    const pool=poolOf(q),idx=qIdx(q),ans=(U.ans&&U.ans[q.id])||[],left=turnsLeft(pi),tot=idx.length;
    const ttl=q.kind==='promo'?'Tes naik jabatan':q.kind==='cpns'?'Tes CPNS':'Tes kerja '+JOBS[q.job].n;
    const wrong=ans.length&&pool[idx[ans.length-1]].a!==ans[ans.length-1],fin=ans.length&&(wrong||ans.length>=tot);
    if(fin){const it=pool[idx[ans.length-1]],sent=ans[ans.length-1],good=sent===it.a;return `<div class="qz"><b class="qh">${ttl}</b><p class="qq">${esc(it.q)}</p><p class="${good?'ok':'warn'}">Jawabanmu: ${esc(it.o[sent])}. ${good?(ans.length>=tot?'Semua benar!':'Benar!'):'Salah.'} Hasilnya berlaku saat giliranmu tiba.</p></div>`}
    const n=Math.max(q.n|0,ans.length),it=pool[idx[n]];
    return `<div class="qz"><b class="qh">${ttl} · soal ${n+1} dari ${tot} · ${who}</b><p class="qq">${esc(it.q)}</p><div class="qo">${it.o.map((o,k)=>`<button class="btn s" data-a="ans" data-i="${pi*10+k}"${S.busy?' disabled':''}>${esc(o)}</button>`).join('')}</div><p class="qt">Jawab ${tot} soal dengan benar sebelum giliran ${who} berikutnya · ${left} giliran lagi. Salah satu atau belum dijawab, dianggap gagal.</p></div>`;
  }).join('');
}
async function showCard(c){
  U.cardSeen=c.id;SFX.card();
  const box=$('toss');if(!box||reduce||!box.clientWidth)return;
  const deckEl=document.querySelector(`.deck.${c.k} .tp`),vr=box.getBoundingClientRect();
  let sx=0,sy=0;
  if(deckEl){const r=deckEl.getBoundingClientRect();sx=r.left+r.width/2-(vr.left+vr.width/2);sy=r.top+r.height/2-(vr.top+vr.height/2)}
  const el=document.createElement('div');el.className='fcard '+c.k;
  el.innerHTML=`<div class="fin"><div class="fb">${c.k==='ks'?'Kesempatan':'Dana Umum'}<span>?</span></div><div class="ff"><b>${c.k==='ks'?'Kesempatan':'Dana Umum'}</b><p></p></div></div>`;
  el.querySelector('.ff p').textContent=c.t;
  box.appendChild(el);
  el.animate([{transform:`translate(${sx}px,${sy}px) scale(.2)`},{transform:'translate(0,-12px) scale(1.04)',offset:.65},{transform:'none'}],{duration:750,easing:'ease-out',fill:'forwards'});
  el.firstChild.animate([{transform:'rotateY(180deg)'},{transform:'rotateY(180deg)',offset:.4},{transform:'rotateY(0deg)'}],{duration:950,easing:'ease-out',fill:'forwards'});
  await sleep(3000);
  await el.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished.catch(()=>{});
  el.remove();
}
function bankHTML(p){
  const k=U.bk|0,n=invActive(p).length,ln=hasLoan(p),bonus=p.job==='pns'&&k===0?' Bonus PNS +5%.':p.job==='usaha'&&k===2?' Bonus pengusaha +10%.':'';
  return `<div class="bank"><b class="qh">Bank Juragan</b><p class="qt">Pilih produk lalu nominal. Hasilnya cair otomatis di awal giliranmu nanti. Investasi aktif ${n}/3.</p>
<div class="bkp">${INV.map((v,i)=>`<button class="tab${i===k?' on':''}" data-a="bkp" data-i="${i}">${v.n}</button>`).join('')}</div>
<p class="qt">${INV[k].d}${bonus}</p>
<div class="acts">${AMT.map((a,ai)=>btnI('inv',k*10+ai,fmt(a),'',p.money<a||n>=3)).join('')}</div>
<p class="qt" style="margin-top:10px"><b>Pinjaman KUR</b>${ln?': lunasi dulu pinjamanmu sebelum pinjam lagi.':': uang langsung cair, dipotong otomatis saat jatuh tempo.'}</p>
<div class="acts">${LOAN.map((l,li)=>btnI('loan',li,`Pinjam ${fmt(l.a)}, kembali ${fmt(Math.round(l.a*(1+l.r)))} dalam ${l.turns} giliran`,'',ln)).join('')}</div></div>`;
}
function cpnsHTML(){
  const c=S.cpns;if(!c||(S.phase!=='roll'&&S.phase!=='act'))return '';
  U.cj=U.cj||{};U.cans=U.cans||{};
  return c.elig.filter(pi=>!c.done.includes(pi)&&!S.players[pi].out&&(S.mode!=='online'||S.players[pi].uid===ON.me)).map(pi=>{
    const p=S.players[pi],on=S.mode==='online',who=on?'kamu':esc(p.name),key=c.id+':'+pi,st=U.cj[key];
    if(st==='no')return '';
    const a=(on?U.cans[c.id]:c.ans[pi])||[];
    if(!st&&!a.length)return `<div class="qz cp"><b class="qh">${p.job==='pns'?'Tes CPNS: kenaikan pangkat':'Tes CPNS dibuka'}</b><p class="qt">Untuk ${who}. 5 soal, lulus minimal 4 benar. ${p.job==='pns'?`Lulus: naik dari ${esc(jtitle(p))} ke ${esc(JOBS.pns.t[Math.min(2,p.lvl||1)])}. Gagal tidak menurunkan pangkat.`:'Lulus tidak langsung jadi PNS: kamu harus lewat GAJIAN lagi untuk dilantik. Setelah itu gajinya kecil, tapi dapat tunjangan tiap melangkah (makin jauh dari Jakarta makin besar), bonus deposito, dan kebal PHK.'} Tidak memakan giliran.</p><div class="qo">${btnI('cpj',pi,p.job==='pns'?'Ikut tes naik pangkat':'Ikut tes CPNS','gold')}${btnI('cpx',pi,'Tidak ikut')}</div></div>`;
    const qs=cpnsQs(pi);
    if(a.length>=CPN.n){const ok=qs.filter((qi,k)=>a[k]===Q.cpns[qi].a).length;return `<div class="qz cp"><b class="qh">Tes CPNS selesai</b><p class="${ok>=CPN.pass?'ok':'warn'}">${ok}/5 benar. ${ok>=CPN.pass?'Kemungkinan lulus!':'Belum cukup untuk lulus.'} Hasil resmi diumumkan saat giliran ${who} tiba.</p></div>`}
    const it=Q.cpns[qs[a.length]];
    return `<div class="qz cp"><b class="qh">Tes CPNS · soal ${a.length+1}/5 · ${who}</b><p class="qq">${esc(it.q)}</p><div class="qo">${it.o.map((o,k)=>btnI('cpa',pi*10+k,esc(o))).join('')}</div><p class="qt">Jawab semua sebelum giliran ${who} berikutnya. Belum selesai = gagal.</p></div>`;
  }).join('');
}
function gbarHTML(){
  const mi=myIdx(),me=S.players[mi>=0?mi:S.turn];
  const mv=me?dMoney(S.players.indexOf(me)):0;
  return `<button class="btn s gm" data-a="tomenu" aria-label="Menu"><b>←</b><span>Menu</span></button><span class="gtitle">Juragan Nusantara</span>${S.mode==='online'?`<span class="chip k rm"><small>Room </small>${esc(S.code||'')}</span>`:''}<button class="btn s gsn" data-a="snd" aria-label="${SFX.on?'Matikan suara':'Nyalakan suara'}" title="Suara">${SFX.on?'🔊':'🔇'}</button><span class="chip k" id="gtime"><i>⏱</i><small>Main </small><span id="gtv">${mmss(playMs())}</span></span>`+
    (me?`<span class="chip wal" title="${S.mode==='online'?'Dompetku':'Saldo '+esc(me.name)}: ${fmt(mv)}">${dot(me)}<span class="wl">${S.mode==='online'?'Dompetku':'Saldo '+esc(me.name)}</span><b class="wv ${mv<0?'neg':''}"><span class="full">${fmt(mv)}</span><span class="sho">${sh(mv)}</span></b></span>`:'');
}
function actHTML(){
  if(S.phase==='over'){
    const rk=S.players.map((p,i)=>({p,w:p.out?null:worth(i)})).sort((a,b)=>(b.w??-1e9)-(a.w??-1e9));
    return `<h2>Juragan terkaya: ${esc(rk[0].p.name)}</h2><ol class="rank">${rk.map(r=>`<li>${dot(r.p)}${esc(r.p.name)}<span class="money">${r.w==null?'Bangkrut':fmt(r.w)}</span></li>`).join('')}</ol><p class="muted" style="font-size:14px">Kekayaan = saldo + harga tanah + bangunan + investasi, dikurangi pinjaman. Tanah yang digadai dihitung setengah.</p><div class="acts">${btn('new',S.mode==='online'?'Keluar ke menu':'Main lagi','pri big')}</div>`;
  }
  const p=cur();if(!p)return '';
  const mine=canAct(),on=S.mode==='online';
  let h=`<p class="who">${dot(p)}Giliran <b>${esc(p.name)}</b>${on&&mine?' (kamu)':''}<span class="${dMoney(S.turn)<0?'neg':''}">${fmt(dMoney(S.turn))}</span></p>`+(S.log.length&&!S.busy?`<p class="lastlog">${esc(S.log[0])}</p>`:'');
  if(S.busy)return h+'<p class="muted">Dadu dilempar, bidak berjalan...</p>';
  if(!mine){
    const idle=Date.now()-(S.turnAt||0)>60000;
    return h+`<p class="muted">Menunggu ${esc(p.name)} ${S.phase==='roll'?'melempar dadu':'menyelesaikan giliran'}...</p>`+(idle?`<div class="acts">${btn('skip','Lewati giliran '+esc(p.name)+' (tidak aktif)','s')}</div>`:'');
  }
  let b='';
  if(S.phase==='roll'){
    if(p.inJail){
      h+=`<p>${on?'Kamu':esc(p.name)} sedang ditahan di pos TILANG (percobaan ${p.jail}/3). Lempar dadu untuk coba dobel.</p>`;
      b+=btn('rollp','Lempar pelan','')+btn('rollk','Lempar kencang','gold');
      b+=btn('payjail','Bayar denda '+fmt(fineOf(p)),'',p.money<=0);
      if(p.free)b+=btn('usefree','Pakai Bebas Tilang','gold');
    }else{
      h+=`<p class="muted">Posisi: ${T[p.pos].n}.${S.again?' Dapat dobel, lempar lagi!':''} Lempar pelan cenderung angka kecil, kencang cenderung angka besar.</p>`;
      b+=btn('rollp','Lempar pelan','big')+btn('rollk','Lempar kencang!','gold big');
    }
  }else{
    const t=T[p.pos];
    h+=`<p class="muted">Mendarat di ${t.n}.</p>`;
    if(S.canBuy){
      h+=`<p>${t.n} belum ada pemiliknya. Mau dibeli?</p>`;
      b+=btn('buy','Beli '+fmt(buyPrice(p,t))+(buyPrice(p,t)<t.p?' (nawar)':''),'gold',p.money<buyPrice(p,t));
    }
    b+=btn('end',S.again&&!p.inJail?'Lanjut, lempar lagi':(S.canBuy?'Tidak beli, selesai':'Selesai giliran'),'pri',p.money<0);
    if(S.bank)b=bankHTML(p)+b;
  }
  if(p.money<0){
    h+=`<p class="warn">Saldo minus ${fmt(-p.money)}. Gadai tanah, jual rumah, atau cairkan investasi di tab Properti dan Perbankan dulu, atau nyatakan bangkrut.</p>`;
    b+=btn('bankrupt','Nyatakan bangkrut','danger');
  }
  return h+`<div class="acts">${b}</div>`;
}
function plHTML(){
  return S.players.map((p,i)=>{
    const n=Object.values(S.own).filter(o=>o.o===i).length;
    const info=p.out?'Keluar / bangkrut':`${jtitle(p)}${p.job?' '+'★'.repeat(p.lvl||1):''} · ${T[posOf(i)].n}${p.inJail?' · ditahan':''} · ${n} aset${p.free?' · Bebas Tilang ×'+p.free:''}`;
    const you=S.mode==='online'&&p.uid===ON.me?' (kamu)':'';
    return `<div class="pl${i===S.turn&&S.phase!=='over'?' now':''}${p.out?' out':''}">${dot(p)}<div><b>${esc(p.name)}${you}</b><small>${info}</small></div><span class="money${dMoney(i)<0?' neg':''}">${fmt(dMoney(i))}</span></div>`;
  }).join('');
}
function asHTML(){
  if(S.phase==='over')return '<p class="muted" style="margin:0">Permainan sudah selesai.</p>';
  const pi=myIdx(),p=S.players[pi];
  if(!p)return '<p class="muted" style="margin:0">Kamu menonton permainan ini.</p>';
  const mine=T.map((t,j)=>j).filter(j=>S.own[j]&&S.own[j].o===pi);
  const who=S.mode==='online'?'Kamu':esc(p.name);
  const pv=mine.reduce((s,j)=>{const t=T[j],o=S.own[j];return s+(o.m?Math.floor(t.p/2):t.p)+(t.t==='p'?o.h*hc(t):0)},0);
  const ivh=mine.length?`<div class="sumrow"><span>Nilai properti</span><b>${fmt(pv)}</b><small>${mine.length} petak · tanah + bangunan (digadai dihitung setengah)</small></div>`:'';
  if(!mine.length)return ivh+`<p class="muted" style="margin:0">${who} belum punya tanah.</p>`;
  const live=(S.phase==='roll'||S.phase==='act')&&!S.busy&&canAct()&&pi===S.turn;
  return ivh+(live?'':'<p class="muted" style="margin:0 0 8px;font-size:14px">Bangun, jual, dan gadai bisa dilakukan saat giliranmu.</p>')+mine.map(j=>{
    const t=T[j],o=S.own[j];
    let st=o.m?'Digadai':t.t==='p'?(o.h===4?'Ruko':o.h?o.h+' rumah':(full(t.g,pi)?'Satu wilayah, sewa dobel':'Tanah kosong')):(t.t==='tr'?'Transportasi':'Utilitas');
    const sewa=o.m?'':' · sewa '+(t.t==='ut'?fmt(RENT_UT)+' × dadu':sh(rent(j)));
    let b='';
    if(live){
      if(t.t==='p'&&!o.m){
        const gm=T.some((x,k)=>x.t==='p'&&x.g===t.g&&S.own[k]&&S.own[k].m);
        if(full(t.g,pi)&&o.h<4)b+=btnI('build',j,(o.h===3?'Bangun ruko ':'+ Rumah ')+sh(buildCost(p,t)),'',p.money<buildCost(p,t)||gm);
        if(o.h)b+=btnI('sell',j,'Jual bangunan +'+sh(hc(t)/2));
      }
      if(!o.m&&!o.h)b+=btnI('mort',j,'Gadai +'+sh(Math.floor(t.p/2)));
      if(o.m)b+=btnI('unmort',j,'Tebus '+sh(Math.ceil(t.p*.55)),'',p.money<Math.ceil(t.p*.55));
    }
    return `<div class="asset"><i class="sw" style="background:${t.t==='p'?G[t.g].c:'#8a7a7c'}"></i><div><b>${t.n}</b><small>${st}${sewa}</small></div><div class="ab">${b}</div></div>`;
  }).join('');
}
// Tab Perbankan: investasi (bisa dicairkan dini dengan potongan 10%) dan pinjaman KUR (kewajiban).
function bankAssetHTML(){
  if(S.phase==='over')return '<p class="muted" style="margin:0">Permainan sudah selesai.</p>';
  const pi=myIdx(),p=S.players[pi];
  if(!p)return '<p class="muted" style="margin:0">Kamu menonton permainan ini.</p>';
  const inv=(p.inv||[]).map((x,idx)=>({x,idx})),acts=inv.filter(r=>!r.x.loan),loans=inv.filter(r=>r.x.loan);
  const live=(S.phase==='roll'||S.phase==='act')&&!S.busy&&canAct()&&pi===S.turn;
  const sale=acts.reduce((s,r)=>s+invSale(r.x),0),owe=loans.reduce((s,r)=>s+r.x.back,0),modal=acts.reduce((s,r)=>s+r.x.amt,0);
  if(!inv.length)return '<p class="muted" style="margin:0">Belum ada investasi atau pinjaman. Mampir ke petak BANK untuk investasi (deposito, reksa dana, saham, kripto) atau pinjam KUR.</p>';
  let h=`<div class="sumrow"><span>Nilai perbankan bersih</span><b class="${sale-owe<0?'neg':''}">${fmt(sale-owe)}</b><small>Nilai jual investasi ${sh(sale)} dikurangi pinjaman ${sh(owe)} · modal tertanam ${sh(modal)}</small></div>`;
  if(!live&&acts.length)h+='<p class="muted" style="margin:0 0 8px;font-size:14px">Cairkan investasi saat giliranmu.</p>';
  h+=acts.map(({x,idx})=>{
    const v=INV[x.k],left=Math.max(0,x.due-(p.tc||0)),lo=Math.round(x.amt*(1+v.lo)),hi=Math.round(x.amt*(1+v.hi));
    return `<div class="asset"><i class="sw" style="background:#2a9d8f"></i><div><b>${INVIC[x.k]} ${v.n} · modal ${sh(x.amt)}</b><small>Nilai jual sekarang <b>${fmt(invSale(x))}</b> (potongan ${Math.round((1-INV_EARLY)*100)}%)</small><small>Cair normal ${left?left+' giliran lagi':'di awal giliranmu'}, estimasi ${sh(lo)} sampai ${sh(hi)}</small></div><div class="ab">${live?btnI('sellinv',idx,'Cairkan +'+sh(invSale(x))):''}</div></div>`;
  }).join('');
  h+=loans.map(({x})=>{const left=Math.max(0,x.due-(p.tc||0));return `<div class="asset"><i class="sw" style="background:#d7263d"></i><div><b>Pinjaman KUR ${sh(x.amt)}</b><small>Wajib kembali ${fmt(x.back)} · ${left?left+' giliran lagi':'giliran ini'}. Tidak bisa dijual.</small></div></div>`}).join('');
  return h;
}
function infoHTML(){
  if(S.sel==null)return '<p class="muted" style="margin:0">Ketuk petak mana saja di papan untuk melihat harga, sewa, dan pemiliknya.</p>';
  const i=S.sel,t=T[i],o=S.own[i];
  let h=`<div class="ih"${t.t==='p'?` style="border-color:${G[t.g].c}"`:''}><b>${t.n}</b>${t.t==='p'?`<small>${G[t.g].n}</small>`:''}</div><p>${t.d}</p>`;
  if(t.t==='p'){
    const b=base(t);
    h+=`<table class="rt"><tr><td>Harga tanah</td><td>${fmt(t.p)}</td></tr><tr><td>Sewa tanah kosong</td><td>${fmt(b)}</td></tr><tr><td>Satu wilayah penuh</td><td>${fmt(b*2)}</td></tr>`+
      [1,2,3].map(k=>`<tr><td>Dengan ${k} rumah</td><td>${fmt(b*MULT[k])}</td></tr>`).join('')+
      `<tr><td>Dengan ruko</td><td>${fmt(b*MULT[4])}</td></tr><tr><td>Biaya bangun</td><td>${fmt(hc(t))} / unit</td></tr><tr><td>Nilai gadai</td><td>${fmt(Math.floor(t.p/2))}</td></tr></table>`;
  }else if(t.t==='tr')h+=`<p>Harga ${fmt(t.p)}. Sewa ${fmt(RENT_TR)}, naik jadi ${fmt(RENT_TR*2)} kalau punya Stasiun KRL dan Pelabuhan Merak sekaligus.</p>`;
  else if(t.t==='ut')h+=`<p>Harga ${fmt(t.p)}. Sewa = jumlah dadu × ${fmt(RENT_UT)}.</p>`;
  if(o)h+=`<p>Pemilik: <b>${esc(S.players[o.o].name)}</b>${o.m?' (sedang digadai)':''}${o.h?` · ${o.h===4?'ruko':o.h+' rumah'}`:''}</p>`;
  else if(t.p)h+='<p class="muted">Belum ada pemilik.</p>';
  return h;
}
function footHTML(){
  if(S.phase!=='roll'&&S.phase!=='act')return '';
  const on=S.mode==='online';let h='';
  if(!canVote())h+=`<p class="qt" style="flex-basis:100%">Tombol sudahi permainan muncul setelah 20 menit bermain (${mmss(VOTE_MS-playMs())} lagi).</p>`;
  else{
    h+=`<p class="qt" style="flex-basis:100%">Sudah lebih dari 20 menit. Permainan selesai kalau ${voteNeed()} dari ${activeN()} pemain setuju (sekarang ${voteCount()}).</p>`;
    if(on){const mine=!!(ON.votes&&ON.votes[ON.me]&&ON.votes[ON.me].v);h+=btn('vote',mine?'Batal sudahi':'Sudahi permainan',mine?'s':'s gold')}
    else h+=S.players.map((p,i)=>p.out?'':btnI('vote',i,(S.votes&&S.votes[i]?'✓ ':'')+esc(p.name)+' sudahi',S.votes&&S.votes[i]?'gold':'')).join('');
  }
  return h+(on?btn('leave','Keluar dari permainan','s'):btn('new',S.confirmNew?'Yakin? Progres hilang':'Mulai ulang','s'));
}
const TABS=['Pemain','Properti','Perbankan'];
const POPS=[['act','🎲','Giliran'],['pl','👥','Pemain'],['as','🏠','Aset'],['quiz','📝','Soal tes']];
function dockHTML(hasQ){
  return POPS.map((p,i)=>i===3&&!hasQ?'':`<button class="dk${U.pop===i?' on':''}${i===3&&U.pop!==3?' alert':''}" data-a="pop" data-i="${i}" aria-label="${p[2]}" title="${p[2]}">${p[1]}${i===3?'<b class="bdg"></b>':''}</button>`).join('')+`<button class="dk help" data-a="help" aria-label="Bantuan" title="Bantuan">❓</button>`;
}
function paneHTML(){
  const t=U.tab|0;
  if(t===0)return plHTML()+`<div class="foot" style="margin-top:12px">${footHTML()}</div>`;
  return t===2?bankAssetHTML():asHTML();
}
