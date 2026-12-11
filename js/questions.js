// ============================================================
// questions.js
// Daftar 16 pertanyaan kuis. Setiap pertanyaan punya 4 pilihan,
// dan setiap pilihan mewakili tepat satu kategori:
//   leader | thinker | creator | empath
//
// Agar kategori tidak mudah ditebak, urutan pilihan sengaja
// diacak: tiap kategori muncul 4 kali di tiap posisi (A, B, C, D).
// Hal ini juga diperiksa otomatis di tests/run-tests.js.
// ============================================================

const QUESTIONS = [
  {
    id: "q1",
    text: "Ketika menghadapi sebuah masalah yang sulit, apa yang biasanya kamu lakukan?",
    options: [
      { category: "creator", text: "Mencari pendekatan baru yang belum pernah dicoba." },
      { category: "empath", text: "Mempertimbangkan dampak masalah terhadap orang lain." },
      { category: "leader", text: "Mengambil keputusan dan memimpin penyelesaian masalah." },
      { category: "thinker", text: "Menganalisis penyebab dan mencari solusi paling logis." },
    ],
  },
  {
    id: "q2",
    text: "Kamu mendapat satu hari libur penuh tanpa rencana apa pun. Apa yang paling mungkin kamu lakukan?",
    options: [
      { category: "thinker", text: "Mempelajari sesuatu yang sedang membuatku penasaran." },
      { category: "leader", text: "Mengajak teman-teman keluar dan langsung menentukan tujuannya." },
      { category: "creator", text: "Membuat sesuatu, entah menggambar, menulis, memasak resep baru, atau mengotak-atik ide." },
      { category: "empath", text: "Menghubungi keluarga atau teman untuk menanyakan kabar mereka." },
    ],
  },
  {
    id: "q3",
    text: "Dalam kerja kelompok, peran apa yang paling sering kamu ambil secara alami?",
    options: [
      { category: "empath", text: "Menjaga suasana tim tetap nyaman dan memastikan semua orang didengar." },
      { category: "creator", text: "Mengusulkan ide dan konsep yang segar." },
      { category: "thinker", text: "Memeriksa detail dan memastikan hasilnya akurat." },
      { category: "leader", text: "Membagi tugas dan memastikan target tercapai tepat waktu." },
    ],
  },
  {
    id: "q4",
    text: "Seorang teman bercerita bahwa ia baru saja gagal dalam sesuatu yang penting baginya. Bagaimana kamu menanggapinya?",
    options: [
      { category: "leader", text: "Menyemangatinya untuk bangkit dan membantu menyusun langkah berikutnya." },
      { category: "thinker", text: "Membantunya menelaah apa yang terjadi dan apa yang bisa diperbaiki." },
      { category: "empath", text: "Mendengarkan dengan penuh perhatian dan menemaninya melewati perasaannya." },
      { category: "creator", text: "Mengajaknya melakukan hal baru yang menyegarkan pikiran." },
    ],
  },
  {
    id: "q5",
    text: "Kamu harus mengambil keputusan penting dalam waktu singkat. Bagaimana caramu?",
    options: [
      { category: "leader", text: "Percaya pada penilaianku sendiri dan segera memutuskan." },
      { category: "creator", text: "Mencari opsi tak terduga yang belum terpikirkan orang lain." },
      { category: "thinker", text: "Menimbang kelebihan dan kekurangan setiap pilihan secepat mungkin." },
      { category: "empath", text: "Bertanya kepada orang-orang yang akan terdampak oleh keputusan itu." },
    ],
  },
  {
    id: "q6",
    text: "Seperti apa tempat belajar atau bekerja yang paling nyaman bagimu?",
    options: [
      { category: "empath", text: "Hangat dan akrab, sebaiknya ada teman di dekatku." },
      { category: "thinker", text: "Rapi dan tenang, dengan semua kebutuhan tertata." },
      { category: "creator", text: "Penuh inspirasi, dengan poster, benda unik, dan coretan ide di mana-mana." },
      { category: "leader", text: "Luas, dengan papan tulis atau layar besar untuk memaparkan rencana." },
    ],
  },
  {
    id: "q7",
    text: "Saat mempelajari hal yang benar-benar baru, bagaimana caramu?",
    options: [
      { category: "creator", text: "Langsung mencoba dan bereksperimen dengan caraku sendiri." },
      { category: "leader", text: "Menetapkan target yang menantang dan berusaha mencapainya lebih cepat." },
      { category: "empath", text: "Belajar bersama orang lain dan saling menjelaskan." },
      { category: "thinker", text: "Memahami konsep dasarnya sampai tuntas sebelum mencoba." },
    ],
  },
  {
    id: "q8",
    text: "Rencana acara yang sudah disiapkan mendadak berubah di menit terakhir. Apa reaksimu?",
    options: [
      { category: "thinker", text: "Menilai ulang kondisi dan memilih opsi yang paling masuk akal." },
      { category: "empath", text: "Memastikan tidak ada yang kecewa dan semua tetap merasa dilibatkan." },
      { category: "leader", text: "Mengambil alih dan segera menetapkan rencana pengganti." },
      { category: "creator", text: "Melihatnya sebagai kesempatan untuk membuat acara jadi lebih seru." },
    ],
  },
  {
    id: "q9",
    text: "Pujian mana yang paling kamu hargai?",
    options: [
      { category: "thinker", text: "“Analisismu teliti dan hampir selalu tepat.”" },
      { category: "empath", text: "“Kamu selalu ada dan peduli saat aku butuh.”" },
      { category: "creator", text: "“Idemu orisinal, aku tidak pernah terpikir ke arah situ.”" },
      { category: "leader", text: "“Kamu bisa diandalkan untuk memimpin kami melewati situasi sulit.”" },
    ],
  },
  {
    id: "q10",
    text: "Bagaimana kamu menanggapi kritik atas hasil kerjamu?",
    options: [
      { category: "creator", text: "Menjadikannya pemicu untuk mencoba versi yang benar-benar baru." },
      { category: "leader", text: "Menerimanya dengan lapang dada dan segera menetapkan perbaikan." },
      { category: "thinker", text: "Memeriksa isinya dan mengambil bagian yang paling masuk akal." },
      { category: "empath", text: "Memikirkan maksud dan perasaan pemberi kritik, lalu berdiskusi baik-baik." },
    ],
  },
  {
    id: "q11",
    text: "Dalam sebuah obrolan, kamu paling sering menjadi orang yang ...",
    options: [
      { category: "leader", text: "Mengarahkan pembicaraan supaya sampai pada kesimpulan." },
      { category: "thinker", text: "Mengajukan pertanyaan mendalam untuk menggali penyebabnya." },
      { category: "empath", text: "Menyadari ada yang kurang nyaman dan mengalihkan arah obrolan." },
      { category: "creator", text: "Melempar topik atau gagasan unik yang membuat obrolan berkembang." },
    ],
  },
  {
    id: "q12",
    text: "Kamu diminta menyiapkan acara kecil untuk teman-teman. Apa yang kamu lakukan lebih dulu?",
    options: [
      { category: "empath", text: "Memikirkan hal-hal yang membuat tiap teman merasa nyaman dan senang." },
      { category: "creator", text: "Memikirkan tema dan kejutan supaya acaranya berkesan." },
      { category: "leader", text: "Menentukan tanggal dan tempat, lalu membagi tugas ke semua orang." },
      { category: "thinker", text: "Membuat daftar kebutuhan, anggaran, dan jadwal secara rinci." },
    ],
  },
  {
    id: "q13",
    text: "Bagian mana dari sebuah proyek yang paling membuatmu bersemangat?",
    options: [
      { category: "empath", text: "Mengetahui hasilnya benar-benar membantu orang lain." },
      { category: "leader", text: "Melihat tim bergerak bersama menuju target yang besar." },
      { category: "thinker", text: "Memecahkan bagian tersulit yang menuntut logika." },
      { category: "creator", text: "Menciptakan sesuatu yang belum pernah ada sebelumnya." },
    ],
  },
  {
    id: "q14",
    text: "Seorang teman kesulitan memahami materi yang sudah kamu kuasai. Apa yang kamu lakukan?",
    options: [
      { category: "leader", text: "Mengajaknya belajar bareng dengan jadwal yang jelas sampai ia paham." },
      { category: "empath", text: "Menawarkan bantuan dan menyesuaikan cara menjelaskan dengan kondisinya." },
      { category: "creator", text: "Menjelaskan memakai analogi atau gambar yang unik." },
      { category: "thinker", text: "Menjelaskannya langkah demi langkah secara runtut." },
    ],
  },
  {
    id: "q15",
    text: "Kalau diberi waktu dan dana bebas untuk satu proyek impian, kamu akan ...",
    options: [
      { category: "thinker", text: "Meneliti masalah rumit sampai menemukan solusi yang tepat." },
      { category: "creator", text: "Merancang sesuatu yang inovatif dan belum ada di sekitarku." },
      { category: "empath", text: "Membuat program yang memberi manfaat nyata bagi komunitas." },
      { category: "leader", text: "Membentuk tim dan memimpin proyek berskala besar." },
    ],
  },
  {
    id: "q16",
    text: "Saat berada di tempat baru yang belum kamu kenal, kamu biasanya ...",
    options: [
      { category: "creator", text: "Menjelajah dan mencoba hal-hal yang menarik perhatianku." },
      { category: "thinker", text: "Mengamati situasi sekitar dulu sebelum bertindak." },
      { category: "leader", text: "Langsung berinisiatif memperkenalkan diri dan membuka percakapan." },
      { category: "empath", text: "Menyapa orang di sekitar dan mencoba mengenal mereka." },
    ],
  },
];
