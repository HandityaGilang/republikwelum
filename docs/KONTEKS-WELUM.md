# Republik Welum — konteks dan progres proyek

**Diperbarui 26 Desember 2026 · Kota pertama Welakarta**

Republik Welum adalah game web simulasi kota tempat pengikut akun media sosial menjadi warga. Prototipe sekarang sudah bisa dimainkan secara lokal. Peta, avatar, radio, berita, dan kedatangan kendaraan berjalan di browser. **Belum ada akun pengikut sungguhan yang terhubung.** Logika antrean sampai aktivasi warga sudah diuji dalam program terpisah.

## Sawah Kulon

Dari Griya Kulon, ikuti jalan di antara kavling D2 dan D3 ke selatan, atau pilih Welakarta → Sawah Kulon. Ki Padi berada di persimpangan pematang dekat saung. Tujuh petak padi, dua saluran irigasi dan dua jembatan kayu mengelilingi jalur jalan kaki. Sawah Lor tetap ada di utara. Model berada di `sawah.js`. Jalankan `node scripts/preview/preview-sawah.cjs` setelah build untuk [pratinjau sawah](screenshots/Sawah-Kulon.jpg) dan [Ki Padi](screenshots/Ki-Padi.jpg).

## Pekerjaan harian

Buka **Kerja** di atas Hunian, atau pilih saung Sawah Kulon, Warteg Karunia Baru, salah satu dari tiga restoran cepat saji, atau tombol Kerja di dalam kafe. Sesi terpisah di tab yang sama dimulai setelah menekan **Mulai kerja**. Selesaikan 90 detik untuk mencatat rekor. Keluar lebih awal membatalkan sesi. Semua pekerjaan bebas dimainkan ulang. Rekor harian per pekerjaan berlaku untuk satu browser dan berganti pukul 00.00 WIB mengikuti tanggal mulai sesi. Belum ada syarat kelulusan sekolah. Setiap sesi selesai menambah kredit lokal. Sesi yang dibatalkan tidak dibayar. Gaji minimum nol. Menu Kerja menampilkan pendapatan per pekerjaan hari ini dan sepanjang waktu.

Tarif per hasil dan penalti per kesalahan dalam kredit
- Petani mendapat 40 per petak dan kehilangan 5 setiap 24 putaran tanpa sambungan.
- Barista mendapat 24 per gelas dan kehilangan 6 per tuangan meleset.
- Pegawai warteg mendapat 15 per pelanggan dan kehilangan 5 per kesalahan urutan.
- Pegawai cepat saji mendapat 40 per burger lengkap dan kehilangan 3 jika salah bahan atau luput. Lapisan yang sudah benar tetap di nampan. Rekor burger dihitung terpisah dari rekor lama.

| Pekerjaan | Cara bermain | Target |
|---|---|---|
| [Petani](screenshots/Kerja-farm.jpg) | Putar kanal hingga air sampai ke sawah | 3 petak |
| [Barista](screenshots/Kerja-bar.jpg) | Tahan tombol tuang atau spasi hingga batas hijau untuk ketiga lapisan dengan kecepatan berbeda | 5 gelas |
| [Pegawai warteg](screenshots/Kerja-warteg.jpg) | Pilih makanan dari kiri ke kanan. Jika salah, ulangi pesanan itu dari nasi | 8 pelanggan |
| [Pegawai cepat saji](screenshots/Kerja-fast.jpg) | Susun 7–9 lapisan burger berurutan dengan menggeser nampan | 3 burger |

Keempat pekerjaan memiliki efek suara saat berhasil. Pelanggan warteg bereaksi terhadap pesanan dengan indikator kredit. Air mengalir menyusuri kanal yang tersambung sebelum petak sawah berganti.

## Kafe dan obrolan semeja

Klik bangunan atau panah Kopi Kulon, Kopi Lor, Kafe Sore, atau Kafe Langit. [Interior kafe](screenshots/Kafe-Welum.jpg) dibuka di tab yang sama. Klik lantai atau gunakan WASD untuk berjalan. Klik meja A (2 kursi), B (4), atau C (6), lalu pilih kursi kosong. Angka di meja menunjukkan jumlah kursi terisi dan kapasitas.

Di panel Chat, tombol **Publik** mengubah tujuan pesan menjadi **Privat** saat duduk. Pesan privat hanya untuk pengunjung semeja. Pesan publik tetap diterima seluruh kafe yang sama. Berdiri mengembalikan tujuan pesan ke publik. Pengunjung dan chat terhubung antartab browser yang sama di origin yang sama. Belum ada server multiplayer.

