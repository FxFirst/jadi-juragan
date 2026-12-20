// DATA: panduan pemain baru.
// GUIDE_TIPS = tips kontekstual (muncul SATU per kali, tepat saat situasinya terjadi, tidak semuanya di awal).
// HELP_TOPICS = isi halaman Bantuan (bisa dibuka kapan saja lewat tombol ❓).
// Urutan GUIDE_TIPS = prioritas: yang paling atas dicek duluan.
// Field: id, when() = kapan tampil, turn = harus giliran pemain ini (default true), t = judul, x = isi (pendek!),
//        at = selector elemen yang disorot, help = id topik Bantuan yang dibuka tombol "Selengkapnya".
const GT_P=()=>cur(),GT_T=()=>T[cur().pos];
const GT_LIVE=()=>U.screen==='game'&&!S.busy&&(S.phase==='roll'||S.phase==='act');
const GUIDE_TIPS=[
{id:'again',help:'giliran',at:'#mbar .btn',
 when:()=>GT_LIVE()&&S.phase==='roll'&&S.again&&!GT_P().inJail,
 t:'Dobel! Lempar sekali lagi',x:'Dua dadu kembar memberi giliran tambahan. Tapi hati-hati: dobel 3 kali berturut-turut kena razia dan masuk TILANG.'},
{id:'jail',help:'tilang',at:'#mbar .btn',
 when:()=>GT_LIVE()&&S.phase==='roll'&&GT_P().inJail,
 t:'Kamu ditahan di TILANG',x:'Ada 3 jalan keluar: lempar dadu dan semoga dobel, bayar denda, atau pakai kartu Bebas Tilang. Tiga kali gagal, denda otomatis dibayar.'},
{id:'welcome',help:'tujuan',at:'#mbar .btn',
 when:()=>GT_LIVE()&&S.phase==='roll',
 t:'Selamat datang, Juragan! 👋',x:'Kamu akan keliling Indonesia, beli tanah, dan menagih sewa dari teman. Yang paling kaya di akhir menang. Kita mulai pelan-pelan: lempar dadu dulu di tombol bawah.'},
{id:'dice',help:'giliran',at:'#mbar .btn',
 when:()=>GT_LIVE()&&S.phase==='roll',
 t:'Pelan atau Kencang?',x:'Lempar pelan cenderung angka kecil, kencang cenderung angka besar. Tetap untung-untungan, jadi pilih sesukamu. Angka dadu = sisi yang menghadap ke atas.'},
// ---- setelah dadu dilempar: tip sesuai petak tempat mendarat ----
{id:'buyshort',help:'beli',card:1,at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&S.canBuy&&GT_P().money<buyPrice(GT_P(),GT_T()),
 t:'Uangmu belum cukup',x:'Tanah ini belum terbeli. Tenang, semua pemain mulai dari nol: pengangguran dengan warisan kecil. Cari kerja dulu (tawarannya muncul di giliran ke-2), lalu kumpulkan gaji tiap lewat GAJIAN.'},
{id:'buy',help:'beli',card:1,at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&S.canBuy,
 t:'Beli tanah ini?',x:'Tanah yang kamu beli jadi milikmu: tiap pemain lain yang mendarat di sini wajib bayar sewa. Tidak mau beli? Tekan Lewati, tidak ada hukuman.'},
{id:'rent',help:'beli',at:null,
 when:()=>{if(!GT_LIVE()||S.phase!=='act')return false;const o=S.own[GT_P().pos];return !!o&&o.o!==S.turn&&!o.m},
 t:'Mendarat di tanah orang',x:'Kamu otomatis bayar sewa ke pemiliknya. Begitu juga sebaliknya: tanahmu akan menagih teman yang mampir. Makin banyak rumah, makin mahal sewanya.'},
{id:'tax',help:'pajak',at:'.h-tr .ico.pot',
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_T().t==='tax',
 t:'Bayar pajak',x:'Uang pajak, denda, dan tol tidak hilang: semuanya masuk Kas Pajak (ikon pot di kanan atas). Pemain yang mendarat di BANSOS mengambil semuanya.'},
{id:'park',help:'pajak',at:'.h-tr .ico.pot',
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_T().t==='park',
 t:'BANSOS: rezeki nomplok!',x:'Kamu mengambil seluruh isi Kas Pajak sendirian, pemain lain tidak kebagian. Makin lama kas menumpuk, makin besar hadiahnya.'},
{id:'tol',help:'pajak',at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_T().t==='tol',
 t:'Jalan tol',x:'Bayar tol ke Kas Pajak, lalu kamu langsung meluncur ke BANSOS dan mengambil isi kasnya.'},
{id:'card',help:'kartu',at:'.h-br',
 when:()=>GT_LIVE()&&S.phase==='act'&&(GT_T().t==='ks'||GT_T().t==='du')&&!!S.card,
 t:'Kartu nasib',x:'Kartu Kesempatan dan Dana Umum berlaku langsung: bisa untung, bisa buntung. Ketuk kartu di pojok kanan bawah kalau mau menutupnya.'},
{id:'bank',help:'bank',at:'#mbar .btn',
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_T().t==='bank',
 t:'Mampir ke Bank Juragan',x:'Di sini kamu boleh investasi (deposito, reksa dana, saham, kripto) atau pinjam KUR. Hasilnya cair otomatis di awal giliranmu nanti, bisa untung bisa rugi.'},
{id:'jailland',help:'tilang',at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_T().t==='jail'&&!GT_P().inJail,
 t:'Cuma lewat TILANG',x:'Aman, kamu hanya mampir. Yang perlu diwaspadai adalah petak RAZIA! di seberang: itu yang menahan.'},
{id:'gojail',help:'tilang',at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_P().inJail,
 t:'Kena razia!',x:'Kamu langsung ke TILANG tanpa lewat GAJIAN. Giliran depan pilih: lempar dobel, bayar denda, atau pakai kartu Bebas Tilang. Catatan ini juga menutup jalan ke CPNS.'},
{id:'leb',help:'pekerjaan',at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&GT_T().t==='leb',
 t:'Libur Lebaran',x:'Dapat THR sebesar satu kali gaji. Pengangguran dapat angpau dari keluarga. Pekerjaan memang ada untungnya.'},
{id:'trut',help:'beli',at:null,
 when:()=>GT_LIVE()&&S.phase==='act'&&(GT_T().t==='tr'||GT_T().t==='ut')&&!S.canBuy,
 t:'Transportasi & utilitas',x:'Petak ini juga bisa dimiliki. Sewa stasiun naik kalau kamu punya dua-duanya, sewa token PLN dikali angka dadu.'},
// ---- muncul di luar alur dadu ----
{id:'quiz',help:'pekerjaan',at:'.dk[data-i="3"]',turn:false,
 when:()=>U.screen==='game'&&!S.busy&&U.pop==null&&!U.info&&(S.phase==='roll'||S.phase==='act')&&!!quizAny(),
 t:'Ada soal tes menunggu',x:'Ketuk ikon 📝 di kiri untuk menjawab. Soal tidak menghentikan permainan: jawab kapan saja sebelum giliranmu berikutnya, tapi belum dijawab berarti gagal.'},
{id:'cpns',help:'cpns',at:'.h-tr .ico.cpn',turn:false,
 when:()=>U.screen==='game'&&!S.busy&&U.pop==null&&!!S.cpns&&(S.phase==='roll'||S.phase==='act'),
 t:'Tes CPNS dibuka!',x:'Calon PNS dan PNS yang ingin naik pangkat bisa ikut. 5 soal, lulus minimal 4 benar. Ikuti lewat ikon 📝 di kiri, tidak memakan giliran.'},
{id:'fullset',help:'bangun',at:'.dk[data-i="2"]',
 when:()=>{if(!GT_LIVE())return false;const pi=S.turn;return T.some((t,j)=>t.t==='p'&&S.own[j]&&S.own[j].o===pi&&full(t.g,pi))},
 t:'Satu wilayah milikmu!',x:'Sewanya jadi dobel dan kamu boleh membangun rumah, lalu ruko. Buka ikon 🏠 di kiri, tab Properti, untuk membangun.'},
// ---- yang paling tidak mendesak ----
{id:'afterroll',help:'giliran',at:'#mbar .btn',
 when:()=>GT_LIVE()&&S.phase==='act'&&!S.canBuy,
 t:'Bidakmu jalan sendiri',x:'Bidak berjalan sebanyak angka dadu. Ketuk petak mana pun untuk melihat harga dan sewanya. Kalau urusan di petak ini selesai, tekan Selesai untuk mengakhiri giliran.'},
{id:'helpbtn',help:'tombol',at:'.dk.help',
 when:()=>GT_LIVE()&&(S.tn|0)>=1,
 t:'Lupa sesuatu?',x:'Ketuk ikon ❓ di kiri kapan saja untuk membuka Bantuan: aturan singkat tiap bagian permainan. Panduan seperti ini juga bisa dimatikan di sana.'}
];

