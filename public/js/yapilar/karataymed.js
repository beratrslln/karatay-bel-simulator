// Karatay Medresesi (Çini Eserler Müzesi), 1251. Alaeddin Tepesi'nin kuzeyinde, caddeye (doğuya) bakar.
// Taban: OSM w366443606 (33,2 x 26,7 m). Ölçüler bu tabandan ve fotoğraf oranından hesaplandı:
// Commons "Konya Karatay Ceramics Museum exterior 4462 / 2010 2827 / 023 / 4467 / 4468 / 4463", Esri hava görüntüsü.
import { Yapici, THREE, ozelMalzeme, kemerYolu } from '../ortak.js';

export const OSM = ['w366443606'];
export const GEZ = { aci: 62, egim: 16 }; // gezi kamerası: taç kapı ve kubbe

// OSM köşeleri: [-16.09,-14.64] [-17.71,12.06] [15.46,14.05] [17.08,-12.65]
const EN = 33.23, BOY = 26.75, DON = -0.0599;
const TAS = '#bda68c', MOLOZ = '#c3a78e', KURSUN = '#a2a8a9', DUVAR = '#a3927b', SACAK = '#4a3226';
const KG = 8.1, KY = 8.55;     // taç kapı eni ve saçak altı yüksekliği

function tohumlu(t) { let a = t; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }

