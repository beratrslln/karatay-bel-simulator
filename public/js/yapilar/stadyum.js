// Konya Büyükşehir Stadyumu (MEDAŞ), 42 bin kişilik, 2014, mimar Bahadır Kul
// Ölçü: ArchDaily "Konya City Stadium" kesiti ve cepheleri (genişlik 195 m, yükseklik ~38 m, tribün eğimleri),
//       Esri uydu görüntüsü (çatı açıklığı, 62 çatı dilimi, çatıdaki yeşil üçgenler, meydan halkası), OSM w527090983 (saha).
// Cephe: üçgen panolar güney hava fotoğrafı, batı drone fotoğrafı, kuzey fotoğrafı ve uydudan tek tek okundu
//        (180 köşe, 294 üçgen; 63'ü yeşil, 20'si gri). Doğu cephesinin en alt sırası fotoğrafta görünmüyor, tahminidir.
// Akşam: cephe panolarının kenarlarında yeşil ve beyaz LED çizgiler (gece fotoğrafı). Hangi çizginin hangi renk olduğu tahminidir: yeşil panonun çevresi yeşil, gerisi beyaz.
// Tribün: stadyum.konya.bel.tr ve passo.com.tr iç fotoğrafları (24 dilim, KONYA yazısı, kartal, iki kupa, kırmızı localar).
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

