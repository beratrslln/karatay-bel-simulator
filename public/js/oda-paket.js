// Çok oyunculu durum paketi. Hem Node hem tarayıcı kullanır; DOM ve three bilmez. Bütün sayılar küçük uçludur.
// Durum: u32 z, u8 bayrak, jet { i32×3 konum cm, i16×4 dönüş, i16×3 hız 2 cm/s, u8×3 devir ay takim } = 34 bayt; yürüyorsa + yaya { i32×3 konum cm, i16 bas, i16 egim, u16 surat cm/s } = 52 bayt.
// Uçağın türü ayrı bayt tutmaz: dönüşün (dördeyin) boyunda taşınır. Boy 32767 ise NF-5, yüzde 10'ar kısaldıkça sıradaki tür (ucaklar.js). Okuyan zaten boya böldüğü için eski sürüm bunu görmez, NF-5 çizer.
// Araba kullanan ya da tramvaydaki yaya: suratın en üst biti 1 olur ve sona binek eklenir. İlk bayt: alt dört bit tür, üst dört bit araba biçimi.
//   1 araba { u8×3 r1, u8×3 r2, i16 egim, i16 yatis (1/10000 rad), i16 hiz cm/s (geri eksi), i8 direksiyon (1/100 rad), u8 bayrak, u8 kayma, u8 devir } = 69 bayt; 2 tram { u8 no, u8 bölüm, i16×2 bölüm içi yer cm } = 59 bayt; hat otobüsünün yolcusu da budur, bölümü 9'dur;
//   3 yolcu { u8 sürücünün numarası, u8 koltuk (alt dört bit) ve araç (16: uçak) } = 55 bayt. Yeri okuyan, sürücünün çizilen yerinden bulur.
// Toplu paket: u8 sayı, sonra her oyuncu için u8 no + durum.
export const SURUM = 3, KISI = 8, HIZ = 30, RENKLER = ['#c9222a', '#1f9e9a', '#ffcf5e', '#3f6fd8', '#e07b2a', '#8a4fbf', '#4f9d3a', '#e7e2d6'];
export const JET_BOY = 34, YAYA_BOY = 52, DURUM_BOY = 69;
const TUR_ADIM = 0.1, TUR_SON = 3, BINEK = 0x8000, BINEK_BOY = [0, 17, 7, 3], ARABA = 1, TRAM = 2, YOLCU = 3, FREN = 1, FAR = 2, GERI = 4, EL = 8, TAKSI = 16;
const BEKLIYOR = 1, DUMAN = 2, YERDE = 4, ASKIDA = 8, KAZA = 16, YAYA = 32, KOS = 64, YAYA_YERDE = 128, ACI = 32768 / Math.PI, U32 = 4294967296;
const tam = (v, a, b) => { v = +v; return v !== v ? 0 : v <= a ? a : v >= b ? b : Math.round(v); };
const i32 = v => tam(v, -2147483648, 2147483647), i16 = v => tam(v, -32767, 32767);
const aci = v => { v = +v; return Number.isFinite(v) ? Math.round(v * ACI % 65536) << 16 >> 16 : 0; };   // sarılı: okunan −π…π
const gor = b => b instanceof DataView ? b : ArrayBuffer.isView(b) ? new DataView(b.buffer, b.byteOffset, b.byteLength) : b instanceof ArrayBuffer ? new DataView(b) : null;

