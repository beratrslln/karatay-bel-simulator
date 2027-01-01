// Araba kullanma: kenarda ya da trafikte duran arabaya binme, sürüş, kamera, inme. Sözleşme binek.js başındadır. Fizik araba.js + araba-dunya.js (Rapier), model araba-model.js.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { BICIM, ondenDerle } from './arac.js'; import { JetGolge } from './jetgolge.js'; import { yuzeyYukle, sokakAdi } from './yolyuzey.js'; import { ArabaDunya, rapierYukle } from './araba-dunya.js'; import { Araba, TIP, aciFark } from './araba.js'; import { arabaModeli, SPOR_YERLER } from './araba-model.js';
const TUR = ['prius', 'spor'], ERIM = 2.5, BIRAKMA = 4, UZAK = 420, SPOR_GOR = 260, kir = (v, a, b) => Math.min(b, Math.max(a, v)), don = Math.PI, YON = new THREE.Quaternion(0, 1, 0, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Z1 = new THREE.Vector3(0, 0, 1), X1 = new THREE.Vector3(1, 0, 0);
const KAMERA = ['takip', 'kaput', 'surucu'], KAMAD = { takip: 'Arkadan', kaput: 'Kaputtan', surucu: 'Sürücü gözü' };
/** Noktanın arabanın gövdesine uzaklığı */
const govdeUzak = (x, z, o, L, W) => { const s = Math.sin(o.aci), c = Math.cos(o.aci), dx = x - o.x, dz = z - o.z; return Math.hypot(Math.max(0, Math.abs(dx * s + dz * c) - L / 2), Math.max(0, Math.abs(dx * c - dz * s) - W)); };

// ---------------------------------------------------------------- görünen araba
let temasMal = null;
/** Arabanın altındaki yumuşak koyuluk: gölge haritası yokken de araba yere basar */
function temasKur() { if (!temasMal) { const n = 64, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = Math.abs(i / (n - 1) * 2 - 1), v = Math.abs(j / (n - 1) * 2 - 1), y = t => kir((1 - t) / 0.42, 0, 1), a = y(u) * y(v); d[(j * n + i) * 4 + 3] = 205 * a * a * (3 - 2 * a); } const t = new THREE.DataTexture(d, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; temasMal = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); } const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), temasMal); m.renderOrder = 6; return m; }

export class Kasa {
  constructor(tip, m, k) {
    this.tip = tip; this.m = m; this.grup = m.grup; this.ty = m.olcu.tekerYerleri.map(p => p[1]); const s = this.temas = temasKur(); s.scale.set(m.olcu.en * 1.32, 1, m.olcu.boy * 1.14); s.position.y = 0.04; k.isle(s); m.grup.add(s); for (const t of m.tekerler) t.rotation.order = 'YXZ'; const gl = m.golgeler ? [...m.golgeler] : []; if (!gl.length) m.grup.traverse(o => { if (o.isMesh && o !== s && !o.material.transparent && gl.length < 14) gl.push(o); }); this.golge = gl.map(o => ({ position: m.grup.position, updateMatrixWorld: () => {}, traverse: f => f({ name: 'govde', geometry: o.geometry, matrixWorld: o.matrixWorld }) })); m.grup.visible = false; k.sahne.add(m.grup);
  }
  goster(v) { this.grup.visible = v; }
  /** Duran araba: yönü ve eğimi belli */
  dur(o) { E.set(o.egim || 0, o.aci + don, 0); this.grup.quaternion.setFromEuler(E); if (o.yatis) this.grup.quaternion.multiply(Q.setFromAxisAngle(Z1, o.yatis)); this.grup.position.set(o.x, o.y + 0.012, o.z); for (let i = 0; i < 4; i++) { const t = this.m.tekerler[i]; t.position.y = this.ty[i]; t.rotation.set(0, i < 2 ? -(o.dir || 0) : 0, 0); } }
  /** Sürülen araba: fizikten gelen ara değerli duruş */
  sur(a) { const c = a.cizim, T = a.T, g = this.grup; Q2.set(c.q[0], c.q[1], c.q[2], c.q[3]); g.quaternion.copy(Q2).multiply(YON).multiply(Q.setFromAxisAngle(Z1, c.yat)).multiply(Q.setFromAxisAngle(X1, c.one)); V.set(0, T.teker[0][1] - T.r, (T.teker[0][2] + T.teker[2][2]) / 2).applyQuaternion(Q2); g.position.set(c.x, c.y, c.z).add(V); for (let i = 0; i < 4; i++) { const t = this.m.tekerler[i]; t.position.y = this.ty[i] + kir(c.teker[i] - T.teker[i][1], -0.14, 0.12) - t.position.x * c.yat + t.position.z * c.one; t.rotation.y = i < 2 ? -c.dir : 0; t.rotation.x = -((i < 2 ? c.yol : c.yolArka) % (Math.PI * 2)); } this.m.direksiyon.rotation.z = -c.dir * 9; }
  boya(r1, r2) { this.m.boya(r1, r2); }
}

