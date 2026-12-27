// Kombassan (Bera) Gökdeleni ve bitişik alçak kütlesi — Nişantaşı, Dr. M. Hulusi Baybal Caddesi. Birim metre, y yukarı.
// Kaynak: Wikimedia Commons "Category:Afra Tower" (2006-2010, dört yönden 15 fotoğraf); metalyapi.com proje sayfası (1996, mimar adıyla) ve fotoğrafı;
//   komyapi.com.tr "Kombassan Holding Gökdelen İnşaatı" (1993-1996); sabah.com.tr 18.08.2020 hava fotoğrafı; merhabahaber.com 08.09.2023 fotoğrafı;
//   yükseklik 120 m ve 29 kat: passion-gratte-ciel.net; taban ve yön: OSM w264732321, w264732320 ile Esri uydu görüntüsü.
// Fotoğraftan sayılan: zemin + 12 şerit kat + içeri çekik ara kat + 11 şerit kat + taç; kuzeydoğu yüzü tam cam, güneybatı etek eğimli.
// Yerel eksen: +z güneybatı (eğimli etek ve alçak kütle), -z kuzeydoğu (ana giriş), +x güneydoğu (park), -x kuzeybatı (cadde).
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

export const OSM = ['w264732321', 'w264732320'];
export const GEZ = { aci: 8, egim: 9, uzaklik: 215, hedefY: 54 };

const YON = -38.6 * Math.PI / 180, MER = [8.5, -10.6];
const M = 21 / 17, X = 9.25, Z = 10.5, B = Z - 8 * M;       // panel eni; gövde yarı eni ve yarı boyu; cam köşe ile şeritlerin sınırı
const P = 3.7227, S = 1.72;                                 // kat yüksekliği, cam şerit yüksekliği
const NT = 50.9, NU = 52.75, TA = 93.7, TU = 105.6;         // ara kat altı/üstü, taç altı/üstü
const K = 0.424, etek = y => Z + (NT - y) * K;              // eteğin eğimi
const SERIT = [[5.77, 22], [10, 21], [10 + P, 19], [10 + 2 * P, 18], [10 + 3 * P, 17], [10 + 4 * P, 15], [10 + 5 * P, 14], [10 + 6 * P, 13], [10 + 7 * P, 11], [10 + 8 * P, 10], [10 + 9 * P, 9], [10 + 10 * P, 8]]; // [alt kot, camdan sonraki panel sayısı]
const TB = SERIT[3][0], NIS = SERIT[2][0] + S, NZ = -Z + 2 * M, NX = X - 2.2; // cam yüzün altı; köşe nişlerinin tepesi ve içi
const EK = 13.6, EX = 8.8, EZ = 37.05;                      // alçak kütle: yükseklik, yarı en, ön yüz

const KOSE_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
class Ag {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  /** Düz çokgen (dışbükey); yon: görünmesi gereken taraf */
  duz(Q, yon, U = KOSE_UV, e = null) {
    const [a, b, c] = Q, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const L = Math.hypot(x, y, z) || 1, ters = x * yon[0] + y * yon[1] + z * yon[2] < 0, s = (ters ? -1 : 1) / L; x *= s; y *= s; z *= s;
    if (e) { x += e[0]; y += e[1]; z += e[2]; const q = Math.hypot(x, y, z); x /= q; y /= q; z /= q; }
    const t = this.p.length / 3, m = Q.length; for (let i = 0; i < m; i++) { const j = ters ? m - 1 - i : i, q = Q[j], u = U[j]; this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.u.push(u[0], u[1]); }
    for (let i = 1; i < m - 1; i++) this.i.push(t, t + i, t + i + 1);
  }
  /** Köşe normalleri verilen dörtgen (saat yönünün tersi sıralı) */
  yumusak(Q, N, U) { const t = this.p.length / 3; for (let i = 0; i < 4; i++) { this.p.push(...Q[i]); this.n.push(...N[i]); this.u.push(...U[i]); } this.i.push(t, t + 1, t + 2, t, t + 2, t + 3); }
  boru(a, b, r, k = 5) {
    const A = new THREE.Vector3(...a), C = new THREE.Vector3(...b), d = C.clone().sub(A).normalize(), s = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e = s.cross(d).normalize(), g = d.clone().cross(e), t = this.p.length / 3;
    for (let i = 0; i <= k; i++) { const q = i / k * Math.PI * 2, c = Math.cos(q), w = Math.sin(q), x = e.x * c + g.x * w, y = e.y * c + g.y * w, z = e.z * c + g.z * w; this.p.push(A.x + x * r, A.y + y * r, A.z + z * r, C.x + x * r, C.y + y * r, C.z + z * r); this.n.push(x, y, z, x, y, z); this.u.push(i & 1, 0, i & 1, 1); if (i < k) { const j = t + i * 2; this.i.push(j, j + 2, j + 3, j, j + 3, j + 1); } }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}

function dokular() {
  // Alüminyum kompozit levha: 8 panel eninde, 4 ayrı sıra; her sıranın çevresinde derz
  const panel = ozelMalzeme('komPanel', 1024, 1024, (g, w, h, r) => {
    const pw = w / 8, ph = h / 4;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
      const x = i * pw, y = j * ph, t = 0.955 + r() * 0.07, q = g.createLinearGradient(x, y, x + pw * 0.4, y + ph);
      q.addColorStop(0, `rgb(${212 * t},${214 * t},${213 * t})`); q.addColorStop(0.55, `rgb(${205 * t},${207 * t},${207 * t})`); q.addColorStop(1, `rgb(${196 * t},${197 * t},${195 * t})`); g.fillStyle = q; g.fillRect(x, y, pw, ph);
      for (let k = 0; k < 9; k++) { const l = ph * (0.15 + r() * 0.7), a = x + r() * pw, d = g.createLinearGradient(0, y, 0, y + l); d.addColorStop(0, `rgba(92,86,76,${0.05 + r() * 0.11})`); d.addColorStop(1, 'rgba(92,86,76,0)'); g.fillStyle = d; g.fillRect(a, y, 1.5 + r() * 6, l); }
    }
    for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '96,94,90' : '244,246,246'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 2); }
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(74,74,72,.78)'; g.fillRect(i * pw - 1.5, 0, 3, h); g.fillStyle = 'rgba(250,251,251,.4)'; g.fillRect(i * pw + 1.5, 0, 1.5, h); } g.fillStyle = 'rgba(74,74,72,.78)'; g.fillRect(w - 1.5, 0, 1.5, h);
    for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(74,74,72,.72)'; g.fillRect(0, j * ph, w, 3); g.fillRect(0, (j + 1) * ph - 3, w, 3); }
  }, { puruz: 0.42, metal: 0.22, aydinlatma: 0.1 });
  // Yansıtıcı mavi-yeşil cam: çift sıralar pencere, tek sıralar döşeme önü
  const cam = ozelMalzeme('komCam', 512, 512, (g, w, h, r) => {
    const c = w / 8;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const t = 0.88 + r() * 0.24, a = j % 2 ? [42, 98, 112] : [25, 76, 94], x = i * c, y = j * c, q = g.createLinearGradient(x, y, x + c * (r() - 0.3), y + c), k = 1.1 + r() * 0.14;
      q.addColorStop(0, `rgb(${a[0] * t * k},${a[1] * t * k},${a[2] * t * k})`); q.addColorStop(1, `rgb(${a[0] * t},${a[1] * t},${a[2] * t})`); g.fillStyle = q; g.fillRect(x, y, c, c);
      const q2 = g.createLinearGradient(x, y, x + c, y + c * 0.6); q2.addColorStop(0, 'rgba(160,205,212,0)'); q2.addColorStop(0.5, `rgba(160,205,212,${0.03 + r() * 0.05})`); q2.addColorStop(1, 'rgba(160,205,212,0)'); g.fillStyle = q2; g.fillRect(x, y, c, c);
    }
    for (let i = 0; i <= 8; i++) { g.fillStyle = 'rgba(6,22,30,.62)'; g.fillRect(i * c - 1, 0, 2, h); g.fillRect(0, i * c - 1, w, 2); }
  }, { puruz: 0.13, metal: 0.42, aydinlatma: 0.05, camIsik: 0.03 });
  const yanan = cam.clone(); yanan.name = 'komCamYanan'; yanan.defines = { ...cam.defines, AYDINLATMA: '0.60', CAM_ISIK: '0.62' }; yanan.userData = cam.userData; yanan.shadowSide = cam.shadowSide;
  return { panel, cam, yanan };
}

