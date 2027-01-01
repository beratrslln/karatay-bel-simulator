// Camilerde yaşananlar: kapıdan girip gezme, abdest, ayakkabının rafa konması, vakit gelince kapıdan tek tek girip safa duran cemaat, imam ve namaz. İçeriyi ic-mekan.js açar, cami-ic-kur.js kurar; planlar cami-ic-plan.js'tedir.
// Ortak şehirde vakti ortak saat belirler, herkes aynı cemaati aynı yerde görür. Yalnızken cami gezilir. İçeride koşulmaz, zıplanmaz, müzik çalmaz, şehrin sesi kısılır.
import * as THREE from 'three'; import { IcMekan } from './ic-mekan.js'; import { CAMI_PLAN, camiPlan, camiPlanAdim } from './cami-ic-plan.js'; import { camiKur } from './cami-ic-kur.js'; import { abdestYeri, camiDis, kapiBoya } from './cami-ic-kapi.js'; import { KariyerKisi } from './kariyer-kisi.js'; import { KIYAFET } from './kariyer-kural.js'; import { CEMAAT, VAKIT_AD, namazVakti } from './mekan-kural.js'; import { GUN_MS } from './gun-akis.js'; import { SURE, durus, iskelet } from './namaz-durus.js'; import { ABDEST_SN } from './halay-durus.js'; import { sivil } from './sivil.js'; import { EKLEM, sadeBoy, sadeIskelet, sadeOrnek } from './sade-durus.js';
const { PI, sin, cos, abs, atan2, hypot, min, max, exp, floor } = Math, sar = a => atan2(sin(a), cos(a));
const SAAT_SN = GUN_MS / 24000, BEKLE = 45, KATIL = 14, HIZ = 1.15, YURU = 0.62, UZAK_YER = 14, KAPI_SN = 1.7, OTURUS = SURE - 8;   // sn: bir oyun saati; cemaat bu kadar yakınsa beklenir, bu kadar geç katılınır; m/s: cemaatin yürüyüşü; oyuncunun kendiliğinden yürürken tuş payı; m: bundan uzak safa kararmayla geçilir; sn: kapıda ayakkabı çıkarma; namazdaki son oturuşun evresi
const KAPALI = new Set([]);   // kapısı kapalı tutulan camilerin adları: dışı çizilir, içeri girilmez
/** Cemaat: ilki imam. Kıyafetler yazlık ve kışlık adlarıyla yazılır; sırt çantalı kimse yoktur */
const YASLI = ['ceketli', 'dede'], HIRKA = ['hirkali', 'kabanli'], MONT = ['montlu'], KISI = [[YASLI, 4, 1, 4], [HIRKA, 3, 1, 4], [MONT, 0, 0, 0], [YASLI, 3, 0, 4], [MONT, 3, 1, 1], [HIRKA, 1, 2, 4], [HIRKA, 0, 0, 0], [MONT, 4, 1, 2], [YASLI, 0, 0, 4], [YASLI, 1, 1, 4], [HIRKA, 4, 0, 2], [MONT, 1, 1, 0]].map(([kiyafet, renk, ten, sac]) => ({ cins: 'erkek', kiyafet, renk, ten, sac })), KADIN = [[['teyzeIlik', 'teyze'], 3, 1, 4], [['tunikli', 'mantolu'], 1, 0, 1]].map(([kiyafet, renk, ten, sac]) => ({ cins: 'kadin', kiyafet, renk, ten, sac })), PILOT = { cins: 'erkek', kiyafet: MONT, renk: 2, ten: 1, sac: 0 };   // serbest gezen pilot içeride kasksız ve botsuzdur: bu kişiyle çizilir
/** i. kişinin geldiği an (ezandan beri sn) ve dağılırken çıktığı an (namaz bittikten sonra sn) */
export const gelir = (i, n) => i ? 5 + (i - 1) * 112 / n : 92, gider = (i, n) => i ? 7 + (n - i) * 4.5 : 16 + n * 4.5;

