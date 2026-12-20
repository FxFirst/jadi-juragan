// DATA: warna pemain, nama bawaan, pengali sewa.
const COLORS=['#e23b3b','#2f6fe0','#18a058','#e08a00'];
const DEF=['Budi','Siti','Asep','Ucok'];
const MULT=[1,4,12,28,45];

// Sewa stasiun/pelabuhan (dikali 2 per tambahan) dan token PLN (dikali jumlah dadu).
// Denda tilang Rp 500.000, tol Rp 250.000 (pajak gengsi ada di data/map.js: Rp 2.000.000).
// Angpau Lebaran untuk pengangguran: Rp 1.000.000 (20% UMR).
// Warisan awal tiap pemain: Rp 15.000.000. Cukup untuk satu tanah termurah, jadi mau tidak mau harus cari kerja.
const START_MONEY=75000;
const FINE=2500,TOL=1250,ANGPAU=5000;
const RENT_TR=5000,RENT_UT=1250;
