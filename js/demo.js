/* =====================================================================
 * SIMONIKA — MODE DEMO (adaptor CC.env di peramban, tanpa server)
 * ---------------------------------------------------------------------
 * Logika bisnis yang SAMA dengan server (js/logika/*.js) dijalankan di
 * peramban dengan basis data memori (+ localStorage). Dipakai untuk:
 *   • mencoba aplikasi sebelum backend Apps Script dipasang,
 *   • uji otomatis di Node (berkas ini tidak bergantung pada DOM).
 * Semua data FIKTIF. Pesan WA/email hanya disimulasikan.
 * ===================================================================== */
(function (root) {
  var CC = root.CC, K = root.Kripto;
  var LS_KUNCI = 'simonika_demo_v3';
  var ls = (function () { try { return root.localStorage || null; } catch (e) { return null; } })();
  var S = null;                                     // keadaan demo: { t: {tabel: rows[]}, seq, buffer, rev, rahasia, berkas, sandi }
  var _jurnal = null, _nq = 0, kvMem = {}, hitMem = {};

  function acakByte(n) {
    var a = new Uint8Array(n);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(a);
    else for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
    return a;
  }
  function acak(n, huruf) {
    huruf = huruf || 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    var s = '', b = acakByte(n * 2); for (var i = 0; s.length < n; i++) { if (i >= b.length) { b = acakByte(n * 2); i = 0; } s += huruf[b[i] % huruf.length]; }
    return s;
  }
  function uuid() { var h = K.hex(Array.prototype.slice.call(acakByte(16))); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32); }
  function hashSandi(pass, salt) { var h = String(pass); for (var i = 0; i < 300; i++) h = K.b64(K.hmac(String(salt), h + salt)); return h; }
  function pk(t) { return (CC.SKEMA[t] && CC.SKEMA[t].pk) || 'id'; }
  function tab(t) { if (!CC.SKEMA[t]) throw new Error('Tabel tidak dikenal: ' + t); return S.t[t] = S.t[t] || []; }
  var idx = {};                                     // indeks pk per tabel (dibangun ulang bila panjang berubah)
  function indeks(t) {
    var rows = tab(t), x = idx[t];
    if (!x || x.n !== rows.length || x.rows !== rows) { x = idx[t] = { n: rows.length, rows: rows, m: {} }; var k = pk(t); rows.forEach(function (r, i) { x.m[String(r[k])] = i; }); }
    return x.m;
  }
  function catat(undo) { if (_jurnal) _jurnal.push(undo); }
  var simpanTertunda = null;
  function simpan() {
    if (!ls) return; clearTimeout(simpanTertunda);
    simpanTertunda = setTimeout(function () {
      try { ls.setItem(LS_KUNCI, JSON.stringify(S)); }
      catch (e) { try { var s2 = Object.assign({}, S, { berkas: {} }); ls.setItem(LS_KUNCI, JSON.stringify(s2)); } catch (x) { } }
    }, 400);
  }
  function salinBaris(r) { var o = {}; for (var k in r) o[k] = r[k]; return o; }

  var db = {
    all: function (t) { return tab(t); },
    get: function (t, id) { var i = indeks(t)[String(id)]; return i === undefined ? null : tab(t)[i]; },
    insert: function (t, rows) { var a = tab(t), n0 = a.length; rows.forEach(function (r) { a.push(r); }); catat(function () { a.length = n0; }); simpan(); },
    update: function (t, id, patch) {
      var r = db.get(t, id); if (!r) throw new Error('Baris ' + id + ' tidak ada di ' + t + '.');
      var lama = {}; Object.keys(patch).forEach(function (k) { lama[k] = r[k]; r[k] = patch[k]; });
      catat(function () { Object.keys(lama).forEach(function (k) { r[k] = lama[k]; }); }); simpan();
    },
    hapus: function (t, id) { var a = tab(t), i = indeks(t)[String(id)]; if (i === undefined) return; var r = a.splice(i, 1)[0]; idx[t] = null; catat(function () { a.splice(i, 0, r); idx[t] = null; }); simpan(); },
    append: function (t, rows) { var a = tab(t), awal = a.length + 2; db.insert(t, rows); return { awal: awal }; },
    ekor: function (t, n) { return tab(t).slice(-n); },
    rentang: function (t, awal, n) { awal = +awal; n = +n; if (!awal || !n) return []; return tab(t).slice(awal - 2, awal - 2 + n).map(function (r, i) { var o = salinBaris(r); o._baris = awal + i; return o; }); },
    cari: function (t, kolom, nilai) { var hasil = []; tab(t).forEach(function (r, i) { if (String(r[kolom]) === String(nilai)) { var o = salinBaris(r); o._baris = i + 2; hasil.push(o); } }); return hasil; },
    ubahBaris: function (t, baris, patch) { var r = tab(t)[baris - 2]; if (!r) return; var lama = {}; Object.keys(patch).forEach(function (k) { lama[k] = r[k]; r[k] = patch[k]; }); catat(function () { Object.assign(r, lama); }); simpan(); },
    jumlah: function (t) { return tab(t).length; }
  };
  function enkripsi(teks) {
    var k = S.rahasia.ENKRIPSI_KEY, iv = acak(16), pt = K.utf8(String(teks)), ks = aliran(iv, pt.length, k), ct = pt.map(function (b, i) { return b ^ ks[i]; });
    var c64 = K.b64url(ct); return 'v1.' + iv + '.' + c64 + '.' + K.hmacB64url(iv + '.' + c64, k + '|mac').slice(0, 22);
  }
  function aliran(iv, n, k) { var out = [], c = 0; while (out.length < n) { var b = K.hmac(k, iv + '|' + (c++)); for (var i = 0; i < b.length && out.length < n; i++) out.push(b[i]); } return out; }
  function dekripsi(s) {
    var p = String(s || '').split('.'); if (p.length !== 4 || p[0] !== 'v1') return '';
    var k = S.rahasia.ENKRIPSI_KEY; if (!CC.samaAman(K.hmacB64url(p[1] + '.' + p[2], k + '|mac').slice(0, 22), p[3])) return '';
    var ct = K.dariB64(p[2]), ks = aliran(p[1], ct.length, k); return K.dariUtf8(ct.map(function (b, i) { return b ^ ks[i]; }));
  }

  var env = {
    __demo: true,
    info: { mode: 'demo', versi: 'demo' },
    db: db,
    now: function () { return new Date(Date.now() + (Demo.geserWaktu || 0)); },
    uuid: uuid, acak: acak,
    hmac: function (teks, nama) { var k = nama === 'SESSION' ? 'SESSION_SECRET' : nama === 'QR' ? 'QR_SECRET' : nama; return K.hmacB64url(teks, S.rahasia[k] || (S.rahasia[k] = acak(48))); },
    hmacKunci: function (teks, kunci) { return K.hmacB64url(teks, kunci); },
    hash: hashSandi,
    b64e: function (s) { return K.b64url(K.utf8(s)); },
    b64d: function (s) { return K.dariUtf8(K.dariB64(s)); },
    lock: function (fn) {
      if (_jurnal) return fn();
      _jurnal = [];
      try { var r = fn(); _jurnal = null; return r; }
      catch (e) { var j = _jurnal; _jurnal = null; for (var i = j.length - 1; i >= 0; i--) { try { j[i](); } catch (x) { } } idx = {}; simpan(); throw e; }
    },
    seq: function (nama) { S.seq[nama] = (S.seq[nama] || 0) + 1; simpan(); return S.seq[nama]; },
    kv: { get: function (k) { var e = kvMem[k]; return e && e.x > Date.now() ? e.v : null; }, put: function (k, v, ttl) { kvMem[k] = { v: v, x: Date.now() + (ttl || 21600) * 1000 }; } },
    buffer: { get: function (k) { return S.buffer[k] ? JSON.parse(JSON.stringify(S.buffer[k])) : null; }, put: function (k, v) { S.buffer[k] = JSON.parse(JSON.stringify(v)); simpan(); }, hapus: function (k) { delete S.buffer[k]; simpan(); } },
    hitung: function (k, ttl) { var e = hitMem[k]; var n = e && e.x > Date.now() ? e.n : 0; if (ttl > 0) { n++; hitMem[k] = { n: n, x: Date.now() + ttl * 1000 }; } return n; },
    reset: function (k) { delete hitMem[k]; },
    darurat: function () { return false; },
    cabutSesi: function (uid) { S.rev[uid] = Date.now(); simpan(); },
    revokedSejak: function (uid) { return S.rev[uid] || 0; },
    enkripsi: enkripsi, dekripsi: dekripsi,
    drive: {
      simpan: function (data, nama, mime, folder) { var id = 'demo-' + acak(20); S.berkas[id] = { nama: nama, mime: mime, folder: folder, data: String(data).replace(/^data:[^,]*,/, ''), ukuran: Math.floor(String(data).length * 3 / 4) }; simpan(); return id; },
      sesiUnggah: function () { return 'demo:video'; },   // peramban menyimpan video ke IndexedDB (DemoVideo) sebagai ganti Drive
      bagikan: function () { },
      info: function (id) { var b = S.berkas[id]; return b ? { nama: b.nama, mime: b.mime, folder: b.folder, ukuran: b.ukuran } : null; },
      ambil: function (id) { return (S.berkas[id] || {}).data || ''; }
    },
    nq: function (n) { _nq += n; },
    prosesAntrean: function (n) {
      var kirim = 0, w = CC.wib();
      env.lock(function () {
        tab('Notifikasi_Queue').filter(function (r) { return r.status === 'Antri'; }).slice(0, n || 15).forEach(function (r) {
          db.update('Notifikasi_Queue', r.id, { status: 'Terkirim', percobaan: 1, respon: 'Simulasi mode demo (tidak benar-benar dikirim)', dikirim: w.iso }); kirim++;
          if (r.blast_id) { var b = db.get('BlastWA', r.blast_id); if (b) { var t = CC.num(b.terkirim) + 1, p = { terkirim: t }; if (t + CC.num(b.gagal) >= CC.num(b.total)) { p.status = 'Selesai'; p.selesai = w.iso; } db.update('BlastWA', b.id, p); } }
        });
      });
      return { dikirim: kirim, gagal: 0, sisa: tab('Notifikasi_Queue').filter(function (r) { return r.status === 'Antri'; }).length };
    },
    cekWA: function (list) { var o = {}; list.forEach(function (n) { o[n] = !/0$/.test(n); }); return o; },
    rahasiaStatus: function () {
      var f = S.rahasia.FONNTE_TOKEN || '';
      return { FONNTE_TOKEN: { ada: !!f, samaran: f ? (f.length <= 8 ? '••••••' : f.slice(0, 4) + '••••••' + f.slice(-3)) : '' }, SESSION_SECRET: { ada: true }, QR_SECRET: { ada: true }, ENKRIPSI_KEY: { ada: true }, AKSES_DARURAT: { ada: false, user: '', terkunci: false } };
    },
    simpanRahasia: function (k, v) { if (k !== 'FONNTE_TOKEN') throw CC.galat('FORBIDDEN', 'Kunci rahasia tidak diizinkan.'); if (v === '') delete S.rahasia[k]; else S.rahasia[k] = v; simpan(); },
    bersihkanCache: function () { kvMem = {}; },
    infoSistem: function () {
      return { versi: 'demo', zonaWaktu: 'Asia/Jakarta', database: { INTI: '(memori peramban)', KINERJA: '(memori peramban)', KESISWAAN: '(memori peramban)', ANTIBULLYING: '(memori peramban)' },
        tabel: Object.keys(CC.SKEMA).map(function (t) { return { tabel: t, db: CC.SKEMA[t].db, baris: tab(t).length, log: !!CC.SKEMA[t].log }; }), pemicu: ['(mode demo: tidak ada pemicu)'], kuotaEmail: 0, propsKunci: 0, propsKB: 0, keepWarm: 'off', drive: '' };
    },
    backup: function (label) { return { folder: 'demo', berkas: [{ db: 'SEMUA', id: 'demo-backup-' + label }] }; },
    arsipkan: function (tables, label) {
      S.arsip = S.arsip || {}; var a = S.arsip[label] = {}, hasil = [];
      tables.forEach(function (t) { a[t] = tab(t).length; hasil.push({ tabel: t, baris: tab(t).length }); var lama = S.t[t]; S.t[t] = []; catat(function () { S.t[t] = lama; }); });
      idx = {}; simpan(); return { id: 'demo-arsip', url: '', tabel: hasil };
    }
  };

  /* ---------- muat / buat data ---------- */
  function buatBaru() {
    S = { t: {}, seq: {}, buffer: {}, rev: {}, berkas: {}, rahasia: { SESSION_SECRET: acak(48), QR_SECRET: acak(48), ENKRIPSI_KEY: acak(48) }, dibuat: Date.now() };
    CC.env = env;
    var awal = CC.barisAwal(); Object.keys(awal).forEach(function (t) { S.t[t] = awal[t]; });
    var c = CC.contohData({ sandi: Demo.SANDI });
    Object.keys(c.data).forEach(function (t) { S.t[t] = (S.t[t] || []).concat(c.data[t]); });
    S.seq['KW_' + CC.wib().tgl.slice(0, 4)] = 400; S.seq['SP_' + CC.wib().tgl.slice(0, 4)] = 1;
    idx = {}; simpan();
  }
  function pasang() {
    if (S) { CC.env = env; return; }
    CC.env = env;
    try { var raw = ls && ls.getItem(LS_KUNCI); if (raw) { S = JSON.parse(raw); if (!S || !S.t || !S.t.Users) S = null; } } catch (e) { S = null; }
    if (!S) buatBaru();
  }

  /* ---------- tiruan doPost (batch, _sesudah, ms/v/t/nq) ---------- */
  function jalankan(req) { var r = CC.handle(req); return JSON.parse(JSON.stringify(r)); }
  function post(req) {
    pasang(); _nq = 0;
    var t0 = Date.now(), res;
    req = JSON.parse(JSON.stringify(req)); req.ua = 'demo';
    try {
      if (req.action === 'batch') {
        res = { ok: true, data: ((req.payload || {}).calls || []).slice(0, 10).map(function (c) {
          var a = CC.A[c.action]; if (!a || a.tulis) return { ok: false, error: { code: 'VALIDATION', message: 'Batch hanya untuk aksi baca.' } };
          return jalankan({ action: c.action, token: req.token, payload: c.payload || {}, ua: 'demo' });
        }) };
      } else {
        var p = req.payload || {}, ses = p._sesudah; delete p._sesudah; delete p._fresh;
        res = jalankan(req);
        if (res.ok && ses) {
          var tok = res.tokenBaru || (res.data && res.data.token) || req.token;
          res.sesudah = ses.slice(0, 6).map(function (c) { var a = CC.A[c[0]]; if (!a || a.tulis) return { ok: false, error: { code: 'VALIDATION', message: '_sesudah hanya untuk aksi baca.' } }; return jalankan({ action: c[0], token: tok, payload: c[1] || {}, ua: 'demo' }); });
        }
      }
    } catch (e) { res = { ok: false, error: { code: e.code || 'SERVER', message: e.message } }; }
    res.ms = Date.now() - t0; res.v = 'demo'; res.t = env.now().getTime(); if (_nq) res.nq = _nq;
    return res;
  }

  var Demo = root.Demo = {
    SANDI: 'demo1234',
    geserWaktu: 0,
    pasang: pasang,
    post: post,
    /* panggilan asinkron dengan latensi buatan (meniru jaringan nyata ±0,1 dtk) */
    kirim: function (req, latensi) {
      return new Promise(function (ok) { setTimeout(function () { ok(post(req)); }, latensi == null ? 84 + Math.random() * 56 : latensi); });
    },
    reset: function () { if (ls) ls.removeItem(LS_KUNCI); S = null; kvMem = {}; hitMem = {}; idx = {}; pasang(); },
    keadaan: function () { return S; },
    akunContoh: [
      ['admin', 'Super Admin'], ['kepsek', 'Kepala Sekolah'], ['wakakur', 'Wakasek Kurikulum'], ['yayasan', 'Ketua Yayasan'], ['pengawas', 'Pengawas Provinsi'],
      ['guru', 'Guru & Wali Kelas'], ['bk', 'Guru BK'], ['kesiswaan', 'Guru Kesiswaan'], ['tu', 'Tata Usaha'], ['bendahara', 'Bendahara (TU)'], ['siswa', 'Siswa'], ['ortu', 'Orang Tua']
    ]
  };

  /* Video demo: berkas tetap di peramban ini (IndexedDB), tidak dikirim ke mana pun */
  root.DemoVideo = {
    _db: null,
    buka: function () {
      var self = this;
      if (self._db) return self._db;
      self._db = new Promise(function (ok, gagal) {
        if (!root.indexedDB) return gagal(new Error('Peramban tidak mendukung penyimpanan video lokal.'));
        var r = root.indexedDB.open('simonika_demo_video', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('v'); };
        r.onsuccess = function () { ok(r.result); }; r.onerror = function () { gagal(r.error || new Error('Penyimpanan lokal ditolak.')); };
      });
      return self._db;
    },
    /* simpan berkas → id ala Drive; progres disimulasikan agar alurnya sama dengan unggah sungguhan */
    simpan: function (f, progres) {
      var id = 'demo-vid-' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36) + 'x0000000000';
      id = id.slice(0, 32);
      return this.buka().then(function (db) {
        return new Promise(function (ok, gagal) {
          var n = 0, t = setInterval(function () { n = Math.min(95, n + 19); if (progres) progres(Math.round(f.size * n / 100), f.size); }, 70);
          var tx = db.transaction('v', 'readwrite'); tx.objectStore('v').put({ blob: f, nama: f.name, mime: f.type }, id);
          tx.oncomplete = function () { setTimeout(function () { clearInterval(t); if (progres) progres(f.size, f.size); ok(id); }, 380); };
          tx.onerror = tx.onabort = function () { clearInterval(t); gagal(new Error('Ruang penyimpanan peramban penuh. Coba video yang lebih kecil.')); };
        });
      });
    },
    url: function (id) {
      return this.buka().then(function (db) {
        return new Promise(function (ok) { var r = db.transaction('v').objectStore('v').get(id); r.onsuccess = function () { ok(r.result && r.result.blob ? URL.createObjectURL(r.result.blob) : ''); }; r.onerror = function () { ok(''); }; });
      }, function () { return ''; });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
