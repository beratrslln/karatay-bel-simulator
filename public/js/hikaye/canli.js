// Canlı Karatay'ın aklı: gerçek yol ağı, altı iş aracı, şehirde doğan işler, karın ve devrilen ağacın kapattığı yollar, araçların sırası.
// DOM ve three bilmez; ekranı canli-ekran.js, sokaktaki karşılığı canli-sokak.js çizer. Testler doğrudan çağırır.
//
// Zaman saniye, uzaklık metredir ve gerçektir: haritada yürüyen ışık, sokakta yanından geçen araçla aynı yerdedir.
import { kaydir, yuvarla } from './yuzey/serit.js';

const SINIF = [0, 0, 1, 2, 3, 4, 1, 3, -1, -1, -1], HIZ = [16, 15, 13, 10], TERS = 1.6, KAR_PAY = 0.5, sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Haritanın kapsadığı yer: Mevlana Meydanı ve çevresindeki mahalleler */
export const BOLGE = [-520, -640, 1420, 900], ORTA = [540, 150];
/** Altı araç: hangi işe gider */
export const ARAC = { cop: { ad: 'Çöp', is: ['dolu'] }, kar: { ad: 'Kar', is: ['kar'] }, tanker: { ad: 'Su', is: ['mazgal'] }, kamyonet: { ad: 'Tamir', is: ['cukur'] }, sepet: { ad: 'Sepet', is: ['lamba'] }, vinc: { ad: 'Vinç', is: ['agac'] } }, SIRA = Object.keys(ARAC);
/** İşler: kim gider, başında kaç saniye durur, yolu keser mi */
export const IS = { dolu: { ad: 'Dolu konteyner', arac: 'cop', calis: 13 }, kar: { ad: 'Kapalı yol', arac: 'kar', calis: 3 }, mazgal: { ad: 'Tıkalı mazgal', arac: 'tanker', calis: 15 }, cukur: { ad: 'Açılan çukur', arac: 'kamyonet', calis: 15 }, lamba: { ad: 'Sönük lamba', arac: 'sepet', calis: 14 }, agac: { ad: 'Devrik ağaç', arac: 'vinc', calis: 17, keser: true } };

