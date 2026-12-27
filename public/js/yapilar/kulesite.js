// Selçuklu Kulesi (Kule Plaza) ve Kule Site AVM
// Taban çizgileri: OSM w128081992 (kule), w527615714 (AVM). Toplam yükseklik 163 m: OSM "ele", Wikimedia Commons "Seljuk Tower".
// Kat bandı, kaburga, taç ve anten oranları Commons fotoğraflarından ve drone görüntüsünden sayıldı:
//   üst koyu bandın üstünde 12 kat, altında 21 kat; 4 kaburga; kat başına 2 yatay beyaz çizgi; kaburga arasında 13 cam.
// Yakın ayrıntı (V sırtlı kaburga, her katta çift derz, tek tek düz camlar, dipte iki sıralı alt cam, baklava levha kaplama):
//   lokalebasen.dk "Kule Plaza Konya" fotoğrafları; cephe bantları, otopark direkleri ve flamalar: avmgezgini.com kapak fotoğrafı; araç sıraları: Esri uydu.
// Tahmini: AVM yüksekliği (15 m), çatı makinelerinin yeri, gece yanan pencereler, baklava levhaların tek tek boyu, araç sayısı ve renkleri.
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

/** Yumuşak lekeler: filtresiz, küçük bir tuvale çizilir ve büyütülerek tek seferde serilir (filtre açıkken her leke ayrı bulanıklık geçişi olur) */
const lekeler = (g, w, h, b, ciz) => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.ceil(w / b / 2)); c.height = Math.max(8, Math.ceil(h / b / 2)); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); ciz(q); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore(); };

/** Aynı çizimi yarı boy tuvale yapar (bellek için) */
const yari = f => (g, w, h, r) => { g.scale(0.5, 0.5); f(g, w * 2, h * 2, r); };

export const OSM = ['w128081992', 'w527615714'];
export const GEZ = { aci: 306, egim: 13, uzaklik: 340, hedefY: 66 };

const MER = [30.2, 40.3], R = 15, KAB = [15, 105, 195, 285], YARI = 12.6; // kaburga yönleri ve yarı açısı (derece)
const RAD = Math.PI / 180;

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
function araba(y, x, z, don, renk, tip) {
  const [govde, cam, tavan, g] = kasaG[tip], n = g.length - 1;
  y.it(x, 0.1, z, don, () => {
    y.ekle('metal', govde, { renk }); y.ekle('cam', cam, { renk: '#273238' }); y.ekle('metal', tavan, { renk });
    for (const a of [-1.32, 1.32]) for (const s of [-1, 1]) { const w = new THREE.CircleGeometry(0.33, 8); if (s < 0) w.rotateY(Math.PI); y.ekle('duz', w, { x: a, y: 0.32, z: s * 0.915, renk: '#1f2225' }); const j = new THREE.CircleGeometry(0.2, 5); if (s < 0) j.rotateY(Math.PI); y.ekle('metal', j, { x: a, y: 0.32, z: s * 0.925, renk: '#b4babc' }); }
    const f = new Ag(); for (const s of [-1, 1]) f.duz([[g[n][0] + 0.02, 0.5, s * 0.36], [g[n][0] + 0.02, 0.5, s * 0.64], [g[n][0] - 0.03, 0.62, s * 0.64], [g[n][0] - 0.03, 0.62, s * 0.36]], [1, 0, 0]); y.ekle('duz', f.geo(), { renk: '#f0f2f0', uv: 'kutu' }); const b = new Ag(); for (const s of [-1, 1]) b.duz([[g[0][0] - 0.03, 0.66, s * 0.4], [g[0][0] - 0.03, 0.66, s * 0.7], [g[0][0] - 0.02, 0.82, s * 0.7], [g[0][0] - 0.02, 0.82, s * 0.4]], [-1, 0, 0]); y.ekle('duz', b.geo(), { renk: '#a01c1c', uv: 'kutu' });
  });
}

/** Dörtgenleri kendi UV'siyle biriktirir */
class Yama {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  dort(a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1, ey = null) { // a sol alt, b sağ alt, c sağ üst, d sol üst (dışarıdan)
    const A = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), B = new THREE.Vector3(...d).sub(new THREE.Vector3(...a)), n = A.cross(B).normalize(); if (ey) { n.x += ey[0]; n.y += ey[1]; n.z += ey[2]; n.normalize(); }
    const t = this.p.length / 3; for (const k of [a, b, c, d]) { this.p.push(k[0], k[1], k[2]); this.n.push(n.x, n.y, n.z); }
    this.u.push(u0, v0, u1, v0, u1, v1, u0, v1); this.i.push(t, t + 1, t + 2, t, t + 2, t + 3); return this;
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}
const kut = (a, r, y) => [Math.sin(a * RAD) * r, y, Math.cos(a * RAD) * r];

/** İki nokta arası çubuk */
function cubuk(y, mal, a, b, r, o = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), h = D.length();
  const g = new THREE.CylinderGeometry(o.r1 ?? r, r, h, o.n || 4, 1, true); g.translate(0, h / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); g.translate(...a);
  y.ekle(mal, g, o);
}

