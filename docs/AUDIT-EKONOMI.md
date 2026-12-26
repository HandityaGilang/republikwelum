# Republik Welum · Audit ekonomi dan pengalaman pemain

Kajian kode prototipe lokal. Belum ada data perilaku pemain, transaksi uang nyata, atau pengujian server multiplayer. Angka simulasi adalah perkiraan desain. Tidak ada perubahan aturan permainan.

## Apa yang didapat pemain dari bekerja?

Pemain bisa bekerja 90 detik, menyelesaikan target, melihat slip, lalu mengulang. Gaji bersih dibatasi minimum nol dan keluar awal tidak membayar. Akumulasi di menu Kerja menjumlahkan pendapatan sepanjang waktu. Toko masih berharga nol dan pakaian toko berlaku selama sesi. Pertahankan mode gratis selama pengujian. Sebelum mengenakan harga, pisahkan saldo tersedia dari statistik penghasilan dan simpan kepemilikan barang.

| Pekerjaan | Target | Kotor di target | Bersih dengan 5 penalti | Pemicu penalti |
|---|---:|---:|---:|---|
| Petani | 3 | 120 | 95 | 24 putaran gagal, berulang |
| Barista | 5 | 120 | 90 | Satu tuangan gagal |
| Warteg | 8 | 120 | 95 | Salah urut dan ulang dari nasi |
| Burger | 3 | 120 | 105 | Salah atau luput, lapisan tetap |

Lima penalti tidak mewakili tingkat kesulitan yang sama. Barista yang menyelesaikan 2 gelas dengan 8 kesalahan mendapat nol kredit. Di burger, target tercapai lalu pemain masih bisa kehilangan gaji karena gelombang berikutnya terus turun sampai waktu habis. Uji apakah pemain memahami risiko ini.

### Simulasi median kredit per 90 detik

| Jeda aksi | Warteg | Barista | Burger |
|---|---:|---:|---:|
| 0,5 detik | 390 | 576 | 240 |
| 0,8 detik | 285 | 456 | 240 |
| 1,2 detik | 210 | 360 | 240 |

Model waktu terpisah, 10.000 sesi sintetis per skenario, tanpa kesalahan. Warteg memakai jeda per klik dan reaksi 1,01 detik. Barista memakai jeda sebelum tiap tuang, selalu tepat tengah zona, serta variasi kecepatan dan tinggi dari kode. Burger memakai 7–9 lapisan dan waktu jatuh per gelombang dibulatkan ke frame 60 Hz, jeda 0,2 detik serta 1,08 detik antarburger. Diasumsikan nampan selalu sudah sampai saat bahan jatuh. Petani perlu pengukuran waktu berpikir dan putaran, sehingga tidak dimasukkan. Acuan [work.js](../src/work.js) dan [burger.js](../src/burger.js).

Pada kecepatan sedang, 456 ÷ 240 = 1,9. Kesenjangan ini perlu diuji dengan pemain, terutama karena zona terakhir barista hanya selebar 5 poin persentase pada kecepatan 31–47 poin per detik, sekitar 106–161 milidetik. Hindari memotong tarif berdasarkan simulasi sempurna saja.

## Temuan dan uji penerimaan

