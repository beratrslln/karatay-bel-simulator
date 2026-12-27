// Alaeddin Tepesi: tepe, Alaeddin Camii, II. Kılıçarslan Köşkü kalıntısı ve koruma yapısı, Şehitler Anıtı, yollar, ağaçlar.
// Tabanlar OSM'den birebir: tepe w259023284, cami w128082061, yapı w259023285, yollar aşağıda.
// Yükseklikler: hazır ölçü bulunamadı. Kulesite'den çekilen Commons fotoğrafı ("Konya view from Seljuk Tower 3998")
// hava görüntüsüyle ölçeklenerek bulundu; kot sıfırı tepeyi çevreleyen yoldur. Tepenin biçimi (doruk caminin
// güneybatısında, güneye doğru alçalma) yükseklik karosundan. Yerleşim: Esri hava görüntüsü.
// Cami ayrıntıları: Commons 4171, 4175, 2273, 2278, 4166, "Konya; Alâeddin Camii", "Türbe Kilij Arslan II".
import { Yapici, THREE, malzeme, ozelMalzeme, kemerYolu, rastgele, ayrinti } from '../ortak.js';

export const OSM = ['w128082061', 'w259023285', 'w670663826'];
export const GEZ = { aci: 165, egim: 22, uzaklik: 330, hedefY: 14 }; // gezi kamerası: köşk, taç kapı ve kümbetler birlikte görünür

// ---------- OSM çizimleri (yerel metre) ----------
const TEPE = [[-144.73, -56], [-139.58, -62.84], [-134.67, -68.47], [-129.05, -74.72], [-121.45, -82.28], [-113.61, -89.56], [-106.76, -95.38], [-100.12, -100.63], [-93.94, -105.11], [-86.91, -108.88], [-78.98, -112.26], [-70.35, -114.97], [-61.58, -117.32], [-52.79, -119.24], [-44.71, -120.87], [-37.04, -122.34], [-28.76, -123.28], [-4.31, -123.9], [2.82, -123.82], [10.59, -123.08], [18.2, -121.94], [42.49, -115.68], [49.56, -110.56], [54.89, -105.96], [60.71, -99.94], [65.06, -95.04], [69.56, -89.57], [74.04, -83.09], [89.3, -59.31], [112.19, -14.8], [114.49, -8.77], [115.9, -2.74], [118.88, 10.72], [121.86, 26.96], [126.02, 50.98], [127.02, 59.07], [127.19, 64.53], [126.26, 69.38], [125.06, 74.2], [113.78, 112.56], [110.76, 122.17], [107.26, 131.57], [103.71, 139.39], [96.42, 151.38], [70.22, 188.12], [65.33, 194.2], [60.24, 199.52], [55.58, 203.18], [20.98, 227.29], [9.31, 234.06], [1.04, 238.53], [-6.7, 242.46], [-15.56, 246.54], [-23.07, 249.53], [-32.88, 252.92], [-43.68, 255.76], [-51.34, 257.48], [-58.99, 258.32], [-71, 258.51], [-78.6, 258.12], [-85.42, 257.8], [-92.67, 257.32], [-100.57, 256.42], [-108.29, 255.34], [-115.55, 254.13], [-122.75, 252.02], [-129.5, 249.54], [-136.83, 246.12], [-143.43, 242.79], [-149.33, 239.18], [-154.75, 234.76], [-159.64, 229.15], [-164.87, 222.32], [-168.97, 216.28], [-172.68, 210.2], [-176.26, 203.85], [-179.82, 196.74], [-183.03, 189.97], [-185.85, 182.06], [-187.54, 174.83], [-189.38, 162.87], [-190.58, 152.28], [-191.36, 141.9], [-191.82, 132.7], [-191.64, 121.45], [-191.33, 110.16], [-190.53, 99.8], [-189.87, 90.85], [-189.15, 82.33], [-188.27, 74.75], [-186.8, 65.4], [-185.25, 57.49], [-183.55, 49.37], [-182.26, 42.32], [-180.59, 35.05], [-178.74, 27.58], [-176.65, 19], [-174.19, 10.27], [-171.17, 0.93], [-168.12, -7.78], [-158.34, -32.65], [-154.61, -40.25], [-150.57, -47.27]];
const CAMI = [[53.67, 21.45], [12.25, 6.5], [-24.96, -12.92], [2.65, -56.25], [38.36, -44.3], [58.17, -37.72], [59.07, -7.24]];
const YAPI = [[-83.5, 89], [-84.7, 96.3], [-80.2, 97.7], [-83.3, 119.3], [-86.6, 120.7], [-88.9, 122.5], [-88.5, 125.1], [-85.8, 128.2], [-81.6, 126.5], [-80.9, 129.8], [-63.1, 131.7], [-63.3, 129.9], [-57, 131.3], [-55.3, 118], [-58.6, 117.3], [-57, 102.5], [-60.9, 102.5], [-59.8, 91.3]];
// [genişlik, tür, noktalar]: a asfalt, t taş döşeme, p parke
const YOLLAR = [
  [3.2, 'a', [[-8.6, -57], [-54, -42.6], [-61.2, -39.4], [-66.6, -36.5], [-72.2, -31.9], [-74.1, -30.1], [-78.5, -25.4], [-83.4, -19.4], [-88, -12.1], [-91.7, -4.7], [-94, 1], [-96.1, 7.2], [-98, 13.6], [-99.8, 21.2], [-101.6, 30.1], [-102.4, 38.8], [-103, 47.5], [-103.6, 59.2], [-104.4, 72.8]]],
  [4, 'a', [[-50.1, 133.8], [-25.5, 169.1], [-24.7, 173.7], [-25.6, 177.7], [-28.8, 181.5], [-77, 217.2]]],
  [2.6, 't', [[-148.1, 61.5], [-104.4, 72.8]]], [2.6, 't', [[46.4, 38.9], [29.1, 93.9]]], [2.4, 't', [[-105, 140.2], [-151.7, 143.7]]],
  [3, 'a', [[-148.1, 61.5], [-146.6, 49.3], [-145.1, 40.6], [-142.9, 31.6], [-140.6, 24.6], [-137.8, 16.3], [-134.6, 7.8], [-129.8, -2.8], [-125, -13.2], [-119.9, -21.8], [-114.8, -30.3], [-110, -37.7], [-106, -43], [-104.1, -45.5], [-100.2, -49.3], [-96.1, -53.5], [-91.4, -57], [-83.5, -62.9], [-75.7, -68.2], [-66.8, -72.9], [-51, -81.2]]],
  [3.6, 't', [[-51, -81.2], [-5.1, -61.5]]],
  [2.6, 'a', [[-152.2, 228], [-154.7, 225.6], [-158.5, 221.6], [-162.5, 216.6], [-166.1, 211.3], [-169.3, 206.1], [-172.6, 200.3], [-175.7, 193.5], [-177.9, 187.6], [-179.5, 182.4], [-180.9, 176.9], [-182.2, 170.4], [-183.8, 158.9], [-185.3, 144.2], [-185.7, 137.4], [-185.7, 130.8], [-185.4, 123.9], [-185.3, 116], [-182.8, 85.3], [-182.1, 78.9], [-180.8, 70.7], [-179.3, 63.8], [-177.3, 55.6]]],
  [2.6, 'a', [[18.1, 219], [26.7, 213.5], [34.5, 208], [41.8, 203], [47.4, 198.1], [52.6, 192.8], [56.8, 187.6], [91.2, 140.9], [95.1, 134.4], [98.7, 127.4], [110.5, 97.5]]],
  [2.6, 'a', [[-51, -81.2], [-92, -96.9], [-96.5, -100.5]]],
  [5, 'a', [[-49.2, 82.6], [-48.4, 126.9], [-48.6, 130.9], [-50.1, 133.8], [-52.4, 135.4], [-55.7, 135.9], [-86.5, 132.6], [-91.9, 132.4], [-96.2, 132.9], [-99.7, 134.5], [-102.6, 136.8], [-105, 140.2], [-105.8, 144.9], [-106, 149.1], [-105.6, 152.8], [-105, 156.7], [-103.9, 161.3], [-101.2, 168.9], [-97.9, 176.3], [-77, 217.2], [-55.8, 253.1], [-53.2, 256.6]]],
  [2.6, 't', [[-105, 140.2], [-134.6, 195.2], [-152.2, 228]]],
  [2.6, 't', [[-25.5, 169.1], [-23, 169], [-17.8, 170.3], [-13.1, 172.9], [-7.8, 177.2], [-3, 183.2], [18.1, 219]]],
  [3.4, 'p', [[98.7, 127.4], [32, 111.7], [21.9, 109.4], [20.9, 105.5], [29.1, 93.9]]],
  [4, 't', [[89, -37.5], [95.4, -23.6], [99.4, -15.7], [101.9, -9.3], [105.3, -0.6], [108.2, 8.3], [111.5, 21.7], [114.3, 33.6], [116.5, 42.9], [118.2, 52.2], [118.5, 58.1], [118.7, 62.8], [118.7, 66.8], [110.5, 97.5]]],
  [3.4, 'p', [[110.5, 97.5], [103.6, 102.8], [99.8, 104], [96.1, 103.9], [92.2, 102.7], [89, 99.6], [86.2, 94.7], [84.2, 88.9], [76.5, 52.9]]],
  [3.4, 'p', [[76.5, 52.9], [67.3, 2.2]]],
  [3.4, 'p', [[76.5, 52.9], [67.5, 72], [62.4, 78.6], [56.8, 85.1], [51.4, 89.9], [47.6, 92.6], [42.5, 94.3], [37.8, 94.9], [29.1, 93.9], [-49.2, 82.6]]],
  [3, 'a', [[-104.4, 72.8], [-105, 140.2]]], [3, 't', [[-104.4, 72.8], [-88.5, 76.9], [-49.2, 82.6]]],
  [6.5, 't', [[89, -37.5], [9.4, -63.7], [4.9, -64.5], [1, -64], [-2.4, -62.9], [-5.1, -61.5]]],
  [3, 't', [[-177.3, 55.6], [-148.1, 61.5]]],
  [2.6, 'a', [[-151.7, 143.7], [-152.4, 135.6], [-152.5, 127.5], [-152.4, 117.8], [-151.8, 107.1], [-149.5, 73.7], [-148.1, 61.5]]],
  [2.4, 't', [[-151.7, 143.7], [-157.6, 144.8], [-181.1, 158.1], [-183.8, 158.9]]],
  [2.4, 't', [[-134.6, 195.2], [-137.8, 191], [-141.9, 184.6], [-144.8, 177.4], [-146.8, 170.4], [-148.2, 164.7], [-149.5, 156.7], [-150.5, 150], [-151.7, 143.7]]],
  [2.6, 'a', [[18.1, 219], [12.9, 222.2], [6.8, 225.5], [-16.2, 237.1], [-28.6, 243], [-40.6, 248.2], [-48, 251.5], [-55.8, 253.1], [-58.3, 253.5], [-64.7, 253.7], [-74.1, 253.7], [-81.3, 253.7], [-88.9, 253.1], [-96.4, 252.2], [-102.7, 250.8], [-109.2, 249.1], [-115.5, 247.2], [-121.1, 245.2], [-125.9, 243.4], [-132.6, 240.5], [-138.1, 237.7], [-142.9, 234.6], [-146.8, 231.9], [-152.2, 228]]],
  [4.5, 't', [[-5.1, -61.5], [-8.6, -57], [-36.4, -13.8]]], [3, 't', [[-36.4, -13.8], [-72.2, -31.9]]]
];
const MERDIVEN = [[3, [-186.3, 54], [-177.3, 55.6]], [2.6, [-191, 158.7], [-183.8, 158.9]], [2.6, [-156.4, 234.6], [-152.2, 228]], [3, [-106, -43], [-72.2, -31.9]], [6, [126.4, 67.7], [118.7, 66.8]]];

