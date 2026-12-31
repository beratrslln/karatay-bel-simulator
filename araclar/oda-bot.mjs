// Bot oyuncu: odaya gerçek oyuncu gibi (OdaAg ile) girer; oyunun kendi fiziğiyle uçar, iner, yürür, koşar, çarpışır. Tek başına denemek için.
// Kullanım: node araclar/oda-bot.mjs oda=KNYA hareket=yanyana        odaya girer (oda=yeni: oda kurar). Çıktının ilk satırı oda kodudur.
//   hareket: daire | oyna (tuşlara rasgele basan oyuncu gibi) | yanyana (ilk oyuncunun 14 m sağında) | takip (60 m arkasında) | carpis (ona doğru uçar) | yuru | kos | in-yuru (uçar, iner, yürür, koşar, biner, kalkar)
//            araba (şehir yolunda sürer: hızlanır, döner, durur, geri gider; b=0|1 biçim, renk=#c9222a) | tram (no=<n> numaralı tramvayda duran, yürüyen yolcu) | yolcu (ilk oyuncunun arabasına ya da uçağına biner)
//   adres=ws://localhost:5190/oda  sayi=1  merkez=x,z (verilmezse ilk oyuncunun yanı)  yukseklik=250 (yerden, m)  ad=Bot  sure=60 (sn, verilmezse Ctrl+C'ye kadar)
//   ucak=0|1|2|3: gösteri jeti, yolcu, eğitim, gece jeti (ucaklar.js sırası); ucak=1,2,3 botlara sırayla dağıtır
//   ag=iyi|ev|mobil|kotu: bağlantısı ag-bozucu.mjs ile bozulur      sessiz=1: yalnız kodu yazar
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { agBoz } from './ag-bozucu.mjs';
import { OdaAg } from '../public/js/oda-ag.js';
import { Carpisma, jetKutusu } from '../public/js/carpisma.js';
import { Yaya, Tabanlar } from '../public/js/yaya.js';
import { paketAc } from '../public/js/paket.js';
import { UCAK } from '../public/js/ucaklar.js';
import { yukseklikci } from '../public/js/izgara.js';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const { Ucus } = await import('../public/js/ucus.js'), { Trafik } = await import('../public/js/trafik.js'), { aracOf, bosKoltuk } = await import('../public/js/oda-yolcu.js');

