# Juragan Nusantara — versi online (GitHub Pages + Firebase)

Game papan parodi ala Indonesia. Halaman di-host gratis di **GitHub Pages**, dan room online disimpan di **Firebase** (Firestore + login anonim). Teman tidak perlu punya akun apa pun: cukup buka link.

## Struktur proyek

```
juragan-nusantara/
├── index.html            Kerangka halaman + daftar <script>/<link> (urutan muat penting)
├── css/                  Gaya: base, menu, board, panels, responsive
├── data/                 DATA game (edit di sini untuk balancing, tanpa menyentuh logika)
│   ├── map.js            36 petak papan (T) dan grup wilayah (G)
│   ├── cards.js          Kartu Kesempatan (KS) & Dana Umum (DU)
│   ├── jobs.js           Pekerjaan, gaji, pangkat
│   ├── questions.js      Bank soal tes kerja & CPNS
│   ├── finance.js        Investasi & pinjaman
│   ├── constants.js      Warna pemain, nama bawaan, pengali sewa
│   └── assets.js         Daftar aset gambar yang dimuat
├── assets/svg/           ASET gambar (SVG murni, bisa dibuka/diedit di Inkscape/Figma)
│   ├── tiles/            Ikon tiap petak (viewBox 0 0 40 30)
│   ├── landmarks/        Hiasan papan: Monas, Gadang, Tongkonan, dll
│   └── map.svg           Peta Nusantara di tengah papan
├── js/
│   ├── core/             util, state, assets (pemuat SVG), backend-shim
│   ├── game/             LOGIKA: rules, dice, careers, bank, cpns, vote, turn
│   ├── render/           Tampilan papan: art, board, characters, dice 3D
│   ├── ui/               Panel HUD, menu, kamera/zoom, penanganan aksi tombol
│   ├── net/online.js     Mode online (room + sinkronisasi)
│   └── main.js           Titik masuk: render utama, event, boot
├── firebase/             firebase-config.js, firebase-backend.js, firestore.rules
└── .nojekyll
```

**Cara kerja singkat:** semua `<script>` biasa (bukan module) dimuat berurutan dan berbagi satu scope global, jadi fungsi/konstanta di satu file bisa dipakai file lain. Data dimuat lebih dulu, lalu `js/core/assets.js` mengambil semua SVG, baru `main.js` merakit papan dan menjalankan game.

**Menambah aset:** taruh file `.svg` di `assets/svg/...`, daftarkan di `data/assets.js`. Ikon petak dipanggil lewat kolom `a` pada `data/map.js` (mis. `a:'bank'` memakai `assets/svg/tiles/bank.svg`).

**Menambah file kode baru:** buat filenya di `js/...`, lalu tambahkan `<script src="...">` di `index.html` pada urutan yang benar.

> **Penting:** aset dimuat lewat `fetch`, jadi game **tidak bisa dibuka dengan double-click** (`file://`). Pakai Live Server di VS Code (lihat bawah), atau `python -m http.server` di folder ini lalu buka `http://localhost:8000`.

---|---|
| `index.html` |  |
| `firebase-config.js` | Konfigurasi project Firebase kamu. **Wajib diisi sekali.** |
| `firebase-backend.js` | Penghubung game ke Firebase. Tidak perlu diubah. |
| `firestore.rules` | Aturan keamanan database. Ditempel ke Firebase Console. |
| `.nojekyll` | Supaya GitHub Pages menyajikan file apa adanya. |

---

## 1. Siapkan Firebase (sekali saja, ±10 menit)

1. Buka <https://console.firebase.google.com>, pilih **Add project**, beri nama misalnya `juragan-nusantara`. Google Analytics boleh dimatikan.
2. **Login anonim:** menu **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save**.
3. **Database:** menu **Build → Firestore Database → Create database**.
   - Pilih lokasi **asia-southeast2 (Jakarta)** supaya cepat.
   - Pilih **Start in production mode**.
4. **Aturan keamanan:** di Firestore, buka tab **Rules**, hapus isinya, tempel seluruh isi file `firebase/firestore.rules`, lalu **Publish**.
5. **Konfigurasi web:** klik ikon roda gigi → **Project settings** → bagian **Your apps** → ikon **`</>`** (Web) → beri nama `juragan` → **Register app**. Tidak perlu centang Firebase Hosting.
6. Firebase menampilkan `firebaseConfig = { apiKey: ..., ... }`. Salin nilainya ke `firebase/firebase-config.js`, ganti semua yang berawalan `ISI_`.

