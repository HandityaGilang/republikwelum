/**
 * Republik Welum | Uji perjalanan dan aktivasi warga
 * Jalankan dengan Node.js 24: node scripts/check/welum-pilot.mjs
 * Data fiktif di memori. Tidak ada jaringan, akun asli, atau penyimpanan permanen.
 * Waktu dihitung dalam menit sejak stasiun buka. Setiap tiket mempunyai jadwal tetap.
 * ID contoh mengandaikan identitas sudah dicocokkan oleh server tepercaya.
 * Nama akun saja tidak membuktikan kepemilikan. Jangan pakai modul ini untuk login.
 */
import assert from 'node:assert/strict';
import { kota, rencanakanGelombang } from '../../shared/queue.js';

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
