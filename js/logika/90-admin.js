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
