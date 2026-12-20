/* =====================================================================
 * SIMONIKA — AUTENTIKASI, BOOT, AKSES AKUN, IMPERSONATE, MANAJEMEN AKUN
 * PRD §5.1 (FR-AUTH-01..05)
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

CC.cariUser = function (username) {
  var u = String(username || '').trim().toLowerCase();
  return CC.semua('Users').filter(function (r) { return String(r.username).toLowerCase() === u; })[0] || null;
};
CC.sandiKuat = function (s) { s = String(s || ''); return s.length >= 8 && /\d/.test(s) && /[A-Za-z]/.test(s); };
CC.sandiAcak = function () { var s = CC.env.acak(8, 'abcdefghjkmnpqrstuvwxyz23456789'); return /\d/.test(s) && /[a-z]/.test(s) ? s : CC.sandiAcak(); };
CC.aturSandi = function (row, sandi) { var salt = CC.env.uuid(); row.salt = salt; row.hash_sandi = CC.env.hash(sandi, salt); return row; };

/* Profil "me" dari user + data induk */
CC.profilSaya = function (u) {
  var me = { id: u.id, nama: u.nama, role: u.role, roles: u.roles, sub: u.sub, ref: u.ref, imp: u.imp ? { nama: u.imp.n } : null,
    peranLabel: (CC.PERAN[u.role] || {}).label, badge: (CC.PERAN[u.role] || {}).badge };
  if (CC.PEGAWAI_ROLES.indexOf(u.role) >= 0) {
    var p = CC.mPegawai()[u.ref];
    if (p) { me.nama = p.nama || me.nama; me.nip = p.NIP; me.nuptk = p.NUPTK; me.jabatan = p.jabatan; me.foto = p.foto_id; me.kategori = p.kategori; me.tgl_lahir = p.tgl_lahir; }
    if (u.role === 'GR' && u.sub.length) me.badge = u.sub.filter(function (s) { return s !== 'GURU'; }).concat(['GURU']).join(' / ');
  } else if (u.role === 'SW') {
    var s = CC.mSiswa()[u.ref];
    if (s) { me.nama = s.nama; me.nis = s.NIS; me.nisn = s.NISN; me.kelas = CC.nKelas(s.kelas); me.id_kelas = s.kelas; me.foto = s.foto_id; me.qr = CC.qrSiswa(s); }
  } else if (u.role === 'OT') {
    me.anak = CC.anakOrtu(u).map(function (nis) { var s = CC.mSiswa()[nis] || {}; return { nis: nis, nama: s.nama || nis, kelas: CC.nKelas(s.kelas), id_kelas: s.kelas, foto: s.foto_id }; });
  }
  if (me.badge && u.role === 'WK') me.badge = 'ADMIN UTAMA (WAKASEK KURIKULUM)';
  return me;
};
/* QR kartu siswa: S.<NIS>.<hmac8> — statis, dapat dicabut dengan mengganti qr_token */
CC.qrSiswa = function (s) { return 'SMNS.' + s.NIS + '.' + CC.env.hmac('S|' + s.NIS + '|' + (s.qr_token || ''), 'QR').slice(0, 10); };
CC.bacaQrSiswa = function (kode) {
  var m = String(kode || '').trim().match(/^SMNS\.([^.]+)\.([A-Za-z0-9_-]{10})$/); if (!m) return null;
  var s = CC.mSiswa()[m[1]]; if (!s) return null;
  return CC.samaAman(CC.qrSiswa(s), m[0]) ? s : null;
};

CC.menuUntuk = function (u) {
  return CC.MENU.filter(function (m) { return CC.punya(u, m.roles, m.sub); }).map(function (m) {
    var o = { id: m.id, label: m.label, ikon: m.ikon, tag: m.tag || '', badge: m.badge || '', grup: m.grup };
    if (m.id === 'dashboard' && CC.EKSEKUTIF.indexOf(u.role) >= 0) o.label = 'Dashboard Eksekutif';
    if (m.id === 'absen' && (u.role === 'GR' || u.role === 'TU')) o.label = 'Absen & Presensi Saya';
    if (m.id === 'data-pegawai' && u.role === 'KY') o.label = 'Data Guru & Tendik';
    return o;
  });
};

