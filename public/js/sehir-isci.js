// Arka plan işçisi: bina, cami, yol, ray ve ağaç geometrisini üretir. Ana ekran takılmasın diye ayrı iş parçacığında çalışır.
// Konumlar parça köşesine göre 2 cm birimli Int16'dır; ağ ölçeği 0.02 ile açılır.
// Köşe verisi: c = [kırmızı, yeşil, mavi, bina tohumu], k = [doku katmanı, bayrak, ortam ışığı payı, kir (yaş)].
// bayrak: 0-3. bit ikinci renk, 4-5. bit parçanın hangi çeyreği, 6-7. bit ayrıntı sınıfı (0 hep çizilir, 1 orta uzaklıkta, 2 yalnızca yakında).
// Ayrıntı üçgenleri dizinin sonunda toplanır; gölgelendirici uzaktaki çeyreklerin ayrıntısını atlar.
import { yukseklikci } from './izgara.js';
import { paketAc } from './paket.js';
import earcut from './earcut.js';
import { kumele, kaydir, koseDiz, KS, HS } from './kume.js';
import { KAT, AKSLAR, ATLAS, AKS, KATY, DY } from './cephe-katman.js';
const B = 50;                                    // 1 m = 50 birim
let D, Y, CAMI, YOL, RAY, AGAC, haric, camiParca, kareler, simgeKare, yolYok = [];
// Duvar boyaları; sık görülen renk listede birden çok kez geçer
const CEPHE = [[242, 239, 231], [240, 236, 226], [238, 230, 212], [236, 228, 208], [240, 233, 218], [231, 219, 196], [228, 214, 188], [224, 217, 206], [226, 221, 213], [230, 228, 224], [216, 214, 210], [204, 202, 198], [236, 211, 184], [234, 204, 176], [230, 194, 170], [222, 184, 160], [238, 220, 168], [236, 208, 142], [206, 214, 192], [205, 214, 220], [218, 190, 158], [206, 172, 146], [246, 244, 240], [240, 234, 224]];
const KIREMIT = [[232, 156, 120], [226, 148, 112], [238, 168, 130], [214, 146, 118], [236, 160, 116], [204, 134, 108], [228, 140, 104], [198, 142, 122], [240, 172, 128], [220, 158, 134]];
const SAC = [[176, 182, 188], [150, 164, 182], [206, 206, 202], [168, 172, 170], [190, 120, 96], [130, 150, 168], [214, 210, 200], [120, 142, 126]];
const DAM = [[204, 206, 208], [186, 188, 190], [150, 146, 140], [122, 120, 118], [176, 126, 106], [140, 156, 142], [194, 186, 172], [172, 164, 150]];
const KUTU = [[238, 238, 236], [214, 212, 206], [226, 220, 208], [196, 190, 182]];

class Kap {
  constructor() { this.n = 0; this.p = new Int16Array(4 * 4096); this.u = new Int16Array(2 * 4096); this.nr = new Int8Array(4 * 4096); this.c = new Uint8Array(4 * 4096); this.k = new Uint8Array(4 * 4096); this.i = new Uint32Array(6 * 4096); this.ni = 0; this.e = new Uint32Array(6 * 4096); this.ne = 0; this.sinif = 0; this.ceyrek = 0; }
  buyut() { const b = a => { const y = new a.constructor(a.length * 2); y.set(a); return y; }; this.p = b(this.p); this.u = b(this.u); this.nr = b(this.nr); this.c = b(this.c); this.k = b(this.k); }
  /** m: { r, kat, id, vu, yas }; ao 0-1 */
  nokta(x, y, z, u, v, nx, ny, nz, m, ao = 1) { const n = this.n; if ((n + 1) * 4 > this.p.length) this.buyut(); const a = n * 4, { p, nr, c, k, u: t } = this, r = m.r; p[a] = Math.round(x * B); p[a + 1] = Math.round(y * B); p[a + 2] = Math.round(z * B); t[n * 2] = Math.round(u * B); t[n * 2 + 1] = Math.round(v * B); nr[a] = nx * 127; nr[a + 1] = ny * 127; nr[a + 2] = nz * 127; c[a] = r[0]; c[a + 1] = r[1]; c[a + 2] = r[2]; c[a + 3] = m.id; k[a] = m.kat; k[a + 1] = m.vu | this.ceyrek << 4 | this.sinif << 6; k[a + 2] = ao * 255; k[a + 3] = m.yas; return this.n++; }
  ucgen(a, b, c) { if (this.sinif) { if (this.ne + 3 > this.e.length) { const y = new Uint32Array(this.e.length * 2); y.set(this.e); this.e = y; } const i = this.e; i[this.ne++] = a; i[this.ne++] = b; i[this.ne++] = c; return; } if (this.ni + 3 > this.i.length) { const y = new Uint32Array(this.i.length * 2); y.set(this.i); this.i = y; } const i = this.i; i[this.ni++] = a; i[this.ni++] = b; i[this.ni++] = c; }
  /** f içinde çizilen her şey ayrıntı sayılır */
  ayrinti(sinif, f) { const e = this.sinif; this.sinif = Math.max(e, sinif); try { return f(); } finally { this.sinif = e; } }
  /** dört köşe, dışarıdan bakınca sol alt, sağ alt, sağ üst, sol üst; u0,v0 sol alt - u1,v1 sağ üst */
  dort(a, b, c, d, u0, v0, u1, v1, n, m, ao0 = 1, ao1 = ao0) { const [x, y, z] = n, q = this.nokta(a[0], a[1], a[2], u0, v0, x, y, z, m, ao0); this.nokta(b[0], b[1], b[2], u1, v0, x, y, z, m, ao0); this.nokta(c[0], c[1], c[2], u1, v1, x, y, z, m, ao1); this.nokta(d[0], d[1], d[2], u0, v1, x, y, z, m, ao1); this.ucgen(q, q + 1, q + 2); this.ucgen(q, q + 2, q + 3); }
  cok(k, uv, n, m, ao = 1) { const q = this.n; k.forEach((p, i) => this.nokta(p[0], p[1], p[2], uv[i][0], uv[i][1], n[0], n[1], n[2], m, ao)); for (let i = 2; i < k.length; i++) this.ucgen(q, q + i - 1, q + i); }
  bitir() { const n = this.n; return { p: this.p.slice(0, n * 4), u: this.u.slice(0, n * 2), nr: this.nr.slice(0, n * 4), c: this.c.slice(0, n * 4), k: this.k.slice(0, n * 4), i: this._dizin() }; }
  _dizin() { const i = new Uint32Array(this.ni + this.ne); i.set(this.i.subarray(0, this.ni)); i.set(this.e.subarray(0, this.ne), this.ni); return i; }
}
const norm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / L, n[1] / L, n[2] / L]; };
const tonla = (r, t) => [Math.min(255, r[0] * t), Math.min(255, r[1] * t), Math.min(255, r[2] * t)];
const kr = (s, k) => { let h = Math.imul(s + 1, 0x9E3779B1) ^ Math.imul(k + 7, 0x85EBCA6B); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
const sec = (l, s, k) => l[(kr(s, k) * l.length) | 0];
const YUK = [0, 1, 0], ASAGI = [0, -1, 0];
/** aynı binanın başka parçası: katman ya da renk değişir */
const mal = (m, kat, r = m.r, vu = m.vu, yas = m.yas) => ({ r, kat, id: m.id, vu, yas });
const parca = (ad, w = 1, h = 1) => { const a = ATLAS[ad]; return [a[0], a[1], a[0] + (a[2] - a[0]) * w, a[1] + (a[3] - a[1]) * h]; };

function egimYuz(g, k, m, u0 = 0, v0 = 0, ao = 1) { // eğimli çatı yüzü (3 ya da 4 köşe); u saçak boyunca, v yukarı
  const n = norm(k[0], k[1], k[2]), a = k[0], d0 = k[1][0] - a[0], d1 = k[1][2] - a[2], L = Math.hypot(d0, d1) || 1, ux = d0 / L, uz = d1 / L;
  g.cok(k, k.map(p => { const x = p[0] - a[0], z = p[2] - a[2], s = x * ux + z * uz; return [s + u0, Math.hypot(x - s * ux, z - s * uz, p[1] - a[1]) + v0]; }), n, m, ao);
}
/** döndürülmüş kutu: a, b yarı boy; yan ve üst atlas parçaları. ao0 dipte, 1 tepede */
function kutuCiz(g, x, y, z, a, b, h, don, m, yan = 'siva', ust = 'beton', ao0 = 0.6, alt = false) {
  const c = Math.cos(don), s = Math.sin(don), K = [[x - a * c + b * s, z - a * s - b * c], [x + a * c + b * s, z + a * s - b * c], [x + a * c - b * s, z + a * s + b * c], [x - a * c - b * s, z - a * s + b * c]], A = ATLAS[yan], U = ATLAS[ust];
  for (let i = 0; i < 4; i++) { const p = K[i], q = K[(i + 1) % 4], L = i % 2 ? 2 * b : 2 * a, w = Math.min(A[2] - A[0], L), hh = Math.min(A[3] - A[1], h); g.dort([q[0], y, q[1]], [p[0], y, p[1]], [p[0], y + h, p[1]], [q[0], y + h, q[1]], A[0], A[3] - hh, A[0] + w, A[3], i % 2 ? [i === 1 ? c : -c, 0, i === 1 ? s : -s] : [i ? -s : s, 0, i ? c : -c], m, ao0, 1); }
  g.dort([K[3][0], y + h, K[3][1]], [K[2][0], y + h, K[2][1]], [K[1][0], y + h, K[1][1]], [K[0][0], y + h, K[0][1]], U[0], U[1], U[2], U[3], YUK, m);
  if (alt) g.dort([K[0][0], y, K[0][1]], [K[1][0], y, K[1][1]], [K[2][0], y, K[2][1]], [K[3][0], y, K[3][1]], U[0], U[1], U[2], U[3], ASAGI, m, 0.5);
}
// taban içe çekme; bozulursa null
function iceCek(n, d) {
  const m = n.length, s = [];
  for (let i = 0; i < m; i++) { const a = n[(i + m - 1) % m], b = n[i], c = n[(i + 1) % m]; const e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(...e1), l2 = Math.hypot(...e2); const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2]; const t = [n1[0] + n2[0], n1[1] + n2[1]], k = 2 * d / Math.max(0.35, t[0] * t[0] + t[1] * t[1]); s.push([b[0] + t[0] * k, b[1] + t[1] * k]); }
  for (let i = 0; i < m; i++) { const a = n[i], b = n[(i + 1) % m], c = s[i], e = s[(i + 1) % m]; if ((b[0] - a[0]) * (e[0] - c[0]) + (b[1] - a[1]) * (e[1] - c[1]) <= 0) return null; }
  return s;
}
/** çokgen yatay yüz; alt: aşağı bakar */
function duzYuz(g, n, y, m, alt = false, ao = 1) {
  const t = earcut(n.flat()), b0 = g.n; for (const p of n) g.nokta(p[0], y, p[1], p[0], p[1], 0, alt ? -1 : 1, 0, m, ao);
  for (let k = 0; k < t.length; k += 3) { const a = n[t[k]], b = n[t[k + 1]], c = n[t[k + 2]], ters = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) !== alt; g.ucgen(b0 + t[k], b0 + t[k + (ters ? 2 : 1)], b0 + t[k + (ters ? 1 : 2)]); }
}

// ---------- komşuluk: bitişik nizamda ortak duvar pencere taşımaz ----------
const KARE = 48, kareNo = (x, z) => Math.floor(x / KARE) * 4096 + Math.floor(z / KARE);
function komsulukKur() {
  kareler = new Map(); simgeKare = new Map(); const N = D.yuk.length;   // simgeKare: yerine simge yapı konan binalar. Bitişiğindeki tente ve balkon onların içine girmesin
  for (let i = 0; i < N; i++) { const kareler_ = haric.has(D.meta.kimlik[i]) ? simgeKare : kareler, x = D.kutu[i * 5] / 10 + D.mer[i * 2] / 10, z = D.kutu[i * 5 + 1] / 10 + D.mer[i * 2 + 1] / 10, R = Math.hypot(D.kutu[i * 5 + 2], D.kutu[i * 5 + 3]) / 20; for (let a = Math.floor((x - R) / KARE); a <= Math.floor((x + R) / KARE); a++) for (let b = Math.floor((z - R) / KARE); b <= Math.floor((z + R) / KARE); b++) { const k = a * 4096 + b; let l = kareler_.get(k); if (!l) kareler_.set(k, l = []); l.push(i); } }
}
/** (x,z) noktasını kaplayan başka binanın yüksekliği, yoksa 0 */
function dolu(x, z, ben, K = kareler) {
  const l = K.get(kareNo(x, z)); if (!l) return 0; let h = 0; const { kos, mer, bas, yuk } = D;
  for (const j of l) { if (j === ben || yuk[j] / 10 <= h) continue; const X = x * 10 - mer[j * 2], Z = z * 10 - mer[j * 2 + 1]; let ic = false; for (let i = bas[j], k = bas[j + 1] - 1; i < bas[j + 1]; k = i++) { const z1 = kos[i * 2 + 1], z2 = kos[k * 2 + 1]; if ((z1 > Z) !== (z2 > Z) && X < (kos[k * 2] - kos[i * 2]) * (Z - z1) / (z2 - z1) + kos[i * 2]) ic = !ic; } if (ic) h = yuk[j] / 10; }
  return h;
}

