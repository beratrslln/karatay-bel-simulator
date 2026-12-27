// 7. görevin yeri: Topraklık Caddesi ile Mengüç Caddesi arasındaki açık üçgen; haftada bir pazar kurulur. Zemin, bugünkü araziye oturan hafif eğimli bir taş döşemedir: üç havza, üç mazgal.
import { N, HU } from './yuzey/su-alani.js';
export const MERKEZ = [641, 417], YARI = N * HU / 2;
/** Mazgallar (yerel m) ve havzaların bölge numaraları 1, 2, 3 */
export const MAZGAL = [{ x: -10.8, z: -8.4, no: 1 }, { x: 1.2, z: 6.3, no: 2 }, { x: 11.4, z: -5.4, no: 3 }];
/** Tezgâhlar: x, z, yön (rad), tür (0 çıplak iskelet, 1 tenteli, 2 tentesi sarkmış) */
export const TEZGAH = [[-14.2, -12.6, 0.02, 1], [-10.6, -12.9, -0.03, 0], [-7.0, -12.5, 0.04, 2], [-15.0, -3.2, 1.6, 0], [-4.4, -3.4, 0.05, 1], [-0.8, -3.7, -0.02, 0], [-6.2, 11.2, 0.0, 2], [-2.6, 11.5, 0.05, 0], [1.0, 11.2, -0.04, 1], [6.6, 10.9, 0.03, 0], [8.4, -11.4, 0.04, 0], [12.0, -11.6, -0.02, 1], [15.6, -11.2, 0.05, 0], [16.2, -1.6, 1.55, 2]];
const kir = (v, a, b) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = kir((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const kar = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, gur = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); return (kar(i, j) * (1 - a) + kar(i + 1, j) * a) * (1 - b) + (kar(i, j + 1) * (1 - a) + kar(i + 1, j + 1) * a) * b; };
/** En yakın havza ve ona akan eğim */
function havza(x, z) { let en = 1e9, no = 0; for (const m of MAZGAL) { const dx = Math.abs(x - m.x), dz = Math.abs(z - m.z), oluk = Math.min(dx, dz), u = Math.max(dx, dz) * 0.0125 + oluk * 0.016; if (u < en) { en = u; no = m.no; } } return [en, no]; }
/** Yerel (x, z) → döşemenin araziye göre yüksekliği (m) */
export function doseme(x, z) { const [e] = havza(x, z), k = Math.max(Math.abs(x), Math.abs(z)), ke = yum(YARI - 0.3, YARI - 3.4, k), cu = MAZGAL.reduce((t, m) => t + 0.03 * Math.exp(-((x - m.x) ** 2 + (z - m.z) ** 2) / 0.5), 0); return (0.055 + Math.min(0.26, e) + (gur(x * 0.45 + 7, z * 0.45) - 0.5) * 0.022 + (gur(x * 1.6, z * 1.6 + 9) - 0.5) * 0.008 - cu) * ke + 0.012; }
/** Pazar kalabalığının bıraktığı çamur: tezgâh önlerinde kalın, köşelerde ince */
export function camurAt(x, z) { let t = 0.34 + 0.5 * gur(x * 0.35 + 3, z * 0.35 + 5) + 0.25 * (gur(x * 1.3, z * 1.3) - 0.5); for (const [a, b, y] of TEZGAH) { const c = Math.cos(y), s = Math.sin(y), dx = x - a, dz = z - b, u = dx * c + dz * s, v = -dx * s + dz * c; t += 0.45 * Math.exp(-((u / 1.9) ** 4) - (((v - 1.6) / 1.1) ** 2)); } const k = Math.max(Math.abs(x), Math.abs(z)); return kir(t, 0, 1) * yum(YARI - 1.2, YARI - 4.6, k); }
export function alanKur() { const b = new Float32Array(N * N), camur = new Float32Array(N * N), bolge = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i - N / 2 + 0.5) * HU, z = (j - N / 2 + 0.5) * HU, k = j * N + i; b[k] = doseme(x, z); camur[k] = camurAt(x, z); bolge[k] = Math.max(Math.abs(x), Math.abs(z)) < YARI - 4 ? havza(x, z)[1] : 0; } return { b, camur, bolge }; }
export const hucreMazgal = m => ({ x: m.x / HU + N / 2 - 0.5, z: m.z / HU + N / 2 - 0.5 });
