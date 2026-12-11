// ============================================================
// run-tests.js  (OPSIONAL, hanya untuk pengujian)
// Pengujian otomatis untuk data kuis, algoritma scoring, pembacaan skor
// dari alamat, LocalStorage, dan tautan antarhalaman.
//
// Cara menjalankan (perlu Node.js terpasang):
//     node tests/run-tests.js
//
// File di folder js/ adalah skrip browser biasa. Di sini file-file itu
// dimuat dengan urutan yang sama seperti di HTML, lalu fungsinya diuji.
// Website sendiri TIDAK membutuhkan file ini.
// ============================================================

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const assert = require("node:assert/strict");

const root = path.join(__dirname, "..");

// ---------- Memuat skrip browser ke dalam Node ----------
for (const file of ["personalities.js", "questions.js", "scoring.js", "storage.js"]) {
  const source = fs.readFileSync(path.join(root, "js", file), "utf8");
  vm.runInThisContext(source, { filename: file });
}

// Mengambil nama-nama global yang dibuat oleh skrip di atas.
const app = vm.runInThisContext(`({
  QUESTIONS, CATEGORY_IDS, PERSONALITIES,
  calculateScores, calculatePercentages, findDominantCategories,
  countAnswered, isQuizComplete, buildResult, getResult,
  isValidScores, scoresToQuery, scoresFromQuery,
  saveLastResult, loadLastResult, clearLastResult, STORAGE_KEY
})`);

const {
  QUESTIONS, CATEGORY_IDS, PERSONALITIES,
  calculateScores, calculatePercentages, findDominantCategories,
  countAnswered, isQuizComplete, buildResult, getResult,
  isValidScores, scoresToQuery, scoresFromQuery,
  saveLastResult, loadLastResult, clearLastResult, STORAGE_KEY,
} = app;

// ---------- Alat bantu ----------

// Membuat jawaban dari daftar kategori, urut sesuai pertanyaan.
function makeAnswers(categories) {
  const answers = {};
  categories.forEach((category, index) => {
    answers[QUESTIONS[index].id] = category;
  });
  return answers;
}

// Jawaban untuk SEMUA pertanyaan dengan komposisi skor tertentu.
function answersFromCounts(counts) {
  const categories = [];
  CATEGORY_IDS.forEach((id) => {
    for (let i = 0; i < counts[id]; i++) categories.push(id);
  });
  return makeAnswers(categories);
}

const N = QUESTIONS.length;

// ---------- 1. Integritas data ----------

test("data: ada minimal 16 pertanyaan", () => {
  assert.ok(N >= 16);
});