CC.badgeUntuk = function (u) {
  var b = {}, n = function (arr) { return arr.length; }, rl = u.role;
  try {
    if (rl === 'WK' || rl === 'SA') b.jurnal = n(CC.semua('Jurnal_KBM').filter(function (j) { return j.status === 'Diajukan'; }));
    else if (rl === 'GR') b.jurnal = n(CC.semua('Jurnal_KBM').filter(function (j) { return j.NIP === u.ref && j.status === 'Ditolak'; }));
    if (rl === 'KS' || rl === 'SA') {
      b.skp = n(CC.semua('SKP').filter(function (s) { return s.status === 'Diajukan' || s.status === 'Dinilai'; }));
      b.inovasi = n(CC.semua('Inovasi').filter(function (s) { return s.status === 'Diajukan'; }));
      b.sp = n(CC.semua('SP').filter(function (s) { return s.status === 'Diajukan'; }));
    } else if (rl === 'GR' || rl === 'TU') {
      b.skp = n(CC.semua('SKP').filter(function (s) { return s.NIP === u.ref && s.status === 'Draft'; }));
    }
    if (['SA', 'KS', 'WK', 'TU', 'GR'].indexOf(rl) >= 0) b.siswa = rl === 'GR' ? (CC.lingkupNIS(u) || CC.siswaAktif()).length : CC.siswaAktif().length;
    if (CC.isSub(u, 'KESISWAAN')) b.sp = n(CC.semua('Poin_Rekap').filter(function (p) { return CC.num(p.total_poin) >= CC.cfgNum('BATAS_POIN') && !p.level_sp_terakhir; }));
    if (rl === 'GR') b.quran = n(CC.saringNIS(u, CC.semua('AlquranKU'), 'NIS').filter(function (a) { return a.status === 'Menunggu'; }));
    if (rl === 'SW') { var hari = CC.wib().tgl; b.quranTag = CC.semua('AlquranKU').some(function (a) { return a.NIS === u.ref && a.tanggal === hari; }) ? '' : 'Belum Tadarus'; }
    if (['SA', 'KS', 'WK', 'KY', 'PP', 'GR', 'TU'].indexOf(rl) >= 0) b.berkas = n(CC.semua('BerkasKu'));
    if (rl === 'TU' || rl === 'SA') { var g = {}; CC.semua('Pembayaran').forEach(function (p) { if (p.status === 'Menunggu') g[p.grup_bayar] = 1; }); b.infak = Object.keys(g).length; }
    if (rl === 'OT' || rl === 'SW') { var nis = rl === 'SW' ? [u.ref] : CC.anakOrtu(u); b.infak = n(CC.semua('Tagihan').filter(function (t) { return nis.indexOf(String(t.NIS)) >= 0 && (t.status === 'Belum Bayar' || t.status === 'Terlambat'); })); }
    if (rl === 'SA' || rl === 'KS' || rl === 'TU') b.ultah = CC.ultahDalam(0).length;
  } catch (e) { /* badge tidak boleh menggagalkan boot */ }
  return b;
};

CC.settingPublik = function () { var o = {}; CC.SETTING_PUBLIK.forEach(function (k) { o[k] = CC.cfg(k); }); return o; };

