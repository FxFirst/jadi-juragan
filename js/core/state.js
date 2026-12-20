// Status permainan (S), helper harga & log.
const base=t=>Math.ceil(t.p*0.08);
const hc=t=>Math.round(t.p/20)*10;
const PIPS={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const blank=()=>({phase:'setup',players:[],own:{},log:[],dice:[3,4],pot:0,turn:0,sel:null,card:null});
let S=blank();
const cur=()=>S.players[S.turn];
const log=m=>{S.log.unshift(m);if(S.log.length>50)S.log.length=50};
const btn=(a,l,c='',dis=false)=>`<button class="btn ${c}" data-a="${a}"${dis?' disabled':''}>${l}</button>`;
const btnI=(a,i,l,c='',dis=false)=>`<button class="btn s ${c}" data-a="${a}" data-i="${i}"${dis?' disabled':''}>${l}</button>`;
const dot=p=>`<i class="dot" style="background:${p.color}">${esc((p.name[0]||'?').toUpperCase())}</i>`;
