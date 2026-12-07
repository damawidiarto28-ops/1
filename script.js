"use strict";
const KUNCI = "buku-kas-data-v2";
const $ = (id) => document.getElementById(id);
const rupiah = (n) => (n < 0 ? "-Rp" : "Rp") + Math.abs(Math.round(n)).toLocaleString("id-ID");
const angka = (teks) => Number(String(teks).replace(/\D/g, "").slice(0, 12)) || 0;
const format = (n) => (n ? Math.round(n).toLocaleString("id-ID") : "");

const UANG = ["harga", "debit", "kredit", "jumlah"];
const hariIni = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}`; };

const contoh = () => ({
  awal: 20000,
  baris: [
    { id: 1, tgl: "7/12", ket: "Pop mie", jumlah: 2, harga: 3000, debit: 0, kredit: 6000 },
    { id: 2, tgl: "7/12", ket: "Es teh", jumlah: 1, harga: 2000, debit: 0, kredit: 2000 },
    { id: 3, tgl: "7/12", ket: "Tahu bakso", jumlah: 3, harga: 3000, debit: 0, kredit: 9000 },
    { id: 4, tgl: "7/12", ket: "Pop Mie", jumlah: 1, harga: 3500, debit: 0, kredit: 3500 }
  ]
});

let data = muat();

function muat() {
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI));
    if (d && Array.isArray(d.baris)) {
      return {
        awal: Number(d.awal) || 0,
        baris: d.baris.map((b, i) => ({
          id: Number(b.id) || Date.now() + i,
          tgl: String(b.tgl || "").slice(0, 12),
          ket: String(b.ket || "").slice(0, 60),
          jumlah: Number(b.jumlah) || 0,
          harga: Number(b.harga) || 0,
          debit: Number(b.debit) || 0,
          kredit: Number(b.kredit) || 0
        }))
      };
    }
  } catch (e) {}
  return contoh();
}

function simpan() {
  try { localStorage.setItem(KUNCI, JSON.stringify(data)); }
  catch (e) { $("peringatan").hidden = false; }
}

function hitung() {
  let saldo = data.awal, d = 0, k = 0;
  const selSaldo = document.querySelectorAll("#isi td.saldo");
  const selTotal = document.querySelectorAll("#isi td.total");
  data.baris.forEach((b, i) => {
    const total = (b.jumlah || 0) * (b.harga || 0);
    saldo += b.debit - b.kredit;
    d += b.debit; k += b.kredit;
    if (selSaldo[i]) {
      selSaldo[i].textContent = (b.debit || b.kredit) ? rupiah(saldo) : "";
      selSaldo[i].classList.toggle("minus", saldo < 0);
    }
    if (selTotal[i]) {
      selTotal[i].textContent = total ? rupiah(total) : "";
    }
  });
  $("t-debit").textContent = rupiah(d);
  $("t-kredit").textContent = rupiah(k);
  $("t-saldo").textContent = rupiah(saldo);
  $("k-saldo").classList.toggle("minus", saldo < 0);
}

function sel(nama, nilai, kelas, tipe) {
  const td = document.createElement("td");
  if (kelas) td.className = kelas;
  const i = document.createElement("input");
  i.type = "text";
  i.value = nilai;
  i.dataset.f = nama;
  i.autocomplete = "off";
  if (tipe === "uang") { i.inputMode = "numeric"; i.placeholder = "0"; }
  if (nama === "ket") { i.maxLength = 60; i.placeholder = "Nama barang"; }
  if (nama === "tgl") i.maxLength = 12;
  if (nama === "jumlah") { i.inputMode = "numeric"; i.placeholder = "0"; }
  i.setAttribute("aria-label", {
    tgl: "Tanggal", ket: "Nama Barang", jumlah: "Jumlah",
    harga: "Harga", debit: "Debit", kredit: "Kredit"
  }[nama]);
  td.append(i);
  return td;
}

function gambar(fokusId, fokusField) {
  const isi = $("isi");
  isi.replaceChildren();
  let prevTgl = null;

  data.baris.forEach((b, n) => {
    const tr = document.createElement("tr");
    tr.dataset.id = b.id;

    const samaTanggal = prevTgl !== null && b.tgl === prevTgl;
    if (!samaTanggal && prevTgl !== null) tr.classList.add("tgl-baru");

    const no = document.createElement("td");
    no.className = "no";
    no.textContent = n + 1;

    const tampilTgl = samaTanggal ? "" : b.tgl;
    const tdTgl = sel("tgl", tampilTgl, samaTanggal ? "tgl tgl-sama" : "tgl");
    const inputTgl = tdTgl.querySelector("input");
    inputTgl.dataset.real = b.tgl;
    if (samaTanggal) {
      inputTgl.placeholder = "·";
      inputTgl.classList.add("tgl-kosong");
    }

    const totalTd = document.createElement("td");
    totalTd.className = "total";

    const saldo = document.createElement("td");
    saldo.className = "saldo";

    const del = document.createElement("td");
    const x = document.createElement("button");
    x.type = "button";
    x.className = "hapus-baris";
    x.textContent = "✕";
    x.setAttribute("aria-label", `Hapus baris ${n + 1}`);
    del.append(x);

    tr.append(
      no,
      tdTgl,
      sel("ket", b.ket),
      sel("jumlah", format(b.jumlah), "uang jumlah", "uang"),
      sel("harga", format(b.harga), "uang harga", "uang"),
      totalTd,
      sel("debit", format(b.debit), "uang debit", "uang"),
      sel("kredit", format(b.kredit), "uang kredit", "uang"),
      saldo,
      del
    );
    isi.append(tr);
    prevTgl = b.tgl;
  });

  $("awal").value = format(data.awal);
  hitung();

  if (fokusId) {
    const field = fokusField || "ket";
    const el = isi.querySelector(`tr[data-id="${fokusId}"] input[data-f="${field}"]`);
    if (el) el.focus();
  }
}

function tambahBaris() {
  const id = Date.now();
  const terakhir = data.baris[data.baris.length - 1];
  data.baris.push({
    id,
    tgl: terakhir ? terakhir.tgl : hariIni(),
    ket: "",
    jumlah: 0,
    harga: 0,
    debit: 0,
    kredit: 0
  });
  simpan();
  gambar(id, "ket");
  const baru = $("isi").querySelector(`tr[data-id="${id}"]`);
  if (baru) jalankan([baru], "muncul");
}

/* ===== Normalisasi & kemiripan nama barang ===== */
function normalisasi(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function mirip(a, b) {
  const na = normalisasi(a);
  const nb = normalisasi(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  if (Math.abs(na.length - nb.length) > 3) return false;
  const dist = levenshtein(na, nb);
  return dist <= 2;
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function hitungRata() {
  const groups = [];

  data.baris.forEach((b) => {
    if (!b.ket.trim()) return;
    let found = null;
    for (const g of groups) {
      if (mirip(g.nama, b.ket)) {
        found = g;
        break;
      }
    }
    if (!found) {
      found = { nama: b.ket.trim(), qty: 0, totalNilai: 0, countHarga: 0 };
      groups.push(found);
    }
    const qty = b.jumlah || 0;
    const harga = b.harga || 0;
    found.qty += qty;
    if (harga > 0 && qty > 0) {
      found.totalNilai += harga * qty;
      found.countHarga += qty;
    }
  });

  const tbody = $("isi-rata");
  tbody.replaceChildren();

  if (groups.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="5" style="text-align:center;padding:24px;color:var(--tinta-redup)">Belum ada data barang</td>`;
    tbody.append(tr);
    return;
  }

  groups.sort((a, b) => a.nama.localeCompare(b.nama, "id"));

  groups.forEach((g) => {
    const rata = g.countHarga ? g.totalNilai / g.countHarga : 0;
    const stok = g.qty;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${g.nama}</td>
      <td style="text-align:right">${format(g.qty)}</td>
      <td style="text-align:right">${rata ? rupiah(rata) : "-"}</td>
      <td style="text-align:right">${g.totalNilai ? rupiah(g.totalNilai) : "-"}</td>
      <td style="text-align:right">${format(stok)}</td>
    `;
    tbody.append(tr);
  });
}

/* ===== Animasi ===== */
const kurangGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Memberi tiap elemen jeda berurutan (--i), lalu memulai animasinya dari awal
function jalankan(daftar, kelas, batas) {
  if (kurangGerak) return;
  daftar.forEach((el, i) => {
    el.classList.remove(kelas);
    el.style.setProperty("--i", Math.min(i, batas || 14));
  });
  void document.body.offsetWidth; // paksa browser membaca ulang supaya animasi mulai lagi
  daftar.forEach((el) => el.classList.add(kelas));
}

// Isi halaman muncul satu per satu: judul, kartu ringkasan, tombol, tabel (baris demi baris)
function animasiHalaman(halaman) {
  const daftar = [...halaman.querySelectorAll(
    "header h1, header p, .ringkas article, .atas, thead tr, tbody tr, .kecil"
  )];
  jalankan(daftar, "muncul");
}

// Sidebar masuk dari kiri, menunya muncul satu per satu
function animasiSidebar() {
  const sb = $("sidebar");
  jalankan([sb, ...sb.querySelectorAll(".brand, .nav-item")], "muncul-kiri", 8);
}

// Kotak gelap bergeser ke menu yang dipilih
function geserPenanda(animasi) {
  const p = $("penanda");
  const a = document.querySelector(".nav-item.aktif");
  if (!p || !a) return;
  if (animasi === false) p.style.transition = "none";
  p.style.width = a.offsetWidth + "px";
  p.style.height = a.offsetHeight + "px";
  p.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
  if (animasi === false) {
    void p.offsetWidth;
    p.style.transition = "";
  }
}

/* ===== Navigasi ===== */
document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.classList.contains("aktif")) return;
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("aktif"));
    btn.classList.add("aktif");
    geserPenanda();
    const halaman = btn.dataset.halaman;
    $("halaman-catatan").hidden = halaman !== "catatan";
    $("halaman-rata").hidden = halaman !== "rata";
    if (halaman === "rata") hitungRata();
    animasiHalaman(halaman === "rata" ? $("halaman-rata") : $("halaman-catatan"));
  });
});
window.addEventListener("resize", () => geserPenanda(false));

/* ===== Event listeners ===== */
function titikLangsung(el) {
  const pos = el.selectionStart;
  const digitSebelum = el.value.slice(0, pos).replace(/\D/g, "").length;
  el.value = format(angka(el.value));
  let n = 0, baru = el.value.length;
  if (digitSebelum === 0) baru = 0;
  else for (let i = 0; i < el.value.length; i++) {
    if (/\d/.test(el.value[i]) && ++n === digitSebelum) { baru = i + 1; break; }
  }
  el.setSelectionRange(baru, baru);
}

$("isi").addEventListener("input", (e) => {
  const el = e.target;
  if (UANG.includes(el.dataset.f)) titikLangsung(el);

  const tr = el.closest("tr");
  if (!tr) return;
  const b = data.baris.find((x) => String(x.id) === tr.dataset.id);
  if (!b) return;

  const f = el.dataset.f;
  if (UANG.includes(f)) {
    b[f] = angka(el.value);
  } else if (f === "tgl") {
    b.tgl = el.value.trim() || b.tgl;
    el.dataset.real = b.tgl;
  } else {
    b[f] = el.value;
  }
  simpan();
  hitung();
});

$("isi").addEventListener("focusin", (e) => {
  const el = e.target;
  if (el.dataset.f === "tgl" && el.classList.contains("tgl-kosong")) {
    el.value = el.dataset.real || "";
    el.classList.remove("tgl-kosong");
    el.placeholder = "";
  }
});

$("isi").addEventListener("focusout", (e) => {
  const el = e.target;
  const f = el.dataset && el.dataset.f;

  if (UANG.includes(f)) {
    el.value = format(angka(el.value));
  }

  if (f === "tgl") {
    const tr = el.closest("tr");
    const b = data.baris.find((x) => String(x.id) === tr.dataset.id);
    if (b) {
      const baru = el.value.trim();
      if (baru) b.tgl = baru;
      else b.tgl = el.dataset.real || hariIni();
      simpan();
      gambar(tr.dataset.id, "ket");
    }
  }
});

$("isi").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !e.target.dataset.f) return;
  e.preventDefault();
  const tr = e.target.closest("tr");
  const kolom = [...tr.querySelectorAll("input")];
  const i = kolom.indexOf(e.target);
  if (i < kolom.length - 1) return kolom[i + 1].focus();
  const berikut = tr.nextElementSibling;
  if (berikut) berikut.querySelector("input").focus();
  else tambahBaris();
});

$("isi").addEventListener("click", (e) => {
  const x = e.target.closest(".hapus-baris");
  if (!x) return;
  const id = x.closest("tr").dataset.id;
  data.baris = data.baris.filter((b) => String(b.id) !== id);
  simpan();
  gambar();
});

$("awal").addEventListener("input", () => {
  titikLangsung($("awal"));
  data.awal = angka($("awal").value);
  simpan();
  hitung();
});
$("awal").addEventListener("blur", () => { $("awal").value = format(data.awal); });
$("tambah").addEventListener("click", tambahBaris);
$("kosong").addEventListener("click", () => {
  if (!confirm("Hapus semua baris dan saldo awal?")) return;
  data = { awal: 0, baris: [] };
  tambahBaris();
});

gambar();
geserPenanda(false);
animasiSidebar();
animasiHalaman($("halaman-catatan"));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => geserPenanda(false));