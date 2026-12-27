// Konya Büyükşehir Belediyesi Spor ve Kongre Merkezi (10 bin kişilik salon), Karatay
// Taban çizgisi: OSM w491583489 (131.6 x 115.3 m gövde + 15 x 41.5 m doğu kütlesi), dönüklük 12.6 derece.
// Fotoğraflar: biletimgo.com galeri (kuzeybatıdan havadan, güney cephe, kuzeydoğu köşe), iasbh.tmgrup.com.tr (güneydoğudan havadan),
//   d7rh5s3nxmpy4.cloudfront.net CMP3280 (güneydoğu yakın), mea-akustik.com 49890 (kuzey cephe), Esri uydu (çatı, meydan, rampa).
// Bant eni 21.9 m ve ara 5.5 m uydudan; yükseklikler güney cephe fotoğrafında bant enine oranla okundu (kiriş altı ~15.7, güney saçak ~20.9 m).
// Tahmini: çatı tepesi (30.4) ve kuzey kenarı (26 m), renkli cam panoların tek tek yeri, alt kat bölmeleri, bitki sayısı.
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

export const OSM = ['w491583489'];
export const GEZ = { aci: 128, egim: 17, uzaklik: 200, hedefY: 12 };

const X = 65.8, Z = 57.65, BE = 21.9, AR = 5.525, TER = 7.4, TA = 5.9, KAL = 1.1, ACI = -0.2198, OL = 4.6;
const BANT = [0, 1, 2, 3, 4].map(i => [-X + i * (BE + AR), -X + i * (BE + AR) + BE]);
const YUK = [[2.4, 20.65], [4, 20.95], [9, 22.2], [15, 23.8], [26.5, 26.2], [40, 28.5], [51, 29.6], [65, 30.4], [80, 30.2], [95, 29.3], [108, 27.4], [113.6, 26.35]]; // güneyden uzaklık, çatı üst kotu

const KOSE_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
class Ag {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  /** Düz üçgen ya da dörtgen (köşeler paylaşılır); yon: görünmesi gereken taraf */
  duz(Q, yon, U = KOSE_UV) {
    const [a, b, c] = Q, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const L = Math.sqrt(x * x + y * y + z * z) || 1, ters = x * yon[0] + y * yon[1] + z * yon[2] < 0, s = (ters ? -1 : 1) / L; x *= s; y *= s; z *= s;
    const t = this.p.length / 3, m = Q.length; for (let i = 0; i < m; i++) { const j = ters ? m - 1 - i : i, q = Q[j], u = U[j]; this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.u.push(u[0], u[1]); }
    this.i.push(t, t + 1, t + 2); if (m > 3) this.i.push(t, t + 2, t + 3);
  }
  /** Köşe normalleri verilen dörtgen */
  yumusak(Q, N, U) {
    const [a, b, c] = Q, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2], e = N[0], f = N[2], ters = (ay * bz - az * by) * (e[0] + f[0]) + (az * bx - ax * bz) * (e[1] + f[1]) + (ax * by - ay * bx) * (e[2] + f[2]) < 0, t = this.p.length / 3;
    for (let i = 0; i < 4; i++) { this.p.push(Q[i][0], Q[i][1], Q[i][2]); this.n.push(N[i][0], N[i][1], N[i][2]); this.u.push(U[i][0], U[i][1]); }
    if (ters) this.i.push(t, t + 2, t + 1, t, t + 3, t + 2); else this.i.push(t, t + 1, t + 2, t, t + 2, t + 3);
  }
  /** İki nokta arasında boru; halka köşeleri paylaşılır */
  boru(a, b, r, k = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), s = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e = s.cross(d).normalize(), g = d.clone().cross(e), t = this.p.length / 3;
    for (let i = 0; i <= k; i++) { const q = i / k * Math.PI * 2, c = Math.cos(q), w = Math.sin(q), x = e.x * c + g.x * w, y = e.y * c + g.y * w, z = e.z * c + g.z * w; this.p.push(A.x + x * r, A.y + y * r, A.z + z * r, B.x + x * r, B.y + y * r, B.z + z * r); this.n.push(x, y, z, x, y, z); this.u.push(i & 1, 0, i & 1, 1); if (i < k) { const j = t + i * 2; this.i.push(j, j + 2, j + 3, j, j + 3, j + 1); } }
  }
  /** Eksenlere paralel kutu; alt yüzü istenirse */
  kutu(x0, x1, y0, y1, z0, z1, alt = false) {
    this.duz([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]); this.duz([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]); this.duz([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]); this.duz([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]); this.duz([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]); if (alt) this.duz([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]);
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}

function dokular() {
  // Yazılar: üstte kırmızı ad, ortada beyaz iki satır, altta bakanlık ve belediye levhaları, afişler
  const yazi = ozelMalzeme('sporYazi', 2048, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; const yaz = (m, f, c, x, y, en) => { g.font = f; g.save(); g.translate(x, y); g.scale(en / g.measureText(m).width, 1); g.fillStyle = c; g.fillText(m, 0, 0); g.restore(); };
    yaz('SPOR ve KONGRE MERKEZİ', '900 170px Arial', '#a3242c', 14, 100, 2020); yaz('SPOR ve', '900 165px Arial', '#f4f5f5', 14, 300, 560); yaz('KONGRE MERKEZİ', '900 165px Arial', '#f4f5f5', 14, 478, 1230);
    // yuvarlak levha
    { const x = 220, y = 800, R = 205; g.fillStyle = '#f3f3f1'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.strokeStyle = '#b3202a'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, R - 10, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(x, y, R - 62, 0, 7); g.stroke(); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; g.save(); g.translate(x + Math.cos(a) * (R - 36), y + Math.sin(a) * (R - 36)); g.rotate(a); g.fillStyle = '#b3202a'; g.fillRect(-13, -4, 26, 8); g.restore(); } g.fillStyle = '#b3202a'; g.beginPath(); g.arc(x - 12, y, 78, 0, 7); g.fill(); g.fillStyle = '#f3f3f1'; g.beginPath(); g.arc(x + 14, y, 62, 0, 7); g.fill(); g.fillStyle = '#b3202a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 14 : 36; g[i ? 'lineTo' : 'moveTo'](x + 42 + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
    { const x = 470; g.fillStyle = '#eab21f'; g.fillRect(x, 600, 370, 400); g.fillStyle = '#4a3a10'; g.beginPath(); g.arc(x + 185, 740, 84, 0, 7); g.fill(); g.fillStyle = '#eab21f'; g.beginPath(); g.arc(x + 185, 740, 62, 0, 7); g.fill(); g.fillStyle = '#4a3a10'; g.beginPath(); g.moveTo(x + 185, 684); g.lineTo(x + 218, 790); g.lineTo(x + 152, 790); g.fill(); yaz('KONYA', '900 62px Arial', '#4a3a10', x + 55, 880, 260); g.fillRect(x + 40, 930, 290, 26); }
    g.fillStyle = '#c0202c'; g.fillRect(880, 600, 560, 190); g.fillStyle = '#f5f5f5'; g.beginPath(); g.arc(980, 695, 56, 0, 7); g.fill(); g.fillRect(1070, 660, 320, 22); g.fillRect(1070, 706, 240, 18); g.fillStyle = '#eceef0'; g.fillRect(880, 810, 1140, 190); for (let i = 0; i < 5; i++) { g.fillStyle = ['#2f6fae', '#c0202c', '#38484f', '#2d9a6a', '#d39a2a'][i]; g.beginPath(); g.arc(975 + i * 225, 905, 44, 0, 7); g.fill(); g.fillStyle = '#6b7479'; g.fillRect(1035 + i * 225, 890, 90, 12); g.fillRect(1035 + i * 225, 914, 64, 10); }
  }, { saydam: true, puruz: 0.5, aydinlatma: 0.85 });
  return { panel: 'duz', cati: 'duz', arduvaz: 'tas', zemin: 'zemin', yazi };
}
/** Yazı atlasından levha: piksel dikdörtgeni */
function yaziLevha(y, D, [px, py, pw, ph], gen, yuk, o) { const g = new THREE.PlaneGeometry(gen, yuk), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (px + pw * u.getX(i)) / 2048, 1 - (py + ph * (1 - u.getY(i))) / 1024); g.translate(0, yuk / 2, 0); y.ekle(D.yazi, g, { uv: 'aynen', renk: '#ffffff', ...o }); }

