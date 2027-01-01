// Hattında giden belediye otobüsüne yolcu olarak binme: durakta kapıdan biniş, içeride yürüme ve oturma, durakta iniş. Sözleşme binek.js başındadır.
// Otobüsün hareketi trafiktendir (otobus.js); yanındaki otobüsün yerine içi olan gövde çizilir (is-otobus.js OtobusGovde), yolcuları da oradaki Yolcular yürütür. Duraklar otobus-durak.js ve otobus-durak-sahne.js.
import * as THREE from 'three'; import { Yaya } from './yaya.js'; import { Yol } from './tram-plan.js'; import { nefes, ondenDerle } from './arac.js'; import { evren } from './atmosfer.js';
import { BOY, EN, GOVDE, GOZ_OTUR, KAPI, KOLTUK, KUTULAR, ON, TABAN, cikis, yakinKoltuk } from './otobus-plan.js'; import { durakAdi, duraklar, gelenler, metre, sonraki, sureYaz } from './otobus-durak.js';
const { PI, sin, cos, atan2, hypot, max, min, floor, abs } = Math, kir = (v, a, b) => min(b, max(a, v)), sar = a => atan2(sin(a), cos(a)), yum = u => u * u * (3 - 2 * u);
const GOZ = 1.66, BIN_UZAK = 2.6, YUKLE = 170, BAK = 60, BIRAK = 78, OTELE = 0.28, ACIK = 0.75, EN_BEKLE = 14, NO_BOL = 9;   // OTELE: gövdenin ekseni trafikteki modelin ortasından bu kadar öndedir
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = [0, 0, 0], DUR = { ileri: 0, yan: 0, zipla: false };

export function otobusKur(o) { return o.trafik?.otobus?.a.length ? new OtobusKaynak(o, o.trafik.otobus) : null; }