// ---------------------------------------------------------------- kaynak
class Arabalar {
  constructor(o) {
    this.o = o; this.sahne = o.sahne; this.isle = o.isle; this.havuz = [[], []]; this.uretilen = [null, null]; this.duran = []; this.promo = new Map(); this.binek = null; this.kare = 0; this.hazir = false; this.soz = null; this.yk = []; this.kutuBos = []; this.cevre = []; this.sar = new Map(); this.surulenler = []; this.isik = { far: false, fren: false, geri: false, sinyal: 0 };
    this.spor = SPOR_YERLER.map((y, no) => ({ no, yer: y, tip: 1, x: y.x, y: 0, z: y.z, aci: don - y.bas, bas: y.bas, egim: 0, yatis: 0, r1: y.r1 || [150, 14, 18], r2: y.r2 || [20, 20, 22], b: 1, spor: no, kasa: null, L: TIP[1].L, W: TIP[1].W, H: TIP[1].H, v: 0, vx: 0, vz: 0, yerinde: true }));
    // yürüyen, duran arabaların içinden geçmesin; arabanın kendi dünyası asıl kutuları kullanır
    this.itil = (s, x, z, q) => this._itil(s, x, z, q); const y = o.yaya, asil = this.asilKutu = y.kutular, bir = []; y.kutular = (x, z) => { const l = asil(x, z); if (!this.yk.length || this.binek) return l; bir.length = 0; for (const k of l) bir.push(k); for (const k of this.yk) bir.push(k); return bir; };
  }
  /** Fizik, yol yüzeyi ve model; ilk kez bir arabaya yaklaşınca yüklenir */
  hazirla() {
    return this.soz ||= (async () => {
      const o = this.o, al = (ad, tur = 'arrayBuffer') => fetch(new URL('../veri/' + ad, import.meta.url)).then(c => { if (!c.ok) throw new Error(ad + ' ' + c.status); return c[tur](); }), nefes = () => new Promise(r => setTimeout(r, 4)), model = this._uret(this.once || 0), fizik = rapierYukle(); fizik.catch(() => {}); model.catch(() => {});
      const T = o.yaya.tabanlar, [Y, adlar] = await Promise.all([o.yuzey ? o.yuzey() : yuzeyYukle({ al, D: T.D, arazi: o.trafik.Y, zemin: o.zemin, yolYok: o.simgeler.yolYok, nefes }), al('adlar.json', 'json')]); await nefes();
      const R = await fizik; await nefes(); this.yuzey = Y; this.adlar = adlar; this.dunya = new ArabaDunya(R, { yuzey: Y, tabanlar: T, kutular: this.asilKutu, sinir: o.sinir, agac: o.sehir?.agaclar ? (...q) => o.sehir.agaclar.kutuda(...q) : null }); await model; this.golge = new JetGolge(o.sahne, (x, z) => Y.kot(x, z, this.golgeY + 0.8), 512, 4.2, 0.05); this.isle(this.golge.ag); if (o.cizer?.compileAsync) await this._derle(); for (const s of this.spor) s.y = Y.kot(s.x, s.z, 1e9); this.hazir = true; if (!this.once) this._uret(0).catch(() => {});
    })().catch(h => { console.warn('araba:', h); this.soz = null; this.bekle = performance.now() + 8000; throw h; });
  }
  /** Binince ilk kez görünecekler: arabanın altındaki koyuluk ve gölgesi. Binme anında derlenirse oyun durur */
  async _derle() {
    const { cizer, kam, g } = this.o, G = this.golge, o = { cizer, kam, sahne: this.sahne, g }, k = this.havuz[0][0] || this.havuz[1][0]; try { await Promise.all([k && ondenDerle(k.temas, o), ondenDerle(G.ag, o), ondenDerle(new THREE.Mesh(G.ag.geometry, G.siluet), { cizer, kam: G.kam, sahne: G.sahne }, G.rt)]); } catch (h) { console.warn('araba gölgesi:', h); }
  }
  /** Havuza bir model daha ekler */
  _uret(tip) { return this.uretilen[tip] ||= arabaModeli(TUR[tip], { isle: this.isle, cizer: this.o.cizer, kam: this.o.kam, sahne: this.sahne, g: this.o.g }).then(m => { const k = new Kasa(tip, m, this); this.havuz[tip].push(k); this.uretilen[tip] = null; return k; }, h => { this.uretilen[tip] = null; throw h; }); }
  _kasa(tip) { const k = this.havuz[tip].pop() || null; if (this.havuz[tip].length < 1) this._uret(tip).catch(() => {}); return k; }
  _ver(k) { if (!k) return; k.goster(false); k.m.soluk?.(1); k.m.ic?.(false); this.havuz[k.tip].push(k); }
  // ---------------------------------------------------------------- biniş
  yakin(yaya) {
    const t = this.o.trafik, { x, z, y } = yaya; let en = ERIM, kim = null, tur = '', enUz = 30; const bak = (o, L, W, ne) => { if (Math.abs(o.x - x) > enUz || Math.abs(o.z - z) > enUz || Math.abs(o.y - y) > 1.6) return; const u = govdeUzak(x, z, o, L, W); if (u < enUz) enUz = u; if (u < en) { en = u; kim = o; tur = ne; } };
    for (const d of this.duran) if (!d.is) bak(d, d.L, d.W, 'duran'); for (const s of this.spor) if (s.yerinde && s.kasa) bak(s, s.L, s.W, 'duran'); for (let i = 0; i < t.parkSay; i++) { const p = t.parkli[i]; if (!t.alinan.has(p.no)) bak(p, BICIM[p.b].L, BICIM[p.b].W, 'park'); } for (const a of t.a) if (a.o && a.b < 3 && a.v < 0.4) bak(a, BICIM[a.b].L, BICIM[a.b].W, 'trafik');
    if (enUz < 30) { if (this.hazir) this.onde = true; else if (!(performance.now() < this.bekle)) this.hazirla().catch(() => {}); } if (!kim) return null; return { ad: this.hazir ? 'Arabaya bin' : 'Araba hazırlanıyor', tur: 'araba', uzak: en, bin: () => this._bin(kim, tur) };
  }
  _bin(o, tur) {
    if (!this.hazir) { this.o.mesaj('Araba hazırlanıyor', 1.5); return null; } const t = this.o.trafik; let kasa = o.kasa || null, k = o; const yok = () => { this.o.mesaj('Araba hazırlanıyor', 1.5); return null; }; if (tur === 'park') { const p = this.promo.get(o.no); if (p) { kasa = p.kasa; kasa.m.soluk?.(1); this.promo.delete(o.no); t.ayrinti.delete(o.no); } else kasa = this._kasa(0); if (!kasa) return yok(); k = t.parkAl(o); } else if (tur === 'trafik') { kasa = this._kasa(0); if (!kasa) return yok(); k = t.trafikAl(o); } else { const i = this.duran.indexOf(o); if (i >= 0) this.duran.splice(i, 1); o.yerinde = false; o.kasa = null; }
    const c = tur === 'trafik' ? null : this._cikisBul(k, kasa.tip);
    return this._basla({ tip: kasa.tip, x: c ? c.bx : k.x, y: k.y, z: c ? c.bz : k.z, bas: c ? c.bb : don - k.aci, cik: c, r1: k.r1, r2: k.r2, taksi: !!k.taksi, b: kasa.tip, spor: k.spor ?? -1, no: k.no ?? -1 }, kasa);
  }
  /** Önünde araba duran park yerinden çıkış. Olduğu yerden çıkabiliyorsa yer değişmez; çıkamıyorsa kamera kesilirken gövde en az oynatmayla yola çevrilir (yer ve yol, çarpışma dünyasında sınanır). Önü açıksa ya da hiçbir yer uymuyorsa null */
  _cikisBul(k, tip) {
    const D = this.dunya, t = this.o.trafik, T = TIP[tip], th = don - k.aci, S = Math.sin(th), C = Math.cos(th), L = T.L / 2 + 0.04, eg = Math.sin(k.egim || 0); D.hazirla(k.x, k.z, this.cevreBul(k.x, k.z)); D.atlaKur('trafik'); let son = null, on = 1; const Y = this.yuzey; while (on < 26 && !D.deger(k.x + S * on, Y.kot(k.x + S * on, k.z - C * on, k.y + eg * on + 0.8), k.z - C * on, th, T.W - 0.1, L, true)) on += 1; if (on < 26) {
      const c = { t, x: k.x, z: k.z, th, D: 2.1, o: k.o || null, yon: k.yon || 1, s: k.s || 0, bx: k.x, bz: k.z, bb: th, yar: true, bos: 0, ser: 0 }; if (c.o) { const q = {}; t._nokta(c.o, c.s, 0, c.yon, q, true); c.ser = Math.min((c.yon > 0 ? c.o.sag : c.o.sol)[0], (k.x - q.x) * -q.dz + (k.z - q.z) * q.dx - c.D); } ara: for (const pay of [0.02, 0]) for (const yan of k.o ? [1] : [1, -1]) { c.D = 2.1 * yan; if (!k.o) { Y.kot(k.x + S * 9 - C * c.D, k.z - C * 9 - S * c.D, k.y + 1); if (Y.s.tur !== 1) continue; } for (const [m, a, g] of CIKIS) { c.bx = k.x - C * m * yan - S * g; c.bz = k.z - S * m * yan + C * g; c.bb = th - a * yan; if (this._prova(c, T, k.y, eg, T.W + 0.05, L, pay)) { son = c; break ara; } } }
    } D.araclar([]); if (son) t.yolAc(k.x, k.z, th, 17, T.L / 2 + 1.4, son.D + Math.sign(son.D) * (T.W + 0.25)); return son;
  }
  /** Çıkışı baştan sona dener: arabanın kendi dönüş çapı ve direksiyon hızıyla, 16 m boyunca hiçbir şeye değmeden şeride girebiliyor mu. pay: her metrede aranan ek yan boşluk */
  _prova(c, T, y, eg, W, L, pay) {
    const D = this.dunya, din = T.teker[0][2] - T.teker[2][2], b = -T.teker[2][2], S = Math.sin(c.th), C = Math.cos(c.th); let q = c.bb, X = c.bx - Math.sin(q) * b, Z = c.bz + Math.cos(q) * b, de = 0; for (let s = 0, n = 0; n < 60; n++) {
      const x = X + Math.sin(q) * b, z = Z - Math.cos(q) * b, il = (x - c.x) * S - (z - c.z) * C; if (n % 2 === 0 && D.deger(x, this.yuzey.kot(x, z, y + eg * il + 0.8), z, q, W + kir(il * pay, 0, 0.18), L, true)) return false; if (il > 16) return true; const v = Math.max(1, Math.sqrt(7 * s)), en = Math.min(T.donus, din * T.yanal / (v * v) + 0.002), h = cikisYon(c, x, z, q, v, en, din) * en, r = en * 3.2 * 0.3 / v; de += kir(h - de, -r, r); q += 0.3 * Math.tan(de) / din; X += Math.sin(q) * 0.3; Z -= Math.cos(q) * 0.3; s += 0.3;
    } return true;
  }
  _basla(k, kasa, bek = null) { const d = this.dunya, u = this.o.yaya.ucak; if (this.ucakK) d.w.removeCollider(this.ucakK, false); this.ucakK = u ? d.kutuKoy(u) : null; if (bek) this.o.trafik.yerAc(k.x, k.z); const b = bek ? bek.basla(this, k, kasa) : new Surus(this, k, kasa); this.binek = b; for (const s of [['araba-kapi', 0.7], ['motor-ac', 0.8]]) this.cal(...s); return b; }
  cal(ad, g) { this.o.ses.sehir?.cal?.(ad, g); }
  /** Sayfa yenilenince aynı arabada sürer; yükleme bitince döner (Promise) */
  geri(kayit) { if (kayit?.tur !== 'araba' || !Number.isFinite(+kayit.x + +kayit.y + +kayit.z + +kayit.bas)) return null; const b = Surus.bekleyen(this, kayit); b.yuklendi = (async () => { const tip = kayit.tip === 1 ? 1 : 0; try { this.once = tip; const ilk = tip ? this._uret(1) : null; ilk?.catch(() => {}); await this.hazirla(); await ilk; this.once = 0; if (b.bitti) return; let kasa = this._kasa(tip); if (!kasa) { await this._uret(tip); kasa = this._kasa(tip); } if (kayit.no >= 0) this.o.trafik.alinan.add(kayit.no); const s = this.spor[kayit.spor]; if (s) s.yerinde = false; this._basla({ tip, x: +kayit.x, y: +kayit.y, z: +kayit.z, bas: +kayit.bas, r1: kayit.r1 || [200, 200, 200], r2: kayit.r2 || kayit.r1 || [200, 200, 200], taksi: !!kayit.taksi, b: tip, spor: kayit.spor ?? -1, no: kayit.no ?? -1, kam: kayit.kam }, kasa, b); if (tip && !this.havuz[0].length) this._uret(0).catch(() => {}); } catch (h) { console.warn('araba:', h); b.neden = ''; b.in = () => ({ x: b.x, z: b.z, bas: b.bas }); b.dugme = 'Arabadan in'; } })(); return b; }
  /** İnince araba olduğu yerde kalır */
  birak(s) {
    if (s.k.birak) { this.binek = null; s.k.birak(s); return; }   // iş aracı (is-arac.js) kendi yerinde kalır
    s.kasa.grup.binek = false; const a = s.a, d = { tip: s.k.tip, b: s.k.b, x: a.x, y: s.kasa.grup.position.y, z: a.z, aci: don - a.bas, egim: a.egim, yatis: 0, dir: a.dir, r1: s.k.r1, r2: s.k.r2, taksi: s.k.taksi, spor: s.k.spor, no: s.k.no, kasa: s.kasa, L: a.T.L, W: a.T.W, H: a.T.H, v: 0, vx: 0, vz: 0 }; s.kasa.m.ic?.(false); s.kasa.m.isik(Object.assign(this.isik, { far: false, fren: false, geri: false })); this.duran.push(d); this.binek = null; this.sonKasa = s.kasa;
    if (this.duran.reduce((n, q) => n + !q.is, 0) > BIRAKMA) { let i = 0, u = -1; this.duran.forEach((q, j) => { const m = q.is ? -2 : Math.hypot(q.x - a.x, q.z - a.z); if (m > u) { u = m; i = j; } }); this._kaldir(i); }
  }
  _kaldir(i) { const [d] = this.duran.splice(i, 1); this._ver(d.kasa); const s = this.spor[d.spor]; if (s) { s.yerinde = true; } }
  // ---------------------------------------------------------------- her kare
  guncelle(dt) {
    const { trafik: t, yaya, kam } = this.o, n = this.kare++, b = this.binek, x = b ? b.x : yaya.x, z = b ? b.z : yaya.z; const S = this.surulenler; S.length = 0; if (b) S.push(b.engel); for (const d of this.duran) S.push(d); for (const k of t.kaydir.values()) S.push(k); for (const s of this.spor) if (s.yerinde && s.kasa) S.push(s); if (t.oteki) for (const q of t.oteki) S.push(q); t.surulen = S; if (this.promo.size) this._promoGec(dt); if (this.onde && !b && this.dunya) this.onde = !this.dunya.onden(x, z); if (n % 10) return;
    for (let i = this.duran.length - 1; i >= 0; i--) if (!this.duran[i].is && Math.hypot(this.duran[i].x - x, this.duran[i].z - z) > UZAK) this._kaldir(i);
    if (this.hazir) for (const s of this.spor) { const u = Math.hypot(s.yer.x - kam.position.x, s.yer.z - kam.position.z); if (s.yerinde && !s.kasa && u < SPOR_GOR) { if (!this.havuz[1].length) { this._uret(1).catch(() => {}); continue; } s.kasa = this._kasa(1); Object.assign(s, { x: s.yer.x, z: s.yer.z, bas: s.yer.bas, aci: don - s.yer.bas }); const Y = this.yuzey, k = f => Y.kot(s.x + Math.sin(s.bas) * f, s.z - Math.cos(s.bas) * f, 1e9), A = k(1.35), B = k(-1.35); s.y = (A + B) / 2; s.egim = Math.atan2(A - B, 2.7); s.kasa.boya(s.r1, s.r2); s.kasa.dur(s); s.kasa.goster(true); } else if (s.kasa && s.yerinde && u > SPOR_GOR + 60) { this._ver(s.kasa); s.kasa = null; } }
    else if (!b) for (const s of this.spor) if (Math.hypot(s.yer.x - x, s.yer.z - z) < 120 && !(performance.now() < this.bekle)) { this.hazirla().catch(() => {}); break; }
    // yürürken en yakın iki park arabası ayrıntılı modele döner; binince görüntü değişmez. Yalnız sedan: hatchback ve hafif ticari dönse biçimi ve boyu gözle görülür değişirdi
    if (this.hazir) { for (const [no, p] of this.promo) if (p.hedef && (p.x - x) ** 2 + (p.z - z) ** 2 > 1156) { p.hedef = 0; t.ayrinti.delete(no); } if (!b && this.promo.size < 2) { let en = 576, p = null; for (let i = 0; i < t.parkSay; i++) { const q = t.parkli[i], u = q.b ? 1e9 : (q.x - x) ** 2 + (q.z - z) ** 2; if (u < en && !this.promo.has(q.no) && !t.alinan.has(q.no)) { en = u; p = q; } } const kasa = p && this._kasa(0); if (kasa) { kasa.boya(p.r1, p.r2); kasa.dur(p); kasa.m.isik(Object.assign(this.isik, { far: false, fren: false, geri: false })); kasa.m.soluk?.(0); kasa.goster(true); this.promo.set(p.no, { x: p.x, z: p.z, kasa, gor: 0, hedef: 1 }); } } }
    // yürüyenin çarpacağı duran arabalar
    const K = this.yk; while (K.length) this.kutuBos.push(K.pop()); if (!b) { const ek = (o, L, W, H) => { if (Math.abs(o.x - x) > 14 || Math.abs(o.z - z) > 14 || Math.abs(o.y - yaya.y) > 2 || K.length > 14 || govdeUzak(x, z, o, L, W) < 0.02) return; const q = this.kutuBos.pop() || {}; q.x = o.x; q.z = o.z; q.a = W; q.b = L / 2; q.y0 = o.y; q.h = o.y + H; q.cs = Math.cos(o.aci); q.sn = Math.sin(o.aci); K.push(q); }; for (const d of this.duran) ek(d, d.L, d.W, d.H); for (const s of this.spor) if (s.yerinde && s.kasa) ek(s, s.L, s.W, s.H); for (let i = 0; i < t.parkSay; i++) { const p = t.parkli[i]; if (!t.alinan.has(p.no)) ek(p, BICIM[p.b].L, BICIM[p.b].W, BICIM[p.b].H); } }
  }
  /** Ayrıntılı model yarım saniyede belirir, sade araba ancak o tam görününce kalkar; dönüşte tersi. Böylece değişim göze batmaz */
  _promoGec(dt) {
    const A = this.o.trafik.ayrinti; for (const [no, p] of this.promo) { if (p.gor === p.hedef) continue; p.gor = p.hedef ? Math.min(1, p.gor + dt * 2) : Math.max(0, p.gor - dt * 2); p.kasa.m.soluk?.(p.gor); if (p.gor === 1) A.add(no); else if (p.gor === 0) { this.promo.delete(no); this._ver(p.kasa); } }
  }
  /** Vurulan aracın yeni yeri: s cevre kaydı */
  _itil(s, x, z, q) {
    const o = s.kim, t = this.o.trafik; if (s.yn !== (s.tur === 'park' ? o.no : s.tur === 'trafik' ? o.tasinma : 0)) return; if (s.tur === 'trafik') { t.itildi(o, x, z, q); return; } const y = this.yuzey.kot(x, z, o.y + 0.8), Y = Math.abs(y - o.y) < 1 ? y : o.y; if (s.tur === 'park') { t.parkItildi(o, x, z, q, Y); const p = this.promo.get(o.no); if (p) { p.x = x; p.z = z; p.kasa.dur(o); } return; } o.x = x; o.y = Y; o.z = z; o.aci = q; o.bas = don - q; o.kasa?.dur(o);
  }
  /** Sürülen arabanın çarpabileceği araçlar */
  cevreBul(x, z) {
    const C = this.cevre, t = this.o.trafik, M = 42; C.length = 0; const ek = (a, L, W, H, m = 0, tur = '', yn = 0) => { if (Math.abs(a.x - x) > M || Math.abs(a.z - z) > M) return; let s = this.sar.get(a); if (!s || s.yn !== yn) this.sar.set(a, s = { x: 0, y: 0, z: 0, aci: 0, egim: 0, L, W, H, m, tur, kim: a, yn }); s.x = a.x; s.y = a.y; s.z = a.z; s.aci = a.aci; s.egim = a.egim || 0; if (s.L !== L || s.W !== W) { s = { ...s, L, W, H }; this.sar.set(a, s); } C.push(s); };
    for (const a of t.a) if (a.o) ek(a, BICIM[a.b].L, BICIM[a.b].W, BICIM[a.b].H, KUTLE[a.b], 'trafik', a.tasinma); for (let i = 0; i < t.parkSay; i++) { const p = t.parkli[i]; if (!t.alinan.has(p.no)) ek(p, BICIM[p.b].L, BICIM[p.b].W, BICIM[p.b].H, KUTLE[p.b], 'park', p.no); } for (const d of this.duran) ek(d, d.L, d.W, d.H, TIP[d.tip || 0].m, 'duran'); for (const s of this.spor) if (s.yerinde && s.kasa) ek(s, s.L, s.W, s.H, TIP[1].m, 'duran'); if (t.oteki) for (const q of t.oteki) ek(q, q.L, q.W, q.H || 1.5);
    for (const q of t.tram?.t || []) { if (Math.abs(q.x - x) > M + 20 || Math.abs(q.z - z) > M + 20) continue; const l = q.kutular ||= [0, 1, 2, 3, 4].map(() => ({ x: 0, y: 0, z: 0, aci: 0, egim: 0 })); for (let k = 0; k < 5; k++) { const e = l[k]; e.x = q.b[k * 5]; e.y = q.b[k * 5 + 1]; e.z = q.b[k * 5 + 2]; e.aci = q.b[k * 5 + 3]; e.egim = q.b[k * 5 + 4]; ek(e, TRAM[k] * 2, 1.27, 3.3); } } return C;
  }
}
const TRAM = [3.5, 3.1, 2, 3.1, 3.5], KUTLE = [1400, 1250, 1750, 3300, 11500];   // tramvay bölümlerinin yarı boyu

