// Terfiden sonraki serbest oyun: Karatay'da işler kendiliğinden doğar. Haritadan ekip gönderilir ya da "Kendin git" denip kürek ele alınır.
// Mahallenin memnuniyeti, puan, rütbe ve açılan araçlar kayıttadır (kayit.k.secim.serbest). Saat akar, her üçüncü gün kar yağar.
//
// Elle yapılan işler KAPI'dan girer. Bugün yalnız konteyner bağlıdır; ötekiler aynı biçimde bağlanır:
//   KAPI.cukur = class {
//     static yer(d, ag, is) → iş başındaki yer ya da null (orada elle yapılamaz; haritada "Kendin git" çıkmaz)
//     static arac = 'kamyonet'         yanında gelen araç
//     constructor(d, yer, is)          kurar, kişiyi iş başına koyar
//     adim(dt) → true                  bitti;  isler() → [{ x, z, r, ad, is, tut? }];  yazi() → hedef yazısı;  nerede() → [x, z] | null;  birak()
//   }
// Hazır parçalar: çukur → g2 (yuzey/asfalt.js yamaKur, alet/), devrik ağaç → g5/g6 (DevrikAgac), sönük lamba → g46, mazgal → is/mazgal.js, kar → meydan/kar-yolu.js.
import { CanliOyun } from './canli-oyun.js'; import { ARAC, IS, SIRA, saatYaz } from './canli.js'; import { KonteynerIsi } from './is/konteyner.js'; import { karAc } from './hava/kar.js'; import { yelekli } from './meydan/secim-yeri.js'; import { uzakTut } from './kalabalik.js'; import SOZ from './soz/g10.js'; import { Tuncay } from './tuncay.js';
const { sin, cos, min, max, PI, floor } = Math, sik = (v, a = 0, b = 1) => min(b, max(a, v));

/** Semtler: gerçek mahalle, cadde ve yer adları (tasarim/karatay.md); ortası, işin doğabileceği yarıçap (m) */
export const SEMT = [['Aziziye', 282, 120, 150], ['Türbe', 420, 150, 130], ['Topraklık', 620, 380, 170], ['Piri Esat', 610, 570, 160], ['Köprübaşı', 520, -235, 160], ['Aslanlı Kışla', 840, 152, 180], ['Karaman Caddesi', 224, 540, 140], ['Kerimler', 1057, 632, 170], ['Sedirler', 1135, -488, 170], ['Şemsitebrizi', -33, -210, 150], ['Çıkrıkcılar', 53, 150, 110], ['Kadınlar Pazarı', 230, 404, 120]];
/** Rütbeler: kaç puanda, hangi araç açılır */
export const RUTBE = [{ ad: 'Sorumlu', puan: 0, ac: ['cop', 'kamyonet'] }, { ad: 'Kıdemli sorumlu', puan: 30, ac: ['sepet'] }, { ad: 'Şef', puan: 80, ac: ['tanker'], oto: true }, { ad: 'Başşef', puan: 160, ac: ['vinc'] }, { ad: 'Müdür yardımcısı', puan: 280, ac: ['kar'] }, { ad: 'Müdür', puan: 450, ac: [] }];
export const PUAN = { gonder: 3, vaktinde: 2, elle: 10 }, GUN_SN = 2400, KAR_GUNU = g => g % 3 === 2, bosKayit = () => ({ puan: 0, rutbe: 0, gun: 0, saat: 8, memnun: SEMT.map(() => 55), elle: 0, biten: 0, tasan: 0, tohum: 1, canli: null });
/** Mahallenin ve ekiplerin sözleri soz/g10.js'te; ekipler burada adıyla bilinir */
const TANI = Object.fromEntries(SIRA.map(t => [t, 1]));