function dokular() {
  // Kule camı: 13 cam x 8 kat. Her katta yüksek pencere şeridi, alçak parapet şeridi, iki beyaz çizgi.
  const cam = ozelMalzeme('kuleCam', 416, 512, yari((g, w, h, r) => {
    const cw = w / 13, kh = h / 8;
    for (let k = 0; k < 8; k++) for (let i = 0; i < 13; i++) for (const [a, b] of [[0, 0.56], [0.56, 0.44]]) {
      const t = 0.9 + r() * 0.2, c = r() < 0.05 ? [52, 98, 112] : [23 * t, 72 * t, 92 * t], x = i * cw;
      g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(x, (k + a) * kh, cw, b * kh);
      g.fillStyle = 'rgba(8,24,32,.4)'; g.fillRect(x, (k + a) * kh, 1.6, b * kh);
    }
    for (let k = 0; k < 8; k++) for (const a of [0, 0.56]) { g.fillStyle = '#d6e2e4'; g.fillRect(0, (k + a) * kh, w, 3.2); }
  }), { puruz: 0.16, metal: 0.35, aydinlatma: 0.05, camIsik: 0.03 });
  const yanan = cam.clone(); yanan.name = 'kuleCamYanan'; yanan.defines = { ...cam.defines, AYDINLATMA: '0.60', CAM_ISIK: '0.62' }; yanan.userData = cam.userData; yanan.shadowSide = cam.shadowSide;
  // Kaburga: krem kompozit levha, her katta yatay derz
  const kab = ozelMalzeme('kuleKaburga', 512, 512, yari((g, w, h, r) => {
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h); const p = h / 2;
    lekeler(g, w, h, 14, g => { for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.55 ? `rgba(150,128,92,${0.03 + r() * 0.07})` : `rgba(255,252,244,${0.05 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 120, 20 + r() * 80, r() * 3, 0, 7); g.fill(); } });
    for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,104,78' : '255,253,246'},${r() * 0.13})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    for (let j = 0; j < 2; j++) { for (let i = 0; i < 46; i++) { const x = r() * w, l = p * (0.12 + r() * 0.6), k = g.createLinearGradient(0, j * p, 0, j * p + l); k.addColorStop(0, `rgba(104,88,62,${0.05 + r() * 0.1})`); k.addColorStop(1, 'rgba(104,88,62,0)'); g.fillStyle = k; g.fillRect(x, j * p, 2 + r() * 10, l); } for (const t of [0, 26]) { g.fillStyle = 'rgba(84,72,54,.72)'; g.fillRect(0, j * p + t, w, 5); g.fillStyle = 'rgba(255,253,246,.45)'; g.fillRect(0, j * p + t + 5, w, 2); } }
  }), { olcek: 7.4, puruz: 0.78, aydinlatma: 0.10 });
  // AVM cephesi: alt yarı gümüş oluklu sac ile kiremit rengi pano bantları, üst yarı baklava desenli açık kaplama
  const avm = ozelMalzeme('kuleAvm', 512, 1024, yari((g, w, h, r) => {
    const Y = Math.floor(h / 3); const sac = (y0, b) => { g.fillStyle = '#c4c8ca'; g.fillRect(0, y0, w, b); for (let k = 0; k < b / 14; k++) { g.fillStyle = 'rgba(52,58,64,.26)'; g.fillRect(0, y0 + k * 14, w, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, y0 + k * 14 + 6, w, 3); } };
    const bolum = (y0, B) => { let yy = y0; for (const [c, o] of B) { const b = o * Y; if (c) { g.fillStyle = '#a9492f'; g.fillRect(0, yy, w, b); for (let k = 0; k < 4; k++) { const v = r(); g.fillStyle = `rgba(${v < 0.5 ? '70,20,10' : '230,130,96'},${0.04 + r() * 0.1})`; g.fillRect(k * w / 4, yy, w / 4, b); g.fillStyle = 'rgba(60,22,14,.5)'; g.fillRect(k * w / 4, yy, 3, b); } g.fillStyle = 'rgba(60,22,14,.35)'; g.fillRect(0, yy + b / 2, w, 2); } else sac(yy, b); g.fillStyle = 'rgba(34,30,28,.55)'; g.fillRect(0, yy, w, 4); yy += b; } for (let k = 0; k < 2; k++) { sac(y0, 0); g.fillStyle = '#c9cdcf'; g.fillRect(k * w / 2 - 14, y0, 28, Y); g.fillStyle = 'rgba(40,44,48,.5)'; g.fillRect(k * w / 2 - 14, y0, 3, Y); g.fillRect(k * w / 2 + 12, y0, 3, Y); } for (let i = 0; i < 150; i++) { const x = r() * w, l = Y * (0.05 + r() * 0.35), k = g.createLinearGradient(0, y0, 0, y0 + l); k.addColorStop(0, `rgba(50,44,38,${0.06 + r() * 0.12})`); k.addColorStop(1, 'rgba(50,44,38,0)'); g.fillStyle = k; g.fillRect(x, y0, 2 + r() * 8, l); } };
    bolum(0, [[0, 0.19], [1, 0.33], [0, 0.18], [1, 0.3]]); bolum(Y, [[0, 0.17], [1, 0.21], [0, 0.13], [1, 0.18], [0, 0.12], [1, 0.19]]);
    g.fillStyle = '#6f6a5e'; g.fillRect(0, 2 * Y, w, h - 2 * Y); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,36,30' : '150,142,124'},${r() * 0.2})`; g.fillRect(r() * w, 2 * Y + r() * Y, 3 + r() * 20, 2 + r() * 6); }
  }), { puruz: 0.55, metal: 0.12, aydinlatma: 0.2 });
  return { cam, yanan, kab, avm };
}