/* ---------- Aksi ---------- */
/* Login TIDAK memakai kunci tulis: verifikasi sandi berjalan paralel; catatan Sesi_Login & last_login di-flush singkat sesudahnya */
CC.baca('auth.login', null, function (ctx, p) {
  var uname = CC.str(p.username).toLowerCase(), kunciGagal = 'gagal_' + uname;
  if (!uname || !p.sandi) throw CC.galat('VALIDATION', 'Username dan sandi wajib diisi.', { username: !uname ? 'Wajib' : null, sandi: !p.sandi ? 'Wajib' : null });
  if (CC.env.hitung(kunciGagal, 0) >= 5) throw CC.galat('RATE_LIMIT', 'Terlalu banyak percobaan gagal. Coba lagi 15 menit lagi.');
  var user = CC.cariUser(uname), darurat = false;
  if (!user && CC.env.darurat && CC.env.darurat(uname, p.sandi)) { user = { id: 'darurat', username: 'darurat', nama: 'Akses Darurat', role: 'SA', sub_role: '', ref_id: '', status: 'aktif' }; darurat = true; }
  var cocok = darurat || (user && user.salt && CC.samaAman(CC.env.hash(p.sandi, user.salt), user.hash_sandi));
  if (!cocok) {
    CC.env.hitung(kunciGagal, 900);
    CC.env.db.append('Sesi_Login', [{ id: CC.id('LGN'), waktu: CC.wib().iso, user: uname, peran: '', hasil: 'GAGAL', ua: ctx.ua }]);
    throw CC.galat('AUTH_FAILED', 'Username atau sandi salah.');
  }
  if (String(user.status || 'aktif') !== 'aktif') throw CC.galat('AUTH_FAILED', 'Akun Anda dinonaktifkan. Hubungi Admin.');
  CC.env.reset(kunciGagal);
  var token = CC.buatToken(user);
  if (!darurat) CC.env.db.update('Users', user.id, { last_login: CC.wib().iso });
  CC.env.db.append('Sesi_Login', [{ id: CC.id('LGN'), waktu: CC.wib().iso, user: user.username, peran: CC.daftar(user.role)[0], hasil: 'OK', ua: ctx.ua }]);
  return { token: token, wajibGanti: CC.ya(user.wajib_ganti) };
}, { publik: true });

CC.baca('auth.boot', '*', function (ctx) {
  var u = ctx.u, me = CC.profilSaya(u), set = CC.settingPublik(), prof = CC.profil(), w = CC.wib();
  var hikmah = CC.semua('Hikmah').filter(function (h) { return CC.ya(h.aktif || 'YA') && (!h.sasaran || h.sasaran === 'SEMUA' || (h.sasaran === 'SISWA') === (u.role === 'SW' || u.role === 'OT')); })
    .sort(function (a, b) { return CC.num(a.urutan) - CC.num(b.urutan); }).slice(0, 8)
    .map(function (h) { return { kategori: h.kategori, sumber: h.sumber, arab: h.teks_arab, terjemah: h.terjemah, hikmah: h.hikmah }; });
  var user = CC.satu('Users', u.imp ? u.imp.u : u.id);
  return {
    me: me, menu: CC.menuUntuk(u), badge: CC.badgeUntuk(u), setting: set,
    sekolah: { nama: set.NAMA_SEKOLAH, ta: set.TA_AKTIF, semester: set.SEMESTER, alamat: prof.alamat || '', logo: prof.logo_id || '', logo_v: prof.logo_id ? (prof.logo_v || prof.logo_id) : (prof.logo_v || ''), tagline: prof.tagline || '' },
    peranTersedia: u.imp ? [u.role] : (user ? CC.daftar(user.role) : u.roles),
    wajibGanti: user ? CC.ya(user.wajib_ganti) : false,
    hikmah: hikmah, pengumuman: CC.pengumumanUntuk(u).slice(0, 3),
    server: { tgl: w.tgl, jam: w.jamd, hari: w.hari, mode: (CC.env.info || {}).mode || 'server' }
  };
});

CC.tulis('auth.gantiPeran', '*', function (ctx, p) {
  var u = ctx.u; if (u.imp) throw CC.galat('FORBIDDEN', 'Tidak dapat berganti peran saat mode impersonate.');
  var user = CC.satu('Users', u.id); if (!user) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  if (CC.daftar(user.role).indexOf(p.role) < 0) throw CC.galat('FORBIDDEN', 'Peran tersebut tidak terdaftar pada akun Anda.');
  CC.audit(ctx, 'GANTI PERAN', u.role + ' → ' + p.role);
  return { token: CC.buatToken(user, p.role) };
});

