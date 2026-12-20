// Render dadu 3D.
const ROT={1:'',2:'rotateX(90deg)',3:'rotateY(-90deg)',4:'rotateY(90deg)',5:'rotateX(-90deg)',6:'rotateY(180deg)'};
const pips=n=>[1,2,3,4,5,6,7,8,9].map(k=>`<i${PIPS[n].includes(k)?' class="on"':''}></i>`).join('');
function cube(n){
  return `<div class="cube${S.rolling?' spin':''}"${S.rolling?'':` style="transform:rotateX(-24deg) rotateY(32deg) ${ROT[n]}"`}>${[1,2,3,4,5,6].map(f=>`<div class="fc f${f}">${pips(f)}</div>`).join('')}</div>`;
}