/** Kavşaklardan bölünmüş gerçek yollar. Y: paketAc(yol.bin) */
export class YolAgi {
  constructor(Y, [x0, z0, x1, z1] = BOLGE) {
    const say = new Map(), P = [], an = (x, z) => (x + 1048576) * 2097152 + z + 1048576; this.bolge = [x0, z0, x1, z1];
    for (let i = 0; i < Y.sinif.length; i++) { const s = SINIF[Y.sinif[i]] ?? -1; if (s < 0 || s > 3) continue; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1], p = []; const son = () => { if (p.length > 1) { P.push({ s, gen: Math.max(3.2, Y.gen[i] / 4), tek: !!(Y.bayrak[i] & 1), p }); for (const q of p) { const k = an(...q); say.set(k, (say.get(k) || 0) + 1); } } p = []; }; for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; if (x > x0 * 10 && x < x1 * 10 && z > z0 * 10 && z < z1 * 10) p.push([x, z]); else son(); } son(); }
    const D = new Map(), dugum = (x, z) => { const k = an(x, z); let d = D.get(k); if (!d) D.set(k, d = { x: x / 10, z: z / 10, k: [], kume: -1 }); return d; }; this.k = [];
    for (const { s, gen, tek, p } of P) for (let i = 1, a = 0; i < p.length; i++) { if (i < p.length - 1 && say.get(an(...p[i])) < 2) continue; const n = new Float32Array((i - a + 1) * 2), L = new Float32Array(i - a + 1); for (let j = a; j <= i; j++) { n[(j - a) * 2] = p[j][0] / 10; n[(j - a) * 2 + 1] = p[j][1] / 10; if (j > a) L[j - a] = L[j - a - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]) / 10; } const boy = L.at(-1); if (boy > 0.3) this.k.push({ s, gen, tek, n, L, boy, a: dugum(...p[a]), b: dugum(...p[i]), kar: 0, engel: [] }); a = i; }
    // ana ağa bağlı olmayan parçalar atılır: araç oraya gidemez
    for (const e of this.k) { e.a.k.push(e); e.b.k.push(e); } let en = null; for (const d of D.values()) { if (d.kume >= 0) continue; const y = [d], u = []; d.kume = 1; while (y.length) { const q = y.pop(); u.push(q); for (const e of q.k) for (const r of [e.a, e.b]) if (r.kume < 0) { r.kume = 1; y.push(r); } } if (!en || u.length > en.length) en = u; } const I = new Set(en); this.k = this.k.filter(e => I.has(e.a)); this.d = en; this.d.forEach((d, i) => { d.no = i; }); this.k.forEach((e, i) => { e.no = i; });
  }
  /** Yolun s metresindeki nokta ve ileri yönü */
  nokta(e, s, o = {}) { const { n, L } = e; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = L[i] - L[i - 1] || 1, t = sik((s - L[i - 1]) / u); o.x = n[i * 2 - 2] + (n[i * 2] - n[i * 2 - 2]) * t; o.z = n[i * 2 - 1] + (n[i * 2 + 1] - n[i * 2 - 1]) * t; o.bas = Math.atan2(n[i * 2] - n[i * 2 - 2], -(n[i * 2 + 1] - n[i * 2 - 1])); return o; }
  /** En yakın yol: { e, s, u: uzaklık }. en: bakılacak en küçük sınıf (0 ana yol … 3 sokak) */
  yakin(x, z, en = 3) { let r = null, ru = 1e9; for (const e of this.k) { if (e.s > en) continue; const { n, L } = e; for (let i = 1; i < L.length; i++) { const ax = n[i * 2 - 2], az = n[i * 2 - 1], dx = n[i * 2] - ax, dz = n[i * 2 + 1] - az, t = sik(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), u = (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2; if (u < ru) { ru = u; r = { e, s: L[i - 1] + (L[i] - L[i - 1]) * t }; } } } if (r) r.u = Math.sqrt(ru); return r; }
  /** Kar yolu yavaşlatır. Gece çevre trafiğe kapalıdır: tepe lambası yanan araç, yolu çok uzuyorsa ters yönden de gider */
  hiz(e, yon = 1, kureyen = false) { return HIZ[e.s] * (1 - (kureyen ? 0.3 : KAR_PAY + (e.kar > 0.95 ? 0.24 : 0)) * e.kar) / (e.tek && yon < 0 ? TERS : 1); }
  _kesik(e, a, b) { return e.engel.some(s => s > Math.min(a, b) + 0.6 && s < Math.max(a, b) - 0.6); }
  /** A: { e, s, bas? }, B: { e, s }. Dönüş: { l: [[x, z]…], k: [[u sonu, yol, yön]…], boy, sure } ya da null (yol kapalı) */
  yol(A, B, kureyen = false) {
    const mal = (e, a, b) => this._kesik(e, a, b) ? 1e9 : Math.abs(b - a) / this.hiz(e, b >= a ? 1 : -1, kureyen), donus = yon => A.bas === undefined ? 0 : Math.abs(fark(this.nokta(A.e, A.s).bas + (yon < 0 ? Math.PI : 0), A.bas)) > 1.9 ? 14 : 0;
    const n = this.d.length, M = new Float64Array(n).fill(1e9), G = new Array(n), Q = [], koy = (m, i, g) => { if (m >= M[i] || m >= 1e8) return; M[i] = m; G[i] = g; let c = Q.push([m, i]) - 1; while (c) { const p = c - 1 >> 1; if (Q[p][0] <= Q[c][0]) break; [Q[p], Q[c]] = [Q[c], Q[p]]; c = p; } }, al = () => { const t = Q[0], s = Q.pop(); if (Q.length) { Q[0] = s; let c = 0; for (;;) { let k = c * 2 + 1; if (k >= Q.length) break; if (k + 1 < Q.length && Q[k + 1][0] < Q[k][0]) k++; if (Q[c][0] <= Q[k][0]) break; [Q[k], Q[c]] = [Q[c], Q[k]]; c = k; } } return t; };
    koy(mal(A.e, A.s, 0) + donus(-1), A.e.a.no, [A.e, A.s, 0, -1]); koy(mal(A.e, A.s, A.e.boy) + donus(1), A.e.b.no, [A.e, A.s, A.e.boy, -1]); let en = 1e8, son = null; if (A.e === B.e) { const m = mal(A.e, A.s, B.s) + donus(B.s >= A.s ? 1 : -1); if (m < en) { en = m; son = [A.e, A.s, B.s, -1]; } }
    while (Q.length) { const [m, i] = al(); if (m > M[i]) continue; if (m >= en) break; const d = this.d[i]; for (const e of d.k) { const b0 = e.a === d ? 0 : e.boy; if (e === B.e) { const t = m + mal(e, b0, B.s); if (t < en) { en = t; son = [e, b0, B.s, i]; } } const uc = e.a === d ? e.b : e.a; koy(m + mal(e, b0, e.boy - b0), uc.no, [e, b0, e.boy - b0, i]); } }
    if (!son) return null; const S = []; for (let g = son; g; g = g[3] < 0 ? null : G[g[3]]) S.unshift(g);
    // sağ şeritten, köşeleri yumuşatılmış sürüş çizgisi
    const H = [], K = []; let u = 0; for (const [e, a, b] of S) { const pay = e.tek ? Math.min(1.6, e.gen * 0.12) : e.gen * 0.24, ek = s => { const q = this.nokta(e, s), y = H.at(-1); if (!y || Math.hypot(y[0] - q.x, y[1] - q.z) > 0.4) H.push([q.x, q.z, pay]); }; ek(a); const ic = Array.from(e.L).filter(s => s > Math.min(a, b) + 0.2 && s < Math.max(a, b) - 0.2); if (b < a) ic.reverse(); ic.forEach(ek); ek(b); u += Math.abs(b - a); K.push([u, e, b >= a ? 1 : -1]); }
    if (H.length < 2) { const q = this.nokta(A.e, A.s); return { l: [[q.x, q.z], [q.x + Math.sin(q.bas) * 0.05, q.z - Math.cos(q.bas) * 0.05]], k: [[0.05, A.e, 1]], boy: 0.05, sure: 0 }; }
    const l = yuvarla(kaydir(H), 8, 1), boy = (l.length - 1) + Math.hypot(l.at(-1)[0] - H.at(-1)[0], 0) * 0, o = boy / (u || 1); for (const q of K) q[0] *= o; K.at(-1)[0] = boy + 1; return { l, k: K, boy, sure: en };
  }
}