export function durumYaz(d) {
  const j = d?.jet || {}, y = d?.yaya || null, b = y?.binek, bt = b?.tur === 'araba' ? ARABA : b?.tur === 'tram' || b?.tur === 'otobus' ? TRAM : b?.tur === 'yolcu' ? YOLCU : 0, v = new DataView(new ArrayBuffer(y ? YAYA_BOY + BINEK_BOY[bt] : JET_BOY)), z = +d?.z;
  v.setUint32(0, Number.isFinite(z) ? (Math.round(z) % U32 + U32) % U32 : 0, true);
  v.setUint8(4, (d?.bekliyor ? BEKLIYOR : 0) | (j.duman ? DUMAN : 0) | (j.yerde ? YERDE : 0) | (j.askida ? ASKIDA : 0) | (j.kaza ? KAZA : 0) | (y ? YAYA : 0) | (y?.kos ? KOS : 0) | (y?.yerde ? YAYA_YERDE : 0));
  v.setInt32(5, i32(j.x * 100), true); v.setInt32(9, i32(j.y * 100), true); v.setInt32(13, i32(j.z * 100), true);
  const q = j.q || [], L = Math.hypot(q[0], q[1], q[2], q[3]), dogru = L > 1e-6 && L < Infinity, boy = j.ucak ? Math.round(32767 * (1 - TUR_ADIM * tam(j.ucak, 0, TUR_SON))) : 32767;
  for (let i = 0; i < 4; i++) v.setInt16(17 + i * 2, dogru ? i16(q[i] / L * boy) : i === 3 ? boy : 0, true);
  v.setInt16(25, i16(j.hx * 50), true); v.setInt16(27, i16(j.hy * 50), true); v.setInt16(29, i16(j.hz * 50), true);
  v.setUint8(31, tam(j.devir * 255, 0, 255)); v.setUint8(32, tam(j.ay * 255, 0, 255)); v.setUint8(33, tam(j.takim * 255, 0, 255));
  if (y) { v.setInt32(34, i32(y.x * 100), true); v.setInt32(38, i32(y.y * 100), true); v.setInt32(42, i32(y.z * 100), true); v.setInt16(46, aci(y.bas), true); v.setInt16(48, aci(y.egim), true); v.setUint16(50, tam(y.surat * 100, 0, 32767) | (bt ? BINEK : 0), true); }
  if (bt) v.setUint8(52, bt | (bt === ARABA ? tam(b.b, 0, 15) << 4 : 0));
  if (bt === ARABA) {
    for (let i = 0; i < 3; i++) { v.setUint8(53 + i, tam(b.r1?.[i], 0, 255)); v.setUint8(56 + i, tam(b.r2?.[i], 0, 255)); }
    v.setInt16(59, i16(b.egim * 1e4), true); v.setInt16(61, i16(b.yatis * 1e4), true); v.setInt16(63, i16(b.hiz * 100), true); v.setInt8(65, tam(b.direksiyon * 100, -127, 127));
    v.setUint8(66, (b.fren ? FREN : 0) | (b.far ? FAR : 0) | (b.geri ? GERI : 0) | (b.el ? EL : 0) | (b.taksi ? TAKSI : 0)); v.setUint8(67, tam(b.kayma * 255, 0, 255)); v.setUint8(68, tam(b.devir * 255, 0, 255));
  } else if (bt === TRAM) { v.setUint8(53, tam(b.no, 0, 255)); v.setUint8(54, tam(b.bol, 0, 255)); v.setInt16(55, i16(b.lx * 100), true); v.setInt16(57, i16(b.lz * 100), true); }
  else if (bt === YOLCU) { v.setUint8(53, tam(b.no, 0, 255)); v.setUint8(54, tam(b.koltuk, 0, 15) | (b.arac === 'ucak' ? 16 : 0)); }
  return v.buffer;
}

// Durumun bayt boyu; tampon kısaysa 0. Sunucu içeriği açmadan bununla denetler.
export function durumBoyu(v, konum = 0) {
  if (!(v instanceof DataView) || !(konum >= 0) || konum + JET_BOY > v.byteLength) return 0;
  if (!(v.getUint8(konum + 4) & YAYA)) return JET_BOY; if (konum + YAYA_BOY > v.byteLength) return 0; if (!(v.getUint16(konum + 50, true) & BINEK)) return YAYA_BOY;
  const ek = konum + YAYA_BOY < v.byteLength ? BINEK_BOY[v.getUint8(konum + YAYA_BOY) & 15] : 0, boy = YAYA_BOY + ek; return !ek || konum + boy > v.byteLength ? 0 : boy;
}