/** Bir caminin yürüyüş yolları: kapıdan her yere, bir kez hesaplanır */
class Yollar {
  constructor(P) { this.P = P; const k = this.k = P.kapi[0]; this.kx = k.x + k.yon[0] * k.ic; this.kz = k.z + k.yon[1] * k.ic; this.l = new Map(); }
  /** Kapıdan (x, z)'ye: { n: [[x, z]...], u: [birikmiş uzunluk], L } */
  al(no, x, z) { let y = this.l.get(no); if (y !== undefined) return y; this.F ||= this.P.alanYolu(this.kx, this.kz); const n = this.P.yol(this.F, x, z); y = n && Yollar.olc(n); this.l.set(no, y); return y; }
  static olc(n) { const u = [0]; for (let i = 1; i < n.length; i++) u.push(u[i - 1] + hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1])); return { n, u, L: u.at(-1) }; }
  /** Yolun s metresindeki yer ve yön (yerel) */
  static yer(y, s, o) { s = max(0, min(y.L, s)); let i = 1; while (i < y.n.length - 1 && y.u[i] < s) i++; const a = y.n[i - 1], b = y.n[i], L = y.u[i] - y.u[i - 1] || 1, t = (s - y.u[i - 1]) / L; o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; o.dx = (b[0] - a[0]) / L; o.dz = (b[1] - a[1]) / L; return o; }
}

export class CamiAkis {
  /** o: { sahne, kam, cizer(), gok(), goruntu(), g(), meydan, isle, derle, kes(), yaya(): yürüyen ya da binekteki, uygun(): yürüyor ve başka işi yok, kalan(o), arkadan(), saat(), vakitler, oda, k: Kariyer, sehirde(), arazi(x, z), zemin(x, z), mesaj, tik(), basari(), kok } */
  constructor(o) {
    this.o = o; this.ic = null; this.n = null; this.yuru = null; this.ab = null; this.ayak = 0; this.t = 0; this.kildi = ''; this.duran = new Map(); this.yollar = new Map(); this.yon = new Map(); this.v = null; this.cem = []; const ag = o.oda.ag;
    ag.on('geldi', e => { if (this.n) ag.olayYolla('namaz', { f: this.n.faz }, e.oyuncu.no); else if (this.ab) ag.olayYolla('namaz', { ab: this.ab.ad === 'abdest' ? 1 : 2 }, e.oyuncu.no); }); ag.on('gitti', e => this.duran.delete(e.oyuncu.no));
    ag.on('olay', e => { if (e.ad !== 'namaz') return; const f = e.veri?.f; if (Number.isFinite(f) && f > -BEKLE - 5 && f < SURE) this.duran.set(e.kim, { an: this.t - f }); else if (e.veri?.ab) this.duran.set(e.kim, { an: this.t, ab: e.veri.ab === 2 ? 'abdestAyak' : 'abdest' }); else this.duran.delete(e.kim); });
  }
  _kur() {
    const o = this.o, g = o.g(); this.hafif = !!g.hafif; this.N = this.hafif ? 8 : KISI.length; this.ic = new IcMekan({ sahne: o.sahne, kam: o.kam, cizer: o.cizer(), gok: o.gok(), yaya: () => o.yaya(), uygun: () => o.uygun() && !this.n && !this.ab, kalan: c => c.name === 'kariyer-kisi' || c.name === 'goz' || c === this.ayk || c === this.sarik || o.kalan(c), isle: o.isle, derle: o.derle, kes: o.kes, bekle: () => o.mesaj('Kapı açılıyor', 1.6), hafif: this.hafif, goruntu: o.goruntu, kok: o.kok });
    for (const t of CAMI_PLAN) this.ic.ekle({ ad: t.ad, kapali: KAPALI.has(t.ad), x: t.x, z: t.z, plan: () => camiPlan(t.ad), planAdim: () => camiPlanAdim(t.ad), kur: camiKur(t.ad), dis: P => camiDis(P, { hafif: this.hafif, zemin: o.arazi }), girdi: (m, k) => this._girdi(m, k), cikti: (m, k) => this._cikti(m, k) });
  }
  get icinde() { return this.ic?.icinde || null; }
  get P() { return this.ic?.icinde?.P || null; }
  get canli() { return this.o.oda.ag.durum === 'bagli'; }
  get namazda() { return !!this.n; }
  /** Kişinin arkadan görünmesi gereken anlar */
  get mesgul() { return !!this.n || !!this.ab || this.ayak > 0; }
  get kadin() { const g = this.o.k.p?.gorunum; return !!g && KIYAFET[g.kiyafet]?.cins === 'kadin'; }
  /** Bulunulan caminin kıblesi; dışarıdaysa en yakın caminin */
  kible(x, z) { const P = this.P; if (P) return P.kible; let en = CAMI_PLAN[0], d = 1e9; for (const t of CAMI_PLAN) { const u = hypot(t.x - x, t.z - z); if (u < d) { d = u; en = t; } } return camiPlan(en.ad).kible; }

