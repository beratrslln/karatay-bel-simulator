// Bosna Hersek Mahallesi'nin merkezi: Osmanlı Caddesi'ndeki iş merkezlerinin dükkân vitrinleri, Oval Çarşı'nın önündeki meydan (büfeler, masalar, ışık telleri) ve akşamları kurulan halay.
// GERÇEK (OpenStreetMap): caddenin, iş merkezlerinin ve meydandaki boşluğun yeri ve ölçüsü. TAHMİN: vitrinler, tabelalar, masalar, büfeler; dükkân adları genel addır, gerçek işletme değildir.
// Sahne oyuncu mahalleye yaklaşınca kurulur; her şey birkaç ağda toplanır. Işıklar ayrı ışık değildir: malzemenin kendisi parlar, yere düşen ışık saydam bir katmandır.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { insanlar, meydanIsik } from './insan.js'; import { Kalabalik } from './kalabalik.js'; import { rastgele } from './ortak.js'; import { sivil } from './sivil.js'; 
import { BUFE, HALAY, HALAY_KISI, MASA, halayVar, halayYeri, sandalye } from './mekan-kural.js'; import { HALAY_SURE, VURUS, halayYol } from './halay-durus.js';
const { PI, sin, cos, abs, max, min, hypot, floor } = Math, GOR = 900, KISI = 230, DUYUM = 110, OTURAN = 24, SAYI = HALAY_KISI + 2 + BUFE.length + OTURAN;
/** Vitrinler: [kenarın iki ucu, binanın içinden bir nokta, dükkânlar] */
const VITRIN = [
  [[2485, -15298], [2449.6, -15296], [2465, -15280], ['KIRTASİYE', 'DÖNER', 'FOTOKOPİ', 'PASTANE', 'TELEFON', 'KİTABEVİ']], [[2450, -15272], [2449, -15296], [2465, -15280], ['WAFFLE', 'OYUN SALONU', 'KAFE', 'TOST AYRAN']], [[2422.5, -15270], [2449, -15272], [2440, -15262], ['TERZİ', 'KUAFÖR', 'GÖZLÜK', 'ÇİÇEKÇİ']],
  [[2429.4, -15304.5], [2419.2, -15305.1], [2424, -15292], ['TATLICI', 'KAHVE']], [[2427.9, -15280.1], [2429.4, -15304.5], [2424, -15292], ['KİTAP KAFE', 'BOZACI', 'BÖREKÇİ', 'ÇİÇEKÇİ']], [[2419.2, -15305.1], [2417.8, -15280.7], [2424, -15292], ['BÜFE', 'MANAV', 'BERBER', 'TERZİ']],
  [[2365, -15286], [2316, -15284], [2340, -15270], ['BURGER', 'ÇİĞ KÖFTE', 'BİLGİSAYAR', 'ECZANE', 'KOKOREÇ', 'GİYİM', 'BERBER', 'KAHVALTI']], [[2368, -15403], [2350, -15402], [2350, -15415], ['MARKET', 'MANAV', 'PİDE']], [[2347, -15410], [2318, -15408.4], [2330, -15420], ['SPOR SALONU', 'DİL KURSU', 'ETÜT MERKEZİ', 'BÜFE']], [[2315, -15400], [2297, -15399], [2306, -15415], ['LOKANTA', 'TATLICI', 'KURUYEMİŞ']],
  [[2458, -15382], [2427, -15381], [2440, -15395], ['KAFE', 'KİTABEVİ', 'BİSİKLET', 'KURU TEMİZLEME', 'EMLAK']], [[2240, -15369], [2209.5, -15367], [2225, -15385], ['MOBİLYA', 'PERDE', 'ANAHTARCI', 'ELEKTRİK', 'EMLAK']],
  [[1952, -15322], [2079, -15359], [2010, -15365], ['GİYİM', 'AYAKKABI', 'KAFE', 'TELEFON', 'OYUNCAK', 'KİTABEVİ', 'BURGER', 'PİZZA', 'DONDURMA', 'GÖZLÜK', 'ECZANE', 'KUAFÖR', 'BİLGİSAYAR', 'TATLICI', 'MARKET', 'SPOR SALONU']]];
export const KAMPUS = [1342.5, -16404.5, 135 * PI / 180];
const RENK = ['#a3242c', '#1d5b8f', '#1e7a4c', '#c4571b', '#5a2d82', '#0f6f78', '#8d1f55', '#31363c'], LEVHA = [...new Set([...VITRIN.flatMap(v => v[3]), ...BUFE.map(b => b.ad.toLocaleUpperCase('tr'))])], SUT = 4, SAT = 16;
const levhaYer = ad => { const i = LEVHA.indexOf(ad); return [i % SUT / SUT, 1 - (floor(i / SUT) + 1) / SAT]; };

