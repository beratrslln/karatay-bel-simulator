// Oyundaki cep telefonu: ana ekranda uygulamalar, içinde kariyer, cüzdan, kimlik, kişiler, mesajlar, mağaza ve ayarlar. Para ve iş kuralları sunucudadır, burası gösterir ve ister.
// Yeni uygulama eklemek için UYGULAMA listesine bir satır ve SAYFA'ya bir işlev yazılır.
import { BASAMAK, BELGE, ILK, ILK_TAMAM, ILK_TL, KIYAFET, MESLEK, SOZ, engel, lira, seviyeXp } from './kariyer-kural.js'; import { e, figur, gorunumSec, kimlikKarti } from './kariyer-bicim.js'; import { sureKisa } from './taksi.js';
const cizim = { kariyer: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', cuzdan: 'M4 7h14v12H4zM4 7l11-3v3M18 11h3v4h-5v-4z', kimlik: 'M3 6h18v12H3zM8 13a2 2 0 100-4 2 2 0 000 4zM5 16c0-3 6-3 6 0M14 10h4M14 14h4', harita: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14', kisiler: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-7 12-7 12 0M16 6a3 3 0 010 5M17 14c3 0 4 2 4 5', mesajlar: 'M4 5h16v11H11l-5 4v-4H4z', magaza: 'M8 4l-5 4 2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0z', ayarlar: 'M5 7h9M18 7h1M16 9V5M5 12h1M10 12h9M8 14v-4M5 17h7M16 17h3M14 19v-4' };
/** [ad, yazı, renk] */
export const UYGULAMA = [['kariyer', 'Kariyer', '#1f8f86'], ['cuzdan', 'Cüzdan', '#3d7a46'], ['kimlik', 'Kimlik', '#8a3340'], ['harita', 'Harita', '#b98a2e'], ['kisiler', 'Kişiler', '#3c5fa8'], ['mesajlar', 'Mesajlar', '#c4612f'], ['magaza', 'Mağaza', '#7a4a96'], ['ayarlar', 'Ayarlar', '#555a60']];
const simge = ad => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', cizim[ad]); s.append(p); return s; };
const uzakYaz = m => m > 950 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(m / 10) * 10 + ' m', saatYaz = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

export class Telefon {
  /** o: { k: Kariyer, oda, konum(), harita(), odaAc(), profilAc(), yolcuVar(), acilir(), acildi(acik), tik(), mesaj, kum } */
  constructor(o) {
    this.o = o; this.k = o.k; this.sayfa = ''; this.acik = false; this.kisi = 0; this.not = ''; const T = this.kok = document.querySelector('#telefon'); this.saat = e('time'); this.para = e('b'); this.govde = e('div', { sinif: 'tGovde' }); this.ana = e('button', { sinif: 'tAna', 'aria-label': 'Ana ekran', tikla: () => { o.tik(); this.sayfa ? this.git('') : this.kapat(); } });
    T.replaceChildren(e('div', { sinif: 'tUst' }, this.saat, this.para), this.govde, this.ana); this.dugme = document.querySelector('#dTel'); this.dugme.addEventListener('click', t => { t.currentTarget.blur(); this.degis(); });
    T.addEventListener('click', t => { const b = t.target.closest('button'); if (b && t.detail) b.blur(); }); T.addEventListener('keydown', t => { if (t.code === 'Enter' || t.code === 'NumpadEnter' || t.code === 'Space') t.stopPropagation(); });
    // yazı yazarken tuşlar oyunu sürmez
    T.addEventListener('focusin', t => { if (t.target.matches('input')) { o.kum.etkin = false; o.kum.t.clear(); } }); T.addEventListener('focusout', t => { if (t.target.matches('input') && this.acik) o.kum.etkin = true; });
    this.k.on((ne, v) => { if (ne === 'mesaj') { if (this.acik && this.sayfa === 'mesajlar' && this.kisi === v.kim) this.k.okunmamis = 0; else o.mesaj(`${v.ad}: ${SOZ[v.soz] || ''}`, 4); } this.rozet(); if (this.acik && !(this.sayfa === 'magaza' && ne !== 'profil') && !this.kok.contains(document.activeElement?.closest?.('input'))) this.ciz(); });
  }
  /** Odada oyunun saati, değilken gerçek saat */
  _saat() { return this.o.saat?.() || saatYaz(Date.now()); }
  rozet() { const n = this.k.okunmamis; if (n) this.dugme.dataset.n = n; else delete this.dugme.dataset.n; }
  degis() { this.acik ? this.kapat() : this.ac(); }
  ac(sayfa = this.sayfa) { if (!this.o.acilir()) return; this.acik = true; this.kok.hidden = false; this.dugme.setAttribute('aria-expanded', 'true'); this.o.tik(); this.o.acildi(true); this.git(sayfa); if (this.k.jeton && !this.k.p) this.k.al(); }
  /** sessiz: oyun kipi değişti (duraklatma, menü): fare geri kilitlenmez */
  kapat(sessiz = false) { if (!this.acik) return; document.activeElement?.closest?.('#telefon') && document.activeElement.blur(); this.acik = false; this.kok.hidden = true; this.dugme.setAttribute('aria-expanded', 'false'); this.o.acildi(false, sessiz); }
  /** Esc: önce ana ekrana, sonra cebe */
  geri() { if (this.sayfa) this.git(''); else this.kapat(); }
  git(s) { this.sayfa = s; this.not = ''; this.sor = ''; this.dene = null; this.ciz(); this.govde.scrollTop = 0; if (s === 'cuzdan' && this.k.p) this.k.iste('hareketler').then(v => { this.hareketler = v.hareketler; if (this.sayfa === s) this.ciz(); }, () => {}); if (s === 'mesajlar') { this.k.okunmamis = 0; this.rozet(); } }
  /** Yarım saniyede bir: saat, süre ve uzaklıklar */
  tazele() { if (!this.acik) return; const s = this._saat(); if (this.saat.textContent !== s) this.saat.textContent = s; const g = this.govde.querySelector('[data-sure]'); if (g) g.textContent = this._sure(); for (const u of this.govde.querySelectorAll('[data-uzak]')) { const m = this._uzak(+u.dataset.uzak); if (u.textContent !== m) u.textContent = m; } }
  async yap(is, o, tamam) { this.not = ''; try { const v = await this.k.iste(is, o); this.o.tik(); tamam?.(v); return v; } catch (h) { this.not = h.message; } finally { if (this.acik) this.ciz(); } }
  ciz() {
    const p = this.k.p, y = this.govde.scrollTop; this.saat.textContent = this._saat(); this.para.textContent = p ? lira(p.para) : ''; this.kok.dataset.sayfa = this.sayfa || 'ana'; const S = this.sayfa; if (!S) { this.govde.replaceChildren(...this._ana(p)); return; }
    const ad = UYGULAMA.find(u => u[0] === S)[1], ic = !p && S !== 'harita' && S !== 'kisiler' ? this._profilsiz() : this['_' + S](p); this.govde.replaceChildren(e('header', {}, e('button', { sinif: 'tGeri', 'aria-label': 'Geri', tikla: () => { this.o.tik(); S === 'mesajlar' && this.kisi ? (this.kisi = 0, this.ciz()) : this.git(''); } }), e('h2', { metin: ad })), this.not && e('p', { sinif: 'tNot', role: 'alert', metin: this.not }), ...ic.filter(Boolean)); this.govde.scrollTop = y;
    for (const q of this.govde.childNodes) if (q.nodeType === 3) q.remove();
  }
  _ana(p) {
    const g = p?.gorev, ust = p ? e('button', { sinif: 'tKisi', tikla: () => { this.o.tik(); this.git(g ? 'kariyer' : 'kimlik'); } }, figur(p.gorunum), e('span', {}, e('b', { metin: p.ad }), e('small', { metin: g ? `${MESLEK[g.meslek].ad}, iş sürüyor` : `${MESLEK[p.meslek].ad}, ${p.seviye}. seviye` }))) : e('button', { sinif: 'tKisi', tikla: () => { this.o.tik(); this.o.profilAc(); } }, e('span', {}, e('b', { metin: 'Karataylı kartını çıkar' }), e('small', { metin: 'Meslek seçmek ve para kazanmak için' })));
    const ilk = p && this.o.oda.ag.ortak && !(p.ilk & ILK_TAMAM) && e('div', { sinif: 'tKutu tIlk' }, e('h3', { metin: 'İlk günün' }), e('ol', {}, ...ILK.map(([, m], i) => e('li', { sinif: p.ilk >> i & 1 ? 'bitti' : '', metin: m }))), e('small', { metin: `Hepsi bitince ${lira(ILK_TL)} senin` }));
    return [ust, ...(ilk ? [ilk] : []), e('nav', { sinif: 'tUygulama', 'aria-label': 'Uygulamalar' }, ...UYGULAMA.map(([ad, m, r]) => e('button', { stil: { '--r': r }, 'data-n': ad === 'mesajlar' && this.k.okunmamis || undefined, tikla: () => { this.o.tik(); if (ad === 'harita') { this.kapat(true); this.o.harita(); } else this.git(ad); } }, simge(ad), e('span', { metin: m }))))];
  }
  _profilsiz() { return [e('p', { metin: 'Bunun için bir Karataylı kartın olmalı.' }), e('button', { sinif: 'ana', metin: 'Kartımı çıkar', tikla: () => this.o.profilAc() })]; }
  _odasiz() { return e('div', { sinif: 'tKutu' }, e('p', { metin: 'İş yapmak için menüde Online’dan şehre gir. Arkadaşınla bir odada da çalışabilirsin.' }), e('button', { sinif: 'ana', metin: 'Oda kur ya da gir', tikla: () => this.o.odaAc() })); }
  get odada() { return this.o.oda.ag.durum === 'bagli'; }
  _sure() { const s = this.k.kalan(); return s > 0 ? sureKisa(s) + ' kaldı' : 'Süre bitti'; }
  _uzak(no) { const o = this.o.oda.bul(no), k = this.o.konum(), y = o?.yaya || o?.jet; return y && k ? uzakYaz(Math.hypot(y.x - k.x, y.z - k.z)) : ''; }
  // ---------------------------------------------------------------- uygulamalar
  _kariyer(p) {
    const g = p.gorev, a = seviyeXp(p.seviye), b = seviyeXp(p.seviye + 1), M = MESLEK[p.meslek], l = [e('div', { sinif: 'tSeviye' }, e('b', { metin: `${p.seviye}. seviye` }), e('small', { metin: `Sonraki seviyeye ${b - p.xp} deneyim` }), e('progress', { max: b - a, value: p.xp - a, 'aria-label': 'Seviye ilerlemesi' }))];
    l.push(e('div', { sinif: 'tKutu' }, e('h3', { metin: M.ad }), e('p', { metin: g ? 'İş sürüyor. İşaretli yere git.' : M.not }), g && e('p', { sinif: 'tSure', 'data-sure': true, metin: this._sure() }), !this.odada ? null : g ? e('button', { sinif: 'cizgili', metin: 'İşi bırak', tikla: () => this.yap('birak') }) : p.meslek === 'taksi' ? e('p', { metin: 'Bir arabaya bin, el eden yolcunun yanında dur.' }) : e('button', { sinif: 'ana', metin: 'İş al', tikla: () => this.yap('isAl', {}, () => { this.git(''); this.kapat(); }) }))); if (!this.odada) l.push(this._odasiz());
    for (let bas = 1; bas <= 5; bas++) {
      const m = Object.entries(MESLEK).filter(([, q]) => q.bas === bas && !q.gizli), bl = BELGE[m[0][1].belge], var_ = !bl || p.belgeler.includes(m[0][1].belge); l.push(e('h3', { sinif: 'tBaslik' }, BASAMAK[bas], e('small', { metin: bas === 1 ? 'Herkese açık' : `${m[0][1].sev}. seviye, ${bl.ad.toLocaleLowerCase('tr')}` })));
      if (bl && !var_ && bl.hazir) l.push(e('button', { sinif: 'tSatir', disabled: p.seviye < bl.sev || p.para < bl.fiyat, tikla: () => this.yap('belge', { belge: m[0][1].belge }) }, e('b', { metin: `${bl.ad} al` }), e('span', { metin: p.seviye < bl.sev ? `${bl.sev}. seviyede` : lira(bl.fiyat) })));
      for (const [ad, q] of m) { const n = engel(ad, p), sec = p.meslek === ad; l.push(e('button', { sinif: 'tSatir', disabled: !!n, 'aria-pressed': String(sec), tikla: () => { if (!sec) this._meslek(p, ad); } }, e('b', { metin: q.ad }), e('span', { metin: sec ? 'Şu anki işin' : n || 'Seç' }))); }
    } return l;
  }
  async _meslek(p, ad) { if (p.meslek === 'taksi' && !this.o.yolcuVar()) await this.k.iste('birak').catch(() => {}); return this.yap('meslek', { meslek: ad }); }
  _cuzdan(p) { const l = this.hareketler || []; return [e('div', { sinif: 'tPara' }, e('small', { metin: 'Bakiyen' }), e('b', { metin: lira(p.para) })), e('h3', { sinif: 'tBaslik', metin: 'Son hareketler' }), l.length ? e('ul', { sinif: 'tListe' }, ...l.map(h => e('li', {}, e('span', {}, h.neden, e('small', { metin: new Date(h.an).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' ' + saatYaz(h.an) })), e('b', { sinif: h.tutar > 0 ? 'arti' : '', metin: (h.tutar > 0 ? '+' : '−') + lira(Math.abs(h.tutar)) })))) : e('p', { metin: 'Henüz hareket yok. İlk işini Kariyer’den al.' })]; }
  _kimlik(p) { const s = Object.entries(p.sayi); return [kimlikKarti(p, MESLEK[p.meslek].ad), e('h3', { sinif: 'tBaslik', metin: 'Belgeler' }), e('p', { metin: p.belgeler.map(b => BELGE[b].ad).join(', ') || 'Henüz belgen yok. Ehliyet 3. seviyede alınır.' }), e('h3', { sinif: 'tBaslik', metin: 'Bitirdiğin işler' }), s.length ? e('ul', { sinif: 'tListe' }, ...s.map(([ad, n]) => e('li', {}, e('span', { metin: MESLEK[ad]?.ad || ad }), e('b', { metin: String(n) })))) : e('p', { metin: 'Henüz iş bitirmedin.' })]; }
  _kisiler(p) {
    const ag = this.o.oda.ag, l = this.odada ? [...ag.oyuncular.values()].filter(o => o.no !== ag.no) : []; if (!this.odada) return [this._odasiz()];
    return [p && e('button', { sinif: 'tSatir', tikla: () => this.yap('cagri', {}, () => { this.not = 'Taksiciye haber gitti. Yolda bekle.'; }) }, e('b', { metin: 'Taksi çağır' }), e('span', { metin: 'Müsait taksiciye' })), !l.length && e('p', { metin: `Şu an yalnızsın. Arkadaşın ${ag.kod} koduyla gelebilir.` }),
      ...l.map(o => { const q = this.k.kartlar.get(o.no); return e('div', { sinif: 'tKutu tArkadas' }, q ? figur(q.gorunum) : null, e('div', {}, e('b', { metin: q?.ad || o.ad }), e('small', { metin: q ? `${MESLEK[q.meslek]?.ad || ''}, ${q.seviye}. seviye` : 'Kartı yok' }), e('small', { 'data-uzak': o.no, metin: this._uzak(o.no) })), e('div', { sinif: 'satir' }, e('button', { sinif: 'cizgili', metin: 'Yanına git', tikla: () => { this.kapat(); this.o.oda.yanina(o.no); } }), p && q && e('button', { sinif: 'cizgili', metin: 'Mesaj', tikla: () => { this.kisi = o.no; this.git('mesajlar'); } }))); })];
  }
  _mesajlar() {
    const K = this.k, ad = no => K.kartlar.get(no)?.ad || this.o.oda.ag.oyuncular.get(no)?.ad || 'Oyuncu'; if (!this.odada) return [this._odasiz()]; const n = [...K.kartlar.keys()].filter(no => no !== this.o.oda.ag.no);
    if (!this.kisi || !K.kartlar.has(this.kisi)) { this.kisi = 0; return n.length ? n.map(no => { const s = K.mesajlar.findLast(m => m.kim === no); return e('button', { sinif: 'tSatir', tikla: () => { this.kisi = no; this.ciz(); } }, e('b', { metin: ad(no) }), e('span', { metin: s ? SOZ[s.soz] : 'Mesaj yaz' })); }) : [e('p', { metin: 'Mesaj atabileceğin kimse yok.' })]; }
    return [e('h3', { metin: ad(this.kisi) }), e('ol', { sinif: 'tSohbet' }, ...K.mesajlar.filter(m => m.kim === this.kisi).slice(-8).map(m => e('li', { sinif: m.ben ? 'ben' : '', metin: SOZ[m.soz] }))), e('div', { sinif: 'tSoz' }, ...SOZ.map((s, i) => e('button', { metin: s, tikla: () => { const kim = this.kisi; this.yap('mesaj', { kime: kim, soz: i }, () => K.mesajEkle({ kim, soz: i, an: Date.now(), ben: true })); } })))];
  }
  _magaza(p) { const g = this.dene || p.gorunum; return [e('div', { sinif: 'tMagaza' }, figur(g), e('div', {}, e('b', { metin: KIYAFET[g.kiyafet].ad }), e('small', { metin: 'Bakiyen ' + lira(p.para) }))), gorunumSec({ g, urunler: p.urunler, cinsDegisir: true, degis: y => { this.dene = y; this.yap('duzenle', { gorunum: y }, () => { this.dene = null; }); }, al: (u, giy) => this.yap('satinal', { urun: u }, giy) })]; }
  _ayarlar(p) {
    const ad = e('input', { type: 'text', maxlength: 16, value: p.ad, 'aria-label': 'Takma adın', autocomplete: 'off', spellcheck: 'false' });
    return [e('h3', { sinif: 'tBaslik', metin: 'Takma adın' }), e('div', { sinif: 'tAlan' }, ad, e('button', { sinif: 'cizgili', metin: 'Kaydet', tikla: () => this.yap('duzenle', { ad: ad.value }, () => { this.not = 'Adın değişti.'; }) })), e('h3', { sinif: 'tBaslik', metin: 'Kurtarma kodu' }), e('p', { metin: 'Başka cihazda ya da tarayıcı temizlenince profiline bu kodla dönersin. Yeni kod alınca eskisi geçmez.' }), this.kod && e('p', { sinif: 'tKod', metin: this.kod }), e('button', { sinif: 'cizgili', metin: this.kod ? 'Yeni kod al' : 'Kod al', tikla: () => this.yap('kodYeni', {}, v => { this.kod = v.kod; }) }),
      e('h3', { sinif: 'tBaslik', metin: 'Profili sil' }), this.sor === 'sil' ? e('div', { sinif: 'tKutu' }, e('p', { metin: 'Paran, seviyen ve belgelerin silinir, geri gelmez.' }), e('div', { sinif: 'satir' }, e('button', { sinif: 'cizgili', metin: 'Vazgeç', tikla: () => { this.sor = ''; this.ciz(); } }), e('button', { sinif: 'cizgili tSil', metin: 'Profilimi sil', tikla: () => this.yap('sil', {}, () => { this.kod = ''; this.git(''); }) }))) : e('button', { sinif: 'cizgili', metin: 'Profilimi sil', tikla: () => { this.sor = 'sil'; this.ciz(); } })];
  }
}
