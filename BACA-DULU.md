# Republik Welum · Welakarta

Buka Republik-Welum.html di browser yang mendukung WebGL 2. Semua model dibangun dari geometri Three.js. File HTML sudah berisi pustaka, font, dan permainan. Tidak ada permintaan jaringan ke layanan eksternal.

## Avatar warga dan tokoh

Model pemain, warga kota, penumpang, barista dan pengendara menggunakan tiga GLB dari Avatar-Lab/models. Jalankan node build.mjs dari Welum untuk menyertakan model di Republik-Welum.html. Jika model atau preset berubah, jalankan node render-warga.cjs sebelum build untuk memperbarui 12 potret pelanggan warteg dan galeri warga.

citizens.js memetakan pilihan lama ke model baru. ID salon 8–19, baju toko 10–21 dan bawahan toko 6–9 tetap disediakan untuk pembelian sementara. Wajah khusus lima tokoh berada di Avatar-Lab/portraits.js dan tidak masuk pilihan pemain. Avatar-Lab/influencers.js digunakan bersama oleh kota dan pratinjau pembanding. Jalankan node check-remodel.cjs setelah build untuk menguji pilihan baru, penyimpanan dan gerak.

## Sawah Kulon

Dari Griya Kulon, ikuti jalan di antara kavling D2 dan D3 ke selatan, atau pilih Welakarta → Sawah Kulon. Ki Padi berada di persimpangan pematang dekat saung. Tujuh petak padi, dua saluran irigasi dan dua jembatan kayu mengelilingi jalur jalan kaki. Sawah Lor tetap ada di utara. Model berada di `sawah.js`. Jalankan `node preview-sawah.cjs` setelah build untuk [pratinjau sawah](Sawah-Kulon.jpg) dan [Ki Padi](Ki-Padi.jpg).

## Pekerjaan harian

Buka **Kerja** di atas Hunian, atau pilih saung Sawah Kulon, Warteg Karunia Baru, salah satu dari tiga restoran cepat saji, atau tombol Kerja di dalam kafe. Sesi terpisah di tab yang sama dimulai setelah menekan **Mulai kerja**. Selesaikan 90 detik untuk mencatat rekor. Keluar lebih awal membatalkan sesi. Semua pekerjaan bebas dimainkan ulang. Rekor harian per pekerjaan berlaku untuk satu browser dan berganti pukul 00.00 WIB mengikuti tanggal mulai sesi. Belum ada syarat kelulusan sekolah. Setiap sesi selesai menambah kredit lokal. Sesi yang dibatalkan tidak dibayar. Gaji minimum nol. Menu Kerja menampilkan pendapatan per pekerjaan hari ini dan sepanjang waktu.

Tarif per hasil dan penalti per kesalahan dalam kredit
- Petani mendapat 40 per petak dan kehilangan 5 setiap 24 putaran tanpa sambungan.
- Barista mendapat 24 per gelas dan kehilangan 6 per tuangan meleset.
- Pegawai warteg mendapat 15 per pelanggan dan kehilangan 5 per kesalahan urutan.
- Pegawai cepat saji mendapat 40 per burger lengkap dan kehilangan 3 jika salah bahan atau luput. Lapisan yang sudah benar tetap di nampan. Rekor burger dihitung terpisah dari rekor lama.

| Pekerjaan | Cara bermain | Target |
|---|---|---|
| [Petani](Kerja-farm.jpg) | Putar kanal hingga air sampai ke sawah | 3 petak |
| [Barista](Kerja-bar.jpg) | Tahan tombol tuang atau spasi hingga batas hijau untuk ketiga lapisan dengan kecepatan berbeda | 5 gelas |
| [Pegawai warteg](Kerja-warteg.jpg) | Pilih makanan dari kiri ke kanan. Jika salah, ulangi pesanan itu dari nasi | 8 pelanggan |
| [Pegawai cepat saji](Kerja-fast.jpg) | Susun 7–9 lapisan burger berurutan dengan menggeser nampan | 3 burger |

