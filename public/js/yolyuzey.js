// Sürülen aracın bastığı yüzey: arazi, yollar, köprüler, rampalar, toprak dolgular ve dalış alt geçitleri. DOM ve sahne bilmez.
// Kotlar ekrandaki ağla aynı kuralla bulunur (sehir-isci.js yollar(), uzakyol.js, altgecit.js); oralardaki sayı değişirse burası da değişir.
import { paketAc } from './paket.js';
const KARE = 32, DERIN = 6.2, TAVAN = 0.95, KORKULUK = 0.85, AG_ADIM = 5;
const kir = (v, a, b) => Math.min(b, Math.max(a, v)), anahtar = (i, j) => i * 73856 + j, yumusak = t => t * t * (3 - 2 * t);
const KOPRU = 1, UZAK = 2, KORK = 4, ILK = 8, SON = 16, TEK = 32, YANI = 64, KW = [2.6, 3.6, 3.2, 2.4, 1.7];   // TEK: tek yönlü ana yol (solunda refüj olabilir), YANI: kaldırımı ya da banketi var

export const KARO = 20;   // çarpışma karosunun kenarı (m)
export class YolYuzey {
  /** arazi(x, z): yolların oturduğu ham arazi; zemin(x, z): yolsuz yerde basılan kot (pist, Alaeddin Tepesi dâhil); kent(x, z): kaldırım var mı */
  constructor({ arazi, zemin = arazi, kent = null }) {
    this.arazi = arazi; this.zemin = zemin; this.kent = kent; this.p = []; this.kare = new Map(); this.dalis = []; this.dKare = new Map(); this.duvar = []; this.wKare = new Map(); this.serit = []; this.sKare = new Map(); this.yer = this.delik = false; this.n = 0; this.hazir = false;
    /** kot() son bulduğu yüzey: tur 0 arazi, 1 yol, 2 dolgu şevi, 3 alt geçit; h yolun araziden yüksekliği, w yarı en, u çizgiye uzaklık, nx nz çizgiden dışa yön */
    this.s = { tur: 0, no: -1, h: 0, w: 0, u: 0, nx: 0, nz: 0, yol: -1 };
  }
  /** Y: paketAc edilmiş yol.bin ya da yol_uzak.bin. yolYok: çizilmeyen köprüler [x, z, yarıçap] ve iki ucu verilen yollar [x, z, pay, x2, z2]. nefes: uzun işi bölen bekleme (tarayıcı takılmasın) */
  async ekle(Y, { uzak = false, ray = false, yolYok = [], nefes = null } = {}) {
    let t0 = performance.now(); for (let i = 0; i < Y.sinif.length; i++) {
      if (nefes && i % 32 === 31 && performance.now() - t0 > 7) { await nefes(); t0 = performance.now(); } const s = ray ? 12 : Y.sinif[i], w = Y.gen[i] / 8, kopru = Y.bayrak[i] & 2, b0 = Y.bas[i], b1 = Y.bas[i + 1]; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1]; const X = [], H = []; let en = 0;
      for (let k = b0; k < b1; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; if (X.length && Math.hypot(x / 10 - X.at(-2), z / 10 - X.at(-1)) < 0.05) continue; X.push(x / 10, z / 10); H.push(Y.yk[k] / 10); en = Math.max(en, Y.yk[k] / 10); } const m = H.length; if (m < 2) continue;
      if (!uzak && yolYok.some(c => c.length > 3 ? Math.hypot(X[0] - c[0], X[1] - c[1]) < c[2] && Math.hypot(X.at(-2) - c[3], X.at(-1) - c[4]) < c[2] : kopru && H.every((_, k) => Math.hypot(X[k * 2] - c[0], X[k * 2 + 1] - c[1]) < c[2]))) continue;
      const kal = ray ? 0.34 : uzak ? 0.42 - Math.min(s, 6) * 0.018 : s === 11 ? 0.15 : 0.32 - s * 0.018, no = this.n++;
      for (let k = 1; k < m; k++) this._parca(X[k * 2 - 2], X[k * 2 - 1], X[k * 2], X[k * 2 + 1], H[k - 1], H[k], w, kal, (kopru ? KOPRU : 0) | (uzak ? UZAK : 0) | (uzak && s === 0 && !kopru ? KORK : 0) | (k === 1 ? ILK : 0) | (k === m - 1 ? SON : 0) | (!uzak && s <= 3 && Y.bayrak[i] & 1 ? TEK : 0) | (!uzak && s <= 4 ? YANI : 0), no, s);
      if (uzak ? kopru : en > 0.25) this._seritEkle(X, H, w, kal, (kopru ? KOPRU : 0) | (uzak ? UZAK : 0));
    } return this;
  }
  _parca(ax, az, bx, bz, ha, hb, w, kal, bay, no, s) {
    const i = this.p.length; this.p.push(ax, az, bx, bz, ha, hb, w, kal, bay, no, bay & UZAK ? NaN : s, NaN); const pay = bay & TEK ? w + 21 : bay & YANI ? w + 4 : bay & UZAK && !(bay & KOPRU) ? w + 0.9 + Math.max(ha, hb) * 1.8 + 1 : w + 1;   // dolgunun şevi de aranır
    this._kareler(ax, az, bx, bz, pay, this.kare, i);
  }
  /** Kalın çizginin değdiği kareler */
  _kareler(ax, az, bx, bz, pay, M, v) {
    const i0 = Math.floor((Math.min(ax, bx) - pay) / KARE), i1 = Math.floor((Math.max(ax, bx) + pay) / KARE), j0 = Math.floor((Math.min(az, bz) - pay) / KARE), j1 = Math.floor((Math.max(az, bz) + pay) / KARE), dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, R = KARE * 0.7072 + pay;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const x = (i + 0.5) * KARE, z = (j + 0.5) * KARE, t = kir(((x - ax) * dx + (z - az) * dz) / l2, 0, 1); if ((ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2 > R * R) continue; const s = anahtar(i, j), l = M.get(s); l ? l.push(v) : M.set(s, [v]); }
  }
  /** altgecit.json: t 0 tünel, 1 iniş rampası (derinden yüzeye), 2 üstü açık derin parça */
  dalisEkle(liste) { for (const _ of this.dalisAdim(liste)); return this; }
  /** Aynı iş geçit geçit: oyun sürerken aralara kare girer */
  *dalisAdim(liste) {
    const ici = dalisIci(liste); for (const o of liste) {
      const n = o.n, L = [0]; for (let i = 2; i < n.length; i += 2) L.push(L.at(-1) + Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1])); const boy = L.at(-1), m = Math.max(2, Math.ceil(boy / AG_ADIM)), w = o.g / 2;
      const al = s => { s = kir(s, 0, boy); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), a = i * 2; return [n[a - 2] + (n[a] - n[a - 2]) * t, n[a - 1] + (n[a + 1] - n[a - 1]) * t]; }; let on = null;
      const U = []; for (let k = 0; k <= m; k++) U.push(boy * k / m); dalisBol(U, u => al(u), ici, o, w); for (let k = 0; k < U.length; k++) {
        const u = U[k], a = al(u - 2.5), b = al(u + 2.5), p = al(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, d = o.t === 1 ? DERIN * (1 - yumusak(u / boy)) : DERIN, q = { x: p[0], z: p[1], nx, nz, d, ys: this.arazi(p[0] - nx * w, p[1] - nz * w), yg: this.arazi(p[0] + nx * w, p[1] + nz * w) };
        if (on) { const i = this.dalis.length; this.dalis.push({ a: on, b: q, w, t: o.t }); this._kareler(on.x, on.z, q.x, q.z, w + 1, this.dKare, i);
          for (const y of [-1, 1]) { if (ici((on.x + on.nx * w * y + q.x + q.nx * w * y) / 2, (on.z + on.nz * w * y + q.z + q.nz * w * y) / 2, o)) continue; const A = y < 0 ? 'ys' : 'yg', ya = Math.min(on[A] - on.d, q[A] - q.d); if (o.t === 0) this._duvar(on.x + on.nx * w * y, on.z + on.nz * w * y, q.x + q.nx * w * y, q.z + q.nz * w * y, ya, Math.min(on[A], q[A]) - TAVAN); else if (Math.max(on.d, q.d) > 0.3) this._duvar(on.x + on.nx * w * y, on.z + on.nz * w * y, q.x + q.nx * w * y, q.z + q.nz * w * y, ya, Math.max(on[A], q[A]) + KORKULUK * Math.min(1, Math.max(on.d, q.d) / 1.3)); } }
        if (o.t === 0 && (k === 0 || k === U.length - 1)) this._duvar(q.x - nx * w, q.z - nz * w, q.x + nx * w, q.z + nz * w, Math.min(q.ys, q.yg) - TAVAN - 0.35, Math.max(q.ys, q.yg) + KORKULUK + 0.15);   // tünel ağzının üstündeki korkuluk
        on = q;
      } yield;
    }
  }
  _duvar(ax, az, bx, bz, alt, ust) { const i = this.duvar.length; this.duvar.push([ax, az, bx, bz, alt, ust]); this._kareler(ax, az, bx, bz, 0.5, this.wKare, i); }
  duvarlar(x, z) { return this.wKare.get(anahtar(Math.floor(x / KARE), Math.floor(z / KARE))); }
  bitir() { this.p = Float64Array.from(this.p); this.hazir = true; return this; }
  /** i. parçanın t oranındaki yüzey kotu (x, z: bakılan nokta) */
  _yolKot(i, t, x, z) {
    const P = this.p, h = P[i + 4] + (P[i + 5] - P[i + 4]) * t; if (P[i + 8] & UZAK) { if (P[i + 10] !== P[i + 10]) { P[i + 10] = this.arazi(P[i], P[i + 1]) + P[i + 4]; P[i + 11] = this.arazi(P[i + 2], P[i + 3]) + P[i + 5]; } return P[i + 10] + (P[i + 11] - P[i + 10]) * t + P[i + 7]; }
    if (h <= 0.001) return this.arazi(x, z) + P[i + 7]; const o = this.arazi(P[i] + (P[i + 2] - P[i]) * t, P[i + 1] + (P[i + 3] - P[i + 1]) * t), k = h >= 0.3 ? 1 : h / 0.3; return (k < 1 ? this.arazi(x, z) * (1 - k) + o * k : o) + h + P[i + 7];
  }
  /** Ana yolun emniyet şeridi (sehir-isci.js sagEk, solEk) */
  _serit(b, s, sag, x, z) { const k = this.kent ? this.kent(x, z) : true; return s === 0 && b & TEK ? (k ? 0.3 : sag ? 2.2 : 0.6) : s === 0 || !k ? 0.5 : 0; }
  /** (x, z)'de `ust`ten yüksek olmayan en yüksek sürülebilir yüzey. Köprünün altındayken üstteki tabliye, tünelin içindeyken arazi seçilmez. Ayrıntısı this.s içindedir */
  kot(x, z, ust) {
    const s = this.s, yer_ = this.yer, k = anahtar(Math.floor(x / KARE), Math.floor(z / KARE)); s.tur = 0; s.no = s.yol = -1; s.h = s.w = s.u = 0; let en = -1e9, delik = false, yan = 0, rx = 0, rz = 0, ref = false;
    const D = this.dKare.get(k); if (D) for (const i of D) { const o = this.dalis[i], { a, b } = o, dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, t = ((x - a.x) * dx + (z - a.z) * dz) / l2; if (t < -0.02 || t > 1.02) continue; const nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, v = (x - a.x - dx * t) * nx + (z - a.z - dz * t) * nz; if (Math.abs(v) > o.w) continue;
      const q = (v / o.w + 1) / 2, ya = a.ys + (a.yg - a.ys) * q, yb = b.ys + (b.yg - b.ys) * q, d = a.d + (b.d - a.d) * t, y = ya + (yb - ya) * t + 0.3 - d; if (o.t !== 0 && d > 0.2) delik = true; if (yer_) continue; if (y <= ust && y > en || o.t !== 0 && d > 0.2) { en = y; s.tur = 3; s.no = i; s.h = -d; s.w = o.w; s.u = v; } }
    this.delik = delik; if (yer_ && delik) return NaN; const yer = this.zemin(x, z), L = this.kare.get(k); if (!delik && yer <= ust && yer > en) { en = yer; s.tur = 0; }
    if (L) { const P = this.p; for (const i of L) {
      const ax = P[i], az = P[i + 1], dx = P[i + 2] - ax, dz = P[i + 3] - az, l2 = dx * dx + dz * dz, w = P[i + 6], b = P[i + 8]; let t = ((x - ax) * dx + (z - az) * dz) / l2; if (t < 0) { if (b & ILK && t * t * l2 > 0.16) continue; t = 0; } else if (t > 1) { if (b & SON && (t - 1) ** 2 * l2 > 0.16) continue; t = 1; }
      const ex = x - ax - dx * t, ez = z - az - dz * t, u2 = ex * ex + ez * ez; if (yer_ && (b & UZAK ? b & KOPRU : P[i + 4] + (P[i + 5] - P[i + 4]) * t > 0.25)) continue; if (delik && P[i + 4] + (P[i + 5] - P[i + 4]) * t < 1) continue;   // alt geçidin üstünden yalnız köprü geçer
      if (u2 <= w * w || !(b & UZAK) && P[i + 10] <= 1 && u2 <= (w + 2.2) ** 2 && u2 <= (w + this._serit(b, P[i + 10], ez * dx - ex * dz > 0, x, z)) ** 2) { const y = this._yolKot(i, t, x, z); if (y <= ust && y > en) { en = y; s.tur = 1; s.no = i; s.yol = P[i + 9]; s.h = P[i + 4] + (P[i + 5] - P[i + 4]) * t; s.w = w; s.u = Math.sqrt(u2); s.nx = ex / (s.u || 1); s.nz = ez / (s.u || 1); } }
      else if (b & YANI) { const h = P[i + 4] + (P[i + 5] - P[i + 4]) * t, S = P[i + 10], u = Math.sqrt(u2); if (h > 0.25) continue; if (u < w + KW[S]) { const kt = this.kent && this.kent(x, z); if (kt || S <= 3 && u < w + (S <= 2 ? 1.7 : 1.1)) yan = Math.max(yan, kt ? 0.12 : 0.08); } if (b & TEK && ez * dx - ex * dz < 0) { const l = Math.sqrt(l2), qx = dx / l, qz = dz / l; if (rx * qx + rz * qz < -0.8) ref = true; else if (!rx && !rz) { rx = qx; rz = qz; } } }
      else if (b & UZAK && !(b & KOPRU)) { const u = Math.sqrt(u2), d = u - w - 0.9, y0 = this._yolKot(i, t, x, z) - 0.07, y = d <= 0 ? y0 : y0 - d / 1.7; if (y > yer && y <= ust && y > en) { en = y; s.tur = 2; s.no = i; s.yol = P[i + 9]; s.h = P[i + 4]; s.w = w; s.u = u; s.nx = ex / u; s.nz = ez / u; } }
    } } if (s.tur === 0 && (yan || ref)) { const y = this.arazi(x, z) + (ref ? 0.2 : yan); if (y > en && y <= ust) en = y; }   // kaldırım, banket, refüj
    return en > -1e8 ? en : (s.tur = 0, yer);
  }
  /** Yerdeki kot: arazi, düz yollar, kaldırım, dolgu. Yükselen yol ve köprü (serit'te) ile alt geçidin içi (dalis'te) burada yoktur; üstü açık alt geçitte NaN (delik) */
  taban(x, z) { this.yer = true; const y = this.kot(x, z, 1e9); this.yer = false; return this.delik ? NaN : y; }
  /** Yükselen yol çizgileri: her biri ortası, iki kenarı ve kotu olan kesitler. Çarpışma ağı bundan kurulur */
  _seritEkle(X, H, w, kal, bay) {
    const m = H.length, l = []; for (let k = 0; k < m; k++) { const a = Math.max(0, k - 1), b = Math.min(m - 1, k + 1), yon = (p, q) => { const x = X[q * 2] - X[p * 2], z = X[q * 2 + 1] - X[p * 2 + 1], u = Math.hypot(x, z) || 1; return [x / u, z / u]; }, d0 = a < k ? yon(a, k) : yon(k, b), d1 = b > k ? yon(k, b) : d0, nx = -(d0[1] + d1[1]), nz = d0[0] + d1[0], u = Math.hypot(nx, nz) || 1, es = 1 / Math.max(0.5, (-nx * d0[1] + nz * d0[0]) / u); l.push([X[k * 2], X[k * 2 + 1], H[k], nx / u * es, nz / u * es]); }
    for (let k = 1; k < m; k++) { const A = l[k - 1], B = l[k]; if (Math.max(A[2], B[2]) <= 0.25) continue; const boy = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.ceil(boy / 6)); let on = null; for (let i = 0; i <= n; i++) { const t = i / n, q = A.map((v, j) => v + (B[j] - v) * t), y = bay & UZAK ? (this.arazi(A[0], A[1]) + A[2]) * (1 - t) + (this.arazi(B[0], B[1]) + B[2]) * t + kal : this.arazi(q[0], q[1]) + q[2] + kal, c = { x: q[0], z: q[1], h: q[2], nx: q[3], nz: q[4], y }; if (on) { const no = this.serit.length; this.serit.push({ a: on, b: c, w, kopru: !!(bay & KOPRU), kork: !!(bay & (KOPRU | KORK)) || q[2] > 0.8 }); const s = anahtar(Math.floor((on.x + c.x) / 2 / KARO), Math.floor((on.z + c.z) / 2 / KARO)), g = this.sKare.get(s); g ? g.push(no) : this.sKare.set(s, [no]); } on = c; } }
  }
}

