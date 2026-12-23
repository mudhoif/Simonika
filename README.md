[README.md](https://github.com/user-attachments/files/36745220/README.md)
# SIMONIKA Terpadu

**Sistem Monitoring Kinerja, Akademik, Administrasi & Kesiswaan Islami** — SMA Muhammadiyah Pangandaran · versi 1.7.1

Aplikasi web (PWA) untuk seluruh warga sekolah: pimpinan, guru, BK, tata usaha, bendahara, siswa, dan orang tua. Frontend statis di **GitHub Pages**, backend **Google Apps Script** sebagai REST API JSON murni, data di **4 Google Spreadsheet** dan berkas di **Google Drive**.

| | |
|---|---|
| Panduan pasang (langkah demi langkah) | [`docs/PANDUAN-INSTALASI.md`](docs/PANDUAN-INSTALASI.md) |
| Tangkapan layar | [`docs/tangkapan/`](docs/tangkapan/) (79–87 dari versi 1.7.1, 01 dan 73–78 dari versi 1.7.0. Gambar 02–72 dibuat pada versi sebelumnya dengan data contoh, sehingga masih memperlihatkan pita *Mode demo* yang kini sudah tidak ada) |

---

## Modul

| Modul | Isi utama | Peran |
|---|---|---|
| Dashboard | KPI per peran, grafik kehadiran, hadits/hikmah harian, panel cakupan akun | semua |
| **Pengumuman** | Sub-menu **Untuk Semua**, **Untuk Guru**, **Untuk Siswa** (+ Kelola & Arsip); jenis **Akademik / Non-akademik**; sifat **Biasa** (hijau), **Penting** (emas), **Sangat Penting** (merah, berdenyut, paling atas); jadwal tayang, draf, pratinjau warna, WA opsional untuk penting & sangat penting | semua; kelola SA, KS, WK |
| Absen & Setting Lokasi | 6 sub-menu: **Rekam Kehadiran Mandiri** (GPS + geofence, opsional QR lokasi) · **Izin / Sakit / Dinas Luar & Tugas Kelas** · **Monitoring Harian** jam masuk/pulang & keterlambatan · **Rekap % Kehadiran & Keterlambatan** (standar minimal 75%, rentang tanggal bebas atau satu bulan penuh untuk gaji, cetak & Excel) · **Hari Libur Rutin & Tanggal Merah** · **Lokasi & Jam Kerja** | pegawai, pimpinan, SA/TU |
| Scan QR | Kartu QR pelajar (`SMNS.<NIS>.<hmac>`), presensi datang, QR sesi KBM berputar | SA, GR, TU, SW |
| E-Kinerja (SKP) | Target & realisasi, bukti, **penilaian & validasi oleh pimpinan** (Kepala Sekolah, Wakasek, Pengawas, Yayasan; tidak bisa menilai SKP sendiri), supervisi; **Kurva Capaian SKP** (kurva sinusoidal seluruh guru & TU, satu warna per indikator, matriks sudah/belum, cetak & Excel) | pegawai, pimpinan |
| Jurnal Mengajar (KBM) | Buka/tutup sesi, presensi per mapel, validasi Wakasek Kurikulum; **Presensi Siswa Manual** H/I/S/A untuk siswa tanpa HP (daftar dari Data Siswa) + **Matriks Rekap Bulanan** | GR, WK, SA |
| Kelas Belajar (LMS) · **Studio Guru** · **Tugas** | Video berepisode (unggah banyak video sekaligus ke Drive atau episode YouTube massal), dokumen pembelajaran PDF/Word/PowerPoint yang bisa dibuka langsung atau diunduh siswa, urutkan episode, draf → terbit, progres per siswa, supervisi. **Tugas** dengan instruksi, lampiran, waktu mulai & batas akhir (tanggal + jam), boleh/tidak terlambat; siswa mengumpulkan jawaban/berkas/tautan; guru menilai 0–100 + komentar atau mengembalikan untuk revisi; **nilai otomatis masuk Asesmen → Penilaian**. Guru yang berhalangan hadir memberi tugas lewat **Ajuan Ketidakhadiran + Titip Kelas** (tugas langsung muncul di kelas yang ditinggal) | GR, SW, OT, pimpinan |
| Kartu Kendali Mutu · **Rata-rata per Aspek** | Supervisi per aspek oleh Kepala Sekolah, Wakasek, Pengawas, atau Yayasan. Sub-menu **Rata-rata per Aspek**: kurva sinusoidal tiap aspek (warna berbeda) per bulan/semester untuk Siswa, Kelas, Guru, dan Sekolah, sehingga naik-turunnya mutu terlihat; Excel & cetak | pimpinan, GR; tren: SA, KS, KY, PP, Wakasek Kurikulum |
| Data Siswa | Buku induk, impor Excel (upsert NIS), mutasi/kelulusan, kartu QR, akun massal | SA, TU, WK, GR |
| Presensi Siswa KBM · Rekap KBM | Rekap H/I/S/A, rekap per kelas/mapel | sesuai peran |
| **Asesmen, CBT & Laporan** | Bank soal (PG, PG kompleks, benar-salah, isian, uraian; impor Excel), ujian CBT berwaktu dengan acak soal/opsi & token, **pengaman anti-mencontek** (alarm suara per pelanggaran, layar penuh, kunci otomatis, Pantau Langsung untuk pengawas), koreksi otomatis + uraian manual, analisis butir, perkembangan per siswa & per kelas, rapor perkembangan yang mudah dipahami orang tua. Dikelola oleh semua yang tercatat di Penugasan Mengajar (Guru, Wakasek, Kepala Sekolah, …) | GR, WK, KS, SW, OT |
| Kedisiplinan & **Surat Perjanjian** | Poin pelanggaran, SP 1–3 otomatis, persetujuan KS, PDF ber-QR verifikasi publik. **Kelola Jenis & Poin** (tambah, ubah, hapus, nonaktifkan) oleh Super Admin, guru BK, dan Wakasek Kesiswaan. **Poin otomatis 5** bila siswa terlambat datang 3× dalam satu pekan (Senin–Minggu), dengan rekap pekanan dan pembatalan beralasan | KS, BK, Kesiswaan, SW, OT |
| Anti-Bullying | Laporan anonim (identitas pelapor terenkripsi AES), kode tiket, tindak lanjut BK, keputusan KS | SW, BK, Kesiswaan, KS |
| **Konseling BK** | **Sesi Konsultasi** dari siswa dan orang tua lewat sistem (percakapan, jadwal, tempat, tutup sesi), **Home Visit** (rencana, hasil, kesepakatan, berita acara), **Bakat & Minat** (angket siswa, rencana jurusan kelas XI & kuliah, rekomendasi BK), **Kumpulan Berkas**: surat panggilan orang tua, berita acara home visit, SP 1/2/3, pemilihan jurusan X → XI, pemilihan jurusan kuliah, surat perjanjian; catatan konseling | BK, SW, OT, KS |
| **Al-Qur'anku Digital** | Mushaf 30 juz (per surah/juz/rentang ayat), murottal 6 qori (**tetap berbunyi saat pindah menu**: pemutar mini di bawah layar + kontrol di layar kunci HP), Latin & terjemah Kemenag, tafsir (Kemenag, Ibnu Katsir Arab/Inggris, As-Sa'di, Jalalayn), warna tajwid, mode hafalan & muroja'ah, tasmi' (rekam suara sendiri), penanda tadarus harian; **Pantauan Tadarus** guru & tendik untuk pimpinan; setoran tilawah/hafalan siswa | semua peran |
| Portofolio Inovasi · **Berkasku** | Inovasi guru + penilaian. Berkasku punya 3 sub-menu, **Berkas Guru**, **Berkas TU**, dan **Berkas Sekolah**, yang tampil sesuai peran akun; setiap pengguna menyimpan berkas penting cukup dengan **tautan Google Drive** (tidak mengunggah ke server), bisa dibagikan ke sesama guru, dan ditandai untuk akreditasi | pegawai, PP |
| **Infak & Pembayaran** | Tagihan bulanan multi-bulan, potongan/beasiswa, 1 bukti untuk banyak tagihan, verifikasi 1 klik, kwitansi PDF ber-QR HMAC, pengingat H-3/H-0 | Bendahara/TU, OT, SW, pimpinan |
| **Notifikasi WA & CRM** | Antrean WA (Fonnte) + email non-blocking, matriks kejadian, blast ber-batch & jeda, CRM kontak (validasi nomor, opt-out) | SA, KS, TU |
| Ulang Tahun | Sub-menu **Guru & Tendik** dan **Peserta Didik**: kartu urut milad terdekat, usia ke berapa, lama pengabdian (TMT) / lama belajar, pilihan untaian doa yang bervariasi, kirim WA satu-satu atau massal | SA, KS, TU |
| Admin | Akun (massal, reset sandi, impersonate tercatat), audit log, riwayat login, konfigurasi, **logo & ikon pintasan (ganti/hapus)**, reset data tahunan | SA |

