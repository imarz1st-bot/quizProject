// ============================================================
// quiz.js
// Skrip untuk quiz.html (halaman kuis).
// Data yang dikelola:
//   current   → nomor pertanyaan yang sedang tampil (0, 1, 2, ...)
//   answers   → jawaban pengguna { q1: "creator", q2: "leader", ... }
//   direction → arah animasi ("forward" atau "back")
//
// Aturan:
//   - Satu pertanyaan hanya menyimpan satu jawaban. Memilih jawaban lain
//     menggantikan jawaban lama, bukan menambah poin.
//   - Tombol Next dinonaktifkan sampai pertanyaan dijawab.
//   - Navigasi nomor tidak boleh melompati pertanyaan yang belum dijawab.
//   - Setelah pertanyaan terakhir, skor dikirim ke result.html lewat hyperlink.
// ============================================================

const LETTERS = ["A", "B", "C", "D"];

let current = 0;
let answers = {};
let direction = "forward";

// Elemen-elemen di quiz.html yang akan diubah isinya.
const questionArea = document.getElementById("question-area");
const prevButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");
const hint = document.getElementById("quiz-hint");
const dotsBox = document.getElementById("question-dots");
const progressText = document.getElementById("progress-text");
const progressPercent = document.getElementById("progress-percent");
const progressTrack = document.getElementById("progress-track");
const progressFill = document.getElementById("progress-fill");

// Boleh pindah ke pertanyaan nomor `index` hanya jika
// semua pertanyaan sebelumnya sudah dijawab.
function canGoTo(index) {
  return QUESTIONS.slice(0, index).every(function (q) {
    return answers[q.id] !== undefined;
  });
}

function goTo(index) {
  if (index < 0 || index >= QUESTIONS.length || !canGoTo(index)) return;
  direction = index > current ? "forward" : "back";
  current = index;
  showQuestion();
}

// Menampilkan pertanyaan yang sedang aktif beserta 4 pilihan jawaban (card).
// Warna kategori sengaja TIDAK ditampilkan supaya kategori tidak bisa ditebak.
function showQuestion() {
  const question = QUESTIONS[current];

  const optionsHtml = question.options
    .map(function (option, index) {
      return `
        <button type="button" class="option-card" role="radio" aria-checked="false"
                data-category="${option.category}">
          <span class="option-letter" aria-hidden="true">${LETTERS[index]}</span>
          <span class="option-text">${option.text}</span>
        </button>`;
    })
    .join("");

  // Teks berasal dari questions.js (data kita sendiri), jadi aman dipasang sebagai HTML.
  // Kartu dibuat ulang setiap pindah soal supaya animasi masuknya berjalan.
  questionArea.innerHTML = `
    <section class="question-card slide-${direction}" aria-labelledby="question-title">
      <p class="question-number">Pertanyaan ${current + 1} dari ${QUESTIONS.length}</p>
      <h2 id="question-title" class="question-text">${question.text}</h2>
      <div class="options" role="radiogroup" aria-labelledby="question-title">
        ${optionsHtml}
      </div>
    </section>`;

  questionArea.querySelectorAll(".option-card").forEach(function (button) {
    button.addEventListener("click", function () {
      selectAnswer(button.dataset.category);
    });
  });

  updateScreen();
}

// Menyimpan jawaban untuk pertanyaan yang sedang tampil.
function selectAnswer(category) {
  answers[QUESTIONS[current].id] = category; // menggantikan jawaban lama
  updateScreen();
}

// Memperbarui bagian yang bergantung pada jawaban:
// pilihan terpilih, progress bar, tombol, petunjuk, dan nomor soal.
function updateScreen() {
  const question = QUESTIONS[current];
  const hasAnswer = answers[question.id] !== undefined;
  const answeredCount = countAnswered(answers, QUESTIONS);
  const percent = Math.round((answeredCount / QUESTIONS.length) * 100);
  const isLast = current === QUESTIONS.length - 1;

  // Pilihan yang sedang dipilih diberi tanda.
  questionArea.querySelectorAll(".option-card").forEach(function (button) {
    const isSelected = button.dataset.category === answers[question.id];
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-checked", String(isSelected));
  });

  // Progress bar
  progressText.textContent = answeredCount + " dari " + QUESTIONS.length + " terjawab";
  progressPercent.textContent = percent + "%";
  progressFill.style.width = percent + "%";
  progressTrack.setAttribute("aria-valuenow", String(answeredCount));

  // Tombol
  prevButton.disabled = current === 0;
  nextButton.disabled = !hasAnswer; // tidak bisa lanjut sebelum memilih jawaban
  nextButton.textContent = isLast ? "Lihat Hasil" : "Next →";
  hint.hidden = hasAnswer;

  // Navigasi nomor pertanyaan
  dotsBox.querySelectorAll(".dot").forEach(function (dot, index) {
    const isAnswered = answers[QUESTIONS[index].id] !== undefined;
    const isCurrent = index === current;

    dot.classList.toggle("answered", isAnswered);
    dot.classList.toggle("current", isCurrent);
    dot.disabled = !canGoTo(index);
    dot.setAttribute(
      "aria-label",
      "Pertanyaan " + (index + 1) + (isAnswered ? ", sudah dijawab" : "")
    );
    if (isCurrent) {
      dot.setAttribute("aria-current", "step");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

// Pertanyaan terakhir: hitung skor, simpan, lalu pindah ke halaman hasil.
function finishQuiz() {
  // Pastikan semua pertanyaan terjawab sebelum menghitung hasil.
  if (!isQuizComplete(answers, QUESTIONS)) return;

  const scores = calculateScores(answers, QUESTIONS); // Scoring Algorithm
  saveLastResult(scores); // simpan ke LocalStorage (opsional)

  // Pindah halaman lewat alamat; skor dibawa di belakang tanda "?".
  window.location.href = "result.html?" + scoresToQuery(scores);
}

function handleNext() {
  if (answers[QUESTIONS[current].id] === undefined) return;

  if (current === QUESTIONS.length - 1) {
    finishQuiz();
  } else {
    goTo(current + 1);
  }
}

// ---------- Persiapan awal ----------

progressTrack.setAttribute("aria-valuemax", String(QUESTIONS.length));

// Membuat tombol nomor 1..N.
QUESTIONS.forEach(function (question, index) {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "dot";
  dot.textContent = index + 1;
  dot.addEventListener("click", function () {
    goTo(index);
  });
  dotsBox.appendChild(dot);
});

prevButton.addEventListener("click", function () {
  goTo(current - 1);
});
nextButton.addEventListener("click", handleNext);

showQuestion();