/** Yüz: yerel (a, y) düzleminden dünyaya. n: dış yön; f(a, y, d) → köşe (d dışa doğru) */
const YUZ = {
  gd: { n: [1, 0, 0], f: (a, y, d = 0) => [X + d, y, a] }, kb: { n: [-1, 0, 0], f: (a, y, d = 0) => [-X - d, y, a] },
  kd: { n: [0, 0, -1], f: (a, y, d = 0) => [a, y, -Z - d] }, gb: { n: [0, 0, 1], f: (a, y, d = 0) => [a, y, Z + d] },
};

class Cephe {
  constructor(r) { this.r = r; this.panel = new Ag(); this.cam = new Ag(); this.yanan = new Ag(); this.sira = 0; }
  /** Levha bandı: [a,y] köşeleri verilen dörtgen; düşey derzler panel enine oturur */
  bant(f, n, Q, a0 = B, m = M) {
    const y0 = Math.min(...Q.map(q => q[1])), y1 = Math.max(...Q.map(q => q[1])), v = (this.sira = (this.sira + 1) % 4) / 4, k = (this.sira * 3 + (y0 | 0)) % 8;
    this.panel.duz(Q.map(q => f(q[0], q[1])), n, Q.map(q => [((q[0] - a0) / m + k) / 8, v + 0.25 * (0.002 + 0.996 * (q[1] - y0) / (y1 - y0))]));
  }
  dik(f, n, a, b, y0, y1, a0, m) { this.bant(f, n, [[a, y0], [b, y0], [b, y1], [a, y1]], a0, m); }
  /** Cam sırası: her cam ayrı ve çok az eğik (yansıma dalgalanır); isik: yanma olasılığı */
  camlar(f, n, a0, adet, y0, y1, m = M, o = {}) {
    const r = this.r, tek = o.tek ? 1 : 0, e = o.egik ?? 0.02; let kalan = 0;
    for (let i = 0; i < adet; i++) {
      if (kalan > 0) kalan--; else if (r() < (o.isik ?? 0.035)) kalan = 1 + (r() * 3 | 0);
      const a = a0 + i * m, b = a + m, u = (r() * 8 | 0) / 8, v = ((r() * 4 | 0) * 2 + (tek ? 0 : 1)) / 8, w = 0.125;
      (kalan > 0 && !tek ? this.yanan : this.cam).duz([f(a, y0), f(b, y0), f(b, y1), f(a, y1)], n, [[u, v], [u + w, v], [u + w, v + w], [u, v + w]], [(r() - 0.5) * e, (r() - 0.5) * e * 0.8, (r() - 0.5) * e]);
    }
  }
}