Peran: **SA** Super Admin · **KS** Kepala Sekolah · **WK** Wakil Kepala Sekolah (bidang Kurikulum / Kesiswaan / Sarpras / Humas / ISMUBA) · **KY** Yayasan · **PP** Pengawas Sekolah · **GR** Guru (sub-peran GURU/BK/WALI/KESISWAAN) · **TU** Tata Usaha · **SW** Siswa · **OT** Orang Tua/Wali. Satu akun boleh merangkap beberapa peran (mis. Wakasek + Guru). Hak akses diperiksa di server untuk setiap aksi.

| Jabatan di Data Guru & Tendik | Peran akun | Yang bisa dilakukan |
|---|---|---|
| Kepala Sekolah | KS (+ GR bila mengajar) | Dashboard eksekutif, menilai & memvalidasi SKP/Inovasi, supervisi, kendali mutu, keputusan SP & bullying |
| Wakasek Kurikulum | WK + KURIKULUM (+ GR) | Seperti pimpinan, plus validasi Jurnal KBM, kelas/mapel/penugasan, libur KBM |
| Wakasek Kesiswaan | WK + KESISWAAN (+ GR) | Seperti pimpinan, plus kedisiplinan, jenis & poin pelanggaran, usulan SP, laporan bullying |
| Wakasek Sarpras / Humas / ISMUBA | WK + bidangnya (+ GR) | Seperti pimpinan (penilai SKP, supervisi, kendali mutu) |
| Pengawas Sekolah | PP | Membuka & menilai SKP/Inovasi, supervisi, kendali mutu, berkas akreditasi |
| Ketua / Pengurus Yayasan (BPH) | KY | Membuka & menilai SKP/Inovasi, supervisi, kendali mutu, pemantauan |
| Guru mapel / BK / wali kelas | GR + GURU/BK/WALI | Sesuai tugas guru |
| Staf TU, bendahara, operator | TU | Administrasi, infak |

---

## Yang baru di 1.7.1

1. **Guru dan Wakasek yang mengampu mapel kini bisa menambah, mengubah, dan menghapus di menu *Asesmen, CBT & Laporan* dan *Kelas Belajar*.**
   - **Penyebab sebelumnya:** tombol kelola dan izin server hanya dibuka untuk akun yang peran aktifnya *Guru* (GR). Akun Wakasek (peran aktif WK) dan pimpinan lain yang mengajar hanya bisa melihat. Akun guru yang NIP atau tahun ajarannya di *Penugasan Mengajar* ditulis sedikit berbeda (spasi, apostrof, "2026-2027") juga tidak mendapat tombol apa pun.
   - Sekarang semua pegawai yang tercatat di **Penugasan Mengajar** (Guru, Wakasek, Kepala Sekolah, dan lainnya) dapat:
     - **Penilaian:** *Input Nilai*, ubah, hapus.
     - **Bank Soal:** tambah, ubah, hapus, impor Excel, salin soal.
     - **Ujian CBT:** *Ujian Baru*, ubah, hapus, buka/tutup, koreksi uraian, reset peserta, terbitkan nilai ke Penilaian.
     - **Kelas Belajar:** buat, ubah, hapus, episode video, dokumen materi.
     - **Tugas:** beri, ubah, hapus, nilai.
   - Batasnya tetap: hanya kelas × mapel yang tercatat di penugasannya, dan hanya milik sendiri. Super Admin tetap bisa semua.
   - **Pencocokan Penugasan Mengajar lebih toleran:** NIP berspasi (`19830218 202202 1 003`), NIP yang diawali apostrof dari Google Sheets, dan tahun ajaran `2026-2027` / `2026 / 2027` kini dianggap sama dengan TA aktif `2026/2027`.
   - Bila akun pengajar belum tercatat di Penugasan Mengajar TA aktif, halaman Asesmen dan Kelas Belajar kini menampilkan kotak kuning berisi NIP akun, TA aktif, TA lain yang tercatat, dan cara memperbaikinya (*Data Kelas & Mapel → Penugasan Mengajar*), bukan lagi tombol yang hilang tanpa alasan.
2. **Kartu Kendali Mutu → sub-menu baru *Rata-rata per Aspek*** (Super Admin, Kepala Sekolah, Yayasan, Pengawas, Wakasek Kurikulum).
   - Empat tingkat: **Sekolah**, **Guru** (semua guru atau per guru), **Kelas**, dan **Siswa**.
   - **Kurva sinusoidal** (garis halus) per **bulan** tahun ajaran atau per **semester**, satu sumbu 0–100. Setiap aspek punya **warna berbeda**. Klik kotak warna untuk menyembunyikan kurva; arahkan kursor ke sebuah periode untuk melihat angka semua aspek beserta tanda ▲ naik / ▼ turun.
   - Ringkasan di atas: **indeks mutu** periode terakhir dan perubahannya, jumlah aspek **naik / turun**, serta aspek tertinggi dan terendah.
   - Tabel aspek × periode dengan rata-rata dan perubahan terakhir. Tersedia **Excel** dan **Cetak** berkop (lanskap, dengan tanda tangan Kepala Sekolah).
   - **Aspek guru:** 6 aspek Kartu Kendali Mutu (skor supervisi pimpinan).
   - **Aspek siswa** dihitung otomatis dari data yang sudah ada, tanpa input tambahan:
     - *Nilai Akademik*: rata-rata nilai Penilaian.
     - *Kehadiran KBM*: Hadir ÷ (Hadir + Izin + Sakit + Alpa) presensi mapel.
     - *Ketepatan Datang*: datang tepat waktu ÷ seluruh kedatangan di gerbang.
     - *Kedisiplinan*: 100 − poin pelanggaran pada periode itu.
     - *Penyelesaian Tugas*: tugas Kelas Belajar yang dikumpulkan ÷ tugas yang jatuh tempo.
     - *Al-Qur'an*: hari bertilawah/hafalan di Al-Qur'anku ÷ hari efektif KBM.
   - Kelas = rata-rata siswanya; Sekolah = rata-rata seluruh guru dan seluruh siswa aktif. Periode tanpa data dibiarkan kosong (bukan 0), sehingga fitur yang belum dipakai sekolah tidak terbaca sebagai penurunan mutu.

