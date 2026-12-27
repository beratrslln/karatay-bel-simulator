// İrfan Medeniyeti Araştırma ve Kültür Merkezi (İRFA), Aslanlı Kışla Cd., Karatay. Cephesinde 2017 yazar.
// Taban çizgisi: OSM w1527936719. Uyduya göre kanat ve köşe ölçüleri 0,5 m düzeltildi.
// Fotoğraflar: insanveirfan.org (ön cephe, tam karşıdan), konya.bel.tr hizmet binaları (köşe, avlu, akşam), yandex sokak görünümü (doğu),
//   haberdairesi.com 2021/12/12, konya.bel.tr konyanuma_odul, konyahaber.tr 2024 ve karamanhabercisi.com (havadan dört yön), Esri uydu.
// Yükseklikler ön cephe fotoğrafından okundu: saçak 9.35, köşe blokları 8.35, taç kapı 11.65 m. Çadır çatının tepesi iki fotoğraftan yaklaşık 17.5 m.
// Sayılan: doğuda 5 + 8 pencere, kuzeyde 4 pencere ve 2 köşe gözü, çadırda 8 uç, avlu yanlarında 4 göz. Batı yüzü doğunun eşidir; güney yüzü tahmindir.
import { Yapici, ozelMalzeme, rastgele, THREE } from '../ortak.js';

export const OSM = ['w1527936719'];
export const GEZ = { aci: 146, egim: 24, uzaklik: 92, hedefY: 6 };
export const AGAC_YOK = 1.05;

const EKSEN = -0.0148, TAS = '#dcc69c', TAS2 = '#d2ba8e', KREM = '#f3ecdc', KIZIL = '#84352a', ROOF = '#ead8b2', SACAK = '#e2d2ae', KOYU = '#23262a';
const H = 9.35, HK = 8.35, HT = 11.65, X1 = 18.6, XK = 16.65, XW = 12.2, XG = 12.4, XC = 17, XT = 3.8, Z0 = -31.7, Z1 = -29.3, Z2 = -27.7, Z3 = -22.65, Z4 = 0.2, Z5 = 3.2, Z6 = 26.25, Z7 = 31.15;
const AV = [6.75, -17.6, 0.95], CADIR = [0, 20.5], RAD = Math.PI / 180;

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

