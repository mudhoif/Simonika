/* =====================================================================
 * SIMONIKA — Presensi: absen pegawai (GPS + QR lokasi), scan QR (siswa:
 * QR sesi KBM · guru/TU: kartu siswa di gerbang), presensi siswa KBM
 * ===================================================================== */
var Presensi = {
  /* posisi perangkat; di mode demo disimulasikan di area sekolah agar alur bisa dicoba dari mana saja */
  posisi: function () {
    if (MODE_DEMO) {
      var l = (window.CC && CC.lokasiAktif && CC.lokasiAktif()[0]) || { lat: -7.6866, lng: 108.65 };
      return jeda(250).then(function () { return { lat: +l.lat + (Math.random() - 0.5) * 0.0006 + 0.0000137, lng: +l.lng + (Math.random() - 0.5) * 0.0006 + 0.0000291, akurasi: 9 + Math.round(Math.random() * 12), simulasi: true }; });
    }
    return GPS.ambil();
  },
  /* tautan QR sesi: …#/scan?s=<id_sesi>&t=<token> */
  uraiQrSesi: function (kode) {
    var m = String(kode || '').match(/[?&]s=([^&#]+)&t=([^&#]+)/); if (m) return { s: decodeURIComponent(m[1]), t: decodeURIComponent(m[2]) };
    m = String(kode || '').match(/^SMKS\.([^.]+)\.([A-Za-z0-9_-]+)$/); return m ? { s: m[1], t: m[2] } : null;
  },
  kirimScanSesi: function (s, t) {
    return Presensi.posisi().then(function (pos) {
      return T('kbm.scanSesi', { s: s, t: t, dev: sidikPerangkat(), lat: pos.lat, lng: pos.lng, akurasi: pos.akurasi });
    });
  },
  peta: function (lok, pos, jarak) {
    if (!lok) return '<div class="peta-lok">' + kosong('Lokasi sekolah belum diatur admin.', 'map') + '</div>';
    var skala = 70 / Math.max(lok.radius || 100, jarak || 0, 30);                     // radius → 70 px (dari pusat)
    var s = '<div class="peta-lok" aria-label="Peta posisi terhadap area sekolah"><div class="radius" style="left:50%;top:50%;width:' + (lok.radius * skala * 2) + 'px;height:' + (lok.radius * skala * 2) + 'px"></div><span class="pin-s" style="left:50%;top:50%">' + ik('masjid') + '</span>';
    if (pos) {
      var dy = (pos.lat - lok.lat) * 111320, dx = (pos.lng - lok.lng) * 111320 * Math.cos(lok.lat * Math.PI / 180);
      s += '<span class="pin-u" style="left:calc(50% + ' + Math.round(dx * skala) + 'px);top:calc(50% - ' + Math.round(dy * skala) + 'px)" title="Posisi Anda">' + ik('pin') + '</span>';
    }
    return s + '<div class="mini" style="position:absolute;left:10px;bottom:8px;background:var(--kartu);padding:3px 8px;border-radius:8px">' + esc(lok.nama) + ' · radius ' + lok.radius + ' m</div></div>';
  }
};

/* ---------- ABSEN & PRESENSI SAYA (pegawai) ---------- */
/* tab dijaga per peran: URL dari sesi lain tidak memicu FORBIDDEN */
function tabAbsen(q) { var t = q.tab || 'saya'; if (t === 'rekap' && !Sesi.punya('SA KS WK KY PP TU')) return 'saya'; if (t === 'lokasi' && !Sesi.punya('SA TU')) return 'saya'; return t; }
Router.daftar('absen', {
  judul: 'Absen & Presensi Saya', kerangka: 'dashboard',
  muat: function (q) {
    var t = tabAbsen(q);
    if (t === 'rekap') return [['absen.rekap', q.dari ? { dari: q.dari, sampai: q.sampai || q.dari } : {}]];
    if (t === 'lokasi') return [['res.list', { r: 'lokasi' }], ['lokasi.qr', {}]];
    return [['absen.status', {}]];
  },
  render: function (ctx) {
    var q = ctx.q, t = tabAbsen(q), rekap = Sesi.punya('SA KS WK KY PP TU'), atur = Sesi.punya('SA TU');
    var tab = rekap || atur ? UI.tab([['saya', 'Presensi Saya', 'finger']].concat(rekap ? [['rekap', 'Rekap Pegawai', 'users']] : []).concat(atur ? [['lokasi', 'Lokasi & QR', 'map']] : []), t) : '';
    ctx.aksi('tab', function (d) { Router.ke('absen', { tab: d.v === 'saya' ? '' : d.v }); });
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (t === 'rekap') return Absen.rekap(ctx, tab, h[0]);
      if (t === 'lokasi') return Absen.lokasi(ctx, tab, h[0], h[1]);
      Absen.saya(ctx, tab, h[0]);
    });
  }
});
var Absen = {
  saya: function (ctx, tab, st) {
    var r = st.rekaman, lok = st.lokasi[0], masuk = r && r.jam_masuk, pulang = r && r.jam_pulang, izin = r && /izin|sakit|dinas/i.test(r.status);
    var tahap = izin ? 'izin' : !masuk ? 'masuk' : !pulang ? 'pulang' : 'selesai';
    ctx.el.innerHTML = tab + (st.punyaNIP ? '' : '<div class="info merah" style="margin-bottom:14px">' + ik('alert') + '<span>Akun Anda belum terhubung ke data pegawai (NIP). Hubungi TU / Super Admin.</span></div>') +
      '<div class="grid g84"><div class="kartu"><div class="kartu-kepala"><h3>' + ik('pin') + 'Presensi Hari Ini</h3><span class="lencana biru"><span class="titik-live"></span> ' + esc(st.hari) + ', ' + F.tgl(st.tgl) + '</span></div>' +
      '<div class="grid g2"><div id="peta">' + Presensi.peta(lok, r && r.lat_masuk ? { lat: r.lat_masuk, lng: r.lng_masuk } : null, r && r.jarak_m) + '</div>' +
      '<div class="kolom" style="gap:12px"><div class="baris" style="gap:14px"><span class="ik-kotak ' + (tahap === 'selesai' ? '' : 'emas') + '" style="width:54px;height:54px">' + ik(tahap === 'selesai' ? 'checkCircle' : 'clock') + '</span><div><div class="kecil redup">Jam server (WIB)</div><b style="font:900 30px var(--f-judul)" id="jam-live">' + esc(String(st.jam).slice(0, 5)) + '</b></div></div>' +
      '<table class="t"><tr><td class="redup">Masuk</td><td><b>' + (masuk ? F.jam(r.jam_masuk) : '–') + '</b> ' + (masuk ? lencana(r.status === 'Tepat' ? 'Tepat Waktu' : r.status) : '<span class="mini redup">batas ' + esc(st.jamMasuk) + '</span>') + '</td></tr><tr><td class="redup">Pulang</td><td><b>' + (pulang ? F.jam(r.jam_pulang) : '–') + '</b> <span class="mini redup">min. ' + esc(st.jamPulangMin) + '</span></td></tr>' +
      (r && r.jarak_m !== '' && r.jarak_m != null ? '<tr><td class="redup">Jarak</td><td>' + r.jarak_m + ' m · ' + esc(r.metode) + '</td></tr>' : '') + (izin ? '<tr><td class="redup">Status</td><td>' + lencana(r.status) + ' ' + esc(r.keterangan || '') + '</td></tr>' : '') + '</table>' +
      (tahap === 'masuk' ? '<button class="btn emas blok" style="min-height:52px;font-size:16px" data-aksi="masuk">' + ik('finger') + ' Absen Masuk Sekarang</button>' : tahap === 'pulang' ? '<button class="btn hijau blok" style="min-height:52px;font-size:16px" data-aksi="pulang">' + ik('logout') + ' Absen Pulang</button>' : '<div class="info hijau">' + ik('checkCircle') + '<span>' + (izin ? 'Hari ini tercatat ' + esc(r.status) + '.' : 'Presensi hari ini lengkap. Jazakumullah khairan.') + '</span></div>') +
      (tahap === 'masuk' ? '<button class="btn hantu kecil" data-aksi="izin">' + ik('file', 'k') + ' Ajukan izin / sakit / dinas</button>' : '') +
      '<div class="mini redup">' + (st.wajibQr ? ik('qr', 'k') + ' Wajib memindai <b>QR Lokasi</b> + GPS. ' : ik('pin', 'k') + ' Validasi GPS radius sekolah. ') + 'Akurasi GPS maks. ' + st.toleransi + ' m.' + (MODE_DEMO ? ' <b>Mode demo: posisi disimulasikan di area sekolah.</b>' : '') + '</div></div></div><div id="hasil-absen" style="margin-top:12px"></div></div>' +
      Hikmah.html(Sesi.boot.hikmah, Sesi.me.nama) + '</div>' +
      '<div class="kartu" style="margin-top:18px"><div class="kartu-kepala"><h3>' + ik('calendar') + 'Riwayat 10 Hari Terakhir</h3><a class="kecil" href="#/absen?tab=rekap">' + (Sesi.punya('SA KS WK KY PP TU') ? 'Rekap semua pegawai' : '') + '</a></div>' + Dasbor.riwayat(st.riwayat || []) + '</div>';
    ctx.nanti(function () { Hikmah.pasang(ctx.el, Sesi.boot.hikmah, ctx); });
    var hasil = function (ok, pesan) { var e = $('#hasil-absen', ctx.el); if (e) e.innerHTML = '<div class="info ' + (ok ? 'hijau' : 'merah') + '">' + ik(ok ? 'checkCircle' : 'alert') + '<span>' + esc(pesan) + '</span></div>'; };
    var kirim = function (aksi, btn) {
      var jalan = function (qr) {
        return UI.sibuk(btn, Presensi.posisi().then(function (pos) {
          var e = $('#peta', ctx.el); if (e) e.innerHTML = Presensi.peta(lok, pos, lok ? GPS.jarak(pos.lat, pos.lng, lok.lat, lok.lng) : 0);
          if (pos.akurasi > st.toleransi * 3) throw new ApiError('LOKASI', 'Akurasi GPS terlalu rendah (' + pos.akurasi + ' m). Pindah ke area terbuka lalu coba lagi.');
          return TS(aksi, { lat: pos.lat, lng: pos.lng, akurasi: pos.akurasi, qr: qr || '' }, ctx);
        })).then(function (res) { UI.toast(res.pesan, 'sukses'); Router.muatUlang(); }, function (er) { hasil(false, er.message); UI.galat(er); });
      };
      if (st.wajibQr && aksi === 'absen.masuk') {
        Pemindai.buka({ judul: 'Pindai QR Lokasi', petunjuk: 'Pindai QR Lokasi yang terpasang di sekolah.', contoh: 'SMNL.…', saatKode: function (kode) { if (!/^SMNL\./.test(kode)) return { ok: false, pesan: 'Bukan QR Lokasi SIMONIKA.' }; setTimeout(function () { jalan(kode); }, 50); return { ok: true, pesan: 'QR Lokasi terbaca. Memeriksa GPS…', tutup: true }; } });
      } else jalan('');
    };
    ctx.aksi('masuk', function (d, b) { kirim('absen.masuk', b); });
    ctx.aksi('pulang', function (d, b) {
      var j = String(st.jam).slice(0, 5); if (j < st.jamPulangMin) UI.konfirmasi('Sekarang ' + j + ', sebelum jam pulang minimal (' + st.jamPulangMin + '). Tetap absen pulang? Akan tercatat <b>pulang awal</b>.', { ok: 'Tetap pulang' }).then(function (y) { if (y) kirim('absen.pulang', b); });
      else kirim('absen.pulang', b);
    });
    ctx.aksi('izin', function () {
      UI.formModal({ judul: 'Ajukan Izin / Sakit / Dinas', sukses: 'Pengajuan tercatat.', nilai: { jenis: 'Izin', mulai: st.tgl, selesai: st.tgl },
        bidang: [{ k: 'jenis', label: 'Jenis', tipe: 'pilih', kosong: false, opsi: ['Izin', 'Sakit', 'Dinas'], wajib: true }, { k: 'mulai', label: 'Mulai', tipe: 'tanggal', wajib: true }, { k: 'selesai', label: 'Sampai', tipe: 'tanggal' },
          { k: 'keterangan', label: 'Keterangan', tipe: 'area', baris: 2, wajib: true }, { k: 'lampiran', label: 'Lampiran (surat dokter / surat tugas)', tipe: 'berkas', terima: 'image/*,application/pdf' }],
        simpan: function (d) { return TS('absen.izin', d, ctx); } });
    });
  },
  rekap: function (ctx, tab, rows) {
    var q = ctx.q, hari = F.hariIni(), dari = q.dari || hari, sampai = q.sampai || dari, koreksi = Sesi.punya('SA TU');
    var n = { Tepat: 0, Terlambat: 0, Izin: 0, Belum: 0 }; rows.forEach(function (r) { if (r.status === 'Tepat') n.Tepat++; else if (r.status === 'Terlambat') n.Terlambat++; else if (/izin|sakit|dinas/i.test(r.status)) n.Izin++; else if (!r.jam_masuk) n.Belum++; });
    ctx.el.innerHTML = tab + '<div class="kartu rapat" style="padding:14px 18px;margin-bottom:16px"><form class="baris" id="f-rentang"><label class="kecil redup">Dari</label><input type="date" class="masukan" name="dari" value="' + esc(dari) + '" style="width:auto"><label class="kecil redup">sampai</label><input type="date" class="masukan" name="sampai" value="' + esc(sampai) + '" style="width:auto"><button class="btn kecil">' + ik('filter', 'k') + ' Terapkan</button><button type="button" class="btn kecil hantu" data-aksi="hari-ini">Hari ini</button></form></div>' +
      '<div class="grid g4" style="margin-bottom:16px">' + kpi({ t: 'Tepat Waktu', n: n.Tepat, ikon: 'checkCircle' }) + kpi({ t: 'Terlambat', n: n.Terlambat, ikon: 'clock', warna: 'merah' }) + kpi({ t: 'Izin / Sakit / Dinas', n: n.Izin, ikon: 'file', warna: 'emas' }) + kpi({ t: 'Belum Konfirmasi', n: n.Belum, ikon: 'alert', warna: 'ungu' }) + '</div><div id="t-rekap"></div>';
    $('#f-rentang', ctx.el).onsubmit = function (e) { e.preventDefault(); var d = UI.bacaForm(this); Router.ke('absen', { tab: 'rekap', dari: d.dari, sampai: d.sampai }); };
    ctx.aksi('hari-ini', function () { Router.ke('absen', { tab: 'rekap' }); });
    Tabel.buat($('#t-rekap', ctx.el), {
      judul: 'Rekap Presensi Pegawai', ikon: 'users', data: rows, st: ctx.st.rekap = ctx.st.rekap || {}, kunci: 'NIP', ekspor: { nama: 'Rekap Presensi Pegawai', sub: dari + ' s.d. ' + sampai },
      kolom: [{ k: 'tanggal', label: 'Tanggal', fmt: function (v) { return F.hari(v) + ', ' + F.tgl(v); } }, { k: '_nama', label: 'Pegawai', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v) + '<div><b>' + esc(v) + '</b><small>' + esc(r.NIP) + '</small></div></div>'; } },
        { k: '_kategori', label: 'Kategori' }, { k: 'jam_masuk', label: 'Masuk', fmt: F.jam }, { k: 'jam_pulang', label: 'Pulang', fmt: F.jam }, { k: 'jarak_m', label: 'Jarak (m)', angka: true }, { k: 'metode', label: 'Metode' },
        { k: 'status', label: 'Status', fmt: function (v, r) { return lencana(v === 'Tepat' ? 'Tepat Waktu' : v) + (r.anomali ? ' <span title="' + esc(r.anomali) + '" style="color:var(--merah)">' + ik('alert', 'k') + '</span>' : ''); } }],
      filter: [{ k: 'status', label: 'Status' }, { k: '_kategori', label: 'Kategori' }],
      aksi: koreksi ? function (r) { return '<button class="btn kecil" data-koreksi="' + esc(r.NIP + '|' + r.tanggal) + '">' + ik('edit', 'k') + ' Koreksi</button>'; } : null
    });
    ctx.on('click', '[data-koreksi]', function (e, b) {
      var k = b.dataset.koreksi.split('|'), r = rows.find(function (x) { return x.NIP === k[0] && x.tanggal === k[1]; }) || {};
      UI.formModal({ judul: 'Koreksi Presensi · ' + (r._nama || k[0]), sukses: 'Koreksi tersimpan & tercatat di audit.', nilai: { status: r.status === 'Belum Konfirmasi' ? 'Tepat' : r.status, jam_masuk: r.jam_masuk, jam_pulang: r.jam_pulang },
        bidang: [{ k: 'status', label: 'Status', tipe: 'pilih', kosong: false, opsi: ['Tepat', 'Terlambat', 'Izin', 'Sakit', 'Dinas', 'Alpa'] }, { k: 'jam_masuk', label: 'Jam masuk', tipe: 'jam' }, { k: 'jam_pulang', label: 'Jam pulang', tipe: 'jam' }, { k: 'alasan', label: 'Alasan koreksi', tipe: 'area', baris: 2, wajib: true }],
        simpan: function (d) { return TS('absen.koreksi', Object.assign({ NIP: k[0], tanggal: k[1] }, d), ctx); } });
    });
  },
  lokasi: function (ctx, tab, rows, qr) {
    var sa = Sesi.punya('SA');
    ctx.el.innerHTML = tab + '<div class="info" style="margin-bottom:16px">' + ik('info') + '<span>Titik lokasi menentukan radius absen GPS. Cetak <b>QR Lokasi</b> dan tempel di sekolah bila pengaturan <i>WAJIB_QR_LOKASI</i> aktif. Rotasi QR membuat cetakan lama tidak berlaku.</span></div><div id="t-lok"></div><div class="grid g3" style="margin-top:16px">' +
      qr.map(function (l) { return '<div class="kartu tengah"><b>' + esc(l.nama) + '</b><div class="mini redup">versi QR ' + esc(l.versi) + '</div><div class="qr-besar" style="width:200px;margin:12px auto">' + QR.svg(l.kode) + '</div><div class="baris" style="justify-content:center"><button class="btn kecil" data-cetak-lok="' + esc(l.id) + '">' + ik('print', 'k') + ' Cetak</button>' + (sa ? '<button class="btn kecil merah" data-rotasi="' + esc(l.id) + '">' + ik('refresh', 'k') + ' Rotasi</button>' : '') + '</div></div>'; }).join('') + '</div>';
    Sumber.tabel($('#t-lok', ctx.el), ctx, rows, {
      r: 'lokasi', judul: 'Titik Lokasi Absen', ikon: 'map', tulis: sa, satuan: 'Lokasi', labelHapus: 'nama',
      kolom: [{ k: 'nama', label: 'Nama lokasi', fmt: function (v) { return '<b>' + esc(v) + '</b>'; } }, { k: 'lat', label: 'Latitude', kelas: 'mono' }, { k: 'lng', label: 'Longitude', kelas: 'mono' }, { k: 'radius_m', label: 'Radius (m)', angka: true }, { k: 'aktif', label: 'Aktif', fmt: function (v) { return lencana(v || 'YA'); } }],
      nilaiBaru: { radius_m: Sesi.setting('RADIUS_DEFAULT', 100), aktif: 'YA' },
      bidang: [{ k: 'nama', label: 'Nama lokasi', wajib: true, penuh: true }, { k: 'lat', label: 'Latitude', wajib: true, ph: '-7.6866' }, { k: 'lng', label: 'Longitude', wajib: true, ph: '108.65' }, { k: 'radius_m', label: 'Radius (meter)', tipe: 'angka', min: 20, max: 2000 },
        { k: 'aktif', label: 'Aktif', tipe: 'pilih', kosong: false, opsi: ['YA', 'TIDAK'] }, { tipe: 'html', html: '<button type="button" class="btn kecil" id="pakai-gps">' + ik('pin', 'k') + ' Isi dari GPS perangkat ini</button>' }]
    });
    ctx.on('click', '[data-cetak-lok]', function (e, b) { var l = qr.find(function (x) { return x.id === b.dataset.cetakLok; }); Cetak.buka('QR Lokasi ' + l.nama, Cetak.kop() + '<div class="tengah" style="margin-top:30px"><h1 style="font-size:26px">QR PRESENSI PEGAWAI</h1><h2 style="margin:6px 0 20px;color:#52665E">' + esc(l.nama) + '</h2><div style="width:120mm;margin:auto">' + QR.svg(l.kode) + '</div><p style="font-size:15px;margin-top:16px">Pindai melalui menu <b>Absen</b> di aplikasi SIMONIKA. Versi ' + esc(l.versi) + '</p></div>'); });
    ctx.on('click', '[data-rotasi]', function (e, b) { UI.konfirmasi('Rotasi QR lokasi ini? QR yang sudah dicetak <b>tidak berlaku lagi</b>.', { bahaya: true, ok: 'Rotasi' }).then(function (y) { if (y) UI.sibuk(b, TS('lokasi.rotasiQr', { id: b.dataset.rotasi }, ctx)).then(function () { UI.toast('QR lokasi dirotasi. Cetak ulang.', 'sukses'); Router.muatUlang(); }, UI.galat); }); });
  }
};