> Nilai di `firebase/firebase-config.js` memang dipakai di browser dan **tidak rahasia**, aman di-commit ke GitHub. Yang menjaga data adalah `firebase/firestore.rules`.

## 2. Upload ke GitHub lewat VS Code (sekali saja)

1. Install **Git** (<https://git-scm.com>) dan **VS Code** (<https://code.visualstudio.com>).
2. Di VS Code: **File → Open Folder…** → pilih folder `juragan-nusantara` ini.
3. Buka panel **Source Control** (ikon cabang di kiri, atau `Ctrl+Shift+G`).
4. Klik **Publish to GitHub** → login GitHub kalau diminta → pilih **Publish to GitHub public repository** → centang semua file → OK.
5. Buka repo-nya di github.com → **Settings → Pages**.
   - **Source:** Deploy from a branch
   - **Branch:** `main`, folder `/ (root)` → **Save**
6. Tunggu 1–2 menit. Link situsmu muncul di halaman itu, bentuknya `https://USERNAME.github.io/juragan-nusantara/`.
7. **Penting:** kembali ke Firebase → **Authentication → Settings → Authorized domains → Add domain** → isi `USERNAME.github.io` (tanpa `https://`). Tanpa ini, login anonim ditolak dan mode online tidak jalan.

Selesai! Buka link-nya, pilih **Main Online → Buat room baru → Salin link undangan**, lalu kirim ke teman lewat WhatsApp. Link undangan langsung mengisi kode room di HP teman.

## 3. Cara update game lewat VS Code

Setiap kali mau mengubah game:

1. Edit file di VS Code (data di `data/`, logika di `js/game/`, tampilan di `css/` dan `js/render/`) lalu **Save** (`Ctrl+S`).
2. Buka **Source Control** → tulis pesan singkat, misalnya `ubah harga tanah` → klik **Commit**.
3. Klik **Sync Changes** (atau **Push**).
4. Tunggu 1–2 menit, lalu refresh situsnya. Kalau perubahan belum muncul, refresh paksa (`Ctrl+Shift+R`) atau buka di tab penyamaran.

### Coba dulu di komputer sebelum di-push (opsional)

1. Di VS Code, buka **Extensions** (`Ctrl+Shift+X`) → install **Live Server**.
2. Klik kanan `index.html` → **Open with Live Server**. Game terbuka di `http://127.0.0.1:5500`.
3. Mode online juga jalan di sini, karena `localhost` sudah diizinkan Firebase secara bawaan. Kalau pakai `127.0.0.1` dan login ditolak, tambahkan `127.0.0.1` di **Authorized domains**.

### Bagian yang sering diubah

Cari dengan `Ctrl+F`:

| Mau ubah | Cari teks | File |
|---|---|---|
| Uang awal | `money:1500` (1 satuan = Rp 200, jadi 1500 = Rp 300.000) | `js/game/turn.js` |
| Nilai rupiah per satuan | `const K=200;` | `js/core/util.js` |
| Daftar kota, harga, deskripsi | `const T=[` | `data/map.js` |
| Kartu Kesempatan / Dana Umum | `const KS=[` / `const DU=[` | `data/cards.js` |
| Gaji & pangkat pekerjaan | `const JOBS={` | `data/jobs.js` |
| Soal tes kerja & CPNS | `const Q={` | `data/questions.js` |
| Produk investasi & pinjaman | `const INV=[` / `const LOAN=[` | `data/finance.js` |
| Durasi sebelum boleh sudahi | `const VOTE_MS=20*60*1000;` (20 menit) | `js/game/vote.js` |

> **Hati-hati:** room yang sedang berjalan menyimpan status lama. Kalau kamu mengubah daftar petak atau aturan besar, buat room baru setelah update.

## Biaya

Paket gratis Firebase (Spark) cukup untuk main bareng teman: 50.000 baca dan 20.000 tulis per hari. Satu permainan 4 orang selama 30 menit biasanya hanya beberapa ribu baca/tulis. GitHub Pages gratis untuk repo publik.

## Membersihkan room lama (opsional)

Room tidak terhapus otomatis. Kalau mau dibersihkan: Firebase Console → **Firestore Database → Data** → koleksi `rooms` → hapus dokumen yang sudah tidak dipakai.
