// İnce Minareli Medrese (Taş ve Ahşap Eserler Müzesi), Alaeddin Tepesi'nin batısı.
// Taban: OSM w264740887. Taç kapının cepheden 5,45 m taşması: TDV İslâm Ansiklopedisi.
// Öbür ölçüler taban genişliği (32,5 m) esas alınarak fotoğraf oranından hesaplandı:
// Commons "Ince Minareli Medrese 01", "Ince Minare Medrese Museum exterior 4107 / 059", Esri hava görüntüsü.
// Minare 1901'de yıldırımla birinci şerefeye kadar yıkıldı; bugün küçük düz bir külahla biter.
import { Yapici, THREE, ozelMalzeme, kemerYolu } from '../ortak.js';

export const OSM = ['w264740887'];
export const GEZ = { aci: 72, egim: 14 }; // gezi kamerası: taç kapı ve minare

const TABAN = [[-17.07, 11.69], [9.8, 17.75], [16.65, -14.05], [4.22, -17.34], [2.7, -9.51], [-11.24, -12.79]];
const TAS = '#cdbb98', KREM = '#e4dcc8', KAPI = '#ab9d84', MOLOZ = '#b3957b', KURSUN = '#99a1a6', SACAK = '#5e3426', KOYU = '#3b3633';
const EKSEN = 13.9;            // taç kapı, kubbe ve batı eyvanının ortak ekseni (cephe boyunca, güneyden)
const KG = 6.4, KY = 10.3;     // taç kapı eni ve yüksekliği

// ---------- dokular ----------
/** Sülüs yazı kuşağını andıran kabartma: dik elifler ve kıvrımlar */
function yaziKusak(g, x, y, w, h, r, dik) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = 'rgba(58,44,28,.42)'; g.fillRect(x, y, w, h);
  g.translate(x, y); if (dik) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
  for (const [renk, k] of [['rgba(40,30,18,.55)', 1.6], ['rgba(222,210,186,.85)', 0]]) {
    g.strokeStyle = renk; g.lineCap = 'round'; const q = r.kopya();
    for (let i = 0; i < w; i += h * 0.2) {
      const a = q(), b = q(), c = q(); g.lineWidth = h * 0.075; g.beginPath();
      if (a < 0.55) { g.moveTo(i + k, h * (0.1 + b * 0.12) + k); g.lineTo(i + h * 0.03 + k, h * 0.74 + k); } else { g.moveTo(i + k, h * 0.42 + k); g.quadraticCurveTo(i + h * 0.2 * c + k, h * 0.95 + k, i + h * 0.4 + k, h * (0.5 + b * 0.2) + k); }
      g.stroke(); if (c > 0.6) { g.beginPath(); g.arc(i + k, h * (0.28 + b * 0.3) + k, h * 0.05, 0, 7); g.stroke(); }
    }
    g.lineWidth = h * 0.06; g.beginPath(); g.moveTo(0, h * 0.8 + k); for (let i = 0; i < w; i += h * 0.3) g.quadraticCurveTo(i + h * 0.15, h * (0.95 - (i / h % 0.6) * 0.3) + k, i + h * 0.3, h * 0.78 + k); g.stroke();
  }
  g.restore();
}
function tohumlu(t) { let a = t; const f = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; f.kopya = () => tohumlu(a); return f; }