function kule(y, D) {
  const r = rastgele(41);
  y.it(MER[0], 0, MER[1], 0, () => {
    // --- cam gövde: her kat ve cam ayrı; gece birkaç kat ve oda yanar ---
    const katlar = []; for (let k = 0; k < 12; k++) katlar.push([92.4 + k * 3.675, 3.675]); for (let k = 0; k < 21; k++) katlar.push([12.8 + k * 3.7095, 3.7095]);
    const N = new Yama(), Y = new Yama(), cizgi = new Ag(), derz = new Ag();
    katlar.forEach(([y0, h], ki) => {
      const tamKat = r() < 0.07;
      for (let q = 0; q < 4; q++) {
        const a0 = KAB[q] + YARI, ad = (90 - 2 * YARI) / 13; let kalan = 0;
        const kf = (ki * 3 + q) % 8, uk = (q * 4 + ki * 5) % 13;
        for (let i = 0; i < 13; i++) {
          if (kalan > 0) kalan--; else if (r() < (tamKat ? 0.5 : 0.022)) kalan = 2 + (r() * (tamKat ? 10 : 4) | 0);
          const b0 = a0 + i * ad, b1 = b0 + ad, u = (i + uk) / 13, v = kf / 8;
          (kalan > 0 ? Y : N).dort(kut(b0, R, y0), kut(b1, R, y0), kut(b1, R, y0 + h), kut(b0, R, y0 + h), u, v, u + 1 / 13, v + 1 / 8, [(r() - 0.5) * 0.022, (r() - 0.5) * 0.018, (r() - 0.5) * 0.022]);
        }
        for (const t of [0, 0.44]) for (let i = 0; i < 13; i++) { const b0 = a0 + i * ad, b1 = b0 + ad, h0 = y0 + t * h - 0.035, h1 = h0 + 0.07, A = R + 0.09; cizgi.duz([kut(b0, A, h0), kut(b1, A, h0), kut(b1, A, h1), kut(b0, A, h1)], kut((b0 + b1) / 2, 1, 0)); cizgi.duz([kut(b0, R - 0.01, h1), kut(b1, R - 0.01, h1), kut(b1, A, h1), kut(b0, A, h1)], [0, 1, 0]); cizgi.duz([kut(b0, R - 0.01, h0), kut(b1, R - 0.01, h0), kut(b1, A, h0), kut(b0, A, h0)], [0, -1, 0]); }
      }
    });
    y.ekle(D.cam, N.geo(), { uv: 'aynen' }); y.ekle(D.yanan, Y.geo(), { uv: 'aynen' });
    // düşey cam derzleri: ince açık renk çıtalar
    for (let q = 0; q < 4; q++) for (let i = 1; i < 13; i++) { const a = KAB[q] + YARI + i * (90 - 2 * YARI) / 13, w = 0.09; for (const [h0, h1] of [[12.8, 90.7], [92.4, 136.4]]) { const P = [kut(a - w, R - 0.01, h0), kut(a - w, R + 0.045, h0), kut(a + w, R + 0.045, h0), kut(a + w, R - 0.01, h0)], T = P.map(p => [p[0], h1, p[2]]); for (let k = 0; k < 3; k++) derz.duz([P[k], P[k + 1], T[k + 1], T[k]], kut(a + [-90, 0, 90][k], 1, 0)); } }
    y.ince(() => { y.ekle('metal', cizgi.geo(), { renk: '#dbe3e5' }); y.ekle('metal', derz.geo(), { renk: '#a9bcc2' }); });

    // --- koyu ara bantlar (tesisat katları) ---
    for (const [a, b] of [[90.7, 92.4], [11.2, 12.8]]) {
      y.donel('metal', [[R - 0.45, a], [R - 0.45, b]], 96, { renk: '#22272c' });
      y.donel('duz', [[R - 0.45, a - 0.02], [R + 0.16, a - 0.02], [R + 0.16, a - 0.3], [R - 0.1, a - 0.3]], 96, { renk: '#e6e6e0' });
      y.ince(() => { const p = new Ag(); for (let i = 0; i < 88; i++) { const q = i * 360 / 88 + 2; if (KAB.some(k => Math.abs(((q - k + 540) % 360) - 180) < 12.8)) continue; p.boru(kut(q, R - 0.38, a), kut(q, R - 0.38, b), 0.035, 4); } y.ekle('metal', p.geo(), { renk: '#59646a' }); });
    }
    y.ince(() => { for (const [q, i, g] of [[0, 3, 2], [0, 8, 1.4], [1, 5, 2.2], [2, 2, 1.6], [3, 7, 2.4], [3, 3, 1.2]]) { const a = KAB[q] + YARI + 4 + i * 6; y.it(0, 0, 0, a * RAD, () => y.kutu('metal', g, 1.2, 0.3, { y: 90.95, z: R - 0.32, renk: '#8c9398' })); } });

    // --- dört kaburga: altta tam sırt, ortada küt, üstte neredeyse düz ---
    const w = 3.27, zi = 14.95, kes = zt => Math.max(0.02, w * (18.3 - zt) / 3.35);
    const sira = [[0, 18.28], [52, 18.28], [55, 17.5], [100.7, 17.5], [103.3, 15.7], [136.6, 15.7]];
    for (const a of KAB) y.it(0, 0, 0, a * RAD, () => {
      const F = [];
      for (let i = 1; i < sira.length; i++) {
        const [y0, z0] = sira[i - 1], [y1, z1] = sira[i], h0 = kes(z0), h1 = kes(z1);
        F.push([[-w, y0, zi], [-h0, y0, z0], [-h1, y1, z1], [-w, y1, zi]], [[-h0, y0, z0], [h0, y0, z0], [h1, y1, z1], [-h1, y1, z1]], [[h0, y0, z0], [w, y0, zi], [w, y1, zi], [h1, y1, z1]]);
      }
      y.yuzler(D.kab, F, { renk: '#fbf6ea' });
      for (const s of [-1, 1]) y.yuzler(D.kab, [[[s * w, 0, zi - 0.7], [s * w, 0, zi + 0.02], [s * w, 136.6, zi + 0.02], [s * w, 136.6, zi - 0.7]]], { renk: '#d9d4c8' });
      y.ince(() => { for (const s of [-1, 1]) { y.kutu('duz', 0.42, 126.8, 0.62, { x: s * (w + 0.12), y: 9.6, z: zi - 0.12, renk: '#efece2' }); y.kutu('duz', 0.08, 126.8, 0.1, { x: s * (w - 0.14), y: 9.6, z: zi + 0.18, renk: '#8f8a7e' }); } });
    });

    // --- taban: içeri çekik cam, açık renk halka, koyu giriş ---
    { const alt = new Yama(), ck = new Ag(); for (let q = 0; q < 4; q++) for (let i = 0; i < 13; i++) { const ad = (90 - 2 * YARI) / 13, b0 = KAB[q] + YARI + i * ad, b1 = b0 + ad, A = R - 0.28; for (const [h0, h1] of [[5.3, 7.2], [7.2, 9.2], [9.2, 11.2]]) { alt.dort(kut(b0, A, h0), kut(b1, A, h0), kut(b1, A, h1), kut(b0, A, h1), i / 13, (h0 - 5) / 32, (i + 1) / 13, (h1 - 5) / 32, [(r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.02]); ck.duz([kut(b0, A + 0.07, h1 - 0.04), kut(b1, A + 0.07, h1 - 0.04), kut(b1, A + 0.07, h1 + 0.03), kut(b0, A + 0.07, h1 + 0.03)], kut((b0 + b1) / 2, 1, 0)); } if (i) ck.boru(kut(b0, A + 0.02, 5.3), kut(b0, A + 0.02, 11.2), 0.035, 4); } y.ekle(D.cam, alt.geo(), { uv: 'aynen' }); y.ince(() => y.ekle('metal', ck.geo(), { renk: '#c6d2d6' })); }
    y.donel('duz', [[R - 0.9, 4.3], [R + 0.35, 4.3], [R + 0.5, 4.4], [R + 0.5, 5.2], [R + 0.35, 5.32], [R - 0.9, 5.32]], 96, { renk: '#d9d7cf' });
    y.govde('cam', R - 2, R - 2, 4.4, 72, { acik: true, renk: '#1c2830' });
    y.ince(() => { const g = new Ag(); for (let i = 0; i < 24; i++) { const a = i * 15 + 7.5; if (KAB.some(k => Math.abs(((a - k + 540) % 360) - 180) < 13)) continue; y.it(0, 0, 0, a * RAD, () => { y.govde('duz', 0.36, 0.36, 4.35, 28, { z: R - 0.7, renk: '#dedbd2' }); y.govde('duz', 0.5, 0.5, 0.18, 28, { z: R - 0.7, renk: '#b9b6ac' }); }); } for (let i = 0; i < 72; i++) { const a = i * 5; if (KAB.some(k => Math.abs(((a - k + 540) % 360) - 180) < 12)) continue; g.boru(kut(a, R - 1.95, 0), kut(a, R - 1.95, 4.35), 0.04, 5); } for (const h of [2.6, 3.6]) for (let i = 0; i < 72; i++) g.boru(kut(i * 5, R - 1.95, h), kut(i * 5 + 5, R - 1.95, h), 0.035, 4); y.ekle('metal', g.geo(), { renk: '#8f9a9e' }); });

    // --- taç: korkuluklu teras, alt ve üst tambur ---
    y.donel('duz', [[R - 0.1, 136.3], [R + 0.35, 136.4], [R + 0.45, 137.5], [R + 0.1, 137.6], [R + 0.1, 137.45], [12, 137.45]], 112, { renk: '#eeebe2' });
    for (const a of KAB) y.it(0, 0, 0, a * RAD, () => y.prizma('duz', [[-3.6, 14.6], [-2.9, 16.1], [2.9, 16.1], [3.6, 14.6]], 136.3, 137.6, { renk: '#eeebe2' }));
    y.govde('cam', 12.35, 12.35, 1.7, 96, { y: 137.45, acik: true, renk: '#1f3a4a' });
    y.donel('duz', [[12.4, 139.1], [12.9, 139.15], [12.9, 140.8], [12.6, 140.9], [11.2, 140.9]], 96, { renk: '#f1efe8' });
    y.govde(D.yanan, 11.35, 11.35, 2.2, 72, { y: 140.9, acik: true, renk: '#ffffff', uv: 'aynen' });
    y.govde('cam', 11.42, 11.42, 2.0, 72, { y: 141, acik: true, renk: '#2f86b4' });
    y.donel('duz', [[11.4, 143.05], [11.95, 143.1], [11.95, 145.0], [11.6, 145.12], [10.7, 145.12], [10.7, 143.6]], 96, { renk: '#f1efe8' });
    y.govde('duz', 10.75, 10.75, 0.12, 72, { y: 143.55, renk: '#a9aaa6' });
    y.ince(() => {
      y.donel('cam', [[14.75, 137.6], [14.75, 138.7]], 96, { renk: '#9fc3cf' }); y.donel('metal', [[14.8, 138.66], [14.84, 138.74], [14.75, 138.8], [14.66, 138.74], [14.7, 138.66]], 96, { renk: '#e6eaea' });
      for (let i = 0; i < 72; i++) y.it(0, 0, 0, i * 5 * RAD, () => { y.kutu('metal', 0.08, 1.15, 0.08, { y: 137.55, z: 14.78, renk: '#e6eaea' }); y.kutu('metal', 0.1, 2.1, 0.1, { y: 140.95, z: 11.46, renk: '#dbe6ea' }); });
      // terastaki döner merdiven
      y.it(0, 0, 0, 62 * RAD, () => { y.govde('metal', 0.12, 0.12, 8, 6, { y: 137.5, z: 13.7, renk: '#d5dadc' }); for (let i = 0; i < 20; i++) y.it(0, 137.6 + i * 0.27, 13.7, i * 0.5, () => y.kutu('metal', 0.5, 0.06, 1.1, { z: 0.6, renk: '#c9ced0' })); });
      // çukur çatıdaki makineler
      const q = rastgele(9), k = new Ag(); for (let i = 0; i < 15; i++) { const a = i * 24 + q() * 9, m = i % 3 === 2 ? 5.4 : 8.1, p = kut(a, m, 0), g = 1.5 + q() * 1.2, dd = 1.1 + q() * 0.7, h = 0.9 + q() * 0.9; y.it(p[0], 143.62, p[2], a * RAD, () => { y.kutu(i % 4 ? 'metal' : 'duz', g, h, dd, { y: 0.18, renk: ['#c7ccce', '#b3babd', '#dcdcd6'][i % 3] }); for (const x of [-g / 2 + 0.2, g / 2 - 0.2]) y.kutu('metal', 0.12, 0.2, dd, { x, renk: '#6d7478' }); for (const x of g > 2 ? [-g / 4, g / 4] : [0]) { y.govde('metal', 0.4, 0.4, 0.14, 16, { x, y: 0.18 + h, renk: '#596165' }); y.govde('metal', 0.13, 0.13, 0.17, 8, { x, y: 0.18 + h, renk: '#c9ced0' }); } for (let l = 0; l < 5; l++) y.kutu('metal', g - 0.2, 0.05, 0.03, { y: 0.35 + l * h / 6, z: dd / 2 + 0.01, renk: '#80888c' }); }); }
      for (let i = 0; i < 6; i++) { const a = i * 60 + 14, p = kut(a, 9.9, 144.1), t = kut(a + 48, 9.9, 144.1); k.boru(p, t, 0.09, 6); k.boru(kut(a, 9.9, 144.1), kut(a, 6, 144.1), 0.12, 6); } y.ekle('metal', k.geo(), { renk: '#b7bec1' });
      for (let i = 0; i < 6; i++) { const p = kut(i * 61 + 20, 9.7, 0); y.it(p[0], 143.6, p[2], i * 1.3, () => { y.govde('metal', 0.06, 0.06, 1.7, 8, { renk: '#9aa1a5' }); y.donel('duz', [[0.05, 1.62], [0.45, 1.68], [0.8, 1.86], [0.98, 2.12]], 24, { renk: '#e4e6e6' }); y.donel('duz', [[0.98, 2.13], [0.8, 1.88], [0.45, 1.7], [0.05, 1.64]], 24, { renk: '#d3d6d6' }); y.govde('metal', 0.03, 0.03, 0.7, 5, { y: 1.66, renk: '#6c7376' }); }); }
      for (let i = 0; i < 8; i++) { const p = kut(i * 45 + 8, 11.7, 0); y.govde('metal', 0.045, 0.03, 2.6, 6, { x: p[0], y: 144.9, z: p[2], renk: '#d2d6d7' }); y.kutu('duz', 0.28, 1.1, 0.14, { x: p[0], y: 146, z: p[2], don: (i * 45 + 8) * RAD, renk: '#e9ebea' }); }
    });

    // --- anten: dibe doğru açılan dört çift boru ayak, iki halka, ortada direk, tepede verici sepeti ---
    const u = '#e9ebe7', kat2 = [[143.6, 5.1], [146.2, 3.95], [148.8, 2.5], [157.4, 0.32]];
    y.it(0, 0, 0, 15 * RAD, () => {
      const nok = (k, b, s, h) => { const a = k * 90 * RAD, dx = Math.sin(a), dz = Math.cos(a); return [dx * b - dz * s, h, dz * b + dx * s]; };
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) for (let i = 1; i < 4; i++) cubuk(y, 'metal', nok(k, kat2[i - 1][1], s * 0.42 * (i < 3 ? 1 : 0.8), kat2[i - 1][0]), nok(k, kat2[i][1], s * (i < 3 ? 0.42 : 0.12), kat2[i][0]), 0.26, { renk: u, n: 12 });
      for (const i of [1, 2]) for (let k = 0; k < 4; k++) cubuk(y, 'metal', nok(k, kat2[i][1], 0, kat2[i][0]), nok(k + 1, kat2[i][1], 0, kat2[i][0]), 0.2, { renk: u, n: 10 });
      y.ince(() => { for (let k = 0; k < 4; k++) for (let i = 1; i < 9; i++) { const t = i / 9, b = 2.5 + (0.32 - 2.5) * t, h = 148.8 + 8.6 * t; cubuk(y, 'metal', nok(k, b, -0.36 * (1 - t * 0.7), h), nok(k, b, 0.36 * (1 - t * 0.7), h), 0.07, { renk: u, n: 6 }); } });
      y.govde('metal', 0.22, 0.18, 13.8, 14, { y: 143.6, renk: u }); y.govde('metal', 0.42, 0.42, 0.5, 8, { y: 157.2, renk: u });
      y.govde('metal', 0.17, 0.14, 5.4, 12, { y: 157.6, renk: u });
      y.govde('metal', 0.8, 0.8, 0.18, 24, { y: 159.4, renk: u }); y.govde('metal', 0.85, 0.6, 0.22, 24, { y: 162.6, renk: '#c9584a' });
      y.ince(() => { for (let k = 0; k < 8; k++) y.it(0, 159.4, 0, k * 45 * RAD, () => y.kutu('metal', 0.16, 3.3, 0.12, { z: 0.72, renk: '#dfe3e3' })); y.govde('duz', 0.22, 0.22, 0.5, 8, { y: 162.8, renk: '#c22a20' }); });
    });
    y.lamba(0, 163.4, 0, '#ff2a1a', 5); y.lamba(0, 151, 0, '#ff3020', 2.4);
    for (const a of KAB) { const p = kut(a, 16, 0); y.lamba(p[0], 138.4, p[2], '#ff3a28', 2.2); }

    // çarpışma: daireye oturan üç kutu + taç + anten
    y.engel(0, 0, 29.4, 12.4, 137.5, 0); y.engel(0, 0, 12.4, 29.4, 137.5, 0); y.engel(0, 0, 23, 23, 137.5, 0); y.engel(0, 0, 34, 5, 100, 15 * RAD); y.engel(0, 0, 5, 34, 100, 15 * RAD);
    y.engel(0, 0, 21, 21, 145, 15 * RAD); y.engel(0, 0, 7, 7, 151, 15 * RAD); y.engel(0, 0, 2.2, 2.2, 163, 0);
  });
}

