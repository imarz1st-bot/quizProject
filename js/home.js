// ============================================================
// home.js
// Skrip untuk index.html (halaman Beranda):
//   1. Mengisi jumlah pertanyaan dari data questions.js.
//   2. Menampilkan kartu "Hasil terakhirmu" jika ada di LocalStorage.
// ============================================================

// 1. Jumlah pertanyaan selalu mengikuti data, jadi tidak perlu diubah manual.
document.querySelectorAll(".question-count").forEach(function (element) {
  element.textContent = QUESTIONS.length;
});

// 2. Hasil terakhir
const lastBox = document.getElementById("last-result");

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function showLastResult(last) {
  const result = buildResult(last.scores);

  const names = result.dominant
    .map(function (id) {
      return PERSONALITIES[id].icon + " " + PERSONALITIES[id].name;
    })
    .join("  ·  ");

  document.getElementById("last-result-name").textContent = names;
  document.getElementById("last-result-date").textContent = last.savedAt
    ? " — " + formatDate(last.savedAt)
    : "";

  // Tombol "Lihat lagi" adalah hyperlink ke halaman hasil dengan skor tersimpan.
  document.getElementById("last-result-link").href =
    "result.html?" + scoresToQuery(last.scores);

  lastBox.hidden = false;
}

const lastResult = loadLastResult();
if (lastResult) showLastResult(lastResult);

document.getElementById("clear-last").addEventListener("click", function () {
  clearLastResult();
  lastBox.hidden = true;
});