Keempat pekerjaan memiliki efek suara saat berhasil. Pelanggan warteg bereaksi terhadap pesanan dengan indikator kredit. Air mengalir menyusuri kanal yang tersambung sebelum petak sawah berganti.

## Kafe dan obrolan semeja

Klik bangunan atau panah Kopi Kulon, Kopi Lor, Kafe Sore, atau Kafe Langit. [Interior kafe](Kafe-Welum.jpg) dibuka di tab yang sama. Klik lantai atau gunakan WASD untuk berjalan. Klik meja A (2 kursi), B (4), atau C (6), lalu pilih kursi kosong. Angka di meja menunjukkan jumlah kursi terisi dan kapasitas.

Di panel Chat, tombol **Publik** mengubah tujuan pesan menjadi **Privat** saat duduk. Pesan privat hanya untuk pengunjung semeja. Pesan publik tetap diterima seluruh kafe yang sama. Berdiri mengembalikan tujuan pesan ke publik. Pengunjung dan chat terhubung antartab browser yang sama di origin yang sama. Belum ada server multiplayer.

Klik barista atau **Pesan minum** untuk berjalan ke konter dan memilih salah satu dari [delapan minuman gratis](Pesan-Kafe.jpg). Tekan **Minum** untuk menyesap sambil berdiri atau duduk. Pesanan baru menggantikan gelas lama. Keluar menghapus gelas dan mengembalikan avatar ke depan kafe.

## Welum FM 99.9

Pilih **Welakarta → Tepi Kali** untuk melihat [studio Welum FM](Studio-Welum-FM.jpg). Dari **Buku warga → Tokoh Welum → Dimas Frekuensi**, kamera menghadap [meja podcast di balik kaca](Podcast-Dimas.jpg). Papan ON AIR menyala sepanjang hari.

Radio digital menampilkan **99.9 Welum FM** bergerak bolak-balik tanpa judul lagu. Jika browser memblokir suara, klik kota atau tekan tombol keyboard. Setiap tiga lagu selesai, satu rekaman dipilih secara acak dengan peluang sama antara sapaan Dimas, [Panduan Welakarta versi 1](Dimas-Panduan.jpg) dan Dimas bersama Bapak Negara (Mikrofonnya Sudah Nyala versi 2). Semua siaran menampilkan karakter, nama pembicara dan tanda ON AIR tanpa transkrip. Buka **•••** untuk melihat hitungan, mengaktifkan atau menonaktifkan jeda, serta menguji rekaman tertentu atau pilihan acak. Uji manual tidak mengubah hitungan. Setelah siaran selesai, musik kembali ke posisi dan status putar sebelumnya.

## Tokoh Welum

Klik angka penduduk → **Tokoh Welum** untuk memilih lokasi tokoh. Klik model atau label berbintang saat kamera dekat untuk membaca sapaan berikutnya. Tombol **Jalan** mengembalikan kendali ke avatar pemain. Lima tokoh ini adalah NPC tetap dengan gerakan dan dua sapaan masing-masing. Mereka terpisah dari 38 avatar contoh dan hitungan populasi simulasi.

| Tokoh | Lokasi | Ciri khas |
| --- | --- | --- |
| Bapak Negara | Balai Kota | Peci bintang, selempang merah putih dan medali |
| Dimas Frekuensi | Welum FM di Tepi Kali | Headset berantena, mikrofon dan motif gelombang suara |
| Rara Rasa | Plaza Rasa | Pengulas jajanan dengan topi koki dan celemek tomat |
| Ki Padi | Sawah Kulon | Pekebun dengan caping bertunas, janggut putih dan bakul padi |
| Nila Jepret | Stasiun Welum | Fotografer berambut biru, baret berbintang dan kamera berlensa biru |