function avm(y, D) {
  const H = 15, don = -30.2 * RAD, r = rastgele(77);
  // köşeler AVM'nin kendi eksenine çevrilir (yerel x güneydoğuya, yerel z güneybatıya bakar)
  const L = p => [p[0] * 0.8643 + p[1] * 0.503, -p[0] * 0.503 + p[1] * 0.8643];
  y.it(0, 0, 0, don, () => {
    const anaD = [[-172.35, -81.21], [-153.5, -70.26], [-156.13, -65.76], [-135.89, -54.01], [-133.17, -58.65], [-81.03, -28.33], [-83.46, -24.19], [-63.56, -12.6], [-61.16, -16.7], [-56.59, -14.04], [-13.03, -7.57], [50.47, -115.72], [34.49, -125.02], [24.69, -108.33], [18.86, -111.71], [14.51, -104.3], [7, -108.67], [5.72, -106.47], [-87.89, -160.91], [-89.19, -158.67], [-96.11, -162.69], [-98.23, -159.08], [-112.49, -167.38], [-114.56, -163.85], [-121.52, -167.9]].map(L);
    const gun = [[-56.59, -14.04], [-81.33, 28.08], [-38.48, 53.03], [-36.12, 49], [22.66, 83.2]].map(L), k = L([22.66, 83.2]), n = L([53.29, 31.03]), kuz = L([-13.03, -7.57]), t = L(MER);
    // kulenin doğu yarısı caddeye açık: blok, kulenin çevresinde içeri çekilir
    gun.push([k[0], t[1] + 15.4], [t[0] + 2, t[1] + 15.4], [t[0] + 2, t[1] - 15.4], [n[0], t[1] - 15.4], n, kuz);
    const baklava = []; const duvar = (poly, y0, y1, desen) => {
      let p = poly.slice(); let al = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; al += a[0] * b[1] - b[0] * a[1]; } if (al > 0) p = p.reverse(); // dıştan bakınca soldan sağa
      const Q = new Yama(); let s = 0;
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], g = Math.hypot(b[0] - a[0], b[1] - a[1]); const d = desen(a, b); if (d !== null) Q.dort([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], (s + g) / 16, d, s / 16, d + 0.331); s += g; if (d < 0.05) baklava.push([a, b, y0, y1]); }
      y.ekle(D.avm, Q.geo(), { uv: 'aynen' });
    };
    duvar(anaD, 0, H, (a, b) => (a[1] > -1 && b[1] > -1 && Math.abs(a[0] - b[0]) < 45 && a[0] > -57 ? null : 0.668));
    duvar(gun, 0, H + 0.6, (a, b) => (Math.min(a[0], b[0]) > 40 || (Math.abs(a[1]) < 0.5 && Math.abs(b[1]) < 0.5) ? 0.001 : 0.335));
    y.ince(() => { for (const [a, b, y0, y1] of baklava) baklavaDuvar(y, a, b, y0, y1, r); }); // yakında kabarık levhalar
    y.prizma(D.kab, anaD, H - 0.7, H - 0.6, { renk: '#75777a' }); y.prizma(D.kab, gun, H, H + 0.1, { renk: '#cfd0cc' });
    // parapet kapakları
    const kapak = (p, h, c) => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], g = Math.hypot(b[0] - a[0], b[1] - a[1]); y.kutu(D.kab, g + 0.4, 0.3, 0.7, { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, y: h, don: -Math.atan2(b[1] - a[1], b[0] - a[0]), renk: c }); } };
    kapak(anaD, H, '#c9ccce'); kapak(gun, H + 0.6, '#d6d7d4');
    // doğu kenarındaki açık renk çatı şeridi ve ışıklıklar
    y.kutu(D.kab, 17, 0.16, 104, { x: -24, y: H - 0.55, z: -66, renk: '#b9bcbc' });
    y.ince(() => {
      for (let i = 0; i < 11; i++) y.kutu(D.kab, 0.18, 0.1, 100, { x: -31.5 + i * 1.5, y: H - 0.39, z: -66, renk: '#a3a7a8' });
      for (let i = 0; i < 17; i++) y.kutu(D.kab, 0.2, 0.12, 58, { x: -50 + i * 5.2, y: H + 0.1, z: 31, renk: '#a9adad' });
      for (let i = 0; i < 16; i++) y.kutu('cam', 0.9, 0.2, 13, { x: 14 + i * 1.7, y: H + 0.1, z: 46, renk: '#8d9698' });
    });
    for (const [x, z, g, d] of [[-128, -58, 60, 3.4], [-96, -34, 3.4, 48], [-66, -72, 40, 3.4]]) { y.kutu(D.kab, g, 1.4, d, { x, y: H - 0.6, z, renk: '#d9dad6' }); y.kutu('cam', g - 1, 0.5, d - 0.8, { x, y: H + 0.8, z, renk: '#7fa0ac' }); }
    // klima makineleri (yalnızca çatı çokgeninin içine)
    const icinde = (x, z) => { let c = false; for (let i = 0, j = anaD.length - 1; i < anaD.length; j = i++) { const a = anaD[i], b = anaD[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const ic = (x, z) => icinde(x, z) && icinde(x - 4, z) && icinde(x, z + 4);
    for (let i = 0; i < 60; i++) { const x = -195 + r() * 155, z = -128 + r() * 140; if (!ic(x, z) || !ic(x + 5, z + 5) || !ic(x - 5, z - 5)) continue; const g = 2.4 + r() * 4, d = 2 + r() * 2.6; y.kutu(D.kab, g, 1.6 + r() * 1.4, d, { x, y: H - 0.6, z, renk: i % 3 ? '#b7bcbe' : '#8f979b' }); y.ince(() => { for (const q of g > 4 ? [-g / 4, g / 4] : [0]) { y.govde('metal', 0.62, 0.62, 2.95, 18, { x: x + q, y: H - 0.6, z, renk: '#5b6367' }); y.govde('metal', 0.2, 0.2, 3, 8, { x: x + q, y: H - 0.6, z, renk: '#c5cacc' }); } for (const q of [-1, 1]) y.kutu('metal', g - 0.3, 0.9, 0.05, { x, y: H, z: z + q * (d / 2 + 0.01), renk: '#7d8588' }); }); if (i % 4 === 0) y.ince(() => y.kutu(D.kab, 1.1, 0.8, 9 + r() * 6, { x: x + 3, y: H - 0.5, z, renk: '#c5cacb' })); }
    // iki giriş: yükseltilmiş düz kare saçak, taş kuleler, aralarında cam
    for (const [px, pz] of [L([-143, -68]), L([-70.6, -26])]) y.it(px, 0, pz, 0, () => {
      y.kutu(D.kab, 23.6, 1.1, 23, { y: 19.4, renk: '#54575b' }); y.kutu(D.kab, 24.2, 0.5, 23.6, { y: 20.4, renk: '#c8cbcc' });
      for (const s of [-1, 1]) { y.kutu('duz', 4.4, 5, 7, { x: s * 9.4, z: 8.6, renk: '#8c3a2a' }); y.kutu('duz', 4.4, 9.2, 7, { x: s * 9.4, y: 5, z: 8.6, renk: '#e0b48c' }); y.kutu('duz', 4.4, 5.2, 7, { x: s * 9.4, y: 14.2, z: 8.6, renk: '#a5432e' }); y.ince(() => { y.kutu('cam', 0.7, 6.4, 0.1, { x: s * 9.4, y: 6.4, z: 12.12, renk: '#34464e' }); for (const h of [5, 14.2]) y.kutu('duz', 4.6, 0.16, 7.2, { x: s * 9.4, y: h - 0.08, z: 8.6, renk: '#d9d2c4' }); }); y.kutu('duz', 4.4, 19.4, 4, { x: s * 9.4, z: -8.6, renk: '#b4583c' }); }
      y.kutu('cam', 14.6, 19.4, 0.4, { z: 9.6, renk: '#30505c' }); y.kutu('cam', 22, 4.4, 18, { y: 15, renk: '#3a5a66' });
      y.ince(() => { for (let i = 0; i < 7; i++) y.kutu('metal', 0.18, 19.2, 0.18, { x: -6.6 + i * 2.2, z: 9.9, renk: '#d6dadb' }); for (let i = 1; i < 6; i++) y.kutu('metal', 14.6, 0.16, 0.18, { y: i * 3.2, z: 9.9, renk: '#d6dadb' }); y.kutu('duz', 14.6, 0.4, 5, { y: 4, z: 12, renk: '#d98a3c' }); });
    });
    { const a = L([-135, -53]), b = L([-87, -27]); y.kutu('duz', b[0] - a[0], 0.35, 4.2, { x: (a[0] + b[0]) / 2, y: 4.6, z: (a[1] + b[1]) / 2 + 1.5, renk: '#d98a3c' }); y.ince(() => { for (let i = 0; i <= 9; i++) y.kutu('metal', 0.22, 4.6, 0.22, { x: a[0] + (b[0] - a[0]) * i / 9, z: (a[1] + b[1]) / 2 + 3.3, renk: '#c9b48a' }); }); }
    // güneybatı köşesi: kiremit rengi kule, krem taş panolar
    { const a = L([-81.33, 28.08]); y.kutu('duz', 9, 18, 9, { x: a[0] + 4.3, z: a[1] - 4.3, renk: '#b0553a' }); y.kutu('duz', 9.5, 5, 9.5, { x: a[0] + 4.3, y: 8.4, z: a[1] - 4.3, renk: '#e6d5a4' }); y.kutu('metal', 9.8, 0.5, 9.8, { x: a[0] + 4.3, y: 18, z: a[1] - 4.3, renk: '#c8cbcc' }); }
    // giriş camları (zemin kat vitrinleri)
    y.ince(() => { for (let i = 0; i < 8; i++) y.kutu('cam', 7.2, 3.4, 0.24, { x: -50 + i * 9 - (i > 4 ? 0 : 0), y: 0.3, z: i < 5 ? 65.3 : 60.6, renk: '#2b4550' }); });
    y.yazi('KULESİTE', 17, 3.4, { x: 24, y: H + 1.1, z: 60.1, yaziRenk: '#c8261c' });
    y.kutu('metal', 17, 0.2, 0.3, { x: 24, y: H + 0.95, z: 59.8, renk: '#8a8f92' });
    // çevre kaldırımı
    y.prizma('zemin', [[-64, 6], [-64, 73], [68, 70], [70, -8], [-10, -8]], 0.05, 0.16, { renk: '#b7b3ab' });
    // otopark ve ön meydan aydınlatma direkleri
    y.ince(() => { for (const [x, z] of [[-60, 70], [-30, 71], [0, 69], [30, 68]]) { y.govde('metal', 0.14, 0.08, 11, 6, { x, z, renk: '#9aa0a3' }); y.kutu('metal', 1.6, 0.15, 0.5, { x, y: 11, z, renk: '#9aa0a3' }); } });
    for (const [x, z, h] of [[66, 42, 9], [66.5, 50, 8], [66, 58, 9.5], [60, 66, 8], [50, 67, 9], [38, 67, 7.5]]) y.agac(x, z, h, 'cinar');
    otopark(y);
    // çarpışma
    y.engel(2.7, 48, 117, 30, H + 1); y.engel(-7, 16, 90, 34, H + 1); y.engel(-24, -62, 20, 126, H); y.engel(-105, -55, 145, 90, H); y.engel(-85, -105, 80, 40, H);
    for (const p of [L([-143, -68]), L([-70.6, -26])]) y.engel(p[0], p[1], 24, 24, 21);
  });
}