// ---------- tepenin yüksekliği ----------
const yum = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function icinde(p, x, z) { let i = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if ((p[a][1] > z) !== (p[b][1] > z) && x < (p[b][0] - p[a][0]) * (z - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) i = !i; return i; }
function parcaUzak(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
/** Çokgenin kenarına uzaklık; içeride artı, dışarıda eksi */
function kenarUzak(p, x, z) { let e = 1e9; for (let a = 0, b = p.length - 1; a < p.length; b = a++) e = Math.min(e, parcaUzak(x, z, p[a], p[b])); return icinde(p, x, z) ? e : -e; }

const ON = 13.8, GUNEY = 15.2, KOSK_Y = 4.2, ANIT_Y = 6.4;
// Düzlükler: [çokgen, kot, yumuşama payı]
const DUZLUK = [
  [[[-14, -52], [2, -66], [39, -54], [39, -44], [30, -28], [-20, -20]], ON, 11],
  [[[-29, -14], [-6, -34], [36, -26], [66, -14], [64, 30], [40, 62], [36, 34], [10, 12]], GUNEY, 13],
  [[[0, -108], [22, -108], [22, -91], [0, -91]], KOSK_Y, 9],
  [[[90, 52], [106, 52], [106, 72], [90, 72]], ANIT_Y, 9],
  [YAPI, 15.4, 8],
  [[[-19, -14], [2.5, -49], [54, -33], [55, -8], [50, 17], [13, 3]], 12.6, 4] // caminin içi: arazi döşemenin altında kalır
];
function ham(x, z) {
  const d = kenarUzak(TEPE, x, z); if (d < 0) return Math.max(-2, d * 0.3);
  const t = Math.min(1, d / 58), s = 0.45 * t + 0.55 * yum(t);
  let h = (13.9 + 3.6 * Math.exp(-((x + 35) ** 2 + (z - 60) ** 2) / 6500) - 5.6 * yum((z - 105) / 95)) * s;
  for (const [p, k, b] of DUZLUK) { const u = -kenarUzak(p, x, z); if (u < b) h += (k - h) * (1 - yum(u / b)); }
  // anıtın doğusundaki basamaklı iniş
  if (x > 106 && z > 50 && z < 74) h = Math.min(h, Math.max(0.2, ANIT_Y - (x - 106) * 0.36));
  return h;
}
const ADIM = 6, X0 = -198, Z0 = -126, NX = 56, NZ = 66;
let IZGARA = null;
function izgara() { if (!IZGARA) { IZGARA = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) IZGARA[j * NX + i] = ham(X0 + i * ADIM, Z0 + j * ADIM); yumusat(IZGARA); yumusat(IZGARA); } return IZGARA; }
/** Düzlüklerin kenarındaki kırıkları yuvarlar */
function yumusat(g) { const e = g.slice(); for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; g[k] = e[k] * 0.4 + (e[k - 1] + e[k + 1] + e[k - NX] + e[k + NX]) * 0.15; } }
function araDeger(x, z) {
  const g = izgara(), u = (x - X0) / ADIM, v = (z - Z0) / ADIM, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= NX - 1 || j >= NZ - 1) return 0;
  const a = u - i, b = v - j, k = j * NX + i; // köşegen: sağ üst - sol alt; ağdaki üçgenlerle aynı
  return a + b <= 1 ? g[k] + (g[k + 1] - g[k]) * a + (g[k + NX] - g[k]) * b : g[k + NX + 1] + (g[k + NX] - g[k + NX + 1]) * (1 - a) + (g[k + 1] - g[k + NX + 1]) * (1 - b);
}
/** Tepenin yerel (x,z) noktasındaki yüksekliği; tepe dışında 0. Çizilen ağla aynı yüzeydir. */
export function tepeYuksekligi(x, z) { if (x < -192 || x > 128 || z < -124 || z > 259 || !icinde(TEPE, x, z)) return 0; return Math.max(0, araDeger(x, z)); }

