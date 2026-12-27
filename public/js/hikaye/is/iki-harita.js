// İki harita: 1998'den kalan ve kahramanın kendi sayfası. Aynı kalem, aynı sokaklar. Rulo açılır, ikisi sabah güneşine tutulur; ışık iki kâğıttan birden geçer.
// Oyuncu kendi sayfasını kaydırır ve döndürür. Noktalar üst üste geldikçe ısınır; tam oturunca ortadan dışarı birer birer yanar, son olarak iki çay halkası tek halka olur.
import * as THREE from 'three'; import { DefterSayfa, KURSUN } from '../defter.js'; import { defterVeri } from '../defter-ekran.js'; const DEFTER_YAZI = '"Playpen Sans", "Segoe Print", cursive';
const { sin, cos, hypot, abs, max, min } = Math, sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { v = sik((v - a) / (b - a)); return v * v * (3 - 2 * v); }, D = v => ({ value: v }), V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
/** 1/5000: bir metre kâğıt beş kilometredir */
export const OLCEK = 5000, ORTA = [430, -40], ESKI = { en: 0.60, boy: 0.42 }, YENI = { en: 0.40, boy: 0.28 }, IZ = [488, 146, 118], EN_COK = 18;
/** Başlangıçtaki kayma (kâğıtta metre) ve dönüş; bundan küçük kalınca oturur */
export const KAYMA = [0.088, -0.058, 0.2], OTUR = { yer: 0.0026, don: 0.009 };
const TEMEL = [[452, -437, 'cukur'], [488, 146, 'mazgal'], [122, 36, 'dolu'], [221, 58, 'dolu'], [358, 94, 'dolu'], [-40, 6, 'bos'], [255, -187, 'dolu'], [640, 60, 'agac'], [271, 195, 'olcer'], [520, 288, 'cukur'], [606, -9, 'buz'], [201, 347, 'buz']];

/** İki kâğıtta da bulunan noktalar: defterdekiler, eksik kalırsa hikâyenin kendi yerleri. DOM ve three bilmez. Dönüş: [{ x, z, tur }] ortadan dışarı sıralı */
export function ortakNoktalar(defter = []) {
  const l = [], koy = (x, z, tur) => { if (l.length >= EN_COK || abs(x - ORTA[0]) > YENI.en * OLCEK * 0.46 || abs(z - ORTA[1]) > YENI.boy * OLCEK * 0.45 || l.some(q => hypot(q.x - x, q.z - z) < 62)) return; l.push({ x, z, tur }); }; for (const [x, z, t] of TEMEL.slice(0, 2)) koy(x, z, t); for (const n of defter) koy(n.x, n.z, n.tur || 'dolu'); for (const [x, z, t] of TEMEL.slice(2)) koy(x, z, t); return l.sort((a, b) => hypot(a.x - IZ[0], a.z - IZ[1]) - hypot(b.x - IZ[0], b.z - IZ[1]));
}
/** Kaymış bir sayfanın hizasızlığı: 0 tam oturmuş, 1 ve üstü ilgisiz */
export const uzaklik = (x, y, a) => hypot(hypot(x, y) / 0.05, abs(a) / 0.16);