test("data: id pertanyaan unik", () => {
  const ids = QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("data: setiap pertanyaan punya 4 pilihan, masing-masing satu kategori berbeda", () => {
  QUESTIONS.forEach((q) => {
    assert.equal(q.options.length, 4, `${q.id} harus punya 4 pilihan`);
    const categories = q.options.map((o) => o.category).sort();
    assert.deepEqual(categories, [...CATEGORY_IDS].sort(), `${q.id} harus mencakup 4 kategori`);
    q.options.forEach((o) => assert.ok(o.text.trim().length > 0));
  });
});

test("data: urutan kategori tidak mudah ditebak (tiap posisi seimbang)", () => {
  const counts = {};
  CATEGORY_IDS.forEach((id) => (counts[id] = [0, 0, 0, 0]));
  QUESTIONS.forEach((q) => q.options.forEach((o, i) => counts[o.category][i]++));

  CATEGORY_IDS.forEach((id) => {
    counts[id].forEach((n) => {
      assert.ok(Math.abs(n - N / 4) <= 1, `${id} terlalu sering/jarang di satu posisi: ${counts[id]}`);
    });
  });
});

test("data: semua kategori punya data kepribadian lengkap", () => {
  CATEGORY_IDS.forEach((id) => {
    const p = PERSONALITIES[id];
    assert.ok(p.name && p.description && p.color && p.icon && p.softColor);
    assert.ok(p.strengths.length > 0 && p.growth.length > 0 && p.characteristics.length > 0);
  });
});

// ---------- 2. Perhitungan skor ----------

test("skor: contoh pada soal (3, 6, 4, 3)", () => {
  const scores = calculateScores(answersFromCounts({ leader: 3, thinker: 6, creator: 4, empath: 3 }), QUESTIONS);
  assert.deepEqual(scores, { leader: 3, thinker: 6, creator: 4, empath: 3 });
});

test("skor: setiap jawaban hanya menyumbang 1 poin", () => {
  const scores = calculateScores(answersFromCounts({ leader: 4, thinker: 4, creator: 4, empath: 4 }), QUESTIONS);
  assert.equal(CATEGORY_IDS.reduce((sum, id) => sum + scores[id], 0), N);
});

test("skor: pertanyaan belum dijawab dan kategori tidak dikenal diabaikan", () => {
  const scores = calculateScores({ q1: "leader", q2: "bukan-kategori", q3: undefined }, QUESTIONS);
  assert.deepEqual(scores, { leader: 1, thinker: 0, creator: 0, empath: 0 });
});

test("skor: kunci bawaan JavaScript (toString, constructor) tidak dihitung", () => {
  const scores = calculateScores({ q1: "toString", q2: "constructor" }, QUESTIONS);
  assert.deepEqual(scores, { leader: 0, thinker: 0, creator: 0, empath: 0 });
});

test("skor: tanpa jawaban semua skor 0", () => {
  assert.deepEqual(calculateScores({}, QUESTIONS), { leader: 0, thinker: 0, creator: 0, empath: 0 });
});

// ---------- 3. Persentase ----------

test("persentase: contoh soal 3, 6, 4, 3 dari 16", () => {
  // 3/16 = 18,75 → 19 ; 6/16 = 37,5 → 38 ; 4/16 = 25
  assert.deepEqual(calculatePercentages({ leader: 3, thinker: 6, creator: 4, empath: 3 }),
    { leader: 19, thinker: 38, creator: 25, empath: 19 });
});

test("persentase: contoh dokumen proyek 3, 5, 2, 4 dari 14", () => {
  assert.deepEqual(calculatePercentages({ leader: 3, thinker: 5, creator: 2, empath: 4 }),
    { leader: 21, thinker: 36, creator: 14, empath: 29 });
});

test("persentase: semua jawaban satu kategori = 100%", () => {
  assert.deepEqual(calculatePercentages({ leader: 16, thinker: 0, creator: 0, empath: 0 }),
    { leader: 100, thinker: 0, creator: 0, empath: 0 });
});

test("persentase: total 0 tidak menghasilkan NaN", () => {
  assert.deepEqual(calculatePercentages({ leader: 0, thinker: 0, creator: 0, empath: 0 }),
    { leader: 0, thinker: 0, creator: 0, empath: 0 });
});

test("persentase: seimbang 4-4-4-4 = 25% masing-masing", () => {
  assert.deepEqual(calculatePercentages({ leader: 4, thinker: 4, creator: 4, empath: 4 }),
    { leader: 25, thinker: 25, creator: 25, empath: 25 });
});

// ---------- 4. Kategori dominan ----------

test("dominan: satu kategori tertinggi", () => {
  assert.deepEqual(findDominantCategories({ leader: 3, thinker: 6, creator: 4, empath: 3 }), ["thinker"]);
});

test("dominan: dua kategori seri tertinggi", () => {
  assert.deepEqual(findDominantCategories({ leader: 6, thinker: 6, creator: 2, empath: 2 }), ["leader", "thinker"]);
});

test("dominan: seri pada kategori yang tidak berurutan", () => {
  assert.deepEqual(findDominantCategories({ leader: 2, thinker: 5, creator: 4, empath: 5 }), ["thinker", "empath"]);
});

test("dominan: seri tiga dan empat kategori menampilkan semuanya", () => {
  assert.deepEqual(findDominantCategories({ leader: 5, thinker: 5, creator: 5, empath: 1 }), ["leader", "thinker", "creator"]);
  assert.deepEqual(findDominantCategories({ leader: 4, thinker: 4, creator: 4, empath: 4 }), CATEGORY_IDS);
});

test("dominan: skor terendah yang seri tidak memengaruhi hasil", () => {
  assert.deepEqual(findDominantCategories({ leader: 1, thinker: 1, creator: 9, empath: 5 }), ["creator"]);
});

test("dominan: tanpa jawaban menghasilkan daftar kosong", () => {
  assert.deepEqual(findDominantCategories({ leader: 0, thinker: 0, creator: 0, empath: 0 }), []);
});

// ---------- 5. Hasil akhir & kelengkapan kuis ----------

test("getResult: alur lengkap dengan satu kategori dominan", () => {
  const result = getResult(answersFromCounts({ leader: 3, thinker: 6, creator: 4, empath: 3 }), QUESTIONS);
  assert.equal(result.total, 16);
  assert.deepEqual(result.dominant, ["thinker"]);
  assert.equal(result.isTie, false);
  assert.equal(result.percentages.thinker, 38);
});

test("getResult: alur lengkap dengan dua kategori dominan", () => {
  const result = getResult(answersFromCounts({ leader: 6, thinker: 2, creator: 2, empath: 6 }), QUESTIONS);
  assert.deepEqual(result.dominant, ["leader", "empath"]);
  assert.equal(result.isTie, true);
});

test("getResult: selalu memilih satu kategori memberi kategori itu 100%", () => {
  CATEGORY_IDS.forEach((target) => {
    const answers = {};
    QUESTIONS.forEach((q) => {
      answers[q.id] = q.options.find((o) => o.category === target).category;
    });
    const result = getResult(answers, QUESTIONS);
    assert.deepEqual(result.dominant, [target]);
    assert.equal(result.percentages[target], 100);
  });
});

test("kelengkapan: kuis dianggap selesai hanya jika semua pertanyaan dijawab", () => {
  const full = answersFromCounts({ leader: 4, thinker: 4, creator: 4, empath: 4 });
  assert.equal(isQuizComplete(full, QUESTIONS), true);
  assert.equal(isQuizComplete({}, QUESTIONS), false);

  const missingOne = { ...full };
  delete missingOne.q7;
  assert.equal(isQuizComplete(missingOne, QUESTIONS), false);
  assert.equal(countAnswered(missingOne, QUESTIONS), N - 1);
});

test("pengulangan kuis: jawaban baru tidak terpengaruh jawaban lama", () => {
  const first = getResult(answersFromCounts({ leader: 16, thinker: 0, creator: 0, empath: 0 }), QUESTIONS);
  const second = getResult(answersFromCounts({ leader: 0, thinker: 0, creator: 16, empath: 0 }), QUESTIONS);
  assert.deepEqual(first.dominant, ["leader"]);
  assert.deepEqual(second.dominant, ["creator"]);
  assert.equal(second.scores.leader, 0);
});

test("mengubah jawaban: jawaban baru menggantikan yang lama (bukan menambah)", () => {
  const answers = { q1: "leader" };
  answers.q1 = "empath"; // seperti selectAnswer di quiz.js
  assert.deepEqual(calculateScores(answers, QUESTIONS), { leader: 0, thinker: 0, creator: 0, empath: 1 });
});

// ---------- 6. Skor lewat alamat (hyperlink ke result.html) ----------

test("alamat: skor → teks → skor kembali sama", () => {
  const scores = { leader: 3, thinker: 6, creator: 4, empath: 3 };
  const query = scoresToQuery(scores);
  assert.equal(query, "leader=3&thinker=6&creator=4&empath=3");
  assert.deepEqual(scoresFromQuery("?" + query, N), scores);
});

test("alamat: boleh tanpa tanda tanya dan urutan parameter bebas", () => {
  assert.deepEqual(scoresFromQuery("empath=3&creator=4&thinker=6&leader=3", N),
    { leader: 3, thinker: 6, creator: 4, empath: 3 });
});

test("alamat: kosong atau parameter hilang → null", () => {
  assert.equal(scoresFromQuery("", N), null);
  assert.equal(scoresFromQuery("?leader=4&thinker=4&creator=8", N), null);
});

test("alamat: bukan angka bulat tidak diterima", () => {
  assert.equal(scoresFromQuery("?leader=abc&thinker=4&creator=4&empath=4", N), null);
  assert.equal(scoresFromQuery("?leader=-1&thinker=5&creator=6&empath=6", N), null);
  assert.equal(scoresFromQuery("?leader=1.5&thinker=4.5&creator=5&empath=5", N), null);
  assert.equal(scoresFromQuery("?leader=%3Cb%3E&thinker=4&creator=4&empath=4", N), null);
  assert.equal(scoresFromQuery("?leader=&thinker=4&creator=4&empath=8", N), null);
});

test("alamat: jumlah skor harus sama dengan jumlah pertanyaan", () => {
  assert.equal(scoresFromQuery("?leader=0&thinker=0&creator=0&empath=0", N), null);
  assert.equal(scoresFromQuery("?leader=4&thinker=4&creator=4&empath=3", N), null);
  assert.equal(scoresFromQuery("?leader=99&thinker=99&creator=99&empath=99", N), null);
  assert.equal(scoresFromQuery("?leader=4&thinker=4&creator=4&empath=5", N), null);
});

test("alamat: parameter tambahan diabaikan, hasil tetap valid", () => {
  assert.deepEqual(scoresFromQuery("?leader=16&thinker=0&creator=0&empath=0&x=1", N),
    { leader: 16, thinker: 0, creator: 0, empath: 0 });
});

test("isValidScores: menolak data yang bentuknya salah", () => {
  assert.equal(isValidScores(null, N), false);
  assert.equal(isValidScores("teks", N), false);
  assert.equal(isValidScores({ leader: "4", thinker: 4, creator: 4, empath: 4 }, N), false);
  assert.equal(isValidScores({ leader: 4, thinker: 4, creator: 4, empath: 4 }, N), true);
});

test("buildResult: seri dua kategori dari skor langsung", () => {
  const result = buildResult({ leader: 8, thinker: 0, creator: 0, empath: 8 });
  assert.deepEqual(result.dominant, ["leader", "empath"]);
  assert.equal(result.isTie, true);
  assert.equal(result.percentages.leader, 50);
});

// ---------- 7. LocalStorage ----------

// Node.js tidak punya localStorage, jadi dibuat tiruan sederhana.
function installFakeLocalStorage() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
  return store;
}

test("storage: simpan lalu baca kembali hasil terakhir", () => {
  installFakeLocalStorage();
  const scores = { leader: 3, thinker: 6, creator: 4, empath: 3 };
  saveLastResult(scores);
  const loaded = loadLastResult();
  assert.deepEqual(loaded.scores, scores);
  assert.ok(loaded.savedAt);
});

test("storage: data rusak, salah bentuk, atau jumlah tidak cocok → null", () => {
  const store = installFakeLocalStorage();

  store.set(STORAGE_KEY, "{bukan json");
  assert.equal(loadLastResult(), null);

  store.set(STORAGE_KEY, JSON.stringify({ scores: { leader: "x" } }));
  assert.equal(loadLastResult(), null);

  store.set(STORAGE_KEY, JSON.stringify({ scores: { leader: 1, thinker: 1, creator: 1, empath: 1 } }));
  assert.equal(loadLastResult(), null); // jumlah 4, bukan 16
});

test("storage: clearLastResult menghapus data", () => {
  installFakeLocalStorage();
  saveLastResult({ leader: 16, thinker: 0, creator: 0, empath: 0 });
  clearLastResult();
  assert.equal(loadLastResult(), null);
});

test("storage: LocalStorage yang error tidak membuat program crash", () => {
  globalThis.localStorage = {
    getItem: () => { throw new Error("diblokir"); },
    setItem: () => { throw new Error("penuh"); },
    removeItem: () => { throw new Error("diblokir"); },
  };
  assert.doesNotThrow(() => saveLastResult({ leader: 16, thinker: 0, creator: 0, empath: 0 }));
  assert.equal(loadLastResult(), null);
  assert.doesNotThrow(() => clearLastResult());
});

// ---------- 8. Struktur file dan tautan antarhalaman ----------

const PAGES = ["index.html", "quiz.html", "result.html", "about.html"];

// Mengambil semua nilai href="..." dan src="..." dari sebuah file HTML.
function findLinks(html) {
  return [...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
}

test("tautan: semua file yang dirujuk HTML benar-benar ada", () => {
  PAGES.forEach((page) => {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    findLinks(html).forEach((link) => {
      // Lewati alamat luar, data:, dan tautan di halaman yang sama (#).
      if (link === "" || link.startsWith("#") || link.startsWith("data:") || /^[a-z]+:/i.test(link)) return;
      const target = link.split(/[?#]/)[0];
      assert.ok(fs.existsSync(path.join(root, target)), `${page} merujuk ke "${link}" yang tidak ada`);
    });
  });
});

test("tautan: menu navigasi di keempat halaman mengarah ke Beranda, Kuis, dan Tentang", () => {
  PAGES.forEach((page) => {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    const nav = html.match(/<nav class="nav-links"[\s\S]*?<\/nav>/)[0];
    assert.match(nav, /href="index\.html"/, `${page}: menu Beranda`);
    assert.match(nav, /href="(quiz\.html|#)"/, `${page}: menu Kuis`);
    assert.match(nav, /href="about\.html"/, `${page}: menu Tentang`);
  });
});

test("tautan: urutan skrip di HTML benar (data → logika → skrip halaman)", () => {
  const expected = {
    "index.html": ["personalities", "questions", "scoring", "storage", "home"],
    "quiz.html": ["personalities", "questions", "scoring", "storage", "quiz"],
    "result.html": ["personalities", "questions", "scoring", "result"],
  };
  Object.entries(expected).forEach(([page, order]) => {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    const scripts = [...html.matchAll(/<script src="js\/(\w+)\.js">/g)].map((m) => m[1]);
    assert.deepEqual(scripts, order, `urutan skrip di ${page}`);
  });
});

test("struktur: tidak memakai import/export (agar bisa dibuka langsung dari file)", () => {
  fs.readdirSync(path.join(root, "js")).forEach((file) => {
    const source = fs.readFileSync(path.join(root, "js", file), "utf8");
    assert.doesNotMatch(source, /^\s*(import|export)\s/m, `${file} memakai import/export`);
  });
  PAGES.forEach((page) => {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    assert.doesNotMatch(html, /type="module"/, `${page} memakai type="module"`);
  });
});