function govde(y, D, r) {
  const C = new Cephe(r), koyu = new Ag();
  // --- güneydoğu ve kuzeybatı yüzleri: köşede tam cam, eteğe doğru cam şerit + levha bant ---
  for (const ad of ['gd', 'kb']) {
    const { f, n } = YUZ[ad];
    C.dik(f, n, NZ, etek(0.5), 0, 0.95); C.camlar(f, n, NZ, 26, 0.95, 3.3, M, { isik: 0.3 }); C.bant(f, n, [[NZ + 26 * M, 0.95], [etek(0.95), 0.95], [etek(3.3), 3.3], [NZ + 26 * M, 3.3]]);
    let alt = 3.3;
    SERIT.forEach(([y0, m], i) => {
      const a = i < 3 ? NZ : B, son = B + m * M, y1 = y0 + S;
      const ba = i < 3 ? NZ : i === 3 ? -Z : B; // f4'ün altındaki bant köşeye kadar gider
      C.bant(f, n, [[ba, alt], [etek(alt), alt], [etek(y0), y0], [ba, y0]]);
      const sol = i === 3 ? -Z : a; C.camlar(f, n, sol, Math.round((son - sol) / M), y0, y1, M, { isik: 0.07 });
      C.bant(f, n, [[son, y0], [etek(y0), y0], [etek(y1), y1], [son, y1]]);
      alt = y1;
    });
    C.bant(f, n, [[B, alt], [etek(alt), alt], [etek(NT), NT], [B, NT]]);
    // cam köşe, ara katın altı ve üstü
    for (let i = 4; i < 12; i++) { const y0 = SERIT[i][0]; C.camlar(f, n, -Z, 9, y0 - (P - S), y0, M, { tek: 1 }); C.camlar(f, n, -Z, 9, y0, y0 + S, M, { isik: 0.05 }); }
    C.camlar(f, n, -Z, 9, NT - (P - S) + 0.02, NT, M, { tek: 1 });
    for (let j = 0; j < 11; j++) { const y0 = NU + j * P, y1 = y0 + P - S; C.dik(f, n, B, Z, y0, y1); C.camlar(f, n, B, 8, y1, y0 + P, M, { isik: 0.05 }); C.camlar(f, n, -Z, 9, y0, y1, M, { tek: 1 }); C.camlar(f, n, -Z, 9, y1, y0 + P, M, { isik: 0.05 }); }
  }
  // --- kuzeydoğu: metal kaidenin üstünde baştan sona cam ---
  { const { f, n } = YUZ.kd, m = 2 * X / 15;
    C.dik(f, n, -X, X, NIS, TB, -X, m);
    for (let i = 3; i < 12; i++) { const y0 = SERIT[i][0]; if (i > 3) C.camlar(f, n, -X, 15, y0 - (P - S), y0, m, { tek: 1 }); C.camlar(f, n, -X, 15, y0, y0 + S, m, { isik: 0.04 }); }
    C.camlar(f, n, -X, 15, NT - (P - S) + 0.02, NT, m, { tek: 1 });
    for (let j = 0; j < 11; j++) { const y0 = NU + j * P; C.camlar(f, n, -X, 15, y0, y0 + P - S, m, { tek: 1 }); C.camlar(f, n, -X, 15, y0 + P - S, y0 + P, m, { isik: 0.04 }); } }
  // --- güneybatı: levha ızgara, ortada üç panel eninde cam şerit ---
  { const { f, n } = YUZ.gb, m = 2 * X / 15, h = P / 2;
    for (let j = 0; j < 22; j++) { const y0 = NU + j * h; C.dik(f, n, -X, -X + 6 * m, y0, y0 + h, -X, m); C.dik(f, n, X - 6 * m, X, y0, y0 + h, -X, m); C.camlar(f, n, -X + 6 * m, 3, y0, y0 + h, m, { tek: j % 2 ? 0 : 1, isik: 0.12 }); }
    // eğimli etek: kenar kaburgalarının arasında 25 cm içeride
    const c = Math.cos(Math.atan(K)), s = Math.sin(Math.atan(K)), g = (a, yy, d = 0) => [a, yy + (d - 0.25) * s, etek(yy) + (d - 0.25) * c], en = [0, s, c], ic = X - 0.85;
    const N = 19, y0 = 13.2, dh = (NT - y0) / N;
    for (let j = 0; j < N; j++) { const a = y0 + j * dh, b = a + dh, cm = j >= 2 && j < N - 1; if (cm) { C.dik(g, en, -ic, -X + 6 * m, a, b, -X, m); C.dik(g, en, X - 6 * m, ic, a, b, -X, m); C.camlar(g, en, -X + 6 * m, 3, a, b, m, { tek: j % 2 ? 0 : 1, isik: 0.1, egik: 0.03 }); } else C.dik(g, en, -ic, ic, a, b, -X, m); }
    for (const t of [-1, 1]) { // kaburga: yerden ara kata
      const k = (d, yy, o) => [t * (X - d), yy + o * s, etek(yy) + o * c];
      for (let j = 0; j < 12; j++) { const a = j * NT / 12, b = a + NT / 12, v = (j % 4) / 4 + 0.001, U = [[0.03, v], [0.095, v], [0.095, v + 0.248], [0.03, v + 0.248]];
        C.panel.duz([k(0, a, 0), k(0.85, a, 0), k(0.85, b, 0), k(0, b, 0)], en, U); C.panel.duz([k(0.85, a, 0), k(0.85, a, -0.35), k(0.85, b, -0.35), k(0.85, b, 0)], [-t, 0, 0], U); }
      koyu.duz([k(0.86, 12, -0.235), k(0.98, 12, -0.235), k(0.98, NT, -0.235), k(0.86, NT, -0.235)], en);
    } }
  // --- içeri çekik ara kat: cam, düşey çıta, açık renk alt ve üst dudak ---
  { const g = 0.45, L = new Ag(), cita = new Ag();
    for (const [f, n, a, b, k] of [[(q, yy) => [X - g, yy, q], [1, 0, 0], -Z + g, Z - g, 17], [(q, yy) => [-X + g, yy, q], [-1, 0, 0], -Z + g, Z - g, 17], [(q, yy) => [q, yy, -Z + g], [0, 0, -1], -X + g, X - g, 15], [(q, yy) => [q, yy, Z - g], [0, 0, 1], -X + g, X - g, 15]]) {
      const m = (b - a) / k; C.camlar(f, n, a, k, NT, NU, m, { isik: 0.1 }); for (let i = 0; i <= k; i++) { const p = f(a + i * m, NT), q = f(a + i * m, NU); cita.boru(p.map((v, j) => v + n[j] * 0.03), q.map((v, j) => v + n[j] * 0.03), 0.05, 4); } }
    for (const [yy, yo] of [[NT, 1], [NU, -1]]) for (const [x0, x1, z0, z1] of [[X - g, X, -Z, Z], [-X, -X + g, -Z, Z], [-X, X, Z - g, Z], [-X, X, -Z, -Z + g]]) L.duz([[x0, yy, z0], [x1, yy, z0], [x1, yy, z1], [x0, yy, z1]], [0, yo, 0]);
    y.ekle('duz', L.geo(), { renk: '#c9c8c2' }); y.ince(() => y.ekle('metal', cita.geo(), { renk: '#c3ccce' }));
    for (const [yy, h] of [[NT - 0.1, 0.12], [NU - 0.02, 0.14]]) for (const t of [-1, 1]) { y.kutu('duz', 0.1, h, 2 * Z + 0.12, { x: t * (X + 0.03), y: yy, renk: '#dcdbd5' }); y.kutu('duz', 2 * X + 0.12, h, 0.1, { z: t * (Z + 0.03), y: yy, renk: '#dcdbd5' }); } }
  y.ekle(D.panel, C.panel.geo(), { uv: 'aynen' }); y.ekle(D.cam, C.cam.geo(), { uv: 'aynen' }); y.ekle(D.yanan, C.yanan.geo(), { uv: 'aynen' }); y.ekle('duz', koyu.geo(), { renk: '#2b2e30' });
  // açık kanatlar (fotoğraflarda her cephede birkaç pencere dışa açık)
  y.ince(() => { for (const [t, a, k] of [[1, 9, 1], [1, 17, 2], [1, 6, 7], [-1, 12, 2], [-1, 5, 5], [1, 4, 20]]) { const yy = k < 12 ? SERIT[k][0] : NU + (k - 12) * P + P - S, z = B + a * M / 1.6; y.donustur(new THREE.Matrix4().makeRotationZ(-t * -0.42).setPosition(t * (X + 0.03), yy + S - 0.05, z), () => y.kutu('cam', 0.05, S - 0.15, M - 0.1, { y: -(S - 0.15), renk: '#1d4654' })); } });
}

