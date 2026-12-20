/* =====================================================================
 * SIMONIKA — halaman dasar: helper halaman, dashboard per peran, menu,
 * profil & kartu ID, pengumuman, profil lembaga, CRUD sumber data generik
 * ===================================================================== */

/* ---------- helper halaman ---------- */
/* data halaman: semua Q() pada tik yang sama → 1 batch */
function muatData(ctx) { var def = Halaman[ctx.id]; return Promise.all((def.muat ? def.muat(ctx.q) : []).map(function (x) { return Q(x[0], x[1]); })); }
/* tulis + baca ulang data halaman di eksekusi yang sama (_sesudah) → simpan = 1 panggilan */
function TS(aksi, payload, ctx) { var def = ctx && Halaman[ctx.id]; var s = def && def.muat ? def.muat(ctx.q).slice(0, 6) : null; return T(aksi, payload, s && s.length ? { sesudah: s } : {}); }
function kpi(o) { return '<div class="kartu kpi ' + (o.warna || '') + '"' + (o.href ? ' onclick="location.hash=\'' + o.href + '\'" style="cursor:pointer"' : '') + '><div class="isi-lebar"><div class="t">' + esc(o.t) + '</div><div class="n">' + o.n + '</div><div class="k">' + (o.k || '') + '</div></div><span class="ik">' + ik(o.ikon || 'chart') + '</span></div>'; }
function kartu(judul, isi, o) { o = o || {}; return '<div class="kartu' + (o.kelas ? ' ' + o.kelas : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + (judul ? '<div class="kartu-kepala"><h3>' + (o.ikon ? ik(o.ikon) : '') + esc(judul) + '</h3>' + (o.kanan || '') + '</div>' : '') + isi + '</div>'; }
function opsiDari(rows, v, l) { return (rows || []).map(function (r) { return [r[v], typeof l === 'function' ? l(r) : r[l]]; }); }
function waLink(hp, teks) { hp = String(hp || '').replace(/\D/g, '').replace(/^0/, '62'); return hp ? 'https://wa.me/' + hp + (teks ? '?text=' + encodeURIComponent(teks) : '') : ''; }
function salamWaktu(jam) { var h = +(String(jam || '').slice(0, 2)) || new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; }
function bolehTulis(roles, sub) { return Sesi.punya(roles) && (!sub || Sesi.me.role !== 'GR' || sub.some(function (s) { return Sesi.sub(s); })); }

/* ---------- CRUD generik di atas res.list / res.save / res.hapus ----------
 * o: { r, judul, ikon, kolom, bidang (array | fn(row)), tulis (bool), hapus (bool|fn(row)), ubah (fn(row)),
 *      berkas:{k,label,terima,kolom}, filter, ekspor, aksiLain(row), klik(row), alat, nilaiBaru, sebelumSimpan(data,row), cari } */
var Sumber = {
  tabel: function (wadah, ctx, rows, o) {
    var tulis = o.tulis !== false && o.tulis, self = this;
    var t = Tabel.buat(wadah, {
      judul: o.judul, ikon: o.ikon, kolom: o.kolom, data: rows, st: ctx.st[o.r] = ctx.st[o.r] || {}, filter: o.filter, ekspor: o.ekspor === false ? null : (o.ekspor || { nama: o.judul }),
      cari: o.cari, perHalaman: o.perHalaman, urutAwal: o.urutAwal, klik: o.klik, kosong: o.kosong, ikonKosong: o.ikon, cariJuga: o.cariJuga,
      alat: (o.alat || '') + (tulis ? '<button class="btn emas kecil" data-t="tambah-' + o.r + '">' + ik('plus', 'k') + ' ' + esc(o.tombolTambah || 'Tambah') + '</button>' : ''),
      aksi: (tulis || o.aksiLain) ? function (r) {
        var bisaUbah = tulis && (!o.ubah || o.ubah(r)), bisaHapus = tulis && o.hapus !== false && (typeof o.hapus !== 'function' || o.hapus(r));
        return (o.aksiLain ? o.aksiLain(r) : '') + (bisaUbah ? '<button class="tbl-ikon" title="Ubah" data-ubah="' + esc(r.id) + '">' + ik('edit') + '</button>' : '') + (bisaHapus ? '<button class="tbl-ikon" title="Hapus" style="color:var(--merah)" data-hapus="' + esc(r.id) + '">' + ik('trash') + '</button>' : '');
      } : null
    });
    wadah.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ubah],[data-hapus],[data-t="tambah-' + o.r + '"]'); if (!b) return;
      if (b.dataset.ubah) self.form(ctx, o, rows.find(function (x) { return String(x.id) === b.dataset.ubah; }));
      else if (b.dataset.hapus) self.hapus(ctx, o, rows.find(function (x) { return String(x.id) === b.dataset.hapus; }));
      else if (o.tambah) o.tambah(ctx); else self.form(ctx, o, null);
    });
    return t;
  },
  form: function (ctx, o, row) {
    var bidang = typeof o.bidang === 'function' ? o.bidang(row || {}) : o.bidang.slice();
    if (o.berkas) bidang.push({ k: '_berkas', label: o.berkas.label || 'Lampiran', tipe: 'berkas', terima: o.berkas.terima, ph: o.berkas.ph || 'Klik atau seret berkas (maks. 8 MB)' });
    UI.formModal({ judul: (row ? 'Ubah ' : 'Tambah ') + (o.satuan || o.judul), lebar: o.lebarForm, bidang: bidang, nilai: row || o.nilaiBaru || {}, berkas: o.berkas && o.berkas.opsi, atas: o.atasForm,
      simpan: function (d) {
        var kirim = Object.assign({}, d); delete kirim._berkas;
        if (row) kirim.id = row.id;
        if (d._berkas) kirim._berkas = Object.assign({ kolom: o.berkas.kolom }, d._berkas);
        if (o.sebelumSimpan) o.sebelumSimpan(kirim, row);
        return TS('res.save', { r: o.r, row: kirim }, ctx);
      } });
  },
  hapus: function (ctx, o, row) {
    UI.konfirmasi('Hapus <b>' + esc(row[o.labelHapus || 'judul'] || row.nama || row.id) + '</b>? Tindakan ini tercatat di audit.', { bahaya: true, ok: 'Hapus' }).then(function (y) {
      if (!y) return; TS('res.hapus', { r: o.r, id: row.id }, ctx).then(function () { UI.toast('Dihapus.', 'sukses'); Router.muatUlang(); }, UI.galat);
    });
  }
};

