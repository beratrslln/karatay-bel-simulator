// Meydanın kenarında son yer: solda katlanır masa ve şehrin haritası, sağda yeleğin asıldığı direk, ortada tek sıcak ışık. Masa ile saha arasındaki seçim burada yapılır.
// Yelek, işçinin kendi yeleğinin dokusundan kesilir; asılınca kişinin üstündeki yelek aynı anda monta döner (yeleksiz()).
import * as THREE from 'three'; import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js'; import { DOKU_EN, DOKU_BOY, LEVHA } from '../isci/isci-yerlesim.js'; import { cayBardagi } from '../arac/esya.js'; import { Buhar } from '../buhar.js'; import { defterYap, kalemYap, tablaYap } from './masa-ustu.js';
const V = new THREE.Vector3(), { sin, cos, PI, abs, sqrt, max } = Math, sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { v = sik((v - a) / (b - a)); return v * v * (3 - 2 * v); }, birles = l => mergeGeometries(l.map(q => { const o = q.index ? q.toNonIndexed() : q; o.deleteAttribute('uv'); return o; }));
const YEL = { value: 1 };
/** İşçinin yeleği: 1 üstünde, 0 çıkarılmış (aynı gövde lacivert monta döner) */
export function yelekli(isci, v) {
  YEL.value = v; isci.grup.traverse(o => { const m = o.material; if (!m || m.yelekVar || !/ci/.test(m.name || o.name || 'ci') || !m.map) return; m.yelekVar = true; const once = m.onBeforeCompile, ad = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = function (s, c) { once?.call(this, s, c); s.uniforms.oYelek = YEL; s.fragmentShader = s.fragmentShader.replace('void iBoya() {', 'uniform float oYelek;\nvoid iBoya() {').replace('iGeri = t.a;', 'iGeri = t.a; if (b == 1 && oYelek < 0.5) { iRenk = vec3(0.026, 0.033, 0.066) * (0.8 + 0.5 * n2); iGeri = 0.0; }'); }; m.customProgramCacheKey = () => (ad?.() || '') + '-yelek'; m.needsUpdate = true; }); return isci;
}
/** Kesim: yükseklik v (m) → yarı en. Etek, koltuk oyuğu, omuz */
const yari = v => v < 1.19 ? 0.262 + 0.012 * sin((v - 0.9) * 9) : 0.262 - 0.118 * yum(1.19, 1.33, v) - 0.004 * yum(1.33, 1.5, v), BOY0 = 0.9, BOY1 = 1.5;
/** Ensesinden asılı yelek: omuzları düşer, etek pileye döner. on: ön yüz (yakası V, fermuarı açık) */
function yelekAg(on) {
  const N = 44, H = 40, L = LEVHA[on ? 'on' : 'arka'], P = [], U = [], I = [], iz = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, v = BOY0 + (BOY1 - BOY0) * j / H, w = yari(v), u = t * w, as = 1 - (v - BOY0) / (BOY1 - BOY0), om = abs(u) / 0.15, dus = 0.055 * Math.min(1.6, om * om) * (1 - as * 0.55), pile = (0.022 + 0.030 * as) * sin(t * 8.2 + (on ? 0.6 : 2.2)) * (0.35 + 0.65 * abs(t)) + 0.008 * sin(t * 19 + v * 13), dar = 0.70 - 0.10 * as, kal = (on ? -1 : 1) * (0.024 + 0.030 * (1 - t * t) * (0.5 + as * 0.5));
    P.push(u * dar, v - BOY1 - dus - 0.02 * as * abs(t), kal + pile); U.push((L.x + u - L.u) / DOKU_EN, (L.y + v - L.v) / DOKU_BOY); iz.push(on ? (v > 1.16 && abs(u) < 0.016 + (v - 1.16) * 0.30) || abs(u) < 0.012 * (1 - 0) && v < 1.17 : v > 1.455 && abs(u) < 0.055 * sqrt(max(0, 1 - ((1.5 - v) / 0.045) ** 2))); }
  for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, e = c + 1; if (iz[a] && iz[b] && iz[c] || iz[b] && iz[c] && iz[e]) continue; if (on) I.push(a, c, b, b, c, e); else I.push(a, b, c, b, e, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const dokuBul = isci => { let r = null; isci?.grup.traverse(o => { if (!r && o.material?.map && o.material.name === 'isci') r = o.material; }); return r; }; // 'isci': kumaşın kendisi; defter sayfasının da dokusu vardır

export class SecimYeri {
  /** x, z: ortası; bas: gelen kişinin yüzü. doku: masadaki ekranda görünen harita */
  constructor(d, { x, z, bas, isci = d.isci, doku = null, kot = d.zemin } = {}) {
    this.d = d; Object.assign(this, { x, z, bas }); this.t = 0; const g = this.grup = new THREE.Group(); g.name = 'secim-yeri'; g.position.set(x, kot(x, z), z); g.rotation.y = -bas; const k = (w, h, q, a, b, c, ry = 0) => new THREE.BoxGeometry(w, h, q).rotateY(ry).translate(a, b, c), sil = (r, h, a, b, c, s = 10) => new THREE.CylinderGeometry(r, r, h, s).translate(a, b, c);
    // masa: katlanır, kontrplak yüzlü. Yerel eksen: x sağ, −z kişinin baktığı yön
    const MX = this.MX = -1.62, MZ = -1.2, Y = 0.74, demir = [], M = this.masa = [MX, MZ]; for (const s of [-1, 1]) { for (const t of [-1, 1]) demir.push(k(0.03, Y - 0.02, 0.03, MX + s * 0.58, (Y - 0.02) / 2, MZ + t * 0.27)); demir.push(k(0.026, 0.026, 0.54, MX + s * 0.58, 0.16, MZ)); } demir.push(k(1.14, 0.026, 0.026, MX, 0.16, MZ - 0.02)); void M;
    // askı direği: ağır taban, tek kanca
    const AX = this.AX = 1.5, AZ = -1.15, AY = 1.78; demir.push(sil(0.21, 0.03, AX, 0.015, AZ, 26), sil(0.019, AY + 0.14, AX, (AY + 0.14) / 2, AZ, 12)); const kn = new THREE.TorusGeometry(0.032, 0.007, 8, 18, PI * 1.15).rotateZ(PI * 0.95).rotateY(PI / 2).translate(AX, AY + 0.03, AZ + 0.045); demir.push(kn); this.kanca = new THREE.Vector3(AX, AY, AZ + 0.055);
    // lamba: ince ayaklı, ortada
    const LX = 0.0, LZ = -1.75, LY = 2.36; demir.push(sil(0.16, 0.025, LX, 0.0125, LZ, 24), sil(0.013, LY, LX, LY / 2, LZ, 10), k(0.02, 0.02, 0.30, LX, LY, LZ + 0.14)); demir.push(new THREE.CylinderGeometry(0.035, 0.125, 0.13, 26, 1, true).translate(LX, LY - 0.06, LZ + 0.28)); this.lam = { x: 0, y: 0, z: 0, h: LY - 0.15, guc: 0, u: 0 }; V.set(LX, LY - 0.15, LZ + 0.30).applyAxisAngle(new THREE.Vector3(0, 1, 0), -bas); this.lam.x = x + V.x; this.lam.y = g.position.y + V.y; this.lam.z = z + V.z;
    const D = this.demir = new THREE.Mesh(birles(demir), new THREE.MeshStandardMaterial({ color: '#25282b', roughness: 0.48, metalness: 0.65, side: THREE.DoubleSide })); this.ampul = new THREE.Mesh(new THREE.SphereGeometry(0.030, 16, 12).translate(LX, LY - 0.085, LZ + 0.28), new THREE.MeshBasicMaterial({ color: new THREE.Color(11, 7.6, 3.9) }));
    const T = this.tabla = tablaYap(1.30, 0.68); T.position.set(MX, Y, MZ); g.add(D, T, this.ampul);
    // masadaki ekran: hafif yatık, şehrin ışıkları
    const kasa = birles([k(0.70, 0.43, 0.022, 0, 0.225, 0), k(0.10, 0.10, 0.015, 0, 0.03, -0.035), k(0.24, 0.012, 0.17, 0, 0.006, -0.03)]); this.ekran = new THREE.Group(); this.ekran.position.set(MX, Y + 0.013, MZ - 0.14); this.ekran.rotation.x = -0.10; const ek = new THREE.Mesh(kasa, D.material), yz = this.yuz = new THREE.Mesh(new THREE.PlaneGeometry(0.67, 0.377).translate(0, 0.235, 0.0125), new THREE.MeshBasicMaterial({ color: doku ? new THREE.Color(1.5, 1.5, 1.5) : new THREE.Color(0.02, 0.016, 0.01), map: doku })); this.ekran.add(ek, yz); g.add(this.ekran);
    // defter ve çay: masada bekler
    this.def = defterYap('eski'); this.def.position.set(MX + 0.40, Y + 0.0134, MZ + 0.13); this.def.rotation.y = 0.22; g.add(this.def); this.bardak = cayBardagi({ seviye: 0.9 }); this.bardak.position.set(MX + 0.14, Y + 0.013, MZ + 0.20); g.add(this.bardak); this.buhar = new Buhar({ en: 0.055, boy: 0.16 }); d.grup.add(this.buhar.ag);
    // iskemle: arkalıksız, masanın önünde
    const is = []; for (const a of [0, 1, 2, 3]) is.push(sil(0.012, 0.45, 0.13 * cos(a * PI / 2 + 0.78), 0.225, 0.13 * sin(a * PI / 2 + 0.78), 8)); const ayak = new THREE.Mesh(birles(is), D.material), otur = new THREE.Mesh(sil(0.17, 0.035, 0, 0.46, 0, 26), new THREE.MeshStandardMaterial({ color: '#6b1d16', roughness: 0.6 })); this.isk = new THREE.Group(); this.isk.add(ayak, otur); this.isk.position.set(MX, 0, MZ + 0.62); g.add(this.isk);
    // yelek
    const kay = dokuBul(isci), ym = this.yelM = new THREE.MeshStandardMaterial({ map: kay?.map || null, color: kay ? '#ffffff' : '#c2410c', roughness: 0.66, side: THREE.DoubleSide }); ym.name = 'asili-yelek'; this.yel = new THREE.Group(); const sal = this.sal = new THREE.Group(); for (const on of [false, true]) { const a = new THREE.Mesh(yelekAg(on), ym); a.castShadow = a.receiveShadow = true; if (on) a.scale.z = 1; sal.add(a); } const halka = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0035, 6, 16).translate(0, 0.012, 0), ym); sal.add(halka); sal.rotation.y = PI - 0.32; this.yel.add(sal); this.yel.position.copy(this.kanca).add(V.set(0, -0.045, 0.02)); this.yel.visible = false; g.add(this.yel);
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow || o !== this.ampul; o.receiveShadow = true; if (!o.material.transparent) o.material.defines = { ...o.material.defines, KARSIZ: 1 }; } }); d.isle?.(g); d.grup.add(g); g.updateMatrixWorld(true);
  }
  /** Masaya sonradan konan ikinci defter: yeni, açık renk; arasında bir ip ucu */
  konukDefter() { if (this.kd) return this.kd; const g = this.kd = defterYap('yeni'), k = kalemYap(); k.position.set(0.004, g.ust, -0.012); k.rotation.y = 0.62; g.add(k); g.position.copy(this.def.position); g.position.x += 0.012; g.position.z += 0.010; g.position.y += this.def.ust + 0.0003; g.rotation.y = -0.16; this.d.isle?.(g); this.grup.add(g); return g; }
  /** Yerel (sağa a, ileri o) → dünya [x, z] */
  dunya(a, o) { const s = sin(this.bas), c = cos(this.bas); return [this.x + s * o + c * a, this.z - c * o + s * a]; }
  get masaYer() { return this.dunya(this.MX, 0.40); } get askiYer() { return this.dunya(this.AX - 0.12, 0.42); }
  isik(v) { this.lam.guc = v * 0.062; this.ampul.material.color.setRGB(11 * v + 0.02, 7.6 * v + 0.02, 3.9 * v + 0.02); return this; }
  /** Yelek askıda mı; asılınca salınır */
  as(v) { this.yel.visible = v; this.salT = v ? 0 : null; return this; }
  kancaYer(o) { return this.grup.localToWorld(o.copy(this.kanca)); }
  adim(dt) { this.t += dt; if (!this.yelM.map) { const k = dokuBul(this.d.isci); if (k) { this.yelM.map = k.map; this.yelM.color.set('#ffffff'); this.yelM.needsUpdate = true; } } if (this.salT !== null && this.salT !== undefined) { this.salT += dt; const q = Math.exp(-this.salT * 0.9); this.yel.rotation.z = 0.20 * q * sin(this.salT * 4.4); this.yel.rotation.x = 0.10 * q * sin(this.salT * 3.7 + 0.6); } this.yel.rotation.y = 0.05 * sin(this.t * 0.6); this.buhar.ag.visible = this.bardak.visible; if (this.bardak.visible) this.buhar.koy(this.bardak.getWorldPosition(V).setY(V.y + 0.078), dt); }
  engeller() { const s = sin(-this.bas), c = cos(-this.bas), y = this.grup.position.y, k = (a, o, p, q, h) => { const [x, z] = this.dunya(a, o); return { x, z, cs: c, sn: s, a: p, b: q, h: y + h, y0: y }; }; return [k(this.MX, 1.2, 0.66, 0.35, 1.2), k(this.MX, 0.58, 0.18, 0.18, 0.5), k(this.AX, 1.15, 0.2, 0.2, 1.9), k(0, 1.75, 0.17, 0.17, 2.4)]; }
  birak() { this.grup.removeFromParent(); this.buhar.boz(); this.bardak.boz?.(); this.grup.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
}
