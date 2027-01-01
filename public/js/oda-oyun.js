// Aynı odada oynama: ağ, çarpışma, öteki oyuncuların görünümü ve oda ekranı burada oyun döngüsüne bağlanır.
import { OdaAg } from './oda-ag.js'; import { Carpisma, jetKutusu } from './carpisma.js'; import { Oyuncular } from './oyuncular.js'; import { odaEkrani } from './oda-ekran.js'; import { Yolcu, aracOf, bosKoltuk, koltukSay, yakinArac, yolcusu } from './oda-yolcu.js';
export class OdaOyun {
  /** h: oyunun verdiği araçlar (sahne, ucus, duman, ses, ekran, mesaj, pencere, durum(), yaya(), binek(), tramYer(), trafik(), arabaKur(), dumanVar(), kaza(), ucakNo(), dunya(), dunyaKur(), basla(), menu(), yanina(), …) */
  constructor(h) {
    this.h = h; const ag = this.ag = new OdaAg({ adres: location.origin.replace(/^http/, 'ws') + new URL('./oda', location.href).pathname }); this.carp = new Carpisma(); this.liste = []; this.kare = 0; this.sars = 0; this.oynadi = false;
    this.d = { z: 0, bekliyor: true, jet: { x: 0, y: 0, z: 0, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ucak: 0 }, yaya: null }; this.ben = { no: 0, jet: this.d.jet, yaya: null }; this.y = { x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 0, kos: false, yerde: true };
    this.oyuncular = new Oyuncular({ sahne: h.sahne, isle: h.isle }); this.ekran = odaEkrani({ ag, pencere: h.pencere, ses: h.ses, mesaj: h.mesaj, oku: h.oku, yaz: h.yaz, basla: () => h.basla(), cik: () => this.cik(), yanina: (no, bin) => this.yanina(no, bin), binilir: o => !!this.koltuk(o), dunya: () => h.dunya() });
    ag.on('geldi', e => h.mesaj(`${e.oyuncu.ad} odaya girdi`, 2.5)); ag.on('gitti', e => h.mesaj(`${e.oyuncu.ad} ayrıldı`, 2.5)); ag.on('dunya', d => { if (!ag.kurucu) h.dunyaKur(d); });
    ag.on('durum', () => this.isit());
    this.carp.sakin = no => !!h.duruyor?.(no); ag.on('olay', e => { if (e.ad === 'oyun') h.oyunGeldi?.(e.kim, e.veri); else if (e.ad === 'carpma') { const s = this.carp.gelen(e.kim, e.veri); if (s) this._uygula(s); } });
  }
  /** Yenilenirse dönülecek oda; dönüş sürerken eskisi */
  get kimlik() { return this.ag.kimlik || this.donen || null; }
  get acik() { return this.ag.durum === 'bagli' || this.ag.durum === 'kopuk'; }
  get jetler() { return this.acik ? this.oyuncular.jetler : BOS; }
  /** Bu oyuncunun durumunu ağa yazılacak biçime getirir. Menüdeyken uçak vitrindedir: son gerçek durum "bekliyor" olarak kalır */
  _topla() {
    const h = this.h, u = h.ucus, d = this.d, j = d.jet, dr = h.durum(), yaya = h.yaya(); d.bekliyor = !(dr === 'ucus' || dr === 'yaya') || document.hidden; if (dr === 'menu') return this.oynadi; this.oynadi = true;
    j.x = u.konum.x; j.y = u.konum.y; j.z = u.konum.z; j.q[0] = u.yon.x; j.q[1] = u.yon.y; j.q[2] = u.yon.z; j.q[3] = u.yon.w; j.hx = u.hiz.x + u.sav.x; j.hy = u.hiz.y + u.sav.y; j.hz = u.hiz.z + u.sav.z; j.devir = u.devir; j.ay = u.ay; j.takim = u.takim; j.duman = h.dumanVar(); j.yerde = u.yerde; j.askida = u.askida; j.kaza = h.kaza(); j.ucak = h.ucakNo?.() || 0;
    if (yaya) { const y = this.y; y.x = yaya.x; y.y = yaya.y; y.z = yaya.z; y.bas = yaya.govde ?? yaya.bas; y.egim = yaya.egim; y.surat = yaya.surat || 0; y.kos = y.surat > 4; y.yerde = yaya.yerde; y.binek = h.binek?.()?.ag?.() || null; if (y.binek) { y.kos = false; y.yerde = true; } d.yaya = y; } else d.yaya = null; this.ben.no = this.ag.no; this.ben.yaya = d.yaya; return true;
  }
  /** an: karenin zamanı (requestAnimationFrame damgası). Verilmezse kare içindeki oynama uçağı titretir */
  adim(dt, an) {
    if (!this.acik) { if (this.liste.length) this._bosalt(); return; } const h = this.h; if (this._topla()) this.ag.yolla(this.d, an); const l = this.liste = this.ag.oku(an), yaya = h.yaya();
    for (const o of l) { const b = o.yaya?.binek; if (b?.tur !== 'tram' && b?.tur !== 'otobus') continue; this._tasi(o, b); const p = h.tramYer?.(b.no, b.bol, b.lx, b.lz); if (p) { const e = this.yolcu.get(o.no), y = o.yaya; e.x = y.x = p.x; e.y = y.y = p.y; e.z = y.z = p.z; y.surat = 0; } }   // tramvay herkeste aynı saatle yürür: yolcu ağdaki yerine değil tramvayın içine konur
    this._yolcular(l); for (const o of l) { o.sakli = !!h.gizli?.(o); if (o.sakli) o.adGizli = true; }
    if (yaya) { const k = yaya.ucaklar; k.length = 0; for (const o of l) if (o.jet && o.jet.yerde && !o.jet.kaza && !o.bekliyor && Math.hypot(o.jet.x - yaya.x, o.jet.z - yaya.z) < 40) k.push(jetKutusu(o.jet)); if (!this.d.bekliyor && !this.d.yaya?.binek) this._arabalar(l, yaya, k, dt); }
    this.sars = 0; if (!this.d.bekliyor && !this.d.jet.kaza) { for (const s of this.carp.adim(dt, this.ben, l)) { this._uygula(s); if (s.veri) this.ag.olayYolla('carpma', s.veri, s.kime); } this.sars = this.carp.akim(this.ben, l); } h.ucus.sarsinti = Math.max(0, h.ucus.sarsinti - dt * 1.4);
    if (this.kare++ % 12 === 0) this.ekran.guncelle(l, yaya || h.ucus.konum);
  }
  bul(no) { for (const o of this.liste) if (o.no === no) return o; return null; }
  /** Yolcular sürücünün çizilen yerine konur, adları onun adının yanına yazılır; benimle aynı araçta olanın adı yazılmaz */
  _yolcular(l) {
    const h = this.h, ben = this.ag.no, by = h.yaya(), bb = by && h.binek?.(), benim = bb ? bb.tur === 'araba' && !bb.yolcu ? 'araba' : null : by ? null : 'ucak', M = this.binen ||= new Map(); for (const o of l) { o.adGizli = o.icinde = false; o.adlar = ''; }
    if (bb?.yolcu) { const s = this.bul(bb.no); if (s) s.adGizli = true; }
    for (const o of l) {
      const y = o.yaya, b = y?.binek; if (b?.tur !== 'yolcu') { M.delete(o.no); continue; } let s = null;
      if (b.no === ben) { const p = benim === b.arac ? benim === 'araba' ? by : h.ucus.konum : null; if (p) { s = this.d; y.x = p.x; y.y = p.y; y.z = p.z; o.adGizli = true; if (M.get(o.no) !== ben) h.mesaj(`${o.ad} ${benim === 'araba' ? 'arabana' : 'uçağına'} bindi`, 2.5); } }
      else { const q = this.bul(b.no); if (q && aracOf(q) === b.arac) { s = q; const p = q.yaya || q.jet; y.x = p.x; y.y = p.y; y.z = p.z; y.bas = q.yaya ? q.yaya.bas : y.bas; o.adGizli = true; if (!q.adGizli) q.adlar = (q.adlar || q.ad) + ', ' + o.ad; } }
      if (s) M.set(o.no, b.no); y.surat = 0;
    }
    const k = this.donYolcu; if (k && !bb) { const o = this.bul(k.no); if (o && aracOf(o) === k.arac) { this.donYolcu = null; h.yanina(o, true); } else if (performance.now() > k.son) this.donYolcu = null; }
  }
  /** Boş yolcu koltuğu; 0: yok ya da oyuncu yolcu alacak bir araçta değil */
  koltuk(o) { return this.acik && o && !o.bekliyor && !o.jet?.kaza && koltukSay(o) ? bosKoltuk(this.liste, o, this.ag.no) : 0; }
  /** Yürüyenin yanında duran arkadaş aracı (binek.js yakin() sözleşmesi) */
  yakinArac(yaya) { const y = this.acik ? yakinArac(this.liste, yaya) : null; return y && { ad: this.koltuk(y.o) ? `${y.arac === 'araba' ? 'Arabaya' : 'Uçağa'} bin (${y.o.ad})` : 'Boş koltuk yok', uzak: y.uzak, bin: () => this.yolcuOl(y.o) }; }
  yolcuOl(o) { const k = this.koltuk(o); if (!k) { this.h.mesaj('Boş koltuk yok', 2); return null; } return new Yolcu(this.h, this, o, k); }
  /** Yenilenen sayfa: arkadaşı hâlâ aynı araçtaysa yeniden yanına oturur */
  yolcuDon(k) { this.donYolcu = { ...k, son: performance.now() + 15000 }; }
  /** Yolcunun gövdesi ve basan ayakları tramvayla birlikte taşınır: pilot (insan.js) yalnız içerideki yürüyüşünü görür, giden tramvayda duran koşuyor görünmez */
  _tasi(o, b) {
    const m = this.yolcu ||= new Map(), e = m.get(o.no) || {}, P = this.oyuncular.olan.get(o.no)?.pilot, q = P && e.no === b.no && e.kare === this.kare - 1 ? this.h.tramYer(e.no, e.bol, e.lx, e.lz) : null; if (q) { const dx = q.x - e.x, dy = q.y - e.y, dz = q.z - e.z; P.x += dx; P.y += dy; P.z += dz; for (const f of P.ayak) { f.x += dx; f.z += dz; } }
    e.no = b.no; e.bol = b.bol; e.lx = b.lx; e.lz = b.lz; e.kare = this.kare; m.set(o.no, e);
  }
  /** Yürürken: ötekilerin arabası engeldir, hızlı gelen savurur */
  _arabalar(l, yaya, k, dt) {
    this.ezAc = Math.max(0, (this.ezAc || 0) - dt); for (const o of l) {
      const y = o.yaya, b = y?.binek; if (b?.tur !== 'araba' || o.bekliyor || Math.abs(y.y - yaya.y) > 2.5) continue; const dx = yaya.x - y.x, dz = yaya.z - y.z; if (dx * dx + dz * dz > 1600) continue; const f = Math.sin(y.bas), c = -Math.cos(y.bas), ileri = dx * f + dz * c, yan = -dx * c + dz * f;
      if (Math.abs(b.hiz) > 3 && !this.ezAc && Math.abs(yan) < 1.3 && Math.abs(ileri + Math.sign(b.hiz) * -0.4) < 2.9) { this.ezAc = 1; const v = Math.min(Math.abs(b.hiz), 18) * Math.sign(b.hiz) * 0.6, s = Math.sign(yan) || 1; yaya.savrul(f * v - c * s * 2.5, Math.min(4, Math.abs(v) * 0.35), c * v + f * s * 2.5); this.h.ses.carpma?.(Math.min(1, Math.abs(b.hiz) / 15)); this.h.titret(0.5); continue; }
      if (Math.abs(b.hiz) <= 3) k.push({ x: y.x, z: y.z, a: 0.9, b: 2.25, h: y.y + 1.45, y0: y.y, cs: c, sn: f });
    }
  }
  _uygula(s) {
    const h = this.h, u = h.ucus, yaya = h.yaya(); if (yaya && h.binek?.()) return; if (yaya) { if (s.tur.startsWith('yaya')) { yaya.x += s.it[0]; yaya.z += s.it[2]; yaya.savrul(...s.hiz); if (s.siddet > 0.3) h.ses.carpma?.(s.siddet); } return; }
    if (h.durum() !== 'ucus' || u.kaza || !s.tur.startsWith('jet')) return; if (s.kaza) { u.kaza = 'oyuncu'; return; } u.konum.x += s.it[0]; u.konum.y += u.yerde ? 0 : s.it[1]; u.konum.z += s.it[2]; u.itki(...s.hiz); if (s.siddet > 0.05) { h.ses.carpma?.(s.siddet); h.titret(Math.min(1, 0.25 + s.siddet)); }
  }
  /** Kamera kurulduktan sonra: öteki oyuncular çizilir */
  ciz(kam, dt, o) {
    if (!this.acik) return; this.oyuncular.guncelle(this.liste, kam, dt, o); const A = this.arabalar; if (!A) return; A.guncelle(this.liste, kam, dt); const t = this.h.trafik?.(); if (t) t.oteki = A.engeller;   // trafik yol verir, sürülen araba çarpar
  }
  /** Ötekilerin sürdüğü arabalar */
  get arabalar() { return this._ar ||= this.h.arabaKur?.() || null; }
  yanina(no, bin = false) { const o = this.bul(no); if (o) this.h.yanina(o, bin); }
  dunyaYolla(d) { if (this.acik && this.ag.kurucu) this.ag.dunyaYolla(d); }
  _bosalt() { this.liste = []; this.binen?.clear(); this.donYolcu = null; this.carp.sifirla(); this.sars = 0; this.oyuncular.temizle(); this._ar?.guncelle(BOS, YERSIZ, 0); const y = this.h.yaya(); if (y) y.ucaklar.length = 0; }
  /** Odaya girilince öteki oyuncuların uçakları önceden hazırlanır, ilk göründüklerinde oyun takılmaz. Yükleme sürerken bekler: önce şehir */
  isit() { if (this.ag.durum !== 'bagli' || this.h.durum() === 'yukle') return this.isinma || null; if (!this.isinma) { try { new RTCPeerConnection().close(); } catch { /* doğrudan yol yoksa sunucudan oynanır */ } this.isinma = Promise.resolve(this.h.isin?.(this.oyuncular)).catch(() => {}); this.isinma.then(() => this.arabalar?.hazirla()).catch(() => {}); } return this.isinma; }   // tarayıcı ilk doğrudan bağlantıda sayfayı durdurur: oda penceresi açıkken geçsin
  /** Yenilenen sayfa odasına döner; kurucuya oda saatini sunucu ayrıca bildirmez, saklanan alınır */
  async don(kimlik) { this.donen = kimlik; const oldu = await this.ekran.don(kimlik); this.donen = null; if (!oldu) return false; if (this.ag.dunya) this.h.dunyaKur(this.ag.dunya); return true; }
  /** Oda ekranı çağırır: oyuncu çıktı ya da bağlantı geri gelmedi. Uçuş sürer, yalnız ötekiler gider */
  cik() { this._bosalt(); }
}
const BOS = [], YERSIZ = { position: { x: 0, y: 0, z: 0 } };
