// Schedule rules shared by the pilot script and the server (spec S6.4).
// kota() and rencanakanGelombang() count minutes; the other exports count epoch milliseconds.

export const DEFAULTS = { interval: 15, duration: 5, seats: 25, limit: 120 };
const MINUTE = 60000;

// Stands in for node:assert, which shared/ cannot import.
const assert = { equal(a, b) { if (a !== b) throw Error(`Rekap tidak seimbang: ${a} != ${b}`); } };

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

export function nextDeparture(nowMs, cfg = DEFAULTS) {
  const step = cfg.interval * MINUTE;
  return (Math.floor(nowMs / step) + 1) * step;
}

export function capacityFor(waiting, cfg = DEFAULTS) {
  const slots = Math.floor((cfg.limit - cfg.duration) / cfg.interval);
  return Math.max(cfg.seats, Math.ceil(waiting / (slots * 25)) * 25);
}

export function vehicleFor(departAtMs, cfg = DEFAULTS) {
  return (departAtMs / (cfg.interval * MINUTE)) % 2 === 0 ? 'kereta' : 'pesawat';
}

// load: Map<departAtMs, seatsTaken>. Not modified.
export function pickSeat(nowMs, load, waiting, cfg = DEFAULTS) {
  const capacity = capacityFor(waiting, cfg);
  let departAt = nextDeparture(nowMs, cfg);
  while ((load.get(departAt) ?? 0) >= capacity) departAt += cfg.interval * MINUTE;
  return {
    departAt,
    arriveAt: departAt + cfg.duration * MINUTE,
    seat: (load.get(departAt) ?? 0) + 1,
    vehicle: vehicleFor(departAt, cfg),
  };
}