/** Sürüş çizgisinin u metresindeki yer (nokta aralığı 1 m) */
export function cizgide(l, u, o = {}) { const q = sik(u, 0, l.length - 1.0001), i = Math.floor(q), t = q - i, a = l[i], b = l[i + 1]; o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; o.bas = Math.atan2(b[0] - a[0], -(b[1] - a[1])); return o; }

export class Canli {
  /** ag: YolAgi, arac: { cop: [x, z]… } başlangıç yerleri, kar: yollardaki kar 0…1, yagis: saniyede artan kar */
  constructor(ag, { arac = {}, kar = 0, yagis = 0, saat = 20 } = {}) {
    this.ag = ag; this.t = 0; this.saat0 = saat; this.yagis = yagis; this.is = []; this.no = 0; this.olay = []; this.arac = {}; this.tasan = 0; this.biten = 0; for (const e of ag.k) { e.kar = kar * (e.s < 1 ? 0.8 : 1); e.engel = []; }
    SIRA.forEach((tur, i) => { const y = arac[tur] || [ORTA[0] - 260 + i * 70, ORTA[1] + 160]; this.arac[tur] = this._koy({ tur, sira: [], is: null, durum: 'bos', kalan: 0, hiz: 0, u: 0, yol: null }, y); });
  }
  _koy(a, [x, z], bas) { const q = this.ag.yakin(x, z), p = this.ag.nokta(q.e, q.s); a.e = q.e; a.s = q.s; a.bas = bas ?? p.bas; if (bas !== undefined) { a.x = x; a.z = z; return a; } const g = q.e.tek ? 0 : q.e.gen * 0.24; a.x = p.x + Math.cos(p.bas) * g; a.z = p.z + Math.sin(p.bas) * g; return a; }