/** İnce benek: aynı saydamlıktakiler tek renkle çizilir (her benekte renk dizgesi ayrıştırmak yavaş) */
const benekler = (g, r, n, a, renkler, yer, bx = 2, by = bx) => { for (const c of renkler) for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(${c},${(a * (k + 0.5) / 8).toFixed(4)})`; for (let i = n / renkler.length / 8; i > 0; i--) { const [x, y] = yer(); g.fillRect(x, y, bx, by); } } };
/** Yumuşak lekeler: filtresiz, küçük bir tuvale çizilir ve büyütülerek tek seferde serilir (filtre açıkken her leke ayrı bulanıklık geçişi olur) */
const lekeler = (g, w, h, b, ciz) => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.ceil(w / b / 2)); c.height = Math.max(8, Math.ceil(h / b / 2)); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); ciz(q); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore(); };

/** Aynı çizimi yarı boy tuvale yapar (bellek için) */
const yari = f => (g, w, h, r) => { g.scale(0.5, 0.5); f(g, w * 2, h * 2, r); };

export const OSM = ['w527090983'];
export const GEZ = { aci: 32, egim: 24, uzaklik: 330, hedefY: 14 };

const MX = -0.7, MZ = -1.3, RAD = Math.PI / 180, IKI = Math.PI * 2;
// köşeler: yön (derece, 0 doğu, 90 güney), yükseklik (m)
const KOSE = '345.7,35 357.3,35 14.3,35 30.9,35 40.6,35 52.6,35 65.2,35 74.4,35 83.6,35 91.7,35 96.6,35 105.3,35 114.7,35 127.3,35 140,35 148.6,35 165.6,35 182.8,35 194.4,35 211.8,35 220.3,35 231.9,35 244.4,35 254.3,35 263.6,35 267.6,35 276.4,35 285.4,35 294.8,35 307.3,35 319.6,35 328.5,35 334.3,32.8 351.7,33.6 2.5,31.6 13.2,32.2 24.8,33.4 38,33.3 47.7,33.5 56.9,32.4 66.6,31.4 75.3,31.7 84,32.3 96.5,32.3 104.8,30.8 113.6,32.7 123.4,32.3 132,32.8 141.6,33.2 155.7,32.4 166.9,30.8 177.4,32.2 188,32.8 194.1,31 205.6,32.6 217.9,32.6 227.4,32.6 235.9,32 244.2,32.6 252.7,31.4 262.9,32.4 275.9,32 285.2,31.8 293.9,31.4 303.3,33 312.7,33 321.6,33.1 330.2,28 339.4,25.1 345.4,28 356.4,23.4 7.6,26.7 17.7,25.6 28.2,28 36.4,27 48.8,28.5 52.9,25.6 61.8,28.2 72,25.5 88,29.5 84,25 96.1,25.4 108.5,26 118.1,28.6 113.2,22.5 126.7,26.8 130.9,29.3 142,22.5 152.3,27 161.5,24 172.7,27 183.2,24.6 199.5,25.4 193.9,19.6 209.7,27.8 217.1,25.2 225.9,27.5 230.3,26.5 239.2,29.3 241.7,22 247.7,27.4 262.4,24.6 271.8,26.5 277.3,26.1 289.4,26.5 298.6,28.8 307.6,25.8 311.9,28.6 320.8,25.4 334,17.6 345.4,16.3 1.3,11.6 12,19 22,20.2 33.6,21 42.5,21.5 50.2,19.5 58.1,21.3 66.6,21.6 75.9,16.6 84.4,15.3 92.2,20.4 96.3,16.6 104.5,17.3 122,20.5 120.8,14.2 130,17 140,13.8 155.9,13.4 166.6,18 177.2,14 205,15.3 216.7,15.6 225.5,16.3 234.1,21 257.2,15.6 268.9,20.8 264.6,16 276.6,16.5 285.3,15.6 294.4,22.2 302.9,21.6 312,15.4 303.3,9.6 322.6,11.8 233.4,9.4 328.5,4.3 340,4.3 352.5,4.3 6,4.3 17,4.3 28,4.3 41,4.3 54.9,4.3 66.1,4.3 75.2,4.3 83.8,4.3 88.2,4.3 96.7,4.3 104.9,4.3 113.9,4.3 124,4.3 133.5,4.3 146,4.3 159.8,4.3 166.1,4.3 182,4.3 194.9,4.3 200.2,4.3 217.6,4.3 226.8,4.3 236,4.3 245.5,4.3 261.7,4.3 270.7,4.3 274.9,4.3 284.4,4.3 293.9,4.3 303.7,4.3 313.8,4.3'.split(' ').map(a => a.split(',').map(Number));
// üçgenler: üç köşe ve renk (0 beyaz, 1 yeşil, 2 gri)
const UCGEN = '0,31,32,0 1,0,33,1 2,1,34,0 2,34,35,1 3,2,36,1 4,3,37,0 5,4,38,1 6,5,39,0 7,6,40,1 8,7,41,0 8,41,42,0 10,9,43,0 12,11,45,0 13,12,46,1 14,13,47,0 15,14,48,1 16,15,49,0 17,16,51,1 16,50,51,0 18,17,52,1 18,52,53,0 19,18,54,1 20,19,55,0 21,20,56,1 22,21,57,0 24,23,60,0 25,24,60,1 26,25,61,0 28,27,63,0 29,28,64,1 30,29,65,0 31,30,66,1 32,31,67,0 31,66,67,0 33,0,69,0 1,33,70,0 33,69,70,0 34,70,71,0 35,34,71,0 3,36,73,0 37,3,74,0 3,73,74,0 5,38,75,0 39,5,76,0 5,75,76,0 6,39,77,0 40,6,77,0 7,40,78,0 41,7,78,0 42,41,80,0 79,42,80,0 43,9,81,0 44,43,81,1 11,44,82,0 45,11,82,0 12,45,83,0 46,12,83,0 45,82,84,0 83,45,84,1 13,46,85,0 15,48,87,0 14,47,87,0 47,86,87,0 48,14,87,0 49,15,88,0 15,87,88,0 16,49,89,0 50,16,89,0 49,88,89,1 51,50,90,0 17,51,91,0 52,17,91,0 51,90,91,0 18,53,92,0 54,18,92,0 92,53,93,0 19,54,94,0 20,55,95,0 56,20,96,0 20,95,96,0 21,56,97,0 56,96,97,0 57,21,97,0 22,57,98,0 58,22,98,0 58,98,99,1 58,99,100,0 23,59,101,0 60,23,101,0 61,102,103,0 27,62,104,0 63,27,104,0 28,63,105,0 64,28,105,0 29,64,106,0 65,29,107,0 29,106,107,0 30,65,108,0 65,107,108,1 66,30,108,0 67,66,108,0 32,67,109,0 68,32,109,0 69,68,110,0 70,69,110,0 68,109,110,0 35,71,112,0 72,35,112,0 36,72,113,0 73,36,113,0 72,112,113,0 4,37,115,0 37,74,115,0 38,4,115,0 75,38,115,0 74,114,115,0 76,75,116,1 75,115,116,0 76,116,117,0 40,77,118,0 78,40,118,1 77,117,118,0 78,118,119,0 80,119,120,0 9,79,121,0 81,9,121,0 79,80,121,1 80,120,121,0 81,121,122,1 44,81,123,0 81,122,123,0 82,44,123,0 84,82,123,1 46,83,124,0 85,46,124,0 83,84,124,0 124,84,125,1 86,85,126,0 85,124,126,2 124,125,126,0 87,86,127,0 86,126,127,0 89,88,128,0 50,89,129,0 90,50,129,1 89,128,129,2 91,90,130,0 90,129,130,0 54,92,131,0 94,54,131,0 92,93,131,1 95,94,132,0 94,131,132,0 96,95,133,0 95,132,133,1 97,96,133,0 99,98,134,0 97,133,134,0 101,135,137,0 136,101,137,0 103,102,138,0 102,136,138,0 103,138,139,1 63,104,140,0 105,63,140,1 104,139,140,0 64,105,141,0 106,64,141,0 105,140,141,0 106,141,142,0 141,140,143,2 142,141,143,1 108,142,144,0 99,134,145,2 134,133,145,1 109,144,146,1 110,109,147,0 109,146,147,0 110,147,148,0 112,111,149,0 113,112,150,0 112,149,150,0 114,113,151,0 113,150,151,0 115,114,152,0 114,151,152,0 116,115,152,0 117,116,153,0 116,152,153,0 119,118,154,0 119,154,155,0 121,120,157,2 120,156,157,1 122,121,157,2 123,122,158,1 122,157,158,2 123,158,159,0 84,123,160,0 123,159,160,0 125,84,160,0 126,125,161,0 125,160,161,0 127,126,162,1 126,161,162,0 87,127,163,0 127,162,163,0 129,128,164,1 128,163,164,0 130,129,165,0 129,164,165,0 130,165,166,2 93,166,167,0 131,93,168,0 93,167,168,2 133,132,169,0 145,133,170,2 133,169,170,0 145,170,171,0 137,135,173,0 135,172,173,0 136,137,174,2 138,136,174,2 137,173,174,1 138,174,175,0 139,138,176,0 138,175,176,0 140,139,177,1 139,176,177,0 143,140,177,2 143,177,178,1 144,142,179,0 146,144,179,0 1,70,34,0 111,148,149,0 108,109,67,1 108,144,109,0 32,69,0,0 32,68,69,1 35,36,2,0 35,72,36,1 110,111,70,1 110,148,111,0 74,73,113,1 74,113,114,0 76,77,39,1 76,117,77,0 118,117,153,1 118,153,154,0 78,80,41,0 78,119,80,1 9,8,42,1 9,42,79,0 11,10,43,1 11,43,44,0 47,13,85,0 47,85,86,1 87,128,88,0 87,163,128,0 53,52,91,1 53,91,93,0 93,91,130,1 93,130,166,0 55,19,94,0 55,94,95,1 132,131,168,2 132,168,169,1 97,98,57,1 97,134,98,0 58,100,59,0 23,22,58,1 23,58,59,0 100,101,59,1 100,135,101,0 99,135,100,0 99,172,135,1 101,136,102,1 60,101,102,0 61,25,60,0 61,60,102,1 103,104,62,1 103,139,104,0 61,103,62,0 27,26,61,1 27,61,62,0 120,119,155,2 120,155,156,2 145,172,99,2 145,171,172,0 143,179,142,2 143,178,179,0 106,108,107,0 106,142,108,2 70,112,71,0 70,111,112,2'.split(' ').map(a => a.split(',').map(Number));
// çatıdaki yeşil üçgenler (x,z metre)
const CATI = '10,-93.4 3.3,-81.4 22.2,-79.3|-27.8,-102.4 -19.4,-86.9 -5.1,-87.7|-40.7,-81.4 -26.2,-84.8 -23.9,-73.9|-51.5,-90 -35.8,-94.6 -50.7,-78.1|-72,-64.1 -74.9,-50.5 -64.5,-48.1|-72.4,-39.6 -67.4,-30.5 -74.1,-23.1|-55.5,-28.6 -56.6,-12.9 -75.1,-5.5|-69.2,4.4 -85.5,21.2 -67.6,28.4|-65.9,37.5 -53.3,42.8 -73.7,54.3|-50.4,76.2 -38,68.1 -43.2,85.6|-25.5,83.6 -11,73.6 -12.3,96.3|16.1,78.8 3.5,92 11.3,102.4|23.1,71.7 39.1,67.2 46.8,83.5|47.5,73.7 60,72.5 52.6,80.4|61.4,52.1 79.1,48.8 65.5,60.8|58.3,35.1 72.4,20.4 70,36.8|61.5,3.8 78,-4.3 67.3,10.9|61.1,-54.8 71.4,-57 64,-39.9|60.5,-73.8 67.7,-79 75.1,-67.7|33.4,-94.5 47.8,-90.1 31.2,-83.9|77.9,-22.7 73.5,-13.3 78.3,-5.4|53.2,-36.3 75.1,-32.5 66.5,-22|-85.8,-23.1 -86.8,-5.7 -76,-5.5|-77.5,63.9 -55.2,72.6 -59.8,78.4'.split('|').map(t => t.split(' ').map(p => p.split(',').map(Number)));
// Çatı dilimi çizgileri, çeyrek için derece (0 = doğu ekseni, 90 = güney ekseni): iç kenarda ve dış dikişte. Uydudan okundu.
const DIC = [0, 9.1, 18.2, 26.5, 34.3, 41.7, 47.3, 51.9, 53.6, 55.7, 58.7, 65.6, 71.2, 76.7, 82.1, 87.5];
const DDIS = [0, 5.8, 11.5, 17.2, 22.8, 28.8, 33.8, 40.5, 48, 56, 64.3, 72.2, 76.7, 80.7, 84.5, 88.2];
const DILIM = (() => { // tam tur: 62 çizgi [iç açı, dış açı], radyan
  const c = []; for (let i = 0; i < 16; i++) c.push([DIC[i], DDIS[i]]);
  const t = [...c, ...c.slice().reverse().map(a => [180 - a[0], 180 - a[1]]), ...c.slice(1).map(a => [180 + a[0], 180 + a[1]]), ...c.slice(1).reverse().map(a => [360 - a[0], 360 - a[1]])];
  return t.map(a => [a[0] * RAD, a[1] * RAD]);
})();

// Kabuk kesiti: [yükseklik, en geniş yerden içeri çekilme]
const KESIT = [[0, 6], [4.3, 4.5], [7, 2.8], [10, 1.5], [14, 0.4], [19, 0], [25, 1], [29.6, 3.2], [33, 7], [35, 12]];
const icm = h => { for (let i = 1; i < KESIT.length; i++) if (h <= KESIT[i][0]) { const a = KESIT[i - 1], b = KESIT[i]; return a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]); } return 12; };
const yar = (f, a, b, n = 3) => Math.pow(Math.pow(Math.abs(Math.cos(f) / a), n) + Math.pow(Math.abs(Math.sin(f) / b), n), -1 / n);
const nok = (f, a, b, h, n = 3) => { const r = yar(f, a, b, n); return [MX + Math.cos(f) * r, h, MZ + Math.sin(f) * r]; };
const kabuk = (f, h) => { const d = icm(h); return nok(f, 98 - d, 119 - d * 1.22, h); };
const V3 = a => new THREE.Vector3(...a), dz = v => [v.x, v.y, v.z];
const kabukNormal = (f, h) => { const A = V3(kabuk(f + 0.01, h)).sub(V3(kabuk(f - 0.01, h))), B = V3(kabuk(f, Math.min(35, h + 0.3))).sub(V3(kabuk(f, h - 0.3))); return B.cross(A).normalize(); };
const ara = (a, b, t) => a + (b - a) * t, ara3 = (a, b, t) => [ara(a[0], b[0], t), ara(a[1], b[1], t), ara(a[2], b[2], t)];

const KOSE_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** Üçgen biriktirici: tek geometri olarak eklenir */
class Ag {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  uc(P, N, U) { const t = this.p.length / 3; for (let i = 0; i < 3; i++) { const q = P[i], m = N[i]; this.p.push(q[0], q[1], q[2]); this.n.push(m.x, m.y, m.z); this.u.push(U ? U[i][0] : 0, U ? U[i][1] : 0); } this.i.push(t, t + 1, t + 2); }
  dort(P, N, U) { const t = this.p.length / 3; for (let i = 0; i < 4; i++) { const q = P[i], m = N[i]; this.p.push(q[0], q[1], q[2]); this.n.push(m.x, m.y, m.z); this.u.push(U ? U[i][0] : 0, U ? U[i][1] : 0); } this.i.push(t, t + 1, t + 2, t, t + 2, t + 3); }
  /** Düz üçgen ya da dörtgen (köşeler paylaşılır); yon: görünmesi gereken taraf */
  duz(Q, yon, U = KOSE_UV) {
    const [a, b, c] = Q, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const L = Math.sqrt(x * x + y * y + z * z) || 1, ters = x * yon[0] + y * yon[1] + z * yon[2] < 0, s = (ters ? -1 : 1) / L; x *= s; y *= s; z *= s;
    const t = this.p.length / 3, m = Q.length; for (let i = 0; i < m; i++) { const j = ters ? m - 1 - i : i, q = Q[j], u = U[j]; this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.u.push(u[0], u[1]); }
    this.i.push(t, t + 1, t + 2); if (m > 3) this.i.push(t, t + 2, t + 3);
  }
  /** İki nokta arasında boru; halka köşeleri paylaşılır */
  boru(a, b, r, k = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); if (L < 1e-3) return; d.normalize(); const s = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e = s.cross(d).normalize(), g = d.clone().cross(e), t = this.p.length / 3;
    for (let i = 0; i <= k; i++) { const q = i / k * Math.PI * 2, c = Math.cos(q), w = Math.sin(q), x = e.x * c + g.x * w, y = e.y * c + g.y * w, z = e.z * c + g.z * w; this.p.push(A.x + x * r, A.y + y * r, A.z + z * r, B.x + x * r, B.y + y * r, B.z + z * r); this.n.push(x, y, z, x, y, z); this.u.push((i & 1) * r, 0, (i & 1) * r, L / 4); if (i < k) { const j = t + i * 2; this.i.push(j, j + 2, j + 3, j, j + 3, j + 1); } }
  }
  yol(N, r, k = 6) { for (let i = 1; i < N.length; i++) this.boru(N[i - 1], N[i], r, k); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}
/** Renk başına bir Ag tutar */
class Renkli { constructor() { this.k = new Map(); } al(r) { if (!this.k.has(r)) this.k.set(r, new Ag()); return this.k.get(r); } bas(y, mal, uv = 'aynen') { for (const [renk, a] of this.k) y.ekle(mal, a.geo(), { renk, uv }); } }

/** Halka yüzey: sira [[a, b, üs, yükseklik, v], ...]; ters: normal içe/yukarı bakar */
function halka(y, mal, sira, n, o = {}) {
  const p = [], u = [], ix = [], f0 = o.f0 ?? -Math.PI, f1 = o.f1 ?? Math.PI;
  sira.forEach(([a, b, us, h, v = 0]) => { for (let i = 0; i <= n; i++) { const f = o.f ? o.f(i / n) : f0 + (f1 - f0) * i / n; p.push(...nok(f, a, b, h, us)); u.push(o.uv ? i / n : i, v); } });
  const s = n + 1; for (let j = 0; j < sira.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * s + i, b = a + 1, c = a + s, d = c + 1; o.ters ? ix.push(a, d, b, a, c, d) : ix.push(a, b, d, a, d, c); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  if (o.keskin) g = g.toNonIndexed(); g.computeVertexNormals(); y.ekle(mal, g, { renk: o.renk, ton: o.ton, uv: o.uv ? 'aynen' : 'kutu' });
}

// ---------- tribün düzeni ----------
const NB = 24; // merdivenle ayrılan dilim sayısı (doğu tribününde beş harf beş dilime düşüyor)
const YAY = (() => { const n = 2880, L = [0], F = [-Math.PI]; let o = nok(-Math.PI, 54, 72.6, 0, 4); for (let i = 1; i <= n; i++) { const f = -Math.PI + i / n * IKI, p = nok(f, 54, 72.6, 0, 4); L.push(L[i - 1] + Math.hypot(p[0] - o[0], p[2] - o[2])); F.push(f); o = p; } return { L, F, top: L[n] }; })();
/** 0-1 arası çevre konumu (0.5 = doğu ekseni) -> açı */
const cevreAci = s => { const h = s * YAY.top; let a = 0, b = YAY.L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (YAY.L[m] <= h) a = m; else b = m; } return ara(YAY.F[a], YAY.F[b], (h - YAY.L[a]) / (YAY.L[b] - YAY.L[a])); };
// kat: iç kenar -> dış kenar [a, b, üs, yükseklik], sıra sayısı
const ALT = { a: [44, 62.4, 5, 1.5], b: [64, 83, 3.5, 11.9], n: 25 }, UST = { a: [65, 84, 3.4, 15.4], b: [83, 102.5, 3, 24.2], n: 22 };
const katNok = (K, f, t, h, ek = 0) => nok(f, ara(K.a[0], K.b[0], t) + ek, ara(K.a[1], K.b[1], t) + ek, h, ara(K.a[2], K.b[2], t));
const HARF = {
  K: ['1100001110', '1100011100', '1100111000', '1111110000', '1100111000', '1100011100', '1100001110'], O: ['1111111111', '1111111111', '1100000011', '1100000011', '1100000011', '1111111111', '1111111111'],
  N: ['1110000011', '1111000011', '1111100011', '1101110011', '1100111011', '1100011111', '1100001111'], Y: ['1110000111', '0111001110', '0011111100', '0001111000', '0000110000', '0000110000', '0000110000'],
  A: ['1111111111', '1111111111', '1100000011', '1111111111', '1111111111', '1100000011', '1100000011']
};
const KARTAL = ['01110000000', '11111100000', '11100000000', '01100111000', '11101111100', '11111111110', '11111111110', '11111111111', '11111011111', '11110011011', '11110011011', '11111001001', '11111001000', '01111100000', '11011110000', '11100111000', '11110010000', '01100000000'];
const KUPA = ['1111111', '1111111', '1111110', '1111110', '1111110', '1111100', '1111100', '1111000', '1110000', '1100000', '1000000', '1000000', '1100000', '1100000', '1111000', '1111000'];
const BEYAZ = ['#e9ebe8', '#e4e6e3', '#eef0ed'], YESIL = ['#1d6e50', '#1a6549', '#227658'], KOYU = ['#1f5546', '#1c4d40'];
/** Koltuk rengi: kat 0 alt, 1 üst; d dilim (12 = doğu ortası); q dilim içi 0-1; s sıra */
function koltukRengi(kat, d, q, s, r) {
  if (kat === 0) {
    const harf = { 10: 'K', 11: 'O', 12: 'N', 13: 'Y', 14: 'A' }[d]; if (harf) { const i = Math.floor((q - 0.22) / 0.056), j = Math.floor((19 - s) / 2); if (i >= 0 && i < 10 && j >= 0 && j < 7 && HARF[harf][j][i] === '1') return '#185c43'; }
    if ((d <= 2 || d >= 22) && s < 16) return KOYU[(s + d) % 2]; // batıda koyu yeşil koltuklar
    return BEYAZ[(r() * 3) | 0];
  }
  if (d === 12) { const i = Math.floor(Math.abs(q - 0.5) / 0.026), j = 19 - s; if (i < 11 && j >= 0 && j < 18 && KARTAL[j][i] === '1') return '#eceeec'; }
  if (d === 11 || d === 13) { const i = Math.floor(Math.abs(q - 0.5) / 0.026), j = 18 - s; if (i < 7 && j >= 0 && j < 16 && KUPA[j][i] === '1') return '#eceeec'; }
  return YESIL[(r() * 3) | 0];
}

/** LED ışığı: ortası parlak, çevresi sönerek dağılan şerit. Yalnız gece görünür, arkasındaki yüzeye eklenir. Doku: u şeridin eni (0,5 ışığın kendisi), v uçlara doğru söner */
function ledMalzeme() {
  const m = ozelMalzeme('stadLed', 128, 32, (g, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const u = Math.abs((i + 0.5) / w * 2 - 1), v = Math.abs((j + 0.5) / h * 2 - 1), k = 1 - u, d = Math.min(1, Math.exp(-((u / 0.05) ** 2)) + 0.2 * k * k * Math.exp(-u * 2.6)) * ((q) => q * q * (3 - 2 * q))(Math.min(1, (1 - v) * 1.4)); const c = Math.round(255 * Math.pow(d, 1 / 2.2)); g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(i, j, 1, 1); } }, { aydinlatma: 0 });
  if (!m.userData.led) { m.userData.led = 2.4; m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; m.side = THREE.FrontSide; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.normalMap = null;
    m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'if (evren[3] < 0.01) discard;\n  outgoingLight = diffuseColor.rgb * evren[3] * 2.4; diffuseColor.a = 1.0;\n#include <opaque_fragment>').replace('#include <fog_fragment>', 'gl_FragColor.rgb *= exp(-length(vSisIsin) * evren[4]);'); }; }
  return m;
}
const LED = ['#dfe9ff', '#10d85a'];

function dokular() {
  // Çatı: üstten bakış, 200 x 240 m
  const cati = ozelMalzeme('stadCati', 1024, 1024, yari((g, w, h, r) => {
    const X = x => (x - MX + 100) / 200 * w, Z = z => (z - MZ + 120) / 240 * h;
    g.fillStyle = '#f1f2f0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? `rgba(120,126,124,${r() * 0.05})` : `rgba(255,255,255,${r() * 0.2})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 60, 8 + r() * 30, r() * 3, 0, 7); g.fill(); }
    const yol = (a, b) => { g.beginPath(); for (let i = 0; i <= 160; i++) { const p = nok(i / 160 * IKI, a, b, 0); g.lineTo(X(p[0]), Z(p[2])); } g.closePath(); };
    for (const t of CATI) { g.beginPath(); t.forEach(p => g.lineTo(X(p[0]), Z(p[1]))); g.closePath(); g.fillStyle = '#1e664a'; g.fill(); g.strokeStyle = '#10261f'; g.lineWidth = 4; g.stroke(); }
    // iç kenardaki yarı saydam şerit
    yol(54.5, 73); g.fillStyle = '#c4ccca'; g.fill(); g.strokeStyle = '#8f9a98'; g.lineWidth = 4; g.stroke();
    const N = DILIM.length;
    for (let i = 0; i < N; i++) {
      const [fi, fd] = DILIM[i], a = nok(fi, 45, 63, 0), b = nok(fd, 87, 105.5, 0), c = nok(DILIM[(i + 1) % N][0] || IKI, 45, 63, 0), d = nok(DILIM[(i + 1) % N][1] || IKI, 87, 105.5, 0);
      // dilim kenarında biriken kir, membran dikişi
      g.lineCap = 'butt'; for (const [k, s] of [[13, 'rgba(112,118,114,.16)'], [6, 'rgba(90,97,95,.3)'], [2.2, 'rgba(66,74,74,.7)']]) { g.strokeStyle = s; g.lineWidth = k; g.beginPath(); g.moveTo(X(a[0]), Z(a[2])); g.lineTo(X(b[0]), Z(b[2])); g.stroke(); }
      for (let k = 1; k < 7; k++) { const t = k / 7, p = ara3(b, a, t), q = ara3(d, c, t); g.strokeStyle = 'rgba(104,112,112,.34)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(p[0]), Z(p[2])); g.lineTo(X(q[0]), Z(q[2])); g.stroke(); }
    }
  }), { puruz: 0.5, aydinlatma: 0.06 });
  // Tribünün uzaktan görünen hali: yatayda bütün çevre (ortası doğu), alt yarı alt kat, üst yarı üst kat
  const tribun = ozelMalzeme('stadTribun', 1024, 512, yari((g, w, h, r) => {
    const Y = h / 2;
    for (const kat of [0, 1]) { const K = kat ? UST : ALT, sh = Y / K.n, taban = kat ? Y : h; for (let d = 0; d < NB; d++) for (let i = 0; i < 36; i++) { const q = (i + 0.5) / 36, x0 = ((d - 0.5 + 0.035 + 0.93 * i / 36) / NB) * w; for (let s = 0; s < K.n; s++) { g.fillStyle = koltukRengi(kat, d, q, s, r); for (const kay of d === 0 ? [0, w] : [0]) g.fillRect(x0 + kay, taban - (s + 1) * sh, w * 0.93 / NB / 36 + 0.8, sh + 0.5); } } }
    for (let i = 0; i < 25; i++) { g.fillStyle = 'rgba(20,28,26,.3)'; g.fillRect(0, Y + i * Y / 25, w, 6); } for (let i = 0; i < 22; i++) { g.fillStyle = 'rgba(6,20,14,.34)'; g.fillRect(0, i * Y / 22, w, 7); }
    for (let d = 0; d <= NB; d++) { g.fillStyle = '#b8a77c'; g.fillRect((d - 0.5 - 0.035) / NB * w, 0, 0.07 / NB * w, h); }
  }), { puruz: 0.75, aydinlatma: 1.1 });
  // Koltuk: dört koltuk 2 m; üst yarı sırt, alt yarı oturak
  const koltuk = ozelMalzeme('stadKoltuk', 512, 256, (g, w, h) => {
    g.fillStyle = '#3c423f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = i * w / 4 + 9, b = w / 4 - 18; const d = g.createLinearGradient(x, 0, x + b, 0); d.addColorStop(0, '#b9bcba'); d.addColorStop(0.2, '#fbfbfb'); d.addColorStop(0.8, '#ffffff'); d.addColorStop(1, '#b4b7b5'); g.fillStyle = d;
      g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x, 26); g.quadraticCurveTo(x + 2, 6, x + 24, 6); g.lineTo(x + b - 24, 6); g.quadraticCurveTo(x + b - 2, 6, x + b, 26); g.lineTo(x + b, h / 2); g.fill(); g.fillRect(x, h / 2 + 4, b, h / 2 - 16); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, h / 2 - 8, b, 14); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + b * 0.38, 20, b * 0.24, 9); }
  }, { puruz: 0.5, aydinlatma: 1.1 });
  // Saha: 82 x 122 m
  const saha = ozelMalzeme('stadSaha', 2048, 2048, (g, w, h, r) => {
    const X = x => (x + 41) / 82 * w, Z = z => (z + 61) / 122 * h; g.fillStyle = '#9a4a3b'; g.fillRect(0, 0, w, h);
    benekler(g, r, 9000, 0.1, ['40,10,4', '230,160,140'], () => [r() * w, r() * h], 3);
    g.fillStyle = '#477f3c'; g.fillRect(X(-37), Z(-55.5), X(37) - X(-37), Z(55.5) - Z(-55.5));
    for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#56923f' : '#3f7a37'; g.fillRect(X(-35), Z(-52.5 + i * 105 / 18), X(35) - X(-35), Z(105 / 18) - Z(0) + 1); }
    { const x0 = X(-37), x1 = X(37) - x0, z0 = Z(-55.5), z1 = Z(55.5) - z0; benekler(g, r, 30000, 0.17, ['14,34,8', '196,214,120'], () => [x0 + r() * x1, z0 + r() * z1], 2.2, 3); }
    for (const [x, z, a] of [[0, -50, 5], [0, 50, 5], [0, -41.5, 2], [0, 41.5, 2], [0, 0, 4]]) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,140,80,${r() * 0.09})`; g.beginPath(); g.ellipse(X(x + (r() - 0.5) * a * 2), Z(z + (r() - 0.5) * a), 6 + r() * 26, 4 + r() * 12, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#f2f5ee'; g.lineWidth = 3.2; const k = (a, b, c, d) => g.strokeRect(X(a), Z(b), X(c) - X(a), Z(d) - Z(b)), ex = X(1) - X(0), ez = Z(1) - Z(0);
    k(-34, -52.5, 34, 52.5); for (const s of [-1, 1]) { k(-20.16, s * 52.5, 20.16, s * 36); k(-9.16, s * 52.5, 9.16, s * 47); const y = Math.asin(5.5 / 9.15); g.beginPath(); g.ellipse(X(0), Z(s * 41.5), 9.15 * ex, 9.15 * ez, 0, s > 0 ? Math.PI + y : y, s > 0 ? IKI - y : Math.PI - y); g.stroke(); g.fillStyle = '#f2f5ee'; g.beginPath(); g.ellipse(X(0), Z(s * 41.5), 0.25 * ex, 0.25 * ez, 0, 0, 7); g.fill(); for (const t of [-1, 1]) { g.beginPath(); g.ellipse(X(t * 34), Z(s * 52.5), ex, ez, 0, t > 0 ? (s > 0 ? Math.PI : Math.PI / 2) : (s > 0 ? Math.PI * 1.5 : 0), t > 0 ? (s > 0 ? Math.PI * 1.5 : Math.PI) : (s > 0 ? IKI : Math.PI / 2)); g.stroke(); } }
    g.beginPath(); g.moveTo(X(-34), Z(0)); g.lineTo(X(34), Z(0)); g.stroke(); g.beginPath(); g.ellipse(X(0), Z(0), 9.15 * ex, 9.15 * ez, 0, 0, 7); g.stroke();
  }, { puruz: 0.95, aydinlatma: 1.2 });
  // Cephe panosu: dikey akıntı izleri, ince dikey dikişler
  const pano = ozelMalzeme('stadPano', 512, 512, yari((g, w, h, r) => {
    g.fillStyle = '#fafaf8'; g.fillRect(0, 0, w, h);
    lekeler(g, w, h, 5, g => { for (let i = 0; i < 70; i++) { const x = r() * w, y0 = r() * h, b = 120 + r() * 460, d = g.createLinearGradient(0, y0, 0, y0 + b); d.addColorStop(0, `rgba(120,122,114,${0.03 + r() * 0.07})`); d.addColorStop(1, 'rgba(120,122,114,0)'); g.fillStyle = d; const e = 6 + r() * 26; g.fillRect(x, y0, e, b); g.fillRect(x, y0 - h, e, b); } });
    for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(80,84,82,.16)'; g.fillRect(i * w / 12, 0, 1.6, h); }
    benekler(g, r, 4000, 0.05, ['70,78,80'], () => [r() * w, r() * h]);
  }), { olcek: 12, puruz: 0.46, metal: 0.06, aydinlatma: 0.13 });
  // Reklam panoları, afişler ve dev ekran (tek doku, 8 satır)
  const pankart = ozelMalzeme('stadPankart', 1024, 512, yari((g, w, h) => {
    const satir = (i, z, m, c, n = 4) => { const y = i * h / 8; g.fillStyle = z; g.fillRect(0, y, w, h / 8); g.fillStyle = c; g.font = `800 ${h / 8 * 0.6}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < n; k++) g.fillText(m[k % m.length], (k + 0.5) * w / n, y + h / 16 + 3, w / n * 0.92); };
    satir(0, '#f3f3f0', ['KONYASPOR', 'KONYA', 'KONYASPOR', '42'], '#14543c'); satir(1, '#14543c', ['KONYASPOR', '1922', 'KONYASPOR', 'KONYA'], '#f3f3f0'); satir(2, '#c5272d', ['KONYASPOR', 'KONYA'], '#fff'); satir(3, '#20242a', ['KONYASPOR', '42 KONYA'], '#e8e8e4');
    // ekran (satır 4-7 sol yarı) ve kapı panosu (sağ yarı)
    g.fillStyle = '#123326'; g.fillRect(0, h / 2, w / 2, h / 2); g.fillStyle = '#59c06a'; g.fillRect(24, h / 2 + 24, w / 2 - 48, h / 2 - 48); g.fillStyle = '#fff'; g.font = '800 150px Arial'; g.fillText('KONYASPOR', w / 4, h * 0.66, w / 2 - 120); g.font = '800 170px Arial'; g.fillText('0  -  0', w / 4, h * 0.85);
    g.fillStyle = '#e6e8e5'; g.fillRect(w / 2, h / 2, w / 2, h / 2); for (let i = 0; i < 4; i++) { const x = w / 2 + (i + 0.08) * w / 8; g.fillStyle = '#3d484b'; g.fillRect(x, h * 0.62, w / 8 * 0.84, h * 0.38); g.fillStyle = '#c9d2d2'; g.fillRect(x + w / 16 * 0.84 - 3, h * 0.62, 6, h * 0.38); g.fillStyle = '#17553d'; g.fillRect(x, h * 0.53, w / 8 * 0.84, h * 0.06); }
  }), { puruz: 0.6, aydinlatma: 0.9 });
  return { cati, tribun, koltuk, saha, pano, pankart };
}

