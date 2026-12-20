// Render karakter pemain & efek ekspresi.
const INK='#2b1d22',SKIN='#ffe6d2';
function moodOf(k){
  const m=S.mood&&S.mood[k],now=Date.now();
  if(S.mover===k)return{m:'idle',dl:0};
  if(m&&m.u>now&&(m.s||m.u-2200)<=now)return{m:m.m,dl:now-(m.s||m.u-2200)};
  if(S.players[k].inJail)return{m:'sleep',dl:0};
  return{m:'idle',dl:0};
}
const star=(x,y)=>`<path d="M${x} ${y-2.4}l.75 1.5 1.65.25-1.2 1.15.3 1.65-1.5-.8-1.5.8.3-1.65-1.2-1.15 1.65-.25z" fill="#f5c518" stroke="${INK}" stroke-width=".5"/>`;
function outfitSVG(p,c,st,ini){
  const j=p.job||'',body={staff:'#ffffff',usaha:'#2f3142',pns:'#b8996a'}[j]||c;
  let h=`<ellipse class="arm al" cx="15.5" cy="64" rx="4" ry="6.5" fill="${body}" ${st}/><ellipse class="arm ar" cx="44.5" cy="64" rx="4" ry="6.5" fill="${body}" ${st}/><path d="M17 75Q15 56 30 53Q45 56 43 75Z" fill="${body}" ${st}/>`;
  let txt='#fff',ty=71,fs=8.5;
  const col=`<path d="M24.5 55.5L30 60.5L35.5 55.5" fill="#fff" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
  if(!j)h+=`<path d="M25 55.5Q30 59.5 35 55.5" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="M35.5 66.5l3 .8-.8 3-3-.8z" fill="#fff" opacity=".55"/>`;
  else if(j==='staff'){h+=col+`<path d="M30 59l-2.2 3 2.2 9 2.2-9z" fill="${c}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M25.5 57L27 65M34.5 57L33 65" stroke="${c}" stroke-width="1.1"/><rect x="25" y="65" width="10" height="7.5" rx="1" fill="#fff" stroke="${INK}" stroke-width="1"/>`;txt=INK;fs=6}
  else if(j==='guru')h+=col+`<g fill="#fff" opacity=".55"><circle cx="21" cy="63" r="1.3"/><circle cx="39" cy="63" r="1.3"/><circle cx="21" cy="70" r="1.3"/><circle cx="39" cy="70" r="1.3"/><circle cx="25" cy="66.5" r="1"/><circle cx="35" cy="66.5" r="1"/></g><rect x="42" y="63" width="8" height="9.5" rx="1" fill="#f5c518" stroke="${INK}" stroke-width="1.2"/><path d="M44 66h4M44 68.5h4" stroke="${INK}" stroke-width=".8"/>`;
  else if(j==='dagang'){h+=`<path d="M22 60.5h16V75H22z" fill="#fff" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M22.5 60.5L25 55.5M37.5 60.5L35 55.5" stroke="${INK}" stroke-width="1.1"/><path d="M26 70h8v3.5h-8" fill="none" stroke="${INK}" stroke-width="1"/><path d="M17.5 57.5q3 4.5 0 9" fill="none" stroke="#fff" stroke-width="2.6"/>`;txt=INK;ty=67.5}
  else if(j==='usaha'){h+=`<path d="M25 55L30 63.5L35 55Z" fill="#fff" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M30 57.5l-1.7 2.4 1.7 6 1.7-6z" fill="${c}" stroke="${INK}" stroke-width=".9"/><path d="M25 55l3 9M35 55l-3 9" stroke="#6b6f88" stroke-width="1.1"/><rect x="41" y="67" width="9" height="6.5" rx="1" fill="#8b5a2b" stroke="${INK}" stroke-width="1.1"/><path d="M44 67v-1.5h3V67" fill="none" stroke="${INK}" stroke-width="1"/>`;ty=72}
  else if(j==='pns'){h+=`<path d="M24.5 55.5L30 60.5L35.5 55.5" fill="#d9c39a" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><rect x="21" y="61" width="6" height="5" rx="1" fill="none" stroke="${INK}" stroke-width="1"/><rect x="33" y="61" width="6" height="5" rx="1" fill="none" stroke="${INK}" stroke-width="1"/><path d="M17.5 57h5M37.5 57h5" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;txt=INK;ty=72.5}
  h+=`<text x="30" y="${ty}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${txt}" font-family="Rubik,sans-serif">${ini}</text>`;
  if(j)for(let s=0;s<(p.lvl||1);s++)h+=star(36+s*3.4-(p.lvl||1)*1.7+1.7,51.5);
  return h;
}
function charSVG(p,k,mood){
  const c=p.color,lt=`color-mix(in srgb,${c} 40%,#fff)`,kind=(p.char??k)%4;
  const st=`stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const hij=kind===1,fy=hij?36:33,fr=hij?16:18,ey=hij?37:35;
  let back='',front='';
  if(kind===0){
    back=`<path d="M11 36Q9 15 30 13Q51 15 49 36Q45 24 30 23Q15 24 11 36Z" fill="#3a2a2a" ${st}/>`;
    front=`<path d="M13 21Q14 7 30 6Q46 7 47 21Q30 16.5 13 21Z" fill="#1f1a1c" ${st}/><path d="M15.5 17.5Q30 13.5 44.5 17.5" stroke="#c9a227" stroke-width="1.6" fill="none"/>`;
  }else if(hij){
    back=`<path d="M7 42Q5 9 30 8Q55 9 53 42Q55 58 42 62H18Q5 58 7 42Z" style="fill:${lt}" ${st}/>`;
    front=`<path d="M13.5 32Q14.5 17 30 16.5Q45.5 17 46.5 32" style="fill:none;stroke:${c}" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="47" r="2.6" fill="#f5c518" stroke="${INK}" stroke-width="1.2"/>`;
  }else if(kind===2){
    back=`<path d="M11 35Q9 14 30 12Q51 14 49 35Q47 22 30 22Q13 22 11 35Z" fill="#5a3a26" ${st}/><path d="M26 13Q29 2 37 5Q31 8 31.5 13Z" fill="#5a3a26" ${st}/>`;
    front=`<path d="M13 29Q16 16 30 16Q44 16 47 29Q40 21 30 22Q20 21 13 29Z" fill="#5a3a26" ${st} stroke-width="1.6"/><path d="M11 24Q30 15 49 24L48 28.5Q30 21 12 28.5Z" fill="#8b5a2b" ${st}/><path d="M45 23L56 16L53 27Z" fill="#8b5a2b" ${st}/><path d="M16 24.5h3M24 22.5h3M33 22.5h3M41 24h3" stroke="#f2d690" stroke-width="1.4"/>`;
  }else{
    back=`<circle cx="10" cy="19" r="7.5" fill="#2a1d1d" ${st}/><circle cx="50" cy="19" r="7.5" fill="#2a1d1d" ${st}/><path d="M9 44Q7 13 30 12Q53 13 51 44Q49 24 30 23Q11 24 9 44Z" fill="#2a1d1d" ${st}/>`;
    front=`<path d="M12.5 31Q15 15 30 15Q45 15 47.5 31Q42 20 33 21L30 25L27 21Q18 20 12.5 31Z" fill="#2a1d1d" ${st} stroke-width="1.6"/><g transform="translate(45 14)"><circle cx="0" cy="-3" r="3" fill="#ff8fb3"/><circle cx="3" cy="0" r="3" fill="#ff8fb3"/><circle cx="0" cy="3" r="3" fill="#ff8fb3"/><circle cx="-3" cy="0" r="3" fill="#ff8fb3"/><circle r="1.9" fill="#f5c518"/></g>`;
  }
  const m=mood.m;
  let eyes,mouth,extra='';
  if(m==='happy'){
    eyes=`<path d="M20 ${ey+1}q3-4.5 6 0M34 ${ey+1}q3-4.5 6 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`;
    mouth=`<path d="M26 ${ey+4}q4 6.5 8 0z" fill="#c43d52" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    extra=`<path class="spk" d="M5 12l1.6 3.4 3.4 1.6-3.4 1.6L5 22l-1.6-3.4L0 17l3.4-1.6z" fill="#f5c518"/><path class="spk" style="animation-delay:-.25s" d="M55 6l1.3 2.7 2.7 1.3-2.7 1.3L55 14l-1.3-2.7L51 10l2.7-1.3z" fill="#f5c518"/>`;
  }else if(m==='sad'){
    eyes=`<path d="M20 ${ey-2.5}l5.5 2.5-5.5 2.5M40 ${ey-2.5}l-5.5 2.5 5.5 2.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    mouth=`<path d="M26 ${ey+7}q2-2.5 4 0q2 2.5 4 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
    extra=`<path class="sweat" d="M49 ${ey-12}q3.5 5.5 0 8q-3.5-2.5 0-8z" fill="#7cc8ff" stroke="${INK}" stroke-width="1.2"/>`;
  }else if(m==='sleep'){
    eyes=`<path d="M20 ${ey}q3 1.5 6 0M34 ${ey}q3 1.5 6 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    mouth=`<path d="M27 ${ey+5}q1.5 1.8 3 0q1.5 1.8 3 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
    extra=`<text class="zz" x="48" y="14" font-size="11" font-weight="700" fill="#fff" stroke="${INK}" stroke-width=".8" font-family="Rubik,sans-serif">z</text>`;
  }else{
    eyes=`<g class="eyes"><ellipse cx="23" cy="${ey}" rx="2.7" ry="3.5" fill="${INK}"/><ellipse cx="37" cy="${ey}" rx="2.7" ry="3.5" fill="${INK}"/><circle cx="24" cy="${ey-1.4}" r="1.1" fill="#fff"/><circle cx="38" cy="${ey-1.4}" r="1.1" fill="#fff"/></g>`;
    mouth=`<path d="M26.5 ${ey+5}q1.75 2 3.5 0q1.75 2 3.5 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const blush=`<ellipse cx="18.5" cy="${ey+5}" rx="3.6" ry="2.1" fill="#ff9fb0" opacity=".75"/><ellipse cx="41.5" cy="${ey+5}" rx="3.6" ry="2.1" fill="#ff9fb0" opacity=".75"/>`;
  const ini=esc((p.name[0]||'').toUpperCase());
  return `<svg class="ch" viewBox="0 0 60 80" style="--id:-${k*.37}s"><ellipse cx="23.5" cy="76.5" rx="5.5" ry="3" fill="${INK}"/><ellipse cx="36.5" cy="76.5" rx="5.5" ry="3" fill="${INK}"/>`+
   `<g class="bod">${outfitSVG(p,c,st,ini)}`+
   `<g class="head">${back}<circle cx="30" cy="${fy}" r="${fr}" fill="${SKIN}" ${st}/>${blush}${eyes}${mouth}${front}${extra}</g></g></svg>`;
}
let FXD=0;
function fx(pi,mood,txt,good){
  const p=S.players[pi];if(!p||pi<0)return;
  const st=Date.now()+FXD;
  S.mood=S.mood||{};S.mood[pi]={m:mood,s:st,u:st+2200};
  S.pops=(S.pops||[]).filter(x=>x.u>Date.now());
  if(txt)S.pops.push({i:p.pos,t:txt,g:good,s:st,u:st+1700});
  setTimeout(()=>{if(U.screen==='game'&&!S.busy)render()},FXD+2300);
}