/** Bütün yol ağından yüzeyi kurar (yaklaşık bir saniyelik iş, parça parça). al(ad, tür): veri dosyası okur; D: bina.bin. Arabalar, yürüyen kişi ve hikâye aynı yüzeyi kullanır */
export async function yuzeyYukle({ al, D, arazi, zemin, yolYok = [], nefes = () => new Promise(r => setTimeout(r, 4)) }) {
  const [yol, ray, uzak, alt] = await Promise.all([al('yol.bin'), al('ray.bin'), al('yol_uzak.bin'), al('altgecit.json', 'json')]); await nefes(); const Y = new YolYuzey({ arazi, zemin, kent: kentKur(D) }); await nefes(); await Y.ekle(paketAc(yol), { yolYok, nefes }); await Y.ekle(paketAc(ray), { ray: true, nefes }); await Y.ekle(paketAc(uzak), { uzak: true, nefes }); await nefes(); let t0 = performance.now(); for (const _ of Y.dalisAdim(alt)) if (performance.now() - t0 > 5) { await nefes(); t0 = performance.now(); } await nefes(); return Y.bitir();
}
/** Yürüyen kişinin, görev araçlarının ve ara sahnelerin zemini: (x, z)'de ekranda görünen yüzey (yol araziden 0,2–0,32 m, ray döşemesi 0,34 m, kaldırım 0,12 m yüksektir). Üstü açık alt geçitte arazi kotu döner.
 *  .yol: yol payı içinde; .ham: arazi; .yuzey: YolYuzey; .yumusak: kamera için, bordürü üç metreye yayar */