export const HAREKET = ['daire', 'oyna', 'yanyana', 'takip', 'carpis', 'yuru', 'kos', 'in-yuru', 'araba', 'tram', 'yolcu'];
const KOVALA = new Set(['yanyana', 'takip', 'carpis']), TEKER = [-1.42, -3.3, -1.6, -1.42], ADLAR = ['Bot', 'Şems', 'Alaeddin', 'Meram', 'Sille', 'Karatay', 'Selçuk', 'Beyşehir'], MERKEZ = [3300, 900], SINIR = [-8000, -15000, 10000, 5600];
const sin = (v, a, b) => v < a ? a : v > b ? b : v, sar = a => Math.atan2(Math.sin(a), Math.cos(a)), bekle = ms => new Promise(r => setTimeout(r, ms));
const rasgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const veri = ad => { const b = readFileSync(new URL('../public/veri/' + ad, import.meta.url)); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
let yuk = null, taban = null;
export const yolAgi = () => yollar();
export const zemin = (x, z) => (yuk ||= yukseklikci(veri('arazi.bin')))(x, z);
export const tabanlar = () => taban ||= new Tabanlar(veri('bina.bin'));
/** Oyunun kendi trafiği, çizimsiz: yol ağı, kavşak kavisleri, ışıklar ve sürücü (trafik.js). Bot arabaları onun araçlarıdır, birbirini görür. yol.bin'in okunuşu sehir-isci.js ile aynıdır */
let trafik = null; const yollar = () => {
  if (trafik) return trafik; const P = veri('yol.bin'), l = []; for (let i = 0; i < P.sinif.length; i++) { if (P.sinif[i] > 3) continue; let x = P.ilk[i * 2], z = P.ilk[i * 2 + 1]; const n = []; for (let k = P.bas[i]; k < P.bas[i + 1]; k++) { x += P.fark[k * 2]; z += P.fark[k * 2 + 1]; n.push(x / 10, P.yk[k] / 10, z / 10); } if (n.length > 3) l.push({ s: P.sinif[i], gen: P.gen[i] / 4, tek: !!(P.bayrak[i] & 1), n: Float32Array.from(n) }); }
  const T = trafik = Object.create(Trafik.prototype); Object.assign(T, { Y: zemin, r: rasgele(91), zaman: 0, tram: { t: [] }, surulen: [], isArac: [], onumde: [], kaydir: new Map(), alinan: new Set(), ayrinti: new Set() }); T._yollar(l); T.carsi = [...T.kare.values()].flat(); T.dolu = 0; T.tavan = 1e9; return T;   // deneme botu çarşının dışındaki yolda da sürer
};

/** Tek bot. ag: OdaAg (yoksa yalnız kendi hareketi). sira: birden çok bot birbirine girmesin diye yer payı */
export class Bot {
  constructor({ ag = null, hareket = 'daire', merkez = null, yukseklik = 250, sira = 0, tohum = 1 + sira, b = 0, renk = null, no = 0, ucak = 0 } = {}) {
    if (!HAREKET.includes(hareket)) throw new Error('Bilinmeyen hareket: ' + hareket);
    Object.assign(this, { ag, hareket, merkez, yukseklik, sira }); this.bicim = b; this.renk = renk || [201, 34, 42]; this.tramNo = no; this.arac = this.binek = null; this.r = rasgele(tohum); this.ucus = new Ucus({ zemin, tekerY: TEKER[ucak], tur: UCAK[ucak].tur, pist: () => false }); this.yaya = null; this.yuruyor = false; this.carp = new Carpisma(); this.t = 0; this.evre = 'uc'; this.evreAn = 0; this.kazaT = 0; this.hedef = null; this.bek = 0; this.sikisti = 0; this.liste = []; this.carpma = []; this.basladi = false; this.onYon = null; this.onDonus = 0; this.tus = { yatis: 0, burun: 0, gaz: 0.5 }; this.tusSure = 0;
    this.d = { z: 0, bekliyor: false, jet: { x: 0, y: 0, z: 0, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ucak }, yaya: null }; this.y = { x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 0, kos: false, yerde: true };
    ag?.on('olay', e => { if (e.ad !== 'carpma') return; const s = this.carp.gelen(e.kim, e.veri); if (s) this._uygula(s, true); });
  }
  get jet() { return this.ucus.konum; }
  /** Odadaki ilk oyuncu (kendisi dışında) */
  _ilk() { let e = null; for (const o of this.liste) if (!o.bekliyor && (!e || o.no < e.no)) e = o; return e; }

  // ---- doğuş ----
  _basla() {
    this.basladi = true; const o = this._ilk(), p = o && (o.yaya || o.jet); this.merkez ||= p ? [p.x, p.z] : MERKEZ; const u = this.ucus, [x, z] = this.merkez, s = this.sira;
    if (this.hareket === 'araba' || this.hareket === 'tram') { const [a, b] = this._bosYer(x + 14 * (s % 4), z + 20 + (s >> 2) * 18, 9); u.yerlestir(a, 0, b, 0, 0, { yerde: true, takim: 1, gaz: 0 }); this._bin(); return; }
    if (this.hareket === 'yuru' || this.hareket === 'kos') {
      const [a, b] = this._bosYer(x + (s % 4) * 14 - 8, z + 12 + (s >> 2) * 18, 9); u.yerlestir(a, 0, b, this.r() * 360, 0, { yerde: true, takim: 1, gaz: 0 }); this._in(); return;
    }
    if (o && KOVALA.has(this.hareket)) { this._arkaya(o, this.hareket === 'carpis' ? 500 : 160 + s * 60); return; }
    this.cap = 260 + s * 45; const a = s * 2.4; u.yerlestir(x + Math.sin(a) * this.cap, zemin(x, z) + this.yukseklik + s * 12, z - Math.cos(a) * this.cap, a * 180 / Math.PI + 90, 85, { gaz: 0.5 });
  }
  /** Arabaya ya da tramvaya biner; uçağı yakında boş bir yerde durur. Tramvayda dünyadaki yer yalnız yedektir: izleyen onu bölüm içindeki yerinden kendi tramvayına koyar */
  _bin() {
    const [mx, mz] = this.merkez; if (this.hareket === 'tram') { this.binek = { tur: 'tram', no: this.tramNo, bol: 1 + this.sira % 3, lx: 0, lz: 0 }; Object.assign(this.y, { x: mx, y: zemin(mx, mz), z: mz, bas: 0, egim: 0, surat: 0 }); this.hedef = null; this.bek = 2; return; }
    const T = yollar(), a = this.arac = T._yeniArac(this.sira); Object.assign(a, { b: 0, taksi: false, v: 0 }); this.kam = { x: mx, z: mz }; this._yolBul(); this.geriAn = 14 + this.r() * 8; this.geriEvre = 0;
    this.binek = { tur: 'araba', b: this.bicim, r1: this.renk, r2: this.renk, egim: 0, yatis: 0, hiz: 0, direksiyon: 0, fren: false, far: false, geri: false, el: false, taksi: false, kayma: 0, devir: 0.12 }; Object.assign(this.y, { y: 0, bas: NaN, egim: 0 }); this.yolda = false; this._sur(1e-3);
  }
  /** Kılavuzu merkeze yakın boş bir yola koyar; araba orada durarak belirir */
  _yolBul() { const T = yollar(), a = this.arac; T._yolaKoy(a, null); for (T.menzilK = 60; T.menzilK < 4000 && !a.o; T.menzilK *= 1.5) { a.ara = 0; T._tasi(a, this.kam, true); } if (!a.o) throw new Error('Yakında yol yok'); a.v = 0; this.yolda = false; if (this.binek) this.binek.hiz = 0; }
  /** Öteki oyuncunun arkasında, biraz sağında ve üstünde yeniden başlar */
  _arkaya(o, m) { const j = o.jet, b = this._yonu(j), x = j.x - Math.sin(b) * m + Math.cos(b) * 40, z = j.z + Math.cos(b) * m + Math.sin(b) * 40; this.ucus.yerlestir(x, Math.max(zemin(x, z) + 120, j.y + 15), z, b * 180 / Math.PI, Math.max(80, Math.hypot(j.hx, j.hz)), { gaz: 0.5 }); }
  _bosYer(x, z, r) { const T = tabanlar(); for (let i = 0; i < 400; i++) { const a = i * 2.4, m = 5 * Math.sqrt(i), X = x + Math.cos(a) * m, Z = z + Math.sin(a) * m; if (T.bos(X, Z, r)) return [X, Z]; } return [x, z]; }
  _yonu(j) { const H = Math.hypot(j.hx, j.hz); if (H > 5) return Math.atan2(j.hx, -j.hz); const q = j.q; return Math.atan2(-2 * (q[0] * q[2] + q[3] * q[1]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])); }

  // ---- her karede ----
  /** dt: geçen süre (sn), an: karenin zamanı (ms) */
  adim(dt, an) {
    dt = Math.min(dt, 0.25); this.t += dt; this.evreAn += dt; this.liste = this.ag ? this.ag.oku(an) : this.liste; if (!this.basladi) { if (this.ag && this.t < 1.2 && !this.liste.length && this.ag.oyuncular.size) return; this._basla(); }
    if (this.hareket === 'yolcu') { const o = this._ilk(), a = aracOf(o), k = a ? bosKoltuk(this.liste, o, this.ag?.no || 0, this.binek?.koltuk) : 0; this.binek = k ? { tur: 'yolcu', no: o.no, arac: a, koltuk: k } : null; if (k) { const p = o.yaya || o.jet; Object.assign(this.y, { x: p.x, y: p.y, z: p.z, bas: o.yaya?.bas || 0, egim: 0, surat: 0, kos: false, yerde: true }); } this._topla(); this.ag?.yolla(this.d, an); return; }
    if (this.kazaT > 0) { this.kazaT -= dt; if (this.kazaT <= 0) { const o = this._ilk(); if (o && KOVALA.has(this.hareket)) this._arkaya(o, 500); else { this.basladi = false; this.evre = 'uc'; this._basla(); } } }
    else { if (this.hareket === 'in-yuru') this._dongu(); if (this.arac) this._sur(dt); else if (this.binek) this._yolcu(dt); else if (this.yuruyor) this._yuru(dt); else this._uc(dt); if (this.ucus.kaza) this.kazaT = 3.2; }
    this._topla(); this.ag?.yolla(this.d, an); if (this.kazaT <= 0) for (const s of this.carp.adim(dt, { no: this.ag?.no || 0, jet: this.d.jet, yaya: this.d.yaya }, this.liste)) { this._uygula(s, false); if (s.veri) this.ag?.olayYolla('carpma', s.veri, s.kime); }
  }
  _topla() {
    const u = this.ucus, d = this.d, j = d.jet; j.x = u.konum.x; j.y = u.konum.y; j.z = u.konum.z; j.q[0] = u.yon.x; j.q[1] = u.yon.y; j.q[2] = u.yon.z; j.q[3] = u.yon.w; j.hx = u.hiz.x + u.sav.x; j.hy = u.hiz.y + u.sav.y; j.hz = u.hiz.z + u.sav.z; j.devir = u.devir; j.ay = u.ay; j.takim = u.takim; j.yerde = u.yerde; j.askida = u.askida; j.kaza = this.kazaT > 0;
    if (this.binek) { this.y.binek = this.binek; d.yaya = this.y; } else if (this.yuruyor) { const w = this.yaya, y = this.y; y.x = w.x; y.y = w.y; y.z = w.z; y.bas = w.bas; y.egim = w.egim; y.surat = w.surat || 0; y.kos = y.surat > 4; y.yerde = w.yerde; d.yaya = y; } else d.yaya = null;
  }
  _uygula(s, gelen) {
    const u = this.ucus, w = this.yaya; if (s.siddet > 0 || s.kaza) { this.carpma.push({ t: this.t, kime: s.kime, tur: s.tur, kaza: s.kaza, siddet: s.siddet, hiz: [...s.hiz], gelen }); if (this.carpma.length > 100) this.carpma.shift(); }
    if (this.binek) return;   // aracı korur
    if (this.yuruyor) { if (s.tur.startsWith('yaya')) { w.x += s.it[0]; w.z += s.it[2]; w.savrul(...s.hiz); } return; }
    if (u.kaza || !s.tur.startsWith('jet')) return; if (s.kaza) { u.kaza = 'oyuncu'; this.kazaT = 3.2; this.d.jet.kaza = true; return; } u.konum.x += s.it[0]; if (!u.yerde) u.konum.y += s.it[1]; u.konum.z += s.it[2]; u.itki(...s.hiz);
  }

  // ---- uçuş: kolay kumandanın kolları ----
  _uc(dt) {
    const u = this.ucus, h = this.hareket; let k; if (u.askida || u.yerde) k = this._asili(dt); else if (h === 'daire' || h === 'in-yuru') k = this._daire(); else if (h === 'oyna') k = this._oyna(dt); else { const o = this._ilk(); k = o ? this._kol(o, dt) : this._daire(); }
    if (k) u.adim(dt, { rahat: true, kolay: true, gaz: 0.5, sapma: 0, ...k }); else if (u.yerde) { u.devir = Math.max(0, u.devir - dt * 0.35); u.hiz.set(0, 0, 0); }
  }
  /** Verilen noktaya doğru yön ve tırmanma. sn: noktaya varış süresi, donus: önceden bilinen dönüş hızı (rad/sn) */
  _yonel(x, y, z, V, sn = 2, donus = 0) {
    const u = this.ucus, p = u.konum, bas = u.r ? u.r.bas : u.acilar.bas * Math.PI / 180, hiz = Math.max(20, u.r ? u.r.V : u.surat), wM = sin(0.72 - hiz * 0.0016, 0.34, 0.62), dx = x - p.x, dz = z - p.z, L = Math.max(1, Math.hypot(dx, dz)), f = sar(Math.atan2(dx, -dz) - bas), g = Math.atan2(y - p.y, Math.max(L, hiz * sn * 0.5));
    return { yatis: sin((f * 2 + donus) / wM, -1, 1), burun: sin(g / (g > 0 ? 0.66 : 0.56), -1, 1), hizIste: V, gaz: sin((V - 32) / 98, 0.2, 1) };
  }
  _daire(x = this.merkez[0], z = this.merkez[1], cap = this.cap ||= 260 + this.sira * 45) {
    const u = this.ucus, p = u.konum, V = 78 + 9 * Math.sin(this.t * 0.31 + this.sira), a = Math.atan2(p.x - x, -(p.z - z)), w = V / cap, b = a + w * 1.6; const y = zemin(x, z) + this.yukseklik + this.sira * 12 + 14 * Math.sin(this.t * 0.23 + this.sira * 2);
    return this._yonel(x + Math.sin(b) * cap, y, z - Math.cos(b) * cap, V, 2, w * 0.5);
  }
  /** Tuşlara basıp bırakan oyuncu; uzaklaşır ya da alçalırsa döner */
  _oyna(dt) {
    const p = this.ucus.konum, t = this.tus, h = p.y - zemin(p.x, p.z); if (Math.hypot(p.x - this.merkez[0], p.z - this.merkez[1]) > 800 + this.sira * 60 || h < 110 || h > 700) return this._daire(); this.tusSure -= dt;
    if (this.tusSure <= 0) { const r = this.r, uc = v => v < 0.33 ? -1 : v < 0.6 ? 0 : 1; this.tusSure = 0.4 + r() * 1.4; t.yatis = uc(r()); t.burun = r() < 0.6 ? 0 : uc(r()); t.gaz = 0.3 + r() * 0.7; } return { ...t };
  }
  /** Kol uçuşu, takip ya da çarpma: öteki oyuncunun şimdiki yeri, verinin yaşı kadar ileri götürülerek bulunur */
  _kol(o, dt) {
    const u = this.ucus, p = u.konum, j = o.jet, e = Math.min(o.yas / 1000, 0.4), b = this._yonu(j), VL = Math.hypot(j.hx, j.hy, j.hz), x = j.x + j.hx * e, y = j.y + j.hy * e, z = j.z + j.hz * e, S = Math.sin(b), C = Math.cos(b), d = Math.hypot(x - p.x, y - p.y, z - p.z);
    if (this.onYon !== null && VL > 15) this.onDonus += (sin(sar(b - this.onYon) / dt, -0.8, 0.8) - this.onDonus) * Math.min(1, dt * 4); else this.onDonus = 0; this.onYon = b;
    if (this.hareket === 'carpis') { const V = Math.max(60, VL + 35), sn = sin(d / V, 0, 4); return this._yonel(x + j.hx * sn, y + j.hy * sn, z + j.hz * sn, V, 0.6); }
    const yan = this.hareket === 'yanyana' ? 14 * (1 + this.sira) : 6 * this.sira, arka = this.hareket === 'yanyana' ? 0 : 60 + 25 * this.sira, hx = x + C * yan - S * arka, hy = Math.max(y + (arka ? 4 : 0), zemin(p.x, p.z) + 18), hz = z + S * yan + C * arka;
    if (VL < 25) { if (Math.hypot(hx - p.x, hz - p.z) < 45 + u.surat) { u.asil(true); return this._asili(dt); } return this._yonel(hx, Math.max(hy, zemin(hx, hz) + 25), hz, sin(d * 0.35, 30, 160)); }
    const ileri = (hx - p.x) * S - (hz - p.z) * C, sn = 2; return this._yonel(hx + j.hx * sn, hy + j.hy * sn, hz + j.hz * sn, sin(VL + ileri / 2.5, 30, 520), sn, this.onDonus);
  }
  _asili() {
    const u = this.ucus, h = this.hareket; if (h === 'in-yuru') return this.evre === 'in' ? { takim: 1, burun: -1 } : u.yerde && this.evre !== 'kalk' ? null : { burun: this.evre === 'kalk' ? 0.5 : 0 }; const o = this._ilk(); if (!o) { u.asil(false); return { gaz: 0.5 }; }
    const j = o.jet, p = u.konum, b = u.r?.bas ?? 0, V = Math.hypot(j.hx, j.hy, j.hz), L = this._yonu(j), x = j.x + Math.cos(L) * 14 - p.x, z = j.z + Math.sin(L) * 14 - p.z; if (V > 32 || Math.hypot(x, z) > 140) { u.asil(false); return { gaz: 0.6 }; }
    return { yatis: sin(sar(L - b) * 1.2, -1, 1), sapma: sin((x * Math.cos(b) + z * Math.sin(b)) / 12, -1, 1), burun: sin((Math.max(j.y, zemin(p.x, p.z) + 8) - p.y) / 12, -1, 1) };
  }

  // ---- araba ve tramvay ----
  /** Yolu, hızı, ışıkta durmayı trafik.js'in sürücüsü verir (kılavuz); araba onu direksiyonla izler. Merkezden uzaklaşınca kavşakta ona doğru döner, çıkmaz sokakta geri döner, arada bir durup geri gider */
  _sur(dt) {
    const T = yollar(), a = this.arac, B = this.binek, y = this.y, [mx, mz] = this.merkez, v0 = B.hiz, o = a.o, son = a.yon > 0 ? o.boy - a.s : a.s, p = this.c1 ||= {}, q = this.c2 ||= {}; T.zaman = this.t; let kv;
    if (!this.geriEvre && this.t > this.geriAn && !a.gec && son > 50 && o.boy - son > 16 && Math.hypot(p.x - y.x, p.z - y.z) < 2.5) { this.geriEvre = 1; this.geriSn = 0; this.kv = a.v; }
    if (this.geriEvre) {   // 1 durur, 2 geri gider, 3 yine durur
      const hedef = this.geriEvre === 2 ? -3 : 0, k = this.geriEvre === 1 ? 5 : 2; kv = this.kv += sin(hedef - this.kv, -k * dt, k * dt); a.s = sin(a.s + a.yon * kv * dt, 1, o.boy - 1); this.geriSn = kv === hedef ? this.geriSn + dt : 0; if (this.geriSn > [0, 1, 2.2, 0.8][this.geriEvre]) { this.geriSn = 0; if (++this.geriEvre > 3) { this.geriEvre = 0; this.geriAn = this.t + 20 + this.r() * 20; } } a.v = Math.max(0, kv); a.fren = this.geriEvre === 2 ? 0 : 1;
    } else {
      if (!a.gec && son < 45 && !a.sonra) {
        const m = Math.hypot(y.x - mx, y.z - mz); let en = m > 300 && !o.tek ? m : 1e9; for (let i = 0; i < (m > 200 ? 12 : 1); i++) { const n = T._sonraki(a); if (!n) break; T._nokta(n.o, sin(n.s + n.yon * 300, 0, n.o.boy), 0, n.yon, p, true); const d = Math.hypot(p.x - mx, p.z - mz); if (d < en) { en = d; a.sonra = n; } }
        if (!a.sonra && !o.tek) a.sonra = { o, s: a.yon > 0 ? o.boy : 0, yon: -a.yon, cs: -1, ser: a.ser, l: Object.assign([], { ic: [], s: 3, dur: 9 }) };   // geldiği yola geri
      }
      const e = Math.abs(this._egri(T, a, 7 + a.v * 0.6)), cok = (a.gec ? a.gec.cs : son < 18 ? a.sonra?.cs ?? 1 : 1) < -0.9 ? 2.5 : this.kacik > 3 ? 0 : Math.sqrt(4.5 / Math.max(e, 1e-3)); if (a.v > cok) a.v = Math.max(cok, a.v - 5 * dt); const s0 = a.s; T._sur(a, dt, this.kam, 0); if (!a.o || !a.gec && (a.o !== o || Math.abs(a.s - s0) > 20)) this._yolBul(); kv = a.v;   // tek yönlü çıkmazda trafik.js aracı başka yola taşır
    }
    T._iz(a, 0, p); if (!this.yolda) { this.yolda = true; T._iz(a, 2, q); y.x = p.x; y.z = p.z; y.bas = Math.atan2(q.x - p.x, -(q.z - p.z)); }
    const ileri = (p.x - y.x) * Math.sin(y.bas) - (p.z - y.z) * Math.cos(y.bas); this.kacik = Math.hypot(p.x - y.x, p.z - y.z);   // dar dönüşte geri kalırsa kılavuz bekler, araba 3,5 m/sn ile yetişir
    const tut = Math.min(0.19, 8.5 / Math.max(1, v0 * v0));   // lastik yana en çok 8,5 m/sn² tutar: hızlı girilen virajda geniş alır
    const v = v0 + sin((this.kacik > 3 && kv >= 0 ? 3.5 : kv + sin(ileri * 1.5, -3, 3) * Math.min(1, Math.abs(kv) * 0.5)) - v0, -8 * dt, 3.5 * dt), e = sin(this._egri(T, a, (kv < 0 ? -1 : 1) * (4 + Math.abs(v) * 0.35)), -tut, tut); this.egri = (this.egri || 0) + sin(e - (this.egri || 0), -0.3 * dt, 0.3 * dt);
    const w = this.egri * v, b = y.bas + w * dt / 2; y.x += Math.sin(b) * v * dt; y.z -= Math.cos(b) * v * dt; y.bas = sar(y.bas + w * dt); y.surat = Math.abs(v); T._iz(a, 1.3, p); T._iz(a, -1.3, q); y.y += ((p.y + q.y) / 2 - y.y) * (y.y ? Math.min(1, dt * 10) : 1); B.egim += (Math.atan2(p.y - q.y, 2.6) - B.egim) * Math.min(1, dt * 10);
    B.hiz = v; B.yatis = sin(v * w * 0.004, -0.06, 0.06); B.direksiyon = Math.atan(2.7 * this.egri); B.fren = a.fren > 0.5; B.geri = v < -0.05; B.devir += (sin(0.12 + 0.8 * (Math.abs(v) % 7) / 7, 0, 1) - B.devir) * Math.min(1, dt * 6);
  }
  /** Kılavuz yolun u metre ilerisindeki (eksi: gerisindeki) noktaya götüren yayın eğriliği, sağa artı */
  _egri(T, a, u) { const y = this.y, c = this.c3 ||= {}; if (Number.isNaN(y.bas)) return 0; T._iz(a, u, c); const dx = c.x - y.x, dz = c.z - y.z, d = Math.max(2, Math.hypot(dx, dz)), yan = (dx * Math.cos(y.bas) + dz * Math.sin(y.bas)) / d; return (dx * Math.sin(y.bas) - dz * Math.cos(y.bas)) * u < 0 ? Math.sign(yan) * 0.19 : 2 * yan / Math.min(d, Math.abs(u) + 3); }
  /** Bölümün içinde (yarı boy 2,5 m, koridor yarı eni 0,35 m) durur, arada bir başka yere yürür */
  _yolcu(dt) {
    const b = this.binek, y = this.y; if (this.bek > 0) { this.bek -= dt; y.surat = 0; return; } const h = this.hedef ||= [(this.r() - 0.5) * 0.7, (this.r() - 0.5) * 5], dx = h[0] - b.lx, dz = h[1] - b.lz, L = Math.hypot(dx, dz), m = Math.min(L, 1.1 * dt); if (L < 0.02) { this.hedef = null; this.bek = 2 + this.r() * 6; return; } b.lx += dx / L * m; b.lz += dz / L * m; y.surat = 1.1; y.bas += sin(sar(Math.atan2(dx, -dz) - y.bas), -3 * dt, 3 * dt);
  }

  // ---- iniş, yürüyüş, kalkış döngüsü ----
  _evre(e) { this.evre = e; this.evreAn = 0; }
  _dongu() {
    const u = this.ucus, w = this.yaya, s = this.evreAn; switch (this.evre) {
      case 'uc': if (s > 14) { u.asil(true); this._evre('dur'); } break;
      case 'dur': if (u.surat < 1 && s > 2) { if (tabanlar().bos(u.konum.x, u.konum.z, 10)) this._evre('in'); else { u.asil(false); this._evre('uc'); this.evreAn = 11; } } break;   // altı doluysa biraz ileride yeniden dener
      case 'in': if (u.yerde && u.surat < 0.5) { this._in(); this._evre('yuru'); } break;
      case 'yuru': if (s > 10) this._evre('kos'); break;
      case 'kos': if (s > 7) this._evre('don'); break;
      case 'don': this.hedef = [u.konum.x - Math.cos(w.ucakYon) * 3, u.konum.z - Math.sin(w.ucakYon) * 3]; if (Math.hypot(w.x - u.konum.x, w.z - u.konum.z) < 6 || s > 25) { this.yuruyor = false; u.asil(true); this._evre('kalk'); } break;
      case 'kalk': if (u.kalkti || s > 12) { u.kalkti = false; u.asil(false); this._evre('uc'); } break;
    }
  }
  _in() {
    const u = this.ucus, b = u.acilar.bas * Math.PI / 180, w = this.yaya ||= new Yaya({ zemin, tabanlar: tabanlar(), sinir: SINIR }); w.ucakYon = b; w.ucak = jetKutusu({ x: u.konum.x, y: u.konum.y, z: u.konum.z, q: [u.yon.x, u.yon.y, u.yon.z, u.yon.w] });
    w.koy(u.konum.x - Math.cos(b) * 3.3 + Math.sin(b) * 3, u.konum.z - Math.sin(b) * 3.3 - Math.cos(b) * 3, b); this.yuruyor = true; this.yurumeYeri = [w.x, w.z]; this.hedef = null; u.hiz.set(0, 0, 0); u.devir = 0;
  }
  _yuru(dt) {
    const w = this.yaya, kos = this.hareket === 'kos' || this.evre === 'kos' || this.evre === 'don' && this.evreAn > 6; this.ucus.devir = Math.max(0, this.ucus.devir - dt * 0.35);
    w.ucaklar.length = 0; for (const o of this.liste) if (o.jet.yerde && !o.jet.kaza && !o.bekliyor && Math.hypot(o.jet.x - w.x, o.jet.z - w.z) < 40) w.ucaklar.push(jetKutusu(o.jet));
    if (!this.hedef && this.bek <= 0) { const [x, z] = this.yurumeYeri; for (let i = 0; i < 30 && !this.hedef; i++) { const a = this.r() * 6.283, m = 6 + this.r() * 18, X = x + Math.cos(a) * m, Z = z + Math.sin(a) * m; if (!w._dolu(X, Z)) this.hedef = [X, Z]; } this.sikisti = 0; }
    let ileri = 0, zipla = false; if (this.bek > 0) { this.bek -= dt; w.bak(Math.sin(this.t * 0.9) * 0.5 * dt, 0); } else if (this.hedef) {
      const dx = this.hedef[0] - w.x, dz = this.hedef[1] - w.z, d = Math.hypot(dx, dz), f = sar(Math.atan2(dx, -dz) - w.bas); w.bak(sin(f * 4, -2.6, 2.6) * dt, 0); ileri = Math.abs(f) < 0.9 ? 1 : 0.35; zipla = kos && w.yerde && this.r() < dt * 0.12; this.sikisti = w.surat < 0.6 ? this.sikisti + dt : 0;
      if (this.evre !== 'don' && (d < 1.2 || this.sikisti > 1.5)) { this.hedef = null; this.bek = this.r() < 0.4 ? 0.8 + this.r() * 1.6 : 0; }
    } w.adim(dt, { ileri, yan: 0, kos, zipla });
  }
}