// ---------- dokular ----------
/** Karışık renkli kesme taş (kuzey cephe, avlu ve istinat duvarları) */
const karisikTas = () => ozelMalzeme('alaTas', 512, 512, (g, w, h, r) => {
  const R = ['#978f82', '#a6977f', '#b8a88f', '#c4b79f', '#918a7e', '#b09a7c', '#ccc0aa', '#9c8f7c'], n = 11, sh = h / n;
  for (let j = 0; j < n; j++) { const bas = r() * 60, dizi = []; for (let x = 0; x < w;) { let b = 38 + r() * 62; if (w - x - b < 30) b = w - x; dizi.push([x, b, R[Math.floor(Math.pow(r(), 0.8) * R.length)]]); x += b; } for (const [x, b, renk] of dizi) for (const k of [0, -w]) { g.fillStyle = renk; g.fillRect(x + bas + k, j * sh, b, sh); g.fillStyle = 'rgba(52,44,34,.5)'; g.fillRect(x + bas + k, j * sh, 2, sh); } g.fillStyle = 'rgba(52,44,34,.5)'; g.fillRect(0, j * sh, w, 2); }
  for (let i = 0; i < 7000; i++) { g.fillStyle = r() < 0.5 ? `rgba(30,24,16,${r() * 0.14})` : `rgba(255,250,235,${r() * 0.12})`; const b = 1 + r() * 4; g.fillRect(r() * w, r() * h, b, b); }
}, { olcek: 6.4, puruz: 0.92, tohum: 23 });
/** Küçük, açık renkli yığma taş (caminin yan ve arka duvarları) */
const yigmaTas = () => ozelMalzeme('alaMoloz', 512, 512, (g, w, h, r) => {
  g.fillStyle = '#c3a593'; g.fillRect(0, 0, w, h); const n = 21, sh = h / n;
  for (let j = 0; j < n; j++) for (let x = 0, b; x < w; x += b) { b = 22 + r() * 26; if (w - x - b < 14) b = w - x; const v = r() * 34 - 20; g.fillStyle = `rgb(${222 + v},${207 + v},${186 + v})`; g.beginPath(); g.roundRect(x + 1.5, j * sh + 1.5 + r() * 2, b - 3, sh - 3.5, 5); g.fill(); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(70,50,36,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
}, { olcek: 5, puruz: 0.93, tohum: 41 });

const PG = 7.2, PY = 7.5;
/** Kuzey taç kapı: gri ve beyaz mermer geçme kemer. Birim metre, ortası x = 0 */
const kapiDokusu = () => ozelMalzeme('alaKapi', 720, 750, (g, w, h, r) => {
  const m = w / PG, X = x => w / 2 + x * m, Y = y => h - y * m, BEYAZ = '#dcd8ce', GRI = '#808a93', KOYU = '#59626a';
  const cizgi = (renk, en, f) => { g.strokeStyle = renk; g.lineWidth = en * m; g.beginPath(); f(); g.stroke(); };
  g.fillStyle = '#a8a399'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 12; j++) for (let x = -r() * 60; x < w;) { const b = 60 + r() * 90; g.fillStyle = ['#8d949a', '#b9b6ac', '#9b9283', '#7d858c', '#a99c86'][Math.floor(r() * 5)]; g.fillRect(x, j * h / 12, b, h / 12); g.fillStyle = 'rgba(40,40,40,.4)'; g.fillRect(x, j * h / 12, 2, h / 12); g.fillRect(x, j * h / 12, b, 2); x += b; }
  // geçme pano
  g.fillStyle = BEYAZ; g.fillRect(X(-3.45), Y(7.1), 6.9 * m, 2.95 * m);
  const gri = (en, f) => { cizgi(KOYU, en, f); cizgi(GRI, en * 0.75, f); cizgi('#a5adb3', en * 0.15, f); };
  gri(0.28, () => g.rect(X(-3.3), Y(6.95), 6.6 * m, 2.65 * m));
  for (const s of [-1, 1]) { gri(0.18, () => { g.moveTo(X(s * 2.85), Y(6.95)); g.lineTo(X(s * 2.85), Y(4.7)); g.lineTo(X(s * 2.42), Y(4.7)); g.lineTo(X(s * 2.42), Y(6.95)); }); gri(0.18, () => { g.moveTo(X(s * 3.3), Y(6.5)); g.lineTo(X(s * 1.05), Y(6.5)); g.lineTo(X(s * 0.8), Y(6.72)); }); }
  const kemer = (R, t) => { const a = t * Math.PI, s = Math.sin(a); return [R * Math.cos(a), 4.35 + s * R * (1 + 0.12 * s * s)]; };
  g.save(); g.beginPath(); g.rect(X(-3.45), Y(7.1), 6.9 * m, 2.95 * m); g.clip();
  for (let i = 0; i < 15; i++) { const [cx, cy] = kemer(1.95, (i + 0.5) / 15), renk = i % 2 ? GRI : '#efece4'; for (const [R, k, c] of [[0.46, 0.19, KOYU], [0.46, 0.15, renk], [0.23, 0.14, KOYU], [0.23, 0.105, renk]]) { g.strokeStyle = c; g.lineWidth = k * m; g.beginPath(); g.arc(X(cx), Y(cy), R * m, 0, 7); g.stroke(); } }
  gri(0.13, () => g.arc(X(0), Y(6.78), 0.3 * m, 0, 7)); g.restore();
  // niş içi: alınlık, kitabe, geçmeli lento, silmeli kapı
  g.fillStyle = '#9c8f7a'; g.beginPath(); for (let i = 0; i <= 30; i++) { const [a, b] = kemer(1.72, i / 30); g.lineTo(X(a), Y(b)); } g.lineTo(X(-1.72), Y(0)); g.lineTo(X(1.72), Y(0)); g.fill();
  cizgi('rgba(60,46,30,.55)', 0.05, () => { for (let i = -4; i <= 4; i++) { g.moveTo(X(i * 0.36 - 0.5), Y(4.75)); g.lineTo(X(i * 0.36 + 0.7), Y(6.2)); g.moveTo(X(i * 0.36 + 0.5), Y(4.75)); g.lineTo(X(i * 0.36 - 0.7), Y(6.2)); } });
  g.fillStyle = '#7d766a'; g.fillRect(X(-1.6), Y(4.75), 3.2 * m, 0.6 * m); for (let i = 0; i < 60; i++) { g.fillStyle = '#c9c2b2'; g.fillRect(X(-1.55 + i * 0.052), Y(4.68 - r() * 0.2), 3, (0.12 + r() * 0.2) * m); }
  g.fillStyle = '#d3cbb9'; g.fillRect(X(-1.55), Y(4.12), 3.1 * m, 0.16 * m);
  for (const s of [-1, 1]) for (let y = 0.4; y < 3.6; y += 0.3) { g.strokeStyle = '#5b4c38'; g.lineWidth = 4; g.beginPath(); g.arc(X(s * 1.22), Y(y), 0.13 * m, Math.PI, 0); g.stroke(); g.strokeStyle = '#d8cdb6'; g.lineWidth = 3; g.beginPath(); g.arc(X(s * 1.22), Y(y) + 4, 0.12 * m, Math.PI, 0); g.stroke(); }
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ece9e0' : '#6f7982'; g.fillRect(X(-0.98 + i * 0.28), Y(3.75), 0.28 * m, 0.48 * m); }
  cizgi('#8b9197', 0.24, () => { g.moveTo(X(-0.84), Y(0)); g.lineTo(X(-0.84), Y(3.1)); g.lineTo(X(0.84), Y(3.1)); g.lineTo(X(0.84), Y(0)); });
  g.fillStyle = '#4c2f22'; g.fillRect(X(-0.72), Y(2.98), 1.44 * m, 2.98 * m); g.fillStyle = 'rgba(16,8,4,.75)'; g.fillRect(X(0) - 2, Y(2.98), 4, 2.98 * m); for (let i = 0; i < 16; i++) g.fillRect(X(-0.7 + i * 0.09), Y(2.98), 1, 2.98 * m);
}, { puruz: 0.8, tohum: 9 });

// ---------- kuruluş ----------
export function kur() {
  const y = new Yapici(77), r = rastgele(1907), TAS = karisikTas(), MOLOZ = yigmaTas(), KAPI = kapiDokusu();
  const kut = (mal, x0, x1, z0, z1, y0, y1, o = {}) => y.kutu(mal, x1 - x0, y1 - y0, z1 - z0, { x: (x0 + x1) / 2, y: y0, z: (z0 + z1) / 2, ...o });

  zeminKur(y); yollariKur(y, TAS); agaclariKur(y, r);
  camiKur(y, kut, TAS, MOLOZ, KAPI); koskKur(y, kut, TAS); anitKur(y, kut); cevreKur(y, kut, TAS, r);
  return y.bitir();}

/** Tepe yüzeyi: 6 m'lik düzenli ağ, kenarı OSM çizgisinde kesilir */
function zeminKur(y) {
  const g = izgara(), P = [], NR = [], R = [], N = (i, j) => { const o = (a, b) => g[Math.min(NZ - 1, Math.max(0, b)) * NX + Math.min(NX - 1, Math.max(0, a))]; const v = new THREE.Vector3(o(i - 1, j) - o(i + 1, j), 2 * ADIM, o(i, j - 1) - o(i, j + 1)); return v.normalize(); };
  const K = ['#4d6632', '#647f42', '#86995a'].map(a => new THREE.Color(a)), ton = new THREE.Color();
  const renkAl = (x, z) => { const gr = Math.sin(x * 0.071 + z * 0.043) + Math.sin(x * 0.031 - z * 0.087 + 2) + Math.sin(x * 0.23 + z * 0.19) * 0.4, s = siklik(x, z); ton.copy(K[1]); if (s > 0.7) ton.lerp(K[0], 0.55 + gr * 0.14); else ton.lerp(K[2], Math.min(1, Math.max(0, (icinde(CAYIR, x, z) ? 0.65 : 0.2) + gr * 0.16))); return ton; };

  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const x = X0 + i * ADIM, z = Z0 + j * ADIM, k = [[x, z], [x + ADIM, z], [x + ADIM, z + ADIM], [x, z + ADIM]], ic = k.map(a => icinde(TEPE, a[0], a[1])); let p;
    if (ic.every(Boolean)) p = k; else { p = kirp(TEPE, x, z, x + ADIM, z + ADIM); if (p.length < 3) continue; }

    const ekle = q => { const kenar = Math.abs(kenarUzak(TEPE, q[0], q[1])) < 0.02; P.push(q[0], kenar ? 0 : Math.max(0, araDeger(q[0], q[1])), q[1]); const n = N(Math.round((q[0] - X0) / ADIM), Math.round((q[1] - Z0) / ADIM)); NR.push(n.x, n.y, n.z); renkAl(q[0], q[1]); R.push(ton.r, ton.g, ton.b); };
    if (p === k) for (const t of [[0, 3, 1], [1, 3, 2]]) for (const a of t) ekle(k[a]);
    else { let q = p.map(a => new THREE.Vector2(a[0], a[1])); if (THREE.ShapeUtils.area(q) < 0) q = q.reverse(); for (const t of THREE.ShapeUtils.triangulateShape(q, [])) for (const a of [t[0], t[2], t[1]]) ekle([q[a].x, q[a].y]); }
  }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(NR, 3)); y.ekle('cim', q);
  const kc = y.kap.kaba.get(malzeme('cim')).c, bas = kc.length - R.length; for (let i = 0; i < R.length; i++) kc[bas + i] = R[i]; // köşe başına yumuşak renk geçişi
}
/** Çokgeni eksenlere koşut dikdörtgenle keser (Sutherland-Hodgman) */
function kirp(p, x0, z0, x1, z1) {
  for (const [e, s, y] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
    const c = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[e] - s) * y, db = (b[e] - s) * y; if (da >= 0) c.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); c.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
    p = c; if (!p.length) return p;
  }
  return p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01; });
}

/** Dışbükey çokgeni arazinin üçgenlerine göre bölüp yk kadar üstüne serer; yüzeye tam oturur, arazi içinden çıkmaz */
function ser(p, ix, c, yk) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of c) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  for (let j = Math.floor((z0 - Z0) / ADIM); j <= (z1 - Z0) / ADIM; j++) for (let i = Math.floor((x0 - X0) / ADIM); i <= (x1 - X0) / ADIM; i++) {
    const h = kirp(c, X0 + i * ADIM, Z0 + j * ADIM, X0 + (i + 1) * ADIM, Z0 + (j + 1) * ADIM); if (h.length < 3) continue;
    for (const yon of [1, -1]) { // hücrenin iki üçgeni: köşegen a + b = 1
      const f = q => yon * (1 - (q[0] - X0) / ADIM + i - (q[1] - Z0) / ADIM + j), u = []; for (let k = 0; k < h.length; k++) { const a = h[k], b = h[(k + 1) % h.length], da = f(a), db = f(b); if (da >= -1e-6) u.push(a); if ((da > 1e-6 && db < -1e-6) || (da < -1e-6 && db > 1e-6)) { const t = da / (da - db); u.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
      if (u.length < 3) continue; const s = p.length / 3; let al = 0; for (let k = 0; k < u.length; k++) { const a = u[k], b = u[(k + 1) % u.length]; al += a[0] * b[1] - b[0] * a[1]; p.push(a[0], Math.max(0, araDeger(a[0], a[1])) + yk, a[1]); }
      if (Math.abs(al) < 0.02) { p.length = s * 3; continue; } for (let k = 1; k < u.length - 1; k++) al > 0 ? ix.push(s, s + k + 1, s + k) : ix.push(s, s + k, s + k + 1);
    }
  }
}
function serBitir(y, mal, p, ix, o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); y.ekle(mal, g, o); }
/** Yol şeridi */
function serit(y, mal, N, en, yk, o = {}) {
  const p = [], ix = [], K = N.map((q, i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(N.length - 1, i + 1)], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], n = w => { const L = Math.hypot(...w); return L ? [-w[1] / L, w[0] / L] : null; }, n1 = n(u) || n(v), n2 = n(v) || n1, m = [n1[0] + n2[0], n1[1] + n2[1]], L = Math.hypot(...m) || 1, k = en / 2 / Math.max(0.6, (m[0] * n1[0] + m[1] * n1[1]) / L); return [[q[0] + m[0] / L * k, q[1] + m[1] / L * k], [q[0] - m[0] / L * k, q[1] - m[1] / L * k]]; });
  for (let i = 0; i < K.length - 1; i++) ser(p, ix, [K[i][0], K[i][1], K[i + 1][1], K[i + 1][0]], yk);
  serBitir(y, mal, p, ix, o);
}
const H0 = (x, z) => tepeYuksekligi(x, z);
/** Dörtgen döşeme alanı */
function ortu(y, mal, k, yk, o = {}) { const p = [], ix = []; ser(p, ix, k, yk); serBitir(y, mal, p, ix, o); }

function yollariKur(y, TAS) {
  const RENK = { a: '#a8a49b', t: '#cbbfa8', p: '#b7aa95' };
  YOLLAR.forEach(([en, tur, n], i) => serit(y, 'zemin', n, en, 0.07 + (i % 6) * 0.014, { renk: RENK[tur] }));
  for (const [en, a, b] of MERDIVEN) {
    serit(y, 'zemin', [a, b], en, 0.055, { renk: '#c9c1b0' });
    y.ince(() => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.9), don = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; y.kutu('zemin', L / n * 0.62, 0.3, en, { x, y: H0(x, z) - 0.06, z, don, renk: '#d6cebd' }); } });
  }
  // tepeyi çeviren alçak taş duvar; yolların çıktığı yerler açık
  const agiz = [...YOLLAR.flatMap(a => [a[2][0], a[2][a[2].length - 1]]), ...MERDIVEN.map(a => a[1]), [126.5, 60], [126.6, 73], [-191.5, 53], [-192, 158.6]];
  for (let i = 0; i < TEPE.length; i++) {
    const a = TEPE[i], b = TEPE[(i + 1) % TEPE.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 9));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (agiz.some(q => Math.hypot(q[0] - x, q[1] - z) < 6)) continue; y.kutu('zemin', L / n + 0.12, 0.85, 0.42, { x, y: 0, z, don: -Math.atan2(b[1] - a[1], b[0] - a[0]), renk: '#c9a594' }); }
  }
}