function cephe(y, D) {
  const K = 3, duzluk = h => 0.85 * Math.min(1, (35 - h) / 4, (h - 4.3) / 2 + 0.001), RENK = [['#f3f3f0', '#eeefec', '#f7f7f4', '#ebecea'], ['#175440', '#1a5b45', '#134c39'], ['#a3a59d', '#adafa6', '#999b94']], r = rastgele(23);
  const gr = new Renkli(), kenar = new Map();
  for (const t of UCGEN) {
    let F = t.slice(0, 3).map(i => [KOSE[i][0], KOSE[i][1]]); const m = Math.max(...F.map(a => a[0])); F = F.map(a => [m - a[0] > 180 ? a[0] + 360 : a[0], a[1]]);
    const P = F.map(a => kabuk(a[0] * RAD, a[1])), duz = V3(P[1]).sub(V3(P[0])).cross(V3(P[2]).sub(V3(P[0]))).normalize(), orta = kabukNormal((F[0][0] + F[1][0] + F[2][0]) / 3 * RAD, Math.min(34, (F[0][1] + F[1][1] + F[2][1]) / 3));
    if (duz.dot(orta) < 0) { duz.negate(); [F[1], F[2]] = [F[2], F[1]]; }
    const c = RENK[t[3]], ag = gr.al(c[r() * c.length | 0]), Q = F.map(a => V3(kabuk(a[0] * RAD, a[1]))), kay = r();
    // panolar gerçekte düz: kenarlar neredeyse doğru çizgi
    const nk = (i, j) => { const a = i / K, b = j / K, q = 1 - a - b, f = (F[0][0] * q + F[1][0] * a + F[2][0] * b) * RAD, h = F[0][1] * q + F[1][1] * a + F[2][1] * b; const DUZ = duzluk(h), p = V3(kabuk(f, h)).multiplyScalar(1 - DUZ).addScaledVector(Q[0], q * DUZ).addScaledVector(Q[1], a * DUZ).addScaledVector(Q[2], b * DUZ); return [dz(p), kabukNormal(f, Math.min(34.6, h)).multiplyScalar(0.3).add(duz.clone().multiplyScalar(0.7)).normalize(), [f * 8.5 + kay, h / 12 + kay]]; };
    for (let i = 0; i < K; i++) for (let j = 0; j < K - i; j++) {
      const A = nk(i, j), B = nk(i + 1, j), C = nk(i, j + 1); ag.uc([A[0], B[0], C[0]], [A[1], B[1], C[1]], [A[2], B[2], C[2]]);
      if (i + j < K - 1) { const E = nk(i + 1, j + 1); ag.uc([B[0], E[0], C[0]], [B[1], E[1], C[1]], [B[2], E[2], C[2]]); }
    }
    for (let e = 0; e < 3; e++) { const a = F[e], b = F[(e + 1) % 3]; const ad = [a, b].map(q => `${(q[0] % 360).toFixed(1)}_${q[1]}`).sort().join('|'); kenar.set(ad, [a, b, !(a[1] === b[1] && (a[1] === 35 || a[1] === 4.3)), t[3] === 1 || !!kenar.get(ad)?.[3]]); }
  }
  gr.bas(y, D.pano);
  // koyu derzler: fotoğrafta ~40 cm; dışta bant, içeride kutu profil
  const cizgi = new Ag(), ic = new Ag(), led = [new Ag(), new Ag()], yer = [new Ag(), new Ag()], alt = [], on = (L, P, N, U) => { const t = V3(P[1]).sub(V3(P[0])).cross(V3(P[2]).sub(V3(P[0]))).dot(N[0]) < 0 ? [3, 2, 1, 0] : [0, 1, 2, 3]; L.dort(t.map(i => P[i]), t.map(i => N[i]), t.map(i => U[i])); };
  for (const [a, b, tam, yesil] of kenar.values()) {
    if (!tam) continue;
    const uA = V3(kabuk(a[0] * RAD, a[1])), uB = V3(kabuk(b[0] * RAD, b[1])), kn = t => { const DUZ = duzluk(ara(a[1], b[1], t)); return V3(kabuk(ara(a[0], b[0], t) * RAD, ara(a[1], b[1], t))).multiplyScalar(1 - DUZ).addScaledVector(uA, (1 - t) * DUZ).addScaledVector(uB, t * DUZ); }, nr = t => kabukNormal(ara(a[0], b[0], t) * RAD, Math.min(34.6, ara(a[1], b[1], t)));
    for (let i = 0; i < K; i++) {
      const N0 = nr(i / K), N1 = nr((i + 1) / K), p0 = kn(i / K).addScaledVector(N0, 0.13), p1 = kn((i + 1) / K).addScaledVector(N1, 0.13), yan = p1.clone().sub(p0).cross(N0).normalize().multiplyScalar(0.21);
      cizgi.dort([dz(p0.clone().add(yan)), dz(p1.clone().add(yan)), dz(p1.clone().sub(yan)), dz(p0.clone().sub(yan))], [N0, N1, N1, N0]);
    }
    if (Math.abs(a[1] - b[1]) > 3.5 && r() > 0.12) { // LED yatay olmayan kenarlarda: kırık çizgi
      const L = led[yesil ? 1 : 0], G = 1.9; for (let i = 0; i < K; i++) { const N0 = nr(i / K), N1 = nr((i + 1) / K), p0 = kn(i / K).addScaledVector(N0, 0.24), p1 = kn((i + 1) / K).addScaledVector(N1, 0.24), yan = p1.clone().sub(p0).cross(N0).normalize().multiplyScalar(G), v0 = i ? 0.5 : 0.24, v1 = i < K - 1 ? 0.5 : 0.76; on(L, [dz(p0.clone().add(yan)), dz(p1.clone().add(yan)), dz(p1.clone().sub(yan)), dz(p0.clone().sub(yan))], [N0, N1, N1, N0], [[1, v0], [1, v1], [0, v1], [0, v0]]); }
      const [f, y0] = a[1] < b[1] ? a : b; if (y0 < 9) alt.push([f, yesil]);
    }
    for (let i = 0; i < 2; i++) ic.boru(dz(kn(i / 2).addScaledVector(nr(i / 2), -0.34)), dz(kn((i + 1) / 2).addScaledVector(nr((i + 1) / 2), -0.34)), 0.18, 4);
  }
  for (let k = 0; k < DILIM.length; k++) for (let i = 0; i < 3; i++) { const a = catiNok(k, i / 3, 0, false), b = catiNok(k, (i + 1) / 3, 0, false); a[1] += 0.08; b[1] += 0.08; cizgi.boru(a, b, 0.2, 4); } // çatı ile cephe dikişi
  y.ekle('duz', cizgi.geo(), { renk: '#24292a' });
  // yere düşen renk: her alt çizginin önünde, dışa doğru sönen leke
  for (const [f0, yesil] of alt) { const f = f0 * RAD, e = 0.2, Y = new THREE.Vector3(0, 1, 0), B = 4; for (let i = 0; i < B; i++) { const a = f - e + 2 * e * i / B, b = a + 2 * e / B; on(yer[yesil ? 1 : 0], [nok(a, 91, 111, 0.24), nok(b, 91, 111, 0.24), nok(b, 122, 142.7, 0.24), nok(a, 122, 142.7, 0.24)], [Y, Y, Y, Y], [[0.58, i / B], [0.58, (i + 1) / B], [1, (i + 1) / B], [1, i / B]]); } }
  led.forEach((L, i) => { y.ekle(ledMalzeme(), L.geo(), { renk: LED[i], uv: 'aynen' }); y.ekle(ledMalzeme(), yer[i].geo(), { renk: LED[i], ton: i ? 0.3 : 0.2, uv: 'aynen' }); });
  y.ince(() => y.ekle('metal', ic.geo(), { renk: '#c9cdcd' }));
  // alt kenar, saçak altı, geri çekilmiş zemin kat
  halka(y, 'metal', [[93.3, 113.3, 3, 3.95], [93.75, 113.75, 3, 4.45]], 96, { renk: '#d5d8d6' });
  halka(y, 'duz', [[82, 100, 3, 4.7], [93.3, 113.3, 3, 4.05]], 96, { renk: '#8d918f' });
  halka(y, 'cam', [[83, 101, 3, 0], [82.5, 100.5, 3, 4.75]], 96, { renk: '#26343a' });
  y.ince(() => {
    const beton = new Ag(), cer = new Ag();
    for (let i = 0; i < 62; i++) { // her makas ekseninde V biçimli beton ayak
      const f = DILIM[i][1], u = [-Math.sin(f), 0, Math.cos(f)]; for (const s of [-1, 1]) { const a = nok(f, 88.6, 107.6, 0), b = nok(f, 92.7, 112.6, 4.4); beton.boru(a, [b[0] + u[0] * s * 1.3, b[1], b[2] + u[2] * s * 1.3], 0.34, 10); }
      y.kutu('duz', 1.3, 0.35, 1.3, { x: nok(f, 88.6, 107.6, 0)[0], z: nok(f, 88.6, 107.6, 0)[2], don: -f, renk: '#b5b6b1' });
    }
    y.ekle('duz', beton.geo(), { renk: '#cfd0cb' });
    for (let i = 0; i < 192; i++) { const f = i / 192 * IKI; cer.boru(nok(f, 83.05, 101.05, 0), nok(f, 82.6, 100.6, 4.7), 0.06, 4); } for (const h of [2.6]) for (let i = 0; i < 144; i++) cer.boru(nok(i / 144 * IKI, 83, 101, h), nok((i + 1) / 144 * IKI, 83, 101, h), 0.05, 4);
    y.ekle('metal', cer.geo(), { renk: '#b9c1c1' });
    // giriş kapıları: 24 turnike panosu (sayı tahmini)
    const kapi = new Ag(); for (let i = 0; i < 24; i++) { const f = (i + 0.5) / 24 * IKI, c = nok(f, 83.4, 101.4, 0), t = V3(nok(f + 0.01, 83.4, 101.4, 0)).sub(V3(nok(f - 0.01, 83.4, 101.4, 0))).normalize().multiplyScalar(4), n = [Math.cos(f), 0, Math.sin(f)]; kapi.duz([[c[0] - t.x, 0.05, c[2] - t.z], [c[0] + t.x, 0.05, c[2] + t.z], [c[0] + t.x, 4.1, c[2] + t.z], [c[0] - t.x, 4.1, c[2] - t.z]], n, [[0.5, 0], [1, 0], [1, 0.5], [0.5, 0.5]]); }
    y.ekle(D.pankart, kapi.geo(), { uv: 'aynen', ton: 0.8 });
  });
}

