/* =====================================================================
 * SIMONIKA — Kinerja: E-Kinerja (SKP), Kartu Kendali Mutu, Portofolio
 * Inovasi Guru, Berkasku (arsip dokumen lembaga)
 * ===================================================================== */
var ASPEK_MUTU = ['Perencanaan Pembelajaran', 'Pelaksanaan KBM', 'Penilaian Pembelajaran', 'Administrasi Guru', 'Kedisiplinan', 'Akhlak & Keteladanan'];
var KATEGORI_BERKAS = ['Surat Masuk', 'Surat Keluar', 'SK', 'Akreditasi', 'Ijazah-Sertifikat', 'KK-SK', 'Dokumen Lembaga'];
function periodeOpsi() { var y = +String(Sesi.setting('TA_AKTIF', '2026/2027')).slice(0, 4) || new Date().getFullYear(); return [y + '-S1', (y + 1) + '-S2', (y - 1) + '-S2', (y - 1) + '-S1'].map(function (p) { return [p, p.replace('-S1', ' Semester Ganjil').replace('-S2', ' Semester Genap')]; }); }
function tombolBukti(id) { return id ? '<button class="btn kecil hantu" data-bukti="' + esc(id) + '">' + ik('file', 'k') + ' Bukti</button>' : ''; }

/* alur ajukan → nilai (SKP & Inovasi) dipakai bersama */
var Alur = {
  pasang: function (ctx, rows, aksi, judul) {
    ctx.on('click', '[data-bukti]', function (e, b) { Berkas.lihat(b.dataset.bukti, 'Bukti ' + judul); });
    ctx.on('click', '[data-ajukan]', function (e, b) { UI.konfirmasi('Ajukan ' + judul + ' ini untuk dinilai Kepala Sekolah? Setelah diajukan, data tidak dapat diubah.', { ok: 'Ajukan' }).then(function (y) { if (y) UI.sibuk(b, TS(aksi + '.ajukan', { id: b.dataset.ajukan }, ctx)).then(function () { UI.toast('Diajukan.', 'sukses'); Router.muatUlang(); }, UI.galat); }); });
    ctx.on('click', '[data-nilai]', function (e, b) {
      var r = rows.find(function (x) { return x.id === b.dataset.nilai; });
      UI.formModal({ judul: 'Penilaian ' + judul + ' · ' + (r._pegawai || r._nama || ''), tombol: 'Simpan Penilaian', sukses: 'Penilaian tersimpan.', nilai: { keputusan: 'Valid', nilai: r.nilai || '' },
        atas: '<table class="t" style="margin-bottom:14px">' + (r.indikator ? '<tr><td class="redup">Indikator</td><td><b>' + esc(r.indikator) + '</b></td></tr>' : '<tr><td class="redup">Judul</td><td><b>' + esc(r.judul) + '</b></td></tr>') + '<tr><td class="redup">Uraian</td><td>' + esc(r.uraian) + '</td></tr>' + (r.target ? '<tr><td class="redup">Target / realisasi</td><td>' + esc(r.target) + ' / ' + esc(r.realisasi || '–') + '</td></tr>' : '') + (r.tautan ? '<tr><td class="redup">Tautan</td><td><a target="_blank" rel="noopener" href="' + esc(r.tautan) + '">' + esc(r.tautan) + '</a></td></tr>' : '') + '<tr><td class="redup">Bukti</td><td>' + (r.bukti_id ? tombolBukti(r.bukti_id) : '<span class="redup">tidak ada</span>') + '</td></tr></table>',
        bidang: [{ k: 'keputusan', label: 'Keputusan', tipe: 'pilih', kosong: false, opsi: [['Valid', 'Valid (final)'], ['Dinilai', 'Dinilai (sementara)'], ['Ditolak', 'Kembalikan untuk revisi']] }, { k: 'nilai', label: 'Nilai (0–100)', tipe: 'angka', min: 0, max: 100 }, { k: 'catatan', label: 'Catatan untuk pegawai', tipe: 'area', baris: 2 }],
        saatBuka: function (m) { var bb = $('[data-bukti]', m.el); if (bb) bb.onclick = function () { Berkas.lihat(r.bukti_id, 'Bukti'); }; },
        simpan: function (d) { return TS(aksi + '.nilai', Object.assign({ id: r.id }, d), ctx); } });
    });
  },
  tombol: function (r, aksi) {
    var milik = r.NIP === (Sesi.me.nip || Sesi.me.ref) || Sesi.punya('SA');
    return tombolBukti(r.bukti_id) + (milik && ['Draft', 'Ditolak'].indexOf(r.status) >= 0 ? '<button class="btn kecil emas" data-ajukan="' + esc(r.id) + '">' + ik('send', 'k') + ' Ajukan</button>' : '') +
      (Sesi.punya('SA KS') && ['Diajukan', 'Dinilai'].indexOf(r.status) >= 0 ? '<button class="btn kecil hijau" data-nilai="' + esc(r.id) + '">' + ik('award', 'k') + ' Nilai</button>' : '');
  }
};

