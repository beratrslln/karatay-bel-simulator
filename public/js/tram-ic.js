// Tramvayın içi: koltuklar, tutamaklar, taban, tavan ışığı, camlar ve ayakta duran yolcular. Yalnız binilen ya da hemen yakındaki tek tramvayda çizilir.
// Geometri tramvay.js'in kurucusuyla (Kap) örülür ve onun malzemesiyle boyanır; yolcular insan.js'in insanlarıdır. Koltukların yeri tram-plan.js'ten gelir.
import * as THREE from 'three';
import { rastgele } from './ortak.js'; import { insanlar } from './insan.js';
import { Kap, ornekKur, ornekYaz } from './tramvay.js'; import { KORUK } from './tram-tarife.js'; import { PLAN, UCLAR, TABAN, TAVAN, DUVAR, GEC, KABIN, MINDER, yolcular } from './tram-plan.js';

const W = 1.2, ALT = 1.16, UST = 2.36, GRI = [0.36, 0.37, 0.37], ACIK = [0.52, 0.53, 0.52], KOYU = [0.05, 0.052, 0.056], SIYAH = [0.012, 0.012, 0.014], ZEMIN = [0.075, 0.08, 0.088], KUMAS = [0.008, 0.095, 0.115], SARI = [0.72, 0.4, 0.012], CELIK = [0.55, 0.56, 0.57];
// bölüm türü başına pencereler ve kapılar (dıştaki açıklıklarla aynı): [z0, z1]
const PEN = [[[-1.89, -0.45], [-0.39, 1.13]], [[-1.17, -0.03], [0.03, 1.17]], [[-1.815, -0.625], [-0.565, 0.565], [0.625, 1.815]]], KAPI = [[[1.18, 2.17]], [[-2.68, -1.23], [1.23, 2.68]], []];

