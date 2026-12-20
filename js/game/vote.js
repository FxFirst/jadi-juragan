// Voting sudahi permainan.
/* ---------- Sudahi permainan ---------- */
const VOTE_MS=20*60*1000;
const playMs=()=>Date.now()-(S.startAt||Date.now());
const canVote=()=>playMs()>=VOTE_MS;
const voteNeed=()=>Math.max(2,Math.ceil(activeN()*.75));
function voteCount(){
  return S.players.filter((p,i)=>!p.out&&(S.mode==='online'?!!(ON.votes&&ON.votes[p.uid]&&ON.votes[p.uid].v):!!(S.votes&&S.votes[i]))).length;
}
function checkVotes(){
  if((S.phase==='roll'||S.phase==='act')&&canVote()&&voteCount()>=voteNeed()){
    S.phase='over';log(`${voteCount()} pemain sepakat menyudahi permainan. Saatnya hitung kekayaan!`);return true}
  return false;
}
const mmss=ms=>{const s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
