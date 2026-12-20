// DATA: produk investasi & pinjaman.
/* ---------- Bank, investasi & pinjaman ---------- */
const INV=[
 {n:'Deposito',turns:3,lo:.08,hi:.12,d:'Paling aman. Untung 8–12%, cair setelah 3 giliranmu.'},
 {n:'Reksa Dana',turns:4,lo:-.05,hi:.3,d:'Risiko sedang. Hasil −5% sampai +30%, cair setelah 4 giliranmu.'},
 {n:'Saham',turns:3,lo:-.3,hi:.5,d:'Naik-turun. Hasil −30% sampai +50%, cair setelah 3 giliranmu.'},
 {n:'Kripto',turns:2,lo:-.6,hi:1.2,d:'Paling liar. Hasil −60% sampai +120%, cair setelah 2 giliranmu.'}];
// Pencairan dini: investasi dijual sebelum jatuh tempo dihargai 90% dari modal (biaya penalti 10%).
const INV_EARLY=.9;
const AMT=[10000,25000,50000,125000];
const LOAN=[{a:50000,turns:5,r:.15},{a:125000,turns:6,r:.2}];