function kapiDokusu() {
  return ozelMalzeme('inceKapi', 640, 960, (g, w, h) => {
    const m = w / KG, X = x => w / 2 + x * m, Y = y => h - y * m, r = tohumlu(4211);
    g.fillStyle = KAPI; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,45,25,.09)' : 'rgba(255,248,230,.1)'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    const cizgi = (renk, en, f, k = 0) => { g.strokeStyle = renk; g.lineWidth = en * m; g.beginPath(); f(k); g.stroke(); };
    const kabart = (en, f, renk = '#d8ccb2') => { cizgi('rgba(48,34,18,.6)', en + 0.07, f, 2.5); cizgi(renk, en, f); };
    // iki yanda: zikzaklı silme, geniş yazı kuşağı, ince silmeler
    for (const s of [-1, 1]) {
      for (let y = 0.9; y < KY; y += 0.22) { g.strokeStyle = 'rgba(62,46,26,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(s * 3.3), Y(y)); g.lineTo(X(s * 3.08), Y(y + 0.16)); g.lineTo(X(s * 2.86), Y(y)); g.stroke(); }
      const a = X(s > 0 ? 2.12 : -2.76); yaziKusak(g, a, 0, 0.64 * m, h - 1.2 * m, r, true);
      for (const b of [3.42, 2.8, 2.08, 1.96]) kabart(0.05, k => { g.moveTo(X(s * b) + k, Y(0.9)); g.lineTo(X(s * b) + k, 0); });
    }
    // üst: kitabe kuşakları ortadaki yuvarlak göbeğe çıkar, yanlarda sekiz köşeli Selçuklu yıldızlı panolar
    for (const s of [-1, 1]) {
      kabart(0.09, k => { g.moveTo(X(s * 1.85) + k, Y(5.4)); g.lineTo(X(s * 1.85) + k, Y(9.1)); g.quadraticCurveTo(X(s * 1.75) + k, Y(9.95), X(s * 1.1) + k, Y(9.95)); g.quadraticCurveTo(X(s * 0.55) + k, Y(9.9), X(s * 0.5) + k, Y(9.2)); });
      g.fillStyle = 'rgba(70,52,30,.32)'; g.fillRect(X(s * 1.12) - 0.42 * m, Y(8.75), 0.84 * m, 0.95 * m);
      g.strokeStyle = '#e2d7be'; g.lineWidth = 0.09 * m; g.lineCap = 'butt'; const c = X(s * 1.12), d = Y(8.27), e = 0.17 * m;
      for (const q of [0, Math.PI / 4]) { g.beginPath(); for (let i = 0; i < 4; i++) { const t = q + Math.PI / 4 + i * Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](c + Math.cos(t) * e * 1.95, d + Math.sin(t) * e * 1.95); } g.closePath(); g.lineWidth = 0.065 * m; g.stroke(); } g.lineWidth = 0.05 * m; g.beginPath(); g.arc(c, d, e * 0.62, 0, 7); g.stroke();   // sekiz köşeli Selçuklu yıldızı
      kabart(0.05, k => g.strokeRect(X(s * 1.12) - 0.5 * m + k, Y(8.83) + k, m, 1.1 * m));
      g.fillStyle = '#dccfb4'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X(s * 1.12) + Math.cos(i * 1.05) * 0.15 * m, Y(9.35) + Math.sin(i * 1.05) * 0.15 * m, 0.07 * m, 0, 7); g.fill(); }
    }
    yaziKusak(g, X(-0.42), Y(9.0), 0.38 * m, 1.35 * m, r, true); yaziKusak(g, X(0.04), Y(9.0), 0.38 * m, 1.35 * m, r, true);
    // niş kemerinin kenar silmesi
    kabart(0.16, k => { g.moveTo(X(-1.62) + k, Y(5.2)); g.lineTo(X(-1.62) + k, Y(6.4)); g.bezierCurveTo(X(-1.6) + k, Y(7.5), X(-0.7) + k, Y(7.72), X(0), Y(7.75)); g.bezierCurveTo(X(0.7) + k, Y(7.72), X(1.6) + k, Y(7.5), X(1.62) + k, Y(6.4)); g.lineTo(X(1.62) + k, Y(5.2)); });
    // niş içi (arka yüz aynı dokunun orta bölümünü kullanır)
    g.fillStyle = 'rgba(70,54,34,.16)'; g.fill(new Path2D(`M${X(-1.5)} ${Y(1)}L${X(1.5)} ${Y(1)}L${X(1.5)} ${Y(6.3)}Q${X(1.3)} ${Y(7.5)} ${X(0)} ${Y(7.6)}Q${X(-1.3)} ${Y(7.5)} ${X(-1.5)} ${Y(6.3)}Z`));
    for (const s of [-1, 1]) { // iri yaprak ve palmet kabartmaları
      const c = X(s * 1.08); g.fillStyle = '#e0d4ba'; g.strokeStyle = 'rgba(50,36,20,.6)'; g.lineWidth = 2;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(c + i * 0.1 * m, Y(6.65 - Math.abs(i) * 0.08), 0.07 * m, 0.3 * m, i * 0.32, 0, 7); g.fill(); g.stroke(); }
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(c, Y(6.1)); g.lineTo(c + i * 0.11 * m - 3, Y(5.2)); g.lineTo(c + i * 0.11 * m + 3, Y(5.2)); g.fill(); g.stroke(); }
      kabart(0.05, k => { g.moveTo(X(s * 1.45) + k, Y(4.95)); g.lineTo(X(s * 0.55) + k, Y(4.95)); });
    }
    // kapı kemerinden çıkıp düğümlenerek yükselen iki yazı kuşağı
    const kusak = (s, k) => { g.moveTo(X(s * 1.2) + k, Y(1.2)); g.lineTo(X(s * 1.2) + k, Y(2.7)); g.quadraticCurveTo(X(s * 1.1) + k, Y(3.6), X(0) + k, Y(4.35)); g.quadraticCurveTo(X(-s * 0.34) + k, Y(4.6), X(-s * 0.28) + k, Y(5.0)); g.lineTo(X(-s * 0.28) + k, Y(7.55)); };
    for (const s of [-1, 1]) { cizgi('rgba(46,32,16,.7)', 0.5, k => kusak(s, k), 2); cizgi('#d6c9ad', 0.44, k => kusak(s, k)); cizgi('rgba(62,46,28,.5)', 0.32, k => kusak(s, k)); g.setLineDash([0.05 * m, 0.09 * m]); cizgi('#ece2cb', 0.26, k => kusak(s, k)); g.setLineDash([0.16 * m, 0.1 * m]); cizgi('#ece2cb', 0.05, k => kusak(s, k)); g.setLineDash([]); }
    // kapı
    g.fillStyle = '#2b211a'; g.beginPath(); g.moveTo(X(-0.95), Y(0)); g.lineTo(X(-0.95), Y(2.45)); g.quadraticCurveTo(X(-0.8), Y(3.2), X(0), Y(3.62)); g.quadraticCurveTo(X(0.8), Y(3.2), X(0.95), Y(2.45)); g.lineTo(X(0.95), Y(0)); g.fill();
    g.fillStyle = '#4a3122'; g.fillRect(X(-0.88), Y(2.5), 0.84 * m, 2.4 * m); g.fillRect(X(0.04), Y(2.5), 0.84 * m, 2.4 * m);
    g.strokeStyle = 'rgba(20,12,6,.7)'; g.lineWidth = 2; for (const a of [-0.8, 0.12]) for (let i = 0; i < 3; i++) g.strokeRect(X(a), Y(2.35 - i * 0.78), 0.68 * m, 0.62 * m);
    // açık gri taş kaide
    g.fillStyle = '#c9c2b2'; g.fillRect(0, Y(0.95), X(-1.62), 0.95 * m); g.fillRect(X(1.62), Y(0.95), w - X(1.62), 0.95 * m);
  }, { puruz: 0.9 });
}

