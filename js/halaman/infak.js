/* =====================================================================
 * SIMONIKA — Infak & Pembayaran (pola gas-tagihan-pembayaran)
 * Orang tua: lihat tagihan → 1 bukti untuk banyak tagihan → kwitansi ber-QR
 * TU/Bendahara: terbit multi-bulan, antrean verifikasi per bukti, potongan,
 * pengingat H-3/H-0, bayar tunai di sekolah.
 * ===================================================================== */
var Infak = {
  warna: function (s) { return s === 'Lunas' ? 'hijau' : s === 'Gratis' ? 'biru' : s === 'Terlambat' ? 'merah' : s === 'Menunggu Verifikasi' || s === 'Menunggu' ? 'emas' : s === 'Ditolak' ? 'merah' : ''; },
  bisaBayar: function (t) { return t.status === 'Belum Bayar' || t.status === 'Terlambat'; },
  terbilang: function (n) {
    n = Math.floor(Math.abs(+n || 0));
    var s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    var f = function (x) {
      if (x < 12) return s[x]; if (x < 20) return f(x - 10) + ' belas'; if (x < 100) return f(Math.floor(x / 10)) + ' puluh ' + f(x % 10);
      if (x < 200) return 'seratus ' + f(x - 100); if (x < 1000) return f(Math.floor(x / 100)) + ' ratus ' + f(x % 100);
      if (x < 2000) return 'seribu ' + f(x - 1000); if (x < 1e6) return f(Math.floor(x / 1000)) + ' ribu ' + f(x % 1000);
      if (x < 1e9) return f(Math.floor(x / 1e6)) + ' juta ' + f(x % 1e6); return f(Math.floor(x / 1e9)) + ' miliar ' + f(x % 1e9);
    };
    var h = n ? f(n).replace(/\s+/g, ' ').trim() : 'nol'; return h.charAt(0).toUpperCase() + h.slice(1) + ' rupiah';
  },
  /* kwitansi di peramban (0 kuota Drive) — cetak / simpan PDF dari dialog cetak */
  kwitansi: function (o) {
    Q('infak.kwitansi', o).then(function (k) {
      var url = appUrl() + '#/verifikasi?kw=' + k.kode, p = k.profil || {};
      var baris = function (a, b) { return '<div>' + a + '</div><div>: ' + b + '</div>'; };
      var html = '<div style="max-width:720px;margin:auto">' + Cetak.kop(p) + '<h3 class="tengah" style="margin:14px 0 0;letter-spacing:.1em">KWITANSI PEMBAYARAN</h3><div class="tengah mini">No. ' + esc(k.no_kwitansi) + '</div>' +
        '<div style="display:grid;grid-template-columns:170px 1fr;gap:4px 6px;margin:16px 0">' + baris('Telah terima dari', '<b>' + esc(k.pembayar || '-') + '</b>') + baris('Untuk siswa', esc(k.siswa.nama) + ' (NIS ' + esc(k.siswa.NIS) + ', ' + esc(k.siswa.kelas) + ')') +
        baris('Metode', esc(k.metode || '-')) + baris('Tanggal verifikasi', F.tgl(k.tanggal, true)) + baris('Terbilang', '<i>' + esc(Infak.terbilang(k.total)) + '</i>') + '</div>' +
        '<table><thead><tr><th>No</th><th>Pembayaran</th><th class="kanan">Jumlah</th></tr></thead><tbody>' + k.item.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.nama) + '</td><td class="kanan">' + F.rp(x.jumlah) + '</td></tr>'; }).join('') +
        (k.lebih ? '<tr><td></td><td>Kelebihan bayar (dicatat)</td><td class="kanan">' + F.rp(k.lebih) + '</td></tr>' : '') + '<tr><td></td><td><b>TOTAL</b></td><td class="kanan"><b>' + F.rp(k.total) + '</b></td></tr></tbody></table>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:22px"><div style="display:flex;gap:10px;align-items:center"><div class="qr">' + QR.svg(url, { margin: 1 }) + '</div><div class="mini">Pindai untuk verifikasi keaslian kwitansi.<br>Kode: <span style="font-family:monospace">' + esc(k.kode) + '</span><br>Kwitansi sah tanpa tanda tangan basah.</div></div>' +
        '<div class="tengah" style="min-width:200px">Bendahara / Tata Usaha<div style="margin-top:56px;font-weight:700;text-decoration:underline">' + esc(k.verifikator || '') + '</div></div></div>' +
        '<p class="mini" style="margin-top:18px">Jazakumullah khairan katsiran. Semoga Allah membalas infak Bapak/Ibu dengan keberkahan.</p></div>';
      Cetak.buka('Kwitansi ' + k.no_kwitansi, html);
    }, UI.galat);
  },
  /* form bayar: 1 bukti untuk banyak tagihan (satu siswa) */
  formBayar: function (ctx, tag, kelola, rekening) {
    var total = tag.reduce(function (a, t) { return a + (+t.jumlah || 0); }, 0);
    UI.formModal({ judul: kelola ? 'Catat Pembayaran di Sekolah' : 'Bayar ' + (Sesi.setting('INFAK_LABEL', 'Infak')), tombol: kelola ? 'Simpan & Terbitkan Kwitansi' : 'Kirim Bukti Pembayaran', sukses: false, lebar: 'lebar',
      nilai: { metode: kelola ? 'Tunai' : 'Transfer', tanggal_bayar: F.hariIni(), jumlah: total },
      atas: '<div class="kartu" style="margin-bottom:14px;background:var(--hijau-lembut)"><div class="baris antara"><b>' + esc(tag[0]._nama || '') + '</b><span class="mini redup">' + tag.length + ' tagihan</span></div>' +
        tag.map(function (t) { return '<div class="baris antara kecil" style="padding:4px 0;border-bottom:1px dashed var(--garis)"><span>' + esc(t.nama_tagihan) + ' ' + lencana(t.status, Infak.warna(t.status)) + '</span><b>' + F.rp(t.jumlah) + '</b></div>'; }).join('') +
        '<div class="baris antara" style="margin-top:8px"><b>Total</b><b style="font-size:18px">' + F.rp(total) + '</b></div></div>' +
        (!kelola && rekening ? '<div class="info" style="margin-bottom:12px">' + ik('wallet') + '<span>Transfer ke <b>' + esc(rekening) + '</b>, lalu unggah foto bukti transfer. Satu bukti boleh untuk beberapa bulan sekaligus.</span></div>' : ''),
      bidang: [{ k: 'metode', label: 'Metode', tipe: 'pilih', kosong: false, opsi: kelola ? ['Tunai', 'Transfer', 'QRIS'] : ['Transfer', 'QRIS', 'Setor tunai via wali kelas'] }, { k: 'tanggal_bayar', label: 'Tanggal bayar', tipe: 'tanggal', wajib: true },
        { k: 'jumlah', label: 'Jumlah dibayar (Rp)', tipe: 'angka', wajib: true, min: total, bantu: 'Kelebihan bayar dicatat pada tagihan terakhir' }, { k: 'no_referensi', label: 'No. referensi / berita transfer', ph: 'opsional' },
        { k: '_berkas', label: kelola ? 'Bukti (opsional)' : 'Foto bukti transfer', tipe: 'berkas', terima: 'image/*,application/pdf', ph: 'Foto/tangkapan layar bukti, maks. 8 MB', wajib: !kelola }, { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2 }],
      simpan: function (d) {
        if (!kelola && !d._berkas) throw new ApiError('VALIDATION', 'Unggah foto bukti transfer.', { _berkas: 'Wajib' });
        return TS('infak.bayar', Object.assign({ ids: tag.map(function (t) { return t.id; }) }, d, kelola ? { langsungVerifikasi: true } : {}), ctx);
      },
      setelah: function (h) {
        Router.muatUlang();
        if (h.no_kwitansi) UI.konfirmasi('Pembayaran diterima. Kwitansi <b>' + esc(h.no_kwitansi) + '</b> terbit dan notifikasi WA orang tua masuk antrean.', { judul: 'Lunas', ok: 'Cetak Kwitansi' }).then(function (y) { if (y) Infak.kwitansi({ no_kwitansi: h.no_kwitansi }); });
        else UI.toast(h.pesan || 'Bukti terkirim. Menunggu verifikasi bendahara.', 'sukses');
      } });
  },
  /* terbitkan tagihan: bulanan (banyak bulan sekali klik) atau sekali bayar */
  formTerbit: function (ctx) {
    Q('res.list', { r: 'kelas' }).then(function (kelas) {
      var b0 = F.hariIni().slice(0, 7), bulan = [];
      for (var i = -1; i < 12; i++) { var d = new Date(+b0.slice(0, 4), +b0.slice(5, 7) - 1 + i, 1), v = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); bulan.push(v); }
      var html = '<label class="lbl-bidang">Bulan <span class="mini redup">(pilih beberapa — tetap 1 tagihan per bulan, ortu bebas mencicil)</span></label><div class="baris" id="tb-bulan" style="margin-top:6px">' + bulan.map(function (v, j) { return '<label class="chip' + (j === 1 ? ' on' : '') + '"><input type="checkbox" data-per="' + v + '"' + (j === 1 ? ' checked' : '') + ' style="display:none">' + esc(F.bulan(v)) + '</label>'; }).join('') + '</div>';
      var m0, payload = function (d) { var p = { jenis: d.jenis, jumlah: d.jumlah, kelas: d.kelas || '', keterangan: d.keterangan }; if (d.jenis === 'Sekali') { p.kode = d.kode; p.nama = d.nama; p.jatuh_tempo = d.jatuh_tempo; } else p.periode = $$('[data-per]:checked', m0.el).map(function (c) { return c.dataset.per; }); return p; };
      UI.formModal({ judul: 'Terbitkan Tagihan', tombol: 'Pratinjau', sukses: false, lebar: 'lebar', nilai: { jenis: 'Bulanan', jumlah: Sesi.setting('INFAK_NOMINAL', 150000) },
        atas: '<div class="info" style="margin-bottom:12px">' + ik('info') + '<span>Potongan/beasiswa diterapkan otomatis saat terbit. Tagihan yang sudah ada dilewati (aman diulang). Orang tua menerima 1 notifikasi WA berisi semua bulan.</span></div>',
        bidang: [{ k: 'jenis', label: 'Jenis tagihan', tipe: 'pilih', kosong: false, opsi: [['Bulanan', Sesi.setting('INFAK_LABEL', 'Infak') + ' bulanan'], ['Sekali', 'Sekali bayar (kegiatan/uang pangkal)']] },
          { k: 'kelas', label: 'Sasaran', tipe: 'pilih', kosong: 'Semua siswa aktif', opsi: opsiDari(kelas, 'id', 'nama') },
          { k: '_bulan', tipe: 'html', html: html }, { k: 'kode', label: 'Kode tagihan', ph: 'mis. PESANTREN-KILAT-2026' }, { k: 'nama', label: 'Nama tagihan', ph: 'mis. Pesantren Kilat Ramadhan' }, { k: 'jatuh_tempo', label: 'Jatuh tempo', tipe: 'tanggal' },
          { k: 'jumlah', label: 'Nominal per siswa (Rp)', tipe: 'angka', wajib: true, min: 0 }, { k: 'keterangan', label: 'Keterangan', penuh: true }],
        saatBuka: function (m, frm) {
          m0 = m;
          var atur = function () { var sekali = $('[name="jenis"]', frm).value === 'Sekali'; ['kode', 'nama', 'jatuh_tempo'].forEach(function (k) { $('[data-k="' + k + '"]', frm).style.display = sekali ? '' : 'none'; }); $('#tb-bulan', frm).parentNode.style.display = sekali ? 'none' : ''; };
          $('[name="jenis"]', frm).addEventListener('change', atur); atur();
          $('#tb-bulan', frm).addEventListener('change', function (e) { var c = e.target.closest('[data-per]'); if (c) c.parentNode.classList.toggle('on', c.checked); });
        },
        simpan: function (d) {
          var p = payload(d);
          return API.panggil('infak.pratinjau', p).then(function (r) {
            if (!r.jumlah) throw new ApiError('VALIDATION', 'Tidak ada tagihan baru — ' + r.lewati + ' sudah terbit sebelumnya.');
            var mk = UI.modal({ judul: 'Pratinjau Penerbitan', lebar: 'lebar',
              isi: '<div class="grid g3" style="margin-bottom:14px">' + kpi({ t: 'Tagihan baru', n: r.jumlah, k: r.siswa + ' siswa', ikon: 'receipt' }) + kpi({ t: 'Total nominal', n: F.rp(r.total), ikon: 'wallet', warna: 'emas' }) + kpi({ t: 'Dengan potongan', n: r.potongan, k: r.lewati + ' dilewati (sudah ada)', ikon: 'heart', warna: 'biru' }) + '</div>' +
                '<table class="t"><thead><tr><th>Siswa</th><th>Tagihan</th><th class="kanan">Nominal</th><th>Jatuh tempo</th></tr></thead><tbody>' + r.contoh.map(function (x) { return '<tr><td>' + esc(x._nama) + '</td><td>' + esc(x.nama_tagihan) + '</td><td class="kanan">' + F.rp(x.jumlah) + (x.potongan ? ' <span class="mini redup">(−' + F.rp(x.potongan) + ')</span>' : '') + '</td><td>' + F.tgl(x.jatuh_tempo) + '</td></tr>'; }).join('') + '</tbody></table>' + (r.jumlah > r.contoh.length ? '<div class="mini redup">… dan ' + (r.jumlah - r.contoh.length) + ' lainnya</div>' : ''),
              kaki: '<button class="btn" data-tutup>Kembali</button><button class="btn emas" id="tb-ok">' + ik('send') + ' Terbitkan ' + r.jumlah + ' Tagihan</button>' });
            $('#tb-ok', mk.el).onclick = function () { UI.sibuk(this, TS('infak.terbit', p, ctx)).then(function (h) { mk.tutup(); m.tutup(); UI.toast(h.pesan, 'sukses'); Router.muatUlang(); }, UI.galat); };
            return false;
          });
        } });
    }, UI.galat);
  },
  pengingat: function (ctx, b) {
    UI.sibuk(b, T('infak.reminder', { pratinjau: true })).then(function (r) {
      UI.konfirmasi('Pengingat jatuh tempo <b>H-3 & H-0</b> yang belum pernah dikirim: <b>' + r.pengingat + '</b> tagihan. ' + r.terlambat + ' tagihan lewat jatuh tempo ditandai Terlambat.<br><span class="mini redup">Pengingat juga dikirim otomatis setiap pagi oleh pemicu server.</span>', { judul: 'Kirim Pengingat WA', ok: 'Kirim ke antrean' }).then(function (y) {
        if (y) TS('infak.reminder', {}, ctx).then(function (h) { UI.toast(h.pesan, 'sukses'); Router.muatUlang(); }, UI.galat);
      });
    }, UI.galat);
  }
};

