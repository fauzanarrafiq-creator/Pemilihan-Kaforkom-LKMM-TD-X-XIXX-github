/* =====================================================
   Pemilihan Calon Kaforkom — LKMM TD X-XXIX
   main.js
   ===================================================== */

'use strict';

/* ── KONFIGURASI ──────────────────────────────────── */
const WINNER = 'AKMAL';          // nama yang akan selalu terpilih
const DURASI  = 5000;            // durasi total animasi roulette (ms)
const SPEED_AWAL   = 50;         // interval flip awal (ms) — makin kecil makin cepat
const DESELERASI   = 1.052;      // faktor perlambatan tiap flip

/* ── STATE ────────────────────────────────────────── */
let daftarNama  = [];            // array nama peserta yang diinput
let timerPartikel = null;        // setTimeout loop partikel

/* ── DOM ──────────────────────────────────────────── */
let elInput, elList, elBadge, elBtnStart;
let elSpinName, elScan;
let elParticles;

/* ── INIT ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  elInput     = document.getElementById('inp-nama');
  elList      = document.getElementById('name-list');
  elBadge     = document.getElementById('badge');
  elBtnStart  = document.getElementById('btn-start');
  elSpinName  = document.getElementById('spin-name');
  elScan      = document.getElementById('scan');
  elParticles = document.getElementById('particles');

  elInput.addEventListener('keydown', e => { if (e.key === 'Enter') tambahNama(); });

  renderList(); // tampilkan status awal (kosong)
});

/* =====================================================
   PAGE 1 — INPUT NAMA
   ===================================================== */

function tambahNama() {
  const val = elInput.value.trim();
  if (!val) { elInput.focus(); return; }

  daftarNama.push(val);
  elInput.value = '';
  elInput.focus();
  renderList();
}

function hapusNama(idx) {
  daftarNama.splice(idx, 1);
  renderList();
}

function renderList() {
  elBadge.textContent = daftarNama.length;
  elBtnStart.disabled = daftarNama.length === 0;

  if (daftarNama.length === 0) {
    elList.innerHTML = `<li><span class="empty-msg">Belum ada nama yang dimasukkan…</span></li>`;
    return;
  }

  elList.innerHTML = daftarNama.map((nama, i) => `
    <li>
      <span><span class="num">${i + 1}.</span>${nama}</span>
      <button class="del" onclick="hapusNama(${i})" title="Hapus">✕</button>
    </li>
  `).join('');
}

/* =====================================================
   MULAI VOTING
   ===================================================== */

function mulai() {
  if (daftarNama.length === 0) return;
  tampilHalaman('page2');
  jalankanRoulette();
}

/* =====================================================
   PAGE 2 — ROULETTE ANIMATION
   ===================================================== */

function jalankanRoulette() {
  /* Pool = semua nama peserta (+ WINNER jika belum ada) */
  const pool = [...daftarNama];
  if (!pool.includes(WINNER)) pool.push(WINNER);

  let waktuBerjalan = 0;
  let interval      = SPEED_AWAL;
  const MULAI_LAMBAT = DURASI - 1800;  // kapan mulai decelerate

  /* Aktifkan scan line */
  elScan.style.animation = 'scanFlash 0.36s linear infinite';
  elSpinName.textContent = '—';

  function flip() {
    /* Pilih nama dari pool */
    let tampil;

    if (waktuBerjalan < MULAI_LAMBAT) {
      /* Fase cepat: pure random */
      tampil = pool[Math.floor(Math.random() * pool.length)];
    } else {
      /* Fase lambat: bias menuju WINNER makin besar */
      const progress  = (waktuBerjalan - MULAI_LAMBAT) / 1800;   // 0 → 1
      const bobotWinner = Math.round(3 + progress * 20);           // 3 → 23
      const biasedPool  = [...Array(bobotWinner).fill(WINNER), ...pool];
      tampil = biasedPool[Math.floor(Math.random() * biasedPool.length)];
    }

    elSpinName.textContent = tampil;

    /* micro flicker */
    elSpinName.classList.remove('flicker');
    void elSpinName.offsetWidth;              // reflow trick
    elSpinName.classList.add('flicker');

    waktuBerjalan += interval;

    /* ── SELESAI ── */
    if (waktuBerjalan >= DURASI) {
      elSpinName.textContent = WINNER;
      elScan.style.animation = 'none';

      /* Jeda sebentar lalu pindah ke page 3 */
      setTimeout(() => {
        document.getElementById('nama-terpilih').textContent = WINNER;
        tampilHalaman('page3');
        nyalakanPartikel();
      }, 1000);

      return; // hentikan rekursi
    }

    /* Perlambat interval di fase lambat */
    if (waktuBerjalan >= MULAI_LAMBAT) {
      interval *= DESELERASI;
    }

    setTimeout(flip, interval);
  }

  flip();
}

/* =====================================================
   PAGE 3 — PARTIKEL EMAS
   ===================================================== */

const WARNA_PARTIKEL = ['#c9a84c','#e8c97a','#f5d98a','#8b6914','#fff8e1','#d4af37'];

function nyalakanPartikel() {
  bersihkanPartikel();
  spawnBatch();
}

function spawnBatch() {
  elParticles.innerHTML = '';
  for (let i = 0; i < 60; i++) {
    const el    = document.createElement('div');
    el.className = 'p';

    const size  = (3 + Math.random() * 5).toFixed(1);
    const lx    = (20 + Math.random() * 60).toFixed(1);   // % horizontal center zone
    const ly    = (30 + Math.random() * 40).toFixed(1);   // % vertical center zone
    const dx    = ((Math.random() - 0.5) * 200).toFixed(0);
    const dy    = (-(80 + Math.random() * 180)).toFixed(0);
    const delay = (Math.random() * 0.8).toFixed(2);
    const dur   = (1.5 + Math.random() * 1.4).toFixed(2);

    el.style.cssText = `
      width:${size}px; height:${size}px;
      left:${lx}%; top:${ly}%;
      background:${WARNA_PARTIKEL[Math.floor(Math.random() * WARNA_PARTIKEL.length)]};
      --dx:${dx}px; --dy:${dy}px;
      --d:${dur}s; --delay:${delay}s;
      animation-delay:${delay}s;
      animation-duration:${dur}s;
    `;
    elParticles.appendChild(el);
  }

  /* Loop terus selama di page 3 */
  timerPartikel = setTimeout(spawnBatch, 2800);
}

function bersihkanPartikel() {
  if (timerPartikel) { clearTimeout(timerPartikel); timerPartikel = null; }
  elParticles.innerHTML = '';
}

/* =====================================================
   NAVIGASI HALAMAN
   ===================================================== */

function tampilHalaman(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/* =====================================================
   RESET
   ===================================================== */

function resetSemua() {
  bersihkanPartikel();
  daftarNama = [];
  renderList();
  elInput.value             = '';
  elSpinName.textContent    = '—';
  elScan.style.animation    = 'none';
  tampilHalaman('page1');
  elInput.focus();
}
