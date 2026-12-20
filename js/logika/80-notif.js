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
