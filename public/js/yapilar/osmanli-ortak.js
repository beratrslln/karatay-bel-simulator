// Osmanlı Caddesi'nin yapı takımı: bordürlü ada, eğimli kaldırım ağzı, yol çizgisi, direk, trafik ışığı, durak, çalı tarhı, kurye motoru.
// Tek başına yapı değildir; osmanli*.js kullanır. Meydanın takımı (bosna-ortak.js) üzerine kuruludur, yerel eksen de onunla aynıdır: u doğuya, v güneye.
import { ara, asfalt, cepheYol, kut, LEVHA, P, PI, serit, sil, teget, V, Yer } from './bosna-ortak.js';
import { boru, gizle, kay, kenar, kis, perdele, ser, yakinCizgi, yum } from './kelebek-doku.js';
import { alan, genis } from '../yerleske.js'; import { PEN, PENY } from './beyhekim-ortak.js'; import { ayrinti, THREE } from '../ortak.js';
import { KORKULUK, LEDM, YERISIK } from './selcuker-doku.js';
import { BOYA, KPARKE as parke, L, LEVHALAR, lUv, MAVI, OTOAS, TABELA, tabOran, tabUv, TARTAN, UZAKCIZGI, YOLAS } from './osmanli-doku.js';
import { w, W } from './osmanli-plan.js';
export { alan, ara, asfalt, genis, BOYA, boru, cepheYol, kay, kenar, kis, KORKULUK, kut, L, LEVHA, LEVHALAR, lUv, MAVI, OTOAS, P, parke, PI, serit, ser, sil, TABELA, TARTAN, teget, THREE, V, w, W, YOLAS, yum };

/** Araziden yükseklikler (m): oyunun yolu en çok 0,30'da, kaldırımı 0,14'tedir. kenar: refüjün çevresindeki alçak tuğla şerit */
export const D = { yer: 0.17, yol: 0.305, boya: 0.328, kenar: 0.345, kaldirim: 0.42, bordur: 0.03 };
export const RENK = { asfalt: '#74726e', asfalt2: '#7c7973', boya: '#c3c0b6', uzakBoya: '#a29f97', refuj: '#7f4b3f', kaldirim: '#7a5146', gri: '#77736c', koyuGri: '#625f5a', bordur: '#7a6257', beton: '#8b867c', cim: '#5d6338', malc: '#4a2c22', yesil: '#2f3d24', bordo: '#4a2224' };
/** Atlas kestirmeleri: başka dosyalar pencere ve levha resimlerini buradan alır */
export const levhaYol = { levha: LEVHALAR, uv: lUv, pen: () => PEN(), peny: () => PENY() };
const birim = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** Çizgi üzerinde s metredeki nokta ve yön */
export function cizgide(l, s) { let i = 1; for (; i < l.length - 1; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s <= d) break; s -= d; } const t = birim(l[i - 1], l[i]); return [l[i - 1][0] + t[0] * s, l[i - 1][1] + t[1] * s, t]; }
export const boyu = l => l.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
/** Çizginin s0-s1 arası, köşeleriyle */
export function dilim(l, s0, s1) { const c = [cizgide(l, s0).slice(0, 2)]; let s = 0; for (let i = 1; i < l.length - 1; i++) { s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s > s0 + 0.05 && s < s1 - 0.05) c.push(l[i]); } c.push(cizgide(l, s1).slice(0, 2)); return c; }

/** Çizginin uzak ağdaki eni (m): 0,8 m'lik ızgarada iki kıyısı ayrı göze düşsün */
const UZAKEN = 0.88;
export class Cadde extends Yer {
  /** bolge: taşıt ayrıntısının ayrı ayrı açıldığı dilimlerin doğu sınırları (yerel u) */
  constructor(tohum, merkez, bolge = [1e9]) { super(tohum, merkez); this.bolge = bolge.map((son, i) => { const T = new Yer(tohum + 40 + i); Object.assign(T, { kx: this.kx, ky: this.ky, kz: this.kz, K: this.K }); return { son, T, u: [1e9, -1e9, 1e9, -1e9] }; }); }
  arac(u, v, don, tip = 0, kotu = this.h(u, v) + D.yer + 0.01, renk) { const b = this.bolge.find(q => u < q.son) || this.bolge.at(-1); this.arT = b.T; b.u = [Math.min(b.u[0], u), Math.max(b.u[1], u), Math.min(b.u[2], v), Math.max(b.u[3], v)]; return super.arac(u, v, don, tip, kotu, renk); }
  /** Dünya koordinatıyla taşıt: burnu yön derecesine bakar (0 kuzey, 90 doğu) */
  tas(x, k, yon, tip = 0, d = D.yer + 0.01, renk) { const [u, v] = w(x, k); return this.arac(u, v, (yon - 90) * PI / 180, tip, this.h(u, v) + d, renk); }

  // ---------- tabelalar: caddenin kendi atlası ----------
  tab(yol, m, y, h, ad, d = 0.1, en = 1e9) { let g = h * tabOran(ad); if (g > en) { h *= en / g; g = en; } return this.resim(this.K.g(TABELA(), '#ffffff'), yol, m - g / 2, m + g / 2, y, y + h, d, tabUv(ad)); }
  tabela(yol, a, b, y, h, ad, d = 0.16, kasa = '#1a1a1c') { serit(this, yol, a, b, y, y + h, d, kasa, { alt: true }); if (!ad) return this; const o = tabOran(ad), yh = Math.min(h * 0.94, (b - a - 0.1) / o); return this.resim(this.K.g(TABELA(), '#ffffff'), yol, (a + b) / 2 - yh * o / 2, (a + b) / 2 + yh * o / 2, y + (h - yh) / 2, y + (h + yh) / 2, d + 0.025, tabUv(ad)); }
  levhaci(yol, a, b, y0, y1, ad, d = 0.06, pay) { return this.resim(this.K.g(LEVHALAR(), '#ffffff'), yol, a, b, y0, y1, d, lUv(ad, pay)); }

