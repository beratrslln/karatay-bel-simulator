// Tuncay sahada: yirmi yıl masada oturmuş, bu gece küreği kendi isteğiyle almış. Üstünde yelek değil büro paltosu, ayağında cilalı ayakkabı vardır. Küreği acemice ve ağır savurur.
// Yüzünü göstermez: durduğunda ve çalışırken sırtı hep bakana dönüktür. Gövde hikâyenin işçisidir (isci.js, orta ayrıntı); yalnız kumaşın rengi değişir.
import * as THREE from 'three'; import { azKar } from './canli-sokak.js'; import { hareketli } from '../hareket.js';
const { sin, cos, atan2, hypot, abs, PI, floor } = Math, V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), O = new THREE.Vector3(), fark = (a, b) => atan2(sin(a - b), cos(a - b)), SURE = 3.7, TOP = 16;
/** Yeleksiz, bantsız: dizin üstüne inen koyu palto, koyu pantolon, boyalı ayakkabı */
function palto(isci) {
  isci.grup.traverse(o => { const m = o.material; if (!m || m.name !== 'isci' || m.palto) return; m.palto = true; const once = m.onBeforeCompile, ad = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = function (s, c) { once?.call(this, s, c); const eski = 'iGeri = t.a;'; if (!s.fragmentShader.includes(eski)) console.warn('palto: kumaş satırı bulunamadı');
    s.fragmentShader = s.fragmentShader.replace(eski, 'iGeri = 0.0; { float pl = b == 2 ? step(0.60, p.y) : 1.0, dk = 0.5 + 0.5 * sin((p.x + p.y) * 2100.0); iRenk = mix(vec3(0.021, 0.020, 0.019), vec3(0.034, 0.035, 0.040) * (0.8 + 0.4 * dk), pl); if (b == 2) iRenk *= 1.0 - 0.5 * smoothstep(0.012, 0.0, abs(p.y - 0.60)); iRenk *= 0.8 + 0.4 * n2; }').replace('iPuruz = 0.56 + 0.2 * n2 + 0.1 * as; iTuy = 0.25;', 'if (p.y > 0.085) { iRenk = vec3(0.021, 0.020, 0.019); iPuruz = 0.9; } else { iRenk = vec3(0.055, 0.022, 0.012); iPuruz = 0.34; } iTuy = 0.25;'); }; m.customProgramCacheKey = () => (ad?.() || '') + '-palto'; m.needsUpdate = true; }); return isci;
}
export class Tuncay {
  /** kot(x, z): basılan yer. bak(): bakanın yeri [x, z] */
  constructor(d, { x, z, bas = 0, kot = d.zemin, bak = () => [d.kam.position.x, d.kam.position.z] }) {
    Object.assign(this, { d, x, z, bas, kot, bak }); this.yol = []; this.hal = 'dur'; this.t = 0; const i = this.isci = new d.M.I.Isci({ ayrinti: 1, esya: false, bere: '#191a1d', atki: '#4a1a1c', eldiven: '#141416', kir: 0.02, geri: 0 }); palto(i); azKar(i.grup); i.grup.name = 'tuncay'; d.isle?.(i.grup); d.grup.add(i.grup); i.git(x, kot(x, z), z, bas); i.adim(0);
    this.kurek = d.E?.tekil?.('kurek') || null; if (this.kurek) { const k = this.kurek; k.position.set(0, 0.71, 0); k.rotation.y = PI; k.updateMatrix(); d.isle?.(k); i.kemik('alet').add(k); k.visible = false; }
    hareketli(i.grup); /* yürürken ve kürek sallarken izi kalmasın */
    // savrulan kar: birkaç topak
    this.tm = new THREE.MeshStandardMaterial({ color: '#cfd6de', roughness: 0.95 }); this.tm.defines = { ...this.tm.defines, KARSIZ: 1 }; const T = this.top = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), this.tm, TOP); T.frustumCulled = false; T.name = 'savrulan-kar'; d.isle?.(T); d.grup.add(T); this.tp = Array.from({ length: TOP }, () => ({ s: 9, p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0.02 })); this._top(0);
  }
  /** Yürüyüp varınca kürekler (kurek) ya da durur */
  git(l, sonra = 'dur') { this.yol = l.map(q => [...q]); this.sonra = sonra; this.hal = 'yuru'; this.isci.durus('yuru', { gecis: 0.35 }); if (this.kurek) this.kurek.visible = false; return this; }
  kurekle() { this.hal = 'kurek'; this.t = 0; this.isci.durus('kurek', { gecis: 0.6, sure: SURE }); if (this.kurek) this.kurek.visible = true; return this; }
  /** Küreği bırakır, durur: tören başlayınca */
  dur() { if (this.hal === 'dur') return this; this.hal = 'dur'; this.yol = []; this.isci.durus('dur', { gecis: 0.8, yorgun: 0.95 }); if (this.kurek) this.kurek.visible = false; return this; }
  get vardi() { return this.hal !== 'yuru'; }
  /** Meydandaki kalabalık çevresini boş bırakır */
  get yer() { return { x: this.x, z: this.z, r: this.hal === 'kurek' ? 2.1 : 1.1 }; }
  adim(dt) {
    const i = this.isci; this.t += dt; if (this.hal === 'yuru') { const [x, z] = this.yol[0], dx = x - this.x, dz = z - this.z, u = hypot(dx, dz); if (u < 0.2) { this.yol.shift(); if (!this.yol.length) this.sonra === 'kurek' ? this.kurekle() : this.dur(); } else { const f = fark(atan2(dx, -dz), this.bas); this.bas += Math.sign(f) * Math.min(abs(f), dt * 3.2); const h = 1.32 * Math.max(0.25, cos(f)); this.x += sin(this.bas) * h * dt; this.z -= cos(this.bas) * h * dt; } }
    else { const [bx, bz] = this.bak(), f = fark(atan2(this.x - bx, -(this.z - bz)), this.bas); if (abs(f) > 0.5) this.bas += Math.sign(f) * Math.min(abs(f) - 0.5, dt * (this.hal === 'kurek' ? 0.7 : 1.6)); }
    i.git(this.x, this.kot(this.x, this.z), this.z, this.bas); i.adim(dt); if (this.hal === 'kurek') { const u = (this.t / SURE) % 1, k = floor(this.t / SURE); if (u > 0.60 && this.at !== k) { this.at = k; this._savur(); } } this._top(dt);
  }
  _savur() { const a = this.kurek ? this.kurek.localToWorld(V.set(0, -0.86, 0)) : V.set(this.x, 1, this.z), s = sin(this.bas), c = cos(this.bas); this.tp.forEach((q, n) => { const r = k => { const v = sin(n * 12.9 + k * 78.2 + this.t) * 4375.5; return v - floor(v) - 0.5; }; q.s = -0.03 * (n % 5); q.p.copy(a).add(O.set(r(1) * 0.2, r(2) * 0.1, r(3) * 0.2)); const ya = -2.0 + r(4) * 0.9, on = 0.7 + r(5) * 0.8; q.v.set(c * ya + s * on, 1.5 + r(6) * 0.8, s * ya - c * on); q.r = 0.016 + 0.035 * (r(7) + 0.5) ** 2; }); }
  _top(dt) { let c = false; this.tp.forEach((q, n) => { if (q.s < 1.6) { c = true; q.s += dt; if (q.s > 0) { q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt); const y = this.kot(q.p.x, q.p.z) + 0.01; if (q.p.y < y) { q.p.y = y; q.v.set(0, 0, 0); } } } const b = q.s > 0 && q.s < 1.6 ? q.r * Math.min(1, (1.6 - q.s) / 0.5) : 0; this.top.setMatrixAt(n, M.compose(q.p, Q, O.setScalar(b))); }); if (c || !dt) this.top.instanceMatrix.needsUpdate = true; this.top.visible = c; }
  birak() { this.isci.boz(); this.kurek?.removeFromParent(); this.top.removeFromParent(); this.top.geometry.dispose(); this.top.dispose(); this.tm.dispose(); }
}
