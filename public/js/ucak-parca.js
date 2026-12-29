// Yolcu ve eğitim uçağının ortak parçaları: gövde kesiti, kanat örgüsü, doku adaları, malzemeler, ışıklar, kemikler. NF-5 kendi dosyasındadır (jet.js).
// Çizim koordinatı jet.js ile aynıdır: s = burun ucundan geriye metre, h = yerden yükseklik (takım açıkken), x = sağ.
import * as THREE from 'three';
import { Orgu, egri } from './jet.js';
import { evren } from './atmosfer.js';

export { Orgu, egri, THREE };
export const PI = Math.PI, sikis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), kar = (a, b, t) => a + (b - a) * t;
/** Çizim yerinden model yerine; başlangıç ağırlık merkezidir */
export const yerci = (S0, H0) => (x, h, s) => new THREE.Vector3(x, h - H0, s - S0);

// ================= GÖVDE KESİTİ =================
// k: { w yarım en, T üst, M en geniş yer, B alt, nu, nl yuvarlaklık (2 = elips) }; t: 0 üst orta, 0,5 yan, 1 alt orta
export function nokta(k, t) {
  if (t <= 0.5) { const a = t * PI; return [k.w * Math.pow(Math.sin(a), 2 / k.nu), k.M + (k.T - k.M) * Math.pow(Math.max(0, Math.cos(a)), 2 / k.nu)]; }
  const a = (t - 0.5) * PI; return [k.w * Math.pow(Math.max(0, Math.cos(a)), 2 / k.nl), k.M - (k.M - k.B) * Math.pow(Math.sin(a), 2 / k.nl)];
}
const tablo = (k, n) => k.tab ||= Array.from({ length: n + 1 }, (_, j) => nokta(k, j / n));
/** Yandan bakışta yükseklikten t; ağın köşelerine göre, çizgi ve yazı kaymasın */
export function tYuk(k, h, n) { const T = tablo(k, n); if (h >= T[0][1]) return 0; for (let j = 0; j < n; j++) if (h >= T[j + 1][1]) return (j + (T[j][1] - h) / Math.max(1e-6, T[j][1] - T[j + 1][1])) / n; return 1; }
/** Alttan ya da üstten bakışta x'ten t */
export function tEn(k, x, n, ust = false) { const T = tablo(k, n); if (ust) { for (let j = 0; j < n / 2; j++) if (x <= T[j + 1][0]) return (j + Math.max(0, x - T[j][0]) / Math.max(1e-6, T[j + 1][0] - T[j][0])) / n; return 0.5; } for (let j = n; j > n / 2; j--) if (x <= T[j - 1][0]) return (j - Math.max(0, x - T[j][0]) / Math.max(1e-6, T[j - 1][0] - T[j][0])) / n; return 0.5; }

/** Doku üstünde bir parçanın yeri. ters: sağ yan (burun sağda, yazı düz okunsun diye) */
export class Ada {
  constructor(D, x, y, g, y2, sa, sb, ba = 0, bb = 1, ters = false) { Object.assign(this, { D, x, y, g, y2, sa, sb, ba, bb, ters }); }
  px(s, t) { const u = (s - this.sa) / (this.sb - this.sa), v = (t - this.ba) / (this.bb - this.ba); return [this.x + (this.ters ? 1 - u : u) * this.g, this.y + v * this.y2]; }
  uv(s, t) { const p = this.px(s, t); return [p[0] / this.D, 1 - p[1] / this.D]; }
  kirp(g, fn, pay = 3) { g.save(); g.beginPath(); g.rect(this.x - pay, this.y - pay, this.g + pay * 2, this.y2 + pay * 2); g.clip(); fn(); g.restore(); }
}

// ================= KANAT =================
/** Kanat kesiti: kalınlığın veter boyunca dağılımı (en kalın yerde 1) */
export const KALIN = egri([[0, 0], [0.004, 0.13], [0.0125, 0.26], [0.03, 0.42], [0.06, 0.6], [0.12, 0.8], [0.2, 0.93], [0.32, 1], [0.45, 0.96], [0.6, 0.78], [0.75, 0.52], [0.88, 0.26], [1, 0.03]]);
/**
 * Kanat, kuyruk ya da hareketli yüzey parçası.
 * W: { yer(u): hücum kenarı [x, h, s], kiris(u), kalin(u), yon(u): kalınlık yönü [x, h], kambur }, u: açıklık boyunca
 * us: açıklık durakları; cs: 0..1 parçanın boyundaki duraklar; a(u), b(u): parçanın veterdeki başı ve sonu
 * uv(u, c, ust): doku; yan: 1 sağ, -1 sol (sağ taraf tanımlanır, sol aynalanır)
 */
