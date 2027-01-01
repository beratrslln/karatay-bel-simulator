// Online kariyerin kuralları: meslekler, seviye, belge, ücret, mağaza, hazır sözler. Hem sunucu (kariyer.mjs) hem tarayıcı kullanır; DOM ve three bilmez.
// Para ve deneyim yalnız sunucuda yazılır; tarayıcı bu dosyadan yalnız göstereceğini hesaplar.

import { TOK_PAY } from './mekan-kural.js';
/** bas: basamak. hazir: false olanlar telefonda "yakında" görünür */
export const MESLEK = {
  kurye: { ad: 'Yaya kurye', bas: 1, sev: 1, belge: null, xp: 20, hazir: true, not: 'Paketi al, süresinde kapıya bırak' },
  temizlik: { ad: 'Temizlik görevlisi', bas: 1, sev: 1, belge: null, xp: 20, hazir: true, not: 'Çöpleri topla, konteynere at' },
  park: { ad: 'Park bahçe görevlisi', bas: 1, sev: 1, belge: null, xp: 20, hazir: true, not: 'Kaldırımdaki çiçekleri sula' },
  taksi: { ad: 'Taksici', bas: 2, sev: 3, belge: 'ehliyet', xp: 35, hazir: true, araba: true, not: 'El eden yolcuyu al, gideceği yere bırak' },
  arabaKurye: { ad: 'Arabalı kurye', bas: 2, sev: 3, belge: 'ehliyet', xp: 35, hazir: true, araba: true, not: 'Uzak adreslere arabayla paket taşı' },
  copcu: { ad: 'Çöp kamyonu', bas: 3, sev: 6, belge: 'isMakinesi', xp: 60, hazir: true, not: 'Konteynerleri kamyona boşalt, yerine koy' },
  yol: { ad: 'Yol tamiri', bas: 3, sev: 6, belge: 'isMakinesi', xp: 60, hazir: true, not: 'Çukurları asfaltla, sıkıştır, yolu aç' },
  kar: { ad: 'Kış bakımı', bas: 3, sev: 6, belge: 'isMakinesi', xp: 60, hazir: true, not: 'Buz tutan yollara tuz at' },
  ambulans: { ad: 'Ambulans', bas: 4, sev: 10, belge: 'uzman', xp: 90, hazir: true, not: 'Hastayı al, sarsmadan hastaneye yetiştir' },
  otobus: { ad: 'Otobüs şoförü', bas: 4, sev: 10, belge: 'uzman', xp: 90, hazir: true, not: 'Hattında sür, duraklarda yolcu indir, bindir' },
  pilot: { ad: 'Pilot', bas: 5, sev: 15, belge: 'lisans', hazir: false },
  sef: { ad: 'Ekip şefi', bas: 5, sev: 15, belge: 'lisans', hazir: false },
  firin: { ad: 'Fırında yardım', bas: 0, sev: 1, belge: null, xp: 10, hazir: true, gizli: true },   // meslek değildir: etliekmek fırınında yemeğin karşılığı çalışılır
  sinavIs: { ad: 'İş makinesi sınavı', bas: 0, sev: 6, belge: null, xp: 0, hazir: true, gizli: true }, sinavUzman: { ad: 'Uzmanlık sınavı', bas: 0, sev: 10, belge: null, xp: 0, hazir: true, gizli: true }   // is-kural.js SINAV
};
export const BASAMAK = ['', 'Başlangıç', 'Sürücü', 'Ekip', 'Uzman', 'Usta'];
export const BELGE = {
  ehliyet: { ad: 'Ehliyet', fiyat: 750, sev: 3, hazir: true },
  isMakinesi: { ad: 'İş makinesi belgesi', fiyat: 2500, sev: 6, hazir: true },
  uzman: { ad: 'Uzmanlık eğitimi', fiyat: 6000, sev: 10, hazir: true },
  lisans: { ad: 'Usta lisansı', fiyat: 15000, sev: 15, hazir: false }
};

/** n. seviyeye gelmek için gereken toplam deneyim */
export const seviyeXp = n => 35 * (n - 1) * n;
export const seviye = xp => { let n = 1; while (seviyeXp(n + 1) <= xp) n++; return n; };
/** Meslek yapılamıyorsa nedeni, yapılabiliyorsa boş */
export function engel(ad, p) {
  const m = Object.hasOwn(MESLEK, ad) && MESLEK[ad]; if (!m || m.gizli) return 'Böyle bir meslek yok'; if (!m.hazir) return 'Yakında'; if (seviye(p.xp) < m.sev) return `${m.sev}. seviyede açılır`;
  return m.belge && !p.belgeler.includes(m.belge) ? `${BELGE[m.belge].ad} gerekir` : '';
}

// ---------------------------------------------------------------- ücret
export const BONUS = 0.2;   // aynı işi yapan arkadaş varken
const beslik = v => Math.round(v / 5) * 5, VARDIYA_UCRET = { copcu: [240, 25, 1.2], yol: [260, 25, 1.2], kar: [180, 45, 1.2], otobus: [330, 35, 1.25], ambulans: [320, 60, 1.35] };   // [taban, km başına, zamanında katsayısı]; puan: sürüş ve özen, 1–5
/** m: teslim yolunun kuş uçuşu boyu, hizli: süresinde mi, birlikte: aynı işte arkadaş var mı. taksi: puan 1–5, acele yolcu, gec */
export function ucret(ad, { m = 0, hizli = false, birlikte = false, puan = 5, acele = false, gec = false, tok = false } = {}) {
  let t = 0; if (ad === 'kurye') t = (30 + m * 0.07) * (hizli ? 1.25 : 1); else if (ad === 'temizlik') t = hizli ? 70 : 55; else if (ad === 'park') t = hizli ? 65 : 50; else if (ad === 'arabaKurye') t = (60 + m * 0.035) * (hizli ? 1.25 : 1);
  else if (ad === 'taksi') t = (40 + m * 1.35 / 1000 * 32) * (0.7 + puan * 0.08) * (gec ? 0.7 : acele ? 1.35 : 1);
  else if (Object.hasOwn(VARDIYA_UCRET, ad)) { const [taban, km, sure] = VARDIYA_UCRET[ad]; t = (taban + m / 1000 * km) * (hizli ? sure : 1) * (0.7 + puan * 0.06); }
  return beslik(t * (1 + (birlikte ? BONUS : 0) + (tok ? TOK_PAY : 0)));
}