// Isi halaman Bantuan. Tiap topik singkat, bahasa sehari-hari. 'q' = dibuka otomatis.
const HELP_TOPICS=[
{id:'tujuan',i:'🎯',t:'Tujuan permainan',q:1,x:[
 'Jadi <b>Juragan Nusantara</b>: pemain terkaya di akhir permainan. Kekayaan = saldo + harga tanah + bangunan + investasi, dikurangi pinjaman.',
 'Caranya: <b>punya penghasilan</b> (gaji dan investasi), <b>borong tanah</b>, lalu <b>tagih sewa</b> dari pemain lain.']},
{id:'giliran',i:'🎲',t:'Cara jalan tiap giliran',q:1,x:[
 '<b>1. Lempar dadu.</b> Pelan cenderung angka kecil, kencang cenderung angka besar.',
 '<b>2. Bidak jalan sendiri</b> sebanyak angka dadu, lalu urusan di petak itu terjadi (beli, bayar sewa, ambil kartu, dll).',
 '<b>3. Tekan Selesai</b> untuk lanjut ke pemain berikutnya. Dadu kembar (dobel) memberi lempar tambahan.']},
{id:'beli',i:'🏠',t:'Beli tanah & sewa',x:[
 'Mendarat di tanah kosong: boleh <b>dibeli</b> atau dilewati. Mendarat di tanah orang: wajib <b>bayar sewa</b>.',
 'Ketuk petak mana pun di papan untuk melihat harga dan daftar sewanya.',
 'Stasiun, pelabuhan, dan token PLN juga bisa dimiliki.']},
{id:'bangun',i:'🧱',t:'Wilayah & bangun rumah',x:[
 'Tiap warna adalah satu wilayah. Kuasai <b>semua kota satu warna</b>: sewa jadi dobel dan kamu boleh membangun sampai 3 rumah, lalu ruko.',
 'Bangun lewat ikon 🏠 di kiri, tab Properti. Kalau butuh uang, bangunan bisa dijual dan tanah bisa digadai.']},
{id:'pekerjaan',i:'💼',t:'Pekerjaan & soal tes',x:[
 'Semua pemain mulai <b>pengangguran</b> dengan warisan kecil. Mulai giliran ke-2, kamu ditawari pekerjaan: Staf, Guru, Pedagang, atau Pengusaha.',
 'Pilih satu lalu jawab soal tesnya (harus benar semua). Soal <b>tidak menghentikan permainan</b>: jawab kapan saja lewat ikon 📝 sebelum giliranmu berikutnya.',
 'Gaji cair tiap lewat <b>GAJIAN</b>. Tiap 3 kali lewat GAJIAN ada tes naik jabatan. Tiap pekerjaan punya bonus sendiri.']},
{id:'cpns',i:'🏛️',t:'Tes CPNS',x:[
 'Dibuka tiap 5 putaran. Hitung mundurnya ada di ikon clipboard kanan atas.',
 '5 soal, lulus minimal 4 benar. Setelah lulus, lewat GAJIAN lagi untuk <b>dilantik</b>.',
 'Gaji PNS kecil, tapi dapat <b>tunjangan tiap melangkah</b> (makin jauh dari Jakarta makin besar) dan kebal PHK. Pernah ditahan TILANG = tidak bisa ikut.']},
{id:'bank',i:'🏦',t:'Bank Juragan',x:[
 'Mendarat di petak BANK: pilih investasi (<b>Deposito, Reksa Dana, Saham, Kripto</b>, maksimal 3 aktif) atau pinjam <b>KUR</b>.',
 'Hasil investasi cair otomatis di awal giliranmu setelah beberapa putaran, bisa untung bisa rugi. Butuh uang cepat? Cairkan lebih awal dengan potongan 10%.',
 'Lihat semua investasi dan pinjamanmu di ikon 🏠, tab Perbankan.']},
{id:'tilang',i:'🚔',t:'TILANG & Razia',x:[
 'Petak <b>RAZIA!</b> atau dobel 3 kali berturut-turut membuatmu ditahan di TILANG.',
 'Keluar dengan: lempar <b>dobel</b>, bayar <b>denda</b> (10% tabungan), atau pakai kartu <b>Bebas Tilang</b>. Tiga kali gagal, denda dibayar otomatis.',
 'Pernah ditahan = catatan buruk, tidak bisa ikut CPNS.']},
{id:'pajak',i:'🪙',t:'Kas Pajak & BANSOS',x:[
 'Pajak, denda, tol, dan kartu yang menyuruh bayar masuk ke <b>Kas Pajak</b> (ikon pot kanan atas).',
 'Pemain yang mendarat di <b>BANSOS</b> mengambil seluruh isinya sendirian. <b>JALAN TOL</b> bayar Rp 250.000 lalu meluncur langsung ke BANSOS.']},
{id:'kartu',i:'🃏',t:'Kartu Kesempatan & Dana Umum',x:[
 'Mendarat di petak kartu: kartu langsung terbuka dan berlaku saat itu juga. Bisa untung, bisa buntung.',
 'Ketuk kartu di pojok kanan bawah untuk menutupnya.']},
{id:'minus',i:'⚠️',t:'Kalau uang minus',x:[
 'Saldo minus tidak langsung kalah. Jual bangunan, <b>gadai tanah</b>, atau cairkan investasi lewat ikon 🏠.',
 'Kalau sudah tidak ada yang bisa dijual atau kamu menyerah, kamu <b>bangkrut</b> dan tanahmu kembali ke bank.']},
{id:'tombol',i:'🧭',t:'Mengenal tombol di layar',x:[
 '<b>Kiri atas:</b> 🎲 Giliran, 👥 Pemain, 🏠 Aset (properti dan perbankan), 📝 Soal tes, ❓ Bantuan.',
 '<b>Kanan atas:</b> ikon clipboard = hitung mundur CPNS, ikon pot = Kas Pajak. Ketuk untuk penjelasan.',
 '<b>Kiri bawah:</b> ember dadu, ketuk untuk ganti skin dadu. <b>Bawah tengah:</b> tombol aksi giliranmu. <b>Kanan:</b> + dan − untuk zoom papan.',
 'Ketuk petak mana pun di papan untuk melihat info lengkapnya.']},
{id:'selesai',i:'🏁',t:'Kapan permainan selesai?',x:[
 'Setelah <b>20 menit</b>, tiap pemain bisa memilih Sudahi permainan (di tab Pemain). Kalau 3 dari 4 pemain setuju (2 pemain: keduanya), permainan selesai dan yang terkaya menang.',
 'Permainan juga selesai kalau tinggal satu pemain yang belum bangkrut.']}
];
