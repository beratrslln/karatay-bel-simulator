// İş araçları: çöp kamyonu, tuz aracı, kamyonet, silindir, otobüs. Gövdeler hikâyenin iş araçlarıdır (hikaye/arac/isarac.js), otobüs is-otobus.js'te, ambulans is-ambulans.js'tedir. Sürüş, kamera ve çarpma araba-oyun.js'teki Surus'tur (Rapier);
// silindirin belden kırılan sürüşü hikaye/alet/surus.js'ten gelir. Araç işle birlikte gelir, iş bitince kalkar. Başka oyuncunun iş aracını araba-oteki.js isModeli() ile çizer.
import * as THREE from 'three'; import { Kasa, Surus } from './araba-oyun.js'; import { TIP } from './araba.js'; import { ARAC, aracB } from './is-kural.js'; import { evren, farD } from './atmosfer.js'; import { hareketli } from './hareket.js'; import { IsAraci, isAraciHazirla, ortamBagla, ortamGuncelle } from './hikaye/arac/isarac.js'; import { SilindirSur } from './hikaye/alet/surus.js';
const { PI, sin, cos, atan2, hypot, max, min, abs } = Math, YON = new THREE.Quaternion(0, 1, 0, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), X1 = new THREE.Vector3(1, 0, 0), Z1 = new THREE.Vector3(0, 0, 1), kir = (v, a, b) => max(a, min(b, v));

// ---------------------------------------------------------------- fizik ölçüleri: hikâyedeki gerçek ölçü ve kütlelerden (tur/*.js). Fizikte ileri +z, sol +x'tir
const ata = (m, L, W, H) => [m / 12 * (H * H + L * L), m / 12 * (W * W + L * L), m / 12 * (H * H + W * W)], kutu = l => l.map(([x, y, z, a, b, c]) => [-x, y, -z, a, b, c, 0]);
const tip = o => ({ mu: [0.95, 1.05], yanal: 4.4, yatma: 0.0075, dalma: 0.0035, cda: 4.5, fren: 0.62, cekis: [0, 1], yay: 1.35, ...o, atalet: ata(o.m, o.L, o.W * 2, o.H) });
const FIZIK = {
  cop: tip({ ad: 'cop', m: 13800, com: [0, 1.05, -0.35], r: 0.505, teker: [[1.02, 0.505, 2.19], [-1.02, 0.505, 2.19], [0.93, 0.505, -2.19], [-0.93, 0.505, -2.19]], L: 8.55, W: 1.25, H: 3.3, on: 3.56, arka: -4.99, itme: 27000, guc: 190000, vites: [0, 4, 8, 12, 17, 23], tepe: 19, donus: 0.72, yuk: 2.7, uz: 5.6, kutu: kutu([[0, 1.6, -2.6, 1.17, 1.05, 0.96], [0, 1.95, 0.98, 1.24, 1.18, 2.28], [0, 1.95, 4.02, 1.22, 1.2, 0.8], [0, 0.95, 0.4, 0.5, 0.25, 3.4]]) }),
  kar: tip({ ad: 'kar', m: 9800, com: [0, 1.0, 0.1], r: 0.505, teker: [[1.02, 0.505, 1.95], [-1.02, 0.505, 1.95], [0.93, 0.505, -1.95], [-0.93, 0.505, -1.95]], L: 8.4, W: 1.25, H: 3.1, on: 4.5, arka: -3.85, itme: 21000, guc: 170000, vites: [0, 4, 8, 12, 17, 23], tepe: 19, donus: 0.74, yuk: 2.6, uz: 5.4, kutu: kutu([[0, 1.6, -2.36, 1.17, 1.05, 0.96], [0, 1.85, 1, 1.16, 0.7, 2], [0, 0.95, 0.5, 0.5, 0.25, 2.8], [0, 1.0, -4.25, 1.4, 0.35, 0.2]]) }),
  kamyonet: tip({ ad: 'kamyonet', m: 2150, com: [0, 0.62, 0.2], r: 0.342, teker: [[0.755, 0.342, 1.38], [-0.755, 0.342, 1.38], [0.75, 0.342, -1.38], [-0.75, 0.342, -1.38]], L: 5.38, W: 0.95, H: 2.22, on: 2.58, arka: -2.79, itme: 7200, guc: 75000, vites: [0, 8, 15, 22, 28, 34], tepe: 28, donus: 0.66, yanal: 6, fren: 0.9, cda: 1.6, yuk: 1.9, uz: 4, kutu: kutu([[0, 0.7, -1.28, 0.88, 0.26, 1.29], [0, 1.45, -1.12, 0.82, 0.6, 1.1], [0, 1.06, 1.44, 0.95, 0.25, 1.33], [0, 0.66, 1.3, 0.45, 0.2, 1.25]]) }),
  ambulans: tip({ ad: 'ambulans', m: 3300, com: [0, 0.78, 0.15], r: 0.345, teker: [[0.87, 0.345, 1.95], [-0.87, 0.345, 1.95], [0.87, 0.345, -1.67], [-0.87, 0.345, -1.67]], L: 5.9, W: 1.02, H: 2.72, on: 2.95, arka: -2.95, itme: 11500, guc: 125000, vites: [0, 8, 15, 22, 28, 35], tepe: 32, donus: 0.68, yanal: 6, fren: 0.92, cda: 2, yuk: 2.1, uz: 4.6, kutu: kutu([[0, 1.45, 0.75, 0.99, 1.05, 2.2], [0, 0.85, -2.2, 0.95, 0.42, 0.74]]) }),
  otobus: tip({ ad: 'otobus', m: 11500, com: [0, 0.95, -0.1], r: 0.48, teker: [[1.05, 0.48, 3.0], [-1.05, 0.48, 3.0], [1.0, 0.48, -2.9], [-1.0, 0.48, -2.9]], L: 12, W: 1.275, H: 3.0, on: 5.75, arka: -6.25, itme: 22000, guc: 180000, vites: [0, 5, 9, 13, 18, 24], tepe: 19.5, donus: 0.8, yanal: 3.6, yuk: 2.6, uz: 6.4, kutu: [[0, 1.75, -0.25, 1.24, 1.2, 5.98, 0], [0, 0.6, -0.25, 1.0, 0.24, 1.6, 0]] })
};
/** Araç türü → araba.js TIP sırası; ilk istekte eklenir */
const SIRA = {}; export const isTip = ad => SIRA[ad] ??= FIZIK[ad] ? TIP.push(FIZIK[ad]) - 1 : -1;
export const isOlcu = ad => FIZIK[ad] || { L: 2.4, W: 0.54, H: 2.5 };

