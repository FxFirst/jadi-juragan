// Helper pembuat elemen visual papan. Gambar SVG-nya ada di assets/svg/ (dimuat oleh js/core/assets.js).
const box=(x,y,w,h,c,k)=>`<div class="bx ${k}" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${w*100}%;--h:calc(var(--t,60px)*${h});--c:${c}"><i class="f tp"></i><i class="f n"></i><i class="f w"></i><i class="f s"></i><i class="f e"></i></div>`;
const bb=(x,y,w,h,svg,k='',st='')=>`<div class="bb ${k}" style="left:${x}%;top:${y}%;--w:${w};--h:${h};${st}">${svg}</div>`;
const deck=(x,y,w,h,k,lab)=>`<div class="deck ${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--h:calc(var(--t,60px)*.22)"><i class="f n"></i><i class="f w"></i><i class="f s"></i><i class="f e"></i><i class="f tp">${lab}<span>?</span></i></div>`;