const catiY = t => 35 + 1.8 * (1 - (1 - t) ** 2);
/** Çatı noktası: k dilim, s dilim içi 0-1, t dıştan içe 0-1 */
function catiNok(k, s, t, kabar = true) {
  const A = DILIM[k], B = k === DILIM.length - 1 ? [IKI, IKI] : DILIM[k + 1], i = nok(ara(A[0], B[0], s), 46, 64.5, 0), d = nok(ara(A[1], B[1], s), 86, 104.4, 0), p = ara3(d, i, t);
  const boy = 1.75 * Math.min(1, 0.1 + t * 9) * (1 - 0.13 * Math.pow(Math.abs(Math.cos(t * 7 * Math.PI)), 6)); p[1] = catiY(t) + (kabar ? boy * Math.pow(4 * s * (1 - s), 0.75) : 0); return p;
}
function cati(y, D) {
  // 62 dilimli şişkin zar: dilim ortası yüksek, birleşim yerleri çökük, enine kemerlerde hafif boğum
  const S = 6, M = 14, p = [], u = [], n = [], ix = []; const e = 0.004;
  for (let k = 0; k < DILIM.length; k++) {
    const b = p.length / 3;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= S; i++) {
      const s = i / S, t = j / M, q = catiNok(k, s, t); p.push(...q); u.push((q[0] - MX + 100) / 200, 1 - (q[2] - MZ + 120) / 240);
      const s0 = Math.max(0.02, s - 0.05), s1 = Math.min(0.98, s + 0.05), a = V3(catiNok(k, s1, t)).sub(V3(catiNok(k, s0, t))), c = V3(catiNok(k, s, Math.min(1, t + e * 6))).sub(V3(catiNok(k, s, Math.max(0, t - e * 6)))), N = a.cross(c).normalize(); if (N.y < 0) N.negate(); n.push(N.x, N.y, N.z);
    }
    const w = S + 1; for (let j = 0; j < M; j++) for (let i = 0; i < S; i++) { const a = b + j * w + i, c = a + 1, d = a + w, f = d + 1; ix.push(a, f, c, a, d, f); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); y.ekle(D.cati, g, { uv: 'aynen' });
  // ışık köprüsü: yarı saydam şeridin dış çizgisinde, çatının altında (direk yok)
  halka(y, 'metal', [[53.6, 72.1, 3, 33.6], [55.4, 73.9, 3, 33.6], [55.4, 73.9, 3, 33.9], [53.6, 72.1, 3, 33.9], [53.6, 72.1, 3, 33.6]], 96, { renk: '#c9cdcd', keskin: true });
  y.ince(() => {
    const ana = new Ag(), ince = new Ag(), isik = new Ag(), N = DILIM.length;
    for (let k = 0; k < N; k++) {
      const [fi, fd] = DILIM[k], ust = [], alt = [], T = 7;
      // hilal makas: üst tribünün arkasından kalkıp cephe içinden kıvrılır, iç kenarda birleşir
      ust.push(nok(fd, 90.5, 110.5, 24)); ust.push(nok(fd, 91.5, 111.5, 28.5)); ust.push(nok(fd, 88.6, 108, 32.2)); for (let j = 0; j <= T; j++) { const q = catiNok(k, 0, j / T, false); q[1] -= 0.35; ust.push(q); }
      const ia = nok(fi, 46, 64.5, 36.45), da = nok(fd, 86, 104.4, 0); alt.push(nok(fd, 83.8, 103.3, 23.8)); alt.push(nok(fd, 85.2, 104.2, 27.4)); alt.push(nok(fd, 83.2, 101.4, 30.8)); for (let j = 0; j <= T; j++) { const t = 0.1 + 0.9 * j / T, q = ara3(da, ia, t); q[1] = ara(32.2, 36.4, Math.pow(j / T, 1.25)); alt.push(q); }
      ana.yol(ust, 0.26, 7); ana.yol(alt, 0.3, 7);
      for (let i = 0; i < ust.length; i++) { if (i < ust.length - 1) ince.boru(ust[i], alt[i], 0.1, 4); if (i && i < ust.length - 1) ince.boru(i % 2 ? ust[i - 1] : alt[i - 1], i % 2 ? alt[i] : ust[i], 0.1, 4); }
      // makaslar arası aşıklar ve kemerler
      for (let j = 0; j <= 7; j++) { const t = j / 7, a = catiNok(k, 0, t, false), b = catiNok(k, 1, t, false); a[1] -= 0.3; b[1] -= 0.3; ince.boru(a, b, 0.09, 4); if (j % 2 === 0) continue; const K = []; const m = j === 7 ? 6 : 4; for (let i = 0; i <= m; i++) { const q = catiNok(k, i / m, t); q[1] -= 0.1; K.push(q); } ince.yol(K, j === 7 ? 0.12 : 0.07, j === 7 ? 5 : 4); }
      for (let i = 1; i < 6; i += 2) { const a = catiNok(k, i / 6, 1), b = catiNok(k, i / 6, 1, false); ince.boru(a, [b[0], b[1] - 0.3, b[2]], 0.045, 4); }
      const k2 = (k + 1) % N, a1 = nok(fd, 91.5, 111.5, 28.5), b1 = nok(DILIM[k2][1], 91.5, 111.5, 28.5); ince.boru(a1, b1, 0.12, 5); ince.boru(nok(fd, 90.5, 110.5, 24), b1, 0.09, 5); ince.boru(a1, nok(DILIM[k2][1], 90.5, 110.5, 24), 0.09, 5);
    }
    // ışık köprüsü korkuluğu, askılar, iki sıra projektör
    for (let i = 0; i < 124; i++) { const f = i / 124 * IKI, f2 = (i + 1) / 124 * IKI; if (i % 2 === 0) for (const h of [33.9]) ince.boru(nok(f, 54.5, 73, h), nok(f, 54.5, 73, 35.6), 0.05, 3); for (const [a, b] of [[53.6, 72.1], [55.4, 73.9]]) { ince.boru(nok(f, a, b, 35), nok(f2, a, b, 35), 0.05, 3); ince.boru(nok(f, a, b, 33.9), nok(f, a, b, 35), 0.04, 3); } }
    for (let i = 0; i < 120; i++) { const f = (i + 0.5) / 120 * IKI; for (const [h, ek, c] of [[34.3, 0, '#5b3430'], [32.9, -0.3, '#c6cac9']]) { const q = nok(f, 53.2 + ek, 71.7 + ek, h - 0.4); y.kutu('metal', 0.85, 0.85, 0.95, { x: q[0], y: q[1], z: q[2], don: -f, renk: c }); { const c2 = nok(f, 52.7 + ek, 71.2 + ek, 0), u = [-Math.sin(f) * 0.4, Math.cos(f) * 0.4], b0 = h - 0.36, b1 = h + 0.36; isik.duz([[c2[0] - u[0], b0, c2[2] - u[1]], [c2[0] + u[0], b0, c2[2] + u[1]], [c2[0] + u[0], b1, c2[2] + u[1]], [c2[0] - u[0], b1, c2[2] - u[1]]], [-Math.cos(f), 0, -Math.sin(f)]); } } }
    y.ekle('metal', ana.geo(), { renk: '#c3c7c6' }); y.ekle('cam', isik.geo(), { renk: '#f4f7ff' }); y.ekle('metal', ince.geo(), { renk: '#b4b9b9' });
  });
  for (let i = 0; i < 44; i++) { const q = nok((i + 0.5) / 44 * IKI, 52.6, 71.1, 33.4); y.lamba(q[0], q[1], q[2], '#f2f6ff', 4.2); }
}

