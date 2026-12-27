// Mevlana Kültür Merkezi (2004), Aslanlı Kışla Cd., Karatay
// Taban çizgileri: OSM w491583491/2/4/5 (salonlar), w491583497/8/9 (halka ve kuleleri), w314534718/9 (havuz), çim: w2604394xx.
// Görünüş ve oranlar: files.konya.bel.tr hizmetbina/133 fotoğrafları (ön cephe, arena, kuşbakışı), gezivetatilrehberi.com ve bayigram.com hava fotoğrafı,
//   360konya.com (2020, yeşil çatı örtüsü), momentyapi.com.tr (güneybatı), can-kar.com.tr, Esri uydu.
// Yükseklikler kapı (2.1 m) ve taş sırası (0.58 m) sayılarak fotoğraftan okundu: ikiz kuleler 14.2, saçak 10, kanat 9, küçük piramit 25.2, büyük piramit 43.5 m (avludan).
// Zemin kazılamadığı için ön avlu 2.2 m yükseltildi; arena çukuru gerçekte daha derindir.
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

/** İnce benek: aynı saydamlıktakiler tek renkle çizilir (her benekte renk dizgesi ayrıştırmak yavaş) */
const benekler = (g, r, n, a, renkler, yer, bx = 2, by = bx) => { for (const c of renkler) for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(${c},${(a * (k + 0.5) / 8).toFixed(4)})`; for (let i = n / renkler.length / 8; i > 0; i--) { const [x, y] = yer(); g.fillRect(x, y, bx, by); } } };
/** Yumuşak lekeler: filtresiz, küçük bir tuvale çizilir ve büyütülerek tek seferde serilir (filtre açıkken her leke ayrı bulanıklık geçişi olur) */
const lekeler = (g, w, h, b, ciz) => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.ceil(w / b / 2)); c.height = Math.max(8, Math.ceil(h / b / 2)); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); ciz(q); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore(); };

/** Aynı çizimi yarı boy tuvale yapar (bellek için) */
const yari = f => (g, w, h, r) => { g.scale(0.5, 0.5); f(g, w * 2, h * 2, r); };

export const OSM = ['w491583491', 'w491583492', 'w491583494', 'w491583495', 'w491583497', 'w491583498', 'w491583499', 'w314534718', 'w314534719'];
export const GEZ = { aci: 292, egim: 22, uzaklik: 215, hedefY: 12 };

const P = 2.2; // ön avlu düzeyi
const ORTA = [[3.25, 27.68], [5.63, 25.35], [4.56, 21.19], [19.8, 6.28], [23.95, 7.41], [30.07, 13.72], [30.19, -12.1], [23.44, -6.44], [19.44, -5.79], [5.24, -20.24], [5.92, -24.23], [3.1, -27.07], [0.03, -24.04], [-5.6, -24.06], [-8.64, -27.13], [-11.46, -24.33], [-10.38, -20.17], [-23.56, -7.27], [-27.72, -8.42], [-30.57, -5.65], [-27.55, -2.58], [-27.62, 3.02], [-30.71, 6.03], [-27.9, 8.89], [-23.89, 8.27], [-11.05, 21.19], [-11.75, 25.17], [-9.35, 27.61], [-6.74, 25.03], [0.62, 25.03]];
const GUNEY = [[-34.19, 52.1], [-9.35, 27.61], [-6.74, 25.03], [0.62, 25.03], [3.25, 27.68], [27.77, 52.34], [27.72, 59.69], [0.26, 86.76], [-7.13, 86.74], [-34.27, 59.43]];
const SALON = [[46.26, -27.94], [30.19, -12.1], [30.07, 13.72], [49.18, 32.95], [75.07, 33.05], [91.14, 17.21], [91.31, -8.57], [72.2, -27.8]];
const KUZEY = [[-33.55, -53.95], [-6.09, -81.01], [1.26, -81.01], [28.41, -53.7], [28.37, -46.35], [5.92, -24.23], [3.1, -27.07], [0.03, -24.04], [-5.6, -24.06], [-8.64, -27.13], [-11.46, -24.33], [-33.63, -46.63]];
const CIM = [[[-93.9, -62.3], [-80, -61.1], [-66.1, -56.6], [-50.8, -47.2], [-46, -45.1], [-44.9, -52.4], [-43.7, -68.4], [-30.5, -81.1], [-30.7, -83.4], [-93, -84.4]], [[33.5, -81.1], [102.2, -80.2], [102.6, -46.2], [103.1, -12.2], [76.2, -38.5], [76, -46.3], [49.8, -72.2], [40.6, -72.9]], [[25.8, 96.2], [104.4, 96.9], [102.3, 25.7], [75.8, 51.3], [75.8, 58.6], [48.5, 88], [35.5, 88]], [[-93.3, 96.4], [-26.9, 97.5], [-37.1, 87], [-45.1, 78.8], [-45.4, 55.5], [-50.5, 58.8], [-56.9, 63.7], [-63.8, 67], [-72.5, 70.3], [-85.5, 73.3], [-93.7, 73.3]], [[-161, 97.8], [-107, 96.1], [-106.2, 71.9], [-118.3, 69.1], [-128.9, 64.6], [-155.5, 35.4], [-171.5, 79.9], [-169.8, 88.5], [-166.2, 93.1]], [[-38.7, 65.7], [-39.6, 77.1], [-18.7, 97.5], [-9.4, 97.7], [-8.7, 95.1]], [[-1.8, 97], [28, 65.9], [27.1, 57.6], [34.2, 51], [36.1, 52.4], [34.9, 79.2], [16.8, 97.2]]];
const CX = -90.8, CZ = 3.3, RAD = Math.PI / 180; // halka ve arena merkezi
const BEYAZ = '#efeeea', YESIL = '#4c9c84', CAMR = '#74a2b2';

const KOSE_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
class Ag {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  /** Düz üçgen ya da dörtgen (köşeler paylaşılır); yon: görünmesi gereken taraf */
  duz(Q, yon, U = KOSE_UV) {
    const [a, b, c] = Q, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const L = Math.sqrt(x * x + y * y + z * z) || 1, ters = x * yon[0] + y * yon[1] + z * yon[2] < 0, s = (ters ? -1 : 1) / L; x *= s; y *= s; z *= s;
    const t = this.p.length / 3, m = Q.length; for (let i = 0; i < m; i++) { const j = ters ? m - 1 - i : i, q = Q[j], u = U[j]; this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.u.push(u[0], u[1]); }
    this.i.push(t, t + 1, t + 2); if (m > 3) this.i.push(t, t + 2, t + 3);
  }
  /** İki nokta arasında boru; halka köşeleri paylaşılır */
  boru(a, b, r, k = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), s = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e = s.cross(d).normalize(), g = d.clone().cross(e), t = this.p.length / 3;
    for (let i = 0; i <= k; i++) { const q = i / k * Math.PI * 2, c = Math.cos(q), w = Math.sin(q), x = e.x * c + g.x * w, y = e.y * c + g.y * w, z = e.z * c + g.z * w; this.p.push(A.x + x * r, A.y + y * r, A.z + z * r, B.x + x * r, B.y + y * r, B.z + z * r); this.n.push(x, y, z, x, y, z); this.u.push(i & 1, 0, i & 1, 1); if (i < k) { const j = t + i * 2; this.i.push(j, j + 2, j + 3, j, j + 3, j + 1); } }
  }
  /** halka dilimi: yatay (y0=y1) ya da konik levha; açılar derece, 0 doğu, 90 güney */
  halka(r0, r1, a0, a1, y0, y1 = y0, n = 0) { n ||= Math.max(1, Math.ceil(Math.abs(a1 - a0) / 4)); for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / n) * RAD, b = (a0 + (a1 - a0) * (i + 1) / n) * RAD; this.duz([[Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a) * r1, y1, Math.sin(a) * r1], [Math.cos(b) * r1, y1, Math.sin(b) * r1], [Math.cos(b) * r0, y0, Math.sin(b) * r0]], [0, 1, 0]); } }
  /** yay duvar; dis: 1 dışa, -1 içe bakar */
  yay(r, a0, a1, y0, y1, dis = 1, n = 0) { n ||= Math.max(1, Math.ceil(Math.abs(a1 - a0) / 4)); for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / n) * RAD, b = (a0 + (a1 - a0) * (i + 1) / n) * RAD, m = (a + b) / 2; this.duz([[Math.cos(a) * r, y0, Math.sin(a) * r], [Math.cos(b) * r, y0, Math.sin(b) * r], [Math.cos(b) * r, y1, Math.sin(b) * r], [Math.cos(a) * r, y1, Math.sin(a) * r]], [Math.cos(m) * dis, 0, Math.sin(m) * dis]); } }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}

function dokular() {
  const kir = (g, w, h, r, n, a) => { lekeler(g, w, h, 5, g => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, b = 60 + r() * 320, d = g.createLinearGradient(0, y, 0, y + b); d.addColorStop(0, `rgba(96,92,84,${a * (0.4 + r())})`); d.addColorStop(1, 'rgba(96,92,84,0)'); g.fillStyle = d; const e = 6 + r() * 34; g.fillRect(x, y, e, b); g.fillRect(x, y - h, e, b); } }); };
  // Taş kaplama: 0.8 x 0.571 m plakalar
  const tas = ozelMalzeme('mkmTas', 512, 512, yari((g, w, h, r) => {
    g.fillStyle = '#f0efeb'; g.fillRect(0, 0, w, h); const nx = 10, ny = 14, sx = w / nx, sy = h / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = 226 + r() * 22; g.fillStyle = `rgb(${v},${v - r() * 3},${v - 3 - r() * 6})`; g.fillRect(i * sx, j * sy, sx, sy); }
    lekeler(g, w, h, 3, g => { for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(150,146,138,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 5; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 60, y + r() * 60 - 30, x + 40 + r() * 80, y + r() * 60 - 30); g.stroke(); } });
    kir(g, w, h, r, 18, 0.09); g.fillStyle = 'rgba(92,90,86,.62)'; for (let j = 0; j < ny; j++) g.fillRect(0, j * sy - 1, w, 2.4); g.fillStyle = 'rgba(92,90,86,.4)'; for (let i = 0; i < nx; i++) g.fillRect(i * sx - 1, 0, 2, h);
  }), { olcek: 8, puruz: 0.62, aydinlatma: 0.36 });
  // Avlu: küp granit parke ve 45 derece beyaz şerit ağı (şerit arası 4.7 m)
  const K = 6.647, meydan = ozelMalzeme('mkmMeydan', 512, 512, yari((g, w, h, r) => {
    const n = 64, s = w / n; g.fillStyle = '#8b8984'; g.fillRect(0, 0, w, h); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 150 + r() * 46; g.fillStyle = `rgb(${v},${v - 2},${v - 8})`; g.fillRect(i * s + 0.8, j * s + 0.8, s - 1.6, s - 1.6); }
    g.strokeStyle = '#e9e7e0'; g.lineWidth = 0.42 / K * w; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(d * w, 0); g.lineTo((d + 1) * w, h); g.moveTo((d + 1) * w, 0); g.lineTo(d * w, h); g.stroke(); }
    lekeler(g, w, h, 8, g => { for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(60,58,54,${0.03 + r() * 0.09})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 90, 20 + r() * 60, r() * 3, 0, 7); g.fill(); } });
  }), { olcek: K, puruz: 0.94, aydinlatma: 0.12 });
  const cati = ozelMalzeme('mkmCati', 512, 512, yari((g, w, h, r) => {
    g.fillStyle = '#e6e6e2'; g.fillRect(0, 0, w, h); lekeler(g, w, h, 9, g => { for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.6 ? `rgba(70,68,60,${0.04 + r() * 0.12})` : `rgba(255,255,250,${0.1 + r() * 0.25})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 110, 12 + r() * 60, r() * 3, 0, 7); g.fill(); } });
    for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(60,60,55,.4)'; g.fillRect(i * w / 12, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(i * w / 12 + 2, 0, 2, h); } benekler(g, r, 6000, 0.1, ['40,40,34'], () => [r() * w, r() * h]);
  }), { olcek: 14, puruz: 0.9, aydinlatma: 0.06 });
  const yazi = ozelMalzeme('mkmYazi', 2048, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'center'; const yaz = (m, f, c, y, en) => { g.font = f; g.save(); g.translate(w / 2, y); g.scale(en / g.measureText(m).width, 1); g.fillStyle = c; g.fillText(m, 0, 0); g.restore(); }; yaz('KONYA BÜYÜKŞEHİR BELEDİYESİ  ✹  MEVLANA KÜLTÜR MERKEZİ', '700 92px Georgia', '#54504a', 66, 2030); yaz('MEVLANA KÜLTÜR MERKEZİ', '700 104px Georgia', '#a8842f', 194, 2020); }, { saydam: true, aydinlatma: 0.7 });
  return { tas, meydan, cati, yazi };
}

