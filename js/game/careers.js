// Karier: tes kerja, gaji lewat GAJIAN, kuis.
// p.cpnsOk = sudah lulus tes CPNS tapi belum dilantik. Pelantikan terjadi saat melewati GAJIAN berikutnya.
const jtitle=p=>p.cpnsOk?'CPNS (tunggu dilantik)':p.job?JOBS[p.job].t[(p.lvl||1)-1]:'Pengangguran';
const poolOf=q=>Q[q.kind==='cpns'||q.job==='pns'?'cpns':q.job];
const rid=()=>Math.random().toString(36).slice(2,9);
// Tes kerja/kenaikan jabatan = 2 soal berbeda (usahakan beda topik). q.qs = indeks soal, q.n = soal yang sedang dikerjakan.
// Simpanan lama yang masih memakai q.qi (1 soal) tetap terbaca lewat qIdx().
const qIdx=q=>q.qs||[q.qi];
const mkAsk=(kind,job)=>{
  const pool=Q[kind==='cpns'||job==='pns'?'cpns':job],a=Math.floor(Math.random()*pool.length);
  let c=pool.map((x,k)=>k).filter(k=>k!==a&&(!pool[a].t||pool[k].t!==pool[a].t));
  if(!c.length)c=pool.map((x,k)=>k).filter(k=>k!==a);
  return{id:rid(),type:'ask',kind,job,qs:[a,c[Math.floor(Math.random()*c.length)]],n:0};
};
function lap(p){
  const pi=S.players.indexOf(p);
  p.laps=(p.laps||0)+1;
  // Pelantikan: pemain yang lulus CPNS dilantik di GAJIAN, baru setelah itu jadi PNS (gaji PNS dan tunjangan daerah berlaku).
  if(p.cpnsOk){p.cpnsOk=false;p.job='pns';p.lvl=1;p.jl=0;p.quiz=null;log(`${p.name} dilantik jadi ${jtitle(p)}! Mulai sekarang dapat gaji PNS dan tunjangan daerah.`);fx(pi,'happy','Dilantik!',1)}
  let amt=0;
  if(p.job){
    amt=JOBS[p.job].g[(p.lvl||1)-1];
    if(p.job==='dagang')amt=Math.round(amt*(.3+1.4*Math.random())/10)*10;
    p.jl=(p.jl||0)+1;
  }
  if(p.job==='usaha'&&Math.random()<.2){pay(p,null,12500);log(`${p.name} lewat GAJIAN, tapi bisnisnya lagi rugi. Bayar ${fmt(12500)}.`);fx(pi,'sad','Rugi!',0)}
  else if(amt>0){p.money+=amt;log(`${p.name} gajian sebagai ${jtitle(p)}: ${fmt(amt)}.`);fx(pi,'happy','+'+sh(amt),1)}
  else{log(`${p.name} lewat GAJIAN. Masih pengangguran, gajinya Rp 0.`);fx(pi,'sad','Gaji 0',0)}
  if(p.quiz)return;
  const cpns=false;
  if(!p.job&&(p.tc||0)<JOB_FROM_TURN)log(`${p.name} lewat GAJIAN, tapi lowongan kerja baru dibuka di putaran kedua.`);
  else if(!p.job){p.quiz={id:rid(),type:'pick',cpns};log(`${p.name} boleh ikut tes kerja${cpns?' atau tes CPNS':''}.`)}
  else if((p.jl||0)>=3&&p.lvl<3&&p.job!=='pns'){p.quiz=mkAsk('promo',p.job);log(`${p.name} dapat jadwal tes kenaikan jabatan.`)}
  else if(cpns){p.quiz={id:rid(),type:'pick',cpns:true,only:true};log(`Pendaftaran CPNS dibuka untuk ${p.name}.`)}
}
// Jawab satu soal. Salah = langsung gagal. Benar tapi masih ada soal lagi = lanjut ke soal berikutnya (mengembalikan 'more').
function resolveQuiz(pi,choice){
  const p=S.players[pi],q=p&&p.quiz;if(!q||q.type!=='ask')return;
  const idx=qIdx(q),n=q.n|0,it=poolOf(q)[idx[n]],ok=choice===it.a;
  if(ok&&n+1<idx.length){q.n=n+1;log(`${p.name} menjawab soal ${n+1} dengan benar. Lanjut soal ${n+2}.`);return 'more'}
  p.quiz=null;
  if(ok){
    if(q.kind==='promo'){p.lvl=Math.min(3,(p.lvl||1)+1);p.jl=0;log(`${p.name} lulus tes (${idx.length}/${idx.length} benar) dan naik jabatan jadi ${jtitle(p)}!`);fx(pi,'happy','Naik jabatan!',1)}
    else{p.job=q.job;p.lvl=1;p.jl=0;log(`${p.name} lulus tes (${idx.length}/${idx.length} benar) dan diterima kerja sebagai ${jtitle(p)}!`);fx(pi,'happy','Diterima!',1)}
  }else failQuiz(pi,`${p.name} gagal tes${q.kind==='promo'?' kenaikan jabatan':q.kind==='cpns'?' CPNS':' kerja'} di soal ${n+1}. Jawaban benar: ${it.o[it.a]}.`);
}
function failQuiz(pi,msg){
  log(msg);fx(pi,'sad','Gagal tes',0);
  S.players.forEach((g,gi)=>{if(gi!==pi&&!g.out&&g.job==='guru'){g.money+=2500;fx(gi,'happy','Uang les +'+sh(2500),1);log(`${g.name} dapat uang les ${fmt(2500)}.`)}});
}
function quizDeadline(pi){
  const p=S.players[pi],q=p&&p.quiz;if(!q)return;
  if(q.type==='pick'){p.quiz=null;log(`Tawaran untuk ${p.name} hangus karena tidak dipilih.`);return}
  const a=S.mode==='online'&&ON.answers?ON.answers[p.uid]:null;
  if(a&&a.qid===q.id){
    for(const c of (a.choices||[a.choice])){if(!p.quiz||p.quiz.id!==q.id)break;resolveQuiz(pi,c|0)}
    if(p.quiz&&p.quiz.id===q.id){p.quiz=null;failQuiz(pi,`${p.name} belum menyelesaikan semua soal tes, dianggap gagal.`)}
  }
  else{p.quiz=null;failQuiz(pi,`Waktu habis! ${p.name} belum menjawab soal, dianggap gagal.`)}
}
const buyPrice=(p,t)=>p.job==='dagang'?Math.round(t.p*.9):t.p;
const buildCost=(p,t)=>p.job==='usaha'?Math.round(hc(t)*.75):hc(t);