function kaide(y, D, r) {
  const C = new Cephe(r), m = M, taban = new Ag();
  // köşe nişleri ve yuvarlak kolonlar
  for (const t of [-1, 1]) {
    for (let j = 0; j < 5; j++) { const y0 = j * NIS / 5, y1 = y0 + NIS / 5; C.dik((a, yy) => [t * a, yy, NZ], [0, 0, -1], NX, X, y0, y1, NX, 1.1); C.dik((a, yy) => [t * NX, yy, a], [t, 0, 0], -Z, NZ, y0, y1, -Z, M); }
    taban.duz([[t * NX, NIS, -Z], [t * X, NIS, -Z], [t * X, NIS, NZ], [t * NX, NIS, NZ]], [0, -1, 0]);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 28; i++) { const o = q => { const a = q * Math.PI / 14; return [Math.sin(a), Math.cos(a)]; }, a = o(i), b = o(i + 1), kx = t * (NX + 1.15), kz = NZ - 1.2, y0 = j * NIS / 5, y1 = y0 + NIS / 5, v = (j % 4) / 4, u0 = 0.004 + (i % 14) * 0.00835, u1 = u0 + 0.00835; C.panel.yumusak([[kx + 0.65 * a[0], y0, kz + 0.65 * a[1]], [kx + 0.65 * b[0], y0, kz + 0.65 * b[1]], [kx + 0.65 * b[0], y1, kz + 0.65 * b[1]], [kx + 0.65 * a[0], y1, kz + 0.65 * a[1]]], [a, b, b, a].map(q => [q[0], 0, q[1]]), [[u0, v], [u1, v], [u1, v + 0.25], [u0, v + 0.25]]); }
    y.ince(() => { y.govde('duz', 0.74, 0.74, 0.12, 36, { x: t * (NX + 1.15), z: NZ - 1.2, renk: '#8c8d8b' }); });
    for (let j = 0; j < 5; j++) C.dik((a, yy) => [t * a, yy, -Z], [0, 0, -1], 3 * m, NX, j * NIS / 5, (j + 1) * NIS / 5, 3 * m, 1.115);
  }
  // kademeli anahtar deliği niş: dört basamak içeri, ortada dar cam
  const yol = i => { const d = i * 0.42, u = 2.2 - d, w = 3.3 - d, k = d * 0.42; return [[-w, 0], [-w, 7.4 + k], [-u, 8.9 + k], [-u, 14.2 - d], [u, 14.2 - d], [u, 8.9 + k], [w, 7.4 + k], [w, 0]]; };
  const halka = (dis, ic, z) => { for (let i = 0; i < 7; i++) C.panel.duz([[dis[i][0], dis[i][1], z], [dis[i + 1][0], dis[i + 1][1], z], [ic[i + 1][0], ic[i + 1][1], z], [ic[i][0], ic[i][1], z]], [0, 0, -1], [[0.02, 0.27], [0.1, 0.27], [0.1, 0.48], [0.02, 0.48]]); };
  { const D0 = yol(0), dis = [[-3 * m, 0], [-3 * m, 7.4], [-3 * m, 8.9], [-3 * m, NIS], [3 * m, NIS], [3 * m, 8.9], [3 * m, 7.4], [3 * m, 0]]; halka(dis, D0, -Z);
    for (let i = 0; i < 4; i++) { const a = yol(i), z0 = -Z + i * 0.24, z1 = z0 + 0.24; for (let j = 0; j < 7; j++) { const [p, q] = [a[j], a[j + 1]], nx = q[1] - p[1], ny = -(q[0] - p[0]); C.panel.duz([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], [nx, ny, 0], [[0.15, 0.52], [0.23, 0.52], [0.23, 0.7], [0.15, 0.7]]); } halka(a, yol(i + 1), z1); }
    const a = yol(4), zc = -Z + 0.96; for (let j = 0; j < 7; j++) { const y0 = 0.1 + j * 1.77, y1 = Math.min(y0 + 1.77, 12.52), w = y1 < 9.3 ? 1.62 : 0.52; C.camlar((q, yy) => [q, yy, zc], [0, 0, -1], -w, w > 1 ? 3 : 1, y0, y1, w > 1 ? 1.08 : 1.04, { tek: j % 2, isik: 0.3 }); } }
  y.ekle(D.panel, C.panel.geo(), { uv: 'aynen' }); y.ekle(D.cam, C.cam.geo(), { uv: 'aynen' }); y.ekle(D.yanan, C.yanan.geo(), { uv: 'aynen' }); y.ekle('duz', taban.geo(), { renk: '#8f908d' });
  y.ince(() => { const g = new Ag(); for (let j = 1; j < 5; j++) for (const t of [-1, 1]) { const yy = j * NIS / 5, x0 = yy > 8.9 ? 2.2 : 3.3; g.duz([[t * x0, yy - 0.015, -Z - 0.012], [t * 3 * m, yy - 0.015, -Z - 0.012], [t * 3 * m, yy + 0.015, -Z - 0.012], [t * x0, yy + 0.015, -Z - 0.012]], [0, 0, -1]); } y.ekle('duz', g.geo(), { renk: '#5e5f5e' }); });
}

/** Kuzeydoğu girişi: yay planlı cam rüzgârlık, kenarları kalkık cam çatı */
function giris(y, D) {
  y.it(0, 0, -Z, Math.PI, () => { // burada +z dışarı
    const pr = [[-3.6, 3.62], [-2.7, 3.7], [-1.9, 4.05], [-1.2, 4.75], [-0.6, 5.6], [0, 6.35], [0.6, 5.6], [1.2, 4.75], [1.9, 4.05], [2.7, 3.7], [3.6, 3.62]], c = new Ag(), alt = new Ag(), kn = new Ag();
    for (let i = 0; i < 10; i++) { const [a, b] = [pr[i], pr[i + 1]], n = [-(b[1] - a[1]), b[0] - a[0], 0]; for (let j = 0; j < 4; j++) { const z0 = -0.3 + j * 1.25, z1 = z0 + 1.25, u = ((i + j * 3) % 8) / 8; c.duz([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], n, [[u, 0.125], [u + 0.125, 0.125], [u + 0.125, 0.25], [u, 0.25]]); } alt.duz([[a[0], a[1] - 0.12, -0.3], [b[0], b[1] - 0.12, -0.3], [b[0], b[1] - 0.12, 4.7], [a[0], a[1] - 0.12, 4.7]], [-n[0], -n[1], 0]); kn.duz([[a[0], a[1] - 0.2, 4.72], [b[0], b[1] - 0.2, 4.72], [b[0], b[1] + 0.06, 4.72], [a[0], a[1] + 0.06, 4.72]], [0, 0, 1]); }
    y.ekle(D.cam, c.geo(), { uv: 'aynen', renk: '#b8dcd8' }); y.ekle('duz', alt.geo(), { renk: '#9fa6a5' }); y.ekle('duz', kn.geo(), { renk: '#e4e3dd' });
    // yay planlı cam: orta kapı düz, yanlar kavisli
    const N = 10, yy = a => [2.75 * Math.sin(a), 1.35 + 2.5 * Math.cos(a)], g = new Ag(), ct = new Ag();
    const Q = [[-2.75, -0.2], ...Array.from({ length: N + 1 }, (_, i) => yy(-1.571 + i * 3.142 / N)), [2.75, -0.2]];
    for (let i = 0; i < Q.length - 1; i++) { const [a, b] = [Q[i], Q[i + 1]], n = [-(b[1] - a[1]), 0, b[0] - a[0]], u = (i % 8) / 8; g.duz([[a[0], 0.1, a[1]], [b[0], 0.1, b[1]], [b[0], 3.35, b[1]], [a[0], 3.35, a[1]]], n, [[u, 0], [u + 0.125, 0], [u + 0.125, 0.125], [u, 0.125]]); }
    y.ekle(D.yanan, g.geo(), { uv: 'aynen', renk: '#ffffff' });
    y.prizma('duz', Q.map(q => [q[0] * 1.03, q[1] * 1.02]), 3.3, 3.68, { renk: '#d9d8d2' });
    y.ince(() => { Q.forEach((q, i) => { if (i % 2) ct.boru([q[0] * 1.012, 0.1, q[1] * 1.012], [q[0] * 1.012, 3.35, q[1] * 1.012], 0.055, 6); }); for (let i = 0; i < Q.length - 1; i++) ct.boru([Q[i][0] * 1.01, 2.35, Q[i][1] * 1.01], [Q[i + 1][0] * 1.01, 2.35, Q[i + 1][1] * 1.01], 0.035, 5); for (const p of pr) ct.boru([p[0], p[1] + 0.02, -0.3], [p[0], p[1] + 0.02, 4.7], 0.04, 5); for (const t of [-1, 1]) ct.boru([t * 3.4, 0, 0.6], [t * 3.4, 3.6, 0.6], 0.07, 8); y.ekle('metal', ct.geo(), { renk: '#c9cdcc' }); });
    { const u = new Ag(); u.duz([[-1.9, 3.68, 3.2], [1.9, 3.68, 3.2], [1.2, 4.6, 3.2], [0, 6.1, 3.2], [-1.2, 4.6, 3.2]], [0, 0, 1], [[0, 0], [0.4, 0], [0.33, 0.1], [0.2, 0.24], [0.07, 0.1]]); y.ekle(D.cam, u.geo(), { uv: 'aynen', renk: '#ffffff' }); }
    y.engel(0, 2, 6, 4.5, 5);
    y.lamba(0, 3.1, 4.3, '#ffe6bd', 5); y.lamba(-5.5, 3.2, 5, '#fff0d2', 2.5); y.lamba(5.5, 3.2, 5, '#fff0d2', 2.5);
    y.ince(() => { for (const t of [-1, 1]) { y.govde('metal', 0.05, 0.07, 3, 10, { x: t * 5.5, z: 5, renk: '#2e3336' }); y.govde('duz', 0.42, 0.16, 0.22, 18, { x: t * 5.5, y: 3, z: 5, renk: '#d8d4c8' }); }
      for (let i = 0; i < 6; i++) { const z = 1.6 + i * 1.35; y.govde('duz', 0.52, 0.4, 0.55, 14, { x: 8.6, z, renk: '#c5b8a0' }); y.agac(8.6, z, 1.1, 'cali', { y: 0.5 }); } });
  });
}

