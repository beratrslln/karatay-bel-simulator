// Hurdalık: şantiyenin arkasındaki sac çitin ardı. Cemal Usta'nın ilk kamyonu (Boncuk), hurda yığınları, eski durak direği ve elde taşınan tek lamba.
// Işığın hepsi o lambadan gelir (alet/lamba-golge.js): eldeyken kahramanla yürür, direğe ya da tentenin demirine asılınca orada kalır. Lamba neredeyse oyuncunun gördüğü de orasıdır.
// Yer: şantiyenin yereli (u sağa, v ileri). Kapının ortası KAPI, kamyonun arkası KAMYON.
import * as THREE from 'three'; import { ordur } from '../arac/isarac.js'; import { yuzeyDegerleri, yuzeyMalzemesi, geometri } from '../arac/boya.js'; import { GURULTU } from '../yuzey/asfalt.js'; import { hareketli } from '../../hareket.js'; import { LambaGolge } from './lamba-golge.js'; import { SIRA } from './sira.js'; import { Anahtar } from './anahtar.js';
const { sin, cos, PI, abs, max, min, hypot } = Math, V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), yum = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

let G = null, SOZ = null;
export const hurdaAglari = () => SOZ ||= ordur('../alet/hurda-agi.js', 6).then(S => { G = {}; for (const [ad, l] of Object.entries(S.esya)) { const q = l[0]; q.kemikli = false; const g = geometri(q); g.computeBoundingSphere(); g.computeBoundingBox(); G[ad] = g; } return G; }).catch(h => { SOZ = null; throw h; });

export const KAPI = [-6.6, -11.0], KAMYON = { u: -2.6, v: -14.2, egri: 0.045 }, DIREK = [-4.95, -13.45], TENTE_ASKI = [-10.22, 2.02, -5.28];
/** Arka kirişteki geri sensörleri (kamyonun yereli). Soldaki dördü lambaya yakındır; sağdaki dördü yedektir, onlar kırılmaz */
export const SENSOR = [-0.91, -1.005, -0.815, -1.10, 0.815, 0.91, 1.005, 1.10].map(x => [x, 1.20, 4.868]);
/** Toplanacaklar ve oyalayanlar: [u, y, v] kapının ortasından, dönüş */
export const PARCA = {
  bahceLamba: { yer: [5.35, 0.165, -1.62], don: [0.10, 0.4, -0.13] }, telefon: { yer: [-2.94, 0.842, -5.27], don: [0, 0.62, 0] }, boru: { yer: [-2.86, 1.13, -3.18], don: [0.10, 0.3, -0.16] },
  far: { yer: [7.42, 0.725, -2.42], don: [0.22, 0.4, 0.1] }, aku: { yer: [5.75, 0.0, -1.30], don: [0, 0.35, 0] }, demlik: { yer: [6.50, 0.515, -2.02], don: [0.06, 0.8, 0.03] } };
/** Çitin önünde duran eski konteyner ve çuvallar (şantiyenin yereli) */
export const KONTEYNER = { u: -9.2, v: -9.55, yon: 0.10 }, CUVAL = [[-10.75, -9.35, 0.4], [-11.35, -9.75, 1.9], [-10.95, -8.75, 3.1]];
const YARD = { renk1: [0.034, 0.062, 0.050], renk2: [0.30, 0.085, 0.018], kirRenk: [0.085, 0.062, 0.042] }, UFAK = { renk1: [0.012, 0.062, 0.028], renk2: [0.42, 0.115, 0.016], kirRenk: [0.12, 0.095, 0.07] };

const tabela = (yazi, alt) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); if (!g?.fillRect) return null; g.fillStyle = '#17405f'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#d9d5c8'; g.lineWidth = 5; g.strokeRect?.(9, 9, 494, 110); g.fillStyle = '#e2ded0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 52px "Arial Narrow", Arial, sans-serif'; g.fillText(yazi, 256, alt ? 50 : 66, 460); if (alt) { g.font = '600 26px "Arial Narrow", Arial, sans-serif'; g.fillText(alt, 256, 96, 440); } let t = 31; const r = () => (t = (t * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { const x = r() * 512, y = r() * 128, k = r() ** 3 * 16, e = min(x, 512 - x, y * 1.6, (128 - y) * 1.6); g.globalAlpha = e < 24 ? 0.9 : 0.4; g.fillStyle = r() > 0.35 ? '#5a3620' : '#7c7a70'; if (e < 30 || r() > 0.7) g.fillRect(x, y, k + 1, k * 0.7 + 1); } g.globalAlpha = 1; const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d; };

