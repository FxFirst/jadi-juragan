// Efek suara sintetis (Web Audio, tanpa file audio). Semua bunyi dibuat dari osilator dan noise,
// jadi tidak menambah ukuran unduhan. Mute disimpan di localStorage.
// Pesan singkat melayang di bawah layar.
function flash(m,ms=2000){document.querySelectorAll('.flash').forEach(e=>e.remove());const e=document.createElement('div');e.className='flash';e.textContent=m;document.body.appendChild(e);e.style.animationDuration=(ms/1000)+'s';e.style.whiteSpace='normal';e.style.maxWidth='90vw';e.style.textAlign='center';setTimeout(()=>e.remove(),ms)}
const SFX=(()=>{
  let ctx=null,out=null,nb=null,on=true;
  try{on=localStorage.getItem('jn-snd')!=='0'}catch(e){}
  const ac=()=>{
    if(ctx)return ctx;
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    try{ctx=new A();out=ctx.createGain();out.gain.value=.55;out.connect(ctx.destination)}catch(e){ctx=null}
    return ctx;
  };
  const noiseBuf=()=>{
    if(nb)return nb;
    nb=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
    const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    return nb;
  };
  const ready=()=>{if(!on)return null;const c=ac();if(!c)return null;if(c.state==='suspended')c.resume().catch(()=>{});return c};
  // nada: frekuensi f (bisa meluncur ke f2), durasi detik, jenis gelombang, volume, tunda detik
  function tone(f,dur,type='sine',vol=.2,f2=null,delay=0){
    const c=ready();if(!c)return;
    const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.03);
  }
  // letupan noise lewat filter (bunyi dadu, kartu, gesekan)
  function noise(dur,vol=.2,freq=2000,q=1,type='bandpass',delay=0,sweep=null){
    const c=ready();if(!c)return;
    const t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s.buffer=noiseBuf();f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q;if(sweep)f.frequency.exponentialRampToValueAtTime(sweep,t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.2);s.stop(t+dur+.02);
  }
  const R=(a,b)=>a+Math.random()*(b-a);
  const api={
    get on(){return on},
    toggle(){on=!on;try{localStorage.setItem('jn-snd',on?'1':'0')}catch(e){}if(on){ready();api.click()}return on},
    unlock(){ready()},
    click(){tone(720,.05,'triangle',.08,540)},
    // dadu dikocok di dalam ember: banyak "tak" keramik acak
    rattle(ms=420){
      const n=Math.round(ms/38);
      for(let i=0;i<n;i++){const d=i*(ms/1000/n)+R(0,.02);noise(R(.025,.05),R(.1,.2),R(1800,3600),R(2,6),'bandpass',d);if(i%3===0)tone(R(160,240),.04,'sine',.05,null,d)}
    },
    // dadu jatuh dan memantul
    hit(power=1){noise(.09,.35*power,R(900,1500),1.2,'lowpass');tone(R(130,170),.12,'sine',.28*power,70);noise(.05,.16*power,R(3200,4200),3,'bandpass',.015)},
    bounce(){noise(.06,.18,R(1100,1700),1.4,'lowpass');tone(R(150,190),.08,'sine',.14,90)},
    step(){tone(R(480,540),.07,'triangle',.11,320);noise(.03,.05,2600,2,'bandpass')},
    coin(){tone(988,.09,'square',.07);tone(1319,.32,'square',.07,null,.07);tone(1976,.4,'sine',.05,null,.07)},
    loss(){tone(392,.16,'triangle',.16,330);tone(262,.32,'triangle',.16,196,.14)},
    buy(){api.coin();tone(523,.12,'triangle',.1,null,.18);tone(659,.12,'triangle',.1,null,.26);tone(784,.3,'triangle',.1,null,.34)},
    card(){noise(.18,.14,1200,.8,'highpass',0,6000);noise(.1,.08,3000,1,'bandpass',.16)},
    ding(){tone(880,.5,'sine',.14);tone(1760,.35,'sine',.05)},
    bad(){tone(150,.5,'sawtooth',.14,70);tone(110,.5,'square',.08,55,.05)},
    win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.32,'triangle',.13,null,i*.11));tone(1568,.7,'sine',.08,null,.6)},
    pop(good){good?api.coin():api.loss()}
  };
  // Browser baru hanya mengizinkan bunyi setelah ada sentuhan pertama.
  ['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,()=>{if(on)ac()&&ctx.state==='suspended'&&ctx.resume().catch(()=>{})},{passive:true}));
  return api;
})();

// ---- Efek yang mengikuti state permainan (jalan di semua pemain, termasuk online) ----
// Teks uang melayang: lapisan datar di atas papan, muncul di petak tujuan setelah bidak sampai.
const POPSEEN=new Map();
function spawnPops(){
  const host=$('pops'),now=Date.now();if(!host)return;
  for(const [k,t] of POPSEEN)if(now-t>20000)POPSEEN.delete(k);
  (S.pops||[]).forEach(x=>{
    const key=x.i+'|'+x.t+'|'+x.s;
    if(POPSEEN.has(key)||x.u<=now)return;
    POPSEEN.set(key,now);
    setTimeout(()=>{
      if(U.screen!=='game')return;
      SFX.pop(x.g);
      const tl=document.querySelector('.tile[data-i="'+x.i+'"]'),hr=host.getBoundingClientRect();
      if(!tl||!hr.width)return;
      const r=tl.getBoundingClientRect(),e=document.createElement('div');
      e.className='mp '+(x.g?'up':'dn');e.textContent=x.t;
      e.style.left=Math.min(hr.width-40,Math.max(40,r.left+r.width/2-hr.left))+'px';e.style.top=Math.max(30,r.top+r.height*.1-hr.top)+'px';
      host.appendChild(e);
      if(reduce||!e.animate){e.style.opacity=1;setTimeout(()=>e.remove(),1500);return}
      e.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.12)',offset:.16},{opacity:1,transform:'translate(-50%,-62%) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-150%) scale(1)'}],{duration:1700,easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove());
    },Math.max(0,(x.s||now)-now));
  });
}
// Bunyi kejadian besar: ganti giliran, bangkrut, permainan selesai.
function watchSound(){
  const tk=S.tn+':'+S.turn;
  if(U.sndTurn===undefined){U.sndTurn=tk;U.sndBk=S.bk&&S.bk.id;U.sndOver=S.phase==='over';return}
  if(U.sndTurn!==tk){U.sndTurn=tk;if(S.phase!=='over'&&(S.mode!=='online'||canAct()))SFX.ding()}
  if(S.bk&&U.sndBk!==S.bk.id){U.sndBk=S.bk.id;SFX.bad()}
  if(S.phase==='over'&&!U.sndOver){U.sndOver=true;SFX.win()}else if(S.phase!=='over')U.sndOver=false;
}