/** Kuralları: DOM ve three bilmez; testler doğrudan çağırır */
export class Sehir {
  constructor(k = null) { this.k = { ...bosKayit(), ...(k || {}) }; if (this.k.memnun?.length !== SEMT.length) this.k.memnun = SEMT.map((_, i) => this.k.memnun?.[i] ?? 55); this.bek = 4; this.olay = []; }
  r() { this.k.tohum = this.k.tohum * 16807 % 2147483647 || 1; return this.k.tohum / 2147483647; }
  get rutbe() { return RUTBE[this.k.rutbe]; }
  acik(arac) { return RUTBE.slice(0, this.k.rutbe + 1).some(q => q.ac.includes(arac)); }
  get memnun() { return this.k.memnun.reduce((a, b) => a + b, 0) / SEMT.length; }
  /** Bu saatte, bu havada doğabilecek işlerin ağırlığı */
  agirlik(tur) { if (!this.acik(IS[tur].arac)) return 0; const s = this.k.saat, gece = s > 17.5 || s < 6.5; return tur === 'dolu' ? 3 : tur === 'cukur' ? 2 : tur === 'lamba' ? (gece ? 3 : 0.3) : tur === 'mazgal' ? 1.2 : tur === 'agac' ? 0.8 : KAR_GUNU(this.k.gun) ? 3 : 0; }
  /** Zaman geçer; yeni iş doğarsa { tur, semt, a, u, sure } döner. acik: haritada açık iş sayısı */
  adim(dt, acik) {
    const k = this.k; k.saat += dt * 24 / GUN_SN; if (k.saat >= 24) { k.saat -= 24; k.gun++; this.olay.push({ tur: 'gun' }); } for (let i = 0; i < SEMT.length; i++) k.memnun[i] += (50 - k.memnun[i]) * dt * 0.0004; this.bek -= dt; if (this.bek > 0 || acik >= 3 + min(3, k.rutbe)) return null; this.bek = (15 + this.r() * 15) * (acik ? 1 : 0.5) / (1 + k.rutbe * 0.12);
    const T = Object.keys(IS), top = T.reduce((a, t) => a + this.agirlik(t), 0); let q = this.r() * top, tur = T[0]; for (const t of T) { q -= this.agirlik(t); if (q <= 0) { tur = t; break; } } return { tur, semt: floor(this.r() * SEMT.length), a: this.r() * PI * 2, u: Math.sqrt(this.r()), sure: 110 + this.r() * 60 };
  }
  _puan(n) { const k = this.k; k.puan += n; while (RUTBE[k.rutbe + 1] && k.puan >= RUTBE[k.rutbe + 1].puan) { k.rutbe++; this.olay.push({ tur: 'rutbe', rutbe: RUTBE[k.rutbe] }); } }
  bitti(semt, { elle = false, tasti = false } = {}) { const k = this.k; k.biten++; if (elle) k.elle++; if (semt >= 0) k.memnun[semt] = sik(k.memnun[semt] + (elle ? 10 : tasti ? 2 : 6), 0, 100); this._puan(elle ? PUAN.elle : PUAN.gonder + (tasti ? 0 : PUAN.vaktinde)); }
  tasti(semt) { this.k.tasan++; if (semt >= 0) this.k.memnun[semt] = sik(this.k.memnun[semt] - 8, 0, 100); }
}