  // ---------------------------------------------------------------- girip çıkma
  _girdi(m) { this.ayak = KAPI_SN; this.ayakY = [this.ic.y.x, this.ic.y.z]; this.o.mesaj(this.soylendi ? m.ad : `${m.ad}. ${this.canli && this.o.k.p ? 'Ayakkabını' : 'Kaskını ve ayakkabını'} rafa koyuyorsun`, 3); this.soylendi = true; }
  _cikti() { this.ayak = 0; this.yuru = null; if (this.n) this._birak(false); }
  /** Camide koşulmaz ve zıplanmaz: ekrandaki iki düğme de kalkar */
  _dugmeler(v) { if (v === this.dugG) return; this.dugG = v; const d = typeof document === 'undefined' ? null : document.querySelector?.('#yayaDugme'); if (d) d.style.visibility = v ? 'hidden' : ''; }
  /** Menüye dönülünce, başka kipe geçilince */
  cik() { this._dugmeler(false); if (this.ab) this._abBirak(); if (this.n) this._birak(false); this.yuru = null; this.ayak = 0; if (this.ic?.icinde) this.ic._birak(); this.ic && (this.ic.gecis = null, this.ic._perde(0)); }
  get disYer() { return this.ic?.disYer || null; }
  /** Tuşlar: içeride yavaş; kendiliğinden yürürken ve kapıda yalnız akış yürütür */
  kisit(k) {
    if (!this.ic) return k; if (this.yuru) { const y = this.ic.y, w = this.yuru, [X, Z] = w.yol[w.i], dx = X - y.x, dz = Z - y.z, u = hypot(dx, dz); if (abs(k.ileri) + abs(k.yan) > 0.4 && w.t > 0.6) { this.yuru = null; return this.ic.kisit(k); } const c = sin(y.bas), s = cos(y.bas), h = min(YURU, u * 2.2 + 0.1), a = dx / (u || 1) * h, b = dz / (u || 1) * h; k.ileri = c * a - s * b; k.yan = s * a + c * b; k.kos = k.zipla = false; return k; }
    if (this.ayak > 0 || this.n || this.ab) { const iste = abs(k.ileri) + abs(k.yan) > 0.4 || k.zipla; if (iste && this.ab?.t > 0.5) this._abBirak(); else if (iste && this.n && this.n.sn > 1.2) this._birak(false); else { k.ileri = k.yan = 0; k.kos = k.zipla = false; } return k; } return this.ic.kisit(k);
  }