/* ---------- E-KINERJA / SKP ---------- */
Router.daftar('ekinerja', {
  judul: 'E-Kinerja (SKP)', kerangka: 'tabel',
  sub: function () { return 'Sasaran Kinerja Pegawai · validasi berjenjang Kepala Sekolah'; },
  muat: function () { return [['res.list', { r: 'skp' }]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], semua = Sesi.punya('SA KS WK KY PP'), n = {}; rows.forEach(function (r) { n[r.status] = (n[r.status] || 0) + 1; });
      var dinilai = rows.filter(function (r) { return r.nilai !== '' && r.nilai != null; }), rata = dinilai.length ? Math.round(dinilai.reduce(function (a, r) { return a + (+r.nilai || 0); }, 0) / dinilai.length) : 0;
      ctx.el.innerHTML = '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Total SKP', n: rows.length, k: (n.Draft || 0) + ' draft', ikon: 'clipboard' }) + kpi({ t: 'Menunggu Penilaian', n: (n.Diajukan || 0) + (n.Dinilai || 0), ikon: 'clock', warna: 'emas' }) + kpi({ t: 'Valid', n: n.Valid || 0, k: (n.Ditolak || 0) + ' dikembalikan', ikon: 'checkCircle', warna: 'biru' }) + kpi({ t: 'Rata-rata Nilai', n: rata, ikon: 'award', warna: 'ungu' }) + '</div>' +
        (Sesi.punya('GR TU') ? '<div class="info" style="margin-bottom:16px">' + ik('info') + '<span>Isi indikator & bukti dukung (foto/PDF), lalu klik <b>Ajukan</b>. Kepala Sekolah menilai; data yang dikembalikan dapat diperbaiki lalu diajukan ulang.</span></div>' : '') + '<div id="t-skp"></div>';
      Sumber.tabel($('#t-skp', ctx.el), ctx, rows, {
        r: 'skp', judul: semua ? 'SKP Seluruh Pegawai' : 'SKP Saya', ikon: 'clipboard', tulis: Sesi.punya('SA GR TU'), satuan: 'SKP', labelHapus: 'indikator', tombolTambah: 'Tambah SKP',
        ubah: function (r) { return (r.NIP === (Sesi.me.nip || Sesi.me.ref) || Sesi.punya('SA')) && ['Draft', 'Ditolak'].indexOf(r.status) >= 0; }, hapus: function (r) { return (r.NIP === (Sesi.me.nip || Sesi.me.ref) || Sesi.punya('SA')) && r.status === 'Draft'; },
        kolom: [semua ? { k: '_pegawai', label: 'Pegawai', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v) + '<div><b>' + esc(v) + '</b><small>' + esc(r.NIP) + '</small></div></div>'; } } : null,
          { k: 'periode', label: 'Periode' }, { k: 'indikator', label: 'Indikator', fmt: function (v, r) { return '<b>' + esc(v) + '</b><div class="mini redup potong" style="max-width:320px">' + esc(r.uraian) + '</div>'; } },
          { k: 'target', label: 'Target' }, { k: 'realisasi', label: 'Realisasi' }, { k: 'nilai', label: 'Nilai', angka: true, fmt: function (v) { return v === '' || v == null ? '–' : '<b>' + esc(v) + '</b>'; } },
          { k: 'status', label: 'Status', fmt: function (v, r) { return lencana(v) + (r.catatan ? '<div class="mini redup" title="' + esc(r.catatan) + '">' + ik('chat', 'k') + ' catatan</div>' : ''); } }],
        filter: [{ k: 'status', label: 'Status' }, { k: 'periode', label: 'Periode' }].concat(semua ? [{ k: '_pegawai', label: 'Pegawai' }] : []),
        nilaiBaru: { periode: periodeOpsi()[0][0] },
        bidang: [{ k: 'periode', label: 'Periode', tipe: 'pilih', kosong: false, opsi: periodeOpsi(), wajib: true }, { k: 'indikator', label: 'Indikator kinerja', wajib: true, daftar: ['Menyusun perangkat pembelajaran', 'Melaksanakan pembelajaran', 'Melaksanakan penilaian', 'Membimbing kegiatan ekstrakurikuler', 'Pengembangan keprofesian berkelanjutan', 'Tugas tambahan'] },
          { k: 'uraian', label: 'Uraian kegiatan', tipe: 'area', wajib: true }, { k: 'target', label: 'Target', ph: 'mis. 100% / 2 dokumen' }, { k: 'realisasi', label: 'Realisasi', ph: 'mis. 95%' }],
        berkas: { label: 'Bukti dukung (foto/PDF, maks. 8 MB)', terima: 'image/*,application/pdf', kolom: 'bukti_id' },
        aksiLain: function (r) { return Alur.tombol(r, 'skp') + (Sesi.punya('PP SA') ? '<button class="btn kecil" data-sup="' + esc(r.id) + '">' + ik('chat', 'k') + ' Supervisi</button>' : ''); },
        klik: function (r) { UI.modal({ judul: 'SKP · ' + r.indikator, isi: '<table class="t">' + [['Pegawai', r._pegawai], ['Periode', r.periode], ['Uraian', r.uraian], ['Target', r.target], ['Realisasi', r.realisasi], ['Nilai', r.nilai], ['Status', r.status], ['Penilai', r.penilai], ['Catatan', r.catatan]].map(function (x) { return '<tr><td class="redup" style="width:28%">' + x[0] + '</td><td style="white-space:pre-wrap">' + esc(x[1] || '–') + '</td></tr>'; }).join('') + '</table>' }); }
      });
      Alur.pasang(ctx, rows, 'skp', 'SKP');
      ctx.on('click', '[data-sup]', function (e, b) { UI.konfirmasi('Catatan supervisi untuk SKP ini (tercatat dengan nama Anda).', { judul: 'Supervisi SKP', ok: 'Simpan', input: { label: 'Catatan', area: true, wajib: true } }).then(function (v) { if (v) TS('skp.supervisi', { id: b.dataset.sup, catatan: v }, ctx).then(function () { UI.toast('Catatan supervisi tersimpan.', 'sukses'); Router.muatUlang(); }, UI.galat); }); });
    });
  }
});