const BUYUK = new Set(['cit', 'yigin', 'direk', 'kapi', 'takoz']);
export class Hurdalik {
  /** d: hikâye ya da yönetmen; s: Santiye (yer düzeni ve zemini); E: sokak eşyaları (konteyner, çuval) */
  constructor(d, s, { golge = true } = {}) {
    if (!G) throw new Error('önce hurdaAglari()'); this.d = d; this.s = s; const [x, z] = s.dunya(...KAPI), g = this.grup = new THREE.Group(); g.name = 'hurdalik'; this.y0 = s.zemin(x, z); this.x0 = x; this.z0 = z; this.don = PI / 2 - s.yon; g.position.set(x, this.y0, z); g.rotation.y = this.don; g.updateMatrixWorld(true);
    const u = this.u = yuzeyDegerleri(YARD); u.uKir.value = 0.72; u.uPas.value = 0.78; this.mal = yuzeyMalzemesi(u, { ad: 'santiye' }); const k = this.uU = yuzeyDegerleri(UFAK); k.uKir.value = 0.42; k.uPas.value = 0.42; k.uYuk && (k.uYuk.value = 3); this.malU = yuzeyMalzemesi(k, { ad: 'is-tekil' }); this.l = [];
    // eğim: taban yere uyar, dik duran dik kalır
    const e = 6, h = (a, b) => s.zemin(...s.dunya(KAPI[0] + a, KAPI[1] + b)) - this.y0; this.eu = (h(e, -4) - h(-3, -4)) / (e + 3); this.ev = (h(1, 0) - h(1, -12)) / 12; const yat = this.yat = new THREE.Matrix4().set(1, 0, 0, 0, this.eu, 1, this.ev, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    for (const ad of ['cit', 'yigin']) { const m = this[ad] = this._ag(ad, this.mal, g); m.matrixAutoUpdate = false; m.matrix.copy(yat); }
    const dk = this.direk = this._ag('direk', this.mal, g); this._koy(dk, DIREK[0] - KAPI[0], 0, DIREK[1] - KAPI[1], 0.35, 0.06);
    // kapı kanadı ve asma kilit
    this.kapi = new THREE.Group(); this._koy(this.kapi, -0.78, 0.0, 0.0, 0, 0); g.add(this.kapi); this._ag('kapi', this.mal, this.kapi); this.kapiAci = 0; this.kilit = new THREE.Group(); this._koy(this.kilit, 0.735, 0.955, 0.052, 0, 0); g.add(this.kilit); this._ag('kilit', this.malU, this.kilit); this.kemer = this._ag('kemer', this.malU, this.kilit); this.kemer.position.set(0, 0.020, 0); this.kilitAcik = 0;
    this._zemin(); this._tabelalar(); this._lamba(golge); this.kucuk = {}; for (const [ad, p] of Object.entries(PARCA)) { const m = this.kucuk[ad] = new THREE.Group(); this._ag(ad, this.malU, m); this._koy(m, ...p.yer, 0, 0); m.rotation.set(...p.don); g.add(m); } this.kapakM = this._ag('tapa', this.malU, this.kucuk.boru); this.kapakM.position.y = -0.021; this.gozM = this._ag('goz', this.malU, this.kucuk.bahceLamba); this.gozM.position.y = 0.2268; this.pilM = this._ag('pil', this.malU, this.kucuk.telefon); this.pilM.position.set(-0.0015, 0.0086, 0);
  }
  _ag(ad, mal, ust, golge = true) { const m = new THREE.Mesh(G[ad], mal); m.name = 'hurda-' + ad; m.renderOrder = BUYUK.has(ad) ? SIRA.buyuk : SIRA.ufak; m.castShadow = golge; m.receiveShadow = true; ust?.add(m); this.l.push(m); return m; }
  /** Yeni küçük parça (tornavida, taban, fiş, ölçer…). ust verilmezse hurdalığın grubuna eklenir */
  al(ad, ust = this.grup) { const m = this._ag(ad, this.malU, ust); this.d.isle?.(m); return m; }
  sil(m) { m.removeFromParent(); this.l = this.l.filter(q => q !== m); }
  yukseklik(a, b) { return this.eu * a + this.ev * b; }
  _koy(o, a, y, b, yon = 0, yatik = 0) { o.position.set(a, this.yukseklik(a, b) + y, b); o.rotation.set(0, yon, yatik); return o; }
  /** Kapının ortasından ölçülen yerin dünyadaki karşılığı */
  dunya(a, y, b, o = new THREE.Vector3()) { return o.set(a, this.yukseklik(a, b) + y, b).applyMatrix4(this.grup.matrixWorld); }
  yon(a, y, b, o = new THREE.Vector3()) { return o.set(a, y, b).applyAxisAngle(Y, this.don); }
  _tabelalar() { this.tab = []; const T = (yazi, alt, ust, yer, don, en = 0.62) => { const d = tabela(yazi, alt); if (!d) return; const m = new THREE.Mesh(new THREE.BoxGeometry(en, en / 4, 0.0016), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ map: d, roughness: 0.55, metalness: 0.25 }) : (this.tenek ||= new THREE.MeshStandardMaterial({ color: '#4a4c49', roughness: 0.6, metalness: 0.5 })))); m.name = 'hurda-tabela'; m.position.set(...yer); m.rotation.set(...don); m.castShadow = m.receiveShadow = true; ust.add(m); this.tab.push(m); }; T('Topraklık Cd.', '', this.direk, [0.03, 2.36, 0.0205], [0, 0, 0], 0.47); T('SEDİRLER', 'Durak', this.grup, [-0.55 - 1.62, this.yukseklik(-2.17, 0.03) + 1.32, 0.030], [0, 0, -0.045], 0.66); T('Obruk 62', '', this.grup, [7.9, this.yukseklik(7.9, -1.9) + 0.16, -1.62], [-0.42, 0.25, 0.06], 0.70); }
  // ---- yer: yağlı çamur, pas tozu, kırıntı, iki su birikintisi ----
  _zemin() {
    const s = this.s, u0 = -4.4, u1 = 13.6, v0 = -18.5, v1 = 1.7, nu = 54, nv = 60, P = new Float32Array((nu + 1) * (nv + 1) * 3), I = []; for (let j = 0, c = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = u0 + (u1 - u0) * i / nu, b = v0 + (v1 - v0) * j / nv, [x, z] = s.dunya(KAPI[0] + a, KAPI[1] + b); P[c++] = a; P[c++] = max(s.zemin(x, z) - this.y0, this.yukseklik(a, b) - 0.03) + 0.010; P[c++] = b; } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); m.name = 'hurda-zemin'; m.customProgramCacheKey = () => 'hurda-zemin-1'; m.onBeforeCompile = q => {
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vY = position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vY; uniform mat3 normalMatrix; ${GURULTU}\n float zR, zM; vec2 zE; float yuk(vec2 p) { vec3 t = tas(p * 21.0); return yg(p * 2.1) * 0.055 + yg(p * 9.0) * 0.018 + yg(p * 31.0) * 0.005 + 0.010 * smoothstep(0.05, 0.2, t.y - t.x) * step(0.62, t.z); }`).replace('#include <map_fragment>', /* glsl */`
        vec2 p = vY.xz; float uz = length(vViewPosition), yak = 1.0 - smoothstep(7.0, 22.0, uz), n0 = yg(p * 0.5 + 3.0), n1 = yg(p * 1.9), n2 = yg(p * 7.5), n3 = yg(p * 26.0); vec2 kn = min(p - vec2(${u0.toFixed(1)}, ${v0.toFixed(1)}), vec2(${u1.toFixed(1)}, ${v1.toFixed(1)}) - p); if (min(kn.x, kn.y) - 1.3 * n1 - 0.7 * n0 + 0.5 * (n2 + n3 - 1.0) < 0.1) discard;
        float ic = smoothstep(0.5, -1.2, p.y + 0.5 * n1), yag = ic * smoothstep(0.44, 0.66, n0 * 0.6 + n1 * 0.4), pas = ic * smoothstep(0.50, 0.75, yg(p * 1.1 + 31.0) + 0.2 * (n2 - 0.5));
        vec3 r = mix(vec3(0.092, 0.069, 0.048), vec3(0.142, 0.108, 0.076), n1 * 0.6 + n2 * 0.4) * (0.74 + 0.5 * n3); vec3 t = tas(p * 21.0); float kr = smoothstep(0.05, 0.16, t.y - t.x) * step(0.62, t.z); r = mix(r, vec3(0.150, 0.138, 0.120) * (0.7 + 0.6 * fract(t.z * 9.1)), kr * 0.75);
        r = mix(r, vec3(0.135, 0.058, 0.026) * (0.6 + 0.8 * n2), pas * 0.65); r = mix(r, vec3(0.022, 0.018, 0.015), yag * 0.72);
        float s1 = length((p - vec2(1.35, -2.35)) * vec2(0.75, 1.25)) - 0.62 - 0.34 * n1, s2 = length((p - vec2(-0.4, -7.2)) * vec2(1.0, 0.6)) - 0.8 - 0.4 * n1, su = smoothstep(0.03, -0.05, min(s1, s2) + 0.10 * n2), nem = smoothstep(0.35, 0.0, min(s1, s2)); r *= mix(1.0, 0.45, nem); r = mix(r, vec3(0.020, 0.017, 0.014), su * 0.85);
        // tel tel sızan yağın gökkuşağı değil, pas rengi zarı
        r *= 0.82 + 0.34 * yg(p * 170.0) * yak; diffuseColor.rgb = r; zR = mix(mix(0.96, 0.42, yag), 0.05, su); zR = mix(zR, min(zR, 0.5), nem * 0.7); zM = 0.0; { float e = 0.016; vec2 a = vec2(e, 0.0); float h0 = yuk(p), hx = yuk(p + a), hz = yuk(p + a.yx); zE = vec2(hx - h0, hz - h0) / e * (1.0 - su) * (0.25 + 0.75 * yak); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = zR;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal - normalMatrix * vec3(zE.x, 0.0, zE.y));'); }; const o = this.toprak = new THREE.Mesh(g, m); o.name = 'hurda-zemin'; o.receiveShadow = true; o.castShadow = false; o.renderOrder = 1; this.grup.add(o);
  }
  // ---- lamba ----
  _lamba(golge) { const g = this.lamba = new THREE.Group(); this._ag('seyyar', this.malU, g, false); const a = this.ampul = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 20, 14).scale(1, 1.35, 1), new THREE.MeshBasicMaterial({ color: '#000' })); a.position.y = 0.162; a.castShadow = false; g.add(a); this.lyer = new THREE.Vector3(); this.guc = 0; this.hedefGuc = 0; this.lt = 0; this.golgeVar = golge; this.lambaSerbest = true; this.salin = 0; this.d.grup.add(g); this.d.isle?.(g); this.lambaAs(TENTE_ASKI, true); }
  /** Kancaya asar: yer şantiyenin yerelidir [u, y, v]. Lamba kancadan sarkar, biraz sallanır */
  lambaAs(k, sant = true) { this.elde = false; const [x, z] = sant ? this.s.dunya(k[0], k[2]) : [k[0], k[2]]; this.aski = new THREE.Vector3(x, this.s.y0 + k[1], z); this.salin = 0.16; return this; }
  /** Direğin kancası */
  direkAski() { const p = V.set(0.024, 2.02, 0.152).applyMatrix4(this.direk.matrixWorld); this.elde = false; this.aski = p.clone(); this.salin = 0.2; return this; }
  yak(v = 1, hemen = false) { this.hedefGuc = v; if (hemen) this.guc = v; return this; }
  /** Eldeki lamba: yer sapın ortası, yon: tepenin baktığı yön */
  lambaElde(yer, ust) { this.elde = true; this.lamba.position.copy(yer); this.lamba.quaternion.setFromUnitVectors(Y, V2.copy(ust).normalize()); return this; }
  _isik(dt) {
    const g = this.lamba; this.lt += dt; if (!this.elde && this.aski) { this.salin *= Math.exp(-dt * 0.55); const a = this.salin * sin(this.lt * 5.1), b = this.salin * 0.6 * sin(this.lt * 4.7 + 1); g.rotation.set(a, 0.4, b); g.position.copy(this.aski).add(V.set(0, -0.299, 0).applyEuler(g.rotation)); }
    const n = this.guc += (this.hedefGuc - this.guc) * min(1, dt * 9), t = this.lt, kirp = 1 - 0.035 * abs(sin(t * 21.7) * sin(t * 7.3)) - (sin(t * 0.83) > 0.985 ? 0.12 * abs(sin(t * 47)) : 0), c = n * kirp; this.ampul.material.color.setRGB(9.0 * c, 6.6 * c, 3.9 * c); if (n < 0.005) { this.ampul.material.color.setRGB(0.16, 0.15, 0.13); } g.updateMatrixWorld(true); this.ampul.getWorldPosition(this.lyer); (this.d.yonet || this.d).lambaKoy?.(this.lyer.x, this.lyer.y, this.lyer.z, c * this.parlak); if (this.golgeVar) { if (!this.golge) this.golge = new LambaGolge(this.d.gok); if (n > 0.01) this.golge.koy(this.lyer.x, this.lyer.y, this.lyer.z, 0.94); }
  }
  /** Lambanın gücü: elde 0.62, askıda 0.95 (yakın çekimde sahne kısar) */
  parlak = 0.85;
  // ---- kamyon ----
  /** a: IsAraci 'cop'. Boyası solar, sol arka tekeri yoktur, takozların üstündedir */
  kamyon(a) {
    const [x, z] = this.s.dunya(KAMYON.u, KAMYON.v), b = this.don + KAMYON.egri, g = a.grup; this.arac = a; this.eskiA = { kir: a.u.uKir.value, pas: a.u.uPas.value, r1: a.u.uRenk1.value.clone(), r2: a.u.uRenk2.value.clone(), sus: a.sus, t: a.tekerler.map(t => t.scale.x) }; const ax = x - sin(b) * 4.985, az = z - cos(b) * 4.985; g.position.set(ax, this.s.zemin(ax, az) - 0.012, az); g.rotation.set(-this.ev, b, this.eu + 0.012, 'YXZ'); a.sus = true; a.isik({}); a.kir(1, 0.95); a.u.uRenk1.value.multiplyScalar(0.42).lerp(new THREE.Vector3(0.10, 0.075, 0.05), 0.32); a.u.uRenk2.value.multiplyScalar(0.38).lerp(new THREE.Vector3(0.09, 0.07, 0.05), 0.30); this._teker(); g.updateMatrixWorld(true); this.takoz = this._ag('takoz', this.mal, g); this.takoz.name = 'hurda-takoz'; this.d.isle?.(this.takoz);
    // geri sensörleri: gövdesi, bileziği, tırnakları
    this.sensor = SENSOR.map((p, i) => { const q = new THREE.Group(); q.position.set(...p); q.rotation.set(0, 0, 0.3 * sin(i * 7)); g.add(q); const s = { no: i, grup: q, govde: this._ag('sensor', this.malU, q), bil: this._ag('bilezik', this.malU, q), tir: [], camur: null }; if (i === 1) { s.camur = this._ag('camur', this.malU, q); s.camur.position.z = 0.0035; s.camur.scale.set(1.02, 1.02, 1.0); } this.d.isle?.(q); return s; }); a.zorla = true; return this;
  }
  /** Araç teker kemiklerini kendi kurar: eksik teker her karede yeniden söküktür */
  _teker() { const t = this.arac?.tekerler; if (!t) return; let k = null, en = 1e9; for (const q of t) { const f = q.position.x - q.position.z * 0.4; if (f < en) { en = f; k = q; } } this.eksik = k; k.scale.setScalar(0.0001); }
  /** Sensörün tırnakları: açılar kamyonun arkasından bakınca (0 sağ, + yukarı) */
  tirnakKur(i, l) { const s = this.sensor[i]; for (const t of s.tir) if (t) { t.removeFromParent(); } const o = s.grup.rotation.z; s.tir = l.map(a => { if (a === null) return null; const h = new THREE.Group(), m = this._ag('tirnak', this.malU, h); h.position.set(cos(a - o) * 0.0186, sin(a - o) * 0.0186, 0.0018); h.rotation.set(0, 0, a - o); h.userData.a = a; this.d.isle?.(m); s.grup.add(h); h.m = m; return h; }); return s; }
  /** Tırnağın kalkması: 0 yatık … 1 dimdik */
  tirnakKalk(i, k, v) { const h = this.sensor[i].tir[k]; if (h) h.m.rotation.y = -v * 1.25; }
  /** Kamyonun yerelindeki nokta ve yön */
  kamyonDan(x, y, z, o = new THREE.Vector3()) { return o.set(x, y, z).applyMatrix4(this.arac.grup.matrixWorld); }
  kamyonYon(x, y, z, o = new THREE.Vector3()) { return o.set(x, y, z).transformDirection(this.arac.grup.matrixWorld); }
  // ---- kapı ----
  kapiKoy(a) { this.kapiAci = a; this.kapi.rotation.y = a; return this; }
  kilitKoy(v) { this.kilitAcik = v; this.kemer.position.y = 0.020 + 0.0085 * min(1, v * 2); this.kemer.rotation.y = max(0, v - 0.5) * 2 * 1.9; return this; }
  kilitGor(v) { this.kilit.visible = v; return this; }
  /** Kilidin deliği (dünya) ve dışa bakan yön */
  delik(o = new THREE.Vector3()) { return o.set(0, -0.006, 0.0112).applyMatrix4(this.kilit.matrixWorld); }
  /** Yürürken içinden geçilmeyecek yerler (hikaye.js engel biçimi) */
  engeller() {
    const l = [[-2.23, -0.02, 1.42, 0.07], [6.7, -0.02, 5.9, 0.07], [-2.72, -2.05, 0.50, 0.50], [-2.95, -3.25, 0.36, 0.36], [-2.45, -4.35, 0.48, 0.34], [-3.0, -5.35, 0.36, 0.34], [6.05, -2.3, 0.62, 0.42], [7.5, -2.5, 0.40, 0.36], [8.6, -2.1, 0.45, 0.25], [9.6, -2.6, 0.6, 0.5], [DIREK[0] - KAPI[0], DIREK[1] - KAPI[1], 0.40, 0.40], [-3.62, -3.2, 0.08, 3.2], [12.62, -3.2, 0.08, 3.2], [7.4, -4.9, 1.3, 0.8]], yap = (a, b, p, r, don = 0) => { this.dunya(a, 0, b, V); const c = cos(this.don + don), s = sin(this.don + don); return { x: V.x, z: V.z, a: p, b: r, cs: c, sn: s, h: V.y + 1.7, y0: V.y - 0.4 }; }; const k = this.kapiAci, o = l.map(q => yap(...q)); o.push(yap(-0.78 + cos(k) * 0.78, -sin(k) * 0.78, 0.78, 0.05, k)); if (this.arac) o.push(...this.d.aracKutu(this.arac)); return o;
  }
  /** Lambayı ve eksik tekeri günceller. Her karede, araçlardan sonra */
  adim(dt) { this._isik(dt); if (this.eksik) this.eksik.scale.setScalar(0.0001); }
  /** Kahramanın elindeki lamba: sol elini kaldırır, lamba onun önünü aydınlatır */
  eldeTasi(d) { const i = d.isci, b = i.bas, s = sin(b), c = cos(b), y = i.y; const sal = 0.012 * sin((this.lt || 0) * 6.2) * (i.simdi.ad === 'yuru' ? 1 : 0.25); V.set(i.x + s * 0.27 - c * 0.21, y + 1.10 + sal, i.z - c * 0.27 - s * 0.21); V2.set(s * 0.22 - c * 0.10, 1, -c * 0.22 - s * 0.10); /* dirsek gövdenin yanında kırık, lamba göğsün önünde */ this.lambaElde(V, V2); i.elHedef('sol', V, { avuc: AV.set(c * 0.9 + s * 0.3, 0, s * 0.9 - c * 0.3), boru: V2.clone().normalize(), sik: 0.86, r: 0.0185 }); return this; }
  boz() {
    this.golge?.birak(); (this.d.yonet || this.d).lambaKoy?.(0, 0, 0, 0); this.lamba.removeFromParent(); this.grup.removeFromParent(); this.toprak.geometry.dispose(); this.toprak.material.dispose(); this.ampul.geometry.dispose(); this.ampul.material.dispose(); for (const m of this.tab) { m.geometry.dispose(); m.material[4].map?.dispose(); m.material[4].dispose(); m.removeFromParent(); } this.tenek?.dispose(); this.anahtar?.boz(); for (const m of this.l) m.removeFromParent(); this.l = [];
    if (this.arac) { const a = this.arac, e = this.eskiA; for (const s of this.sensor) s.grup.removeFromParent(); a.u.uKir.value = e.kir; a.u.uPas.value = e.pas; a.u.uRenk1.value.copy(e.r1); a.u.uRenk2.value.copy(e.r2); a.sus = false; a.zorla = null; a.tekerler.forEach((t, i) => t.scale.setScalar(e.t[i])); a.grup.rotation.set(0, 0, 0); a.grup.visible = false; this.arac = this.eksik = null; } this.mal.dispose(); this.malU.dispose();
  }
}
const Y = new THREE.Vector3(0, 1, 0), AV = new THREE.Vector3(); void hareketli; void Anahtar; void Q; void M; void hypot; void yum;