/** Renkli köşeli parçaları tek ağda toplayan küçük yazıcı */
class Yigin {
  constructor() { this.p = []; this.n = []; this.c = []; this.r = new THREE.Color(); }
  ek(g, renk, m) { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(m); const P = q.attributes.position, N = q.attributes.normal; this.r.set(renk); for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(this.r.r, this.r.g, this.r.b); } q.dispose(); }
  bitir() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return g; }
}
const D = new THREE.Object3D(), yer = (x, y, z, ry = 0, rx = 0, sx = 1, sy = 1, sz = 1) => { D.position.set(x, y, z); D.rotation.set(rx, ry, 0, 'YXZ'); D.scale.set(sx, sy, sz); D.updateMatrix(); return D.matrix; };
/** Yerel (sağ, yukarı, öne) noktası olan çerçeve: x, z yerde, a: önün baktığı yön (kuzeyden saat yönünde) */
const cerceve = (x, y, z, a) => { const o = new THREE.Matrix4().makeRotationY(PI - a).setPosition(x, y, z); return (lx, ly, lz, ry = 0, rx = 0, sx = 1, sy = 1, sz = 1) => yer(lx, ly, lz, ry, rx, sx, sy, sz).clone().premultiply(o); };
/** Köşeleri verilen dikdörtgenler: tabela ve ışık katmanı */
class Levha { constructor() { this.p = []; this.u = []; } ek(a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1) { for (const [q, u, v] of [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]) { this.p.push(...q); this.u.push(u, v); } } bitir() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.computeVertexNormals(); return g; } }
const tuval = (w, h, ciz) => { const t = document.createElement('canvas'); t.width = w; t.height = h; ciz(t.getContext('2d'), w, h); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; return d; };
const YAZI = 'Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif';
const levhaDoku = () => tuval(2048, 1024, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; LEVHA.forEach((ad, i) => { const x = i % SUT * 512, y = floor(i / SUT) * 64; g.fillStyle = RENK[(i * 5 + 1) % RENK.length]; g.fillRect(x, y, 512, 64); g.fillStyle = '#fff6e2'; g.font = `700 ${ad.length > 13 ? 40 : 48}px ${YAZI}`; g.fillText(ad, x + 256, y + 35, 480); }); });
/** Vitrin camının içi: raflar, tavan ışıkları, kapı */
const icDoku = () => tuval(512, 256, (g, w, h) => {
  const r = rastgele(5); for (let s = 0; s < 4; s++) { const x0 = s * 128; const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, ['#fff1cf', '#e8f3ff', '#ffe2bd', '#f4ffe9'][s]); a.addColorStop(1, '#8d7a63'); g.fillStyle = a; g.fillRect(x0, 0, 128, h); g.fillStyle = '#fffdf4'; for (const x of [16, 56, 96]) g.fillRect(x0 + x, 12, 20, 5);
    for (let k = 0; k < 4; k++) { const y = 74 + k * 38; g.fillStyle = '#5b4a3a'; g.fillRect(x0 + 6, y, 76, 4); for (let x = 9; x < 78; x += 5 + r() * 7) { g.fillStyle = `hsl(${r() * 360 | 0} 45% ${38 + r() * 30 | 0}%)`; const b = 10 + r() * 17; g.fillRect(x0 + x, y - b, 4 + r() * 5, b); } } g.fillStyle = '#3c3128'; g.fillRect(x0 + 6, 214, 76, 42); g.fillStyle = 'rgba(210,225,232,.5)'; g.fillRect(x0 + 90, 52, 34, 204); g.strokeStyle = '#30353a'; g.lineWidth = 4; g.strokeRect(x0 + 90, 52, 34, 204); g.lineWidth = 3; g.strokeRect(x0 + 1, 1, 126, 254); }
});
const isikDoku = () => tuval(64, 64, g => { const a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,222,176,.85)'); a.addColorStop(0.5, 'rgba(255,206,150,.36)'); a.addColorStop(1, 'rgba(255,196,130,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); });

