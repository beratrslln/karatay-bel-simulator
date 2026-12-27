// Panorama Konya Müzesi (2017), Aslanlı Kışla Cd., Karatay
// Taban çizgisi: OSM w1527936720. Batısındaki İrfan Medeniyeti binası (w1527936719) bu modelde yoktur.
// Fotoğraflar: panorama.konya.bel.tr/images/panaroma/0-9.jpg (avlu, taç kapı), haberdairesi.com 2021/12/12 ve gezicini.com (kuzeydoğudan havadan),
//   visitkaratay.com (2025), sepet.konya.bel.tr haber/10205 (ön cephe), staticflickr 52101138178 (kubbe, doğu), Esri uydu.
// Yükseklikler kapı ve taş sırasından okundu: duvar 4.95, taç kapı 6.9, külah tepesi 8.6, kubbe kasnağı 7.7, kubbe ağzı 14, alem ~17 m.
// Sayılan: kuzey cephede 5 göz, kuzeydoğu duvarında 5 çinili + 4 dikdörtgen göz, 19 külah (uydu), kubbede 12 basamak, avluda minyatür adaları.
import { Yapici, ozelMalzeme, rastgele, kemerYolu, THREE } from '../ortak.js';

/** Yumuşak lekeler: filtresiz, küçük bir tuvale çizilir ve büyütülerek tek seferde serilir (filtre açıkken her leke ayrı bulanıklık geçişi olur) */
const lekeler = (g, w, h, b, ciz) => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.ceil(w / b / 2)); c.height = Math.max(8, Math.ceil(h / b / 2)); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); ciz(q); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore(); };

export const OSM = ['w1527936720'];
export const GEZ = { aci: 152, egim: 26, uzaklik: 125, hedefY: 5 };

const TABAN = [[-35.55, -38.4], [-9.26, -37.86], [-9.53, -32.33], [-4.65, -32.2], [28.69, 1.69], [23.54, 7.36], [14, 20], [0.91, 31.51], [-35.15, -1.82], [-35.01, -5.87], [-36.5, -6]];
const AVLU = [[-29.5, -28.3], [-9, -28.3], [6.5, -10.5], [-12.5, 8.7], [-29.5, -10.8]];
const DC = [20.5, 24], H = 4.95, RAD = Math.PI / 180, TAS = '#efe3cb', KREM = '#f4eee0';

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
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}