/** cam: saydam parçalar (true) ya da katı yüzeyler (false) */
export function icGeo(cam) { const a = icGeoAdim(cam); let s; while (!(s = a.next()).done); return s.value; }
/** Aynı iş bölüm bölüm: hepsi birden kurulursa oyun bir an durur, arka planda aralara kare girer */
export function* icGeoAdim(cam) {
  const K = new Kap(), o = (bol, renk, puruz = 0.5, tur2 = 0) => ({ tur: 13, bol, renk, har: tur2, ek: puruz });
  const boru = (a, b, r, n, q) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), e = d.map(v => v / l), y = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let s = [e[1] * y[2] - e[2] * y[1], e[2] * y[0] - e[0] * y[2], e[0] * y[1] - e[1] * y[0]]; const m = Math.hypot(...s); s = s.map(v => v / m); const t = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]], k = K.say; for (let i = 0; i <= n; i++) { const c = Math.cos(i / n * Math.PI * 2), u = Math.sin(i / n * Math.PI * 2), N = s.map((v, j) => v * c + t[j] * u); K.kose(a.map((v, j) => v + N[j] * r), N, [0, 0], q); K.kose(b.map((v, j) => v + N[j] * r), N, [0, 0], q); } for (let i = 0; i < n; i++) { const j = k + i * 2; K.i.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); } };
  // içeri bakan düşey yüz (s: hangi yan)
  const yanYuz = (s, x, y0, y1, z0, z1, q) => s > 0 ? K.dort([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], q) : K.dort([-x, y0, z1], [-x, y0, z0], [-x, y1, z0], [-x, y1, z1], q);
  const enYuz = (yon, x0, x1, y0, y1, z, q, uv) => yon > 0 ? K.dort([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], q, uv) : K.dort([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], q, uv);
  const yat = (yon, x0, x1, y, z0, z1, q) => yon > 0 ? K.dort([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], q) : K.dort([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], q);

  // ---- koltuk: kumaş kaplı ön yüz, gri kabuk; yandan görünüşü [ileri, yükseklik]
  const ON = [[0.2, 0.4], [0.245, 0.42], [0.25, 0.45], [0.22, 0.47], [0.1, 0.463], [-0.08, 0.45], [-0.15, 0.462], [-0.185, 0.52], [-0.205, 0.65], [-0.235, 0.85], [-0.262, 1.02], [-0.276, 1.06]], ARKA = [[-0.276, 1.06], [-0.298, 1.05], [-0.302, 1.0], [-0.272, 0.8], [-0.246, 0.6], [-0.225, 0.45], [-0.17, 0.4], [0.2, 0.4]];
  const koltuk = (bol, [x, z, a]) => {
    const s = Math.sin(a), c = Math.cos(a), P = (l, y, w) => [x + w * s + l * c, TABAN + y + (MINDER - 0.46), z + w * c - l * s], E = 0.215, kab = o(bol, [0.12, 0.125, 0.135], 0.42), kum = o(bol, KUMAS, 0.9, 2); let yol = [0]; for (let i = 1; i < ON.length; i++) yol.push(yol[i - 1] + Math.hypot(ON[i][0] - ON[i - 1][0], ON[i][1] - ON[i - 1][1]));
    K.izgara(1, ON.length - 1, (i, j) => [...P(i ? E : -E, ON[j][1], ON[j][0]), (i ? E : -E) / 10.24, yol[j] / 8.96], kum); K.izgara(1, ARKA.length - 1, (i, j) => P(i ? E : -E, ARKA[j][1], ARKA[j][0]), kab);
    for (const l of [-E, E]) { const q = (p, r, t, u) => l > 0 ? K.dort(P(l, ...p), P(l, ...r), P(l, ...t), P(l, ...u), kab) : K.dort(P(l, ...u), P(l, ...t), P(l, ...r), P(l, ...p), kab), arkaW = y => { for (let i = 1; i < 6; i++) if (ARKA[i + 1][1] <= y) { const [w0, y0] = ARKA[i], [w1, y1] = ARKA[i + 1]; return w0 + (w1 - w0) * (y - y0) / (y1 - y0); } return -0.2; }; for (let j = 1; j < 6; j++) { const [w0, y0] = ON[j], [w1, y1] = ON[j + 1]; if (w0 > w1) q([0.4, w1], [0.4, Math.min(w0, 0.2)], [y0, w0], [y1, w1]); } for (let j = 6; j < ON.length - 2; j++) { const [w0, y0] = ON[j], [w1, y1] = ON[j + 1]; q([y0, arkaW(y0)], [y0, w0], [y1, w1], [y1, arkaW(y1)]); } }
    const sr = o(bol, SARI, 0.3); boru(P(-0.13, 1.115, -0.285), P(0.13, 1.115, -0.285), 0.013, 6, sr); for (const l of [-0.13, 0.13]) boru(P(l, 1.04, -0.285), P(l, 1.115, -0.285), 0.013, 6, sr);
  };
  const bolum = bol => {
    const [z0, z1] = UCLAR[bol], pl = PLAN[bol], pen = PEN[bol], kap = KAPI[bol], duvar = o(bol, GRI, 0.5), acik = o(bol, ACIK, 0.45), siy = o(bol, SIYAH, 0.35), sari = o(bol, SARI, 0.28), celik = o(bol, CELIK, 0.32, 1);
    if (cam) { const C = { tur: 18, bol, renk: [0.016, 0.022, 0.022] }; for (const s of [-1, 1]) { for (const [a, b] of pen) yanYuz(s, 1.245, ALT, 2.5, a, b, C); } for (const [x0, x1, z] of pl.cam) { enYuz(1, x0 + 0.02, x1, 1.16, 1.98, z + 0.004, C); enYuz(-1, x0 + 0.02, x1, 1.16, 1.98, z - 0.004, C); }
      for (const s of [-1, 1]) for (const [a, b] of kap) { const c = bol ? [[a + 0.01, (a + b) / 2 - 0.004, -1], [(a + b) / 2 + 0.004, b - 0.01, 1]] : [[a + 0.01, b - 0.01, -1]]; for (const [p, q, yon] of c) yanYuz(s, 1.25, 0.42, 2.52, p + 0.06, q - 0.06, { ...C, har: yon, ek: q - p }); } return; }
    // taban, tavan, üst köşe kavisi, ışık şeritleri
    yat(1, -W, W, TABAN, z0, z1, o(bol, ZEMIN, 0.62)); const TX = [1.2, 1.19, 1.12, 0.98, 0.7, 0], TY = [UST, 2.42, 2.485, 2.51, TAVAN, TAVAN]; for (const s of [-1, 1]) K.izgara(1, 5, (i, j) => [s * TX[j], TY[j], i ? z1 : z0], acik, s < 0);
    for (const s of [-1, 1]) { yat(-1, s * 0.62 - 0.075, s * 0.62 + 0.075, TAVAN - 0.012, z0 + 0.08, z1 - 0.08, { tur: 14, bol, renk: [0.9, 0.9, 0.88] }); for (const k of [-1, 1]) K.kutu(Math.min(s * 0.62 + k * 0.075, s * 0.62 + k * 0.095), Math.max(s * 0.62 + k * 0.075, s * 0.62 + k * 0.095), TAVAN - 0.02, TAVAN, z0 + 0.06, z1 - 0.06, acik, { alt: true }); } yat(-1, -0.06, 0.06, TAVAN - 0.003, z0 + 0.1, z1 - 0.1, o(bol, KOYU, 0.7));
    // yan duvarlar: pencere altı kaplama, direkler, pencere çerçevesi, kapı kasası
    for (const s of [-1, 1]) {
      const kapali = []; let b = z0; for (const [p, q] of [...kap].sort((x, y) => x[0] - y[0])) { kapali.push([b, p]); b = q; } kapali.push([b, z1]);
      for (const [p, q] of kapali) { yanYuz(s, W, TABAN + 0.09, ALT, p, q, duvar); yanYuz(s, W - 0.012, TABAN, TABAN + 0.1, p, q, siy); const pn = pen.filter(v => v[0] >= p - 0.01 && v[1] <= q + 0.01); let e = p; for (const [u, v] of [...pn, [q, q]]) { if (u - e > 0.004) yanYuz(s, W, ALT, UST, e, u, siy); e = v; }
        for (const [u, v] of pn) { const X = [s * W, s * 1.265].sort((x, y) => x - y); yat(1, ...X, ALT, u, v, siy); yat(-1, ...X, UST, u, v, siy); enYuz(1, ...X, ALT, UST, u, siy); enYuz(-1, ...X, ALT, UST, v, siy); } }
      for (const [p, q] of kap) { const X = [s * W, s * 1.265].sort((x, y) => x - y); enYuz(1, ...X, TABAN, UST, p, celik); enYuz(-1, ...X, TABAN, UST, q, celik); yat(-1, ...X, UST, p, q, siy); yat(1, ...X, TABAN, p, q, celik); yat(1, ...[s * 1.12, s * W].sort((x, y) => x - y), TABAN + 0.003, p + 0.02, q - 0.02, sari);
        const c = bol ? [[p + 0.01, (p + q) / 2 - 0.004, -1], [(p + q) / 2 + 0.004, q - 0.01, 1]] : [[p + 0.01, q - 0.01, -1]]; for (const [u, v, yon] of c) { const k = { tur: 17, bol, renk: [0.03, 0.032, 0.035], har: yon, ek: v - u }; yanYuz(s, 1.24, 0.31, 0.43, u, v, k); yanYuz(s, 1.24, 2.5, 2.64, u, v, k); yanYuz(s, 1.24, 0.43, 2.5, u, u + 0.065, k); yanYuz(s, 1.24, 0.43, 2.5, v - 0.065, v, k); yanYuz(s, 1.238, 1.29, 1.33, u, v, { ...k, renk: SARI }); } }
    }
    // bölümün uçları: körük geçidinin çerçevesi
    for (const [z, yon] of [[z0, 1], [z1, -1]]) { if (bol === 0 && yon < 0) continue; const z2 = z + yon * 0.012; for (const s of [-1, 1]) enYuz(yon, ...[s * GEC, s * W].sort((x, y) => x - y), TABAN, UST + 0.06, z2, duvar); enYuz(yon, -W, W, 2.2, TAVAN, z2 + yon * 0.002, acik); for (const s of [-1, 1]) K.kutu(Math.min(s * GEC, s * (GEC + 0.035)), Math.max(s * GEC, s * (GEC + 0.035)), TABAN, 2.2, Math.min(z, z + yon * 0.03), Math.max(z, z + yon * 0.03), siy); K.kutu(-GEC, GEC, 2.165, 2.2, Math.min(z, z + yon * 0.03), Math.max(z, z + yon * 0.03), siy, { alt: true });
      // körüğün içi: yarısı bu bölümden; ortadaki halka komşu bölümle birleşir (tramvay.js köşe gölgelendiricisi)
      const L = [[-0.92, 0.355], [-0.965, 0.8], [-0.965, 1.8], [-0.92, 2.15], [-0.72, 2.32], [0, 2.37], [0.72, 2.32], [0.92, 2.15], [0.965, 1.8], [0.965, 0.8], [0.92, 0.355]], fark = yon > 0 ? 1 : -1, d = -yon; K.izgara(L.length - 1, 4, (i, j) => [L[i][0], L[i][1], z + d * j / 4 * KORUK / 2, j / 4, 0], (i, j) => ({ tur: 19, bol, renk: [0.17, 0.175, 0.18], har: fark, ek: j / 4 }), d < 0);
      K.izgara(2, 1, (i, j) => [[-0.94, 0, 0.94][i], TABAN - 0.001, z + d * j * KORUK / 2, 0, 0], (i, j) => ({ tur: 19, bol, renk: [0.1, 0.103, 0.107], har: fark, ek: j }), d > 0); }
    // koltuklar, altlarındaki sandık ve teker yuvaları
    pl.koltuk.forEach(k => koltuk(bol, k)); const S = new Map(); for (const [x, z, a] of pl.koltuk) { const n = `${z.toFixed(2)} ${Math.sign(x)}`, q = S.get(n) || S.set(n, [9, -9, z, a]).get(n); q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); }
    for (const [x0, x1, z, a] of S.values()) { const yan = Math.abs(Math.sin(a)) > 0.5; yan ? K.kutu(x0 - 0.25, x0 + 0.05, TABAN, TABAN + 0.4, z - 0.2, z + 0.2, duvar) : K.kutu(x0 > 0 ? x0 - 0.08 : -W, x0 > 0 ? W : x1 + 0.08, TABAN, TABAN + 0.4, Math.min(z - Math.cos(a) * 0.24, z + Math.cos(a) * 0.08), Math.max(z - Math.cos(a) * 0.24, z + Math.cos(a) * 0.08), duvar); }
    if (bol !== 1) for (const s of [-1, 1]) for (const z of [-0.925, 0.925]) K.kutu(s > 0 ? 0.62 : -W, s > 0 ? W : -0.64, TABAN, 0.7, z - 0.315, z + 0.315, duvar, { pah: 0.02 });
    for (const [x0, x1, a, b, h] of pl.dolap) K.kutu(x0, x1, TABAN, TABAN + h, a, b, acik, { pah: 0.012 }); if (bol === 1) for (const s of [-1, 1]) for (const k of [-1, 1]) K.kutu(s > 0 ? 0.82 : -W, s > 0 ? W : -0.82, TABAN, 2.4, k > 0 ? 2.74 : z0, k > 0 ? z1 : -2.74, acik, { pah: 0.01 });
    // rüzgârlıklar: altı kapalı, üstü cam, çelik çerçeve
    for (const [x0, x1, z] of pl.cam) { K.kutu(x0, x1, TABAN + 0.06, 1.14, z - 0.014, z + 0.014, duvar, { alt: true }); const ic = Math.abs(x0) < Math.abs(x1) ? x0 : x1, dis = ic === x0 ? x1 : x0; boru([ic, TABAN, z], [ic, 2.0, z], 0.016, 8, celik); boru([ic, 2.0, z], [dis, 2.0, z], 0.016, 8, celik); }
    // tutamaklar: sarı direkler, tavandaki borular, askılar, durak düğmeleri
    for (const [x, z] of pl.direk) { boru([x, TABAN, z], [x, TAVAN, z], 0.0175, 10, sari); K.kutu(x - 0.03, x + 0.03, 1.36, 1.5, z - 0.03, z + 0.03, siy, { pah: 0.004, alt: true }); K.kutu(x - 0.018, x + 0.018, 1.405, 1.455, z - 0.034, z + 0.034, o(bol, [0.5, 0.02, 0.015], 0.3)); K.kutu(x - 0.034, x + 0.034, 1.405, 1.455, z - 0.018, z + 0.018, o(bol, [0.5, 0.02, 0.015], 0.3)); }
    for (const s of [-1, 1]) { const x = s * 0.44, a = z0 + 0.16, b = z1 - 0.16; boru([x, 2.12, a], [x, 2.12, b], 0.0165, 8, sari); for (const z of [a, (a + b) / 2, b]) boru([x, 2.12, z], [x, TAVAN, z], 0.012, 6, sari); for (const [ax, z] of pl.aski) { if (ax !== x) continue; K.kutu(x - 0.004, x + 0.004, 1.96, 2.135, z - 0.016, z + 0.016, siy, { alt: true }); const u = [x, 1.965, z], p = [x, 1.86, z - 0.055], q = [x, 1.86, z + 0.055]; boru(u, p, 0.008, 5, siy); boru(u, q, 0.008, 5, siy); boru(p, q, 0.012, 6, siy); } }
    if (bol === 1) { K.kutu(-W, -1.06, 0.98, 1.18, 0.1, 1.08, o(bol, KUMAS, 0.85), { pah: 0.02, alt: true }); boru([-1.05, 1.3, 0.08], [-1.05, 1.3, 1.1], 0.015, 8, sari); }   // ayakta yaslanma yastığı
    if (bol === 0) { // sürücü bölmesinin duvarı: altı kaplama, üstü koyu cam, kapı aralığı, ledli hat yazısı
      const z = KABIN; enYuz(-1, -W, W, TABAN, 1.24, z, duvar); enYuz(-1, -W, W, 1.24, TAVAN, z, o(0, [0.006, 0.007, 0.008], 0.07)); for (const [x0, x1] of [[-0.36, -0.345], [0.345, 0.36]]) enYuz(-1, x0, x1, TABAN, 2.1, z - 0.003, siy); enYuz(-1, -0.36, 0.36, 2.09, 2.105, z - 0.003, siy); K.kutu(0.22, 0.3, 1.27, 1.3, z - 0.05, z, celik, { alt: true });
      K.kutu(-0.62, 0.62, 2.17, 2.37, z - 0.05, z, siy, { pah: 0.004, alt: true }); enYuz(-1, -0.55, 0.55, 2.2, 2.34, z - 0.052, { tur: 15, bol: 0, renk: [0.004, 0.004, 0.004] }, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  };
  for (const k of [0, 1]) { const b = K.say, i = K.i.length; bolum(k); K.donCopy(b, i, 4 - k); yield; } bolum(2); yield; return K.bitir();
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), QE = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), BIR = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
/** Bölümün dünya dönüşü */
export const bolumDonus = (t, k, q = Q) => q.setFromEuler(E.set(-t.b[k * 5 + 4], t.b[k * 5 + 3], 0, 'YXZ'));