/* tombol "Isi dari GPS" di formulir lokasi (satu pendengar global) */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('#pakai-gps'); if (!b) return; var f = b.closest('form');
  UI.sibuk(b, Presensi.posisi()).then(function (p) { $('[name=lat]', f).value = p.lat.toFixed(7); $('[name=lng]', f).value = p.lng.toFixed(7); UI.toast('Koordinat terisi (akurasi ' + p.akurasi + ' m).'); }, UI.galat);
});

/* ---------- SCAN QR ---------- */
Router.daftar('scan', {
  judul: 'Scan QR',
  sub: function () { return Sesi.punya('SW') ? 'Presensi KBM dengan QR dinamis di layar guru' : 'Presensi kedatangan siswa · scan kartu QR'; },
  muat: function (q) { if (!Sesi.me) return []; if (Sesi.me.role === 'SW') return [['hadir.siswa', {}]]; var p = {}; if (q.kelas) p.kelas = q.kelas; return [['harian.list', p]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (Sesi.punya('SW')) return Scan.siswa(ctx, h[0]);
      Scan.gerbang(ctx, h[0]);
    });
  }
});
var Scan = {
  siswa: function (ctx, d) {
    var t = d.total || {};
    ctx.el.innerHTML = '<div class="grid g84"><div class="kartu tengah" style="padding:28px"><span class="ik-kotak emas" style="width:72px;height:72px;margin:0 auto">' + ik('qr') + '</span><h2 style="margin:14px 0 6px">Presensi Sesi KBM</h2><p class="redup" style="max-width:460px;margin:0 auto 18px">Pindai QR dinamis yang ditampilkan guru di kelas. QR berganti tiap ' + esc(Sesi.setting('QR_SESI_DETIK', 60)) + ' detik, jadi foto QR dari teman tidak berlaku. Pastikan GPS aktif & berada di sekolah.</p>' +
      '<button class="btn emas" style="min-height:54px;font-size:17px;padding:0 28px" data-aksi="pindai">' + ik('camera') + ' Buka Kamera & Pindai</button><div id="hasil-sesi" style="margin-top:16px"></div>' +
      '<div class="mini redup" style="margin-top:14px">Bisa juga memindai langsung dengan kamera bawaan HP — tautan akan membuka aplikasi ini.</div></div>' +
      '<div class="kartu"><div class="kartu-kepala"><h3>' + ik('calendar') + 'Kehadiran KBM Saya</h3></div><div class="baris" style="gap:18px">' + Grafik.cincin(t.persen, { ukuran: 96 }) + '<div class="kolom" style="gap:4px"><span>Hadir <b>' + (t.H || 0) + '</b> · Izin <b>' + (t.I || 0) + '</b> · Sakit <b>' + (t.S || 0) + '</b></span><span>Alpa <b style="color:var(--merah)">' + (t.A || 0) + '</b> dari ' + (t.sesi || 0) + ' sesi</span><span class="kecil redup">Datang sekolah ' + (t.datang || 0) + '× · terlambat ' + (t.terlambat || 0) + '×</span></div></div>' +
      '<hr class="pemisah"><a class="btn blok" href="#/profil-saya">' + ik('idcard', 'k') + ' Tampilkan Kartu QR Saya</a></div></div>';
    ctx.aksi('pindai', function () {
      Pemindai.buka({ judul: 'Pindai QR Sesi KBM', petunjuk: 'Arahkan kamera ke QR di layar guru.', contoh: 'Tempel tautan QR sesi',
        saatKode: function (kode) {
          var x = Presensi.uraiQrSesi(kode); if (!x) return { ok: false, pesan: 'Bukan QR sesi KBM SIMONIKA.' };
          return Presensi.kirimScanSesi(x.s, x.t).then(function (r) { var e = $('#hasil-sesi', ctx.el); if (e) e.innerHTML = '<div class="hasil-scan ok">' + ik('checkCircle') + '<div class="tebal">' + esc(r.pesan) + '</div></div>'; return { ok: true, pesan: r.pesan, tutup: true }; });
        } });
    });
  },
  gerbang: function (ctx, rows) {
    var q = ctx.q, n = { datang: 0, telat: 0, belum: 0 };
    rows.forEach(function (r) { if (/belum/i.test(r.status)) n.belum++; else { n.datang++; if (/terlambat/i.test(r.status)) n.telat++; } });
    var manual = Sesi.punya('SA TU');
    ctx.el.innerHTML = '<div class="grid g84"><div class="kartu"><div class="kartu-kepala"><h3>' + ik('qr') + 'Presensi Kedatangan Siswa</h3><span class="lencana biru"><span class="titik-live"></span> ' + F.tgl(F.hariIni(), true) + '</span></div>' +
      '<p class="redup" style="margin-top:0">Pindai <b>Kartu QR Pelajar</b> di gerbang / kelas. Jam masuk siswa: <b>' + esc(Sesi.setting('JAM_MASUK_SISWA', '07:00')) + '</b>. Hasil langsung tercatat dan siswa yang tidak datang dapat dikirimi notifikasi WA ke orang tua.</p>' +
      '<div class="baris"><button class="btn emas" style="min-height:50px" data-aksi="pindai">' + ik('camera') + ' Mulai Scan Kartu</button>' + (manual ? '<button class="btn" data-aksi="manual">' + ik('edit', 'k') + ' Catat manual (NIS)</button>' : '') + (Router.boleh('absen') ? '<a class="btn hantu" href="#/absen">' + ik('pin', 'k') + ' Absen saya</a>' : '') + '</div><div id="hasil-gerbang" style="margin-top:14px"></div></div>' +
      '<div class="grid g2" style="align-content:start">' + kpi({ t: 'Sudah Datang', n: n.datang, ikon: 'checkCircle' }) + kpi({ t: 'Terlambat', n: n.telat, ikon: 'clock', warna: 'merah' }) + kpi({ t: 'Belum Datang', n: n.belum, ikon: 'alert', warna: 'emas' }) + kpi({ t: 'Persentase', n: F.persen(rows.length ? n.datang / rows.length * 100 : 0), ikon: 'chart', warna: 'biru' }) + '</div></div><div id="t-harian" style="margin-top:18px"></div>';
    Tabel.buat($('#t-harian', ctx.el), {
      judul: 'Daftar Kedatangan Hari Ini', ikon: 'users', data: rows, st: ctx.st.harian = ctx.st.harian || {}, kunci: 'NIS', ekspor: { nama: 'Presensi Harian Siswa ' + F.hariIni() }, urutAwal: ['jam', -1],
      kolom: [{ k: 'nama', label: 'Siswa', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v) + '<div><b>' + esc(v) + '</b><small>NIS ' + esc(r.NIS) + '</small></div></div>'; } }, { k: 'kelas', label: 'Kelas' }, { k: 'jam', label: 'Jam datang', fmt: F.jam }, { k: 'status', label: 'Status', fmt: function (v) { return lencana(v, /belum/i.test(v) ? 'emas' : ''); } }],
      filter: [{ k: 'kelas', label: 'Kelas' }, { k: 'status', label: 'Status' }]
    });
    var tampil = function (r, gagal) { var e = $('#hasil-gerbang', ctx.el); if (e) e.innerHTML = '<div class="hasil-scan ' + (gagal ? 'gagal' : 'ok') + '">' + ik(gagal ? 'xCircle' : r.duplikat ? 'info' : 'checkCircle') + '<div class="tebal">' + esc(gagal ? r : r.pesan) + '</div></div>'; };
    var berubah = false;
    ctx.aksi('pindai', function () {
      Pemindai.buka({ judul: 'Scan Kartu QR Siswa', petunjuk: 'Pindai kartu satu per satu. Jeda otomatis 3 detik untuk kartu yang sama.', contoh: 'SMNS.… atau NIS',
        saatKode: function (kode) { return T('harian.scan', /^SMNS\./.test(kode) ? { kode: kode } : { NIS: kode }).then(function (r) { berubah = true; tampil(r); return { ok: !r.duplikat, pesan: r.pesan, sub: r.siswa ? r.siswa.kelas : '' }; }); },
        saatTutup: function () { if (berubah) Router.muatUlang(); } });
    });
    ctx.aksi('manual', function () {
      UI.konfirmasi('Catat kedatangan siswa secara manual.', { judul: 'Catat Manual', ok: 'Catat', input: { label: 'NIS siswa', wajib: true } }).then(function (nis) {
        if (nis) TS('harian.scan', { NIS: nis }, ctx).then(function (r) { tampil(r); UI.toast(r.pesan, 'sukses'); Router.muatUlang(); }, function (er) { tampil(er.message, true); });
      });
    });
  }
};