const alan = Q => Q.reduce((s, a, i) => { const b = Q[(i + 1) % Q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** Çokgenin kenarlarını dışarıdan bakınca soldan sağa verir */
const kenarlar = Q => Q.map((a, i) => { const b = Q[(i + 1) % Q.length]; return alan(Q) > 0 ? [b, a] : [a, b]; });
const yakin = (a, b, e = 0.05) => Math.hypot(a[0] - b[0], a[1] - b[1]) < e;
/** a'dan b'ye giden duvarın yerel takımı: x duvar boyunca, z dışarı */
function yuz(y, a, b, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); y.it((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(L)); }
function duvarlar(y, mal, Q, y0, y1, o = {}, atla = []) { const p = []; for (const [a, b] of kenarlar(Q)) if (!atla.some(k => (yakin(k[0], a) && yakin(k[1], b)) || (yakin(k[0], b) && yakin(k[1], a)))) p.push([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]); y.yuzler(mal, p, o); }
function levha(y, mal, Q, h, o = {}, delik = []) { const s = new THREE.Shape(Q.map(a => new THREE.Vector2(a[0], -a[1]))); for (const d of delik) s.holes.push(new THREE.Path(d.map(a => new THREE.Vector2(a[0], -a[1])))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); y.ekle(mal, g, { y: h, ...o }); }
function kep(y, mal, Q, y0, h, kal, o = {}) { for (const [a, b] of kenarlar(Q)) yuz(y, a, b, L => y.kutu(mal, L + kal * 0.7, h, kal, { y: y0, ...o })); }
/** Kesiti (z, y) noktalarıyla verilen silme; alttan üste, dışı +z */
function silme(y, mal, L, K, o = {}) { const g = new Ag(); for (let i = 0; i < K.length - 1; i++) { const [z0, h0] = K[i], [z1, h1] = K[i + 1]; g.duz([[-L / 2, h0, z0], [L / 2, h0, z0], [L / 2, h1, z1], [-L / 2, h1, z1]], [0, z0 - z1, h1 - h0]); } y.ekle(mal, g.geo(), { uv: 'kutu', ...o }); const s = new THREE.Shape(K.map(a => new THREE.Vector2(a[0], a[1]))); for (const q of [-1, 1]) { const c = new THREE.ShapeGeometry(s); c.rotateY(-Math.PI / 2); if (q < 0) { c.index.array.reverse(); } const n = c.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, q, 0, 0); y.ekle(mal, c, { x: q * L / 2, ...o }); } }
/** Dikdörtgen açıklıklı duvar; ön yüzü z=0, +z'ye bakar */
function delikDuvar(y, mal, L, h, kal, delik, o = {}) { const s = new THREE.Shape([[-L / 2, 0], [L / 2, 0], [L / 2, h], [-L / 2, h]].map(a => new THREE.Vector2(...a))); for (const [x, y0, w, t] of delik) s.holes.push(new THREE.Path([[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y0 + t], [x - w / 2, y0 + t]].map(a => new THREE.Vector2(...a)))); const g = new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false }); g.translate(0, 0, -kal); y.ekle(mal, g, o); }
function camDuvar(y, gen, yuk, nx, ny, o = {}) {
  y.it(o.x || 0, o.y || 0, o.z || 0, 0, () => { const g = new THREE.PlaneGeometry(gen, yuk); g.translate(0, yuk / 2, 0); y.ekle('cam', g, { renk: o.renk || '#2d4448' });
    y.ince(() => { for (let i = 0; i <= nx; i++) y.kutu('metal', 0.07, yuk, 0.14, { x: -gen / 2 + i * gen / nx, z: 0.05, renk: '#cfd6d6' }); for (let j = 0; j <= ny; j++) y.kutu('metal', gen, 0.07, 0.13, { y: Math.min(yuk - 0.07, j * yuk / ny), z: 0.05, renk: '#cfd6d6' });
      if (o.kapi) for (let k = 0; k < o.kapi; k++) { const x = (k - (o.kapi - 1) / 2) * 1.75; y.kutu('metal', 1.72, 2.35, 0.12, { x, z: 0.1, renk: '#dfe3e2' }); for (const s of [-1, 1]) y.kutu('cam', 0.68, 2, 0.05, { x: x + s * 0.4, y: 0.16, z: 0.17, renk: '#22363a' }); } }); });
}
/** Taş çerçeveli küçük pencere dizisi */
function pencereler(y, xs, ys, g = 1.2, h = 1.2) { for (const x of xs) for (const t of ys) { const p = new THREE.PlaneGeometry(g, h); p.translate(0, h / 2, 0); y.ekle('cam', p, { x, y: t, z: 0.04, renk: '#2b3c42' }); y.ince(() => { for (const s of [-1, 1]) y.kutu('duz', 0.12, h + 0.24, 0.16, { x: x + s * (g / 2 + 0.06), y: t - 0.12, z: 0.06, renk: '#dddcd6' }); y.kutu('duz', g, 0.12, 0.16, { x, y: t + h, z: 0.06, renk: '#dddcd6' }); y.kutu('duz', g + 0.4, 0.1, 0.26, { x, y: t - 0.14, z: 0.1, renk: '#e8e7e2' }); y.kutu('metal', 0.05, h, 0.06, { x, y: t, z: 0.06, renk: '#8f999b' }); }); } }