  /** Yeni iş: { tur, x, z, sure: kaç saniyede taşar, yer: yazılacak ad, el: yalnız elle yapılır }. Dönüş: iş */
  dogur(o) {
    const q = this.ag.yakin(o.x, o.z), i = { sure: 90, yer: '', ...o, no: ++this.no, t0: this.t, durum: 'bekliyor', arac: null, e: q.e, s: q.s }; if (o.x === undefined) throw new Error('işin yeri yok'); this.is.push(i);
    if (i.tur === 'kar') { i.yollar = i.boyu ? this._cevre(q.e, i.boyu) : [q.e]; for (const e of i.yollar) e.kar = 1; } if (IS[i.tur]?.keser) { i.e.engel.push(i.s); this._yenidenYol(); } this.olay.push({ tur: 'dogdu', is: i }); return i;
  }
  /** Bir yolun iki yanına doğru, toplam boyu geçmeyen aynı sınıf yollar (karın kapattığı uzunluk) */
  _cevre(e, boy) { const l = [e]; let u = e.boy; for (let i = 0; i < l.length && u < boy; i++) for (const d of [l[i].a, l[i].b]) for (const q of d.k) if (!l.includes(q) && q.s === e.s && u < boy) { l.push(q); u += q.boy; } return l; }
  bul(no) { return this.is.find(i => i.no === no) || null; }
  get acik() { return this.is.filter(i => i.durum !== 'bitti'); }
  /** İşin ivediliği 0…1; 1: taştı */
  sicak(i) { return i.durum === 'bitti' ? 0 : sik((this.t - i.t0) / i.sure); }
  uygun(tur, i) { return !!i && !i.el && i.durum !== 'bitti' && ARAC[tur].is.includes(i.tur); }

  /** Aracı işe yollar; meşgulse sıraya girer. Dönüş: 'yolda' | 'sirada' | 'kapali' | null (o araç o işe gitmez) */
  yolla(tur, no) {
    const a = this.arac[tur], i = this.bul(no); if (!a || a.kilit || !this.uygun(tur, i) || i.durum === 'calisiyor') return null; if (a.is === no || a.sira.includes(no)) return a.is === no ? 'yolda' : 'sirada';
    if (a.is !== null) { a.sira.push(no); i.arac = tur; if (i.durum === 'bekliyor') i.durum = 'sirada'; return 'sirada'; } return this._cik(a, i) ? 'yolda' : 'kapali';
  }
  /** Sıradan çıkarır ya da yoldaysa durdurur */
  vazgec(no) { const i = this.bul(no); if (!i || !i.arac || i.durum === 'calisiyor') return false; const a = this.arac[i.arac]; a.sira = a.sira.filter(n => n !== no); if (a.is === no) { a.is = null; a.yol = null; a.durum = 'bos'; this._yere(a); this._sonraki(a); } i.arac = null; i.durum = 'bekliyor'; return true; }
  _yere(a) { const q = this.ag.yakin(a.x, a.z); a.e = q.e; a.s = q.s; }
  _cik(a, i) { const y = this._ara(a, i); if (!y) return false; this._bin(a, y); a.is = i.no; a.durum = 'gidiyor'; i.arac = a.tur; i.durum = 'yolda'; this.olay.push({ tur: 'cikti', is: i, arac: a.tur }); return true; }
  /** Aracı yeni yolun başına bağlar: durduğu yerle yol arasındaki fark ilk metrelerde kapanır, araç sıçramaz */
  _bin(a, y) { cizgide(y.l, 0, K1); a.yol = y; a.u = 0; a.kx = a.x - K1.x; a.kz = a.z - K1.z; }
  /** Yolun u metresinde aracın gerçek yeri (_bin farkıyla) */
  yerinde(a, u, o) { cizgide(a.yol.l, u, o); const q = Math.exp(-Math.max(0, u) / 7); o.x += a.kx * q; o.z += a.kz * q; return o; }
  _sonraki(a) { for (let n = 0; n < a.sira.length; n++) { const no = a.sira[n], i = this.bul(no); if (!i || i.durum === 'bitti') { a.sira.splice(n--, 1); continue; } if (this._cik(a, i)) { a.sira.splice(n, 1); return true; } } return false; }
  /** Yol kapanınca ya da açılınca: yoldakiler yeni yol arar, bulamayan bekler */
  _yenidenYol() { for (const a of Object.values(this.arac)) if (a.durum === 'gidiyor') { this._yere(a); const y = this._ara(a, this.bul(a.is)); if (y) { this._bin(a, y); a.kapali = false; } else a.kapali = true; } }
  /** Varmasına kaç saniye var (sıradakiler sayılmaz); yol yoksa null */
  varis(tur, i) { const a = this.arac[tur]; if (!a || !i) return null; if (a.is === i.no && a.yol) return this._kalan(a); const y = this._ara(a, i); return y ? y.sure : null; }
  _ara(a, i) { return this.ag.yol({ e: a.e, s: a.s, bas: a.bas }, i, a.tur === 'kar'); }
  _kalan(a) { let t = 0, u = a.u; for (const [son, e, yon] of a.yol.k) { if (son <= u) continue; t += (Math.min(son, a.yol.boy) - u) / this.ag.hiz(e, yon, a.tur === 'kar'); u = son; } return t; }

