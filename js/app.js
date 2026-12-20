/* =====================================================================
 * SIMONIKA Terpadu — kerangka aplikasi: layar masuk, shell, boot, publik
 * ===================================================================== */
var BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';
var NAV_BAWAH = {
  SW: [['dashboard', 'Beranda', 'home'], ['scan', 'Scan QR', 'qr'], ['kelas-belajar', 'Belajar', 'play']],
  OT: [['dashboard', 'Beranda', 'home'], ['infak', 'Infak', 'wallet'], ['presensi-siswa', 'Presensi', 'calendar']],
  GR: [['dashboard', 'Beranda', 'home'], ['absen', 'Absen', 'pin'], ['jurnal', 'KBM', 'book']],
  TU: [['dashboard', 'Beranda', 'home'], ['absen', 'Absen', 'pin'], ['scan', 'Scan', 'qr']],
  X: [['dashboard', 'Beranda', 'home'], ['absen', 'Absen', 'pin'], ['jurnal', 'KBM', 'book']]
};
function appUrl() { var u = Sesi.setting ? Sesi.setting('APP_URL', '') : ''; return (u || (location.origin + location.pathname)).replace(/#.*$/, ''); }

var Shell = {
  pasang: function () {
    var b = Sesi.boot, me = b.me, sk = b.sekolah || {};
    $('#app').innerHTML =
      '<header class="atas"><b>' + ik('graduation', 'k') + ' Dikdasmen Muhammadiyah</b><span class="arab">' + BISMILLAH + '</span></header>' +
      '<aside class="samping" aria-label="Menu utama"><div class="merek"><span class="lambang' + (Logo.ada() ? ' kustom' : '') + '" data-logo>' + Logo.html() + '</span><div><b>SIMONIKA <i>ISLAMI</i></b><small>' + esc(sk.nama || 'SMA Muhammadiyah') + '</small></div></div>' +
      '<nav class="nav" id="nav"></nav><div class="versi-nav"><span>' + (MODE_DEMO ? 'Mode Demo' : 'v' + esc(API.versiServer || '1.0')) + '</span><span>TA ' + esc(sk.ta || '') + '</span></div></aside>' +
      '<div class="tirai" onclick="document.body.classList.remove(\'laci-buka\')"></div>' +
      '<div class="utama">' + (me.imp ? '<div class="pita-imp">' + ik('alert', 'k') + '<span>Mode impersonate: Anda melihat sebagai <b>' + esc(me.nama) + '</b> (' + esc(me.peranLabel) + '). Semua tindakan tercatat atas nama Super Admin ' + esc(me.imp.n || '') + '.</span><button onclick="Shell.akhiriImp()">Kembali ke Admin</button></div>' : '') +
      (MODE_DEMO ? '<div class="pita-luring" style="background:var(--biru-lembut);color:var(--biru)">Mode demo · data fiktif tersimpan di peramban ini · tidak ada pesan WA yang benar-benar dikirim</div>' : '') +
      '<div class="kepala"><button class="tbl-ikon hp-saja" onclick="document.body.classList.add(\'laci-buka\')" aria-label="Buka menu">' + ik('menu') + '</button>' +
      '<div class="judul"><div class="sub" id="sub-judul"></div><h1 id="judul">Memuat…</h1></div>' +
      '<span class="lencana-peran" title="' + esc(me.peranLabel) + '">' + esc(me.badge || me.peranLabel) + '</span>' +
      '<button class="btn kecil sembunyi-hp" onclick="Shell.aksesAkun()">' + ik('swap', 'k') + ' Akses Akun</button>' +
      '<button class="tbl-ikon" onclick="Shell.sinkron(this)" title="Sinkron Spreadsheet" aria-label="Sinkron Spreadsheet">' + ik('sync') + '</button>' +
      '<button class="tbl-ikon" onclick="Shell.tema()" title="Mode terang/gelap" aria-label="Ganti tema">' + ik(document.documentElement.dataset.tema === 'gelap' ? 'sun' : 'moon') + '</button>' +
      '<button class="tbl-ikon" onclick="Shell.keluar()" title="Keluar" aria-label="Keluar" style="color:var(--merah)">' + ik('logout') + '</button></div>' +
      '<div class="pita-luring tersembunyi" id="luring">' + ik('alert', 'k') + ' Koneksi ke server terputus. Data yang tampil mungkin belum terbaru.</div>' +
      '<main class="konten" id="konten"></main></div>' +
      '<nav class="bawah" id="bawah" aria-label="Navigasi bawah"></nav>';
    this.gambarMenu();
  },
  gambarMenu: function () {
    var b = Sesi.boot, badge = b.badge || {}, grup = { utama: [], akun: [] };
    (b.menu || []).forEach(function (m) { (grup[m.grup] || grup.utama).push(m); });
    var item = function (m) {
      var v = m.badge ? badge[m.badge] : null, pil = '';
      if (m.badge === 'quran' && badge.quranTag) pil = '<span class="pil merah">' + esc(badge.quranTag) + '</span>';
      else if (v != null && v !== '' && v !== 0) pil = '<span class="pil' + (m.badge === 'ultah' || m.badge === 'sp' ? ' merah' : '') + '">' + esc(v) + '</span>';
      else if (m.tag) pil = '<span class="pil tag">' + esc(m.tag) + '</span>';
      return '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + ik(m.ikon) + '<span class="lbl">' + esc(m.label) + '</span>' + pil + '</a>';
    };
    $('#nav').innerHTML = '<h6>Menu Utama</h6>' + grup.utama.map(item).join('') + (grup.akun.length ? '<h6>Akun & Sistem</h6>' + grup.akun.map(item).join('') : '');
    var r = Sesi.me.role, nb = (NAV_BAWAH[r] || NAV_BAWAH.X).filter(function (x) { return Router.boleh(x[0]); });
    $('#bawah').innerHTML = nb.map(function (x) { return '<a href="#/' + x[0] + '" data-menu="' + x[0] + '">' + ik(x[2]) + '<span>' + x[1] + '</span></a>'; }).join('') + '<a href="#/menu" data-menu="menu">' + ik('grid') + '<span>Menu</span></a>';
    this.aktifkan(Router.saatIni);
  },
  aktifkan: function (id) { $$('[data-menu]').forEach(function (a) { a.classList.toggle('aktif', a.dataset.menu === id); }); var a = $('#nav [data-menu="' + id + '"]'); if (a && a.scrollIntoViewIfNeeded) a.scrollIntoViewIfNeeded(); },
  judul: function (j, s) { var h = $('#judul'); if (h) h.textContent = j; var sb = $('#sub-judul'); if (sb) sb.textContent = s || ((Sesi.boot.sekolah || {}).nama || '') + ' • TA ' + ((Sesi.boot.sekolah || {}).ta || ''); document.title = j + ' · SIMONIKA'; },
  luring: function (ya) { var l = $('#luring'); if (l) l.classList.toggle('tersembunyi', !ya); },
  tema: function () { var g = document.documentElement.dataset.tema !== 'gelap'; document.documentElement.dataset.tema = g ? 'gelap' : ''; try { localStorage.setItem('simonika_tema', g ? 'gelap' : 'terang'); } catch (e) { } var m = $('meta[name=theme-color]'); if (m) m.content = g ? '#0d1814' : '#0A2E22'; Shell.pasang(); Router.render(Router.saatIni, Router.q, { diam: true }); },
  keluar: function () { UI.konfirmasi('Keluar dari SIMONIKA?', { ok: 'Keluar' }).then(function (y) { if (y) Sesi.keluar(); }); },
  sinkron: function (btn) {
    var bisa = Sesi.punya('SA KS WK TU');
    btn.disabled = true; btn.innerHTML = '<span class="putar" style="width:18px;height:18px"></span>';
    var pulih = function () { btn.disabled = false; btn.innerHTML = ik('sync'); };
    (bisa ? T('sistem.sinkron', {}) : Promise.resolve()).then(function () { Data.hapusSemua(); return Sesi.muatBoot(); }).then(function () { Shell.gambarMenu(); Router.muatUlang(); UI.toast('Data tersinkron dengan spreadsheet.', 'sukses'); }, UI.galat).then(pulih);
  },
  akhiriImp: function () { T('auth.akhiriImpersonate', {}).then(function (r) { return Sesi.gantiToken(r.token, 'Kembali ke akun Super Admin.'); }, UI.galat); },
  aksesAkun: function () {
    var b = Sesi.boot, me = b.me, peran = b.peranTersedia || [];
    var m = UI.modal({ judul: 'Akses Akun', isi:
      '<div class="baris" style="margin-bottom:14px">' + avatar(me.nama, me.foto, 'sedang') + '<div><b>' + esc(me.nama) + '</b><div class="kecil redup">' + esc(me.peranLabel) + (me.sub && me.sub.length ? ' · ' + esc(me.sub.join(', ')) : '') + '</div></div></div>' +
      (peran.length > 1 ? '<div class="lbl-bidang">Ganti peran aktif</div><div class="baris" style="margin-bottom:14px">' + peran.map(function (p) { return '<button class="chip' + (p === me.role ? ' on' : '') + '" data-peran="' + p + '">' + esc((CC_PERAN[p] || {}).label || p) + '</button>'; }).join('') + '</div>' : '') +
      (me.role === 'SA' && !me.imp ? '<div class="lbl-bidang">Impersonate (masuk sebagai pengguna lain — tercatat di audit)</div><div class="cari" style="max-width:none">' + ik('search', 'k') + '<input class="masukan" id="cari-imp" placeholder="Ketik nama / username…"></div><div id="hasil-imp" style="max-height:260px;overflow:auto;margin-top:8px"></div><hr class="pemisah">' : '') +
      (me.imp ? '<button class="btn merah blok" onclick="Shell.akhiriImp()">' + ik('arrowL') + ' Kembali ke akun Super Admin</button><hr class="pemisah">' : '') +
      '<div class="baris"><a class="btn" href="#/profil-saya" data-tutup>' + ik('user', 'k') + ' Profil & Kartu ID</a><button class="btn" id="btn-sandi">' + ik('lock', 'k') + ' Ganti Sandi</button></div>' });
    $$('[data-peran]', m.el).forEach(function (bt) { bt.onclick = function () { if (bt.dataset.peran === me.role) return; UI.sibuk(bt, T('auth.gantiPeran', { role: bt.dataset.peran })).then(function (r) { m.tutup(); return Sesi.gantiToken(r.token, 'Peran aktif: ' + bt.textContent); }, UI.galat); }; });
    $('#btn-sandi', m.el).onclick = function () { m.tutup(); Shell.gantiSandi(); };
    var ci = $('#cari-imp', m.el);
    if (ci) Q('akun.daftarImpersonate', {}).then(function (daftar) {
      var gambar = function () { var q = ci.value.toLowerCase(); $('#hasil-imp', m.el).innerHTML = daftar.filter(function (u) { return !q || (u.nama + ' ' + u.username).toLowerCase().indexOf(q) >= 0; }).slice(0, 40).map(function (u) { return '<div class="item-daftar">' + avatar(u.nama) + '<div class="isi-lebar"><b>' + esc(u.nama) + '</b><div class="mini redup">' + esc(u.username) + ' · ' + esc(u.role) + '</div></div><button class="btn kecil" data-imp="' + esc(u.id) + '" data-r="' + esc(u.role) + '">Masuk</button></div>'; }).join('') || kosong('Tidak ditemukan', 'search'); };
      ci.oninput = debounce(gambar, 120); gambar();
      $('#hasil-imp', m.el).onclick = function (e) { var t = e.target.closest('[data-imp]'); if (!t) return; UI.sibuk(t, T('auth.impersonate', { userId: t.dataset.imp, role: t.dataset.r })).then(function (r) { m.tutup(); return Sesi.gantiToken(r.token, 'Impersonate aktif.'); }, UI.galat); };
    });
  },
  gantiSandi: function (wajib) {
    UI.formModal({ judul: wajib ? 'Ganti Sandi (wajib)' : 'Ganti Sandi', lebar: 'sempit', tombol: 'Simpan Sandi', sukses: 'Sandi diperbarui.',
      atas: wajib ? '<div class="info emas" style="margin-bottom:14px">' + ik('lock') + '<span>Demi keamanan, ganti sandi awal sebelum melanjutkan.</span></div>' : '',
      bidang: [{ k: 'lama', label: 'Sandi saat ini', tipe: 'sandi', wajib: true, penuh: true }, { k: 'baru', label: 'Sandi baru (min. 8 karakter, huruf & angka)', tipe: 'sandi', wajib: true, penuh: true }, { k: 'ulang', label: 'Ulangi sandi baru', tipe: 'sandi', wajib: true, penuh: true }],
      simpan: function (d) { if (d.baru !== d.ulang) throw new ApiError('VALIDATION', 'Ulangan sandi tidak sama.', { ulang: 'Tidak sama' }); return T('auth.gantiSandi', { lama: d.lama, baru: d.baru }).then(function (r) { if (r && r.token) Sesi.simpan(r.token, null); return Sesi.muatBoot(); }); },
      setelah: function () { } });
  }
};
var CC_PERAN = { SA: { label: 'Super Admin' }, KS: { label: 'Kepala Sekolah' }, WK: { label: 'Wakasek Kurikulum' }, KY: { label: 'Ketua Yayasan' }, PP: { label: 'Pengawas Provinsi' }, GR: { label: 'Guru' }, TU: { label: 'Tata Usaha' }, SW: { label: 'Siswa' }, OT: { label: 'Orang Tua / Wali' } };

/* ---------- aplikasi: boot & layar masuk ---------- */
var Aplikasi = {
  siap: false,
  mulai: function () {
    try { if ((localStorage.getItem('simonika_tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : '')) === 'gelap') document.documentElement.dataset.tema = 'gelap'; } catch (e) { }
    var siap = MODE_DEMO ? muatSkrip('js/logika.bundle.js').then(function () { return muatSkrip('js/demo.js'); }).then(function () { Demo.pasang(); }) : Promise.resolve();
    window.addEventListener('hashchange', function () { Router.tampilkan(); });
    return siap.then(function () {
      var r = Router.urai();
      if (Publik[r.id]) { Aplikasi.tutupAwal(); return Publik[r.id](r.q); }
      if (r.id === 'scan' && r.q.s && r.q.t) Aplikasi.tundaScan = r.q;
      var punyaSesi = Sesi.muat(), bootLama = punyaSesi && Sesi.bootTersimpan();
      if (punyaSesi && bootLama) {                         // F5: 0 menunggu — gambar dari boot tersimpan, segarkan diam-diam
        Sesi.terapkanBoot(bootLama); Data.pulihkanSesi(); Aplikasi.masukShell();
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b) !== hashData(bootLama)) { Sesi.terapkanBoot(b); Shell.gambarMenu(); } }, function () { });
        return;
      }
      if (punyaSesi) return Sesi.muatBoot().then(function () { Aplikasi.masukShell(); }, function (er) { if (er.code !== 'AUTH_REQUIRED') { Aplikasi.layarMasuk(er.message); } });
      Aplikasi.layarMasuk();
    }).catch(function (er) { Aplikasi.tutupAwal(); $('#app').innerHTML = '<div class="kartu" style="max-width:520px;margin:15vh auto">' + kosong('Gagal memulai aplikasi: ' + er.message, 'alert') + '</div>'; });
  },
  tutupAwal: function () { var a = $('#awal'); if (a) { a.style.opacity = '0'; setTimeout(function () { a.remove(); }, 300); } },
  masukShell: function () {
    this.tutupAwal(); Shell.pasang(); this.siap = true;
    var r = Router.urai();
    if (!r.id || r.id === 'login' || Publik[r.id] || (r.id === 'scan' && r.q.s)) location.replace(r.id === 'scan' ? '#/scan' : '#/dashboard');
    Router.saatIni = null; Router.tampilkan(true);
    if (Sesi.boot.wajibGanti) setTimeout(function () { Shell.gantiSandi(true); }, 400);
    Polling.mulai();
    setTimeout(Aplikasi.prefetchPeran, 1200);
    var tunda = Aplikasi.tundaScan; if (tunda) { Aplikasi.tundaScan = null; setTimeout(function () { ScanTautan(tunda); }, 300); }
  },
  prefetchPeran: function () {
    if (!Sesi.boot) return;
    Data.prefetch((Sesi.boot.menu || []).slice(1, 5).reduce(function (a, m) { var d = Halaman[m.id]; return d && d.muat ? a.concat(d.muat({}, true)) : a; }, []));
  },
  layarMasuk: function (pesan) {
    this.tutupAwal(); Polling.henti(); document.title = 'Masuk · SIMONIKA Terpadu';
    API.hangatkan('masuk'); Logo.cekAwal();
    var fitur = [['finger', 'Presensi GPS & QR dinamis'], ['book', 'Jurnal KBM & validasi'], ['shieldCheck', 'Anti-bullying anonim'], ['wallet', 'Infak & kwitansi QR'], ['moon', "Al-Qur'anku harian"], ['chart', 'Dashboard eksekutif']];
    $('#app').innerHTML = '<div class="masuk"><section class="masuk-kiri"><div><div class="baris" style="gap:12px"><span class="merek" style="padding:0;border:0"><span class="lambang' + (Logo.ada() ? ' kustom' : '') + '" data-logo>' + Logo.html() + '</span></span><div><b style="font:900 18px var(--f-judul)">SIMONIKA <span style="color:var(--emas-1)">Terpadu</span></b><div class="kecil" style="color:#b9cdc3">SMA Muhammadiyah Pangandaran</div></div></div>' +
      '<div class="arab" style="margin-top:34px">' + BISMILLAH + '</div><h1>Sistem Monitoring <span>Kinerja, Akademik, Administrasi</span> & Kesiswaan Islami</h1><p style="color:#c9d8d0;max-width:520px">Satu pintu untuk presensi, jurnal mengajar, kinerja guru, kedisiplinan, anti-bullying, dan infak — rapi, aman, dan amanah.</p>' +
      '<div class="fitur-masuk">' + fitur.map(function (f) { return '<div>' + ik(f[0]) + f[1] + '</div>'; }).join('') + '</div></div><div class="kecil" style="color:#8fa69a;position:relative;z-index:1">© ' + new Date().getFullYear() + ' Majelis Dikdasmen Muhammadiyah · Fastabiqul Khairat</div></section>' +
      '<section class="masuk-kanan"><div class="kartu-masuk"><div class="kartu"><h2>Assalamu\'alaikum 👋</h2><p class="redup">Masuk dengan akun yang diberikan sekolah.</p>' +
      (pesan ? '<div class="info emas" style="margin:10px 0">' + ik('info') + '<span>' + esc(pesan) + '</span></div>' : '') +
      '<form id="form-masuk" novalidate class="kolom" style="margin-top:14px"><div class="bidang" data-k="username"><label for="u">Username / NIS / NIP</label><input id="u" name="username" autocomplete="username" autocapitalize="off" required><div class="galat"></div></div>' +
      '<div class="bidang" data-k="sandi"><label for="p">Kata sandi</label><div style="position:relative"><input id="p" name="sandi" type="password" autocomplete="current-password" required><button type="button" class="btn hantu kecil" id="lihat-sandi" style="position:absolute;right:4px;top:5px" aria-label="Tampilkan sandi">' + ik('eye', 'k') + '</button></div><div class="galat"></div></div>' +
      '<button class="btn emas blok" type="submit" style="min-height:46px">' + ik('arrowR') + ' Masuk</button></form>' +
      '<div class="baris antara kecil" style="margin-top:14px"><a href="#/verifikasi">Verifikasi dokumen (SP/Kwitansi)</a><span class="redup">Lupa sandi? Hubungi admin TU.</span></div></div>' +
      (MODE_DEMO ? '<div class="kartu" style="margin-top:14px"><div class="pita-demo">' + ik('info', 'k') + ' <b>Mode Demo</b> — backend belum dihubungkan. Semua akun contoh memakai sandi <b class="mono">demo1234</b>. Klik untuk masuk:</div><div class="akun-demo">' +
        Demo.akunContoh.map(function (a) { return '<button data-u="' + a[0] + '" title="' + esc(a[1]) + '">' + esc(a[1]) + '</button>'; }).join('') + '</div><button class="btn kecil hantu" style="margin-top:8px" id="reset-demo">' + ik('refresh', 'k') + ' Reset data demo</button></div>' : '') +
      '</div></section></div>';
    var f = $('#form-masuk');
    $('#lihat-sandi').onclick = function () { var p = $('#p'); p.type = p.type === 'password' ? 'text' : 'password'; };
    f.onsubmit = function (e) {
      e.preventDefault(); if (!UI.cekWajib(f)) return;
      var d = UI.bacaForm(f);
      UI.sibuk($('button[type=submit]', f), Sesi.masuk(d.username, d.sandi)).then(function () { Aplikasi.masukShell(); }, function (er) { UI.tampilGalat(f, er.code === 'AUTH_FAILED' ? { message: er.message, fields: { sandi: er.message } } : er); });
    };
    if (MODE_DEMO) {
      $$('.akun-demo button').forEach(function (b) { b.onclick = function () { $('#u').value = b.dataset.u; $('#p').value = Demo.SANDI; f.requestSubmit ? f.requestSubmit() : f.onsubmit(new Event('submit')); }; });
      $('#reset-demo').onclick = function () { UI.konfirmasi('Kembalikan semua data demo ke kondisi awal?').then(function (y) { if (y) { Demo.reset(); UI.toast('Data demo direset.', 'sukses'); } }); };
    }
  }
};

/* ---------- polling adaptif: hanya saat tab terlihat (badge & pengumuman) ---------- */
var Polling = {
  t: null, aktifTerakhir: Date.now(),
  mulai: function () {
    var self = this; this.henti();
    ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { self.aktifTerakhir = Date.now(); }, { passive: true }); });
    var putar = function () {
      var jeda = Date.now() - self.aktifTerakhir > 120000 ? 180000 : 60000;
      self.t = setTimeout(function () {
        if (document.visibilityState === 'visible' && Sesi.boot) API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b.badge) !== hashData(Sesi.boot.badge) || hashData(b.menu) !== hashData(Sesi.boot.menu)) { Sesi.terapkanBoot(b); Shell.gambarMenu(); } else Sesi.terapkanBoot(b); }, function () { });
        putar();
      }, jeda);
    };
    putar();
  },
  henti: function () { clearTimeout(this.t); }
};