/** Sekizgen cam piramit: taban çokgeni, tepe kapağı; dikey kayıtlar yüzey ortasına koşuttur (fotoğraftaki gibi) */
function piramit(y, Q, c, y0, y1, rt, kol, sira) {
  const n = Q.length, T = Q.map(a => { const d = Math.hypot(a[0] - c[0], a[1] - c[1]); return [c[0] + (a[0] - c[0]) / d * rt, c[1] + (a[1] - c[1]) / d * rt]; }), cz = new Ag(), mah = new Ag(), F = [];
  for (const [a, b] of kenarlar(Q)) {
    const ia = Q.indexOf(a), ib = Q.indexOf(b), A = new THREE.Vector3(a[0], y0, a[1]), B = new THREE.Vector3(b[0], y0, b[1]), C = new THREE.Vector3(T[ib][0], y1, T[ib][1]), D = new THREE.Vector3(T[ia][0], y1, T[ia][1]); F.push([A, B, C, D].map(v => v.toArray()));
    const n0 = B.clone().sub(A).cross(D.clone().sub(A)).normalize().multiplyScalar(0.05), nk = (t, u) => A.clone().lerp(D, t).lerp(B.clone().lerp(C, t), u).add(n0).toArray();
    for (let i = 1; i < sira; i++) cz.boru(nk(i / sira, 0), nk(i / sira, 1), 0.05, 3);
    const L = A.distanceTo(B), Lt = D.distanceTo(C), k = Math.round(L / kol); for (let i = 1; i < k; i++) { const x = i / k * L, ker = Math.abs(x - L / 2), t = Math.min(1, ker <= Lt / 2 ? 1 : (L / 2 - ker) / ((L - Lt) / 2)); if (t < 0.03) continue; const w = L + (Lt - L) * t, u = (x - L / 2) / w + 0.5; cz.boru(nk(0, x / L), nk(t, Math.min(1, Math.max(0, u))), 0.05, 3); }
    mah.boru(A.toArray(), D.toArray(), 0.14, 6);
  }
  y.yuzler('cam', F, { renk: CAMR }); y.ince(() => { y.ekle('metal', cz.geo(), { renk: '#b9cccf' }); y.ekle('metal', mah.geo(), { renk: '#a9bbbe' }); });
}
function tepelik(y, x, z, h0, r, h) { y.it(x, h0, z, 0, () => { const G = '#7f868b'; y.govde('metal', r * 1.08, r * 0.92, h * 0.14, 8, { renk: '#9aa1a5', aci0: Math.PI / 8 }); y.govde('metal', r * 0.9, r * 0.9, h * 0.62, 8, { y: h * 0.14, renk: G, aci0: Math.PI / 8 }); y.govde('metal', r * 1.02, r * 1.06, h * 0.1, 8, { y: h * 0.76, renk: '#8f969a', aci0: Math.PI / 8 }); y.govde('metal', r * 1.06, r * 0.8, h * 0.14, 8, { y: h * 0.86, renk: '#a2a8ab', aci0: Math.PI / 8 }); y.ince(() => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = r * 0.9 * Math.cos(Math.PI / 8); y.it(Math.sin(a) * k, h * 0.2, Math.cos(a) * k, a, () => { y.kutu('metal', r * 0.5, h * 0.5, 0.08, { z: 0.04, renk: '#4e565b' }); for (let j = 0; j < 4; j++) y.kutu('metal', r * 0.5, 0.06, 0.12, { y: h * (0.06 + j * 0.12), z: 0.06, renk: '#a5acaf' }); }); const b = a + Math.PI / 8; y.kutu('metal', 0.14, h * 0.62, 0.3, { x: Math.sin(b) * r * 0.93, y: h * 0.14, z: Math.cos(b) * r * 0.93, don: b, renk: '#b4babd' }); } }); }); }

/** İkiz kule: iki ucu sivri altıgen, taş kaplı, içe düşük bakır yeşili çatı */
function kule(y, D, cx, cz, don) { y.it(cx, 0, cz, don, () => { const Q = [[-3.75, 0], [-0.9, -2.85], [0.9, -2.85], [3.75, 0], [0.9, 2.85], [-0.9, 2.85]], T = P + 14.2; duvarlar(y, D.tas, Q, 0, T - 0.12); kep(y, 'duz', Q, T - 0.14, 0.16, 0.5, { renk: BEYAZ }); const I = Q.map(a => [a[0] * 0.92, a[1] * 0.92]), M = [[-1.2, 0], [1.2, 0]], h0 = T - 0.55, h1 = T + 0.25, V = (a, h) => [a[0], h, a[1]]; const f = new Ag(); f.duz([V(I[0], h0), V(I[1], h0), V(M[0], h1)], [0, 1, 0]); f.duz([V(I[1], h0), V(I[2], h0), V(M[1], h1), V(M[0], h1)], [0, 1, 0]); f.duz([V(I[2], h0), V(I[3], h0), V(M[1], h1)], [0, 1, 0]); f.duz([V(I[3], h0), V(I[4], h0), V(M[1], h1)], [0, 1, 0]); f.duz([V(I[4], h0), V(I[5], h0), V(M[0], h1), V(M[1], h1)], [0, 1, 0]); f.duz([V(I[5], h0), V(I[0], h0), V(M[0], h1)], [0, 1, 0]); y.ekle(D.cati, f.geo(), { renk: YESIL, uv: 'kutu' }); y.engel(0, 0, 7.4, 5.7, T); }); }

function ladin(y, x, z, h, y0 = 0.15) {
  if (y.agacKoy(x, z, h, 'cam', { y: y0 })) return; // oyunda şehrin ağaç düzeni çizer
  const r = y.r, d = r() * 6, c = ['#33513c', '#3b5a3f', '#2f4a3a', '#42603f'][(r() * 4) | 0]; y.govde('yaprak', h * 0.2, 0.02, h * 0.8, 7, { x, y: y0 + h * 0.16, z, renk: c }); y.ince(() => y.it(x, y0, z, d, () => { y.govde('ahsap', 0.14, 0.08, h * 0.3, 6, { renk: '#54402e' }); const n = 7; for (let i = 0; i < n; i++) { const t = i / n, R = h * 0.27 * (1 - t * 0.88), g = new THREE.ConeGeometry(R, h * 0.28, 11, 2, true), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const b = 1 + 0.17 * Math.sin(j * 5.1 + i * 2.3) + 0.09 * Math.sin(j * 11.7); p.setX(j, p.getX(j) * b); p.setZ(j, p.getZ(j) * b); p.setY(j, p.getY(j) - 0.028 * h * Math.abs(Math.sin(j * 7.7))); } g.computeVertexNormals(); y.ekle('yaprak', g, { y: h * (0.24 + t * 0.63), renk: c, ton: 0.86 + 0.3 * t }); } })); }
function fener(y, x, z, y0) { y.ince(() => { y.govde('metal', 0.09, 0.06, 4.3, 8, { x, y: y0, z, renk: '#d6dadb' }); y.govde('cam', 0.16, 0.24, 0.5, 10, { x, y: y0 + 4.25, z, renk: '#f4f2e6' }); y.govde('duz', 0.62, 0.5, 0.1, 16, { x, y: y0 + 4.75, z, renk: '#eceeed' }); y.kutu('duz', 0.5, 0.12, 0.5, { x, y: y0, z, renk: '#c9c7c0' }); }); y.lamba(x, y0 + 4.6, z, '#fff1d6', 2.2); }