Tangkapan layar: `docs/tangkapan/79-asesmen-wakasek-penilaian.jpg` sampai `87-kendali-mutu-tren-gelap.jpg`.

Memperbarui dari 1.7.0: tempel ulang **`Logika.gs`** dan **`Kode.gs`**, deploy versi baru, lalu kirim ulang folder `frontend` (lihat *Memperbarui dari 1.7.0 ke 1.7.1* di panduan instalasi). Tidak ada tab spreadsheet baru.

## Yang baru di 1.7.0

1. **Jurnal Mengajar (KBM) untuk Wakasek yang juga guru mapel.** Wakasek, Kepala Sekolah, dan pegawai lain yang tercatat di *Penugasan Mengajar* kini mendapat sub-menu guru lengkap: **Buat Sesi KBM & QR**, **Presensi Siswa Manual**, dan **Matriks Rekap**. Mereka bisa mempresensi siswa saat mengajar seperti guru biasa. Hak lihat sebagai pimpinan tetap ada, dan kelas milik guru lain tetap tidak bisa diubah.
   - **Matriks Rekap** kini bisa dicetak *per bulan* atau *dari tanggal … sampai tanggal …* (maksimal 186 hari), dengan pilihan cepat *Minggu ini / Bulan ini / 30 hari terakhir / Semester berjalan*. Kelas yang diajar sendiri tampil paling atas.
2. **Deteksi & proteksi Fake GPS saat absen.** Setiap absen masuk/pulang dinilai dari 3–5 sampel GPS perangkat:
   - *Indikator kuat* (satu saja → ditolak): akurasi 0 m, koordinat persis sama dengan titik sekolah (hasil salin koordinat), koordinat identik ±1 cm dengan absen lain, lompatan lokasi mustahil (mis. 15 km dalam 2 menit).
   - *Indikator lemah* (dijumlah, skor ≥ 3 → ditolak): sampel identik tanpa getaran sinyal, koordinat terlalu bulat, akurasi bulat sangat kecil, tanpa data ketinggian.
   - Absen **ditolak otomatis** dan pegawai melihat cara memperbaikinya. Kejadian dicatat di tab baru **Absen & Setting Lokasi → Deteksi Fake GPS** (khusus Super Admin, lengkap dengan lencana jumlah) dan dilaporkan ke **WA Super Admin**. Dari tabel, Super Admin bisa langsung **Peringatkan via WA** pegawai tersebut, menandai **Aman** (bila salah deteksi, wajib alasan), atau **Abaikan**.
   - Mode dapat diatur: *Tolak absen + laporkan* (bawaan), *Terima absen, tetap laporkan*, atau *Nonaktifkan deteksi*. Nomor WA penerima laporan juga bisa diisi.
3. **Lebih cepat, nyaris tanpa layar memuat.**
   - Setelah masuk, data **semua menu milik peran** diambil di latar, maksimal 10 aksi per panggilan GAS, sehingga pindah menu dan pindah tab tampil seketika (diukur 7–74 ms, tanpa panggilan server).
   - Membuka ulang aplikasi/PWA langsung menampilkan menu dari salinan terakhir di perangkat, lalu menyegarkan diam-diam dalam **satu** panggilan.
   - Kembali ke aplikasi setelah lebih dari 1 menit di latar menyegarkan halaman tanpa layar memuat.
   - Mode Hemat Data / 2G otomatis tidak melakukan prefetch besar.
4. **Halaman masuk baru** sesuai desain unggahan: foto depan SMA Muhammadiyah Pangandaran layar penuh, **logo aplikasi besar** dengan tulisan *SIMONIKA MUHAKU* di kiri atas, dan kartu *Masuk* putih di kanan. Kartu berisi Nama pengguna, Kata sandi (+ TAMPILKAN), *Ingat saya*, *Lupa kata sandi?*, tombol Masuk, tautan **Verifikasi dokumen (SP/Kwitansi)** dan **Lupa sandi? Hubungi admin TU.**, serta baris *Versi Aplikasi V.1.7.0 · Design, @Mudhoif Eli Sugendi*. Tombol *Masuk dengan cara lain* ditiadakan.
   - **Foto "hidup":** zoom lambat, paralaks mengikuti kursor/kemiringan HP, awan berarak (hanya di area langit), burung melintas, kilau cahaya, serta orang dan motor yang sesekali lewat dekat kamera (buram seperti di luar fokus).
   - Animasi berhenti sendiri bila pengguna memilih *kurangi gerakan* atau Hemat Data.
   - **Video nyata (opsional):** taruh berkas `frontend/img/masuk-latar.mp4` (10–20 detik, ≤ 4 MB, tanpa suara), lalu jalankan `node tools/build.js`. Video otomatis menggantikan foto.
   - *Ingat saya* tidak dicentang → sesi berakhir saat tab/peramban ditutup. Dicentang → tetap masuk dan nama pengguna diingat.
   - Di HP, foto tampil di atas dan kartu menjadi lembar bawah. Mode gelap didukung.
   - Nomor versi di kartu diambil otomatis dari `APP_VERSION` di `backend/Kode.gs` saat `node tools/build.js` dijalankan.
5. **Logo di Profil Lembaga.** Kartu baru **Logo Sekolah & Aplikasi** berisi dua logo terpisah:
   - **Logo Sekolah**: dipakai di kop surat, SP, kwitansi, buku induk, laporan, dan kartu ID. Dapat diunggah Super Admin, Kepala Sekolah, atau TU. Bila belum diunggah, kop memakai logo aplikasi seperti sebelumnya.
   - **Logo Aplikasi SIMONIKA**: dipakai di halaman masuk, menu samping, ikon aplikasi di HP/laptop, dan tab peramban. Hanya Super Admin. Logo berbentuk ikon penuh (seperti badge SIMONIKA) dipakai apa adanya. Logo bundar atau transparan otomatis diberi latar hijau, dan bisa diatur lewat *Warna & bentuk ikon*.
6. **Cek keaslian dokumen tanpa login** di alamat `…/#/verifikasi` (tautan *Verifikasi dokumen* di halaman masuk). Orang tua, siswa, atau pihak lain memilih **SP / Kwitansi / Kartu ID**, lalu memindai QR dengan kamera HP atau mengetik kode di bawah QR. Tautan lengkap dari WhatsApp sekolah juga bisa ditempel. Nomor kwitansi tanpa kode ditolak dengan petunjuk, dan nama siswa disamarkan (mis. `R*** S***`).
7. **Mode demo dihapus** demi keamanan, privasi, dan kesan profesional. Panel akun contoh dan sandi bersama `demo1234` tidak ada lagi di halaman masuk, dan tulisan *Mode Demo* tidak pernah muncul. Bila `js/config.js` belum berisi alamat server, aplikasi menampilkan petunjuk *Aplikasi belum terhubung ke server*, bukan data fiktif.
   - Kode logika server (`js/logika/`, `js/logika.bundle.js`) dan adaptor demo (`js/demo.js`) **tidak lagi ikut folder `frontend`**, sehingga tidak terbit di GitHub Pages. Sumber logika pindah ke `src/logika/`, dan adaptor uji ke `tests/lib/`.
   - **Wajib saat memperbarui:** hapus ketiga berkas/folder lama itu dari repository GitHub Anda (lihat *Memperbarui dari 1.6.0 ke 1.7.0* di panduan instalasi).

