/* =====================================================================
 * SIMONIKA Terpadu — LOGIKA INTI (murni, berkas bersama server & demo)
 * Hanya memakai CC.env: db, now, uuid, hmac, hash, acak, lock, seq,
 * b64e/b64d, enkripsi/dekripsi, drive, revokedSejak, info.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};
CC.A = CC.A || {};
CC.env = CC.env || {};

/* ---------- Galat & util dasar ---------- */
CC.galat = function (code, message, fields) { var e = new Error(message); e.code = code; if (fields) e.fields = fields; return e; };
CC.wajib = function (o, daftar) {
  var f = {};
  daftar.forEach(function (k) { if (o[k] === undefined || o[k] === null || String(o[k]).trim() === '') f[k] = 'Wajib diisi'; });
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Lengkapi isian yang wajib.', f);
};
CC.str = function (v) { return v === undefined || v === null ? '' : String(v).trim(); };
CC.num = function (v) { if (typeof v === 'number') return v; var n = parseFloat(String(v || '').replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
CC.ya = function (v) { v = String(v || '').toUpperCase(); return v === 'YA' || v === 'Y' || v === 'TRUE' || v === '1'; };
CC.daftar = function (s) { return String(s || '').split(/[\s,;]+/).filter(Boolean); };
CC.id = function (prefix) {
  var w = CC.wib(CC.env.now()), r = CC.env.acak(5, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  return prefix + '-' + w.tgl.slice(2).replace(/-/g, '') + r;
};
CC.salin = function (o) { return JSON.parse(JSON.stringify(o)); };
CC.json = function (s, def) { if (s && typeof s === 'object') return s; try { return s ? JSON.parse(s) : def; } catch (e) { return def; } };

/* ---------- Waktu WIB (Asia/Jakarta, UTC+7 tanpa DST) ---------- */
CC.HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
CC.BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
CC.wib = function (d) {
  d = d instanceof Date ? d : new Date(d || CC.env.now());
  var w = new Date(d.getTime() + 7 * 3600e3), p = function (n) { return (n < 10 ? '0' : '') + n; };
  var tgl = w.getUTCFullYear() + '-' + p(w.getUTCMonth() + 1) + '-' + p(w.getUTCDate());
  return {
    tgl: tgl, bulan: tgl.slice(0, 7), jam: p(w.getUTCHours()) + ':' + p(w.getUTCMinutes()),
    jamd: p(w.getUTCHours()) + ':' + p(w.getUTCMinutes()) + ':' + p(w.getUTCSeconds()),
    menit: w.getUTCHours() * 60 + w.getUTCMinutes(), hari: CC.HARI[w.getUTCDay()], dow: w.getUTCDay(),
    iso: tgl + ' ' + p(w.getUTCHours()) + ':' + p(w.getUTCMinutes()) + ':' + p(w.getUTCSeconds())
  };
};
CC.keMenit = function (hhmm) { var m = String(hhmm || '').match(/(\d{1,2})[:.](\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; };
CC.tglLabel = function (s) {
  var m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})/); if (!m) return String(s || '');
  return (+m[3]) + ' ' + CC.BULAN[+m[2] - 1].slice(0, 3) + ' ' + m[1];
};
CC.bulanLabel = function (s) { var m = String(s || '').match(/(\d{4})-(\d{2})/); return m ? CC.BULAN[+m[2] - 1] + ' ' + m[1] : String(s || ''); };
CC.tambahHari = function (tgl, n) { var d = new Date(tgl + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
CC.selisihHari = function (a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); };
CC.rupiah = function (n) { n = Math.round(CC.num(n)); return 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

/* ---------- Jarak Haversine (meter) — dihitung di server (FR-ABS-01) ---------- */
CC.jarak = function (lat1, lng1, lat2, lng2) {
  var R = 6371000, r = Math.PI / 180;
  var dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

/* ---------- Nomor WA (3 titik normalisasi — skill notifikasi) ---------- */
CC.hp08 = function (v) { var s = String(v || '').replace(/\D/g, ''); if (!s) return ''; if (s.indexOf('62') === 0) s = '0' + s.slice(2); else if (s[0] === '8') s = '0' + s; return s; };
CC.hp62 = function (v) { var s = CC.hp08(v); return s ? '62' + s.slice(1) : ''; };
CC.hpValid = function (v) { return /^08\d{7,12}$/.test(CC.hp08(v)); };
CC.emailValid = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); };
CC.isiTemplate = function (t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined && v[k] !== null ? v[k] : ''; }); };
CC.samarkan = function (v) { v = String(v || ''); return !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); };
CC.samarNama = function (n) { return String(n || '').split(/\s+/).map(function (w) { return w ? w[0] + '***' : ''; }).join(' '); };