/** Baklava dizili, farklı boyda ve kabarıklıkta krem levhalar (a'dan b'ye, dış yüz duvarın sağında) */
function baklavaDuvar(y, a, b, y0, y1, r) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.5) return; const ux = dx / L, uz = dz / L, nx = -uz, nz = ux, A = 1.02, B = 0.88, dolu = new Set(), T = [new Ag(), new Ag(), new Ag()], K = new Ag();
  const kirp = P => { for (const [i, s, v] of [[0, 1, 0], [0, -1, -L], [1, 1, y0], [1, -1, -y1]]) { const Q = []; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], dp = s * p[i] - v, dq = s * q[i] - v; if (dp >= 0) Q.push(p); if (dp * dq < 0) { const t = dp / (dp - dq); Q.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } P = Q; if (!P.length) break; } return P; };
  const m = Math.ceil(L / A) + Math.ceil((y1 - y0) / B) + 4, dunya = (p, d) => [a[0] + ux * p[0] + nx * d, p[1], a[1] + uz * p[0] + nz * d];
  for (let j = -m; j < m; j++) for (let i = -m; i < m; i++) { const k = i + ',' + j; if (dolu.has(k)) continue; const bos = (p, q) => !dolu.has((i + p) + ',' + (j + q)); let gi = 1, gj = 1; const z = r(); if (z < 0.24 && bos(1, 0) && bos(0, 1) && bos(1, 1)) gi = gj = 2; else if (z < 0.36 && bos(1, 0)) gi = 2; else if (z < 0.46 && bos(0, 1)) gj = 2;
    for (let p = 0; p < gi; p++) for (let q = 0; q < gj; q++) dolu.add((i + p) + ',' + (j + q)); const e = 0.03, N = (p, q) => [(p - q) * A, y0 + (p + q) * B], P = kirp([N(i + e, j + e), N(i + gi - e, j + e), N(i + gi - e, j + gj - e), N(i + e, j + gj - e)]); if (P.length < 3) continue;
    const d = 0.05 + (r() < 0.4 ? r() * 0.16 : r() * 0.03), g = T[(r() * 3) | 0], O = P.map(p => dunya(p, d)); for (let t = 1; t < O.length - 1; t++) g.duz([O[0], O[t], O[t + 1]], [nx, 0, nz]); for (let t = 0; t < P.length; t++) { const p = P[t], q = P[(t + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1]; const ort = P.reduce((s, v) => [s[0] + v[0] / P.length, s[1] + v[1] / P.length], [0, 0]), c = [(p[0] + q[0]) / 2 - ort[0], (p[1] + q[1]) / 2 - ort[1]]; K.duz([dunya(p, 0.01), dunya(q, 0.01), dunya(q, d), dunya(p, d)], [ux * c[0], c[1], uz * c[0]]); void ex; void ey; } }
  T.forEach((g, i) => y.ekle('duz', g.geo(), { uv: 'kutu', renk: ['#ece4cc', '#e6ddc4', '#f1ead6'][i] })); y.ekle('duz', K.geo(), { uv: 'kutu', renk: '#b3aa92' });
}