// ---------------------------------------------------------------- görünen araç
let bagli = false;
/** Hikâyenin iş aracını araba modelinin arayüzüne oturtur (araba-model.js çıktısı gibi kullanılır) */
class Govde {
  constructor(ad, isle) { const A = this.A = new IsAraci(ad), O = A.olcu; this.ad = ad; this.grup = A.grup; this.tekerler = A.tekerler; this.golgeler = A.golgeler; this.direksiyon = A.direksiyon; this.olcu = { ...O, yaricap: O.yaricap || 0.5, tekerYerleri: O.tekerYerleri, goz: A.H.T.noktalar.goz?.[1] || [0, 2, 0], kaput: [0, O.yukseklik * 0.78, O.on - 0.1] }; this.ek = { tepe: 0, calisma: 0, sinyal: 0 }; A.kir(0.3); isle(A.grup); hareketli(A.grup); if (ad === 'kar') { A.hareket('bicak', 1); A.hareket('aci', 0.5); } if (ad === 'cop') A.hareket('dolu', 0.35); }
  boya() {} soluk() {} ic(v) { this.A.iceri(v); }
  isik(I) { const e = this.ek; this.A.isik({ far: I.far ? 1 : 0, park: I.far ? 1 : 0.15, fren: I.fren ? 1 : 0, geri: I.geri ? 1 : 0, sinyal: I.sinyal || e.sinyal, tepe: e.tepe, calisma: e.calisma, ic: 0 }); }
  hareket(ad, v) { this.A.hareket(ad, v); } nokta(ad) { return this.A.nokta(ad); }
  teker(don, dir, yay) { this.A.teker(don, dir, yay); } adim(dt) { this.A.adim(dt); }
  farYaz(o = 0) { this.grup.updateMatrixWorld(true); this.A.farYaz(farD, o); }
  temizle() { this.A.boz(); }
}
const MODEL = { cop: 1, kar: 1, kamyonet: 1, silindir: 1 };
/** Modeli hazırlar; ad: ARAC anahtarı ya da odadan gelen biçim numarası */
export async function isModeli(ad, { isle = () => {} } = {}) { if (typeof ad === 'number') ad = aracB(ad); if (!bagli) { ortamBagla(evren); bagli = true; } if (ad === 'otobus') { const m = await import('./is-otobus.js'); return new m.OtobusGovde(isle); } if (ad === 'ambulans') { const m = await import('./is-ambulans.js'); return new m.AmbulansGovde(isle); } if (!MODEL[ad]) throw new Error('iş aracı yok: ' + ad); await isAraciHazirla(ad); return new Govde(ad, isle); }