export function yolluZemin(Y, ham) {
  const f = (x, z) => { const y = Y.taban(x, z); return y === y ? y : ham(x, z); }, pay = (x, z) => f(x, z) - ham(x, z), C = [[0, 0], [0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75], [1.06, 1.06], [-1.06, 1.06], [1.06, -1.06], [-1.06, -1.06]];
  return Object.assign(f, { yol: true, ham, yuzey: Y, yumusak: (x, z) => { let t = 0; for (const [a, b] of C) t += Math.min(0.4, pay(x + a, z + b)); return ham(x, z) + t / C.length; } });
}

/** Kent içi mi: 48 m'lik kare ile çevresinde en az 5 bina (sehir-isci.js kentte ile aynı). D: bina.bin */
export function kentKur(D) { const H = 48, kara = (x, z) => Math.floor(x / H) * 8192 + Math.floor(z / H), m = new Map(); for (let i = 0; i < D.yuk.length; i++) { const k = kara(D.mer[i * 2] / 10, D.mer[i * 2 + 1] / 10); m.set(k, (m.get(k) || 0) + 1); } return (x, z) => { let t = 0; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) t += m.get(kara(x + a * H, z + c * H)) || 0; return t >= 5; }; }

/** Alt geçitlerin birleştiği yer: (x, z) `kendi` dışındaki bir geçidin derin yerinde, duvarlarının arasında mı. Oradaki yan duvar yolu keserdi */
export function dalisIci(liste) {
  const K = liste.map(o => { const X = o.n.filter((_, i) => !(i & 1)), Z = o.n.filter((_, i) => i & 1), L = [0]; for (let i = 1; i < X.length; i++) L.push(L[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1])); return { o, X, Z, L, w: o.g / 2 - 0.25, a: Math.min(...X) - 4, b: Math.max(...X) + 4, c: Math.min(...Z) - 4, d: Math.max(...Z) + 4 }; });
  return (x, z, kendi) => { for (const k of K) { if (k.o === kendi || x < k.a || x > k.b || z < k.c || z > k.d) continue; const { X, Z, L } = k; for (let i = 1; i < X.length; i++) { const dx = X[i] - X[i - 1], dz = Z[i] - Z[i - 1], l = L[i] - L[i - 1] || 1, t = ((x - X[i - 1]) * dx + (z - Z[i - 1]) * dz) / l; if (t < 0 || t > l || Math.abs((x - X[i - 1]) * dz - (z - Z[i - 1]) * dx) / l > k.w) continue; if (k.o.t !== 1 || (L[i - 1] + t) / L.at(-1) < 0.5) return true; } } return false; };
}
/** Birleşme yerinde kesitleri sıklaştırır: iki geçidin duvarları tam ayrıldıkları yerde başlasın. U: baştan uzaklıklar (yerinde değişir), al(u) → [x, z] */
export function dalisBol(U, al, ici, o, w) { for (let i = U.length - 1; i > 0; i--) { const a = U[i - 1], b = U[i], p = al(a), q = al(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l * w, nz = (q[0] - p[0]) / l * w; let ic = false; for (const f of [0, 0.25, 0.5, 0.75, 1]) for (const y of [-1, 1]) ic ||= ici(p[0] + (q[0] - p[0]) * f + nx * y, p[1] + (q[1] - p[1]) * f + nz * y, o); if (!ic) continue; const n = Math.ceil((b - a) / 0.6), e = []; for (let k = 1; k < n; k++) e.push(a + (b - a) * k / n); U.splice(i, 0, ...e); } return U; }

/** Bulunulan sokağın adı. A: adlar.json { adlar, yer: [ad sırası, sınıf, x, z, açı, boy, …] }. yon: gidiş yönü (rad); yola koşut giden ad yeğlenir */
export function sokakAdi(A, x, z, yon = null, uzak = [60, 45, 28, 18]) {
  if (!A?.yer) return ''; const { adlar, yer } = A; let en = 1e9, ad = ''; for (let i = 0; i < yer.length; i += 6) { const dx = x - yer[i + 2], dz = z - yer[i + 3], U = uzak[yer[i + 1]] || 18, b = yer[i + 5] / 2 + U; if (dx > b || dx < -b || dz > b || dz < -b) continue; const c = yer[i + 4] * Math.PI / 180, u = dx * Math.cos(c) + dz * Math.sin(c), v = -dx * Math.sin(c) + dz * Math.cos(c); let d = Math.hypot(Math.max(0, Math.abs(u) - yer[i + 5] / 2) * 0.6, v); if (yon !== null) d += 26 * (1 - Math.abs(Math.sin(yon) * Math.cos(c) - Math.cos(yon) * Math.sin(c))); if (d < U && d < en) { en = d; ad = adlar[yer[i]]; } } return ad;
}
