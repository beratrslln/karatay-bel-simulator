// Devrik ağacın gövdesi: yüzeyi, ağırlık merkezi, dalların yeri, tebeşir işareti. Ağ ölçüleri atölyenindir (arac/tur/esya-olcu.js).
import * as THREE from 'three'; import { govdeYol, DAL_YER, dalNoktasi } from '../arac/tur/esya-olcu.js';
export const BUYUK = 1.3;                                                       // oyundaki boyu: gövde 6,7 m, 720 kg kadar
const R = [0.235, 0.185, 0.17, 0.155, 0.135, 0.105], N = govdeYol.length - 1, kat = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], bir = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** Eksen, tur/esyalar.js kabukBoru ile aynı eğri. t: 0 kök … 5 uç */
export const eksen = t => { const i = Math.max(0, Math.min(N - 1, Math.floor(t))), u = t - i, a = govdeYol[Math.max(0, i - 1)], b = govdeYol[i], c = govdeYol[i + 1], d = govdeYol[Math.min(N, i + 2)], k = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u); return [k(0), k(1), k(2)]; };
export const kalinlik = t => { const i = Math.max(0, Math.min(N - 1, Math.floor(t))); return R[i] + (R[i + 1] - R[i]) * (t - i); };
/** Kabuğun yüzü: s 0 tepe, π/2 doğu (+X) yanı */
export const yuzey = (s, t, pay = 0) => { const p = eksen(t), a0 = eksen(t + 0.02), a1 = eksen(t - 0.02), T = bir([a0[0] - a1[0], a0[1] - a1[1], a0[2] - a1[2]]), b = bir(kat(T, [0, 1, 0.013])), a = kat(b, T), r = kalinlik(t) * (1 + 0.09 * (0.5 * Math.sin(s * 5 + t * 1.7 + 3) + 0.35 * Math.sin(s * 9 - t * 3.1) + 0.25 * Math.sin(t * 9 + s * 2 + 3))) + pay, c = Math.cos(s), q = Math.sin(s); return [0, 1, 2].map(k => p[k] + a[k] * c * r + b[k] * q * r); };
/** Gövde boyunca yer (z) → t */
export const zdenT = z => { let a = 0, b = N; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; eksen(m)[2] > z ? a = m : b = m; } return (a + b) / 2; };
/** Gövdenin kütlesi ve ağırlık merkezi (ağın kendi ölçüsünde, z): yaş odun + kökteki toprak */
export const KUTLE = (() => { let m = 0, mz = 0; for (let i = 0; i < 200; i++) { const t = (i + 0.5) / 200 * N, r = kalinlik(t), dz = Math.hypot(...eksen(t + N / 400).map((v, k) => v - eksen(t - N / 400)[k])), k = Math.PI * r * r * dz * 820; m += k; mz += k * eksen(t)[2]; } const top = 46; return { govde: (m + top) * BUYUK ** 3, z: (mz + top * 2.42) / (m + top) }; })();
/** Gövdenin yere değdiği yerler (ağ ölçüsü): alt yüzü */
export const ALT = [[0.0, 0.0, 2.5], [0.02, 0.03, 1.4], [0.0, 0.045, 0.5], [0.03, 0.11, -0.7], [0.0, 0.2, -1.7], [-0.08, 0.315, -2.6]];
const E3 = new THREE.Euler(), Q3 = new THREE.Quaternion(), S3 = new THREE.Vector3();
/** i. dalın gövdeye göre duruşu (DevrikAgac ile aynı) */
export const dalDurusu = (i, m = new THREE.Matrix4()) => { const s = DAL_YER[i][1], k = 1 - i * 0.07; return m.compose(new THREE.Vector3(...dalNoktasi(i)), Q3.setFromEuler(E3.set(0, (s > 0 ? 0.35 : Math.PI - 0.35) + i * 0.13 * s, 0.12)), S3.setScalar(k)); };
/** Dal kalınlığı (m): kesimin süresi buna bağlıdır */
export const dalCapi = i => 0.116 * (1 - i * 0.07) * BUYUK * 0.86;
export { DAL_YER, dalNoktasi };

