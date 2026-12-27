// Ağ kurucu: iş araçları ve sokak eşyaları bununla örülür. three, sahne ve ekran kartı bilmez: arka plan işçisinde (orgu-isci.js) ve node'da çalışır.
// Her köşe, yer ve yönden başka şunları taşır:
//   yuz  (u, v, en, boy) metre: noktanın kendi yüzündeki yeri. Kenara uzaklık, kaynak izi, akıntı ve çizik buradan bulunur. en = 0: pah (kenarın kendisi), en < 0: kenarı olmayan yüz (boru, dönel)
//   mal  (malzeme, ton + ek * 16, kapalılık, lamba)
//   damga (yazı ve işaret dokusundaki yeri)
// Üçgenin sırası elle verilmez: köşe yönlerine bakılarak seçilir. Böylece aynalanan parça ters dönmez.
import earcut from '../../earcut.js';
/** 4×4 dizey, sütun sıralı (three ile aynı düzen) */
export class Mat {
  constructor(e) { this.elements = e ? e.slice() : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  clone() { return new Mat(this.elements); }
  static carp(a, b) { const A = a.elements, B = b.elements, c = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[j * 4 + i] = A[i] * B[j * 4] + A[i + 4] * B[j * 4 + 1] + A[i + 8] * B[j * 4 + 2] + A[i + 12] * B[j * 4 + 3]; return new Mat(c); }
  multiply(b) { this.elements = Mat.carp(this, b).elements; return this; }
  /** Açılar YXZ sırasıyla (önce z, sonra x, en son y uygulanır) */
  static don(x = 0, y = 0, z = 0) { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return new Mat([c * e + d * b * f, a * f, -d * e + c * b * f, 0, -c * f + d * b * e, a * e, d * f + c * b * e, 0, d * a, -b, c * a, 0, 0, 0, 0, 1]); }
  static olcek(x, y, z) { return new Mat([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
  yer(x, y, z) { const e = this.elements; e[12] = x; e[13] = y; e[14] = z; return this; }
  /** Yalnız dönme + taşıma içeren dizeyin tersi */
  ters() { const e = this.elements, t = [e[12], e[13], e[14]]; return new Mat([e[0], e[4], e[8], 0, e[1], e[5], e[9], 0, e[2], e[6], e[10], 0, -(e[0] * t[0] + e[1] * t[1] + e[2] * t[2]), -(e[4] * t[0] + e[5] * t[1] + e[6] * t[2]), -(e[8] * t[0] + e[9] * t[1] + e[10] * t[2]), 1]); }
  nokta(p) { const e = this.elements; return [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]]; }
}
/** Delikli çokgeni üçgenlere böler; dönen sayılar nokta sırasıdır */
const ucgenle = (dis, delik = []) => { const d = [], h = []; let n = 0; for (const l of [dis, ...delik]) { if (n) h.push(n); for (const p of l) d.push(p[0], p[1]); n += l.length; } const u = earcut(d, h), c = []; for (let i = 0; i < u.length; i += 3) c.push([u[i], u[i + 1], u[i + 2]]); return c; };

export const M = { BOYA: 0, TURUNCU: 1, SASI: 2, LASTIK: 3, GALVANIZ: 4, KROM: 5, PLASTIK: 6, KAUCUK: 7, DOSEME: 8, JANT: 9, BANT: 10, MERCEK: 11, BAKLAVA: 12, GOSTERGE: 13, AYNA: 14, DERZ: 15, KAYNAK: 16, CELIK: 17, YANSITICI: 18, IC: 19, SIYAH: 20, COP: 21, AHSAP: 22, KARTON: 23, TORBA: 24, TUZ: 25, TAS: 26, ASFALT: 27, KABUK: 28, YAPRAK: 29, CAM: 30, DUBA: 31, KUYU: 32 };
/** Lamba kanalları: hangi yüzeyin hangi düğmeyle yanacağı */
export const L = { YOK: 0, FAR: 1, PARK: 2, STOP: 3, SOL: 4, SAG: 5, GERI: 6, TEPE: 7, CALISMA: 8, IC: 9, YAN: 10 };

const kes = (v, a, b) => Math.min(b, Math.max(a, v)), D2 = Math.PI * 2;
const cikar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const birim = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, ekle = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], kar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const vek = { cikar, carp, ic, birim, ekle, kar };
/** Eksen adından yerleşim: çizim düzlemindeki (a, b) ve derinlik c, aracın eksenlerine nasıl oturur */
const YERLES = { x: (a, b, c) => [c, b, a], y: (a, b, c) => [a, c, b], z: (a, b, c) => [a, b, c] };

/** Köşeleri yuvarlatılmış kapalı çokgen. liste: [[a, b, yarıçap?], ...] */
export function yuvarlat(liste, n = 5, varsayilan = 0) {
  const c = []; liste.forEach((p, i) => {
    const r = p[2] ?? varsayilan, o = liste[(i + liste.length - 1) % liste.length], s = liste[(i + 1) % liste.length]; if (!r) { c.push([p[0], p[1]]); return; }
    const a = [o[0] - p[0], o[1] - p[1]], b = [s[0] - p[0], s[1] - p[1]], la = Math.hypot(...a), lb = Math.hypot(...b); a[0] /= la; a[1] /= la; b[0] /= lb; b[1] /= lb; const co = kes(a[0] * b[0] + a[1] * b[1], -0.9999, 0.9999), yari = Math.acos(co) / 2, t = Math.min(r / Math.tan(yari), la * 0.499, lb * 0.499), rr = t * Math.tan(yari), or = [a[0] + b[0], a[1] + b[1]], lo = Math.hypot(...or) || 1, m = [p[0] + or[0] / lo * rr / Math.sin(yari), p[1] + or[1] / lo * rr / Math.sin(yari)];
    const A0 = Math.atan2(p[1] + a[1] * t - m[1], p[0] + a[0] * t - m[0]); let d = Math.atan2(p[1] + b[1] * t - m[1], p[0] + b[0] * t - m[0]) - A0; while (d > Math.PI) d -= D2; while (d < -Math.PI) d += D2; const k = Math.max(1, Math.min(n, Math.ceil(Math.abs(d) / 0.12))); for (let j = 0; j <= k; j++) c.push([m[0] + Math.cos(A0 + d * j / k) * rr, m[1] + Math.sin(A0 + d * j / k) * rr]);
  }); return c;
}
/** Köşeleri yayla dönülen açık ya da kapalı yol (3B) */
export function yumusakYol(p, r, n = 5) {
  if (!r || p.length < 3) return p.map(q => q.slice(0, 3)); const c = [p[0].slice(0, 3)];
  for (let i = 1; i < p.length - 1; i++) { const q = p[i], a = birim(cikar(p[i - 1], q)), b = birim(cikar(p[i + 1], q)), la = Math.hypot(...cikar(p[i - 1], q)), lb = Math.hypot(...cikar(p[i + 1], q)), yari = Math.acos(kes(ic(a, b), -0.99999, 0.99999)) / 2; if (yari > 1.55) { c.push(q.slice(0, 3)); continue; } const t = Math.min((q[3] ?? r) / Math.tan(yari), la * 0.49, lb * 0.49), rr = t * Math.tan(yari), m = ekle(q, birim(ekle(a, b)), rr / Math.sin(yari)), u = birim(cikar(ekle(q, a, t), m)), v0 = birim(cikar(ekle(q, b, t), m)), th = Math.acos(kes(ic(u, v0), -1, 1)), k = Math.max(2, Math.min(n, Math.ceil(th / 0.2))); for (let j = 0; j <= k; j++) { const s = Math.sin(th) || 1, A = Math.sin(th * (1 - j / k)) / s, B = Math.sin(th * j / k) / s; c.push([m[0] + (u[0] * A + v0[0] * B) * rr, m[1] + (u[1] * A + v0[1] * B) * rr, m[2] + (u[2] * A + v0[2] * B) * rr]); } }
  c.push(p.at(-1).slice(0, 3)); return c;
}

/** Çemberin dilim sayısı: kiriş hatası tol'un (araçta 0,8 mm) altında kaldıkça daha azı yeter, küçük boruya fazla üçgen gitmesin */
const dilimSay = (n, r, tol) => Math.min(n, Math.max(6, Math.ceil(Math.PI / Math.acos(Math.max(0.5, 1 - tol / Math.max(r, tol * 2))))));
/** Uzak ağ için: doğrudan tol metreden az ayrılan ara noktaları atar (Douglas–Peucker). al: öğeden nokta */
const seyrelt = (l, tol, al = p => p) => { if (l.length < 4) return l; const tut = new Set([0, l.length - 1]), y = [[0, l.length - 1]]; while (y.length) { const [a, b] = y.pop(), A = al(l[a]), B = al(l[b]), v = A.map((q, i) => B[i] - q), L2 = v.reduce((s, q) => s + q * q, 0); let en = tol, k = -1; for (let i = a + 1; i < b; i++) { const w = al(l[i]).map((q, j) => q - A[j]), t = L2 > 1e-12 ? Math.max(0, Math.min(1, w.reduce((s, q, j) => s + q * v[j], 0) / L2)) : 0, u = Math.hypot(...w.map((q, j) => q - v[j] * t)); if (u > en) { en = u; k = i; } } if (k > 0) { tut.add(k); y.push([a, k], [k, b]); } } return l.filter((_, i) => tut.has(i)); };
const seyreltHalka = (l, tol) => { if (l.length < 6) return l; const s = seyrelt([...l, l[0]], tol); s.pop(); return s.length > 2 ? s : l; };
const EN_AZ_PAH = 0.0035;   // bundan ince kırık kenar bir metreden seçilmiyor; kenar aşınması zaten gölgelendiricide
export class Orgu {
  /** ince: yakın ağ. Değilse pahlar kalkar, dilimler azalır, esik'ten küçük parçalar hiç kurulmaz */
  constructor({ ince = true, esik = 0.13, bol = 0.42, tol = 0.0008, pah = EN_AZ_PAH } = {}) { this.tol = tol; this.enAzPah = pah; this.ince = ince; this.esik = ince ? 0 : esik; this.bol = ince ? bol : 1e9; this.P = []; this.N = []; this.U = []; this.B = []; this.T = []; this.K = []; this.I = []; this.d = new Mat(); this.e = this.d.elements; this.yig = []; this.kem = 0; this.id = 0; this.ton = 0; this.ek = 0; this.lamba = 0; this.dam = null; this.es = this.esik; }
  // ---- durum
  /** Sonraki parçaların malzemesi */
  mal(id, { ton = 0, ek = 0, lamba = 0 } = {}) { this.id = id; this.ton = ton; this.ek = ek; this.lamba = lamba; return this; }
  kemik(no) { this.kem = no; return this; }
  /** Araya alınan yerleşim: f içindeki her şey bununla taşınır. a: [x açısı, y açısı, z açısı] */
  it(yer, a, f) { return this.matris(Mat.don(...(a || [])).yer(...yer), f); }
  matris(m, f) { this.yig.push(this.d.clone()); this.d.multiply(m); this.e = this.d.elements; f(this); this.d = this.yig.pop(); this.e = this.d.elements; return this; }
  /** f(yan) iki kez çalışır; ikincisi x'te aynalanır. f içinde yazı varsa yan'a bakılmalı */
  iki(f) { f(1); this.matris(Mat.olcek(-1, 1, 1), () => f(-1)); return this; }
  /** Yalnız x'te aynalanmış hali (sol teker gibi) */
  iki2(f) { return this.matris(Mat.olcek(-1, 1, 1), f); }
  // ---- temel
  kose(p, n, u = 0, v = 0, w = -1, h = -1, d = null) {
    const e = this.e, x = p[0], y = p[1], z = p[2], a = n[0], b = n[1], c = n[2]; this.P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    const nx = e[0] * a + e[4] * b + e[8] * c, ny = e[1] * a + e[5] * b + e[9] * c, nz = e[2] * a + e[6] * b + e[10] * c, l = Math.hypot(nx, ny, nz) || 1; this.N.push(nx / l, ny / l, nz / l); this.U.push(u, v, w, h); this.B.push(this.id, this.ton + this.ek * 16, 255, this.lamba); this.T.push(d ? d[0] : 0, d ? d[1] : 0); this.K.push(this.kem); return this.K.length - 1;
  }
  uc(a, b, c) {
    if (a === b || b === c || a === c) return; const P = this.P, N = this.N, i = a * 3, j = b * 3, k = c * 3, x1 = P[j] - P[i], y1 = P[j + 1] - P[i + 1], z1 = P[j + 2] - P[i + 2], x2 = P[k] - P[i], y2 = P[k + 1] - P[i + 1], z2 = P[k + 2] - P[i + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; if (nx * nx + ny * ny + nz * nz < 1e-16) return;
    const s = nx * (N[i] + N[j] + N[k]) + ny * (N[i + 1] + N[j + 1] + N[k + 1]) + nz * (N[i + 2] + N[j + 2] + N[k + 2]); if (s < 0) this.I.push(a, c, b); else this.I.push(a, b, c);
  }
  dort(a, b, c, d) { this.uc(a, b, c); this.uc(a, c, d); }
  /** Tek yüz: a, b, c, d köşeleri sırayla; n yönü */
  duzlem(a, b, c, d, n, { uv = null, dam = null } = {}) { const w = Math.hypot(...cikar(b, a)), h = Math.hypot(...cikar(d, a)), q = uv || [[0, 0], [w, 0], [w, h], [0, h]], t = dam && [[dam[0], dam[1]], [dam[2], dam[1]], [dam[2], dam[3]], [dam[0], dam[3]]]; const k = [a, b, c, d].map((p, i) => this.kose(p, n, q[i][0], q[i][1], w, h, t && t[i])); this.dort(...k); }
  /** Kenarları kırılmış kutu; sınırlar metre */
  kutu(x0, x1, y0, y1, z0, z1, { pah = 0.006, atla = '' } = {}) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0]; const S = [x1 - x0, y1 - y0, z1 - z0]; if (Math.max(...S) < this.es) return this; const A = [x0, y0, z0], C = [x1, y1, z1], p = this.ince && pah >= this.enAzPah ? Math.min(pah, Math.min(...S) * 0.45) : 0, kis = [];
    for (let e = 0; e < 3; e++) for (const s of [0, 1]) {
      const ad = 'xyz'[e], yuzAd = s ? ad.toUpperCase() : ad, f = e === 0 ? 2 : 0, g = e === 1 ? 2 : 1, n = [0, 0, 0]; n[e] = s ? 1 : -1; const W = S[f], H = S[g], yer = (a, b) => { const q = [0, 0, 0]; q[e] = s ? C[e] : A[e]; q[f] = A[f] + a; q[g] = A[g] + b; return q; };
      if (p) { const k = []; for (const [a, b] of [[p, p], [W - p, p], [W - p, H - p], [p, H - p]]) k.push(this.kose(yer(a, b), n, a, b, 0, 0)); kis.push({ e, s, f, g, k }); }
      if (atla.includes(yuzAd)) continue; const nu = Math.max(1, Math.min(24, Math.round(W / this.bol))), nv = Math.max(1, Math.min(24, Math.round(H / this.bol))), k0 = this.K.length; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = p + (W - 2 * p) * i / nu, b = p + (H - 2 * p) * j / nv; this.kose(yer(a, b), n, a, b, W, H); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = k0 + j * (nu + 1) + i; this.dort(a, a + 1, a + nu + 2, a + nu + 1); }
    }
    if (p) { // pah şeritleri: iki yüzün ortak kenarı; köşe üçgenleri: üç yüzün ortak köşesi
      const al = (e, s, bit) => { const q = kis[e * 2 + s], a = bit[q.f], b = bit[q.g]; return q.k[a ? (b ? 2 : 1) : (b ? 3 : 0)]; };
      for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3; for (const a of [0, 1]) for (const b of [0, 1]) { const B0 = [0, 0, 0], B1 = [0, 0, 0]; B0[f] = B1[f] = a; B0[g] = B1[g] = b; B1[e] = 1; this.dort(al(f, a, B0), al(f, a, B1), al(g, b, B1), al(g, b, B0)); } }
      for (let i = 0; i < 8; i++) { const b = [i & 1, i >> 1 & 1, i >> 2 & 1]; this.uc(al(0, b[0], b), al(1, b[1], b), al(2, b[2], b)); }
    } return this;
  }
  /** Ortası verilen kutu */
  blok(x, y, z, w, h, d, s) { return this.kutu(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2, s); }
  /** Çokgeni a'dan b'ye uzatır. eksen: uzama yönü (x: çizim (z, y), y: çizim (x, z), z: çizim (x, y)) */
  cikart(cizim, a, b, { eksen = 'x', pah = 0.005, delik = [], yalnizYan = false, kapak = 'ab', egri = 0.7 } = {}) {
    if (a > b) [a, b] = [b, a]; const yer = YERLES[eksen], alan = l => { let s = 0; for (let i = 0; i < l.length; i++) { const p = l[i], q = l[(i + 1) % l.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of cizim) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } if (Math.max(x1 - x0, y1 - y0, b - a) < this.es) return this;
    const duz = l => { const c = []; for (const p of l) { const o = c.at(-1); if (!o || Math.hypot(p[0] - o[0], p[1] - o[1]) > 1e-5) c.push(p); } if (c.length > 2 && Math.hypot(c[0][0] - c.at(-1)[0], c[0][1] - c.at(-1)[1]) < 1e-5) c.pop(); return c; }, D0 = duz(alan(cizim) < 0 ? [...cizim].reverse() : cizim), D = this.ince ? D0 : seyreltHalka(D0, 0.008), H = this.ince ? delik.map(d => duz(alan(d) > 0 ? [...d].reverse() : d)) : [], ph = this.ince && pah >= this.enAzPah ? Math.min(pah, (b - a) * 0.45) : 0;
    const ic2 = (l, k) => l.map((p, i) => { const o = l[(i + l.length - 1) % l.length], s = l[(i + 1) % l.length], n = (q, r) => { const x = r[1] - q[1], y = q[0] - r[0], L0 = Math.hypot(x, y) || 1; return [x / L0, y / L0]; }, n1 = n(o, p), n2 = n(p, s), d = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] - (n1[0] + n2[0]) / d * k, p[1] - (n1[1] + n2[1]) / d * k]; });
    const yan = (l, p) => { // kenar duvarı, yumuşak köşelerde yönler birleşir
      const n = l.length, yn = l.map((q, i) => { const s = l[(i + 1) % n], x = s[1] - q[1], y = q[0] - s[0], k = Math.hypot(x, y) || 1; return [x / k, y / k, k]; }), IC = p ? ic2(l, p) : l; let bas = 0; for (let i = 0; i < n; i++) { const o = yn[(i + n - 1) % n]; if (o[0] * yn[i][0] + o[1] * yn[i][1] < Math.cos(egri)) { bas = i; break; } }
      let u = 0, par = 0; const boy = []; { let t = 0; for (let j = 0; j < n; j++) { const i = (bas + j) % n; if (j && yn[i][0] * yn[(i + n - 1) % n][0] + yn[i][1] * yn[(i + n - 1) % n][1] < Math.cos(egri)) { boy.push(t); t = 0; } t += yn[i][2]; } boy.push(t); }
      for (let j = 0; j < n; j++) { const i = (bas + j) % n, s = (i + 1) % n, o = yn[(i + n - 1) % n], k = yn[i], r = yn[s], sert0 = o[0] * k[0] + o[1] * k[1] < Math.cos(egri), sert1 = k[0] * r[0] + k[1] * r[1] < Math.cos(egri); if (j && sert0) { u = 0; par++; } const n0 = sert0 ? k : [o[0] + k[0], o[1] + k[1]], n1 = sert1 ? k : [k[0] + r[0], k[1] + r[1]], N0 = birim(yer(n0[0], n0[1], 0)), N1 = birim(yer(n1[0], n1[1], 0)), w = boy[par] ?? k[2], h = b - a, za = a + p, zb = b - p, nz = Math.max(1, Math.min(20, Math.round((zb - za) / this.bol))); const q = l[i], q2 = l[s];
        let e0 = null; for (let m = 0; m <= nz; m++) { const c = za + (zb - za) * m / nz, A = this.kose(yer(q[0], q[1], c), N0, u, c - a, w, h), B = this.kose(yer(q2[0], q2[1], c), N1, u + k[2], c - a, w, h); if (e0) this.dort(e0[0], e0[1], B, A); e0 = [A, B]; }
        if (p) for (const [c, c2, ny] of [[za, a, -1], [zb, b, 1]]) { if (!kapak.includes(ny < 0 ? 'a' : 'b')) continue; const Nk = yer(0, 0, ny), A = this.kose(yer(q[0], q[1], c), N0, u, 0, 0, 0), B = this.kose(yer(q2[0], q2[1], c), N1, u + k[2], 0, 0, 0), C = this.kose(yer(...IC[s], c2), Nk, u + k[2], p, 0, 0), E = this.kose(yer(...IC[i], c2), Nk, u, p, 0, 0); this.dort(A, B, C, E); } u += k[2]; }
      return IC; };
    const Di = yan(D, ph); for (const h of H) yan(h, 0); if (yalnizYan) return this;
    const hep = [...Di, ...H.flat()]; let uc = ucgenle(Di, H); const nk = hep.map(p => [p[0], p[1]]); if (this.ince) uc = this._bol(nk, uc, this.bol * 1.3);
    for (const [c, ny] of [[a, -1], [b, 1]]) { if (!kapak.includes(ny < 0 ? 'a' : 'b')) continue; const Nk = yer(0, 0, ny), k0 = this.K.length; for (const p of nk) this.kose(yer(p[0], p[1], c), Nk, p[0] - x0, p[1] - y0, x1 - x0, y1 - y0); for (const t of uc) this.uc(k0 + t[0], k0 + t[1], k0 + t[2]); } return this;
  }
  /** Uzun kenarları ortadan böler: büyük yüzlerde kapalılık düzgün yayılsın */
  _bol(p, uc, en) {
    for (let tur = 0; tur < 6; tur++) { const orta = new Map(), y = []; let n = 0; const al = (a, b) => { if (Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) <= en) return -1; const k = a < b ? a * 65536 + b : b * 65536 + a; if (!orta.has(k)) { orta.set(k, p.length); p.push([(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2]); } n++; return orta.get(k); };
      for (const [a, b, c] of uc) { const d = al(a, b), e = al(b, c), f = al(c, a), s = (d >= 0) + (e >= 0) + (f >= 0); if (!s) y.push([a, b, c]); else if (s === 3) y.push([a, d, f], [d, b, e], [f, e, c], [d, e, f]); else if (s === 1) { if (d >= 0) y.push([a, d, c], [d, b, c]); else if (e >= 0) y.push([a, b, e], [a, e, c]); else y.push([a, b, f], [f, b, c]); } else if (d < 0) y.push([a, b, e], [a, e, f], [f, e, c]); else if (e < 0) y.push([a, d, f], [d, b, c], [d, c, f]); else y.push([d, b, e], [a, d, e], [a, e, c]); } uc = y; if (!n) break; } return uc;
  }
  /** Yol boyunca boru. r sayı ya da her nokta için dizi; kose: dönüş yarıçapı */
  boru(yol, r, { dilim = 10, kose = 0, kapak = true, bas = 0 } = {}) {
    let L0 = 0; for (let i = 1; i < yol.length; i++) L0 += Math.hypot(...cikar(yol[i], yol[i - 1])); const rm = Array.isArray(r) ? Math.max(...r) : r; if (L0 < this.es || (!this.ince && rm < 0.011)) return this; const Y = yumusakYol(yol, kose, this.ince ? (rm < 0.02 ? 4 : 6) : 2), n = this.ince ? dilimSay(dilim, rm, this.tol) : Math.max(4, Math.min(6, dilim >> 1)); let t = birim(cikar(Y[1], Y[0])), a = birim(carp(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), u = 0, once = null;
    for (let i = 0; i < Y.length; i++) { const t2 = birim(ekle(i ? birim(cikar(Y[i], Y[i - 1])) : [0, 0, 0], i < Y.length - 1 ? birim(cikar(Y[i + 1], Y[i])) : [0, 0, 0])); a = birim(ekle(a, t2, -ic(a, t2))); const b = carp(t2, a), rr = Array.isArray(r) ? r[Math.min(i, r.length - 1)] : r; if (i) u += Math.hypot(...cikar(Y[i], Y[i - 1])); const k0 = this.K.length; for (let j = 0; j <= n; j++) { const q = j / n * D2 + bas, c = Math.cos(q), s = Math.sin(q), y = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s]; this.kose(ekle(Y[i], y, rr), y, q * rr, u, -1, L0); } if (once !== null) for (let j = 0; j < n; j++) this.dort(once + j, once + j + 1, k0 + j + 1, k0 + j);
      if (kapak && (i === 0 || i === Y.length - 1)) { const yn = i ? t2 : t2.map(v => -v), pc = this.ince && rr > 0.0125 ? Math.min(0.004, rr * 0.3) : 0, m = this.kose(ekle(Y[i], yn, pc), yn, 0, 0, -1, -1), k1 = this.K.length; for (let j = 0; j <= n; j++) { const q = j / n * D2 + bas, c = Math.cos(q), s = Math.sin(q), y = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s]; this.kose(ekle(ekle(Y[i], y, rr - pc), yn, pc), yn, q * rr, 0, 0, 0); } for (let j = 0; j < n; j++) { this.uc(m, k1 + j, k1 + j + 1); if (pc) this.dort(k0 + j, k0 + j + 1, k1 + j + 1, k1 + j); } }
      once = k0; } return this;
  }
  /** Dönel yüz. profil: [[yarıçap, eksen boyunca yer], ...]; dış yüz, eksen boyunca ilerlerken dışarıda kalan yandır (içi görünen kap için geriye doğru yaz) */
  donel(profil, { yer = [0, 0, 0], eksen = 'x', dilim = 32, a0 = 0, a1 = D2, kir = 0.6 } = {}) {
    const rm = Math.max(...profil.map(p => p[0])), tb = profil.reduce((s, p) => [Math.min(s[0], p[1]), Math.max(s[1], p[1])], [1e9, -1e9]); if (Math.max(rm * 2, tb[1] - tb[0]) < this.es) return this; const n = this.ince ? dilimSay(dilim, rm * (a1 - a0) / D2 || rm, this.tol) : Math.max(6, Math.min(12, Math.round(dilim * 0.32))), F = { x: (r, t, c, s) => [t, r * c, r * s], y: (r, t, c, s) => [r * s, t, r * c], z: (r, t, c, s) => [r * c, r * s, t] }[eksen], yn = []; for (let i = 0; i < profil.length - 1; i++) { const dr = profil[i + 1][0] - profil[i][0], dt = profil[i + 1][1] - profil[i][1], l = Math.hypot(dr, dt) || 1; yn.push([dt / l, -dr / l, l]); }
    let v = 0; for (let i = 0; i < yn.length; i++) { const k = yn[i], o = yn[i - 1], s = yn[i + 1], ug = (a, b) => b && a[0] * b[0] + a[1] * b[1] > Math.cos(kir), n0 = ug(k, o) ? [k[0] + o[0], k[1] + o[1]] : k, n1 = ug(k, s) ? [k[0] + s[0], k[1] + s[1]] : k, sat = [[profil[i], n0, v], [profil[i + 1], n1, v + k[2]]].map(([p, q, vv]) => { const k0 = this.K.length, l = Math.hypot(q[0], q[1]) || 1; for (let j = 0; j <= n; j++) { const a = a0 + (a1 - a0) * j / n, c = Math.cos(a), si = Math.sin(a); this.kose(ekle(F(p[0] < 0.001 ? 0 : p[0], p[1], c, si), yer), F(q[0] / l, q[1] / l, c, si), a * Math.max(p[0], rm * 0.5), vv, -1, -1); /* uçtaki köşeler tam aynı noktada olmalı, yoksa dilimler arasından tek tük piksel sızar */ } return k0; }); const u0 = profil[i][0] < 0.001, u1 = profil[i + 1][0] < 0.001; for (let j = 0; j < n; j++) if (u0) this.uc(sat[0] + j, sat[1] + j + 1, sat[1] + j); else if (u1) this.uc(sat[0] + j, sat[0] + j + 1, sat[1] + j); else this.dort(sat[0] + j, sat[0] + j + 1, sat[1] + j + 1, sat[1] + j); v += k[2]; } return this;
  }
  /** Eğri yüz: f(s, t) → nokta. yon: normalin işareti. delik(i, j): bu göz boş kalır. uv(s, t) verilmezse metre olarak toplanır */
  izgara(f, S, T, { yon = 1, delik = null, uv = null, kay = 0 } = {}) {
    const h = 1e-3, nor = (s, t) => { const a = cikar(f(s + h, t), f(s - h, t)), b = cikar(f(s, t + h), f(s, t - h)), n = birim(carp(a, b)); return [n[0] * yon, n[1] * yon, n[2] * yon]; }, k0 = this.K.length, U = [0], V = [0], so = S[S.length >> 1], to = T[T.length >> 1]; for (let i = 1; i < S.length; i++) U.push(U[i - 1] + Math.hypot(...cikar(f(S[i], to), f(S[i - 1], to)))); for (let j = 1; j < T.length; j++) V.push(V[j - 1] + Math.hypot(...cikar(f(so, T[j]), f(so, T[j - 1]))));
    T.forEach((t, j) => S.forEach((s, i) => { const n = nor(s, t), q = uv ? uv(s, t) : [U[i], V[j], -1, V.at(-1)]; this.kose(kay ? ekle(f(s, t), n, kay) : f(s, t), n, q[0], q[1], q[2] ?? -1, q[3] ?? -1); }));
    const G = S.length; for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < G - 1; i++) { if (delik && delik(i, j)) continue; const a = k0 + j * G + i; this.dort(a, a + 1, a + G + 1, a + G); } return this;
  }
  /** Yüzeye yapışan ince şerit (derz, kaynak dikişi, bant). yol: [[nokta, yüzey yönü], ...] */
  serit(yol, en, { kal = 0.0012, kapali = false } = {}) {
    if (!this.ince && en < 0.045) return this; const n = yol.length, Lp = [0]; for (let i = 1; i < n; i++) Lp.push(Lp[i - 1] + Math.hypot(...cikar(yol[i][0], yol[i - 1][0]))); const L0 = Lp.at(-1); let once = null;
    for (let i = 0; i < n; i++) { const o = yol[i ? i - 1 : kapali ? n - 2 : 0][0], s = yol[i < n - 1 ? i + 1 : kapali ? 1 : n - 1][0], t = birim(cikar(s, o)), N = birim(yol[i][1]), y = birim(carp(N, t)), d1 = birim(cikar(yol[i][0], o)), k = i && i < n - 1 || kapali ? 1 / Math.max(0.5, Math.abs(ic(d1, t)) || 1) : 1, p = ekle(yol[i][0], N, kal), a = this.kose(ekle(p, y, -en / 2 * k), N, 0, Lp[i], en, L0), b = this.kose(ekle(p, y, en / 2 * k), N, en, Lp[i], en, L0); if (once) this.dort(once[0], once[1], b, a); once = [a, b]; } return this;
  }
  /** Kesiti yol boyunca süpürür. profil: [[yana, dışa], ...]; yol: [[nokta, yüzey yönü], ...] */
  supur(yol, profil, { kapali = false, kir = 0.7, uc = false } = {}) {
    if (!this.ince) { yol = seyrelt(yol, 0.008, q => q[0]); profil = seyrelt(profil, 0.01); }
    const n = yol.length, g = Math.max(...profil.map(p => Math.hypot(p[0], p[1]))); let L0 = 0; const Lp = [0]; for (let i = 1; i < n; i++) { L0 += Math.hypot(...cikar(yol[i][0], yol[i - 1][0])); Lp.push(L0); } if (L0 < this.es || (!this.ince && g < 0.04)) return this;
    const cer = yol.map((q, i) => { const o = yol[i ? i - 1 : kapali ? n - 2 : 0][0], s = yol[i < n - 1 ? i + 1 : kapali ? 1 : n - 1][0], t = birim(cikar(s, o)), N = birim(ekle(q[1], t, -ic(q[1], t))), d1 = birim(cikar(q[0], o)), k = i && i < n - 1 || kapali ? 1 / Math.max(0.5, Math.abs(ic(d1, t)) || 1) : 1; return { p: q[0], N, y: birim(carp(N, t)), k, t }; });
    const yn = []; for (let j = 0; j < profil.length - 1; j++) { const a = profil[j + 1][0] - profil[j][0], b = profil[j + 1][1] - profil[j][1], l = Math.hypot(a, b) || 1; yn.push([-b / l, a / l, l]); } let v = 0;
    for (let j = 0; j < yn.length; j++) { const k = yn[j], o = yn[j - 1], s = yn[j + 1], ug = (a, b) => b && a[0] * b[0] + a[1] * b[1] > Math.cos(kir), n0 = ug(k, o) ? [k[0] + o[0], k[1] + o[1]] : k, n1 = ug(k, s) ? [k[0] + s[0], k[1] + s[1]] : k; let once = null; for (let i = 0; i < n; i++) { const c = cer[i], K = [[profil[j], n0, v], [profil[j + 1], n1, v + k[2]]].map(([p, m, vv]) => this.kose(ekle(ekle(c.p, c.y, p[0] * c.k), c.N, p[1]), birim(ekle([c.y[0] * m[0], c.y[1] * m[0], c.y[2] * m[0]], c.N, m[1])), vv, Lp[i], -1, L0)); if (once) this.dort(once[0], K[0], K[1], once[1]); once = K; } v += k[2]; }
    if (uc) for (const i of [0, n - 1]) { const c = cer[i], N = i ? c.t : c.t.map(q => -q), k = profil.map(p => this.kose(ekle(ekle(c.p, c.y, p[0]), c.N, p[1]), N, 0, 0, 0, 0)); for (const t of ucgenle(profil)) this.uc(k[t[0]], k[t[1]], k[t[2]]); } return this;
  }
  /** Altıgen cıvata başı; n yönüne bakar */
  civata(p, n, r = 0.011, h = 0.007) { if (!this.ince) return this; n = birim(n); const a = birim(carp(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = carp(n, a), kr = r > 0.018, nk = i => { const q = i * Math.PI / 3; return ekle([a[0] * Math.cos(q), a[1] * Math.cos(q), a[2] * Math.cos(q)], b, Math.sin(q)); }; const pul = []; for (let i = 0; i < 6; i++) { const y0 = nk(i), y1 = nk(i + 1), yo = birim(ekle(y0, y1)), A = ekle(p, y0, r), B = ekle(p, y1, r); this.dort(this.kose(A, yo, 0, 0, 0, 0), this.kose(B, yo, 0, 0, 0, 0), this.kose(ekle(B, n, kr ? h * 0.8 : h), birim(ekle(yo, n, 0.5)), 0, 0, 0, 0), this.kose(ekle(A, n, kr ? h * 0.8 : h), birim(ekle(yo, n, 0.5)), 0, 0, 0, 0)); pul.push(this.kose(ekle(ekle(p, y0, kr ? r * 0.84 : r), n, h), n, 0, 0, 0, 0)); } for (let i = 1; i < 5; i++) this.uc(pul[0], pul[i], pul[i + 1]); if (kr) for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, y0 = nk(i), y1 = nk(i + 1); this.dort(this.kose(ekle(ekle(p, y0, r), n, h * 0.8), birim(ekle(y0, n, 1)), 0, 0, 0, 0), this.kose(ekle(ekle(p, y1, r), n, h * 0.8), birim(ekle(y1, n, 1)), 0, 0, 0, 0), pul[j], pul[i]); } return this; }
  /** a'dan b'ye n + 1 cıvata */
  civatalar(a, b, n, yon, r, h) { for (let i = 0; i <= n; i++) this.civata(kar(a, b, i / n), yon, r, h); return this; }
  /** İki yana aynı yazı (x: yüzün uzaklığı, y: alt kenar, z: orta, ote: yazı yönünde kaydırma). iki() içinde çağrılmaz: aynalanan yazı ters okunur */
  damgaYan(x, y, z, w, h, dam, kal = 0.0025, ote = 0) { for (const s of [1, -1]) this.damga([s * x, y, z + s * (w / 2 - ote)], [0, 0, -s], [0, 1, 0], w, h, dam, kal); return this; }
  /** Yazı ya da işaret: yüzeyin 2,5 mm önünde duran dikdörtgen. sag, ust: yön; yer: sol alt köşe; dam: dokudaki [u0, v0, u1, v1] */
  damga(yer, sag, ust, w, h, dam, kal = 0.0025) { const n = birim(carp(sag, ust)), p = ekle(yer, n, kal), a = birim(sag), b = birim(ust); if (Math.max(w, h) < this.es * 2) return this; this.duzlem(p, ekle(p, a, w), ekle(ekle(p, a, w), b, h), ekle(p, b, h), n, { dam }); return this; }
  // ---- bitiş
  get kosSay() { return this.K.length; }
  get ucSay() { return this.I.length / 3; }
  /** Ekran kartına gidecek diziler */
  diziler() {
    const n = this.K.length, sn = (v, a, b) => Math.max(a, Math.min(b, Math.round(v))), P = new Float32Array(this.P), N = new Int8Array(n * 4), U = new Int16Array(n * 4), B = new Uint8Array(this.B), T = new Uint16Array(n * 2), K = new Uint8Array(n * 4), W = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) N[i * 4 + j] = sn(this.N[i * 3 + j] * 127, -127, 127); for (let j = 0; j < 4; j++) U[i * 4 + j] = sn(this.U[i * 4 + j] * 2000, -32767, 32767); T[i * 2] = sn(this.T[i * 2] * 65535, 0, 65535); T[i * 2 + 1] = sn(this.T[i * 2 + 1] * 65535, 0, 65535); K[i * 4] = this.K[i]; W[i * 4] = 255; }
    // çizim sırası: açıktaki yüzler önce, kapalı kalanlar (kabin içi, şasi, kasa altı) sonra. Örtülen parça derinlik sınavında elenir, ağır gölgelendirici boşuna çalışmaz
    const I0 = this.I, u = I0.length / 3, G = 14, kap = i => B[i * 4 + 2], sira = new Uint8Array(u), bas = new Uint32Array(G + 1), I = n > 65535 ? new Uint32Array(u * 3) : new Uint16Array(u * 3); for (let t = 0; t < u; t++) { const g = sira[t] = Math.min(G - 1, Math.floor((1 - (kap(I0[t * 3]) + kap(I0[t * 3 + 1]) + kap(I0[t * 3 + 2])) / 765) * G)); bas[g + 1]++; } for (let g = 0; g < G; g++) bas[g + 1] += bas[g]; for (let t = 0; t < u; t++) { const o = bas[sira[t]]++ * 3; for (let j = 0; j < 3; j++) I[o + j] = I0[t * 3 + j]; }
    return { P, N, U, B, T, K, W, I };
  }
}