// ---------- ağaçlar ----------
const CAYIR = [[26, 113], [81, 126], [70, 168], [15.5, 208], [-15, 164]];
const BOSLUK = [
  [[-26, -10], [54, 25], [48, 40], [-33, 4]], [[-4, -120], [26, -120], [26, -106], [-4, -106]],
  [[6, -58], [44, -42], [54, -64], [16, -82]], [[-33, -12], [-2, -66], [64, -46], [68, 28], [40, 34], [10, 14]], [[-20, -112], [24, -112], [48, -116], [50, -82], [18, -78], [-20, -86]], [[-38, -124], [0, -124], [0, -108], [-38, -108]],
  [[36, 26], [60, 26], [60, 64], [36, 64]], [[86, 48], [128, 48], [128, 76], [86, 76]], [[-90, 86], [-42, 80], [-40, 134], [-92, 136]], [[-121, -76], [-107, -63], [-150, 16], [-168, 0]], [[60, 26], [94, 28], [94, 50], [60, 50]]
];
/** Ağaç sıklığı 0-1 (hava görüntüsünden): batı ve orta sık, kuzey ve doğu etekleri seyrek, güneydoğu çayırı boş */
function siklik(x, z) {
  if (icinde(CAYIR, x, z)) return 0; for (const b of BOSLUK) if (icinde(b, x, z)) return 0;
  if (x > -66 && x < -36 && z > 0 && z < 46) return 0.22; if (x < -60) return 0.95; if (z > 150) return 0.8; if (z < -60) return 0.5; if (x > 60) return 0.6; return 0.85;
}
function agaclariKur(y, r) {
  const yer = [], yollar = [...YOLLAR.map(a => [a[0] / 2 + 1.1, a[2]]), ...MERDIVEN.map(a => [a[0] / 2 + 1, [a[1], a[2]]])];
  for (let i = 0; i < 9000 && yer.length < 525; i++) {
    const x = -190 + r() * 316, z = -122 + r() * 378, s = siklik(x, z); if (r() > s || kenarUzak(TEPE, x, z) < 2.6) continue;
    const ara = s > 0.7 ? 6 : 8.5; if (yer.some(a => Math.hypot(a[0] - x, a[1] - z) < ara)) continue;
    if (yollar.some(([u, n]) => { for (let k = 0; k < n.length - 1; k++) if (parcaUzak(x, z, n[k], n[k + 1]) < u) return true; return false; })) continue;
    yer.push([x, z]);
  }
  if (ayrinti.agac) { for (const [x, z] of yer) { const cam = r() < 0.24; y.agacKoy(x, z, (cam ? 10 : 9) + r() * 5.5, cam ? 'cam' : 'cinar', { y: H0(x, z) - 0.1 }); } return; }
  const top = new THREE.IcosahedronGeometry(1, 0), n0 = top.attributes.normal, p0 = top.attributes.position, u0 = top.attributes.uv;
  for (let i = 0; i < p0.count; i++) { n0.setXYZ(i, p0.getX(i), p0.getY(i), p0.getZ(i)); const f = i - i % 3, ax = Math.abs(p0.getX(f) + p0.getX(f + 1) + p0.getX(f + 2)), ay = Math.abs(p0.getY(f) + p0.getY(f + 1) + p0.getY(f + 2)), az = Math.abs(p0.getZ(f) + p0.getZ(f + 1) + p0.getZ(f + 2)); ay > ax && ay > az ? u0.setXY(i, p0.getX(i) * 3, p0.getZ(i) * 3) : ax > az ? u0.setXY(i, p0.getZ(i) * 3, p0.getY(i) * 3) : u0.setXY(i, p0.getX(i) * 3, p0.getY(i) * 3); }
  const DN = new THREE.Matrix4(), blob = (x, yy, z, a, b, don, renk, ton) => { const g = top.clone(), p = g.attributes.position; g.applyMatrix4(DN.makeRotationFromEuler(new THREE.Euler(don * 3.1, 0, don * 5.3))); for (let i = 0; i < p.count; i++) { const k = 1 + 0.16 * Math.sin(p.getX(i) * 7.3 + don * 5) * Math.cos(p.getZ(i) * 6.1 + don); p.setXYZ(i, p.getX(i) * a * k, (p.getY(i) * k + 1) * b, p.getZ(i) * a * k); } y.ekle('yaprak', g, { x, y: yy - b, z, don, renk, ton, uv: 'metre', golge: 0.5, golgeYuk: b * 1.7 }); };
  const RENK = ['#5a7a38', '#64843c', '#4f6f35', '#6f8a45', '#587038', '#7a8f4a'];
  for (const [x, z] of yer) {
    const yy = H0(x, z), cam = r() < 0.24, don = r() * 6, ton = 0.85 + r() * 0.35;
    if (cam) {
      const h = 9 + r() * 5, a = h * 0.21; for (const [t, k, yk] of [[1, 0.17, 0.5], [0.72, 0.5, 0.5]]) y.donel('yaprak', [[a * t, yy + h * k], [0, yy + h * (k + yk)]], 7, { x, z, don, renk: '#3a5733', ton });
      y.ince(() => { y.donel('yaprak', [[a * 0.86, yy + h * 0.34], [0, yy + h * 0.8]], 6, { x, z, don: don + 0.4, renk: '#42623a', ton }); y.donel('ahsap', [[h * 0.022, yy - 0.2], [h * 0.02, yy + h * 0.24]], 3, { x, z, renk: '#5d4a38' }); });
    } else {
      const h = 8.5 + r() * 5, a = h * (0.36 + r() * 0.08), renk = RENK[Math.floor(r() * RENK.length)];
      blob(x, yy + h * 0.62, z, a, h * 0.36, don, renk, ton);
      y.ince(() => { blob(x + Math.cos(don) * a * 0.55, yy + h * 0.52, z + Math.sin(don) * a * 0.55, a * 0.66, h * 0.24, don + 1, renk, ton * 1.12); y.donel('ahsap', [[h * 0.026, yy - 0.2], [h * 0.02, yy + h * 0.45]], 3, { x, z, renk: '#66543f' }); });
    }
  }
}