/** Halay havası: dört turluk ezgi (sent, sekizlik sayısı); oyunun kendi ezgisidir */
const EZGI = [[0, 2], [150, 1], [300, 1], [500, 2], [300, 1], [500, 1], [700, 2], [500, 1], [300, 1], [500, 4], [700, 2], [500, 1], [700, 1], [850, 2], [700, 1], [500, 1], [700, 2], [500, 1], [300, 1], [500, 2], [300, 2], [500, 2], [300, 1], [500, 1], [700, 2], [500, 1], [300, 1], [150, 2], [300, 1], [150, 1], [0, 4], [300, 2], [150, 1], [300, 1], [500, 2], [300, 1], [150, 1], [0, 2], [-200, 1], [150, 1], [0, 4]], TUR = 4;
/** Davul ve zurnayı tek kanala işler; uzun iştir, arada durur. Bitince Float32Array döner */
export function* havaKur(calgi, hz = 24000) {
  const boy = TUR * HALAY_SURE, y = new Float32Array(boy * hz | 0), koy = (o, t, g) => { const b = t * hz | 0; for (let i = 0; i < o.length; i++) { y[(b + i) % y.length] += o[i] * g; } }, V = {}; for (const v of ['dum', 'tek']) V[v] = yield* calgi.davul({ vur: v, hz, sure: v === 'dum' ? 1 : 0.3, tohum: 311, sert: 0.75 });
  for (let o = 0; o < TUR * 2; o++) { const t = o * 4 * VURUS; for (const [b, g] of [[0, 1], [1.5, 0.75], [2, 0.95]]) koy(V.dum, t + b * VURUS, g); for (const [b, g] of [[1, 0.5], [3, 0.55], [3.5, 0.4], ...(o % 4 === 3 ? [[2.5, 0.4], [2.75, 0.35]] : [])]) koy(V.tek, t + b * VURUS, g); yield; }
  let t = 0; const nota = EZGI.map(([c, n], i) => { const u = n * VURUS / 2, s = EZGI[i + 1], q = { c, t, u: u - (s ? 0 : 0.08), g: n > 1 ? 0.85 : 0.72, bag: i > 0 && EZGI[i - 1][1] < 4 && n < 3, carp: n === 2 ? 150 : 0 }; t += u; return q; });
  koy(yield* calgi.zurna({ nota, sure: boy, hz, tohum: 7 }), 0, 0.42); let en = 0; for (const v of y) en = max(en, abs(v)); for (let i = 0; i < y.length; i++) y[i] *= 0.9 / (en || 1); return { y, hz };
}