// ---------------------------------------------------------------- görünüş ve mağaza
/** Kıyafetler sivil.js'in kişileridir. fiyat 0: baştan açık */
export const KIYAFET = {
  kapusonlu: { cins: 'erkek', ad: 'Kapüşonlu', fiyat: 0 }, hirkali: { cins: 'erkek', ad: 'Hırka', fiyat: 0 }, ogrenci: { cins: 'erkek', ad: 'Sırt çantalı', fiyat: 200 }, montlu: { cins: 'erkek', ad: 'Mont', fiyat: 350 }, ceketli: { cins: 'erkek', ad: 'Ceket', fiyat: 500 },
  kotCeketli: { cins: 'kadin', ad: 'Kot ceket', fiyat: 0 }, tunikli: { cins: 'kadin', ad: 'Tunik', fiyat: 0 }, teyzeIlik: { cins: 'kadin', ad: 'Uzun pardösü', fiyat: 350 }
};
/** Üst giysinin rengi (gamma'lı); ilk beşi baştan açık */
export const RENK = [['Lacivert', '#2c3e63'], ['Yeşil', '#3f6247'], ['Bordo', '#7a2f36'], ['Gri', '#6b7075'], ['Kum', '#a08a68'], ['Turkuaz', '#1f9e9a', 150], ['Hardal', '#c99a2e', 150], ['Mor', '#6d4a8c', 150], ['Turuncu', '#cf6a2c', 150], ['Beyaz', '#d8d4ca', 150]];
export const TEN = ['#f0c8a4', '#dfae86', '#c68f66', '#9c6a48', '#6f4730'], SAC = ['#1d1713', '#3b2618', '#6a4324', '#a2743c', '#8b8780'];
export const SEMT = [['karatay', 'Karatay Belediyesi çevresi'], ['mevlana', 'Mevlana çevresi'], ['alaeddin', 'Alaeddin çevresi'], ['mkm', 'Kültür Merkezi çevresi'], ['hukumet', 'Çarşı'], ['bosna', 'Bosna Hersek Mahallesi']];
/** Semtin kaldırımında ilk başlanan yer [x, z] */
export const SEMT_YER = { karatay: [334, 612], mevlana: [470, 150], alaeddin: [-330, -45], mkm: [1400, 305], hukumet: [60, -10], bosna: [2386, -15362] };
/** İlk gün: telefondan gelen kısa görevler, sırayla yazılır ama herhangi bir sırada bitirilir. Profildeki ilk alanı bitenlerin bit toplamıdır; hepsi bitince ILK_TAMAM eklenir ve ödül bir kez verilir */
export const ILK = [['telefon', 'Cep telefonunu aç'], ['yemek', 'Bir etliekmek ye'], ['is', 'İlk işini bitir'], ['kesif', 'Bir camiye uğra ya da başka bir oyuncuyu bul']], ILK_TAMAM = 1 << ILK.length, ILK_TL = 100, HOS_TL = 100;
export const urunKiyafet = k => 'k:' + k, urunRenk = i => 'r:' + i;
export const urunFiyat = u => { const [t, k] = String(u).split(':'); if (t === 'k' && Object.hasOwn(KIYAFET, k)) return KIYAFET[k].fiyat; if (t === 'r' && /^\d$/.test(k) && RENK[k]) return RENK[k][2] || 0; return null; };
export const sahip = (u, urunler) => urunFiyat(u) === 0 || urunler.includes(u);
const sira = (v, l) => Number.isInteger(v) && v >= 0 && v < l.length;
/** Görünüş geçerli ve kişinin elinde olanlardan mı; değilse null */
export function gorunumDuzelt(g, urunler = []) {
  if (!g || typeof g !== 'object') return null; const k = typeof g.kiyafet === 'string' && Object.hasOwn(KIYAFET, g.kiyafet) && KIYAFET[g.kiyafet]; if (!k || k.cins !== g.cins || !sira(g.renk, RENK) || !sira(g.ten, TEN) || !sira(g.sac, SAC)) return null;
  return sahip(urunKiyafet(g.kiyafet), urunler) && sahip(urunRenk(g.renk), urunler) ? { cins: g.cins, kiyafet: g.kiyafet, renk: g.renk, ten: g.ten, sac: g.sac } : null;
}

// ---------------------------------------------------------------- mesajlar: yalnız hazır sözler gider, denetim gerekmez
export const SOZ = ['Selam!', 'Neredesin?', 'Yanıma gelir misin?', 'Birlikte çalışalım mı?', 'Yoldayım, geliyorum.', 'Beni alır mısın?', 'Beş dakika bekle.', 'Tamam.', 'Şimdi olmaz.', 'Eline sağlık!', 'Yarışalım mı?', 'Görüşürüz.'];

export const lira = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') + ' TL';
