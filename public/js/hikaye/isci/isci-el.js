// Elin insana yakışan duruşu. Duruşlar ve görevler elin yerini ve yönünü ister; bu dosya o isteği gerçek eklem sınırlarının içine alır:
// ön kol en çok ±85° döner, bilek 70° içe, 64° dışa bükülür, 32° serçeye, 24° başparmağa sapar. Tutulan nokta (avucun ortası) hep yerinde kalır.
// İstenen yön sınırı aşarsa sırayla şunlar olur: dirsek omuz–bilek ekseninin çevresinde açılır, el sapın çevresinde döner, sap avuçta çaprazlanır, en son açı sınırda durur.
// Sınırın dörtte üçüne varmayan duruşa hiç dokunulmaz: yürüyüş ve duruşlar olduğu gibi kalır.
import * as THREE from 'three'; import { KS, KC, KOL_UST, KOL_ALT, AVUC_U, AVUC_M, P, Q } from './isci-durus.js';
const { sin, cos, abs, sqrt, atan2, hypot, min, max, PI } = Math, DER = PI / 180;
/** Açıların işareti iki elde de aynıdır. don: + avuç yere (içe), − avuç göğe; buk: + avuca, − elin sırtına; yan: + serçeye, − başparmağa */
export const SINIR = { don: 85 * DER, ic: 70 * DER, dis: 64 * DER, serce: 32 * DER, bas: 24 * DER, hiz: 7.5 };
const sar = a => atan2(sin(a), cos(a)), yumus = t => t * t * (3 - 2 * t);
const N = 9, PAY = 0.75, UZAN = KOL_UST + KOL_ALT - 0.006, OMUZPAY = 0.03, sik = (v, a, b) => v < a ? a : v > b ? b : v;
/** Tutuşun hangi yönde esnediği: [dirsek, sapın çevresi, avuçta çapraz]. Sayı büyüdükçe el o yönde daha az oynar */
const ESNEK = { boru: [0.16, 0.10, 0.55], avuc: [0.16, 0.45, 0.10], yalin: [0.16, 0.16, 0.16], poz: [0.20, 0.35, 0.50] };
const asan = (v, a, b) => v > b * PAY ? v - b * PAY : v < -a * PAY ? v + a * PAY : 0;
const M = new THREE.Matrix4(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3(), E3 = new THREE.Vector3(), T = new THREE.Vector3();
const KOLD = [-1, 1].map(s => new THREE.Vector3(s * KS, -KC, 0)), ELM = [-1, 1].map(s => new THREE.Vector3(-s * KC, -KS, 0)), BASP = new THREE.Vector3(0, 0, -1);
/** Dinlenme takımının tersi: el eksenleri (parmak, avuç, s·başparmak) → el kemiğinin dönüşü */
const TERS = [0, 1].map(i => new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(KOLD[i], ELM[i], E1.set(0, 0, i ? -1 : 1))).invert());

/** Dirseğin durduğu yön: aşağıda ve dışta; kol sarkarken arkaya, baş üstüne kalkarken yana döner. d: omuzdan ele birim yön */
export const dirsekYon = (s, d, o) => { const k = 1.5 * yumus(sik((-d.y - 0.5) / 0.45, 0, 1)), u = yumus(sik((d.y - 0.45) / 0.45, 0, 1)); o.set(s * (0.45 + 0.4 * k + 1.1 * u), -0.85, 0.45 + k - 0.5 * u); return o.addScaledVector(d, -o.dot(d)).normalize(); };