export function kanat(o, V3, W, { yan = 1, us, cs, a = () => 0, b = () => 1, uv, onKapak = null, arkaKapak = null, uc = null, dikey = false }) {
  const n = W.kambur || 0, yer = (u, q, e) => { const p = W.yer(u), k = W.kiris(u), d = W.yon ? W.yon(u) : [0, 1], c = kar(a(u), b(u), q), z = e * KALIN(c) * W.kalin(u) * 0.5 + n * k * 4 * c * (1 - c); return V3(yan * (p[0] + d[0] * z), p[1] + d[1] * z, p[2] + c * k); };
  const C = (i, j) => kar(a(us[j]), b(us[j]), cs[i]), G = e => cs.map(q => us.map(u => yer(u, q, e))), sag = dikey ? false : yan > 0;
  o.izgara(G(1), { uv: (i, j) => uv(us[j], C(i, j), true), ters: !sag }); o.izgara(G(-1), { uv: (i, j) => uv(us[j], C(i, j), false), ters: sag });
  const kapak = (q, renk, ters) => o.izgara([us.map(u => yer(u, q, 1)), us.map(u => yer(u, q, -1))], { uv: () => renk, ters });
  if (onKapak) kapak(0, onKapak, sag); if (arkaKapak) kapak(1, arkaKapak, !sag);
  if (uc) for (const j of [0, us.length - 1]) o.izgara([cs.map(q => yer(us[j], q, 1)), cs.map(q => yer(us[j], q, -1))], { uv: () => uc, ters: j === 0 ? !sag : sag });
}
/** Dikey yüzeyde u yükseklik, kalınlık yönü x'tir: üst (e = 1) sağa bakar */
export const dikeyKanat = (on, kiris, kalin) => ({ yer: h => [0, h, on(h)], kiris, kalin, yon: () => [1, 0] });

/** Noktalardan geçen yumuşak boru: esnek hortum, damla biçimli kaporta. l: [x, h, s, r, (yükseklik yarıçapı)] */
export function damla(o, V3, l, n, uv, { ters = false } = {}) {
  o.izgara(l.map(([x, h, s, r, ry = r]) => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return V3(x + Math.sin(t) * r, h + Math.cos(t) * ry, s); })), { uv: typeof uv === 'function' ? uv : () => uv, kapali: true, ters });
}
/** İki ucu yuvarlak silindir (kol, gövde, hortum) */
export function kapsul(o, a, b, ra, rb, n, uv) {
  const y = new THREE.Vector3().subVectors(b, a), e = y.clone().normalize(), s = Math.abs(e.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), p = new THREE.Vector3().crossVectors(e, s).normalize(), w = new THREE.Vector3().crossVectors(e, p), P = [];
  for (const [t, r] of [[-1, 0.02], [-0.7, 0.72], [0, 1]]) P.push([a.clone().addScaledVector(e, t * ra), ra * r]); for (const [t, r] of [[0, 1], [0.7, 0.72], [1, 0.02]]) P.push([b.clone().addScaledVector(e, t * rb), rb * r]);
  o.izgara(P.map(([m, r]) => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return m.clone().addScaledVector(p, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); })), { uv: () => uv, kapali: true, ters: true });
}
/** İnce bıçak (anten, dümen altı): kök ve uç veterleri */
export function bicak(o, V3, x, s, h0, h1, k0, k1, kay, uv, w = 0.014, yatik = 0) {
  const P = [0, 0.25, 0.7, 1].map((c, i) => { const z = [0.1, 1, 0.8, 0.1][i] * w; return [[x + z, h0, s + c * k0], [x + yatik + z * 0.6, h1, s + kay + c * k1]].map(q => V3(...q)); }), N = [0, 0.25, 0.7, 1].map((c, i) => { const z = -[0.1, 1, 0.8, 0.1][i] * w; return [[x + z, h0, s + c * k0], [x + yatik + z * 0.6, h1, s + kay + c * k1]].map(q => V3(...q)); }), yuk = h1 > h0;
  o.izgara(P, { uv: () => uv, ters: yuk }); o.izgara(N, { uv: () => uv, ters: !yuk }); o.izgara([P.map(q => q[1]), N.map(q => q[1])], { uv: () => uv, ters: !yuk });
}
/** Teker: x ekseninde döner. R yarıçap, w en, d: jant deliği rengi */
export function teker(o, m, R, w, { lastik, jant, koyu, n = 24, delik = 8 }) {
  const eski = o.M; o.M = new THREE.Matrix4().makeTranslation(m.x, m.y, m.z).multiply(new THREE.Matrix4().makeRotationY(PI / 2)); const z = new THREE.Vector3();
  o.donel(z, [[-w * 0.44, R * 0.6], [-w / 2, R * 0.72], [-w / 2, R * 0.86], [-w * 0.42, R * 0.945], [-w * 0.26, R * 0.99], [-w * 0.09, R], [w * 0.09, R], [w * 0.26, R * 0.99], [w * 0.42, R * 0.945], [w / 2, R * 0.86], [w / 2, R * 0.72], [w * 0.44, R * 0.6]], n, lastik);
  const m2 = delik * 2; for (const e of [-1, 1]) { const P = [[0.5, 0.61], [0.47, 0.57], [0.3, 0.52], [0.22, 0.34], [0.34, 0.2], [0.34, 0.004]].map(([q, r]) => [q * w * e, r * R]); if (e < 0) P.reverse(); o.donel(z, P, m2, (i, j, bl) => bl === 'd' ? koyu : jant, { bolge: (i, j) => i === 2 && j % 2 ? 'd' : 'j' }); }
  o.M = eski;
}