// ---------- Alaeddin Camii ----------
function camiKur(y, kut0, TAS, MOLOZ, KAPI) {
  const DON = -0.3217, C = Math.cos(DON), S = -Math.sin(DON), KURSUN = '#7f8b96', AC = '#c9b698';
  const g = p => { const x = p[0] - 2.65, z = p[1] + 56.25; return [x * C + z * S, -x * S + z * C]; }; // dünya -> cephe takımı
  // cephe takımı: a = kuzey cephe boyunca doğuya, b = güneye
  y.it(2.65, 0, -56.25, DON, () => {
    const kut = (mal, x0, x1, z0, z1, y0, y1, o) => kut0(mal, x0, x1, z0, z1, y0, y1, o);
    const [P0, P1, P2, , , P5, P6] = CAMI.map(g), T = 13;   // P3 = (0,0), P4 = (37.7,0)
    const b7 = P2[1] + (P1[1] - P2[1]) * (7 - P2[0]) / (P1[0] - P2[0]), aB = P2[0] * 29 / P2[1];
    // avlu ve kıble yönündeki kütleler (OSM köşeleriyle)
    y.prizma('mermer', [[0.4, 0.5], [37.7, 0.5], [35, 39], [7, 39], [7, 31], [aB, 29]], T - 1, ON + 0.12, { renk: '#cbc4b4' });
    y.prizma(MOLOZ, [[aB, 29], P2, [7, b7], [7, 31]], T - 1, 19.6);
    y.prizma(MOLOZ, [[7, 38.6], [35, 38.6], [35, 56.65], P1, [7, b7]], T - 1, 20.6);
    y.prizma(MOLOZ, [[35, 27.6], P6, P0, [35, 56.65]], T - 1.5, 20.6);
    // batı kanadı çatısı: batıya doğru alçalan tek eğim
    const cati = (k, o = {}) => y.yuzler('kursun', k, { renk: KURSUN, ...o }), us = 0.28;
    y.yuzler(MOLOZ, [[[aB, 19.6, 29], [aB, 19.7, 29], [7, 22.5, 31], [7, 19.6, 31]].reverse(), [[7, 19.6, b7], [7, 22.5, b7], P3(P2, 19.7), P3(P2, 19.6)].reverse(), [[7, 19.6, 31], [7, 22.5, 31], [7, 22.5, b7], [7, 19.6, b7]].reverse()]);
    cati([[[aB - 0.4, 19.75, 28.6], [P2[0] - 0.4, 19.75, P2[1] + 0.2], [7.2, 22.75, b7 + 0.3], [7.2, 22.75, 30.6]]]);
    cati([[[aB - 0.4, 19.5, 28.6], [7.2, 22.5, 30.6], [7.2, 22.75, 30.6], [aB - 0.4, 19.75, 28.6]].reverse(), [[P2[0] - 0.4, 19.5, P2[1] + 0.2], [7.2, 22.5, b7 + 0.3], [7.2, 22.75, b7 + 0.3], [P2[0] - 0.4, 19.75, P2[1] + 0.2]]], { ton: 0.7 });
    // doğu kanadı: mahyası kuzeye yakın, güneye uzun eğimli beşik çatı
    const m = 38.5, aE = b => P6[0] + (P0[0] - P6[0]) * (b - P6[1]) / (P0[1] - P6[1]), M = 24.2, KE = 22.1;
    y.yuzler(MOLOZ, [[[P0[0], 20.6, P0[1]], [P6[0], 20.6, P6[1]], [P6[0], KE, P6[1]], [aE(m), M, m]], [[35, 20.6, 27.6], [35, 20.6, 56.65], [35, M, m], [35, KE, 27.6]], [[P6[0], 20.6, P6[1]], [35, 20.6, 27.6], [35, KE, 27.6], [P6[0], KE, P6[1]]]]);
    cati([[[34.6, 20.7, 57.1], [P0[0] + 0.5, 20.7, P0[1] + 0.5], [aE(m) + 0.5, M + us, m], [34.6, M + us, m]], [[P6[0] + 0.5, KE + 0.15, P6[1] - 0.6], [34.6, KE + 0.15, 27], [34.6, M + us, m], [aE(m) + 0.5, M + us, m]]]);
    cati([[[P0[0] + 0.5, 20.4, P0[1] + 0.5], [aE(m) + 0.5, M, m], [aE(m) + 0.5, M + us, m], [P0[0] + 0.5, 20.7, P0[1] + 0.5]], [[aE(m) + 0.5, M, m], [P6[0] + 0.5, KE - 0.1, P6[1] - 0.6], [P6[0] + 0.5, KE + 0.15, P6[1] - 0.6], [aE(m) + 0.5, M + us, m]], [[34.6, 20.4, 57.1], [P0[0] + 0.5, 20.4, P0[1] + 0.5], [P0[0] + 0.5, 20.7, P0[1] + 0.5], [34.6, 20.7, 57.1]], [[P6[0] + 0.5, KE - 0.1, P6[1] - 0.6], [34.6, KE - 0.1, 27], [34.6, KE + 0.15, 27], [P6[0] + 0.5, KE + 0.15, P6[1] - 0.6]]], { ton: 0.72 });
    // orta bölüm: güney sahnının eğimli damı, pembe sıvalı yükseltilmiş pencereli kat, mihrap önü kubbesi
    cati([[[6.8, 20.75, b7 + 0.4], [28.9, 20.75, 56.9], [35, 20.75, 57], [35, 22.2, 48], [6.8, 22.2, 48]], [[35, 22.2, 48], [35, 21.2, 38.2], [6.8, 21.2, 38.2], [6.8, 22.2, 48]]]); y.yuzler('duz', [[[7, 20.6, 38.6], [7, 21.15, 38.6], [35, 21.15, 38.6], [35, 20.6, 38.6]]], { renk: AC });
    kut('duz', 7.4, 34.9, 41, 51, 20.8, 23.2, { renk: '#d9b9aa' }); y.kirmaCati('kursun', 27.5, 10, 0.8, { x: 21.15, y: 23.22, z: 46, sacak: 0.35, renk: KURSUN });
    kut(MOLOZ, 12, 23, 41.8, 52.8, 20.6, 24.9); y.kirmaCati('kursun', 11, 11, 0.7, { x: 17.5, y: 24.92, z: 47.3, sacak: 0.25, renk: KURSUN });
    y.govde(MOLOZ, 4.95, 4.9, 0.8, 16, { x: 17.5, y: 25.1, z: 47.3 }); y.dilimli('kursun', kesit(4.75, 3.7), 20, 0.02, { x: 17.5, y: 25.85, z: 47.3, renk: '#8f9aa3', alt: 2 }); alem(y, 17.5, 29.4, 47.3, 1.3);

    // --- II. Kılıçarslan kümbeti: ongen gövde, yazı kuşağı, ongen külah ---
    y.it(27.2, 0, 32.6, 0, () => {
      y.govde('duz', 5.85, 5.85, 0.9, 10, { y: ON, renk: '#c9ab80' }); y.govde(MOLOZ, 5.6, 5.6, 11.6, 10, { y: ON + 0.8, renk: '#ead2ae' });
      y.govde('duz', 5.66, 5.66, 0.75, 10, { y: 24.75, renk: '#2f6d94' }); y.govde('duz', 5.75, 5.95, 0.55, 10, { y: 25.7, renk: '#d9bf95' });
      y.govde('kursun', 6.05, 0.08, 10, 10, { y: 26.25, renk: '#8c9a97' }); alem(y, 0, 36.1, 0, 1.5);
      y.ince(() => { for (let i = 0; i < 10; i++) { const a = (i + 0.5) * Math.PI / 5; y.it(0, 0, 0, a, () => { y.kutu('duz', 0.16, 9.8, 0.12, { x: 1.55, y: ON + 1, z: 5.24, renk: '#c4a274' }); if (i % 2) y.kemerLevha('duz', { gen: 0.7, yuk: 1.3, tip: 'sivri' }, { y: 20.4, z: 5.37, renk: '#3a3029' }); for (let k = 0; k < 9; k++) y.kutu('duz', 0.12, 0.26 + (k % 3) * 0.12, 0.05, { x: -1.35 + k * 0.34, y: 24.86, z: 5.4, renk: '#dfe7e6' }); }); } });
      y.ince(() => y.it(0, 0, 0, Math.PI + Math.PI / 10 * 0 + Math.PI / 10, () => { y.kemerLevha('duz', { gen: 2.2, yuk: 4.6, tip: 'sivri' }, { y: ON + 0.9, z: 5.4, renk: '#b48f60' }); y.kemerLevha('ahsap', { gen: 1.2, yuk: 2.4, tip: 'duz' }, { y: ON + 0.9, z: 5.46, renk: '#4a3324' }); }));
    });
    // --- bitmemiş ikinci türbe: sekizgen, mermer kaplı, basık metal çatılı ---
    y.it(12.9, 0, 27.6, 0, () => {
      y.govde('mermer', 6.1, 6.1, 8.0, 8, { y: ON, renk: '#c5c5c0', aci0: Math.PI / 8 }); y.govde('kursun', 6.35, 6.4, 0.25, 8, { y: 21.8, renk: '#565c60', aci0: Math.PI / 8 }); y.govde('kursun', 6.4, 0.1, 3.1, 8, { y: 22.05, renk: '#6b7376', aci0: Math.PI / 8 });
      y.ince(() => { for (let i = 0; i < 8; i++) y.it(0, 0, 0, i * Math.PI / 4, () => { y.kemerLevha('mermer', { gen: 2.6, yuk: 5, tip: 'sivri' }, { y: ON + 1, z: 5.68, renk: '#a2a4a3' }); y.kemerLevha('duz', { gen: 0.9, yuk: 1.7, tip: i === 4 ? 'duz' : 'sivri' }, { y: ON + (i === 4 ? 1.2 : 2), z: 5.73, renk: '#3b3a38' }); }); });
    });

    // --- kuzey cephesi ---
    const DT = 1.5; kut(TAS, 0, 37.7, 0, DT, 12.2, 21.2); kut('duz', -0.1, 37.8, -0.12, DT + 0.12, 21.2, 21.4, { renk: '#aaa294' });
    kut(TAS, -0.4, 5.5, -0.35, 0.2, 12.2, 21.15);
    y.prizma(TAS, [[0, 0], [aB, 29], [aB + 1.2, 29], [1.3, 0]], 11.5, 17.4); // batı avlu duvarı
    // doğudaki alçak bölüm: yükseltilmiş teras ve istinat duvarı
    y.prizma(TAS, [[37.7, 0], P5, P6, [35.4, 27.6], [36.4, 14]], 7.5, 15.9); y.prizma('mermer', [[38.2, 0.7], [P5[0] - 0.7, 0.7], [P6[0] - 0.7, 27.4], [36, 27.4], [36.9, 14]], 15.8, 16.02, { renk: '#e7e0d2' });
    kut(TAS, 37.7, P5[0], 0, 0.55, 15.8, 16.5); y.prizma(TAS, [P5, P6, [P6[0] - 0.6, P6[1]], [P5[0] - 0.6, 0]], 15.8, 16.5);
    y.it(27.2, 0, -0.02, Math.PI, () => { // taç kapı
      const nis = { gen: 3.44, yuk: 6.3, tip: 'yuvarlak' }, s = new THREE.Shape([[-PG / 2, 0], [PG / 2, 0], [PG / 2, PY], [-PG / 2, PY]].map(a => new THREE.Vector2(...a))); s.holes.push(kemerYolu(nis, 0.001));
      const uv = q => { const p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / PG + 0.5, p.getY(i) / PY); return q; }, Y = ON + 0.05;
      kut(TAS, -PG / 2, -1.72, 0, 0.6, ON, ON + PY); kut(TAS, 1.72, PG / 2, 0, 0.6, ON, ON + PY); kut(TAS, -1.8, 1.8, 0, 0.6, ON + 6.3, ON + PY);
      y.ekle(KAPI, uv(new THREE.ShapeGeometry(s, 8)), { uv: 'aynen', y: Y, z: 0.64 }); y.ekle(KAPI, uv(new THREE.ShapeGeometry(new THREE.Shape(kemerYolu(nis, 0).getPoints(8)), 8)), { uv: 'aynen', y: Y, z: 0.06 });
      y.ince(() => { for (const a of [-1, 1]) { y.govde('mermer', 0.17, 0.15, 2.7, 8, { x: a * 1.6, y: ON + 0.7, z: 0.45, renk: '#98a1a8' }); y.kutu('mermer', 0.42, 0.7, 0.42, { x: a * 1.6, y: ON, z: 0.45, renk: '#a9b0b5' }); y.kutu('mermer', 0.44, 0.4, 0.44, { x: a * 1.6, y: ON + 3.4, z: 0.45, renk: '#a9b0b5' }); } for (let i = 0; i < 6; i++) y.kutu('zemin', 5.6 - i * 0.35, 0.17, 2.7 - i * 0.4, { y: ON - 0.15 + i * 0.17, z: 1.9 - i * 0.2 + 0.1, renk: '#a99a8a' }); });
    });
    for (const a of [22, 32.4]) { kut(TAS, a - 0.9, a + 0.9, -1.5, 0.1, 12.4, ON + 4); y.govde(TAS, 1.27, 0.05, 1.1, 4, { x: a, y: ON + 4, z: -0.7, aci0: Math.PI / 4, renk: '#8f8a85' }); } // piramit başlıklı payandalar
    y.ince(() => {
      // kapının iki yanında mermer sütuncuklu onar kemer gözü
      for (const [bas, yon] of [[31.6, 1], [22.8, -1]]) for (let i = 0; i <= 10; i++) { const a = bas + yon * i * 0.6; y.it(a, 0, 0, Math.PI, () => { y.govde('mermer', 0.15, 0.14, 1, 6, { y: 19.2, z: 0.16, renk: '#cfccc3' }); y.kutu('mermer', 0.36, 0.18, 0.3, { y: 20.2, z: 0.14, renk: '#e3e0d7' }); y.kutu('mermer', 0.28, 0.14, 0.26, { y: 19.06, z: 0.14, renk: '#e3e0d7' }); if (i < 10) y.kemerLevha('duz', { gen: 0.36, yuk: 1.5, tip: 'sivri' }, { x: -yon * 0.3, y: 19.2, z: 0.05, renk: '#2b2622' }); }); }
      for (const [a, gn, yk] of [[13.6, 2.4, 2.7], [35.6, 1.5, 1.9]]) y.it(a, 0, 0, Math.PI, () => { y.kutu('mermer', gn + 0.5, yk + 0.5, 0.1, { y: 16.4, z: 0.05, renk: '#aba79c' }); y.kemerLevha('mermer', { gen: gn * 0.75, yuk: yk * 0.85, tip: 'sivri' }, { y: 16.6, z: 0.14, renk: '#8a867c' }); y.kutu('mermer', gn * 0.62, 0.9, 0.08, { y: 16.8, z: 0.14, renk: '#cfccc2' }); });
      y.it(36.3, 0, 0, Math.PI, () => { y.kutu('ahsap', 1.2, 2.3, 0.1, { y: ON, z: 0.06, renk: '#55382a' }); });
      for (const a of [41.5, 46, 50.5, 55]) kut(TAS, a - 0.45, a + 0.45, -0.7, 0.05, 8.5, 14.8, { ton: 0.92 });
      kut(TAS, -1.5, 37.5, -7.6, -7.2, 10.6, ON + 0.5, { renk: '#d9cdbb' });
    });
    kut('zemin', -1.5, 37.6, -7.4, 0, 10.8, ON + 0.1, { renk: '#b9aa98' }); // cephe önü taş sahanlık

    // --- şadırvan ---
    y.it(13.2, ON + 0.1, 9, 0, () => { y.govde('ahsap', 4.15, 0.15, 1.7, 8, { y: 3.2, renk: '#8a7f76', aci0: Math.PI / 8 }); y.govde('ahsap', 4.1, 4.15, 0.22, 8, { y: 3, renk: '#7a4b34', aci0: Math.PI / 8 }); y.govde('mermer', 1.5, 1.5, 1.3, 8, { renk: '#e6e3da' }); y.ince(() => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; y.kutu('ahsap', 0.2, 3.1, 0.2, { x: Math.sin(a) * 3.5, z: Math.cos(a) * 3.5, renk: '#7a4b34' }); } }); });
    // --- doğu kanadının önündeki ahşap revak ---
    y.yuzler('kursun', [[[35.5, 20.2, 23.2], [35.5, 21.2, 27.6], [P6[0] - 2, 21.2, 27.6], [P6[0] - 3.6, 20.2, 23.2]].reverse(), [[35.5, 20.05, 23.2], [35.5, 20.2, 23.2], [P6[0] - 3.6, 20.2, 23.2], [P6[0] - 3.6, 20.05, 23.2]]], { renk: '#76828c' });
    for (let i = 0; i < 8; i++) kut('ahsap', 36.2 + i * 4.05 - 0.14, 36.2 + i * 4.05 + 0.14, 23.6, 23.9, 16, 20.1, { renk: '#7d4a31' }); kut('ahsap', 35.6, P6[0] - 3.8, 23.55, 23.9, 19.5, 20.05, { renk: '#7d4a31' });

    // --- minare: kare taş kaide, tuğla gövde, tek şerefe, kurşun külah ---
    y.it(61.4, 0, 21, 0, () => {
      const TG = '#d2a37a'; y.kutu('duz', 2.75, 6.4, 2.75, { y: 15.8, renk: '#d8ccb6' }); y.govde('tugla', 1.9, 1.2, 1.3, 8, { y: 22.2, renk: TG, aci0: Math.PI / 8 });
      y.govde('tugla', 1.18, 1.12, 5.7, 16, { y: 23.5, renk: TG }); y.govde('duz', 1.2, 1.2, 0.22, 16, { y: 27.6, renk: '#efe9dc' });
      for (let i = 0; i < 4; i++) y.govde('tugla', 1.14 + i * 0.13, 1.27 + i * 0.13, 0.36, 16, { y: 28.5 + i * 0.36, renk: i % 2 ? '#c08d68' : TG });
      y.govde('tugla', 1.66, 1.66, 0.15, 16, { y: 29.95, renk: TG }); y.donel('tugla', [[1.5, 30.1], [1.5, 31], [1.64, 31], [1.64, 30.05]], 16, { renk: '#b98560', duz: true });
      y.govde('tugla', 0.98, 0.95, 4.3, 16, { y: 30, renk: TG }); y.govde('kursun', 1.12, 1.1, 0.2, 16, { y: 34.3, renk: '#6d7780' }); y.govde('kursun', 1.1, 0.04, 3.2, 16, { y: 34.5, renk: '#6d7780' }); alem(y, 0, 37.6, 0, 1.6);
      y.ince(() => y.kemerLevha('ahsap', { gen: 0.6, yuk: 1.8, tip: 'yuvarlak' }, { y: 30.1, z: 0.99, renk: '#3a2a1c' }));
    });

    // --- pencereler ve doğu girişi (söveli, demir parmaklıklı, üstü tuğla kemerli) ---
    const pen = (x, z, don, yy, en = 1.35, yk = 2.1) => y.it(x, yy, z, don, () => { y.kutu('duz', en + 0.6, yk + 0.6, 0.1, { y: -0.3, z: 0.03, renk: '#e8e1d2' }); y.kutu('duz', en, yk, 0.06, { z: 0.09, renk: '#3a3633' }); y.ince(() => { y.kemerLevha('tugla', { gen: en + 0.5, yuk: en < 0.8 ? 0.28 : 0.75, tip: 'yuvarlak' }, { y: yk + (en < 0.8 ? 0.28 : 0.32), z: 0.08, renk: '#c99a80' }); for (let i = 1; i < 4; i++) y.kutu('ahsap', 0.06, yk, 0.05, { x: -en / 2 + i * en / 4, z: 0.12, renk: '#6b4030' }); y.kutu('ahsap', en, 0.06, 0.05, { y: yk / 2, z: 0.12, renk: '#6b4030' }); }); });
    const boyunca = (A, B, t, yy, en, yk) => pen(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.atan2(-(B[1] - A[1]), B[0] - A[0]), yy, en, yk);
    for (const t of [0.17, 0.32, 0.46, 0.6, 0.77, 0.92]) boyunca(P1, P0, t, 16.3); // güney
    for (const t of [0.12, 0.3, 0.44]) boyunca(P0, P6, t, 16.6); for (const t of [0.57, 0.88, 0.97]) boyunca(P0, P6, t, 16.6, 1, 1.9);
    for (const t of [0.12, 0.3]) boyunca(P2, P1, t, 16.2, 1.1, 1.7); for (const t of [0.35, 0.7]) boyunca([aB, 29], P2, t, 16, 1.1, 1.7); for (const a of [40, 45, 50, 55, 60]) pen(a, 27.55, Math.PI, 16.6, 1.1, 1.9);
    for (const a of [25, 28, 31, 33.6]) pen(a, 51.02, 0, 21.72, 0.6, 0.68);
    for (const a of [10.5, 17, 23.5]) { const t = (a - P2[0]) / (P1[0] - P2[0]), b = P2[1] + (P1[1] - P2[1]) * t; kut(TAS, a - 1, a + 1, b - 0.6, b + 1.3, 12.8, 20.2, { renk: '#efe6d6' }); } // kıble duvarı payandaları
    y.it(P0[0] + (P6[0] - P0[0]) * 0.74, 0, P0[1] + (P6[1] - P0[1]) * 0.74, Math.atan2(-(P6[1] - P0[1]), P6[0] - P0[0]), () => {
      y.kutu('duz', 2.6, 3.6, 0.14, { y: 15.8, z: 0.04, renk: '#ddd3c0' }); y.kemerLevha('ahsap', { gen: 1.5, yuk: 2.7, tip: 'yuvarlak' }, { y: 15.8, z: 0.16, renk: '#43291d' });
      y.yuzler('kursun', [[[-3.3, 20.5, 4], [3.3, 20.5, 4], [3.3, 21.2, 0], [-3.3, 21.2, 0]]], { renk: '#6f7a83' }); kut0('ahsap', -3.2, 3.2, 3.6, 3.85, 19.1, 20.5, { renk: '#8a3f2a' }); for (const s of [-3.1, 3.1]) kut0('ahsap', s - 0.1, s + 0.1, 0, 3.8, 19.1, 20.5, { renk: '#8a3f2a' });
      for (const s of [-3, 0, 3]) kut0('ahsap', s - 0.12, s + 0.12, 3.55, 3.8, 15.2, 19.2, { renk: '#8a3f2a' });
      kut0('zemin', -4.5, 4.5, 0, 4.6, 14.6, 15.75, { renk: '#d8cdb9' }); y.kutu('duz', 27, 1.4, 0.35, { x: -10.5, y: 14.6, z: 0.05, renk: '#e3dccd' });
    });

    // çarpışma ve gece ışıkları
    y.engel(54, 43, 38, 30, 24.5); y.engel(21, 48, 28, 18, 25.5); y.engel(-2, 41, 18, 22, 22.6); y.engel(17.5, 47.3, 9, 9, 29.6); y.engel(27.2, 32.6, 10, 10, 32); y.engel(12.9, 27.6, 12, 12, 25); y.engel(18.8, 0.7, 37.8, 2, 21.4); y.engel(61.4, 21, 3, 3, 39); y.engel(50, 13, 26, 26, 16.4);
    y.lamba(61.4, 31.6, 21, '#ffe2a8', 3); y.lamba(61.4, 39.4, 21, '#ff5a4a', 1.2); for (const a of [16, 23, 31.5, 37]) y.lamba(a, ON + 0.8, -2.6, '#ffd79a', 3.4); for (const [a, b] of [[8, 14], [30, 18], [48, 8], [58, 22]]) y.lamba(a, 16.8, b, '#ffd79a', 3); for (const t of [0.1, 0.35, 0.6, 0.85]) y.lamba(P1[0] + (P0[0] - P1[0]) * t, 16, P1[1] + 2.5, '#ffd79a', 3); for (const b of [34, 44, 54]) y.lamba(aE(b) + 2.6, 16, b, '#ffd79a', 3); y.lamba(27.2, 24, 26, '#ffd79a', 2.6);
  });

  function P3(p, yy) { return [p[0], yy, p[1]]; }
}
function kesit(r, h, n = 8) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; p.push([r * Math.cos(t), h * Math.sin(t)]); } return p; }
function alem(y, x, yy, z, h) { y.donel('duz', [[0.05 * h, 0], [0.12 * h, 0.2 * h], [0.03 * h, 0.36 * h], [0.08 * h, 0.52 * h], [0.02 * h, 0.66 * h], [0.015 * h, h]], 6, { x, y: yy, z, renk: '#c79a3c' }); }