export class TramIc {
  /** tram: Tramvaylar; isle: sahneye eklenen nesneyi görüntü hattına hazırlar (saydamlar ayrı katmana); geo: önceden kurulmuş [katı, cam] geometrileri */
  constructor(tram, isle = () => {}, geo = null) {
    this.tram = tram; this.grup = new THREE.Group(); this.grup.name = 'tramvay-ici'; this.grup.visible = false; this.no = -1;
    const ag = (geo, mal, ad) => { const o = new THREE.Mesh(ornekKur(geo, 1), mal); geo.instanceCount = 1; o.name = ad; o.frustumCulled = false; o.receiveShadow = true; this.grup.add(o); return o; };
    this.kati = ag(geo?.[0] || icGeo(false), tram.mal.m, 'tramvay-ic'); this.cam = ag(geo?.[1] || icGeo(true), tram.mal.cam, 'tramvay-cam'); this.kati.renderOrder = -5;
    this.ins = insanlar(12, rastgele(41)); this.ins.frustumCulled = false; this.ins.castShadow = false; this.ins.receiveShadow = true; this.ins.count = 0; this.grup.add(this.ins); const eski = this.ins.material.onBeforeCompile; this.bol = new THREE.InstancedBufferAttribute(new Float32Array(36), 3); this.ins.geometry.setAttribute('bolum', this.bol); this.ins.material.customProgramCacheKey = () => 'tramvay-yolcu';
    // yolcular durur, bir eliyle askıya ya da direğe tutunur; tavan ışığını alır ve hangi bölümle gittiklerini görüntü hattına bildirir (goruntu.js)
    this.ins.material.onBeforeCompile = s => { eski(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bolum; varying float vBol;').replace('vec3 transformed = position;', 'vBol = bolum.x; vec3 transformed = position;').replace('salla(p, -s * 0.36 + 0.04, 1.42)', 'salla(p, bolum.y, 1.42)').replace('salla(p, s * 0.36 + 0.04, 1.42)', 'salla(p, bolum.z, 1.42)'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBol;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= 0.6;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.95, 0.86) * mix(0.14, 0.6, evren[3]);').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = 2000.0 + floor(vBol + 0.5);'); };
    /** Bölümlerin dünya yeri: görüntü hattı içeriyi bunlarla önceki kareye taşır */
    this.parca = Array.from({ length: 5 }, () => { const o = new THREE.Object3D(); o.matrixAutoUpdate = false; o.binek = true; return o; }); isle(this.grup);
  }
  /** t: içi çizilecek tramvay ya da null */
  goster(t) { this.tram.icli = t ? t.no : -1; this.grup.visible = !!t; if (!t) { this.no = -1; return; } if (t.no !== this.no) { this.no = t.no; this.yolcu = yolcular(t.no); this.ins.count = this.yolcu.length; const K = this.ins.userData.kisi, B = this.bol.array; this.yolcu.forEach((y, i) => { B[i * 3] = y.bol; B[i * 3 + 1] = y.kol < 0 ? -y.aci : 0.04; B[i * 3 + 2] = y.kol > 0 ? -y.aci : 0.04; K[i * 3] = (Math.floor(y.tip * 90) + 0.4 + (y.tip * 977 % 1) * 0.28) / 3.7; K[i * 3 + 1] = 0; K[i * 3 + 2] = y.tip * 31 % 1 < 0.42 ? 1 + y.tip : 0; }); this.bol.needsUpdate = this.ins.geometry.attributes.kisi.needsUpdate = true; } }
  /** Tramvay yerini aldıktan sonra, çizimden önce */
  guncelle(t, ivme = 0, yanal = 0) {
    this.grup.position.set(t.x, t.y, t.z); for (const o of [this.kati, this.cam]) { const A = o.geometry.attributes; ornekYaz(t, A, 0, 0, true, t); for (const k of ['b0', 'b1', 'b2', 'b3', 'b4', 'eg', 'ek']) A[k].needsUpdate = true; }
    for (let k = 0; k < 5; k++) { const o = this.parca[k]; o.matrix.compose(P.set(t.b[k * 5], t.b[k * 5 + 1], t.b[k * 5 + 2]), bolumDonus(t, k), BIR); o.matrixWorldNeedsUpdate = true; }
    this.yolcu.forEach((y, i) => { bolumDonus(t, y.bol); const j = y.bol * 5; P.set(y.x, TABAN, y.z).applyQuaternion(Q); P.x += t.b[j] - t.x; P.y += t.b[j + 1] - t.y; P.z += t.b[j + 2] - t.z; this.ins.setMatrixAt(i, M.compose(P, Q.multiply(QE.setFromEuler(E.set(ivme * -0.022, 0, yanal * 0.022))).multiply(Q2.setFromAxisAngle(Y, y.a)), BIR)); }); this.ins.instanceMatrix.needsUpdate = true;
  }
  birak() { this.goster(null); }
}