// ---------- bina planı: aynı tohum hep aynı binayı verir; uzak ve yakın ağ aynı planı kullanır ----------
const AILE = { alcak: [['demir', 0.25], ['eski', 0.2], ['parapet', 0.25], ['bantli', 0.09], ['seritli', 0.1], ['cam', 0.11]], orta: [['parapet', 0.28], ['demir', 0.18], ['cam', 0.17], ['bantli', 0.13], ['seritli', 0.14], ['eski', 0.1]], yuksek: [['cam', 0.28], ['seritli', 0.24], ['parapet', 0.2], ['bantli', 0.18], ['demir', 0.1]] };
const aileSec = (l, q) => { for (const [a, w] of l) { if (q < w) return a; q -= w; } return l[0][0]; };
const YAS = { eski: 0.95, evEski: 1, demir: 0.8, ev: 0.65, han: 0.75, parapet: 0.5, bantli: 0.35, seritli: 0.3, cam: 0.2, ofisCam: 0.1, ofisBant: 0.15, kamu: 0.35, kamuTas: 0.25, sanayi: 0.6, sanayiBeton: 0.8, sera: 0.4 };
function plan(i) {
  const h = D.yuk[i] / 10, tur = D.tur[i], th = D.tohum[i], s = i * 7 + th, dolgu = D.kaynak[i] === 2, nk = Math.max(1, Math.round((h - 0.5) / 3.1)), q = kr(s, 5); let aile;
  if (tur === 3) aile = q < 0.62 ? 'sanayi' : 'sanayiBeton'; else if (tur === 4) aile = q < 0.62 ? 'kamu' : 'kamuTas'; else if (tur === 5) aile = 'sera'; else if (tur === 7) aile = 'ofisBant';
  else if (tur === 2 && nk > 9) aile = q < 0.5 ? 'ofisCam' : 'ofisBant'; else if (tur === 2 && (dolgu || nk <= 2)) aile = dolgu || q < 0.65 ? 'han' : 'ofisBant'; else if (tur === 2 && q < 0.72) aile = q < 0.2 ? 'ofisCam' : q < 0.42 ? 'ofisBant' : 'han';
  else if (tur === 0 && (nk <= 2 || dolgu || q < 0.35)) aile = kr(s, 15) < (nk === 1 ? 0.4 : 0.2) ? 'evEski' : 'ev'; else aile = aileSec(nk <= 4 ? AILE.alcak : nk <= 7 ? AILE.orta : AILE.yuksek, kr(s, 16));
  const apt = aile in AKSLAR || aile === 'bantli' || aile === 'seritli', dukkan = tur === 2 || (tur === 1 && kr(s, 6) < 0.36), zemin = dukkan ? (kr(s, 17) < 0.5 ? 'dukkan1' : 'dukkan2') : apt && nk >= 3 ? 'giris' : null;
  const H = h + 0.3, zy = !zemin ? 0 : nk === 1 ? H : Math.min(4.3, h / nk * (dukkan ? 1.18 : 0.95) + 0.3), yas = Math.min(255, (YAS[aile] * (0.6 + 0.7 * kr(s, 18))) * 255);
  const r = tonla(tur === 3 ? sec(SAC, s, 1) : tur === 7 ? [176, 175, 170] : aile === 'ofisCam' ? [236, 238, 240] : aile === 'ofisBant' ? sec([[236, 237, 238], [206, 210, 214], [168, 172, 178], [226, 214, 196]], s, 1) : aile === 'kamuTas' ? [238, 232, 220] : sec(CEPHE, s, 1), 0.95 + kr(s, 2) * 0.12);
  // ikinci renk: balkon korkuluğu ve bantlar; yarısı kırık beyaz kalır
  const vu = aile === 'parapet' && kr(s, 19) < 0.42 ? (kr(s, 20) * 2) | 0 : 2 + ((kr(s, 20) * 14) | 0);
  return { s, h, H, tur, aile, apt, dukkan, zemin, zy, nk, ust: zemin ? nk - 1 : nk, m: { r, kat: 0, id: th, vu, yas }, kir: tonla(sec(KIREMIT, s, 3), 0.86 + kr(s, 4) * 0.26), eskiCati: kr(s, 21) < (YAS[aile] > 0.6 ? 0.55 : 0.2), derin: 1.1 + kr(s, 22) * 0.4 };
}
/** Duvarların türü: 0 görünmez (komşunun arkasında), 1 sağır, 2 yan cephe, 3 ön cephe */
function duvarlar(i, P, n, gx, gz) {
  const m = n.length, l = []; let en = 0; for (let k = 0; k < m; k++) { const p = n[k], q = n[(k + 1) % m], L = Math.hypot(q[0] - p[0], q[1] - p[1]); l.push({ p, q, L, nn: [(q[1] - p[1]) / (L || 1), 0, -(q[0] - p[0]) / (L || 1)], tip: 3, dar: false, bos: true }); }
  const bak = P.tur !== 5;
  for (const d of l) {
    if (d.L < 0.05) { d.tip = 0; continue; } const { p, q, nn } = d, nokta = (t, o) => dolu(p[0] + (q[0] - p[0]) * t + nn[0] * o + gx, p[1] + (q[1] - p[1]) * t + nn[2] * o + gz, i);
    if (bak) { const a = nokta(0.5, 0.7), b = nokta(d.L > 4 ? 0.2 : 0.4, 0.7), c = nokta(d.L > 4 ? 0.8 : 0.6, 0.7), say = (a > 0) + (b > 0) + (c > 0); if (say === 3 && Math.min(a, b, c) > P.h + 0.4) { d.tip = 0; continue; } if (say >= 2) { d.tip = 1; d.dar = true; continue; } if (say) d.bos = false; const e = nokta(0.5, 2.3), f = nokta(0.5, 5.5); if (e) d.bos = false; d.dar = !!(e || f); if (d.bos && simgeKare.size && [0.2, 0.5, 0.8].some(t => [0.7, 1.6].some(o => dolu(p[0] + (q[0] - p[0]) * t + nn[0] * o + gx, p[1] + (q[1] - p[1]) * t + nn[2] * o + gz, i, simgeKare)))) d.bos = false; }
    if (d.L < 2.2) d.tip = 1; else en = Math.max(en, d.L);
  }
  l.forEach((d, k) => { if (d.tip === 3 && P.apt && !(d.L >= 6 && (d.L > en * 0.6 || kr(P.s, 60 + k) < 0.3))) d.tip = 2; }); return l;
}
const DUVAR = { ev: 'ev', evEski: 'evEski', bantli: 'bantli', seritli: 'seritli' };
function duvarKat(P, d, k, yakin) {
  const a = P.aile; if (d.tip === 1 && P.tur !== 3 && P.tur !== 5 && !(a === 'ofisCam' || a === 'ofisBant')) return P.m.yas > 130 && d.L > 4 && kr(P.s, 80) < 0.16 ? KAT.sagirTugla : KAT.sagir;
  if (a in AKSLAR && d.tip === 3) return KAT[a + (yakin && d.bos ? 'Y' : 'U')]; if (P.apt && d.tip === 2) return a === 'demir' || a === 'eski' || kr(P.s, 81) < 0.35 ? KAT.yan : KAT.yanVurgu;
  return KAT[DUVAR[a] || a];
}

