/* =====================================================================
 * SIMONIKA — KBM: jurnal mengajar + layar sesi QR dinamis, validasi,
 * Kelas Belajar (video & dokumen), Rekapitulasi KBM, Asesmen Siswa
 * ===================================================================== */
function lampiranHtml(l) { l = l || []; if (!l.length) return '<span class="redup">–</span>'; return l.map(function (x) { var u = typeof x === 'string' ? x : (x.url || ''); var j = typeof x === 'string' ? x.replace(/^https?:\/\//, '').slice(0, 40) : (x.judul || u); return /^https?:\/\//.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + ik('link', 'k') + ' ' + esc(j) + '</a>' : esc(j); }).join('<br>'); }
function lampiranDariTeks(t) { return String(t || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return { url: s }; }); }
function lampiranKeTeks(l) { return (l || []).map(function (x) { return typeof x === 'string' ? x : x.url; }).join('\n'); }

/* ---------- JURNAL MENGAJAR (KBM) ---------- */
Router.daftar('jurnal', {
  judul: 'Jurnal Mengajar (KBM)', kerangka: 'tabel',
  sub: function (q) { return q.sesi ? 'Sesi KBM berlangsung · QR dinamis' : 'Buka sesi, presensi siswa & validasi jurnal'; },
  muat: function () { var a = [['kbm.list', {}]]; if (Sesi.me && Sesi.punya('SA GR')) a.push(['kbm.penugasan', {}]); return a; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var list = h[0], pen = h[1] || null, sa = pen && pen.sesiAktif;
      if (ctx.q.sesi && sa && sa.id_sesi === ctx.q.sesi) return Jurnal.layarSesi(ctx, sa);
      if (ctx.q.sesi && !sa) { location.replace('#/jurnal'); return; }
      Jurnal.daftar(ctx, list, pen);
    });
  }
});
var Jurnal = {
  daftar: function (ctx, list, pen) {
    var st = list.stat, validator = Sesi.punya('SA WK'), guru = !!pen, sa = pen && pen.sesiAktif;
    var s = '';
    if (sa) s += '<div class="info hijau" style="margin-bottom:16px;align-items:center"><span class="titik-live"></span><span class="isi-lebar">Sesi <b>' + esc(sa.mapel) + ' · ' + esc(sa.kelas) + '</b> (jam ke-' + esc(sa.jam_ke) + ') sedang berlangsung sejak ' + F.jam(sa.mulai) + '.</span><a class="btn kecil hijau" href="#/jurnal?sesi=' + esc(sa.id_sesi) + '">' + ik('qr', 'k') + ' Buka layar sesi</a></div>';
    if (guru && !sa) s += '<div class="hero" style="margin-bottom:18px"><div class="baris antara"><div><span class="lencana-peran">SESI KBM BARU</span><h2 style="margin:10px 0 4px">Mulai mengajar dengan QR dinamis</h2><div class="kecil" style="color:#c9d8d0">Siswa memindai QR yang berganti tiap ' + esc(Sesi.setting('QR_SESI_DETIK', 60)) + ' detik · posisi GPS diverifikasi · alpa otomatis saat sesi ditutup.</div></div><button class="btn emas" data-aksi="buka" style="min-height:48px">' + ik('plus') + ' Buka Sesi KBM</button></div>' +
      (pen.penugasan.length ? '<div class="baris" style="margin-top:14px">' + pen.penugasan.map(function (p) { return '<button class="chip" style="background:rgba(255,255,255,.08);color:#fff;border-color:rgba(247,192,74,.35)" data-aksi="buka" data-k="' + esc(p.id_kelas + '|' + p.id_mapel) + '">' + esc(p.mapel) + ' · ' + esc(p.kelas) + '</button>'; }).join('') + '</div>' : '<div class="info emas" style="margin-top:14px">' + ik('info') + '<span>Belum ada penugasan mengajar untuk akun ini. Minta Wakasek Kurikulum mengisi Penugasan Mengajar.</span></div>') + '</div>';
    s += '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Total Jurnal', n: F.angka(st.total), ikon: 'book' }) + kpi({ t: 'Menunggu Validasi', n: F.angka(st.menunggu), ikon: 'clock', warna: 'emas' }) + kpi({ t: 'Valid', n: F.angka(st.valid), ikon: 'checkCircle', warna: 'biru' }) + kpi({ t: 'Perlu Revisi', n: F.angka(st.revisi), ikon: 'xCircle', warna: st.revisi ? 'merah' : 'ungu' }) + '</div><div id="t-jurnal"></div>';
    ctx.el.innerHTML = s;
    var t = Tabel.buat($('#t-jurnal', ctx.el), {
      judul: validator ? 'Jurnal KBM · Validasi Wakasek Kurikulum' : 'Riwayat Jurnal KBM', ikon: 'book', data: list.rows, st: ctx.st.j = ctx.st.j || {}, pilih: validator, ekspor: { nama: 'Jurnal KBM' }, cari: 'Cari materi, guru, kelas…',
      kolom: [{ k: 'tanggal', label: 'Tanggal', fmt: function (v, r) { return '<b>' + F.tgl(v) + '</b><div class="mini redup">Jam ke-' + esc(r.jam_ke) + ' · ' + F.jam(r.dibuka) + (r.ditutup ? '–' + F.jam(r.ditutup) : '') + '</div>'; }, nilaiUrut: function (r) { return r.dibuka; } },
        !guru || validator ? { k: '_guru', label: 'Guru' } : null, { k: '_kelas', label: 'Kelas' }, { k: '_mapel', label: 'Mapel' },
        { k: 'materi', label: 'Materi', fmt: function (v) { return '<span class="potong" style="max-width:260px;display:inline-block">' + esc(v) + '</span>'; } },
        { k: 'hadir', label: 'Hadir', fmt: function (v, r) { return r.status === 'Berlangsung' ? '<span class="titik-live"></span> live' : esc(r.ringkasan_hadir || '–'); }, ekspor: function (r) { return r.ringkasan_hadir; } },
        { k: 'status', label: 'Status', fmt: function (v, r) { return lencana(v) + (r.catatan_validasi ? '<div class="mini redup" title="' + esc(r.catatan_validasi) + '">' + esc(String(r.catatan_validasi).slice(0, 30)) + '</div>' : ''); } }],
      filter: [{ k: 'status', label: 'Status' }, { k: '_kelas', label: 'Kelas' }, { k: '_mapel', label: 'Mapel' }].concat(!guru || validator ? [{ k: '_guru', label: 'Guru' }] : []),
      alat: validator ? '<button class="btn hijau kecil" data-aksi="validasi-massal">' + ik('check', 'k') + ' Validasi terpilih</button>' : '',
      aksi: function (r) { return '<button class="btn kecil" data-detail="' + esc(r.id) + '">' + ik('eye', 'k') + (validator && r.status === 'Diajukan' ? ' Validasi' : ' Detail') + '</button>'; },
      klik: function (r) { Jurnal.detail(ctx, r); }
    });
    ctx.on('click', '[data-detail]', function (e, b) { Jurnal.detail(ctx, list.rows.find(function (r) { return r.id === b.dataset.detail; })); });
    ctx.aksi('buka', function (d) { Jurnal.formBuka(ctx, pen, d.k); });
    ctx.aksi('validasi-massal', function (d, b) {
      var ids = t.terpilih().filter(function (id) { var r = list.rows.find(function (x) { return x.id === id; }); return r && r.status === 'Diajukan'; });
      if (!ids.length) return UI.toast('Centang jurnal berstatus Diajukan terlebih dahulu.');
      UI.konfirmasi('Validasi <b>' + ids.length + '</b> jurnal sekaligus sebagai <b>Valid</b>?', { ok: 'Validasi' }).then(function (y) { if (y) UI.sibuk(b, TS('kbm.validasiMassal', { ids: ids }, ctx)).then(function (r) { t.bersihkanPilihan(); UI.toast(r.jumlah + ' jurnal divalidasi.', 'sukses'); Router.muatUlang(); }, UI.galat); });
    });
    if (ctx.q.buka && guru && !sa) setTimeout(function () { if (!ctx.basi()) Jurnal.formBuka(ctx, pen, ctx.q.buka); }, 50);
  },
  formBuka: function (ctx, pen, kunci) {
    if (!pen.penugasan.length) return UI.toast('Belum ada penugasan mengajar.', 'galat');
    UI.formModal({ judul: 'Buka Sesi KBM', tombol: 'Buka Sesi & Tampilkan QR', sukses: false, nilai: { pen: kunci || (pen.penugasan[0].id_kelas + '|' + pen.penugasan[0].id_mapel), mode_qr: 'keduanya' },
      bidang: [{ k: 'pen', label: 'Kelas & mata pelajaran', tipe: 'pilih', kosong: false, wajib: true, penuh: true, opsi: pen.penugasan.map(function (p) { return [p.id_kelas + '|' + p.id_mapel, p.mapel + ' — ' + p.kelas]; }) },
        { k: 'jam_ke', label: 'Jam pelajaran ke-', wajib: true, ph: 'mis. 1-2' }, { k: 'mode_qr', label: 'Metode presensi', tipe: 'pilih', kosong: false, opsi: [['keduanya', 'QR dinamis + scan kartu'], ['dinamis', 'QR dinamis saja'], ['kartu', 'Scan kartu QR siswa saja']] },
        { k: 'materi', label: 'Materi pokok', wajib: true, penuh: true }, { k: 'tujuan', label: 'Tujuan pembelajaran', tipe: 'area', baris: 2 },
        { k: 'lampiran', label: 'Tautan lampiran (RPP/modul/foto kegiatan) — satu per baris', tipe: 'area', baris: 2, ph: 'https://drive.google.com/…' }],
      simpan: function (d) { var k = d.pen.split('|'); return T('kbm.buka', { id_kelas: k[0], id_mapel: k[1], jam_ke: d.jam_ke, materi: d.materi, tujuan: d.tujuan, mode_qr: d.mode_qr, lampiran: lampiranDariTeks(d.lampiran) }, { sesudah: [['kbm.penugasan', {}], ['kbm.list', {}]] }); },
      setelah: function (sa) { UI.toast('Sesi dibuka. Tampilkan QR ke siswa.', 'sukses'); Router.ke('jurnal', { sesi: sa.id_sesi }); }
    });
  },
  /* layar sesi: QR dihitung LOKAL dari kunci sesi (0 panggilan per rotasi), daftar hadir disegarkan tiap 5 dtk */
  layarSesi: function (ctx, sa) {
    var detik = +sa.detik || 60, kartu = sa.mode_qr !== 'dinamis', dinamis = sa.mode_qr !== 'kartu', live = null;
    Shell.judul('Sesi KBM · ' + sa.mapel + ' ' + sa.kelas, 'Jam ke-' + sa.jam_ke + ' · dimulai ' + F.jam(sa.mulai));
    ctx.el.innerHTML = '<div class="layar-sesi"><div class="qr-sesi" id="qr-sesi"><div class="baris antara"><span class="lencana-peran">' + esc(sa.mapel) + ' · ' + esc(sa.kelas) + '</span><span class="kecil" style="color:#c9d8d0"><span class="titik-live"></span> LIVE</span></div>' +
      (dinamis ? '<h3 style="margin:14px 0 4px">Pindai untuk presensi</h3><div class="kecil" style="color:#c9d8d0">Buka SIMONIKA › Scan QR, atau kamera HP</div><div class="qr-besar" style="margin-top:14px" id="qr-gambar"></div><div class="hitung-mundur"><i id="qr-mundur"></i></div><div class="kecil" style="color:#c9d8d0;margin-top:8px">QR berganti dalam <b id="qr-sisa">–</b> dtk · token <span class="mono" id="qr-tok"></span></div>'
        : '<div style="padding:40px 0">' + ik('idcard') + '<h3 style="margin:10px 0">Mode Scan Kartu</h3><div class="kecil" style="color:#c9d8d0">Pindai kartu QR pelajar satu per satu.</div></div>') +
      '<div class="baris" style="justify-content:center;margin-top:16px">' + (dinamis ? '<button class="btn btn-gelap" data-aksi="layar-penuh">' + ik('eye', 'k') + ' Layar penuh</button>' : '') + (kartu ? '<button class="btn emas" data-aksi="scan-kartu">' + ik('camera', 'k') + ' Scan kartu siswa</button>' : '') + '<button class="btn merah" data-aksi="tutup">' + ik('check', 'k') + ' Tutup Sesi</button></div></div>' +
      '<div class="kartu"><div class="kartu-kepala"><h3>' + ik('users') + 'Daftar Hadir</h3><span id="ring-hadir" class="lencana padat">–</span></div><div class="progres" style="margin-bottom:12px"><i id="bar-hadir" style="width:0"></i></div><div class="mini redup" style="margin-bottom:10px">Klik nama untuk koreksi manual (Izin/Sakit/Alpa/Hadir). Yang belum hadir saat sesi ditutup otomatis tercatat <b>Alpa</b>.</div><div class="daftar-hadir" id="daftar-hadir"><div class="tengah" style="grid-column:1/-1;padding:20px"><span class="putar"></span></div></div></div></div>';
    /* QR dinamis */
    var jendelaLalu = -1;
    var tik = function () {
      if (ctx.basi() || !document.body.contains(ctx.el)) return false;
      if (!dinamis) return true;
      var now = (Date.now() + API.selisih) / 1000, w = Math.floor(now / detik), sisa = Math.ceil((w + 1) * detik - now);
      if (w !== jendelaLalu) {
        jendelaLalu = w; var tok = Kripto.hmacB64url(String(w), sa.kunci).slice(0, 12);
        $('#qr-gambar', ctx.el).innerHTML = QR.svg(appUrl() + '#/scan?s=' + encodeURIComponent(sa.id_sesi) + '&t=' + tok, { ec: 'M' });
        $('#qr-tok', ctx.el).textContent = tok.slice(0, 4) + '…';
      }
      $('#qr-sisa', ctx.el).textContent = sisa; $('#qr-mundur', ctx.el).style.width = (sisa / detik * 100) + '%';
      return true;
    };
    var gambarHadir = function (d) {
      live = d; var el = $('#daftar-hadir', ctx.el); if (!el) return;
      el.innerHTML = d.daftar.map(function (s) { return '<button class="s ' + esc(s.status || '') + '" data-nis="' + esc(s.NIS) + '" title="' + esc(s.metode || '') + '">' + avatar(s.nama) + '<span class="isi-lebar potong" style="text-align:left">' + esc(s.nama) + (s.jam ? '<div class="mini">' + F.jam(s.jam) + '</div>' : '') + '</span><span class="st">' + esc(s.status || '·') + '</span></button>'; }).join('') || kosong('Roster kelas kosong.', 'users');
      $('#ring-hadir', ctx.el).textContent = d.hadir + ' / ' + d.total + ' hadir';
      $('#bar-hadir', ctx.el).style.width = (d.total ? d.hadir / d.total * 100 : 0) + '%';
    };
    var segarkan = function () { return API.panggil('kbm.sesiLive', { id_sesi: sa.id_sesi }, { diam: true }).then(gambarHadir, function (er) { if (er.code === 'NOT_FOUND' || /tidak aktif|ditutup/i.test(er.message)) location.replace('#/jurnal'); }); };
    ctx.nanti(function () {
      tik(); segarkan();
      var t1 = setInterval(function () { if (!tik()) clearInterval(t1); }, 1000);
      var t2 = setInterval(function () { if (ctx.basi() || !document.body.contains(ctx.el)) return clearInterval(t2); if (!document.hidden) segarkan(); }, 5000);
    });
    ctx.aksi('layar-penuh', function () { var e = $('#qr-sesi', ctx.el); if (document.fullscreenElement) document.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(function () { }); });
    ctx.aksi('scan-kartu', function () {
      Pemindai.buka({ judul: 'Scan Kartu QR · ' + sa.kelas, petunjuk: 'Pindai kartu pelajar satu per satu.', contoh: 'SMNS.…',
        saatKode: function (kode) { return T('kbm.scanKartu', { id_sesi: sa.id_sesi, kode: kode }, { diam: true }).then(function (r) { segarkan(); return { ok: !r.duplikat, pesan: r.pesan }; }); } });
    });
    ctx.on('click', '#daftar-hadir [data-nis]', function (e, b) {
      var s = (live && live.daftar.find(function (x) { return x.NIS === b.dataset.nis; })) || {};
      var m = UI.modal({ judul: s.nama || b.dataset.nis, lebar: 'sempit', isi: '<div class="lbl-bidang">Ubah status kehadiran</div><div class="baris" style="margin-bottom:12px">' + [['H', 'Hadir'], ['I', 'Izin'], ['S', 'Sakit'], ['A', 'Alpa']].map(function (x) { return '<button class="chip' + (s.status === x[0] ? ' on' : '') + '" data-st="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="bidang"><label>Alasan / keterangan</label><input id="al-k" class="masukan" placeholder="mis. surat izin orang tua"></div>' });
      $$('[data-st]', m.el).forEach(function (c) { c.onclick = function () { UI.sibuk(c, T('kbm.koreksi', { id_sesi: sa.id_sesi, NIS: b.dataset.nis, status: c.dataset.st, alasan: $('#al-k', m.el).value }, { diam: true })).then(function () { m.tutup(); segarkan(); UI.toast('Status diperbarui.', 'sukses'); }, UI.galat); }; });
    });
    ctx.aksi('tutup', function () {
      var belum = live ? live.total - live.hadir : 0;
      UI.formModal({ judul: 'Tutup Sesi KBM', tombol: 'Tutup & Ajukan Jurnal', sukses: false, nilai: { materi: '' },
        atas: '<div class="info ' + (belum ? 'emas' : 'hijau') + '" style="margin-bottom:12px">' + ik('info') + '<span>' + (live ? live.hadir + ' dari ' + live.total + ' siswa hadir. ' : '') + (belum ? belum + ' siswa yang belum hadir akan tercatat <b>Alpa</b>' + (Sesi.setting('NOTIF_ALPA_ORTU', 'YA') === 'YA' ? ' dan orang tua menerima notifikasi WA' : '') + '.' : 'Semua siswa tercatat.') + '</span></div>',
        bidang: [{ k: 'materi', label: 'Materi akhir (kosongkan bila sama)', penuh: true }, { k: 'lampiran', label: 'Tautan lampiran / foto kegiatan (satu per baris)', tipe: 'area', baris: 2 }],
        simpan: function (d) { var p = { id_sesi: sa.id_sesi }; if (d.materi) p.materi = d.materi; if (d.lampiran) p.lampiran = lampiranDariTeks(d.lampiran); return T('kbm.tutup', p, { sesudah: [['kbm.list', {}], ['kbm.penugasan', {}]] }); },
        setelah: function (r) { UI.toast(r.pesan, 'sukses'); location.hash = '#/jurnal'; } });
    });
  },
  detail: function (ctx, r) {
    var validator = Sesi.punya('SA WK'), milik = r.NIP === (Sesi.me.nip || Sesi.me.ref) || Sesi.punya('SA');
    var m = UI.modal({ judul: 'Jurnal · ' + r._mapel + ' ' + r._kelas, lebar: 'lebar', isi: '<div class="tengah" style="padding:30px"><span class="putar"></span></div>' });
    Q('kbm.detail', { id: r.id }).then(function (d) {
      var j = d.jurnal, p = d.presensi || [], n = { H: 0, I: 0, S: 0, A: 0 }; p.forEach(function (x) { n[x.status] = (n[x.status] || 0) + 1; });
      m.isi.innerHTML = '<div class="grid g2"><table class="t">' + [['Guru', j._guru], ['Tanggal', F.hari(j.tanggal) + ', ' + F.tgl(j.tanggal, true)], ['Jam ke', j.jam_ke + ' (' + F.jam(j.dibuka) + (j.ditutup ? '–' + F.jam(j.ditutup) : '') + ')'], ['Materi', j.materi], ['Tujuan', j.tujuan || '–']].map(function (x) { return '<tr><td class="redup" style="width:30%">' + x[0] + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') +
        '<tr><td class="redup">Lampiran</td><td>' + lampiranHtml(j.lampiran) + '</td></tr><tr><td class="redup">Status</td><td>' + lencana(j.status) + (j.validator ? ' <span class="mini redup">oleh ' + esc(j.validator) + '</span>' : '') + (j.catatan_validasi ? '<div class="kecil">' + esc(j.catatan_validasi) + '</div>' : '') + '</td></tr></table>' +
        '<div><div class="baris" style="gap:16px;margin-bottom:12px">' + Grafik.cincin(j.total ? (n.H / j.total * 100) : 0, { ukuran: 80 }) + '<div>Hadir <b>' + n.H + '</b> · Izin <b>' + n.I + '</b> · Sakit <b>' + n.S + '</b> · Alpa <b style="color:var(--merah)">' + n.A + '</b><div class="mini redup">' + esc(j.ringkasan_hadir || '') + '</div></div></div>' +
        '<div class="daftar-hadir" style="max-height:300px;overflow:auto">' + p.map(function (x) { return '<div class="s ' + esc(x.status) + '" data-nis="' + esc(x.NIS) + '" title="' + esc((x.metode || '') + (x.alasan ? ' · ' + x.alasan : '')) + '"><span class="isi-lebar potong">' + esc(x.nama) + '</span><span class="st">' + esc(x.status) + '</span></div>'; }).join('') + '</div></div></div>' +
        (validator && j.status === 'Diajukan' ? '<hr class="pemisah"><div class="bidang"><label>Catatan validasi (wajib bila ditolak)</label><textarea id="cat-val" rows="2"></textarea></div><div class="baris" style="margin-top:10px;justify-content:flex-end"><button class="btn merah" data-k="Ditolak">' + ik('xCircle', 'k') + ' Tolak / minta revisi</button><button class="btn hijau" data-k="Valid">' + ik('checkCircle', 'k') + ' Valid</button></div>' : '') +
        (milik && j.status === 'Ditolak' ? '<hr class="pemisah"><div class="bidang"><label>Perbaiki materi</label><input id="rev-materi" class="masukan" value="' + esc(j.materi) + '"></div><div class="bidang" style="margin-top:8px"><label>Tautan lampiran (satu per baris)</label><textarea id="rev-lamp" rows="2">' + esc(lampiranKeTeks(j.lampiran)) + '</textarea></div><div class="baris" style="margin-top:10px;justify-content:flex-end"><button class="btn emas" id="btn-revisi">' + ik('send', 'k') + ' Ajukan ulang</button></div>' : '');
      $$('[data-k]', m.el).forEach(function (b) { b.onclick = function () { var cat = $('#cat-val', m.el).value.trim(); if (b.dataset.k === 'Ditolak' && !cat) { $('#cat-val', m.el).focus(); return UI.toast('Isi catatan penolakan.', 'galat'); } UI.sibuk(b, TS('kbm.validasi', { id: j.id, keputusan: b.dataset.k, catatan: cat }, ctx)).then(function () { m.tutup(); UI.toast('Jurnal ' + (b.dataset.k === 'Valid' ? 'divalidasi.' : 'dikembalikan untuk revisi.'), 'sukses'); Router.muatUlang(); }, UI.galat); }; });
      var br = $('#btn-revisi', m.el); if (br) br.onclick = function () { UI.sibuk(br, TS('kbm.revisi', { id: j.id, materi: $('#rev-materi', m.el).value, lampiran: lampiranDariTeks($('#rev-lamp', m.el).value) }, ctx)).then(function () { m.tutup(); UI.toast('Jurnal diajukan ulang.', 'sukses'); Router.muatUlang(); }, UI.galat); };
      if (milik && d.sesi && j.status !== 'Valid') $$('.daftar-hadir [data-nis]', m.el).forEach(function (el) { el.style.cursor = 'pointer'; el.onclick = function () {
        UI.konfirmasi('Ubah status <b>' + esc(el.textContent) + '</b>', { judul: 'Koreksi Kehadiran', ok: 'Simpan', input: { label: 'Status baru (H/I/S/A) + alasan, mis. "I surat izin"', wajib: true } }).then(function (v) {
          if (!v) return; var st = v.trim().charAt(0).toUpperCase(); if ('HISA'.indexOf(st) < 0) return UI.toast('Awali dengan H, I, S, atau A.', 'galat');
          T('kbm.koreksi', { id_sesi: d.sesi.id, NIS: el.dataset.nis, status: st, alasan: v.slice(1).trim() }).then(function () { m.tutup(); UI.toast('Kehadiran dikoreksi.', 'sukses'); Jurnal.detail(ctx, r); }, UI.galat);
        }); }; });
    }, function (er) { m.isi.innerHTML = kosong(er.message, 'alert'); });
  }
};

/* ---------- KELAS BELAJAR ---------- */
Router.daftar('kelas-belajar', {
  judul: 'Kelas Belajar', kerangka: 'tabel',
  sub: function () { return 'Video episode & dokumen materi per mapel'; },
  muat: function (q) {
    if (q.id) return [['kb.detail', { id: q.id }]];
    if (q.tab === 'supervisi' && Sesi.punya('SA KS WK KY PP')) return [['kb.supervisi', {}]];
    var a = [['kb.katalog', {}]]; if (Sesi.me && Sesi.punya('SA GR')) a.push(['kbm.penugasan', {}]); return a;
  },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (ctx.q.id) return KB.detail(ctx, h[0]);
      var sup = Sesi.punya('SA KS WK KY PP'), tab = sup ? UI.tab([['katalog', 'Katalog', 'play'], ['supervisi', 'Supervisi Guru', 'shieldCheck']], ctx.q.tab || 'katalog') : '';
      ctx.aksi('tab', function (d) { Router.ke('kelas-belajar', { tab: d.v === 'katalog' ? '' : d.v }); });
      if (ctx.q.tab === 'supervisi' && sup) { ctx.el.innerHTML = tab + '<div id="t-sup"></div>'; return KB.supervisi(ctx, h[0]); }
      KB.katalog(ctx, tab, h[0], h[1]);
    });
  }
});
var KB = {
  katalog: function (ctx, tab, rows, pen) {
    var sw = Sesi.punya('SW'), bisaBuat = pen && pen.penugasan && pen.penugasan.length;
    var st = ctx.st; st.f = st.f || '';
    var nMilik = rows.filter(function (r) { return r.milik; }).length;
    var mapel = Array.from(new Set(rows.map(function (r) { return r.mapel; }))).sort();
    var ajak = bisaBuat && !nMilik ? '<div class="kartu kb-ajak"><span class="ik-kotak emas">' + ik('video') + '</span><div class="isi-lebar"><b>Mulai Kelas Belajar pertama Anda</b><div class="kecil redup">Buat kelas untuk mapel yang Anda ampu, lalu unggah video berepisode dan dokumen materi. Siswa melihatnya setelah status Terbit.</div></div><button class="btn emas" data-aksi="buat">' + ik('plus', 'k') + ' Buat sekarang</button></div>' : '';
    ctx.el.innerHTML = tab + ajak + '<div class="baris antara" style="margin-bottom:16px"><div class="baris"><div class="cari">' + ik('search', 'k') + '<input class="masukan" id="cari-kb" placeholder="Cari kelas belajar…" value="' + esc(st.q || '') + '"></div><select class="masukan" id="f-kb" style="width:auto"><option value="">Semua mapel</option>' + mapel.map(function (m) { return '<option' + (m === st.f ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select>' +
      (nMilik ? '<label class="chip-cek"><input type="checkbox" id="kb-milik"' + (st.milik ? ' checked' : '') + '><span>Milik saya (' + nMilik + ')</span></label>' : '') + '</div>' +
      (bisaBuat ? '<button class="btn emas" data-aksi="buat">' + ik('plus', 'k') + ' Buat Kelas Belajar</button>' : '') + '</div><div class="grid g3" id="grid-kb"></div>';
    var gambar = function () {
      var q = (st.q || '').toLowerCase(), d = rows.filter(function (r) { return (!st.f || r.mapel === st.f) && (!st.milik || r.milik) && (!q || (r.judul + ' ' + r.mapel + ' ' + r.guru + ' ' + r.kelas).toLowerCase().indexOf(q) >= 0); });
      $('#grid-kb', ctx.el).innerHTML = d.length ? d.map(function (r) {
        return '<a class="kartu rapat klik kb-kartu" href="#/kelas-belajar?id=' + esc(r.id) + '"><div class="sampul">' + (r.cover ? '<img loading="lazy" src="' + esc(Drive.gambar(r.cover, 640)) + '" alt="">' : ik('play', 'b')) + '<span class="lencana" style="position:absolute;left:10px;top:10px">' + esc(r.mapel) + '</span>' + (r.status !== 'Terbit' ? '<span class="lencana emas" style="position:absolute;right:10px;top:10px">' + esc(r.status) + '</span>' : '') + '</div>' +
          '<div class="kb-kartu-isi"><b style="font:700 16px var(--f-judul)">' + esc(r.judul) + '</b><div class="kecil redup">' + esc(r.guru) + ' · Kelas ' + esc(r.kelas) + '</div><div class="mini redup">' + ik('video', 'k') + ' ' + r.episode + ' episode · ' + ik('file', 'k') + ' ' + r.dokumen + ' dokumen' + (r.durasi ? ' · ' + Math.round(r.durasi / 60) + ' mnt' : '') + '</div>' +
          (r.progres && r.progres.length ? '<div style="margin-top:auto">' + r.progres.map(function (p) { var n = Math.round(p.persen || 0); return Grafik.progres(n, n >= 100 ? 'hijau' : '') + '<div class="mini redup" style="margin:4px 0 6px">' + (sw ? '' : esc(p.nama.split(' ')[0]) + ' · ') + n + '% selesai</div>'; }).join('') + '</div>' : r.milik ? '<span class="baris" style="margin-top:auto;gap:6px"><span class="lencana hijau">Milik Anda</span><span class="mini redup">' + ik('edit', 'k') + ' Kelola isi</span></span>' : '') + '</div></a>';
      }).join('') : '<div style="grid-column:1/-1">' + kosong(st.milik ? 'Anda belum punya Kelas Belajar.' : 'Belum ada Kelas Belajar.', 'play') + '</div>';
    };
    gambar();
    $('#cari-kb', ctx.el).oninput = debounce(function () { st.q = this.value; gambar(); }, 140);
    $('#f-kb', ctx.el).onchange = function () { st.f = this.value; gambar(); };
    var cm = $('#kb-milik', ctx.el); if (cm) cm.onchange = function () { st.milik = cm.checked; gambar(); };
    ctx.aksi('buat', function () { KB.formKelas(ctx, pen, null); });
  },
  formKelas: function (ctx, pen, kb, nEp) {
    var opsi = pen.penugasan.map(function (p) { return [p.id_kelas + '|' + p.id_mapel, p.mapel + ' — ' + p.kelas]; });
    if (kb && !opsi.some(function (o) { return o[0] === kb.id_kelas + '|' + kb.id_mapel; })) opsi.unshift([kb.id_kelas + '|' + kb.id_mapel, kb._mapel + ' — ' + kb._kelas]);
    var m = UI.formModal({ judul: kb ? 'Info Kelas Belajar' : 'Buat Kelas Belajar', sukses: kb ? 'Kelas Belajar diperbarui.' : 'Kelas Belajar dibuat. Lanjutkan dengan menambah episode.',
      nilai: kb ? Object.assign({ pen: kb.id_kelas + '|' + kb.id_mapel }, kb, { status: kb.status === 'Terbit' ? 'Terbit' : 'Draf' }) : { status: 'Draf', pen: opsi[0] && opsi[0][0] },
      bidang: [{ k: 'pen', label: 'Kelas & mapel', tipe: 'pilih', kosong: false, wajib: true, penuh: true, opsi: opsi }, { k: 'judul', label: 'Judul', wajib: true, penuh: true, ph: 'mis. Matematika Seru: Persamaan Kuadrat' }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'area', baris: 3, ph: 'Tujuan belajar & cara mengikuti kelas ini' },
        { k: 'status', label: 'Status', tipe: 'pilih', kosong: false, opsi: [['Draf', 'Draf (belum terlihat siswa)'], ['Terbit', 'Terbit (terlihat siswa)']] }, { k: 'cover', label: 'Gambar sampul (opsional)', tipe: 'berkas', terima: 'image/*' }],
      berkas: { maksPx: 1280 }, tombol: kb ? 'Simpan' : 'Buat & isi episode',
      simpan: function (d) { var k = d.pen.split('|'), row = { id_kelas: k[0], id_mapel: k[1], judul: d.judul, deskripsi: d.deskripsi, status: d.status }; if (kb) row.id = kb.id; if (d.cover) row._berkas = Object.assign({ kolom: 'cover_id' }, d.cover); return TS('res.save', { r: 'kelas-belajar', row: row }, ctx); },
      setelah: function (h) { if (!kb && h && h.id) Router.ke('kelas-belajar', { id: h.id }); else Router.muatUlang(); } });
    if (kb && !nEp) {
      $('.modal-kaki', m.el).insertAdjacentHTML('afterbegin', '<button class="btn merah" type="button" id="hapus-kb" style="margin-right:auto">' + ik('trash', 'k') + ' Hapus kelas</button>');
      $('#hapus-kb', m.el).onclick = function () { UI.konfirmasi('Hapus Kelas Belajar <b>' + esc(kb.judul) + '</b>? Dokumennya ikut tidak tampil lagi.', { bahaya: true, ok: 'Hapus' }).then(function (y) { if (y) T('res.hapus', { r: 'kelas-belajar', id: kb.id }).then(function () { m.tutup(); UI.toast('Kelas Belajar dihapus.', 'sukses'); Router.ke('kelas-belajar', {}); }, UI.galat); }); };
    }
  },
  embed: function (e, milik) {
    if (!e) return '<div class="video kb-kosong-video">' + (milik ? '<div class="kb-cta">' + ik('video', 'b') + '<b>Belum ada episode</b><span class="kecil">Unggah video dari perangkat atau tempel tautan YouTube.</span><div class="baris" style="justify-content:center"><button class="btn emas" data-aksi="unggah-video">' + ik('upload', 'k') + ' Unggah video</button><button class="btn" data-aksi="tambah-yt">' + ik('play', 'k') + ' Tautan YouTube</button></div></div>' : kosong('Belum ada episode.', 'play')) + '</div>';
    if (e.sumber === 'Drive' && /^demo-/.test(e.id_video)) return '<div class="video"><video controls playsinline preload="metadata" data-demo-vid="' + esc(e.id_video) + '"></video></div>';
    var src = e.sumber === 'YouTube' ? 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(e.id_video) + '?rel=0&modestbranding=1' : Drive.pratinjau(e.id_video);
    return '<div class="video"><iframe src="' + esc(src) + '" title="' + esc(e.judul) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>';
  },
  /* satu baris dokumen: berkas Drive, berkas demo (dibuka lewat API), atau tautan */
  dok: function (x, milik, eps) {
    var url = /^https?:\/\//i.test(x.id_file), img = /image/.test(x.mime), ep = x.id_episode && eps ? eps.find(function (e) { return e.id === x.id_episode; }) : null;
    var buka = !x.id_file ? '<span class="mini redup">Berkas belum tersedia</span>' : url ? '<a class="btn kecil" target="_blank" rel="noopener" href="' + esc(x.id_file) + '">' + ik('link', 'k') + '<span class="kb-lbl"> Buka</span></a>' :
      /^demo-/.test(x.id_file) ? '<button type="button" class="btn kecil" data-lihat-dok="' + esc(x.id_file) + '" data-judul="' + esc(x.judul) + '">' + ik('eye', 'k') + '<span class="kb-lbl"> Buka</span></button>' : '<a class="btn kecil" target="_blank" rel="noopener" href="' + esc(Drive.buka(x.id_file)) + '">' + ik('eye', 'k') + '<span class="kb-lbl"> Buka</span></a>';
    return '<div class="item-daftar kb-dok"><span class="ik-kotak ' + (url ? 'hijau' : img ? 'emas' : 'biru') + '">' + ik(url ? 'link' : img ? 'image' : 'file') + '</span><div class="isi-lebar"><b>' + esc(x.judul) + '</b><div class="mini redup">' + esc(x.jenis || 'Modul') + (ep ? ' · Ep. ' + ep.urutan : '') + (x.ukuran ? ' · ' + F.ukuran(x.ukuran) : '') + (x.nama_file ? ' · ' + esc(x.nama_file) : '') + '</div></div>' + buka +
      (milik ? '<button type="button" class="tbl-ikon" title="Ubah dokumen" data-ubah-dok="' + esc(x.id) + '">' + ik('edit') + '</button><button type="button" class="tbl-ikon" style="color:var(--merah)" title="Hapus dokumen" data-hapus-dok="' + esc(x.id) + '">' + ik('trash') + '</button>' : '') + '</div>';
  },
  studio: function (kb, eps, docs) {
    var aksi = [['unggah-video', 'upload', 'Unggah video', 'Satu atau beberapa video sekaligus, otomatis jadi episode berurutan'], ['tambah-yt', 'play', 'Tautan YouTube', 'Tempel banyak tautan sekaligus, satu per baris'],
      ['tambah-dok', 'file', 'Dokumen materi', 'PDF, Word, PPT, gambar (maks. 8 MB) atau tautan'], ['ubah-kb', 'edit', 'Info kelas', 'Judul, deskripsi, sampul & status terbit']];
    var draf = eps.filter(function (e) { return e.status !== 'Terbit'; }).length;
    return '<div class="kartu kb-studio"><div class="kb-studio-kepala"><div><div class="mini redup" style="letter-spacing:.08em;font-weight:700">STUDIO GURU</div><h3 style="margin:2px 0 0">Kelola isi kelas</h3></div><div class="baris" style="gap:6px">' + lencana(kb.status === 'Terbit' ? 'Terbit' : 'Draf') + '<span class="lencana">' + eps.length + ' episode' + (draf ? ' · ' + draf + ' draf' : '') + '</span><span class="lencana">' + docs.length + ' dokumen</span></div></div>' +
      (kb.status !== 'Terbit' ? '<div class="kb-draf">' + ik('info', 'k') + '<span class="isi-lebar">Kelas ini masih <b>Draf</b>, siswa belum bisa melihatnya.</span><button type="button" class="btn kecil emas" data-aksi="terbitkan">' + ik('send', 'k') + ' Terbitkan</button></div>' : '') +
      '<div class="kb-aksi-grid">' + aksi.map(function (a) { return '<button type="button" class="kb-aksi" data-aksi="' + a[0] + '"><span class="ik-kotak emas">' + ik(a[1]) + '</span><span class="isi-lebar"><b>' + a[2] + '</b><small>' + a[3] + '</small></span></button>'; }).join('') + '</div></div>';
  },
  detail: function (ctx, d) {
    var kb = d.kb, eps = d.episode.slice().sort(function (a, b) { return a.urutan - b.urutan; }), sw = Sesi.punya('SW'), milik = d.milik, pr = d.progres || {};
    var tampil = eps.filter(function (e) { return milik || e.status === 'Terbit'; });
    var aktif = tampil.find(function (e) { return e.id === ctx.q.ep; }) || tampil.find(function (e) { return sw && (pr[e.id] || 0) < 90; }) || tampil[0];
    var adaEp = function (id) { return eps.some(function (e) { return e.id === id; }); };
    var dokEp = aktif ? d.dokumen.filter(function (x) { return x.id_episode === aktif.id; }) : [], umum = d.dokumen.filter(function (x) { return !x.id_episode || !adaEp(x.id_episode); });
    var nDok = {}; d.dokumen.forEach(function (x) { if (x.id_episode) nDok[x.id_episode] = (nDok[x.id_episode] || 0) + 1; });
    Shell.judul(kb.judul, kb._mapel + ' · Kelas ' + kb._kelas + ' · ' + kb._guru);
    ctx.el.innerHTML = '<div class="baris antara" style="margin-bottom:14px"><a class="btn kecil hantu" href="#/kelas-belajar">' + ik('arrowL', 'k') + ' Katalog</a>' + (sw ? '<div class="baris" style="min-width:220px"><span class="kecil redup">Progres Anda</span><div class="isi-lebar">' + Grafik.progres(d.persen, d.persen >= 100 ? 'hijau' : '') + '</div><b id="persen-kb">' + d.persen + '%</b></div>' : '') + '</div>' +
      (milik ? KB.studio(kb, eps, d.dokumen) : '') +
      '<div class="kb-tata"><div class="kb-utama"><div id="pemutar">' + KB.embed(aktif, milik) + '</div>' +
      (aktif ? '<div class="kartu" style="margin-top:14px"><div class="baris antara"><div><div class="mini redup">Episode ' + aktif.urutan + ' dari ' + tampil.length + (aktif.durasi ? ' · ' + esc(aktif.durasi) : '') + (aktif.status !== 'Terbit' ? ' · ' + lencana('Draf') : '') + '</div><h3 style="margin:4px 0">' + esc(aktif.judul) + '</h3></div>' +
        (sw ? '<button class="btn ' + ((pr[aktif.id] || 0) >= 90 ? 'hijau' : 'emas') + '" data-aksi="selesai" data-id="' + esc(aktif.id) + '">' + ik('checkCircle', 'k') + ((pr[aktif.id] || 0) >= 90 ? ' Sudah selesai' : ' Tandai selesai') + '</button>' : milik ? '<button class="btn kecil" data-ubah-ep="' + esc(aktif.id) + '">' + ik('edit', 'k') + ' Ubah episode</button>' : '') + '</div>' +
        (aktif.deskripsi ? '<p class="redup" style="margin-bottom:0;white-space:pre-line">' + esc(aktif.deskripsi) + '</p>' : '') +
        (dokEp.length || milik ? '<div class="kb-materi-ep"><div class="baris antara"><b class="kecil">' + ik('file', 'k') + ' Materi episode ini</b>' + (milik ? '<button type="button" class="btn kecil hantu" data-dok-ep="' + esc(aktif.id) + '">' + ik('plus', 'k') + ' Tambah</button>' : '') + '</div>' + (dokEp.length ? dokEp.map(function (x) { return KB.dok(x, milik); }).join('') : '<div class="mini redup" style="padding:8px 0">Belum ada dokumen khusus episode ini.</div>') + '</div>' : '') + '</div>'
        : '<div class="kartu" style="margin-top:14px"><h3 style="margin:0 0 4px">' + esc(kb.judul) + '</h3><p class="redup" style="margin:0">' + esc(kb.deskripsi || '') + '</p></div>') + '</div>' +
      '<div class="kartu kb-dok-umum"><div class="kartu-kepala"><h3>' + ik('file') + (dokEp.length || d.dokumen.length > umum.length ? 'Dokumen Umum' : 'Dokumen Materi') + '</h3>' + (milik ? '<button type="button" class="btn kecil" data-aksi="tambah-dok">' + ik('upload', 'k') + ' Tambah</button>' : '') + '</div>' + (umum.length ? umum.map(function (x) { return KB.dok(x, milik); }).join('') : kosong('Belum ada dokumen.', 'file')) + '</div>' +
      '<div class="kartu kb-daftar"><div class="kartu-kepala"><h3>' + ik('list') + 'Daftar Episode</h3><span class="lencana">' + tampil.length + '</span></div><div class="daftar-ep">' + tampil.map(function (e, i) {
        var p = pr[e.id] || 0;
        return '<div class="kb-ep' + (aktif && e.id === aktif.id ? ' on' : '') + (p >= 90 ? ' ok' : '') + '"><button type="button" class="kb-ep-main" data-ep="' + esc(e.id) + '"><span class="no">' + (p >= 90 ? '✓' : e.urutan) + '</span><span class="isi-lebar"><b class="kecil">' + esc(e.judul) + '</b><span class="mini redup kb-ep-meta">' + ik(e.sumber === 'YouTube' ? 'play' : 'video', 'k') + ' ' + (e.sumber === 'YouTube' ? 'YouTube' : 'Video') + (e.durasi ? ' · ' + esc(e.durasi) : '') + (nDok[e.id] ? ' · ' + ik('file', 'k') + ' ' + nDok[e.id] : '') + (e.status !== 'Terbit' ? ' · Draf' : '') + (sw && p && p < 90 ? ' · ' + p + '%' : '') + '</span></span></button>' +
          (milik ? '<span class="kb-ep-alat"><button type="button" class="tbl-ikon" title="Naikkan" data-geser="-1" data-i="' + i + '"' + (i ? '' : ' disabled') + '>' + ik('chevU', 'k') + '</button><button type="button" class="tbl-ikon" title="Turunkan" data-geser="1" data-i="' + i + '"' + (i < tampil.length - 1 ? '' : ' disabled') + '>' + ik('chevD', 'k') + '</button><button type="button" class="tbl-ikon" title="Ubah episode" data-ubah-ep="' + esc(e.id) + '">' + ik('edit', 'k') + '</button></span>' : '') + '</div>';
      }).join('') + (tampil.length ? '' : kosong('Belum ada episode.', 'video')) + '</div>' +
      (milik && tampil.length ? '<div class="baris" style="margin-top:10px;gap:6px"><button type="button" class="btn kecil isi-lebar" data-aksi="unggah-video">' + ik('upload', 'k') + ' Video</button><button type="button" class="btn kecil isi-lebar" data-aksi="tambah-yt">' + ik('play', 'k') + ' YouTube</button></div>' : '') + '</div></div>';
    if (sw && aktif && !(pr[aktif.id] > 0)) T('kb.progres', { id_kelas_belajar: kb.id, id_episode: aktif.id, persen: 10 }, { diam: true }).catch(function () { });
    ctx.on('click', '[data-ep]', function (e, b) { Router.ke('kelas-belajar', { id: kb.id, ep: b.dataset.ep }); });
    ctx.on('click', '[data-lihat-dok]', function (e, b) { Berkas.lihat(b.dataset.lihatDok, b.dataset.judul); });
    var tandai = function (id, b) {
      if ((pr[id] || 0) >= 90) return Promise.resolve();
      return UI.sibuk(b, T('kb.progres', { id_kelas_belajar: kb.id, id_episode: id, persen: 100, selesai: true })).then(function (r) {
        pr[id] = 100; Data.c[Data.kunci('kb.detail', { id: kb.id })] = { d: Object.assign({}, d, { progres: pr, persen: r.persen }), t: Date.now(), h: 0 };
        Object.keys(Data.c).forEach(function (k) { if (k.indexOf('kb.katalog') === 0 || k.indexOf('dash.data') === 0) Data.c[k].basi = true; });
        UI.toast('Alhamdulillah, episode selesai. Progres ' + r.persen + '%.', 'sukses');
        var nx = tampil[tampil.indexOf(aktif) + 1]; if (nx) Router.ke('kelas-belajar', { id: kb.id, ep: nx.id }); else Router.render(ctx.id, ctx.q, { diam: true });
      }, UI.galat);
    };
    ctx.aksi('selesai', function (ds, b) { tandai(ds.id, b); });
    /* video demo (IndexedDB): pasang sumber setelah elemen ada; selesai menonton = episode selesai */
    ctx.nanti(function () {
      var v = $('video[data-demo-vid]', ctx.el); if (!v) return;
      if (!window.DemoVideo) { v.parentNode.innerHTML = kosong('Video ini hanya bisa diputar di mode demo.', 'video'); return; }
      DemoVideo.url(v.dataset.demoVid).then(function (u) {
        if (!v.isConnected) { if (u) URL.revokeObjectURL(u); return; }
        if (!u) { v.parentNode.classList.add('kb-kosong-video'); v.parentNode.innerHTML = kosong('Video demo hanya tersimpan di peramban yang mengunggahnya.', 'video'); return; }
        v.src = u; if (sw && aktif) v.onended = function () { tandai(aktif.id, $('[data-aksi=selesai]', ctx.el)); };
      });
    });
    if (!milik) return;
    ctx.aksi('ubah-kb', function () { Q('kbm.penugasan', {}).then(function (pen) { KB.formKelas(ctx, pen, kb, eps.length); }, UI.galat); });
    ctx.aksi('terbitkan', function (ds, b) { UI.sibuk(b, TS('res.save', { r: 'kelas-belajar', row: { id: kb.id, status: 'Terbit' } }, ctx)).then(function () { UI.toast('Kelas Belajar terbit. Siswa kelas ' + kb._kelas + ' kini bisa melihatnya.', 'sukses'); Router.muatUlang(); }, UI.galat); });
    ctx.aksi('unggah-video', function () { KB.unggahVideo(ctx, kb, eps.length); });
    ctx.aksi('tambah-yt', function () { KB.tambahYoutube(ctx, kb, eps.length); });
    ctx.aksi('tambah-dok', function () { KB.formDok(ctx, kb, eps, null, ''); });
    ctx.on('click', '[data-dok-ep]', function (e, b) { KB.formDok(ctx, kb, eps, null, b.dataset.dokEp); });
    ctx.on('click', '[data-ubah-ep]', function (e, b) { KB.formEpisode(ctx, kb, eps.find(function (x) { return x.id === b.dataset.ubahEp; })); });
    ctx.on('click', '[data-ubah-dok]', function (e, b) { KB.formDok(ctx, kb, eps, d.dokumen.find(function (x) { return x.id === b.dataset.ubahDok; })); });
    ctx.on('click', '[data-geser]', function (e, b) {
      var i = +b.dataset.i, j = i + (+b.dataset.geser), ids = tampil.map(function (x) { return x.id; }); if (j < 0 || j >= ids.length) return;
      var t = ids[i]; ids[i] = ids[j]; ids[j] = t;
      UI.sibuk(b, TS('kb.episodeUrut', { id_kelas_belajar: kb.id, urutan: ids }, ctx)).then(function () { Router.muatUlang(); }, UI.galat);
    });
    ctx.on('click', '[data-hapus-dok]', function (e, b) { UI.konfirmasi('Hapus dokumen ini?', { bahaya: true, ok: 'Hapus' }).then(function (y) { if (y) TS('kb.dokumenHapus', { id: b.dataset.hapusDok }, ctx).then(function () { UI.toast('Dokumen dihapus.', 'sukses'); Router.muatUlang(); }, UI.galat); }); });
  },
  /* kirim 1 video: server membuat sesi unggah resumable Drive → peramban PUT langsung (mode demo: IndexedDB) */
  kirimVideo: function (kb, f, progres, simpanXhr) {
    return T('kb.sesiUnggah', { id_kelas_belajar: kb.id, mime: f.type || 'video/mp4', nama: f.name, ukuran: f.size, origin: location.origin }, { diam: true }).then(function (r) {
      if (/^demo:/.test(r.url)) { if (!window.DemoVideo) throw new Error('Penyimpanan video demo tidak tersedia.'); return DemoVideo.simpan(f, progres); }
      return new Promise(function (ok, gagal) {
        var x = new XMLHttpRequest(); if (simpanXhr) simpanXhr(x);
        x.open('PUT', r.url); x.setRequestHeader('Content-Type', f.type || 'video/mp4');
        x.upload.onprogress = function (e) { if (e.lengthComputable && progres) progres(e.loaded, e.total); };
        x.onload = function () { try { var j = JSON.parse(x.responseText); if (j.id) return ok(j.id); } catch (e) { } gagal(new Error('Unggah gagal (' + x.status + ').')); };
        x.onerror = function () { gagal(new Error('Koneksi terputus saat mengunggah.')); }; x.onabort = function () { gagal(new Error('Unggahan dibatalkan.')); };
        x.send(f);
      });
    });
  },
  durasi: function (f) {
    return new Promise(function (ok) {
      var v = document.createElement('video'), u = URL.createObjectURL(f), t = setTimeout(function () { ok(''); }, 5000);
      v.preload = 'metadata';
      v.onloadedmetadata = function () { clearTimeout(t); var s = Math.round(v.duration); URL.revokeObjectURL(u); if (!isFinite(s) || s <= 0) return ok(''); var j = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = s % 60; ok((j ? j + ':' + String(m).padStart(2, '0') : m) + ':' + String(d).padStart(2, '0')); };
      v.onerror = function () { clearTimeout(t); URL.revokeObjectURL(u); ok(''); };
      v.src = u;
    });
  },
  idYoutube: function (s) { var m = String(s || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(String(s || '').trim()) ? String(s).trim() : ''); },
  judulBerkas: function (nama) {   // "02_rumus-abc.mp4" → "Rumus abc" (nomor episode sudah tampil terpisah)
    var s = String(nama || '').replace(/\.\w{2,5}$/, '').replace(/_+/g, ' ').replace(/(\S)-(?=\S)/g, '$1 ').replace(/\s+/g, ' ').trim();
    var t = s.replace(/^(ep(isode)?\.?\s*)?\d{1,3}\s*[.)\-:]?\s+/i, ''); s = t || s;
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Episode';
  },
  /* antrean unggah banyak video → 1 kali simpan episode */
  unggahVideo: function (ctx, kb, nEp) {
    var antre = [], sibuk = false, xhr = null, batal = false;
    var m = UI.modal({ judul: 'Unggah Video Episode', lebar: 'lebar', isi:
      '<div class="unggah kb-zona" id="kv-zona">' + ik('upload') + '<div><b>Klik atau seret video ke sini</b></div><div class="mini redup">Boleh beberapa berkas sekaligus (MP4, WebM, MOV; maks. 4 GB per video). Urutan episode mengikuti daftar di bawah.</div><input type="file" accept="video/*" multiple></div>' +
      '<div id="kv-daftar" class="kb-antre"></div>' +
      '<div class="baris antara" style="margin-top:12px"><label class="baris kecil" style="gap:8px">Status episode <select class="masukan" id="kv-status" style="width:auto"><option value="Terbit">Terbit</option><option value="Draf">Draf</option></select></label><span class="mini redup" id="kv-ringkas"></span></div>' +
      '<p class="mini redup" style="margin:8px 0 0">' + (MODE_DEMO ? 'Mode demo: video disimpan di peramban ini saja, tidak dikirim ke server.' : 'Video diunggah langsung ke folder Drive sekolah (bukan lewat server aplikasi). Biarkan jendela ini terbuka sampai selesai.') + '</p>',
      kaki: '<button class="btn" data-tutup type="button">Tutup</button><button class="btn emas" id="kv-mulai" type="button" disabled>' + ik('upload') + ' Unggah & simpan</button>',
      saatTutup: function () { batal = true; if (xhr) try { xhr.abort(); } catch (e) { } } });
    var daftar = $('#kv-daftar', m.el), mulai = $('#kv-mulai', m.el), zona = $('#kv-zona', m.el), inp = $('input[type=file]', zona);
    var gambar = function () {
      daftar.innerHTML = antre.map(function (it, i) {
        var tx = { antri: 'Siap diunggah', unggah: 'Mengunggah ' + (it.p || 0) + '%…', ok: 'Terunggah ✓', gagal: it.pesan || 'Gagal' }[it.st];
        return '<div class="kb-antre-item ' + it.st + '" data-i="' + i + '"><span class="no">' + (nEp + i + 1) + '</span><div class="isi-lebar"><input class="masukan" data-judul="' + i + '" value="' + esc(it.judul) + '" aria-label="Judul episode ' + (nEp + i + 1) + '"' + (sibuk ? ' disabled' : '') + '><div class="mini redup kb-antre-info">' + esc(it.f.name) + ' · ' + F.ukuran(it.f.size) + (it.durasi ? ' · ' + it.durasi : '') + ' · <span class="kb-st">' + esc(tx) + '</span></div><div class="progres emas"' + (it.st === 'antri' ? ' hidden' : '') + '><i style="width:' + (it.st === 'ok' ? 100 : it.p || 0) + '%"></i></div></div>' +
          (sibuk ? '' : '<span class="kb-ep-alat"><button type="button" class="tbl-ikon" title="Naikkan" data-naik="' + i + '"' + (i ? '' : ' disabled') + '>' + ik('chevU', 'k') + '</button><button type="button" class="tbl-ikon" title="Keluarkan dari daftar" data-buang="' + i + '">' + ik('x', 'k') + '</button></span>') + '</div>';
      }).join('');
      var tot = antre.reduce(function (a, x) { return a + x.f.size; }, 0);
      $('#kv-ringkas', m.el).textContent = antre.length ? antre.length + ' video · ' + F.ukuran(tot) + ' · jadi episode ' + (nEp + 1) + (antre.length > 1 ? '–' + (nEp + antre.length) : '') : '';
      mulai.disabled = sibuk || !antre.length;
      zona.hidden = sibuk;
    };
    var perbarui = function (i) {
      var it = antre[i], el = $('.kb-antre-item[data-i="' + i + '"]', daftar); if (!el) return;
      el.className = 'kb-antre-item ' + it.st; var bar = $('.progres', el); bar.hidden = it.st === 'antri'; $('i', bar).style.width = (it.st === 'ok' ? 100 : it.p || 0) + '%';
      $('.kb-st', el).textContent = { antri: 'Siap diunggah', unggah: 'Mengunggah ' + (it.p || 0) + '%…', ok: 'Terunggah ✓', gagal: it.pesan || 'Gagal' }[it.st];
    };
    var tambah = function (files) {
      var baru = Array.prototype.filter.call(files, function (f) { return /^video\//.test(f.type) || /\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(f.name); })
        .sort(function (a, b) { return a.name.localeCompare(b.name, 'id', { numeric: true }); });
      if (!baru.length) return UI.toast('Pilih berkas video.', 'peringatan');
      if (antre.length + baru.length > 40) return UI.toast('Maksimal 40 video sekali unggah.', 'peringatan');
      baru.forEach(function (f) { var it = { f: f, judul: KB.judulBerkas(f.name), st: 'antri', durasi: '' }; antre.push(it); KB.durasi(f).then(function (d) { it.durasi = d; if (!sibuk) gambar(); }); });
      gambar();
    };
    inp.onchange = function () { tambah(inp.files); inp.value = ''; };
    ['dragover', 'dragenter'].forEach(function (ev) { zona.addEventListener(ev, function (e) { e.preventDefault(); zona.classList.add('seret'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { zona.addEventListener(ev, function () { zona.classList.remove('seret'); }); });
    zona.addEventListener('drop', function (e) { e.preventDefault(); tambah(e.dataTransfer.files); });
    daftar.addEventListener('input', function (e) { var i = e.target.dataset.judul; if (i != null) antre[+i].judul = e.target.value; });
    daftar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || sibuk) return;
      if (b.dataset.buang != null) { antre.splice(+b.dataset.buang, 1); gambar(); }
      else if (b.dataset.naik != null) { var i = +b.dataset.naik, t = antre[i]; antre[i] = antre[i - 1]; antre[i - 1] = t; gambar(); }
    });
    mulai.onclick = function () {
      var kosongJudul = antre.findIndex(function (x) { return !String(x.judul).trim(); });
      if (kosongJudul >= 0) { UI.toast('Judul episode ' + (nEp + kosongJudul + 1) + ' masih kosong.', 'peringatan'); var el = $('[data-judul="' + kosongJudul + '"]', daftar); if (el) el.focus(); return; }
      sibuk = true; gambar(); mulai.innerHTML = '<span class="putar"></span> Mengunggah…';
      antre.reduce(function (pr, it, i) {
        return pr.then(function () {
          if (batal || it.st === 'ok') return;
          it.st = 'unggah'; it.p = 0; perbarui(i);
          return KB.kirimVideo(kb, it.f, function (n, t) { it.p = Math.min(99, Math.round(n / t * 100)); perbarui(i); }, function (x) { xhr = x; })
            .then(function (id) { it.st = 'ok'; it.id = id; perbarui(i); }, function (er) { it.st = 'gagal'; it.pesan = er.message; perbarui(i); });
        });
      }, Promise.resolve()).then(function () {
        if (batal) return;
        var siap = antre.filter(function (x) { return x.st === 'ok'; });
        if (!siap.length) { sibuk = false; gambar(); mulai.innerHTML = ik('refresh') + ' Coba lagi'; return; }
        mulai.innerHTML = '<span class="putar"></span> Menyimpan episode…';
        return TS('kb.episodeMassal', { id_kelas_belajar: kb.id, status: $('#kv-status', m.el).value, daftar: siap.map(function (x) { return { judul: x.judul, sumber: 'Drive', id_video: x.id, durasi: x.durasi }; }) }, ctx).then(function (r) {
          antre = antre.filter(function (x) { return x.st !== 'ok'; }); nEp += r.jumlah;
          if (!antre.length) { m.tutup(); UI.toast(r.jumlah + ' episode baru tersimpan.', 'sukses'); Router.muatUlang(); return; }
          sibuk = false; gambar(); mulai.innerHTML = ik('refresh') + ' Coba lagi yang gagal'; UI.toast(r.jumlah + ' episode tersimpan, ' + antre.length + ' video gagal diunggah.', 'peringatan');
        });
      }).catch(function (er) { sibuk = false; gambar(); mulai.innerHTML = ik('upload') + ' Unggah & simpan'; UI.galat(er); });
    };
  },
  /* tempel banyak tautan YouTube → banyak episode */
  tambahYoutube: function (ctx, kb, nEp) {
    var judul = {}, durasi = {};
    var m = UI.modal({ judul: 'Episode dari YouTube', lebar: 'lebar', isi:
      '<div class="bidang"><label for="yt-teks">Tautan video YouTube</label><textarea class="masukan" id="yt-teks" rows="5" placeholder="https://youtu.be/…&#10;Judul episode | https://www.youtube.com/watch?v=…"></textarea><div class="bantu">Satu tautan per baris. Boleh diawali judul lalu tanda <b>|</b>. Pakai video <b>unlisted</b> agar hanya siswa yang mendapat tautannya.</div></div>' +
      '<div id="yt-daftar" class="kb-antre" style="margin-top:12px"></div>' +
      '<div class="baris antara" style="margin-top:12px"><label class="baris kecil" style="gap:8px">Status episode <select class="masukan" id="yt-status" style="width:auto"><option value="Terbit">Terbit</option><option value="Draf">Draf</option></select></label><span class="mini redup" id="yt-ringkas"></span></div>',
      kaki: '<button class="btn" data-tutup type="button">Batal</button><button class="btn emas" id="yt-simpan" type="button" disabled>' + ik('check') + ' Simpan episode</button>' });
    var teks = $('#yt-teks', m.el), daftar = $('#yt-daftar', m.el), tombol = $('#yt-simpan', m.el), item = [];
    var urai = function () {
      var salah = 0;
      item = teks.value.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
        var bag = l.split('|'), url = bag.pop().trim(), j = bag.join('|').trim(), id = KB.idYoutube(url);
        if (!id) { salah++; return null; }
        return { id: id, judulAwal: j };
      }).filter(Boolean);
      daftar.innerHTML = item.map(function (x, i) {
        var no = nEp + i + 1, j = judul[x.id + '|' + i] != null ? judul[x.id + '|' + i] : (x.judulAwal || 'Episode ' + no);
        return '<div class="kb-antre-item ok"><img class="kb-yt-gambar" loading="lazy" alt="" onerror="this.style.visibility=\'hidden\'" src="https://i.ytimg.com/vi/' + esc(x.id) + '/mqdefault.jpg"><span class="no">' + no + '</span><div class="isi-lebar"><input class="masukan" data-j="' + i + '" value="' + esc(j) + '" aria-label="Judul episode ' + no + '"><div class="baris mini redup" style="gap:6px;margin-top:4px">youtu.be/' + esc(x.id) + ' · durasi <input class="masukan kb-durasi" data-d="' + i + '" value="' + esc(durasi[x.id + '|' + i] || '') + '" placeholder="mm:dd" aria-label="Durasi episode ' + no + '"></div></div></div>';
      }).join('') + (salah ? '<div class="mini" style="color:var(--merah)">' + salah + ' baris bukan tautan YouTube yang valid dan dilewati.</div>' : '');
      $('#yt-ringkas', m.el).textContent = item.length ? item.length + ' video · jadi episode ' + (nEp + 1) + (item.length > 1 ? '–' + (nEp + item.length) : '') : '';
      tombol.disabled = !item.length;
    };
    teks.addEventListener('input', debounce(urai, 250));
    daftar.addEventListener('input', function (e) { var t = e.target; if (t.dataset.j != null) judul[item[+t.dataset.j].id + '|' + t.dataset.j] = t.value; if (t.dataset.d != null) durasi[item[+t.dataset.d].id + '|' + t.dataset.d] = t.value; });
    tombol.onclick = function () {
      var rows = item.map(function (x, i) { return { judul: ($('[data-j="' + i + '"]', daftar).value || '').trim(), sumber: 'YouTube', id_video: x.id, durasi: ($('[data-d="' + i + '"]', daftar).value || '').trim() }; });
      var k = rows.findIndex(function (r) { return !r.judul; }); if (k >= 0) { UI.toast('Judul episode ' + (nEp + k + 1) + ' masih kosong.', 'peringatan'); $('[data-j="' + k + '"]', daftar).focus(); return; }
      UI.sibuk(tombol, TS('kb.episodeMassal', { id_kelas_belajar: kb.id, status: $('#yt-status', m.el).value, daftar: rows }, ctx)).then(function (r) { m.tutup(); UI.toast(r.jumlah + ' episode baru tersimpan.', 'sukses'); Router.muatUlang(); }, UI.galat);
    };
  },
  formDok: function (ctx, kb, eps, dok, idEp) {
    var tautan = dok && /^https?:\/\//i.test(dok.id_file);
    UI.formModal({ judul: dok ? 'Ubah Dokumen Materi' : 'Tambah Dokumen Materi', sukses: dok ? 'Dokumen diperbarui.' : 'Dokumen tersimpan.', berkas: { asli: true },
      nilai: dok ? Object.assign({}, dok, { sumber: tautan ? 'Tautan' : 'Berkas', url: tautan ? dok.id_file : '' }) : { jenis: 'Modul', sumber: 'Berkas', id_episode: idEp || '' },
      bidang: [{ k: 'sumber', label: 'Sumber', tipe: 'pilih', kosong: false, penuh: true, opsi: [['Berkas', 'Unggah berkas dari perangkat'], ['Tautan', 'Tautan (Google Drive/Docs/Slides, Canva, situs web)']] },
        { k: 'berkas', label: dok && !tautan ? 'Ganti berkas (opsional)' : 'Berkas (PDF, Word, PowerPoint, Excel, gambar · maks. 8 MB)', tipe: 'berkas', terima: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,image/*', bantu: 'Berkas lebih besar? Simpan di Google Drive lalu pilih sumber Tautan.' },
        { k: 'url', label: 'Tautan', tipe: 'url', penuh: true, ph: 'https://docs.google.com/…', bantu: 'Pastikan aksesnya "Siapa saja yang memiliki link" agar siswa bisa membuka.' },
        { k: 'judul', label: 'Judul dokumen', penuh: true, ph: 'Kosongkan untuk memakai nama berkas' },
        { k: 'jenis', label: 'Jenis', tipe: 'pilih', kosong: false, opsi: ['Modul', 'Ringkasan', 'LKPD', 'Latihan', 'Slide', 'Rubrik', 'Tautan', 'Lainnya'] },
        { k: 'id_episode', label: 'Terkait episode', tipe: 'pilih', kosong: '— Umum (semua episode) —', opsi: eps.map(function (e) { return [e.id, e.urutan + '. ' + e.judul]; }) }],
      saatBuka: function (m, frm) {
        var pilih = $('[name=sumber]', frm), atur = function () { var t = pilih.value === 'Tautan'; $('.bidang[data-k=berkas]', frm).hidden = t; $('.bidang[data-k=url]', frm).hidden = !t; var j = $('[name=jenis]', frm); if (t && j.value === 'Modul' && !dok) j.value = 'Tautan'; };
        pilih.onchange = atur; atur();
      },
      simpan: function (dt) {
        if (dt.sumber === 'Berkas' && !dt.berkas && !(dok && !tautan)) throw new ApiError('VALIDATION', 'Pilih berkas dokumen.', { berkas: 'Wajib' });
        if (dt.sumber === 'Tautan' && !/^https?:\/\/\S+\.\S+/i.test(dt.url || '')) throw new ApiError('VALIDATION', 'Tautan harus diawali https://', { url: 'Tempel tautan lengkap' });
        var p = Object.assign({ id_kelas_belajar: kb.id }, dt); if (dok) p.id = dok.id; if (dt.sumber !== 'Berkas') delete p.berkas;
        return TS('kb.dokumenSimpan', p, ctx);
      } });
  },
  formEpisode: function (ctx, kb, ep) {
    var m = UI.formModal({ judul: ep ? 'Ubah Episode ' + ep.urutan : 'Tambah Episode', sukses: 'Episode tersimpan.', nilai: ep ? Object.assign({}, ep, { id_video: ep.sumber === 'YouTube' ? 'https://youtu.be/' + ep.id_video : ep.id_video, status: ep.status === 'Terbit' ? 'Terbit' : 'Draf' }) : { sumber: 'YouTube', status: 'Terbit' },
      bidang: [{ k: 'judul', label: 'Judul episode', wajib: true, penuh: true }, { k: 'sumber', label: 'Sumber video', tipe: 'pilih', kosong: false, opsi: [['YouTube', 'YouTube (unlisted)'], ['Drive', 'Video unggahan (Drive)']] }, { k: 'durasi', label: 'Durasi', ph: 'mis. 12:30' },
        { k: 'id_video', label: 'Tautan YouTube / ID video Drive', wajib: true, penuh: true, ph: 'https://youtu.be/…', bantu: 'Atau ganti dengan video dari perangkat (otomatis mengisi kolom ini).' },
        { tipe: 'html', html: '<div class="baris"><button type="button" class="btn kecil" id="unggah-video">' + ik('upload', 'k') + ' ' + (ep ? 'Ganti dengan video lain' : 'Unggah video') + '</button><span class="mini redup" id="status-unggah"></span></div><div class="progres emas" style="margin-top:6px" hidden id="bar-unggah"><i style="width:0"></i></div>' },
        { k: 'deskripsi', label: 'Deskripsi / tugas singkat', tipe: 'area', baris: 3 }, { k: 'status', label: 'Status', tipe: 'pilih', kosong: false, opsi: ['Terbit', 'Draf'] }],
      tombol: 'Simpan Episode',
      simpan: function (d) { var row = Object.assign({ id_kelas_belajar: kb.id }, d); if (ep) row.id = ep.id; return TS('kb.episodeSimpan', { row: row }, ctx); } });
    if (ep) $('.modal-kaki', m.el).insertAdjacentHTML('afterbegin', '<button class="btn merah" type="button" id="hapus-ep" style="margin-right:auto">' + ik('trash', 'k') + ' Hapus</button>');
    var he = $('#hapus-ep', m.el); if (he) he.onclick = function () { UI.konfirmasi('Hapus episode <b>' + esc(ep.judul) + '</b>? Nomor episode sesudahnya ikut bergeser.', { bahaya: true, ok: 'Hapus' }).then(function (y) { if (y) TS('kb.episodeHapus', { id: ep.id }, ctx).then(function () { m.tutup(); UI.toast('Episode dihapus.', 'sukses'); Router.ke('kelas-belajar', { id: kb.id }); }, UI.galat); }); };
    $('#unggah-video', m.el).onclick = function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'video/*';
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return; var stt = $('#status-unggah', m.el), bar = $('#bar-unggah', m.el), simpan = $('[data-simpan]', m.el);
        stt.textContent = 'Menyiapkan unggahan…'; bar.hidden = false; simpan.disabled = true;
        KB.durasi(f).then(function (d) { if (d) $('[name=durasi]', m.el).value = d; });
        KB.kirimVideo(kb, f, function (n, t) { var p = Math.round(n / t * 100); $('i', bar).style.width = p + '%'; stt.textContent = 'Mengunggah ' + p + '% · ' + F.ukuran(n) + ' / ' + F.ukuran(t); })
          .then(function (id) { $('[name=sumber]', m.el).value = 'Drive'; $('[name=id_video]', m.el).value = id; var j = $('[name=judul]', m.el); if (!j.value) j.value = KB.judulBerkas(f.name); stt.textContent = 'Selesai ✓ Klik Simpan Episode.'; simpan.disabled = false; },
            function (er) { stt.textContent = er.message; simpan.disabled = false; UI.galat(er); });
      };
      inp.click();
    };
  },
  supervisi: function (ctx, rows) {
    Tabel.buat($('#t-sup', ctx.el), {
      judul: 'Supervisi Kelas Belajar per Guru', ikon: 'shieldCheck', data: rows, kunci: 'NIP', st: ctx.st.sup = ctx.st.sup || {}, ekspor: { nama: 'Supervisi Kelas Belajar' },
      kolom: [{ k: 'guru', label: 'Guru', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v) + '<div><b>' + esc(v) + '</b><small>' + esc(r.NIP) + '</small></div></div>'; } }, { k: 'kelas', label: 'Kelas belajar', angka: true }, { k: 'terbit', label: 'Terbit', angka: true }, { k: 'episode', label: 'Episode', angka: true }, { k: 'dokumen', label: 'Dokumen', angka: true },
        { k: 'rataProgres', label: 'Rata progres siswa', fmt: function (v) { return '<div style="min-width:120px">' + Grafik.progres(v) + '<span class="mini">' + v + '%</span></div>'; }, ekspor: function (r) { return r.rataProgres; } }, { k: 'lengkap', label: 'Kelengkapan', fmt: function (v) { return lencana(v); } }],
      filter: [{ k: 'lengkap', label: 'Kelengkapan' }]
    });
  }
};

/* ---------- REKAPITULASI KBM ---------- */
Router.daftar('rekap-kbm', {
  judul: 'Rekapitulasi KBM', kerangka: 'tabel',
  muat: function (q) { return [['kbm.rekap', q.per && q.per !== 'guru' ? { per: q.per } : {}]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], per = ctx.q.per || 'guru', label = { guru: 'Guru', kelas: 'Kelas', mapel: 'Mata Pelajaran' }[per];
      var tot = rows.reduce(function (a, r) { a.sesi += r.sesi; a.valid += r.valid; a.menunggu += r.menunggu; a.hadir += r.hadir; a.total += r.total; return a; }, { sesi: 0, valid: 0, menunggu: 0, hadir: 0, total: 0 });
      ctx.el.innerHTML = UI.tab([['guru', 'Per Guru', 'user'], ['kelas', 'Per Kelas', 'layers'], ['mapel', 'Per Mapel', 'book']], per) +
        '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Total Sesi KBM', n: F.angka(tot.sesi), ikon: 'book' }) + kpi({ t: 'Jurnal Valid', n: F.persen(tot.sesi ? tot.valid / tot.sesi * 100 : 0), k: F.angka(tot.valid) + ' jurnal', ikon: 'checkCircle', warna: 'biru' }) + kpi({ t: 'Menunggu Validasi', n: F.angka(tot.menunggu), ikon: 'clock', warna: 'emas' }) + kpi({ t: 'Kehadiran Siswa', n: F.persen(tot.total ? tot.hadir / tot.total * 100 : 0), k: F.angka(tot.hadir) + ' dari ' + F.angka(tot.total), ikon: 'users', warna: 'ungu' }) + '</div>' +
        '<div class="grid g84"><div id="t-rekap"></div>' + kartu('% Kehadiran Siswa per ' + label, Grafik.horizontal(rows.slice().sort(function (a, b) { return b.persenHadir - a.persenHadir; }).slice(0, 12).map(function (r) { return { l: r.nama, v: r.persenHadir, w: r.persenHadir < 80 ? '#c5221f' : '#1B5E3F' }; }), { maks: 100, fmt: function (v) { return v + '%'; } }), { ikon: 'chart' }) + '</div>';
      ctx.aksi('tab', function (d) { Router.ke('rekap-kbm', { per: d.v === 'guru' ? '' : d.v }); });
      Tabel.buat($('#t-rekap', ctx.el), {
        judul: 'Rekap per ' + label, ikon: 'chart', data: rows, kunci: 'kunci', st: ctx.st[per] = ctx.st[per] || {}, ekspor: { nama: 'Rekap KBM per ' + label }, urutAwal: ['sesi', -1],
        kolom: [{ k: 'nama', label: label, fmt: function (v) { return '<b>' + esc(v) + '</b>'; } }, { k: 'sesi', label: 'Sesi', angka: true }, { k: 'valid', label: 'Valid', angka: true }, { k: 'menunggu', label: 'Menunggu', angka: true }, { k: 'ditolak', label: 'Ditolak', angka: true },
          { k: 'persenValid', label: '% Valid', angka: true, fmt: function (v) { return v + '%'; } }, { k: 'persenHadir', label: '% Hadir', angka: true, fmt: function (v) { return '<b style="color:' + (v < 80 ? 'var(--merah)' : 'var(--hijau-teks)') + '">' + v + '%</b>'; } }]
      });
    });
  }
});

