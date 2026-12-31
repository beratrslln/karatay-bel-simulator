// Odadaki ortak gün: oyun saati gerçek saatten bağımsız akar, bir oyun günü 72 gerçek dakikadır (bir oyun saati üç dakika). Sunucu (oda.mjs) ve tarayıcı aynı hesabı yapar; three ve DOM bilmez.
export const GUN_MS = 72 * 60000;
/** saat'ten ms sonra oyunda saat kaç (0–24) */
export const gunSaat = (saat, ms) => ms > 0 ? (saat + ms / GUN_MS * 24) % 24 : saat;
/** Saat farkı, gece yarısını en kısa yoldan geçerek (-12…12) */
export const saatFark = (a, b) => ((a - b) % 24 + 36) % 24 - 12;
/** Saat akarken: ışık ve gökyüzü her çağrıda, gölge güneş yeterince kayınca, yansıma küresi ve şehrin durağan gölgesi seyrek yenilenir.
 *  S: { gok, bulut(), saat, sonHava, saatKur(saat, hava) } ; aradaki durum S'de tutulur. Saat sıçradıysa ya da hava değiştiyse her şey birden kurulur (saatKur) */
export function saatAkit(S, saat, hava) {
  if (S.saat === saat && S.sonHava === hava) return; const g = S.gok, ilk = S.saat === null || Math.abs(saatFark(saat, S.saat)) > 0.6 || S.sonHava !== hava, bos = () => {}; S.saat = saat; S.sonHava = hava; if (ilk) return S.saatKur(saat, hava);
  const a = g.merkez.clone(), b = g.merkezY.clone(), y = g.g.isik.clone(); g._yansima = g.sabitYenile = bos; g.saatKur(saat, hava); delete g._yansima; delete g.sabitYenile; S.bulut?.()?.saatKur(g.g, hava); const n = performance.now(), aci = y.angleTo(g.g.isik); S.golgeAci = (S.golgeAci || 0) + aci;
  if (S.golgeAci < 0.0035) { g.merkez.copy(a); g.merkezY.copy(b); } else S.golgeAci = 0;
  if (Math.abs(saatFark(saat, S.yanSaat ?? saat)) > 0.12 && n - (S.yanAn || 0) > 260) { S.yanSaat = saat; S.yanAn = n; g._yansima(g.g); } if (Math.abs(saatFark(saat, S.sabSaat ?? saat)) > 0.3 && n - (S.sabAn || 0) > 700) { S.sabSaat = saat; S.sabAn = n; g.sabitYenile(); }
}
