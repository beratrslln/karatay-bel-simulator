// 5. görevin yolu: Karaman Caddesi ile doğusundaki sokaklar (Karatay). Yol çizgileri oyunun yol verisinden alınmıştır; üçüncü sayı çizgiden sağa kayma (m).
// Gövde ortaktır; köprünün önünde ikiye ayrılır: solda köprü (resmî liste), sağda köprünün yanından inen yol ve kavşak (defter). İkisi köprüden sonra yine birleşir.
import { Serit, kaydir, yuvarla } from './yuzey/serit.js'; import { YolYuzey } from '../yolyuzey.js'; import { paketAc } from '../paket.js'; import { hazirYuzey } from './yuzey/ham-zemin.js';
const SOKAK = [[714.9, 1967.2, 0], [719.7, 1970.4, 0], [755.4, 1994.9, 0], [770.5, 2003.2, 0], [832.7, 2072.9, 0], [798.6, 2100.8, 0], [756.8, 2137.3, 0], [683.9, 2171.3, 0]];
const CADDE = [[678.7, 2173.4], [693.6, 2217.1], [697.2, 2227.5], [706.7, 2247.5], [716.4, 2267.8], [729.2, 2294.7], [752.2, 2343.1]].map(p => [...p, 3.1]);
const KOPRU = [[763.1, 2365.8, 3], [778.3, 2393.9, 2.6], [799.6, 2434.7, 2.8], [819, 2474, 3.2], [876.1, 2593.3, 3.2], [907.7, 2675.6, 3.2], [920.6, 2715, 3.2]];
const YAN = [[763.1, 2365.8, 5.6], [775.9, 2390.1, 8.9], [799.6, 2434.7, 9.3], [819, 2474, 9.5]], RING = [[821.6, 2501, 0], [827, 2519, 0], [829.2, 2548, 0], [826.6, 2571, 0], [828.2, 2584, 0], [834, 2595, 0], [842, 2604, 0], [853, 2610.6, 0], [861, 2616.5, 0]], CIK = [[884.4, 2614.6, 9.6], [907.7, 2675.6, 9.8], [920.6, 2715, 11], [934.6, 2758.3, 13], [945.5, 2791.6, 11.4], [961, 2839.6, 3.6]];
const ORTA = [[934.6, 2758.3, 3.4], [953.3, 2815.7, 3.4]], SON = [ [977.4, 2890.3, 3.4], [1003.5, 2972, 3.4]], EV = [[1010.4, 2992.4, 0], [1054.6, 2978.9, 0], [1063.3, 2975.3, 0], [1071.9, 2970.9, 0], [1103.7, 2950, 0]];
/** Sağa sapan ya da sola dönen köşelerde iki kaydırılmış çizginin kesiştiği yer bulunur */
function birles(a, b) { const p = a.at(-2), q = a.at(-1), r = b[0], s = b[1], dx = q[0] - p[0], dz = q[1] - p[1], ex = s[0] - r[0], ez = s[1] - r[1], k = dx * ez - dz * ex; if (Math.abs(k) < 1e-6) return [...a, ...b]; const t = ((r[0] - p[0]) * ez - (r[1] - p[1]) * ex) / k; return [...a.slice(0, -1), [p[0] + dx * t, p[1] + dz * t], ...b.slice(1)]; }
const govde = birles(kaydir(SOKAK), kaydir(CADDE)), son = birles(kaydir([...SON]), kaydir(EV)), sol = [...govde.slice(0, -1), ...kaydir([CADDE.at(-1), ...KOPRU, ...ORTA]), ...son], sag = [...govde.slice(0, -1), ...kaydir([CADDE.at(-1), ...YAN]), ...RING, ...kaydir(CIK), ...son];
export const YOLLAR = { sol, sag };
export const seritKur = ad => new Serit(yuvarla(YOLLAR[ad], 11), 0.25);
/** Yolların ayrıldığı yer ve ev (şeridin başından, m) */
export const AYRIM = 512;
/** Yan yolun, köprü dolgusunun kenarından inip çıktığı yerler: zemindeki basamak burada düz bir rampaya döner [başı, sonu] */
export const RAMPA = { sol: [], sag: [[538, 592], [1022, 1066]] };
/** Şeridin (s, y) noktasında basılan kot. kot(x, z, üst): yolyuzey.js, arazi(x, z). Yan yolda köprünün altındaki yüzey seçilir, birbirine geçen yol ağızlarındaki basamaklar boyuna düzlenir */
export function tabanKur(ad, serit, kot, arazi) {
  const o = {}, ust = (s, p) => ad === 'sag' && s > 560 && s < 1050 ? arazi(p.x, p.z) + 0.9 : 1e9, ham = (s, y) => { const p = serit.yer(s, y, o); return kot(p.x, p.z, ust(s, p)); }, R = RAMPA[ad].map(([a, b]) => ({ a, b, ha: 0, hb: 0 })), n = Math.ceil(serit.boy) + 1, H = new Float32Array(n), D = new Float32Array(n);
  for (const r of R) { r.ha = ham(r.a - 1, 0); r.hb = ham(r.b + 1, 0); } const orta = s => { const r = R.find(q => s > q.a && s < q.b); if (!r) return ham(s, 0); const t = (s - r.a) / (r.b - r.a); return r.ha + (r.hb - r.ha) * t * t * (3 - 2 * t); };
  for (let i = 0; i < n; i++) H[i] = orta(i); if (ad === 'sag') for (let i = 0; i < n; i++) { let t = 0, a = 0; for (let k = -9; k <= 9; k++) { const j = Math.min(n - 1, Math.max(0, i + k)), w = 10 - Math.abs(k); t += H[j] * w; a += w; } D[i] = t / a; } else D.set(H); const duz = s => { const i = Math.min(n - 2, Math.max(0, Math.floor(s))), t = Math.min(1, Math.max(0, s - i)); return D[i] + (D[i + 1] - D[i]) * t; };
  return (s, y) => { if (ad === 'sag' && s > 530 && s < 1075) return R.some(q => s > q.a && s < q.b) ? duz(s) : duz(s) + ham(s, y) - ham(s, 0); return ham(s, y); };
}
/** Direkler: [x, z, kolun yönü, güç]. Sokakta bir yanda seyrek, caddede ve köprüde iki yanda sırayla */
export function direkYerleri(sol, sag) {
  const l = [], o = {}, ek = (S, s, y, guc) => { S.yer(s, y, o); l.push([o.x, o.z, o.bas + (y > 0 ? -Math.PI / 2 : Math.PI / 2), guc]); }; for (const [s, y] of [[12, -4.4], [52, 4.4], [92, -4.4], [134, 4.4], [186, -4.6], [226, 4.4], [268, -4.4], [308, 4.4]]) ek(sol, s, y, s === 134 ? 0.35 : 0.9);
  for (let s = 356, i = 0; s < 1215; s += 32, i++) ek(sol, s, i % 2 ? 4.3 : s > 545 && s < 1050 ? -10.4 : -10, 1); for (const [s, y] of [[596, 4.6], [636, 4.6], [676, 4.7], [716, 6.4], [752, 6.6], [790, 6.8], [826, 5.6], [872, 4.8], [912, 4.8], [952, 4.8], [992, 4.9], [1030, 5]]) ek(sag, s, y, 0.9); for (const [s, y] of [[1250, 4.4], [1284, -4.4], [1318, 4.4]]) ek(sol, s, y, 0.9); return l;
}
// ---- yol yüzeyi: yalnız bu çevrenin yolları yüklenir ----
let SOZ = null, PAKET = null; const KUTU = [640, 1900, 1180, 3060];
/** yol.bin'den kutuya değen yolları ayırır (yolyuzey.js biçimi) */
export function ayikla(Y, [x0, z0, x1, z1] = KUTU) { const o = { sinif: [], gen: [], bayrak: [], ilk: [], fark: [], yk: [], bas: [0] }; for (let i = 0; i < Y.sinif.length; i++) { let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1], ic = false; for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; if (x > x0 * 10 && x < x1 * 10 && z > z0 * 10 && z < z1 * 10) { ic = true; break; } } if (!ic) continue; o.sinif.push(Y.sinif[i]); o.gen.push(Y.gen[i]); o.bayrak.push(Y.bayrak[i]); o.ilk.push(Y.ilk[i * 2], Y.ilk[i * 2 + 1]); for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { o.fark.push(Y.fark[k * 2], Y.fark[k * 2 + 1]); o.yk.push(Y.yk[k]); } o.bas.push(o.yk.length); } return o; }
/** Oyunun hazır yol yüzeyi varsa yol verisi yeniden okunmaz */
export const yolHazirla = zemin => hazirYuzey(zemin) ? Promise.resolve() : SOZ ||= fetch(new URL('../../veri/yol.bin', import.meta.url)).then(c => { if (!c.ok) throw new Error('yol.bin ' + c.status); return c.arrayBuffer(); }).then(b => PAKET = ayikla(paketAc(b))).catch(h => { SOZ = null; throw h; });
let YUZ = null;
/** (x, z, üst) → basılan kot. zemin: d.zemin; hazır yüzeyi (zemin.yuzey) varsa o kullanılır, yoksa ham arazinin üstüne burada kurulur */
export function yuzeyKur(zemin, paket = PAKET) { const hz = hazirYuzey(zemin), arazi = zemin.ham || zemin; if (hz) return (x, z, ust = 1e9) => hz.kot(x, z, ust); if (YUZ?.arazi === arazi) return YUZ.f; const Y = new YolYuzey({ arazi, kent: () => true }); Y.ekle(paket); Y.bitir(); YUZ = { arazi, f: (x, z, ust = 1e9) => Y.kot(x, z, ust) }; return YUZ.f; }
