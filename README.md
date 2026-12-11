# Personality Quiz – Discover Your Character (versi HTML, CSS, JavaScript)

Website kuis kepribadian dengan **file HTML, CSS, dan JavaScript biasa**, tanpa React, tanpa Node.js, tanpa instalasi apa pun. Kuis berisi 16 pertanyaan dan menghasilkan satu dari empat kategori (The Leader, The Thinker, The Creator, The Empath) memakai **Scoring Algorithm**. Halaman-halamannya saling terhubung lewat hyperlink.

> Hasil kuis adalah eksplorasi karakter untuk hiburan dan refleksi diri, **bukan diagnosis psikologis**.

## Cara menjalankan

1. Ekstrak file zip.
2. Klik dua kali **`index.html`**. Website terbuka di browser (Chrome, Edge, Firefox, dll.).

Tidak perlu internet, server, maupun `npm`. Untuk mengubah isi, buka file dengan editor teks seperti VS Code, simpan, lalu muat ulang halaman di browser (F5).

## Halaman dan hyperlink

```
index.html  (Beranda) ──[Start Quiz]──▶ quiz.html (Kuis) ──[Lihat Hasil]──▶ result.html (Hasil)
     │                                                                        │   │
     └──[Tentang]──▶ about.html (Tentang) ◀──[Bagaimana skor dihitung?]───────┘   │
                                  ▲                                               │
                        quiz.html ◀──────────────[Retake Quiz]────────────────────┘
```

Menu di bagian atas (Beranda, Kuis, Tentang) ada di semua halaman. Di `index.html`, kartu "Hasil terakhirmu" punya hyperlink **Lihat lagi** ke hasil sebelumnya.

Cara skor berpindah dari halaman kuis ke halaman hasil: lewat alamat (URL), contoh `result.html?leader=3&thinker=6&creator=4&empath=3`. Karena alamat bisa diketik atau diubah siapa saja, `result.js` memeriksanya dulu. Jika bukan angka bulat, kategorinya kurang, atau jumlahnya tidak sama dengan jumlah pertanyaan, halaman menampilkan "Belum ada hasil" dan tautan **Mulai Kuis**.

## Struktur file dan fungsi tiap file

```
personality-quiz-html/
├── index.html          Beranda: pengenalan, tombol Start Quiz, 4 kategori, hasil terakhir
├── quiz.html           Kuis: progress bar, pertanyaan, Next/Previous, nomor soal
├── result.html         Hasil: kategori utama, persentase, grafik, kelebihan, Retake
├── about.html          Tentang: tujuan, metode perhitungan, bukan diagnosis psikologis
├── css/
│   └── style.css       Seluruh gaya (modern, minimalis, responsif, animasi)
├── js/
│   ├── personalities.js  DATA: 4 kategori (nama, ikon, warna, deskripsi, kelebihan, saran)
│   ├── questions.js      DATA: 16 pertanyaan x 4 pilihan, tiap pilihan mewakili 1 kategori
│   ├── scoring.js        LOGIKA: Scoring Algorithm + membaca/membuat skor di alamat
│   ├── storage.js        LocalStorage: simpan/baca/hapus hasil terakhir (opsional)
│   ├── home.js           Skrip untuk index.html (kartu hasil terakhir)
│   ├── quiz.js           Skrip untuk quiz.html (alur kuis)
│   └── result.js         Skrip untuk result.html (menampilkan hasil dan grafik)
└── tests/
    └── run-tests.js      Pengujian otomatis (opsional, perlu Node.js)
```

Urutan `<script>` di setiap HTML penting: data (`personalities.js`, `questions.js`) dimuat lebih dulu, lalu logika (`scoring.js`, `storage.js`), terakhir skrip halaman. File JS memakai skrip biasa, bukan `import`/`export`, supaya bisa dibuka langsung dari file tanpa server.

## Scoring Algorithm

Jawaban disimpan sebagai `{ q1: "creator", q2: "leader", ... }`, jadi satu pertanyaan hanya bisa menyumbang satu poin. Memilih jawaban lain pada pertanyaan yang sama menggantikan yang lama.

1. `calculateScores` menambah 1 poin ke kategori dari setiap jawaban.
2. `calculatePercentages` menghitung `(skor kategori / total skor) x 100%`, dibulatkan ke bilangan bulat.
3. `findDominantCategories` mengambil kategori dengan skor tertinggi.
4. Jika skor tertinggi sama, semua kategori yang seri ditampilkan.

Contoh dari soal: Leader 3, Thinker 6, Creator 4, Empath 3 (total 16) memberi 19%, 38%, 25%, 19% dan hasil utama **The Thinker**.

