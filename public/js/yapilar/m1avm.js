// M1 Konya AVM (2003; halk arasında "M1 Real"), Doç. Dr. Halil Ürün Cd., Selçuklu
// Taban: OSM w491584996. Çatı, ışıklık, klima, otopark düzeni ve mavi boyalı yerler: Esri uydu görüntüsü.
// Cephe ve ölçü oranı: evd.com.tr (ön cephe), emlakrotasi.com.tr, nelerimeshur.com (gece), metro-properties.com.tr (batıya bakış),
//   merhabahaber.com ve Instagram hava fotoğrafı (yeni tabelalar). Giriş kulesi genişliği 14 m kabul edilip yükseklikler orandan okundu:
//   kule 14.6, giriş bloğu 11.2, ana cephe 7.5, revak 4.6 m.
// Tabelalar: "Real" kapandı; yeni hava fotoğrafında yerinde yeşil-turuncu 5M MİGROS var (2021 açılış haberi). LC WAIKIKI yazısının yeri tahmin.
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

/** İnce benek: aynı saydamlıktakiler tek renkle çizilir (her benekte renk dizgesi ayrıştırmak yavaş) */
const benekler = (g, r, n, a, renkler, yer, bx = 2, by = bx) => { for (const c of renkler) for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(${c},${(a * (k + 0.5) / 8).toFixed(4)})`; for (let i = n / renkler.length / 8; i > 0; i--) { const [x, y] = yer(); g.fillRect(x, y, bx, by); } } };
/** Yumuşak lekeler: filtresiz, küçük bir tuvale çizilir ve büyütülerek tek seferde serilir (filtre açıkken her leke ayrı bulanıklık geçişi olur) */
const lekeler = (g, w, h, b, ciz) => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.ceil(w / b / 2)); c.height = Math.max(8, Math.ceil(h / b / 2)); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); ciz(q); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore(); };

/** Aynı çizimi yarı boy tuvale yapar (bellek için) */
const yari = f => (g, w, h, r) => { g.scale(0.5, 0.5); f(g, w * 2, h * 2, r); };

export const OSM = ['w491584996'];
export const GEZ = { aci: 338, egim: 20, uzaklik: 215, hedefY: 5 };

const HD = 7.0, HK = 7.5, CATI = 6.95; // duvar üstü, kep üstü, çatı düzlemi
// güney yüzü düz alınan ana gövde (revak çıkıntıları ayrıca kurulur)
const ANA = [[-204.17, -72.12], [-165.96, -72.26], [-165.95, -70.98], [-145.46, -71.06], [-145.42, -61.16], [54.59, -61.86], [104.91, -62.03], [141.78, -62.17], [141.88, -36.47], [165.15, -36.56], [165.19, -23.99], [194.69, -24.09], [194.62, -41.87], [213.32, -41.93], [213.75, 79.4], [-207.61, 79.4], [-207.76, 38.61], [-213.02, 38.64], [-213.06, 28.03], [-203.82, 27.99], [-203.91, 3.52], [-209.17, 3.54], [-209.21, -10.02], [-203.95, -10.03]];
const GIRIS = [-124.2, 6.2, 125.2]; // girişlerin ekseni (otopark yürüyüş yollarıyla aynı hizada)
const MAVI = '#7fb0d3', KREM = '#eee9dc', ACIK = '#bcd2d1', KIREMIT = '#c4614a';

const KOSE_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
class Ag {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  /** Düz üçgen ya da dörtgen (köşeler paylaşılır); yon: görünmesi gereken taraf */
  duz(Q, yon, U = KOSE_UV) {
    const [a, b, c] = Q, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const L = Math.sqrt(x * x + y * y + z * z) || 1, ters = x * yon[0] + y * yon[1] + z * yon[2] < 0, s = (ters ? -1 : 1) / L; x *= s; y *= s; z *= s;
    const t = this.p.length / 3, m = Q.length; for (let i = 0; i < m; i++) { const j = ters ? m - 1 - i : i, q = Q[j], u = U[j]; this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.u.push(u[0], u[1]); }
    this.i.push(t, t + 1, t + 2); if (m > 3) this.i.push(t, t + 2, t + 3);
  }
  /** yatay levha */
  yer(x0, z0, x1, z1, y) { this.duz([[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]], [0, 1, 0]); }
  /** İki nokta arasında boru; halka köşeleri paylaşılır */
  boru(a, b, r, k = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), s = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e = s.cross(d).normalize(), g = d.clone().cross(e), t = this.p.length / 3;
    for (let i = 0; i <= k; i++) { const q = i / k * Math.PI * 2, c = Math.cos(q), w = Math.sin(q), x = e.x * c + g.x * w, y = e.y * c + g.y * w, z = e.z * c + g.z * w; this.p.push(A.x + x * r, A.y + y * r, A.z + z * r, B.x + x * r, B.y + y * r, B.z + z * r); this.n.push(x, y, z, x, y, z); this.u.push(i & 1, 0, i & 1, 1); if (i < k) { const j = t + i * 2; this.i.push(j, j + 2, j + 3, j, j + 3, j + 1); } }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}

function dokular() {
  const kirli = (g, w, h, r, n, a) => { lekeler(g, w, h, 4, g => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, b = 60 + r() * 300, d = g.createLinearGradient(0, y, 0, y + b); d.addColorStop(0, `rgba(70,60,50,${a * (0.4 + r())})`); d.addColorStop(1, 'rgba(70,60,50,0)'); g.fillStyle = d; const e = 5 + r() * 26; g.fillRect(x, y, e, b); g.fillRect(x, y - h, e, b); } }); };
  const benek = (g, w, h, r, n, a) => benekler(g, r, n, a, ['40,30,20', '255,250,240'], () => [r() * w, r() * h]);
  // Ana cephe: 8 m x 8 m; kuşaklar yüksekliğe göre (gece fotoğrafından: kiremit, bej, ince kiremit, bej, kiremit)
  const cephe = ozelMalzeme('m1Cephe', 512, 512, yari((g, w, h, r) => {
    const Y = m => h * (1 - m / 8), kus = (a, b, c) => { g.fillStyle = c; g.fillRect(0, Y(b), w, Y(a) - Y(b)); };
    kus(0, 0.4, '#dccbab'); kus(0.4, 2.6, '#cf7860'); kus(2.6, 3.5, '#efd4a8'); kus(3.5, 3.9, '#cf7860'); kus(3.9, 6.25, '#f1d8ae'); kus(6.25, 8, '#cf7860');
    benek(g, w, h, r, 13000, 0.08); kirli(g, w, h, r, 26, 0.1);
    for (const m of [0.4, 0.84, 1.28, 1.72, 2.16, 2.6, 3.5, 3.9, 4.7, 5.5, 6.25]) { g.fillStyle = 'rgba(60,34,24,.5)'; g.fillRect(0, Y(m) - 2, w, 4); g.fillStyle = 'rgba(255,240,220,.3)'; g.fillRect(0, Y(m) + 2, w, 2); }
    for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(60,40,30,.4)'; g.fillRect(i * w / 2 + 6, 0, 3, h); }
  }), { olcek: 8, puruz: 0.9, aydinlatma: 0.42 });
  // Giriş blokları: 16 m x 16 m; kiremit taban, mavimsi silme, krem gövde, açık mavi-yeşil üst
  const kule = ozelMalzeme('m1Kule', 512, 512, yari((g, w, h, r) => {
    const Y = m => h * (1 - m / 16), kus = (a, b, c) => { g.fillStyle = c; g.fillRect(0, Y(b), w, Y(a) - Y(b)); };
    kus(0, 0.45, '#d9c7a6'); kus(0.45, 2.5, '#c8674e'); kus(2.5, 2.9, '#a9b9d3'); kus(2.9, 8.2, '#e9e5dc'); kus(8.2, 13, '#b7cdcc'); kus(13, 16, '#ebe8df');
    benek(g, w, h, r, 11000, 0.07); kirli(g, w, h, r, 22, 0.07);
    for (const m of [0.45, 0.86, 1.27, 1.68, 2.09, 2.5, 2.9]) { g.fillStyle = 'rgba(70,40,30,.45)'; g.fillRect(0, Y(m) - 1.5, w, 3); }
    for (const m of [5.6, 8.2, 10.6, 13]) { g.fillStyle = 'rgba(80,90,92,.28)'; g.fillRect(0, Y(m) - 1, w, 2); }
  }), { olcek: 16, puruz: 0.88, aydinlatma: 0.5 });
  // Çatı örtüsü: 32 m; bitümlü şeritler, su akış izleri, yamalar
  const cati = ozelMalzeme('m1Cati', 512, 512, yari((g, w, h, r) => {
    g.fillStyle = '#756d63'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { const v = 92 + r() * 22; g.fillStyle = `rgba(${v + 11},${v + 3},${v - 7},.8)`; for (let x = -r() * 400; x < w;) { const b = 200 + r() * 240; g.fillRect(x, i * h / 30, b, h / 30); x += b; } }
    lekeler(g, w, h, 6, g => { for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.5 ? `rgba(35,30,26,${0.03 + r() * 0.07})` : `rgba(176,168,152,${0.03 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 110, 10 + r() * 46, r() * 0.5, 0, 7); g.fill(); } });
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(28,25,22,.55)'; g.fillRect(0, i * h / 30, w, 2); g.fillStyle = 'rgba(150,143,132,.25)'; g.fillRect(0, i * h / 30 + 2, w, 1.5); }
    for (const x of [0.2, 0.6]) { lekeler(g, w, h, 3, g => { g.fillStyle = 'rgba(178,170,150,.42)'; g.fillRect(x * w - 9, 0, 6, h); g.fillRect(x * w + 5, 0, 5, h); }); g.fillStyle = 'rgba(30,27,24,.5)'; g.fillRect(x * w - 2, 0, 3, h); }
    benek(g, w, h, r, 14000, 0.09);
  }), { olcek: 32, puruz: 0.96, aydinlatma: 0.05 });
  // Otopark: 10 m; parke taş, yağ lekesi
  const yol = ozelMalzeme('m1Yol', 512, 512, yari((g, w, h, r) => {
    g.fillStyle = '#e2ded4'; g.fillRect(0, 0, w, h); const nx = 50, ny = 100;
    for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) { const v = 206 + r() * 34; g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect((i + (j % 2) * 0.5) * w / nx + 0.6, j * h / ny + 0.6, w / nx - 1.2, h / ny - 1.2); }
    lekeler(g, w, h, 7, g => { for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(50,48,46,${0.02 + r() * 0.055})`; g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 60, 8 + r() * 40, r() * 3, 0, 7); g.fill(); } });
  }), { olcek: 10, puruz: 0.95, aydinlatma: 0.1 });
  // Tabelalar: 2 sütun x 8 satır, saydam zemin
  const tabela = ozelMalzeme('m1Tabela', 2048, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.textBaseline = 'alphabetic';
    const yaz = (i, parca, font, zemin) => { const x = (i % 2) * w / 2, y = Math.floor(i / 2) * h / 8, W = w / 2, H = h / 8; if (zemin) { g.fillStyle = zemin; g.fillRect(x + 2, y + 2, W - 4, H - 4); } g.font = font; const top = parca.reduce((a, p) => a + g.measureText(p[0]).width, 0), k = (W - (zemin ? 90 : 16)) / top; g.save(); g.translate(x + (zemin ? 45 : 8), y + H * (zemin ? 0.68 : 0.88)); g.scale(k, 1); let o = 0; for (const [m, c] of parca) { g.fillStyle = c; g.fillText(m, o, 0); o += g.measureText(m).width; } g.restore(); };
    yaz(0, [['AVŞAR SİNEMA', '#2836d8']], '900 118px "Arial Black", Arial'); yaz(1, [['KOTON', '#fbfbf8']], '900 122px "Arial Black", Arial');
    yaz(2, [['Ayakkabı Dünyası', '#f5f5f2']], 'italic 600 74px Georgia', '#1d2224'); yaz(3, [['FLO', '#ffb12a']], '900 128px Arial');
    yaz(4, [['DOĞAN ÇANTA', '#f4f4f1']], '800 122px Arial'); yaz(5, [['DEICHMANN', '#2fb24a']], '800 124px Arial');
    yaz(6, [['5M ', '#2fae5b'], ['MİGROS', '#f07a22']], '900 122px "Arial Black", Arial'); yaz(7, [['STARBUCKS', '#fbfbf8']], '900 122px Arial');
    yaz(8, [['LC WAIKIKI', '#f6f7fb']], '800 82px Arial', '#1c2f6e'); yaz(9, [['Media', '#e01a22'], ['Markt', '#e01a22']], '900 122px Arial');
    yaz(10, [['OTOPARK  P', '#ffffff']], '800 82px Arial', '#2457a8'); yaz(11, [['M1 KONYA', '#ffffff']], '900 80px Arial', '#b22930');
  }, { saydam: true, puruz: 0.5, aydinlatma: 1.3 });
  return { cephe, kule, cati, yol, tabela };
}

/** Basık (yay) kemerli ya da düz açıklıklı duvar; +z'ye bakar */
function acikDuvar(y, mal, gen, yuk, kalin, delik, o = {}) {
  const s = new THREE.Shape([[-gen / 2, 0], [gen / 2, 0], [gen / 2, yuk], [-gen / 2, yuk]].map(a => new THREE.Vector2(...a)));
  for (const d of delik) { const w = d.gen / 2, y0 = Math.max(d.y || 0, 0.004), k = d.sehim || 0, p = [[d.x - w, y0], [d.x + w, y0]], t = y0 + d.yuk; if (!k) p.push([d.x + w, t], [d.x - w, t]); else { const R = (w * w + k * k) / (2 * k), a = Math.asin(w / R); for (let i = 0; i <= 24; i++) { const q = a - 2 * a * i / 24; p.push([d.x + Math.sin(q) * R, t - R + Math.cos(q) * R]); } } s.holes.push(new THREE.Path(p.map(a => new THREE.Vector2(...a)))); }
  const g = new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -kalin); y.ekle(mal, g, o);
}
/** Yay kemer silmesi (levha halka) */
function yaySilme(y, mal, gen, sehim, tepe, kalinlik, derin, o) {
  const w = gen / 2, R = (w * w + sehim * sehim) / (2 * sehim), a = Math.asin(w / R), n = 24, dis = [], ic = []; for (let i = 0; i <= n; i++) { const q = -a + 2 * a * i / n; ic.push([Math.sin(q) * R, tepe - R + Math.cos(q) * R]); dis.push([Math.sin(q) * (R + kalinlik), tepe - R + Math.cos(q) * (R + kalinlik)]); }
  const s = new THREE.Shape([...ic, ...dis.reverse()].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: derin, bevelEnabled: false }); y.ekle(mal, g, o);
}
/** Camlı doğrama: ortası x=0, tabanı y=0, z=0 düzleminde */
function camCephe(y, gen, yuk, nx, ny, o = {}) {
  y.it(o.x || 0, o.y || 0, o.z || 0, o.don || 0, () => {
    const g = new THREE.PlaneGeometry(gen, yuk); g.translate(0, yuk / 2, 0); y.ekle('cam', g, { renk: o.camRenk || '#33474f' });
    y.ince(() => { for (let i = 0; i <= nx; i++) y.kutu('metal', 0.08, yuk, 0.14, { x: -gen / 2 + i * gen / nx, z: 0.05, renk: '#dfe5e6' }); for (let j = 0; j <= ny; j++) y.kutu('metal', gen, 0.08, 0.13, { y: j * yuk / ny - (j ? 0.08 : 0), z: 0.05, renk: '#dfe5e6' }); });
  });
}
/** Çokgen kenarlarına parapet kepi */
function kep(y, P, y0, h, kal, renk, tas = 0.12) { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); y.kutu('duz', L + tas * 2, h, kal, { x: (a[0] + b[0]) / 2, y: y0, z: (a[1] + b[1]) / 2, don: -Math.atan2(dz, dx), renk }); } }
function duvarlar(y, mal, P, y0, y1, o = {}) { const p = []; const alan = P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0); for (let i = 0; i < P.length; i++) { let a = P[i], b = P[(i + 1) % P.length]; if (alan > 0) [a, b] = [b, a]; p.push([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]); } y.yuzler(mal, p, { uv: 'kutu', ...o }); }
function catiLevha(y, mal, P, h, o = {}) { const g = new THREE.ShapeGeometry(new THREE.Shape(P.map(a => new THREE.Vector2(a[0], -a[1])))); g.rotateX(-Math.PI / 2); y.ekle(mal, g, { y: h, ...o }); }
const dik = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Kabartma harfli tabela: üst üste levhalarla kalınlık */
function tabela(y, D, i, x, h, z, gen, yuk, don = 0) {
  const u0 = (i % 2) / 2, v1 = 1 - Math.floor(i / 2) / 8, lev = [[0, 0.35], [0.05, 0.35], [0.1, 0.4], [0.15, 0.45], [0.2, 1]];
  y.it(x, h, z, don, () => { for (const [d, t] of lev) { const a = new Ag(); a.duz([[-gen / 2, 0, d], [gen / 2, 0, d], [gen / 2, yuk, d], [-gen / 2, yuk, d]], [0, 0, 1], [[u0 + 0.001, v1 - 0.124], [u0 + 0.499, v1 - 0.124], [u0 + 0.499, v1 - 0.001], [u0 + 0.001, v1 - 0.001]]); y.ekle(D.tabela, a.geo(), { uv: 'aynen', ton: t }); } });
}

function m1Logo(y, x, h, z, olcek) {
  const M = [[0, 0], [0, 121], [31, 121], [58, 82], [87, 121], [117, 121], [117, 0], [84, 0], [84, 63], [58, 28], [32, 63], [32, 0]];
  const B = [[145, 141], [146, 18], [164, 26], [164, 7], [103, -23], [96, -8], [117, 2], [114, 72], [104, 68], [104, 84]];
  const sis = (P, k) => { const mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = P.reduce((a, p) => a + p[1], 0) / P.length; return P.map(p => [p[0] + Math.sign(p[0] - mx) * k, p[1] + Math.sign(p[1] - my) * k]); };
  const c = (P, d, z0, renk) => { const s = new THREE.Shape(P.map(p => new THREE.Vector2((p[0] - 82) * olcek, p[1] * olcek))); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); y.ekle('duz', g, { x, y: h, z: z + z0, renk }); };
  c(sis(M, 3), 0.95, 0, '#17181a'); c(M, 0.12, 0.95, '#d3121f'); c(sis(B, 3), 1.05, 0.25, '#17181a'); c(B, 0.12, 1.3, '#f7d417');
  y.ince(() => { for (const s of [-1.6, 0.4, 1.7]) { y.kutu('metal', 0.12, 0.12, 0.9, { x: x + s, y: h + 0.8, z: z - 0.4, renk: '#6d7577' }); y.kutu('metal', 0.1, 2, 0.1, { x: x + s, y: h + 0.6, z: z - 0.1, renk: '#6d7577' }); } });
}

/** Doğu ve batı girişi: arkada uzun blok, önde kule kapı */
function buyukGiris(y, D, xc) {
  y.it(xc, 0, 0, 0, () => {
    const H = 11.2, W = 12.6, T = 14.6, ZB = 84.6, ZT = 88.6;
    // uzun blok (çatının üstünde açık mavi yan duvar)
    duvarlar(y, D.kule, [[-W, 30], [W, 30], [W, 79.4], [-W, 79.4]], CATI - 0.2, H - 0.5); catiLevha(y, D.cati, dik(-W, 30, W, ZB), H - 0.45); kep(y, dik(-W, 30, W, ZB), H - 0.5, 0.55, 0.5, MAVI);
    // kanatlar: iki yanda ayak + açıklık + mavi saçak
    for (const s of [-1, 1]) {
      y.kutu(D.kule, 2, H - 0.5, 2, { x: s * (W - 1), z: ZB - 1 }); y.kutu(D.kule, W - 7, H - 0.5 - 6.4, 0.8, { x: s * (W + 7) / 2, y: 6.4, z: ZB - 0.4 });
      y.kutu(D.kule, 0.5, H - 0.5, 5.2, { x: s * (W - 0.25), z: ZB - 2.6 - 2 }); y.kutu(D.kule, 0.9, 6.4, 0.9, { x: s * 8.1, z: ZB - 1.4 });
      camCephe(y, W - 7, 6.4, 3, 4, { x: s * (W + 7) / 2, z: 80.2 }); y.kutu('duz', W - 7, 0.15, 5, { x: s * (W + 7) / 2, y: 6.4, z: ZB - 2.7, renk: KREM });
      const a = new Ag(), x0 = s > 0 ? 7 : -W + 2, x1 = s > 0 ? W - 2 : -7; a.duz([[x0, 6.1, ZB + 1.5], [x1, 6.1, ZB + 1.5], [x1, 7.3, ZB], [x0, 7.3, ZB]], [0, 1, 1]); a.duz([[x0, 6.0, ZB + 1.5], [x1, 6.0, ZB + 1.5], [x1, 7.2, ZB], [x0, 7.2, ZB]], [0, -1, -1]); y.ekle('metal', a.geo(), { renk: '#8fb2c8', uv: 'kutu' });
      y.ince(() => { for (let i = 0; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6; const b = new Ag(); b.boru([x, 6.13, ZB + 1.5], [x, 7.33, ZB], 0.04, 4); if (i % 3 === 0) b.boru([x, 5.2, ZB], [x, 6.05, ZB + 1.4], 0.04, 5); y.ekle('metal', b.geo(), { renk: '#a9c3d2' }); } });
    }
    // kule: önü kemerli, yanları kapalı
    acikDuvar(y, D.kule, 14, T - 0.6, 1.1, [{ x: 0, gen: 9.1, yuk: 9, sehim: 1.35 }], { z: ZT });
    for (const s of [-1, 1]) { y.kutu(D.kule, 0.6, T - 0.6, ZT - 1.1 - 68, { x: s * 6.7, z: (68 + ZT - 1.1) / 2 }); y.kutu(D.kule, 2.4, 8.2, 1.4, { x: s * 5.75, z: ZT - 1.75 }); }
    y.kutu(D.kule, 14, T - 0.6 - (H - 0.6), 0.5, { y: H - 0.6, z: 68.25 }); catiLevha(y, D.cati, dik(-7, 68, 7, ZT), T - 0.55); kep(y, dik(-7, 68, 7, ZT), T - 0.6, 0.6, 0.55, MAVI, 0.25);
    yaySilme(y, 'duz', 9.1, 1.35, 9.01, 0.75, 0.16, { z: ZT, renk: KREM });
    // kemerin içi: krem tonoz, cam cephe, kapılar
    const n = 12, w = 4.55, k = 1.35, R = (w * w + k * k) / (2 * k), a0 = Math.asin(w / R), t = new Ag(); for (let i = 0; i < n; i++) { const q = [i, i + 1].map(j => { const b = -a0 + 2 * a0 * j / n; return [Math.sin(b) * R, 8.98 - R + Math.cos(b) * R]; }); t.duz([[q[0][0], q[0][1], ZT - 1], [q[1][0], q[1][1], ZT - 1], [q[1][0], q[1][1], 82.6], [q[0][0], q[0][1], 82.6]], [0, -1, 0]); } y.ekle('duz', t.geo(), { renk: '#efe3c4', uv: 'kutu' });
    camCephe(y, 9.6, 6.2, 6, 4, { z: 83 }); y.kutu('duz', 9.6, 3, 0.4, { y: 6.2, z: 82.8, renk: '#eadfc6' });
    y.ince(() => {
      for (const x of [-2.4, 0, 2.4]) { y.kutu('cam', 2, 2.3, 0.1, { x, z: 83.25, renk: '#5b7680' }); for (const s of [-1, 0, 1]) y.kutu('metal', 0.07, 2.35, 0.14, { x: x + s, z: 83.3, renk: '#c9d0d1' }); y.kutu('metal', 2.1, 0.3, 0.24, { x, y: 2.3, z: 83.3, renk: '#c9d0d1' }); }
      for (const s of [-1, 1]) for (const x of [5.4, 6.4]) y.kutu('duz', 0.8, 1, 0.08, { x: s * x, y: 1.3, z: ZT + 0.03, renk: x > 6 ? '#e8b84a' : '#c8674e' });
      for (const s of [-1, 1]) { y.govde('duz', 0.55, 0.55, 0.3, 20, { x: s * 5.6, y: 11.3, z: ZT + 0.05, renk: '#f5f1e4' }); y.kutu('duz', 0.5, 0.5, 0.4, { x: s * 5.6, y: 10.6, z: ZT + 0.2, renk: '#e3e5e0' }); }
      const b = new Ag(); b.boru([-7, 1.05, ZT + 0.35], [-4.6, 1.05, ZT + 0.35], 0.04, 6); b.boru([4.6, 1.05, ZT + 0.35], [7, 1.05, ZT + 0.35], 0.04, 6); y.ekle('metal', b.geo(), { renk: '#b9c0c1' });
    });
    y.lamba(-5.6, 11.3, ZT + 0.6, '#ffe3a8', 3); y.lamba(5.6, 11.3, ZT + 0.6, '#ffe3a8', 3);
    m1Logo(y, 0.2, 12.4, ZT + 0.55, 0.0363);
    // blok çatısı: ışıklıklar, klima, anten direkleri
    isiklik(y, 0, 36, 4, 4, H - 0.45); isiklik(y, 0, 50, 4, 12, H - 0.45); isiklik(y, 0, 62.5, 4, 4, H - 0.45);
    y.ince(() => klima(y, -7, 56.5, 7, 3, H - 0.45, 2.4)); y.ince(() => { for (const [x, z] of [[-4.5, 60], [-10.5, 60]]) { const b = new Ag(); b.boru([x, H - 0.4, z], [x, H + 5, z], 0.09, 6); for (let i = 0; i < 3; i++) { const q = i * 2.1; b.boru([x, H + 1.5, z], [x + Math.cos(q) * 1.6, H - 0.4, z + Math.sin(q) * 1.6], 0.04, 4); } y.ekle('metal', b.geo(), { renk: '#8c9496' }); for (let i = 0; i < 3; i++) { const q = i * 2.1; y.kutu('duz', 0.35, 1.9, 0.2, { x: x + Math.cos(q) * 0.45, y: H + 3, z: z + Math.sin(q) * 0.45, don: -q + Math.PI / 2, renk: '#e6e8e6' }); } } });
    y.engel(0, 57.3, 25.2, 54.6, H); y.engel(0, 78.3, 14, 20.6, T + 2.8);
  });
}

/** Orta giriş: alçak kule, iki yanında üstü pencereli beyaz kanatlar */
function ortaGiris(y, D) {
  y.it(GIRIS[1], 0, 0, 0, () => {
    const T = 11.4, ZT = 86.6, H = 8.2, ZB = 85, W = 18;
    duvarlar(y, D.kule, [[-7.4, 41], [7.4, 41], [7.4, 80], [-7.4, 80]], CATI - 0.2, 10.2); catiLevha(y, D.cati, dik(-7.4, 41, 7.4, ZT), 10.25); kep(y, dik(-7.4, 41, 7.4, ZT - 0.4), 10.2, 0.5, 0.5, MAVI);
    acikDuvar(y, D.kule, 14.2, T - 0.5, 1, [{ x: 0, gen: 8.2, yuk: 7.6, sehim: 1.5 }], { z: ZT }); for (const s of [-1, 1]) y.kutu(D.kule, 0.6, 10.2, 6.5, { x: s * 6.8, z: ZT - 4.2 }); y.kutu('duz', 14.6, 0.55, 1.5, { y: T - 0.5, z: ZT - 0.45, renk: MAVI });
    yaySilme(y, 'duz', 8.2, 1.5, 7.61, 0.65, 0.16, { z: ZT, renk: KREM });
    camCephe(y, 13, 7.4, 8, 4, { z: 81.5 }); y.kutu('duz', 13, 0.2, 5, { y: 7.65, z: 83.6, renk: '#efe3c4' });
    m1Logo(y, 0.2, 9.4, ZT + 0.55, 0.031);
    for (const s of [-1, 1]) {
      const x = s * (W + 7.1) / 2, g = W - 7.1; acikDuvar(y, 'duz', g, H - 0.4, 0.7, [{ x: -g / 4, gen: 4.2, yuk: 3.6, sehim: 0.8 }, { x: g / 4, gen: 4.2, yuk: 3.6, sehim: 0.8 }, { x: -g / 4, y: 4.9, gen: 3.4, yuk: 1.7 }, { x: g / 4, y: 4.9, gen: 3.4, yuk: 1.7 }], { x, z: ZB, renk: KREM });
      y.kutu('duz', 0.6, H - 0.4, 5, { x: s * (W - 0.3), z: ZB - 3.2, renk: KREM }); catiLevha(y, D.cati, s > 0 ? dik(7.1, 79, W, ZB) : dik(-W, 79, -7.1, ZB), H - 0.45); kep(y, s > 0 ? [[7.1, ZB - 0.3], [W, ZB - 0.3]] : [[-W, ZB - 0.3], [-7.1, ZB - 0.3]], H - 0.4, 0.45, 0.8, MAVI); y.kutu('duz', 0.8, 0.45, 6, { x: s * (W - 0.3), y: H - 0.4, z: 82.2, renk: MAVI });
      for (const q of [-1, 1]) { camCephe(y, 3.4, 1.7, 3, 1, { x: x + q * g / 4, y: 4.9, z: ZB - 0.4 }); yaySilme(y, 'duz', 4.2, 0.8, 3.61, 0.28, 0.12, { x: x + q * g / 4, z: ZB, renk: MAVI }); }
      y.kutu('duz', g - 1, 0.15, 5, { x, y: 4.2, z: ZB - 3.2, renk: '#e8dfca' }); for (const q of [-g / 2 + 0.45, 0, g / 2 - 0.45]) y.kutu('duz', 0.94, 0.9, 0.76, { x: x + q, z: ZB - 0.36, renk: KIREMIT });
    }
    isiklik(y, 0, 50.5, 4, 4, 10.25); y.ince(() => klima(y, 1.5, 64, 5, 3, 10.25, 2));
    y.engel(0, 63.8, 14.8, 45.6, 11.4); y.engel(0, 82.2, 36, 6, H);
  });
}

function isiklik(y, x, z, gx, gz, h) {
  y.it(x, h, z, 0, () => {
    y.kutu('duz', gx + 0.4, 0.55, gz + 0.4, { renk: '#e7ebe8' });
    const a = gx / 2, b = gz / 2, m = Math.max(0, b - a), t = 1.75, K = [[-a, 0.56, -b], [a, 0.56, -b], [a, 0.56, b], [-a, 0.56, b]], U = [[0, t, -m], [0, t, m]];
    y.yuzler('cam', [[K[2], K[1], U[0], U[1]], [K[0], K[3], U[1], U[0]], [K[3], K[2], U[1]], [K[1], K[0], U[0]]], { renk: '#5b7f96' });
    y.ince(() => { const c = new Ag(), e = (p, q, r = 0.07) => c.boru(p, q, r, 5); e(K[0], U[0]); e(K[1], U[0]); e(K[2], U[1]); e(K[3], U[1]); if (m) e(U[0], U[1]); for (let i = 0; i < 4; i++) e(K[i], K[(i + 1) % 4], 0.09); const nz = Math.max(1, Math.round(gz / 2)); for (let i = 1; i < nz; i++) { const zz = -b + gz * i / nz, u = Math.abs(zz) <= m ? 1 : (b - Math.abs(zz)) / a; for (const s of [-1, 1]) e([s * a, 0.56, zz], [s * a * (1 - u), 0.56 + (t - 0.56) * u, zz], 0.045); } for (const s of [-1, 1]) e([0, 0.56, s * b], [0, t, s * m], 0.045); y.ekle('metal', c.geo(), { renk: '#d9e6ec' }); });
  });
}
/** Çatı klima ünitesi: çelik ayaklı gövde, panjurlu yüz, üstte pervaneler */
function klima(y, x, z, gx, gz, h, yuk = 2.4) {
  y.it(x, h, z, 0, () => {
    const u = gx >= gz, L = u ? gx : gz, B = u ? gz : gx; y.it(0, 0, 0, u ? 0 : Math.PI / 2, () => {
      for (let i = 0; i <= Math.round(L / 3); i++) for (const s of [-1, 1]) y.kutu('metal', 0.12, 0.7, 0.12, { x: -L / 2 + 0.2 + i * (L - 0.4) / Math.round(L / 3), z: s * (B / 2 - 0.15), renk: '#767d7e' });
      y.kutu('metal', L, 0.14, B, { y: 0.6, renk: '#8a9192' }); y.kutu('duz', L - 0.3, yuk, B - 0.4, { y: 0.74, renk: '#e3e6e3' });
      const n = Math.max(1, Math.round(L / 2)); for (let i = 0; i < n; i++) { const xx = -L / 2 + (i + 0.5) * L / n; y.kutu('duz', 0.06, yuk, B - 0.34, { x: xx - L / n / 2 + 0.16, y: 0.74, renk: '#a9afae' }); for (const s of [-1, 1]) y.kutu('duz', L / n * 0.62, yuk * 0.5, 0.06, { x: xx, y: 1 + yuk * 0.2, z: s * (B / 2 - 0.2), renk: '#878f8f' }); y.govde('metal', Math.min(0.75, L / n * 0.4), Math.min(0.75, L / n * 0.4), 0.22, 14, { x: xx, y: 0.74 + yuk, renk: '#5e6668', duz: false }); }
    });
  });
}

/** Revak: sütunlar, mavi kemer silmesi, mavi metal sundurma */
function revak(y, x0, x1, yanSol, yanSag) {
  const L = x1 - x0, n = Math.max(1, Math.round(L / 5.6)), a = L / n, ZF = 84.4, k = 0.85;
  y.it((x0 + x1) / 2, 0, 0, 0, () => {
    const d = []; for (let i = 0; i < n; i++) d.push({ x: -L / 2 + (i + 0.5) * a, gen: a - 0.95, yuk: 3.35, sehim: k });
    acikDuvar(y, 'duz', L, 4.35, 0.7, d, { z: ZF, renk: KREM });
    for (const q of d) yaySilme(y, 'duz', q.gen, k, 3.36, 0.24, 0.1, { x: q.x, z: ZF, renk: MAVI });
    y.kutu('duz', L + 0.3, 0.3, 0.95, { y: 4.35, z: ZF - 0.35, renk: MAVI });
    const c = new Ag(); c.duz([[-L / 2 - 0.15, 4.66, ZF + 0.3], [L / 2 + 0.15, 4.66, ZF + 0.3], [L / 2 + 0.15, 5.7, 79.42], [-L / 2 - 0.15, 5.7, 79.42]], [0, 1, 0]); y.ekle('metal', c.geo(), { renk: '#9cc0d6', uv: 'kutu' });
    const alt = new Ag(); alt.duz([[-L / 2, 4.3, ZF - 0.6], [L / 2, 4.3, ZF - 0.6], [L / 2, 4.3, 79.42], [-L / 2, 4.3, 79.42]], [0, -1, 0]); y.ekle('duz', alt.geo(), { renk: '#d9cbb0', uv: 'kutu' });
    for (const [s, v] of [[-1, yanSol], [1, yanSag]]) if (v) { y.yuzler('duz', [[[s * L / 2, 0, 79.42], [s * L / 2, 0, 79.4 + 0.5], [s * L / 2, 4.3, 79.9], [s * L / 2, 4.3, 79.42]]], { renk: KREM }); y.kutu('duz', 0.5, 0.7, ZF - 79.6, { x: s * (L / 2 - 0.25), y: 3.65, z: (ZF + 79.2) / 2, renk: KREM }); y.yuzler('duz', [s > 0 ? [[L / 2, 4.3, ZF], [L / 2, 4.3, 79.42], [L / 2, 5.65, 79.42]] : [[-L / 2, 4.3, 79.42], [-L / 2, 4.3, ZF], [-L / 2, 5.65, 79.42]]], { renk: MAVI }); }
    y.ince(() => {
      const r = new Ag(); for (let i = 0; i <= Math.round(L / 0.6); i++) { const x = -L / 2 + i * L / Math.round(L / 0.6); r.boru([x, 4.69, ZF + 0.3], [x, 5.73, 79.45], 0.035, 3); } r.boru([-L / 2, 4.62, ZF + 0.36], [L / 2, 4.62, ZF + 0.36], 0.09, 6); y.ekle('metal', r.geo(), { renk: '#b3d0e0' });
      for (let i = 0; i <= n; i++) y.kutu('duz', 1.05, 0.35, 0.86, { x: -L / 2 + i * a + (i === 0 ? 0.3 : i === n ? -0.3 : 0), z: ZF - 0.35, renk: '#d8c5a3' });
      // revak arkasında vitrin ve kapılar
      for (let i = 0; i < n; i++) if (i % 3 === 1) camCephe(y, 3.2, 2.8, 3, 2, { x: -L / 2 + (i + 0.5) * a, z: 79.5 });
    });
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
export function araba(y, x, z, don, renk, tip) {
  const [govde, cam, tavan] = kasaG[tip];
  y.it(x, 0.1, z, don, () => {
    y.ekle('metal', govde, { renk }); y.ekle('cam', cam, { renk: '#273238' }); y.ekle('metal', tavan, { renk });
    y.ekle('duz', TEKER, { renk: '#1f2225' }); y.ekle('metal', JANT, { renk: '#b4babc' }); y.ekle('duz', FAR[tip][0], { renk: '#f0f2f0', uv: 'kutu' }); y.ekle('duz', FAR[tip][1], { renk: '#a01c1c', uv: 'kutu' });
  });
}

function otopark(y, D) {
  const SIN = 400, sinir = (x, z1) => Math.min(z1, 246.5);
  // zemin: ön kaldırım, otopark, arka servis alanı
  catiLevha(y, D.yol, [[-215.5, 91.2], [-215.5, 247], [180.5, 247], [180.5, 131], [214, 131], [214, 91.2]], 0.08, { renk: '#cfc9bc' });
  const kal = new Ag(); kal.yer(-212, 79.2, 214, 91.2, 0.16); y.ekle('zemin', kal.geo(), { renk: '#c99f86', uv: 'kutu' }); y.kutu('duz', 426, 0.2, 0.25, { x: 1, z: 91.3, renk: '#c8c4ba' });
  const N = new Ag(); N.yer(-143, -98, 140, -60, 0.1); y.ekle(D.yol, N.geo(), { renk: '#b9b4a9', uv: 'kutu' });
  // yürüyüş yolları
  const PROM = [[-128.5, -120], [1.2, 11.2], [62.7, 69.2], [120.5, 130]], pr = new Ag(); for (const [a, b] of PROM) for (const [z0, z1] of [[91.4, 183], [190, 240]]) { const e = sinir(Math.max(Math.abs(a), Math.abs(b)), z1); if (e > z0 + 4) pr.yer(a, z0, b, e, 0.15); } y.ekle('zemin', pr.geo(), { renk: '#c69a82', uv: 'kutu' });
  { const t = new Ag(), k = new Ag(); for (const [a, b] of PROM) for (const [z0, z1] of [[96, 182], [191, 244]]) for (const [p, q] of [[a, a + 1.9], [b - 1.9, b]]) { t.yer(p, z0, q, z1, 0.2); k.yer(p - 0.14, z0 - 0.14, q + 0.14, z1 + 0.14, 0.18); } y.ekle('cim', t.geo(), { renk: '#8a7550', uv: 'kutu' }); y.ekle('duz', k.geo(), { renk: '#cbc7bc', uv: 'kutu' }); }
  const BLOK = [[-206, -195.5], [-188, -177.5], [-168, -157.5], [-151, -140.5], [-133.8, -128.8], [-118.8, -113.8], [-107.5, -97], [-90, -79.5], [-73, -62.5], [-55.5, -45], [-38.5, -28], [-21, -10.5], [-4, 1], [12, 17], [23.5, 34], [40.5, 51], [57.5, 62.5], [79, 89.5], [98, 108.5], [115, 120], [131, 136], [141, 151.5], [158, 168.5], [176, 181]];
  const MAVIK = new Set([3, 4, 5, 6, 11, 12, 13, 14, 19, 20]), taban = new Ag(), mavi = new Ag(), cizgi = new Ag(), yesil = new Ag(), bordur = new Ag(), r = rastgele(5);
  const RENK = ['#e9ebec', '#e4e6e7', '#eef0f0', '#24272b', '#2f3338', '#8c9397', '#a3a9ac', '#dfe2e3', '#8a2024', '#31415f', '#5c6468', '#d8d5cc', '#3a3e42'];
  BLOK.forEach(([a, b], bi) => {
    const cift = b - a > 7, m = (a + b) / 2, ortaya = Math.min(...GIRIS.map(g => Math.abs(g - m)));
    for (const [z0, z1] of [[94.5, 180], [193, 244]]) {
      if (bi < 2 && z0 < 100) continue;
      const e = sinir(Math.max(Math.abs(a), Math.abs(b)), z1); if (e < z0 + 8) continue; taban.yer(a, z0, b, e, 0.12); const ms = MAVIK.has(bi) && z0 < 100 ? 113 : 0; if (ms) mavi.yer(a + 0.1, z0 + 0.2, b - 0.1, ms, 0.145);
      const n = Math.floor((e - z0) / 2.5);
      for (let i = 0; i <= n; i++) { const z = z0 + i * 2.5; cizgi.yer(a, z - 0.06, b, z + 0.06, 0.17); }
      if (cift) cizgi.yer(m - 0.06, z0, m + 0.06, z0 + n * 2.5, 0.171);
      for (let i = 0; i < n; i++) for (const s of cift ? [-1, 1] : [0]) { const z = z0 + (i + 0.5) * 2.5, dol = (z0 < 100 ? 0.585 - (z - 95) / 150 : 0.1) * (ortaya < 30 ? 1 : 0.55); if (r() < dol) y.ince(() => araba(y, m + s * (b - a) / 4 + (r() - 0.5) * 0.5, z + (r() - 0.5) * 0.25, r() < 0.5 ? 0 : Math.PI, RENK[(r() * RENK.length) | 0], (r() * 3) | 0)); }
      // sıra başlarında çalı adacığı
      for (const z of [z0 - 1.6, e + 1.4]) { if (Math.hypot(m, z) > SIN) continue; const h = (b - a) / 2; yesil.yer(a, z - 1.1, b, z + 1.1, 0.2); bordur.yer(a - 0.15, z - 1.25, b + 0.15, z + 1.25, 0.18); y.ince(() => cit(y, m, z, b - a - 0.6, 1.9, 0.75 + r() * 0.35, r)); }
      if (cift && bi % 2) y.ince(() => { for (let z = z0 + 12; z < e - 6; z += 15) y.agac(m, z, 4.6 + r() * 2, 'cinar'); });
    }
  });
  y.ekle(D.yol, taban.geo(), { renk: '#d9cfb8', uv: 'kutu' }); y.ekle('zemin', mavi.geo(), { renk: '#7d92c2', uv: 'kutu' }); y.ekle('duz', cizgi.geo(), { renk: '#f1f0ea', uv: 'kutu' }); y.ekle('duz', bordur.geo(), { renk: '#cbc7bc', uv: 'kutu' }); y.ekle('cim', yesil.geo(), { renk: '#5d6b36', uv: 'kutu' });
  { const q = new Ag(), k = new Ag(); for (const x of [191, 201.5, 211]) { q.yer(x - 2.4, 95, x + 2.4, 128, 0.16); k.yer(x - 2.6, 94.8, x + 2.6, 128.2, 0.13); } y.ekle('zemin', q.geo(), { renk: '#c69a82', uv: 'kutu' }); y.ekle('duz', k.geo(), { renk: '#cbc7bc', uv: 'kutu' }); }
  lunapark(y);
  y.ince(() => {
    // yürüyüş yolu kenarında çalılar, tek ağaçlı yolda sıra ağaçlar, metal banklar
    for (const [a, b] of PROM) for (let z = 97; z < Math.min(180, sinir(Math.max(Math.abs(a), Math.abs(b)), 180)); z += 4.7) for (const x of [a + 0.95, b - 0.95]) { if (b - a < 8) y.agac(x, z, 2.6, 'cali'); else if (r() < 0.22) y.agac(x, z, 3.2 + r() * 1.2, 'cinar'); else cit(y, x, z, 1.5, 3.6, 0.9 + r() * 0.5, r); }
    for (const g of [-124.2, 6.2, 125.2]) for (const s of [-1, 1]) { const b = new THREE.CylinderGeometry(0.45, 0.45, 2.6, 16, 1, false, 0, Math.PI * 1.5); b.rotateX(Math.PI / 2); y.ekle('metal', b, { x: g + s * 3, y: 0.55, z: 95, renk: '#c5cacb' }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = GIRIS[0] + s * 3.3, z = 100 + i * 7; y.govde('metal', 0.05, 0.03, 5.2, 6, { x, y: 0.1, z, renk: '#8c9496' }); const g = new THREE.PlaneGeometry(0.9, 3.4, 3, 6), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / 3.4 + 0.5; p.setX(j, (p.getX(j) + 0.45) * (1 - 0.35 * t * t)); p.setZ(j, 0.08 * Math.sin(p.getX(j) * 5 + t * 6)); } g.computeVertexNormals(); y.ekle('duz', g, { x, y: 3.55, z, don: 0.4 * Math.sin(i * 2.1), renk: i % 2 ? '#e7e8e8' : '#6d6f78' }); }
    // büyük mavi ladinler (giriş kulelerinin iki yanı)
    for (const g of GIRIS) for (const s of [-1, 1]) { y.kutu('duz', 2.6, 0.2, 2.6, { x: g + s * 9, y: 0.12, z: 90.5, renk: '#b98f7a' }); ladin(y, g + s * 9, 90.5, 7.2 + r() * 1.2); }
    for (const x of [-100, -92, -20, 29, 36, 74, 86, 98, 147, 160, 172]) ladin(y, x, 88.8, 4.6 + r() * 1.4);
    // kaldırım babaları
    const b = new Ag(); for (let x = -204; x <= 206; x += 2) if (GIRIS.every(g => Math.abs(x - g) > 1.5)) b.boru([x, 0.1, 91], [x, 1.05, 91], 0.06, 7); y.ekle('metal', b.geo(), { renk: '#7f8789' }); const c = new Ag(); for (let x = -204; x <= 206; x += 2) if (GIRIS.every(g => Math.abs(x - g) > 1.5)) c.boru([x, 0.88, 91], [x, 1.06, 91], 0.07, 7); y.ekle('duz', c.geo(), { renk: '#c33a2a' });
    // alışveriş arabası durakları: mavi yay çatılı (yerleri hava fotoğrafından yaklaşık)
    for (const [x, z] of [[-145.7, 150], [-102.2, 134], [-50.2, 150], [-15.7, 134], [28.7, 150], [84, 134], [103.2, 150], [146, 134]]) y.it(x, 0.1, z, 0, () => { for (const a of [-1.8, 1.8]) for (const c of [-2, 2]) y.kutu('duz', 0.35, 2.5, 0.35, { x: a, z: c, renk: KREM }); const t = new Ag(); for (let i = 0; i < 10; i++) { const q = [i, i + 1].map(j => [-2.4 + 4.8 * j / 10, 2.5 + 0.75 * Math.sin(Math.PI * j / 10)]); t.duz([[q[0][0], q[0][1], 2.5], [q[1][0], q[1][1], 2.5], [q[1][0], q[1][1], -2.5], [q[0][0], q[0][1], -2.5]], [0, 1, 0]); } y.ekle('metal', t.geo(), { renk: '#8fb9d3', uv: 'kutu' }); for (const s of [-1, 1]) y.kutu('metal', 0.05, 1, 4, { x: s * 1.1, renk: '#9aa2a4' }); });
  });
  // aydınlatma direkleri: 18 m, dört-altı projektörlü başlık (uyduda gölge boyundan)
  for (const x of [-146, -86, -33.5, 28.5, 84.3, 143]) for (const z of [116, 169, 219]) { if (Math.hypot(x, z) > SIN) continue; y.govde('metal', 0.22, 0.12, 18, 10, { x, z, renk: '#8f979a' }); y.ince(() => { y.kutu('metal', 3, 0.15, 0.15, { x, y: 17.9, z, renk: '#7f878a' }); y.kutu('metal', 0.15, 0.15, 3, { x, y: 17.9, z, renk: '#7f878a' }); for (const [a, b] of [[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]]) { y.kutu('metal', 0.75, 0.3, 0.75, { x: x + a, y: 17.95, z: z + b, renk: '#596164' }); y.kutu('cam', 0.62, 0.06, 0.62, { x: x + a, y: 17.88, z: z + b, renk: '#f6f3e2' }); } y.kutu('duz', 0.9, 0.7, 0.9, { x, z, renk: '#bdb9ae' }); }); y.lamba(x, 17.7, z, '#fff0cf', 5); }
}
/** Budanmış çalı kümesi: yumuşak, düzensiz yastık */
function cit(y, x, z, gx, gz, h, r) {
  const uz = Math.max(gx, gz), nx = Math.max(5, Math.round(uz * 1.4)), nz = 4, p = [], ix = [], t = r() * 9; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = i / nx * 2 - 1, v = j / nz * 2 - 1, k = Math.pow(Math.max(0, (1 - u ** 6) * (1 - v * v)), 0.45), b = 0.75 + 0.25 * Math.sin(i * 2.7 + j * 1.9 + t) + 0.12 * Math.sin(i * 7.1 + t); p.push(u * uz / 2, k * h * b, v * Math.min(gx, gz) / 2 * (0.86 + 0.14 * Math.sin(i * 3.3 + t))); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + 1, c = a + nz + 1, e = c + 1; ix.push(a, b, e, a, e, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); y.ekle('yaprak', g, { x, y: 0.18, z, don: gx >= gz ? 0 : Math.PI / 2, renk: ['#4b6135', '#5a6a34', '#7a7434', '#53683a'][(r() * 4) | 0] });
}
function ladin(y, x, z, h) {
  // oyunda şehrin ağaç düzeni çizer; giriş kulelerinin yanındaki büyükler mavi ladindir
  if (y.agacKoy(x, z, h, 'cam', { y: 0.1, renk: h > 7 ? '#4a6470' : undefined })) return;
  y.it(x, 0.1, z, x, () => { y.govde('ahsap', 0.16, 0.1, h * 0.3, 7, { renk: '#54402e' }); const n = 7; for (let i = 0; i < n; i++) { const t = i / n, R = h * 0.3 * (1 - t * 0.86); const g = new THREE.ConeGeometry(R, h * 0.3, 11, 2, true), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const b = 1 + 0.16 * Math.sin(j * 5.1 + i * 2.3) + 0.09 * Math.sin(j * 11.7); p.setX(j, p.getX(j) * b); p.setZ(j, p.getZ(j) * b); p.setY(j, p.getY(j) - 0.12 * h * Math.abs(Math.sin(j * 7.7)) * 0.25); } g.computeVertexNormals(); y.ekle('yaprak', g, { y: h * (0.27 + t * 0.62), renk: i % 2 ? '#3a5648' : '#46644f' }); } }); }

/** Batıdaki küçük lunapark (uydu ve hava fotoğrafında var; aletlerin biçimi yaklaşık) */
function lunapark(y) {
  const S = ['#d8342c', '#f3efe2', '#2f6fb5', '#f1c02e'];
  // atlıkarınca: çizgili konik çatı
  y.it(-192, 0.1, 121, 0, () => { y.govde('duz', 5.4, 5.4, 0.4, 36, { renk: '#b9b2a2' }); y.govde('metal', 0.6, 0.6, 4.4, 16, { renk: '#e8dfca' }); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2, P = [[Math.cos(a) * 5.8, 4.2, Math.sin(a) * 5.8], [Math.cos(b) * 5.8, 4.2, Math.sin(b) * 5.8]], T = [0, 6.6, 0]; y.yuzler('duz', [[P[1], P[0], T]], { renk: S[i % 2] }); y.yuzler('duz', [[[P[0][0], 3.6, P[0][2]], P[0], P[1], [P[1][0], 3.6, P[1][2]]]], { renk: S[(i + 1) % 2] }); } y.ince(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; y.govde('metal', 0.05, 0.05, 3.9, 6, { x: Math.cos(a) * 4.4, y: 0.4, z: Math.sin(a) * 4.4, renk: '#d9b04a' }); y.kutu('duz', 1.2, 0.6, 0.35, { x: Math.cos(a) * 4.4, y: 1.2 + 0.4 * Math.sin(i * 2), z: Math.sin(a) * 4.4, don: -a + Math.PI / 2, renk: S[i % 4] }); } }); });
  // dönme dolap
  y.it(-205, 0.1, 140, 0.35, () => { const R = 7.5, H = 9.6, c = new Ag(); for (const z of [-1, 1]) { for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, b = (i + 1) / 32 * Math.PI * 2; c.boru([Math.cos(a) * R, H + Math.sin(a) * R, z], [Math.cos(b) * R, H + Math.sin(b) * R, z], 0.09, 5); } for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.boru([0, H, z], [Math.cos(a) * R, H + Math.sin(a) * R, z], 0.06, 4); } for (const s of [-1, 1]) c.boru([s * 4, 0, z * 2], [0, H, z * 1.3], 0.18, 7); } y.ekle('metal', c.geo(), { renk: '#dfe3e6' }); y.ince(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; y.govde('duz', 0.65, 0.75, 1.1, 10, { x: Math.cos(a) * R, y: H + Math.sin(a) * R - 1.6, renk: S[i % 4] }); y.govde('duz', 0.85, 0.05, 0.5, 10, { x: Math.cos(a) * R, y: H + Math.sin(a) * R - 0.35, renk: S[(i + 1) % 4] }); } }); y.engel(0, 0, 16, 5, 17.5); });
  // beyaz çadır (kapalı oyun alanı) ve gişe
  y.it(-209, 0.1, 169, 0, () => { const t = new Ag(), n = 12; for (let i = 0; i < n; i++) { const q = [i, i + 1].map(j => { const a = Math.PI * j / n; return [-6 * Math.cos(a), 2.2 + 3 * Math.sin(a)]; }); t.duz([[q[0][0], q[0][1], 12], [q[1][0], q[1][1], 12], [q[1][0], q[1][1], -12], [q[0][0], q[0][1], -12]], [q[0][0] + q[1][0], 6, 0]); } y.ekle('duz', t.geo(), { renk: '#eceae2', uv: 'kutu' }); y.kutu('duz', 12, 2.2, 24, { renk: '#e2dfd4' }); for (const s of [-1, 1]) { const u = new THREE.CircleGeometry(1, 24, 0, Math.PI); u.scale(6, 3, 1); if (s < 0) u.rotateY(Math.PI); y.ekle('duz', u, { y: 2.2, z: s * 12, renk: '#dcd9cd' }); } });
  y.kutu('duz', 13, 3, 9, { x: -194, y: 0.1, z: 101, renk: '#efe7d2' }); y.kutu('metal', 14, 0.3, 10, { x: -194, y: 3.1, z: 101, renk: '#c98f7c' });
  // kırmızı çelik salıncak kuleleri
  y.ince(() => { for (const [z, h] of [[157, 8], [174, 7]]) { const c = new Ag(); for (const s of [-1, 1]) for (const q of [-1, 1]) c.boru([-187 + s * 3.2, 0.1, z + q * 3.5], [-187, h, z + q * 2.6], 0.14, 6); c.boru([-187, h, z - 2.8], [-187, h, z + 2.8], 0.18, 8); c.boru([-187, h, z], [-187, 2.6, z], 0.08, 5); y.ekle('metal', c.geo(), { renk: '#b3372d' }); y.kutu('duz', 6, 0.9, 2, { x: -187, y: 1.7, z, renk: '#d8a13a' }); y.kutu('duz', 9, 0.25, 8, { x: -187, y: 0.1, z, renk: '#a8a398' }); } const f = new Ag(); for (let z = 96; z <= 184; z += 4) f.boru([-179, 0.1, z], [-179, 1.5, z], 0.04, 4); for (const h of [0.5, 1, 1.45]) f.boru([-179, h, 96], [-179, h, 184], 0.03, 4); y.ekle('metal', f.geo(), { renk: '#8d9698' }); });
}

export function kur() {
  const y = new Yapici(12), D = dokular();
  // ---- ana gövde ----
  duvarlar(y, D.cephe, ANA, 0, HD); catiLevha(y, D.cati, ANA, CATI); kep(y, ANA, HD - 0.05, HK - HD + 0.05, 0.5, MAVI);
  // çatı üstü kütleler: kuzey yük boşaltma blokları, batıdaki yüksek salonlar (uydu; yükseklik gölgeden yaklaşık)
  const kutle = (x0, z0, x1, z1, y0, y1, mal, renk) => { const P = dik(x0, z0, x1, z1); duvarlar(y, mal, P, y0, y1 - 0.45, { renk }); catiLevha(y, D.cati, P, y1 - 0.42); kep(y, P, y1 - 0.45, 0.45, 0.4, MAVI); };
  kutle(54.5, -86.2, 104.9, -61.5, 0, 9.4, D.cephe); kutle(-107.8, -78.85, -82.8, -61, 0, 8.6, D.cephe); kutle(-46.45, -76.7, -33, -61, 0, 8.2, D.cephe);
  kutle(-46.4, -61.4, 54.4, -39.5, CATI - 0.2, 8.6, 'duz', ACIK); kutle(-203.6, -71.5, -165.9, 27.8, CATI - 0.2, 8.4, 'duz', ACIK); kutle(-170.5, -22.5, -146, 27.8, CATI - 0.2, 11.2, 'duz', ACIK); kutle(-165.9, -70.5, -146, -23, CATI - 0.2, 8.9, 'duz', ACIK);
  // galeri çatısı: iki giriş bloğu arasında hafif yüksek şerit
  kutle(-111, 41, -2.5, 57, CATI - 0.2, 7.75, 'duz', ACIK); kutle(14.8, 41, 112, 57, CATI - 0.2, 7.75, 'duz', ACIK);
  y.it(0, 0, 0, 0, () => { buyukGiris(y, D, GIRIS[0]); buyukGiris(y, D, GIRIS[2]); ortaGiris(y, D); });
  // ---- revaklar (uydu) ----
  revak(y, -183, -136.9, true, false); revak(y, -111.5, -85, false, true); revak(y, -25, -12, true, false); revak(y, 24.3, 38, false, true); revak(y, 69, 112.5, true, false); revak(y, 137.9, 183, false, true);
  // ---- ışıklıklar ----
  for (const x of [-191, -178, -165.5, -152.5]) for (const z of [36, 49.5, 63.5]) isiklik(y, x, z, 4, 4, CATI);
  for (const x of [-91, -66, -41, -16, 34, 59, 84, 104]) { isiklik(y, x, 35.5, 4, 4, CATI); isiklik(y, x, 63.5, 4, 4, CATI); }
  // ---- klima üniteleri ve kanallar (uydudaki yerler) ----
  y.ince(() => {
    for (const [x, z, gx, gz, h] of [[-85, -25, 16, 4, 2.6], [-55, -26, 7, 3, 2.2], [-22.5, -8, 16, 4, 2.6], [52, -8, 16, 4, 2.6], [94.5, -5.5, 14, 3.6, 2.6], [124, -10, 12, 3.6, 2.4], [178, 19, 17, 4, 2.6], [201, 5, 8, 3, 2.2], [172, 43, 8, 4, 2.2], [165, 76, 7, 3, 1.8], [204, 71, 7, 3, 1.8], [-105, 47.5, 4, 10, 2.6], [-68, 47.5, 4, 9, 2.6], [52.5, 47.5, 4, 9, 2.6], [58.5, 47.5, 3.5, 7, 2.2]]) klima(y, x, z, gx, gz, CATI + (z > 41 && z < 57 && x < 113 ? 0.4 : 0), h);
    for (const [x, z] of [[-84.5, -15], [-79, -17], [-16, -4], [59, -3], [93, -1], [134, -2], [185, 26], [-49, 20], [40, 18], [152, 33], [180, 36], [-134.5, 9], [-129, 8], [-121, 8], [-140, 6], [150, -22], [139, -23], [5, 12], [-30, 12], [80, 14], [-96, 14]]) klima(y, x, z, 3, 2.6, CATI, 1.6);
    for (const [x, z] of [[-190, -52], [-187, -41], [-184, -34], [-188, -26], [-181, -19], [-190, -10], [-185, -3], [-187, 8], [-182, 14], [-180, -44], [-176, -38], [-193, 20]]) klima(y, x, z, 3.2, 3.2, 8, 2);
    const boru = new Ag(); const kanal = (P, r) => { for (let i = 1; i < P.length; i++) boru.boru([P[i - 1][0], P[i - 1][1], P[i - 1][2]], P[i], r, 10); };
    kanal([[-189, 9.4, -56], [-176, 9.4, -56], [-176, 9.4, -48]], 0.5); kanal([[-190, 9.3, -40], [-178, 9.3, -46], [-171, 9.3, -46]], 0.45); kanal([[-187, 9.3, -26], [-181, 9.3, -30], [-168, 9.3, -30]], 0.5); kanal([[-190, 9.3, 5], [-184, 9.3, 1], [-184, 9.3, -8]], 0.55); kanal([[-168, 11.6, 14], [-151, 11.6, 14], [-151, 11.6, 21]], 0.45); kanal([[-168, 11.6, 16.5], [-155, 11.6, 16.5], [-155, 11.6, 21]], 0.45); kanal([[-85, 8, -20], [-85, 8, -16]], 0.35); kanal([[134, 8, -8], [134, 8, -3]], 0.35);
    y.ekle('metal', boru.geo(), { renk: '#a7b0b2' });
    const r = rastgele(8); for (let i = 0; i < 110; i++) { const x = -140 + r() * 345, z = -58 + r() * 84; if ((x > 160 && z < -20) || (x > -48 && x < 56 && z < -37)) continue; y.govde('metal', 0.28, 0.28, 0.7, 8, { x, y: CATI, z, renk: '#c5cac9' }); y.govde('metal', 0.42, 0.1, 0.25, 8, { x, y: CATI + 0.7, z, renk: '#d7dbda' }); }
    for (let i = 0; i < 26; i++) y.kutu('duz', 1.6, 0.9, 1.2, { x: -43 + i * 3.8, y: 8.18, z: -43 - (i % 3) * 7, renk: '#e8ebe8' });
  });
  // ---- güney cephe: tabelalar, üst pencereler, oluk boruları, bayraklar ----
  const ZC = 79.62;
  tabela(y, D, 0, -166, 5.55, ZC, 21, 2.1); tabela(y, D, 1, -104.5, 5.5, ZC, 9.4, 1.9); tabela(y, D, 2, -93, 5.4, ZC, 9.5, 2);
  tabela(y, D, 3, -78, 5.5, ZC, 4.8, 1.9); tabela(y, D, 4, -66.5, 5.65, ZC, 9.6, 1.35); tabela(y, D, 5, -52, 5.65, ZC, 9.2, 1.35); tabela(y, D, 6, -34, 5.45, ZC, 14, 1.8);
  tabela(y, D, 6, 45.5, 5.45, ZC, 14, 1.8); tabela(y, D, 8, 80, 5.35, ZC, 15, 2); tabela(y, D, 7, 104.2, 5.6, ZC, 10.5, 1.5); tabela(y, D, 9, 193, 5.3, ZC, 15, 2.2);
  y.kutu('duz', 0.3, 2.2, 2.2, { x: 212, y: 0.3, z: 60, renk: '#d8dbd8' });
  y.ince(() => {
    for (const [x, n] of [[-61, 6], [-49, 6], [-38.5, 5], [74, 6], [86, 6]]) for (let i = 0; i < n; i++) y.it(x + (i - (n - 1) / 2) * 1.5, 4, 79.4, 0, () => { y.kutu('duz', 1.2, 1.5, 0.1, { renk: KREM, z: 0.04 }); y.kutu('cam', 0.98, 1.3, 0.08, { y: 0.1, z: 0.08, renk: '#3c4c54' }); y.kutu('duz', 0.05, 1.3, 0.05, { y: 0.1, z: 0.14, renk: KREM }); y.kutu('duz', 1.3, 0.08, 0.24, { y: -0.04, z: 0.1, renk: '#d9c7a6' }); });
    const b = new Ag(); for (let x = -200; x < 212; x += 12.4) if (GIRIS.every(g => Math.abs(x - g) > 14)) { b.boru([x, 0.2, 79.55], [x, 6.9, 79.55], 0.08, 6); } for (let z = -60; z < 78; z += 12) { b.boru([213.8, 0.2, z > -40 ? z : 0], [213.8, 6.9, z > -40 ? z : 0], 0.08, 6); } y.ekle('metal', b.geo(), { renk: '#c9b79a' });
    for (const x of [-75, -30, 60, 190]) { y.kutu('duz', 1.3, 2.3, 0.1, { x, y: 0.1, z: 79.46, renk: '#e9e4d6' }); y.kutu('metal', 0.1, 0.1, 0.12, { x: x + 0.45, y: 1.1, z: 79.52, renk: '#6b7072' }); }
    // batı ve doğu yan girişleri, cephe projektörleri
    camCephe(y, 9, 3, 6, 2, { x: 213.85, z: 20, don: Math.PI / 2 }); y.kutu('metal', 3, 0.2, 11, { x: 215.2, y: 3.4, z: 20, renk: '#9cc0d6' });
    for (let x = -200; x < 210; x += 9) if (GIRIS.every(g => Math.abs(x - g) > 20)) { const q = new Ag(); q.boru([x, 7.4, 79.5], [x, 8, 80.7], 0.03, 4); y.ekle('metal', q.geo(), { renk: '#8c9496' }); y.kutu('metal', 0.35, 0.18, 0.3, { x, y: 7.9, z: 80.8, renk: '#5f6668' }); }
    // kuzey: yükleme kapıları, sundurma, park etmiş kamyonlar (sayısı uydudan yaklaşık)
    const kapi = (x, z, g) => { y.kutu('metal', g, 3.6, 0.15, { x, y: 0.9, z: z - 0.05, renk: '#b9c0c0' }); for (let i = 1; i < 8; i++) y.kutu('duz', g, 0.05, 0.05, { x, y: 0.9 + i * 0.45, z: z - 0.15, renk: '#7e8686' }); y.kutu('duz', g + 0.6, 0.9, 1, { x, z: z - 0.5, renk: '#a8a69c' }); y.kutu('duz', 0.2, 3.8, 0.4, { x: x - g / 2 - 0.1, y: 0.9, z: z - 0.2, renk: '#23272a' }); y.kutu('duz', 0.2, 3.8, 0.4, { x: x + g / 2 + 0.1, y: 0.9, z: z - 0.2, renk: '#23272a' }); };
    for (let i = 0; i < 8; i++) kapi(59 + i * 5.8, -86.3, 3.4); for (let i = 0; i < 4; i++) kapi(-104 + i * 5.8, -79, 3.4); for (const x of [-130, -122, -70, -60, -20, -8, 10, 24, 38]) kapi(x, -61.6, 3.2);
    const kamyon = (x, z, c) => y.it(x, 0.1, z, 0, () => { y.kutu('duz', 2.5, 2.7, 7.5, { y: 1.1, z: 1, renk: '#eceeec' }); y.kutu('metal', 2.4, 2.1, 1.9, { y: 0.6, z: -4, renk: c }); y.kutu('cam', 2.2, 0.8, 0.1, { y: 1.7, z: -4.96, renk: '#2b353b' }); y.kutu('metal', 2.2, 0.5, 9, { y: 0.6, z: 0, renk: '#3c4245' }); for (const a of [-3.6, 2.6, 3.8]) for (const s of [-1, 1]) { const w = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14); w.rotateZ(Math.PI / 2); y.ekle('duz', w, { x: s * 1.1, y: 0.5, z: a, renk: '#222629' }); } });
    kamyon(70.6, -92.5, '#e6e8e8'); kamyon(82.2, -92.5, '#2d58a0'); kamyon(-98.2, -85.2, '#c9432e'); kamyon(-20, -67.9, '#e6e8e8');
    y.bayrak(-160, 79, 4.2, { y: HK, boy: 1.6 }); y.bayrak(-89, 79, 4.2, { y: HK, boy: 1.6 });
  });
  otopark(y, D);
  // çarpışma: ana gövde parçaları
  y.engel(5, 28, 418, 103, 9.4); y.engel(-2, -50, 288, 24, 8.8); y.engel(79.7, -74, 50, 25, 9.4); y.engel(-175, -48, 60, 48, 9); y.engel(-158, 2.5, 24.5, 50.5, 11.4); y.engel(204, -33, 19, 18, 7.6);
  return y.bitir();
}