/** Taç: gövdeden 80 cm taşan levha kutu; 9 ve 10 düşey pencere yarığı */
function tac(y, D, r) {
  const C = new Cephe(r), tx = X + 0.8, tz = Z + 0.8, h = (TU - TA) / 7, soff = new Ag(), cita = new Ag(), sov = new Ag();
  for (const [f, n, yari, pen] of [[(a, yy, d = 0) => [tx + d, yy, a], [1, 0, 0], tz, 10], [(a, yy, d = 0) => [-tx - d, yy, a], [-1, 0, 0], tz, 10], [(a, yy, d = 0) => [a, yy, tz + d], [0, 0, 1], tx, 9], [(a, yy, d = 0) => [a, yy, -tz - d], [0, 0, -1], tx, 9]]) {
    const k = pen * 2 + 1, m = 2 * yari / k;
    C.dik(f, n, -yari, yari, TA, TA + h, -yari, m); C.dik(f, n, -yari, yari, TU - h, TU, -yari, m);
    for (let i = 0; i < k; i++) { const a = -yari + i * m, b = a + m;
      if (i % 2 === 0) { for (let j = 1; j < 6; j++) C.dik(f, n, a, b, TA + j * h, TA + (j + 1) * h, -yari, m); continue; }
      const g = (q, yy) => f(q, yy, -0.28), y0 = TA + h, y1 = TU - h;
      for (let j = 0; j < 5; j++) C.camlar(g, n, a, 1, y0 + j * h, y0 + (j + 1) * h, m, { tek: 0, isik: 0.1 });
      for (const [q, s] of [[a, 1], [b, -1]]) { const yo = f(s, 0).map((v, t) => v - f(0, 0)[t]); sov.duz([f(q, y0), g(q, y0), g(q, y1), f(q, y1)], yo); }
      sov.duz([f(a, y0), f(b, y0), g(b, y0), g(a, y0)], [0, 1, 0]); sov.duz([f(a, y1), f(b, y1), g(b, y1), g(a, y1)], [0, -1, 0]);
      for (let j = 0; j <= 5; j++) { const yy = y0 + j * h; cita.duz([f(a, yy - 0.05, -0.2), f(b, yy - 0.05, -0.2), f(b, yy + 0.05, -0.2), f(a, yy + 0.05, -0.2)], n); }
    }
  }
  for (const [x0, x1, z0, z1] of [[X - 0.3, tx, -tz, tz], [-tx, -X + 0.3, -tz, tz], [-X, X, Z - 0.3, tz], [-X, X, -tz, -Z + 0.3]]) soff.duz([[x0, TA, z0], [x1, TA, z0], [x1, TA, z1], [x0, TA, z1]], [0, -1, 0]);
  y.ekle(D.panel, C.panel.geo(), { uv: 'aynen' }); y.ekle(D.cam, C.cam.geo(), { uv: 'aynen' }); y.ekle(D.yanan, C.yanan.geo(), { uv: 'aynen' });
  y.ekle('duz', soff.geo(), { renk: '#b5b2a8' }); y.ekle('duz', sov.geo(), { renk: '#a9aaa7' }); y.ince(() => y.ekle('duz', cita.geo(), { renk: '#cfd2d0' }));
  // gövdenin tepesinde koyu gölge bandı
  for (const t of [-1, 1]) { y.kutu('duz', 0.06, 0.45, 2 * Z, { x: t * (X + 0.02), y: TA - 0.45, renk: '#23292c' }); y.kutu('duz', 2 * X, 0.45, 0.06, { z: t * (Z + 0.02), y: TA - 0.45, renk: '#23292c' }); }
  // korkuluk ve çatı döşemesi
  const DO = TU - 1.2; y.kutu('zemin', 2 * tx - 0.7, 0.1, 2 * tz - 0.7, { y: DO - 0.1, renk: '#958f83' });
  for (const t of [-1, 1]) { y.kutu('duz', 0.4, 1.3, 2 * tz - 0.02, { x: t * (tx - 0.21), y: DO, renk: '#bdbebb' }); y.kutu('duz', 2 * tx - 0.8, 1.3, 0.4, { z: t * (tz - 0.21), y: DO, renk: '#bdbebb' }); y.kutu('duz', 0.5, 0.07, 2 * tz + 0.06, { x: t * (tx - 0.22), y: TU + 0.02, renk: '#d2d3d0' }); y.kutu('duz', 2 * tx - 0.9, 0.07, 0.5, { z: t * (tz - 0.22), y: TU + 0.02, renk: '#d2d3d0' }); }
  kosk(y, D, DO);
}

