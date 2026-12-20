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