/** Sürülen iş aracı: altı tekeri ve yayları kendi iskeletinde oynatır */
class IsKasa extends Kasa {
  sur(a) { const c = a.cizim, T = a.T, g = this.grup; Q2.set(c.q[0], c.q[1], c.q[2], c.q[3]); g.quaternion.copy(Q2).multiply(YON).multiply(Q.setFromAxisAngle(Z1, c.yat)).multiply(Q.setFromAxisAngle(X1, c.one)); V.set(0, T.teker[0][1] - T.r, (T.teker[0][2] + T.teker[2][2]) / 2).applyQuaternion(Q2); g.position.set(c.x, c.y, c.z).add(V); const n = this.m.tekerler.length, D = this.don ||= [], Y = this.yay ||= []; for (let i = 0; i < n; i++) { const k = i < 2 ? i : 2 + (i & 1), t = this.m.tekerler[i]; D[i] = i < 2 ? c.yol : c.yolArka; Y[i] = kir(c.teker[k] - T.teker[k][1], -0.16, 0.14) - t.position.x * c.yat + t.position.z * c.one; } this.m.teker(D, c.dir, Y); }
  dur(o) { super.dur(o); this.m.teker(this.don, o.dir || 0, null); }
}
/** Araba sürüşünün iş aracına uyan yanları */
class IsSurus extends Surus {
  get dugme() { return this.surat < 1.4 && !this.kilit ? ARAC[this.k.ad].in : ''; }
  adim(dt, g) { const k = this.kilit; super.adim(dt, k ? { ...g, ileri: 0, yan: 0, fren: true } : g); const m = this.kasa.m; m.adim?.(dt); if (this.far) m.farYaz?.(0); else farD[3] = 0; }
  bitir() { super.bitir(); farD[3] = 0; }
  /** Takip kamerasının kolu tavanın üstünden başlar: yüksek araçta önü görünür, arkada engel varken kamera kasanın içine girmez */
  kamera(dt, kam) { this.kamY = this.kasa.grup.position.y - this.a.cizim.y + this.kasa.m.olcu.yukseklik + 0.35; this.kamB = 1.1; return super.kamera(dt, kam); }
  in() { if (this.kilit) { this.neden = this.kilit; return null; } return super.in(); }
  sakla() { return null; }
}

