// Entrika (tasarim/entrika.md): bulunan ipuçları deftere yazılır, "Kim?" sayfasında biri daire içine alınır. Kayıt seçimlerin yanında durur: secim['iz-ad'], secim.suphe.
export const IZ = {
  'eski-acemi': 'Benden önce de bir Acemi varmış. Çok sorarmış. Sonra sormaz olmuş.',
  'zehra-defter': 'Zehra Teyze: “O da defter tutardı.” Kim?',
  deklansor: 'Herkes güldü. Biri çayına hiç dokunmadı.',
  'acik-telsiz': 'Kanalda biri daha vardı. Çay kaşığı sesi geldi.',
  yedi: 'Büro “yedi ölçer” dedi. Yedi… Sekizinciyi Nermin de biliyordu.',
  kagat: 'Müdür “Bana öyle bir kâğıt gelmedi” dedi.',
  cekmece: 'Tuncay sormadan cevap verdi: “Evrak çoktu.”'
};
export const KISILER = [['nermin', 'Nermin'], ['tuncay', 'Tuncay'], ['cemal', 'Cemal Usta']];
export const izler = secim => Object.keys(IZ).filter(a => secim['iz-' + a]);
const kalem = (e, s, ...c) => { const o = document.createElement(e); if (s) o.className = s; o.append(...c); return o; };
/** Elle çizilmiş daire: başı sonu tam buluşmaz */
const daire = n => { const p = []; for (let i = 0; i <= 40; i++) { const a = -2.4 + i / 40 * 6.75, r = 1 + Math.sin(a * 3 + n) * 0.022 + i * 0.0016; p.push(`${(50 + Math.cos(a) * 46 * r).toFixed(1)} ${(50 + Math.sin(a) * 40 * r).toFixed(1)}`); } return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M${p.join('L')}"/></svg>`; };

export class IzEkran {
  /** o: { kok, ses(ad) } */
  constructor(o) { Object.assign(this, o); this.acik = false; }
  /** Köşede kısa not: ipucu yazıldı */
  bildir(metin) { this.not?.remove(); const e = this.not = kalem('div', 'izNot', kalem('b', '', 'Deftere yazıldı'), kalem('span', '', metin)); e.setAttribute('role', 'status'); this.kok.append(e); this.ses?.('kalem-cizgi'); requestAnimationFrame(() => e.classList.add('acik')); setTimeout(() => { e.classList.remove('acik'); setTimeout(() => e.remove(), 500); }, 5200); }
  /** Defterde bir soru, yazılanlar ve seçenekler: biri daire içine alınır, sonra kapatılır. Dönüş: seçilenin adı */
  ac({ soru, satir = [], secenek, dugme = 'Defteri kapat' }) {
    this.acik = true; const son = kalem('button', 'dKapat', dugme), k = kalem('div', 'izAdlar'), s = kalem('div', 'kSayfa izSayfa', kalem('h2', '', soru), ...satir.map(m => kalem('p', '', m)), k, son), e = this.e = kalem('div', 'dEkran', s); son.type = 'button'; son.disabled = true; let sec = null; k.setAttribute('role', 'radiogroup'); k.setAttribute('aria-label', soru);
    const D = secenek.map(([ad, yazi], n) => { const d = kalem('button', 'izAd'); d.type = 'button'; d.innerHTML = daire(n * 2.1); d.append(yazi); d.setAttribute('role', 'radio'); d.setAttribute('aria-checked', 'false'); d.onclick = () => { if (sec === ad) return; sec = ad; for (const q of D) q.setAttribute('aria-checked', String(q === d)); son.disabled = false; this.ses?.('kalem-cizgi'); }; k.append(d); return d; });
    this.kok.append(e); this.ses?.('defter-kapak'); requestAnimationFrame(() => e.classList.add('acik')); D[0].focus({ preventScroll: true });
    return new Promise(r => { this.coz = r; son.onclick = () => { this.ses?.('defter-kapak'); this.kapat(sec); }; });
  }
  kapat(v = null) { if (!this.acik) return; this.acik = false; const e = this.e; e.classList.remove('acik'); setTimeout(() => e.remove(), 320); const c = this.coz; this.coz = null; c?.(v); }
}
