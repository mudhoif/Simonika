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
