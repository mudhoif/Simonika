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
