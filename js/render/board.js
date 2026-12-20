// Tata letak heksagon, rakit papan, render petak.
/* hexagon layout */
const HX={W:13.2,H:11.47,Rm:5.7,a:.9,tw:.78,cr:.68};
const hp=(x,y)=>[(x+HX.W/2)/HX.W*100,(y+HX.H/2)/HX.H*100];
const LAY=(()=>{
  const out=[],{W,H,Rm,a,tw,cr}=HX,V=[];
  for(let k=0;k<6;k++){const al=(60+60*k)*Math.PI/180;V.push([Rm*Math.cos(al),Rm*Math.sin(al)])}
  for(let k=0;k<6;k++){
    const [x0,y0]=V[k],[x1,y1]=V[(k+1)%6],dx=(x1-x0)/Rm,dy=(y1-y0)/Rm,ang=Math.atan2(dy,dx)*180/Math.PI;
    const [cx,cy]=hp(x0,y0);
    out.push({x:cx,y:cy,w:cr*2/W*100,h:cr*2/H*100,r:0});
    for(let j=0;j<5;j++){const s=a+tw*(j+.5),[px,py]=hp(x0+dx*s,y0+dy*s);let r=Math.round(ang-180);while(r>90)r-=180;while(r<=-90)r+=180;out.push({x:px,y:py,w:tw/W*100,h:1/H*100,r})}
  }
  return out;
})();
const hexPts=(r,dy=0)=>[0,1,2,3,4,5].map(k=>{const al=k*Math.PI/3;return (r*Math.cos(al)).toFixed(3)+','+(r*Math.sin(al)+dy).toFixed(3)}).join(' ');
function bunting(r){
  let s='';
  for(let k=0;k<6;k++){
    const a0=k*Math.PI/3,a1=(k+1)*Math.PI/3,x0=r*Math.cos(a0),y0=r*Math.sin(a0),x1=r*Math.cos(a1),y1=r*Math.sin(a1);
    s+=`<path d="M${x0.toFixed(2)} ${y0.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}" stroke="#1b1b1b" stroke-width=".035"/>`;
    const n=9,nx=-(y1-y0)/r,ny=(x1-x0)/r;
    for(let i=0;i<n;i++){
      const f0=(i+.15)/n,f1=(i+.85)/n,fm=(i+.5)/n;
      const ax=x0+(x1-x0)*f0,ay=y0+(y1-y0)*f0,bx=x0+(x1-x0)*f1,by=y0+(y1-y0)*f1,mx=x0+(x1-x0)*fm-nx*.28,my=y0+(y1-y0)*fm-ny*.28;
      s+=`<path d="M${ax.toFixed(2)} ${ay.toFixed(2)}L${bx.toFixed(2)} ${by.toFixed(2)}L${mx.toFixed(2)} ${my.toFixed(2)}Z" fill="${i%2?'#fff':'#d7263d'}" stroke="#1b1b1b" stroke-width=".025"/>`;
    }
  }
  return s;
}
const ub=(x,y,w,h,svg,k='',st='')=>{const [px,py]=hp(x,y);return bb(px.toFixed(2),py.toFixed(2),w,h,svg,k,st)};
const ud=(x0,y0,x1,y1,k,lab)=>{const [a,b]=hp(x0,y0),[c,d]=hp(x1,y1);return deck(a.toFixed(2),b.toFixed(2),(c-a).toFixed(2),(d-b).toFixed(2),k,lab)};
// Dirakit setelah semua aset SVG selesai dimuat (lihat main.js).
let MAPIN,BASE,MID;
function buildBoard(){
MAPIN=MAP.slice(MAP.indexOf('<g transform="translate(50 19)'),MAP.lastIndexOf('</svg>'));
BASE=`<svg class="hexbg" viewBox="${-HX.W/2} ${-HX.H/2} ${HX.W} ${HX.H}"><defs><pattern id="kw" width=".7" height=".7" patternUnits="userSpaceOnUse"><rect width=".7" height=".7" fill="#f2c94c"/><g fill="#9a5b2e"><ellipse cx=".35" cy=".14" rx=".08" ry=".13"/><ellipse cx=".35" cy=".56" rx=".08" ry=".13"/><ellipse cx=".14" cy=".35" rx=".13" ry=".08"/><ellipse cx=".56" cy=".35" rx=".13" ry=".08"/></g><circle cx=".35" cy=".35" r=".04" fill="#1b1b1b"/></pattern><style>.il{font-family:'Lilita One',sans-serif;font-size:.23px;fill:#1b1b1b;paint-order:stroke;stroke:#fff;stroke-width:.06px;stroke-linejoin:round}.ct{font-family:Rubik,sans-serif;font-weight:700;font-size:.16px;fill:#1b1b1b;paint-order:stroke;stroke:#fff;stroke-width:.05px;stroke-linejoin:round}</style></defs>`+
 [[-5.3,-4.45],[5.3,-4.45],[-5.35,4.35],[5.35,4.35]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+.12}" rx=".95" ry=".5" fill="#d9b36a" stroke="#1b1b1b" stroke-width=".05"/><ellipse cx="${x}" cy="${y}" rx=".85" ry=".42" fill="#86d06f" stroke="#1b1b1b" stroke-width=".04"/>`).join('')+
 `<polygon points="${hexPts(6.5,.95)}" fill="#1b1b1b30"/>`+
 ['#c99406','#d49e0a','#d9a40b','#e0aa10','#e6b312'].map((c,k)=>`<polygon points="${hexPts(6.5,.5-k*.09)}" fill="${c}" stroke="#1b1b1b" stroke-width="${k?0:.07}"/>`).join('')+
 `<polygon points="${hexPts(6.5)}" fill="#ffd23f" stroke="#1b1b1b" stroke-width=".07"/>`+
 `<polygon points="${hexPts(5.02)}" fill="url(#kw)" stroke="#1b1b1b" stroke-width=".05"/><polygon points="${hexPts(4.5)}" fill="#8fd3e6" stroke="#1b1b1b" stroke-width=".04"/><path d="M-3.6 -1.6q.15-.12 .3 0M2.6 -2.3q.15-.12 .3 0M-2.2 .7q.15-.12 .3 0M3.3 .9q.15-.12 .3 0M-.8 -2.5q.15-.12 .3 0M1.2 .95q.15-.12 .3 0" fill="none" stroke="#fff" stroke-width=".04" stroke-linecap="round"/>`+
 bunting(4.42)+
 `<g class="land" stroke="#1b1b1b" stroke-width=".035" stroke-linejoin="round"><path d="M-3.51 -1.89 -3.40 -1.90 -3.14 -1.83 -3.00 -1.66 -2.94 -1.60 -2.77 -1.50 -2.64 -1.35 -2.49 -1.28 -2.36 -1.24 -2.23 -1.14 -2.11 -1.04 -2.10 -0.87 -2.00 -0.79 -1.91 -0.59 -1.77 -0.48 -1.73 -0.31 -1.77 -0.01 -1.86 -0.01 -1.96 0.00 -2.06 -0.11 -2.23 -0.26 -2.36 -0.38 -2.51 -0.54 -2.62 -0.71 -2.67 -0.84 -2.79 -0.99 -2.92 -1.20 -3.00 -1.30 -3.14 -1.45 -3.25 -1.58 -3.37 -1.68 -3.48 -1.80Z" fill="#f5a3c7"/><path d="M-1.86 0.14 -1.75 0.02 -1.60 0.03 -1.47 0.05 -1.34 0.08 -1.27 0.15 -1.14 0.16 -1.01 0.17 -0.92 0.08 -0.83 0.12 -0.64 0.17 -0.61 0.28 -0.45 0.30 -0.35 0.33 -0.33 0.45 -0.53 0.41 -0.74 0.40 -0.91 0.38 -1.07 0.37 -1.30 0.32 -1.50 0.27 -1.67 0.25 -1.82 0.18Z" fill="#ffd166"/><path d="M-0.63 0.17 -0.49 0.16 -0.40 0.18 -0.49 0.22 -0.61 0.21Z" fill="#ffd166"/><path d="M-0.34 0.37 -0.21 0.37 -0.13 0.41 -0.21 0.49 -0.31 0.42Z" fill="#9be08f"/><path d="M-0.11 0.39 0.00 0.38 0.03 0.45 -0.03 0.50 -0.11 0.47Z" fill="#9be08f"/><path d="M0.05 0.45 0.17 0.40 0.30 0.40 0.43 0.41 0.45 0.46 0.28 0.50 0.12 0.51Z" fill="#9be08f"/><path d="M0.54 0.43 0.71 0.40 0.87 0.43 1.06 0.38 1.07 0.43 0.91 0.48 0.71 0.50 0.56 0.48Z" fill="#9be08f"/><path d="M0.41 0.60 0.56 0.57 0.71 0.66 0.64 0.73 0.48 0.66Z" fill="#9be08f"/><path d="M1.16 0.71 1.30 0.58 1.49 0.45 1.77 0.41 1.65 0.50 1.40 0.61 1.25 0.71 1.17 0.74Z" fill="#9be08f"/><path d="M-1.24 -1.24 -1.14 -1.30 -0.97 -1.25 -0.84 -1.37 -0.59 -1.48 -0.43 -1.66 -0.28 -1.78 -0.17 -1.86 0.03 -2.11 0.13 -2.04 0.31 -1.93 0.45 -1.85 0.30 -1.70 0.18 -1.57 0.20 -1.33 0.40 -1.14 0.23 -1.09 0.15 -0.89 0.05 -0.74 0.00 -0.54 -0.05 -0.36 -0.31 -0.33 -0.43 -0.43 -0.58 -0.44 -0.78 -0.48 -0.92 -0.48 -1.04 -0.49 -1.07 -0.66 -1.19 -0.81 -1.24 -1.00Z" fill="#86d06f"/><path d="M1.44 -1.23 1.34 -1.07 1.14 -1.05 0.91 -1.05 0.73 -1.05 0.63 -1.00 0.68 -0.84 0.84 -0.83 1.01 -0.85 1.14 -0.81 1.04 -0.76 0.89 -0.71 0.81 -0.64 0.91 -0.48 1.01 -0.41 1.11 -0.25 1.01 -0.16 0.87 -0.18 0.74 -0.28 0.68 -0.48 0.64 -0.38 0.65 -0.06 0.51 -0.05 0.49 -0.25 0.51 -0.38 0.43 -0.41 0.39 -0.51 0.46 -0.67 0.54 -0.87 0.58 -1.09 0.68 -1.18 0.87 -1.14 1.11 -1.13 1.29 -1.14Z" fill="#f9a65a"/><path d="M1.83 -1.33 1.91 -1.24 1.88 -1.14 2.00 -1.20 2.01 -1.12 1.90 -1.07 1.98 -1.02 2.05 -0.97 1.93 -0.91 1.85 -0.87 1.86 -1.04 1.82 -1.17Z" fill="#c3a6f0"/><path d="M1.90 -0.51 2.15 -0.51 2.36 -0.46 2.33 -0.39 2.11 -0.41 1.93 -0.41Z" fill="#c3a6f0"/><path d="M1.57 -0.44 1.72 -0.46 1.77 -0.38 1.60 -0.34Z" fill="#c3a6f0"/><path d="M2.38 -0.82 2.44 -0.91 2.66 -0.91 2.85 -0.86 2.92 -0.77 2.90 -0.59 3.00 -0.48 3.14 -0.43 3.27 -0.59 3.45 -0.72 3.65 -0.67 3.88 -0.58 4.04 -0.54 4.04 0.53 3.88 0.38 3.70 0.37 3.58 0.41 3.50 0.28 3.55 0.15 3.42 -0.10 3.22 -0.21 2.99 -0.29 2.82 -0.33 2.71 -0.29 2.61 -0.41 2.56 -0.51 2.74 -0.56 2.79 -0.61 2.61 -0.61 2.46 -0.72Z" fill="#86d06f"/><path d="M-1.86 -0.71 -1.73 -0.71 -1.58 -0.49 -1.70 -0.48 -1.80 -0.59Z" fill="#f5a3c7"/><path d="M-1.47 -0.54 -1.37 -0.53 -1.37 -0.44 -1.47 -0.46Z" fill="#f5a3c7"/></g><text class="il" x="-2.57" y="-0.87" text-anchor="middle" transform="rotate(48 -2.57 -0.87)">SUMATERA</text><text class="il" x="-0.51" y="-1.05" text-anchor="middle">KALIMANTAN</text><text class="il" x="-0.86" y="0.73" text-anchor="middle">JAWA</text><text class="il" x="1.39" y="-0.58" text-anchor="middle">SULAWESI</text><text class="il" x="3.48" y="-0.21" text-anchor="middle">PAPUA</text><text class="il" x="2.43" y="-1.30" text-anchor="middle">MALUKU</text><text class="il" x="0.49" y="0.99" text-anchor="middle">BALI · NUSA TENGGARA</text><circle cx="-3.50" cy="-1.89" r=".06" fill="#9a5b2e" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-3.50" y="-1.99" text-anchor="middle">Aceh</text><circle cx="-2.94" cy="-1.57" r=".06" fill="#9a5b2e" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-2.84" y="-1.52" text-anchor="start">Medan</text><circle cx="-2.66" cy="-0.81" r=".06" fill="#3fb3e3" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-2.76" y="-0.76" text-anchor="end">Padang</text><circle cx="-1.94" cy="-0.48" r=".06" fill="#3fb3e3" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-2.04" y="-0.42" text-anchor="end">Palembang</text><circle cx="-1.18" cy="-0.97" r=".06" fill="#e0479e" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-1.28" y="-0.92" text-anchor="end">Pontianak</text><circle cx="0.03" cy="-0.81" r=".06" fill="#e0479e" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="0.13" y="-0.76" text-anchor="start">IKN</text><circle cx="0.48" cy="-0.12" r=".06" fill="#f28c28" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="0.58" y="-0.06" text-anchor="start">Makassar</text><circle cx="1.38" cy="-1.21" r=".06" fill="#f28c28" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="1.48" y="-1.21" text-anchor="start">Manado</text><circle cx="1.93" cy="-0.36" r=".06" fill="#7b4fc9" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="1.93" y="-0.16" text-anchor="middle">Ambon</text><circle cx="2.31" cy="-0.89" r=".06" fill="#7b4fc9" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="2.33" y="-1.02" text-anchor="middle">Raja Ampat</text><circle cx="0.56" cy="0.43" r=".06" fill="#1f9e5a" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="0.56" y="0.63" text-anchor="middle">L. Bajo</text><circle cx="-0.21" cy="0.46" r=".06" fill="#1f9e5a" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-0.21" y="0.66" text-anchor="middle">Bali</text><circle cx="-0.62" cy="0.23" r=".06" fill="#8fbf2f" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-0.52" y="0.11" text-anchor="start">Surabaya</text><circle cx="-1.60" cy="0.05" r=".06" fill="#2f4fc4" stroke="#1b1b1b" stroke-width=".022"/><text class="ct" x="-1.62" y="-0.07" text-anchor="middle">Jakarta</text><circle cx="-1.01" cy="0.32" r=".05" fill="#e8b400" stroke="#1b1b1b" stroke-width=".02"/><circle cx="-0.94" cy="0.28" r=".05" fill="#e8b400" stroke="#1b1b1b" stroke-width=".02"/><circle cx="-1.47" cy="0.17" r=".05" fill="#d7263d" stroke="#1b1b1b" stroke-width=".02"/><circle cx="-1.60" cy="0.12" r=".05" fill="#d7263d" stroke="#1b1b1b" stroke-width=".02"/><circle cx="-0.64" cy="0.35" r=".05" fill="#8fbf2f" stroke="#1b1b1b" stroke-width=".02"/>`+
 `<text x="0" y="-3.3" font-size=".5" font-family="Lilita One,sans-serif" text-anchor="middle" fill="#d7263d" stroke="#1b1b1b" stroke-width=".09" paint-order="stroke" stroke-linejoin="round">JURAGAN NUSANTARA</text></svg>`;
const isl=[[-5.35,4.35,'SUMATERA',1],[-5.3,-4.45,'JAWA',-1],[5.3,-4.45,'BALI · KALIMANTAN',-1],[5.35,4.35,'SULAWESI · PAPUA',1]].map(([x,y,l,d])=>ub(x,y+.68,2.2,.3,`<span class="isl">${l}</span>`)).join('');
MID=`<div class="mid">${BASE}${ud(-2.6,1.45,-0.35,3.1,'ks','Kesempatan')}${ud(0.35,1.45,2.6,3.1,'du','Dana Umum')}${ub(-5.6,4.35,1.15,.95,GADANG)}${ub(-4.85,4.55,.45,.7,PALM,'palm','--sd:-.4s')}${ub(-5.5,-4.35,.7,1.2,MONAS)}${ub(-4.75,-4.2,.8,.8,STUPA)}${ub(5.0,-4.4,.75,.9,PURA)}${ub(5.85,-4.4,.9,.8,BETANG)}${ub(5.0,4.35,1.0,.95,TONGKONAN)}${ub(5.85,4.5,.8,.8,HONAI)}${isl}</div>`;
}
const SL=[[30,86],[70,86],[30,66],[70,66]];
const posOf=k=>S.anim&&S.anim.pi===k?S.anim.pos:S.players[k].pos;
// Ukuran huruf label menyesuaikan kata terpanjang, supaya tetap ada ruang kosong di kiri-kanan petak.
const SHY={Palembang:'Palem\u00adbang',Kesempatan:'Kesem\u00adpatan',Surabaya:'Sura\u00adbaya',Pontianak:'Ponti\u00adanak',Makassar:'Makas\u00adsar'};
const lblTxt=n=>n.split(' ').map(w=>SHY[w]||w).join(' ');
const lblFs=n=>Math.min(.14,.82/Math.max(...lblTxt(n).split(/[ \u00ad]/).map(w=>w.length))).toFixed(3);
function tileHTML(t,i){
  const L=LAY[i],o=S.own[i],corner=i%6===0,cls=['tile','t-'+t.t];
  if(corner)cls.push('corner');
  if(o&&o.m)cls.push('mort');
  if(S.players.length&&S.phase!=='over'&&posOf(S.turn)===i)cls.push('here');
  if(S.sel===i)cls.push('sel');
  const oc=o?S.players[o.o].color:null;
  let bld='';
  if(o&&o.h){if(o.h===4)bld=box(.29,.3,.42,1.15,oc,'tall');else for(let k=0;k<o.h;k++)bld+=box(.08+k*.3,.36,.24,.3,oc,'house')}
  const here=S.players.map((p,k)=>({p,k})).filter(q=>!q.p.out&&posOf(q.k)===i&&!(S.anim&&S.anim.hide&&S.anim.pi===q.k));
  const now=Date.now();
  const toks=here.map((q,n)=>{const [x,y]=here.length===1?[50,82]:SL[n],md=moodOf(q.k);return `<i class="shd" style="left:${x}%;top:${y}%"></i>${bb(x,y,.8,1.07,charSVG(q.p,q.k,md),'pawn m-'+md.m+(S.mover===q.k?' hop':''),'--dl:-'+md.dl+'ms')}`}).join('')+
    (S.pops||[]).filter(x=>x.i===i&&x.u>now&&(x.s||x.u-1700)<=now).map(x=>bb(50,75,1.8,1.55,`<span class="${x.g?'up':'dn'}">${esc(x.t)}</span>`,'pop','--dl:-'+(now-(x.s||x.u-1700))+'ms')).join('');
  const sub=t.p?sh(t.p):t.t==='tax'?'bayar '+sh(t.v):t.x||'';
  const art=`<span class="art"><svg viewBox="0 0 40 30">${ART[t.a]||''}</svg></span>`;
  const body=corner?`${art}<span class="cn">${t.n}</span>${sub?`<small>${sub}</small>`:''}`:
    `${t.t==='p'?`<span class="band" style="background:${G[t.g].c}"></span>`:''}${art}<span class="lbl" style="--fs:${lblFs(t.s||t.n)}"><b>${lblTxt(t.s||t.n)}</b>${sub?`<small>${sub}</small>`:''}</span>`;
  const bg=oc&&!o.m?`;background:color-mix(in srgb,${oc} 22%,#fffaf0)`:'';
  return `<div class="${cls.join(' ')}" data-i="${i}" style="left:${L.x}%;top:${L.y}%;width:${L.w}%;height:${L.h}%;--ta:${L.r}deg${bg}" role="button" tabindex="0" aria-label="${t.n}">${body}`+
    (o?`<i class="own" style="background:${oc}"></i>`:'')+`<div class="toks">${bld}${toks}</div></div>`;
}
