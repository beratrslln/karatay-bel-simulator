// Araçla yapılan işlerin sokaktaki sahnesi: çöp kamyonu (konteyner kaldırma), yol tamiri (çukur, asfalt, silindir), kış bakımı (buz, tuz), sürüş sınavları (duba kapıları). Yönetimi is-oyun.js yapar, araçlar is-arac.js'tedir.
// Konteyner, çatal ve asfalt hikâyenin kendi nesneleridir (hikaye/arac/esya.js, hikaye/yuzey/asfalt.js). Sahne yalnız iş sürerken yaşar.
import * as THREE from 'three'; import { ADIM, ARAC, SINAV_HATA, aciFarki, kaldirma, kay, yanasti } from './is-kural.js'; import { KUREK_SN, SUPUR_SN, TOKMAK_SN, kurekDolu } from './is-durus.js'; import { Sahne } from './is-sahne.js'; import { isOlcu, silindirci } from './is-arac.js'; import { geceIsi } from './is-orgu.js'; import { CatalIsi } from './hikaye/arac/esya.js'; import { AsfaltAlan, Tutme, YamaYuzey } from './hikaye/yuzey/asfalt.js'; import { KABAR, SICAK } from './hikaye/yuzey/asfalt-alan.js';
const { PI, sin, cos, atan2, hypot, max, min, floor, round, abs } = Math, kir = (v, a = 0, b = 1) => max(a, min(b, v)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, sar = a => atan2(sin(a), cos(a)), yonu = (a, b) => atan2(b.x - a.x, a.z - b.z), rast = i => { const v = sin(i * 91.7 + 7.31) * 43758.5453; return v - floor(v); };
/** Noktanın yola göre yeri: [ileri, sağa] */
const yerel = (o, x, z) => { const s = sin(o.b), c = cos(o.b), a = x - o.x, b = z - o.z; return [a * s - b * c, a * c + b * s]; };

// ---------------------------------------------------------------- yerdeki çizgiler
/** Aracın duracağı yer: yola yatan kesik çizgili dikdörtgen, önünde yön oku */
export class ParkCizgi {
  constructor() { this.ag = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#7fe0a8', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); this.ag.renderOrder = 6; this.ag.frustumCulled = false; this.ag.visible = false; this.k = ''; }
  kur(h, L, W, zemin) {
    const k = h ? `${h.x},${h.z},${h.b}` : ''; if (k === this.k) return; this.k = k; this.ag.visible = !!h; if (!h) return; const P = [], I = [], y0 = zemin(h.x, h.z), nok = (i, s) => { const q = kay(h.x, h.z, h.b, i, s); P.push(q.x - h.x, zemin(q.x, q.z) - y0 + 0.04, q.z - h.z); return P.length / 3 - 1; }, dort = (a, b, c, d) => { const i = [a, b, c, d].map(q => nok(...q)); I.push(i[0], i[1], i[2], i[0], i[2], i[3]); };
    const e = 0.07, A = L / 2 + 0.35, B = W + 0.4; for (const s of [-1, 1]) for (let u = -A; u < A - 0.1; u += 0.9) dort([u, s * B - e], [u, s * B + e], [min(A, u + 0.55), s * B + e], [min(A, u + 0.55), s * B - e]); for (const u of [-A, A]) for (let v = -B; v < B - 0.1; v += 0.8) dort([u - e, v], [u - e, min(B, v + 0.5)], [u + e, min(B, v + 0.5)], [u + e, v]); const a = [A + 0.5, -0.55], b = [A + 0.5, 0.55], c = [A + 1.35, 0]; const i = [a, b, c].map(q => nok(...q)); I.push(...i);
    const g = this.ag.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.ag.position.set(h.x, y0, h.z); this.ag.updateMatrix();
  }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.ag.material.dispose(); }
}

/** Araçlı işlerin ortak yanı: aracı getirir, duruşu denetler, yol gösterir */
export class AracliSahne extends Sahne {
  constructor(o, g) { super(o, g); this.ad = g.arac?.tur; this.T = o.arac(); this.durma = 0; this.cizgi = new ParkCizgi(); this.cizgi.ag.material.side = THREE.DoubleSide; this.ekle(this.cizgi.ag); this.not = ''; }
  /** Sayfa yenilenince araç kalınan yerin yakınındadır */
  _aracYeri(i) { for (let j = i - 1; j > 0; j--) { const a = this.g.adim[j]; if (ADIM[a.tur].arac && a.b !== undefined && ADIM[a.tur].hiz) return a; } return this.g.arac; }
  asama(i) { this.durma = 0; this.not = ''; if (!this.kuruldu) { this.kuruldu = true; this.T.kur(this.ad, this._aracYeri(i), this.g.no); } this.gec?.(i); }
  _ad(a) { const A = ADIM[a.tur].arac; return A === true ? this.ad : A || ''; }
  get d() { return this.T.l.get(this.ad); }
  surus(a) { return this.T.surus(a ? this._ad(a) : this.ad); }
  hedef(a) { return { x: a.x, z: a.z, r: 1.1 }; }
  aracHedef(a) { const ad = this._ad(a); if (this.T.surus(ad)) return { x: a.x, z: a.z, r: 1.7 }; const k = this.T.kapi(ad); return k ? { x: k.x, z: k.z, r: 0.95, ad: 'Aracın' } : { x: a.x, z: a.z, r: 0.95, ad: 'Aracın' }; }
  ust(a, i) { const A = ADIM[a.tur]; if (A.arac && a.tur !== 'bin' && !this.surus(a)) return 'Aracına bin'; if (!A.arac && this.T.surus()) return 'Araçtan in'; return this.not || this.yazi?.(a, i) || ''; }
  /** Yanaşma: ortası çizginin içinde, burnu yolun yönünde, duruyor */
  _dur(dt, a, b) { const A = ADIM[a.tur], u = hypot(b.x - a.x, b.z - a.z); this.not = u < A.yakin + 3 && aciFarki(b.bas, a.b) > PI / 5 ? 'Burnunu ok yönüne çevir' : u < A.yakin && b.surat > 0.7 ? 'Dur' : ''; this.durma = yanasti(b, b.surat, b.bas, a, A.yakin) ? this.durma + dt : 0; return this.durma >= A.sn; }
  /** Öteki oyunculara: inilmiş aracın yeri (y: [biçim, x, z, yön]) ve o an oynayan parçası (h) */
  agArac() { const d = this.d, h = this.agHal?.() || null; if (!d?.hazir) return null; if (this.T.surus(this.ad)) return h && { h }; const v = { y: [ARAC[this.ad].b, round(d.x * 100) / 100, round(d.z * 100) / 100, round(sar(d.b) * 1000) / 1000] }; if (h) v.h = h; return v; }
  surAdim(dt, a, i, y) { const b = this.surus(a); if (!b) { this.durma = 0; this.not = ''; return false; } if (a.tur === 'bin') return true; const f = this['s_' + a.tur]; return f ? f.call(this, dt, a, b, i) : this._dur(dt, a, b); }
  adim(dt, y, i) {
    const s = this.T.surus(this.ad); if (s?.a?.u < -0.25) { if ((this.bipT = (this.bipT || 0) - dt) <= 0) { this.bipT = 0.8; this.o.sesi?.cal('geriBip'); } } else this.bipT = 0;   // geri vites uyarısı
    const a = this.g.adim[i], b = a && this.surus(a), dur = a && a.b !== undefined && ADIM[a.tur].hiz === 2 && ADIM[a.tur].arac; if (i < 99) { const T = isOlcu(this.ad); this.cizgi.kur(dur && b && hypot(b.x - a.x, b.z - a.z) < 130 ? a : null, T.L, T.W, this.o.zemin); } else this.cizgi.kur(null);
  }
  boz() { super.boz(); this.cizgi.boz(); this.T.kaldir(this.ad); }
}

// ---------------------------------------------------------------- çöp kamyonu
const ITME = 0.92, CATAL = 5.48;   // kişi ile konteynerin ortası arası; çatalın kamyon ortasına uzaklığı (m)
export class CopSahne extends AracliSahne {
  constructor(o, g) {
    super(o, g); this.kon = []; g.adim.forEach((a, i) => { if (a.tur !== 'cek') return; const y = g.adim[i - 1], [, s] = yerel(y, a.x, a.z), n = this.kon.length, k = { i, x: a.x, z: a.z, b: a.b + (s > 0 ? -PI / 2 : PI / 2), dolu: 0.8 + 0.5 * rast(g.no + n * 7), tut: false }; k.x0 = k.x; k.z0 = k.z; k.b0 = k.b; this.kon.push(k); this.kutu(k.x, k.z, 0.64, 0.42, k.b, 1.3); k.kutu = this.kutular.at(-1); });
    const k0 = this.kon[0]; if (k0) this.esyalar(k0.x, k0.z, 150).then(E => { if (E) for (const k of this.kon) { k.K = E.konteyner({ yer: [k.x, o.zemin(k.x, k.z), k.z], yon: -k.b, doluluk: k.bitti ? 0 : k.dolu }); k.K.kapak(0); } }).catch(h => console.warn('konteyner:', h));
  }
  _kon(i) { return this.kon.find(k => i >= k.i - 1 && i <= k.i + 2) || null; }
  gec(i) { const once = this.sira ?? -1; this.sira = i; this.kon.forEach(k => { if (i > k.i + 2) { k.bitti = true; k.K?.doluluk(0); } }); const k = this._kon(i); if (k && i === k.i + 1 && once === k.i) k.tut = true; if (k && i === k.i + 2 && once !== k.i + 1) { k.bitti = true; k.K?.doluluk(0); } this._yuk(); }
  _yuk() { this.d?.m?.hareket('dolu', 0.35 + 0.14 * this.kon.filter(k => k.bitti).length); }
  _kulp(k) { return kay(k.x, k.z, k.b, -ITME); }
  hedef(a, i) {
    const k = this._kon(i), d = this.d; if (a.tur === 'cek') return { ...this._kulp(k), r: 0.95 }; if (!k.tut && !k.is) return { ...this._kulp(k), r: 0.95, ad: 'Konteyner', is: false };
    if (a.tur === 'kaldir') { const q = d?.hazir ? kay(d.x, d.z, d.b, -CATAL - ITME) : a; return { x: q.x, z: q.z, r: 1.1 }; } return { ...kay(k.x0, k.z0, k.b0, -ITME * 0.4), r: 1.1 };
  }
  yazi(a, i) { const k = this._kon(i); return k && !k.tut && !k.is && (a.tur === 'kaldir' || a.tur === 'yerine') ? 'Konteyneri arkasından tut' : ''; }
  basla(a, i, y) {
    const k = this._kon(i), d = this.d; if (a.tur === 'cek') return { ...this._kulp(k), bas: k.b };
    if (a.tur === 'kaldir') { if (!d?.hazir || !k.tut) return null; const h = kay(d.x, d.z, d.b, -CATAL); k.tut = false; k.gel = { x: k.x, z: k.z, b: k.b, t: 0, X: h.x, Z: h.z, B: d.b }; k.is = 'catal'; return { ...kay(d.x, d.z, d.b, -4.41, 1.74), bas: d.b - PI / 2 }; }
    if (!k.tut) return null; k.tut = false; k.gel = { x: k.x, z: k.z, b: k.b, t: 0, X: k.x0, Z: k.z0, B: k.b0 }; return { x: y.x, z: y.z, bas: yonu(y, { x: k.x0, z: k.z0 }) };
  }
  agHal() { return this.catal ? 'kaldir' : null; }
  elde(i, calisiyor) { const k = this._kon(i); return k?.tut && !calisiyor ? { e: 'kon', v: k.bitti ? 0 : 1 } : null; }
  yap(a, i, t, u, dt) {
    if (a.tur !== 'kaldir') return; const k = this._kon(i), d = this.d; if (!k.K || !d?.m) return; if (k.gel?.t < 1) return; const q = kaldirma(u), hiz = abs(q.catal - (this.catK ?? 0)) / max(dt, 0.001), sik = abs(q.sikistir - (this.sikK ?? 0)) / max(dt, 0.001); this.catK = q.catal; this.sikK = q.sikistir; this.o.sesi?.suren('hidrolik', hiz > 0.02 ? 0.85 : sik > 0.02 ? 0.55 : 0, q.catal > 0.6 ? 0.94 : 1); this.sesler(u, [[0.07, 'catal'], [0.43, 'kapak', 0.7], [0.45, 'cuval'], [0.5, 'cuval', 0.8], [0.58, 'catalBos'], [0.95, 'hidrolikDur']]); if (!this.catal) { d.m.grup.updateMatrixWorld(true); k.K.koy(CatalIsi.yer(d.m.A)); this.catal = new CatalIsi(d.m.A, k.K); } this.catal.deger(q.catal + 0.008 * q.sars * sin(t * 24)); this.catal.adim(dt); d.m.hareket('sikistir', q.sikistir); if (q.sars && !k.sarsti) { k.sarsti = true; this.o.tik(); }
  }
  bitir(i) {
    const a = this.g.adim[i], k = this._kon(i), d = this.d; if (a.tur === 'kaldir') { this.catal?.deger(0); for (const q of this.catal?.dok || []) q.e?.sil?.(); this.catal?.bitir?.(); this.catal = null; if (d) { const h = kay(d.x, d.z, d.b, -CATAL); Object.assign(k, { x: h.x, z: h.z, b: d.b, gel: null }); d.m?.hareket('sikistir', 0); } k.is = null; k.bitti = true; k.K?.doluluk(0); k.K && (k.K.serbest = false, k.K.kapak(0)); this._yuk(); }
    if (a.tur === 'yerine') { this.o.sesi?.cal('kapak', 0.4, 1.2); Object.assign(k, { x: k.x0, z: k.z0, b: k.b0, gel: null }); this._koy(k); }
  }
  _koy(k) { const y = this.o.zemin(k.x, k.z); k.K?.yerlestir(k.x, y, k.z, -k.b); const q = k.kutu, t = PI - k.b; if (q) { q.x = k.x; q.z = k.z; q.cs = cos(t); q.sn = sin(t); q.y0 = y - 0.3; q.h = k.tut || k.gel ? y - 9 : y + 1.3; } }
  adim(dt, y, i) {
    super.adim(dt, y, i); const k = this._kon(i); if (!k || i > 98) return; if (this.t > 0.2 && !this.yukTamam && this.d?.hazir) { this.yukTamam = true; this._yuk(); if (this.d.m) { this.d.m.ek.tepe = 1; this.d.m.isik({}); } }
    if (k.gel) { const g = k.gel; g.t = min(1, g.t + dt / 0.55); const u = yum(g.t); k.x = g.x + (g.X - g.x) * u; k.z = g.z + (g.Z - g.z) * u; k.b = g.b + sar(g.B - g.b) * u; if (!this.catal) this._koy(k); }
    const tur = this.g.adim[i].tur, bin = !!this.o.binek(); if (k.tut && (bin || !y)) { k.tut = false; this._koy(k); } if (!k.tut && !k.gel && !bin && y && (tur === 'kaldir' || tur === 'yerine')) { const q = this._kulp(k); if (hypot(q.x - y.x, q.z - y.z) < 0.85 || hypot(k.x - y.x, k.z - y.z) < 1.05) { k.tut = true; this.o.tik(); this._koy(k); } }
  }
  ciz(y, E, ben, zaman, kam, dt = 0.016) { const k = this.sira === undefined ? null : this._kon(this.sira); if (!k?.tut || !ben?.P) return; const P = ben.P, q = kay(P.x, P.z, P.bas, ITME), yol = hypot(q.x - k.x, q.z - k.z), v = min(yol / max(dt, 0.004), 3); this.o.sesi?.suren('teker', v > 0.15 ? 0.25 + v * 0.3 : 0, 0.75 + v * 0.16); k.x = q.x; k.z = q.z; k.b = P.bas; k.yol = (k.yol || 0) + min(yol, 0.5); this._koy(k); k.K?.tekerlek(k.yol, [0, 0, 0, 0]); }
}

// ---------------------------------------------------------------- yol tamiri
const DUBA = [[-1.7, 1.55], [2.1, 1.55], [2.1, -1.05], [-1.7, -1.05]], KUREK_AT = [1.42, 1.42 + KUREK_SN, 1.42 + 2 * KUREK_SN];   // dubalar: çukura göre [ileri, sağa]; küreğin çukura boşaldığı anlar (sn)
export class YolSahne extends AracliSahne {
  constructor(o, g) { super(o, g); this.cukur = []; g.adim.forEach((a, i) => { if (a.tur !== 'duba') return; const n = this.cukur.length; this.cukur.push({ i, x: a.x, z: a.z, b: a.b, sil: g.adim[i + 3].tur === 'silindir', duba: 0, temiz: 0, dok: 0, sik: 0, yig: 1, d: DUBA.map(([u, v]) => ({ ...kay(a.x, a.z, a.b, u, v), u, v })), n }); }); this.tut = new Tutme({ sayi: 14, en: 0.42, boy: 0.8 }); this.ekle(this.tut.ag); this.esyalar(this.cukur[0].x, this.cukur[0].z, 12).catch(() => {}); }
  _c(i) { return this.cukur.find(c => i >= c.i - 1 && i <= c.i + 4) || null; }
  gec(i) {
    for (const c of this.cukur) { const k = i - c.i; if (k > 0) c.duba = k > 4 ? 0 : 4; if (k > 1) c.temiz = 1; if (k > 2) { c.dok = 3; c.yig = 0; } if (k > 3) c.sik = 1; if (k > 4) c.bitti = true; if (c.al) this._isle(c); }
    const c = this._c(i); if (c?.sil && !this.silGel) { this.silGel = true; const q = kay(c.x, c.z, c.b, 6.2, -0.1); this.T.kur('silindir', { x: q.x, z: q.z, b: c.b + PI }, this.g.no); }
  }
  /** Alanı kayıtlı hâline getirir: dökülen kürek, sıkışma */
  _isle(c) { const A = c.al; if (c.temiz >= 1) A.toz.fill(0); if (c.dok >= 3) this._doldur(c, 1); if (c.sik) this._sik(c, 1); A._yuz(); A.surum++; }
  _doldur(c) { const A = c.al; for (let q = 0; q < A.k.length; q++) if (A.ic[q]) { const e = -A.h0[q] * (1 + 0.12 * rast(q)); if (A.k[q] < e) A.k[q] = e; A.T[q] = SICAK; } A._yuz(); A.surum++; }
  /** Sıkışma u (0…1): kabarık asfalt yol yüzüne iner */
  _sik(c, u) { const A = c.al, s = c.s0 ||= Float32Array.from(A.s), k = c.k0 ||= Float32Array.from(A.k); for (let q = 0; q < A.k.length; q++) { if (k[q] < 1e-5) continue; const hed = A.ic[q] ? -A.h0[q] + 0.002 : 0; A.s[q] = s[q] + (1 - s[q]) * u; A.k[q] = k[q] + (hed - k[q]) * u; } A._yuz(); A.surum++; }
  _kur(c) { c.al = new AsfaltAlan(); c.Y = new YamaYuzey({ alan: c.al, yer: [c.x, c.z], yon: c.b, zemin: this.o.zemin }); c.Y.grup.traverse(o => { if (o.material?.isMeshStandardMaterial) geceIsi(o.material); }); this.ekle(c.Y.grup); this._isle(c); }
  _yer(c, tur) { const w = c.b - PI / 2, g = { temizle: 0.98, asfalt: 1.14, tokmak: 0.66 }[tur], yan = tur === 'asfalt' ? 0.28 : tur === 'temizle' ? 0.08 : 0; return { ...kay(c.x, c.z, w, -g, yan), bas: w }; }
  hedef(a, i) { const c = this._c(i); if (a.tur === 'duba' || a.tur === 'topla') { const n = a.tur === 'duba' ? c.duba : c.duba - 1, d = c.d[kir(n, 0, 3)]; return { ...kay(c.x, c.z, c.b, d.u + (d.u > 0 ? 0.35 : -0.35), d.v + (d.v > 0 ? 0.4 : -0.4)), r: 0.95 }; } const q = this._yer(c, a.tur); return { x: q.x, z: q.z, r: 0.95 }; }
  aracHedef(a, i) { if (a.tur === 'silindir' && this.surus(a)) return { x: a.x, z: a.z, r: 0.95, gizli: this.silB < 2.4 }; return super.aracHedef(a, i); }
  sn(a) { return a.tur === 'duba' || a.tur === 'topla' ? 0.85 : ADIM[a.tur].sn; }
  basla(a, i) { const c = this._c(i); if (a.tur === 'duba' || a.tur === 'topla') { const h = this.hedef(a, i), n = a.tur === 'duba' ? c.duba : c.duba - 1; return { x: h.x, z: h.z, bas: yonu(h, c.d[kir(n, 0, 3)]) }; } return this._yer(c, a.tur); }
  elde(i, calisiyor, t) { const a = this.g.adim[i], c = this._c(i); if (!a || !c) return null; if (a.tur === 'duba') return { e: 'koni', v: (4 - c.duba - (calisiyor && t > 0.45 ? 1 : 0)) / 4 }; if (a.tur === 'topla') return c.duba < 4 || calisiyor && t > 0.45 ? { e: 'koni', v: (4 - c.duba + (calisiyor && t > 0.45 ? 1 : 0)) / 4 } : null; const e = { temizle: 'supurge', asfalt: 'kurek', tokmak: 'tokmak' }[a.tur]; return e ? { e } : null; }
  yap(a, i, t, u, dt) {
    const c = this._c(i), A = c.al; if (a.tur === 'duba') { c.el = t > 0.45; this.sesler(t, [[0.45, 'koni']]); return; } if (a.tur === 'topla') { c.el = t > 0.45; this.sesler(t, [[0.45, 'koni', 0.45, 1.3]]); return; } this.sesler(t, a.tur === 'temizle' ? [[0.02, 'supur'], [SUPUR_SN, 'supur', 0.9], [2 * SUPUR_SN, 'supur']] : a.tur === 'asfalt' ? KUREK_AT.flatMap(k => [[k - 0.97, 'sapla'], [k, 'asfalt']]) : []); if (!A) return;
    if (a.tur === 'temizle') { const s = t % SUPUR_SN / SUPUR_SN; if (s < 0.6) { const h = c.h0t ||= Float32Array.from(A.toz); for (let q = 0; q < h.length; q++) A.toz[q] = h[q] * max(0, 1 - 1.15 * u); A.surum++; } }
    if (a.tur === 'asfalt') { while (c.dok < 3 && t > KUREK_AT[c.dok]) { const n = c.dok++, [p, q] = [[-0.3, -0.06], [0.3, 0.05], [0.02, 0]][n]; A.dok(p, q, A.hacim * (1 + KABAR) * 0.36, { r: 0.24, yu: 0.02, yv: -0.12 }); c.yig = 1 - c.dok * 0.27; this.o.tik(); } A.yigil(dt); if (c.dok >= 3 && t > KUREK_AT[2] + 0.35) { const h = c.d0 ||= Float32Array.from(A.k), v = yum((t - KUREK_AT[2] - 0.35) / 0.5); for (let q = 0; q < h.length; q++) if (A.ic[q]) { A.k[q] = h[q] + max(0, -A.h0[q] * 1.05 - h[q]) * v; A.T[q] = SICAK; } A._yuz(); A.surum++; } }
    if (a.tur === 'tokmak') { const n = floor(t / TOKMAK_SN + 0.28); if (n !== c.vur) { if (n > (c.vur ?? 0)) this.o.sesi?.cal('tokmak', 1, 1 - 0.12 * u); c.vur = n; this._sik(c, yum(u)); } }
  }
  parcaBitti(a, i) { const c = this._c(i); c.el = false; if (a.tur === 'duba') { c.duba++; return c.duba >= 4; } if (a.tur === 'topla') { c.duba--; return c.duba <= 0; } return true; }
  dugme(a, i) { const c = this._c(i); return a.tur === 'duba' ? `Basılı tut, duba koy ${c.duba + 1}/4` : a.tur === 'topla' ? `Basılı tut, duba topla ${5 - c.duba}/4` : ''; }
  bitir(i) { const a = this.g.adim[i], c = this._c(i); if (!c) return; if (a.tur === 'temizle') { c.temiz = 1; c.al?.toz.fill(0); } if (a.tur === 'asfalt' && c.al) { c.dok = 3; c.yig = 0; this._doldur(c); } if ((a.tur === 'tokmak' || a.tur === 'silindir') && c.al) { c.sik = 1; this._sik(c, 1); } if (c.al) c.al.surum++; }
  // silindir: iki tamburun yama üstünde aldığı yol
  s_silindir(dt, a, b, i) { const c = this._c(i); let v = 0; this.silB = hypot(b.x - c.x, b.z - c.z); for (const t of [b.s.on(), b.s.arka()]) { const [p, q] = yerel(c, t.x, t.z); if (abs(p) < 0.75 && abs(q) < 0.55) v += abs(b.s.hiz) * dt; } this.bas_ = min(8, (this.bas_ || 0) + v); if (v && c.al) this._sik(c, yum(this.bas_ / 8)); return this.bas_ >= 8; }
  oran(i) { return this.g.adim[i]?.tur === 'silindir' && this.surus(this.g.adim[i]) ? (this.bas_ || 0) / 8 : -1; }
  yazi(a) { return a.tur === 'silindir' ? 'Yamanın üstünden ileri geri geç' : ''; }
  adim(dt, y, i) {
    super.adim(dt, y, i); for (const c of this.cukur) if (!c.al && y && hypot(c.x - y.x, c.z - y.z) < 170) { this._kur(c); break; } for (const c of this.cukur) if (c.al) { c.Y.grup.visible = !y || hypot(c.x - y.x, c.z - y.z) < 180; if (c.Y.grup.visible) c.Y.adim(dt); }
    if (this.d?.m && !this.isik_) { this.isik_ = true; this.d.m.ek.tepe = 1; this.d.m.isik({}); } const c = this._c(i), sil = this.T.surus('silindir'), O = this.o.sesi; if (sil) O?.suren('silindir', 0.4 + 0.5 * min(1, abs(sil.s.hiz)), 0.92 + 0.1 * min(1, abs(sil.s.hiz))); if (c && y && !c.sik && !c.bitti && i < 99) { const u = hypot(c.x - y.x, c.z - y.z); if (u < 9) O?.suren('cizirti', (1 - u / 9) * (c.dok ? 0.9 : 0.45)); } this.tut.adim(dt, o => { if (!c || c.dok < 1 && c.yig < 0.5 || i > 98) return false; const q = c.dok ? kay(c.x, c.z, c.b, (rast(this.t * 7) - 0.5) * 0.9, (rast(this.t * 13) - 0.5) * 0.6) : this._yigin(c); o.x = q.x; o.z = q.z; o.y = this.o.zemin(q.x, q.z) + 0.05; o.g = c.sik ? 0.3 : 0.7; return true; });
  }
  _yigin(c) { return kay(c.x, c.z, c.b, 1.16, 0.1); }
  ciz(y, E, ben) {
    const Z = this.o.zemin, a = this.g.adim[this.o.is.i], sil = this.T.surus('silindir'); this.kisiler.length = 0; if (sil && this.o.k.p?.gorunum) this.kisiler.push(silindirci(sil.m, this.o.k.p.gorunum, this.t)); for (const c of this.cukur) { if (y && hypot(c.x - y.x, c.z - y.z) > 120) continue; const n = c.duba + (c.el ? a?.tur === 'topla' ? -1 : 1 : 0); for (let k = 0; k < min(4, n); k++) { const d = c.d[k]; E.koy(E.al('koni', c.n * 4 + k), d.x, Z(d.x, d.z), d.z, k); }
      if (c.yig > 0.02 && !c.bitti && this.kit) { const q = this._yigin(c), o = 0.4 * Math.cbrt(c.yig); c.e ||= this.kit.ekle('asfalt', { yer: [q.x, Z(q.x, q.z), q.z], olcek: o }); if (c.eo !== o) { c.eo = o; c.e.yerlestir(q.x, Z(q.x, q.z), q.z, 1.1, o); } } else if (c.e) { c.e.sil(); c.e = null; } }
    if (ben?.e === 'kurek' && ben.P.ad === 'isKurek' && kurekDolu(ben.P.faz) && ben.uc) { const q = E.dunya(ben.P, [ben.uc[0], ben.uc[1] + 0.05, ben.uc[2] - 0.12]); E.koy(E.al('lokma', 0), q[0], q[1], q[2], ben.P.bas); }
  }
  boz() { super.boz(); this.T.kaldir('silindir'); this.tut.boz(); for (const c of this.cukur) c.Y?.boz(); }
}

// ---------------------------------------------------------------- kış bakımı: buzlu yere tuz
const TANE = 220, DILIM = 9, BUZ_L = 4.6, BUZ_W = 2.1;
let benek = null; const tuzDoku = () => benek ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 2600; i++) { const r = 0.5 + rast(i) * 1.1; g.fillStyle = `rgba(${225 + rast(i + 9) * 25},${228 + rast(i + 5) * 22},${230 + rast(i + 3) * 20},${0.5 + 0.5 * rast(i + 77)})`; g.fillRect(rast(i * 3 + 1) * 256, rast(i * 5 + 2) * 256, r, r); } const d = new THREE.CanvasTexture(c); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d; })();
/** Yola yatan düzensiz buz tabakası: kenara doğru incelir; tuzlanan dilimi erir, üstünde tuz taneleri kalır */
class Buz {
  constructor(a, no, zemin) {
    this.a = a; this.dil = new Float32Array(DILIM); const N = 26, M = 13, P = [], K = [], U = [], I = [], y0 = zemin(a.x, a.z); this.u = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { const u = (j / N * 2 - 1) * BUZ_L, v = (i / M * 2 - 1) * BUZ_W, q = kay(a.x, a.z, a.b, u, v), n = rast(no * 31 + floor(j / 2) * 7 + floor(i / 2) * 3), k = hypot(u / BUZ_L, v / BUZ_W) + (sin(u * 2.3 + no) + sin(v * 3.1 + no * 2)) * 0.09 + (n - 0.5) * 0.12; P.push(q.x - a.x, zemin(q.x, q.z) - y0 + 0.018, q.z - a.z); K.push(0.62 + 0.12 * n, 0.72 + 0.1 * n, 0.8 + 0.08 * n, kir((0.98 - k) * 4)); U.push(u * 0.9, v * 0.9); this.u.push(u); if (j < N && i < M) { const s = j * (M + 1) + i; I.push(s, s + 1, s + M + 2, s, s + M + 2, s + M + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const ort = { vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }; this.ilk = Float32Array.from(K);
    const t = g.clone(); t.attributes.color.array.fill(1); for (let i = 3; i < K.length; i += 4) t.attributes.color.array[i] = 0; this.buz = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ ...ort, roughness: 0.08, metalness: 0, opacity: 0.8 })); this.tuz = new THREE.Mesh(t, new THREE.MeshStandardMaterial({ ...ort, map: tuzDoku(), roughness: 0.9 })); this.buz.receiveShadow = this.tuz.receiveShadow = true; this.buz.renderOrder = 3; this.tuz.renderOrder = 4; this.grup = new THREE.Group(); this.grup.add(this.buz, this.tuz); this.grup.position.set(a.x, y0, a.z);
  }
  get oran() { return this.dil.reduce((t, v) => t + (v > 0 ? 1 : 0), 0) / DILIM; }
  hepsi() { this.dil.fill(1); this.adim(9); }
  adim(dt) { let d = false; for (let i = 0; i < DILIM; i++) if (this.dil[i] > 0 && this.dil[i] < 1) { this.dil[i] = min(1, this.dil[i] + dt * 0.32); d = true; } else if (this.dil[i] >= 1 && !this.son?.[i]) d = true; if (!d) return; this.son = Array.from(this.dil, v => v >= 1); const b = this.buz.geometry.attributes.color, t = this.tuz.geometry.attributes.color; for (let i = 0; i < this.u.length; i++) { const f = kir((this.u[i] / BUZ_L + 1) / 2 * DILIM - 0.5, 0, DILIM - 1), k = floor(f), v = this.dil[k] + (this.dil[min(DILIM - 1, k + 1)] - this.dil[k]) * (f - k), a = this.ilk[i * 4 + 3]; b.array[i * 4 + 3] = a * (1 - 0.86 * yum(v)); for (let c = 0; c < 3; c++) b.array[i * 4 + c] = this.ilk[i * 4 + c] * (1 - 0.75 * yum(v)); t.array[i * 4 + 3] = min(1, a * 1.4) * min(1, v * 5) * (1 - 0.35 * v); } b.needsUpdate = t.needsUpdate = true; }
  boz() { this.grup.removeFromParent(); for (const m of [this.buz, this.tuz]) { m.geometry.dispose(); m.material.dispose(); } }
}
export class KarSahne extends AracliSahne {
  constructor(o, g) {
    super(o, g); this.buz = []; this.acik = false; this.serp = 0; const P = new Float32Array(TANE * 3).fill(-9999); this.tane = { P, V: new Float32Array(TANE * 3), t: new Float32Array(TANE), i: 0, art: 0 }; const q = this.nok = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3)), new THREE.PointsMaterial({ color: '#e4e7e6', size: 0.045, sizeAttenuation: true })); q.frustumCulled = false; q.visible = false; this.ekle(q);
  }
  gec(i) { this.g.adim.forEach((a, j) => { if (a.tur === 'buz' && j < i && this.buz[j]) { if (this.buz[j].oran < 1) this.buz[j].hepsi(); } }); this.uyari = 0; }
  aracDugme(a) { return a.tur === 'buz' && this.surus(a) ? this.acik ? 'Tuzu kapat' : 'Tuzu aç' : ''; }
  aracYap(a) { if (!this.aracDugme(a)) return false; this.acik = !this.acik; this.o.tik(); return true; }
  agHal() { return this.acik ? 'serp' : null; }
  yazi(a) { return a.tur === 'buz' ? this.acik ? 'Buzlu yerin üstünden yavaş geç' : 'Buzlu yere yaklaş, tuzu aç' : ''; }
  s_buz(dt, a, b, i) {
    const B = this.buz[i]; if (!B) return false; const [u] = yerel(a, b.x, b.z), D = kay(b.x, b.z, b.bas, -3.56), [p, q] = yerel(a, D.x, D.z), hizli = b.surat > 8.6; this.not = abs(u) < 16 && hizli ? 'Yavaşla, tuz savruluyor' : ''; if (this.acik && !hizli && abs(q) < 2.7 && abs(p) < BUZ_L + 0.4 && b.surat > 0.3) { const k = floor((p / BUZ_L + 1) / 2 * DILIM); for (const j of [k - 1, k, k + 1]) if (j >= 0 && j < DILIM && !(B.dil[j] > 0)) B.dil[j] = 0.01; }
    if (B.oran > 0.75) return true; if (p > BUZ_L + 3 && p < 40 && abs(q) < 12) { this.not = 'Buz kaldı, geri gel'; if (!this.uyari) { this.uyari = 1; this.o.mesaj(this.acik ? 'Hızlı geçtin, buz kaldı' : 'Tuz kapalıydı, buz kaldı', 2.5); } } return false;
  }
  adim(dt, y, i) {
    super.adim(dt, y, i); this.g.adim.forEach((a, j) => { if (a.tur !== 'buz') return; let B = this.buz[j]; if (!B && y && hypot(a.x - y.x, a.z - y.z) < 220) { B = this.buz[j] = new Buz(a, this.g.no % 50 + j, this.o.zemin); this.ekle(B.grup); if (j < i) B.hepsi(); } if (B) { B.grup.visible = !y || hypot(a.x - y.x, a.z - y.z) < 260; B.adim(dt); } });
    const d = this.d, b = this.T.surus('kar'); if (!b) this.acik = false; if (!d?.m) return; if (!this.isik_) { this.isik_ = true; d.m.ek.tepe = 1; d.m.isik({}); } this.serp += ((this.acik ? 1 : 0) - this.serp) * min(1, dt * 4); if (b && this.serp > 0.03) this.o.sesi?.suren('tuz', this.serp); d.m.hareket('serp', this.serp); const n = this.g.adim.length; d.m.hareket('tuz', kir(0.9 - 0.75 * min(i, n) / n)); if (!b) d.m.adim(dt);
    // savrulan taneler: diskten yelpaze gibi, yere düşünce durur
    const S = this.tane, x = b ? b.x : d.x, z = b ? b.z : d.z, bas = b ? b.bas : d.b; this.nok.visible = this.serp > 0.05 || S.canli > 0; S.canli = 0; if (!this.nok.visible) return; const G = this.nok; G.position.set(0, 0, 0); if (!this.orta || hypot(this.orta.x - x, this.orta.z - z) > 60) { const o = this.orta, yo = this.o.zemin(x, z); if (o) for (let k = 0; k < TANE; k++) { S.P[k * 3] += o.x - x; S.P[k * 3 + 1] += o.y - yo; S.P[k * 3 + 2] += o.z - z; } this.orta = { x, z, y: yo }; } const O = this.orta; G.position.set(O.x, O.y, O.z);
    S.art += this.serp * dt * 150; const c = kay(x, z, bas, -3.56), yer = this.o.zemin(c.x, c.z); while (S.art >= 1) { S.art--; const k = S.i++ % TANE, w = bas + PI + (rast(S.i) - 0.5) * 2.5, h = 1.6 + rast(S.i * 3) * 2.6, iv = b ? b.surat * 0.6 : 0; S.P.set([c.x - O.x, yer + 0.5 - O.y, c.z - O.z], k * 3); S.V.set([sin(w) * h + sin(bas) * iv, 0.5 + rast(S.i * 5) * 0.7, -cos(w) * h - cos(bas) * iv], k * 3); S.t[k] = 0.9; }
    for (let k = 0; k < TANE; k++) if (S.t[k] > 0) { S.canli++; S.t[k] -= dt; const j = k * 3; S.V[j + 1] -= 9.8 * dt; for (let e = 0; e < 3; e++) S.P[j + e] += S.V[j + e] * dt; if (S.P[j + 1] < yer - O.y + 0.02) { S.P[j + 1] = yer - O.y + 0.02; S.V[j] = S.V[j + 1] = S.V[j + 2] = 0; } if (S.t[k] <= 0) S.P[j + 1] = -9999; } G.geometry.attributes.position.needsUpdate = true;
  }
  boz() { super.boz(); for (const B of this.buz) B?.boz(); this.nok.removeFromParent(); this.nok.geometry.dispose(); this.nok.material.dispose(); }
}