/** 1. görevin konteyner işi, şehrin herhangi bir sokağında: kap çatala oturur, boşalır, yerine döner */
class KonteynerKapisi {
  static arac = 'cop';
  /** Yolun kenarında kamyona, kaba ve kabın arkasındaki kişiye yer var mı */
  static yer(d, ag, i) {
    const p = {}; for (const ds of [0, 9, -9, 18, -18, 28, -28]) { const e = i.e, s = i.s + ds; if (s < 12 || s > e.boy - 8) continue; for (const yon of e.tek ? [1] : [1, -1]) { ag.nokta(e, s, p); const b = p.bas + (yon < 0 ? PI : 0), f = [sin(b), -cos(b)], r = [cos(b), sin(b)], ic = e.tek ? 0.5 : e.gen * 0.23, dis = max(e.gen / 2 + 0.9, ic + 2.6), at = (o, a) => [p.x + f[0] * o + r[0] * a, p.z + f[1] * o + r[1] * a], bos = (o, a, q) => !d.dolu(...at(o, a), q); if (!bos(0, ic, 1.1) || !bos(3.4, ic, 1.1) || !bos(-3.4, ic, 1.1) || !bos(-9.2, dis, 0.8) || !bos(-9.2, dis + 1.2, 0.45) || !bos(-7, ic, 0.9) || !bos(-14, dis, 0.5)) continue; const [kx, kz] = at(-9.2, dis), [ox, oz] = at(-14, dis - 0.2), [ax, az] = at(0, ic); return { arac: { x: ax, z: az, bas: b }, kap: { x: kx, z: kz, bas: b - PI / 2 }, ben: { x: ox, z: oz, bas: b } }; } } return null;
  }
  constructor(d, y, i) { this.d = d; this.K = new KonteynerIsi(d, { arac: y.arac, kaplar: [{ ...y.kap, dolu: i.tasti ? 1.3 : 1.0 }], don: true, bitti: () => {} }); d.oyuncu.koy(y.ben.x, y.ben.z, y.ben.bas); }
  adim(dt) { this.K.adim(dt); return !this.K.kalan && !this.K.tut_ && !this.K.catalda; }
  isler() { return this.K.isler(); } yazi() { return this.K.yazi(); } nerede() { return this.K.nerede(); }
  birak() { if (this.K.tut_) this.K.birak?.(); this.K.sil?.(); this.d.engel([]); }
}
export const KAPI = { dolu: KonteynerKapisi, cukur: null, lamba: null, agac: null, mazgal: null, kar: null };