/** Denenecek yerler [yana kayma m, dönüş rad, geriye kayma m], en az oynatandan çoğa */
const CIKIS = []; for (let m = 0; m <= 2.41; m += 0.15) for (let a = 0; a <= 0.53; a += 0.0873) for (const g of [0, 0.4, 0.8]) CIKIS.push([m, a, g]); const cikisBedel = q => q[0] + q[1] * 0.5 + q[2] * 0.35; CIKIS.sort((p, q) => cikisBedel(p) - cikisBedel(q));
/** Şeride girerken direksiyon (−1..1): şeridin ld metre ilerisindeki noktasına yönelir; şeride oturunca c.tam olur. Yolu bilinmeyen arabada şerit, c.D kadar soldaki düz çizgidir */
const cP = {}, cikisYon = (c, x, z, bas, v, en, din) => {
  const S = Math.sin(c.th), C = Math.cos(c.th), il = (x - c.x) * S - (z - c.z) * C, ld = 3.4 + v * 0.5, u = il + ld; let dx = S, dz = -C, X = c.x + S * u - C * c.D - x, Z = c.z - C * u - S * c.D - z; if (c.o) { const s = c.s + c.yon * u; if (s < 1 || s > c.o.boy - 1) return 0; c.t._nokta(c.o, s, c.ser, c.yon, cP, true); X = cP.x - x; Z = cP.z - z; dx = cP.dx; dz = cP.dz; }
  const s = Math.sin(bas), k = Math.cos(bas), al = Math.atan2(X * k + Z * s, X * s - Z * k); c.tam = Math.abs(al) < 0.035 && Math.abs(s * dz + k * dx) < 0.045; return kir(Math.atan2(2 * din * Math.sin(al), ld) / en, -1, 1);
};
// ---------------------------------------------------------------- sürüş
export class Surus {
  constructor(kaynak, k, kasa) { this.basla(kaynak, k, kasa); }
  /** Araba yüklenene dek yerinde duran binek; yükleme bitince aynı nesne sürülen arabaya dönüşür */
  static bekleyen(kaynak, k) {
    const b = Object.create(Surus.prototype), v = f => ({ value: f, configurable: true, writable: true }), bas = +k.bas, x = +k.x, y = +k.y, z = +k.z; Object.assign(b, { tur: 'araba', x, y, z, bas, surat: 0, neden: 'Araba hazırlanıyor', gosterge: { hiz: 0, vites: 'P', devir: 0 }, ses: { devir: 0, gaz: 0, kayma: 0, hiz: 0 } });
    return Object.defineProperties(b, { dugme: v(''), adim: v(() => {}), in: v(() => null), ust: v(() => ''), kameraDegis: v(() => {}), korna: v(() => {}), sakla: v(() => k), ag: v(() => null), bitir: v(() => { b.bitti = true; }), kamera: v((dt, kam) => { kam.position.set(x - Math.sin(bas) * 5.8, y + 2.4, z + Math.cos(bas) * 5.8); kam.up.set(0, 1, 0); kam.lookAt(V.set(x + Math.sin(bas) * 2.2, y + 1.1, z - Math.cos(bas) * 2.2)); return { fov: 60, yakin: 0.12 }; }) });
  }
  basla(kaynak, k, kasa) {
    for (const ad of ['dugme', 'adim', 'in', 'ust', 'kameraDegis', 'korna', 'sakla', 'ag', 'bitir', 'kamera']) delete this[ad]; this.tur = 'araba'; this.kay = kaynak; this.k = k; this.kasa = kasa; const d = kaynak.dunya, a = this.a = new Araba(k.tip, d); a.koy(k.x, k.z, k.bas, k.y); this.T = a.T; this.engel = { x: 0, y: 0, z: 0, aci: 0, L: a.T.L, W: a.T.W, H: a.T.H, v: 0, vx: 0, vz: 0 }; this.gosterge = { hiz: 0, vites: 'P', devir: 0 }; this.ses = { devir: 0, gaz: 0, kayma: 0, hiz: 0 }; this.k0 = { gaz: 0, fren: 0, yon: 0, el: false }; this.neden = ''; this.kamera_ = KAMERA.includes(k.kam) ? k.kam : 'takip'; this.bakY = this.bakE = 0; this.bakT = 9; this.kYon = k.bas; this.kUz = 1; this.kBek = 0; this.sars = 0; this.carpT = this.darbeT = 0; this.cik = k.cik || null; this.engel.cik = !!k.cik; this.sokT = 0; this.sokak = ''; this.dokundu = false; this.kF = { fov: 62, yakin: 0.1 }; this.fren = this.far = false; this.icte = undefined;
    this.paket = { tur: 'araba', b: k.b, r1: k.r1, r2: k.r2, egim: 0, yatis: 0, hiz: 0, direksiyon: 0, fren: false, far: false, geri: false, el: false, taksi: k.taksi, kayma: 0, devir: 0 }; kasa.boya(k.r1, k.r2); kasa.grup.binek = true; kasa.goster(true); kasa.sur(a); this._yer(); kaynak.golgeY = a.y; return this;
  }
  _yer() { const a = this.a, c = a.cizim, e = this.engel; this.x = c.x; this.y = this.kasa.grup.position.y; this.z = c.z; this.bas = a.bas; this.surat = Math.hypot(a.u, a.s); e.x = c.x; e.y = c.y; e.z = c.z; e.aci = don - a.bas; const v = a.g.linvel(); e.vx = v.x; e.vz = v.z; e.v = this.surat; }
  /** Park yerinden çıkarken: oyuncu direksiyona dokunmadıkça araba şeride girip düzelir; o arada trafik yol verir */
  _cikis(dt, k) {
    const c = this.cik, a = this.a, X = a.x - c.x, Z = a.z - c.z, il = X * Math.sin(c.th) - Z * Math.cos(c.th); if (Math.abs(k.yon) > 0.08) c.yar = false; c.bos = k.gaz > 0.05 ? 0 : c.bos + dt; this.engel.cik = c.bos < 6; if (c.yar && k.gaz > 0.05 && !k.el) k.yon = cikisYon(c, a.x, a.z, a.bas, Math.max(1, a.u), a.enDar(a.u), a.boyDin);
    if (il > 30 || il < -12 || Math.abs(X) + Math.abs(Z) > 42 || il > 11 && (c.tam || !c.yar)) { this.cik = null; this.engel.cik = false; }
  }
  adim(dt, g) {
    const a = this.a, K = this.kay, k = this.k0; k.gaz = Math.max(0, g.ileri || 0); k.fren = Math.max(0, -(g.ileri || 0)); k.yon = kir(g.yan || 0, -1, 1); k.el = !!g.fren; if (k.gaz || k.fren) this.dokundu = true; if (this.cik) this._cikis(dt, k); const v = a.g.linvel(); K.dunya.guncelle(a.x + v.x * 0.35, a.z + v.z * 0.35, 1.6); K.dunya.araclar(K.cevreBul(a.x, a.z)); a.adim(dt, k); K.dunya.itilenler(K.itil); K.golgeY = a.y; this.kasa.sur(a); this._yer();
    const e = this.engel, S = this.ses, G = this.gosterge; this.far = evren[3] > 0.12 || (a.dunya.yuzey.s.tur === 3 && a.dunya.yuzey.s.h < -3); this.fren = a.frenR > 0.05 || k.el; const I = K.isik; I.far = this.far; I.fren = this.fren; I.geri = a.vites < 0; I.sinyal = 0; this.kasa.m.isik(I); G.hiz = Math.round(a.kmh); G.vites = a.kmh < 1 && (!this.dokundu || k.el) ? 'P' : a.vites < 0 ? 'R' : a.vites; G.devir = a.devir; S.devir = this.devir = a.devir; S.gaz = this.gaz = a.gazR; S.kayma = this.kayma = a.kayma; S.hiz = this.hiz = this.surat; void e;
    // çarpma: ses, sarsıntı; vurulan trafik aracı durur
    this.carpT -= dt; if (a.vurus > 0.9 && this.carpT <= 0) { this.carpT = 0.22; const w = kir(a.vurus / 9, 0.08, 1); K.cal('carpma', w); this.sars = Math.max(this.sars, w); K.o.titret(w * 0.6); } if (a.darbe > 1.5 && !(this.darbeT > 0)) { this.darbeT = 0.25; K.o.titret(kir(a.darbe * 0.05, 0.05, 0.22)); } this.darbeT -= dt; this.sars = Math.max(0, this.sars - dt * 2.4);
    if (K.o.trafik.bekleyen && !(this.kornaT > 0)) { this.kornaT = 7 + Math.random() * 9; const q = K.o.trafik.bekleyen; if (Math.hypot(q.x - this.x, q.z - this.z) < 45 && this.surat < 0.5) K.cal('korna', 0.35); } this.kornaT = (this.kornaT || 0) - dt; K.o.trafik.bekleyen = null;
    // bakış: fareyle çevrilir, sürerken biraz sonra öne döner
    if (g.bakX || g.bakY) { this.bakY = kir(this.bakY + g.bakX, -2.8, 2.8); this.bakE = kir(this.bakE - g.bakY, -0.7, 0.9); this.bakT = 0; } else if ((this.bakT += dt) > 1.6 && this.surat > 2) { const q = Math.exp(-dt * 2.6); this.bakY *= q; this.bakE *= q; }
    if ((this.sokT -= dt) < 0) { this.sokT = 0.6; this.sokak = sokakAdi(K.adlar, this.x, this.z, this.surat > 1 ? this.bas : null); }
  }
  kamera(dt, kam) {
    const a = this.a, c = a.cizim, g = this.kasa.grup, o = this.kasa.m.olcu, hz = this.surat, F = this.kF, ic = this.kamera_ === 'surucu'; if (this.icte !== ic) { this.icte = ic; this.kasa.m.ic?.(ic); }
    if (this.kamera_ === 'takip') {
      const ters = a.u < -1 ? 0.35 : 1, hedef = hz > 2 && a.u > 0 ? a.bas + kir(Math.atan2(a.s, Math.max(1, a.u)), -0.5, 0.5) * 0.6 : a.bas; this.kYon += aciFark(hedef, this.kYon) * (1 - Math.exp(-dt * (2.6 + Math.min(4, hz * 0.22)) * ters)); const y = this.kYon + this.bakY, uz = (this.T.L / 2 + 3.5 + Math.min(1.1, hz * 0.03)), e = kir(0.2 - this.bakE, -0.05, 1.25), X = c.x, Z = c.z, Yh = c.y + (this.kamY || 1.6); let kx = X - Math.sin(y) * Math.cos(e) * uz, kz = Z + Math.cos(y) * Math.cos(e) * uz, ky = Yh + Math.sin(e) * uz - 0.25;
      // yaylı kol: yakın kırpma düzleminin köşelerini örten küre taranır; engelde kol hemen kısalır, engel geçince biraz bekleyip yavaşça uzar
      const tg = Math.tan(Math.max(kam.fov, F.fov) * Math.PI / 360), r = 0.12 * Math.sqrt(1 + tg * tg * (1 + kam.aspect * kam.aspect)) + 0.05, ist = a.dunya.supur(X, Yh, Z, kx, ky, kz, r); if (ist < this.kUz) { this.kUz = ist; this.kBek = 0.25; } else if ((this.kBek -= dt) < 0) this.kUz += (ist - this.kUz) * (1 - Math.exp(-dt * 2.4)); kx = X + (kx - X) * this.kUz; ky = Yh + (ky - Yh) * this.kUz; kz = Z + (kz - Z) * this.kUz; kam.position.set(kx, ky, kz); V.set(X + Math.sin(y) * 2.2, Yh - (this.kamB || 0.5) + (1 - this.kUz) * 0.2, Z - Math.cos(y) * 2.2); kam.up.set(0, 1, 0); kam.lookAt(V); F.fov = 60 + 13 * kir(hz / 45, 0, 1); F.yakin = 0.12;
    } else { const p = ic ? o.goz : o.kaput; V.set(p[0], p[1], p[2]); if (ic) { this.basY = (this.basY || 0) + (kir(a.axS || 0, -9, 9) * 0.0028 - (this.basY || 0)) * Math.min(1, dt * 7); V.x -= c.yat * 0.5; V.z += this.basY; } V.applyQuaternion(g.quaternion).add(g.position); kam.position.copy(V); E.set(this.bakE - (ic ? 0.03 : 0.05), -(ic ? this.bakY : kir(this.bakY, -1.2, 1.2)), 0); kam.quaternion.copy(g.quaternion).multiply(Q.setFromEuler(E)); F.fov = (ic ? 68 : 64) + 9 * kir(hz / 45, 0, 1); F.yakin = ic ? 0.04 : 0.1; }
    if (this.sars > 0) { const s = this.sars * 0.09; kam.position.x += (Math.random() - 0.5) * s; kam.position.y += (Math.random() - 0.5) * s; kam.position.z += (Math.random() - 0.5) * s; }
    const K = this.kay, G = K.o.gok.g; if (G && K.golge) { g.updateMatrixWorld(true); K.golge.guncelle(K.o.cizer, this.kasa.golge, G.isik, G.gunduz); } return F;
  }
  get dugme() { return this.surat < 1.4 ? 'Arabadan in' : ''; }
  in() {
    const a = this.a, Y = a.dunya.yuzey, yy = this.kay.o.yaya; if (a.kmh > 5) { this.neden = 'Önce dur'; return null; } Y.kot(a.x, a.z, a.y + 0.9); if (Y.s.tur === 1 && Y.s.h > 0.9) { this.neden = 'Köprüde inilmez'; return null; } if (Y.s.tur === 3 && Y.s.h < -1) { this.neden = 'Alt geçitte inilmez'; return null; } this.neden = ''; const s = Math.sin(a.bas), c = Math.cos(a.bas); this.inildi = true;
    for (const [q, f] of [[-1, 0.35], [-1, -0.8], [1, 0.35], [1, -0.8], [0, -1], [0, 1]]) { const r = q * (a.T.W + 0.62), u = q ? f : f * (a.T.L / 2 + 0.75), x = a.x + s * u + c * r, z = a.z - c * u + s * r; if (Math.abs(this.kay.o.zemin(x, z) - a.y) < 1.4 && !yy._dolu(x, z, 0.38)) return { x, z, bas: a.bas }; } const [x, z] = yy.bosNokta(a.x + c * -(a.T.W + 0.7), a.z + s * -(a.T.W + 0.7)); return { x, z, bas: a.bas };
  }
  bitir() { if (this.bitti) return; this.bitti = true; const K = this.kay; K.cal('motor-kapa', 0.7); K.cal('araba-kapi', 0.7); K.birak(this); this.a.bitir(); if (K.golge) K.golge.ag.visible = false; K.dunya.araclar([]); }
  ust() { return this.sokak; }
  kameraDegis() { this.kamera_ = KAMERA[(KAMERA.indexOf(this.kamera_) + 1) % 3]; this.bakY = this.bakE = 0; this.kYon = this.bas; this.kUz = 1; this.kay.o.mesaj(KAMAD[this.kamera_], 1.2); }
  korna() { this.kay.cal('korna', 1); }
  sakla() { const a = this.a, k = this.k, y = v => Math.round(v * 100) / 100; return { tur: 'araba', tip: k.tip, x: y(a.x), y: y(a.y), z: y(a.z), bas: Math.round(a.bas * 1e3) / 1e3, r1: k.r1, r2: k.r2, taksi: k.taksi, spor: k.spor, no: k.no ?? -1, kam: this.kamera_ }; }
  ag() { const a = this.a, p = this.paket; p.egim = a.egim + a.one; p.yatis = a.yatis + a.yat; p.hiz = a.u; p.direksiyon = a.dir; p.fren = this.fren; p.far = this.far; p.geri = a.vites < 0; p.el = this.k0.el; p.kayma = a.kayma; p.devir = a.devir; return p; }
}
export function arabaKur(o) { return new Arabalar(o); }
