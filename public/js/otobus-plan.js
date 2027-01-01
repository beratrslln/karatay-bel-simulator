// Belediye otobüsünün içi: kapılar, koltuklar, yürünen yer. Sahne ve DOM bilmez; is-otobus.js (gövde) ve otobus-oyun.js (yolculuk) ortak kullanır.
// Ekseni: +x sağ (kaldırım yanı), d burundan uzaklık (m); içeride yürüyenin ekseni (yaya.js) x sağ, z = d - ON.
export const ON = 5.72, TABAN = 0.36, BOY = 12, EN = 1.275, GOZ_OTUR = 1.17, GOVDE = 0.2;
/** Kapılar: burundan uzaklık (m); ön kapı binilen, orta kapı inilen */
export const KAPI = [{ a: 1.02, b: 2.0 }, { a: 5.32, b: 6.82 }];
/** Koltuklar [x, burundan uzaklık] ve ayakta durulan yerler. Hepsi öne bakar */
export const KOLTUK = [[-0.95, 3.85], [-0.5, 3.85], [0.95, 3.85], [0.5, 3.85], [-0.95, 4.62], [-0.5, 4.62], [0.95, 4.62], [-0.95, 5.4], [-0.5, 5.4], [-0.95, 6.18], [-0.5, 6.18], [-0.95, 7.4], [-0.5, 7.4], [0.95, 7.4], [0.5, 7.4], [-0.47, 8.7], [0.47, 8.7], [-0.95, 9.5], [-0.5, 9.5], [0.95, 9.5], [0.5, 9.5], [-0.95, 10.3], [-0.5, 10.3], [0.95, 10.3], [0.5, 10.3]], AYAKTA = [[0.12, 2.7], [-0.1, 4.2], [0.62, 5.9], [0.1, 6.5], [0, 7.9]];
const kutu = (x0, x1, d0, d1) => ({ x: (x0 + x1) / 2, z: (d0 + d1) / 2 - ON, a: (x1 - x0) / 2, b: (d1 - d0) / 2, h: 9, y0: -9, cs: 1, sn: 0 });
/** İçerideki engeller: yan duvarlar, şoför bölmesi, teker yuvaları, koltuklar, arkadaki yükselti */
export const KUTULAR = [kutu(-3, 3, -2, 0.62), kutu(-3, 3, 10.72, 14), kutu(-3, -1.17, -1, 13), kutu(1.17, 3, -1, 13), kutu(-1.3, -0.28, 0, 1.95), kutu(-1.3, -0.68, 1.95, 3.4), kutu(0.68, 1.3, 2.05, 3.4), ...KOLTUK.map(([x, d]) => kutu(x > 0 ? 0.36 : -1.17, x > 0 ? 1.17 : -0.36, d - 0.3, d + 0.28))].filter((k, i, l) => l.findIndex(q => q.x === k.x && q.z === k.z && q.a === k.a) === i);
/** Oturulacak koltuk: dibindeki, baktığı yana yakın olan. dolu: dolu koltukların kümesi. Yoksa -1 */
export function yakinKoltuk(y, dolu = new Set(), uzak = 1.1) { let en = -1, p = -1e9; KOLTUK.forEach((q, i) => { if (dolu.has(q)) return; const dx = q[0] - y.x, dz = q[1] - ON - y.z, u = Math.hypot(dx, dz); if (u > uzak) return; const s = (dx * Math.sin(y.bas) - dz * Math.cos(y.bas)) / (u || 1) - u; if (s > p) { p = s; en = i; } }); return en; }
/** İçeriden kapıya ve dışarıya yürünen yol: [[x, d], …]; kapi: kapı sırası, dis: dışarıda durulacak yerin x'i */
export function cikis(x, d, kapi, dis) { const K = KAPI[kapi], o = (K.a + K.b) / 2, l = [[x, d]]; if (Math.abs(d - o) > 0.5) l.push([0, d], [0, o]); l.push([1.0, o], [dis, o]); return l; }