// ---- bir gün: üç iş, sonra bölüm biter. Yeniden açılınca yeni gün başlar; rütbe, puan ve memnuniyet birikir ----
export const GUNLUK = 3; const VARIS = [10, 38];   // işe gidecek aracın yolu bu kadar saniye sürsün: beklemek uzamasın
/** Günün sıradaki işi: ilki elle de yapılabilen konteyner, ötekiler ayrı türden. Yer, gidecek aracın yakınından seçilir */
export function gunIsi(d, S, C, no, onceki = []) {
  let tur = 'dolu'; if (no > 0) { const T = Object.keys(IS).filter(t => S.agirlik(t) > 0 && (no > 1 || t !== 'dolu') && (t !== onceki.at(-1) || no > 1 && T1(S) < 3)), top = T.reduce((a, t) => a + S.agirlik(t), 0); let q = S.r() * top; tur = T[0] || 'dolu'; for (const t of T) { q -= S.agirlik(t); if (q <= 0) { tur = t; break; } } }
  const c = C.canli, a = c.arac[IS[tur].arac], ag = C.ag; let en = null, ep = 1e9; for (let k = 0; k < 14; k++) { const b = S.r() * PI * 2, u = 110 + S.r() * 190, q = ag.yakin(a.x + sin(b) * u, a.z + cos(b) * u, 2); if (!q || c.acik.some(i => Math.hypot(i.x - a.x - sin(b) * u, i.z - a.z - cos(b) * u) < 60)) continue; const y = ag.yol({ e: a.e, s: a.s, bas: a.bas }, q, tur === 'kar'); if (!y) continue; let p = y.sure < VARIS[0] ? VARIS[0] - y.sure : max(0, y.sure - VARIS[1]); if (KAPI[tur] && !KAPI[tur].yer(d, ag, q)) p += 20; if (p < ep) { ep = p; en = q; } if (p === 0) break; }
  if (!en) en = ag.yakin(a.x + 120, a.z, 2); const n = ag.nokta(en.e, en.s), semt = SEMT.reduce((m, q, i) => Math.hypot(q[1] - n.x, q[2] - n.z) < Math.hypot(SEMT[m][1] - n.x, SEMT[m][2] - n.z) ? i : m, 0); return { tur, x: n.x, z: n.z, yer: SEMT[semt][0], semt, sure: 170, boyu: tur === 'kar' ? 120 : undefined };
}
const T1 = S => Object.keys(IS).filter(t => S.agirlik(t) > 0).length;
// ---- oyuna bağlanışı: tek adımlı görev ----
const kaydet = d => { const G = d.G; if (!G) return; const k = G.S.k; k.canli = G.bitti ? null : G.C.sakla(); if (k.canli && G.is) k.canli.is = k.canli.is.map(i => (i.no === G.is.no ? { ...i, durum: 'bekliyor' } : i)); if (k.canli) for (const a of k.canli.arac) if (G.is && a[4] === G.is.no) { a[4] = null; a[5] = -1; } d.kayit.sec('serbest', k); d.g?.kaydet?.(); }, soyle = (d, kim, m, ara = 9) => { const G = d.G; if (G.t - (G.sozT ?? -99) < ara) return; G.sozT = G.t; G.C.soyle(kim, m); };
function kilitler(d) { const { C, S } = d.G; if (C.canli) for (const t of SIRA) C.canli.arac[t].kilit = !S.acik(t); }
/** Haritadan "Kendin git" */
function git(d, i) {
  const G = d.G, K = KAPI[i.tur], c = G.C.canli; if (!K || G.kapi) return; const a = c.arac[K.arac]; if (a.is !== null && a.is !== i.no) { d.an?.('arac-mesgul', { kim: G.C.kimlik(K.arac) }); if (i.durum === 'bekliyor') c.yolla(K.arac, i.no); return; }
  const y = i.kapi || K.yer(d, G.C.ag, i); if (!y) { d.an?.('yer-yok'); if (i.durum === 'bekliyor') c.yolla(K.arac, i.no); return; }
  if (i.arac) c.vazgec(i.no); c._koy(a, [y.arac.x, y.arac.z], y.arac.bas); a.yol = null; a.sira = []; a.is = i.no; a.durum = 'calisiyor'; a.kalan = a.top = 1e6; i.arac = K.arac; i.durum = 'calisiyor'; G.C.sokak.sahip.add(K.arac); d.esyalar(y.kap.x, y.kap.z); G.is = i; G.kapi = new K(d, y, i); if (d.trafik) d.trafik.bos = [y.arac.x, y.arac.z, 45 * 45]; d.ses1('hidrolik-dur', { g: 0.4 }); d.an?.('masadan');
}
function olay(d, o) {
  const G = d.G, S = G.S, i = o.is, s = i?.semt ?? -1; if (o.tur === 'dogdu') { i.kendin = !!KAPI[i.tur] && !!(i.kapi = KAPI[i.tur].yer(d, G.C.ag, i)); soyle(d, 'Nermin', `${SEMT[s]?.[0] || i.yer}: ${IS[i.tur].ad.toLocaleLowerCase('tr')}.`, 5); } else if (o.tur === 'bitti') { const elle = G.is?.no === i.no; S.bitti(s, { elle, tasti: i.tasti }); G.v.bit = (G.v.bit || 0) + 1; d.muzik?.vurgu?.('nokta'); if (!i.tasti) d.duzeldi?.('tasti'); if (elle) d.an?.('elle-bitti'); else if (S.r() < 0.5) d.an?.('mahalle-bitti', { kim: SEMT[s]?.[0] }); else if (o.arac) d.an?.('bitti-' + o.arac, { kim: G.C.kimlik(o.arac) }); G.kay = 1; } else if (o.tur === 'tasti') { S.tasti(s); if (d.tepki && !d.tepki('mahalle-' + i.tur, { kim: SEMT[s]?.[0] })) d.tepki('tasti'); }
}
function sehirOlayi(d, o) {
  const G = d.G; if (o.tur === 'rutbe') { const a = o.rutbe.ac.map(t => ARAC[t].ad).join(', '); d.muzik?.vurgu?.('basari'); G.C.soyle('Müdür', o.rutbe.ad === 'Müdür' ? 'Ben emekli oluyorum. Masa sana emanet.' : `${o.rutbe.ad} oldun. Hayırlı olsun.${a ? ` ${a} aracı da sende.` : ''}`, 0.8); kilitler(d); if (o.rutbe.oto || G.S.k.rutbe >= 2) G.oto = true; G.kay = 1; } else if (o.tur === 'gun') { hava(d); G.kay = 1; }
}
/** Günün havası: karlı gün. Tuncay o gün meydandadır, küreğe hâlâ alışamamıştır */
const TUN = [468.2, 98.6], TUN_UZAK = 90;
function hava(d) { const G = d.G, kar = KAR_GUNU(G.S.k.gun); if (kar !== !!G.kar) { G.kar?.birak(); G.kar = kar ? karAc(d).kar(0.6, { yagis: 0.35 }) : null; G.tun?.birak(); G.tun = kar && d.M?.I?.Isci ? new Tuncay(d, { x: TUN[0], z: TUN[1], bas: 2.2, bak: () => [d.oyuncu.x, d.oyuncu.z] }).kurekle() : null; } if (G.C.canli) { G.C.canli.yagis = kar ? 0.0006 : 0; if (!kar) for (const e of G.C.canli.ag.k) e.kar = 0; } }