Tangkapan layar: `docs/tangkapan/68-kbm-wakasek-jurnal.jpg` sampai `78-profil-lembaga-logo.jpg`.

Sudah memasang paket 1.7.0 versi awal? Cukup tempel ulang `Logika.gs`, deploy versi baru, dan kirim ulang folder `frontend` (semua berkas lain backend tidak berubah).

Setelah memperbarui, cukup deploy versi baru Apps Script. Tab `Deteksi_GPS` dibuat otomatis saat pertama dipakai (boleh juga jalankan `setupAppEnvironment` sekali). Lihat *Memperbarui dari 1.6.0 ke 1.7.0* di `docs/PANDUAN-INSTALASI.md`.

## Yang baru di 1.6.0

1. **Berkasku → Berkas Surat** (Kepala TU & staf TU; Kepala Sekolah dan Super Admin juga dapat membuka). Berisi 14 template surat yang langsung dicetak berkop sekolah, dengan nomor agenda otomatis dan arsip yang bisa dicetak ulang atau dipakai lagi.
   - *Surat resmi & administrasi sekolah:* Surat Keputusan (panitia, pembagian tugas mengajar, aturan internal, lengkap dengan lampiran), Surat Tugas & SPPD, Undangan (rapat guru, OSIS, orang tua/wali), Pemberitahuan & Edaran, Permohonan, Peminjaman, Pengantar & Balasan, Mandat & Perjanjian Kerja, Laporan & Keuangan (kegiatan, LPJ anggaran, SPP/DSP).
   - *Keperluan siswa & orang tua:* Surat Keterangan (siswa aktif, berkelakuan baik, pindah sekolah), Dispensasi, Rekomendasi, Pernyataan (tanpa nomor), dan Izin Tidak Masuk (**tanpa kop dan tanpa nomor**, ditandatangani orang tua/wali).
   - Data siswa/pegawai diisi otomatis dari Data Siswa dan Data Guru & Tendik.
2. **Pengawas memberi nilai & catatan administrasi guru.** Hasil verifikasi berkas administrasi pembelajaran (nilai + catatan) masuk ke E-Kinerja dan SKP guru.
3. **E-Kinerja → Supervisi**, tiga tahap:
   - *Sebelum:* guru mengisi tautan 12 berkas administrasi (10 wajib), lalu pengawas/kepala sekolah memverifikasi per berkas (Sesuai/Kurang) dan memberi nilai administrasi.
   - *Proses:* hanya guru yang administrasinya **lengkap & terverifikasi** dapat dijadwalkan. Guru menerima **pengumuman supervisi** (tanggal, jam, tempat, kelas, mapel, supervisor).
   - *Penilaian:* instrumen 13 butir skor 1–4, nilai akhir & predikat, catatan dan tindak lanjut. Guru yang selesai disupervisi mendapat **SK (Surat Keterangan) Telah Melaksanakan Supervisi Akademik**, bernomor agenda TU dan ditandatangani Kepala Sekolah.
4. **Infak & Pembayaran** kini punya lima sub-menu:
   - *Jenis Pembayaran:* katalog seragam, atribut sekolah, buku & LKS, kegiatan, administrasi, dll., lengkap dengan harga, satuan, dan ukuran/varian. **Hanya Kepala TU (dan Super Admin)** yang dapat menambah, mengubah, dan menghapus. Item yang pernah dibeli tidak bisa dihapus, tetapi bisa dinonaktifkan.
   - *Daftar Tagihan:* tagihan infak bulanan, sekali bayar, dan pembelian.
   - *Pembayaran Mandiri:* loket TU melayani infak dan aneka pembelian dalam satu keranjang. Pembayaran tunai menampilkan kembalian, lalu kwitansi **bernomor seri** langsung terbit dan bisa dicetak atau **dikirim ke WhatsApp** orang tua. Orang tua dan siswa juga bisa berbelanja sendiri: bayar lewat transfer/QRIS dengan unggah bukti, atau pilih *Bayar di TU*.
   - *Konfirmasi:* daftar transfer yang menunggu, lengkap dengan bukti. **Terima** langsung menerbitkan kwitansi dengan tombol **Kirim ke WA**; **Tolak** mencatat respon dan menawarkan kirim respon ke WhatsApp. Ada juga riwayat respon.
   - *Cek nomor seri kwitansi:* mengecek apakah nomor (mis. `KW-2026-000123`) atau kode QR asli dan tercatat di sistem.
5. **Hak akses dipersempit.** Menambah, mengubah, dan menghapus data guru & siswa kini **hanya Super Admin**; Kepala TU hanya dapat melihat. Pengaturan absensi (lokasi, radius, jam kerja, QR lokasi) juga **hanya Super Admin**.
6. **Peta absensi mode satelit.** Citra satelit Esri World Imagery dengan label jalan, radius area absen, pin sekolah, titik posisi Anda dengan lingkar akurasi GPS, status *di dalam / di luar area* beserta jaraknya, tombol perbesar/perkecil, pilihan *Satelit / Peta jalan*, dan tautan ke Google Maps. Citra perlu internet; saat offline peta berganti ke tampilan skematis.

Tangkapan layar: `docs/tangkapan/55-berkas-surat-template-tu.jpg` sampai `67-hp-infak-mandiri-kwitansi-peta.jpg`.

Setelah memperbarui, jalankan **`setupAppEnvironment`** sekali lagi untuk membuat tab baru. Lihat *Memperbarui dari 1.5.1 ke 1.6.0* di `docs/PANDUAN-INSTALASI.md`.

## Yang baru di 1.5.1 (perbaikan peran pimpinan)

Masalah di 1.5.0: akun Kepala Sekolah, Pengawas, Yayasan, dan Wakasek Kesiswaan yang dibuat lewat **Buat Akun Pegawai** semuanya mendapat peran **Guru**. Akibatnya mereka tidak bisa menjadi penilai/validator dan tidak bisa membuka SKP & E-Kinerja guru.

1. **Peran akun mengikuti jabatan di Data Guru & Tendik.**
   - *Kepala Sekolah* → Kepala Sekolah · *Wakasek …* → Wakil Kepala Sekolah + bidangnya · *Pengawas* → Pengawas Sekolah · *Ketua/Pengurus Yayasan, BPH* → Yayasan · guru → Guru (mapel/wali/BK/kesiswaan dari penugasan & jabatan) · TU/tendik → Tata Usaha.
   - Pimpinan yang juga mengajar tetap mendapat peran Guru (contoh jabatan: *Wakasek Kesiswaan / Guru PJOK*, atau isi Penugasan Mengajar).
   - **Buat Akun Pegawai** langsung memberi peran yang benar dan tidak lagi membuat akun ganda untuk pegawai yang sudah punya akun.
   - Saat jabatan atau kategori pegawai diubah, peran akunnya ikut disesuaikan dan pengguna diminta masuk ulang.
