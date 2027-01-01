// Online şehrin mekânları oyunda: halay ve tramvay. Etliekmek lokantaları firin-oyun.js'te, Bosna'nın dükkânları bosna-oyun.js'te, camiler ve namaz cami-akis.js'tedir; buraya birkaç satırla bağlanırlar.
import { CAMI, DURAK_YER, FIRIN, HALAY, HALAY_KISI, HALAY_SN, MEKAN, VAKIT_AD, halayVar, halayYeri, namazVakti } from './mekan-kural.js'; import { HALAY_SURE, halayYol } from './halay-durus.js'; import { peronUzak } from './is-kural.js'; import { FirinOyun } from './firin-oyun.js'; import { BosnaOyun } from './bosna-oyun.js'; import { TramBilet } from './is-tram.js'; import { DUKKAN, OX, OZ, iceride } from './yapilar/bosna-yer.js';
const YAKIN = MEKAN.filter(m => m.tur === 'durak' || m.tur === 'halay'), YAKINLIK = { durak: 6, halay: 8.5 }, uzaklik = (m, y) => Math.min(Math.hypot(m.x - y.x, m.z - y.z), m.tur === 'durak' ? peronUzak(DURAK_YER.indexOf(m), y.x, y.z) : Infinity), GOR = 260;   // m: düğmenin çıktığı uzaklık. Halayı bosna.js çizer
export class MekanOyun {
  /** o: { k: Kariyer, oda, sahne, meydan, isle, zemin(x, z), yaya(), binek(), serbest(), saat(), vakitler, ezanVar(), mesaj, tik(), basari(), menu: YemekMenu, cami: CamiAkis } */
  constructor(o) { this.o = o; this.yakin = null; this.cami = o.cami; this.vakit = undefined; this.yer = 0; this.pozlar = new Map(); this.t = 0; this.poz = null; this.bilet = new TramBilet(o); this.firin = new FirinOyun(o); this.dukkan = new BosnaOyun(Object.assign(Object.create(o), { takim: () => this.firin.ic }));
    o.oda.ag.on('geldi', e => { if (this.poz) o.oda.ag.olayYolla('poz', { ad: this.poz.ad }, e.oyuncu.no); });   // sonradan giren de oturanı, oynayanı görür
    o.oda.ag.on('olay', e => { if (e.ad === 'poz') { const a = e.veri?.ad; if (a === 'halay') this.pozlar.set(e.kim, a); else this.pozlar.delete(e.kim); } }); o.oda.ag.on('gitti', e => this.pozlar.delete(e.oyuncu.no)); }
  get acik() { return this.o.oda.ag.durum === 'bagli' && this.o.serbest(); }
  get namazda() { return this.cami.namazda; }
  get halayda() { return this.poz?.ad === 'halay'; }
  /** Lokantanın ya da Bosna'daki dükkânlardan birinin içinde mi: duvarın ardındaki yer adları yazılmaz (oyun.js) */
  get iceride() { const y = this.o.yaya(); return !!y && (this.firin.iceride(y) || DUKKAN.some((d, i) => iceride(d, y.x - OX, y.z - OZ) && Math.abs(y.y - this.dukkan.taban(i)) < 2.5)); }
  /** Kişinin arkadan görünmesi gereken anlar */
  get mesgul() { return this.cami.mesgul || !!this.poz || this.firin.mesgul || this.dukkan.mesgul; }
  /** Halayda, masada ya da namazda mı (0: ben) */
  duruyor(no) { return this.firin.duruyor(no) || this.dukkan.duruyor(no) || (no ? this.pozlar.has(no) || this.cami.duran.has(no) : !!this.poz || this.cami.mesgul); }
  /** Dükkânda oturan ya da halay oynayan öteki oyuncu: duruş ve yön */
  digerPoz(no, y) { const q = this.dukkan.digerPoz(no, y); if (q) return q; const ad = this.pozlar.get(no); if (!ad) return null; const u = Math.hypot(y.x - HALAY.x, y.z - HALAY.z); return u > 0.5 && u < HALAY.r + 1.5 ? { ad, bas: Math.atan2(HALAY.x - y.x, y.z - HALAY.z), faz: this.o.ortak() % HALAY_SURE } : null; }
  _pozKoy(p) { this.poz = p; this.o.oda.ag.olayYolla('poz', p && { ad: p.ad }); }
  _enYakin(y) { let en = null, u = GOR; for (const m of YAKIN) { const d = uzaklik(m, y); if (d < u) { u = d; en = m; } } return en; }
  get dugme() {
    if (this.halayda) return 'Halaydan çık'; const bl = !this.poz && !this.cami.mesgul && this.bilet.dugme; if (bl) return bl; const c = this.poz ? '' : this.cami.dugme; if (c) return c; if (this.firin.dugme || this.dukkan.dugme) return this.firin.dugme || this.dukkan.dugme; const m = this.yakin; if (!m || this.poz || this.cami.mesgul || this.o.menu.acik) return ''; if (m.tur === 'firin' || m.tur === 'bufe') return ''; if (m.tur === 'durak') return 'Tramvay bileti'; return m.tur === 'halay' && halayVar(this.o.saat(), this.o.vakitler) ? 'Halaya katıl' : '';
  }
  get oran() { if (this.firin.oran >= 0) return this.firin.oran; if (this.dukkan.oran >= 0) return this.dukkan.oran; return this.cami.oran; }
  yap() {
    if (!this.halayda && !this.poz && !this.cami.mesgul && this.bilet.yap()) return true; if (!this.halayda && !this.poz && this.cami.yap() || !this.halayda && (this.firin.yap() || this.dukkan.yap())) return true; if (!this.dugme) return false; const o = this.o, m = this.yakin; if (this.halayda) { o.tik(); this._pozKoy(null); return true; } if (!o.k.p) { o.mesaj('Önce telefondan Karataylı kartını çıkar', 3); return true; } o.tik(); if (m.tur === 'halay') { this._pozKoy({ ad: 'halay', i: HALAY_KISI + (o.oda.ag.no - 1) % 8, sn: 0, x: NaN, z: NaN, bas: 0, faz: 0 }); return true; } o.menu.ac(m); return true;
  }
  /** Yemek alındı: sipariş masaya gelir */
  ye(ad, tok = 10) { (this.yakin?.tur === 'bufe' ? this.dukkan : this.firin).siparis(ad, tok); }
  _pozAdim(dt, y) {
    const p = this.poz, o = this.o; if (o.binek() || Math.hypot(y.x - p.x, y.z - p.z) > (p.ad === 'halay' ? 0.03 : 0.3)) return this._pozKoy(null); if (p.ad !== 'halay') return; if (!halayVar(o.saat(), o.vakitler)) { this._pozKoy(null); o.mesaj('Halay bitti', 3); return; }
    const T = o.ortak(), q = halayYeri(p.i, halayYol(T)); Object.assign(p, q); p.faz = T % HALAY_SURE; y.x = q.x; y.z = q.z; y.y = Math.max(y.y, o.zemin(q.x, q.z)); y.govde = q.bas; const e = p.sn; p.sn += dt; if (e < HALAY_SN && p.sn >= HALAY_SN) o.k.iste('halay').then(v => { if (v.halay) { o.basari(); o.mesaj(`Halay oynadın, ${v.halay} deneyim kazandın`, 4); } }).catch(() => {});
  }
  adim(dt) {
    this.t += dt; const o = this.o, y = o.yaya(); this.firin.adim(dt); this.dukkan.adim(dt); this.bilet.adim(dt); if (!this.acik) { this.poz = null; this.yakin = this.m = null; this.vakit = undefined; o.menu.kapat(true); return; }
    const v = namazVakti(o.saat(), o.vakitler); if ((v?.ad || '') !== this.vakit) { const ilk = this.vakit === undefined; this.vakit = v?.ad || ''; if (v && !ilk && v.gecen < 0.2) o.mesaj(o.ezanVar() ? `${VAKIT_AD[v.ad]} ezanı okunuyor` : `${VAKIT_AD[v.ad]} vakti girdi`, 5); }
    if (!y) { if (this.poz) this._pozKoy(null); this.m = this.yakin = null; return; } if (!this.m || (this.yer -= dt) < 0) { this.yer = 0.5; this.m = this._enYakin(y); } const e = this.m, u = e ? uzaklik(e, y) : 1e9; if (this.poz) { if (Number.isNaN(this.poz.x)) { this.poz.x = y.x; this.poz.z = y.z; } this._pozAdim(dt, y); }
    this.yakin = this.firin.yer || this.dukkan.yer || (e && !o.binek() && !this.cami.icinde && u < YAKINLIK[e.tur] ? e : null); if (o.menu.acik && !this.yakin && o.menu.f.tur !== 'bilet') o.menu.kapat();
  }
  ust() { return this.cami.ust() || this.bilet.ust() || this.firin.ust() || this.dukkan.ust(); }
}
export { CAMI, FIRIN };