/* ---------- komponen hikmah (carousel 9 detik) ---------- */
var Hikmah = {
  html: function (daftar, nama) {
    var sv = (Sesi.boot && Sesi.boot.server) || {}, h = daftar && daftar.length ? daftar : [{ kategori: 'Hikmah', sumber: 'QS. Al-Insyirah: 6', arab: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', terjemah: 'Sesungguhnya bersama kesulitan ada kemudahan.', hikmah: 'Tetap semangat dan ikhtiar.' }];
    return '<div class="hadits" data-hikmah><div class="baris antara"><span class="kecil" style="color:var(--emas-1)">' + ik('calendar', 'k') + ' ' + esc((sv.hari || '') + ', ' + F.tgl(sv.tgl, true)) + '</span><span class="titik-carousel">' + h.map(function (_, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</span></div>' +
      '<div class="salam">Assalamu\'alaikum, ' + salamWaktu(sv.jam) + '<br><u>' + esc(String(nama || '').split(',')[0]) + '</u></div>' +
      '<div class="kotak-hadits"><div><span class="label" data-h="kategori"></span></div><blockquote data-h="terjemah"></blockquote><div class="hikmah" data-h="hikmah"></div><div class="arab" data-h="arab"></div>' +
      '<div class="baris antara" style="margin-top:auto;padding-top:10px"><span class="kecil" style="color:#b9cdc3" data-h="sumber"></span><span class="baris" style="gap:6px"><button class="btn-bulat" data-hk="-1" aria-label="Sebelumnya">' + ik('chevL', 'k') + '</button><button class="btn-bulat" data-hk="1" aria-label="Berikutnya">' + ik('chevR', 'k') + '</button></span></div></div></div>';
  },
  pasang: function (el, daftar, ctx) {
    var w = $('[data-hikmah]', el); if (!w) return;
    var h = daftar && daftar.length ? daftar : null, i = 0, n = h ? h.length : 1;
    var isi = function () {
      if (!h) { var x = { kategori: 'Hikmah', sumber: 'QS. Al-Insyirah: 6', arab: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', terjemah: '“Sesungguhnya bersama kesulitan ada kemudahan.”', hikmah: 'Tetap semangat dan terus berikhtiar.' }; h = [x]; }
      var d = h[i % n]; ['kategori', 'sumber', 'arab', 'hikmah'].forEach(function (k) { var e = $('[data-h="' + k + '"]', w); if (e) e.textContent = d[k] || ''; });
      $('[data-h="terjemah"]', w).textContent = '“' + String(d.terjemah || '').replace(/^["“]|["”]$/g, '') + '”';
      $$('.titik-carousel i', w).forEach(function (t, j) { t.classList.toggle('on', j === i % n); });
    };
    isi();
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-hk]'); if (!b) return; i = (i + n + +b.dataset.hk) % n; isi(); });
    var t = setInterval(function () { if (ctx.basi() || !document.body.contains(w)) return clearInterval(t); if (!document.hidden) { i = (i + 1) % n; isi(); } }, 9000);
  }
};
function heroProfil(me, o) {
  o = o || {};
  var id = me.role === 'SW' ? 'NIS. ' + (me.nis || me.ref || '') + (me.kelas ? ' · Kelas ' + me.kelas : '') : me.role === 'OT' ? 'Orang Tua / Wali Siswa' : (me.nip ? 'NIP. ' + me.nip : (me.jabatan || ''));
  return '<div class="hero"><span class="hero-hiasan" aria-hidden="true">' + ik('masjid') + '</span><div class="hero-profil">' + avatar(me.nama, me.foto, 'besar') + '<div class="isi-lebar"><span class="lencana-peran">' + esc(me.badge || me.peranLabel) + '</span><div class="nip">' + esc(id) + '</div><div class="nama">' + esc(me.nama) + '</div><div class="kecil" style="color:#c9d8d0">' + esc(me.jabatan || me.peranLabel) + ' · ' + esc((Sesi.boot.sekolah || {}).nama || '') + '</div></div></div>' +
    (o.aksi ? '<div class="hero-aksi">' + o.aksi + '</div>' : '') + (o.bawah ? '<div class="hero-bawah">' + o.bawah + '</div>' : '') + '</div>';
}
function heroStat(daftar) { return '<div class="hero-statistik">' + daftar.map(function (x) { return '<div><small>' + esc(x[0]) + '</small><b>' + esc(x[1]) + '</b>' + (x[2] ? '<span>' + esc(x[2]) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
function heroBar(judul, seg) {
  var tot = seg.reduce(function (a, x) { return a + (+x.n || 0); }, 0) || 1;
  return '<div class="hero-bar"><div class="hero-bar-kepala"><span>' + esc(judul) + '</span><span class="hero-bar-ket">' + seg.map(function (x) { return '<i style="background:' + x.w + '"></i>' + esc(x.l) + ' ' + (+x.n || 0); }).join(' ') + '</span></div><div class="hero-bar-isi">' + seg.map(function (x) { return x.n ? '<i style="width:' + (x.n / tot * 100).toFixed(1) + '%;background:' + x.w + '"></i>' : ''; }).join('') + '</div></div>';
}
function tblHero(href, ikon, label, emas) { return '<a class="btn ' + (emas ? 'emas' : 'btn-gelap') + '" href="' + href + '">' + ik(ikon, 'k') + ' ' + esc(label) + '</a>'; }
function daftarPengumuman(p, batas) {
  p = (p || []).slice(0, batas || 5);
  if (!p.length) return kosong('Belum ada pengumuman.', 'megaphone');
  return p.map(function (x) { return '<div class="item-daftar"><span class="ik-kotak' + (x.penting === 'YA' ? ' merah' : ' emas') + '">' + ik('megaphone') + '</span><div class="isi-lebar"><b>' + esc(x.judul) + '</b>' + (x.penting === 'YA' ? ' ' + lencana('Penting', 'merah') : '') + '<div class="kecil redup">' + esc(x.isi) + '</div><div class="mini redup">' + F.tgl(x.tanggal) + ' · ' + esc(x.oleh || '') + '</div></div></div>'; }).join('');
}

/* ---------- DASHBOARD ---------- */
Router.daftar('dashboard', {
  judul: 'Dashboard', kerangka: 'dashboard',
  sub: function () { var s = Sesi.boot && Sesi.boot.server; return s ? s.hari + ', ' + F.tgl(s.tgl, true) + ' • ' + ((Sesi.boot.sekolah || {}).nama || '') : ''; },
  muat: function (q) { return [['dash.data', q.NIS ? { NIS: q.NIS } : {}]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], me = Sesi.me, b = Sesi.boot;
      Shell.judul(d.peran === 'SW' ? 'Beranda Siswa' : d.peran === 'OT' ? 'Beranda Orang Tua' : CC_PERAN[me.role] && ['SA', 'KS', 'WK', 'KY', 'PP'].indexOf(me.role) >= 0 ? 'Dashboard Eksekutif' : 'Dashboard', Halaman.dashboard.sub());
      var isi = d.peran === 'SW' || d.peran === 'OT' ? Dasbor.siswa(d, me) : d.cakupan ? Dasbor.eksekutif(d, me) : Dasbor.pegawai(d, me);
      ctx.el.innerHTML = isi + '<div class="grid g2" style="margin-top:18px">' + kartu('Pengumuman', daftarPengumuman(b.pengumuman, 4), { ikon: 'megaphone', kanan: Router.boleh('pengumuman') ? '<a class="kecil" href="#/pengumuman">Lihat semua</a>' : '' }) + (d.log ? kartu('Aktivitas Terbaru', Dasbor.log(d.log), { ikon: 'clock' }) : d.riwayat ? kartu('Riwayat Presensi Saya', Dasbor.riwayat(d.riwayat), { ikon: 'calendar', kanan: '<a class="kecil" href="#/absen">Buka absen</a>' }) : d.catatanBK ? kartu('Catatan Guru BK', d.catatanBK.length ? '<div class="garis-waktu">' + d.catatanBK.map(function (c) { return '<div><b>' + esc(c.kategori) + '</b> <span class="mini redup">' + F.tgl(c.tanggal) + '</span><div class="kecil">' + esc(c.catatan) + '</div></div>'; }).join('') + '</div>' : kosong('Belum ada catatan dari BK.', 'heart'), { ikon: 'heart' }) : Dasbor.aksiCepatSiswa()) + '</div>';
      ctx.nanti(function () { Hikmah.pasang(ctx.el, b.hikmah, ctx); });
      ctx.aksi('anak', function (ds) { Router.ke('dashboard', { NIS: ds.nis }); });
    });
  }
});
var Dasbor = {
  eksekutif: function (d, me) {
    var k = d.kpi, p = k.presensi || {}, g = d.grafik || {};
    var aksi = tblHero('#/rekap-kbm', 'chart', 'Rekap KBM', true) + (Router.boleh('jurnal') ? tblHero('#/jurnal', 'book', 'Validasi Jurnal') : '') + (Router.boleh('disiplin') ? tblHero('#/disiplin', 'alert', 'Kedisiplinan') : '') + (Router.boleh('ekinerja') ? tblHero('#/ekinerja', 'clipboard', 'E-Kinerja') : '');
    var s = '<div class="grid g84">' + heroProfil(me, { aksi: aksi, bawah: heroBar('Kehadiran pegawai hari ini', [{ l: 'Tepat', n: p.tepat || 0, w: '#5fd39a' }, { l: 'Terlambat', n: p.terlambat || 0, w: '#F2A81D' }, { l: 'Belum', n: p.belum || 0, w: 'rgba(255,255,255,.22)' }]) + heroStat([['Pegawai hadir', (p.hadir || 0) + '/' + (p.total || 0)], ['Jam masuk', d.batas.masuk], ['Pulang min.', d.batas.pulang]]) }) + Hikmah.html(Sesi.boot.hikmah, me.nama) + '</div>';
    s += '<div class="grid g4" style="margin-top:18px">' +
      kpi({ t: 'Presensi Pegawai', n: F.persen(p.persen || 0), k: (p.tepat || 0) + ' tepat · ' + (p.terlambat || 0) + ' terlambat · ' + (p.belum || 0) + ' belum', ikon: 'finger', href: Router.boleh('absen') ? '#/absen' : '' }) +
      kpi({ t: 'Jurnal Menunggu', n: F.angka(k.jurnalMenunggu), k: F.angka(k.jurnalHariIni) + ' jurnal KBM hari ini', ikon: 'book', warna: 'emas', href: '#/jurnal' }) +
      kpi({ t: 'SKP Diajukan', n: F.angka(k.skp) + '<small> / ' + F.angka(k.skpTotal) + '</small>', k: 'menunggu penilaian kepala sekolah', ikon: 'clipboard', warna: 'biru', href: Router.boleh('ekinerja') ? '#/ekinerja' : '' }) +
      kpi({ t: 'Kesiswaan', n: F.angka(k.siswa) + '<small> siswa</small>', k: F.angka(k.spMenunggu) + ' SP menunggu · ' + F.angka(k.bullyBaru) + ' laporan bullying', ikon: 'users', warna: k.bullyBaru || k.spMenunggu ? 'merah' : 'ungu', href: Router.boleh('disiplin') ? '#/disiplin' : '' }) + '</div>';
    var tren = g.trenPegawai || [];
    s += '<div class="grid g84" style="margin-top:18px">' + kartu('Tren Kehadiran Pegawai (12 hari kerja)', Grafik.garis(tren.map(function (x) { return x.x; }), [{ nama: 'Hadir (%)', data: tren.map(function (x) { return x.hadir; }) }, { nama: 'Terlambat (org)', data: tren.map(function (x) { return x.terlambat; }), warna: '#F2A81D' }], { maks: 100 }), { ikon: 'chart' }) +
      kartu('Status Jurnal KBM', Grafik.donat((g.jurnal || []).map(function (x, i) { return { l: x.x, v: x.n, w: ['#1B5E3F', '#F2A81D', '#c5221f', '#1a5fb4'][i] }; }), { sub: 'jurnal' }), { ikon: 'book' }) + '</div>';
    s += '<div class="grid g3" style="margin-top:18px">' + kartu('Kehadiran Siswa per Kelas (bulan ini)', Grafik.batang((g.hadirKelas || []).map(function (x) { return { l: x.x, v: x.n }; }), { maks: 100, fmt: function (v) { return v + '%'; } }), { ikon: 'calendar' }) +
      kartu('Sebaran Poin Pelanggaran', Grafik.batang((g.poin || []).map(function (x, i) { return { l: x.x, v: x.n, w: i >= 4 ? '#c5221f' : i >= 2 ? '#F2A81D' : '#1B5E3F' }; })), { ikon: 'alert' }) +
      kartu('Konsistensi Mengaji per Kelas (%)', Grafik.batang((g.quran || []).map(function (x) { return { l: x.x, v: x.n, w: '#6b3fa0' }; }), { maks: 100, fmt: function (v) { return v + '%'; } }), { ikon: 'moon' }) + '</div>';
    s += '<div class="grid g2" style="margin-top:18px">' + kartu('Progres Kelas Belajar per Mapel', Grafik.horizontal((g.kelasBelajar || []).map(function (x) { return { l: x.x, v: x.n }; }), { maks: 100, fmt: function (v) { return v + '%'; } }), { ikon: 'play' }) +
      kartu('Status SKP Pegawai', Grafik.donat((g.skp || []).map(function (x, i) { return { l: x.x, v: x.n, w: ['#9aa9a2', '#F2A81D', '#1a5fb4', '#1B5E3F', '#c5221f'][i] }; }), { sub: 'SKP' }), { ikon: 'clipboard' }) + '</div>';
    s += kartu('Cakupan Wewenang Peran', '<div class="grid g3">' + d.cakupan.map(function (c) { return '<div class="kartu rapat" style="padding:14px;' + (c.r === me.role ? 'border-color:var(--emas);background:var(--emas-lembut)' : '') + '"><div class="baris antara"><b>' + esc(c.judul) + '</b>' + lencana(c.tanda, c.r === me.role ? 'padat' : '') + '</div><div class="kecil redup" style="margin-top:6px">' + esc(c.isi) + '</div></div>'; }).join('') + '</div>', { ikon: 'shieldCheck', kelas: 'mt' });
    return s;
  },
  pegawai: function (d, me) {
    var k = d.kpi, sa = d.sesiAktif, tu = d.tu, bk = d.bk, wali = d.wali;
    var aksi = (Router.boleh('absen') ? tblHero('#/absen', 'finger', k.jamMasuk ? (k.jamPulang ? 'Presensi selesai' : 'Absen Pulang') : 'Absen Masuk', !k.jamMasuk || !k.jamPulang) : '') + (Router.boleh('jurnal') && (d.penugasan || []).length ? tblHero('#/jurnal', 'qr', sa ? 'Lanjutkan Sesi KBM' : 'Buka Sesi KBM') : '') + (Router.boleh('scan') ? tblHero('#/scan', 'qr', 'Scan QR') : '') + (Router.boleh('ekinerja') ? tblHero('#/ekinerja', 'clipboard', 'E-Kinerja') : '');
    var b3 = d.batas || {}, kolom3 = tu ? ['Pegawai hadir', tu.presensi.hadir + '/' + tu.presensi.total, tu.presensi.belum + ' belum absen'] : wali && wali.kelas ? ['Siswa datang', wali.datang + '/' + wali.siswa, 'kelas ' + wali.kelas] : ['Kelas diajar', String((d.penugasan || []).length), 'rombel · mapel'];
    var hariIni = heroStat([['Absen masuk', k.jamMasuk || '–', k.jamMasuk ? k.presensi : 'batas ' + (b3.masuk || '–')], ['Absen pulang', k.jamPulang || '–', k.jamPulang ? 'tercatat' : 'mulai ' + (b3.pulang || '–')], kolom3]);
    var s = '<div class="grid g84">' + heroProfil(me, { aksi: aksi, bawah: hariIni }) + Hikmah.html(Sesi.boot.hikmah, me.nama) + '</div>';
    if (sa) s += '<div class="info hijau" style="margin-top:16px;align-items:center"><span class="titik-live"></span><span class="isi-lebar">Sesi KBM <b>' + esc(sa.mapel || '') + ' · ' + esc(sa.kelas || '') + '</b> sedang berlangsung sejak ' + F.jam(sa.mulai || sa.dibuka) + '.</span><a class="btn kecil hijau" href="#/jurnal?sesi=' + esc(sa.id_sesi || sa.id || '') + '">Buka layar sesi</a></div>';
    s += '<div class="grid g4" style="margin-top:18px">' +
      kpi({ t: 'Presensi Hari Ini', n: esc(k.presensi || 'Belum Absen'), k: 'Masuk ' + (k.jamMasuk || '–') + ' · Pulang ' + (k.jamPulang || '–'), ikon: 'finger', warna: /belum|terlambat/i.test(k.presensi) ? 'merah' : '', href: '#/absen' });
    if (tu) s += kpi({ t: 'Presensi Pegawai', n: F.persen(tu.presensi.persen), k: tu.presensi.hadir + '/' + tu.presensi.total + ' hadir · ' + tu.presensi.belum + ' belum', ikon: 'users', warna: 'biru' }) +
      kpi({ t: 'Infak Menunggu', n: F.angka(tu.infakMenunggu), k: 'bukti transfer perlu verifikasi', ikon: 'wallet', warna: 'emas', href: Router.boleh('infak') ? '#/infak' : '' }) +
      kpi({ t: 'Ulang Tahun', n: F.angka(tu.ultah), k: F.angka(tu.siswa) + ' siswa aktif · ' + tu.mutasi + ' mutasi', ikon: 'cake', warna: 'ungu', href: Router.boleh('birthday') ? '#/birthday' : '' });
    else s += kpi({ t: 'Jurnal Bulan Ini', n: F.angka(k.jurnalBulan), k: k.jurnalMenunggu + ' menunggu validasi', ikon: 'book', warna: 'emas', href: Router.boleh('jurnal') ? '#/jurnal' : '' }) +
      kpi({ t: 'Jurnal Ditolak', n: F.angka(k.jurnalDitolak), k: k.jurnalDitolak ? 'perlu revisi lampiran' : 'tidak ada revisi', ikon: 'xCircle', warna: k.jurnalDitolak ? 'merah' : 'biru', href: Router.boleh('jurnal') ? '#/jurnal' : '' }) +
      kpi({ t: 'E-Kinerja', n: F.angka(k.skp) + '<small> SKP</small>', k: F.angka(k.berkas) + ' berkas arsip', ikon: 'clipboard', warna: 'ungu', href: Router.boleh('ekinerja') ? '#/ekinerja' : '' });
    s += '</div>';
    var bawah = [];
    if ((d.penugasan || []).length) bawah.push(kartu('Penugasan Mengajar', d.penugasan.map(function (p) { return '<div class="item-daftar"><span class="ik-kotak">' + ik('book') + '</span><div class="isi-lebar"><b>' + esc(p.mapel) + '</b><div class="kecil redup">Kelas ' + esc(p.kelas) + '</div></div>' + (Router.boleh('jurnal') ? '<a class="btn kecil" href="#/jurnal?buka=' + esc(p.id_kelas + '|' + p.id_mapel) + '">' + ik('qr', 'k') + ' Buka KBM</a>' : '') + '</div>'; }).join(''), { ikon: 'layers' }));
    if (wali && wali.kelas) bawah.push(kartu('Wali Kelas ' + wali.kelas, '<div class="baris" style="gap:18px;margin-bottom:10px">' + Grafik.cincin(wali.siswa ? wali.datang / wali.siswa * 100 : 0) + '<div><div class="kecil redup">Siswa datang hari ini</div><b style="font:700 24px var(--f-judul)">' + wali.datang + '/' + wali.siswa + '</b></div></div><div class="lbl-bidang">Poin pelanggaran tertinggi</div>' +
      (wali.poinTinggi.length ? wali.poinTinggi.map(function (x) { return '<div class="item-daftar"><div class="isi-lebar"><b>' + esc(x.nama) + '</b><div class="mini redup">NIS ' + esc(x.NIS) + '</div></div>' + lencana(x.poin + ' poin', x.poin >= +Sesi.setting('BATAS_POIN', 25) ? 'merah' : 'emas') + '</div>'; }).join('') : kosong('Tidak ada pelanggaran.', 'checkCircle')), { ikon: 'users', kanan: '<a class="kecil" href="#/presensi-siswa">Presensi kelas</a>' }));
    if (bk) bawah.push(kartu('Layanan BK', '<div class="grid g2">' + kpi({ t: 'Laporan Bullying Baru', n: bk.laporanBaru, k: 'tangani < 3×24 jam', ikon: 'shield', warna: bk.laporanBaru ? 'merah' : '', href: '#/bullying' }) + kpi({ t: 'Konseling Aktif', n: bk.konselingAktif, k: 'sesi berjalan', ikon: 'heart', warna: 'ungu', href: '#/konseling' }) + '</div>', { ikon: 'heart' }));
    if (bawah.length) s += '<div class="grid ' + (bawah.length > 1 ? 'g2' : '') + '" style="margin-top:18px">' + bawah.join('') + '</div>';
    return s;
  },
  siswa: function (d, me) {
    var a = d.aspek, sw = d.siswa, ortu = d.peran === 'OT';
    var pilihAnak = ortu && d.anak.length > 1 ? '<div class="baris" style="margin-bottom:12px">' + d.anak.map(function (x) { return '<button class="chip' + (x.NIS === sw.NIS ? ' on' : '') + '" data-aksi="anak" data-nis="' + esc(x.NIS) + '">' + esc(x.nama) + ' · ' + esc(x.kelas) + '</button>'; }).join('') + '</div>' : '';
    var meHero = ortu ? Object.assign({}, me, { badge: 'ORANG TUA', jabatan: 'Wali dari ' + sw.nama + ' (' + sw.kelas + ')' }) : Object.assign({}, me, { foto: sw.foto || me.foto });
    var aksi = ortu ? tblHero('#/infak', 'wallet', d.tagihan ? 'Bayar Infak (' + d.tagihan + ')' : 'Riwayat Infak', !!d.tagihan) + tblHero('#/presensi-siswa', 'calendar', 'Presensi Ananda') + (d.kontak && d.kontak.wali.wa ? '<a class="btn btn-gelap" target="_blank" rel="noopener" href="' + waLink(d.kontak.wali.wa, 'Assalamu\'alaikum, saya orang tua ' + sw.nama + ' (' + sw.kelas + ').') + '">' + ik('whatsapp', 'k') + ' Hubungi Wali Kelas</a>' : '')
      : tblHero('#/scan', 'qr', 'Scan QR Presensi', true) + tblHero('#/profil-saya', 'idcard', 'Kartu QR Saya') + tblHero('#/kelas-belajar', 'play', 'Kelas Belajar') + (Router.boleh('bullying') ? tblHero('#/bullying', 'shield', 'Lapor Bullying') : '');
    var s = '<div class="grid g84">' + heroProfil(meHero, { aksi: aksi, bawah: pilihAnak + heroStat([['Rata-rata nilai', String((a.nilai || {}).rata || '–'), ((a.nilai || {}).jumlah || 0) + ' nilai tercatat'], ['Mengaji hari ini', a.quran.hariIni ? 'Sudah ✓' : 'Belum', "Al-Qur'anku"], ortu ? ['Tagihan infak', d.tagihan ? d.tagihan + ' aktif' : 'Lunas', d.tagihan ? 'perlu dibayar' : 'tidak ada tunggakan'] : ['Surat peringatan', a.disiplin.sp || 'Tidak ada', a.disiplin.sp ? 'temui wali kelas' : 'pertahankan!']]) }) + Hikmah.html(Sesi.boot.hikmah, me.nama) + '</div>';
    s += '<div class="grid g4" style="margin-top:18px">' +
      kpi({ t: 'Kehadiran KBM', n: F.persen(a.kehadiran.persen), k: a.kehadiran.label + ' · ' + a.kehadiran.A + ' alpa dari ' + a.kehadiran.sesi + ' sesi', ikon: 'calendar', warna: a.kehadiran.persen < 80 ? 'merah' : '', href: '#/presensi-siswa' + (ortu ? '?NIS=' + sw.NIS : '') }) +
      kpi({ t: 'Kedisiplinan', n: F.angka(a.disiplin.poin) + '<small> / ' + a.disiplin.batas + ' poin</small>', k: a.disiplin.label, ikon: 'award', warna: a.disiplin.poin >= a.disiplin.batas || a.disiplin.sp ? 'merah' : 'emas', href: Router.boleh('disiplin') ? '#/disiplin' : '' }) +
      kpi({ t: "Al-Qur'anku", n: F.angka(a.quran.hafalan) + '<small> ayat hafalan</small>', k: F.angka(a.quran.tilawah) + ' halaman tilawah · ' + (a.quran.hariIni ? 'hari ini sudah ✓' : 'hari ini belum'), ikon: 'moon', warna: 'ungu', href: Router.boleh('alquranku') ? '#/alquranku' : '' }) +
      kpi({ t: 'Kelas Belajar', n: F.persen(a.belajar.persen), k: a.belajar.selesai + ' dari ' + a.belajar.total + ' episode selesai', ikon: 'play', warna: 'biru', href: '#/kelas-belajar' }) + '</div>';
    var nilai = a.nilai || {};
    s += '<div class="grid ' + (ortu ? 'g84' : '') + '" style="margin-top:18px">' + kartu('Nilai Terbaru · rata-rata ' + (nilai.rata || 0), (nilai.terbaru || []).length ? '<div class="tabel-bungkus"><table class="t responsif"><thead><tr><th>Tanggal</th><th>Mapel</th><th>Penilaian</th><th class="angka">Nilai</th><th class="angka">KKM</th></tr></thead><tbody>' + nilai.terbaru.map(function (n) { return '<tr><td data-l="Tanggal">' + F.tgl(n.tanggal) + '</td><td data-l="Mapel">' + esc(n._mapel) + '</td><td data-l="Penilaian">' + esc(n.judul) + ' <span class="mini redup">' + esc(n.jenis) + '</span></td><td data-l="Nilai" class="angka"><b style="color:' + (n.nilai < n.kkm ? 'var(--merah)' : 'var(--hijau-teks)') + '">' + n.nilai + '</b></td><td data-l="KKM" class="angka">' + n.kkm + '</td></tr>'; }).join('') + '</tbody></table></div>' : kosong('Belum ada nilai.', 'award'), { ikon: 'award', kanan: Router.boleh('asesmen') ? '<a class="kecil" href="#/asesmen">Semua nilai</a>' : '' }) +
      (ortu && d.kontak ? kartu('Kontak Sekolah', [['Wali Kelas', d.kontak.wali], ['Guru BK', d.kontak.bk]].map(function (x) { return '<div class="item-daftar"><span class="ik-kotak">' + ik('user') + '</span><div class="isi-lebar"><div class="mini redup">' + x[0] + '</div><b>' + esc(x[1].nama) + '</b></div>' + (x[1].wa ? '<a class="btn kecil hijau" target="_blank" rel="noopener" href="' + waLink(x[1].wa) + '">' + ik('whatsapp', 'k') + ' Chat</a>' : '') + '</div>'; }).join(''), { ikon: 'phone' }) : '') + '</div>';
    return s;
  },
  aksiCepatSiswa: function () {
    var m = [['scan', 'qr', 'Scan QR Presensi'], ['kelas-belajar', 'play', 'Kelas Belajar'], ['alquranku', 'moon', "Catat Al-Qur'anku"], ['bullying', 'shield', 'Lapor / Cek Bullying'], ['disiplin', 'alert', 'Poin Kedisiplinan'], ['infak', 'wallet', 'Infak']].filter(function (x) { return Router.boleh(x[0]); });
    return kartu('Akses Cepat', '<div class="menu-grid">' + m.map(function (x) { return '<a class="kartu klik" href="#/' + x[0] + '"><span class="ik-kotak">' + ik(x[1]) + '</span>' + esc(x[2]) + '</a>'; }).join('') + '</div>', { ikon: 'grid' });
  },
  log: function (log) { return log.length ? '<div class="garis-waktu">' + log.map(function (l) { return '<div><b>' + esc(l.aksi) + '</b> · <span class="kecil">' + esc(l.objek || '') + '</span><div class="mini redup">' + esc(l.user) + ' (' + esc(l.peran) + ') · ' + F.relatif(l.waktu) + '</div></div>'; }).join('') + '</div>' : kosong('Belum ada aktivitas.', 'clock'); },
  riwayat: function (r) { return r.length ? r.map(function (x) { return '<div class="item-daftar"><span class="ik-kotak ' + (x.status === 'Terlambat' ? 'merah' : /izin|sakit|dinas/i.test(x.status) ? 'emas' : '') + '">' + ik('finger') + '</span><div class="isi-lebar"><b>' + F.hari(x.tanggal) + ', ' + F.tgl(x.tanggal) + '</b><div class="mini redup">Masuk ' + F.jam(x.jam_masuk) + ' · Pulang ' + F.jam(x.jam_pulang) + (x.jarak_m !== '' && x.jarak_m != null ? ' · ' + x.jarak_m + ' m' : '') + '</div></div>' + lencana(x.status) + '</div>'; }).join('') : kosong('Belum ada riwayat presensi.', 'calendar'); }
};

/* ---------- MENU (HP) ---------- */
Router.daftar('menu', {
  judul: 'Semua Menu',
  render: function (ctx) {
    var b = Sesi.boot, badge = b.badge || {};
    var grup = { utama: [], akun: [] }; (b.menu || []).forEach(function (m) { (grup[m.grup] || grup.utama).push(m); });
    var item = function (m) { var v = m.badge ? badge[m.badge] : 0; return '<a class="kartu klik" href="#/' + m.id + '"><span class="baris antara" style="width:100%"><span class="ik-kotak">' + ik(m.ikon) + '</span>' + (v ? '<span class="lencana merah">' + esc(v) + '</span>' : m.tag ? '<span class="lencana emas">' + esc(m.tag) + '</span>' : '') + '</span>' + esc(m.label) + '</a>'; };
    ctx.el.innerHTML = heroProfil(Sesi.me, { aksi: '<button class="btn btn-gelap" onclick="Shell.aksesAkun()">' + ik('swap', 'k') + ' Akses Akun</button><button class="btn btn-gelap" onclick="Shell.tema()">' + ik('moon', 'k') + ' Tema</button><button class="btn btn-gelap" onclick="Shell.keluar()">' + ik('logout', 'k') + ' Keluar</button>' }) +
      '<h4 style="margin:20px 0 10px">Menu Utama</h4><div class="menu-grid">' + grup.utama.map(item).join('') + '</div>' + (grup.akun.length ? '<h4 style="margin:20px 0 10px">Akun & Sistem</h4><div class="menu-grid">' + grup.akun.map(item).join('') + '</div>' : '') +
      (Pasang.e ? '<div class="tengah" style="margin-top:18px"><button class="btn emas" onclick="Pasang.e.prompt()">' + ik('download', 'k') + ' Pasang Aplikasi di HP</button></div>' : '');
  }
});

/* ---------- PROFIL & KARTU ID ---------- */
Router.daftar('profil-saya', {
  judul: 'Profil & Kartu ID Saya',
  render: function (ctx) {
    var me = Sesi.me, sk = Sesi.boot.sekolah || {}, sw = me.role === 'SW';
    var rinci = sw ? 'NIS ' + esc(me.nis) + (me.nisn ? ' · NISN ' + esc(me.nisn) : '') + '<br>Kelas ' + esc(me.kelas || '') : me.role === 'OT' ? 'Orang tua dari ' + esc((me.anak || []).map(function (a) { return a.nama; }).join(', ')) : (me.nip ? 'NIP ' + esc(me.nip) + '<br>' : '') + (me.nuptk ? 'NUPTK ' + esc(me.nuptk) + '<br>' : '') + esc(me.jabatan || me.peranLabel);
    var qr = sw && me.qr ? me.qr : null;
    var kartuId = '<div class="kartu-id" id="kartu-id"><div class="kp"><span class="lambang" style="width:34px;height:34px;border-radius:9px;background:' + (Logo.ada() ? 'none' : 'var(--emas-grad)') + ';display:grid;place-items:center;color:var(--hijau-tua);overflow:hidden">' + Logo.html() + '</span><div><b>' + esc(sk.nama || 'SMA Muhammadiyah') + '</b><small>' + (sw ? 'KARTU PELAJAR DIGITAL' : 'KARTU IDENTITAS') + '</small></div></div>' +
      '<div class="badan">' + (qr ? '<div class="qr-besar">' + QR.svg(qr, { margin: 1 }) + '</div>' : avatar(me.nama, me.foto, 'besar')) + '<div><div class="nm">' + esc(me.nama) + '</div><div class="rinci">' + rinci + '</div></div></div><div class="kaki">SIMONIKA TERPADU · TA ' + esc(sk.ta || '') + '</div></div>';
    ctx.el.innerHTML = '<div class="grid g2">' + kartu('Kartu ' + (sw ? 'Pelajar & QR Presensi' : 'Identitas'), '<div class="tengah" style="display:grid;place-items:center;gap:14px">' + kartuId +
      (qr ? '<div class="info emas" style="max-width:340px;text-align:left">' + ik('info') + '<span>Tunjukkan QR ini ke guru (scan kartu) bila HP tidak bisa memindai QR sesi. Jangan bagikan foto QR ke orang lain.</span></div><button class="btn" data-aksi="cetak">' + ik('print', 'k') + ' Cetak kartu</button>' : '') + '</div>', { ikon: 'idcard' }) +
      kartu('Data Akun', '<table class="t">' + [['Nama', me.nama], ['Peran aktif', me.peranLabel + (me.sub && me.sub.length ? ' (' + me.sub.join(', ') + ')' : '')], ['Username / ID', me.id], sw ? ['Kelas', me.kelas] : me.nip ? ['NIP', me.nip] : null, me.jabatan ? ['Jabatan', me.jabatan] : null, me.tgl_lahir ? ['Tanggal lahir', F.tgl(me.tgl_lahir, true)] : null, ['Peran tersedia', (Sesi.boot.peranTersedia || []).map(function (p) { return (CC_PERAN[p] || {}).label || p; }).join(', ')]].filter(Boolean).map(function (r) { return '<tr><td class="redup" style="width:40%">' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td></tr>'; }).join('') + '</table>' +
        '<div class="baris" style="margin-top:16px"><button class="btn emas" onclick="Shell.gantiSandi()">' + ik('lock', 'k') + ' Ganti Sandi</button><button class="btn" onclick="Shell.aksesAkun()">' + ik('swap', 'k') + ' Akses Akun</button><button class="btn" onclick="Shell.tema()">' + ik('moon', 'k') + ' Mode gelap/terang</button></div>' +
        '<div class="info" style="margin-top:16px">' + ik('info') + '<span>Perubahan data pribadi (nama, NIP, foto) dilakukan oleh Tata Usaha / Super Admin agar tetap sinkron dengan Dapodik.</span></div>', { ikon: 'user' }) + '</div>';
    ctx.aksi('cetak', function () { Cetak.kartuSiswa([{ NIS: me.nis, NISN: me.nisn, nama: me.nama, kelas: me.kelas, qr: me.qr }]); });
  }
});

/* ---------- PENGUMUMAN ---------- */
Router.daftar('pengumuman', {
  judul: 'Pengumuman', kerangka: 'tabel',
  muat: function () { return [['res.list', { r: 'pengumuman' }]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var rows = h[0], tulis = Sesi.punya('SA KS WK');
      ctx.el.innerHTML = (tulis ? '' : '<div class="kartu">' + daftarPengumuman(rows.filter(function (r) { return r.status === 'Terbit'; }), 50) + '</div>') + '<div id="t-pgm"></div>';
      if (!tulis) return;
      Sumber.tabel($('#t-pgm', ctx.el), ctx, rows, {
        r: 'pengumuman', judul: 'Daftar Pengumuman', ikon: 'megaphone', tulis: true, satuan: 'Pengumuman', urutAwal: ['tanggal', -1],
        kolom: [{ k: 'judul', label: 'Judul', fmt: function (v, r) { return '<b>' + esc(v) + '</b>' + (r.penting === 'YA' ? ' ' + lencana('Penting', 'merah') : '') + '<div class="mini redup potong" style="max-width:420px">' + esc(r.isi) + '</div>'; } },
          { k: 'sasaran', label: 'Sasaran', fmt: function (v) { return lencana(v || 'SEMUA', 'biru'); } }, { k: 'tanggal', label: 'Tanggal', fmt: F.tgl }, { k: 'sampai', label: 'Tampil s.d.', fmt: F.tgl }, { k: 'status', label: 'Status', fmt: function (v) { return lencana(v); } }, { k: 'oleh', label: 'Oleh' }],
        filter: [{ k: 'status', label: 'Status' }, { k: 'sasaran', label: 'Sasaran' }],
        nilaiBaru: { sasaran: 'SEMUA', status: 'Terbit', penting: 'TIDAK', tanggal: F.hariIni() },
        bidang: [{ k: 'judul', label: 'Judul', wajib: true, penuh: true }, { k: 'isi', label: 'Isi pengumuman', tipe: 'area', wajib: true },
          { k: 'sasaran', label: 'Sasaran', tipe: 'pilih', kosong: false, opsi: [['SEMUA', 'Semua pengguna'], ['PEGAWAI', 'Pegawai (guru & tendik)'], ['GURU', 'Guru'], ['SISWA', 'Siswa'], ['ORTU', 'Orang tua'], ['SISWA_ORTU', 'Siswa & orang tua']] },
          { k: 'penting', label: 'Tandai penting?', tipe: 'pilih', kosong: false, opsi: [['TIDAK', 'Tidak'], ['YA', 'Ya — tampil merah']] },
          { k: 'tanggal', label: 'Tanggal terbit', tipe: 'tanggal' }, { k: 'sampai', label: 'Tampil sampai', tipe: 'tanggal' },
          { k: 'status', label: 'Status', tipe: 'pilih', kosong: false, opsi: ['Terbit', 'Draf'] }]
      });
    });
  }
});

/* ---------- PROFIL LEMBAGA ---------- */
Router.daftar('profil-lembaga', {
  judul: 'Profil Lembaga',
  muat: function () { return [['profil.get', {}]]; },
  render: function (ctx) {
    return muatData(ctx).then(function (h) {
      if (ctx.basi()) return;
      var p = h[0] || {}, ubah = Sesi.punya('SA KS TU');
      ctx.el.innerHTML = '<div class="grid g84"><div class="hero"><div class="hero-profil"><span class="avatar besar" style="border-radius:20px' + (Logo.ada() ? ';background:none;border-color:transparent' : '') + '">' + (Logo.ada() ? '<img src="' + Logo.data.i192 + '" alt="Logo" style="object-fit:contain">' : ik('masjid')) + '</span><div><span class="lencana-peran">NPSN ' + esc(p.npsn || '–') + ' · Akreditasi ' + esc(p.akreditasi || '–') + '</span><div class="nama" style="margin-top:8px">' + esc(p.nama || '') + '</div><div class="kecil" style="color:#c9d8d0">' + esc(p.alamat || '') + '</div><div class="kecil" style="color:var(--emas-1);margin-top:6px">' + esc(p.tagline || '') + '</div></div></div>' +
        (ubah || Sesi.punya('SA') ? '<div class="hero-aksi">' + (ubah ? '<button class="btn emas" data-aksi="ubah">' + ik('edit', 'k') + ' Ubah profil</button>' : '') + (Sesi.punya('SA') ? '<a class="btn btn-gelap" href="#/pengaturan?tab=logo">' + ik('image', 'k') + ' Logo & ikon aplikasi</a>' : '') + '</div>' : '') + '</div>' +
        kartu('Kontak', '<table class="t">' + [['Telepon', p.telepon], ['Email', p.email], ['Website', p.website], ['Kepala Sekolah', p.kepala_sekolah], ['NIP Kepala', p.nip_kepala], ['Ketua Yayasan / BPH', p.ketua_yayasan]].map(function (r) { return '<tr><td class="redup">' + r[0] + '</td><td><b>' + esc(r[1] || '–') + '</b></td></tr>'; }).join('') + '</table>', { ikon: 'building' }) + '</div>' +
        '<div class="grid g2" style="margin-top:18px">' + kartu('Visi', '<p style="font:700 17px/1.6 var(--f-judul)">' + esc(p.visi || '–') + '</p>', { ikon: 'target' }) + kartu('Misi', '<ol style="margin:0;padding-left:20px;line-height:1.8">' + String(p.misi || '').split(/\n|;/).filter(Boolean).map(function (m) { return '<li>' + esc(m.replace(/^\s*\d+[.)]\s*/, '')) + '</li>'; }).join('') + '</ol>', { ikon: 'list' }) + '</div>';
      ctx.aksi('ubah', function () {
        UI.formModal({ judul: 'Ubah Profil Lembaga', lebar: 'lebar', nilai: p, sukses: 'Profil lembaga diperbarui.',
          bidang: [{ k: 'nama', label: 'Nama sekolah', wajib: true }, { k: 'npsn', label: 'NPSN' }, { k: 'akreditasi', label: 'Akreditasi' }, { k: 'telepon', label: 'Telepon', tipe: 'hp' }, { k: 'email', label: 'Email', tipe: 'email' }, { k: 'website', label: 'Website' },
            { k: 'kepala_sekolah', label: 'Kepala sekolah' }, { k: 'nip_kepala', label: 'NIP/NBM kepala' }, { k: 'ketua_yayasan', label: 'Ketua yayasan / BPH' }, { k: 'tagline', label: 'Tagline' }, { k: 'alamat', label: 'Alamat', tipe: 'area', baris: 2 },
            { k: 'visi', label: 'Visi', tipe: 'area', baris: 2 }, { k: 'misi', label: 'Misi (satu per baris)', tipe: 'area' }],
          bawah: Sesi.punya('SA') ? '<p class="mini redup" style="margin-top:12px">' + ik('image', 'k') + ' Logo sekolah & ikon aplikasi diatur di <a href="#/pengaturan?tab=logo">Konfigurasi → Logo & Ikon</a>.</p>' : '',
          simpan: function (d) { return TS('profil.simpan', { data: d }, ctx); } });
      });
    });
  }
});
