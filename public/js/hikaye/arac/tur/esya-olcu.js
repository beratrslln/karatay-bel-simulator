// Hem ağ tanımının (işçi) hem oyunun kullandığı ölçüler
/** 770 litrelik konteyner. pim: çatala oturan milin yeri, yogunluk: kg/m³ (evsel çöp, sıkışmamış) */
export const KONTEYNER = { en: 1.26, derinlik: 0.78, agiz: 1.22, taban: 0.27, yukseklik: 1.37, pim: [0.63, 1.04, 0], pimUc: 0.705, mentese: [0, 1.255, 0.395], tekerlek: 0.1, kutle: 72, hacim: 0.77, yogunluk: 190, tekerYerleri: [[0.44, 0.1, -0.235], [-0.44, 0.1, -0.235], [0.44, 0.1, 0.235], [-0.44, 0.1, 0.235]] };
/** Devrik ağacın gövde ekseni */
export const govdeYol = [[0, 0.24, 2.55], [0.03, 0.2, 1.7], [-0.02, 0.21, 0.6], [0.05, 0.26, -0.6], [0.0, 0.33, -1.7], [-0.08, 0.42, -2.6]];
/** Dalların gövdedeki yeri: [yol boyunca t, yan] — esya.js de kullanır */
export const DAL_YER = [[2.2, 1], [2.9, -1], [3.5, 1], [4.1, -1], [4.6, 1]];
export const dalNoktasi = i => { const [t, s] = DAL_YER[i], k = Math.min(govdeYol.length - 2, Math.floor(t)), u = t - k, a = govdeYol[k], b = govdeYol[k + 1]; return [a[0] + (b[0] - a[0]) * u + s * 0.13, a[1] + (b[1] - a[1]) * u + 0.06, a[2] + (b[2] - a[2]) * u]; };