  // ---------- yüzeyler ----------
  /** Araziye serili yüzey; d sayı ya da (u, v) işlevi, don: taş dizisinin yönü (radyan) */
  yer(mal, renk, n, d = D.yer, o = {}) { const f = typeof d === 'function' ? d : () => d, M = o.M || (typeof mal === 'string' ? ({ cim: 12, zemin: 4, yaprak: 3 }[mal] || 6) : mal.userData.olcek || 4); ser(this.K.g(mal, renk), n, (u, v) => this.h(u, v) + f(u, v), { boy: o.boy || 10, M, don: o.don, delik: o.delik }); return this; }
  /** Bordür: çizgi boyunca kenar taşı. d: yüzeyin araziden yüksekliği (sayı ya da işlev) */
  tas_(l, d = D.kaldirim, o = {}) { const f = typeof d === 'function' ? d : () => d; kenar(this.K.g('duz', o.renk || RENK.bordur), l, (u, v) => this.h(u, v) + f(u, v), { en: o.en || 0.24, ust: o.ust ?? D.bordur, alt: o.alt ?? 0.42, adim: o.adim || 9, kapali: o.kapali }); return this; }
  /** Yükseltilmiş ada: parke üstü, çevresinde bordür. kat: ikinci iç basamak (doğu refüjü) */
  ada(n, renk = RENK.refuj, o = {}) { const d = o.d ?? D.kaldirim; if (o.kat) { const ic = genis(n, -0.55); this.yer(parke(), o.katRenk || '#6d4a40', n, d - 0.075, { delik: [ic], boy: 12, don: o.don }); this.tas_(n, d - 0.075, { kapali: 1, renk: o.bordur }); this.yer(parke(), renk, ic, d, { don: o.don, boy: 12 }); this.tas_(ic, d, { kapali: 1, renk: o.bordur, alt: 0.2 }); return ic; } this.yer(o.mal || parke(), renk, n, d, { don: o.don, boy: o.boy || 12, delik: o.delik }); this.tas_(n, d, { kapali: 1, renk: o.bordur }); return n; }
  /** Kaldırım şeridi: iç (yola bakan) ve dış kenar arası. agiz: [{ a, b, en }] taşıt girişleri, orada yüzey yola ve otoparka iner */
  kaldirim(ic, dis, renk = RENK.kaldirim, o = {}) {
    const A = o.agiz || [], ust = o.d ?? D.kaldirim, alt = o.alt ?? D.yer + 0.02, H = A.map(q => ({ a: q.a, t: birim(q.a, q.b), L: Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), en: q.en / 2 })), uz = (q, u, v) => { const x = u - q.a[0], y = v - q.a[1]; return [x * q.t[0] + y * q.t[1], Math.abs(-x * q.t[1] + y * q.t[0]) - q.en]; };
    const f = (u, v) => { let d = ust; for (const q of H) { const [s, e] = uz(q, u, v); if (e > 1.6 || s < -4 || s > q.L + 4) continue; d = Math.min(d, ara(ara(D.yol + 0.012, alt, kis(s / q.L, 0, 1)), ust, yum(e / 1.6))); } return d; }, boy = H.length ? (u, v) => H.some(q => { const [s, e] = uz(q, u, v); return e < 5 && s > -5 && s < q.L + 5; }) ? 2.4 : 10 : 10;
    this.yer(o.mal || parke(), renk, [...ic, ...[...dis].reverse()], f, { don: o.don, boy }); const sik = l => { const s = [], L = boyu(l), n = Math.max(1, Math.round(L / (H.length ? 2 : 8))); for (let i = 0; i <= n; i++) s.push(cizgide(l, L * i / n).slice(0, 2)); return s; };
    if (o.bic !== 0) this.tas_(H.length ? sik(ic) : ic, f, { renk: o.bordur }); if (o.bdis !== 0) this.tas_(H.length ? sik(dis) : dis, f, { renk: o.bordur2 || RENK.beton, en: 0.16 }); return f;
  }

  // ---------- yol boyası ----------
  /** Çizgi: en metre; kesik: [dolu, boş]; kaydır: gidişin soluna (+) metre */
  boya(l, en = 0.14, o = {}) {
    const q = o.kay ? kay(l, o.kay) : l, L = boyu(q), d = o.d ?? D.boya, G = this.K.g(BOYA(), o.renk || RENK.boya), yaz = p => { dose(p, G, en, d); if (ayrinti.hafif && !o.renk) dose(p, this.K.g(UZAKCIZGI(), RENK.uzakBoya), Math.max(en, UZAKEN), d + 0.12); }, dose = (p, G, en, d) => { const s = []; for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 8)); for (let j = i === 1 ? 0 : 1; j <= n; j++) s.push([ara(p[i - 1][0], p[i][0], j / n), ara(p[i - 1][1], p[i][1], j / n)]); } const a = kay(s, en / 2), b = kay(s, -en / 2), k = z => [z[0], this.h(...z) + d, z[1]]; let y = 0; for (let i = 1; i < s.length; i++) { const e = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); G.dort(k(b[i - 1]), k(b[i]), k(a[i]), k(a[i - 1]), [0, 1, 0], [[y / 2, 0], [(y + e) / 2, 0], [(y + e) / 2, en / 2], [y / 2, en / 2]]); y += e; } };
    if (!o.kesik) { yaz(o.s0 || o.s1 ? dilim(q, o.s0 || 0, o.s1 || L) : q); return this; } const [a, b] = o.kesik; for (let s = o.s0 || b / 2; s + a < (o.s1 || L); s += a + b) yaz(dilim(q, s, s + a)); return this;
  }
  /** Yaya geçidi: a'dan b'ye yürünür, boy taşıt gidişi yönünde */
  gecit(a, b, boy = 3, o = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = birim(a, b), n = [-t[1], t[0]], m = Math.max(2, Math.round(L / 1.02)), dose = (G, r, d, adim) => { for (let i = 0; i < m; i += adim) { const c = (i + 0.5) * L / m, k = (x, y) => { const p = [a[0] + t[0] * (c + x) + n[0] * y, a[1] + t[1] * (c + x) + n[1] * y]; return [p[0], this.h(...p) + d, p[1]]; }; G.dort(k(-r, -boy / 2), k(r, -boy / 2), k(r, boy / 2), k(-r, boy / 2), [0, 1, 0], [[i, 0], [i + 0.26, 0], [i + 0.26, boy / 2], [i, boy / 2]]); } }; dose(this.K.g(BOYA(), o.renk || RENK.boya), 0.26, D.boya, 1); if (ayrinti.hafif && !o.renk) dose(this.K.g(UZAKCIZGI(), RENK.uzakBoya), UZAKEN / 2, D.boya + 0.12, 2); return this; }
  /** Yol oku: don gidiş yönü; tip 'd' düz, 's' sağ, 'l' sol, 'dl' düz-sol, 'ds' düz-sağ */
  ok(u, v, don, tip = 'd') { const c = Math.cos(don), s = Math.sin(don), G = this.K.g(BOYA(), RENK.boya), k = (x, y) => { const p = [u + c * x - s * y, v + s * x + c * y]; return [p[0], this.h(...p) + D.boya, p[1]]; }, q = (...l) => G.dort(...l.map(z => k(...z)), [0, 1, 0]), uc = (...l) => G.uc(...l.map(z => k(...z)), [0, 1, 0]); q([-2.4, -0.09], [tip === 'd' || tip.length > 1 ? 1 : 0.2, -0.09], [tip === 'd' || tip.length > 1 ? 1 : 0.2, 0.09], [-2.4, 0.09]); if (tip[0] === 'd') uc([1, -0.32], [2.4, 0], [1, 0.32]); for (const y of [tip.includes('l') ? -1 : 0, tip.includes('s') ? 1 : 0]) if (y) { q([0.05, 0], [0.23, 0], [0.75, y * 0.62], [0.55, y * 0.7]); uc([0.25, y * 0.62], [1.05, y * 0.6], [0.72, y * 1.25]); } return this; }
  /** Taralı alan: dar açılı çizgi demeti */
  tarama(n, adim = 1.6, aci = 0.7) { const X = n.map(p => p[0] * Math.cos(aci) + p[1] * Math.sin(aci)), c = Math.cos(aci), s = Math.sin(aci), G = this.K.g(BOYA(), RENK.boya); for (let t = Math.min(...X) + adim / 2; t < Math.max(...X); t += adim) { const K = []; n.forEach((p, i) => { const q = n[(i + 1) % n.length], a = p[0] * c + p[1] * s - t, b = q[0] * c + q[1] * s - t; if (a < 0 !== b < 0) K.push([ara(p[0], q[0], a / (a - b)), ara(p[1], q[1], a / (a - b))]); }); if (K.length < 2) continue; const [p, q] = K, e = [c * 0.16, s * 0.16], k = (z, y) => { const r = [z[0] + e[0] * y, z[1] + e[1] * y]; return [r[0], this.h(...r) + D.boya, r[1]]; }; G.dort(k(p, -1), k(q, -1), k(q, 1), k(p, 1), [0, 1, 0]); } this.boya([...n, n[0]], 0.14); return this; }

  // ---------- direkler ----------
  /** Yol lambasının yere düşen ışığı: yol boyunca uzayan leke, komşu lambanınkine değer. don: lambadan yola bakan yön; a: yol boyunca, b: enine yarı ölçü */
  havuz(u, v, don, a, b, renk) { const G = this.K.g(LEDM(), renk), c = Math.cos(don), s = Math.sin(don), N = 6, M = 4, k = (i, j) => { const p = (i / N * 2 - 1) * a, q = (j / M * 2 - 1) * b, x = u - s * p + c * q, z = v + c * p + s * q; return [x, this.h(x, z) + 0.475, z]; }, U = (i, j) => [ara(YERISIK[0][0], YERISIK[1][0], i / N), ara(YERISIK[0][1], YERISIK[2][1], j / M)]; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) G.dort(k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j + 1), [0, 1, 0], [U(i, j), U(i + 1, j), U(i + 1, j + 1), U(i, j + 1)]); return this; }
  /** Cadde lambası: gri çelik direk, kolu hafif yukarı kalkık. don: kolun yönü; cift: iki yana */
  direk(u, v, don, o = {}) {
    const y = this.h(u, v) + (o.ek ?? D.kaldirim) - 0.05, H = o.h || 9.6, kol = o.kol || 2, K = this.K.g('metal', o.renk || '#83898b'), I = this.I.g('metal', o.renk || '#83898b'), c = Math.cos(don), s = Math.sin(don); sil(K, u, y, v, 0.11, 0.06, H, 6); kut(I, [u, y, v], [c, s], 0.42, 0.05, 0.42); sil(I, u, y + 0.05, v, 0.15, 0.13, 0.7, 6);
    for (const e of o.cift ? [1, -1] : [1]) { const a = [u, y + H - 0.12, v], b = [u + c * kol * e, y + H + 0.34, v + s * kol * e]; boru(K, [a, b], 0.045, 4); const m = [u + c * (kol + 0.24) * e, y + H + 0.3, v + s * (kol + 0.24) * e]; kut(this.K.g('metal', '#6d7375'), m, [c, s], 0.68, 0.11, 0.27, true); kut(this.I.g('duz', '#d8cfb4'), [m[0], m[1] - 0.025, m[2]], [c, s], 0.5, 0.03, 0.2, true); this.lamba(m[0], m[1] - 0.12, m[2], '#ffe2b4', 2.6); this.havuz(u + c * (kol + 3.4) * e, v + s * (kol + 3.4) * e, don, o.boyu || 21, o.eni || 12, o.isik || '#2b2216'); }
    this.eng(u - 0.14, u + 0.14, v - 0.14, v + 0.14, y + H, 0); return this;
  }
  /** Meydan lambası: 'y' iki eğik kollu gri, 'kure' siyah direkte beyaz küre */
  fanus(u, v, tip = 'y', o = {}) { const y = this.h(u, v) + (o.ek ?? D.yer), H = o.h || (tip === 'y' ? 4.6 : 3.6), I = this.I.g('metal', o.renk || (tip === 'y' ? '#7f8587' : '#1f2224')); sil(this.K.g('metal', o.renk || (tip === 'y' ? '#7f8587' : '#1f2224')), u, y, v, 0.07, 0.05, H, 5); if (tip === 'y') for (const e of [-1, 1]) { const a = o.don || 0, c = Math.cos(a) * e, s = Math.sin(a) * e; boru(I, [[u, y + H - 0.9, v], [u + c * 0.75, y + H + 0.1, v + s * 0.75]], 0.04, 4); kut(this.K.g('duz', '#c9c5b8'), [u + c * 0.9, y + H + 0.06, v + s * 0.9], [c, s], 0.55, 0.08, 0.2, true); this.lamba(u + c * 0.9, y + H, v + s * 0.9, '#ffe4bc', 1.8); } else { const G = this.K.g('duz', '#d5d0c0'), r = 0.22; sil(G, u, y + H, v, r * 0.5, r, r, 7); sil(G, u, y + H + r, v, r, r * 0.45, r * 0.9, 7, true); this.lamba(u, y + H + r, v, '#ffe4bc', 1.7); } this.leke(u, v, H * 1.25, '#5c4b33', (o.ek ?? D.yer) + 0.05); this.eng(u - 0.1, u + 0.1, v - 0.1, v + 0.1, y + H, 0); return this; }
  /** Trafik ışığı: siyah direk; kol verilirse yolun üstüne uzanan eğri kollu yüksek direk. don: ışığın baktığı yön, yan: kolun yönü */
  isikli(u, v, don, o = {}) {
    const y = this.h(u, v) + (o.ek ?? D.kaldirim) - 0.05, H = o.kol ? 5.6 : 3.3, G = this.K.g('metal', '#25282a'), n = [Math.cos(don), Math.sin(don)], bas = (p, yk) => { const t = [-n[1], n[0]]; kut(G, [p[0], yk, p[1]], t, 0.3, 0.92, 0.2, true); const k = (a, b) => [p[0] + n[0] * 0.115 + t[0] * a, yk + b, p[1] + n[1] * 0.115 + t[1] * a], U = lUv('isik'); this.K.g(LEVHALAR(), '#ffffff').dort(k(0.15, 0), k(-0.15, 0), k(-0.15, 0.92), k(0.15, 0.92), [n[0], 0, n[1]], U); this.lamba(p[0] + n[0] * 0.2, yk + 0.76, p[1] + n[1] * 0.2, '#ff3b28', 0.55); };
    sil(G, u, y, v, 0.075, 0.06, H, 6); bas([u + n[0] * 0.16, v + n[1] * 0.16], y + 2.35); if (o.kol) { const c = Math.cos(o.yan), s = Math.sin(o.yan), e = o.kol; boru(G, [[u, y + H - 0.05, v], [u + c * 0.35, y + H + 0.45, v + s * 0.35], [u + c * 1.1, y + H + 0.7, v + s * 1.1], [u + c * e, y + H + 0.74, v + s * e]], 0.05, 5); bas([u + c * e, v + s * e], y + H - 0.12); } this.eng(u - 0.12, u + 0.12, v - 0.12, v + 0.12, y + H, 0); return this;
  }
  /** Levha direği: don levhanın baktığı yön */
  im(u, v, don, ad, o = {}) { const y = this.h(u, v) + (o.ek ?? D.kaldirim) - 0.05, H = o.h || 2.5, g = o.en || 0.62, b = o.boy || g * L[ad][3] / L[ad][2], n = [Math.cos(don), Math.sin(don)], t = [-n[1], n[0]], p = [u - t[0] * g / 2, v - t[1] * g / 2], q = [u + t[0] * g / 2, v + t[1] * g / 2]; sil(this.I.g('metal', '#8c9193'), u, y, v, 0.03, 0.03, H + b, 5); this.levhaci(cepheYol(p, q, n), 0, g, y + H, y + H + b, ad, 0.05); this.I.g('duz', '#8b8f8f').dort([p[0], y + H, p[1]], [q[0], y + H, q[1]], [q[0], y + H + b, q[1]], [p[0], y + H + b, p[1]], [-n[0], 0, -n[1]]); return this; }
  /** Gri elektrik ya da haberleşme dolabı */
  dolap(u, v, don = 0, o = {}) { const g = o.en || 0.95, h = o.h || 1.3, y = this.h(u, v) + (o.ek ?? D.kaldirim) - 0.05, t = [Math.cos(don), Math.sin(don)]; kut(this.K.g('duz', o.renk || '#8b908e'), [u, y, v], t, g, h, 0.42); kut(this.I.g('duz', '#a09b90'), [u, y - 0.02, v], t, g + 0.14, 0.12, 0.54); this.eng(u - g / 2, u + g / 2, v - 0.21, v + 0.21, y + h, 0, -don); return this; }
  /** Kaldırım dubası: siyah gövde, kırmızı-beyaz bant */
  babalar(l, adim = 1.7, ek = D.kaldirim) { const n = Math.max(1, Math.round(boyu(l) / adim)); for (let i = 0; i <= n; i++) { const [u, v] = cizgide(l, boyu(l) * i / n), y = this.h(u, v) + ek; sil(this.I.g('duz', '#1e2022'), u, y, v, 0.06, 0.05, 0.85, 6, true); sil(this.I.g('duz', '#a3221c'), u, y + 0.56, v, 0.057, 0.056, 0.09, 6); sil(this.I.g('duz', '#cfcbc0'), u, y + 0.68, v, 0.056, 0.055, 0.07, 6); } return this; }
  /** Turuncu esnek dikmeler */
  dikme(l, adim = 2.2, ek = D.yol) { const n = Math.max(1, Math.round(boyu(l) / adim)); for (let i = 0; i <= n; i++) { const [u, v] = cizgide(l, boyu(l) * i / n), y = this.h(u, v) + ek; sil(this.K.g('duz', '#b8481c'), u, y, v, 0.06, 0.045, 0.78, 5); sil(this.I.g('duz', '#cfcbc0'), u, y + 0.5, v, 0.056, 0.054, 0.1, 5); } return this; }
  /** Boydan boya otobüs durağı: camlı bölme, oturak, yanında ışıklı afiş ve sarı durak levhası. yon: açık yüzün baktığı yön */
  durak(u, v, yon, o = {}) {
    const y = this.h(u, v) + D.kaldirim, n = yon, t = [-n[1], n[0]], g = o.en || 4.4, d = 1.5, k = (a, b) => [u + t[0] * a + n[0] * b, v + t[1] * a + n[1] * b], M = this.K.g('metal', '#4c5254'), I = this.I.g('metal', '#4c5254'); kut(M, [u, y + 2.42, v], t, g + 0.3, 0.12, d + 0.35, true); for (const a of [-g / 2, 0, g / 2]) { const p = k(a, -d / 2); kut(M, [p[0], y, p[1]], t, 0.08, 2.42, 0.08); } for (const a of [-g / 2, g / 2]) { const p = k(a, d / 2 - 0.1); kut(I, [p[0], y, p[1]], t, 0.07, 2.42, 0.07); }
    const C = (p, q) => this.camKork([[p[0], y, p[1]], [q[0], y, q[1]]], 2.3, { metal: '#4c5254', dik: 0 }); C(k(-g / 2, -d / 2), k(g / 2, -d / 2)); C(k(-g / 2, -d / 2), k(-g / 2, d / 2 - 0.35)); const b = k(-0.2, -d / 2 + 0.32); kut(this.I.g('ahsap', '#7a573a'), [b[0], y + 0.45, b[1]], t, g - 1.2, 0.06, 0.4, true); for (const a of [-1.3, 1]) { const p = k(a, -d / 2 + 0.32); kut(I, [p[0], y, p[1]], t, 0.07, 0.45, 0.32); }
    const s = k(g / 2 + 0.05, -0.1), yl = cepheYol([s[0] - n[0] * 0.6, s[1] - n[1] * 0.6], [s[0] + n[0] * 0.6, s[1] + n[1] * 0.6], [-t[0], -t[1]]), y2 = cepheYol([s[0] - n[0] * 0.6 + t[0] * 0.16, s[1] - n[1] * 0.6 + t[1] * 0.16], [s[0] + n[0] * 0.6 + t[0] * 0.16, s[1] + n[1] * 0.6 + t[1] * 0.16], t); kut(M, [s[0] + t[0] * 0.08, y, s[1] + t[1] * 0.08], n, 1.3, 2.3, 0.15); for (const q of [yl, y2]) this.levhaci(q, 0.07, q.L - 0.07, y + 0.5, y + 2.15, 'afis', 0.03, [0.28, 0.98, 0, 1]); this.lamba(u, y + 2.3, v, '#fff0d4', 1.6); const q = k(-g / 2 - 1.3, d / 2); this.im(q[0], q[1], Math.atan2(t[1], t[0]), 'durak', { h: 2, en: 0.5 }); return this;
  }
  /** Kutulu kurye motosikleti */
  motor(u, v, don, renk = '#a3201c', kutu = '#a3201c', ek = D.yer) { const y = this.h(u, v) + ek, c = Math.cos(don), s = Math.sin(don), q = (x, z, h) => [u + c * x - s * z, y + h, v + s * x + c * z], K = this.K, I = this.I, T = I.g('duz', '#141517'); for (const x of [-0.62, 0.62]) for (const e of [-1, 1]) { const m = q(x, 0.05 * e, 0.27); for (let i = 0; i < 8; i++) { const p = a => q(x + Math.cos(a) * 0.27, 0.05 * e, 0.27 + Math.sin(a) * 0.27); T.uc(m, p(i * PI / 4), p((i + 1) * PI / 4), [-s * e, 0, c * e]); } } kut(K.g('metal', renk), q(0.02, 0, 0.35), [c, s], 0.9, 0.34, 0.24, true); kut(I.g('duz', '#1a1b1d'), q(-0.2, 0, 0.69), [c, s], 0.62, 0.09, 0.24, true); kut(K.g('duz', kutu), q(-0.62, 0, 0.78), [c, s], 0.42, 0.42, 0.42, true); boru(I.g('metal', '#33373a'), [q(0.66, 0, 0.3), q(0.42, 0, 0.98)], 0.03, 4); kut(I.g('metal', '#1d1f21'), q(0.42, 0, 0.98), [-s, c], 0.62, 0.04, 0.05); this.ic(() => this.y.engel(u, v, 1.7, 0.5, y + 1.1, -don)); return this; }
  /** Elektrikli kiralık scooter */
  scooter(u, v, don, renk = '#1f7f7a', ek = D.kaldirim) { const y = this.h(u, v) + ek, c = Math.cos(don), s = Math.sin(don), I = this.I.g('duz', renk), q = (x, h) => [u + c * x, y + h, v + s * x]; kut(I, q(0, 0.12), [c, s], 0.95, 0.06, 0.16, true); boru(I, [q(0.5, 0.12), q(0.36, 1.1)], 0.028, 4); kut(this.I.g('duz', '#17181a'), q(0.36, 1.08), [-s, c], 0.46, 0.04, 0.04, true); for (const x of [-0.5, 0.5]) kut(this.I.g('duz', '#17181a'), q(x, 0), [c, s], 0.22, 0.22, 0.06); return this; }
  cop(u, v, ek = D.kaldirim) { const y = this.h(u, v) + ek; sil(this.K.g('metal', '#4a5052'), u, y + 0.1, v, 0.21, 0.24, 0.72, 8, true); sil(this.I.g('metal', '#8a8f90'), u, y + 0.78, v, 0.25, 0.25, 0.06, 8, true); return this; }

  // ---------- bitki ----------
  /** Ağaç çukuru: taş halka, içi malç ya da toprak */
  cukur(u, v, r = 0.75, renk = RENK.malc, ek = D.kaldirim) { const y = this.h(u, v) + ek; sil(this.I.g('duz', '#74594c'), u, y - 0.02, v, r + 0.12, r + 0.1, 0.09, 10, true); sil(this.K.g('duz', renk), u, y - 0.02, v, r, r * 0.8, 0.125, 9, true); return this; }
  agacli(u, v, h, tip = 'cinar', o = {}) { this.cukur(u, v, o.r || 0.7, o.malc, o.ek); return this.agac(u, v, h, tip, { renk: o.renk, cesit: o.cesit, pay: (o.ek ?? D.kaldirim) + 0.02 }); }
  /** Sık çalı tarhı: üstü dalgalı kütle, kenarları yuvarlak. renk '#...', H boy */
  tarh(n, renk, H = 0.75, o = {}) { const k = [...n, n[0]], ek = o.ek ?? D.yer, f = (u, v) => { const e = yakinCizgi(k, u, v)[0]; return ek + H * (0.66 + 0.24 * Math.min(1, e / 0.7) + 0.1 * Math.sin(u * 2.1 + v * 0.7) * Math.sin(v * 2.3 - u * 0.4)); }; this.yer('yaprak', renk, n, f, { boy: o.boy || 1.7, M: 3 }); const G = this.K.g('yaprak', renk), s = alan(n) > 0 ? 1 : -1; for (let i = 1; i < k.length; i++) { const a = k[i - 1], b = k[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 1.7)), t = birim(a, b), N = [t[1] * s, 0.25, -t[0] * s]; for (let j = 0; j < m; j++) { const p = [ara(a[0], b[0], j / m), ara(a[1], b[1], j / m)], q = [ara(a[0], b[0], (j + 1) / m), ara(a[1], b[1], (j + 1) / m)], z = (r, y) => [r[0], this.h(...r) + y, r[1]]; G.dort(z(p, ek - 0.1), z(q, ek - 0.1), z(q, f(...q)), z(p, f(...p)), N, [[j * 0.55, 0], [(j + 1) * 0.55, 0], [(j + 1) * 0.55, H / 3], [j * 0.55, H / 3]]); } } return this; }
  /** Çizgi boyunca tek tek bodur çalı */
  calilar(l, adim, h, renkler, o = {}) { const L = boyu(l), n = Math.max(1, Math.round(L / adim)); for (let i = 0; i <= n; i++) { const [u, v] = cizgide(l, L * i / n); this.agac(u + (this.r() - 0.5) * (o.sac || 0.3), v + (this.r() - 0.5) * (o.sac || 0.3), h * (0.8 + this.r() * 0.4), 'cali', { renk: renkler[(this.r() * renkler.length) | 0], pay: o.ek ?? D.kaldirim }); } return this; }

  // ---------- otopark ----------
  /** Dünya koordinatıyla park sırası: a'dan b'ye giderken derinlik solda (boy < 0: sağda). dolu: 0-1 */
  otopark(a, b, boy, o = {}) { const p = w(...a), q = w(...b); return this.sira_(p, q, -boy, o); }
  sira_(a, b, boy, o = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = birim(a, b), n = [-t[1], t[0]], en = o.en || 2.5, m = Math.max(1, Math.round(L / en)), e2 = L / m, eg = o.egik || 0, d = (o.d ?? D.yer) + 0.022, k = (x, s, y) => { const p = [a[0] + t[0] * (x * e2 + y + eg * s) + n[0] * boy * s, a[1] + t[1] * (x * e2 + y + eg * s) + n[1] * boy * s]; return [p[0], this.h(...p) + d, p[1]]; }, G = this.I.g(BOYA(), o.cizgi || '#b7b3a8'); for (let i = 0; i <= m; i++) { if (o.cizgi !== 0) G.dort(k(i, 0, -0.05), k(i, 0, 0.05), k(i, 1, 0.05), k(i, 1, -0.05), [0, 1, 0], [[0, 0], [0.05, 0], [0.05, 2.4], [0, 2.4]]); if (i < m && this.r() < (o.dolu ?? 0.6)) { const c = [a[0] + t[0] * ((i + 0.5) * e2 + eg / 2) + n[0] * boy / 2, a[1] + t[1] * ((i + 0.5) * e2 + eg / 2) + n[1] * boy / 2], f = (this.r() - 0.5) * 0.35, z = this.r(); this.arac(c[0] + n[0] * f, c[1] + n[1] * f, Math.atan2(n[1] * boy + t[1] * eg, n[0] * boy + t[0] * eg) + (this.r() < 0.7 ? 0 : PI) + (this.r() - 0.5) * 0.05, z < 0.48 ? 0 : z < 0.86 ? 1 : 2, this.h(...c) + (o.d ?? D.yer) + 0.01); } } return this; }
}