/** Çatı köşkü: sekizgen kasnak, basık levha külah, cam fener ve sivri cam çatı */
function kosk(y, D, DO) {
  const k8 = (r, i) => { const a = (i + 0.5) * Math.PI / 4; return [r * Math.sin(a), r * Math.cos(a)]; }, k3 = (r, i, h) => { const [x, z] = k8(r, i); return [x, h, z]; };
  const pn = new Ag(), cm = new Ag(), yn = new Ag(), kr = new Ag(), E = 108.15;
  for (let i = 0; i < 8; i++) { // i: 0 → güney, 7 → güneybatı yüzü ... yüz ortası (i + 1) * 45°
    const [a, b] = [k8(6.9, i), k8(6.9, i + 1)], o = (i + 1) * Math.PI / 4, n = [Math.sin(o), 0, Math.cos(o)], glass = [7, 0, 6].includes(i); // GB, G ve B yüzleri cam
    const q = (t, yy) => [a[0] + (b[0] - a[0]) * t, yy, a[1] + (b[1] - a[1]) * t];
    for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = t0 + 0.25;
      if (glass) for (const [y0, y1, v] of [[DO + 0.3, DO + 2, 0], [DO + 2, E, 0.125]]) (i === 7 && v ? yn : cm).duz([q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)], n, [[j / 8, v], [j / 8 + 0.125, v], [j / 8 + 0.125, v + 0.125], [j / 8, v + 0.125]]);
      else if (i === 3 && (j === 1 || j === 2)) cm.duz([q(t0, DO), q(t1, DO), q(t1, DO + 2.5), q(t0, DO + 2.5)], n, [[0, 0], [0.125, 0], [0.125, 0.125], [0, 0.125]]);
      else pn.duz([q(t0, DO), q(t1, DO), q(t1, E), q(t0, E)], n, [[j / 8, 0.001], [j / 8 + 0.125, 0.001], [j / 8 + 0.125, 0.249], [j / 8, 0.249]]); }
    if (i === 3) pn.duz([q(0.25, DO + 2.5), q(0.75, DO + 2.5), q(0.75, E), q(0.25, E)], n, [[0, 0.26], [0.25, 0.26], [0.25, 0.4], [0, 0.4]]);
    // külah: iki sıra levha
    const R = [[7.45, E - 0.05], [5.1, 109.45], [2.9, 110.7]];
    for (let s = 0; s < 2; s++) { const [r0, y0] = R[s], [r1, y1] = R[s + 1], A = k8(r0, i), Bk = k8(r0, i + 1), c = k8(r1, i + 1), d = k8(r1, i), w = 3 - s; for (let j = 0; j < w; j++) { const e = (p, q2, t) => [p[0] + (q2[0] - p[0]) * t, p[1] + (q2[1] - p[1]) * t], p0 = e(A, Bk, j / w), p1 = e(A, Bk, (j + 1) / w), p2 = e(d, c, (j + 1) / w), p3 = e(d, c, j / w), v = 0.25 * ((i + s) % 4) + 0.002; pn.duz([[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p2[0], y1, p2[1]], [p3[0], y1, p3[1]]], [n[0], 1.5, n[2]], [[j / 8, v], [j / 8 + 0.125, v], [j / 8 + 0.125, v + 0.246], [j / 8, v + 0.246]]); } }
    kr.duz([k3(7.45, i, E - 0.3), k3(7.45, i + 1, E - 0.3), k3(7.45, i + 1, E - 0.05), k3(7.45, i, E - 0.05)], n);
    kr.duz([k3(7.45, i, E - 0.3), k3(7.45, i + 1, E - 0.3), k3(6.85, i + 1, E - 0.3), k3(6.85, i, E - 0.3)], [0, -1, 0]);
    // küçük çatı pencereleri
    const po = (rr, t) => { const h = E - 0.05 + (7.45 - rr) * 0.574; return [n[0] * rr * 0.924 + n[2] * t, h + 0.12, n[2] * rr * 0.924 - n[0] * t]; }; cm.duz([po(4.75, -0.55), po(4.75, 0.55), po(3.75, 0.5), po(3.75, -0.5)], [n[0], 1.5, n[2]], [[0.5, 0], [0.625, 0], [0.625, 0.125], [0.5, 0.125]]);
    // fener ve sivri çatı
    const f0 = k8(2.75, i), f1 = k8(2.75, i + 1), g0 = k8(3.1, i), g1 = k8(3.1, i + 1), u = i / 8;
    yn.duz([[f0[0], 110.6, f0[1]], [f1[0], 110.6, f1[1]], [f1[0], 111.8, f1[1]], [f0[0], 111.8, f0[1]]], n, [[u, 0], [u + 0.125, 0], [u + 0.125, 0.125], [u, 0.125]]);
    for (let s = 0; s < 3; s++) { const t0 = s / 3, t1 = (s + 1) / 3, m = t => [3.1 * (1 - t), 111.8 + 5.1 * t], [r0, y0] = m(t0), [r1, y1] = m(t1), A = k8(r0, i), Bk = k8(r0, i + 1), c = k8(r1, i + 1), d = k8(r1, i), Q = [[A[0], y0, A[1]], [Bk[0], y0, Bk[1]]], U = [[u, 0.125], [u + 0.125, 0.125]]; if (s < 2) { Q.push([c[0], y1, c[1]], [d[0], y1, d[1]]); U.push([u + 0.125, 0.25], [u, 0.25]); } else { Q.push([0, y1, 0]); U.push([u + 0.06, 0.25]); } cm.duz(Q, [n[0], 0.6, n[2]], U); }
    kr.duz([[g0[0], 111.62, g0[1]], [g1[0], 111.62, g1[1]], [g1[0], 111.84, g1[1]], [g0[0], 111.84, g0[1]]], n); kr.duz([[g0[0], 111.62, g0[1]], [g1[0], 111.62, g1[1]], [f1[0], 111.62, f1[1]], [f0[0], 111.62, f0[1]]], [0, -1, 0]);
  }
  y.ekle(D.panel, pn.geo(), { uv: 'aynen' }); y.ekle(D.cam, cm.geo(), { uv: 'aynen', renk: '#c4e4dc' }); y.ekle(D.yanan, yn.geo(), { uv: 'aynen', renk: '#c4e4dc' }); y.ekle('duz', kr.geo(), { renk: '#c8cac7' });
  // tepe direği (paratoner ve küçük topuz)
  y.govde('metal', 0.09, 0.05, 3.1, 10, { y: 116.85, renk: '#8a9498' }); y.govde('metal', 0.16, 0.16, 0.3, 12, { y: 118.1, renk: '#6f7a7e' });
  y.ince(() => { const g = new Ag(); for (let i = 0; i < 8; i++) { const a = k8(3.12, i), b = k8(2.76, i); g.boru([a[0], 111.84, a[1]], [0, 116.95, 0], 0.05, 5); g.boru([b[0], 110.6, b[1]], [b[0], 111.7, b[1]], 0.05, 5); } g.boru([-0.42, 118.9, 0], [0.42, 118.9, 0], 0.03, 5); g.boru([0, 118.9, -0.42], [0, 118.9, 0.42], 0.03, 5); y.ekle('metal', g.geo(), { renk: '#7f9a98' }); });
  // kuzey yarıdaki basamaklı servis duvarları ve cihazlar
  for (const [x, z, w, d, h] of [[-2.5, -8.6, 9, 2.6, 2.2], [-7.6, -4.2, 2.6, 6.4, 1.9], [-7.9, 2.6, 2, 3.4, 1.5], [5.6, -8.4, 3, 2.4, 1.7]]) { y.kutu('duz', w, h, d, { x, y: DO, z, renk: '#c4c5c1' }); y.kutu('duz', w + 0.16, 0.08, d + 0.16, { x, y: DO + h, z, renk: '#a3a49f' }); }
  y.ince(() => { for (const [x, z, w, d, h] of [[7.8, -4.5, 1.5, 2.2, 1.9], [-3.5, -8.6, 2.2, 1.4, 3.1], [1, -8.5, 1.2, 1.2, 2.9]]) y.kutu('metal', w, h, d, { x, y: DO, z, renk: '#8d9496' });
    const g = new Ag(); for (const o of [0, 0.9]) { g.boru([-7.7 + o, DO, 9.2], [-7.7 + o, DO + 1.8, 9.2], 0.09, 6); g.boru([-7.7 + o, DO + 1.6, 9.2], [-9.9 + o, DO + 4.4, 10.4], 0.09, 6); } g.boru([-7.7, DO + 1.7, 9.2], [-6.8, DO + 1.7, 9.2], 0.06, 6); y.ekle('metal', g.geo(), { renk: '#b9bdb9' }); });
}

