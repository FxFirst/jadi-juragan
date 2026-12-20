// DATA: warna pemain, nama bawaan, pengali sewa.
const COLORS=['#e23b3b','#2f6fe0','#18a058','#e08a00'];
const DEF=['Budi','Siti','Asep','Ucok'];
const MULT=[1,4,12,28,45];

// Sewa stasiun/pelabuhan (dikali 2 per tambahan) dan token PLN (dikali jumlah dadu).
// Denda tilang Rp 500.000, tol Rp 250.000 (pajak gengsi ada di data/map.js: Rp 2.000.000).
// Angpau Lebaran untuk pengangguran: Rp 1.000.000 (20% UMR).
// Warisan awal tiap pemain: Rp 3.000.000. Belum cukup beli tanah termurah, jadi harus cari kerja dulu.
// Putaran pertama semua pengangguran; tawaran kerja baru dibuka di giliran kedua tiap pemain (JOB_FROM_TURN).
// Versi aturan game. Naikkan tiap ada perubahan logika yang memengaruhi state online supaya pemain dengan versi lama diberi tahu.
const GAME_VER=6;
const START_MONEY=15000;
const JOB_FROM_TURN=2;
// Denda tilang = 10% dari tabungan (minimal Rp 50.000, tidak pernah lebih dari saldo yang ada). Lihat fineOf() di rules.js.
const FINE_PCT=.1,FINE_MIN=250;
const FINE=2500,TOL=1250,ANGPAU=5000;
const RENT_TR=5000,RENT_UT=1250;
