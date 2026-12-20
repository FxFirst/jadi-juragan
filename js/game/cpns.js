// Event tes CPNS.
/* ---------- Event tes CPNS ---------- */
// Tes CPNS dibuka tiap 5 putaran (hitung mundur 5, 4, 3, 2, 1 tampil di HUD). Saat hitungan habis, tes dibuka
// untuk calon PNS baru dan PNS yang mau naik pangkat. Setelah ditutup, dijadwalkan lagi.
const CPN={n:5,pass:4,gapMin:5,gapMax:5};
const cpnsGap=()=>CPN.gapMin+Math.floor(Math.random()*(CPN.gapMax-CPN.gapMin+1));
const planCpns=()=>{S.cpnsDue=(S.round||1)+cpnsGap()};
const cpnsLeft=()=>S.cpns?0:Math.max(0,(S.cpnsDue||0)-(S.round||1));
function tickCpns(){
  if(S.cpns)return;
  if(S.cpnsDue==null)planCpns();
  else if((S.round||1)>=S.cpnsDue)openCpns();
}
const cpnsPromo=p=>p.job==='pns';
function seedPick(seed,n,k){
  let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const a=[...Array(n).keys()];
  for(let i=a.length-1;i>0;i--){h=(Math.imul(h,1103515245)+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,k);
}
// Tiap peserta mendapat 5 soal yang BERBEDA dari peserta lain: satu urutan acak untuk seluruh tes, dipotong per peserta
// (bank soal minimal 4 x 5 = 20 soal).
const cpnsQs=pi=>{const el=S.cpns.elig,k=Math.max(0,el.indexOf(pi));return seedPick(S.cpns.id,Q.cpns.length,Q.cpns.length).slice(k*CPN.n,k*CPN.n+CPN.n)};
const activeN=()=>S.players.filter(p=>!p.out).length;
function openCpns(){
  const elig=S.players.map((p,i)=>i).filter(i=>{const p=S.players[i];return !p.out&&!p.rec&&!p.cpnsOk&&(p.job!=='pns'||(p.lvl||1)<3)});
  if(!elig.length){planCpns();return}
  S.cpns={id:rid(),at:S.tn||0,elig,done:[],ans:{}};S.cpnsDue=null;
  log(`Tes CPNS dibuka untuk ${elig.map(i=>S.players[i].name).join(', ')} (calon PNS atau naik pangkat). 5 soal, lulus minimal 4 benar. Jawab sebelum giliranmu berikutnya.`);
}
function cpnsAnswers(pi){
  const p=S.players[pi];
  if(S.mode==='online'){const a=ON.cpns&&ON.cpns[p.uid];return a&&a.id===S.cpns.id?a.ans:null}
  return S.cpns.ans[pi]||null;
}
function resolveCpns(pi){
  const c=S.cpns;if(!c||!c.elig.includes(pi)||c.done.includes(pi))return;
  if((S.tn||0)-c.at<activeN())return;
  c.done.push(pi);
  const p=S.players[pi],a=cpnsAnswers(pi),qs=cpnsQs(pi);
  if(a&&a.length){
    const ok=qs.filter((qi,k)=>a[k]===Q.cpns[qi].a).length;
    if(p.rec)log(`${p.name} gugur dari tes CPNS karena punya catatan TILANG.`);
    else if(a.length>=CPN.n&&ok>=CPN.pass){
      if(cpnsPromo(p)){p.lvl=Math.min(3,(p.lvl||1)+1);p.jl=0;log(`${p.name} lulus tes CPNS (${ok}/5 benar) dan naik pangkat jadi ${jtitle(p)}!`);fx(pi,'happy','Naik pangkat!',1)}
      else{p.cpnsOk=true;p.quiz=null;log(`${p.name} lulus tes CPNS (${ok}/5 benar)! Kembali ke GAJIAN untuk dilantik jadi PNS.`);fx(pi,'happy','Lulus CPNS!',1)}
    }
    else failQuiz(pi,`${p.name} gagal tes ${cpnsPromo(p)?'kenaikan pangkat PNS':'CPNS'} (${ok}/5 benar${a.length<CPN.n?', belum selesai':''}).`);
  }
  if(c.elig.every(i=>c.done.includes(i)||S.players[i].out)){S.cpns=null;planCpns()}
}