/** Yüzeyin (f(s, t)) üstünde kenarları yuvarlak bir çerçeve. s0..t1: gözün sınırları, r: köşe yarıçapı (m). Döner: { yol: kapalı çizgi [[nokta, yön], ...], kose: dört köşedeki dolgu üçgenleri } */
export function cerceveYolu(f, s0, s1, t0, t1, r, { yon = 1, pay = 0, n = 6, bolS = 6, bolT = 4 } = {}) {
  const h = 1e-3, so = (s0 + s1) / 2, to = (t0 + t1) / 2, ms = Math.hypot(...cikar(f(so + h, to), f(so - h, to))) / (2 * h), mt = Math.hypot(...cikar(f(so, to + h), f(so, to - h))) / (2 * h), ps = pay / ms, pt = pay / mt, A = s0 + ps, B = s1 - ps, C = t0 + pt, E = t1 - pt, rs = Math.min(r / ms, (B - A) * 0.49), rt = Math.min(r / mt, (E - C) * 0.49), st = [], kose = [];
  const nor = (s, t) => { const a = cikar(f(s + h, t), f(s - h, t)), b = cikar(f(s, t + h), f(s, t - h)), q = birim(carp(a, b)); return [q[0] * yon, q[1] * yon, q[2] * yon]; }, nk = (s, t) => [f(s, t), nor(s, t)];
  for (const [ms0, mt0, a0, cs, ct, us, ut, bk] of [[B - rs, C + rt, -Math.PI / 2, s1, t0, B, E - rt, bolT], [B - rs, E - rt, 0, s1, t1, A + rs, E, bolS], [A + rs, E - rt, Math.PI / 2, s0, t1, A, C + rt, bolT], [A + rs, C + rt, Math.PI, s0, t0, B - rs, C, bolS]]) {
    const yay = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; yay.push([ms0 + Math.cos(a) * rs, mt0 + Math.sin(a) * rt]); } st.push(...yay); const c = nk(cs, ct); for (let i = 0; i < n; i++) kose.push([c, nk(...yay[i]), nk(...yay[i + 1])]); const son = yay.at(-1); for (let i = 1; i < bk; i++) st.push([son[0] + (us - son[0]) * i / bk, son[1] + (ut - son[1]) * i / bk]);
  } const yol = st.map(p => nk(...p)); yol.push(yol[0]); return { yol, kose };
}

