// Yollardaki araçlar, kenara park etmiş arabalar ve tramvaylar.
// Kameranın çevresinde sabit sayıda araç dolaşır: şeridinde gider, öndekine göre yavaşlar, kavşakta kavis çizerek başka yola döner. Uzaklaşan araç yakındaki bir yola taşınır.
import { rastgele } from './ortak.js'; import { evren } from './atmosfer.js'; import { aracKur, BICIM, hizKodu, GOLGE_UZ2 } from './arac.js'; import { Tramvaylar } from './tramvay.js'; import { Otobusler, yanyana } from './otobus.js'; import { durakOnu } from './otobus-durak.js';
import * as THREE from 'three';
const KARE = 400, ORNEK = 100, GIR = 9, PARK_R = 420, SABIT_R = 480, PARK_BOY = 5.9;
// yoldaki arabaların çoğu beyaz ve gri tonlarında (tahmini dağılım)
const RENK = [[240, 240, 238], [240, 240, 238], [238, 238, 235], [240, 240, 238], [236, 236, 233], [240, 240, 238], [234, 235, 234], [206, 208, 211], [206, 208, 211], [190, 192, 195], [150, 154, 159], [122, 126, 131], [92, 96, 101], [62, 65, 70], [34, 35, 38], [28, 29, 32], [128, 24, 24], [34, 54, 92], [168, 158, 140], [38, 60, 54]];
const BEYAZ = [240, 241, 238], TURKUAZ = [26, 158, 156], SARI = [240, 186, 22], KIRMIZI = [176, 24, 26];
const AGIR = [1760, 1560, 1240, 460, 200];                                                                   // araç cinsi payı: sedan, hatchback, hafif ticari, dolmuş, otobüs
const an = (x, z) => Math.round(x * 4) * 1048576 + Math.round(z * 4), kars = (a, b) => { let h = Math.imul(a + 1, 0x9E3779B1) ^ Math.imul(b + 7, 0x85EBCA6B); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };

/** Aracın u metre önündeki, v metre yanındaki lambası ışık noktası dizisine yazılır */
const lamba = (w, i, a, u, v, y, r, g, m, boy) => { const q = i * 8; w[q] = a.x + a.dx * u - a.dz * v; w[q + 1] = a.y + y; w[q + 2] = a.z + a.dz * u + a.dx * v; w[q + 3] = r; w[q + 4] = g; w[q + 5] = m; w[q + 6] = boy; w[q + 7] = 0; };
// Trafik yalnız çarşıda akar: Alaeddin'den Mevlana'ya uzanan doğrunun iki yanı (Zafer, Hükümet Meydanı, Kapu Camii, Karatay Belediyesi içinde kalır)
/** Kaldırımlarında insanların gezdiği yerler: çarşı, Bosna Hersek'te Osmanlı Caddesi çevresi, Selçuk Üniversitesi kampüsünün içi. Her biri bir doğru parçası ve yarıçap */
const CARSI = [{ ax: -560, az: -130, bx: 560, bz: 150, r: 500 }, { ax: 1960, az: -15300, bx: 2470, bz: -15330, r: 330 }, { ax: 1000, az: -16800, bx: 1240, bz: -17080, r: 260 }];
/** Çarşıya uzaklık (m); içinde 0 */
const yore = (x, z) => { let en = 1e9, k = 0; CARSI.forEach((c, i) => { const u = Math.hypot(x - (c.ax + c.bx) / 2, z - (c.az + c.bz) / 2); if (u < en) { en = u; k = i; } }); return k; };
export function carsiUzak(x, z) { let en = 1e9; for (const c of CARSI) { const dx = c.bx - c.ax, dz = c.bz - c.az, t = Math.max(0, Math.min(1, ((x - c.ax) * dx + (z - c.az) * dz) / (dx * dx + dz * dz))), u = Math.hypot(x - c.ax - dx * t, z - c.az - dz * t) - c.r; if (u < en) en = u; } return Math.max(0, en); }
export class Trafik {
  /** otobus: hat verisi (otobus.js); sayi: dolaşan araç, en çok; yogun: 100 m çarşı yoluna düşen araç; park: kenarda duran araç; ince: yakındaki araç ve tramvaylar ayrıntılı çizilsin */
  constructor(sehir, yukseklik, { sayi = 260, yogun = 1, menzil = 1500, ince = sayi >= 280, park = Math.round(sayi * 0.6), parkYok = [], parkSabit = [], yolDuz = [], tramvay = {}, otobus = null } = {}) {
    /** Kenarına araba konmayan yerler: [x1, z1, x2, z2, r], iki uç arasındaki çizgiye r metreden yakın olanlar. Yapı dosyaları `PARK_YOK` ile verir */ this.parkYok = parkYok;
    /** Ölçülen yol eksenleri: { uc: haritadaki parçanın iki ucu [x1, z1, x2, z2], n: aradaki noktalar [x, z, …], gen, park: 0 ise kenarı boş }. Uçlar yerinde kalır (otobüs hatları onlara bağlı). Yapı dosyaları `YOL_DUZ` ile verir */ this.yolDuz = yolDuz;
    /** Yapıların otoparklarında duran arabalar: { x, y, z (tekerin bastığı yer), aci, egim, b (biçim), r1 }. Yapı bunları `userData.parkArac` ile verir; yoldakilerle aynı ağdan çizilir, yerinden oynamaz, çarpışma kutusu yapınındır */
    this.sabit = parkSabit.map((p, i) => ({ yol: i % 7, kod: 0, fren: -1, r2: p.r1, taksi: false, duzey: 0, egim: 0, ...p })); this.sabitPay = Math.min(this.sabit.length, ince ? 240 : 60); this.sabitYakin = []; this.sabitYer = [1e9, 1e9];
    this.grup = new THREE.Group(); this.grup.name = 'trafik'; this.sayi = sayi; this.yogun = yogun; this.menzil = menzil; this.Y = yukseklik; this.r = rastgele(91); this.zaman = 0;
    this.ag = aracKur(Math.max(1, sayi + park + this.sabitPay + (otobus?.adet || 0)), ince); this.grup.add(this.ag.grup); this.tram = new Tramvaylar(sehir.tramlar || [], yukseklik, { ince, ...tramvay }); this.grup.add(this.tram.grup);
    this.far = new Float32Array(((sayi + (otobus?.adet || 0)) * 4 + this.tram.isikSay) * 8); this._yollar((sehir.cizgiler || []).concat(otobus?.yollar || []));
    this.a = Array.from({ length: sayi }, (_, i) => this._yeniArac(i)); this.parkli = Array.from({ length: park }, () => ({ x: 0, y: 0, z: 0, aci: 0, egim: 0, yol: 0, b: 0, kod: 0, fren: -1, r1: BEYAZ, r2: BEYAZ, taksi: false, no: -1, duzey: 0 })); this.parkSay = 0; this.alinan = new Set(); this.ayrinti = new Set();
    /** surulen: oyuncuların sürdüğü ve bıraktığı arabalar { x, y, z, aci, L, W (yarı en), v, vx, vz }: trafik bunlara yol verir. */
    this.surulen = []; this.isArac = []; this.onumde = []; this.tramlar = []; this.otobus = otobus ? new Otobusler(this, otobus) : null; if (otobus) this.a.push(...this.otobus.a); this.kaydir = new Map(); this.bekleyen = null; this.parkYer = [1e9, 1e9];
  }
  /** Şehir işlerinde aracın yanaşacağı yerlerin kenarına araba dizilmez. l: [[x, z, r], …]; null: iş bitti, oyuncu uzaklaşınca arabalar yerine döner */
  isYeri(l) { this.isBos = [...(this.isBos || []).map(q => [q[0], q[1], q[2], false]), ...(l || []).map(q => [...q, true])]; if (l) this.parkYer[0] = 1e9; }
  /** Başka oyuncunun iş aracı (otobüs, kamyon) kenara yanaşınca onun altında kalan park arabası bu ekranda da kalkar */
  _altBos(q) { const s = Math.sin(q.aci), c = Math.cos(q.aci); for (let i = 0; i < this.parkSay; i++) { const p = this.parkli[i], dx = p.x - q.x, dz = p.z - q.z; if (Math.abs(dx * s + dz * c) < q.L / 2 + 1.9 && Math.abs(dx * c - dz * s) < q.W + 0.75) this.alinan.add(p.no); } }
  /** Yarış başlarken çizginin çevresi boşaltılır: park edenler kalkar, gezenler başka yolda belirir */
  bosalt(x, z, r) { for (let i = 0; i < this.parkSay; i++) { const p = this.parkli[i]; if ((p.x - x) ** 2 + (p.z - z) ** 2 < r * r) this.alinan.add(p.no); } for (const a of this.a) if (!a.hat && a.o && (a.x - x) ** 2 + (a.z - z) ** 2 < r * r) { this._yolaKoy(a, null); a.x = 1e9; a.ara = 40; } }
  _yeniArac(i) {
    const r = this.r; let h = r() * 5220, b = 0; while (b < 4 && h >= AGIR[b]) h -= AGIR[b++]; const taksi = b < 2 && r() < 0.16, r1 = b === 4 ? (r() < 0.6 ? KIRMIZI : BEYAZ) : b === 3 ? BEYAZ : taksi ? SARI : RENK[r() * RENK.length | 0], r2 = b === 4 ? (r1 === BEYAZ ? SARI : KIRMIZI) : b === 3 ? TURKUAZ : r1;
    return { no: i, b, taksi, r1, r2, o: null, s: 0, yon: 1, ser: 0, sab: 0, dur: 0, ara: 0, iz: [-1, -1, -1], v: 0, hiz: 10, huy: 0.85 + r() * 0.3, gec: null, sonra: null, bek: 0, dk: 150 + r() * 300, fren: 0, yol: 0, kod: 0, x: 1e9, y: 0, z: 0, aci: 0, egim: 0, hSer: null, eSer: 0, gecis: 0, tik: 0, egri: 0, sersem: 0, tasinma: 0, duzey: 0, yerS: NaN, yerSer: 0, yerEgri: 0 };
  }
  // ---------------------------------------------------------------- yol ağı
  _yollar(cizgiler) {
    this.kare = new Map(); this.dugum = new Map(); this.carsi = []; let no = 0, ek = 1e6; const say = new Map(), P = [], oto = new Map();
    // yollar kavşak düğümlerinden bölünür: her dönüş, ışık ve yol verme bir yolun ucunda olur
    for (const c of cizgiler) if (c.s <= 3 && !c.oto) for (let i = 0; i < c.n.length; i += 3) { const k = an(c.n[i], c.n[i + 2]); say.set(k, (say.get(k) || 0) + 1); }
    for (const c of cizgiler) if (c.oto) for (let i = 0; i < c.n.length; i += 3) { const k = an(c.n[i], c.n[i + 2]); oto.set(k, (oto.get(k) || 0) + 1); }   // yalnız otobüsün geçtiği yollar: ötekilerin numarası, park yerleri değişmesin diye ayrı sayılır
    for (const c of cizgiler) { if (c.s > 3 && !c.oto) continue; let a = 0, bol = !!c.oto; for (let i = 3; i < c.n.length; i += 3) { const k = an(c.n[i], c.n[i + 2]), son = i === c.n.length - 3 || say.get(k) > 1; if (son || (c.oto ? say.has(k) || oto.get(k) > 1 : oto.has(k))) { P.push([c, c.n.subarray(a, i + 3), bol]); a = i; bol = !!c.oto || !son; } } }
    for (const p of P) { const n = p[1], b = n.length, d = this.yolDuz?.find(({ uc: u }) => Math.hypot(n[0] - u[0], n[2] - u[1]) < 1 && Math.hypot(n[b - 3] - u[2], n[b - 1] - u[3]) < 1); if (!d) continue; const q = [...n.subarray(0, 3)]; for (let i = 0; i < d.n.length; i += 2) q.push(d.n[i], 0, d.n[i + 1]); q.push(...n.subarray(b - 3)); p[0] = { ...p[0], gen: d.gen, bos: d.park === 0 }; p[1] = Float32Array.from(q); }
    for (const [c, n, bol] of P) {
      const m = n.length / 3, L = new Float32Array(m), T = new Float32Array(m * 2); for (let i = 1; i < m; i++) L[i] = L[i - 1] + Math.hypot(n[i * 3] - n[i * 3 - 3], n[i * 3 + 2] - n[i * 3 - 1]); const boy = L[m - 1]; if (!(boy > 0.5)) continue;
      for (let i = 0; i < m; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(m - 1, i + 1) * 3, dx = n[b] - n[a], dz = n[b + 2] - n[a + 2], l = Math.hypot(dx, dz) || 1; T[i * 2] = dx / l; T[i * 2 + 1] = dz / l; }
      // şeritler: yol çizgisindeki bölmenin aynısı (sehir.js). Uzaklık, gidiş yönünün sağına doğru
      const w = c.gen / 2, ns = Math.max(1, Math.floor((c.gen - 1) / 3.2 + 0.45)), sg = (c.gen - 1) / ns, kn = !c.uzak && !c.bos && !c.oto && (c.s === 2 || c.s === 3) && boy > 40 && c.gen >= (c.tek ? 6.4 : 8); let kenar = kn ? 3 : 0; if (kn && !c.tek && c.gen < 10.5) kenar = kars(no, 77) < 0.5 ? 1 : 2;   // park yeri: 1 sağ, 2 sol, 3 iki yan (dar yolda tek yan)
      const seritler = yan => { const S = [], ic = kenar & yan ? Math.max(0.95, w - 3.25) : 1e9; for (let i = 0; i < ns; i++) { const u = w - 0.5 - sg * (i + 0.5); if (c.tek || u > 0.4) S.push(Math.min(u, ic)); } if (!S.length) S.push(c.gen / 4); return [...new Set(S)]; };
      const o = { no: bol ? ek++ : no++, c, oto: !!c.oto, n, m, L, T, boy, gen: c.gen, w, tek: c.tek, s: c.s, uzak: !!c.uzak, kal: c.uzak ? 0.42 - (c.kol ? 6 : c.s) * 0.018 : 0.32 - c.s * 0.018, sag: seritler(1), sol: seritler(2), kenar, a: [], yk: null };
      for (let i = 0; i < m; i++) { const k = an(n[i * 3], n[i * 3 + 2]), l = this.dugum.get(k); l ? l.push([o, i]) : this.dugum.set(k, [[o, i]]); }
      if (boy < 30 || c.oto) continue; const c0 = {}; for (let s = ORNEK / 2; s < boy + ORNEK / 2; s += ORNEK) { this._nokta(o, Math.min(boy, s), 0, 1, c0, true); const k = Math.floor(c0.x / KARE) + ',' + Math.floor(c0.z / KARE), e = { o, s: s - ORNEK / 2, x: c0.x, z: c0.z }, l = this.kare.get(k); l ? l.push(e) : this.kare.set(k, [e]); if (!o.uzak && carsiUzak(e.x, e.z) <= 0) this.carsi.push(e); }
    }
  }
  /** Yolun s metresinde, gidişe göre ser metre sağdaki nokta. Dönüşlerde yan yön köşelere doğru yumuşar */
  _nokta(o, s, ser, yon, c, duz) {
    const { n, L, T, m } = o; let a = 0, b = m - 1; while (b - a > 1) { const k = (a + b) >> 1; L[k] <= s ? a = k : b = k; } const i = a * 3, j = b * 3, l = L[b] - L[a] || 1, u = s - L[a], t = u / l; let dx = (n[j] - n[i]) / l, dz = (n[j + 2] - n[i + 2]) / l;
    const e = Math.min(7, l / 2), wa = Math.max(0, 1 - u / e), wb = Math.max(0, 1 - (l - u) / e); if (wa > 0 || wb > 0) { const k = 1 - Math.min(1, wa + wb); dx = dx * k + T[a * 2] * wa + T[b * 2] * wb; dz = dz * k + T[a * 2 + 1] * wa + T[b * 2 + 1] * wb; const q = Math.hypot(dx, dz) || 1; dx /= q; dz /= q; }
    dx *= yon; dz *= yon; c.dx = dx; c.dz = dz; c.x = n[i] + (n[j] - n[i]) * t - dz * ser; c.z = n[i + 2] + (n[j + 2] - n[i + 2]) * t + dx * ser; if (duz) return c;
    const h = n[i + 1] + (n[j + 1] - n[i + 1]) * t; c.h = h;
    if (o.uzak) { // şehir dışı yolun yüzeyi iki düğüm arasında düzdür: düğüm kotları bir kez hesaplanıp saklanır
      const yk = o.yk ||= new Float32Array(m).fill(1e9); for (const k of [a, b]) if (yk[k] > 1e8) yk[k] = this.Y(n[k * 3], n[k * 3 + 2]) + n[k * 3 + 1]; c.y = yk[a] + (yk[b] - yk[a]) * t + o.kal;
    } else c.y = (h > 0.1 ? this.Y(c.x + dz * ser, c.z - dx * ser) : this.Y(c.x, c.z)) + h + o.kal;
    return c;
  }
  /** Düğümün bilgisi: içindeki araçlar, durma çizgisi, ışık (ana yollar iki eksende kesişiyorsa) */
  _kavsak(l, x, z) {
    l.ic = []; l.s = Math.min(...l.map(q => q[0].s)); l.dur = Math.max(8.5, Math.min(17, Math.max(...l.map(q => q[0].w)) + 4)); l.faz = kars(Math.round(x / 70), Math.round(z / 70)) * 30; l.isik = false; l.ex = l.ez = 0; if (l.length < 3) return;
    for (const [q, k] of l) { if (q.s > 2) continue; const dx = q.T[k * 2], dz = q.T[k * 2 + 1]; if (!l.ex && !l.ez) { l.ex = dx; l.ez = dz; } else if (Math.abs(dx * l.ex + dz * l.ez) < 0.6) l.isik = true; }
  }
  /** Yol bitince gidilecek yol: aynı düğümden geçen, geri döndürmeyen, araca yeten bir yol */
  _sonraki(a) {
    if (a.hat) return this.otobus.sonraki(a); const o = a.o, i = a.yon > 0 ? o.m - 1 : 0, dx = o.T[i * 2] * a.yon, dz = o.T[i * 2 + 1] * a.yon, l = this.dugum.get(an(o.n[i * 3], o.n[i * 3 + 2])), S = []; let top = 0; if (!l.ic) this._kavsak(l, o.n[i * 3], o.n[i * 3 + 2]);
    for (const [q, k] of l) for (const y of [1, -1]) { if (q === o && k === i || q.oto || q.tek && y < 0 || (y > 0 ? k >= q.m - 1 : k <= 0) || a.b === 4 && (q.gen < 6.4 || q.s === 3 && !q.tek)) continue; const j = k + y, L = Math.abs(q.L[j] - q.L[k]) || 1, ex = (q.n[j * 3] - q.n[k * 3]) / L, ez = (q.n[j * 3 + 2] - q.n[k * 3 + 2]) / L, cs = dx * ex + dz * ez; if (cs < -0.5) continue; const p = (0.4 + Math.max(0, cs) * 3) * (a.iz.includes(q.no) ? 0.03 : 1) * (q.c === o.c ? 2 : 1) * (carsiUzak(q.n[j * 3], q.n[j * 3 + 2]) > 0 ? 0.02 : 1); top += p; S.push([q, q.L[k], y, cs, p]); }
    if (!S.length) return null; let h = this.r() * top; const q = S.find(q => (h -= q[4]) <= 0) || S[0]; return { o: q[0], s: q[1], yon: q[2], cs: q[3], l, ser: this._esSerit(a.yon > 0 ? o.sag : o.sol, q[2] > 0 ? q[0].sag : q[0].sol, a.ser) };
  }
  /** Yeni yolda aynı sıradaki şerit (sağdaki sağda, soldaki solda kalır) */
  _esSerit(A, B, ser) { let i = 0; A.forEach((u, k) => { if (Math.abs(u - ser) < Math.abs(A[i] - ser)) i = k; }); return B[A.length < 2 ? 0 : Math.round(i / (A.length - 1) * (B.length - 1))]; }
  _seritSec(o, a) { const S = a.yon > 0 ? o.sag : o.sol, k = a.b > 2 ? 0 : Math.min(S.length - 1, this.r() * S.length | 0); return S[k]; }
  /** tasinma: araç başka yere her konduğunda artar; çarpışma dünyası onu yeni araç sayar */
  _yolaKoy(a, o, sur = false) { if (!sur) a.tasinma++; a.yerS = NaN; a.hSer = a.kay = null; a.tik = a.egri = 0; if (a.gec) { const l = a.gec.l, i = l.ic.indexOf(a); if (i >= 0) l.ic.splice(i, 1); a.gec = null; } if (a.o) { const i = a.o.a.indexOf(a); if (i >= 0) a.o.a.splice(i, 1); } a.o = o; if (o) { o.a.push(a); a.hiz = (o.uzak && o.s <= 1 ? 25 : o.s <= 1 ? 17 : o.s === 2 ? 12.5 : 9.5) * a.huy * (a.b > 2 ? 0.88 : 1); } }
  /** Kameranın bulunduğu yörenin (çarşı, Bosna Hersek, kampüs) yolları; ötekilerden aday denenmez */
  _yore(kam) { this.yoreler ||= CARSI.map((_, i) => this.carsi.filter(e => yore(e.x, e.z) === i)); return this.yoreler[yore(kam.x, kam.z)]; }
  _tasi(a, kam, ilk) {
    if (a.hat) return this.otobus.birak(a);
    if (a.ara > 0) { a.ara--; return false; } const r = this.r, R = this.menzilK, C = this._yore(kam), yakin = ilk ? 0 : Math.min(330, R * 0.6); if (a.o ? this.dolu <= this.tavan : this.dolu < this.tavan) for (let d = 0; d < 8; d++) {
      const e = C[r() * C.length | 0], u = Math.hypot(e.x - kam.x, e.z - kam.z); if (u > R || u < yakin) continue; const o = e.o; if (o.s === 3 && r() < 0.35 || a.b === 4 && (o.s === 3 || o.gen < 6.4 || o.uzak) || a.b === 3 && o.uzak) continue;
      if (!a.o) this.dolu++; this._yolaKoy(a, o); a.s = Math.min(o.boy, e.s + r() * ORNEK); a.yon = o.tek || r() < 0.5 ? 1 : -1; a.ser = this._seritSec(o, a); if (o.a.some(b => b !== a && b.yon === a.yon && Math.abs(b.ser - a.ser) < yanyana(a, b) && Math.abs(b.s - a.s) < (BICIM[a.b].L + BICIM[b.b].L) / 2 + (o.uzak ? 55 : o.s <= 1 ? 12 : 5))) { this._yolaKoy(a, null); this.dolu--; continue; } a.sonra = null; a.sab = a.dur = 0; a.bek = 0; a.v = a.hiz * 0.8; a.fren = 0; return true; }
    if (a.o) this.dolu--; this._yolaKoy(a, null); a.ara = 15 + a.no % 16; return false;   // yer yok: biraz sonra yeniden dene
  }
  /** Aracın merkezinden u metre ilerideki (eksi: gerideki) nokta: yol, dönüş kavisi ya da yeni yol üzerinde */
  _iz(a, u, c) {
    const g = a.gec; if (!g) return this._nokta(a.o, Math.max(0, Math.min(a.o.boy, a.s + a.yon * u)), a.ser, a.yon, c); const q = g.u + u; if (q <= 0) return this._nokta(g.o, Math.max(0, Math.min(g.o.boy, g.s + g.yon * q)), g.ser, g.yon, c); if (q >= g.boy) return this._nokta(a.o, Math.max(0, Math.min(a.o.boy, a.s + a.yon * (q - g.boy))), a.ser, a.yon, c);
    const t = q / g.boy, k = 1 - t, B = g.B; c.x = k * k * k * B[0] + 3 * k * k * t * B[2] + 3 * k * t * t * B[4] + t * t * t * B[6]; c.z = k * k * k * B[1] + 3 * k * k * t * B[3] + 3 * k * t * t * B[5] + t * t * t * B[7]; c.y = g.h > 0.1 || g.o.uzak ? g.y0 + (g.y1 - g.y0) * t : this.Y(c.x, c.z) + g.o.kal + (a.o.kal - g.o.kal) * t; return c;
  }
  _donus(a) { // yolun bitişinden yeni yolun başına kübik kavis
    const n = a.sonra, o = a.o, A = this.cA ||= {}, C = this.cC ||= {}, cik = Math.min(GIR, n.o.boy * 0.45), s0 = a.s, ser0 = a.ser, ser1 = n.ser; this._nokta(o, s0, ser0, a.yon, A); this._nokta(n.o, Math.max(0, Math.min(n.o.boy, n.s + n.yon * cik)), ser1, n.yon, C); const d = Math.hypot(C.x - A.x, C.z - A.z), k = d * 0.42, B = [A.x, A.z, A.x + A.dx * k, A.z + A.dz * k, C.x - C.dx * k, C.z - C.dz * k, C.x, C.z]; let boy = 0, px = A.x, pz = A.z; for (let i = 1; i <= 8; i++) { const t = i / 8, q = 1 - t, x = q * q * q * B[0] + 3 * q * q * t * B[2] + 3 * q * t * t * B[4] + t * t * t * B[6], z = q * q * q * B[1] + 3 * q * q * t * B[3] + 3 * q * t * t * B[5] + t * t * t * B[7]; boy += Math.hypot(x - px, z - pz); px = x; pz = z; }
    const yon0 = a.yon; this._yolaKoy(a, n.o, true); a.gec = { o, s: s0, yon: yon0, ser: ser0, u: 0, boy: Math.max(1, boy), B, y0: A.y, y1: C.y, h: Math.max(A.h, C.h), cs: n.cs, l: n.l, dx: A.dx, dz: A.dz }; n.l.ic.push(a); a.sab = 0; a.iz.shift(); a.iz.push(o.no); a.yon = n.yon; a.s = Math.max(0, Math.min(n.o.boy, n.s + n.yon * cik)); a.ser = ser1; a.sonra = null;
  }
  _sur(a, dt, kam, uz2) {
    const o = a.o, L = BICIM[a.b].L, son = a.yon > 0 ? o.boy - a.s : a.s; let v = a.hiz, ac = 1e9, vo = 0;   // ac: öndeki engele boşluk, vo: onun hızı
    if (a.gec) { if (a.gec.cs < 0.97) v = Math.min(v, 6.5 + 7 * Math.max(0, a.gec.cs)); }
    else if (son < 45) { a.sonra ||= this._sonraki(a) || { yok: true }; if (!a.sonra.yok) { const q = a.sonra, l = q.l, cizgi = son - l.dur - L / 2, don = q.cs < 0.85, sn = Math.max(0, son - GIR); if (don) v = Math.min(v, Math.sqrt(30 + 2 * 1.8 * sn));
      for (const b of q.o.a) { if (b.yon !== q.yon || Math.abs(b.ser - q.ser) > yanyana(a, b)) continue; const u = (b.s - q.s) * q.yon; if (u < 0) continue; const d = son + u - (b.gec ? b.gec.boy - b.gec.u : 0) - (L + BICIM[b.b].L) / 2; if (d < ac) { ac = d; vo = b.v; } if (b.v < 1 && u < L + BICIM[b.b].L / 2 + 6 && l.length > 2 && cizgi > 0 && cizgi < ac && a.dur < 20) { ac = cizgi; vo = 0; } }   // yeni yolda önündeki; kuyruk varsa kavşağa girme
      if (l.length > 2 && cizgi > -1 && cizgi < 30) { const i = a.yon > 0 ? o.m - 1 : 0, dx = o.T[i * 2] * a.yon, dz = o.T[i * 2 + 1] * a.yon; let bekle = false;
        if (l.isik && !o.uzak && o.boy > 45) bekle = Math.floor((this.zaman + l.faz) / 15) % 2 === (Math.abs(dx * l.ex + dz * l.ez) > 0.7 ? 1 : 0);   // kırmızı ışık: iki eksen sırayla geçer
        else if (o.s > l.s && cizgi < 3 + a.v && a.sab < 9) for (const [p, k] of l) { if (p.s >= o.s) continue; for (const b of p.a) { const u = k ? p.boy - b.s : b.s; if (!b.gec && b.yon > 0 === k > 0 && b.v > 1.5 && u < 9 + b.v * 2.2) { bekle = true; break; } } if (bekle) { a.sab += dt; break; } }   // yan yoldan çıkan ana yoldakini bekler
        if (!bekle && cizgi < 3 + a.v && a.sab < 6) for (const b of l.ic) if (b.gec && b.gec.o !== o && b.gec.dx * dx + b.gec.dz * dz > -0.8) { bekle = true; a.sab += dt; break; }   // kavşağın içindekine yol ver
        if (bekle && cizgi < ac) { ac = Math.max(0.3, cizgi); vo = 0; } } } }
    const bir = !a.gec && son < 45 && a.sonra && !a.sonra.yok ? a.sonra : null;   // yol daralıyorsa yan şeritten aynı yere girecek olan da öndedir
    for (const b of o.a) { if (b === a || b.yon !== a.yon || Math.abs(b.ser - a.ser) > yanyana(a, b) && !(bir && !b.gec && b.sonra && b.sonra.o === bir.o && b.sonra.ser === bir.ser && b.sonra.yon === bir.yon)) continue; let d = (b.s - a.s) * a.yon + (a.gec ? a.gec.boy - a.gec.u : 0) - (b.gec ? b.gec.boy - b.gec.u : 0); if (d > 0 || d === 0 && b.no < a.no) { d -= (L + BICIM[b.b].L) / 2; if (d < ac) { ac = d; vo = b.v; } } }
    if (a.hat) { const d = this.otobus.engel(a, dt); if (d < ac) { ac = d; vo = 0; } } else if (a.b > 2 && !a.gec && son > 50) { if (a.bek > 0) { a.bek -= dt; if (a.bek <= 0) a.dk = a.b === 3 ? 130 + this.r() * 260 : 320 + this.r() * 300; ac = Math.min(ac, 0.5); vo = 0; } else { a.dk -= a.v * dt; if (a.dk < 25 && !o.uzak) { ac = Math.min(ac, Math.max(0.5, a.dk + 2)); vo = 0; if (a.dk < 1 || a.v < 0.15 && a.dk < 6) a.bek = a.b === 3 ? 4 + this.r() * 6 : 9 + this.r() * 8; } } }   // dolmuş ve otobüs durağa yanaşır
    if (uz2 < 90000) for (const t of this.tramlar || this.tram.t) { if (Math.abs(t.x - a.x) > 40 || Math.abs(t.z - a.z) > 40) continue; for (let k = 0; k < 5; k++) { const e = t.b[k * 5 + 3], sx = Math.sin(e), sz = Math.cos(e), X = a.x - t.b[k * 5], Z = a.z - t.b[k * 5 + 2], on = (k === 0 && t.yon > 0 || k === 4 && t.yon < 0) ? t.v * 1.6 : 0; if (Math.abs(X * sz - Z * sx) < 2.1) continue; for (let u = L / 2 + 2.5, i = 0; i < 2; i++, u = L / 2 + 6.5) { const dx = X + a.dx * u, dz = Z + a.dz * u, il = (dx * sx + dz * sz) * t.yon; if (il > -4.5 && il < 4.5 + on && Math.abs(dx * sz - dz * sx) < 2.2) { ac = Math.min(ac, 0.8); vo = 0; } } } }   // tramvaya yol ver
    if (this.yaya && uz2 < 6400) { const X = this.yaya.x - a.x, Z = this.yaya.z - a.z, il = X * a.dx + Z * a.dz, yn = Math.abs(X * a.dz - Z * a.dx); if (il > 0 && il < L / 2 + 26 && yn < BICIM[a.b].W / 2 + 0.9) { const d = Math.max(0.3, il - L / 2 - 1.6); if (d < ac) { ac = d; vo = 0; } } }   // yürüyen önündeyse durur
    let sert = -6; if (this.onumde.length && uz2 < 250000) { const u = this._surulenBak(a, L, dt, ac); if (u < ac) { ac = u; vo = this.oV; if (ac < 6) sert = -9; } if (a.hSer !== null) v = Math.min(v, 4.5); } if (a.sersem > 0) { a.sersem -= dt; ac = Math.min(ac, 0.4); vo = 0; }
    // öndekine göre hız (akıllı sürücü modeli)
    let iv = 1.5 * (1 - (a.v / Math.max(0.5, v)) ** 4); if (ac < 60) { const ist = 2 + Math.max(0, a.v * 1.2 + a.v * (a.v - vo) / 4.2); iv -= 1.5 * (ist / Math.max(0.3, ac)) ** 2; } iv = Math.max(sert, Math.min(1.6, iv)); a.fren = iv < -0.7 || a.v < 0.2 ? 1 : Math.max(0, a.fren - dt * 3); a.v = Math.max(0, a.v + iv * dt); if (a.v > 0.3 || a.bek > 0) a.dur = 0; else if ((a.dur += dt) > 50 && uz2 > 40000) { a.dur = 0; return this._tasi(a, kam, false); }   // uzakta sıkışıp kalan araç başka yola taşınır
    const ds = a.v * dt; a.yol += ds; if (a.hSer !== null || a.egri) this._sollama(a, ds);
    if (a.gec) { a.gec.u += ds; if (a.gec.u >= a.gec.boy) { a.s += a.yon * (a.gec.u - a.gec.boy); const l = a.gec.l, i = l.ic.indexOf(a); if (i >= 0) l.ic.splice(i, 1); a.gec = null; } } else { a.s += ds * a.yon; const k = a.yon > 0 ? o.boy - a.s : a.s; if (k < GIR && a.sonra && !a.sonra.yok) this._donus(a); else if (k <= 0.5) { if (!this._tasi(a, kam, false)) return false; } }
    return true;
  }
  // ---------------------------------------------------------------- oyuncunun arabası
  /** Yolunun üstünde sürülen ya da bırakılmış araba varsa ona kalan boşluk (yoksa 1e9); this.oV onun aynı yöndeki hızı. Duran arabanın arkasında bekler, yol boşsa yanından dolaşır */
  _surulenBak(a, L, dt, ac) {
    let en = 1e9; this.oV = 0; const D = Math.min(ac + 4, 5 + a.v * 1.3 + a.v * a.v / 7), c = this.cS ||= {}, W = BICIM[a.b].W;
    for (const o of this.onumde) {
      const X = o.x - a.x, Z = o.z - a.z; if (Math.abs(X) > D + 14 || Math.abs(Z) > D + 14 || X * a.dx + Z * a.dz < -1) continue; const s = Math.sin(o.aci), k = Math.cos(o.aci), kayma = a.hSer === null ? 0 : a.hSer - a.ser;
      for (let u = L / 2; u < L / 2 + D; u += 1.4) { this._iz(a, u, c); if (Math.abs(c.y - o.y) > 2.4) break; let x = c.x - o.x, z = c.z - o.z; if (kayma) { const q = Math.max(-0.85 * (u - L / 2 + 1), Math.min(0.85 * (u - L / 2 + 1), kayma)); x -= a.dz * q; z += a.dx * q; } const oy = x * s + z * k; if (oy > o.L / 2 + 0.5 || oy < -o.L / 2 - 0.5 - (o.ard || 0) || Math.abs(x * k - z * s) > o.W + W + (o.cik ? 1.7 : 0.12)) continue; const d = Math.max(0.2, u - L / 2 - 1.5); if (d < en) { en = d; this.oV = Math.max(0, (o.vx || 0) * a.dx + (o.vz || 0) * a.dz); if (!o.cik && Math.abs(o.v || 0) < 0.6 && a.v < 0.6) this._dolas(a, o, L, W, dt); else a.tik = 0; } break; }
    } return en;
  }
  /** Görevin iş araçları da yoldadır: çöp kamyonu dururken arkasındaki bekler ya da yanından dolaşır. isArac: görünen iş araçları (hikaye.js); ansızın beliren aracın üstündekiler kalkar */
  _isAraclari(dt) {
    const S = this.onumde; S.length = 0; for (const o of this.surulen) S.push(o); for (const a of this.isArac) {
      const e = a.grup.matrixWorld.elements, O = a.olcu, u = ((O.on ?? -O.boy / 2) + (O.arka ?? O.boy / 2)) / 2, l = Math.hypot(e[8], e[10]) || 1, x = e[12] + e[8] / l * u, z = e[14] + e[10] / l * u, k = a.yolda ||= { x: 1e9, y: 0, z: 1e9, aci: 0, L: O.boy, W: O.en / 2, v: 0, vx: 0, vz: 0, an: -1 }, ani = this.zaman - k.an > 0.5 || Math.hypot(x - k.x, z - k.z) > 6;
      if (ani) k.vx = k.vz = 0; else if (dt > 0) { const f = Math.min(1, dt * 8); k.vx += ((x - k.x) / dt - k.vx) * f; k.vz += ((z - k.z) / dt - k.vz) * f; } k.x = x; k.y = e[13]; k.z = z; k.aci = Math.atan2(e[8], e[10]); k.v = Math.hypot(k.vx, k.vz); k.an = this.zaman; if (ani) this._ustu(k); S.push(k);
    }
  }
  _ustu(o) { const s = Math.sin(o.aci), k = Math.cos(o.aci); for (const a of this.a) { if (!a.o || a.x > 1e8 || Math.abs(a.y - o.y) > 3) continue; const x = a.x - o.x, z = a.z - o.z, L = BICIM[a.b].L / 2; if (Math.abs(x * s + z * k) < o.L / 2 + L + 1 && Math.abs(x * k - z * s) < o.W + BICIM[a.b].W + 0.5) { this._yolaKoy(a, null); a.x = 1e9; a.ara = 40; } } }
  /** Bir süre bekledikten sonra karşısı boşsa duran arabanın solundan geçme kararı */
  _dolas(a, o, L, W, dt) {
    a.tik += dt; if (a.tik > 5) this.bekleyen = a; const y = a.o; if (a.tik < 3 || a.hSer !== null || a.gec || (a.yon > 0 ? y.boy - a.s : a.s) < 26) return; const X = o.x - a.x, Z = o.z - a.z, yan = -X * a.dz + Z * a.dx, il = X * a.dx + Z * a.dz, k = Math.abs(Math.sin(o.aci) * a.dx + Math.cos(o.aci) * a.dz), yari = o.W * k + o.L / 2 * Math.sqrt(Math.max(0, 1 - k * k)), h = a.ser + yan - yari - W - 0.45, sinir = -(y.w - W - (y.kenar & (a.yon > 0 ? 2 : 1) ? 2.35 : 0.3)); if (h < sinir) { a.tik = 1; return; }
    const uz = il + o.L / 2 + L / 2 + 3; for (const b of y.a) { if (b === a) continue; const d = (b.s - a.s) * a.yon; if (b.yon !== a.yon ? d > -4 && d < uz + 14 + b.v * 5 && h < 1.6 : Math.abs(d) < L + 5 && Math.abs(b.ser - h) < 2.2) { a.tik = 1.5; return; } } a.eSer = a.ser; a.hSer = h; a.gecis = uz;
  }
  /** Yana kayarak geçiş: şeridinden çıkar, arabayı geçince geri döner */
  _sollama(a, ds) {
    let h = 0; if (a.hSer !== null) { a.gecis -= ds; if (a.gecis <= 0) a.hSer = a.eSer; const f = a.hSer - a.ser; h = Math.max(-0.7, Math.min(0.7, f * 0.8)); if (a.gecis <= 0 && Math.abs(f) < 0.06) { a.ser = a.eSer; a.hSer = null; h = 0; } } a.egri += Math.max(-ds * 0.9, Math.min(ds * 0.9, h - a.egri)); a.ser += a.egri * ds; if (a.hSer === null && Math.abs(a.egri) < 0.02) a.egri = 0;
  }
  /** Oyuncunun arabasının konacağı yeri boşaltır */
  yerAc(x, z, r = 7) { for (const a of this.a) if (a.o && Math.abs(a.x - x) < r && Math.abs(a.z - z) < r) { this._yolaKoy(a, null); a.x = 1e9; a.ara = 40; } }
  /** Park yerinden çıkana yol açar. bas: yolun yönü; ön, arka: yerin önündeki ve arkasındaki uzunluk; sol: sola doğru genişlik (eksi: sağa). Aynı yönde gelen, arkasındakilerle birlikte geri alınır ve bekler; ötekiler başka yola taşınır */
  yolAc(x, z, bas, on, arka, sol) {
    const s = Math.sin(bas), c = -Math.cos(bas), P = this.cP ||= {}, al = a => { this._yolaKoy(a, null); a.x = 1e9; a.ara = 40; };
    // a'yı m metre geri alır; aynı şeritte arkasında kalanlar önden arkaya sırayla, yalnız gerektiği kadar geriler
    const geri = (a, m) => { const o = a.o, yer = b => b.yon > 0 ? b.s : o.boy - b.s, y0 = yer(a), S = o.a.filter(b => b === a || b.yon === a.yon && !b.gec && Math.abs(b.ser - a.ser) < 1.5 && yer(b) <= y0).sort((p, q) => q === a ? 1 : p === a ? -1 : yer(q) - yer(p)); let uc = y0 - m + BICIM[a.b].L / 2; for (const b of S) { const L = BICIM[b.b].L, en = uc - L / 2; if (yer(b) <= en) break; if (en < L / 2 + 0.5) { al(b); continue; } b.s = b.yon > 0 ? en : o.boy - en; b.v = b.dur = 0; b.tasinma++; this._nokta(o, b.s, b.ser, b.yon, P); b.x = P.x; b.y = P.y; b.z = P.z; b.dx = P.dx; b.dz = P.dz; uc = en - L / 2 - 1.6; } };
    for (const a of this.a) {
      if (!a.o || Math.abs(a.x - x) > 40 || Math.abs(a.z - z) > 40) continue; const X = a.x - x, Z = a.z - z, il = X * s + Z * c, yan = (X * c - Z * s) * Math.sign(sol), k = Math.abs(a.dx * s + a.dz * c), q = Math.sqrt(Math.max(0, 1 - k * k)), B = BICIM[a.b], bo = B.L / 2 * k + B.W * q, en = B.W * k + B.L / 2 * q; if (il + bo < -arka || il - bo > on || yan + en < -1 || yan - en > Math.abs(sol)) continue;
      if (a.gec || a.kay || a.dx * s + a.dz * c < 0.7) al(a); else geri(a, il + bo + arka + 0.3);
    }
  }
  /** Vurulan araç itildiği yerde durur; yoluna çıkınca yavaşça şeridine döner. x, z, aci: yeni yeri */
  itildi(a, x, z, aci) { const k = a.kay || { x: 0, z: 0, q: 0 }; k.x += x - a.x; k.z += z - a.z; k.q += Math.atan2(Math.sin(aci - a.aci), Math.cos(aci - a.aci)); a.x = x; a.z = z; a.aci = aci; a.kay = k; a.v = 0; a.sersem = Math.max(a.sersem, 2.5); }
  _savruk(a, dt) { const k = a.kay; if (a.sersem <= 0 && a.v > 0.2) { const f = Math.exp(-dt * Math.min(1.4, a.v / 3)); k.x *= f; k.z *= f; k.q *= f; if (Math.abs(k.x) + Math.abs(k.z) + Math.abs(k.q) < 0.03) { a.kay = null; return; } } a.x += k.x; a.z += k.z; a.aci += k.q; }
  /** Vurulan park arabası yeni yerinde kalır */
  parkItildi(p, x, z, aci, y) { p.x = x; p.z = z; p.aci = aci; p.y = y; let k = this.kaydir.get(p.no); if (!k) { if (this.kaydir.size > 40) this.kaydir.delete(this.kaydir.keys().next().value); this.kaydir.set(p.no, k = { L: BICIM[p.b].L, W: BICIM[p.b].W, H: BICIM[p.b].H, v: 0, vx: 0, vz: 0, egim: p.egim }); } k.x = x; k.y = y; k.z = z; k.aci = aci; }
  /** Duran trafik arabasını alır: sürücüsüz kalan araç başka yolda yeniden başlar. Döner: kopyası */
  trafikAl(a) { const k = { x: a.x, y: a.y, z: a.z, aci: a.aci, egim: a.egim, b: a.b, r1: [...a.r1], r2: [...a.r2], taksi: a.taksi, no: -1 }; this._yolaKoy(a, null); a.x = 1e9; a.ara = 40; return k; }
  /** Park etmiş arabayı alır; aynı yerde yeniden belirmez. Döner: kopyası */
  parkAl(p) { const k = { x: p.x, y: p.y, z: p.z, aci: p.aci, egim: p.egim, b: p.b, r1: [...p.r1], r2: [...p.r2], taksi: p.taksi, no: p.no, o: p.o, s: p.s, yon: p.yon }; if (this.alinan.size > 60) this.alinan.delete(this.alinan.values().next().value); this.alinan.add(p.no); return k; }
  // ---------------------------------------------------------------- kenara park etmiş arabalar: aynı yerde hep aynı arabalar durur
  _parkKur(kam) {
    this.parkYer = [kam.x, kam.z]; if (this.isBos?.length) this.isBos = this.isBos.filter(q => q[3] || (q[0] - kam.x) ** 2 + (q[1] - kam.z) ** 2 < PARK_R * PARK_R); const L = [], n = Math.ceil(PARK_R / KARE), kx = Math.floor(kam.x / KARE), kz = Math.floor(kam.z / KARE), c = {}; let say = 0;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const e of this.kare.get(kx + i + ',' + (kz + j)) || []) { if (!e.o.kenar) continue; const d = (e.x - kam.x) ** 2 + (e.z - kam.z) ** 2; if (d < PARK_R * PARK_R) L.push([d, e]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, { o, s: s0 }] of L) for (const yon of o.tek ? [1] : [1, -1]) if (o.kenar & (yon > 0 ? 1 : 2)) for (let s = Math.ceil(s0 / PARK_BOY) * PARK_BOY; s < Math.min(o.boy, s0 + ORNEK); s += PARK_BOY) {
      if (say >= this.parkli.length) { this.parkSay = say; return; } const h = kars(o.no * 2 + (yon > 0 ? 1 : 0), Math.round(s)); if (h > 0.66 || kars(o.no, Math.floor(s / 47) + 900 + yon) < 0.22) continue; if (s < 13 || o.boy - s < 13) continue; let i = 1; while (i < o.m - 1 && o.L[i] < s) i++; if (o.n[i * 3 + 1] > 0.1 || o.n[i * 3 - 2] > 0.1 || o.T[i * 2] * o.T[i * 2 - 2] + o.T[i * 2 + 1] * o.T[i * 2 - 1] < 0.93) continue;   // kavşak, köprü ve keskin dönüşte boş
      const pNo = (o.no * 2 + (yon > 0 ? 1 : 0)) * 4096 + Math.round(s / PARK_BOY); if (this.alinan.has(pNo)) continue; const p = this.parkli[say], q = kars(Math.round(s), o.no + 5); p.no = pNo; p.o = o; p.s = s; p.yon = yon; p.b = q < 0.42 ? 0 : q < 0.76 ? 1 : 2; p.r1 = p.r2 = RENK[kars(o.no + 11, Math.round(s) + yon) * RENK.length | 0]; const W = BICIM[p.b].W, ser = o.w - W - 0.16 - h * 0.2, yb = BICIM[p.b].L * 0.29; this._nokta(o, s + yb * yon, ser, yon, c); const x = c.x, y = c.y, z = c.z; this._nokta(o, s - yb * yon, ser, yon, c); const dx = x - c.x, dy = y - c.y, dz = z - c.z, l = Math.hypot(dx, dz) || 1; p.x = (x + c.x) / 2; p.y = (y + c.y) / 2; p.z = (z + c.z) / 2; p.aci = Math.atan2(dx, dz) + (h - 0.33) * 0.05; p.egim = Math.atan2(dy, l); p.yol = h * 5; const it = this.kaydir.get(pNo); if (it) { p.x = it.x; p.y = it.y; p.z = it.z; p.aci = it.aci; } if (!it && this.parkYok.some(([a, b, c, d, r]) => { const u = c - a, v = d - b, k = Math.max(0, Math.min(1, ((p.x - a) * u + (p.z - b) * v) / (u * u + v * v || 1))); return (p.x - a - u * k) ** 2 + (p.z - b - v * k) ** 2 < r * r; })) continue; if (this.otobus && durakOnu(this.otobus, p.x, p.z)) continue; if (this.isBos?.length && this.isBos.some(q => (p.x - q[0]) ** 2 + (p.z - q[1]) ** 2 < q[2] * q[2])) continue; if (it || !this.surulen.some(b => Math.abs(b.x - p.x) < 5 && Math.abs(b.z - p.z) < 5)) say++; }
    this.parkSay = say;
  }
  /** Otopark arabalarından yakındakiler, en yakından başlayarak */
  _sabitKur(kam) { const d = p => (p.x - kam.x) ** 2 + (p.z - kam.z) ** 2; this.sabitYer = [kam.x, kam.z]; this.sabitYakin = this.sabit.filter(p => d(p) < SABIT_R * SABIT_R).sort((a, b) => d(a) - d(b)).slice(0, this.sabitPay); }
  /** bos: [x, z, yarıçapın karesi] içindeki akan araçlar o karede çizilmez (ara sahnede boş kalan yol); null: herkes görünür */
  guncelle(kam, dt) {
    const yer = kam.y - this.Y(kam.x, kam.z), yuksek = yer > 1400; this.grup.visible = !yuksek; if (yuksek) { if (this.farNokta) this.farNokta.visible = false; return; }
    const gece = evren[3], w = this.far, ag = this.ag, hedef = Math.max(560, Math.min(this.menzil, 500 + yer * 2.4)); this.zaman += dt; this.menzilK = this.menzilK === undefined ? hedef : this.menzilK + (hedef - this.menzilK) * Math.min(1, dt); const M2 = (this.menzilK * 1.15) ** 2, on = this.c1 ||= {}, ar = this.c2 ||= {}; let isik = 0; this.hareket = false; ag.basla(); this.tramlar.length = 0; for (const t of this.tram.t) if (Math.abs(t.x - kam.x) < 341 && Math.abs(t.z - kam.z) < 341) this.tramlar.push(t);
    // kaç araç olacağı, menzildeki çarşı yolunun uzunluğuna bağlıdır; ışınlanınca çevre hemen dolar
    if (!this.kamO || Math.hypot(kam.x - this.kamO[0], kam.z - this.kamO[1]) > 300) this.ilk = false; (this.kamO ||= [0, 0])[0] = kam.x; this.kamO[1] = kam.z; if (!this.ilk || (this.sayK = (this.sayK || 0) + 1) % 20 === 0) { let n = 0; for (const e of this.carsi) if (Math.hypot(e.x - kam.x, e.z - kam.z) < this.menzilK) n++; this.tavan = Math.min(this.sayi, Math.round(n * this.yogun)); } this.dolu = 0; for (const a of this.a) { if (a.o && !a.hat) this.dolu++; if (!this.ilk) a.ara = 0; } this.otobus?.kare(dt); this._isAraclari(dt);
    for (const a of this.a) {
      const x0 = a.x, z0 = a.z; let uz2 = (a.x - kam.x) ** 2 + (a.z - kam.z) ** 2; if (a.hat) { if (!this.otobus.adim(a, dt, kam, uz2, M2)) continue; } else if (!a.o || uz2 > M2 || uz2 > 62500 && a.x < 1e8 && carsiUzak(a.x, a.z) > 0) { if (!this._tasi(a, kam, !this.ilk)) { a.x = 1e9; continue; } uz2 = M2 / 2; } else if (dt > 0 && !this._sur(a, dt, kam, uz2)) { a.x = 1e9; continue; }
      if (a.hat || a.s !== a.yerS || a.ser !== a.yerSer || a.egri !== a.yerEgri || a.gec || a.kay) {   // ışıkta bekleyen araç yerinden oynamaz: yeri, yönü ve eğimi bir önceki karedekidir (otobüs dururken de dönüşünü tamamlar)
        const yb = a.b === 4 ? 2.95 : a.b === 3 ? 1.85 : 1.3; this._iz(a, yb, on); this._iz(a, -yb, ar); const dx = on.x - ar.x, dy = on.y - ar.y, dz = on.z - ar.z, l = Math.hypot(dx, dz) || 1; a.x = (on.x + ar.x) / 2; a.y = (on.y + ar.y) / 2; a.z = (on.z + ar.z) / 2; if (l > 0.2) { a.dx = dx / l; a.dz = dz / l; a.aci = Math.atan2(dx, dz) - a.egri; a.egim = Math.atan2(dy, l); if (a.hat) this.otobus.yumusat(a, dt); }
        a.yerS = a.gec || a.kay ? NaN : a.s; a.yerSer = a.ser; a.yerEgri = a.egri; if (a.kay) this._savruk(a, dt);
      }
      const vx = dt > 0 ? (a.x - x0) / dt : 0, vz = dt > 0 ? (a.z - z0) / dt : 0; a.kod = Math.abs(vx) + Math.abs(vz) < 60 ? hizKodu(vx, vz) : 0;   // bu karede gerçekten alınan yol; başka yola taşınan araçta 0
      const kz = (a.x - kam.x) ** 2 + (a.y - kam.y) ** 2 + (a.z - kam.z) ** 2, yk = kz < GOLGE_UZ2; if (this.bos && (a.x - this.bos[0]) ** 2 + (a.z - this.bos[1]) ** 2 < this.bos[2]) continue; if (!a.gizli) /* yerine ayrıntılısı çiziliyor: otobus-oyun.js */ ag.yaz(a, kz); if (yk && a.v > 0.5) this.hareket = true;
      if (gece > 0.05) { const B = BICIM[a.b], f = B.L / 2 + 0.06, h = a.b === 4 ? 0.72 : a.b === 3 ? 0.9 : 0.68, kf = 1 + a.fren * 0.8;
        if (yk) for (let v = B.W * 0.76, k = 0; k < 2; k++, v = -v) { lamba(w, isik++, a, f, v, h, 1.0, 0.94, 0.8, 1.25); lamba(w, isik++, a, -f, v, h + 0.12, 0.6 * kf, 0.03, 0.02, 0.75 + a.fren * 0.35); } else { lamba(w, isik++, a, f, 0, h, 1.2, 1.12, 0.92, 2.6); lamba(w, isik++, a, -f, 0, h + 0.12, 1.1 + a.fren, 0.05, 0.03, 1.7 + a.fren * 0.6); } }   // yakında dört lamba, uzakta önde ve arkada birer nokta
    }
    this.ilk = true; if (this.parkli.length) { if (yer < 520) { if ((kam.x - this.parkYer[0]) ** 2 + (kam.z - this.parkYer[1]) ** 2 > 3600) this._parkKur(kam); if (this.oteki?.length && (this.otK = (this.otK || 0) + 1) % 15 === 0) for (const q of this.oteki) if (q.L > 5.4) this._altBos(q); for (let i = 0; i < this.parkSay; i++) { const p = this.parkli[i]; if (this.ayrinti.size && this.ayrinti.has(p.no)) continue; if (this.alinan.size && this.alinan.has(p.no)) continue; ag.yaz(p, (p.x - kam.x) ** 2 + (p.y - kam.y) ** 2 + (p.z - kam.z) ** 2); } } else this.parkYer[0] = 1e9; }
    if (this.sabitPay && yer < 520) { if ((kam.x - this.sabitYer[0]) ** 2 + (kam.z - this.sabitYer[1]) ** 2 > 3600) this._sabitKur(kam); for (const p of this.sabitYakin) ag.yaz(p, (p.x - kam.x) ** 2 + (p.y - kam.y) ** 2 + (p.z - kam.z) ** 2); }
    ag.bitir(); isik += this.tram.guncelle(kam, dt, w, isik); if (this.tram.hareket) this.hareket = true;
    if (this.farNokta) { this.farNokta.visible = gece > 0.05; this.farNokta.geometry.setDrawRange(0, isik); if (gece > 0.05) this.farNokta.userData.tampon.needsUpdate = true; }
  }
}