  // ---------------------------------------------------------------- düğme
  /** Cemaatle kılınacaksa namazın şu anki saniyesi (eksi: başlamasına kalan); tek başına kılınacaksa null */
  _cemaat() { if (!this.canli || !this.v) return null; const f = (this.v.gecen - CEMAAT) * SAAT_SN; return f > -BEKLE && f < KATIL ? f : null; }
  get dugme() {
    if (!this.ic || this.yuru || this.n || this.ab || this.ayak > 0 || this.ic.gecis) return ''; const P = this.P, y = this.ic.y; if (!P) return this.abY ? 'Abdest al' : ''; if (!this.canli || !this.o.k.p) return ''; const v = this.v; if (v && this.kildi !== v.ad) return this._cemaat() === null ? `${VAKIT_AD[v.ad]} namazını kıl` : 'Cemaate katıl'; return y && y.y > P.kot + 1.5 ? 'Aşağı in' : '';
  }
  get oran() { return this.ab ? min(1, this.ab.t / ABDEST_SN) : this.n && this.n.faz > 0 ? min(1, this.n.faz / SURE) : -1; }
  ust() { const n = this.n; if (this.ab) return 'Abdest alıyorsun'; if (!n) return ''; return n.faz < 0 ? `${VAKIT_AD[n.vakit]} namazı\nCemaat ${Math.ceil(-n.faz)} sn sonra başlıyor` : `${VAKIT_AD[n.vakit]} namazı\n${durus(n.faz).ad}`; }
  yap() {
    const d = this.dugme, o = this.o, P = this.P; if (!d || this.ara) return false; o.tik(); if (d === 'Abdest al') { this._abdest(); return true; } if (d === 'Aşağı in') { this.ic.atla(() => { const q = P.imam, y = this.ic.y, [X, Z] = P.dunya(q.x, P.saflar.at(-1).z); y.koy(X, Z, P.kible); y.govde = P.kible; }); return true; }
    const s = this._yerSec(P); if (!s) { o.mesaj('Saflar dolu, biraz sonra yeniden dene', 3); return true; } const y = this.ic.y, [X, Z] = P.dunya(s.x, s.z), dur = () => { y.koy(X, Z, y.bas); y.y = y.gozY = P.kot + (s.y || 0); this._dur(P); }, [x, z] = P.yerel(y.x, y.z), uz = hypot(s.x - x, s.z - z);
    if (s.y || y.y > P.kot + 0.6 || uz > UZAK_YER) { this.ic.atla(() => { y.bas = P.kible; y.govde = P.kible; dur(); }); return true; } const git = yol => { if (!yol) { this.ic.atla(() => { y.bas = P.kible; dur(); }); return; } this.yuru = { yol: yol.slice(1).map(q => P.dunya(...q)), i: 0, t: 0, kible: P.kible, bit: () => this._dur(P) }; }; if (uz < 0.3) git([[x, z], [s.x, s.z]]); else this.ara = { P, g: P.alanAdim(x, z), bit: F => git(P.yol(F, s.x, s.z)) }; /* yol birkaç karede aranır */ return true;
  }
  /** Boş saf yeri: cemaat varsa onların ardından gelen sıra, yoksa yakındaki yer. Kadınlar kendi yerlerinde kılar */
  _yerSec(P) {
    const l = this.kadin && P.kadin.length ? P.kadin : P.saflar, y = this.ic.y, [x, z] = P.yerel(y.x, y.z), dolu = this.o.oda.acik ? this.o.oda.liste.filter(o => o.yaya && !o.bekliyor).map(o => P.yerel(o.yaya.x, o.yaya.z)) : [], cem = l === P.saflar && this.canli && this.v ? this._yerler(P) : [], son = cem.length ? max(...cem.map(q => q.sira)) + 1 : 99, bosMu = q => cem.every(c => hypot(c.x - q.x, c.z - q.z) > 0.6) && dolu.every(c => hypot(c[0] - q.x, c[1] - q.z) > 0.6); let en = null, puan = 1e9; for (const q of l) { if (q.sira > son || !bosMu(q)) continue; const p = hypot(q.x - x, (q.z - z) * 0.8) + q.sira * (cem.length ? 1.6 : 0.5); if (p < puan) { puan = p; en = q; } } return en;
  }
  _dur(P) { const f = this._cemaat(), y = this.ic.y; if (!this.v) return; y.bas = this.donus = y.bas; y.vx = y.vz = 0; this.n = { P, vakit: this.v.ad, faz: f ?? 0, sn: 0, x: y.x, z: y.z }; this.o.oda.ag.olayYolla('namaz', { f: this.n.faz }); }
  _birak(bitti) { const n = this.n; this.n = null; this.o.oda.ag.olayYolla('namaz', null); if (bitti) { this.kildi = n.vakit; this.o.basari(); this.o.mesaj('Allah kabul etsin', 3.5); } }
  _abdest() { const q = this.abY, y = this.ic.y; if (!q || hypot(q.x - y.x, q.z - y.z) > 4) return; const bas = () => { y.koy(q.x, q.z, q.bas); if (q.y) { y.x = q.x; y.z = q.z; y.y = y.gozY = q.y; } /* şadırvanın döşemesi yerden yüksektir: koy() yere göre iter */ y.govde = q.bas; this.ab = { t: 0, bas: q.bas, ad: q.otur ? 'abdest' : 'abdestAyak' }; this.o.oda.ag.olayYolla('namaz', { ab: q.otur ? 1 : 2 }); }; hypot(q.x - y.x, q.z - y.z) < 0.7 ? bas() : this.ic.atla(bas); }
  _abBirak(bitti) { this.ab = null; if (this.canli) this.o.oda.ag.olayYolla('namaz', null); if (bitti) { this.temiz = true; this.o.mesaj('Abdestini aldın', 2.5); } }

