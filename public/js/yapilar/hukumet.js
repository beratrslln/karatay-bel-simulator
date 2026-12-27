// Konya Hükümet Konağı (eski Valilik binası), Hükümet Meydanı — OSM r7585286 (dış çizgi w525693995)
//
// ÖLÇÜLERİN KAYNAĞI
// - Taban ve iç avlu: OSM çizimi (80,6 x 40,1 m; uzun yüzlerin ortasında 25,0 x 4,4 m çıkma; avlu 50,2 x 13,2 m).
// - Ön cephe (doğu, meydan yüzü): iki fotoğraftan kamera yeri birlikte çözüldü (sapma ortalama 2 piksel):
//   Commons "Konya - Valilik - panoramio.jpg" ve tarihgezisi.com IMG_2984. Yan bölüm 7,9 m, orta 7,2 m, girinti 2,3 m;
//   saçak altı 11,2 m, kat silmesi 6,9 m, mahya 14,7 m, baca tepesi 15,0 m.
// - Kuzey yüzün doğu yarısı ve çıkması: aynı Commons fotoğrafı. Kuzeybatı köşe ve batı yüzün kuzey yarısı: Commons 4000.
// - Çatı ve bacalar: Esri World Imagery. Renkler: 2023 fotoğrafları (haberdairesi.com, sondakika.com, konyaimza.com).
// - Tahmin olan yerler: batı yüzün güney yarısı, avlu yüzleri, kuzeybatı kanadın ağaç arkasında kalan pencereleri,
//   güney yüzde pencere aralıkları (kuzeyin aynası), kapının ve revak içinin derinliği.
//
// YEREL EKSEN: a = binanın uzun kenarı (doğu +), c = kısa kenar (güney +), y = yukarı.
import { Yapici, THREE, ozelMalzeme } from '../ortak.js';

export const OSM = ['r7585286', 'w525693995'];

const A = 40.28, C = 20.05, CI = 24.43, B0 = -14.14, B1 = 10.84;   // dış çizgi ve çıkmalar
const AV = [-26.77, 23.45, 6.59];                                  // avlu: batı, doğu, yarım en
const GA = 38.0, OA = 40.56, OK = -3.8, OG = 3.4, PK = 12.15;      // ön cephe: girinti, orta bölüm, yan bölüm kenarı
const H = 11.32, SA = 11.3, SU = 11.62, MH = 14.7;                 // duvar üstü, saçak altı, saçak üstü, mahya
const SIL = [6.6, 6.88], TAS_H = 11.2, TAS_G = 8;                  // kat silmesi; taş dokusunun kapladığı ölçü

const TAS = '#cfc4b0', SIVA = '#ece4d3', SIVA_ALT = '#c9ae98', BACA = '#e9e4da', SACAK = '#eceae8', KOYU = '#4a3a32', KIREMIT = '#cf7a57';

// ---------- dokular (3 özel doku + bayrak) ----------
const tasDoku = () => ozelMalzeme('valilik-tas', 1024, 1024, (g, w, h, r) => {
  const alt = [[206, 184, 148], [196, 170, 132], [213, 195, 164], [187, 165, 135], [203, 189, 165]], ust = [[205, 197, 182], [197, 189, 174], [212, 205, 191], [189, 181, 167], [204, 192, 171]];
  g.fillStyle = '#8f8472'; g.fillRect(0, 0, w, h);
  let y = 0;
  while (y < TAS_H) {
    let b = 0.3 + r() * 0.1; if (TAS_H - y - b < 0.2) b = TAS_H - y;
    const p = Math.min(1, Math.max(0, (y - 2.2) / 2.4)); let x = -r() * 0.6; const ilk = x;
    while (x < TAS_G + ilk) {
      let en = 0.38 + r() * 0.55; if (TAS_G + ilk - x - en < 0.35) en = TAS_G + ilk - x;
      const k = (r() < p ? ust : alt)[Math.floor(r() * 5)], t = 0.93 + r() * 0.13;
      for (const kay of [0, TAS_G]) {
        const X = (x + kay) / TAS_G * w, Y = h - (y + b) / TAS_H * h, W = en / TAS_G * w, HH = b / TAS_H * h;
        g.fillStyle = `rgb(${k[0] * t | 0},${k[1] * t | 0},${k[2] * t | 0})`; g.fillRect(X + 0.8, Y + 0.8, W - 1.6, HH - 1.6);
        g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(X + 0.8, Y + 0.8, W - 1.6, 1.6);
        g.fillStyle = 'rgba(70,55,35,.13)'; g.fillRect(X + 0.8, Y + HH - 3, W - 1.6, 2.2);
      }
      x += en;
    }
    y += b;
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,65,45,.10)' : 'rgba(255,250,235,.10)'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
  for (let i = 0; i < 46; i++) { const x = r() * w, y0 = (r() < 0.5 ? 0 : h * (1 - 6.6 / TAS_H)), b = 20 + r() * 90, d = g.createLinearGradient(0, y0, 0, y0 + b); d.addColorStop(0, 'rgba(60,52,42,.20)'); d.addColorStop(1, 'rgba(60,52,42,0)'); g.fillStyle = d; g.fillRect(x, y0, 5 + r() * 22, b); }
}, { puruz: 0.92, aydinlatma: 0.68, tohum: 31 });