if (process.argv[1] && import.meta.url.toLowerCase() === pathToFileURL(process.argv[1]).href.toLowerCase()) {
  const a = Object.fromEntries(process.argv.slice(2).map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; })), sayi = sin(+(a.sayi || 1), 1, 8), hareket = (a.hareket || 'daire').split(','); let adres = a.adres || 'ws://localhost:5190/oda', kod = a.oda && a.oda !== 'yeni' ? a.oda.toUpperCase() : null, bozucu = null, bitti = false;
  const cik = async (kodu = 0) => { if (bitti) return; bitti = true; for (const b of botlar) b.ag.cik(); await bekle(300); await bozucu?.kapat(); process.exit(kodu); }, botlar = [], yaz = m => { if (!a.sessiz) console.log(m); };
  process.on('SIGINT', () => cik()); process.on('SIGTERM', () => cik());
  try {
    if (a.ag) { const u = new URL(adres); bozucu = await agBoz({ hedef: `${u.hostname}:${u.port || 80}`, ag: a.ag, tohum: Date.now() }); adres = `ws://127.0.0.1:${bozucu.kapi}${u.pathname}`; }
    for (let i = 0; i < sayi; i++) {
      const ag = new OdaAg({ adres }), ad = a.ad ? a.ad + (sayi > 1 ? ' ' + (i + 1) : '') : ADLAR[i], bot = new Bot({ ag, hareket: hareket[i % hareket.length], merkez: a.merkez ? a.merkez.split(',').map(Number) : null, ...(a.yukseklik && { yukseklik: +a.yukseklik }), sira: i, b: sin(Math.round(+a.b || 0), 0, 15), no: sin(Math.round(+a.no || 0), 0, 255), ucak: sin(Math.round(+(l => l[i % l.length])(String(a.ucak || 0).split(',')) || 0), 0, 3), renk: /^#?[0-9a-f]{6}$/i.test(a.renk) ? [0, 2, 4].map(k => parseInt(a.renk.replace('#', '').slice(k, k + 2), 16)) : null }); botlar.push(bot);
      if (kod) { await ag.gir(kod, { ad, renk: (3 + i) % 8 }); if (!i) console.log(ag.kod); } else { kod = (await ag.kur({ ad, renk: (3 + i) % 8, dunya: { saat: 10, hava: 'acik' } })).kod; console.log(kod); }
      yaz(`${ad} girdi: oyuncu ${ag.no}, ${bot.hareket}`); ag.on('durum', d => { yaz(`${ad}: ${d.durum} ${d.metin}`); if (d.durum === 'kapali' && !bitti) { botlar.splice(botlar.indexOf(bot), 1); if (!botlar.length) cik(1); } });
      ag.on('geldi', e => i || yaz(`${e.oyuncu.ad} geldi`)); ag.on('gitti', e => i || yaz(`${e.oyuncu.ad} gitti`)); ag.on('olay', e => yaz(`${ad}: olay ${e.ad} (${e.kim}) ${JSON.stringify(e.veri)}`));
    }
  } catch (h) { console.error(h.message); await cik(1); }
  let son = performance.now(), yazAn = son; const bas = son; if (a.sure) setTimeout(() => cik(), a.sure * 1000);
  const kare = () => {
    if (bitti) return; const an = performance.now(), dt = (an - son) / 1000; son = an; for (const b of botlar) b.adim(dt, an); if (an - yazAn > 5000) { yazAn = an; for (const b of botlar) { const p = b.binek ? b.y : b.yuruyor ? b.yaya : b.ucus.konum, o = b._ilk(), q = o && (o.yaya || o.jet); yaz(`${Math.round((an - bas) / 1000)} sn ${b.ag.no}: ${b.arac ? b.binek.geri ? 'geri gidiyor' : 'sürüyor' : b.binek ? `tramvayda (no ${b.binek.no}, bölüm ${b.binek.bol})` : b.yuruyor ? 'yürüyor' : b.ucus.yerde ? 'yerde' : b.ucus.askida ? 'asılı' : 'uçuyor'} ${p.x.toFixed(0)}, ${p.z.toFixed(0)}, yerden ${(p.y - zemin(p.x, p.z)).toFixed(0)} m, ${((b.binek ? b.y.surat : b.yuruyor ? b.yaya.surat : b.ucus.surat) * 3.6).toFixed(0)} km/sa, gecikme ${b.ag.gecikme} ms${q ? `, ilk oyuncuya ${Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z).toFixed(0)} m (yaş ${o.yas.toFixed(0)} ms)` : ''}`); } }
    setTimeout(kare, 10);
  }; kare();
}
