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
const animDur=(pw,n)=>reduce?0:(pw==='kencang'?1300:1050)+980+n*150;
function follow(i,inst){
  const sc=$('scr');if(!sc||(sc.scrollWidth<=sc.clientWidth+4&&sc.scrollHeight<=sc.clientHeight+4))return;
  const el=document.querySelector(`.tile[data-i="${i}"]`);if(!el)return;
  const r=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();
  sc.scrollBy({left:(r.left+r.width/2)-(sr.left+sr.width/2),top:(r.top+r.height/2)-(sr.top+sr.height/2),behavior:reduce||inst?'auto':'smooth'});
}
const PORT=matchMedia('(max-width:700px) and (orientation:portrait)');
const ZMAX=()=>PORT.matches?3:2.2;
function barHTML(){
  if(U.screen!=='game'||(S.phase!=='roll'&&S.phase!=='act'))return '';
  const p=cur();if(!p)return '';
  const q=quizHTML()?btn('goquiz','Soal','s qb'):'';
  if(S.busy)return '<span class="mbt">Dadu dilempar...</span>';
  if(!canAct())return `<span class="mbt">Menunggu ${esc(p.name)}...</span>${q}`;
  if(p.money<0)return btn('goaset','Saldo minus: atur aset','danger')+q;
  let b='';
  if(S.phase==='roll'){b=btn('rollp','Pelan')+btn('rollk','Kencang!','gold');if(p.inJail&&p.free)b+=btn('usefree','Kartu bebas','s');else if(p.inJail&&p.money>=FINE)b+=btn('payjail','Bayar denda','s')}
  else{if(S.bank)b+=btn('gobank','Bank','gold');if(S.canBuy){const t=T[p.pos],bp=buyPrice(p,t);b+=btn('buy','Beli '+sh(bp),'gold',p.money<bp)}b+=btn('end',S.again&&!p.inJail?'Lempar lagi':(S.canBuy?'Lewati':'Selesai'),'pri')}
  return b+q;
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