// ================= MALZEME =================
/** Gövde: renk dokusu ile yüzey dokusu (R gece ışığı, G pürüz, B metal) */
export function govdeMalzeme(ad, renk, yuzey, { isik = 2.2 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: renk, roughnessMap: yuzey, metalnessMap: yuzey, roughness: 1, metalness: 1, envMapIntensity: 1.2 }); m.name = ad; m.userData.isik = { value: isik };
  m.onBeforeCompile = s => { s.uniforms.ucakIsik = m.userData.isik; s.fragmentShader = 'uniform float ucakIsik;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += (diffuseColor.rgb * vec3(0.5, 0.62, 1.0) * 0.075 + vec3(1.0, 0.76, 0.47) * texture2D(roughnessMap, vRoughnessMapUv).r * ucakIsik) * evren[3];'); };
  return m;
}
export function camMalzeme(ad, renk = '#1c2832', saydam = 0.24) {
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.05, metalness: 0, transparent: true, opacity: saydam, depthWrite: false, envMapIntensity: 2 }); m.name = ad;
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5); float pr = max(max(reflectedLight.directSpecular.r, reflectedLight.indirectSpecular.g), 0.0); diffuseColor.a = clamp(diffuseColor.a + fr * 0.5 + pr * 0.8, 0.0, 0.94);\n#include <opaque_fragment>`); };
  return m;
}
/** Seyir ışıkları: tek nokta kümesi. l: [x, h, s, r, g, b, boy]; boy < 0 yanıp söner (-10 altı: çift çakan beyaz), boy > 5 iniş ışığı (takım açıkken) */
export function isikKur(V3, l, R) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap(a => V3(a[0], a[1], a[2]).toArray()), 3)); g.setAttribute('renk', new THREE.Float32BufferAttribute(l.flatMap(a => a.slice(3)), 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R);
  const m = new THREE.ShaderMaterial({ name: 'ucak-isik', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { evren: { value: evren }, zaman: { value: 0 }, takim: { value: 0 }, ekran: { value: 900 } },
    vertexShader: `attribute vec4 renk; varying vec3 vR; uniform float evren[8]; uniform float zaman, takim, ekran; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float g = evren[3], b = abs(renk.a), c = 1.0; if (renk.a < -10.0) { float q = fract(zaman * 0.92); c = step(q, 0.05) + step(0.12, q) * step(q, 0.17); b -= 10.0; } else if (renk.a < 0.0) c = smoothstep(0.86, 0.97, sin(zaman * 5.6)); else if (b > 5.0) { c = takim; b -= 8.0; } vR = renk.rgb * c * mix(0.3, 1.0, g); b *= mix(0.3, 1.0, g); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(b * ekran * projectionMatrix[1][1] * 0.5 / -mv.z, 2.0, 110.0) * (c < 0.01 ? 0.0 : 1.0); }`,
    fragmentShader: `varying vec3 vR; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 3.0) + smoothstep(0.22, 0.08, d) * 0.9; gl_FragColor = vec4(vR * a, 1.0);\n#include <colorspace_fragment>\n}` });
  const n = new THREE.Points(g, m); n.name = 'isiklar'; n.renderOrder = 31; n.matrixAutoUpdate = false; return n;
}

