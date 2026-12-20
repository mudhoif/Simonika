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
