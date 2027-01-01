// Yürürken binilen araçlar (araba, tramvay, hat otobüsü; arkadaşın aracında yolculuk: oda-yolcu.js). Oyun döngüsü yalnız buradaki sözleşmeyi bilir; araçların kendisi araba-oyun.js, tram-oyun.js ve otobus-oyun.js içindedir.
//
// Kaynak (arabaKur / tramKur döndürür):
//   yakin(yaya)  → { ad: 'Arabaya bin', tur: 'araba', uzak: metre, bin() → binek } | null      yürüyenin yanında binilecek bir şey var mı
//   geri(kayit)  → binek | null                                                   sakla() çıktısından yeniden kurar (sayfa yenilenince)
//   guncelle?(dt)                                                                 her karede, binilmese de; kamera kurulmadan önce
//   ust?()       → kısa yazı                                                     binilmemişken üstte görünür (durakta beklenen tramvay)
// Binek:
//   tur 'araba' | 'tram' | 'otobus'; x, y, z, bas (rad, 0 kuzey, saat yönünde), surat (m/sn): haritaya, kartlara ve odaya giden yer
//   adim(dt, g)      g: { ileri, yan (−1..1), fren, kos, zipla, t: basılı tuşlar, bakX, bakY (bu karedeki bakış değişimi, rad) }
//   kamera(dt, kam)  → { fov, yakin }; kam.position ve kam.quaternion'u kendisi kurar. yakin: en yakın çizilen uzaklık (m)
//   dugme            ekrandaki düğme: 'Arabadan in'; o an inilemiyorsa ''. neden: inilemezken Enter'a verilecek yanıt
//   in()             → { x, z, bas } inilen yer, ya da null
//   bitir()          bırakırken her durumda çağrılır (inince, menüye dönünce, haritadan başka yere gidince)
//   ust()            üstteki kısa yazı; gosterge: { hiz (km/sa), vites ('P', 'R', 'N', 1-6), devir (0-1) } | null, ekran.js çizer
//   kameraDegis?()   C tuşu ve kamera düğmesi; korna?()  K tuşu ve düğmesi
//   parcalar?        [Object3D] içinde gezilen aracın bölümleri: görüntü hattı içeriyi iz bırakmadan bunlarla taşır (goruntu.js)
//   cikti?           true: iniş yürüyüşü bitti, oyun in() ile indirir (in() yürüyüşü başlatırken null döner, neden boş kalır)
//   sakla()          sayfa yenilenince geri kurmaya yetecek küçük nesne; ag() odadaki ötekilere gidecek bilgi
import { arabaKur } from './araba-oyun.js'; import { tramKur } from './tram-oyun.js'; import { otobusKur } from './otobus-oyun.js';

export class Binekler {
  /** o: { trafik, sehir, simgeler, zemin(x, z), yaya, kum, ses, mesaj, kam, sahne, cizer, gok, g, sinir, dokunmatik(), odaSaat() → sn | null, titret(v), isle(nesne) } */
  constructor(o) { this.kaynak = [arabaKur(o), tramKur(o), otobusKur(o)].filter(Boolean); }
  yakin(yaya, haric = '') { let en = null; for (const k of this.kaynak) { const y = k.yakin(yaya); if (y && !(haric && y.tur === haric) && (!en || y.uzak < en.uzak)) en = y; } return en; }
  geri(kayit) { for (const k of this.kaynak) { const b = k.geri?.(kayit); if (b) return b; } return null; }
  guncelle(dt) { for (const k of this.kaynak) k.guncelle?.(dt); }
  /** Yürürken üstteki kısa yazı: durakta beklenen tramvay */
  ust() { for (const k of this.kaynak) { const u = k.ust?.(); if (u) return u; } return ''; }
  /** Tramvay bölümünün (bol 9: otobüsün) içindeki yer → dünyadaki yer { x, y, z } ya da null: odadaki yolcular buraya çizilir */
  tramYer(no, bol, lx, lz) { for (const k of this.kaynak) if (bol === 9 ? k.otobus : k.tram) return bol === 9 ? k.yer(no, lx, lz) : k.yer(no, bol, lx, lz); return null; }
  /** Yanındaki hat otobüsünün yolcuları (is-oyun.js çizer) */
  get kisiler() { return this.kaynak.find(k => k.otobus)?.kisiler || []; }
}
