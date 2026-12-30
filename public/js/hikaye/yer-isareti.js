// Gidilecek yerin işareti: yerden beliren yuvarlak, içinde parlayan Karatay logosu, üstünde kısa bir ışık sütunu. Görevler bunu bilmez;
// hikaye.js adımın yer'ini verir, işaret yere oturur, varınca söner. Engelin arkasında kalınca sütunu soluk görünür.
import * as THREE from 'three'; import { logoCiz } from '../karatay-logo.js';
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), DILIM = 32, HALKA = [0.3, 0.62, 0.9, 1.18];
export const YAYA_R = 0.95, ARAC_R = 2.4;

/** Yuvarlağın yeri ve boyu: kutunun (konteyner) çevresini sarar; kamyonun içine düşen yer en yakın yan yüzüne çıkar. Kutular yaya.js biçimindedir */
export function yerlestir(x, z, kutular = [], arac = false) {
  let r = arac ? ARAC_R : YAYA_R; for (const k of kutular) { const dx = x - k.x, dz = z - k.z, a = dx * k.cs - dz * k.sn, b = dx * k.sn + dz * k.cs; if (Math.abs(a) >= k.a || Math.abs(b) >= k.b) continue; if (Math.max(k.a, k.b) < 1.1) { r = Math.max(r, Math.hypot(k.a, k.b) + 0.3); continue; } let p = a, q = b; if (k.a - Math.abs(a) < k.b - Math.abs(b)) p = (a < 0 ? -1 : 1) * (k.a + r * 0.9); else q = (b < 0 ? -1 : 1) * (k.b + r * 0.9); x = k.x + p * k.cs + q * k.sn; z = k.z - p * k.sn + q * k.cs; } return { x, z, r };
}
/** Varıldı mı. u: hedefe uzaklık, is: yanında yapılacak iş çıktı, mod: kişi iş duruşunda, arac: araçla gidiliyor */
export const vardi = ({ u, r, is = false, mod = false, arac = false, yakin = 3.2 }) => arac ? u < yakin : is || u < (mod ? Math.max(1.6, r) : r * 0.8);

const logoDoku = () => { const t = document.createElement('canvas'); t.width = t.height = 512; const g = t.getContext('2d'); g.translate(256, 240); g.scale(1.06, 1.06); logoCiz(g, { beyaz: '#ffffff', yesil: '#0f8a4e', ara: '#4fc494', ic: '#06301d' }); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; return d; };
const SON = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