function ortaBlok(y, D) {
  const H = P + 10, C = [[-23.56, -7.27], [-10.38, -20.17]], G = [[-23.89, 8.27], [-11.05, 21.19]], KD = [[5.24, -20.24], [19.44, -5.79]], GD = [[4.56, 21.19], [19.8, 6.28]], GIR = [[-27.55, -2.58], [-27.62, 3.02]];
  duvarlar(y, D.tas, ORTA, 0, H - 0.9, {}, [C, G, KD, GD, GIR]); levha(y, D.cati, ORTA, H - 0.55, { renk: YESIL });
  const ic = ORTA.map(a => [a[0] * 0.93, a[1] * 0.93]); void ic;
  // camlı çapraz cepheler: dört açıklık, aralarında taş ayak, üstte kademeli saçak
  for (const e of [C, G, KD, GD]) { const [a, b] = kenarlar(ORTA).find(([p, q]) => (yakin(p, e[0]) && yakin(q, e[1])) || (yakin(p, e[1]) && yakin(q, e[0]))); yuz(y, a, b, L => {
    const n = 4, ay = 1.05, gen = (L - 1.6 - ay * (n - 1)) / n, dl = []; for (let i = 0; i < n; i++) dl.push([-L / 2 + 0.8 + gen / 2 + i * (gen + ay), P + 0.35, gen, 6.95]);
    delikDuvar(y, D.tas, L, P + 7.6, 1.1, dl); for (let i = 0; i < n; i++) camDuvar(y, gen, 6.95, 4, 6, { x: dl[i][0], y: P + 0.35, z: -0.75, kapi: i === 1 || i === 2 ? 1 : 0 });
    y.kutu(D.tas, L, 0.35, 1.2, { y: P - 0.02, z: 0.2 });
    silme(y, D.tas, L + 0.4, [[0, P + 7.4], [0.25, P + 7.4], [0.25, P + 7.7], [0.5, P + 7.7], [0.5, P + 8], [0.75, P + 8], [0.75, P + 8.3], [1.05, P + 8.3], [1.05, P + 9.2], [0.1, P + 9.75], [0.1, H], [-0.5, H]]);
  }); }
  // ana giriş
  yuz(y, GIR[0], GIR[1], L => { camDuvar(y, L, 7.3, 8, 5, { y: P + 0.05, z: -0.6, renk: '#1f3038', kapi: 3 }); y.kutu(D.tas, L, 2.6, 0.6, { y: P + 7.35, z: -0.3 }); silme(y, D.tas, L + 1.9, [[-0.3, P + 7.3], [0.7, P + 7.3], [0.7, P + 7.6], [1, P + 7.6], [1, P + 7.9], [1.3, P + 7.9], [1.3, P + 8.2], [1.65, P + 8.2], [1.65, P + 9.1], [0.9, P + 9.9], [0.9, P + 10.6], [-0.3, P + 10.6]]); y.kutu(D.tas, L, 0.12, 3, { y: P, z: 0.8 }); });
  // parapet (düz kenarlar)
  for (const [a, b] of kenarlar(ORTA)) if (![C, G, KD, GD, GIR].some(e => (yakin(e[0], a) && yakin(e[1], b)) || (yakin(e[0], b) && yakin(e[1], a)))) yuz(y, a, b, L => y.kutu(D.tas, L + 0.2, 0.95, 0.5, { y: H - 0.95, z: -0.2 }));
  for (const [x, z, d] of [[-26.8, -5.65, 0], [-26.8, 6, 0], [-8.6, -23.4, Math.PI / 2], [3, -23.4, Math.PI / 2], [-9.3, 23.9, Math.PI / 2], [3.1, 23.9, Math.PI / 2], [22.5, -5.7, 0], [22.5, 6.4, 0]]) kule(y, D, x, z, d);
  // salonla birleşen yeşil örtülü köprüler
  for (const s of [-1, 1]) { const q = s < 0 ? [[25, -8.3], [31, -13.2], [31, -3], [25, -3]] : [[25, 3.8], [31, 3.8], [31, 14.6], [25, 9]]; duvarlar(y, D.tas, q, H - 1, P + 13.4); levha(y, D.cati, q, P + 13.45, { renk: YESIL }); }
  // küçük piramit
  const s8 = (r, x = 0, z = 0) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, k = r / Math.cos(Math.PI / 8); return [x + Math.cos(a) * k, z + Math.sin(a) * k]; });
  duvarlar(y, D.tas, s8(12.9, 0, 0.3), H - 0.6, P + 11.3); kep(y, 'duz', s8(12.75, 0, 0.3), P + 11.2, 0.18, 0.55, { renk: BEYAZ }); piramit(y, s8(12.45, 0, 0.3), [0, 0.3], P + 11.32, P + 23.3, 1.5, 0.92, 9); tepelik(y, 0, 0.3, P + 23.2, 1.75, 2.2);
  y.ince(() => { for (const [x, z] of [[-17, -11], [-14, 14.5], [13, 11], [12, -11]]) { y.kutu('metal', 0.9, 0.7, 0.9, { x, y: H - 0.55, z, renk: '#c5cac8' }); y.kutu('metal', 1.1, 0.12, 1.1, { x, y: H + 0.15, z, renk: '#e0e3e1' }); } for (const [x, z] of [[-22, -8.5], [-20.4, -10], [-22, 9.8], [-20.4, 11.4]]) { y.kutu('metal', 0.5, 0.4, 0.3, { x, y: H + 0.25, z, don: x < -21 ? 0.7 : 0.8, renk: '#23282b' }); y.kutu('metal', 0.08, 0.3, 0.08, { x, y: H, z, renk: '#23282b' }); } });
  const yz = (gen, h, x, yy, z, don, s) => { const g = new THREE.PlaneGeometry(gen, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, (u.getY(i) + (s ? 0 : 1)) / 2); y.ekle(D.yazi, g, { x, y: yy, z, don, uv: 'aynen' }); };
  yz(3.2, 0.42, -29.35, P + 3.8, 7.55, -Math.PI / 4, 1); yz(3.2, 0.42, -29.35, P + 3.8, -7.2, -Math.PI * 3 / 4, 1);
  y.engel(-1.5, 0, 34, 34, H + 1.3, Math.PI / 4); y.engel(0, 0, 25, 25, P + 12); y.engel(0, 0.3, 16, 16, P + 18); y.engel(0, 0.3, 7, 7, P + 25.4); y.engel(26, 0.5, 10, 24, P + 13.5);
}

function anaSalon(y, D) {
  const C = [60.65, 2.55], H = P + 13.5, ol = (k, Q = SALON) => Q.map(a => [C[0] + (a[0] - C[0]) * k, C[1] + (a[1] - C[1]) * k]);
  duvarlar(y, D.tas, SALON, 0, H - 0.2); kep(y, 'duz', SALON, H - 0.22, 0.24, 0.7, { renk: BEYAZ });
  // cam piramit çevresindeki derin oluk ve üzerindeki kirişler
  levha(y, 'duz', SALON, H - 1.3, { renk: '#4b5257' }); const I = ol(0.935); duvarlar(y, 'metal', I, H - 1.3, H - 0.3, { renk: '#8d9a9e' });
  y.ince(() => { const S = kenarlar(SALON); for (const [a, b] of S) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 4.6); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q = [C[0] + (p[0] - C[0]) * 0.93, C[1] + (p[1] - C[1]) * 0.93]; const dx = q[0] - p[0], dz = q[1] - p[1]; y.kutu('duz', Math.hypot(dx, dz), 0.35, 0.28, { x: (p[0] + q[0]) / 2, y: H - 0.55, z: (p[1] + q[1]) / 2, don: Math.atan2(-dz, dx), renk: BEYAZ }); } } });
  piramit(y, I, C, H - 0.35, P + 40.1, 2.6, 1.22, 24); tepelik(y, C[0], C[1], P + 39.9, 2.95, 3.7);
  // kuzey ve güneyde duvardan yere inen üçgen taş payandalar (kuşbakışı fotoğrafta beyaz üçgen)
  const pay = (a, b, t) => { const A = [a[0], H - 0.3, a[1]], B = [b[0], H - 0.3, b[1]], T = [t[0], 0, t[1]], A0 = [a[0], 0, a[1]], B0 = [b[0], 0, b[1]], g = new Ag(), d = Math.sign(t[1] - C[1]); g.duz([A, B, T], [0, 0.4, d]); g.duz([A0, A, T], [-1, 0, d]); g.duz([B0, B, T], [1, 0, d]); y.ekle(D.tas, g.geo(), { uv: 'kutu' }); };
  pay([49.5, -27.92], [69, -27.82], [59, -34]); pay([52.5, 32.96], [71.8, 33.03], [62, 39]);
  // doğu yüzünde servis kapıları ve küçük pencereler (yeri tahmin)
  yuz(y, [91.14, 17.21], [91.31, -8.57], L => { y.kutu('metal', 4, 3.4, 0.12, { x: 0, y: 0.1, z: 0.05, renk: '#8f979a' }); y.ince(() => { for (const x of [-8, 8]) { y.kutu('metal', 1.8, 2.3, 0.12, { x, y: 0.1, z: 0.05, renk: '#a9b0b2' }); } y.kutu('duz', 6, 0.3, 2, { y: 3.8, z: 1, renk: BEYAZ }); }); });
  y.engel(60.7, 2.5, 61, 26.5, P + 14); y.engel(60.7, 2.5, 26.5, 61, P + 14); y.engel(60.7, 2.5, 47, 47, P + 14); y.engel(60.7, 2.5, 40, 40, P + 22); y.engel(60.7, 2.5, 26, 26, P + 31); y.engel(60.7, 2.5, 12, 12, P + 40); y.engel(60.7, 2.5, 6, 6, P + 43.7);
}