function bina(g, i, ox, oz, taban, ince) {
  const X = D.mer[i * 2] / 10, Z = D.mer[i * 2 + 1] / 10, cati = D.cati[i], P = plan(i), { s, H, tur, m } = P, n = [];
  for (let k = D.bas[i]; k < D.bas[i + 1]; k++) n.push([D.kos[k * 2] / 10 + X - ox, D.kos[k * 2 + 1] / 10 + Z - oz]);
  let y0 = 1e9; for (const p of n) y0 = Math.min(y0, Y(p[0] + ox, p[1] + oz)); y0 = y0 - taban - 0.3; g.ceyrek = (X > ox ? 1 : 0) | (Z > oz ? 2 : 0); const ust = y0 + H, dv = duvarlar(i, P, n, ox, oz), sanayi = tur === 3, hk = (H - P.zy) / Math.max(1, P.ust);
  // zemin kat geri çekik mi: üst katlar dükkânın önüne taşar (yalnızca dört yanı boş binada)
  const geri = ince && P.dukkan && P.ust >= 2 && kr(s, 23) < 0.5 && dv.every(d => d.tip !== 1 && d.bos && d.L > 3) ? iceCek(n, 1.05) : null;
  dv.forEach((d, k) => {
    if (!d.tip) return; const { p, q, L, nn } = d, kat = duvarKat(P, d, k, ince), ao0 = d.dar ? 0.5 : 0.6, aoU = d.dar ? 0.82 : 1, nx = Math.max(1, Math.round(L / AKS)), of = (kr(s, 90 + k) * 4) | 0, u0 = L < 2.2 ? of : of * AKS, u1 = L < 2.2 ? of + L : u0 + nx * AKS, m1 = mal(m, kat); d.of = of; d.nx = nx; d.kat = kat;
    const yaz = (a, b, y1, y2, v0, v1, mm, a0, a1) => g.dort([b[0], y1, b[1]], [a[0], y1, a[1]], [a[0], y2, a[1]], [b[0], y2, b[1]], u0, v0, u1, v1, nn, mm, a0, a1);
    if (sanayi) { const zy = Math.min(4.2, H * 0.6), hu = H - zy; yaz(p, q, y0, y0 + zy, 0, 4.2, m1, ao0, 0.86); yaz(p, q, y0 + zy, ust, hu > 7.6 ? 4.6 : DY - hu, DY, m1, 0.86, aoU); return; }
    let y = y0, a = ao0;
    if (P.zemin) { const v = ((kr(s, 100 + k) * 4) | 0) * KATY, bos = d.tip === 1, a1 = geri ? geri[k] : p, b1 = geri ? geri[(k + 1) % n.length] : q; yaz(a1, b1, y0, y0 + P.zy, v, v + KATY, mal(m, bos ? KAT.sagir : KAT[P.zemin]), ao0, geri ? 0.55 : 0.84); y += P.zy; a = 0.88; if (ince && P.dukkan && !bos && d.bos && L > 3 && !geri) g.ayrinti(1, () => tenteler(g, P, d, k, y)); }
    if (P.ust) { const v = ((kr(s, 24) * 4) | 0) * KATY; d.v = v; yaz(p, q, y, ust, v, v + P.ust * KATY, m1, a, aoU); if (ince && d.tip === 3 && d.bos) g.ayrinti(1, () => cikmalar(g, P, d, k, y, hk, v)); }
  });
  if (geri) duzYuz(g, n, y0 + P.zy, mal(m, KAT.sap, [214, 210, 202]), true, 0.42);
  const kx = D.kutu[i * 5] / 10 + X - ox, kz = D.kutu[i * 5 + 1] / 10 + Z - oz; let ka = D.kutu[i * 5 + 2] / 20, kb = D.kutu[i * 5 + 3] / 20, kd = D.kutu[i * 5 + 4] / 10000;
  if (ka < kb) { [ka, kb] = [kb, ka]; kd += Math.PI / 2; }
  const c = Math.cos(kd), sn = Math.sin(kd), K = (a, b, y) => [kx + a * c - b * sn, y, kz + a * sn + b * c], km = mal(m, P.eskiCati ? KAT.kiremitEski : KAT.kiremit, P.kir, 0, P.eskiCati ? 230 : 120), sm = mal(m, KAT.detay, sec(KUTU, s, 25), m.vu, 120);
  if (cati === 1 || cati === 3) {
    const sac = cati === 3, tas = sac ? 0.2 : 0.5, a = ka + tas, b = kb + tas, eg = sac ? 0.2 + kr(s, 8) * 0.1 : 0.4 + kr(s, 8) * 0.12, ch = Math.min(sac ? 7 : 5, b * eg), sr = tur === 5 ? [214, 226, 224] : sec(SAC, s, 9), cm = tur === 5 ? mal(m, KAT.sera, sr) : sac ? mal(m, kr(s, 26) < 0.35 ? KAT.sacPas : KAT.sac, sr, 0, 140) : km;
    const besik = sac || kr(s, 7) < 0.22, mh = besik ? a : Math.max(0.2, a - b), A = [K(-a, -b, ust), K(a, -b, ust), K(a, b, ust), K(-a, b, ust)], M1 = K(-mh, 0, ust + ch), M2 = K(mh, 0, ust + ch), uk = kr(s, 27) * 12, gm = mal(m, sanayi ? m.kat || KAT[P.aile] : tur === 5 ? KAT.sera : KAT.sagir), gv = sanayi ? 5.8 : 1;
    egimYuz(g, [A[3], A[2], M2, M1], cm, uk); egimYuz(g, [A[1], A[0], M1, M2], cm, uk + 3);
    egimYuz(g, [A[2], A[1], M2], besik ? gm : cm, uk, besik ? gv : 0); egimYuz(g, [A[0], A[3], M1], besik ? gm : cm, uk, besik ? gv : 0);
    if (!ince) return; const yc = (u, v) => ust + ch * Math.max(0, Math.min((b - Math.abs(v)) / b, besik ? 1 : (a - Math.abs(u)) / Math.max(0.1, a - mh)));
    if (tur === 5) return;
    // saçak alnı ve altı
    g.ayrinti(2, () => { const al = 0.18, am = mal(m, KAT.detay, sac ? sr : [232, 230, 224], 0, 90), W = ATLAS.duz; for (let k = 0; k < 4; k++) { const p = A[k], q = A[(k + 1) % 4], L = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; g.dort([q[0], ust - al, q[2]], [p[0], ust - al, p[2]], p.with(1, ust + 0.02), q.with(1, ust + 0.02), W[0], W[1], W[2], W[1] + 0.2, [(q[2] - p[2]) / L, 0, -(q[0] - p[0]) / L], am, 0.9); } g.dort(A[0].with(1, ust - al), A[1].with(1, ust - al), A[2].with(1, ust - al), A[3].with(1, ust - al), W[0], W[1], W[2], W[3], ASAGI, am, 0.5); });
    if (sac) { g.ayrinti(1, () => sanayiCati(g, s, K, a, b, ust, ch, kd, sm, yc)); return; }
    const hm = mal(m, KAT.detay, tonla(P.kir, 0.98), 0, 150), H1 = 0.07; g.ayrinti(2, () => { mahya(g, [M1[0], M1[1] + H1, M1[2]], [M2[0], M2[1] + H1, M2[2]], hm); if (!besik) { mahya(g, A[0], M1, hm); mahya(g, A[3], M1, hm); mahya(g, A[1], M2, hm); mahya(g, A[2], M2, hm); } });
    g.ayrinti(1, () => catiEsya(g, P, K, a, b, mh, ust, ch, kd, sm, km, yc, besik));
  } else if (cati === 2) {
    // çokgen kırma çatı: kenarlar kapanana dek içeri çekilir
    let lo = Math.min(1.2, kb * 0.4), hi = Math.min(10, kb * 1.02), ic = iceCek(n, lo); if (!ic) { duzYuz(g, n, ust, mal(m, KAT.sap, [186, 182, 174])); return; }
    for (let t = 0; t < 8; t++) { const o = (lo + hi) / 2, q = iceCek(n, o); if (q) { lo = o; ic = q; } else hi = o; } const eg = 0.36 + kr(s, 8) * 0.1, ch = Math.min(4.6, lo * eg), dis = iceCek(n, -0.45) || n, dy = -0.45 * ch / lo, uk = kr(s, 27) * 12;
    for (let k = 0; k < n.length; k++) { const p = dis[k], q = dis[(k + 1) % n.length], e = ic[(k + 1) % n.length], f = ic[k]; egimYuz(g, [[q[0], ust + dy, q[1]], [p[0], ust + dy, p[1]], [f[0], ust + ch, f[1]], [e[0], ust + ch, e[1]]], km, uk + k * 1.7); if (ince) g.ayrinti(2, () => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, W = ATLAS.duz, am = mal(m, KAT.detay, [232, 230, 224], 0, 90); g.dort([q[0], ust + dy - 0.16, q[1]], [p[0], ust + dy - 0.16, p[1]], [p[0], ust + dy + 0.02, p[1]], [q[0], ust + dy + 0.02, q[1]], W[0], W[1], W[2], W[1] + 0.2, [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L], am, 0.9); mahya(g, [p[0], ust + dy, p[1]], [f[0], ust + ch, f[1]], mal(m, KAT.detay, tonla(P.kir, 0.98), 0, 150)); }); }
    duzYuz(g, ic, ust + ch, km); if (!ince) return; duzYuz(g, dis, ust + dy - 0.16, mal(m, KAT.sap, [214, 210, 202]), true, 0.5);
    // eşyalar çatının içinde kalan noktalara
    g.ayrinti(1, () => { const iy = [0, 0]; for (const p of ic) { iy[0] += p[0] / ic.length; iy[1] += p[1] / ic.length; } if (icinde(iy[0], iy[1], n)) { bacaCiz(g, s, 0, [iy[0] + 1, ust + ch - 0.3, iy[1]], kd, sm); if (P.nk > 4) kutuCiz(g, iy[0] - 2.2, ust + ch - 1, iy[1], 1.5, 1.7, 2.9, kd, mal(m, KAT.detay, tonla(m.r, 0.97)), 'siva', 'beton'); }
    let say = Math.min(14, 2 + P.nk * 2); for (let k = 0; k < n.length && say > 0; k++) { const p = n[k], q = n[(k + 1) % n.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / L, nz = -(q[0] - p[0]) / L; if (nz < 0.4 || L < 5) continue; for (let t = 2.6; t < L - 2.4 && say > 0; t += 2.35) { if (kr(s, 130 + say) < 0.2) { say--; continue; } const o = Math.min(lo * 0.62, 2.6), x = p[0] + (q[0] - p[0]) * t / L - nx * o, z = p[1] + (q[1] - p[1]) * t / L - nz * o; gunesSu(g, x, ust + ch * o / lo, z, [nx, nz], sm); say--; } } });
  } else {
    const dm = mal(m, tur === 3 || kr(s, 28) < 0.45 ? KAT.membran : KAT.sap, tonla(sec(DAM, s, 12), 0.94 + kr(s, 29) * 0.16), 0, 200), kork = P.h > 5 ? 0.85 : 0.25;
    duzYuz(g, n, ust, dm, false, 0.92); if (!ince) return;
    const ic = iceCek(n, 0.2), pm = mal(m, KAT.sagir, tonla(m.r, 1.02)), W = ATLAS.beton, bm = mal(m, KAT.detay, [222, 218, 210], 0, 160);
    for (let k = 0; k < n.length; k++) { const p = n[k], q = n[(k + 1) % n.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.3) continue; const nn = [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L]; g.dort([q[0], ust, q[1]], [p[0], ust, p[1]], [p[0], ust + kork, p[1]], [q[0], ust + kork, q[1]], 0.5, 11, 0.5 + L, 11 + kork, nn, pm, 0.95); if (!ic) continue; const f = ic[k], e = ic[(k + 1) % n.length]; g.dort([f[0], ust, f[1]], [e[0], ust, e[1]], [e[0], ust + kork, e[1]], [f[0], ust + kork, f[1]], 0.5, 11, 0.5 + L, 11 + kork, [-nn[0], 0, -nn[2]], pm, 0.6, 0.95); g.dort([f[0], ust + kork, f[1]], [e[0], ust + kork, e[1]], [q[0], ust + kork, q[1]], [p[0], ust + kork, p[1]], W[0], W[1], W[2], W[1] + 0.2, YUK, bm); }
    g.ayrinti(1, () => damEsya(g, P, K, ka, kb, ust, kd, sm, n));
  }
}
const icinde = (x, z, n) => { let c = false; for (let i = 0, j = n.length - 1; i < n.length; j = i++) if ((n[i][1] > z) !== (n[j][1] > z) && x < (n[j][0] - n[i][0]) * (z - n[i][1]) / (n[j][1] - n[i][1]) + n[i][0]) c = !c; return c; };
/** Binanın eksenlerinden güneye en çok bakanı (x, z) */
const guney = kd => { let en = [0, 1], t = -2; for (let k = 0; k < 4; k++) { const a = kd + k * Math.PI / 2, z = Math.sin(a); if (z > t) { t = z; en = [Math.cos(a), z]; } } return en; };
/** eğimli çatının sırt ve kenar kiremitleri */
function mahya(g, a, b, m) {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz, b[1] - a[1]), l = Math.hypot(dx, dz) || 1, sx = -dz / l * 0.17, sz = dx / l * 0.17, A = ATLAS.mahya, u1 = A[0] + Math.min(L, A[2] - A[0]), t = 0.1;
  for (const k of [1, -1]) { const p = [a[0] + sx * k, a[1] - 0.02, a[2] + sz * k], q = [b[0] + sx * k, b[1] - 0.02, b[2] + sz * k], r = [b[0], b[1] + t, b[2]], w = [a[0], a[1] + t, a[2]], o = norm(p, q, r); if (o[1] > 0) g.dort(p, q, r, w, A[0], A[1], u1, (A[1] + A[3]) / 2, o, m); else g.dort(q, p, w, r, A[0], A[1], u1, (A[1] + A[3]) / 2, [-o[0], -o[1], -o[2]], m); }
}
function bacaCiz(g, s, k, [x, y, z], don, m) { const t = kr(s, 140 + k), a = 0.28 + t * 0.36, h = 1.5 + kr(s, 150 + k) * 0.9, tg = kr(s, 160) < 0.25; kutuCiz(g, x, y, z, a, 0.27, h, don, m, tg ? 'tugla' : 'siva', 'beton', 0.75); g.ayrinti(2, () => { kutuCiz(g, x, y + h, z, a + 0.09, 0.36, 0.1, don, m, 'beton', 'beton', 0.9, true); if (t > 0.5) kutuCiz(g, x, y + h + 0.1, z, 0.1, 0.1, 0.35, don, mal(m, KAT.detay, [120, 112, 104]), 'metal', 'metal'); }); }
/** Güneş enerjili su ısıtıcı: güneye bakan eğik iki panel, arkasında yatay depo. f: baktığı yön */
function gunesSu(g, x, y, z, f, m) {
  const tx = f[1], tz = -f[0], N = (t, o, dy) => [x + tx * t + f[0] * o, y + dy, z + tz * t + f[1] * o], w = 0.98, A = ATLAS.panel, M = ATLAS.metal, bm = mal(m, KAT.detay, [255, 255, 255], 0, 60), gm = mal(m, KAT.detay, [120, 124, 128], 0, 60);
  const Q = [N(-w, 0.75, 0.28), N(w, 0.75, 0.28), N(w, -0.62, 1.5), N(-w, -0.62, 1.5)], n = norm(Q[0], Q[1], Q[2]); g.dort(...Q, A[0], A[1], A[2], A[3], n, bm); g.dort(Q[1], Q[0], Q[3], Q[2], M[0], M[1], M[2], M[3], [-n[0], -n[1], -n[2]], gm, 0.6);
  g.ayrinti(2, () => { for (const t of [-0.85, 0.85]) { const a = N(t - 0.03, -0.75, -0.3), b = N(t + 0.03, -0.75, -0.3), c = N(t + 0.03, -0.75, 1.5), d = N(t - 0.03, -0.75, 1.5); g.dort(b, a, d, c, M[0], M[1], M[0] + 0.1, M[3], [-f[0], 0, -f[1]], gm); } });
  const T = ATLAS.depo, R = 0.27, yk = 1.72, ok = -0.88, b0 = g.n, S = 6; for (let k = 0; k <= S; k++) { const a = k / S * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nx = f[0] * c, nz = f[1] * c, v = T[1] + (T[3] - T[1]) * Math.abs(1 - k / S * 2); for (const t of [-0.92, 0.92]) { const p = N(t, ok + R * c, yk + R * s); g.nokta(p[0], p[1], p[2], t < 0 ? T[0] : T[2], v, nx, s, nz, bm, 0.8 + 0.2 * s); } if (k) { const q = b0 + k * 2; g.ucgen(q - 2, q - 1, q + 1); g.ucgen(q - 2, q + 1, q); } }
  for (const t of [-1, 1]) { const o = g.n; for (let k = 0; k < S; k++) { const a = k / S * Math.PI * 2, q = N(t * 0.92, ok + R * Math.cos(a), yk + R * Math.sin(a)); g.nokta(q[0], q[1], q[2], M[0] + 0.2, M[1] + 0.2, tx * t, 0, tz * t, bm); if (k > 1) t < 0 ? g.ucgen(o, o + k - 1, o + k) : g.ucgen(o, o + k, o + k - 1); } }
}
/** Çanak anten: bütün çanaklar Türksat'a (güney-güneydoğu, 45 derece yukarı) bakar */
function canak(g, x, y, z, m, R = 0.45, direk = 0.7) {
  const n = [0.19, 0.62, 0.76], t = [0.97, 0, -0.243], b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], A = ATLAS.canak, cy = y + direk, cu = (A[0] + A[2]) / 2, cv = (A[1] + A[3]) / 2, w = (A[2] - A[0]) / 2, cm = mal(m, KAT.detay, [232, 234, 235], 0, 80), S = 7;
  g.ayrinti(2, () => { for (const yn of [1, -1]) { const o = g.n; g.nokta(x - n[0] * 0.14, cy - n[1] * 0.14, z - n[2] * 0.14, cu, cv, n[0] * yn, n[1] * yn, n[2] * yn, cm); for (let k = 0; k <= S; k++) { const a = k / S * Math.PI * 2, c = Math.cos(a) * R, s = Math.sin(a) * R; g.nokta(x + t[0] * c + b[0] * s, cy + t[1] * c + b[1] * s, z + t[2] * c + b[2] * s, cu + Math.cos(a) * w, cv + Math.sin(a) * w, n[0] * yn, n[1] * yn, n[2] * yn, cm, yn > 0 ? 1 : 0.7); if (k) (yn > 0) ? g.ucgen(o, o + k, o + k + 1) : g.ucgen(o, o + k + 1, o + k); } } });
  if (direk) g.ayrinti(2, () => { const M = ATLAS.metal, dm = mal(m, KAT.detay, [130, 134, 138]), px = x - n[0] * 0.15, pz = z - n[2] * 0.15, k = 0.035; for (const yn of [1, -1]) g.dort([px - k * yn, y, pz], [px + k * yn, y, pz], [px + k * yn, y + direk, pz], [px - k * yn, y + direk, pz], M[0], M[1], M[0] + 0.1, M[3], [0, 0, yn], dm); });
}
/** Kiremit çatının üstü: bacalar, su ısıtıcılar, asansör kulesi, çatı penceresi, çanaklar */
function catiEsya(g, P, K, a, b, mh, ust, ch, kd, sm, km, yc, besik) {
  const { s, nk, apt, tur } = P, dolu2 = [], bosMu = (u, v, r) => dolu2.every(q => Math.hypot(q[0] - u, q[1] - v) > q[2] + r), ekle = (u, v, r) => dolu2.push([u, v, r]);
  if (nk >= 5 && b > 4.5) { const u = (kr(s, 30) - 0.5) * mh * 0.9, p = K(u, 0, 0), w = Math.min(2.1, b * 0.36); kutuCiz(g, p[0], ust + ch * 0.35, p[2], 1.7, w, ch * 0.65 + 1.5, kd, mal(sm, KAT.detay, tonla(P.m.r, 0.98)), 'siva', 'beton', 0.8); kutuCiz(g, p[0], ust + ch + 1.5, p[2], 1.9, w + 0.2, 0.14, kd, sm, 'beton', 'beton', 0.8, true); ekle(u, 0, w + 0.6); canak(g, ...K(u + 0.9, 0.6, ust + ch + 1.64), sm, 0.5, 0.4); }
  const bn = Math.min(7, 1 + Math.round(a * b / 55 * (apt ? 1 : 0.6))); for (let k = 0; k < bn; k++) { const u = bn === 1 ? a * 0.35 * (kr(s, 31) < 0.5 ? 1 : -1) : ((k + 0.5) / bn - 0.5) * 2 * Math.max(mh, a * 0.45), v = (k % 2 ? 1 : -1) * b * (0.12 + kr(s, 170 + k) * 0.22), y = yc(u, v); if (!bosMu(u, v, 0.7)) continue; bacaCiz(g, s, k, K(u, v, y - 0.35), kd, sm); ekle(u, v, 0.7); }
  // çatı katı: pencereli küçük çıkmalar
  if (kr(s, 32) < (apt ? 0.26 : 0.1) && b > 3.6) { const nd = Math.max(1, Math.min(5, Math.floor(mh * 2 / 4.5))), v0 = b * 0.72; for (let k = 0; k < nd; k++) for (const yn of [1, -1]) { const u = nd === 1 ? 0 : (k / (nd - 1) - 0.5) * 2 * mh * 0.8; cihannuma(g, P, K, u, v0 * yn, yn, yc, km); ekle(u, v0 * yn * 0.85, 1.7); } }
  else if (kr(s, 33) < 0.2) for (let k = 0; k < 3; k++) { const u = (kr(s, 180 + k) - 0.5) * mh * 1.6, yn = kr(s, 184 + k) < 0.5 ? 1 : -1, v = yn * b * 0.45; if (!bosMu(u, v, 0.8)) continue; const e = 0.07, w = 0.45, hh = 0.55, q = [[-w, hh], [w, hh], [w, -hh], [-w, -hh]].map(([du, dv]) => { const vv = v + dv * yn, uu = u + du * yn; return K(uu, vv, yc(uu, vv) + e); }), A = ATLAS.velux; g.dort(...q, A[0], A[1], A[2], A[3], norm(q[0], q[1], q[2]), mal(sm, KAT.detay, [150, 140, 130])); ekle(u, v, 0.8); }
  // su ısıtıcılar: önce güney yüzü, sonra sırt çevresi
  const f = guney(kd), fu = f[0] * Math.cos(kd) + f[1] * Math.sin(kd), fv = -f[0] * Math.sin(kd) + f[1] * Math.cos(kd), uzun = Math.abs(fv) > 0.7, hedef = tur > 2 ? 0 : apt ? Math.min(16, Math.round(nk * (1 + kr(s, 34) * 1.6))) : kr(s, 34) < 0.78 ? 1 + (kr(s, 35) < 0.3) + (nk > 2) : 0; let say = 0;
  if (uzun) { const yn = Math.sign(fv); for (const oran of [0.3, 0.68]) { const v = yn * b * oran, gen = a - b * oran * (besik ? 0 : 0.9) - 1.3; const nx = Math.floor(gen * 2 / 2.35); for (let k = 0; k < nx && say < hedef; k++) { const u = (k - (nx - 1) / 2) * 2.35; if (!bosMu(u, v, 1.05) || kr(s, 200 + k + oran * 100) < 0.14) continue; gunesSu(g, ...K(u, v, yc(u, v) - 0.02), f, sm); ekle(u, v, 1.0); say++; } if (b < 4) break; } }
  else { const yn = Math.sign(fu); for (const v of [b * 0.36, -b * 0.36]) for (let u = yn * (a - b * 0.7 - 0.8); Math.abs(u) < a - 1.4 && u * yn > -(a - 2) && say < hedef; u -= yn * 2.7) { if (!bosMu(u, v, 1.05) || kr(s, 230 + say) < 0.1) continue; gunesSu(g, ...K(u, v, yc(u, v) - 0.02), f, sm); ekle(u, v, 1.0); say++; } }
  const cn = apt ? Math.min(5, (kr(s, 36) * nk * 0.9) | 0) : kr(s, 36) < 0.5 ? 1 : 0; for (let k = 0; k < cn; k++) { const u = (kr(s, 240 + k) - 0.5) * a * 1.5, v = (kr(s, 250 + k) - 0.5) * b * 0.8; if (bosMu(u, v, 0.4) && Math.abs(u) < a - 0.8) { canak(g, ...K(u, v, yc(u, v) - 0.1), sm, 0.42 + kr(s, 260 + k) * 0.2, 0.75); ekle(u, v, 0.4); } }
}
function cihannuma(g, P, K, u, v, yn, yc, km) {   // çatı eğiminden çıkan küçük beşik çatılı pencere
  const w = 0.95, hy = 1.15, y0 = yc(u, v) - 0.1, m = mal(P.m, KAT.ev), sm = mal(P.m, KAT.sagir), q = (du, vv, y) => K(u + du * yn, vv, y), y1 = y0 + hy, y2 = y1 + 0.55; let vi = v; for (let k = 0; k < 24 && yc(u, vi) < y2; k++) vi -= yn * 0.25; let vy = v; for (let k = 0; k < 24 && yc(u, vy) < y1; k++) vy -= yn * 0.25;
  const a = q(-w, v, y0), b = q(w, v, y0), c = q(w, v, y1), d = q(-w, v, y1), t = q(0, v, y2), n = norm(a, b, c); g.dort(a, b, c, d, 3.8, 0.8 + KATY * 2, 5.8, 2.3 + KATY * 2, n, m, 0.8, 0.95); g.cok([d, c, t], [[0, 11], [1.9, 11], [0.95, 11.5]], n, sm);
  const ci = q(w, vy, y1), di = q(-w, vy, y1), ti = q(0, vi, y2); g.cok([b, ci, c], [[0, 11], [1.5, 12], [0, 12]], norm(b, ci, c), sm, 0.8); g.cok([a, d, di], [[0, 11], [0, 12], [1.5, 12]], norm(a, d, di), sm, 0.8);
  const s = 0.14, y3 = y1 - 0.08, c2 = q(w + s, v + yn * 0.2, y3), d2 = q(-w - s, v + yn * 0.2, y3), t2 = q(0, v + yn * 0.2, y2 + 0.04), c3 = q(w + s, vy, y3), d3 = q(-w - s, vy, y3), t3 = q(0, vi, y2 + 0.04); egimYuz(g, [c2, c3, t3, t2], km); egimYuz(g, [d3, d2, t2, t3], km);
}
/** Düz dam: merdiven kulesi, su ısıtıcılar, depolar, klima üniteleri, çanaklar */
function damEsya(g, P, K, a, b, ust, kd, sm, n) {
  const { s, nk, tur, m } = P, dolu2 = [], bosMu = (u, v, r) => dolu2.every(q => Math.hypot(q[0] - u, q[1] - v) > q[2] + r) && [[r, r], [-r, r], [r, -r], [-r, -r]].every(([p, q]) => { const k = K(u + p, v + q, 0); return icinde(k[0], k[2], n); }), ekle = (u, v, r) => dolu2.push([u, v, r]);
  if (tur === 3) { for (let k = 0; k < 6; k++) { const u = (kr(s, 270 + k) - 0.5) * a * 1.6, v = (kr(s, 280 + k) - 0.5) * b * 1.6; if (bosMu(u, v, 1.4)) { kutuCiz(g, ...K(u, v, ust), 1.1, 0.8, 1.2, kd, sm, 'menfez', 'metal'); ekle(u, v, 1.4); } } return; }
  if (P.h < 5) { if (kr(s, 37) < 0.5 && bosMu(0, 0, 1)) gunesSu(g, ...K(0, 0, ust), guney(kd), sm); if (kr(s, 38) < 0.4 && bosMu(a * 0.5, b * 0.4, 0.5)) canak(g, ...K(a * 0.5, b * 0.4, ust), sm); return; }
  if (b > 3.6) for (let t = 0; t < 4; t++) { const u = (kr(s, 290 + t) - 0.5) * a, v = (kr(s, 295 + t) - 0.5) * b * 0.8, w = Math.min(2.4, a * 0.3), q = Math.min(1.8, b * 0.32); if (!bosMu(u, v, Math.max(w, q) * 0.8)) continue; kutuCiz(g, ...K(u, v, ust), w, q, 2.5, kd, mal(sm, KAT.detay, tonla(m.r, 0.96)), 'siva', 'beton', 0.6); kutuCiz(g, ...K(u, v, ust + 2.5), w + 0.2, q + 0.2, 0.14, kd, sm, 'beton', 'beton', 0.8, true); const e = 0.03, A = ATLAS.kapi, p = [K(u - 0.45, v + q + e, ust), K(u + 0.45, v + q + e, ust), K(u + 0.45, v + q + e, ust + 2), K(u - 0.45, v + q + e, ust + 2)]; g.dort(p[1], p[0], p[3], p[2], A[0], A[1], A[2], A[3], norm(p[1], p[0], p[3]), sm); if (g.n) { const nn = norm(p[0], p[1], p[2]); g.dort(p[0], p[1], p[2], p[3], A[0], A[1], A[2], A[3], nn, sm); } ekle(u, v, Math.max(w, q) + 0.5); if (kr(s, 39) < 0.5) canak(g, ...K(u + w * 0.5, v, ust + 2.64), sm, 0.55, 0.5); break; }
  const f = guney(kd), ofis = tur === 2 || tur === 4, hedef = tur === 7 ? 0 : ofis ? 2 : Math.min(18, Math.round(nk * (1.2 + kr(s, 34) * 1.6))); let say = 0; for (let v = -b + 1.8; v < b - 1.4; v += 2.9) for (let u = -a + 1.8; u < a - 1.6; u += 2.5) { if (say >= hedef || kr(s, 300 + say * 7 + (u | 0)) < 0.25 || !bosMu(u, v, 1.15)) continue; gunesSu(g, ...K(u, v, ust), f, sm); ekle(u, v, 1.05); say++; }
  if (ofis) for (let k = 0; k < Math.min(16, 3 + a * b / 26); k++) { const u = (kr(s, 330 + k) - 0.5) * a * 1.7, v = (kr(s, 350 + k) - 0.5) * b * 1.7, bg = kr(s, 370 + k) < 0.3; if (!bosMu(u, v, bg ? 1.5 : 0.7)) continue; kutuCiz(g, ...K(u, v, ust + 0.12), bg ? 1.3 : 0.45, bg ? 0.9 : 0.2, bg ? 1.5 : 0.65, kd, sm, bg ? 'menfez' : 'klima', 'metal'); ekle(u, v, bg ? 1.5 : 0.7); }
  for (let k = 0; k < 3; k++) { const u = (kr(s, 390 + k) - 0.5) * a * 1.5, v = (kr(s, 395 + k) - 0.5) * b * 1.5; if (!bosMu(u, v, 0.7)) continue; const p = K(u, v, 0), mv = kr(s, 398 + k); if (mv < 0.5) canak(g, p[0], ust, p[2], sm, 0.5, 0.8); else donelCiz(g, p[0], p[2], [[0.55, ust], [0.55, ust + 1.2], [0.2, ust + 1.45], [0.02, ust + 1.46]], 10, mal(sm, KAT.detay, mv < 0.75 ? [70, 120, 170] : [232, 234, 236]), 'depo'); ekle(u, v, 0.8); }
  for (let k = 0; k < 2; k++) { const u = (k - 0.5) * a * 1.1, v = (kr(s, 400 + k) - 0.5) * b * 1.2; if (bosMu(u, v, 0.6)) { bacaCiz(g, s, k, K(u, v, ust), kd, sm); ekle(u, v, 0.6); } }
  if (nk >= 9 && kr(s, 41) < 0.4) kutuCiz(g, ...K(0, 0, ust + 2.6), 0.07, 0.07, 7, kd, mal(sm, KAT.detay, [190, 70, 60]), 'metal', 'metal');
}
function sanayiCati(g, s, K, a, b, ust, ch, kd, sm, yc) { const nb = Math.min(8, Math.floor(a / 5)); for (let k = 0; k < nb; k++) { const u = ((k + 0.5) / nb - 0.5) * 1.8 * a, p = K(u, 0, ust + ch - 0.1); donelCiz(g, p[0], p[2], [[0.32, p[1]], [0.32, p[1] + 0.35], [0.46, p[1] + 0.6], [0.3, p[1] + 0.85], [0.02, p[1] + 0.9]], 8, mal(sm, KAT.detay, [206, 210, 214]), 'metal'); } if (kr(s, 42) < 0.4 && b > 6) for (let k = 0; k < 3; k++) { const u = (kr(s, 410 + k) - 0.5) * a * 1.5, v = (kr(s, 420 + k) < 0.5 ? 1 : -1) * b * 0.5; kutuCiz(g, ...K(u, v, yc(u, v) - 0.35), 0.9, 0.7, 1.3, kd, sm, 'menfez', 'metal'); } }
/** Dükkân önü tenteleri */
function tenteler(g, P, d, k, y) {
  const { p, q, nn, L, nx } = d, ex = (p[0] - q[0]) / L, ez = (p[1] - q[1]) / L, w = L / nx, A = ATLAS.tente, N = (u, o, yy) => [q[0] + ex * u + nn[0] * o, yy, q[1] + ez * u + nn[2] * o];
  for (let j = 0; j < nx;) { const e = Math.min(nx - j, kr(P.s, 430 + j + k * 7) < 0.4 ? 2 : 1), t = kr(P.s, 450 + j + k * 7); if (t < 0.42) { const u0 = j * w + 0.15, u1 = (j + e) * w - 0.15, der = 1.1 + t * 1.6, ya = y - 0.95, yb = ya - 0.5, m = mal(P.m, KAT.detay, [240, 238, 232], 2 + ((t * 331) % 14 | 0), 120), a = N(u0, der, yb), b = N(u1, der, yb), c = N(u1, 0.03, ya), f = N(u0, 0.03, ya), n = norm(a, b, c); g.dort(a, b, c, f, A[0], A[1], A[0] + (u1 - u0), A[3], n, m); g.dort(b, a, f, c, A[0], A[1], A[0] + (u1 - u0), A[3], [-n[0], -n[1], -n[2]], m, 0.5); g.dort(N(u0, der, yb - 0.24), N(u1, der, yb - 0.24), b, a, A[0], A[1], A[0] + (u1 - u0), A[1] + 0.24, nn, m); } j += e; }
}
/** Balkonlar ve kapalı çıkmalar: gerçek geometri */
function cikmalar(g, P, d, k, y, hk, v0) {
  const { s, aile, ust, m } = P, { p, q, nn, L, nx, of } = d, ex = (p[0] - q[0]) / L, ez = (p[1] - q[1]) / L, w = L / nx, N = (u, o, yy) => [q[0] + ex * u + nn[0] * o, yy, q[1] + ez * u + nn[2] * o], sol = [-ex, 0, -ez], sag = [ex, 0, ez], ters = [-nn[0], 0, -nn[2]], der = P.derin;
  const kutu = (u0, u1, o, a, b, mm, A, v, yon) => { const W = Math.min(u1 - u0, 12.6), us = A[0] + (yon * 1.3) % Math.max(0.01, A[2] - A[0] - W); g.dort(N(u0, o, a), N(u1, o, a), N(u1, o, b), N(u0, o, b), us, v[0], us + W, v[1], nn, mm, 0.92); g.dort(N(u0, 0, a), N(u0, o, a), N(u0, o, b), N(u0, 0, b), us, v[0], us + o, v[1], sol, mm, 0.8); g.dort(N(u1, o, a), N(u1, 0, a), N(u1, 0, b), N(u1, o, b), us, v[0], us + o, v[1], sag, mm, 0.8); };
  if (!(aile in AKSLAR)) {
    // düz cephede kapalı çıkma: üst katlar boyunca süren camlı kutu
    if ((aile !== 'bantli' && aile !== 'seritli') || nx < 4 || kr(s, 43) > 0.6) return; const j = Math.floor((nx - 2) / 2), u0 = j * w + 0.1, u1 = u0 + 2 * w - 0.2, km = mal(m, KAT.kapali), a = y, b = y + ust * hk - 0.15, D2 = ATLAS.duz, dm = mal(m, KAT.detay, [234, 232, 226], 0, 100); kutu(u0, u1, 0.95, a, b, km, [0, 0, 12.8, 0], [v0, v0 + ust * KATY - 0.15 * KATY / hk], 0); g.dort(N(u0, 0.95, b), N(u1, 0.95, b), N(u1, 0, b), N(u0, 0, b), D2[0], D2[1], D2[2], D2[3], YUK, dm, 0.8); g.dort(N(u1, 0.95, a), N(u0, 0.95, a), N(u0, 0, a), N(u1, 0, a), D2[0], D2[1], D2[2], D2[3], ASAGI, dm, 0.45); return;
  }
  const duzen = AKSLAR[aile], KR = { parapet: ['kParapet'], demir: ['kDemir', 'kDemir', 'kParapetDemir', 'kCamasir'], cam: ['kCam'], eski: ['kFerforje', 'kParapetDemir', 'kFerforje', 'kCamasir'] }[aile], pvc = { parapet: 0.2, demir: 0.28, cam: 0.05, eski: 0.36 }[aile], dolap = aile === 'parapet', sl = mal(m, KAT.detay, [236, 234, 228], m.vu, 150), dm = mal(m, KAT.detay, [214, 208, 198], 0, 190), Z = ATLAS.beton;
  for (let j = 0; j < nx;) {
    if (duzen[(of + j) % 4] !== 'B') { j++; continue; } let e = j + 1; while (e < nx && duzen[(of + e) % 4] === 'B') e++; const u0 = j * w + 0.08, u1 = e * w - 0.08; j = e;
    for (let f = 0; f < ust; f++) {
      const yf = y + f * hk, t = kr(s, 500 + f * 13 + j + k * 5), kapali = t < pvc;
      if (kapali) { const vk = ((t * 97) % 4 | 0) * KATY; kutu(u0, u1, der, yf - 0.16, yf + hk - 0.17, mal(m, KAT.kapali, [246, 246, 244]), [0, 0, 12.8, 0], [vk, vk + KATY], f); if (f === ust - 1) g.dort(N(u0, der, yf + hk - 0.17), N(u1, der, yf + hk - 0.17), N(u1, 0, yf + hk - 0.17), N(u0, 0, yf + hk - 0.17), Z[0], Z[1], Z[2], Z[3], YUK, dm, 0.85); }
      else {
        const A = ATLAS[KR[(t * 41 | 0) % KR.length]], a = yf - 0.2, b = yf + 1.03, v = [A[1], A[3]], W = Math.min(der, 3), us = A[0] + (f * 2.1) % 8; kutu(u0, u1, der, a, b, sl, A, v, f + j); const o = der - 0.07; g.dort(N(u0 + 0.06, o, yf), N(u0 + 0.06, 0, yf), N(u0 + 0.06, 0, b), N(u0 + 0.06, o, b), us, A[1] + 0.2, us + W, A[3], sag, sl, 0.6, 0.85); g.dort(N(u1 - 0.06, 0, yf), N(u1 - 0.06, o, yf), N(u1 - 0.06, o, b), N(u1 - 0.06, 0, b), us, A[1] + 0.2, us + W, A[3], sol, sl, 0.6, 0.85);
        g.dort(N(u0, der, yf + 0.01), N(u1, der, yf + 0.01), N(u1, 0, yf + 0.01), N(u0, 0, yf + 0.01), Z[0], Z[1], Z[2], Z[3], YUK, dm, 0.72, 0.45); if (dolap) g.ayrinti(2, () => { const ku = (x0, x1, o0, o1) => g.dort(N(x0, o1, b), N(x1, o1, b), N(x1, o0, b), N(x0, o0, b), Z[0], Z[1], Z[2], Z[1] + 0.12, YUK, sl); ku(u0, u1, der - 0.13, der); });
        const h2 = kr(s, 560 + f * 3 + j); if (h2 < 0.13 && aile !== 'cam') { const pp = N(u0 + 0.5, der - 0.1, yf + 0.95); canak(g, pp[0], pp[1], pp[2], sl, 0.4, 0.42); } else if (h2 > 0.9) { const pp = N(u1 - 0.7, 0.25, yf); kutuCiz(g, pp[0], yf + 0.1, pp[2], 0.43, 0.17, 0.62, Math.atan2(ez, ex), sl, 'klima', 'metal'); }
      }
      g.dort(N(u1, der, yf - (kapali ? 0.16 : 0.2)), N(u0, der, yf - (kapali ? 0.16 : 0.2)), N(u0, 0, yf - (kapali ? 0.16 : 0.2)), N(u1, 0, yf - (kapali ? 0.16 : 0.2)), Z[0], Z[1], Z[2], Z[3], ASAGI, dm, 0.55, 0.4);
    }
    // en üst balkonun saçağı
    if (aile !== 'eski') { const yt = y + ust * hk - 0.16, t2 = 0.12; { g.dort(N(u0 - 0.1, der + 0.1, yt), N(u1 + 0.1, der + 0.1, yt), N(u1 + 0.1, der + 0.1, yt + t2), N(u0 - 0.1, der + 0.1, yt + t2), 8, 8.6, 9, 8.72, nn, sl); g.dort(N(u0 - 0.1, der + 0.1, yt + t2), N(u1 + 0.1, der + 0.1, yt + t2), N(u1 + 0.1, 0, yt + t2), N(u0 - 0.1, 0, yt + t2), Z[0], Z[1], Z[2], Z[3], YUK, dm); g.dort(N(u1 + 0.1, der + 0.1, yt), N(u0 - 0.1, der + 0.1, yt), N(u0 - 0.1, 0, yt), N(u1 + 0.1, 0, yt), Z[0], Z[1], Z[2], Z[3], ASAGI, dm, 0.5); g.dort(N(u0 - 0.1, 0, yt), N(u0 - 0.1, der + 0.1, yt), N(u0 - 0.1, der + 0.1, yt + t2), N(u0 - 0.1, 0, yt + t2), 8, 8.6, 9, 8.72, sol, sl); g.dort(N(u1 + 0.1, der + 0.1, yt), N(u1 + 0.1, 0, yt), N(u1 + 0.1, 0, yt + t2), N(u1 + 0.1, der + 0.1, yt + t2), 8, 8.6, 9, 8.72, sag, sl); } }
  }
}
function donelCiz(g, x, z, prof, n, m, parcaAd = null) {  // [yarıçap, y] profili
  const A = parcaAd && ATLAS[parcaAd], y0 = prof[0][1]; for (let j = 0; j < prof.length - 1; j++) { const [r0, ya] = prof[j], [r1, yb] = prof[j + 1], L = Math.hypot(r1 - r0, yb - ya) || 1, ny = (r0 - r1) / L, nr = (yb - ya) / L, b0 = g.n, R = Math.max(r0, r1), tur = Math.max(1, Math.round(R * 6.2832 / 6.4)) * 6.4;
    for (let i = 0; i <= n; i++) { const t = i / n, a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), u = A ? A[0] + (A[2] - A[0]) * Math.abs(1 - 2 * t) : -t * tur, v0 = A ? A[1] : ya - y0, v1 = A ? A[3] : ya - y0 + L; g.nokta(x + c * r0, ya, z + s * r0, u, v0, c * nr, ny, s * nr, m); g.nokta(x + c * r1, yb, z + s * r1, u, v1, c * nr, ny, s * nr, m); }
    for (let i = 0; i < n; i++) { const q = b0 + i * 2; g.ucgen(q, q + 1, q + 2); g.ucgen(q + 2, q + 1, q + 3); } }
}
function cami(g, m, ox, oz, taban, ince) {
  const X = m.x - ox, Z = m.z - oz, s = Math.abs(m.x * 13 + m.z * 7) | 0, kn = Math.sqrt(m.a), id = s & 255; let y0 = 1e9; for (const p of m.n) y0 = Math.min(y0, Y(p[0] + m.x, p[1] + m.z)); y0 -= taban + 0.3;
  const kucuk = m.a < 110, h = Math.min(13, Math.max(4.2, 3 + kn * 0.27)), tasR = kr(s, 1) < 0.65 ? [232, 221, 198] : [244, 240, 230], M0 = (kat, r, yas = 90) => ({ r, kat, id, vu: 0, yas }), tm = M0(KAT.tas, tasR), dm = M0(KAT.cami, tasR), ku = M0(KAT.kursun, [158, 166, 174], 150), al = M0(KAT.detay, [226, 178, 70], 0), n = m.n.map(p => [p[0] + X, p[1] + Z]), M = n.length, sira = Math.max(1, Math.round(h / 6.1)), altin = (x, z, prof) => donelCiz(g, x, z, prof, 4, al, 'metal');
  for (let k = 0; k < M; k++) { const p = n[k], q = n[(k + 1) % M], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.1) continue; const dar = L < 2.2, nx = Math.max(1, Math.round(L / AKS)); g.dort([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y0 + h, p[1]], [q[0], y0 + h, q[1]], 0, 0, dar ? L : nx * AKS, dar ? h : sira * 6.1, [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L], dar ? tm : dm, 0.5, 1); }
  duzYuz(g, n, y0 + h, ku);
  if (ince) { const d = iceCek(n, -0.3); if (d) for (let k = 0; k < M; k++) { const p = d[k], q = d[(k + 1) % M], a = n[k], b = n[(k + 1) % M], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.4) continue; const nn = [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L]; g.dort([q[0], y0 + h - 0.1, q[1]], [p[0], y0 + h - 0.1, p[1]], [p[0], y0 + h + 0.22, p[1]], [q[0], y0 + h + 0.22, q[1]], 0, 0.1, L, 0.4, nn, tm); g.dort([b[0], y0 + h + 0.22, b[1]], [q[0], y0 + h + 0.22, q[1]], [p[0], y0 + h + 0.22, p[1]], [a[0], y0 + h + 0.22, a[1]], 0, 0.1, 0.3, 0.1 + L, YUK, tm); g.dort([p[0], y0 + h - 0.1, p[1]], [q[0], y0 + h - 0.1, q[1]], [b[0], y0 + h - 0.1, b[1]], [a[0], y0 + h - 0.1, a[1]], 0, 0.1, L, 0.4, ASAGI, tm, 0.5); } }
  // en geniş boşluğun merkezi: kenarlardan en uzak iç nokta
  let en = [X, Z, 0]; const ic = (x, z) => icinde(x, z, n);
  const uzk = (x, z) => { let d = 1e9; for (let i = 0; i < M; i++) { const a = n[i], b = n[(i + 1) % M], ux = b[0] - a[0], uz = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - a[0] - ux * q, z - a[1] - uz * q)); } return d; };
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = X + i * kn * 0.11, z = Z + j * kn * 0.11; if (ic(x, z)) { const d = uzk(x, z); if (d > en[2]) en = [x, z, d]; } }
  const R = Math.min(13, en[2] * 0.86); if (R < 1.6) return;
  const kub = (x, z, r, y, dl) => { donelCiz(g, x, z, [[r * 1.04, y], [r * 1.04, y + r * 0.34]], dl, r > 3 ? { ...dm } : tm); const q = [], hal = ince ? 7 : 4; for (let i = 0; i <= hal; i++) { const a = i / hal * Math.PI / 2; q.push([r * Math.cos(a) + 0.02, y + r * 0.34 + r * 0.86 * Math.sin(a)]); } donelCiz(g, x, z, q, dl, ku); if (ince) donelCiz(g, x, z, [[r * 1.04, y + r * 0.34], [r * 1.1, y + r * 0.36], [r * 1.1, y + r * 0.4], [r * 0.99, y + r * 0.42]], dl, tm); altin(x, z, [[0.16, y + r * 1.18], [0.22, y + r * 1.28], [0.03, y + r * 1.28 + 1.4]]); };
  if (!kucuk && kr(s, 2) < 0.86) kub(en[0], en[1], R, y0 + h, ince ? 28 : 12); else { const c0 = y0 + h, km = M0(KAT.kiremit, KIREMIT[s % KIREMIT.length], 140); for (let k = 0; k < M; k++) { const p = n[k], q = n[(k + 1) % M]; egimYuz(g, [[q[0], c0, q[1]], [p[0], c0, p[1]], [en[0], c0 + R * 0.7, en[1]]], km); } }
  if (m.a > 420 && ince) { const K = [[1, 1], [1, -1], [-1, 1], [-1, -1]]; for (const [a, b] of K) { const x = en[0] + a * R * 1.05, z = en[1] + b * R * 1.05; if (ic(x, z) && uzk(x, z) > R * 0.2) kub(x, z, R * 0.24, y0 + h, 12); } }
  if (m.a < 70) return;
  // minare: tabanın en uzak köşesinde
  const kos = n.map(p => [p, Math.hypot(p[0] - en[0], p[1] - en[1])]).sort((a, b) => b[1] - a[1]), mh = Math.min(52, 17 + kn * 0.85 + kr(s, 4) * 6), adet = m.a > 520 && kr(s, 5) < 0.6 ? 2 : 1, yer = [kos[0][0]];
  if (adet === 2) { const q = kos.find(k => { const d = Math.hypot(k[0][0] - yer[0][0], k[0][1] - yer[0][1]); return d > kn * 0.6; }); if (q) yer.push(q[0]); }
  for (const p of yer) { const ux = en[0] - p[0], uz = en[1] - p[1], L = Math.hypot(ux, uz) || 1, x = p[0] + ux / L * 1.4, z = p[1] + uz / L * 1.4, r = Math.min(1.7, 0.9 + mh * 0.013), se = mh > 34 ? [0.52, 0.68] : [0.66], prof = [[r * 1.35, y0], [r * 1.35, y0 + h * 0.9], [r, y0 + h * 1.15]]; for (const f of se) prof.push([r, y0 + mh * f - 1.2], [r * 1.75, y0 + mh * f], [r * 1.75, y0 + mh * f + 1.1], [r * 0.86, y0 + mh * f + 1.15]); prof.push([r * 0.84, y0 + mh * 0.84]); donelCiz(g, x, z, prof, ince ? 16 : 6, tm); donelCiz(g, x, z, [[r * 1.05, y0 + mh * 0.84], [0.05, y0 + mh]], ince ? 16 : 6, ku); if (ince) altin(x, z, [[0.12, y0 + mh - 0.1], [0.14, y0 + mh + 0.5], [0.02, y0 + mh + 1.5]]); }
}