/* ---------- Akses tabel ---------- */
CC.db = function () { return CC.env.db; };
CC.semua = function (t) { return CC.env.db.all(t); };
CC.satu = function (t, pk) { return pk === undefined || pk === null || pk === '' ? null : CC.env.db.get(t, String(pk)); };
CC.peta = function (t, kolom) { var m = {}; CC.semua(t).forEach(function (r) { m[String(r[kolom || CC.pk(t)])] = r; }); return m; };
CC.pk = function (t) { return (CC.SKEMA[t] && CC.SKEMA[t].pk) || 'id'; };

/* Config & Profil (memo per eksekusi: CC._memo direset adaptor tiap permintaan) */
CC._memo = {};
CC.memo = function (k, fn) { if (!(k in CC._memo)) CC._memo[k] = fn(); return CC._memo[k]; };
CC.cfg = function (k) {
  var m = CC.memo('cfg', function () { var o = {}; CC.semua('Config').forEach(function (r) { o[r.kunci] = r.nilai; }); return o; });
  var v = m[k];
  if ((v === undefined || v === '') && CC.CONFIG_BAWAAN[k]) v = CC.CONFIG_BAWAAN[k][0];
  return v === undefined || v === null ? '' : String(v);
};
CC.cfgNum = function (k) { return CC.num(CC.cfg(k)); };
CC.profil = function () { return CC.memo('profil', function () { var o = {}; CC.semua('Profil_Lembaga').forEach(function (r) { o[r.kunci] = r.nilai; }); return o; }); };

/* Peta nama (join tampilan) */
CC.mSiswa = function () { return CC.memo('mSiswa', function () { return CC.peta('Siswa', 'NIS'); }); };
CC.mPegawai = function () { return CC.memo('mPegawai', function () { return CC.peta('Pegawai', 'NIP'); }); };
CC.mKelas = function () { return CC.memo('mKelas', function () { return CC.peta('Kelas'); }); };
CC.mMapel = function () { return CC.memo('mMapel', function () { return CC.peta('Mapel'); }); };
CC.mUser = function () { return CC.memo('mUser', function () { return CC.peta('Users'); }); };
CC.nSiswa = function (nis) { var s = CC.mSiswa()[nis]; return s ? s.nama : nis; };
CC.nPegawai = function (nip) { var s = CC.mPegawai()[nip]; return s ? s.nama : nip; };
CC.nKelas = function (id) { var s = CC.mKelas()[id]; return s ? s.nama : id; };
CC.nMapel = function (id) { var s = CC.mMapel()[id]; return s ? s.nama : id; };
CC.siswaAktif = function () { return CC.semua('Siswa').filter(function (s) { return (s.status || 'aktif') === 'aktif'; }); };