/** Minare gövdesinin tek dilimi: iki kenarda firuze sırlı kaburga, ortada baklava örgülü tuğla */
function minareDokusu() {
  return ozelMalzeme('inceMinareGovde', 256, 512, (g, w, h, r) => {
    g.fillStyle = '#b79e7b'; g.fillRect(0, 0, w, h); const n = 40, sh = h / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < 9; i++) { const v = r() * 30 - 15; g.fillStyle = `rgb(${186 + v},${160 + v},${124 + v})`; g.fillRect((i - (j % 2) * 0.5) * w / 8 + 1, j * sh + 1.5, w / 8 - 2, sh - 2.5); }
    g.lineWidth = 11; g.strokeStyle = 'rgba(92,70,48,.75)'; for (let k = -1; k < 4; k++) { const c = k * h / 2; for (const d of [0, h / 4]) { g.beginPath(); g.moveTo(w * 0.16, c + d); g.lineTo(w / 2, c + d + h / 4); g.lineTo(w * 0.84, c + d); g.lineTo(w / 2, c + d - h / 4); g.closePath(); g.stroke(); } }
    g.fillStyle = '#4fa79c'; for (let k = 0; k < 4; k++) { const c = h * (k * 0.25 + 0.125); g.beginPath(); g.moveTo(w / 2, c - 17); g.lineTo(w / 2 + 20, c); g.lineTo(w / 2, c + 17); g.lineTo(w / 2 - 20, c); g.fill(); }
    for (const x of [0, w - 21]) for (let j = 0; j < 20; j++) { const v = r() * 34; g.fillStyle = `rgb(${46 + v},${150 + v},${140 + v})`; g.fillRect(x, j * h / 20 + 1, 21, h / 20 - 2); }
    g.fillStyle = 'rgba(40,30,20,.5)'; g.fillRect(21, 0, 5, h); g.fillRect(w - 26, 0, 5, h);
  }, { olcek: Math.PI * 2 * 1.5 / 8, puruz: 0.75 });
}

