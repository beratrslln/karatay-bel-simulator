// Kahramanın adı: 8. görevde ilk kez sorulur, tek satır ve bir düğme. Boş bırakılırsa oyun ona "Usta" der.
const kalem = (e, s, ...c) => { const o = document.createElement(e); if (s) o.className = s; o.append(...c); return o; };
/** Yazılanı temizler: baştaki boşluk, uzun ad, küçük harfle başlayan ad */
export function adDuzelt(s) { const t = String(s ?? '').replace(/[^\p{L}\p{M}' .-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim(); return t ? t.split(' ').map(k => k ? k[0].toLocaleUpperCase('tr') + k.slice(1) : k).join(' ') : 'Usta'; }
/** d.defterE'nin yerine geçer: açıkken oyuncu girdisi sıfırdır. Dönüş: söz → ad */
export function adSor(d, soru = 'Kayda adını yazacağım. Adın ne?') {
  return new Promise(son => {
    const g = kalem('input'), b = kalem('button', '', 'Tamam'), f = kalem('form', '', g, b), l = kalem('label', '', soru), k = kalem('div', 'cAd', l, f); g.id = 'cAdYaz'; l.htmlFor = g.id; g.maxLength = 14; g.autocomplete = 'off'; g.spellcheck = false; g.setAttribute('enterkeyhint', 'done'); b.type = 'submit'; const eski = d.defterE; let bitti = false;
    const kapat = ad => { if (bitti) return; bitti = true; d.defterE = eski; k.classList.remove('acik'); setTimeout(() => k.remove(), 320); d.imlec?.(true); son(ad); }; d.defterE = { acik: true, kapat: () => kapat(null) }; f.addEventListener('submit', q => { q.preventDefault(); g.blur(); kapat(adDuzelt(g.value)); }); k.addEventListener('keydown', q => q.stopPropagation()); d.imlec?.(false); (d.kok || document.body).append(k); requestAnimationFrame(() => k.classList.add('acik')); if (matchMedia('(pointer: fine)').matches) setTimeout(() => g.focus(), 60);
  });
}
