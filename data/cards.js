// DATA: kartu Kesempatan (KS) dan Dana Umum (DU).
// Nominal dalam satuan game (×200 = rupiah). Patokan: UMR Rp 5.000.000 = 25000 per putaran.
// Hadiah kecil ratusan ribu, sedang 1–3 juta, besar setara sebulan gaji.
const KS=[
{t:'Video masak mi instanmu viral! Uang endorse masuk Rp 3.000.000.',a:15000},
{t:'Kena tilang ETLE karena lupa pakai helm. Bayar Rp 250.000.',a:-1250},
{t:'Mudik Lebaran! Maju ke GAJIAN.',go:0},
{t:'Ketiduran di kereta. Maju ke Stasiun KRL.',go:14},
{t:'Butuh healing. Maju ke Bali.',go:25},
{t:'Ikut aplikasi peta, malah masuk gang buntu. Mundur 3 langkah.',back:3},
{t:'Surat-surat lengkap! Dapat kartu BEBAS TILANG, simpan untuk nanti.',free:1},
{t:'Kena razia gabungan. Langsung ke TILANG.',jail:1},
{t:'THR cair lebih cepat! Terima Rp 2.500.000.',a:12500},
{t:'Renovasi atap bocor. Bayar Rp 1.000.000 per rumah dan Rp 4.000.000 per ruko.',rep:[5000,20000]},
{t:'Jadi ketua panitia 17-an. Bayar Rp 300.000 ke tiap pemain.',each:-1500},
{t:'Khilaf checkout pas flash sale tanggal kembar. Bayar Rp 1.500.000.',a:-7500},
{t:'Titip modal ke teman yang katanya pasti cuan. Hilang Rp 5.000.000.',a:-25000},
{t:'Mau bikin konten di SCBD. Maju ke SCBD.',go:11},
{t:'Kantormu efisiensi besar-besaran. Kamu kena PHK! (PNS kebal)',phk:1},
{t:'Video tutorial masakmu viral, kamu ditawari kerja! Langsung boleh ikut tes kerja.',offer:1}];
const DU=[
{t:'Arisan RT narik namamu! Terima Rp 2.000.000.',a:10000},
{t:'Kondangan tiga kali seminggu. Amplop keluar Rp 600.000.',a:-3000},
{t:'Juara lomba panjat pinang. Terima Rp 500.000.',a:2500},
{t:'Cicilan paylater jatuh tempo. Bayar Rp 1.200.000.',a:-6000},
{t:'Cashback dompet digital masuk Rp 50.000.',a:250},
{t:'Ulang tahun! Tiap pemain transfer Rp 200.000 kepadamu.',each:1000},
{t:'Diajak bisnis MLM sama teman SMA. Rugi Rp 2.000.000.',a:-10000},
{t:'Jual baju Lebaran bekas di marketplace. Terima Rp 350.000.',a:1750},
{t:'Disuruh pulang sama Ibu. Maju ke GAJIAN.',go:0},
{t:'Pak RT kasih surat pengantar. Dapat kartu BEBAS TILANG, simpan untuk nanti.',free:1},
{t:'Pajak motor nunggak tiga tahun. Langsung ke TILANG.',jail:1},
{t:'Iuran kas kampung dan uang ronda. Bayar Rp 100.000.',a:-500},
{t:'Bonus akhir tahun cair. Terima Rp 5.000.000.',a:25000},
{t:'Datang ke job fair di gedung serbaguna. Dapat kesempatan tes kerja (yang sudah kerja dapat Rp 500.000).',offer:1}];
// Bonus kartu tawaran kerja untuk yang sudah bekerja: Rp 500.000.
const OFFER_BONUS=2500;
