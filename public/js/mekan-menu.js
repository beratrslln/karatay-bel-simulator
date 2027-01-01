// Etliekmek fırınının, büfelerin ve tramvay durağının menüsü: yemek seç, öde ve ye; istersen karşılığını çalışarak ye. Fiyatlar mekan-kural.js'te, para sunucudadır.
import { BILET, DURAK_YER, MENU, TOK_PAY } from './mekan-kural.js'; import { lira } from './kariyer-kural.js'; import { e } from './kariyer-bicim.js';
export class YemekMenu {
  /** o: { k: Kariyer, tik(), acildi(acik, sessiz), al(yemek), calis() }; al ve calis söz döndürür, olmazsa hata fırlatır */
  constructor(o) { this.o = o; this.acik = false; this.not = ''; this.kok = document.querySelector('#yemek'); this.kok.addEventListener('keydown', t => { if (['Enter', 'NumpadEnter', 'Space'].includes(t.code)) t.stopPropagation(); }); o.k.on(ne => { if (ne === 'profil' && this.acik) this.ciz(); }); }
  ac(f) { this.f = f; this.acik = true; this.not = ''; this.mesgul = false; this.kok.hidden = false; this.o.acildi(true); this.ciz(); this.kok.querySelector('.ySec button:not(:disabled)')?.focus({ preventScroll: true }); }
  kapat(sessiz = false) { if (!this.acik) return; this.acik = false; if (this.kok.contains(document.activeElement)) document.activeElement.blur(); this.kok.hidden = true; this.o.acildi(false, sessiz); }
  async _yap(f) { if (this.mesgul) return; this.mesgul = true; this.o.tik(); try { await f(); this.kapat(); } catch (h) { this.not = h.message; } this.mesgul = false; if (this.acik) this.ciz(); }
  /** Alınmış tramvay bileti: bekle, hızlı git ya da vazgeç */
  _bilet() {
    const b = this.o.bilet(); if (!b.hedef) return this.kapat(); const son = f => () => { this.o.tik(); this.kapat(); f?.(); };
    this.kok.replaceChildren(e('header', {}, e('h2', { metin: this.f.ad })), e('p', { metin: b.yazi() }), e('div', { sinif: 'satir' }, e('button', { sinif: 'cizgili', metin: 'Durağa kadar hızlı git', tikla: son(() => b.hizli()) }), e('button', { sinif: 'ana', metin: b.tramda ? 'Yolculuğa devam' : 'Tramvayı bekle', tikla: son() })), ...(b.tramda ? [] : [e('div', { sinif: 'satir' }, e('button', { sinif: 'cizgili', metin: 'Bileti bırak', tikla: son(() => b.birak()) }))]));
  }
  ciz() {
    if (this.f.tur === 'bilet') return this._bilet(); const p = this.o.k.p; if (!p) return this.kapat(); const durak = this.f.tur === 'durak', firin = this.f.tur === 'firin', L = durak ? Object.fromEntries(DURAK_YER.map((d, i) => [i, { ad: d.kisa, not: DURAK_YER[i] !== this.f && this.o.bilet?.().bilgi(DURAK_YER.indexOf(this.f), i) || '', fiyat: BILET }]).filter(([i]) => DURAK_YER[i] !== this.f)) : MENU[this.f.menu || 'etli'], az = Object.values(L).every(y => y.fiyat > p.para), t = Math.ceil(p.tok / 60000);
    this.kok.replaceChildren(e('header', {}, e('h2', { metin: this.f.ad }), e('b', { metin: lira(p.para) })), e('p', { metin: durak ? 'Nereye gidiyorsun? Bileti alınca bekleyeceğin peron işaretlenir.' : t > 0 ? `Karnın ${t} dakika daha tok.` : `Karnın tokken işlerden yüzde ${Math.round(TOK_PAY * 100)} fazla kazanırsın.` }), ...(this.not ? [e('p', { sinif: 'tNot', role: 'alert', metin: this.not })] : []),
      e('div', { sinif: 'ySec' }, ...Object.entries(L).map(([ad, y]) => e('button', { disabled: y.fiyat > p.para, tikla: () => this._yap(() => this.o.al(ad)) }, e('span', {}, e('b', { metin: y.ad }), e('small', { metin: y.not })), e('b', { metin: lira(y.fiyat) })))),
      ...(firin || az ? [e('p', { metin: !firin ? 'Paran yetmiyor.' : az ? 'Paran yetmiyor. Ustaya yardım et, yemeğin ondan olsun.' : 'İstersen ustaya yardım et, yemeğin ondan olsun.' })] : []), e('div', { sinif: 'satir' }, e('button', { sinif: 'cizgili', metin: 'Vazgeç', tikla: () => { this.o.tik(); this.kapat(); } }), ...(firin ? [e('button', { sinif: az ? 'ana' : 'cizgili', metin: 'Çalışıp ye', tikla: () => this._yap(() => this.o.calis()) })] : [])));
  }
}