2. **Tombol Sinkronkan Peran dari Data Pegawai** (Manajemen Akun). Menampilkan pratinjau *peran sekarang → menjadi* sebelum diterapkan. Akun yang belum sesuai jabatan ditandai di tabel. Akun Super Admin, siswa, dan orang tua tidak disentuh.
3. **Form akun: peran ganda dengan centang** (mis. Wakil Kepala Sekolah + Guru) dan centang tugas guru / bidang wakasek. Mengubah peran mencabut sesi lama akun itu.
4. **Pimpinan menilai & memvalidasi E-Kinerja.** Kepala Sekolah, semua Wakasek, Pengawas, dan Yayasan dapat membuka SKP & Inovasi seluruh pegawai, memberi nilai (Valid / Dinilai / Kembalikan), menulis catatan supervisi, dan mengisi Kartu Kendali Mutu. Tidak ada yang bisa menilai SKP atau mutu dirinya sendiri; nama penilai tercatat beserta jabatannya.
5. **Pimpinan dapat mengisi SKP sendiri** (bila akunnya terhubung ke Data Guru & Tendik), lalu dinilai pimpinan lain, misalnya SKP Kepala Sekolah divalidasi Pengawas.
6. **Wakasek per bidang.** Validasi jurnal, kelas/mapel/penugasan, dan libur KBM khusus Wakasek Kurikulum. Wakasek Kesiswaan mendapat kedisiplinan, jenis & poin pelanggaran, usulan SP, dan laporan bullying. Wakasek tanpa bidang dianggap Kurikulum, jadi akun lama tetap berfungsi.
7. **Tampilan HP.** Kartu tabel (mis. daftar SKP dan Inovasi) dan jendela tabel tidak lagi melebar keluar layar; tombol Supervisi diringkas menjadi ikon.

Tangkapan layar: `docs/tangkapan/51-akun-sinkronkan-peran.jpg` sampai `54-hp-pengawas-skp-dan-sinkron.jpg`.

Setelah memperbarui, Super Admin membuka **Manajemen Akun → Sinkronkan Peran dari Data Pegawai** sekali. Lihat *Memperbarui dari 1.5.0 ke 1.5.1* di `docs/PANDUAN-INSTALASI.md`.

## Yang baru di 1.5.0

1. **Kelas Belajar menjadi LMS.**
   - Materi: video berepisode, plus dokumen PDF, Word (doc/docx), dan PowerPoint (ppt/pptx) yang bisa dibuka langsung atau diunduh siswa.
   - Tab **Tugas** baru. Guru mengatur judul, instruksi, lampiran, waktu mulai, batas akhir (tanggal + jam), jenis nilai, dan boleh tidaknya terlambat.
   - Siswa mengerjakan langsung: jawaban teks, berkas, atau tautan. Jawaban boleh diperbarui sampai dinilai. Lewat batas akhir, tombol kumpul terkunci, kecuali guru mengizinkan terlambat (ditandai *terlambat*).
   - Guru menilai 0–100 dengan komentar, atau mengembalikan untuk **revisi**.
   - **Nilai langsung tersinkron ke Asesmen, CBT & Laporan → Penilaian** (satu baris per tugas). Nilai yang diubah ikut diperbarui; baris itu tidak bisa diubah atau dihapus manual dari Penilaian.
   - **Sinkron dengan Ajuan Ketidakhadiran & Titip Kelas.** Guru yang berhalangan mengisi tugas saat mengajukan izin. Tugas itu otomatis masuk ke Kelas Belajar untuk kelas yang ditinggal (ditandai *Titip*) dan tampil di monitoring izin & titip kelas.
   - Orang tua melihat status tugas dan nilai anaknya.
2. **Al-Qur'anku: suara qori tetap berbunyi saat pindah menu.** Pemutar mini menempel di bawah layar di semua menu (jeda/lanjut, ayat sebelum/berikutnya, ulang, berhenti, kembali ke mushaf). Di HP, kontrolnya juga tampil di layar kunci dan notifikasi (Media Session).
3. **Berkasku: 3 sub-menu.**
   - **Berkas Guru**, **Berkas TU**, dan **Berkas Sekolah**, tampil sesuai peran. Guru melihat Berkas Guru dan Berkas Sekolah; TU melihat Berkas TU dan Berkas Sekolah; pimpinan melihat semuanya; pengawas melihat berkas bertanda akreditasi.
   - Unggah berkas cukup dengan **tautan Google Drive/Docs**, jadi tidak membebani server. Tautan dari situs lain ditolak.
   - Berkas guru bersifat pribadi sampai pemiliknya memilih **Bagikan ke semua guru**.
4. **Kedisiplinan & SP.**
   - Super Admin, guru BK, dan Wakasek Kesiswaan dapat **menambah, mengubah, menghapus, dan menonaktifkan jenis & poin pelanggaran**. Jenis yang sudah dipakai tidak bisa dihapus; nonaktifkan saja.
   - **Poin otomatis 5** untuk siswa yang terlambat datang **3 kali dalam satu pekan** (Senin–Minggu). Poin diberikan sekali per pekan saat scan gerbang ke-3, ditambah pemeriksaan harian sebagai cadangan. WA ke orang tua ikut terkirim.
   - Rekap terlambat pekanan; BK/Kesiswaan dapat menjalankan **Periksa & beri poin** dan membatalkan poin otomatis dengan alasan.
   - Poin otomatis bisa diubah lewat Kelola Jenis (mis. menjadi 7); ambang terlambat (bawaan 3×) diatur di Konfigurasi.
5. **Konseling BK.**
   - **Sesi Konsultasi**: siswa dan orang tua mengajukan konsultasi lewat sistem (kategori, topik, preferensi waktu). Guru BK membalas, menjadwalkan (tanggal, jam, tempat), lalu menutup sesi. Isi percakapan hanya terlihat oleh BK dan pengaju; Kepala Sekolah hanya melihat ringkasan.
   - **Home Visit**: rencana kunjungan, hasil, kesepakatan, tindak lanjut, dan cetak berita acara.
   - **Bakat & Minat**: angket siswa (bakat, minat, prestasi, cita-cita, rencana jurusan XI dan kuliah), distribusi minat, dan rekomendasi BK.
   - **Kumpulan Berkas**: 6 format surat siap cetak ber-kop. Isinya surat panggilan orang tua (dengan potongan tanda terima), berita acara home visit, SP 1/2/3, pemilihan jurusan kelas X → XI, pemilihan jurusan kuliah, dan surat perjanjian. Setiap surat yang dibuat tercatat di arsip.
6. **Pengumuman.**
   - Sub-menu **Untuk Semua**, **Untuk Guru**, **Untuk Siswa**, plus **Kelola & Arsip** untuk SA, KS, dan Wakakur.
   - Jenis **Akademik / Non-akademik**.
   - Sifat dengan tema warna: **Biasa** hijau, **Penting** emas, dan **Sangat Penting** merah. Pengumuman sangat penting berpita berdenyut, selebar kartu, dan selalu paling atas.
   - Jadwal tayang (mulai–sampai), draf, pratinjau warna saat menulis, dan WA opsional untuk pengumuman penting/sangat penting.
   - Pengumuman lama otomatis dipetakan (sasaran lama `GURU`/`SISWA_ORTU` kini tampil benar).

Tabel baru: `Tugas_KB`, `Jawaban_Tugas` (DB_KINERJA); `Konsultasi`, `Home_Visit`, `Bakat_Minat`, `Surat_BK` (DB_KESISWAAN). Kolom baru: `BerkasKu.ruang/tautan/bagikan`, `Pengumuman.jenis/sifat`. Baris wajib baru: jenis pelanggaran otomatis *Terlambat 3× dalam sepekan*. Semuanya ditambahkan dengan menjalankan ulang `setupAppEnvironment()`; data lama tidak berubah.