export class YerIsareti {
  constructor() {
    const u = this.u = { t: { value: 0 }, a: { value: 0 }, aci: { value: 0 }, logo: { value: logoDoku() }, ort: { value: 1 } }, G = this.grup = new THREE.Group(); G.name = 'yer-isareti'; G.visible = false;
    const n = DILIM + 1, P = new Float32Array((HALKA.length * n + 1) * 3), I = []; HALKA.forEach((h, i) => { for (let j = 0; j < n; j++) { const a = j / DILIM * Math.PI * 2; P.set([Math.cos(a) * h, 0, Math.sin(a) * h], (1 + i * n + j) * 3); if (j < DILIM) { const s = 1 + i * n + j; if (!i) I.push(0, s + 1, s); else I.push(s - n, s + 1, s, s - n, s - n + 1, s + 1); } } });
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.6);
    const ortak = { transparent: true, depthWrite: false, uniforms: u };
    this.disk = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...ortak, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 p; uniform float t, a, aci; uniform sampler2D logo;
      void main() {
        float d = length(p), w = max(fwidth(d), 0.004), kenar = smoothstep(0.86 - w, 0.86 + w, d) * (1.0 - smoothstep(0.95 - w, 0.95 + w, d)), ince = smoothstep(0.785 - w, 0.785 + w, d) * (1.0 - smoothstep(0.805 - w, 0.805 + w, d));
        float s = sin(aci), c = cos(aci); vec2 q = vec2(p.x * c + p.y * s, -p.x * s + p.y * c) / 1.5; vec2 uv = vec2(q.x, -q.y) + 0.5; vec4 L = texture2D(logo, uv); L.a *= step(abs(q.x), 0.5) * step(abs(q.y), 0.5);
        float nefes = 0.84 + 0.16 * sin(t * 2.4), dalga = fract(t * 0.42), y = exp(-pow((d - dalga * 1.1) * 13.0, 2.0)) * (1.0 - dalga), pirilti = exp(-pow((q.x + q.y * 0.6 - (fract(t * 0.3) * 3.0 - 1.5)) * 9.0, 2.0));
        float ic = 1.0 - smoothstep(0.9 - w, 0.9 + w, d), dis = smoothstep(0.93, 0.95, d) * pow(max(0.0, (1.18 - d) / 0.23), 2.0);
        vec3 yesil = vec3(0.10, 0.74, 0.36), renk = vec3(0.004, 0.05, 0.024); float o = ic * 0.5;
        renk = mix(renk, yesil, clamp(y * 0.7, 0.0, 1.0) * ic); o = max(o, y * 0.6 * ic);
        float la = clamp(L.a, 0.0, 1.0); renk = mix(renk, L.rgb / max(L.a, 0.001) * (1.05 * nefes + 0.9 * pirilti), la); o = max(o, la * 0.95);
        float h = max(kenar, ince * 0.7); renk = mix(renk, mix(yesil, vec3(1.0), 0.55) * 1.35 * nefes, h); o = max(o, h * 0.95);
        renk = mix(renk, yesil, step(0.95, d)); o = max(o, dis * 0.42 * nefes);
        gl_FragColor = vec4(renk, o * a);\n${SON}
      }` }));
    const sutun = (soluk, derin, ort) => new THREE.Mesh(new THREE.CylinderGeometry(0.905, 0.905, 1, 40, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ ...ortak, side: THREE.DoubleSide, depthFunc: derin, vertexShader: 'varying float y, k; void main() { y = uv.y; vec3 v = normalize((modelViewMatrix * vec4(position, 1.0)).xyz), n = normalize(normalMatrix * normal); k = abs(dot(v, n)); /* sütunun iki yanı keskin çizgi olmasın */ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying float y, k; uniform float t, a, ort; void main() { float o = pow(1.0 - y, 2.2) * smoothstep(0.0, 0.7, k) * (0.86 + 0.14 * sin(t * 2.4)); gl_FragColor = vec4(mix(vec3(0.12, 0.8, 0.4), vec3(0.8, 1.0, 0.88), o * o * 0.6), o * a * ${soluk}${ort ? ' * ort' : ''});\n${SON} }` }));
    this.sutun = sutun('0.34', THREE.LessEqualDepth); this.arka = sutun('0.13', THREE.GreaterDepth, true); this.disk.renderOrder = 7; this.sutun.renderOrder = this.arka.renderOrder = 8; G.add(this.disk, this.sutun, this.arka); this.a = 0; this.y = null; this.sondu = false;
  }
  /** Yuvarlağı yere yatırır: her köşesi bastığı yerin yüksekliğini alır, kaldırım kenarında havada kalmaz */
  _koy(y, zemin) { const P = this.g.attributes.position, h = zemin(y.x, y.z); this.y = y; this.zemin = zemin; this.grup.position.set(y.x, h, y.z); for (let i = 0; i < P.count; i++) P.setY(i, sik(zemin(y.x + P.getX(i) * y.r, y.z + P.getZ(i) * y.r) - h, -0.4, 0.4) + 0.035); P.needsUpdate = true; }
  /** yer: yerlestir()'in verdiği ya da null; son: varıldı; bak: kameranın yönü (logo okunacak yöne döner) */
  adim(dt, yer, { zemin, son = false, bak = 0, uzak = 0 } = {}) {
    const u = this.u; u.t.value = (u.t.value + dt) % 1000; const e = this.y, kay = e && yer ? Math.hypot(e.x - yer.x, e.z - yer.z) : 0, baska = !e || kay > 0.8 || yer && Math.abs(e.r - yer.r) > 0.3, var_ = !!yer && !son;
    if (var_ && baska && this.a <= 0) { this._koy({ ...yer }, zemin); u.aci.value = bak; } else if (var_ && !baska && (kay > 0.06 || zemin !== this.zemin)) this._koy({ ...yer }, zemin);
    const ac = var_ && !baska || var_ && this.a <= 0; this.sonuyor = !ac; this.a = sik(this.a + (ac ? dt / 0.55 : -dt / 0.22)); this.grup.visible = this.a > 0; if (!this.a) { if (!var_) this.y = null; return; }
    const r = this.y.r, p = this.a - 1, b = ac ? 1 + 2.4 * p * p * p + 1.4 * p * p : 1.12 - 0.12 * this.a /* yerden taşarak açılır, varınca genişleyip söner */, H = (1.1 + sik(uzak * 0.07, 0, 7)) * (r > 2 ? 1.6 : 1) * (ac ? 1 - Math.pow(1 - this.a, 3) : 1); u.a.value = sik(this.a * 1.6); u.ort.value = 0.25 + 0.75 * sik((uzak - 5) / 7); /* yakında kişinin sırtını boyamasın */ this.disk.scale.set(r * b, 1, r * b); for (const s of [this.sutun, this.arka]) s.scale.set(r * b, Math.max(0.01, H), r * b);
    const f = Math.atan2(Math.sin(bak - u.aci.value), Math.cos(bak - u.aci.value)); u.aci.value += f * (1 - Math.exp(-dt * 1.6));
  }
  gizle() { this.a = 0; this.y = null; this.grup.visible = false; }
}