## Cara main

- Tekan **Enter** atau **Chat** untuk menulis di mode Jalan. Enter mengirim pesan, Esc menutup panel. Gelembung tampil selama 5 detik. Log sementara memuat hingga 40 pesan, masing-masing maksimal 120 karakter. Pesan warga lain hanya terlihat saat dekat dengan avatar, dalam radius 8 satuan.
- Chat antartab memakai BroadcastChannel pada browser dan asal halaman yang sama. Untuk mencoba, buka dua tab, pilih warga berbeda dan berjalan ke lokasi berdekatan. Komunikasi antartab hanya aktif di luar bus dan hunian. Belum ada chat lintas perangkat.


- Saat sesi kota baru dimulai, posisi awal diacak di jalur pejalan kaki di Plaza Rasa, Griya Wetan, Taman Kali, Kavling Wetan, Griya Kulon, Pos Polisi atau trotoar Tugu. Keluar dari hunian tetap mengembalikan avatar ke depan alamatnya.
- Dalam mode Jalan dan di hunian, tahan **Shift + WASD atau tombol panah** untuk berlari 65% lebih cepat. Lepas Shift untuk berjalan lagi. Kontrol lari di mobile belum ditambahkan.

- Tekan Welakarta untuk melihat 29 tujuan. Di mode Kota dan Tur, memilih lokasi memindahkan kamera ke sana. Di mode Jalan, avatar ikut berpindah. Ikon rumah kembali ke Simpang Tugu.
- Welum FM 99.9 menyala otomatis jika diizinkan browser. Jeda menghentikan pemutaran sementara dan bisu hanya mematikan suara. Daftar putar berulang otomatis.
- Ketuk hitung mundur untuk melihat dua jadwal. Pilih perjalanan untuk beralih ke lokasi kedatangan. Tab Berita memuat kabar redaksi fiktif dan kedatangan terkini tiap jenis kendaraan.


- Tekan Avatar untuk mengubah warga yang sedang dipilih. Han menjadi pilihan awal. Untuk mengganti warga, tekan angka penduduk lalu pilih nama.
- Seret pratinjau untuk memutar avatar. Coba Acak untuk membuat variasi, Atur ulang untuk memulihkan tampilan bawaan, atau tutup dengan tanda silang untuk membatalkan perubahan. Tekan Simpan avatar untuk menerapkan perubahan ke kota.
- Tampilan tersimpan per warga dalam penyimpanan lokal browser. Jika penyimpanan diblokir, perubahan hanya bertahan selama tab terbuka. File offline dan alamat server lokal dapat memakai penyimpanan yang berbeda. Cap dan simulasi kota masih dimulai ulang setelah pemuatan ulang halaman.

- Pilih Kota. Tahan tombol kiri mouse dan seret untuk menggeser kamera. Tahan tombol kanan dan seret untuk memutar atau memiringkannya. Gunakan roda mouse untuk zoom. WASD dan tombol panah juga dapat menggeser kamera. Di layar sentuh, seret satu jari untuk memutar dan cubit untuk zoom.
- Pilih Jalan untuk mengendalikan avatar pilihanmu. Setelah menggeser kamera dengan tombol kiri, gerakkan avatar atau tekan Jalan agar kamera kembali mengikuti avatar. Pakai WASD, tombol panah, atau joystick di layar sentuh. Tekan Q atau E untuk memutar kamera. Cap diperoleh dengan mendekati pintu stasiun, sisi depan air mancur, pintu Welum FM, gerobak angkringan, sisi selatan Tugu dan pintu bandara.
- Tekan angka penduduk untuk mencari serta memilih avatar lain. Pilih Tur untuk melihat enam tempat secara otomatis. Tekan ikon rumah atau Esc untuk kembali.
- Pencahayaan berubah setiap 70 detik waktu simulasi. Klik jam untuk mengganti lebih cepat.

