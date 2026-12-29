// Sahneler arası geçiş perdesi: sıradaki sahne hazırlanırken ekranda donmuş kare değil, kısa bir kararma durur. Solma ekran kartında yürür; işlemci meşgulken de takılmaz.
//
//   await gecis.in();            // kararır; ağır iş ancak bundan sonra başlar
//   … sahneyi kur, derle …
//   await gecis.duzgun(kart);    // ilk kareler perdenin arkasında çizilir: takılan varsa burada takılır
//   gecis.ac();
//
// Perde inikken oyun ve film ilerlemez; kare de çizilmez, yalnız duzgun() beklerken çizilir (cizilir). Derlenmemiş programla çizilen tek kare oyunu saniyelerce durdururdu. Sıra numarası: in() ya da ac() çağrılınca eski bekleyişler sonuçsuz kalır.
import { resimAl } from '../resimler.js';
const SURE = 240, IYI = 120, bekle = ms => new Promise(r => setTimeout(r, ms));
/** Hikâye açılırken perdede, görev listesinde ve Kaynaklar'da yazar */
export const KURGU = 'Bu hikâyedeki kişiler, olaylar ve konuşmalar kurgudur. Gerçek kişilerle ve kurumların işleyişiyle ilgisi yoktur.';
export class Gecis {
  constructor(kok = document.body) { const e = this.e = document.createElement('div'), y = document.createElement('span'); e.className = 'gecisPerde'; e.hidden = true; e.setAttribute('role', 'status'); y.textContent = 'Hazırlanıyor'; e.append(y); const u = this.uyari = document.createElement('p'); u.className = 'gecisKurgu'; u.textContent = KURGU; u.hidden = true; e.append(u); kok.append(e); this.kapali = this.cizilir = this.kara = false; this.no = 0; this.say = 0; this.iyi = 0; this.soz = null; }
  /** Uzun bekleyişte siyah yerine bölümün resmi durur, ağır ağır yaklaşır (hareketi ekran kartı yürütür). Perde kalkınca gider */
  async resim(ad) { if (this.ad === ad) return; this.ad = ad; this.uyari.hidden = !ad; this.uyariT = performance.now(); this.r?.remove(); this.r = null; if (!ad) return; const i = await resimAl(ad).catch(() => null); if (!i || this.ad !== ad) return; i.className = 'gecisResim'; this.r = i; this.e.prepend(i); }
  /** Kurgu uyarısı perdede okunacak kadar kalır; hazırlık daha uzun sürdüyse hiç beklemez */
  async oku(ms = 4500) { if (this.uyari.hidden || !this.kara) return; const k = this.uyariT + ms - performance.now(); if (k > 0) await bekle(k); }
  /** hemen: görüntü zaten siyahsa solma beklenmez. Tam kararınca çözülür */
  in(hemen = false) {
    if (this.kara) return this.soz; if (!this.kapali) { this.kapali = true; this.cizilir = false; this.no++; } this.kara = true; const e = this.e; clearTimeout(this.z); e.classList.toggle('hemen', hemen); e.hidden = false; void e.offsetWidth; e.classList.add('acik'); return this.soz = bekle(hemen ? 34 : SURE + 40);   // iki kare payı: siyah ekrana gerçekten çıksın
  }
  /** Kesmesiz geçiş: son kare ekranda durur; hazırlık bu kadar ms'yi aşarsa kararır */
  tut(ms = 300) { if (this.kapali) return; this.kapali = true; this.cizilir = false; const no = ++this.no; clearTimeout(this.b); this.b = setTimeout(() => { if (no === this.no && this.kapali) this.in(); }, ms); }
  /** Çizilen her kareden sonra; ms: bir önceki kareden bu yana geçen süre */
  kare(ms) { if (!this.kapali) return; this.say++; this.iyi = ms < IYI ? this.iyi + 1 : 0; }
  /** Sahne hazır: kareler perdenin arkasında çizilir, akmaya başlayınca çözülür. kart: ekran kartının sırası boşalınca çözülen söz. Dönüş: perde hâlâ bu geçişin mi */
  async duzgun(kart = null, enCok = 4000) {
    const no = this.no, bas = performance.now(), gecti = () => no !== this.no || performance.now() - bas > enCok; this.say = this.iyi = 0; this.cizilir = true; while (this.say < 1 && !gecti()) await bekle(12); await kart?.().catch(() => {});
    this.say = this.iyi = 0; while (this.iyi < 2 && this.say < 10 && !gecti()) await bekle(12); if (no !== this.no || !this.kapali) return false; this.cizilir = false; return true;
  }
  ac() { this.no++; clearTimeout(this.b); if (!this.kapali) return; this.kapali = this.cizilir = false; this.soz = null; if (!this.kara) return; this.kara = false; const e = this.e; e.classList.remove('acik', 'hemen'); this.z = setTimeout(() => { e.hidden = true; this.resim(null); }, SURE + 60); }
}