/* ---------- Token sesi HMAC tanpa penyimpanan (skill rahasia R8) ---------- */
CC.SESI_JAM = 12;
CC.token = {
  terbit: function (p) { var body = CC.env.b64e(JSON.stringify(p)); return body + '.' + CC.env.hmac(body, 'SESSION'); },
  baca: function (t) {
    var parts = String(t || '').split('.');
    if (parts.length !== 2 || !CC.samaAman(CC.env.hmac(parts[0], 'SESSION'), parts[1])) return null;
    try { return JSON.parse(CC.env.b64d(parts[0])); } catch (e) { return null; }
  }
};
CC.samaAman = function (a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
CC.buatToken = function (user, peranAktif, imp) {
  var now = CC.env.now().getTime(), roles = CC.daftar(user.role);
  return CC.token.terbit({ u: user.id, r: peranAktif || roles[0], rs: roles, s: user.sub_role || '', f: user.ref_id || '', n: user.nama || user.username, i: now, x: now + CC.SESI_JAM * 3600e3, imp: imp || null });
};
CC.verifikasiToken = function (token, sesi) {
  var p = CC.token.baca(token); sesi = sesi || {};
  if (!p || !p.x || p.x < CC.env.now().getTime()) return null;
  var rev = CC.env.revokedSejak ? CC.env.revokedSejak(p.u) : 0;
  if (rev && p.i < rev) return null;
  if (p.imp) { var revA = CC.env.revokedSejak ? CC.env.revokedSejak(p.imp.u) : 0; if (revA && p.i < revA) return null; }
  var umur = CC.env.now().getTime() - p.i;
  if (umur > CC.SESI_JAM * 3600e3 / 2) { var baru = Object.assign({}, p); baru.i = CC.env.now().getTime(); baru.x = baru.i + CC.SESI_JAM * 3600e3; sesi.tokenBaru = CC.token.terbit(baru); }
  return { id: p.u, role: p.r, roles: p.rs || [p.r], sub: CC.daftar(p.s).map(function (x) { return x.toUpperCase(); }), ref: String(p.f || ''), nama: p.n, imp: p.imp || null, iat: p.i, exp: p.x };
};

/* ---------- RBAC (selalu di server — PRD §3.2) ---------- */
CC.punya = function (u, roles, sub) {
  if (!u) return false;
  if (roles === '*' || !roles) return true;
  var daftar = typeof roles === 'string' ? CC.daftar(roles) : roles;
  if (daftar.indexOf(u.role) < 0) return false;
  if (sub && u.role === 'GR') return sub.some(function (s) { return u.sub.indexOf(s) >= 0; });
  return true;
};
CC.isSub = function (u, s) { return u && u.role === 'GR' && u.sub.indexOf(s) >= 0; };
CC.isBKorKesiswaan = function (u) { return u.role === 'SA' || u.role === 'KS' || CC.isSub(u, 'BK') || CC.isSub(u, 'KESISWAAN'); };
CC.semuaData = function (u) { return ['SA', 'KS', 'WK', 'KY', 'PP', 'TU'].indexOf(u.role) >= 0; };

/* Lingkup data siswa per peran: null = semua, [] = tidak ada */
CC.kelasAjar = function (u) {
  var ta = CC.cfg('TA_AKTIF'), s = {};
  CC.semua('Penugasan_Mengajar').forEach(function (p) { if (p.NIP === u.ref && (!p.tahun_ajaran || p.tahun_ajaran === ta)) s[p.id_kelas] = 1; });
  return Object.keys(s);
};
CC.kelasWali = function (u) { return CC.semua('Kelas').filter(function (k) { return String(k.wali_kelas) === u.ref; }).map(function (k) { return k.id; }); };
CC.anakOrtu = function (u) { return CC.semua('OrangTua_Siswa').filter(function (r) { return r.id_user_ortu === u.id; }).map(function (r) { return String(r.NIS); }); };
CC.lingkupNIS = function (u) {
  return CC.memo('lingkup_' + u.id + u.role, function () {
    if (CC.semuaData(u)) return null;
    if (u.role === 'GR') {
      if (CC.isSub(u, 'BK') || CC.isSub(u, 'KESISWAAN')) return null;
      var kls = CC.kelasAjar(u).concat(CC.kelasWali(u));
      return CC.siswaAktif().filter(function (s) { return kls.indexOf(s.kelas) >= 0; }).map(function (s) { return String(s.NIS); });
    }
    if (u.role === 'SW') return [u.ref];
    if (u.role === 'OT') return CC.anakOrtu(u);
    return [];
  });
};
CC.bolehNIS = function (u, nis) { var l = CC.lingkupNIS(u); return l === null || l.indexOf(String(nis)) >= 0; };
CC.saringNIS = function (u, rows, kolom) { var l = CC.lingkupNIS(u); if (l === null) return rows; var s = {}; l.forEach(function (n) { s[n] = 1; }); kolom = kolom || 'NIS'; return rows.filter(function (r) { return s[String(r[kolom])]; }); };

/* ---------- Audit Log (PRD §4.2E) ---------- */
CC.audit = function (ctx, aksi, objek, sebelum, sesudah) {
  var u = ctx && ctx.u, siapa = u ? (u.imp ? u.imp.n + ' (sebagai ' + u.nama + ')' : u.nama) : (ctx && ctx.anonim ? 'ANONIM' : 'sistem');
  var bersih = function (o) { if (o === undefined || o === null || o === '') return ''; o = CC.redaksi(typeof o === 'object' ? o : { nilai: o }); var s = JSON.stringify(o); return s.length > 1500 ? s.slice(0, 1500) + '…' : s; };
  CC.env.db.append('Audit_Log', [{ id: CC.id('LOG'), waktu: CC.wib().iso, user: siapa, peran: u ? u.role : '', aksi: aksi, objek: objek || '', sebelum: bersih(sebelum), sesudah: bersih(sesudah), ip_ua: (ctx && ctx.ua) || '' }]);
};
CC.POLA_RAHASIA = /(token|password|passwd|sandi|secret|rahasia|credential|api[_-]?key|apikey|hash|salt|authorization|otp|pin|pelapor)/i;
CC.redaksi = function (o, d) {
  d = d || 0; if (o === null || typeof o !== 'object' || d > 4) return o;
  if (Array.isArray(o)) return o.map(function (x) { return CC.redaksi(x, d + 1); });
  var out = {}; Object.keys(o).forEach(function (k) { out[k] = CC.POLA_RAHASIA.test(k) ? '[DISAMARKAN]' : CC.redaksi(o[k], d + 1); }); return out;
};

/* ---------- Pintu eksekusi aksi ---------- */
CC.handle = function (req) {
  CC._memo = {};
  var a = CC.A[req.action], p = req.payload || {}, sesi = {};
  if (!a) return { ok: false, error: { code: 'VALIDATION', message: 'Aksi "' + req.action + '" tidak dikenal.' } };
  var u = null;
  if (!a.publik) {
    u = CC.verifikasiToken(req.token, sesi);
    if (!u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi berakhir. Silakan masuk kembali.' } };
    if (!CC.punya(u, a.roles, a.sub)) return { ok: false, error: { code: 'FORBIDDEN', message: 'Anda tidak memiliki akses untuk tindakan ini.' } };
    if (u.imp && a.tanpaImpersonate) return { ok: false, error: { code: 'FORBIDDEN', message: 'Tindakan ini tidak tersedia saat mode Akses Akun (impersonate).' } };
  }
  var ctx = { u: u, req: req, ua: req.ua || '', sesi: sesi };
  try {
    var data = a.tulis ? CC.env.lock(function () { CC._memo = {}; return a.fn(ctx, p); }) : a.fn(ctx, p);
    var res = { ok: true, data: data === undefined ? null : data };
    if (sesi.tokenBaru) res.tokenBaru = sesi.tokenBaru;
    return res;
  } catch (e) {
    if (!e.code) { try { console.error('[' + req.action + '] ' + (e.stack || e.message)); } catch (x) { } }
    return { ok: false, error: { code: e.code || 'SERVER', message: e.code ? e.message : 'Terjadi kesalahan di server: ' + e.message, fields: e.fields || null } };
  }
};
/* Pendaftaran aksi ringkas */
CC.aksi = function (nama, def) { CC.A[nama] = def; };
CC.baca = function (nama, roles, fn, opsi) { CC.A[nama] = Object.assign({ roles: roles, tulis: false, fn: fn }, opsi || {}); };
CC.tulis = function (nama, roles, fn, opsi) { CC.A[nama] = Object.assign({ roles: roles, tulis: true, fn: fn }, opsi || {}); };

/* ---------- Mesin sumber data generik (CRUD + RBAC + lingkup) ----------
 * CC.RES[nama] = {
 *   tabel, baca:'roles', tulis:'roles', hapus:'roles' (default = tulis),
 *   sub: { baca:[..], tulis:[..] } syarat sub_role GR,
 *   lingkup(ctx, rows) → rows yang boleh dilihat,
 *   bolehUbah(ctx, row) → true/false (baris milik sendiri, status Draft, dll),
 *   kolom: daftar kolom yang boleh diisi dari klien,
 *   wajib: [...], isi(ctx, row, lama) → validasi/isi otomatis,
 *   perkaya(ctx, rows) → tambah kolom tampilan (_nama, _kelas…),
 *   urut: 'kolom' (desc bila diawali '-'), setelah(ctx, row, lama, aksi)
 * }                                                                      */
CC.RES = CC.RES || {};
CC.res = function (nama, def) { CC.RES[nama] = def; };
CC._res = function (nama) { var r = CC.RES[nama]; if (!r) throw CC.galat('VALIDATION', 'Sumber data "' + nama + '" tidak dikenal.'); return r; };
CC._cekRes = function (ctx, r, jenis) {
  var roles = jenis === 'baca' ? r.baca : jenis === 'hapus' ? (r.hapus || r.tulis) : r.tulis;
  var sub = r.sub && r.sub[jenis === 'hapus' ? 'tulis' : jenis];
  if (!CC.punya(ctx.u, roles, sub)) throw CC.galat('FORBIDDEN', 'Anda tidak memiliki akses ' + (jenis === 'baca' ? 'melihat' : 'mengubah') + ' data ini.');
};
CC.urutkan = function (rows, urut) {
  if (!urut) return rows;
  var desc = urut[0] === '-', k = desc ? urut.slice(1) : urut;
  return rows.slice().sort(function (a, b) { var x = String(a[k] || ''), y = String(b[k] || ''); return desc ? (x < y ? 1 : x > y ? -1 : 0) : (x < y ? -1 : x > y ? 1 : 0); });
};
CC.saring = function (rows, f) {
  if (!f) return rows;
  var dari = f._dari, sampai = f._sampai, kt = f._kolomTgl || 'tanggal';
  return rows.filter(function (r) {
    for (var k in f) {
      if (k[0] === '_' || f[k] === '' || f[k] === null || f[k] === undefined) continue;
      if (String(r[k]) !== String(f[k])) return false;
    }
    var t = String(r[kt] || '').slice(0, 10);
    if (dari && t && t < dari) return false;
    if (sampai && t && t > sampai) return false;
    return true;
  });
};
CC.baca('res.list', '*', function (ctx, p) {
  var r = CC._res(p.r); CC._cekRes(ctx, r, 'baca');
  var rows = CC.semua(r.tabel);
  if (r.lingkup) rows = r.lingkup(ctx, rows, p);
  rows = CC.saring(rows, p.f);
  rows = CC.urutkan(rows, r.urut);
  if (p.batas) rows = rows.slice(0, p.batas);
  rows = rows.map(function (x) { var o = Object.assign({}, x); (r.sembunyi || []).forEach(function (k) { delete o[k]; }); return o; });
  if (r.perkaya) rows = r.perkaya(ctx, rows) || rows;
  return rows;
});
CC.tulis('res.save', '*', function (ctx, p) {
  var r = CC._res(p.r); CC._cekRes(ctx, r, 'tulis');
  var t = r.tabel, pk = CC.pk(t), masuk = p.row || {}, row = {};
  (r.kolom || []).forEach(function (k) { if (masuk[k] !== undefined) row[k] = typeof masuk[k] === 'string' ? masuk[k].trim() : masuk[k]; });
  var idLama = masuk[pk] !== undefined && masuk[pk] !== '' ? String(masuk[pk]) : null;
  var lama = idLama ? CC.satu(t, idLama) : null;
  if (idLama && !lama && !r.pkManual) throw CC.galat('NOT_FOUND', 'Data tidak ditemukan (mungkin sudah dihapus).');
  if (lama && r.lingkup && !r.lingkup(ctx, [lama], {}).length) throw CC.galat('FORBIDDEN', 'Data ini di luar cakupan akun Anda.');
  if (lama && r.bolehUbah && !r.bolehUbah(ctx, lama)) throw CC.galat('FORBIDDEN', 'Data ini tidak dapat diubah lagi (sudah divalidasi atau bukan milik Anda).');
  if (r.wajib) CC.wajib(Object.assign({}, lama || {}, row), r.wajib);
  if (r.isi) r.isi(ctx, row, lama);
  /* unggah berkas bersamaan dengan simpan (1 perjalanan jaringan) */
  if (masuk._berkas && masuk._berkas.data) {
    var kb = masuk._berkas.kolom || (r.berkasKolom || [])[0];
    if (!r.folder || (r.berkasKolom || []).indexOf(kb) < 0) throw CC.galat('VALIDATION', 'Unggah berkas tidak tersedia untuk data ini.');
    row[kb] = CC.simpanBerkas(masuk._berkas, r.folder(ctx, Object.assign({}, lama || {}, row)), ctx);
    if (r.setelahBerkas) r.setelahBerkas(ctx, row, masuk._berkas);
  }
  var hasil;
  if (lama) { CC.env.db.update(t, idLama, row); hasil = Object.assign({}, lama, row); }
  else {
    if (!row[pk]) row[pk] = r.buatId ? r.buatId(ctx, row) : CC.id(r.prefix || 'ID');
    if (CC.satu(t, row[pk])) throw CC.galat('VALIDATION', 'Data dengan kunci "' + row[pk] + '" sudah ada.', (function () { var o = {}; o[pk] = 'Sudah dipakai'; return o; })());
    CC.semuaKolom(t).forEach(function (k) { if (row[k] === undefined) row[k] = ''; });
    CC.env.db.insert(t, [row]); hasil = row;
  }
  if (r.setelah) r.setelah(ctx, hasil, lama, lama ? 'ubah' : 'tambah');
  if (r.audit !== false) CC.audit(ctx, (lama ? 'UBAH ' : 'TAMBAH ') + t, hasil[pk], lama, row);
  return hasil;
});
CC.tulis('res.hapus', '*', function (ctx, p) {
  var r = CC._res(p.r); CC._cekRes(ctx, r, 'hapus');
  var lama = CC.satu(r.tabel, p.id); if (!lama) throw CC.galat('NOT_FOUND', 'Data tidak ditemukan.');
  if (r.lingkup && !r.lingkup(ctx, [lama], {}).length) throw CC.galat('FORBIDDEN', 'Data ini di luar cakupan akun Anda.');
  if (r.bolehHapus ? !r.bolehHapus(ctx, lama) : (r.bolehUbah && !r.bolehUbah(ctx, lama))) throw CC.galat('FORBIDDEN', 'Data ini tidak dapat dihapus.');
  CC.env.db.hapus(r.tabel, String(p.id));
  if (r.setelah) r.setelah(ctx, null, lama, 'hapus');
  CC.audit(ctx, 'HAPUS ' + r.tabel, p.id, lama, null);
  return { id: p.id };
});
CC.semuaKolom = function (t) { return (CC.SKEMA[t] && CC.SKEMA[t].kolom) || []; };

/* Lingkup umum yang sering dipakai */
CC.L = {
  nis: function (kolom) { return function (ctx, rows) { return CC.saringNIS(ctx.u, rows, kolom || 'NIS'); }; },
  milikPegawai: function (kolom) {   // pegawai biasa hanya miliknya; eksekutif & TU melihat semua
    return function (ctx, rows) { var u = ctx.u; if (CC.EKSEKUTIF.indexOf(u.role) >= 0) return rows; return rows.filter(function (r) { return String(r[kolom || 'NIP']) === u.ref; }); };
  }
};
CC.perkayaNIS = function (rows, kolom) {
  var m = CC.mSiswa(), k = kolom || 'NIS';
  return rows.map(function (r) { var s = m[r[k]] || {}; return Object.assign({}, r, { _nama: s.nama || r[k], _kelas: CC.nKelas(s.kelas) || '', _id_kelas: s.kelas || '' }); });   // salinan: baris cache tidak diubah
};
CC.perkayaNIP = function (rows, kolom, ke) {
  var m = CC.mPegawai(); return rows.map(function (r) { var s = m[r[kolom || 'NIP']], o = Object.assign({}, r); o[ke || '_pegawai'] = s ? s.nama : (r[kolom || 'NIP'] || ''); return o; });
};

/* ---------- Unggah berkas (kecil: base64 lewat API; besar: sesi resumable) ---------- */
CC.MAKS_UNGGAH = 8 * 1024 * 1024;
CC.simpanBerkas = function (berkas, folder, ctx) {
  if (!berkas || !berkas.data) return '';
  var ukuran = Math.floor(String(berkas.data).length * 3 / 4);
  if (ukuran > CC.MAKS_UNGGAH) throw CC.galat('VALIDATION', 'Berkas terlalu besar (maks. 8 MB). Untuk video gunakan unggah langsung / YouTube.');
  return CC.env.drive.simpan(berkas.data, berkas.nama || 'berkas', berkas.mime || 'application/octet-stream', folder);
};