/** Kolun yetişmediği yere gövde de eğilir: el tuttuğu yerin gerisinde kalmaz. L: [öne, sağa] eğim (rad), kareden kareye yumuşar. Yetişilen işte gövdeye dokunulmaz */
export function uzan(D, hedef, yer, L, dt) {
  let ek = 0, hx = 0, hz = 0, kol = 0.42; const egil = () => { for (const [n, p] of [[Q.bel, 0.4], [Q.sirt, 0.35], [Q.gogus, 0.25]]) D.q[n].multiply(QL.setFromEuler(EU.set(-L[0] * p, 0, -L[1] * p))); D.q[Q.boyun].multiply(QL.setFromEuler(EU.set(L[0] * 0.35, 0, L[1] * 0.3))); D.govde(); };
  if (abs(L[0]) + abs(L[1]) > 1e-4) egil(); for (let i = 0; i < 2; i++) { const h = hedef[i]; if (!h.var || h.uzak || h.w <= 0) continue; yer(h, T); const u = E1.subVectors(T, D.om[i]), l = u.length(), e = (l - 0.565) * h.w; if (e > ek && l < 1.25) { ek = e; const y = hypot(u.x, u.z) || 1; hx = u.x / y; hz = u.z / y; kol = max(0.14, (0.42 * y + max(0, -u.y) * 0.22) / l); } }
  const top = hypot(L[0], L[1]), ist = ek > 0.004 ? min(0.55, top + (ek / kol) * 0.6) : 0; let a, b; if (ek > 0.004) { a = -hz * ist; b = hx * ist; } else { let bos = 1; for (let i = 0; i < 2; i++) { const h = hedef[i]; if (h.var && !h.uzak && h.w > 0) { yer(h, T); bos = min(bos, 0.54 - T.distanceTo(D.om[i])); } } const k = bos > 0 ? max(0, 1 - min(1, bos * 6)) : 1; a = L[0] * k; b = L[1] * k; } const f = hypot(a - L[0], b - L[1]), m = dt > 0 ? 1.7 * dt : 9; if (f > m) { a = L[0] + (a - L[0]) * m / f; b = L[1] + (b - L[1]) * m / f; } L[0] = a; L[1] = b;
}
const QL = new THREE.Quaternion(), EU = new THREE.Euler(0, 0, 0, 'YXZ');

