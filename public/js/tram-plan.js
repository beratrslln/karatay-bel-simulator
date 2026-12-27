// Tramvayın içi: koltuklar, bölmeler, kapılar, direkler ve içeride yürüyüş. Sahne ve DOM bilmez; testler doğrudan çağırır.
// Her bölüm kendi başına döner. Yolcunun yeri hep "hangi bölüm, o bölümün neresi" olarak tutulur; dünya yeri bölümün o anki yerinden çıkar.
// Bölüm ekseni: +z 1. bölümün burnuna doğru, +x bunun solu, y ray üstünden (m). Bölümler önden arkaya 0-4.
// ÖLÇÜLÜ: bölüm boyları ve kapı yerleri tramvay.js gövdesiyle aynıdır. TAHMİN: koltukların sırası, direkler, sürücü bölmesinin yeri.
import { ORTA, KAPILI, KORUK, BOJI } from './tram-tarife.js';

export const TABAN = 0.36, TAVAN = 2.52, DUVAR = 1.17, MINDER = 0.46;     // taban ve tavan kotu, iç duvarın yarı eni, minderin tabandan yüksekliği
export const GOVDE = 0.24, GEC = 0.8, GOZ_OTUR = 1.17;                    // yürüyenin yarıçapı, körük geçidinin yarı eni, otururken gözün tabandan yüksekliği
export const KABIN = 2.28;                                               // sürücü bölmesinin duvarı (uç bölümde)
/** Bölümlerin iki ucu (iç yüz). Uç bölümün burun tarafı sürücü bölmesinin duvarıdır */
export const UCLAR = [[-BOJI, KABIN], [-KAPILI / 2, KAPILI / 2], [-ORTA / 2, ORTA / 2], [-KAPILI / 2, KAPILI / 2], [-KABIN, BOJI]];
/** Kapılar: bölüm, kapı ortası, yarı eni. İki yanda da vardır */
export const KAPILAR = [[0, 1.675, 0.47], [1, 1.955, 0.7], [1, -1.955, 0.7], [3, 1.955, 0.7], [3, -1.955, 0.7], [4, -1.675, 0.47]].map(([bol, z, en]) => ({ bol, z, en }));

