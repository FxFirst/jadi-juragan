// Render menu utama.
function menuHTML(){
  const lc=(k,m='idle')=>`<div class="lc">${charSVG({name:'',color:COLORS[k],char:k},k,{m,dl:0})}</div>`;
  const back=btn('menu','Kembali ke menu');
  const err=U.err?`<p class="warn">${esc(U.err)}</p>`:'';
  if(U.screen==='online'){
    const nr=!ON.ready;
    return `<div class="mcard"><h2>Main Online</h2><p class="mtag">Tiap pemain main dari HP sendiri. Dompet dan tanah masing-masing tersimpan di room.</p>
${nr?`<p class="note">${ON.tried?'Mode online belum siap. Cek koneksi internet, atau pastikan firebase-config.js sudah diisi dan Login Anonim di Firebase sudah aktif.':'Menyambungkan ke server...'}</p>`:''}
<label>Nama panggilan<input id="nick" maxlength="14" value="${esc(U.name)}" placeholder="Misal: Budi"></label>
<div style="text-align:left;font-weight:600">Pilih karakter</div>
<div class="chars">${CHN.map((n,k)=>`<button data-a="pick" data-i="${k}" class="${U.char===k?'on':''}" aria-pressed="${U.char===k}">${lc(k)}${n}</button>`).join('')}</div>
${btn('create',U.busy?'Sebentar...':'Buat room baru','gold big',nr||U.busy)}
<div class="row"><input id="jcode" maxlength="5" value="${esc(U.jcode)}" placeholder="Kode room" aria-label="Kode room">${btn('join','Gabung','pri big',nr||U.busy)}</div>
${err}${back}</div>`;
  }
  if(U.screen==='lobby'){
    const host=isHost();
    return `<div class="mcard"><h2>Ruang tunggu</h2><div class="rcode">${esc(ON.code||'')}</div>${btn('copy','Salin link undangan')}
<p class="note">Salin link undangan lalu kirim ke teman. Atau teman buka situs ini, pilih Main Online, lalu Gabung pakai kode ini.</p>
<div class="lob">${ON.lobby.map((p,i)=>`<div class="lp"><div class="lc">${charSVG({name:String(p.name||''),color:COLORS[i],char:(p.char|0)%4},i,{m:'idle',dl:0})}</div><b>${esc(p.name||'Pemain')}</b><small>${ON.room&&p.uid===ON.room.host?'Host':''}${p.uid===ON.me?(ON.room&&p.uid===ON.room.host?' · ':'')+'Kamu':''}</small></div>`).join('')||'<p class="muted">Memuat pemain...</p>'}</div>
<p class="note">${ON.lobby.length}/4 pemain. ${host?(ON.lobby.length<2?'Tunggu minimal 1 teman bergabung.':'Semua siap? Mulai permainan.'):'Menunggu host memulai permainan...'}</p>
${host?btn('ostart','Mulai main','gold big',ON.lobby.length<2||U.busy):''}${err}${btn('leave','Keluar room')}</div>`;
  }
  if(U.screen==='local'){
    return `<div class="mcard"><h2>Main di 1 HP</h2><p class="mtag">Gantian pegang HP. Cocok kalau lagi kumpul bareng.</p>
<label>Jumlah pemain<select id="cnt">${[2,3,4].map(n=>`<option value="${n}"${n===2?' selected':''}>${n} pemain</option>`).join('')}</select></label>
${DEF.map((d,i)=>`<label class="pn" data-k="${i}"${i>=2?' hidden':''} style="display:${i>=2?'none':'flex'};align-items:center;gap:10px"><span class="lc" style="width:44px">${charSVG({name:'',color:COLORS[i],char:i},i,{m:'idle',dl:0})}</span><input id="n${i}" value="${d}" maxlength="14" aria-label="Nama pemain ${i+1}"></label>`).join('')}
${btn('start','Mulai main','gold big')}${back}</div>`;
  }
  if(U.screen==='rules'){
    return `<div class="mcard"><h2>Cara main</h2><p class="mtag">Ketuk bagian yang ingin kamu baca. Di dalam game, tips juga muncul sendiri tepat saat dibutuhkan.</p><div class="hlist">${helpListHTML()}</div><details class="hfull"><summary>Aturan lengkap (untuk yang mau detail)</summary><ul>
<li>Tiap pemain mulai dengan Rp 300.000.</li>
<li>Pilih lempar <b>Pelan</b> (cenderung angka kecil) atau <b>Kencang</b> (cenderung angka besar). Hasilnya tetap untung-untungan.</li>
<li>Mendarat di tanah kosong boleh dibeli. Mendarat di tanah orang wajib bayar sewa.</li>
<li>Kuasai satu wilayah (2 kota warna sama): sewa dobel dan boleh bangun sampai 3 rumah, lalu Ruko.</li>
<li>Pajak, denda, tol, dan kartu yang menyuruh bayar masuk <b>Kas Pajak</b>. Pemain yang mendarat di <b>BANSOS</b> mengambil seluruh isi kasnya sendirian, pemain lain tidak kebagian.</li>
<li>Dadu dobel: lempar lagi. Dobel 3 kali berturut-turut: kena razia.</li>
<li>Angka dadu = sisi yang menghadap ke ATAS. Ketuk ember di kiri bawah untuk ganti skin dadumu (10 pilihan). Tombol speaker di atas menyalakan/mematikan suara.</li>
<li>Aset dibagi dua tab: Properti (tanah dan bangunan) dan Perbankan (investasi dan pinjaman). Saat saldo minus, investasi bisa dicairkan lebih awal seharga 90% modal supaya tidak bangkrut.</li>
<li>Investasi atau cicilan yang jatuh tempo muncul sebagai kartu di tengah layar di awal gilirannya.</li>
<li>Di TILANG: bayar denda 10% dari tabunganmu (minimal Rp 50.000), pakai kartu Bebas Tilang, atau coba dobel (maks 3 kali).</li>
<li>Saldo minus: gadai tanah atau jual rumah dulu. Kalau tetap tidak cukup, bangkrut.</li>
<li><b>Semua mulai dengan warisan Rp 3.000.000 dan berstatus pengangguran</b> (gaji Rp 0). Putaran pertama semua pengangguran. Mulai giliran kedua, dan tiap lewat GAJIAN selama masih menganggur, boleh pilih kerja: Staf Kantor, Guru, Pedagang, atau Pengusaha, lalu kerjakan 2 soal tesnya (harus benar semua).</li>
<li>Soal tidak menghentikan permainan. Jawab kapan saja sebelum giliranmu berikutnya. Makin banyak pemain, makin lama waktunya. Belum dijawab saat giliranmu tiba = gagal.</li>
<li>Lulus tes: baju dan pangkat berubah, gaji ikut naik. Tiap 3 kali lewat GAJIAN ada tes naik jabatan (maksimal 3 bintang). PNS naik pangkat lewat tes CPNS.</li>
<li><b>Tes CPNS</b> dibuka tiap 5 putaran (hitung mundur 5, 4, 3, 2, 1). Tiap peserta dapat 5 soal yang berbeda dari peserta lain. Hitung mundurnya tampil di ikon clipboard kanan atas. Lulus tes belum langsung jadi PNS: putar sampai GAJIAN lagi untuk <b>dilantik</b>, dan selama menunggu tidak ada tawaran kerja lain. Tunjangan daerah baru berlaku setelah dilantik. Begitu hitungan habis, tes dibuka untuk yang belum pernah ditahan di TILANG: calon PNS baru, atau PNS yang mau <b>naik pangkat</b>. Isinya 5 soal, lulus minimal 4 benar. Dijawab kapan saja tanpa memakan giliran. PNS gajinya kecil, tapi dapat tunjangan tiap melangkah. Makin jauh dari Jakarta makin besar, Raja Ampat paling besar.</li>
<li>Bonus tiap pekerjaan: Staf dapat uang lembur saat dobel. Guru dapat uang les tiap pemain lain gagal tes. Pedagang diskon 10% beli tanah, tapi gajinya naik-turun. Pengusaha bangun rumah 25% lebih murah, tapi kadang rugi. PNS kebal PHK.</li>
<li>Pernah ditahan di TILANG = catatan buruk: tidak bisa ikut CPNS. PNS yang ditahan turun pangkat, atau diberhentikan kalau pangkatnya sudah paling rendah.</li>
<li>Papan berbentuk segi enam dengan 36 petak. JALAN TOL: bayar Rp 250.000 lalu langsung meluncur ke BANSOS. LIBUR LEBARAN: dapat THR sebesar satu kali gaji, pengangguran dapat angpau Rp 1.000.000.</li>
<li><b>BANK JURAGAN</b>: mendarat di sini boleh investasi Deposito, Reksa Dana, Saham, atau Kripto (maks 3 aktif), atau pinjam KUR. Hasil cair otomatis setelah beberapa giliranmu, bisa untung bisa rugi.</li>
<li><b>Sudahi permainan</b>: setelah 20 menit, tiap pemain bisa memilih sudahi. Kalau 3 dari 4 pemain setuju (2 pemain: keduanya), permainan selesai dan yang terkaya menang.</li>
<li>Online: pemain yang diam lebih dari 1 menit bisa dilewati giliran oleh pemain lain.</li>
</ul></details>${back}</div>`;
  }
  const loc=load(),hasLocal=loc&&(loc.phase==='roll'||loc.phase==='act');
  const code=ON.code||PR.code;
  return `<div class="mcard"><div class="mlogo">Juragan<br>Nusantara</div><p class="mtag">Parodi dagang tanah se-Indonesia. Lempar dadu, borong kota dari Aceh sampai Raja Ampat, tagih sewa ke teman.</p>
<div class="lineup">${[0,1,2,3].map(k=>lc(k)).join('')}</div>
<div class="mbtns">${code?btn('resume-online','Kembali ke room '+esc(code),'pri big'):''}${hasLocal?btn('resume-local','Lanjutkan permainan di HP ini','pri big'):''}${btn('go-online','Main Online','gold big')}${btn('go-local','Main di 1 HP','big')}${btn('go-rules','Cara main','big')}</div></div>`;
}
function renderMenu(){$('menu').innerHTML=menuHTML()}