function guneyKanat(y, D) {
  const H = P + 9, S = [H - 8.2 + 0.05, H - 3.8]; duvarlar(y, D.tas, GUNEY, 0, H - 0.1); levha(y, D.cati, GUNEY, H - 0.6, { renk: YESIL }); kep(y, 'duz', GUNEY, H - 0.14, 0.16, 0.45, { renk: BEYAZ, z: -0.15 });
  const dizi = (n, a, x0) => Array.from({ length: n }, (_, i) => x0 + i * a);
  // güneybatı (cadde) ve güneydoğu yüzleri: 6 pencere + boydan cam kapı + 6 pencere, iki sıra
  for (const [a, b] of kenarlar(GUNEY)) yuz(y, a, b, L => {
    if (L > 36 && a[1] + b[1] > 130) { pencereler(y, [...dizi(6, 2.65, -17), ...dizi(6, 2.65, 3.75)], S); y.ince(() => pencereler(y, [...dizi(6, 2.65, -17), ...dizi(6, 2.65, 3.75)], [0.35], 1, 0.5)); camDuvar(y, 2.6, H - 1.4, 2, 7, { y: 0.4, z: 0.05, renk: '#1f2f35' }); for (const s of [-1, 1]) y.kutu(D.tas, 0.35, H - 0.6, 0.5, { x: s * 1.5, z: 0.12 }); }
    else if (L > 6 && L < 9 && a[1] > 40) pencereler(y, [-1.9, 1.9], S);
    else if (L > 30 && Math.min(a[0], b[0]) < -30) { // ön avluya bakan yüz: ortada boydan cam, yanlarda pencere
      for (let i = 0; i < 4; i++) camDuvar(y, 2.7, 6.6, 3, 5, { x: (i - 1.5) * 3.7, y: P + 0.2, z: 0.05, kapi: i === 1 || i === 2 ? 1 : 0 }); for (let i = 0; i < 5; i++) y.kutu(D.tas, 1, 7, 0.6, { x: (i - 2) * 3.7, y: P, z: 0.25 }); y.kutu(D.tas, 16.4, 0.9, 1.4, { y: P + 7, z: 0.6 }); pencereler(y, [-15.2, -12.5, -9.8, 9.8, 12.5, 15.2], [P + 1.6, P + 5.2]);
    } else if (L > 30) pencereler(y, dizi(9, 3.2, -12.8), [P + 1.6, P + 5.2]);
  });
  // sekizgen alçak piramit çatı ve dört yönde eğik cam ışıklık
  y.it(-3.5, 0, 56.6, 0, () => {
    const O = [[-4.8, -15], [4.8, -15], [15, -4.8], [15, 4.8], [4.8, 15], [-4.8, 15], [-15, 4.8], [-15, -4.8]], E = P + 12.3; duvarlar(y, D.tas, O, H - 0.7, E - 0.1); kep(y, 'duz', O, E - 0.15, 0.25, 0.7, { renk: '#dfe2e1' });
    y.yuzler('metal', kenarlar(O).map(([a, b]) => [[a[0], E + 0.05, a[1]], [b[0], E + 0.05, b[1]], [0, E + 1.9, 0]]), { renk: '#c3cccd' }); y.ince(() => { const c = new Ag(); for (const [a, b] of kenarlar(O)) { c.boru([a[0], E + 0.08, a[1]], [0, E + 1.93, 0], 0.07, 4); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1); for (let i = 1; i < n; i++) { const t = i / n, m = 1 - Math.abs(2 * t - 1); c.boru([a[0] + (b[0] - a[0]) * t, E + 0.08, a[1] + (b[1] - a[1]) * t], [(a[0] + (b[0] - a[0]) * t) * (1 - m) + 0, E + 0.08 + 1.85 * m, (a[1] + (b[1] - a[1]) * t) * (1 - m)], 0.03, 3); } } y.ekle('metal', c.geo(), { renk: '#dbe2e2' }); });
    for (let i = 0; i < 4; i++) y.it(0, 0, 0, i * Math.PI / 2, () => { const z0 = 15, z1 = 18.6, w = 4.6, a = H - 0.55, b = E - 0.35, g = new Ag(); g.duz([[-w, a + 0.8, z1], [w, a + 0.8, z1], [w, b, z0], [-w, b, z0]], [0, 1, 1]); for (const s of [-1, 1]) g.duz([[s * w, a, z0], [s * w, a, z1], [s * w, a + 0.8, z1], [s * w, b, z0]], [s, 0, 0]); y.ekle('cam', g.geo(), { renk: '#5d8890', uv: 'kutu' }); y.kutu('duz', w * 2, 0.8, 0.2, { y: a, z: z1, renk: BEYAZ }); y.ince(() => { const c = new Ag(); for (let k = 0; k <= 7; k++) { const x = -w + k * 2 * w / 7; c.boru([x, a + 0.84, z1], [x, b + 0.04, z0], 0.05, 4); } for (let k = 0; k <= 3; k++) { const t = k / 3; c.boru([-w, a + 0.84 + (b - a - 0.8) * t, z1 + (z0 - z1) * t], [w, a + 0.84 + (b - a - 0.8) * t, z1 + (z0 - z1) * t], 0.05, 4); } y.ekle('metal', c.geo(), { renk: '#dfe5e4' }); }); });
  });
  y.ince(() => { for (const [x, z] of [[-24, 57], [-13, 76], [18, 60], [6, 76]]) { y.kutu('metal', 2.6, 1.3, 1.6, { x, y: H - 0.4, z, don: 0.78, renk: '#c9cecc' }); y.kutu('metal', 2.7, 0.1, 1.7, { x, y: H + 0.9, z, don: 0.78, renk: '#8f9696' }); } });
  y.engel(-3.3, 56, 47, 40, H, Math.PI / 4); y.engel(-3.5, 56.6, 30, 30, P + 13.5);
}

function kuzeyKanat(y, D) {
  const H = P + 9, DEL = [[-6, -16.3], [6, -16.3], [16.3, -6], [16.3, 6], [6, 16.3], [-6, 16.3], [-16.3, 6], [-16.3, -6]].map(a => [a[0] - 3.5, a[1] - 52.4]), KREM = '#e2ddd0';
  duvarlar(y, D.tas, KUZEY, 0, H - 0.1); levha(y, D.cati, KUZEY, H - 0.55, { renk: KREM }, [DEL]); kep(y, 'duz', KUZEY, H - 0.14, 0.16, 0.45, { renk: BEYAZ });
  // teras oyuğu: içe bakan duvarlar, koyu döşeme, silindir kule
  const T = P + 4.6; const p = []; for (const [a, b] of kenarlar(DEL)) p.push([[b[0], T, b[1]], [a[0], T, a[1]], [a[0], H + 0.35, a[1]], [b[0], H + 0.35, b[1]]]); y.yuzler(D.tas, p); kep(y, 'duz', DEL, H - 0.6, 1, 0.35, { renk: BEYAZ }); levha(y, D.meydan, DEL, T, { renk: '#b7b2a8' });
  y.ince(() => { for (const [a, b] of kenarlar(DEL)) yuz(y, b, a, L => { if (L > 13) for (const x of [-4.2, 0, 4.2]) camDuvar(y, 2.6, 2.7, 2, 1, { x, y: T + 0.1, z: 0.05, renk: '#22343a' }); }); });
  y.it(-3.5, 0, -52.4, 0, () => { const t = P + 14.2; y.govde(D.tas, 8, 8, t - T, 72, { y: T, acik: true }); y.donel('duz', [[8.05, t - 0.05], [8.05, t + 0.15], [7.45, t + 0.15], [7.45, t - 1.2]], 72, { renk: BEYAZ }); y.govde(D.cati, 7.45, 7.45, 0.05, 48, { y: t - 1.2, renk: '#8a6f5c' }); y.ince(() => { y.kutu('metal', 1.6, 1, 1.2, { x: -3, y: t - 1.15, z: 1.4, renk: '#aeb4b4' }); y.kutu('metal', 1, 0.8, 1, { x: 2.4, y: t - 1.15, z: -2, renk: '#c3c8c7' }); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (i % 5) y.kutu('cam', 1.1, 2.3, 0.1, { x: Math.sin(a) * 8.02, y: T + 0.2, z: Math.cos(a) * 8.02, don: a, renk: '#26383d' }); } }); y.engel(0, 0, 14, 14, t); });
  const dizi = (n, a, x0) => Array.from({ length: n }, (_, i) => x0 + i * a);
  for (const [a, b] of kenarlar(KUZEY)) yuz(y, a, b, L => {
    if (L > 36 && a[1] + b[1] < -130) pencereler(y, [...dizi(6, 2.65, -17), ...dizi(6, 2.65, 3.75)], [H - 8.1, H - 3.8]);
    else if (L > 6 && L < 9 && a[1] < -40) pencereler(y, [-1.9, 1.9], [H - 8.1, H - 3.8]);
    else if (L > 28 && Math.min(a[0], b[0]) < -30) { // avluya bakan yüz: yuvarlak kolonlu sundurma
      camDuvar(y, 17, 3.2, 10, 2, { x: -4, y: P + 0.05, z: 0.05, renk: '#22343a', kapi: 2 }); y.kutu(D.tas, 19, 0.9, 3.4, { x: -4, y: P + 3.9, z: 1.7 }); for (let i = 0; i < 6; i++) y.govde(D.tas, 0.36, 0.36, 3.9, 24, { x: -12.6 + i * 3.45, y: P, z: 2.7 }); pencereler(y, [-11.8, -8.2, -4.6, -1, 2.6, 8.6, 12], [P + 5.9]); pencereler(y, [8.6, 12], [P + 1.6]);
    } else if (L > 28) pencereler(y, dizi(8, 3.2, -11.2), [P + 1.6, P + 5.2]);
  });
  y.engel(-3, -52.4, 47, 40, H + 0.4, Math.PI / 4);
}