// ---- yerleşim: 1., 2. ve 3. bölüm çizilir; 4. ve 5. bölüm onların yarım dönmüşüdür
const CIFT = [0.94, 0.48], TEK = [-0.93], ONE = 0, ARKA = Math.PI;        // koltuk eksenleri; baktığı yön: ONE = +z
const sira = (z, yon, xs) => xs.map(x => [x, z, yon]);
const KUR = [
  { koltuk: [...sira(-1.17, ARKA, CIFT), ...sira(-0.66, ONE, CIFT), ...sira(0.66, ARKA, CIFT), ...sira(-1.17, ARKA, TEK), ...sira(-0.66, ONE, TEK), ...sira(0.66, ARKA, TEK)],
    engel: [[0.25, DUVAR, -1.84, -0.42], [0.25, DUVAR, 0.42, 1.2], [-DUVAR, -0.68, -1.84, -0.42], [-DUVAR, -0.68, 0.42, 1.2]],
    direk: [[0.27, -0.92], [0.27, 0.92], [-0.66, -0.92], [-0.62, 1.2], [0.62, 1.2]], cam: [[0.27, DUVAR, 1.2], [-DUVAR, -0.64, 1.2]], dolap: [[0.3, DUVAR, 0.96, 1.18, 1.02], [-DUVAR, -0.7, 0.96, 1.18, 1.02]] },
  { koltuk: [...sira(-0.86, ONE, CIFT), ...sira(0.42, ARKA, CIFT), [-0.93, -0.78, Math.PI / 2], [-0.93, -0.28, Math.PI / 2]],
    engel: [[0.25, DUVAR, -1.22, -0.62], [0.25, DUVAR, 0.18, 1.22], [-DUVAR, -0.7, -1.22, -0.02], [-DUVAR, -0.62, 1.16, 1.22], [-DUVAR, -1.03, 0, 1.2], [0.82, DUVAR, 2.74, 3.1], [-DUVAR, -0.82, 2.74, 3.1], [0.82, DUVAR, -3.1, -2.74], [-DUVAR, -0.82, -3.1, -2.74]],
    direk: [[0.62, -1.2], [0.62, 1.2], [-0.62, -1.2], [-0.62, 1.2], [0.27, 0.68], [-0.66, 0.0]], cam: [[0.27, DUVAR, -1.2], [0.27, DUVAR, 1.2], [-DUVAR, -0.64, -1.2], [-DUVAR, -0.64, 1.2]], dolap: [[0.3, DUVAR, 0.72, 1.18, 0.98]] },
  { koltuk: [...sira(-1.17, ARKA, CIFT), ...sira(-0.66, ONE, CIFT), ...sira(0.66, ARKA, CIFT), ...sira(1.17, ONE, CIFT), ...sira(-1.17, ARKA, TEK), ...sira(-0.66, ONE, TEK), ...sira(0.66, ARKA, TEK), ...sira(1.17, ONE, TEK)],
    engel: [[0.25, DUVAR, -1.77, -0.42], [0.25, DUVAR, 0.42, 1.77], [-DUVAR, -0.68, -1.77, -0.42], [-DUVAR, -0.68, 0.42, 1.77]],
    direk: [[0.27, -0.92], [0.27, 0.92], [-0.66, -0.92], [-0.66, 0.92]], cam: [], dolap: [] }
];
KUR.forEach((k, i) => { const [a, b] = UCLAR[i]; k.aski = []; for (let z = a + 0.38; z < b - 0.28; z += 0.42) k.aski.push([0.44, z], [-0.44, z]); });
const don = a => Math.atan2(Math.sin(a), Math.cos(a));
const cevir = K => ({ koltuk: K.koltuk.map(([x, z, a]) => [-x, -z, don(a + Math.PI)]), engel: K.engel.map(([a, b, c, d]) => [-b, -a, -d, -c]), direk: K.direk.map(([x, z]) => [-x, -z]), aski: K.aski.map(([x, z]) => [-x, -z]), cam: K.cam.map(([a, b, z]) => [-b, -a, -z]), dolap: K.dolap.map(([a, b, c, d, h]) => [-b, -a, -d, -c, h]) });
/** Bölüm başına: koltuk [x, z, baktığı açı], engel [x0, x1, z0, z1], direk [x, z], aski [x, z], cam (rüzgârlık) [x0, x1, z], dolap [x0, x1, z0, z1, boy] */
export const PLAN = [KUR[0], KUR[1], KUR[2], cevir(KUR[1]), cevir(KUR[0])];
/** Bütün koltuklar: { bol, x, z, a }; a = bölüm eksenine göre baktığı yön (0: +z) */
export const KOLTUK = PLAN.flatMap((p, bol) => p.koltuk.map(([x, z, a]) => ({ bol, x, z, a })));
// ayakta duranların yeri: [bölüm, x, z, baktığı yön, tutunan kol (+1 / -1; 0 yok), kolun açısı]. Yerler, el askıya ya da direğe denk gelecek biçimde hesaplanmıştır
const AYAK = [[1, 0.8, 1.58, -2.16, -1, 1.78], [1, -0.77, 2.44, 2.21, 1, 1.77], [1, -0.78, -1.58, 0.94, -1, 1.72], [3, 0.92, 1.46, -1.23, 1, 1.72], [3, 0.75, -2.46, -0.88, 1, 1.69], [3, -0.8, -1.58, 0.22, 1, 1.78], [0, 0.8, 2.06, -2.6, 0, 0], [4, -0.8, -2.06, 0.5, 0, 0], [2, -0.8, 0.08, 0.98, -1, 1.74], [1, -0.78, 0.66, 0.72, -1, 1.02], [3, 0.78, -0.66, -2.42, -1, 1.02]];

/** Ayakta duran yolcular: tramvayın numarasından türetilir, odadaki herkes aynı kişileri aynı yerde görür */
export function yolcular(no) { let s = (no * 2654435761 + 977) >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 0; i < 4; i++) r(); return AYAK.filter(() => r() < 0.6).map(([bol, x, z, a, kol, aci]) => ({ bol, x, z, a, kol, aci, tip: r() })); }

