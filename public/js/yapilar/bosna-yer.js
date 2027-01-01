// Bosna Hersek Meydanı'nda içine girilen üç dükkânın yeri ve iç düzeni. Hem model (bosna.js, bosna-ic.js) hem etkinlikler (../bosna-*.js, ../mekan-kural.js) ve sunucu buradan okur; three ve DOM bilmez.
// Yerel eksen: u doğuya, v güneye (m); başlangıç 38.01025, 32.52578 = oyunda OX, OZ. Kotlar o noktadaki zemine göredir.
export const OX = 2400.23, OZ = -15344.64;
export const BOSNA = {
  // Site Bosna: alt dükkânların döşemesi caddeyle birlikte doğuya iner; F1 teras ve üst dükkân katı, D1 dükkânların üstü
  site: { F0: u => 3.0 - (u + 61) * 0.03, F1: 6.4, D1: 10.8, KH: 3.05, ON: { u0: -80, u1: -38.5, v: -47.6 } },
  // Kıvılcım: KT kaidenin üstü, T0 kulenin ilk katı
  kiv: { KT: 5.9, T0: 5.95, KH: 3.3, u0: 28, u1: 44.5, v0: -108, v1: -54, kaf: { u0: 24, u1: 36, v0: -85, v1: -65, y: 0.5, tavan: 4.55 } }
};
/** Masa: [u, v, uzun kenarı ('u' | 'v' | 'k': kare)]. Sandalyeler: uzun masada iki uzun kenarda ikişer, karede dört yanda birer; duvara dayalı küçük masada iki */
const M = (u, v, yon = 'u', kisi = 4) => ({ u, v, yon, kisi });
/**
 * İçine girilen dükkânlar. Sıra değişmez: mekan-kural.js'teki BUFE ile aynıdır (sunucuya sıra numarası gider).
 * on: açık cephe ('g' güney, 'b' batı); kapi: [orta, en]; cam: vitrin camının altı (döşemeden); kutu: yürünmeyen yerler [u0, u1, v0, v1, yükseklik]; al: müşterinin durduğu yer ve baktığı yön; usta: çalışanın durduğu yer; ver: tepsinin alındığı yer
 */
export const DUKKAN = [
  { ad: 'durum', x0: -61.3, x1: -51.5, z0: -60, z1: -47.6, y: 2.86, tavan: 5.62, on: 'g', kapi: [-55.6, 1.9], cam: 0.55, ust: 2.5, tezgah: [-59.3, -58.5, -56.6, -49.2], usta: { u: -60, v: -52.6, bu: 1, bv: 0 }, kasiyer: { u: -59.9, v: -50.1, bu: 1, bv: 0 }, al: { u: -57.75, v: -50.4, bu: -1, bv: 0 }, ver: { u: -57.8, v: -56.1, bu: -1, bv: 0 },
    kutu: [[-59.3, -58.5, -56.6, -49.2, 1.3], [-61.3, -60.55, -58.8, -48, 1.9], [-59.3, -51.5, -60, -59.45, 0.95]], masa: [M(-52.2, -50.2), M(-52.2, -52.5), M(-52.2, -54.8), M(-52.2, -57.1), M(-55.3, -52.5), M(-55.3, -54.8), M(-55.3, -57.1)] },
  { ad: 'kahve', x0: 24, x1: 36, z0: -85, z1: -65, y: 0.5, tavan: 4.55, on: 'b', kapi: [-74.5, 2.4], cam: 0, ust: 3.86, tezgah: [32.1, 32.9, -79.6, -70.2], usta: { u: 33.6, v: -76.8, bu: -1, bv: 0 }, kasiyer: { u: 33.6, v: -72.2, bu: -1, bv: 0 }, al: { u: 31.3, v: -72.6, bu: 1, bv: 0 }, ver: { u: 31.3, v: -78.4, bu: 1, bv: 0 },
    kutu: [[32.1, 32.9, -79.6, -70.2, 1.12], [35.35, 36, -81, -69, 2.6], [32.4, 36, -85, -84.4, 0.8]], masa: [M(25.9, -82.8, 'k'), M(25.9, -79.9, 'k'), M(25.9, -69.9, 'k'), M(25.9, -67, 'k'), M(29.1, -82.8, 'k'), M(29.1, -79.9, 'k'), M(29.1, -69.9, 'k'), M(29.1, -67, 'k'), M(19.2, -87.6, 'k'), M(22.2, -87.6, 'k'), M(19.2, -84.8, 'k'), M(22.2, -84.8, 'k'), M(19.2, -81.8, 'k'), M(22.2, -81.8, 'k'), M(19.2, -67.4, 'k'), M(22.2, -67.4, 'k'), M(19.2, -64.4, 'k'), M(22.2, -64.4, 'k'), M(19.2, -61.9, 'k')], teras: 8 },
  { ad: 'cay', x0: -51.5, x1: -46.3, z0: -60, z1: -47.6, y: 2.66, tavan: 5.62, on: 'g', kapi: [-48.3, 1.7], cam: 0.55, ust: 2.7, tezgah: [-50.5, -49.8, -56.4, -50.4], usta: { u: -51, v: -53.8, bu: 1, bv: 0 }, kasiyer: { u: -51, v: -51.3, bu: 1, bv: 0 }, al: { u: -49.05, v: -51.4, bu: -1, bv: 0 }, ver: { u: -49.05, v: -55.8, bu: -1, bv: 0 },
    kutu: [[-50.5, -49.8, -56.4, -50.4, 1.25], [-51.2, -49.6, -48.75, -47.75, 1.9], [-51.5, -51.3, -57.6, -50, 2]], masa: [M(-46.95, -50.6, 'v', 2), M(-46.95, -52.7, 'v', 2), M(-46.95, -54.8, 'v', 2), M(-46.95, -56.9, 'v', 2), M(-49.4, -58.4, 'k', 4)] }
];
/** Masanın yarı ölçüleri */
export const masaBoy = m => m.yon === 'k' ? [0.38, 0.38] : m.kisi === 2 ? [0.36, 0.34] : m.yon === 'u' ? [0.62, 0.36] : [0.36, 0.62];
/** k. sandalye: yeri ve oturanın baktığı yön (birim) */
export function sandalyeYeri(m, k) {
  const [a, b] = masaBoy(m); if (m.yon === 'k') { const [bu, bv] = [[0, 1], [0, -1], [1, 0], [-1, 0]][k % 4]; return { u: m.u - bu * (a + 0.4), v: m.v - bv * (b + 0.4), bu, bv }; }
  const y = m.kisi === 2 ? (k % 2 ? -1 : 1) : k < 2 ? 1 : -1, s = m.kisi === 2 ? 0 : k % 2 ? 0.31 : -0.31; return m.yon === 'u' ? { u: m.u + s, v: m.v + y * (b + 0.42), bu: 0, bv: -y } : { u: m.u + s, v: m.v + y * (b + 0.4), bu: 0, bv: -y };
}
/** Nokta dükkânın içinde mi (yerel); pay dışarı taşma */
export const iceride = (d, u, v, pay = 0) => u > d.x0 - pay && u < d.x1 + pay && v > d.z0 - pay && v < d.z1 + pay;
/** Terasta mı: yalnız kafenin önü */
export const terasta = (u, v) => u > 17.4 && u <= 24 && v > -91 && v < -57.6;
