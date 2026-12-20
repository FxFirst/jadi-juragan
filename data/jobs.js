// DATA: pekerjaan, gaji, pangkat.
/* ---------- Pekerjaan & soal ---------- */
const JOBS={
 staff:{n:'Staf Kantor',t:['Staf','Supervisor','Manajer'],g:[150,220,300],perk:'Uang lembur Rp 4.000 tiap dapat dadu dobel.'},
 guru:{n:'Guru',t:['Guru Honorer','Guru Tetap','Kepala Sekolah'],g:[90,170,250],perk:'Dapat uang les Rp 6.000 tiap pemain lain gagal tes.'},
 dagang:{n:'Pedagang',t:['Pedagang Kaki Lima','Pemilik Toko','Juragan Grosir'],g:[120,200,280],perk:'Jago nawar: beli tanah diskon 10%. Gaji naik-turun tergantung laku.'},
 usaha:{n:'Pengusaha',t:['Founder Startup','Direktur','Konglomerat'],g:[100,260,420],perk:'Bangun rumah 25% lebih murah. Tapi 1 dari 5 gajian bisnisnya rugi.'},
 pns:{n:'PNS',t:['PNS Gol. II','PNS Gol. III','PNS Gol. IV'],g:[70,100,130],perk:'Gaji kecil, tapi dapat tunjangan tiap melangkah. Makin jauh dari Jakarta makin besar. Kebal PHK.'}};
const JOBLIST=['staff','guru','dagang','usaha','pns'];
const TJ=[0,3,3,3,3,3,3,3,3,5,5,5,5,7,7,7,7,10,10,12,12,5,5,1,1,1,1,1,1,1,1,1,1,1,0,0];
