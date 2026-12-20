// Alur giliran: lempar dadu, ganti giliran, bangkrut, mulai game.
async function animRoll(r){
  S.anim={pi:r.pi,pos:r.from};render();
  await throwDice(r.d,r.p);
  await showRoll(r);
  if(r.steps)await walkAnim(r.pi,r.from,r.steps);
  S.mover=null;S.anim=null;
  await hideToss();
  if(S.card&&S.card.id&&S.card.id!==U.cardSeen){render();await showCard(S.card)}
  [60,450,950,2400].forEach(t=>setTimeout(()=>{if(U.screen==='game'&&!S.busy)render()},t));
}
async function doRoll(pw){
  const p=cur();
  if(S.phase!=='roll'||S.busy||!canAct())return;
  const pi=S.turn,from=p.pos;
  if(S.mode==='online'){let sp=U.skinPref;if(sp==null){try{const v=localStorage.getItem('jn-ds');if(v!=null)sp=+v}catch(e){}}if(Number.isInteger(sp)&&sp>=0)p.ds=sp}
  const [d1,d2]=roll2(pw),tot=d1+d2,dbl=d1===d2;let steps=0;
  const pre={m:S.players.map(q=>q.money),pot:S.pot,d:[...S.dice]};
  S.busy=true;S.card=null;
  FXD=animDur(pw,0);
  S.dice=[d1,d2];S.rolled=tot;S.turnAt=Date.now();
  log(`${p.name} lempar ${pw==='kencang'?'kencang':'pelan'}: ${d1} + ${d2} = ${tot}${dbl?', dobel!':''}`);
  (()=>{
    if(p.inJail){
      if(dbl){p.inJail=false;p.jail=0;log(`${p.name} bebas dari TILANG.`)}
      else{
        p.jail++;
        if(p.jail<3){log(`Belum dobel, ${p.name} masih ditahan.`);S.again=false;S.phase='act';return}
        {const f=fineOf(p);pay(p,null,f);p.inJail=false;p.jail=0;
        log(`Sudah 3 kali gagal, ${p.name} wajib bayar denda ${fmt(f)} (10% dari tabungan).`)}
      }
      S.again=false;
    }else if(dbl){
      S.doubles=(S.doubles||0)+1;
      if(S.doubles>=3){log(`Dobel 3 kali, kebut-kebutan! ${p.name} kena razia.`);toJail(p);S.phase='act';return}
      S.again=true;
      if(p.job==='staff'){p.money+=2500;fx(pi,'happy','Lembur +'+sh(2500),1);log(`${p.name} dapat uang lembur ${fmt(2500)}.`)}
    }else S.again=false;
    steps=tot;FXD=animDur(pw,tot);
    walkSync(p,tot);
    land(p);
    S.phase='act';
  })();
  FXD=0;
  S.roll={id:Math.random().toString(36).slice(2),pi,d:[d1,d2],p:pw,steps,from,pre};
  push();
  try{await animRoll(S.roll)}finally{S.busy=false;render()}
}
function next(){
  const pv=cur();if(pv&&pv.quiz&&pv.quiz.type==='pick'){pv.quiz=null;log(`${pv.name} melewatkan tawaran kerja.`)}
  S.doubles=0;S.again=false;S.canBuy=false;S.bank=false;S.card=null;S.turnAt=Date.now();
  const n=S.players.length,prev=S.turn;
  do{S.turn=(S.turn+1)%n}while(S.players[S.turn].out);
  S.tn=(S.tn||0)+1;
  S.phase='roll';
  log(`Giliran ${cur().name}.`);
  const np=cur();np.tc=(np.tc||0)+1;
  quizDeadline(S.turn);
  // Giliran kedua tiap pemain yang masih menganggur: tawarkan pilihan pekerjaan.
  if(!np.job&&!np.quiz&&np.tc===JOB_FROM_TURN){np.quiz={id:rid(),type:'pick',cpns:false};log(`${np.name} boleh memilih pekerjaan.`)}
  resolveCpns(S.turn);
  matureInv(S.turn);
  if(S.turn<=prev){S.round=(S.round||1)+1;tickCpns()}
  checkVotes();
}
function bankrupt(pi=S.turn,why='bangkrut'){
  const p=S.players[pi];
  if(p.debtTo!=null&&!S.players[p.debtTo].out&&p.money<0)S.players[p.debtTo].money+=p.money;
  for(const k of Object.keys(S.own))if(S.own[k].o===pi)delete S.own[k];
  p.out=true;p.money=0;p.inJail=false;p.inv=[];
  log(`${p.name} ${why}! Semua tanahnya kembali ke bank.`);
  S.bk={id:rid(),n:p.name,t:why==='bangkrut'?'Semua tanahnya kembali ke bank.':`${why[0].toUpperCase()+why.slice(1)}. Semua tanahnya kembali ke bank.`};
  const alive=S.players.filter(q=>!q.out);
  if(alive.length<=1){S.phase='over';log(`${alive[0].name} jadi Juragan Nusantara!`)}
  else if(pi===S.turn)next();
}
// Aset yang masih bisa diuangkan: tanah yang belum digadai (bangunannya dijual dulu, lalu tanahnya digadai) atau investasi yang belum cair.
const sellable=pi=>Object.values(S.own).some(o=>o.o===pi&&!o.m)||invActive(S.players[pi]).length>0;
// Saldo minus dan tidak ada lagi yang bisa dijual: langsung bangkrut. Hanya dijalankan oleh pemain yang sedang giliran.
function autoBroke(){
  const p=S.players[S.turn];
  if(!p||p.out||S.busy||(S.phase!=='roll'&&S.phase!=='act')||!canAct())return false;
  if(p.money>=0||sellable(S.turn))return false;
  bankrupt(S.turn,'bangkrut karena saldonya minus dan tidak ada aset yang bisa dijual');
  push();
  return true;
}
const mkP=(name,i,char,uid)=>({name,color:COLORS[i],char,uid:uid||null,money:START_MONEY,pos:0,inJail:false,jail:0,free:0,out:false,debtTo:null,job:null,lvl:0,laps:0,jl:0,rec:false,quiz:null,ds:SKIN_START[i%4]});
function newState(players){
  // Putaran pertama semua pengangguran. Pemain pertama sudah menjalani giliran ke-1 (tc=1).
  if(players[0])players[0].tc=1;
  return{ver:GAME_VER,cpnsDue:1+cpnsGap(),phase:'roll',players,own:{},turn:0,dice:[3,4],doubles:0,again:false,canBuy:false,pot:0,log:[],card:null,ks:shuffle([...KS.keys()]),du:shuffle([...DU.keys()]),sel:null,rolled:7,turnAt:Date.now(),startAt:Date.now(),round:1,tn:0,v:0}}
function startLocal(){
  const n=+$('cnt').value,players=[];
  for(let i=0;i<n;i++)players.push(mkP(($('n'+i).value.trim()||DEF[i]).slice(0,14),i,i));
  S=newState(players);S.mode='local';
  log(`Permainan dimulai! Tiap pemain menerima warisan ${fmt(START_MONEY)}. Giliran ${players[0].name}.`);
  go('game');
}