/**
 * Dönük yapı ekseni: (x, k) köşesinden başlar; p ön yüz boyunca, q ön yüzden dışa doğrudur (yapının içi q < 0). derece: p ekseninin doğudan kuzeye açısı.
 * Duvar çizgisi (on, arka, yan) boyunca u: ön yüzde p0'dan, arka yüzde p1'den, yan yüzde q0'dan başlar (ön ve arkada karşıdan bakanın solundan sağına).
 * L nokta, N yön çevirir; blok kutu, duv pencereli duvar, eng çarpışma kutusu, cok çokgen verir. Kotlar yapının dibine göredir; kt(oyun kotu) çevirir.
 */
export function cerceve(B, x, k, derece) {
  const A = derece * PI / 180, c = Math.cos(A), s = Math.sin(A), O = w(x, k), N = (p, q) => [p * c + q * s, -p * s + q * c], L = (p, q) => { const n = N(p, q); return [O[0] + n[0], O[1] + n[1]]; }, olcek = m => typeof m === 'string' ? ({ tas: 4, kiremit: 3, metal: 4, ahsap: 2 }[m] || 6) : m.userData.olcek || 6;
  const F = { B, A, L, N, kt: v => v - B.taban, cok: l => l.map(p => L(...p)), dik: (p0, p1, q0, q1) => [L(p0, q0), L(p1, q0), L(p1, q1), L(p0, q1)] };
  F.yol = (a, b, n) => cepheYol(L(...a), L(...b), N(...n)); F.on = (p0, p1, q = 0) => F.yol([p0, q], [p1, q], [0, 1]); F.arka = (p0, p1, q) => F.yol([p1, q], [p0, q], [0, -1]); F.yan = (p, q0, q1, y) => F.yol([p, q0], [p, q1], [y, 0]);
  F.blok = (p0, p1, q0, q1, y0, y1, mal, renk, o = {}) => { kut((o.ince ? B.I : B.K).g(mal, renk), [...L((p0 + p1) / 2, (q0 + q1) / 2)].flatMap((v, i) => i ? [y0, v] : [v]), [c, -s], p1 - p0, y1 - y0, q1 - q0, o.alt ?? false, olcek(mal)); return F; };
  F.eng = (p0, p1, q0, q1, ust, isik = 0) => { const m = L((p0 + p1) / 2, (q0 + q1) / 2), a = (p1 - p0) / 2, b = (q1 - q0) / 2; B.eng(m[0] - a, m[0] + a, m[1] - b, m[1] + b, ust, isik, A); return F; };
  /** Düz dam: çevresi alçak duvarlı */
  F.dam = (p0, p1, q0, q1, y, o = {}) => { B.dam(F.dik(p0, p1, q0, q1), y, { par: 0.5, kal: 0.25, ...o }); return F; };
  return F;
}

