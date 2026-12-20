const ROTF={1:[0,0],2:[90,0],3:[0,-90],4:[0,90],5:[-90,0],6:[0,180]};
const W8={pelan:[4,4,3,2,2,1],kencang:[1,2,2,3,4,4]};
function wdie(pw){const w=W8[pw]||[1,1,1,1,1,1],t=w.reduce((a,b)=>a+b);let r=Math.random()*t;for(let i=0;i<6;i++){r-=w[i];if(r<0)return i+1}return 6}
async function throwDice(d,pw){
  const box=$('toss');
  if(!box||reduce||!box.clientWidth||!box.animate)return;
  const W=box.clientWidth,H=box.clientHeight,k=pw==='kencang',dur=k?1300:1050;
  box.innerHTML=d.map(()=>`<div class="tw"><div class="cube">${[1,2,3,4,5,6].map(f=>`<div class="fc f${f}">${pips(f)}</div>`).join('')}</div></div>`).join('');
  const jobs=[];
  [...box.children].forEach((w,j)=>{
    const sx=-W*.42+j*28,sy=H*.38,ex=(j?1:-1)*W*.06+(Math.random()-.5)*W*.04,ey=(Math.random()-.5)*H*.06;
    const mx=(sx+ex)/2,my=k?-H*.34:-H*.12,bx=k?W*.05:W*.015,bh=k?H*.09:H*.03;
    jobs.push(w.animate([
      {transform:`translate(${sx}px,${sy}px) scale(1)`},
      {transform:`translate(${mx}px,${my}px) scale(1)`,offset:.42},
      {transform:`translate(${ex}px,${ey}px) scale(1)`,offset:.7},
      {transform:`translate(${ex+bx}px,${ey-bh}px) scale(1)`,offset:.84},
      {transform:`translate(${ex+bx*1.5}px,${ey}px) scale(1)`}],{duration:dur,easing:'ease-out',fill:'forwards'}).finished);
    const s=k?3:1,[ax,ay]=ROTF[d[j]];
    const end=`rotateX(${-24+360*s}deg) rotateY(${32+360*(s+1)}deg) rotateX(${ax}deg) rotateY(${ay}deg)`;
    jobs.push(w.firstChild.animate([{transform:'rotateX(0deg) rotateY(0deg) rotateX(0deg) rotateY(0deg)'},{transform:end,offset:.82},{transform:end}],{duration:dur,easing:'ease-out',fill:'forwards'}).finished);
  });
  await Promise.all(jobs).catch(()=>{});
  await sleep(700);
  await box.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'}).finished.catch(()=>{});
  box.innerHTML='';box.getAnimations().forEach(a=>a.cancel());
}