/** Taç kapı: gri ve beyaz mermer geçme, düğümlü kemer, yazı kuşakları, geometrik panolar. Birim metre, ortası x = 0 */
function kapiDokusu() {
  return ozelMalzeme('karatayKapi', 960, 1014, (g, w, h) => {
    const m = w / KG, X = x => w / 2 + x * m, Y = y => h - y * m, r = tohumlu(977), BEYAZ = '#e0d9ca', GRI = '#87919a', KREM = '#cbbea5', GOLGE = 'rgba(70,56,38,.62)';
    g.fillStyle = KREM; g.fillRect(0, 0, w, h);
    const cizgi = (renk, en, f) => { g.strokeStyle = renk; g.lineWidth = en * m; g.beginPath(); f(); g.stroke(); };
    // kenarda yıldız örgülü kabartma kuşak
    for (const s of [-1, 1]) {
      const c = X(s * 3.72), b = 0.3 * m; g.fillStyle = '#c3b498'; g.fillRect(c - b, 0, 2 * b, h);
      for (let y = 0; y < h; y += 0.44 * m) for (const [d, renk] of [[2, GOLGE], [0, '#d9ccb2']]) { g.strokeStyle = renk; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8, R = (k % 2 ? 0.11 : 0.26) * m; g.lineTo(c + Math.cos(a) * R + d, y + Math.sin(a) * R + d); } g.stroke(); }
      cizgi('#efe8da', 0.07, () => { g.moveTo(X(s * 3.38), 0); g.lineTo(X(s * 3.38), h); }); cizgi(GOLGE, 0.025, () => { g.moveTo(X(s * 3.33), 0); g.lineTo(X(s * 3.33), h); });
    }
    // yazı kuşağı
    const yazi = (x0, x1, y0, y1) => {
      g.save(); g.beginPath(); g.rect(X(x0), Y(y1), (x1 - x0) * m, (y1 - y0) * m); g.clip(); g.fillStyle = '#a8977b'; g.fillRect(X(x0), Y(y1), (x1 - x0) * m, (y1 - y0) * m);
      const H = (y1 - y0) * m, U = Y(y1); g.lineCap = 'round';
      for (let x = X(x0); x < X(x1); x += H * 0.17) { const a = r(), b = r(), c = r(); for (const [d, renk] of [[2.5, GOLGE], [0, '#ded2ba']]) { g.strokeStyle = renk; g.lineWidth = H * 0.075; g.beginPath(); if (a < 0.55) { g.moveTo(x + d, U + H * (0.12 + b * 0.12) + d); g.lineTo(x + d, U + H * 0.8 + d); } else { g.moveTo(x + d, U + H * 0.45 + d); g.quadraticCurveTo(x + H * 0.2 * c + d, U + H + d, x + H * 0.4 + d, U + H * (0.5 + b * 0.2) + d); } g.stroke(); } }
      g.restore(); g.strokeStyle = '#efe8da'; g.lineWidth = 0.05 * m; g.strokeRect(X(x0), Y(y1), (x1 - x0) * m, (y1 - y0) * m);
    };
    yazi(-3.3, 3.3, 7.95, 8.45);
    // iki renkli geçme alan
    g.fillStyle = BEYAZ; g.fillRect(X(-3.3), Y(7.88), 6.6 * m, 3.18 * m);
    for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(120,115,105,${r() * 0.12})`; g.fillRect(X(-3.3 + r() * 6.4), Y(7.8 - r() * 3.1), (0.2 + r() * 0.5) * m, 0.24 * m); }
    const gri = (en, f) => { cizgi('#6f7a82', en, f); cizgi(GRI, en * 0.72, f); cizgi('#a9b1b5', en * 0.14, f); };
    gri(0.3, () => g.rect(X(-3.12), Y(7.7), 6.24 * m, 2.84 * m));
    for (const s of [-1, 1]) { gri(0.2, () => { g.moveTo(X(s * 2.62), Y(7.7)); g.lineTo(X(s * 2.62), Y(5.3)); g.lineTo(X(s * 2.18), Y(5.3)); g.lineTo(X(s * 2.18), Y(7.7)); }); gri(0.2, () => { g.moveTo(X(s * 3.12), Y(7.2)); g.lineTo(X(s * 0.95), Y(7.2)); g.lineTo(X(s * 0.72), Y(7.42)); }); }
    // düğümlü kemer: kemer boyunca birbirine geçen gri ve beyaz yarım halkalar
    const kemer = (R, t) => { const a = t * Math.PI, c = Math.cos(a), s = Math.sin(a); return [R * c, 4.72 + s * R * (1 + 0.16 * s * s)]; };
    g.save(); g.beginPath(); g.rect(X(-3.3), Y(7.88), 6.6 * m, 3.18 * m); g.clip();
    const N = 15; for (let i = 0; i < N; i++) { const [cx, cy] = kemer(2.2, (i + 0.5) / N), renk = i % 2 ? GRI : '#f4efe4'; for (const [R, k, c] of [[0.52, 0.2, '#6d767d'], [0.52, 0.16, renk], [0.27, 0.15, '#6d767d'], [0.27, 0.115, renk]]) { g.strokeStyle = c; g.lineWidth = k * m; g.beginPath(); g.arc(X(cx), Y(cy), R * m, 0, 7); g.stroke(); } }
    g.fillStyle = BEYAZ; g.beginPath(); for (let i = 0; i <= 40; i++) { const [a, b] = kemer(2.02, i / 40); g.lineTo(X(a), Y(b)); } g.lineTo(X(-2.02), Y(4.5)); g.lineTo(X(2.02), Y(4.5)); g.fill(); g.restore();
    cizgi('#b9a98c', 0.14, () => { for (let i = 0; i <= 40; i++) { const [a, b] = kemer(1.96, i / 40); g.lineTo(X(a), Y(b)); } });
    for (let i = 0; i < 60; i++) { const [a, b] = kemer(1.96, i / 60); g.fillStyle = GOLGE; g.fillRect(X(a) - 2, Y(b) - 2, 4, 4); }
    gri(0.12, () => g.arc(X(0), Y(7.42), 0.36 * m, 0, 7));
    // yazı panoları, zikzak örgülü yan panolar
    yazi(-3.25, -1.95, 3.98, 4.6); yazi(1.95, 3.25, 3.98, 4.6);
    for (const s of [-1, 1]) {
      const a = s < 0 ? -3.25 : 2.05; g.fillStyle = '#c4b59a'; g.fillRect(X(a), Y(3.9), 1.2 * m, 2.95 * m); g.fillStyle = '#8f8a7e'; g.fillRect(X(a + 0.12), Y(3.55), 0.96 * m, 2.35 * m);
      g.save(); g.beginPath(); g.rect(X(a + 0.12), Y(3.55), 0.96 * m, 2.35 * m); g.clip();
      for (const [d, renk, k] of [[2, 'rgba(50,40,28,.75)', 0.1], [0, '#eae0cc', 0.075]]) for (let y = 0.4; y < 4.4; y += 0.36) for (const t of [-1, 1]) cizgi(renk, k, () => { g.moveTo(X(a + 0.6 - t * 0.6) + d, Y(y) + d); g.lineTo(X(a + 0.6 - t * 0.24) + d, Y(y + 0.36) + d); g.lineTo(X(a + 0.6) + d, Y(y + 0.12) + d); g.lineTo(X(a + 0.6 + t * 0.3) + d, Y(y + 0.42) + d); });
      g.restore(); cizgi('#efe7d6', 0.06, () => g.rect(X(a + 0.06), Y(3.84), 1.08 * m, 2.82 * m));
      for (let i = 0; i < 5; i++) for (const y of [3.7, 1.12]) cizgi('#efe7d6', 0.035, () => { for (let k = 0; k <= 6; k++) g.lineTo(X(a + 0.22 + i * 0.19) + Math.cos(k * Math.PI / 3) * 0.09 * m, Y(y) + Math.sin(k * Math.PI / 3) * 0.09 * m); });
    }
    // niş içi: kapı çevresi, geçmeli lento, kapı
    g.fillStyle = '#c8bb9f'; g.fillRect(X(-1.93), Y(4.6), 3.86 * m, 4.6 * m);
    for (const s of [-1, 1]) for (let y = 0.5; y < 3.7; y += 0.3) { g.strokeStyle = GOLGE; g.lineWidth = 4; g.beginPath(); g.arc(X(s * 1.3), Y(y), 0.13 * m, 0, 7); g.stroke(); g.fillStyle = '#eee5d2'; g.beginPath(); g.arc(X(s * 1.3), Y(y), 0.09 * m, 0, 7); g.fill(); }
    yazi(-1.45, 1.45, 3.7, 4.05);
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f0eadd' : GRI; const x = X(-0.98 + i * 0.28), y = Y(3.6), b = 0.28 * m; g.beginPath(); g.moveTo(x, y); for (let k = 0; k <= 8; k++) g.lineTo(x + (k % 2 ? 6 : -4), y + k * 0.075 * m); g.lineTo(x + b, y + 0.6 * m); g.lineTo(x + b, y); g.fill(); }
    cizgi('#a59778', 0.2, () => { g.moveTo(X(-0.82), Y(0)); g.lineTo(X(-0.82), Y(2.86)); g.lineTo(X(0.82), Y(2.86)); g.lineTo(X(0.82), Y(0)); }); cizgi('#e9dfca', 0.06, () => { g.moveTo(X(-0.9), Y(0)); g.lineTo(X(-0.9), Y(2.94)); g.lineTo(X(0.9), Y(2.94)); g.lineTo(X(0.9), Y(0)); });
    g.fillStyle = '#2c2622'; g.fillRect(X(-0.72), Y(2.76), 1.44 * m, 2.76 * m); g.fillStyle = '#6b5a47'; g.fillRect(X(-0.6), Y(2.3), 1.2 * m, 1.5 * m);
    g.fillStyle = 'rgba(60,48,32,.16)'; for (let i = 0; i < 1400; i++) g.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 3);
  }, { puruz: 0.75 });
}

/** Mukarnas: üst üste kemerli gözler */
function mukarnasDokusu() {
  return ozelMalzeme('karatayMukarnas', 256, 128, (g, w, h) => {
    g.fillStyle = '#b8a888'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = i * w / 4, b = w / 4; g.fillStyle = '#6b5a42'; g.beginPath(); g.moveTo(x + 5, h); g.lineTo(x + 5, h * 0.5); g.quadraticCurveTo(x + 8, h * 0.2, x + b / 2, h * 0.06); g.quadraticCurveTo(x + b - 8, h * 0.2, x + b - 5, h * 0.5); g.lineTo(x + b - 5, h); g.fill(); g.fillStyle = '#d9ccb0'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + b / 2, h * 0.95); g.lineTo(x + b / 2 + k * 9 - 3, h * (0.42 + Math.abs(k) * 0.07)); g.lineTo(x + b / 2 + k * 9 + 3, h * (0.42 + Math.abs(k) * 0.07)); g.fill(); } }
  }, { olcek: 0, puruz: 0.85 });
}

export function kur() {
  const y = new Yapici(17), KM = kapiDokusu(), MK = mukarnasDokusu();
  // Yapı takımı: x = doğuya (caddeye), z = güneye; ortası OSM tabanının ortası
  y.it(-0.315, 0, -0.295, DON, () => {
    const kut = (mal, x0, x1, z0, z1, y0, y1, o = {}) => y.kutu(mal, x1 - x0, y1 - y0, z1 - z0, { x: (x0 + x1) / 2, y: y0, z: (z0 + z1) / 2, ...o });
    const dam = (x0, x1, z0, z1, h, yk = 0.4, o = {}) => y.kirmaCati('kursun', x1 - x0, z1 - z0, yk, { x: (x0 + x1) / 2, y: h + 0.02, z: (z0 + z1) / 2, sacak: 0.18, renk: KURSUN, ...o });
    const B = -EN / 2, D = EN / 2, K = -BOY / 2, G = BOY / 2;

    // --- batı kanadı: iki kubbeli oda, ortada eyvan ---
    for (const s of [-1, 1]) {
      kut('tas', B, -7.8, s < 0 ? K : 4.1, s < 0 ? -4.1 : G, 0, 8.4, { renk: MOLOZ }); dam(B, -7.8, s < 0 ? K : 4.1, s < 0 ? -4.1 : G, 8.4);
      y.govde('tugla', 3.45, 3.4, 0.7, 8, { x: -12.2, y: 8.6, z: s * 8.6, renk: '#c0a086', aci0: Math.PI / 8 });
      y.dilimli('kursun', kesit(3.2, 3.0), 18, 0.025, { x: -12.2, y: 9.25, z: s * 8.6, renk: KURSUN, alt: 2 });
    }
    kut('tas', B - 0.05, -7.8, -4.1, 4.1, 0, 9.1, { renk: MOLOZ });
    y.besikCati('kursun', 9.1, 8.3, 1.2, { x: -12.2, y: 9.1, z: 0, sacak: 0.15, renk: KURSUN });

    // --- kubbeli avlu ---
    kut('tas', -7.8, 7, K, -7.4, 0, 8.2, { renk: MOLOZ }); dam(-7.8, 7, K, -7.4, 8.2); kut('tas', -7.8, 0.6, 7.4, G, 0, 8.2, { renk: MOLOZ }); dam(-7.8, 0.6, 7.4, G, 8.2); kut('tas', 0.6, 7, 7.4, G, 0, 6.7, { renk: MOLOZ, ton: 0.95 }); dam(0.6, 7, 7.4, G, 6.7, 0.3);
    y.it(-0.4, 0, -0.1, 0, () => {
      kut('tugla', -7.5, 7.5, -7.5, 7.5, 7.5, 9.9, { renk: '#c0a086' }); y.kirmaCati('kursun', 15, 15, 0.5, { y: 9.92, sacak: 0.15, renk: KURSUN });
      y.govde('tugla', 7.75, 7.6, 1.7, 8, { y: 9.9, renk: '#c0a086', aci0: Math.PI / 8 }); y.govde('kursun', 7.8, 7.15, 0.3, 8, { y: 11.6, renk: KURSUN, aci0: Math.PI / 8 });
      y.dilimli('kursun', kesit(6.9, 6.7), 32, 0.016, { y: 11.7, renk: KURSUN, alt: 2 });
      // aydınlık feneri
      y.govde('duz', 2.3, 2.3, 2.0, 8, { y: 17.85, renk: '#efece4', aci0: Math.PI / 8 });
      for (let i = 0; i < 8; i++) y.it(0, 0, 0, i * Math.PI / 4, () => { y.kutu('ahsap', 1.0, 1.5, 0.08, { y: 18.2, z: 2.12, renk: '#8a5a3a' }); y.kutu('cam', 0.76, 1.25, 0.08, { y: 18.32, z: 2.16, renk: '#5c6058' }); });
      y.govde('ahsap', 2.85, 2.95, 0.18, 8, { y: 19.85, renk: SACAK, aci0: Math.PI / 8 }); y.govde('kursun', 2.95, 0.1, 0.7, 8, { y: 20.03, renk: '#565250', aci0: Math.PI / 8 });
    });

    // --- doğu: alçak ön bölüm, üstü açık giriş avlusu, cadde duvarı ---
    kut('tas', 7, D - 0.5, K, 1.6, 0, 4.4, { renk: MOLOZ }); dam(7, D - 0.5, K + 0.4, 1.6, 4.4, 0.35, { sacak: 0 });
    kut('tas', D - 0.8, D, K, G - KG, 0, 4.6, { renk: DUVAR }); kut('tas', D - 0.85, D + 0.05, K - 0.03, G - KG, 4.6, 5.05, { renk: '#cfc3ab' });
    kut('tas', D - 0.86, D + 0.1, K, G - KG, 0, 0.7, { renk: '#b9b1a2' });
    kut('tas', 7, D - 1.7, G - 0.6, G, 0, 3.2, { renk: MOLOZ }); kut('zemin', 7, D - 1.8, 1.6, G - 0.6, 0.02, 0.12, { renk: '#b9a497' });

    // --- taç kapı ---
    y.it(D + 0.25, 0, G - KG / 2, Math.PI / 2, () => {
      const y0 = 0.62, iy = { gen: 3.86, yuk: 6.95 - y0, tip: 'sivri' };
      kut('tas', -KG / 2, KG / 2, -2.3, -1.25, 0, KY, { renk: MOLOZ });
      for (const s of [-1, 1]) kut('tas', s < 0 ? -KG / 2 : 1.95, s < 0 ? -1.95 : KG / 2, -1.3, -0.02, 0, KY, { renk: '#cbbda5' });
      kut('tas', -2, 2, -1.3, -0.02, 6.95, KY, { renk: '#cbbda5' });
      const s = new THREE.Shape([[-KG / 2, 0], [KG / 2, 0], [KG / 2, KY], [-KG / 2, KY]].map(a => new THREE.Vector2(...a))), nis = { gen: 3.86, yuk: 6.95, tip: 'sivri' }; s.holes.push(kemerYolu(nis, 0.001));
      const uv = q => { const p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / KG + 0.5, p.getY(i) / KY); return q; };
      y.ekle(KM, uv(new THREE.ShapeGeometry(s, 10)), { uv: 'aynen', z: 0.03 });
      const arka = new THREE.PlaneGeometry(3.88, 4.62); arka.translate(0, 2.31, 0); y.ekle(KM, uv(arka), { uv: 'aynen', z: -1.18 });
      // mukarnas: yukarı çıktıkça öne taşan ve daralan sıralar
      const S = 6; for (let i = 0; i < S; i++) { const a = 4.6 + i * 0.4, t = (i + 0.5) / S, en = 3.86 * Math.sqrt(Math.max(0.05, 1 - Math.pow(t, 2.1))), z = -1.15 + i * 0.17; const p = new THREE.PlaneGeometry(en, 0.4), u = p.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, u.getX(k) * Math.max(1, Math.round(en / 0.42)) / 4); p.translate(0, a + 0.2, z); y.ekle(MK, p, { uv: 'aynen' }); const alt = new THREE.PlaneGeometry(en, 0.2); alt.rotateX(Math.PI / 2); alt.translate(0, a, z - 0.08); y.ekle('tas', alt, { renk: '#8f7f64' }); }
      const dolgu = new THREE.ShapeGeometry(new THREE.Shape(kemerYolu({ gen: 3.86, yuk: 2.36, tip: 'yuvarlak' }, 0).getPoints(8))); y.ekle('mermer', dolgu, { y: 4.6, z: -1.2, renk: '#d9cfba' });
      // ahşap altlı, metal kaplı eğimli saçak
      kut('ahsap', -KG / 2 - 0.42, KG / 2 + 0.42, -2.6, 0.62, KY + 0.02, KY + 0.16, { renk: SACAK });
      y.yuzler('kursun', [[[-4.5, KY + 0.16, 0.66], [4.5, KY + 0.16, 0.66], [4.5, KY + 0.42, 0.66], [-4.5, KY + 0.42, 0.66]], [[-4.5, KY + 0.42, 0.66], [4.5, KY + 0.42, 0.66], [4.5, KY + 0.75, -2.62], [-4.5, KY + 0.75, -2.62]], [[4.5, KY + 0.16, -2.62], [-4.5, KY + 0.16, -2.62], [-4.5, KY + 0.75, -2.62], [4.5, KY + 0.75, -2.62]], [[4.5, KY + 0.16, 0.66], [4.5, KY + 0.16, -2.62], [4.5, KY + 0.75, -2.62], [4.5, KY + 0.42, 0.66]], [[-4.5, KY + 0.16, -2.62], [-4.5, KY + 0.16, 0.66], [-4.5, KY + 0.42, 0.66], [-4.5, KY + 0.75, -2.62]]], { renk: '#5a5a58' });
      y.ince(() => {
        for (const x of [-2.18, 0, 2.18]) { const b = new THREE.IcosahedronGeometry(0.24, 1); y.ekle('tas', b, { x, y: x ? 6.62 : 7.42, z: 0.1, renk: '#5d5648' }); }
        for (const a of [-1, 1]) {
          y.dilimli('mermer', [[0.15, 0], [0.15, 2.5]], 6, 0.2, { x: a * 1.84, y: 1.05, z: 0.02, renk: '#d8ccb6', alt: 3 }); y.govde('mermer', 0.14, 0.26, 0.42, 8, { x: a * 1.84, y: 3.55, z: 0.02, renk: '#d8ccb6' }); y.kutu('mermer', 0.42, 0.35, 0.42, { x: a * 1.84, y: 0.7, z: 0, renk: '#d8ccb6' });
          kut('tas', a < 0 ? -KG / 2 - 0.1 : 1.62, a < 0 ? -1.62 : KG / 2 + 0.1, -0.1, 0.3, 0, 0.68, { renk: '#c9c3b5' }); kut('mermer', a < 0 ? -3.35 : 1.75, a < 0 ? -1.75 : 3.35, 0, 0.18, 0.68, 0.9, { renk: '#ddd3c0' });
        }
      });
      // güney yüzü: yıkılan bölümden kalan dişli moloz örgü
      y.ince(() => { const r = y.r; for (let i = 0; i < 12; i++) kut('tas', -KG / 2 - 0.12 - r() * 0.45, -KG / 2 + 0.1, -2.1 + r() * 0.5, -0.7 - r() * 0.5, 0.4 + i * 0.64, 0.95 + i * 0.64, { renk: MOLOZ, ton: 0.8 + r() * 0.3 }); });
    });

    y.ince(() => {
      // kafesli kare pencereler, batı ve kuzey yüzleri
      const pen = (x, z, don, yy, en = 0.9, b = 1.2) => y.it(x, 0, z, don, () => y.pencere(en, b, { y: yy, tip: 'sivri', soveRenk: '#d3bfa8', camRenk: '#55534c' }));
      for (const z of [-8.6, 8.6]) pen(B - 0.02, z, -Math.PI / 2, 4.6); pen(B - 0.07, 0, -Math.PI / 2, 4.2, 1.5, 2.3);
      for (const x of [-12.2, -4, 3]) { pen(x, K - 0.02, Math.PI, 5); pen(x, G + 0.02, 0, 5); }
      for (const x of [-2.6, 1.8]) for (const s of [-1, 1]) y.it(x, 0, -0.1 + s * 7.52, s < 0 ? Math.PI : 0, () => y.pencere(0.8, 0.95, { y: 8.75, soveRenk: '#d3bfa8', camRenk: '#6b6a62' }));
      y.kutu('ahsap', 0.1, 2.2, 1.2, { x: 7 + 0.02, y: 0.12, z: 5.2, renk: '#6b4630' });
      y.yuzler('ahsap', [[[7.1, 2.5, 8.6], [9.6, 2.5, 8.6], [9.6, 3.4, 5.2], [7.1, 3.4, 5.2]]], { renk: '#a5583f' }); for (const x of [7.2, 9.5]) y.kutu('ahsap', 0.12, 2.5, 0.12, { x, z: 8.5, renk: '#6b4630' });
      // güney bahçesinin alçak duvarı ve demir korkuluğu
      kut('tas', -10, D, G + 4.6, G + 5, 0, 1.0, { renk: '#a98f7c' }); kut('tas', D - 0.4, D, G + 0.1, G + 5, 0, 1.0, { renk: '#a98f7c' });
      for (let i = 0; i <= 26; i++) y.kutu('metal', 0.05, 0.95, 0.05, { x: -9.8 + i, y: 1, z: G + 4.8, renk: '#24282a' }); kut('metal', -9.9, D, G + 4.77, G + 4.83, 1.85, 1.9, { renk: '#24282a' });
      y.bayrak(D - 3, G + 3, 8, { boy: 1.2, don: 0.3 });
    });

    y.engel(-4.8, 0, 23.6, BOY, 10.5); y.engel(-0.4, -0.1, 13, 13, 20.5); y.engel(11.8, -5.9, 9.6, 15, 6); y.engel(D - 0.7, G - KG / 2, 3, 9, 9.3);
    y.lamba(D + 1.6, 0.8, G - KG / 2 - 3, '#ffe2b0', 3); y.lamba(D + 1.6, 0.8, G - KG / 2 + 3, '#ffe2b0', 3); y.lamba(-0.4, 19.1, 2.6, '#ffcf8a', 2.2); y.lamba(B - 1, 1, 0, '#ffd9a0', 2.6);
  });
  return y.bitir();
}

/** Kurşun kubbe kesiti */
function kesit(r, h, n = 9) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; p.push([r * Math.cos(t), h * Math.sin(t)]); } return p; }
