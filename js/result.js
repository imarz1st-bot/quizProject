// ============================================================
// result.js
// Skrip untuk result.html (halaman hasil).
// Skor dibaca dari alamat halaman, contoh:
//   result.html?leader=3&thinker=6&creator=4&empath=3
// lalu ditampilkan: kategori utama, persentase, grafik (Bar dan Radar),
// kelebihan, potensi pengembangan diri, dan tombol Retake Quiz.
// ============================================================

const content = document.getElementById("result-content");
const emptyState = document.getElementById("empty-state");

// Baca dan periksa skor dari alamat. Hasilnya null jika alamat tidak valid.
const scores = scoresFromQuery(window.location.search, QUESTIONS.length);

if (scores === null) {
  // Halaman dibuka tanpa hasil (atau alamatnya salah): tampilkan ajakan mulai kuis.
  emptyState.hidden = false;
} else {
  showResult(buildResult(scores));
}

// ---------- Potongan HTML ----------
// Semua teks berasal dari personalities.js (data kita sendiri) dan angka
// yang sudah divalidasi, jadi aman dipasang sebagai HTML.

function listHtml(items) {
  return items
    .map(function (item) {
      return "<li>" + item + "</li>";
    })
    .join("");
}

// Kartu besar untuk satu kategori dominan.
function dominantCardHtml(p) {
  return `
    <section class="dominant-card" style="--accent: ${p.color}; --accent-soft: ${p.softColor};" aria-label="${p.name}">
      <span class="dominant-icon" aria-hidden="true">${p.icon}</span>
      <h2>${p.name}</h2>
      <p class="dominant-tagline">${p.tagline}</p>
      <p>${p.description}</p>
      <ul class="pill-list">${listHtml(p.characteristics)}</ul>
    </section>`;
}

// Bar chart: lebar batang = persentase kategori (skala 0–100%).
function barChartHtml(scores, percentages) {
  const rows = CATEGORY_IDS.map(function (id) {
    const p = PERSONALITIES[id];
    return `
      <li class="bar-row">
        <div class="bar-label"><span aria-hidden="true">${p.icon}</span> ${p.shortName}</div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${percentages[id]}%; background: ${p.color};"></div>
        </div>
        <div class="bar-value"><strong>${percentages[id]}%</strong><small> · ${scores[id]} poin</small></div>
      </li>`;
  }).join("");

  return '<ul class="bar-chart">' + rows + "</ul>";
}

// Radar chart digambar dengan SVG biasa (tanpa library).
function radarChartHtml(scores, percentages) {
  // Area gambar 440 × 300; pusat radar di tengah, dengan ruang di kiri dan
  // kanan agar label ("Thinker · 6") tidak terpotong.
  const centerX = 220;
  const centerY = 150;
  const radius = 100;

  // Skala radar menyesuaikan persentase tertinggi (dibulatkan ke atas
  // kelipatan 10) supaya bentuknya tidak terlalu kecil.
  const highest = Math.max.apply(
    null,
    CATEGORY_IDS.map(function (id) {
      return percentages[id];
    })
  );
  const axisMax = Math.max(10, Math.ceil(highest / 10) * 10);

  // Sumbu pertama (Leader) di atas, lalu searah jarum jam setiap 90°.
  function pointAt(index, fraction) {
    const angle = ((-90 + index * (360 / CATEGORY_IDS.length)) * Math.PI) / 180;
    return {
      x: centerX + Math.cos(angle) * radius * fraction,
      y: centerY + Math.sin(angle) * radius * fraction,
    };
  }

  function toPoints(points) {
    return points
      .map(function (pt) {
        return pt.x.toFixed(1) + "," + pt.y.toFixed(1);
      })
      .join(" ");
  }

  // Garis jaring (¼, ½, ¾, penuh).
  const rings = [0.25, 0.5, 0.75, 1]
    .map(function (fraction) {
      const points = CATEGORY_IDS.map(function (id, i) {
        return pointAt(i, fraction);
      });
      return '<polygon points="' + toPoints(points) + '" class="radar-ring"></polygon>';
    })
    .join("");

  // Garis sumbu dari pusat ke tiap kategori.
  const axes = CATEGORY_IDS.map(function (id, i) {
    const end = pointAt(i, 1);
    return `<line x1="${centerX}" y1="${centerY}" x2="${end.x}" y2="${end.y}" class="radar-axis"></line>`;
  }).join("");

  // Titik data sesuai persentase tiap kategori.
  const dataPoints = CATEGORY_IDS.map(function (id, i) {
    return pointAt(i, percentages[id] / axisMax);
  });

  const area = '<polygon points="' + toPoints(dataPoints) + '" class="radar-area"></polygon>';

  const dots = dataPoints
    .map(function (pt, i) {
      const color = PERSONALITIES[CATEGORY_IDS[i]].color;
      return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5" fill="${color}" stroke="#fff" stroke-width="2"></circle>`;
    })
    .join("");

  // Posisi label dan perataan teks untuk tiap sumbu.
  // Posisi label menyesuaikan arah masing-masing sumbu.
  const labels = CATEGORY_IDS.map(function (id, i) {
    const edge = pointAt(i, 1);

    const angle = ((-90 + i * (360 / CATEGORY_IDS.length)) * Math.PI) / 180;

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    const anchor =
      dx > 0.25 ? "start" :
      dx < -0.25 ? "end" :
      "middle";

    const offsetX =
      dx > 0.25 ? 12 :
      dx < -0.25 ? -12 :
      0;

    const offsetY =
      dy < -0.5 ? -12 :
      dy > 0.5 ? 22 :
      5;

    const p = PERSONALITIES[id];

    return `
      <text
        x="${edge.x + offsetX}"
        y="${edge.y + offsetY}"
        text-anchor="${anchor}"
        class="radar-label">
        ${p.icon} ${p.shortName} · ${scores[id]}
      </text>`;
  }).join("");

  const description = CATEGORY_IDS.map(function (id) {
    return PERSONALITIES[id].shortName + " " + percentages[id] + " persen";
  }).join(", ");

  return `
    <div class="radar-wrap">
      <svg viewBox="0 0 440 300" class="radar" role="img"
           aria-label="Grafik radar skor kepribadian: ${description}">
        ${rings}${axes}${area}${dots}${labels}
      </svg>
      <p class="chart-note">Skala terluar radar = ${axisMax}%.</p>
    </div>`;
}