// ---------------------------------------------------------------- kapalılık: köşenin çevresi ne kadar kapalı (0 kapalı, 1 açık)
const YONLER = Array.from({ length: 56 }, (_, i) => { const y = 1 - (i + 0.5) / 56 * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
/** Ağı küçük gözlere yazar, sonra her köşeden ışın yürütür. Üreteçtir: her adımda çağırana nefes aldırır. orgu.B içindeki kapalılık yerine yazar. kaynak: engel sayılacak ağ (yalın ağ için de yakın ağ kullanılır) */
export function* kapalilik(orgular, { goz = 0.045, menzil = 1.1, yer = true, kaynak = orgular[0] } = {}) {
  const P = kaynak.P, I = kaynak.I, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], P[i + j]); b[j] = Math.max(b[j], P[i + j]); } const n = a.map((v, j) => Math.ceil((b[j] - v) / goz) + 3), o = a.map(v => v - goz), nx = n[0], nxy = n[0] * n[1], H = new Uint8Array(nxy * n[2]);
  const yaz = (x, y, z) => { H[((x - o[0]) / goz | 0) + ((y - o[1]) / goz | 0) * nx + ((z - o[2]) / goz | 0) * nxy] = 1; };
  for (let t = 0; t < I.length; t += 3) { const i = I[t] * 3, j = I[t + 1] * 3, k = I[t + 2] * 3, ab = Math.hypot(P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2]), ac = Math.hypot(P[k] - P[i], P[k + 1] - P[i + 1], P[k + 2] - P[i + 2]), m = Math.max(1, Math.ceil(ab / goz * 1.3)), q = Math.max(1, Math.ceil(ac / goz * 1.3)); for (let u = 0; u <= m; u++) for (let v = 0; v <= q; v++) { const s = u / m, w = v / q; if (s + w > 1.0001) break; yaz(P[i] + (P[j] - P[i]) * s + (P[k] - P[i]) * w, P[i + 1] + (P[j + 1] - P[i + 1]) * s + (P[k + 1] - P[i + 1]) * w, P[i + 2] + (P[j + 2] - P[i + 2]) * s + (P[k + 2] - P[i + 2]) * w); } if (t % 3000 === 0) yield; }
  const ad = []; for (let d = goz * 1.75, s = goz; d < menzil; d += s, s *= 1.13) ad.push(d);
  for (const g of orgular) { const G = g.P, N = g.N, son = new Map(); for (let i = 0, m = G.length / 3; i < m; i++) { const x = G[i * 3], y = G[i * 3 + 1], z = G[i * 3 + 2], p = N[i * 3], q = N[i * 3 + 1], r = N[i * 3 + 2], ank = `${x * 500 | 0},${y * 500 | 0},${z * 500 | 0},${p * 6 | 0},${q * 6 | 0},${r * 6 | 0}`; let ka = son.get(ank); if (ka === undefined) { let top = 0, ag = 0; for (const [e, f, h] of YONLER) { const c = e * p + f * q + h * r; if (c < 0.08) continue; ag += c; let kap = 0; for (const d of ad) { const X = x + e * d - o[0] + p * goz * 0.4, Y = y + f * d - o[1] + q * goz * 0.4, Z = z + h * d - o[2] + r * goz * 0.4; if (yer && y + f * d < 0) { kap = 0.42; break; } if (X < 0 || Y < 0 || Z < 0) break; const ix = X / goz | 0, iy = Y / goz | 0, iz = Z / goz | 0; if (ix >= nx || iy >= n[1] || iz >= n[2]) break; if (H[ix + iy * nx + iz * nxy]) { kap = 1 - 0.55 * d / menzil; break; } } top += c * kap; } ka = Math.round(255 * Math.pow(Math.max(0, 1 - top / ag), 1.0)); son.set(ank, ka); } g.B[i * 4 + 2] = ka; if (i % 400 === 0) yield; } }
}
/** Uzun işi dilimlere böler: her dilim en çok ms sürer, araya bir kare girer */
export class Dilim {
  constructor(ms = 6) { this.ms = ms; this.t = performance.now(); this.enUzun = 0; this.is = 0; }
  bekle() { const s = performance.now() - this.t; this.enUzun = Math.max(this.enUzun, s); this.is += s; return new Promise(r => { const d = () => { this.t = performance.now(); r(); }; if (typeof requestAnimationFrame === 'function' && !document.hidden) { const z = setTimeout(d, 60); requestAnimationFrame(() => { clearTimeout(z); setTimeout(d, 0); }); } else setTimeout(d, 0); }); }
  async nefes() { if (performance.now() - this.t > this.ms) await this.bekle(); }
  async yurut(u) { for (;;) { const { done, value } = u.next(); if (done) return value; if (performance.now() - this.t > this.ms) await this.bekle(); } }
}