/** 1998'de boş olan yer: kâğıdın doğu kenarı, Fetih Caddesi'ne giden yan; o gün bostan. O haritada sokakları yoktur; kurşun kalemle evlek çizgisi ve adı vardır */
export const BOSTAN = [1700, 30, 285];
const bostanda = y => { const p = y.p; let n = 0; for (let i = 0; i < p.length; i += 2) if (hypot(p[i] - BOSTAN[0], p[i + 1] - BOSTAN[1]) < BOSTAN[2]) n++; return y.s > 0 && n * 2 >= p.length * 0.5; };
function bostanCiz(s, r) { const g = s.kagit.getContext('2d'), k = s.olcek, X = s.w / 2 + (BOSTAN[0] - ORTA[0]) * k, Y = s.h / 2 + (BOSTAN[1] - ORTA[1]) * k, R = BOSTAN[2] * k; g.save(); g.fillStyle = KURSUN; g.globalAlpha = 0.34; for (let y = -R * 0.8; y < R * 0.8; y += R * 0.115) { if (abs(y) < R * 0.17) continue; const u = Math.sqrt(R * R - y * y) * (0.80 + 0.12 * r()); for (let x = -u; x < u - R * 0.05;) { const L = R * (0.07 + 0.09 * r()); s._cizgi(g, new Float32Array([X + x, Y + y + R * 0.012 * (r() - 0.5), X + min(u, x + L), Y + y + R * 0.02 * (r() - 0.5)]), R * 0.011, 90 + ((x + y) | 0), 0, 1); x += L + R * 0.05; } } g.globalAlpha = 0.86; g.font = `600 ${Math.round(R * 0.30)}px ${DEFTER_YAZI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(X, Y); g.rotate(-0.035); g.fillText('bostan', 0, 0); g.restore(); }

/** Yirmi sekiz yıl çekmecede duran kâğıt: sararma, kat izi, köşe kiri, sağ altta elle yazılmış yıl */
function eskit(s, r) {
  const g = s.kagit.getContext('2d'), { w, h } = s; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e2c890'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, R = (0.03 + 0.14 * r() * r()) * w, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(176,132,70,${0.05 + 0.10 * r()})`); q.addColorStop(1, 'rgba(176,132,70,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); } const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(120,84,40,.35)'); k.addColorStop(0.09, 'rgba(120,84,40,0)'); k.addColorStop(0.93, 'rgba(120,84,40,0)'); k.addColorStop(1, 'rgba(120,84,40,.4)'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  // sekize katlanmış: üç dik, bir yatık iz; kesiştikleri yerde kâğıt yıpranmış
  for (const [x, y, dx, dy] of [[0.25, 0, 0, 1], [0.5, 0, 0, 1], [0.75, 0, 0, 1], [0, 0.5, 1, 0]]) for (const [kay, c, gen] of [[0, 'rgba(96,66,34,.34)', 2.2], [w * 0.0016, 'rgba(120,88,48,.18)', 7]]) { g.strokeStyle = c; g.lineWidth = gen * w / 1500; g.beginPath(); g.moveTo(x * w + (dy ? kay : 0), y * h + (dx ? kay : 0)); g.lineTo(x * w + dx * w + (dy ? kay : 0), y * h + dy * h + (dx ? kay : 0)); g.stroke(); }
  g.globalCompositeOperation = 'source-over'; for (const x of [0.25, 0.5, 0.75]) { const q = g.createRadialGradient(x * w, h / 2, 0, x * w, h / 2, w * 0.012); q.addColorStop(0, 'rgba(236,222,186,.75)'); q.addColorStop(1, 'rgba(236,222,186,0)'); g.fillStyle = q; g.fillRect(x * w - w * 0.02, h / 2 - w * 0.02, w * 0.04, w * 0.04); } g.restore();
}
const RAKAM = { S: [[[0.68, 0.15], [0.46, 0.02], [0.25, 0.15], [0.30, 0.38], [0.60, 0.55], [0.70, 0.80], [0.46, 0.98], [0.18, 0.84]]], '.': [[[0.10, 0.95], [0.13, 1.0]]], 1: [[[0.25, 0.22], [0.5, 0], [0.5, 1]]], 9: [[[0.72, 0.3], [0.6, 0.05], [0.3, 0.04], [0.16, 0.26], [0.3, 0.48], [0.6, 0.44], [0.73, 0.24], [0.7, 0.7], [0.5, 1]]], 8: [[[0.62, 0.12], [0.4, 0.02], [0.22, 0.18], [0.36, 0.42], [0.62, 0.58], [0.7, 0.82], [0.44, 0.99], [0.2, 0.82], [0.3, 0.58], [0.6, 0.38], [0.66, 0.16], [0.5, 0.03]]] };
function yil(s) { const g = s.kagit.getContext('2d'), b = s.h * 0.056, x0 = s.w * 0.855, y0 = s.h * 0.885; g.fillStyle = KURSUN; g.globalAlpha = 0.9; [...'1998'].forEach((c, i) => { for (const l of RAKAM[c]) s._cizgi(g, new Float32Array(l.flatMap(([a, k]) => [x0 + (i * 0.68 + a * 0.8) * b, y0 + k * b])), b * 0.085, 40 + i, 0, 1); });
  [...'S.'].forEach((c, i) => { for (const l of RAKAM[c]) s._cizgi(g, new Float32Array(l.flatMap(([a, k]) => [x0 + (-1.62 + i * 0.68 + a * 0.8) * b, y0 + k * b])), b * 0.085, 60 + i, 0, 1); }); // Saffet: Nermin'in arşivde bulduğu noktaların altındaki harf
  s._cizgi(g, new Float32Array([x0 - b * 0.1, y0 + b * 1.28, x0 + b * 2.7, y0 + b * 1.2]), b * 0.06, 77, 0, 1); g.globalAlpha = 1; }