/* ---------- KARTU KENDALI MUTU ---------- */
Router.daftar('kendali-mutu', {
  judul: 'Kartu Kendali Mutu', kerangka: 'tabel',
  sub: function () { return 'Supervisi akademik guru · 6 aspek mutu'; },
  muat: function () { var a = [['res.list', { r: 'kendali-mutu' }]]; if (Sesi.me && Sesi.punya('SA KS WK')) a.push(['res.list', { r: 'pegawai' }]); return a; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], peg = (h[1] || []).filter(function (p) { return /guru|bk/i.test(p.kategori || 'Guru'); }), tulis = Sesi.punya('SA KS WK');
      var per = {}; rows.forEach(function (r) { var g = per[r.NIP] = per[r.NIP] || { nama: r._guru, NIP: r.NIP, aspek: {}, n: 0, total: 0 }; g.aspek[r.aspek] = +r.skor; g.n++; g.total += +r.skor || 0; });
      var guru = Object.keys(per).map(function (k) { var g = per[k]; g.rata = Math.round(g.total / g.n); return g; }).sort(function (a, b) { return b.rata - a.rata; });
      var rataAspek = ASPEK_MUTU.map(function (a) { var v = rows.filter(function (r) { return r.aspek === a; }); return { l: a, v: v.length ? Math.round(v.reduce(function (s, r) { return s + (+r.skor || 0); }, 0) / v.length) : 0 }; });
      ctx.el.innerHTML = '<div class="grid g2" style="margin-bottom:18px">' + kartu(tulis ? 'Rata-rata per Aspek (sekolah)' : 'Skor Mutu Saya per Aspek', Grafik.horizontal(rataAspek.map(function (x) { return { l: x.l, v: x.v, w: x.v < 70 ? '#c5221f' : x.v < 85 ? '#F2A81D' : '#1B5E3F' }; }), { maks: 100 }), { ikon: 'target' }) +
        kartu('Peringkat Rata-rata Guru', guru.length ? guru.slice(0, 8).map(function (g) { return '<div class="item-daftar">' + avatar(g.nama) + '<div class="isi-lebar"><b>' + esc(g.nama) + '</b><div class="mini redup">' + g.n + ' aspek dinilai</div></div>' + Grafik.cincin(g.rata, { ukuran: 52 }) + '</div>'; }).join('') : kosong('Belum ada penilaian.', 'shieldCheck'), { ikon: 'award' }) + '</div><div id="t-mutu"></div>';
      Sumber.tabel($('#t-mutu', ctx.el), ctx, rows, {
        r: 'kendali-mutu', judul: 'Rincian Kartu Kendali Mutu', ikon: 'shieldCheck', tulis: tulis, satuan: 'Penilaian Mutu', labelHapus: 'aspek', tombolTambah: 'Nilai Guru',
        kolom: [{ k: '_guru', label: 'Guru', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v) + '<div><b>' + esc(v) + '</b><small>' + esc(r.NIP) + '</small></div></div>'; } }, { k: 'periode', label: 'Periode' }, { k: 'aspek', label: 'Aspek' },
          { k: 'skor', label: 'Skor', angka: true, fmt: function (v) { return '<b style="color:' + (+v < 70 ? 'var(--merah)' : +v < 85 ? 'var(--emas-teks)' : 'var(--hijau-teks)') + '">' + esc(v) + '</b>'; } }, { k: 'catatan', label: 'Catatan' }, { k: 'supervisor', label: 'Supervisor' }, { k: 'tanggal', label: 'Tanggal', fmt: F.tgl }],
        filter: [{ k: '_guru', label: 'Guru' }, { k: 'aspek', label: 'Aspek' }, { k: 'periode', label: 'Periode' }],
        bidang: function () { return dasarMutu().concat([{ k: 'aspek', label: 'Aspek', tipe: 'pilih', kosong: false, opsi: ASPEK_MUTU }, { k: 'skor', label: 'Skor (0–100)', tipe: 'angka', min: 0, max: 100, wajib: true }, { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2 }]); },
        /* tambah: 6 aspek sekaligus; dikirim paralel, yang terakhir membawa _sesudah agar daftar langsung segar */
        tambah: function () {
          UI.formModal({ judul: 'Nilai Kartu Kendali Mutu', lebar: 'lebar', nilai: { periode: periodeOpsi()[0][0] }, sukses: 'Penilaian mutu tersimpan.',
            bidang: dasarMutu().concat([{ tipe: 'judul', label: 'Skor tiap aspek (0–100) — kosongkan yang belum dinilai' }]).concat(ASPEK_MUTU.map(function (a, i) { return { k: 'skor_' + i, label: a, tipe: 'angka', min: 0, max: 100 }; })).concat([{ k: 'catatan', label: 'Catatan umum', tipe: 'area', baris: 2 }]),
            simpan: function (d) {
              var daftar = ASPEK_MUTU.map(function (a, i) { return { NIP: d.NIP, periode: d.periode, aspek: a, skor: d['skor_' + i], catatan: d.catatan }; }).filter(function (x) { return x.skor !== '' && x.skor != null; });
              if (!daftar.length) throw new ApiError('VALIDATION', 'Isi minimal satu skor aspek.');
              return Promise.all(daftar.slice(0, -1).map(function (row) { return T('res.save', { r: 'kendali-mutu', row: row }); })).then(function () { return TS('res.save', { r: 'kendali-mutu', row: daftar[daftar.length - 1] }, ctx); });
            } });
        }
      });
      function dasarMutu() { return [{ k: 'NIP', label: 'Guru', tipe: 'pilih', wajib: true, penuh: true, opsi: peg.map(function (p) { return [p.NIP, p.nama + ' (' + (p.jabatan || p.kategori) + ')']; }) }, { k: 'periode', label: 'Periode', tipe: 'pilih', kosong: false, opsi: periodeOpsi() }]; }
    });
  }
});