CC.tulis('auth.gantiSandi', '*', function (ctx, p) {
  var u = ctx.u; if (u.imp || u.id === 'darurat') throw CC.galat('FORBIDDEN', 'Ganti sandi tidak tersedia untuk sesi ini.');
  var user = CC.satu('Users', u.id);
  if (!user || !CC.samaAman(CC.env.hash(p.lama || '', user.salt), user.hash_sandi)) throw CC.galat('VALIDATION', 'Sandi lama salah.', { lama: 'Sandi lama salah' });
  if (!CC.sandiKuat(p.baru)) throw CC.galat('VALIDATION', 'Sandi baru minimal 8 karakter, berisi huruf dan angka.', { baru: 'Minimal 8 karakter, huruf + angka' });
  if (p.baru === p.lama) throw CC.galat('VALIDATION', 'Sandi baru harus berbeda.', { baru: 'Harus berbeda dari sandi lama' });
  var patch = CC.aturSandi({ wajib_ganti: '' }, p.baru);
  CC.env.db.update('Users', u.id, patch);
  CC.env.cabutSesi(u.id);
  CC.audit(ctx, 'GANTI SANDI', u.id);
  return { token: CC.buatToken(Object.assign({}, user, patch), u.role) };
});

CC.tulis('auth.impersonate', 'SA', function (ctx, p) {
  var t = CC.satu('Users', p.userId); if (!t) throw CC.galat('NOT_FOUND', 'Akun tujuan tidak ditemukan.');
  if (CC.daftar(t.role).indexOf('SA') >= 0) throw CC.galat('FORBIDDEN', 'Tidak dapat mengakses sesama Super Admin.');
  var peran = p.role && CC.daftar(t.role).indexOf(p.role) >= 0 ? p.role : CC.daftar(t.role)[0];
  CC.audit(ctx, 'IMPERSONATE MULAI', t.username + ' (' + peran + ')');
  return { token: CC.buatToken(t, peran, { u: ctx.u.id, n: ctx.u.nama }) };
}, { tanpaImpersonate: true });

CC.tulis('auth.akhiriImpersonate', '*', function (ctx) {
  var u = ctx.u; if (!u.imp) throw CC.galat('VALIDATION', 'Anda tidak sedang dalam mode Akses Akun.');
  var admin = u.imp.u === 'darurat' ? { id: 'darurat', username: 'darurat', nama: 'Akses Darurat', role: 'SA' } : CC.satu('Users', u.imp.u);
  if (!admin) throw CC.galat('AUTH_REQUIRED', 'Akun admin tidak ditemukan. Silakan masuk ulang.');
  CC.audit(ctx, 'IMPERSONATE SELESAI', u.nama);
  return { token: CC.buatToken(admin, 'SA') };
});

/* ---------- Manajemen akun (Super Admin) ---------- */
CC.res('akun', {
  tabel: 'Users', baca: 'SA', tulis: 'SA', sembunyi: ['hash_sandi', 'salt'], urut: 'username', prefix: 'USR',
  kolom: ['id', 'username', 'role', 'sub_role', 'ref_id', 'nama', 'status'], wajib: ['username', 'role', 'nama'],
  isi: function (ctx, row, lama) {
    if (row.username) {
      row.username = row.username.toLowerCase().replace(/\s+/g, '');
      var lain = CC.cariUser(row.username); if (lain && (!lama || lain.id !== lama.id)) throw CC.galat('VALIDATION', 'Username sudah dipakai.', { username: 'Sudah dipakai' });
    }
    if (row.role) { var bad = CC.daftar(row.role).filter(function (r) { return !CC.PERAN[r]; }); if (bad.length) throw CC.galat('VALIDATION', 'Peran tidak dikenal: ' + bad.join(', '), { role: 'Gunakan kode SA/KS/WK/KY/PP/GR/TU/SW/OT' }); row.role = CC.daftar(row.role).join(','); }
    if (row.sub_role) row.sub_role = CC.daftar(row.sub_role).map(function (s) { return s.toUpperCase(); }).join(',');
    if (!lama) { row.status = row.status || 'aktif'; row.dibuat = CC.wib().iso; row.wajib_ganti = 'YA'; ctx._sandiAwal = CC.sandiAcak(); CC.aturSandi(row, ctx._sandiAwal); }
  },
  setelah: function (ctx, row, lama, aksi) {
    if (aksi === 'tambah') row._sandiAwal = ctx._sandiAwal;
    if (lama && row && row.status && row.status !== 'aktif') CC.env.cabutSesi(lama.id);
    if (lama && row && row.role && row.role !== lama.role) CC.env.cabutSesi(lama.id);
    if (row) { delete row.hash_sandi; delete row.salt; }
  },
  bolehHapus: function (ctx, r) { return r.id !== ctx.u.id; }
});