// 4 km'den uzak için: küçük binalar atılır, kalanlar tek kutu olur
function binaUzak(g, i, ox, oz, taban, enaz = 105) {
  const a = D.kutu[i * 5 + 2] / 10, b = D.kutu[i * 5 + 3] / 10; if (D.kaynak[i] === 2 && enaz > 100 || a * b < enaz || a < 4 || b < 4) return;
  const P = plan(i), { m, s, h, tur, aile } = P, x = D.kutu[i * 5] / 10 + D.mer[i * 2] / 10, z = D.kutu[i * 5 + 1] / 10 + D.mer[i * 2 + 1] / 10, k = D.cati[i], kirma = k === 1 || k === 2, dol = Math.min(1, Math.sqrt(Math.max(0.35, D.alan[i] / (a * b)))), kat = KAT[aile in AKSLAR ? aile + 'U' : aile];
  const cm = kirma ? mal(m, P.eskiCati ? KAT.kiremitEski : KAT.kiremit, P.kir, 0, 150) : k === 3 ? mal(m, KAT.sac, sec(SAC, s, 9), 0, 140) : mal(m, KAT.membran, tonla(sec(DAM, s, 12), 0.94 + kr(s, 29) * 0.16), 0, 200);
  kutuUzak(g, x - ox, Y(x, z) - taban - 0.5, z - oz, a / 2 * dol, b / 2 * dol, h + 0.5 + (kirma ? 1.2 : 0), D.kutu[i * 5 + 4] / 10000, mal(m, kat), cm, tur === 3 ? 0 : Math.max(1, P.nk) * KATY);
}
function kutuUzak(g, x, y, z, a, b, h, don, m, cm, vb) {
  const c = Math.cos(don), s = Math.sin(don), K = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [x + p * c - q * s, z + p * s + q * c]);
  for (let i = 0; i < 4; i++) { const p = K[i], q = K[(i + 1) % 4], L = i % 2 ? 2 * b : 2 * a, u = Math.max(1, Math.round(L / AKS)) * AKS, n = [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L]; g.dort([q[0], y, q[1]], [p[0], y, p[1]], [p[0], y + h, p[1]], [q[0], y + h, q[1]], 0, vb ? 0 : DY - h, u, vb || DY, n, m, 0.6, 1); }
  g.dort([K[3][0], y + h, K[3][1]], [K[2][0], y + h, K[2][1]], [K[1][0], y + h, K[1][1]], [K[0][0], y + h, K[0][1]], 0, 0, 2 * a, 2 * b, YUK, cm);
}