## Yang baru di 1.4.0

- **Tampilan HP baru** (≤ 720 px), meniru tata letak aplikasi presensi modern dengan warna SIMONIKA (hijau tua, emas, krem):
  - kepala profil (foto/inisial, salam, peran);
  - kartu **Lokasi Presensi** dengan jam berjalan, jarak ke sekolah yang terukur otomatis, dan skema (GPS radius / QR lokasi);
  - **tombol bundar besar "Ketuk untuk …"**: guru & tendik *Absen Masuk / Absen Pulang*, siswa *Scan QR* sesi KBM, orang tua *Lihat Presensi* anaknya;
  - jam masuk & pulang dengan chip merah bila belum absen; ringkasan Al-Qur'anku, poin disiplin, dan tagihan infak;
  - grid ikon menu (7 menu teratas per peran + **Lainnya**);
  - navigasi bawah 5 tombol dengan **tombol tengah melayang** yang membuka Semua Menu.

  Di laptop/PC tampilan tetap seperti 1.3.0.
- **Notifikasi suara saat absen**:
  - guru/tendik mendengar nada + ucapan "Absen masuk berhasil, pukul …" (nada berbeda bila terlambat atau gagal, plus getar di HP);
  - siswa mendengar konfirmasi saat scan QR sesi KBM;
  - di layar sesi KBM guru, setiap siswa yang masuk berbunyi *ding* dan namanya disebut;
  - di pemindai gerbang, nama siswa diucapkan.

  Bisa dimatikan di **Akun → Preferensi Aplikasi → Notifikasi suara**. Alarm ujian CBT tidak ikut mati.
- **Mushaf Al-Qur'anku saat diputar** tidak lagi tampak blank hijau:
  - ayat yang sedang dibacakan qori disorot dan digulir otomatis agar selalu terlihat di antara kepala halaman dan pemutar;
  - garis kemajuan emas di bawah ayat dan di pemutar mengikuti suara qori;
  - ayat berikutnya dimuat lebih dulu sehingga perpindahan ayat tanpa jeda;
  - pemutar di HP ringkas (satu baris).
- **CBT: pengaman anti-mencontek** (bisa diatur per ujian di formulir ujian; bawaan aktif untuk ujian baru):
  - Dicatat sebagai pelanggaran, masing-masing dengan **alarm suara keras dan kalimat peringatan yang berbeda**: keluar halaman/aplikasi, membuka menu lain, jendela lain di depan, keluar layar penuh, layar terbagi/jendela mengambang (HP), salin-tempel, tombol pintas terlarang (F12, Ctrl+P/S/U…), dan tangkapan layar (PrintScreen).
  - **Batas pelanggaran** 1–20 (bawaan 3). Tindakan saat batas tercapai: **Kunci** (dibuka pengawas), **Kumpulkan otomatis**, atau **Catat saja**.
  - Sebelum mulai, siswa wajib lulus **cek suara**: menghitung bunyi "bip" yang diputar. Ini memastikan volume HP tidak senyap.
  - Ujian berjalan dalam **layar penuh**. Bila keluar, muncul gerbang "Masuk layar penuh & lanjutkan".
  - Tanda air nama · NIS · kelas · tanggal ada di layar soal, dan klik kanan/seret/pilih teks dimatikan.
  - Pengawas mendapat sub-tab **Pantau Langsung** di hasil ujian. Isinya status tiap siswa (belum mulai / mengerjakan / terkunci / selesai), jumlah dan jenis pelanggaran, sisa waktu, waktu sinkron terakhir, dan tombol **Buka kunci**. Halaman diperbarui otomatis tiap 8 detik dengan bunyi saat ada pelanggaran baru.
  - Rincian pelanggaran beserta jamnya ikut tersimpan di jawaban siswa dan muncul di Excel hasil.
  - Kolom baru di `Ujian_CBT`: `anti_curang`, `layar_penuh`, `batas_langgar`, `tindakan_langgar`. Kolom baru di `Jawaban_CBT`: `rincian_langgar`.

> **Catatan jujur tentang volume.** Aplikasi web (dan aplikasi yang dibuka di peramban) **tidak bisa mengunci atau menaikkan volume perangkat keras HP**; tombol volume dan mode senyap sepenuhnya milik sistem operasi. Yang dilakukan SIMONIKA:
>
> - alarm dibunyikan pada penguatan maksimum dengan kompresor agar terdengar sekeras mungkin;
> - di iPhone, sesi audio diminta berjenis *playback* agar tetap berbunyi walau sakelar senyap aktif (Safari versi baru);
> - **cek suara wajib** sebelum ujian (siswa tidak bisa mulai bila tidak mendengar bunyi);
> - volume pemutar di dalam aplikasi dikembalikan ke maksimum bila diubah selama alarm berbunyi;
> - getar di HP Android;
> - setiap pelanggaran tetap tercatat dan terlihat di **Pantau Langsung** walaupun suara dikecilkan.
>
> Layar penuh tidak didukung Safari di iPhone. Di iPhone, ujian tetap berjalan tanpa layar penuh, dan semua pelanggaran lain tetap dicatat.

## Yang baru di 1.3.0

- **Absen & Setting Lokasi — 6 sub-menu**: Rekam Kehadiran Mandiri; Form Izin / Sakit / Dinas Luar & Tugas Kelas; Monitoring Jam Masuk, Jam Pulang & Deteksi Keterlambatan Harian; **Rekapitulasi Persentase Kehadiran & Keterlambatan Guru/TU** (standar minimal 75%, warna merah bila di bawah standar, apresiasi ≥ 80%) yang bisa dicetak kapan saja untuk **rentang tanggal bebas atau satu bulan penuh** (dasar perhitungan gaji, ber-kop dan bertanda tangan, juga Excel); Pengaturan Hari Libur Rutin & Tanggal Merah (dikecualikan otomatis dari hari kerja efektif); Lokasi & Jam Kerja. Tab baru `Hari_Libur`; kunci konfigurasi `LIBUR_RUTIN_PEGAWAI`, `LIBUR_RUTIN_KBM`, `STANDAR_HADIR`.
- **E-Kinerja: Kurva Capaian SKP** untuk Admin & pimpinan: kurva sinusoidal seluruh guru dan TU, tiap indikator kinerja berwarna berbeda, titik di garis *Valid* berarti tuntas dan di garis *Belum* berarti belum dikerjakan. Kartu per indikator, sembunyikan/tampilkan kurva, rincian per pegawai, cetak lanskap & Excel.
- **Jurnal KBM: Presensi Siswa Manual** untuk siswa yang tidak membawa HP: pilih kelas & mapel, daftar siswa diambil dari Data Siswa, pilih Hadir / Izin / Sakit / Alpa (atau Semua Hadir), simpan. Hasilnya menyatu dengan jurnal, rekap siswa, laporan orang tua, dan **Matriks Rekap Bulanan**.
- **Al-Qur'anku Digital**: mushaf 30 juz dengan teks Arab, Latin, terjemah, murottal 6 qori (putar ayat, satu surah, ulang, lanjut otomatis, kecepatan), tafsir 5 sumber, pewarnaan tajwid dasar, mode hafalan & muroja'ah, tasmi' (rekam dan dengarkan bacaan sendiri), pilih juz, nomor juz & halaman mushaf Madinah di tiap ayat, tanda sajdah, ukuran huruf, dan **Tandai Dibaca** untuk tadarus harian. Pimpinan mendapat tab **Pantauan Tadarus** (peta panas harian, filter belum tadarus, tombol WA "Ingatkan", Excel, cetak). Tab baru `Tadarus`.
- **Ulang Tahun: sub-menu Guru & Tendik dan Peserta Didik** dengan kartu seperti referensi: urutan milad terdekat, usia ke berapa, lama pengabdian (dari TMT) atau lama belajar, status kepegawaian, dan pilihan untaian doa yang bervariasi (Doa Islami, Puisi Kalbu, Apresiasi). Kolom baru di `Pegawai`: `tempat_lahir`, `tmt`, `status_kepegawaian`.
- **Tata letak penuh di PC**: isi halaman kini memenuhi lebar layar (tanpa lahan kosong di kanan), tetap tanpa geser horizontal di HP.