Router.daftar('infak', {
  judul: 'Infak & Pembayaran', kerangka: 'tabel',
  sub: function () { return Sesi.punya('OT SW') ? 'Tagihan, pembayaran & kwitansi' : 'Tagihan · verifikasi bukti · kwitansi ber-QR · potongan'; },
  muat: function (q) {
    var r = Sesi.me ? Sesi.me.role : '';
    if (r === 'OT' || r === 'SW') return [['infak.saya', {}]];
    if (q.tab === 'antrean') return [['infak.antrean', {}]];
    if (q.tab === 'potongan') return [['res.list', { r: 'potongan' }]].concat(r === 'SA' || r === 'TU' ? [['res.list', { r: 'siswa' }]] : []);
    return [['infak.list', {}], ['infak.antrean', {}]];
  },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (Sesi.punya('OT SW')) return InfakOrtu(ctx, h[0]);
      var tab = ctx.q.tab || 'tagihan', kelola = Sesi.punya('SA TU');
      var nAntre = tab === 'tagihan' ? h[1].length : tab === 'antrean' ? h[0].length : null;
      var head = UI.tab([['tagihan', 'Tagihan', 'receipt'], ['antrean', 'Antrean Verifikasi', 'clock', nAntre || null, 'emas'], ['potongan', 'Potongan & Beasiswa', 'heart']], tab);
      ctx.aksi('tab', function (d) { Router.ke('infak', d.v === 'tagihan' ? {} : { tab: d.v }); });
      if (tab === 'antrean') return InfakAntrean(ctx, head, h[0], kelola);
      if (tab === 'potongan') return InfakPotongan(ctx, head, h[0], h[1] || [], kelola);
      var d = h[0], st = d.stat, persen = st.nominal ? Math.round(st.terkumpul / st.nominal * 100) : 0, perKode = {}, perKelas = {};
      d.rows.forEach(function (t) {
        if (t.status === 'Gratis') return;
        var a = perKode[t.kode_tagihan] = perKode[t.kode_tagihan] || { n: 0, l: 0, nama: t.nama_tagihan }; a.n++; if (t.status === 'Lunas') a.l++;
        var b = perKelas[t._kelas] = perKelas[t._kelas] || { n: 0, tung: 0 }; if (t.status === 'Belum Bayar' || t.status === 'Terlambat') b.tung += +t.jumlah || 0;
      });
      var kodeAkhir = Object.keys(perKode).sort().slice(-6);
      ctx.el.innerHTML = head + '<div class="grid g4" style="margin:16px 0 18px">' + kpi({ t: 'Terkumpul', n: F.rpSingkat(st.terkumpul), k: F.rp(st.terkumpul) + ' · ' + persen + '% dari ' + F.rpSingkat(st.nominal), ikon: 'wallet' }) +
        kpi({ t: 'Lunas', n: F.angka(st.lunas), k: 'dari ' + F.angka(st.jumlah) + ' tagihan', ikon: 'checkCircle', warna: 'biru' }) + kpi({ t: 'Belum Bayar', n: F.angka(st.belum), k: st.terlambat + ' lewat jatuh tempo', ikon: 'alert', warna: 'merah' }) +
        kpi({ t: 'Menunggu Verifikasi', n: h[1].length, k: 'bukti transfer', ikon: 'clock', warna: 'emas', href: '#/infak?tab=antrean' }) + '</div>' +
        '<div class="grid g2 tumpuk" style="margin-bottom:18px">' + kartu('Persentase Lunas per Tagihan', kodeAkhir.length ? Grafik.batang(kodeAkhir.map(function (k) { return { l: k.length === 7 ? F.bulan(k).slice(0, 3) : k.slice(0, 8), v: Math.round(perKode[k].l / perKode[k].n * 100) }; }), { maks: 100, fmt: function (v) { return v + '%'; } }) : kosong('Belum ada tagihan.', 'receipt'), { ikon: 'chart' }) +
        kartu('Tunggakan per Kelas', Object.keys(perKelas).some(function (k) { return perKelas[k].tung; }) ? Grafik.horizontal(Object.keys(perKelas).sort().map(function (k) { return { l: k, v: perKelas[k].tung }; }).filter(function (x) { return x.v; }), { fmt: function (v) { return F.rp(v); }, warna: 'var(--merah)' }) : kosong('Tidak ada tunggakan. Alhamdulillah!', 'checkCircle'), { ikon: 'layers' }) + '</div><div id="t-tgh"></div>';
      var t = Tabel.buat($('#t-tgh', ctx.el), {
        judul: 'Daftar Tagihan', ikon: 'receipt', data: d.rows, st: ctx.st.tgh = ctx.st.tgh || {}, pilih: kelola, cari: 'Cari nama siswa / NIS…', cariJuga: ['NIS'], urutAwal: ['jatuh_tempo', -1],
        ekspor: { nama: 'Tagihan ' + Sesi.setting('INFAK_LABEL', 'Infak'), sub: 'Rekap tagihan' },
        kolom: [{ k: '_nama', label: 'Siswa', fmt: function (v, r) { return selSiswa(v, r); } }, { k: '_kelas', label: 'Kelas' }, { k: 'nama_tagihan', label: 'Tagihan' },
          { k: 'jatuh_tempo', label: 'Jatuh Tempo', fmt: function (v) { return F.tgl(v); } },
          { k: 'jumlah', label: 'Nominal', angka: true, fmt: function (v, r) { return '<b>' + F.rp(v) + '</b>' + (+r.potongan ? '<div class="mini redup" title="' + esc(r.alasan_potongan) + '">potongan ' + F.rp(r.potongan) + '</div>' : ''); } },
          { k: 'status', label: 'Status', fmt: function (v, r) { return lencana(v, Infak.warna(v)) + (r.tanggal_lunas ? '<div class="mini redup">' + F.tgl(r.tanggal_lunas) + '</div>' : ''); } }],
        filter: [{ k: 'nama_tagihan', label: 'Tagihan' }, { k: '_kelas', label: 'Kelas' }, { k: 'status', label: 'Status' }],
        alat: kelola ? '<button class="btn kecil" data-aksi="bayar-tunai">' + ik('wallet', 'k') + ' Catat bayar (terpilih)</button><button class="btn kecil" data-aksi="pengingat">' + ik('bell', 'k') + ' Pengingat WA</button><button class="btn emas kecil" data-aksi="terbit">' + ik('plus', 'k') + ' Terbitkan Tagihan</button>' : '',
        aksi: function (r) {
          return (r.status === 'Lunas' ? '<button class="tbl-ikon" title="Kwitansi" data-kw="' + esc(r.id) + '">' + ik('print') + '</button>' : '') +
            (kelola && Infak.bisaBayar(r) ? '<button class="tbl-ikon" title="Catat bayar" data-bayar="' + esc(r.id) + '">' + ik('wallet') + '</button><button class="tbl-ikon" title="Ubah nominal" data-nominal="' + esc(r.id) + '">' + ik('edit') + '</button>' : '') +
            (kelola && (Infak.bisaBayar(r) || r.status === 'Gratis') ? '<button class="tbl-ikon" title="Batalkan tagihan" style="color:var(--merah)" data-batal="' + esc(r.id) + '">' + ik('trash') + '</button>' : '');
        },
        kosong: 'Belum ada tagihan. Klik "Terbitkan Tagihan".', ikonKosong: 'receipt'
      });
      var cari = function (id) { return d.rows.find(function (x) { return x.id === id; }); };
      ctx.aksi('terbit', function () { Infak.formTerbit(ctx); });
      ctx.aksi('pengingat', function (x, b) { Infak.pengingat(ctx, b); });
      ctx.aksi('bayar-tunai', function () {
        var tag = t.terpilih().map(cari).filter(function (r) { return r && Infak.bisaBayar(r); });
        if (!tag.length) return UI.toast('Centang tagihan berstatus Belum Bayar/Terlambat terlebih dahulu.', 'info');
        if (tag.some(function (r) { return r.NIS !== tag[0].NIS; })) return UI.toast('Satu pembayaran hanya untuk tagihan satu siswa.', 'galat');
        Infak.formBayar(ctx, tag, true);
      });
      ctx.on('click', '[data-kw]', function (e, b) { Infak.kwitansi({ id_tagihan: b.dataset.kw }); });
      ctx.on('click', '[data-bayar]', function (e, b) { Infak.formBayar(ctx, [cari(b.dataset.bayar)], true); });
      ctx.on('click', '[data-nominal]', function (e, b) {
        var r = cari(b.dataset.nominal);
        UI.formModal({ judul: 'Ubah Nominal · ' + r._nama, sukses: 'Nominal diperbarui.', nilai: { jumlah: r.jumlah }, atas: '<p class="kecil">' + esc(r.nama_tagihan) + ' · nominal awal ' + F.rp(r.jumlah_asal) + '</p>',
          bidang: [{ k: 'jumlah', label: 'Nominal baru (Rp)', tipe: 'angka', wajib: true, min: 0, bantu: 'Isi 0 untuk membebaskan (Gratis)' }, { k: 'alasan', label: 'Alasan (tercatat di audit)', tipe: 'area', baris: 2, wajib: true }],
          simpan: function (f) { return TS('infak.ubahNominal', { id: r.id, jumlah: f.jumlah, alasan: f.alasan }, ctx); } });
      });
      ctx.on('click', '[data-batal]', function (e, b) {
        var r = cari(b.dataset.batal);
        UI.konfirmasi('Batalkan tagihan <b>' + esc(r.nama_tagihan) + '</b> untuk ' + esc(r._nama) + '? Hanya tagihan tanpa pembayaran yang dapat dibatalkan.', { bahaya: true, ok: 'Batalkan Tagihan' }).then(function (y) {
          if (y) TS('infak.batal', { id: r.id }, ctx).then(function () { UI.toast('Tagihan dibatalkan.', 'sukses'); Router.muatUlang(); }, UI.galat);
        });
      });
    });
  }
});

