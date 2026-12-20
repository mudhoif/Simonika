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
