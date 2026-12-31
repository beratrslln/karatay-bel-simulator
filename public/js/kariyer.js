// Online kariyerin tarayıcıdaki yanı: jetonu saklar, sunucuya (kariyer.mjs) sorar, odadakilerin kartlarını ve gelen mesajları tutar. DOM ve three bilmez.
const ZAMAN = 8000;
export class Kariyer {
  /** ag: OdaAg. oku/yaz: kalıcı küçük kayıt. getir: fetch */
  constructor({ ag, oku, yaz, adres = './kariyer', getir = (...a) => fetch(...a) }) {
    Object.assign(this, { ag, oku, yaz, adres, getir }); this.p = null; this.jeton = oku('kariyer') || ''; this.kartlar = new Map(); this.mesajlar = []; this.okunmamis = 0; this.cagri = null; this._dinle = new Set(); this._sira = Promise.resolve(); this.an = 0; this.dene = 2000;
    ag.on('durum', e => { if (e.durum === 'bagli') this.tanit(); else if (e.durum === 'kapali') { this.kartlar.clear(); this.cagri = null; this._yay('kart'); } }); ag.on('gitti', e => { this.kartlar.delete(e.oyuncu.no); this._yay('kart'); }); ag.on('kariyer', m => this._geldi(m));
  }
  /** f(ne, veri): 'profil' | 'kart' | 'mesaj' | 'cagri' */
  on(f) { this._dinle.add(f); return () => this._dinle.delete(f); }
  _yay(ne, veri) { for (const f of [...this._dinle]) try { f(ne, veri); } catch (h) { console.error(h); } }
  tanit() { this.ag.kariyerYolla(this.jeton || null); }
  _geldi(m) {
    const ad = this.kartlar.get(m.kim)?.ad || this.ag.oyuncular.get(m.kim)?.ad || 'Oyuncu';
    if (m.ne === 'kart') { if (m.kart) this.kartlar.set(m.no, m.kart); else this.kartlar.delete(m.no); this._yay('kart'); } else if (m.ne === 'mesaj') { const v = { kim: m.kim, ad, soz: m.soz, an: Date.now(), ben: false }; this.mesajEkle(v); this.okunmamis++; this._yay('mesaj', v); } else if (m.ne === 'cagri') { this.cagri = { kim: m.kim, ad, x: m.x, z: m.z }; this._yay('cagri', this.cagri); }
  }
  mesajEkle(v) { this.mesajlar.push(v); if (this.mesajlar.length > 60) this.mesajlar.shift(); }
  /** İstekler sırayla gider: yanıtlar birbirini geçip eski parayı göstermez. Hata: { message, kod } */
  iste(is, o = {}) { const s = this._sira.then(() => this._iste(is, o)); this._sira = s.catch(() => {}); return s; }
  async _iste(is, o, kez = 0) {
    let y, v; try { y = await this.getir(this.adres, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...o, is, jeton: this.jeton || undefined }), signal: AbortSignal.timeout(ZAMAN) }); v = await y.json(); } catch { throw Object.assign(new Error('Sunucuya ulaşılamadı. Bağlantını kontrol et.'), { kod: 'ag' }); }
    if (v.kod === 'hazir' && kez < 12) { await new Promise(r => setTimeout(r, this.dene)); return this._iste(is, o, kez + 1); }   // sunucu uykudan yeni kalktı, kayıt iniyor
    if (!y.ok || v.hata) { if (v.kod === 'profil' && this.jeton && is !== 'kurtar') this._jetonYaz(''); if (v.kod === 'profil') { this.p = null; this._yay('profil'); } throw Object.assign(new Error(v.hata || 'Bir sorun oldu.'), { kod: v.kod }); }
    if (v.jeton) { this._jetonYaz(v.jeton); this.tanit(); } if (v.silindi) { this._jetonYaz(''); this.p = null; } else if (v.profil) { this.p = v.profil; this.an = performance.now(); } this._yay('profil', v); return v;
  }
  _jetonYaz(j) { this.jeton = j; this.yaz('kariyer', j); }
  /** Kayıtlı profili getirir; yoksa null. Sunucuya ulaşılamazsa profil var sayılır, sonra yeniden sorulur */
  async al() { if (!this.jeton) return null; if (this.p) return this.p; try { return (await this.iste('al')).profil; } catch { return null; } }
  /** Görevin kalan süresi (sn); eksiye düşünce geç kalınmıştır */
  kalan() { const g = this.p?.gorev; return g ? (g.kalan - (performance.now() - this.an)) / 1000 : 0; }
}