/** Güneybatıdaki alçak kütle: üç katlı, ortada cam silindir, üstünde cam beşik tonoz */
function alcak(y, D, r) {
  const C = new Cephe(r), kap = new Ag(), YS = [[5.77, 5.77 + S], [10, 10 + S]], pah = [EZ - 1.75, 12.65], zr = 3.3, zc = EZ - 2;
  for (const t of [-1, 1]) {
    const f = (a, yy) => [t * EX, yy, a], n = [t, 0, 0], e = yy => etek(yy) - 0.1, m = M;
    const parca = (a0, y0, a1, y1) => C.bant(f, n, [[a0 ?? e(y0), y0], [EZ, y0], [EZ, y1], [a1 ?? e(y1), y1]], EZ);
    parca(null, 0, null, 0.95); C.bant(f, n, [[e(0.95), 0.95], [EZ - 4 * m, 0.95], [EZ - 4 * m, 3.3], [e(3.3), 3.3]], EZ); C.camlar(f, n, EZ - 4 * m, 3, 0.95, 3.3, m, { isik: 0.4 }); C.dik(f, n, EZ - m, EZ, 0.95, 3.3, EZ);
    parca(null, 3.3, null, YS[0][0]); C.camlar(f, n, EZ - 6 * m, 6, ...YS[0], m, { isik: 0.12 }); C.bant(f, n, [[e(YS[0][0]), YS[0][0]], [EZ - 6 * m, YS[0][0]], [EZ - 6 * m, YS[0][1]], [e(YS[0][1]), YS[0][1]]], EZ);
    parca(null, YS[0][1], null, YS[1][0]); C.camlar(f, n, EZ - 7 * m, 7, ...YS[1], m, { isik: 0.12 }); C.bant(f, n, [[e(10), 10], [EZ - 7 * m, 10], [EZ - 7 * m, 10 + S], [e(10 + S), 10 + S]], EZ);
    C.bant(f, n, [[e(10 + S), 10 + S], [EZ, 10 + S], [EZ, pah[1]], [e(pah[1]), pah[1]]], EZ); C.bant(f, n, [[e(pah[1]), pah[1]], [EZ, pah[1]], [pah[0], EK], [e(EK), EK]], EZ);
    // ön yüzün iki kanadı
    const g = (a, yy) => [t * a, yy, EZ], gn = [0, 0, 1], a0 = 3, kn = 5, km = (EX - a0) / kn;
    for (const [y0, y1] of [[0, 3.3], [3.3, YS[0][0]], [YS[0][1], 10], [10 + S, pah[1]]]) { C.dik(g, gn, a0, EX, y0, y1, a0, km); }
    for (let j = 0; j < 4; j++) C.dik((a, yy) => [t * a0, yy, a], [-t, 0, 0], EZ - 0.8, EZ, j * pah[1] / 4, (j + 1) * pah[1] / 4, EZ - 1); // silindirin yanındaki iç köşe
    for (const q of YS) C.camlar(g, gn, a0, kn, ...q, km, { isik: 0.12 });
    C.panel.duz([[t * a0, pah[1], EZ], [t * EX, pah[1], EZ], [t * EX, EK, pah[0]], [t * a0, EK, pah[0]]], [0, 1, 1], [[0, 0.51], [kn / 8, 0.51], [kn / 8, 0.74], [0, 0.74]]);
  }
  // silindir: cam gövde, levha kuşak
  const N = 20, ku = (q, i, z0 = zc) => { const a = i * Math.PI * 2 / N; return [q * Math.sin(a), z0 + q * Math.cos(a)]; };
  for (let i = -6; i < 6; i++) { const [a, b] = [ku(zr, i), ku(zr, i + 1)], o = (i + 0.5) * Math.PI * 2 / N, n = [Math.sin(o), 0, Math.cos(o)], u = ((i + 8) % 8) / 8;
    [[0.2, 3.1], [3.1, 6], [6, 8.86], [8.86, 11.72]].forEach(([y0, y1], j) => { const v = (j % 2) * 0.125; (r() < 0.12 ? C.yanan : C.cam).duz([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], n, [[u, v], [u + 0.125, v], [u + 0.125, v + 0.125], [u, v + 0.125]]); });
    const [c, d] = [ku(zr + 0.06, i), ku(zr + 0.06, i + 1)]; C.panel.duz([[c[0], 11.72, c[1]], [d[0], 11.72, d[1]], [d[0], EK + 0.1, d[1]], [c[0], EK + 0.1, c[1]]], n, [[u, 0.76], [u + 0.125, 0.76], [u + 0.125, 0.98], [u, 0.98]]); kap.duz([[c[0], EK + 0.1, c[1]], [d[0], EK + 0.1, d[1]], [0, EK + 0.1, zc]], [0, 1, 0]); }
  kap.duz([[-EX, EK, etek(EK) - 1.2], [EX, EK, etek(EK) - 1.2], [EX, EK, pah[0]], [-EX, EK, pah[0]]], [0, 1, 0]);
  // beşik tonoz ve çeyrek kubbe
  const tr = 2.75, T = new Ag(), ct = new Ag(), n5 = 8, p = (i, z) => { const a = i * Math.PI / n5; return [tr * Math.cos(a), EK + 0.1 + tr * Math.sin(a), z]; };
  for (let k = 0; k < 9; k++) { const z1 = zc - k * 1.24, z0 = z1 - 1.24; for (let i = 0; i < n5; i++) { const o = (i + 0.5) * Math.PI / n5, u = ((k + i) % 8) / 8, v = i > 1 && i < 6 ? 0.125 : 0; T.duz([p(i, z0), p(i, z1), p(i + 1, z1), p(i + 1, z0)], [Math.cos(o), Math.sin(o), 0], [[u, v], [u + 0.125, v], [u + 0.125, v + 0.125], [u, v + 0.125]]); } for (let i = 0; i < n5; i++) ct.boru(p(i, z1), p(i + 1, z1), 0.04, 4); }
  for (let i = 0; i <= n5; i++) ct.boru(p(i, zc), p(i, zc - 11.1), 0.035, 4);
  const kb = (i, j) => { const a = -Math.PI / 2 + i * Math.PI / 8, b = j * Math.PI / 10; return [tr * Math.sin(a) * Math.cos(b), EK + 0.1 + tr * Math.sin(b), zc + tr * Math.cos(a) * Math.cos(b)]; };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const Q = j < 4 ? [kb(i, j), kb(i + 1, j), kb(i + 1, j + 1), kb(i, j + 1)] : [kb(i, j), kb(i + 1, j), kb(i, 5)], c = Q.reduce((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]], [0, 0, 0]).map(v => v / Q.length), u = ((i * 3 + j) % 8) / 8, v = j > 1 ? 0.125 : 0; T.duz(Q, [c[0], c[1] - EK, c[2] - zc], [[u, v], [u + 0.125, v], [u + 0.125, v + 0.125], [u, v + 0.125]].slice(0, Q.length)); ct.boru(kb(i, j), kb(i + 1, j), 0.035, 4); ct.boru(kb(i, j), kb(i, j + 1), 0.035, 4); }
  y.ekle(D.panel, C.panel.geo(), { uv: 'aynen' }); y.ekle(D.cam, C.cam.geo(), { uv: 'aynen' }); y.ekle(D.yanan, C.yanan.geo(), { uv: 'aynen' }); y.ekle(D.cam, T.geo(), { uv: 'aynen', renk: '#d2efe8' }); y.ekle('zemin', kap.geo(), { renk: '#9d9a92' });
  y.ince(() => y.ekle('metal', ct.geo(), { renk: '#aebdbb' }));
  for (const t of [-1, 1]) y.kutu('duz', 0.25, 0.35, 10.5, { x: t * (tr + 0.1), y: EK, z: zc - 5.2, renk: '#bfc0bc' });
  // tonozun yanındaki havalandırma kutuları
  for (const [x, z] of [[-6, 34], [-6, 31.6], [-6, 29.2]]) { y.kutu('duz', 3.4, 2.1, 2, { x, y: EK, z, renk: '#c2c4c1' }); y.ince(() => { for (let k = 0; k < 6; k++) y.kutu('duz', 3.46, 0.06, 2.06, { x, y: EK + 0.3 + k * 0.3, z, renk: '#8d8f8d' }); y.kutu('metal', 3, 0.16, 1.6, { x, y: EK + 2.1, z, renk: '#7e8587' }); }); }
  // çarşı girişi: ince direkli beyaz saçak (yazısız), arkasında camlı rüzgârlık
  y.it(0, 0, EZ, 0, () => {
    y.kutu('duz', 13, 1.35, 0.22, { x: 1.2, y: 3.15, z: 4.3, renk: '#dedfdb' }); y.kutu('duz', 12.8, 0.14, 4.2, { x: 1.2, y: 3.2, z: 2.2, renk: '#cfd1cd' });
    const g = new Ag(), q = new Ag(); for (let i = 0; i < 8; i++) { const x = -5 + i * 1.55, u = i / 8; g.duz([[x, 0.1, 2.4], [x + 1.55, 0.1, 2.4], [x + 1.55, 3.15, 2.4], [x, 3.15, 2.4]], [0, 0, 1], [[u, 0], [u + 0.125, 0], [u + 0.125, 0.125], [u, 0.125]]); q.boru([x, 0.1, 2.45], [x, 3.15, 2.45], 0.05, 6); } for (const [x, s] of [[-5, -1], [7.4, 1]]) g.duz([[x, 0.1, 0], [x, 0.1, 2.4], [x, 3.15, 2.4], [x, 3.15, 0]], [s, 0, 0], [[0, 0], [0.25, 0], [0.25, 0.125], [0, 0.125]]);
    for (const x of [-4.9, -1.9, 1.2, 4.3, 7.3]) q.boru([x, 0, 4.15], [x, 3.2, 4.15], 0.07, 8); q.boru([-5, 2.3, 2.45], [7.4, 2.3, 2.45], 0.035, 5);
    y.ekle(D.yanan, g.geo(), { uv: 'aynen' }); y.ince(() => y.ekle('metal', q.geo(), { renk: '#dcdedb' })); y.engel(1.2, 2.2, 13, 4.4, 4.6);
    for (const x of [-3.4, 1.2, 5.8]) y.lamba(x, 3, 3.4, '#fff1d6', 3);
  });
}

