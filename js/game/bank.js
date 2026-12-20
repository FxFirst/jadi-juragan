// Bank: investasi & pinjaman.
const invActive=p=>(p.inv||[]).filter(x=>!x.loan);
const hasLoan=p=>(p.inv||[]).some(x=>x.loan);
function invest(pi,k,ai){
  const p=S.players[pi],v=INV[k],amt=AMT[ai];
  if(!p||!v||!amt||p.money<amt||invActive(p).length>=3)return;
  p.inv=p.inv||[];p.money-=amt;p.inv.push({id:rid(),k,amt,due:(p.tc||0)+v.turns});
  log(`${p.name} investasi ${v.n} ${fmt(amt)}. Cair dalam ${v.turns} giliran.`);fx(pi,'happy','Investasi!',1);
}
function takeLoan(pi,li){
  const p=S.players[pi],l=LOAN[li];if(!p||!l||hasLoan(p))return;
  const back=Math.round(l.a*(1+l.r));
  p.inv=p.inv||[];p.money+=l.a;p.inv.push({id:rid(),loan:1,amt:l.a,back,due:(p.tc||0)+l.turns});
  log(`${p.name} ambil pinjaman KUR ${fmt(l.a)}. Wajib kembali ${fmt(back)} dalam ${l.turns} giliran.`);fx(pi,'happy','+'+sh(l.a),1);
}
function matureInv(pi){
  S.ires=null;
  const p=S.players[pi];if(!p||!p.inv||!p.inv.length)return;
  const keep=[],res=[];
  for(const x of p.inv){
    if(x.due>(p.tc||0)){keep.push(x);continue}
    if(x.loan){res.push({loan:1,n:'Cicilan KUR',amt:x.amt,out:-x.back,g:-x.back});p.money-=x.back;log(`Cicilan KUR ${p.name} jatuh tempo, bayar ${fmt(x.back)}.`);fx(pi,'sad','-'+sh(x.back),0);continue}
    const v=INV[x.k];let r=v.lo+Math.random()*(v.hi-v.lo);
    if(p.job==='pns'&&x.k===0)r+=.05;
    if(p.job==='usaha'&&x.k===2)r+=.1;
    const out=Math.max(0,Math.round(x.amt*(1+r))),g=out-x.amt;
    p.money+=out;res.push({k:x.k,n:v.n,amt:x.amt,out,g,pct:Math.round(g/x.amt*100)});
    log(`${v.n} ${p.name} cair ${fmt(out)}, ${g>=0?'untung':'rugi'} ${fmt(Math.abs(g))}.`);
    fx(pi,g>=0?'happy':'sad',(g>=0?'+':'-')+sh(Math.abs(g)),g>=0?1:0);
  }
  p.inv=keep;
  if(res.length)S.ires={id:rid(),pi,items:res};
}
// Nilai jual investasi sekarang (pencairan dini) dan penjualannya. Dipakai juga saat saldo minus supaya bangkrut bisa dihindari.
const invSale=x=>Math.floor(x.amt*INV_EARLY/10)*10;
function sellInv(pi,idx){
  const p=S.players[pi],x=p&&(p.inv||[])[idx];if(!x||x.loan)return;
  const v=invSale(x);p.inv.splice(idx,1);p.money+=v;
  log(`${p.name} mencairkan ${INV[x.k].n} (modal ${fmt(x.amt)}) lebih awal, dapat ${fmt(v)} setelah potongan ${Math.round((1-INV_EARLY)*100)}%.`);
  fx(pi,'happy','+'+sh(v),1);
}
const invWorth=p=>(p.inv||[]).reduce((s,x)=>s+(x.loan?-x.back:x.amt),0);
