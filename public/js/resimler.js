// Oyundan çekilmiş tam HD kareler (medya/*.webp). odak: konunun karedeki yeri (yüzde), dar yere sığınca orası görünür.
// on: öznenin (jet) saydam katmanı da var, arka plandan ayrı kayar. kay: açılıştaki ağır hareket [x %, y %, ölçek] → [x %, y %, ölçek]
export const RESIM = {
  sabah: { odak: [38, 55], kay: [[1.5, 0.5, 1.05], [-1.3, -0.4, 1.09]] },
  mevlana: { odak: [52, 48], kay: [[-1.3, 0.6, 1.05], [1.3, -0.6, 1.1]] },
  firtina: { odak: [38, 50], kay: [[-1.2, 0.4, 1.09], [1.2, -0.2, 1.05]] },
  aziziye: { odak: [46, 38], kay: [[0, 1.2, 1.05], [0, -1.1, 1.11]] },
  perde: { odak: [46, 72], kay: [[0, -0.5, 1.03], [0, 0.6, 1.11]] },
  kultur: { odak: [54, 52], kay: [[1.5, 0.3, 1.06], [-1.5, -0.3, 1.08]] },
  hukumet: { odak: [40, 55], kay: [[-1.5, 0, 1.06], [1.4, 0, 1.08]] },
  bilim: { odak: [58, 55], kay: [[0, 0.6, 1.1], [0, -0.4, 1.03]] },
  medrese: { odak: [40, 50], kay: [[1.2, 0.9, 1.08], [-1, -0.7, 1.05]] },
  kapu: { odak: [54, 50], kay: [[-1.4, 0.4, 1.05], [1.4, -0.4, 1.09]] },
  ince: { odak: [52, 50], kay: [[1.3, 0, 1.05], [-1.3, 0, 1.09]] },
  sema: { odak: [52, 50], kay: [[-1.4, 0.4, 1.08], [1.2, -0.3, 1.05]] },
  su: { odak: [57, 50], kay: [[0, 1.4, 1.06], [0, -1.2, 1.09]] },
  kamyon: { odak: [40, 50], kay: [[1.6, 0, 1.05], [-1.4, -0.4, 1.09]] },
  yol: { odak: [55, 55], kay: [[-1.2, 0, 1.06], [1.2, 0, 1.08]] },
  cay: { odak: [50, 45], kay: [[0.8, 0.8, 1.04], [-0.8, -0.8, 1.1]] },
  carsi: { odak: [52, 55], kay: [[0, 0.6, 1.03], [0, -0.6, 1.12]] },
  kar: { odak: [54, 55], kay: [[-1.4, 0, 1.06], [1.4, 0.4, 1.09]] },
  agac: { odak: [46, 50], kay: [[1.4, 0, 1.06], [-1.4, 0, 1.08]] },
  tanker: { odak: [50, 50], kay: [[-1.5, 0.3, 1.06], [1.3, -0.3, 1.08]] },
  meydan: { odak: [8, 50], kay: [[1.8, 0, 1.07], [-1.6, 0, 1.07]] },
  belediye: { odak: [52, 45], kay: [[0, 1, 1.04], [0, -1, 1.1]] },
  isikli: { odak: [50, 50], kay: [[0, 0, 1.12], [0, 0, 1.03]] },
  oturan: { odak: [34, 60], kay: [[1.4, 0.6, 1.1], [-1, -0.4, 1.04]] },
  safak: { on: true, odak: [28, 40], kay: [[1.6, 0.4, 1.05], [-1.4, -0.4, 1.09]] },
  gece: { on: true, odak: [58, 45], kay: [[-1.6, 0, 1.06], [1.4, 0, 1.09]] },
  stad: { on: true, odak: [44, 45], kay: [[1.4, 0.6, 1.08], [-1.4, -0.6, 1.06]] },
  alaeddin: { on: true, odak: [62, 45], kay: [[-1.4, 0.4, 1.07], [1.4, -0.4, 1.07]] },
  kol: { on: true, odak: [58, 42], kay: [[-1.2, -0.4, 1.05], [1.2, 0.4, 1.1]] },
  iki: { on: true, odak: [47, 45], kay: [[1.2, 0, 1.06], [-1.2, 0.4, 1.08]] },
  inis: { on: true, odak: [62, 42], kay: [[0, -0.6, 1.02], [0, 0.6, 1.12]] },
  hadra: { odak: [48, 45], kay: [[0, 1.2, 1.09], [0, -0.8, 1.04]] },
  tramvay: { odak: [46, 50], kay: [[-1.4, 0.4, 1.06], [1.4, -0.4, 1.08]] },
  serafettin: { odak: [70, 45], kay: [[1.4, 0.4, 1.06], [-1.2, -0.4, 1.08]] },
  cadde: { odak: [48, 50], kay: [[0, 0.4, 1.03], [0, -0.6, 1.13]] },
  'gece-cadde': { odak: [46, 50], kay: [[1.5, 0, 1.06], [-1.5, 0, 1.08]] },
  araba: { odak: [58, 55], kay: [[1.2, 0.4, 1.05], [-1.2, 0, 1.09]] }
};
export const yol = (ad, on = false) => new URL(`../medya/${ad}${on ? '-on' : ''}.webp`, import.meta.url).href;
const cozulen = new Map();
/** Resmi indirir ve çözer; hazır olunca <img> verir. Aynı kare ikinci kez istenirse tarayıcının önbelleğinden gelir */
export async function resimAl(ad, on = false) { const i = new Image(); i.decoding = 'async'; i.alt = ''; i.draggable = false; i.src = yol(ad, on); await i.decode(); return i; }
/** Birkaç resmi önceden ısıtır: listede gezerken beklenmesin */
export const isit = l => { for (const ad of l) if (RESIM[ad] && !cozulen.has(ad)) cozulen.set(ad, [resimAl(ad).catch(() => null), RESIM[ad].on ? resimAl(ad, true).catch(() => null) : null]); };
/** Bir kareyi kutu olarak kurar: arka plan ve varsa ayrı duran özne */
export async function kareYap(ad) { const r = RESIM[ad], [a, o] = await Promise.all([resimAl(ad), r.on ? resimAl(ad, true).catch(() => null) : null]), e = document.createElement('div'); e.className = 'kare'; e.dataset.ad = ad; e.style.setProperty('--ox', r.odak[0] / 100); e.style.setProperty('--oy', r.odak[1] / 100); a.className = 'arka'; e.append(a); if (o) { o.className = 'on'; e.append(o); } return e; }

// ---- menünün saatli resimleri: aynı kameradan n saat (geceden gündüze), uçaklar ayrı katman. ucak: [sol %, üst %, en %, boy %] ----
export { SAHNE_RESMI } from './menu-resim.js';
/** i: kaçıncı saat, u: kaçıncı uçak (-1 arka plan), kucuk: telefon için 1280 en */
export const sahneYol = (ad, i, u = -1, kucuk = false) => new URL(`../medya/saat/${kucuk ? 'k/' : ''}${ad}-${i}${u < 0 ? '' : '-u' + u}.webp`, import.meta.url).href;