// ---------- II. Kılıçarslan Köşkü kalıntısı ve koruma yapısı ----------
function koskKur(y, kut, TAS) {
  const CELIK = '#46525e', KREM = '#e3d6b8';
  y.it(11.3, KOSK_Y, -100.1, -0.365 + Math.PI, () => { // +z ön yüz: kuzeye, yola bakar
    kut(TAS, -6.2, 6.2, -5.4, 5.6, -1.2, 0.9, { renk: '#d8cbb6' });
    // tuğla ve kerpiç örgülü kule kalıntısı: önü ayakta, arkası dişli biçimde yıkık
    const w = [[-4.65, 0.7], [4.65, 0.7], [4.65, 9.3], [4.0, 10.6], [2.6, 10.2], [1.4, 10.8], [-0.4, 10.3], [-1.8, 10.8], [-3.3, 10.1], [-4.65, 10.6]], s = new THREE.Shape(w.map(a => new THREE.Vector2(...a)));
    s.holes.push(kemerYolu({ x: 0, y: 5.6, gen: 2.6, yuk: 3.4, tip: 'sivri' })); const g = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, 1.9); y.ekle('tugla', g, { renk: '#c2a688' });
    kut('tugla', -4.65, -2.9, -3.2, 2, 0.7, 7.6, { renk: '#b79c80' }); kut('tugla', -4.6, -3.1, -4.4, -3.2, 0.7, 4.4, { renk: '#ab9076' }); kut('tugla', 2.9, 4.65, -2, 2, 0.7, 6.2, { renk: '#b79c80' }); kut('tugla', -3, 3, 2.3, 3.6, 0.7, 5.4, { renk: '#c2a688' });
    // çelik taşıyıcı: dört ayak, kuşaklar, cam ve çelik tabla
    for (const a of [-1, 1]) for (const b of [-1, 1]) { kut('kursun', a * 6.5 - 0.28, a * 6.5 + 0.28, b * 6.1 - 0.28, b * 6.1 + 0.28, -1.2, 14, { renk: CELIK }); }
    for (const yy of [7.2, 13.3]) { for (const b of [-6.1, 6.1]) kut('kursun', -6.5, 6.5, b - 0.18, b + 0.18, yy, yy + 0.45, { renk: CELIK }); for (const a of [-6.5, 6.5]) kut('kursun', a - 0.18, a + 0.18, -6.1, 6.1, yy, yy + 0.45, { renk: CELIK }); }
    kut('duz', -7.7, 7.7, -7.7, 7.7, 13.95, 14.1, { renk: '#9fb2ba' }); for (let i = 0; i <= 6; i++) { const a = -7.7 + i * 15.4 / 6; kut('kursun', a - 0.09, a + 0.09, -7.8, 7.8, 13.75, 14.2, { renk: CELIK }); kut('kursun', -7.8, 7.8, a - 0.09, a + 0.09, 13.75, 14.18, { renk: CELIK }); }
    // tabla altında konsollara oturan krem balkon kutuları
    for (let i = 0; i < 4; i++) y.it(0, 0, 0, i * Math.PI / 2, () => {
      if (i === 2) return; kut('duz', -5.3, 5.3, 4.5, 5.5, 9.6, 13.7, { renk: KREM });
      for (const x of [-3.9, 0, 3.9]) for (let k = 0; k < 4; k++) kut('duz', x - 0.45 - k * 0.12, x + 0.45 + k * 0.12, 4.3, 4.5 + 0.26 * (k + 1), 7.7 + k * 0.48, 8.2 + k * 0.48, { renk: '#d6c7a6' });
      y.ince(() => { for (const x of [-3.5, 0, 3.5]) { y.kemerLevha('duz', { gen: 2.4, yuk: 3.3, tip: 'sivri' }, { x, y: 10, z: 5.55, renk: '#c4b28c' }); y.kemerLevha('duz', { gen: 1.6, yuk: 2.7, tip: 'sivri' }, { x, y: 10, z: 5.6, renk: '#6c6455' }); } kut('duz', -5.45, 5.45, 5.4, 5.68, 13.3, 13.7, { renk: '#efe5cc' }); });
    });
    // tablanın üstünde üstü açık krem köşk odası: önde büyük sivri kemer, arkası açık
    const o = { x: 0, y: 0.5, gen: 4.6, yuk: 5, tip: 'sivri' };
    y.acikliDuvar('duz', 9.8, 6.5, 1.1, [o], { y: 14.1, z: 4.35, renk: KREM });
    for (const a of [-1, 1]) y.it(a * 4.35, 14.1, -0.55, a * Math.PI / 2, () => y.acikliDuvar('duz', 8.7, 6.5, 1.1, [-2.2, 0.2, 2.6].map(x => ({ x: x * a, y: 1.8, gen: 1.1, yuk: 2.4, tip: 'sivri' })), { renk: KREM, kavis: 4 }));
    kut('duz', -5.15, 5.15, 4.7, 5.1, 19.9, 20.35, { renk: '#efe5cc' }); for (const a of [-1, 1]) kut('duz', a * 4.95 - 0.2, a * 4.95 + 0.2, -4.9, 5.1, 19.9, 20.35, { renk: '#efe5cc' });
    y.ince(() => {
      const dis = new THREE.Shape(kemerYolu({ gen: 6.4, yuk: 6, tip: 'duz' }, 0).getPoints(2)); dis.holes.push(kemerYolu({ gen: 4.7, yuk: 5.05, tip: 'sivri' }, 0.01)); y.ekle('duz', new THREE.ShapeGeometry(dis, 6), { y: 14.6, z: 4.98, renk: '#cdbb95' });
      for (const a of [-1, 1]) { y.it(a * 2.6, 0.9, 5.2, 0, () => { y.kutu('mermer', 0.7, 1.1, 1.5, { renk: '#d6d0c2' }); y.kutu('mermer', 0.6, 0.7, 0.7, { y: 1, z: 0.6, renk: '#d6d0c2' }); }); for (const b of [-1, 1]) kut('duz', a * 4.95 - 0.35, a * 4.95 + 0.35, b * 4.6 - 0.2, b * 4.6 + 0.5, 19, 19.9, { renk: '#d6c7a6' }); }
      for (let i = 0; i < 2; i++) for (const b of [-6.1, 6.1]) y.it(0, 0, b, 0, () => { const g2 = new THREE.BoxGeometry(14, 0.14, 0.14); g2.rotateZ((i ? 1 : -1) * 0.5); y.ekle('kursun', g2, { y: 3.5, renk: CELIK }); });
    });
    y.engel(0, 0, 13, 13, 14.2); y.engel(0, 0, 10, 10, 20.5);
    y.lamba(0, 15, 0, '#ffd79a', 5); y.lamba(-5, 1.2, 7, '#ffd79a', 3); y.lamba(5, 1.2, 7, '#ffd79a', 3); y.lamba(0, 20.8, 5, '#ff5a4a', 1.2);
  });
  // kazı alanını örten bej alçak çatı
  const A = [[-13.7, -109], [2.8, -102.6], [13.6, -85.6], [-17, -93]], yy = 6.9, orta = [[-15.3, -101], [8.2, -94.1]];
  const v = (p, k) => [p[0], yy + k, p[1]];
  y.yuzler('zemin', [[v(A[0], 0), v(orta[0], 0.9), v(orta[1], 0.9), v(A[1], 0)], [v(orta[0], 0.9), v(A[3], 0), v(A[2], 0), v(orta[1], 0.9)], [v(A[3], -0.02), v(A[0], -0.02), v(A[1], -0.02), v(A[2], -0.02)]], { renk: '#c9bca6' });
  y.ince(() => { for (const p of [...A, [-5.4, -105.8], [-1.7, -89.3]]) y.kutu('kursun', 0.18, 3.6, 0.18, { x: p[0] * 0.97, y: yy - 3.6, z: p[1] + (p[1] < -100 ? 0.5 : -0.5), renk: CELIK }); });
}

