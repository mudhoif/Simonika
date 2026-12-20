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