/* ---------- PORTOFOLIO INOVASI GURU ---------- */
Router.daftar('inovasi', {
  judul: 'Portofolio Inovasi Guru', kerangka: 'tabel',
  muat: function () { return [['res.list', { r: 'inovasi' }]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], semua = Sesi.punya('SA KS WK KY PP'), n = {}; rows.forEach(function (r) { n[r.status] = (n[r.status] || 0) + 1; });
      var kat = {}; rows.forEach(function (r) { kat[r.kategori || 'Lainnya'] = (kat[r.kategori || 'Lainnya'] || 0) + 1; });
      ctx.el.innerHTML = '<div class="grid g84" style="margin-bottom:18px"><div class="grid g3" style="align-content:start">' + kpi({ t: 'Karya Inovasi', n: rows.length, ikon: 'bulb' }) + kpi({ t: 'Menunggu Penilaian', n: (n.Diajukan || 0) + (n.Dinilai || 0), ikon: 'clock', warna: 'emas' }) + kpi({ t: 'Tervalidasi', n: n.Valid || 0, ikon: 'award', warna: 'biru' }) + '</div>' +
        kartu('Kategori', Object.keys(kat).length ? Grafik.donat(Object.keys(kat).map(function (k) { return { l: k, v: kat[k] }; }), { sub: 'karya', ukuran: 120 }) : kosong('Belum ada karya.', 'bulb'), { ikon: 'chart' }) + '</div><div id="t-ino"></div>';
      Sumber.tabel($('#t-ino', ctx.el), ctx, rows, {
        r: 'inovasi', judul: semua ? 'Inovasi Seluruh Guru' : 'Inovasi Saya', ikon: 'bulb', tulis: Sesi.punya('SA GR'), satuan: 'Inovasi', tombolTambah: 'Tambah Karya',
        ubah: function (r) { return (r.NIP === (Sesi.me.nip || Sesi.me.ref) || Sesi.punya('SA')) && ['Draft', 'Ditolak'].indexOf(r.status) >= 0; }, hapus: function (r) { return (r.NIP === (Sesi.me.nip || Sesi.me.ref) || Sesi.punya('SA')) && r.status === 'Draft'; },
        kolom: [{ k: 'judul', label: 'Judul karya', fmt: function (v, r) { return '<b>' + esc(v) + '</b><div class="mini redup potong" style="max-width:340px">' + esc(r.uraian) + '</div>' + (r.tautan ? '<a class="mini" target="_blank" rel="noopener" href="' + esc(r.tautan) + '">' + ik('link', 'k') + ' tautan</a>' : ''); } },
          semua ? { k: '_pegawai', label: 'Guru' } : null, { k: 'kategori', label: 'Kategori' }, { k: 'tanggal', label: 'Tanggal', fmt: F.tgl }, { k: 'nilai', label: 'Nilai', angka: true }, { k: 'status', label: 'Status', fmt: function (v) { return lencana(v); } }],
        filter: [{ k: 'status', label: 'Status' }, { k: 'kategori', label: 'Kategori' }],
        bidang: [{ k: 'judul', label: 'Judul karya inovasi', wajib: true, penuh: true }, { k: 'kategori', label: 'Kategori', daftar: ['Metode Pembelajaran', 'Media Pembelajaran', 'Asesmen', 'Karya Tulis / PTK', 'Teknologi Pendidikan', 'Pembinaan Karakter', 'Lainnya'] },
          { k: 'tautan', label: 'Tautan (video/blog/jurnal)', tipe: 'url', ph: 'https://' }, { k: 'uraian', label: 'Uraian singkat & dampak', tipe: 'area', wajib: true }],
        berkas: { label: 'Bukti karya (foto/PDF)', terima: 'image/*,application/pdf', kolom: 'bukti_id' },
        aksiLain: function (r) { return Alur.tombol(r, 'inovasi'); }
      });
      Alur.pasang(ctx, rows, 'inovasi', 'Inovasi');
    });
  }
});

