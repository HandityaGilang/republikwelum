/**
 * Republik Welum | Uji perjalanan dan aktivasi warga
 * Jalankan dengan Node.js 24: node scripts/check/welum-pilot.mjs
 * Data fiktif di memori. Tidak ada jaringan, akun asli, atau penyimpanan permanen.
 * Waktu dihitung dalam menit sejak stasiun buka. Setiap tiket mempunyai jadwal tetap.
 * ID contoh mengandaikan identitas sudah dicocokkan oleh server tepercaya.
 * Nama akun saja tidak membuktikan kepemilikan. Jangan pakai modul ini untuk login.
 */
import assert from 'node:assert/strict';

export function kota({ kursi = 25, interval = 15, durasi = 5 } = {}) {
  for (const angka of [kursi, interval, durasi]) {
    if (!Number.isSafeInteger(angka) || angka < 1) throw Error('Parameter harus bilangan bulat positif');
  }
  const daftar = new Map();
  let menit = 0, keberangkatan = 0, terisi = 0;
  function majuKe(t) {
    if (!Number.isSafeInteger(t) || t < menit) throw Error('Waktu tidak bisa mundur');
    menit = t;
  }
  function cek(id) {
    const p = daftar.get(id);
    if (!p) return null;
    const tiba = menit >= p.tiba;
    const avatar = tiba && p.klaim;
    const status = menit < p.berangkat ? 'antre' : !tiba ? 'perjalanan' :
      !avatar ? 'pasif' : p.online ? 'kontrol pemain' : 'otomatis';
    return { id, berangkat: p.berangkat, tiba: p.tiba, kursi: p.kursi, status,
      ktw: tiba ? 'WLM-' + String(p.nomor).padStart(6, '0') : null,
      rumah: tiba ? 'Unit ' + p.nomor : null, avatar };
  }
  function daftarSekali(id) {
    if (typeof id !== 'string' || !id.trim()) throw Error('ID wajib diisi');
    if (!daftar.has(id)) {
      if (menit >= keberangkatan || terisi === kursi) {
        keberangkatan = Math.max(keberangkatan + interval, (Math.floor(menit / interval) + 1) * interval);
        terisi = 0;
      }
      daftar.set(id, { nomor: daftar.size + 1, berangkat: keberangkatan,
        tiba: keberangkatan + durasi, kursi: ++terisi, klaim: false, online: false });
    }
    return cek(id);
  }
  // Hanya dipanggil untuk hasil verifikasi DM dan pembukaan tautan yang sah.
  // Jika data impor belum tersedia, buat satu tiket. Klaim tidak melewati antrean.
  function klaimSah(id) {
    daftarSekali(id);
    daftar.get(id).klaim = true;
    return cek(id);
  }
  function sesi(id, aktif) {
    if (!cek(id)?.avatar) throw Error('Warga belum tiba atau belum mengaktifkan avatar');
    daftar.get(id).online = Boolean(aktif);
    return cek(id);
  }
  function rekap() {
    const r = { menit, antre: 0, perjalanan: 0, warga: 0, pasif: 0, avatar: 0, online: 0, otomatis: 0 };
    for (const id of daftar.keys()) {
      const w = cek(id);
      if (!w.ktw) { r[w.status]++; continue; }
      r.warga++;
      if (!w.avatar) r.pasif++;
      else {
        r.avatar++;
        if (w.status === 'otomatis') r.otomatis++;
        else r.online++;
      }
    }
    assert.equal(r.antre + r.perjalanan + r.warga, daftar.size);
    assert.equal(r.warga, r.pasif + r.avatar);
    assert.equal(r.avatar, r.online + r.otomatis);
    return r;
  }
  return { majuKe, cek, daftarSekali, klaimSah, sesi, rekap };
}

// Untuk satu gelombang di stasiun kosong. Batas dihitung sampai tiba di tujuan.
export function rencanakanGelombang(jumlah, batas = 120, interval = 15, durasi = 5) {
  for (const nilai of [jumlah, batas, interval, durasi]) {
    if (!Number.isSafeInteger(nilai) || nilai < 1) throw Error('Nilai harus bilangan bulat positif');
  }
  const slot = Math.floor((batas - durasi) / interval);
  if (!slot) throw Error('Tidak ada waktu untuk perjalanan');
  const gerbongPerJadwal = Math.ceil(jumlah / (slot * 25));
  return { kursi: gerbongPerJadwal * 25, interval, durasi };
}

function simulasi() {
  const w = kota();
  const contoh = Array.from({length: 100}, (_, i) => 'contoh-' + (i + 1));
  const laporan = [];
  for (const id of contoh) w.daftarSekali(id);
  for (const id of contoh) w.daftarSekali(id);
  assert.equal(w.rekap().antre, 100);
  laporan.push(w.rekap());
  w.majuKe(7);
  assert.equal(w.klaimSah(contoh[0]).avatar, false);
  assert.throws(() => w.sesi(contoh[0], true), /belum/);
  w.majuKe(15);
  assert.equal(w.rekap().perjalanan, 25);
  laporan.push(w.rekap());
  w.majuKe(20);
  assert.equal(w.rekap().warga, 25);
  assert.equal(w.rekap().avatar, 1);
  assert.ok(w.cek(contoh[1]).rumah && w.cek(contoh[1]).ktw);
  assert.throws(() => w.sesi(contoh[1], true), /belum/);
  laporan.push(w.rekap());
  for (const t of [35, 50, 65]) {
    w.majuKe(t);
    laporan.push(w.rekap());
  }
  const sebelum = w.cek(contoh[1]);
  for (const id of contoh.slice(0, 20)) {
    w.klaimSah(id);
    w.klaimSah(id);
    w.sesi(id, true);
  }
  for (const id of contoh.slice(5, 20)) w.sesi(id, false);
  assert.equal(w.cek(contoh[1]).ktw, sebelum.ktw);
  assert.equal(w.cek(contoh[1]).rumah, sebelum.rumah);
  assert.equal(new Set(contoh.map(id => w.cek(id).ktw)).size, 100);
  assert.deepEqual(w.rekap(), {menit: 65, antre: 0, perjalanan: 0, warga: 100,
    pasif: 80, avatar: 20, online: 5, otomatis: 15});
  laporan.push(w.rekap());
  console.table(laporan);

  const lain = kota();
  const awal = lain.klaimSah('datang-lewat-dm');
  assert.deepEqual(lain.daftarSekali('datang-lewat-dm'), awal);
  lain.majuKe(15);
  assert.equal(lain.daftarSekali('tepat-jam-berangkat').berangkat, 30);
  assert.equal(lain.rekap().perjalanan, 1);
  assert.equal(lain.rekap().antre, 1);
  for (const n of [100, 1000]) {
    const jadwal = rencanakanGelombang(n);
    const uji = kota(jadwal);
    let tiket;
    for (let i = 0; i < n; i++) tiket = uji.daftarSekali('uji-' + i);
    assert.ok(tiket.tiba <= 120);
    uji.majuKe(tiket.tiba);
    assert.equal(uji.rekap().warga, n);
    console.log(n, 'pendatang,', jadwal.kursi, 'kursi tiap keberangkatan, tiba terakhir menit', tiket.tiba);
  }
  console.log('Uji lulus. Durasi dan kapasitas adalah parameter simulasi.');
}

if (import.meta.main) simulasi();