| Prioritas | Temuan | Perbaikan dan syarat lulus |
|---|---|---|
| Sebelum ekonomi bersama | [work.js](../src/work.js) menghitung penghasilan dari slip lokal tanpa identitas akun. Tanggal mengikuti jam perangkat. Slip yang sama ditimpa, tetapi setiap sesi baru mendapat ID sendiri. | Server menentukan hari WIB, tantangan, waktu dan hasil yang sah. Satu sesi aktif per akun. Dua klaim atas sesi yang sama hanya menghasilkan satu pembayaran. Jam perangkat tidak mengubah hadiah. Jangan impor saldo lokal sebagai kredit resmi. |
| Sebelum toko berbayar | [studio.js](../src/studio.js) dan [game.js](../src/game.js) hanya menyediakan pemakaian sementara. | Pembelian harus mengurangi saldo dan memberikan barang dalam satu transaksi. Uji klik ganda, koneksi terputus, masuk ulang, dan pergantian akun. Barang tetap ada, saldo dipotong sekali. |
| Sebelum hunian bersama | [housing-map.js](../src/housing-map.js) dan [residences.js](../src/residences.js) membaca okupansi lokal. Kit mengikuti tingkat tertinggi yang pernah ditempati. | Uji dua pemain memilih unit terakhir. Hanya satu berhasil, yang lain tetap memiliki hunian lama. Pisahkan furnitur pinjaman dan milik pemain sebelum kit bernilai jual. Pindah rumah ke kos berulang tidak menambah jumlah barang milik pemain. |
| Sebelum chat publik | [chat.js](../src/chat.js) memakai BroadcastChannel lokal. Panjang pesan dibatasi 120 karakter dan log 40 pesan, tanpa jeda kirim yang terlihat. | Server memeriksa identitas, jarak dan keanggotaan meja sebelum mengirim. Uji pindah meja, spam dan keluar kafe. Tambahkan bisukan dan laporkan. |
| Prototipe sekarang | [work.js](../src/work.js) menghapus session.work sebelum [game.js](../src/game.js) membaca koordinat pulang. Jalur kerja dari kafe terpisah. | Mulai kerja dari jalan, keluar sebelum mulai dan setelah selesai. Ulangi dengan dan tanpa hunian. Pemain harus kembali ke titik semula dengan avatar dan cap utuh. Simpan titik kembali terpisah dari status kerja. |
| Prototipe sekarang | [work.js](../src/work.js) memilih rute sawah awal acak, lalu berputar tetap di antara lima rute. Orientasi masih acak. | Coba urutan acak tanpa pengulangan berdekatan dan variasi pola yang dipastikan bisa diselesaikan. Pantau waktu penyelesaian dan kegagalan pemain baru. |

## Eksperimen agar pemain kembali

1. **Hari pertama** — Dimas mengumumkan misi lewat radio. Sediakan kartu misi yang sama bagi pemain yang mematikan audio. Selesaikan satu pekerjaan pilihan, lalu pilih hadiah kosmetik pertama. Simpan otomatis di lemari dan tampilkan tujuan berikutnya.
2. **Kunjungan berikutnya** — Kembangkan cap Anak Welum yang sudah ada menjadi paspor permanen. Bergantian tawarkan pesanan Mbak Rara, bantuan Ki Padi, atau tantangan kafe. Beri pilihan pengganti agar pemain tidak wajib menguasai semua minigame.
3. **Mingguan** — Tiga hari aktif bebas dalam seminggu membuka dekorasi bertema siaran. Hari terlewat tidak menghapus progres. Setelah multiplayer siap, tambahkan sasaran bersama warga dan acara pamer busana di plaza.

## Keputusan setelah uji pemain

Uji awal dengan 12–20 pemain, masing-masing dua sesi per pekerjaan, urutan bergantian. Catat perangkat, penyelesaian, gaji bersih per menit, kesalahan, sesi nol kredit, keluar awal dan pekerjaan yang dipilih bebas berikutnya. Pisahkan percobaan pertama dari pengulangan. Jika median pekerjaan tertinggi lebih dari 1,25 kali terendah, tinjau waktu, tingkat kesulitan dan tarif. Ini ambang uji internal.

Setelah inventaris permanen siap, uji satu aksesori seharga median gaji satu sesi dan satu set busana seharga tiga sesi. Ukur berapa pemain memakai hadiah, menyelesaikan pembelian pertama, dan kembali pada hari kalender WIB berikutnya serta hari ketujuh. Bandingkan kelompok yang mendapat misi radio dengan kelompok tanpa misi. Pantau juga jumlah kredit masuk, keluar dan saldo median per pemain aktif. Jangan menyimpulkan retensi dari jumlah sesi berulang pada hari yang sama.
