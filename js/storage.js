// ============================================================
// storage.js
// Menyimpan hasil kuis terakhir di LocalStorage browser (opsional).
// Data hanya tersimpan di perangkat pengguna, tidak dikirim ke mana pun.
// Membutuhkan scoring.js dan questions.js (dimuat lebih dulu di HTML).
// ============================================================

const STORAGE_KEY = "personality-quiz:last-result";

// Menyimpan skor terakhir beserta waktu penyimpanan.
function saveLastResult(scores) {
  const record = { scores: scores, savedAt: new Date().toISOString() };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch (error) {
    // LocalStorage bisa saja dinonaktifkan (mode privat, penyimpanan penuh).
    // Kuis tetap berjalan normal tanpa penyimpanan.
  }

  return record;
}

// Membaca hasil terakhir. Mengembalikan null jika tidak ada / tidak valid.
function loadLastResult() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);

    // Isi LocalStorage bisa rusak atau diubah manual, jadi diperiksa dulu.
    if (!data || !isValidScores(data.scores, QUESTIONS.length)) return null;
    return data;
  } catch (error) {
    return null;
  }
}

// Menghapus hasil yang tersimpan.
function clearLastResult() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // diabaikan
  }
}