  /** İş bitti sayılır (elle yapılanlar için de) */
  bitir(no) { const i = this.bul(no); if (!i || i.durum === 'bitti') return false; const a = i.arac && this.arac[i.arac]; i.durum = 'bitti'; i.bt = this.t; this.biten++; if (a) { a.sira = a.sira.filter(n => n !== no); if (a.is === no) { a.is = null; a.yol = null; a.durum = 'bos'; this._yere(a); } } if (IS[i.tur]?.keser) { i.e.engel = i.e.engel.filter(s => s !== i.s); this._yenidenYol(); } if (i.tur === 'kar') for (const e of i.yollar || [i.e]) e.kar = Math.min(e.kar, 0.06); this.olay.push({ tur: 'bitti', is: i, arac: i.arac }); if (a) this._sonraki(a); return true; }

  adim(dt) {
    this.t += dt; if (this.yagis) for (const e of this.ag.k) if (e.kar < 0.92) e.kar = Math.min(0.92, e.kar + this.yagis * dt * (e.s < 1 ? 0.7 : 1));
    for (const i of this.is) if (i.durum !== 'bitti' && !i.tasti && i.durum !== 'calisiyor' && this.t - i.t0 >= i.sure) { i.tasti = true; this.tasan++; this.olay.push({ tur: 'tasti', is: i }); }
    for (const a of Object.values(this.arac)) {
      if (a.durum === 'calisiyor') { a.hiz = 0; a.kalan -= dt; if (a.kalan <= 0) { const no = a.is; a.durum = 'bos'; this.bitir(no); } continue; } if (a.durum !== 'gidiyor') { a.hiz = 0; if (a.sira.length && (a.bek = (a.bek || 0) + dt) > 1) { a.bek = 0; this._sonraki(a); } continue; } if (a.kapali) { a.hiz = 0; continue; }
      // hız: yolun karı, önündeki dönüş ve durak belirler
      const y = a.yol, kal = y.boy - a.u; let q = 0; while (q < y.k.length - 1 && y.k[q][0] <= a.u) q++; const [, e, yon] = y.k[q], b0 = cizgide(y.l, a.u + 1, K1).bas, b1 = cizgide(y.l, a.u + 9, K2).bas, viraj = Math.abs(fark(b1, b0)), hd = Math.min(this.ag.hiz(e, 1, a.tur === 'kar'), 16 / (1 + viraj * 2.4), Math.sqrt(Math.max(0.09, 2 * 1.7 * kal))); a.hiz += sik(hd - a.hiz, -3.4 * dt, 1.9 * dt); a.u = Math.min(y.boy, a.u + a.hiz * dt); this.yerinde(a, a.u, a); a.e = e; if (a.tur === 'kar') e.kar = Math.max(0.05, e.kar - dt * a.hiz / Math.max(18, e.boy) * 1.25);
      if (y.boy - a.u < 0.25) { const i = this.bul(a.is); a.e = i.e; a.s = i.s; a.hiz = 0; a.durum = 'calisiyor'; a.kalan = a.top = i.calis ?? IS[i.tur].calis; i.durum = 'calisiyor'; this.olay.push({ tur: 'vardi', is: i, arac: a.tur }); }
    }
  }
  /** Olayları alır ve boşaltır */
  olaylar() { const o = this.olay; this.olay = []; return o; }
  /** Yolların açıklığı 0…1 (uzunluğa göre): "yol durumu" */
  get yolAcik() { let a = 0, b = 0; for (const e of this.ag.k) if (e.s < 3) { a += e.boy * (1 - e.kar); b += e.boy; } return b ? a / b : 1; }