## Mengembangkan versi lokal

Gunakan Node.js 24. Dari direktori hasil ekstrak, jalankan npm install sekali lalu npm start untuk membangun dan melayani halaman di http://127.0.0.1:5186/. Bila port sudah dipakai server versi ini, cukup jalankan npm run build dan muat ulang tab permainan.

| Berkas | Fungsi |
| --- | --- |
| engine.js | Geometri, instancing dan batas gerak |
| town.js | Bangunan, kanal, jembatan dan lanskap |
| welakarta.js | Wilayah, simpang, Tugu, toko, lahan serta bandara |
| housing.js | Griya Wetan, kos, apartemen dan taman |
| hub.js | Peta, berita, jadwal, pemutar audio dan gerak transportasi |
| city.css | Tampilan kontrol dan panel kota |
| check.mjs | Pengujian kamera, akses jalan, lalu lintas, titik kedatangan dan bundel audio |
| life.js | Warga chibi, penyeberangan dan kereta |
| roads.js | Jalan raya empat lajur, marka, perlintasan dan lampu lalu lintas |
| traffic.js | Mobil, angkot, taksi, motor, arus dua arah dan antrean |
| wardrobe.js | Katalog pilihan, kombinasi dan penyimpanan lokal |
| avatar.js | Bentuk tubuh, ekspresi, pakaian dan animasi |
| studio.js | Antarmuka editor dan pratinjau |
| camera.js | Kontrol seret mouse dan gestur sentuh |
| game.js | Kamera, siklus waktu, input dan simulasi cap |
| index.html dan style.css | Antarmuka sumber |
| build.mjs | Bundel HTML dan server lokal |

## Lingkup

Welakarta adalah kota pertama. Jalan utama di Simpang Tugu punya empat lajur dengan arus kiri. Sebanyak 32 kendaraan reguler dan satu Bus 01 tersebar di dua jalan utama. Mobil dan motor berbagi kedua lajur searah. Kendaraan berganti secara acak di ujung lajur tetap, mengantre, dan bergantian melintas. Belum ada tumbukan fisik dengan avatar pemain. Area jelajah berukuran 186 × 132 satuan. Gunakan penyeberangan rel di utara Tugu atau di jalan ke bandara. Jalan melintasi kali di tiga tempat. Padang Kidul memiliki bioskop dan halte. Pilih Tanah Wetan untuk melihat delapan rumah level 1, Kos Melati dan Apartemen Surya.

Ada 38 avatar contoh dan 48 warga pasif saat sesi dimulai. KA Mampir membawa lima orang pada detik ke-24 dan Welum Air membawa delapan orang pada detik ke-69. Keduanya berulang setiap 90 detik simulasi. Warga baru masuk hitungan penduduk tanpa mendapat avatar. Berita kedatangan memakai waktu lokal perangkat. Simulasi dijeda ketika studio dibuka atau tab tidak aktif. Belum ada sinkronisasi Instagram, TikTok, KTW nyata atau server bersama. Rute warga sederhana sehingga mereka terkadang berpapasan terlalu dekat.

Untuk menambah lagu, masukkan MP3 bernama Track_15.mp3 dan seterusnya ke folder audio lalu jalankan npm run build. Jalankan node check.mjs untuk memeriksa hasil build. Jalankan node welum-pilot.mjs untuk simulasi antrean terpisah. Lihat KONTEKS-WELUM.md untuk status proyek dan rencana pengembangan.

Lisensi Three.js dan Fredoka disertakan di akhir HTML hasil build.

## Peta pilihan hunian level 1

Tekan Hunian untuk memilih alamat pertama atau Hunian → Pindah hunian untuk mengganti alamat. Pilih kawasan di bawah layar. Ketuk petak kosong di Kavling Wetan (8) atau Griya Kulon (4) dan pilih desain. Di Griya Wetan atau Taman Kali, ketuk kos atau apartemen dan pilih nomor yang tersedia. Gedung penuh dan petak terisi tidak bisa dipilih. Jumlah kosong dihitung secara lokal di browser.