export class ElCozumu {
  constructor(i) { this.i = i; this.s = i ? 1 : -1; this.x = [0, 0, 0]; this.a = [0, 0, 0]; this.e = [0, 0, 0]; this.of = [0, 0, 0]; this.go = [0, 0, 0]; this.ok = 0; this.ters = 0; this.bek = 0; this.ilk = true; this.tur = 'poz'; this.R = new Float64Array(N); this.J = [0, 1, 2].map(() => new Float64Array(N)); this.R1 = new Float64Array(N); this.G = new Float64Array(13); this.g = [0, 0, 0]; this.u = [0, 0, 0]; this.m = [0, 0, 0]; this.f = [0, 0, 0]; this.o = [0, 0, 0]; this.p = [0, 0, 0]; this.w = [0, 0, 0]; this.d = [0, 0, 0]; this.k = [0, 0, 0]; this.b = [0, 0, 0]; this.q = [1, 0, 0, 0]; this.L = 0; }
  sifirla() { this.ilk = true; }
  /** Bilek w'de iken kol: this.b ön kolun yönü, this.k dirsek menteşesi, this.d dirseğin durduğu yön. fi: dirseğin açılması */
  _kol(w, fi) {
    const { o, p, d, k, b, s } = this; let x = w[0] - o[0], y = w[1] - o[1], z = w[2] - o[2]; const L = this.L = hypot(x, y, z) || 1e-6; x /= L; y /= L; z /= L; const c = p[0] * x + p[1] * y + p[2] * z; let px = p[0] - c * x, py = p[1] - c * y, pz = p[2] - c * z, n = hypot(px, py, pz); if (n < 1e-4) { px = -z * x; py = -z * y; pz = 1 - z * z; n = hypot(px, py, pz) || 1; } px /= n; py /= n; pz /= n;
    let yx = y * pz - z * py, yy = z * px - x * pz, yz = x * py - y * px; const cf = cos(fi), sf = -s * sin(fi); d[0] = px * cf + yx * sf; d[1] = py * cf + yy * sf; d[2] = pz * cf + yz * sf; yx = y * d[2] - z * d[1]; yy = z * d[0] - x * d[2]; yz = x * d[1] - y * d[0]; k[0] = -yx; k[1] = -yy; k[2] = -yz;
    const l = sik(L, 0.046, UZAN + 0.0048), t = (KOL_UST * KOL_UST + l * l - KOL_ALT * KOL_ALT) / (2 * l), h = sqrt(max(0, KOL_UST * KOL_UST - t * t)); this.e[0] = o[0] + x * t + d[0] * h; this.e[1] = o[1] + y * t + d[1] * h; this.e[2] = o[2] + z * t + d[2] * h; b[0] = (x * (l - t) - d[0] * h) / KOL_ALT; b[1] = (y * (l - t) - d[1] * h) / KOL_ALT; b[2] = (z * (l - t) - d[2] * h) / KOL_ALT;
  }
  /** Elin eksenleri (U parmak, V avuç, F başparmak) → eklem açıları [don, buk, yan] */
  _aci(U, V, F, a) {
    const { b, k, s } = this, nx = -s * k[0], ny = -s * k[1], nz = -s * k[2], tx = s * (k[1] * b[2] - k[2] * b[1]), ty = s * (k[2] * b[0] - k[0] * b[2]), tz = s * (k[0] * b[1] - k[1] * b[0]);
    const m00 = b[0] * U[0] + b[1] * U[1] + b[2] * U[2], m01 = b[0] * V[0] + b[1] * V[1] + b[2] * V[2], m02 = s * (b[0] * F[0] + b[1] * F[1] + b[2] * F[2]), m10 = nx * U[0] + ny * U[1] + nz * U[2], m11 = nx * V[0] + ny * V[1] + nz * V[2], m12 = s * (nx * F[0] + ny * F[1] + nz * F[2]), m20 = tx * U[0] + ty * U[1] + tz * U[2], m21 = tx * V[0] + ty * V[1] + tz * V[2], m22 = s * (tx * F[0] + ty * F[1] + tz * F[2]);
    let w, qa, qn, qb; const iz = m00 + m11 + m22; if (iz > 0) { const r = sqrt(iz + 1) * 2; w = r / 4; qa = (m21 - m12) / r; qn = (m02 - m20) / r; qb = (m10 - m01) / r; } else if (m00 > m11 && m00 > m22) { const r = sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / r; qa = r / 4; qn = (m01 + m10) / r; qb = (m02 + m20) / r; } else if (m11 > m22) { const r = sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / r; qa = (m01 + m10) / r; qn = r / 4; qb = (m12 + m21) / r; } else { const r = sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / r; qa = (m02 + m20) / r; qn = (m12 + m21) / r; qb = r / 4; }
    if (w < 0) { w = -w; qa = -qa; qn = -qn; qb = -qb; } const l = hypot(w, qa), c = l > 1e-9 ? w / l : 1, sn = l > 1e-9 ? qa / l : 0, vn = c * qn + sn * qb, vb = c * qb - sn * qn, v = hypot(vn, vb), k2 = v > 1e-9 ? 2 * atan2(v, l) / v : 2; a[0] = -s * 2 * atan2(sn, c); a[1] = vb * k2; a[2] = s * vn * k2; return a;
  }
  /** Eklem açıları → elin eksenleri (ön kolun o anki takımında) */
  _eksen(a, U, V, F) {
    const { b, k, s } = this, tw = -s * a[0] / 2, st = hypot(a[1], a[2]) / 2, h = st > 1e-9 ? sin(st) / (st * 2) : 0.5, vn = s * a[2] * h, vb = a[1] * h, vw = cos(st), c = cos(tw), n = sin(tw), w = c * vw, qa = n * vw, qn = c * vn - n * vb, qb = c * vb + n * vn;
    const nx = -s * k[0], ny = -s * k[1], nz = -s * k[2], tx = s * (k[1] * b[2] - k[2] * b[1]), ty = s * (k[2] * b[0] - k[0] * b[2]), tz = s * (k[0] * b[1] - k[1] * b[0]), koy = (o, p, q, r) => { o[0] = b[0] * p + nx * q + tx * r; o[1] = b[1] * p + ny * q + ty * r; o[2] = b[2] * p + nz * q + tz * r; };
    koy(U, 1 - 2 * (qn * qn + qb * qb), 2 * (qa * qn + w * qb), 2 * (qa * qb - w * qn)); koy(V, 2 * (qa * qn - w * qb), 1 - 2 * (qa * qa + qb * qb), 2 * (qn * qb + w * qa)); koy(F, s * 2 * (qa * qb + w * qn), s * 2 * (qn * qb - w * qa), s * (1 - 2 * (qa * qa + qn * qn)));
  }
  /** Esneme x = [dirsek, sapın çevresi, çapraz] için bilek, kol, açılar ve kusurlar */
  _dene(x, R) {
    const { u, m, f, g, s, w, r } = this, ct = cos(x[1]), st = s * sin(x[1]), ps = x[2] + this.ters * PI, cp = cos(ps), sp = s * sin(ps), U = this._U, V = this._V, F = this._F;
    for (let j = 0; j < 3; j++) { const e = ct * u[j] + st * m[j]; V[j] = ct * m[j] - st * u[j]; U[j] = cp * e - sp * f[j]; F[j] = cp * f[j] + sp * e; w[j] = g[j] - U[j] * AVUC_U - V[j] * (AVUC_M + r); }
    this._kol(w, x[0]); const a = this._aci(U, V, F, this.y), K = this.esnek; R[0] = asan(a[0], SINIR.don, SINIR.don); R[1] = asan(a[1], SINIR.dis, SINIR.ic); R[2] = 1.6 * asan(a[2], SINIR.bas, SINIR.serce); R[3] = 6 * max(0, this.L - UZAN - OMUZPAY); R[4] = K[0] * (x[0] < 0 ? 1.6 : 1) * x[0]; R[5] = K[1] * x[1]; R[6] = K[2] * x[2];
    // açılan dirsek omuzdan yukarı çıkmasın; dirsek ve ön kol gövdenin içinden geçmesin
    R[7] = x[0] > 0 ? 3 * max(0, this.e[1] - max(this.o[1] - 0.04, w[1] - 0.1)) * min(1, x[0] * 4) : 0; R[8] = 9 * (this._icte(0) + this._icte(0.33) + this._icte(0.66)); return R;
  }
  /** Ön kolun t'deki noktasının gövdenin içine girdiği derinlik (m); gövde omuzların ortasından kalçaya inen basık bir silindirdir */
  _icte(t) { const { e, w, G: g } = this, x = e[0] + (w[0] - e[0]) * t - g[0], y = e[1] + (w[1] - e[1]) * t - g[1], z = e[2] + (w[2] - e[2]) * t - g[2], h = -(x * g[6] + y * g[7] + z * g[8]); if (h < 0.05 || h > g[12]) return 0; const a = (x * g[3] + y * g[4] + z * g[5]) / 0.185, b = (x * g[9] + y * g[10] + z * g[11] + 0.012) / 0.15, r = a * a + b * b; return r < 1 ? (1 - sqrt(r)) * 0.15 * min(1, (h - 0.05) / 0.06) : 0; }
  _govde(D) { const g = this.G, m = E1.addVectors(D.om[0], D.om[1]).multiplyScalar(0.5), y = E2.subVectors(m, D.gp[0]), l = y.length(); y.divideScalar(l || 1); const x = E3.set(1, 0, 0).applyQuaternion(D.gq[3]); x.addScaledVector(y, -x.dot(y)).normalize(); m.toArray(g, 0); x.toArray(g, 3); y.toArray(g, 6); T.crossVectors(x, y).toArray(g, 9); g[12] = l + 0.12; }
  _maliyet(R) { let t = 0; for (let j = 0; j < N; j++) t += R[j] * R[j]; return t; }
  /** Bu kareden önceki çözümün yanında en az kusurlu esneme (sönümlü Gauss–Newton) */
  _ara(x, adim) {
    const R = this.R, J = this.J; let c = this._maliyet(this._dene(x, R)), l = 0.02; const y = [0, 0, 0], A = this.A ||= new Float64Array(9), B = this.B ||= new Float64Array(3);
    for (let n = 0; n < adim; n++) {
      if (c < 1e-9) break; for (let j = 0; j < 3; j++) { const e = x[j]; x[j] = e + 0.02; this._dene(x, J[j]); x[j] = e; for (let q = 0; q < N; q++) J[j][q] = (J[j][q] - R[q]) / 0.02; }
      for (let j = 0; j < 3; j++) { B[j] = 0; for (let q = 0; q < N; q++) B[j] -= J[j][q] * R[q]; for (let i = 0; i < 3; i++) { let t = 0; for (let q = 0; q < N; q++) t += J[j][q] * J[i][q]; A[j * 3 + i] = t; } }
      let iyi = false; for (let d = 0; d < 3 && !iyi; d++) { const a = A[0] + l, b = A[1], e = A[2], f = A[4] + l, h = A[5], i = A[8] + l, D = a * (f * i - h * h) - b * (b * i - h * e) + e * (b * h - f * e) || 1e-9, dx = ((f * i - h * h) * B[0] - (b * i - h * e) * B[1] + (b * h - f * e) * B[2]) / D, dy = (-(b * i - e * h) * B[0] + (a * i - e * e) * B[1] - (a * h - b * e) * B[2]) / D, dz = ((b * h - e * f) * B[0] - (a * h - b * e) * B[1] + (a * f - b * b) * B[2]) / D; y[0] = sik(x[0] + sik(dx, -0.5, 0.5), -0.6, 1.25); y[1] = sik(x[1] + sik(dy, -0.5, 0.5), -2.6, 2.6); y[2] = sik(x[2] + sik(dz, -0.5, 0.5), -this.capraz, this.capraz); const c2 = this._maliyet(this._dene(y, this.R1)); if (c2 < c) { x[0] = y[0]; x[1] = y[1]; x[2] = y[2]; const z = c - c2; c = c2; R.set(this.R1); l = max(0.002, l * 0.4); iyi = true; if (z < 1e-7) return c; } else l = max(l, 0.02) * 6; } if (!iyi) break;
    } return c;
  }
  /** Tutuşun başında her yana bakılır: el sapı hangi yandan, dirsek ne kadar açık tutarsa kol en rahat. cift: düz sapta el başparmağı öbür uca bakacak biçimde de tutabilir */
  _bastan(x, cift) {
    let en = 1e9, ters = 0; const y = [0, 0, 0], iyi = [0, 0, 0], eski = this.ters, R = this.R1; for (const t of cift ? [0, 1] : [0]) { this.ters = t; const ek = t !== eski ? 0.04 : 0; for (const fi of [0, 0.7, -0.4]) for (let te = -5; te <= 5; te++) { y[0] = fi; y[1] = te * 0.5; y[2] = 0; const c = this._maliyet(this._dene(y, R)) + ek; if (c < en - 1e-6) { en = c; ters = t; iyi[0] = y[0]; iyi[1] = y[1]; iyi[2] = 0; } } }
    this.ters = ters; x[0] = iyi[0]; x[1] = iyi[1]; x[2] = iyi[2]; return this._ara(x, 6);
  }
  /** D: duruş (omuzların yeri hesaplanmış). h: elin hedefi, w: hedefin ağırlığı 0…1. dt: 0 ya da kesme varsa gecikme yoktur */
  coz(D, h, w, dt) {
    const { i, s, x, of, go } = this, q0 = D.q[Q.el[i]], p0 = D.p[P.el[i]], tur = w > 0.02 ? h.tur || 'poz' : 'poz', cift = tur === 'boru' && h.cift, kes = this.ilk || !(dt > 0); this.r = 0.016 + ((w > 0 ? h.r : 0.016) - 0.016) * w; this.esnek = ESNEK[tur]; this.capraz = tur === 'boru' || tur === 'poz' ? 0.6 : 2.2;
    T.copy(KOLD[i]).applyQuaternion(q0).toArray(this.u); T.copy(ELM[i]).applyQuaternion(q0).toArray(this.m); T.copy(BASP).applyQuaternion(q0).toArray(this.f); D.om[i].toArray(this.o); D.p[P.dirsek[i]].toArray(this.p); for (let j = 0; j < 3; j++) this.g[j] = p0.getComponent(j) + this.u[j] * AVUC_U + this.m[j] * (AVUC_M + this.r);
    this._govde(D); const yeni = this.ilk || tur !== this.tur; if (this.ilk) { x[0] = x[1] = x[2] = 0; this.ters = 0; this.ok = 0; } this.tur = tur;
    let c = this._maliyet(this._dene(x, this.R)); this.bek += dt || 0;
    if (c > 1e-10) {
      c = this._ara(x, this.ilk ? 6 : 3);
      // takıldığı yerde rahat değilse baştan bakar; belirgin biçimde rahat bir tutuş varsa el bırakıp öyle kavrar
      if (c > 0.05 && (yeni || this.bek > 0.12)) { this.bek = 0; const y = this.yx ||= [0, 0, 0], t0 = this.ters, c2 = this._bastan(y, cift); if (c2 < c * 0.6 && c - c2 > 0.03) { if (!kes) { const f = yumus(this.ok); for (let j = 0; j < 3; j++) of[j] = x[j] + of[j] * f - y[j]; of[2] = sar(of[2] + (t0 - this.ters) * PI); this.ok = 1; } x[0] = y[0]; x[1] = y[1]; x[2] = y[2]; c = c2; } else this.ters = t0; }
    }
    if (kes) this.ok = 0; else if (this.ok > 0) this.ok = max(0, this.ok - dt / 0.32); const gf = yumus(this.ok), ad = SINIR.hiz * dt; for (let j = 0; j < 3; j++) go[j] = x[j] + of[j] * gf;
    this._dene(go, this.R); const y = this.y, a = this.a, [d0, b0, n0] = y; y[0] = sik(y[0], -SINIR.don, SINIR.don); { const B = y[1] > 0 ? SINIR.ic : SINIR.dis, N = y[2] > 0 ? SINIR.serce : SINIR.bas, l = hypot(y[1] / B, y[2] / N); if (l > 1) { y[1] /= l; y[2] /= l; } }
    if (!kes) { y[0] = a[0] + sik(y[0] - a[0], -ad, ad); const u = y[1] - a[1], v = y[2] - a[2], l = hypot(u, v); if (l > ad) { y[1] = a[1] + u * ad / l; y[2] = a[2] + v * ad / l; } } a[0] = y[0]; a[1] = y[1]; a[2] = y[2]; this.ilk = false; this.kusur = c;
    if (!this.ters && abs(go[0]) + abs(go[1]) + abs(go[2]) < 1e-5 && abs(a[0] - d0) + abs(a[1] - b0) + abs(a[2] - n0) < 1e-5) { x[0] = x[1] = x[2] = 0; return this; }
    // açılar belli: bilek, tutulan nokta avucun ortasında kalacak biçimde yerini bulur. Kol yetişmezse önce omuz uzanır
    const W = this.w, U = this._U, V = this._V, F = this._F; let om = 0; for (let n = 0; n < 12; n++) { this._kol(W, go[0]); if (om < 3 && this.L > UZAN) { om++; D.p[P.el[i]].set(...W); D.yetis(i); D.om[i].toArray(this.o); this._kol(W, go[0]); } this._eksen(a, U, V, F); let f = 0; for (let j = 0; j < 3; j++) { const v = this.g[j] - U[j] * AVUC_U - V[j] * (AVUC_M + this.r); f = max(f, abs(v - W[j])); W[j] = v; } if (f < 2e-5) break; }
    p0.set(...W); if (om) { D.yetis(i); D.om[i].toArray(this.o); } this._kol(W, go[0]); this._eksen(a, U, V, F); D.p[P.dirsek[i]].set(...this.d); q0.setFromRotationMatrix(M.makeBasis(E1.set(...U), E2.set(...V), E3.set(s * F[0], s * F[1], s * F[2]))).multiply(TERS[i]); return this;
  }
}
Object.assign(ElCozumu.prototype, { _U: [0, 0, 0], _V: [0, 0, 0], _F: [0, 0, 0], y: [0, 0, 0], r: 0.016, esnek: ESNEK.poz, capraz: 0.6 });
