// Lokanta içinin geometri tezgâhı: kutu, levha, silindir, resim; köşe başına üç ışık kanalı (lamba, gün, ateş) hesaplanıp köşeye yazılır, çizerken ışık hesabı yapılmaz.
// Yerel eksen: u içeri bakınca sağa, y yukarı (0 = döşeme), v içeri. Çizim ekseni: x = u · ayna, z = -v.
import * as THREE from 'three'; import { GOZ, KATLAR, KATNO, SIRA } from './firin-doku.js';
const { PI, abs, exp, hypot, max, min, round, sqrt, sin, cos } = Math, renkler = new Map(), C = new THREE.Color();
const renk = r => { let v = renkler.get(r); if (!v) { C.set(r); renkler.set(r, v = [C.r, C.g, C.b]); } return v; };
export const ISIK_EN = 4;   // köşeye yazılabilen en büyük ışık (karekökü saklanır)
export const LAMBA = v => [v, 0, 0];

export class Orgu {
  /** isikla(p, n): [lamba, gün, ateş]; verilmezse eşya: sabit ışık, yüzün yönüne göre hafif gölge */
  constructor({ ayna = 1, isikla = null, sabit = [0.62, 0.12, 0.1] } = {}) { Object.assign(this, { ayna, isikla, sabit, P: [], U: [], K: [], R: [], I: [], N: [], X: [], m: null, zor: null }); }
  /** İçindeki her şey (u, y, v)'ye taşınır ve düşey eksende döner (a: v'den u'ya doğru, radyan) */
  at(u, y, v, a, fn) { const e = this.m, c = cos(a), s = sin(a), f = p => { const q = [u + p[0] * c + p[2] * s, y + p[1], v - p[0] * s + p[2] * c]; return e ? e.f(q) : q; }, g = n => { const q = [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c]; return e ? e.g(q) : q; }; this.m = { f, g }; try { fn(); } finally { this.m = e; } return this; }
  /** Serbest dönüşüm: f köşeyi, g yönü çevirir */
  cevir(f, g, fn) { const e = this.m; this.m = { f: p => e ? e.f(f(p)) : f(p), g: n => e ? e.g(g(n)) : g(n) }; try { fn(); } finally { this.m = e; } return this; }
  /** Işığı elle ver: [lamba, gün, ateş] */
  parlak(l, fn) { const e = this.zor; this.zor = l; try { fn(); } finally { this.zor = e; } return this; }
  _kose(p, n, s, t, k, r) {
    const q = this.m ? this.m.f(p) : p, y = this.m ? this.m.g(n) : n, l = this.zor || (this.isikla ? this.isikla(q, y) : this.sabit.map((v, i) => i < 2 ? v * (0.62 + 0.3 * y[1] + 0.14 * abs(y[0])) : v)), kod = v => round(sqrt(min(1, max(0, v / ISIK_EN))) * 255); this.P.push(q[0] * this.ayna, q[1], -q[2]); this.N.push(round(y[0] * this.ayna * 127), round(y[1] * 127), round(-y[2] * 127)); this.U.push(s, t); this.K.push(k); this.R.push(kod(r[0] * ISIK_EN), kod(r[1] * ISIK_EN), kod(r[2] * ISIK_EN)); this.I.push(kod(l[0]), kod(l[1]), kod(l[2])); return this.K.length - 1;
  }
  _uc(a, b, c, yon) { const P = this.P, N = this.N, k = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], A = k(a), B = k(b), D = k(c), e = B.map((v, i) => v - A[i]), f = D.map((v, i) => v - A[i]), t = (e[1] * f[2] - e[2] * f[1]) * N[a * 3] + (e[2] * f[0] - e[0] * f[2]) * N[a * 3 + 1] + (e[0] * f[1] - e[1] * f[0]) * N[a * 3 + 2]; if (t >= 0) this.X.push(a, b, c); else this.X.push(a, c, b); }
  /** Dört köşe, elle doku yeri: U [[s, t] × 4] */
  dort(a, b, c, d, n, k, r = '#ffffff', U = [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = renk(r), kn = KATNO[k], i = [a, b, c, d].map((p, j) => this._kose(p, Array.isArray(n[0]) ? n[j] : n, U[j][0], U[j][1], kn, q)); this._uc(i[0], i[1], i[2]); this._uc(i[0], i[2], i[3]); return this; }
  /** Levha: o köşesinden a ve b kenarları; ışık için na × nb göze bölünür, doku metreyle döşenir. kay: dokunun başlangıcı [s, t] (m); don: dokuyu çeyrek çevir */
  yuz(o, a, b, n, k, r, { bol = 0.45, kay = [0, 0], don = 0, M = KATLAR[k] || 1 } = {}) {
    const La = hypot(...a), Lb = hypot(...b), na = max(1, round(La / bol)), nb = max(1, round(Lb / bol)), q = renk(r), kn = KATNO[k], ix = []; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const s = i / na, t = j / nb, S = (kay[0] + La * s) / M, T = (kay[1] + Lb * t) / M; ix.push(this._kose(o.map((v, e) => v + a[e] * s + b[e] * t), n, don ? T : S, don ? S : T, kn, q)); }
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const p = j * (na + 1) + i; this._uc(ix[p], ix[p + 1], ix[p + na + 2]); this._uc(ix[p], ix[p + na + 2], ix[p + na + 1]); } return this;
  }
  /** Kutu. yok: çizilmeyecek yüzler ('usa' gibi: u ust, a alt, o ön (v0), g arka (v1), l sol, r sağ) */
  kutu(u0, u1, y0, y1, v0, v1, k, r, { yok = 'a', bol = 0.6, don = 0, M, ust } = {}) {
    const a = u1 - u0, h = y1 - y0, d = v1 - v0, o = { bol, don, M, kay: [u0, y0] }, var_ = c => !yok.includes(c); if (var_('o')) this.yuz([u0, y0, v0], [a, 0, 0], [0, h, 0], [0, 0, -1], k, r, o); if (var_('g')) this.yuz([u0, y0, v1], [a, 0, 0], [0, h, 0], [0, 0, 1], k, r, o); if (var_('l')) this.yuz([u0, y0, v0], [0, 0, d], [0, h, 0], [-1, 0, 0], k, r, { ...o, kay: [v0, y0] }); if (var_('r')) this.yuz([u1, y0, v0], [0, 0, d], [0, h, 0], [1, 0, 0], k, r, { ...o, kay: [v0, y0] });
    if (var_('u')) this.yuz([u0, y1, v0], [a, 0, 0], [0, 0, d], [0, 1, 0], ust?.[0] || k, ust?.[1] || r, { ...o, kay: [u0, v0], M: ust ? undefined : M }); if (var_('a')) this.yuz([u0, y0, v0], [a, 0, 0], [0, 0, d], [0, -1, 0], k, r, { ...o, kay: [u0, v0] }); return this;
  }
  /** Düşey silindir ya da koni; kapak: 'ua' */
  silindir(u, v, y0, y1, r0, r1, k, r, { n = 8, kapak = 'u', ic = false, M = KATLAR[k] || 1 } = {}) {
    const q = renk(r), kn = KATNO[k], e = (r0 - r1) / (y1 - y0 || 1), L = hypot(1, e), H = [], y = ic ? -1 : 1, cev = 2 * PI * max(r0, r1) / M; for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, c = cos(a), s = sin(a), N = [c / L * y, e / L * y, s / L * y]; H.push([this._kose([u + c * r0, y0, v + s * r0], N, i / n * cev, y0 / M, kn, q), this._kose([u + c * r1, y1, v + s * r1], N, i / n * cev, y1 / M, kn, q)]); } for (let i = 0; i < n; i++) { this._uc(H[i][0], H[i + 1][0], H[i + 1][1]); this._uc(H[i][0], H[i + 1][1], H[i][1]); }
    for (const [h, R, s] of [[y1, r1, 1], [y0, r0, -1]]) if (kapak.includes(s > 0 ? 'u' : 'a') && R > 0.001) this.disk(u, h, v, R, s, k, r, n); return this;
  }
  /** Yatay daire. goz: atlastaki resim */
  disk(u, y, v, R, s, k, r, n = 10, goz = null) { const q = renk(r), kn = KATNO[k], g = goz && uv(goz), M = KATLAR[k] || 1, N = [0, s, 0], T = (a, b) => g ? [g[0] + (g[2] - g[0]) * (a / 2 + 0.5), g[1] + (g[3] - g[1]) * (b / 2 + 0.5)] : [(u + a * R) / M, (v + b * R) / M], o = this._kose([u, y, v], N, ...T(0, 0), kn, q), l = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, c = cos(a), z = sin(a); l.push(this._kose([u + c * R, y, v + z * R], N, ...T(c, z), kn, q)); } for (let i = 0; i < n; i++) this._uc(o, l[i], l[(i + 1) % n]); return this; }
  /** İki nokta arasında dört köşe çubuk */
  cubuk(a, b, r, k, c) { const d = b.map((v, i) => v - a[i]), L = hypot(...d) || 1, t = d.map(v => v / L), s0 = abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], n = v => { const l = hypot(...v); return v.map(z => z / l); }, s = n(x(t, s0)), u = x(s, t), K = (p, i, j) => p.map((v, e) => v + s[e] * r * i + u[e] * r * j), M = KATLAR[k] || 1, U = [[0, 0], [0, r * 2 / M], [L / M, r * 2 / M], [L / M, 0]]; for (const [i0, j0, i1, j1, m] of [[-1, -1, 1, -1, u.map(v => -v)], [1, -1, 1, 1, s], [1, 1, -1, 1, u], [-1, 1, -1, -1, s.map(v => -v)]]) this.dort(K(a, i0, j0), K(a, i1, j1), K(b, i1, j1), K(b, i0, j0), m, k, c, U); return this; }
  /** Atlastan resim: o sol alt köşe, a sağa, b yukarı */
  resim(goz, o, a, b, n, r = '#ffffff', k = GOZ_KAT[goz] || 'levha') { let g = uv(goz); const p = (s, t) => o.map((v, i) => v + a[i] * s + b[i] * t), [A, B, D] = [a, b, n].map(z => { const q = this.m ? this.m.g(z) : z; return [q[0] * this.ayna, q[1], -q[2]]; }); if (A[0] * (B[1] * D[2] - B[2] * D[1]) + A[1] * (B[2] * D[0] - B[0] * D[2]) + A[2] * (B[0] * D[1] - B[1] * D[0]) < 0) g = [g[2], g[1], g[0], g[3]]; /* yazı, aynalanan düzende de düz okunur */ return this.dort(p(0, 0), p(1, 0), p(1, 1), p(0, 1), n, k, r, [[g[0], g[1]], [g[2], g[1]], [g[2], g[3]], [g[0], g[3]]]); }
  get ucgen() { return this.X.length / 3; }
  geo() {
    const g = new THREE.BufferGeometry(), n = this.K.length; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(this.U), 2)); const kr = new Uint8Array(n * 4), is = new Uint8Array(n * 4), no = new Int8Array(n * 4); for (let i = 0; i < n; i++) { for (let e = 0; e < 3; e++) { kr[i * 4 + e] = this.R[i * 3 + e]; is[i * 4 + e] = this.I[i * 3 + e]; no[i * 4 + e] = this.N[i * 3 + e]; } kr[i * 4 + 3] = this.K[i]; }
    g.setAttribute('aRenk', new THREE.BufferAttribute(kr, 4, true)); g.setAttribute('aIsik', new THREE.BufferAttribute(is, 4, true)); g.setAttribute('aYon', new THREE.BufferAttribute(no, 4, true)); g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.X) : new Uint32Array(this.X), 1)); g.computeBoundingSphere(); return g;
  }
}
const YEMEKLER = new Set(['etli', 'peynirli', 'bicak', 'mevlana', 'salata', 'kozbiber', 'limon', 'ayran', 'kiyma', 'hamur', 'yesil', 'ham']), GOZ_KAT = Object.fromEntries(Object.keys(GOZ).map(k => [k, YEMEKLER.has(k) ? 'yemek' : 'levha']));
export const uv = k => { const [a, b, c, d] = GOZ[k], p = 0.9; return [(a + p) / 512, 1 - (d - p) / 512, (c - p) / 512, 1 - (b + p) / 512]; };