/** Tek atlas (2048 x 2048): levhalar, çini ve kafes panoları, avlu kuşağı, meydan yıldızı. [x, y, en, boy] piksel */
const PA = { ad: [0, 0, 2048, 250], kufi: [0, 256, 2048, 124], harf: [0, 384, 2048, 200], tabela: [0, 590, 1577, 248], bayrak: [1622, 592, 396, 244], friz: [0, 850, 1024, 250], cini: [1040, 850, 620, 667], kafes: [1668, 850, 372, 640], yildiz: [0, 1110, 1024, 768] };
function dokular() {
  const atlas = ozelMalzeme('panAtlas', 2048, 2048, (g, W0, H0, r) => {
    g.clearRect(0, 0, W0, H0); const parca = ([x, y, w, h], gw, gh, ciz) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(w / gw, h / gh); ciz(gw, gh); g.restore(); };
    // çini: 1.5 m'lik yıldızlı döşeme 4.6 x 4.95 m'ye yinelenir
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const e = PA.cini[2] / 4.6 * 1.5, X = PA.cini[0] + a * e, Y = PA.cini[1] + b * e; if (X >= PA.cini[0] + PA.cini[2] || Y >= PA.cini[1] + PA.cini[3]) continue; const kx = Math.min(e, PA.cini[0] + PA.cini[2] - X), ky = Math.min(e, PA.cini[1] + PA.cini[3] - Y); parca([X, Y, kx, ky], 512 * kx / e, 512 * ky / e, () => { const w = 512, h = 512; void h; 
    const n = 4, s = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = i * s, Y = j * s, v = 0.9 + r() * 0.2; g.fillStyle = `rgb(${86 * v},${112 * v},${168 * v})`; g.fillRect(X, Y, s, s); g.strokeStyle = '#dfe7f2'; g.lineWidth = 3.4; g.save(); g.translate(X + s / 2, Y + s / 2); for (let k = 0; k < 2; k++) { g.rotate(k * Math.PI / 4); g.strokeRect(-s * 0.29, -s * 0.29, s * 0.58, s * 0.58); } g.fillStyle = '#5bb2c6'; g.beginPath(); g.arc(0, 0, s * 0.13, 0, 7); g.fill(); g.strokeStyle = '#f2f5f8'; g.lineWidth = 2; g.stroke(); g.restore(); g.strokeStyle = 'rgba(224,232,242,.85)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s * 0.21, Y + s * 0.21); g.moveTo(X + s, Y); g.lineTo(X + s * 0.79, Y + s * 0.21); g.moveTo(X, Y + s); g.lineTo(X + s * 0.21, Y + s * 0.79); g.moveTo(X + s, Y + s); g.lineTo(X + s * 0.79, Y + s * 0.79); g.stroke(); g.fillStyle = 'rgba(16,30,70,.35)'; g.fillRect(X, Y, s, 1.6); g.fillRect(X, Y, 1.6, s); }
   }); }
    // koyu metal kafes: 1.35 m'lik geçme 2.5 x 4.3 m'ye yinelenir
    for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) { const e = PA.kafes[2] / 2.5 * 1.35, X = PA.kafes[0] + a * e, Y = PA.kafes[1] + b * e, kx = Math.min(e, PA.kafes[0] + PA.kafes[2] - X), ky = Math.min(e, PA.kafes[1] + PA.kafes[3] - Y); if (kx <= 0 || ky <= 0) continue; parca([X, Y, kx, ky], 512 * kx / e, 512 * ky / e, () => { const w = 512, h = 512; 
    g.fillStyle = '#10161b'; g.fillRect(0, 0, w, h); const n = 3, s = w / n; g.lineJoin = 'round'; for (const [c, l] of [['#2c2620', 15], ['#5a4c3d', 8]]) { g.strokeStyle = c; g.lineWidth = l; for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { g.save(); g.translate((i + 0.5) * s, (j + 0.5) * s); g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = k % 2 ? s * 0.24 : s * 0.42; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke(); g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.moveTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42); g.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5); const b = a + Math.PI / 4; g.moveTo(Math.cos(b) * s * 0.42, Math.sin(b) * s * 0.42); g.lineTo(Math.cos(b) * s * 0.71, Math.sin(b) * s * 0.71); } g.stroke(); g.restore(); } }
   }); }
    parca(PA.friz, 1024, 256, (w, h) => { 
    g.fillStyle = '#e6dac2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(150,120,80,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 4 + r() * 22, 2); }
    g.fillStyle = 'rgba(120,96,62,.55)'; g.fillRect(0, h * 0.2, w, 4); g.fillRect(0, h * 0.78, w, 4); const n = 8, s = w / n; for (let i = 0; i < n; i++) { g.save(); g.translate(i * s + s / 2, h * 0.76); g.lineWidth = 7; g.strokeStyle = 'rgba(118,94,60,.75)'; g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(0, -h * 0.5); g.lineTo(s / 2, 0); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(-s * 0.24, 0); g.quadraticCurveTo(-s * 0.2, -h * 0.2, 0, -h * 0.28); g.quadraticCurveTo(s * 0.2, -h * 0.2, s * 0.24, 0); g.stroke(); g.fillStyle = 'rgba(255,248,232,.7)'; g.beginPath(); g.arc(0, -h * 0.12, 10, 0, 7); g.fill(); g.restore(); }
   }); parca(PA.yildiz, 2048, 1536, (w, h) => { 
    const m = w / 24; g.fillStyle = '#ddd0b6'; g.fillRect(0, 0, w, h); for (let j = 0; j < 30; j++) for (let i = 0; i < 24; i++) { const v = 205 + r() * 34; g.fillStyle = `rgb(${v},${v - 9},${v - 28})`; g.fillRect((i + (j % 2) * 0.5 - 0.5) * m, j * 0.6 * m, m - 1, 0.6 * m - 1); }
    const serit = f => { g.lineJoin = 'miter'; g.strokeStyle = '#6f8396'; g.lineWidth = 0.62 * m; f(); g.strokeStyle = '#8ea0b0'; g.lineWidth = 0.46 * m; f(); }; const s = 6 * m;
    for (let j = -1; j <= 3; j++) for (let i = -1; i <= 4; i++) for (const [X, Y] of [[i * s, j * s], [(i + 0.5) * s, (j + 0.5) * s]]) serit(() => { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = k % 2 ? 1.55 * m : 2.3 * m; g[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.closePath(); g.stroke(); });
    for (let j = -1; j <= 3; j++) for (let i = -1; i <= 4; i++) serit(() => { g.beginPath(); g.moveTo(i * s + 2.3 * m, j * s); g.lineTo((i + 0.5) * s, (j + 0.5) * s - 2.3 * m); g.lineTo((i + 1) * s - 2.3 * m, j * s); g.moveTo(i * s, j * s + 2.3 * m); g.lineTo((i + 0.5) * s - 2.3 * m, (j + 0.5) * s); g.lineTo(i * s, (j + 1) * s - 2.3 * m); g.stroke(); });
    g.strokeStyle = '#7d90a2'; g.lineWidth = 1.7 * m; g.strokeRect(0, 0, w, h); lekeler(g, w, h, 6, g => { for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,56,50,${r() * 0.12})` : `rgba(255,255,255,${r() * 0.14})`; g.fillRect(r() * w, r() * h, 6 + r() * 30, 2 + r() * 6); } });
   });
    // yazılar
    g.textBaseline = 'middle'; const yaz = (m, f, c, x, y, en) => { g.font = f; g.save(); g.translate(x, y); g.scale(en / g.measureText(m).width, 1); g.fillStyle = c; g.fillText(m, 0, 0); g.restore(); };
    parca(PA.ad, 2048, 254, w => { g.fillStyle = '#22262b'; g.fillRect(0, 0, w, 254); g.fillStyle = '#efb520'; g.fillRect(60, 48, 160, 160); g.fillStyle = '#5b4208'; g.beginPath(); g.arc(140, 110, 38, 0, 7); g.fill(); g.fillRect(84, 166, 112, 12); yaz('Panorama Konya Müzesi', '700 150px Georgia', '#f4f3ee', 280, 132, 1690); });
    parca(PA.kufi, 2048, 254, w => { g.fillStyle = '#a89055'; g.fillRect(0, 0, w, 254); g.strokeStyle = '#ead9a4'; g.lineWidth = 13; for (let i = 0; i < 26; i++) { const x = 30 + i * 77; g.beginPath(); g.moveTo(x, 212); g.lineTo(x, 50 + (i % 3) * 30); g.lineTo(x + 44, 50 + (i % 3) * 30); g.lineTo(x + 44, 130); g.lineTo(x + 20, 130); g.lineTo(x + 20, 170 + (i % 2) * 20); g.lineTo(x + 77, 212); g.stroke(); } g.strokeRect(10, 16, w - 20, 220); });
    parca(PA.harf, 2048, 256, w => yaz('PANORAMA KONYA MÜZESİ', '700 220px Georgia', '#575a5d', 10, 136, w - 20));
    parca(PA.tabela, 1577, 248, () => { g.fillStyle = '#efb520'; g.fillRect(20, 18, 210, 210); g.fillStyle = '#5b4208'; g.beginPath(); g.arc(125, 98, 50, 0, 7); g.fill(); g.fillRect(55, 174, 140, 14); yaz('Panorama Konya Müzesi', '700 140px Georgia', '#8d6a35', 262, 138, 1290); yaz('Panorama Konya Müzesi', '700 140px Georgia', '#2f3b46', 256, 132, 1290); });
    parca(PA.bayrak, 400, 248, (W, K) => { g.fillStyle = '#e30a17'; g.fillRect(0, 0, W, K); g.fillStyle = '#fff'; g.beginPath(); g.arc(150, K / 2, 64, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(166, K / 2, 51, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI, q = i % 2 ? 12 : 31; g[i ? 'lineTo' : 'moveTo'](236 + Math.cos(a) * q, K / 2 + Math.sin(a) * q); } g.fill(); });
  }, { saydam: true, puruz: 0.55, aydinlatma: 0.45 });
  return { tas: 'tas', atlas };
}
/** Şeklin x-y düzlemini atlas parçasına oturtur: (x0, y0) sol alt köşe, en ve boy metre */
function atlasUv(g, [px, py, pw, ph], x0, y0, en, boy) { const p = g.attributes.position, u = new Float32Array(p.count * 2), k = v => Math.min(0.996, Math.max(0.004, v)); for (let i = 0; i < p.count; i++) { u[i * 2] = (px + pw * k((p.getX(i) - x0) / en)) / 2048; u[i * 2 + 1] = 1 - (py + ph * (1 - k((p.getY(i) - y0) / boy))) / 2048; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; }
function atlasLevha(y, D, P, gen, yuk, o) { const g = new THREE.PlaneGeometry(gen, yuk); g.translate(0, yuk / 2, 0); y.ekle(D.atlas, atlasUv(g, P, -gen / 2, 0, gen, yuk), { uv: 'aynen', renk: '#ffffff', ...o }); }
const CINI = (y, D, g, o) => y.ekle(D.atlas, atlasUv(g, PA.cini, -2.3, 0, 4.6, 4.95), { uv: 'aynen', renk: '#ffffff', ...o }), KAFES = (y, D, g, o) => y.ekle(D.atlas, atlasUv(g, PA.kafes, -1.25, 0, 2.5, 4.3), { uv: 'aynen', renk: '#ffffff', ...o });

const alan = Q => Q.reduce((s, a, i) => { const b = Q[(i + 1) % Q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), kenarlar = Q => Q.map((a, i) => { const b = Q[(i + 1) % Q.length]; return alan(Q) > 0 ? [b, a] : [a, b]; });
function yuz(y, a, b, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); y.it((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(L)); }
function levha(y, mal, Q, h, o = {}, delik = []) { const s = new THREE.Shape(Q.map(a => new THREE.Vector2(a[0], -a[1]))); for (const d of delik) s.holes.push(new THREE.Path(d.map(a => new THREE.Vector2(a[0], -a[1])))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); y.ekle(mal, g, { y: h, ...o }); }
/** Kemer çerçevesi: sivri kemer çevresinde silme */
function kemerCer(y, mal, gen, yuk, k, d, o) { const dis = kemerYolu({ gen: gen + 2 * k, yuk: yuk + k * 1.3, tip: 'sivri' }, 0), s = new THREE.Shape(dis.getPoints(12)); s.holes.push(kemerYolu({ gen, yuk, tip: 'sivri' }, 0.002)); y.ekle(mal, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 }), o); }

/** Bir duvar gözü. tur: 'cini' çinili kemer | 'kafes' dikdörtgen kafes pencere | 'sagir' düz */
function goz(y, D, x, tur, bayrak) {
  y.it(x, 0, 0, 0, () => {
    if (tur === 'cini') {
      const p = new THREE.PlaneGeometry(3.3, 3.55); p.translate(0, 1.775, 0); CINI(y, D, p, { y: 0.62, z: 0.04 });
      for (const s of [-1, 1]) y.kutu(D.tas, 0.22, 3.85, 0.16, { x: s * 1.76, y: 0.5, z: 0.08, renk: TAS }); y.kutu(D.tas, 3.74, 0.2, 0.16, { y: 4.17, z: 0.08, renk: TAS });
      KAFES(y, D, new THREE.ShapeGeometry(new THREE.Shape(kemerYolu({ gen: 2.24, yuk: 3.12, tip: 'sivri' }, 0).getPoints(12))), { y: 0.62, z: 0.075 }); kemerCer(y, D.tas, 2.24, 3.12, 0.15, 0.16, { y: 0.6, z: 0.04, renk: KREM }); y.ince(() => kemerCer(y, 'duz', 2.56, 3.32, 0.05, 0.07, { y: 0.6, z: 0.04, renk: '#5f7cb4' }));
      if (bayrak) atlasLevha(y, D, PA.bayrak, 1.5, 1, { y: 1.5, z: 0.32 });
    } else if (tur === 'kafes') {
      const p = new THREE.PlaneGeometry(2.5, 3.6); p.translate(0, 1.8, 0); KAFES(y, D, p, { y: 0.6, z: 0.05 }); for (const s of [-1, 1]) y.kutu(D.tas, 0.2, 3.9, 0.2, { x: s * 1.35, y: 0.5, z: 0.1, renk: TAS }); y.kutu(D.tas, 2.9, 0.2, 0.2, { y: 4.2, z: 0.1, renk: TAS });
      y.ince(() => { for (const s of [-1, 0, 1]) y.kutu('metal', 0.07, 3.6, 0.08, { x: s * 1.2, y: 0.6, z: 0.09, renk: '#3a332c' }); });
    }
  });
}
/** Ayaklı duvar: gözler arasında çift kademeli taş ayak, altta süpürgelik, üstte silme */
function duvar(y, D, a, b, gozler, ay = 1.3) {
  yuz(y, a, b, L => {
    const g = new THREE.PlaneGeometry(L, H); g.translate(0, H / 2, 0); y.ekle(D.tas, g, { renk: TAS }); y.kutu(D.tas, L + 0.3, 0.5, 0.28, { z: 0.1, renk: '#dccfb4' }); y.kutu(D.tas, L + 0.7, 0.26, 0.9, { y: H - 0.02, z: 0.02, renk: KREM }); y.kutu(D.tas, L + 0.4, 0.2, 0.5, { y: H - 0.24, z: 0.12, renk: TAS });
    const n = gozler.length; if (!n) return; const p = L / n; gozler.forEach((t, i) => goz(y, D, -L / 2 + (i + 0.5) * p, t.split('*')[0], t.endsWith('*')));
    for (let i = 0; i <= n; i++) { const x = Math.max(-L / 2 + ay / 2, Math.min(L / 2 - ay / 2, -L / 2 + i * p)); y.kutu(D.tas, ay, H - 0.05, 0.42, { x, z: 0.21, renk: TAS }); y.ince(() => { y.kutu(D.tas, ay * 0.55, H - 0.9, 0.12, { x, y: 0.55, z: 0.46, renk: '#c0a589' }); for (const s of [-1, 1]) y.kutu(D.tas, 0.09, H - 0.9, 0.16, { x: x + s * ay * 0.33, y: 0.55, z: 0.46, renk: KREM }); y.kutu(D.tas, ay + 0.14, 0.5, 0.56, { x, z: 0.24, renk: '#dccfb4' }); }); }
  });
}

function kulah(y, D, x, z) {
  y.it(x, H + 0.05, z, Math.PI / 8, () => { const c = '#f7f2e6'; y.govde('mermer', 2.15, 2.15, 0.3, 8, { renk: c }); y.govde('mermer', 2.0, 1.16, 0.85, 8, { y: 0.3, renk: c }); y.govde('mermer', 1.16, 0.03, 2.75, 8, { y: 1.15, renk: '#fbf7ee' }); y.ince(() => { const g = new Ag(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = (r, h) => [Math.sin(a) * r, h, Math.cos(a) * r]; g.boru(q(2.0, 0.31), q(1.17, 1.16), 0.03, 4); g.boru(q(1.17, 1.16), q(0.04, 3.9), 0.025, 4); } y.ekle('duz', g.geo(), { renk: '#d9cdb2' }); }); });
}

function kubbe(y, D) {
  y.it(DC[0], 0, DC[1], 0, () => {
    const R = 16, RK = 15.2; y.govde(D.tas, R, R, H, 96, { acik: true, renk: TAS }); y.donel(D.tas, [[R + 0.25, 0], [R + 0.25, 0.5], [R, 0.55]], 96, { renk: '#dccfb4' });
    y.donel(D.tas, [[R + 0.05, H - 0.25], [R + 0.4, H - 0.2], [R + 0.4, H + 0.06], [RK - 0.1, H + 0.12]], 96, { renk: KREM });
    // kemerli gözler: 15 derecede bir taş ayak; doğudan güneybatıya
    for (let i = 0; i < 13; i++) { const a = (-56 + i * 15) * RAD, don = Math.PI / 2 - a; y.it(Math.cos(a) * R, 0, Math.sin(a) * R, don, () => { y.kutu(D.tas, 0.85, H - 0.1, 0.55, { z: 0.12, renk: TAS }); y.ince(() => y.kutu(D.tas, 1, 0.5, 0.75, { z: 0.14, renk: '#dccfb4' })); }); }
    for (let i = 0; i < 12; i++) { const a = (-48.5 + i * 15) * RAD, don = Math.PI / 2 - a, kaf = i < 2; y.it(Math.cos(a) * (R - 0.14), 0, Math.sin(a) * (R - 0.14), don, () => {
      if (kaf) { const p = new THREE.PlaneGeometry(2.3, 3.8); p.translate(0, 1.9, 0); KAFES(y, D, p, { y: 0.6, z: 0.2 }); y.kutu(D.tas, 2.7, 0.2, 0.3, { y: 4.4, z: 0.2, renk: TAS }); return; }
      const s = new THREE.Shape([[-1.65, 0], [1.65, 0], [1.65, 1.62], [-1.65, 1.62]].map(q => new THREE.Vector2(...q))), k = kemerYolu({ gen: 2.7, yuk: 1.42, tip: 'sivri' }, -0.02); s.holes.push(k); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 10 }); y.ekle(D.atlas, atlasUv(g, PA.kafes, -1.65, -2, 3.3, 5.7), { y: 2.85, z: 0.2, uv: 'aynen', renk: '#e8d8c0' });
      kemerCer(y, D.tas, 2.62, 3.72, 0.16, 0.22, { y: 0.5, z: 0.16, renk: KREM }); y.ince(() => { y.kutu(D.tas, 2.5, 0.06, 0.1, { y: 1.75, z: 0.14, renk: '#d3c5a8' }); for (const q of [-1, 1]) y.kutu(D.tas, 0.32, 0.2, 0.3, { x: q * 1.36, y: 2.5, z: 0.22, renk: KREM }); });
    }); }
    // kasnak, yazı, oluk
    y.govde(D.tas, RK, RK, 2.75, 96, { y: H, acik: true, renk: TAS }); y.donel('metal', [[RK, 7.6], [RK + 0.42, 7.72], [RK + 0.42, 7.92], [RK + 0.1, 7.95], [RK - 0.2, 7.82], [14.4, 7.82]], 96, { renk: '#b9a98a' });
    const yz = new THREE.CylinderGeometry(RK + 0.08, RK + 0.08, 1.25, 48, 1, true, 58 * RAD, 64 * RAD), u = yz.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - (PA.harf[1] + PA.harf[3] * (1 - u.getY(i))) / 2048); y.ekle(D.atlas, yz, { y: 6.35, uv: 'aynen', renk: '#ffffff' });
    // basamaklı beyaz kubbe: 12 bindirmeli halka
    const E = [[14.35, 7.85], [13.25, 8.75], [12.2, 9.45], [11.2, 10.05], [10.35, 10.6], [9.6, 11.15], [8.95, 11.7], [8.35, 12.2], [7.8, 12.7], [7.3, 13.15], [6.85, 13.55], [6.45, 13.85], [6.1, 14.05]], B = '#f3f0e8';
    for (let i = 0; i < 12; i++) { const [r0, h0] = E[i], [r1, h1] = E[i + 1]; y.donel('duz', [[r0 + 0.02, h0 - 0.12], [r0 + 0.07, h0 + 0.04]], 80, { renk: '#d8d4c8' }); y.donel('duz', [[r0 + 0.07, h0 + 0.04], [(r0 + r1) / 2 + 0.05, (h0 + h1) / 2 + 0.06], [r1 - 0.02, h1 - 0.03]], 80, { renk: B, ton: 0.965 + (i % 3) * 0.018 }); }
    y.donel('duz', [[6.1, 14.05], [6.0, 14.2], [5.7, 14.2], [5.6, 13.3]], 72, { renk: '#e4dfd1' }); const K = [[5.6, 13.3], [4.5, 13.75], [3.4, 14.15], [2.3, 14.55], [1.2, 14.9], [0.3, 15.15]]; for (let i = 0; i < 5; i++) { y.donel('duz', [[K[i][0], K[i][1]], [K[i + 1][0] + 0.12, K[i + 1][1] - 0.1], [K[i + 1][0] + 0.05, K[i + 1][1]]], 56, { renk: B, duz: false }); }
    y.alem(2.1, { y: 15 });
    y.ince(() => { for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; y.it(Math.sin(a) * 7.0, 13.35, Math.cos(a) * 7.0, a, () => { const g = new Ag(); g.duz([[-0.42, 0, 0.42], [0.42, 0, 0.42], [0, 0.55, 0.12]], [0, 0.3, 1]); y.ekle('duz', g.geo(), { renk: '#3a2f25' }); const c = new Ag(); c.boru([-0.46, -0.02, 0.45], [0, 0.6, 0.14], 0.05, 5); c.boru([0.46, -0.02, 0.45], [0, 0.6, 0.14], 0.05, 5); y.ekle('duz', c.geo(), { renk: '#e9e4d7' }); }); } for (let i = 0; i < 24; i++) { const a = i * 15 * RAD; y.kutu('metal', 0.12, 0.35, 0.12, { x: Math.sin(a) * (RK + 0.38), y: 7.4, z: Math.cos(a) * (RK + 0.38), don: a, renk: '#a99877' }); } });
    y.engel(0, 0, 28, 13, 8); y.engel(0, 0, 13, 28, 8); y.engel(0, 0, 21.5, 21.5, 9); y.engel(0, 0, 15, 15, 12); y.engel(0, 0, 9, 9, 14.6);
  });
}

function tacKapi(y, D) {
  yuz(y, [-9.26, -37.86], [-35.55, -38.4], () => y.it(0, 0, 0, 0, () => { // orta göz, ön yüzü kuzeye bakar
    const W = 5.7, T = 6.9, Z = 0.95; for (const s of [-1, 1]) y.kutu(D.tas, 0.62, T - 0.2, 3.2, { x: s * (W / 2 - 0.31), z: Z - 1.6, renk: TAS }); y.kutu(D.tas, W, 1.8, 3.2, { y: T - 1.95, z: Z - 1.6, renk: TAS }); y.kutu(D.tas, W + 0.3, 0.22, 3.6, { y: T - 0.2, z: Z - 1.6, renk: KREM });
    const s = new THREE.Shape([[-2.3, 0], [2.3, 0], [2.3, 4.95], [-2.3, 4.95]].map(q => new THREE.Vector2(...q))); s.holes.push(kemerYolu({ gen: 3.1, yuk: 4.4, tip: 'sivri' }, 0.002)); const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 14 }); CINI(y, D, g, { z: Z - 0.32 });
    kemerCer(y, D.tas, 3.1, 4.4, 0.16, 0.34, { z: Z - 0.36, renk: KREM });
    atlasLevha(y, D, PA.ad, 4.7, 0.62, { y: T - 0.95, z: Z + 0.05 }); atlasLevha(y, D, PA.kufi, 3.9, 0.5, { y: T - 1.62, z: Z + 0.04 });
    { const k = new THREE.ShapeGeometry(new THREE.Shape(kemerYolu({ gen: 3.3, yuk: 4.5, tip: 'sivri' }, 0).getPoints(12))); y.ekle(D.atlas, atlasUv(k, PA.kafes, -1.65, 0, 3.3, 5.6), { z: 0.06, uv: 'aynen', renk: '#ffffff' }); } y.kutu('cam', 1.9, 2.35, 0.06, { z: 0.12, renk: '#33444c' }); y.ince(() => { for (const x of [-0.97, 0, 0.97]) y.kutu('metal', 0.08, 2.4, 0.12, { x, z: 0.15, renk: '#4c4238' }); y.kutu('metal', 2.02, 0.1, 0.12, { y: 2.36, z: 0.15, renk: '#4c4238' }); for (const x of [-0.12, 0.12]) y.kutu('metal', 0.04, 0.6, 0.06, { x, y: 0.9, z: 0.24, renk: '#cfd3d3' }); for (const q of [-1, 1]) { y.kutu(D.tas, 0.4, T - 1.4, 0.1, { x: q * (W / 2 - 0.31), y: 0.6, z: Z + 0.04, renk: KREM }); y.kutu(D.tas, 0.72, 0.5, 0.2, { x: q * (W / 2 - 0.31), z: Z + 0.06, renk: '#dccfb4' }); } });
    levha(y, 'duz', [[-W / 2, Z - 3.2], [W / 2, Z - 3.2], [W / 2, Z], [-W / 2, Z]], T, { renk: '#d9d2c2' });
  }));
}

/** Avluyu saran galeri: kolonlar, oymalı saçak, geride cam duvar ve renkli panolar */
function avlu(y, D) {
  const KS = kenarlar(AVLU).map(([a, b]) => [b, a]), adet = [4, 5, 5, 0, 6], r = rastgele(5), PANO = ['#2f8d6c', '#b13b52', '#cf8a2c', '#3b7ea6', '#7f9a3a', '#a94a2e'];
  const sira = KS.map(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1]; return Math.abs(dx) < 0.2 ? 4 : Math.abs(dz) < 0.2 ? 5 : dx * dz > 0 ? (Math.min(a[1], b[1]) < -20 ? 5 : 6) : 0; }); void adet;
  // döşemeler: galeri taşı ve ahşap güverte
  levha(y, 'zemin', AVLU.map(a => { const c = [-14, -12], d = Math.hypot(a[0] - c[0], a[1] - c[1]); return [c[0] + (a[0] - c[0]) * (d + 5) / d, c[1] + (a[1] - c[1]) * (d + 5) / d]; }), 0.14, { renk: '#cfc3aa' }); levha(y, 'ahsap', AVLU, 0.2, { renk: '#b98a5c' });
  KS.forEach(([a, b], ki) => yuz(y, a, b, L => {
    // yüz +z yönü avluya bakar; saçak kirişi
    const fn = Math.max(1, Math.round(L / 4.2)); for (let i = 0; i < fn; i++) atlasLevha(y, D, PA.friz, L / fn, 1.05, { x: -L / 2 + (i + 0.5) * L / fn, y: H - 1.1, z: 0.02 }); y.kutu(D.tas, L, 1, 0.55, { y: H - 1.12, z: -0.27, renk: TAS }); y.kutu(D.tas, L + 0.5, 0.28, 0.8, { y: H - 0.05, z: -0.1, renk: KREM }); y.kutu(D.tas, L, 0.12, 3.2, { y: H - 1.16, z: -1.9, renk: '#e0d6c2' });
    const n = sira[ki]; const kol = (x, w) => { y.kutu(D.tas, w, H - 1.4, w, { x, y: 0.15, z: -0.35, renk: TAS }); y.kutu(D.tas, w + 0.3, 0.24, w + 0.3, { x, y: H - 1.36, z: -0.35, renk: KREM }); y.ince(() => { y.kutu(D.tas, w + 0.16, 0.2, w + 0.16, { x, y: H - 1.58, z: -0.35, renk: KREM }); y.kutu(D.tas, w + 0.24, 0.32, w + 0.24, { x, y: 0.15, z: -0.35, renk: '#dccfb4' }); }); };
    if (n) for (let i = 0; i <= n; i++) kol(-L / 2 + i * L / n, 0.52); else for (const x of [-L / 2, -L * 0.21, L * 0.21, L / 2]) kol(x, 0.95);
    // cam duvar
    const zc = -3.15, hc = H - 1.3, G = L + 2, m = Math.round(G / 1.5); const c = new THREE.PlaneGeometry(G, hc); c.translate(0, hc / 2, 0); y.ekle('cam', c, { y: 0.15, z: zc, renk: '#2a3b40' });
    if (n) for (let i = 0; i < n; i++) { const w = L / n / 2; for (let k = 0; k < 2; k++) if (r() < 0.75) y.kutu('duz', w * 0.86, 1.15, 0.05, { x: -L / 2 + i * L / n + (k + 0.5) * w, y: hc - 1.3, z: zc + 0.06, renk: PANO[(r() * PANO.length) | 0], ton: 0.62 }); }
    y.ince(() => { for (let i = 0; i <= m; i++) y.kutu('metal', 0.05, hc, 0.1, { x: -G / 2 + i * G / m, y: 0.15, z: zc + 0.06, renk: '#8a8f8e' }); if (!n) { for (const x of [-9.4, -5, 5, 9.4]) y.kutu(D.tas, 2, hc, 0.3, { x, y: 0.15, z: zc + 0.1, renk: '#d8c39a' }); for (const h of [1.5, 2.5]) y.kutu('metal', 8.4, 0.08, 0.12, { y: h, z: zc + 0.08, renk: '#c9cccb' }); } });
  }));
  // orta bahçe: yedigen çiçeklik, ağaç, yuvarlak ahşap bank
  const OB = [[-19.6, -14.6], [-15.4, -19.6], [-8.4, -18.8], [-4.4, -12.6], [-7.8, -5.6], [-13.8, -4.8], [-19.2, -9.4]]; levha(y, 'cim', OB, 0.3, { renk: '#75613f' }); for (const [a, b] of kenarlar(OB)) yuz(y, a, b, L => y.kutu(D.tas, L + 0.1, 0.36, 0.16, { y: 0.05, renk: '#d9ccb0' }));
  const icinde = (p, q) => { let t = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) t = !t; return t; };
  const ort = [-11.8, -12]; y.ince(() => {
    const RY = ['#5c7a32', '#6f8a3c', '#4a6630', '#7a4a3c', '#8a7a4a', '#6d5a66', '#9a8f58', '#58763a'];
    for (let i = 0; i < 260; i++) { const p = [-20 + r() * 16, -20 + r() * 15.6]; if (!icinde(p, OB)) continue; const d = Math.hypot(p[0] - ort[0], p[1] - ort[1]); if (d < 2.6 || Math.abs((p[0] - ort[0]) * 0.35 + (p[1] - ort[1]) * 0.94) < 0.55) continue; const s = Math.floor((Math.atan2(p[1] - ort[1], p[0] - ort[0]) + 3.2) * 2.4); obek(y, p[0], 0.28, p[1], 0.55 + r() * 0.5, 0.4 + r() * 0.45, RY[(s + (r() < 0.2 ? 3 : 0)) % RY.length], r); }
    const b = new Ag(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, c = (i + 0.72) / 40 * Math.PI * 2, q = (t, s) => [ort[0] + Math.cos(t) * s, 0.72, ort[1] + Math.sin(t) * s]; b.duz([q(a, 1.25), q(a, 2.05), q(c, 2.05), q(c, 1.25)], [0, 1, 0]); } y.ekle('ahsap', b.geo(), { renk: '#8b6a48', uv: 'kutu' }); const m = new Ag(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, c = (i + 1) / 40 * Math.PI * 2; for (const s of [1.3, 2]) m.boru([ort[0] + Math.cos(a) * s, 0.66, ort[1] + Math.sin(a) * s], [ort[0] + Math.cos(c) * s, 0.66, ort[1] + Math.sin(c) * s], 0.035, 4); if (i % 5 === 0) for (const s of [1.3, 2]) m.boru([ort[0] + Math.cos(a) * s, 0.2, ort[1] + Math.sin(a) * s], [ort[0] + Math.cos(a) * s, 0.66, ort[1] + Math.sin(a) * s], 0.03, 4); } y.ekle('metal', m.geo(), { renk: '#5d5f5c' });
    y.agac(ort[0], ort[1], 5, 'cinar', { y: 0.25 });
  });
  minyaturler(y, D, r);
  y.engel(-14, -10, 1, 1, 5.2);
}
/** Alçak bitki öbeği */
function obek(y, x, h, z, g, b, renk, r) { const o = new THREE.IcosahedronGeometry(1, 0), p = o.attributes.position, t = r() * 9; for (let i = 0; i < p.count; i++) { const k = 1 + 0.22 * Math.sin(p.getX(i) * 7 + p.getZ(i) * 5 + t); p.setXYZ(i, p.getX(i) * g * k, Math.max(-0.1, p.getY(i)) * b * k, p.getZ(i) * g * k); } o.computeVertexNormals(); y.ekle('yaprak', o, { x, y: h, z, don: t, renk, ton: 0.85 + r() * 0.35 }); }

/** Selçuklu ve mevlevihane minyatürleri; yerleri fotoğraftan, biçimleri sadeleştirilmiş */
function minyaturler(y, D, r) {
  const T = '#c9bca2', G = '#7f8990', K = '#b4583c';
  const ev = (x, z, don, gx, gz, h, h0 = 0.75) => y.ince(() => y.it(x, h0, z, don, () => { y.kutu('duz', gx, h, gz, { renk: '#ece4d4' }); y.kirmaCati('duz', gx, gz, h * 0.42, { y: h, sacak: 0.1, renk: K }); y.ince(() => { const n = Math.max(2, Math.round(gx / 0.3)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (const t of h > 0.6 ? [0.25, 0.62] : [0.4]) y.kutu('duz', 0.09, h * 0.2, 0.02, { x: -gx / 2 + (i + 0.5) * gx / n, y: h * t, z: s * (gz / 2 + 0.01), renk: '#4a3a30' }); }); }));
  const cami = (x, z, don, s, turk, h0 = 0.75) => y.ince(() => y.it(x, h0, z, don, () => { y.kutu(D.tas, 1.6 * s, 0.75 * s, 1.6 * s, { renk: T }); y.govde('duz', 0.68 * s, 0.68 * s, 0.22 * s, 16, { y: 0.75 * s, renk: T }); y.kubbe('metal', 0.68 * s, 0.5 * s, 24, { y: 0.97 * s, renk: turk ? '#2c8f8b' : G }); for (const i of [-1, 0, 1]) y.kubbe('metal', 0.26 * s, 0.18 * s, 14, { x: i * 0.53 * s, y: 0.52 * s, z: 1.06 * s, renk: G }); y.kutu(D.tas, 1.6 * s, 0.52 * s, 0.52 * s, { z: 1.06 * s, renk: T }); y.govde('duz', 0.09 * s, 0.075 * s, 1.9 * s, 12, { x: 0.95 * s, z: 0.6 * s, renk: '#cfc4ac' }); y.govde('duz', 0.15 * s, 0.15 * s, 0.07 * s, 12, { x: 0.95 * s, y: 1.35 * s, z: 0.6 * s, renk: '#cfc4ac' }); y.govde('metal', 0.1 * s, 0.01, 0.4 * s, 12, { x: 0.95 * s, y: 1.9 * s, z: 0.6 * s, renk: G, duz: false }); y.ince(() => { for (const q of [-1, 1]) for (let i = 0; i < 3; i++) y.kutu('duz', 0.03, 0.28 * s, 0.14 * s, { x: q * 0.805 * s, y: 0.2 * s, z: (i - 1) * 0.45 * s, renk: '#3b332b' }); }); }));
  // yükseltilmiş adalar: taş kenar, toprak, cam korkuluk
  const AD = [[[-29, -27.8], [-13.4, -27.8], [-15.6, -23.4], [-21.4, -19.6], [-24.6, -14.6], [-24.8, -11.6], [-29, -11]], [[-9.6, -26.2], [-6.8, -24.2], [4.1, -11.4], [2.2, -9.2], [-10, -23.2]], [[-28.4, -8.6], [-25.8, -10.4], [-13.4, 4.4], [-13.8, 6.6], [-15, 6.2]], [[0.8, -7.4], [2.9, -5.4], [-7, 4.6], [-9.1, 2.5]]];
  AD.forEach((q, k) => { const h = k ? 0.78 : 0.42; levha(y, 'cim', q, h - 0.05, { renk: '#6d7a42' }); for (const [a, b] of kenarlar(q)) yuz(y, a, b, L => { y.kutu(D.tas, L + 0.15, h, 0.24, { renk: '#d9ccb0' }); y.ince(() => { const g = new THREE.PlaneGeometry(L, 0.45); g.translate(0, 0.225, 0); y.ekle('cam', g, { y: h, z: 0.02, renk: '#9fb7ba' }); for (let i = 0; i <= Math.round(L / 1.6); i++) y.kutu('metal', 0.06, 0.5, 0.08, { x: -L / 2 + i * L / Math.round(L / 1.6), y: h, z: 0.04, renk: '#6c7272' }); }); }); });
  // Mevlana külliyesi (kuzeybatı köşe)
  y.ince(() => y.it(-24.2, 0.42, -23.6, -0.78, () => { levha(y, 'zemin', [[-3.4, -2.4], [3.6, -2.4], [3.6, 4], [-3.4, 4]], 0.05, { renk: '#d8cbb0' }); y.kutu(D.tas, 3.4, 0.85, 2.6, { renk: T }); for (const [a, b, s] of [[-0.95, -0.45, 0.62], [0.35, -0.5, 0.55], [-0.95, 0.7, 0.5], [0.25, 0.7, 0.42]]) { y.govde('duz', s, s, 0.16, 20, { x: a, y: 0.85, z: b, renk: T }); y.kubbe('metal', s, s * 0.72, 24, { x: a, y: 1.01, z: b, renk: G }); } y.govde('duz', 0.42, 0.42, 0.55, 24, { x: 1.25, y: 0.85, z: -0.6, renk: '#2a9a90' }); y.dilimli('duz', [[0.42, 0], [0.4, 0.35], [0.02, 1.05]], 16, 0.08, { x: 1.25, y: 1.4, z: -0.6, renk: '#1f9288' }); y.govde('duz', 0.11, 0.09, 2.5, 16, { x: -1.55, z: 1.45, renk: '#c4a98a' }); y.govde('duz', 0.19, 0.19, 0.08, 16, { x: -1.55, y: 1.8, z: 1.45, renk: '#cbb79a' }); y.govde('metal', 0.12, 0.01, 0.55, 16, { x: -1.55, y: 2.5, z: 1.45, renk: G, duz: false }); y.kutu('metal', 2.9, 0.1, 0.8, { x: 0, y: 0.6, z: 1.7, renk: G }); y.ince(() => { for (let i = 0; i < 8; i++) y.govde('duz', 0.04, 0.04, 0.6, 8, { x: -1.35 + i * 0.385, z: 2, renk: '#e3dcc8' }); for (let i = 0; i < 9; i++) { y.kutu(D.tas, 0.42, 0.42, 0.42, { x: -3.1, z: -2 + i * 0.6, renk: T }); y.kubbe('metal', 0.2, 0.16, 12, { x: -3.1, y: 0.42, z: -2 + i * 0.6, renk: G }); } for (const [a, b] of [[1.6, 2.6], [2.5, 1.6], [2.6, 3.1]]) { y.govde(D.tas, 0.28, 0.28, 0.42, 8, { x: a, z: b, renk: T }); y.govde('metal', 0.32, 0.02, 0.3, 8, { x: a, y: 0.42, z: b, renk: G }); } }); }));
  for (const [x, z, d, a, b, h] of [[-17.6, -25.6, 0.2, 2.6, 1.2, 0.95], [-19.8, -26.4, 0, 1.6, 1.1, 0.8], [-18.4, -23.9, 0.7, 1.5, 1, 0.8], [-20.4, -24.4, 0.4, 1.4, 1.8, 0.75], [-27.4, -14.6, 0, 1.4, 2.4, 0.8], [-26.2, -12.6, 0.2, 1.7, 1, 0.7]]) ev(x, z, d, a, b, h, 0.4);
  cami(-15.6, -26.1, 0.4, 0.62, 0, 0.42); cami(-27.4, -18.2, 1.57, 0.95, 0, 0.42);
  for (const [x, z, s] of [[-6.6, -22, 0.85], [-1.4, -15.8, 1], [2.1, -11.4, 0.75]]) cami(x, z, -0.85, s, 0); for (const [x, z, a, b, h] of [[-8.2, -23.8, 1.3, 0.8, 0.6], [-4.8, -19.8, 1.4, 1, 0.75], [-3.3, -18, 1.1, 1.3, 0.6], [0.6, -13.2, 1.5, 0.9, 0.7]]) ev(x, z, -0.85, a, b, h);
  for (const [x, z, s] of [[-24.4, -6.6, 1], [-19.4, -0.6, 0.85], [-15.2, 4.4, 0.7]]) cami(x, z, 2.27, s, s > 0.9); for (const [x, z, a, b, h] of [[-26.4, -8.8, 1.3, 0.9, 0.6], [-22, -3.6, 1.5, 1, 0.7], [-17.2, 2.2, 1.6, 0.9, 0.65]]) ev(x, z, 2.27, a, b, h);
  for (const [x, z, a, b, h] of [[1, -5.6, 1.8, 1.2, 0.9], [-2.6, -1.8, 2, 1.3, 0.75], [-6.6, 2.3, 1.7, 1.1, 0.8]]) ev(x, z, 0.785, a, b, h);
  y.ince(() => { const RY = ['#4f6b34', '#66793a', '#7d6a35', '#8a4a35', '#3f5c36']; AD.forEach((q, k) => { const xs = q.map(a => a[0]), zs = q.map(a => a[1]), h = k ? 0.72 : 0.36; const ic = p => { let t = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) t = !t; return t; }; for (let i = 0; i < (k ? 90 : 210); i++) { const p = [Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), Math.min(...zs) + r() * (Math.max(...zs) - Math.min(...zs))]; if (!ic(p) || (k === 0 && Math.hypot(p[0] + 24.2, p[1] + 23.6) < 4.2)) continue; if (r() < 0.14) y.agac(p[0], p[1], 0.8 + r() * 0.8, 'cam', { y: h }); else obek(y, p[0], h, p[1], 0.22 + r() * 0.24, 0.2 + r() * 0.3, RY[(r() * 5) | 0], r); } }); });
}

function araba(y, x, z, don, renk, tip) {
  const kes = (P, g) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(...p))), { depth: g, bevelEnabled: false }); e.translate(0, 0, -g / 2); return e; }, U = tip === 2 ? 0.35 : 0;
  y.it(x, 0.12, z, don, () => { y.ekle('metal', kes([[-2.15, 0.35], [2.1, 0.35], [2.2, 0.62], [2.05, 0.82], [1.15, 0.96], [-1.95, 1 + U * 0.3], [-2.2, 0.85]], 1.76), { renk }); y.ekle('cam', kes([[1.12, 0.95], [0.45, 1.42 + U], [tip ? -1.75 : -1.05, 1.44 + U], [tip ? -2.05 : -1.75, 0.98]], 1.5), { renk: '#2b353b' }); y.kutu('metal', tip ? 2.1 : 1.45, 0.05, 1.42, { x: tip ? -0.65 : -0.3, y: 1.43 + U, renk }); for (const a of [-1.35, 1.35]) for (const s of [-1, 1]) { const w = new THREE.CylinderGeometry(0.33, 0.33, 0.14, 14); w.rotateX(Math.PI / 2); y.ekle('duz', w, { x: a, y: 0.33, z: s * 0.84, renk: '#24272a' }); } y.kutu('duz', 0.05, 0.16, 1.4, { x: 2.14, y: 0.6, renk: '#e9ecec' }); y.kutu('duz', 0.05, 0.14, 1.5, { x: -2.19, y: 0.72, renk: '#8f1d1d' }); });
}
function fener(y, x, z) { y.ince(() => { const c = '#1f2326'; y.govde('metal', 0.16, 0.1, 0.7, 10, { x, y: 0.12, z, renk: c }); y.govde('metal', 0.07, 0.05, 3.7, 8, { x, y: 0.7, z, renk: c }); y.govde('metal', 0.12, 0.2, 0.12, 8, { x, y: 4.35, z, renk: c }); y.govde('cam', 0.17, 0.24, 0.42, 6, { x, y: 4.47, z, renk: '#f2e8cc' }); y.govde('metal', 0.3, 0.05, 0.24, 6, { x, y: 4.89, z, renk: c }); }); y.lamba(x, 4.7, z, '#ffe2ae', 2.2); }

function cevre(y, D) {
  const r = rastgele(19);
  // taş döşeli ön meydan ve yıldız panosu
  levha(y, 'zemin', [[-39, -66], [5, -66], [5, -46], [-3, -36], [-3, -31], [-36, -31], [-39, -36]], 0.07, { renk: '#d9cbb0' }); { const g = atlasUv(new THREE.PlaneGeometry(24, 18), PA.yildiz, -12, -9, 24, 18); g.rotateX(-Math.PI / 2); y.ekle(D.atlas, g, { x: -19, y: 0.14, z: -53.5, uv: 'aynen', renk: '#ffffff' }); }
  // müze tabelası: beyaz kaide, kent silueti, renkli levhalar
  y.it(-24.2, 0.12, -56.5, Math.PI, () => { y.kutu('duz', 6.8, 0.2, 1.3, { renk: '#c9c4b8' }); const S = [[-2.9, 0], [2.9, 0], [2.9, 0.9], [2.55, 0.9], [2.55, 1.02], [2.4, 1.12], [2.25, 1.02], [2.1, 0.98], [1.9, 1.05], [1.7, 0.95], [1.5, 1.1], [1.3, 1.4], [1.1, 1.05], [0.8, 1], [0.8, 1.45], [0.62, 1.55], [0.42, 1.45], [0.42, 1], [0.1, 0.98], [-0.2, 1.02], [-0.2, 1.55], [-0.32, 1.55], [-0.32, 1.05], [-0.7, 1.2], [-1.1, 1.05], [-1.35, 1.1], [-1.6, 1.0], [-1.75, 1.3], [-1.9, 1.05], [-2.1, 1.05], [-2.4, 1.25], [-2.7, 1.02], [-2.9, 0.95]]; const g = new THREE.ExtrudeGeometry(new THREE.Shape(S.map(a => new THREE.Vector2(...a))), { depth: 0.4, bevelEnabled: false }); y.ekle('duz', g, { y: 0.2, z: -0.2, renk: '#efeee9' }); atlasLevha(y, D, PA.tabela, 5.4, 0.72, { y: 0.26, z: 0.23 }); y.ince(() => { ['#d79a2c', '#2d6fb4', '#3aa04a', '#d9a63a', '#c9402f', '#4aa884', '#2f8fc0', '#2b9a90', '#a5652a', '#c12a83'].forEach((c, i) => y.kutu('duz', 0.5, 0.62, 0.05, { x: -2.6 + i * 0.57, y: 1.15 + 0.08 * Math.sin(i * 2), z: -0.08, don: 0.2 * Math.sin(i * 3), renk: c })); for (const x of [-2.75, -1.45, 0.2, 1.75, 2.8]) y.govde('duz', 0.05, 0.03, 1.5, 8, { x, y: 0.2, z: -0.1, renk: '#e6e4dc' }); }); });
  // kuzeydoğu çim şeridi: süs çiti ve küçük servi
  const n = [0.713, -0.701], t = [0.701, 0.713], A = [-4.65, -32.2], ser = (s, d) => [A[0] + t[0] * s + n[0] * d, A[1] + t[1] * s + n[1] * d]; levha(y, 'cim', [ser(-1, 0.6), ser(-1, 5.2), ser(48, 5.2), ser(52, 9), ser(60, 7), ser(47, 0.6)], 0.2, { renk: '#5f7f3a' }); for (const [a, b] of [[ser(-1, 5.3), ser(48, 5.3)]]) yuz(y, a, b, L => y.kutu('duz', L, 0.24, 0.25, { renk: '#cfc6b2' }));
  y.ince(() => { for (let i = 0; i < 150; i++) { const s = i * 0.32, p = ser(s, 2.9 + 1.1 * Math.sin(s * 0.75)); obek(y, p[0], 0.2, p[1], 0.26, 0.34, '#3f5e2f', r); } for (let i = 0; i < 9; i++) { const p = ser(1.5 + i * 5.27, 1.4); y.agac(p[0], p[1], 1.9, 'servi', { y: 0.2 }); } for (const [x, z] of [[2.5, -48], [2.5, -56], [-37, -60]]) y.donel('yaprak', [[1.0, 0.1], [1.25, 0.8], [1.15, 1.8], [0.8, 2.7], [0.02, 3.2]], 24, { x, z, renk: '#53713a', duz: false }); });
  for (let i = 0; i < 6; i++) { const p = ser(3 + i * 9, 4.6); fener(y, p[0], p[1]); } for (const [x, z] of [[-34, -44], [-4, -43], [-34, -63], [-4, -63], [-19, -64], [40, 14], [38, 36], [24, 44], [8, 42], [-8, 26], [-20, 14], [-32, 3]]) fener(y, x, z);
  // çevre kaldırımı
  levha(y, 'zemin', [[-38.6, -40], [-35, -40], [-35, -1], [0.5, 32], [8, 37], [22, 41.5], [34, 37], [39.4, 24], [38, 14], [30, 1], [34, 1], [43, 20], [41, 34], [30, 44], [18, 46], [4, 41], [-3, 33], [-38.6, 0]], 0.09, { renk: '#cfc3aa' });
  // güneybatıda çim ve çalılar
  levha(y, 'zemin', [[23, 6], [30.5, 3.5], [38, 14], [40.5, 25], [36, 38], [22, 44], [8, 41], [0, 32], [8, 22]], 0.05, { renk: '#cfc5b2' }); // kasnak çevresinde döşeme
  levha(y, 'cim', [[-37, 3], [-4, 33.6], [-8, 38], [-41, 8]], 0.16, { renk: '#66803e' }); y.ince(() => { for (let i = 0; i < 9; i++) y.agac(-35.5 + i * 3.6, 7.2 + i * 3.35, 1.6, 'cali', { y: 0.16 }); });
  // otopark: asfalt, sarı çizgi, araçlar (araç sayısı ve yeri örnektir)
  levha(y, 'zemin', [ser(-1, 5.5), ser(8, 5.5), ser(48, 5.5), ser(54, 24), ser(40, 32), ser(2, 32), ser(-6, 22)], 0.06, { renk: '#8d8e8c' }); const sari = new Ag(), S = (s0, d0, s1, d1) => { const a = ser(s0, d0), b = ser(s1, d1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 0.07, x = -(b[1] - a[1]) / L * k, z = (b[0] - a[0]) / L * k; sari.duz([[a[0] - x, 0.11, a[1] - z], [b[0] - x, 0.11, b[1] - z], [b[0] + x, 0.11, b[1] + z], [a[0] + x, 0.11, a[1] + z]], [0, 1, 0]); }; for (let i = 0; i <= 17; i++) S(2 + i * 2.6, 6.4, 2 + i * 2.6, 11.4); S(2, 11.4, 46.2, 11.4); for (let i = 0; i <= 12; i++) S(8 + i * 2.6, 18, 8 + i * 2.6, 28); S(8, 23, 39.2, 23); y.ekle('duz', sari.geo(), { renk: '#d9a83a', uv: 'kutu' });
  const RK = ['#e9ebec', '#e4e6e7', '#eef0f0', '#24272b', '#8c9397', '#a3a9ac', '#8a2024', '#31415f', '#5c6468', '#dfe2e3', '#6f8a80'], ark = Math.atan2(-n[1], n[0]); y.ince(() => { for (let i = 0; i < 17; i++) if (r() < 0.72) { const p = ser(3.3 + i * 2.6, 8.9); araba(y, p[0], p[1], ark + (r() < 0.6 ? Math.PI : 0), RK[(r() * 11) | 0], (r() * 3) | 0); } for (let i = 0; i < 12; i++) for (const d of [20.5, 25.5]) if (r() < 0.6) { const p = ser(9.3 + i * 2.6, d); araba(y, p[0], p[1], ark + (r() < 0.5 ? Math.PI : 0), RK[(r() * 11) | 0], (r() * 3) | 0); } const b = new Ag(); for (let i = 0; i < 16; i++) { const p = ser(-2.2, 5.6 + i * 1.7); b.boru([p[0], 0.05, p[1]], [p[0], 0.95, p[1]], 0.07, 8); } y.ekle('metal', b.geo(), { renk: '#2a2d30' }); });
}

export function kur() {
  const y = new Yapici(31), D = dokular(), E = kenarlar(TABAN), bul = (a, b) => E.find(([p, q]) => (Math.hypot(p[0] - a[0], p[1] - a[1]) < 0.1 && Math.hypot(q[0] - b[0], q[1] - b[1]) < 0.1) || (Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.1 && Math.hypot(q[0] - a[0], q[1] - a[1]) < 0.1));
  const N = bul(TABAN[0], TABAN[1]); duvar(y, D, N[0], N[1], ['cini', 'cini*', 'sagir', 'cini*', 'cini']); tacKapi(y, D);
  { const e = bul(TABAN[1], TABAN[2]); duvar(y, D, e[0], e[1], ['sagir']); } { const e = bul(TABAN[2], TABAN[3]); duvar(y, D, e[0], e[1], []); }
  { const e = bul(TABAN[3], TABAN[4]), g = ['kafes', 'kafes', 'kafes', 'kafes', 'cini', 'cini', 'cini', 'cini', 'cini']; duvar(y, D, e[0], e[1], Math.hypot(e[0][0] - TABAN[4][0], e[0][1] - TABAN[4][1]) < 1 ? g : [...g].reverse(), 1.15); }
  { const e = bul(TABAN[7], TABAN[8]), g = ['kafes', 'kafes', 'kafes', 'kafes', 'cini', 'cini', 'cini', 'cini', 'cini']; duvar(y, D, e[0], e[1], Math.hypot(e[0][0] - TABAN[7][0], e[0][1] - TABAN[7][1]) < 1 ? g : [...g].reverse(), 1.15); } // güneybatı: karşı duvarın eşi kabul edildi (tahmin)
  { const e = bul(TABAN[4], TABAN[5]); duvar(y, D, e[0], e[1], []); } { const e = bul(TABAN[8], TABAN[9]); duvar(y, D, e[0], e[1], []); } { const e = bul(TABAN[9], TABAN[10]); duvar(y, D, e[0], e[1], []); }
  { const e = bul(TABAN[10], TABAN[0]); duvar(y, D, e[0], e[1], ['kafes', 'kafes', 'kafes', 'kafes', 'kafes', 'kafes'], 1.15); } // batı yüzü komşu binaya bakar (tahmin)
  // düz çatı: taş kaplı, avlu açıklığı, kubbe yanında makineler
  levha(y, 'duz', TABAN, H + 0.02, { renk: '#e2dac8' }, [AVLU]);
  for (const [x, z] of [[-32.6, -32.8], [-28, -32.8], [-23, -32.8], [-17.5, -32.8], [-12.6, -32.6], [-6.6, -29], [-2, -24.9], [2.6, -20.4], [6.9, -16], [11, -11.6], [-32.7, -27], [-32.7, -21.8], [-32.7, -16.6], [-32.6, -11.4], [-29.8, -4.9], [-25.8, -0.6], [-21.8, 3.8], [-17.8, 8.1], [-13.8, 12.3]]) kulah(y, D, x, z);
  y.kutu('duz', 9, 1.5, 3, { x: 11, y: H, z: 7.4, don: -0.78, renk: '#eeeae0' }); y.kutu('duz', 2.2, 1.3, 3, { x: 6.6, y: H, z: 11.5, don: -0.78, renk: '#f1eee6' }); y.kutu('metal', 3.4, 1.5, 2.2, { x: 17.5, y: H + 0.35, z: 0.8, don: -0.78, renk: '#d6d9d8' });
  y.ince(() => { y.it(17.5, H, 0.8, -0.78, () => { for (const s of [-0.8, 0.8]) y.govde('metal', 0.6, 0.6, 0.12, 20, { x: s, y: 1.85, renk: '#3c4245' }); for (let i = 0; i < 6; i++) y.kutu('metal', 3.2, 0.05, 0.05, { y: 0.6 + i * 0.2, z: 1.12, renk: '#7c8485' }); for (const a of [-1.5, 1.5]) for (const b of [-0.9, 0.9]) y.kutu('metal', 0.1, 0.4, 0.1, { x: a, z: b, renk: '#6d7374' }); y.kutu('metal', 0.8, 0.7, 6, { x: -0.6, y: 0.3, z: 3.8, renk: '#b9bfbf' }); y.kutu('metal', 3.4, 0.7, 2.2, { x: -0.6, y: 0.3, z: 6.6, renk: '#a7aeae' }); }); for (const [x, z] of [[4, 18], [10, 2], [14, -4], [-4, 22]]) { y.govde('metal', 0.25, 0.25, 0.7, 12, { x, y: H, z, renk: '#cfd3d2' }); y.govde('metal', 0.38, 0.1, 0.22, 12, { x, y: H + 0.7, z, renk: '#dfe2e1' }); } for (let i = 0; i < 12; i++) y.kutu('duz', 0.03, 1.5, 0.04, { x: 11 - 3 * 0.7 + i * 0.36, y: H, z: 7.4 + 2.2, renk: '#d3cec0' }); });
  avlu(y, D); kubbe(y, D); cevre(y, D);
  y.engel(-22.5, -34, 27, 8.6, H + 0.4); y.engel(-22.3, -36.8, 6, 4, 7.1); y.engel(-32.6, -20, 6.4, 32, H + 0.4); y.engel(9, -16.5, 47, 7, H + 0.4, -45.5 * RAD); y.engel(-18.5, 13, 48, 7, H + 0.4, -42.7 * RAD); y.engel(7, 9.5, 26, 22, H + 1.2, 45 * RAD);
  return y.bitir();
}
