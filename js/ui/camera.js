// Kamera/zoom papan & animasi jalan.
function walkSync(p,n){
  let tj=0;
  for(let k=0;k<n;k++){
    p.pos=(p.pos+1)%NT;
    if(p.job==='pns')tj+=TJ[p.pos];
    if(p.pos===0)lap(p);
  }
  if(tj>0){p.money+=tj;log(`${p.name} dapat tunjangan daerah ${fmt(tj)}.`);fx(S.players.indexOf(p),'happy','Tunjangan +'+sh(tj),1)}
}
// Durasi animasi (ms): kocok ember + dadu terbang + jeda + langkah bidak. Dipakai untuk menunda efek "+Rp".
const SHAKE=420,TOSS_TAIL=650,STEP=240;
const animDur=(pw,n)=>reduce?0:SHAKE+(pw==='kencang'?1300:1050)+TOSS_TAIL+n*STEP+120;
// Titik berdiri bidak di petak i, dalam persen papan (sama dengan posisi bidak tunggal di tileHTML).
function spot(i,u){
  u=u||[50,82];
  const L=LAY[i],a=L.r*Math.PI/180,ox=(u[0]-50)/100*L.w*HX.W/100,oy=(u[1]-50)/100*L.h*HX.H/100;
  return [L.x+(ox*Math.cos(a)-oy*Math.sin(a))/HX.W*100,L.y+(ox*Math.sin(a)+oy*Math.cos(a))/HX.H*100];
}
// Slot berdiri bidak pi di petak i, sama dengan yang dipakai tileHTML saat pion tidak sendirian.
function slotAt(i,pi){
  const here=S.players.map((p,k)=>k).filter(k=>!S.players[k].out&&(k===pi||posOf(k)===i));
  return here.length<2?[50,82]:SL[here.indexOf(pi)%SL.length];
}
const last0=(k,n)=>k===n-1;
// Bidak meluncur mulus dari petak ke petak dengan lompatan kecil, di lapisan terpisah (#wl)
// supaya render ulang papan tidak memotong animasinya.
async function walkAnim(pi,from,steps){
  const p=S.players[pi],wl=$('wl');
  S.mover=pi;S.anim.hide=true;render();
  if(reduce||!wl||!wl.animate){S.anim.pos=(from+steps)%NT;return}
  const wk=document.createElement('div');wk.className='walker';
  wk.innerHTML=`<i class="shd"></i><div class="wj">${bb(0,0,.8,1.07,charSVG(p,pi,{m:'happy',dl:0}),'pawn')}</div>`;
  let [x,y]=spot(from);wk.style.left=x+'%';wk.style.top=y+'%';
  wl.appendChild(wk);
  const tpx=wl.offsetWidth/HX.W,jump=wk.querySelector('.wj'),body=wk.querySelector('.bb svg');
  let pos=from;
  try{
    for(let k=0;k<steps;k++){
      const nx=(pos+1)%NT,[x1,y1]=last0(k,steps)?spot(nx,slotAt(nx,pi)):spot(nx),first=k===0,last=k===steps-1;
      const dur=STEP+(first?50:0)+(last?70:0);
      await Promise.all([
        wk.animate([{left:x+'%',top:y+'%'},{left:x1+'%',top:y1+'%'}],{duration:dur,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).finished,
        jump.animate([{transform:'translateZ(0)'},{transform:`translateZ(${tpx*(last?.5:.34)}px)`,offset:.45,easing:'ease-in'},{transform:'translateZ(0)'}],{duration:dur,easing:'ease-out'}).finished
      ]);
      SFX.step();x=x1;y=y1;pos=nx;S.anim.pos=pos;rollLeft(steps-k-1);render();follow(pos);
      body&&body.animate([{transform:'scale(1,1)'},{transform:`scale(${last?1.18:1.08},${last?.8:.9})`},{transform:'scale(1,1)'}],{duration:last?260:150,easing:'ease-out'});
    }
    await sleep(200);
  }catch(e){}
  wk.remove();
}
function follow(i,inst){
  const sc=$('scr');if(!sc||(sc.scrollWidth<=sc.clientWidth+4&&sc.scrollHeight<=sc.clientHeight+4))return;
  const el=document.querySelector(`.tile[data-i="${i}"]`);if(!el)return;
  const r=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();
  sc.scrollBy({left:(r.left+r.width/2)-(sr.left+sr.width/2),top:(r.top+r.height/2)-(sr.top+sr.height/2),behavior:reduce||inst?'auto':'smooth'});
}
const PORT=matchMedia('(max-width:700px) and (orientation:portrait)');
// HP landscape (layar pendek): papan terlalu kecil kalau muat seluruhnya, jadi mulai dengan zoom lebih besar.
const LAND=matchMedia('(orientation:landscape) and (max-height:540px)');
const defZoom=()=>PORT.matches?1.8:LAND.matches?1.7:1;
const ZMAX=()=>PORT.matches||LAND.matches?3:2.2;
function barHTML(){
  if(U.screen!=='game'||(S.phase!=='roll'&&S.phase!=='act'))return '';
  const p=cur();if(!p)return '';
  if(S.busy)return '';
  if(!canAct())return `<span class="mbt">Menunggu ${esc(p.name)}...</span>`;
  if(p.money<0)return debtHTML()?'':btn('goaset','Saldo minus: atur aset','danger');
  if(buyHTML())return '';
  let b='';
  if(S.phase==='roll'){b=btn('rollp','Pelan')+btn('rollk','Kencang!','gold');if(p.inJail&&p.free)b+=btn('usefree','Kartu bebas','s');else if(p.inJail&&p.money>=FINE)b+=btn('payjail','Bayar denda','s')}
  else{if(S.bank)b+=btn('gobank','Bank','gold');if(S.canBuy){const t=T[p.pos],bp=buyPrice(p,t);b+=btn('buy','Beli '+sh(bp),'gold',p.money<bp)}b+=btn('end',S.again&&!p.inJail?'Lempar lagi':(S.canBuy?'Lewati':'Selesai'),'pri')}
  return b;
}
function setZoom(z){
  U.zoom=Math.max(1,Math.min(ZMAX(),Math.round(z*10)/10));
  document.querySelector('.stage').style.setProperty('--z',U.zoom);
  $('zoom').children[0].disabled=U.zoom>=ZMAX();$('zoom').children[1].disabled=U.zoom<=1;
  requestAnimationFrame(()=>{if(S.players.length)follow(posOf(S.turn),true)});
}
{let dn=null,moved=false;const sc=$('scr');
 sc.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dn={x:e.clientX,y:e.clientY,l:sc.scrollLeft,t:sc.scrollTop};moved=false});
 addEventListener('pointermove',e=>{if(!dn)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(!moved&&Math.hypot(dx,dy)>6){moved=true;sc.classList.add('drag')}if(moved){sc.scrollLeft=dn.l-dx;sc.scrollTop=dn.t-dy}});
 addEventListener('pointerup',()=>{dn=null;sc.classList.remove('drag');if(moved)setTimeout(()=>moved=false,0)});
 sc.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault()}},true);
}