## Yang baru di 1.2.0

- **Kop surat & tanda tangan baru** (semua cetakan: Surat Perjanjian, laporan perkembangan, kwitansi, tabel): kop 3 baris (Majelis Dikdasmen · Pimpinan Daerah · nama sekolah) dengan logo dan garis ganda hijau-emas; titimangsa otomatis di atas jabatan; blok tanda tangan sejajar rapi (kiri-kanan dan tengah), nama tebal bergaris bawah, NIP/NBM di bawahnya. Teks kop diatur di **Profil Lembaga** (kunci baru `kop_induk`, `kop_cabang`, `kota_ttd`), lengkap dengan pratinjau dan surat contoh.
- **Kartu identitas ID-1 (85,6 × 54 mm)** untuk siswa (QR presensi), guru/pegawai, orang tua/wali, dan admin (QR verifikasi keaslian ber-HMAC, cek publik di `#/verifikasi?kid=…`). Dicetak 8 per A4 dengan garis potong; setiap pengguna bisa melihat & mencetak kartunya di **Profil & Kartu ID Saya**.
- **Data Siswa = Tabel Buku Induk**: lencana & judul baru, toolbar pil (cari, filter kelas berjumlah, Save PDF, Cetak, + Siswa, Template, Impor), tabel hijau tua-emas 10 kolom (foto & nama, JK & program, NIS & NISN, TTL & umur, orang tua, cita-cita, alamat & WA, akun login, aksi). Aksi admin: Edit, Akses Akun (impersonate), Hapus; reset sandi & buat akun per siswa langsung dari tabel. Cetak/PDF Buku Induk lanskap ber-kop dan bertanda tangan Kepala Sekolah. Kolom baru di tab `Siswa`: `program`, `cita_cita`, `no_wa`.
- **Sandi tidak pernah ditampilkan apa adanya**: sandi disimpan sebagai hash + salt, sehingga kolom Akun Login menampilkan username dan sandi tersamar. Tombol kunci membuat sandi baru yang tampil sekali.
- Perbaikan: tombol **Salin** (sandi baru, nomor rekening, kode tiket bullying) kini benar-benar menyalin ke papan klip.

## Yang baru di 1.1.0

- **Asesmen, CBT & Laporan**: bank soal, ujian CBT, analisis per siswa dan per kelas, rapor perkembangan untuk orang tua (tab baru `Bank_Soal`, `Ujian_CBT`, `Jawaban_CBT`).
- **Studio Guru di Kelas Belajar**: unggah video berepisode (banyak sekaligus), episode YouTube massal, dokumen pembelajaran berkas atau tautan. Berkas tersimpan di Drive `KELAS_BELAJAR/<TA>/<Mapel>-<Kelas>/Sampul|Dokumen|Video`.
- **Logo & ikon pintasan**: admin bisa mengganti dan menghapus logo; ikon PWA ikut berubah (kunci `logo_v`, `logo_latar`, `logo_penuh` di `Profil_Lembaga`).
- **Tampilan modern**: kartu KPI baru, tab pil, hero dengan ringkasan hari ini, tabel lebih ringkas, tata letak HP yang tidak pernah bergeser horizontal, mode gelap diperhalus.

---

## Struktur folder

```text
simonika/
├── backend/                 ← ditempel ke proyek Google Apps Script
│   ├── appsscript.json      zona waktu Asia/Jakarta, V8, Web App
│   ├── Kode.gs              pintu REST, mesin DB di memori, cache 2 lapis, lock, token HMAC, Drive, Fonnte
│   ├── Logika.gs            DIHASILKAN dari src/logika/*.js (jangan diedit langsung)
│   ├── Setup.gs             setupAppEnvironment() + utilitas editor
│   └── Migrasi.gs           impor dari spreadsheet lama (pindai → jalankan)
├── frontend/                ← di-push ke GitHub Pages (tanpa berkas .gs)
│   ├── index.html · manifest.json · sw.js · aset.json
│   ├── css/style.css        tema terang & gelap
│   ├── js/config.js         SATU-SATUNYA berkas yang diisi: GAS_API_URL
│   ├── js/inti.js           API, lapisan data SWR, router, sesi
│   ├── js/komponen.js       tabel, formulir, grafik SVG, Excel, PDF, QR
│   ├── js/app.js · masuk.js · logo.js · ikon.js · kripto.js · suara.js
│   ├── js/halaman/*.js      halaman per modul
│   ├── fonts/ (OFL) · img/ · vendor/qrcode.js
├── src/logika/*.js          sumber logika bisnis server (tidak ikut terbit di GitHub Pages)
├── tools/build.js           bangun Logika.gs + versi aset & precache SW
├── tests/                   uji logika, simulator GAS, uji UI/alur/latensi (Playwright)
│   └── lib/                 server uji (simulator GAS + situs lokal) & adaptor data di memori
└── docs/                    panduan instalasi + tangkapan layar
```

---

## Arsitektur

```text
Peramban (PWA, GitHub Pages)                               Google Apps Script (Web App /exec)
 Router: skeleton hanya bila > 90 ms                        doPost: batch ≤10 baca · _sesudah ≤6 baca
 Data  : SWR 30 dtk · dedupe · batch per tik                L2: respons per pengguna × aksi (versi 'data')
         prefetch per peran & per niat (hover/sentuh)       Logika CC.A[aksi]: RBAC + aturan (murni)
         sessionStorage per pengguna · boot tersimpan (F5)  DB: tabel di memori ← L1 cache tabel berversi
 API   : POST text/plain (tanpa preflight CORS)                 tulis → flush 1 setValues/blok → write-through
 SW    : hanya aset statis, API tidak pernah di-cache       Lock hanya untuk tulis · antrean WA/email + pemicu 1 mnt
                     ──── 1 POST per klik ────▶            4 spreadsheet: DB_INTI · DB_KINERJA · DB_KESISWAAN · DB_ANTIBULLYING
```

- **Kontrak**: `POST {action, token, payload}` → `{ok, data, error:{code,message,fields}, ms, v, cached?, tokenBaru?, nq?, sesudah?}`.
- **Logika server**: `src/logika/*.js` adalah sumber tunggal. `node tools/build.js` menggabungkannya menjadi `backend/Logika.gs`, lalu menaikkan versi aset frontend. Jalankan setiap kali logika atau frontend diubah.
- **Uji tanpa mode demo**: uji Node memakai `tests/lib/adaptor-memori.js` (data fiktif di memori), uji peramban (`uji-ui`, `uji-alur`, `uji-latensi`) memakai backend asli di simulator GAS (`tests/lib/server-uji.js`). Tidak ada kode uji atau data contoh yang ikut folder `frontend`.

## Keamanan

