// Render dadu 3D.
const ROT={1:'',2:'rotateX(90deg)',3:'rotateY(-90deg)',4:'rotateY(90deg)',5:'rotateX(-90deg)',6:'rotateY(180deg)'};
const pips=n=>[1,2,3,4,5,6,7,8,9].map(k=>`<i${PIPS[n].includes(k)?' class="on"':''}></i>`).join('');
function cube(n){
  return `<div class="cube${S.rolling?' spin':''}"${S.rolling?'':` style="transform:rotateX(-24deg) rotateY(32deg) ${ROT[n]}"`}>${[1,2,3,4,5,6].map(f=>`<div class="fc f${f}">${pips(f)}</div>`).join('')}</div>`;
}
// Ember dadu di pojok kiri bawah: dua dadu hasil lemparan terakhir mengintip dari mulut ember.
const PXY={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
const edie=(x,y,r,n)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="#fff" stroke="#1b1b1b" stroke-width="2.2"/>${PXY[n].map(([a,b])=>`<circle cx="${a*4.6}" cy="${b*4.6}" r="2" fill="${n===1?'#d7263d':'#1b1b1b'}"/>`).join('')}</g>`;
function emberSVG(d){
  return `<svg viewBox="0 0 96 96" aria-hidden="true">
<ellipse cx="48" cy="91" rx="30" ry="4.5" fill="#1b1b1b33"/>
<path d="M16 36Q48 -6 80 36" fill="none" stroke="#1b1b1b" stroke-width="7" stroke-linecap="round"/><path d="M16 36Q48 -6 80 36" fill="none" stroke="#c9d3df" stroke-width="3.4" stroke-linecap="round"/>
<ellipse cx="48" cy="38" rx="35" ry="9" fill="#7fb6f5" stroke="#1b1b1b" stroke-width="3"/>
<ellipse cx="48" cy="39" rx="29" ry="6" fill="#1d4f97"/>
<g class="edice">${edie(38,33,-16,d[0])}${edie(58,31,13,d[1])}</g>
<path d="M13 38A35 9 0 0 0 83 38L74 84Q48 93 22 84Z" fill="#2f7de1" stroke="#1b1b1b" stroke-width="3" stroke-linejoin="round"/>
<path d="M17 50Q48 58 79 50" fill="none" stroke="#1b1b1b" stroke-width="2.2" opacity=".35"/>
<path d="M24 52L29 80" stroke="#ffffff88" stroke-width="4" stroke-linecap="round"/>
<path d="M14 40A35 9 0 0 0 82 40" fill="none" stroke="#9cc8ff" stroke-width="2.4"/>
</svg>`;
}