// Kartu grafik dengan tombol pilihan Bar / Radar.
function chartCardHtml(result) {
  return `
    <div class="chart-card">
      <div class="chart-header">
        <h3>Perbandingan skor</h3>
        <div class="segmented" role="tablist" aria-label="Jenis grafik">
          <button type="button" role="tab" aria-selected="true" class="active" data-view="bar">Bar</button>
          <button type="button" role="tab" aria-selected="false" data-view="radar">Radar</button>
        </div>
      </div>
      <div id="chart-bar">${barChartHtml(result.scores, result.percentages)}</div>
      <div id="chart-radar" hidden>${radarChartHtml(result.scores, result.percentages)}</div>
    </div>`;
}

// Kelebihan dan potensi pengembangan untuk satu kategori dominan.
function detailHtml(p, showTitle) {
  return `
    <section class="detail-block" style="--accent: ${p.color}; --accent-soft: ${p.softColor};">
      ${showTitle ? '<h2 class="detail-title">' + p.icon + " " + p.name + "</h2>" : ""}
      <div class="two-col">
        <div class="detail-card">
          <h3>Kelebihanmu</h3>
          <ul>${listHtml(p.strengths)}</ul>
        </div>
        <div class="detail-card">
          <h3>Potensi pengembangan diri</h3>
          <ul>${listHtml(p.growth)}</ul>
        </div>
      </div>
    </section>`;
}

// ---------- Menampilkan hasil ----------

function showResult(result) {
  const dominant = result.dominant.map(function (id) {
    return PERSONALITIES[id];
  });
  const isTie = result.isTie;

  // Judul menyesuaikan jumlah kategori dominan.
  const title = isTie
    ? "Kamu memiliki " + (dominant.length === 2 ? "dua" : dominant.length) + " kategori dominan"
    : dominant[0].name;

  const tieText = isTie
    ? `<p class="result-lead">Skor tertingginya sama pada ${dominant
        .map(function (p) {
          return p.name;
        })
        .join(" dan ")}, artinya kecenderunganmu merupakan perpaduan dari kategori-kategori ini.</p>`
    : "";

  content.innerHTML = `
    <header class="result-header">
      <span class="eyebrow">${isTie ? "Skor tertinggi seri" : "Kepribadian utamamu"}</span>
      <h1>${title}</h1>
      ${tieText}
    </header>

    <div class="dominant-grid ${isTie ? "is-tie" : ""}">
      ${dominant.map(dominantCardHtml).join("")}
    </div>

    ${chartCardHtml(result)}
    <p class="chart-note center">
      Persentase dihitung dari ${result.total} jawaban dan dibulatkan, sehingga totalnya
      bisa berbeda 1%.
    </p>

    ${dominant
      .map(function (p) {
        return detailHtml(p, isTie);
      })
      .join("")}

    <p class="disclaimer">
      Hasil ini adalah kuis eksplorasi karakter untuk hiburan dan refleksi diri, bukan
      diagnosis atau tes psikologi profesional.
    </p>

    <div class="result-actions">
      <a class="btn btn-primary btn-lg" href="quiz.html">Retake Quiz</a>
      <a class="btn btn-ghost" href="about.html">Bagaimana skor dihitung?</a>
    </div>`;

  document.title = (isTie ? "Hasil seri" : dominant[0].name) + " – Personality Quiz";
  content.hidden = false;

  setupChartTabs();
}

// Tombol Bar / Radar: menampilkan satu grafik dan menyembunyikan yang lain.
function setupChartTabs() {
  const tabs = content.querySelectorAll(".segmented button");
  const panels = {
    bar: document.getElementById("chart-bar"),
    radar: document.getElementById("chart-radar"),
  };

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (other) {
        const isActive = other === tab;
        other.classList.toggle("active", isActive);
        other.setAttribute("aria-selected", String(isActive));
        panels[other.dataset.view].hidden = !isActive;
      });
    });
  });
}