function InfakAntrean(ctx, head, rows, kelola) {
  ctx.el.innerHTML = head + '<div class="info" style="margin:16px 0">' + ik('info') + '<span>Satu bukti dapat melunasi beberapa tagihan. <b>Terima</b> = semua tagihan pada bukti itu lunas & 1 nomor kwitansi terbit. <b>Tolak</b> = semua kembali Belum Bayar.</span></div>' +
    (rows.length ? '<div class="grid g2 tumpuk">' + rows.map(function (g) {
      var kurang = g.dibayar < g.tagihan;
      return '<div class="kartu"><div class="baris antara"><div class="sel-orang">' + avatar(g.nama) + '<div><b>' + esc(g.nama) + '</b><small>' + esc(g.kelas) + ' · NIS ' + esc(g.NIS) + '</small></div></div>' + lencana('Menunggu', 'emas') + '</div>' +
        '<div style="margin:12px 0">' + g.item.map(function (x) { return '<span class="chip" style="cursor:default;margin:0 6px 6px 0;display:inline-block">' + esc(x) + '</span>'; }).join('') + '</div>' +
        '<table class="t"><tr><td class="redup">Total tagihan</td><td class="kanan">' + F.rp(g.tagihan) + '</td></tr><tr><td class="redup">Dibayar</td><td class="kanan"><b style="font-size:17px;color:' + (kurang ? 'var(--merah)' : 'var(--hijau-teks)') + '">' + F.rp(g.dibayar) + '</b></td></tr>' +
        '<tr><td class="redup">Metode</td><td class="kanan">' + esc(g.metode) + (g.no_referensi ? ' · ' + esc(g.no_referensi) : '') + '</td></tr><tr><td class="redup">Pembayar</td><td class="kanan">' + esc(g.pembayar) + ' · ' + F.tgl(g.tanggal) + '</td></tr></table>' +
        '<div class="baris" style="margin-top:12px">' + (g.bukti_id ? '<button class="btn kecil" data-bukti="' + esc(g.bukti_id) + '">' + ik('image', 'k') + ' Lihat Bukti</button>' : '<span class="mini redup">Tanpa berkas bukti</span>') +
        (kelola ? '<span style="flex:1"></span><button class="btn kecil hantu" style="color:var(--merah)" data-tolak="' + esc(g.grup) + '">' + ik('xCircle', 'k') + ' Tolak</button><button class="btn kecil hijau" data-terima="' + esc(g.grup) + '">' + ik('checkCircle', 'k') + ' Terima</button>' : '') + '</div></div>';
    }).join('') + '</div>' : kosong('Tidak ada bukti yang menunggu verifikasi.', 'checkCircle'));
  ctx.on('click', '[data-bukti]', function (e, b) { Berkas.lihat(b.dataset.bukti, 'Bukti pembayaran'); });
  ctx.on('click', '[data-terima]', function (e, b) {
    UI.sibuk(b, TS('infak.verifikasi', { grup: b.dataset.terima, keputusan: 'Terima' }, ctx)).then(function (h) {
      Router.muatUlang();
      UI.konfirmasi(esc(h.pesan) + ' Notifikasi WA ke orang tua masuk antrean.', { judul: 'Pembayaran Diterima', ok: 'Cetak Kwitansi' }).then(function (y) { if (y) Infak.kwitansi({ no_kwitansi: h.no_kwitansi }); });
    }, UI.galat);
  });
  ctx.on('click', '[data-tolak]', function (e, b) {
    UI.konfirmasi('Semua tagihan pada bukti ini kembali ke status Belum Bayar dan orang tua diberi tahu alasannya.', { judul: 'Tolak Bukti Pembayaran', bahaya: true, ok: 'Tolak', input: { label: 'Alasan penolakan', wajib: true, area: true, placeholder: 'mis. nominal tidak sesuai / bukti tidak terbaca' } }).then(function (v) {
      if (v) TS('infak.verifikasi', { grup: b.dataset.tolak, keputusan: 'Tolak', catatan: v }, ctx).then(function () { UI.toast('Bukti ditolak.', 'sukses'); Router.muatUlang(); }, UI.galat);
    });
  });
}