/** Arena çevresi: basamaklı oturma, sahne, halka kiriş, su kanalı, çapraz kolonlu yollar */
function arena(y, D) {
  const r = rastgele(3), YOL = [-118, -71, -20, 27, 68, 112], L0 = 160, L1 = 200, N = 16, R0 = 13.2, DR = 0.985, y0 = 0.14, DY = (P + 0.15 - y0) / N;
  y.it(CX, 0, CZ, 0, () => {
    y.govde('duz', R0, R0, 0.1, 96, { y: 0.06, renk: '#d3cfc4' }); y.ince(() => { const h = new Ag(); for (const q of [4, 8, 12]) h.halka(q, q + 0.08, 0, 360, 0.175, 0.175, 72); for (let i = 0; i < 16; i++) { const a = i * 22.5; h.halka(4, 12, a, a + 0.25 + (i % 2) * 0.1, 0.176, 0.176, 1); } y.ekle('duz', h.geo(), { renk: '#aaa69b', uv: 'kutu' }); });
    // basamaklar (loca boşluğu batıda)
    const bas = new Ag(), dik = new Ag(), otur = new Ag(); for (let i = 0; i < N; i++) { const a = R0 + i * DR, h = y0 + (i + 1) * DY, ar = i < 12 ? [[L1 - 360, L0]] : [[-180, 180]]; for (const [s, e] of ar) { bas.halka(a, a + DR, s, e, h, h, 52); dik.yay(a, s, e, h - DY, h, -1, 52); otur.halka(a + 0.35, a + 0.76, s, e, h + 0.3, h + 0.3, 52); otur.yay(a + 0.35, s, e, h + 0.22, h + 0.3, -1, 52); } }
    y.ekle('duz', bas.geo(), { renk: '#aab4bd', uv: 'kutu' }); y.ekle('duz', dik.geo(), { renk: '#8f9ba6', uv: 'kutu' }); y.ekle('duz', otur.geo(), { renk: '#c9d0d6', uv: 'kutu' });
    y.ince(() => {
      // koltuklar: tek tek
      const k = new Ag(); for (let i = 0; i < N; i++) { const a = R0 + i * DR + 0.36, h = y0 + (i + 1) * DY, n = Math.floor(2 * Math.PI * a / 0.56); for (let j = 0; j < n; j++) { const t = j / n * 360 - 180; if (i < 12 && (t > L0 - 1 || t < L1 - 360 + 1)) continue; if (YOL.some(q => Math.abs(t - q) * RAD * a < 0.75)) continue; const c = Math.cos(t * RAD), s = Math.sin(t * RAD), q = (d, e, v) => [c * (a + d) - s * e, v, s * (a + d) + c * e], e = 0.23; k.duz([q(0, -e, h + 0.4), q(0, e, h + 0.4), q(0.42, e, h + 0.38), q(0.42, -e, h + 0.38)], [0, 1, 0]); k.duz([q(0, -e, h + 0.3), q(0, e, h + 0.3), q(0, e, h + 0.4), q(0, -e, h + 0.4)], [-c, 0, -s]); k.duz([q(0.42, -e, h + 0.38), q(0.42, e, h + 0.38), q(0.5, e, h + 0.72), q(0.5, -e, h + 0.72)], [-c, 0.2, -s]); k.duz([q(0.5, -e, h + 0.72), q(0.5, e, h + 0.72), q(0.46, e, h + 0.3), q(0.46, -e, h + 0.3)], [c, 0, s]); } } y.ekle('duz', k.geo(), { renk: '#f3f4f3', uv: 'kutu' });
      // merdivenler
      for (const q of YOL) for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = R0 + i * DR + 0.25 + j * 0.49; y.kutu('duz', 0.5, DY * 0.5 * (j + 1) + 0.36 - j * 0.18, 1.4, { x: Math.cos(q * RAD) * a, y: y0 + (i + 1) * DY - 0.02, z: Math.sin(q * RAD) * a, don: -q * RAD, renk: '#98a3ac' }); }
    });
    // loca: beton zemin, yan duvarlar, arkada karanlık açıklık ve yazılı bant
    const l = new Ag(); l.halka(R0, R0 + 12 * DR, L0, L1, 0.3, 0.3, 10); l.yay(R0, L0, L1, 0.1, 0.3, -1, 10); y.ekle('duz', l.geo(), { renk: '#b9b0a2', uv: 'kutu' }); const lb = new Ag(), R1 = R0 + 12 * DR, hb = y0 + 13 * DY; lb.yay(R1 - 0.02, L0, L1, 0.3, hb - 0.55, -1, 10); y.ekle('duz', lb.geo(), { renk: '#2c2f31', uv: 'kutu' }); for (const a of [L0, L1]) y.kutu('duz', 12 * DR, hb + 0.2, 0.5, { x: Math.cos(a * RAD) * (R0 + 6 * DR), z: Math.sin(a * RAD) * (R0 + 6 * DR), don: -a * RAD, renk: '#d8d6cf' });
    y.donel('duz', [[R1 - 0.55, hb - 0.6], [R1 - 0.55, hb + 0.35], [R1 + 0.1, hb + 0.35]], 12, { renk: '#e6e5df', aci0: (90 - L1) * RAD, aci: (L1 - L0) * RAD });
    // arena kenarı, dış yamaç
    const rim = new Ag(), RD = R0 + N * DR; rim.halka(RD, 31.2, -180, 180, P + 0.16, P + 0.16, 96); rim.yay(31.2, 42, 316, 0.2, P + 0.16, 1, 72); y.ekle('duz', rim.geo(), { renk: '#c5cacd', uv: 'kutu' }); const yam = new Ag(); yam.halka(31.2, 34.2, 44, 315, P - 0.1, P - 0.5, 72); yam.halka(34.2, 37.6, 44, 315, P - 0.5, 0.3, 72); y.ekle('cim', yam.geo(), { renk: '#4c5e33', uv: 'kutu' });
    y.ince(() => { for (let a = 50; a < 312; a += 4.4) { const q = 33.4 + r() * 2.6; y.agac(Math.cos(a * RAD) * q, Math.sin(a * RAD) * q, 1.5 + r() * 0.5, 'cali', { y: P - 1.1 }); } });
    // halka kiriş: üstü oluklu kutu kesit, yuvarlak kolonlar
    const a0 = 43, a1 = 315.5, KP = [[31, P + 6.1], [34, P + 6.1], [34.15, P + 6.4], [34.15, P + 9.6], [33.5, P + 9.6], [33.5, P + 8.6], [31.5, P + 8.6], [31.5, P + 9.6], [30.85, P + 9.6], [30.85, P + 6.4], [31, P + 6.1]]; const kirisB = (A, B) => y.donel(D.tas, [A, B], 96, { aci0: (90 - a1) * RAD, aci: (a1 - a0) * RAD }); for (let i = 0; i < KP.length - 1; i++) kirisB(KP[i], KP[i + 1]);
    for (let i = 1; i <= 11; i++) { const a = (a0 + (a1 - a0) * i / 12) * RAD, x = Math.cos(a) * 32.5, z = Math.sin(a) * 32.5; y.govde(D.tas, 0.6, 0.6, P + 5.9, 28, { x, y: 0.2, z }); y.govde(D.tas, 0.85, 0.85, 0.3, 28, { x, y: P + 5.8, z }); y.ince(() => { y.govde('metal', 0.05, 0.05, 1.5, 6, { x: Math.cos(a) * 30.95, y: P + 9.6, z: Math.sin(a) * 30.95, renk: '#c9cdcd' }); y.kutu('metal', 0.55, 0.16, 0.3, { x: Math.cos(a) * 30.7, y: P + 11, z: Math.sin(a) * 30.7, don: -a, renk: '#dfe2e1' }); }); y.lamba(x * 0.95, P + 11, z * 0.95, '#fff0d2', 2.4); }
    // iç yüz yazısı
    const yz = new THREE.CylinderGeometry(30.78, 30.78, 1.15, 40, 1, true, (270 - 32) * RAD, 64 * RAD), n = yz.attributes.normal, u = yz.attributes.uv; for (let i = 0; i < n.count; i++) { n.setXYZ(i, -n.getX(i), 0, -n.getZ(i)); u.setXY(i, 1 - u.getX(i), (u.getY(i) + 1) / 2); } yz.index.array.reverse(); y.ekle(D.yazi, yz, { y: P + 8, uv: 'aynen' });
    for (let i = 0; i < 24; i++) { const a = (a0 + (a1 - a0) * (i + 0.5) / 24) * RAD, L = 32.5 * (a1 - a0) / 24 * RAD; void L; if (i % 2 === 0) y.engel(Math.cos((a0 + (a1 - a0) * (i + 1) / 24) * RAD) * 32.5, Math.sin((a0 + (a1 - a0) * (i + 1) / 24) * RAD) * 32.5, 3.4, 12.6, P + 9.6, -(a0 + (a1 - a0) * (i + 1) / 24) * RAD); }
    // batı yarım halka: havuz ve kenarları
    const su = new Ag(), ken = new Ag(); for (const [s, e] of [[76, 262], [268, 284]]) { su.halka(38.6, 45.4, s, e, 0.32); for (const [p, q] of [[38.1, 38.6], [45.4, 45.9]]) { ken.halka(p, q, s, e, 0.45); ken.yay(q, s, e, 0.1, 0.45, 1); ken.yay(p, s, e, 0.1, 0.45, -1); } }
    // iki uçta basamak basamak yükselen su perdesi
    for (const [s, e] of [[76, 45], [284, 315]]) for (let i = 0; i < 6; i++) { const a = s + (e - s) * i / 6, b = s + (e - s) * (i + 1) / 6, h = 0.32 + (i + 1) * (P - 0.35) / 6; su.halka(38.6, 45.4, a, b, h); for (const [p, q] of [[38.1, 38.6], [45.4, 45.9]]) { ken.halka(p, q, a, b, h + 0.13); ken.yay(q, a, b, 0.1, h + 0.13, 1); ken.yay(p, a, b, 0.1, h + 0.13, -1); } const c = a * RAD; ken.duz([[Math.cos(c) * 38.6, h - 0.35, Math.sin(c) * 38.6], [Math.cos(c) * 45.4, h - 0.35, Math.sin(c) * 45.4], [Math.cos(c) * 45.4, h + 0.02, Math.sin(c) * 45.4], [Math.cos(c) * 38.6, h + 0.02, Math.sin(c) * 38.6]], [-Math.sin(c) * Math.sign(s - e) * -1, 0, Math.cos(c) * Math.sign(s - e) * -1]); }
    y.ekle('su', su.geo(), { renk: '#3b8fce', uv: 'kutu' }); y.ekle('duz', ken.geo(), { renk: '#e4e3dd', uv: 'kutu' });
    // dönerek inen basamaklı yelpazeler (kuzeydoğu ve güneydoğu)
    const yel = new Ag(), ser = new Ag(), kn = new Ag(), M = 9; for (const [s, e] of [[43, 88], [317, 272]]) for (let i = 0; i < M; i++) { const a = s + (e - s) * i / M, b = s + (e - s) * (i + 1) / M, h = P - 0.02 - i * (P - 0.2) / M, w = (e > s ? 1 : -1) * 0.95; yel.halka(45.9, 62.5, a, b, h); ser.halka(45.9, 62.5, b - w, b, h + 0.03, h + 0.03, 1); const c = b * RAD, h1 = h - (P - 0.2) / M; kn.duz([[Math.cos(c) * 45.9, h1, Math.sin(c) * 45.9], [Math.cos(c) * 62.5, h1, Math.sin(c) * 62.5], [Math.cos(c) * 62.5, h + 0.03, Math.sin(c) * 62.5], [Math.cos(c) * 45.9, h + 0.03, Math.sin(c) * 45.9]], [-Math.sin(c) * w, 0, Math.cos(c) * w]); kn.yay(62.5, a, b, 0, h, 1); }
    y.ekle('zemin', yel.geo(), { renk: '#a9a69e', uv: 'kutu' }); y.ekle('duz', ser.geo(), { renk: '#ecebe5', uv: 'kutu' }); y.ekle('duz', kn.geo(), { renk: '#dddbd4', uv: 'kutu' });
    // dış meydan: cadde çizgisine kadar; beyaz ışınsal şeritler
    const YL = [[-112, -66], [-126, -40], [-141.5, 0], [-157, 38], [-162, 52]], yolX = z => { for (let i = 0; i < YL.length - 1; i++) if (z >= YL[i][1] && z <= YL[i + 1][1]) return YL[i][0] + (YL[i + 1][0] - YL[i][0]) * (z - YL[i][1]) / (YL[i + 1][1] - YL[i][1]); return -999; }, sinir = a => { let q = 46; while (q < 65 && CX + Math.cos(a * RAD) * q > yolX(CZ + Math.sin(a * RAD) * q)) q += 0.5; return q; };
    const mey = new Ag(), cz = new Ag(); for (let a = 88; a < 272; a += 2) { const ra = sinir(a), rb = sinir(a + 2), p = (q, t) => [Math.cos(t * RAD) * q, 0.13, Math.sin(t * RAD) * q]; mey.duz([p(45.9, a), p(ra, a), p(rb, a + 2), p(45.9, a + 2)], [0, 1, 0]); } mey.halka(37.6, 38.1, 44, 316, 0.13);
    for (let a = 94; a < 270; a += 11) { const q = sinir(a) - 0.4; if (q > 49) { cz.halka(46.2, q, a, a + 0.42, 0.18, 0.18, 1); const b = (a + 5.5) * RAD, c = a * RAD, w = 0.17; const A = [Math.cos(c) * 46.4, Math.sin(c) * 46.4], B = [Math.cos(b) * q, Math.sin(b) * q], d = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / d * w, nz = (B[0] - A[0]) / d * w; cz.duz([[A[0] - nx, 0.181, A[1] - nz], [B[0] - nx, 0.181, B[1] - nz], [B[0] + nx, 0.181, B[1] + nz], [A[0] + nx, 0.181, A[1] + nz]], [0, 1, 0]); } }
    y.ekle('zemin', mey.geo(), { renk: '#b3b0a7', uv: 'kutu' }); y.ekle('duz', cz.geo(), { renk: '#eceae3', uv: 'kutu' });
    for (let i = 0; i < 9; i++) { const a = 100 + i * 20, q = sinir(a) - 2.5; if (q > 48) fener(y, Math.cos(a * RAD) * q, Math.sin(a * RAD) * q, 0.13); }
  });
  // halka kuleleri: gövde, etekli balkon, içi kahverengi üst
  for (const [x, z] of [[-67.6, -19.5], [-67.3, 25.2]]) y.it(x, 0, z, 0, () => {
    const T = P + 11.9; y.donel(D.tas, [[3.05, 0], [3.05, P + 2.4], [3.3, P + 2.9]], 40); y.donel('duz', [[3.3, P + 2.9], [4.35, P + 3.7], [4.4, P + 3.95], [2.6, P + 3.95]], 40, { renk: BEYAZ }); y.govde(D.tas, 2.6, 2.6, T - P - 3.95, 40, { y: P + 3.95, acik: true }); y.donel('duz', [[2.62, T - 0.02], [2.62, T + 0.12], [2.15, T + 0.12], [2.15, T - 0.9]], 40, { renk: BEYAZ }); y.govde('duz', 2.15, 2.15, 0.05, 32, { y: T - 0.9, renk: '#8f7a66' });
    y.ince(() => { const k = new Ag(); for (const h of [0.35, 0.7, 1.05]) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = (i + 1) / 40 * Math.PI * 2; k.boru([Math.cos(a) * 4.25, P + 3.95 + h, Math.sin(a) * 4.25], [Math.cos(b) * 4.25, P + 3.95 + h, Math.sin(b) * 4.25], 0.03, 4); } for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; k.boru([Math.cos(a) * 4.25, P + 3.95, Math.sin(a) * 4.25], [Math.cos(a) * 4.25, P + 5, Math.sin(a) * 4.25], 0.035, 4); } y.ekle('metal', k.geo(), { renk: '#d8dcdc' }); y.kutu('metal', 0.9, 2.1, 0.1, { y: P + 3.95, z: 2.62, renk: '#7f888a' }); });
    y.engel(0, 0, 5.2, 5.2, T);
  });
  // kolonlu yollar: halka kulelerinden kanat köşelerine taş kiriş ve dikdörtgen ayaklar
  for (const [a, b] of [[[-34.6, -50.6], [-66, -21]], [[-66, 26.6], [-34.8, 55.4]]]) yuz(y, a, b, L => {
    y.kutu(D.tas, L, 3.2, 0.35, { y: P + 6.1, z: 1.1 }); y.kutu(D.tas, L, 3.2, 0.35, { y: P + 6.1, z: -1.1 }); y.kutu('duz', L, 0.3, 2.2, { y: P + 6.1, renk: '#dcdad3' }); y.kutu('duz', L, 0.12, 2.5, { y: P + 8.4, renk: '#c9c7bf' });
    const n = 7; for (let i = 0; i < n; i++) y.kutu(D.tas, 1, P + 6.15, 2.1, { x: -L / 2 + (i + 0.6) * L / (n + 0.1) }); y.kutu(D.tas, L, P, 0.5, { z: 1.15 });
    const g = new THREE.PlaneGeometry(29, 1.25), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, (u.getY(i) + 1) / 2); y.ekle(D.yazi, g, { y: P + 7.75, z: 1.31, uv: 'aynen' }); for (let i = 0; i < n; i++) y.engel(-L / 2 + (i + 0.6) * L / (n + 0.1), 0, 1, 2.1, P + 6.1); y.engel(0, 0, L, 2.6, P + 9.3); y.carpisma.at(-1).y0 = P + 4.5; /* ayakların arasından yürünür */
  });
}