// ---------- Şehitler Anıtı ----------
function anitKur(y, kut) {
  const M = '#eeece6', Y = ANIT_Y;
  y.it(98, Y, 61, -0.12, () => {
    kut('zemin', -9, 9, -9.5, 9.5, -0.9, 0.08, { renk: '#c9c1b4' });
    for (let i = 0; i < 4; i++) y.kutu('mermer', 10 - i * 0.9, 0.2, 10 - i * 0.9, { y: 0.06 + i * 0.2, renk: '#cfcbc3' });
    y.govde('mermer', 4.1, 3.3, 1.3, 4, { y: 0.86, renk: M, aci0: Math.PI / 4 }); y.kutu('mermer', 4.9, 0.3, 4.9, { y: 2.16, renk: M });
    for (const a of [-1, 1]) for (const b of [-1, 1]) y.ekle('mermer', new THREE.SphereGeometry(0.42, 10, 7), { x: a * 3.3, y: 1.3, z: b * 3.3, renk: M });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; y.govde('mermer', 0.27, 0.24, 2.5, 8, { x: Math.sin(a) * 1.6, y: 2.46, z: Math.cos(a) * 1.6, renk: M }); }
    y.govde('mermer', 0.7, 0.7, 2.5, 10, { y: 2.46, renk: '#ddd9d0' }); y.govde('mermer', 2.15, 2.2, 0.45, 24, { y: 4.96, renk: M }); y.govde('mermer', 1.2, 0.8, 0.6, 16, { y: 5.4, renk: M });
    y.govde('mermer', 0.66, 0.54, 7.2, 14, { y: 6, renk: M }); y.govde('mermer', 0.56, 0.95, 0.6, 14, { y: 13.2, renk: M }); y.kutu('mermer', 1.7, 0.25, 1.7, { y: 13.8, renk: M });
    const c = new THREE.TorusGeometry(0.85, 0.2, 6, 14); c.rotateY(Math.PI / 2); y.ekle('kursun', c, { y: 15.05, renk: '#3f3a30' });
    y.ince(() => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; if (i % 4 === 0) continue; y.govde('kursun', 0.06, 0.06, 0.9, 5, { x: Math.sin(a) * 7.2, y: 0.08, z: Math.cos(a) * 7.2, renk: '#5b5b58' }); } });
    y.engel(0, 0, 5, 5, 15.5);
    // doğuya inen basamaklı havuz (5 kademe), altında çokgen havuz, iki yanında merdiven; en doğuda OSM'deki yol merdiveni
    const n = 5; for (let i = 0; i < n; i++) { const x0 = 9 + i * 1.3, h = -0.1 - i * 0.58; kut('mermer', x0, x0 + 1.5, -4.2, 4.2, -5, h, { renk: '#dcd7cc' }); kut('su', x0 + 0.12, x0 + 1.28, -3.9, 3.9, h, h + 0.06); kut('mermer', x0 + 1.22, x0 + 1.46, -4.2, 4.2, h, h + 0.2, { renk: M }); }
    const havuz = R => { const p = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; p.push([15.6 + Math.sin(a) * R * 0.62, Math.cos(a) * R]); } return p; };
    y.prizma('mermer', havuz(4.9), -5.5, -2.75, { renk: M }); y.prizma('su', havuz(4.5), -2.75, -2.7);
    for (const s of [-1, 1]) { kut('mermer', 9, 15.6, s * 4.4 - 0.2, s * 4.4 + 0.2, -5, 0.1, { renk: M }); for (let i = 0; i < 11; i++) kut('zemin', 9 + i * 0.94, 10 + i * 0.94, s < 0 ? -7.6 : 4.6, s < 0 ? -4.6 : 7.6, -5.4, -0.06 - i * 0.385, { renk: '#d2cbbd' }); y.ince(() => { for (let i = 0; i < 11; i++) { y.kutu('mermer', 0.16, 0.95, 0.16, { x: 9.4 + i * 0.94, y: -0.06 - i * 0.385, z: s * 7.75, renk: M }); y.kutu('mermer', 1, 0.12, 0.2, { x: 9.4 + i * 0.94, y: 0.86 - i * 0.385, z: s * 7.75, renk: M }); } for (let i = 0; i < 4; i++) y.govde('su', 0.05, 0.02, 0.9, 4, { x: 9.7 + i * 1.3, y: -0.1 - i * 0.58, z: s * 2, renk: '#dfeef2' }); }); }
    for (const s of [-1, 1]) { y.lamba(3.6, 1, s * 3.6, '#fff0d0', 3.4); y.lamba(14, -2, s * 4.6, '#cfe6ff', 2.6); } y.lamba(-3.6, 1, 0, '#fff0d0', 3.4);
  });
}