const sivaDoku = () => ozelMalzeme('valilik-siva', 512, 512, (g, w, h, r) => {
  g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { const s = 6 + r() * 40; g.fillStyle = r() < 0.5 ? 'rgba(120,105,85,.035)' : 'rgba(255,255,255,.06)'; g.beginPath(); g.ellipse(r() * w, r() * h, s, s * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(105,90,72,.07)'; g.fillRect(r() * w, r() * h * 0.6, 2 + r() * 5, 40 + r() * 160); }
}, { olcek: 9, puruz: 0.95, aydinlatma: 0.4, tohum: 5 });

// Pencere, kapı ve tabela levhası. Bölge: [x, y, gen, yuk] piksel (sol üstten); 240 piksel = 1 m (kapı 84)
const BL = { tam: [0, 0, 408, 694], kucuk: [412, 0, 408, 490], kapi: [824, 0, 200, 400], zemin: [412, 494, 312, 398], kare: [740, 494, 264, 228], nis: [828, 728, 120, 160], arma: [0, 700, 128, 128], tabela: [0, 898, 1024, 100] };
const OL = { tam: [1.70, 2.89], kucuk: [1.70, 2.04], zemin: [1.30, 1.66], kare: [1.10, 0.95] };
const pencereDoku = () => ozelMalzeme('valilik-pencere', 1024, 1024, (g, w, h, r) => {
  g.clearRect(0, 0, w, h);
  const tasRenk = () => { const t = 0.92 + r() * 0.14; return `rgb(${204 * t | 0},${194 * t | 0},${174 * t | 0})`; };
  const blok = nk => { g.beginPath(); nk.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = tasRenk(); g.fill(); g.strokeStyle = 'rgba(66,54,38,.75)'; g.lineWidth = 3; g.stroke(); };
  // taş söveli pencere: x0 orta, yarım en, üst, alt; kayit = sabit kısmın altı
  const pencere = (x0, ye, ust, alt, dip, demir) => {
    const kem = ye * 0.24, D = 48; let i = 0;
    for (let y = alt; y > ust + 14; y -= D, i++) { const u = i % 2 ? 60 : 92, t = Math.max(ust + 6, y - D); for (const s of [-1, 1]) { blok([[x0 + s * (ye - 4), y], [x0 + s * (ye + u), y], [x0 + s * (ye + u), t], [x0 + s * (ye - 4), t]]); g.fillStyle = 'rgba(40,30,18,.28)'; g.fillRect(Math.min(x0 + s * (ye - 4), x0 + s * (ye + u)), y - 6, u + 4, 6); } }
    const n = 7, R = (ye * ye + kem * kem) / (2 * kem), yo = ust + R, ac = Math.asin(ye / R) * 1.42;
    for (let k = 0; k < n; k++) { const a0 = -ac + 2 * ac * k / n, a1 = -ac + 2 * ac * (k + 1) / n, d = k % 2 ? 74 : 94, f = (a, q) => [x0 + Math.sin(a) * (R + q), Math.max(3, yo - Math.cos(a) * (R + q))]; blok([f(a0, -3), f(a1, -3), f(a1 * 1.05, d), f(a0 * 1.05, d)]); }
    g.fillStyle = '#cfc5b2'; g.fillRect(6, alt, 396, dip - alt); g.fillStyle = 'rgba(60,46,28,.45)'; g.fillRect(6, dip - 7, 396, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(6, alt, 396, 5);
    const yol = ic => { g.beginPath(); g.moveTo(x0 - ye + ic, alt); g.lineTo(x0 - ye + ic, ust + kem + ic * 0.4); g.quadraticCurveTo(x0, ust - kem + ic * 1.4, x0 + ye - ic, ust + kem + ic * 0.4); g.lineTo(x0 + ye - ic, alt); g.closePath(); };
    g.save(); yol(0); g.clip(); g.fillStyle = '#3a3126'; g.fillRect(x0 - ye, ust - 10, 2 * ye, alt - ust + 10); g.restore();
    g.save(); yol(12); g.clip(); g.fillStyle = '#ece6d6'; g.fillRect(x0 - ye, ust, 2 * ye, alt - ust); g.restore();
    // camlar: altta 3 sıra, üstte 2 sıra (kemerli)
    const X0 = x0 - ye + 25, X1 = x0 + ye - 25, Y1 = alt - 16, KY = ust + (alt - ust) * 0.42;
    g.save(); yol(25); g.clip();
    const cam = (a, b, c, d) => { const v = g.createLinearGradient(a, b, c, d), t = r() * 14; v.addColorStop(0, `rgb(${92 + t},${112 + t},${130 + t})`); v.addColorStop(0.55, `rgb(${50 + t},${64 + t},${78 + t})`); v.addColorStop(1, `rgb(${34 + t},${44 + t},${54 + t})`); g.fillStyle = v; g.fillRect(a, b, c - a, d - b); };
    const sira = (ya, yb, n2) => { const s = (yb - ya) / n2; for (let k = 0; k < n2; k++) { cam(X0, ya + k * s + 3, x0 - 10, ya + (k + 1) * s - 3); cam(x0 + 10, ya + k * s + 3, X1, ya + (k + 1) * s - 3); } };
    sira(ust - 4, KY - 9, 2); sira(KY + 9, Y1, demir ? 2 : 3);
    g.restore();
    g.fillStyle = 'rgba(20,14,8,.35)'; g.fillRect(x0 - ye, ust + kem, 9, alt - ust - kem);
    if (demir) { g.strokeStyle = 'rgba(60,58,56,.95)'; g.lineWidth = 5; for (let k = 1; k < 7; k++) { const x = x0 - ye + 2 * ye * k / 7; g.beginPath(); g.moveTo(x, ust + 14); g.lineTo(x, alt); g.stroke(); } }
  };
  g.save(); pencere(204, 112, 106, 629, 688, false); g.restore();
  g.save(); g.translate(412, 0); g.beginPath(); g.rect(0, 0, 408, 490); g.clip(); pencere(204, 96, 106, 428, 484, true); g.restore();
  // zemin kat pencereleri: düz taş çerçeve, demir parmaklık
  for (const [x, y, gg, hh] of [BL.zemin, BL.kare]) {
    g.fillStyle = '#d3c9b6'; g.fillRect(x, y, gg, hh); g.fillStyle = 'rgba(60,46,28,.4)'; g.fillRect(x, y + hh - 6, gg, 6); g.fillRect(x + gg - 4, y, 4, hh);
    const k = 40, X = x + k, Y = y + k, W = gg - 2 * k, HH = hh - k - 26; g.fillStyle = '#23262a'; g.fillRect(X, Y, W, HH); g.fillStyle = 'rgba(120,140,155,.25)'; g.fillRect(X, Y, W, HH * 0.4);
    g.strokeStyle = '#c9c6bd'; g.lineWidth = 6; const n = Math.round(W / 34); for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(X + W * i / n, Y); g.lineTo(X + W * i / n, Y + HH); g.stroke(); } for (const t of [0.12, 0.5, 0.88]) { g.beginPath(); g.moveTo(X, Y + HH * t); g.lineTo(X + W, Y + HH * t); g.stroke(); }
  }
  // kapı: yarım daire üst cam, ahşap kasa ve kanatlar
  { const [x, y, gg, hh] = BL.kapi, m = x + gg / 2, R = gg / 2; const yol = ic => { g.beginPath(); g.moveTo(x + ic, y + hh); g.lineTo(x + ic, y + R); g.arc(m, y + R, R - ic, Math.PI, 0); g.lineTo(x + gg - ic, y + hh); g.closePath(); };
    yol(0); g.fillStyle = '#7d4a26'; g.fill(); yol(9); g.fillStyle = '#5a3118'; g.fill(); yol(13); g.fillStyle = '#1d2226'; g.fill();
    g.fillStyle = '#8a5530'; g.fillRect(x + 6, y + R + 2, gg - 12, 12); g.fillRect(m - 3, y + 14, 6, R); for (const s of [-1, 1]) { g.save(); g.translate(m, y + R); g.rotate(s * 0.8); g.fillRect(-3, -R + 12, 6, R - 12); g.restore(); }
    for (const q of [0, 0.25, 0.5, 0.75, 1]) g.fillRect(x + 12 + (gg - 30) * q, y + R + 10, 6, hh - R - 10); g.fillRect(x + 12, y + hh - 78, gg - 24, 78); g.fillStyle = 'rgba(30,14,4,.5)'; for (const q of [0.04, 0.29, 0.54, 0.79]) g.fillRect(x + 12 + (gg - 30) * q + 8, y + hh - 66, 26, 54); }
  // niş: içi gölgeli yuvarlak kemer
  { const [x, y, gg, hh] = BL.nis, R = gg / 2; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + R); g.arc(x + R, y + R, R, Math.PI, 0); g.lineTo(x + gg, y + hh); g.closePath(); const d = g.createLinearGradient(x, 0, x + gg, 0); d.addColorStop(0, '#5f5342'); d.addColorStop(0.5, '#a89880'); d.addColorStop(1, '#c0b198'); g.fillStyle = d; g.fill(); }
  // arma: altın renkli daire
  { const [x, y, gg] = BL.arma, R = gg / 2; g.fillStyle = '#c99a3a'; g.beginPath(); g.arc(x + R, y + R, R - 2, 0, 7); g.fill(); g.fillStyle = '#b3242a'; g.beginPath(); g.arc(x + R, y + R, R * 0.68, 0, 7); g.fill(); g.strokeStyle = '#f0d58a'; g.lineWidth = 5; g.beginPath(); g.arc(x + R, y + R, R * 0.68, 0, 7); g.stroke(); g.fillStyle = '#f6ecd0'; g.beginPath(); g.arc(x + R - 6, y + R, R * 0.36, 0, 7); g.fill(); g.fillStyle = '#b3242a'; g.beginPath(); g.arc(x + R + 4, y + R, R * 0.29, 0, 7); g.fill(); }
  // tabela
  { const [x, y, gg, hh] = BL.tabela; g.fillStyle = '#b5211f'; g.fillRect(x, y, gg, hh); g.strokeStyle = '#7e1512'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, gg - 6, hh - 6); g.font = '900 76px Georgia, "Times New Roman", serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; const harf = 'KONYA VALİLİĞİ', ara = 15; let en = -ara; for (const q of harf) en += g.measureText(q).width + ara; const k = Math.min(1, 940 / en); g.save(); g.translate(x + gg / 2 - en * k / 2, y + hh / 2 + 6); g.scale(k, 1); let u = 0; for (const q of harf) { g.fillStyle = '#5d0f0c'; g.fillText(q, u + 3, 3); g.fillStyle = '#e9c878'; g.fillText(q, u, 0); u += g.measureText(q).width + ara; } g.restore(); }
}, { puruz: 0.7, aydinlatma: 0.62, saydam: true, tohum: 17 });

export function kur() {
  const y = new Yapici(71);
  const TASM = tasDoku(), SIV = sivaDoku(), PEN = pencereDoku();
  const r = y.r;

  // --- yardımcılar ---
  /** Duvar yüzü: p'den q'ya (dışarıdan bakınca soldan sağa); fn içinde x duvar boyunca, z dışarı */
  const yuz = (p, q, fn) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); y.it(p[0], 0, p[1], Math.atan2(-dz, dx), () => fn(L)); };
  const tasUV = (g, kay = 0) => { const p = g.attributes.position, u = new Float32Array(p.count * 2), n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const yan = n && Math.abs(n.getX(i)) > 0.7; u[2 * i] = ((yan ? p.getZ(i) : p.getX(i)) + kay) / TAS_G; u[2 * i + 1] = p.getY(i) / TAS_H; } g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; };
  let kayma = 0;
  const tas = (x0, x1, y0, y1, z = 0) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); y.ekle(TASM, tasUV(g, kayma += 2.7), { uv: 'aynen' }); };
  const siva = (x0, x1, y0, y1, renk) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); y.ekle(SIV, g, { renk }); };
  const levha = (ad, gen, yuk, x, y0, z = 0.04) => { const b = BL[ad], g = new THREE.PlaneGeometry(gen, yuk), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (b[0] + 2 + (b[2] - 4) * u.getX(i)) / 1024, 1 - (b[1] + 2.5 + (b[3] - 5) * (1 - u.getY(i))) / 1024); g.translate(x, y0 + yuk / 2, z); y.ekle(PEN, g, { uv: 'aynen' }); };
  const isikli = (x, y0) => { // gece ışığı yanan pencere: cam + ince çıta
    const g = new THREE.PlaneGeometry(0.72, 1.98); g.translate(x, y0 + 1.42, 0.075); y.ekle('cam', g, {});
    y.ince(() => { for (const [gg, hh, xx, yy] of [[0.07, 1.98, 0, 1.42], [0.72, 0.09, 0, 1.6], [0.72, 0.04, 0, 0.88], [0.72, 0.04, 0, 1.25], [0.72, 0.04, 0, 2.02]]) { const q = new THREE.PlaneGeometry(gg, hh); q.translate(x + xx, y0 + yy, 0.095); y.ekle('duz', q, { renk: '#ece6d6' }); } });
  };
  const denizlik = (x, y0, en = 1.66) => y.ince(() => y.kutu('duz', en, 0.2, 0.16, { x, y: y0 + 0.02, z: 0.08, renk: TAS }));
  /** Kabartma söve taşları (yalnızca meydan yüzünde) */
  const disli = (x, y0) => y.ince(() => {
    for (let i = 0; i < 10; i += 2) for (const s of [-1, 1]) y.kutu('duz', 0.36, 0.185, 0.07, { x: x + s * 0.655, y: y0 + 0.28 + i * 0.2, z: 0.05, renk: TAS, ton: 0.96 + r() * 0.06 });
    for (let k = -3; k <= 3; k += 2) { const a = k * 0.2; y.it(x + Math.sin(a) * 1.05, y0 + 1.46 + Math.cos(a) * 1.05, 0.05, 0, () => { const g = new THREE.BoxGeometry(0.21, 0.36, 0.07); g.rotateZ(-a); y.ekle('duz', g, { renk: TAS, ton: 0.97 }); }); }
  });
  const U = 7.45, Z = 2.82;      // üst ve orta kat pencere levhalarının altı
  const tam = (x, o = {}) => { for (const y0 of [U, Z]) { if (o.yalniz && o.yalniz !== y0) continue; levha('tam', ...OL.tam, x, y0); denizlik(x, y0); if (o.kabartma) disli(x, y0); if (r() < 0.13) isikli(x, y0); } if (o.zemin) levha('zemin', ...OL.zemin, x, 0.12); };
  const kucuk = x => { for (const y0 of [U, Z]) { levha('kucuk', ...OL.kucuk, x, y0 + 0.85); denizlik(x, y0 + 0.85); } };
  const silme = (x0, x1) => { y.kutu('duz', x1 - x0, SIL[1] - SIL[0] - 0.08, 0.13, { x: (x0 + x1) / 2, y: SIL[0], z: 0.065, renk: TAS, ton: 0.92 }); y.kutu('duz', x1 - x0 + 0.06, 0.08, 0.2, { x: (x0 + x1) / 2, y: SIL[1] - 0.08, z: 0.1, renk: TAS }); };
  const tasDuvar = (L, y0 = 0) => { tas(0, L, y0, H); silme(-0.12, L + 0.12); };
  const sivaDuvar = (x0, x1) => { siva(x0, x1, 0, 2.75, SIVA_ALT); siva(x0, x1, 2.75, H, SIVA); };
  const boru = (x, z = 0.14) => y.ince(() => { y.govde('metal', 0.065, 0.065, SA - 0.2, 6, { x, y: 0.1, z, renk: KOYU }); });

  y.it(-0.132, 0, 0.319, -0.0321, () => {
    // ---------- 1. ÖN CEPHE (doğu, meydan) ----------
    const yan = (p, q) => yuz(p, q, L => { tasDuvar(L); for (const i of [-1, 0, 1]) tam(L / 2 + i * 2.23, { kabartma: true }); levha('zemin', ...OL.zemin, L / 2, 0.12); });
    const girinti = (p, q, k) => yuz(p, q, L => { tasDuvar(L); for (const i of [-1.5, -0.5, 0.5, 1.5]) tam(L / 2 + k + i * 2.144, { zemin: true, kabartma: true }); });
    const donus = (p, q, tek) => yuz(p, q, L => { tasDuvar(L, tek ? SIL[0] - 0.2 : 0); tam(L / 2, { kabartma: true, yalniz: tek ? U : 0 }); });
    yan([A, C], [A, PK]); donus([A, PK], [GA, PK]); girinti([GA, PK], [GA, OG], 0); donus([GA, OG], [OA, OG], true);
    donus([OA, OK], [GA, OK], true); girinti([GA, OK], [GA, -PK], -0.09); donus([GA, -PK], [A, -PK]); yan([A, -PK], [A, -C]);
    yuz([OA, OG], [OA, OK], L => {
      tasDuvar(L, SIL[0] - 0.2); for (const i of [-1, 0, 1]) tam(L / 2 + i * 2.214, { yalniz: U, kabartma: true });
      levha('tabela', 6.15, 0.62, L / 2, 6.93, 0.26); y.kutu('duz', 6.2, 0.66, 0.1, { x: L / 2, y: 6.91, z: 0.2, renk: '#8d1916' });
      y.kutu('duz', 0.62, 0.2, 0.12, { x: L / 2, y: 7.55, z: 0.2, renk: '#b5211f' });
      levha('arma', 0.52, 0.52, L / 2, 10.42, 0.06);
    });

    // ---------- 2. REVAK (ön giriş) ----------
    const SP = 4.77, YS = SIL[0] - 0.2;
    const kemerli = (L, kl, mal, ks = 9) => { // altında yarım daire boşluklar olan duvar parçası
      const s = new THREE.Shape(); s.moveTo(0, YS); s.lineTo(0, SP); for (const [m, R] of kl) { s.lineTo(m - R, SP); for (let i = 1; i <= ks; i++) { const t = Math.PI * (1 - i / ks); s.lineTo(m + Math.cos(t) * R, SP + Math.sin(t) * R); } } s.lineTo(L, SP); s.lineTo(L, YS); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.5); y.ekle(mal, tasUV(g, 3.1), { uv: 'aynen' });
    };
    yuz([OA, OG], [OA, OK], L => kemerli(L, [[L / 2 - 2.56, 0.6], [L / 2, 1.5], [L / 2 + 2.56, 0.6]], TASM, 12));
    yuz([GA, OG], [OA, OG], L => kemerli(L, [[1.2, 0.8]], TASM)); yuz([OA, OK], [GA, OK], L => kemerli(L, [[L - 1.2, 0.8]], TASM));
    const KA = 36.9; // kapı duvarı
    yuz([KA, OG - 0.02], [KA, OK + 0.02], L => { tas(0, L, 0, YS); levha('kapi', 2.4, 4.72, L / 2, 0.2, 0.05); for (const s of [-1, 1]) levha('nis', 1.0, 3.3, L / 2 + s * 2.35, 0.5, 0.05); });
    yuz([GA + 0.02, OG], [KA, OG], L => tas(0, L, 0, YS)); yuz([KA, OK], [GA + 0.02, OK], L => tas(0, L, 0, YS));
    y.yuzler('duz', [[[KA, YS, OG], [OA - 0.3, YS, OG], [OA - 0.3, YS, OK], [KA, YS, OK]].reverse()], { renk: '#c8bca6' });
    y.kutu('duz', OA + 0.35 - KA, 0.2, OG - OK + 0.5, { x: (OA + 0.35 + KA) / 2, z: (OG + OK) / 2, renk: '#cfc6b6' });
    y.kutu('duz', 0.45, 0.1, OG - OK + 1.2, { x: OA + 0.55, z: (OG + OK) / 2, renk: '#c4bbab' });
    const kolon = (a, c, n = 10) => { y.donel('duz', [[0.3, 0.2], [0.3, 0.32], [0.225, 0.42], [0.2, 4.42], [0.225, 4.47], [0.29, 4.62]], n, { x: a, z: c, renk: '#d2c6af' }); y.kutu('duz', 0.68, 0.15, 0.68, { x: a, y: 4.62, z: c, renk: '#d8cdb8' }); };
    const om = (OG + OK) / 2; for (const c of [-3.3, -1.76, 1.76, 3.3]) kolon(OA - 0.27, om + c);
    y.ince(() => { for (const c of [-3.3, -1.76, 1.76, 3.3]) kolon(KA + 0.28, om + c, 8); for (const c of [-3.3, 3.3]) kolon(GA + 0.15, om + c, 8); });

    // ---------- 3. UZUN YÜZLER ----------
    // pencere yerleri: köşeden uzaklık (m). Kuzey doğu yarısı fotoğraftan; güney onun aynası (s: güney)
    const DOGU = { stone: [1.44, 3.68], kucuk: [10.8, 13.3], tam: [16.0, 18.3, 21.1, 23.3, 26.1, 28.2] }, BATI = [1.75, 4.9, 7.75, 9.95, 12.7, 14.9, 17.7, 19.9, 22.6, 24.7];
    const uzun = s => { // s = -1 kuzey, +1 güney
      const c = s * C, ci = s * CI, K = s < 0;
      const cz = (p, q, fn) => K ? yuz(p, q, L => fn(L, x => x)) : yuz(q, p, L => fn(L, x => L - x)); // fn(L, köşeden uzaklık -> x)
      cz([A, c], [B1, c], (L, X) => {
        const ts = K ? 4.5 : 2.3, a = Math.min(X(0), X(ts)), b = Math.max(X(0), X(ts)); tas(a, b, 0, H); const p = Math.min(X(ts), X(L)), q = Math.max(X(ts), X(L)); sivaDuvar(p, q); silme(-0.12, L + 0.12);
        DOGU.stone.forEach((d, i) => tam(X(d), { zemin: i == 1 || !K })); DOGU.kucuk.forEach(d => { kucuk(X(d)); levha('kare', ...OL.kare, X(d), 0.95); }); DOGU.tam.forEach((d, i) => tam(X(d), { zemin: i % 2 == 0 }));
        levha('zemin', ...OL.zemin, X(7.2), 0.12); boru(X(5.85)); boru(X(19.6)); boru(X(L - 0.3));
        if (!K) y.ince(() => { for (let i = 0; i < 28; i += 2) tas(Math.min(X(2.3), X(2.72)), Math.max(X(2.3), X(2.72)), i * 0.4, i * 0.4 + 0.4, 0.035); });
      });
      cz([B1, c], [B1, ci], (L, X) => { sivaDuvar(0, L); silme(-0.12, L + 0.12); tam(L / 2, { zemin: true }); });
      cz([B1, ci], [B0, ci], (L, X) => {
        sivaDuvar(0, L); silme(-0.12, L / 2 - 3.0); silme(L / 2 + 3.0, L + 0.12);
        for (const t of [-1, 1]) for (const d of [10.5, 7.7, 5.0]) tam(L / 2 + t * d, { zemin: d != 7.7 });
        for (const d of [-1.95, 0, 1.95]) { levha('tam', 1.72, 3.85, L / 2 + d, 5.05); denizlik(L / 2 + d, 5.05); levha('zemin', ...OL.zemin, L / 2 + d, 0.12); }
        for (const d of [1.0, 9.6, 21.9]) boru(X(d));
      });
      cz([B0, ci], [B0, c], (L, X) => { sivaDuvar(0, L); silme(-0.12, L + 0.12); tam(L / 2, { zemin: true }); });
      cz([B0, c], [-A, c], (L, X) => { sivaDuvar(0, L); silme(-0.12, L + 0.12); BATI.forEach((d, i) => tam(X(L - d), { zemin: i % 2 == 0 })); boru(X(0.3)); boru(X(L - 0.7)); boru(X(13)); });
    };
    uzun(-1); uzun(1);

    // ---------- 4. ARKA (batı) YÜZ ----------
    yuz([-A, -C], [-A, C], L => { sivaDuvar(0, L); silme(-0.12, L + 0.12); [17, 14.2, 11.4, 9.5, 7.3, 5.3, 3.4, 1.1].forEach((d, i) => { for (const t of [-1, 1]) tam(L / 2 + t * d, { zemin: i % 2 == 0 }); }); for (const d of [9.6, 30.5]) boru(d); });

    // ---------- 5. AVLU ----------
    const [w, e, n] = AV; const av = (p, q, k) => yuz(p, q, L => { siva(0, L, 0, H, '#ded6c6'); for (let i = 0; i < k; i++) { const x = L * (i + 0.5) / k; levha('tam', ...OL.tam, x, U); levha('tam', ...OL.tam, x, Z); if (i % 2) levha('zemin', ...OL.zemin, x, 0.12); } });
    av([w, -n], [e, -n], 17); av([e, n], [w, n], 17); av([w, n], [w, -n], 4); av([e, -n], [e, n], 4);
    y.kutu('zemin', e - w, 0.06, 2 * n, { x: (e + w) / 2, z: 0, renk: '#b9b2a4' }); y.kutu('cim', e - w - 7, 0.1, 2 * n - 5, { x: (e + w) / 2, z: 0 });
    for (const [a, h] of [[-17, 6.5], [-3, 7.5], [13, 6]]) y.agac(a, 0, h, 'yaprakli');

    // ---------- 6. SAÇAK VE ÇATI ----------
    const D = [[A, C], [A, PK], [GA, PK], [GA, OG], [OA, OG], [OA, OK], [GA, OK], [GA, -PK], [A, -PK], [A, -C], [B1, -C], [B1, -CI], [B0, -CI], [B0, -C], [-A, -C], [-A, C], [B0, C], [B0, CI], [B1, CI], [B1, C]];
    const IC = [[w, -n], [e, -n], [e, n], [w, n]];
    const kay = (N, d) => N.map((p, i) => { const o = N[(i + N.length - 1) % N.length], s = N[(i + 1) % N.length], nk = (u, v) => { const L = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / L, (v[0] - u[0]) / L]; }, n1 = nk(o, p), n2 = nk(p, s); return [p[0] + (n1[0] + n2[0]) * d, p[1] + (n1[1] + n2[1]) * d]; });
    const sacak = (N, d) => { const S = kay(N, d), S2 = kay(N, d + 0.07), k = N.length, alt = [], alin = [], oluk = []; for (let i = 0; i < k; i++) { const j = (i + 1) % k, a = N[i], b = N[j], p = S[i], q = S[j], p2 = S2[i], q2 = S2[j]; alt.push([[p[0], SA, p[1]], [a[0], SA, a[1]], [b[0], SA, b[1]], [q[0], SA, q[1]]]); alin.push([[p[0], SA, p[1]], [q[0], SA, q[1]], [q[0], SU - 0.17, q[1]], [p[0], SU - 0.17, p[1]]]); oluk.push([[p2[0], SU - 0.17, p2[1]], [q2[0], SU - 0.17, q2[1]], [q2[0], SU, q2[1]], [p2[0], SU, p2[1]]], [[p[0], SU - 0.17, p[1]], [q[0], SU - 0.17, q[1]], [q2[0], SU - 0.17, q2[1]], [p2[0], SU - 0.17, p2[1]]]); } y.yuzler('duz', alt, { renk: SACAK }); y.yuzler('duz', [...alin, ...oluk], { renk: KOYU }); return S2; };
    sacak(D, 1.0); sacak(IC, -0.8 * -1);
    const o = 1.07, g = 0.87, EB = -A - o, ED = GA + o, EK = C + o, MB = -33.5, MD = 30.7, MK = 13.3, iw = w + g, ie = e - g, ik = n - g, Y0 = SU;
    const cati = [];
    const q4 = (...p) => cati.push(p);
    for (const s of [-1, 1]) { // kuzey ve güney kanat: dış ve iç eğim (s'ye göre köşe sırası döner)
      const f = (...p) => cati.push(s > 0 ? p : p.reverse());
      f([EB, Y0, s * EK], [ED, Y0, s * EK], [MD, MH, s * MK], [MB, MH, s * MK]);
      f([iw, Y0, s * ik], [MB, MH, s * MK], [MD, MH, s * MK], [ie, Y0, s * ik]);
      // uzun yüzlerdeki çıkmanın çatısı
      const bw = B0 - o, be = B1 + o, bm = (B0 + B1) / 2, bk = CI + o, rk = MK + 1.9, ry = MH + 0.78, t = (MH - Y0) / (ry - Y0), vE = be + (bm + 4.5 - be) * t, vW = bw + (bm - 4.5 - bw) * t;
      f([bw, Y0, s * bk], [be, Y0, s * bk], [bm + 4.5, ry, s * rk], [bm - 4.5, ry, s * rk]);
      f([be, Y0, s * bk], [be, Y0, s * EK], [vE, MH, s * MK], [bm + 4.5, ry, s * rk]);
      f([bw, Y0, s * EK], [bw, Y0, s * bk], [bm - 4.5, ry, s * rk], [vW, MH, s * MK]);
      f([bm - 4.5, ry, s * rk], [bm + 4.5, ry, s * rk], [vE, MH, s * MK], [vW, MH, s * MK]);
      // ön cephenin yan bölümleri: üç yana eğimli küçük çatı
      const pe = A + o, c0 = PK - o, cm = (c0 + EK) / 2, hh = (EK - c0) / 2, py = Y0 + hh * (MH - Y0) / (EK - MK), pt = (py - Y0) / (MH - Y0), pi = ED + (MD - ED) * pt;
      f([ED, Y0, s * EK], [pe, Y0, s * EK], [pe - hh, py, s * cm], [pi, py, s * cm]);
      f([pe, Y0, s * EK], [pe, Y0, s * c0], [pe - hh, py, s * cm]);
      f([pe, Y0, s * c0], [ED, Y0, s * c0], [pi, py, s * cm], [pe - hh, py, s * cm]);
    }
    q4([ED, Y0, EK], [ED, Y0, -EK], [MD, MH, -MK], [MD, MH, MK]); q4([EB, Y0, -EK], [EB, Y0, EK], [MB, MH, MK], [MB, MH, -MK]);
    q4([ie, Y0, -ik], [ie, Y0, ik], [MD, MH, MK], [MD, MH, -MK]); q4([iw, Y0, ik], [iw, Y0, -ik], [MB, MH, -MK], [MB, MH, MK]);
    { const pe = OA + o, c0 = OK - o, c1 = OG + o, cm = (c0 + c1) / 2, hh = (c1 - c0) / 2, py = Y0 + hh * 0.4, pi = ED + (MD - ED) * (py - Y0) / (MH - Y0);
      q4([ED, Y0, c1], [pe, Y0, c1], [pe - hh, py, cm], [pi, py, cm]); q4([pe, Y0, c1], [pe, Y0, c0], [pe - hh, py, cm]); q4([pe, Y0, c0], [ED, Y0, c0], [pi, py, cm], [pe - hh, py, cm]); }
    y.yuzler('kiremit', cati, { renk: KIREMIT });

    // mahya kiremitleri
    const cubuk = (p, q) => { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), d = b.clone().sub(a), L = d.length(); const g2 = new THREE.BoxGeometry(0.24, 0.16, L), m = new THREE.Matrix4().lookAt(b, a, new THREE.Vector3(0, 1, 0)); g2.applyMatrix4(m); const o2 = a.add(b).multiplyScalar(0.5); g2.translate(o2.x, o2.y + 0.03, o2.z); y.ekle('duz', g2, { renk: '#d9a58c' }); };
    y.ince(() => {
      const KK = [[MB, MH, -MK], [MD, MH, -MK], [MD, MH, MK], [MB, MH, MK]]; KK.forEach((p, i) => cubuk(p, KK[(i + 1) % 4]));
      for (const s of [-1, 1]) {
        cubuk([EB, Y0, s * EK], [MB, MH, s * MK]); cubuk([MD, MH, s * MK], [ED, Y0, s * EK]);
        const bm = (B0 + B1) / 2, rk = MK + 1.9, ry = MH + 0.78; cubuk([bm - 4.5, ry, s * rk], [bm + 4.5, ry, s * rk]); cubuk([B1 + o, Y0, s * (CI + o)], [bm + 4.5, ry, s * rk]); cubuk([B0 - o, Y0, s * (CI + o)], [bm - 4.5, ry, s * rk]);
        const pe = A + o, c0 = PK - o, cm = (c0 + EK) / 2, hh = (EK - c0) / 2, py = Y0 + hh * 0.4; cubuk([pe, Y0, s * EK], [pe - hh, py, s * cm]); cubuk([pe, Y0, s * c0], [pe - hh, py, s * cm]); cubuk([pe - hh, py, s * cm], [33.9, py, s * cm]);
      }
      const pe = OA + o, cm = (OK + OG) / 2, hh = (OG - OK) / 2 + o, py = Y0 + hh * 0.4; for (const t of [-1, 1]) cubuk([pe, Y0, cm + t * hh], [pe - hh, py, cm]); cubuk([pe - hh, py, cm], [34.2, py, cm]);
    });

    // ---------- 7. BACALAR ----------
    const baca = (a, c, b = 0.92, alt = 11.4, ust = 15.0) => {
      y.kutu('duz', b, ust - alt - 0.16, b, { x: a, y: alt, z: c, renk: BACA }); y.kutu('duz', b + 0.18, 0.16, b + 0.18, { x: a, y: ust - 0.16, z: c, renk: BACA, ton: 0.94 });
      y.ince(() => { y.kutu('duz', b + 0.12, 0.1, b + 0.12, { x: a, y: ust - 0.62, z: c, renk: BACA, ton: 0.96 }); for (const [dx, dz, dn] of [[1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, 1, 0], [0, -1, Math.PI]]) for (const t of [-1, 0, 1]) { const q = new THREE.PlaneGeometry(b * 0.2, 0.24); q.translate(t * b * 0.29, ust - 0.33, b / 2 + 0.035); y.it(a, 0, c, dn, () => y.ekle('duz', q, { renk: '#3b332c' })); } });
    };
    for (const c of [-10.05, -5.65, 5.6, 10.1]) baca(GA - 0.45, c, 1.08, 11.6, 15.05);
    for (const a of [31.6, 27, 22.2, 17, 12, -15.4, -20.8, -25.7, -36.8]) baca(a, -C + 0.6); for (const a of [4.8, -7.5]) baca(a, -CI + 0.6);
    for (const a of [29.8, 24.2, 20.8, 15.9, 11.6, -16.8, -21.7, -26.5, -31.6, -36.5]) baca(a, C - 0.6); for (const a of [-9.2, 3.2, 5.6]) baca(a, CI - 0.6);
    for (const c of [-10, -5.6, -2, 4.7, 9.6]) baca(-A + 0.6, c);
    for (const [a, c] of [[-30.2, -5.7], [-30.2, 5.9], [26.9, -3.2], [28, 0.6], [25.9, 8.2], [-11.4, 10.6], [6.5, 10.4]]) baca(a, c, 0.9, 12.6, 15.6);
    y.kutu('duz', 2.1, 5, 2.1, { x: 8.7, y: 12.6, z: 16.2, renk: BACA }); y.yuzler('metal', [[[7.5, 17.6, 17.4], [9.9, 17.6, 17.4], [8.7, 18.5, 16.2]], [[9.9, 17.6, 17.4], [9.9, 17.6, 15], [8.7, 18.5, 16.2]], [[9.9, 17.6, 15], [7.5, 17.6, 15], [8.7, 18.5, 16.2]], [[7.5, 17.6, 15], [7.5, 17.6, 17.4], [8.7, 18.5, 16.2]]], { renk: '#8d9396' });

    // ---------- 8. ÖN ALAN ----------
    // (hemen önünden Tevfikiye Caddesi geçtiği için döşeme dardır; meydanın kendisi oyunun zeminindedir)
    y.kutu('zemin', 5, 0.07, 42.4, { x: A + 0.3, z: 0.6, renk: '#cfc8ba' });
    y.bayrak(A + 2.1, 4.6, 10.2, { don: -Math.PI / 2, boy: 0.95 });
    y.govde('metal', 0.09, 0.05, 10.2, 7, { x: A + 2.1, z: 6.5 }); { const q = new THREE.PlaneGeometry(1.42, 0.95, 4, 1); q.translate(0.72, 0, 0); y.ekle('duz', q, { x: A + 2.1, y: 9.6, z: 6.5, don: -Math.PI / 2, renk: '#e9eef2' }); }

    // cephe ışıkları (saçak altında) ve klimalar
    for (const [a, c] of [[A + 0.8, 16.1], [A + 0.8, -16.1], [GA + 0.8, 7.8], [GA + 0.8, -8], [OA + 0.8, om]]) { y.lamba(a, 11.1, c, '#ffb45e', 2.4); y.ince(() => y.kutu('metal', 0.18, 0.14, 0.42, { x: a, y: 11.12, z: c, renk: '#8b8f92' })); }
    y.lamba(OA - 1.4, 5.6, om, '#ffcf8a', 2.2);
    y.ince(() => { for (const [a, c, h] of [[33.5, -C - 0.2, 7.2], [20.9, -C - 0.2, 7], [18.0, -C - 0.2, 7], [36.7, C + 0.22, 7.2], [22, C + 0.22, 3.4], [-A - 0.22, -8.4, 7]]) { const w2 = Math.abs(a) > A; y.kutu('duz', w2 ? 0.32 : 0.85, 0.58, w2 ? 0.85 : 0.32, { x: a, y: h, z: c, renk: '#e4e4e0' }); } });

    // ---------- 9. ÇARPIŞMA ----------
    const HE = 14.2; y.engel((B0 + B1) / 2, -(CI + AV[2]) / 2, B1 - B0 + 2, CI - AV[2] + 1.6, 15.4); y.engel((B0 + B1) / 2, (CI + AV[2]) / 2, B1 - B0 + 2, CI - AV[2] + 1.6, 15.4);
    for (const s of [-1, 1]) y.engel(0, s * (C + AV[2]) / 2, 2 * A + 2, C - AV[2] + 1.6, HE);
    y.engel((A + AV[1]) / 2, 0, A - AV[1] + 1.6, 2 * C + 2, HE); y.engel((-A + AV[0]) / 2, 0, A + AV[0] + 1.6, 2 * C + 2, HE);
  });
  return y.bitir();
}