/** Otomobil gövdeleri: kesitlerden örülen yumuşak kabuk; 0 sedan, 1 hatchback, 2 hafif ticari. +x yönüne bakar */
const KASA = [
  { g: [[-2.18, 0.42, 0.86, 0.7], [-1.95, 0.24, 0.98, 0.86], [-0.6, 0.2, 0.95, 0.9], [0.95, 0.2, 0.93, 0.9], [1.95, 0.24, 0.74, 0.86], [2.2, 0.38, 0.6, 0.66]], k: [[-1.62, 0.96, 0.74], [-0.95, 1.43, 0.6], [0.2, 1.45, 0.6], [1.12, 0.93, 0.76]] },
  { g: [[-1.95, 0.42, 0.95, 0.72], [-1.8, 0.24, 1.02, 0.86], [-0.6, 0.2, 0.98, 0.9], [0.9, 0.2, 0.96, 0.9], [1.8, 0.24, 0.78, 0.86], [2.02, 0.38, 0.62, 0.66]], k: [[-1.86, 1, 0.74], [-1.45, 1.46, 0.62], [0.15, 1.5, 0.62], [1.15, 0.96, 0.77]] },
  { g: [[-2.2, 0.42, 1.0, 0.8], [-2.1, 0.26, 1.08, 0.9], [-0.6, 0.22, 1.06, 0.92], [1.0, 0.22, 1.04, 0.92], [2.0, 0.26, 0.86, 0.88], [2.2, 0.4, 0.66, 0.7]], k: [[-2.14, 1.06, 0.82], [-2.05, 1.78, 0.74], [0.5, 1.8, 0.74], [1.35, 1.02, 0.8]] }];