/** Tek atlas (2048 x 2048): çini kuşak ve levha, kafesler, kapı, yazılar, afişler, çatı dikişi. [x, y, en, boy] piksel */
const PA = { kusak: [0, 0, 2048, 132], cini: [0, 140, 900, 960], kafes: [910, 140, 400, 736], yan: [1320, 140, 150, 620], kapi: [1480, 140, 430, 620], dikis: [1320, 770, 512, 256], uzun: [0, 1110, 2048, 240], ad: [0, 1360, 640, 220], metin: [0, 1590, 640, 230], kbb: [650, 1360, 380, 300], yil: [650, 1670, 200, 80], turuncu: [1040, 1360, 620, 230], kork: [1670, 1360, 370, 110], af0: [860, 1740, 290, 300], af1: [1155, 1740, 290, 300], af2: [1450, 1740, 290, 300], af3: [1745, 1740, 290, 300] };
function dokular() {
  return { tas: 'tas', atlas: ozelMalzeme('irfAtlas', 2048, 2048, (g, W0, H0, r) => {
    g.clearRect(0, 0, W0, H0); const parca = ([x, y, w, h], gw, gh, ciz) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(w / gw, h / gh); ciz(gw, gh); g.restore(); };
    // çini karosu: lacivert ve turkuaz yıldız, beyaz geçme
    const karo = (X, Y, s) => { const v = 0.9 + r() * 0.2; g.fillStyle = `rgb(${72 * v},${98 * v},${164 * v})`; g.fillRect(X, Y, s, s); g.strokeStyle = '#dbe4f1'; g.lineWidth = s * 0.05; g.save(); g.translate(X + s / 2, Y + s / 2); for (let k = 0; k < 2; k++) { g.rotate(k * Math.PI / 4); g.strokeRect(-s * 0.29, -s * 0.29, s * 0.58, s * 0.58); } g.fillStyle = '#4fa6c0'; g.beginPath(); g.arc(0, 0, s * 0.14, 0, 7); g.fill(); g.restore(); g.lineWidth = s * 0.035; g.beginPath(); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.moveTo(X + a * s, Y + b * s); g.lineTo(X + (a ? 0.79 : 0.21) * s, Y + (b ? 0.79 : 0.21) * s); } g.stroke(); g.fillStyle = 'rgba(14,26,66,.4)'; g.fillRect(X, Y, s, s * 0.03); g.fillRect(X, Y, s * 0.03, s); };
    parca(PA.kusak, 2048, 132, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 47; i++) karo(i * 43.6, j * 44, 44.1); }); parca(PA.cini, 900, 960, () => { for (let j = 0; j < 37; j++) for (let i = 0; i < 35; i++) karo(i * 26, j * 26, 26.1); });
    // pencere kafesi: koyu demir geçme, arkasında koyu cam
    parca(PA.kafes, 400, 736, (w, h) => { const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#7f9cad'); b.addColorStop(0.55, '#4d6473'); b.addColorStop(1, '#2f3f4a'); g.fillStyle = b; g.fillRect(0, 0, w, h); const s = w / 3; for (const [c, l] of [['#0c0e10', 13], ['#2b2723', 5]]) { g.strokeStyle = c; g.lineWidth = l; for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { g.save(); g.translate((i + 0.5) * s, (j + 0.5) * s); g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36); } g.closePath(); g.moveTo(s * 0.17, 0); g.arc(0, 0, s * 0.17, 0, 7); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.moveTo(Math.cos(a) * s * 0.17, Math.sin(a) * s * 0.17); g.lineTo(Math.cos(a) * s * (k % 2 ? 0.7 : 0.5), Math.sin(a) * s * (k % 2 ? 0.7 : 0.5)); } g.stroke(); g.restore(); } } g.fillStyle = '#14110f'; g.fillRect(w / 2 - 9, 0, 18, h); g.strokeStyle = '#14110f'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); });
    parca(PA.yan, 150, 620, (w, h) => { g.fillStyle = '#12161a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a342e'; g.lineWidth = 5; for (let j = -1; j < 17; j++) for (let i = 0; i < 4; i++) { const x = i * w / 4, y = j * h / 16, a = w / 4, b = h / 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + a, y + b); g.moveTo(x + a, y); g.lineTo(x, y + b); g.stroke(); g.strokeRect(x + a * 0.25, y + b * 0.25, a / 2, b / 2); } g.strokeStyle = '#0b0c0d'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); });
    // oymalı ahşap kapı
    parca(PA.kapi, 430, 620, (w, h) => { g.fillStyle = '#5a2f1a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,12,4' : '150,88,48'},${0.05 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 2, 30 + r() * 120); } for (const x of [18, w / 2 + 8]) for (const [y, k] of [[22, 130], [172, 270], [462, 136]]) { const e = w / 2 - 28; g.fillStyle = '#4a2513'; g.fillRect(x, y, e, k); g.strokeStyle = '#8a5230'; g.lineWidth = 5; g.strokeRect(x, y, e, k); g.lineWidth = 3; const cx = x + e / 2, cy = y + k / 2, R = Math.min(e, k) * 0.38; g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? R * 0.62 : R; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.stroke(); g.beginPath(); g.arc(cx, cy, R * 0.35, 0, 7); g.stroke(); } g.fillStyle = '#231008'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillStyle = '#caa45a'; g.fillRect(w / 2 - 22, h * 0.52, 7, 40); g.fillRect(w / 2 + 15, h * 0.52, 7, 40); });
    // çadır çatının kenetli sacı: saçağa koşut dikişler
    parca(PA.dikis, 512, 256, (w, h) => { g.fillStyle = '#eceee6'; g.fillRect(0, 0, w, h); const n = 14; for (let i = 0; i < n; i++) { const y = i * h / n, v = 228 + r() * 14; g.fillStyle = `rgb(${v},${v + 2},${v - 8})`; g.fillRect(0, y, w, h / n); g.fillStyle = 'rgba(96,104,98,.75)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, y + 2, w, 2); } });
    // yazılar: metal harfler
    g.textBaseline = 'middle'; const yaz = (m, f, c, x, y, en) => { g.font = f; g.save(); g.translate(x, y); g.scale(en / g.measureText(m).width, 1); g.fillStyle = c; g.fillText(m, 0, 0); g.restore(); };
    const amblem = (x, y, s, c) => { g.save(); g.translate(x, y); g.fillStyle = c; g.beginPath(); g.moveTo(-s, s); g.lineTo(-s, 0); g.quadraticCurveTo(-s * 0.9, -s * 0.8, 0, -s * 1.15); g.quadraticCurveTo(s * 0.9, -s * 0.8, s, 0); g.lineTo(s, s); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.07; g.beginPath(); for (let i = 1; i < 6; i++) { g.moveTo(-s + i * s / 3, s); g.lineTo(0, -s * 0.9); } for (const q of [0.35, 0.72, 1.1]) { g.moveTo(-s, s - q * s); g.lineTo(s, s - q * s); } g.stroke(); g.restore(); };
    parca(PA.uzun, 2048, 240, () => { amblem(110, 122, 88, KOYU); yaz('İRFA', '500 214px Georgia', KOYU, 250, 132, 560); g.fillStyle = KOYU; g.fillRect(860, 24, 7, 196); yaz('İRFAN MEDENİYETİ', '600 86px Georgia', KOYU, 900, 76, 700); yaz('ARAŞTIRMA VE KÜLTÜR MERKEZİ', '600 86px Georgia', KOYU, 900, 174, 1120); });
    parca(PA.ad, 640, 220, () => { amblem(92, 118, 78, KOYU); yaz('İRFA', '500 190px Georgia', KOYU, 200, 122, 420); }); parca(PA.metin, 640, 230, () => { yaz('İRFAN MEDENİYETİ', '600 58px Georgia', KOYU, 90, 40, 460); yaz('ARAŞTIRMA VE KÜLTÜR', '600 58px Georgia', KOYU, 14, 114, 612); yaz('MERKEZİ', '600 58px Georgia', KOYU, 196, 188, 248); });
    parca(PA.kbb, 380, 300, () => { g.fillStyle = KOYU; g.beginPath(); g.arc(190, 76, 60, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(190, 84, 34, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillRect(172, 60, 36, 66); yaz('KONYA', '700 44px Arial', KOYU, 126, 170, 128); yaz('BÜYÜKŞEHİR', '700 56px Arial', KOYU, 14, 220, 352); yaz('BELEDİYESİ', '700 34px Arial', KOYU, 92, 268, 196); });
    parca(PA.yil, 200, 80, () => yaz('2017', '600 74px Georgia', KOYU, 8, 42, 184)); parca(PA.turuncu, 620, 230, () => { yaz('İRFA', '700 200px Georgia', '#7a2f08', 22, 126, 580); yaz('İRFA', '700 200px Georgia', '#ff9a3c', 14, 118, 580); });
    parca(PA.kork, 370, 110, (w, h) => { g.fillStyle = '#2e1a0f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8f5c36'; g.lineWidth = 6; const s = 37; for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const x = i * s, y = j * s; g.beginPath(); g.moveTo(x, y + s / 2); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + s / 2); g.lineTo(x + s / 2, y + s); g.closePath(); g.stroke(); } g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 10, w, 10); });
    // etkinlik afişleri (renk ve başlık fotoğraftan, içleri sade)
    for (const [k, a, b, m] of [['af0', '#c98a1c', '#2a1c14', 'SEMA'], ['af1', '#a3262c', '#3b1012', 'MEŞK'], ['af2', '#d79a24', '#3a2312', 'SEMA'], ['af3', '#23745f', '#0f3a33', '']]) parca(PA[k], 290, 300, (w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath(); g.arc(w * 0.62, h * 0.66, 78, 0, 7); g.fill(); g.fillStyle = 'rgba(246,232,200,.92)'; { const X = w * 0.62, Y = h * 0.66; g.beginPath(); g.moveTo(X - 9, Y - 8); g.quadraticCurveTo(X - 22, Y + 30, X - 62, Y + 46); g.quadraticCurveTo(X, Y + 66, X + 62, Y + 44); g.quadraticCurveTo(X + 24, Y + 28, X + 9, Y - 8); g.lineTo(X + 44, Y - 44); g.lineTo(X + 38, Y - 50); g.lineTo(X + 6, Y - 26); g.lineTo(X - 6, Y - 26); g.lineTo(X - 46, Y - 36); g.lineTo(X - 48, Y - 28); g.closePath(); g.fill(); g.fillStyle = '#8a5a34'; g.fillRect(X - 7, Y - 58, 14, 18); g.fillStyle = '#d8b48c'; g.beginPath(); g.arc(X, Y - 35, 8, 0, 7); g.fill(); } if (m) yaz(m, '700 62px Georgia', '#fff4da', 20, 50, 190); g.fillStyle = '#f4ead2'; g.fillRect(20, h - 62, 38, 38); });
  }, { saydam: true, puruz: 0.55, aydinlatma: 0.45 }) };
}
/** Şeklin x-y düzlemini atlas parçasına oturtur: (x0, y0) sol alt köşe, en ve boy metre */
function atlasUv(g, [px, py, pw, ph], x0, y0, en, boy) { const p = g.attributes.position, u = new Float32Array(p.count * 2), k = v => Math.min(0.996, Math.max(0.004, v)); for (let i = 0; i < p.count; i++) { u[i * 2] = (px + pw * k((p.getX(i) - x0) / en)) / 2048; u[i * 2 + 1] = 1 - (py + ph * (1 - k((p.getY(i) - y0) / boy))) / 2048; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; }
function atlasLevha(y, D, P, gen, yuk, o, en = gen, boy = yuk) { const g = new THREE.PlaneGeometry(gen, yuk); g.translate(0, yuk / 2, 0); y.ekle(D.atlas, atlasUv(g, P, -gen / 2, 0, en, boy), { uv: 'aynen', renk: '#ffffff', ...o }); }
function levha(y, mal, Q, h, o = {}, delik = []) { const s = new THREE.Shape(Q.map(a => new THREE.Vector2(a[0], -a[1]))); for (const d of delik) s.holes.push(new THREE.Path(d.map(a => new THREE.Vector2(a[0], -a[1])))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); y.ekle(mal, g, { y: h, ...o }); }
const kare = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], sekil = Q => new THREE.Shape(Q.map(q => new THREE.Vector2(q[0], q[1]))), cikar = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 });
const goz = (w, y0, hs, ht) => sekil(basik(w, y0, hs, ht, 14, 0.09, 0.32));
/** Kemerli göz çevresinde beyaz söve: dış ve iç çizgi [yarım en, alt, ayak, tepe] */
const halka = (a, b) => sekil([...a, ...[...b].reverse()]); // altı açık kemer halkası
function sove(y, mal, a, b, d, o) { y.ekle(mal, cikar(halka(basik(...a, 14, 0.09, 0.32), basik(...b, 14, 0.09, 0.32)), d), o); }
/** Alçak bitki öbeği */
function obek(y, x, h, z, g, b, renk, r) { const o = new THREE.IcosahedronGeometry(1, 0), p = o.attributes.position, t = r() * 9; for (let i = 0; i < p.count; i++) { const k = 1 + 0.22 * Math.sin(p.getX(i) * 7 + p.getZ(i) * 5 + t); p.setXYZ(i, p.getX(i) * g * k, Math.max(-0.1, p.getY(i)) * b * k, p.getZ(i) * g * k); } o.computeVertexNormals(); y.ekle('yaprak', o, { x, y: h, z, don: t, renk, ton: 0.85 + r() * 0.35 }); }

