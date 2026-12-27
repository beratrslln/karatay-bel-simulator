// Mevlana Müzesi (Mevlana Dergâhı). Ölçüler metre; x doğu, z güney, y yukarı.
// Taban: OpenStreetMap (veri/referans/mevlana.json). Yükseklik ve çatı düzeni: hava ve yer fotoğraflarının birlikte
// çözülmesi (semazen.net hava fotoğrafları, Commons J22_168/185/187, Havlana, visitkaratay.com 2025), insan boyuyla ölçeklendi.
// Sayılanlar: Kubbe-i Hadra 16 dilim, tek minare ve tek şerefe, hücre kubbeleri batı 12 + köşe 1 + kuzey 6.
import { Yapici, ozelMalzeme, kemerYolu, THREE } from '../ortak.js';

export const OSM = ['w491583514', 'w1028480507', 'w491583515', 'w1028480489', 'w491583511', 'w491583512', 'w491583513', 'w1418686037', 'w1273346558', 'w491583508', 'w491583509', 'w1028480503'];

const PI = Math.PI, SEKIZ = PI / 8, KOS8 = Math.cos(PI / 8);
const RENK = { tas: '#dbcaac', tasPembe: '#cdb193', kasnak: '#b58d6e', acikTas: '#e2d6bb', turbe: '#e0ccaa', moloz: '#b39a7e', kizilMoloz: '#a98a74', turkuaz: '#20a7a8', kursun: '#878e95', koyuKursun: '#666d75', mermer: '#ded7c7', ahsap: '#54301f', turuncuAhsap: '#a4642f', gri: '#9aa19b', yesilTas: '#8d968f' };

// ---------- dokular ----------
const AYET = 'اللّٰهُ لَا إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ';
const cini = () => ozelMalzeme('mevlanaCini', 512, 512, (g, w, h, r) => {
  const n = 16, s = w / n;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 212 + r() * 26; g.fillStyle = `rgb(${v - 6 + r() * 10},${v},${v - 3 + r() * 6})`; g.fillRect(i * s + 1.1, j * s + 1.1, s - 2.2, s - 2.2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(i * s + 3, j * s + 3, s * 0.55, s * 0.2); }
}, { olcek: 3.2, puruz: 0.24, metal: 0.05, aydinlatma: 0.75 });

// kesme taş: çoğu açık krem, arada koyu kahve ve gri bloklar (fotoğraflardaki yamalı örgü)
const tasOrgu = () => ozelMalzeme('mevlanaTas', 512, 512, (g, w, h, r) => {
  const n = 14, sh = h / n; g.fillStyle = '#c2b7a5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const bas = -r() * 60; for (let x = bas; x < w;) { let b = 38 + r() * 58; if (x + b > w - 30) b = w - x + (bas < 0 ? 0 : 1); const t = r(), v = 226 + r() * 24; g.fillStyle = t < 0.1 ? `rgb(${v - 30},${v - 42},${v - 52})` : t < 0.24 ? `rgb(${v - 24},${v - 26},${v - 26})` : t < 0.42 ? `rgb(${v},${v - 9},${v - 18})` : `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x + 0.8, i * sh + 0.8, b - 1.4, sh - 1.4); x += b; } }
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,44,28,${0.1 * r()})` : `rgba(255,255,255,${0.12 * r()})`; const b = 1 + r() * 3; g.fillRect(r() * w, r() * h, b, b); }
}, { olcek: 5, puruz: 0.92, aydinlatma: 0.62, tohum: 41 });
// kurşun örtü: sık dikey kenet çizgileri, belirsiz yatay ek
const kursunOrtu = () => ozelMalzeme('mevlanaKursun', 512, 512, (g, w, h, r) => {
  const n = 8, s = w / n; g.fillStyle = '#e4e4e2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const v = 214 + r() * 26; g.fillStyle = `rgba(${v},${v},${v - 2},.8)`; g.fillRect(i * s, j * h / 3 + (i % 2) * 40, s, h / 3); }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(38,42,48,.5)'; g.fillRect(i * s, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(i * s + 5, 0, 4, h); g.fillStyle = 'rgba(40,44,50,.13)'; g.fillRect(i * s, ((i % 2) * 0.5 + 0.25) * h, s, 2); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? `rgba(40,44,50,${0.08 * r()})` : `rgba(255,255,255,${0.1 * r()})`; g.fillRect(r() * w, r() * h, 2 + r() * 3, 4 + r() * 16); }
}, { olcek: 4, puruz: 0.62, metal: 0.12, aydinlatma: 0.5, tohum: 43 });

// tek dokuda birkaç desen; bölge: [sol, üst, sağ, alt] piksel (1024 x 1024)
const BOLGE = { kusak: [0, 2, 1024, 126], minareBant: [0, 132, 1024, 188], korkuluk: [0, 196, 1024, 252], kafes: [4, 260, 252, 636], perde: [260, 260, 508, 636], demir: [516, 260, 764, 636], levha: [772, 260, 1020, 340], kapi: [772, 348, 1020, 764], su: [4, 648, 252, 764], cinili: [260, 648, 764, 764] };
const desen = () => ozelMalzeme('mevlanaDesen', 1024, 1024, (g, W, H, r) => {
  g.fillStyle = '#d9cbb0'; g.fillRect(0, 0, W, H);
  // Kubbe-i Hadra yazı kuşağı: lacivert üstüne beyaz
  g.fillStyle = '#1d2a5e'; g.fillRect(0, 0, W, 128); g.fillStyle = '#2aa79f'; g.fillRect(0, 0, W, 17); g.fillStyle = '#eef1ee'; g.fillRect(0, 17, W, 5); g.fillRect(0, 119, W, 5);
  g.fillStyle = '#f4f5f0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = '700 70px "Traditional Arabic", "Times New Roman", serif'; g.fillText(AYET, W / 2, 68, W - 14);
  // minare petek kuşağı
  g.fillStyle = '#1f9d98'; g.fillRect(0, 128, W, 64); g.fillStyle = '#e9e2cd'; g.fillRect(0, 128, W, 6); g.fillRect(0, 186, W, 6);
  for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 64 + 12, 186); g.lineTo(i * 64 + 12, 158); g.quadraticCurveTo(i * 64 + 14, 142, i * 64 + 32, 138); g.quadraticCurveTo(i * 64 + 50, 142, i * 64 + 52, 158); g.lineTo(i * 64 + 52, 186); g.fillStyle = '#e4dcc4'; g.fill(); g.fillStyle = '#16706f'; g.fillRect(i * 64 + 22, 156, 20, 30); }
  // şerefe korkuluğu: açık taşta turkuaz geometrik oyma
  g.fillStyle = '#d5c7a8'; g.fillRect(0, 192, W, 64); g.strokeStyle = '#4f9f99'; g.lineWidth = 4;
  for (let i = 0; i < 32; i++) { g.strokeRect(i * 32 + 4, 202, 24, 44); g.beginPath(); g.moveTo(i * 32 + 4, 202); g.lineTo(i * 32 + 28, 246); g.moveTo(i * 32 + 28, 202); g.lineTo(i * 32 + 4, 246); g.stroke(); }
  // alçı kafes pencere: koyu zeminde altıgen delikli açık levha
  g.fillStyle = '#cfc5b0'; g.fillRect(0, 256, 256, 384); g.fillStyle = '#2b3036';
  for (let j = 0; j < 17; j++) for (let i = 0; i < 9; i++) { const x = 14 + i * 29 + (j % 2) * 14.5, y = 270 + j * 22.6; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.sin(k * PI / 3) * 10.6, y + Math.cos(k * PI / 3) * 10.6); g.fill(); }
  // türbe girişinin ahşap kafesi: üçgen bölmeli, ince örgülü
  g.fillStyle = '#4a2420'; g.fillRect(256, 256, 256, 384); g.strokeStyle = 'rgba(16,6,6,.75)'; g.lineWidth = 2;
  for (let i = -384; i < 256; i += 9) { g.beginPath(); g.moveTo(256 + Math.max(0, i), 256 + Math.max(0, -i)); g.lineTo(256 + Math.min(256, i + 384), 256 + Math.min(384, 256 - i)); g.stroke(); g.beginPath(); g.moveTo(512 - Math.max(0, i), 256 + Math.max(0, -i)); g.lineTo(512 - Math.min(256, i + 384), 256 + Math.min(384, 256 - i)); g.stroke(); }
  g.strokeStyle = '#7d4a3d'; g.lineWidth = 6; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = 256 + i * 85, y = 256 + j * 96; g.strokeRect(x, y, 85, 96); g.beginPath(); g.moveTo(x, y + 96); g.lineTo(x + 42, y); g.lineTo(x + 85, y + 96); g.stroke(); }
  // demir parmaklıklı pencere
  g.fillStyle = '#20262c'; g.fillRect(512, 256, 256, 384); g.fillStyle = '#7d3f26'; g.fillRect(512, 256, 256, 14); g.fillRect(512, 626, 256, 14); g.fillRect(512, 256, 14, 384); g.fillRect(754, 256, 14, 384); g.fillRect(634, 256, 12, 384); g.fillRect(512, 436, 256, 10);
  g.fillStyle = '#0d0f12'; for (let i = 1; i < 7; i++) g.fillRect(512 + i * 36, 256, 5, 384); for (let j = 1; j < 9; j++) g.fillRect(512, 256 + j * 42, 256, 5);
  // giriş levhası
  g.fillStyle = '#5e3a22'; g.fillRect(768, 256, 256, 88); g.fillStyle = '#15181c'; g.fillRect(778, 266, 236, 68); g.fillStyle = '#d9b45a'; g.font = '700 50px "Traditional Arabic", "Times New Roman", serif'; g.fillText('يا حضرت مولانا', 896, 298, 220);
  // oyma ahşap kapı
  g.fillStyle = '#6b3a26'; g.fillRect(768, 344, 256, 424); g.fillStyle = 'rgba(20,8,4,.8)'; g.fillRect(893, 344, 6, 424);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const x = 776 + i * 62 + (i > 1 ? 4 : 0), y = 352 + j * 59; g.fillStyle = 'rgba(24,10,5,.65)'; g.fillRect(x, y, 54, 50); g.fillStyle = '#80492f'; g.fillRect(x + 5, y + 5, 44, 40); g.fillStyle = '#955a3b'; g.fillRect(x + 14, y + 13, 26, 24); }
  // su
  g.fillStyle = '#4f7f88'; g.fillRect(0, 640, 256, 128); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(210,235,235,${0.05 + r() * 0.12})`; g.fillRect(r() * 250, 644 + r() * 118, 8 + r() * 40, 1.5); }
  // çinili alınlık
  g.fillStyle = '#1b7f86'; g.fillRect(256, 640, 512, 128); for (let i = 0; i < 60; i++) { g.fillStyle = ['#e8efe9', '#24407f', '#35b1a6'][i % 3]; g.beginPath(); g.arc(262 + r() * 500, 646 + r() * 116, 3 + r() * 9, 0, 7); g.fill(); }
}, { puruz: 0.7, aydinlatma: 0.55 });

