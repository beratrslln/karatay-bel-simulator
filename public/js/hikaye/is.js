// Görev motoru: adımlar, hedef, kontrol noktası ve kayıt. DOM ve three bilmez; testler doğrudan çağırır.
//
// Görev: { no, ad, yer, veri?: () => başlangıç bilgisi, adim: [Adım, …] }
// Adım:  { ad, hedef?: yazı | (v, d) => yazı, yer?: [x, z] | (v, d) => [x, z] | null, sahne?: 'ad',
//          kur?(v, d), her?(dt, v, d) → true olunca biter, bitir?(v, d), ara?: true }
//        v: görevin saklanan bilgisi (yalnız düz sayı, yazı, dizi), d: dünya (oyunun verdiği araçlar)
//        sahne: adım bu ara sahneyi oynatır, bitince geçer. ara: kontrol noktası değildir, yenilenirse önceki adımdan başlar
// Kurallar: her adım yalnız v'den baştan kurulabilmelidir. Sayfa yenilenince görev, kaldığı adımın kur() işlevinden sürer.

const SURUM = 1, bos = () => ({ surum: SURUM, biten: [], izlenen: [], secim: {}, defter: [], sure: {}, acik: null, ad: '' });

/** Hikâyenin kaydı: biten görevler, izlenen sahneler, seçimler, defterdeki noktalar, yarım kalan görev */
export class Ilerleme {
  /** oku() → yazı | null, yaz(yazı) */
  constructor({ oku, yaz }) { this.yazIs = yaz; this.k = bos(); try { const h = JSON.parse(oku() || 'null'); if (h && h.surum === SURUM) for (const a in this.k) if (h[a] !== undefined && (h[a] === null || this.k[a] === null || Array.isArray(h[a]) === Array.isArray(this.k[a]) && typeof h[a] === typeof this.k[a])) this.k[a] = h[a]; } catch { /* bozuk kayıt: baştan */ } }
  yaz() { try { this.yazIs(JSON.stringify(this.k)); } catch { /* yer yok ya da izin verilmedi: oyun sürer */ } }
  bitti(no) { return this.k.biten.includes(no); }
  /** Oynanabilir mi: ilk görev ya da önceki bitmiş */
  acikMi(no) { return no === 1 || this.bitti(no - 1) || this.bitti(no); }
  get siradaki() { let n = 1; while (this.bitti(n)) n++; return n; }
  izlendi(ad) { if (!this.k.izlenen.includes(ad)) { this.k.izlenen.push(ad); this.yaz(); } }
  /** Deftere nokta: { x, z, tur, g: görev no } ; aynı yere ikinci kez konmaz */
  nokta(n) { if (this.k.defter.some(q => q.tur === n.tur && Math.hypot(q.x - n.x, q.z - n.z) < 2)) return false; this.k.defter.push({ x: Math.round(n.x * 10) / 10, z: Math.round(n.z * 10) / 10, tur: n.tur, g: n.g }); this.yaz(); return true; }
  sec(ad, v) { this.k.secim[ad] = v; this.yaz(); }
  bitir(no, sure) { if (!this.bitti(no)) this.k.biten.push(no); const e = this.k.sure[no]; if (!e || sure < e) this.k.sure[no] = Math.round(sure); this.k.acik = null; this.yaz(); }
  sifirla() { const ad = this.k.ad; this.k = bos(); this.k.ad = ad; this.yaz(); }
}

export class Gorevler {
  /** gorevler: [Görev], kayit: Ilerleme, dunya: oyunun verdiği araçlar; sahneOyna(ad) → Promise */
  constructor({ gorevler, kayit, dunya = {}, sahneOyna = async () => 'bitti', bitince = () => {}, degisti = () => {} }) { Object.assign(this, { gorevler, kayit, dunya, sahneOyna, bitince, degisti }); this.g = null; this.i = -1; this.v = null; this.sure = 0; this.nesil = 0; }
  get acik() { return !!this.g; }
  get simdi() { return this.g?.adim[this.i] || null; }

  /** adim verilmezse baştan. Dönüş: başladı mı */
  basla(no, { adim = 0, veri = null, sure = 0 } = {}) { const g = this.gorevler.find(q => q.no === no); if (!g || !this.kayit.acikMi(no)) return false; this.birak(); if (g.duzen && veri && veri.duzen !== g.duzen) { veri = null; adim = 0; } /* görevin adımları değişti: eski yarım kayıt baştan açılır */ this.g = g; this.v = veri || g.veri?.() || {}; this.sure = sure; this._gec(Math.min(Math.max(0, adim | 0), g.adim.length - 1)); return true; }
  /** Yarım kalan görevi sürdürür (sayfa yenilenince ya da Devam et denince) */
  surdur() { const a = this.kayit.k.acik; return a && this.gorevler.some(q => q.no === a.no) ? this.basla(a.no, { adim: a.adim, veri: a.veri && structuredClone(a.veri), sure: a.sure || 0 }) : false; }
  /** Son kontrol noktasına döner (düşünce, araç devrilince) */
  yeniden() { return this.surdur(); }

  _gec(i) {
    const g = this.g, n = ++this.nesil; this.i = i; if (i >= g.adim.length) { const { no } = g, sure = this.sure; this.g = null; this.i = -1; this.kayit.bitir(no, sure); this.degisti(); this.bitince(no, sure); return; }
    const a = g.adim[i]; if (!a.ara) { this.kayit.k.acik = { no: g.no, adim: i, veri: structuredClone(this.v), sure: Math.round(this.sure) }; this.kayit.yaz(); }
    const kur = () => {
      if (n !== this.nesil) return; this.dunya.muzik?.gorev?.(g, i); a.kur?.(this.v, this.dunya); if (n !== this.nesil) return; this.degisti();
      if (a.sahne) Promise.resolve(this.sahneOyna(a.sahne)).then(s => { if (n !== this.nesil) return; if (s !== 'birakildi') { this.kayit.izlendi(a.sahne); this._bitir(); } }); else if (!a.her) this._bitir();
    };
    const s = a.agir ? this.dunya.perdeIn?.() : null; if (s) s.then(kur); else kur();   // agir: sahnesinden önce koca bir yer kurulur; perde inmeden kurulsa ekran saniyelerce donar. Perde zaten inikse beklenmez
  }
  /** Adımın ortasında kontrol noktası: v'deki ilerleme (biten konteynerler gibi) kayda geçer */
  kaydet() { const k = this.kayit.k.acik; if (!k || !this.g) return; k.veri = structuredClone(this.v); k.sure = Math.round(this.sure); this.kayit.yaz(); }
  _bitir() { const a = this.simdi, n = this.nesil; a.bitir?.(this.v, this.dunya); if (n === this.nesil) this._gec(this.i + 1); }

  adim(dt) { const a = this.simdi; if (!a) return; if (a.sahne) return; this.sure += dt; const n = this.nesil; if (a.her?.(dt, this.v, this.dunya) === true && n === this.nesil) this._bitir(); }

  /** Görevden çıkar; kayıt durur, sonra sürdürülebilir. Açık adım kurduklarını toplasın diye birak() çağrılır */
  birak() { const a = this.simdi; if (!a) return; this.nesil++; a.birak?.(this.v, this.dunya); this.g = null; this.i = -1; this.degisti(); }

  _al(ne) { const a = this.simdi, q = a?.[ne]; return typeof q === 'function' ? q(this.v, this.dunya) : q ?? null; }
  get hedef() { return this._al('hedef') || ''; }
  get yer() { return this._al('yer'); }
}
