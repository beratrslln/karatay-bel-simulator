// Sahadaki işçinin iskeleti, duruşları ve ters kinematiği. DOM ve çizici bilmez; üretim aracı (uret/uret.mjs) ve testler de bunu çağırır.
// Model: ileri -Z, sağ +X, yukarı +Y; başlangıç yerde. Dinlenme biçiminde kemiklerin hepsi eksenlere koşuttur, kollar 38° açıktır.
// Bir duruş sayılardan oluşur (yerler, dönüşler, parmak kapanması). Geçiş bu sayıların arasında yapılır, kemikler en son bir kez çözülür:
// el ve ayak hep hedefte kaldığı için iki duruşun ortasında da yerden ve tuttuğu şeyden kopmaz.
import * as THREE from 'three'; import { YURUME, KOSMA } from './yuruyus-veri.js';
export const PI = Math.PI, sikis = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, kar = (a, b, t) => a + (b - a) * t, yum = (a, b, v) => { v = sikis((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const sar = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D4 = () => new THREE.Quaternion();

// ---- iskelet ----
export const KOL_ACI = 0.663, KS = Math.sin(KOL_ACI), KC = Math.cos(KOL_ACI), OMUZ = [0.182, 1.404, 0.012], KOL_UST = 0.288, KOL_ALT = 0.262;
/** El takımı (bilekten): u parmaklara, m avucun baktığı yere, f başparmak yanına. s: -1 sol, 1 sağ */
export const elNokta = (s, u, m, f) => { const L = KOL_UST + KOL_ALT + u; return [s * (OMUZ[0] + KS * L - KC * m), OMUZ[1] - KC * L - KS * m, OMUZ[2] - f]; };
/** Parmaklar: [kök u, f, boğum boyları]; işaret → serçe. Açılar: dinlenmede avuca doğru hafif kıvrık */
export const PARMAK = [0, 1, 2, 3].map(i => ({ u: 0.093 - Math.abs(i - 1.2) * 0.003, m: 0.002, f: 0.0335 - i * 0.0222, L: [[0.044, 0.028, 0.024], [0.048, 0.031, 0.025], [0.045, 0.029, 0.024], [0.036, 0.022, 0.022]][i], a: [0.1 + i * 0.04, 0.28 + i * 0.05, 0.46 + i * 0.05] }));
export const BASPARMAK = [[0.024, 0.012, 0.031], [0.058, 0.026, 0.056], [0.086, 0.037, 0.067]];
export const parmakYol = p => { const n = [[p.u, p.m]]; p.L.forEach((l, k) => n.push([n[k][0] + l * Math.cos(p.a[k]), n[k][1] + l * Math.sin(p.a[k])])); return n; };
export const KEMIK = [['kok', -1, 0, 0.965, 0], ['bel', 0, 0, 1.07, 0.01], ['sirt', 1, 0, 1.19, 0.014], ['gogus', 2, 0, 1.31, 0.012], ['boyun', 3, 0, 1.485, 0.02], ['bas', 4, 0, 1.578, 0.006]];
export const K = { kok: 0, bel: 1, sirt: 2, gogus: 3, boyun: 4, bas: 5, kopru: [], omuz: [], pazu: [], dirsek: [], onkol: [], el: [], parmak: [[], []], kalca: [], diz: [], bilek: [], uc: [] };
for (const [i, s] of [[0, -1], [1, 1]]) {
  const ek = (ad, ust, yer) => { KEMIK.push([ad, ust, ...yer]); return KEMIK.length - 1; }, kol = l => [s * (OMUZ[0] + KS * l), OMUZ[1] - KC * l, OMUZ[2]];
  K.kopru[i] = ek('kopru', K.gogus, [s * 0.03, 1.412, 0]); K.omuz[i] = ek('omuz', K.kopru[i], kol(0)); K.pazu[i] = ek('pazu', K.omuz[i], kol(KOL_UST * 0.5)); K.dirsek[i] = ek('dirsek', K.pazu[i], kol(KOL_UST)); K.onkol[i] = ek('onkol', K.dirsek[i], kol(KOL_UST + KOL_ALT * 0.5)); K.el[i] = ek('el', K.onkol[i], kol(KOL_UST + KOL_ALT));
  for (const p of PARMAK) { let u = K.el[i]; const y = parmakYol(p); for (let k = 0; k < 3; k++) K.parmak[i].push(u = ek('parmak', u, elNokta(s, y[k][0], y[k][1], p.f))); }
  K.parmak[i].push(ek('basparmak', K.el[i], elNokta(s, ...BASPARMAK[0]))); K.parmak[i].push(ek('basparmak', K.parmak[i][12], elNokta(s, ...BASPARMAK[1])));
}
for (const [i, s] of [[0, -1], [1, 1]]) { const n = KEMIK.length; KEMIK.push(['kalca', 0, s * 0.093, 0.93, 0.004], ['diz', n, s * 0.1, 0.505, -0.012], ['bilek', n + 1, s * 0.106, 0.088, 0.02], ['uc', n + 2, s * 0.111, 0.026, -0.112]); K.kalca[i] = n; K.diz[i] = n + 1; K.bilek[i] = n + 2; K.uc[i] = n + 3; }

const yer = i => V(...KEMIK[i].slice(2)), fark = (a, b) => yer(b).sub(yer(a));
const X1 = V(1, 0, 0), Y1 = V(0, 1, 0), Z1 = V(0, 0, 1), M = new THREE.Matrix4(), A1 = V(), A2 = V(), A3 = V();
/** d yönünü Y, menteşeyi X yapan takım → dönüş */
const takim = (d, h, q) => { A1.copy(d).normalize(); A2.copy(h).addScaledVector(A1, -h.dot(A1)).normalize(); A3.crossVectors(A2, A1); return q.setFromRotationMatrix(M.makeBasis(A2, A1, A3)); };
const KOLD = [-1, 1].map(s => V(s * KS, -KC, 0)), KOLH = [-1, 1].map(s => V(KC, s * KS, 0)), KOLT = [0, 1].map(i => takim(KOLD[i], KOLH[i], D4()).invert()), ELM = [-1, 1].map(s => V(-s * KC, -KS, 0));
const UYD = [0, 1].map(i => fark(K.kalca[i], K.diz[i])), BAD = [0, 1].map(i => fark(K.diz[i], K.bilek[i])), UYT = UYD.map(d => takim(d, X1, D4()).invert()), BAT = BAD.map(d => takim(d, X1, D4()).invert());
export const UYLUK = UYD[0].length(), BALDIR = BAD[0].length(), BACAK = UYLUK + BALDIR - 0.002, KALCA0 = [0, 1].map(i => fark(0, K.kalca[i]));
const SIRA = [K.kok, K.bel, K.sirt, K.gogus, K.boyun, K.bas], SIRAF = SIRA.map((k, i) => i ? fark(SIRA[i - 1], k) : yer(0)), KOPRUF = K.kopru.map(k => fark(K.gogus, k)), OMUZF = [0, 1].map(i => fark(K.kopru[i], K.omuz[i]));
/** Avucun ortası: tutulan borunun ekseni buradan geçer (bilekten u, m; yarıçap m'ye eklenir) */
export const AVUC_U = 0.082, AVUC_M = 0.02;

// ---- duruş: sayılar ----
export const P = { kok: 0, ayak: [1, 2], diz: [3, 4], el: [5, 6], dirsek: [7, 8], alet: 9 }, Q = { kok: 0, bel: 1, sirt: 2, gogus: 3, boyun: 4, bas: 5, ayak: [6, 7], el: [8, 9], alet: 10 }, S = { omuzY: [0, 1], omuzO: [2, 3], parmak: [4, 9], uc: [14, 15], alet: 16 };
const NP = 10, NQ = 11, NS = 17, EU = new THREE.Euler(0, 0, 0, 'YXZ'), T1 = D4(), T2 = D4(), T3 = D4(), B1 = V(), B2 = V(), B3 = V(), B4 = V(), B5 = V(), B6 = V();
export class Durus {
  constructor() { this.p = Array.from({ length: NP }, () => V()); this.q = Array.from({ length: NQ }, D4); this.s = new Float64Array(NS); this.gq = Array.from({ length: 6 }, D4); this.gp = Array.from({ length: 6 }, () => V()); this.om = [V(), V()]; this.oq = [D4(), D4()]; }
  kopya(b) { b.p.forEach((v, i) => this.p[i].copy(v)); b.q.forEach((v, i) => this.q[i].copy(v)); this.s.set(b.s); return this; }
  /** a ile b arasında. Yer değiştiren ayak sürünmez, sırayla kalkıp basar */
  karis(a, b, w) {
    for (let i = 0; i < NP; i++) { let k = w; const ay = i === 1 || i === 3 ? 0 : i === 2 || i === 4 ? 1 : -1; if (ay >= 0) k = ay ? yum(0.42, 0.98, w) : yum(0.04, 0.6, w); this.p[i].lerpVectors(a.p[i], b.p[i], k); if (i === 1 || i === 2) { const u = Math.hypot(a.p[i].x - b.p[i].x, a.p[i].z - b.p[i].z); this.p[i].y += Math.min(0.07, u * 0.35) * Math.sin(PI * k); } }
    for (let i = 0; i < NQ; i++) this.q[i].slerpQuaternions(a.q[i], b.q[i], i === 6 ? yum(0.04, 0.6, w) : i === 7 ? yum(0.42, 0.98, w) : w); for (let i = 0; i < NS; i++) this.s[i] = kar(a.s[i], b.s[i], w); return this;
  }
  don(i, x, y = 0, z = 0) { this.q[i].setFromEuler(EU.set(x, y, z)); }
  /** Gövdenin duruşundan omuzların yeri: kollar bundan sonra konur */
  govde() {
    const { gq, gp } = this; gp[0].copy(this.p[0]); gq[0].copy(this.q[0]); for (let i = 1; i < 6; i++) { gp[i].copy(SIRAF[i]).applyQuaternion(gq[i - 1]).add(gp[i - 1]); gq[i].multiplyQuaternions(gq[i - 1], this.q[i]); }
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; this.oq[i].copy(gq[3]).multiply(T1.setFromEuler(EU.set(0, s * this.s[S.omuzO[i]], s * this.s[S.omuzY[i]]))); this.om[i].copy(OMUZF[i]).applyQuaternion(this.oq[i]).add(B1.copy(KOPRUF[i]).applyQuaternion(gq[3]).add(gp[3])); } return this;
  }
  /** Açılarla kol: ileri kaldırma, yana açma, içe dönme, dirsek; bilek: içe dönüş ve bükülme */
  kol(i, ileri, yan, ic, dirsek, donus = 0, bukum = 0) {
    const s = i ? 1 : -1, r = T1.copy(this.gq[3]).multiply(T2.setFromAxisAngle(X1, ileri)).multiply(T2.setFromAxisAngle(Y1, s * ic)).multiply(T2.setFromAxisAngle(Z1, -s * (KOL_ACI - yan)));
    const e = B2.copy(KOLD[i]).multiplyScalar(KOL_UST).applyQuaternion(r).add(this.om[i]); r.multiply(T2.setFromAxisAngle(KOLH[i], dirsek)); const w = this.p[P.el[i]].copy(KOLD[i]).multiplyScalar(KOL_ALT).applyQuaternion(r).add(e);
    this.p[P.dirsek[i]].copy(e).multiplyScalar(2).sub(w).sub(this.om[i]); if (this.p[P.dirsek[i]].lengthSq() < 1e-5) this.p[P.dirsek[i]].set(0, 0, 1); this.p[P.dirsek[i]].normalize();
    this.q[Q.el[i]].copy(r).multiply(T2.setFromAxisAngle(KOLD[i], -s * donus)).multiply(T2.setFromAxisAngle(Z1, -s * bukum)); return this;
  }
  /** El bir boruyu tutar. merkez: borunun ekseninde bir nokta, b: borunun başparmağa bakan yönü, m: avucun baktığı yön, r: boru yarıçapı, pol: dirseğin durduğu yön */
  tutus(i, merkez, b, m, r = 0.016, pol = null) {
    const s = i ? 1 : -1; B1.copy(b).normalize(); B2.copy(m).addScaledVector(B1, -m.dot(B1)).normalize(); B3.crossVectors(B2, B1).multiplyScalar(s);           // u: parmak yönü
    // dinlenme takımı (u, m, f) → istenen takım; solda u ters alınır ki takım sağ elli kalsın
    M.makeBasis(B5.copy(B3).multiplyScalar(s), B2, B1); T1.setFromRotationMatrix(M); M.makeBasis(B5.copy(KOLD[i]).multiplyScalar(s), ELM[i], B4.set(0, 0, -1)); T2.setFromRotationMatrix(M).invert(); this.q[Q.el[i]].multiplyQuaternions(T1, T2);
    this.p[P.el[i]].copy(merkez).addScaledVector(B3, -AVUC_U).addScaledVector(B2, -(AVUC_M + r)); if (pol) this.p[P.dirsek[i]].copy(pol).normalize(); return this;
  }
  /** Kolun yetişmediği yere omuz başı uzanır (en çok 5 cm): el tuttuğu yerden kopmaz */
  yetis(i) {
    const s = i ? 1 : -1; for (let n = 0; n < 3; n++) { const d = B1.subVectors(this.p[P.el[i]], this.om[i]), ek = d.length() - (KOL_UST + KOL_ALT - 0.006); if (ek <= 0) return this; const v = d.normalize().applyQuaternion(T1.copy(this.gq[3]).invert()), k = ek / 0.15 / Math.max(0.35, v.y * v.y + v.z * v.z); this.s[S.omuzY[i]] = sikis(this.s[S.omuzY[i]] + v.y * k, -0.3, 0.55); this.s[S.omuzO[i]] = sikis(this.s[S.omuzO[i]] - v.z * k, -0.55, 0.65); this.oq[i].copy(this.gq[3]).multiply(T1.setFromEuler(EU.set(0, s * this.s[S.omuzO[i]], s * this.s[S.omuzY[i]]))); this.om[i].copy(OMUZF[i]).applyQuaternion(this.oq[i]).add(B1.copy(KOPRUF[i]).applyQuaternion(this.gq[3]).add(this.gp[3])); } return this;
  }
  parmak(i, a, b = a, c = b, d = c, bas = a) { this.s.set([a, b, c, d, bas], S.parmak[i]); return this; }
  /** Ayak: parmak kökünün yeri (x, ileri), dönüklük, taban eğimi (eksi: topuk kalkık), yerden yükseklik */
  ayak(i, x, F, a, eg = 0, h = 0, dizYan = 0) {
    const c = Math.cos(eg), n = Math.sin(eg), k = eg < 0 ? -0.132 * c - 0.088 * n : -0.187 + 0.055 * c - 0.088 * n, y = eg < 0 ? -0.132 * n + 0.088 * c : 0.055 * n + 0.088 * c, sa = Math.sin(a), ca = Math.cos(a);
    this.p[P.ayak[i]].set(x + sa * k, y + h, -(F + ca * k)); this.q[Q.ayak[i]].setFromAxisAngle(Y1, -a).multiply(T1.setFromAxisAngle(X1, eg)); this.s[S.uc[i]] = eg < 0 ? -eg * 0.85 * sikis(1 - h / 0.085) : 0; const y2 = a * 0.7 + (i ? dizYan : -dizYan); this.p[P.diz[i]].set(Math.sin(y2), 0.12, -Math.cos(y2)); return this;
  }
  /** Leğeni basan bacakların yetiştiği yüksekliğe indirir. basan: true yerde, false hesaba katılmaz, sayı: havadaki ayağa tanınan pay (m) — kalkış ve basış anında leğen sıçramasın */
  sigdir(y, basan = [true, true], pay = 0.004) { for (let i = 0; i < 2; i++) { if (basan[i] === false) continue; const uz = basan[i] === true ? 0 : basan[i], h = B1.copy(KALCA0[i]).applyQuaternion(this.q[0]), a = this.p[P.ayak[i]], dx = this.p[0].x + h.x - a.x, dz = this.p[0].z + h.z - a.z, m = a.y + Math.sqrt(Math.max(0.05, (BACAK - pay + uz) ** 2 - dx * dx - dz * dz)) - h.y, k = 0.018, e = k - Math.abs(y - m); y = Math.min(y, m) - (e > 0 ? e * e / k * 0.25 : 0); } this.p[0].y = y; return this; }
}

// ---- çözüm: duruş → kemikler ----
const C1 = V(), C2 = V(), C3 = V(), C4 = V(), C5 = V(), R1 = D4(), R2 = D4(), R3 = D4(), R4 = D4();
const donme = (q, e) => { let a = 2 * Math.atan2(q.x * e.x + q.y * e.y + q.z * e.z, q.w); return sar(a); };
/** İki kemikli zincir: baş, uç, boylar, büküldüğü yön → orta eklem (o) */
function ikiKemik(a, b, L1, L2, pol, o) { const d = C1.subVectors(b, a), uz = d.length() || 1e-6, L = sikis(uz, Math.abs(L1 - L2) + 0.02, L1 + L2 - 0.0012); d.divideScalar(uz); b.copy(a).addScaledVector(d, L); const t = (L1 * L1 + L * L - L2 * L2) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - t * t)); C2.copy(pol).addScaledVector(d, -pol.dot(d)); if (C2.lengthSq() < 1e-6) C2.set(0, 0, 1).addScaledVector(d, -d.z); C2.normalize(); return o.copy(a).addScaledVector(d, t).addScaledVector(C2, h); }
const PEKS = [V(0, 0, 1), V(0, 0, -1)], BASE = [0, 1].map(i => { const s = i ? 1 : -1, u = KOLD[i], a = V(...elNokta(s, ...BASPARMAK[0])), b = V(...elNokta(s, ...BASPARMAK[1])); return { ic: u.clone().multiplyScalar(-s), bk: b.sub(a).normalize().cross(ELM[i]).normalize() }; });
/** k: kemikler (Bone). Dönüş: kırışıkların bağlı olduğu bükülmeler */
export function coz(D, k, olcu) {
  D.govde(); D.yetis(0).yetis(1); k[0].position.copy(D.p[0]); for (let i = 0; i < 6; i++) k[SIRA[i]].quaternion.copy(D.q[i]);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, sp = S.parmak[i];
    k[K.kopru[i]].quaternion.setFromEuler(EU.set(0, s * D.s[S.omuzO[i]], s * D.s[S.omuzY[i]]));
    // kol
    const a = D.om[i], w = C5.copy(D.p[P.el[i]]), e = ikiKemik(a, w, KOL_UST, KOL_ALT, D.p[P.dirsek[i]], C3), d1 = e.clone().sub(a).normalize(), d2 = w.clone().sub(e).normalize(), h = C4.crossVectors(d1, d2); if (h.lengthSq() < 1e-5) h.crossVectors(d1, C2.copy(D.p[P.dirsek[i]]).negate()); h.normalize();
    const Ru = takim(d1, h, R1).multiply(KOLT[i]), rel = R2.copy(D.oq[i]).invert().multiply(Ru), yon = d1.clone().applyQuaternion(R3.copy(D.oq[i]).invert()), sal = R3.setFromUnitVectors(KOLD[i], yon), bur = donme(R4.copy(sal).invert().multiply(rel), KOLD[i]);
    k[K.omuz[i]].quaternion.copy(sal).multiply(T1.setFromAxisAngle(KOLD[i], bur * 0.42)); k[K.pazu[i]].quaternion.setFromAxisAngle(KOLD[i], bur * 0.58); const bk = Math.acos(sikis(d1.dot(d2), -1, 1)); k[K.dirsek[i]].quaternion.setFromAxisAngle(KOLH[i], bk);
    const Rf = R3.copy(Ru).multiply(T1.setFromAxisAngle(KOLH[i], bk)).invert().multiply(D.q[Q.el[i]]), tw = donme(Rf, KOLD[i]); T1.setFromAxisAngle(KOLD[i], tw * 0.62); k[K.onkol[i]].quaternion.copy(T1); k[K.el[i]].quaternion.copy(T1.invert()).multiply(Rf);
    for (let p = 0; p < 4; p++) { const c = D.s[sp + p]; for (let q = 0; q < 3; q++) k[K.parmak[i][p * 3 + q]].quaternion.setFromAxisAngle(PEKS[i], c * [1.22, 1.5, 0.95][q]); }
    { const c = D.s[sp + 4]; k[K.parmak[i][12]].quaternion.setFromAxisAngle(BASE[i].ic, c * 0.95).multiply(T1.setFromAxisAngle(BASE[i].bk, c * 0.35)); k[K.parmak[i][13]].quaternion.setFromAxisAngle(BASE[i].bk, c * 0.8); }
    // bacak
    const kl = C3.copy(KALCA0[i]).applyQuaternion(D.q[0]).add(D.p[0]).clone(), b = C5.copy(D.p[P.ayak[i]]), dz = ikiKemik(kl, b, UYLUK, BALDIR, D.p[P.diz[i]], C3), u1 = dz.clone().sub(kl).normalize(), u2 = b.clone().sub(dz).normalize(); C4.subVectors(b, kl).cross(D.p[P.diz[i]]).normalize();
    const Rt = takim(u1, C4, R1).multiply(UYT[i]), Rs = takim(u2, C4, R2).multiply(BAT[i]); k[K.kalca[i]].quaternion.copy(D.q[0]).invert().multiply(Rt); k[K.diz[i]].quaternion.copy(Rt).invert().multiply(Rs); k[K.bilek[i]].quaternion.copy(Rs).invert().multiply(D.q[Q.ayak[i]]); k[K.uc[i]].quaternion.setFromAxisAngle(X1, D.s[S.uc[i]]);
    if (olcu) { olcu.dirsek[i] = bk; olcu.kolKalk[i] = Math.acos(sikis(-d1.dot(C1.set(0, 1, 0).applyQuaternion(D.gq[3])), -1, 1)); olcu.diz[i] = Math.acos(sikis(u1.dot(u2), -1, 1)); olcu.kalca[i] = Math.acos(sikis(-u1.dot(C1.set(0, 1, 0).applyQuaternion(D.q[0])), -1, 1)); }
  }
  if (olcu) olcu.govde = 2 * (Math.acos(sikis(Math.abs(D.q[1].w), 0, 1)) + Math.acos(sikis(Math.abs(D.q[2].w), 0, 1)) + Math.acos(sikis(Math.abs(D.q[3].w), 0, 1))); return olcu;
}
/** Kemikleri ve iskeleti kurar */
/** Kemik dizeyleri işçinin kendi eksenindedir; yeri ve yönü ağın matrixWorld'ü bir kez verir. Harita kilometrelerce geniş: dünya koordinatı 32 bitte milimetre titrerdi (isarac.js'teki yol) */
class Iskelet extends THREE.Skeleton {
  constructor(kemikler, ters) { super(kemikler, ters); this.zincir = kemikler.map(() => new THREE.Matrix4()); }
  update() { const Z = this.zincir, b = this.bones, m = this.boneMatrices; for (let i = 0; i < b.length; i++) { const u = KEMIK[i][1]; b[i].updateMatrix(); if (u < 0) Z[i].copy(b[i].matrix); else Z[i].multiplyMatrices(Z[u], b[i].matrix); IT.multiplyMatrices(Z[i], this.boneInverses[i]).toArray(m, i * 16); } if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}
const IT = new THREE.Matrix4();
export function iskeletKur() { const k = KEMIK.map(() => new THREE.Bone()); KEMIK.forEach(([ad, ust], i) => { k[i].name = ad; if (ust < 0) k[i].position.copy(yer(i)); else { k[i].position.copy(fark(ust, i)); k[ust].add(k[i]); } }); return new Iskelet(k, KEMIK.map(([, , x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z))); }

// ---- yürüyüş: ayaklar dünyada durduğu yere kilitlidir ----
const ara = (T, v) => { let i = 1; while (i < T.length - 1 && v > T[i][0]) i++; const a = T[i - 1], b = T[i]; return kar(a[1], b[1], sikis((v - a[0]) / (b[0] - a[0]))); };
const ADIM = [[0, 0.32], [0.7, 0.53], [1.29, 0.715], [1.55, 0.775], [2, 0.88], [2.8, 1.06], [3.18, 1.16], [4.5, 1.5]], BASMA = [[0, 0.7], [1.29, 0.655], [1.55, 0.645], [2, 0.59], [2.7, 0.41], [3.18, 0.34], [4.5, 0.31]];   // hıza göre adım boyu (m) ve ayağın yerde kaldığı pay
/** Kayıt tablosundan okuma: tek (0…1 arası, uçları sabit), don (kapalı döngü); w: yürüyüşten koşuya geçiş */
const egri = (a, b, c, e, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a))), tekO = (T, u) => { const n = T.length - 1, x = sikis(u) * n, i = Math.min(n - 1, Math.floor(x)); return egri(T[Math.max(0, i - 1)], T[i], T[i + 1], T[Math.min(n, i + 2)], x - i); }, donO = (T, p) => { const n = T.length, x = (p - Math.floor(p)) * n, i = Math.floor(x) % n; return egri(T[(i + n - 1) % n], T[i], T[(i + 1) % n], T[(i + 2) % n], x - Math.floor(x)); };
const tek = (ad, u, w) => w <= 0 ? tekO(YURUME[ad], u) : w >= 1 ? tekO(KOSMA[ad], u) : kar(tekO(YURUME[ad], u), tekO(KOSMA[ad], u), w), don = (ad, p, w) => w <= 0 ? donO(YURUME[ad], p) : w >= 1 ? donO(KOSMA[ad], p) : kar(donO(YURUME[ad], p), donO(KOSMA[ad], p), w), kosPay = v => yum(1.9, 2.9, v);
/** Gidilen yoldan adım üretir. Ayağın bastığı ve kalktığı an karenin içinde bulunur: kare hızı değişse de aynı yere basar */
export class Yuruyus {
  constructor() { this.x = this.z = this.bas = 0; this.v = 0; this.faz = 0; this.var = false; this.sur = 0; this.f = [-1, 1].map(yan => ({ yan, basili: true, x: 0, z: 0, a: 0, lx: 0, lf: 0, la: 0, s: 1, sx: 0, sf: 0, sa: 0 })); this.D = 0.64; this.adim = 0.6; this.dogrudan = null; }
  koy(x, z, bas) { this.x = x; this.z = z; this.bas = bas; this.v = 0; this.gs = 0; this.ilk = true; }
  _dunya(f, x, F, a, X = this.x, Z = this.z, B = this.bas) { const c = Math.cos(B), n = Math.sin(B); f.x = X + x * c + F * n; f.z = Z + x * n - F * c; f.a = B + a; f.basili = true; }
  _yerel(f, X = this.x, Z = this.z, B = this.bas) { const c = Math.cos(B), n = Math.sin(B), dx = f.x - X, dz = f.z - Z; f.lx = dx * c + dz * n; f.lf = dx * n - dz * c; f.la = sar(f.a - B); }
  _kalk(f, X, Z, B) { this._yerel(f, X, Z, B); f.sx = f.lx; f.sf = f.lf; f.sa = f.la; f.basili = false; f.s = 0; f.h0 = 0; f.pk = null; f.e1 = f.e || 0; f.h1 = f.h || 0; f.k1 = f.kay || 0; }
  /** Durağan ayak yeri: [x, ileri, dönüklük] */
  static dur(yan) { return [yan * 0.112, 0.13 - yan * 0.022, yan * (yan > 0 ? 0.24 : 0.17)]; }
  _ol(v, geri, yan, one) { this.D = ara(BASMA, v); this.adim = ara(ADIM, v) * (geri ? 0.8 : 1); this.yan = yan ?? kar(0.095, 0.05, yum(2, 4.5, v)); this.w = kosPay(v); this.g = sikis(v / 0.9); this.onF = this.adim * this.D + kar(YURUME.on, KOSMA.on, this.w) + 0.03 + (one || 0); }
  /** Ortasından başlamış gibi iki ayağı da yerine koyar (film kesmesi) */
  kur(v, evre = 0) { this._ol(v); this.gs = this.g; this.faz = evre - Math.floor(evre); this.v = v; this.ilk = false; this.var = true; for (let i = 0; i < 2; i++) { const f = this.f[i], p = (this.faz + i * 0.5) % 1; if (p < this.D) this._dunya(f, f.yan * this.yan, this.onF - p * 2 * this.adim, f.yan * 0.13); else { f.basili = false; f.pk = this.D; f.sx = f.yan * this.yan; f.sf = this.onF - this.D * 2 * this.adim; f.sa = f.yan * 0.13; } } }
  /** yuru: adım atıyor mu; hiz: verilirse ölçülen yerine geçer */
  ilerle(x, z, bas, dt, { yuru, hiz, geri = false, yan, one }) {
    if (this.ilk) { this.x = x; this.z = z; this.bas = bas; this.ilk = false; for (const f of this.f) this._dunya(f, ...Yuruyus.dur(f.yan)); this.sur = 0; }
    const x0 = this.x, z0 = this.z, b0 = this.bas, dx = x - x0, dz = z - z0, db = sar(bas - b0), yol = Math.hypot(dx, dz); if (yol > 3) { this.koy(x, z, bas); return this.ilerle(x, z, bas, dt, { yuru, hiz, geri, yan, one }); }
    const olc = dt > 1e-6 ? yol / dt : 0; this.v = hiz != null && yuru ? hiz : this.v + (olc - this.v) * (1 - Math.exp(-dt * 8)); const yn = dx * Math.sin(bas) - dz * Math.cos(bas) < -1e-9 && yol > 1e-6 ? -1 : 1; if (yuru && yol > 0 || !this.adim) this._ol(this.v, yn < 0, yan, one);
    const yurur = yuru && (olc > 0.12 || this.var && olc > 0.05); this.x = x; this.z = z; this.bas = bas; this.gs = (this.gs || 0) + ((yurur ? this.g : 0) - (this.gs || 0)) * (1 - Math.exp(-dt * (yurur ? 12 : 8)));   // gövde ve kol salınımı durunca bir anda kesilmez
    if (yurur) {
      if (!this.var) { this.faz = ((yn > 0 ? this.D + 0.001 : 0.999) + (this.f[1].basili ? 0 : 0.5)) % 1;   /* havadaki ayak adımını sürdürür */ this.sur = 0; this.f.forEach((f, i) => { f.ilk = (this.faz + i * 0.5) % 1 >= this.D; }); } this.var = true; const p0 = this.faz, dp = yol / (2 * this.adim), p1 = p0 + yn * dp;
      for (let i = 0; i < 2; i++) { const f = this.f[i], a = p0 + i * 0.5, b = p1 + i * 0.5, gec = e => { const n = yn > 0 ? Math.ceil(a - e - 1e-9) + e : Math.floor(a - e + 1e-9) + e; const o = (n - a) / (b - a || 1); return o >= 0 && o <= 1 ? o : -1; }, bs = gec(yn > 0 ? 0 : this.D), kl = gec(yn > 0 ? this.D : 0), at = o => [kar(x0, x, o), kar(z0, z, o), b0 + db * o];
        const olay = [[bs, 1], [kl, 0]].filter(o => o[0] >= 0).sort((p, q) => p[0] - q[0]); for (const [o, tur] of olay) { const c = at(o); if (tur && !f.basili) f.ilk = false, this._dunya(f, f.yan * this.yan, yn > 0 ? this.onF : this.onF - 2 * this.adim * this.D, f.yan * 0.13, ...c); else if (!tur && f.basili && yn < 0) this._kalk(f, ...c); }
        const p = ((b % 1) + 1) % 1; if (p >= this.D && f.basili && yn < 0) this._kalk(f, x, z, bas); if (f.basili && yn > 0) { this._yerel(f); const u = (this.onF - f.lf) / (2 * this.adim * this.D); if (u >= 1 && (this.f[1 - i].basili || this.w > 0.3 || p >= this.D || u > 1.12) || p > this.D + 0.14) { const o = u > 1 && dp > 0 ? sikis((u - 1) * this.D / dp) : 0; this._kalk(f, kar(x, x0, o), kar(z, z0, o), bas - db * o); f.pk = Math.max(0.05, p - dp * o); const c = 0.35 + 0.65 * this.g, v = sikis(u); f.e1 = tek('be', v, this.w) * c; f.h1 = tek('bh', v, this.w) * c; f.k1 = tek('bk', v, this.w) * c; } }   /* ayak, gövde onu geride bırakınca kalkar: hız değişirken adım yarıda kesilmez, bacak da gerilip gövdeyi çökertmez */ if (f.pk == null && !f.basili) f.pk = yn > 0 ? Math.max(this.D, p) : this.D; if (p < this.D && !f.basili && !(yn > 0 && p > f.pk - 0.12)) /* hızlanıp yavaşlarken savrulan ayak yarı yolda yere yapışmaz, sırasını bekler */ this._dunya(f, f.yan * this.yan, this.onF - p * 2 * this.adim, f.yan * 0.13);
        if (f.basili) { this._yerel(f); f.u = yn > 0 ? sikis((this.onF - f.lf) / (2 * this.adim * this.D)) : p / this.D; /* topuğun kalkışı ayağın gövdeye göre yerinden: hız değişirken de bacak yetişir */ } else { const s = sikis((p - f.pk) / (1 - f.pk)), g = yn > 0 ? s : 1 - s, e = g * g * (3 - 2 * g), ku = f.k1 || 0; f.g = g; f.sw = s; f.lx = kar(f.sx, f.yan * this.yan, e) + f.yan * tek('sx', s, this.w) * this.g; f.lf = yn > 0 ? kar(f.sf + ku, this.onF, f.ilk ? e : tek('sf', s, this.w)) : kar(f.sf, this.onF - 2 * this.adim * this.D, e); f.la = kar(f.sa, f.yan * 0.13, e); } }
      this.faz = ((p1 % 1) + 1) % 1;
    } else {
      if (this.var) for (const f of this.f) if (!f.basili) { f.sx = f.lx; f.sf = f.lf; f.sa = f.la; f.s = 0; f.h0 = f.h || 0; } if (this.var) for (const f of this.f) { f.e0 = f.e || 0; f.y0 = f.h || 0; f.k0 = f.kay || 0; f.son = 1; } this.var = false; this.sur += dt; for (const f of this.f) { f.son = (f.son || 0) * Math.exp(-dt * 11); if (f.son < 0.03) f.e = f.h = f.kay = 0; } let kalan = dt;      // durunca ayaklar sırayla yerini bulur
      while (kalan > 0) { const h = Math.min(kalan, 1 / 60); kalan -= h; for (let i = 0; i < 2; i++) { const f = this.f[i], [tx, tf, ta] = Yuruyus.dur(f.yan); if (f.basili) { this._yerel(f); f.u = 0.3; if ((Math.hypot(f.lx - tx, f.lf - tf) + Math.abs(sar(f.la - ta)) * 0.2) > (this.sur > 0.7 ? 0.035 : 0.1) && this.f[1 - i].basili) this._kalk(f, x, z, bas); } if (!f.basili) { f.s += h / 0.36; const e = yum(0, 1, f.s); f.g = f.s; f.sw = f.s; f.lx = kar(f.sx, tx, e); f.lf = kar(f.sf, tf, e); f.la = kar(f.sa, ta, e); if (f.s >= 1) this._dunya(f, tx, tf, ta); } } }
    }
  }
}

