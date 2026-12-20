// DATA: pekerjaan, gaji, pangkat.
/* ---------- Pekerjaan & soal ---------- */
// Gaji per lewat GAJIAN, dihitung dari UMR (Rp 5.000.000 per lap di game ini).
// Ada yang di bawah UMR (guru honorer, PNS Gol. II, pemula), ada yang di atas, dan pedagang tidak tetap.
// Mau tambah jabatan/pekerjaan baru: cukup tambah baris di JOBS dan nama di JOBLIST.
const UMR=25000;
const JOBS={
 staff:{n:'Staf Kantor',t:['Staf','Supervisor','Manajer'],g:[UMR,Math.round(UMR*1.5),Math.round(UMR*2.7)],perk:'Gaji pas UMR. Uang lembur Rp 500.000 tiap dapat dadu dobel.'},
 guru:{n:'Guru',t:['Guru Honorer','Guru Tetap','Kepala Sekolah'],g:[Math.round(UMR*.3),Math.round(UMR*.85),Math.round(UMR*1.5)],perk:'Honorer jauh di bawah UMR. Dapat uang les Rp 500.000 tiap pemain lain gagal tes.'},
 dagang:{n:'Pedagang',t:['Pedagang Kaki Lima','Pemilik Toko','Juragan Grosir'],g:[Math.round(UMR*.8),Math.round(UMR*1.3),Math.round(UMR*2.2)],perk:'Pendapatan tidak tetap (kadang sepi, kadang ramai). Jago nawar: beli tanah diskon 10%. Gaji naik-turun tergantung laku.'},
 usaha:{n:'Pengusaha',t:['Founder Startup','Direktur','Konglomerat'],g:[Math.round(UMR*.6),Math.round(UMR*2),Math.round(UMR*4.5)],perk:'Bangun rumah 25% lebih murah. Tapi 1 dari 5 gajian bisnisnya rugi.'},
 pns:{n:'PNS',t:['PNS Gol. II','PNS Gol. III','PNS Gol. IV'],g:[Math.round(UMR*.55),Math.round(UMR*.85),Math.round(UMR*1.25)],perk:'Gaji kecil, tapi dapat tunjangan tiap melangkah. Makin jauh dari Jakarta makin besar. Kebal PHK.'}};
const JOBLIST=['staff','guru','dagang','usaha','pns'];
// Tunjangan PNS per petak: makin jauh dari Jakarta makin besar (dihitung dari nama petak).
const TJN={Aceh:3,Medan:3,Padang:3,Palembang:3,Pontianak:5,IKN:5,Makassar:7,Manado:7,Ambon:10,'Raja Ampat':12,'Labuan Bajo':5,Bali:5,PIK:0,SCBD:0,Bogor:1,Bandung:1,Yogyakarta:1,Solo:1,Surabaya:1,Malang:1};
const TJ=(()=>{let v=0;return T.map(t=>{if(t.n in TJN)v=TJN[t.n];return v*100})})();
