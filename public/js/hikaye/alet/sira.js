// Çizim sırası: yakın çekimde ekranı kaplayan görev nesnesi dünyadan ÖNCE çizilir. three aynı sıradakileri malzeme numarasına göre dizer; dünyanın malzemeleri daha eski olduğu için
// yer ve şehir önce boyanır, sonra masanın, elin altında kalırdı: aynı piksel iki, üç kez hesaplanırdı. Görüntü değişmez (yalnız saydam olmayan ağlar taşınır), derinlik sınaması arkada kalanı ucuza eler.
//   onceCiz(kok, n): kok'un altındaki, sırası verilmemiş saydam olmayan ağlara n sırasını verir. Küçük sayı önce çizilir
export const SIRA = { isci: -6, ufak: -5, masa: -4, arac: -3, buyuk: -2 };
export function onceCiz(kok, n = SIRA.masa) { kok?.traverse(o => { if (!o.isMesh || o.renderOrder) return; const m = Array.isArray(o.material) ? o.material : [o.material]; if (m.some(q => !q || q.transparent)) return; o.renderOrder = n; }); return kok; }
