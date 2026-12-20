// Event tes CPNS.
/* ---------- Event tes CPNS ---------- */
// Event datang acak: tiap awal putaran ada peluang `chance`, paling cepat `gap` putaran setelah event sebelumnya.
const CPN={n:5,pass:4,chance:.3,gap:2};
function seedPick(seed,n,k){
  let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const a=[...Array(n).keys()];
  for(let i=a.length-1;i>0;i--){h=(Math.imul(h,1103515245)+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,k);
}
const cpnsQs=pi=>seedPick(S.cpns.id+':'+pi,Q.cpns.length,CPN.n);
const activeN=()=>S.players.filter(p=>!p.out).length;
function openCpns(){
  const elig=S.players.map((p,i)=>i).filter(i=>{const p=S.players[i];return !p.out&&!p.rec&&p.job!=='pns'});
  if(!elig.length)return;
  S.cpns={id:rid(),at:S.tn||0,elig,done:[],ans:{}};
  log(`Event: pendaftaran CPNS dibuka untuk ${elig.map(i=>S.players[i].name).join(', ')}. 5 soal, lulus minimal 4 benar. Jawab sebelum giliranmu berikutnya.`);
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
    else if(a.length>=CPN.n&&ok>=CPN.pass){p.job='pns';p.lvl=1;p.jl=0;p.quiz=null;log(`${p.name} lulus tes CPNS (${ok}/5 benar) dan resmi jadi ${jtitle(p)}!`);fx(pi,'happy','Lulus CPNS!',1)}
    else failQuiz(pi,`${p.name} gagal tes CPNS (${ok}/5 benar${a.length<CPN.n?', belum selesai':''}).`);
  }
  if(c.elig.every(i=>c.done.includes(i)||S.players[i].out))S.cpns=null;
}