export const adim = {
  ad: 'gun', hedef: (v, d) => { const G = d.G; if (!G) return ''; if (G.kapi) return G.kapi.yazi(); if (G.son) return ''; const n = G.C.canli?.is.filter(i => i.durum === 'bekliyor').length || 0, m = ` · ${min(GUNLUK, v.bit || 0)}/${GUNLUK} iş`; return n ? 'Haritayı aç, işe araç gönder' + m : (G.C.canli?.acik.length ? 'Araç işin başında' : 'Yeni iş geliyor') + m; }, yer: (v, d) => d.G?.kapi?.nerede() || null,
  kur(v, d) {
    const S = new Sehir(d.kayit.k.secim.serbest), k = S.k, G = d.G = { g: 10, S, v, bekle: 1, t: 0, kay: 0, kayT: 0, oto: k.rutbe >= 2, kar: null, saatSon: -9 }, o = d.temizlik; d.temizlik = () => { o?.(); if (d.G !== G) return; kaydet(d); G.kapi?.birak(); if (d.trafik) d.trafik.bos = null; G.C.birak(); G.kar?.birak(); G.tun?.birak(); yelekli(d.isci, 1); d.G = null; }; d.esyalar(297, -20); const arac = { cop: [255, -187], kar: [271, 195], tanker: [520, 288], kamyonet: [297, -20], sepet: [201, 347], vinc: [631, -247] };
    G.C = new CanliOyun(d, { arac, kar: 0, yagis: 0, saat: k.saat, cay: [488, 146, 118], kayitli: k.canli, hava: () => `${S.rutbe.ad} · memnuniyet %${Math.round(S.memnun)}`, saatYazi: () => saatYaz(S.k.saat), olay: q => olay(d, q), elle: q => git(d, q), tani: TANI }); for (const q of SOZ.secime[d.kayit.k.secim.tuncay] || []) if (!SOZ.sohbet.includes(q)) SOZ.sohbet.push(q); G.C.izin(true); d.trafikAz(0.6); d.saat(k.saat); yelekli(d.isci, d.kayit.k.secim.son === 'masa' ? 0 : 1); const y = v.yer || [446, 108, 1.2]; d.oyuncu.koy(...y); uzakTut((d.yonet || d).meydan, y[0], y[1], 5.5); /* başlarken kimse kameranın önünde durmasın */ d.muzik?.cal?.('isbasi', { gecis: 3, guc: 0.2 }); d.yap([]); if (!k.biten) { d.telsiz('Nermin', 'Günaydın Karatay. Harita açık, herkes seni dinliyor.', 1.5); d.telsiz('Cemal Usta', d.kayit.k.secim.son === 'saha' ? 'Yelek üstünde kaldı ha. Yakıştı.' : 'Canın sıkılırsa kürek burda.', 0.6); }
  },
  her(dt, v, d) {
    const G = d.G, { C, S } = G; G.t += dt; C.adim(dt); G.kar?.adim(dt); if (G.tun) { const g = G.tun.isci.grup.visible = Math.hypot(d.oyuncu.x - TUN[0], d.oyuncu.z - TUN[1]) < TUN_UZAK; if (g) G.tun.adim(dt); else G.tun.top.visible = false; } if (!C.hazir) return false; if (!G.ilk) { G.ilk = 1; kilitler(d); hava(d); C.ekran.semtler = () => SEMT.map(([ad, x, z], i) => ({ ad, x, z, v: S.k.memnun[i] / 100 })); for (const i of C.canli.is) if (KAPI[i.tur]) i.kendin = !!(i.kapi = KAPI[i.tur].yer(d, C.ag, i)); }
    C.oto = G.oto && !!G.kapi; C.otoAra = 7; S.adim(dt, 99); /* saat ve memnuniyet yürür, rastgele iş doğmaz */ if (v.dogan === undefined) v.dogan = min(GUNLUK, C.canli.acik.length); if (v.dogan < GUNLUK && (G.bekle -= dt) <= 0 && (v.dogan < 2 || (v.bit || 0) > 0)) { const q = gunIsi(d, S, C, v.dogan, v.tur || []); (v.tur ||= []).push(q.tur); C.dogur(q); v.dogan++; G.bekle = 4; G.kay = 1; } if (this.bitis(dt, v, d)) return true; for (const o of S.olay.splice(0)) sehirOlayi(d, o);
    if (Math.abs(S.k.saat - G.saatSon) > 0.012) { G.saatSon = S.k.saat; d.saat(S.k.saat, G.kar ? 'bulutlu' : 'acik'); } if (C.canli.is.length > 60) C.canli.is = C.canli.is.filter(i => i.durum !== 'bitti');
    if (G.kapi) { const bit = G.kapi.adim(dt); d.yap(G.kapi.isler()); if (bit) { const i = G.is, t = KAPI[i.tur].arac; C.canli.bitir(i.no); for (const o of C.canli.olaylar()) olay(d, o); C.sokak.sahip.delete(t); G.kapi.birak(); G.kapi = null; G.is = null; if (d.trafik) d.trafik.bos = null; d.yap([]); d.muzik?.vurgu?.('basari'); G.kay = 1; } } else d.yap([]);
    G.kayT += dt; if (G.son) { d.yap([]); return false; } if (G.kay && G.kayT > 2 || G.kayT > 20) { G.kay = 0; G.kayT = 0; const o = d.oyuncu; v.yer = [+o.x.toFixed(1), +o.z.toFixed(1), +o.don.toFixed(2)]; kaydet(d); } return false;
  },
  /** Günün işleri bitince: harita kapanır, son söz söylenir, bölüm biter */
  bitis(dt, v, d) {
    const G = d.G, { C, S } = G; if (!G.son) { if ((v.bit || 0) < GUNLUK || G.kapi) return false; G.son = 0.001; C.izin(false); C.ekran.kapat(); C.sus = true; if (d.T) d.T.sessiz = 0; d.yap([]); d.muzik?.vurgu?.('basari'); d.telsiz('Acemi', 'Usta, listeyi kim yazıyor artık?', 1.4); d.telsiz('Cemal Usta', 'Ne bileyim. Şehir yazıyor.', 0.6); return false; }
    G.son += dt; if (d.T) d.T.durgun = d.T.uzakT = 0; if (G.son < 3 || d.konusuyor && G.son < 25) return false; S.k.gun++; S.k.saat = 8; G.bitti = true; kaydet(d); return true;
  }
};
export default { no: 10, ad: 'Karatay', yer: 'Serbest', araclar: SIRA, sesler: ['catal', 'catal-bos', 'catal-dolu', 'telsiz-ac', 'telsiz-kapa', 'hidrolik-dur', 'konteyner-kapak', 'defter-kapak', 'kalem-nokta', 'kalem-cizgi'], veri: () => ({ yer: null, bit: 0, dogan: 0, tur: [] }), adim: [adim] };