class OtobusKaynak {
  constructor(o, B) {
    this.o = o; this.B = B; this.otobus = B; this.a = null; this.m = null; this.Y = null; this.binek = null; this.kisi = []; this.dur = null; this.sahne = null; this.duraklar = duraklar(B); this.kutu = { x: 0, z: 0, a: EN, b: BOY / 2, h: 0, y0: 0, cs: 1, sn: 0 }; this.kutuVar = false; this.liste = [];
    const eski = o.yaya.kutular; o.yaya.kutular = (x, z) => { const a = eski(x, z), d = this.sahne?.kutular(x, z) || 0; if (!this.kutuVar && !d.length) return a; const l = this.liste; l.length = 0; for (const k of a) l.push(k); if (this.kutuVar) l.push(this.kutu); if (d.length) for (const k of d) l.push(k); return l; };
  }
  /** Otobüsün dünyadaki yeri → nesneye: -z ileri, taban yerde */
  poz(a, n) {
    let { x, y, z, aci, egim } = a; if (!a.o || x > 1e8) { const c = this.c ||= {}; this.B.parca(a.hat, metre(this.B, a), c); x = c.x; z = c.z; y = c.y ?? this.o.zemin(x, z); aci = atan2(c.dx, c.dz); egim = 0; }
    n.position.set(x + sin(aci) * OTELE, y + sin(egim) * OTELE, z + cos(aci) * OTELE); n.rotation.set(egim, aci + PI, 0, 'YXZ'); n.updateMatrixWorld(true); return PI - aci;
  }
  /** Gövdenin ve durakların modeli, bir otobüs ya da durak yaklaşınca arka planda yüklenir */
  async _yukle() {
    if (this.yuk) return; this.yuk = true; try {
      const [q, d] = await Promise.all([import('./is-otobus.js'), import('./otobus-durak-sahne.js')]); await nefes(); this.sahne = new d.DurakSahne({ ...this.o, zemin: (x, z) => this.o.yaya.zemin(x, z), liste: this.duraklar, B: this.B }); await nefes(); const m = new q.OtobusGovde(this.o.isle); m.grup.binek = true; await ondenDerle(m.grup, this.o); m.grup.visible = false; this.o.sahne.add(m.grup); this.q = q; this.m = m;
    } catch (h) { console.warn('otobüs içi:', h); setTimeout(() => { this.yuk = false; }, 8000); }
  }
  /** Ayrıntılı gövde bu otobüse geçer */
  _sec(a) {
    if (this.a) this.a.gizli = false; this.a = a; this.dur = null; this.kisi.length = 0; this.kutuVar = false; if (!this.m) return; this.m.grup.visible = !!a; if (!a) { this.Y = null; return; } a.gizli = true; this.m.hat(a.hat.no, a.hat.ad); this.m.renk(a.r1[1] > 100); this.m.kapi = a.bek > 1.8 ? 1 : 0; this.m.hareket('kapi', this.m.kapi); this.m._kanat();
    this.Y = new this.q.Yolcular({ no: a.no, zemin: (x, z) => this.o.yaya.zemin(x, z), bip: () => this.o.ses.sehir?.cal('kapi-zili', 0.25) }); this.Y.doldur(3 + a.no % 5); if (a.bek > 0) this.dur = { i: a.di, t: 9, basladi: true };
  }
  guncelle(dt) {
    const y = this.o.yaya, B = this.B; this.T = (this.T || 0) + dt; if (!this.yuk) { if ((this.sor = (this.sor || 0) - dt) > 0) return; this.sor = 0.5; if (this.binek || B.a.some(a => a.o && hypot(a.x - y.x, a.z - y.z) < YUKLE) || this.duraklar.some(d => hypot(d.x - y.x, d.z - y.z) < YUKLE)) this._yukle(); return; }
    this.sahne?.guncelle(this.o.kam.position, dt); if (!this.m) return; let hedef = this.binek?.a || null;
    if (!hedef) { if (this.a && this.a.o && hypot(this.a.x - y.x, this.a.z - y.z) < BIRAK) hedef = this.a; let en = hedef ? hypot(hedef.x - y.x, hedef.z - y.z) - 12 : BAK; for (const a of B.a) { if (!a.o || a.x > 1e8 || a === hedef) continue; const u = hypot(a.x - y.x, a.z - y.z); if (u < en) { en = u; hedef = a; } } }
    if (hedef !== this.a) this._sec(hedef); if (!this.a) return; this._yurut(this.a, dt);
  }
  _yurut(a, dt) {
    const m = this.m, bas = this.poz(a, m.grup), y = this.o.yaya, D = this.dur, h = a.hat, v0 = this.v0 || 0, duruyor = a.o && a.bek > 0 && a.v < 0.12; this.v0 = a.v; this.ivme = (this.ivme || 0) + (kir((a.v - v0) / max(dt, 1e-3), -1.6, 1.6) - (this.ivme || 0)) * (1 - Math.exp(-dt * 2.5));
    // durak: kapılar açılır, inen iner, binen biner; kapıda biri varken otobüs kalkmaz
    if (duruyor && !D) { this.dur = { i: a.di, t: 0, ek: 0 }; this._kapiSes(); } const d = this.dur; if (d) {
      d.t += dt; if (!d.basladi && d.t > 1) { d.basladi = true; this.Y.indirBindir((a.no + d.i * 7) % 4, d.i); } const yakinda = !this.binek && hypot(y.x - a.x, y.z - a.z) < 11, tut = this.Y.mesgul || this.binek?.gecis || d.t < 5 || yakinda && d.ek < 8; if (duruyor && a.bek < 2 && tut && d.ek < EN_BEKLE) { d.ek += dt; a.bek = 2; } if (this.binek && !tut && a.bek > 5 && this.B.T.tram.odaSaat?.() == null) a.bek = 5; /* tarifesini beklemez: yolcusu hazır */ const ac = duruyor && a.bek > 1.5; if (d.ac && !ac) this._kapiSes(); d.ac = ac; m.hareket('kapi', ac ? 1 : 0); if (!duruyor && a.v > 1) this.dur = null;
    } else m.hareket('kapi', 0);
    // sıradaki durakta bekleyenler
    const s = h.yerler?.[a.di]; if (s && !this.dur && this.bekI !== a.di && hypot(s.x - a.x, s.z - a.z) < 150) { this.bekI = a.di; this.Y.l = this.Y.l.filter(p => p.hal !== 'durakta'); this.Y.bekle({ b: s.b, kx: s.kx, kz: s.kz, n: (a.no * 3 + a.di * 5) % 4 }, a.di); }
    m.adim(dt); const don = this.don ||= [0, 0, 0, 0], g = a.yol / 0.48; don.fill(g); const c = sar(bas - (this.bas0 ?? bas)); this.bas0 = bas; this.dir = (this.dir || 0) + (kir(-c / max(dt, 1e-3) * 5.9 / max(2, a.v), -0.6, 0.6) - (this.dir || 0)) * min(1, dt * 4); m.teker(don, this.dir); m.isik({ far: evren[3] > 0.3, fren: a.fren > 0.1 || a.v < 0.1 });
    const X = this.X ||= {}; X.x = m.grup.position.x; X.z = m.grup.position.z; X.bas = bas; this.kisi.length = 0; this.Y.adim(dt, X, m, this.kisi); const B = this.binek; if (B?.icten) this.kisi = this.kisi.filter(q => hypot(q.x - B.x, q.z - B.z) > 0.48); /* yanından geçen yolcu gözün içine girmez */ const w = m.yer(-0.72, 1.33, 0.2, V); this.kisi.push({ no: 'sofor', x: w.x, y: w.y, z: w.z, bas, surat: 0, ad: 'isSur', faz: this.T % 3, gorunum: SOFOR }); this.cizilen ||= [{ g: { no: 'hat' }, kisiler: null }]; this.cizilen[0].kisiler = this.kisi;
    const k = this.kutu; this.kutuVar = !this.binek; k.sn = sin(PI - bas); k.cs = cos(PI - bas); k.x = a.x; k.z = a.z; k.y0 = a.y; k.h = a.y + 3;
  }
  _kapiSes() { this.o.ses.sehir?.cal('araba-kapi', 0.35); }
  /** Çizilecek kişiler (is-oyun.js ciz) */
  get kisiler() { return this.a && this.m && this.cizilen || BOS; }
  yakin(y) {
    const a = this.a, m = this.m; if (this.binek || !a || !m || m.kapi < ACIK || !this.dur?.ac) return null; let en = BIN_UZAK, kapi = -1; KAPI.forEach((K, i) => { const w = m.yer(1.5, (K.a + K.b) / 2, 0, V), u = hypot(w.x - y.x, w.z - y.z); if (u < en && abs(w.y - y.y) < 1.5) { en = u; kapi = i; } });
    return kapi < 0 ? null : { ad: 'Otobüse bin', tur: 'otobus', uzak: en, bin: () => new OtobusBinek(this, a, { x: 0.35, z: (KAPI[kapi].a + KAPI[kapi].b) / 2 + 0.5 - ON, bas: y.bas - this.X.bas, egim: y.egim }).gir(y.goz, kapi) };
  }
  /** Durakta beklerken: durağın adı, gelecek otobüsler ve süreleri */
  ust() { if (this.binek) return ''; const y = this.o.yaya; let en = 9, d = null; for (const q of this.duraklar) { const u = hypot(q.kx - y.x, q.kz - y.z); if (u < en) { en = u; d = q; } } if (!d) return ''; return `${durakAdi(d)}\n${gelenler(this.B, d).map(g => `${g.h.no}: ${sureYaz(g.sn)}`).join('   ')}`; }
  geri(k) { if (k?.tur !== 'otobus') return null; const a = this.B.a.find(a => a.no === k.no); if (!a || ![k.x, k.z, k.bas].every(Number.isFinite) || abs(k.x) > 1.3 || abs(k.z) > 7) return null; return new OtobusBinek(this, a, k); }
  /** Odadaki yolcunun yeri: otobüs sırası ve içindeki yer → { x, y, z, bas } */
  yer(no, lx, lz) { const a = this.B.a[no]; if (!a) return null; const n = this.on ||= new THREE.Object3D(), bas = this.poz(a, n); V.set(lx, TABAN, lz).applyMatrix4(n.matrixWorld); return { x: V.x, y: V.y, z: V.z, bas }; }
}
const BOS = [], SOFOR = { cins: 'erkek', kiyafet: 'ceketli', renk: 5, ten: 1, sac: 1 };

