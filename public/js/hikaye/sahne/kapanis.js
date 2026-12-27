// İki sonun ortak kapanışı (28. saniyeden 67'ye): kamera yükselir, sokaklar ışığa döner, bütün şehir tek ekran olur; lambalar uçtan ortaya söner, çizgiler noktalara, noktalar tek noktaya çekilir.
// Anlar müziğindir (beste.js → FINAL): 28 kalkış, 42 bütün şehir, 52,5 karar, 62 tek nota, 67 son.
// Son görüntü açılış filminin aynasıdır: orada karanlıkta kürek sesi, tek ışık ve "Yeni Adet" vardı; burada şehir o tek ışığa döner, ad yeniden yazılır, ışık söner, karanlıkta kürek sesi kalır.
import { aksam, perdeCiz, yurut } from '../gorev/g9.js'; import { KALP } from '../meydan/isik-sehir.js';
export const AN = { kalkis: 28, tam: 42, karar: 52.5, nokta: 62, sure: 67 };
const { sin, cos, min, max, pow, PI } = Math, sik = v => min(1, max(0, v)), kar = (a, b, t) => a + (b - a) * t; export const yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Kalkış kamerası. o: { x, y, z: bakılan yer (y yerden), bas, uz, yan, y0, mercek } → sinema anahtarları */
export function kalkis(o) { const l = [], S = AN.sure - AN.kalkis; for (let t = 0; t <= S + 1e-6; t += 0.5) { const w = yum(0, 13.4, t), yuk = o.y0 + 4300 * pow(w, 3.4) + 26 * t * yum(9, 16, t), az = o.bas * (1 - yum(2, 9.5, t)), uz = o.uz + 7 * yum(0, 5, t) + yuk * 0.62 * yum(1.5, 6, t) * (1 - yum(6, 14.2, t)), yan = o.yan * (1 - yum(2, 7, t)), g = yum(3.5, 11, t), hx = kar(o.x, KALP[0], g), hz = kar(o.z, KALP[1], g); l.push([t, hx - sin(az) * uz + cos(az) * yan, yuk, hz + cos(az) * uz + sin(az) * yan, hx, o.y * (1 - g), hz, kar(o.mercek, 31, yum(0, 8, t))]); } return l; }
/** Açılış anlatısının cevabı (acilis.js: "Kimse bunun nasıl olduğunu sormaz."); iki son da bunu paylaşır */
export const ANLATI = [[43.4, 46.6, 'Bir şehir her gece kirlenir.'], [47.2, 50.4, 'Her sabah temiz uyanır.'], [54.4, 58.0, 'Nasıl olduğunu artık soran var.']];
const baslik = d => d.e.baslik.replaceChildren(Object.assign(document.createElement('h2'), { textContent: 'Yeni Adet' }), Object.assign(document.createElement('span'), { className: 'sIsik' }));
/** Işıklar: T filmin saniyesi */
export function isikli(d, T, dt) {
  const G = d.hik.G, I = G?.I; if (!I) return; if (!I.ust) { I.havada(G.m.grup); } const u = I.u; I.adim(dt); I.ust.visible = T > AN.kalkis; u.guc.value = 1.15 * yum(AN.kalkis + 2, AN.kalkis + 8, T) * (1 - 0.0 * T); u.kalin.value = kar(1.1, 1.75, yum(31, 41, T)); I.dalga(kar(-300, 9000, pow(sik((T - AN.kalkis - 2.5) / 10.5), 1.6))); u.akis.value = 1 - yum(AN.karar - 2, AN.karar + 1, T);
  I.karart(0.30 * yum(34, 42, T) + 0.70 * yum(AN.karar - 1.5, AN.karar + 5, T)); u.topla.value = yum(AN.karar, AN.karar + 5, T); u.tek.value = yum(AN.karar + 4.6, AN.nokta, T); if (T > AN.nokta) u.guc.value = 1.15 * (1 + 0.5 * Math.exp(-(T - AN.nokta) * 2.2)) * (1 - yum(AN.nokta + 1.6, AN.sure - 0.6, T));
}
export async function sonKur(d, secim) { const h = d.hik; await h.hazirla(9); d.v.kendi = !h.G; h.oyuncu.mod = null; const G = aksam(h.v || {}, h, { kalabalik: false }); if (G.m.kisi) { G.m.kisi.birak(); G.m.kisi = null; } await G.isikS; G.I?.dalga(1e5); h.isci.grup.visible = true; h.isci.elHedef('sag', null).elHedef('sol', null); d.v.secim = secim; d.v.eskiB = [...d.e.baslik.childNodes]; baslik(d); return G; }
export function sonTopla(d) { const h = d.hik; d.e.baslik.replaceChildren(...(d.v.eskiB || [])); if (d.v.kendi && !h.acik) { h.temizlik?.(); h.temizlik = null; h.isci.grup.visible = false; } else if (h.G?.I?.ust) h.G.I.ust.visible = false; }
/** Son çekim: kalkıştan karanlığa */
export const kapan = (o, her) => ({ sure: AN.sure - AN.kalkis, zemin: true, yakin: 0.05, el: 0, bag: !!o.bag, kam: kalkis(o), her(d, t, dt) { const T = AN.kalkis + t; if (t < 12) her?.(d, T, dt); yurut(d.hik, dt); isikli(d, T, dt); for (const [i, k] of [65.5, 66.5].entries()) if (T > k && !(d.v.kurek & 1 << i)) { d.v.kurek |= 1 << i; d.hik.ses1?.('kurek', { g: 0.75 - 0.2 * i, hiz: 0.9 }); } } });
export const IZ = { perde: [[0, 1], [1.8, 0], [66, 0], [67, 1]], serit: [[0, 1], [67, 1]], lamba: [[0, 0], [AN.karar - 1, 0], [AN.karar + 5.5, 13.6], [67, 13.6]], ses: [[0, 0.35], [28, 0.3], [36, 0.05], [42, 0], [67, 0]], baslik: [[0, 0], [62.1, 0], [63.1, 1], [65.6, 1], [66.4, 0]] };
export { perdeCiz, PI };