const GOVDE = /* glsl */`uniform float rulo, egri, titre, zaman; uniform vec2 boyut; varying vec2 vHu; varying vec3 vHw;`;
/** Rulo: xr'nin sağında kalan kâğıt kendi üstüne sarılır. Açılınca düz, elde tutulunca hafif bombeli */
const TEPE = /* glsl */`vHu = uv; vec3 transformed = position; vec3 hN = vec3(0.0, 0.0, 1.0);
  { float xr = mix(boyut.x * 0.5 + 0.004, -boyut.x * 0.5 + 0.012, rulo), k = position.x - xr; if (k > 0.0) { float R = 0.0105 + 0.0009 * sqrt(max(0.0, boyut.x - k) * 40.0), a = k / R; transformed.x = xr + R * sin(a); transformed.z += R * (1.0 - cos(a)); hN = vec3(-sin(a), 0.0, cos(a)); }
    float u = position.x / boyut.x, v = position.y / boyut.y; transformed.z += egri * (0.030 * (u * u * 4.0 - 0.5) - 0.010 * v * abs(v)) + titre * 0.0022 * sin(zaman * 5.1 + u * 7.0 + v * 4.0) * (0.3 - v); hN = normalize(hN + vec3(-egri * 0.24 * u / boyut.x * 0.6, 0.0, 0.0)); }
  vHw = (modelMatrix * vec4(transformed, 1.0)).xyz;`;
/** Işık arkadan geçer: kâğıt dağıtır, iki kâğıt üst üsteyken ikisinin çizgisi de görünür */
const ISIK = /* glsl */`{ vec3 y = normalize(vHw - cameraPosition), n = normalize(vHn) * (gl_FrontFacing ? 1.0 : -1.0); float arka = max(0.0, dot(y, gunYon)), gec = smoothstep(-0.05, 0.35, dot(y, n) * dot(gunYon, n)); vec3 T = pow(hRenk, vec3(1.35)) * hAlt;
    totalEmissiveRadiance += T * gunRenk * gec * isikGuc * (0.30 + 0.55 * pow(arka, 5.0) + 2.4 * pow(arka, 90.0) + 7.0 * pow(arka, 900.0));
    vec2 m = hM; vec3 t = vec3(0.0); for (int i = 0; i < ${EN_COK}; i++) { if (nokta[i].z <= 0.0) continue; float d = length(m - nokta[i].xy); t += (exp(-d * d / 7.0e-6) * 2.6 + exp(-d * d / 7.0e-5) * 0.42) * nokta[i].z * vec3(1.0, 0.56, 0.17); } float hd = abs(length(m - halka.xy) - halka.z); t += vec3(1.0, 0.60, 0.24) * halka.w * (exp(-hd * hd / 1.5e-6) * 0.9 + exp(-hd * hd / 4.0e-5) * 0.22); totalEmissiveRadiance += t * noktaGuc; }`;