/** Hafif düzeyler: bütün binaların kutusu tek ağda. Hücre 500 m'lik parçadır; içinde büyükten küçüğe üç dilim (400 ve 200 m² sınırı) vardır, uzaklaştıkça küçükler çizilmez (hafif-dunya.js, kutuAg) */
function kutular() {
  const M = D.meta, L = [], no = [], dilim = [], kutu = []; let vs = 0, is_ = 0;
  M.parcalar.forEach(([pi, pj, bas, adet], n) => {
    const ox = M.x0 + (pi + 0.5) * M.PARCA, oz = M.z0 + (pj + 0.5) * M.PARCA, taban = Math.round(Y(ox, oz)), g = new Kap(), s = []; for (let d = 0; d < 3; d++) { const b = g.ni; for (let i = bas; i < bas + adet; i++) { if (haric.has(M.kimlik[i])) continue; const a = D.kutu[i * 5 + 2] * D.kutu[i * 5 + 3] / 100; if ((a >= 400 ? 0 : a >= 200 ? 1 : 2) === d) binaUzak(g, i, ox, oz, taban, 25); } if (!d) for (const c of camiParca.get(pi + ',' + pj) || []) cami(g, c, ox, oz, taban, false); s.push(b, g.ni - b); }
    if (!g.n) return; const q = g.bitir(); s[5] += q.i.length - g.ni; for (let d = 0; d < 6; d += 2) s[d] += is_; L.push({ ...q, ox, oy: taban, oz, vs }); no.push(n); dilim.push(...s); vs += q.p.length / 4; is_ += q.i.length;
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let a = 0; a < q.p.length; a += 4) { const X = q.p[a], Yy = q.p[a + 1], Z = q.p[a + 2]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Yy < y0) y0 = Yy; if (Yy > y1) y1 = Yy; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z; } kutu.push(ox + x0 / B, taban + y0 / B, oz + z0 / B, ox + x1 / B, taban + y1 / B, oz + z1 / B);
  });
  const orta = [0, 1, 2].map(e => { let a = 1e9, b = -1e9; for (let i = e; i < kutu.length; i += 6) { a = Math.min(a, kutu[i]); b = Math.max(b, kutu[i + 3]); } return [(a + b) / 2, (b - a) / 2 / 32000]; }), R = { p: new Int16Array(vs * 4), nr: new Int8Array(vs * 4), u: new Int16Array(vs * 2), c: new Uint8Array(vs * 4), k: new Uint8Array(vs * 4), i: new Uint32Array(is_), no: Int32Array.from(no), dilim: Int32Array.from(dilim), kutu: Float32Array.from(kutu), orta: orta.map(o => o[0]), olcek: orta.map(o => o[1]) }; let o = 0;
  for (const g of L) { const n = g.p.length / 4, v = g.vs, T = [g.ox, g.oy, g.oz]; for (let a = 0; a < n; a++) for (let e = 0; e < 3; e++) R.p[(v + a) * 4 + e] = Math.round((T[e] + g.p[a * 4 + e] / B - R.orta[e]) / R.olcek[e]); R.nr.set(g.nr, v * 4); R.u.set(g.u, v * 2); R.c.set(g.c, v * 4); R.k.set(g.k, v * 4); for (let a = 0; a < g.i.length; a++) R.i[o + a] = g.i[a] + v; o += g.i.length; } return R;
}
// Parçanın üçgenleri kare hücrelere ve baktıkları yöne göre kümelenir (kume.js): ekranda görünmeyecek olanlar çizilmesin diye
const HUCRE = { ince: 4, kaba: 2 };
function kumelen(g, tur) {
  if (tur === 'uzak') return g;   // uzak kutular 1,5 km'lik karo birleşince kümelenir
  const n = HUCRE[tur], w = D.meta.PARCA / n, y = n / 2, q = (v, c) => Math.max(0, Math.min(y - 1, Math.floor(v / w + y - c * y))) + c * y;   // c: binanın çeyreği (k[1] içindeki bitler; cephe.js uzaktaki çeyreğin küçük parçalarını çizmez)
  // birleşik uzak ağda konum birimi iki katıdır (sehir.js); küme yönleri yuvarlanmış konumlardan bulunsun diye burada yuvarlanır
  if (tur === 'kaba') for (let i = 0; i < g.p.length; i++) g.p[i] -= g.p[i] % 2;
  const { i, k, h } = kumele({ p: g.p, olcek: 1 / B, i: g.i, hucreSay: n * n, hucre: (x, z, t) => { const b = g.k[g.i[t * 3] * 4 + 1]; return q(z, b >> 5 & 1) * n + q(x, b >> 4 & 1); }, orta: h => [(h % n < y ? -0.25 : 0.25) * D.meta.PARCA, 0, (h < n * y ? -0.25 : 0.25) * D.meta.PARCA], sinif: a => g.k[a * 4 + 1] >> 6 === 2 }); g.i = i; g.kume = k; g.hucre = h; return dizili(g);
}
/** Köşeler kümelerin sırasına dizilir (koseDiz): ekran kartı komşu üçgenlerin köşelerini bellekte yan yana bulur */
function dizili(g) { [g.p, g.nr, g.u, g.c, g.k] = koseDiz(g.i, [g.p, 4], [g.nr, 4], [g.u, 2], [g.c, 4], [g.k, 4]); return g; }
const KAROK = 3;
/** 3 x 3 parçayı 4 cm birimli tek ağda birleştirir; hücreler parça parça kalır ki ayrıntılısı çizilen parça karodan çıkarılabilsin */
function birlestir(l, uzak) {
  const v = l.reduce((t, g) => t + g.p.length / 4, 0), ix = l.reduce((t, g) => t + g.i.length, 0), R = { p: new Int16Array(v * 4), nr: new Int8Array(v * 4), u: new Int16Array(v * 2), c: new Uint8Array(v * 4), k: new Uint8Array(v * 4), i: new Uint32Array(ix), parca: [] };
  const ort = e => Math.round(l.reduce((t, g) => t + g[e], 0) / l.length), x = R.x = ort('ox'), y = R.y = ort('oy'), z = R.z = ort('oz'), K = [], H = []; let a = 0, b = 0, ks = 0, hs = 0;
  for (const g of l) {
    const n = g.p.length / 4, dx = (g.ox - x) * 25, dy = (g.oy - y) * 25, dz = (g.oz - z) * 25; for (let i = 0; i < n; i++) { R.p[(a + i) * 4] = g.p[i * 4] * 0.5 + dx; R.p[(a + i) * 4 + 1] = g.p[i * 4 + 1] * 0.5 + dy; R.p[(a + i) * 4 + 2] = g.p[i * 4 + 2] * 0.5 + dz; }
    R.nr.set(g.nr, a * 4); R.u.set(g.u, a * 2); R.c.set(g.c, a * 4); R.k.set(g.k, a * 4); for (let i = 0; i < g.i.length; i++) R.i[b + i] = g.i[i] + a;
    if (!uzak) { const q = kaydir({ k: g.kume, h: g.hucre }, g.ox, g.oy, g.oz, b, ks); K.push(q.k); H.push(q.h); R.parca.push({ no: g.no, x: g.ox, y: g.oy, z: g.oz, bas: hs, adet: q.h.length / HS }); ks += q.k.length / KS; hs += q.h.length / HS; } a += n; b += g.i.length;
  }
  const dizi = L => { const t = new Float32Array(L.reduce((n, q) => n + q.length, 0)); let o = 0; for (const q of L) { t.set(q, o); o += q.length; } return t; };
  if (uzak) { const q = kumele({ p: R.p, olcek: 0.04, i: R.i }), w = kaydir(q, x, y, z); R.i = q.i; R.kume = w.k; R.hucre = w.h; dizili(R); } else { R.kume = dizi(K); R.hucre = dizi(H); } return R;
}
function karolar(s, uzak) {
  const uz = new Map(uzak.map(g => [g.no, g])), kume = new Map(); for (const g of s) { const k = Math.floor(g.pi / KAROK) + ',' + Math.floor(g.pj / KAROK); if (!kume.has(k)) kume.set(k, []); kume.get(k).push(g); }
  return [...kume.values()].map(l => { const u = l.map(g => uz.get(g.no)).filter(Boolean); return { ...birlestir(l, false), uzak: u.length ? birlestir(u, true) : null }; });
}
/** Ufuk elemesinin örtücüleri: bina tabanı ve duvar tepesi. t: [merkez x, z, yarıçap, tepe, ilk köşe, köşe sayısı] * bina, n: köşeler [x, z] */
function ufukVeri() {
  const t = [], n = []; for (let i = 0; i < D.yuk.length; i++) {
    const h = D.yuk[i] / 10; if (h < 4 || haric.has(D.meta.kimlik[i])) continue; const X = D.mer[i * 2] / 10, Z = D.mer[i * 2 + 1] / 10; let l = [], y = 1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let k = D.bas[i]; k < D.bas[i + 1]; k++) l.push([D.kos[k * 2] / 10 + X, D.kos[k * 2 + 1] / 10 + Z]); for (const p of l) y = Math.min(y, Y(p[0], p[1]));
    const P = plan(i); if (P.dukkan && P.ust >= 2 && kr(P.s, 23) < 0.5 && !(l = iceCek(l, 1.1))) continue;   // dükkânı geri çekik binada köşenin altından öte görünür
    for (const p of l) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; let r = 0; for (const p of l) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz));
    t.push(cx, cz, r, y + h - 0.1, n.length / 2, l.length); for (const p of l) n.push(p[0], p[1]);
  } return { t: Float32Array.from(t), n: Float32Array.from(n) };
}
function parcaUret(pi, pj, bas, adet, ince, uzak) {
  const m = D.meta, ox = m.x0 + (pi + 0.5) * m.PARCA, oz = m.z0 + (pj + 0.5) * m.PARCA, taban = Math.round(Y(ox, oz)), g = new Kap();
  for (let i = bas; i < bas + adet; i++) if (!haric.has(m.kimlik[i])) uzak ? binaUzak(g, i, ox, oz, taban) : bina(g, i, ox, oz, taban, ince);
  for (const c of camiParca.get(pi + ',' + pj) || []) if (!uzak || c.a > 140) cami(g, c, ox, oz, taban, ince);
  if (!g.n) return null;
  return kumelen({ ...g.bitir(), ox, oy: taban, oz, pi, pj }, ince ? 'ince' : uzak ? 'uzak' : 'kaba');
}