  // ---------------------------------------------------------------- her kare
  adim(dt) {
    this.t += dt; const o = this.o; if (!this.ic) { if (!o.yaya()) return; this._kur(); } this.v = namazVakti(o.saat(), o.vakitler); if ((this.v?.ad || '') !== this.vakit) { this.vakit = this.v?.ad || ''; this.kildi = ''; } this.ic.kisi.length = 0; this._kisiYaz(); this.ic.adim(dt); this._dugmeler(!!this.icinde); if (!this.on && this.ic.yakin) { this.on = true; this._ayakkabiKur(); this.ic.hazirla(this.ayk, this.sarik, kapiBoya(this.hafif), ...(sivil.kapali ? [sadeOrnek(o.isle)] : [])); } const y = o.yaya(), P = this.P; if (!y) { if (this.n || this.ab) this.cik(); this.abY = null; return; } if (this.ayak > 0) this.ayak = max(0, this.ayak - dt);
    if (this.ara) { const a = this.ara, son = performance.now() + 4; let r; if (a.P !== P) this.ara = null; else { do r = a.g.next(); while (!r.done && performance.now() < son); if (r.done) { this.ara = null; a.bit(r.value); } } }
    if (this.yuru) { const w = this.yuru; w.t += dt; const [X, Z] = w.yol[w.i], u = hypot(X - y.x, Z - y.z); y.bas += sar(w.kible - y.bas) * (1 - exp(-dt * 0.9)); if (u < (w.i < w.yol.length - 1 ? 0.3 : 0.1) && ++w.i >= w.yol.length) { this.yuru = null; w.bit(); } else if (w.t > 25 || !P) this.yuru = null; }
    if (this.n) { const n = this.n; n.faz += dt; n.sn += dt; y.govde = n.P.kible; if (n.sn < 2.5) y.bas += sar(n.P.kible - y.bas) * (1 - exp(-dt * 2.2)); if (!P || !this.canli || hypot(y.x - n.x, y.z - n.z) > 0.35) this._birak(false); else if (n.faz >= SURE) this._birak(true); }
    if (this.ab) { this.ab.t += dt; y.govde = this.ab.bas; if (this.ab.t >= ABDEST_SN) this._abBirak(true); }
    if ((this.abT = (this.abT || 0) - dt) < 0) { this.abT = 0.3; this.abY = null; const m = this.ic.yakin; if (m && !P && o.uygun() && this.canli) { let en = null, d = 2.4; for (let i = 0; i < 5; i++) { const q = abdestYeri(m.P, i, m.P.olcu.cesme ? null : y); if (!q) break; const u = hypot(q.x - y.x, q.z - y.z); if (u < d && !this._dolu(q)) { d = u; en = q; } } this.abY = en; } }
  }
  _dolu(q) { return this.o.oda.acik && this.o.oda.liste.some(o => o.yaya && hypot(o.yaya.x - q.x, o.yaya.z - q.z) < 0.6); }
  /** İçeridekilerin ayak altı gölgesi ve kapının açılması için yerleri */
  _kisiYaz() { const l = this.ic.kisi, y = this.o.yaya(); if (y) l.push({ x: y.x, y: y.y, z: y.z }); if (this.o.oda.acik) for (const o of this.o.oda.liste) if (o.yaya && !o.bekliyor) l.push(o.yaya); for (const c of this.cem) if (c.var_) l.push(c); }

  // ---------------------------------------------------------------- öteki oyuncular
  /** Namaz kılan ya da abdest alan oyuncunun duruşu; yoksa null */
  digerPoz(no, y) { const d = this.duran.get(no); if (!d) return null; const f = this.t - d.an; if (f > (d.ab ? ABDEST_SN + 2 : SURE)) { this.duran.delete(no); return null; } return d.ab ? { ad: d.ab, bas: y.bas, faz: f % ABDEST_SN } : { ad: 'namaz', bas: this.kible(y.x, y.z), faz: max(0, f) }; }
  /** Benim duruşum: { ad, faz, bas } ya da null */
  get benim() { if (this.n) return { ad: 'namaz', faz: max(0, this.n.faz), bas: this.n.P.kible }; if (this.ab) return { ad: this.ab.ad, faz: this.ab.t % ABDEST_SN, bas: this.ab.bas }; if (this.ayak > 0.25) return { ad: 'egil', faz: KAPI_SN - this.ayak }; return null; }

