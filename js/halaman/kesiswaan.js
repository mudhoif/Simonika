/* =====================================================================
 * SIMONIKA — Kesiswaan: Data Siswa, Kedisiplinan & SP, Anti-Bullying,
 * Konseling BK, Al-Qur'anku
 * ===================================================================== */
var KATEGORI_BULLY = ['Verbal (ejekan/hinaan)', 'Fisik', 'Sosial (pengucilan)', 'Siber (media sosial/chat)', 'Seksual', 'Pemalakan', 'Lainnya'];

/* NIS milik akun siswa / anak terpilih (orang tua) */
function nisSaya(q) {
  var me = Sesi.me || {};
  if (me.role === 'SW') return String(me.nis || me.ref || '');
  if (me.role === 'OT') return String((q && q.NIS) || ((me.anak || [])[0] || {}).nis || '');
  return String((q && q.NIS) || '');
}
/* chip pilih anak untuk orang tua dengan > 1 anak; klik → Router.ke(id, {NIS}) */
function chipAnak(ctx) {
  var a = (Sesi.me || {}).anak || [], nis = nisSaya(ctx.q);
  if (Sesi.me.role !== 'OT' || a.length < 2) return '';
  ctx.aksi('anak', function (d) { Router.ke(ctx.id, { NIS: d.nis }); });
  return '<div class="baris" style="margin-bottom:14px">' + a.map(function (x) { return '<button class="chip' + (String(x.nis) === nis ? ' on' : '') + '" data-aksi="anak" data-nis="' + esc(x.nis) + '">' + esc(x.nama) + ' · ' + esc(x.kelas || '') + '</button>'; }).join('') + '</div>';
}
/* tulis + baca ulang data halaman + data tambahan (mis. detail di modal) dalam 1 panggilan */
function TSplus(aksi, p, ctx, extra) {
  var def = ctx && Halaman[ctx.id], s = (def && def.muat ? def.muat(ctx.q) : []).concat(extra || []).slice(0, 6);
  return T(aksi, p, s.length ? { sesudah: s } : {});
}
/* event klik terdelegasi untuk elemen modal (ctx.on hanya untuk isi halaman) */
function klikDi(akar, sel, fn) { akar.addEventListener('click', function (e) { var b = e.target.closest(sel); if (b && akar.contains(b)) fn(e, b); }); }
function opsiSiswa(rows) { return (rows || []).filter(function (s) { return !s.status || s.status === 'aktif'; }).map(function (s) { return [s.NIS, s.nama + ' · ' + (s._kelas || s.kelas) + ' · ' + s.NIS]; }); }
function selSiswa(v, r) { return '<div class="sel-orang">' + avatar(v || r._nama || r.nama, r.foto || r.foto_id) + '<div><b>' + esc(v || r._nama || r.nama) + '</b><small>' + esc((r._kelas || r.kelas || '') + ' · ' + (r.NIS || '')) + '</small></div></div>'; }
function tglExcel(v) { if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + v * 864e5).toISOString().slice(0, 10); var m = String(v || '').match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(v || '').trim(); }

/* =====================================================================
 * DATA SISWA
 * ===================================================================== */