Klik barista atau **Pesan minum** untuk berjalan ke konter dan memilih salah satu dari [delapan minuman gratis](screenshots/Pesan-Kafe.jpg). Tekan **Minum** untuk menyesap sambil berdiri atau duduk. Pesanan baru menggantikan gelas lama. Keluar menghapus gelas dan mengembalikan avatar ke depan kafe.

## Welum FM 99.9

Pilih **Welakarta → Tepi Kali** untuk melihat [studio Welum FM](screenshots/Studio-Welum-FM.jpg). Dari **Buku warga → Tokoh Welum → Dimas Frekuensi**, kamera menghadap [meja podcast di balik kaca](screenshots/Podcast-Dimas.jpg). Papan ON AIR menyala sepanjang hari.

Radio digital menampilkan **99.9 Welum FM** bergerak bolak-balik tanpa judul lagu. Jika browser memblokir suara, klik kota atau tekan tombol keyboard. Setiap tiga lagu selesai, satu rekaman dipilih secara acak dengan peluang sama antara sapaan Dimas, [Panduan Welakarta versi 1](screenshots/Dimas-Panduan.jpg), Dimas bersama Bapak Negara (Mikrofonnya Sudah Nyala versi 2), dan [Dimas bersama Mbak Rara](screenshots/Radio-Mbak-Rara.jpg) (Kurang Siji versi 2). Semua siaran menampilkan karakter, nama pembicara dan tanda ON AIR tanpa transkrip. Buka **•••** untuk melihat hitungan, mengaktifkan atau menonaktifkan jeda, serta menguji rekaman tertentu atau pilihan acak. Uji manual tidak mengubah hitungan. Setelah siaran selesai, musik kembali ke posisi dan status putar sebelumnya.

build.mjs menyertakan Track_*.mp3, Welum-FM-01.mp3, Dimas-Selamat-Datang-1.mp3, Mikrofonnya-Sudah-Nyala-2.mp3 dan Kurang-Siji-2.mp3 dalam HTML offline. fm.js mengatur musik, penyiar dan tampilan dengan renderer kota. tokoh.js menyediakan model dengan gestur melambai. audio/Welum-FM-01.json berisi amplitudo RMS setiap 25 ms untuk animasi mulut. audio/Mikrofonnya-Sudah-Nyala-2.json menyimpan titik pergantian pembicara dan amplitudo dialog. Kurang-Siji-2.json memuat 14 giliran bicara dan Kurang-Siji-2-levels.json memuat amplitudo setiap 25 ms. Uji dengan node scripts/preview/preview-radio.cjs. Lihat [pratinjau siaran](screenshots/Dimas-On-Air.jpg) dan [menu debug](screenshots/Debug-Radio.jpg).

## Tokoh Welum

Klik angka penduduk → **Tokoh Welum** untuk memilih lokasi tokoh. Klik model atau label berbintang saat kamera dekat untuk membaca sapaan berikutnya. Tombol **Jalan** mengembalikan kendali ke avatar pemain. Lima tokoh ini adalah NPC tetap dengan gerakan dan dua sapaan masing-masing. Mereka terpisah dari 38 avatar contoh dan hitungan populasi simulasi.

| Tokoh | Lokasi | Ciri khas |
| --- | --- | --- |
| Bapak Negara | Balai Kota | Peci bintang, selempang merah putih dan medali |
| Dimas Frekuensi | Welum FM di Tepi Kali | Headset berantena, mikrofon dan motif gelombang suara |
| Rara Rasa | Plaza Rasa | Pengulas jajanan dengan topi koki dan celemek tomat |
| Ki Padi | Sawah Kulon | Pekebun dengan caping bertunas, janggut putih dan bakul padi |
| Nila Jepret | Stasiun Welum | Fotografer berambut biru, baret berbintang dan kamera berlensa biru |

Gerakan kelima tokoh memakai sendi siku khusus, jeda dan akselerasi bertahap, serta kedipan bertahap saat kamera dekat. Bapak Negara dan Rara melambai dengan tempo berbeda, Dimas menyesuaikan headset, Ki Padi menoleh dan mengangguk, dan Nila mengangkat kamera. Jalankan `node scripts/preview/preview-motion.cjs` untuk membuat [video pembanding lima tokoh](screenshots/Gerak-Tokoh.mp4) berdurasi 8 detik.

Jaga rancangan eksklusif di `tokoh.js`. Hanya pembuat NPC yang meneruskan desain tambahan ke `makeAvatar` di `avatar.js`. Jangan masukkan desain ke katalog starter, toko, data tampilan pemain atau daftar avatar yang bisa dikendalikan. Jalankan `node scripts/preview/preview-tokoh.cjs` untuk memeriksa profil dan gambar di kota.

## Plaza Rasa