export class IkiHarita {
  /** d: hikâye. sayfa() bitince hazir olur; ortadaki iş (çizim) dilimlidir */
  constructor(d, { nokta = null } = {}) {
    this.d = d; this.t = 0; this.hazir = false; this.grup = new THREE.Group(); this.grup.name = 'iki-harita'; this.nk = nokta || ortakNoktalar(d.kayit?.k.defter); this.kay = [...KAYMA]; this.yan = this.nk.map(() => 0); this.halkaV = 0; this.oturdu = 0;
    this.u = { gunYon: D(new THREE.Vector3(1, 0.2, 0)), gunRenk: D(new THREE.Color(1, 0.78, 0.5)), isikGuc: D(0), noktaGuc: D(1), zaman: D(0), nokta: D(Array.from({ length: EN_COK }, () => new THREE.Vector4())), halka: D(new THREE.Vector4((IZ[0] - ORTA[0]) / OLCEK, -(IZ[1] - ORTA[1]) / OLCEK, IZ[2] / OLCEK, 0)) }; this.nk.forEach((q, i) => this.u.nokta.value[i].set((q.x - ORTA[0]) / OLCEK, -(q.z - ORTA[1]) / OLCEK, 0, 0));
    const bos = this.bos = new THREE.DataTexture(new Uint8Array([233, 228, 214, 255]), 1, 1); bos.colorSpace = THREE.SRGBColorSpace; bos.needsUpdate = true; this.dE = D(bos); this.dY = D(bos); this.uE = { rulo: D(1), egri: D(0), titre: D(0), boyut: D(new THREE.Vector2(ESKI.en, ESKI.boy)) }; this.uY = { rulo: D(0), egri: D(0), titre: D(0), boyut: D(new THREE.Vector2(YENI.en, YENI.boy)) }; this.uK = D(new THREE.Vector3(...this.kay));
    this.eski = this._kagit(ESKI, this.uE, false); this.yeni = this._kagit(YENI, this.uY, true); this.yeni.visible = false; this.grup.add(this.eski, this.yeni); d.grup.add(this.grup); d.isle?.(this.grup); this.soz = this._cizim().catch(h => { console.warn('harita:', h.message); this.hazir = true; });
  }
  _kagit(b, u, ust) {
    const g = new THREE.PlaneGeometry(b.en, b.boy, 150, 6), m = new THREE.MeshStandardMaterial({ roughness: 0.94, side: THREE.DoubleSide }); m.name = 'harita'; m.defines = { ...m.defines, KARSIZ: 1, ...(ust ? { USTTE: 1 } : {}) }; m.customProgramCacheKey = () => 'iki-harita' + (ust ? 1 : 0);
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u, u, { hE: this.dE, hY: this.dY, kay: this.uK }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GOVDE} varying vec3 vHn;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 0.0, 1.0);').replace('#include <begin_vertex>', `${TEPE} vHn = mat3(modelMatrix) * hN;`).replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GOVDE} varying vec3 vHn; uniform sampler2D hE, hY; uniform vec3 kay, gunYon, gunRenk; uniform vec4 nokta[${EN_COK}], halka; uniform float isikGuc, noktaGuc; vec3 hRenk, hAlt; vec2 hM;`).replace('#include <map_fragment>', `
        #ifdef USTTE
          vec2 hp = (vHu - 0.5) * boyut; float hc = cos(kay.z), hs = sin(kay.z); hM = vec2(hp.x * hc - hp.y * hs, hp.x * hs + hp.y * hc) + kay.xy; hRenk = texture2D(hY, vHu).rgb; vec2 he = hM / vec2(${ESKI.en.toFixed(3)}, ${ESKI.boy.toFixed(3)}) + 0.5; float ic = step(0.0, he.x) * step(he.x, 1.0) * step(0.0, he.y) * step(he.y, 1.0); hAlt = mix(vec3(1.35, 1.3, 1.2), pow(texture2D(hE, he, 1.3).rgb, vec3(1.2)), ic);
        #else
          hM = (vHu - 0.5) * boyut; hRenk = texture2D(hE, vHu).rgb; hAlt = vec3(1.0);
        #endif
        { float hl = length(hM - halka.xy) - halka.z * (1.0 + 0.018 * sin(atan(hM.y - halka.y, hM.x - halka.x) * 3.0 + 0.7)), ha = 0.55 + 0.45 * sin(atan(hM.y - halka.y, hM.x - halka.x) + 2.1); hRenk *= mix(vec3(1.0), vec3(0.46, 0.27, 0.12), clamp(exp(-hl * hl / 9.0e-7) * (0.42 + 0.5 * ha) + smoothstep(0.0006, -0.0008, hl) * 0.09, 0.0, 0.9)); } // çay bardağının izi: iki kâğıtta aynı yerde
        diffuseColor.rgb = hRenk;`).replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(mat3(viewMatrix) * vHn) * (gl_FrontFacing ? 1.0 : -1.0); vec3 nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${ISIK}`); };
    const a = new THREE.Mesh(g, m); a.castShadow = a.receiveShadow = true; a.frustumCulled = false; return a;
  }
  async _cizim() {
    const v = await defterVeri(this.d.al), eskiV = Object.assign(Object.create(v), { al: (m, ...a) => m === v.yol ? v.al(m, ...a).filter(y => !bostanda(y)) : v.al(m, ...a) }), kur = (b, w, bina) => new DefterSayfa(bina ? v : eskiV, w, Math.round(w * b.boy / b.en), { x: ORTA[0], z: ORTA[1], olcek: w / (b.en * OLCEK), tohum: bina ? 5 : 9, bina }), E = kur(ESKI, 2048, false), Y = kur(YENI, 1536, true), ara = () => new Promise(r => setTimeout(r)); this.sayfalar = [E, Y]; let k = 61; const r = () => (k = k * 16807 % 2147483647) / 2147483647; eskit(E, r); try { await document.fonts?.load?.(`600 40px ${DEFTER_YAZI}`); } catch { /* sistem yazısı */ } bostanCiz(E, r); yil(E);
    for (const s of [E, Y]) for (let u = 0.05; u < 1.001; u += 0.05) { if (this.bitti) return; s.ilerlet(min(1, u)); await ara(); }
    for (const [s, buyuk] of [[E, 1.5], [Y, 1.0]]) { for (const n of this.nk) s.noktaKoy({ ...n, boy: buyuk * 0.8 }); s.birlestir({ cay: [IZ[0], IZ[1], IZ[2] * s.olcek / s.w] }); await ara(); } if (this.bitti) return;
    for (const [s, u] of [[E, this.dE], [Y, this.dY]]) { const t = new THREE.CanvasTexture(s.t); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; u.value = t; this.d.cizer?.initTexture?.(t); await ara(); } this.hazir = true;
  }
  /** Çerçeve: ortası c, eksenleri sağ r, yukarı y (kâğıdın üst kenarı), bakana dönük n */
  cerceve(c, r, y) { M.makeBasis(r, y, V.crossVectors(r, y)).setPosition(c); this.eski.matrixAutoUpdate = this.yeni.matrixAutoUpdate = false; this.eski.matrix.copy(M); this.eski.matrixWorldNeedsUpdate = true; this._yeniKoy(); return this; }
  _yeniKoy(ek = 0) { const [x, y, a] = this.kay, g = this.gelis ?? 1; M.makeRotationZ(a).setPosition(x + 0.22 * (1 - g), y - 0.42 * (1 - g), 0.0032 + ek + 0.03 * (1 - g)); this.yeni.matrix.multiplyMatrices(this.eski.matrix, M); this.yeni.matrixWorldNeedsUpdate = true; this.uK.value.set(x, y, a); }
  /** Kâğıttaki bir nokta (kâğıdın kendi metresi) → dünya */
  yer(hangi, x, y, o, z = 0) { return o.set(x, y, z).applyMatrix4(this[hangi].matrix); }
  /** Yuvarlanmış ucun yeri */
  ruloX() { return ESKI.en / 2 + 0.004 + (-ESKI.en + 0.008) * this.uE.rulo.value; }
  get acik() { return 1 - this.uE.rulo.value; } set acik(v) { this.uE.rulo.value = 1 - sik(v); }
  /** Güneşe tutulmuşluk 0…1 */
  tut(v, gun, guc = 1) { this.uE.egri.value = this.uY.egri.value = v; this.uE.titre.value = this.uY.titre.value = v; this.u.isikGuc.value = v * guc; if (gun) this.u.gunYon.value.copy(gun).normalize(); return this; }

  /** Kaydırır, döndürür. x, y: −1…1 istek; a: dönüş (rad, bu karede). Yaklaştıkça dönüş kendini bulur; el durunca kâğıt yerine çekilir */
  kaydir(dt, x, y, a) {
    if (this.oturdu) return true; const k = this.kay, istek = hypot(x, y); k[0] = sik(k[0] + x * 0.105 * dt, -0.17, 0.17); k[1] = sik(k[1] + y * 0.105 * dt, -0.13, 0.13); k[2] = sik(k[2] + a, -0.5, 0.5); const u = hypot(k[0], k[1]), yk = 1 - yum(0.012, 0.075, u); k[2] -= k[2] * (1 - Math.exp(-dt * 1.7 * yk)); if (istek < 0.15 && u < 0.013) { const q = Math.exp(-dt * 2.6); k[0] *= q; k[1] *= q; }
    this._yeniKoy(); const tam = hypot(k[0], k[1]) < OTUR.yer && abs(k[2]) < OTUR.don; this.bekle = tam ? (this.bekle || 0) + dt : 0; if (this.bekle > 0.3) { this.oturdu = 0.0001; return true; } return false;
  }
  /** Ne kadar yakın: 0…1 */
  get yakin() { return 1 - sik(uzaklik(...this.kay)); }
  adim(dt) {
    this.t += dt; this.u.zaman.value = this.t; const y = this.yakin, sic = this.yeni.visible ? 0.5 * y * y * y : 0; if (this.oturdu) { this.oturdu += dt; const k = this.kay, q = Math.exp(-dt * 7); k[0] *= q; k[1] *= q; k[2] *= q; this._yeniKoy(); } let yeni = -1; this.nk.forEach((_, i) => { const h = this.oturdu ? yum(0.35 + i * 0.17, 0.35 + i * 0.17 + 0.3, this.oturdu) : 0, o = this.yan[i], v = max(sic * (0.8 + 0.2 * sin(this.t * 2.1 + i * 1.7)), h); this.yan[i] = h; if (o < 0.5 && h >= 0.5) yeni = i; this.u.nokta.value[i].z = v; }); const son = 0.6 + this.nk.length * 0.17; this.halkaV = this.oturdu ? yum(son, son + 1.6, this.oturdu) : 0; this.u.halka.value.w = max(0.22 * sic, this.halkaV * (0.86 + 0.14 * sin(this.t * 1.3))); return yeni;
  }
  /** Bütün noktalar ve halka yandı mı */
  get bitti_() { return this.halkaV >= 1; }
  birak() { this.bitti = true; this.grup.removeFromParent(); for (const m of [this.eski, this.yeni]) { m.geometry.dispose(); m.material.dispose(); } for (const u of [this.dE, this.dY]) if (u.value !== this.bos) u.value.dispose(); this.bos.dispose(); for (const s of this.sayfalar || []) s.boz(); }
}
void cos; void Q;