/** Üst pencere: beyaz söveli sivri kemer; alt pencere: beyaz çerçeveli dikdörtgen */
function pencere(y, D, x) {
  y.it(x, 0, 0, 0, () => {
    y.ekle(D.tas, new THREE.ShapeGeometry(goz(0.84, 4.6, 6.18, 7.18)), { z: 0.09, renk: KREM }); y.ekle(D.atlas, atlasUv(new THREE.ShapeGeometry(goz(0.62, 4.76, 6.18, 6.94)), PA.kafes, -0.62, 4.76, 1.24, 2.3), { z: 0.115, uv: 'aynen', renk: '#ffffff' });
    y.kutu(D.tas, 1.74, 2.62, 0.1, { y: 0.76, z: 0.035, renk: KREM }); atlasLevha(y, D, PA.kafes, 1.24, 1.98, { y: 1.02, z: 0.115 }, 1.24, 2.3);
    y.ince(() => { sove(y, D.tas, [0.85, 4.6, 6.18, 7.2], [0.62, 4.76, 6.18, 6.94], 0.14, { z: 0.05, renk: KREM }); y.kutu(D.tas, 1.7, 0.14, 0.2, { y: 4.6, z: 0.1, renk: KREM }); for (const s of [-1, 1]) y.kutu(D.tas, 0.2, 2.5, 0.2, { x: s * 0.74, y: 0.8, z: 0.09, renk: KREM }); y.kutu(D.tas, 1.72, 0.22, 0.24, { y: 0.78, z: 0.1, renk: KREM }); y.kutu(D.tas, 1.72, 0.2, 0.22, { y: 3.1, z: 0.09, renk: KREM }); });
  });
}
/** Köşe bloğundaki boydan boya göz: tek söve içinde altta ve üstte pencere */
function boyGoz(y, D, x) {
  y.it(x, 0, 0, 0, () => {
    y.ekle(D.tas, new THREE.ShapeGeometry(goz(0.8, 0, 5.75, 6.7)), { z: 0.09, renk: TAS }); y.ekle(D.atlas, atlasUv(new THREE.ShapeGeometry(goz(0.66, 4.48, 5.75, 6.52)), PA.kafes, -0.66, 4.48, 1.32, 2.3), { z: 0.115, uv: 'aynen', renk: '#ffffff' }); atlasLevha(y, D, PA.kafes, 1.32, 2.24, { y: 0.92, z: 0.115 }, 1.32, 2.3);
    sove(y, D.tas, [0.85, 0, 5.75, 6.76], [0.67, 0, 5.75, 6.52], 0.16, { z: 0.04, renk: KREM }); y.ince(() => { for (const h of [0.8, 3.16, 4.34]) y.kutu(D.tas, 1.34, 0.12, 0.14, { y: h, z: 0.09, renk: KREM }); });
  });
}
/** Bir cephe: (x0, z0)-(x1, z1) doğrusu, n: dışa bakan yön. Kızıl taş kuşaklar, çini kuşak, saçak silmesi */
function cephe(y, D, x0, z0, x1, z1, n, h, fn) {
  const L = Math.hypot(x1 - x0, z1 - z0); y.it((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(n[0], n[1]), () => {
    const g = new THREE.PlaneGeometry(L, h); g.translate(0, h / 2, 0); y.ekle(D.tas, g, { renk: TAS }); y.kutu(D.tas, L + 0.1, 0.3, 0.1, { renk: TAS2 });
    for (const [a, b] of [[0.42, 0.76], [1.94, 2.28], [5.76, 6.1], [7.35, 7.74]]) { y.kutu('duz', L + 0.06, b - a, 0.06, { y: a, renk: KIZIL }); for (const q of [a - 0.1, b]) y.kutu(D.tas, L + 0.16, 0.1, 0.16, { y: q, renk: KREM }); }
    y.kutu(D.tas, L + 0.16, 0.09, 0.16, { y: 3.26, renk: KREM }); for (const q of [3.75, 4.5]) y.kutu(D.tas, L + 0.18, 0.1, 0.18, { y: q, renk: KREM });
    const m = Math.ceil(L / 10.3), w = (L + 0.08) / m; for (let i = 0; i < m; i++) atlasLevha(y, D, PA.kusak, w, 0.65, { x: -(L + 0.08) / 2 + (i + 0.5) * w, y: 3.85, z: 0.04 }, 10.4, 0.65);
    y.kutu(D.tas, L + 0.24, 0.16, 0.44, { y: h - 0.42, z: -0.1, renk: TAS }); y.kutu(D.tas, L + 0.44, 0.27, 0.66, { y: h - 0.27, z: -0.11, renk: SACAK }); y.ince(() => { y.kutu(D.tas, L + 0.34, 0.08, 0.3, { y: h - 0.32, z: 0.02, renk: TAS2 }); y.kutu(D.tas, L + 0.54, 0.07, 0.4, { y: h - 0.07, z: 0.07, renk: SACAK }); }); y.kutu('duz', L, 0.5, 0.1, { y: h - 0.52, z: -0.42, renk: '#ece7db' });
    if (fn) fn(L);
  });
}

/** Üstü basık, ucu hafif sivri kemer çizgisi: yarım en w, ayak hs, tepe ht */
const basik = (w, y0, hs, ht, n = 28, u = 0.1, ug = 0.4) => { const Q = [[-w, y0]]; for (let i = 0; i <= n; i++) { const t = Math.PI - i / n * Math.PI, c = Math.cos(t), s = Math.max(0, Math.sin(t)), x = w * Math.sign(c) * Math.abs(c) ** 0.86; Q.push([x, hs + (ht - u - hs) * s ** 0.92 + u * Math.max(0, 1 - Math.abs(x) / ug)]); } Q.push([w, y0]); return Q; };
/** Taç kapı: altta iki sütunlu geçit, üstte çini kemer ve kızıl taştan mukarnaslı niş */
function tacKapi(y, D) {
  y.it(0, 0, Z0, Math.PI, () => {
    const T0 = 3.95, der = 4.5, k = basik(2.38, T0, 7.75, 9.9);
    // gövde: ön yüz kemer açıklıklı, yanlar ve üst
    y.ekle(D.tas, cikar(sekil([[-XT, T0], ...k, [XT, T0], [XT, HT - 0.2], [-XT, HT - 0.2]]), 0.45), { z: -0.45, renk: TAS });
    for (const q of [-1, 1]) y.kutu(D.tas, 0.4, HT - T0 - 0.2, der - 0.4, { x: q * (XT - 0.2), y: T0, z: -der / 2 - 0.2, renk: TAS }); levha(y, 'zemin', kare(-XT + 0.2, -der, XT - 0.2, -0.2), HT - 1.05, { renk: ROOF }); y.kutu(D.tas, 2 * XT - 0.6, 1.4, 0.2, { y: H - 0.5, z: -der + 0.1, renk: TAS });
    y.kutu(D.tas, 2 * XT + 0.4, 0.26, 0.75, { y: HT - 0.26, z: -0.18, renk: SACAK }); y.kutu(D.tas, 2 * XT + 0.2, 0.16, 0.6, { y: HT - 0.42, z: -0.2, renk: TAS }); for (const q of [-1, 1]) y.kutu(D.tas, 0.75, 0.26, der, { x: q * (XT - 0.18), y: HT - 0.26, z: -der / 2, renk: SACAK });
    // çini kemer: kuşak yandan gelir, kemeri dolanır
    const c = halka([[-XT, 3.9], [-XT, 4.55], ...basik(3.04, 4.55, 7.75, 10.56), [XT, 4.55], [XT, 3.9]], basik(2.52, 3.9, 7.75, 10.05)); y.ekle(D.atlas, atlasUv(new THREE.ShapeGeometry(c), PA.cini, -3.8, 3.9, 7.6, 8.1), { z: 0.03, uv: 'aynen', renk: '#ffffff' });
    for (const [a, b] of [[basik(2.54, T0, 7.75, 10.07), k], [basik(3.14, 4.55, 7.75, 10.66), basik(3.03, 4.55, 7.75, 10.55)]]) { y.ekle(D.tas, cikar(halka(a, b), 0.14), { z: -0.02, renk: KREM }); }
    for (const q of [-1, 1]) { y.kutu(D.tas, XT - 3.05, 0.1, 0.16, { x: q * (XT + 3.05) / 2, y: 4.55, z: 0.02, renk: KREM }); y.it(q * XT, 0, -1.25, q * Math.PI / 2, () => { atlasLevha(y, D, PA.kusak, 2.5, 0.65, { y: 3.9, z: 0.03 }, 10.4, 0.65); y.kutu(D.tas, 2.6, 0.1, 0.16, { y: 4.55, renk: KREM }); }); }
    // niş: arka levhada boşluk, içinde kızıl taş kovuk; altta üç sıra mukarnas
    const N = [[T0, 2.15, 0.42], [4.6, 2.15, 0.5], [5.0, 1.98, 0.55], [5.42, 1.62, 0.62], [5.85, 1.48, 0.7], [6.2, 1.3, 0.78], [7.6, 1.3, 0.8], [8.1, 1.2, 0.8], [8.5, 0.98, 0.8], [8.8, 0.62, 0.8], [9.0, 0.02, 0.8]];
    y.ekle(D.tas, new THREE.ShapeGeometry(halka(k, [...N.map(q => [-q[1], q[0]]), ...[...N].reverse().map(q => [q[1], q[0]])])), { z: -0.4, renk: '#eadfc6' });
    const nk = 10, nokta = (j, i) => { const [h, w, d] = N[j], a = (i / nk - 0.5) * Math.PI, ic = i > 0 && i < nk, muk = ic && j > 0 && j < 6, t = (i + j) % 2; return [w * Math.sin(a) * (muk && t ? 0.93 : 1), h + (muk ? (t ? -0.14 : 0.07) : 0), -0.4 - w * d * Math.cos(a) * (muk ? (t ? 1.06 : 0.82) : 1)]; };
    const ton = [new Ag(), new Ag(), new Ag()]; for (let j = 0; j < N.length - 1; j++) for (let i = 0; i < nk; i++) { const a = nokta(j, i), b = nokta(j, i + 1), e = nokta(j + 1, i + 1), f = nokta(j + 1, i), g = ton[(i * 5 + j * 3 + (i * j) % 4) % 3]; if ((i + j) % 2) { g.duz([a, b, f], [0, 0, 1]); g.duz([b, e, f], [0, 0, 1]); } else { g.duz([a, b, e], [0, 0, 1]); g.duz([a, e, f], [0, 0, 1]); } }
    ton.forEach((g, i) => y.ekle('duz', g.geo(), { renk: ['#8f6a5f', '#9c776b', '#7e5b51'][i], uv: 'kutu' })); y.kutu('duz', 4.3, 0.06, 1.2, { y: 3.94, z: -0.85, renk: '#7e5b51' });
    // geçit: sütunlar, kiriş, kapı duvarı
    y.kutu(D.tas, 2 * XT, 0.6, 2.6, { y: 3.35, z: -1.32, renk: '#e9dfc8' }); for (const q of [-1, 1]) { y.kutu(D.tas, 1.55, 0.62, 0.7, { x: q * (XT - 0.72), y: 3.33, z: -0.22, renk: KREM }); y.govde('mermer', 0.36, 0.33, 2.45, 8, { x: q * 3.32, y: 0.45, z: -0.42, renk: KREM }); y.kutu('mermer', 0.95, 0.24, 0.95, { x: q * 3.32, z: -0.42, renk: KREM }); y.govde('mermer', 0.33, 0.58, 0.45, 8, { x: q * 3.32, y: 2.9, z: -0.42, renk: '#efe6d2' }); y.ince(() => { y.govde('mermer', 0.52, 0.38, 0.24, 8, { x: q * 3.32, y: 0.24, z: -0.42, renk: KREM }); y.govde('mermer', 0.41, 0.41, 0.1, 8, { x: q * 3.32, y: 2.84, z: -0.42, renk: KREM }); y.kutu('mermer', 0.6, 3.3, 0.35, { x: q * 3.4, z: -2.3, renk: KREM }); }); }
    y.kutu(D.tas, 2 * XT, 4.3, 0.2, { z: -2.62, renk: '#e6dabd' }); atlasLevha(y, D, PA.kapi, 2.15, 2.95, { y: 0.06, z: -2.46 }); for (const q of [-1, 1]) { atlasLevha(y, D, PA.yan, 0.74, 3, { x: q * 1.98, y: 0.12, z: -2.48 }); y.kutu(D.tas, 0.3, 3.25, 0.24, { x: q * 1.34, z: -2.5, renk: KREM }); } y.kutu(D.tas, 2.9, 0.3, 0.24, { y: 3.05, z: -2.5, renk: KREM }); y.kutu(D.tas, 2 * XT - 1, 0.08, 2.3, { z: -1.3, renk: '#cfc2a6' });
    y.lamba(0, 4.6, -0.2, '#ffb347', 5); y.lamba(0, 3, -1.4, '#ffd9a0', 3);
  });
}

/** Avlu: iki katlı, yanlarda sütunlu galeri; güneyde ortası yükselen, kemerli taş blok */
function avlu(y, D) {
  const [A, ZK, ZG] = AV, L = ZG - ZK, zm = (ZK + ZG) / 2, KAT = 4.05;
  levha(y, 'zemin', kare(-A - 2.2, ZK - 0.6, A + 2.2, ZG + 0.6), 0.12, { renk: '#c9bda3' });
  const ust = (l, h1 = H) => { y.kutu(D.tas, l, h1 - 7.15, 0.34, { y: 7.15, z: -0.17, renk: '#e3d6b9' }); y.kutu(D.tas, l + 0.4, 0.24, 0.62, { y: h1 - 0.24, z: -0.13, renk: SACAK }); y.kutu(D.tas, l, 1.12, 0.34, { y: 3.2, z: -0.17, renk: '#e3d6b9' }); };
  for (const s of [-1, 1]) y.it(s * A, 0, zm, -s * Math.PI / 2, () => {
    ust(L); y.kutu(D.tas, L, 0.2, 2.1, { y: KAT, z: -1.2, renk: '#cbbd9f' }); const c = new THREE.PlaneGeometry(L, 7.2); c.translate(0, 3.6, 0); y.ekle('cam', c, { z: -2.15, renk: '#33302c' }); y.kutu(D.tas, L, 0.1, 2.1, { y: 7.1, z: -1.2, renk: '#cbbd9f' });
    for (let i = 0; i <= 4; i++) { const x = -L / 2 + i * L / 4; y.kutu(D.tas, 0.5, 7.2, 0.5, { x, z: -0.2, renk: '#efe6d2' }); y.ince(() => { for (const [a, h] of [[2.75, 0.5], [6.65, 0.5]]) y.kutu(D.tas, 0.8, h, 0.62, { x, y: a, z: -0.2, renk: KREM }); atlasLevha(y, D, PA.cini, 0.34, 0.62, { x, y: 3.45, z: 0.075 }, 3, 3.2); y.kutu(D.tas, 0.62, 0.3, 0.62, { x, y: 0.1, z: -0.2, renk: '#d8c9a8' }); }); if (i < 4) atlasLevha(y, D, PA.kork, L / 4 - 0.5, 0.92, { x: x + L / 8, y: 4.32, z: -0.1 }); }
    y.ince(() => { for (let i = 0; i <= 12; i++) y.kutu('ahsap', 0.09, 7, 0.1, { x: -L / 2 + i * L / 12, y: 0.12, z: -2.1, renk: '#5b3822' }); for (const h of [2.4, 6.3]) y.kutu('ahsap', L, 0.1, 0.1, { y: h, z: -2.1, renk: '#5b3822' }); });
  });
  for (const s of [-1, 1]) y.it(0, 0, s > 0 ? ZG : ZK, s > 0 ? Math.PI : 0, () => { // s = 1: güney yüzü (kuzeye bakar)
    const G = 2 * A, B = 3.35, hb = s > 0 ? 9.95 : H + 0.7; ust(G); const c = new THREE.PlaneGeometry(G, 7.2); c.translate(0, 3.6, 0); y.ekle('cam', c, { z: -0.5, renk: '#3a2f25' });
    const q = sekil([[-B, 0.1], [-2.2, 0.1], [-2.2, 3.15], [2.2, 3.15], [2.2, 0.1], [B, 0.1], [B, hb], [-B, hb]]); q.holes.push(new THREE.Path(basik(1.95, 4.2, 5.2, 6.95).map(v => new THREE.Vector2(...v)))); y.ekle(D.tas, cikar(q, 0.42), { z: -0.2, renk: '#e8dcc1' }); y.kutu(D.tas, 2 * B + 0.36, 0.24, 0.85, { y: hb - 0.2, z: 0, renk: KREM });
    y.ince(() => { for (const v of [-1, 1]) y.kutu(D.tas, 1.1, hb - 0.4, 0.12, { x: v * (B - 0.55), y: 0.1, z: 0.26, renk: '#e3d6b9' }); });
    atlasLevha(y, D, PA.kork, 3.9, 0.95, { y: 4.22, z: -0.12 }); atlasLevha(y, D, PA.kapi, 2.2, 2.5, { y: 0.14, z: -0.42 }); for (const v of [-1, 1]) atlasLevha(y, D, PA.kork, A - B, 0.92, { x: v * (A + B) / 2, y: 4.32, z: -0.1 });
    y.ince(() => { for (const v of [-1, 1]) { for (let i = 0; i <= 3; i++) y.kutu('ahsap', 0.09, 7, 0.1, { x: v * (B + 0.05 + i * (A - B - 0.1) / 3), y: 0.12, z: -0.44, renk: '#5b3822' }); for (const h of [2.4, 6.3]) y.kutu('ahsap', A - B, 0.1, 0.1, { x: v * (A + B) / 2, y: h, z: -0.44, renk: '#5b3822' }); } });
  });
  // yeşil adalar: iki ladin, lavanta
  const r = rastgele(7); for (const s of [-1, 1]) { levha(y, 'cim', kare(s > 0 ? 1.15 : -4.6, -14.6, s > 0 ? 4.6 : -1.15, -2.6), 0.24, { renk: '#5d7434' }); for (const x of [1.15, 4.6]) y.kutu(D.tas, 0.16, 0.24, 12.1, { x: s * x, y: 0.06, z: -8.6, renk: '#d8ccb2' }); for (const z of [-14.6, -2.6]) y.kutu(D.tas, 3.6, 0.24, 0.16, { x: s * 2.87, y: 0.06, z, renk: '#d8ccb2' }); y.ince(() => { y.agac(s * 3.2, -4.6, 2.7, 'cam', { y: 0.24 }); y.agac(s * 3.2, -12.6, 2.4, 'cam', { y: 0.24 }); for (let i = 0; i < 26; i++) obek(y, s * (1.6 + r() * 1.1), 0.24, -13.8 + i * 0.42, 0.42, 0.45, r() < 0.45 ? '#7d6f9c' : '#6f8450', r); }); }
  for (const s of [-1, 1]) y.lamba(s * 5.6, 3, zm, '#ffd08a', 4); y.lamba(0, 3.2, ZG - 1, '#ffb866', 4);
}

/** Sema salonunun çadır çatısı: taş kasnak, sekiz uçlu alt etek, cam boğaz, sekiz uçlu tepe külahı ve altın alem */
function cadir(y, D) {
  y.it(CADIR[0], 0, CADIR[1], 0, () => {
    const q = (k, r, h) => { const a = k * 22.5 * RAD; return [Math.sin(a) * r, h, Math.cos(a) * r]; }, U = (u, v) => [(PA.dikis[0] + PA.dikis[2] * (0.01 + 0.98 * u)) / 2048, 1 - (PA.dikis[1] + PA.dikis[3] * (1 - 0.01 - 0.98 * v)) / 2048];
    const R0 = 9.95, HS = 10.95, etek = k => k % 2 ? q(k, 10.25, HS + 0.85) : q(k, 10.7, HS + 0.02), boyun = k => q(k, 4.25, k % 2 ? 13.55 : 13.35), uc = k => k % 2 ? q(k, 5.35, 13.75) : q(k, 4.65, 15.1), orta = k => k % 2 ? q(k, 2.55, 15.35) : q(k, 2.3, 15.95), tepe = k => q(k, 0.34, 17.4);
    y.govde(D.tas, R0, R0, HS - H + 0.55, 48, { y: H - 0.55, acik: true, renk: TAS, duz: false }); const s = new Ag(), alt = new Ag(), cam = new Ag();
    for (let k = 0; k < 16; k++) { const n = k + 1, a = etek(k), b = etek(n), c = boyun(n), d = boyun(k), dis = [a[0] + b[0], 14, a[2] + b[2]];
      if (k % 2) { s.duz([a, b, d], dis, [U(0, 0), U(1, 0), U(0, 1)]); s.duz([b, c, d], dis, [U(1, 0), U(1, 1), U(0, 1)]); } else { s.duz([a, b, c], dis, [U(0, 0), U(1, 0), U(1, 1)]); s.duz([a, c, d], dis, [U(0, 0), U(1, 1), U(0, 1)]); }
      const g0 = q(k, R0, k % 2 ? HS + 0.8 : HS - 0.02), g1 = q(n, R0, n % 2 ? HS + 0.8 : HS - 0.02); alt.duz([a, b, g1], [0, -1, 0]); alt.duz([a, g1, g0], [0, -1, 0]); const t0 = q(k, R0 - 0.02, HS), t1 = q(n, R0 - 0.02, HS); cam.duz(k % 2 ? [t0, t1, g0] : [t0, t1, g1], [a[0] + b[0], 0, a[2] + b[2]]);
      const u0 = uc(k), u1 = uc(n), m0 = orta(k), m1 = orta(n), p0 = tepe(k), p1 = tepe(n); if (k % 2) { s.duz([u0, u1, m0], dis, [U(0, 0), U(1, 0), U(0, 0.5)]); s.duz([u1, m1, m0], dis, [U(1, 0), U(1, 0.5), U(0, 0.5)]); } else { s.duz([u0, u1, m1], dis, [U(0, 0), U(1, 0), U(1, 0.5)]); s.duz([u0, m1, m0], dis, [U(0, 0), U(1, 0.5), U(0, 0.5)]); } s.duz([m0, m1, p1, p0], dis, [U(0, 0.5), U(1, 0.5), U(1, 1), U(0, 1)]);
      const e0 = q(k, 4.2, 13.3), e1 = q(n, 4.2, 13.3), v0 = q(k, 4.2, k % 2 ? 13.9 : 15.15), v1 = q(n, 4.2, n % 2 ? 13.9 : 15.15); cam.duz([e0, e1, v1, v0], [a[0] + b[0], 0, a[2] + b[2]]); alt.duz([u0, u1, v1], [0, -1, 0]); alt.duz([u0, v1, v0], [0, -1, 0]); }
    y.ekle(D.atlas, s.geo(), { uv: 'aynen', renk: '#f4efdf' }); y.ekle('duz', alt.geo(), { renk: '#d3d4ca', uv: 'kutu' }); y.ekle('cam', cam.geo(), { renk: '#20262a', uv: 'kutu' });
    y.ince(() => { const g = new Ag(); for (let k = 0; k < 16; k++) { g.boru(etek(k), etek(k + 1), 0.09, 5); g.boru(etek(k), boyun(k), 0.05, 4); g.boru(uc(k), uc(k + 1), 0.07, 5); g.boru(uc(k), orta(k), 0.045, 4); g.boru(orta(k), tepe(k), 0.04, 4); if (k % 2) g.boru(q(k, R0 + 0.06, HS), q(k, R0 + 0.06, HS + 0.8), 0.1, 6); else g.boru(q(k, 4.28, 13.35), q(k, 4.5, 15.05), 0.06, 5); } y.ekle('duz', g.geo(), { renk: '#ece7d6' }); });
    y.govde('altin', 0.62, 0.66, 0.16, 24, { y: 17.3 }); y.kubbe('altin', 0.62, 0.5, 24, { y: 17.46 }); y.alem(1.9, { y: 17.85 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) y.it(a * 11.8, H - 0.5, b * 4.7, 0, () => { y.ince(() => { y.kutu('duz', 0.9, 0.12, 0.9, { renk: '#8d8a80' }); y.govde('metal', 0.06, 0.05, 2.3, 8, { y: 0.1, renk: '#c9cdca' }); for (const h of [1.5, 1.9, 2.3]) y.kutu('metal', 0.55, 0.22, 0.16, { y: h, don: Math.atan2(-a, -b), renk: '#d9dcd8' }); }); y.lamba(0, 2.4, 0, '#fff0cc', 4); });
  });
}

/** Çatı: taş kaplı düz teras, bacalar, soğutma grubu */
function cati(y, D) {
  const [A, ZK, ZG] = AV, yarim = [[XW, Z1], [XW, Z3], [X1, Z3], [X1, Z4], [XC, Z4], [XC, Z5], [X1, Z5], [X1, Z6], [XG, Z6], [XG, Z7]], Q = [...yarim.map(a => [a[0] - 0.05, a[1]]), ...[...yarim].reverse().map(a => [-a[0] + 0.05, a[1]])], T = H - 0.5;
  levha(y, 'zemin', Q, T, { renk: ROOF }, [kare(-A - 0.3, ZK - 0.3, A + 0.3, ZG + 0.3)]);
  for (const s of [-1, 1]) { y.kutu('duz', 0.3, 0.55, ZG - ZK + 0.6, { x: s * (A + 0.45), y: T, z: (ZK + ZG) / 2, renk: '#ece7db' }); y.kutu('duz', 2 * A + 1.2, 0.55, 0.3, { y: T, z: s > 0 ? ZG + 0.45 : ZK - 0.45, renk: '#ece7db' }); // köşe bloklarının alçak terası
    levha(y, 'zemin', kare(Math.min(s * XW, s * XK), Z2, Math.max(s * XW, s * XK), Z3), HK - 0.5, { renk: ROOF }); y.kutu(D.tas, 0.3, H - HK + 0.6, Z3 - Z2 + 0.2, { x: s * (XW - 0.13), y: HK - 0.6, z: (Z2 + Z3) / 2, renk: TAS }); y.kutu(D.tas, XK - XW + 0.3, H - HK + 0.6, 0.3, { x: s * (XK + XW) / 2, y: HK - 0.6, z: Z3 + 0.13, renk: TAS }); y.kutu(D.tas, 0.6, 0.27, Z3 - Z2 + 0.4, { x: s * (XW - 0.08), y: H - 0.27, z: (Z2 + Z3) / 2, renk: SACAK }); y.kutu(D.tas, XK - XW + 0.4, 0.27, 0.6, { x: s * (XK + XW) / 2, y: H - 0.27, z: Z3 + 0.08, renk: SACAK });
    for (const [x, z] of [[11.5, -13], [11.5, -3.6], [11.4, -21.3]]) { y.kutu('duz', 1.1, 0.85, 1.7, { x: s * x, y: T, z, renk: '#eceae2' }); y.besikCati?.('metal', 1.4, 2, 0.42, { x: s * x, y: T + 0.85, z, renk: '#8fa3b4' }); } }
  // soğutma grubu: çelik ayaklar üstünde; yanında beyaz hava kanalı
  y.it(6.5, T, 6, 0.06, () => { y.kutu('metal', 3.9, 1.65, 2.2, { y: 1.05, renk: '#b9b39e' }); y.kutu('metal', 4.8, 0.12, 3.2, { y: 0.9, renk: '#a5552c' }); y.ince(() => { for (const a of [-1.3, 0, 1.3]) for (const b of [-0.55, 0.55]) y.govde('metal', 0.45, 0.45, 0.1, 18, { x: a, y: 2.7, z: b, renk: '#2b3033' }); for (const a of [-2.3, 0, 2.3]) for (const b of [-1.5, 1.5]) { y.kutu('metal', 0.1, 0.95, 0.1, { x: a, z: b, renk: '#8c3a24' }); y.kutu('metal', 0.05, 0.9, 0.05, { x: a, y: 1, z: b, renk: '#8c3a24' }); } for (const b of [-1.5, 1.5]) for (const h of [1.45, 1.9]) y.kutu('metal', 4.7, 0.05, 0.05, { y: h, z: b, renk: '#8c3a24' }); for (let i = 0; i < 5; i++) y.kutu('metal', 0.9, 0.05, 0.3, { x: -2.75, y: 0.1 + i * 0.18, z: 2 + 0.9 - i * 0.26, renk: '#8c3a24' }); }); });
  y.kutu('duz', 5.4, 1.75, 1.5, { x: 9.2, y: T, z: 9.6, don: 0.5, renk: '#f0efe9' }); y.kutu('duz', 2.2, 1.3, 1.8, { x: 6.3, y: T, z: 9.1, don: 0.5, renk: '#e6e5de' }); for (const [x, z] of [[14.6, 8.4], [14.6, 10.8], [17, 8.6]]) y.kutu('metal', 1.1, 0.9, 1, { x, y: T, z, renk: '#e4e6e2' });
}

/** Aslanlı Kışla yanındaki döşeme, fenerler, çiçek kuleleri ve batıdaki çardaklar (dünya eksenli) */
function cevre(y) {
  levha(y, 'zemin', [[-23, -37], [19.9, -35.6], [19.9, 33], [-14, 35.5], [-23, 30]], 0.05, { renk: '#cbbc9e' });
  const fener = (x, z) => { y.ince(() => { const c = '#1f2326'; y.govde('metal', 0.16, 0.1, 0.7, 10, { x, y: 0.08, z, renk: c }); y.govde('metal', 0.07, 0.05, 3.7, 8, { x, y: 0.7, z, renk: c }); y.govde('metal', 0.12, 0.2, 0.12, 8, { x, y: 4.35, z, renk: c }); y.govde('cam', 0.17, 0.24, 0.42, 6, { x, y: 4.47, z, renk: '#f2e8cc' }); y.govde('metal', 0.3, 0.05, 0.24, 6, { x, y: 4.89, z, renk: c }); }); y.lamba(x, 4.7, z, '#ffe2ae', 2.2); };
  for (const [x, z] of [[14.5, -34.6], [-15.5, -34.9], [-22, -14], [-22, 8]]) fener(x, z);
  const r = rastgele(23); for (const [x, z] of [[7.6, -33.4], [-8.4, -33.6]]) y.ince(() => { y.kutu('metal', 1.5, 0.3, 1.5, { x, y: 0.08, z, renk: '#23282a' }); for (let k = 0; k < 4; k++) { const R = 0.95 - k * 0.2, h = 0.38 + k * 0.62; y.donel('yaprak', [[R * 0.72, h], [R, h + 0.22], [R * 0.86, h + 0.48], [0.1, h + 0.6]], 16, { x, z, renk: '#3f5f2c', duz: false }); for (let i = 0; i < 12 - k * 2; i++) { const a = r() * 6.283; obek(y, x + Math.cos(a) * R * 0.94, h + 0.2 + r() * 0.2, z + Math.sin(a) * R * 0.94, 0.15, 0.13, r() < 0.7 ? '#c43f78' : '#d98bb0', r); } } });
  for (const [x, z, L] of [[-28, 13, 7], [-27.5, 19.5, 11], [-27.5, 25.5, 11]]) y.it(x, 0, z, 0.1, () => { for (const b of [-0.8, 0.8]) y.kutu('ahsap', L, 0.2, 0.16, { y: 2.75, z: b, renk: '#e7e2d6' }); const n = Math.round(L / 0.8); y.ince(() => { for (let i = 0; i <= n; i++) y.kutu('ahsap', 0.09, 0.16, 2.3, { x: -L / 2 + 0.2 + i * (L - 0.4) / n, y: 2.95, renk: '#e7e2d6' }); for (let i = 0; i <= Math.round(L / 3.5); i++) y.kutu('ahsap', 0.16, 2.8, 0.16, { x: -L / 2 + 0.3 + i * (L - 0.6) / Math.round(L / 3.5), z: 0.8, renk: '#6a3a26' }); }); });
}

export function kur() {
  const y = new Yapici(37), D = dokular();
  y.it(-0.3, 0, 0, EKSEN, () => {
    const uzun = [2.75, 7.3, 11.85, 16.4, 20.95], kisa = [2.6, 5.4, 7.3, 10.6, 14.4, 16.2, 19, 20.8];
    for (const s of [-1, 1]) {
      const n = [s, 0], ku = [0, -1], gu = [0, 1];
      // kuzey kanadı: iki pencere, aralarında yazı (yerel +x batıdır)
      cephe(y, D, s * XT, Z1, s * XW, Z1, ku, H, L => { for (const x of [1.95, 6.35]) pencere(y, D, s * (x - L / 2)); atlasLevha(y, D, PA.ad, 2.05, 0.7, { x: -s * 0.05, y: 6.32, z: 0.1 }); atlasLevha(y, D, PA.metin, 2.35, 0.84, { x: -s * 0.05, y: 4.72, z: 0.1 }); atlasLevha(y, D, PA.kbb, 1.12, 0.88, { x: -s * 0.3, y: 7.92, z: 0.05 }); if (s > 0) atlasLevha(y, D, PA.yil, 0.5, 0.2, { x: -L / 2 + 0.6, y: 7.98, z: 0.05 }); });
      cephe(y, D, s * XW, Z1, s * XW, Z2, n, H); cephe(y, D, s * XW, Z2, s * XK, Z2, ku, HK, () => boyGoz(y, D, 0)); cephe(y, D, s * XK, Z2, s * XK, Z3, n, HK, () => boyGoz(y, D, 0)); cephe(y, D, s * XK, Z3, s * X1, Z3, ku, H);
      // uzun yüz, kuzey yarısı: 5 pencere; doğuda yazı ve afişler (doğuda yerel +x kuzeydir)
      cephe(y, D, s * X1, Z3, s * X1, Z4, n, H, L => { for (const x of uzun) pencere(y, D, s * (x - L / 2)); if (s > 0) { atlasLevha(y, D, PA.uzun, 8.6, 1, { x: -L / 2 + 7.2, y: 7.92, z: 0.05 }); atlasLevha(y, D, PA.kbb, 1.12, 0.88, { x: L / 2 - 1.2, y: 7.92, z: 0.05 }); for (let i = 0; i < 4; i++) { const x = (uzun[i] + uzun[i + 1]) / 2 - L / 2; y.kutu('duz', 2.56, 2.36, 0.12, { x, y: 0.86, z: 0.09, renk: '#2a2a2a' }); atlasLevha(y, D, PA['af' + (3 - i)], 2.5, 2.3, { x, y: 0.89, z: 0.165 }); } } });
      // girinti: doğuda siyah alınlıklı camlı giriş
      cephe(y, D, s * X1, Z4, s * XC, Z4, gu, H); cephe(y, D, s * XC, Z5, s * X1, Z5, ku, H); y.it(s * XC, 0, (Z4 + Z5) / 2, s * Math.PI / 2, () => { const g = Z5 - Z4; y.kutu('duz', g, H - 3.15, 0.2, { y: 3.1, z: s > 0 ? 0.62 : -0.05, renk: '#15171a' }); y.kutu('cam', g, 3.1, 0.1, { z: s > 0 ? 0.5 : -0.05, renk: s > 0 ? '#c9b48a' : '#20282d' }); y.kutu(D.tas, g + 0.4, 0.27, 0.66, { y: H - 0.27, z: -0.1, renk: SACAK }); y.kutu('metal', g, 0.2, 0.3, { y: 3.05, z: s > 0 ? 0.62 : 0, renk: '#1b1d20' }); if (s > 0) atlasLevha(y, D, PA.turuncu, 1.75, 0.65, { y: 3.5, z: 0.75 }); y.ince(() => { for (const x of [-1.46, -0.72, 0, 0.72, 1.46]) y.kutu('metal', 0.07, 3.05, 0.12, { x, z: s > 0 ? 0.56 : 0.02, renk: '#2a2d30' }); if (s > 0) for (const x of [-1, 0, 1]) { y.kutu('metal', 0.05, 0.05, 0.6, { x, y: H + 0.05, z: 0.9, renk: '#2a2d30' }); y.kutu('metal', 0.3, 0.2, 0.2, { x, y: H - 0.05, z: 1.2, renk: '#2a2d30' }); } }); });
      cephe(y, D, s * X1, Z5, s * X1, Z6, n, H, L => { for (const x of kisa) pencere(y, D, -s * (x - L / 2)); });
      cephe(y, D, s * X1, Z6, s * XG, Z6, gu, H); cephe(y, D, s * XG, Z6, s * XG, Z7, n, H, () => { for (const x of [-1.2, 1.2]) pencere(y, D, x); });
      for (const z of [-17, -6, 8, 20]) y.lamba(s * (X1 + 0.7), 1.2, z, '#ffb45a', 3); y.lamba(s * 8, 1.2, Z1 - 0.8, '#ffb45a', 3);
    }
    cephe(y, D, -XG, Z7, XG, Z7, [0, 1], H, () => { for (const x of [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5]) pencere(y, D, x); }); // güney yüzü: fotoğrafı yok, yan yüzlerin düzeniyle (tahmin)
    { const [A, ZK, ZG] = AV, ic = (x0, z0, x1, z1) => y.kutu('duz', x1 - x0, H - 0.8, z1 - z0, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, renk: '#3a3530' }); ic(-XW + 0.3, Z1 + 0.45, XW - 0.3, ZK - 0.8); ic(-XC + 0.4, ZG + 0.8, XC - 0.4, Z6 - 0.3); ic(-XG + 0.3, Z6 - 0.3, XG - 0.3, Z7 - 0.3); for (const s of [-1, 1]) ic(Math.min(s * (A + 2.4), s * (X1 - 0.3)), Z3 + 0.3, Math.max(s * (A + 2.4), s * (X1 - 0.3)), Z4 - 0.2); }
    tacKapi(y, D); avlu(y, D); cati(y, D); cadir(y, D);
    const [A, ZK, ZG] = AV, w = X1 - A; for (const s of [-1, 1]) { y.engel(s * (A + w / 2), (Z3 + ZG) / 2, w, ZG - Z3, H + 0.1); y.engel(s * (XW + XK) / 2, (Z2 + Z3) / 2, XK - XW, Z3 - Z2, HK + 0.1); } y.engel(0, (Z1 + ZK) / 2, 2 * XW, ZK - Z1, H + 0.1); y.engel(0, (ZG + Z6) / 2, 2 * X1, Z6 - ZG, H + 0.1); y.engel(0, (Z6 + Z7) / 2, 2 * XG, Z7 - Z6, H + 0.1); y.engel(0, Z0 + 2.25, 2 * XT, 4.5, HT); y.engel(CADIR[0], CADIR[1], 17, 17, 12); y.engel(CADIR[0], CADIR[1], 9, 9, 15.2); y.engel(CADIR[0], CADIR[1], 3, 3, 17.8);
  });
  cevre(y);
  return y.bitir();
}