class OtobusBinek {
  constructor(K, a, k) {
    this.tur = 'otobus'; this.k = K; this.a = a; K.binek = this; const y = this.yu = new Yaya({ zemin: () => TABAN, kutular: () => KUTULAR, yaricap: GOVDE }); y.koy(k.x, k.z, Number.isFinite(k.bas) ? k.bas : 0); y.egim = kir(+k.egim || 0, -1.4, 1.4); y.adimAt = () => K.o.ses.adim(false, true);
    this.koltuk = KOLTUK[k.koltuk] ? k.koltuk : -1; this.otur = this.koltuk >= 0 ? 1 : 0; this.zip = true; this.x = this.y = this.z = this.bas = this.surat = 0; this.neden = 'Durakta inebilirsin'; this.gosterge = null; this.n = new THREE.Object3D(); this.goz = [0, 0, 0]; this.zaman = this.yanal = 0; this.kamera_ = 'goz'; this.dBas = 0; this.dEgim = -0.16; this.uz = 11;
    this.yol = this.cik = null; this.yolT = this.yolSure = 1; this.cikti = false; this.sakin = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1; this._yer();
  }
  get parcalar() { return this.kamera_ === 'goz' && this.k.m ? this.pr ||= [this.k.m.grup] : null; }
  get icten() { return this.kamera_ === 'goz'; } get hiz() { return this.a.v; } get devir() { const v = this.a.v; return v < 0.3 ? 0.06 : 0.14 + (v % 6.5) / 6.5 * 0.2; } get gaz() { return kir(0.15 + (this.k.ivme || 0) * 0.6, 0, 1); }
  /** Binme ve inme sürüyor: otobüs bekler */
  get gecis() { return this.yolT < 1 || !!this.cik; }
  get acik() { const K = this.k; return !!K.m && K.a === this.a && !!K.dur?.ac && K.m.kapi >= ACIK; }
  get dugme() { return this.acik && !this.cik ? 'Otobüsten in' : ''; }
  get durum() { return this.koltuk >= 0 ? 'Kalk' : 'Otur'; }
  _yer() { const y = this.yu; this.oBas = this.k.poz(this.a, this.n); V.set(y.x, TABAN, y.z).applyMatrix4(this.n.matrixWorld); this.x = V.x; this.y = V.y; this.z = V.z; this.bas = this.oBas + y.bas; this.surat = this.a.v + (y.surat || 0); }
  _w(x, d, h) { V.set(x, TABAN + h, d - ON).applyMatrix4(this.n.matrixWorld); return [V.x, V.y, V.z]; }
  gir(g, kapi) { const o = (KAPI[kapi].a + KAPI[kapi].b) / 2, y = this.yu; this._yer(); const e = this._w(1.55, o, GOZ); e[1] = g.y + (e[1] - g.y) * 0.3; this.yol = new Yol([[g.x, g.y, g.z], e, this._w(0.8, o, GOZ), this._w(y.x, y.z + ON, GOZ)]); this.yolT = 0; this.yolSure = kir(this.yol.boy / 2.2, 0.6, 1.8); return this; }
  adim(dt, g) {
    const a = this.a, y = this.yu, K = this.k, Y = K.a === a ? K.Y : null; if (this.kamera_ === 'dis') { this.dBas += g.bakX; this.dEgim = kir(this.dEgim - g.bakY, -1.1, 0.25); } else y.bak(g.bakX, g.bakY);
    if (this.yolT < 1) { const o = this.yolT; this.yolT = min(1, o + dt / this.yolSure); for (const e of [0.3, 0.7]) if (o < e && this.yolT >= e) K.o.ses.adim(false, true); } if (this.cik) { const c = this.cik, e = yum(this.yolT); y.bas = c.b0 + c.don * e; y.egim = c.e0 * (1 - e); if (this.yolT >= 1) this.cikti = true; g = DUR; }
    const basti = g.zipla && !this.zip; this.zip = !!g.zipla; if (this.koltuk >= 0) { if (basti || hypot(g.ileri, g.yan) > 0.3) { this.koltuk = -1; if (Y) Y.ayrik = null; y.vx = y.vz = 0; y.x = kir(y.x, -0.12, 0.12); } }
    else if (basti && !this.gecis) { const k = yakinKoltuk(y, Y?.dolu); if (k >= 0) { this.koltuk = this.son = k; if (Y) Y.ayrik = KOLTUK[k]; this.don = sar(-y.bas); } }
    if (this.koltuk >= 0) { const q = KOLTUK[this.koltuk]; y.vx = y.vz = y.surat = 0; y.z = q[1] - ON; this.otur = min(1, this.otur + dt * 1.7); if (this.don) { const d = this.don * (1 - Math.exp(-dt * 5)); y.bas += d; this.don -= d; if (abs(this.don) < 1e-3) this.don = 0; } } else { this.otur = max(0, this.otur - dt * 1.9); this.don = 0; if (!this.cik) y.adim(dt, { ileri: g.ileri, yan: g.yan, kos: false, zipla: false }); }
    const b0 = this.oBas; this.zaman += dt * (0.4 + a.v * 0.12); this._yer(); const w = sar(this.oBas - b0) / max(dt, 1e-3); this.yanal += (kir(w * a.v, -1.4, 1.4) - this.yanal) * (1 - Math.exp(-dt * 2.5));
  }
  _goz() { const y = this.yu, g = y.goz, s = yum(this.otur), q = KOLTUK[this.koltuk >= 0 ? this.koltuk : this.son ?? 0], k = this.sakin * kir(this.a.v / 9, 0, 1), z = this.zaman; V.set(g.x + (q[0] - g.x) * s + sin(z * 2.1) * 0.007 * k, g.y + (TABAN + GOZ_OTUR - g.y) * s + (sin(z * 7.3) + sin(z * 4.9)) * 0.0024 * k, g.z + (q[1] - ON - 0.03 - g.z) * s).applyMatrix4(this.n.matrixWorld); this.goz[0] = V.x; this.goz[1] = V.y; this.goz[2] = V.z; return this.goz; }
  kamera(dt, kam) {
    const y = this.yu, p = kam.position; if (this.kamera_ === 'dis' && !this.cik) { const b = this.oBas + this.dBas, c = cos(this.dEgim), n = this.n.position, u = this.uz; p.set(n.x - sin(b) * c * u, n.y + 2.1 - sin(this.dEgim) * u, n.z + cos(b) * c * u); p.y = max(p.y, this.k.o.yaya.zemin(p.x, p.z) + 0.6); kam.up.set(0, 1, 0); kam.lookAt(n.x, n.y + 2.1, n.z); return { fov: 62, yakin: 0.3 }; }
    const G = this.cik ? this.goz : this._goz(), k = this.sakin * kir(this.a.v / 9, 0, 1); if (this.gecis) { const e = yum(this.yolT); this.yol.nokta(e, P); if (this.cik) p.set(P[0], P[1], P[2]); else { const s = this.yol.n.at(-1); p.set(P[0] + (G[0] - s[0]) * e, P[1] + (G[1] - s[1]) * e, P[2] + (G[2] - s[2]) * e); } } else p.set(G[0], G[1], G[2]);
    Q.setFromEuler(E.set(this.sakin * (this.k.ivme || 0) * -0.009, 0, this.sakin * (this.yanal * 0.014 + sin(this.zaman * 1.7) * 0.002 * k), 'YXZ')); kam.quaternion.copy(this.n.quaternion).multiply(Q).multiply(Q.setFromEuler(E.set(y.egim, -y.bas, 0, 'YXZ'))); return { fov: 68, yakin: 0.07 };
  }
  kameraDegis() { this.kamera_ = this.kamera_ === 'goz' ? 'dis' : 'goz'; this.dBas = 0; this.dEgim = -0.2; }
  /** İlk çağrı iniş yürüyüşünü başlatır, yürüyüş bitince inilen yeri verir (tram-oyun.js gibi) */
  in() {
    if (this.cik) return this.cikti ? this.cik : null; if (!this.acik) return null; const K = this.k, D = K.o.yaya, y = this.yu, d = y.z + ON; this.kamera_ = 'goz'; let yer = null; const g = [...this._goz()], sira = d < 3.2 ? [0, 1] : [1, 0]; K.kutuVar = true;
    for (const i of sira) { const o = (KAPI[i].a + KAPI[i].b) / 2; for (const [dis, kay] of [[2.2, 0], [2.6, 0], [2.0, 0.5], [2.0, -0.5], [3.1, 0], [2.6, 0.9], [2.6, -0.9]]) { const w = this._w(dis, o + kay, 0); if (!D._dolu(w[0], w[2], 0.34)) { yer = [i, w[0], w[2]]; break; } } if (yer) break; } if (!yer) { const w = this._w(2.4, (KAPI[sira[0]].a + KAPI[sira[0]].b) / 2, 0); yer = [sira[0], ...D.bosNokta(w[0], w[2], 8)]; }
    K.kutuVar = false; const [i, x, z] = yer, n = cikis(y.x, d, i, 1.5).map(q => this._w(q[0], q[1], GOZ)); n[0] = g; n.push([x, D.zemin(x, z) + GOZ, z]); const s = n.at(-2), bas = atan2(x - s[0], -(z - s[2])), don = sar(bas - this.oBas - y.bas); this.cik = { x, z, bas, b0: y.bas, e0: y.egim, don }; this.koltuk = -1; if (K.Y) K.Y.ayrik = null; this.yol = new Yol(n); this.yolT = 0; this.yolSure = kir(max(this.yol.boy / 2.3, abs(don) / 2), 0.8, 3.2); this.neden = ''; return null;
  }
  bitir() { this.k.binek = null; if (this.k.Y) this.k.Y.ayrik = null; }
  ust() { const s = sonraki(this.k.B, this.a); return `${this.a.hat.no} ${this.a.hat.ad}\n${this.a.bek > 0 && this.a.v < 0.12 ? durakAdi(s) : `Sonraki durak: ${s.ad}, ${sureYaz(s.sn)}`}`; }
  sakla() { const y = this.yu; return { tur: 'otobus', no: this.a.no, x: y.x, z: y.z, bas: y.bas, egim: y.egim, koltuk: this.koltuk }; }
  ag() { const y = this.yu, a = this._ag ||= { tur: 'otobus', no: this.k.B.a.indexOf(this.a), bol: NO_BOL, lx: 0, lz: 0 }, q = this.koltuk >= 0 ? KOLTUK[this.koltuk] : null; a.lx = q ? q[0] : y.x; a.lz = q ? q[1] - ON : y.z; return a; }
}
