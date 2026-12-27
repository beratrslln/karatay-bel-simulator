// Bulunulan yerin adı (sokak ya da simge yapı): değişince köşedeki haritanın yanında birkaç saniye görünür.
import { sokakAdi } from './yolyuzey.js';
const SURE = 4600, BEKLE = 900;
export class YerAdi {
  /** kutu: #yerAdi, al: adlar.json'u getirir (söz), yapilar: [{ isim, x, z, r }] */
  constructor(kutu, { al, yapilar }) { this.e = kutu; this.al = al; this.yapilar = yapilar; this.A = null; this.ad = ''; this.aday = ''; this.t0 = 0; this.z = 0; this.x = this.z0 = 0; }
  /** yerde: yürüyor ya da araçta. Uçarken yalnız yakındaki yapının adı verilir */
  bul(x, z, { yerde = false, yon = null } = {}) { let en = null, d0 = 1e9; for (const y of this.yapilar) { const d = Math.hypot(y.x - x, y.z - z) - (y.r || 0); if (d < d0) { d0 = d; en = y; } } if (en && d0 < (yerde ? 6 : 260)) return en.isim; return yerde ? sokakAdi(this.A, x, z, yon) || '' : ''; }
  /** simdi: ms. Ad bir süre aynı kalınca yazılır: kavşakta iki ad arasında gidip gelmez */
  guncelle(simdi, x, z, o) {
    if (Math.hypot(x - this.x, z - this.z0) > 400) this.sifirla(); this.x = x; this.z0 = z;   // başka yere ışınlandı: eski ad kalmasın
    if (!this.A && !this.soz) this.soz = this.al().then(a => { this.A = a; }).catch(() => {}); const m = this.bul(x, z, o); if (m !== this.aday) { this.aday = m; this.t0 = simdi; return; } if (!m || m === this.ad || simdi - this.t0 < BEKLE) return;
    this.ad = m; this.e.textContent = m; this.e.classList.add('acik'); clearTimeout(this.z); this.z = setTimeout(() => this.e.classList.remove('acik'), SURE);
  }
  sifirla() { this.ad = this.aday = ''; clearTimeout(this.z); this.e.classList.remove('acik'); }
}