## Panah akses dan pindah hunian

Panah kuning di pintu membuka Salon Ayu, Toko Baju, Aksesori, dan Batik Lurik. Panah hijau membuka menu hunian sendiri. Panah ikut bergerak dengan kamera dan bisa langsung ditekan.

Pilih Hunian → Pindah hunian, pilih tujuan, lalu tinjau alamat sebelum mengonfirmasi. Batal mempertahankan alamat dan tata letak sekarang. Setelah konfirmasi, rumah lama dihapus dari kavling atau unit lama dilepas. Pemain muncul di depan hunian baru di tab yang sama. Semua furnitur, termasuk barang yang sebelumnya di Gudang, tersedia di Gudang hunian baru. Ruangan mulai kosong dan pemain dapat menata ulang barang yang muat. Satu profil browser hanya memiliki satu hunian aktif.

## Hunian warga dan aliran kali

Buka Hunian di atas tombol kembali ke Tugu. Satu profil browser memiliki satu hunian level 1, tersimpan di localStorage dengan kunci welum.hunian.v1. Mengganti avatar tidak menambah alamat. Klik Hunian atau bangunan yang ditempati lalu Masuk untuk memuat interior di tab yang sama. Ketuk lantai atau pakai WASD dan tombol panah. Keluar memuat kembali kota di depan hunian. scenes.js mengganti dokumen di tab yang sama dan melepas renderer WebGL. Selama perpindahan, history.state membawa data avatar, pakaian sementara, cap dan jam simulasi. Kavling Wetan B1–B8 dan Kulon D1–D4 hanya untuk rumah level 1. Kos Melati, Kenanga dan Anggrek masing-masing menyediakan 20 kamar (total 60). Apartemen Surya, Aruna dan Nila masing-masing menyediakan 50 unit (total 150). Dua tujuan peta tambahan adalah Kavling Wetan dan Taman Kali.

residences.js menangani pilihan dan ketersediaan. housing.js membangun rumah di petak terpilih. river.js menganimasikan dua lapisan arus air. Lampu lalu lintas berada di Simpang Tugu. Di zebra cross stasiun kendaraan memberi jalan kepada penyeberang. Interior dibangun di interior.js. Geser untuk memutar kamera atau gunakan Q/E. Ketuk perabot untuk berinteraksi, atau gunakan Edit ruangan dan Gudang. Tata letak disimpan per alamat di localStorage (welum.room.v1.<alamat> dengan akhiran ID setelah pindah). Perabot dekoratif dapat dipindahkan dan disimpan. Kursi, sofa, kasur, lemari, dan dapur memiliki aksi. Lemari membuka tab Busana di Studio Warga dan mempertahankan tampilan saat kembali ke kota. Jalankan node check-room.cjs untuk menguji mode edit, penyimpanan dan interaksi. Jalankan node check-floor.mjs untuk jalur dan node check-homes.cjs untuk menguji ketiga pilihan di profil Chrome terpisah serta mengambil pratinjau.

## Stasiun dan ruang sosial

Pintu utama Stasiun Welum menghadap jalan di kanan Tugu. Jalur kecil di depan stasiun dipakai bergantian oleh taksi dan mobil pribadi. Penumpang simulasi menghampiri kendaraan yang berhenti. Penitipan sepeda berada di samping loket. Peron tetap di utara rel, KA Mampir berhenti dari detik 24 hingga 34 setiap 90 detik. Plaza Rasa berdiri terpisah di kanan bawah Tugu, dengan tiga toko di plaza-shops.js. Salon Ayu berciri gunting dan cermin, toko baju memiliki atap pelana dan manekin, sedangkan toko aksesori menyerupai kotak perhiasan. Satu-satunya pedagang kaki lima di Plaza Rasa adalah **Es Teh Lokal** di sisi timur. Bekas gerobak sate dan bakso di barat sudah menjadi jalur pejalan kaki. Angkringan di luar plaza tetap ada. Pos polisi berada di dekat gerbang Griya Kulon, sebelah kiri Tugu, dengan delapan rumah dan empat kavling pilihan. Papan harga Es Teh Lokal bersifat visual. Kios belum melayani pembelian. Chat sekitar tersedia di plaza. Pegunungan sudah dihapus. Garis putus-putus menandai batas perluasan kota.

