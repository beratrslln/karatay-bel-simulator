// Tramvay bileti: hangi peronda hangi tramvayın bekleneceği, aktarma, kalan süre; kartın kapıda okutulması, inilecek durağın söylenmesi. Tramvayın kendisi, kapıdan binme ve oturma tram-oyun.js'tedir.
// Planlama DOM ve three bilmez (test/is-tram.test.js). Para sunucudadır: bilet durakta alınır ya da binince kart okutulur (kariyer.mjs tramvay, kartOkut).
import { YON, gelis } from './tram-tarife.js'; import { DURAK_YER } from './mekan-kural.js'; import { lira } from './kariyer-kural.js';
const mod = (v, m) => (v % m + m) % m, { hypot, max, round } = Math, KAYIT = 'konya-ucus-bilet', OMUR = 75 * 60000, YURU = 1.9, AKTARMA = 'Alaaddin', UZAK = 420;
export const dkYaz = s => s < 50 ? `${max(5, round(s / 5) * 5)} sn` : `${max(1, round(s / 60))} dk`;
/** Durağın peronu: tramvayın durduğu yerin kapı tarafı */
export function peron(h, no, c = [0, 0, 0], e = [0, 0, 0]) { const d = h.durak[no]; h.nokta(d.s, c); h.nokta(d.s + 1, e); const dx = e[0] - c[0], dz = e[2] - c[2], l = hypot(dx, dz) || 1; return { x: c[0] - dz / l * 2.7 * d.yan, z: c[2] + dx / l * 2.7 * d.yan, dx: dx / l, dz: dz / l }; }
/** Tramvayın çift kanatlı dört kapısı perona göre hep aynı yerde açılır (m, ray boyunca; test/is-tram.test.js tramvayın kendisiyle karşılaştırır). Uçtaki dar kapılar virajlı durakta perondan uzak kalır, işaretlenmez */
export const KAPI_YERI = [-7.6, -3.7, 3.7, 7.6];
/** Peronda beklenecek yer: gelene en yakın kapının açılacağı nokta. son: önceki seçim, iki kapı arasında gidip gelmesin */
export function kapiOnu(p, y, son = null) { const at = k => { const x = p.x + p.dx * k, z = p.z + p.dz * k; return { x, z, k, u: hypot(x - y.x, z - y.z) }; }, en = KAPI_YERI.map(at).sort((a, b) => a.u - b.u)[0]; if (son === null) return en; const e = at(son); return e.u < en.u + 1.5 ? e : en; }
export const yonAd = (h, no) => YON[h.ad][h.durak[no].s >= h.tepe - 1 ? 1 : 0];
/** Bir addaki bütün peronlar: [{ h, no }] */
export const peronlar = (H, ad) => H.flatMap(h => h.durak.filter(d => d.ad === ad).map(d => ({ h, no: d.no })));
const yolSure = (h, a, b) => mod(h.durak[b].var - h.durak[a].kalk, h.sure);
function bacak(H, bas, ad, zaman, enAz = 0) { let en = null; for (const { h, no } of bas) for (const d of h.durak) { if (d.ad !== ad || d.no === no) continue; const g = gelis(h, no, zaman + enAz), bek = enAz + g, sure = yolSure(h, no, d.no), top = bek + sure; if (!en || top < en.top) en = { h, a: no, b: d.no, bek, sure, top }; } return en; }
/** En çabuk yol: doğrudan ya da Alaaddin'de aktarmalı. basAd: binilecek durak; yuru: perona varana dek geçecek süre (sn) */
export function planla(H, basAd, ad, zaman, yuru = 0) {
  if (basAd === ad) return null; const bas = peronlar(H, basAd), d = bacak(H, bas, ad, zaman, yuru); let en = d && { l: [d], top: d.top }; if (basAd !== AKTARMA && ad !== AKTARMA) { const b1 = bacak(H, bas, AKTARMA, zaman, yuru); if (b1) { const b2 = bacak(H, peronlar(H, AKTARMA), ad, zaman, b1.top + 8); if (b2 && (!en || b2.top + 60 < en.top)) en = { l: [b1, b2], top: b2.top }; } } return en;
}
/** Binilen tramvay hedefe gidiyor mu: kalan durak ve süre; inilecek yer. t: tramvay (h, son, sonra, durak) */
export function icinde(H, t, ad, zaman) {
  const h = t.h, D = h.durak, sira = d => mod(d.no - t.sonra, D.length), en = q => D.filter(d => d.ad === q).sort((a, b) => sira(a) - sira(b))[0], kal = d => mod(d.var - t.son, h.sure), y = en(ad), sonra = D[t.sonra] || D[0], yol = d => t.durak === d.no ? 0 : kal(d);
  const duz = y ? { in: y, sure: yol(y), top: yol(y) } : null; if (duz && !sira(y)) return { ...duz, n: 0, aktar: false }; let al = null; const dene = d => { if (!d || d === y) return; const p = planla(H, d.ad, ad, zaman + yol(d), 12); if (p && (!al || yol(d) + p.top < al.top)) al = { in: d, sure: yol(d), top: yol(d) + p.top, aktar: true }; }; dene(en(AKTARMA)); dene(sonra); const s = duz && (!al || duz.top < al.top + 90) ? { ...duz, aktar: false } : al; return s && { ...s, n: sira(s.in), ters: s.aktar && s.in === sonra && s.in.ad !== AKTARMA };
}
/** Hedefe birazdan varacak tramvay: hızlı gidende son dakika tramvayın içinde geçer */
export function varan(T, ad, enAz = 14, enCok = 55) { for (const t of T.t) { const d = t.h.durak[t.sonra]; if (!d || d.ad !== ad || t.durak >= 0) continue; const k = mod(d.var - t.son, t.h.sure); if (k > enAz && k < enCok) return t; } return null; }