/** Kiremit renkli dikey oluklu levha: duvardan ayrık pano */
export const pano = (B, yl, a, b, y0, y1, d = 0.12, renk = '#7f4430') => { serit(B, yl, a, b, y0, y1, d, renk, { mal: LEVHA(), alt: true, uc: true }); };
/** İki kat pencere + aralarında kiremit panolar */
export function katlar(B, yl, y, o = {}) {
  const l = [], n = o.n, ad = yl.L / n, en = o.en || 1.9; for (const [i, c] of y.entries()) for (let j = 0; j < n; j++) { const m = (j + 0.5) * ad + (o.pano ? (j + i) % 2 ? -0.35 : 0.35 : 0); l.push({ a: m - en / 2, b: m + en / 2, c: c + (o.alt ?? 0.75), d: c + (o.alt ?? 0.75) + (o.boy || 2), p: B.sec(o.p || [P.ikili, P.ikiliStor, P.ikiliPerde]), y: B.r() < 0.36 }); }
  B.cephe(yl, o.y0, o.y1, l, { mal: o.mal || 'duz', renk: o.renk, derin: 0.16, sove: [0.09, 0.03], soveRenk: o.sove || '#c9c7c0', yanak: '#7d7b76' }); if (o.pano) for (const [i, c] of y.entries()) for (let j = 0; j < n; j++) { const m = (j + 0.5) * ad, s = (j + i) % 2 ? 1 : -1; pano(B, yl, m + s * 1.05 - 0.6, m + s * 1.05 + 0.6, c + 0.25, c + (o.panoBoy || 3.3), 0.12, o.panoRenk); } return yl;
}
/** Kapalı şemsiye, masa ve saksılı teras sırası */
export const teras = (B, F, p0, p1, q, y, renkler, adim = 5) => { for (let p = p0, i = 0; p <= p1; p += adim, i++) { const [u, v] = F.L(p, q); if (i % 3 === 2) B.semsiye(u, v, y, 1.7, renkler[i % renkler.length]); else B.kapaliSemsiye(u, v, y, renkler[i % renkler.length]); const m = F.L(p + adim / 2, q - 0.2); B.masa(m[0], m[1], y, { renk: i % 2 ? '#3a2a1e' : '#55402c', san: '#2b2d2f', don: F.A }); } };
/** Yuvarlak budanmış çalı */
export function yumak(B, u, v, r, renk, ek, basik = 0.85) {
  const y = B.h(u, v) + ek, R = new THREE.Color(renk), G = B.K.g('yaprak', renk), A = B.K.g('yaprak', '#' + R.clone().multiplyScalar(0.5).getHexString()), H = 1.3 * r * basik, n = 9, K = [[0.7, 0], [1, 0.3], [0.86, 0.66], [0.46, 0.93]];
  const N = (i, j) => { const a = i % n / n * 2 * PI + j * 0.35, o = 1 + 0.17 * Math.sin(a * 3 + u * 5.1 + j * 1.9) + 0.09 * Math.sin(a * 5 + v * 7.3 - j), c = Math.cos(a), s = Math.sin(a), q = K[j][0] * r * o; return [[u + c * q, y + K[j][1] * H * (j > 1 ? 0.9 + o * 0.1 : 1), v + s * q], birimN(c * (1.1 - K[j][1]), K[j][1] * 1.2 - 0.15, s * (1.1 - K[j][1])), [i / n * 2 * PI * r / 1.3, K[j][1] * H / 1.3]]; }, t = [[u, y + H, v], [0, 1, 0]];
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { const l = [N(i, j), N(i + 1, j), N(i + 1, j + 1), N(i, j + 1)]; (j ? G : A).dortN(l.map(q => q[0]), l.map(q => q[1]), l.map(q => q[2])); } const a = N(i, 3), b = N(i + 1, 3); G.ucN([a[0], b[0], t[0]], [a[1], b[1], t[1]], [a[2], b[2], [a[2][0], a[2][1] + r * 0.4]]); }
}
const birimN = (a, b, c) => { const L = Math.hypot(a, b, c) || 1; return [a / L, b / L, c / L]; };
/** Kaldırım ardındaki malçlı bitki şeridi: kırmızı kenarlı; dönen değer iç çizgisidir */
export function serid(B, s, en) { const G = D.yer; const l = W(s), d = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + (b[1] - a[1]) / L * en, p[1] - (b[0] - a[0]) / L * en]; }); const n = [...l, ...d.reverse()]; B.yer('zemin', '#4a3427', n, G + 0.2, { boy: 9 }); B.tas_(n, G + 0.2, { kapali: 1, renk: '#74473a' }); return l; }
/** Çizgi boyunca karışık bitki: koni mazı, küçük çam, altın sarısı dik mazı ve boz yumak çalılar */
export function bitki(B, l, o = {}) { const G = o.ek ?? D.yer; let L = 0; for (let i = 1; i < l.length; i++) L += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); let s = 0.8; const nok = d => { for (let i = 1; i < l.length; i++) { const z = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d <= z) return [ara(l[i - 1][0], l[i][0], d / z), ara(l[i - 1][1], l[i][1], d / z)]; d -= z; } return l.at(-1); }; while (s < L - 0.5) { const p = nok(s), c = B.r(), e = (B.r() - 0.5) * (o.en || 0.9); if (c < 0.3) B.agac(p[0], p[1] + e, 1.6 + B.r() * 1, 'servi', { pay: G + 0.18, renk: B.r() < 0.5 ? '#3f5230' : '#4b5a31' }); else if (c < 0.42) B.agac(p[0], p[1] + e, 2.4 + B.r() * 0.9, 'cam', { pay: G + 0.18 }); else { const r = 0.45 + B.r() * 0.28, q = (B.r() * 4) | 0; yumak(B, p[0], p[1] + e, r * (q < 2 ? 0.92 : 1.1), ['#a07f1c', '#8f7a20', '#5b6154', '#4a5636'][q], G + 0.18, q < 2 ? 1.65 : 0.85); } s += 1.1 + B.r() * 0.7; } }