export function kur() {
  const y = new Yapici(1273);
  const CINI = cini(), DESEN = desen(), TAS = tasOrgu(), KURSUN = kursunOrtu(), r = y.r;

  // ---------- küçük yardımcılar ----------
  const bol = (b, u, v) => { const [x0, u0, x1, u1] = BOLGE[b]; return [(x0 + (x1 - x0) * u) / 1024, 1 - (u1 + (u0 - u1) * v) / 1024]; };
  /** Desenli kemerli levha, +z'ye bakar */
  const levha = (b, gen, yuk, tip, o = {}) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(kemerYolu({ gen, yuk, tip }, 0).getPoints(6)), 6), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, ...bol(b, p.getX(i) / gen + 0.5, p.getY(i) / yuk));
    y.ekle(DESEN, g, { uv: 'aynen', ...o });
  };
  /** Dönel desen kuşağı; dilim > 0 ise Kubbe-i Hadra dilimlerini izler */
  const kusak = (b, rr, y0, y1, n, tekrar, o = {}) => {
    const pk = [], uv = [], ix = [], d = o.derinlik || 0, alt = o.alt || 1;
    for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) {
      const a = i / n * PI * 2 + (o.aci0 || 0), s = Math.abs(((i / alt) % 1) - 0.5) * 2, R = rr * (1 - d + d * Math.sqrt(Math.max(0, 1 - s * s)));
      pk.push(Math.sin(a) * R, j ? y1 : y0, Math.cos(a) * R); const q = bol(b, 0, j); uv.push(i / n * tekrar, q[1]);
    }
    for (let i = 0; i < n; i++) ix.push(i, i + 1, i + n + 2, i, i + n + 2, i + n + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pk, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    y.ekle(DESEN, g, { uv: 'aynen', x: o.x, z: o.z });
  };
  /** Eğik çatı yüzü: köşe sırası ne olursa olsun yukarı bakar */
  const egik = (mal, k, o = {}) => {
    const [a, b, c] = k, ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    y.yuzler(mal, [ny < 0 ? [...k].reverse() : k], o);
  };
  /** Cephe: yon G, D, K, B; konum duvar yüzünün x ya da z'si. fn'e dünya koordinatını duvar boyuna çeviren işlev gelir. */
  const cephe = (yon, konum, fn) => {
    const s = { G: [0, 0, konum, 0, 1], D: [konum, 0, 0, PI / 2, -1], K: [0, 0, konum, PI, -1], B: [konum, 0, 0, -PI / 2, 1] }[yon];
    y.it(s[0], s[1], s[2], s[3], () => fn(v => v * s[4]));
  };
  const cerceve = (gen, yuk, tip, kal, o = {}) => {
    const s = new THREE.Shape(kemerYolu({ gen: gen + 2 * kal, yuk: yuk + kal, tip }, 0).getPoints(5)); s.holes.push(kemerYolu({ gen, yuk, tip }, 0.001));
    y.ekle(o.mal || 'duz', new THREE.ExtrudeGeometry(s, { depth: o.cik || 0.09, bevelEnabled: false, curveSegments: 5 }), { renk: RENK.mermer, ...o });
  };
  /** Sivri kemerli alçı kafes pencere */
  const kafesli = (x, yy, gen, yuk, o = {}) => { levha('kafes', gen, yuk, 'sivri', { x, y: yy, z: 0.05 }); y.ince(() => cerceve(gen, yuk, 'sivri', 0.16, { x, y: yy, renk: o.renk || '#d2bd97' })); };
  /** Mermer söveli, demir parmaklıklı pencere; kemer: üstte kör kemer */
  const demirli = (x, yy, gen, yuk, o = {}) => {
    levha('demir', gen, yuk, 'duz', { x, y: yy, z: 0.05 });
    y.ince(() => {
      for (const s of [-1, 1]) y.kutu('duz', 0.16, yuk + 0.32, 0.12, { x: x + s * (gen / 2 + 0.08), y: yy - 0.16, z: 0.05, renk: RENK.mermer });
      y.kutu('duz', gen, 0.16, 0.12, { x, y: yy + yuk, z: 0.05, renk: RENK.mermer }); y.kutu('duz', gen, 0.16, 0.12, { x, y: yy - 0.16, z: 0.05, renk: RENK.mermer });
      if (o.kemer) { y.kemerLevha(TAS, { gen: gen + 0.3, yuk: o.kemer, tip: 'sivri', x, y: yy + yuk + 0.2 }, { z: 0.02, renk: o.dolgu || '#c9ae88' }); cerceve(gen + 0.3, o.kemer, 'sivri', 0.22, { x, y: yy + yuk + 0.2, cik: 0.07, renk: o.kemerRenk || '#dccdae', mal: TAS }); }
    });
  };
  const sekizgen = (cx, cz, duzR, y0, yuk, mal, o = {}) => y.govde(mal, (o.alt || duzR) / KOS8, duzR / KOS8, yuk, 8, { x: cx, y: y0, z: cz, aci0: SEKIZ, ...o });
  const tasTepelik = (x, yy, z, b = 1, renk = '#ddd0b2') => y.donel('duz', [[0.2 * b, 0], [0.1 * b, 0.1 * b], [0.2 * b, 0.28 * b], [0.07 * b, 0.42 * b], [0.12 * b, 0.54 * b], [0, 0.72 * b]], 6, { x, y: yy, z, renk });
  /** Büyük kubbelerin gri, boncuklu alemi */
  const griAlem = (x, yy, z, h) => { y.donel('duz', [[0.13, 0], [0.24, 0.12], [0.07, 0.24], [0.2, 0.37], [0.06, 0.48], [0.15, 0.58], [0.05, 0.68], [0.04, 0.78]].map(([a, b]) => [a, b * h]), 8, { x, y: yy, z, renk: '#b5b4ad' }); const t = new THREE.TorusGeometry(h * 0.09, 0.03, 4, 10); t.translate(0, h * 0.87, 0); y.ekle('duz', t, { x, y: yy, z, renk: '#b5b4ad' }); };
  /** Gece yanan ince ışık halkası (kubbe eteklerindeki LED) */
  const isikHalka = (x, yy, z, rr, n, aci0 = 0) => y.govde('cam', rr, rr, 0.07, n, { x, y: yy, z, aci0, acik: true, renk: '#fff4d6', duz: false });
  /** Kurşun kubbe: tabanda küçük saçak, tepede taş ya da altın alem */
  const kursunKubbe = (x, yy, z, rr, h, n, o = {}) => {
    y.govde(KURSUN, rr + 0.14, rr + 0.05, 0.14, n, { x, y: yy - 0.05, z, renk: RENK.koyuKursun, duz: false });
    y.kubbe(KURSUN, rr, h, n, { x, y: yy + 0.05, z, halka: o.halka || 6, renk: o.renk || RENK.kursun });
    if (rr > 1.7) isikHalka(x, yy - 0.02, z, rr + 0.16, n);
    if (o.alem) y.alem(o.alem, { x, y: yy + h, z }); else if (o.tepelik !== 0) tasTepelik(x, yy + h, z, o.tepelik || 1);
  };
  const levhaCati = (nok, y0, y1, o = {}) => y.prizma(KURSUN, nok, y0, y1, { renk: RENK.kursun, ...o });
  const dik = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const kutu2 = (mal, x0, z0, x1, z1, y0, y1, o = {}) => y.kutu(mal, x1 - x0, y1 - y0, z1 - z0, { x: (x0 + x1) / 2, y: y0, z: (z0 + z1) / 2, ...o });

  // ---------- zemin ----------
  y.prizma('zemin', [[-56.6, -26.2], [-53.4, -38.4], [-24, -38.6], [28.2, -34], [32, 24], [30.5, 32.4], [-16.6, 41.4], [-30.2, 43.4], [-49, 43.4], [-57.2, 31]], 0, 0.07, { renk: RENK.yesilTas });
  const cim = (n, h = 0.16) => y.prizma('cim', n, 0, h, { renk: '#66863f' });
  cim([[-35.8, -35.2], [-25.8, -35.3], [-25.7, -26.4], [-29.7, -26.4]]); cim([[-49.5, -34.6], [-45.7, -34.6], [-45.7, -26.2], [-49.5, -26.2]]); cim([[-42.9, -34.6], [-37.1, -34.7], [-32.1, -26.4], [-42.9, -26.4]]);
  cim([[-18.8, -37.1], [12.1, -47], [32.9, -32.9], [36.9, -34.1], [50.6, -27.1], [51.1, -24.7], [48.2, -23.8], [36, -31.8], [28.9, -29.4], [28.7, -32.7], [-18.8, -36.5]]);
  cim([[42.7, 25.8], [66.2, 18.9], [55.9, -15], [39.5, 16.3]]); 

  // ================= ANA YAPI =================
  // mescit ve semahane: yüksek kütle, geri çekik kurşun bant, sekizgen kasnaklar
  kutu2(TAS, -14.6, -15.8, 14.6, 2, 0, 11.15, { renk: RENK.tas, golge: 0.12 });
  kutu2('duz', -14.8, -16, 14.8, 2.2, 11.15, 11.32, { renk: '#b9a88a' });
  kutu2(KURSUN, -14.1, -15.3, 14.1, 1.5, 11.32, 12.55, { renk: RENK.koyuKursun });
  for (const [cx, rr, tepe] of [[-7.75, 6.45, 19.2], [7.05, 6.3, 18.75]]) {
    const cz = -5, a = 6.75;
    sekizgen(cx, cz, a, 11.32, 3.45, TAS, { renk: RENK.kasnak });
    for (const k of [12.75, 13.45, 14.15]) sekizgen(cx, cz, a + 0.02, k, 0.17, TAS, { renk: '#cfb394', acik: true });
    sekizgen(cx, cz, a + 0.24, 14.77, 0.2, 'duz', { renk: '#a08c72', alt: a + 0.05 });
    y.govde(KURSUN, (a + 0.3) / KOS8, rr, 0.3, 8, { x: cx, y: 14.97, z: cz, aci0: SEKIZ, renk: RENK.koyuKursun });
    y.kubbe(KURSUN, rr, tepe - 15.15, 40, { x: cx, y: 15.15, z: cz, halka: 9, renk: RENK.kursun });
    griAlem(cx, tepe - 0.05, cz, 1.7);
    for (let i = 0; i < 8; i++) y.it(cx, 0, cz, i * PI / 4, () => { levha('kafes', 0.95, 1.5, 'sivri', { y: 12.8, z: a + 0.07 }); y.ince(() => cerceve(0.95, 1.5, 'sivri', 0.2, { y: 12.8, z: a, renk: '#d9c8a6', cik: 0.11 })); });
    for (let i = 0; i < 8; i++) { const t = i * PI / 4; y.lamba(cx + Math.sin(t) * 6.9, 15.2, cz + Math.cos(t) * 6.9, '#fff1cf', 1.2); } isikHalka(cx, 15.0, cz, (a + 0.32) / KOS8, 8, SEKIZ);
  }
  // doğu ve kuzey mahfilleri: tek eğimli kurşun çatı
  y.prizma(TAS, [[14.5, -1.1], [22.25, -1.1], [22.25, -21], [3.2, -21], [3.2, -15.7], [14.5, -15.7]], 0, 7.05, { renk: RENK.tas, golge: 0.12 });
  y.prizma('duz', [[14.5, -0.95], [22.45, -0.95], [22.45, -21.2], [3.05, -21.2], [3.05, -15.7], [14.5, -15.7]], 7.05, 7.2, { renk: '#a7977c' });
  { const s = [22.65, 7.2, -0.85], k = [22.65, 7.2, -21.4], b = [2.95, 7.2, -21.4], i1 = [14.55, 9.3, -0.85], i2 = [14.55, 9.3, -15.75], i3 = [2.95, 9.3, -15.75], C = { renk: RENK.kursun };
    egik(KURSUN, [s, k, i2, i1], C); egik(KURSUN, [k, b, i3, i2], C);
    y.yuzler(TAS, [[[14.55, 7.2, -0.98], [22.5, 7.2, -0.98], [14.55, 9.25, -0.98]], [[3.08, 7.2, -21], [3.08, 7.2, -15.75], [3.08, 9.2, -15.75]]], { renk: RENK.tas }); }
  cephe('D', 22.25, p => { for (const z of [-5.4, -12.05]) { demirli(p(z), 4.15, 1.25, 1.75); demirli(p(z), 0.95, 1.2, 1.6); } demirli(p(-2.3), 0.95, 0.8, 1.6); });
    cephe('K', -21, p => { demirli(p(11.5), 4.1, 1.3, 2.1); demirli(p(11.5), 1, 1.2, 1.9); demirli(p(5.2), 4.1, 1.2, 2.1); demirli(p(4.6), 1, 1, 1.9); levha('kapi', 1.1, 2.5, 'duz', { x: p(6.9), y: 0.2, z: 0.08 }); y.ince(() => cerceve(1.1, 2.5, 'duz', 0.22, { x: p(6.9), y: 0.2, z: 0.03 })); });
  // kuzeydeki eğri sırtlı payanda
  { const pr = [[-15.6, 0], [-15.6, 9.9], [-17.4, 9.35], [-19.1, 8.15], [-20.4, 6.5], [-21.3, 4.6], [-22.15, 0]], g = new THREE.ExtrudeGeometry(new THREE.Shape(pr.map(a => new THREE.Vector2(a[0], a[1]))), { depth: 3.9, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(3.2, 0, 0);
    y.ekle(TAS, g, { renk: RENK.acikTas, golge: 0.15 });
    for (let i = 1; i < 5; i++) { const [a, b] = [pr[i], pr[i + 1]], d = 0.12; egik(KURSUN, [[-0.85, a[1] + d, a[0]], [3.35, a[1] + d, a[0]], [3.35, b[1] + d, b[0] - 0.08], [-0.85, b[1] + d, b[0] - 0.08]], { renk: RENK.koyuKursun }); } }
  // mescidin kuzey duvarı
  cephe('K', -15.8, p => { for (const x of [-3.2, -9.2]) kafesli(p(x), 5, 1.3, 2.4); demirli(p(-3.6), 1.1, 1.2, 1.9, { kemer: 0.9 }); levha('kapi', 1.4, 2.7, 'yuvarlak', { x: p(-9.2), y: 0.2, z: 0.07 }); y.ince(() => cerceve(1.4, 2.7, 'yuvarlak', 0.35, { x: p(-9.2), y: 0.2, z: 0.02 })); demirli(p(-12.9), 1.1, 1, 1.9); });

  // huzur bölümü: dört kubbe, fener kubbesi
  kutu2(TAS, -12.2, 2, 7, 17, 0, 8.85, { renk: RENK.tas, golge: 0.12 });
  kutu2(KURSUN, -12.4, 2, 7, 17.2, 8.85, 9.05, { renk: RENK.koyuKursun });
  for (const [cx, cz] of [[-3.1, 12.9], [-9.4, 12.9], [-9.4, 6.1], [-3.1, 6.1]]) { sekizgen(cx, cz, 2.95, 9.05, 1.2, TAS, { renk: RENK.tasPembe }); kursunKubbe(cx, 10.25, cz, 2.8, 1.75, 24, { tepelik: 1.1 }); }
  sekizgen(4, 5.4, 2.75, 9.05, 1.3, TAS, { renk: RENK.tasPembe }); kursunKubbe(4, 10.35, 5.4, 2.7, 1.7, 24, { tepelik: 0 });
  sekizgen(4, 5.4, 1.02, 11.7, 1.45, TAS, { renk: RENK.kasnak }); kursunKubbe(4, 13.15, 5.4, 1.12, 0.75, 14, { tepelik: 0.9, halka: 4 });
  y.ince(() => { for (let i = 0; i < 8; i++) y.it(4, 0, 5.4, i * PI / 4, () => levha('kafes', 0.45, 0.8, 'sivri', { y: 12.1, z: 1.05 })); });
  cephe('B', -12.2, p => { kafesli(p(12.6), 5.3, 1.5, 2.6); demirli(p(12.6), 1.2, 1.3, 1.9); levha('cinili', 1.7, 1, 'sivri', { x: p(12.6), y: 3.35, z: 0.06 }); y.ince(() => cerceve(1.7, 1, 'sivri', 0.28, { x: p(12.6), y: 3.35, renk: '#b97c62', mal: TAS })); });
  cephe('G', 17, p => { kafesli(p(-9.2), 5.2, 1.2, 2.2); kafesli(p(-3.4), 6.4, 1.1, 1.9); });

  // güneydoğu kanadı: iki kubbeli
  y.prizma(TAS, [[5, 19.3], [15.3, 19.5], [15.3, 1.9], [7, 1.9], [7, 17], [5, 17]], 0, 8.95, { renk: RENK.tas, golge: 0.12 });
  levhaCati([[4.8, 19.55], [15.5, 19.7], [15.5, 1.9], [6.6, 1.9], [6.6, 16.8], [4.8, 16.8]], 8.95, 9.15, { renk: RENK.koyuKursun });
  for (const [cz, tepe] of [[13.4, 12.45], [5.6, 12.35]]) { sekizgen(11.4, cz, 3.65, 9.15, 1.25, TAS, { renk: RENK.tasPembe }); kursunKubbe(11.4, 10.4, cz, 3.5, tepe - 10.4, 28, { tepelik: 1.2, halka: 7 }); }
  cephe('G', 19.45, p => { kafesli(p(11.2), 5.3, 1.45, 2.5); demirli(p(11.2), 1.15, 1.35, 1.8, { kemer: 1.3 }); });
  cephe('D', 15.3, p => { kafesli(p(13.6), 4.8, 1.3, 2.4); demirli(p(13.6), 1.1, 1.3, 1.8, { kemer: 1.2 }); kafesli(p(9), 4.8, 1.2, 2.3); });
  kutu2(TAS, 15.2, -1.1, 18.7, 6.6, 0, 5.4, { renk: RENK.tas, golge: 0.12 });
  egik(KURSUN, [[15.3, 8, 6.8], [18.95, 5.45, 6.8], [18.95, 5.45, -1.1], [15.3, 8, -1.1]], { renk: RENK.kursun });
  y.yuzler(TAS, [[[15.25, 5.4, 6.6], [18.7, 5.4, 6.6], [15.25, 7.9, 6.6]]], { renk: RENK.tas });
  cephe('D', 18.7, p => { for (const z of [4.4, 1]) demirli(p(z), 1.1, 1.2, 1.8, { kemer: 1.1 }); });

  // Çelebi dairesi: güneye eğimli kurşun çatı, ahşap direkli bölüm ve taş bölüm
  y.prizma(TAS, [[-7, 17], [5, 17], [5.1, 22.15], [-7, 22.3]], 0, 1, { renk: RENK.acikTas });
  kutu2('duz', -6.9, 17, 1.2, 20.4, 1, 4.6, { renk: '#d8c9ab' });
  y.prizma(TAS, [[1.1, 17], [5, 17], [5.1, 22.15], [1.1, 22.2]], 1, 4.45, { renk: RENK.acikTas });
  egik(KURSUN, [[-7.7, 6.6, 17.05], [1.1, 6.6, 17.05], [1.1, 4.15, 22.9], [-7.7, 4.15, 23]], { renk: RENK.kursun });
  egik('ahsap', [[-7.7, 6.45, 17.05], [1.1, 6.45, 17.05], [1.1, 4, 22.88], [-7.7, 4, 22.98]], { renk: RENK.ahsap });
  egik(KURSUN, [[0.95, 7.7, 18.4], [5.35, 7.7, 18.4], [5.35, 4.45, 22.7], [0.95, 4.45, 22.75]], { renk: '#959ca2' });
  y.yuzler(TAS, [[[5.1, 4.4, 22.15], [5.1, 4.4, 17], [5.1, 7.6, 18.4]], [[1.12, 4.4, 17], [1.12, 4.4, 22.2], [1.12, 7.6, 18.4]]], { renk: RENK.acikTas });
  kutu2('ahsap', -7.7, 22.75, 1.1, 22.98, 3.85, 4.15, { renk: RENK.ahsap });
  y.ince(() => {
    for (let i = 0; i < 5; i++) { y.govde('duz', 0.13, 0.12, 2.9, 8, { x: -6.6 + i * 1.88, y: 1, z: 21.9, renk: RENK.mermer }); y.kutu('ahsap', 0.3, 0.16, 0.3, { x: -6.6 + i * 1.88, y: 3.88, z: 21.9, renk: RENK.ahsap }); }
    cephe('G', 20.4, p => { for (let i = 0; i < 4; i++) levha('demir', 1.45, 2.3, 'duz', { x: p(-5.65 + i * 1.88), y: 1.5, z: 0.05 }); });
    cephe('G', 22.2, p => demirli(p(3.1), 1.5, 1.1, 1.6));
  });

  // ---------- Kubbe-i Hadra ----------
  // Oranlar dört fotoğrafın ortalaması: külah yüksekliği / çapı 0,92; gövde (saçaktan alt silmeye) / çapı 0,79; alem / çap 0,38
  const KX = 2.75, KZ = 14.6, on = PI / 16;
  kutu2(TAS, KX - 4, KZ - 3.9, KX + 4, KZ + 3.85, 0, 9.95, { renk: '#b8977c', golge: 0.1 });
  kutu2('duz', KX - 4.2, KZ - 4.1, KX + 4.2, KZ + 4.05, 9.95, 10.12, { renk: '#c6b292' });
  cephe('G', KZ + 3.85, p => { kafesli(p(KX), 6.7, 1.3, 2.3, { renk: '#cdb596' }); });
  { // kare tabandan onaltıgene üçgen yüzlü kurşun geçiş
    const A = [], U = []; for (let i = 0; i < 16; i++) { const a = i * PI / 8, s = Math.sin(a), c = Math.cos(a), k = 4.2 / Math.max(Math.abs(s), Math.abs(c)), b = a + on; A.push([KX + s * k, 10.12, KZ + c * k]); U.push([KX + Math.sin(b) * 3.8, 12.62, KZ + Math.cos(b) * 3.8]); }
    for (let i = 0; i < 16; i++) { const j = (i + 1) % 16; y.yuzler(KURSUN, [[A[i], A[j], U[i]]], { renk: '#888d91' }); y.yuzler(KURSUN, [[U[i], A[j], U[j]]], { renk: '#6d7378' }); }
  }
  y.it(KX, 0, KZ, 0, () => {
    const o = { aci0: on, alt: 7, renk: RENK.turkuaz }, silme = (rr, yy, h) => y.govde('duz', rr, rr, h, 16, { y: yy, aci0: on, renk: '#beb7a6' });
    silme(3.84, 12.6, 0.12); y.govde(CINI, 3.76, 3.76, 1.5, 16, { y: 12.72, aci0: on, renk: '#1b9ea0' }); silme(3.82, 14.18, 0.14); isikHalka(0, 14.25, 0, 3.86, 16, on);
    y.dilimli(CINI, [[3.6, 14.3], [3.6, 18.62]], 16, 0.085, o);
    kusak('kusak', 3.63, 18.6, 19.65, 112, 4, { aci0: on, derinlik: 0.085, alt: 7 });
    y.dilimli('duz', [[3.6, 19.62], [3.76, 19.7], [3.78, 19.88], [3.55, 19.95]], 16, 0.07, { aci0: on, alt: 5, renk: '#a39b88' });
    y.dilimli(CINI, [[3.73, 19.88], [3.6, 20.14], [2.4, 22.3], [1.2, 24.5], [0.17, 26.65]], 16, 0.1, o);
    y.donel('altin', [[0.27, 26.5], [0.36, 26.66], [0.16, 26.92], [0.11, 27.1], [0.29, 27.3], [0.32, 27.48], [0.25, 27.66], [0.09, 27.8], [0.23, 27.98], [0.25, 28.12], [0.19, 28.27], [0.07, 28.4], [0.17, 28.54], [0.18, 28.66], [0.07, 28.8], [0.05, 28.94], [0.13, 29.14], [0.12, 29.36], [0.04, 29.5]], 12);
    for (let i = 0; i < 4; i++) y.lamba(Math.sin(i * PI / 2) * 4.6, 12.4, Math.cos(i * PI / 2) * 4.6, '#c8ffe9', 3);
  });

  // ---------- minare ----------
  y.it(-15.1, 0, 1.9, 0, () => {
    const M = '#dac8ab', b = (r0, r1, a, c, n = 20, renk = M, mal = TAS) => y.govde(mal, r0, r1, c - a, n, { y: a, renk, duz: false });
    y.govde(TAS, 1.75, 1.6, 2.6, 8, { y: 7.6, renk: M, aci0: SEKIZ }); y.govde(TAS, 1.6, 1.24, 0.9, 8, { y: 10.2, renk: M, aci0: SEKIZ });
    b(1.24, 1.17, 11.1, 24.1); b(1.21, 1.21, 24.1, 24.45, 20, RENK.turkuaz, CINI);
    [[1.22, 1.36], [1.3, 1.5], [1.42, 1.62], [1.56, 1.8]].forEach(([p, q], i) => b(p, q, 24.45 + i * 0.36, 24.81 + i * 0.36));
    b(1.84, 1.84, 25.88, 26.05); kusak('korkuluk', 1.8, 26.05, 26.86, 24, 1); b(1.86, 1.86, 26.86, 26.98); b(1.7, 1.7, 26.3, 26.95, 20);
    b(1.0, 0.98, 26, 31.05, 18); b(1.03, 1.03, 29.75, 29.95, 18, RENK.turkuaz, CINI); kusak('minareBant', 1.02, 30.05, 30.95, 24, 1); b(1.12, 1.14, 30.98, 31.12, 18, RENK.koyuKursun, KURSUN);
    y.donel(KURSUN, [[1.14, 31.1], [1.0, 31.7], [0.55, 33.5], [0.1, 35.35]], 18, { renk: '#565b62' });
    y.donel('duz', [[0.12, 35.3], [0.16, 35.5], [0.06, 35.7], [0.15, 35.9], [0.06, 36.1], [0.12, 36.3], [0.02, 36.9]], 8, { renk: '#cfc4a4' });
    y.ince(() => levha('demir', 0.6, 1.6, 'yuvarlak', { y: 26.9, z: 1.0 }));
    for (let i = 0; i < 4; i++) y.lamba(Math.sin(i * PI / 2) * 1.6, 27.1, Math.cos(i * PI / 2) * 1.6, '#fff1cf', 2);
  });

  // ---------- son cemaat yeri ve türbe girişi ----------
  y.prizma('duz', [[-22.6, -15.2], [-12.2, -15.4], [-12.2, 9], [-22.6, 9.1]], 0, 0.45, { renk: '#cfcbbf' });
  kutu2(TAS, -16.4, 2, -12.1, 9, 0, 7.6, { renk: RENK.tas });
  const SUTUN = [-13.75, -8.05, -2.35, 3.35, 9.05], KUB = [-10.9, -5.2, 0.5, 6.2], SX = -20.6;
  y.it(SX, 2.95, -2.35, -PI / 2, () => y.acikliDuvar(TAS, 22.8, 4, 0.7, KUB.map(z => ({ x: z + 2.35, y: 0, gen: 4.9, yuk: 2.7, tip: 'sivri' })), { renk: RENK.acikTas, kavis: 7 }));
  kutu2(TAS, -20.95, -15.4, -14.6, -13.4, 0, 6.95, { renk: RENK.tas, golge: 0.12 }); kutu2(TAS, -20.95, 8.7, -12.2, 9.25, 0, 6.95, { renk: RENK.tas, golge: 0.12 });
  SUTUN.slice(1, 4).forEach(z => { y.govde('duz', 0.3, 0.26, 2.1, 12, { x: SX, y: 0.45, z, renk: RENK.mermer }); y.govde('duz', 0.28, 0.5, 0.45, 8, { x: SX, y: 2.52, z, renk: RENK.mermer, aci0: SEKIZ }); });
  for (const z of [SUTUN[0] + 0.1, SUTUN[4] - 0.1]) kutu2(TAS, SX - 0.35, z - 0.4, SX + 0.35, z + 0.4, 0.4, 2.97, { renk: RENK.acikTas });
  { // geniş ahşap saçak, kurşun örtü
    const zk = -15.7, zg = 9.5, C = { renk: RENK.kursun };
    egik(KURSUN, [[-23.6, 6.2, zk], [-19.6, 7.75, zk], [-19.6, 7.75, zg], [-23.6, 6.2, zg]], C); egik('ahsap', [[-23.55, 6.05, zk + 0.03], [-20.3, 6.95, zk + 0.03], [-20.3, 6.95, zg - 0.03], [-23.55, 6.05, zg - 0.03]], { renk: RENK.turuncuAhsap });
    kutu2('ahsap', -23.68, zk, -23.55, zg, 5.98, 6.24, { renk: RENK.ahsap });
    kutu2(KURSUN, -19.65, zk + 0.1, -12.2, zg - 0.1, 6.95, 7.75, { renk: RENK.koyuKursun });
    y.yuzler('ahsap', [[[-23.55, 6.05, zg - 0.05], [-19.6, 6.9, zg - 0.05], [-19.6, 7.7, zg - 0.05]], [[-19.6, 6.9, zk + 0.05], [-23.55, 6.05, zk + 0.05], [-19.6, 7.7, zk + 0.05]]], { renk: RENK.turuncuAhsap });
  }
  for (const z of KUB) { sekizgen(-17.3, z, 2.45, 7.75, 0.45, TAS, { renk: RENK.tasPembe }); kursunKubbe(-17.3, 8.2, z, 2.4, 1.5, 22, { tepelik: 1 }); }
  y.ince(() => {
    for (const z of SUTUN) for (const s of [-1, 1]) if (Math.abs(z - 2.35 * 0 + s) < 15) { const g = new THREE.CylinderGeometry(0.07, 0.07, 3.2, 5); g.rotateZ(0.95); y.ekle('ahsap', g, { x: -21.95, y: 5.05, z: Math.min(9, Math.max(-15, z + s * 0.45)), renk: '#b56c2e' }); }
    for (let i = 0; i < 26; i++) y.kutu('ahsap', 3.1, 0.08, 0.09, { x: -21.9, y: 6.2, z: -15.3 + i * 0.98, renk: '#8b5226' });
    // en güneydeki göz: ahşap kafes, mermer kapı, levha
    cephe('B', SX + 0.1, p => {
      const z = KUB[3]; levha('perde', 4.8, 5.1, 'sivri', { x: p(z), y: 0.45, z: 0 });
      y.kutu('duz', 2.1, 2.9, 0.4, { x: p(z), y: 0.45, z: 0.2, renk: RENK.mermer }); levha('kapi', 1.1, 2.15, 'yuvarlak', { x: p(z), y: 0.5, z: 0.43 }); levha('levha', 2.5, 0.8, 'duz', { x: p(z), y: 4.05, z: 0.3 });
      tasTepelik(p(z), 3.35, 0.2, 0.8, '#d3a63f');
    });
    cephe('B', -14.6, p => { for (const zz of [-5.2, -11.6]) levha('demir', 1.3, 2, 'duz', { x: p(zz), y: 1.2, z: 0.05 }); levha('kapi', 1.6, 2.7, 'yuvarlak', { x: p(-0.6), y: 0.45, z: 0.06 }); cerceve(1.6, 3.6, 'sivri', 0.5, { x: p(-0.6), y: 0.45, z: 0 }); });
    for (const z of [-10.9, -5.2, 0.5]) for (const s of [-1, 1]) y.kutu('duz', 0.12, 0.75, 1.55, { x: SX, y: 0.45, z: z + s * 1.6, renk: RENK.mermer });
    cephe('K', -15.4, p => { demirli(p(-17.6), 1.4, 1.3, 1.9, { kemer: 1 }); kafesli(p(-17.6), 4.7, 1, 1.6); }); cephe('G', 9.25, p => { demirli(p(-17.5), 1.4, 1.2, 1.9); demirli(p(-14.3), 1.4, 1.1, 1.9); });
  });

  // ================= TÜRBELER =================
  /** Sekizgen türbe: gövde, kurşun etek, alçak kasnak, kubbe. duzR: karşılıklı yüzlerin yarısı */
  const turbe = (cx, cz, duzR, gov, kas, tepe, o = {}) => y.it(cx, 0, cz, 0, () => {
    const R = o.renk || RENK.turbe, kr = duzR - (o.dar || 0.35);
    sekizgen(0, 0, duzR + 0.18, 0, 0.5, TAS, { renk: R, ton: 0.92 }); sekizgen(0, 0, duzR, 0.5, gov - 0.75, TAS, { renk: R });
    sekizgen(0, 0, duzR + 0.02, 3.55, 0.3, TAS, { renk: '#c98d70', acik: true }); sekizgen(0, 0, duzR + 0.22, gov - 0.25, 0.25, 'duz', { alt: duzR, renk: '#c8b48e' });
    y.govde(KURSUN, (duzR + 0.28) / KOS8, kr / KOS8, 0.35, 8, { y: gov, aci0: SEKIZ, renk: RENK.koyuKursun });
    sekizgen(0, 0, kr, gov + 0.1, kas - gov, TAS, { renk: R }); y.govde(KURSUN, (kr + 0.18) / KOS8, kr, 0.16, 8, { y: kas + 0.08, aci0: SEKIZ, renk: RENK.koyuKursun });
    y.kubbe(KURSUN, kr - 0.02, tepe - kas - 0.15, 24, { y: kas + 0.2, halka: 7, renk: RENK.kursun }); y.alem(1.15, { y: tepe });
    for (let i = 0; i < 8; i++) if (!(o.kapali || []).includes(i)) y.it(0, 0, 0, i * PI / 4, () => {
      const z = duzR + 0.03;
      if (i === o.kapi) { levha('kapi', 0.95, 2.1, 'yuvarlak', { y: 0.7, z: z + 0.03 }); y.ince(() => { cerceve(0.95, 2.1, 'yuvarlak', 0.3, { y: 0.7, z: z - 0.03 }); for (const [g, h] of [[1.9, 0.5], [2.4, 0.25]]) y.kutu('duz', g, h, g * 0.4, { z: duzR + 0.25, renk: RENK.mermer }); }); return; }
      if (i % 2 === (o.tek || 0)) { // yuvarlak üst pencere, kemerli dikdörtgen alt pencere
        const g = new THREE.CircleGeometry(0.36, 12), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, ...bol('demir', uv.getX(k), uv.getY(k))); y.ekle(DESEN, g, { y: gov - 1.75, z: z + 0.02, uv: 'aynen' }); y.ince(() => { const t = new THREE.RingGeometry(0.36, 0.62, 14); y.ekle(TAS, t, { y: gov - 1.75, z: z + 0.03, renk: '#c0826a' }); });
        y.it(0, 0, duzR, 0, () => demirli(0, 1.15, 1.05, 1.55, { kemer: 1, kemerRenk: '#c07f66', dolgu: '#cbb08c' }));
      } else y.it(0, 0, duzR, 0, () => { levha('demir', 0.85, 1.65, 'yuvarlak', { y: gov - 2.75, z: 0.05 }); y.ince(() => cerceve(0.85, 1.65, 'yuvarlak', 0.2, { y: gov - 2.75, renk: '#c0826a', mal: TAS })); });
    });
    y.engel(0, 0, duzR * 1.9, duzR * 1.9, tepe);
  });
  turbe(-16.3, 25.4, 3.25, 6.9, 7.95, 9.7, { kapi: 5 }); turbe(-18.7, 17.1, 3.25, 6.9, 7.95, 9.65, { kapi: 5 }); turbe(-8.6, 19.6, 2.8, 6.7, 7.6, 9.05, { kapi: 6, kapali: [2, 3, 4] });
  turbe(-29.2, 31.6, 3.3, 5.7, 7, 9.4, { kapi: 4, kapali: [5, 6, 7], dar: 0.1, tek: 1 });
  // Hürrem Paşa türbesinin kubbeli küçük girişi
  y.it(-29.2, 0, 27, 0, () => { for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2]]) y.govde('duz', 0.15, 0.13, 2.3, 8, { x: a, z: b, renk: RENK.mermer });
    y.acikliDuvar(TAS, 2.8, 1.5, 0.3, [{ x: 0, y: 0, gen: 2, yuk: 1.05, tip: 'sivri' }], { y: 2.3, z: -1.2, renk: '#cf9f84' }); for (const s of [-1, 1]) y.acikliDuvar(TAS, 2.6, 1.5, 0.3, [{ x: 0, y: 0, gen: 1.9, yuk: 1.05, tip: 'sivri' }], { x: s * 1.25, y: 2.3, don: PI / 2, renk: '#cf9f84' });
    y.kutu(KURSUN, 3.1, 0.15, 3, { y: 3.8, renk: RENK.koyuKursun }); kursunKubbe(0, 3.95, 0, 1.2, 0.9, 14, { tepelik: 0.7, halka: 4 }); });

  // ================= DERVİŞ HÜCRELERİ =================
  y.prizma(TAS, [[-53.4, -25.4], [-45.7, -25.7], [-45.7, 22.3], [-51.5, 22.6]], 0, 3.75, { renk: RENK.kizilMoloz, golge: 0.15 });
  y.prizma(TAS, [[-45.7, -25.7], [-23, -26.1], [-23, -21.6], [-45.7, -21.4]], 0, 3.75, { renk: RENK.kizilMoloz, golge: 0.15 });
  levhaCati([[-53.6, -25.6], [-22.8, -26.3], [-22.8, -21.6], [-45.7, -21.4], [-45.7, 22.3], [-51.7, 22.6]], 3.75, 3.95, { renk: '#7f868d' });
  { // revak: tek eğimli kurşun çatı, altı ahşap
    const S = 2.95, U = 4.1, a = [-41.5, S, -17.2], b = [-41, S, 20.2], c = [-45.75, U, 20.2], d = [-45.75, U, -21.4], e = [-22.7, U, -21.6], f = [-22.7, S, -17.4], C = { renk: RENK.kursun };
    egik(KURSUN, [a, b, c, d], C); egik(KURSUN, [a, d, e, f], C);
    const in_ = p => [p[0], p[1] - 0.14, p[2]]; egik('ahsap', [a, b, c, d].map(in_), { renk: '#6d4029' }); egik('ahsap', [a, d, e, f].map(in_), { renk: '#6d4029' });
    y.kutu('ahsap', 0.14, 0.3, 37.4, { x: -41.25, y: 2.7, z: 1.5, don: 0.013, renk: RENK.ahsap }); y.kutu('ahsap', 18.8, 0.3, 0.14, { x: -32.1, y: 2.7, z: -17.3, renk: RENK.ahsap });
    // Dervişan kapısı hizasında yükselen çatı parçası
    kutu2(KURSUN, -45.6, 7.1, -41.4, 11.3, 3, 3.3, { renk: '#7f868d' }); egik(KURSUN, [[-41.1, 3.3, 7], [-41.1, 3.3, 11.4], [-45.7, 4.4, 11.4], [-45.7, 4.4, 7]], C);
    y.yuzler(KURSUN, [[[-45.7, 3.2, 11.35], [-41.15, 2.9, 11.35], [-41.15, 3.3, 11.35], [-45.7, 4.4, 11.35]], [[-41.15, 2.9, 7.05], [-45.7, 3.2, 7.05], [-45.7, 4.4, 7.05], [-41.15, 3.3, 7.05]]], { renk: '#7f868d' });
  }
  const baca = (x, z, y0, yy, tip, rr = 0.46) => { y.govde(TAS, rr, rr, yy - y0, 6, { x, y: y0, z, renk: '#c49468' }); y.govde(KURSUN, rr + 0.16, rr + 0.1, 0.12, 6, { x, y: yy, z, renk: RENK.koyuKursun }); y.govde(KURSUN, rr + 0.1, 0.03, tip - yy, 6, { x, y: yy + 0.1, z, renk: '#6b7178' }); y.ince(() => { for (let i = 0; i < 6; i++) y.it(x, 0, z, i * PI / 3 + PI / 6, () => y.kemerLevha('duz', { gen: 0.2, yuk: 0.38, tip: 'yuvarlak', y: yy - 0.5 }, { z: rr * 0.87 + 0.015, renk: '#1b1a1a' })); }); };
  const hucre = (x, z) => { sekizgen(x, z, 1.82, 3.9, 0.55, TAS, { renk: '#c2a07e' }); kursunKubbe(x, 4.4, z, 1.84, 1.15, 18, { tepelik: 0.75, halka: 5 }); };
  const BZ = i => -20.55 + i * 3.75, KXI = j => -47.75 + j * 3.86;
  for (let i = 0; i < 12; i++) { hucre(-47.8, BZ(i)); baca(-47.6, BZ(i) + 1.88, 3.9, 6.2, 7.45); }
  for (let j = 0; j < 7; j++) { hucre(KXI(j), -23.9); if (j) baca(KXI(j) - 1.93, -24.3, 3.9, 6.2, 7.45); }
  baca(-47.6, -22.2, 3.9, 6.2, 7.45);
  y.ince(() => {
    for (let i = 0; i < 10; i++) { const z = -17.2 + i * 4.12; y.kutu('ahsap', 0.2, 2.45, 0.2, { x: -41.85 + i * 0.05, y: 0.35, z, renk: '#5c2f20' }); y.kutu('duz', 0.36, 0.35, 0.36, { x: -41.85 + i * 0.05, z, renk: RENK.acikTas }); y.kutu('ahsap', 0.2, 0.16, 1.4, { x: -41.85 + i * 0.05, y: 2.6, z, renk: '#5c2f20' }); }
    for (let i = 1; i < 6; i++) { const x = -41.85 + i * 3.75; y.kutu('ahsap', 0.2, 2.45, 0.2, { x, y: 0.35, z: -17.6, renk: '#5c2f20' }); y.kutu('duz', 0.36, 0.35, 0.36, { x, z: -17.6, renk: RENK.acikTas }); y.kutu('ahsap', 1.4, 0.16, 0.2, { x, y: 2.6, z: -17.6, renk: '#5c2f20' }); }
    // hücre kapı ve pencereleri (avlu yüzü)
    cephe('D', -45.7, p => { for (let i = 0; i < 12; i++) { const z = BZ(i); if (i === 8) continue; levha('kapi', 0.95, 1.95, 'duz', { x: p(z - 0.9), y: 0.1, z: 0.05 }); levha('demir', 1.05, 1.2, 'duz', { x: p(z + 0.85), y: 0.75, z: 0.05 }); } });
    cephe('G', -21.45, p => { for (let j = 1; j < 7; j++) { const x = KXI(j); levha('kapi', 0.95, 1.95, 'duz', { x: p(x - 0.9), y: 0.1, z: 0.08 }); levha('demir', 1.05, 1.2, 'duz', { x: p(x + 0.85), y: 0.75, z: 0.08 }); } });
    // dış yüz: seyrek demirli pencereler
    const egim = Math.atan2(1.9, 48); y.it(-53.4, 0, -25.4, -PI / 2 + egim, () => { for (let i = 0; i < 12; i++) if (i !== 8) demirli(4.9 + i * 3.75, 1.25, 0.95, 1.35); });
    cephe('K', -25.95, p => { for (let j = 1; j < 7; j++) demirli(p(KXI(j)), 1.25, 0.9, 1.3); });
    // Dervişan kapısı
    y.it(-52.05, 0, 9.3, -PI / 2 + egim, () => {
      y.kutu(TAS, 4.2, 3.75, 0.2, { renk: RENK.acikTas }); y.kutu('duz', 2.7, 2.95, 0.3, { renk: '#b9bcbc', z: 0.05 }); levha('kapi', 1.9, 2.6, 'yuvarlak', { y: 0.05, z: 0.22 });
      y.kutu('cam', 1.7, 0.45, 0.06, { y: 3.02, z: 0.12, renk: '#8a6a2c' });
      for (const s of [-1, 1]) egik('ahsap', [[0, 4.75, -0.3], [s * 1.75, 3.75, -0.3], [s * 1.75, 3.75, 0.9], [0, 4.75, 0.9]], { renk: '#7c3b28' }), egik(KURSUN, [[0, 4.87, -0.4], [s * 1.9, 3.83, -0.4], [s * 1.9, 3.83, 1], [0, 4.87, 1]], { renk: RENK.koyuKursun });
      y.yuzler('ahsap', [[[-1.75, 3.75, 0.88], [1.75, 3.75, 0.88], [0, 4.75, 0.88]]], { renk: '#7c3b28' });
    });
    // avludaki mermer selsebil
    y.it(-38.9, 0, -6, PI / 2, () => { y.govde('duz', 0.95, 0.9, 0.5, 12, { z: 0.2, renk: '#a9adad' }); y.kutu('duz', 1.15, 2.1, 0.55, { y: 0.3, renk: '#a9b0b1' }); y.kutu('duz', 0.8, 1.7, 0.06, { y: 0.55, z: 0.29, renk: '#e4e1d6' }); [[0, 2], [-0.2, 1.72], [0.2, 1.72], [0, 1.45], [-0.2, 1.18], [0.2, 1.18], [0, 0.9]].forEach(([a, b]) => y.govde('duz', 0.03, 0.11, 0.09, 7, { x: a, y: b, z: 0.36, renk: '#efece2' })); y.yuzler('duz', [[[-0.68, 2.4, 0.32], [0.68, 2.4, 0.32], [0, 2.85, 0.32]], [[0.68, 2.4, -0.32], [-0.68, 2.4, -0.32], [0, 2.85, -0.32]], [[0.68, 2.4, 0.32], [0.68, 2.4, -0.32], [0, 2.85, -0.32], [0, 2.85, 0.32]], [[-0.68, 2.4, -0.32], [-0.68, 2.4, 0.32], [0, 2.85, 0.32], [0, 2.85, -0.32]]], { renk: RENK.mermer }); });
  });

  // ================= MATBAH =================
  const kirma = (x0, z0, x1, z1, sac, tepe, renk = RENK.kursun) => { y.kirmaCati(KURSUN, x1 - x0, z1 - z0, tepe - sac, { x: (x0 + x1) / 2, y: sac, z: (z0 + z1) / 2, sacak: 0.35, renk }); };
  kutu2(TAS, -47.9, 30.2, -30.4, 42.2, 0, 5.5, { renk: RENK.moloz, golge: 0.12 }); kirma(-47.9, 30.2, -30.4, 42.2, 5.5, 8.1);
  kutu2(TAS, -45.8, 22.4, -32.4, 31, 0, 5.3, { renk: RENK.moloz }); y.besikCati(KURSUN, 14, 13.8, 2.3, { x: -39.1, y: 5.3, z: 29.2, don: 0, sacak: 0.3, renk: RENK.kursun });
  y.prizma(TAS, [[-55.4, 22.7], [-45.7, 22.5], [-45.7, 30.2], [-55.8, 30.1]], 0, 3.9, { renk: RENK.kizilMoloz, golge: 0.12 }); kirma(-55.6, 22.7, -45.8, 30.1, 3.9, 5.7, '#7f868d');
  // beyaz sıvalı giriş revağı, dalgalı ahşap saçak, küçük kubbe
  kutu2('duz', -41.1, 20.4, -32.3, 23, 0, 4.3, { renk: '#efece4' }); egik(KURSUN, [[-41.5, 4.25, 19.6], [-31.9, 4.25, 19.6], [-31.9, 5.6, 23.4], [-41.5, 5.6, 23.4]], { renk: RENK.kursun });
  egik('ahsap', [[-41.5, 4.1, 19.62], [-31.9, 4.1, 19.62], [-31.9, 4.5, 20.6], [-41.5, 4.5, 20.6]], { renk: RENK.ahsap }); kutu2('ahsap', -41.5, 19.55, -31.9, 19.68, 3.95, 4.27, { renk: RENK.ahsap });
  sekizgen(-38.3, 23, 1.6, 4.8, 0.95, 'duz', { renk: '#e9e4d8' }); kursunKubbe(-38.3, 5.75, 23, 1.6, 1.25, 16, { alem: 0.9, halka: 5 });
  cephe('K', 20.4, p => { for (let i = 0; i < 5; i++) { const x = p(-40 + i * 1.65); levha(i === 2 ? 'kapi' : 'demir', 1.15, 2.7, 'yuvarlak', { x, y: 0.25, z: 0.05 }); } });
  y.ince(() => { for (let i = 0; i < 6; i++) y.govde('duz', 0.12, 0.11, 2.6, 8, { x: -40.85 + i * 1.66, y: 0.1, z: 20.15, renk: RENK.mermer }); });
  cephe('G', 42.2, p => { for (const x of [-44.7, -33.7]) for (const s of [-1, 1]) demirli(p(x + s * 0.9), 1.5, 0.95, 1.9); for (const x of [-40.9, -39.2, -37.5]) { levha('demir', 1, 2.2, 'yuvarlak', { x: p(x), y: 1.5, z: 0.05 }); y.ince(() => cerceve(1, 2.2, 'yuvarlak', 0.18, { x: p(x), y: 1.5 })); } }); cephe('B', -47.9, p => { for (const z of [33.3, 36.2, 39.1]) demirli(p(z), 1.5, 0.95, 1.9); });
  y.yuzler(TAS, [[[-41.6, 5.5, 42.28], [-36.8, 5.5, 42.28], [-39.2, 7, 42.28]]], { renk: RENK.moloz }); for (const s of [-1, 1]) egik(KURSUN, [[-39.2, 7.15, 42.5], [-39.2 + s * 2.6, 5.55, 42.5], [-39.2 + s * 2.6, 5.55, 41.8], [-39.2, 7.15, 38.8]], { renk: RENK.kursun });
  // iki büyük mutfak bacası
  for (const [x, z] of [[-44.6, 31.3], [-42.7, 29.2]]) { y.kutu(TAS, 1.7, 7.7, 1.7, { x, y: 4, z, renk: '#d8bd94' }); y.govde(KURSUN, 1.46, 1.38, 0.16, 4, { x, y: 11.65, z, aci0: PI / 4, renk: RENK.koyuKursun }); y.govde(KURSUN, 1.38, 0.02, 1.25, 4, { x, y: 11.8, z, aci0: PI / 4, renk: '#747a81' }); y.ince(() => { for (let i = 0; i < 4; i++) y.it(x, 0, z, i * PI / 2, () => { for (const s of [-0.42, 0.42]) y.kemerLevha('duz', { gen: 0.3, yuk: 0.75, tip: 'yuvarlak', x: s, y: 10.7 }, { z: 0.87, renk: '#191817' }); }); }); }
  baca(-34.4, 29, 6, 8.6, 9.9); baca(-41.2, 25.4, 5.4, 8, 9.3);

  // ================= ŞADIRVAN =================
  y.it(-27.8, 0, -1.9, 0, () => {
    y.govde('duz', 3.75, 3.7, 0.18, 24, { renk: '#b7b9b4' }); y.govde('duz', 3.4, 3.35, 0.2, 24, { y: 0.17, renk: '#c4c5bf' });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + PI / 12, X = Math.sin(a) * 3.05, Z = Math.cos(a) * 3.05; y.govde('duz', 0.15, 0.13, 2.1, 8, { x: X, y: 0.36, z: Z, renk: RENK.mermer }); y.govde('duz', 0.14, 0.26, 0.24, 8, { x: X, y: 2.46, z: Z, renk: RENK.mermer }); }
    for (let i = 0; i < 12; i++) y.it(0, 0, 0, i * PI / 6, () => y.acikliDuvar('duz', 1.64, 0.85, 0.2, [{ x: 0, y: 0, gen: 1.3, yuk: 0.68, tip: 'bursa' }], { y: 2.7, z: 2.95, renk: '#d9d3c3', kavis: 4 }));
    y.donel(KURSUN, [[4.05, 3.52], [3.2, 3.95], [2.1, 4.4], [1.1, 4.88], [0.45, 5.35], [0.2, 5.65]], 32, { renk: '#888f95' }); y.donel('ahsap', [[4.03, 3.44], [3, 3.55], [0.1, 3.6]], 24, { renk: '#7a5636' }); y.govde('ahsap', 4.07, 4.07, 0.16, 32, { y: 3.4, renk: '#5a4636', acik: true });
    y.donel('altin', [[0.16, 5.6], [0.2, 5.7], [0.06, 5.82], [0.15, 5.98], [0.14, 6.12], [0.03, 6.36]], 10);
    y.govde('duz', 1.85, 1.8, 0.95, 12, { y: 0.37, renk: '#d4d5cf' }); y.govde('duz', 1.95, 1.95, 0.12, 12, { y: 1.3, renk: RENK.mermer });
    y.ince(() => { y.govde(DESEN, 1.72, 1.72, 1.0, 12, { y: 1.4, renk: '#5b5a50', acik: true, uv: 'aynen' }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; y.kutu('altin', 0.08, 0.08, 0.2, { x: Math.sin(a) * 1.9, y: 0.95, z: Math.cos(a) * 1.9, don: a }); } });
    y.engel(0, 0, 7.4, 7.4, 6.4); y.lamba(0, 3.2, 0, '#ffe2ae', 3);
  });
  // Şeb-i Arus havuzu: basamaklı altıgen
  y.it(-36.8, 0, 11.65, 0, () => { y.govde('duz', 1.75, 1.75, 0.22, 6, { renk: '#9ea19d', aci0: PI / 6 }); y.govde('duz', 1.45, 1.45, 0.45, 6, { renk: '#b4b6b0', aci0: PI / 6 }); const g = new THREE.CircleGeometry(1.2, 6, 0); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, ...bol('su', uv.getX(i), uv.getY(i))); y.ekle(DESEN, g, { y: 0.49, uv: 'aynen' }); y.govde('duz', 1.47, 1.47, 0.14, 6, { y: 0.42, renk: RENK.mermer, aci0: PI / 6, acik: true }); y.kutu('duz', 0.3, 0.75, 0.3, { x: 1.35, y: 0.3, renk: RENK.mermer }); });

  // ================= HAZİRELER =================
  const mezar = (x, z, don = 0) => y.it(x, 0.3, z, don + (r() - 0.5) * 0.16, () => {
    const h = 1.05 + r() * 0.75, g = 0.3 + r() * 0.12, R = ['#ddd8c8', '#d2ccba', '#e3dfd2', '#c9c3b2'][r() * 4 | 0];
    y.kutu('duz', g, h, 0.13, { renk: R }); y.kutu('duz', g * 0.8, h * 0.45, 0.1, { z: 1.45, renk: R }); if (r() < 0.55) y.kutu('duz', 0.62, 0.28, 1.5, { z: 0.75, renk: '#cfcaba' });
    if (r() < 0.6) y.govde('duz', 0.15, 0.12, 0.36, 7, { y: h + 0.02, renk: R }); else y.govde('duz', g * 0.55, 0.05, 0.22, 6, { y: h, renk: R });
  });
  const gul = (x, z, yy = 0.3) => { const g = new THREE.IcosahedronGeometry(0.42 + r() * 0.25, 0); y.ekle('yaprak', g, { x, y: yy + 0.25, z, renk: '#4e6b34', don: r() * 6 }); for (let i = 0; i < 5; i++) { const a = r() * 6.3; y.ekle('yaprak', new THREE.IcosahedronGeometry(0.085, 0), { x: x + Math.sin(a) * 0.32, y: yy + 0.45 + r() * 0.28, z: z + Math.cos(a) * 0.32, renk: '#c92f3c' }); } };
  const yatak = (n, renk = '#6b5a3f') => { y.prizma('duz', n, 0, 0.34, { renk: '#8c9a93' }); const mx = n.reduce((a, p) => a + p[0], 0) / n.length, mz = n.reduce((a, p) => a + p[1], 0) / n.length; y.prizma('cim', n.map(([a, b]) => [a + Math.sign(mx - a) * 0.3, b + Math.sign(mz - b) * 0.3]), 0.3, 0.4, { renk }); };
  yatak([[-10, 24], [-9.5, 32], [18.2, 27.6], [18, 23.6]], '#5f6a3c'); yatak([[-29.2, 8.6], [-29.3, 19.2], [-24, 19.3], [-23.9, 8.6]]); yatak([[-20.5, -16], [-20.6, -20.4], [-1.3, -21], [-1.2, -16.3]]); yatak([[24.5, -21.5], [27.2, -21.5], [28.2, -1], [25.4, -1]]);
  y.ince(() => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if (r() < 0.9) mezar(-28.5 + i * 1.3, 9.5 + j * 2, PI / 2); for (let i = 0; i < 16; i++) gul(-28.6 + r() * 4.2, 9.2 + r() * 9.6);
    for (let i = 0; i < 13; i++) for (let j = 0; j < 2; j++) if (r() < 0.85) mezar(-19.6 + i * 1.4, -19.9 + j * 2.1); for (let i = 0; i < 16; i++) gul(-19.8 + r() * 17.6, -19.9 + r() * 3.2);
    for (let i = 0; i < 9; i++) mezar(25.6 + i * 0.12, -20.6 + i * 2.1, PI / 2); for (let i = 0; i < 10; i++) gul(26 + r(), -20.5 + r() * 18.5);
    for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) if (r() < 0.82) { const x = -8.8 + i * 1.32 + (j % 2) * 0.4, mz = 24.5 + j * 1.85; if (Math.hypot(x - 2.5, mz + 0.7 - 27) < 2.4 || mz + 1.9 > 32 - (x + 9.5) * 0.16 || x > 17.4) continue; mezar(x, mz); } for (let i = 0; i < 18; i++) gul(-8.6 + r() * 25, 24.6 + r() * 3.2);
    // güney haziresindeki sekizgen taş çeşme
    y.govde('duz', 1.5, 1.45, 0.75, 8, { x: 2.5, z: 27, renk: '#d6cdb8', aci0: SEKIZ }); y.govde('duz', 0.3, 0.22, 1.4, 8, { x: 2.5, y: 0.7, z: 27, renk: RENK.mermer });
  });
  // açık türbe: dört direk, sivri kemer, kubbe
  y.it(24.2, 0, 18.6, 0, () => { y.kutu('duz', 4, 0.4, 4, { renk: '#d2c8b2' }); for (const a of [-1.55, 1.55]) for (const b of [-1.55, 1.55]) y.kutu('duz', 0.5, 2.2, 0.5, { x: a, y: 0.4, z: b, renk: '#ddd2ba' }); for (let i = 0; i < 4; i++) y.it(0, 2.6, 0, i * PI / 2, () => y.acikliDuvar('duz', 3.6, 1.6, 0.45, [{ x: 0, y: 0, gen: 2.55, yuk: 1.3, tip: 'sivri' }], { z: 1.55, renk: '#e1d8c2', kavis: 5 })); y.kutu('duz', 3.95, 0.18, 3.95, { y: 4.2, renk: '#cfc4ab' }); kursunKubbe(0, 4.4, 0, 1.7, 1.25, 16, { tepelik: 0.8, halka: 5 }); y.kutu('duz', 0.8, 0.6, 1.9, { y: 0.4, renk: RENK.mermer }); });
  // Ahmed Eflâkî Dede türbesi: eski taş duvar, camlı yan, basık kurşun çatı
  y.prizma(TAS, [[30.6, -14.4], [30.2, -2.2], [41, -1.8], [41.4, -14.1]], 0, 0.6, { renk: '#c3b59b' }); y.prizma(TAS, [[31.5, -13.4], [31.1, -3.2], [32.6, -3.1], [32.9, -11.4], [40.3, -11.1], [40.4, -13.1]], 0.6, 3.7, { renk: '#b08f68', golge: 0.15 }); y.prizma('cam', [[32.8, -11.4], [32.6, -3.6], [39.7, -3.3], [40, -11.1]], 0.6, 3.5, { renk: '#4d6468' });
  y.ince(() => { cephe('D', 40.35, p => levha('cinili', 1.6, 0.8, 'duz', { x: p(-12.1), y: 2.4, z: 0.03 })); for (let i = 0; i < 5; i++) y.kutu('duz', 0.12, 3, 0.12, { x: 39.95, y: 0.6, z: -11 + i * 1.9, renk: '#4a4f54' }); });
  y.it(35.8, 0, -8.1, -0.035, () => y.kirmaCati(KURSUN, 9.2, 10.6, 1.05, { y: 3.7, sacak: 0.7, renk: '#8f959a' }));

  // ================= DUVARLAR VE KAPILAR =================
  const duvar = (n, h, kal, renk, o = {}) => { for (let i = 0; i < n.length - 1; i++) { const [a, b] = [n[i], n[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); y.it((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, t, () => { y.kutu(TAS, L + kal * 0.6, h, kal, { renk, y: o.y || 0 }); if (o.harpusta !== 0) y.kutu('duz', L + kal, 0.14, kal + 0.2, { y: (o.y || 0) + h, renk: '#d8d0bd' }); if (o.fn) o.fn(L); }); } };
  // güney: taş kaide, dikey taş parmaklık, harpuşta; güneybatıda kapı köşkü
  const parmak = L => { const n = Math.max(1, Math.round(L / 4)); for (let i = 0; i <= n; i++) y.kutu('duz', 0.34, 1.5, 0.34, { x: -L / 2 + i * L / n, y: 1, renk: '#cfc7b4' }); y.kutu('duz', L, 0.2, 0.42, { y: 2.35, renk: '#d8d0bd' }); y.ince(() => { const k = Math.round(L / 0.55); for (let i = 1; i < k; i++) y.kutu('duz', 0.22, 1.25, 0.14, { x: -L / 2 + i * L / k, y: 1.1, renk: '#c9c1ae' }); }); };
  duvar([[-30.2, 42.5], [-24, 41.9]], 1, 0.5, RENK.moloz, { fn: parmak }); duvar([[-19.6, 41.5], [-16.6, 41.2], [30.9, 32.3], [66.2, 22.2], [106.6, 14.8]], 1, 0.5, RENK.moloz, { fn: parmak });
  y.it(-21.8, 0, 41.5, 0.08, () => { for (const s of [-1, 1]) y.kutu(TAS, 1, 3.3, 2.2, { x: s * 1.7, renk: RENK.acikTas }); y.kutu(TAS, 4.4, 0.9, 2.2, { y: 2.9, renk: RENK.acikTas }); y.kirmaCati(KURSUN, 4.6, 2.6, 1, { y: 3.8, sacak: 0.6, renk: '#8f959a' }); levha('kapi', 2.4, 2.9, 'duz', { z: 0.2 }); });
  // doğu: kızıl moloz duvar, kuzey ucunda kemerli kapı
  duvar([[28.3, -27.4], [31.3, 23.5]], 1.5, 0.55, '#8f7563'); duvar([[28, -32], [28.1, -30.4]], 1.5, 0.55, '#8f7563');
  y.it(28.2, 0, -28.9, PI / 2, () => { y.acikliDuvar('duz', 3, 3, 0.7, [{ x: 0, y: 0, gen: 1.8, yuk: 2.4, tip: 'yuvarlak' }], { renk: '#c9cbc6' }); levha('kapi', 1.8, 2.4, 'yuvarlak', { z: 0.02 }); });
  // kuzey: alçak taş duvar, beyaz babalar, demir korkuluk; Çelebiyan kapısı
  duvar([[-19.4, -35.75], [28, -32]], 0.7, 0.45, RENK.moloz, { fn: L => y.ince(() => { const n = Math.round(L / 3); for (let i = 0; i <= n; i++) { y.kutu('duz', 0.3, 1.2, 0.3, { x: -L / 2 + i * L / n, y: 0.7, renk: '#ebe8de' }); y.ekle('duz', new THREE.IcosahedronGeometry(0.2, 1), { x: -L / 2 + i * L / n, y: 2.05, renk: '#ebe8de' }); } for (const h of [1.05, 1.65]) y.kutu('duz', L, 0.05, 0.05, { y: h, renk: '#2a2d30' }); const k = Math.round(L / 0.4); for (let i = 0; i < k; i++) y.kutu('duz', 0.04, 0.8, 0.04, { x: -L / 2 + (i + 0.5) * L / k, y: 0.95, renk: '#2a2d30' }); }) });
  duvar([[-24, -26.1], [-24, -34.7]], 2.6, 0.5, RENK.kizilMoloz);
  y.it(-21.6, 0, -35.8, PI, () => { y.acikliDuvar(TAS, 4.6, 3.9, 1.1, [{ x: 0, y: 0, gen: 1.9, yuk: 2.7, tip: 'yuvarlak' }], { renk: RENK.acikTas }); levha('kapi', 1.9, 2.7, 'yuvarlak', { z: 0.1 }); y.kirmaCati(KURSUN, 4.8, 1.6, 0.8, { y: 3.9, sacak: 0.7, renk: '#8f959a' }); y.ince(() => { cerceve(1.9, 2.7, 'yuvarlak', 0.4, { z: 0.5, renk: '#d9dad4' }); y.kutu('cam', 1.1, 0.55, 0.08, { y: 3.2, z: 0.58, renk: '#8a6a2c' }); }); });
  duvar([[-53.4, -25.6], [-53.6, -37.7], [-24, -38.5]], 0.9, 0.45, RENK.acikTas);

  // ================= KUZEYDEKİ HİZMET YAPILARI =================
  const kiremitli = (x0, z0, x1, z1, h, t, don, yonler) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = x1 - x0, d = z1 - z0; y.it(cx, 0, cz, don, () => { y.kutu('duz', g, h, d, { renk: '#ead9ab' }); y.kutu('duz', g + 0.1, 0.5, d + 0.1, { renk: '#b9ab93' }); y.kirmaCati('kiremit', g, d, t, { y: h, sacak: 0.6 }); y.engel(0, 0, g, d, h + t);
    y.ince(() => { for (const [yon, b, u] of [['G', d / 2, g], ['K', -d / 2, g]]) if (yonler.includes(yon)) cephe(yon, b, () => { const n = Math.floor(u / 2.7); for (let i = 0; i < n; i++) levha(i === (n / 2 | 0) && yon === 'G' ? 'kapi' : 'demir', 1, i === (n / 2 | 0) && yon === 'G' ? 2.3 : 1.6, 'duz', { x: (i - (n - 1) / 2) * 2.6, y: i === (n / 2 | 0) && yon === 'G' ? 0.2 : 1.1, z: 0.06 }); }); }); }); };
  kiremitli(-44.7, -53.1, -31.5, -42, 3.5, 2.3, 0, 'GK'); kiremitli(-31.5, -52.6, -25.6, -44.6, 3.3, 1.7, 0, 'GK'); kiremitli(-46, -64.6, -31.2, -56.4, 3.5, 2, 0.13, 'GK'); kiremitli(-31.6, -66.5, -25.8, -57.7, 3.3, 1.7, 0, 'GK'); kiremitli(-25.7, -66.6, -13.1, -58.2, 3.2, 1.8, 0, 'GK');

  // ================= AĞAÇLAR, LAMBALAR =================
  // hazirenin yayvan çamları: basık, düzensiz dal kümeleri
  for (const [x, z, h, k] of [[-5, 25.6, 8, 1], [10.4, 25.6, 9.2, 1.15], [16.6, 25, 6.5, 0.8]]) y.agacKoy(x, z, h * 1.12, 'cam', { cesit: 8 }) || y.it(x, 0, z, 0, () => {
    y.govde('ahsap', 0.24 * k, 0.1, h * 0.86, 6, { renk: '#5f4a38' });
    for (let i = 0; i < 8; i++) { const t = i / 7, a = i * 2.4 + x, R = (2.3 - t * 1.6) * k, g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const b = 1 + 0.26 * Math.sin(p.getX(j) * 7.7 + i * 3 + p.getZ(j) * 9.3); p.setXYZ(j, p.getX(j) * b * R * 0.72, p.getY(j) * b * R * 0.36, p.getZ(j) * b * R * 0.72); } g.computeVertexNormals(); y.ekle('yaprak', g, { x: Math.sin(a) * (1 - t) * 1.35 * k, y: h * (0.32 + t * 0.62), z: Math.cos(a) * (1 - t) * 1.35 * k, renk: '#4c6236', ton: 0.85 + t * 0.35 }); }
  });
  for (const [x, z, h] of [[-38, -31, 7], [-29.5, -31.5, 7.5], [-47.5, -30.5, 6.5], [0, -39.5, 7.5], [14, -40, 8], [24, -36, 7], [47, 14, 8], [54, 9, 8.5], [58, 18, 8], [52, -3, 5.5]]) y.agac(x, z, h, 'cinar');
  y.agac(33, 6, 6.5, 'cinar', { renk: '#5a2a30' }); y.agac(36, 12, 6, 'cinar', { renk: '#5a2a30' });
  y.ince(() => {
    for (const [x, z] of [[-39.6, -13.6], [-31, -15.6], [-39.6, 2], [-26, -15.6]]) { y.prizma('duz', dik(x - 1.6, z - 0.8, x + 1.6, z + 0.8), 0.05, 0.25, { renk: '#8fa39b' }); y.prizma('cim', dik(x - 1.4, z - 0.6, x + 1.4, z + 0.6), 0.2, 0.32, { renk: '#5d7a3b' }); y.donel('yaprak', [[0.45, 0.3], [0.38, 0.9], [0, 2]], 7, { x, z, renk: '#3f6233' }); }
    for (const [x, z] of [[35, -24], [40, -20], [44, 20], [52, 14], [4, -42], [18, -42]]) { y.govde('ahsap', 0.09, 0.09, 1.2, 5, { x, z, renk: '#5b4632' }); for (const [h, b] of [[1, 0.8], [2, 0.6], [2.8, 0.4]]) y.ekle('yaprak', new THREE.IcosahedronGeometry(b, 1), { x, y: h, z, renk: '#48682f' }); }
    for (const [x, z] of [[44, 23], [49, 21], [55, 17], [50, 5], [46, 9], [-8, -40], [8, -44], [20, -39]]) for (let i = 0; i < 4; i++) gul(x + r() * 3, z + r() * 2, 0.15);
    for (const [x, z] of [[-35, -8], [-35, 5], [-22, 13], [-31, 22], [0, 33.5], [14, 31], [21, 10], [20, 28], [-12, -30], [6, -29], [20, -28], [36, 0], [36, 20], [-30, -36.5], [-44, -36.6]]) { y.govde('duz', 0.07, 0.05, 3.6, 6, { x, z, renk: '#e8e8e4' }); y.ekle('cam', new THREE.IcosahedronGeometry(0.24, 1), { x, y: 3.8, z, renk: '#fff2cf' }); y.lamba(x, 3.9, z, '#fff0cc', 2.2); }
  });
  y.ince(() => { const serit = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.35), t = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; y.kutu('cam', 0.85, 0.05, 0.09, { x: x0 + (x1 - x0) * k, y: 0.07, z: z0 + (z1 - z0) * k, don: t, renk: '#c6c2b4' }); } };
    serit(5.6, 20.1, 15.9, 20.1); serit(15.9, 20.1, 15.9, 7.2); serit(16, 7.2, 19.3, 7.2); serit(19.3, 7.2, 19.3, -0.6); serit(22.9, -1, 22.9, -21.6); serit(-6.6, 23, 5.6, 22.8); serit(-12.8, 9.8, -12.8, 13.5); });
  // gece: duvar dibi ve revak aydınlatması
  for (let i = 0; i < 5; i++) y.lamba(-42.6, 2.5, -14 + i * 8, '#ffdba6', 1.6); for (let i = 0; i < 4; i++) y.lamba(-21.6, 5.4, KUB[i], '#ffdba6', 2);
  for (const [x, z] of [[24, -5], [24, -14], [17, 16], [11, 21], [-3, 24], [-14, 13]]) y.lamba(x, 0.8, z, '#ffd595', 2.4);

  // ================= ÇARPIŞMA =================
  y.engel(0, -6.9, 29.2, 17.8, 15); y.engel(-7.75, -5, 12, 12, 19); y.engel(7.05, -5, 11.6, 11.6, 18.6); y.engel(12.8, -11.2, 19, 20.2, 8.6); y.engel(1.5, 11, 27.6, 17.5, 11.5); y.engel(KX, KZ, 7.6, 7.6, 27.4); y.engel(-15.1, 1.9, 3.4, 3.4, 36); y.engel(-18, -3.1, 11, 24.6, 9.4); y.engel(-1, 20, 12.2, 5, 6);
  y.engel(-47.4, -1.5, 12, 48, 5.6); y.engel(-34, -21.8, 22.5, 8.6, 5.6); y.engel(-39.2, 32, 17.5, 20.5, 8.4); y.engel(-50.7, 26.4, 10, 7.6, 5.4); y.engel(-43.6, 30.2, 3.8, 4, 12.8); y.engel(24.2, 18.6, 4, 4, 5.6); y.engel(35.8, -8.1, 10.4, 12, 4.7);
  return y.bitir();
}
