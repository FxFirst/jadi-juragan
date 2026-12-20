// Fungsi bantu umum (format Rupiah, acak, selector).
const K=200;
const fmt=v=>(v<0?'-':'')+'Rp '+Math.round(Math.abs(v)*K).toLocaleString('id-ID');
const sh=v=>{const r=Math.round(v*K);return r>=1e6?(r/1e6).toLocaleString('id-ID',{maximumFractionDigits:1})+'jt':r>=1000?(r/1000).toLocaleString('id-ID',{maximumFractionDigits:1})+'rb':String(r)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const r6=()=>1+Math.floor(Math.random()*6);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
