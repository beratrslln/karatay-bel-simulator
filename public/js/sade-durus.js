// Sade kişilerin (insan.js) hesaplanan duruşları. Zayıf telefonda sivillerin 9 MB'lık dosyası açılmaz; namaz, abdest, halay, lokanta ve meslek hareketleri orada, sade kişinin köşeleri sivillerin iskelet hesabıyla (namaz-durus.js) bükülerek gösterilir.
// Aynı anda aynı duruşta olanlar (cemaat) köşeleri paylaşır: hesap bir kez yapılır, kişi başına yalnız renk ayrıdır. Kullanan: kariyer-kisi.js, bosna.js (halay); eldeki eşya için is-esya.js, firin-oyun.js, bosna-oyun.js
import * as THREE from 'three'; import { durus, iskelet } from './namaz-durus.js'; import { EK_HAREKET } from './halay-durus.js'; import { FIRIN_HAREKET } from './firin-durus.js'; import { BOSNA_HAREKET } from './bosna-durus.js'; import { IS_HAREKET } from './is-durus.js'; import { meydanIsik } from './insan.js';
const { PI, ceil, floor, hypot, max, min, round, sin } = Math, U = 0.93, SIK = 15, fract = v => v - floor(v), yum = (a, b, v) => { const u = max(0, min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };   // m: sade kişinin kalçası; duruşun saniyedeki adımı
const EKLI = [...EK_HAREKET, ...FIRIN_HAREKET, ...BOSNA_HAREKET, ...IS_HAREKET], UZAT_SN = 1.6;
/** İki elle uzanma: sivillerde kaydı vardır, sade kişide hesaplanır */
export function uzatDurus(t) { const u = (t % UZAT_SN + UZAT_SN) % UZAT_SN / UZAT_SN, k = yum(0, 0.32, u) * (1 - yum(0.68, 1, u)), ara = (a, b) => a.map((v, i) => v + (b[i] - v) * k); return { kal: [-0.03 * k, -0.04 * k], egim: ara([0, 0, 0.02, 0.02, 0.03], [0.08, 0.18, 0.24, 0.14, 0.2]), yuz: 0, el: ara([0.23, -0.12, 0.03], [0.17, 0.02, 0.46]), elY: ara([0, -1, 0.1], [-0.2, -0.05, 1]), dirsek: [1, -0.7, -0.2], ayak: [0.1, -0.912, 0.04 * k - 0.02], ayakS: [0.1, -0.912, -0.02 - 0.08 * k], ayY: [0.02, -0.42, 0.9], diz: [0.05, 0, 1] }; }
/** Sade kişinin bilgisayar hesabıyla gösterilebilen hareketleri */
export const SADE_DURUS = Object.assign(Object.create(null), { namaz: durus, uzat: uzatDurus }, Object.fromEntries(EKLI.map(h => [h[0], h[3]])));
/** Hareketin süresi ve saniyedeki adımı: sivillerin hareket dokusundaki karelerin iki katı (orada ara kare karta yaptırılır). Ağır hareketler seyrek hesaplanır */
const ADIMLI = new Map(EKLI.filter(h => !/^abdest/.test(h[0])).map(([ad, sure, kare]) => [ad, [sure, max(4, min(24, ceil(2 * kare / sure)))]])), kacinci = (ad, faz) => { const s = ADIMLI.get(ad); return s ? floor((faz % s[0] + s[0]) % s[0] * s[1] + 1e-6) / s[1] : round(faz * SIK) / SIK; };
/** Sade kişinin boyu, iskelet biriminden metreye (ten rengine göre kişiden kişiye en çok 2 cm oynar) */
export const SADE_M = U * 1.037;
/** Eklemlerin durağan yeri, iskelet() biriminde: kalça sıfırda, taban -1'de. +x sol yan */
export const EKLEM = (() => {
  const P = Array.from({ length: 43 }, () => [0, 0, 0]), k = (i, x, y, z = 0) => { P[i] = [x / U, (y - U) / U, z / U]; }; k(0, 0, 0.95); k(1, 0, 1.1); k(2, 0, 1.28); k(3, 0, 1.46); k(4, 0, 1.56, 0.01);
  for (const [s, o] of [[1, 5], [-1, 15]]) { k(o, s * 0.07, 1.42); k(o + 1, s * 0.205, 1.4); k(o + 2, s * 0.225, 1.3); for (const i of [3, 4]) k(o + i, s * 0.246, 1.14, 0.008); k(o + 5, s * 0.255, 1.0, 0.018); k(o + 6, s * 0.262, 0.87, 0.03); for (const i of [7, 8, 9]) k(o + i, s * 0.264, 0.77, 0.04); }
  for (const [s, o, e] of [[1, 25, 35], [-1, 30, 36]]) { k(o, s * 0.09, 0.9); k(o + 1, s * 0.09, 0.5); k(o + 2, s * 0.09, 0.5); k(o + 3, s * 0.09, 0.085, -0.01); k(o + 4, s * 0.09, 0.026, 0.14); k(e, s * 0.09, 0.9); k(e + 2, s * 0.09, 0.7); k(e + 4, s * 0.09, 0.5); k(e + 6, s * 0.09, 0.3); } return P;
})();
/** Köşenin bağlı olduğu kemikler: [[kemik, pay]...]. parca: insan.js'teki parça numarası */
export function sadeBag(parca, x, y) {
  const govde = v => { const a = yum(0.96, 1.1, v), b = yum(1.12, 1.3, v); return [[0, 1 - a], [1, a * (1 - b)], [2, a * b]]; };
  if (parca === 0) return govde(y); if (parca === 1 || parca === 2) { const o = parca === 2 ? 25 : 30, h = 0.6 * yum(0.72, 0.95, y), k = yum(0.57, 0.43, y); return [[0, h], [o, (1 - h) * (1 - k)], [o + 2, (1 - h) * k]]; }
  if (parca === 3 || parca === 4) { const o = parca === 4 ? 5 : 15, c = 0.5 * yum(1.38, 1.46, y), k = yum(1.21, 1.07, y); return [[o, c], [o + 1, (1 - c) * (1 - k)], [o + 4, (1 - c) * k]]; }
  if (parca === 5) { if (y > 0.94) return govde(y); const k = yum(0.6, 0.4, y), s = max(0, min(1, 0.5 + x / 0.3)); return [[25, s * (1 - k)], [30, (1 - s) * (1 - k)], [27, s * k], [32, (1 - s) * k]]; }
  if (parca === 6) return y < 1.5 ? [[4, 0.45], [2, 0.55]] : [[4, 1]]; if (parca === 7) { const b = yum(1.46, 1.56, y); return [[3, 1 - b], [4, b]]; } if (parca === 8 || parca === 9) return [[parca === 9 ? 28 : 33, 1]]; return [[parca === 14 ? 11 : 21, 1]];
}
const BAS = [[0, 1.72, 0.105], [0, 1.64, 0.115], [0, 1.78, 0.05], [0, 1.75, -0.09]].map(([x, y, z]) => [x, (y - U) / U, z / U]);
/** Duruşun kemik dizeyleri. Sade kişinin gövdesi uzun, bacağı incedir: rükûda el dize değsin diye geri alınır, dizde otururken kalça biraz iner, secdede baş yere gömülecekse sırt o kadar az eğilir */
export function sadeIskelet(d0) {
  const ru = d0.kal[0] > -0.2 ? yum(0.8, 1.3, d0.egim[1]) : 0, ot = d0.bos && d0.ayY[2] < 0 ? yum(-0.55, -0.66, d0.kal[0]) : 0, d = ru || ot ? { ...d0, kal: [d0.kal[0] - 0.05 * ot, d0.kal[1] - 0.05 * ru], el: [d0.el[0], d0.el[1] - 0.03 * ru, d0.el[2] - 0.1 * ru] } : d0, yap = k => iskelet(EKLEM, k ? { ...d, egim: d.egim.map((v, i) => i ? v * (1 - k) : v) } : d), alt = I => { const [R, J] = I[4], p = EKLEM[4]; return min(...BAS.map(b => R[3] * (b[0] - p[0]) + R[4] * (b[1] - p[1]) + R[5] * (b[2] - p[2]) + J[1])); }; let I = yap(0); if (alt(I) >= -1.002) return I; let a = 0, b = 0.5; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (alt(I = yap(m)) < -1) a = m; else b = m; } return yap(b);
}
const SON = { an: '', I: null };
/** Hareketin o andaki iskeleti: kişinin gövdesi ve elindeki eşya aynı hesabı kullanır */
export function sadeHesap(ad, faz) { const t = kacinci(ad, faz), an = ad + t; if (SON.an !== an) { SON.I = sadeIskelet(SADE_DURUS[ad](t)); SON.an = an; } return SON.I; }
/** Dik duran sade kişinin iskeleti: önlük ve kep buna takılır */
export const SADE_DIK = EKLEM.map(p => p && [[1, 0, 0, 0, 1, 0, 0, 0, 1], p]);
/** Elin bileği ve yönü, is-durus.js'teki elYeri gibi. d: duruş; sag: sağ el */
export const sadeEl = (I, d, sag) => { const y = sag && d.elYS || d.elY, l = hypot(...y); return { p: I[sag ? 21 : 11][1], d: [(sag ? -1 : 1) * y[0] / l, y[1] / l, y[2] / l] }; };
/** Sağ el, duruşlardaki el noktası gibi (x dışa, y yer -1'de, z öne; m) */
export const sadeSag = (ad, faz) => { const p = sadeHesap(ad, faz)[21][1]; return [-p[0] * SADE_M, (p[1] + 1) * SADE_M - 0.98, p[2] * SADE_M]; };
/** Kişinin biçimi. 0: erkek, 1: uzun saçlı kadın, 2: başörtülü, uzun etekli kadın (insan.js'in gölgelendiricisindeki ölçüler) */
export const sadeBicim = z => z >= 1 ? 2 : z > 0.4 && z < 0.6 ? 1 : 0;
/** Bir kez kurulan köşe bilgisi: her biçimin durağan yerleri, kemik payları ve üçgenleri */
export function sadeKose(g) {
  const A = g.attributes, n = A.position.count, parca = A.parca.array, ix = g.index.array, yer = [0, 1, 2].map(b => { const p = Float32Array.from(A.position.array); for (let i = 0; i < n; i++) if (parca[i] === 6) { const y = p[i * 3 + 1]; if (b === 2) { p[i * 3] *= 1.14; p[i * 3 + 2] *= 1.1; } if (b === 2 && y < 1.6) { p[i * 3 + 1] -= 0.13; p[i * 3] *= 1.5; } if (b === 1 && y < 1.64) { p[i * 3 + 1] -= 0.2; p[i * 3] *= 1.12; } } return p; });
  const kemik = new Uint8Array(n * 4), pay = new Float32Array(n * 4); for (let i = 0; i < n; i++) sadeBag(parca[i], A.position.array[i * 3], parca[i] === 6 ? yer[2][i * 3 + 1] : A.position.array[i * 3 + 1]).forEach(([k, w], j) => { kemik[i * 4 + j] = k; pay[i * 4 + j] = w; });
  const uc = [0, 1, 2].map(b => { const l = []; for (let i = 0; i < ix.length; i += 3) if (b === 2 || parca[ix[i]] !== 5) l.push(ix[i], ix[i + 1], ix[i + 2]); return new THREE.BufferAttribute(new Uint16Array(l), 1); }); return { n, parca, yer, normal: Float32Array.from(A.normal.array), kemik, pay, uc };
}
/** Köşeleri duruşa sokar: X ve N dolar (m; taban sıfırda, ön +z) */
export function sadeBuk(S, b, I, X, N) {
  const p = S.yer[b], q = S.normal, P = EKLEM, dar = b === 2 && I[27][0][4] > 0.7 ? 1 - 0.72 * yum(0.7, 0.2, I[25][0][4]) : 1; /* sandalyede oturanın uzun eteği kucağına yatar, çan gibi açılmaz */ for (let i = 0; i < S.n; i++) { const x = p[i * 3] / U, y = p[i * 3 + 1] / U - 1, z = p[i * 3 + 2] / U * (dar < 1 && S.parca[i] === 5 && p[i * 3 + 1] < 0.9 ? dar : 1), a = q[i * 3], c = q[i * 3 + 1], e = q[i * 3 + 2]; let X0 = 0, Y0 = 0, Z0 = 0, A = 0, B = 0, C = 0; for (let j = i * 4; j < i * 4 + 4; j++) { const w = S.pay[j]; if (!w) continue; const k = S.kemik[j], [R, J] = I[k], u = x - P[k][0], v = y - P[k][1], t = z - P[k][2]; X0 += w * (R[0] * u + R[1] * v + R[2] * t + J[0]); Y0 += w * (R[3] * u + R[4] * v + R[5] * t + J[1]); Z0 += w * (R[6] * u + R[7] * v + R[8] * t + J[2]); A += w * (R[0] * a + R[1] * c + R[2] * e); B += w * (R[3] * a + R[4] * c + R[5] * e); C += w * (R[6] * a + R[7] * c + R[8] * e); } const l = hypot(A, B, C) || 1; X[i * 3] = X0 * U; X[i * 3 + 1] = max(0.004, (Y0 + 1) * U); X[i * 3 + 2] = Z0 * U; N[i * 3] = A / l; N[i * 3 + 1] = B / l; N[i * 3 + 2] = C / l; }
}
const kar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Parçanın rengi (doğrusal): insan.js'teki kurallar. f: kişinin sayısı, z: biçimi, c: üst giysisi */
export const sadeRenk = (parca, f, z, c) => parca === 1 || parca === 2 ? z >= 1 ? [0.03, 0.03, 0.03] : f < 0.45 ? [0.035, 0.05, 0.085] : f < 0.75 ? [0.03, 0.03, 0.03] : [0.19, 0.155, 0.11] : parca === 7 || parca > 12 ? kar([0.5, 0.29, 0.19], [0.62, 0.4, 0.28], f) : parca === 8 || parca === 9 ? [0.025, 0.025, 0.025] : parca === 6 ? z >= 1 ? f < 0.5 ? [0.42, 0.37, 0.33] : [0.24, 0.07, 0.1] : f < 0.8 ? [0.018, 0.013, 0.01] : [0.16, 0.15, 0.14] : c;
const boya = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.name = 'sade-durus'; m.onBeforeCompile = s => { s.uniforms.sMeydan = meydanIsik; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sMeydan;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.76, 0.5) * sMeydan * 0.42;'); }; /* lambalı yerde ayaktaki sade kişiyle aynı aydınlanır */ return m; };
/** Gölgelendirici önceden derlensin diye küçük bir örnek */
export function sadeOrnek(isle) { const g = new THREE.BufferGeometry(); for (const ad of ['position', 'normal', 'color']) g.setAttribute(ad, new THREE.Float32BufferAttribute(9, 3)); const m = new THREE.Mesh(g, boya()); isle?.(m); return m; }