/** Güneybatıdaki otopark: araç sıraları, çit adacıkları, projektör direkleri, yol boyunca flamalar (yerel eksen) */
function otopark(y) {
  const r = rastgele(63), RK = ['#e9ebec', '#e4e6e7', '#eef0f0', '#24272b', '#8c9397', '#a3a9ac', '#8a2024', '#31415f', '#5c6468', '#dfe2e3', '#b9bfc2'], c = new Ag(), S = (x0, z0, x1, z1) => c.duz([[x0, 0.12, z0], [x1, 0.12, z0], [x1, 0.12, z1], [x0, 0.12, z1]], [0, 1, 0]);
  { const s = new THREE.Shape([[-206, 2], [-63, 2], [-63, 69], [-206, 69]].map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); y.ekle('zemin', g, { y: 0.06, renk: '#a7a59f' }); }
  const RX = [-83.3, -99.7, -116.1, -132.5, -148.9, -165.3, -181.7, -198]; for (const x of RX) { S(x - 0.05, 31, x + 0.05, 55); for (let i = 0; i <= 9; i++) S(x - 5, 31 + i * 2.6, x + 5, 31.1 + i * 2.6); } for (let i = 0; i <= 38; i++) S(-190 + i * 2.6, 60.5, -189.9 + i * 2.6, 65.5); y.ekle('duz', c.geo(), { uv: 'kutu', renk: '#d9d8d2' });
  y.ince(() => {
    for (const x of RX) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) if (r() < 0.8) araba(y, x + s * 2.55, 32.3 + i * 2.6, s * (r() < 0.75 ? 1 : -1) > 0 ? 0 : Math.PI, RK[(r() * 11) | 0], (r() * 3) | 0); for (let i = 0; i < 38; i++) if (r() < 0.55) araba(y, -188.7 + i * 2.6, 63, r() < 0.7 ? Math.PI / 2 : -Math.PI / 2, RK[(r() * 11) | 0], (r() * 3) | 0);
    for (const x of RX) for (const z of [28.6, 56.8]) { y.kutu('duz', 9.6, 0.2, 1.7, { x, z, renk: '#c4c0b6' }); for (let i = 0; i < 6; i++) { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(0.95, 0.62, 0.72); y.ekle('yaprak', g, { x: x - 3.9 + i * 1.56, y: 0.62, z, don: r() * 6, renk: '#3f5a30', ton: 0.85 + r() * 0.3 }); } }
    // flamalar
    for (let i = 0; i < 12; i++) { const x = -96 - i * 5, z = 67.4; y.govde('metal', 0.07, 0.04, 8, 8, { x, z, renk: '#c9ced0' }); const g = new THREE.PlaneGeometry(1.2, 3.6, 5, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const t = 0.5 - p.getY(k) / 3.6, u = p.getX(k) + 0.6; p.setXYZ(k, u * (1 - 0.3 * t), p.getY(k) - u * t * 0.5, 0.14 * Math.sin(u * 3 + t * 5 + i)); } g.computeVertexNormals(); y.ekle('duz', g, { x, y: 6, z, don: -0.5 + 0.2 * Math.sin(i * 2), renk: i % 4 === 1 ? '#b3262b' : '#e9e9ea' }); const h = g.clone(); h.index.array.reverse(); h.computeVertexNormals(); y.ekle('duz', h, { x, y: 6, z: z - 0.01, don: -0.5 + 0.2 * Math.sin(i * 2), renk: i % 4 === 1 ? '#b3262b' : '#e9e9ea' }); }
  });
  for (const [x, z] of [[-91.5, 43], [-140.7, 43], [-190, 43], [-116, 12], [-165, 12]]) { y.govde('metal', 0.17, 0.09, 17, 14, { x, z, renk: '#9aa1a4' }); y.ince(() => { y.kutu('metal', 3.4, 0.12, 0.14, { x, y: 16.9, z, renk: '#8b9396' }); for (const q of [-1.5, -0.5, 0.5, 1.5]) { y.kutu('metal', 0.62, 0.5, 0.3, { x: x + q, y: 17, z: z + 0.1, renk: '#4c5458' }); y.kutu('duz', 0.52, 0.4, 0.04, { x: x + q, y: 17.05, z: z + 0.27, renk: '#eef0ea' }); } }); y.lamba(x, 17, z, '#ffe9bf', 4); }
  for (const [x, z, h] of [[-91.5, 30, 6], [-107.9, 57, 5], [-124.3, 30, 6.5], [-140.7, 57, 5.4], [-157, 30, 6], [-173.5, 57, 5.2]]) y.agac(x, z, h, 'cinar');
}

export function kur() {
  const y = new Yapici(17), D = dokular();
  kule(y, D); avm(y, D);
  return y.bitir();
}