const kasaG = KASA.map(({ g, k }) => {
  const or = (S, kes, kapak) => { const p = [], ix = [], m = kes(S[0]).length; for (const q of S) for (const [yy, z] of kes(q)) p.push(q[0], yy, z); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, e = c + 1; ix.push(a, e, b, a, c, e); } if (kapak) for (const [o, t] of [[0, 1], [(S.length - 1) * m, 0]]) for (let j = 1; j < m - 1; j++) t ? ix.push(o, o + j, o + j + 1) : ix.push(o, o + j + 1, o + j); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); return b; };
  const govde = or(g, ([, a, b, w]) => [[a, w * 0.94], [(a + b) / 2, w], [b, w * 0.88], [b, -w * 0.88], [(a + b) / 2, -w], [a, -w * 0.94]], true), cam = or(k, ([, h, w]) => h < 1.2 ? [[h - 0.04, w], [h, w], [h, -w], [h - 0.04, -w]] : [[(k[0][1] + k[3][1]) / 2 - 0.05, w + 0.14], [h, w], [h, -w], [(k[0][1] + k[3][1]) / 2 - 0.05, -w - 0.14]], false);
  const t = new THREE.PlaneGeometry(k[2][0] - k[1][0] + 0.12, k[1][2] * 2 - 0.06); t.rotateX(-Math.PI / 2); t.translate((k[1][0] + k[2][0]) / 2, (k[1][1] + k[2][1]) / 2 + 0.035, 0); return [govde, cam, t, g];
});
const daire4 = (R, n, dz) => { const p = [], m = [], ix = []; for (const a of [-1.32, 1.32]) for (const s of [-1, 1]) { const b = p.length / 3; p.push(a, 0.32, s * dz); m.push(0, 0, s); for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2 * s; p.push(a + Math.cos(t) * R, 0.32 + Math.sin(t) * R, s * dz); m.push(0, 0, s); if (i < n) ix.push(b, b + i + 1, b + i + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m, 3)); g.setIndex(ix); return g; };
const TEKER = daire4(0.33, 8, 0.915), JANT = daire4(0.2, 5, 0.925), FAR = kasaG.map(([, , , g]) => { const n = g.length - 1; const f = new Ag(); for (const s of [-1, 1]) f.duz([[g[n][0] + 0.02, 0.5, s * 0.36], [g[n][0] + 0.02, 0.5, s * 0.64], [g[n][0] - 0.03, 0.62, s * 0.64], [g[n][0] - 0.03, 0.62, s * 0.36]], [1, 0, 0]);  const b = new Ag(); for (const s of [-1, 1]) b.duz([[g[0][0] - 0.03, 0.66, s * 0.4], [g[0][0] - 0.03, 0.66, s * 0.7], [g[0][0] - 0.02, 0.82, s * 0.7], [g[0][0] - 0.02, 0.82, s * 0.4]], [-1, 0, 0]); return [f.geo(), b.geo()]; });
function araba(y, x, z, don, renk, tip) {
  const [govde, cam, tavan] = kasaG[tip];
  y.it(x, 0.1, z, don, () => {
    y.ekle('metal', govde, { renk }); y.ekle('cam', cam, { renk: '#273238' }); y.ekle('metal', tavan, { renk });
    y.ekle('duz', TEKER, { renk: '#1f2225' }); y.ekle('metal', JANT, { renk: '#b4babc' }); y.ekle('duz', FAR[tip][0], { renk: '#f0f2f0', uv: 'kutu' }); y.ekle('duz', FAR[tip][1], { renk: '#a01c1c', uv: 'kutu' });
  });
}

function cevre(y, D) {
  const r = rastgele(11), Y = Array.from({ length: 24 }, (_, i) => { const a = (43 - i * 87.5 / 23) * RAD; return [CX + Math.cos(a) * 31.1, CZ + Math.sin(a) * 31.1]; });
  // ön avlu
  levha(y, D.meydan, [[-66.5, -20.4], [-34, -51], [-20, -38], [0, -20], [0, 20], [-20, 38], [-34, 55], [-66.2, 26.2], ...Y], P, { renk: '#d2d1cc' });
  y.it(CX, 0, CZ, 0, () => { const c = new Ag(); for (const q of [38.5, 44.5]) c.halka(q, q + 0.4, -40, 39, P + 0.04); for (let a = -36; a <= 36; a += 12) c.halka(31.4, 38.5, a, a + 0.6, P + 0.041, P + 0.041, 1); y.ekle('duz', c.geo(), { renk: '#e9e7e0', uv: 'kutu' }); for (let i = 0; i < 10; i++) { const a = (-31.5 + i * 7) * RAD; y.ince(() => { y.agac(Math.cos(a) * 41.6, Math.sin(a) * 41.6, 4.4 + r() * 1.2, 'cinar', { y: P }); y.kutu('duz', 1.4, 0.18, 1.4, { x: Math.cos(a) * 41.6, y: P, z: Math.sin(a) * 41.6, don: -a, renk: '#bdbab1' }); }); } });
  for (const [x, z] of [[-52, -27], [-40, -14], [-40, 16], [-52, 32], [-46, 2]]) fener(y, x, z, P);
  // iç avlular: aynı döşeme, yıldız kenarlı sekizgen havuz; dış yanda yeşil örtülü geçit
  for (const s of [-1, 1]) {
    levha(y, D.meydan, s < 0 ? [[5, -21], [20, -5], [30.2, -12], [46, -28], [28, -47]] : [[4.5, 21.5], [20, 6], [30, 13.7], [49, 33], [28, 53]], P - 0.01, { renk: '#e4e1d8' }); const B = s < 0 ? [[24.5, -42], [29.5, -47.4], [46.6, -30], [41.4, -24.4]] : [[24.2, 47.4], [29.6, 52.8], [49.4, 34.6], [43.8, 28.2]]; duvarlar(y, D.tas, B, 0, P + 4.2); levha(y, D.cati, B, P + 4.25, { renk: YESIL }); kep(y, 'duz', B, P + 4.1, 0.3, 0.35, { renk: BEYAZ });
    y.it(18, P, s < 0 ? -24.5 : 26.5, 0, () => { const yl = [], ic = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; yl.push([Math.cos(a) * (i % 2 ? 3.3 : 4.6), Math.sin(a) * (i % 2 ? 3.3 : 4.6)]); } for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; ic.push([Math.cos(a) * 2.3, Math.sin(a) * 2.3]); } y.prizma('duz', yl, 0.02, 0.3, { renk: '#eceae4' }); levha(y, 'cim', ic.map(a => [a[0] * 1.3, a[1] * 1.3]), 0.33, { renk: '#56683a' }); y.prizma('duz', ic, 0.3, 0.62, { renk: '#dedcd4' }); levha(y, 'su', ic.map(a => [a[0] * 0.86, a[1] * 0.86]), 0.64, { renk: '#5fa3b8' }); y.ince(() => y.govde('duz', 0.5, 0.3, 0.7, 20, { y: 0.6, renk: '#eceae4' })); });
  }
  // çevre yolu ve otopark zemini, çimler, ladinler
  levha(y, 'zemin', [[-94, -88], [108, -85], [108, 98], [-106, 98], [-106, 72], [-93.6, 73.4], [-60, 66], [-45, 55], [-34.2, 52], [0, 0], [-34, -50], [-46, -45], [-66, -57], [-94, -62.3]], 0.07, { renk: '#b9b4a8' });
  for (const q of CIM) { levha(y, 'cim', q, 0.17, { renk: '#64803e' }); kep(y, 'duz', q, 0.05, 0.16, 0.22, { renk: '#d5d2c8' }); }
  const icinde = (p, q) => { let t = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) t = !t; return t; }, kenar = (p, q) => Math.min(...q.map((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); }));
  const adet = [26, 9, 9, 26, 16, 9, 9]; CIM.forEach((q, qi) => { const xs = q.map(a => a[0]), zs = q.map(a => a[1]), T = []; for (let k = 0, i = 0; k < 900 && i < adet[qi]; k++) { const p = [Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), Math.min(...zs) + r() * (Math.max(...zs) - Math.min(...zs))]; if (!icinde(p, q) || kenar(p, q) < 2.2 || T.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 4.2)) continue; T.push(p); i++; ladin(y, p[0], p[1], 5 + r() * 4.5); } });
  for (const [x, z] of [[-94.5, -75], [-46, -58], [35, -60], [60, -62], [80, -40], [96, 0], [80, 54], [55, 80], [30, 90], [-44, 66], [-60, 72], [-98, 82]]) fener(y, x, z, 0.07);
  y.ince(() => { const c = new Ag(); for (let i = 0; i < 17; i++) { const x = -88 + i * 2.7; c.duz([[x - 0.06, 0.1, -92.5], [x + 0.06, 0.1, -92.5], [x + 0.06, 0.1, -87], [x - 0.06, 0.1, -87]], [0, 1, 0]); } y.ekle('duz', c.geo(), { renk: '#f0efe9', uv: 'kutu' }); });
  // halka meydanın dışını çim adalarına bağlayan döşeme
  levha(y, 'zemin', Array.from({ length: 64 }, (_, i) => { const a = i / 64 * Math.PI * 2; return [CX + Math.cos(a) * 73, CZ + Math.sin(a) * 73]; }), 0.045, { renk: '#aaa69c' });
  // ön avluya park etmiş araçlar (fotoğraftaki gibi cephe önünde; sayı ve renk örnektir)
  y.ince(() => { const RK = ['#e9ebec', '#e4e6e7', '#24272b', '#2a2d31', '#8c9397', '#eef0f0', '#b9bfc2', '#dfe2e3']; for (let i = 0; i < 19; i++) { const z = -25.5 + i * 2.75; if (Math.abs(z) < 4 || r() < 0.28) continue; y.it(0, P - 0.1, 0, 0, () => araba(y, -37.5 + r() * 0.5, z, r() < 0.6 ? 0 : Math.PI, RK[(r() * 8) | 0], (r() * 3) | 0)); } for (let i = 0; i < 4; i++) y.it(0, P - 0.1, 0, 0, () => araba(y, -53 - i * 1.1, -13 - i * 3, 0.25, i === 1 ? '#8c9397' : '#e9ebec', i % 3)); });
  // beş bayrak direği (batı meydanı)
  y.ince(() => { for (let i = 0; i < 5; i++) y.bayrak(-139 + i * 0.6, 14 + i * 3.4, 9, { y: 0.13 }); });
}

export function kur() {
  const y = new Yapici(21), D = dokular(); ortaBlok(y, D); anaSalon(y, D); guneyKanat(y, D); kuzeyKanat(y, D); arena(y, D); cevre(y, D); return y.bitir();
}