function InfakPotongan(ctx, head, rows, siswa, kelola) {
  ctx.el.innerHTML = head + '<div class="info" style="margin:16px 0">' + ik('heart') + '<span>Potongan berlaku otomatis saat tagihan <b>diterbitkan</b> (tidak mengubah tagihan yang sudah terbit — gunakan Ubah Nominal). Riwayat nominal asal & potongan tersimpan untuk audit.</span></div><div id="t-pot"></div>';
  Sumber.tabel($('#t-pot', ctx.el), ctx, rows, {
    r: 'potongan', judul: 'Potongan & Beasiswa', ikon: 'heart', tulis: kelola, satuan: 'Potongan', labelHapus: 'alasan', tombolTambah: 'Tambah Potongan',
    kolom: [{ k: '_nama', label: 'Siswa', fmt: function (v, r) { return selSiswa(v, r); } }, { k: 'tipe', label: 'Tipe' },
      { k: 'nilai', label: 'Nilai', angka: true, fmt: function (v, r) { return r.tipe === 'Gratis' ? '<b>100%</b>' : r.tipe === 'Persen' ? '<b>' + esc(v) + '%</b>' : '<b>' + F.rp(v) + '</b>'; } },
      { k: 'berlaku', label: 'Berlaku' }, { k: 'mulai', label: 'Periode', fmt: function (v, r) { return esc((v ? F.bulan(v) : 'awal') + ' – ' + (r.sampai ? F.bulan(r.sampai) : 'seterusnya')); } },
      { k: 'alasan', label: 'Alasan' }, { k: 'aktif', label: 'Aktif', fmt: function (v) { return lencana(v === 'TIDAK' ? 'Nonaktif' : 'Aktif', v === 'TIDAK' ? '' : 'hijau'); } }],
    filter: [{ k: 'tipe', label: 'Tipe' }, { k: '_kelas', label: 'Kelas' }],
    nilaiBaru: { tipe: 'Persen', berlaku: 'Bulanan', aktif: 'YA', mulai: F.hariIni().slice(0, 7) },
    bidang: [{ k: 'NIS', label: 'Siswa', tipe: 'pilih', wajib: true, penuh: true, opsi: opsiSiswa(siswa) }, { k: 'tipe', label: 'Tipe', tipe: 'pilih', kosong: false, opsi: [['Persen', 'Persen (%)'], ['Nominal', 'Nominal (Rp)'], ['Gratis', 'Gratis (bebas)']] },
      { k: 'nilai', label: 'Nilai', tipe: 'angka', min: 0, bantu: 'Persen: 1–100 · Nominal: rupiah · Gratis: kosongkan' }, { k: 'berlaku', label: 'Berlaku untuk', tipe: 'pilih', kosong: false, opsi: [['Semua', 'Semua tagihan'], ['Bulanan', 'Tagihan bulanan'], ['Sekali', 'Tagihan sekali bayar']] },
      { k: 'aktif', label: 'Status', tipe: 'pilih', kosong: false, opsi: [['YA', 'Aktif'], ['TIDAK', 'Nonaktif']] }, { k: 'mulai', label: 'Mulai bulan', tipe: 'bulan' }, { k: 'sampai', label: 'Sampai bulan (opsional)', tipe: 'bulan' },
      { k: 'alasan', label: 'Alasan (mis. beasiswa yatim, saudara kandung)', wajib: true, penuh: true }]
  });
}

