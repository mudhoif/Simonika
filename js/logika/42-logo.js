/* =====================================================================
 * SIMONIKA Terpadu — LOGO & IKON APLIKASI (berkas bersama server & demo)
 * Satu logo dipakai di mana-mana: ikon pintasan saat aplikasi dipasang (PWA),
 * favicon tab, menu samping, layar masuk, kartu ID, dan kop cetak.
 *   logo.simpan (SA) : unggah logo baru (PNG 512×512 hasil olahan peramban)
 *   logo.hapus  (SA) : kembali ke ikon bawaan
 *   logo.ambil  (publik) : data logo untuk membuat ikon di perangkat; kirim {v} → {sama:true} bila tidak berubah
 * Disimpan di tab Profil_Lembaga: logo_id (berkas Drive), logo_v (versi), logo_latar, logo_penuh.
 * ===================================================================== */
CC.LOGO_LATAR = '#0F3D2E';
CC.logoInfo = function () {
  var p = CC.profil(), id = p.logo_id || '';
  return { id: id, v: p.logo_v || id, latar: /^#[0-9a-f]{6}$/i.test(p.logo_latar || '') ? p.logo_latar : CC.LOGO_LATAR, penuh: p.logo_penuh === 'N' ? 'N' : 'Y' };
};
CC.setProfil = function (k, v) {
  v = v == null ? '' : String(v);
  if (CC.satu('Profil_Lembaga', k)) CC.env.db.update('Profil_Lembaga', k, { nilai: v }); else CC.env.db.insert('Profil_Lembaga', [{ kunci: k, nilai: v }]);
  delete CC._memo.profil;
};

CC.tulis('logo.simpan', 'SA', function (ctx, p) {
  var b = p.berkas, lama = CC.logoInfo(), baru = !!(b && b.data);
  if (!baru && !lama.id) throw CC.galat('VALIDATION', 'Pilih gambar logo terlebih dahulu.', { berkas: 'Wajib' });   // tanpa berkas = hanya ubah warna latar / bentuk
  if (baru && !/^image\/(png|jpeg|webp)$/.test(String(b.mime || ''))) throw CC.galat('VALIDATION', 'Logo harus berupa gambar PNG, JPG, atau WebP.', { berkas: 'Format tidak didukung' });
  var latar = /^#[0-9a-f]{6}$/i.test(String(p.latar || '')) ? String(p.latar).toUpperCase() : CC.LOGO_LATAR;
  var id = baru ? CC.simpanBerkas({ data: b.data, nama: 'logo-aplikasi.png', mime: b.mime }, 'FOTO/Lembaga', ctx) : lama.id;
  var v = CC.id('LG');
  CC.setProfil('logo_id', id); CC.setProfil('logo_v', v); CC.setProfil('logo_latar', latar); CC.setProfil('logo_penuh', CC.ya(p.penuh) || p.penuh === 'Y' ? 'Y' : 'N');
  CC.audit(ctx, baru ? 'GANTI LOGO APLIKASI' : 'UBAH LATAR IKON', id, { logo_id: lama.id, latar: lama.latar }, { logo_id: id, latar: latar });
  return CC.logoInfo();
});
CC.tulis('logo.hapus', 'SA', function (ctx) {
  var lama = CC.logoInfo();
  if (!lama.id) throw CC.galat('VALIDATION', 'Aplikasi sudah memakai ikon bawaan.');
  CC.setProfil('logo_id', ''); CC.setProfil('logo_v', CC.id('LG'));
  CC.audit(ctx, 'HAPUS LOGO APLIKASI', lama.id, { logo_id: lama.id }, { logo_id: '' });
  return CC.logoInfo();
});
CC.baca('logo.ambil', null, function (ctx, p) {
  var i = CC.logoInfo(), keluar = { v: i.v, ada: !!i.id, latar: i.latar, penuh: i.penuh };
  if (!i.id || (p && p.v && p.v === i.v)) { if (i.id) keluar.sama = true; return keluar; }
  var info = CC.env.drive.info ? CC.env.drive.info(i.id) : null;
  if (info && info.ukuran > 3 * 1024 * 1024) { keluar.besar = true; return keluar; }      // logo lama yang terlalu besar: perangkat memakai ikon bawaan
  var data = '';
  try { data = CC.env.drive.ambil(i.id); } catch (e) { data = ''; }
  if (!data) { keluar.ada = false; keluar.hilang = true; return keluar; }
  keluar.data = 'data:' + ((info && info.mime) || 'image/png') + ';base64,' + data;
  return keluar;
}, { publik: true });