function cevre(y) {
  // tabanlar: kuzeydoğu avlusu, cadde yanı kaldırımı, park tarafındaki çizgili yürüyüş yolu
  y.kutu('zemin', 29, 0.1, 60, { x: 1.6, z: 11.5, y: -0.02, renk: '#a19a8c' }); y.kutu('zemin', 19, 0.14, 9.6, { z: -15.2, y: -0.02, renk: '#968f85' });
  y.ince(() => {
    for (let i = 0; i < 25; i++) y.kutu('zemin', 5.4, 0.04, 0.95, { x: X + 3.4, y: 0.09, z: -10.4 + i * 1.9, renk: '#d8c4a4' }); for (let i = 0; i < 25; i++) y.kutu('zemin', 5.4, 0.04, 0.95, { x: X + 3.4, y: 0.09, z: -9.45 + i * 1.9, renk: '#a8664a' });
    for (let i = 0; i < 9; i++) y.kutu('duz', 18.6, 0.03, 0.12, { y: 0.125, z: -11.2 - i * 1.02, renk: '#6a6560' });
  });
  // cadde yönündeki kapı ve beyaz saçağı
  y.it(-X, 0, 6, -Math.PI / 2, () => { y.kutu('duz', 5.6, 0.32, 3.9, { y: 3.3, z: 1.95, renk: '#dcddd9' }); y.kutu('duz', 5.2, 0.1, 3.5, { y: 3.18, z: 1.95, renk: '#b9bab6' }); y.kutu('cam', 4.4, 2.9, 0.1, { y: 0.12, z: 0.06, renk: '#2a4a55' }); y.ince(() => { for (const t of [-1, 1]) y.kutu('duz', 0.35, 3.3, 0.35, { x: t * 2.5, z: 3.5, renk: '#cfd0cc' }); for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) y.kutu('metal', 0.07, 2.9, 0.06, { x, y: 0.12, z: 0.13, renk: '#cdd2d2' }); y.kutu('metal', 4.4, 0.07, 0.06, { y: 2.3, z: 0.13, renk: '#cdd2d2' }); }); y.engel(0, 1.95, 5.6, 3.9, 3.7); y.lamba(0, 3.05, 2.2, '#fff1d6', 4); });
  // park kenarındaki alçak duvar, çalılar ve genç ağaçlar
  y.kutu('duz', 0.4, 0.5, 44, { x: X + 6.5, z: 12.5, renk: '#b39f82' });
  for (const [x, z, h, t] of [[18.6, 4, 5, 'cam'], [19.5, 14, 6, 'cam'], [18.4, 22.5, 4.4, 'servi'], [20.6, 29, 5.6, 'cam'], [18.2, 34.5, 4, 'servi'], [-14.6, 38, 6.5, 'cinar'], [9.5, 45.5, 6.5, 'cinar'], [-6, 47, 5.5, 'cinar']]) y.agac(x, z, h, t);
  y.ince(() => { for (let i = 0; i < 9; i++) y.agac(X + 7.4, -6 + i * 4.6, 1.2, 'cali'); });
  for (const z of [-4, 8, 20, 32]) { y.lamba(X + 6, 3.3, z, '#ffe9c4', 2.2); y.ince(() => { y.govde('metal', 0.05, 0.07, 3.3, 10, { x: X + 6, z, renk: '#2f3437' }); y.govde('duz', 0.42, 0.14, 0.2, 18, { x: X + 6, y: 3.3, z, renk: '#d9d6cb' }); }); }
}

export function kur() {
  const y = new Yapici(29), D = dokular(), r = rastgele(57);
  y.it(MER[0], 0, MER[1], YON, () => {
    govde(y, D, r); kaide(y, D, r); giris(y, D); tac(y, D, r); alcak(y, D, r); cevre(y);
    // çarpışma: kule, taç, eteğin basamakları, alçak kütle, çatı köşkü
    y.engel(0, 0, 2 * X, 2 * Z, TA); y.engel(0, 0, 2 * X + 1.6, 2 * Z + 1.6, TU); y.engel(0, 0, 14, 14, 110.5); y.engel(0, 0, 4, 4, 116);
    for (const [z0, z1] of [[Z, 14], [14, 17.8], [17.8, 21.8], [21.8, 26]]) y.engel(0, (z0 + z1) / 2, 2 * X, z1 - z0, NT - ((z0 + z1) / 2 - Z) / K);
    y.engel(0, (26 + EZ) / 2, 2 * EX, EZ - 26, EK); y.engel(0, 31, 5.6, 12, EK + 2.6);
  });
  return y.bitir();
}