export class TramBilet {
  /** o: { k: Kariyer, oda, yaya(), binek(), zemin(x, z), tram(): TramKaynak | null, atla(yer, kayit), bin(), in(), mesaj, tik(), basari(), menu } */
  constructor(o) { this.o = o; this.hedef = null; this.an = 0; this.plan = null; this.t = 0; this.kart = 0; this.icte = null; this.isaret = { v: { x: 0, y: 0, z: 0, distanceTo(p) { return hypot(this.x - p.x, this.y - p.y, this.z - p.z); } }, ad: '', yuvarlak: true }; /* ekran.js hedefCiz uzaklığı buradan sorar */ try { const k = JSON.parse(localStorage.getItem(KAYIT)); if (k && Date.now() - k.an < OMUR && DURAK_YER.some(d => d.kisa === k.hedef)) { this.hedef = k.hedef; this.an = k.an; } } catch { /* depo kapalı */ } }
  _yaz() { try { this.hedef ? localStorage.setItem(KAYIT, JSON.stringify({ hedef: this.hedef, an: this.an })) : localStorage.removeItem(KAYIT); } catch { /* depo kapalı */ } }
  get H() { return this.o.tram()?.tram.hat || null; }
  get zaman() { return this.o.tram().tram.zaman; }
  /** İş sürerken bilet cepte bekler (işin yazısını ve işaretini örtmez); tramvayın içindeyken inilecek durak yine söylenir */
  get acik() { return !!this.hedef && !!this.H && this.o.serbest() && (!this.o.k.p?.gorev || !!this.tramda); }
  /** Yayanın yakınındaki durağın adı */
  _durak(y) { let en = null, u = UZAK; for (const q of this.o.tram().durak) { const d = hypot(q.x - y.x, q.z - y.z); if (d < u) { u = d; en = q.d.ad; } } return en; }
  /** Durak menüsünün satırı: sonraki tramvay ve yol */
  bilgi(durak, hedef) { if (!this.H) return 'Tramvayla'; const p = planla(this.H, DURAK_YER[durak].kisa, DURAK_YER[hedef].kisa, this.zaman, 8); return p ? `Sonraki tramvay ${dkYaz(p.l[0].bek)}, yol ${dkYaz(p.top - p.l[0].bek)}${p.l[1] ? `, ${AKTARMA}’de aktarma` : ''}` : 'Tramvayla'; }
  /** Bilet alındı: peron işaretlenir */
  al(i) { this.hedef = DURAK_YER[i].kisa; this.an = Date.now(); this.plan = null; this.t = 0; this._yaz(); const y = this.o.yaya(); if (y) this._planla(y); const p = this.plan; this.o.basari(); this.o.mesaj(p ? `Biletin hazır. ${yonAd(p.h, p.a)} yönü peronu işaretli, tramvay ${dkYaz(p.bek)} sonra` : 'Biletin hazır, peronda bekle', 5); }
  birak() { this.hedef = null; this.plan = null; this._yaz(); }
  _planla(y) { const ad = this._durak(y); this.ad = ad; if (!ad || ad === this.hedef) { this.plan = null; return; } const e = this.plan, uz = e && e.ad === ad ? hypot(e.x - y.x, e.z - y.z) : 60, p = planla(this.H, ad, this.hedef, this.zaman, uz / YURU); if (!p) { this.plan = null; return; } const b = p.l[0], q = peron(b.h, b.a), kapi = kapiOnu(q, y, e && e.h === b.h && e.a === b.a ? e.kapi.k : null); this.plan = { ...b, ad, aktar: p.l.length > 1, top: p.top, ...q, kapi }; }
  /** Peronda kapısı açık, doğru yöne giden tramvay */
  _geldi() { const p = this.plan, y = this.o.yaya(); if (!p || !y) return null; for (const t of this.o.tram().tram.t) if (t.h === p.h && t.durak === p.a && t.kapi >= 0.85 && hypot(t.x - y.x, t.z - y.z) < 21) return t; return null; }
  get tramda() { const b = this.o.binek(); return b?.tur === 'tram' ? b : null; }
  get dugme() {
    if (!this.acik || this.o.menu.acik) return ''; const b = this.tramda; if (b) { if (b.cik) return ''; const s = this.icte; return s && b.t.durak === s.in.no && b.dugme ? 'Tramvaydan in' : 'Biletin'; } if (this.o.binek()) return ''; if (this.gel && this.o.tram().yakin(this.o.yaya())) return 'Tramvaya bin'; const y = this.o.yaya(), p = this.plan; return y && p && hypot(p.kapi.x - y.x, p.kapi.z - y.z) < 14 ? 'Biletin' : '';
  }
  yap() { const d = this.dugme; if (!d) return false; if (d === 'Tramvaya bin') this.o.bin(); else if (d === 'Tramvaydan in') this.o.in(); else { this.o.tik(); this.o.menu.ac({ tur: 'bilet', ad: `${this.hedef} bileti` }); } return true; }
  /** Bilet penceresinin yazısı */
  yazi() { const b = this.tramda, s = this.icte, p = this.plan; if (b && s) return s.aktar ? `${s.in.ad} durağında inip tramvay değiştireceksin. Yol yaklaşık ${dkYaz(s.top)}.` : `Yolculuk sürüyor. Yaklaşık ${dkYaz(s.sure)} sonra varıyorsun.`; return p ? `Sonraki tramvay ${dkYaz(p.bek)} sonra ${yonAd(p.h, p.a)} yönü peronuna geliyor. Yol ${dkYaz(p.top - p.bek)}${p.aktar ? `, ${AKTARMA}’de aktarmalı` : ''}.` : 'En yakın tramvay durağına git.'; }
  /** Beklemek istemeyen: durağa hızlı gider. Birazdan varacak tramvay varsa yolun sonunu onun içinde geçirir */
  hizli() { const T = this.o.tram(), ad = this.hedef; if (!T || !ad) return; const t = varan(T.tram, ad), y = this.o.yaya(), l = peronlar(this.H, ad).map(q => peron(q.h, q.no)).sort((a, b) => hypot(a.x - y.x, a.z - y.z) - hypot(b.x - y.x, b.z - y.z))[0]; this.atladi = true; this.o.atla({ x: l.x, z: l.z, bas: Math.atan2(l.dx, -l.dz) }, t && { tur: 'tram', no: t.no, bol: 1, lx: 0, lz: 1.2, bas: Math.PI, egim: 0, koltuk: -1 }); }
  _bindi() { this.kart = 1.6; this.dene = 0; }
  _okut() { const k = this.o.k; if (!k.p || this.o.oda.ag.durum !== 'bagli') return; k.iste('kartOkut').then(v => { if (!this.sesi?.cal('bip')) this.o.tik(); this.o.mesaj(v.bos ? 'Kartında para yok, bu seferlik parasız biniyorsun' : v.okundu ? `Kartın okundu, ${lira(v.okundu)}` : 'Biletin okundu', 3); }, () => { if (this.dene++ < 3 && this.son) this.kart = 1.5; }); }
  adim(dt) {
    const b = this.tramda, y = this.o.yaya(), B = this.o.binek(), kt = b || (B?.tur === 'otobus' ? B : null); /* hat otobüsünde de kart okutulur */ if (kt && this.son !== kt) this._bindi(); if (!kt && this.son && y && this.hedef && !B) this.t = 0; this.son = kt; if (kt && this.kart > 0 && (this.kart -= dt) <= 0) this._okut(); if (!this.hedef) { this.icte = null; return; } if (!this.H || !y) return; if (Date.now() - this.an > OMUR) return this.birak();
    this.gel = !b && this._geldi(); if ((this.t -= dt) > 0) return; this.t = 1; if (b) { this.icte = icinde(this.H, b.t, this.hedef, this.zaman); return; } this.icte = null; if (this.o.binek()) { this.plan = null; return; } this._planla(y);
    if (this.ad === this.hedef) { const d = peronlar(this.H, this.hedef).some(q => { const p = peron(q.h, q.no); return hypot(p.x - y.x, p.z - y.z) < 70; }); if (d) { const h = this.hedef; this.birak(); this.o.basari(); this.o.mesaj(`${h} durağındasın`, 3.5); } }
  }
  /** Peronun işareti (oyundaki hedef yazısı ve halkası) */
  get yer() { const p = this.acik && !this.o.binek() && this.plan; if (!p) return null; const H = this.isaret, { x, z } = p.kapi; H.x = x; H.z = z; H.r = 0.95; H.v.x = x; H.v.z = z; H.v.y = this.o.zemin(x, z) + 1.4; H.ad = 'Peron'; H.yurur = true; return H; }
  ust() {
    if (!this.acik) return ''; const b = this.tramda, s = this.icte, p = this.plan; if (b) { if (!s) return ''; const D = s.in.ad, durdu = b.t.durak === s.in.no; if (durdu) return `${D} durağı\n${s.aktar ? 'Burada in, tramvay değiştir' : 'Burada in'}`; return s.ters ? `Bu tramvay ters yöne gidiyor\n${D} durağında in` : `${s.aktar ? `${D}’de aktarma` : `Hedef ${D}`}\n${s.n ? `${s.n + 1} durak, yaklaşık ${dkYaz(s.sure)}` : `Sıradaki durakta in, ${dkYaz(s.sure)}`}`; }
    if (this.o.binek() || !p) return ''; return `${this.hedef} bileti: ${yonAd(p.h, p.a)} yönü\n${this.gel ? 'Tramvay geldi, kapı işaretli' : `Bir sonraki tramvay ${dkYaz(p.bek)} sonra`}`;
  }
}