// ---------------------------------------------------------------- tanımdan ağa
/** +Y'yi d yönüne çeviren açılar [x, z] (YXZ sırası, y = 0) */
export const pistonAcisi = d => { const l = Math.hypot(d[0], d[1], d[2]) || 1; return [Math.hypot(d[1], d[2]) < 1e-6 ? 0 : Math.atan2(d[2], d[1]), -Math.asin(Math.max(-1, Math.min(1, d[0] / l)))]; };
/** İki kademeli (teleskopik) silindirde ara kovanın başladığı yer: uzama iki kademeye eşit bölünür. p.O kovan boyu, l o anki boy */
export const kovanYeri = (p, l) => p.G + (l - p.G) / 2 - p.O;
/** Kemik ağacı: dinlenme duruşu araç eksenlerinde. Pistonların gövdesi (adG) ve mili (adM) de birer kemiktir, yönleri uçlarından bulunur.
    kemik: { ad, ust, yer (araç eksenlerinde), aci (üst kemiğe göre, YXZ) } */
export function kemikAgaci(T) {
  const no = new Map(), D = [], ek = k => { const i = D.length, ust = i ? no.get(k.ust || 'govde') : -1; if (ust === undefined) throw new Error('kemik sırası: ' + k.ad); const u = i ? new Mat(D[ust].dunya) : new Mat(), y = i ? u.ters().nokta(k.yer) : k.yer, m = Mat.don(...(k.aci || [])).yer(...y); D.push({ ad: k.ad, ust, yer: y, aci: k.aci || [0, 0, 0], dunya: Mat.carp(u, m).elements }); no.set(k.ad, i); return i; }; [{ ad: 'govde', yer: [0, 0, 0] }, ...T.kemikler].forEach(ek);
  const piston = (T.pistonlar || []).map(p => { const A = p.a[1], B = p.b[1], a = no.get(p.a[0]), b = no.get(p.b[0]), u = no.get(p.ust || 'govde'); if (a === undefined || b === undefined || u === undefined) throw new Error('piston kemiği: ' + p.ad); const t = new Mat(D[u].dunya).ters(), Au = t.nokta(A), Bu = t.nokta(B), [th, tz] = pistonAcisi(cikar(Bu, Au)); return { ...p, a, b, ust: u, L0: Math.hypot(...cikar(A, B)), g: ek({ ad: p.ad + 'G', ust: p.ust, yer: A, aci: [th, 0, tz] }), m: ek({ ad: p.ad + 'M', ust: p.ust, yer: B, aci: [th + Math.PI, 0, -tz] }), o: p.O ? ek({ ad: p.ad + 'O', ust: p.ust, yer: ekle(A, birim(cikar(B, A)), kovanYeri(p, Math.hypot(...cikar(A, B)))), aci: [th, 0, tz] }) : -1, aY: new Mat(D[a].dunya).ters().nokta(A), bY: new Mat(D[b].dunya).ters().nokta(B) }; }); return { D, no, piston };
}
/** Hidrolik silindir: gövde, mil, iki ucunda gözlü bağlantı, dış hortum */
function pistonCiz(o, K, p) {
  const r = p.r || 0.045, rm = p.rm || r * 0.55, G = p.G, m = p.M, e = p.en || r * 1.5, goz = () => { o.mal(M.SASI).donel([[r * 0.42, -e / 2], [r * 0.95, -e / 2], [r * 0.95, e / 2], [r * 0.42, e / 2]], { dilim: 11 }); o.mal(M.CELIK).donel([[0.0001, -e * 0.68], [r * 0.4, -e * 0.68], [r * 0.4, e * 0.68], [0.0001, e * 0.68]], { dilim: 7 }); };
  K.kemikte(p.ad + 'G', () => { goz(); o.mal(M.SASI).donel([[0.0001, r * 0.7], [r * 0.96, r * 0.72], [r, r * 0.85], [r, G - r * 0.5], [r * 1.12, G - r * 0.48], [r * 1.12, G - 0.004], [r * 1.02, G], [rm, G]], { eksen: 'y', dilim: 14 }); if (o.ince) { const y = p.yon || 1; o.mal(M.CELIK).boru([[0, r * 1.5, y * r * 0.9], [0, r * 1.5, y * r * 1.6]], r * 0.28, { dilim: 6, kapak: false }).boru([[0, G - r * 1.5, y * r * 0.9], [0, G - r * 1.5, y * r * 1.6]], r * 0.28, { dilim: 6, kapak: false }); o.mal(M.KAUCUK).boru([[0, G - r * 1.5, y * r * 1.55], [0, G - r * 2.4, y * r * 2], [0, G * 0.5, y * r * 1.5], [0, r * 1.5, y * r * 1.6]], r * 0.2, { dilim: 5 }); } });
  if (p.O) K.kemikte(p.ad + 'O', () => o.mal(M.KROM).donel([[r * 0.78, 0], [r * 0.78, p.O - 0.004], [r * 0.72, p.O], [rm * 0.9, p.O]], { eksen: 'y', dilim: 16 }));
  K.kemikte(p.ad + 'M', () => { goz(); o.mal(M.KROM).donel([[rm, r * 0.6], [rm, m]], { eksen: 'y', dilim: 14 }); });
}
/** Tanımı örer: yakın, uzak ve cam ağının dizileri. Üreteçtir; işçide tek solukta, işçi açılamazsa dilim dilim yürütülür */
export function* orgule(T) {
  const A = kemikAgaci(T), orgu = [], bir = (o, ince) => { const no = ad => { const i = A.no.get(ad); if (i === undefined) throw new Error('kemik yok: ' + ad); return i; }; return { no, ince, kemik: ad => o.kemik(no(ad)), kemikte: (ad, f) => { const e = o.kem, i = no(ad); o.kemik(i); o.matris(new Mat(A.D[i].dunya), f); o.kemik(e); } }; };
  for (const ince of [true, false]) { const o = new Orgu({ ince, esik: T.esik || 0.14, bol: T.bol || 0.6, tol: T.tol, pah: T.pah }), K = bir(o, ince); for (const f of T.kur) { o.kemik(0); f(o, K); yield; } for (const p of A.piston) if (!p.gizli) { pistonCiz(o, K, p); yield; } orgu.push(o); }
  const c = new Orgu({ bol: 1e9 }), K = bir(c, true); for (const f of T.cam || []) { c.kemik(0); f(c, K); yield; } yield* kapalilik(orgu, { goz: T.goz || 0.045, yer: T.yerde !== false }); const son = []; for (const o of [...orgu, c]) { son.push(o.ucSay ? o.diziler() : null); yield; } return { ag: son, D: A.D, no: [...A.no], piston: A.piston };
}
/** Eşya listesini örer: her eşyanın yakın ve uzak ağı kendi ekseninde, kemiksiz */
export function* esyaOrgule(T) {
  const son = {}; for (const [ad, e] of Object.entries(T.esya)) { const l = [true, false].map(ince => { const o = new Orgu({ ince, esik: e.esik ?? 0.1, bol: 0.3, tol: e.tol ?? 0.0005, pah: e.pah ?? 0.002 }); e.ciz(o); return o; }); yield; yield* kapalilik(l, { goz: e.goz || 0.02, menzil: e.menzil || 0.5, yer: e.yerde !== false }); son[ad] = l.map(o => o.ucSay ? o.diziler() : null); yield; } return { esya: son };
}