function tribunler(y, D) {
  const S = 144, F = s => cevreAci(s);
  // uzaktan görünen eğik yüzeyler (yakında basamakların altında kalır)
  halka(y, D.tribun, [[...ALT.a.slice(0, 3), 0.9, 0.002], [54.2, 72.8, 4.2, 6.1, 0.25], [...ALT.b.slice(0, 3), 11.3, 0.498]], S, { ters: true, uv: true, f: F });
  halka(y, D.tribun, [[...UST.a.slice(0, 3), 14.8, 0.502], [74, 93.3, 3.2, 19.2, 0.75], [...UST.b.slice(0, 3), 23.6, 0.998]], S, { ters: true, uv: true, f: F });
  halka(y, 'duz', [[43.7, 62.1, 5, 0.1], [43.7, 62.1, 5, 2.5]], S, { ters: true, renk: '#d9dbd7' }); halka(y, 'duz', [[43.7, 62.1, 5, 2.5], [44, 62.4, 5, 2.5]], S, { ters: true, renk: '#e6e8e4' });
  halka(y, 'duz', [[64, 83, 3.5, 11.9], [68.5, 87.5, 3.4, 11.9]], S, { ters: true, renk: '#8c918f' });
  halka(y, 'cam', [[68.5, 87.5, 3.4, 11.9], [68.5, 87.5, 3.4, 14.6]], S, { ters: true, renk: '#2b383c' });
  halka(y, 'duz', [[68.5, 87.5, 3.4, 14.6], [64.7, 83.7, 3.4, 14.6]], S, { ters: true, renk: '#b9bdba' }); halka(y, 'duz', [[64.7, 83.7, 3.4, 14.6], [64.7, 83.7, 3.4, 15.4], [65, 84, 3.4, 15.4]], S, { ters: true, renk: '#e2e5e2' });
  halka(y, 'duz', [[82.6, 102.1, 3, 24.2], [93, 113, 3, 24]], 96, { ters: true, renk: '#8a8f8d' }); // üst gezinti
  halka(y, 'duz', [[84, 103, 3, 4.8], [94.5, 114.5, 3, 12], [93, 113, 3, 23.9]], 72, { renk: '#5c6260' });
  y.ince(() => {
    const beton = new Ag(), sari = new Ag(), kol = new Renkli(), r = rastgele(77), kor = new Ag();
    const bol = [ALT, UST];
    for (const kat of [0, 1]) {
      const K = bol[kat], n = K.n, dy = (K.b[3] - K.a[3]) / n, H = kat ? 36 : 18, cev = kat ? 540 : 470;
      const P = (f, t, h, ek = 0) => katNok(K, f, t, h, ek);
      for (let d = 0; d < NB; d++) {
        const s0 = (d - 0.5) / NB, sq = q => s0 + q / NB, KAY = 0.034, AC = q => cevreAci(((sq(q) % 1) + 1) % 1);
        const B = 5, fb = []; for (let i = 0; i <= B; i++) fb.push(i === 0 ? AC(1e-6) : i === B ? AC(1 - 1e-6) : AC(i / B));
        for (let i = 1; i <= B; i++) if (fb[i] < fb[i - 1] - 1) fb[i] += IKI;
        const orta = AC(0.5), ic = [-Math.cos(orta), 0, -Math.sin(orta)];
        for (let s = 0; s < n; s++) {
          const h = K.a[3] + s * dy, t0 = s / n, t1 = (s + 1) / n;
          for (let i = 0; i < B; i++) { beton.duz([P(fb[i], t0, h), P(fb[i + 1], t0, h), P(fb[i + 1], t1, h), P(fb[i], t1, h)], [0, 1, 0]); beton.duz([P(fb[i], t1, h), P(fb[i + 1], t1, h), P(fb[i + 1], t1, h + dy), P(fb[i], t1, h + dy)], ic); }
          // koltuk dizisi: aynı renkli komşular tek parça; ağız (vomitoryum) çevresi boş
          const bos = q => kat && s >= 6 && s <= 10 ? Math.min(q, 1 - q) < 0.085 : !kat && s >= n - 4 ? Math.min(q, 1 - q) < 0.075 : false;
          let bas = 0, renk = null; const yaz = (a, b, c) => {
            const qa = KAY + (1 - 2 * KAY) * a / H, qb = KAY + (1 - 2 * KAY) * b / H, f0 = AC(qa); let f1 = AC(qb); if (f1 < f0 - 1) f1 += IKI; const ag = kol.al(c), u0 = Math.round(qa * cev / NB * 2) / 4, u1 = u0 + Math.max(1, Math.round((qb - qa) * cev / NB * 2)) / 4;
            const e0 = 0.36, e1 = 0.62, t = t0; ag.duz([P(f0, t, h + 0.43, 0.18), P(f1, t, h + 0.43, 0.18), P(f1, t, h + 0.4, e1 - 0.04), P(f0, t, h + 0.4, e1 - 0.04)], [0, 1, 0], [[u0, 0.02], [u1, 0.02], [u1, 0.48], [u0, 0.48]]);
            ag.duz([P(f0, t, h + 0.36, e1 - 0.05), P(f1, t, h + 0.36, e1 - 0.05), P(f1, t, h + 0.86, e1 + 0.1), P(f0, t, h + 0.86, e1 + 0.1)], ic, [[u0, 0.5], [u1, 0.5], [u1, 0.99], [u0, 0.99]]);
          };
          for (let i = 0; i <= H; i++) { const q = (i + 0.5) / H, c = i < H && !bos(KAY + (1 - 2 * KAY) * q) ? koltukRengi(kat, d, q, s, i % 9 === 0 || !renk ? r : () => 0.99) : null; const ay = c && renk && (c === renk || (kat ? YESIL : BEYAZ).includes(c) && (kat ? YESIL : BEYAZ).includes(renk)); if (!ay || i - bas >= (kat ? 9 : 5)) { if (renk) yaz(bas, i, renk); bas = i; renk = c; } }
          // merdiven: her sırada iki basamak, sarı burun
          const fm = AC(1e-6); if (kat && s >= 6 && s <= 9) continue;
          for (let k = 0; k < 2; k++) { const hh = h + dy * k / 2 + 0.03, ta = ara(t0, t1, k / 2), tb = ara(t0, t1, (k + 1) / 2), w = 0.72, m0 = V3(P(fm, ta, hh)), m1 = V3(P(fm, tb, hh)), yn = new THREE.Vector3(-Math.sin(fm), 0, Math.cos(fm)).multiplyScalar(w), q0 = dz(m0.clone().sub(yn)), q1 = dz(m0.clone().add(yn)), q2 = dz(m1.clone().add(yn)), q3 = dz(m1.clone().sub(yn)); sari.duz([q0, q1, q2, q3], [0, 1, 0]); sari.duz([[q3[0], hh, q3[2]], [q2[0], hh, q2[2]], [q2[0], hh + dy / 2, q2[2]], [q3[0], hh + dy / 2, q3[2]]], [-Math.cos(fm), 0, -Math.sin(fm)]); }
        }
        // ağızlar: üst katta 7-10. sıralar arası, alt katta en üstte
        const fm = AC(1e-6), vt = kat ? 0.36 : 0.9, vh = kat ? K.a[3] + 6 * dy : K.b[3] - 2.0, q = P(fm, vt, 0);
        y.it(q[0], vh, q[2], -fm - Math.PI / 2, () => { const w = kat ? 2.6 : 2.4, hh = kat ? 2.5 : 2.3; for (const s of [-1, 1]) y.kutu('duz', 0.25, hh, 3, { x: s * w / 2, z: -1.2, renk: '#b7b8ad' }); y.kutu('duz', w + 0.25, 0.25, 3, { y: hh, z: -1.2, renk: '#c4c5ba' }); y.kutu('duz', w, hh, 0.2, { z: -1.4, renk: '#15191a' }); y.kutu('duz', w, 0.08, 2.4, { z: 0.4, renk: '#b8a77c' }); if (kat) for (const s of [-1, 1]) y.kutu('duz', 0.9, 0.5, 2, { x: s * 2.1, y: 0.2, z: -1.2, renk: '#b8a77c' }); });
      }
    }
    y.ekle('duz', beton.geo(), { renk: '#a3a8a3', uv: 'kutu' }); y.ekle('duz', sari.geo(), { renk: '#b9a87d' }); kol.bas(y, D.koltuk);
    // localar: iki sıra kırmızı koltuk, kolonlar; katların ön korkulukları
    const kir = new Ag(), kolon = new Ag(), pan = new Ag(), TT = 216;
    for (let i = 0; i < TT; i++) {
      const f = cevreAci(i / TT), f2 = i === TT - 1 ? Math.PI : cevreAci((i + 1) / TT), ic = [-Math.cos(f), 0, -Math.sin(f)];
      for (const [e, h] of [[65.6, 12], [66.7, 12.35]]) { kir.duz([nok(f, e, e + 19, h + 0.4, 3.4), nok(f2, e, e + 19, h + 0.4, 3.4), nok(f2, e + 0.45, e + 19.45, h + 0.4, 3.4), nok(f, e + 0.45, e + 19.45, h + 0.4, 3.4)], [0, 1, 0], [[0, 0.02], [1, 0.02], [1, 0.48], [0, 0.48]]); kir.duz([nok(f, e + 0.45, e + 19.45, h + 0.4, 3.4), nok(f2, e + 0.45, e + 19.45, h + 0.4, 3.4), nok(f2, e + 0.55, e + 19.55, h + 0.95, 3.4), nok(f, e + 0.55, e + 19.55, h + 0.95, 3.4)], ic, [[0, 0.5], [1, 0.5], [1, 0.99], [0, 0.99]]); }
      if (i % 3 === 0) kolon.boru(nok(f, 67.9, 86.9, 11.9, 3.4), nok(f, 67.9, 86.9, 14.6, 3.4), 0.16, 6);
      for (const [a, b, us, h] of [[64.75, 83.75, 3.4, 15.4], [43.75, 62.15, 5, 2.5], [64.2, 83.2, 3.5, 11.9], [84.2, 103.7, 3, 24.2]]) { const p = nok(f, a, b, h, us), p2 = nok(f2, a, b, h, us); kor.boru([p[0], h + 1, p[2]], [p2[0], h + 1, p2[2]], 0.035, 3); if (h > 15) kor.boru([p[0], h + 0.5, p[2]], [p2[0], h + 0.5, p2[2]], 0.022, 3); kor.boru(p, [p[0], h + 1, p[2]], 0.03, 3); }
      // kat kenarındaki afiş şeridi: aralıklı
      const sat = [0, 1, 0, 2, 1, 3][Math.floor(i / 6) % 6], u0 = (i % 6) / 6, u1 = u0 + 1 / 6; if (Math.floor(i / 6) % 4 !== 3) pan.duz([nok(f, 64.55, 83.55, 14.55, 3.4), nok(f2, 64.55, 83.55, 14.55, 3.4), nok(f2, 64.55, 83.55, 15.4, 3.4), nok(f, 64.55, 83.55, 15.4, 3.4)], ic, [[u0, 1 - (sat + 1) / 8], [u1, 1 - (sat + 1) / 8], [u1, 1 - sat / 8], [u0, 1 - sat / 8]]);
    }
    y.ekle(D.koltuk, kir.geo(), { renk: '#a3262c', uv: 'aynen' }); y.ekle('duz', kolon.geo(), { renk: '#c7cac6' }); y.ekle('metal', kor.geo(), { renk: '#7f8888' }); y.ekle(D.pankart, pan.geo(), { uv: 'aynen' });
  });
}