forecourt.js mengatur kawasan stasiun. cycles.js membuat becak dan sepeda untuk lalu lintas. life.js menambahkan 20 rute dan avatar dengan ID 18–37. Gunakan node preview-station.cjs untuk pratinjau stasiun dan node preview-cycles.cjs untuk kamera uji kendaraan.

## Fasilitas dan bandara

civic.js membangun SD Negeri Welakarta 01, RS Welum, Balai Kota, Bioskop Welum, tiga kafe, tiga restoran, tujuh halte termasuk Stasiun Welum (lima aktif untuk Bus 01), empat baliho iklan sementara, baliho penyambutan dan dua PLTA dengan kincir bergerak. Bangunan baru masih berupa eksterior.

airport.js dan flight.js mengatur terminal, parkiran dan dua pesawat. Saat awal sesi keduanya parkir. Mereka bergantian mundur, lepas landas, mendarat dan bergerak ke gerbang A1 atau B2. Populasi bertambah ketika pesawat berhenti di gerbang (detik ke-69, lalu setiap 90 detik). Setiap pesawat memiliki siklus 180 detik. Jalankan node preview-city.cjs untuk pratinjau fasilitas dan node preview-flight.cjs untuk rangkaian gambar pendaratan.

## Bus 01 dan bangunan di jalan barat

Pilih Bus 01 atau tekan B. Pilih satu dari lima halte untuk membawa avatar ke sana dan naik otomatis saat bus tiba. Dalam mode Jalan, dekati halte dan gunakan Tunggu bus atau Naik bus. Kamera mengikuti kendaraan. Bus memuat delapan penumpang di luar sopir. Kursi kosong dipilih otomatis. Tekan nomor kursi untuk berpindah. Jika penuh, pemain tetap menunggu. Penumpang lain masih simulasi lokal. Gunakan Turun ketika berhenti, Turun berikutnya saat berjalan, atau buka Bus 01 lagi untuk menentukan tujuan otomatis. Tanpa pilihan turun, bus terus berkeliling.

Urutan halte adalah Stasiun Welum, Griya Wetan, Taman Kali, Plaza Rasa, Griya Kulon, lalu kembali ke Stasiun Welum. Halte Bandara dan Bioskop belum dilayani rute ini. transit.js mengatur putaran, model dan halte. traffic.js mengatur antrean dan lampu. Halte Tugu telah dihapus karena tertutup pohon. transit.js juga mengatur alokasi kursi. passengers.js mengatur penumpang, sopir dan pose duduk. game.js mengatur kamera, denah kursi serta aksi naik dan turun.

Balai Kota serta Bioskop Welum menghadap barat. Bioskop memiliki dua area parkir dengan lima kendaraan dan satu petak kosong. RS Welum memiliki dua sayap bertingkat, atrium kaca, IGD dan helipad. Batas timur dan barat diperluas lima satuan per sisi untuk putaran bus.

Pos ronda berada di Griya Kulon dan Griya Wetan. Saat menunggu bus, avatar berjalan ke bawah atap halte. Gerakkan avatar untuk membatalkan.

Jam stasiun dan layar mengikuti simulasi secara bawaan. Klik jam untuk ganti fase. Untuk waktu server WIB, jalankan node build.mjs --serve lalu buka http://127.0.0.1:5186/?clock=server.
