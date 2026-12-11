// ============================================================
// personalities.js
// Data empat kategori kepribadian (nama, warna, deskripsi, dll).
// Semua teks yang tampil di halaman hasil diambil dari file ini,
// jadi mengubah isi cukup dilakukan di sini.
// ============================================================

// Urutan kategori. Urutan ini dipakai di seluruh program
// (perhitungan skor, grafik, dan daftar kategori).
const CATEGORY_IDS = ["leader", "thinker", "creator", "empath"];

const PERSONALITIES = {
  leader: {
    id: "leader",
    name: "The Leader",
    shortName: "Leader",
    icon: "👑",
    color: "#d9480f", // warna utama kategori
    softColor: "#fff0e6", // versi lembut untuk latar kartu
    tagline: "Berani memimpin, siap bergerak.",
    description:
      "Kamu cenderung tegas dan percaya diri. Saat situasi belum jelas, kamu biasanya menjadi orang yang berani mengambil keputusan dan mengajak orang lain bergerak. Tantangan justru membuatmu bersemangat.",
    characteristics: [
      "Tegas dan percaya diri",
      "Memiliki jiwa kepemimpinan",
      "Berani mengambil keputusan",
      "Menyukai tantangan",
    ],
    strengths: [
      "Cepat mengambil keputusan di situasi yang mendesak.",
      "Mampu menggerakkan dan mengarahkan tim.",
      "Tidak mudah menyerah ketika menghadapi tantangan.",
    ],
    growth: [
      "Biasakan mendengarkan masukan sebelum memutuskan.",
      "Beri ruang bagi orang lain untuk berinisiatif dan memimpin.",
      "Sisihkan waktu untuk menimbang detail dan risiko.",
    ],
  },

  thinker: {
    id: "thinker",
    name: "The Thinker",
    shortName: "Thinker",
    icon: "🧠",
    color: "#1971c2",
    softColor: "#e7f1fb",
    tagline: "Menimbang, menganalisis, lalu menjawab.",
    description:
      "Kamu cenderung analitis dan logis. Kamu suka memahami bagaimana sesuatu bekerja, mempertimbangkan berbagai kemungkinan, dan memperhatikan detail sebelum melangkah.",
    characteristics: [
      "Analitis dan logis",
      "Suka memecahkan masalah",
      "Mempertimbangkan berbagai kemungkinan",
      "Berorientasi pada detail",
    ],
    strengths: [
      "Teliti dan jarang melewatkan detail penting.",
      "Mampu memecah masalah rumit menjadi langkah-langkah jelas.",
      "Keputusan didasarkan pada pertimbangan yang matang.",
    ],
    growth: [
      "Latih keberanian mengambil keputusan walau informasi belum lengkap.",
      "Batasi waktu analisis agar tidak terjebak terlalu lama berpikir.",
      "Bagikan hasil pemikiranmu lebih awal untuk mendapat masukan.",
    ],
  },

  creator: {
    id: "creator",
    name: "The Creator",
    shortName: "Creator",
    icon: "🎨",
    color: "#9c36b5",
    softColor: "#f6ebfa",
    tagline: "Selalu ada ide baru untuk dicoba.",
    description:
      "Kamu cenderung imajinatif dan kreatif. Kamu menyukai hal-hal baru, banyak ide, dan senang mencari cara yang belum pernah dicoba orang lain.",
    characteristics: [
      "Imajinatif dan kreatif",
      "Menyukai inovasi",
      "Memiliki banyak ide",
      "Menyukai hal-hal baru",
    ],
    strengths: [
      "Mudah menemukan sudut pandang dan solusi yang tidak biasa.",
      "Cepat beradaptasi ketika keadaan berubah.",
      "Mampu menularkan semangat bereksperimen kepada orang lain.",
    ],
    growth: [
      "Pilih beberapa ide terbaik lalu selesaikan sampai tuntas.",
      "Buat rencana sederhana supaya ide bisa terwujud.",
      "Uji ide dengan data atau masukan agar lebih matang.",
    ],
  },

  empath: {
    id: "empath",
    name: "The Empath",
    shortName: "Empath",
    icon: "💚",
    color: "#2b8a3e",
    softColor: "#e9f6ec",
    tagline: "Peka, peduli, dan hadir untuk orang lain.",
    description:
      "Kamu cenderung peduli dan peka terhadap perasaan orang lain. Kamu senang membantu, pandai mendengarkan, dan sering menjadi orang yang menjaga suasana tetap hangat.",
    characteristics: [
      "Peduli terhadap orang lain",
      "Memiliki empati tinggi",
      "Suka membantu orang lain",
      "Memperhatikan perasaan orang lain",
    ],
    strengths: [
      "Pendengar yang baik dan mudah dipercaya.",
      "Mampu membangun suasana kerja sama yang nyaman.",
      "Peka terhadap kebutuhan orang di sekitar.",
    ],
    growth: [
      "Latih menyampaikan pendapat dengan tegas, meski tidak semua orang setuju.",
      "Sediakan waktu untuk merawat diri sendiri, bukan hanya orang lain.",
      "Belajar berkata “tidak” saat kapasitasmu sudah penuh.",
    ],
  },
};