/** Belden kırılan silindir: kendi yavaş sürüşü vardır, yalnız yamanın çevresinde kullanılır */
class SilindirSurus {
  constructor(T, d) { this.T = T; this.tur = 'araba'; this.d = d; this.m = d.m; const o = T.o, Y = o.yaya; this.s = new SilindirSur({ x: d.x, z: d.z, bas: d.b, dolu: (x, z, r) => !!Y.tabanlar?.it(x, z, r + 0.05) || T.dolu(x, z, r) }); this.surat = 0; this.neden = ''; this.bakY = this.bakE = 0; this.bakT = 9; this.gosterge = { hiz: 0, vites: 'P', devir: 0 }; this.ses = { devir: 0.2, gaz: 0, kayma: 0, hiz: 0 }; this.paket = { tur: 'araba', b: ARAC.silindir.b, r1: [200, 160, 40], r2: [200, 160, 40], egim: 0, yatis: 0, hiz: 0, direksiyon: 0, fren: false, far: false, geri: false, el: false, kayma: 0, devir: 0.3 }; this.k = { ad: 'silindir' }; this.m.grup.binek = true; this._yer(0); }
  _yer(dt) { const s = this.s, z = this.T.o.zemin; T_silindir(this.m, s, z); this.x = s.x; this.z = s.z; this.y = this.m.grup.position.y; this.bas = s.bas; this.surat = abs(s.hiz); this.m.adim(dt); }
  adim(dt, g) { const s = this.s, k = this.kilit; s.adim(dt, k ? 0 : g.ileri || 0, k ? 0 : g.yan || 0); this.titre = (this.titre || 0) + (min(1, abs(s.hiz)) - (this.titre || 0)) * min(1, dt * 4); this.m.hareket('titresim', this.titre); this._yer(dt); const P = this.paket; P.hiz = s.hiz; P.direksiyon = s.kir; P.far = evren[3] > 0.12; P.geri = s.hiz < -0.05; this.m.isik({ far: P.far, fren: false, geri: P.geri }); const G = this.gosterge; G.hiz = Math.round(abs(s.hiz) * 3.6); G.vites = abs(s.hiz) < 0.03 ? 'P' : s.hiz < 0 ? 'R' : 1; G.devir = this.ses.devir = 0.25 + 0.35 * abs(g.ileri || 0); this.ses.gaz = abs(g.ileri || 0) * 0.5; this.ses.hiz = this.surat; if (g.bakX || g.bakY) { this.bakY = kir(this.bakY + g.bakX, -2.8, 2.8); this.bakE = kir(this.bakE - g.bakY, -0.7, 0.9); this.bakT = 0; } else if ((this.bakT += dt) > 2.5) { const q = Math.exp(-dt * 2); this.bakY *= q; this.bakE *= q; } }
  kamera(dt, kam) { const b = this.bas + this.bakY, e = kir(0.34 - this.bakE, 0.02, 1.2), u = 5.2, x = this.x, y = this.y + 1.5, z = this.z; let kx = x - sin(b) * cos(e) * u, kz = z + cos(b) * cos(e) * u; const h = this.T.o.zemin(kx, kz); kam.position.set(kx, max(h + 0.4, y + sin(e) * u), kz); kam.up.set(0, 1, 0); kam.lookAt(V.set(x + sin(b) * 1.4, y - 0.7, z - cos(b) * 1.4)); return { fov: 60, yakin: 0.12 }; }
  get dugme() { return this.surat < 0.4 && !this.kilit ? ARAC.silindir.in : ''; }
  in() { if (this.surat > 0.6) { this.neden = 'Önce dur'; return null; } this.neden = ''; const Y = this.T.o.yaya, s = sin(this.bas), c = cos(this.bas); for (const r of [-1.15, 1.15]) { const x = this.x + c * r, z = this.z + s * r; if (!Y._dolu(x, z, 0.38)) return { x, z, bas: this.bas }; } const [x, z] = Y.bosNokta(this.x - c * 1.2, this.z - s * 1.2); return { x, z, bas: this.bas }; }
  bitir() { if (this.bitti) return; this.bitti = true; const d = this.d, s = this.s; d.x = s.x; d.z = s.z; d.b = s.bas; d.kirik = s.kir; this.m.grup.binek = false; this.m.isik({}); this.T.binek = null; this.T._dur(d); }
  ust() { return ''; } kameraDegis() {} korna() { this.T.A?.cal('korna', 0.7); } sakla() { return null; }
  ag() { return this.paket; }
}
/** Silindirin koltuğunda oturan kişi (is-oyun.js _kisiler biçiminde) */
export function silindirci(m, gorunum, t) { m.grup.updateMatrixWorld(true); const e = m.grup.matrixWorld.elements, q = V.set(0, 0.69, 0.72).applyMatrix4(m.grup.matrixWorld); return { no: 'sofor', x: q.x, y: q.y, z: q.z, bas: atan2(-e[8], e[10]), surat: 0, ad: 'isSurAlt', faz: t % 3, gorunum }; }
/** Silindirin duruşu: arka gövde ve belden dönen ön tambur (iskeletteki "on" kemiği) */
function T_silindir(m, s, zemin) { const g = m.grup, o = s.on(), a = s.arka(), h1 = zemin(o.x, o.z), h0 = zemin(a.x, a.z); g.position.set(s.x, (h0 + h1) / 2, s.z); g.rotation.set(0, 0, 0); g.rotateY(-s.bas); g.rotateX(atan2(h1 - h0, 1.6)); const r = 0.29; m.teker([s.yolOn / r, s.yolArka / r], 0, null); if (m.A.H.A.no.has('on')) m.A.kemik('on').rotation.y = -s.kir; m.A.kirli = true; }