  // ---------------------------------------------------------------- cemaat
  /** Cemaatin saf yerleri: ön safın ortasından yanlara */
  _yerler(P) { return P.saflar.slice(0, this.N - 1); }
  _yolu(P) { let y = this.yollar.get(P); if (!y) this.yollar.set(P, y = new Yollar(P)); return y; }
  /** Kapıdan safa giden yol. Hesap karede bir kişiye yapılır, yolu daha hazır olmayan kişi sonraki karelerde görünür */
  _yolAl(P, i, yer) { const Y = this._yolu(P); if (Y.F && Y.l.has(i)) return Y.l.get(i); if (this.yolHak === 0) return null; if (this.yolHak) this.yolHak = 0; if (!Y.F && this.yolHak === 0) { const son = performance.now() + 3, g = Y.g ||= P.alanAdim(Y.kx, Y.kz); let r; do r = g.next(); while (!r.done && performance.now() < son); if (r.done) Y.F = r.value; return null; } return Y.al(i, yer.x, yer.z); }
  /** Kapının önünden dışarı doğru yürünebilen yol: { n: [[X, Y, Z]...], L } dünya. Basamak yana iniyorsa planda kapının `yol` noktaları vardır, yoksa düz gidilir */
  _disYol(m) {
    if (m.disYol) return m.disYol; const P = m.P, k = P.kapi[0], y = this.ic.y, sx = -sin(k.bas), sz = cos(k.bas), l = [], kutu = (X, Z) => y.kutular(X, Z); let Y = P.kot + (k.disKot ?? 0), X = 0, Z = 0; const R = k.yol && Yollar.olc([[k.x, k.z], ...k.yol]), o = {}; for (let s = 0.6; s < (R ? R.L : 22); s += 0.3) { if (R) { Yollar.yer(R, s, o); [X, Z] = P.dunya(o.x, o.z); } else { X = k.X + sx * s; Z = k.Z + sz * s; } let h = this.o.zemin(X, Z), dolu = false; for (const q of kutu(X, Z)) { const dx = X - q.x, dz = Z - q.z; if (abs(dx * q.cs - dz * q.sn) >= q.a + 0.3 || abs(dx * q.sn + dz * q.cs) >= q.b + 0.3) continue; if (q.h > Y + 0.55 && q.y0 < Y + 1.7) { dolu = true; break; } if (q.h <= Y + 0.55 && abs(dx * q.cs - dz * q.sn) < q.a && abs(dx * q.sn + dz * q.cs) < q.b) h = max(h, q.h); } if (dolu || abs(h - Y) > 0.7 || s > 2 && y.tabanlar?.it(X, Z, 0.4)) break; Y = h; l.push([X, Y, Z]); } return m.disYol = { n: l, L: l.length * 0.3 };
  }
  /** Kişinin g anındaki yeri. Dönüş: false (görünmez) ya da this.q dolu */
  _kisiYeri(m, i, g, q, ic) {
    const P = m.P, yer = i ? this._yerler(P)[i - 1] : P.imam; if (!yer) return false; const Y = this._yolAl(P, i, yer); if (!Y) return false; const n = this.N, f = g - CEMAAT * SAAT_SN, git = f - SURE - gider(i, n), gel = g - gelir(i, n); q.ad = null; q.faz = 0; q.surat = 0;
    if (git > 0) { const s = Y.L - git * HIZ; if (s > 0) { if (!ic) return false; this._ice(P, Y, s, q, -1); return true; } const t = git - Y.L / HIZ - KAPI_SN; if (t < 0) { if (!ic) return false; this._ice(P, Y, 0, q, -1); q.surat = 0; q.ad = 'egil'; q.faz = t + KAPI_SN; return true; } return !ic && this._disa(m, t * HIZ, q, 1); }
    if (gel < 0) return !ic && this._disa(m, -gel * HIZ, q, -1); if (!ic) return false; if (gel < KAPI_SN) { this._ice(P, Y, 0, q, 1); q.surat = 0; q.ad = 'egil'; q.faz = gel; return true; } const s = (gel - KAPI_SN) * HIZ; if (s < Y.L) { this._ice(P, Y, s, q, 1); return true; }
    [q.x, q.z] = P.dunya(yer.x, yer.z); q.y = P.kot; q.bas = P.kible; if (f >= 0 && f < SURE) { q.ad = 'namaz'; q.faz = f; } else if (f < 0 && (f > -9 || !i)) q.ad = 'onde'; else { q.ad = 'namaz'; q.faz = OTURUS; } return true;
  }
  _ice(P, Y, s, q, yon) { Yollar.yer(Y, s, q); const dx = q.dx * yon, dz = q.dz * yon; [q.x, q.z] = P.dunya(q.x, q.z); q.y = P.kot; q.bas = P.bas([dx, dz]); q.surat = HIZ; }
  _disa(m, s, q, yon) { const D = this._disYol(m); if (s >= D.L || !D.n.length) return false; const j = min(D.n.length - 1, floor(s / 0.3)), a = D.n[j], b = D.n[min(D.n.length - 1, j + 1)], t = s / 0.3 - j; q.x = a[0] + (b[0] - a[0]) * t; q.y = a[1] + (b[1] - a[1]) * t; q.z = a[2] + (b[2] - a[2]) * t; const c = D.n[max(0, j - 1)], dx = (b[0] - c[0]) * yon, dz = (b[2] - c[2]) * yon; q.bas = atan2(dx, -dz); q.surat = HIZ; return true; }
  ciz(zaman) {
    this.yolHak = 1;
    const I = this.ic, m = I && (I.icinde || (I.uzak < 60 ? I.yakin : null)); if (!m) { if (this.kisi && this.kVar) { this.kVar = false; for (const c of this.cem) c.var_ = false; this.kisi.bitir(zaman); } if (this.ayk) this.ayk.visible = this.sarik.visible = false; return; }
    const O = this.o, ic = !!I.icinde, P = m.P, K = this.kisi ||= new KariyerKisi({ sahne: O.sahne, meydan: O.meydan(), isle: O.isle, zemin: (x, z) => this.P ? this.P.kot : O.zemin(x, z), sayi: KISI.length + KADIN.length + 1 }); K.corap = ic; this.kVar = true; if (!K.hazir) { K.bitir(zaman); return; } const dt = min(0.1, max(0, zaman - (this.zaman ?? zaman))), g = this.canli && this.v ? this.v.gecen * SAAT_SN : -1; this.zaman = zaman; if (this.cemM !== m) { this.cemM = m; for (const c of this.cem) c.bas = NaN; }
    for (let i = 0; i < this.N; i++) { const q = this.cem[i] ||= { x: 0, y: 0, z: 0, bas: 0, d: NaN, surat: 0, dx: 0, dz: 0 }, e = q.b; q.var_ = g >= 0 && g < CEMAAT * SAAT_SN + SURE + 150 && this._kisiYeri(m, i, g, q, ic); if (!q.var_) { q.b = NaN; continue; } if (e === e && e !== undefined) q.bas = e + sar(q.bas - e) * (1 - exp(-dt * 6)); q.b = q.bas; K.koy(i + 1, q, KISI[i], q.ad, q.faz); if (!i && ic) this._sarikKoy(q); }
    if (ic) { this._oturan(P, K, g); const A = O.arkadan(), p = A?.pilot.grup; if (p?.visible && !(this.canli && O.k.p)) { const b = this.benim; if (K.koy(60, { ...A.o, bas: b?.bas ?? A.o.bas, surat: b ? 0 : A.o.surat }, PILOT, b?.ad ?? null, b?.faz)) p.visible = A.leke.visible = false; } } this._ayakkabi(m, ic, g); if (this.sarik) this.sarik.visible = ic && !!this.cem[0]?.var_; K.bitir(zaman);
  }
  /** Vakit dışında oturan birkaç kişi; ezandan sonra kadınlar mahfilinde kılanlar */
  _oturan(P, K, g) {
    const q = this.oq ||= { x: 0, y: 0, z: 0, bas: 0, surat: 0 }, bos = g < 0 || g > CEMAAT * SAAT_SN + SURE + 150, n = P.saflar.length, f = g - CEMAAT * SAAT_SN; if (bos) for (const [j, u] of [[0, 0.31], [1, 0.62]]) { const s = P.saflar[floor(n * u) + j * 3]; if (!s || this.hafif && j) continue; [q.x, q.z] = P.dunya(s.x, s.z); if (this._yakinBen(q)) continue; q.y = P.kot; q.bas = P.kible; K.koy(40 + j, q, KISI[3 + j * 2], 'namaz', OTURUS); }
    if (!this.hafif && P.kadin.length > 4) for (const [j, u] of [[0, 1], [1, 2]]) { if (bos && j) continue; const s = P.kadin[u]; [q.x, q.z] = P.dunya(s.x, s.z); if (this._yakinBen(q)) continue; q.y = P.kot + s.y; q.bas = P.kible; K.koy(50 + j, q, KADIN[j], f >= -8 && f < 0 && !bos ? 'onde' : 'namaz', !bos && f >= 0 && f < SURE ? f : OTURUS); }
  }
  _yakinBen(q) { const y = this.ic.y; return y && hypot(y.x - q.x, y.z - q.z) < 0.7; }
  /** Kapıdaki raflarda duran ayakkabılar: içeridekiler kadar çift */
  _ayakkabi(m, ic, g) {
    if (!ic) { if (this.ayk) this.ayk.visible = false; return; } this._ayakkabiKur();
    const A = this.ayk, P = m.P, n = this.N, f = g - CEMAAT * SAAT_SN, R = P.olcu.raf, M = MT, c = []; for (let i = 0; i < n; i++) if (g > gelir(i, n) + 1.2 && f < SURE + gider(i, n) + 12) c.push(i); if (this.ayak < 0.5) c.push(20); if (this.o.oda.acik) for (const o of this.o.oda.liste) if (o.yaya && P.icinde(o.yaya.x, o.yaya.z)) c.push(20 + o.no % 6); let j = 0; for (const i of c) { if (j >= 26) break; const [x, z, d, en] = R[i % min(2, R.length)], q = d * PI / 180, kol = floor(en / 0.34), s = i % (kol * 3), a = -en / 2 + 0.2 + (s % kol) * 0.34, h = 0.06 + (1 + floor(s / kol)) * 0.3, X = x + a * cos(q) + 0.2 * sin(q), Z = z - a * sin(q) + 0.2 * cos(q), [WX, WZ] = P.dunya(X, Z); M.makeRotationY(P.don + q + PI).setPosition(WX, P.kot + h, WZ); A.setMatrixAt(j, M); A.setColorAt(j++, RENK.set(AYAKKABI[i % AYAKKABI.length])); } A.count = j; A.visible = j > 0; A.instanceMatrix.needsUpdate = true; if (A.instanceColor) A.instanceColor.needsUpdate = true;
  }
  _ayakkabiKur() { if (this.ayk) return; const kutu = new THREE.BoxGeometry(1, 1, 1, 1, 1, 3), p = kutu.attributes.position, G = new THREE.BufferGeometry(), v = [], id = []; for (const s of [-1, 1]) { const b = v.length / 3; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i) > 0 ? [0.075, 0.095, 0.06, 0.038][Math.round((z + 0.5) * 3)] : 0; v.push(s * 0.058 + p.getX(i) * 0.088 * (1 - max(0, z) * 0.35), y, z * 0.27); } for (const i of kutu.index.array) id.push(b + i); } G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); G.setIndex(id); G.computeVertexNormals(); this.ayk = new THREE.InstancedMesh(G, new THREE.MeshStandardMaterial({ roughness: 0.55 }), 26); this.ayk.name = 'cami-ayakkabi'; this.ayk.setColorAt(0, RENK.set(AYAKKABI[0])); this.ayk.frustumCulled = false; this.o.isle(this.ayk); this.o.sahne.add(this.ayk); const S = this.sarik = new THREE.Group(); S.name = 'cami-sarik'; const b = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0.1], [0.075, 0.1], [0.1, 0.085], [0.128, 0.05], [0.13, 0.02], [0.112, -0.012], [0.098, -0.015]].map(q => new THREE.Vector2(...q)), 18), new THREE.MeshStandardMaterial({ color: '#d9d5ca', roughness: 0.9, side: THREE.DoubleSide })), t = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 6, 0, PI * 2, 0, PI / 2).scale(1, 0.62, 1).translate(0, 0.075, 0), new THREE.MeshStandardMaterial({ color: '#6d1a1c', roughness: 0.9 })); S.add(b, t); S.matrixAutoUpdate = false; this.o.isle(S); this.o.sahne.add(S); this.ayk.visible = S.visible = false; }
  /** İmamın sarığı kişinin başına takılır */
  _sarikKoy(q) { const S = this.sarik, B = sivil.bas?.bedenler?.[1]; if (!S) return; if (sivil.kapali) { const K = this.kisi, k = sadeBoy(K.K.k[K.yer.get(1) * 3]), [R, J] = q.ad === 'namaz' ? sadeIskelet(durus(q.faz))[4] : [DUZ, EKLEM[4]]; MT.set(R[0], R[1], R[2], J[0] * 0.93, R[3], R[4], R[5], (J[1] + 1) * 0.93, R[6], R[7], R[8], J[2] * 0.93, 0, 0, 0, 1); S.matrix.makeRotationY(PI - q.bas).setPosition(q.x, q.y + 0.02, q.z).multiply(M2.makeScale(k, k, k)).multiply(MT).multiply(MT.makeTranslation(0, 0.125, 0)); S.matrixWorldNeedsUpdate = true; return; } if (!B) return; const d = q.ad === 'namaz' ? durus(q.faz) : { ...durus(0), egim: [0, 0, 0.02, 0.03, 0.04] }, [R, J] = iskelet(B.P, d)[4]; MT.set(R[0], R[1], R[2], J[0], R[3], R[4], R[5], J[1] + 1.02, R[6], R[7], R[8], J[2], 0, 0, 0, 1); S.matrix.makeRotationY(PI - q.bas).setPosition(q.x, q.y, q.z).multiply(MT).multiply(MT.makeTranslation(0, 0.13, 0.005)); S.matrixWorldNeedsUpdate = true; }

  // ---------------------------------------------------------------- çizim
  cizOnce() { if (!this.ic) return false; const g = this.o.gok().g, gece = 1 - (g?.gunduz ?? 1); return this.ic.cizOnce(gece, g?.gunes || null, 0.35 + 0.65 * gece); }
  cizSonra() { this.ic?.cizSonra(); }
}
const MT = new THREE.Matrix4(), M2 = new THREE.Matrix4(), DUZ = [1, 0, 0, 0, 1, 0, 0, 0, 1], RENK = new THREE.Color(), AYAKKABI = ['#17130f', '#2b1d14', '#3a2a1e', '#22262c', '#4a3524', '#101114', '#5b4630'];