Hal yang perlu diketahui:
- Karena pembulatan, jumlah persentase bisa 99% sampai 101% (contoh di atas jumlahnya 101%). Ini dijelaskan di halaman hasil dan Tentang.
- Seri dua kategori menampilkan dua kategori. Seri tiga atau empat kategori menampilkan semuanya.
- Urutan pilihan jawaban sengaja diacak: tiap kategori muncul tepat 4 kali di setiap posisi A, B, C, D, sehingga kategori tidak bisa ditebak dari posisi.

## Mengubah isi

- **Pertanyaan**: edit `js/questions.js`. Tiap pertanyaan harus punya 4 pilihan dengan 4 kategori berbeda. Jumlah pertanyaan di halaman otomatis mengikuti. Satu catatan: contoh "16" di tabel halaman `about.html` ditulis manual.
- **Deskripsi kategori, ikon, warna**: edit `js/personalities.js`. Kartu kategori di `index.html` ditulis langsung di HTML, jadi ubah juga di sana jika nama atau warnanya berganti.
- **Tampilan**: edit `css/style.css`. Warna utama ada di bagian `:root` paling atas.

## Hasil pengujian sistem

Dua jenis pengujian dilakukan:
- **Pengujian logika** (`node tests/run-tests.js`): 43 tes lulus, mencakup data, skor, persentase, kategori dominan, alamat hasil, LocalStorage, dan keutuhan tautan antarhalaman.
- **Pengujian tampilan**: website dibuka langsung dari file di browser Chromium, lalu seluruh alur diklik secara otomatis (32 skenario lulus, tanpa error di konsol).

| No | Skenario | Hasil yang diharapkan | Status |
|----|----------|-----------------------|--------|
| 1 | Klik hyperlink Start Quiz | Membuka quiz.html di soal 1, progress 0 | Lulus |
| 2 | Memilih satu jawaban | Kartu tersorot, progress bertambah 1, tombol Next aktif | Lulus |
| 3 | Mengganti jawaban pada soal yang sama | Hanya satu pilihan terpilih, progress tetap | Lulus |
| 4 | Next sebelum memilih jawaban | Tombol Next nonaktif | Lulus |
| 5 | Previous dan Next | Pindah soal, jawaban sebelumnya tetap tersimpan | Lulus |
| 6 | Klik nomor soal di navigasi | Tidak bisa melompati soal yang belum dijawab | Lulus |
| 7 | Skor 3, 6, 4, 3 | Hasil utama The Thinker, persentase 19/38/25/19 | Lulus |
| 8 | Persentase tanpa jawaban (total 0) | Semua 0%, tanpa NaN | Lulus |
| 9 | Semua jawaban satu kategori | Kategori itu 100%, lainnya 0% | Lulus |
| 10 | Skor tertinggi seri 2 kategori (8 dan 8) | Dua kartu kategori dominan, masing-masing 50% | Lulus |
| 11 | Skor tertinggi seri 4 kategori (4-4-4-4) | Empat kartu tampil, masing-masing 25% | Lulus |
| 12 | Retake Quiz (hyperlink) | Kuis mulai dari soal 1, tanpa jawaban lama, progress 0 | Lulus |
| 13 | Kuis ulang setelah hasil sebelumnya | Hasil lama tidak terbawa | Lulus |
| 14 | Alamat hasil tidak valid (kosong, bukan angka, negatif, jumlah salah, berisi HTML) | Tampil "Belum ada hasil" dan tautan Mulai Kuis | Lulus |
| 15 | Muat ulang halaman hasil | Hasil yang sama tampil kembali | Lulus |
| 16 | Hasil terakhir di Beranda | Kartu tampil, Lihat lagi membuka hasil, Hapus menghapus data | Lulus |
| 17 | Data LocalStorage rusak atau diblokir | Diabaikan, tanpa error | Lulus |
| 18 | Grafik Bar dan Radar | Keduanya bisa ditampilkan, nilai sesuai, label tidak terpotong | Lulus |
| 19 | Menu Beranda, Kuis, Tentang, dan logo | Semua hyperlink mengarah ke halaman yang benar | Lulus |
| 20 | Tampilan smartphone (lebar 390 px) | Tidak ada scroll horizontal di semua halaman | Lulus |

## Catatan teknis

- Grafik dibuat dengan SVG dan CSS biasa, tanpa library.
- Hasil terakhir disimpan di LocalStorage browser (opsional). Data hanya ada di perangkat pengguna.
- Jika browser menonaktifkan JavaScript, halaman kuis dan hasil menampilkan pemberitahuan.