/** Bütün iç mekânın malzemesi. u: { doku, lamba, gun, ates } ortak değerler */
export function icMalzeme(u, hafif = false) {
  const m = new THREE.MeshBasicMaterial(); m.name = 'firin-ic'; const PAR = { cini: 0.5, fayans: 0.55, mermer: 0.45, karo: 0.4, mozaik: 0.4, parke: 0.24, celik: 0.5, ahsap: 0.16 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { fDoku: u.doku, fLamba: u.lamba, fGun: u.gun, fAtes: u.ates }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUv; attribute vec4 aRenk, aIsik, aYon; varying vec3 vFu, vFr, vFi, vFn, vFk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFu = vec3(aUv, floor(aRenk.w * 255.0 + 0.5)); vFr = aRenk.xyz; vFi = aIsik.xyz; vFn = mat3(modelMatrix) * aYon.xyz; vFk = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform mediump sampler2DArray fDoku; uniform vec3 fLamba, fGun, fAtes; varying vec3 vFu, vFr, vFi, vFn, vFk;').replace('#include <map_fragment>', /* glsl */`
      { float kt = floor(vFu.z + 0.5); vec4 dk = texture(fDoku, vec3(vFu.xy, kt)); if (dk.a < 0.5) discard; vec3 q = vFi * vFi * ${ISIK_EN.toFixed(1)}, ik = fLamba * q.x + fGun * q.y + fAtes * q.z; diffuseColor.rgb = dk.rgb * vFr * vFr * ik;
      ${hafif ? '' : `float pr = ${SIRA.map((a, i) => PAR[a] ? `kt == ${i}.0 ? ${PAR[a].toFixed(2)} : ` : '').join('')}0.0; if (pr > 0.0) { vec3 v = normalize(vFk), n = normalize(vFn); float f = pow(1.0 - clamp(abs(dot(v, n)), 0.0, 1.0), 4.0); diffuseColor.rgb += (fLamba * 0.34 + fGun * q.y * 1.6 + fAtes * q.z) * f * pr * (0.55 + 0.9 * dk.g); }`} }`);
  }; m.customProgramCacheKey = () => 'firin-ic' + (hafif ? 'h' : ''); return m;
}