/** Güneyden s metre içeride çatı üst kotu (yumuşak eğri) */
const catiY = (() => { const c = new THREE.CatmullRomCurve3(YUK.map(([s, h]) => new THREE.Vector3(s, h, 0)), false, 'centripetal').getPoints(220); return s => { if (s <= c[0].x) return c[0].y; for (let i = 1; i < c.length; i++) if (c[i].x >= s) { const a = c[i - 1], b = c[i]; return a.y + (b.y - a.y) * (s - a.x) / (b.x - a.x || 1); } return c[c.length - 1].y; }; })();
/** Kabuk kesiti [z, y]: güney kirişi → çatı → kuzey duvarı → alt dönüş; d içeri öteleme */
function kesit(d = 0) {
  const G = [[57.05, 15.65], [56.85, 17.6], [56.68, 19.2]], C = [], K = [], yay = (cz, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cz + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const kose = yay(55.25, 19.25, 1.42, 0.05, Math.PI * 0.44, 7); for (let i = 0; i <= 46; i++) { const s = 2.6 + 110.9 * i / 46; C.push([Z - s, catiY(s)]); }
  const kk = yay(-Z + 1.25, 24.95, 1.25, Math.PI * 0.56, Math.PI, 6); for (const h of [23, 20, 17, 14, 11, 9]) K.push([-Z, h]); const alt = yay(-Z + 2.95, 8.9, 2.95, Math.PI, Math.PI * 1.5, 10); const hepsi = [...G, ...kose, ...C, ...kk, ...K, ...alt, [-50, 5.95]];
  if (!d) return { P: hepsi, i0: G.length + kose.length - 1, i1: G.length + kose.length + C.length };
  const T = hepsi.map((p, i) => { const a = hepsi[Math.max(0, i - 1)], b = hepsi[Math.min(hepsi.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; }); return { P: T, i0: G.length + kose.length - 1, i1: G.length + kose.length + C.length };
}
/** Kesitin [a, b) aralığını x boyunca kabuk yapar */
function kabuk(ag, P, a, b, x0, x1, ters, ku, kv) {
  let l = 0; const n = i => { const p = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) * (ters ? -1 : 1); return [0, -(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
  for (let i = a; i < b; i++) { const p = P[i], q = P[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), N0 = n(i), N1 = n(i + 1); ag.yumusak([[x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]]], [N0, N0, N1, N1], [[x0 / ku, l / kv], [x1 / ku, l / kv], [x1 / ku, (l + d) / kv], [x0 / ku, (l + d) / kv]]); l += d; }
}

function kabuklar(y, D) {
  const { P, i0, i1 } = kesit(), I = kesit(KAL).P, son = P.length - 1, pan = new Ag(), cat = new Ag(), ic = new Ag(), kenar = new Ag();
  BANT.forEach(([x0, x1], b) => {
    kabuk(pan, P, 0, i0, x0, x1, false, OL, OL); kabuk(cat, P, i0, i1, x0, x1, false, BE / 2, 40); kabuk(pan, P, i1, son, x0, x1, false, OL, OL);
    // kesit kalınlığı: iki yanda
    for (const [x, s] of [[x0, -1], [x1, 1]]) for (let i = 0; i < son; i++) kenar.duz([[x, P[i][1], P[i][0]], [x, P[i + 1][1], P[i + 1][0]], [x, I[i + 1][1], I[i + 1][0]], [x, I[i][1], I[i][0]]], [s, 0, 0]);
    // iç tavan: güney saçağı ve uçlardaki derin saçak
    const gs = I.findIndex((p, i) => i > 8 && p[0] < 39.6); kabuk(ic, I, 0, gs, x0, x1, true, 5, 5); ic.duz([[x0, P[0][1], P[0][0]], [x1, P[0][1], P[0][0]], [x1, I[0][1], I[0][0]], [x0, I[0][1], I[0][0]]], [0, -1, 0]); if (b === 0) kabuk(ic, I, gs, son, x0, x0 + 3.4, true, 5, 5); if (b === 4) kabuk(ic, I, gs, son, x1 - 5.4, x1, true, 5, 5);
  });
  y.ekle(D.panel, pan.geo(), { uv: 'aynen', renk: '#ecece8' }); y.ekle(D.cati, cat.geo(), { uv: 'aynen', renk: '#dddacd' }); y.ekle('duz', ic.geo(), { uv: 'kutu', renk: '#dfe0dc' }); y.ekle('duz', kenar.geo(), { uv: 'kutu', renk: '#e8e8e4' });
  // bant araları: alçak çatı şeridi, ortada basamak, kuzeyde koyu cam dilim
  const A1 = kesit(0.35).P, A2 = kesit(0.85).P, ara = new Ag(), koyu = new Ag(), cita = new Ag(), orta = A1.findIndex((p, i) => i > 8 && p[0] < 2); const ks = i1 - 1;
  for (let b = 0; b < 4; b++) {
    const x0 = BANT[b][1], x1 = BANT[b + 1][0]; kabuk(ara, A1, i0, orta, x0, x1, false, 11, 40); kabuk(ara, A2, orta, ks, x0, x1, false, 11, 40); const a = A1[orta], c = A2[orta]; ara.duz([[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, c[1], c[0]], [x0, c[1], c[0]]], [0, 0, -1]);
    const q = A1[i0]; ara.duz([[x0, q[1], q[0]], [x1, q[1], q[0]], [x1, q[1] - 0.75, q[0]], [x0, q[1] - 0.75, q[0]]], [0, 0, 1]); { const I2 = kesit(1.1).P, gs = I2.findIndex((p, i) => i > 8 && p[0] < 39.6); kabuk(ic, I2, i0, gs, x0, x1, true, 5, 5); const g2 = new Ag(); kabuk(g2, I2, i0, gs, x0, x1, true, 5, 5); y.ekle('duz', g2.geo(), { uv: 'kutu', renk: '#d8d9d5' }); }
    // kuzey dilimi: 1.5 m içeride cam, alta kadar döner
    const N = kesit(1.5).P; kabuk(koyu, N, ks - 1, N.length - 1, x0, x1, false, 1, 1); const nb = [0.02, 0.35, 0.68, 0.98]; for (let i = ks; i < N.length - 1; i++) for (const t of nb) { const x = x0 + AR * t; cita.boru([x, N[i][1], N[i][0] - 0.04], [x, N[i + 1][1], N[i + 1][0] - 0.04], 0.045, 4); }
    for (let h = 7.5; h < 24; h += 1.5) cita.kutu(x0, x1, h, h + 0.07, -Z + 1.38, -Z + 1.5);
  }
  y.ekle(D.cati, ara.geo(), { uv: 'aynen', renk: '#ece9dc' }); y.ekle('cam', koyu.geo(), { uv: 'kutu', renk: '#1f4c4c' }); y.ince(() => y.ekle('metal', cita.geo(), { renk: '#7d8a8a' }));
  // kuzey duvarındaki yatay pencereler: bant başına 3 sıra, 3'er adet
  const cam = new Ag(), cer = new Ag(); BANT.forEach(([x0]) => { for (const h of [12.1, 16.2, 21.1]) for (let i = 0; i < 3; i++) { const a = x0 + 2.4 + i * 6, b = a + 4.6, z = -Z - 0.03; cam.duz([[a, h, z], [b, h, z], [b, h + 0.85, z], [a, h + 0.85, z]], [0, 0, -1]); const k = 0.09; cer.kutu(a - k, b + k, h - k, h, z - 0.07, z, true); cer.kutu(a - k, b + k, h + 0.85, h + 0.85 + k, z - 0.07, z, true); for (const x of [a - k, a + 1.5, a + 3.05, b]) cer.kutu(x, x + k, h, h + 0.85, z - 0.06, z); } });
  y.ekle('cam', cam.geo(), { uv: 'kutu', renk: '#2f8076' }); y.ince(() => y.ekle('metal', cer.geo(), { renk: '#c9cdcb' }));
  // çatı: ara kenarlarında kar tutucu/korkuluk, birkaç makine
  y.ince(() => {
    const der = new Ag(), ken = new Ag(), leke = [new Ag(), new Ag()], r = rastgele(91), n = i => { const p = P[Math.max(0, i - 1)], q = P[Math.min(son, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    // kesit üzerinde yay boyu l olan nokta, yüzeyden d dışarıda: [z, y]
    const uz = [0]; for (let i = 1; i <= son; i++) uz.push(uz[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const nok = (l, e) => { let i = 1; while (i < son && uz[i] < l) i++; const t = (l - uz[i - 1]) / (uz[i] - uz[i - 1]), a = n(i - 1), b = n(i); const ny = a[0] + (b[0] - a[0]) * t, nz = a[1] + (b[1] - a[1]) * t; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t + nz * e, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t + ny * e, ny, nz]; };
    const yat = (g, x0, x1, l, k, e) => { const a = nok(l - k, e), b = nok(l + k, e); g.duz([[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], [0, a[2], a[3]]); };
    BANT.forEach(([x0, x1]) => {
      for (const [l0, l1] of [[0, uz[i0]], [uz[i1], uz[son] - 3.5]]) { const m = Math.round((l1 - l0) / 1.15); for (let j = 1; j <= m; j++) { const l = l0 + (l1 - l0) * j / m; yat(der, x0, x1, l, 0.022, 0.012); let x = x0 + 1.5 + r() * 4; while (x < x1 - 1) { const a = nok(l - (l1 - l0) / m, 0.012), b = nok(l, 0.012); der.duz([[x - 0.012, a[1], a[0]], [x + 0.012, a[1], a[0]], [x + 0.012, b[1], b[0]], [x - 0.012, b[1], b[0]]], [0, a[2], a[3]]); x += 3.6 + r() * 3; } } }
      // çatı kenetleri: 2.2 m arayla, yüzeyden kabarık
      for (let k = 1; k < 10; k++) { const x = x0 + k * (x1 - x0) / 10; for (let i = i0; i < i1 - 1; i += 1) { const a = P[i], b = P[i + 1], e = 0.07, w = 0.03, A = n(i), B = n(i + 1), q = (p, m, h) => [p[1] + m[0] * h, p[0] + m[1] * h]; const [a1, a2] = q(a, A, e), [b1, b2] = q(b, B, e), [a3, a4] = q(a, A, 0), [b3, b4] = q(b, B, 0); ken.duz([[x - w, a1, a2], [x + w, a1, a2], [x + w, b1, b2], [x - w, b1, b2]], [0, 1, 0]); if (i % 2 === 0) for (const v of [-1, 1]) { const c = P[Math.min(i1 - 1, i + 2)], C = n(Math.min(i1 - 1, i + 2)), [c1, c2] = q(c, C, e), [c3, c4] = q(c, C, 0); ken.duz([[x + v * w, a3, a4], [x + v * w, c3, c4], [x + v * w, c1, c2], [x + v * w, a1, a2]], [v, 0, 0]); } void b3; void b4; } }
      // su izi ve toz: çatı levhalarının bir bölümü hafif farklı tonda
      for (let k = 0; k < 10; k++) for (let i = i0 + 1; i < i1 - 4; i += 4) { if (r() > 0.55) continue; const g = leke[r() < 0.5 ? 0 : 1], xa = x0 + k * (x1 - x0) / 10 + 0.05, xb = xa + (x1 - x0) / 10 - 0.1; for (let t = 0; t < 4; t++) { const a = P[i + t], b = P[i + t + 1], A = n(i + t), B = n(i + t + 1), e = 0.015; g.yumusak([[xa, a[1] + A[0] * e, a[0] + A[1] * e], [xb, a[1] + A[0] * e, a[0] + A[1] * e], [xb, b[1] + B[0] * e, b[0] + B[1] * e], [xa, b[1] + B[0] * e, b[0] + B[1] * e]], [[0, A[0], A[1]], [0, A[0], A[1]], [0, B[0], B[1]], [0, B[0], B[1]]], [[0, 0], [1, 0], [1, 1], [0, 1]]); } }
    });
    y.ekle('duz', der.geo(), { uv: 'kutu', renk: '#8d8f8b' }); y.ekle('duz', ken.geo(), { uv: 'kutu', renk: '#cbc8bb' }); y.ekle('duz', leke[0].geo(), { uv: 'kutu', renk: '#d9d6c9' }); y.ekle('duz', leke[1].geo(), { uv: 'kutu', renk: '#e0ddd1' });
  });
  y.ince(() => { const t = new Ag(); for (let b = 0; b < 4; b++) for (const x of [BANT[b][1] - 0.35, BANT[b + 1][0] + 0.35]) for (let s = 6; s < 111; s += 1.75) { const h = catiY(s); t.kutu(x - 0.05, x + 0.05, h, h + 0.32, Z - s - 0.12, Z - s + 0.12); } y.ekle('metal', t.geo(), { renk: '#dcdcd2' }); for (const [x, s] of [[-52, 66], [-51, 69], [-55, 30], [14, 74], [40, 60]]) { const h = catiY(s); y.kutu('metal', 1.6, 0.9, 1.3, { x, y: h - 0.05, z: Z - s, renk: '#b9bbb6' }); y.govde('metal', 0.4, 0.4, 0.25, 14, { x, y: h + 0.85, z: Z - s, renk: '#6e7474' }); } y.govde('metal', 0.06, 0.03, 5, 6, { x: -30, y: catiY(9), z: Z - 9, renk: '#c5c8c6' }); });
}

/** Düzensiz bölmeli cam cephe: yerel düzlem (x boyunca L, +z dışarı); ust(x) tavan kotu */
function camCephe(y, L, y0, ust, o = {}) {
  const r = rastgele(o.tohum || 3), w = 1.28, n = Math.round(L / w), e = L / n, G = {}, al = k => (G[k] ||= new Ag()), cit = new Ag(), kal = new Ag(), ren = {}; const RK = ['#b9452a', '#c4532e', '#d98c2c', '#8d3322', '#cf6a2c'];
  for (let i = 0; i < n; i++) {
    const a = -L / 2 + i * e, b = a + e, T = Math.min(ust(a), ust(b)), H = T - y0; let h = y0; const renkli = [];
    while (h < T - 0.02) { let t = [0.95, 1.3, 1.75, 2.3][(r() * 4) | 0]; if (T - h - t < 0.7) t = T - h; const o1 = (h + t / 2 - y0) / H, k = o1 > 0.56 + 0.08 * Math.sin(i * 0.6) ? ((r() * 3) | 0) : 3 + ((r() * 3) | 0); const p = o1 > 0.24 ? (o.renkli ?? 0.12) * (o1 > 0.4 ? 1.25 : 0.6) : 0;
      if (r() < p || (renkli.length === 1 && r() < 0.45)) { const c = renkli.length ? renkli[0] : RK[(r() * 5) | 0]; renkli.push(c); (ren[c] ||= new Ag()).duz([[a, h, 0.05], [b, h, 0.05], [b, h + t, 0.05], [a, h + t, 0.05]], [0, 0, 1]); } else { if (renkli.length) renkli.length = 0; al(k).duz([[a, h, 0], [b, h, 0], [b, h + t, 0], [a, h + t, 0]], [0, 0, 1]); }
      h += t; if (h < T - 0.02) { cit.duz([[a, h - 0.035, 0.1], [b, h - 0.035, 0.1], [b, h + 0.035, 0.1], [a, h + 0.035, 0.1]], [0, 0, 1]); cit.duz([[a, h + 0.035, 0], [b, h + 0.035, 0], [b, h + 0.035, 0.1], [a, h + 0.035, 0.1]], [0, 1, 0]); } }
    { const q = ust(a); cit.duz([[a - 0.035, y0, 0.12], [a + 0.035, y0, 0.12], [a + 0.035, q, 0.12], [a - 0.035, q, 0.12]], [0, 0, 1]); for (const s of [-1, 1]) cit.duz([[a + s * 0.035, y0, 0], [a + s * 0.035, y0, 0.12], [a + s * 0.035, q, 0.12], [a + s * 0.035, q, 0]], [s, 0, 0]); }
    if (i % (o.dikme || 19) === 0) kal.kutu(a - 0.16, a + 0.16, y0, ust(a), 0, 0.42);
    // eğik tavan ile bölme arasındaki dilim
    al(1).duz([[a, T, 0], [b, T, 0], [b, ust(b) + 0.02, 0], [a, ust(a) + 0.02, 0]], [0, 0, 1]);
  }
  const TN = ['#2b3f3b', '#354943', '#223634', '#3a6a6c', '#467a7a', '#305a5e']; for (const k in G) y.ekle('cam', G[k].geo(), { uv: 'kutu', renk: TN[k] }); for (const c in ren) y.ekle('duz', ren[c].geo(), { uv: 'kutu', renk: c }); y.ekle('duz', kal.geo(), { uv: 'kutu', renk: '#dfe2e0' }); y.ince(() => y.ekle('metal', cit.geo(), { renk: '#c3cdcb' }));
}

/** Cam korkuluk: yerel x boyunca L */
function korkuluk(y, L, h0) { y.ince(() => { const g = new Ag(), c = new Ag(), n = Math.max(1, Math.round(L / 1.45)); for (let i = 0; i <= n; i++) { const x = -L / 2 + i * L / n; g.kutu(x - 0.03, x + 0.03, h0, h0 + 1.05, -0.05, 0.05); } g.kutu(-L / 2, L / 2, h0 + 1.03, h0 + 1.1, -0.05, 0.05); c.duz([[-L / 2, h0 + 0.12, 0], [L / 2, h0 + 0.12, 0], [L / 2, h0 + 0.96, 0], [-L / 2, h0 + 0.96, 0]], [0, 0, 1]); c.duz([[-L / 2, h0 + 0.12, -0.012], [L / 2, h0 + 0.12, -0.012], [L / 2, h0 + 0.96, -0.012], [-L / 2, h0 + 0.96, -0.012]], [0, 0, -1]); y.ekle('metal', g.geo(), { renk: '#b8c0c0' }); y.ekle('cam', c.geo(), { uv: 'kutu', renk: '#8fb3b3' }); }); }

/** Düz merdiven: üstü (0, h) noktasında, +z yönüne iner */
function merdiven(y, gen, h, boy) {
  const n = 40, a = new Ag(), yan = new Ag(); for (let i = 0; i < n; i++) { const z0 = i * boy / n, z1 = (i + 1) * boy / n, t = h - i * h / n, u = t - h / n; a.duz([[-gen / 2, t, z0], [gen / 2, t, z0], [gen / 2, t, z1], [-gen / 2, t, z1]], [0, 1, 0]); a.duz([[-gen / 2, u, z1], [gen / 2, u, z1], [gen / 2, t, z1], [-gen / 2, t, z1]], [0, 0, 1]); }
  y.ince(() => y.ekle('duz', a.geo(), { uv: 'kutu', renk: '#cfcdc6' })); const alt = new Ag(); alt.duz([[-gen / 2, h - 0.75, 0], [gen / 2, h - 0.75, 0], [gen / 2, -0.4, boy], [-gen / 2, -0.4, boy]], [0, -1, -0.5]); alt.duz([[-gen / 2, h - 0.2, 0], [gen / 2, h - 0.2, 0], [gen / 2, -0.12, boy], [-gen / 2, -0.12, boy]], [0, 1, 0.5]); y.ekle('duz', alt.geo(), { uv: 'kutu', renk: '#c9c8c2' });
  for (const s of [-1, 1]) for (const d of [0, 0.22]) { const x = s * (gen / 2 + d); yan.duz([[x, h - 0.8, 0], [x, -0.5, boy], [x, 0.3, boy], [x, h + 0.3, 0]], [d ? s : -s, 0, 0]); } for (const s of [-1, 1]) { const p = s * gen / 2, q = s * (gen / 2 + 0.22); yan.duz([[p, h + 0.3, 0], [q, h + 0.3, 0], [q, 0.3, boy], [p, 0.3, boy]], [0, 1, 0.5]); yan.duz([[p, 0, boy], [q, 0, boy], [q, 0.3, boy], [p, 0.3, boy]], [0, 0, 1]); } y.ekle('duz', yan.geo(), { uv: 'kutu', renk: '#eceae5' });
  y.ince(() => { const k = new Ag(), c = new Ag(); for (const s of [-1, 1]) { const x = s * (gen / 2 + 0.11), m = Math.round(boy / 1.3); k.boru([x, h + 1.25, 0], [x, 1.2, boy], 0.04, 6); for (let i = 0; i <= m; i++) { const z = i * boy / m, t = h * (1 - i / m); k.boru([x, t + 0.25, z], [x, t + 1.24, z], 0.028, 5); } c.duz([[x, h + 0.4, 0], [x, 0.38, boy], [x, 1.08, boy], [x, h + 1.12, 0]], [s, 0, 0]); c.duz([[x - s * 0.01, h + 0.4, 0], [x - s * 0.01, 0.38, boy], [x - s * 0.01, 1.08, boy], [x - s * 0.01, h + 1.12, 0]], [-s, 0, 0]); } y.ekle('metal', k.geo(), { renk: '#b8c0c0' }); y.ekle('cam', c.geo(), { uv: 'kutu', renk: '#8fb3b3' }); });
}

function guney(y, D) {
  // eğik ayaklar: 1., 2. ve 5. bant
  const ay = new Ag(), H = 15.8; for (const b of [0, 1, 4]) for (const s of [0, 1]) { const x0 = s ? BANT[b][1] - 3.5 : BANT[b][0], x1 = x0 + 3.5, A = [[57.95, 0], [57.03, H]], B = [[56.15, 0], [55.3, H]], q = (x, [z, h]) => [x, h, z], u = (a, h) => [a / OL, h / OL]; ay.duz([q(x0, A[0]), q(x1, A[0]), q(x1, A[1]), q(x0, A[1])], [0, 0, 1], [u(x0, 0), u(x1, 0), u(x1, H), u(x0, H)]); ay.duz([q(x0, B[0]), q(x1, B[0]), q(x1, B[1]), q(x0, B[1])], [0, 0, -1], [u(x0, 0), u(x1, 0), u(x1, H), u(x0, H)]); for (const [x, t] of [[x0, -1], [x1, 1]]) ay.duz([q(x, B[0]), q(x, A[0]), q(x, A[1]), q(x, B[1])], [t, 0, 0], [u(0, 0), u(1.8, 0), u(1.8, H), u(0, H)]); y.engel((x0 + x1) / 2, 56.6, 3.6, 2.6, H); }
  y.ekle(D.panel, ay.geo(), { uv: 'aynen', renk: '#ecece8' }); y.ince(() => { const k = new Ag(); for (const b of [0, 1, 4]) for (const s of [0, 1]) { const x0 = s ? BANT[b][1] - 3.5 : BANT[b][0], x1 = x0 + 3.5; for (let h = 1.15; h < H; h += 1.15) { const t = h / H, za = 57.95 - 0.92 * t + 0.012, zb = 56.15 - 0.85 * t - 0.012, q = 0.022; k.duz([[x0, h - q, za], [x1, h - q, za], [x1, h + q, za], [x0, h + q, za]], [0, 0, 1]); k.duz([[x0, h - q, zb], [x1, h - q, zb], [x1, h + q, zb], [x0, h + q, zb]], [0, 0, -1]); for (const [x, v] of [[x0 - 0.012, -1], [x1 + 0.012, 1]]) k.duz([[x, h - q, zb], [x, h - q, za], [x, h + q, za], [x, h + q, zb]], [v, 0, 0]); } } y.ekle('duz', k.geo(), { uv: 'kutu', renk: '#8d8f8b' }); });
  // kafes kuleler: 3. ve 4. bant
  const boru = new Ag(), cap = new Ag(); for (const b of [2, 3]) for (const x of [BANT[b][0] + 1.6, BANT[b][1] - 1.9]) { const z = 55.9, k = 0.95, N = 7; for (const i of [-1, 1]) for (const j of [-1, 1]) boru.boru([x + i * k, 0, z + j * k], [x + i * k, 15.7, z + j * k], 0.13, 10); for (let t = 0; t < N; t++) { const h0 = 0.3 + t * 2.18, h1 = h0 + 2.18; for (const j of [-1, 1]) { cap.boru([x - k, h0, z + j * k], [x + k, h1, z + j * k], 0.06, 6); cap.boru([x + k, h0, z + j * k], [x - k, h1, z + j * k], 0.06, 6); cap.boru([x + j * k, h0, z - k], [x + j * k, h1, z + k], 0.06, 6); cap.boru([x + j * k, h0, z + k], [x + j * k, h1, z - k], 0.06, 6); cap.boru([x - k, h1, z + j * k], [x + k, h1, z + j * k], 0.06, 6); cap.boru([x + j * k, h1, z - k], [x + j * k, h1, z + k], 0.06, 6); } } y.engel(x, z, 2.2, 2.2, 15.7); }
  y.ekle('metal', boru.geo(), { renk: '#d5d9d9' }); y.ince(() => y.ekle('metal', cap.geo(), { renk: '#cdd2d2' }));
  // ad ve levhalar (3. bant)
  const [a, b] = BANT[2], m = (a + b) / 2; y.it(m, 0, 57.12, 0, () => { yaziLevha(y, D, [0, 10, 2048, 180], 20.2, 1.75, { x: -0.4, y: 15.75, z: 0.12, renk: '#ffffff' }); y.ekle('metal', new THREE.CylinderGeometry(1.95, 1.95, 0.22, 48).rotateX(Math.PI / 2), { x: -BE / 2 + 1.5, y: 12.7, z: 0.1, renk: '#d8dada' }); yaziLevha(y, D, [10, 590, 420, 420], 3.9, 3.9, { x: -BE / 2 + 1.5, y: 10.75, z: 0.23 }); y.kutu('metal', 3.2, 3.5, 0.2, { x: BE / 2 - 1.9, y: 11.3, z: 0.1, renk: '#c9a02c' }); yaziLevha(y, D, [470, 600, 370, 400], 3.1, 3.4, { x: BE / 2 - 1.9, y: 11.35, z: 0.22 }); });
  // merdivenler: 2-3, 3-4, 4-5 aralarında
  for (const i of [1, 2, 3]) y.it((BANT[i][1] + BANT[i + 1][0]) / 2, 0, 50.4, 0, () => merdiven(y, 5, TER, 13.2));
  // cam asansör kulesi (5. bant altında, batı ayağın yanında)
  y.it(BANT[4][0] + 6.4, 0, 52.4, 0, () => { y.kutu('cam', 5, 9.6, 4.2, { renk: '#4f9c9c' }); y.kutu('duz', 5.3, 0.3, 4.5, { y: 9.6, renk: '#e2e2dc' }); y.kutu('duz', 5.2, 0.5, 4.4, { renk: '#d9d7cf' }); y.ince(() => { const c = new Ag(); for (const x of [-2.5, -1.25, 0, 1.25, 2.5]) for (const z of [-2.12, 2.12]) c.kutu(x - 0.04, x + 0.04, 0.5, 9.6, z - 0.04, z + 0.04); for (const h of [2.4, 4.8, 7.2]) c.kutu(-2.54, 2.54, h, h + 0.07, -2.15, 2.15); y.ekle('metal', c.geo(), { renk: '#a9c4c4' }); }); });
}

function govdeler(y, D) {
  const ic = s => catiY(s) - KAL - 0.02;
  // ana cam cepheler
  y.it(-1, 0, 40.1, 0, () => camCephe(y, 123.4, TER, () => ic(17.55), { tohum: 7, renkli: 0.085 })); y.it(60.7, 0, -8.35, Math.PI / 2, () => camCephe(y, 96.9, TER, x => ic(Math.min(113.4, Z + 8.35 + x)), { tohum: 21, renkli: 0.1 })); y.it(-62.7, 0, -8.35, -Math.PI / 2, () => camCephe(y, 96.9, TER, x => ic(Math.min(113.4, Z + 8.35 - x)), { tohum: 33, renkli: 0.16 }));
  // teras döşemesi: beyaz alın, taş üst
  const t = new Ag(); t.kutu(-66.25, 66.25, TA, TER, -52, 53.6, true); y.ekle('duz', t.geo(), { uv: 'kutu', renk: '#e6e6e1' }); const u = new Ag(); for (const [a, b, c, d] of [[-66, 66, 40.2, 53.4], [60.8, 66, -54, 40.2], [-66, -62.8, -54, 40.2]]) u.duz([[a, TER + 0.04, c], [b, TER + 0.04, c], [b, TER + 0.04, d], [a, TER + 0.04, d]], [0, 1, 0]); y.ekle(D.zemin, u.geo(), { uv: 'kutu', renk: '#cbc7bc' }); y.ince(() => { const d = new Ag(); for (const x of [-66.3, 66.3]) for (let z = -48; z < 53; z += 4.2) d.kutu(x - 0.02, x + 0.02, TA + 0.02, TER - 0.02, z - 0.02, z + 0.02); for (let x = -64; x < 66; x += 4.2) d.kutu(x - 0.02, x + 0.02, TA + 0.02, TER - 0.02, 53.55, 53.65); y.ekle('duz', d.geo(), { renk: '#a5a6a2' }); });
  // korkuluklar (merdiven ağızları açık)
  { let x = -49.6; for (const i of [1, 2, 3]) { const m = (BANT[i][1] + BANT[i + 1][0]) / 2; y.it((x + m - 2.6) / 2, 0, 53.4, 0, () => korkuluk(y, m - 2.6 - x, TER)); x = m + 2.6; } y.it((x + 66) / 2, 0, 53.4, 0, () => korkuluk(y, 66 - x, TER)); } y.it(66, 0, 33, Math.PI / 2, () => korkuluk(y, 40.8, TER)); y.it(66, 0, -39, Math.PI / 2, () => korkuluk(y, 19.6, TER)); y.it(-66, 0, 24, -Math.PI / 2, () => korkuluk(y, 58, TER)); y.it(-66, 0, -26, -Math.PI / 2, () => korkuluk(y, 34, TER));
  // alt kat: güneyde cam, diğer yönlerde arduvaz
  const al = (L, fn) => { const g = new THREE.PlaneGeometry(L, TA); g.translate(0, TA / 2, 0); fn(g); }; al(116, g => y.ekle('cam', g, { z: 44, renk: '#2b5f62' })); y.ince(() => { const c = new Ag(); for (let x = -58; x <= 58; x += 1.6) c.kutu(x - 0.04, x + 0.04, 0, TA, 44, 44.14); for (const h of [2.6, 4.2]) c.kutu(-58, 58, h, h + 0.07, 44, 44.12); y.ekle('metal', c.geo(), { renk: '#8fa3a3' }); });
  al(95.4, g => { y.ekle(D.arduvaz, g, { x: 58, z: -3.7, don: Math.PI / 2, renk: '#42484f' }); y.ekle(D.arduvaz, g.clone(), { x: -58, z: -3.7, don: -Math.PI / 2, renk: '#42484f' }); }); al(116, g => y.ekle(D.arduvaz, g, { z: -51.4, don: Math.PI, renk: '#42484f' })); 
  const p = new Ag(), pc = new Ag(); for (let i = 0; i < 20; i++) { const x = -56 + i * 5.9; if (i % 5 === 4) continue; p.duz([[x, 3.1, -51.46], [x + 1.9, 3.1, -51.46], [x + 1.9, 4, -51.46], [x, 4, -51.46]], [0, 0, -1]); pc.kutu(x - 0.08, x + 1.98, 3.02, 4.08, -51.45, -51.42); } y.ekle('cam', p.geo(), { uv: 'kutu', renk: '#5a7476' }); y.ekle('metal', pc.geo(), { renk: '#c8cccb' });
  y.ince(() => { for (const [x, z, d] of [[58.06, -38, 1], [58.06, 22, 1], [58.06, 34, 1], [-58.06, -30, -1], [-58.06, 0, -1], [-58.06, 28, -1]]) { y.kutu('metal', 0.1, 2.6, 3.6, { x, z, renk: '#8d9698' }); for (const q of [-0.9, 0.9]) y.kutu('cam', 0.06, 2.35, 1.6, { x: x + d * 0.06, y: 0.1, z: z + q, renk: '#2c3a3c' }); } });
  // yuvarlak kolonlar
  const kol = (x, z) => y.govde('duz', 0.55, 0.55, TA + 0.05, 28, { x, z, renk: '#ecebe6' }); for (let i = 0; i < 12; i++) { const z = 50.5 - i * 6.6; if (z > 13.5) kol(64.6, z); } for (const z of [-32.5, -39.2, -45.9, -52.2]) kol(64.6, z); for (let i = 0; i < 14; i++) kol(-64.6, 46 - i * 7.45); for (let i = 0; i < 18; i++) { const x = -56 + i * 6.7; if (![1, 2, 3].some(j => Math.abs(x - (BANT[j][1] + BANT[j + 1][0]) / 2) < 3.2)) kol(x, 52); }
  // yan merdivenler: doğuda kuzey ucu, batıda iki tane
  y.it(68, 0, -47, Math.PI, () => merdiven(y, 2.6, TER, 13)); y.it(-68, 0, -42, Math.PI, () => merdiven(y, 2.6, TER, 13)); y.it(-68, 0, 27, 0, () => merdiven(y, 2.6, TER, 13)); for (const [x, z] of [[67.4, -46.2], [-67.4, -41.2], [-67.4, 26.2]]) y.kutu('duz', 3.2, 0.5, 2.6, { x, y: TER - 0.5, z, renk: '#dddcd6' });
  // kuzeyde ayaklı havalandırma üniteleri: her aranın önünde
  for (let b = 0; b < 4; b++) y.it((BANT[b][1] + BANT[b + 1][0]) / 2, 0, -61.4, 0, () => { y.kutu('metal', 5.4, 0.22, 2.3, { y: 4.1, renk: '#d3d6d4' }); y.kutu('metal', 3.1, 1.25, 1.9, { x: -0.9, y: 4.32, renk: '#d9d6c6' }); y.kutu('metal', 1.4, 0.8, 1.7, { x: 1.6, y: 4.32, renk: '#c8c6b8' }); const v = new Ag(); for (const z of [-0.8, 0.8]) { v.boru([-0.4, 0, z * 0.4], [-2.3, 4.1, z], 0.11, 8); v.boru([0.4, 0, z * 0.4], [2.3, 4.1, z], 0.11, 8); } y.ekle('metal', v.geo(), { renk: '#c4c8c7' }); y.ince(() => { for (const x of [-1.7, -0.3]) y.govde('metal', 0.55, 0.55, 0.12, 18, { x, y: 5.57, renk: '#4a5051' }); for (let i = 0; i < 6; i++) y.kutu('metal', 2.9, 0.05, 0.04, { x: -0.9, y: 4.5 + i * 0.16, z: 0.97, renk: '#8f9284' }); }); });
}

function karaKutu(y, D) {
  const [x0, x1, z0, z1, H] = [65.8, 80.8, -29.15, 12.35, 14.2], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, G = x1 - x0, L = z1 - z0; const yz = (gen, o) => { const g = new THREE.PlaneGeometry(gen, H); g.translate(0, H / 2, 0); y.ekle(D.arduvaz, g, { renk: '#42484f', ...o }); }; yz(G, { x: cx, z: z1 }); yz(G, { x: cx, z: z0, don: Math.PI }); yz(L, { x: x1, z: cz, don: Math.PI / 2 }); yz(L, { x: x0 + 0.05, z: cz, don: -Math.PI / 2 });
  for (const [w, d, x, z] of [[G, 0.5, cx, z1 - 0.25], [G, 0.5, cx, z0 + 0.25], [0.5, L, x1 - 0.25, cz], [0.5, L, x0 + 0.25, cz]]) y.kutu('metal', w + 0.06, 0.12, d + 0.06, { x, y: H, z, renk: '#3a4147' }); y.kutu(D.cati, G - 1, 0.2, L - 1, { x: cx, y: H - 0.75, z: cz, renk: '#e4e1d6' }); y.ince(() => { const k = new Ag(); for (let i = 1; i < 14; i++) { const x = x0 + 0.5 + i * (G - 1) / 14; k.kutu(x - 0.03, x + 0.03, H - 0.55, H - 0.48, z0 + 0.6, z1 - 0.6); } y.ekle('duz', k.geo(), { renk: '#c9c6ba' }); }); y.engel(cx, cz, G, L, H);
  y.ince(() => { for (const [x, z] of [[70, -20], [74, -8], [72, 3]]) { y.kutu('metal', 2.4, 1.3, 1.8, { x, y: H - 0.55, z, renk: '#cfd0c8' }); y.govde('metal', 0.6, 0.6, 0.15, 18, { x, y: H + 0.75, z, renk: '#4d5354' }); } });
  // doğu yüzünde düzensiz düşey pencereler (beyaz çerçeveli)
  const r = rastgele(14), c = new Ag(), f = new Ag(); for (let k = 0; k < 3; k++) for (let i = 0; i < 13; i++) { if (r() < 0.22) continue; const z = z0 + 2 + i * 3.05 + r() * 1.1, w = 0.75 + r() * 0.5, h = 1.6 + r() * 0.9, a = 1.6 + k * 4.05 + r() * 0.7, X1 = x1 + 0.03; c.duz([[X1, a, z], [X1, a, z + w], [X1, a + h, z + w], [X1, a + h, z]], [1, 0, 0]); const q = 0.11; f.kutu(x1, x1 + 0.12, a - q, a, z - q, z + w + q, true); f.kutu(x1, x1 + 0.12, a + h, a + h + q, z - q, z + w + q, true); f.kutu(x1, x1 + 0.12, a, a + h, z - q, z); f.kutu(x1, x1 + 0.12, a, a + h, z + w, z + w + q); } y.ekle('cam', c.geo(), { uv: 'kutu', renk: '#5d8084' }); y.ekle('duz', f.geo(), { uv: 'kutu', renk: '#e4e6e5' });
  // güney yüzü: ad, levhalar, afişler
  y.it(cx, 0, z1 + 0.09, 0, () => { yaziLevha(y, D, [0, 205, 590, 180], 3.9, 1.2, { x: -4.2, y: 6.4 }); yaziLevha(y, D, [0, 385, 1260, 185], 8.4, 1.25, { x: -1.95, y: 4.9 }); yaziLevha(y, D, [10, 590, 420, 420], 3.6, 3.6, { x: -3.7, y: 9 }); yaziLevha(y, D, [470, 600, 370, 400], 2.9, 3.1, { x: 3, y: 9.3 }); yaziLevha(y, D, [880, 600, 560, 190], 4, 1.45, { x: -4.1, y: 2.6 }); yaziLevha(y, D, [880, 810, 1140, 190], 7.6, 1.45, { x: 2.3, y: 2.6 }); });
  // teras üstünde klima santrali (kutunun güneyinde)
  y.it(64.2, TER, 15.2, 0, () => { y.kutu('metal', 2.2, 1.9, 4, { y: 0.4, renk: '#cfc7a8' }); y.kutu('metal', 2.1, 1.3, 1.5, { y: 1, z: 2.7, renk: '#c3bb9d' }); y.ince(() => { for (let i = 0; i < 7; i++) y.kutu('metal', 0.05, 0.1, 1.6, { x: 1.12, y: 0.7 + i * 0.2, z: -0.8, renk: '#7e7864' }); for (const z of [-1.4, 1.4]) y.kutu('metal', 2, 0.4, 0.2, { z, renk: '#6f7474' }); }); });
}

/** Burma budanmış ardıç */
function burma(y, x, z, h, r) {
  if (y.agacKoy(x, z, h, 'mazi', { y: 0.1 })) return; // oyunda şehrin ağaç düzeni çizer
  y.ince(() => { y.govde('ahsap', 0.07, 0.05, h * 0.9, 6, { x, z, y: 0.1, renk: '#6b5237' }); const n = 11, f = r() * 6; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = f + t * 9.5, q = 0.26 * (1 - t * 0.65), g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const m = 1 + 0.1 * Math.sin(p.getX(k) * 9 + p.getY(k) * 7 + i); p.setXYZ(k, p.getX(k) * m, p.getY(k) * m, p.getZ(k) * m); } const s = 0.52 * (1 - t * 0.55); g.scale(s, h / n * 0.72, s); g.computeVertexNormals(); y.ekle('yaprak', g, { x: x + Math.cos(a) * q, y: 0.45 + t * (h - 0.5), z: z + Math.sin(a) * q, renk: '#4d6a2e', ton: 0.85 + r() * 0.3 }); } }); }
/** Budanmış alçak çit */
function cit(y, x0, z0, x1, z1, gen, h, r) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = Math.max(2, Math.round(L / 0.8)), a = new Ag(), nx = -dz / L, nz = dx / L, K = []; for (let i = 0; i <= n; i++) { const c = [x0 + dx * i / n, z0 + dz * i / n]; K.push([[-0.5, 0], [-0.52, 0.7], [-0.2, 1], [0.2, 1], [0.52, 0.7], [0.5, 0]].map(([p, q]) => [c[0] + nx * p * gen * (0.88 + r() * 0.24), 0.12 + q * h * (0.82 + r() * 0.36), c[1] + nz * p * gen * (0.88 + r() * 0.24)])); } for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const m = (j - 2) / 2; a.duz([K[i][j], K[i + 1][j], K[i + 1][j + 1], K[i][j + 1]], [nx * m, 1 - Math.abs(m) * 0.7, nz * m]); } for (const [k, s] of [[0, -1], [n, 1]]) { a.duz([K[k][0], K[k][1], K[k][4], K[k][5]], [dx * s, 0, dz * s]); a.duz([K[k][1], K[k][2], K[k][3], K[k][4]], [dx * s, 0, dz * s]); } y.ince(() => y.ekle('yaprak', a.geo(), { uv: 'kutu', renk: '#4f6b30' })); }
/** Tek kollu aydınlatma direği */
function direk(y, x, z, don, h = 9) { y.it(x, 0, z, don, () => { y.ince(() => { y.govde('metal', 0.13, 0.075, h, 10, { renk: '#5d676c' }); y.kutu('duz', 0.5, 0.25, 0.5, { renk: '#b7b4ab' }); y.kutu('metal', 1.5, 0.1, 0.34, { x: 0.65, y: h - 0.05, renk: '#5d676c' }); y.kutu('duz', 0.9, 0.03, 0.28, { x: 0.85, y: h - 0.08, renk: '#f1f1e6' }); }); y.lamba(0.85, h - 0.15, 0, '#fff0cf', 3); }); }

function levha(y, mal, Q, h, o) { const g = new THREE.ShapeGeometry(new THREE.Shape(Q.map(a => new THREE.Vector2(a[0], -a[1])))); g.rotateX(-Math.PI / 2); y.ekle(mal, g, { y: h, ...o }); }
const dort = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

function cevre(y, D) {
  const r = rastgele(40); levha(y, D.zemin, [[-88, -62.5], [83, -62.5], [92, -30], [92, 119], [-47, 119], [-47, 126], [-74, 126], [-88, 70]], 0.06, { renk: '#cfcabf' });
  // meydandaki açık renk dört dikdörtgen alan (uydu) ve ince çerçeveleri
  for (const x of [-32, -4.8, 22.4, 48.6]) { levha(y, 'duz', dort(x - 9, x + 9, 80.6, 110.4), 0.1, { renk: '#b9b6ab' }); levha(y, 'zemin', dort(x - 8.6, x + 8.6, 81, 110), 0.14, { renk: '#dedacf' }); }
  // rampa: batı terasından güneye iner
  { const g = new Ag(), k = new Ag(), a = new Ag(), z0 = 53.6, z1 = 126, h = z => TER * (1 - (z - z0) / (z1 - z0)); g.duz([[-70.4, TER + 0.02, z0], [-53.6, TER + 0.02, z0], [-53.6, 0.1, z1], [-70.4, 0.1, z1]], [0, 1, 0]); a.duz([[-53.6, TER + 0.02, z0], [-49.8, TER + 0.02, z0], [-49.8, 0.1, z1], [-53.6, 0.1, z1]], [0, 1, 0]); for (const [x, s] of [[-70.4, -1], [-49.8, 1]]) { k.duz([[x + s * 0.3, 0, z0], [x + s * 0.3, 0, z1], [x + s * 0.3, 0.45, z1], [x + s * 0.3, TER + 0.45, z0]], [s, 0, 0]); k.duz([[x, 0, z0], [x, 0, z1], [x, 0.45, z1], [x, TER + 0.45, z0]], [-s, 0, 0]); k.duz([[x, 0.45, z1], [x + s * 0.3, 0.45, z1], [x + s * 0.3, TER + 0.45, z0], [x, TER + 0.45, z0]], [0, 1, 0]); } k.duz([[-70.7, 0, z0], [-66.2, 0, z0], [-66.2, TER, z0], [-70.7, TER, z0]], [0, 0, -1]); y.ekle('zemin', g.geo(), { uv: 'kutu', renk: '#a3a6a4' }); y.ekle(D.zemin, a.geo(), { uv: 'kutu', renk: '#cf9d80' }); y.ekle('duz', k.geo(), { uv: 'kutu', renk: '#dedcd5' }); y.ince(() => { const m = new Ag(); for (const x of [-70.55, -49.65]) { for (let i = 0; i <= 48; i++) { const z = z0 + (z1 - z0) * i / 48; m.boru([x, h(z) + 0.4, z], [x, h(z) + 1.35, z], 0.03, 5); } for (const q of [0.9, 1.35]) m.boru([x, TER + q, z0], [x, q, z1], 0.035, 5); } y.ekle('metal', m.geo(), { renk: '#c1c6c6' }); }); y.engel(-60.1, 72, 21, 36, 6.6); }
  // çim ve çiçeklikler
  const cim = Q => { levha(y, 'cim', Q, 0.17, { renk: '#5f8038' }); const b = new Ag(); Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / L * 0.09, nz = -(q[0] - p[0]) / L * 0.09; b.duz([[p[0] - nx, 0.21, p[1] - nz], [q[0] - nx, 0.21, q[1] - nz], [q[0] + nx, 0.21, q[1] + nz], [p[0] + nx, 0.21, p[1] + nz]], [0, 1, 0]); for (const s of [-1, 1]) b.duz([[p[0] + s * nx, 0, p[1] + s * nz], [q[0] + s * nx, 0, q[1] + s * nz], [q[0] + s * nx, 0.21, q[1] + s * nz], [p[0] + s * nx, 0.21, p[1] + s * nz]], [nx * s, 0, nz * s]); }); y.ekle('duz', b.geo(), { uv: 'kutu', renk: '#cfccc3' }); };
  cim(dort(67.5, 78.5, 16, 66)); cim(dort(69.5, 79.5, -48.5, -32)); cim([[-45.6, 62], [-36, 62], [-36, 64.4], [-43.2, 64.4], [-43.2, 114.6], [-32, 114.6], [-32, 117], [-45.6, 117]]); cim([[74, 74], [86, 74], [86, 92], [83.4, 92], [83.4, 76.4], [74, 76.4]]); cim([[86, 99], [86, 117], [74, 117], [74, 114.6], [83.4, 114.6], [83.4, 99]]); cim([[-12, 113.4], [40, 115.4], [40, 117.4], [-12, 116.6]]);
  for (const [a, b, c, d] of [[-44.4, 63.2, -44.4, 116], [-43, 63.2, -36.6, 63.2], [-43, 115.8, -32.6, 115.8], [84.7, 76, 84.7, 91.4], [74.6, 75.2, 84, 75.2], [84.7, 99.6, 84.7, 115], [74.6, 115.8, 84.4, 115.8], [-11, 115, 39.4, 116.4], [68.6, 17, 68.6, 65], [69, 65, 77.6, 65]]) cit(y, a, b, c, d, 1.1, 0.62, r);
  for (const [x, z] of [[63.9, 87], [63.9, 106.4]]) { y.govde('duz', 2.9, 2.9, 0.3, 36, { x, z, renk: '#cbc8be' }); y.govde('cim', 2.65, 2.65, 0.04, 32, { x, y: 0.3, z, renk: '#5f7d38' }); y.ince(() => { for (let i = 0; i < 9; i++) { const a = i * 0.698; y.agac(x + Math.cos(a) * 1.7, z + Math.sin(a) * 1.7, 0.8, 'cali', { y: 0.3 }); } }); y.agac(x, z, 4.2, 'cam', { y: 0.3 }); }
  y.kutu('duz', 2.6, 0.5, 2.6, { x: 76, z: 97, renk: '#c9c6bc' });
  for (const [x, z] of [[73, 20], [74.5, 30], [72, 40], [74.5, 50], [73, 60], [75, -36], [76, -44]]) y.agac(x, z, 3.4 + r() * 1.2, 'cinar'); for (const [x, z] of [[70.5, 24], [71, 35], [70.6, 45], [70.8, 55], [71.5, -34.5], [73.2, -40], [71.4, -46], [-41.5, 70], [-41.6, 82], [-41.5, 94], [-41.4, 106], [80.8, 79], [80.6, 88], [80.8, 103], [80.6, 111.6], [-6, 112], [6, 112.2], [18, 112.6], [30, 113.2]]) burma(y, x, z, 2.7 + r() * 0.7, r);
  for (const [x, z, h] of [[-80, -40, 5], [-81, -20, 5.4], [-80, 2, 5], [-81, 24, 5.2]]) y.agac(x, z, h, 'cinar');
  for (const [x, z, d] of [[-39.5, 73, 0], [-39.5, 100, 0], [8.8, 73.5, 0], [35.5, 73.5, 0], [-18.4, 73.5, 0], [70, 72, 2], [81.5, 95, Math.PI], [82, 10, 0], [82.5, 40, Math.PI], [82, -40, Math.PI], [-76, 30, 0], [-76, -10, 0], [-76, -50, 0], [-20, -61.5, -1.57], [30, -61.5, -1.57]]) direk(y, x, z, d);
  // banklar ve çöp kovaları
  y.ince(() => { for (const [x, z, d] of [[-18.4, 86, 1.57], [-18.4, 104, 1.57], [8.8, 86, 1.57], [8.8, 104, 1.57], [35.5, 86, 1.57], [35.5, 104, 1.57]]) y.it(x, 0.08, z, d, () => { for (const q of [-0.8, 0.8]) y.kutu('duz', 0.14, 0.42, 0.44, { x: q, renk: '#8e8d87' }); for (const q of [-0.16, 0, 0.16]) y.kutu('ahsap', 2, 0.05, 0.13, { y: 0.42, z: q, renk: '#8f6a45' }); y.govde('metal', 0.24, 0.26, 0.85, 14, { x: 1.7, renk: '#4c5456' }); }); });
}

export function kur() {
  const y = new Yapici(47), D = dokular(); y.it(-4.39, 0, -0.36, ACI, () => {
    kabuklar(y, D); govdeler(y, D); guney(y, D); karaKutu(y, D); cevre(y, D);
    y.engel(0, -5, 131, 105, 22); y.engel(0, -12, 131, 88, 26.5); y.engel(0, -16, 131, 56, 30.3); y.engel(0, 52, 131, 10, 7.6);
  });
  return y.bitir();
}