// ---------------------------------------------------------------- sürüş sınavı: dubalar arasından geçiş, park
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), M = new THREE.Matrix4(), BIR = new THREE.Vector3(1, 1, 1);
export class SinavSahne extends AracliSahne {
  constructor(o, g) {
    super(o, g); const W = isOlcu(this.ad).W, L = isOlcu(this.ad).L / 2; this.duba = []; this.hata = 0; const ek = (a, u, v) => this.duba.push({ ...kay(a.x, a.z, a.b, u, v), b: a.b, d: 0, w: 0, i: this.duba.length }); this.W = W + 0.62;
    g.adim.forEach(a => { if (a.tur === 'gecit') for (const s of [-1, 1]) { ek(a, 0, s * this.W); ek(a, 1.6, s * this.W); } if (a.tur === 'park' || a.tur === 'geri') { for (const s of a.tur === 'geri' ? [-1, 1] : [1]) for (const u of [-L, 0, L]) ek(a, u, s * (W + 0.75)); } });
  }
  hedef(a) { return { x: a.x, z: a.z, r: 1.2 }; }
  yazi(a) { return `${ADIM[a.tur].ust}. Devrilen ${this.hata}/${SINAV_HATA}`; }
  s_gecit(dt, a, b) { const [u, v] = yerel(a, b.x, b.z), gecti = this.once !== undefined && this.onceA === a && this.once < 0 && u >= 0; this.once = u; this.onceA = a; if (gecti && abs(v) < 1.6) return true; if (u > 2 && u < 30 && !(gecti && abs(v) < 1.6)) this.not = 'Kapıyı kaçırdın, geri gel'; else this.not = ''; return false; }
  adim(dt, y, i) {
    super.adim(dt, y, i); const b = this.T.surus(this.ad); if (b && i < 99) { const T = isOlcu(this.ad), s = sin(b.bas), c = cos(b.bas); for (const q of this.duba) { if (q.d) continue; const a = q.x - b.x, e = q.z - b.z, u = a * s - e * c, v = a * c + e * s; if (abs(u) > T.L / 2 + 0.12 || abs(v) > T.W + 0.12) continue; q.d = 0.001; q.yon = b.bas + (b.a?.hiz < 0 || b.gosterge?.vites === 'R' ? PI : 0) + (v > 0 ? 0.5 : -0.5); q.hiz = min(5, 1 + b.surat); this.hata++; this.T.A.cal?.('carpma', 0.25); this.o.sesi?.cal('koni', 1.2); if (this.hata > SINAV_HATA && !this.kaldi) { this.kaldi = true; this.o.mesaj('Üçten çok duba devrildi, bu sefer olmadı. Sınava parasız yeniden girebilirsin.', 5); this.o.k.iste('birak').catch(() => { this.kaldi = false; this.hata = 0; }); } } }
    for (const q of this.duba) if (q.d && q.d < 1) { q.d = min(1, q.d + dt * 2.2); const h = q.hiz * (1 - q.d) * dt; q.x += sin(q.yon) * h; q.z -= cos(q.yon) * h; q.w += h * 3; }
  }
  ciz(y, E) { let n = this.ag; if (!n) { const k = E.al('koni', 'asil'); k.visible = false; this.ags = k.children.filter(c => c.isMesh); const l = k.isMesh ? [k] : this.ags; n = this.ag = l.map(m => { const I = new THREE.InstancedMesh(m.geometry, m.material, this.duba.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; this.ekle(I); return I; }); } this.duba.forEach((q, i) => { if (q.d >= 1 && q.son || !q.d && q.kondu) return; const y0 = this.o.zemin(q.x, q.z), e = yum(q.d) * 1.45; EU.set(-e, q.d ? -q.yon : -q.b, q.w, 'YXZ'); M.compose(V.set(q.x, y0 + 0.17 * yum(q.d), q.z), Q.setFromEuler(EU), BIR); for (const I of n) { I.setMatrixAt(i, M); I.instanceMatrix.needsUpdate = true; } q.kondu = true; q.son = q.d >= 1; }); }
  boz() { super.boz(); for (const I of this.ag || []) { I.removeFromParent(); I.dispose(); } }
}

const SAHNE = { copcu: CopSahne, yol: YolSahne, kar: KarSahne, sinavIs: SinavSahne, sinavUzman: SinavSahne };
/** Meslek adına göre sahne sınıfı; otobüs ve ambulans kendi dosyalarını ister */
export async function sahneSinifi(ad) { if (SAHNE[ad]) return SAHNE[ad]; if (ad === 'otobus') return (await import('./is-otobus.js')).OtobusSahne; if (ad === 'ambulans') return (await import('./is-ambulans.js')).AmbulansSahne; throw new Error('sahne yok: ' + ad); }