const OYNAYAN = ['montlu', 'sacliKadin', 'kapusonlu', 'kotCeketli', 'hirkali', 'ogrenci', 'tunikli', 'montlu', 'kapusonlu'], CALAN = ['ceketli', 'hirkali'], SATAN = ['hirkali', 'kotCeketli', 'ceketli'], OTURANLAR = ['ogrenci', 'kapusonlu', 'kotCeketli', 'montlu', 'sacliKadin', 'tunikli', 'mantolu', 'hirkali'];
export class Bosna {
  /** o: { sahne, meydan, kutu: simgeler.kutu, zemin(x, z), isle, ses, saat(), ortak() → bütün oyuncularda aynı saat (sn), vakitler } */
  constructor(o) { this.o = o; this.kuruldu = false; this.t = 0; this.halay = false; this._carp(); }
  /** Masalar ve büfeler yürüyene engeldir; sahne kurulmadan da yerindedirler */
  _carp() {
    const ek = k => { const a = `${floor(k.x / 60)},${floor(k.z / 60)}`, K = this.o.kutu, l = K.get(a); l ? l.push(k) : K.set(a, [k]); }, Z = this.o.zemin; for (const m of MASA) { const y = Z(m.x, m.z); ek({ x: m.x, z: m.z, a: 0.33, b: 0.33, h: y + 0.95, y0: y - 0.5, cs: 1, sn: 0, ad: 'masa' }); }
    { const y = Z(KAMPUS[0], KAMPUS[1]); ek({ x: KAMPUS[0], z: KAMPUS[1], a: 5.7, b: 0.65, h: y + 3, y0: y - 0.5, cs: cos(KAMPUS[2]), sn: sin(KAMPUS[2]), ad: 'tabela' }); }
    for (const b of BUFE) { const y = Z(b.x, b.z); ek({ x: b.x, z: b.z, a: 1.7, b: 1, h: y + 2.6, y0: y - 0.5, cs: 1, sn: 0, ad: 'büfe' }); }
  }
  // ---------------------------------------------------------------- kurma
  _kur() {
    this.kuruldu = true; const G = this.G = new THREE.Group(), O = this.o, Z = O.zemin, Y = new Yigin(), T = new Levha(), C = new Levha(), I = new Levha(); G.name = 'bosna'; const kt = new THREE.BoxGeometry(1, 1, 1), sl = new THREE.CylinderGeometry(1, 1, 1, 10), top = new THREE.IcosahedronGeometry(1, 2), kon = new THREE.ConeGeometry(1, 1, 8, 1, true);
    const isik = (x, z, r) => { const q = (a, b) => [x + a * r, Z(x + a * r, z + b * r) + 0.075, z + b * r]; I.ek(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1)); };
    let say = 0; for (const [p, q, ic, ad] of VITRIN) {
      let dx = q[0] - p[0], dz = q[1] - p[1]; const L = hypot(dx, dz); dx /= L; dz /= L; let nx = -dz, nz = dx; if (nx * (ic[0] - p[0]) + nz * (ic[1] - p[1]) > 0) { nx = -nx; nz = -nz; } const a = Math.atan2(nx, -nz), W = L / ad.length;
      ad.forEach((s, i) => {
        const u = (i + 0.5) * W, x = p[0] + dx * u, z = p[1] + dz * u, y = min(Z(x + nx, z + nz), Z(x + dx * W / 2 + nx, z + dz * W / 2 + nz), Z(x - dx * W / 2 + nx, z - dz * W / 2 + nz)) + 0.06, m = cerceve(x, y, z, a), v = new THREE.Vector3(), n = (lx, ly, lz) => { v.set(lx, ly, lz).applyMatrix4(m(0, 0, 0)); return [v.x, v.y, v.z]; }, w = W / 2;
        for (const k of [-1, 1]) Y.ek(kt, '#4a4e52', m(k * (w - 0.12), 1.95, 0.16, 0, 0, 0.26, 3.9, 0.36)); Y.ek(kt, '#3a3d40', m(0, 0.2, 0.12, 0, 0, W - 0.4, 0.4, 0.26)); Y.ek(kt, '#2f3336', m(0, 3.42, 0.24, 0, 0, W - 0.16, 0.86, 0.42)); Y.ek(kt, '#8a8d8f', m(0, 3.94, 0.22, 0, 0, W, 0.12, 0.56));
        const c = (say * 7 + 3) % 4 / 4; C.ek(n(-w + 0.25, 0.4, 0.14), n(w - 0.25, 0.4, 0.14), n(w - 0.25, 2.98, 0.14), n(-w + 0.25, 2.98, 0.14), c, 0, c + 0.25, 1); const [lu, lv] = levhaYer(s), h = min(w - 0.2, 2.7); T.ek(n(-h, 3.05, 0.47), n(h, 3.05, 0.47), n(h, 3.79, 0.47), n(-h, 3.79, 0.47), lu + 0.002, lv + 0.001, lu + 1 / SUT - 0.002, lv + 1 / SAT - 0.001);
        if (say % 3 === 0) Y.ek(kt, RENK[(say * 3 + 2) % RENK.length], m(0, 2.86, 0.98, 0, 0.32, W - 0.5, 0.05, 1.3)); isik(x + nx * 2.4, z + nz * 2.4, 3.1); say++; });
    }
    // meydanın döşemesine yayılan ışık
    for (const [x0, x1, z0, z1] of [[2391, 2484, -15317, -15302], [2439, 2447, -15295, -15277]]) for (let x = x0; x <= x1; x += 9) for (let z = z0; z <= z1; z += 7.5) isik(x, z, 9.5);
    // masalar, sandalyeler, şemsiyeler
    MASA.forEach((m, i) => {
      const f = cerceve(m.x, Z(m.x, m.z) + 0.06, m.z, 0); Y.ek(sl, '#b98d5f', f(0, 0.74, 0, 0, 0, 0.42, 0.035, 0.42)); Y.ek(sl, '#2e3235', f(0, 0.37, 0, 0, 0, 0.035, 0.74, 0.035)); Y.ek(sl, '#2e3235', f(0, 0.02, 0, 0, 0, 0.24, 0.03, 0.24)); for (const [a, b] of [[0.18, 0.1], [-0.14, 0.16], [0.02, -0.2]]) { Y.ek(sl, '#8c2f14', f(a, 0.8, b, 0, 0, 0.026, 0.085, 0.026)); Y.ek(sl, '#eee8da', f(a, 0.762, b, 0, 0, 0.055, 0.01, 0.055)); }
      for (let k = 0; k < 4; k++) { const s = sandalye(m, k), c = cerceve(s.x, Z(s.x, s.z) + 0.06, s.z, s.bas), r = ['#a24b2a', '#2f6e6a', '#c9a24a'][i % 3]; Y.ek(kt, r, c(0, 0.45, 0, 0, 0, 0.42, 0.045, 0.42)); Y.ek(kt, r, c(0, 0.74, -0.2, 0, 0, 0.4, 0.24, 0.03)); for (const a of [-1, 1]) { Y.ek(kt, '#2e3235', c(a * 0.18, 0.22, 0.17, 0, 0, 0.03, 0.44, 0.03)); Y.ek(kt, '#2e3235', c(a * 0.18, 0.43, -0.2, 0, 0, 0.03, 0.86, 0.03)); } }
      if (i % 2 === 0) { Y.ek(sl, '#d8d3c6', f(0, 1.35, 0, 0, 0, 0.025, 2.7, 0.025)); Y.ek(kon, ['#b8322f', '#e8e0cc', '#2f6e6a'][i % 3], f(0, 2.6, 0, 0, 0, 1.75, 0.55, 1.75)); }
    });
    // büfeler: tezgâh, arka duvar, saçak, tabela
    for (const b of BUFE) {
      const m = cerceve(b.x, Z(b.x, b.z) + 0.03, b.z, b.a), r = { durum: '#a5381f', kahve: '#4b3527', cay: '#1f6b57' }[b.menu], v = new THREE.Vector3(), n = (x, y, z) => { v.set(x, y, z).applyMatrix4(m(0, 0, 0)); return [v.x, v.y, v.z]; }; Y.ek(kt, '#e4dccb', m(0, 1.3, -0.92, 0, 0, 3.3, 2.6, 0.1)); for (const a of [-1, 1]) { Y.ek(kt, r, m(a * 1.6, 1.3, 0, 0, 0, 0.1, 2.6, 1.9)); } Y.ek(kt, r, m(0, 0.5, 0.72, 0, 0, 3.1, 1, 0.45)); Y.ek(kt, '#c79c69', m(0, 1.03, 0.74, 0, 0, 3.3, 0.06, 0.62)); Y.ek(kt, r, m(0, 2.66, 0.25, 0, 0, 3.6, 0.1, 2.6)); Y.ek(kt, '#24282b', m(0, 2.95, 1.42, 0, 0, 3.5, 0.6, 0.12));
      const [lu, lv] = levhaYer(b.ad.toLocaleUpperCase('tr')); T.ek(n(-1.7, 2.7, 1.5), n(1.7, 2.7, 1.5), n(1.7, 3.2, 1.5), n(-1.7, 3.2, 1.5), lu + 0.002, lv + 0.001, lu + 1 / SUT - 0.002, lv + 1 / SAT - 0.001); isik(b.x, b.z - 2.6, 3.6);
      if (b.menu === 'durum') { Y.ek(sl, '#8d4a24', m(0.95, 1.6, -0.35, 0, 0, 0.2, 0.75, 0.2)); Y.ek(sl, '#6e3417', m(0.95, 1.35, -0.35, 0, 0, 0.15, 0.4, 0.15)); Y.ek(kt, '#9aa0a3', m(0.95, 1.02, -0.4, 0, 0, 0.7, 0.1, 0.6)); Y.ek(kt, '#9aa0a3', m(0.95, 1.55, -0.72, 0, 0, 0.7, 1, 0.08)); }
      else if (b.menu === 'kahve') { Y.ek(kt, '#b9bec1', m(0.9, 1.3, 0.55, 0, 0, 0.75, 0.48, 0.42)); for (let i = 0; i < 5; i++) Y.ek(sl, '#f2ede2', m(-1.2 + i * 0.16, 1.12, 0.75, 0, 0, 0.045, 0.12, 0.045)); } else { for (const a of [0.8, 1.15]) { Y.ek(sl, '#c08a3e', m(a, 1.27, 0.6, 0, 0, 0.13, 0.42, 0.13)); Y.ek(sl, '#d9b36a', m(a, 1.55, 0.6, 0, 0, 0.07, 0.14, 0.07)); } for (let i = 0; i < 6; i++) Y.ek(sl, '#8c2f14', m(-1.25 + i * 0.15, 1.11, 0.75, 0, 0, 0.028, 0.09, 0.028)); }
    }
    // direkler ve aralarındaki ışık telleri
    const tel = [], ampul = new Yigin(), dir = [[2387.5, -15301], [2387.5, -15318.6], [2404, -15301], [2404, -15318.6], [2421, -15301], [2421, -15318.6], [2450.5, -15303], [2450.5, -15317.5], [2471, -15303], [2471, -15316.5]], bag = [[0, 3], [1, 2], [2, 5], [3, 4], [0, 1], [4, 5], [4, 6], [5, 7], [6, 9], [7, 8], [6, 7], [8, 9], [0, 2], [2, 4], [1, 3], [3, 5]], H = 4.4;
    for (const [x, z] of dir) { const y = Z(x, z); Y.ek(sl, '#33383c', yer(x, y + H / 2, z, 0, 0, 0.055, H + 0.1, 0.055)); Y.ek(sl, '#33383c', yer(x, y + 0.12, z, 0, 0, 0.16, 0.24, 0.16)); isik(x, z, 5.4); }
    for (const [i, j] of bag) { const a = dir[i], b = dir[j], L = hypot(b[0] - a[0], b[1] - a[1]), n = floor(L / 0.9), ya = Z(a[0], a[1]) + H, yb = Z(b[0], b[1]) + H; let e = null; for (let k = 0; k <= n; k++) { const u = k / n, q = [a[0] + (b[0] - a[0]) * u, ya + (yb - ya) * u - 0.055 * L * 4 * u * (1 - u) * 0.5, a[1] + (b[1] - a[1]) * u]; if (e) tel.push(...e, ...q); e = q; if (k && k < n) ampul.ek(top, '#ffffff', yer(q[0], q[1] - 0.07, q[2], 0, 0, 0.055, 0.075, 0.055)); } }
    // saksılar: meydanın kenarında
    for (const [x, z] of [[2436, -15319], [2442, -15319], [2448, -15319], [2478, -15303], [2484, -15303], [2438.5, -15277], [2447, -15277]]) { const y = Z(x, z); Y.ek(kt, '#8f8a80', yer(x, y + 0.3, z, 0, 0, 1.5, 0.6, 0.6)); for (let k = 0; k < 7; k++) Y.ek(top, k % 3 ? '#3f6b2d' : '#b4476a', yer(x - 0.6 + k * 0.2, y + 0.66 + (k % 2) * 0.06, z + (k % 3 - 1) * 0.13, k, 0, k % 3 ? 0.17 : 0.09, k % 3 ? 0.14 : 0.2, k % 3 ? 0.17 : 0.09)); }
    // davul ve zurna
    const mal = this.mal = { boya: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide }), levha: null, cam: null, ampul: new THREE.MeshBasicMaterial({ color: '#8d8370' }), isik: new THREE.MeshBasicMaterial({ map: isikDoku(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }) };
    mal.boya.customProgramCacheKey = () => 'bosna-boya'; mal.boya.onBeforeCompile = s => { s.uniforms.sMeydan = meydanIsik; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sMeydan;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.76, 0.5) * sMeydan * 0.42;'); };
    const ld = levhaDoku(), cd = icDoku(); mal.levha = new THREE.MeshStandardMaterial({ map: ld, emissiveMap: ld, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.5 }); mal.cam = new THREE.MeshStandardMaterial({ map: cd, emissiveMap: cd, emissive: '#ffffff', emissiveIntensity: 0, color: '#8f9aa3', roughness: 0.12, metalness: 0.2 });
    const koy = (g, m, ad, golge) => { const n = new THREE.Mesh(g, m); n.name = ad; n.castShadow = !!golge; n.receiveShadow = m === mal.boya || m === mal.cam; n.matrixAutoUpdate = false; G.add(n); return n; }; koy(Y.bitir(), mal.boya, 'bosna-boya', true); koy(T.bitir(), mal.levha, 'bosna-levha'); koy(C.bitir(), mal.cam, 'bosna-cam'); koy(ampul.bitir(), mal.ampul, 'bosna-ampul'); this.isik = koy(I.bitir(), mal.isik, 'bosna-isik'); this.isik.renderOrder = 3;
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tel, 3)); const tl = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: '#23272a' })); tl.matrixAutoUpdate = false; tl.name = 'bosna-tel'; G.add(tl);
    { const S = new Yigin(), Q = new Yigin(); S.ek(sl, '#9c4a22', yer(0, 0, 0, 0, 0, 0.27, 0.34, 0.27)); for (const a of [-1, 1]) { S.ek(sl, '#efe3c6', yer(0, a * 0.175, 0, 0, 0, 0.268, 0.012, 0.268)); S.ek(sl, '#3b2415', yer(0, a * 0.15, 0, 0, 0, 0.285, 0.035, 0.285)); } Q.ek(new THREE.CylinderGeometry(0.018, 0.05, 0.34, 10), '#5b3118', yer(0, 0, 0)); Q.ek(new THREE.CylinderGeometry(0.004, 0.006, 0.06, 6), '#d8b46a', yer(0, 0.19, 0)); this.davul = new THREE.Mesh(S.bitir(), mal.boya); this.zurna = new THREE.Mesh(Q.bitir(), mal.boya); this.davul.castShadow = true; G.add(this.davul, this.zurna); }
    for (const g of [kt, sl, top, kon]) g.dispose(); this.o.isle(G); this.o.sahne.add(G); this._kisiKur();
  }
  _kisiKur() {
    const ins = insanlar(SAYI, rastgele(83)), M = this.o.meydan.ins.material; ins.material.dispose(); ins.material = M; const K = this.K = new Kalabalik(ins); K.zemin = this.o.zemin; K.grup.name = 'bosna-kisi'; this.kim = [...OYNAYAN, ...CALAN, ...SATAN, ...Array.from({ length: OTURAN }, (_, i) => OTURANLAR[i * 5 % 8])]; this.kim.forEach((ad, i) => K.tur(i, ad)); for (let i = 0; i < SAYI; i++) K.koy(i, 1e5, 0, 0, 0); this.o.isle(K.grup); this.o.sahne.add(K.grup);
    // masalarda oturanlar: oyuncuya ayrılan ilk sekiz sandalye boş kalır
    const r = rastgele(29), l = MASA.flatMap((m, i) => [0, 1, 2, 3].filter(k => k || i > 7).map(k => ({ ...sandalye(m, k), u: r() }))).sort((a, b) => a.u - b.u); this.yerler = l.slice(0, OTURAN);
  }
  /** Kampüs girişindeki taş tabela: tramvay durağının yanında, yola bakar. Yeri boş bir yol kenarıdır; biçimi tahmindir */
  _kampusKur() {
    const [X, Z0, A] = KAMPUS, G = this.kampus = new THREE.Group(), Y = new Yigin(), kt = new THREE.BoxGeometry(1, 1, 1), m = cerceve(X, this.o.zemin(X, Z0) - 0.1, Z0, A); Y.ek(kt, '#b9ae98', m(0, 1.15, 0, 0, 0, 10, 2.3, 0.7)); Y.ek(kt, '#8f8470', m(0, 0.25, 0.1, 0, 0, 10.8, 0.5, 1.3)); Y.ek(kt, '#8f8470', m(0, 2.36, 0, 0, 0, 10.3, 0.14, 0.9)); for (const a of [-1, 1]) Y.ek(kt, '#a59a84', m(a * 5.3, 1.6, 0, 0, 0, 0.9, 3.2, 0.9));
    const d = tuval(1024, 192, (g, w, h) => { g.fillStyle = '#1b2f4d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3ead2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 88px ${YAZI}`; g.fillText('SELÇUK ÜNİVERSİTESİ', w / 2, 76, 960); g.font = `400 40px ${YAZI}`; g.fillText('Alaeddin Keykubat Kampüsü', w / 2, 148, 900); }), y = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.69).applyMatrix4(m(0, 1.3, 0.37)), new THREE.MeshStandardMaterial({ map: d, emissiveMap: d, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.6 })), t = new THREE.Mesh(Y.bitir(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
    t.castShadow = t.receiveShadow = true; this.kampusYazi = y.material; for (const n of [t, y]) { n.matrixAutoUpdate = false; n.name = 'kampus-tabela'; G.add(n); } kt.dispose(); this.o.isle(G); this.o.sahne.add(G);
  }
  // ---------------------------------------------------------------- her karede
  guncelle(kam, zaman, dt) {
    const ku = hypot(kam.x - KAMPUS[0], kam.z - KAMPUS[1]) < GOR; if (ku && !this.kampus) this._kampusKur(); if (this.kampus) { this.kampus.visible = ku; this.kampusYazi.emissiveIntensity = 0.05 + 0.7 * evren[3]; }
    const u = hypot(kam.x - 2300, kam.z + 15320); if (u > GOR) { meydanIsik.value = 0; if (this.kuruldu) { this.G.visible = false; this.K.grup.visible = false; } this._muzik(1e9, dt); return; } if (!this.kuruldu) this._kur(); this.t += dt; const O = this.o, g = evren[3], M = this.mal, saat = O.saat(); this.G.visible = true;
    M.levha.emissiveIntensity = 0.1 + 0.95 * g; M.cam.emissiveIntensity = 0.12 + 0.9 * g; M.ampul.color.setRGB(0.5 + 3 * g, 0.45 + 2.1 * g, 0.36 + 0.95 * g); M.isik.opacity = 0.19 * g; meydanIsik.value = g * max(0, min(1, (190 - hypot(kam.x - 2435, kam.z + 15308)) / 80)); this.isik.visible = g > 0.03; this.halay = halayVar(saat, O.vakitler); const T = O.ortak(); this._kisiler(hypot(kam.x - 2425, kam.z + 15308), zaman, T, saat); this._muzik(this.halay ? hypot(kam.x - HALAY.x, kam.z - HALAY.z) : 1e9, dt, T);
  }
  _kisiler(u, zaman, T, saat) {
    const K = this.K, Z = this.o.zemin; if (u > KISI) { K.grup.visible = false; this.davul.visible = this.zurna.visible = false; return; } K.grup.visible = true; const poz = !sivil.kapali && !!K.canli && sivil.hazirMi(), h = this.halay, yol = halayYol(T); let i = 0; const koy = (x, z, bas, har, faz = null) => { K.hareket(i, har); const s = K.dav.s[i]; if (faz !== null && s.d1 === har) s.k1 = faz - (K.dav.t || 0); K.koy(i, x, Z(x, z) + 0.064, z, PI - bas); i++; }, yok = () => { K.koy(i++, 1e5, 0, 0, 0); };
    for (let k = 0; k < HALAY_KISI; k++) if (h) { const y = halayYeri(k, yol); koy(y.x, y.z, y.bas, 'halay', T % HALAY_SURE); } else yok();
    for (let k = 0; k < 2; k++) if (h) { const x = HALAY.x + (k ? 0.75 : -0.75), z = HALAY.z + 0.3, orta = halayYeri(4, yol), bas = Math.atan2(orta.x - x, z - orta.z); /* çalgıcılar oynayanların ortasına bakar, halayla birlikte döner */ koy(x, z, bas, k ? 'zurnaCal' : 'davulCal', T % (VURUS * 4)); const s = sin(bas), c = -cos(bas), y = Z(x, z) + 0.064, n = k ? this.zurna : this.davul; n.visible = poz; if (k) { n.position.set(x + s * 0.4, y + 1.36, z + c * 0.4); n.rotation.set(-1.2, PI - bas, 0, 'YXZ'); } else { n.position.set(x + s * 0.36, y + 0.98, z + c * 0.36); n.rotation.set(0, PI - bas, 0, 'YXZ'); n.rotateZ(PI / 2 - 0.25); } } else { yok(); (k ? this.zurna : this.davul).visible = false; }
    for (const b of BUFE) koy(b.x - 0.15, b.z + 0.12, 0, 'bekle'); const n = poz ? saat >= 1.5 && saat < 7 ? 0 : saat < 11 ? 9 : OTURAN : 0; this.yerler.forEach((y, k) => k < n ? koy(y.x, y.z, y.bas, 'sandalye') : yok()); K.zaman.value = zaman; K.olcek = max(0.6, innerHeight * min(2, devicePixelRatio || 1) / 1080);
  }
  // ---- halay havası: herkeste aynı saatten çalar, uzaklaşınca susar
  _muzik(u, dt, T = 0) {
    const S = this.o.ses, k = S?.k, yakin = u < DUYUM; if (yakin !== !!this.kisik && k) { this.kisik = yakin; S.muzikKat?.(yakin ? 0.12 : 1); }
    if (!yakin || !k) { if (this.kay) { const g = this.kz.gain; g.setTargetAtTime(0, k.currentTime, 0.25); const s = this.kay; this.kay = null; s.stop(k.currentTime + 1.5); s.onended = () => s.disconnect(); } return; }
    if (!this.tampon) { if (this.is === undefined) { this.is = null; import('./hikaye/muzik/calgi-ek.js').then(m => { this.is = havaKur(m); }).catch(h => console.warn('halay havası:', h.message)); } if (!this.is) return; const son = performance.now() + 3; let e; do e = this.is.next(); while (!e.done && performance.now() < son); if (!e.done) return; const b = this.tampon = k.createBuffer(1, e.value.y.length, e.value.hz); b.copyToChannel(e.value.y, 0); this.is = null; }
    const sure = TUR * HALAY_SURE; if (!this.kz) { this.kz = k.createGain(); this.kz.gain.value = 0; this.sz = k.createBiquadFilter(); this.sz.type = 'lowpass'; this.sz.frequency.value = 9000; this.sz.connect(this.kz); this.kz.connect(S.ana); }
    if (!this.kay) { const s = this.kay = k.createBufferSource(); s.buffer = this.tampon; s.loop = true; s.connect(this.sz); this.bas = k.currentTime + 0.05 - T % sure; s.start(k.currentTime + 0.05, T % sure); }
    const hiz = S.ana && dt > 0 ? 1 : 0; this.kz.gain.setTargetAtTime(hiz * 0.34 * min(1, 9 / max(9, u)) * (1 - max(0, u - 75) / (DUYUM - 75)), k.currentTime, 0.2); this.sz.frequency.setTargetAtTime(max(1500, 9500 - u * 75), k.currentTime, 0.2);
    // kare atlayınca ya da sekme uyuyunca kayan müzik yeniden hizalanır
    const f = ((k.currentTime - this.bas - T) % sure + sure * 1.5) % sure - sure / 2; if (abs(f) > 0.12 && (this.say_ = (this.say_ || 0) + 1) > 30) { this.say_ = 0; const s = this.kay; this.kay = null; s.stop(); s.disconnect(); }
  }
}
