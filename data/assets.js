// DATA: daftar aset gambar. Tambah file .svg baru di assets/svg/, lalu daftarkan di sini.
const ASSET_DIR={
  tiles:'assets/svg/tiles/',   // gambar kecil tiap petak (viewBox 0 0 40 30), dipakai lewat ART[t.a]
  landmarks:{                  // ikon besar hiasan papan (nama global -> berkas)
  MONAS:'assets/svg/landmarks/monas.svg',
  PALM:'assets/svg/landmarks/palm.svg',
  GADANG:'assets/svg/landmarks/gadang.svg',
  TONGKONAN:'assets/svg/landmarks/tongkonan.svg',
  GUNUNGAN:'assets/svg/landmarks/gunungan.svg',
  ONDEL:'assets/svg/landmarks/ondel.svg',
  STUPA:'assets/svg/landmarks/stupa.svg',
  PURA:'assets/svg/landmarks/pura.svg',
  BETANG:'assets/svg/landmarks/betang.svg',
  HONAI:'assets/svg/landmarks/honai.svg'
  },
  map:'assets/svg/map.svg'              // peta Nusantara di tengah papan
};
const TILE_ART=["0","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","bank","ambon","bajo","malang","solo","tol","leb","bansos"];