function saha(y, D) {
  const g = new THREE.PlaneGeometry(82, 122); g.rotateX(-Math.PI / 2); y.ekle(D.saha, g, { x: MX, y: 0.22, z: MZ, uv: 'aynen' });
  halka(y, 'duz', [[40, 59, 5, 0.12], [44, 62.5, 5, 0.14]], 96, { ters: true, renk: '#8a5145' });
  y.ince(() => {
    const boru = new Ag(), ag = new Ag();
    for (const s of [-1, 1]) { // kaleler ve fileler
      const z = MZ + s * 52.5, zz = z + s * 2, P = (x, h, k) => [MX + x, h + 0.22, k];
      boru.boru(P(-3.72, 0, z), P(-3.72, 2.5, z), 0.06, 8); boru.boru(P(3.72, 0, z), P(3.72, 2.5, z), 0.06, 8); boru.boru(P(-3.72, 2.5, z), P(3.72, 2.5, z), 0.06, 8);
      for (let i = 0; i <= 24; i++) { const x = -3.7 + i * 7.4 / 24; ag.boru(P(x, 0, zz), P(x, 2.44, z + s * 0.9), 0.012, 3); } for (let i = 0; i <= 8; i++) { const t = i / 8; ag.boru(P(-3.7, 2.44 * t, ara(zz, z + s * 0.9, t)), P(3.7, 2.44 * t, ara(zz, z + s * 0.9, t)), 0.012, 3); }
      for (const x of [-34, 34]) boru.boru(P(x, 0, z), P(x, 1.6, z), 0.03, 5);
    }
    y.ekle('duz', boru.geo(), { renk: '#fbfbf8' }); y.ekle('duz', ag.geo(), { renk: '#e3e6e3' });
    // saha kenarı reklam panoları: doğu, kuzey, güney
    const rek = new Ag(), koy = (a, b, yon, i) => { const sat = [2, 0, 1, 3][i % 4]; rek.duz([[a[0], 0.24, a[1]], [b[0], 0.24, b[1]], [b[0], 1.2, b[1]], [a[0], 1.2, a[1]]], yon, [[0, 1 - (sat + 1) / 8], [0.5, 1 - (sat + 1) / 8], [0.5, 1 - sat / 8], [0, 1 - sat / 8]]); };
    for (let i = 0; i < 17; i++) koy([MX + 38.6, MZ - 51 + i * 6], [MX + 38.6, MZ - 45.2 + i * 6], [-1, 0, 0], i);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const a = MX - 33 + i * 6, b = a + 5.8; koy(s > 0 ? [b, MZ + s * 57] : [a, MZ + s * 57], s > 0 ? [a, MZ + s * 57] : [b, MZ + s * 57], [0, 0, -s], i + 1); }
    y.ekle(D.pankart, rek.geo(), { uv: 'aynen' });
    // yedek kulübeleri (beyaz üstlü, uyduda x=-44) ve oyuncu tüneli (z=-7)
    for (const [z, b] of [[-29.5, 5], [-19, 11], [6, 12], [17, 6]]) y.it(-42.4, 0.2, z, 0, () => { y.kutu('duz', 0.2, 2.1, b, { x: -1, renk: '#e8eae6' }); y.kutu('cam', 2, 0.08, b, { y: 2.1, renk: '#dfe7e8' }); y.kutu('duz', 0.5, 0.5, b - 0.6, { x: -0.5, renk: '#a3262c' }); });
    y.it(-49.4, 0.2, -6.7, 0, () => { y.kutu('duz', 9.5, 3, 0.3, { z: -1.9, renk: '#cfd2ce' }); y.kutu('duz', 9.5, 3, 0.3, { z: 1.9, renk: '#cfd2ce' }); y.kutu('duz', 9.5, 0.3, 4.1, { y: 3, renk: '#e4e6e2' }); y.kutu('duz', 0.2, 3, 3.6, { x: 4.4, renk: '#14181a' }); });
    // köşe girişleri: koyu geçit ve beyaz söve
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const f = Math.atan2(b * 57, a * 39), q = nok(f, 45.5, 63.9, 0.1, 5); y.it(q[0], 0.1, q[2], -f - Math.PI / 2, () => { y.kutu('duz', 6, 4.6, 5, { z: -1.5, renk: '#d3d6d2' }); y.kutu('duz', 4.6, 3.6, 0.2, { z: 1.05, renk: '#171b1c' }); y.kutu('duz', 6.4, 0.3, 5.6, { y: 4.6, z: -1.5, renk: '#e8eae7' }); }); }
  });
  // dev ekranlar (kuzey ve güney, çatı altında)
  for (const s of [-1, 1]) { const e = new Ag(), z = MZ + s * 96.6; e.duz([[MX - 6.6, 26.6, z], [MX + 6.6, 26.6, z], [MX + 6.6, 32, z], [MX - 6.6, 32, z]].map(a => s > 0 ? [2 * MX - a[0], a[1], a[2]] : a), [0, 0, -s], [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]]); y.ekle(D.pankart, e.geo(), { uv: 'aynen' }); y.kutu('metal', 13.8, 6, 0.5, { x: MX, y: 26.3, z: z + s * 0.35, renk: '#2b3032' }); }
}