/** Yere serili ya da duvara yapışık malzemeler: gölgeleri görünmez, gölge haritasına boşuna çizilmesin */
const DUZ = new Set(['os-boya', 'os-otoas', 'os-asfalt', 'os-mavi', 'os-tartan', 'os-tabela', 'os-levha', 'neuParke', 'neuAsfalt', 'cim', 'zemin']);
/** Yapıyı kurar. Taşıt ayrıntıları bölge bölge biriktirilir ve yalnız o bölgenin yakınında çizilir */
export function kurCadde(B, fn) {
  fn(B); const kok = B.bitir(), { kx, kz } = B;
  for (const { T, u: [a, b, c, d] } of B.bolge) { T.ic(() => T.I.bas()); if (a > b) continue; perdele(kok, T.y, (x, y, z) => Math.hypot(Math.max(0, a + kx - x, x - b - kx), Math.max(0, c + kz - z, z - d - kz), Math.max(0, y - 8) * 1.2), ayrinti.hafif ? 22 : 60); }
  for (const g of [kok.userData.kaba, kok.userData.ince]) for (const o of g.children) { const ad = o.material?.name; if (ad === 'sc-led') { o.castShadow = false; o.renderOrder = 6; } else if (ad === 'sc-korkuluk') { o.castShadow = false; o.renderOrder = 5; } else if (DUZ.has(ad)) o.castShadow = false; }
  if (ayrinti.hafif) gizle(kok); return kok;
}