  // ---- kayıt ----
  sakla() { return { t: +this.t.toFixed(1), no: this.no, tasan: this.tasan, biten: this.biten, yagis: this.yagis, saat0: this.saat0, kar: this.ag.k.map(e => Math.round(e.kar * 9)).join(''), is: this.is.filter(i => i.durum !== 'bitti').map(({ e, yollar, s, ...i }) => ({ ...i, x: +i.x.toFixed(1), z: +i.z.toFixed(1) })), arac: Object.values(this.arac).map(a => [a.tur, +a.x.toFixed(1), +a.z.toFixed(1), +a.bas.toFixed(2), a.is, a.durum === 'calisiyor' ? +a.kalan.toFixed(1) : -1, a.sira]) }; }
  static yukle(ag, k) {
    const c = new Canli(ag, { yagis: k.yagis, saat: k.saat0 }); Object.assign(c, { t: k.t, tasan: k.tasan, biten: k.biten }); for (const i of k.is) { c.no = i.no - 1; const y = c.dogur(i); Object.assign(y, { t0: i.t0, durum: i.durum === 'sirada' ? 'sirada' : 'bekliyor', arac: i.durum === 'sirada' ? i.arac : null, tasti: i.tasti }); } c.no = k.no; if (k.kar?.length === ag.k.length) ag.k.forEach((e, n) => { e.kar = +k.kar[n] / 9; });
    for (const [tur, x, z, bas, is, kalan, sira] of k.arac) { const a = c.arac[tur]; c._koy(a, [x, z], bas); a.sira = sira.filter(n => c.bul(n)); const i = is === null ? null : c.bul(is); if (i && kalan >= 0) { a.is = i.no; a.durum = 'calisiyor'; a.kalan = kalan; a.top = i.calis ?? IS[i.tur].calis; i.arac = tur; i.durum = 'calisiyor'; } else if (i) c._cik(a, i); } c.olay = []; return c;
  }
}
const K1 = {}, K2 = {};
/** Oyunun saati: gerçek bir dakikada kaç dakika geçtiğini çağıran belirler. 20.75 → "20.45" */
export const saatYaz = s => { s = ((s % 24) + 24) % 24; const d = Math.floor(s), m = Math.floor((s - d) * 60 + 1e-6); return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}`; };
/** Saniyeyi kısa yazar: 75 → "1 dk 15 sn" */
export const sureYaz = s => { s = Math.max(1, Math.round(s)); return s < 60 ? s + ' sn' : Math.floor(s / 60) + ' dk' + (s % 60 >= 10 ? ' ' + Math.round(s % 60 / 5) * 5 + ' sn' : ''); };