export function kur() {
  const y = new Yapici(31), KM = kapiDokusu(), MM = minareDokusu();
  // Cephe takımı: x = güneyden kuzeye cephe boyunca, z = caddeye (doğuya) doğru dışa
  y.it(9.8, 0, 17.75, Math.atan2(0.9776, 0.2106), () => {
    const kut = (mal, x0, x1, z0, z1, y0, y1, o = {}) => y.kutu(mal, x1 - x0, y1 - y0, z1 - z0, { x: (x0 + x1) / 2, y: y0, z: (z0 + z1) / 2, ...o });
    /** Taş gövde ve üstünde kurşun kaplı, saçaklı az eğimli dam */
    const oda = (x0, x1, z0, z1, h, renk, dam = KURSUN) => { kut('tas', x0, x1, z0, z1, 0, h, { renk }); y.kirmaCati('kursun', x1 - x0, z1 - z0, 0.55, { x: (x0 + x1) / 2, y: h + 0.02, z: (z0 + z1) / 2, sacak: 0.25, renk: dam }); };

    // --- alçak kütleler ---
    kut('tas', 0.3, 6.2, -20.4, -5, 0, 5.3, { renk: TAS }); kut('duz', 0.55, 6.2, -20.4, -5.25, 5.3, 5.36, { renk: '#b59a8c' }); oda(21.6, 25.3, -20.4, -1.2, 5.1, KREM);
    oda(0.2, 9.4, -27.3, -20.4, 6.3, MOLOZ); oda(18.4, 25.3, -27.1, -20.4, 6.3, MOLOZ);
    kut('tas', 9.4, 18.4, -27.4, -20.2, 0, 7.4, { renk: MOLOZ });
    y.besikCati('kursun', 7.2, 9.4, 1.5, { x: EKSEN, y: 7.4, z: -23.8, don: Math.PI / 2, sacak: 0.2, renk: KURSUN });
    // köşe odalarının kubbeleri
    for (const [x, z, r] of [[5.9, -23.6, 3.1], [21.8, -23.6, 3.1]]) { y.govde('tas', r + 0.25, r + 0.25, 0.7, 8, { x, y: 6.5, z, renk: MOLOZ, aci0: Math.PI / 8 }); y.dilimli('kursun', kubbeKesit(r, 2.6), 16, 0.03, { x, y: 7.2, z, renk: KURSUN, alt: 2 }); }

    // --- kubbeli orta mekân ---
    kut('tas', 6.2, 21.6, -20.4, -5.2, 0, 9.6, { renk: TAS });
    y.kirmaCati('kursun', 15.4, 15.2, 0.9, { x: EKSEN, y: 9.62, z: -12.8, sacak: 0.45, renk: KURSUN });
    y.govde('tas', 7.0, 6.8, 1.6, 8, { x: EKSEN, y: 9.6, z: -12.8, renk: MOLOZ, aci0: Math.PI / 8 });
    y.dilimli('kursun', kubbeKesit(6.45, 5.7), 28, 0.018, { x: EKSEN, y: 11.1, z: -12.8, renk: KURSUN, alt: 2 });
    // aydınlık feneri: beyaz sekizgen, her yüzde kare pencere, geniş koyu saçak
    y.it(EKSEN, 16.1, -12.8, 0, () => {
      y.govde('duz', 2.95, 2.95, 2.4, 8, { renk: '#eeece4', aci0: Math.PI / 8 });
      for (let i = 0; i < 8; i++) y.it(0, 0, 0, i * Math.PI / 4, () => { y.kutu('cam', 1.25, 1.35, 0.1, { y: 0.75, z: 2.74, renk: '#4b4a46' }); });
      y.govde('ahsap', 3.7, 3.8, 0.22, 8, { y: 2.4, renk: SACAK, aci0: Math.PI / 8 }); y.govde('kursun', 3.8, 0.1, 0.9, 8, { y: 2.62, renk: '#4d4c4c', aci0: Math.PI / 8 });
    });

    // --- taç kapı ---
    y.it(EKSEN, 0, 0.5, 0, () => {
      kut('tas', -KG / 2, KG / 2, -5.9, -1.25, 0, KY, { renk: TAS });
      for (const s of [-1, 1]) kut('tas', s < 0 ? -KG / 2 : 1.55, s < 0 ? -1.55 : KG / 2, -1.3, -0.02, 0, KY, { renk: TAS });
      kut('tas', -1.6, 1.6, -1.3, -0.02, 7.7, KY, { renk: TAS });
      const s = new THREE.Shape([[-KG / 2, 0], [KG / 2, 0], [KG / 2, KY], [-KG / 2, KY]].map(a => new THREE.Vector2(...a)));
      const nis = { gen: 3.1, yuk: 7.65, tip: 'yuvarlak' }; s.holes.push(kemerYolu(nis, 0.001));
      const uv = g => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / KG + 0.5, p.getY(i) / KY); return g; };
      y.ekle(KM, uv(new THREE.ShapeGeometry(s, 10)), { uv: 'aynen', z: 0.03 });
      const arka = uv(new THREE.ShapeGeometry(new THREE.Shape(kemerYolu(nis, 0).getPoints(10)), 10)); y.ekle(KM, arka, { uv: 'aynen', z: -1.2 });
      // niş kemerinin içi
      const ic = new THREE.CylinderGeometry(1.55, 1.55, 1.22, 14, 1, true, Math.PI / 2, Math.PI); ic.rotateX(Math.PI / 2); ic.translate(0, 6.1, -0.6); y.ekle('tas', ic, { renk: KAPI, ton: 0.85 });
      // geniş ahşap saçak
      kut('ahsap', -4.6, 4.6, -6.6, 1.55, KY + 0.02, KY + 0.3, { renk: SACAK });
      y.kirmaCati('kursun', 9.2, 8.15, 0.75, { y: KY + 0.3, z: -2.52, sacak: 0.06, renk: '#57534f' });
      y.ince(() => {
        const gobek = new THREE.SphereGeometry(0.62, 14, 8); gobek.scale(1, 0.85, 0.55); y.ekle('tas', gobek, { y: 9.25, z: 0.06, renk: KAPI });
        for (const a of [-1, 1]) {
          for (const z of [-1.1]) y.ekle('tas', new THREE.SphereGeometry(0.24, 10, 7), { x: a * 1.08, y: 4.5, z, renk: '#c3b69c' });
          for (const x of [1.72, 1.98]) { y.govde('tas', 0.12, 0.12, 3.9, 8, { x: a * x, y: 1, z: 0.1, renk: KAPI }); y.kutu('tas', 0.3, 0.3, 0.3, { x: a * x, y: 4.9, z: 0.1, renk: '#c8bca3' }); }
          y.govde('tas', 0.13, 0.13, KY - 1, 8, { x: a * (KG / 2 - 0.02), y: 0.9, z: 0.02, renk: KAPI });
          const dugum = new THREE.TorusKnotGeometry(0.2, 0.07, 28, 5); y.ekle('tas', dugum, { x: a * (KG / 2 - 0.02), y: 5.1, z: 0.08, renk: '#cfc3a9' });
          kut('tas', a < 0 ? -KG / 2 - 0.12 : 1.62, a < 0 ? -1.62 : KG / 2 + 0.12, -0.1, 0.24, 0, 0.92, { renk: '#cbc5b7' });
        }
        kut('tas', -1.55, 1.55, -1.2, 0.35, 0, 0.18, { renk: '#cbc5b7' });
      });
    });

    // --- taç kapı ile minare arasındaki krem kanat ---
    kut('duz', EKSEN + KG / 2, 22.4, -5.2, -1, 0, 5.1, { renk: '#e2d9c3' }); kut('duz', EKSEN + KG / 2, 22.4, -5.2, -0.75, 5.1, 5.4, { renk: '#d8d2c4' });
    for (const x of [18.7, 20.9]) y.pencere(0.95, 1.7, { x, y: 1.9, z: -0.99, sove: 0.1, soveRenk: '#d8d0bd', camRenk: '#2a2c2e' });

    // --- minare: kare taş kaide, tuğla kürsü, pah, sekiz dilimli firuze kaburgalı gövde ---
    y.it(23.9, 0, -2.1, 0, () => {
      y.kutu('tas', 3.36, 4.6, 3.36, { renk: '#c2b294' }); y.kutu('tugla', 3.36, 3, 3.36, { y: 4.6, renk: '#b89a78' }); y.kutu('tas', 3.52, 0.22, 3.52, { y: 7.55, renk: '#c2b294' });
      y.govde('tugla', 3.36 / 2 * 1.38, 1.66, 1.25, 8, { y: 7.75, renk: '#b89a78', aci0: Math.PI / 8 });
      y.govde('tas', 1.7, 1.7, 0.3, 16, { y: 8.95, renk: '#c2b294' });
      y.dilimli(MM, [[1.5, 9.2], [1.46, 15.6]], 8, 0.07, { alt: 6, uv: 'metre' });
      y.govde('tugla', 1.56, 1.66, 0.75, 16, { y: 15.6, renk: '#b3967a' });
      y.govde('ahsap', 2.0, 2.05, 0.2, 12, { y: 16.35, renk: KOYU }); y.govde('kursun', 2.05, 0.08, 0.42, 12, { y: 16.55, renk: '#464140' });
      y.govde('metal', 0.05, 0.03, 2.2, 5, { y: 16.9, renk: '#5b5b5b' });
      y.ince(() => {
        y.kutu('tas', 2.8, 4.3, 0.2, { z: 1.72, renk: '#b7a789' });
        for (const s of [-0.62, 0.62]) { y.kemerLevha('tas', { gen: 0.9, yuk: 2.5, tip: 'sivri', x: s, y: 1.1 }, { z: 1.86, renk: '#8f7f64' }); y.govde('tas', 0.08, 0.08, 2.9, 6, { x: s * 2.05, y: 0.9, z: 1.86, renk: KAPI }); }
        for (let i = 0; i < 4; i++) y.it(0, 0, 0, i * Math.PI / 2, () => { y.kutu('cini', 1.5, 0.16, 0.06, { y: 6.9, z: 1.69 }); y.kutu('cam', 0.28, 0.9, 0.06, { y: 5.4, z: 1.68, renk: '#1d1a17' }); });
      });
    });

    // --- kuzeydeki mescit bölümü: sütunlu açık revak, kubbeli oda ---
    kut('tas', 25.3, 32.4, -12.8, -5.4, 0, 5.6, { renk: KREM }); y.kirmaCati('kursun', 7.1, 7.4, 0.4, { x: 28.85, y: 5.62, z: -9.1, sacak: 0.2, renk: KURSUN });
    y.govde('tas', 3.2, 3.2, 0.6, 8, { x: 28.9, y: 5.8, z: -9.1, renk: KREM, aci0: Math.PI / 8 }); y.dilimli('kursun', kubbeKesit(2.95, 2.4), 16, 0.03, { x: 28.9, y: 6.4, z: -9.1, renk: KURSUN, alt: 2 });
    kut('duz', 30.2, 32.4, -5.4, -1, 0, 5.1, { renk: '#e2d9c3' }); kut('duz', 26, 32.5, -5.4, -0.75, 4.55, 5.3, { renk: '#ddd6c6' }); kut('tas', 26, 30.2, -1.3, -1, 0, 1.3, { renk: KREM });
    y.govde('mermer', 0.24, 0.2, 3.1, 12, { x: 28.3, y: 1.3, z: -1.15, renk: '#e6e2d8' }); kut('duz', 26.1, 30.1, -5.35, -5.3, 1.2, 4.5, { renk: '#6d675c' });
    y.pencere(0.95, 1.6, { x: 31.3, y: 2.5, z: -0.99, sove: 0.08, camRenk: '#2a2c2e' });

    y.ince(() => {
      y.kutu('ahsap', 0.95, 2.1, 0.08, { x: 31.3, z: -0.97, renk: '#4b2f20' });
      // arka ve yan yüzlerde kafesli kemerli pencereler
      for (const [x, yy, g] of [[EKSEN, 3.4, 1.5], [5.6, 2.6, 0.8], [21.8, 2.6, 0.8]]) y.it(x, 0, -27.42, Math.PI, () => y.pencere(g, g * 1.5, { y: yy, tip: 'sivri', soveRenk: '#cdb99b', camRenk: '#59544a' }));
      for (const z of [-16.4, -9]) y.it(6.19, 0, z, -Math.PI / 2, () => y.pencere(0.8, 1.3, { y: 6.6, tip: 'sivri', soveRenk: '#cdb99b', camRenk: '#4c4a44' }));
      for (const x of [8.2]) y.pencere(0.5, 1.1, { x, y: 2.4, z: -5.19, tip: 'sivri', soveRenk: '#cdb99b', camRenk: '#4c4a44' });
      // caddedeki alçak taş duvar, giriş kapısı ve bayrak
      kut('tas', 4.2, 32.6, 2.2, 2.6, 0, 0.8, { renk: '#b9ad97' }); kut('duz', 4.1, 32.7, 2.1, 2.7, 0.8, 0.92, { renk: '#cfc7b5' });
      for (const x of [0.6, 4.1]) kut('tas', x - 0.4, x + 0.4, 2, 2.8, 0, 2.5, { renk: '#a99d88' });
      for (let i = 0; i <= 10; i++) y.kutu('metal', 0.05, 2.2, 0.05, { x: 1.05 + i * 0.26, y: 0.1, z: 2.4, renk: '#262626' }); for (const b of [0.1, 1.2, 2.25]) kut('metal', 1, 3.7, 2.37, 2.43, b, b + 0.06, { renk: '#262626' });
      y.bayrak(0.4, 1, 9.5, { boy: 1.1, don: 0.6 });
    });

    y.engel(12.8, -13.6, 25.4, 27.4, 11, 0); y.engel(29, -7, 7, 12, 6, 0); y.engel(EKSEN, -12.8, 12.5, 12.5, 19, 0); y.engel(23.9, -2.1, 4, 4, 17.5, 0); y.engel(EKSEN, -2, 9, 7, 11, 0);
    y.lamba(23.9, 17.4, -2.1, '#ff5a4a', 1.4); y.lamba(EKSEN - 4.6, 1.2, 1.8, '#ffd9a0', 3); y.lamba(EKSEN + 4.6, 1.2, 1.8, '#ffd9a0', 3); y.lamba(24.2, 1, 1.2, '#ffd9a0', 3); y.lamba(EKSEN, 17.2, -9.7, '#ffcf8a', 2.4);
  });
  return y.bitir();
}

/** Kurşun kubbe kesiti */
function kubbeKesit(r, h, n = 9) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; p.push([r * Math.cos(t), h * Math.sin(t)]); } return p; }
export { TABAN };