/* ---------- prefetch niat: kursor/jari mendekati tautan menu ---------- */
(function () {
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return;
      var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Halaman[id];
      if (!d || !d.muat || !Router.boleh(id) || Date.now() - (niat[id] || 0) < 30000) return;
      niat[id] = Date.now(); Data.prefetch(d.muat({}, true), true);
    }, { passive: true });
  });
})();

/* ---------- halaman publik (tanpa login): verifikasi SP & kwitansi, tautan scan sesi ---------- */
Publik.verifikasi = function (q) {
  var kode = q.sp || q.kw || q.k || '', jenis = q.sp ? 'sp' : (q.kw ? 'kw' : (q.jenis || 'kw'));
  document.title = 'Verifikasi Dokumen · SIMONIKA';
  $('#app').innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;padding:20px;background:var(--hijau-tua) var(--pola)"><div class="kartu" style="width:100%;max-width:480px"><div class="baris" style="margin-bottom:12px"><span class="ik-kotak">' + ik('shieldCheck') + '</span><div><h3>Verifikasi Keaslian Dokumen</h3><div class="kecil redup">Surat Perjanjian & Kwitansi Infak — SIMONIKA Terpadu</div></div></div>' +
    '<form id="fv" class="kolom"><select class="masukan" name="jenis"><option value="kw"' + (jenis === 'kw' ? ' selected' : '') + '>Kwitansi Infak</option><option value="sp"' + (jenis === 'sp' ? ' selected' : '') + '>Surat Perjanjian (SP)</option></select><input class="masukan mono" name="kode" placeholder="Kode verifikasi (dari QR)" value="' + esc(kode) + '"><button class="btn emas">' + ik('search') + ' Periksa</button></form><div id="hv" style="margin-top:14px"></div>' +
    '<div class="tengah" style="margin-top:12px"><a href="#/" class="kecil">← Kembali ke halaman masuk</a></div></div></div>';
  var periksa = function () {
    var d = UI.bacaForm($('#fv')); if (!d.kode) return;
    $('#hv').innerHTML = '<div class="tengah"><span class="putar"></span></div>';
    API.panggil(d.jenis === 'sp' ? 'sp.verifikasi' : 'kwitansi.verifikasi', { kode: d.kode }).then(function (r) {
      if (!r.valid) { $('#hv').innerHTML = '<div class="hasil-scan gagal">' + ik('xCircle') + '<div class="tebal">TIDAK VALID</div><div class="kecil">Kode tidak dikenali atau dokumen telah diubah. Hubungi sekolah.</div></div>'; return; }
      var baris = d.jenis === 'sp' ? [['Nomor', r.nomor], ['Tingkat', 'SP-' + r.tingkat], ['Tanggal', r.tanggal], ['Siswa', r.siswa], ['Disetujui', r.penyetuju], ['Sekolah', r.sekolah]] : [['No. Kwitansi', r.no_kwitansi], ['Tanggal', r.tanggal], ['Siswa', r.siswa], ['Total', r.total], ['Sekolah', r.sekolah]];
      $('#hv').innerHTML = '<div class="hasil-scan ok">' + ik('checkCircle') + '<div class="tebal">DOKUMEN ASLI</div><div class="kecil">Tercatat resmi di SIMONIKA Terpadu</div></div><table class="t" style="margin-top:10px">' + baris.map(function (b) { return '<tr><td class="redup">' + b[0] + '</td><td><b>' + esc(b[1]) + '</b></td></tr>'; }).join('') + '</table>';
    }, function (er) { $('#hv').innerHTML = '<div class="info merah">' + esc(er.message) + '</div>'; });
  };
  $('#fv').onsubmit = function (e) { e.preventDefault(); periksa(); };
  if (kode) periksa();
};
/* QR sesi KBM dipindai kamera bawaan HP → membuka tautan #/scan?s=..&t=.. */
function ScanTautan(q) {
  if (!Sesi.boot) { Aplikasi.tundaScan = q; return; }
  location.replace('#/scan');
  var tampil = function (ok, pesan) { UI.modal({ judul: 'Presensi KBM', lebar: 'sempit', isi: '<div class="hasil-scan ' + (ok ? 'ok' : 'gagal') + '">' + ik(ok ? 'checkCircle' : 'xCircle') + '<div class="tebal">' + esc(pesan) + '</div></div>' }); };
  if (!Sesi.punya('SW')) return tampil(false, 'Tautan ini untuk presensi siswa. Masuk dengan akun siswa.');
  Presensi.kirimScanSesi(q.s, q.t).then(function (r) { tampil(true, r.pesan); }, function (er) { tampil(false, er.message); });
}

/* ---------- PWA: service worker & pasang aplikasi ---------- */
var Pasang = { e: null };
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); Pasang.e = e; });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !CFG.TANPA_SW) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
}
document.addEventListener('DOMContentLoaded', function () { Aplikasi.mulai(); });