var DataSiswa = {
  ALIAS: { nis: 'NIS', nisn: 'NISN', nama: 'nama', nama_lengkap: 'nama', nama_siswa: 'nama', jenis_kelamin: 'jenis_kelamin', jk: 'jenis_kelamin', l_p: 'jenis_kelamin', lp: 'jenis_kelamin', kelas: 'kelas', rombel: 'kelas',
    tempat_lahir: 'tempat_lahir', tanggal_lahir: 'tgl_lahir', tgl_lahir: 'tgl_lahir', nama_ortu: 'nama_ortu', nama_orang_tua: 'nama_ortu', nama_wali: 'nama_ortu', orang_tua: 'nama_ortu',
    no_wa_ortu: 'no_wa_ortu', wa_ortu: 'no_wa_ortu', no_hp_ortu: 'no_wa_ortu', hp_ortu: 'no_wa_ortu', no_wa: 'no_wa_ortu', email_ortu: 'email_ortu', email: 'email_ortu', alamat: 'alamat' },
  KEPALA: ['NIS', 'NISN', 'Nama', 'Jenis Kelamin', 'Kelas', 'Tempat Lahir', 'Tanggal Lahir', 'Nama Ortu', 'No WA Ortu', 'Email Ortu', 'Alamat'],
  normal: function (obj) {
    var o = {}, A = this.ALIAS;
    Object.keys(obj).forEach(function (k) { var kk = A[String(k).toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')]; if (kk) o[kk] = kk === 'tgl_lahir' ? tglExcel(obj[k]) : String(obj[k] == null ? '' : obj[k]).trim(); });
    return o;
  },
  templat: function (kelas) {
    XLSX.unduh('Templat Impor Siswa', [{ nama: 'Siswa', baris: [this.KEPALA, ['2610099', '0081234567', 'Contoh Nama Siswa', 'L', (kelas[0] || {}).nama || 'X-1', 'Pangandaran', '2010-05-17', 'Bpk. Contoh', '081234567890', '', 'Kec. Pangandaran']] },
      { nama: 'Petunjuk', baris: [['Kolom wajib: NIS, Nama, Kelas (nama kelas persis seperti di aplikasi).'], ['Jenis Kelamin: L atau P. Tanggal: yyyy-mm-dd atau dd/mm/yyyy.'], ['NIS yang sudah ada akan DIPERBARUI (bukan dobel). Impor aman diulang.'], ['Kelas tersedia: ' + kelas.map(function (k) { return k.nama; }).join(', ')]] }]);
  },
  impor: function (ctx) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv';
    inp.onchange = function () {
      if (!inp.files[0]) return;
      UI.toast('Membaca berkas…');
      XLSX.baca(inp.files[0]).then(function (baris) {
        var rows = XLSX.keObjek(baris).map(function (r) { return DataSiswa.normal(r); }).filter(function (r) { return r.NIS || r.nama; });
        if (!rows.length) throw new ApiError('VALIDATION', 'Tidak ada baris data. Gunakan templat impor.');
        return T('siswa.impor', { rows: rows, dryRun: true }).then(function (h) { DataSiswa.pratinjau(ctx, rows, h); });
      }).catch(UI.galat);
    };
    inp.click();
  },
  pratinjau: function (ctx, rows, h) {
    var m = UI.modal({ judul: 'Pratinjau Impor (' + rows.length + ' baris)', lebar: 'lebar',
      isi: '<div class="info" style="margin-bottom:14px">' + ik('info') + '<span>Mode pindai — belum ada data yang ditulis. Periksa ringkasan lalu klik <b>Terapkan</b>.</span></div>' +
        '<div class="grid g3" style="margin-bottom:14px">' + kpi({ t: 'Akan ditambah', n: h.tambah, ikon: 'plus' }) + kpi({ t: 'Akan diperbarui', n: h.ubah, ikon: 'edit', warna: 'biru' }) + kpi({ t: 'Dilewati / sama', n: h.lewati, ikon: 'check', warna: 'emas' }) + '</div>' +
        (h.galat.length ? kartu('Baris bermasalah (' + h.galat.length + ')', '<div class="mini" style="max-height:200px;overflow:auto;color:var(--merah)">' + h.galat.map(esc).join('<br>') + '</div>', { ikon: 'alert' }) : '') +
        '<div class="tabel-bungkus" style="max-height:260px;overflow:auto;margin-top:12px"><table class="t"><thead><tr><th>NIS</th><th>Nama</th><th>Kelas</th><th>L/P</th><th>WA Ortu</th></tr></thead><tbody>' + rows.slice(0, 50).map(function (r) { return '<tr><td>' + esc(r.NIS) + '</td><td>' + esc(r.nama) + '</td><td>' + esc(r.kelas) + '</td><td>' + esc(r.jenis_kelamin || '') + '</td><td>' + esc(r.no_wa_ortu || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' + (rows.length > 50 ? '<div class="mini redup">… dan ' + (rows.length - 50) + ' baris lainnya</div>' : ''),
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn emas" id="imp-ok"' + (h.tambah + h.ubah ? '' : ' disabled') + '>' + ik('check') + ' Terapkan ' + (h.tambah + h.ubah) + ' perubahan</button>' });
    $('#imp-ok', m.el).onclick = function () {
      UI.sibuk(this, TS('siswa.impor', { rows: rows }, ctx)).then(function (r) { m.tutup(); UI.toast('Impor selesai: ' + r.tambah + ' ditambah, ' + r.ubah + ' diperbarui.', 'sukses'); Router.muatUlang(); }, UI.galat);
    };
  },
  kartu: function (kelas, nis) {
    var cetak = function (k) { return Q('siswa.kartu', k ? { kelas: k } : {}).then(function (d) { d = nis ? d.filter(function (s) { return s.NIS === nis; }) : d; if (!d.length) throw new ApiError('NOT_FOUND', 'Tidak ada siswa aktif.'); Cetak.kartuSiswa(d); }); };
    if (nis) return cetak(kelas).catch(UI.galat);
    UI.formModal({ judul: 'Cetak Kartu Pelajar ber-QR', tombol: 'Cetak', sukses: false, setelah: function () { },
      atas: '<div class="info" style="margin-bottom:12px">' + ik('qr') + '<span>QR kartu dipakai untuk presensi gerbang & KBM. Ukuran kartu ID-1 (85,6 × 54 mm), siap dicetak di kertas A4.</span></div>',
      bidang: [{ k: 'kelas', label: 'Kelas', tipe: 'pilih', kosong: 'Semua kelas', opsi: opsiDari(kelas, 'id', 'nama') }],
      simpan: function (d) { return cetak(d.kelas); } });
  },
  mutasi: function (ctx, r) {
    UI.formModal({ judul: 'Mutasi / Kelulusan · ' + r.nama, sukses: 'Status siswa diperbarui.',
      atas: '<div class="info" style="margin-bottom:12px">' + ik('info') + '<span>Siswa yang dimutasi/lulus tidak lagi muncul di presensi & tagihan, dan akun siswanya dinonaktifkan. Data riwayat tetap tersimpan.</span></div>',
      nilai: { jenis: r.status === 'aktif' || !r.status ? 'Mutasi Keluar' : 'Aktif Kembali', tanggal: F.hariIni() },
      bidang: [{ k: 'jenis', label: 'Jenis', tipe: 'pilih', kosong: false, opsi: ['Mutasi Keluar', 'Lulus', 'Aktif Kembali'] }, { k: 'tanggal', label: 'Tanggal', tipe: 'tanggal', wajib: true }, { k: 'keterangan', label: 'Keterangan (sekolah tujuan, no. surat, dsb.)', tipe: 'area', baris: 2 }],
      simpan: function (d) { return TS('siswa.mutasi', Object.assign({ NIS: r.NIS }, d), ctx); } });
  },
  akunMassal: function (ctx, kelas) {
    UI.formModal({ judul: 'Buat Akun Massal', tombol: 'Buat Akun', sukses: false,
      atas: '<div class="info" style="margin-bottom:12px">' + ik('key') + '<span>Akun dibuat untuk siswa aktif yang belum punya akun. Username siswa = NIS, orang tua = <span class="mono">ortu</span>+NIS. Sandi acak hanya ditampilkan sekali — unduh/cetak setelah dibuat. Pengguna wajib mengganti sandi saat login pertama.</span></div>',
      bidang: [{ k: 'jenis', label: 'Jenis akun', tipe: 'pilih', kosong: false, opsi: [['siswa', 'Siswa'], ['ortu', 'Orang tua / wali']] }, { k: 'kelas', label: 'Kelas', tipe: 'pilih', kosong: 'Semua kelas', opsi: opsiDari(kelas, 'id', 'nama') }],
      simpan: function (d) { return TS('akun.buatMassal', d, ctx); },
      setelah: function (h) {
        Router.muatUlang();
        if (!h.dibuat) return UI.toast('Semua siswa pada pilihan ini sudah memiliki akun.', 'info');
        var baris = h.akun.map(function (a) { return [a.nama, a.username, a.sandi, a.peran]; });
        var m = UI.modal({ judul: h.dibuat + ' akun dibuat', lebar: 'lebar', isi: '<div class="info" style="margin-bottom:12px;border-color:var(--emas)">' + ik('alert') + '<span>Sandi berikut <b>tidak dapat dilihat lagi</b> setelah jendela ini ditutup.</span></div><div class="tabel-bungkus" style="max-height:340px;overflow:auto"><table class="t"><thead><tr><th>Nama</th><th>Username</th><th>Sandi awal</th></tr></thead><tbody>' + baris.map(function (b) { return '<tr><td>' + esc(b[0]) + '</td><td class="mono">' + esc(b[1]) + '</td><td class="mono">' + esc(b[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>',
          kaki: '<button class="btn" id="ak-xl">' + ik('excel') + ' Unduh Excel</button><button class="btn" id="ak-cetak">' + ik('print') + ' Cetak</button><button class="btn emas" data-tutup>Selesai</button>' });
        $('#ak-xl', m.el).onclick = function () { XLSX.unduh('Akun Baru ' + F.hariIni(), [{ nama: 'Akun', baris: [['Nama', 'Username', 'Sandi Awal', 'Peran']].concat(baris) }]); };
        $('#ak-cetak', m.el).onclick = function () { Cetak.tabel('Daftar Akun Baru', ['Nama', 'Username', 'Sandi Awal'], baris.map(function (b) { return b.slice(0, 3); }), 'Rahasia — bagikan ke masing-masing pengguna.'); };
      } });
  },
  detail: function (ctx, r, kelola) {
    var baris = [['NIS / NISN', r.NIS + (r.NISN ? ' / ' + r.NISN : '')], ['Kelas', r._kelas], ['Jenis kelamin', r.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki'], ['Tempat, tgl lahir', [r.tempat_lahir, r.tgl_lahir ? F.tgl(r.tgl_lahir, true) : ''].filter(Boolean).join(', ')], ['Tahun masuk', r.tahun_masuk], ['Orang tua / wali', r.nama_ortu], ['WA orang tua', r.no_wa_ortu], ['Email orang tua', r.email_ortu], ['Alamat', r.alamat], ['Status', r.status || 'aktif'], ['Keterangan', r.keterangan]];
    var m = UI.modal({ judul: r.nama, lebar: 'lebar',
      isi: '<div class="baris" style="gap:16px;align-items:flex-start">' + avatar(r.nama, r.foto_id, 'besar') + '<table class="t" style="flex:1;min-width:260px">' + baris.map(function (x) { return '<tr><td class="redup" style="width:34%">' + x[0] + '</td><td>' + esc(x[1] || '–') + '</td></tr>'; }).join('') + '</table></div>',
      kaki: '<button class="btn" id="ds-hadir">' + ik('calendar') + ' Presensi</button><button class="btn" id="ds-dis">' + ik('alert') + ' Kedisiplinan</button>' + (r.no_wa_ortu ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(waLink(r.no_wa_ortu, 'Assalamu\'alaikum Bapak/Ibu ' + (r.nama_ortu || '') + ', ')) + '">' + ik('whatsapp') + ' WA Ortu</a>' : '') + (kelola ? '<button class="btn" id="ds-qr">' + ik('refresh') + ' Ganti QR Kartu</button>' : '') });
    $('#ds-hadir', m.el).onclick = function () { m.tutup(); PresensiSiswa.detail(r.NIS, r.nama); };
    $('#ds-dis', m.el).onclick = function () { m.tutup(); Disiplin.detail(r.NIS, ctx); };
    if (kelola) $('#ds-qr', m.el).onclick = function () {
      var b = this; UI.konfirmasi('QR kartu lama <b>' + esc(r.nama) + '</b> tidak berlaku lagi setelah diganti (mis. kartu hilang). Lanjutkan?', { ok: 'Ganti QR' }).then(function (y) {
        if (y) UI.sibuk(b, T('siswa.gantiQr', { NIS: r.NIS })).then(function () { UI.toast('QR diganti. Cetak ulang kartu siswa.', 'sukses'); }, UI.galat);
      });
    };
  }
};

Router.daftar('data-siswa', {
  judul: 'Data Siswa', kerangka: 'tabel',
  sub: function () { return 'Master data siswa · kartu pelajar ber-QR · impor Excel'; },
  muat: function () { return [['res.list', { r: 'siswa' }], ['res.list', { r: 'kelas' }]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], kelas = h[1], kelola = Sesi.punya('SA TU');
      var aktif = rows.filter(function (r) { return !r.status || r.status === 'aktif'; }), L = aktif.filter(function (r) { return r.jenis_kelamin === 'L'; }).length, tanpaWa = aktif.filter(function (r) { return !r.no_wa_ortu; }).length;
      ctx.el.innerHTML = '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Siswa Aktif', n: F.angka(aktif.length), k: L + ' laki-laki · ' + (aktif.length - L) + ' perempuan', ikon: 'users' }) +
        kpi({ t: 'Rombongan Belajar', n: kelas.length, k: 'TA ' + esc(Sesi.setting('TA_AKTIF', '')), ikon: 'layers', warna: 'biru' }) +
        kpi({ t: 'WA Orang Tua Kosong', n: tanpaWa, k: tanpaWa ? 'notifikasi tidak terkirim' : 'lengkap', ikon: 'whatsapp', warna: tanpaWa ? 'emas' : '' }) +
        kpi({ t: 'Mutasi / Lulus', n: rows.length - aktif.length, k: 'arsip riwayat', ikon: 'swap', warna: 'ungu' }) + '</div><div id="t-siswa"></div>';
      Sumber.tabel($('#t-siswa', ctx.el), ctx, rows, {
        r: 'siswa', judul: 'Daftar Siswa', ikon: 'users', tulis: kelola, satuan: 'Siswa', labelHapus: 'nama', tombolTambah: 'Tambah Siswa', lebarForm: 'lebar', hapus: Sesi.punya('SA'),
        cari: 'Cari nama, NIS, NISN, orang tua…', cariJuga: ['NIS', 'NISN', 'nama_ortu'], urutAwal: ['nama', 1],
        kolom: [{ k: 'nama', label: 'Siswa', fmt: function (v, r) { return '<div class="sel-orang">' + avatar(v, r.foto_id) + '<div><b>' + esc(v) + '</b><small>NIS ' + esc(r.NIS) + (r.NISN ? ' · NISN ' + esc(r.NISN) : '') + '</small></div></div>'; } },
          { k: '_kelas', label: 'Kelas' }, { k: 'jenis_kelamin', label: 'L/P' },
          { k: 'nama_ortu', label: 'Orang Tua / Wali', fmt: function (v, r) { return esc(v || '–') + (r.no_wa_ortu ? '<div class="mini"><a target="_blank" rel="noopener" href="' + esc(waLink(r.no_wa_ortu)) + '" onclick="event.stopPropagation()">' + ik('whatsapp', 'k') + ' ' + esc(r.no_wa_ortu) + '</a></div>' : '<div class="mini" style="color:var(--merah)">WA belum diisi</div>'); } },
          { k: 'status', label: 'Status', fmt: function (v) { return lencana(v || 'aktif'); } }],
        filter: [{ k: '_kelas', label: 'Kelas' }, { k: 'status', label: 'Status' }, { k: 'jenis_kelamin', label: 'L/P' }],
        ekspor: { nama: 'Data Siswa', sub: 'TA ' + Sesi.setting('TA_AKTIF', '') },
        alat: kelola ? '<button class="btn kecil" data-aksi="impor">' + ik('upload', 'k') + ' Impor Excel</button><button class="btn kecil hantu" data-aksi="templat">' + ik('excel', 'k') + ' Templat</button><button class="btn kecil" data-aksi="kartu">' + ik('idcard', 'k') + ' Kartu Pelajar</button>' + (Sesi.punya('SA') ? '<button class="btn kecil" data-aksi="akun">' + ik('key', 'k') + ' Akun Massal</button>' : '') : '',
        nilaiBaru: { jenis_kelamin: 'L', tahun_masuk: new Date().getFullYear() },
        bidang: function (r) {
          return [{ k: 'NIS', label: 'NIS', wajib: true, baca: !!r.id, bantu: r.id ? 'NIS tidak dapat diubah' : '' }, { k: 'NISN', label: 'NISN' }, { k: 'nama', label: 'Nama lengkap', wajib: true, penuh: true },
            { k: 'jenis_kelamin', label: 'Jenis kelamin', tipe: 'pilih', kosong: false, opsi: [['L', 'Laki-laki'], ['P', 'Perempuan']] }, { k: 'kelas', label: 'Kelas', tipe: 'pilih', wajib: true, opsi: opsiDari(kelas, 'id', 'nama') },
            { k: 'tempat_lahir', label: 'Tempat lahir' }, { k: 'tgl_lahir', label: 'Tanggal lahir', tipe: 'tanggal' }, { k: 'tahun_masuk', label: 'Tahun masuk', tipe: 'angka' },
            { k: 'nama_ortu', label: 'Nama orang tua / wali' }, { k: 'no_wa_ortu', label: 'No. WA orang tua', tipe: 'hp', ph: '08xxxxxxxxxx', bantu: 'Dipakai untuk notifikasi presensi, SP & infak' }, { k: 'email_ortu', label: 'Email orang tua', tipe: 'email' },
            { k: 'alamat', label: 'Alamat', tipe: 'area', baris: 2 }, { k: 'keterangan', label: 'Keterangan', penuh: true }];
        },
        berkas: { label: 'Foto siswa (opsional)', terima: 'image/*', kolom: 'foto_id', opsi: { maksPx: 600 } },
        aksiLain: function (r) { return kelola ? '<button class="tbl-ikon" title="Cetak kartu" data-kartu="' + esc(r.NIS) + '">' + ik('idcard') + '</button><button class="tbl-ikon" title="Mutasi / kelulusan" data-mutasi="' + esc(r.NIS) + '">' + ik('swap') + '</button>' : ''; },
        klik: function (r) { DataSiswa.detail(ctx, r, kelola); }
      });
      var cari = function (nis) { return rows.find(function (x) { return x.NIS === nis; }); };
      ctx.on('click', '[data-kartu]', function (e, b) { var r = cari(b.dataset.kartu); DataSiswa.kartu(r.kelas, r.NIS); });
      ctx.on('click', '[data-mutasi]', function (e, b) { DataSiswa.mutasi(ctx, cari(b.dataset.mutasi)); });
      ctx.aksi('impor', function () { DataSiswa.impor(ctx); });
      ctx.aksi('templat', function () { DataSiswa.templat(kelas); });
      ctx.aksi('kartu', function () { DataSiswa.kartu(kelas); });
      ctx.aksi('akun', function () { DataSiswa.akunMassal(ctx, kelas); });
    });
  }
});

/* =====================================================================
 * KEDISIPLINAN & SURAT PERJANJIAN (SP)
 * ===================================================================== */
var Disiplin = {
  kesiswaan: function () { return Sesi.punya('SA') || Sesi.sub('KESISWAAN') || Sesi.sub('BK'); },
  bolehHapus: function () { return Sesi.punya('SA') || Sesi.sub('KESISWAAN'); },
  bar: function (poin, batas) { var p = Math.min(100, Math.round(poin / (batas || 25) * 100)); return '<div class="progres ' + (p >= 100 ? 'merah' : p >= 60 ? 'emas' : '') + '" style="min-width:90px"><i style="width:' + p + '%"></i></div>'; },
  warnaKat: function (k) { return k === 'Berat' ? 'merah' : k === 'Sedang' ? 'emas' : ''; },
  isi: function (d, staf) {
    var s = d.siswa, batas = d.batas || 25, p = Math.round(d.poin / batas * 100), lv = p >= 100 ? ['Melewati batas', 'merah'] : p >= 60 ? ['Mendekati batas', 'emas'] : ['Aman', 'hijau'];
    var sp = (d.sp || []).map(function (x) {
      var akt = '';
      if (staf && Disiplin.kesiswaan() && ['Usulan', 'Dikembalikan'].indexOf(x.status) >= 0) akt += '<button class="btn kecil emas" data-sp-ajukan="' + x.tingkat + '">' + ik('send', 'k') + ' Ajukan ke Kepsek</button>';
      if (staf && Sesi.punya('SA KS') && x.status === 'Diajukan') akt += '<button class="btn kecil hijau" data-sp-putus="' + esc(x.id) + '">' + ik('checkCircle', 'k') + ' Putuskan</button>';
      if (x.status === 'Terbit' || (staf && Disiplin.kesiswaan())) akt += '<button class="btn kecil" data-sp-cetak="' + esc(x.id) + '">' + ik('print', 'k') + (x.status === 'Terbit' ? ' Cetak SP' : ' Draf') + '</button>';
      return '<div class="item-daftar"><span class="ik-kotak ' + (x.tingkat >= 3 ? 'merah' : 'emas') + '"><b>SP' + esc(x.tingkat) + '</b></span><div class="isi-lebar"><b>Surat Perjanjian ' + esc(x.tingkat) + '</b> ' + lencana(x.status) +
        '<div class="mini redup">' + (x.nomor ? 'No. ' + esc(x.nomor) + ' · ' : '') + F.tgl(x.tgl_setuju || x.tanggal) + ' · ' + esc(x.total_poin) + ' poin · diusulkan ' + esc(x.pengusul || '-') + (x.penyetuju ? ' · disetujui ' + esc(x.penyetuju) : '') + '</div>' +
        '<div class="mini">' + esc(x.alasan || '') + '</div>' + (x.catatan ? '<div class="mini" style="color:var(--emas-teks)">' + ik('chat', 'k') + ' ' + esc(x.catatan) + '</div>' : '') + '</div><div class="baris">' + akt + '</div></div>';
    }).join('');
    var riw = (d.riwayat || []).map(function (x) {
      return '<div class="item-daftar"><span class="ik-kotak ' + Disiplin.warnaKat(x.kategori) + '">' + ik('alert') + '</span><div class="isi-lebar"><b>' + esc(x.nama) + '</b> <span class="lencana ' + Disiplin.warnaKat(x.kategori) + '">' + esc(x.kategori || '-') + '</span>' +
        '<div class="mini redup">' + F.hari(x.tanggal) + ', ' + F.tgl(x.tanggal) + ' · dicatat ' + esc(x.pencatat || '-') + '</div>' + (x.catatan ? '<div class="mini">' + esc(x.catatan) + '</div>' : '') + '</div>' +
        '<div class="baris nowrap"><b style="color:var(--merah)">+' + esc(x.poin) + '</b>' + (x.bukti_id ? '<button class="tbl-ikon" title="Bukti" data-bukti="' + esc(x.bukti_id) + '">' + ik('image') + '</button>' : '') + (staf && Disiplin.bolehHapus() ? '<button class="tbl-ikon" title="Hapus" style="color:var(--merah)" data-plg-hapus="' + esc(x.id) + '">' + ik('trash') + '</button>' : '') + '</div></div>';
    }).join('');
    return '<div class="kartu" style="margin-bottom:16px"><div class="baris antara" style="gap:16px"><div class="sel-orang">' + avatar(s.nama, s.foto, 'sedang') + '<div><b style="font-size:17px">' + esc(s.nama) + '</b><small>NIS ' + esc(s.NIS) + ' · ' + esc(s.kelas) + (s.ortu ? ' · Wali: ' + esc(s.ortu) : '') + '</small></div></div>' +
      '<div style="min-width:220px;flex:1;max-width:340px"><div class="baris antara"><span class="mini redup">Akumulasi poin</span><span class="lencana ' + lv[1] + '">' + lv[0] + '</span></div><div style="font:700 28px/1.2 var(--f-judul)">' + esc(d.poin) + ' <span class="kecil redup">/ ' + batas + ' poin</span></div>' + Disiplin.bar(d.poin, batas) + '</div></div>' +
      (staf ? '<div class="baris" style="margin-top:14px">' + (Sesi.punya('SA GR') ? '<button class="btn emas kecil" data-catat-ini>' + ik('plus', 'k') + ' Catat Pelanggaran</button>' : '') + (Disiplin.kesiswaan() ? '<button class="btn kecil" data-sp-ajukan="">' + ik('send', 'k') + ' Ajukan SP</button>' : '') + '</div>' : '') + '</div>' +
      kartu('Surat Perjanjian (SP)', sp || kosong('Belum ada Surat Perjanjian.', 'shieldCheck'), { ikon: 'file' }) +
      '<div style="margin-top:16px">' + kartu('Riwayat Pelanggaran (' + (d.riwayat || []).length + ')', riw || kosong('Tidak ada catatan pelanggaran. Alhamdulillah!', 'checkCircle'), { ikon: 'clock' }) + '</div>';
  },
  /* pasang aksi pada isi detail; on(sel, fn) = pemasang event (halaman/modal) */
  pasang: function (on, d, ctx, selesai) {
    var nis = d.siswa.NIS, ekstra = [['disiplin.detail', { NIS: nis }]];
    var lanjut = function (pesan) { return function () { UI.toast(pesan, 'sukses'); selesai(); }; };
    on('[data-bukti]', function (e, b) { Berkas.lihat(b.dataset.bukti, 'Bukti pelanggaran'); });
    on('[data-sp-cetak]', function (e, b) { Disiplin.cetak(b.dataset.spCetak); });
    on('[data-catat-ini]', function () { Disiplin.formCatat(ctx, [nis], ekstra, selesai); });
    on('[data-plg-hapus]', function (e, b) {
      UI.konfirmasi('Hapus catatan pelanggaran ini? Poin siswa dihitung ulang dan tindakan tercatat di audit.', { judul: 'Hapus Pelanggaran', bahaya: true, ok: 'Hapus', input: { label: 'Alasan penghapusan', wajib: true } }).then(function (v) {
        if (v) TSplus('disiplin.hapus', { id: b.dataset.plgHapus, alasan: v }, ctx, ekstra).then(lanjut('Catatan dihapus.'), UI.galat);
      });
    });
    on('[data-sp-ajukan]', function (e, b) {
      var lvl = +b.dataset.spAjukan || Math.max(1, Math.min(3, d.poin >= (d.batas || 25) * 3 ? 3 : d.poin >= (d.batas || 25) * 2 ? 2 : 1));
      UI.formModal({ judul: 'Ajukan Surat Perjanjian · ' + d.siswa.nama, tombol: 'Ajukan', sukses: false, nilai: { tingkat: String(lvl) },
        atas: '<div class="info" style="margin-bottom:12px">' + ik('info') + '<span>SP diajukan ke Kepala Sekolah untuk disetujui. Setelah terbit, orang tua menerima notifikasi WA berisi tautan verifikasi.</span></div>',
        bidang: [{ k: 'tingkat', label: 'Tingkat', tipe: 'pilih', kosong: false, opsi: [['1', 'SP 1'], ['2', 'SP 2'], ['3', 'SP 3']] }, { k: 'alasan', label: 'Alasan / pertimbangan', tipe: 'area', baris: 3, ph: 'Akumulasi poin ' + d.poin + '. …' }],
        simpan: function (f) { return TSplus('sp.ajukan', { NIS: nis, tingkat: +f.tingkat, alasan: f.alasan }, ctx, ekstra); },
        setelah: function (h) { UI.toast(h.pesan, 'sukses'); selesai(); } });
    });
    on('[data-sp-putus]', function (e, b) {
      var sp = d.sp.find(function (x) { return x.id === b.dataset.spPutus; });
      UI.formModal({ judul: 'Keputusan SP ' + sp.tingkat + ' · ' + d.siswa.nama, tombol: 'Simpan Keputusan', sukses: false, nilai: { keputusan: 'Terbit' },
        atas: '<table class="t" style="margin-bottom:12px"><tr><td class="redup">Total poin</td><td><b>' + esc(sp.total_poin) + '</b></td></tr><tr><td class="redup">Alasan</td><td>' + esc(sp.alasan) + '</td></tr><tr><td class="redup">Diusulkan</td><td>' + esc(sp.pengusul) + ' · ' + F.tgl(sp.tanggal) + '</td></tr></table>',
        bidang: [{ k: 'keputusan', label: 'Keputusan', tipe: 'pilih', kosong: false, opsi: [['Terbit', 'Setujui & terbitkan SP (nomor + QR verifikasi)'], ['Dikembalikan', 'Kembalikan ke Kesiswaan']] }, { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2, bantu: 'Wajib diisi bila dikembalikan' }],
        simpan: function (f) { return TSplus('sp.putuskan', { id: sp.id, keputusan: f.keputusan, catatan: f.catatan }, ctx, ekstra); },
        setelah: function (h) { UI.toast(h.status === 'Terbit' ? 'SP terbit: ' + h.nomor + '. Notifikasi orang tua masuk antrean.' : 'SP dikembalikan.', 'sukses'); selesai(); } });
    });
  },
  detail: function (nis, ctx) {
    Q('disiplin.detail', { NIS: nis }).then(function (d) {
      var m = UI.modal({ judul: 'Kedisiplinan · ' + d.siswa.nama, lebar: 'lebar', isi: Disiplin.isi(d, true) });
      Disiplin.pasang(function (sel, fn) { klikDi(m.el, sel, fn); }, d, ctx, function () { m.tutup(); Router.muatUlang(); Disiplin.detail(nis, ctx); });
    }, UI.galat);
  },
  formCatat: function (ctx, nisAwal, ekstra, selesai) {
    Promise.all([Q('res.list', { r: 'siswa' }), Q('res.list', { r: 'jenis-pelanggaran' })]).then(function (h) {
      var siswa = h[0].filter(function (s) { return !s.status || s.status === 'aktif'; }), jenis = h[1].filter(function (j) { return !/^(tidak|n|no)$/i.test(j.aktif); }), pilih = {}, kelasL = {};
      (nisAwal || []).forEach(function (n) { pilih[n] = 1; });
      siswa.forEach(function (s) { kelasL[s._kelas || s.kelas] = 1; });
      var urutKat = { Ringan: 1, Sedang: 2, Berat: 3 };
      jenis.sort(function (a, b) { return (urutKat[a.kategori] || 9) - (urutKat[b.kategori] || 9) || CC_urutNama(a, b); });
      var html = '<label class="lbl-bidang">Siswa <span class="wajib">*</span> <span class="mini redup">(boleh lebih dari satu, mis. pelanggaran bersama)</span></label>' +
        '<div class="baris" style="margin:6px 0"><select id="cs-kelas" class="masukan" style="max-width:150px"><option value="">Semua kelas</option>' + Object.keys(kelasL).sort().map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select><input id="cs-cari" class="masukan" placeholder="Cari nama / NIS…" style="flex:1;min-width:140px"></div>' +
        '<div id="cs-dipilih" class="baris" style="margin-bottom:6px;min-height:8px"></div><div id="cs-daftar" style="max-height:210px;overflow:auto;border:1px solid var(--garis);border-radius:10px;padding:2px 12px"></div>';
      UI.formModal({ judul: 'Catat Pelanggaran', tombol: 'Simpan & Hitung Poin', sukses: false, lebar: 'lebar', nilai: { tanggal: F.hariIni() },
        bidang: [{ k: '_siswa', tipe: 'html', html: html },
          { k: 'id_jenis', label: 'Jenis pelanggaran', tipe: 'pilih', wajib: true, penuh: true, opsi: jenis.map(function (j) { return [j.id, '[' + j.kategori + '] ' + j.nama + ' (+' + j.poin + ' poin)']; }) },
          { k: 'tanggal', label: 'Tanggal kejadian', tipe: 'tanggal', wajib: true }, { k: 'catatan', label: 'Kronologi singkat', tipe: 'area', baris: 2 },
          { k: '_berkas', label: 'Foto bukti (opsional)', tipe: 'berkas', terima: 'image/*,application/pdf', ph: 'Foto/PDF bukti, maks. 8 MB' }],
        saatBuka: function (m) {
          var daftar = $('#cs-daftar', m.el), dipilih = $('#cs-dipilih', m.el), fK = $('#cs-kelas', m.el), fC = $('#cs-cari', m.el);
          var gambar = function () {
            var k = fK.value, c = fC.value.trim().toLowerCase(), cocok = siswa.filter(function (s) { return (!k || (s._kelas || s.kelas) === k) && (!c || (s.nama + ' ' + s.NIS).toLowerCase().indexOf(c) >= 0); });
            daftar.innerHTML = cocok.slice(0, 80).map(function (s) { return '<label class="centang" style="display:flex;padding:7px 0;border-bottom:1px solid var(--garis)"><input type="checkbox" data-pilih-nis="' + esc(s.NIS) + '"' + (pilih[s.NIS] ? ' checked' : '') + '> <span><b>' + esc(s.nama) + '</b> <span class="mini redup">' + esc((s._kelas || s.kelas) + ' · ' + s.NIS) + '</span></span></label>'; }).join('') + (cocok.length > 80 ? '<div class="mini redup" style="padding:6px 0">… persempit dengan filter kelas/cari</div>' : '') + (cocok.length ? '' : '<div class="mini redup" style="padding:8px 0">Tidak ada siswa cocok.</div>');
            var ps = Object.keys(pilih).filter(function (n) { return pilih[n]; });
            dipilih.innerHTML = ps.map(function (n) { var s = siswa.find(function (x) { return x.NIS === n; }) || { nama: n }; return '<span class="chip on" data-lepas="' + esc(n) + '">' + esc(s.nama) + ' ' + ik('x', 'k') + '</span>'; }).join('');
          };
          daftar.addEventListener('change', function (e) { var c = e.target.closest('[data-pilih-nis]'); if (c) { pilih[c.dataset.pilihNis] = c.checked ? 1 : 0; gambar(); } });
          dipilih.addEventListener('click', function (e) { var c = e.target.closest('[data-lepas]'); if (c) { pilih[c.dataset.lepas] = 0; gambar(); } });
          fK.onchange = gambar; fC.oninput = debounce(gambar, 150); gambar();
        },
        simpan: function (f) {
          var nis = Object.keys(pilih).filter(function (n) { return pilih[n]; });
          if (!nis.length) throw new ApiError('VALIDATION', 'Pilih minimal satu siswa.');
          f.NIS = nis;
          return ekstra ? TSplus('disiplin.catat', f, ctx, ekstra) : TS('disiplin.catat', f, ctx);
        },
        setelah: function (h) {
          UI.toast(h.pesan, 'sukses');
          var lewat = (h.hasil || []).filter(function (x) { return x.total >= +Sesi.setting('POIN_SP1', 25); });
          if (lewat.length) UI.toast(lewat.map(function (x) { return x.nama + ' (' + x.total + ' poin)'; }).join(', ') + ' mencapai ambang SP — usulan SP dibuat otomatis.', 'info');
          if (selesai) selesai(); else Router.muatUlang();
        } });
    }, UI.galat);
  },
  jenisModal: function (jenis) {
    var g = {}; jenis.forEach(function (j) { (g[j.kategori] = g[j.kategori] || []).push(j); });
    UI.modal({ judul: 'Daftar Poin Pelanggaran', lebar: 'lebar', isi: '<div class="info" style="margin-bottom:12px">' + ik('info') + '<span>Ambang SP: SP1 ' + esc(Sesi.setting('POIN_SP1', 25)) + ' · SP2 ' + esc(Sesi.setting('POIN_SP2', 50)) + ' · SP3 ' + esc(Sesi.setting('POIN_SP3', 75)) + ' poin. Daftar dikelola Super Admin di Konfigurasi Sistem.</span></div>' +
      ['Ringan', 'Sedang', 'Berat'].concat(Object.keys(g).filter(function (k) { return ['Ringan', 'Sedang', 'Berat'].indexOf(k) < 0; })).filter(function (k) { return g[k]; }).map(function (k) {
        return '<h4 style="margin:12px 0 6px">' + lencana(k, Disiplin.warnaKat(k)) + '</h4>' + g[k].map(function (j) { return '<div class="baris antara" style="padding:6px 0;border-bottom:1px solid var(--garis)"><span>' + esc(j.nama) + '</span><b>' + esc(j.poin) + ' poin</b></div>'; }).join('');
      }).join('') });
  },
  cetak: function (id) {
    Q('sp.cetak', { id: id }).then(function (c) {
      var sp = c.sp, s = c.siswa, p = c.profil || {}, url = c.verifikasi ? appUrl() + '#/verifikasi?sp=' + c.verifikasi : '';
      var lbl = ['', 'PERTAMA (SP-1)', 'KEDUA (SP-2)', 'KETIGA (SP-3)'][+sp.tingkat] || '';
      var info = function (k, v) { return '<div>' + k + '</div><div>: ' + v + '</div>'; };
      var tt = function (judul, nama, sub) { return '<div style="text-align:center">' + judul + '<div class="nm" style="margin-top:60px;font-weight:700;text-decoration:underline">' + esc(nama) + '</div>' + (sub || '') + '</div>'; };
      var html = Cetak.kop(p) + '<h3 class="tengah" style="margin:16px 0 0;text-decoration:underline">SURAT PERJANJIAN ' + lbl + '</h3><div class="tengah mini">Nomor: ' + esc(sp.nomor || '— (draf, belum terbit)') + '</div>' +
        '<p style="margin-top:16px">Yang bertanda tangan di bawah ini:</p>' +
        '<div style="display:grid;grid-template-columns:150px 1fr;gap:3px 6px;margin:8px 0 12px 18px">' + info('Nama siswa', '<b>' + esc(s.nama) + '</b>') + info('NIS', esc(s.NIS)) + info('Kelas', esc(s.kelas)) + info('Orang tua / wali', esc(s.ortu || '-')) + info('Alamat', esc(s.alamat || '-')) + '</div>' +
        '<p>Berdasarkan catatan kedisiplinan, saya telah mengumpulkan <b>' + esc(sp.total_poin) + ' poin</b> pelanggaran tata tertib sekolah. ' + esc(sp.alasan || '') + ' dengan rincian:</p>' +
        '<table><thead><tr><th>No</th><th>Tanggal</th><th>Pelanggaran</th><th>Poin</th></tr></thead><tbody>' + (c.pelanggaran || []).map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(F.tgl(x.tanggal)) + '</td><td>' + esc(x.nama || '-') + '</td><td class="kanan">' + esc(x.poin) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p>Dengan ini saya <b>berjanji</b> tidak akan mengulangi pelanggaran tersebut dan akan menaati tata tertib ' + esc(p.nama || 'sekolah') + '. Apabila saya melanggar perjanjian ini, saya bersedia menerima pembinaan dan sanksi sesuai ketentuan yang berlaku' + (+sp.tingkat >= 3 ? ', termasuk dikembalikan kepada orang tua/wali' : '') + '.</p>' +
        '<p>Orang tua/wali turut menyetujui dan berkomitmen membina putra/putrinya bersama sekolah. Surat perjanjian ini dibuat dengan sadar tanpa paksaan dari pihak mana pun.</p>' +
        (sp.catatan ? '<p><i>Catatan Kepala Sekolah: ' + esc(sp.catatan) + '</i></p>' : '') +
        '<p class="kanan" style="margin-top:18px">' + esc(Sesi.setting('KOTA_TTD', 'Pangandaran')) + ', ' + F.tgl(sp.tgl_setuju || sp.tanggal, true) + '</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px">' + tt('Orang Tua / Wali', s.ortu || '.................................') + tt('Siswa yang berjanji,<br><span class="mini">(materai bila diperlukan)</span>', s.nama) + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px">' + tt('Wali Kelas', c.wali || '.................................') + tt('Mengetahui,<br>Kepala Sekolah', sp.penyetuju || p.kepala_sekolah || '.................................', p.nip_kepala ? '<div class="mini">NIP. ' + esc(p.nip_kepala) + '</div>' : '') + '</div>' +
        (url ? '<div style="display:flex;gap:12px;align-items:center;margin-top:20px"><div class="qr">' + QR.svg(url, { margin: 1 }) + '</div><div class="mini">Diterbitkan secara elektronik melalui SIMONIKA Terpadu setelah disetujui Kepala Sekolah.<br>Pindai QR untuk memverifikasi keaslian surat.<br>' + esc(url) + '</div></div>' : '<p class="mini" style="margin-top:20px;color:#c5221f">DRAF — belum disetujui Kepala Sekolah, tidak berlaku sebagai surat resmi.</p>');
      Cetak.buka('SP ' + sp.tingkat + ' - ' + s.nama, html);
    }, UI.galat);
  }
};
function CC_urutNama(a, b) { return String(a.nama) < String(b.nama) ? -1 : 1; }

Router.daftar('disiplin', {
  judul: 'Kedisiplinan & SP', kerangka: 'tabel',
  sub: function () { return 'Poin pelanggaran · Surat Perjanjian (SP) 1–3 berjenjang · notifikasi orang tua'; },
  muat: function (q) {
    var r = Sesi.me ? Sesi.me.role : '';
    if (r === 'SW' || r === 'OT') { var n = nisSaya(q); return n ? [['disiplin.detail', { NIS: n }]] : []; }
    return [['disiplin.list', q.status ? { status: q.status } : {}], ['res.list', { r: 'jenis-pelanggaran' }]];
  },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (Sesi.punya('SW OT')) {
        if (!h[0]) { ctx.el.innerHTML = kosong('Akun belum terhubung dengan data siswa.', 'users'); return; }
        ctx.el.innerHTML = chipAnak(ctx) + '<div class="info" style="margin-bottom:16px">' + ik('heart') + '<span>Catatan ini untuk pembinaan, bukan hukuman. Batas poin ' + esc(h[0].batas || 25) + '; Surat Perjanjian terbit bila poin mencapai ambang dan disetujui Kepala Sekolah.</span></div>' + Disiplin.isi(h[0], false);
        Disiplin.pasang(function (sel, fn) { ctx.on('click', sel, fn); }, h[0], ctx, Router.muatUlang);
        return;
      }
      var d = h[0], jenis = h[1], st = d.stat, status = ctx.q.status || '';
      var antre = d.rows.filter(function (r) { return (r.sp_status === 'Usulan' && Disiplin.kesiswaan()) || (r.sp_status === 'Diajukan' && Sesi.punya('SA KS')); });
      ctx.el.innerHTML = '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Pelanggaran Bulan Ini', n: st.bulanIni, ikon: 'alert' }) + kpi({ t: 'Mendekati Batas', n: st.mendekati, k: '≥ 60% dari ' + d.batas + ' poin', ikon: 'target', warna: 'emas' }) +
        kpi({ t: 'Menunggu Persetujuan', n: st.menunggu, k: st.usulan + ' usulan otomatis', ikon: 'clock', warna: 'biru' }) + kpi({ t: 'SP Terbit (tahun ini)', n: st.terbit, ikon: 'file', warna: 'merah' }) + '</div>' +
        (antre.length ? kartu(Sesi.punya('SA KS') ? 'Antrean Keputusan SP' : 'Usulan SP Otomatis', antre.map(function (r) {
          return '<div class="item-daftar">' + avatar(r.nama, r.foto) + '<div class="isi-lebar"><b>' + esc(r.nama) + '</b> <span class="lencana merah">' + esc(r.sp) + '</span> ' + lencana(r.sp_status) + '<div class="mini redup">' + esc(r.kelas) + ' · ' + r.poin + ' poin</div></div><button class="btn kecil ' + (r.sp_status === 'Diajukan' ? 'hijau' : 'emas') + '" data-nis="' + esc(r.NIS) + '">' + (r.sp_status === 'Diajukan' ? 'Putuskan' : 'Tinjau & ajukan') + '</button></div>';
        }).join(''), { ikon: 'send', kelas: 'mb' }) : '') +
        '<div class="baris" style="margin:4px 0 12px">' + [['', 'Tercatat'], ['dekat', 'Mendekati batas'], ['sp', 'Memiliki SP']].map(function (x) { return '<button class="chip' + (status === x[0] ? ' on' : '') + '" data-aksi="status" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="t-dis"></div>';
      Tabel.buat($('#t-dis', ctx.el), {
        judul: 'Poin Kedisiplinan Siswa', ikon: 'alert', data: d.rows, kunci: 'NIS', st: ctx.st.dis = ctx.st.dis || {}, cari: 'Cari nama / NIS…', cariJuga: ['NIS'],
        ekspor: { nama: 'Poin Kedisiplinan', sub: 'Batas ' + d.batas + ' poin' }, urutAwal: ['poin', -1],
        kolom: [{ k: 'nama', label: 'Siswa', fmt: function (v, r) { return selSiswa(v, r); } }, { k: 'kelas', label: 'Kelas' },
          { k: 'poin', label: 'Poin', angka: true, fmt: function (v) { return '<div style="min-width:120px"><b>' + v + '</b> <span class="mini redup">/ ' + d.batas + '</span>' + Disiplin.bar(v, d.batas) + '</div>'; } },
          { k: 'sp', label: 'SP', fmt: function (v, r) { return v ? '<span class="lencana merah">' + esc(v) + '</span> ' + lencana(r.sp_status) : '<span class="redup">–</span>'; } }],
        filter: [{ k: 'kelas', label: 'Kelas' }, { k: 'sp_status', label: 'Status SP' }],
        alat: '<button class="btn kecil hantu" data-aksi="jenis">' + ik('list', 'k') + ' Daftar Poin</button>' + (Sesi.punya('SA GR') ? '<button class="btn emas kecil" data-aksi="catat">' + ik('plus', 'k') + ' Catat Pelanggaran</button>' : ''),
        aksi: Sesi.punya('SA GR') ? function (r) { return '<button class="tbl-ikon" title="Catat pelanggaran" data-catat="' + esc(r.NIS) + '">' + ik('plus') + '</button>'; } : null,
        klik: function (r) { Disiplin.detail(r.NIS, ctx); },
        kosong: status ? 'Tidak ada siswa pada kategori ini.' : 'Belum ada catatan pelanggaran. Alhamdulillah!', ikonKosong: 'checkCircle'
      });
      ctx.aksi('status', function (x) { Router.ke('disiplin', x.v ? { status: x.v } : {}); });
      ctx.aksi('catat', function () { Disiplin.formCatat(ctx, []); });
      ctx.aksi('jenis', function () { Disiplin.jenisModal(jenis); });
      ctx.on('click', '[data-catat]', function (e, b) { e.stopPropagation(); Disiplin.formCatat(ctx, [b.dataset.catat]); });
      ctx.on('click', '[data-nis]', function (e, b) { Disiplin.detail(b.dataset.nis, ctx); });
      if (ctx.q.NIS) Disiplin.detail(ctx.q.NIS, ctx);
    });
  }
});

/* =====================================================================
 * ANTI-BULLYING (pelapor anonim tidak pernah disimpan)
 * ===================================================================== */
var Bully = {
  STATUS: ['Investigasi', 'Diproses', 'Ditangani', 'Selesai'],
  warna: function (s) { return s === 'Baru' ? 'merah' : s === 'Selesai' ? 'hijau' : s === 'Menunggu Persetujuan KS' ? 'ungu' : 'emas'; },
  lapor: function (ctx) {
    UI.formModal({ judul: 'Laporkan Perundungan', tombol: 'Kirim Laporan', sukses: false, lebar: 'lebar', nilai: { anonim: 'Y', waktu_kejadian: F.hariIni() },
      atas: '<div class="info" style="margin-bottom:12px;border-color:var(--hijau)">' + ik('shield') + '<span><b>Kamu aman.</b> Bila "Kirim secara anonim" dicentang, identitasmu <b>tidak disimpan sama sekali</b> — bahkan admin tidak dapat melihatnya. Simpan kode tiket untuk memantau laporan.</span></div>',
      bidang: [{ k: 'kategori', label: 'Jenis perundungan', tipe: 'pilih', wajib: true, opsi: KATEGORI_BULLY }, { k: 'lokasi_kejadian', label: 'Lokasi kejadian', wajib: true, daftar: ['Kelas', 'Kantin', 'Toilet', 'Lapangan', 'Masjid/Mushola', 'Gerbang sekolah', 'Grup WhatsApp', 'Media sosial', 'Luar sekolah'] },
        { k: 'waktu_kejadian', label: 'Tanggal kejadian', tipe: 'tanggal' }, { k: 'terlapor', label: 'Terlapor (opsional)', ph: 'Nama/kelas bila tahu' },
        { k: 'kronologi', label: 'Ceritakan kejadiannya', tipe: 'area', baris: 5, wajib: true, ph: 'Apa yang terjadi, siapa saja yang terlibat, sudah berapa kali…', bantu: 'Minimal 20 karakter' },
        { k: '_berkas', label: 'Bukti (opsional)', tipe: 'berkas', terima: 'image/*,application/pdf', ph: 'Tangkapan layar/foto, maks. 8 MB' },
        { k: 'anonim', label: 'Privasi', tipe: 'centang', teks: 'Kirim secara anonim (disarankan)', penuh: true }],
      simpan: function (d) { d.anonim = d.anonim === 'Y'; return TS('bully.lapor', d, ctx); },
      setelah: function (h) {
        Router.muatUlang();
        var m = UI.modal({ judul: 'Laporan Terkirim', lebar: 'sempit', isi: '<div class="tengah"><div style="color:var(--hijau-naik);transform:scale(2.2);margin:14px 0 20px">' + ik('checkCircle') + '</div><p>Terima kasih sudah berani melapor. Tim BK akan menindaklanjuti maksimal 3 hari kerja.</p><div class="mini redup">Kode tiket kamu</div><div class="mono" style="font-size:26px;font-weight:700;letter-spacing:.08em;margin:6px 0 12px">' + esc(h.kode_tiket) + '</div><p class="mini redup">Catat/simpan kode ini. Kode tidak dapat ditampilkan ulang untuk laporan anonim.</p></div>',
          kaki: '<button class="btn" id="tk-salin">' + ik('clipboard') + ' Salin Kode</button><button class="btn emas" data-tutup>Selesai</button>' });
        $('#tk-salin', m.el).onclick = function () { salin(h.kode_tiket); };
      } });
  },
  cek: function (kode) {
    kode = String(kode || '').trim().toUpperCase(); if (!kode) return;
    API.panggil('bully.cek', { kode: kode }).then(function (r) {
      var langkah = ['Baru', 'Investigasi', 'Ditangani', 'Selesai'], i = Math.max(0, langkah.indexOf(r.status === 'Diproses' ? 'Investigasi' : r.status === 'Menunggu Persetujuan KS' ? 'Ditangani' : r.status));
      UI.modal({ judul: 'Status Tiket ' + r.kode_tiket, isi: '<table class="t" style="margin-bottom:14px"><tr><td class="redup">Kategori</td><td>' + esc(r.kategori) + '</td></tr><tr><td class="redup">Dilaporkan</td><td>' + F.tgl(r.tanggal, true) + '</td></tr><tr><td class="redup">Status</td><td>' + lencana(r.status, Bully.warna(r.status)) + '</td></tr><tr><td class="redup">Tindak lanjut</td><td>' + r.tindakLanjut + ' kali · diperbarui ' + F.relatif(r.diperbarui) + '</td></tr></table>' +
        '<div class="garis-waktu">' + langkah.map(function (l, j) { return '<div style="opacity:' + (j <= i ? 1 : .4) + '"><b>' + (j <= i ? '✓ ' : '') + esc(l) + '</b></div>'; }).join('') + '</div>' });
    }, UI.galat);
  },
  detail: function (kode, ctx) {
    Q('bully.detail', { kode: kode }).then(function (d) {
      var l = d.laporan, ekstra = [['bully.detail', { kode: kode }]], selesai = function (pesan) { return function () { m.tutup(); UI.toast(pesan, 'sukses'); Router.muatUlang(); Bully.detail(kode, ctx); }; };
      var info = [['Kategori', l.kategori], ['Tanggal lapor', F.tgl(l.tanggal, true)], ['Kejadian', (l.waktu_kejadian ? F.tgl(l.waktu_kejadian, true) : '-') + ' · ' + (l.lokasi_kejadian || '-')], ['Terlapor', l.terlapor || '-'], ['Pelapor', l.pelapor], ['Tingkat', l.tingkat || 'belum dinilai'], ['Penanggung jawab', l.penanggung_jawab || '-']];
      var m = UI.modal({ judul: 'Laporan ' + l.kode_tiket, lebar: 'lebar',
        isi: '<div class="baris antara" style="margin-bottom:12px">' + lencana(l.status, Bully.warna(l.status)) + (l.anonim === 'Y' ? '<span class="lencana">' + ik('lock', 'k') + ' Anonim — identitas tidak disimpan</span>' : '') + '</div>' +
          '<div class="grid g2 tumpuk"><table class="t">' + info.map(function (x) { return '<tr><td class="redup" style="width:38%">' + x[0] + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>' +
          '<div><div class="mini redup" style="margin-bottom:4px">Kronologi</div><div style="white-space:pre-wrap;background:var(--latar-2,#f6f8f7);padding:12px;border-radius:10px">' + esc(l.kronologi) + '</div>' + (l.bukti_id ? '<button class="btn kecil" style="margin-top:10px" id="bl-bukti">' + ik('image', 'k') + ' Lihat bukti</button>' : '') + '</div></div>' +
          '<h4 style="margin:18px 0 8px">Tindak Lanjut</h4>' + (d.tindak.length ? '<div class="garis-waktu">' + d.tindak.map(function (t) { return '<div><b>' + esc(t.tindakan) + '</b>' + (t.hasil ? '<div class="kecil">Hasil: ' + esc(t.hasil) + '</div>' : '') + '<div class="mini redup">' + esc(t.penanggung_jawab) + ' · ' + F.tglJam(t.tanggal) + '</div></div>'; }).join('') + '</div>' : kosong('Belum ada tindak lanjut.', 'clock')) +
          (d.persetujuan.length ? '<h4 style="margin:18px 0 8px">Persetujuan Kepala Sekolah</h4>' + d.persetujuan.map(function (p) { return '<div class="item-daftar">' + lencana(p.keputusan) + '<div class="isi-lebar">' + esc(p.catatan || '-') + '<div class="mini redup">' + F.tglJam(p.tanggal) + '</div></div></div>'; }).join('') : ''),
        kaki: (l.anonim !== 'Y' ? '<button class="btn hantu" id="bl-ungkap">' + ik('eye') + ' Buka identitas pelapor</button>' : '') + (l.status === 'Menunggu Persetujuan KS' && Sesi.punya('SA KS') ? '<button class="btn hijau" id="bl-setuju">' + ik('checkCircle') + ' Persetujuan</button>' : '') + (l.status !== 'Selesai' ? '<button class="btn emas" id="bl-tindak">' + ik('edit') + ' Tindak Lanjut</button>' : '<button class="btn" data-tutup>Tutup</button>') });
      if (l.bukti_id) $('#bl-bukti', m.el).onclick = function () { Berkas.lihat(l.bukti_id, 'Bukti laporan'); };
      var bt = $('#bl-tindak', m.el); if (bt) bt.onclick = function () {
        UI.formModal({ judul: 'Tindak Lanjut ' + l.kode_tiket, tombol: 'Simpan', sukses: false, nilai: { tingkat: l.tingkat || 'Sedang', status: l.status === 'Baru' ? 'Investigasi' : l.status === 'Menunggu Persetujuan KS' ? 'Ditangani' : l.status },
          atas: '<div class="info" style="margin-bottom:12px">' + ik('info') + '<span>Kasus <b>Berat</b> yang ditandai Selesai oleh BK/Kesiswaan menunggu persetujuan Kepala Sekolah. Semua akses tercatat di audit.</span></div>',
          bidang: [{ k: 'tingkat', label: 'Tingkat', tipe: 'pilih', kosong: false, opsi: ['Ringan', 'Sedang', 'Berat'] }, { k: 'status', label: 'Status', tipe: 'pilih', kosong: false, opsi: Bully.STATUS }, { k: 'tindakan', label: 'Tindakan yang dilakukan', tipe: 'area', baris: 3, wajib: true }, { k: 'hasil', label: 'Hasil / perkembangan', tipe: 'area', baris: 2 }],
          simpan: function (f) { return TSplus('bully.tindak', Object.assign({ kode: l.kode_tiket }, f), ctx, ekstra); },
          setelah: function (h) { selesai(h.status === 'Menunggu Persetujuan KS' ? 'Tersimpan — menunggu persetujuan Kepala Sekolah.' : 'Tindak lanjut tersimpan.')(); } });
      };
      var bs = $('#bl-setuju', m.el); if (bs) bs.onclick = function () {
        UI.formModal({ judul: 'Persetujuan Penyelesaian ' + l.kode_tiket, tombol: 'Simpan', sukses: false, nilai: { keputusan: 'Disetujui' },
          bidang: [{ k: 'keputusan', label: 'Keputusan', tipe: 'pilih', kosong: false, opsi: [['Disetujui', 'Setujui — kasus selesai'], ['Ditolak', 'Tolak — lanjutkan investigasi']] }, { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2 }],
          simpan: function (f) { return TSplus('bully.setujui', Object.assign({ kode: l.kode_tiket }, f), ctx, ekstra); },
          setelah: function () { selesai('Keputusan tersimpan.')(); } });
      };
      var bu = $('#bl-ungkap', m.el); if (bu) bu.onclick = function () {
        UI.konfirmasi('Identitas pelapor dibuka hanya untuk keperluan penanganan & perlindungan. Tindakan ini <b>tercatat di audit</b> beserta alasannya.', { judul: 'Buka Identitas Pelapor', ok: 'Buka', bahaya: true, input: { label: 'Alasan', wajib: true, area: true } }).then(function (v) {
          if (v) T('bully.ungkap', { kode: l.kode_tiket, alasan: v }).then(function (s) { UI.modal({ judul: 'Identitas Pelapor', lebar: 'sempit', isi: '<table class="t"><tr><td class="redup">Nama</td><td><b>' + esc(s.nama) + '</b></td></tr><tr><td class="redup">Kelas</td><td>' + esc(s.kelas) + '</td></tr><tr><td class="redup">NIS</td><td>' + esc(s.NIS) + '</td></tr></table><p class="mini redup" style="margin-top:10px">Jaga kerahasiaan pelapor.</p>' }); }, UI.galat);
        });
      };
    }, UI.galat);
  }
};

Router.daftar('bullying', {
  judul: 'Anti-Bullying', kerangka: 'tabel',
  sub: function () { return Sesi.punya('SW') ? 'Ruang aman melapor · anonim & rahasia' : 'Penanganan laporan perundungan · akses tercatat di audit'; },
  muat: function (q) { if (Sesi.me && Sesi.me.role === 'SW') return [['bully.saya', {}]]; return [['bully.list', q.status ? { status: q.status } : {}]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (Sesi.punya('SW')) {
        var saya = h[0];
        ctx.el.innerHTML = '<div class="hero" style="margin-bottom:18px"><div class="isi-lebar"><div class="lencana-peran">' + ik('shield', 'k') + ' Ruang Aman</div><h2 style="margin:10px 0 6px">Kamu tidak sendiri.</h2><p style="max-width:560px;opacity:.9">Laporkan perundungan yang kamu alami atau lihat. Laporan anonim <b>tidak menyimpan identitasmu</b> sama sekali. Tim BK menindaklanjuti dengan rahasia.</p>' +
          '<div class="hero-aksi"><button class="btn emas" data-aksi="lapor">' + ik('megaphone', 'k') + ' Laporkan Sekarang</button></div></div></div>' +
          '<div class="grid g2 tumpuk">' + kartu('Cek Status Tiket', '<p class="kecil redup">Masukkan kode tiket yang kamu terima saat melapor.</p><form id="f-cek" class="baris nowrap"><input id="kode-tiket" placeholder="TKT-XXXXXXXX" class="masukan mono" style="flex:1;min-width:0;text-transform:uppercase" autocomplete="off"><button class="btn emas">' + ik('search', 'k') + ' Cek</button></form>', { ikon: 'search' }) +
          kartu('Laporan Saya (tidak anonim)', saya.length ? saya.map(function (r) { return '<div class="item-daftar klik" data-aksi="cek" data-kode="' + esc(r.kode_tiket) + '" style="cursor:pointer"><span class="ik-kotak">' + ik('shield') + '</span><div class="isi-lebar"><b class="mono">' + esc(r.kode_tiket) + '</b><div class="mini redup">' + esc(r.kategori) + ' · ' + F.tgl(r.tanggal) + '</div></div>' + lencana(r.status, Bully.warna(r.status)) + '</div>'; }).join('') : kosong('Laporan anonim tidak tampil di sini — gunakan kode tiket.', 'lock'), { ikon: 'list' }) + '</div>' +
          '<div class="kartu" style="margin-top:18px"><div class="kartu-kepala"><h3>' + ik('heart') + ' Butuh bicara sekarang?</h3></div><p class="kecil">Datangi ruang BK pada jam sekolah, atau sampaikan ke wali kelas/guru yang kamu percaya. Dalam keadaan darurat, segera hubungi orang dewasa terdekat.</p></div>';
        ctx.aksi('lapor', function () { Bully.lapor(ctx); });
        ctx.aksi('cek', function (d) { Bully.cek(d.kode); });
        $('#f-cek', ctx.el).addEventListener('submit', function (e) { e.preventDefault(); Bully.cek($('#kode-tiket', ctx.el).value); });
        return;
      }
      var d = h[0], st = d.stat, status = ctx.q.status || '';
      ctx.el.innerHTML = (st.lewat3 ? '<div class="info" style="margin-bottom:16px;border-color:var(--merah)">' + ik('alert') + '<span><b>' + st.lewat3 + ' laporan baru</b> belum ditindaklanjuti lebih dari 3 hari. Segera tangani.</span></div>' : '') +
        '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Laporan Baru', n: st.baru, ikon: 'bell', warna: st.baru ? 'merah' : '' }) + kpi({ t: 'Dalam Proses', n: st.proses, ikon: 'refresh', warna: 'emas' }) + kpi({ t: 'Menunggu Kepsek', n: st.menunggu, ikon: 'clock', warna: 'ungu' }) + kpi({ t: 'Selesai', n: st.selesai, ikon: 'checkCircle', warna: 'biru' }) + '</div>' +
        '<div class="baris" style="margin-bottom:12px">' + [['', 'Semua'], ['Baru', 'Baru'], ['Investigasi', 'Investigasi'], ['Ditangani', 'Ditangani'], ['Menunggu Persetujuan KS', 'Menunggu Kepsek'], ['Selesai', 'Selesai']].map(function (x) { return '<button class="chip' + (status === x[0] ? ' on' : '') + '" data-aksi="status" data-v="' + esc(x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><div id="t-bully"></div>';
      Tabel.buat($('#t-bully', ctx.el), {
        judul: 'Laporan Perundungan', ikon: 'shield', data: d.rows, kunci: 'kode_tiket', st: ctx.st.bl = ctx.st.bl || {}, cari: 'Cari kode, kategori, lokasi…', cariJuga: ['kronologi', 'lokasi_kejadian'], urutAwal: ['tanggal', -1],
        ekspor: { nama: 'Laporan Bullying', sub: 'RAHASIA' },
        kolom: [{ k: 'kode_tiket', label: 'Tiket', fmt: function (v) { return '<b class="mono">' + esc(v) + '</b>'; } }, { k: 'tanggal', label: 'Tanggal', fmt: function (v) { return F.tgl(v); } },
          { k: 'kategori', label: 'Kategori' }, { k: 'lokasi_kejadian', label: 'Lokasi' }, { k: 'tingkat', label: 'Tingkat', fmt: function (v) { return v ? lencana(v, v === 'Berat' ? 'merah' : v === 'Sedang' ? 'emas' : '') : '<span class="redup">–</span>'; } },
          { k: 'pelapor', label: 'Pelapor', fmt: function (v) { return v === 'Anonim' ? '<span class="lencana">' + ik('lock', 'k') + ' Anonim</span>' : '<span class="mini">Teridentifikasi</span>'; } },
          { k: 'status', label: 'Status', fmt: function (v) { return lencana(v, Bully.warna(v)); } }, { k: 'penanggung_jawab', label: 'PJ', fmt: function (v) { return esc(v || '–'); } }],
        filter: [{ k: 'kategori', label: 'Kategori' }, { k: 'tingkat', label: 'Tingkat' }],
        klik: function (r) { Bully.detail(r.kode_tiket, ctx); }, kosong: 'Tidak ada laporan.', ikonKosong: 'shieldCheck'
      });
      ctx.aksi('status', function (x) { Router.ke('bullying', x.v ? { status: x.v } : {}); });
    });
  }
});

/* =====================================================================
 * KONSELING BK & CATATAN SOSIAL
 * ===================================================================== */
Router.daftar('konseling', {
  judul: 'Konseling BK', kerangka: 'tabel',
  sub: function () { return Sesi.punya('OT') ? 'Catatan pendampingan dari Guru BK' : 'Sesi konseling & catatan perkembangan siswa'; },
  muat: function (q) {
    if (Sesi.me && Sesi.me.role === 'OT') return [['res.list', { r: 'catatan-bk' }]];
    return [['res.list', { r: q.tab === 'catatan' ? 'catatan-bk' : 'konseling' }], ['res.list', { r: 'siswa' }]];
  },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      if (Sesi.punya('OT')) {
        var nis = nisSaya(ctx.q), rows = h[0].filter(function (r) { return !nis || String(r.NIS) === nis; });
        ctx.el.innerHTML = chipAnak(ctx) + '<div class="info" style="margin-bottom:16px">' + ik('heart') + '<span>Catatan berikut dibagikan Guru BK untuk mendukung pendampingan Ananda di rumah. Hubungi wali kelas/BK bila ingin berdiskusi.</span></div>' +
          kartu('Catatan Pendampingan', rows.length ? rows.map(function (r) { return '<div class="item-daftar" style="align-items:flex-start"><span class="ik-kotak">' + ik('heart') + '</span><div class="isi-lebar"><b>' + esc(r.kategori) + '</b> <span class="mini redup">· ' + F.tgl(r.tanggal, true) + '</span><div class="kecil" style="margin-top:4px;white-space:pre-wrap">' + esc(r.catatan) + '</div><div class="mini redup" style="margin-top:4px">' + esc(r.BK || 'Guru BK') + '</div></div></div>'; }).join('') : kosong('Belum ada catatan dari Guru BK.', 'heart'), { ikon: 'heart' });
        return;
      }
      var tab = ctx.q.tab || 'konseling', rows = h[0], siswa = h[1], tulis = bolehTulis('SA GR', ['BK']), bln = F.hariIni().slice(0, 7);
      var head = UI.tab([['konseling', 'Sesi Konseling', 'chat'], ['catatan', 'Catatan Perkembangan', 'heart']], tab);
      var bidangNIS = { k: 'NIS', label: 'Siswa', tipe: 'pilih', wajib: true, penuh: true, opsi: opsiSiswa(siswa) };
      var kolSiswa = { k: '_nama', label: 'Siswa', fmt: function (v, r) { return selSiswa(v, r); } };
      if (tab === 'konseling') {
        var unik = {}; rows.forEach(function (r) { unik[r.NIS] = 1; });
        ctx.el.innerHTML = head + '<div class="grid g4" style="margin:16px 0 18px">' + kpi({ t: 'Sesi Bulan Ini', n: rows.filter(function (r) { return String(r.tanggal).slice(0, 7) === bln; }).length, ikon: 'chat' }) +
          kpi({ t: 'Sedang Berjalan', n: rows.filter(function (r) { return r.status !== 'Selesai'; }).length, ikon: 'refresh', warna: 'emas' }) + kpi({ t: 'Selesai', n: rows.filter(function (r) { return r.status === 'Selesai'; }).length, ikon: 'checkCircle', warna: 'biru' }) +
          kpi({ t: 'Siswa Didampingi', n: Object.keys(unik).length, ikon: 'users', warna: 'ungu' }) + '</div><div id="t-ksl"></div>';
        Sumber.tabel($('#t-ksl', ctx.el), ctx, rows, {
          r: 'konseling', judul: 'Sesi Konseling', ikon: 'chat', tulis: tulis, satuan: 'Sesi Konseling', labelHapus: 'topik', tombolTambah: 'Catat Sesi', urutAwal: ['tanggal', -1], cariJuga: ['uraian', 'NIS'],
          kolom: [{ k: 'tanggal', label: 'Tanggal', fmt: function (v) { return F.tgl(v); } }, kolSiswa, { k: 'topik', label: 'Topik', fmt: function (v, r) { return '<b>' + esc(v) + '</b><div class="mini redup potong" style="max-width:280px">' + esc(r.uraian || '') + '</div>'; } },
            { k: 'tindak_lanjut', label: 'Tindak Lanjut' }, { k: 'status', label: 'Status', fmt: function (v) { return lencana(v || 'Berjalan', v === 'Selesai' ? 'hijau' : 'emas'); } }, { k: 'BK', label: 'Konselor' }],
          filter: [{ k: 'status', label: 'Status' }, { k: '_kelas', label: 'Kelas' }],
          nilaiBaru: { tanggal: F.hariIni(), status: 'Berjalan' },
          bidang: [bidangNIS, { k: 'tanggal', label: 'Tanggal', tipe: 'tanggal', wajib: true }, { k: 'status', label: 'Status', tipe: 'pilih', kosong: false, opsi: ['Berjalan', 'Proses', 'Selesai'] },
            { k: 'topik', label: 'Topik', wajib: true, penuh: true, daftar: ['Motivasi belajar', 'Konflik teman sebaya', 'Manajemen waktu', 'Masalah keluarga', 'Perencanaan karier/studi lanjut', 'Kedisiplinan', 'Kesehatan mental'] },
            { k: 'uraian', label: 'Uraian sesi', tipe: 'area', baris: 4 }, { k: 'tindak_lanjut', label: 'Rencana tindak lanjut', tipe: 'area', baris: 2 }],
          klik: function (r) { UI.modal({ judul: 'Konseling · ' + r._nama, isi: '<table class="t">' + [['Tanggal', F.tgl(r.tanggal, true)], ['Kelas', r._kelas], ['Topik', r.topik], ['Uraian', r.uraian], ['Tindak lanjut', r.tindak_lanjut], ['Status', r.status], ['Konselor', r.BK]].map(function (x) { return '<tr><td class="redup" style="width:28%">' + x[0] + '</td><td style="white-space:pre-wrap">' + esc(x[1] || '–') + '</td></tr>'; }).join('') + '</table>' }); }
        });
      } else {
        ctx.el.innerHTML = head + '<div class="info" style="margin:16px 0">' + ik('info') + '<span>Catatan bertanda <b>Tampil ke orang tua</b> dapat dibaca orang tua di aplikasi. Catatan lain hanya untuk BK, Kepala Sekolah, dan admin.</span></div><div id="t-cbk"></div>';
        Sumber.tabel($('#t-cbk', ctx.el), ctx, rows, {
          r: 'catatan-bk', judul: 'Catatan Perkembangan Siswa', ikon: 'heart', tulis: tulis, satuan: 'Catatan', labelHapus: 'kategori', tombolTambah: 'Tambah Catatan', urutAwal: ['tanggal', -1], cariJuga: ['catatan', 'NIS'],
          kolom: [{ k: 'tanggal', label: 'Tanggal', fmt: function (v) { return F.tgl(v); } }, kolSiswa, { k: 'kategori', label: 'Kategori' }, { k: 'catatan', label: 'Catatan', fmt: function (v) { return '<div class="potong" style="max-width:340px">' + esc(v) + '</div>'; } },
            { k: 'tampil_ke_ortu', label: 'Orang Tua', fmt: function (v) { return v === 'Y' ? '<span class="lencana hijau">' + ik('eye', 'k') + ' Tampil</span>' : '<span class="lencana">' + ik('lock', 'k') + ' Internal</span>'; } }, { k: 'BK', label: 'BK' }],
          filter: [{ k: 'kategori', label: 'Kategori' }, { k: '_kelas', label: 'Kelas' }],
          nilaiBaru: { tanggal: F.hariIni(), tampil_ke_ortu: 'N' },
          bidang: [bidangNIS, { k: 'tanggal', label: 'Tanggal', tipe: 'tanggal', wajib: true }, { k: 'kategori', label: 'Kategori', tipe: 'pilih', wajib: true, opsi: ['Belajar', 'Sosial', 'Pribadi', 'Karier', 'Keluarga', 'Ibadah & Akhlak'] },
            { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 4, wajib: true }, { k: 'tampil_ke_ortu', label: 'Visibilitas', tipe: 'centang', teks: 'Tampilkan ke orang tua', penuh: true }]
        });
      }
      ctx.aksi('tab', function (d) { Router.ke('konseling', d.v === 'konseling' ? {} : { tab: d.v }); });
    });
  }
});

/* =====================================================================
 * AL-QUR'ANKU — tilawah, hafalan, ibadah harian + paraf guru
 * ===================================================================== */
var Quran = {
  IKON: { Tilawah: 'book', Hafalan: 'star', Ibadah: 'masjid', Murajaah: 'refresh' },
  SURAH: ['An-Naba', 'An-Nazi\'at', '\'Abasa', 'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Insyiqaq', 'Al-Buruj', 'At-Tariq', 'Al-A\'la', 'Al-Ghasyiyah', 'Al-Fajr', 'Al-Balad', 'Asy-Syams', 'Al-Lail', 'Ad-Duha', 'Asy-Syarh', 'At-Tin', 'Al-\'Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-\'Adiyat', 'Al-Qari\'ah', 'At-Takasur', 'Al-\'Asr', 'Al-Humazah', 'Al-Fil', 'Quraisy', 'Al-Ma\'un', 'Al-Kausar', 'Al-Kafirun', 'An-Nasr', 'Al-Lahab', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas', 'Al-Mulk', 'Yasin', 'Al-Kahf', 'Al-Waqi\'ah', 'Ar-Rahman'],
  form: function (ctx, kegiatan, siswa) {
    var guru = !Sesi.punya('SW');
    UI.formModal({ judul: guru ? 'Catat Setoran Siswa' : 'Catat ' + (kegiatan || 'Kegiatan'), tombol: 'Simpan', sukses: guru ? 'Setoran tercatat & diparaf.' : 'Tercatat. Menunggu paraf guru.', nilai: { kegiatan: kegiatan || 'Tilawah', tanggal: F.hariIni() },
      bidang: (guru ? [{ k: 'NIS', label: 'Siswa', tipe: 'pilih', wajib: true, penuh: true, opsi: opsiSiswa(siswa) }] : []).concat([
        { k: 'kegiatan', label: 'Kegiatan', tipe: 'pilih', kosong: false, opsi: [['Tilawah', 'Tilawah (membaca)'], ['Hafalan', 'Hafalan (ziyadah)'], ['Ibadah', 'Ibadah harian']] }, { k: 'tanggal', label: 'Tanggal', tipe: 'tanggal', wajib: true },
        { k: 'surah_ayat', label: 'Surah & ayat / ibadah', wajib: true, penuh: true, daftar: Quran.SURAH.concat(['Salat Duha', 'Salat Tahajud', 'Puasa Sunnah', 'Salat 5 waktu berjamaah']), ph: 'mis. An-Naba 1-20 / Salat Duha' },
        { k: 'jumlah', label: 'Jumlah', tipe: 'angka', wajib: true, min: 1 }, { k: 'satuan', label: 'Satuan', tipe: 'pilih', kosong: 'Otomatis', opsi: ['Halaman', 'Ayat', 'Juz', 'Kali', 'Rakaat'] },
        { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2 }]),
      simpan: function (d) { return TS('quran.catat', d, ctx); } });
  },
  /* tilawah 7 hari terakhir (client-side dari riwayat) */
  pekan: function (rows) {
    var out = [], hari = new Date(F.hariIni() + 'T00:00:00');
    for (var i = 6; i >= 0; i--) {
      var t = new Date(hari.getTime() - i * 864e5), iso = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
      out.push({ l: F.hari(iso).slice(0, 3), v: rows.filter(function (r) { return r.tanggal === iso && r.kegiatan === 'Tilawah'; }).reduce(function (a, r) { return a + (+r.jumlah || 0); }, 0) });
    }
    return out;
  },
  daftar: function (rows, batas) {
    return rows.length ? rows.slice(0, batas || 40).map(function (r) {
      return '<div class="item-daftar"><span class="ik-kotak ' + (r.kegiatan === 'Hafalan' ? 'emas' : r.kegiatan === 'Ibadah' ? 'biru' : '') + '">' + ik(Quran.IKON[r.kegiatan] || 'book') + '</span><div class="isi-lebar"><b>' + esc(r.surah_ayat) + '</b> <span class="mini redup">· ' + esc(r.kegiatan) + '</span><div class="mini redup">' + F.hari(r.tanggal) + ', ' + F.tgl(r.tanggal) + (r.paraf_guru ? ' · paraf ' + esc(r.paraf_guru) : '') + (r.catatan ? ' · ' + esc(r.catatan) : '') + '</div></div><div class="kanan"><b>' + esc(r.jumlah) + '</b> <span class="mini">' + esc(r.satuan) + '</span><div>' + lencana(r.status, r.status === 'Menunggu' ? 'emas' : 'hijau') + '</div></div></div>';
    }).join('') : kosong('Belum ada catatan. Mulai hari ini, bismillah.', 'moon');
  }
};

Router.daftar('alquranku', {
  judul: "Al-Qur'anku", kerangka: 'kartu',
  sub: function () { return 'Tilawah, hafalan Juz 30 & ibadah harian · paraf guru'; },
  muat: function () { return [['quran.list', {}]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], st = d.stat;
      if (Sesi.punya('SW OT')) {
        var nis = nisSaya(ctx.q), rows = d.rows.filter(function (r) { return !nis || String(r.NIS) === nis; }), sw = Sesi.punya('SW');
        var hafal = rows.filter(function (r) { return r.kegiatan === 'Hafalan'; }).reduce(function (a, r) { return a + (+r.jumlah || 0); }, 0), persen = Math.min(100, Math.round(hafal / 564 * 100));
        var hariIni = rows.some(function (r) { return r.tanggal === F.hariIni(); }), pekan = Quran.pekan(rows), tPekan = pekan.reduce(function (a, x) { return a + x.v; }, 0);
        ctx.el.innerHTML = chipAnak(ctx) + '<div class="grid g84 tumpuk" style="margin-bottom:18px"><div class="hero"><div class="baris" style="gap:22px;flex-wrap:nowrap">' + Grafik.cincin(persen, { ukuran: 120, warna: '#F2A81D' }) +
          '<div class="isi-lebar"><div class="lencana-peran">' + ik('moon', 'k') + ' Target Juz 30</div><h2 style="margin:8px 0 4px">' + F.angka(hafal) + ' <span style="font-size:15px;opacity:.8">/ 564 ayat hafalan</span></h2><p style="opacity:.85;margin:0">' + (hariIni ? '✓ Alhamdulillah, sudah mencatat hari ini.' : (sw ? 'Belum ada catatan hari ini — yuk tilawah walau satu halaman.' : 'Ananda belum mencatat kegiatan hari ini.')) + '</p>' +
          (sw ? '<div class="hero-aksi"><button class="btn emas" data-aksi="catat" data-v="Tilawah">' + ik('book', 'k') + ' Tilawah</button><button class="btn btn-gelap" data-aksi="catat" data-v="Hafalan">' + ik('star', 'k') + ' Setor Hafalan</button><button class="btn btn-gelap" data-aksi="catat" data-v="Ibadah">' + ik('masjid', 'k') + ' Ibadah</button></div>' : '') + '</div></div></div>' +
          kartu('Tilawah 7 Hari (halaman)', Grafik.batang(pekan, { tinggi: 130 }) + '<div class="mini redup tengah">Total ' + tPekan + ' halaman pekan ini</div>', { ikon: 'chart' }) + '</div>' +
          kartu('Riwayat Kegiatan', Quran.daftar(rows), { ikon: 'clock', kanan: '<span class="mini redup">' + rows.filter(function (r) { return r.status === 'Menunggu'; }).length + ' menunggu paraf</span>' });
        ctx.aksi('catat', function (x) { Quran.form(ctx, x.v); });
        return;
      }
      var guru = Sesi.punya('SA GR'), perKelas = {};
      d.rows.forEach(function (r) { if (r.kegiatan === 'Hafalan') perKelas[r._kelas] = (perKelas[r._kelas] || 0) + (+r.jumlah || 0); });
      ctx.el.innerHTML = '<div class="grid g4" style="margin-bottom:18px">' + kpi({ t: 'Hafalan Juz 30', n: F.angka(st.hafalanAyat) + ' ayat', k: Math.round(st.hafalanAyat / (st.targetAyat || 1) * 1000) / 10 + '% dari target ' + F.angka(st.targetAyat), ikon: 'star' }) +
        kpi({ t: 'Tilawah Pekan Ini', n: F.angka(st.tilawahMinggu), k: F.angka(st.tilawahBulan) + ' halaman bulan ini', ikon: 'book', warna: 'biru' }) + kpi({ t: 'Menunggu Paraf', n: st.menunggu, ikon: 'clock', warna: 'emas' }) +
        kpi({ t: 'Konsistensi Ibadah', n: st.konsisten + '%', k: 'siswa aktif mencatat ibadah', ikon: 'masjid', warna: 'ungu' }) + '</div>' +
        '<div class="grid g84 tumpuk" style="margin-bottom:18px"><div id="t-qrn"></div>' + kartu('Hafalan per Kelas (ayat)', Object.keys(perKelas).length ? Grafik.horizontal(Object.keys(perKelas).sort().map(function (k) { return { l: k, v: perKelas[k] }; })) : kosong('Belum ada hafalan.', 'star'), { ikon: 'chart' }) + '</div>';
      var t = Tabel.buat($('#t-qrn', ctx.el), {
        judul: 'Catatan Setoran', ikon: 'moon', data: d.rows, st: ctx.st.qr = ctx.st.qr || {}, pilih: guru, cari: 'Cari nama / surah…', cariJuga: ['surah_ayat', 'NIS'], urutAwal: ['tanggal', -1],
        ekspor: { nama: "Al-Qur'anku" },
        kolom: [{ k: 'tanggal', label: 'Tanggal', fmt: function (v) { return F.tgl(v); } }, { k: '_nama', label: 'Siswa', fmt: function (v, r) { return selSiswa(v, r); } },
          { k: 'kegiatan', label: 'Kegiatan' }, { k: 'surah_ayat', label: 'Surah / Ibadah' }, { k: 'jumlah', label: 'Jumlah', angka: true, fmt: function (v, r) { return '<b>' + esc(v) + '</b> <span class="mini">' + esc(r.satuan) + '</span>'; } },
          { k: 'status', label: 'Status', fmt: function (v, r) { return lencana(v, v === 'Menunggu' ? 'emas' : 'hijau') + (r.paraf_guru ? '<div class="mini redup">' + esc(r.paraf_guru) + '</div>' : ''); } }],
        filter: [{ k: '_kelas', label: 'Kelas' }, { k: 'kegiatan', label: 'Kegiatan' }, { k: 'status', label: 'Status' }],
        alat: guru ? '<button class="btn hijau kecil" data-aksi="paraf">' + ik('check', 'k') + ' Paraf terpilih</button><button class="btn emas kecil" data-aksi="catat-guru">' + ik('plus', 'k') + ' Catat Setoran</button>' : '',
        kosong: 'Belum ada catatan setoran.', ikonKosong: 'moon'
      });
      ctx.aksi('paraf', function (x, b) {
        var ids = t.terpilih().filter(function (id) { var r = d.rows.find(function (y) { return y.id === id; }); return r && r.status === 'Menunggu'; });
        if (!ids.length) return UI.toast('Centang setoran berstatus Menunggu terlebih dahulu.', 'info');
        UI.sibuk(b, TS('quran.paraf', { ids: ids }, ctx)).then(function (r) { t.bersihkanPilihan(); UI.toast(r.pesan, 'sukses'); Router.muatUlang(); }, UI.galat);
      });
      ctx.aksi('catat-guru', function () { Q('res.list', { r: 'siswa' }).then(function (s) { Quran.form(ctx, 'Hafalan', s); }, UI.galat); });
    });
  }
});
