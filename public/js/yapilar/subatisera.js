// Ziraat Fakültesi'nin batısındaki seralar ve çam dikim alanı: altı sera, bekçi kulübesi, toprak servis yolu, İsmet Paşa Caddesi köşesindeki ağaç öbeği, caddenin güneyinde sıra sıra çamlar.
// Kaynak: uydu görüntüsü (38.03004,32.50913 çevresi). Tahmin: seraların yüksekliği ve uç duvarları, kulübenin kapı penceresi.
import { PI } from './su-ortak.js';
import { AGAC, Bati, BT, sera } from './subati-ortak.js';

export const OSM = ['w526274282', 'w526274283', 'w526274284', 'w526274285', 'w526274286'], AGAC_YOK = 0.95;
export const PARK_YOK = [[...BT(-212, 424), ...BT(-84, 424), 6]];

export function kur() {
  const s = new Bati(38.0298, 32.508765, 6353), F = s.eksen(0), F3 = s.eksen(3), n = l => s.nok(F, l), q = (a, b) => F.f(a, b), cim = (l, renk, ek = 0.03) => s.cimlik(n(l), { ek, renk, bordur: false }), yer = (l, renk, ek = 0.08) => s.meydan(n(l), renk, { ek, tur: 'plak' });
  // ---------- toprak: kuru ot, çakıllı servis alanı ----------
  cim([[-213.4, 428], [-136.2, 428], [-136.2, 540], [-213.4, 540]], '#5f5738');
  yer([[-180, 440], [-172, 428.4], [-120, 428.4], [-120.6, 433], [-136, 438], [-136, 444], [-164, 446], [-184, 447]], '#85725c'); yer([[-187, 476], [-182.4, 447], [-181.8, 524], [-187, 524]], '#7d6c55'); yer([[-161.8, 478], [-136.4, 478], [-136.4, 482], [-161.8, 484]], '#7a6852'); yer([[-158, 519], [-136.4, 518.4], [-136.4, 527], [-148, 527], [-148, 540], [-158, 540]], '#85725c');
  // ---------- seralar ----------
  const naylon = '#a9ada6', cam = '#7c8a88', eski = '#8d9089';
  sera(s, F3, -201.4, -187.6, 477, 515.6, 2, { h: 2.6, renk: naylon }); sera(s, F3, -181, -163.4, 447.4, 516, 2, { h: 2.9, renk: eski }); sera(s, F3, -159, -137, 483, 517.6, 3, { renk: '#5f6c6b' }); sera(s, F3, -161.4, -145.6, 448, 477, 3, { renk: cam }); sera(s, F3, -144, -128.4, 446, 476, 3, { renk: naylon }); sera(s, F3, -185.4, -149.4, 526.4, 534.8, 6, { h: 2.4, renk: eski });
  // ---------- bekçi kulübesi ----------
  { const H = [-191, -181.4, 434, 443], k = s.yer(F, -186, 438.6) + 0.2; s.yapi(n([[H[0], H[2]], [H[1], H[2]], [H[1], H[3]], [H[0], H[3]]]), k - 1.6, k + 2.9, { renk: '#b9b6aa', dam: 0, par: 0, yuz: yl => s.ritim(yl, 1, yl.L - 1, 2, [[k + 1, k + 2.1]], { ad: 1, en: 1.1 }) }); s.kirma(F, ...H, k + 2.9, 1.9, { renk: '#9c4f2e', sacak: 0.6 }); }
  // ---------- çitler ----------
  s.tel(n([[-212.6, 429.4], [-212.6, 527]]), { boy: 1.8 }); s.tel(n([[-212.6, 429.4], [-178, 429]]), { boy: 1.8 }); s.tel(n([[-166, 429], [-121, 429.6]]), { boy: 1.8 }); s.calilik(n([[-211, 431], [-180, 430.6]]), 1.6, 1.5, '#3d5a27', '#5a5f31');
  // ---------- ağaçlar: köşedeki sık öbek, cadde boyu, sera araları ----------
  s.serp([BT(-211, 433), BT(-193, 433), BT(-193, 460), BT(-211, 462)], 4.4, [[5, 'cam', 6.4, AGAC.sedir], [3, 'cam', 7, AGAC.cam], [2, 'cinar', 5, AGAC.akasya]]);
  s.agacSira([BT(-210, 464), BT(-208.6, 538)], 6.2, 5.6, 'cam', AGAC.cam); s.serp([BT(-206, 518), BT(-188, 518), BT(-188, 538), BT(-206, 538)], 5, [[2, 'cam', 5.6, AGAC.sedir], [2, 'cinar', 4.6, AGAC.akasya], [1, 'cali', 1.4, { renk: '#6a5a34' }]]); s.agacSira([BT(-162, 480.4), BT(-140, 480)], 5, 3.6, 'cinar', AGAC.akasya); s.agacSira([BT(-176, 431.4), BT(-124, 431.6)], 9, 4.6, 'cinar', AGAC.akasya);
  // ---------- caddenin güneyi: sıra sıra çam dikimi ----------
  cim([[-213.4, 421.6], [-71, 421.6], [-71, 407], [-79, 352], [-213.4, 337]], '#5a5232'); { const C = [[-212, 338.6], [-212, 413], [-76, 410], [-83.4, 354]], ic = (a, b) => { let k = false; for (let i = 0, j = 3; i < 4; j = i++) if (C[i][1] > b !== C[j][1] > b && a < (C[j][0] - C[i][0]) * (b - C[i][1]) / (C[j][1] - C[i][1]) + C[i][0]) k = !k; return k; }; for (let a = -210; a < -74; a += 5.4) for (let b = 340; b < 414; b += 4.5) { const A = a + (s.r() - 0.5) * 1.1, B = b + (s.r() - 0.5) * 1.1; if (!ic(A, B) || s.r() < 0.06) continue; s.agaclar([[...BT(A, B), 5.6 + s.r() * 2.4, 'cam', s.r() < 0.22 ? { ...AGAC.sedir, x: 0.85 } : { ...AGAC.cam, x: 0.9 }]]); } }
  for (const a of [-196, -160, -124, -90]) s.yolLamba(...q(a, 422.6), PI / 4 + PI, { boy: 8 });
  return s.bitir();
}