/* ---------- tampilan orang tua / siswa ---------- */
function InfakOrtu(ctx, d) {
  var nis = nisSaya(ctx.q), ortu = Sesi.punya('OT');
  var tag = d.tagihan.filter(function (t) { return !nis || String(t.NIS) === nis; }), riw = d.riwayat.filter(function (g) { return !nis || !g.NIS || String(g.NIS) === nis; });
  var belum = tag.filter(Infak.bisaBayar), tung = belum.reduce(function (a, t) { return a + (+t.jumlah || 0); }, 0), telat = belum.filter(function (t) { return t.status === 'Terlambat'; }).length;
  var tunggu = tag.filter(function (t) { return t.status === 'Menunggu Verifikasi'; }).length, pilih = ctx.st.pilihTgh = ctx.st.pilihTgh || {};
  ctx.el.innerHTML = chipAnak(ctx) + '<div class="grid g84 tumpuk" style="margin-bottom:18px"><div class="hero"><div class="isi-lebar"><div class="lencana-peran">' + ik('wallet', 'k') + ' ' + esc(d.label || 'Infak') + ' ' + esc(Sesi.setting('NAMA_SEKOLAH', '')) + '</div>' +
    '<div style="opacity:.8;margin-top:12px">Total belum dibayar</div><div style="font:700 34px/1.2 var(--f-judul);color:var(--emas-1)">' + F.rp(tung) + '</div><div style="opacity:.85">' + belum.length + ' tagihan' + (telat ? ' · <b>' + telat + ' lewat jatuh tempo</b>' : '') + (tunggu ? ' · ' + tunggu + ' menunggu verifikasi' : '') + '</div>' +
    (ortu && belum.length ? '<div class="hero-aksi"><button class="btn emas" data-aksi="bayar-semua">' + ik('send', 'k') + ' Bayar Semua (' + F.rp(tung) + ')</button></div>' : '') + '</div></div>' +
    kartu('Rekening Pembayaran', d.rekening ? '<div class="mono" style="font-size:15px;font-weight:700;margin-bottom:10px">' + esc(d.rekening) + '</div><button class="btn kecil" data-aksi="salin-rek">' + ik('clipboard', 'k') + ' Salin</button><p class="mini redup" style="margin-top:10px">Setelah transfer, unggah bukti di aplikasi. Kwitansi ber-QR terbit setelah diverifikasi bendahara.</p>' : kosong('Hubungi TU untuk info pembayaran.', 'info'), { ikon: 'building' }) + '</div>' +
    kartu('Tagihan', tag.length ? tag.map(function (t) {
      var bisa = ortu && Infak.bisaBayar(t);
      return '<div class="item-daftar">' + (bisa ? '<input type="checkbox" data-tgh="' + esc(t.id) + '"' + (pilih[t.id] ? ' checked' : '') + ' style="width:20px;height:20px">' : '<span class="ik-kotak ' + (t.status === 'Lunas' ? '' : 'emas') + '">' + ik(t.status === 'Lunas' ? 'checkCircle' : 'receipt') + '</span>') +
        '<div class="isi-lebar"><b>' + esc(t.nama_tagihan) + '</b><div class="mini redup">' + (t.status === 'Lunas' ? 'Lunas ' + F.tgl(t.tanggal_lunas) : 'Jatuh tempo ' + F.tgl(t.jatuh_tempo)) + (+t.potongan ? ' · potongan ' + F.rp(t.potongan) + ' (' + esc(t.alasan_potongan) + ')' : '') + '</div></div>' +
        '<div class="kanan"><b>' + F.rp(t.jumlah) + '</b><div>' + lencana(t.status, Infak.warna(t.status)) + '</div></div>' + (t.status === 'Lunas' ? '<button class="tbl-ikon" title="Kwitansi" data-kw="' + esc(t.id) + '">' + ik('print') + '</button>' : '') + '</div>';
    }).join('') : kosong('Belum ada tagihan.', 'receipt'), { ikon: 'receipt', kanan: ortu && belum.length ? '<button class="btn emas kecil" data-aksi="bayar-pilih">' + ik('wallet', 'k') + ' Bayar terpilih</button>' : '' }) +
    '<div class="mt">' + kartu('Riwayat Pembayaran', riw.length ? riw.map(function (g) {
      return '<div class="item-daftar"><span class="ik-kotak ' + (g.status === 'Ditolak' ? 'merah' : g.status === 'Menunggu' ? 'emas' : '') + '">' + ik(g.status === 'Terverifikasi' ? 'checkCircle' : g.status === 'Ditolak' ? 'xCircle' : 'clock') + '</span><div class="isi-lebar"><b>' + F.rp(g.total) + '</b> <span class="mini redup">· ' + esc(g.metode) + ' · ' + F.tgl(g.tanggal) + '</span><div class="mini">' + esc((g.item || []).join(', ')) + '</div>' +
        (g.status === 'Ditolak' && g.catatan ? '<div class="mini" style="color:var(--merah)">Alasan: ' + esc(g.catatan) + '</div>' : '') + '</div>' + lencana(g.status, Infak.warna(g.status)) + (g.no_kwitansi ? '<button class="btn kecil" data-kwno="' + esc(g.no_kwitansi) + '">' + ik('print', 'k') + ' Kwitansi</button>' : '') + '</div>';
    }).join('') : kosong('Belum ada pembayaran.', 'clock'), { ikon: 'clock' }) + '</div>';
  ctx.on('change', '[data-tgh]', function (e, c) { pilih[c.dataset.tgh] = c.checked; });
  ctx.on('click', '[data-kw]', function (e, b) { Infak.kwitansi({ id_tagihan: b.dataset.kw }); });
  ctx.on('click', '[data-kwno]', function (e, b) { Infak.kwitansi({ no_kwitansi: b.dataset.kwno }); });
  ctx.aksi('salin-rek', function () { salin(String(d.rekening).replace(/^\D*?(\d[\d\s-]{5,}\d).*$/, '$1').replace(/\D/g, '') || d.rekening); });
  var bayar = function (daftar) {
    if (!daftar.length) return UI.toast('Centang tagihan yang ingin dibayar.', 'info');
    if (daftar.some(function (t) { return t.NIS !== daftar[0].NIS; })) return UI.toast('Satu bukti untuk tagihan satu anak. Pilih anak terlebih dahulu.', 'galat');
    Infak.formBayar(ctx, daftar, false, d.rekening);
  };
  ctx.aksi('bayar-semua', function () { bayar(belum); });
  ctx.aksi('bayar-pilih', function () { bayar(belum.filter(function (t) { return pilih[t.id]; })); });
}