// ---------- yollar: 1 km'lik parçalarda şerit ----------
// Köşe: serit = [enine u, boyuna v, yarı en w, kat]; kavsak = [sol kavşak ağzı, sağ kavşak ağzı, yaya geçidi, -]: 600 m eksi uzaklık, 4 cm birimli Int16 (0 = yakında yok, 15000'den büyük = ağzın içi)
// Gidiş yönünün sağı eksi u'dur. Kat: 0-10 yol sınıfı (+0,25 iki yönlü, +0,12 kent içi), 11-12 ray, 13 köprü yanı, 14 kaldırım (+en/10), 15 şantiye yolu, 16 dolgu şevi (uzakyol.js),
// 17 toprak banket (+en/10), 18 çelik korkuluk, 19 beton bariyer, 20 kır refüjü, 21 kavşak köşesi, 22 kent refüjü (+0,25 raylı)
function yollar() {
  const PARCA = 1000, kaplar = new Map(), cizgiler = [], tramlar = [], UZAK = 600, H = 48, KW = [2.6, 3.6, 3.2, 2.4, 1.7];
  const kara = (x, z) => Math.floor(x / H) * 8192 + Math.floor(z / H), koy = (m, k, d) => { const l = m.get(k); l ? l.push(d) : m.set(k, [d]); };
  // yapılaşma: 48 m'lik karede bina sayısı; çevredeki dokuz karede 5 bina varsa kent içi
  const sik = new Map(); for (let i = 0; i < D.yuk.length; i++) { const k = kara(D.mer[i * 2] / 10, D.mer[i * 2 + 1] / 10); sik.set(k, (sik.get(k) || 0) + 1); }
  const kentte = (x, z) => { let t = 0; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) t += sik.get(kara(x + a * H, z + c * H)) || 0; return t >= 5; };
  const oku = P => { const l = []; for (let i = 0; i < P.sinif.length; i++) { let x = P.ilk[i * 2], z = P.ilk[i * 2 + 1]; const n = []; for (let k = P.bas[i]; k < P.bas[i + 1]; k++) { x += P.fark[k * 2]; z += P.fark[k * 2 + 1]; n.push([x / 10, z / 10, P.yk[k] / 10, 0, x * 262144 + z]); } if (n.length < 2) continue; for (let k = 1; k < n.length; k++) n[k][3] = n[k - 1][3] + Math.hypot(n[k][0] - n[k - 1][0], n[k][1] - n[k - 1][1]); l.push({ s: P.sinif[i], gen: P.gen[i] / 4, w: P.gen[i] / 8, tek: !!(P.bayrak[i] & 1), kopru: !!(P.bayrak[i] & 2), n, L: n.at(-1)[3], no: l.length, sol: [], sag: [], gec: [] }); } return l; };
  /* yolYok: [x, z, yarıçap] dairenin içindeki köprü; [x, z, pay, x2, z2] iki ucu bu noktalarda olan yol (yapının kendi meydanı ya da otoparkı altında kalan) */ const Yl = oku(YOL).filter(y => !yolYok.some(c => c.length > 3 ? Math.hypot(y.n[0][0] - c[0], y.n[0][1] - c[1]) < c[2] && Math.hypot(y.n.at(-1)[0] - c[3], y.n.at(-1)[1] - c[4]) < c[2] : y.kopru && y.n.every(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < c[2]))), Rl = oku(RAY); for (const y of Yl) if (y.s <= 3) cizgiler.push({ s: y.s, gen: y.gen, tek: y.tek, n: Float32Array.from(y.n.flatMap(p => [p[0], p[2], p[1]])) }); for (const y of Rl) if (y.s === 1) tramlar.push(Float32Array.from(y.n.flatMap(p => [p[0], p[2], p[1]])));
  const kaldir = s => s === 11 ? 0.15 : 0.32 - s * 0.018;
  asfalt = { yol: Yl.filter(y => y.s < 8 && !y.kopru), kose: [] };

  // ---- kavşaklar: çizgiler nerede kesilecek, yaya geçidi nereye konacak ----
  const dugum = new Map(), parca = new Map(), birim = (a, c) => { const x = c[0] - a[0], z = c[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  for (const y of Yl) { if (y.s <= 6) y.n.forEach((p, k) => koy(dugum, p[4], [y, k])); if (y.s <= 6) for (let k = 1; k < y.n.length; k++) { const a = y.n[k - 1], c = y.n[k], m = Math.max(1, Math.ceil((c[3] - a[3]) / 20)); for (let t = 0; t < m; t++) { const kk = kara(a[0] + (c[0] - a[0]) * (t + 0.5) / m, a[1] + (c[1] - a[1]) * (t + 0.5) / m); koy(parca, kk, [y, k]); } } }
  const rayKare = new Map(); for (const y of Rl) for (let k = 1; k < y.n.length; k++) { const a = y.n[k - 1], c = y.n[k], m = Math.max(1, Math.ceil((c[3] - a[3]) / 20)); for (let t = 0; t < m; t++) koy(rayKare, kara(a[0] + (c[0] - a[0]) * (t + 0.5) / m, a[1] + (c[1] - a[1]) * (t + 0.5) / m), [y, k]); }
  /** düğümden çıkan kollar: { y, d: yön, k: düğüm sırası, i: +1 / -1 } ; yön, 8 m ötedeki noktaya göre */
  const kollar = no => { const l = []; for (const [y, k] of dugum.get(no) || []) for (const i of [-1, 1]) { let j = k + i; if (j < 0 || j >= y.n.length) continue; while (j + i >= 0 && j + i < y.n.length && Math.abs(y.n[j][3] - y.n[k][3]) < 8) j += i; l.push({ y, k, i, d: birim(y.n[k], y.n[j]), boy: Math.abs(y.n[j][3] - y.n[k][3]) }); } return l; };
  for (const y of Yl) {
    if (y.s > 3 && y.s !== 6) continue; const son = y.n.length - 1;
    y.n.forEach((p, k) => {
      const l = dugum.get(p[4]); if (l.length < 2) return; const t = birim(y.n[Math.max(0, k - 1)], y.n[Math.min(son, k + 1)]);
      for (const o of kollar(p[4])) {
        if (o.y === y && o.k === k || y.s <= 2 && o.y.s === 5) continue; const sn = t[0] * o.d[1] - t[1] * o.d[0], cs = t[0] * o.d[0] + t[1] * o.d[1]; if ((k === 0 && cs < -0.86) || (k === son && cs > 0.86)) { (k ? (y.arka ||= []) : (y.on ||= [])).push(o); continue; }
        if (Math.abs(sn) < 0.12) continue; const r = Math.min(45, (o.y.w + y.w * Math.abs(cs)) / Math.abs(sn)); (sn > 0 ? y.sag : y.sol).push([p[3], r]); if (y.s <= 3 && o.y.s <= 3 && Math.abs(sn) > 0.72 && kentte(p[0], p[1])) y.gec.push([p[3], r + 0.6]);
      }
    });
  }
  // yol çizgisi başka bir çizgiyle sürüyorsa onun ucundaki kavşak da sayılır
  for (const y of Yl) for (const [uc, l] of [[0, y.on], [1, y.arka]]) for (const o of l || []) { if (o.y.s > 6 || o.y.asil) continue; const ters = uc ? o.i < 0 : o.i > 0, s0 = o.y.n[o.k][3]; for (const [ad, kaynak] of [['sol', ters ? 'sag' : 'sol'], ['sag', ters ? 'sol' : 'sag'], ['gec', 'gec']]) for (const j of o.y[kaynak]) { if (j[2]) continue; const d = (j[0] - s0) * o.i; if (d > 0 && d < 70) y[ad].push([uc ? y.L + d : -d, j[1], 1]); } }
  for (const y of Yl) { // birbirine yakın geçitli kavşaklar tek kavşak sayılır: arada geçit çizilmez
    const g = y.gec.sort((a, c) => a[0] - c[0]), t = []; for (const [s, r] of g) { const a = t.at(-1); if (a && s - r - a[1] < 26) { a[1] = Math.max(a[1], s + r); a[0] = Math.min(a[0], s - r); } else t.push([s - r, s + r]); } y.gec = t.map(([a, c]) => [(a + c) / 2, (c - a) / 2]); for (const ad of ['sol', 'sag']) y[ad].sort((a, c) => a[0] - c[0]);
  }
  const uzaklik = (l, s) => { let d = UZAK; for (const [a, r] of l) d = Math.min(d, Math.abs(s - a) - r); return Math.max(-UZAK, d); };

  // ---- ağ kurma ----
  const kap = (x, z, cizgili = '') => { const pa = Math.floor((x + 8000) / PARCA) + ',' + Math.floor((z + 18000) / PARCA) + cizgili; let K = kaplar.get(pa); if (!K) kaplar.set(pa, K = { p: [], b: [], k: cizgili ? [] : null, i: [], a: [], n: 0 }); return K; }; // k yalnız çizgili yollarda bulunur; a: alttaki yüzeyler; yoldan sonra çizilir ki yolun altında kalan yeri boyanmasın
  const nok = (K, x, y, z, u, v, w, kat, gec = UZAK, sl = UZAK, sg = UZAK) => { K.p.push(x, y, z); K.b.push(u, v, w, kat); K.k?.push(Math.round((UZAK - sl) * 25), Math.round((UZAK - sg) * 25), Math.round((UZAK - gec) * 25), 0); return K.n++; };
  /** Yan yana iki kenar çizgisinden şerit: her kesit [xA, yA, zA, uA, xC, yC, zC, uC, v, w, kat, gec, sl, sg] ya da boşluk için null */
  const seritKur = (K, l, dizi) => { let on = -1; for (const c of l) { if (!c) { on = -1; continue; } const m = nok(K, c[0], c[1], c[2], c[3], c[8], c[9], c[10], c[11], c[12], c[13]); nok(K, c[4], c[5], c[6], c[7], c[8], c[9], c[10], c[11], c[12], c[13]); if (on >= 0) dizi.push(on, m, on + 1, on + 1, m, m + 1); on = m; } };
  /** Çizgiyi kesitlere böler: düğümler, kavşak kırılmaları ve arazinin kıvrıldığı yerler. Kesit: { x, z, h, v, tx, tz (sağa dik, gönyeli) } */
  const kesitler = (y, W, enCok = 1e9) => {
    let n = y.n; const son = n.length - 1;
    if (y.s >= 4 && y.s !== 6 && n.length > 2 && !n.some(p => p[2] > 0)) { const kal = new Uint8Array(n.length); kal[0] = kal[son] = 1; const yig = [[0, son]]; while (yig.length) { const [a, c] = yig.pop(); let e = 0.12, m = -1; const d = birim(n[a], n[c]); for (let k = a + 1; k < c; k++) { const q = Math.hypot(n[k][0] - n[a][0], n[k][1] - n[a][1]) < 1e-6 ? 0 : Math.abs((n[k][0] - n[a][0]) * d[1] - (n[k][1] - n[a][1]) * d[0]); if (q > e) { e = q; m = k; } } if (m > 0) { kal[m] = 1; yig.push([a, m], [m, c]); } } n = n.filter((_, k) => kal[k]); }
    const ek = []; for (const l of [y.sol, y.sag, y.gec]) for (let i = 1; i < l.length; i++) { const [a, r] = l[i - 1], [c, q] = l[i], s = (a + c + r - q) / 2; if (s > a + 0.5 && s < c - 0.5) ek.push(s); } ek.sort((a, c) => a - c);
    const q = [], ara = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t, a[3] + (c[3] - a[3]) * t]; let e = 0;
    const bol = (a, c, d) => { const l = c[3] - a[3]; if (d < 6 && l > 5) { let kot = l > enCok; for (const u of kot ? [] : [-W, 0, W]) { const dx = -(c[1] - a[1]) / l * u, dz = (c[0] - a[0]) / l * u, y0 = Y(a[0] + dx, a[1] + dz), y1 = Y(c[0] + dx, c[1] + dz); for (const t of [0.25, 0.5, 0.75]) if (Math.abs(Y(a[0] + (c[0] - a[0]) * t + dx, a[1] + (c[1] - a[1]) * t + dz) - y0 - (y1 - y0) * t) > 0.035) { kot = true; break; } if (kot) break; } if (kot) { const m = ara(a, c, 0.5); bol(a, m, d + 1); bol(m, c, d + 1); return; } } q.push(c); };
    q.push(n[0]); for (let k = 1; k < n.length; k++) { let a = n[k - 1]; const c = n[k]; while (e < ek.length && ek[e] <= a[3] + 0.4) e++; while (e < ek.length && ek[e] < c[3] - 0.4) { const m = ara(a, c, (ek[e] - a[3]) / (c[3] - a[3])); bol(a, m, 0); a = m; e++; } bol(a, c, 0); }
    // iki yolun dirsekle birleştiği uçta dış köşe açık kalmasın: ucu biraz uzat
    if (y.s <= 5) for (const [i, j] of [[0, 1], [q.length - 1, q.length - 2]]) { const kl = kollar(i ? y.n[son][4] : y.n[0][4]).filter(o => o.y !== y); if (kl.length !== 1) continue; const d = birim(q[j], q[i]), cs = d[0] * kl[0].d[0] + d[1] * kl[0].d[1]; if (cs < 0.975 && cs > -0.4) { const u = y.w * Math.tan(Math.acos(cs) / 2); q[i] = [q[i][0] + d[0] * u, q[i][1] + d[1] * u, q[i][2], q[i][3] + (i ? u : -u)]; } }
    return q.map((b, k) => { const a = q[Math.max(0, k - 1)], c = q[Math.min(q.length - 1, k + 1)]; let d1 = birim(a, b), d2 = birim(b, c); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-3) d1 = d2; if (Math.hypot(c[0] - b[0], c[1] - b[1]) < 1e-3) d2 = d1; let tx = -d1[1] - d2[1], tz = d1[0] + d2[0]; const kk = Math.min(2, 2 / Math.max(0.3, tx * tx + tz * tz)); return { x: b[0], z: b[1], h: b[2], v: b[3], tx: tx * kk, tz: tz * kk, d: d2 }; });
  };
  const kot = (q, u, ek) => { const x = q.x - q.tx * u, z = q.z - q.tz * u; return [x, (q.h > 0.1 ? Y(q.x, q.z) : Y(x, z)) + q.h + ek, z, u]; };  // u eksi: sağ
  /** Kısa kopuklukları kapatır, kısa parçaları siler (m) */
  const duzle = (q, b) => { for (const [deger, en] of [[false, 45], [true, 30]]) for (let i = 0; i < b.length;) { let j = i; while (j < b.length && b[j] === b[i]) j++; if (b[i] === deger && i > 0 && j < b.length && q[j].v - q[i].v < en) for (let k = i; k < j; k++) b[k] = !deger; i = j; } return b; };
  /** (x,z) noktasından (dx,dz) yönünde t uzaklığa kadar kesilen ilk yol ya da ray */
  const isin = (kareler, x, z, dx, dz, uz, ben) => { let en = null; const gor = new Set(); for (let t = 0; t <= uz + H / 2; t += H / 2) for (const [a, c] of [[0, 0], [H / 2, 0], [-H / 2, 0], [0, H / 2], [0, -H / 2]]) { const kk = kara(x + dx * t + a, z + dz * t + c); if (gor.has(kk)) continue; gor.add(kk); for (const [y, k] of kareler.get(kk) || []) { if (y === ben) continue; const p = y.n[k - 1], q = y.n[k], ex = q[0] - p[0], ez = q[1] - p[1], D0 = dx * ez - dz * ex; if (Math.abs(D0) < 1e-6) continue; const s = ((p[0] - x) * ez - (p[1] - z) * ex) / D0, r = ((p[0] - x) * dz - (p[1] - z) * dx) / D0; if (s > 0.5 && s < uz && r >= -0.02 && r <= 1.02 && (!en || s < en.t)) en = { t: s, y, yon: birim(p, q) }; } } return en; };
  const kr2 = (y, v, a) => kr(y.no * 131 + Math.floor(v), a);

  for (const y of Yl) {
    const { s, w } = y, kd = kaldir(s), q = kesitler(y, w + 2, s === 11 ? 26 : 1e9), K = kap(q[q.length >> 1].x, q[q.length >> 1].z), KC = s <= 3 || s === 6 ? kap(q[q.length >> 1].x, q[q.length >> 1].z, 'c') : K;
    if (s === 11) { // yapımı süren yol: sıkıştırılmış toprak, sağında gevşek yarma-dolgu toprağı
      const yolda = (x, z) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const [o, k] of parca.get(kara(x + a * 24, z + c * 24)) || []) { const p = o.n[k - 1], r = o.n[k], ex = r[0] - p[0], ez = r[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * ex + (z - p[1]) * ez) / (ex * ex + ez * ez + 1e-6))); if (Math.hypot(p[0] + ex * t - x, p[1] + ez * t - z) < o.w + 4) return true; } return false; };
      let on = -1; for (const c of q) { const A = kot(c, -w, kd), C = kot(c, w, kd), yok = yolda(A[0], A[2]), h = yok ? 0.02 : 0.35 + 0.95 * kr2(y, c.v / 9, 3) * (0.4 + 0.6 * kr2(y, c.v / 70, 4)), m = K.n; for (const e of [kot(c, -w - 6 - 2 * kr2(y, c.v / 9, 6), 0.03), kot(c, -w - 2.4 - kr2(y, c.v / 9, 5), h), A, C, kot(c, w + 2.2 + 1.5 * kr2(y, c.v / 9, 7), 0.05)]) nok(K, e[0], e[1], e[2], e[3], c.v, w, 15); if (on >= 0) for (let e = 0; e < 4; e++) (e === 2 ? K.i : K.a).push(on + e, m + e, on + e + 1, on + e + 1, m + e, m + e + 1); on = m; }
      continue;
    }
    const kent = s <= 4 || s === 6 ? duzle(q, q.map(c => kentte(c.x, c.z))) : null, tekk = y.tek ? 0 : 0.25; let on = null;
    // sınıf 0 kent dışında emniyet şeridi taşır: sağ 2,2 m, sol 0,6 m
    const sagEk = (c, k) => s === 0 && y.tek ? (kent[k] ? 0.3 : 2.2) : s === 0 || s === 1 && !kent?.[k] ? 0.5 : 0, solEk = (c, k) => s === 0 && y.tek ? (kent[k] ? 0.3 : 0.6) : s === 0 || s === 1 && !kent?.[k] ? 0.5 : 0;
    const ser = q.map((c, k) => { const A = kot(c, -w - sagEk(c, k), kd), C = kot(c, w + solEk(c, k), kd); return [...A, ...C, c.v, w, s + tekk + (kent?.[k] ? 0.12 : 0), uzaklik(y.gec, c.v), uzaklik(y.sol, c.v), uzaklik(y.sag, c.v)]; }); seritKur(KC, ser, KC.i);
    q.forEach((c, k) => { // köprü ve rampa yanları
      if (c.h <= 0.25) { on = null; return; } const A = ser[k].slice(0, 3), C = ser[k].slice(4, 7), alt = y.kopru ? 1.1 : c.h + 0.4, yy = Y(c.x, c.z); if (on) for (const [p0, p1, ters] of [[on.A, A, 0], [on.C, C, 1]]) { const m0 = nok(K, p0[0], p0[1], p0[2], 0, 0, 0, 13); nok(K, p0[0], p0[1] - kd - (y.kopru ? 1.1 : on.h), p0[2], 0, 0, 0, 13); nok(K, p1[0], p1[1], p1[2], 0, 0, 0, 13); nok(K, p1[0], p1[1] - kd - alt, p1[2], 0, 0, 0, 13); ters ? K.i.push(m0, m0 + 1, m0 + 2, m0 + 2, m0 + 1, m0 + 3) : K.i.push(m0, m0 + 2, m0 + 1, m0 + 1, m0 + 2, m0 + 3); }
      on = { A, C, h: alt }; if (y.kopru && k % 2 === 1) { const m0 = K.n, r = 0.9; for (const [dx, dz] of [[-r, -r], [r, -r], [r, r], [-r, r]]) { nok(K, c.x + dx, yy - 0.5, c.z + dz, 0, 0, 0, 13); nok(K, c.x + dx, yy + c.h, c.z + dz, 0, 0, 0, 13); } for (let e = 0; e < 4; e++) { const a0 = m0 + e * 2, a1 = m0 + ((e + 1) % 4) * 2; K.i.push(a0, a0 + 1, a1, a1, a0 + 1, a1 + 1); } }
    });
    if (s > 4) continue;
    // ---- kaldırım (kent) ya da toprak banket (kır): yolun altından geçen daha geniş ve alçak şerit; aynı kota düşen iki kaldırım titremesin diye her yola küçük kot farkı ----
    const kw = KW[s], bw = s <= 2 ? 1.7 : 1.1, fark = (y.no % 8) * 0.005; for (const tur of s <= 3 ? [true, false] : [true]) { const l = q.map((c, k) => { const o = kent[k] === tur || kent[Math.max(0, k - 1)] === tur; if (!o || c.h > 0.25) return null; const e = tur ? kw : bw, W0 = w + sagEk(c, k), W1 = w + solEk(c, k), h = tur ? 0.105 + fark : 0.07 + fark * 0.5; return [...kot(c, -W0 - e, h), ...kot(c, W1 + e, h), c.v, w, (tur ? 14 : 17) + e / 10, UZAK, uzaklik(y.sol, c.v), uzaklik(y.sag, c.v)]; }); seritKur(K, l, K.a); }
    // ---- refüj: solda ters yöne giden şerit varsa aradaki boşluğun kendi yarısını doldur ----
    if (!y.tek) continue; const kir = [], ke = [], bar = [];
    q.forEach((c, k) => {
      const uL = Math.hypot(c.tx, c.tz) || 1, e = c.h > 0.25 ? null : isin(parca, c.x, c.z, -c.tx / uL, -c.tz / uL, 42, y), karsi = e && e.y.tek && e.y.s <= 3 && e.yon[0] * c.d[0] + e.yon[1] * c.d[1] < -0.8, W1 = w + solEk(c, k), yari = karsi ? (e.t / uL - W1 - e.y.w - (e.y.s === 0 ? kent[k] ? 0.3 : 0.6 : e.y.s === 1 && !kent[k] ? 0.5 : 0)) / 2 : 0;
      if (yari < 0.3) { kir.push(null); ke.push(null); bar.push(null); return; }
      const ray = isin(rayKare, c.x, c.z, -c.tx / uL, -c.tz / uL, e.t, null), l = [...kot(c, W1 - 0.05, 0.2), ...kot(c, W1 + yari, 0.2), c.v, yari, 20, UZAK, UZAK, UZAK], on = kent[Math.max(0, k - 1)]; l[3] = 0; l[7] = yari; kir.push(kent[k] && on ? null : l); if (!kent[k] && !on) ke.push(null); else { const o = l.slice(); o[10] = ray ? 22.25 : 22; ke.push(o); }
      bar.push(s === 0 && !kent[k] && !ray && yari < 4.5 && c.d[0] + c.d[1] * 0.01 > 0 ? kot(c, W1 + yari, 0.2) : null);
    });
    seritKur(K, ke, K.a); seritKur(K, kir, K.a);
    for (let k = 1; k < q.length; k++) if (bar[k] && bar[k - 1]) { // beton bariyer: eğik iki yüz ve üst
      const P = (c, b, u, h) => [b[0] - c.tx * u, b[1] + h, b[2] - c.tz * u], a = q[k - 1], c = q[k], pr = [[-0.32, 0], [-0.11, 0.85], [0.11, 0.85], [0.32, 0]]; for (let i = 1; i < 4; i++) { const m = K.n; for (const [z, b, v] of [[a, bar[k - 1], a.v], [c, bar[k], c.v]]) for (const j of [i - 1, i]) nok(K, ...P(z, b, ...pr[j]), pr[j][1], v, 0.3, 19); K.i.push(m, m + 2, m + 1, m + 1, m + 2, m + 3); }
    }
    if (s === 0) { // çelik korkuluk: kent dışında, sağda yer yer; kavşak ağzında kesilir
      for (let k = 1; k < q.length; k++) { const a = q[k - 1], c = q[k]; if (kent[k] || kent[k - 1] || kr2(y, a.v / 260, 11) > (a.h > 0.25 ? 1 : 0.42) || Math.min(uzaklik(y.sag, a.v), uzaklik(y.sag, c.v)) < 6) continue; const W = -w - 2.2 - (a.h > 0.25 ? -0.25 : 0.45), A = kot(a, W, kd), C = kot(c, W, kd), m = K.n; for (const [z, v] of [[A, a.v], [C, c.v]]) for (const h of [0.42, 0.75]) nok(K, z[0], z[1] + h, z[2], h, v, 0.3, 18); K.i.push(m, m + 2, m + 1, m + 1, m + 2, m + 3); const L = c.v - a.v; for (let t = 2; t < L; t += 6) { const x = A[0] + (C[0] - A[0]) * t / L, z = A[2] + (C[2] - A[2]) * t / L, yy = A[1] + (C[1] - A[1]) * t / L, e = nok(K, x - c.d[0] * 0.07, yy - 0.35, z - c.d[1] * 0.07, 0, a.v, 0.3, 18); nok(K, x + c.d[0] * 0.07, yy - 0.35, z + c.d[1] * 0.07, 0, a.v, 0.3, 18); nok(K, x, yy + 0.7, z, 0, a.v, 0.3, 18); K.i.push(e, e + 1, e + 2); } }
    }
  }
  // ---- kavşak köşeleri: keskin köşe yerine yaylı bordür ----
  for (const no of dugum.keys()) {
    const l = kollar(no).filter(o => o.boy > 6); if (l.length < 3) continue; const p = l[0].y.n[l[0].k]; if (p[2] > 0.1) continue; const enAz = Math.min(...l.map(o => o.y.s)); if (enAz > 3 && Math.hypot(p[0], p[1] + 400) > 3800 || !kentte(p[0], p[1])) continue;
    for (const o of l) o.a = Math.atan2(o.d[1], o.d[0]); l.sort((a, c) => a.a - c.a); const K = kap(p[0], p[1]);
    l.forEach((a, i) => { const c = l[(i + 1) % l.length], f = (c.a - a.a + Math.PI * 4) % (Math.PI * 2); if (f < 0.6 || f > 2.6 || a.y.s === 5 && c.y.s === 5) return; const sn = Math.sin(f), w1 = a.y.w, w2 = c.y.w, P = [p[0] + (a.d[0] * w2 + c.d[0] * w1) / sn, p[1] + (a.d[1] * w2 + c.d[1] * w1) / sn], buyuk = Math.max(a.y.s, c.y.s) <= 3, T = Math.min(buyuk ? 11 : 5.5, (buyuk ? 8 : enAz <= 3 ? 5 : 3.6) / Math.tan(f / 2), a.boy * 0.7, c.boy * 0.7), R = T * Math.tan(f / 2), b = [a.d[0] + c.d[0], a.d[1] + c.d[1]], bl = Math.hypot(...b) || 1, M = [P[0] + b[0] / bl * R / Math.sin(f / 2), P[1] + b[1] / bl * R / Math.sin(f / 2)], h = Math.min(kaldir(a.y.s), kaldir(c.y.s)) - 0.006, a0 = Math.atan2(P[1] + a.d[1] * T - M[1], P[0] + a.d[0] * T - M[0]), a1 = Math.atan2(P[1] + c.d[1] * T - M[1], P[0] + c.d[0] * T - M[0]), dn = ((a1 - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI, m = buyuk ? 5 : 3, ek = [no % 97, 1, 21], _ = Math.max(a.y.s, c.y.s) < 8 && asfalt.kose.push([P[0], P[1], P[0] + a.d[0] * T, P[1] + a.d[1] * T, P[0] + c.d[0] * T, P[1] + c.d[1] * T, M[0], M[1], R]), q = [P[0] - b[0] / bl * 0.8, P[1] - b[1] / bl * 0.8], e = nok(K, q[0], Y(...q) + h, q[1], R / Math.sin(f / 2) - R + 0.8, ...ek); for (let j = 0; j <= m; j++) { const t = a0 + dn * j / m, x = M[0] + Math.cos(t) * R, z = M[1] + Math.sin(t) * R; nok(K, x, Y(x, z) + h, z, 0, ...ek); if (j) K.i.push(e, e + j, e + j + 1); } });
  }
  for (const y of Rl) { const q = kesitler(y, y.w), K = kap(q[q.length >> 1].x, q[q.length >> 1].z); seritKur(K, q.map(c => [...kot(c, -y.w, 0.34), ...kot(c, y.w, 0.34), c.v, y.w, y.s === 0 ? 11 : 12, UZAK, UZAK, UZAK]), K.i); }
  const s = []; for (const K of kaplar.values()) { const p = new Float32Array(K.p); let mx = 0, my = 0, mz = 0; for (let i = 0; i < K.n; i++) { mx += p[i * 3]; my += p[i * 3 + 1]; mz += p[i * 3 + 2]; } mx = Math.round(mx / K.n); my = Math.round(my / K.n); mz = Math.round(mz / K.n); for (let i = 0; i < K.n; i++) { p[i * 3] -= mx; p[i * 3 + 1] -= my; p[i * 3 + 2] -= mz; } const i = new (K.n < 65536 ? Uint16Array : Uint32Array)(K.i.length + K.a.length); i.set(K.i); i.set(K.a, K.i.length); s.push({ p, b: new Float32Array(K.b), k: K.k && new Int16Array(K.k), i, ox: mx, oy: my, oz: mz }); }
  return { parcalar: s, cizgiler, tramlar };
}
/** Araç yolunun ve kavşak köşesinin asfaltı: agaclar() taşıt yoluna düşen ağacı en yakın kaldırıma çeker */
let asfalt = { yol: [], kose: [] };
function asfaltKur() {
  const B = 24, g = new Map(), koy = (x0, x1, z0, z1, s) => { for (let a = Math.floor(x0 / B); a <= Math.floor(x1 / B); a++) for (let b = Math.floor(z0 / B); b <= Math.floor(z1 / B); b++) { const k = a * 65536 + b, l = g.get(k); l ? l.push(s) : g.set(k, [s]); } };
  for (const y of asfalt.yol) for (let i = 1; i < y.n.length; i++) { const [a, b] = y.n[i - 1], [c, e] = y.n[i], w = y.w + 1; koy(Math.min(a, c) - w, Math.max(a, c) + w, Math.min(b, e) - w, Math.max(b, e) + w, [a, b, c, e, y.w]); }
  for (const k of asfalt.kose) koy(Math.min(k[0], k[2], k[4]), Math.max(k[0], k[2], k[4]), Math.min(k[1], k[3], k[5]), Math.max(k[1], k[3], k[5]), k);
  /** Asfaltta değilse null; asfalttaysa kaldırımdaki en yakın yer */
  return (x, z) => {
    for (const s of g.get(Math.floor(x / B) * 65536 + Math.floor(z / B)) || []) {
      if (s.length === 5) { const dx = s[2] - s[0], dz = s[3] - s[1], t = sin01(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1)), X = x - s[0] - dx * t, Z = z - s[1] - dz * t, u = Math.hypot(X, Z); if (u >= s[4]) continue; const l = Math.hypot(dx, dz) || 1, r = s[4] + 0.75; return u > 0.05 ? [s[0] + dx * t + X / u * r, s[1] + dz * t + Z / u * r] : [x - dz / l * r, z + dx / l * r]; }
      const X = x - s[6], Z = z - s[7], u = Math.hypot(X, Z), yan = (a, b, c, e) => (c - a) * (z - b) - (e - b) * (x - a), p = yan(s[0], s[1], s[2], s[3]), q = yan(s[2], s[3], s[4], s[5]), r = yan(s[4], s[5], s[0], s[1]); if (u <= s[8] || !(p >= 0 && q >= 0 && r >= 0 || p <= 0 && q <= 0 && r <= 0)) continue; const k = (s[8] - 0.75) / u; return k > 0 ? [s[6] + X * k, s[7] + Z * k] : [s[6], s[7]];
    } return null;
  };
}
const sin01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
function agaclar(engeller) {
  const yolda = asfaltKur(), k = Float32Array.from(AGAC.kon); asfalt = { yol: [], kose: [] }; const PARCA = 1000, N = k.length / 2, g = new Map(); let icte = 0;   // icte: binanın içine düşen ağaç, dikilmez
  for (let i = 0; i < N; i++) { let x = k[i * 2] * 0.5, z = k[i * 2 + 1] * 0.5, y = yolda(x, z); for (let j = 0; y && j < 3; j++) { [x, z] = y; y = yolda(x, z); } if (y) { icte++; continue; } k[i * 2] = x * 2; k[i * 2 + 1] = z * 2; if (engeller.some(e => (x - e[0]) ** 2 + (z - e[1]) ** 2 < e[2] * e[2])) continue; if (dolu(x, z, -1) || dolu(x + 1.6, z, -1) || dolu(x - 1.6, z, -1) || dolu(x, z + 1.6, -1) || dolu(x, z - 1.6, -1)) { icte++; continue; } const a = Math.floor(x / PARCA), b = Math.floor(z / PARCA), kk = a + ',' + b; if (!g.has(kk)) g.set(kk, { ox: (a + 0.5) * PARCA, oz: (b + 0.5) * PARCA, l: [] }); g.get(kk).l.push(i); }
  return [...g.values()].map(q => { const n = q.l.length, d = new Float32Array(n * 4), t = new Uint8Array(n * 4); q.l.sort((a, b) => kr(a, 3) - kr(b, 3)); q.l.forEach((i, j) => { const x = k[i * 2] * 0.5, z = k[i * 2 + 1] * 0.5, b = AGAC.tb[i], tur = b & 3; d[j * 4] = x - q.ox; d[j * 4 + 1] = Y(x, z); d[j * 4 + 2] = z - q.oz; d[j * 4 + 3] = (tur === 2 ? 9 : tur === 1 ? 6.5 : 5.2) + (b >> 2) / 63 * (tur === 2 ? 5 : 5.5); t[j * 4] = tur; t[j * 4 + 1] = kr(i, 1) * 255; t[j * 4 + 2] = kr(i, 2) * 255; }); return { ox: q.ox, oz: q.oz, d, t }; });
}

