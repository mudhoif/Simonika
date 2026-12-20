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