// ---- duruşlar ----
const nefes = (t, h = 1.5) => Math.sin(t * h) * 0.8 + Math.sin(t * h * 0.5 + 0.6) * 0.2, salin = (t, s) => (Math.sin(t * 1.13 + s) + 0.6 * Math.sin(t * 2.37 + s * 1.7) + 0.28 * Math.sin(t * 4.91 + s * 2.9)) / 1.88;
/** Anahtarlar arasında kırılmadan dönen kapalı eğri: l: [[evre, …değerler]] (evre 0…1) */
function donen(l, t, o) { const n = l.length; t -= Math.floor(t); let i = n - 1; for (let j = 0; j < n; j++) if (t >= l[j][0]) i = j; if (t < l[0][0]) i = n - 1; const al = j => { const k = ((j % n) + n) % n; return [l[k], l[k][0] + Math.floor(j / n)]; }, [a, ta] = al(i), [b, tb] = al(i + 1), [p, tp] = al(i - 1), [q, tq] = al(i + 2), T = t < l[0][0] ? t + 1 : t, h = tb - ta, u = (T - ta) / h, u2 = u * u, u3 = u2 * u; for (let k = 1; k < a.length; k++) { const s0 = (a[k] - p[k]) / (ta - tp), s1 = (b[k] - a[k]) / h, s2 = (q[k] - b[k]) / (tq - tb), m = (x, y) => x * y <= 0 ? 0 : 2 * x * y / (x + y); o[k - 1] = (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m(s0, s1) * h + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m(s1, s2) * h; } return o; }
const O = [], G1 = V(), G2 = V(), G3 = V(), G4 = V(), G5 = V(), G6 = V(), GQ = D4();
/** Çay tabağı: parmakların baktığı yön, avuç ortasından parmaklara doğru kayması ve avucun üstündeki payı (m) */
export const TABAK_U = 0.03; const TABAK_F = V(0.62, 0, -0.785), TABAK_Y = 0.014;

/** Yürüyüş durumundan ayaklar (dur, yuru, kos, it, cek) */
function adimlar(D, y, agir) {
  const w = y.w || 0, gc = 0.35 + 0.65 * (y.g ?? 1); for (let i = 0; i < 2; i++) {
    const f = y.f[i]; let e = 0, h = 0, kay = 0;
    if (y.var) { if (f.basili) { const u = f.u; e = tek('be', u, w) * gc; if (e > 0) e *= 0.72; h = tek('bh', u, w) * gc; kay = tek('bk', u, w) * gc; } else { const s = f.sw, es = 1 - yum(0, 0.4, s); e = tek('se', s, w) * gc; if (e > 0) e *= 0.72; h = tek('sh', s, w) * gc * (1 - 0.12 * agir); e += ((f.e1 || 0) - tek('se', 0, w) * gc) * es; h += ((f.h1 || 0) - tek('sh', 0, w) * gc * (1 - 0.12 * agir)) * es; } f.e = e; f.h = h; f.kay = kay; }
    else { const s = f.son || 0; if (!f.basili) { const n = sikis(f.s); h = 0.045 * Math.sin(PI * n) + (f.h0 || 0) * (1 - n) ** 2; e = -0.3 * Math.sin(PI * n) + (f.e0 || 0) * s; } else { e = (f.e0 || 0) * s; h = (f.y0 || 0) * s; kay = (f.k0 || 0) * s; } }
    D.ayak(i, f.lx, f.lf + kay, f.la, e, Math.max(0, h), 0.03); }
}
/** Yürüyen gövde: ortak taban, gerçek adım kaydından (yuruyus-veri.js). eg: öne eğiklik */
function yuruyen(D, t, o, y, { eg = 0.1, kolSal = 1, yorgun = 0.6 } = {}) {
  const w = y.w || 0, g = y.gs ?? 0, p = y.faz, ny = nefes(t, 1.7 + w), k = (ad, c = 1) => don(ad, p, w) * g * c, sap = (ad, or, c = 1) => (don(ad, p, w) - or) * g * c, bx = kar(0.062, -0.052, w), gx = kar(-0.092, -0.08, w), hx = kar(-0.21, 0.051, w); adimlar(D, y, yorgun);
  const egik = -(eg * 0.7 + 0.14 * w) * g - 0.03; D.p[0].set(k('yx', 1.15), 0, 0.012 - 0.02 * g); D.don(0, egik * 0.35 + sap('kx', bx, 0.7), k('ky', 1.25), k('kz', 0.62));
  D.sigdir(0.948 - 0.006 * yorgun - 0.03 * w * g + k('yy'), [0, 1].map(i => y.f[i].basili || !y.var ? true : kar(0.45, 1.1, w) * Math.min(y.f[i].sw, (1 - y.f[i].sw) * 0.4)));
  const ex = sap('gx', gx), ey = k('gy', 1.15), ez = k('gz', 0.62); D.don(1, egik * 0.25 + ex * 0.3, ey * 0.3, ez * 0.45); D.don(2, egik * 0.25 - 0.025 * yorgun + ex * 0.35, ey * 0.35, ez * 0.35); D.don(3, egik * 0.25 - 0.045 * yorgun + ex * 0.35 + ny * 0.008, ey * 0.35, ez * 0.2);
  const by = -(don('ky', p, w) * 1.25 + don('gy', p, w) * 1.15) * g, bzz = -(don('kz', p, w) + don('gz', p, w)) * 0.62 * g; D.don(4, -0.08 * yorgun - egik * 0.4 + sap('bx', hx, 0.5), by * 0.45, bzz * 0.4); D.don(5, -0.03 * yorgun - egik * 0.35 + sap('bx', hx, 0.5), by * 0.45, bzz * 0.4);   // baş yola bakar, gövdeyle savrulmaz
  for (let i = 0; i < 2; i++) { D.s[S.omuzY[i]] = -0.05 * yorgun + ny * 0.012; D.s[S.omuzO[i]] = 0.07 * yorgun + (i ? -1 : 1) * don('il', p, w) * 0.12 * g; } D.govde();
  for (let i = 0; i < 2; i++) { const q = p + i * 0.5, dk = kar(0.28, kar(donO(YURUME.dk, q) * 0.92 - 0.02, donO(KOSMA.dk, q) * 0.86, w), g), il = kar(0.05, kar(0.075 + donO(YURUME.il, q) * 2.1, donO(KOSMA.il, q) * 1.12 + 0.02, w), g) * kar(1, kolSal, g), yn = 0.15 + kar(donO(YURUME.yn, q) * 0.55, donO(KOSMA.yn, q) * 0.8, w) * g; D.kol(i, il, yn, kar(0.18, 0.5, w * g), dk, 0.25 + 0.06 * i, 0.06); D.parmak(i, kar(0.3, 0.55, w), 0.38, 0.44, 0.5, 0.25); } D.s[S.alet] = 0;
}
/** Kaldırıma oturmuş gövde. h: oturulan yerin yüksekliği */
function oturan(D, t, o, { one = 0, sag = 0 } = {}) {
  const h = o.yukseklik ?? 0.17, ny = nefes(t, 1.25), k = salin(t * 0.21, 3), hy = h + 0.108; D.p[0].set(k * 0.006, hy + 0.035, 0.03);
  D.don(0, 0.1 - one * 0.1, 0, k * 0.012); D.don(1, -0.32 - one * 0.1 + ny * 0.004); D.don(2, -0.36 - one * 0.1 - ny * 0.004, sag * 0.05); D.don(3, -0.3 - one * 0.06 + ny * 0.014, sag * 0.08); D.don(4, -0.1 - one * 0.1, sag * 0.12 + salin(t * 0.17, 9) * 0.05); D.don(5, -0.06 - one * 0.2 + salin(t * 0.13, 1) * 0.02, sag * 0.12 + salin(t * 0.17, 9) * 0.06);
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; D.ayak(i, s * 0.2 + (i ? 0.02 : 0), 0.66 + (i ? 0.055 : -0.02), s * 0.2, 0, 0, 0.16); D.s[S.omuzY[i]] = 0.1 + ny * 0.02; D.s[S.omuzO[i]] = 0.3; } D.s[S.alet] = 0; D.govde(); return ny;
}
/** Uyluğun üstünde bir yer. a: kalçadan dize 0…1; dizin üstünde el ve defter buraya konur */
function uylukUstu(D, i, a, yuk, o) { const kl = G4.copy(KALCA0[i]).applyQuaternion(D.q[0]).add(D.p[0]), b = G5.copy(D.p[P.ayak[i]]), dz = ikiKemik(kl, b, UYLUK, BALDIR, D.p[P.diz[i]], C3); o.lerpVectors(kl, dz, a); C1.subVectors(dz, kl).normalize(); C2.set(0, 1, 0).addScaledVector(C1, -C1.y).normalize(); return o.addScaledVector(C2, yuk); }

