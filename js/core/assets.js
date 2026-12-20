// Pemuat aset: mengambil semua SVG di assets/ sebelum game dimulai.
// Hasilnya mengisi ART (gambar petak) dan konstanta landmark (MONAS, PALM, ...) yang dipakai render/board.js.
const ART={};
let MONAS,PALM,GADANG,TONGKONAN,GUNUNGAN,ONDEL,STUPA,MAP;
const LM={};
async function fetchText(url){
  const r=await fetch(url);
  if(!r.ok)throw new Error(url+' ('+r.status+')');
  return r.text();
}
// Ambil isi di dalam <svg ...>...</svg> supaya bisa dipasang ke <svg> milik petak.
const svgInner=s=>s.slice(s.indexOf('>',s.indexOf('<svg'))+1,s.lastIndexOf('</svg>'));
async function loadAssets(){
  await Promise.all([
    ...TILE_ART.map(async k=>{ART[/^\d+$/.test(k)?+k:k]=svgInner(await fetchText(ASSET_DIR.tiles+k+'.svg'))}),
    ...Object.entries(ASSET_DIR.landmarks).map(async([k,u])=>{LM[k]=(await fetchText(u)).trim()}),
    fetchText(ASSET_DIR.map).then(s=>{MAP=s.trim()})
  ]);
  ({MONAS,PALM,GADANG,TONGKONAN,GUNUNGAN,ONDEL,STUPA,PURA,BETANG,HONAI}=LM);
}
const ASSETS_READY=loadAssets();