// ---------- çevre: düz çatılı yapı, çay bahçesi, meydan, teraslar, anten ----------
function cevreKur(y, kut, TAS, r) {
  // w259023285: kademeli, düz bej çatılı alçak yapı
  const cx = -70.5, cz = 110, ic = YAPI.map(p => [cx + (p[0] - cx) * 0.8, cz + (p[1] - cz) * 0.84]);
  y.prizma('duz', YAPI, 13.5, 19.4, { renk: '#d3c4a8' }); y.prizma('zemin', YAPI.map(p => [cx + (p[0] - cx) * 0.97, cz + (p[1] - cz) * 0.975]), 19.4, 19.46, { renk: '#bdb09a' }); y.prizma('duz', ic, 19.4, 22.6, { renk: '#d9ccb2' }); y.prizma('zemin', ic.map(p => [cx + (p[0] - cx) * 0.96, cz + (p[1] - cz) * 0.97]), 22.6, 22.66, { renk: '#c4b79f' });
  for (const [P, y0, yk, pay] of [[YAPI, 16.6, 1.5, 0.05], [ic, 20.3, 1.4, 0.05]]) P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 6) return; const n = Math.floor(L / 3); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, s = icinde(P, x + nx * 0.3, z + nz * 0.3) ? -1 : 1; y.ince(() => y.kutu('duz', 1.7, yk, 0.1, { x: x + nx * s * pay, y: y0, z: z + nz * s * pay, don: -Math.atan2(b[1] - a[1], b[0] - a[0]), renk: '#4b5258' })); } });
  y.engel(cx, cz, 24, 40, 22.6); ortu(y, 'zemin', [[-55, 88], [-51.8, 88], [-51.2, 131], [-54.5, 131]], 0.13, { renk: '#aaa59b' });

  // caminin güneydoğusundaki taş meydan ve caminin çevre döşemesi
  ortu(y, 'zemin', [[40, 30], [58, 30], [58, 60], [40, 60]], 0.16, { renk: '#cfc2ab' }); ortu(y, 'zemin', [[56, -20], [68, -16], [66, 26], [54, 26]], 0.15, { renk: '#c4b8a6' }); ortu(y, 'zemin', [[-26, -11], [12, 8.5], [10.5, 12], [-27, -7]], 0.15, { renk: '#c4b8a6' }); ortu(y, 'zemin', [[12, 8.5], [54, 23.5], [53, 27], [10.5, 12]], 0.15, { renk: '#c4b8a6' });
  // köşkün batısındaki bej döşeli alan ve doğusundaki açık kazı
  ortu(y, 'zemin', [[-35, -121], [-3.6, -121], [-3.6, -109], [-35, -109]], 0.14, { renk: '#d2c5ab' }); ortu(y, 'zemin', [[24, -113], [43, -111], [45, -87], [22, -86]], 0.14, { renk: '#b8a283' });
  for (const [x0, z0, x1, z1] of [[25, -112, 42, -109], [42, -109, 44, -89], [25, -112, 24, -88], [24, -99, 43, -98], [33, -110, 33.5, -88], [24, -88, 44, -89]]) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 6)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; y.kutu(TAS, L / n, 1.5 + (k % 2) * 0.35, 0.9, { x, y: H0(x, z) - 0.6, z, don: -Math.atan2(z1 - z0, x1 - x0), renk: '#fff3df' }); } }

  // batı yamacındaki uzun, basamaklı taş şerit (işlevi doğrulanamadı; hava görüntüsündeki yerinde)
  const K = [[-119, -74], [-109, -63], [-152, 14], [-165.5, 0]], ar = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < 5; i++) ortu(y, 'zemin', [ar(K[0], K[1], i / 5 + 0.01), ar(K[0], K[1], (i + 1) / 5 - 0.01), ar(K[3], K[2], (i + 1) / 5 - 0.01), ar(K[3], K[2], i / 5 + 0.01)], 0.14 + (i % 2) * 0.05, { renk: i % 2 ? '#b9b4aa' : '#9c988f' }, 5);

  // çay bahçesi: kırmızı çatılı küçük yapı, şemsiyeler, masalar
  y.it(88.5, H0(88.5, 40.5), 40.5, 0.12, () => { y.kutu('duz', 6.6, 3.2, 12.6, { y: -0.6, renk: '#dccfb4' }); y.kirmaCati('ahsap', 6.6, 12.6, 1.7, { y: 2.6, sacak: 0.7, renk: '#a8482f' }); y.ince(() => { for (let i = 0; i < 4; i++) y.kutu('duz', 0.1, 1.6, 2.2, { x: -3.33, y: 0.6, z: -4.5 + i * 3, renk: '#46423c' }); }); y.engel(0, 0, 7, 13, 4.5); });
  y.ince(() => {
    for (let i = 0; i < 14; i++) { const x = 63 + (i % 5) * 4.6 + (i > 9 ? 2 : 0), z = 31 + Math.floor(i / 5) * 6; if (parcaUzak(x, z, [76.5, 52.9], [67.3, 2.2]) < 3.6) continue; const h = H0(x, z); y.govde('duz', 1.9, 0.05, 0.75, 4, { x, y: h + 2.3, z, renk: i % 3 ? '#efe9da' : '#a83a2c' }); y.govde('kursun', 0.05, 0.05, 2.4, 4, { x, y: h, z, renk: '#8b8b88' }); y.govde('ahsap', 0.6, 0.6, 0.72, 6, { x, y: h, z, renk: '#8a5a3a' }); }
    // çiçek tarhları
    for (let i = 0; i < 12; i++) { const x = -62 + (i % 4) * 7.5, z = 6 + Math.floor(i / 4) * 13; y.govde('yaprak', 2.1, 1.9, 0.3, 10, { x, y: H0(x, z) - 0.02, z, renk: ['#a23b45', '#c98a3a', '#7d4a86'][i % 3] }); }
    for (let i = 0; i < 8; i++) { const a = [[14, 16], [48, 28.6]], t = (i + 0.5) / 8, x = a[0][0] + (a[1][0] - a[0][0]) * t, z = a[0][1] + (a[1][1] - a[0][1]) * t; y.kutu('yaprak', 3.6, 0.5, 2, { x, y: H0(x, z), z, don: -0.35, renk: i % 2 ? '#7d8a3c' : '#a2483e' }); }
    // banklar
    for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, x = 49 + s * 8.2, z = 33 + Math.floor(i / 2) * 6; y.kutu('ahsap', 0.5, 0.45, 1.8, { x, y: H0(x, z) + 0.15, z, renk: '#8a5f3e' }); }
    // caminin güneyindeki kafes anten direği
    const ax = 27, az = 30, ay = H0(ax, az), kol = h => 0.75 - h * 0.027; for (const a of [-1, 1]) for (const b of [-1, 1]) { const g = new THREE.CylinderGeometry(0.05, 0.07, 20, 4); g.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, -a * 0.027, 0, 0, 0).setPosition(0, 0, 0)); y.ekle('kursun', g, { x: ax + a * 0.48, y: ay + 10, z: az + b * 0.48, renk: '#9aa0a4' }); }
    for (let h = 1; h < 20; h += 1.9) { const k = 0.5; for (const b of [-k, k]) y.kutu('kursun', 1, 0.06, 0.06, { x: ax, y: ay + h, z: az + b, renk: '#9aa0a4' }); for (const b of [-k, k]) y.kutu('kursun', 0.06, 0.06, 1, { x: ax + b, y: ay + h, z: az, renk: '#9aa0a4' }); }
  });
  y.lamba(27, H0(27, 30) + 20.3, 30, '#ff5a4a', 1.6);
  // yol fenerleri
  let i = 0; for (const [en, , n] of YOLLAR) for (let k = 0; k < n.length - 1; k += 1) { const [a, b] = [n[k], n[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); i += L; if (i < 34) continue; i = 0; const x = (a[0] + b[0]) / 2 - (b[1] - a[1]) / L * (en / 2 + 0.5), z = (a[1] + b[1]) / 2 + (b[0] - a[0]) / L * (en / 2 + 0.5); if (icinde(CAMI, x, z)) continue; const h = H0(x, z); y.ince(() => { y.govde('kursun', 0.07, 0.05, 4, 4, { x, y: h, z, renk: '#3a3d3c' }); y.govde('duz', 0.2, 0.28, 0.45, 5, { x, y: h + 4, z, renk: '#f3ead2' }); }); y.lamba(x, h + 4.3, z, '#ffd79a', 3); }
}