// ---------------------------------------------------------------- takım: işin araçları, biniş ve park
export class IsAraclar {
  /** A: araba kaynağı (araba-oyun.js Arabalar): fizik dünyası, sesler ve oyunun nesneleri ondan gelir */
  constructor(A) { this.A = A; const o = this.o = Object.create(A.o); o.zemin = (x, z) => A.o.yaya.zemin(x, z); this.l = new Map(); this.binek = null; }
  /** İşin aracını yola koyar. y: { x, z, b }. Model ve fizik arka planda hazırlanır */
  async kur(ad, y, no) {
    this.kaldir(ad); const d = { ad, no, x: y.x, z: y.z, b: y.b, y: this.o.zemin(y.x, y.z), hazir: false, is: true }; this.l.set(ad, d); const kay = this._oku(ad, no); if (kay) Object.assign(d, kay); this.o.trafik.bosalt?.(d.x, d.z, isOlcu(ad).L / 2 + 3);
    try { const [m] = await Promise.all([isModeli(ad, { isle: this.o.isle }), this.A.hazirla()]); if (this.l.get(ad) !== d) { m.temizle(); return null; } d.m = m; if (ad === 'silindir') { this.o.sahne.add(m.grup); } else d.kasa = new IsKasa(isTip(ad), m, this.A); this._dur(d); d.hazir = true; this._disari(d); return d; } catch (h) { console.warn('iş aracı:', h); if (this.l.get(ad) === d && !d.bitti) { d.dene = (d.dene || 0) + 1; if (d.dene < 4) setTimeout(() => { if (this.l.get(ad) === d) this.kur(ad, y, no); }, 3000); } return null; }
  }
  /** Araç kullanırken sayfayı yenileyen, dönünce aracın bıraktığı yerde, yani içinde belirir: kapının önüne alınır */
  _disari(d) { const y = this.o.yaya, T = isOlcu(d.ad), s = sin(d.b), c = cos(d.b); if (this.binek || !y?.koy) return; const u = (y.x - d.x) * s - (y.z - d.z) * c, r = (y.x - d.x) * c + (y.z - d.z) * s; if (abs(u) < T.L / 2 + 0.3 && abs(r) < T.W + 0.3) { const k = this.kapi(d.ad); y.koy(k.x, k.z, d.b); } }
  /** Duran araç: yere oturur, yürüyen ve trafik ona çarpmaz */
  _dur(d) {
    const T = isOlcu(d.ad), Y = this.A.yuzey, s = sin(d.b), c = cos(d.b), P = FIZIK[d.ad], z = (f, r) => Y.kot(d.x + s * f + c * r, d.z - c * f + s * r, 1e9); Object.assign(d, { L: T.L, W: T.W, H: T.H, aci: PI - d.b, bas: d.b, yatis: 0, v: 0, vx: 0, vz: 0, tip: isTip(d.ad), ard: ARAC[d.ad].ard || 0 }); if (d.tip < 0) d.tip = 0;
    if (d.ad === 'silindir') { const q = d.s ||= new SilindirSur({ x: d.x, z: d.z, bas: d.b }); q.x = d.x; q.z = d.z; q.bas = d.b; q.kir = d.kirik || 0; T_silindir(d.m, q, this.o.zemin); d.y = d.m.grup.position.y; d.egim = 0; d.m.grup.visible = true; } else { const F = P.teker[0][2], B = P.teker[2][2], a = (z(F, -1) + z(F, 1)) / 2, b = (z(B, -1) + z(B, 1)) / 2; d.y = (a + b) / 2; d.egim = atan2(a - b, F - B); d.kasa.dur(d); d.kasa.goster(true); d.m.isik({}); }
    if (!this.A.duran.includes(d)) this.A.duran.push(d); this._yaz(d);
  }
  /** Aracın bırakıldığı yer bu cihazda saklanır: sayfa yenilenince araç orada durur. { no: görev, [araç]: [x, z, yön] } */
  _yaz(d) { try { let k = this._kayit(); if (k?.no !== d.no) k = { no: d.no }; k[d.ad] = [d.x, d.z, d.b].map(v => Math.round(v * 100) / 100); localStorage.setItem('konya-ucus-is-arac', JSON.stringify(k)); } catch { /* depo kapalı */ } }
  _kayit() { try { return JSON.parse(localStorage.getItem('konya-ucus-is-arac') || 'null'); } catch { return null; } }
  _oku(ad, no) { const k = this._kayit(), y = k?.no === no && k[ad]; return Array.isArray(y) && y.length === 3 && y.every(Number.isFinite) ? { x: y[0], z: y[1], b: y[2] } : null; }
  /** Sürücü kapısının önü */
  kapi(ad) { const d = this.l.get(ad); if (!d) return null; const T = isOlcu(ad), s = sin(d.b), c = cos(d.b), f = ad === 'silindir' ? 0 : FIZIK[ad].on - 1.1, r = ad === 'silindir' ? -0.95 : ad === 'otobus' ? T.W + 0.6 : -(T.W + 0.5); return { x: d.x + s * f + c * r, z: d.z - c * f + s * r, b: d.b }; }
  /** Oyuncunun sürdüğü iş aracı (ad verilirse yalnız o; bırakılmış işten kalan araç sayılmaz) */
  surus(ad) { const b = this.binek; return b && !b.bitti && (!ad || b.k.ad === ad && this.l.get(ad) === b.d) ? b : null; }
  // ---- binek.js kaynağı ----
  yakin(y) { let en = null; for (const d of this.l.values()) { if (this.binek || d.kapali) continue; const k = this.kapi(d.ad), u = min(hypot(k.x - y.x, k.z - y.z), hypot(d.x - y.x, d.z - y.z) - isOlcu(d.ad).W); if (u < 2.6 && (!en || u < en.uzak)) en = { ad: d.hazir ? ARAC[d.ad].bin : 'Araç hazırlanıyor', tur: 'is', uzak: min(u, 0.4), bin: () => d.hazir ? this._bin(d) : null }; } return en; }
  _bin(d) {
    const A = this.A, i = A.duran.indexOf(d); if (i >= 0) A.duran.splice(i, 1); this.o.trafik.bosalt?.(d.x + sin(d.b) * 7, d.z - cos(d.b) * 7, 6); if (d.ad === 'silindir') { this.binek = new SilindirSurus(this, d); A.cal('motor-ac', 0.8); return this.binek; }
    const u = this.o.yaya.ucak; if (A.ucakK) A.dunya.w.removeCollider(A.ucakK, false); A.ucakK = u ? A.dunya.kutuKoy(u) : null; const b = this.binek = new IsSurus(A, { birak: s => this._birak(s), ad: d.ad, tip: isTip(d.ad), x: d.x, y: d.y, z: d.z, bas: d.b, r1: [255, 255, 255], r2: [255, 255, 255], taksi: false, b: ARAC[d.ad].b, spor: -1, no: -1, kam: d.kam }, d.kasa); b.d = d; b.engel.ard = ARAC[d.ad].ard || 0; A.binek = b; A.cal('araba-kapi', 0.7); A.cal('motor-ac', 0.8); return b;
  }
  _birak(s) { const d = s.d, a = s.a; s.kasa.grup.binek = false; s.kasa.m.ic?.(false); this.binek = null; d.x = a.x; d.z = a.z; d.b = a.bas; d.dir = a.dir; d.kam = s.kamera_; if (this.l.get(d.ad) === d) this._dur(d); else this._sok(d); }
  dolu(x, z, r) { for (const d of this.A.duran) { const s = sin(d.aci), c = cos(d.aci), dx = x - d.x, dz = z - d.z; if (abs(dx * s + dz * c) < d.L / 2 + r && abs(dx * c - dz * s) < d.W + r) return true; } return false; }
  _sok(d) { const i = this.A.duran.indexOf(d); if (i >= 0) this.A.duran.splice(i, 1); d.bitti = true; if (d.m) { d.m.grup.removeFromParent(); d.kasa?.temas?.geometry.dispose(); d.m.temizle(); d.m = null; } }
  /** Aracı kaldırır; oyuncu içindeyse inince kalkar (iş yarıda bırakıldıysa kapı kilidi de açılır) */
  kaldir(ad) { const d = this.l.get(ad); if (!d) return; this.l.delete(ad); if (this.binek?.d === d) { this.binek.kilit = ''; return; } this._sok(d); }
  adim(dt) { if (this.l.size || this.binek) ortamGuncelle(dt); const b = this.binek; if (b?.d && !b.bitti && this.l.get(b.d.ad) === b.d && (this.yazT = (this.yazT || 0) + dt) > 2) { this.yazT = 0; this._yaz({ ad: b.d.ad, no: b.d.no, x: b.x, z: b.z, b: b.bas }); } }   // sürerken sayfa yenilenirse araç geride kalmaz
  guncelle() {}
}