CC.tulis('akun.resetSandi', 'SA', function (ctx, p) {
  var t = CC.satu('Users', p.id); if (!t) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  var sandi = CC.sandiAcak();
  CC.env.db.update('Users', t.id, CC.aturSandi({ wajib_ganti: 'YA' }, sandi));
  CC.env.cabutSesi(t.id);
  CC.audit(ctx, 'RESET SANDI', t.username);
  return { username: t.username, sandi: sandi };
}, { tanpaImpersonate: true });

/* Buat akun massal untuk siswa / orang tua / pegawai yang belum punya akun */
CC.tulis('akun.buatMassal', 'SA', function (ctx, p) {
  var jenis = p.jenis, hasil = [], ada = {}, users = CC.semua('Users');
  users.forEach(function (x) { ada[String(x.username).toLowerCase()] = x; });
  var buat = function (username, nama, role, sub, ref) {
    if (ada[username]) return null;
    var sandi = CC.sandiAcak(), row = CC.aturSandi({ id: CC.id('USR'), username: username, role: role, sub_role: sub || '', ref_id: ref, nama: nama, status: 'aktif', wajib_ganti: 'YA', last_login: '', dibuat: CC.wib().iso }, sandi);
    CC.env.db.insert('Users', [row]); ada[username] = row; hasil.push({ username: username, sandi: sandi, nama: nama, peran: role }); return row;
  };
  var filterKelas = p.kelas || '';
  if (jenis === 'siswa' || jenis === 'ortu') {
    CC.siswaAktif().filter(function (s) { return !filterKelas || s.kelas === filterKelas; }).forEach(function (s) {
      if (jenis === 'siswa') buat(String(s.NIS).toLowerCase(), s.nama, 'SW', '', s.NIS);
      else {
        var un = 'ortu' + String(s.NIS).toLowerCase(), row = buat(un, s.nama_ortu || ('Wali ' + s.nama), 'OT', '', s.NIS) || ada[un];
        var link = CC.semua('OrangTua_Siswa').some(function (l) { return l.id_user_ortu === row.id && String(l.NIS) === String(s.NIS); });
        if (!link) CC.env.db.insert('OrangTua_Siswa', [{ id: CC.id('OTS'), id_user_ortu: row.id, NIS: s.NIS, hubungan: 'Orang Tua' }]);
      }
    });
  } else if (jenis === 'pegawai') {
    CC.semua('Pegawai').filter(function (g) { return (g.status || 'aktif') === 'aktif'; }).forEach(function (g) {
      var role = g.kategori === 'TU' ? 'TU' : 'GR', sub = g.kategori === 'BK' ? 'BK' : (g.kategori === 'TU' ? '' : 'GURU');
      buat(String(g.NIP).toLowerCase().replace(/\s+/g, ''), g.nama, role, sub, g.NIP);
    });
  } else throw CC.galat('VALIDATION', 'Jenis harus siswa, ortu, atau pegawai.');
  CC.audit(ctx, 'BUAT AKUN MASSAL', jenis, null, { jumlah: hasil.length });
  return { dibuat: hasil.length, akun: hasil };
}, { tanpaImpersonate: true });

CC.baca('akun.daftarImpersonate', 'SA', function () {
  return CC.semua('Users').filter(function (x) { return CC.daftar(x.role).indexOf('SA') < 0 && (x.status || 'aktif') === 'aktif'; })
    .map(function (x) { return { id: x.id, username: x.username, nama: x.nama, role: x.role }; })
    .sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
});

CC.baca('audit.list', 'SA', function (ctx, p) {
  var rows = CC.env.db.ekor('Audit_Log', Math.min(CC.num(p.batas) || 300, 1000)).reverse(), q = CC.str(p.q).toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.user + ' ' + r.aksi + ' ' + r.objek).toLowerCase().indexOf(q) >= 0; });
  return rows;
});
CC.baca('login.list', 'SA', function (ctx, p) { return CC.env.db.ekor('Sesi_Login', Math.min(CC.num(p.batas) || 200, 1000)).reverse(); });
