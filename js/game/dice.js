const ROTF={1:[0,0],2:[90,0],3:[0,-90],4:[0,90],5:[-90,0],6:[0,180]};
const W8={pelan:[4,4,3,2,2,1],kencang:[1,2,2,3,4,4]};
// PRNG kocokan dadu: mulberry32 (state 32-bit, cepat, hasil seragam). Seed diambil sekali per sesi dari
// crypto.getRandomValues, jadi urutannya tidak bisa ditebak. Pemain yang melempar yang mengocok; hasilnya
// disinkronkan ke pemain lain lewat state, jadi online tidak perlu seed bersama.
function mulberry32(a){
  return function(){
    a=(a+0x6D2B79F5)|0;
    let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return((t^(t>>>14))>>>0)/4294967296;
  };
}
const seed32=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]}catch(e){return(Date.now()^(Math.random()*4294967296))>>>0}};
// Sumber acak SEMUA kocokan dadu (harus mengembalikan angka 0 sampai <1).
let rand=mulberry32(seed32());
function wdie(pw){const w=W8[pw]||[1,1,1,1,1,1],t=w.reduce((a,b)=>a+b);let r=rand()*t;for(let i=0;i<6;i++){r-=w[i];if(r<0)return i+1}return 6}
// Lempar 2 dadu. Bobot pelan/kencang menggeser jumlah angka, tapi peluang dobel tetap 1/6
// (bobot saja membuat 5-5 dan 6-6 terlalu sering keluar saat lempar kencang).
function roll2(pw){
  const w=W8[pw]||[1,1,1,1,1,1],t=w.reduce((a,b)=>a+b),pd=w.reduce((s,x)=>s+(x/t)**2,0);
  const d1=wdie(pw);let d2=wdie(pw);
  if(d2===d1&&rand()>(1/6)/pd){do d2=wdie(pw);while(d2===d1)}
  return [d1,d2];
}
async function throwDice(d,pw){
  const box=$('toss');
  if(!box||reduce||!box.clientWidth||!box.animate)return;
  const W=box.clientWidth,H=box.clientHeight,k=pw==='kencang',dur=k?1300:1050,vr=box.getBoundingClientRect();
  // Ember dikocok dulu, lalu dimiringkan ke arah papan dan dadu keluar dari mulutnya.
  const em=document.getElementById('ember'),sk=skinOf(S.anim&&S.anim.pi!=null?S.anim.pi:S.turn);
  SFX.rattle(SHAKE);
  let ox=-W*.42,oy=H*.38;
  if(em){
    const r=em.getBoundingClientRect();ox=r.left+r.width*.5-(vr.left+W/2);oy=r.top+r.height*.3-(vr.top+H/2);
    await em.animate([{transform:'rotate(0)'},{transform:'rotate(-9deg) translateY(-3px)'},{transform:'rotate(8deg)'},{transform:'rotate(-7deg) translateY(-3px)'},{transform:'rotate(6deg)'},{transform:'rotate(0)'}],{duration:SHAKE,easing:'ease-in-out'}).finished.catch(()=>{});
    em.classList.add('pour','empty');
  }
  box.innerHTML=d.map(()=>`<div class="tw sp-${sk.s}" style="${skinStyle(sk)}">${cubeHTML()}</div>`).join('');
  setTimeout(()=>SFX.hit(k?1:.8),dur*.66);setTimeout(()=>SFX.bounce(),dur*.83);setTimeout(()=>SFX.bounce(),dur*.97);
  const jobs=[];
  [...box.children].forEach((w,j)=>{
    const sx=ox+(j?10:-10),sy=oy,ex=(j?1:-1)*W*.06+(Math.random()-.5)*W*.04,ey=(Math.random()-.5)*H*.06;
    const mx=(sx+ex)/2,my=Math.min(sy,ey)-(k?H*.3:H*.14),bx=k?W*.05:W*.015,bh=k?H*.09:H*.03;
    jobs.push(w.animate([
      {transform:`translate(${sx}px,${sy}px) scale(.45)`,opacity:0},
      {transform:`translate(${sx}px,${sy-14}px) scale(.6)`,opacity:1,offset:.06},
      {transform:`translate(${mx}px,${my}px) scale(1.08)`,offset:.42},
      {transform:`translate(${ex}px,${ey}px) scale(1)`,offset:.7},
      {transform:`translate(${ex+bx}px,${ey-bh}px) scale(1)`,offset:.84},
      {transform:`translate(${ex+bx*1.5}px,${ey}px) scale(1)`}],{duration:dur,easing:'ease-out',fill:'forwards'}).finished);
    const s=k?3:1,[ax,ay]=ROTF[d[j]];
    // Dadu berhenti seperti dadu sungguhan yang dilihat dari atas: sisi hasil ada di ATAS (rotateX(90) memindahkan
    // sisi depan ke atas), kamera miring 40 derajat dan dadu diputar sedikit (yaw) supaya dua sisi samping juga tampak.
    // Yang menentukan angka adalah sisi atas; sisi samping diredupkan dan hanya hiasan.
    const yaw=(j?-1:1)*(24+Math.random()*16);
    const end=`rotateX(${-40+360*s}deg) rotateY(${yaw+360*(s+1)}deg) rotateX(${90+ax}deg) rotateY(${ay}deg)`;
    w.firstChild.children[d[j]-1].classList.add('win');
    jobs.push(w.firstChild.animate([{transform:'rotateX(0deg) rotateY(0deg) rotateX(0deg) rotateY(0deg)'},{transform:end,offset:.82},{transform:end}],{duration:dur,easing:'ease-out',fill:'forwards'}).finished);
  });
  setTimeout(()=>em&&em.classList.remove('pour'),dur*.45);
  await Promise.all(jobs).catch(()=>{});
  box.querySelectorAll('.tw').forEach(w=>{w.classList.add('rest');shadeCube(w.firstChild)});
}
// Beri cahaya ke tiap sisi sesuai arah hadapnya (sisi atas paling terang, sisi samping lebih gelap).
// Sekaligus mencari sisi yang menghadap ke atas: itulah angka dadu yang sah.
function shadeCube(c){
  let top=null,best=-9;
  try{
    const cm=new DOMMatrix(getComputedStyle(c).transform);
    [...c.children].slice(0,6).forEach(f=>{
      const m=cm.multiply(new DOMMatrix(getComputedStyle(f).transform)),nx=m.m31,ny=m.m32,nz=m.m33;
      const dot=(-.4*nx-.75*ny+.5*nz)/Math.hypot(.4,.75,.5);
      f.style.filter=`brightness(${Math.min(1,.7+.42*Math.max(0,dot)).toFixed(2)})`;
      if(-ny>best){best=-ny;top=f}
    });
  }catch(e){}
  if(top)c.dataset.top=top.className.match(/f(\d)/)[1];
}
// Dadu dibiarkan diam di tengah layar bersama lencana hasil ("4 + 3 = 7") sampai bidak selesai jalan,
// lalu lencana menghitung mundur sisa langkah supaya jalannya bidak terlihat tepat sama dengan dadu.
async function showRoll(r){
  const box=$('toss');
  if(!box||reduce||!box.clientWidth||!box.animate)return;
  const tot=r.d[0]+r.d[1];
  box.insertAdjacentHTML('beforeend',`<div class="rsum" id="rsum"><span class="eq">${r.d[0]} + ${r.d[1]}${r.d[0]===r.d[1]?' · dobel':''}</span><b id="rleft">${r.steps?tot:'–'}</b></div>`);
  await sleep(520);
}
function rollLeft(n){const e=$('rleft');if(!e)return;e.textContent=n>0?n:'✓';e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
async function hideToss(){
  const box=$('toss');
  if(!box||!box.children.length){if(box)box.innerHTML='';return}
  await sleep(reduce?0:350);
  await box.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}).finished.catch(()=>{});
  box.innerHTML='';box.getAnimations().forEach(a=>a.cancel());
}