/* ---------- PRESENSI SISWA KBM ---------- */
Router.daftar('presensi-siswa', {
  judul: 'Presensi Siswa KBM', kerangka: 'tabel',
  muat: function (q) {
    var r = Sesi.me ? Sesi.me.role : '';
    if (r === 'SW' || r === 'OT') return [['hadir.siswa', q.NIS ? { NIS: q.NIS } : {}]];
    var a = [['hadir.kelas', q.bulan ? { bulan: q.bulan } : {}]];
    if (q.kelas) a.push(['res.list', { r: 'siswa', f: { kelas: q.kelas } }]);
    return a;
  },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (Sesi.punya('SW OT')) return PresensiSiswa.pribadi(ctx, h[0]);
      PresensiSiswa.kelas(ctx, h[0], h[1]);
    });
  }
});
var PresensiSiswa = {
  pribadi: function (ctx, d, dalamModal) {
    var t = d.total, anak = Sesi.me.role === 'OT' ? (Sesi.me.anak || []) : [];
    var s = (anak.length > 1 && !dalamModal ? '<div class="baris" style="margin-bottom:14px">' + anak.map(function (a) { return '<button class="chip' + (a.nis === d.siswa.NIS ? ' on' : '') + '" onclick="Router.ke(\'presensi-siswa\',{NIS:\'' + esc(a.nis) + '\'})">' + esc(a.nama) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="grid g4">' + kpi({ t: 'Persentase Hadir', n: F.persen(t.persen), k: d.siswa.nama + ' · ' + d.siswa.kelas, ikon: 'checkCircle', warna: t.persen < 80 ? 'merah' : '' }) + kpi({ t: 'Hadir', n: t.H, k: 'dari ' + t.sesi + ' sesi KBM', ikon: 'calendar', warna: 'biru' }) + kpi({ t: 'Izin / Sakit', n: (t.I + t.S), k: 'I ' + t.I + ' · S ' + t.S, ikon: 'file', warna: 'emas' }) + kpi({ t: 'Alpa', n: t.A, k: 'datang ' + t.datang + '× · terlambat ' + t.terlambat + '×', ikon: 'xCircle', warna: t.A ? 'merah' : 'ungu' }) + '</div>' +
      '<div class="grid g2" style="margin-top:18px">' + kartu('Kehadiran per Mapel', Grafik.horizontal(d.mapel.map(function (m) { return { l: m.mapel, v: m.persen, w: m.persen < 75 ? '#c5221f' : m.persen < 90 ? '#F2A81D' : '#1B5E3F' }; }), { maks: 100, fmt: function (v) { return v + '%'; } }), { ikon: 'book' }) +
      kartu('Rekap per Bulan', '<table class="t"><thead><tr><th>Bulan</th><th class="angka">H</th><th class="angka">I</th><th class="angka">S</th><th class="angka">A</th><th class="angka">Sesi</th></tr></thead><tbody>' + d.bulan.map(function (b) { return '<tr><td>' + esc(b.label) + '</td><td class="angka">' + b.H + '</td><td class="angka">' + b.I + '</td><td class="angka">' + b.S + '</td><td class="angka" style="color:var(--merah)">' + b.A + '</td><td class="angka">' + b.sesi + '</td></tr>'; }).join('') + '</tbody></table>', { ikon: 'calendar' }) + '</div>';
    if (dalamModal) return s; ctx.el.innerHTML = s;
  },
  kelas: function (ctx, kelas, siswa) {
    var q = ctx.q, bulan = q.bulan || F.hariIni().slice(0, 7);
    ctx.el.innerHTML = '<div class="kartu rapat" style="padding:14px 18px;margin-bottom:16px"><form class="baris" id="f-bln"><label class="kecil redup">Bulan</label><input type="month" class="masukan" name="bulan" value="' + esc(bulan) + '" style="width:auto"><button class="btn kecil">' + ik('filter', 'k') + ' Tampilkan</button>' + (q.kelas ? '<a class="btn kecil hantu" href="#/presensi-siswa' + (q.bulan ? '?bulan=' + q.bulan : '') + '">' + ik('arrowL', 'k') + ' Semua kelas</a>' : '') + '</form></div>' +
      '<div class="grid g84"><div id="t-kelas"></div>' + kartu('Persentase Hadir per Kelas', Grafik.batang(kelas.map(function (k) { return { l: k.kelas, v: k.persen, w: k.persen < 80 ? '#c5221f' : k.persen < 90 ? '#F2A81D' : '#1B5E3F' }; }), { maks: 100, fmt: function (v) { return v + '%'; } }), { ikon: 'chart' }) + '</div><div id="t-siswa" style="margin-top:18px"></div>';
    $('#f-bln', ctx.el).onsubmit = function (e) { e.preventDefault(); Router.ke('presensi-siswa', { bulan: UI.bacaForm(this).bulan, kelas: q.kelas }); };
    Tabel.buat($('#t-kelas', ctx.el), {
      judul: 'Rekap Presensi KBM · ' + F.bulan(bulan), ikon: 'calendar', data: kelas, kunci: 'id_kelas', st: ctx.st.kls = ctx.st.kls || {}, cari: false, ekspor: { nama: 'Rekap Presensi Kelas ' + bulan }, perHalaman: 30,
      kolom: [{ k: 'kelas', label: 'Kelas', fmt: function (v) { return '<b>' + esc(v) + '</b>'; } }, { k: 'H', label: 'Hadir', angka: true }, { k: 'I', label: 'Izin', angka: true }, { k: 'S', label: 'Sakit', angka: true }, { k: 'A', label: 'Alpa', angka: true }, { k: 'sesi', label: 'Total', angka: true },
        { k: 'persen', label: '% Hadir', angka: true, fmt: function (v) { return '<b style="color:' + (v < 80 ? 'var(--merah)' : 'var(--hijau-teks)') + '">' + v + '%</b>'; } }],
      klik: function (r) { Router.ke('presensi-siswa', { bulan: q.bulan, kelas: r.id_kelas }); }
    });
    if (siswa) Tabel.buat($('#t-siswa', ctx.el), {
      judul: 'Siswa Kelas ' + ((kelas.find(function (k) { return k.id_kelas === q.kelas; }) || {}).kelas || q.kelas) + ' — klik untuk detail', ikon: 'users', data: siswa, kunci: 'NIS', st: ctx.st['s' + q.kelas] = ctx.st['s' + q.kelas] || {}, ekspor: { nama: 'Siswa ' + q.kelas },
      kolom: [{ k: 'nama', label: 'Nama', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v, r.foto_id) + '<div><b>' + esc(v) + '</b><small>NIS ' + esc(r.NIS) + '</small></div></div>'; } }, { k: 'jenis_kelamin', label: 'L/P' }, { k: 'nama_ortu', label: 'Orang tua' }],
      klik: function (r) { PresensiSiswa.detail(r.NIS, r.nama); }
    });
    else $('#t-siswa', ctx.el).innerHTML = '<div class="info">' + ik('info') + '<span>Klik baris kelas untuk melihat daftar siswa dan detail kehadiran per mapel.</span></div>';
  },
  detail: function (nis, nama) {
    var m = UI.modal({ judul: 'Kehadiran · ' + nama, lebar: 'lebar', isi: '<div class="tengah" style="padding:30px"><span class="putar"></span></div>' });
    Q('hadir.siswa', { NIS: nis }).then(function (d) { m.isi.innerHTML = PresensiSiswa.pribadi(null, d, true); }, function (er) { m.isi.innerHTML = kosong(er.message, 'alert'); });
  }
};
