/* =====================================================================
 * logika.bundle.js — DIHASILKAN OTOMATIS oleh tools/build.js. JANGAN DIEDIT DI SINI.
 * Sumber: frontend/js/logika/{00-skema.js,01-inti.js,10-auth.js,20-presensi.js,30-kbm.js,35-asesmen.js,40-kinerja.js,42-logo.js,50-kesiswaan.js,60-dashboard.js,70-infak.js,80-notif.js,90-admin.js,95-contoh.js}
 * Logika bisnis yang sama dipakai server (Apps Script) dan mode demo peramban.
 * ===================================================================== */

/* ---------- 00-skema.js ---------- */
/* =====================================================================
 * SIMONIKA Terpadu — SKEMA DATA, PERAN & MENU (berkas bersama)
 * Dipakai oleh: server GAS (disalin ke Logika_00_skema.gs oleh tools/build.js)
 *               dan peramban (mode demo + metadata tampilan).
 * Murni data — tanpa akses Sheets/DOM.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.A = CC.A || {};          // registry aksi: CC.A['modul.aksi'] = { roles, tulis, publik, fn }
CC.env = CC.env || {};      // adaptor (server / demo / uji) diisi kemudian

/* ---------- 4 spreadsheet sesuai PRD §4.2 ---------- */
CC.DB_NAMA = {
  INTI: 'DB_INTI',
  KINERJA: 'DB_KINERJA',
  KESISWAAN: 'DB_KESISWAAN',
  ANTIBULLYING: 'DB_ANTIBULLYING'
};

/* teks: kolom yang diformat '@' (teks) agar nol di depan tidak hilang */
CC.SKEMA = {
  /* ===== A. DB_INTI ===== */
  Users: { db: 'INTI', kolom: ['id', 'username', 'hash_sandi', 'salt', 'role', 'sub_role', 'ref_id', 'nama', 'status', 'wajib_ganti', 'last_login', 'dibuat'], teks: ['username', 'ref_id'] },
  Siswa: { db: 'INTI', kolom: ['id', 'NIS', 'NISN', 'nama', 'jenis_kelamin', 'tempat_lahir', 'tgl_lahir', 'kelas', 'tahun_masuk', 'qr_token', 'nama_ortu', 'no_wa_ortu', 'email_ortu', 'alamat', 'foto_id', 'status', 'keterangan'], teks: ['id', 'NIS', 'NISN', 'no_wa_ortu'] },
  Pegawai: { db: 'INTI', kolom: ['id', 'NIP', 'NUPTK', 'nama', 'jabatan', 'kategori', 'jenis_kelamin', 'no_wa', 'email', 'tgl_lahir', 'foto_id', 'status'], teks: ['id', 'NIP', 'NUPTK', 'no_wa'] },
  OrangTua_Siswa: { db: 'INTI', kolom: ['id', 'id_user_ortu', 'NIS', 'hubungan'], teks: ['NIS'] },
  Kelas: { db: 'INTI', kolom: ['id', 'nama', 'tingkat', 'jurusan', 'wali_kelas', 'tahun_ajaran'], teks: ['wali_kelas'] },
  Mapel: { db: 'INTI', kolom: ['id', 'nama', 'kelompok', 'kkm'] },
  Penugasan_Mengajar: { db: 'INTI', kolom: ['id', 'NIP', 'id_mapel', 'id_kelas', 'tahun_ajaran', 'jam_per_minggu'], teks: ['NIP'] },
  Config: { db: 'INTI', pk: 'kunci', kolom: ['kunci', 'nilai', 'keterangan'] },
  Lokasi: { db: 'INTI', kolom: ['id', 'nama', 'lat', 'lng', 'radius_m', 'qr_versi', 'aktif'] },
  Pengumuman: { db: 'INTI', kolom: ['id', 'judul', 'isi', 'sasaran', 'penting', 'status', 'oleh', 'tanggal', 'sampai'] },
  Profil_Lembaga: { db: 'INTI', pk: 'kunci', kolom: ['kunci', 'nilai'] },
  Hikmah: { db: 'INTI', kolom: ['id', 'kategori', 'sumber', 'teks_arab', 'terjemah', 'hikmah', 'sasaran', 'aktif', 'urutan'] },
  BerkasKu: { db: 'INTI', kolom: ['id', 'judul', 'kategori', 'tahun_ajaran', 'nomor', 'tanggal', 'id_file', 'nama_file', 'ukuran', 'mime', 'akreditasi', 'oleh', 'keterangan', 'dibuat'] },
  Audit_Log: { db: 'INTI', log: true, kolom: ['id', 'waktu', 'user', 'peran', 'aksi', 'objek', 'sebelum', 'sesudah', 'ip_ua'] },
  Sesi_Login: { db: 'INTI', log: true, kolom: ['id', 'waktu', 'user', 'peran', 'hasil', 'ua'] },
  Notifikasi_Queue: { db: 'INTI', kolom: ['id', 'kanal', 'tujuan', 'nama_penerima', 'subjek', 'pesan', 'event', 'ref_id', 'blast_id', 'status', 'percobaan', 'respon', 'dibuat', 'dikirim'], teks: ['tujuan'] },
  BlastWA: { db: 'INTI', kolom: ['id', 'judul', 'pesan', 'sasaran', 'total', 'terkirim', 'gagal', 'ukuran_batch', 'jeda_detik', 'status', 'oleh', 'tanggal', 'selesai'] },
  CRM_Kontak: { db: 'INTI', kolom: ['id', 'nama', 'email', 'no_wa', 'segmen', 'sumber', 'ref_id', 'tag', 'status_wa', 'cek_wa_at', 'opt_out', 'catatan', 'jumlah_pesan', 'terakhir_dihubungi', 'dibuat', 'diperbarui'], teks: ['no_wa', 'ref_id'] },
  CRM_Interaksi: { db: 'INTI', kolom: ['id', 'id_kontak', 'kanal', 'arah', 'ringkasan', 'ref_id', 'oleh', 'tanggal'] },

  /* ===== B. DB_KINERJA ===== */
  Presensi_Pegawai: { db: 'KINERJA', kolom: ['id', 'tanggal', 'NIP', 'jam_masuk', 'jam_pulang', 'lat_masuk', 'lng_masuk', 'lat_pulang', 'lng_pulang', 'jarak_m', 'akurasi_m', 'metode', 'status', 'keterangan', 'lampiran_id', 'id_lokasi', 'anomali'], teks: ['NIP', 'jam_masuk', 'jam_pulang'] },
  Jurnal_KBM: { db: 'KINERJA', kolom: ['id', 'tanggal', 'jam_ke', 'NIP', 'id_kelas', 'id_mapel', 'materi', 'tujuan', 'lampiran', 'ringkasan_hadir', 'hadir', 'total', 'status', 'validator', 'catatan_validasi', 'dibuka', 'ditutup'], teks: ['NIP', 'jam_ke'] },
  Sesi_Absensi: { db: 'KINERJA', kolom: ['id', 'id_jurnal', 'token_aktif', 'mulai', 'akhir', 'id_lokasi', 'mode_qr', 'status', 'baris_awal', 'jumlah_baris'] },
  /* log: tabel tambah-saja bervolume besar — tidak pernah dimuat utuh (dibaca per rentang/ekor) */
  Presensi_Mapel: { db: 'KINERJA', log: true, kolom: ['id', 'id_sesi', 'NIS', 'waktu', 'metode', 'lat', 'lng', 'jarak_m', 'status', 'alasan'], teks: ['NIS'] },
  Kelas_Belajar: { db: 'KINERJA', kolom: ['id', 'id_mapel', 'id_kelas', 'NIP_pengampu', 'judul', 'deskripsi', 'cover_id', 'status', 'dibuat'], teks: ['NIP_pengampu'] },
  Episode: { db: 'KINERJA', kolom: ['id', 'id_kelas_belajar', 'urutan', 'judul', 'deskripsi', 'sumber', 'id_video', 'durasi', 'status'] },
  Materi_Dokumen: { db: 'KINERJA', kolom: ['id', 'id_kelas_belajar', 'id_episode', 'judul', 'jenis', 'id_file', 'nama_file', 'ukuran', 'mime'] },
  /* 1 baris = 1 siswa × 1 Kelas Belajar; progres per episode = JSON {id_episode: persen} */
  Progres_Belajar: { db: 'KINERJA', kolom: ['id', 'NIS', 'id_kelas_belajar', 'progres', 'selesai', 'persen', 'terakhir_akses'], teks: ['NIS'] },
  SKP: { db: 'KINERJA', kolom: ['id', 'NIP', 'periode', 'indikator', 'uraian', 'target', 'realisasi', 'bukti_id', 'nilai', 'status', 'penilai', 'catatan', 'diperbarui'], teks: ['NIP', 'periode'] },
  Inovasi: { db: 'KINERJA', kolom: ['id', 'NIP', 'judul', 'kategori', 'uraian', 'bukti_id', 'tautan', 'nilai', 'status', 'penilai', 'catatan', 'tanggal'], teks: ['NIP'] },
  /* 1 baris = 1 kegiatan penilaian (kelas × mapel × jenis); nilai siswa = JSON {NIS: nilai} — hemat sel & cepat (PRD §6) */
  Asesmen_Nilai: { db: 'KINERJA', kolom: ['id', 'id_kelas', 'id_mapel', 'jenis', 'judul', 'tanggal', 'NIP', 'nilai', 'rata', 'keterangan'], teks: ['NIP'] },
  /* Bank soal & ujian CBT; jawaban siswa = tabel log (dibaca per ujian), ringkasan nilai di Ujian_CBT.ringkas */
  Bank_Soal: { db: 'KINERJA', kolom: ['id', 'NIP', 'id_mapel', 'tingkat', 'topik', 'tipe', 'pertanyaan', 'opsi', 'kunci', 'bobot', 'kesulitan', 'pembahasan', 'gambar_id', 'bagi', 'dibuat'], teks: ['NIP', 'kunci'] },
  Ujian_CBT: { db: 'KINERJA', kolom: ['id', 'judul', 'id_mapel', 'kelas', 'NIP', 'jenis', 'mulai', 'selesai', 'durasi', 'soal', 'acak_soal', 'acak_opsi', 'token', 'tampil_nilai', 'kkm', 'petunjuk', 'status', 'id_asesmen', 'ringkas', 'dibuat'], teks: ['NIP', 'token', 'mulai', 'selesai'] },
  Jawaban_CBT: { db: 'KINERJA', log: true, kolom: ['id', 'id_ujian', 'NIS', 'kelas', 'mulai', 'selesai', 'jawaban', 'skor', 'nilai', 'status', 'pelanggaran', 'catatan', 'diperbarui'], teks: ['NIS'] },
  Kendali_Mutu: { db: 'KINERJA', kolom: ['id', 'NIP', 'periode', 'aspek', 'skor', 'catatan', 'supervisor', 'tanggal'], teks: ['NIP', 'periode'] },

  /* ===== C. DB_KESISWAAN ===== */
  Presensi_Siswa_Harian: { db: 'KESISWAAN', log: true, kolom: ['id', 'tanggal', 'NIS', 'jam_datang', 'metode', 'status', 'pencatat'], teks: ['NIS', 'jam_datang'] },
  Jenis_Pelanggaran: { db: 'KESISWAAN', kolom: ['id', 'nama', 'kategori', 'poin', 'aktif'] },
  Pelanggaran: { db: 'KESISWAAN', kolom: ['id', 'tanggal', 'NIS', 'id_jenis', 'poin', 'pencatat', 'bukti_id', 'catatan'], teks: ['NIS'] },
  Poin_Rekap: { db: 'KESISWAAN', pk: 'NIS', kolom: ['NIS', 'total_poin', 'level_sp_terakhir', 'update_terakhir'], teks: ['NIS'] },
  SP: { db: 'KESISWAAN', kolom: ['id', 'nomor', 'NIS', 'tingkat', 'tanggal', 'total_poin', 'alasan', 'status', 'pengusul', 'penyetuju', 'tgl_setuju', 'catatan', 'file_pdf_id', 'kode_verifikasi'], teks: ['NIS'] },
  AlquranKU: { db: 'KESISWAAN', kolom: ['id', 'tanggal', 'NIS', 'kegiatan', 'surah_ayat', 'jumlah', 'satuan', 'paraf_guru', 'status', 'catatan'], teks: ['NIS'] },
  Catatan_BK: { db: 'KESISWAAN', kolom: ['id', 'NIS', 'tanggal', 'kategori', 'catatan', 'tampil_ke_ortu', 'BK'], teks: ['NIS'] },
  Rekap_Hadir: { db: 'KESISWAAN', kolom: ['id', 'NIS', 'bulan', 'H', 'I', 'S', 'A', 'sesi', 'per_mapel', 'datang', 'terlambat', 'diperbarui'], teks: ['NIS', 'bulan'] },
  Konseling: { db: 'KESISWAAN', kolom: ['id', 'NIS', 'tanggal', 'topik', 'uraian', 'tindak_lanjut', 'BK', 'status'], teks: ['NIS'] },
  /* Modul Infak (skill gas-tagihan-pembayaran) */
  Tagihan: { db: 'KESISWAAN', kolom: ['id', 'NIS', 'jenis', 'periode', 'kode_tagihan', 'nama_tagihan', 'jumlah_asal', 'potongan', 'jumlah', 'alasan_potongan', 'status', 'tanggal_terbit', 'jatuh_tempo', 'tanggal_lunas', 'diterbitkan_oleh', 'keterangan'], teks: ['NIS', 'periode', 'kode_tagihan'] },
  Pembayaran: { db: 'KESISWAAN', kolom: ['id', 'id_tagihan', 'NIS', 'jumlah', 'metode', 'no_referensi', 'bukti_id', 'status', 'tanggal_bayar', 'pembayar', 'diverifikasi_oleh', 'diverifikasi_pada', 'catatan', 'grup_bayar', 'no_kwitansi', 'lebih'], teks: ['NIS'] },
  Potongan_Tagihan: { db: 'KESISWAAN', kolom: ['id', 'NIS', 'tipe', 'nilai', 'berlaku', 'mulai', 'sampai', 'alasan', 'aktif', 'oleh', 'dibuat'], teks: ['NIS', 'mulai', 'sampai'] },
  Reminder_Log: { db: 'KESISWAAN', kolom: ['id', 'kunci', 'jenis', 'NIS', 'id_tagihan', 'jumlah', 'jatuh_tempo', 'status', 'tanggal'], teks: ['NIS'] },

  /* ===== D. DB_ANTIBULLYING (terkunci) ===== */
  Laporan: { db: 'ANTIBULLYING', pk: 'kode_tiket', kolom: ['kode_tiket', 'tanggal', 'kategori', 'kronologi', 'lokasi_kejadian', 'waktu_kejadian', 'terlapor', 'anonim', 'id_pelapor_terenkripsi', 'bukti_id', 'tingkat', 'status', 'penanggung_jawab', 'diperbarui'] },
  Tindak_Lanjut: { db: 'ANTIBULLYING', kolom: ['id', 'kode_tiket', 'tanggal', 'penanggung_jawab', 'tindakan', 'hasil'] },
  Persetujuan_KS: { db: 'ANTIBULLYING', kolom: ['id', 'kode_tiket', 'keputusan', 'catatan', 'tanggal'] }
};

/* ---------- Peran (PRD §3.1) ---------- */
CC.PERAN = {
  SA: { label: 'Super Admin', badge: 'ADMIN SISTEM', eksekutif: true },
  KS: { label: 'Kepala Sekolah', badge: 'ADMIN UTAMA (KEPALA SEKOLAH)', eksekutif: true },
  WK: { label: 'Wakasek Kurikulum', badge: 'ADMIN UTAMA (WAKASEK KURIKULUM)', eksekutif: true },
  KY: { label: 'Ketua Yayasan', badge: 'KETUA YAYASAN', eksekutif: true },
  PP: { label: 'Pengawas Provinsi', badge: 'PENGAWAS PROVINSI', eksekutif: true },
  GR: { label: 'Guru', badge: 'GURU', eksekutif: false },
  TU: { label: 'Tata Usaha', badge: 'TATA USAHA', eksekutif: false },
  SW: { label: 'Siswa', badge: 'SISWA', eksekutif: false },
  OT: { label: 'Orang Tua / Wali', badge: 'ORANG TUA / WALI', eksekutif: false }
};
CC.SUB_GURU = ['GURU', 'BK', 'WALI', 'KESISWAAN'];
CC.PEGAWAI_ROLES = ['SA', 'KS', 'WK', 'KY', 'PP', 'GR', 'TU'];
CC.EKSEKUTIF = ['SA', 'KS', 'WK', 'KY', 'PP'];

/* Cakupan per peran (panel "Fungsi & Cakupan Data Akun" di dashboard) */
CC.CAKUPAN = [
  { r: 'SA', judul: 'Super Admin', tanda: 'KENDALI TEKNIS PENUH', isi: 'Akun, konfigurasi GPS & poin, database, reset tahunan, impersonate (tercatat).' },
  { r: 'KS', judul: 'Kepala Sekolah', tanda: 'VALIDASI AKHIR', isi: 'Monitoring global, validasi SKP & Inovasi, persetujuan SP akhir & kasus berat, pengumuman.' },
  { r: 'WK', judul: 'Wakasek Kurikulum', tanda: 'FOKUS KBM & KURIKULUM', isi: 'Validasi Jurnal KBM, kelola kelas & mapel, supervisi Kelas Belajar & asesmen.' },
  { r: 'KY', judul: 'Ketua Yayasan', tanda: 'HANYA BACA', isi: 'Dashboard makro mutu lembaga.' },
  { r: 'PP', judul: 'Pengawas Provinsi', tanda: 'SUPERVISI', isi: 'Supervisi KBM & E-Kinerja, unduh bukti akreditasi BerkasKu.' },
  { r: 'GR', judul: 'Guru / BK / Wali Kelas', tanda: 'FOKUS KBM & LAYANAN', isi: 'Jurnal, presensi, Kelas Belajar, bank soal & ujian CBT, nilai & analisis, kedisiplinan; BK menangani konseling & anti-bullying.' },
  { r: 'TU', judul: 'Tata Usaha', tanda: 'ADMINISTRASI', isi: 'Buku induk, mutasi, kartu QR, kepegawaian, rekap presensi, BerkasKu, Infak.' },
  { r: 'SW', judul: 'Siswa', tanda: 'DATA DIRI', isi: 'Kartu QR digital, presensi, Kelas Belajar, AlquranKU, lapor bullying (anonim).' },
  { r: 'OT', judul: 'Orang Tua', tanda: 'PANTAU ANAK', isi: 'Laporan perkembangan akademik, kehadiran, kedisiplinan/SP, catatan BK, Infak, pintasan WA wali kelas.' }
];

/* ---------- Menu sidebar (PRD §7.5) — difilter RBAC di server ----------
 * sub: syarat sub_role untuk peran GR (mis. hanya BK/Kesiswaan)          */
CC.MENU = [
  { id: 'dashboard', label: 'Dashboard', ikon: 'grid', roles: 'SA KS WK KY PP GR TU SW OT', grup: 'utama' },
  { id: 'absen', label: 'Absen & Setting Lokasi', ikon: 'pin', roles: 'SA KS WK KY PP GR TU', grup: 'utama', tag: 'Live' },
  { id: 'scan', label: 'Scan QR', ikon: 'qr', roles: 'SA GR TU SW', grup: 'utama' },
  { id: 'ekinerja', label: 'E-Kinerja', ikon: 'clipboard', roles: 'SA KS WK KY PP GR TU', grup: 'utama', badge: 'skp' },
  { id: 'jurnal', label: 'Jurnal Mengajar (KBM)', ikon: 'book', roles: 'SA KS WK KY PP GR', grup: 'utama', badge: 'jurnal' },
  { id: 'kelas-belajar', label: 'Kelas Belajar', ikon: 'play', roles: 'SA KS WK KY PP GR SW OT', grup: 'utama', tag: 'Aktif' },
  { id: 'kendali-mutu', label: 'Kartu Kendali Mutu', ikon: 'shieldCheck', roles: 'SA KS WK KY PP GR', grup: 'utama' },
  { id: 'data-siswa', label: 'Data Siswa', ikon: 'users', roles: 'SA KS WK GR TU', grup: 'utama', badge: 'siswa' },
  { id: 'presensi-siswa', label: 'Presensi Siswa KBM', ikon: 'calendar', roles: 'SA KS WK KY PP GR TU SW OT', grup: 'utama' },
  { id: 'asesmen', label: 'Asesmen, CBT & Laporan', ikon: 'award', roles: 'SA KS WK KY PP GR TU SW OT', grup: 'utama', tag: 'CBT' },
  { id: 'rekap-kbm', label: 'Rekapitulasi KBM', ikon: 'chart', roles: 'SA KS WK KY PP GR TU', grup: 'utama' },
  { id: 'disiplin', label: 'Kedisiplinan & SP', ikon: 'alert', roles: 'SA KS WK KY GR TU SW OT', grup: 'utama', badge: 'sp' },
  { id: 'bullying', label: 'Anti-Bullying', ikon: 'shield', roles: 'SA KS GR SW', sub: ['BK', 'KESISWAAN'], grup: 'utama', tag: 'Aman' },
  { id: 'konseling', label: 'Konseling BK', ikon: 'heart', roles: 'SA KS GR OT', sub: ['BK'], grup: 'utama' },
  { id: 'alquranku', label: "Al-Qur'anku", ikon: 'moon', roles: 'SA KS WK GR SW OT', grup: 'utama', badge: 'quran' },
  { id: 'inovasi', label: 'Portofolio Inovasi Guru', ikon: 'bulb', roles: 'SA KS WK KY PP GR', grup: 'utama', badge: 'inovasi' },
  { id: 'berkasku', label: 'Berkasku (Arsip)', ikon: 'folder', roles: 'SA KS WK KY PP GR TU', grup: 'utama', badge: 'berkas' },
  { id: 'infak', label: 'Infak & Pembayaran', ikon: 'wallet', roles: 'SA KS KY TU SW OT', grup: 'utama', badge: 'infak' },
  { id: 'data-pegawai', label: 'Data Guru & Tendik (TU)', ikon: 'idcard', roles: 'SA KS WK KY TU', grup: 'utama' },
  { id: 'kelas-mapel', label: 'Data Kelas & Mapel', ikon: 'layers', roles: 'SA KS WK GR TU', grup: 'utama' },
  { id: 'pengumuman', label: 'Pengumuman', ikon: 'megaphone', roles: 'SA KS WK KY PP GR TU SW OT', grup: 'utama' },
  { id: 'birthday', label: 'Ulang Tahun (Birthday)', ikon: 'cake', roles: 'SA KS TU', grup: 'utama', badge: 'ultah' },
  { id: 'notifikasi', label: 'Notifikasi WA & CRM', ikon: 'chat', roles: 'SA KS TU', grup: 'utama' },
  { id: 'profil-lembaga', label: 'Profil Lembaga', ikon: 'building', roles: 'SA KS WK KY PP GR TU', grup: 'akun' },
  { id: 'profil-saya', label: 'Profil & Kartu ID Saya', ikon: 'user', roles: 'SA KS WK KY PP GR TU SW OT', grup: 'akun' },
  { id: 'akun', label: 'Manajemen Akun & Audit Log', ikon: 'key', roles: 'SA', grup: 'akun', tag: 'Admin' },
  { id: 'pengaturan', label: 'Konfigurasi Sistem', ikon: 'gear', roles: 'SA', grup: 'akun', tag: 'Admin' },
  { id: 'reset', label: 'Reset Data Tahunan', ikon: 'refresh', roles: 'SA', grup: 'akun', tag: 'Admin' }
];

/* ---------- Konfigurasi bawaan (sheet Config) ---------- */
CC.CONFIG_BAWAAN = {
  NAMA_SEKOLAH: ['SMA Muhammadiyah Pangandaran', 'Nama sekolah'],
  TA_AKTIF: ['2026/2027', 'Tahun ajaran aktif'],
  SEMESTER: ['Ganjil', 'Semester aktif'],
  JAM_MASUK: ['07:00', 'Batas jam masuk pegawai (WIB)'],
  JAM_PULANG_MIN: ['15:00', 'Absen pulang terbuka mulai (WIB)'],
  JAM_MASUK_SISWA: ['07:00', 'Batas jam datang siswa (WIB)'],
  RADIUS_DEFAULT: ['100', 'Radius geofence bawaan (meter)'],
  TOLERANSI_AKURASI: ['50', 'Akurasi GPS maksimum yang diterima (meter)'],
  WAJIB_QR_LOKASI: ['TIDAK', 'YA = absen pegawai wajib scan QR Lokasi + GPS'],
  QR_SESI_DETIK: ['60', 'Masa berlaku token QR Sesi (detik)'],
  BATAS_POIN: ['25', 'Batas poin pembinaan'],
  POIN_SP1: ['25', 'Total poin untuk SP 1'],
  POIN_SP2: ['50', 'Total poin untuk SP 2'],
  POIN_SP3: ['75', 'Total poin untuk SP 3'],
  NOTIF_ALPA_ORTU: ['YA', 'Kirim WA ke orang tua bila siswa Alpa'],
  NOTIF_WA_AKTIF: ['TIDAK', 'Saklar utama WhatsApp (Fonnte)'],
  NOTIF_EMAIL_AKTIF: ['TIDAK', 'Saklar utama email'],
  NOTIF_MATRIKS: ['', 'JSON matriks per kejadian (kosong = bawaan)'],
  BLAST_BATCH: ['20', 'Ukuran batch blast WA'],
  BLAST_JEDA: ['5', 'Jeda antar pesan blast (detik)'],
  INFAK_LABEL: ['Infak', 'Nama tagihan bulanan (Infak/SPP)'],
  INFAK_NOMINAL: ['150000', 'Nominal infak bulanan bawaan (Rp)'],
  INFAK_JATUH_TEMPO: ['10', 'Tanggal jatuh tempo tiap bulan'],
  INFAK_REKENING: ['BSI 7123456789 a.n. SMA Muhammadiyah Pangandaran', 'Rekening tujuan transfer'],
  APP_URL: ['', 'URL frontend (GitHub Pages) untuk tautan di pesan WA'],
  WA_WALI_DEFAULT: ['', 'Nomor WA cadangan bila wali kelas tidak punya nomor']
};

/* Pengaturan yang boleh dikirim ke peramban (allowlist, skill rahasia R6) */
CC.SETTING_PUBLIK = ['NAMA_SEKOLAH', 'TA_AKTIF', 'SEMESTER', 'JAM_MASUK', 'JAM_PULANG_MIN', 'JAM_MASUK_SISWA', 'RADIUS_DEFAULT',
  'TOLERANSI_AKURASI', 'WAJIB_QR_LOKASI', 'QR_SESI_DETIK', 'BATAS_POIN', 'POIN_SP1', 'POIN_SP2', 'POIN_SP3', 'INFAK_LABEL', 'INFAK_NOMINAL',
  'INFAK_JATUH_TEMPO', 'INFAK_REKENING', 'APP_URL', 'NOTIF_WA_AKTIF', 'NOTIF_EMAIL_AKTIF', 'NOTIF_ALPA_ORTU', 'BLAST_BATCH', 'BLAST_JEDA'];

CC.KATEGORI_BERKAS = ['Surat Masuk', 'Surat Keluar', 'SK', 'Akreditasi', 'Ijazah-Sertifikat', 'KK-SK', 'Dokumen Lembaga'];
CC.KATEGORI_BULLY = ['Verbal (ejekan/hinaan)', 'Fisik', 'Sosial (pengucilan)', 'Siber (media sosial/chat)', 'Seksual', 'Pemalakan', 'Lainnya'];


/* ---------- 01-inti.js ---------- */
/* =====================================================================
 * SIMONIKA Terpadu — LOGIKA INTI (murni, berkas bersama server & demo)
 * Hanya memakai CC.env: db, now, uuid, hmac, hash, acak, lock, seq,
 * b64e/b64d, enkripsi/dekripsi, drive, revokedSejak, info.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.A = CC.A || {};
CC.env = CC.env || {};

/* ---------- Galat & util dasar ---------- */
CC.galat = function (code, message, fields) { var e = new Error(message); e.code = code; if (fields) e.fields = fields; return e; };
CC.wajib = function (o, daftar) {
  var f = {};
  daftar.forEach(function (k) { if (o[k] === undefined || o[k] === null || String(o[k]).trim() === '') f[k] = 'Wajib diisi'; });
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Lengkapi isian yang wajib.', f);
};
CC.str = function (v) { return v === undefined || v === null ? '' : String(v).trim(); };
CC.num = function (v) { if (typeof v === 'number') return v; var n = parseFloat(String(v || '').replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
CC.ya = function (v) { v = String(v || '').toUpperCase(); return v === 'YA' || v === 'Y' || v === 'TRUE' || v === '1'; };
CC.daftar = function (s) { return String(s || '').split(/[\s,;]+/).filter(Boolean); };
CC.id = function (prefix) {
  var w = CC.wib(CC.env.now()), r = CC.env.acak(5, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  return prefix + '-' + w.tgl.slice(2).replace(/-/g, '') + r;
};
CC.salin = function (o) { return JSON.parse(JSON.stringify(o)); };
CC.json = function (s, def) { if (s && typeof s === 'object') return s; try { return s ? JSON.parse(s) : def; } catch (e) { return def; } };

/* ---------- Waktu WIB (Asia/Jakarta, UTC+7 tanpa DST) ---------- */
CC.HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
CC.BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
CC.wib = function (d) {
  d = d instanceof Date ? d : new Date(d || CC.env.now());
  var w = new Date(d.getTime() + 7 * 3600e3), p = function (n) { return (n < 10 ? '0' : '') + n; };
  var tgl = w.getUTCFullYear() + '-' + p(w.getUTCMonth() + 1) + '-' + p(w.getUTCDate());
  return {
    tgl: tgl, bulan: tgl.slice(0, 7), jam: p(w.getUTCHours()) + ':' + p(w.getUTCMinutes()),
    jamd: p(w.getUTCHours()) + ':' + p(w.getUTCMinutes()) + ':' + p(w.getUTCSeconds()),
    menit: w.getUTCHours() * 60 + w.getUTCMinutes(), hari: CC.HARI[w.getUTCDay()], dow: w.getUTCDay(),
    iso: tgl + ' ' + p(w.getUTCHours()) + ':' + p(w.getUTCMinutes()) + ':' + p(w.getUTCSeconds())
  };
};
CC.keMenit = function (hhmm) { var m = String(hhmm || '').match(/(\d{1,2})[:.](\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; };
CC.tglLabel = function (s) {
  var m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})/); if (!m) return String(s || '');
  return (+m[3]) + ' ' + CC.BULAN[+m[2] - 1].slice(0, 3) + ' ' + m[1];
};
CC.bulanLabel = function (s) { var m = String(s || '').match(/(\d{4})-(\d{2})/); return m ? CC.BULAN[+m[2] - 1] + ' ' + m[1] : String(s || ''); };
CC.tambahHari = function (tgl, n) { var d = new Date(tgl + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
CC.selisihHari = function (a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); };
CC.rupiah = function (n) { n = Math.round(CC.num(n)); return 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

/* ---------- Jarak Haversine (meter) — dihitung di server (FR-ABS-01) ---------- */
CC.jarak = function (lat1, lng1, lat2, lng2) {
  var R = 6371000, r = Math.PI / 180;
  var dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

/* ---------- Nomor WA (3 titik normalisasi — skill notifikasi) ---------- */
CC.hp08 = function (v) { var s = String(v || '').replace(/\D/g, ''); if (!s) return ''; if (s.indexOf('62') === 0) s = '0' + s.slice(2); else if (s[0] === '8') s = '0' + s; return s; };
CC.hp62 = function (v) { var s = CC.hp08(v); return s ? '62' + s.slice(1) : ''; };
CC.hpValid = function (v) { return /^08\d{7,12}$/.test(CC.hp08(v)); };
CC.emailValid = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); };
CC.isiTemplate = function (t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined && v[k] !== null ? v[k] : ''; }); };
CC.samarkan = function (v) { v = String(v || ''); return !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); };
CC.samarNama = function (n) { return String(n || '').split(/\s+/).map(function (w) { return w ? w[0] + '***' : ''; }).join(' '); };

/* ---------- Akses tabel ---------- */
CC.db = function () { return CC.env.db; };
CC.semua = function (t) { return CC.env.db.all(t); };
CC.satu = function (t, pk) { return pk === undefined || pk === null || pk === '' ? null : CC.env.db.get(t, String(pk)); };
CC.peta = function (t, kolom) { var m = {}; CC.semua(t).forEach(function (r) { m[String(r[kolom || CC.pk(t)])] = r; }); return m; };
CC.pk = function (t) { return (CC.SKEMA[t] && CC.SKEMA[t].pk) || 'id'; };

/* Config & Profil (memo per eksekusi: CC._memo direset adaptor tiap permintaan) */
CC._memo = {};
CC.memo = function (k, fn) { if (!(k in CC._memo)) CC._memo[k] = fn(); return CC._memo[k]; };
CC.cfg = function (k) {
  var m = CC.memo('cfg', function () { var o = {}; CC.semua('Config').forEach(function (r) { o[r.kunci] = r.nilai; }); return o; });
  var v = m[k];
  if ((v === undefined || v === '') && CC.CONFIG_BAWAAN[k]) v = CC.CONFIG_BAWAAN[k][0];
  return v === undefined || v === null ? '' : String(v);
};
CC.cfgNum = function (k) { return CC.num(CC.cfg(k)); };
CC.profil = function () { return CC.memo('profil', function () { var o = {}; CC.semua('Profil_Lembaga').forEach(function (r) { o[r.kunci] = r.nilai; }); return o; }); };

/* Peta nama (join tampilan) */
CC.mSiswa = function () { return CC.memo('mSiswa', function () { return CC.peta('Siswa', 'NIS'); }); };
CC.mPegawai = function () { return CC.memo('mPegawai', function () { return CC.peta('Pegawai', 'NIP'); }); };
CC.mKelas = function () { return CC.memo('mKelas', function () { return CC.peta('Kelas'); }); };
CC.mMapel = function () { return CC.memo('mMapel', function () { return CC.peta('Mapel'); }); };
CC.mUser = function () { return CC.memo('mUser', function () { return CC.peta('Users'); }); };
CC.nSiswa = function (nis) { var s = CC.mSiswa()[nis]; return s ? s.nama : nis; };
CC.nPegawai = function (nip) { var s = CC.mPegawai()[nip]; return s ? s.nama : nip; };
CC.nKelas = function (id) { var s = CC.mKelas()[id]; return s ? s.nama : id; };
CC.nMapel = function (id) { var s = CC.mMapel()[id]; return s ? s.nama : id; };
CC.siswaAktif = function () { return CC.semua('Siswa').filter(function (s) { return (s.status || 'aktif') === 'aktif'; }); };

/* ---------- Token sesi HMAC tanpa penyimpanan (skill rahasia R8) ---------- */
CC.SESI_JAM = 12;
CC.token = {
  terbit: function (p) { var body = CC.env.b64e(JSON.stringify(p)); return body + '.' + CC.env.hmac(body, 'SESSION'); },
  baca: function (t) {
    var parts = String(t || '').split('.');
    if (parts.length !== 2 || !CC.samaAman(CC.env.hmac(parts[0], 'SESSION'), parts[1])) return null;
    try { return JSON.parse(CC.env.b64d(parts[0])); } catch (e) { return null; }
  }
};
CC.samaAman = function (a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
CC.buatToken = function (user, peranAktif, imp) {
  var now = CC.env.now().getTime(), roles = CC.daftar(user.role);
  return CC.token.terbit({ u: user.id, r: peranAktif || roles[0], rs: roles, s: user.sub_role || '', f: user.ref_id || '', n: user.nama || user.username, i: now, x: now + CC.SESI_JAM * 3600e3, imp: imp || null });
};
CC.verifikasiToken = function (token, sesi) {
  var p = CC.token.baca(token); sesi = sesi || {};
  if (!p || !p.x || p.x < CC.env.now().getTime()) return null;
  var rev = CC.env.revokedSejak ? CC.env.revokedSejak(p.u) : 0;
  if (rev && p.i < rev) return null;
  if (p.imp) { var revA = CC.env.revokedSejak ? CC.env.revokedSejak(p.imp.u) : 0; if (revA && p.i < revA) return null; }
  var umur = CC.env.now().getTime() - p.i;
  if (umur > CC.SESI_JAM * 3600e3 / 2) { var baru = Object.assign({}, p); baru.i = CC.env.now().getTime(); baru.x = baru.i + CC.SESI_JAM * 3600e3; sesi.tokenBaru = CC.token.terbit(baru); }
  return { id: p.u, role: p.r, roles: p.rs || [p.r], sub: CC.daftar(p.s).map(function (x) { return x.toUpperCase(); }), ref: String(p.f || ''), nama: p.n, imp: p.imp || null, iat: p.i, exp: p.x };
};

/* ---------- RBAC (selalu di server — PRD §3.2) ---------- */
CC.punya = function (u, roles, sub) {
  if (!u) return false;
  if (roles === '*' || !roles) return true;
  var daftar = typeof roles === 'string' ? CC.daftar(roles) : roles;
  if (daftar.indexOf(u.role) < 0) return false;
  if (sub && u.role === 'GR') return sub.some(function (s) { return u.sub.indexOf(s) >= 0; });
  return true;
};
CC.isSub = function (u, s) { return u && u.role === 'GR' && u.sub.indexOf(s) >= 0; };
CC.isBKorKesiswaan = function (u) { return u.role === 'SA' || u.role === 'KS' || CC.isSub(u, 'BK') || CC.isSub(u, 'KESISWAAN'); };
CC.semuaData = function (u) { return ['SA', 'KS', 'WK', 'KY', 'PP', 'TU'].indexOf(u.role) >= 0; };

/* Lingkup data siswa per peran: null = semua, [] = tidak ada */
CC.kelasAjar = function (u) {
  var ta = CC.cfg('TA_AKTIF'), s = {};
  CC.semua('Penugasan_Mengajar').forEach(function (p) { if (p.NIP === u.ref && (!p.tahun_ajaran || p.tahun_ajaran === ta)) s[p.id_kelas] = 1; });
  return Object.keys(s);
};
CC.kelasWali = function (u) { return CC.semua('Kelas').filter(function (k) { return String(k.wali_kelas) === u.ref; }).map(function (k) { return k.id; }); };
CC.anakOrtu = function (u) { return CC.semua('OrangTua_Siswa').filter(function (r) { return r.id_user_ortu === u.id; }).map(function (r) { return String(r.NIS); }); };
CC.lingkupNIS = function (u) {
  return CC.memo('lingkup_' + u.id + u.role, function () {
    if (CC.semuaData(u)) return null;
    if (u.role === 'GR') {
      if (CC.isSub(u, 'BK') || CC.isSub(u, 'KESISWAAN')) return null;
      var kls = CC.kelasAjar(u).concat(CC.kelasWali(u));
      return CC.siswaAktif().filter(function (s) { return kls.indexOf(s.kelas) >= 0; }).map(function (s) { return String(s.NIS); });
    }
    if (u.role === 'SW') return [u.ref];
    if (u.role === 'OT') return CC.anakOrtu(u);
    return [];
  });
};
CC.bolehNIS = function (u, nis) { var l = CC.lingkupNIS(u); return l === null || l.indexOf(String(nis)) >= 0; };
CC.saringNIS = function (u, rows, kolom) { var l = CC.lingkupNIS(u); if (l === null) return rows; var s = {}; l.forEach(function (n) { s[n] = 1; }); kolom = kolom || 'NIS'; return rows.filter(function (r) { return s[String(r[kolom])]; }); };

/* ---------- Audit Log (PRD §4.2E) ---------- */
CC.audit = function (ctx, aksi, objek, sebelum, sesudah) {
  var u = ctx && ctx.u, siapa = u ? (u.imp ? u.imp.n + ' (sebagai ' + u.nama + ')' : u.nama) : (ctx && ctx.anonim ? 'ANONIM' : 'sistem');
  var bersih = function (o) { if (o === undefined || o === null || o === '') return ''; o = CC.redaksi(typeof o === 'object' ? o : { nilai: o }); var s = JSON.stringify(o); return s.length > 1500 ? s.slice(0, 1500) + '…' : s; };
  CC.env.db.append('Audit_Log', [{ id: CC.id('LOG'), waktu: CC.wib().iso, user: siapa, peran: u ? u.role : '', aksi: aksi, objek: objek || '', sebelum: bersih(sebelum), sesudah: bersih(sesudah), ip_ua: (ctx && ctx.ua) || '' }]);
};
CC.POLA_RAHASIA = /(token|password|passwd|sandi|secret|rahasia|credential|api[_-]?key|apikey|hash|salt|authorization|otp|pin|pelapor)/i;
CC.redaksi = function (o, d) {
  d = d || 0; if (o === null || typeof o !== 'object' || d > 4) return o;
  if (Array.isArray(o)) return o.map(function (x) { return CC.redaksi(x, d + 1); });
  var out = {}; Object.keys(o).forEach(function (k) { out[k] = CC.POLA_RAHASIA.test(k) ? '[DISAMARKAN]' : CC.redaksi(o[k], d + 1); }); return out;
};

/* ---------- Pintu eksekusi aksi ---------- */
CC.handle = function (req) {
  CC._memo = {};
  var a = CC.A[req.action], p = req.payload || {}, sesi = {};
  if (!a) return { ok: false, error: { code: 'VALIDATION', message: 'Aksi "' + req.action + '" tidak dikenal.' } };
  var u = null;
  if (!a.publik) {
    u = CC.verifikasiToken(req.token, sesi);
    if (!u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi berakhir. Silakan masuk kembali.' } };
    if (!CC.punya(u, a.roles, a.sub)) return { ok: false, error: { code: 'FORBIDDEN', message: 'Anda tidak memiliki akses untuk tindakan ini.' } };
    if (u.imp && a.tanpaImpersonate) return { ok: false, error: { code: 'FORBIDDEN', message: 'Tindakan ini tidak tersedia saat mode Akses Akun (impersonate).' } };
  }
  var ctx = { u: u, req: req, ua: req.ua || '', sesi: sesi };
  try {
    var data = a.tulis ? CC.env.lock(function () { CC._memo = {}; return a.fn(ctx, p); }) : a.fn(ctx, p);
    var res = { ok: true, data: data === undefined ? null : data };
    if (sesi.tokenBaru) res.tokenBaru = sesi.tokenBaru;
    return res;
  } catch (e) {
    if (!e.code) { try { console.error('[' + req.action + '] ' + (e.stack || e.message)); } catch (x) { } }
    return { ok: false, error: { code: e.code || 'SERVER', message: e.code ? e.message : 'Terjadi kesalahan di server: ' + e.message, fields: e.fields || null } };
  }
};
/* Pendaftaran aksi ringkas */
CC.aksi = function (nama, def) { CC.A[nama] = def; };
CC.baca = function (nama, roles, fn, opsi) { CC.A[nama] = Object.assign({ roles: roles, tulis: false, fn: fn }, opsi || {}); };
CC.tulis = function (nama, roles, fn, opsi) { CC.A[nama] = Object.assign({ roles: roles, tulis: true, fn: fn }, opsi || {}); };

/* ---------- Mesin sumber data generik (CRUD + RBAC + lingkup) ----------
 * CC.RES[nama] = {
 *   tabel, baca:'roles', tulis:'roles', hapus:'roles' (default = tulis),
 *   sub: { baca:[..], tulis:[..] } syarat sub_role GR,
 *   lingkup(ctx, rows) → rows yang boleh dilihat,
 *   bolehUbah(ctx, row) → true/false (baris milik sendiri, status Draft, dll),
 *   kolom: daftar kolom yang boleh diisi dari klien,
 *   wajib: [...], isi(ctx, row, lama) → validasi/isi otomatis,
 *   perkaya(ctx, rows) → tambah kolom tampilan (_nama, _kelas…),
 *   urut: 'kolom' (desc bila diawali '-'), setelah(ctx, row, lama, aksi)
 * }                                                                      */
CC.RES = CC.RES || {};
CC.res = function (nama, def) { CC.RES[nama] = def; };
CC._res = function (nama) { var r = CC.RES[nama]; if (!r) throw CC.galat('VALIDATION', 'Sumber data "' + nama + '" tidak dikenal.'); return r; };
CC._cekRes = function (ctx, r, jenis) {
  var roles = jenis === 'baca' ? r.baca : jenis === 'hapus' ? (r.hapus || r.tulis) : r.tulis;
  var sub = r.sub && r.sub[jenis === 'hapus' ? 'tulis' : jenis];
  if (!CC.punya(ctx.u, roles, sub)) throw CC.galat('FORBIDDEN', 'Anda tidak memiliki akses ' + (jenis === 'baca' ? 'melihat' : 'mengubah') + ' data ini.');
};
CC.urutkan = function (rows, urut) {
  if (!urut) return rows;
  var desc = urut[0] === '-', k = desc ? urut.slice(1) : urut;
  return rows.slice().sort(function (a, b) { var x = String(a[k] || ''), y = String(b[k] || ''); return desc ? (x < y ? 1 : x > y ? -1 : 0) : (x < y ? -1 : x > y ? 1 : 0); });
};
CC.saring = function (rows, f) {
  if (!f) return rows;
  var dari = f._dari, sampai = f._sampai, kt = f._kolomTgl || 'tanggal';
  return rows.filter(function (r) {
    for (var k in f) {
      if (k[0] === '_' || f[k] === '' || f[k] === null || f[k] === undefined) continue;
      if (String(r[k]) !== String(f[k])) return false;
    }
    var t = String(r[kt] || '').slice(0, 10);
    if (dari && t && t < dari) return false;
    if (sampai && t && t > sampai) return false;
    return true;
  });
};
CC.baca('res.list', '*', function (ctx, p) {
  var r = CC._res(p.r); CC._cekRes(ctx, r, 'baca');
  var rows = CC.semua(r.tabel);
  if (r.lingkup) rows = r.lingkup(ctx, rows, p);
  rows = CC.saring(rows, p.f);
  rows = CC.urutkan(rows, r.urut);
  if (p.batas) rows = rows.slice(0, p.batas);
  rows = rows.map(function (x) { var o = Object.assign({}, x); (r.sembunyi || []).forEach(function (k) { delete o[k]; }); return o; });
  if (r.perkaya) rows = r.perkaya(ctx, rows) || rows;
  return rows;
});
CC.tulis('res.save', '*', function (ctx, p) {
  var r = CC._res(p.r); CC._cekRes(ctx, r, 'tulis');
  var t = r.tabel, pk = CC.pk(t), masuk = p.row || {}, row = {};
  (r.kolom || []).forEach(function (k) { if (masuk[k] !== undefined) row[k] = typeof masuk[k] === 'string' ? masuk[k].trim() : masuk[k]; });
  var idLama = masuk[pk] !== undefined && masuk[pk] !== '' ? String(masuk[pk]) : null;
  var lama = idLama ? CC.satu(t, idLama) : null;
  if (idLama && !lama && !r.pkManual) throw CC.galat('NOT_FOUND', 'Data tidak ditemukan (mungkin sudah dihapus).');
  if (lama && r.lingkup && !r.lingkup(ctx, [lama], {}).length) throw CC.galat('FORBIDDEN', 'Data ini di luar cakupan akun Anda.');
  if (lama && r.bolehUbah && !r.bolehUbah(ctx, lama)) throw CC.galat('FORBIDDEN', 'Data ini tidak dapat diubah lagi (sudah divalidasi atau bukan milik Anda).');
  if (r.wajib) CC.wajib(Object.assign({}, lama || {}, row), r.wajib);
  if (r.isi) r.isi(ctx, row, lama);
  /* unggah berkas bersamaan dengan simpan (1 perjalanan jaringan) */
  if (masuk._berkas && masuk._berkas.data) {
    var kb = masuk._berkas.kolom || (r.berkasKolom || [])[0];
    if (!r.folder || (r.berkasKolom || []).indexOf(kb) < 0) throw CC.galat('VALIDATION', 'Unggah berkas tidak tersedia untuk data ini.');
    row[kb] = CC.simpanBerkas(masuk._berkas, r.folder(ctx, Object.assign({}, lama || {}, row)), ctx);
    if (r.setelahBerkas) r.setelahBerkas(ctx, row, masuk._berkas);
  }
  var hasil;
  if (lama) { CC.env.db.update(t, idLama, row); hasil = Object.assign({}, lama, row); }
  else {
    if (!row[pk]) row[pk] = r.buatId ? r.buatId(ctx, row) : CC.id(r.prefix || 'ID');
    if (CC.satu(t, row[pk])) throw CC.galat('VALIDATION', 'Data dengan kunci "' + row[pk] + '" sudah ada.', (function () { var o = {}; o[pk] = 'Sudah dipakai'; return o; })());
    CC.semuaKolom(t).forEach(function (k) { if (row[k] === undefined) row[k] = ''; });
    CC.env.db.insert(t, [row]); hasil = row;
  }
  if (r.setelah) r.setelah(ctx, hasil, lama, lama ? 'ubah' : 'tambah');
  if (r.audit !== false) CC.audit(ctx, (lama ? 'UBAH ' : 'TAMBAH ') + t, hasil[pk], lama, row);
  return hasil;
});
CC.tulis('res.hapus', '*', function (ctx, p) {
  var r = CC._res(p.r); CC._cekRes(ctx, r, 'hapus');
  var lama = CC.satu(r.tabel, p.id); if (!lama) throw CC.galat('NOT_FOUND', 'Data tidak ditemukan.');
  if (r.lingkup && !r.lingkup(ctx, [lama], {}).length) throw CC.galat('FORBIDDEN', 'Data ini di luar cakupan akun Anda.');
  if (r.bolehHapus ? !r.bolehHapus(ctx, lama) : (r.bolehUbah && !r.bolehUbah(ctx, lama))) throw CC.galat('FORBIDDEN', 'Data ini tidak dapat dihapus.');
  CC.env.db.hapus(r.tabel, String(p.id));
  if (r.setelah) r.setelah(ctx, null, lama, 'hapus');
  CC.audit(ctx, 'HAPUS ' + r.tabel, p.id, lama, null);
  return { id: p.id };
});
CC.semuaKolom = function (t) { return (CC.SKEMA[t] && CC.SKEMA[t].kolom) || []; };

/* Lingkup umum yang sering dipakai */
CC.L = {
  nis: function (kolom) { return function (ctx, rows) { return CC.saringNIS(ctx.u, rows, kolom || 'NIS'); }; },
  milikPegawai: function (kolom) {   // pegawai biasa hanya miliknya; eksekutif & TU melihat semua
    return function (ctx, rows) { var u = ctx.u; if (CC.EKSEKUTIF.indexOf(u.role) >= 0) return rows; return rows.filter(function (r) { return String(r[kolom || 'NIP']) === u.ref; }); };
  }
};
CC.perkayaNIS = function (rows, kolom) {
  var m = CC.mSiswa(), k = kolom || 'NIS';
  return rows.map(function (r) { var s = m[r[k]] || {}; return Object.assign({}, r, { _nama: s.nama || r[k], _kelas: CC.nKelas(s.kelas) || '', _id_kelas: s.kelas || '' }); });   // salinan: baris cache tidak diubah
};
CC.perkayaNIP = function (rows, kolom, ke) {
  var m = CC.mPegawai(); return rows.map(function (r) { var s = m[r[kolom || 'NIP']], o = Object.assign({}, r); o[ke || '_pegawai'] = s ? s.nama : (r[kolom || 'NIP'] || ''); return o; });
};

/* ---------- Unggah berkas (kecil: base64 lewat API; besar: sesi resumable) ---------- */
CC.MAKS_UNGGAH = 8 * 1024 * 1024;
CC.simpanBerkas = function (berkas, folder, ctx) {
  if (!berkas || !berkas.data) return '';
  var ukuran = Math.floor(String(berkas.data).length * 3 / 4);
  if (ukuran > CC.MAKS_UNGGAH) throw CC.galat('VALIDATION', 'Berkas terlalu besar (maks. 8 MB). Untuk video gunakan unggah langsung / YouTube.');
  return CC.env.drive.simpan(berkas.data, berkas.nama || 'berkas', berkas.mime || 'application/octet-stream', folder);
};


/* ---------- 10-auth.js ---------- */
/* =====================================================================
 * SIMONIKA — AUTENTIKASI, BOOT, AKSES AKUN, IMPERSONATE, MANAJEMEN AKUN
 * PRD §5.1 (FR-AUTH-01..05)
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.cariUser = function (username) {
  var u = String(username || '').trim().toLowerCase();
  return CC.semua('Users').filter(function (r) { return String(r.username).toLowerCase() === u; })[0] || null;
};
CC.sandiKuat = function (s) { s = String(s || ''); return s.length >= 8 && /\d/.test(s) && /[A-Za-z]/.test(s); };
CC.sandiAcak = function () { var s = CC.env.acak(8, 'abcdefghjkmnpqrstuvwxyz23456789'); return /\d/.test(s) && /[a-z]/.test(s) ? s : CC.sandiAcak(); };
CC.aturSandi = function (row, sandi) { var salt = CC.env.uuid(); row.salt = salt; row.hash_sandi = CC.env.hash(sandi, salt); return row; };

/* Profil "me" dari user + data induk */
CC.profilSaya = function (u) {
  var me = { id: u.id, nama: u.nama, role: u.role, roles: u.roles, sub: u.sub, ref: u.ref, imp: u.imp ? { nama: u.imp.n } : null,
    peranLabel: (CC.PERAN[u.role] || {}).label, badge: (CC.PERAN[u.role] || {}).badge };
  if (CC.PEGAWAI_ROLES.indexOf(u.role) >= 0) {
    var p = CC.mPegawai()[u.ref];
    if (p) { me.nama = p.nama || me.nama; me.nip = p.NIP; me.nuptk = p.NUPTK; me.jabatan = p.jabatan; me.foto = p.foto_id; me.kategori = p.kategori; me.tgl_lahir = p.tgl_lahir; }
    if (u.role === 'GR' && u.sub.length) me.badge = u.sub.filter(function (s) { return s !== 'GURU'; }).concat(['GURU']).join(' / ');
  } else if (u.role === 'SW') {
    var s = CC.mSiswa()[u.ref];
    if (s) { me.nama = s.nama; me.nis = s.NIS; me.nisn = s.NISN; me.kelas = CC.nKelas(s.kelas); me.id_kelas = s.kelas; me.foto = s.foto_id; me.qr = CC.qrSiswa(s); }
  } else if (u.role === 'OT') {
    me.anak = CC.anakOrtu(u).map(function (nis) { var s = CC.mSiswa()[nis] || {}; return { nis: nis, nama: s.nama || nis, kelas: CC.nKelas(s.kelas), id_kelas: s.kelas, foto: s.foto_id }; });
  }
  if (me.badge && u.role === 'WK') me.badge = 'ADMIN UTAMA (WAKASEK KURIKULUM)';
  return me;
};
/* QR kartu siswa: S.<NIS>.<hmac8> — statis, dapat dicabut dengan mengganti qr_token */
CC.qrSiswa = function (s) { return 'SMNS.' + s.NIS + '.' + CC.env.hmac('S|' + s.NIS + '|' + (s.qr_token || ''), 'QR').slice(0, 10); };
CC.bacaQrSiswa = function (kode) {
  var m = String(kode || '').trim().match(/^SMNS\.([^.]+)\.([A-Za-z0-9_-]{10})$/); if (!m) return null;
  var s = CC.mSiswa()[m[1]]; if (!s) return null;
  return CC.samaAman(CC.qrSiswa(s), m[0]) ? s : null;
};

CC.menuUntuk = function (u) {
  return CC.MENU.filter(function (m) { return CC.punya(u, m.roles, m.sub); }).map(function (m) {
    var o = { id: m.id, label: m.label, ikon: m.ikon, tag: m.tag || '', badge: m.badge || '', grup: m.grup };
    if (m.id === 'dashboard' && CC.EKSEKUTIF.indexOf(u.role) >= 0) o.label = 'Dashboard Eksekutif';
    if (m.id === 'absen' && (u.role === 'GR' || u.role === 'TU')) o.label = 'Absen & Presensi Saya';
    if (m.id === 'data-pegawai' && u.role === 'KY') o.label = 'Data Guru & Tendik';
    return o;
  });
};

CC.badgeUntuk = function (u) {
  var b = {}, n = function (arr) { return arr.length; }, rl = u.role;
  try {
    if (rl === 'WK' || rl === 'SA') b.jurnal = n(CC.semua('Jurnal_KBM').filter(function (j) { return j.status === 'Diajukan'; }));
    else if (rl === 'GR') b.jurnal = n(CC.semua('Jurnal_KBM').filter(function (j) { return j.NIP === u.ref && j.status === 'Ditolak'; }));
    if (rl === 'KS' || rl === 'SA') {
      b.skp = n(CC.semua('SKP').filter(function (s) { return s.status === 'Diajukan' || s.status === 'Dinilai'; }));
      b.inovasi = n(CC.semua('Inovasi').filter(function (s) { return s.status === 'Diajukan'; }));
      b.sp = n(CC.semua('SP').filter(function (s) { return s.status === 'Diajukan'; }));
    } else if (rl === 'GR' || rl === 'TU') {
      b.skp = n(CC.semua('SKP').filter(function (s) { return s.NIP === u.ref && s.status === 'Draft'; }));
    }
    if (['SA', 'KS', 'WK', 'TU', 'GR'].indexOf(rl) >= 0) b.siswa = rl === 'GR' ? (CC.lingkupNIS(u) || CC.siswaAktif()).length : CC.siswaAktif().length;
    if (CC.isSub(u, 'KESISWAAN')) b.sp = n(CC.semua('Poin_Rekap').filter(function (p) { return CC.num(p.total_poin) >= CC.cfgNum('BATAS_POIN') && !p.level_sp_terakhir; }));
    if (rl === 'GR') b.quran = n(CC.saringNIS(u, CC.semua('AlquranKU'), 'NIS').filter(function (a) { return a.status === 'Menunggu'; }));
    if (rl === 'SW') { var hari = CC.wib().tgl; b.quranTag = CC.semua('AlquranKU').some(function (a) { return a.NIS === u.ref && a.tanggal === hari; }) ? '' : 'Belum Tadarus'; }
    if (['SA', 'KS', 'WK', 'KY', 'PP', 'GR', 'TU'].indexOf(rl) >= 0) b.berkas = n(CC.semua('BerkasKu'));
    if (rl === 'TU' || rl === 'SA') { var g = {}; CC.semua('Pembayaran').forEach(function (p) { if (p.status === 'Menunggu') g[p.grup_bayar] = 1; }); b.infak = Object.keys(g).length; }
    if (rl === 'OT' || rl === 'SW') { var nis = rl === 'SW' ? [u.ref] : CC.anakOrtu(u); b.infak = n(CC.semua('Tagihan').filter(function (t) { return nis.indexOf(String(t.NIS)) >= 0 && (t.status === 'Belum Bayar' || t.status === 'Terlambat'); })); }
    if (rl === 'SA' || rl === 'KS' || rl === 'TU') b.ultah = CC.ultahDalam(0).length;
  } catch (e) { /* badge tidak boleh menggagalkan boot */ }
  return b;
};

CC.settingPublik = function () { var o = {}; CC.SETTING_PUBLIK.forEach(function (k) { o[k] = CC.cfg(k); }); return o; };

/* ---------- Aksi ---------- */
/* Login TIDAK memakai kunci tulis: verifikasi sandi berjalan paralel; catatan Sesi_Login & last_login di-flush singkat sesudahnya */
CC.baca('auth.login', null, function (ctx, p) {
  var uname = CC.str(p.username).toLowerCase(), kunciGagal = 'gagal_' + uname;
  if (!uname || !p.sandi) throw CC.galat('VALIDATION', 'Username dan sandi wajib diisi.', { username: !uname ? 'Wajib' : null, sandi: !p.sandi ? 'Wajib' : null });
  if (CC.env.hitung(kunciGagal, 0) >= 5) throw CC.galat('RATE_LIMIT', 'Terlalu banyak percobaan gagal. Coba lagi 15 menit lagi.');
  var user = CC.cariUser(uname), darurat = false;
  if (!user && CC.env.darurat && CC.env.darurat(uname, p.sandi)) { user = { id: 'darurat', username: 'darurat', nama: 'Akses Darurat', role: 'SA', sub_role: '', ref_id: '', status: 'aktif' }; darurat = true; }
  var cocok = darurat || (user && user.salt && CC.samaAman(CC.env.hash(p.sandi, user.salt), user.hash_sandi));
  if (!cocok) {
    CC.env.hitung(kunciGagal, 900);
    CC.env.db.append('Sesi_Login', [{ id: CC.id('LGN'), waktu: CC.wib().iso, user: uname, peran: '', hasil: 'GAGAL', ua: ctx.ua }]);
    throw CC.galat('AUTH_FAILED', 'Username atau sandi salah.');
  }
  if (String(user.status || 'aktif') !== 'aktif') throw CC.galat('AUTH_FAILED', 'Akun Anda dinonaktifkan. Hubungi Admin.');
  CC.env.reset(kunciGagal);
  var token = CC.buatToken(user);
  if (!darurat) CC.env.db.update('Users', user.id, { last_login: CC.wib().iso });
  CC.env.db.append('Sesi_Login', [{ id: CC.id('LGN'), waktu: CC.wib().iso, user: user.username, peran: CC.daftar(user.role)[0], hasil: 'OK', ua: ctx.ua }]);
  return { token: token, wajibGanti: CC.ya(user.wajib_ganti) };
}, { publik: true });

CC.baca('auth.boot', '*', function (ctx) {
  var u = ctx.u, me = CC.profilSaya(u), set = CC.settingPublik(), prof = CC.profil(), w = CC.wib();
  var hikmah = CC.semua('Hikmah').filter(function (h) { return CC.ya(h.aktif || 'YA') && (!h.sasaran || h.sasaran === 'SEMUA' || (h.sasaran === 'SISWA') === (u.role === 'SW' || u.role === 'OT')); })
    .sort(function (a, b) { return CC.num(a.urutan) - CC.num(b.urutan); }).slice(0, 8)
    .map(function (h) { return { kategori: h.kategori, sumber: h.sumber, arab: h.teks_arab, terjemah: h.terjemah, hikmah: h.hikmah }; });
  var user = CC.satu('Users', u.imp ? u.imp.u : u.id);
  return {
    me: me, menu: CC.menuUntuk(u), badge: CC.badgeUntuk(u), setting: set,
    sekolah: { nama: set.NAMA_SEKOLAH, ta: set.TA_AKTIF, semester: set.SEMESTER, alamat: prof.alamat || '', logo: prof.logo_id || '', logo_v: prof.logo_id ? (prof.logo_v || prof.logo_id) : (prof.logo_v || ''), tagline: prof.tagline || '' },
    peranTersedia: u.imp ? [u.role] : (user ? CC.daftar(user.role) : u.roles),
    wajibGanti: user ? CC.ya(user.wajib_ganti) : false,
    hikmah: hikmah, pengumuman: CC.pengumumanUntuk(u).slice(0, 3),
    server: { tgl: w.tgl, jam: w.jamd, hari: w.hari, mode: (CC.env.info || {}).mode || 'server' }
  };
});

CC.tulis('auth.gantiPeran', '*', function (ctx, p) {
  var u = ctx.u; if (u.imp) throw CC.galat('FORBIDDEN', 'Tidak dapat berganti peran saat mode impersonate.');
  var user = CC.satu('Users', u.id); if (!user) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  if (CC.daftar(user.role).indexOf(p.role) < 0) throw CC.galat('FORBIDDEN', 'Peran tersebut tidak terdaftar pada akun Anda.');
  CC.audit(ctx, 'GANTI PERAN', u.role + ' → ' + p.role);
  return { token: CC.buatToken(user, p.role) };
});

CC.tulis('auth.gantiSandi', '*', function (ctx, p) {
  var u = ctx.u; if (u.imp || u.id === 'darurat') throw CC.galat('FORBIDDEN', 'Ganti sandi tidak tersedia untuk sesi ini.');
  var user = CC.satu('Users', u.id);
  if (!user || !CC.samaAman(CC.env.hash(p.lama || '', user.salt), user.hash_sandi)) throw CC.galat('VALIDATION', 'Sandi lama salah.', { lama: 'Sandi lama salah' });
  if (!CC.sandiKuat(p.baru)) throw CC.galat('VALIDATION', 'Sandi baru minimal 8 karakter, berisi huruf dan angka.', { baru: 'Minimal 8 karakter, huruf + angka' });
  if (p.baru === p.lama) throw CC.galat('VALIDATION', 'Sandi baru harus berbeda.', { baru: 'Harus berbeda dari sandi lama' });
  var patch = CC.aturSandi({ wajib_ganti: '' }, p.baru);
  CC.env.db.update('Users', u.id, patch);
  CC.env.cabutSesi(u.id);
  CC.audit(ctx, 'GANTI SANDI', u.id);
  return { token: CC.buatToken(Object.assign({}, user, patch), u.role) };
});

CC.tulis('auth.impersonate', 'SA', function (ctx, p) {
  var t = CC.satu('Users', p.userId); if (!t) throw CC.galat('NOT_FOUND', 'Akun tujuan tidak ditemukan.');
  if (CC.daftar(t.role).indexOf('SA') >= 0) throw CC.galat('FORBIDDEN', 'Tidak dapat mengakses sesama Super Admin.');
  var peran = p.role && CC.daftar(t.role).indexOf(p.role) >= 0 ? p.role : CC.daftar(t.role)[0];
  CC.audit(ctx, 'IMPERSONATE MULAI', t.username + ' (' + peran + ')');
  return { token: CC.buatToken(t, peran, { u: ctx.u.id, n: ctx.u.nama }) };
}, { tanpaImpersonate: true });

CC.tulis('auth.akhiriImpersonate', '*', function (ctx) {
  var u = ctx.u; if (!u.imp) throw CC.galat('VALIDATION', 'Anda tidak sedang dalam mode Akses Akun.');
  var admin = u.imp.u === 'darurat' ? { id: 'darurat', username: 'darurat', nama: 'Akses Darurat', role: 'SA' } : CC.satu('Users', u.imp.u);
  if (!admin) throw CC.galat('AUTH_REQUIRED', 'Akun admin tidak ditemukan. Silakan masuk ulang.');
  CC.audit(ctx, 'IMPERSONATE SELESAI', u.nama);
  return { token: CC.buatToken(admin, 'SA') };
});

/* ---------- Manajemen akun (Super Admin) ---------- */
CC.res('akun', {
  tabel: 'Users', baca: 'SA', tulis: 'SA', sembunyi: ['hash_sandi', 'salt'], urut: 'username', prefix: 'USR',
  kolom: ['id', 'username', 'role', 'sub_role', 'ref_id', 'nama', 'status'], wajib: ['username', 'role', 'nama'],
  isi: function (ctx, row, lama) {
    if (row.username) {
      row.username = row.username.toLowerCase().replace(/\s+/g, '');
      var lain = CC.cariUser(row.username); if (lain && (!lama || lain.id !== lama.id)) throw CC.galat('VALIDATION', 'Username sudah dipakai.', { username: 'Sudah dipakai' });
    }
    if (row.role) { var bad = CC.daftar(row.role).filter(function (r) { return !CC.PERAN[r]; }); if (bad.length) throw CC.galat('VALIDATION', 'Peran tidak dikenal: ' + bad.join(', '), { role: 'Gunakan kode SA/KS/WK/KY/PP/GR/TU/SW/OT' }); row.role = CC.daftar(row.role).join(','); }
    if (row.sub_role) row.sub_role = CC.daftar(row.sub_role).map(function (s) { return s.toUpperCase(); }).join(',');
    if (!lama) { row.status = row.status || 'aktif'; row.dibuat = CC.wib().iso; row.wajib_ganti = 'YA'; ctx._sandiAwal = CC.sandiAcak(); CC.aturSandi(row, ctx._sandiAwal); }
  },
  setelah: function (ctx, row, lama, aksi) {
    if (aksi === 'tambah') row._sandiAwal = ctx._sandiAwal;
    if (lama && row && row.status && row.status !== 'aktif') CC.env.cabutSesi(lama.id);
    if (lama && row && row.role && row.role !== lama.role) CC.env.cabutSesi(lama.id);
    if (row) { delete row.hash_sandi; delete row.salt; }
  },
  bolehHapus: function (ctx, r) { return r.id !== ctx.u.id; }
});

CC.tulis('akun.resetSandi', 'SA', function (ctx, p) {
  var t = CC.satu('Users', p.id); if (!t) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  var sandi = CC.sandiAcak();
  CC.env.db.update('Users', t.id, CC.aturSandi({ wajib_ganti: 'YA' }, sandi));
  CC.env.cabutSesi(t.id);
  CC.audit(ctx, 'RESET SANDI', t.username);
  return { username: t.username, sandi: sandi };
}, { tanpaImpersonate: true });

/* Buat akun massal untuk siswa / orang tua / pegawai yang belum punya akun */
CC.tulis('akun.buatMassal', 'SA', function (ctx, p) {
  var jenis = p.jenis, hasil = [], ada = {}, users = CC.semua('Users');
  users.forEach(function (x) { ada[String(x.username).toLowerCase()] = x; });
  var buat = function (username, nama, role, sub, ref) {
    if (ada[username]) return null;
    var sandi = CC.sandiAcak(), row = CC.aturSandi({ id: CC.id('USR'), username: username, role: role, sub_role: sub || '', ref_id: ref, nama: nama, status: 'aktif', wajib_ganti: 'YA', last_login: '', dibuat: CC.wib().iso }, sandi);
    CC.env.db.insert('Users', [row]); ada[username] = row; hasil.push({ username: username, sandi: sandi, nama: nama, peran: role }); return row;
  };
  var filterKelas = p.kelas || '';
  if (jenis === 'siswa' || jenis === 'ortu') {
    CC.siswaAktif().filter(function (s) { return !filterKelas || s.kelas === filterKelas; }).forEach(function (s) {
      if (jenis === 'siswa') buat(String(s.NIS).toLowerCase(), s.nama, 'SW', '', s.NIS);
      else {
        var un = 'ortu' + String(s.NIS).toLowerCase(), row = buat(un, s.nama_ortu || ('Wali ' + s.nama), 'OT', '', s.NIS) || ada[un];
        var link = CC.semua('OrangTua_Siswa').some(function (l) { return l.id_user_ortu === row.id && String(l.NIS) === String(s.NIS); });
        if (!link) CC.env.db.insert('OrangTua_Siswa', [{ id: CC.id('OTS'), id_user_ortu: row.id, NIS: s.NIS, hubungan: 'Orang Tua' }]);
      }
    });
  } else if (jenis === 'pegawai') {
    CC.semua('Pegawai').filter(function (g) { return (g.status || 'aktif') === 'aktif'; }).forEach(function (g) {
      var role = g.kategori === 'TU' ? 'TU' : 'GR', sub = g.kategori === 'BK' ? 'BK' : (g.kategori === 'TU' ? '' : 'GURU');
      buat(String(g.NIP).toLowerCase().replace(/\s+/g, ''), g.nama, role, sub, g.NIP);
    });
  } else throw CC.galat('VALIDATION', 'Jenis harus siswa, ortu, atau pegawai.');
  CC.audit(ctx, 'BUAT AKUN MASSAL', jenis, null, { jumlah: hasil.length });
  return { dibuat: hasil.length, akun: hasil };
}, { tanpaImpersonate: true });

CC.baca('akun.daftarImpersonate', 'SA', function () {
  return CC.semua('Users').filter(function (x) { return CC.daftar(x.role).indexOf('SA') < 0 && (x.status || 'aktif') === 'aktif'; })
    .map(function (x) { return { id: x.id, username: x.username, nama: x.nama, role: x.role }; })
    .sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
});

CC.baca('audit.list', 'SA', function (ctx, p) {
  var rows = CC.env.db.ekor('Audit_Log', Math.min(CC.num(p.batas) || 300, 1000)).reverse(), q = CC.str(p.q).toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.user + ' ' + r.aksi + ' ' + r.objek).toLowerCase().indexOf(q) >= 0; });
  return rows;
});
CC.baca('login.list', 'SA', function (ctx, p) { return CC.env.db.ekor('Sesi_Login', Math.min(CC.num(p.batas) || 200, 1000)).reverse(); });


/* ---------- 20-presensi.js ---------- */
/* =====================================================================
 * SIMONIKA — PRESENSI PEGAWAI (GPS + QR Lokasi) & PRESENSI HARIAN SISWA
 * PRD §5.2 (FR-ABS-01..07), §5.4 FR-SIS-02/06
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_PEGAWAI = 'SA KS WK KY PP GR TU';

/* ---------- Lokasi & QR Lokasi ---------- */
CC.lokasiAktif = function () {
  return CC.semua('Lokasi').filter(function (l) { return CC.ya(l.aktif || 'YA') && l.lat !== '' && l.lng !== ''; })
    .map(function (l) { return { id: l.id, nama: l.nama, lat: CC.num(l.lat), lng: CC.num(l.lng), radius: CC.num(l.radius_m) || CC.cfgNum('RADIUS_DEFAULT') || 100, qr_versi: l.qr_versi || '1' }; });
};
CC.qrLokasi = function (l) { var v = String(l.qr_versi || '1'); return 'SMNL.' + l.id + '.' + v + '.' + CC.env.hmac('L|' + l.id + '|' + v, 'QR').slice(0, 10); };
CC.bacaQrLokasi = function (kode) {
  var m = String(kode || '').match(/SMNL\.([A-Za-z0-9_-]+)\.(\w+)\.([A-Za-z0-9_-]{10})/); if (!m) return null;
  var l = CC.satu('Lokasi', m[1]); if (!l || !CC.ya(l.aktif || 'YA')) return null;
  if (String(l.qr_versi || '1') !== m[2]) return { kedaluwarsa: true };
  return CC.samaAman(CC.qrLokasi(l), m[0]) ? { lokasi: l } : null;
};
/* Validasi posisi: kembalikan lokasi terdekat + jarak; lempar galat jelas bila ditolak (FR-ABS-07) */
CC.cekPosisi = function (ctx, p, wajibQr) {
  var lat = CC.num(p.lat), lng = CC.num(p.lng), akurasi = CC.num(p.akurasi);
  if (!lat || !lng) throw CC.galat('LOKASI', 'Lokasi GPS belum didapat. Aktifkan GPS/izin lokasi lalu coba lagi.');
  var tol = CC.cfgNum('TOLERANSI_AKURASI') || 50;
  if (akurasi > tol) throw CC.galat('LOKASI', 'Akurasi GPS ' + Math.round(akurasi) + ' m terlalu rendah (maks. ' + tol + ' m). Pindah ke area terbuka lalu coba lagi.');
  var lok = CC.lokasiAktif(); if (!lok.length) throw CC.galat('LOKASI', 'Titik lokasi sekolah belum diatur oleh Super Admin.');
  var terdekat = null;
  lok.forEach(function (l) { var d = CC.jarak(lat, lng, l.lat, l.lng); if (!terdekat || d < terdekat.jarak) terdekat = { l: l, jarak: d }; });
  var anomali = [];
  if (akurasi > 0 && akurasi < 1) anomali.push('akurasi tidak wajar (' + akurasi + ' m)');
  if (p.mock) anomali.push('terdeteksi lokasi palsu (mock)');
  if (/^-?\d+\.\d{0,3}$/.test(String(p.lat)) && /^-?\d+\.\d{0,3}$/.test(String(p.lng))) anomali.push('koordinat terlalu bulat');
  if (anomali.length) CC.audit(ctx, 'ANOMALI LOKASI', ctx.u ? ctx.u.ref : '', null, { lat: lat, lng: lng, akurasi: akurasi, catatan: anomali.join('; ') });
  if (p.mock) throw CC.galat('LOKASI', 'Lokasi tidak wajar terdeteksi (aplikasi lokasi palsu). Absen ditolak dan dicatat.');
  if (terdekat.jarak > terdekat.l.radius) throw CC.galat('LOKASI', 'Anda di luar area sekolah: ' + terdekat.jarak + ' m dari ' + terdekat.l.nama + ' (radius ' + terdekat.l.radius + ' m).', { jarak: terdekat.jarak });
  var metode = 'GPS';
  if (wajibQr || p.qr) {
    var q = CC.bacaQrLokasi(p.qr);
    if (!q) throw CC.galat('QR', wajibQr && !p.qr ? 'Absen wajib memindai QR Lokasi yang terpasang di sekolah.' : 'QR Lokasi tidak valid.');
    if (q.kedaluwarsa) throw CC.galat('QR', 'QR Lokasi sudah kedaluwarsa (diganti admin). Pindai QR terbaru.');
    var dq = CC.jarak(lat, lng, CC.num(q.lokasi.lat), CC.num(q.lokasi.lng)), rq = CC.num(q.lokasi.radius_m) || CC.cfgNum('RADIUS_DEFAULT');
    if (dq > rq) throw CC.galat('LOKASI', 'QR valid tetapi posisi Anda ' + dq + ' m dari ' + q.lokasi.nama + ' (radius ' + rq + ' m).');
    terdekat = { l: { id: q.lokasi.id, nama: q.lokasi.nama }, jarak: dq }; metode = 'QR+GPS';
  }
  return { lokasi: terdekat.l, jarak: terdekat.jarak, akurasi: Math.round(akurasi), metode: metode, anomali: anomali.join('; '), lat: lat, lng: lng };
};

CC.presensiPegawaiHari = function (nip, tgl) {
  return CC.semua('Presensi_Pegawai').filter(function (r) { return String(r.NIP) === String(nip) && r.tanggal === tgl; })[0] || null;
};
CC.pastikanPegawai = function (u) {
  var p = CC.mPegawai()[u.ref]; if (!p) throw CC.galat('VALIDATION', 'Akun Anda belum terhubung ke data pegawai (NIP). Hubungi TU/Admin.'); return p;
};

CC.baca('absen.status', CC.R_PEGAWAI, function (ctx) {
  var w = CC.wib(), u = ctx.u, rec = u.ref ? CC.presensiPegawaiHari(u.ref, w.tgl) : null;
  return {
    hari: w.hari, tgl: w.tgl, jam: w.jamd, rekaman: rec, punyaNIP: !!CC.mPegawai()[u.ref],
    jamMasuk: CC.cfg('JAM_MASUK'), jamPulangMin: CC.cfg('JAM_PULANG_MIN'), wajibQr: CC.ya(CC.cfg('WAJIB_QR_LOKASI')),
    toleransi: CC.cfgNum('TOLERANSI_AKURASI'), lokasi: CC.lokasiAktif().map(function (l) { return { id: l.id, nama: l.nama, lat: l.lat, lng: l.lng, radius: l.radius }; }),
    riwayat: CC.semua('Presensi_Pegawai').filter(function (r) { return String(r.NIP) === u.ref; }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; }).slice(0, 10)
  };
});

CC.tulis('absen.masuk', CC.R_PEGAWAI, function (ctx, p) {
  var u = ctx.u, peg = CC.pastikanPegawai(u), w = CC.wib(), ada = CC.presensiPegawaiHari(u.ref, w.tgl);
  if (ada && ada.jam_masuk) throw CC.galat('VALIDATION', 'Anda sudah absen masuk hari ini pukul ' + ada.jam_masuk + ' WIB.');
  if (ada && ['Izin', 'Sakit', 'Dinas'].indexOf(ada.status) >= 0) throw CC.galat('VALIDATION', 'Hari ini Anda tercatat ' + ada.status + '. Hubungi TU bila perlu koreksi.');
  var pos = CC.cekPosisi(ctx, p, CC.ya(CC.cfg('WAJIB_QR_LOKASI')));
  var status = w.menit <= CC.keMenit(CC.cfg('JAM_MASUK')) ? 'Tepat' : 'Terlambat';
  var row = { id: CC.id('PRP'), tanggal: w.tgl, NIP: peg.NIP, jam_masuk: w.jam, jam_pulang: '', lat_masuk: pos.lat, lng_masuk: pos.lng, lat_pulang: '', lng_pulang: '',
    jarak_m: pos.jarak, akurasi_m: pos.akurasi, metode: pos.metode, status: status, keterangan: '', lampiran_id: '', id_lokasi: pos.lokasi.id, anomali: pos.anomali };
  CC.env.db.insert('Presensi_Pegawai', [row]);
  return { rekaman: row, pesan: 'Absen masuk berhasil pukul ' + w.jam + ' WIB • ' + (status === 'Tepat' ? 'Tepat Waktu' : 'Terlambat') + ' • ' + pos.jarak + ' m dari ' + pos.lokasi.nama };
});

CC.tulis('absen.pulang', CC.R_PEGAWAI, function (ctx, p) {
  var u = ctx.u; CC.pastikanPegawai(u);
  var w = CC.wib(), ada = CC.presensiPegawaiHari(u.ref, w.tgl), batas = CC.cfg('JAM_PULANG_MIN');
  if (!ada || !ada.jam_masuk) throw CC.galat('VALIDATION', 'Anda belum absen masuk hari ini.');
  if (ada.jam_pulang) throw CC.galat('VALIDATION', 'Anda sudah absen pulang pukul ' + ada.jam_pulang + ' WIB.');
  if (w.menit < CC.keMenit(batas)) throw CC.galat('JAM', 'Absen pulang terkunci. Terbuka mulai ' + batas + ' WIB (sekarang ' + w.jam + ' WIB).');
  var pos = CC.cekPosisi(ctx, p, CC.ya(CC.cfg('WAJIB_QR_LOKASI')));
  var patch = { jam_pulang: w.jam, lat_pulang: pos.lat, lng_pulang: pos.lng };
  if (pos.anomali) patch.anomali = [ada.anomali, pos.anomali].filter(Boolean).join('; ');
  CC.env.db.update('Presensi_Pegawai', ada.id, patch);
  return { rekaman: Object.assign({}, ada, patch), pesan: 'Absen pulang berhasil pukul ' + w.jam + ' WIB. Terima kasih, semoga lelah menjadi lillah.' };
});

CC.tulis('absen.izin', CC.R_PEGAWAI, function (ctx, p) {
  var u = ctx.u, peg = CC.pastikanPegawai(u), w = CC.wib();
  if (['Izin', 'Sakit', 'Dinas'].indexOf(p.jenis) < 0) throw CC.galat('VALIDATION', 'Pilih jenis: Izin, Sakit, atau Dinas.', { jenis: 'Pilih salah satu' });
  CC.wajib(p, ['keterangan']);
  var mulai = p.mulai || w.tgl, selesai = p.selesai || mulai, n = CC.selisihHari(mulai, selesai);
  if (n < 0 || n > 14) throw CC.galat('VALIDATION', 'Rentang tanggal tidak valid (maks. 15 hari).', { selesai: 'Periksa tanggal' });
  if (CC.selisihHari(w.tgl, mulai) < -7) throw CC.galat('VALIDATION', 'Pengajuan mundur maksimal 7 hari. Hubungi TU untuk koreksi.');
  var lampiran = p.lampiran ? CC.simpanBerkas(p.lampiran, 'BUKTI_KINERJA/' + peg.NIP, ctx) : '';
  var rows = [];
  for (var i = 0; i <= n; i++) {
    var t = CC.tambahHari(mulai, i), ada = CC.presensiPegawaiHari(peg.NIP, t);
    if (ada && ada.jam_masuk) continue;
    var data = { status: p.jenis, keterangan: CC.str(p.keterangan), lampiran_id: lampiran, metode: 'Surat' };
    if (ada) CC.env.db.update('Presensi_Pegawai', ada.id, data);
    else { var r = Object.assign({ id: CC.id('PRP'), tanggal: t, NIP: peg.NIP, jam_masuk: '', jam_pulang: '', lat_masuk: '', lng_masuk: '', lat_pulang: '', lng_pulang: '', jarak_m: '', akurasi_m: '', id_lokasi: '', anomali: '' }, data); CC.env.db.insert('Presensi_Pegawai', [r]); }
    rows.push(t);
  }
  if (!rows.length) throw CC.galat('VALIDATION', 'Semua tanggal tersebut sudah tercatat hadir.');
  return { tanggal: rows, pesan: 'Pengajuan ' + p.jenis + ' tercatat untuk ' + rows.length + ' hari.' };
});

/* Rekap presensi pegawai (FR-ABS-05/06): termasuk "Belum Konfirmasi" untuk hari yang diminta */
CC.baca('absen.rekap', CC.R_PEGAWAI, function (ctx, p) {
  var u = ctx.u, w = CC.wib(), dari = p.dari || w.tgl, sampai = p.sampai || dari, semua = CC.EKSEKUTIF.indexOf(u.role) >= 0 || u.role === 'TU';
  var rows = CC.semua('Presensi_Pegawai').filter(function (r) { return r.tanggal >= dari && r.tanggal <= sampai && (semua || String(r.NIP) === u.ref); });
  if (p.NIP) rows = rows.filter(function (r) { return String(r.NIP) === String(p.NIP); });
  var mp = CC.mPegawai();
  rows = rows.map(function (r) { var g = mp[r.NIP] || {}; return Object.assign({}, r, { _nama: g.nama || r.NIP, _kategori: g.kategori || '', lat_masuk: undefined, lng_masuk: undefined, lat_pulang: undefined, lng_pulang: undefined }); });
  if (semua && dari === sampai && !p.NIP) {
    var sudah = {}; rows.forEach(function (r) { sudah[r.NIP] = 1; });
    CC.semua('Pegawai').filter(function (g) { return (g.status || 'aktif') === 'aktif' && !sudah[g.NIP]; }).forEach(function (g) {
      rows.push({ id: '', tanggal: dari, NIP: g.NIP, _nama: g.nama, _kategori: g.kategori, jam_masuk: '', jam_pulang: '', jarak_m: '', metode: '-', status: 'Belum Konfirmasi' });
    });
  }
  return rows.sort(function (a, b) { return (a.tanggal + (a.jam_masuk || '99')) < (b.tanggal + (b.jam_masuk || '99')) ? 1 : -1; });
});

CC.ringkasPresensiPegawai = function (tgl) {
  var aktif = CC.semua('Pegawai').filter(function (g) { return (g.status || 'aktif') === 'aktif'; }), sudah = {};
  var r = { total: aktif.length, hadir: 0, tepat: 0, terlambat: 0, izin: 0, belum: 0 };
  CC.semua('Presensi_Pegawai').forEach(function (x) {
    if (x.tanggal !== tgl || sudah[x.NIP]) return; sudah[x.NIP] = 1;
    if (x.jam_masuk) { r.hadir++; if (x.status === 'Terlambat') r.terlambat++; else r.tepat++; }
    else if (['Izin', 'Sakit', 'Dinas'].indexOf(x.status) >= 0) r.izin++;
  });
  r.belum = Math.max(0, r.total - r.hadir - r.izin);
  r.persen = r.total ? Math.round(r.hadir / r.total * 100) : 0;
  return r;
};

CC.tulis('absen.koreksi', 'SA TU', function (ctx, p) {
  CC.wajib(p, ['alasan', 'NIP', 'tanggal']);
  var ada = CC.presensiPegawaiHari(p.NIP, p.tanggal), patch = {};
  ['status', 'jam_masuk', 'jam_pulang'].forEach(function (k) { if (p[k] !== undefined) patch[k] = CC.str(p[k]); });
  patch.keterangan = 'Koreksi: ' + CC.str(p.alasan); patch.metode = 'Koreksi';
  if (ada) CC.env.db.update('Presensi_Pegawai', ada.id, patch);
  else CC.env.db.insert('Presensi_Pegawai', [Object.assign({ id: CC.id('PRP'), tanggal: p.tanggal, NIP: p.NIP, jam_masuk: '', jam_pulang: '', lat_masuk: '', lng_masuk: '', lat_pulang: '', lng_pulang: '', jarak_m: '', akurasi_m: '', lampiran_id: '', id_lokasi: '', anomali: '' }, patch)]);
  CC.audit(ctx, 'KOREKSI PRESENSI PEGAWAI', p.NIP + ' ' + p.tanggal, ada, patch);
  return { ok: true };
});

CC.res('lokasi', { tabel: 'Lokasi', baca: CC.R_PEGAWAI, tulis: 'SA', prefix: 'LOK', urut: 'nama',
  kolom: ['id', 'nama', 'lat', 'lng', 'radius_m', 'aktif'], wajib: ['nama', 'lat', 'lng'],
  isi: function (ctx, row, lama) {
    ['lat', 'lng'].forEach(function (k) { if (row[k] !== undefined && isNaN(parseFloat(row[k]))) throw CC.galat('VALIDATION', 'Koordinat tidak valid.', (function () { var o = {}; o[k] = 'Angka desimal, mis. -7.6852'; return o; })()); });
    if (!lama) { row.qr_versi = '1'; row.aktif = row.aktif || 'YA'; row.radius_m = row.radius_m || CC.cfg('RADIUS_DEFAULT'); }
  } });
CC.baca('lokasi.qr', 'SA TU', function () { return CC.lokasiAktif().map(function (l) { return { id: l.id, nama: l.nama, kode: CC.qrLokasi(l), versi: l.qr_versi }; }); });
CC.tulis('lokasi.rotasiQr', 'SA', function (ctx, p) {
  var l = CC.satu('Lokasi', p.id); if (!l) throw CC.galat('NOT_FOUND', 'Lokasi tidak ditemukan.');
  var v = String(CC.num(l.qr_versi || 1) + 1); CC.env.db.update('Lokasi', l.id, { qr_versi: v });
  CC.audit(ctx, 'ROTASI QR LOKASI', l.nama + ' v' + v); return { versi: v };
});

/* ---------- Presensi harian siswa (scan kartu di gerbang) ---------- */
CC.rekapHadir = function (nis, bulan) {
  var id = nis + '|' + bulan, r = CC.satu('Rekap_Hadir', id);
  if (!r) { r = { id: id, NIS: nis, bulan: bulan, H: 0, I: 0, S: 0, A: 0, sesi: 0, per_mapel: '{}', datang: 0, terlambat: 0, diperbarui: '' }; CC.env.db.insert('Rekap_Hadir', [r]); r = CC.satu('Rekap_Hadir', id) || r; }
  return r;
};
CC.harianHariIni = function (tgl) {
  var k = 'harian_' + tgl, m = CC.env.kv.get(k);
  if (!m) { m = {}; CC.env.db.ekor('Presensi_Siswa_Harian', 3000).forEach(function (r) { if (r.tanggal === tgl) m[r.NIS] = { jam: r.jam_datang, status: r.status }; }); CC.env.kv.put(k, m, 21600); }
  return m;
};
CC.tulis('harian.scan', 'SA TU GR', function (ctx, p) {
  var s = CC.bacaQrSiswa(p.kode) || (p.NIS && ctx.u.role !== 'GR' ? CC.mSiswa()[p.NIS] : null);
  if (!s) throw CC.galat('QR', 'Kartu QR tidak dikenali atau sudah tidak berlaku.');
  if ((s.status || 'aktif') !== 'aktif') throw CC.galat('VALIDATION', s.nama + ' berstatus ' + s.status + '.');
  var w = CC.wib(), m = CC.harianHariIni(w.tgl);
  if (m[s.NIS]) return { duplikat: true, siswa: { nis: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas) }, jam: m[s.NIS].jam, status: m[s.NIS].status, pesan: s.nama + ' sudah tercatat pukul ' + m[s.NIS].jam };
  var status = w.menit <= CC.keMenit(CC.cfg('JAM_MASUK_SISWA')) ? 'Hadir' : 'Terlambat';
  CC.env.db.append('Presensi_Siswa_Harian', [{ id: CC.id('PSH'), tanggal: w.tgl, NIS: s.NIS, jam_datang: w.jam, metode: p.kode ? 'Scan Kartu' : 'Manual', status: status, pencatat: ctx.u.nama }]);
  m[s.NIS] = { jam: w.jam, status: status }; CC.env.kv.put('harian_' + w.tgl, m, 21600);
  var rk = CC.rekapHadir(s.NIS, w.bulan);
  CC.env.db.update('Rekap_Hadir', rk.id, { datang: CC.num(rk.datang) + 1, terlambat: CC.num(rk.terlambat) + (status === 'Terlambat' ? 1 : 0), diperbarui: w.iso });
  return { siswa: { nis: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), foto: s.foto_id }, jam: w.jam, status: status, pesan: s.nama + ' • ' + status + ' ' + w.jam };
});
CC.baca('harian.list', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var w = CC.wib(), tgl = p.tanggal || w.tgl, m = tgl === w.tgl ? CC.harianHariIni(tgl) : (function () { var o = {}; CC.env.db.ekor('Presensi_Siswa_Harian', 6000).forEach(function (r) { if (r.tanggal === tgl) o[r.NIS] = { jam: r.jam_datang, status: r.status }; }); return o; })();
  var siswa = CC.saringNIS(ctx.u, CC.siswaAktif());
  if (p.kelas) siswa = siswa.filter(function (s) { return s.kelas === p.kelas; });
  return siswa.map(function (s) { var x = m[s.NIS]; return { NIS: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), id_kelas: s.kelas, jam: x ? x.jam : '', status: x ? x.status : 'Belum Datang' }; })
    .sort(function (a, b) { return (a.jam || '99') < (b.jam || '99') ? 1 : -1; });
});


/* ---------- 30-kbm.js ---------- */
/* =====================================================================
 * SIMONIKA — JURNAL KBM, SESI ABSENSI QR, PRESENSI MAPEL, KELAS BELAJAR,
 *            REKAP KBM, ASESMEN.  PRD §5.3, §5.4, §5.5
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_KBM_LIHAT = 'SA KS WK KY PP GR';

CC.penugasanSaya = function (u) {
  var ta = CC.cfg('TA_AKTIF');
  return CC.semua('Penugasan_Mengajar').filter(function (p) { return p.NIP === u.ref && (!p.tahun_ajaran || p.tahun_ajaran === ta); })
    .map(function (p) { return { id_kelas: p.id_kelas, kelas: CC.nKelas(p.id_kelas), id_mapel: p.id_mapel, mapel: CC.nMapel(p.id_mapel) }; });
};
CC.mengajar = function (u, kelas, mapel) { return u.role === 'SA' || CC.penugasanSaya(u).some(function (p) { return p.id_kelas === kelas && (!mapel || p.id_mapel === mapel); }); };
CC.rosterKelas = function (idKelas) { return CC.siswaAktif().filter(function (s) { return s.kelas === idKelas; }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; }); };

/* ---------- Buffer sesi (tahan lama: Script Properties di server) ---------- */
CC.bufSesi = function (id) { return CC.env.buffer.get('SESI_' + id) || { h: {}, dev: {} }; };
CC.simpanBufSesi = function (id, b) { CC.env.buffer.put('SESI_' + id, b); };
/* Token QR dinamis: HMAC(kunciSesi, jendela) — kunciSesi hanya diberikan ke guru pemilik sesi */
CC.kunciSesi = function (idSesi) { return CC.env.hmac('SESI|' + idSesi, 'QR').slice(0, 32); };
CC.tokenQr = function (kunci, jendela) { return CC.env.hmacKunci(String(jendela), kunci).slice(0, 12); };
CC.cekTokenQr = function (idSesi, token) {
  var det = CC.cfgNum('QR_SESI_DETIK') || 60, w = Math.floor(CC.env.now().getTime() / 1000 / det), k = CC.kunciSesi(idSesi);
  for (var d = -2; d <= 1; d++) if (CC.samaAman(CC.tokenQr(k, w + d), String(token || ''))) return true;
  return false;
};

CC.baca('kbm.penugasan', 'SA GR', function (ctx) {
  var pen = ctx.u.role === 'SA' ? CC.semua('Penugasan_Mengajar').map(function (p) { return { id_kelas: p.id_kelas, kelas: CC.nKelas(p.id_kelas), id_mapel: p.id_mapel, mapel: CC.nMapel(p.id_mapel) }; }) : CC.penugasanSaya(ctx.u);
  var aktif = CC.semua('Jurnal_KBM').filter(function (j) { return j.NIP === ctx.u.ref && j.status === 'Berlangsung'; })[0] || null;
  var kb = CC.semua('Kelas_Belajar').filter(function (k) { return k.NIP_pengampu === ctx.u.ref; }).map(function (k) { return { id: k.id, judul: k.judul, id_kelas: k.id_kelas, id_mapel: k.id_mapel }; });
  return { penugasan: pen, sesiAktif: aktif ? CC.infoSesiAktif(aktif) : null, kelasBelajar: kb };
});
CC.infoSesiAktif = function (j) {
  var s = CC.semua('Sesi_Absensi').filter(function (x) { return x.id_jurnal === j.id && x.status === 'Aktif'; })[0];
  return s ? { id_jurnal: j.id, id_sesi: s.id, kelas: CC.nKelas(j.id_kelas), mapel: CC.nMapel(j.id_mapel), jam_ke: j.jam_ke, mulai: s.mulai, mode_qr: s.mode_qr, kunci: CC.kunciSesi(s.id), detik: CC.cfgNum('QR_SESI_DETIK') || 60, epoch: CC.env.now().getTime() } : null;
};

CC.tulis('kbm.buka', 'SA GR', function (ctx, p) {
  var u = ctx.u; CC.wajib(p, ['id_kelas', 'id_mapel', 'materi', 'jam_ke']);
  if (!CC.mengajar(u, p.id_kelas, p.id_mapel)) throw CC.galat('FORBIDDEN', 'Anda tidak terdaftar mengajar mapel ini di kelas tersebut (Penugasan Mengajar).');
  var lain = CC.semua('Jurnal_KBM').filter(function (j) { return j.NIP === u.ref && j.status === 'Berlangsung'; })[0];
  if (lain) throw CC.galat('VALIDATION', 'Masih ada sesi berjalan (' + CC.nKelas(lain.id_kelas) + ' – ' + CC.nMapel(lain.id_mapel) + '). Tutup dulu sesi tersebut.');
  var w = CC.wib(), idJ = CC.id('JRN'), idS = CC.id('SES');
  var j = { id: idJ, tanggal: w.tgl, jam_ke: CC.str(p.jam_ke), NIP: u.ref, id_kelas: p.id_kelas, id_mapel: p.id_mapel, materi: CC.str(p.materi), tujuan: CC.str(p.tujuan),
    lampiran: JSON.stringify(p.lampiran || []), ringkasan_hadir: '', hadir: '', total: CC.rosterKelas(p.id_kelas).length, status: 'Berlangsung', validator: '', catatan_validasi: '', dibuka: w.iso, ditutup: '' };
  CC.env.db.insert('Jurnal_KBM', [j]);
  CC.env.db.insert('Sesi_Absensi', [{ id: idS, id_jurnal: idJ, token_aktif: 'HMAC-dinamis', mulai: w.iso, akhir: '', id_lokasi: '', mode_qr: p.mode_qr || 'keduanya', status: 'Aktif', baris_awal: '', jumlah_baris: '' }]);
  CC.simpanBufSesi(idS, { h: {}, dev: {} });
  return CC.infoSesiAktif(j);
});

CC.statusLabel = { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' };
CC.sesiAktif = function (idSesi) {
  var s = CC.satu('Sesi_Absensi', idSesi); if (!s) throw CC.galat('NOT_FOUND', 'Sesi tidak ditemukan.');
  if (s.status !== 'Aktif') throw CC.galat('VALIDATION', 'Sesi sudah ditutup.');
  var j = CC.satu('Jurnal_KBM', s.id_jurnal); return { s: s, j: j };
};
/* Scan TANPA kunci global: buffer sesi di server ditulis per siswa (kunci terpisah), jadi 36 siswa memindai bersamaan tidak saling antre */
CC.aksi('kbm.scanSesi', { roles: 'SW', tulis: false, fn: function (ctx, p) {
  var u = ctx.u, x = CC.sesiAktif(p.s), siswa = CC.mSiswa()[u.ref];
  if (!siswa) throw CC.galat('VALIDATION', 'Akun belum terhubung ke data siswa.');
  if (siswa.kelas !== x.j.id_kelas) throw CC.galat('FORBIDDEN', 'QR ini untuk kelas ' + CC.nKelas(x.j.id_kelas) + ', bukan kelas Anda.');
  if (x.s.mode_qr === 'kartu') throw CC.galat('VALIDATION', 'Sesi ini memakai scan Kartu QR oleh guru.');
  if (!CC.cekTokenQr(p.s, p.t)) throw CC.galat('QR', 'QR sudah kedaluwarsa. Pindai QR terbaru di layar guru.');
  var pos = CC.cekPosisi(ctx, p, false), b = CC.bufSesi(p.s), w = CC.wib();
  if (b.h[u.ref] && b.h[u.ref].s === 'H') return { duplikat: true, pesan: 'Kehadiran Anda sudah tercatat pukul ' + b.h[u.ref].w + '.' };
  if (p.dev) { var lain = b.dev[p.dev]; if (lain && lain !== u.ref) { CC.audit(ctx, 'ANOMALI PRESENSI', p.s, null, { perangkat_dipakai: lain }); throw CC.galat('VALIDATION', 'Perangkat ini sudah dipakai presensi siswa lain di sesi ini. Gunakan HP sendiri.'); } b.dev[p.dev] = u.ref; }
  b.h[u.ref] = { s: 'H', w: w.jam, m: 'QR Sesi', lat: pos.lat, lng: pos.lng, j: pos.jarak };
  CC.simpanBufSesi(p.s, b);
  return { pesan: 'Hadir tercatat • ' + CC.nMapel(x.j.id_mapel) + ' • ' + w.jam + ' WIB', mapel: CC.nMapel(x.j.id_mapel), jam: w.jam };
} });
CC.aksi('kbm.scanKartu', { roles: 'SA GR', tulis: false, fn: function (ctx, p) {
  var x = CC.sesiAktif(p.id_sesi); if (ctx.u.role !== 'SA' && x.j.NIP !== ctx.u.ref) throw CC.galat('FORBIDDEN', 'Bukan sesi Anda.');
  var s = CC.bacaQrSiswa(p.kode); if (!s) throw CC.galat('QR', 'Kartu QR tidak dikenali.');
  if (s.kelas !== x.j.id_kelas) throw CC.galat('VALIDATION', s.nama + ' bukan siswa kelas ' + CC.nKelas(x.j.id_kelas) + '.');
  var b = CC.bufSesi(p.id_sesi), w = CC.wib();
  if (b.h[s.NIS] && b.h[s.NIS].s === 'H') return { duplikat: true, siswa: s.nama, pesan: s.nama + ' sudah hadir (' + b.h[s.NIS].w + ')' };
  b.h[s.NIS] = { s: 'H', w: w.jam, m: 'Scan Kartu' }; CC.simpanBufSesi(p.id_sesi, b);
  return { siswa: s.nama, pesan: s.nama + ' • Hadir ' + w.jam };
} });
CC.tulis('kbm.koreksi', 'SA GR', function (ctx, p) {
  CC.wajib(p, ['id_sesi', 'NIS', 'status', 'alasan']);
  if (!CC.statusLabel[p.status]) throw CC.galat('VALIDATION', 'Status harus H/I/S/A.');
  var s = CC.satu('Sesi_Absensi', p.id_sesi); if (!s) throw CC.galat('NOT_FOUND', 'Sesi tidak ditemukan.');
  var j = CC.satu('Jurnal_KBM', s.id_jurnal); if (ctx.u.role !== 'SA' && j.NIP !== ctx.u.ref) throw CC.galat('FORBIDDEN', 'Bukan sesi Anda.');
  var w = CC.wib(), sebelum;
  if (s.status === 'Aktif') {
    var b = CC.bufSesi(p.id_sesi); sebelum = b.h[p.NIS]; b.h[p.NIS] = Object.assign({}, b.h[p.NIS] || {}, { s: p.status, w: (b.h[p.NIS] || {}).w || w.jam, m: 'Manual', a: CC.str(p.alasan) }); CC.simpanBufSesi(p.id_sesi, b);
  } else {
    if (CC.selisihHari(j.tanggal, w.tgl) > 3) throw CC.galat('VALIDATION', 'Koreksi setelah sesi ditutup hanya sampai 3 hari.');
    var rows = CC.detailSesiTertutup(s), idx = -1; rows.forEach(function (r, i) { if (String(r.NIS) === String(p.NIS)) idx = i; });
    if (idx < 0) throw CC.galat('NOT_FOUND', 'Siswa tidak ada di sesi ini.');
    sebelum = rows[idx];
    CC.env.db.ubahBaris('Presensi_Mapel', sebelum._baris || (CC.num(s.baris_awal) + idx), { status: p.status, metode: 'Manual', alasan: CC.str(p.alasan) });
    CC.geserRekap(p.NIS, j, sebelum.status, p.status);
    var hadir = rows.filter(function (r, i) { return (i === idx ? p.status : r.status) === 'H'; }).length;
    CC.env.db.update('Jurnal_KBM', j.id, { hadir: hadir, ringkasan_hadir: hadir + '/' + rows.length + ' (' + Math.round(hadir / Math.max(1, rows.length) * 100) + '%)' });
  }
  CC.audit(ctx, 'KOREKSI PRESENSI SISWA', p.id_sesi + ' ' + p.NIS, sebelum, { status: p.status, alasan: p.alasan });
  return { ok: true };
});
CC.baca('kbm.sesiLive', 'SA GR', function (ctx, p) {
  var x = CC.sesiAktif(p.id_sesi); if (ctx.u.role !== 'SA' && x.j.NIP !== ctx.u.ref) throw CC.galat('FORBIDDEN', 'Bukan sesi Anda.');
  var b = CC.bufSesi(p.id_sesi), roster = CC.rosterKelas(x.j.id_kelas);
  var daftar = roster.map(function (s) { var h = b.h[s.NIS]; return { NIS: s.NIS, nama: s.nama, status: h ? h.s : '', jam: h ? h.w : '', metode: h ? h.m : '' }; });
  var urutScan = daftar.filter(function (d) { return d.status === 'H'; }).sort(function (a, b2) { return a.jam < b2.jam ? 1 : -1; });
  return { jurnal: { id: x.j.id, kelas: CC.nKelas(x.j.id_kelas), mapel: CC.nMapel(x.j.id_mapel), jam_ke: x.j.jam_ke, materi: x.j.materi, dibuka: x.j.dibuka },
    hadir: urutScan.length, total: roster.length, daftar: daftar, terbaru: urutScan.slice(0, 6) };
});

/* Detail sesi tertutup: baca rentang baris log; cadangan pencarian bila baris bergeser */
CC.detailSesiTertutup = function (s) {
  var rows = s.baris_awal ? CC.env.db.rentang('Presensi_Mapel', CC.num(s.baris_awal), CC.num(s.jumlah_baris)) : [];
  if (!rows.length || rows.some(function (r) { return r.id_sesi !== s.id; })) rows = CC.env.db.cari('Presensi_Mapel', 'id_sesi', s.id);
  return rows;
};
CC.geserRekap = function (nis, j, lama, baru) {
  var rk = CC.rekapHadir(nis, j.tanggal.slice(0, 7)), pm = CC.json(rk.per_mapel, {}), m = pm[j.id_mapel] || { H: 0, I: 0, S: 0, A: 0 }, patch = {};
  if (lama && CC.statusLabel[lama]) { patch[lama] = Math.max(0, CC.num(rk[lama]) - 1); m[lama] = Math.max(0, (m[lama] || 0) - 1); }
  patch[baru] = CC.num(patch[baru] !== undefined ? patch[baru] : rk[baru]) + 1; m[baru] = (m[baru] || 0) + 1;
  pm[j.id_mapel] = m; patch.per_mapel = JSON.stringify(pm); patch.diperbarui = CC.wib().iso;
  if (!lama) patch.sesi = CC.num(rk.sesi) + 1;
  CC.env.db.update('Rekap_Hadir', rk.id, patch);
};

CC.tulis('kbm.tutup', 'SA GR', function (ctx, p) {
  var x = CC.sesiAktif(p.id_sesi); if (ctx.u.role !== 'SA' && x.j.NIP !== ctx.u.ref) throw CC.galat('FORBIDDEN', 'Bukan sesi Anda.');
  var b = CC.bufSesi(p.id_sesi), roster = CC.rosterKelas(x.j.id_kelas), w = CC.wib(), rows = [], hadir = 0, alpa = [];
  roster.forEach(function (s) {
    var h = b.h[s.NIS] || { s: 'A', w: '', m: 'Otomatis' };
    if (h.s === 'H') hadir++; if (h.s === 'A') alpa.push(s);
    rows.push({ id: CC.id('PMP'), id_sesi: x.s.id, NIS: s.NIS, waktu: h.w ? x.j.tanggal + ' ' + h.w : '', metode: h.m || '', lat: h.lat || '', lng: h.lng || '', jarak_m: h.j || '', status: h.s, alasan: h.a || '' });
    CC.geserRekap(s.NIS, x.j, null, h.s);
  });
  var pos = rows.length ? CC.env.db.append('Presensi_Mapel', rows) : { awal: '' };
  CC.env.db.update('Sesi_Absensi', x.s.id, { status: 'Selesai', akhir: w.iso, baris_awal: pos.awal, jumlah_baris: rows.length });
  var ringkas = hadir + '/' + roster.length + ' (' + Math.round(hadir / Math.max(1, roster.length) * 100) + '%)';
  var patch = { status: 'Diajukan', ringkasan_hadir: ringkas, hadir: hadir, total: roster.length, ditutup: w.iso };
  if (p.materi) patch.materi = CC.str(p.materi);
  if (p.lampiran) patch.lampiran = JSON.stringify(p.lampiran);
  CC.env.db.update('Jurnal_KBM', x.j.id, patch);
  CC.env.buffer.hapus('SESI_' + x.s.id);
  if (CC.ya(CC.cfg('NOTIF_ALPA_ORTU')) && alpa.length) {
    alpa.forEach(function (s) {
      var k = 'alpa_' + w.tgl + '_' + s.NIS; if (CC.env.kv.get(k)) return; CC.env.kv.put(k, 1, 86400);
      CC.notif('SISWA_ALPA', { nama: s.nama_ortu || ('Wali ' + s.nama), hp: s.no_wa_ortu, email: s.email_ortu }, { siswa: s.nama, kelas: CC.nKelas(s.kelas), mapel: CC.nMapel(x.j.id_mapel), tanggal: CC.tglLabel(w.tgl), jam: x.j.jam_ke }, x.j.id);
    });
  }
  return { ringkasan: ringkas, pesan: 'Sesi ditutup. Jurnal diajukan ke Wakasek Kurikulum. Kehadiran ' + ringkas + '.' };
});

/* ---------- Daftar, detail, validasi & revisi jurnal ---------- */
CC.saringJurnal = function (ctx, p) {
  var u = ctx.u, rows = CC.semua('Jurnal_KBM');
  if (u.role === 'GR') rows = rows.filter(function (j) { return j.NIP === u.ref; });
  if (p.dari) rows = rows.filter(function (j) { return j.tanggal >= p.dari; });
  if (p.sampai) rows = rows.filter(function (j) { return j.tanggal <= p.sampai; });
  ['id_kelas', 'id_mapel', 'status', 'NIP'].forEach(function (k) { if (p[k]) rows = rows.filter(function (j) { return String(j[k]) === String(p[k]); }); });
  return rows;
};
CC.baca('kbm.list', CC.R_KBM_LIHAT, function (ctx, p) {
  var rows = CC.saringJurnal(ctx, p || {}), st = { total: rows.length, menunggu: 0, valid: 0, revisi: 0, berlangsung: 0 };
  rows.forEach(function (j) { if (j.status === 'Diajukan') st.menunggu++; else if (j.status === 'Valid') st.valid++; else if (j.status === 'Ditolak') st.revisi++; else if (j.status === 'Berlangsung') st.berlangsung++; });
  var mp = CC.mPegawai();
  rows = CC.urutkan(rows, '-dibuka').map(function (j) { return Object.assign({}, j, { _kelas: CC.nKelas(j.id_kelas), _mapel: CC.nMapel(j.id_mapel), _guru: (mp[j.NIP] || {}).nama || j.NIP, lampiran: CC.json(j.lampiran, []) }); });
  return { stat: st, rows: rows };
});
CC.baca('kbm.detail', CC.R_KBM_LIHAT, function (ctx, p) {
  var j = CC.satu('Jurnal_KBM', p.id); if (!j) throw CC.galat('NOT_FOUND', 'Jurnal tidak ditemukan.');
  if (ctx.u.role === 'GR' && j.NIP !== ctx.u.ref) throw CC.galat('FORBIDDEN', 'Bukan jurnal Anda.');
  var s = CC.semua('Sesi_Absensi').filter(function (x) { return x.id_jurnal === j.id; })[0], det = [];
  if (s && s.status === 'Selesai') { var ms = CC.mSiswa(); det = CC.detailSesiTertutup(s).map(function (r) { return { NIS: r.NIS, nama: (ms[r.NIS] || {}).nama || r.NIS, status: r.status, waktu: String(r.waktu || '').slice(11, 16), metode: r.metode, alasan: r.alasan }; }); }
  return { jurnal: Object.assign({}, j, { _kelas: CC.nKelas(j.id_kelas), _mapel: CC.nMapel(j.id_mapel), _guru: CC.nPegawai(j.NIP), lampiran: CC.json(j.lampiran, []) }), sesi: s || null, presensi: det };
});
CC.tulis('kbm.validasi', 'SA WK', function (ctx, p) {
  var j = CC.satu('Jurnal_KBM', p.id); if (!j) throw CC.galat('NOT_FOUND', 'Jurnal tidak ditemukan.');
  if (j.status !== 'Diajukan') throw CC.galat('VALIDATION', 'Jurnal berstatus ' + j.status + ', tidak dapat divalidasi.');
  if (['Valid', 'Ditolak'].indexOf(p.keputusan) < 0) throw CC.galat('VALIDATION', 'Keputusan harus Valid atau Ditolak.');
  if (p.keputusan === 'Ditolak' && !CC.str(p.catatan)) throw CC.galat('VALIDATION', 'Catatan wajib diisi saat menolak.', { catatan: 'Jelaskan yang perlu diperbaiki' });
  var patch = { status: p.keputusan, validator: ctx.u.nama, catatan_validasi: CC.str(p.catatan) };
  CC.env.db.update('Jurnal_KBM', j.id, patch); CC.audit(ctx, 'VALIDASI JURNAL', j.id, { status: j.status }, patch);
  if (p.keputusan === 'Ditolak') { var g = CC.mPegawai()[j.NIP] || {}; CC.notif('JURNAL_DITOLAK', { nama: g.nama, hp: g.no_wa, email: g.email }, { kelas: CC.nKelas(j.id_kelas), mapel: CC.nMapel(j.id_mapel), tanggal: CC.tglLabel(j.tanggal), catatan: patch.catatan_validasi }, j.id); }
  return patch;
});
CC.tulis('kbm.validasiMassal', 'SA WK', function (ctx, p) {
  var n = 0; (p.ids || []).slice(0, 200).forEach(function (id) { var j = CC.satu('Jurnal_KBM', id); if (j && j.status === 'Diajukan') { CC.env.db.update('Jurnal_KBM', id, { status: 'Valid', validator: ctx.u.nama }); n++; } });
  CC.audit(ctx, 'VALIDASI JURNAL MASSAL', n + ' jurnal'); return { jumlah: n };
});
CC.tulis('kbm.revisi', 'SA GR', function (ctx, p) {
  var j = CC.satu('Jurnal_KBM', p.id); if (!j) throw CC.galat('NOT_FOUND', 'Jurnal tidak ditemukan.');
  if (ctx.u.role === 'GR' && j.NIP !== ctx.u.ref) throw CC.galat('FORBIDDEN', 'Bukan jurnal Anda.');
  if (['Ditolak', 'Diajukan'].indexOf(j.status) < 0) throw CC.galat('VALIDATION', 'Jurnal berstatus ' + j.status + ' tidak dapat direvisi.');
  var patch = { status: 'Diajukan' }; ['materi', 'tujuan'].forEach(function (k) { if (p[k] !== undefined) patch[k] = CC.str(p[k]); });
  if (p.lampiran) patch.lampiran = JSON.stringify(p.lampiran);
  CC.env.db.update('Jurnal_KBM', j.id, patch); return patch;
});

/* Rekapitulasi KBM (FR-KBM-06) */
CC.baca('kbm.rekap', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var rows = CC.saringJurnal(ctx, p || {}).filter(function (j) { return j.status !== 'Berlangsung'; }), by = p.per || 'guru', g = {};
  rows.forEach(function (j) {
    var k = by === 'kelas' ? j.id_kelas : by === 'mapel' ? j.id_mapel : j.NIP;
    var x = g[k] = g[k] || { kunci: k, nama: by === 'kelas' ? CC.nKelas(k) : by === 'mapel' ? CC.nMapel(k) : CC.nPegawai(k), sesi: 0, valid: 0, menunggu: 0, ditolak: 0, hadir: 0, total: 0 };
    x.sesi++; if (j.status === 'Valid') x.valid++; else if (j.status === 'Diajukan') x.menunggu++; else if (j.status === 'Ditolak') x.ditolak++;
    x.hadir += CC.num(j.hadir); x.total += CC.num(j.total);
  });
  return Object.keys(g).map(function (k) { var x = g[k]; x.persenHadir = x.total ? Math.round(x.hadir / x.total * 100) : 0; x.persenValid = x.sesi ? Math.round(x.valid / x.sesi * 100) : 0; return x; })
    .sort(function (a, b) { return b.sesi - a.sesi; });
});

/* ---------- Rekap kehadiran siswa (FR-SIS-04) ---------- */
CC.baca('hadir.siswa', '*', function (ctx, p) {
  var nis = String(p.NIS || (ctx.u.role === 'SW' ? ctx.u.ref : (CC.anakOrtu(ctx.u)[0] || '')));
  if (!CC.bolehNIS(ctx.u, nis)) throw CC.galat('FORBIDDEN', 'Data siswa di luar cakupan akun Anda.');
  var rows = CC.semua('Rekap_Hadir').filter(function (r) { return String(r.NIS) === nis; }).sort(function (a, b) { return a.bulan < b.bulan ? -1 : 1; });
  var t = { H: 0, I: 0, S: 0, A: 0, sesi: 0, datang: 0, terlambat: 0 }, pm = {};
  rows.forEach(function (r) { ['H', 'I', 'S', 'A', 'sesi', 'datang', 'terlambat'].forEach(function (k) { t[k] += CC.num(r[k]); }); var m = CC.json(r.per_mapel, {}); Object.keys(m).forEach(function (id) { var x = pm[id] = pm[id] || { H: 0, I: 0, S: 0, A: 0 }; ['H', 'I', 'S', 'A'].forEach(function (k) { x[k] += m[id][k] || 0; }); }); });
  t.persen = t.sesi ? Math.round(t.H / t.sesi * 100) : 0;
  var s = CC.mSiswa()[nis] || {};
  return { siswa: { NIS: nis, nama: s.nama, kelas: CC.nKelas(s.kelas) }, total: t, bulan: rows.map(function (r) { return { bulan: r.bulan, label: CC.bulanLabel(r.bulan), H: CC.num(r.H), I: CC.num(r.I), S: CC.num(r.S), A: CC.num(r.A), sesi: CC.num(r.sesi) }; }),
    mapel: Object.keys(pm).map(function (id) { var x = pm[id], n = x.H + x.I + x.S + x.A; return { mapel: CC.nMapel(id), H: x.H, I: x.I, S: x.S, A: x.A, persen: n ? Math.round(x.H / n * 100) : 0 }; }) };
});
CC.baca('hadir.kelas', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var bulan = p.bulan || CC.wib().bulan, ms = CC.mSiswa(), lingkup = CC.lingkupNIS(ctx.u), g = {};
  CC.semua('Rekap_Hadir').forEach(function (r) {
    if (r.bulan !== bulan) return; if (lingkup && lingkup.indexOf(String(r.NIS)) < 0) return;
    var s = ms[r.NIS]; if (!s) return; var x = g[s.kelas] = g[s.kelas] || { id_kelas: s.kelas, kelas: CC.nKelas(s.kelas), H: 0, I: 0, S: 0, A: 0, sesi: 0 };
    ['H', 'I', 'S', 'A', 'sesi'].forEach(function (k) { x[k] += CC.num(r[k]); });
  });
  return Object.keys(g).map(function (k) { var x = g[k]; x.persen = x.sesi ? Math.round(x.H / x.sesi * 100) : 0; return x; }).sort(function (a, b) { return a.kelas < b.kelas ? -1 : 1; });
});

/* ---------- Kelas Belajar (FR-KB-01..07) ---------- */
CC.kbTerlihat = function (ctx, kb) {
  var u = ctx.u;
  if (CC.EKSEKUTIF.indexOf(u.role) >= 0) return true;
  if (u.role === 'GR') return kb.NIP_pengampu === u.ref || CC.mengajar(u, kb.id_kelas);
  if (kb.status !== 'Terbit') return false;
  if (u.role === 'SW') return (CC.mSiswa()[u.ref] || {}).kelas === kb.id_kelas;
  if (u.role === 'OT') return CC.anakOrtu(u).some(function (n) { return (CC.mSiswa()[n] || {}).kelas === kb.id_kelas; });
  return false;
};
CC.pemilikKB = function (ctx, kb) { return ctx.u.role === 'SA' || kb.NIP_pengampu === ctx.u.ref; };
CC.kbFolder = function (k, sub) { return 'KELAS_BELAJAR/' + CC.cfg('TA_AKTIF').replace('/', '-') + '/' + CC.nMapel(k.id_mapel) + '-' + CC.nKelas(k.id_kelas) + '/' + sub; };
CC.kbMilik = function (ctx, id) { var k = CC.satu('Kelas_Belajar', id); if (!k || !CC.pemilikKB(ctx, k)) throw CC.galat('FORBIDDEN', 'Bukan Kelas Belajar Anda.'); return k; };
CC.res('kelas-belajar', { tabel: 'Kelas_Belajar', baca: 'SA KS WK KY PP GR SW OT', tulis: 'SA GR', prefix: 'KBL', urut: '-dibuat',
  kolom: ['id', 'id_mapel', 'id_kelas', 'judul', 'deskripsi', 'cover_id', 'status'], wajib: ['id_mapel', 'id_kelas', 'judul'],
  berkasKolom: ['cover_id'], folder: function (ctx, row) { return CC.kbFolder(row, 'Sampul'); },
  lingkup: function (ctx, rows) { return rows.filter(function (k) { return CC.kbTerlihat(ctx, k); }); },
  bolehUbah: function (ctx, r) { return CC.pemilikKB(ctx, r); },
  isi: function (ctx, row, lama) {
    if (!lama) { row.NIP_pengampu = ctx.u.ref; row.dibuat = CC.wib().iso; row.status = row.status || 'Draf'; }
    if (ctx.u.role === 'GR' && row.id_kelas && !CC.mengajar(ctx.u, row.id_kelas, row.id_mapel || (lama || {}).id_mapel)) throw CC.galat('FORBIDDEN', 'Anda tidak mengajar mapel ini di kelas tersebut.');
  },
  bolehHapus: function (ctx, r) { return CC.pemilikKB(ctx, r) && !CC.semua('Episode').some(function (e) { return e.id_kelas_belajar === r.id; }); }
});
CC.progresSiswa = function (nis, idKb) { return CC.satu('Progres_Belajar', nis + '|' + idKb); };
CC.baca('kb.katalog', 'SA KS WK KY PP GR SW OT', function (ctx) {
  var eps = CC.semua('Episode'), docs = CC.semua('Materi_Dokumen'), u = ctx.u, nis = u.role === 'SW' ? [u.ref] : u.role === 'OT' ? CC.anakOrtu(u) : [];
  return CC.semua('Kelas_Belajar').filter(function (k) { return CC.kbTerlihat(ctx, k); }).map(function (k) {
    var e = eps.filter(function (x) { return x.id_kelas_belajar === k.id && (x.status === 'Terbit' || CC.pemilikKB(ctx, k) || CC.EKSEKUTIF.indexOf(u.role) >= 0); });
    var o = { id: k.id, judul: k.judul, deskripsi: k.deskripsi, status: k.status, kelas: CC.nKelas(k.id_kelas), id_kelas: k.id_kelas, mapel: CC.nMapel(k.id_mapel), guru: CC.nPegawai(k.NIP_pengampu), milik: CC.pemilikKB(ctx, k),
      episode: e.length, dokumen: docs.filter(function (d) { return d.id_kelas_belajar === k.id; }).length, durasi: e.reduce(function (a, x) { return a + CC.num(x.durasi); }, 0), cover: k.cover_id };
    if (nis.length) o.progres = nis.map(function (n) { var pr = CC.progresSiswa(n, k.id); return { NIS: n, nama: CC.nSiswa(n), persen: pr ? CC.num(pr.persen) : 0, selesai: pr ? CC.num(pr.selesai) : 0 }; }).filter(function (x) { return (CC.mSiswa()[x.NIS] || {}).kelas === k.id_kelas; });
    return o;
  });
});
CC.baca('kb.detail', 'SA KS WK KY PP GR SW OT', function (ctx, p) {
  var k = CC.satu('Kelas_Belajar', p.id); if (!k || !CC.kbTerlihat(ctx, k)) throw CC.galat('NOT_FOUND', 'Kelas Belajar tidak ditemukan atau belum terbit.');
  var lihatDraft = CC.pemilikKB(ctx, k) || CC.EKSEKUTIF.indexOf(ctx.u.role) >= 0;
  var eps = CC.semua('Episode').filter(function (e) { return e.id_kelas_belajar === k.id && (lihatDraft || e.status === 'Terbit'); }).sort(function (a, b) { return CC.num(a.urutan) - CC.num(b.urutan); });
  var docs = CC.semua('Materi_Dokumen').filter(function (d) { return d.id_kelas_belajar === k.id; });
  var pr = ctx.u.role === 'SW' ? CC.progresSiswa(ctx.u.ref, k.id) : null;
  return { kb: Object.assign({}, k, { _kelas: CC.nKelas(k.id_kelas), _mapel: CC.nMapel(k.id_mapel), _guru: CC.nPegawai(k.NIP_pengampu) }), milik: CC.pemilikKB(ctx, k),
    episode: eps, dokumen: docs, progres: pr ? CC.json(pr.progres, {}) : {}, persen: pr ? CC.num(pr.persen) : 0 };
});
CC.idYoutube = function (s) { var m = String(s || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(String(s || '').trim()) ? String(s).trim() : ''); };
/* rapikan 1 episode dari masukan guru; kunci = nama kolom untuk pesan galat */
CC.kbEpisode = function (e, kunci) {
  var g = function (pesan) { var f = {}; f[kunci || 'id_video'] = pesan; return f; };
  if (!CC.str(e.judul)) throw CC.galat('VALIDATION', 'Judul episode wajib diisi.', kunci ? g('Judul wajib') : { judul: 'Wajib' });
  var sumber = e.sumber === 'Drive' ? 'Drive' : 'YouTube', vid = String(e.id_video || '').trim();
  if (sumber === 'YouTube') { vid = CC.idYoutube(vid); if (!vid) throw CC.galat('VALIDATION', 'Tautan YouTube tidak valid: ' + CC.str(e.judul) + '.', g('Tempel tautan video YouTube (unlisted)')); }
  else { var m = vid.match(/[-\w]{25,}/); vid = m ? m[0] : ''; if (!vid) throw CC.galat('VALIDATION', 'ID berkas video Drive tidak valid.', g('Unggah video atau tempel tautan Drive')); }
  return { judul: CC.str(e.judul).slice(0, 150), deskripsi: CC.str(e.deskripsi).slice(0, 2000), sumber: sumber, id_video: vid, durasi: CC.str(e.durasi).slice(0, 12), status: e.status === 'Draf' ? 'Draf' : 'Terbit' };
};
CC.kbUrutBerikut = function (idKb) { return CC.semua('Episode').filter(function (x) { return x.id_kelas_belajar === idKb; }).reduce(function (a, x) { return Math.max(a, CC.num(x.urutan)); }, 0) + 1; };
CC.tulis('kb.episodeSimpan', 'SA GR', function (ctx, p) {
  var e = p.row || {}, k = CC.kbMilik(ctx, e.id_kelas_belajar), data = CC.kbEpisode(e);
  if (data.sumber === 'Drive') CC.env.drive.bagikan(data.id_video);
  if (e.id) { var lama = CC.satu('Episode', e.id); if (!lama || lama.id_kelas_belajar !== k.id) throw CC.galat('NOT_FOUND', 'Episode tidak ditemukan.'); CC.env.db.update('Episode', e.id, data); return Object.assign({}, lama, data); }
  var row = Object.assign({ id: CC.id('EPS'), id_kelas_belajar: k.id, urutan: CC.kbUrutBerikut(k.id) }, data); CC.env.db.insert('Episode', [row]); return row;
});
/* banyak episode sekaligus (beberapa video diunggah / banyak tautan YouTube) → 1 tulis */
CC.tulis('kb.episodeMassal', 'SA GR', function (ctx, p) {
  var k = CC.kbMilik(ctx, p.id_kelas_belajar), daftar = p.daftar || [];
  if (!daftar.length) throw CC.galat('VALIDATION', 'Belum ada episode yang ditambahkan.');
  if (daftar.length > 40) throw CC.galat('VALIDATION', 'Maksimal 40 episode sekali simpan.');
  var n = CC.kbUrutBerikut(k.id), rows = daftar.map(function (e, i) {
    var d = CC.kbEpisode(Object.assign({ status: p.status }, e), 'daftar');
    if (d.sumber === 'Drive') CC.env.drive.bagikan(d.id_video);
    return Object.assign({ id: CC.id('EPS'), id_kelas_belajar: k.id, urutan: n + i }, d);
  });
  CC.env.db.insert('Episode', rows); CC.audit(ctx, 'TAMBAH EPISODE', k.judul, null, { jumlah: rows.length });
  return { jumlah: rows.length, episode: rows };
});
CC.tulis('kb.episodeHapus', 'SA GR', function (ctx, p) {
  var e = CC.satu('Episode', p.id); if (!e) throw CC.galat('NOT_FOUND', 'Episode tidak ditemukan.');
  CC.kbMilik(ctx, e.id_kelas_belajar);
  CC.env.db.hapus('Episode', e.id);
  CC.semua('Episode').filter(function (x) { return x.id_kelas_belajar === e.id_kelas_belajar; }).sort(function (a, b) { return CC.num(a.urutan) - CC.num(b.urutan); })
    .forEach(function (x, i) { if (CC.num(x.urutan) !== i + 1) CC.env.db.update('Episode', x.id, { urutan: i + 1 }); });   // nomor episode tetap rapat
  CC.semua('Materi_Dokumen').forEach(function (d) { if (d.id_episode === e.id) CC.env.db.update('Materi_Dokumen', d.id, { id_episode: '' }); });   // dokumennya jadi materi umum
  CC.audit(ctx, 'HAPUS EPISODE', e.judul); return { id: e.id };
});
CC.tulis('kb.episodeUrut', 'SA GR', function (ctx, p) {
  var k = CC.kbMilik(ctx, p.id_kelas_belajar);
  (p.urutan || []).forEach(function (id, i) { var e = CC.satu('Episode', id); if (e && e.id_kelas_belajar === k.id && CC.num(e.urutan) !== i + 1) CC.env.db.update('Episode', id, { urutan: i + 1 }); });
  return { ok: true };
});
/* dokumen materi: berkas (≤ 8 MB, disimpan di Drive sekolah) atau tautan (Google Docs/Slides, Canva, situs) */
CC.urlAman = function (s) { s = String(s || '').trim(); return /^https?:\/\/[^\s<>"']+\.[^\s<>"']+$/i.test(s) ? s : ''; };
CC.tulis('kb.dokumenSimpan', 'SA GR', function (ctx, p) {
  var k = CC.kbMilik(ctx, p.id_kelas_belajar), lama = p.id ? CC.satu('Materi_Dokumen', p.id) : null;
  if (p.id && (!lama || lama.id_kelas_belajar !== k.id)) throw CC.galat('NOT_FOUND', 'Dokumen tidak ditemukan.');
  if (p.id_episode) { var ep = CC.satu('Episode', p.id_episode); if (!ep || ep.id_kelas_belajar !== k.id) throw CC.galat('VALIDATION', 'Episode tidak ditemukan.', { id_episode: 'Pilih ulang' }); }
  var row = { id_episode: p.id_episode || '', jenis: CC.str(p.jenis) || 'Modul' }, b = p.berkas && p.berkas.data ? p.berkas : null;
  if (p.sumber === 'Tautan') {
    var url = CC.urlAman(p.url); if (!url) throw CC.galat('VALIDATION', 'Tautan harus diawali https://', { url: 'Tempel tautan lengkap (https://…)' });
    Object.assign(row, { id_file: url, nama_file: url.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0], ukuran: '', mime: 'text/uri-list' });
  } else if (b) {
    var idFile = CC.simpanBerkas(b, CC.kbFolder(k, 'Dokumen'), ctx), data = String(b.data);
    Object.assign(row, { id_file: idFile, nama_file: CC.str(b.nama).slice(0, 150), mime: CC.str(b.mime), ukuran: CC.num(b.ukuran) || (/^@file:/.test(data) ? '' : Math.floor(data.replace(/^data:[^,]*,/, '').length * 3 / 4)) });
  } else if (!lama) throw CC.galat('VALIDATION', 'Pilih berkas dokumen.', { berkas: 'Wajib' });
  row.judul = CC.str(p.judul).slice(0, 150) || (row.nama_file || (lama || {}).nama_file || 'Dokumen').replace(/\.\w{2,5}$/, '');
  if (lama) { CC.env.db.update('Materi_Dokumen', lama.id, row); return Object.assign({}, lama, row); }
  row = Object.assign({ id: CC.id('DOK'), id_kelas_belajar: k.id }, row); CC.env.db.insert('Materi_Dokumen', [row]); CC.audit(ctx, 'UNGGAH DOKUMEN', row.judul); return row;
});
CC.tulis('kb.dokumenHapus', 'SA GR', function (ctx, p) {
  var d = CC.satu('Materi_Dokumen', p.id); if (!d) throw CC.galat('NOT_FOUND', 'Dokumen tidak ditemukan.');
  CC.kbMilik(ctx, d.id_kelas_belajar);
  CC.env.db.hapus('Materi_Dokumen', d.id); return { id: d.id };
});
/* Video besar: server hanya membuat sesi unggah resumable; peramban mengunggah langsung ke Drive (PRD §6) */
CC.aksi('kb.sesiUnggah', { roles: 'SA GR', tulis: false, fn: function (ctx, p) {   // tanpa lock: UrlFetch ke Drive tidak boleh di dalam kunci
  var k = CC.kbMilik(ctx, p.id_kelas_belajar);
  if (!/^video\//.test(p.mime || '')) throw CC.galat('VALIDATION', 'Hanya berkas video.');
  if (CC.num(p.ukuran) > 4 * 1024 * 1024 * 1024) throw CC.galat('VALIDATION', 'Video terlalu besar (maks. 4 GB per berkas).');
  return { url: CC.env.drive.sesiUnggah(CC.str(p.nama).slice(0, 150) || 'video', p.mime, CC.num(p.ukuran), CC.kbFolder(k, 'Video'), p.origin) };
} });
CC.tulis('kb.progres', 'SW', function (ctx, p) {
  var k = CC.satu('Kelas_Belajar', p.id_kelas_belajar); if (!k || !CC.kbTerlihat(ctx, k)) throw CC.galat('FORBIDDEN', 'Kelas Belajar tidak tersedia.');
  var e = CC.satu('Episode', p.id_episode); if (!e || e.id_kelas_belajar !== k.id) throw CC.galat('NOT_FOUND', 'Episode tidak ditemukan.');
  var id = ctx.u.ref + '|' + k.id, lama = CC.satu('Progres_Belajar', id), pr = lama ? CC.json(lama.progres, {}) : {};
  var persen = Math.max(pr[e.id] || 0, Math.min(100, Math.round(CC.num(p.persen)))); if (p.selesai) persen = 100; pr[e.id] = persen;
  var terbit = CC.semua('Episode').filter(function (x) { return x.id_kelas_belajar === k.id && x.status === 'Terbit'; });
  var selesai = terbit.filter(function (x) { return (pr[x.id] || 0) >= 90; }).length;
  var total = terbit.length ? Math.round(terbit.reduce(function (a, x) { return a + (pr[x.id] || 0); }, 0) / terbit.length) : 0;
  var data = { progres: JSON.stringify(pr), selesai: selesai, persen: total, terakhir_akses: CC.wib().iso };
  if (lama) CC.env.db.update('Progres_Belajar', id, data); else CC.env.db.insert('Progres_Belajar', [Object.assign({ id: id, NIS: ctx.u.ref, id_kelas_belajar: k.id }, data)]);
  return { persen: total, selesai: selesai, episode: persen };
});
CC.baca('kb.supervisi', 'SA KS WK KY PP', function () {
  var eps = CC.semua('Episode'), docs = CC.semua('Materi_Dokumen'), prog = CC.semua('Progres_Belajar'), g = {};
  CC.semua('Pegawai').filter(function (p) { return p.kategori === 'Guru' || p.kategori === 'BK'; }).forEach(function (p) { g[p.NIP] = { NIP: p.NIP, guru: p.nama, kelas: 0, terbit: 0, episode: 0, dokumen: 0, progres: [] }; });
  CC.semua('Kelas_Belajar').forEach(function (k) {
    var x = g[k.NIP_pengampu] = g[k.NIP_pengampu] || { NIP: k.NIP_pengampu, guru: CC.nPegawai(k.NIP_pengampu), kelas: 0, terbit: 0, episode: 0, dokumen: 0, progres: [] };
    x.kelas++; if (k.status === 'Terbit') x.terbit++;
    x.episode += eps.filter(function (e) { return e.id_kelas_belajar === k.id; }).length; x.dokumen += docs.filter(function (d) { return d.id_kelas_belajar === k.id; }).length;
    prog.forEach(function (pr) { if (pr.id_kelas_belajar === k.id) x.progres.push(CC.num(pr.persen)); });
  });
  return Object.keys(g).map(function (k) { var x = g[k]; x.rataProgres = x.progres.length ? Math.round(x.progres.reduce(function (a, b) { return a + b; }, 0) / x.progres.length) : 0; x.lengkap = x.kelas && x.episode && x.dokumen ? 'Lengkap' : x.kelas ? 'Sebagian' : 'Belum Ada'; delete x.progres; return x; })
    .sort(function (a, b) { return a.guru < b.guru ? -1 : 1; });
});

/* ---------- Asesmen / Nilai (1 baris per kegiatan penilaian) ---------- */
CC.baca('asesmen.list', 'SA KS WK KY PP GR TU SW OT', function (ctx, p) {
  var u = ctx.u, rows = CC.semua('Asesmen_Nilai');
  if (u.role === 'SW' || u.role === 'OT') {
    var nisL = u.role === 'SW' ? [u.ref] : CC.anakOrtu(u), out = [];
    rows.forEach(function (r) { var n = CC.json(r.nilai, {}); nisL.forEach(function (nis) { if (n[nis] !== undefined && n[nis] !== '') out.push({ id: r.id, NIS: nis, _nama: CC.nSiswa(nis), tanggal: r.tanggal, _mapel: CC.nMapel(r.id_mapel), jenis: r.jenis, judul: r.judul, nilai: n[nis], kkm: (CC.mMapel()[r.id_mapel] || {}).kkm || 75, rata: r.rata }); }); });
    return CC.urutkan(out, '-tanggal');
  }
  if (u.role === 'GR') { var wali = CC.kelasWali(u); rows = rows.filter(function (r) { return r.NIP === u.ref || wali.indexOf(r.id_kelas) >= 0; }); }
  ['id_kelas', 'id_mapel', 'jenis'].forEach(function (k) { if (p[k]) rows = rows.filter(function (r) { return r[k] === p[k]; }); });
  return CC.urutkan(rows, '-tanggal').map(function (r) { var n = CC.json(r.nilai, {}), v = Object.keys(n).map(function (k) { return CC.num(n[k]); }), kkm = CC.num((CC.mMapel()[r.id_mapel] || {}).kkm) || 75;
    return Object.assign({}, r, { nilai: n, _kelas: CC.nKelas(r.id_kelas), _mapel: CC.nMapel(r.id_mapel), _guru: CC.nPegawai(r.NIP), jumlah: v.length, tuntas: v.filter(function (x) { return x >= kkm; }).length, kkm: kkm }); });
});
CC.baca('asesmen.roster', 'SA GR', function (ctx, p) {
  if (!CC.mengajar(ctx.u, p.id_kelas)) throw CC.galat('FORBIDDEN', 'Anda tidak mengajar di kelas ini.');
  return CC.rosterKelas(p.id_kelas).map(function (s) { return { NIS: s.NIS, nama: s.nama }; });
});
CC.tulis('asesmen.simpan', 'SA GR', function (ctx, p) {
  CC.wajib(p, ['id_kelas', 'id_mapel', 'jenis', 'tanggal']);
  if (!CC.mengajar(ctx.u, p.id_kelas, p.id_mapel)) throw CC.galat('FORBIDDEN', 'Anda tidak mengajar mapel ini di kelas tersebut.');
  var n = {}, total = 0, cnt = 0, salah = {};
  Object.keys(p.nilai || {}).forEach(function (nis) { var v = p.nilai[nis]; if (v === '' || v === null || v === undefined) return; v = CC.num(v); if (v < 0 || v > 100) salah[nis] = '0–100'; n[nis] = v; total += v; cnt++; });
  if (Object.keys(salah).length) throw CC.galat('VALIDATION', 'Nilai harus di antara 0 dan 100.', salah);
  var data = { id_kelas: p.id_kelas, id_mapel: p.id_mapel, jenis: p.jenis, judul: CC.str(p.judul) || p.jenis, tanggal: p.tanggal, NIP: ctx.u.ref, nilai: JSON.stringify(n), rata: cnt ? Math.round(total / cnt * 10) / 10 : '', keterangan: CC.str(p.keterangan) };
  if (p.id) { var lama = CC.satu('Asesmen_Nilai', p.id); if (!lama || (ctx.u.role === 'GR' && lama.NIP !== ctx.u.ref)) throw CC.galat('FORBIDDEN', 'Bukan penilaian Anda.'); CC.env.db.update('Asesmen_Nilai', p.id, data); CC.audit(ctx, 'UBAH NILAI', p.id); return Object.assign({ id: p.id }, data); }
  var row = Object.assign({ id: CC.id('NIL') }, data); CC.env.db.insert('Asesmen_Nilai', [row]); return row;
});
CC.tulis('asesmen.hapus', 'SA GR', function (ctx, p) {
  var r = CC.satu('Asesmen_Nilai', p.id); if (!r || (ctx.u.role === 'GR' && r.NIP !== ctx.u.ref)) throw CC.galat('FORBIDDEN', 'Bukan penilaian Anda.');
  CC.env.db.hapus('Asesmen_Nilai', p.id); CC.audit(ctx, 'HAPUS NILAI', p.id, r); return { id: p.id };
});


/* ---------- 35-asesmen.js ---------- */
/* =====================================================================
 * SIMONIKA Terpadu — ASESMEN LANJUT (berkas bersama server & demo)
 *   • Bank Soal  : PG, PG kompleks, Benar/Salah, Isian singkat, Uraian
 *   • Ujian CBT  : jadwal, token, acak soal/opsi, nilai otomatis,
 *                  koreksi uraian, analisis butir, terbit ke Asesmen_Nilai
 *   • Analisis   : perkembangan per siswa & per kelas + narasi bahasa
 *                  sederhana untuk orang tua
 * Jawaban siswa disimpan di tabel log Jawaban_CBT (tidak pernah dimuat
 * utuh); ringkasan per siswa disimpan ringkas di Ujian_CBT.ringkas:
 *   { NIS: [nilai, 'S'|'E', barisLog, pelanggaran] }   (E = uraian belum dinilai)
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.TIPE_SOAL = { PG: 'Pilihan Ganda', PGK: 'PG Kompleks', BS: 'Benar / Salah', IS: 'Isian Singkat', ES: 'Uraian' };
CC.HURUF = 'ABCDEFGH';
CC.JENIS_ASESMEN = ['Formatif', 'Sumatif', 'Sumatif Tengah Semester', 'Sumatif Akhir Semester', 'Praktik', 'Proyek'];

/* ---------- util murni ---------- */
CC.acakBenih = function (s) {
  var h = 2166136261; s = String(s);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return function () { h |= 0; h = h + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
};
CC.kocok = function (arr, rnd) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
CC.rata = function (a) { return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length * 10) / 10 : 0; };
/* 'YYYY-MM-DD HH:MM' (WIB) → milidetik */
CC.msWIB = function (s, akhir) {
  var m = String(s || '').match(/(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}):(\d{2}))?/); if (!m) return NaN;
  return Date.parse(m[1] + 'T' + (m[2] ? m[2] + ':' + m[3] : (akhir ? '23:59' : '00:00')) + ':00+07:00');
};
CC.waktuWIB = function (s) { var m = String(s || '').match(/(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/); return m ? m[1] + ' ' + (m[2] || '00:00') : ''; };
CC.kkmMapel = function (id) { return CC.num((CC.mMapel()[id] || {}).kkm) || 75; };
CC.predikat = function (v, kkm) { v = CC.num(v); kkm = kkm || 75; return v >= 90 ? 'Sangat Baik' : v >= 80 ? 'Baik' : v >= kkm ? 'Cukup' : 'Perlu Bimbingan'; };

/* ---------- Bank Soal ---------- */
CC.bolehLihatSoal = function (ctx, s) {
  var u = ctx.u; if (u.role === 'SA' || u.role === 'KS' || u.role === 'WK') return true;
  return u.role === 'GR' && (s.NIP === u.ref || (CC.ya(s.bagi) && CC.penugasanSaya(u).some(function (p) { return p.id_mapel === s.id_mapel; })));
};
CC.milikSoal = function (ctx, s) { return ctx.u.role === 'SA' || s.NIP === ctx.u.ref; };
CC.cekSoal = function (s) {
  var t = String(s.tipe || '').toUpperCase().trim(), f = function (k, m) { var o = {}; o[k] = m; return o; };
  if (!CC.TIPE_SOAL[t]) throw CC.galat('VALIDATION', 'Tipe soal tidak dikenal.', f('tipe', 'Pilih tipe soal'));
  var tanya = CC.str(s.pertanyaan); if (!tanya) throw CC.galat('VALIDATION', 'Pertanyaan wajib diisi.', f('pertanyaan', 'Wajib diisi'));
  var opsi = (Array.isArray(s.opsi) ? s.opsi : CC.json(s.opsi, [])).map(CC.str);
  if (t === 'PG' || t === 'PGK') {
    while (opsi.length && !opsi[opsi.length - 1]) opsi.pop();
    if (opsi.length < 2 || opsi.some(function (x) { return !x; })) throw CC.galat('VALIDATION', 'Isi minimal 2 pilihan jawaban berurutan (tanpa yang kosong di tengah).', f('opsi', 'Minimal 2 pilihan'));
    if (opsi.length > 8) throw CC.galat('VALIDATION', 'Maksimal 8 pilihan jawaban.', f('opsi', 'Maks. 8 pilihan'));
  } else opsi = [];
  var mentah = CC.str(s.kunci), k = mentah.toUpperCase().replace(/\s/g, ''), batas = CC.HURUF.slice(0, opsi.length);
  if (t === 'PG') { if (k.length !== 1 || batas.indexOf(k) < 0) throw CC.galat('VALIDATION', 'Kunci harus satu huruf A–' + batas.slice(-1) + '.', f('kunci', 'Pilih satu huruf')); }
  else if (t === 'PGK') {
    var ks = {}; k.split(/[,;\/]/).forEach(function (x) { if (x) x.split('').forEach(function (h) { ks[h] = 1; }); });
    var arr = Object.keys(ks).sort(); if (!arr.length || arr.some(function (h) { return batas.indexOf(h) < 0; })) throw CC.galat('VALIDATION', 'Kunci PG kompleks: huruf A–' + batas.slice(-1) + ' dipisah koma, mis. A,C.', f('kunci', 'Mis. A,C'));
    k = arr.join(',');
  } else if (t === 'BS') { k = /^(B|BENAR|T|TRUE|Y|YA)$/.test(k) ? 'B' : /^(S|SALAH|F|FALSE|N|TIDAK)$/.test(k) ? 'S' : ''; if (!k) throw CC.galat('VALIDATION', 'Kunci Benar/Salah: isi B atau S.', f('kunci', 'B atau S')); }
  else if (t === 'IS') { k = mentah; if (!k) throw CC.galat('VALIDATION', 'Isi jawaban benar. Pisahkan jawaban alternatif dengan tanda |.', f('kunci', 'Mis. 3|tiga')); }
  else k = mentah;                                                      // uraian: rubrik / kunci jawaban (opsional)
  var b = CC.num(s.bobot) || (t === 'ES' ? 5 : 1);
  if (b <= 0 || b > 100) throw CC.galat('VALIDATION', 'Bobot 0,5–100.', f('bobot', '0,5–100'));
  return { tipe: t, pertanyaan: tanya.slice(0, 4000), opsi: JSON.stringify(opsi.map(function (x) { return x.slice(0, 600); })), kunci: k.slice(0, 600), bobot: b,
    kesulitan: ['Mudah', 'Sedang', 'Sukar'].indexOf(s.kesulitan) >= 0 ? s.kesulitan : 'Sedang', pembahasan: CC.str(s.pembahasan).slice(0, 2000), topik: CC.str(s.topik).slice(0, 120), tingkat: CC.str(s.tingkat) };
};
CC.soalDipakai = function (id) {   // ujian yang sudah dikerjakan siswa & memuat soal ini
  return CC.semua('Ujian_CBT').filter(function (u) { return CC.json(u.soal, []).indexOf(id) >= 0 && Object.keys(CC.json(u.ringkas, {})).length; });
};
CC.baca('soal.list', 'SA KS WK GR', function (ctx, p) {
  var rows = CC.semua('Bank_Soal').filter(function (s) { return CC.bolehLihatSoal(ctx, s); });
  ['id_mapel', 'tingkat', 'tipe'].forEach(function (k) { if (p[k]) rows = rows.filter(function (r) { return String(r[k]) === String(p[k]); }); });
  return CC.urutkan(rows, '-dibuat').map(function (s) { return Object.assign({}, s, { opsi: CC.json(s.opsi, []), _mapel: CC.nMapel(s.id_mapel), _guru: CC.nPegawai(s.NIP), _tipe: CC.TIPE_SOAL[s.tipe] || s.tipe, milik: CC.milikSoal(ctx, s) }); });
});
CC.tulis('soal.simpan', 'SA GR', function (ctx, p) {
  var d = p.row || {}, lama = d.id ? CC.satu('Bank_Soal', d.id) : null;
  if (d.id && !lama) throw CC.galat('NOT_FOUND', 'Soal tidak ditemukan (mungkin sudah dihapus).');
  if (lama && !CC.milikSoal(ctx, lama)) throw CC.galat('FORBIDDEN', 'Hanya pembuat soal yang dapat mengubahnya.');
  var idMapel = d.id_mapel || (lama || {}).id_mapel; if (!idMapel || !CC.mMapel()[idMapel]) throw CC.galat('VALIDATION', 'Pilih mata pelajaran.', { id_mapel: 'Wajib' });
  if (ctx.u.role === 'GR' && !CC.penugasanSaya(ctx.u).some(function (x) { return x.id_mapel === idMapel; })) throw CC.galat('FORBIDDEN', 'Anda tidak mengampu mapel ini.');
  var row = CC.cekSoal(d); row.id_mapel = idMapel; row.bagi = CC.ya(d.bagi) ? 'Y' : 'N';
  if (lama) {
    var berubah = ['tipe', 'kunci', 'bobot', 'opsi'].some(function (k) { return k === 'opsi' ? CC.json(lama.opsi, []).length !== CC.json(row.opsi, []).length : String(lama[k]) !== String(row[k]); });
    if (berubah && CC.soalDipakai(lama.id).length) throw CC.galat('VALIDATION', 'Soal ini sudah dikerjakan siswa dalam ujian, sehingga tipe, kunci, bobot, dan jumlah pilihan tidak bisa diubah. Gunakan "Salin" untuk membuat versi baru.');
  }
  if (d._gambar && d._gambar.data) row.gambar_id = CC.simpanBerkas(d._gambar, 'KELAS_BELAJAR/Bank_Soal/' + CC.nMapel(idMapel), ctx);
  else if (d.hapusGambar) row.gambar_id = '';
  else if (!lama && d.salinDari) { var asal = CC.satu('Bank_Soal', d.salinDari); if (asal && CC.bolehLihatSoal(ctx, asal)) row.gambar_id = asal.gambar_id || ''; }
  if (lama) { CC.env.db.update('Bank_Soal', lama.id, row); return Object.assign({}, lama, row); }
  row = Object.assign({ id: CC.id('SOL'), NIP: ctx.u.role === 'GR' ? ctx.u.ref : (d.NIP || ctx.u.ref), gambar_id: row.gambar_id || '', dibuat: CC.wib().iso }, row);
  CC.env.db.insert('Bank_Soal', [row]); return row;
});
CC.tulis('soal.hapus', 'SA GR', function (ctx, p) {
  var ids = [].concat(p.ids || p.id || []), n = 0;
  ids.forEach(function (id) {
    var s = CC.satu('Bank_Soal', id); if (!s) return;
    if (!CC.milikSoal(ctx, s)) throw CC.galat('FORBIDDEN', 'Hanya pembuat soal yang dapat menghapusnya.');
    if (CC.soalDipakai(id).length) throw CC.galat('VALIDATION', 'Soal "' + s.pertanyaan.slice(0, 40) + '…" sudah dipakai ujian yang dikerjakan siswa; tidak dapat dihapus.');
    CC.semua('Ujian_CBT').forEach(function (u) { var l = CC.json(u.soal, []), i = l.indexOf(id); if (i >= 0) { l.splice(i, 1); CC.env.db.update('Ujian_CBT', u.id, { soal: JSON.stringify(l) }); } });
    CC.env.db.hapus('Bank_Soal', id); n++;
  });
  CC.audit(ctx, 'HAPUS SOAL', n + ' soal'); return { dihapus: n };
});
/* impor dari Excel: baris {Tipe, Pertanyaan, A..H, Kunci, Bobot, Topik, Tingkat, Kesulitan, Pembahasan} */
CC.tulis('soal.impor', 'SA GR', function (ctx, p) {
  var idMapel = p.id_mapel; if (!CC.mMapel()[idMapel]) throw CC.galat('VALIDATION', 'Pilih mata pelajaran.', { id_mapel: 'Wajib' });
  if (ctx.u.role === 'GR' && !CC.penugasanSaya(ctx.u).some(function (x) { return x.id_mapel === idMapel; })) throw CC.galat('FORBIDDEN', 'Anda tidak mengampu mapel ini.');
  var rows = (p.rows || []).slice(0, 300), baru = [], galat = [], w = CC.wib().iso;
  rows.forEach(function (r, i) {
    var g = function (k) { return r[k] != null ? r[k] : r[k.toLowerCase()] != null ? r[k.toLowerCase()] : ''; };
    try {
      var tipe = String(g('Tipe') || 'PG').toUpperCase().replace('URAIAN', 'ES').replace('ESAI', 'ES').replace('ISIAN', 'IS');
      var s = CC.cekSoal({ tipe: tipe, pertanyaan: g('Pertanyaan'), opsi: CC.HURUF.split('').map(function (h) { return CC.str(g(h)); }), kunci: g('Kunci'), bobot: g('Bobot'), kesulitan: g('Kesulitan'), pembahasan: g('Pembahasan'), topik: g('Topik'), tingkat: g('Tingkat') || p.tingkat || '' });
      baru.push(Object.assign({ id: CC.id('SOL'), NIP: ctx.u.ref, id_mapel: idMapel, gambar_id: '', bagi: CC.ya(p.bagi) ? 'Y' : 'N', dibuat: w }, s));
    } catch (e) { galat.push({ baris: i + 2, pesan: e.message }); }
  });
  if (baru.length) CC.env.db.insert('Bank_Soal', baru);
  return { masuk: baru.length, galat: galat };
});

/* ---------- Ujian CBT: akses & status ---------- */
CC.ujianMilik = function (ctx, uj) { return ctx.u.role === 'SA' || uj.NIP === ctx.u.ref; };
CC.ujianLihat = function (ctx, uj) {
  var r = ctx.u.role; if (CC.EKSEKUTIF.indexOf(r) >= 0 || r === 'TU') return true;
  if (r !== 'GR') return false;
  var wali = CC.kelasWali(ctx.u); return uj.NIP === ctx.u.ref || CC.daftar(uj.kelas).some(function (k) { return wali.indexOf(k) >= 0; });
};
CC.faseUjian = function (uj, t) {
  if (uj.status === 'Draf') return 'Draf';
  t = t || CC.env.now().getTime(); var a = CC.msWIB(uj.mulai), b = CC.msWIB(uj.selesai, true);
  if (uj.status === 'Selesai' || t > b) return 'Berakhir';
  return t < a ? 'Akan Datang' : 'Berlangsung';
};
CC.soalUjian = function (uj) { var bank = CC.peta('Bank_Soal'); return CC.json(uj.soal, []).map(function (id) { return bank[id]; }).filter(Boolean); };
CC.nilaiTampil = function (uj) { return CC.ya(uj.tampil_nilai) || !!uj.id_asesmen; };
CC.hasilSiswa = function (uj, x) { var t = CC.nilaiTampil(uj); return { nilai: t ? x[0] : null, tampil: t, menunggu: x[1] === 'E', kkm: CC.num(uj.kkm) || CC.kkmMapel(uj.id_mapel), pelanggaran: x[3] || 0 }; };
CC.pesertaUjian = function (uj) { var n = 0; CC.daftar(uj.kelas).forEach(function (k) { n += CC.rosterKelas(k).length; }); return n; };
CC.ringkasStat = function (rk) {
  var v = Object.keys(rk).map(function (n) { return CC.num(rk[n][0]); });
  return { selesai: v.length, rata: CC.rata(v), menunggu: Object.keys(rk).filter(function (n) { return rk[n][1] === 'E'; }).length };
};

/* ---------- Skor ---------- */
CC.normalJawab = function (v) { return String(v == null ? '' : v).toLowerCase().replace(/\s+/g, ' ').trim().replace(/[.。]+$/, '').trim(); };
CC.skorSoal = function (s, j) {
  var b = CC.num(s.bobot) || 1, t = s.tipe, k = String(s.kunci == null ? '' : s.kunci);
  var kosong = j == null || j === '' || (Array.isArray(j) && !j.length);
  if (t === 'ES') return kosong ? 0 : null;                            // uraian dinilai guru
  if (kosong) return 0;
  if (t === 'PG' || t === 'BS') return String(j).toUpperCase() === k.toUpperCase() ? b : 0;
  if (t === 'PGK') {
    var K = k.split(','), J = (Array.isArray(j) ? j : String(j).split(',')).map(function (x) { return String(x).toUpperCase(); });
    var benar = J.filter(function (x) { return K.indexOf(x) >= 0; }).length, salah = J.length - benar;
    return Math.round(Math.max(0, (benar - salah) / K.length) * b * 100) / 100;
  }
  if (t === 'IS') {
    var jw = CC.normalJawab(j), angka = /^-?\d+([.,]\d+)?$/;
    return k.split('|').map(CC.normalJawab).filter(Boolean).some(function (a) {
      return a === jw || (angka.test(a) && angka.test(jw) && Math.abs(parseFloat(a.replace(',', '.')) - parseFloat(jw.replace(',', '.'))) < 1e-9);
    }) ? b : 0;
  }
  return 0;
};
/* tetap: skor yang sudah ditetapkan (koreksi guru) — menimpa skor otomatis */
CC.hitungNilai = function (soal, jawaban, tetap) {
  var tot = 0, maks = 0, skor = {}, tunda = 0;
  soal.forEach(function (s) {
    var b = CC.num(s.bobot) || 1, t = tetap && tetap[s.id], v = t !== undefined && t !== null && t !== '' ? Math.min(b, Math.max(0, CC.num(t))) : CC.skorSoal(s, (jawaban || {})[s.id]);
    skor[s.id] = v; maks += b; if (v === null) tunda++; else tot += v;
  });
  return { skor: skor, nilai: maks ? Math.round(tot / maks * 1000) / 10 : 0, tunda: tunda };
};

/* ---------- Ujian CBT: guru ---------- */
CC.baca('cbt.list', 'SA KS WK KY PP GR TU SW OT', function (ctx, p) {
  var u = ctx.u, now = CC.env.now().getTime();
  if (u.role === 'SW' || u.role === 'OT') {
    var anak = u.role === 'SW' ? [u.ref] : CC.anakOrtu(u), out = [];
    CC.semua('Ujian_CBT').forEach(function (uj) {
      if (uj.status === 'Draf') return;
      anak.forEach(function (nis) {
        var s = CC.mSiswa()[nis]; if (!s || CC.daftar(uj.kelas).indexOf(s.kelas) < 0) return;
        var x = CC.json(uj.ringkas, {})[nis], fase = CC.faseUjian(uj, now);
        var o = { id: uj.id, NIS: nis, _nama: s.nama, judul: uj.judul, _mapel: CC.nMapel(uj.id_mapel), jenis: uj.jenis, mulai: uj.mulai, selesai: uj.selesai, durasi: CC.num(uj.durasi),
          jumlahSoal: CC.json(uj.soal, []).length, fase: fase, perluToken: !!uj.token, petunjuk: uj.petunjuk, sudah: !!x, kkm: CC.num(uj.kkm) || CC.kkmMapel(uj.id_mapel) };
        if (x) Object.assign(o, CC.hasilSiswa(uj, x));
        else if (u.role === 'SW' && fase === 'Berlangsung') o.dikerjakan = !!CC.env.kv.get(CC.kunciMulai(uj.id, nis));
        out.push(o);
      });
    });
    var urut = { 'Berlangsung': 0, 'Akan Datang': 1, 'Berakhir': 2 };
    return out.sort(function (a, b) { return (a.sudah - b.sudah) || (urut[a.fase] - urut[b.fase]) || (a.mulai < b.mulai ? 1 : -1); });
  }
  return CC.urutkan(CC.semua('Ujian_CBT').filter(function (uj) { return CC.ujianLihat(ctx, uj); }), '-mulai').map(function (uj) {
    var rk = CC.json(uj.ringkas, {}), st = CC.ringkasStat(rk);
    return { id: uj.id, judul: uj.judul, id_mapel: uj.id_mapel, _mapel: CC.nMapel(uj.id_mapel), kelas: uj.kelas, _kelas: CC.daftar(uj.kelas).map(CC.nKelas).join(', '), jenis: uj.jenis,
      mulai: uj.mulai, selesai: uj.selesai, durasi: CC.num(uj.durasi), jumlahSoal: CC.json(uj.soal, []).length, status: uj.status, fase: CC.faseUjian(uj, now), token: CC.ujianMilik(ctx, uj) ? uj.token : (uj.token ? '••••' : ''),
      peserta: CC.pesertaUjian(uj), selesaiN: st.selesai, rata: st.rata, menunggu: st.menunggu, terbit: !!uj.id_asesmen, tampil_nilai: uj.tampil_nilai, kkm: CC.num(uj.kkm) || CC.kkmMapel(uj.id_mapel),
      _guru: CC.nPegawai(uj.NIP), milik: CC.ujianMilik(ctx, uj) };
  });
});
CC.baca('cbt.detail', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianLihat(ctx, uj)) throw CC.galat('NOT_FOUND', 'Ujian tidak ditemukan.');
  return { ujian: Object.assign({}, uj, { soal: CC.json(uj.soal, []), ringkas: undefined, _mapel: CC.nMapel(uj.id_mapel), adaJawaban: Object.keys(CC.json(uj.ringkas, {})).length, milik: CC.ujianMilik(ctx, uj) }),
    soal: CC.soalUjian(uj).map(function (s) { return Object.assign({}, s, { opsi: CC.json(s.opsi, []) }); }) };
});
CC.tulis('cbt.simpan', 'SA GR', function (ctx, p) {
  var d = p.row || {}, lama = d.id ? CC.satu('Ujian_CBT', d.id) : null;
  if (d.id && !lama) throw CC.galat('NOT_FOUND', 'Ujian tidak ditemukan.');
  if (lama && !CC.ujianMilik(ctx, lama)) throw CC.galat('FORBIDDEN', 'Bukan ujian Anda.');
  CC.wajib(d, ['judul', 'id_mapel', 'kelas', 'mulai', 'selesai', 'durasi']);
  if (!CC.mMapel()[d.id_mapel]) throw CC.galat('VALIDATION', 'Mapel tidak dikenal.', { id_mapel: 'Pilih mapel' });
  var kelas = CC.daftar(d.kelas).filter(function (k, i, a) { return a.indexOf(k) === i; });
  if (!kelas.length) throw CC.galat('VALIDATION', 'Pilih minimal satu kelas.', { kelas: 'Wajib' });
  kelas.forEach(function (k) {
    if (!CC.mKelas()[k]) throw CC.galat('VALIDATION', 'Kelas "' + k + '" tidak dikenal.', { kelas: 'Tidak dikenal' });
    if (ctx.u.role === 'GR' && !CC.mengajar(ctx.u, k, d.id_mapel)) throw CC.galat('FORBIDDEN', 'Anda tidak mengajar ' + CC.nMapel(d.id_mapel) + ' di kelas ' + CC.nKelas(k) + '.', { kelas: 'Bukan kelas ajar Anda' });
  });
  var a = CC.msWIB(d.mulai), b = CC.msWIB(d.selesai, true);
  if (isNaN(a)) throw CC.galat('VALIDATION', 'Waktu mulai tidak valid.', { mulai: 'Tidak valid' });
  if (isNaN(b) || b <= a) throw CC.galat('VALIDATION', 'Waktu selesai harus setelah waktu mulai.', { selesai: 'Harus setelah mulai' });
  var dur = Math.round(CC.num(d.durasi)); if (dur < 5 || dur > 600) throw CC.galat('VALIDATION', 'Durasi 5–600 menit.', { durasi: '5–600 menit' });
  var bank = CC.peta('Bank_Soal'), ids = (Array.isArray(d.soal) ? d.soal : CC.json(d.soal, [])).map(String).filter(function (id, i, arr) { return bank[id] && arr.indexOf(id) === i; });
  ids.forEach(function (id) { if (!CC.bolehLihatSoal(ctx, bank[id])) throw CC.galat('FORBIDDEN', 'Ada soal yang bukan milik Anda dan tidak dibagikan.'); });
  if (lama && Object.keys(CC.json(lama.ringkas, {})).length && JSON.stringify(ids) !== JSON.stringify(CC.json(lama.soal, [])))
    throw CC.galat('VALIDATION', 'Daftar soal tidak dapat diubah karena sudah ada siswa yang mengumpulkan jawaban.');
  var status = ['Draf', 'Terbit', 'Selesai'].indexOf(d.status) >= 0 ? d.status : (lama ? lama.status : 'Draf');
  if (status !== 'Draf' && !ids.length) throw CC.galat('VALIDATION', 'Pilih minimal satu soal sebelum ujian diterbitkan.');
  var row = { judul: CC.str(d.judul).slice(0, 160), id_mapel: d.id_mapel, kelas: kelas.join(','), jenis: CC.JENIS_ASESMEN.indexOf(d.jenis) >= 0 ? d.jenis : 'Formatif',
    mulai: CC.waktuWIB(d.mulai), selesai: /\d{2}:\d{2}/.test(String(d.selesai).slice(10)) ? CC.waktuWIB(d.selesai) : CC.waktuWIB(d.selesai).slice(0, 10) + ' 23:59', durasi: dur, soal: JSON.stringify(ids), acak_soal: CC.ya(d.acak_soal) ? 'Y' : 'N', acak_opsi: CC.ya(d.acak_opsi) ? 'Y' : 'N',
    token: CC.str(d.token).toUpperCase().replace(/\s/g, '').slice(0, 12), tampil_nilai: CC.ya(d.tampil_nilai) ? 'Y' : 'N', kkm: CC.num(d.kkm) || CC.kkmMapel(d.id_mapel), petunjuk: CC.str(d.petunjuk).slice(0, 1500), status: status };
  if (lama) { CC.env.db.update('Ujian_CBT', lama.id, row); CC.audit(ctx, 'UBAH UJIAN CBT', lama.id); return Object.assign({}, lama, row); }
  row = Object.assign({ id: CC.id('CBT'), NIP: ctx.u.role === 'GR' ? ctx.u.ref : (CC.semua('Penugasan_Mengajar').filter(function (x) { return x.id_mapel === d.id_mapel && x.id_kelas === kelas[0]; }).map(function (x) { return x.NIP; })[0] || ctx.u.ref), id_asesmen: '', ringkas: '{}', dibuat: CC.wib().iso }, row);
  CC.env.db.insert('Ujian_CBT', [row]); CC.audit(ctx, 'BUAT UJIAN CBT', row.id + ' ' + row.judul); return row;
});
CC.tulis('cbt.status', 'SA GR', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianMilik(ctx, uj)) throw CC.galat('FORBIDDEN', 'Bukan ujian Anda.');
  if (['Draf', 'Terbit', 'Selesai'].indexOf(p.status) < 0) throw CC.galat('VALIDATION', 'Status tidak dikenal.');
  if (p.status !== 'Draf' && !CC.json(uj.soal, []).length) throw CC.galat('VALIDATION', 'Pilih minimal satu soal sebelum ujian diterbitkan.');
  if (p.status === 'Draf' && Object.keys(CC.json(uj.ringkas, {})).length) throw CC.galat('VALIDATION', 'Ujian sudah dikerjakan siswa; tidak dapat dikembalikan ke draf.');
  CC.env.db.update('Ujian_CBT', uj.id, { status: p.status }); CC.audit(ctx, 'STATUS UJIAN ' + p.status, uj.id); return { id: uj.id, status: p.status };
});
CC.tulis('cbt.hapus', 'SA GR', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianMilik(ctx, uj)) throw CC.galat('FORBIDDEN', 'Bukan ujian Anda.');
  if (Object.keys(CC.json(uj.ringkas, {})).length) throw CC.galat('VALIDATION', 'Ujian sudah dikerjakan siswa sehingga tidak dapat dihapus. Ubah statusnya menjadi Selesai.');
  CC.env.db.hapus('Ujian_CBT', uj.id); CC.audit(ctx, 'HAPUS UJIAN CBT', uj.id + ' ' + uj.judul, uj); return { id: uj.id };
});
/* baris log jawaban milik seorang siswa (pakai nomor baris di ringkas; cari ulang bila tidak cocok) */
CC.barisJawaban = function (uj, nis) {
  var x = CC.json(uj.ringkas, {})[nis], r = x && x[2] ? CC.env.db.rentang('Jawaban_CBT', x[2], 1)[0] : null;
  if (r && r.id_ujian === uj.id && String(r.NIS) === String(nis)) return r;
  var c = CC.env.db.cari('Jawaban_CBT', 'id_ujian', uj.id).filter(function (y) { return String(y.NIS) === String(nis) && y.status !== 'Direset'; });
  return c[c.length - 1] || null;
};
CC.LABEL_P = function (p) { return p == null ? '–' : p >= 0.7 ? 'Mudah' : p >= 0.3 ? 'Sedang' : 'Sukar'; };
CC.LABEL_D = function (d) { return d == null ? '–' : d >= 0.4 ? 'Sangat baik' : d >= 0.3 ? 'Baik' : d >= 0.2 ? 'Cukup' : d >= 0 ? 'Kurang' : 'Bermasalah'; };
CC.baca('cbt.hasil', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianLihat(ctx, uj)) throw CC.galat('NOT_FOUND', 'Ujian tidak ditemukan.');
  var soal = CC.soalUjian(uj), rk = CC.json(uj.ringkas, {}), kkm = CC.num(uj.kkm) || CC.kkmMapel(uj.id_mapel), per = {};
  if (Object.keys(rk).length) CC.env.db.cari('Jawaban_CBT', 'id_ujian', uj.id).forEach(function (r) { if (r.status !== 'Direset' && rk[r.NIS]) per[r.NIS] = r; });
  var peserta = [];
  CC.daftar(uj.kelas).forEach(function (k) {
    CC.rosterKelas(k).forEach(function (s) {
      var x = rk[s.NIS], r = per[s.NIS] || {};
      peserta.push({ NIS: s.NIS, nama: s.nama, kelas: CC.nKelas(k), status: x ? (x[1] === 'E' ? 'Perlu Dinilai' : 'Selesai') : 'Belum', nilai: x ? CC.num(x[0]) : '', tuntas: x ? (CC.num(x[0]) >= kkm ? 'Tuntas' : 'Belum Tuntas') : '',
        pelanggaran: x ? (x[3] || 0) : '', mulai: r.mulai || '', selesai: r.selesai || '', catatan: r.catatan || '' });
    });
  });
  var data = Object.keys(per).map(function (nis) { var r = per[nis]; return { nilai: CC.num(r.nilai), skor: CC.json(r.skor, {}), jw: CC.json(r.jawaban, {}) }; }).sort(function (a, b) { return b.nilai - a.nilai; });
  var n = data.length, g = Math.max(1, Math.round(n * 0.27)), atas = data.slice(0, g), bawah = data.slice(-g);
  var butir = soal.map(function (s, i) {
    var b = CC.num(s.bobot) || 1;
    var pr = function (arr) { var v = arr.map(function (d) { return d.skor[s.id]; }).filter(function (x) { return x !== null && x !== undefined && x !== ''; }); return v.length ? v.reduce(function (a, x) { return a + CC.num(x); }, 0) / (v.length * b) : null; };
    var pA = pr(data), pAt = pr(atas), pBw = pr(bawah), D = n >= 6 && pAt != null && pBw != null ? Math.round((pAt - pBw) * 100) / 100 : null, P = pA == null ? null : Math.round(pA * 100) / 100;
    var sebaran = null, kosongN = data.filter(function (d) { var j = d.jw[s.id]; return j == null || j === '' || (Array.isArray(j) && !j.length); }).length;
    if (s.tipe === 'PG' || s.tipe === 'PGK' || s.tipe === 'BS') { sebaran = {}; data.forEach(function (d) { var j = d.jw[s.id]; (Array.isArray(j) ? j : j == null || j === '' ? [] : [String(j)]).forEach(function (x) { sebaran[x] = (sebaran[x] || 0) + 1; }); }); }
    var saran = P == null ? 'Belum ada data' : D != null && D < 0 ? 'Periksa kunci jawaban' : P >= 0.9 ? 'Terlalu mudah' : P < 0.2 ? 'Terlalu sukar / cek kunci' : D != null && D < 0.2 ? 'Perlu direvisi' : 'Layak dipakai';
    return { no: i + 1, id: s.id, tipe: s.tipe, pertanyaan: String(s.pertanyaan).slice(0, 220), opsi: CC.json(s.opsi, []), kunci: s.kunci, bobot: b, p: P, d: D, kesukaran: CC.LABEL_P(P), daya: CC.LABEL_D(D), saran: saran, sebaran: sebaran, kosong: kosongN };
  });
  var nilai = data.map(function (d) { return d.nilai; }).sort(function (a, b) { return a - b; });
  var dist = [['< 60', 0, 60], ['60–69', 60, 70], ['70–79', 70, 80], ['80–89', 80, 90], ['90–100', 90, 101]].map(function (r) { return { l: r[0], v: nilai.filter(function (v) { return v >= r[1] && v < r[2]; }).length }; });
  return { ujian: { id: uj.id, judul: uj.judul, _mapel: CC.nMapel(uj.id_mapel), _kelas: CC.daftar(uj.kelas).map(CC.nKelas).join(', '), jenis: uj.jenis, mulai: uj.mulai, selesai: uj.selesai, durasi: CC.num(uj.durasi),
      status: uj.status, fase: CC.faseUjian(uj), kkm: kkm, terbit: !!uj.id_asesmen, tampil_nilai: uj.tampil_nilai, token: CC.ujianMilik(ctx, uj) ? uj.token : '', milik: CC.ujianMilik(ctx, uj) },
    peserta: peserta, butir: butir, distribusi: dist,
    stat: { peserta: peserta.length, selesai: n, belum: peserta.length - Object.keys(rk).length, menunggu: peserta.filter(function (x) { return x.status === 'Perlu Dinilai'; }).length,
      rata: CC.rata(nilai), maks: nilai.length ? nilai[nilai.length - 1] : 0, min: nilai.length ? nilai[0] : 0, median: nilai.length ? nilai[Math.floor(nilai.length / 2)] : 0, tuntas: nilai.filter(function (v) { return v >= kkm; }).length } };
});
CC.baca('cbt.jawaban', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianLihat(ctx, uj)) throw CC.galat('NOT_FOUND', 'Ujian tidak ditemukan.');
  var r = CC.barisJawaban(uj, p.NIS); if (!r) throw CC.galat('NOT_FOUND', 'Siswa belum mengumpulkan jawaban.');
  var jw = CC.json(r.jawaban, {}), sk = CC.json(r.skor, {});
  return { siswa: { NIS: r.NIS, nama: CC.nSiswa(r.NIS), kelas: CC.nKelas(r.kelas) }, nilai: CC.num(r.nilai), status: r.status, mulai: r.mulai, selesai: r.selesai, pelanggaran: CC.num(r.pelanggaran), catatan: r.catatan, milik: CC.ujianMilik(ctx, uj),
    soal: CC.soalUjian(uj).map(function (s, i) { return { no: i + 1, id: s.id, tipe: s.tipe, pertanyaan: s.pertanyaan, opsi: CC.json(s.opsi, []), kunci: s.kunci, bobot: CC.num(s.bobot) || 1, pembahasan: s.pembahasan, gambar_id: s.gambar_id, jawaban: jw[s.id] === undefined ? '' : jw[s.id], skor: sk[s.id] === undefined ? null : sk[s.id] }; }) };
});
/* tulis ulang nilai CBT ke Asesmen_Nilai (1 baris per kelas) — dipanggil saat terbit & setelah koreksi */
CC.sinkronNilaiCBT = function (uj, rk) {
  var map = CC.json(uj.id_asesmen, {}), tgl = String(uj.selesai).slice(0, 10), hari = CC.wib().tgl; if (!tgl || tgl > hari) tgl = hari;
  CC.daftar(uj.kelas).forEach(function (k) {
    var n = {}, nil = []; CC.rosterKelas(k).forEach(function (s) { var x = rk[s.NIS]; if (x) { n[s.NIS] = CC.num(x[0]); nil.push(CC.num(x[0])); } });
    var data = { id_kelas: k, id_mapel: uj.id_mapel, jenis: uj.jenis || 'Formatif', judul: 'CBT · ' + uj.judul, tanggal: tgl, NIP: uj.NIP, nilai: JSON.stringify(n), rata: nil.length ? CC.rata(nil) : '', keterangan: 'Otomatis dari Ujian CBT ' + uj.id };
    if (map[k] && CC.satu('Asesmen_Nilai', map[k])) CC.env.db.update('Asesmen_Nilai', map[k], data);
    else if (nil.length) { var id = CC.id('NIL'); CC.env.db.insert('Asesmen_Nilai', [Object.assign({ id: id }, data)]); map[k] = id; }
  });
  return map;
};
CC.tulis('cbt.nilaiEsai', 'SA GR', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianMilik(ctx, uj)) throw CC.galat('FORBIDDEN', 'Bukan ujian Anda.');
  var rk = CC.json(uj.ringkas, {}), x = rk[p.NIS]; if (!x) throw CC.galat('NOT_FOUND', 'Siswa belum mengumpulkan jawaban.');
  var r = CC.barisJawaban(uj, p.NIS); if (!r) throw CC.galat('NOT_FOUND', 'Lembar jawaban tidak ditemukan.');
  var soal = CC.soalUjian(uj), lama = CC.json(r.skor, {}), tetap = {};
  soal.forEach(function (s) { var v = (p.skor || {})[s.id]; tetap[s.id] = v !== undefined && v !== null && v !== '' ? v : lama[s.id]; });
  var h = CC.hitungNilai(soal, CC.json(r.jawaban, {}), tetap), w = CC.wib().iso;
  CC.env.db.ubahBaris('Jawaban_CBT', r._baris, { skor: JSON.stringify(h.skor), nilai: h.nilai, status: h.tunda ? 'Perlu Dinilai' : 'Selesai', catatan: CC.str(p.catatan).slice(0, 500), diperbarui: w });
  rk[p.NIS] = [h.nilai, h.tunda ? 'E' : 'S', r._baris, x[3] || 0];
  var patch = { ringkas: JSON.stringify(rk) }; if (uj.id_asesmen) patch.id_asesmen = JSON.stringify(CC.sinkronNilaiCBT(uj, rk));
  CC.env.db.update('Ujian_CBT', uj.id, patch); CC.audit(ctx, 'KOREKSI CBT', uj.id + ' ' + p.NIS);
  return { nilai: h.nilai, menunggu: h.tunda };
});
CC.tulis('cbt.reset', 'SA GR', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianMilik(ctx, uj)) throw CC.galat('FORBIDDEN', 'Bukan ujian Anda.');
  var rk = CC.json(uj.ringkas, {}), r = rk[p.NIS] ? CC.barisJawaban(uj, p.NIS) : null;
  if (r) CC.env.db.ubahBaris('Jawaban_CBT', r._baris, { status: 'Direset', diperbarui: CC.wib().iso });
  delete rk[p.NIS];
  var patch = { ringkas: JSON.stringify(rk) }; if (uj.id_asesmen) patch.id_asesmen = JSON.stringify(CC.sinkronNilaiCBT(uj, rk));
  CC.env.db.update('Ujian_CBT', uj.id, patch);
  CC.env.kv.put(CC.kunciMulai(uj.id, p.NIS), null, 60); CC.env.kv.put(CC.kunciCadang(uj.id, p.NIS), null, 60);
  CC.audit(ctx, 'RESET PESERTA CBT', uj.id + ' ' + p.NIS); return { ok: true };
});
CC.tulis('cbt.terbitkan', 'SA GR', function (ctx, p) {
  var uj = CC.satu('Ujian_CBT', p.id); if (!uj || !CC.ujianMilik(ctx, uj)) throw CC.galat('FORBIDDEN', 'Bukan ujian Anda.');
  var rk = CC.json(uj.ringkas, {}), st = CC.ringkasStat(rk);
  if (!st.selesai) throw CC.galat('VALIDATION', 'Belum ada siswa yang mengumpulkan jawaban.');
  if (st.menunggu && !p.paksa) throw CC.galat('VALIDATION', st.menunggu + ' lembar jawaban masih memiliki soal uraian yang belum dinilai.');
  var map = CC.sinkronNilaiCBT(uj, rk), patch = { id_asesmen: JSON.stringify(map) };
  if (p.tutup) patch.status = 'Selesai';
  CC.env.db.update('Ujian_CBT', uj.id, patch); CC.audit(ctx, 'TERBITKAN NILAI CBT', uj.id + ' ' + uj.judul);
  return { kelas: Object.keys(map).length };
});

/* ---------- Ujian CBT: siswa ---------- */
CC.kunciMulai = function (id, nis) { return 'CBT_M_' + id + '_' + nis; };
CC.kunciCadang = function (id, nis) { return 'CBT_J_' + id + '_' + nis; };
CC.ujianSiswa = function (ctx, id) {
  var uj = CC.satu('Ujian_CBT', id); if (!uj || uj.status === 'Draf') throw CC.galat('NOT_FOUND', 'Ujian tidak ditemukan.');
  var s = CC.mSiswa()[ctx.u.ref]; if (!s || CC.daftar(uj.kelas).indexOf(s.kelas) < 0) throw CC.galat('FORBIDDEN', 'Ujian ini bukan untuk kelas Anda.');
  return { uj: uj, s: s };
};
/* tanpa kunci: hanya mencatat waktu mulai di cache & mengirim soal (tanpa kunci jawaban) */
CC.aksi('cbt.mulai', { roles: 'SW', tulis: false, fn: function (ctx, p) {
  var x = CC.ujianSiswa(ctx, p.id), uj = x.uj, nis = ctx.u.ref, now = CC.env.now().getTime(), rk = CC.json(uj.ringkas, {});
  if (rk[nis]) return { selesai: true, hasil: CC.hasilSiswa(uj, rk[nis]) };
  var a = CC.msWIB(uj.mulai), b = CC.msWIB(uj.selesai, true);
  if (now < a) throw CC.galat('VALIDATION', 'Ujian belum dibuka. Dibuka ' + CC.tglLabel(uj.mulai) + ' pukul ' + String(uj.mulai).slice(11, 16) + ' WIB.');
  if (now > b || uj.status === 'Selesai') throw CC.galat('VALIDATION', 'Waktu ujian sudah berakhir.');
  var km = CC.kunciMulai(uj.id, nis), mulai = CC.num(CC.env.kv.get(km));
  if (!mulai) {
    if (uj.token && CC.str(p.token).toUpperCase().replace(/\s/g, '') !== String(uj.token).toUpperCase()) throw CC.galat('VALIDATION', 'Token ujian salah. Tanyakan token kepada guru pengawas.', { token: 'Token salah' });
    mulai = now; CC.env.kv.put(km, mulai, 21600);
  }
  var batas = Math.min(b, mulai + CC.num(uj.durasi) * 60000), rnd = CC.acakBenih(uj.id + '|' + nis), soal = CC.soalUjian(uj);
  if (CC.ya(uj.acak_soal)) soal = CC.kocok(soal, rnd);
  var cadang = CC.env.kv.get(CC.kunciCadang(uj.id, nis)) || {};
  return { ujian: { id: uj.id, judul: uj.judul, _mapel: CC.nMapel(uj.id_mapel), jenis: uj.jenis, durasi: CC.num(uj.durasi), petunjuk: uj.petunjuk, kkm: CC.num(uj.kkm) || CC.kkmMapel(uj.id_mapel) },
    siswa: { NIS: nis, nama: x.s.nama, kelas: CC.nKelas(x.s.kelas) }, sisa: Math.max(0, Math.round((batas - now) / 1000)), mulai: mulai, batas: batas,
    jawaban: cadang.j || {}, ragu: cadang.r || [], pelanggaran: cadang.p || 0,
    soal: soal.map(function (s) {
      var opsi = CC.json(s.opsi, []).map(function (t, i) { return { k: CC.HURUF[i], t: t }; });
      if (CC.ya(uj.acak_opsi) && (s.tipe === 'PG' || s.tipe === 'PGK')) opsi = CC.kocok(opsi, rnd);
      return { id: s.id, tipe: s.tipe, pertanyaan: s.pertanyaan, opsi: opsi, gambar_id: s.gambar_id || '', bobot: CC.num(s.bobot) || 1 };
    }) };
} });
CC.aksi('cbt.cadang', { roles: 'SW', tulis: false, fn: function (ctx, p) {
  var x = CC.ujianSiswa(ctx, p.id), nis = ctx.u.ref;
  if (CC.json(x.uj.ringkas, {})[nis]) return { selesai: true };
  var o = { j: p.jawaban || {}, r: (p.ragu || []).slice(0, 300), p: CC.num(p.pelanggaran), t: CC.env.now().getTime() };
  if (JSON.stringify(o).length > 90000) throw CC.galat('VALIDATION', 'Jawaban terlalu panjang.');
  CC.env.kv.put(CC.kunciCadang(x.uj.id, nis), o, 21600); return { t: o.t };
} });
CC.tulis('cbt.kumpul', 'SW', function (ctx, p) {
  var x = CC.ujianSiswa(ctx, p.id), uj = x.uj, nis = ctx.u.ref, rk = CC.json(uj.ringkas, {});
  if (rk[nis]) return { sudah: true, hasil: CC.hasilSiswa(uj, rk[nis]) };                 // idempoten (klien boleh mengulang)
  var now = CC.env.now().getTime(), b = CC.msWIB(uj.selesai, true);
  if (now > b + 10 * 60000) throw CC.galat('VALIDATION', 'Waktu ujian sudah berakhir lebih dari 10 menit; jawaban tidak dapat dikumpulkan. Hubungi guru.');
  var mulai = CC.num(CC.env.kv.get(CC.kunciMulai(uj.id, nis))) || now, soal = CC.soalUjian(uj), jw = p.jawaban && typeof p.jawaban === 'object' ? p.jawaban : {}, bersih = {};
  soal.forEach(function (s) {
    var v = jw[s.id]; if (v == null || v === '') return;
    if (s.tipe === 'PGK') { v = (Array.isArray(v) ? v : String(v).split(',')).map(function (h) { return String(h).toUpperCase(); }).filter(function (h, i, a) { return /^[A-H]$/.test(h) && a.indexOf(h) === i; }).sort(); if (!v.length) return; }
    else v = String(v).slice(0, s.tipe === 'ES' ? 5000 : 200);
    bersih[s.id] = v;
  });
  var h = CC.hitungNilai(soal, bersih), lewat = now > mulai + CC.num(uj.durasi) * 60000 + 3 * 60000, w = CC.wib();
  var row = { id: CC.id('JWB'), id_ujian: uj.id, NIS: nis, kelas: x.s.kelas, mulai: CC.wib(new Date(mulai)).iso, selesai: w.iso, jawaban: JSON.stringify(bersih), skor: JSON.stringify(h.skor),
    nilai: h.nilai, status: h.tunda ? 'Perlu Dinilai' : 'Selesai', pelanggaran: Math.max(0, Math.round(CC.num(p.pelanggaran))), catatan: (lewat ? 'Dikumpulkan melewati durasi. ' : '') + (p.otomatis ? 'Terkumpul otomatis saat waktu habis.' : ''), diperbarui: w.iso };
  if (row.jawaban.length > 45000) throw CC.galat('VALIDATION', 'Jawaban uraian terlalu panjang. Persingkat jawaban Anda.');
  var ap = CC.env.db.append('Jawaban_CBT', [row]);
  rk[nis] = [h.nilai, h.tunda ? 'E' : 'S', ap && ap.awal ? ap.awal : '', row.pelanggaran];
  var patch = { ringkas: JSON.stringify(rk) }; if (uj.id_asesmen) patch.id_asesmen = JSON.stringify(CC.sinkronNilaiCBT(uj, rk));
  CC.env.db.update('Ujian_CBT', uj.id, patch);
  CC.env.kv.put(CC.kunciCadang(uj.id, nis), null, 60);
  return { hasil: CC.hasilSiswa(Object.assign({}, uj, patch), rk[nis]) };
});

/* ---------- Analisis perkembangan ---------- */
CC.periodeAsesmen = function (kode) {
  var ta = CC.cfg('TA_AKTIF'), th = +((String(ta).match(/(\d{4})/) || [])[1] || 0);
  if (!kode) kode = /genap/i.test(CC.cfg('SEMESTER')) ? 'genap' : 'ganjil';
  if (!th || kode === 'semua') return { kode: 'semua', label: 'Semua periode', dari: '', sampai: '' };
  if (kode === 'ganjil') return { kode: kode, label: 'Semester Ganjil ' + ta, dari: th + '-07-01', sampai: th + '-12-31' };
  if (kode === 'genap') return { kode: kode, label: 'Semester Genap ' + ta, dari: (th + 1) + '-01-01', sampai: (th + 1) + '-06-30' };
  return { kode: 'ta', label: 'Tahun Ajaran ' + ta, dari: th + '-07-01', sampai: (th + 1) + '-06-30' };
};
CC.dalamPeriode = function (tgl, per) { tgl = String(tgl || '').slice(0, 10); return (!per.dari || tgl >= per.dari) && (!per.sampai || tgl <= per.sampai); };
/* nilai per siswa per mapel untuk satu kelas: { NIS: { mapel: [ {t,v,j,jn} ] } } + nilai seluruh kelas per mapel */
CC.kumpulanNilai = function (filter, per) {
  var siswa = {}, kelasMapel = {}, bulanan = {};
  CC.semua('Asesmen_Nilai').forEach(function (r) {
    if (!CC.dalamPeriode(r.tanggal, per) || !filter(r)) return;
    var n = CC.json(r.nilai, {}), bln = String(r.tanggal).slice(0, 7);
    Object.keys(n).forEach(function (nis) {
      if (n[nis] === '' || n[nis] == null) return; var v = CC.num(n[nis]);
      ((siswa[nis] = siswa[nis] || {})[r.id_mapel] = siswa[nis][r.id_mapel] || []).push({ t: String(r.tanggal).slice(0, 10), v: v, j: r.judul, jn: r.jenis, rk: CC.num(r.rata), id: r.id });
      (kelasMapel[r.id_mapel] = kelasMapel[r.id_mapel] || []).push(v);
      ((bulanan[bln] = bulanan[bln] || { kelas: [], siswa: {} }).kelas).push(v); (bulanan[bln].siswa[nis] = bulanan[bln].siswa[nis] || []).push(v);
    });
  });
  return { siswa: siswa, kelasMapel: kelasMapel, bulanan: bulanan };
};
CC.trenNilai = function (arr) {     // arr terurut waktu
  if (arr.length < 2) return { tren: 'stabil', selisih: 0 };
  var awal, akhir;
  if (arr.length === 2) { awal = arr[0].v; akhir = arr[1].v; }
  else { var k = Math.min(2, Math.floor(arr.length / 2)); akhir = CC.rata(arr.slice(-k).map(function (x) { return x.v; })); awal = CC.rata(arr.slice(0, arr.length - k).map(function (x) { return x.v; })); }
  var d = Math.round((akhir - awal) * 10) / 10; return { tren: d >= 5 ? 'naik' : d <= -5 ? 'turun' : 'stabil', selisih: d };
};
CC.rataSiswa = function (perMapel) { return CC.rata(Object.keys(perMapel || {}).map(function (m) { return CC.rata(perMapel[m].map(function (x) { return x.v; })); })); };
CC.hadirPeriode = function (nisL, per) {
  var s = {}, dari = (per.dari || '').slice(0, 7), sampai = (per.sampai || '').slice(0, 7);
  nisL.forEach(function (n) { s[n] = { H: 0, I: 0, S: 0, A: 0, sesi: 0, terlambat: 0 }; });
  CC.semua('Rekap_Hadir').forEach(function (r) {
    var x = s[String(r.NIS)]; if (!x) return; var b = String(r.bulan); if ((dari && b < dari) || (sampai && b > sampai)) return;
    ['H', 'I', 'S', 'A', 'sesi', 'terlambat'].forEach(function (k) { x[k] += CC.num(r[k]); });
  });
  Object.keys(s).forEach(function (n) { s[n].persen = s[n].sesi ? Math.round(s[n].H / s[n].sesi * 100) : null; });
  return s;
};
CC.kelasBolehAnalisis = function (u) {
  if (['SA', 'KS', 'WK', 'KY', 'PP', 'TU'].indexOf(u.role) >= 0) return null;
  if (u.role === 'GR') { var s = {}; CC.kelasAjar(u).concat(CC.kelasWali(u)).forEach(function (k) { s[k] = 1; }); return Object.keys(s); }
  return [];
};
CC.baca('analisis.kelas', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var boleh = CC.kelasBolehAnalisis(ctx.u), daftarKelas = CC.semua('Kelas').filter(function (k) { return !boleh || boleh.indexOf(k.id) >= 0; }).map(function (k) { return { id: k.id, nama: k.nama }; });
  var id = p.id_kelas || (daftarKelas[0] || {}).id; if (!id) return { daftarKelas: [], kosong: true };
  if (boleh && boleh.indexOf(id) < 0) throw CC.galat('FORBIDDEN', 'Kelas ini di luar cakupan Anda.');
  var mapelBoleh = null;
  if (ctx.u.role === 'GR' && CC.kelasWali(ctx.u).indexOf(id) < 0) mapelBoleh = CC.penugasanSaya(ctx.u).filter(function (x) { return x.id_kelas === id; }).map(function (x) { return x.id_mapel; });
  var per = CC.periodeAsesmen(p.periode), filter = function (r) { return r.id_kelas === id && (!mapelBoleh || mapelBoleh.indexOf(r.id_mapel) >= 0); };
  var K = CC.kumpulanNilai(filter, per);
  if (!p.periode && !Object.keys(K.siswa).length) { per = CC.periodeAsesmen('semua'); K = CC.kumpulanNilai(filter, per); }
  var roster = CC.rosterKelas(id), hadir = CC.hadirPeriode(roster.map(function (s) { return String(s.NIS); }), per), mm = CC.mMapel(), kelas = CC.mKelas()[id] || {};
  var siswa = roster.map(function (s) {
    var pm = K.siswa[s.NIS] || {}, rata = CC.rataSiswa(pm), bawah = [], turun = [], nm = {};
    Object.keys(pm).forEach(function (m) {
      var arr = pm[m].sort(function (a, b) { return a.t < b.t ? -1 : 1; }), r = CC.rata(arr.map(function (x) { return x.v; })); nm[m] = r;
      if (r < CC.kkmMapel(m)) bawah.push(CC.nMapel(m)); if (CC.trenNilai(arr).tren === 'turun') turun.push(CC.nMapel(m));
    });
    var h = hadir[String(s.NIS)] || {};
    return { NIS: s.NIS, nama: s.nama, jk: s.jenis_kelamin, rata: rata, predikat: Object.keys(pm).length ? CC.predikat(rata) : '–', dibawahKKM: bawah, menurun: turun, nilaiMapel: nm, hadir: h.persen, alpa: h.A || 0, jumlahNilai: Object.keys(pm).reduce(function (a, m) { return a + pm[m].length; }, 0) };
  });
  var bernilai = siswa.filter(function (s) { return s.jumlahNilai; }).sort(function (a, b) { return b.rata - a.rata; });
  bernilai.forEach(function (s, i) { s.peringkat = i + 1; });
  var mapel = Object.keys(K.kelasMapel).map(function (m) {
    var v = K.kelasMapel[m], kkm = CC.kkmMapel(m), rs = siswa.filter(function (s) { return s.nilaiMapel[m] != null; });
    return { id: m, nama: CC.nMapel(m), kkm: kkm, rata: CC.rata(v), maks: Math.max.apply(null, v), min: Math.min.apply(null, v), nilai: v.length,
      siswa: rs.length, tuntas: rs.filter(function (s) { return s.nilaiMapel[m] >= kkm; }).length, persenTuntas: rs.length ? Math.round(rs.filter(function (s) { return s.nilaiMapel[m] >= kkm; }).length / rs.length * 100) : 0 };
  }).sort(function (a, b) { return b.rata - a.rata; });
  var rataSiswa = bernilai.map(function (s) { return s.rata; });
  var dist = [['< 60', 0, 60], ['60–69', 60, 70], ['70–79', 70, 80], ['80–89', 80, 90], ['90–100', 90, 101]].map(function (r) { return { l: r[0], v: rataSiswa.filter(function (v) { return v >= r[1] && v < r[2]; }).length }; });
  var bln = Object.keys(K.bulanan).sort();
  var perhatian = siswa.map(function (s) {
    var a = []; if (s.dibawahKKM.length) a.push('Di bawah KKM: ' + s.dibawahKKM.join(', ')); if (s.menurun.length) a.push('Menurun: ' + s.menurun.join(', '));
    if (s.hadir != null && s.hadir < 85) a.push('Kehadiran ' + s.hadir + '%'); return a.length ? { NIS: s.NIS, nama: s.nama, rata: s.rata, alasan: a, bobot: s.dibawahKKM.length * 2 + s.menurun.length + (s.hadir != null && s.hadir < 85 ? 2 : 0) } : null;
  }).filter(Boolean).sort(function (a, b) { return b.bobot - a.bobot || a.rata - b.rata; });
  var hd = siswa.map(function (s) { return s.hadir; }).filter(function (v) { return v != null; });
  var tuntasSiswa = bernilai.filter(function (s) { return !s.dibawahKKM.length; }).length;
  return { daftarKelas: daftarKelas, kelas: { id: id, nama: kelas.nama || id, wali: CC.nPegawai(kelas.wali_kelas), jumlah: roster.length }, periode: per, mapelTerbatas: mapelBoleh ? mapelBoleh.map(CC.nMapel) : null,
    ringkas: { rata: CC.rata(rataSiswa), siswaBernilai: bernilai.length, tuntasSemua: tuntasSiswa, persenTuntas: bernilai.length ? Math.round(tuntasSiswa / bernilai.length * 100) : 0, penilaian: CC.semua('Asesmen_Nilai').filter(function (r) { return filter(r) && CC.dalamPeriode(r.tanggal, per); }).length, hadir: hd.length ? Math.round(CC.rata(hd)) : null, perhatian: perhatian.length },
    mapel: mapel, distribusi: dist, siswa: siswa, perhatian: perhatian.slice(0, 30),
    tren: { label: bln.map(CC.bulanLabel), data: bln.map(function (b) { return CC.rata(K.bulanan[b].kelas); }) } };
});

/* ---------- Laporan perkembangan siswa (bahasa sederhana untuk orang tua) ---------- */
CC.narasiPerkembangan = function (h) {
  var s = h.siswa, r = h.ringkas, nama = 'Ananda ' + String(s.nama || '').split(' ')[0], out = [], saran = [];
  if (!h.mapel.length) return { narasi: ['Belum ada nilai pada ' + h.periode.label.toLowerCase() + '. Laporan akan terisi otomatis setelah guru memasukkan nilai.'], saran: ['Pantau terus perkembangan ' + nama + ' melalui aplikasi ini.'] };
  var banding = r.rataKelas ? (r.rata - r.rataKelas >= 3 ? ', di atas rata-rata kelas (' + r.rataKelas + ')' : r.rataKelas - r.rata >= 3 ? ', di bawah rata-rata kelas (' + r.rataKelas + ')' : ', setara dengan rata-rata kelas (' + r.rataKelas + ')') : '';
  out.push('Pada ' + h.periode.label + ', ' + nama + ' mengikuti ' + r.penilaian + ' penilaian dari ' + h.mapel.length + ' mata pelajaran dengan rata-rata ' + r.rata + banding + '. Secara umum capaian belajarnya ' + r.predikat.toUpperCase() + '.');
  var kuat = h.mapel.filter(function (m) { return m.rata >= Math.max(85, m.kkm + 5); }).sort(function (a, b) { return b.rata - a.rata; }).slice(0, 3);
  var lemah = h.mapel.filter(function (m) { return m.rata < m.kkm; }).sort(function (a, b) { return a.rata - b.rata; });
  if (kuat.length) out.push('Kekuatan terlihat pada ' + kuat.map(function (m) { return m.nama + ' (' + m.rata + ')'; }).join(', ').replace(/, ([^,]*)$/, ' dan $1') + '.');
  if (lemah.length) out.push('Perlu pendampingan pada ' + lemah.map(function (m) { return m.nama + ' (' + m.rata + '; KKM ' + m.kkm + ')'; }).join(', ').replace(/, ([^,]*)$/, ' dan $1') + '.');
  else out.push('Alhamdulillah, seluruh mata pelajaran sudah mencapai Kriteria Ketuntasan Minimal (KKM).');
  var naik = h.mapel.filter(function (m) { return m.tren === 'naik'; }), turun = h.mapel.filter(function (m) { return m.tren === 'turun'; });
  if (naik.length) out.push('Nilai ' + naik.map(function (m) { return m.nama; }).join(', ').replace(/, ([^,]*)$/, ' dan $1') + ' menunjukkan peningkatan.');
  if (turun.length) out.push('Nilai ' + turun.map(function (m) { return m.nama; }).join(', ').replace(/, ([^,]*)$/, ' dan $1') + ' cenderung menurun pada penilaian terakhir.');
  var hd = h.hadir;
  if (hd && hd.persen != null) out.push('Kehadiran di kelas ' + hd.persen + '%' + (hd.persen >= 95 ? ' (sangat baik)' : hd.persen >= 90 ? ' (baik)' : hd.persen >= 80 ? ' (perlu ditingkatkan)' : ' (rendah dan dapat memengaruhi capaian belajar)') + (hd.A ? ', dengan ' + hd.A + ' kali tanpa keterangan (alpa)' : '') + '.');
  if (h.cbt.jumlah) out.push('Telah menyelesaikan ' + h.cbt.jumlah + ' ujian berbasis komputer (CBT)' + (h.cbt.rata != null ? ' dengan rata-rata ' + h.cbt.rata : '') + '.');
  if (h.kb.kelas) out.push('Progres belajar mandiri di Kelas Belajar ' + h.kb.rata + '% dari ' + h.kb.kelas + ' kelas yang tersedia.');
  lemah.slice(0, 3).forEach(function (m) { saran.push('Dampingi ' + nama + ' belajar ' + m.nama + ': minta ia menjelaskan kembali materi terbaru dengan kata-katanya sendiri, lalu latihan soal 20–30 menit setiap hari.'); });
  turun.filter(function (m) { return lemah.indexOf(m) < 0; }).slice(0, 2).forEach(function (m) { saran.push('Tanyakan kendala pada pelajaran ' + m.nama + ' (turun ' + Math.abs(m.selisih) + ' poin dibanding sebelumnya).'); });
  if (hd && hd.persen != null && hd.persen < 90) saran.push('Pastikan ' + nama + ' hadir tepat waktu setiap hari; ketidakhadiran membuat materi tertinggal.');
  if (h.kb.kelas && h.kb.rata < 50) saran.push('Ajak ' + nama + ' menuntaskan video di menu Kelas Belajar (progres baru ' + h.kb.rata + '%).');
  if (!lemah.length && !turun.length) saran.push('Pertahankan rutinitas belajar dan berikan apresiasi atas capaian ' + nama + '.');
  saran.push('Hubungi wali kelas' + (h.wali && h.wali.nama ? ' (' + h.wali.nama + ')' : '') + ' bila ada hal yang ingin didiskusikan.');
  return { narasi: out, saran: saran };
};
CC.baca('analisis.siswa', 'SA KS WK KY PP GR TU SW OT', function (ctx, p) {
  var u = ctx.u, anak = u.role === 'OT' ? CC.anakOrtu(u) : [];
  var nis = String(p.NIS || (u.role === 'SW' ? u.ref : anak[0] || ''));
  if (!nis) throw CC.galat('NOT_FOUND', 'Data siswa belum terhubung dengan akun ini.');
  if (!CC.bolehNIS(u, nis)) throw CC.galat('FORBIDDEN', 'Data siswa di luar cakupan akun Anda.');
  var s = CC.mSiswa()[nis]; if (!s) throw CC.galat('NOT_FOUND', 'Siswa tidak ditemukan.');
  var per = CC.periodeAsesmen(p.periode), cari = '"' + nis + '"', filter = function (r) { return String(r.nilai).indexOf(cari) >= 0; }, K = CC.kumpulanNilai(filter, per);
  if (!p.periode && !K.siswa[nis]) { per = CC.periodeAsesmen('ta'); K = CC.kumpulanNilai(filter, per); if (!K.siswa[nis]) { per = CC.periodeAsesmen('semua'); K = CC.kumpulanNilai(filter, per); } }
  var kelasF = function (r) { return r.id_kelas === s.kelas; }, KK = CC.kumpulanNilai(kelasF, per), pm = K.siswa[nis] || {};
  var mapel = Object.keys(pm).map(function (m) {
    var arr = pm[m].sort(function (a, b) { return a.t < b.t ? -1 : 1; }), v = arr.map(function (x) { return x.v; }), kkm = CC.kkmMapel(m), r = CC.rata(v), t = CC.trenNilai(arr);
    return { id: m, nama: CC.nMapel(m), kkm: kkm, rata: r, rataKelas: KK.kelasMapel[m] ? CC.rata(KK.kelasMapel[m]) : null, terakhir: v[v.length - 1], jumlah: v.length, tertinggi: Math.max.apply(null, v), terendah: Math.min.apply(null, v),
      tren: t.tren, selisih: t.selisih, status: r >= kkm ? 'Tuntas' : 'Belum Tuntas', predikat: CC.predikat(r, kkm), nilai: arr.map(function (x) { return { t: x.t, v: x.v, j: x.j, jn: x.jn }; }) };
  }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
  var semuaNilai = []; Object.keys(pm).forEach(function (m) { pm[m].forEach(function (x) { semuaNilai.push({ tanggal: x.t, mapel: CC.nMapel(m), judul: x.j, jenis: x.jn, nilai: x.v, kkm: CC.kkmMapel(m), rataKelas: x.rk }); }); });
  semuaNilai.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; });
  var rata = CC.rataSiswa(pm), roster = CC.rosterKelas(s.kelas), rataKelasArr = roster.map(function (x) { return KK.siswa[x.NIS] ? CC.rataSiswa(KK.siswa[x.NIS]) : null; }).filter(function (v) { return v != null; });
  var rataKelas = CC.rata(rataKelasArr), bln = Object.keys(KK.bulanan).sort().filter(function (b) { return K.bulanan[b] && K.bulanan[b].siswa[nis]; });
  var hd = CC.hadirPeriode([nis], per)[nis], kelas = CC.mKelas()[s.kelas] || {}, wali = CC.mPegawai()[kelas.wali_kelas] || {};
  var cbtN = []; CC.semua('Ujian_CBT').forEach(function (uj) { var x = CC.json(uj.ringkas, {})[nis]; if (x && CC.nilaiTampil(uj) && CC.dalamPeriode(uj.mulai, per)) cbtN.push(CC.num(x[0])); });
  var kbs = CC.semua('Kelas_Belajar').filter(function (k) { return k.id_kelas === s.kelas && k.status === 'Terbit'; }), kbP = kbs.map(function (k) { var pr = CC.progresSiswa(nis, k.id); return pr ? CC.num(pr.persen) : 0; });
  var staf = ['SW', 'OT'].indexOf(u.role) < 0, peringkat = null;
  if (staf && rataKelasArr.length) peringkat = rataKelasArr.filter(function (v) { return v > rata; }).length + 1;
  var hasil = {
    siswa: { NIS: nis, nama: s.nama, kelas: CC.nKelas(s.kelas), jk: s.jenis_kelamin, foto_id: s.foto_id }, wali: { nama: wali.nama || '', hp: wali.no_wa || CC.cfg('WA_WALI_DEFAULT') || '' },
    anak: anak.map(function (n) { var x = CC.mSiswa()[n] || {}; return { NIS: n, nama: x.nama || n, kelas: CC.nKelas(x.kelas) }; }), periode: per,
    ringkas: { rata: rata, rataKelas: rataKelasArr.length ? rataKelas : null, predikat: mapel.length ? CC.predikat(rata) : '–', penilaian: semuaNilai.length, tuntas: mapel.filter(function (m) { return m.status === 'Tuntas'; }).length, belumTuntas: mapel.filter(function (m) { return m.status !== 'Tuntas'; }).length, peringkat: peringkat, jumlahSiswa: staf ? rataKelasArr.length : null },
    mapel: mapel, riwayat: semuaNilai.slice(0, 200),
    bulanan: { label: bln.map(CC.bulanLabel), siswa: bln.map(function (b) { return CC.rata(K.bulanan[b].siswa[nis]); }), kelas: bln.map(function (b) { return CC.rata(KK.bulanan[b].kelas); }) },
    hadir: hd, cbt: { jumlah: cbtN.length, rata: cbtN.length ? CC.rata(cbtN) : null }, kb: { kelas: kbs.length, rata: kbP.length ? Math.round(CC.rata(kbP)) : 0 }
  };
  var nr = CC.narasiPerkembangan(hasil); hasil.narasi = nr.narasi; hasil.saran = nr.saran;
  hasil.dibuat = CC.wib().iso; return hasil;
});
/* nilai per siswa untuk satu penilaian (tampilan baca saja) */
CC.baca('asesmen.detail', 'SA KS WK KY PP GR TU', function (ctx, p) {
  var r = CC.satu('Asesmen_Nilai', p.id); if (!r) throw CC.galat('NOT_FOUND', 'Penilaian tidak ditemukan.');
  var u = ctx.u; if (u.role === 'GR' && r.NIP !== u.ref && CC.kelasWali(u).indexOf(r.id_kelas) < 0 && !CC.mengajar(u, r.id_kelas)) throw CC.galat('FORBIDDEN', 'Penilaian ini di luar cakupan Anda.');
  var n = CC.json(r.nilai, {}), kkm = CC.kkmMapel(r.id_mapel);
  return Object.keys(n).map(function (nis) { return { NIS: nis, nama: CC.nSiswa(nis), nilai: n[nis], tuntas: CC.num(n[nis]) >= kkm }; }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
});


/* ---------- 40-kinerja.js ---------- */
/* =====================================================================
 * SIMONIKA — E-KINERJA/SKP, INOVASI, KENDALI MUTU, BERKASKU,
 *            DATA INDUK (Siswa, Pegawai, Kelas, Mapel, Penugasan), PROFIL
 * PRD §5.6, §5.9
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

/* ---------- Alur validasi berjenjang (SKP & Inovasi) ---------- */
CC.milikSendiri = function (ctx, r, kolom) { return ctx.u.role === 'SA' || String(r[kolom || 'NIP']) === ctx.u.ref; };
CC.lingkupPegawai = function (rolesSemua) {
  return function (ctx, rows) { var u = ctx.u; if (CC.daftar(rolesSemua).indexOf(u.role) >= 0) return rows; return rows.filter(function (r) { return String(r.NIP) === u.ref; }); };
};
CC.alur = function (tabel, nama, rolesPenilai) {
  CC.tulis(nama + '.ajukan', 'SA GR TU', function (ctx, p) {
    var r = CC.satu(tabel, p.id); if (!r || !CC.milikSendiri(ctx, r)) throw CC.galat('FORBIDDEN', 'Bukan data Anda.');
    if (['Draft', 'Ditolak'].indexOf(r.status) < 0) throw CC.galat('VALIDATION', 'Status ' + r.status + ' tidak dapat diajukan.');
    CC.env.db.update(tabel, r.id, { status: 'Diajukan' }); return { status: 'Diajukan' };
  });
  CC.tulis(nama + '.nilai', rolesPenilai, function (ctx, p) {
    var r = CC.satu(tabel, p.id); if (!r) throw CC.galat('NOT_FOUND', 'Data tidak ditemukan.');
    if (['Diajukan', 'Dinilai'].indexOf(r.status) < 0) throw CC.galat('VALIDATION', 'Hanya data berstatus Diajukan/Dinilai yang dapat dinilai.');
    if (['Dinilai', 'Valid', 'Ditolak'].indexOf(p.keputusan) < 0) throw CC.galat('VALIDATION', 'Keputusan tidak dikenal.');
    if (p.keputusan === 'Ditolak' && !CC.str(p.catatan)) throw CC.galat('VALIDATION', 'Catatan wajib saat mengembalikan.', { catatan: 'Wajib' });
    var nilai = p.nilai === '' || p.nilai === undefined ? r.nilai : CC.num(p.nilai);
    if (p.keputusan !== 'Ditolak' && (nilai === '' || nilai < 0 || nilai > 100)) throw CC.galat('VALIDATION', 'Nilai 0–100 wajib diisi.', { nilai: '0–100' });
    var patch = { status: p.keputusan, nilai: nilai, penilai: ctx.u.nama, catatan: CC.str(p.catatan) || r.catatan };
    CC.env.db.update(tabel, r.id, patch); CC.audit(ctx, 'PENILAIAN ' + tabel, r.id, { status: r.status, nilai: r.nilai }, patch);
    return patch;
  });
};
CC.alur('SKP', 'skp', 'SA KS');
CC.alur('Inovasi', 'inovasi', 'SA KS');
CC.tulis('skp.supervisi', 'PP SA', function (ctx, p) {
  var r = CC.satu('SKP', p.id); if (!r) throw CC.galat('NOT_FOUND', 'SKP tidak ditemukan.'); CC.wajib(p, ['catatan']);
  var c = (r.catatan ? r.catatan + '\n' : '') + '[Supervisi ' + ctx.u.nama + ' ' + CC.wib().tgl + '] ' + CC.str(p.catatan);
  CC.env.db.update('SKP', r.id, { catatan: c }); return { catatan: c };
});
CC.res('skp', { tabel: 'SKP', baca: 'SA KS WK KY PP GR TU', tulis: 'SA GR TU', prefix: 'SKP', urut: '-diperbarui',
  kolom: ['id', 'periode', 'indikator', 'uraian', 'target', 'realisasi', 'bukti_id'], wajib: ['periode', 'indikator', 'uraian'], berkasKolom: ['bukti_id'],
  folder: function (ctx) { return 'BUKTI_KINERJA/' + ctx.u.ref + '/SKP'; },
  lingkup: CC.lingkupPegawai('SA KS WK KY PP'),
  bolehUbah: function (ctx, r) { return CC.milikSendiri(ctx, r) && ['Draft', 'Ditolak'].indexOf(r.status) >= 0; },
  isi: function (ctx, row, lama) { if (!lama) { row.NIP = ctx.u.ref; row.status = 'Draft'; if (!CC.mPegawai()[ctx.u.ref] && ctx.u.role !== 'SA') throw CC.galat('VALIDATION', 'Akun belum terhubung ke data pegawai.'); } row.diperbarui = CC.wib().iso; },
  perkaya: function (ctx, rows) { return CC.perkayaNIP(rows); } });
CC.res('inovasi', { tabel: 'Inovasi', baca: 'SA KS WK KY PP GR', tulis: 'SA GR', prefix: 'INO', urut: '-tanggal',
  kolom: ['id', 'judul', 'kategori', 'uraian', 'bukti_id', 'tautan'], wajib: ['judul', 'uraian'], berkasKolom: ['bukti_id'],
  folder: function (ctx) { return 'BUKTI_KINERJA/' + ctx.u.ref + '/Inovasi'; },
  lingkup: CC.lingkupPegawai('SA KS WK KY PP'),
  bolehUbah: function (ctx, r) { return CC.milikSendiri(ctx, r) && ['Draft', 'Ditolak'].indexOf(r.status) >= 0; },
  isi: function (ctx, row, lama) { if (!lama) { row.NIP = ctx.u.ref; row.status = 'Draft'; row.tanggal = CC.wib().tgl; } },
  perkaya: function (ctx, rows) { return CC.perkayaNIP(rows); } });
CC.ASPEK_MUTU = ['Perencanaan Pembelajaran', 'Pelaksanaan KBM', 'Penilaian Pembelajaran', 'Administrasi Guru', 'Kedisiplinan', 'Akhlak & Keteladanan'];
CC.res('kendali-mutu', { tabel: 'Kendali_Mutu', baca: 'SA KS WK KY PP GR', tulis: 'SA KS WK', prefix: 'KMT', urut: '-tanggal',
  kolom: ['id', 'NIP', 'periode', 'aspek', 'skor', 'catatan'], wajib: ['NIP', 'periode', 'aspek', 'skor'],
  lingkup: CC.lingkupPegawai('SA KS WK KY PP'),
  isi: function (ctx, row) { var s = CC.num(row.skor); if (row.skor !== undefined && (s < 0 || s > 100)) throw CC.galat('VALIDATION', 'Skor 0–100.', { skor: '0–100' }); row.supervisor = ctx.u.nama; row.tanggal = CC.wib().tgl; },
  perkaya: function (ctx, rows) { return CC.perkayaNIP(rows, 'NIP', '_guru'); } });

/* ---------- BerkasKu (FR-DAT-03) ---------- */
CC.res('berkasku', { tabel: 'BerkasKu', baca: 'SA KS WK KY PP GR TU', tulis: 'SA KS TU GR', prefix: 'BRK', urut: '-dibuat',
  kolom: ['id', 'judul', 'kategori', 'tahun_ajaran', 'nomor', 'tanggal', 'id_file', 'akreditasi', 'keterangan'], wajib: ['judul', 'kategori'], berkasKolom: ['id_file'],
  folder: function (ctx, row) { return 'BERKASKU/' + String(row.tahun_ajaran || CC.cfg('TA_AKTIF')).replace('/', '-') + '/' + (row.kategori || 'Dokumen Lembaga'); },
  setelahBerkas: function (ctx, row, b) { row.nama_file = b.nama; row.mime = b.mime; row.ukuran = Math.floor(String(b.data).length * 3 / 4); },
  lingkup: function (ctx, rows) {
    var u = ctx.u;
    if (u.role === 'PP') return rows.filter(function (r) { return r.kategori === 'Akreditasi' || CC.ya(r.akreditasi); });
    if (u.role === 'GR') return rows.filter(function (r) { return r.oleh === u.ref || r.kategori === 'Dokumen Lembaga'; });
    return rows;
  },
  bolehUbah: function (ctx, r) { return ['SA', 'KS', 'TU'].indexOf(ctx.u.role) >= 0 || r.oleh === ctx.u.ref; },
  isi: function (ctx, row, lama) { if (row.kategori && CC.KATEGORI_BERKAS.indexOf(row.kategori) < 0) throw CC.galat('VALIDATION', 'Kategori tidak dikenal.', { kategori: 'Pilih dari daftar' }); if (!lama) { row.oleh = ctx.u.ref || ctx.u.id; row.dibuat = CC.wib().iso; row.tahun_ajaran = row.tahun_ajaran || CC.cfg('TA_AKTIF'); } },
  perkaya: function (ctx, rows) { return CC.perkayaNIP(rows, 'oleh', '_oleh'); } });

/* ---------- Data Induk ---------- */
CC.res('siswa', { tabel: 'Siswa', baca: 'SA KS WK GR TU', tulis: 'SA TU', urut: 'nama', sembunyi: ['qr_token'],
  kolom: ['id', 'NIS', 'NISN', 'nama', 'jenis_kelamin', 'tempat_lahir', 'tgl_lahir', 'kelas', 'tahun_masuk', 'nama_ortu', 'no_wa_ortu', 'email_ortu', 'alamat', 'foto_id', 'keterangan'],
  wajib: ['NIS', 'nama', 'kelas'], berkasKolom: ['foto_id'], folder: function () { return 'FOTO/Siswa'; },
  lingkup: CC.L.nis('NIS'), buatId: function (ctx, row) { return String(row.NIS); },
  isi: function (ctx, row, lama) {
    if (row.NIS !== undefined) row.NIS = String(row.NIS).trim();
    if (lama && row.NIS && row.NIS !== lama.NIS) throw CC.galat('VALIDATION', 'NIS tidak dapat diubah. Gunakan mutasi untuk data baru.', { NIS: 'Tidak dapat diubah' });
    if (row.no_wa_ortu) { row.no_wa_ortu = CC.hp08(row.no_wa_ortu); if (!CC.hpValid(row.no_wa_ortu)) throw CC.galat('VALIDATION', 'Nomor WA orang tua tidak valid.', { no_wa_ortu: 'Format 08xxxxxxxxxx' }); }
    if (row.kelas && !CC.mKelas()[row.kelas]) throw CC.galat('VALIDATION', 'Kelas tidak dikenal.', { kelas: 'Pilih kelas yang ada' });
    if (!lama) { row.status = 'aktif'; row.qr_token = CC.env.acak(6); row.tahun_masuk = row.tahun_masuk || CC.wib().tgl.slice(0, 4); }
  },
  bolehHapus: function (ctx) { return ctx.u.role === 'SA'; },
  perkaya: function (ctx, rows) { var mk = CC.mKelas(); return rows.map(function (r) { r._kelas = (mk[r.kelas] || {}).nama || r.kelas; return r; }); } });
CC.res('pegawai', { tabel: 'Pegawai', baca: 'SA KS WK KY TU GR', tulis: 'SA TU', urut: 'nama',
  kolom: ['id', 'NIP', 'NUPTK', 'nama', 'jabatan', 'kategori', 'jenis_kelamin', 'no_wa', 'email', 'tgl_lahir', 'foto_id', 'status'], wajib: ['NIP', 'nama', 'kategori'],
  berkasKolom: ['foto_id'], folder: function () { return 'FOTO/Pegawai'; }, buatId: function (ctx, row) { return String(row.NIP); },
  lingkup: function (ctx, rows) { return ctx.u.role === 'GR' ? rows.filter(function (r) { return r.NIP === ctx.u.ref; }) : rows; },
  isi: function (ctx, row, lama) {
    if (lama && row.NIP && row.NIP !== lama.NIP) throw CC.galat('VALIDATION', 'NIP tidak dapat diubah.', { NIP: 'Tidak dapat diubah' });
    if (row.kategori && ['Guru', 'BK', 'TU', 'Pimpinan'].indexOf(row.kategori) < 0) throw CC.galat('VALIDATION', 'Kategori: Guru/BK/TU/Pimpinan.', { kategori: 'Pilih dari daftar' });
    if (row.no_wa) { row.no_wa = CC.hp08(row.no_wa); if (!CC.hpValid(row.no_wa)) throw CC.galat('VALIDATION', 'Nomor WA tidak valid.', { no_wa: 'Format 08xxxxxxxxxx' }); }
    if (!lama) row.status = row.status || 'aktif';
  }, bolehHapus: function (ctx) { return ctx.u.role === 'SA'; } });
CC.res('kelas', { tabel: 'Kelas', baca: 'SA KS WK KY PP GR TU', tulis: 'SA WK', urut: 'nama', pkManual: false,
  kolom: ['id', 'nama', 'tingkat', 'jurusan', 'wali_kelas', 'tahun_ajaran'], wajib: ['nama', 'tingkat'],
  buatId: function (ctx, row) { return String(row.nama).toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, ''); },
  isi: function (ctx, row) { if (row.wali_kelas && !CC.mPegawai()[row.wali_kelas]) throw CC.galat('VALIDATION', 'NIP wali kelas tidak dikenal.', { wali_kelas: 'Pilih guru' }); row.tahun_ajaran = row.tahun_ajaran || CC.cfg('TA_AKTIF'); },
  bolehHapus: function (ctx, r) { return !CC.siswaAktif().some(function (s) { return s.kelas === r.id; }); },
  perkaya: function (ctx, rows) { var hit = {}; CC.siswaAktif().forEach(function (s) { hit[s.kelas] = (hit[s.kelas] || 0) + 1; }); return CC.perkayaNIP(rows, 'wali_kelas', '_wali').map(function (r) { r._jumlah = hit[r.id] || 0; return r; }); } });
CC.res('mapel', { tabel: 'Mapel', baca: 'SA KS WK KY PP GR TU', tulis: 'SA WK', urut: 'nama',
  kolom: ['id', 'nama', 'kelompok', 'kkm'], wajib: ['nama'],
  buatId: function (ctx, row) { return String(row.nama).toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 10); } });
CC.res('penugasan', { tabel: 'Penugasan_Mengajar', baca: 'SA KS WK GR TU', tulis: 'SA WK', prefix: 'PGS', urut: 'NIP',
  kolom: ['id', 'NIP', 'id_mapel', 'id_kelas', 'tahun_ajaran', 'jam_per_minggu'], wajib: ['NIP', 'id_mapel', 'id_kelas'],
  lingkup: function (ctx, rows) { return ctx.u.role === 'GR' ? rows.filter(function (r) { return r.NIP === ctx.u.ref; }) : rows; },
  isi: function (ctx, row, lama) {
    var x = Object.assign({}, lama || {}, row); x.tahun_ajaran = x.tahun_ajaran || CC.cfg('TA_AKTIF'); row.tahun_ajaran = x.tahun_ajaran;
    if (!CC.mPegawai()[x.NIP]) throw CC.galat('VALIDATION', 'Guru tidak dikenal.', { NIP: 'Pilih guru' });
    if (!CC.mMapel()[x.id_mapel]) throw CC.galat('VALIDATION', 'Mapel tidak dikenal.', { id_mapel: 'Pilih mapel' });
    if (!CC.mKelas()[x.id_kelas]) throw CC.galat('VALIDATION', 'Kelas tidak dikenal.', { id_kelas: 'Pilih kelas' });
    var dobel = CC.semua('Penugasan_Mengajar').some(function (p) { return p.id !== x.id && p.NIP === x.NIP && p.id_mapel === x.id_mapel && p.id_kelas === x.id_kelas && p.tahun_ajaran === x.tahun_ajaran; });
    if (dobel) throw CC.galat('VALIDATION', 'Penugasan yang sama sudah ada.');
  },
  perkaya: function (ctx, rows) { return CC.perkayaNIP(rows, 'NIP', '_guru').map(function (r) { r._mapel = CC.nMapel(r.id_mapel); r._kelas = CC.nKelas(r.id_kelas); return r; }); } });
CC.res('ortu-link', { tabel: 'OrangTua_Siswa', baca: 'SA TU', tulis: 'SA TU', prefix: 'OTS', kolom: ['id', 'id_user_ortu', 'NIS', 'hubungan'], wajib: ['id_user_ortu', 'NIS'],
  perkaya: function (ctx, rows) { var mu = CC.mUser(); return CC.perkayaNIS(rows).map(function (r) { r._ortu = (mu[r.id_user_ortu] || {}).nama || r.id_user_ortu; return r; }); } });

/* Impor siswa (Excel/CSV diurai di peramban) — upsert idempoten + pindai dulu (skill migrasi) */
CC.tulis('siswa.impor', 'SA TU', function (ctx, p) {
  var rows = (p.rows || []).slice(0, 3000), hasil = { tambah: 0, ubah: 0, lewati: 0, galat: [] }, ms = CC.mSiswa(), mk = CC.mKelas(), namaKelas = {};
  Object.keys(mk).forEach(function (k) { namaKelas[String(mk[k].nama).toUpperCase()] = k; });
  var bolehUbah = ['NISN', 'nama', 'jenis_kelamin', 'tempat_lahir', 'tgl_lahir', 'kelas', 'nama_ortu', 'no_wa_ortu', 'email_ortu', 'alamat'], lihat = {};
  rows.forEach(function (src, i) {
    var nis = CC.str(src.NIS); if (!nis || lihat[nis]) { hasil.lewati++; return; } lihat[nis] = 1;
    var kelas = CC.str(src.kelas); if (kelas && !mk[kelas]) kelas = namaKelas[kelas.toUpperCase()] || '';
    if (!kelas) { hasil.galat.push('Baris ' + (i + 2) + ' (' + nis + '): kelas "' + src.kelas + '" tidak dikenal'); return; }
    var data = {}; bolehUbah.forEach(function (k) { if (src[k] !== undefined && CC.str(src[k]) !== '') data[k] = CC.str(src[k]); }); data.kelas = kelas;
    if (data.no_wa_ortu) data.no_wa_ortu = CC.hp08(data.no_wa_ortu);
    if (data.jenis_kelamin) data.jenis_kelamin = /^p/i.test(data.jenis_kelamin) ? 'P' : 'L';
    var lama = ms[nis];
    if (lama) { var beda = Object.keys(data).filter(function (k) { return String(lama[k]) !== String(data[k]); }); if (!beda.length) { hasil.lewati++; return; } hasil.ubah++; if (!p.dryRun) CC.env.db.update('Siswa', lama.id, data); }
    else { if (!data.nama) { hasil.galat.push('Baris ' + (i + 2) + ' (' + nis + '): nama kosong'); return; } hasil.tambah++;
      if (!p.dryRun) { var r = Object.assign({ id: nis, NIS: nis, status: 'aktif', qr_token: CC.env.acak(6), tahun_masuk: CC.wib().tgl.slice(0, 4) }, data); CC.semuaKolom('Siswa').forEach(function (k) { if (r[k] === undefined) r[k] = ''; }); CC.env.db.insert('Siswa', [r]); } }
  });
  if (!p.dryRun) CC.audit(ctx, 'IMPOR SISWA', rows.length + ' baris', null, { tambah: hasil.tambah, ubah: hasil.ubah });
  hasil.dryRun = !!p.dryRun; return hasil;
});
CC.tulis('siswa.mutasi', 'SA TU', function (ctx, p) {
  var s = CC.mSiswa()[p.NIS]; if (!s) throw CC.galat('NOT_FOUND', 'Siswa tidak ditemukan.');
  var st = { 'Mutasi Keluar': 'mutasi', 'Lulus': 'lulus', 'Aktif Kembali': 'aktif' }[p.jenis]; if (!st) throw CC.galat('VALIDATION', 'Jenis mutasi tidak dikenal.');
  var patch = { status: st, keterangan: p.jenis + ' ' + (p.tanggal || CC.wib().tgl) + (p.keterangan ? ' — ' + CC.str(p.keterangan) : '') };
  CC.env.db.update('Siswa', s.id, patch);
  CC.semua('Users').filter(function (x) { return x.ref_id === s.NIS && CC.daftar(x.role).indexOf('SW') >= 0; }).forEach(function (x) { if (st !== 'aktif') { CC.env.db.update('Users', x.id, { status: 'nonaktif' }); CC.env.cabutSesi(x.id); } else CC.env.db.update('Users', x.id, { status: 'aktif' }); });
  CC.audit(ctx, 'MUTASI SISWA', s.NIS, { status: s.status }, patch); return patch;
});
CC.baca('siswa.kartu', 'SA TU', function (ctx, p) {
  return CC.siswaAktif().filter(function (s) { return !p.kelas || s.kelas === p.kelas; }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; })
    .map(function (s) { return { NIS: s.NIS, NISN: s.NISN, nama: s.nama, kelas: CC.nKelas(s.kelas), jk: s.jenis_kelamin, foto: s.foto_id, qr: CC.qrSiswa(s), ttl: [s.tempat_lahir, CC.tglLabel(s.tgl_lahir)].filter(Boolean).join(', ') }; });
});
CC.tulis('siswa.gantiQr', 'SA TU', function (ctx, p) {
  var s = CC.mSiswa()[p.NIS]; if (!s) throw CC.galat('NOT_FOUND', 'Siswa tidak ditemukan.');
  CC.env.db.update('Siswa', s.id, { qr_token: CC.env.acak(6) }); CC.audit(ctx, 'GANTI QR KARTU', s.NIS); return { ok: true };
});

/* Profil lembaga (kunci-nilai) */
CC.PROFIL_KUNCI = ['nama', 'npsn', 'akreditasi', 'alamat', 'telepon', 'email', 'website', 'kepala_sekolah', 'nip_kepala', 'ketua_yayasan', 'visi', 'misi', 'tagline', 'logo_id', 'kop_surat'];
CC.baca('profil.get', 'SA KS WK KY PP GR TU', function () { var o = CC.profil(), out = {}; CC.PROFIL_KUNCI.forEach(function (k) { out[k] = o[k] || ''; }); if (!out.nama) out.nama = CC.cfg('NAMA_SEKOLAH'); return out; });
CC.tulis('profil.simpan', 'SA KS TU', function (ctx, p) {
  var lama = CC.profil(), d = p.data || {};
  Object.keys(d).forEach(function (k) {
    if (CC.PROFIL_KUNCI.indexOf(k) < 0 || k === 'logo_id') return; var v = CC.str(d[k]);   // logo dikelola lewat logo.simpan (Super Admin)
    if (CC.satu('Profil_Lembaga', k)) CC.env.db.update('Profil_Lembaga', k, { nilai: v }); else CC.env.db.insert('Profil_Lembaga', [{ kunci: k, nilai: v }]);
  });
  CC.audit(ctx, 'UBAH PROFIL LEMBAGA', '', lama, d); return { ok: true };
});


/* ---------- 42-logo.js ---------- */
/* =====================================================================
 * SIMONIKA Terpadu — LOGO & IKON APLIKASI (berkas bersama server & demo)
 * Satu logo dipakai di mana-mana: ikon pintasan saat aplikasi dipasang (PWA),
 * favicon tab, menu samping, layar masuk, kartu ID, dan kop cetak.
 *   logo.simpan (SA) : unggah logo baru (PNG 512×512 hasil olahan peramban)
 *   logo.hapus  (SA) : kembali ke ikon bawaan
 *   logo.ambil  (publik) : data logo untuk membuat ikon di perangkat; kirim {v} → {sama:true} bila tidak berubah
 * Disimpan di tab Profil_Lembaga: logo_id (berkas Drive), logo_v (versi), logo_latar, logo_penuh.
 * ===================================================================== */
CC.LOGO_LATAR = '#0F3D2E';
CC.logoInfo = function () {
  var p = CC.profil(), id = p.logo_id || '';
  return { id: id, v: p.logo_v || id, latar: /^#[0-9a-f]{6}$/i.test(p.logo_latar || '') ? p.logo_latar : CC.LOGO_LATAR, penuh: p.logo_penuh === 'N' ? 'N' : 'Y' };
};
CC.setProfil = function (k, v) {
  v = v == null ? '' : String(v);
  if (CC.satu('Profil_Lembaga', k)) CC.env.db.update('Profil_Lembaga', k, { nilai: v }); else CC.env.db.insert('Profil_Lembaga', [{ kunci: k, nilai: v }]);
  delete CC._memo.profil;
};

CC.tulis('logo.simpan', 'SA', function (ctx, p) {
  var b = p.berkas, lama = CC.logoInfo(), baru = !!(b && b.data);
  if (!baru && !lama.id) throw CC.galat('VALIDATION', 'Pilih gambar logo terlebih dahulu.', { berkas: 'Wajib' });   // tanpa berkas = hanya ubah warna latar / bentuk
  if (baru && !/^image\/(png|jpeg|webp)$/.test(String(b.mime || ''))) throw CC.galat('VALIDATION', 'Logo harus berupa gambar PNG, JPG, atau WebP.', { berkas: 'Format tidak didukung' });
  var latar = /^#[0-9a-f]{6}$/i.test(String(p.latar || '')) ? String(p.latar).toUpperCase() : CC.LOGO_LATAR;
  var id = baru ? CC.simpanBerkas({ data: b.data, nama: 'logo-aplikasi.png', mime: b.mime }, 'FOTO/Lembaga', ctx) : lama.id;
  var v = CC.id('LG');
  CC.setProfil('logo_id', id); CC.setProfil('logo_v', v); CC.setProfil('logo_latar', latar); CC.setProfil('logo_penuh', CC.ya(p.penuh) || p.penuh === 'Y' ? 'Y' : 'N');
  CC.audit(ctx, baru ? 'GANTI LOGO APLIKASI' : 'UBAH LATAR IKON', id, { logo_id: lama.id, latar: lama.latar }, { logo_id: id, latar: latar });
  return CC.logoInfo();
});
CC.tulis('logo.hapus', 'SA', function (ctx) {
  var lama = CC.logoInfo();
  if (!lama.id) throw CC.galat('VALIDATION', 'Aplikasi sudah memakai ikon bawaan.');
  CC.setProfil('logo_id', ''); CC.setProfil('logo_v', CC.id('LG'));
  CC.audit(ctx, 'HAPUS LOGO APLIKASI', lama.id, { logo_id: lama.id }, { logo_id: '' });
  return CC.logoInfo();
});
CC.baca('logo.ambil', null, function (ctx, p) {
  var i = CC.logoInfo(), keluar = { v: i.v, ada: !!i.id, latar: i.latar, penuh: i.penuh };
  if (!i.id || (p && p.v && p.v === i.v)) { if (i.id) keluar.sama = true; return keluar; }
  var info = CC.env.drive.info ? CC.env.drive.info(i.id) : null;
  if (info && info.ukuran > 3 * 1024 * 1024) { keluar.besar = true; return keluar; }      // logo lama yang terlalu besar: perangkat memakai ikon bawaan
  var data = '';
  try { data = CC.env.drive.ambil(i.id); } catch (e) { data = ''; }
  if (!data) { keluar.ada = false; keluar.hilang = true; return keluar; }
  keluar.data = 'data:' + ((info && info.mime) || 'image/png') + ';base64,' + data;
  return keluar;
}, { publik: true });


/* ---------- 50-kesiswaan.js ---------- */
/* =====================================================================
 * SIMONIKA — KEDISIPLINAN & SP, AL-QUR'ANKU, BK & KONSELING, ANTI-BULLYING
 * PRD §5.7 (FR-DIS-01..05), §5.8 (FR-BUL-01..04)
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_DIS_LIHAT = 'SA KS WK KY GR TU SW OT';

CC.res('jenis-pelanggaran', { tabel: 'Jenis_Pelanggaran', baca: 'SA KS WK KY GR TU', tulis: 'SA', prefix: 'JPL', urut: 'kategori',
  kolom: ['id', 'nama', 'kategori', 'poin', 'aktif'], wajib: ['nama', 'kategori', 'poin'],
  isi: function (ctx, row) { if (row.poin !== undefined && (CC.num(row.poin) <= 0 || CC.num(row.poin) > 100)) throw CC.galat('VALIDATION', 'Poin 1–100.', { poin: '1–100' }); row.aktif = row.aktif || 'YA'; } });

CC.hitungPoin = function (nis) { return CC.semua('Pelanggaran').filter(function (p) { return String(p.NIS) === String(nis); }).reduce(function (a, p) { return a + CC.num(p.poin); }, 0); };
CC.levelSP = function (poin) { return poin >= CC.cfgNum('POIN_SP3') ? 3 : poin >= CC.cfgNum('POIN_SP2') ? 2 : poin >= CC.cfgNum('POIN_SP1') ? 1 : 0; };
CC.perbaruiPoin = function (nis) {
  var total = CC.hitungPoin(nis), w = CC.wib(), r = CC.satu('Poin_Rekap', nis);
  if (r) CC.env.db.update('Poin_Rekap', nis, { total_poin: total, update_terakhir: w.iso });
  else { CC.env.db.insert('Poin_Rekap', [{ NIS: nis, total_poin: total, level_sp_terakhir: '', update_terakhir: w.iso }]); r = { level_sp_terakhir: '' }; }
  /* FR-DIS-02: siapkan usulan SP bila melewati ambang & belum ada SP pada tingkat itu */
  var lvl = CC.levelSP(total), sudah = CC.num(r.level_sp_terakhir);
  if (lvl > sudah) {
    var ada = CC.semua('SP').some(function (s) { return String(s.NIS) === String(nis) && CC.num(s.tingkat) === lvl && s.status !== 'Dikembalikan'; });
    if (!ada) CC.env.db.insert('SP', [{ id: CC.id('SPX'), nomor: '', NIS: nis, tingkat: lvl, tanggal: w.tgl, total_poin: total, alasan: 'Akumulasi poin pelanggaran mencapai ' + total + ' poin.', status: 'Usulan', pengusul: 'Sistem', penyetuju: '', tgl_setuju: '', catatan: '', file_pdf_id: '', kode_verifikasi: '' }]);
  }
  return total;
};
CC.tulis('disiplin.catat', 'SA GR', function (ctx, p) {
  var nisList = [].concat(p.NIS || []).map(String).filter(Boolean); if (!nisList.length) throw CC.galat('VALIDATION', 'Pilih siswa.', { NIS: 'Wajib' });
  var j = CC.satu('Jenis_Pelanggaran', p.id_jenis); if (!j) throw CC.galat('VALIDATION', 'Pilih jenis pelanggaran.', { id_jenis: 'Wajib' });
  var bukti = p._berkas ? CC.simpanBerkas(p._berkas, 'BUKTI_KESISWAAN/Pelanggaran', ctx) : '', w = CC.wib(), hasil = [];
  nisList.slice(0, 40).forEach(function (nis) {
    var s = CC.mSiswa()[nis]; if (!s) throw CC.galat('NOT_FOUND', 'Siswa ' + nis + ' tidak ditemukan.');
    CC.env.db.insert('Pelanggaran', [{ id: CC.id('PLG'), tanggal: p.tanggal || w.tgl, NIS: nis, id_jenis: j.id, poin: CC.num(j.poin), pencatat: ctx.u.nama, bukti_id: bukti, catatan: CC.str(p.catatan) }]);
    hasil.push({ NIS: nis, nama: s.nama, total: CC.perbaruiPoin(nis) });
  });
  CC.audit(ctx, 'CATAT PELANGGARAN', j.nama, null, { siswa: nisList.join(','), poin: j.poin });
  return { hasil: hasil, pesan: 'Pelanggaran "' + j.nama + '" (+' + j.poin + ' poin) tercatat untuk ' + hasil.length + ' siswa.' };
});
CC.tulis('disiplin.hapus', 'SA GR', function (ctx, p) {
  if (!(ctx.u.role === 'SA' || CC.isSub(ctx.u, 'KESISWAAN'))) throw CC.galat('FORBIDDEN', 'Hanya Kesiswaan/Super Admin.');
  var r = CC.satu('Pelanggaran', p.id); if (!r) throw CC.galat('NOT_FOUND', 'Data tidak ditemukan.'); CC.wajib(p, ['alasan']);
  CC.env.db.hapus('Pelanggaran', r.id); CC.perbaruiPoin(r.NIS); CC.audit(ctx, 'HAPUS PELANGGARAN', r.id, r, { alasan: p.alasan }); return { ok: true };
});
CC.baca('disiplin.list', CC.R_DIS_LIHAT, function (ctx, p) {
  var u = ctx.u, w = CC.wib(), batas = CC.cfgNum('BATAS_POIN') || 25, poin = CC.peta('Poin_Rekap', 'NIS'), sp = CC.semua('SP');
  var siswa = CC.saringNIS(u, CC.siswaAktif()); if (p.kelas) siswa = siswa.filter(function (s) { return s.kelas === p.kelas; });
  var bulanIni = CC.semua('Pelanggaran').filter(function (x) { return String(x.tanggal).slice(0, 7) === w.bulan; });
  var lingkup = CC.lingkupNIS(u);
  if (lingkup) bulanIni = bulanIni.filter(function (x) { return lingkup.indexOf(String(x.NIS)) >= 0; });
  var spL = lingkup ? sp.filter(function (s) { return lingkup.indexOf(String(s.NIS)) >= 0; }) : sp;
  var rows = siswa.map(function (s) {
    var pr = poin[s.NIS] || {}, tot = CC.num(pr.total_poin), spS = spL.filter(function (x) { return x.NIS === s.NIS; }).sort(function (a, b) { return CC.num(b.tingkat) - CC.num(a.tingkat); });
    var aktif = spS.filter(function (x) { return x.status !== 'Dikembalikan'; })[0];
    return { NIS: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), id_kelas: s.kelas, foto: s.foto_id, poin: tot, persen: Math.min(100, Math.round(tot / batas * 100)),
      sp: aktif ? 'SP ' + aktif.tingkat : '', sp_status: aktif ? aktif.status : '', sp_id: aktif ? aktif.id : '' };
  });
  if (p.status === 'sp') rows = rows.filter(function (r) { return r.sp; }); else if (p.status === 'aman') rows = rows.filter(function (r) { return !r.sp && r.persen < 80; }); else if (p.status === 'dekat') rows = rows.filter(function (r) { return r.persen >= 60 && !r.sp; });
  rows.sort(function (a, b) { return b.poin - a.poin || (a.nama < b.nama ? -1 : 1); });
  return {
    stat: { bulanIni: bulanIni.length, mendekati: rows.filter(function (r) { return r.persen >= 60 && r.persen < 100; }).length + rows.filter(function (r) { return r.persen >= 100 && !r.sp; }).length,
      menunggu: spL.filter(function (s) { return s.status === 'Diajukan'; }).length, usulan: spL.filter(function (s) { return s.status === 'Usulan'; }).length,
      terbit: spL.filter(function (s) { return s.status === 'Terbit' && String(s.tgl_setuju).slice(0, 4) === w.tgl.slice(0, 4); }).length },
    rows: p.semua ? rows : rows.filter(function (r) { return r.poin > 0 || r.sp; }), batas: batas, totalSiswa: siswa.length
  };
});
CC.baca('disiplin.detail', CC.R_DIS_LIHAT, function (ctx, p) {
  if (!CC.bolehNIS(ctx.u, p.NIS)) throw CC.galat('FORBIDDEN', 'Data siswa di luar cakupan akun Anda.');
  var s = CC.mSiswa()[p.NIS], jp = CC.peta('Jenis_Pelanggaran');
  if (!s) throw CC.galat('NOT_FOUND', 'Siswa dengan NIS ' + (p.NIS || '-') + ' tidak ditemukan.');
  var riwayat = CC.semua('Pelanggaran').filter(function (x) { return String(x.NIS) === String(p.NIS); }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; })
    .map(function (x) { return { id: x.id, tanggal: x.tanggal, nama: (jp[x.id_jenis] || {}).nama || x.id_jenis, kategori: (jp[x.id_jenis] || {}).kategori || '', poin: CC.num(x.poin), pencatat: x.pencatat, catatan: x.catatan, bukti_id: x.bukti_id }; });
  var sp = CC.semua('SP').filter(function (x) { return String(x.NIS) === String(p.NIS); }).sort(function (a, b) { return CC.num(b.tingkat) - CC.num(a.tingkat); });
  return { siswa: { NIS: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), foto: s.foto_id, ortu: s.nama_ortu }, poin: CC.hitungPoin(p.NIS), batas: CC.cfgNum('BATAS_POIN'), riwayat: riwayat, sp: sp };
});

/* ---------- SP 1–3 (FR-DIS-03) ---------- */
CC.bolehKesiswaan = function (u) { return u.role === 'SA' || CC.isSub(u, 'KESISWAAN') || CC.isSub(u, 'BK'); };
CC.tulis('sp.ajukan', 'SA GR', function (ctx, p) {
  if (!CC.bolehKesiswaan(ctx.u)) throw CC.galat('FORBIDDEN', 'Pengajuan SP oleh Kesiswaan/BK.');
  var s = CC.mSiswa()[p.NIS]; if (!s) throw CC.galat('NOT_FOUND', 'Siswa tidak ditemukan.');
  var tot = CC.hitungPoin(s.NIS), tingkat = CC.num(p.tingkat) || Math.max(1, CC.levelSP(tot)), w = CC.wib();
  if (tingkat < 1 || tingkat > 3) throw CC.galat('VALIDATION', 'Tingkat SP 1–3.');
  var ada = CC.semua('SP').filter(function (x) { return x.NIS === s.NIS && CC.num(x.tingkat) === tingkat && ['Usulan', 'Diajukan', 'Dikembalikan'].indexOf(x.status) >= 0; })[0];
  var data = { status: 'Diajukan', pengusul: ctx.u.nama, alasan: CC.str(p.alasan) || (ada ? ada.alasan : 'Akumulasi poin ' + tot), total_poin: tot, tanggal: w.tgl };
  if (ada) CC.env.db.update('SP', ada.id, data);
  else CC.env.db.insert('SP', [Object.assign({ id: CC.id('SPX'), nomor: '', NIS: s.NIS, tingkat: tingkat, penyetuju: '', tgl_setuju: '', catatan: '', file_pdf_id: '', kode_verifikasi: '' }, data)]);
  CC.audit(ctx, 'AJUKAN SP', s.NIS + ' SP' + tingkat); return { pesan: 'SP ' + tingkat + ' untuk ' + s.nama + ' diajukan ke Kepala Sekolah.' };
});
CC.tulis('sp.putuskan', 'SA KS', function (ctx, p) {
  var sp = CC.satu('SP', p.id); if (!sp) throw CC.galat('NOT_FOUND', 'SP tidak ditemukan.');
  if (sp.status !== 'Diajukan') throw CC.galat('VALIDATION', 'SP berstatus ' + sp.status + '.');
  var w = CC.wib(), s = CC.mSiswa()[sp.NIS] || {};
  if (p.keputusan === 'Dikembalikan') { CC.wajib(p, ['catatan']); CC.env.db.update('SP', sp.id, { status: 'Dikembalikan', catatan: CC.str(p.catatan) }); CC.audit(ctx, 'KEMBALIKAN SP', sp.id); return { status: 'Dikembalikan' }; }
  if (p.keputusan !== 'Terbit') throw CC.galat('VALIDATION', 'Keputusan tidak dikenal.');
  var urut = CC.env.seq('SP_' + w.tgl.slice(0, 4)), nomor = ('00' + urut).slice(-3) + '/SP-' + sp.tingkat + '/SMA-MP/' + w.tgl.slice(0, 4);
  var patch = { status: 'Terbit', nomor: nomor, penyetuju: ctx.u.nama, tgl_setuju: w.tgl, kode_verifikasi: CC.env.hmac('SP|' + sp.id + '|' + nomor, 'QR').slice(0, 12), catatan: CC.str(p.catatan) };
  CC.env.db.update('SP', sp.id, patch);
  var rk = CC.satu('Poin_Rekap', sp.NIS); if (rk) CC.env.db.update('Poin_Rekap', sp.NIS, { level_sp_terakhir: sp.tingkat });
  CC.audit(ctx, 'TERBITKAN SP', nomor, { status: sp.status }, patch);
  CC.notif('SP_TERBIT', { nama: s.nama_ortu || ('Wali ' + s.nama), hp: s.no_wa_ortu, email: s.email_ortu }, { siswa: s.nama, kelas: CC.nKelas(s.kelas), tingkat: sp.tingkat, nomor: nomor, poin: sp.total_poin, link: CC.cfg('APP_URL') ? CC.cfg('APP_URL') + '#/verifikasi?sp=' + sp.id + '.' + patch.kode_verifikasi : '' }, sp.id);
  return Object.assign({}, sp, patch);
});
CC.baca('sp.cetak', 'SA KS WK GR TU SW OT', function (ctx, p) {
  var sp = CC.satu('SP', p.id); if (!sp || !CC.bolehNIS(ctx.u, sp.NIS)) throw CC.galat('NOT_FOUND', 'SP tidak ditemukan.');
  if (sp.status !== 'Terbit' && ['SA', 'KS'].indexOf(ctx.u.role) < 0 && !CC.bolehKesiswaan(ctx.u)) throw CC.galat('FORBIDDEN', 'SP belum terbit.');
  var s = CC.mSiswa()[sp.NIS] || {}, d = CC.semua('Pelanggaran').filter(function (x) { return x.NIS === sp.NIS; }), jp = CC.peta('Jenis_Pelanggaran');
  return { sp: sp, siswa: { NIS: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), ortu: s.nama_ortu, alamat: s.alamat }, profil: CC.A['profil.get'].fn(ctx, {}), wali: CC.nPegawai((CC.mKelas()[s.kelas] || {}).wali_kelas),
    pelanggaran: d.map(function (x) { return { tanggal: x.tanggal, nama: (jp[x.id_jenis] || {}).nama, poin: x.poin }; }), verifikasi: sp.kode_verifikasi ? sp.id + '.' + sp.kode_verifikasi : '' };
});
CC.baca('sp.verifikasi', null, function (ctx, p) {
  var m = String(p.kode || '').match(/^([\w-]+)\.([\w-]{12})$/); if (!m) return { valid: false };
  var sp = CC.satu('SP', m[1]); if (!sp || sp.status !== 'Terbit' || !CC.samaAman(sp.kode_verifikasi, m[2])) return { valid: false };
  var s = CC.mSiswa()[sp.NIS] || {};
  return { valid: true, nomor: sp.nomor, tingkat: sp.tingkat, tanggal: CC.tglLabel(sp.tgl_setuju), siswa: CC.samarNama(s.nama), sekolah: CC.cfg('NAMA_SEKOLAH'), penyetuju: sp.penyetuju };
}, { publik: true });

/* ---------- Al-Qur'anku (FR-DIS-04) ---------- */
CC.tulis('quran.catat', 'SA GR SW', function (ctx, p) {
  var u = ctx.u, nis = u.role === 'SW' ? u.ref : String(p.NIS || '');
  if (!nis || !CC.mSiswa()[nis]) throw CC.galat('VALIDATION', 'Pilih siswa.', { NIS: 'Wajib' });
  if (u.role === 'GR' && !CC.bolehNIS(u, nis)) throw CC.galat('FORBIDDEN', 'Siswa di luar kelas Anda.');
  if (['Tilawah', 'Hafalan', 'Ibadah'].indexOf(p.kegiatan) < 0) throw CC.galat('VALIDATION', 'Pilih kegiatan.', { kegiatan: 'Tilawah/Hafalan/Ibadah' });
  CC.wajib(p, ['surah_ayat', 'jumlah']);
  var guru = u.role !== 'SW', row = { id: CC.id('QRN'), tanggal: p.tanggal || CC.wib().tgl, NIS: nis, kegiatan: p.kegiatan, surah_ayat: CC.str(p.surah_ayat), jumlah: CC.num(p.jumlah),
    satuan: p.satuan || (p.kegiatan === 'Tilawah' ? 'Halaman' : p.kegiatan === 'Hafalan' ? 'Ayat' : 'Kali'), paraf_guru: guru ? u.nama : '', status: guru ? 'Diparaf' : 'Menunggu', catatan: CC.str(p.catatan) };
  CC.env.db.insert('AlquranKU', [row]); return row;
});
CC.tulis('quran.paraf', 'SA GR', function (ctx, p) {
  var n = 0; [].concat(p.ids || p.id || []).slice(0, 100).forEach(function (id) { var r = CC.satu('AlquranKU', id); if (r && r.status === 'Menunggu' && CC.bolehNIS(ctx.u, r.NIS)) { CC.env.db.update('AlquranKU', id, { status: 'Diparaf', paraf_guru: ctx.u.nama, catatan: p.catatan ? CC.str(p.catatan) : r.catatan }); n++; } });
  return { jumlah: n, pesan: n + ' setoran diparaf.' };
});
CC.baca('quran.list', 'SA KS WK GR SW OT', function (ctx, p) {
  var w = CC.wib(), rows = CC.saringNIS(ctx.u, CC.semua('AlquranKU')), ms = CC.mSiswa();
  if (p.kelas) rows = rows.filter(function (r) { return (ms[r.NIS] || {}).kelas === p.kelas; });
  if (p.kegiatan) rows = rows.filter(function (r) { return r.kegiatan === p.kegiatan; });
  var bulan = rows.filter(function (r) { return String(r.tanggal).slice(0, 7) === w.bulan; });
  var minggu = CC.tambahHari(w.tgl, -6);
  var siswaL = CC.lingkupNIS(ctx.u) || CC.siswaAktif().map(function (s) { return s.NIS; });
  var ibadahAktif = {}; rows.forEach(function (r) { if (r.kegiatan === 'Ibadah' && r.tanggal >= CC.tambahHari(w.tgl, -13)) ibadahAktif[r.NIS] = 1; });
  var hafalan = rows.filter(function (r) { return r.kegiatan === 'Hafalan' && r.status === 'Diparaf'; }).reduce(function (a, r) { return a + CC.num(r.jumlah); }, 0);
  return {
    stat: { hafalanAyat: hafalan, targetAyat: 564 * Math.max(1, siswaL.length), /* target Juz 30 = 564 ayat per siswa */
      tilawahBulan: bulan.filter(function (r) { return r.kegiatan === 'Tilawah'; }).reduce(function (a, r) { return a + CC.num(r.jumlah); }, 0),
      tilawahMinggu: rows.filter(function (r) { return r.kegiatan === 'Tilawah' && r.tanggal >= minggu; }).reduce(function (a, r) { return a + CC.num(r.jumlah); }, 0),
      menunggu: rows.filter(function (r) { return r.status === 'Menunggu'; }).length,
      konsisten: siswaL.length ? Math.round(Object.keys(ibadahAktif).length / siswaL.length * 100) : 0, hariIni: rows.some(function (r) { return r.tanggal === w.tgl; }) },
    rows: CC.urutkan(rows, '-tanggal').slice(0, p.batas || 500).map(function (r) { var s = ms[r.NIS] || {}; return Object.assign({}, r, { _nama: s.nama || r.NIS, _kelas: CC.nKelas(s.kelas) }); })
  };
});

/* ---------- BK: Catatan sosial & Konseling (FR-DIS-05) ---------- */
CC.res('catatan-bk', { tabel: 'Catatan_BK', baca: 'SA KS GR OT', tulis: 'SA GR', sub: { baca: ['BK'], tulis: ['BK'] }, prefix: 'CBK', urut: '-tanggal',
  kolom: ['id', 'NIS', 'tanggal', 'kategori', 'catatan', 'tampil_ke_ortu'], wajib: ['NIS', 'kategori', 'catatan'],
  lingkup: function (ctx, rows) { var r = CC.saringNIS(ctx.u, rows); return ctx.u.role === 'OT' ? r.filter(function (x) { return CC.ya(x.tampil_ke_ortu); }).map(function (x) { return { id: x.id, NIS: x.NIS, tanggal: x.tanggal, kategori: x.kategori, catatan: x.catatan, BK: x.BK }; }) : r; },
  isi: function (ctx, row, lama) { if (!lama) { row.BK = ctx.u.nama; row.tanggal = row.tanggal || CC.wib().tgl; } if (row.NIS && !CC.mSiswa()[row.NIS]) throw CC.galat('VALIDATION', 'Siswa tidak dikenal.', { NIS: 'Pilih siswa' }); row.tampil_ke_ortu = CC.ya(row.tampil_ke_ortu) ? 'Y' : 'N'; },
  perkaya: function (ctx, rows) { return CC.perkayaNIS(rows); } });
CC.res('konseling', { tabel: 'Konseling', baca: 'SA KS GR', tulis: 'SA GR', sub: { baca: ['BK'], tulis: ['BK'] }, prefix: 'KSL', urut: '-tanggal',
  kolom: ['id', 'NIS', 'tanggal', 'topik', 'uraian', 'tindak_lanjut', 'status'], wajib: ['NIS', 'topik'],
  isi: function (ctx, row, lama) { if (!lama) { row.BK = ctx.u.nama; row.tanggal = row.tanggal || CC.wib().tgl; row.status = row.status || 'Berjalan'; } },
  perkaya: function (ctx, rows) { return CC.perkayaNIS(rows); } });

/* ---------- Anti-Bullying (identitas anonim TIDAK disimpan) ---------- */
CC.R_BULLY = 'SA KS GR';
CC.cekAksesBully = function (ctx) { if (!(ctx.u.role === 'SA' || ctx.u.role === 'KS' || CC.isSub(ctx.u, 'BK') || CC.isSub(ctx.u, 'KESISWAAN'))) throw CC.galat('FORBIDDEN', 'Hanya BK, Kesiswaan, Kepala Sekolah, dan Super Admin.'); };
CC.tulis('bully.lapor', 'SW', function (ctx, p) {
  if (CC.KATEGORI_BULLY.indexOf(p.kategori) < 0) throw CC.galat('VALIDATION', 'Pilih kategori.', { kategori: 'Wajib' });
  CC.wajib(p, ['kronologi', 'lokasi_kejadian']);
  if (CC.str(p.kronologi).length < 20) throw CC.galat('VALIDATION', 'Ceritakan kronologi minimal 20 karakter.', { kronologi: 'Terlalu singkat' });
  var anonim = p.anonim === true || CC.ya(p.anonim), kode = 'TKT-' + CC.env.acak(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  var bukti = p._berkas ? CC.simpanBerkas(p._berkas, 'BUKTI_ANTIBULLYING', ctx) : '';
  CC.env.db.insert('Laporan', [{ kode_tiket: kode, tanggal: CC.wib().tgl, kategori: p.kategori, kronologi: CC.str(p.kronologi), lokasi_kejadian: CC.str(p.lokasi_kejadian), waktu_kejadian: CC.str(p.waktu_kejadian),
    terlapor: CC.str(p.terlapor), anonim: anonim ? 'Y' : 'N', id_pelapor_terenkripsi: anonim ? '' : CC.env.enkripsi(ctx.u.id + '|' + ctx.u.ref), bukti_id: bukti, tingkat: '', status: 'Baru', penanggung_jawab: '', diperbarui: CC.wib().iso }]);
  /* Audit TANPA identitas untuk laporan anonim (FR-BUL-02) */
  CC.audit(anonim ? { anonim: true } : ctx, 'LAPOR BULLYING', kode);
  CC.semua('Pegawai').filter(function (g) { return g.kategori === 'BK'; }).forEach(function (g) { CC.notif('BULLYING_BARU', { nama: g.nama, hp: g.no_wa, email: g.email }, { kode: kode, kategori: p.kategori }, kode); });
  return { kode_tiket: kode, pesan: 'Laporan diterima. Simpan kode tiket untuk memantau status.' };
});
CC.baca('bully.cek', 'SW', function (ctx, p) {
  var l = CC.satu('Laporan', CC.str(p.kode).toUpperCase()); if (!l) throw CC.galat('NOT_FOUND', 'Kode tiket tidak ditemukan.');
  var tl = CC.semua('Tindak_Lanjut').filter(function (t) { return t.kode_tiket === l.kode_tiket; }).length;
  return { kode_tiket: l.kode_tiket, tanggal: l.tanggal, kategori: l.kategori, status: l.status, diperbarui: l.diperbarui, tindakLanjut: tl };
});
CC.baca('bully.saya', 'SW', function (ctx) {
  var kunci = ctx.u.id + '|' + ctx.u.ref;
  return CC.semua('Laporan').filter(function (l) { return l.anonim !== 'Y' && l.id_pelapor_terenkripsi && CC.env.dekripsi(l.id_pelapor_terenkripsi) === kunci; })
    .map(function (l) { return { kode_tiket: l.kode_tiket, tanggal: l.tanggal, kategori: l.kategori, status: l.status }; });
});
CC.baca('bully.list', CC.R_BULLY, function (ctx, p) {
  CC.cekAksesBully(ctx); CC.audit(ctx, 'AKSES DATA BULLYING', 'daftar');
  var rows = CC.semua('Laporan'); if (p.status) rows = rows.filter(function (r) { return r.status === p.status; });
  return { stat: { baru: rows.filter(function (r) { return r.status === 'Baru'; }).length, proses: rows.filter(function (r) { return ['Investigasi', 'Diproses'].indexOf(r.status) >= 0; }).length,
      menunggu: rows.filter(function (r) { return r.status === 'Menunggu Persetujuan KS'; }).length, selesai: rows.filter(function (r) { return r.status === 'Selesai'; }).length,
      lewat3: rows.filter(function (r) { return r.status === 'Baru' && CC.selisihHari(r.tanggal, CC.wib().tgl) > 3; }).length },
    rows: CC.urutkan(rows, '-tanggal').map(function (r) { var o = Object.assign({}, r); o.pelapor = r.anonim === 'Y' ? 'Anonim' : 'Teridentifikasi (terenkripsi)'; delete o.id_pelapor_terenkripsi; return o; }) };
});
CC.baca('bully.detail', CC.R_BULLY, function (ctx, p) {
  CC.cekAksesBully(ctx); var l = CC.satu('Laporan', p.kode); if (!l) throw CC.galat('NOT_FOUND', 'Laporan tidak ditemukan.');
  CC.audit(ctx, 'AKSES DATA BULLYING', l.kode_tiket);
  var o = Object.assign({}, l); o.pelapor = l.anonim === 'Y' ? 'Anonim' : 'Teridentifikasi (terenkripsi)'; delete o.id_pelapor_terenkripsi;
  return { laporan: o, tindak: CC.semua('Tindak_Lanjut').filter(function (t) { return t.kode_tiket === l.kode_tiket; }), persetujuan: CC.semua('Persetujuan_KS').filter(function (t) { return t.kode_tiket === l.kode_tiket; }) };
});
CC.tulis('bully.ungkap', 'SA KS GR', function (ctx, p) {
  CC.cekAksesBully(ctx); CC.wajib(p, ['alasan']);
  var l = CC.satu('Laporan', p.kode); if (!l) throw CC.galat('NOT_FOUND', 'Laporan tidak ditemukan.');
  if (l.anonim === 'Y' || !l.id_pelapor_terenkripsi) throw CC.galat('VALIDATION', 'Laporan anonim — identitas pelapor tidak pernah disimpan.');
  var ref = String(CC.env.dekripsi(l.id_pelapor_terenkripsi) || '').split('|')[1], s = CC.mSiswa()[ref] || {};
  CC.audit(ctx, 'BUKA IDENTITAS PELAPOR', l.kode_tiket, null, { alasan: p.alasan });
  return { nama: s.nama || '-', kelas: CC.nKelas(s.kelas), NIS: ref };
});
CC.tulis('bully.tindak', CC.R_BULLY, function (ctx, p) {
  CC.cekAksesBully(ctx); CC.wajib(p, ['kode', 'tindakan']);
  var l = CC.satu('Laporan', p.kode); if (!l) throw CC.galat('NOT_FOUND', 'Laporan tidak ditemukan.');
  if (l.status === 'Selesai') throw CC.galat('VALIDATION', 'Laporan sudah selesai.');
  var tingkat = p.tingkat || l.tingkat, status = p.status || 'Investigasi';
  if (status === 'Selesai' && tingkat === 'Berat' && ctx.u.role !== 'KS' && ctx.u.role !== 'SA') status = 'Menunggu Persetujuan KS';
  CC.env.db.insert('Tindak_Lanjut', [{ id: CC.id('TLJ'), kode_tiket: l.kode_tiket, tanggal: CC.wib().iso, penanggung_jawab: ctx.u.nama, tindakan: CC.str(p.tindakan), hasil: CC.str(p.hasil) }]);
  CC.env.db.update('Laporan', l.kode_tiket, { status: status, tingkat: tingkat, penanggung_jawab: l.penanggung_jawab || ctx.u.nama, diperbarui: CC.wib().iso });
  CC.audit(ctx, 'TINDAK LANJUT BULLYING', l.kode_tiket, { status: l.status }, { status: status, tingkat: tingkat });
  return { status: status };
});
CC.tulis('bully.setujui', 'SA KS', function (ctx, p) {
  var l = CC.satu('Laporan', p.kode); if (!l) throw CC.galat('NOT_FOUND', 'Laporan tidak ditemukan.');
  if (['Disetujui', 'Ditolak'].indexOf(p.keputusan) < 0) throw CC.galat('VALIDATION', 'Keputusan Disetujui/Ditolak.');
  CC.env.db.insert('Persetujuan_KS', [{ id: CC.id('PKS'), kode_tiket: l.kode_tiket, keputusan: p.keputusan, catatan: CC.str(p.catatan), tanggal: CC.wib().iso }]);
  var st = p.keputusan === 'Disetujui' ? 'Selesai' : 'Investigasi';
  CC.env.db.update('Laporan', l.kode_tiket, { status: st, diperbarui: CC.wib().iso }); CC.audit(ctx, 'PERSETUJUAN KS BULLYING', l.kode_tiket, null, { keputusan: p.keputusan });
  return { status: st };
});


/* ---------- 60-dashboard.js ---------- */
/* =====================================================================
 * SIMONIKA — DASHBOARD PER PERAN, GRAFIK STATISTIK, PENGUMUMAN, HIKMAH,
 *            LOG AKTIVITAS, ULANG TAHUN.   PRD §5.10, §7.4
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

/* ---------- Pengumuman (FR-DSH-07) ---------- */
CC.pengumumanUntuk = function (u) {
  var t = CC.wib().tgl, grp = u.role === 'SW' ? 'SISWA' : u.role === 'OT' ? 'ORTU' : 'PEGAWAI';
  return CC.semua('Pengumuman').filter(function (p) {
    return (p.status || 'Terbit') === 'Terbit' && (!p.tanggal || String(p.tanggal).slice(0, 10) <= t) && (!p.sampai || String(p.sampai).slice(0, 10) >= t) && (!p.sasaran || p.sasaran === 'SEMUA' || p.sasaran === grp);
  }).sort(function (a, b) { return (CC.ya(b.penting) - CC.ya(a.penting)) || (a.tanggal < b.tanggal ? 1 : -1); })
    .map(function (p) { return { id: p.id, judul: p.judul, isi: p.isi, penting: CC.ya(p.penting), tanggal: p.tanggal, oleh: p.oleh, sasaran: p.sasaran }; });
};
CC.res('pengumuman', { tabel: 'Pengumuman', baca: '*', tulis: 'SA KS WK', prefix: 'PGM', urut: '-tanggal',
  kolom: ['id', 'judul', 'isi', 'sasaran', 'penting', 'status', 'tanggal', 'sampai'], wajib: ['judul', 'isi'],
  lingkup: function (ctx, rows) { if (['SA', 'KS', 'WK'].indexOf(ctx.u.role) >= 0) return rows; var ok = {}; CC.pengumumanUntuk(ctx.u).forEach(function (p) { ok[p.id] = 1; }); return rows.filter(function (r) { return ok[r.id]; }); },
  isi: function (ctx, row, lama) { if (!lama) { row.oleh = ctx.u.nama; row.tanggal = row.tanggal || CC.wib().tgl; row.status = row.status || 'Terbit'; row.sasaran = row.sasaran || 'SEMUA'; } },
  setelah: function (ctx, row, lama, aksi) {
    if (aksi === 'tambah' && row && CC.ya(row.penting) && row.status === 'Terbit' && ctx.req.payload.kirimWA) CC.blastPengumuman(ctx, row);
  } });
CC.res('hikmah', { tabel: 'Hikmah', baca: 'SA', tulis: 'SA', prefix: 'HKM', urut: 'urutan',
  kolom: ['id', 'kategori', 'sumber', 'teks_arab', 'terjemah', 'hikmah', 'sasaran', 'aktif', 'urutan'], wajib: ['terjemah'],
  isi: function (ctx, row, lama) { if (!lama) { row.aktif = row.aktif || 'YA'; row.sasaran = row.sasaran || 'SEMUA'; } } });

/* ---------- Ulang tahun (FR-DAT-04) ---------- */
CC.ultahDalam = function (nHari) {
  var w = CC.wib(), out = [], cek = function (tgl) {
    var m = String(tgl || '').match(/(\d{4})-(\d{2})-(\d{2})/); if (!m) return null;
    for (var i = 0; i <= nHari; i++) { var d = CC.tambahHari(w.tgl, i); if (d.slice(5) === m[2] + '-' + m[3]) return { hari: i, umur: +d.slice(0, 4) - (+m[1]) }; }
    return null;
  };
  CC.semua('Pegawai').forEach(function (g) { if ((g.status || 'aktif') !== 'aktif') return; var c = cek(g.tgl_lahir); if (c) out.push({ jenis: 'Pegawai', id: g.NIP, nama: g.nama, info: g.jabatan || g.kategori, tgl_lahir: g.tgl_lahir, hari: c.hari, umur: c.umur, hp: g.no_wa, foto: g.foto_id }); });
  CC.siswaAktif().forEach(function (s) { var c = cek(s.tgl_lahir); if (c) out.push({ jenis: 'Siswa', id: s.NIS, nama: s.nama, info: CC.nKelas(s.kelas), tgl_lahir: s.tgl_lahir, hari: c.hari, umur: c.umur, hp: s.no_wa_ortu, foto: s.foto_id }); });
  return out.sort(function (a, b) { return a.hari - b.hari || (a.nama < b.nama ? -1 : 1); });
};
CC.baca('ultah.list', 'SA KS TU', function (ctx, p) { return CC.ultahDalam(p.rentang === 'bulan' ? 30 : p.rentang === 'minggu' ? 7 : 0); });

/* ---------- Log aktivitas real-time (FR-DSH-06) ---------- */
CC.baca('log.terbaru', 'SA KS WK', function (ctx, p) {
  return CC.env.db.ekor('Audit_Log', 40).reverse().filter(function (r) { return !/^(LAPOR BULLYING|BUKA IDENTITAS)/.test(r.aksi); }).slice(0, p.batas || 8)
    .map(function (r) { return { waktu: r.waktu, user: r.user, peran: r.peran, aksi: r.aksi, objek: r.objek }; });
});

/* ---------- Grafik statistik (FR-DSH-02) ---------- */
CC.grafikEksekutif = function () {
  var w = CC.wib(), tren = [], pp = CC.semua('Presensi_Pegawai'), totalPeg = CC.semua('Pegawai').filter(function (g) { return (g.status || 'aktif') === 'aktif'; }).length || 1;
  for (var i = 13; i >= 0; i--) {
    var t = CC.tambahHari(w.tgl, -i), d = new Date(t + 'T00:00:00Z').getUTCDay(); if (d === 0) continue;
    var hari = pp.filter(function (r) { return r.tanggal === t; });
    tren.push({ x: t.slice(5).split('-').reverse().join('/'), hadir: Math.round(hari.filter(function (r) { return r.jam_masuk; }).length / totalPeg * 100), terlambat: hari.filter(function (r) { return r.status === 'Terlambat'; }).length, izin: hari.filter(function (r) { return ['Izin', 'Sakit', 'Dinas'].indexOf(r.status) >= 0; }).length });
  }
  var poin = CC.semua('Poin_Rekap'), bucket = [{ x: '0', n: 0 }, { x: '1–9', n: 0 }, { x: '10–24', n: 0 }, { x: '25–49', n: 0 }, { x: '50–74', n: 0 }, { x: '≥75', n: 0 }], adaPoin = {};
  poin.forEach(function (p) { var v = CC.num(p.total_poin); adaPoin[p.NIS] = 1; bucket[v <= 0 ? 0 : v < 10 ? 1 : v < 25 ? 2 : v < 50 ? 3 : v < 75 ? 4 : 5].n++; });
  bucket[0].n += CC.siswaAktif().filter(function (s) { return !adaPoin[s.NIS]; }).length;
  var jur = CC.semua('Jurnal_KBM'), skp = CC.semua('SKP');
  var hitStatus = function (rows, daftar) { return daftar.map(function (s) { return { x: s, n: rows.filter(function (r) { return r.status === s; }).length }; }); };
  var ms = CC.mSiswa(), quranBulan = {}, kelasSiswa = {};
  CC.siswaAktif().forEach(function (s) { kelasSiswa[s.kelas] = (kelasSiswa[s.kelas] || 0) + 1; });
  var aktifQ = {}; CC.semua('AlquranKU').forEach(function (a) { if (String(a.tanggal).slice(0, 7) === w.bulan) aktifQ[a.NIS] = 1; });
  Object.keys(aktifQ).forEach(function (nis) { var k = (ms[nis] || {}).kelas; if (k) quranBulan[k] = (quranBulan[k] || 0) + 1; });
  var kb = {}; CC.semua('Progres_Belajar').forEach(function (p) { var k = CC.satu('Kelas_Belajar', p.id_kelas_belajar); if (!k) return; var m = CC.nMapel(k.id_mapel); kb[m] = kb[m] || []; kb[m].push(CC.num(p.persen)); });
  return {
    trenPegawai: tren,
    hadirKelas: CC.A['hadir.kelas'].fn({ u: { role: 'SA', id: 'x' } }, { bulan: w.bulan }).map(function (k) { return { x: k.kelas, n: k.persen }; }),
    poin: bucket,
    jurnal: hitStatus(jur, ['Valid', 'Diajukan', 'Ditolak', 'Berlangsung']),
    skp: hitStatus(skp, ['Draft', 'Diajukan', 'Dinilai', 'Valid', 'Ditolak']),
    kelasBelajar: Object.keys(kb).map(function (m) { var a = kb[m]; return { x: m, n: Math.round(a.reduce(function (s, v) { return s + v; }, 0) / a.length) }; }),
    quran: Object.keys(kelasSiswa).sort().map(function (k) { return { x: CC.nKelas(k), n: Math.round((quranBulan[k] || 0) / kelasSiswa[k] * 100) }; })
  };
};

CC.baca('dash.data', '*', function (ctx, p) {
  var u = ctx.u, w = CC.wib(), out = { peran: u.role, tgl: w.tgl };
  if (CC.EKSEKUTIF.indexOf(u.role) >= 0) {
    var rk = CC.ringkasPresensiPegawai(w.tgl), jur = CC.semua('Jurnal_KBM');
    out.kpi = { presensi: rk, jurnalHariIni: jur.filter(function (j) { return j.tanggal === w.tgl; }).length, jurnalMenunggu: jur.filter(function (j) { return j.status === 'Diajukan'; }).length,
      skp: CC.semua('SKP').filter(function (s) { return s.bukti_id; }).length, skpTotal: CC.semua('SKP').length, berkas: CC.semua('BerkasKu').length,
      siswa: CC.siswaAktif().length, pegawai: rk.total, spMenunggu: CC.semua('SP').filter(function (s) { return s.status === 'Diajukan'; }).length,
      bullyBaru: CC.semua('Laporan').filter(function (l) { return l.status === 'Baru'; }).length };
    out.batas = { masuk: CC.cfg('JAM_MASUK'), pulang: CC.cfg('JAM_PULANG_MIN') };
    out.cakupan = CC.CAKUPAN;
    if (['SA', 'KS', 'WK'].indexOf(u.role) >= 0) out.log = CC.A['log.terbaru'].fn(ctx, { batas: 8 });
    out.grafik = CC.grafikEksekutif();
    return out;
  }
  if (u.role === 'GR' || u.role === 'TU') {
    var saya = CC.presensiPegawaiHari(u.ref, w.tgl), jrn = CC.semua('Jurnal_KBM').filter(function (j) { return j.NIP === u.ref; });
    out.kpi = { presensi: saya ? (saya.jam_masuk ? (saya.status === 'Terlambat' ? 'Terlambat' : 'Tepat Waktu') : saya.status) : 'Belum Absen', jamMasuk: saya ? saya.jam_masuk : '', jamPulang: saya ? saya.jam_pulang : '',
      jurnalBulan: jrn.filter(function (j) { return String(j.tanggal).slice(0, 7) === w.bulan; }).length, jurnalDitolak: jrn.filter(function (j) { return j.status === 'Ditolak'; }).length, jurnalMenunggu: jrn.filter(function (j) { return j.status === 'Diajukan'; }).length,
      skp: CC.semua('SKP').filter(function (s) { return s.NIP === u.ref; }).length, berkas: CC.semua('BerkasKu').filter(function (b) { return b.oleh === u.ref; }).length };
    out.batas = { masuk: CC.cfg('JAM_MASUK'), pulang: CC.cfg('JAM_PULANG_MIN') };
    if (u.role === 'GR') {
      out.penugasan = CC.penugasanSaya(u);
      var sesi = jrn.filter(function (j) { return j.status === 'Berlangsung'; })[0]; out.sesiAktif = sesi ? CC.infoSesiAktif(sesi) : null;
      var wali = CC.kelasWali(u);
      if (wali.length) {
        var nisW = CC.siswaAktif().filter(function (s) { return wali.indexOf(s.kelas) >= 0; }), pr = CC.peta('Poin_Rekap', 'NIS'), harian = CC.harianHariIni(w.tgl);
        out.wali = { kelas: wali.map(CC.nKelas).join(', '), siswa: nisW.length, datang: nisW.filter(function (s) { return harian[s.NIS]; }).length,
          poinTinggi: nisW.map(function (s) { return { NIS: s.NIS, nama: s.nama, poin: CC.num((pr[s.NIS] || {}).total_poin) }; }).filter(function (x) { return x.poin > 0; }).sort(function (a, b) { return b.poin - a.poin; }).slice(0, 5) };
      }
      if (CC.isSub(u, 'BK') || CC.isSub(u, 'KESISWAAN')) out.bk = { laporanBaru: CC.semua('Laporan').filter(function (l) { return l.status === 'Baru'; }).length, konselingAktif: CC.semua('Konseling').filter(function (k) { return k.status === 'Berjalan'; }).length };
    } else {
      out.tu = { presensi: CC.ringkasPresensiPegawai(w.tgl), siswa: CC.siswaAktif().length, mutasi: CC.semua('Siswa').filter(function (s) { return s.status === 'mutasi'; }).length,
        infakMenunggu: (function () { var g = {}; CC.semua('Pembayaran').forEach(function (x) { if (x.status === 'Menunggu') g[x.grup_bayar] = 1; }); return Object.keys(g).length; })(), ultah: CC.ultahDalam(0).length };
    }
    out.riwayat = CC.semua('Presensi_Pegawai').filter(function (r) { return r.NIP === u.ref; }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; }).slice(0, 5);
    return out;
  }
  /* Siswa & Orang Tua: ringkasan 4 aspek (kehadiran, kedisiplinan, catatan sosial BK, nilai) */
  var nisList = u.role === 'SW' ? [u.ref] : CC.anakOrtu(u), pilih = p.NIS && nisList.indexOf(String(p.NIS)) >= 0 ? String(p.NIS) : nisList[0];
  out.anak = nisList.map(function (n) { var s = CC.mSiswa()[n] || {}; return { NIS: n, nama: s.nama, kelas: CC.nKelas(s.kelas) }; });
  if (!pilih) return out;
  var s = CC.mSiswa()[pilih] || {}, hadir = CC.A['hadir.siswa'].fn(ctx, { NIS: pilih }), poin = CC.hitungPoin(pilih), batas = CC.cfgNum('BATAS_POIN');
  var sp = CC.semua('SP').filter(function (x) { return x.NIS === pilih && x.status === 'Terbit'; }).sort(function (a, b) { return CC.num(b.tingkat) - CC.num(a.tingkat); })[0];
  var nil = CC.A['asesmen.list'].fn({ u: { role: 'SW', ref: pilih, id: 'x' } }, {}), rata = nil.length ? Math.round(nil.reduce(function (a, x) { return a + CC.num(x.nilai); }, 0) / nil.length * 10) / 10 : 0;
  var q = CC.semua('AlquranKU').filter(function (a) { return a.NIS === pilih; }), hafal = q.filter(function (a) { return a.kegiatan === 'Hafalan'; }).reduce(function (a, x) { return a + CC.num(x.jumlah); }, 0);
  var kbs = CC.semua('Kelas_Belajar').filter(function (k) { return k.id_kelas === s.kelas && k.status === 'Terbit'; }), eps = CC.semua('Episode').filter(function (e) { return e.status === 'Terbit' && kbs.some(function (k) { return k.id === e.id_kelas_belajar; }); });
  var selesai = 0; kbs.forEach(function (k) { var pr = CC.progresSiswa(pilih, k.id); if (pr) selesai += CC.num(pr.selesai); });
  var kelas = CC.mKelas()[s.kelas] || {}, wali = CC.mPegawai()[kelas.wali_kelas] || {}, bk = CC.semua('Pegawai').filter(function (g) { return g.kategori === 'BK' && g.no_wa; })[0] || {};
  out.siswa = { NIS: s.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), foto: s.foto_id, qr: u.role === 'SW' ? CC.qrSiswa(s) : '' };
  out.aspek = {
    kehadiran: { persen: hadir.total.persen, sesi: hadir.total.sesi, A: hadir.total.A, label: hadir.total.persen >= 90 ? 'Sangat Baik' : hadir.total.persen >= 75 ? 'Baik' : hadir.total.sesi ? 'Perlu Perhatian' : 'Belum ada data' },
    disiplin: { poin: poin, batas: batas, sp: sp ? 'SP ' + sp.tingkat : '', label: sp ? 'SP ' + sp.tingkat + ' terbit' : poin === 0 ? 'Aman • Teladan' : poin < batas ? 'Aman' : 'Perlu Pembinaan' },
    quran: { hafalan: hafal, tilawah: q.filter(function (a) { return a.kegiatan === 'Tilawah'; }).reduce(function (a, x) { return a + CC.num(x.jumlah); }, 0), hariIni: q.some(function (a) { return a.tanggal === w.tgl; }) },
    belajar: { selesai: selesai, total: eps.length, persen: eps.length ? Math.round(selesai / eps.length * 100) : 0 },
    nilai: { rata: rata, jumlah: nil.length, terbaru: nil.slice(0, 5) }
  };
  if (u.role === 'OT') {
    out.catatanBK = CC.semua('Catatan_BK').filter(function (c) { return c.NIS === pilih && CC.ya(c.tampil_ke_ortu); }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; }).slice(0, 5).map(function (c) { return { tanggal: c.tanggal, kategori: c.kategori, catatan: c.catatan, BK: c.BK }; });
    out.kontak = { wali: { nama: wali.nama || '-', wa: CC.hp62(wali.no_wa || CC.cfg('WA_WALI_DEFAULT')) }, bk: { nama: bk.nama || '-', wa: CC.hp62(bk.no_wa || '') } };
    out.tagihan = CC.semua('Tagihan').filter(function (t) { return t.NIS === pilih && ['Belum Bayar', 'Terlambat', 'Menunggu Verifikasi'].indexOf(t.status) >= 0; }).length;
  }
  return out;
});


/* ---------- 70-infak.js ---------- */
/* =====================================================================
 * SIMONIKA — MODUL INFAK & PEMBAYARAN (skill gas-tagihan-pembayaran)
 * Subjek = Siswa (NIS). Orang tua membayar (unggah bukti), TU/Bendahara
 * memverifikasi 1 klik per bukti, kwitansi PDF di peramban ber-QR HMAC.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.R_INFAK_KELOLA = 'SA TU';
CC.R_INFAK_LIHAT = 'SA TU KS KY';

CC.nisSubjek = function (u) { return u.role === 'SW' ? [u.ref] : u.role === 'OT' ? CC.anakOrtu(u) : null; };
CC.statusTagihan = function (t, tgl) { if (t.status === 'Belum Bayar' && t.jatuh_tempo && String(t.jatuh_tempo).slice(0, 10) < tgl) return 'Terlambat'; return t.status; };
CC.potonganUntuk = function (nis, jenis, kode, periode) {
  var t = CC.wib().bulan;
  return CC.semua('Potongan_Tagihan').filter(function (p) {
    if (String(p.NIS) !== String(nis) || !CC.ya(p.aktif || 'YA')) return false;
    var acuan = periode || t; if (p.mulai && acuan < String(p.mulai).slice(0, 7)) return false; if (p.sampai && acuan > String(p.sampai).slice(0, 7)) return false;
    var b = String(p.berlaku || 'Semua'); return b === 'Semua' || b === jenis || b === 'KODE:' + kode;
  })[0] || null;
};
CC.hitungNominal = function (asal, pot) {
  if (!pot) return { potongan: 0, jumlah: asal, alasan: '' };
  var p = pot.tipe === 'Gratis' ? asal : pot.tipe === 'Persen' ? Math.round(asal * CC.num(pot.nilai) / 100) : CC.num(pot.nilai);
  p = Math.min(asal, Math.max(0, p)); return { potongan: p, jumlah: asal - p, alasan: pot.alasan || pot.tipe };
};

/* Pratinjau & terbitkan (banyak bulan sekali klik ≠ tagihan gabungan — 1 baris per siswa × kode) */
CC.rencanaTerbit = function (p) {
  var jenis = p.jenis === 'Sekali' ? 'Sekali' : 'Bulanan', label = CC.cfg('INFAK_LABEL') || 'Infak', jt = CC.cfgNum('INFAK_JATUH_TEMPO') || 10;
  var periode = jenis === 'Bulanan' ? [].concat(p.periode || []).filter(function (x) { return /^\d{4}-\d{2}$/.test(x); }) : [CC.wib().bulan];
  if (!periode.length) throw CC.galat('VALIDATION', 'Pilih minimal satu bulan.', { periode: 'Wajib' });
  if (periode.length > 24) throw CC.galat('VALIDATION', 'Maksimal 24 bulan sekali terbit.');
  if (jenis === 'Sekali') CC.wajib(p, ['kode', 'nama', 'jatuh_tempo']);
  var asal = CC.num(p.jumlah) || CC.cfgNum('INFAK_NOMINAL'); if (asal < 0) throw CC.galat('VALIDATION', 'Nominal tidak valid.', { jumlah: 'Angka ≥ 0' });
  var siswa = CC.siswaAktif(); if (p.kelas) siswa = siswa.filter(function (s) { return [].concat(p.kelas).indexOf(s.kelas) >= 0; });
  if (p.NIS && [].concat(p.NIS).length) { var pilih = [].concat(p.NIS).map(String); siswa = siswa.filter(function (s) { return pilih.indexOf(String(s.NIS)) >= 0; }); }
  var ada = {}; CC.semua('Tagihan').forEach(function (t) { ada[t.NIS + '|' + t.kode_tagihan] = 1; });
  var rows = [], lewati = 0;
  siswa.forEach(function (s) {
    periode.forEach(function (per) {
      var kode = jenis === 'Bulanan' ? per : CC.str(p.kode).toUpperCase().replace(/\s+/g, '-');
      if (ada[s.NIS + '|' + kode]) { lewati++; return; }
      var n = CC.hitungNominal(asal, CC.potonganUntuk(s.NIS, jenis, kode, jenis === 'Bulanan' ? per : ''));
      rows.push({ NIS: s.NIS, _nama: s.nama, jenis: jenis, periode: jenis === 'Bulanan' ? per : '', kode_tagihan: kode, nama_tagihan: jenis === 'Bulanan' ? label + ' ' + CC.bulanLabel(per) : CC.str(p.nama),
        jumlah_asal: asal, potongan: n.potongan, jumlah: n.jumlah, alasan_potongan: n.alasan, status: n.jumlah === 0 ? 'Gratis' : 'Belum Bayar',
        jatuh_tempo: jenis === 'Bulanan' ? per + '-' + ('0' + jt).slice(-2) : String(p.jatuh_tempo).slice(0, 10) });
    });
  });
  return { rows: rows, lewati: lewati, siswa: siswa.length, total: rows.reduce(function (a, r) { return a + r.jumlah; }, 0), potongan: rows.filter(function (r) { return r.potongan > 0; }).length };
};
CC.baca('infak.pratinjau', CC.R_INFAK_KELOLA, function (ctx, p) { var r = CC.rencanaTerbit(p); return { jumlah: r.rows.length, lewati: r.lewati, siswa: r.siswa, total: r.total, potongan: r.potongan, contoh: r.rows.slice(0, 8) }; });
CC.tulis('infak.terbit', CC.R_INFAK_KELOLA, function (ctx, p) {
  var r = CC.rencanaTerbit(p), w = CC.wib(); if (!r.rows.length) throw CC.galat('VALIDATION', 'Tidak ada tagihan baru (semua sudah terbit).');
  var per = {};
  CC.env.db.insert('Tagihan', r.rows.map(function (x) {
    per[x.NIS] = per[x.NIS] || []; per[x.NIS].push(x);
    return { id: CC.id('TGH'), NIS: x.NIS, jenis: x.jenis, periode: x.periode, kode_tagihan: x.kode_tagihan, nama_tagihan: x.nama_tagihan, jumlah_asal: x.jumlah_asal, potongan: x.potongan, jumlah: x.jumlah, alasan_potongan: x.alasan_potongan,
      status: x.status, tanggal_terbit: w.tgl, jatuh_tempo: x.jatuh_tempo, tanggal_lunas: '', diterbitkan_oleh: ctx.u.nama, keterangan: CC.str(p.keterangan) };
  }));
  /* Notifikasi terkonsolidasi: 1 pesan per siswa */
  var ms = CC.mSiswa();
  Object.keys(per).forEach(function (nis) {
    var s = ms[nis] || {}, d = per[nis].filter(function (x) { return x.jumlah > 0; }); if (!d.length) return;
    CC.notif('TAGIHAN_TERBIT', { nama: s.nama_ortu || ('Wali ' + s.nama), hp: s.no_wa_ortu, email: s.email_ortu }, { siswa: s.nama, periode: d.map(function (x) { return x.nama_tagihan; }).join(', '), jumlah: CC.rupiah(d.reduce(function (a, x) { return a + x.jumlah; }, 0)), jatuhTempo: CC.tglLabel(d[0].jatuh_tempo), rekening: CC.cfg('INFAK_REKENING') }, nis);
  });
  CC.audit(ctx, 'TERBIT TAGIHAN', (p.jenis || 'Bulanan') + ' ' + [].concat(p.periode || p.kode || []).join(','), null, { jumlah: r.rows.length, total: r.total });
  return { jumlah: r.rows.length, lewati: r.lewati, total: r.total, pesan: r.rows.length + ' tagihan terbit (' + CC.rupiah(r.total) + ').' + (r.lewati ? ' ' + r.lewati + ' dilewati karena sudah ada.' : '') };
});

CC.baca('infak.list', CC.R_INFAK_LIHAT, function (ctx, p) {
  var tgl = CC.wib().tgl, ms = CC.mSiswa(), rows = CC.semua('Tagihan').map(function (t) { var s = ms[t.NIS] || {}; return Object.assign({}, t, { status: CC.statusTagihan(t, tgl), _nama: s.nama || t.NIS, _kelas: CC.nKelas(s.kelas), _id_kelas: s.kelas }); });
  if (p.kode) rows = rows.filter(function (t) { return t.kode_tagihan === p.kode; });
  if (p.kelas) rows = rows.filter(function (t) { return t._id_kelas === p.kelas; });
  if (p.status) rows = rows.filter(function (t) { return t.status === p.status; });
  var st = { jumlah: rows.length, lunas: 0, belum: 0, menunggu: 0, terlambat: 0, nominal: 0, terkumpul: 0 };
  rows.forEach(function (t) { var j = CC.num(t.jumlah); st.nominal += j; if (t.status === 'Lunas') { st.lunas++; st.terkumpul += j; } else if (t.status === 'Menunggu Verifikasi') st.menunggu++; else if (t.status === 'Terlambat') { st.terlambat++; st.belum++; } else if (t.status === 'Belum Bayar') st.belum++; });
  var kode = {}; CC.semua('Tagihan').forEach(function (t) { kode[t.kode_tagihan] = t.nama_tagihan; });
  return { stat: st, rows: CC.urutkan(rows, '-jatuh_tempo'), kode: Object.keys(kode).sort().reverse().map(function (k) { return { kode: k, nama: kode[k] }; }) };
});
CC.baca('infak.saya', 'OT SW', function (ctx) {
  var nis = CC.nisSubjek(ctx.u), tgl = CC.wib().tgl, ms = CC.mSiswa();
  var tag = CC.semua('Tagihan').filter(function (t) { return nis.indexOf(String(t.NIS)) >= 0; }).map(function (t) { return Object.assign({}, t, { status: CC.statusTagihan(t, tgl), _nama: (ms[t.NIS] || {}).nama }); });
  var bayar = CC.semua('Pembayaran').filter(function (b) { return nis.indexOf(String(b.NIS)) >= 0; });
  var grup = {}; bayar.forEach(function (b) { var g = grup[b.grup_bayar] = grup[b.grup_bayar] || { grup: b.grup_bayar, NIS: b.NIS, tanggal: b.tanggal_bayar, status: b.status, metode: b.metode, total: 0, item: [], no_kwitansi: b.no_kwitansi, catatan: b.catatan }; g.total += CC.num(b.jumlah) + CC.num(b.lebih); var t = CC.satu('Tagihan', b.id_tagihan); g.item.push(t ? t.nama_tagihan : b.id_tagihan); });
  return { tagihan: CC.urutkan(tag, 'jatuh_tempo'), riwayat: Object.keys(grup).map(function (k) { return grup[k]; }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; }), rekening: CC.cfg('INFAK_REKENING'), label: CC.cfg('INFAK_LABEL') };
});

/* 1 bukti untuk banyak tagihan (GrupBayar) */
CC.tulis('infak.bayar', 'SA TU OT', function (ctx, p) {
  var u = ctx.u, ids = [].concat(p.ids || []), kelola = ['SA', 'TU'].indexOf(u.role) >= 0, tgl = CC.wib().tgl;
  if (!ids.length) throw CC.galat('VALIDATION', 'Pilih tagihan yang dibayar.');
  var nisBoleh = kelola ? null : CC.nisSubjek(u);
  var tag = ids.map(function (id) { var t = CC.satu('Tagihan', id); if (!t) throw CC.galat('NOT_FOUND', 'Tagihan tidak ditemukan.'); if (nisBoleh && nisBoleh.indexOf(String(t.NIS)) < 0) throw CC.galat('FORBIDDEN', 'Tagihan bukan milik anak Anda.'); var st = CC.statusTagihan(t, tgl); if (['Belum Bayar', 'Terlambat'].indexOf(st) < 0) throw CC.galat('VALIDATION', t.nama_tagihan + ' berstatus ' + st + '.'); return t; });
  if (tag.some(function (t) { return t.NIS !== tag[0].NIS; })) throw CC.galat('VALIDATION', 'Satu bukti hanya untuk tagihan satu siswa.');
  var total = tag.reduce(function (a, t) { return a + CC.num(t.jumlah); }, 0), dibayar = CC.num(p.jumlah) || total;
  if (dibayar < total) throw CC.galat('VALIDATION', 'Jumlah dibayar (' + CC.rupiah(dibayar) + ') kurang dari total tagihan dipilih (' + CC.rupiah(total) + ').', { jumlah: 'Minimal ' + CC.rupiah(total) });
  var metode = p.metode || (kelola ? 'Tunai' : 'Transfer');
  if (!kelola && !(p._berkas && p._berkas.data)) throw CC.galat('VALIDATION', 'Unggah foto/berkas bukti transfer.', { bukti: 'Wajib' });
  var bukti = p._berkas && p._berkas.data ? CC.simpanBerkas(p._berkas, 'BUKTI_INFAK/' + CC.wib().bulan, ctx) : '';
  tag.sort(function (a, b) { return a.jatuh_tempo < b.jatuh_tempo ? -1 : 1; });
  var grup = '', rows = tag.map(function (t, i) { var id = CC.id('PBY'); if (!i) grup = id; return { id: id, id_tagihan: t.id, NIS: t.NIS, jumlah: CC.num(t.jumlah), metode: metode, no_referensi: CC.str(p.no_referensi), bukti_id: bukti, status: 'Menunggu', tanggal_bayar: p.tanggal_bayar || tgl, pembayar: u.nama, diverifikasi_oleh: '', diverifikasi_pada: '', catatan: CC.str(p.catatan), grup_bayar: '', no_kwitansi: '', lebih: i === tag.length - 1 ? dibayar - total : 0 }; });
  rows.forEach(function (r) { r.grup_bayar = grup; });
  CC.env.db.insert('Pembayaran', rows);
  tag.forEach(function (t) { CC.env.db.update('Tagihan', t.id, { status: 'Menunggu Verifikasi' }); });
  CC.audit(ctx, 'BAYAR TAGIHAN', grup, null, { tagihan: ids.length, total: dibayar, metode: metode });
  if (kelola && p.langsungVerifikasi !== false) return CC.verifikasiGrup(ctx, grup, 'Terima', 'Dibayar ' + metode + ' di sekolah');
  return { grup: grup, pesan: 'Bukti pembayaran terkirim. Menunggu verifikasi bendahara.' };
});
CC.verifikasiGrup = function (ctx, grup, keputusan, catatan) {
  var bayar = CC.semua('Pembayaran').filter(function (b) { return b.grup_bayar === grup; }); if (!bayar.length) throw CC.galat('NOT_FOUND', 'Bukti pembayaran tidak ditemukan.');
  if (bayar.some(function (b) { return b.status !== 'Menunggu'; })) throw CC.galat('VALIDATION', 'Bukti ini sudah diproses.');
  var w = CC.wib(), s = CC.mSiswa()[bayar[0].NIS] || {}, kw = '';
  if (keputusan === 'Terima') {
    kw = 'KW-' + w.tgl.slice(0, 4) + '-' + ('00000' + CC.env.seq('KW_' + w.tgl.slice(0, 4))).slice(-6);
    bayar.forEach(function (b) { CC.env.db.update('Pembayaran', b.id, { status: 'Terverifikasi', diverifikasi_oleh: ctx.u.nama, diverifikasi_pada: w.iso, no_kwitansi: kw, catatan: CC.str(catatan) || b.catatan }); CC.env.db.update('Tagihan', b.id_tagihan, { status: 'Lunas', tanggal_lunas: w.tgl }); });
  } else if (keputusan === 'Tolak') {
    if (!CC.str(catatan)) throw CC.galat('VALIDATION', 'Alasan penolakan wajib diisi.', { catatan: 'Wajib' });
    bayar.forEach(function (b) { CC.env.db.update('Pembayaran', b.id, { status: 'Ditolak', diverifikasi_oleh: ctx.u.nama, diverifikasi_pada: w.iso, catatan: CC.str(catatan) }); var t = CC.satu('Tagihan', b.id_tagihan); CC.env.db.update('Tagihan', b.id_tagihan, { status: t && t.jatuh_tempo && String(t.jatuh_tempo).slice(0, 10) < w.tgl ? 'Terlambat' : 'Belum Bayar' }); });
  } else throw CC.galat('VALIDATION', 'Keputusan Terima/Tolak.');
  var total = bayar.reduce(function (a, b) { return a + CC.num(b.jumlah) + CC.num(b.lebih); }, 0);
  CC.notif('PEMBAYARAN_VERIFIKASI', { nama: s.nama_ortu || ('Wali ' + s.nama), hp: s.no_wa_ortu, email: s.email_ortu }, { siswa: s.nama, periode: bayar.length + ' tagihan', jumlah: CC.rupiah(total), status: keputusan === 'Terima' ? 'DITERIMA ✅ (Kwitansi ' + kw + ')' : 'DITOLAK ❌', catatan: keputusan === 'Tolak' ? 'Alasan: ' + catatan : 'Jazakumullah khairan.' }, grup);
  CC.audit(ctx, 'VERIFIKASI PEMBAYARAN', grup, null, { keputusan: keputusan, kwitansi: kw });
  return { status: keputusan === 'Terima' ? 'Lunas' : 'Ditolak', no_kwitansi: kw, pesan: keputusan === 'Terima' ? 'Pembayaran diterima. Kwitansi ' + kw + '.' : 'Pembayaran ditolak.' };
};
CC.tulis('infak.verifikasi', CC.R_INFAK_KELOLA, function (ctx, p) { return CC.verifikasiGrup(ctx, p.grup, p.keputusan, p.catatan); });
CC.baca('infak.antrean', CC.R_INFAK_LIHAT, function () {
  var g = {}, ms = CC.mSiswa();
  CC.semua('Pembayaran').forEach(function (b) {
    if (b.status !== 'Menunggu') return; var s = ms[b.NIS] || {}, t = CC.satu('Tagihan', b.id_tagihan) || {};
    var x = g[b.grup_bayar] = g[b.grup_bayar] || { grup: b.grup_bayar, NIS: b.NIS, nama: s.nama, kelas: CC.nKelas(s.kelas), tanggal: b.tanggal_bayar, metode: b.metode, no_referensi: b.no_referensi, bukti_id: b.bukti_id, pembayar: b.pembayar, item: [], tagihan: 0, dibayar: 0 };
    x.item.push(t.nama_tagihan || b.id_tagihan); x.tagihan += CC.num(t.jumlah); x.dibayar += CC.num(b.jumlah) + CC.num(b.lebih);
  });
  return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });
});
CC.tulis('infak.batal', CC.R_INFAK_KELOLA, function (ctx, p) {
  var t = CC.satu('Tagihan', p.id); if (!t) throw CC.galat('NOT_FOUND', 'Tagihan tidak ditemukan.');
  var st = CC.statusTagihan(t, CC.wib().tgl); if (['Belum Bayar', 'Terlambat', 'Gratis'].indexOf(st) < 0) throw CC.galat('VALIDATION', 'Tagihan berstatus ' + st + ' tidak dapat dibatalkan.');
  if (CC.semua('Pembayaran').some(function (b) { return b.id_tagihan === t.id && b.status !== 'Ditolak'; })) throw CC.galat('VALIDATION', 'Tagihan sudah memiliki pembayaran.');
  CC.env.db.hapus('Tagihan', t.id); CC.audit(ctx, 'BATAL TAGIHAN', t.id, t); return { id: t.id };
});
CC.tulis('infak.ubahNominal', CC.R_INFAK_KELOLA, function (ctx, p) {
  var t = CC.satu('Tagihan', p.id); if (!t) throw CC.galat('NOT_FOUND', 'Tagihan tidak ditemukan.'); CC.wajib(p, ['alasan']);
  if (['Belum Bayar', 'Terlambat'].indexOf(CC.statusTagihan(t, CC.wib().tgl)) < 0) throw CC.galat('VALIDATION', 'Hanya tagihan yang belum dibayar.');
  var j = CC.num(p.jumlah); if (j < 0) throw CC.galat('VALIDATION', 'Nominal tidak valid.');
  var patch = { jumlah: j, potongan: Math.max(0, CC.num(t.jumlah_asal) - j), alasan_potongan: CC.str(p.alasan), status: j === 0 ? 'Gratis' : t.status };
  CC.env.db.update('Tagihan', t.id, patch); CC.audit(ctx, 'UBAH NOMINAL TAGIHAN', t.id, { jumlah: t.jumlah }, patch); return patch;
});
CC.res('potongan', { tabel: 'Potongan_Tagihan', baca: CC.R_INFAK_LIHAT, tulis: CC.R_INFAK_KELOLA, prefix: 'POT', urut: '-dibuat',
  kolom: ['id', 'NIS', 'tipe', 'nilai', 'berlaku', 'mulai', 'sampai', 'alasan', 'aktif'], wajib: ['NIS', 'tipe', 'alasan'],
  isi: function (ctx, row, lama) { if (row.tipe && ['Persen', 'Nominal', 'Gratis'].indexOf(row.tipe) < 0) throw CC.galat('VALIDATION', 'Tipe Persen/Nominal/Gratis.', { tipe: 'Pilih' }); if (!lama) { row.oleh = ctx.u.nama; row.dibuat = CC.wib().iso; row.aktif = row.aktif || 'YA'; row.berlaku = row.berlaku || 'Semua'; } },
  perkaya: function (ctx, rows) { return CC.perkayaNIS(rows); } });

/* Kwitansi + verifikasi QR publik */
CC.tandaKwitansi = function (kw) { return CC.env.hmac('KW|' + kw, 'QR').slice(0, 10); };
CC.baca('infak.kwitansi', 'SA TU KS KY OT SW', function (ctx, p) {
  if (p.id_tagihan && !p.grup && !p.no_kwitansi) { var bt = CC.semua('Pembayaran').filter(function (b) { return b.id_tagihan === p.id_tagihan && b.no_kwitansi; })[0]; if (bt) p = { grup: bt.grup_bayar }; }
  var bayar = CC.semua('Pembayaran').filter(function (b) { return (p.no_kwitansi && b.no_kwitansi === p.no_kwitansi) || (p.grup && b.grup_bayar === p.grup); });
  if (!bayar.length || !bayar[0].no_kwitansi) throw CC.galat('NOT_FOUND', 'Kwitansi tidak ditemukan / belum terverifikasi.');
  var nisB = CC.nisSubjek(ctx.u); if (nisB && nisB.indexOf(String(bayar[0].NIS)) < 0) throw CC.galat('FORBIDDEN', 'Bukan kwitansi anak Anda.');
  var s = CC.mSiswa()[bayar[0].NIS] || {}, kw = bayar[0].no_kwitansi;
  return { no_kwitansi: kw, tanggal: String(bayar[0].diverifikasi_pada).slice(0, 10), siswa: { nama: s.nama, NIS: s.NIS, kelas: CC.nKelas(s.kelas) }, metode: bayar[0].metode, pembayar: bayar[0].pembayar, verifikator: bayar[0].diverifikasi_oleh,
    item: bayar.map(function (b) { var t = CC.satu('Tagihan', b.id_tagihan) || {}; return { nama: t.nama_tagihan || b.id_tagihan, jumlah: CC.num(b.jumlah) }; }), lebih: bayar.reduce(function (a, b) { return a + CC.num(b.lebih); }, 0),
    total: bayar.reduce(function (a, b) { return a + CC.num(b.jumlah) + CC.num(b.lebih); }, 0), kode: kw + '.' + CC.tandaKwitansi(kw), profil: CC.profil(), sekolah: CC.cfg('NAMA_SEKOLAH') };
});
CC.baca('kwitansi.verifikasi', null, function (ctx, p) {
  var m = String(p.kode || '').match(/^(KW-\d{4}-\d{6})\.([\w-]{10})$/); if (!m || !CC.samaAman(CC.tandaKwitansi(m[1]), m[2])) return { valid: false };
  var b = CC.semua('Pembayaran').filter(function (x) { return x.no_kwitansi === m[1]; }); if (!b.length) return { valid: false };
  var s = CC.mSiswa()[b[0].NIS] || {};
  return { valid: true, no_kwitansi: m[1], tanggal: CC.tglLabel(String(b[0].diverifikasi_pada).slice(0, 10)), siswa: CC.samarNama(s.nama), total: CC.rupiah(b.reduce(function (a, x) { return a + CC.num(x.jumlah) + CC.num(x.lebih); }, 0)), sekolah: CC.cfg('NAMA_SEKOLAH') };
}, { publik: true });

/* Pengingat H-3 & H-0 + tandai Terlambat (dipanggil pemicu harian server / tombol admin) */
CC.infakHarian = function (ctx, mode) {
  var w = CC.wib(), ms = CC.mSiswa(), log = {}, kirim = 0, telat = 0;
  CC.semua('Reminder_Log').forEach(function (r) { log[r.kunci] = 1; });
  CC.semua('Tagihan').forEach(function (t) {
    if (t.status === 'Belum Bayar' && t.jatuh_tempo && String(t.jatuh_tempo).slice(0, 10) < w.tgl) { CC.env.db.update('Tagihan', t.id, { status: 'Terlambat' }); telat++; }
    if (['Belum Bayar'].indexOf(t.status) < 0 || !t.jatuh_tempo) return;
    var sisa = CC.selisihHari(w.tgl, String(t.jatuh_tempo).slice(0, 10)), jenis = sisa === 3 ? 'H3' : sisa === 0 ? 'H0' : '';
    if (!jenis || log[jenis + '|' + t.id]) return;
    var s = ms[t.NIS] || {};
    if (mode !== 'pratinjau') {
      CC.notif(jenis === 'H3' ? 'REMINDER_H3' : 'REMINDER_H0', { nama: s.nama_ortu || ('Wali ' + s.nama), hp: s.no_wa_ortu, email: s.email_ortu }, { siswa: s.nama, periode: t.nama_tagihan, jumlah: CC.rupiah(t.jumlah), jatuhTempo: CC.tglLabel(t.jatuh_tempo), rekening: CC.cfg('INFAK_REKENING') }, t.id);
      CC.env.db.insert('Reminder_Log', [{ id: CC.id('RML'), kunci: jenis + '|' + t.id, jenis: jenis, NIS: t.NIS, id_tagihan: t.id, jumlah: t.jumlah, jatuh_tempo: t.jatuh_tempo, status: 'Antri', tanggal: w.iso }]);
    }
    kirim++;
  });
  return { pengingat: kirim, terlambat: telat };
};
CC.tulis('infak.reminder', CC.R_INFAK_KELOLA, function (ctx, p) { var r = CC.infakHarian(ctx, p.pratinjau ? 'pratinjau' : 'kirim'); r.pesan = (p.pratinjau ? 'Akan dikirim ' : 'Terkirim ke antrean: ') + r.pengingat + ' pengingat. ' + r.terlambat + ' tagihan ditandai Terlambat.'; return r; });


/* ---------- 80-notif.js ---------- */
/* =====================================================================
 * SIMONIKA — NOTIFIKASI WA (Fonnte) & EMAIL, BLAST BER-BATCH, CRM KONTAK
 * (skill gas-notifikasi-wa-crm) — transaksi hanya MENULIS ANTREAN;
 * pengiriman dilakukan pemicu/“kuras” di luar lock (server).
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.NOTIF_EVENTS = {
  SISWA_ALPA: { label: 'Siswa tidak hadir (Alpa) di sesi KBM', wa: true, email: false, subjek: 'Ketidakhadiran {siswa}',
    pesan: "Assalamu'alaikum {nama},\nAnanda *{siswa}* ({kelas}) tercatat *tidak hadir (Alpa)* pada mapel {mapel}, jam ke-{jam}, {tanggal}.\nMohon konfirmasi kepada wali kelas.\n— {institusi}" },
  SP_TERBIT: { label: 'Surat Perjanjian (SP) terbit', wa: true, email: true, subjek: 'Surat Perjanjian (SP {tingkat}) — {siswa}',
    pesan: "Assalamu'alaikum {nama},\nDengan hormat, kami sampaikan bahwa Ananda *{siswa}* ({kelas}) telah mencapai {poin} poin kedisiplinan sehingga diterbitkan *Surat Perjanjian (SP {tingkat})* No. {nomor}.\nMohon hadir ke sekolah untuk pembinaan bersama.\nVerifikasi: {link}\n— {institusi}" },
  JURNAL_DITOLAK: { label: 'Jurnal KBM perlu revisi (ke guru)', wa: true, email: false, subjek: 'Jurnal KBM perlu revisi',
    pesan: "Assalamu'alaikum {nama},\nJurnal KBM {mapel} {kelas} tanggal {tanggal} dikembalikan Wakasek Kurikulum.\nCatatan: {catatan}\nSilakan revisi di SIMONIKA. {link}" },
  BULLYING_BARU: { label: 'Laporan anti-bullying baru (ke BK)', wa: true, email: false, subjek: 'Laporan baru {kode}',
    pesan: "Assalamu'alaikum {nama},\nAda laporan anti-bullying baru *{kode}* (kategori: {kategori}). Mohon ditindaklanjuti maksimal 3 hari.\n{link}" },
  TAGIHAN_TERBIT: { label: 'Tagihan infak terbit', wa: true, email: false, subjek: 'Tagihan {periode}',
    pesan: "Assalamu'alaikum {nama},\nTagihan *{periode}* untuk Ananda {siswa} sebesar *{jumlah}* telah terbit. Jatuh tempo: {jatuhTempo}.\nTransfer ke: {rekening}\nUnggah bukti di SIMONIKA: {link}\n— {institusi}" },
  PEMBAYARAN_VERIFIKASI: { label: 'Pembayaran diverifikasi / ditolak', wa: true, email: true, subjek: 'Status Pembayaran {siswa}',
    pesan: "Assalamu'alaikum {nama},\nPembayaran {periode} Ananda {siswa} sebesar {jumlah}: *{status}*.\n{catatan}\n— {institusi}" },
  REMINDER_H3: { label: 'Pengingat infak H-3', wa: true, email: false, subjek: 'Pengingat {periode}',
    pesan: "Assalamu'alaikum {nama},\nPengingat: *{periode}* Ananda {siswa} ({jumlah}) jatuh tempo {jatuhTempo} (3 hari lagi).\nRekening: {rekening}\n— {institusi}" },
  REMINDER_H0: { label: 'Pengingat infak hari jatuh tempo', wa: true, email: false, subjek: 'Jatuh tempo hari ini',
    pesan: "Assalamu'alaikum {nama},\nHari ini jatuh tempo *{periode}* Ananda {siswa} ({jumlah}). Abaikan bila sudah membayar.\n— {institusi}" },
  ULTAH: { label: 'Ucapan ulang tahun', wa: true, email: false, subjek: 'Selamat milad',
    pesan: "{pesan}" },
  PENGUMUMAN: { label: 'Pengumuman penting', wa: true, email: false, subjek: '{judul}',
    pesan: "📢 *{judul}*\n{isi}\n— {institusi}" }
};
CC.matriksNotif = function () {
  var m = {}, simpan = CC.json(CC.cfg('NOTIF_MATRIKS'), {});
  Object.keys(CC.NOTIF_EVENTS).forEach(function (k) { var d = CC.NOTIF_EVENTS[k], s = simpan[k] || {}; m[k] = { label: d.label, wa: s.wa !== undefined ? !!s.wa : d.wa, email: s.email !== undefined ? !!s.email : d.email, pesan: s.pesan || d.pesan, subjek: s.subjek || d.subjek }; });
  return m;
};
CC.barisAntrean = function (kanal, tujuan, nama, subjek, pesan, event, ref, blast) {
  return { id: CC.id('ANT'), kanal: kanal, tujuan: tujuan, nama_penerima: nama || '', subjek: subjek || '', pesan: pesan, event: event, ref_id: ref || '', blast_id: blast || '', status: 'Antri', percobaan: 0, respon: '', dibuat: CC.wib().iso, dikirim: '' };
};
/* Hook non-blocking: hanya menulis antrean (1 baris per kanal) */
CC.notif = function (event, penerima, vars, refId) {
  try {
    var waOn = CC.ya(CC.cfg('NOTIF_WA_AKTIF')), emOn = CC.ya(CC.cfg('NOTIF_EMAIL_AKTIF')); if (!waOn && !emOn) return 0;
    var m = CC.matriksNotif()[event]; if (!m || (!m.wa && !m.email)) return 0;
    var v = Object.assign({ institusi: CC.cfg('NAMA_SEKOLAH'), link: CC.cfg('APP_URL') }, vars || {}, { nama: (penerima && penerima.nama) || 'Bapak/Ibu' }), rows = [];
    if (waOn && m.wa && CC.hpValid(penerima.hp)) rows.push(CC.barisAntrean('WA', CC.hp62(penerima.hp), penerima.nama, '', CC.isiTemplate(m.pesan, v), event, refId));
    if (emOn && m.email && CC.emailValid(penerima.email)) rows.push(CC.barisAntrean('EMAIL', String(penerima.email).trim(), penerima.nama, CC.isiTemplate(m.subjek, v), CC.isiTemplate(m.pesan, v), event, refId));
    if (!rows.length) return 0;
    CC.env.db.insert('Notifikasi_Queue', rows); if (CC.env.nq) CC.env.nq(rows.length);
    return rows.length;
  } catch (e) { try { console.error('notif ' + event + ': ' + e.message); } catch (x) { } return 0; }
};

CC.baca('notif.matriks', 'SA', function () { var m = CC.matriksNotif(); return Object.keys(m).map(function (k) { return Object.assign({ event: k }, m[k]); }); });
CC.tulis('notif.simpanMatriks', 'SA', function (ctx, p) {
  var out = {}; (p.daftar || []).forEach(function (x) { if (!CC.NOTIF_EVENTS[x.event]) return; out[x.event] = { wa: !!x.wa, email: !!x.email }; if (x.pesan && x.pesan !== CC.NOTIF_EVENTS[x.event].pesan) out[x.event].pesan = String(x.pesan).slice(0, 1500); });
  CC.setCfg('NOTIF_MATRIKS', JSON.stringify(out)); CC.audit(ctx, 'UBAH MATRIKS NOTIFIKASI', ''); return { ok: true };
});
CC.baca('notif.antrean', 'SA KS TU', function (ctx, p) {
  var rows = CC.semua('Notifikasi_Queue'), st = { antri: 0, terkirim: 0, gagal: 0, batal: 0 };
  rows.forEach(function (r) { var k = String(r.status || '').toLowerCase(); if (st[k] !== undefined) st[k]++; });
  if (p.status) rows = rows.filter(function (r) { return r.status === p.status; });
  return { stat: st, rows: CC.urutkan(rows, '-dibuat').slice(0, 300).map(function (r) { return Object.assign({}, r, { tujuan: r.kanal === 'WA' ? String(r.tujuan).replace(/(\d{4})\d+(\d{3})/, '$1•••$2') : r.tujuan }); }), waAktif: CC.ya(CC.cfg('NOTIF_WA_AKTIF')), tokenAda: !!(CC.env.rahasiaStatus && CC.env.rahasiaStatus().FONNTE_TOKEN.ada) };
});
CC.tulis('notif.ulang', 'SA', function (ctx) { var n = 0; CC.semua('Notifikasi_Queue').forEach(function (r) { if (r.status === 'Gagal') { CC.env.db.update('Notifikasi_Queue', r.id, { status: 'Antri', percobaan: 0 }); n++; } }); if (n && CC.env.nq) CC.env.nq(n); return { jumlah: n }; });
CC.tulis('notif.uji', 'SA', function (ctx, p) {
  if (!CC.hpValid(p.hp)) throw CC.galat('VALIDATION', 'Nomor WA tidak valid.', { hp: 'Format 08xxxxxxxxxx' });
  CC.env.db.insert('Notifikasi_Queue', [CC.barisAntrean('WA', CC.hp62(p.hp), 'Uji', '', 'Uji coba notifikasi SIMONIKA ✅ — ' + CC.wib().iso, 'UJI', '')]); if (CC.env.nq) CC.env.nq(1);
  return { pesan: 'Pesan uji masuk antrean dan akan dikirim dalam beberapa detik.' };
});
/* Klien memanggil ini (diam) setelah respons membawa nq>0; server mengirim di luar lock */
CC.aksi('notif.kuras', { roles: '*', tulis: false, fn: function () { return CC.env.prosesAntrean ? CC.env.prosesAntrean(15) : { dikirim: 0 }; } });

/* ---------- CRM Kontak ---------- */
CC.SUMBER_KONTAK = {
  ortu: { segmen: 'Orang Tua', baris: function () { return CC.siswaAktif().filter(function (s) { return s.no_wa_ortu || s.email_ortu; }).map(function (s) { return { ref_id: s.NIS, nama: s.nama_ortu || ('Wali ' + s.nama), no_wa: CC.hp08(s.no_wa_ortu), email: s.email_ortu || '', tagOtomatis: 'kelas:' + CC.nKelas(s.kelas) }; }); } },
  pegawai: { segmen: 'Pegawai', baris: function () { return CC.semua('Pegawai').filter(function (g) { return (g.status || 'aktif') === 'aktif' && (g.no_wa || g.email); }).map(function (g) { return { ref_id: g.NIP, nama: g.nama, no_wa: CC.hp08(g.no_wa), email: g.email || '', tagOtomatis: 'kategori:' + g.kategori }; }); } }
};
CC.tulis('crm.sinkron', 'SA TU', function (ctx) {
  var ada = {}, hasil = { tambah: 0, ubah: 0 }, w = CC.wib();
  CC.semua('CRM_Kontak').forEach(function (k) { ada[k.sumber + '|' + k.ref_id] = k; });
  Object.keys(CC.SUMBER_KONTAK).forEach(function (src) {
    var d = CC.SUMBER_KONTAK[src];
    d.baris().forEach(function (b) {
      var lama = ada[src + '|' + b.ref_id], tagLain = lama ? CC.daftar(lama.tag).filter(function (t) { return !/^(kelas|kategori):/.test(t); }) : [];
      var data = { nama: b.nama, no_wa: b.no_wa, email: b.email, segmen: d.segmen, tag: [b.tagOtomatis].concat(tagLain).join(','), diperbarui: w.iso };
      if (lama) { if (lama.no_wa !== data.no_wa) data.status_wa = ''; if (['nama', 'no_wa', 'email', 'tag'].some(function (k) { return String(lama[k]) !== String(data[k]); })) { CC.env.db.update('CRM_Kontak', lama.id, data); hasil.ubah++; } }
      else { CC.env.db.insert('CRM_Kontak', [Object.assign({ id: CC.id('KTK'), sumber: src, ref_id: b.ref_id, status_wa: '', cek_wa_at: '', opt_out: '', catatan: '', jumlah_pesan: 0, terakhir_dihubungi: '', dibuat: w.iso }, data)]); hasil.tambah++; }
    });
  });
  return hasil;
});
CC.res('crm', { tabel: 'CRM_Kontak', baca: 'SA KS TU', tulis: 'SA TU', prefix: 'KTK', urut: 'nama',
  kolom: ['id', 'nama', 'no_wa', 'email', 'segmen', 'tag', 'opt_out', 'catatan'], wajib: ['nama'],
  isi: function (ctx, row, lama) { if (row.no_wa) { row.no_wa = CC.hp08(row.no_wa); if (!CC.hpValid(row.no_wa)) throw CC.galat('VALIDATION', 'Nomor WA tidak valid.', { no_wa: '08xxxxxxxxxx' }); } row.opt_out = CC.ya(row.opt_out) ? 'YA' : ''; row.diperbarui = CC.wib().iso; if (!lama) { row.sumber = 'manual'; row.dibuat = row.diperbarui; row.segmen = row.segmen || 'Lainnya'; } } });
CC.baca('crm.interaksi', 'SA KS TU', function (ctx, p) { return CC.urutkan(CC.semua('CRM_Interaksi').filter(function (i) { return i.id_kontak === p.id; }), '-tanggal'); });
CC.tulis('crm.catatInteraksi', 'SA KS TU', function (ctx, p) {
  CC.wajib(p, ['id_kontak', 'ringkasan']); var k = CC.satu('CRM_Kontak', p.id_kontak); if (!k) throw CC.galat('NOT_FOUND', 'Kontak tidak ditemukan.');
  var w = CC.wib(); CC.env.db.insert('CRM_Interaksi', [{ id: CC.id('INT'), id_kontak: k.id, kanal: p.kanal || 'Telepon', arah: p.arah || 'Keluar', ringkasan: CC.str(p.ringkasan), ref_id: '', oleh: ctx.u.nama, tanggal: w.iso }]);
  CC.env.db.update('CRM_Kontak', k.id, { terakhir_dihubungi: w.iso }); return { ok: true };
});
/* Cek nomor terdaftar WA (Fonnte /validate) — UrlFetch di luar lock, tulis di dalam lock */
CC.aksi('crm.cekWA', { roles: 'SA TU', tulis: false, fn: function (ctx, p) {
  var calon = CC.semua('CRM_Kontak').filter(function (k) { return k.no_wa && (!k.status_wa || p.semua); }).slice(0, 50);
  if (!calon.length) return { dicek: 0 };
  var hasil = CC.env.cekWA(calon.map(function (k) { return CC.hp62(k.no_wa); })), w = CC.wib(), n = { terdaftar: 0, tidak: 0 };
  CC.env.lock(function () { calon.forEach(function (k) { var st = hasil[CC.hp62(k.no_wa)]; if (st === undefined) return; CC.env.db.update('CRM_Kontak', k.id, { status_wa: st ? 'Terdaftar' : 'Tidak Terdaftar', cek_wa_at: w.iso }); if (st) n.terdaftar++; else n.tidak++; }); });
  return { dicek: calon.length, terdaftar: n.terdaftar, tidak: n.tidak };
} });

/* ---------- Blast WA ber-batch ---------- */
CC.penerimaBlast = function (s) {
  var rows = CC.semua('CRM_Kontak').filter(function (k) { return k.no_wa && !CC.ya(k.opt_out) && k.status_wa !== 'Tidak Terdaftar'; });
  if (s.segmen && s.segmen !== 'Semua') rows = rows.filter(function (k) { return k.segmen === s.segmen; });
  if (s.tag) rows = rows.filter(function (k) { return CC.daftar(k.tag).indexOf(s.tag) >= 0; });
  var lihat = {}; return rows.filter(function (k) { if (lihat[k.no_wa]) return false; lihat[k.no_wa] = 1; return true; });
};
CC.baca('blast.pratinjau', 'SA KS TU', function (ctx, p) { var r = CC.penerimaBlast(p.sasaran || {}); return { jumlah: r.length, contoh: r.slice(0, 5).map(function (k) { return { nama: k.nama, segmen: k.segmen, tag: k.tag }; }) }; });
CC.tulis('blast.buat', 'SA KS TU', function (ctx, p) {
  CC.wajib(p, ['judul', 'pesan']); if (!CC.ya(CC.cfg('NOTIF_WA_AKTIF'))) throw CC.galat('VALIDATION', 'Saklar WhatsApp belum aktif (Konfigurasi Sistem).');
  var pen = CC.penerimaBlast(p.sasaran || {}); if (!pen.length) throw CC.galat('VALIDATION', 'Tidak ada penerima pada sasaran ini.');
  var id = CC.id('BLW'), w = CC.wib(), batch = [10, 20, 50].indexOf(CC.num(p.ukuran_batch)) >= 0 ? CC.num(p.ukuran_batch) : CC.cfgNum('BLAST_BATCH') || 20, jeda = Math.min(15, Math.max(3, CC.num(p.jeda_detik) || CC.cfgNum('BLAST_JEDA') || 5));
  CC.env.db.insert('BlastWA', [{ id: id, judul: CC.str(p.judul), pesan: CC.str(p.pesan), sasaran: JSON.stringify(p.sasaran || {}), total: pen.length, terkirim: 0, gagal: 0, ukuran_batch: batch, jeda_detik: jeda, status: 'Berjalan', oleh: ctx.u.nama, tanggal: w.iso, selesai: '' }]);
  var v0 = { institusi: CC.cfg('NAMA_SEKOLAH'), link: CC.cfg('APP_URL') };
  CC.env.db.insert('Notifikasi_Queue', pen.map(function (k) { return CC.barisAntrean('WA', CC.hp62(k.no_wa), k.nama, CC.str(p.judul), CC.isiTemplate(p.pesan, Object.assign({}, v0, { nama: k.nama })), 'BLAST', k.id, id); }));
  CC.audit(ctx, 'BLAST WA', p.judul, null, { penerima: pen.length }); if (CC.env.nq) CC.env.nq(pen.length);
  return { id: id, jumlah: pen.length, pesan: 'Blast ke ' + pen.length + ' kontak dijadwalkan (batch ' + batch + ', jeda ' + jeda + ' dtk).' };
});
CC.baca('blast.list', 'SA KS TU', function () {
  var q = CC.semua('Notifikasi_Queue');
  return CC.urutkan(CC.semua('BlastWA'), '-tanggal').map(function (b) { var r = q.filter(function (x) { return x.blast_id === b.id; }); return Object.assign({}, b, { terkirim: r.filter(function (x) { return x.status === 'Terkirim'; }).length, gagal: r.filter(function (x) { return x.status === 'Gagal'; }).length, antri: r.filter(function (x) { return x.status === 'Antri'; }).length }); });
});
CC.tulis('blast.hentikan', 'SA KS TU', function (ctx, p) {
  var b = CC.satu('BlastWA', p.id); if (!b) throw CC.galat('NOT_FOUND', 'Blast tidak ditemukan.'); var n = 0;
  CC.semua('Notifikasi_Queue').forEach(function (x) { if (x.blast_id === b.id && x.status === 'Antri') { CC.env.db.update('Notifikasi_Queue', x.id, { status: 'Batal' }); n++; } });
  CC.env.db.update('BlastWA', b.id, { status: 'Dihentikan', selesai: CC.wib().iso }); return { dibatalkan: n };
});
CC.blastPengumuman = function (ctx, row) {
  var v = { judul: row.judul, isi: String(row.isi).slice(0, 900) };
  CC.penerimaBlast({ segmen: row.sasaran === 'PEGAWAI' ? 'Pegawai' : row.sasaran === 'ORTU' ? 'Orang Tua' : 'Semua' }).forEach(function (k) { CC.notif('PENGUMUMAN', { nama: k.nama, hp: k.no_wa }, v, row.id); });
};

/* ---------- Kirim ucapan ulang tahun ---------- */
CC.tulis('ultah.kirim', 'SA KS TU', function (ctx, p) {
  CC.wajib(p, ['pesan']); var n = 0, ms = CC.mSiswa(), mp = CC.mPegawai();
  (p.daftar || []).slice(0, 300).forEach(function (x) {
    var nama, hp, sapaan;
    if (x.jenis === 'Pegawai') { var g = mp[x.id]; if (!g) return; nama = g.nama; hp = g.no_wa; sapaan = g.nama; }
    else { var s = ms[x.id]; if (!s) return; nama = s.nama_ortu || ('Wali ' + s.nama); hp = s.no_wa_ortu; sapaan = 'Ananda ' + s.nama; }
    n += CC.notif('ULTAH', { nama: nama, hp: hp }, { pesan: CC.isiTemplate(p.pesan, { nama: sapaan, institusi: CC.cfg('NAMA_SEKOLAH') }) }, x.id);
  });
  CC.audit(ctx, 'KIRIM UCAPAN ULTAH', n + ' pesan');
  return { jumlah: n, pesan: n ? n + ' ucapan masuk antrean WA.' : 'Tidak ada pesan terkirim (cek saklar WA & nomor).' };
});


/* ---------- 90-admin.js ---------- */
/* =====================================================================
 * SIMONIKA — KONFIGURASI SISTEM, RAHASIA (Script Properties), SINKRON,
 *            INFO SISTEM, RESET DATA TAHUNAN.   PRD §5.9 FR-DAT-06, §5.10
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.setCfg = function (k, v) {
  if (CC.satu('Config', k)) CC.env.db.update('Config', k, { nilai: String(v) });
  else CC.env.db.insert('Config', [{ kunci: k, nilai: String(v), keterangan: (CC.CONFIG_BAWAAN[k] || ['', ''])[1] }]);
  CC._memo = {};
};
CC.baca('cfg.get', 'SA', function () {
  return { config: Object.keys(CC.CONFIG_BAWAAN).map(function (k) { return { kunci: k, nilai: CC.cfg(k), keterangan: CC.CONFIG_BAWAAN[k][1] }; }),
    rahasia: CC.env.rahasiaStatus ? CC.env.rahasiaStatus() : {}, info: CC.env.info || {} };
});
CC.tulis('cfg.simpan', 'SA', function (ctx, p) {
  var d = p.nilai || {}, salah = {};
  Object.keys(d).forEach(function (k) {
    if (!CC.CONFIG_BAWAAN[k]) return; var v = CC.str(d[k]);
    if (/^JAM_/.test(k) && !/^\d{2}:\d{2}$/.test(v)) salah[k] = 'Format HH:MM';
    if (/(RADIUS|TOLERANSI|POIN|DETIK|NOMINAL|BATCH|JEDA|JATUH_TEMPO)/.test(k) && v !== '' && isNaN(+v)) salah[k] = 'Harus angka';
    if (k === 'NOTIF_MATRIKS' && v && !CC.json(v, null)) salah[k] = 'JSON tidak valid';
  });
  if (Object.keys(salah).length) throw CC.galat('VALIDATION', 'Periksa isian konfigurasi.', salah);
  var lama = {}; Object.keys(d).forEach(function (k) { if (CC.CONFIG_BAWAAN[k]) { lama[k] = CC.cfg(k); CC.setCfg(k, CC.str(d[k])); } });
  CC.audit(ctx, 'UBAH KONFIGURASI', Object.keys(d).join(','), lama, d); return { ok: true };
});
/* Allowlist rahasia yang boleh diisi dari dasbor (skill rahasia R5). Kosong = tidak berubah; __HAPUS__ = hapus */
CC.RAHASIA_DASHBOARD = ['FONNTE_TOKEN'];
CC.tulis('rahasia.simpan', 'SA', function (ctx, p) {
  if (CC.RAHASIA_DASHBOARD.indexOf(p.kunci) < 0) throw CC.galat('FORBIDDEN', 'Kunci rahasia tidak diizinkan.');
  if (!CC.str(p.nilai)) return { berubah: false };
  CC.env.simpanRahasia(p.kunci, p.nilai === '__HAPUS__' ? '' : CC.str(p.nilai));
  CC.audit(ctx, 'UBAH RAHASIA', p.kunci, null, { token: '[DISAMARKAN]' });
  return { berubah: true, status: CC.env.rahasiaStatus()[p.kunci] };
}, { tanpaImpersonate: true });

/* Tombol "Sinkron Spreadsheet": buang cache server agar perubahan langsung di Sheets terbaca (FR-DSH-05) */
CC.aksi('sistem.sinkron', { roles: 'SA KS WK TU', tulis: false, fn: function (ctx) { if (CC.env.bersihkanCache) CC.env.bersihkanCache(); CC._memo = {}; return { ok: true, waktu: CC.wib().jamd }; } });
CC.baca('sistem.info', 'SA', function () { return CC.env.infoSistem ? CC.env.infoSistem() : {}; });

/* ---------- Reset Data Tahunan (backup → arsip → naik kelas → bersihkan) ---------- */
CC.TABEL_TRANSAKSI = ['Presensi_Pegawai', 'Jurnal_KBM', 'Sesi_Absensi', 'Presensi_Mapel', 'SKP', 'Asesmen_Nilai', 'Kendali_Mutu', 'Progres_Belajar',
  'Presensi_Siswa_Harian', 'Pelanggaran', 'Poin_Rekap', 'SP', 'AlquranKU', 'Rekap_Hadir', 'Audit_Log', 'Sesi_Login'];
CC.romawi = { 'X': 10, 'XI': 11, 'XII': 12, '10': 10, '11': 11, '12': 12 };
CC.petaNaikKelas = function () {
  var kelas = CC.semua('Kelas'), peta = {};
  kelas.forEach(function (k) {
    var t = CC.romawi[String(k.tingkat).toUpperCase()] || CC.num(k.tingkat);
    if (t >= 12) { peta[k.id] = 'LULUS'; return; }
    var akhiran = String(k.nama).replace(/^\s*(XII|XI|X|10|11|12)\s*[-\s]?/i, '').trim();
    var tujuan = kelas.filter(function (x) { return (CC.romawi[String(x.tingkat).toUpperCase()] || CC.num(x.tingkat)) === t + 1 && String(x.nama).replace(/^\s*(XII|XI|X|10|11|12)\s*[-\s]?/i, '').trim() === akhiran; })[0];
    peta[k.id] = tujuan ? tujuan.id : '';
  });
  return peta;
};
CC.baca('reset.pratinjau', 'SA', function () {
  var peta = CC.petaNaikKelas(), siswa = CC.siswaAktif(), naik = 0, lulus = 0, tanpa = [];
  siswa.forEach(function (s) { var t = peta[s.kelas]; if (t === 'LULUS') lulus++; else if (t) naik++; else if (tanpa.indexOf(s.kelas) < 0) tanpa.push(s.kelas); });
  var ta = CC.cfg('TA_AKTIF'), m = String(ta).match(/(\d{4})\D+(\d{4})/);
  return { ta: ta, taBaru: m ? (+m[1] + 1) + '/' + (+m[2] + 1) : '', naik: naik, lulus: lulus, kelasTanpaTujuan: tanpa.map(CC.nKelas),
    peta: Object.keys(peta).map(function (k) { return { dari: CC.nKelas(k), id: k, ke: peta[k] === 'LULUS' ? 'LULUS' : CC.nKelas(peta[k]) || '— (atur manual)' }; }),
    arsip: CC.TABEL_TRANSAKSI.map(function (t) { var n = CC.SKEMA[t].log ? CC.env.db.jumlah(t) : CC.semua(t).length; return { tabel: t, baris: n }; }), konfirmasi: 'RESET ' + ta };
});
CC.tulis('reset.jalankan', 'SA', function (ctx, p) {
  var ta = CC.cfg('TA_AKTIF');
  if (p.konfirmasi !== 'RESET ' + ta) throw CC.galat('VALIDATION', 'Ketik persis: RESET ' + ta, { konfirmasi: 'Tidak cocok' });
  if (!/^\d{4}\/\d{4}$/.test(p.taBaru || '')) throw CC.galat('VALIDATION', 'Tahun ajaran baru format 2027/2028.', { taBaru: 'Format YYYY/YYYY' });
  if (CC.semua('Jurnal_KBM').some(function (j) { return j.status === 'Berlangsung'; })) throw CC.galat('VALIDATION', 'Masih ada sesi KBM berjalan. Tutup dulu.');
  var backup = CC.env.backup('Sebelum Reset ' + ta);                       // 1) backup wajib lebih dulu
  var label = ta.replace('/', '-');
  var arsip = CC.env.arsipkan(CC.TABEL_TRANSAKSI, label);                    // 2) arsip + kosongkan transaksi
  var peta = Object.assign(CC.petaNaikKelas(), p.peta || {}), naik = 0, lulus = 0;   // 3) naik kelas / lulus
  CC.siswaAktif().forEach(function (s) { var t = peta[s.kelas]; if (t === 'LULUS') { CC.env.db.update('Siswa', s.id, { status: 'lulus', keterangan: 'Lulus TA ' + ta }); lulus++; } else if (t) { CC.env.db.update('Siswa', s.id, { kelas: t }); naik++; } });
  CC.semua('Kelas').forEach(function (k) { CC.env.db.update('Kelas', k.id, { tahun_ajaran: p.taBaru }); });
  CC.setCfg('TA_AKTIF', p.taBaru); CC.setCfg('SEMESTER', 'Ganjil');
  CC.audit(ctx, 'RESET DATA TAHUNAN', ta + ' → ' + p.taBaru, null, { backup: backup, arsip: arsip, naik: naik, lulus: lulus });
  return { backup: backup, arsip: arsip, naik: naik, lulus: lulus, pesan: 'Reset selesai. TA aktif kini ' + p.taBaru + '. ' + naik + ' siswa naik kelas, ' + lulus + ' lulus.' };
}, { tanpaImpersonate: true });

/* ---------- Lihat/unduh berkas privat lewat API (bukti transfer, bukti bullying, BerkasKu) ----------
 * Berkas di folder BUKTI_* & BERKASKU TIDAK dibagikan publik. Peramban memintanya lewat aksi ini,
 * server memeriksa hak akses dari jalur folder (disimpan di deskripsi berkas saat unggah).            */
CC.bolehBerkas = function (ctx, info, id) {
  var u = ctx.u, f = String(info.folder || ''), cocok = function (t, k) { return CC.semua(t).filter(function (r) { return String(r[k]) === id; }); };
  if (u.role === 'SA') return true;
  if (/^(FOTO|KELAS_BELAJAR)/.test(f)) return true;
  if (/^BUKTI_ANTIBULLYING/.test(f)) return CC.isBKorKesiswaan(u);
  if (/^BUKTI_INFAK/.test(f)) return CC.punya(u, 'TU KS KY') || ((u.role === 'SW' || u.role === 'OT') && cocok('Pembayaran', 'bukti_id').some(function (r) { return CC.bolehNIS(u, r.NIS); }));
  if (/^BUKTI_KESISWAAN/.test(f)) return CC.punya(u, 'KS WK KY GR TU SW OT') && cocok('Pelanggaran', 'bukti_id').some(function (r) { return CC.bolehNIS(u, r.NIS); });
  if (/^BUKTI_KINERJA\//.test(f)) return f.split('/')[1] === u.ref || CC.punya(u, 'KS WK KY PP TU');
  if (/^BERKASKU/.test(f)) { var r = CC.RES.berkasku, rows = cocok('BerkasKu', 'id_file'); return CC.punya(u, r.baca) && (r.lingkup ? r.lingkup(ctx, rows) : rows).length > 0; }
  return false;
};
CC.baca('berkas.lihat', '*', function (ctx, p) {
  var id = String(p.id || '').replace(/[^-\w]/g, ''); if (!id) throw CC.galat('VALIDATION', 'ID berkas kosong.');
  var info = CC.env.drive.info(id); if (!info) throw CC.galat('NOT_FOUND', 'Berkas tidak ditemukan.');
  if (!CC.bolehBerkas(ctx, info, id)) throw CC.galat('FORBIDDEN', 'Anda tidak berhak membuka berkas ini.');
  if (/^BUKTI_ANTIBULLYING/.test(info.folder)) CC.audit(ctx, 'LIHAT BUKTI BULLYING', id);
  if (info.ukuran > CC.MAKS_UNGGAH * 1.5) return { nama: info.nama, mime: info.mime, terlaluBesar: true };
  return { nama: info.nama, mime: info.mime, data: CC.env.drive.ambil(id) };
});

/* ---------- Tugas harian (pemicu server ±01:00 WIB) ---------- */
CC.SISTEM = { id: 'sistem', role: 'SA', roles: ['SA'], sub: [], ref: '', nama: 'Sistem (otomatis)', imp: null };
CC.tutupSesiBasi = function (ctx) {          // sesi KBM yang lupa ditutup guru → ditutup otomatis (jurnal tetap diajukan)
  var w = CC.wib(), n = 0;
  CC.semua('Sesi_Absensi').forEach(function (s) {
    if (s.status !== 'Aktif' || String(s.mulai).slice(0, 10) >= w.tgl) return;
    CC.A['kbm.tutup'].fn(ctx, { id_sesi: s.id }); n++;
  });
  return n;
};
CC.tugasHarian = function () {
  var ctx = { u: CC.SISTEM, ua: 'pemicu-harian', sesi: {} }, hasil = {};
  try { hasil.sesiDitutup = CC.tutupSesiBasi(ctx); } catch (e) { hasil.sesiGalat = e.message; }
  try { hasil.infak = CC.infakHarian(ctx, 'kirim'); } catch (e) { hasil.infakGalat = e.message; }
  var batas = CC.tambahHari(CC.wib().tgl, -30), n = 0;      // antrean terkirim > 30 hari dibuang (tabel tetap ramping)
  CC.semua('Notifikasi_Queue').forEach(function (r) { if ((r.status === 'Terkirim' || r.status === 'Batal') && String(r.dibuat).slice(0, 10) < batas) { CC.env.db.hapus('Notifikasi_Queue', r.id); n++; } });
  hasil.antreanDibuang = n;
  if (hasil.sesiDitutup || (hasil.infak && (hasil.infak.pengingat || hasil.infak.terlambat)) || n) CC.audit(ctx, 'TUGAS HARIAN', '', null, hasil);
  return hasil;
};


/* ---------- 95-contoh.js ---------- */
/* =====================================================================
 * SIMONIKA — DATA AWAL (wajib, dipakai setup) & DATA CONTOH (opsional)
 * DATA_AWAL  : Hikmah, jenis pelanggaran, profil lembaga, lokasi bawaan.
 * contohData : sekolah fiktif lengkap untuk MODE DEMO peramban & uji coba
 *              server (isiDataContoh). Deterministik (PRNG berbenih) dan
 *              relatif terhadap tanggal hari ini. Semua nama FIKTIF.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.DATA_AWAL = {
  Hikmah: [
    { kategori: 'Hadits', sumber: 'HR. Bukhari & Muslim', teks_arab: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ', terjemah: 'Sesungguhnya setiap amal tergantung pada niatnya.', hikmah: 'Luruskan niat setiap memulai pekerjaan dan pembelajaran.', sasaran: 'SEMUA' },
    { kategori: 'Hadits', sumber: 'HR. Ibnu Majah', teks_arab: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ', terjemah: 'Menuntut ilmu itu wajib atas setiap muslim.', hikmah: 'Hadir tepat waktu adalah bagian dari kesungguhan menuntut ilmu.', sasaran: 'SISWA' },
    { kategori: 'Hadits', sumber: 'HR. Bukhari', teks_arab: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ', terjemah: 'Sebaik-baik kalian adalah yang mempelajari Al-Qur\'an dan mengajarkannya.', hikmah: 'Jaga target tilawah dan hafalan harian.', sasaran: 'SEMUA' },
    { kategori: 'Hadits', sumber: 'HR. Al-Baihaqi', teks_arab: 'إِنَّ اللهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ', terjemah: 'Allah mencintai seseorang yang apabila bekerja, ia menyempurnakannya.', hikmah: 'Kinerja terbaik adalah amanah, bukan sekadar kewajiban administrasi.', sasaran: 'PEGAWAI' },
    { kategori: 'Hadits', sumber: 'HR. Muslim', teks_arab: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', terjemah: 'Muslim sejati adalah yang orang lain selamat dari lisan dan tangannya.', hikmah: 'Sekolah tanpa perundungan dimulai dari menjaga lisan dan sikap.', sasaran: 'SISWA' },
    { kategori: 'Ayat', sumber: 'QS. Al-Mujadilah: 11', teks_arab: 'يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ', terjemah: 'Allah mengangkat orang-orang beriman dan berilmu beberapa derajat.', hikmah: 'Ilmu dan iman adalah dua sayap kemuliaan.', sasaran: 'SEMUA' },
    { kategori: 'Hadits', sumber: 'HR. Ahmad', teks_arab: 'خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ', terjemah: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lain.', hikmah: 'Layani siswa dan orang tua dengan sepenuh hati.', sasaran: 'PEGAWAI' },
    { kategori: 'Hadits', sumber: 'HR. Tirmidzi', teks_arab: 'الدَّالُّ عَلَى الْخَيْرِ كَفَاعِلِهِ', terjemah: 'Orang yang menunjukkan kebaikan seperti orang yang mengerjakannya.', hikmah: 'Berbagi materi dan inovasi adalah amal jariyah.', sasaran: 'SEMUA' }
  ],
  Jenis_Pelanggaran: [
    ['Terlambat masuk sekolah', 'Ringan', 2], ['Tidak memakai atribut lengkap', 'Ringan', 3], ['Tidak mengerjakan tugas', 'Ringan', 2],
    ['Membuang sampah sembarangan', 'Ringan', 2], ['Alpa / bolos pelajaran', 'Sedang', 5], ['Membawa HP saat KBM tanpa izin', 'Sedang', 5],
    ['Keluar sekolah tanpa izin', 'Sedang', 10], ['Berkata kasar / tidak sopan', 'Sedang', 10], ['Merokok', 'Berat', 25],
    ['Berkelahi', 'Berat', 30], ['Perundungan (bullying)', 'Berat', 40], ['Merusak fasilitas sekolah', 'Berat', 25]
  ],
  Profil_Lembaga: {
    nama: 'SMA Muhammadiyah Pangandaran', npsn: '20200000', akreditasi: 'A', alamat: 'Jl. Merdeka, Pangandaran, Jawa Barat',
    telepon: '(0265) 000000', email: 'sma.muh.pangandaran@contoh.sch.id', website: '', kepala_sekolah: '', nip_kepala: '', ketua_yayasan: '',
    visi: 'Terwujudnya generasi Islami yang unggul dalam prestasi, berakhlak mulia, dan berwawasan lingkungan.',
    misi: 'Menyelenggarakan pembelajaran bermutu berbasis nilai-nilai Al-Islam dan Kemuhammadiyahan.', tagline: 'Islami · Unggul · Berkemajuan', logo_id: '', kop_surat: ''
  },
  Lokasi: [{ id: 'LOK-UTAMA', nama: 'Gedung Utama Sekolah', lat: -7.6866, lng: 108.6500, radius_m: 120, qr_versi: 1, aktif: 'YA' }]
};

/* Baris siap-tulis untuk setup (hanya diisi bila tabelnya masih kosong) */
CC.barisAwal = function () {
  var o = {};
  o.Hikmah = CC.DATA_AWAL.Hikmah.map(function (h, i) { return Object.assign({ id: 'HKM-' + (i + 1), aktif: 'YA', urutan: i + 1 }, h); });
  o.Jenis_Pelanggaran = CC.DATA_AWAL.Jenis_Pelanggaran.map(function (j, i) { return { id: 'JP-' + ('0' + (i + 1)).slice(-2), nama: j[0], kategori: j[1], poin: j[2], aktif: 'YA' }; });
  o.Profil_Lembaga = Object.keys(CC.DATA_AWAL.Profil_Lembaga).map(function (k) { return { kunci: k, nilai: CC.DATA_AWAL.Profil_Lembaga[k] }; });
  o.Lokasi = CC.DATA_AWAL.Lokasi.map(function (l) { return Object.assign({}, l); });
  o.Config = Object.keys(CC.CONFIG_BAWAAN).map(function (k) { return { kunci: k, nilai: CC.CONFIG_BAWAAN[k][0], keterangan: CC.CONFIG_BAWAAN[k][1] }; });
  return o;
};

/* ---------- Data contoh: sekolah fiktif ---------- */
CC.contohData = function (opsi) {
  opsi = opsi || {};
  var benih = 20262027, acak = function () { benih |= 0; benih = benih + 0x6D2B79F5 | 0; var t = Math.imul(benih ^ benih >>> 15, 1 | benih); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  var pilih = function (a) { return a[Math.floor(acak() * a.length)]; }, antara = function (a, b) { return a + Math.floor(acak() * (b - a + 1)); };
  var dua = function (n) { return ('0' + n).slice(-2); }, w = CC.wib(), hari = w.tgl, ta = CC.CONFIG_BAWAAN.TA_AKTIF[0];
  var noUrut = 0, idn = function (p) { noUrut++; return p + '-' + ('00000' + noUrut).slice(-5); };
  var sandi = opsi.sandi || 'demo1234', salt = CC.env.uuid(), hash = CC.env.hash(sandi, salt);
  var D = { Users: [], Siswa: [], Pegawai: [], OrangTua_Siswa: [], Kelas: [], Mapel: [], Penugasan_Mengajar: [], Pengumuman: [], BerkasKu: [],
    Presensi_Pegawai: [], Jurnal_KBM: [], Sesi_Absensi: [], Presensi_Mapel: [], Kelas_Belajar: [], Episode: [], Materi_Dokumen: [], Progres_Belajar: [],
    SKP: [], Inovasi: [], Asesmen_Nilai: [], Kendali_Mutu: [], Presensi_Siswa_Harian: [], Pelanggaran: [], Poin_Rekap: [], SP: [], AlquranKU: [],
    Catatan_BK: [], Rekap_Hadir: [], Konseling: [], Tagihan: [], Pembayaran: [], Potongan_Tagihan: [], Laporan: [], Tindak_Lanjut: [], Audit_Log: [] };
  var akun = function (username, role, sub, ref, nama) { D.Users.push({ id: 'USR-' + username, username: username, hash_sandi: hash, salt: salt, role: role, sub_role: sub || '', ref_id: ref || '', nama: nama, status: 'aktif', wajib_ganti: opsi.wajibGanti ? 'Y' : 'N', last_login: '', dibuat: hari }); };
  var hp = function () { return '08' + pilih(['12', '13', '21', '52', '57', '77', '78']) + String(antara(10000000, 99999999)); };
  var lahir = function (thn) { return thn + '-' + dua(antara(1, 12)) + '-' + dua(antara(1, 28)); };

  /* Mapel & kelas */
  [['PAI', 'Pendidikan Agama Islam', 'Umum'], ['ISMUBA', 'Al-Islam & Kemuhammadiyahan', 'Muatan Lokal'], ['BAR', 'Bahasa Arab', 'Muatan Lokal'], ['MTK', 'Matematika', 'Umum'],
   ['BIN', 'Bahasa Indonesia', 'Umum'], ['BIG', 'Bahasa Inggris', 'Umum'], ['FIS', 'Fisika', 'Peminatan'], ['BIO', 'Biologi', 'Peminatan'], ['SEJ', 'Sejarah', 'Umum'],
   ['EKO', 'Ekonomi', 'Peminatan'], ['PJOK', 'PJOK', 'Umum'], ['INF', 'Informatika', 'Umum']].forEach(function (m) { D.Mapel.push({ id: m[0], nama: m[1], kelompok: m[2], kkm: 75 }); });
  /* Pegawai */
  var peg = [
    ['KS', 'Drs. Hidayat Nurjaman, M.Pd.', 'Kepala Sekolah', 'Pimpinan', 'L'], ['WK', 'Rina Marlina, S.Pd., M.Pd.', 'Wakasek Kurikulum', 'Guru', 'P'],
    ['G1', 'Euis Komariah, S.Pd.', 'Guru Matematika', 'Guru', 'P'], ['G2', 'Dedi Kurniawan, S.Pd.I.', 'Guru PAI', 'Guru', 'L'],
    ['G3', 'Nurul Hidayah, S.Pd.', 'Guru Bahasa Inggris', 'Guru', 'P'], ['G4', 'Hendra Gunawan, S.Si.', 'Guru Fisika', 'Guru', 'L'],
    ['G5', 'Yuyun Yuniarti, S.Pd.', 'Guru Bahasa Indonesia', 'Guru', 'P'], ['G6', 'Ujang Rahmat, S.Pd.', 'Guru PJOK / Kesiswaan', 'Guru', 'L'],
    ['G7', 'Lilis Suryani, S.Psi.', 'Guru BK', 'BK', 'P'], ['G8', 'Agus Setiawan, S.Kom.', 'Guru Informatika', 'Guru', 'L'],
    ['G9', 'Rahmat Hidayat, Lc.', 'Guru Bahasa Arab & ISMUBA', 'Guru', 'L'], ['G10', 'Wulan Septiani, S.Pd.', 'Guru Biologi', 'Guru', 'P'],
    ['G11', 'Iwan Ridwan, S.Pd.', 'Guru Sejarah & Ekonomi', 'Guru', 'L'],
    ['TU1', 'Yayan Sopyan, A.Md.', 'Kepala Tata Usaha', 'Tendik', 'L'], ['TU2', 'Neneng Rohmawati, S.E.', 'Bendahara', 'Tendik', 'P']
  ], NIP = {};
  peg.forEach(function (g, i) {
    var nip = '19' + antara(75, 95) + dua(antara(1, 12)) + dua(antara(1, 28)) + '20' + dua(antara(10, 22)) + dua(antara(1, 12)) + (i % 2 ? '2' : '1') + ('00' + (i + 1)).slice(-3);
    NIP[g[0]] = nip;
    D.Pegawai.push({ id: nip, NIP: nip, NUPTK: String(antara(1000000000, 9999999999)) + dua(i), nama: g[1], jabatan: g[2], kategori: g[3], jenis_kelamin: g[4], no_wa: hp(), email: '', tgl_lahir: lahir(antara(1975, 1995)), foto_id: '', status: 'aktif' });
  });
  /* ulang tahun hari ini — untuk menu Birthday */
  D.Pegawai[4].tgl_lahir = '1988' + hari.slice(4);
  /* Kelas */
  var kelas = [['x-1', 'X-1', 'X', 'G1'], ['x-2', 'X-2', 'X', 'G3'], ['xi-1', 'XI-1', 'XI', 'G4'], ['xi-2', 'XI-2', 'XI', 'G5'], ['xii-1', 'XII-1', 'XII', 'G10'], ['xii-2', 'XII-2', 'XII', 'G11']];
  kelas.forEach(function (k) { D.Kelas.push({ id: k[0], nama: k[1], tingkat: k[2], jurusan: k[2] === 'X' ? 'Umum' : 'MIPA/IPS', wali_kelas: NIP[k[3]], tahun_ajaran: ta }); });
  /* Penugasan: [kodeGuru, mapel, [kelas]] */
  var tugas = [['G1', 'MTK', ['x-1', 'x-2', 'xi-1', 'xi-2']], ['WK', 'MTK', ['xii-1', 'xii-2']], ['G2', 'PAI', ['x-1', 'x-2', 'xi-1', 'xi-2', 'xii-1', 'xii-2']],
    ['G3', 'BIG', ['x-1', 'x-2', 'xi-1', 'xi-2', 'xii-1', 'xii-2']], ['G4', 'FIS', ['x-1', 'x-2', 'xi-1', 'xii-1']], ['G5', 'BIN', ['x-1', 'x-2', 'xi-1', 'xi-2', 'xii-1', 'xii-2']],
    ['G6', 'PJOK', ['x-1', 'x-2', 'xi-1', 'xi-2', 'xii-1', 'xii-2']], ['G8', 'INF', ['x-1', 'x-2', 'xi-1', 'xi-2']], ['G9', 'BAR', ['x-1', 'x-2', 'xi-1', 'xi-2']],
    ['G9', 'ISMUBA', ['x-1', 'x-2', 'xi-1', 'xi-2', 'xii-1', 'xii-2']], ['G10', 'BIO', ['x-1', 'x-2', 'xi-1', 'xii-1']], ['G11', 'SEJ', ['x-1', 'x-2', 'xi-2', 'xii-2']], ['G11', 'EKO', ['xi-2', 'xii-2']]];
  tugas.forEach(function (t) { t[2].forEach(function (k) { D.Penugasan_Mengajar.push({ id: 'PNG-' + t[0] + '-' + t[1] + '-' + k, NIP: NIP[t[0]], id_mapel: t[1], id_kelas: k, tahun_ajaran: ta, jam_per_minggu: antara(2, 4) }); }); });
  /* Siswa (20 per kelas) */
  var depanL = ['Muhammad', 'Ahmad', 'Rizki', 'Fajar', 'Dimas', 'Ilham', 'Raka', 'Bagas', 'Fikri', 'Galih', 'Hafiz', 'Naufal', 'Rafli', 'Zidan', 'Yusuf', 'Daffa'];
  var depanP = ['Aisyah', 'Siti', 'Nabila', 'Putri', 'Zahra', 'Salsabila', 'Annisa', 'Rahma', 'Khansa', 'Nayla', 'Fitri', 'Hana', 'Azzahra', 'Kayla', 'Alya', 'Syifa'];
  var belakang = ['Ramadhan', 'Hidayat', 'Nugraha', 'Permana', 'Saputra', 'Lestari', 'Maulana', 'Fauziah', 'Kurnia', 'Pratama', 'Rahayu', 'Setiawan', 'Firdaus', 'Wahyudi', 'Nurjanah', 'Sulaeman'];
  var nisUrut = 0, SISWA = [];
  kelas.forEach(function (k) {
    var masuk = k[2] === 'X' ? 2026 : k[2] === 'XI' ? 2025 : 2024;
    for (var i = 0; i < 20; i++) {
      nisUrut++;
      var jk = acak() < 0.5 ? 'L' : 'P', nama = pilih(jk === 'L' ? depanL : depanP) + ' ' + pilih(belakang), nis = String(masuk).slice(2) + '10' + ('000' + nisUrut).slice(-3);
      var ortu = (jk === 'L' ? 'Bpk. ' : 'Ibu ') + pilih(['Asep', 'Dadang', 'Eem', 'Iis', 'Cecep', 'Neni', 'Ade', 'Yanti', 'Wawan', 'Tati']) + ' ' + pilih(belakang);
      var s = { id: nis, NIS: nis, NISN: '00' + antara(60000000, 99999999), nama: nama, jenis_kelamin: jk, tempat_lahir: pilih(['Pangandaran', 'Ciamis', 'Banjar', 'Tasikmalaya', 'Cijulang']), tgl_lahir: lahir(masuk - 15 - (acak() < 0.3 ? 1 : 0)),
        kelas: k[0], tahun_masuk: String(masuk), qr_token: CC.env.acak(6), nama_ortu: ortu, no_wa_ortu: hp(), email_ortu: '', alamat: 'Kec. ' + pilih(['Pangandaran', 'Parigi', 'Sidamulih', 'Kalipucang', 'Cijulang']) + ', Kab. Pangandaran', foto_id: '', status: 'aktif', keterangan: '' };
      D.Siswa.push(s); SISWA.push(s);
      akun(nis, 'SW', '', nis, nama);
      akun('ortu' + nis, 'OT', '', '', ortu);
      D.OrangTua_Siswa.push({ id: 'OTS-' + nis, id_user_ortu: 'USR-ortu' + nis, NIS: nis, hubungan: jk === 'L' ? 'Ayah' : 'Ibu' });
    }
  });
  SISWA[2].tgl_lahir = '2010' + hari.slice(4);                                    // siswa berulang tahun hari ini
  /* Akun staf (username mudah untuk demo) */
  akun('admin', 'SA', '', '', 'Administrator Sistem');
  akun('kepsek', 'KS', '', NIP.KS, D.Pegawai[0].nama);
  akun('wakakur', 'WK GR', 'GURU', NIP.WK, D.Pegawai[1].nama);
  akun('yayasan', 'KY', '', '', 'H. Mamat Rahmatullah (Ketua Yayasan)');
  akun('pengawas', 'PP', '', '', 'Dr. Budi Santosa, M.M. (Pengawas)');
  akun('guru', 'GR', 'GURU WALI', NIP.G1, D.Pegawai[2].nama);
  akun('bk', 'GR', 'BK', NIP.G7, D.Pegawai[8].nama);
  akun('kesiswaan', 'GR', 'GURU KESISWAAN', NIP.G6, D.Pegawai[7].nama);
  akun('tu', 'TU', '', NIP.TU1, D.Pegawai[13].nama);
  akun('bendahara', 'TU', '', NIP.TU2, D.Pegawai[14].nama);
  ['G2', 'G3', 'G4', 'G5', 'G8', 'G9', 'G10', 'G11'].forEach(function (g) { var p = D.Pegawai.filter(function (x) { return x.NIP === NIP[g]; })[0]; akun(NIP[g], 'GR', kelas.some(function (k) { return k[3] === g; }) ? 'GURU WALI' : 'GURU', NIP[g], p.nama); });
  /* akun pintasan siswa & ortu untuk demo = siswa pertama X-1 */
  akun('siswa', 'SW', '', SISWA[0].NIS, SISWA[0].nama);
  akun('ortu', 'OT', '', '', SISWA[0].nama_ortu);
  D.OrangTua_Siswa.push({ id: 'OTS-demo', id_user_ortu: 'USR-ortu', NIS: SISWA[0].NIS, hubungan: 'Wali' });

  /* Hari sekolah (Senin–Jumat) mundur dari hari ini */
  var hariSekolah = function (n) { var a = [], d = hari; while (a.length < n) { var dow = new Date(d + 'T00:00:00Z').getUTCDay(); if (dow >= 1 && dow <= 5) a.push(d); d = CC.tambahHari(d, -1); } return a.reverse(); };
  var lalu = hariSekolah(16).filter(function (d) { return d < hari; }).slice(-12);
  /* Presensi pegawai */
  var staf = D.Pegawai.filter(function (p) { return p.kategori !== 'Pimpinan' || true; });
  lalu.concat([hari]).forEach(function (d) {
    staf.forEach(function (p) {
      var r = acak(); if (d === hari && (w.menit < 6 * 60 + 30 || r < 0.15)) return;
      if (r < 0.05) { D.Presensi_Pegawai.push({ id: idn('PPG'), tanggal: d, NIP: p.NIP, jam_masuk: '', jam_pulang: '', status: pilih(['Izin', 'Sakit', 'Dinas']), metode: 'Surat', keterangan: 'Contoh', akurasi_m: '', jarak_m: '', id_lokasi: '', anomali: '' }); return; }
      var m = antara(6 * 60 + 20, 7 * 60 + 12), jm = dua(Math.floor(m / 60)) + ':' + dua(m % 60), plg = d === hari && w.menit < 15 * 60 ? '' : dua(15) + ':' + dua(antara(0, 40));
      D.Presensi_Pegawai.push({ id: idn('PPG'), tanggal: d, NIP: p.NIP, jam_masuk: jm, jam_pulang: plg, lat_masuk: -7.6866 + (acak() - 0.5) / 2000, lng_masuk: 108.65 + (acak() - 0.5) / 2000, jarak_m: antara(5, 80), akurasi_m: antara(8, 30), metode: 'GPS', status: m > 7 * 60 ? 'Terlambat' : 'Tepat', keterangan: '', lampiran_id: '', id_lokasi: 'LOK-UTAMA', anomali: '' });
    });
  });
  /* Jurnal KBM + sesi + presensi mapel + rekap hadir */
  var baris = 2, rekap = {}, rk = function (nis, bulan) { var k = nis + '|' + bulan; return rekap[k] = rekap[k] || { id: k, NIS: nis, bulan: bulan, H: 0, I: 0, S: 0, A: 0, sesi: 0, per_mapel: {}, datang: 0, terlambat: 0, diperbarui: hari }; };
  var materi = { MTK: ['Persamaan Kuadrat', 'Fungsi Eksponen', 'Trigonometri Dasar', 'Statistika Data Tunggal'], PAI: ['Iman kepada Kitab Allah', 'Adab Menuntut Ilmu', 'Zakat & Infak'], BIG: ['Descriptive Text', 'Procedure Text', 'Asking & Giving Opinion'],
    FIS: ['Gerak Lurus', 'Hukum Newton', 'Usaha & Energi'], BIN: ['Teks Eksposisi', 'Teks Anekdot', 'Hikayat'], PJOK: ['Bola Voli: Passing', 'Atletik: Lari Jarak Pendek'], INF: ['Berpikir Komputasional', 'Algoritma & Pemrograman'],
    BAR: ['Mufrodat Sekolah', 'Hiwar Perkenalan'], ISMUBA: ['Sejarah Muhammadiyah', 'Kepribadian Muhammadiyah'], BIO: ['Keanekaragaman Hayati', 'Sel'], SEJ: ['Kerajaan Islam di Nusantara', 'Pergerakan Nasional'], EKO: ['Permintaan & Penawaran', 'Bank Syariah'] };
  lalu.forEach(function (d, di) {
    tugas.forEach(function (t) {
      t[2].forEach(function (k, ki) {
        if ((di + ki + t[1].length) % 4) return;                                    // ±1 sesi per penugasan per 4 hari
        var roster = SISWA.filter(function (s) { return s.kelas === k; }), idJ = idn('JRN'), idS = idn('SES'), h = 0, rows = [];
        var mulai = antara(7, 13), jam = dua(mulai) + ':' + pilih(['00', '15', '30']);
        roster.forEach(function (s) {
          var r = acak(), st = r < 0.86 ? 'H' : r < 0.92 ? 'I' : r < 0.96 ? 'S' : 'A'; if (st === 'H') h++;
          rows.push({ id: idn('PMP'), id_sesi: idS, NIS: s.NIS, waktu: st === 'H' ? d + ' ' + dua(mulai) + ':' + dua(antara(0, 9)) : '', metode: st === 'H' ? pilih(['QR Sesi', 'QR Sesi', 'Scan Kartu']) : st === 'A' ? 'Otomatis' : 'Manual', lat: '', lng: '', jarak_m: '', status: st, alasan: st === 'I' || st === 'S' ? 'Surat orang tua' : '' });
          var x = rk(s.NIS, d.slice(0, 7)); x[st]++; x.sesi++; var pm = x.per_mapel[t[1]] = x.per_mapel[t[1]] || { H: 0, I: 0, S: 0, A: 0 }; pm[st]++;
        });
        var umur = lalu.length - di, status = umur > 4 ? 'Valid' : umur > 1 ? 'Diajukan' : 'Diajukan';
        if (di === lalu.length - 3 && t[0] === 'G1' && ki === 0) status = 'Ditolak';
        D.Jurnal_KBM.push({ id: idJ, tanggal: d, jam_ke: String(antara(1, 8)), NIP: NIP[t[0]], id_kelas: k, id_mapel: t[1], materi: pilih(materi[t[1]] || ['Materi pokok']), tujuan: 'Peserta didik mampu memahami konsep dan menerapkannya.', lampiran: '[]',
          ringkasan_hadir: h + '/' + roster.length + ' (' + Math.round(h / roster.length * 100) + '%)', hadir: h, total: roster.length, status: status, validator: status === 'Valid' ? D.Pegawai[1].nama : status === 'Ditolak' ? D.Pegawai[1].nama : '',
          catatan_validasi: status === 'Ditolak' ? 'Lengkapi tujuan pembelajaran & lampiran bahan ajar.' : '', dibuka: d + ' ' + jam + ':00', ditutup: d + ' ' + dua(mulai + 1) + ':' + pilih(['20', '30', '45']) + ':00' });
        D.Sesi_Absensi.push({ id: idS, id_jurnal: idJ, token_aktif: 'HMAC-dinamis', mulai: d + ' ' + jam + ':00', akhir: d + ' ' + dua(mulai + 1) + ':30:00', id_lokasi: '', mode_qr: 'keduanya', status: 'Selesai', baris_awal: baris, jumlah_baris: rows.length });
        baris += rows.length; D.Presensi_Mapel = D.Presensi_Mapel.concat(rows);
      });
    });
  });
  /* Presensi datang (gerbang) hari-hari lalu → rekap datang/terlambat */
  lalu.slice(-5).concat(w.menit >= 7 * 60 ? [hari] : []).forEach(function (d) {
    SISWA.forEach(function (s) {
      if (acak() < 0.06) return;
      var m = antara(6 * 60 + 15, 7 * 60 + 10), telat = m > 7 * 60;
      D.Presensi_Siswa_Harian.push({ id: idn('PSH'), tanggal: d, NIS: s.NIS, jam_datang: dua(Math.floor(m / 60)) + ':' + dua(m % 60), metode: 'Scan Kartu', status: telat ? 'Terlambat' : 'Tepat', pencatat: D.Pegawai[13].nama });
      var x = rk(s.NIS, d.slice(0, 7)); x.datang++; if (telat) x.terlambat++;
    });
  });
  Object.keys(rekap).forEach(function (k) { var x = rekap[k]; x.per_mapel = JSON.stringify(x.per_mapel); D.Rekap_Hadir.push(x); });

  /* Kedisiplinan & SP */
  var JP = CC.barisAwal().Jenis_Pelanggaran, poin = {};
  for (var i = 0; i < 34; i++) {
    var s = SISWA[antara(0, SISWA.length - 1)], j = acak() < 0.8 ? JP[antara(0, 7)] : JP[antara(8, 9)], d = pilih(lalu);
    D.Pelanggaran.push({ id: idn('PLG'), tanggal: d, NIS: s.NIS, id_jenis: j.id, poin: j.poin, pencatat: D.Pegawai[7].nama, bukti_id: '', catatan: '' });
    poin[s.NIS] = (poin[s.NIS] || 0) + j.poin;
  }
  [SISWA[25], SISWA[47]].forEach(function (s, k) { D.Pelanggaran.push({ id: idn('PLG'), tanggal: lalu[lalu.length - 2 - k], NIS: s.NIS, id_jenis: 'JP-10', poin: 30, pencatat: D.Pegawai[7].nama, bukti_id: '', catatan: 'Ditangani Kesiswaan & BK' }); poin[s.NIS] = (poin[s.NIS] || 0) + 30; });
  Object.keys(poin).forEach(function (nis) {
    var lvl = poin[nis] >= 75 ? 3 : poin[nis] >= 50 ? 2 : poin[nis] >= 25 ? 1 : 0;
    D.Poin_Rekap.push({ NIS: nis, total_poin: poin[nis], level_sp_terakhir: lvl || '', update_terakhir: hari });
    if (lvl) {
      var terbit = nis === SISWA[25].NIS, th = hari.slice(0, 4);
      D.SP.push({ id: idn('SP'), nomor: terbit ? '001/SP-' + lvl + '/SMA-MP/' + th : '', NIS: nis, tingkat: lvl, tanggal: lalu[lalu.length - 2], total_poin: poin[nis], alasan: 'Akumulasi poin pelanggaran mencapai ' + poin[nis], status: terbit ? 'Terbit' : 'Usulan',
        pengusul: D.Pegawai[7].nama, penyetuju: terbit ? D.Pegawai[0].nama : '', tgl_setuju: terbit ? lalu[lalu.length - 1] : '', catatan: '', file_pdf_id: '', kode_verifikasi: terbit ? CC.env.hmac('SP|contoh|' + nis, 'QR').slice(0, 12) : '' });
    }
  });
  /* Al-Qur'anku */
  SISWA.forEach(function (s, i) {
    if (i % 3) return;
    for (var k = 0; k < antara(2, 6); k++) D.AlquranKU.push({ id: idn('QRN'), tanggal: pilih(lalu), NIS: s.NIS, kegiatan: pilih(['Tilawah', 'Tilawah', 'Hafalan', 'Murajaah']), surah_ayat: pilih(['Al-Mulk 1-15', 'Al-Kahfi 1-10', 'An-Naba 1-20', 'Yasin 1-30', 'Ar-Rahman 1-25']), jumlah: antara(5, 30), satuan: 'ayat', paraf_guru: acak() < 0.7 ? D.Pegawai[3].nama : '', status: acak() < 0.7 ? 'Diparaf' : 'Menunggu', catatan: '' });
  });
  /* BK */
  [SISWA[25], SISWA[47], SISWA[3]].forEach(function (s, k) {
    D.Catatan_BK.push({ id: idn('CBK'), NIS: s.NIS, tanggal: lalu[lalu.length - 1 - k], kategori: pilih(['Pribadi', 'Belajar', 'Sosial']), catatan: 'Ananda sudah mendapat pendampingan dan menunjukkan perkembangan positif.', tampil_ke_ortu: 'Y', BK: D.Pegawai[8].nama });
    D.Konseling.push({ id: idn('KSL'), NIS: s.NIS, tanggal: lalu[lalu.length - 2 - k], topik: pilih(['Motivasi belajar', 'Konflik teman sebaya', 'Manajemen waktu']), uraian: 'Sesi konseling individual.', tindak_lanjut: 'Pemantauan 2 pekan', BK: D.Pegawai[8].nama, status: k ? 'Selesai' : 'Proses' });
  });
  /* Anti-bullying (laporan anonim & non-anonim) */
  D.Laporan.push({ kode_tiket: 'TKT-CONTOH01', tanggal: lalu[lalu.length - 2] + ' 10:12:00', kategori: 'Siber (media sosial/chat)', kronologi: 'Ada grup chat kelas yang mengejek seorang teman dengan sebutan tidak pantas.', lokasi_kejadian: 'Grup WhatsApp', waktu_kejadian: lalu[lalu.length - 3], terlapor: '(dirahasiakan)', anonim: 'Y', id_pelapor_terenkripsi: '', bukti_id: '', tingkat: 'Sedang', status: 'Ditangani', penanggung_jawab: D.Pegawai[8].nama, diperbarui: lalu[lalu.length - 1] });
  D.Laporan.push({ kode_tiket: 'TKT-CONTOH02', tanggal: hari + ' 08:40:00', kategori: 'Verbal (ejekan/hinaan)', kronologi: 'Saya sering diejek saat jam istirahat di kantin.', lokasi_kejadian: 'Kantin', waktu_kejadian: hari, terlapor: 'Kakak kelas', anonim: 'N', id_pelapor_terenkripsi: CC.env.enkripsi('USR-siswa|' + SISWA[0].NIS), bukti_id: '', tingkat: '', status: 'Baru', penanggung_jawab: '', diperbarui: hari });
  D.Tindak_Lanjut.push({ id: idn('TL'), kode_tiket: 'TKT-CONTOH01', tanggal: lalu[lalu.length - 1], penanggung_jawab: D.Pegawai[8].nama, tindakan: 'Mediasi dengan pihak terkait & edukasi etika digital di kelas.', hasil: 'Grup chat dibersihkan, siswa meminta maaf.' });

  /* Kelas Belajar */
  [['G1', 'MTK', 'x-1', 'Matematika Seru Kelas X', 'Persamaan kuadrat'], ['G2', 'PAI', 'x-1', 'Kajian Akhlak Pelajar', 'Akhlak'], ['G4', 'FIS', 'xi-1', 'Fisika Gerak & Gaya', 'Hukum gerak Newton'], ['G8', 'INF', 'x-2', 'Dasar Pemrograman', 'Pemrograman komputer']].forEach(function (k, i) {
    var id = 'KB-' + (i + 1);
    D.Kelas_Belajar.push({ id: id, id_mapel: k[1], id_kelas: k[2], NIP_pengampu: NIP[k[0]], judul: k[3], deskripsi: 'Belajar mandiri berbasis video & dokumen ringkas.', cover_id: '', status: 'Terbit', dibuat: lalu[0] });
    var nEp = antara(3, 5);
    for (var e = 1; e <= nEp; e++) D.Episode.push({ id: id + '-E' + e, id_kelas_belajar: id, urutan: e, judul: 'Episode ' + e + ': ' + pilih(materi[k[1]] || ['Pengantar']), deskripsi: 'Simak video lalu kerjakan latihan singkat.', sumber: 'YouTube', id_video: 'M7lc1UVf-VE', durasi: antara(6, 18) + ':' + dua(antara(0, 59)), status: 'Terbit' });
    D.Materi_Dokumen.push({ id: id + '-D1', id_kelas_belajar: id, id_episode: '', judul: 'Bacaan pendamping: ' + k[4], jenis: 'Tautan', id_file: 'https://id.wikipedia.org/wiki/' + encodeURIComponent(k[4].replace(/ /g, '_')), nama_file: 'id.wikipedia.org', ukuran: '', mime: 'text/uri-list' });
    SISWA.filter(function (s) { return s.kelas === k[2]; }).forEach(function (s, j) {
      if (j % 2) return; var pr = {}, sel = 0; for (var e2 = 1; e2 <= nEp; e2++) { var v = acak() < 0.6 ? 100 : antara(0, 80); pr[id + '-E' + e2] = v; if (v >= 90) sel++; }
      D.Progres_Belajar.push({ id: s.NIS + '|' + id, NIS: s.NIS, id_kelas_belajar: id, progres: JSON.stringify(pr), selesai: sel, persen: Math.round(sel / nEp * 100), terakhir_akses: pilih(lalu) });
    });
  });
  /* Asesmen: ±5 penilaian per mapel × kelas sepanjang semester (PRNG terpisah agar data lain tetap) */
  var b2 = 777, ac = function () { b2 |= 0; b2 = b2 + 0x6D2B79F5 | 0; var t = Math.imul(b2 ^ b2 >>> 15, 1 | b2); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  var gauss = function () { return (ac() + ac() + ac() + ac() - 2) * 1.7; }, hariKerja = function (d) { while ([0, 6].indexOf(new Date(d + 'T00:00:00Z').getUTCDay()) >= 0) d = CC.tambahHari(d, -1); return d; };
  var mampu = {}, bakat = {}, laju = {};
  SISWA.forEach(function (s) { mampu[s.NIS] = Math.max(62, Math.min(92, 79 + gauss() * 5)); });
  var bakatS = function (nis, m) { var k = nis + m; if (bakat[k] == null) bakat[k] = gauss() * 4.5; return bakat[k]; }, lajuS = function (nis, m) { var k = nis + m; if (laju[k] == null) laju[k] = gauss() * 1.1; return laju[k]; };
  var s0 = SISWA[0].NIS; mampu[s0] = 82; bakat[s0 + 'MTK'] = 9; bakat[s0 + 'BIG'] = 6; bakat[s0 + 'FIS'] = -16; laju[s0 + 'FIS'] = -0.5; bakat[s0 + 'BIO'] = 2; laju[s0 + 'BIO'] = -3.2; laju[s0 + 'PAI'] = 2.4;
  var jadwalAsm = [[-104, 'Formatif'], [-80, 'Formatif'], [-58, 'Sumatif Tengah Semester'], [-33, 'Formatif'], [-9, 'Sumatif']];
  tugas.forEach(function (t) {
    t[2].forEach(function (k, ki) {
      var roster = SISWA.filter(function (s) { return s.kelas === k; }), daftarM = materi[t[1]] || ['Bab 1'];
      jadwalAsm.forEach(function (j, ji) {
        var tgl = hariKerja(CC.tambahHari(hari, j[0] + ((ki + t[1].length) % 4))), nilai = {}, tot = 0, c = 0;
        if (tgl < ta.slice(0, 4) + '-07-15') return;
        roster.forEach(function (s) {
          if (ac() < 0.03) return;                                                  // sesekali tidak ikut
          var v = Math.round(Math.max(45, Math.min(100, mampu[s.NIS] + bakatS(s.NIS, t[1]) + lajuS(s.NIS, t[1]) * (ji - 2) + gauss() * 3.2)));
          nilai[s.NIS] = v; tot += v; c++;
        });
        D.Asesmen_Nilai.push({ id: idn('ASM'), id_kelas: k, id_mapel: t[1], jenis: j[1], judul: (j[1] === 'Formatif' ? 'Latihan ' : 'Penilaian ') + daftarM[ji % daftarM.length], tanggal: tgl, NIP: NIP[t[0]], nilai: JSON.stringify(nilai), rata: c ? Math.round(tot / c * 10) / 10 : '', keterangan: '' });
      });
    });
  });
  /* Bank soal & Ujian CBT (guru Matematika — akun demo "guru") */
  D.Bank_Soal = []; D.Ujian_CBT = []; D.Jawaban_CBT = [];
  var bankMTK = [
    ['PG', 'Bentuk sederhana dari 2³ × 2⁴ adalah …', ['2⁷', '2¹²', '4⁷', '2¹', '8⁷'], 'A', 1, 'Mudah', 'Eksponen', 'Sifat a^m × a^n = a^(m+n), jadi 2³ × 2⁴ = 2⁷.'],
    ['PG', 'Nilai dari ²log 32 adalah …', ['4', '5', '6', '8', '16'], 'B', 1, 'Mudah', 'Logaritma', '2⁵ = 32 sehingga ²log 32 = 5.'],
    ['PG', 'Jika 3ˣ = 81, maka nilai x adalah …', ['2', '3', '4', '9', '27'], 'C', 1, 'Mudah', 'Eksponen', '81 = 3⁴, jadi x = 4.'],
    ['PG', 'Akar-akar persamaan x² − 5x + 6 = 0 adalah …', ['1 dan 6', '−2 dan −3', '2 dan 3', '−1 dan 6', '3 dan −2'], 'C', 1, 'Sedang', 'Persamaan Kuadrat', '(x − 2)(x − 3) = 0 → x = 2 atau x = 3.'],
    ['PG', 'Sumbu simetri grafik f(x) = x² − 4x + 1 adalah …', ['x = −2', 'x = 4', 'x = 2', 'x = 1', 'x = −4'], 'C', 1, 'Sedang', 'Fungsi Kuadrat', 'x = −b/2a = 4/2 = 2.'],
    ['PG', 'Nilai dari log 1000 adalah …', ['2', '3', '10', '100', '30'], 'B', 1, 'Mudah', 'Logaritma', '10³ = 1000.'],
    ['BS', 'Grafik fungsi f(x) = 2ˣ selalu berada di atas sumbu X.', [], 'B', 1, 'Sedang', 'Fungsi Eksponen', '2ˣ > 0 untuk semua x.'],
    ['BS', 'Persamaan x² + 4 = 0 memiliki dua akar real.', [], 'S', 1, 'Sedang', 'Persamaan Kuadrat', 'Diskriminan = −16 < 0, tidak ada akar real.'],
    ['PGK', 'Manakah yang merupakan fungsi kuadrat? (pilih semua yang benar)', ['f(x) = x² + 1', 'f(x) = 3x − 2', 'f(x) = −2x² + x', 'f(x) = 1/x', 'f(x) = (x − 1)²'], 'A,C,E', 2, 'Sukar', 'Fungsi Kuadrat', 'Fungsi kuadrat berpangkat tertinggi 2.'],
    ['IS', 'Nilai x yang memenuhi 2^(x+1) = 16 adalah …', [], '3|tiga', 1, 'Sedang', 'Eksponen', '16 = 2⁴ → x + 1 = 4 → x = 3.'],
    ['IS', 'Diskriminan dari x² − 6x + 9 adalah …', [], '0|nol', 1, 'Sukar', 'Persamaan Kuadrat', 'D = b² − 4ac = 36 − 36 = 0.'],
    ['ES', 'Jelaskan langkah-langkah menyelesaikan x² − 7x + 10 = 0 dengan cara pemfaktoran!', [], 'Faktorkan menjadi (x − 2)(x − 5) = 0 sehingga x = 2 atau x = 5. Skor penuh bila langkah dan hasil benar.', 4, 'Sedang', 'Persamaan Kuadrat', '']
  ];
  bankMTK.forEach(function (q, i) { D.Bank_Soal.push({ id: 'SOL-MTK' + dua(i + 1), NIP: NIP.G1, id_mapel: 'MTK', tingkat: 'X', topik: q[6], tipe: q[0], pertanyaan: q[1], opsi: JSON.stringify(q[2]), kunci: q[3], bobot: q[4], kesulitan: q[5], pembahasan: q[7], gambar_id: '', bagi: 'Y', dibuat: CC.tambahHari(hari, -30) + ' 09:' + dua(i) + ':00' }); });
  [['PG', 'Kata "honest" paling dekat artinya dengan …', ['jujur', 'rajin', 'sabar', 'ramah'], 'A', 1, 'Mudah', 'Vocabulary'], ['IS', 'Bentuk lampau (past tense) dari "go" adalah …', [], 'went', 1, 'Sedang', 'Grammar']].forEach(function (q, i) {
    D.Bank_Soal.push({ id: 'SOL-BIG' + dua(i + 1), NIP: NIP.G3, id_mapel: 'BIG', tingkat: 'X', topik: q[6], tipe: q[0], pertanyaan: q[1], opsi: JSON.stringify(q[2]), kunci: q[3], bobot: q[4], kesulitan: q[5], pembahasan: '', gambar_id: '', bagi: 'N', dibuat: CC.tambahHari(hari, -20) + ' 10:00:00' });
  });
  var ujian = [
    { id: 'CBT-DEMO1', judul: 'Kuis Eksponen & Logaritma', soal: [1, 2, 3, 6, 7, 10], jenis: 'Formatif', mulai: lalu[3] + ' 07:00', selesai: lalu[3] + ' 15:00', durasi: 30, status: 'Selesai', tampil: 'Y', isi: 1, terbit: true },
    { id: 'CBT-DEMO2', judul: 'Penilaian Harian: Persamaan & Fungsi Kuadrat', soal: [4, 5, 8, 9, 11, 12], jenis: 'Formatif', mulai: hari + ' 00:00', selesai: CC.tambahHari(hari, 6) + ' 23:59', durasi: 45, status: 'Terbit', tampil: 'Y', isi: 0.5, petunjuk: 'Baca setiap soal dengan teliti. Jawaban tersimpan otomatis. Soal uraian dinilai guru.' },
    { id: 'CBT-DEMO3', judul: 'Simulasi Sumatif Akhir Semester', soal: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], jenis: 'Sumatif Akhir Semester', mulai: CC.tambahHari(hari, 8) + ' 07:30', selesai: CC.tambahHari(hari, 8) + ' 12:00', durasi: 90, status: 'Draf', tampil: 'N', isi: 0, token: 'MTK10' }
  ];
  var barisCbt = 2;
  ujian.forEach(function (u) {
    var ids = u.soal.map(function (n) { return 'SOL-MTK' + dua(n); }), soalU = ids.map(function (id) { return D.Bank_Soal.filter(function (x) { return x.id === id; })[0]; }), rk = {};
    if (u.isi) ['x-1', 'x-2'].forEach(function (k) {
      SISWA.filter(function (s) { return s.kelas === k; }).forEach(function (s, si) {
        if (u.id === 'CBT-DEMO2' && (s.NIS === s0 || ac() > u.isi)) return;   // akun demo siswa belum mengerjakan ujian yang sedang berlangsung
        var jw = {}, pk = (mampu[s.NIS] - 50) / 50;
        soalU.forEach(function (q) {
          var p = Math.max(0.08, Math.min(0.97, pk + (q.kesulitan === 'Mudah' ? 0.2 : q.kesulitan === 'Sukar' ? -0.25 : 0))), benar = ac() < p, op = JSON.parse(q.opsi);
          if (q.tipe === 'PG') { var salahL = CC.HURUF.slice(0, op.length).split('').filter(function (h) { return h !== q.kunci; }); jw[q.id] = benar ? q.kunci : salahL[ac() < 0.5 ? 0 : Math.floor(ac() * salahL.length)]; }
          else if (q.tipe === 'BS') jw[q.id] = benar ? q.kunci : (q.kunci === 'B' ? 'S' : 'B');
          else if (q.tipe === 'PGK') jw[q.id] = benar ? q.kunci.split(',') : ac() < 0.5 ? ['A', 'C'] : ['A', 'B', 'E'];
          else if (q.tipe === 'IS') jw[q.id] = benar ? q.kunci.split('|')[0] : String(Math.floor(ac() * 9) + 1);
          else if (q.tipe === 'ES') jw[q.id] = benar ? 'Difaktorkan menjadi (x − 2)(x − 5) = 0, jadi x = 2 atau x = 5.' : 'x = 7 dan x = 10';
        });
        var tetap = {}; if (u.id === 'CBT-DEMO1' || si % 3) soalU.forEach(function (q) { if (q.tipe === 'ES') tetap[q.id] = /2 atau x = 5/.test(jw[q.id]) ? q.bobot : 1; });
        var h = CC.hitungNilai(soalU, jw, tetap), m0 = u.mulai.slice(0, 11) + dua(7 + si % 5) + ':' + dua(5 + si % 50);
        if (u.id === 'CBT-DEMO2') m0 = hari + ' 07:' + dua(si % 50);
        D.Jawaban_CBT.push({ id: 'JWB-' + u.id.slice(-1) + s.NIS, id_ujian: u.id, NIS: s.NIS, kelas: k, mulai: m0 + ':00', selesai: m0.slice(0, 14) + dua(Math.min(59, +m0.slice(14, 16) + 9 + si % 14)) + ':00', jawaban: JSON.stringify(jw), skor: JSON.stringify(h.skor), nilai: h.nilai, status: h.tunda ? 'Perlu Dinilai' : 'Selesai', pelanggaran: si % 9 === 4 ? 2 : 0, catatan: '', diperbarui: m0 + ':00' });
        rk[s.NIS] = [h.nilai, h.tunda ? 'E' : 'S', barisCbt++, si % 9 === 4 ? 2 : 0];
      });
    });
    var row = { id: u.id, judul: u.judul, id_mapel: 'MTK', kelas: 'x-1,x-2', NIP: NIP.G1, jenis: u.jenis, mulai: u.mulai, selesai: u.selesai, durasi: u.durasi, soal: JSON.stringify(ids), acak_soal: 'Y', acak_opsi: 'Y', token: u.token || '', tampil_nilai: u.tampil, kkm: 75, petunjuk: u.petunjuk || '', status: u.status, id_asesmen: '', ringkas: JSON.stringify(rk), dibuat: CC.tambahHari(hari, -10) + ' 08:00:00' };
    if (u.terbit) {
      var map = {}; ['x-1', 'x-2'].forEach(function (k) { var n = {}, a = []; SISWA.forEach(function (s) { if (s.kelas === k && rk[s.NIS]) { n[s.NIS] = rk[s.NIS][0]; a.push(rk[s.NIS][0]); } }); var id = idn('ASM'); map[k] = id; D.Asesmen_Nilai.push({ id: id, id_kelas: k, id_mapel: 'MTK', jenis: u.jenis, judul: 'CBT · ' + u.judul, tanggal: u.mulai.slice(0, 10), NIP: NIP.G1, nilai: JSON.stringify(n), rata: CC.rata(a), keterangan: 'Otomatis dari Ujian CBT ' + u.id }); });
      row.id_asesmen = JSON.stringify(map);
    }
    D.Ujian_CBT.push(row);
  });
  /* E-Kinerja: SKP, Inovasi, Kendali Mutu */
  var per = hari.slice(0, 4) + '-S' + (+hari.slice(5, 7) >= 7 ? 1 : 2);
  ['G1', 'G2', 'G3', 'G4', 'G5', 'TU1'].forEach(function (g, i) {
    var st = ['Valid', 'Diajukan', 'Draft', 'Dinilai', 'Diajukan', 'Ditolak'][i];
    D.SKP.push({ id: idn('SKP'), NIP: NIP[g], periode: per, indikator: pilih(['Menyusun perangkat ajar', 'Melaksanakan pembelajaran', 'Melaksanakan penilaian']), uraian: 'Target terpenuhi sesuai kalender akademik.', target: '100%', realisasi: antara(80, 100) + '%', bukti_id: '', nilai: st === 'Valid' || st === 'Dinilai' ? antara(80, 95) : '', status: st, penilai: st === 'Valid' ? D.Pegawai[0].nama : '', catatan: st === 'Ditolak' ? 'Lengkapi bukti dukung.' : '', diperbarui: pilih(lalu) });
  });
  [['G8', 'Media Kuis Interaktif berbasis QR', 'Media Pembelajaran', 'Valid'], ['G9', 'Program Tahfidz Pagi 10 Menit', 'Program Sekolah', 'Diajukan'], ['G4', 'Praktikum Virtual Gerak Parabola', 'Metode Pembelajaran', 'Dinilai']].forEach(function (x) {
    D.Inovasi.push({ id: idn('INV'), NIP: NIP[x[0]], judul: x[1], kategori: x[2], uraian: 'Inovasi untuk meningkatkan keterlibatan siswa.', bukti_id: '', tautan: '', nilai: x[3] === 'Diajukan' ? '' : antara(82, 96), status: x[3], penilai: x[3] === 'Diajukan' ? '' : D.Pegawai[0].nama, catatan: '', tanggal: pilih(lalu) });
  });
  ['G1', 'G2', 'G3'].forEach(function (g) { CC.ASPEK_MUTU.forEach(function (a) { D.Kendali_Mutu.push({ id: idn('KMT'), NIP: NIP[g], periode: per, aspek: a, skor: antara(75, 96), catatan: '', supervisor: D.Pegawai[1].nama, tanggal: pilih(lalu) }); }); });
  /* Pengumuman & BerkasKu */
  D.Pengumuman.push({ id: 'PGM-1', judul: 'Penilaian Sumatif Akhir Semester', isi: 'PSAS dilaksanakan sesuai jadwal. Siswa wajib hadir 15 menit sebelum ujian dan membawa kartu QR.', sasaran: 'SEMUA', penting: 'YA', status: 'Terbit', oleh: D.Pegawai[1].nama, tanggal: lalu[lalu.length - 2], sampai: CC.tambahHari(hari, 14) });
  D.Pengumuman.push({ id: 'PGM-2', judul: 'Rapat Dinas Bulanan', isi: 'Rapat dinas seluruh guru & tendik, Jumat pukul 13.30 di ruang rapat.', sasaran: 'PEGAWAI', penting: 'TIDAK', status: 'Terbit', oleh: D.Pegawai[0].nama, tanggal: lalu[lalu.length - 1], sampai: CC.tambahHari(hari, 7) });
  [['SK Pembagian Tugas Mengajar', 'SK'], ['Dokumen KTSP ' + ta, 'Akreditasi'], ['Surat Undangan Rapat Komite', 'Surat Keluar']].forEach(function (b, i) {
    D.BerkasKu.push({ id: 'BRK-' + (i + 1), judul: b[0], kategori: b[1], tahun_ajaran: ta, nomor: (i + 1) + '/SMA-MP/' + hari.slice(0, 4), tanggal: pilih(lalu), id_file: '', nama_file: '', ukuran: '', mime: '', akreditasi: b[1] === 'Akreditasi' ? 'Y' : '', oleh: D.Pegawai[13].nama, keterangan: '', dibuat: pilih(lalu) });
  });
  /* Infak: Juli s/d bulan ini */
  var label = CC.CONFIG_BAWAAN.INFAK_LABEL[0], nom = +CC.CONFIG_BAWAAN.INFAK_NOMINAL[0], bln = [], th0 = +ta.slice(0, 4), b0 = th0 * 12 + 6, bNow = +hari.slice(0, 4) * 12 + (+hari.slice(5, 7) - 1);
  for (var b = b0; b <= Math.max(b0, bNow); b++) bln.push(Math.floor(b / 12) + '-' + dua(b % 12 + 1));
  D.Potongan_Tagihan.push({ id: 'POT-1', NIS: SISWA[5].NIS, tipe: 'Persen', nilai: 50, berlaku: 'Bulanan', mulai: bln[0], sampai: '', alasan: 'Beasiswa yatim', aktif: 'YA', oleh: D.Pegawai[13].nama, dibuat: bln[0] + '-01' });
  var kw = 0;
  SISWA.forEach(function (s, i) {
    var lunasSampai = i % 7 === 0 ? bln.length - 3 : i % 5 === 0 ? bln.length - 2 : bln.length - 1, grup = '';
    bln.forEach(function (p, k) {
      var pot = s.NIS === SISWA[5].NIS ? nom / 2 : 0, jml = nom - pot, jt = p + '-' + dua(+CC.CONFIG_BAWAAN.INFAK_JATUH_TEMPO[0]), lunas = k < lunasSampai;
      var st = lunas ? 'Lunas' : jt < hari ? 'Terlambat' : 'Belum Bayar', id = idn('TGH');
      if (!lunas && i === 1 && k === bln.length - 1) st = 'Menunggu Verifikasi';
      D.Tagihan.push({ id: id, NIS: s.NIS, jenis: 'Bulanan', periode: p, kode_tagihan: p, nama_tagihan: label + ' ' + CC.bulanLabel(p), jumlah_asal: nom, potongan: pot, jumlah: jml, alasan_potongan: pot ? 'Beasiswa yatim' : '', status: st, tanggal_terbit: p + '-01', jatuh_tempo: jt, tanggal_lunas: lunas ? CC.tambahHari(jt, -antara(1, 8)) : '', diterbitkan_oleh: D.Pegawai[14].nama, keterangan: '' });
      if (lunas || st === 'Menunggu Verifikasi') {
        var pid = idn('PBY'), baru = st === 'Menunggu Verifikasi';
        if (k % 3 === 0 || baru) { grup = pid; if (!baru) kw++; }
        D.Pembayaran.push({ id: pid, id_tagihan: id, NIS: s.NIS, jumlah: jml, metode: acak() < 0.7 ? 'Transfer' : 'Tunai', no_referensi: '', bukti_id: '', status: baru ? 'Menunggu' : 'Terverifikasi', tanggal_bayar: CC.tambahHari(jt, -antara(1, 8)), pembayar: s.nama_ortu,
          diverifikasi_oleh: baru ? '' : D.Pegawai[14].nama, diverifikasi_pada: baru ? '' : CC.tambahHari(jt, -1) + ' 10:00:00', catatan: '', grup_bayar: grup, no_kwitansi: baru ? '' : 'KW-' + p.slice(0, 4) + '-' + ('00000' + kw).slice(-6), lebih: '' });
      }
    });
  });
  /* Log aktivitas contoh */
  [['Rina Marlina, S.Pd., M.Pd.', 'WK', 'VALIDASI JURNAL', 'Jurnal MTK X-1'], ['Neneng Rohmawati, S.E.', 'TU', 'VERIFIKASI PEMBAYARAN', 'Infak ' + CC.bulanLabel(bln[bln.length - 2])], ['Ujang Rahmat, S.Pd.', 'GR', 'CATAT PELANGGARAN', SISWA[25].nama], ['Drs. Hidayat Nurjaman, M.Pd.', 'KS', 'TERBITKAN SP', 'SP-1 ' + SISWA[25].nama], ['Yayan Sopyan, A.Md.', 'TU', 'IMPOR SISWA', '120 siswa']]
    .forEach(function (x, i) { D.Audit_Log.push({ id: idn('LOG'), waktu: lalu[lalu.length - 1 - (i % 3)] + ' ' + dua(8 + i) + ':' + dua(antara(0, 59)) + ':00', user: x[0], peran: x[1], aksi: x[2], objek: x[3], sebelum: '', sesudah: '', ip_ua: '' }); });
  D.Audit_Log.sort(function (a, b) { return a.waktu < b.waktu ? -1 : 1; });
  return { data: D, sandi: sandi, ringkas: { siswa: SISWA.length, pegawai: D.Pegawai.length, akun: D.Users.length, jurnal: D.Jurnal_KBM.length, presensiMapel: D.Presensi_Mapel.length, tagihan: D.Tagihan.length } };
};