/** Kalemin ucu, defterin takımında: satır boyunca yazar, satır sonunda kalkıp durur, alta geçer */
export function kalemUcu(t, o) { const s = (t / 5.2) % 1, yaz = yum(0.02, 0.08, s) * (1 - yum(0.74, 0.8, s)); return o.set(0.054 + kar(-0.038, 0.036, sikis((s - 0.05) / 0.7)) + Math.sin(t * 23) * 0.0012 * yaz, 0.0062 + (1 - yaz) * 0.012, -0.03 + Math.sin(t * 17) * 0.0019 * yaz + (Math.floor(t / 5.2) % 5) * 0.01); }
const DURUS = {
  dur(D, t, o, y) {
    const yorgun = o.yorgun ?? 0.6, w = Math.sin(t * 0.52), ag = Math.sign(w) * Math.pow(Math.abs(w), 0.45), ny = nefes(t); adimlar(D, y, yorgun); D.p[0].set(ag * 0.03, 0, 0.02); D.don(0, -0.02, ag * 0.03, ag * 0.035); D.sigdir(0.957 - 0.008 * yorgun);
    D.don(1, -0.02, -ag * 0.02, -ag * 0.03); D.don(2, -0.05 * yorgun, 0, -ag * 0.02); D.don(3, -0.07 * yorgun + ny * 0.011, 0, 0); D.don(4, -0.12 * yorgun, salin(t * 0.19, 2) * 0.16); D.don(5, -0.05 + salin(t * 0.15, 6) * 0.03, salin(t * 0.19, 2) * 0.2, -ag * 0.02);
    for (let i = 0; i < 2; i++) { D.s[S.omuzY[i]] = -0.05 * yorgun + ny * 0.016; D.s[S.omuzO[i]] = 0.1 * yorgun; } D.govde(); for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; D.kol(i, 0.03 + s * ag * 0.02 + salin(t * 0.3, i * 5) * 0.012, 0.17 + ny * 0.004, 0.2, 0.26 + i * 0.07, 0.3, 0.05); D.parmak(i, 0.27 + i * 0.05, 0.36, 0.42, 0.46, 0.2); } D.s[S.alet] = 0;
  },
  yuru(D, t, o, y) { yuruyen(D, t, o, y, { yorgun: o.yorgun ?? 0.6 }); },
  kos(D, t, o, y) { yuruyen(D, t, o, y, { yorgun: 0.25, eg: 0.14 }); },
  otur(D, t, o) {
    const ny = oturan(D, t, o); for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, e = uylukUstu(D, i, 0.86, 0.118, G1); G2.set(-s * 0.05 - (i ? 0.01 : 0), e.y - 0.03 - i * 0.045 + ny * 0.002, -(0.61 + i * 0.035)); /* bilek dizlerin önünde, ortada sarkar */ D.p[P.el[i]].copy(G2); D.p[P.dirsek[i]].copy(e).sub(G3.addVectors(D.om[i], G2).multiplyScalar(0.5)).normalize(); D.tutus(i, G2.set(-s * 0.02, e.y - 0.11 - i * 0.03, -(0.63 + i * 0.03)), G3.set(-s * 0.55, -0.1, -0.6), G4.set(-s * 0.5, -0.75, 0.25), 0.01); D.parmak(i, 0.36, 0.42, 0.48, 0.52, 0.3); }
  },
  defter(D, t, o) {
    const ny = oturan(D, t, o), bk = salin(t * 0.13, 1) * 0.02; D.don(1, -0.25 + ny * 0.004); D.don(2, -0.26 - ny * 0.004, 0.03); D.don(3, -0.19 + ny * 0.012, 0.04); D.don(4, -0.2, 0.05); D.don(5, -0.3 + bk, 0.04 + bk); D.govde();   // sırtı 'otur'dan dik: defter omzunun üstünden görünsün
    const u = uylukUstu(D, 0, 0.93, 0.112, G1); D.p[P.alet].set(-0.035, u.y + 0.035, u.z - 0.015); D.q[Q.alet].setFromEuler(EU.set(0.5, 0.12, 0.02)); D.s[S.alet] = 1; const a = GQ.copy(D.q[Q.alet]), n = G5.set(0, 1, 0).applyQuaternion(a), dy = D.p[P.alet];
    G2.set(-0.112, -0.006, 0.03).applyQuaternion(a).add(dy); D.tutus(0, G2, G3.set(0.15, 0.1, -1).applyQuaternion(a), G4.set(1, 0.35, 0).applyQuaternion(a), 0.004, V(-0.8, -0.4, 0.4)); D.parmak(0, 0.5, 0.52, 0.55, 0.6, 0.15);
    // yazı: satır boyunca ince titreme, arada durup düşünür
    kalemUcu(t, G2).add(G3.set(0.012, 0.0255, 0.015)).applyQuaternion(a).add(dy); D.tutus(1, G2, G3.set(-0.75, 0.35, -0.65).applyQuaternion(a), G4.set(-0.45, -0.85, -0.1).applyQuaternion(a), 0.004, V(0.9, -0.35, 0.3)); D.parmak(1, 0.52, 0.56, 0.72, 0.8, 0.62);
  },
  cay(D, t, o) {
    const T = o.sure ?? 7, u = (t / T) % 1, k = yum(0.16, 0.34, u) * (1 - yum(0.6, 0.78, u)), ic = yum(0.35, 0.42, u) * (1 - yum(0.52, 0.6, u)); let e = null;
    if (o.ayakta) { DURUS.dur(D, t, o, o.yuruyus); D.don(4, -0.07 + ic * 0.16); D.don(5, -0.06 + ic * 0.2 - k * 0.05); D.govde(); } else { oturan(D, t, o, { one: -0.05 * k }); D.don(4, -0.12 + ic * 0.2 + k * 0.05); D.don(5, -0.08 + ic * 0.22); D.govde(); e = uylukUstu(D, 0, 0.84, 0.115, G1); }
    // sol el avucu yukarıda tabağı taşır; bardak onun az üstünde bekler (damla tabağa düşsün), ağza gider, geri iner. Sağ el bardağın alt yarısını sarar: çay ve ağız görünür
    const tb = G6.set(-0.03, (e ? e.y + 0.05 : 1.07) + 0.05 * k + salin(t * 0.5, 7) * 0.003, e ? -0.5 : -0.33); D.tutus(0, G2.copy(TABAK_F).multiplyScalar(-TABAK_U).add(tb).setY(tb.y + TABAK_Y), G3.set(TABAK_F.z, 0, -TABAK_F.x), G4.set(0, 1, 0), 0.016, V(-0.75, -0.6, 0.2)); D.parmak(0, -0.085, -0.085, -0.075, -0.06, 0.2);   // parmaklar tabağın altında düz, başparmak kenarın üstünde
    // bardağın ağzı dudağa değer. Dudak başın takımındadır, baş kıpırdasa da bardak yanaşır
    const eg = ic * 0.62; G3.set(0, Math.cos(eg), Math.sin(eg)); const ag = G1.set(0, 0.031, -0.119).applyQuaternion(D.gq[5]).add(D.gp[5]).addScaledVector(G3, -0.0705); ag.y += Math.sin(eg) * 0.0272; ag.z -= Math.cos(eg) * 0.0272; G2.set(tb.x + 0.004, tb.y + 0.068, tb.z).lerp(ag, k); G2.y += Math.sin(PI * k) * 0.025; D.p[P.alet].copy(G2); D.q[Q.alet].setFromAxisAngle(X1, eg); D.s[S.alet] = 1;
    D.tutus(1, G2, G3, G4.set(-0.9, 0, kar(-0.3, 0.15, k)), 0.022, V(0.75, -0.75, 0.1)); D.parmak(1, 0.62, 0.62, 0.7, 0.86, 0.56);
  },
  /** Kamyonun arka basamağı: yüzü kamyona, bir eli demirde. o.sarsinti 0…1, o.demir: [x, y, z] (kök takımında) */
  tutun(D, t, o) {
    const s = o.sarsinti ?? 0.6, i = o.el === 'sol' ? 0 : 1, n = i ? 1 : -1, tk = Math.sin(t * 13.1) * 0.35 + Math.sin(t * 21.7 + 1) * 0.2 + Math.max(0, Math.sin(t * 2.9)) ** 8 * Math.sin(t * 19) * 1.2, yl = salin(t * 1.5, 4), b = salin(t * 0.8, 1);   // titreşim, yavaş salınım
    D.ayak(0, -0.15, 0.13, -0.26); D.ayak(1, 0.14, 0.1, 0.24); D.p[0].set(-n * 0.02 + yl * 0.022 * s, 0, 0.085 + b * 0.02 * s); D.don(0, 0.02, -n * 0.12, -n * 0.03 + yl * 0.02 * s); D.sigdir(0.895 + tk * 0.009 * s - Math.abs(yl) * 0.012 * s, [true, true], 0.03);
    D.don(1, -0.04 - tk * 0.012 * s, -n * 0.08, n * 0.03 - yl * 0.03 * s); D.don(2, -0.07, -n * 0.1, -yl * 0.02 * s); D.don(3, -0.08 + tk * 0.01 * s, -n * 0.1); D.don(4, -0.05 - tk * 0.015 * s, -n * 0.24); D.don(5, -0.02 + tk * 0.02 * s, -n * 0.3, yl * 0.03 * s);
    D.s[S.omuzY[i]] = 0.18; D.s[S.omuzO[i]] = 0.22; D.s[S.omuzY[1 - i]] = -0.03; D.s[S.omuzO[1 - i]] = 0.05; D.s[S.alet] = 0; D.govde(); const d = o.demir || [n * 0.3, 1.5, -0.33]; D.tutus(i, G1.set(...d), G2.set(0, 1, 0), G3.set(-n * 0.35, 0, -1), 0.017, V(n * 0.85, -0.8, 0.1)); D.parmak(i, 0.88, 0.9, 0.92, 0.94, 0.95);
    if (o.ikiEl) { D.tutus(1 - i, G1.set(-n * 0.26, 1.12, -0.33), G2.set(n, 0, 0), G3.set(0, -0.3, -1), 0.017, V(-n * 0.7, -0.8, 0.3)); D.parmak(1 - i, 0.88, 0.9, 0.92, 0.94, 0.95); } else { D.kol(1 - i, 0.06 + b * 0.05 * s, 0.24 + Math.abs(yl) * 0.05 * s, 0.25, 0.42 + b * 0.05, 0.3, 0.08); D.parmak(1 - i, 0.42, 0.48, 0.52, 0.56, 0.3); }
  },
  /** Tekerlekli konteyner: kol yüksekliği o.kol (1,06 m), gövdeden uzaklığı o.uzak */
  it(D, t, o, y) {
    const yk = o.yuk ?? 0.6, g = y.var ? 1 : 0.4; yuruyen(D, t, o, y, { eg: 0.16 + 0.22 * yk, kolSal: 0, yorgun: 0.7 }); const f = Math.cos(4 * PI * y.faz) * g; D.don(1, -0.1 - 0.06 * yk); D.don(4, 0.1 + 0.12 * yk); D.don(5, 0.06 + 0.1 * yk + f * 0.01); for (let i = 0; i < 2; i++) { D.s[S.omuzY[i]] = 0.06; D.s[S.omuzO[i]] = 0.32; } D.govde();
    const kb = o.kol ?? 1.06, uz = o.uzak ?? 0.56, en = o.en ?? 0.26; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; D.tutus(i, G1.set(s * en, kb, -uz), G2.set(-s, 0.05, 0), G3.set(0, -0.42, -0.9), 0.016, V(s * 0.75, -0.7, 0.25)); D.parmak(i, 0.86, 0.88, 0.9, 0.92, 0.85); }
  },
  /** Konteyneri arkasından çeker; yüzü gittiği yöne değil arkadaki yüke dönüktür */
  cek(D, t, o, y) {
    const yk = o.yuk ?? 0.6; yuruyen(D, t, o, y, { eg: 0.15 + 0.2 * yk, kolSal: 0.6, yorgun: 0.7 }); T3.copy(D.q[0]); const f = 2 * PI * y.faz, bk = 0.8 + 0.2 * Math.sin(t * 0.7); D.don(1, -0.17 - 0.12 * yk, -0.2 * bk); D.don(2, -0.13, -0.24 * bk); D.don(3, -0.1, -0.22 * bk + Math.cos(f) * 0.02); D.don(4, 0.12, -0.42 * bk); D.don(5, 0.08, -0.52 * bk, 0.05);
    D.s[S.omuzY[1]] = -0.04; D.s[S.omuzO[1]] = -0.3; D.s[S.omuzY[0]] = 0.02; D.s[S.omuzO[0]] = 0.12; D.govde(); D.kol(0, 0.1 + Math.cos(f) * 0.16, 0.24, 0.2, 0.4 + Math.cos(f) * 0.1, 0.25, 0.06); D.parmak(0, 0.32, 0.4, 0.46, 0.5, 0.25); D.tutus(1, G1.set(0.25, o.kol ?? 0.95, o.uzak ?? 0.3), G2.set(1, 0, 0.05), G3.set(0, -0.35, 1), 0.016, V(0.9, 0.15, -0.35)); D.parmak(1, 0.88, 0.9, 0.92, 0.94, 0.9);
    if (o.ikiEl !== false && yk > 0.75) { D.tutus(0, G1.set(-0.02, o.kol ?? 0.95, (o.uzak ?? 0.3) - 0.02), G2.set(-1, 0, 0), G3.set(0, -0.35, 1), 0.016, V(-0.6, -0.6, -0.4)); D.parmak(0, 0.88, 0.9, 0.92, 0.94, 0.9); }
  },
  /** Kürek: alet takımının başlangıcı sapın palaya girdiği yer, +Y sapın ucu, palanın yük taşıyan yüzü +Z. Bir savuruş o.sure saniye */
  kurek(D, t, o) {
    const T = o.sure ?? 2.9, u = t / T, y0 = o.zemin ?? 0;
    // evre: pala x, y, ileri | sap ucunun yeri x, y, ileri (sağ kalçanın dışında kalır, gövde dönünce öne gelir; yoksa sap karnı deler) | leğen x, y, ileri, dönüş | gövde eğim, burulma, yana | pala burulması | baş
    const a = donen([
      [0.00, 0.03, 0.13, 0.80, 0.35, 0.93, 0.10, 0.00, 0.870, 0.02, 0.10, 0.62, -0.2, 0.00, 0.00, 0.10],
      [0.12, 0.02, 0.05, 0.88, 0.35, 0.80, 0.13, 0.01, 0.815, 0.10, 0.12, 0.90, -0.28, 0.00, 0.00, 0.06],
      [0.23, 0.02, 0.035, 1.02, 0.34, 0.70, 0.22, 0.01, 0.775, 0.19, 0.12, 1.04, -0.3, 0.00, 0.00, 0.02],
      [0.35, 0.02, 0.17, 0.96, 0.35, 0.78, 0.15, 0.00, 0.790, 0.12, 0.10, 0.96, -0.22, 0.02, 0.00, 0.04],
      [0.49, -0.10, 0.52, 0.86, 0.35, 0.93, 0.10, -0.01, 0.875, 0.03, 0.12, 0.52, 0.02, 0.03, 0.05, 0.10],
      [0.61, -0.52, 0.82, 0.76, 0.30, 1.00, 0.27, -0.03, 0.915, 0.01, 0.26, 0.26, 0.5, 0.04, 0.35, 0.12],
      [0.69, -0.84, 0.92, 0.50, 0.18, 1.00, 0.37, -0.05, 0.920, 0.00, 0.34, 0.20, 0.78, 0.05, 1.35, 0.10],
      [0.79, -0.78, 0.70, 0.52, 0.19, 0.97, 0.37, -0.04, 0.910, 0.00, 0.30, 0.28, 0.66, 0.04, 1.00, 0.10],
      [0.91, -0.24, 0.32, 0.74, 0.31, 0.95, 0.22, -0.01, 0.890, 0.00, 0.16, 0.46, 0.12, 0.02, 0.15, 0.12]], u, O);
    const [px, py, pf, sx, sy, sz, kx, ky, kf, kdon, eg, bu, yan, ro, bs] = a; D.ayak(0, -0.17, 0.4, -0.12, 0, 0, 0.06); D.ayak(1, 0.2, -0.12, 0.45, -0.18 * yum(0.7, 0.86, eg), 0, 0.08); D.p[0].set(kx, 0, -kf); D.don(0, -eg * 0.42, kdon, 0); D.sigdir(ky, [true, true], 0.03); D.don(1, -eg * 0.2, bu * 0.25, yan); D.don(2, -eg * 0.2, bu * 0.35, yan); D.don(3, -eg * 0.2, bu * 0.4); D.don(4, eg * 0.12 - bs * 0.2, bu * 0.1); D.don(5, eg * 0.18 - bs * 0.3, bu * 0.12); for (let i = 0; i < 2; i++) { D.s[S.omuzY[i]] = i ? 0.05 : -0.05; D.s[S.omuzO[i]] = i ? 0.1 : 0.4; } D.govde();
    const e = G1.set(sx - px, sy - py, pf - sz).normalize(), n = G2.set(0, 1, 0).addScaledVector(e, -e.y).normalize(); G3.crossVectors(e, n).normalize(); n.multiplyScalar(Math.cos(ro)).addScaledVector(G3, -Math.sin(ro)); G3.crossVectors(e, n); M.makeBasis(G3, e, n); D.q[Q.alet].setFromRotationMatrix(M); D.p[P.alet].set(px, py + y0, -pf); D.s[S.alet] = 1;
    // sağ el sapın ucunda, sol el batırırken gövdeye yakın, kaldırırken sap boyunca palaya kayar
    G4.copy(D.p[P.alet]).addScaledVector(e, 0.92); D.tutus(1, G4, G5.copy(e).negate(), G3.copy(n).multiplyScalar(-0.75).add(B6.set(-0.5, -0.2, -0.35)), 0.017, V(0.75, 0.25, 0.75)); const sol = s => D.tutus(0, G4.copy(D.p[P.alet]).addScaledVector(e, s), G5.copy(e).negate(), G3.copy(n).multiplyScalar(0.9).add(B6.set(0.45, 0, 0)), 0.017, V(-0.8, -0.55, 0.1)), uz = u - Math.floor(u); let sy2 = 0.7 - 0.24 * yum(0.26, 0.42, uz) * (1 - yum(0.82, 0.98, uz)); sol(0);
    // yetişmediği yerde el sap boyunca gövdeye kayar
    { const c = B6.subVectors(D.p[P.el[0]], D.om[0]), be = c.dot(e), kk = be * be - c.lengthSq() + 0.565 ** 2, en = kk > 0 ? -be - Math.sqrt(kk) : -be, h = 0.05, f = h - Math.abs(sy2 - en); sy2 = Math.min(0.83, Math.max(sy2, en) + (f > 0 ? f * f / h * 0.25 : 0)); } sol(sy2);
    for (let i = 0; i < 2; i++) D.parmak(i, 0.88, 0.9, 0.92, 0.94, 0.95);
  },
  /** Çalı süpürgesi: başlangıç süpürgenin yere değdiği yer, +Y sapın ucu */
  supur(D, t, o) {
    const T = o.sure ?? 2.1, u = t / T, a = donen([[0.0, 0.42, 0.012, 0.52, 0.16, -0.24, 0.02], [0.12, 0.36, 0.0, 0.56, 0.18, -0.2, 0.02], [0.48, -0.34, 0.0, 0.66, 0.24, 0.24, -0.02], [0.6, -0.46, 0.05, 0.64, 0.22, 0.3, -0.03], [0.8, -0.02, 0.1, 0.56, 0.16, 0.05, 0.0]], u, O), [px, py, pf, eg, bu, kx] = a; D.ayak(0, -0.15, 0.3, -0.16); D.ayak(1, 0.17, -0.02, 0.32); D.p[0].set(kx, 0, -0.06); D.don(0, -eg * 0.5, bu * 0.35); D.sigdir(0.93, [true, true], 0.02); D.don(1, -eg * 0.4, bu * 0.3); D.don(2, -0.08 - eg * 0.3, bu * 0.35); D.don(3, -0.12, bu * 0.35); D.don(4, -0.12, -bu * 0.3); D.don(5, -0.12, -bu * 0.3); for (let i = 0; i < 2; i++) { D.s[S.omuzY[i]] = 0; D.s[S.omuzO[i]] = i ? 0.15 : 0.4; } D.govde();
    D.p[P.alet].set(px, py, -pf); const e = G1.set(0.15 - px * 0.68, 1.3 - py, -0.42 + pf).normalize(), n = G2.set(0, 0, 1).addScaledVector(e, -e.z).normalize(); G3.crossVectors(e, n); M.makeBasis(G3, e, n); D.q[Q.alet].setFromRotationMatrix(M); D.s[S.alet] = 1;
    G4.copy(D.p[P.alet]).addScaledVector(e, 1.3); D.tutus(1, G4, G5.copy(e), G3.copy(n).multiplyScalar(-0.8).add(B6.set(-0.7, 0, 0)), 0.015, V(0.8, -0.5, 0.3)); G4.copy(D.p[P.alet]).addScaledVector(e, 0.98); D.tutus(0, G4, G5.copy(e).negate(), G3.copy(n).multiplyScalar(-0.3).add(B6.set(0.9, 0, -0.2)), 0.015, V(-0.8, -0.6, 0.2)); for (let i = 0; i < 2; i++) D.parmak(i, 0.88, 0.9, 0.92, 0.94, 0.95);
  },
  /** Su tabancası: başlangıç arka tutamak, namlu -Z. o.yon: yana (radyan), o.egim: aşağı eksi; suyun tepmesi titretir */
  tut(D, t, o) {
    const g = o.basinc ?? 1, tr = (Math.sin(t * 31) + Math.sin(t * 47 + 1)) * 0.0018 * g, s = salin(t * 0.55, 2), yo = -(o.yon ?? 0) + s * 0.05, eg = (o.egim ?? -0.3) + salin(t * 0.4, 8) * 0.03; D.ayak(0, -0.16, 0.32, -0.12); D.ayak(1, 0.17, -0.02, 0.42); D.p[0].set(s * 0.012, 0, -0.03); D.don(0, -0.1 * g - 0.03, yo * 0.3 - 0.12); D.sigdir(0.918, [true, true], 0.02); D.don(1, -0.06, yo * 0.2 - 0.05); D.don(2, -0.08, yo * 0.2 - 0.05); D.don(3, -0.08 + tr * 3, yo * 0.2 - 0.05); D.don(4, -0.1 + eg * 0.15, yo * 0.05 + 0.12); D.don(5, -0.03 + eg * 0.2, yo * 0.05 + 0.14); D.s[S.omuzY[0]] = 0.02; D.s[S.omuzY[1]] = 0.06; D.s[S.omuzO[0]] = 0.35; D.s[S.omuzO[1]] = 0.05; D.govde();
    const q = D.q[Q.alet].setFromEuler(EU.set(eg + tr * 2, yo, 0)); D.p[P.alet].set(0.17, 1.06 + tr, -0.2).applyAxisAngle(Y1, yo * 0.7); D.s[S.alet] = 1; D.tutus(1, G1.copy(D.p[P.alet]), G2.set(0, 0.9, -0.25).applyQuaternion(q), G3.set(-0.75, 0, -0.65).applyQuaternion(q), 0.017, V(0.7, -0.55, 0.6)); D.tutus(0, G1.set(0, 0.035, -0.34).applyQuaternion(q).add(D.p[P.alet]), G2.set(0.05, 0.1, -1).applyQuaternion(q), G3.set(0.45, 0.9, 0).applyQuaternion(q), 0.018, V(-0.75, -0.7, 0)); D.parmak(1, 0.62, 0.9, 0.92, 0.94, 0.9); D.parmak(0, 0.86, 0.88, 0.9, 0.92, 0.85);
  }
};
export const DURUSLAR = Object.keys(DURUS), GIDEN = new Set(['yuru', 'kos', 'it', 'cek']);
export const durusHesapla = (ad, D, t, o, y) => { DURUS[ad](D, t, o, y); return D; };
/** Üretim aracının kumaşı oturttuğu üç duruş: 0 ayakta, 1 oturmuş, 2 kollar kalkık ve dizler kırık */
export function kalipDurus(D, n) {
  if (n === 1) { oturan(D, 0, {}); for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, e = uylukUstu(D, i, 0.86, 0.125, G1); D.p[P.dirsek[i]].copy(e).sub(G3.addVectors(D.om[i], G2.set(-s * 0.05, e.y - 0.03, -0.66)).multiplyScalar(0.5)).normalize(); D.tutus(i, G2.set(-s * 0.03, e.y - 0.1, -0.7), G3.set(-s * 0.55, -0.1, -0.6), G4.set(-s * 0.5, -0.75, 0.25), 0.01); D.parmak(i, 0.3); } return D; }
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; D.ayak(i, s * 0.115, n ? 0.2 : 0.13, s * 0.15, 0, 0, 0.05); D.s[S.omuzY[i]] = n ? 0.16 : -0.02; D.s[S.omuzO[i]] = n ? 0.2 : 0.05; } D.p[0].set(0, n ? 0.8 : 0.957, n ? 0.12 : 0.015); D.don(0, n ? -0.22 : -0.02); if (!n) D.sigdir(0.957); D.don(1, n ? -0.05 : -0.02); D.don(2, -0.03); D.don(3, -0.04); D.don(4, 0); D.don(5, 0); D.govde(); for (let i = 0; i < 2; i++) { if (n) D.kol(i, 1.45, 0.35, 0.1, 0.95, 0.3, 0); else D.kol(i, 0.04, 0.17, 0.18, 0.27, 0.3, 0.05); D.parmak(i, 0.3); } return D;
}