- Rahasia **hanya** di Script Properties: `SESSION_SECRET`, `QR_SECRET`, `ENKRIPSI_KEY`, `EMERGENCY_*`, `FONNTE_TOKEN`, ID spreadsheet & folder. Semua dibangkitkan otomatis oleh `setupAppEnvironment()` (idempoten, tidak menimpa yang sudah ada).
- `frontend/js/config.js` hanya berisi `GAS_API_URL`. Tidak ada mode demo, akun contoh, atau kode logika server di situs publik. Token Fonnte hanya tampil tersamar di UI dan disimpan lewat allowlist `rahasia.simpan`.
- Sandi: hash iteratif + salt, perbandingan waktu-konstan, kunci 15 menit setelah 5× gagal. Sesi: token HMAC tanpa penyimpanan, diperbarui otomatis, dapat dicabut per akun (`REV_*`) atau semua (`rotasiSecretSesi`).
- QR (kartu pelajar, Surat Perjanjian, kwitansi) ditandatangani HMAC dengan `QR_SECRET`; halaman verifikasi publik menyamarkan identitas.
- Laporan anti-bullying: identitas pelapor dienkripsi dengan `ENKRIPSI_KEY`, spreadsheet `DB_ANTIBULLYING` terpisah.
- Audit log untuk aksi penting termasuk impersonate; nilai sel diamankan dari formula injection.

## Kinerja (turbo2) — hasil uji

Diukur dengan backend asli di simulator GAS, **latensi buatan 1000 ms per panggilan** (`node tests/uji-latensi.js`):

| Momen | Waktu tampil | POST | Rincian |
|---|---|---|---|
| Login → dashboard | 1369 ms | 1 | `auth.login` + boot + data dashboard dalam satu panggilan |
| Menu baru (Data Siswa) | 1051 ms | 1 | batch 2 baca |
| Menu baru dengan prefetch niat (Anti-Bullying) | 665 ms | 0 | data sudah diambil saat kursor mendekat |
| Kembali ke Dashboard | 12 ms | 0 | dari cache SWR |
| Kembali ke Data Siswa | 21 ms | 0 | dari cache SWR |
| Simpan pengumuman | 1374 ms | 1 | tulis + daftar baru (`_sesudah`), 0 baca Sheets |
| F5 (muat ulang) | 212 ms | – | boot tersimpan, segarkan di latar |
| Data basi > 30 dtk | 28 ms | – | tampil dulu, 1 batch latar |
| Diam 60 dtk | – | 1 | polling adaptif |

0 preflight `OPTIONS`; 10 dari 13 panggilan server tanpa membaca Sheets; rata-rata server hangat 3 ms (tanpa latensi buatan).

## Pengujian

```bash
node tools/build.js          # wajib setelah mengubah logika/frontend
node tests/uji-logika.js     # 211 uji logika murni (Node)
node tests/uji-asesmen.js    # 102 uji bank soal, CBT (termasuk anti-mencontek), penilaian & analisis
node tests/uji-kb.js         # 36 uji Kelas Belajar (episode massal, unggah video, dokumen)
node tests/uji-tugas.js      # 48 uji Tugas LMS: tenggat, kumpul, nilai → Asesmen, revisi, titip kelas
node tests/uji-berkas.js     # 51 uji Berkasku: Berkas Guru/TU/Sekolah per peran, tautan Drive saja
node tests/uji-disiplin.js   # 58 uji kelola jenis & poin + poin otomatis terlambat 3× sepekan
node tests/uji-konseling.js  # 94 uji konsultasi, home visit, bakat minat, surat BK, privasi
node tests/uji-pengumuman.js # 49 uji sasaran, jenis, sifat, tayang/draf, WA penting
node tests/uji-gas.js        # 131 uji: *.gs asli di simulator GAS, hitung getValues/setValues (+ Fake GPS di server)
node tests/uji-peran.js      # 93 uji peran pimpinan: jabatan → peran, sinkron peran, penilai SKP, bidang wakasek
node tests/uji-v171.js       # 84 uji 1.7.1: Wakasek/pimpinan pengampu kelola Penilaian, Bank Soal, CBT, Kelas Belajar & Tugas (dan batasnya), NIP/TA toleran, Rata-rata per Aspek (akses & angka)
node tests/uji-v170.js       # 101 uji 1.7.0: Wakasek mengajar (sesi KBM, presensi manual, revisi), matriks rentang tanggal, Fake GPS (skor, tolak, catat, lompat, kembar, WA admin, tindak lanjut)
node tests/uji-v160.js       # 123 uji 1.6.0: Berkas Surat, Supervisi + nilai pengawas, jenis pembayaran, pembayaran mandiri, kwitansi bernomor seri, konfirmasi, hak akses SA
node tests/uji-ui.js         # 12 akun × semua menu & tab (513 tampilan), tanpa error konsol
LEBAR=390 node tests/uji-ui.js   # sama, di lebar HP: tidak boleh ada geser horizontal
LEBAR=1920 node tests/uji-ui.js  # sama, di PC lebar: konten harus memenuhi layar
node tests/uji-alur.js       # 48 alur tulis lintas peran (akun, sinkron peran, penilaian SKP pimpinan, SP, bullying, infak, …)
node tests/uji-latensi.js    # anggaran kinerja dengan latensi 1 dtk (termasuk prefetch semua menu & buka ulang aplikasi)
```

Uji browser memakai Playwright + Chromium. Hasil terakhir (1.7.1): semua lulus (logika 211, uji 1.7.1 84, uji 1.7.0 101, uji 1.6.0 123, GAS 131, asesmen 102, KB 36, tugas 48, berkas 51, disiplin 58, konseling 94, pengumuman 49, peran 93, alur 48); semua menu & tab 12 akun × 3 lebar layar (390, 1360, 1920 px) tanpa error konsol, tanpa geser horizontal di HP, dan tanpa lahan kosong di PC; uji latensi 13/13 sesuai anggaran (pindah menu & tab setelah prefetch 8–69 ms tanpa panggilan server, buka ulang aplikasi 209 ms).

Batas yang perlu diketahui: video YouTube di Kelas Belajar tidak bisa dijeda otomatis oleh murottal; di iPhone, suara qori di latar bergantung pada Safari (bisa berhenti bila layar dikunci lama); WA hanya terkirim bila token Fonnte terpasang dan saklar WA aktif; tautan Berkasku harus dibagikan ("Siapa saja yang memiliki link" atau akun sekolah) agar bisa dibuka orang lain; WA pengumuman *Untuk Siswa* dikirim ke nomor orang tua.

## Lisensi pihak ketiga

Font Amiri, Merriweather, Source Sans 3 (SIL Open Font License). Jumlah ayat, batas juz/halaman & ayat sajdah: quran-meta (MIT), riwayat Hafs. `vendor/qrcode.js` (Kazuhiko Arase, MIT) dan `vendor/jsQR.js` (Apache-2.0, pemindai kamera). Aset aplikasi tanpa CDN — semua disajikan dari repository sendiri. Pengecualian: isi **Mushaf Digital** (teks Arab, Latin, terjemah & tafsir Kemenag, audio murottal) diambil peramban pengguna dari API publik equran.id / cdn.equran.id, dan tafsir tambahan (Ibnu Katsir, As-Sa'di, Jalalayn) dari repositori `spa5k/tafsir_api` lewat jsDelivr. Surah yang pernah dibuka disimpan service worker agar terbuka lagi tanpa internet; audio tidak disimpan.