- Kios Es Teh Lokal mengikuti referensi pengguna dengan rangka hitam, meja terbuka, papan atas, panel kuning-hijau, ilustrasi gelas dan daun teh. Lampu gantung sisi timur berada di belakang kios agar papan nama terlihat.
- `tea-kiosk.js` membangun model dan gambar panel dari satu tekstur kanvas. `forecourt.js` mengatur letak kios, lampu dan meja. Pertahankan tiga toko permanen, tempat duduk dan air mancur plaza.
- Jalankan `node scripts/check/check.mjs` untuk memeriksa akses bekas gerobak dan batas kios. Gunakan `node scripts/preview/preview-tea.cjs` untuk [detail kios](screenshots/Es-Teh-Lokal.jpg) dan [tampilan plaza](screenshots/Plaza-Es-Teh.jpg), serta `node scripts/preview/preview-plaza.cjs` untuk kamera peta.

## Chat sekitar, Bus 01 dan kontrol pemain

- Tekan **Enter** atau **Chat** untuk menulis di mode Jalan. Enter mengirim pesan, Esc menutup panel. Gelembung tampil selama 5 detik. Log sementara memuat hingga 40 pesan, masing-masing maksimal 120 karakter. Pesan warga lain hanya terlihat saat dekat dengan avatar, dalam radius 8 satuan.
- Chat antartab memakai BroadcastChannel pada browser dan asal halaman yang sama. Untuk mencoba, buka dua tab, pilih warga berbeda dan berjalan ke lokasi berdekatan. Komunikasi antartab hanya aktif di luar bus dan hunian. Belum ada chat lintas perangkat.


- Saat sesi kota baru dimulai, posisi awal diacak di jalur pejalan kaki di Plaza Rasa, Griya Wetan, Taman Kali, Kavling Wetan, Griya Kulon, Pos Polisi atau trotoar Tugu. Keluar dari hunian tetap mengembalikan avatar ke depan alamatnya.
- Dalam mode Jalan dan di hunian, tahan **Shift + WASD atau tombol panah** untuk berlari 65% lebih cepat. Lepas Shift untuk berjalan lagi. Kontrol lari di mobile belum ditambahkan.
- `life.js` memilih titik awal yang dapat dilalui dan berjarak dari avatar lokal lain. Jika sessionStorage tersedia, `welum.lastSpawn` mencegah pengulangan kawasan berturut-turut di tab yang sama. Memilih warga atau tujuan peta tidak mengacak ulang posisi.
- **Bus 01 memuat 8 penumpang dan 1 sopir.** Empat baris kursi 1A–4B terlihat saat naik. Nomor kursi dan jumlah penumpang tampil di bawah layar. Klik nomor kursi untuk membuka denah. Kuning menandai pemain, hijau kursi kosong, dan krem kursi yang ditempati NPC. Turun atau berpindah membebaskan kursi lama. Jika semua kursi terisi, pemain tetap menunggu.
- **Pratinjau aktual** tersedia di [Interior bus](screenshots/Interior-Bus.jpg), [Denah kursi](screenshots/Kursi-Bus.jpg), [Pindah kursi](screenshots/Pindah-Kursi.jpg), [Spawn](screenshots/Spawn-1.jpg), [Lari](screenshots/Lari-Desktop.jpg) dan [Hunian](screenshots/Transisi-Hunian.jpg). Setelah mengubah game, bangun ulang HTML dan berikan pratinjau baru dari game kepada pengguna.

## Arah multiplayer yang disepakati

Saat ini simulasi dan kursi bus masih lokal. Opsi jam WIB hanya menyinkronkan waktu. Chat jarak dekat tersedia di browser yang sama. Belum ada server dunia bersama atau sinkronisasi lintas perangkat.

Saat multiplayer dibuat, pemain di kota yang sama harus bisa bertemu dan mengobrol. Masuk hunian atau keluar game hanya mengakhiri kehadiran pemain tersebut di kota. Server tetap menjalankan kota untuk pemain lain. Pertahankan perpindahan satu tab dan pelepasan memori kota di perangkat pemain. Saat kembali, ambil keadaan terbaru dari server dan munculkan pemain di depan huniannya. Hindari pesan yang menyatakan seluruh kota berhenti.

Server nantinya perlu memvalidasi satu hunian per akun, posisi awal dan alokasi kursi agar dua pemain tidak mendapat kursi yang sama. Lepaskan kursi saat pemain turun atau koneksinya berakhir. Saat ini satu hunian berlaku per profil browser.

## Mulai dari sini

- Buka `Republik-Welum.html` di browser dengan WebGL 2 untuk memainkan versi mandiri. Audio, font, dan model sudah disertakan.
- Folder kerja saat ini ada di `D:\Projek\ProjekProhej\Welum`. Untuk pindah komputer, ekstrak `Welum-Source.zip` lalu jalankan perintah di bawah dari folder yang berisi `package.json`. Gunakan Node.js 24.
- Edit berkas sumber. `Republik-Welum.html` selalu dibuat ulang saat build.