export function durumOku(gorus, konum = 0) {
  const v = gor(gorus), boy = durumBoyu(v, konum), k = konum; if (!boy) return null;
  const f = v.getUint8(k + 4); let a = v.getInt16(k + 17, true), b = v.getInt16(k + 19, true), c = v.getInt16(k + 21, true), w = v.getInt16(k + 23, true), u = Math.hypot(a, b, c, w); const ucak = tam((1 - u / 32767) / TUR_ADIM, 0, 9); if (!u) w = u = 1;
  const d = {
    z: v.getUint32(k, true), bekliyor: !!(f & BEKLIYOR),
    jet: {
      x: v.getInt32(k + 5, true) / 100, y: v.getInt32(k + 9, true) / 100, z: v.getInt32(k + 13, true) / 100, q: [a / u, b / u, c / u, w / u],
      hx: v.getInt16(k + 25, true) / 50, hy: v.getInt16(k + 27, true) / 50, hz: v.getInt16(k + 29, true) / 50,
      devir: v.getUint8(k + 31) / 255, ay: v.getUint8(k + 32) / 255, takim: v.getUint8(k + 33) / 255,
      duman: !!(f & DUMAN), yerde: !!(f & YERDE), askida: !!(f & ASKIDA), kaza: !!(f & KAZA), ucak: ucak > TUR_SON ? 0 : ucak
    },
    yaya: f & YAYA ? { x: v.getInt32(k + 34, true) / 100, y: v.getInt32(k + 38, true) / 100, z: v.getInt32(k + 42, true) / 100, bas: v.getInt16(k + 46, true) / ACI, egim: v.getInt16(k + 48, true) / ACI, surat: (v.getUint16(k + 50, true) & 32767) / 100, binek: boy > YAYA_BOY ? binekOku(v, k + YAYA_BOY) : null, kos: !!(f & KOS), yerde: !!(f & YAYA_YERDE) } : null
  };
  return { d, son: k + boy };
}

function binekOku(v, k) {
  const t = v.getUint8(k); if ((t & 15) === TRAM) return { tur: v.getUint8(k + 2) === 9 ? 'otobus' : 'tram', no: v.getUint8(k + 1), bol: v.getUint8(k + 2), lx: v.getInt16(k + 3, true) / 100, lz: v.getInt16(k + 5, true) / 100 };
  if ((t & 15) === YOLCU) { const e = v.getUint8(k + 2); return { tur: 'yolcu', no: v.getUint8(k + 1), koltuk: e & 15, arac: e & 16 ? 'ucak' : 'araba' }; }
  const f = v.getUint8(k + 14), u = i => v.getUint8(k + i); return { tur: 'araba', b: t >> 4, r1: [u(1), u(2), u(3)], r2: [u(4), u(5), u(6)], egim: v.getInt16(k + 7, true) / 1e4, yatis: v.getInt16(k + 9, true) / 1e4, hiz: v.getInt16(k + 11, true) / 100, direksiyon: v.getInt8(k + 13) / 100, fren: !!(f & FREN), far: !!(f & FAR), geri: !!(f & GERI), el: !!(f & EL), taksi: !!(f & TAKSI), kayma: u(15) / 255, devir: u(16) / 255 };
}

// liste: [{ no, tampon }], tampon: durumYaz çıktısı ya da aynı içerikli Uint8Array
export function paketYaz(liste) {
  let boy = 1; for (const o of liste) boy += 1 + o.tampon.byteLength;
  const u = new Uint8Array(boy); u[0] = liste.length; let k = 1;
  for (const { no, tampon } of liste) { u[k++] = no; u.set(tampon instanceof ArrayBuffer ? new Uint8Array(tampon) : new Uint8Array(tampon.buffer, tampon.byteOffset, tampon.byteLength), k); k += tampon.byteLength; }
  return u.buffer;
}

export function paketOku(tampon) {
  const v = gor(tampon); if (!v || !v.byteLength) return null;
  const n = v.getUint8(0), s = []; let k = 1;
  for (let i = 0; i < n; i++) { const r = durumOku(v, k + 1); if (!r) return null; s.push({ no: v.getUint8(k), d: r.d }); k = r.son; }
  return k === v.byteLength ? s : null;
}