// ---- tebeşir: defterdeki ağaç işareti (üçgen, ortasında nokta). ak: 0 kuru … 1 yağmurda akmış
// Ağaç ayaktayken çizilmiştir (5. görev, agac-dunya.js): üçgenin tepesi ağacın ucuna bakar. Ağaç devrilince üçgen de onunla yatar; iki görev aynı taneleri kullanır.
const KENAR = [[428, 256, 122, 92], [120, 86, 114, 428], [110, 424, 434, 252]], NOKTA = [212, 257];
export class Tebesir {
  constructor({ t = 1.42, s = 0.72, en = 0.29, boy = 0.25 } = {}) {
    const c = document.createElement('canvas'); c.width = c.height = 512; this.g = c.getContext('2d'); this.doku = new THREE.CanvasTexture(c); this.doku.colorSpace = THREE.SRGBColorSpace; this.doku.anisotropy = 8; this.doku.userData.canli = true; let h = 77; const r = () => (h = h * 16807 % 2147483647) / 2147483647, L = this.tane = [];
    const cizgi = (x0, y0, x1, y1) => { const u = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / u, ny = (x1 - x0) / u, n = Math.round(u * 5.2); for (let i = 0; i < n; i++) { const p = (i + r()) / n, e = (r() + r() + r() - 1.5) * 13 + Math.sin(p * 5 + x0) * 4; L.push([x0 + (x1 - x0) * p + nx * e + (r() - 0.5) * 5, y0 + (y1 - y0) * p + ny * e + (r() - 0.5) * 5, 1.4 + r() * 3.6, 0.3 + r() * 0.7, r(), r()]); } };
    this.bol = [0]; for (const k of KENAR) { cizgi(...k); this.bol.push(L.length); } for (let i = 0; i < 520; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 25; L.push([NOKTA[0] + Math.cos(a) * q, NOKTA[1] + Math.sin(a) * q, 1.4 + r() * 3.6, 0.35 + r() * 0.65, r(), r()]); } this.bol.push(L.length); this.ak = this.adet = -1;
    const P = [], U = [], I = [], n = 18, r0 = kalinlik(t), ds = en / r0, dt = boy / Math.abs(eksen(t + 0.5)[2] - eksen(t - 0.5)[2]); Object.assign(this, { t, s, ds, dt }); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { P.push(...yuzey(s + (i / n - 0.5) * ds, t + (j / n - 0.5) * dt, 0.0035)); U.push(j / n, 1 - i / n); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); this.ag = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: this.doku, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, side: THREE.DoubleSide })); this.ag.renderOrder = 5; this.ag.name = 'tebesir'; this.yer = yuzey(s, t, 0.02); this.ciz(0);
  }
  /** Tuvaldeki (x, y)'nin gövdedeki yeri; pay: kabuktan yükseklik (m, ağ ölçüsü) */
  nokta(x, y, pay = 0) { return yuzey(this.s + (y / 512 - 0.5) * this.ds, this.t + (x / 512 - 0.5) * this.dt, pay); }
  /** Elin yeri: no 0…2 kenar, 3 ortadaki nokta; u 0…1 kenarın neresi */
  uc(no, u, pay = 0) { const k = KENAR[no]; return k ? this.nokta(k[0] + (k[2] - k[0]) * u, k[1] + (k[3] - k[1]) * u, pay) : this.nokta(NOKTA[0] + Math.cos(u * 19) * 14, NOKTA[1] + Math.sin(u * 19) * 14, pay); }
  /** Damlalar tebeşiri aşağı sürer: taneler kayar, seyrelir. n: çizilmiş kenar sayısı 0…4 (çizilirken kesirli) */
  ciz(ak, n = 4) { ak = Math.min(1, Math.max(0, ak)); const no = Math.min(3, Math.floor(n)), adet = n >= 4 ? this.tane.length : Math.round(this.bol[no] + (this.bol[no + 1] - this.bol[no]) * (n - no)); if (Math.abs(ak - this.ak) < 0.012 && adet === this.adet) return; this.ak = ak; this.adet = adet; const g = this.g; g.clearRect(0, 0, 512, 512); g.fillStyle = '#efeadd'; for (let i = 0; i < adet; i++) { const [x, y, b, al, u, w] = this.tane[i]; const oluk = 0.5 + 0.5 * Math.sin(x * 0.085 + Math.sin(x * 0.021) * 3), git = Math.max(0, ak * 1.5 - u * 0.75), d = git * git * (30 + 210 * oluk * w), so = Math.max(0, 1 - git * (0.55 + 0.5 * w)); if (so <= 0.02) continue; g.globalAlpha = al * so; g.fillRect(x + Math.sin(y * 0.03 + u * 9) * d * 0.03, y + d, b * (1 - 0.3 * git), b * (1 + git * 2.6)); } g.globalAlpha = 1; this.doku.needsUpdate = true; }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.ag.material.dispose(); this.doku.dispose(); }
}