export class SadeDurus {
  /** geo: sade kişinin köşeleri (Kalabalik.yakin.geometry); grup: çizileceği grup */
  constructor(geo, grup, isle) { this.S = sadeKose(geo); this.m = boya(); this.grup = new THREE.Group(); this.grup.name = 'sade-durus'; this.kisi = new Map(); this.havuz = []; this.kare = 0; const ilk = new THREE.Mesh(new THREE.BufferGeometry(), this.m); isle?.(ilk); grup.add(this.grup); }
  /** Bu duruşun köşeleri: aynı karede isteyenler paylaşır, boşta kalan dizi yeniden kullanılır */
  _durus(ad, faz, b) {
    const t = kacinci(ad, faz), an = ad + t + '/' + b; let e = this.havuz.find(h => h.an === an); if (!e) { e = this.havuz.find(h => h.kare < this.kare); if (!e) { const yeni = () => new THREE.BufferAttribute(new Float32Array(this.S.n * 3), 3).setUsage(THREE.DynamicDrawUsage); this.havuz.push(e = { X: yeni(), N: yeni() }); } e.an = an; sadeBuk(this.S, b, sadeHesap(ad, t + 1e-4), e.X.array, e.N.array); e.X.needsUpdate = e.N.needsUpdate = true; } e.kare = this.kare; return e;
  }
  /** no: kişi; y: { x, y, z, bas }; k: insan.js'in kisi üçlüsü; c: üst giysinin rengi (doğrusal) */
  koy(no, y, k, c, ad, faz) {
    const b = sadeBicim(k[2]), f = fract(k[0] * 7.13), an = [b, f.toFixed(3), ...c].join(); let K = this.kisi.get(no); if (!K) { const g = new THREE.BufferGeometry(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.85, 0), 1.4); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.S.n * 3), 3)); K = { ag: new THREE.Mesh(g, this.m) }; K.ag.name = 'sade-durus'; this.grup.add(K.ag); this.kisi.set(no, K); } const g = K.ag.geometry;
    if (K.an !== an) { K.an = an; const r = g.attributes.color, l = new Map(); for (let i = 0; i < this.S.n; i++) { let p = this.S.parca[i]; if (b === 2 && (p === 1 || p === 2) && this.S.yer[2][i * 3 + 1] > 0.45) p = 0; /* etek kalçada açılırsa altından etek renginde görünür */ let q = l.get(p); if (!q) l.set(p, q = sadeRenk(p, f, k[2], c)); r.array.set(q, i * 3); } r.needsUpdate = true; g.setIndex(this.S.uc[b]); }
    const e = this._durus(ad, faz, b); if (g.attributes.position !== e.X) { g.setAttribute('position', e.X); g.setAttribute('normal', e.N); } K.ag.position.set(y.x, y.y + 0.02, y.z); K.ag.rotation.y = PI - y.bas; K.ag.scale.setScalar(sadeBoy(k[0])); K.ag.visible = true; K.kare = this.kare;
  }
  /** Kare sonu: bu karede konmayanlar gizlenir */
  bitir() { for (const K of this.kisi.values()) if (K.kare !== this.kare) K.ag.visible = false; this.kare++; }
}
/** Kişinin boy çarpanı (insan.js) */
export const sadeBoy = k => 0.93 + fract(k * 3.7) * 0.13;
