// Render dadu: skin dadu, kubus 3D, dan ember.
// Tiap pemain punya skin dadu sendiri (p.ds). Ketuk ember untuk ganti skin dadumu.
const DSKINS=[
 {n:'Klasik',f:'#fbf6ea',p:'#1b1b1b',o:'#d7263d',s:'circle'},
 {n:'Merah',f:'#e0283c',p:'#ffffff',o:'#ffffff',s:'oval'},
 {n:'Emas',f:'#f6c945',p:'#6b3d0a',o:'#c0392b',s:'circle'},
 {n:'Laut',f:'#3a8ee6',p:'#ffffff',o:'#ffd23f',s:'star'},
 {n:'Daun',f:'#4cc16a',p:'#ffffff',o:'#fff3a0',s:'leaf'},
 {n:'Sakura',f:'#ff8fb8',p:'#ffffff',o:'#ffffff',s:'dia'},
 {n:'Malam',f:'#2d2b45',p:'#ffd23f',o:'#ff6b6b',s:'circle'},
 {n:'Batik',f:'#a8672f',p:'#fff1c9',o:'#ffd23f',s:'dia',g:'repeating-linear-gradient(45deg,#0000 0 7px,#ffffff1f 7px 9px)'},
 {n:'Api',f:'#ff9a2e',p:'#ffffff',o:'#fff3a0',s:'star'},
 {n:'Permen',f:'#ffffff',p:'#e0283c',o:'#e0283c',s:'circle',g:'repeating-linear-gradient(-45deg,#0000 0 8px,#ff9fb455 8px 12px)'}];
const SKIN_START=[0,1,3,4];
const skinIdx=pi=>{const p=S.players[pi],n=DSKINS.length;return(((p&&p.ds!=null?p.ds:SKIN_START[pi%4])%n)+n)%n};
const skinOf=pi=>DSKINS[skinIdx(pi)];
const skinStyle=k=>`--df:${k.f};--dp:${k.p};--d1:${k.o};--dg:${k.g||'linear-gradient(#0000,#0000)'}`;
const pips=n=>[1,2,3,4,5,6,7,8,9].map(k=>`<i${PIPS[n].includes(k)?' class="on"':''}></i>`).join('');
// Kubus lengkap: 6 sisi bertitik + inti gelap di dalam supaya sudut membulat tidak bolong.
const cubeHTML=()=>`<div class="cube">${[1,2,3,4,5,6].map(f=>`<div class="fc f${f}">${pips(f)}</div>`).join('')}${[1,2,3,4,5,6].map(f=>`<div class="cr f${f}"></div>`).join('')}</div>`;
// Ember dadu di pojok kiri bawah: dua dadu hasil lemparan terakhir mengintip dari mulut ember.
const PXY={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
const edie=(x,y,r,n,k)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="${k.f}" stroke="#1b1b1b" stroke-width="2.2"/><rect x="-9" y="-9" width="18" height="9" rx="4" fill="#fff" opacity=".25"/>${PXY[n].map(([a,b])=>`<circle cx="${a*4.6}" cy="${b*4.6}" r="2" fill="${n===1?k.o:k.p}"/>`).join('')}</g>`;
function emberSVG(d,k=skinOf(S.turn>=0?S.turn:0)){
  return `<svg viewBox="0 0 96 96" aria-hidden="true">
<ellipse cx="48" cy="91" rx="30" ry="4.5" fill="#1b1b1b33"/>
<path d="M16 36Q48 -6 80 36" fill="none" stroke="#1b1b1b" stroke-width="7" stroke-linecap="round"/><path d="M16 36Q48 -6 80 36" fill="none" stroke="#c9d3df" stroke-width="3.4" stroke-linecap="round"/>
<ellipse cx="48" cy="38" rx="35" ry="9" fill="#7fb6f5" stroke="#1b1b1b" stroke-width="3"/>
<ellipse cx="48" cy="39" rx="29" ry="6" fill="#1d4f97"/>
<g class="edice">${edie(38,33,-16,d[0],k)}${edie(58,31,13,d[1],k)}</g>
<path d="M13 38A35 9 0 0 0 83 38L74 84Q48 93 22 84Z" fill="#2f7de1" stroke="#1b1b1b" stroke-width="3" stroke-linejoin="round"/>
<path d="M17 50Q48 58 79 50" fill="none" stroke="#1b1b1b" stroke-width="2.2" opacity=".35"/>
<path d="M24 52L29 80" stroke="#ffffff88" stroke-width="4" stroke-linecap="round"/>
<path d="M14 40A35 9 0 0 0 82 40" fill="none" stroke="#9cc8ff" stroke-width="2.4"/>
</svg>`;
}
