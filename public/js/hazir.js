// Hazır dokular: ilk açılışta çizilip sıkıştırılan dokular tarayıcıda (IndexedDB) saklanır, sonraki açılışlarda yeniden üretilmeden karta gider.
// Kayıtlar şehrin damgasına (DUNYA) bağlıdır; şehrin, yapıların ya da jetin dosyaları değişince eskiler silinir, hikâye ya da menü değişince kalır. Depo açılamazsa oyun her zamanki gibi kendisi üretir.
const AD = 'konya-hazir', KUTU = 'doku', soz = i => new Promise((t, h) => { i.onsuccess = () => t(i.result); i.onerror = () => h(i.error); });
export class Hazir {
  /** damga: sürüm ve ekran kartı bilgisi; değişince bütün kayıtlar geçersizdir. alan: indexedDB (testte sahtesi) */
  constructor(damga, alan = globalThis.indexedDB) { this.damga = damga; this.alan = alan; this.db = null; this.dolu = false; this.yazilan = 0; this.gecerli = () => true; this.acilis = Promise.race([this._ac(), new Promise(r => setTimeout(r, 4000))]).catch(() => { this.db = null; });   // yanıt vermeyen depo oyunu bekletmez
    this.isabet = 0; this.kacan = 0; }
  async _ac() {
    if (!this.damga || !this.alan) return; const i = this.alan.open(AD, 1); i.onupgradeneeded = () => i.result.createObjectStore(KUTU); const db = await soz(i); db.onversionchange = () => { db.close(); this.db = null; };
    const s = db.transaction(KUTU, 'readwrite').objectStore(KUTU), d = await soz(s.get('damga')); if (d !== this.damga) { await soz(s.clear()); await soz(s.put(this.damga, 'damga')); this.bos = true; } this.db = db;
  }
  /** Bir yapının saklanan dokuları (sırayla); yoksa null */
  async oku(ad) { await this.acilis; if (!this.db || this.bos) return null; try { const k = this.db.transaction(KUTU).objectStore(KUTU), d = soz(k.get('damga')), v = await soz(k.get(ad)), r = await d === this.damga ? v : null; if (r) this.isabet++; else this.kacan++; return r || null; } catch { return null; } }
  /** Yeni üretileni hemen yazar (yazarken veri kopyalanır, çağıran onu serbestçe bırakabilir). Yer yetmezse sessizce vazgeçilir */
  // gecerli: ekran kartı bağlantısı koptuysa okunan dokular boştur, saklanmaz. Damga başka sekmede değiştiyse yazılan geri alınır
  sakla(ad, veri) { if (!this.db || this.dolu || !this.gecerli()) return; try { const t = this.db.transaction(KUTU, 'readwrite', { durability: 'relaxed' }); t.onabort = () => { this.dolu = true; }; const k = t.objectStore(KUTU); k.put(veri, ad); k.get('damga').onsuccess = e => { if (e.target.result !== this.damga) t.abort(); }; this.yazilan++; } catch { this.dolu = true; } }
}