function cevre(y) {
  const N = 144, DB = 80;
  // gri taş halka, koyu halka yol ve ışınsal koyu şeritler (uyduda aralık ~8.8 m)
  halka(y, 'zemin', [[82, 100, 3, 0.1], [128.3, 149, 3, 0.1]], N, { ters: true, renk: '#c6c2b8' });
  halka(y, 'zemin', [[104.6, 125.8, 3, 0.16], [109, 130.2, 3, 0.16]], N, { ters: true, renk: '#7d7e7b' });
  halka(y, 'duz', [[128.3, 149, 3, 0.28], [128.7, 149.4, 3, 0.28]], N, { ters: true, renk: '#b9b8b2' });
  const serit = new Ag(); for (let i = 0; i < DB; i++) { const f = cevreAci((i + 0.5) / DB), a = nok(f, 94.5, 115, 0.21), b = nok(f, 128.2, 148.9, 0.21), u = [-Math.sin(f) * 0.55, 0, Math.cos(f) * 0.55]; serit.duz([[a[0] - u[0], a[1], a[2] - u[2]], [a[0] + u[0], a[1], a[2] + u[2]], [b[0] + u[0], b[1], b[2] + u[2]], [b[0] - u[0], b[1], b[2] - u[2]]], [0, 1, 0]); }
  y.ekle('zemin', serit.geo(), { renk: '#83847f', uv: 'kutu' });
  y.ince(() => {
    const cit = new Ag(), direk = new Ag();
    for (let i = 0; i < 208; i++) { // güvenlik çiti: halka yolun içinde
      if (i % 13 === 0) continue; const f = i / 208 * IKI, f2 = (i + 1) / 208 * IKI, a = nok(f, 103, 124.2, 0.1), b = nok(f2, 103, 124.2, 0.1); for (const h of [0.35, 1.3, 2.2]) cit.boru([a[0], h, a[2]], [b[0], h, b[2]], 0.03, 3); for (let k = 0; k < 5; k++) { const q = ara3(a, b, k / 5); cit.boru(q, [q[0], 2.2, q[2]], k ? 0.016 : 0.05, 3); }
    }
    y.ekle('metal', cit.geo(), { renk: '#7c8fa8' });
    for (let i = 0; i < 40; i++) { const f = cevreAci((i + 0.25) / 40), a = nok(f, 119, 139.8, 0.1); direk.boru(a, [a[0], 12, a[2]], 0.11, 8); y.govde('duz', 0.25, 0.75, 0.35, 16, { x: a[0], y: 11.9, z: a[2], renk: '#eceeed', duz: false }); y.kutu('duz', 0.6, 0.3, 0.6, { x: a[0], y: 0.1, z: a[2], renk: '#a9aaa5' }); }
    y.ekle('metal', direk.geo(), { renk: '#9aa1a3' });
    // batı dış kenarında çimli fidan şeridi (uyduda x -122..-130)
    for (let i = 0; i < 16; i++) y.agac(-133 + (i % 3) * 1.5, -92 + i * 12.4, 3.6 + (i % 4) * 0.5, 'cinar');
  });
  y.kutu('cim', 9, 0.16, 62, { x: -133, z: -62, renk: '#66753f' }); y.kutu('cim', 9, 0.16, 52, { x: -133, z: 52, renk: '#66753f' });
  // batı girişindeki üç direkli totem (yüksekliği fotoğraf oranından)
  y.it(-108, 0, -52, 1.2, () => { for (const [x, h, c] of [[-1.3, 11, '#f0f1ee'], [0, 12, '#17704a'], [1.3, 10.4, '#f0f1ee']]) y.kutu('duz', 0.8, h, 0.8, { x, renk: c }); y.kutu('duz', 4.4, 0.5, 2.2, { renk: '#b9bbb6' }); });
}

export function kur() {
  const y = new Yapici(31), D = dokular();
  cephe(y, D); cati(y, D); tribunler(y, D); saha(y, D); cevre(y);
  // çarpışma: ortası açık halka (açıklıktan sahaya inilebilir)
  for (let i = 0; i < 28; i++) { const f = (i + 0.5) / 28 * IKI, d = yar(f, 98, 119), k = yar(f, 47, 65.5), m = (d + k) / 2, en = IKI * d / 28 * 1.02; y.engel(MX + Math.cos(f) * m, MZ + Math.sin(f) * m, d - k, en, 38.5, -f); }
  const kok = y.bitir(); kok.traverse(o => { if (o.material?.name === 'stadLed') { o.castShadow = false; o.renderOrder = 6; } }); return kok;
}
