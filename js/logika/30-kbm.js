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
