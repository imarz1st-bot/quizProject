// ============================================================
// scoring.js
// Inti logika kuis: Scoring Algorithm.
// Hanya berisi fungsi JavaScript biasa (tidak menyentuh tampilan),
// jadi mudah diuji. Membutuhkan CATEGORY_IDS dari personalities.js,
// karena itu personalities.js harus dimuat lebih dulu di HTML.
//
// Bentuk data jawaban (answers):
//   { q1: "creator", q2: "leader", ... }
//   → kunci = id pertanyaan, nilai = kategori dari pilihan yang dipilih.
// Karena satu pertanyaan hanya punya satu kunci, satu pertanyaan
// paling banyak menyumbang 1 poin.
// ============================================================

// Membuat objek skor awal: semua kategori bernilai 0.
function createEmptyScores() {
  const scores = {};
  CATEGORY_IDS.forEach(function (id) {
    scores[id] = 0;
  });
  return scores;
}

// Menghitung skor tiap kategori.
// Aturan: setiap jawaban yang dipilih = 1 poin untuk kategorinya.
function calculateScores(answers, questions) {
  const scores = createEmptyScores();

  questions.forEach(function (question) {
    const chosenCategory = answers[question.id];

    // Abaikan pertanyaan yang belum dijawab atau kategori yang tidak dikenal.
    if (CATEGORY_IDS.includes(chosenCategory)) {
      scores[chosenCategory] += 1;
    }
  });

  return scores;
}

// Jumlah seluruh skor (= banyaknya pertanyaan yang sudah dijawab).
function sumScores(scores) {
  return CATEGORY_IDS.reduce(function (total, id) {
    return total + scores[id];
  }, 0);
}

// Mengubah skor menjadi persentase.
// Rumus: Persentase = (Skor kategori / Total seluruh skor) × 100%
// Hasil dibulatkan ke bilangan bulat, jadi jumlah semua persentase
// kadang 99–101% (misalnya 19 + 38 + 25 + 19 = 101).
function calculatePercentages(scores) {
  const total = sumScores(scores);
  const percentages = {};

  CATEGORY_IDS.forEach(function (id) {
    // Jika belum ada jawaban sama sekali, hindari pembagian dengan nol.
    percentages[id] = total === 0 ? 0 : Math.round((scores[id] / total) * 100);
  });

  return percentages;
}

// Menentukan kategori dominan (skor tertinggi).
// - Satu kategori tertinggi → array berisi 1 id.
// - Skor tertinggi sama      → array berisi semua kategori yang seri.
// - Belum ada jawaban        → array kosong.
function findDominantCategories(scores) {
  const highest = Math.max.apply(
    null,
    CATEGORY_IDS.map(function (id) {
      return scores[id];
    })
  );

  if (highest === 0) return [];

  return CATEGORY_IDS.filter(function (id) {
    return scores[id] === highest;
  });
}

// Banyaknya pertanyaan yang sudah dijawab dengan pilihan yang valid.
function countAnswered(answers, questions) {
  return questions.filter(function (q) {
    return CATEGORY_IDS.includes(answers[q.id]);
  }).length;
}

// True jika semua pertanyaan sudah dijawab.
function isQuizComplete(answers, questions) {
  return countAnswered(answers, questions) === questions.length;
}

// Menyusun hasil akhir dari skor, siap ditampilkan di halaman hasil.
function buildResult(scores) {
  const dominant = findDominantCategories(scores);

  return {
    scores: scores,
    percentages: calculatePercentages(scores),
    total: sumScores(scores),
    dominant: dominant,
    isTie: dominant.length > 1,
  };
}

// Jalan pintas: dari jawaban langsung ke hasil akhir.
function getResult(answers, questions) {
  return buildResult(calculateScores(answers, questions));
}

// ------------------------------------------------------------
// Perpindahan data antar halaman lewat hyperlink.
// Halaman kuis mengirim skor ke halaman hasil lewat alamat (URL):
//   result.html?leader=3&thinker=6&creator=4&empath=3
// Karena alamat bisa diketik atau diubah siapa saja, skor yang
// dibaca harus diperiksa dulu sebelum dipakai.
// ------------------------------------------------------------

// Apakah skor valid? Setiap kategori harus bilangan bulat >= 0
// dan jumlah seluruhnya sama dengan jumlah pertanyaan.
function isValidScores(scores, expectedTotal) {
  if (!scores || typeof scores !== "object") return false;

  for (let i = 0; i < CATEGORY_IDS.length; i++) {
    const value = scores[CATEGORY_IDS[i]];
    if (!Number.isInteger(value) || value < 0) return false;
  }

  return sumScores(scores) === expectedTotal;
}

// Skor → teks alamat, contoh: "leader=3&thinker=6&creator=4&empath=3"
function scoresToQuery(scores) {
  return CATEGORY_IDS.map(function (id) {
    return id + "=" + scores[id];
  }).join("&");
}

// Teks alamat (window.location.search) → skor.
// Mengembalikan null jika ada yang hilang, bukan angka, atau tidak valid.
function scoresFromQuery(search, expectedTotal) {
  const params = new URLSearchParams(search);
  const scores = {};

  for (let i = 0; i < CATEGORY_IDS.length; i++) {
    const id = CATEGORY_IDS[i];
    const raw = params.get(id);

    // Hanya terima 1–3 digit angka (tidak ada huruf, minus, atau spasi).
    if (raw === null || !/^\d{1,3}$/.test(raw)) return null;
    scores[id] = Number(raw);
  }

  return isValidScores(scores, expectedTotal) ? scores : null;
}