/** Bir bölümün içindeki nokta → dünya. t.b: tram-tarife.js diz() çıktısı */
export function dunya(t, bol, x, y, z, c = [0, 0, 0]) { const j = bol * 5, b = t.b, s = Math.sin(b[j + 3]), k = Math.cos(b[j + 3]), sp = Math.sin(b[j + 4]), cp = Math.cos(b[j + 4]); c[0] = b[j] + k * x - sp * s * y + cp * s * z; c[1] = b[j + 1] + cp * y + sp * z; c[2] = b[j + 2] - s * x - sp * k * y + cp * k * z; return c; }
/** Dünya → bölümün içi */
export function yerele(t, bol, X, Y, Z, c = [0, 0, 0]) { const j = bol * 5, b = t.b, s = Math.sin(b[j + 3]), k = Math.cos(b[j + 3]), sp = Math.sin(b[j + 4]), cp = Math.cos(b[j + 4]), x = X - b[j], y = Y - b[j + 1], z = Z - b[j + 2]; c[0] = k * x - s * z; c[1] = -sp * s * x + cp * y - sp * k * z; c[2] = cp * s * x + sp * y + cp * k * z; return c; }

const W = [0, 0, 0], L = [0, 0, 0];
// ---- içeride yürüyüş: yürüyen, dışarıdakiyle aynı Yaya sınıfıdır (yaya.js); yalnız bulunduğu bölümün ekseninde yürür.
// Yaya'nın ekseni (x sağ, -z ileri) bölüm ekseninin yarım dönmüşüdür: x = -lx, z = -lz.
const kutu = ([x0, x1, z0, z1]) => ({ x: -(x0 + x1) / 2, z: -(z0 + z1) / 2, a: (x1 - x0) / 2, b: (z1 - z0) / 2, h: 9, y0: -9, cs: 1, sn: 0 });
/** Bölüm başına çarpışma kutuları: koltuklar ve bölmeler, yan duvarlar ve kapılar, sürücü bölmesinin duvarı, körük geçidinin yanları */
export const KUTULAR = PLAN.map((p, k) => {
  const [a, b] = UCLAR[k], K = [...p.engel, [DUVAR, DUVAR + 2, a - 2, b + 2], [-DUVAR - 2, -DUVAR, a - 2, b + 2]]; for (const [uc, yon] of [[a, -1], [b, 1]]) { const dis = [uc, uc + yon * 2].sort((x, y) => x - y); if (k === 0 && yon > 0 || k === 4 && yon < 0) K.push([-3, 3, ...dis]); else K.push([GEC, 3, ...dis], [-3, -GEC, ...dis]); }
  return K.map(kutu);
});
/** İçerideki yürüyen. ayakta: yolcular().ayak; onların da içinden geçilmez */
export function icYaya(Yaya, bol, lx, lz, ayakta = []) {
  const liste = KUTULAR.map((l, k) => [...l, ...ayakta.filter(q => q.bol === k).map(q => kutu([q.x - 0.17, q.x + 0.17, q.z - 0.17, q.z + 0.17]))]), y = new Yaya({ zemin: () => TABAN, kutular: () => liste[y.bol], yaricap: GOVDE }); y.bol = bol; y.koy(-lx, -lz, 0); return y;
}
/** Körükten geçiş: ek yerinin ortası geçilince yürüyen komşu bölümün eksenine çevrilir. Dünyadaki yeri, baktığı yön ve hızı değişmez */
export function gecis(t, y) {
  const [a, b] = UCLAR[y.bol], lz = -y.z, yeni = lz > b + KORUK / 2 ? y.bol - 1 : lz < a - KORUK / 2 ? y.bol + 1 : -1; if (yeni < 0 || yeni > 4) return false;
  dunya(t, y.bol, -y.x, TABAN, lz, W); yerele(t, yeni, W[0], W[1], W[2], L); const f = don(t.b[yeni * 5 + 3] - t.b[y.bol * 5 + 3]), c = Math.cos(f), s = Math.sin(f), vx = y.vx, vz = y.vz; y.bol = yeni; y.x = -L[0]; y.z = -L[2]; y.bas += f; y.vx = vx * c - vz * s; y.vz = vx * s + vz * c; return true;
}
/** Yürüyenin pusula yönü (rad, 0 kuzey, saat yönünde) */
export const pusula = (t, y) => y.bas + Math.PI - t.b[y.bol * 5 + 3];