// ================= KEMİKLER =================
/** Her hareketli parça bir kemik; iskelet uçağın yerel uzayında durur (uzakta titreme olmaz) */
export class Iskelet {
  constructor() { this.kok = new THREE.Bone(); this.l = [this.kok]; this.q = new THREE.Quaternion(); }
  /** yer: menteşenin model yeri; ust: bağlı olduğu kemiğin numarası */
  ekle(yer, ust = 0) { const b = new THREE.Bone(), u = this.l[ust]; b.userData.yer = yer.clone(); b.position.copy(yer); if (ust) b.position.sub(u.userData.yer); b.userData.dur = b.position.clone(); u.add(b); this.l.push(b); return this.l.length - 1; }
  don(n, eksen, aci) { this.l[n].quaternion.copy(this.q.setFromAxisAngle(eksen, aci)); }
  kay(n, x, y, z) { const b = this.l[n]; b.position.copy(b.userData.dur); b.position.x += x; b.position.y += y; b.position.z += z; }
  olcek(n, v) { this.l[n].scale.setScalar(v); }
  bagla(orgu, malzeme, R, merkez = new THREE.Vector3()) { this.kok.updateMatrixWorld(true); const m = new THREE.SkinnedMesh(orgu.geometri(true), malzeme); m.name = 'govde'; m.bindMode = THREE.DetachedBindMode; m.bind(new THREE.Skeleton(this.l), new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(merkez, R); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; return m; }
}

// ================= DURUM =================
const sayi = (...l) => { for (const v of l) if (Number.isFinite(v)) return v; return 0; };
/** Uçuş kodunun adlarını tek düzene çevirir ve yumuşatır. Dönen nesne uçağa özeldir, her karede yenilenir */
export function durumKur(hizlar) {
  const y = { ilk: true, teker: 0, donus: 0, zaman: 0 }; for (const k in hizlar) y[k] = 0;
  return (d = {}, dt = 0.016) => {
    dt = Math.min(dt, 0.1); const h = { gaz: sikis(sayi(d.gaz, d.devir, 0.5)), yatis: sikis(sayi(d.yatis), -1, 1), burun: sikis(sayi(d.burun), -1, 1), sapma: sikis(sayi(d.sapma), -1, 1), takim: sikis(sayi(d.takim)), fren: sikis(sayi(d.fren)), flap: sikis(sayi(d.flap)), g: sikis(sayi(d.g, 1), -1, 4) };
    for (const k in hizlar) y[k] = y.ilk ? h[k] : y[k] + (h[k] - y[k]) * (1 - Math.exp(-dt * hizlar[k])); y.dt = dt; y.zaman = (y.zaman + dt) % 1000;
    const kmh = sayi(d.hizKmh, d.surat * 3.6), yerde = d.yerde ?? (h.takim > 0.9 && kmh < 330 && Math.abs(sayi(d.tirmanisMs, d.dikey)) < 0.6); y.yerde = !!yerde; y.donus += ((yerde ? kmh / 3.6 : 0) - y.donus) * Math.min(1, dt * (yerde ? 8 : 0.5)); y.teker = (y.teker + y.donus * dt) % 1000; y.kmh = kmh; y.ilk = false; return y;
  };
}
export const ekranBoyu = u => { if (typeof innerHeight !== 'undefined') u.ekran.value = innerHeight; };