/* ---------- BERKASKU (ARSIP) ---------- */
Router.daftar('berkasku', {
  judul: 'Berkasku (Arsip Digital)', kerangka: 'tabel',
  sub: function () { return 'Surat, SK, dokumen akreditasi · tersimpan privat di Google Drive sekolah'; },
  muat: function () { return [['res.list', { r: 'berkasku' }]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], kat = ctx.st.kat || '', jml = {}; rows.forEach(function (r) { jml[r.kategori] = (jml[r.kategori] || 0) + 1; });
      ctx.el.innerHTML = '<div class="menu-grid" style="margin-bottom:18px">' + [['', 'Semua', 'folder', rows.length]].concat(KATEGORI_BERKAS.map(function (k) { return [k, k, k === 'Akreditasi' ? 'award' : /surat/i.test(k) ? 'mail' : k === 'SK' ? 'file' : 'folder', jml[k] || 0]; })).map(function (x) { return '<a class="kartu klik" data-aksi="kat" data-v="' + esc(x[0]) + '" style="' + (x[0] === kat ? 'border-color:var(--emas);background:var(--emas-lembut)' : '') + '"><span class="baris antara" style="width:100%"><span class="ik-kotak">' + ik(x[2]) + '</span><b style="font:700 20px var(--f-judul)">' + x[3] + '</b></span>' + esc(x[1]) + '</a>'; }).join('') + '</div><div id="t-brk"></div>';
      ctx.aksi('kat', function (d) { ctx.st.kat = d.v; (ctx.st.berkasku = ctx.st.berkasku || {}).f = { kategori: d.v }; Router.render(ctx.id, ctx.q, { diam: true }); });
      if (!ctx.st.berkasku) ctx.st.berkasku = { f: { kategori: kat } };
      Sumber.tabel($('#t-brk', ctx.el), ctx, rows, {
        r: 'berkasku', judul: kat || 'Semua Berkas', ikon: 'folder', tulis: Sesi.punya('SA KS TU GR'), satuan: 'Berkas', tombolTambah: 'Unggah Berkas',
        ubah: function (r) { return Sesi.punya('SA KS TU') || r.oleh === (Sesi.me.nip || Sesi.me.ref); }, hapus: function (r) { return Sesi.punya('SA KS TU') || r.oleh === (Sesi.me.nip || Sesi.me.ref); },
        kolom: [{ k: 'judul', label: 'Judul', fmt: function (v, r) { return '<div class="sel-orang"><span class="ik-kotak ' + (/pdf/.test(r.mime) ? 'merah' : /image/.test(r.mime) ? 'biru' : '') + '">' + ik(/image/.test(r.mime) ? 'image' : 'file') + '</span><div><b>' + esc(v) + '</b><small>' + esc(r.nama_file || '') + (r.ukuran ? ' · ' + F.ukuran(r.ukuran) : '') + '</small></div></div>'; } },
          { k: 'kategori', label: 'Kategori', fmt: function (v) { return lencana(v, 'biru'); } }, { k: 'nomor', label: 'Nomor' }, { k: 'tanggal', label: 'Tanggal', fmt: F.tgl }, { k: 'tahun_ajaran', label: 'TA' },
          { k: 'akreditasi', label: 'Akreditasi', fmt: function (v) { return /^(y|ya)$/i.test(v) ? lencana('Ya', 'hijau') : '–'; } }, { k: '_oleh', label: 'Diunggah' }],
        filter: [{ k: 'kategori', label: 'Kategori', opsi: KATEGORI_BERKAS }, { k: 'tahun_ajaran', label: 'TA' }],
        nilaiBaru: { kategori: kat || 'Dokumen Lembaga', tahun_ajaran: Sesi.setting('TA_AKTIF', ''), tanggal: F.hariIni(), akreditasi: 'TIDAK' },
        bidang: [{ k: 'judul', label: 'Judul / perihal', wajib: true, penuh: true }, { k: 'kategori', label: 'Kategori', tipe: 'pilih', kosong: false, opsi: KATEGORI_BERKAS, wajib: true }, { k: 'nomor', label: 'Nomor surat / dokumen' }, { k: 'tanggal', label: 'Tanggal', tipe: 'tanggal' }, { k: 'tahun_ajaran', label: 'Tahun ajaran' },
          { k: 'akreditasi', label: 'Dokumen akreditasi?', tipe: 'pilih', kosong: false, opsi: [['TIDAK', 'Tidak'], ['YA', 'Ya — dapat dilihat Pengawas']] }, { k: 'keterangan', label: 'Keterangan', tipe: 'area', baris: 2 }],
        berkas: { label: 'Berkas (PDF/DOCX/XLSX/gambar, maks. 8 MB)', terima: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,image/*', kolom: 'id_file', opsi: { asli: true } },
        aksiLain: function (r) { return r.id_file ? '<button class="btn kecil" data-lihat="' + esc(r.id_file) + '" data-j="' + esc(r.judul) + '">' + ik('eye', 'k') + ' Buka</button>' : ''; }
      });
      ctx.on('click', '[data-lihat]', function (e, b) { Berkas.lihat(b.dataset.lihat, b.dataset.j); });
    });
  }
});