/** Kapı açıkken hangi yan açılır: bölüm ekseninde x'in işareti */
export const kapiYani = t => t.yon * t.yan > 0 ? -1 : 1;
/** Dışarıdaki bir noktaya en yakın açık kapı: { kapi, uzak, x, z } */
export function enYakinKapi(t, X, Z) { let en = null; const s = kapiYani(t); KAPILAR.forEach((k, i) => { dunya(t, k.bol, s * 1.3, TABAN, k.z, W); const d = Math.hypot(W[0] - X, W[2] - Z); if (!en || d < en.uzak) en = { kapi: i, uzak: d, x: W[0], z: W[2] }; }); return en; }
/** İçeridekine en yakın kapı: { kapi, uzak } */
export function icKapi(t, bol, lx, lz) { const s = kapiYani(t); dunya(t, bol, lx, TABAN, lz, W); const x = W[0], z = W[2]; let en = 0, u = 1e9; KAPILAR.forEach((q, i) => { dunya(t, q.bol, s * 0.8, TABAN, q.z, W); const d = Math.hypot(W[0] - x, W[2] - z); if (d < u) { u = d; en = i; } }); return { kapi: en, uzak: u }; }
/** Kapının önünde, dışarıda durulacak noktalar: en iyisi önce. Kapının ortasından yanlara ve dışarı doğru */
export function inisler(t, kapi) { const q = KAPILAR[kapi], s = kapiYani(t), l = []; for (const d of [2.0, 2.4, 1.8, 2.9]) for (const y of [0, 0.7, -0.7, 1.4, -1.4]) { dunya(t, q.bol, s * d, TABAN, q.z + y, W); l.push([W[0], W[2]]); } return l; }
/** Göz yolu: binerken ve inerken kapıdan geçen yürüyüş. n: [[x, y, z], …]; köşeler yuvarlanır. nokta(u: 0-1) */
export class Yol {
  constructor(n) { this.n = n; this.b = [0]; for (let i = 1; i < n.length; i++) this.b.push(this.b[i - 1] + Math.hypot(n[i][0] - n[i - 1][0], n[i][2] - n[i - 1][2])); this.boy = this.b.at(-1); }
  _al(l, c) { const { n, b } = this; let i = 1; while (i < n.length - 1 && b[i] < l) i++; const f = b[i] > b[i - 1] ? Math.min(1, Math.max(0, (l - b[i - 1]) / (b[i] - b[i - 1]))) : 1; for (let k = 0; k < 3; k++) c[k] += (n[i - 1][k] + (n[i][k] - n[i - 1][k]) * f) / 9; }
  nokta(u, c) { const l = this.boy * u, r = Math.min(0.45, l, this.boy - l); c[0] = c[1] = c[2] = 0; for (let i = -4; i < 5; i++) this._al(l + r * i / 4, c); return c; }
}
/** İçeridekinin kapıdan çıkarken geçtiği yer: koridor, kapının önü, eşik → dünya noktaları (taban kotunda) */
export function cikisYolu(t, bol, lx, lz, kapi) {
  const q = KAPILAR[kapi], s = kapiYani(t), kor = b => b < 3 ? -0.2 : 0.2, l = [[bol, lx, lz]]; if (bol !== q.bol || Math.abs(lz - q.z) > 0.75) { l.push([bol, kor(bol), lz]); const yon = q.bol - bol; if (yon) l.push([bol, 0, UCLAR[bol][yon < 0 ? 1 : 0]], [q.bol, 0, UCLAR[q.bol][yon < 0 ? 0 : 1]]); l.push([q.bol, kor(q.bol), q.z]); } l.push([q.bol, s * 1.25, q.z]);
  return l.map(([b, x, z]) => dunya(t, b, x, TABAN, z));
}
/** Oturulacak koltuk: yürüyenin dibindeki, en çok baktığı. Yoksa -1 */
export function yakinKoltuk(y, uzak = 0.95) { let en = -1, p = -1e9; KOLTUK.forEach((q, i) => { if (q.bol !== y.bol) return; const dx = -q.x - y.x, dz = -q.z - y.z, d = Math.hypot(dx, dz); if (d > uzak) return; const s = (dx * Math.sin(y.bas) - dz * Math.cos(y.bas)) / (d || 1) - d; if (s > p) { p = s; en = i; } }); return en; }
/** Gövde kutuları (dış): yarı boy ve merkez kayması. Yayayı kenara itmek ve çakışmayı ölçmek için */
export const KUTU = [[3.425, 1.475], [KAPILI / 2, 0], [ORTA / 2, 0], [KAPILI / 2, 0], [3.425, -1.475]], EN = 1.275;