/** Cephe dokuları başka işçilerde hazırlanır; yükleme ekranı onlar bitmeden kapanmasın */
const cepheBekle = () => new Promise(tamam => { const k = new BroadcastChannel('konya-cephe'), bit = () => { clearTimeout(z); k.close(); tamam(); }, z = setTimeout(bit, 25000); k.onmessage = e => { if (e.data === 'hazir') bit(); }; k.postMessage('soru'); });

// İşler sırayla yapılır: veri inerken gelen ayrıntı isteği kaybolmaz. Hata sayfaya işçi hatası olarak ulaşır
let sira = Promise.resolve(); onmessage = e => { sira = sira.then(() => isle(e.data)).catch(h => setTimeout(() => { throw h; })); };
const tampon = g => [g.p, g.u, g.nr, g.c, g.k, g.i, g.kume, g.hucre].map(a => a.buffer);
const yolKare = v => { const q = Math.floor(v / 125) % 8; return q < 0 ? q + 8 : q; };   // 1 km'lik yol parçası 125 m'lik karelere bölünür
async function isle(m) {
  if (m.is === 'kur') {
    const al = async a => paketAc(await (await fetch(m.kok + a)).arrayBuffer());
    let arazi; [arazi, D, YOL, RAY, AGAC, CAMI] = await Promise.all([al('arazi.bin'), al('bina.bin'), al('yol.bin'), al('ray.bin'), al('agac.bin'), fetch(m.kok + 'cami.json').then(c => c.json())]);
    Y = yukseklikci(arazi); haric = new Set(m.haric); yolYok = m.yolYok || []; camiParca = new Map(); const M = D.meta;
    for (const c of CAMI) { if (haric.has(c.id)) continue; const k = Math.floor((c.x - M.x0) / M.PARCA) + ',' + Math.floor((c.z - M.z0) / M.PARCA); if (!camiParca.has(k)) camiParca.set(k, []); camiParca.get(k).push(c); }
    const var_ = new Set(M.parcalar.map(p => p[0] + ',' + p[1])); for (const k of camiParca.keys()) if (!var_.has(k)) { const [a, b] = k.split(',').map(Number); M.parcalar.push([a, b, 0, 0]); }
    D.alan = new Float32Array(D.yuk.length); for (let i = 0; i < D.yuk.length; i++) { let a = 0; for (let k = D.bas[i], j = D.bas[i + 1] - 1; k < D.bas[i + 1]; j = k++) a += D.kos[j * 2] * D.kos[k * 2 + 1] - D.kos[k * 2] * D.kos[j * 2 + 1]; D.alan[i] = Math.abs(a) / 200; }
    komsulukKur(); if (m.yalnizInce) return;   // gerisi önceki açılıştan hazır: yalnız yakın ayrıntılar için bekler
    const s = [], uzak = []; M.parcalar.forEach((p, i) => { const g = parcaUret(...p, false); if (g) { g.no = i; s.push(g); const u = m.hafif ? null : parcaUret(...p, false, true); if (u) { u.no = i; uzak.push(u); } } if (i % 120 === 0) postMessage({ is: 'ilerle', oran: i / M.parcalar.length }); });
    const ufuk = ufukVeri(), kr2 = karolar(s, uzak); postMessage({ is: 'binalar', karolar: kr2, ufuk }, [ufuk.t.buffer, ufuk.n.buffer, ...kr2.flatMap(k => [...tampon(k), ...(k.uzak ? tampon(k.uzak) : [])])]);
    if (m.hafif) { const q = kutular(); postMessage({ is: 'kutular', ...q }, [q.p, q.nr, q.u, q.c, q.k, q.i, q.no, q.dilim, q.kutu].map(a => a.buffer)); }
    const y = yollar(); for (const p of y.parcalar) { const q = kumele({ p: p.p, adim: 3, i: p.i, hucreSay: 64, hucre: (x, z) => yolKare(z + p.oz) * 8 + yolKare(x + p.ox), tek: () => false }), w = kaydir(q, p.ox, p.oy, p.oz); p.i = q.i; p.kume = w.k; p.hucre = w.h; [p.p, p.b, p.k] = koseDiz(p.i, [p.p, 3], [p.b, 4], ...(p.k ? [[p.k, 4]] : [])); } postMessage({ is: 'yollar', ...y }, [...y.parcalar.flatMap(p => [p.p.buffer, p.b.buffer, ...(p.k ? [p.k.buffer] : []), p.i.buffer, p.kume.buffer, p.hucre.buffer]), ...y.cizgiler.map(c => c.n.buffer), ...y.tramlar.map(t => t.buffer)]);
    const a = agaclar(m.agacYok || []); postMessage({ is: 'agaclar', s: a }, a.flatMap(q => [q.d.buffer, q.t.buffer]));
    // çarpışma için bina özeti: merkez, yarı boylar, yön, tepe
    const N = D.yuk.length, c = new Float32Array(N * 7); for (let i = 0; i < N; i++) { if (haric.has(M.kimlik[i])) { c[i * 7] = 1e9; continue; } const x = D.kutu[i * 5] / 10 + D.mer[i * 2] / 10, z = D.kutu[i * 5 + 1] / 10 + D.mer[i * 2 + 1] / 10; c.set([x, z, D.kutu[i * 5 + 2] / 20, D.kutu[i * 5 + 3] / 20, D.kutu[i * 5 + 4] / 10000, Y(x, z) + D.yuk[i] / 10, 0], i * 7); } await cepheBekle(); postMessage({ is: 'carpisma', c }, [c.buffer]);
  } else if (m.is === 'ince') { const g = parcaUret(...D.meta.parcalar[m.no], true); postMessage({ is: 'ince', no: m.no, g }, g ? tampon(g) : []); }
}