```powershell
npm install
npm start
```

Buka [Welakarta di server lokal](http://127.0.0.1:5186/Republik-Welum.html). Jika server sudah berjalan, cukup jalankan `npm run build` lalu muat ulang halaman. Tindakan ini memulai ulang simulasi. Tampilan avatar disimpan per browser dan alamat situs.

## Visi dan keputusan kreatif

- **Gaya visual.** Dunia Indonesia versi parodi, 3D low-poly dengan warga chibi. Bentuk tubuh, wajah, pakaian, dan aksesori dirakit dari aset modular lewat kode Three.js. Pertahankan gaya yang sudah disetujui dan alur kerja tanpa Blender.
- **Kota.** Welakarta mengambil suasana Yogyakarta. Tugu putih berpuncak emas berada di tengah simpang empat Jalan Welioboro. Pertahankan ruang kosong untuk pertumbuhan kota. Wilayah baru bisa menyusul setelah kota pertama matang.
- **Kehidupan warga.** Pemain nantinya bisa mencari dirinya, melihat aktivitas saat ditinggal, mengambil alih avatar, berjalan, bekerja, dan mengubah penampilan. Warga pasif tetap dihitung walau belum punya avatar.
- **Suasana saat layar dibiarkan terbuka.** Radio, humor lokal, kabar warga, dan tokoh fiktif membuat kota terasa hidup. Penyiar pertama adalah Dimas Frekuensi di Welum FM 99.9. Naskah pembuka bersifat umum agar dapat diputar kapan saja. Musik, siaran lain, wali kota bersuara, influencer parodi dan tempat viral masih rencana. Nama wali kota belum dikunci di game.

## Alur warga yang dituju

1. Pengikut baru masuk antrean satu kali. Deteksi otomatis setelah follow adalah target. Kemampuan dan izin integrasi Instagram atau TikTok perlu diverifikasi sebelum menentukan cara memasukkan data.
2. Warga menunggu kereta atau pesawat berikutnya. Kepadatan antrean dan kapasitas menentukan waktu tunggu. Kedatangan dibuat bertahap dari menit sampai jam.
3. Setelah tiba, warga masuk hitungan penduduk, memperoleh KTW dan alokasi rumah. Namanya bisa dicari. Warga yang belum mengaktifkan akun belum muncul sebagai karakter.
4. Pemilik akun mengirim kata **MASUK** lewat DM. Setelah identitas pengirim terverifikasi, tautan masuk pribadi digunakan untuk mengaktifkan kendali avatar. Pencarian nama saja tidak memberi hak kendali.
5. Warga aktif bisa dimainkan saat masuk dan kembali beraktivitas otomatis ketika ditinggal. Klaim lebih awal tidak boleh melewati antrean.

Alur ini terinspirasi pengalaman pengguna di Thaloria City. Detail sistem internal layanan tersebut tidak diketahui. Jangan memasukkan tautan login pribadi atau token asli ke proyek.

## Yang sudah bisa dimainkan

| Bagian | Kondisi saat ini |
| --- | --- |
| Welakarta | Area jelajah 186 × 132 satuan. 29 tujuan terhubung lewat jalur darat, jembatan dan perlintasan rel. |
| Lalu lintas | Dua jalan utama empat lajur dengan arus kiri, jembatan lebar, zebra cross dan lampu lalu lintas. Ada 32 kendaraan reguler dan satu Bus 01. Mobil dan motor bercampur di kedua lajur searah. Jarak awal, tempo dan pergantian model di batas jalan diacak. Tujuh varian mobil dan lima varian motor. Tanpa tabrakan fisik dengan avatar pemain. |
| Peta | Simpang Tugu, Pusat Kota, Tepi Kali, Bandara Langit, Sawah Lor, Sawah Kulon, Padang Kidul, Tanah Wetan, Kavling Wetan, Taman Kali, Stasiun Welum, Plaza Rasa, Peron Kedatangan, Pos Polisi, Griya Kulon, Penitipan Sepeda, SD, RS, Balai Kota, Bioskop, tiga tujuan kuliner, dua PLTA, Baliho Selamat Datang, Parkiran Bandara, Apron Bandara dan Warteg Karunia Baru. Padang Kidul memiliki bioskop dan halte. Tanah Wetan berisi Griya Wetan. |
| Aktivitas | Mode Kota, Jalan, Tur, enam cap kunjungan, pencahayaan pagi, sore, senja dan malam. Jam bisa diketuk. |
| Warga | Awal sesi berisi 86 penduduk, terdiri dari 38 avatar contoh dan 48 warga pasif. Buku warga mencari avatar contoh dan mengizinkan pemilihan karakter tanpa login. Han menjadi pilihan awal. |
| Studio | Lima bentuk tubuh, tiga tinggi, pilihan wajah, mata, ekspresi, rambut, warna, pakaian dan aksesori. Pengaturan disimpan lewat localStorage dengan kunci `welum.avatar.v1.<id>`. Jaga urutan varian lama agar tampilan tersimpan tidak berubah. |
| Kedatangan | KA Mampir membawa 5 warga pada detik ke-24. Welum Air membawa 8 warga pada detik ke-69. Keduanya berulang setiap 90 detik simulasi. Ada peringatan 10 detik sebelum tiba. Pendatang baru hanya menambah angka populasi. |
| Kabar Welum | Berita redaksi fiktif, kedatangan terbaru untuk setiap kendaraan dan tautan ke lokasi. Ketuk hitung mundur untuk dua jadwal. |
| Radio | Putar, jeda, bisu, dan indikator progres. Rekaman pertama Dimas dari ElevenLabs berdurasi 41,36 detik. Pemutaran dimulai otomatis atau saat interaksi pertama dan daftar lagu berulang dengan jeda penyiar. |

**Catatan audio.** Dua versi suara Dimas sudah disukai pengguna. Rekaman asli `assets/audio/Welum-FM-01.mp3` tetap disimpan bersama empat potongan sapaan Dimas. Unduhan kedua sengaja ditunda atas permintaan pengguna. Saat dilanjutkan, ambil rekaman kedua dari hasil ElevenLabs yang sudah ada, simpan sebagai `audio/Welum-FM-02.mp3`, lalu build ulang. Tidak perlu membuat suara baru.

## Griya Wetan dan pratinjau

Setiap selesai membuat perubahan, sertakan pratinjau aktual dari game untuk pengguna. Di komputer ini jalankan node scripts/preview/preview.cjs setelah build (memakai Chrome dan Playwright dari folder induk).
Pilih Welakarta → Tanah Wetan. housing.js membuat delapan rumah level 1 dalam tiga bentuk (limasan, pelana, dan atap datar), Kos Melati dua lantai, Apartemen Surya lima lantai, gerbang, taman dan jalan kaki. Alokasi penghuni lokal tersedia, tanpa interior. Tempatkan rumah di dalam kawasan. Tepi jalan besar untuk toko, gedung, taman atau landmark.

## Kontrol kamera terbaru

| Tindakan | Hasil |
| --- | --- |
| Tahan klik kiri dan seret | Menggeser pemandangan mengikuti tarikan tanpa mengubah sudut |
| Tahan klik kanan dan seret | Memutar kamera secara horizontal dan mengatur kemiringan secara vertikal |
| Roda mouse atau cubit dua jari | Zoom |
| Seret satu jari di layar sentuh | Memutar kamera |
| Shift + WASD atau panah | Berlari di kota dan hunian pada desktop |
| WASD atau panah | Geser kamera saat mode Kota atau gerakkan avatar saat mode Jalan |
| Q dan E | Memutar kamera |
| Tombol Welakarta | Pilih tujuan. Dalam mode Jalan, avatar ikut berpindah. |
| Ikon rumah atau Esc saat menjelajah | Kembali ke Simpang Tugu |

Dalam mode Jalan, geser kamera untuk melihat sekitar. Gerakkan avatar atau tekan Jalan untuk mengikutinya lagi. Menyeret peta menghentikan Tur. Di Studio, seret pratinjau tetap memutar avatar.

## Batas prototipe dan eksperimen terpisah

Game utama belum memiliki backend, database, integrasi media sosial, verifikasi DM, sesi login, kepemilikan rumah permanen, pekerjaan, atau dunia multiplayer bersama. Populasi, cap, dan berita simulasi direset ketika halaman dimuat ulang. Warga contoh mengikuti rute sederhana dan bisa bertumpuk. Avatar yang digerakkan manual dapat berhenti di tempat saat pemain beralih mode.

`welum-pilot.mjs` menguji tiket unik, kapasitas, waktu berangkat dan tiba, KTW dan rumah contoh, klaim, serta perpindahan kendali otomatis dan pemain. Data hanya hidup di memori dan identitas diasumsikan sudah diperiksa. Satuan waktunya menit, terpisah dari hitung mundur dalam detik pada game. Nomor KTW di Buku warga masih label contoh. Fungsi klaim pilot belum memverifikasi DM sungguhan.

## Peta kode sumber

| Berkas | Tanggung jawab |
| --- | --- |
| `game.js`, `camera.js` | Siklus permainan, kamera, input, mode jalan dan tur, cap, cahaya |
| `engine.js`, `town.js`, `welakarta.js` | Geometri, tabrakan, bangunan pusat kota, daftar wilayah, Tugu dan bandara |
| `life.js` | Warga contoh, rute pejalan kaki dan kereta |
| `roads.js`, `traffic.js` | Jalan dan lampu lalu lintas, kendaraan, jalur dan jarak antrean. Jika jadwal kereta berubah, uji ulang waktu lampu di perlintasan. |
| `avatar.js`, `wardrobe.js`, `studio.js` | Model karakter, katalog, penyimpanan dan editor |
| `hub.js` | Peta, jadwal, pergerakan transportasi, berita dan radio |
| `index.html`, `style.css`, `city.css` | Antarmuka desktop dan ponsel |
| `build.mjs`, `package.json` | Bundel esbuild, Three.js 0.180.0, Fredoka, MP3 dan server lokal |
| `check.mjs`, `welum-pilot.mjs` | Tes game dan simulasi terpisah untuk antrean warga |

## Pemeriksaan setelah perubahan

- `chat.js` mengelola label nama, gelembung, log sementara dan posisi pemain antartab. Jalankan `node scripts/preview/preview-chat.cjs` untuk mengecek dua tab dan jarak baca. Lihat [Chat sekitar](screenshots/Chat-Sekitar.jpg). Jalankan `node scripts/preview/preview-low-camera.cjs` untuk menguji kamera di halte dan bus.

- `node scripts/check/check.mjs` mencakup tujuh kawasan spawn, 29 tujuan kota, rute Bus 01, penolakan penumpang kesembilan, pengalihan kursi, perpindahan dan pelepasan kursi.
- `node scripts/preview/preview-seats.cjs` menguji naik, memilih kursi, turun dan naik kembali di Chrome. `node scripts/preview/preview-spawn.cjs` memeriksa dua sesi berturut-turut dan mengambil gambar saat Shift ditekan. `node scripts/preview/preview-ronda.cjs` menampilkan pos ronda, jam stasiun dan halte.


```powershell
npm run build
node scripts/check/check.mjs
node scripts/check/welum-pilot.mjs
```

Pemeriksaan terakhir lulus untuk konektivitas 29 tujuan, gerakan mouse beruntun, gestur sentuh, pelepasan tombol, 20 kedatangan simulasi, delapan arus kendaraan selama empat siklus kereta, audio tertanam, dan simulasi antrean. Di browser, cek juga bahwa sudut kamera tidak berubah saat menyeret kiri, rotasi kanan tidak membuka menu, serta kamera kembali mengikuti avatar saat berjalan.

## Usulan tahap berikutnya

Prioritas yang disarankan adalah menyatukan pilot antrean dengan game memakai data fiktif sebelum menghubungkan akun asli.

1. Buat satu daftar warga dengan ID tetap untuk antrean, kendaraan, pencarian, populasi, KTW dan rumah. Uji bahwa pendaftaran ulang tidak menambah warga ganda.
2. Tampilkan status antrean, jadwal kedatangan, kartu warga pasif, serta simulasi klaim. Pastikan warga pasif bisa ditemukan tanpa memunculkan avatar dan klaim tidak menghitung penduduk dua kali.
3. Setelah alur lokal disetujui, tentukan jalur integrasi platform yang tersedia, backend, penyimpanan permanen dan verifikasi pemilik akun. Pisahkan data yang boleh dicari publik dari data pribadi.
4. Kembangkan rutinitas warga, pekerjaan, isi kawasan kosong dan variasi siaran secara bertahap.

Urutan ini merupakan rekomendasi pengembangan. Belum ada keputusan final tentang stack backend, durasi batch produksi, nama kota kedua atau tanggal peluncuran.

## Peta pilihan hunian level 1

Tekan Hunian untuk memilih alamat pertama atau Hunian → Pindah hunian untuk mengganti alamat. Pilih kawasan di bawah layar. Ketuk petak kosong di Kavling Wetan (8) atau Griya Kulon (4) dan pilih desain. Di Griya Wetan atau Taman Kali, ketuk kos atau apartemen dan pilih nomor yang tersedia. Gedung penuh dan petak terisi tidak bisa dipilih. Jumlah kosong dihitung secara lokal di browser.

housing-map.js mengatur kamera kawasan, penanda dan nomor unit (10 per lantai). residences.js memeriksa kembali ketersediaan sebelum menyimpan atau melepas hunian. welum.occupied.v1 adalah daftar lokal opsional alamat yang terisi di luar profil aktif. Belum ada sinkronisasi antarperangkat. Uji dengan node scripts/preview/preview-vacancies.cjs dan node scripts/check/check-move.cjs.

## Panah akses dan pindah hunian

Panah kuning di pintu membuka Salon Ayu, Toko Baju, Aksesori, dan Batik Lurik. Panah hijau membuka menu hunian sendiri. Panah ikut bergerak dengan kamera dan bisa langsung ditekan.

Pilih Hunian → Pindah hunian, pilih tujuan, lalu tinjau alamat sebelum mengonfirmasi. Batal mempertahankan alamat dan tata letak sekarang. Setelah konfirmasi, rumah lama dihapus dari kavling atau unit lama dilepas. Pemain muncul di depan hunian baru di tab yang sama. Semua furnitur, termasuk barang yang sebelumnya di Gudang, tersedia di Gudang hunian baru. Ruangan mulai kosong dan pemain dapat menata ulang barang yang muat. Satu profil browser hanya memiliki satu hunian aktif.

Penanda pintu berasal dari shopping.js dan menu pindah dari residences.js. Data hunian menyimpan moveId untuk memisahkan tata letak setiap perpindahan dan kit untuk mempertahankan koleksi dasar terbesar yang pernah dimiliki. interior.js memuat perabot tambahan di hunian kecil. Jalankan node scripts/check/check-move.cjs untuk menguji pembatalan, pindah rumah → kos → apartemen → rumah, penyimpanan dan penempatan kembali.

## Hunian warga dan aliran kali

Buka Hunian di atas tombol kembali ke Tugu. Satu profil browser memiliki satu hunian level 1, tersimpan di localStorage dengan kunci welum.hunian.v1. Mengganti avatar tidak menambah alamat. Klik Hunian atau bangunan yang ditempati lalu Masuk untuk memuat interior di tab yang sama. Ketuk lantai atau pakai WASD dan tombol panah. Keluar memuat kembali kota di depan hunian. scenes.js mengganti dokumen di tab yang sama dan melepas renderer WebGL. Selama perpindahan, history.state membawa data avatar, pakaian sementara, cap dan jam simulasi. Kavling Wetan B1–B8 dan Kulon D1–D4 hanya untuk rumah level 1. Kos Melati, Kenanga dan Anggrek masing-masing menyediakan 20 kamar (total 60). Apartemen Surya, Aruna dan Nila masing-masing menyediakan 50 unit (total 150). Dua tujuan peta tambahan adalah Kavling Wetan dan Taman Kali.

residences.js menangani pilihan dan ketersediaan. housing.js membangun rumah di petak terpilih. river.js menganimasikan dua lapisan arus air. Lampu lalu lintas berada di Simpang Tugu. Di zebra cross stasiun kendaraan memberi jalan kepada penyeberang. Interior dibangun di interior.js. Geser untuk memutar kamera atau gunakan Q/E. Ketuk perabot untuk berinteraksi, atau gunakan Edit ruangan dan Gudang. Tata letak disimpan per alamat di localStorage (welum.room.v1.<alamat> dengan akhiran ID setelah pindah). Perabot dekoratif dapat dipindahkan dan disimpan. Kursi, sofa, kasur, lemari, dan dapur memiliki aksi. Lemari membuka tab Busana di Studio Warga dan mempertahankan tampilan saat kembali ke kota. Jalankan node scripts/check/check-room.cjs untuk menguji mode edit, penyimpanan dan interaksi. Jalankan node scripts/check/check-floor.mjs untuk jalur dan node scripts/check/check-homes.cjs untuk menguji ketiga pilihan di profil Chrome terpisah serta mengambil pratinjau.

## Stasiun dan ruang sosial

Pintu utama Stasiun Welum menghadap jalan di kanan Tugu. Jalur kecil di depan stasiun dipakai bergantian oleh taksi dan mobil pribadi. Penumpang simulasi menghampiri kendaraan yang berhenti. Penitipan sepeda berada di samping loket. Peron tetap di utara rel, KA Mampir berhenti dari detik 24 hingga 34 setiap 90 detik. Plaza Rasa berdiri terpisah di kanan bawah Tugu, dengan tiga toko di plaza-shops.js. Salon Ayu berciri gunting dan cermin, toko baju memiliki atap pelana dan manekin, sedangkan toko aksesori menyerupai kotak perhiasan. Satu-satunya pedagang kaki lima di Plaza Rasa adalah **Es Teh Lokal** di sisi timur. Bekas gerobak sate dan bakso di barat sudah menjadi jalur pejalan kaki. Angkringan di luar plaza tetap ada. Pos polisi berada di dekat gerbang Griya Kulon, sebelah kiri Tugu, dengan delapan rumah dan empat kavling pilihan. Papan harga Es Teh Lokal bersifat visual. Kios belum melayani pembelian. Chat sekitar tersedia di plaza. Pegunungan sudah dihapus. Garis putus-putus menandai batas perluasan kota.

forecourt.js mengatur kawasan stasiun. cycles.js membuat becak dan sepeda untuk lalu lintas. life.js menambahkan 20 rute dan avatar dengan ID 18–37. Gunakan node scripts/preview/preview-station.cjs untuk pratinjau stasiun dan node scripts/preview/preview-cycles.cjs untuk kamera uji kendaraan.

## Fasilitas dan bandara

civic.js membangun SD Negeri Welakarta 01, RS Welum, Balai Kota, Bioskop Welum, tiga kafe, tiga restoran, tujuh halte termasuk Stasiun Welum (lima aktif untuk Bus 01), empat baliho iklan sementara, baliho penyambutan dan dua PLTA dengan kincir bergerak. Bangunan baru masih berupa eksterior.

airport.js dan flight.js mengatur terminal, parkiran dan dua pesawat. Saat awal sesi keduanya parkir. Mereka bergantian mundur, lepas landas, mendarat dan bergerak ke gerbang A1 atau B2. Populasi bertambah ketika pesawat berhenti di gerbang (detik ke-69, lalu setiap 90 detik). Setiap pesawat memiliki siklus 180 detik. Jalankan node scripts/preview/preview-city.cjs untuk pratinjau fasilitas dan node scripts/preview/preview-flight.cjs untuk rangkaian gambar pendaratan.

## Bus 01 dan bangunan di jalan barat

Pilih Bus 01 atau tekan B. Pilih satu dari lima halte untuk membawa avatar ke sana dan naik otomatis saat bus tiba. Dalam mode Jalan, dekati halte dan gunakan Tunggu bus atau Naik bus. Kamera mengikuti kendaraan. Bus memuat delapan penumpang di luar sopir. Kursi kosong dipilih otomatis. Tekan nomor kursi untuk berpindah. Jika penuh, pemain tetap menunggu. Penumpang lain masih simulasi lokal. Gunakan Turun ketika berhenti, Turun berikutnya saat berjalan, atau buka Bus 01 lagi untuk menentukan tujuan otomatis. Tanpa pilihan turun, bus terus berkeliling.

Urutan halte adalah Stasiun Welum, Griya Wetan, Taman Kali, Plaza Rasa, Griya Kulon, lalu kembali ke Stasiun Welum. Halte Bandara dan Bioskop belum dilayani rute ini. transit.js mengatur putaran, model dan halte. traffic.js mengatur antrean dan lampu. Halte Tugu telah dihapus karena tertutup pohon. transit.js juga mengatur alokasi kursi. passengers.js mengatur penumpang, sopir dan pose duduk. game.js mengatur kamera, denah kursi serta aksi naik dan turun.

Balai Kota serta Bioskop Welum menghadap barat. Bioskop memiliki dua area parkir dengan lima kendaraan dan satu petak kosong. RS Welum memiliki dua sayap bertingkat, atrium kaca, IGD dan helipad. Batas timur dan barat diperluas lima satuan per sisi untuk putaran bus.

Pos ronda berada di Griya Kulon dan Griya Wetan. Saat menunggu bus, avatar berjalan ke bawah atap halte. Gerakkan avatar untuk membatalkan.

Jam stasiun dan layar mengikuti simulasi secara bawaan. Klik jam untuk ganti fase. Untuk waktu server WIB, jalankan node build.mjs --serve lalu buka http://127.0.0.1:5186/?clock=server.

## Ekonomi lokal fase 1

Kerja → Dompet menampilkan saldo, energi, 100 aktivitas terbaru, inventaris dan Debug. Modal awal 500 KR dan satu bekal nasi per profil browser. Slip lama dan rekor hari ini diimpor sekali saat inisialisasi. Saldo mencakup modal dan tambahan debug, total gaji hanya menghitung pekerjaan. Belanja masih gratis selama sesi.

Mulai kerja memakai 10 energi termasuk jika dibatalkan. Pemulihan 10 per dua jam berjalan saat offline, maksimal 100. Bekal memberi 10 energi sekali sehari jika stok tersedia. Reset harian WIB mengosongkan rekor, total harian dan penanda makan, tanpa menambah stok. Debug mengubah data lokal secara nyata. Satu sesi aktif per profil, kedaluwarsa tiga menit setelah mulai bila tab ditutup. Gunakan browser dengan Web Locks dan penyimpanan lokal.

Sumber utama ada di economy.js, purse.js dan work.js. Furnitur dibaca dari hunian, pengaturan tetap di interior. Untuk multiplayer, pindahkan validasi hasil, waktu, saldo dan sesi ke server. Nonaktifkan kontrol debug publik dan jangan impor saldo lokal ke akun resmi. Uji dengan node scripts/check/check-economy.mjs, node scripts/preview/preview-wallet.cjs dan node scripts/preview/preview-work.cjs setelah node build.mjs.
