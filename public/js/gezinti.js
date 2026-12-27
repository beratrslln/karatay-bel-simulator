// Çarşıda ve meydanda gezinenlerin aklı: kaldırım ağı ve yürüyüş. Çizim ve three bilmez.
// Kaldırımlar yol çizgilerinden çıkarılır; binaya, yapıya ya da başka bir yolun asfaltına düşen yer atılır, köşede birbirine kavuşan kaldırımlar bağlanır. Kimse yola inmez.
// Çarşıdakiler oyuncunun çevresinde yaşar: uzakta kalan, görünmediği bir anda yakındaki bir kaldırıma taşınır. Böylece az kişiyle sokak boş kalmaz.
const KW = [2.6, 3.6, 3.2, 2.4, 1.7], ADIM = 4, KARE = 40, PI = Math.PI, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, no = (x, z) => Math.floor(x / KARE) * 65536 + Math.floor(z / KARE);
/** Bina tabanlarından "burası dolu mu" sorusu. o: { t: [x, z, yarıçap, tepe, ilk köşe, köşe sayısı] * bina, n: köşeler } (eleme.js, goz.o). kutular(x, z): önemli yapıların kutuları */
export function dolulukKur(o, kutular = null, sinir = null) {
  const g = new Map(); if (o) for (let i = 0; i < o.t.length; i += 6) { const [x, z, r] = [o.t[i], o.t[i + 1], o.t[i + 2] + 1]; if (sinir && sinir(x, z) > r) continue; for (let a = Math.floor((x - r) / KARE); a <= Math.floor((x + r) / KARE); a++) for (let b = Math.floor((z - r) / KARE); b <= Math.floor((z + r) / KARE); b++) { const k = a * 65536 + b, l = g.get(k); l ? l.push(i) : g.set(k, [i]); } }
  return (x, z, pay = 0.45) => {
    for (const i of g.get(no(x, z)) || []) { const { t, n } = o; if (Math.hypot(t[i] - x, t[i + 1] - z) > t[i + 2] + pay) continue; const b = t[i + 4], m = t[i + 5]; let ic = false; for (let k = 0, j = m - 1; k < m; j = k++) { const ax = n[(b + j) * 2], az = n[(b + j) * 2 + 1], bx = n[(b + k) * 2], bz = n[(b + k) * 2 + 1]; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) ic = !ic; const dx = bx - ax, dz = bz - az, u = sik(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); if ((x - ax - dx * u) ** 2 + (z - az - dz * u) ** 2 < pay * pay) return true; } if (ic) return true; }
    if (kutular) for (const k of kutular(x, z)) { const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a + pay && Math.abs(dx * k.sn + dz * k.cs) < k.b + pay) return true; } return false;
  };
}
/** yol.bin'den (paket.js) çarşının yolları */
export function yollariOku(Y, sinir) { const o = []; for (let i = 0; i < Y.sinif.length; i++) { let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1], ic = false; const n = [], s = Y.sinif[i]; if (s > 8 || Y.bayrak[i] & 2 || sinir(x / 10, z / 10) > 3000) continue; for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; n.push(x / 10, Y.yk[k] / 10, z / 10); ic ||= sinir(x / 10, z / 10) < 80; } if (ic && n.length >= 6) o.push({ s, gen: Y.gen[i] / 4, tek: !!(Y.bayrak[i] & 1), n }); } return o; }
const asfaltKare = Y => { const g = new Map(); for (const c of Y) if (c.s <= 4) for (let i = 3; i < c.n.length; i += 3) { const ax = c.n[i - 3], az = c.n[i - 1], bx = c.n[i], bz = c.n[i + 2], b = Math.hypot(bx - ax, bz - az) || 1, w = c.gen / 2, s = [ax, az, bx, bz, w, c.tek, (bx - ax) / b, (bz - az) / b]; for (let p = Math.floor((Math.min(ax, bx) - w - 1) / KARE); p <= Math.floor((Math.max(ax, bx) + w + 1) / KARE); p++) for (let q = Math.floor((Math.min(az, bz) - w - 1) / KARE); q <= Math.floor((Math.max(az, bz) + w + 1) / KARE); q++) { const k = p * 65536 + q, l = g.get(k); l ? l.push(s) : g.set(k, [s]); } }
  return (x, z, pay = 0.35) => { for (const s of g.get(no(x, z)) || []) { const dx = s[2] - s[0], dz = s[3] - s[1], t = sik(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1)); if ((x - s[0] - dx * t) ** 2 + (z - s[1] - dz * t) ** 2 < (s[4] + pay) ** 2) return s; } return null; }; };
/** Yürüme zincirleri: ana yolların kaldırımları (sınıf 0-4) ve arabasız dar sokakların kendisi (5-8). Bölünmüş yolun orta refüjü sayılmaz. Uzun iştir: üreteçtir, arada durur; çağıran kare başına bir parça ilerletir.
 *  yollar: [{ s: sınıf, gen: en, tek, n: [x, h, z, …] }], sinir(x, z): bölgeye uzaklık (0: içinde). Sonuç: [{ n: [x, z, …], L: köşelerin yolu, boy, en: yana pay, y: zeminden yükseklik, bag: [baştan geçilenler, sondan geçilenler] }], geçiş: [zincir, uç] */
export function* kaldirimAgi(yollar, dolu, sinir) {
  const asfalt = asfaltKare(yollar), H = [], son = []; let is = 0; const yap = (zi, en, y) => { const n = Float32Array.from(zi.flat()), m = zi.length, L = new Float32Array(m); for (let i = 1; i < m; i++) L[i] = L[i - 1] + Math.hypot(n[i * 2] - n[i * 2 - 2], n[i * 2 + 1] - n[i * 2 - 1]); return { n, L, boy: L[m - 1], en, y, bag: [[], []] }; };
  for (const c of yollar) for (const yan of c.s <= 4 ? [1, -1] : [0]) {
    const kw = KW[c.s] || 0, u = yan ? c.gen / 2 + kw * 0.5 : 0, l = []; let zi = []; const bitir = () => { if (zi.length >= 4) H.push([zi, yan ? Math.max(0.25, kw * 0.5 - 0.45) : Math.max(0.3, c.gen / 2 - 0.7), yan ? 0.125 : 0.325 - c.s * 0.018]); zi = []; };
    // yolun kırık çizgisi eşit aralıklı noktalara bölünür; yan yön komşu parçaların ortalamasıdır
    let kal = 0; for (let i = 3; i < c.n.length; i += 3) { const ax = c.n[i - 3], az = c.n[i - 1], dx = c.n[i] - ax, dz = c.n[i + 2] - az, b = Math.hypot(dx, dz); if (b < 0.01) continue; let t = kal; for (; t < b; t += ADIM) l.push([ax + dx / b * t, az + dz / b * t, c.n[i - 2] + (c.n[i + 1] - c.n[i - 2]) * t / b]); kal = t - b; } const s = c.n.length - 3; l.push([c.n[s], c.n[s + 2], c.n[s + 1]]);
    for (let i = 0; i < l.length; i++) {
      if (++is % 24 === 0) yield; const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], q = Math.hypot(dx, dz) || 1, x = l[i][0] - dz / q * u * yan, z = l[i][1] + dx / q * u * yan, o = zi.at(-1); let kotu = l[i][2] > 0.1 || sinir(x, z) > 0 || dolu(x, z) || !!asfalt(x, z);
      if (!kotu && c.tek && yan) for (let t = 1.5; t < 24; t += 1.5) { const X = x - dz / q * yan * t, Z2 = z + dx / q * yan * t; if (dolu(X, Z2, 0)) break; const e = asfalt(X, Z2, 0); if (e) { kotu = e[5] && (e[6] * dx + e[7] * dz) / q < -0.7; break; } }
      if (kotu || o && (Math.hypot(o[0] - x, o[1] - z) > ADIM * 2.2 || dolu((o[0] + x) / 2, (o[1] + z) / 2))) { bitir(); if (kotu) continue; } zi.push([x, z]); } bitir();
  }
  const acik = (ax, az, bx, bz) => { for (let t = 0.1; t < 1; t += 0.1) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (dolu(x, z, 0.3) || asfalt(x, z, 0.1)) return false; } return true; };
  // bir zincirin ucu ötekinin ortasına çıkıyorsa öteki orada bölünür: sokak ağzından kaldırıma, kaldırımdan sokağa geçilir
  const bol = H.map(() => new Set()); for (const [i, [zi]] of H.entries()) for (const p of [zi[0], zi.at(-1)]) { yield; let en = 81, e = null; for (const [j, [zj]] of H.entries()) { if (j === i) continue; for (let k = 0; k < zj.length; k++) { const d = (zj[k][0] - p[0]) ** 2 + (zj[k][1] - p[1]) ** 2; if (d < en && acik(...p, ...zj[k])) { en = d; e = [j, k]; } } } if (e && e[1] >= 2 && e[1] < H[e[0]][0].length - 2) bol[e[0]].add(e[1]); }
  H.forEach(([zi, en, y], i) => { let a = 0; for (const k of [...bol[i]].sort((p, q) => p - q).concat(zi.length - 1)) { if (k - a < 1) continue; const d = zi.slice(a, k + 1); let bos = en; for (let j = 0; j < d.length; j++) { const p = d[Math.max(0, j - 1)], q = d[Math.min(d.length - 1, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l; for (const s of [1, -1]) for (let t = 0.15; t <= bos; t += 0.15) if (dolu(d[j][0] + nx * t * s, d[j][1] + nz * t * s, 0.4) || asfalt(d[j][0] + nx * t * s, d[j][1] + nz * t * s, 0.15)) bos = t - 0.15; } son.push(yap(d, Math.max(0, bos), y)); a = k; } });
  const uc = son.flatMap((q, i) => [[i, 0, q.n[0], q.n[1]], [i, 1, q.n.at(-2), q.n.at(-1)]]); for (const a of uc) { yield; for (const b of uc) if (a[0] !== b[0] && Math.hypot(a[2] - b[2], a[3] - b[3]) < 13 && acik(a[2], a[3], b[2], b[3])) son[a[0]].bag[a[1]].push([b[0], b[1]]); }
  son.asfalt = asfalt; return son;
}
/** Saklanmış ağı açar (araclar/kaldirim-uret.mjs yazar). kutular(x, z): önemli yapıların kutuları (yaya.js biçimi): içlerine düşen yer atılır. ele(x, z): burada zincir istenmiyorsa true */
export function kaldirimAc(s, kutular = null, ele = null) {
  const Z = [], n = s.en.length; for (let i = 0; i < n; i++) {
    let a = s.bas[i], b = s.bas[i + 1]; const top = b - a; if (kutular || ele) { let en = 0, ea = a, bs = a; for (let k = a; k <= b; k++) { const x = s.nok[k * 2] / 10, z = s.nok[k * 2 + 1] / 10; if (k === b || ele?.(x, z) || kutular?.(x, z).some(q => { const dx = x - q.x, dz = z - q.z; return Math.abs(dx * q.cs - dz * q.sn) < q.a + 0.45 && Math.abs(dx * q.sn + dz * q.cs) < q.b + 0.45; })) { if (k - bs > en) { en = k - bs; ea = bs; } bs = k + 1; } } if (en < top) { a = ea; b = ea + en; } }
    const m = b - a, p = new Float32Array(m * 2), L = new Float32Array(m); for (let k = 0; k < m; k++) { p[k * 2] = s.nok[(a + k) * 2] / 10; p[k * 2 + 1] = s.nok[(a + k) * 2 + 1] / 10; if (k) L[k] = L[k - 1] + Math.hypot(p[k * 2] - p[k * 2 - 2], p[k * 2 + 1] - p[k * 2 - 1]); }
    const bag = [[], []]; for (let u = 0; u < 2; u++) if (m >= 2 && (u ? b === s.bas[i + 1] : a === s.bas[i])) for (let k = s.bagBas[i * 2 + u]; k < s.bagBas[i * 2 + u + 1]; k++) bag[u].push([s.bag[k] >> 1, s.bag[k] & 1]); Z.push({ n: p, L, boy: m > 1 ? L[m - 1] : 0, en: s.en[i] / 100, y: s.y[i] / 1000, bag, kesik: [a !== s.bas[i], b !== s.bas[i + 1]] });
  }
  for (const q of Z) for (const u of [0, 1]) q.bag[u] = q.bag[u].filter(([i, e]) => Z[i].L.length > 1 && !Z[i].kesik[e]); return Z;
}
/** Zincirde s metredeki yer ve yön */
export function zincirde(q, s, c = {}) { const { L, n } = q, m = L.length; let a = 0, b = m - 1; while (b - a > 1) { const k = a + b >> 1; L[k] <= s ? a = k : b = k; } const l = L[b] - L[a] || 1, t = sik((s - L[a]) / l), dx = (n[b * 2] - n[a * 2]) / l, dz = (n[b * 2 + 1] - n[a * 2 + 1]) / l; c.x = n[a * 2] + dx * t * l; c.z = n[a * 2 + 1] + dz * t * l; c.dx = dx; c.dz = dz; return c; }

/** Kişileri yürütür. k: { x, z, a: yön, v: hız (0 duruyor), hiz: yürüme hızı, … } listesi meydan.js'indir; dışarıdan yeri değiştirilen kişiye (hikâye) dokunulmaz */
export class Gezinti {
  /** r: rastgele; uygun(x, z, m): meydanın yürünen yeri; zincir: kaldirimAgi çıktısı ya da null (sonra zincirKoy ile verilir) */
  constructor({ k, r, uygun, zincir = null, sinir = () => 0 }) { this.k = k; this.r = r; this.uygun = uygun; this.Z = null; this.sinir = sinir; this.t = 0; this.onc = k.reduce((t, e) => t + (e.m === null && e.es < 0 ? 1 : 0), 0); this.aday = new Float32Array(16384); this.adayN = 0; this.tavan = 0; this.adayT = -9; this.sokak = true; this.gece = 0; this.uzaklik = 230; this.o = {}; this.zincirKoy(zincir); }
  zincirKoy(z) { this.Z = z?.length ? z : null; this.adayT = -9; }
  /** Meydanda, x, z'den dosdoğru yürünebilecek bir yer */
  hedefBul(k) { const { r } = this; for (let d = 0; d < 14; d++) { const a = r() * 2 * PI, u = 8 + r() * 45, x = k.x + Math.sin(a) * u, z = k.z + Math.cos(a) * u; let ok = true; for (let t = 1; t <= u && ok; t += 1.5) ok = this.uygun(k.x + Math.sin(a) * t, k.z + Math.cos(a) * t, k.m); if (ok && this.uygun(x, z, k.m)) { k.tx = x; k.tz = z; return true; } } return false; }
  _dur(k, sure) { k.v = 0; k.dur = this.t + sure; }
  _yuru(k) { k.v = k.hiz; k.dur = 0; k.tx = NaN; }
  /** Kaldırımda, gözden uzak ya da görünmeyen bir yere koyar */
  _tasi(k, kx, kz, gizli, ilk) {
    const A = this.aday, m = this.adayN; for (let d = 0; d < 6 && m; d++) { const j = Math.floor(this.r() * m) * 2, q = A[j], s = A[j + 1], c = zincirde(this.Z[q], s, this.o), u = Math.hypot(c.x - kx, c.z - kz); if (u > this.uzaklik * 0.95 || u < (ilk ? 6 : 45) || !ilk && u < 150 && !gizli(c.x, c.z)) continue; if (this.k.some(e => e.q >= 0 && !e.giz && (e.x - c.x) ** 2 + (e.z - c.z) ** 2 < 60)) continue; k.q = q; k.s = s; k.yon = this.r() < 0.5 ? 1 : -1; k.giz = false; k.x = c.x; k.z = c.z; k.a = Math.atan2(c.dx * k.yon, c.dz * k.yon); this._yuru(k); return true; } return false;
  }
  /** kam: kamera; gizli(x, z): orada duran görünür mü; ben: yerde gezen oyuncu ya da kamera (yanından geçen yol verir) */
  adim(dt, kam, gizli = () => false, ben = null) {
    const K = this.k, t = this.t += dt, R = this.uzaklik, ilk = !this.kur; this.kur = 1;
    if (this.Z && (this.adayT < 0 || t - this.adayT > 6 || Math.hypot(kam.x - this.ax, kam.z - this.az) > 30)) { const tasindi = this.adayT < 0 || Math.hypot(kam.x - this.ax, kam.z - this.az) > 200; this.adayT = t; this.ax = kam.x; this.az = kam.z; const A = this.aday; let m = 0; if (this.sinir(kam.x, kam.z) < R) for (let q = 0; q < this.Z.length; q++) { const z = this.Z[q]; if (z.boy < 8 || Math.hypot(z.n[0] - kam.x, z.n[1] - kam.z) > R + z.boy) continue; for (let i = 1; i < z.L.length - 1; i += 2) if ((z.n[i * 2] - kam.x) ** 2 + (z.n[i * 2 + 1] - kam.z) ** 2 < R * R && m * 2 < A.length) { A[m * 2] = q; A[m++ * 2 + 1] = z.L[i]; } } this.adayN = m; /* seyrek: 28 m kaldırıma bir küme */ this.tavan = this.sokak ? Math.round(Math.min(m * ADIM * 2 / 28, this.onc) * (1 - 0.6 * this.gece)) : 0; if (tasindi) this.yeni = 1; }
    const hemen = ilk || this.yeni; this.yeni = 0; let say = 0; for (const k of K) if (k.m === null && k.es < 0 && !k.giz && !k.dis) say++;
    for (let i = 0; i < K.length; i++) {
      const k = K[i]; if (k.dis) { if (k.v > 0 && Math.abs(k.x) < 9e4 && k.x === k.sx && k.z === k.sz) k.dis = false; else { k.sx = k.x; k.sz = k.z; continue; } } if (k.x !== k.sx || k.z !== k.sz || k.a !== k.sa) { if (k.v > 0 && Math.abs(k.x) < 9e4) k.tx = NaN; else { k.dis = true; k.giz = k.evde = false; k.sx = k.x; k.sz = k.z; continue; } }
      const L = k.es >= 0 ? K[k.es] : null;
      if (k.m === null && !L) { // çarşıda: uzakta kalan ya da fazla olan çekilir, eksik varsa yenisi gelir
        const u = k.giz ? 1e9 : Math.hypot(k.x - kam.x, k.z - kam.z); if (!k.giz && (u > R || say > this.tavan && (hemen || u > 140 || gizli(k.x, k.z)))) { k.giz = true; say--; } if (k.giz && say < this.tavan && this._tasi(k, kam.x, kam.z, gizli, hemen)) say++; if (k.giz) { this._koy(k, 1e5, k.z); continue; }
      }
      if (L) { this._esli(k, L, dt, i); continue; }
      if (!(dt > 0)) { this._koy(k, k.x, k.z); continue; }
      if (k.dur && t > k.dur) { if (k.m === null || this.hedefBul(k)) { const tx = k.tx, tz = k.tz; this._yuru(k); if (k.m) { k.tx = tx; k.tz = tz; } } else k.dur = t + 5; } if (k.v <= 0) { this._koy(k, k.x, k.z); continue; }
      let hx, hz, yav = 1; if (k.m) { if (!(k.tx === k.tx) && !this.hedefBul(k)) { this._dur(k, 6); this._koy(k, k.x, k.z); continue; } hx = k.tx - k.x; hz = k.tz - k.z; const u = Math.hypot(hx, hz); if (u < 0.6) { if (this.r() < 0.35) this._dur(k, 8 + this.r() * 30); else k.tx = NaN; this._koy(k, k.x, k.z); continue; } yav = sik(0.35 + u * 0.5); }
      else { let q = this.Z[k.q]; if (k.yon > 0 ? k.s >= q.boy - 0.4 : k.s <= 0.4) { const b = q.bag[k.yon > 0 ? 1 : 0]; if (b.length && this.r() < 0.93) { const [y, e] = b[Math.floor(this.r() * b.length)]; k.q = y; k.yon = e ? -1 : 1; k.s = e ? this.Z[y].boy - 0.5 : 0.5; q = this.Z[y]; } else { k.yon = -k.yon; k.s = sik(k.s, 0.5, q.boy - 0.5); if (this.r() < 0.5) { this._dur(k, 4 + this.r() * 12); this._koy(k, k.x, k.z); continue; } } }
        const c = zincirde(q, sik(k.s + k.yon * 2.4, 0, q.boy), this.o), yan = q.en * (0.45 + k.yer * 0.45) * k.yon; hx = c.x - c.dz * yan - k.x; hz = c.z + c.dx * yan - k.z; if (Math.hypot(hx, hz) > 16) { k.giz = true; this._koy(k, 1e5, k.z); continue; } if (this.r() < dt * 0.006) { this._dur(k, 6 + this.r() * 18); this._koy(k, k.x, k.z); continue; } k.s = sik(k.s + k.yon * k.v * dt * Math.max(0, Math.cos(fark(Math.atan2(c.dx * k.yon, c.dz * k.yon), k.a))), 0, q.boy); if (Math.hypot(hx, hz) > 4.5) k.s -= k.yon * k.v * dt; }
      // yaklaşan iki kişi birbirinin sağına kayar; yanındakiyle yürüyen kümesiyle birlikte hesaplanır
      if ((k.x - kam.x) ** 2 + (k.z - kam.z) ** 2 < 6400) { const l = Math.hypot(hx, hz) || 1; hx /= l; hz /= l; const n = Math.sin(k.a), c = Math.cos(k.a); for (let j = 0; j < K.length; j++) { const e = K[j]; if (j === i || e.es === i || e.giz || e.evde) continue; const dx = e.x - k.x, dz = e.z - k.z, u = dx * dx + dz * dz; if (u > 5) continue; const on = dx * n + dz * c; if (on < -0.2) continue; const yan = dx * c - dz * n, b = Math.sqrt(u) || 0.1, f = (2.24 - b) / 2.24; if (Math.abs(yan) > 0.95 && b > 0.95) continue; const s = Math.abs(yan) < 0.12 ? -1 : yan > 0 ? -1 : 1; hx += c * s * f * 1.5 - dx / b * f * 0.3; hz += -n * s * f * 1.5 - dz / b * f * 0.3; if (on > 0 && b < 0.8 && e.v < k.v + 0.05 && Math.abs(yan) < 0.5) yav = Math.min(yav, 0.35 + b * 0.4); } }
      if (ben) { const dx = k.x - ben.x, dz = k.z - ben.z, u = dx * dx + dz * dz; if (u < 5.8) { const y = -Math.sin(k.a) * dx - Math.cos(k.a) * dz; if (y > 0 || u < 0.8) { const b = Math.sqrt(u) || 0.1, f = (2.4 - b) / 2.4, l = Math.hypot(hx, hz) || 1, c = Math.cos(k.a), n = Math.sin(k.a), s = dx * c - dz * n >= 0 ? 1 : -1; hx = hx / l + c * s * f * 2 + dx / b * f * 0.5; hz = hz / l - n * s * f * 2 + dz / b * f * 0.5; if (u < 1) yav *= 0.6; } } }
      this._git(k, hx, hz, dt, yav);
    }
  }
  /** Yön yumuşak döner, adım bakılan yöne atılır: kimse yan yan kaymaz */
  _git(k, hx, hz, dt, yav = 1) { const h = Math.atan2(hx, hz), d = fark(h, k.a), v = k.v * yav * (Math.abs(d) > 1.2 ? 0.35 : 1 - Math.abs(d) * 0.35); k.a += sik(d * 4.5, -2.6, 2.6) * dt; const x = k.x + Math.sin(k.a) * v * dt, z = k.z + Math.cos(k.a) * v * dt; if (k.m && !this.uygun(x, z, k.m) && this.uygun(k.x, k.z, k.m)) { k.tx = NaN; this._koy(k, k.x, k.z); return; } this._koy(k, x, z); }
  /** Yanındakiyle yürüyen: öncünün yanındaki yerini korur, dar kaldırımda arkasına geçer; o durunca karşısına gelip yüzünü döner */
  _esli(k, L, dt, i) {
    if (L.giz || L.dis) { k.giz = !!L.giz; if (L.giz) this._koy(k, 1e5, k.z); else this._koy(k, k.x, k.z); k.v = 0; return; }
    const c = Math.cos(L.a), s = Math.sin(L.a), son = k.es < i - 1, dar = k.m === null && this.Z ? Math.min(1, this.Z[L.q].en / 0.5) : 1; let [yan, on] = k.yerE; k.giz = false;
    if (L.v <= 0) { on = k.cocuk ? 0.12 : 0.62; yan = k.cocuk ? Math.sign(yan) * 0.55 : (son ? -1 : 1) * Math.sign(this.k[k.es + 1].yerE[0]) * 0.36; } else if (k.m === null) { on = son && !k.cocuk ? -0.85 : on - (1 - dar) * 0.75; yan = son && !k.cocuk ? 0.15 : Math.abs(yan) * dar; }
    let tx = L.x + c * yan + s * on, tz = L.z - s * yan + c * on; const uz = Math.hypot(tx - k.x, tz - k.z); if (!(uz < 6)) { k.a = L.a; k.v = L.v; this._koy(k, tx, tz); return; } if (!(dt > 0)) { this._koy(k, k.x, k.z); return; }
    for (const e of [L, this.k[son ? i - 1 : i + 1]]) { if (!e || e !== L && e.es !== k.es) continue; const px = k.x - e.x, pz = k.z - e.z, b = Math.hypot(px, pz) || 0.1; if (b < 0.52) { tx += px / b * (0.52 - b) * 2.2; tz += pz / b * (0.52 - b) * 2.2; } }
    const dx = tx - k.x, dz = tz - k.z, u = Math.hypot(dx, dz);
    if (L.v <= 0) { if (u > (k.v > 0 ? 0.12 : 0.45)) { k.v = Math.min(k.hiz, 0.35 + u * 0.8); this._git(k, dx, dz, dt); return; } k.v = 0; k.a += sik(fark(Math.atan2(L.x - k.x, L.z - k.z), k.a) * 3, -2, 2) * dt; this._koy(k, k.x, k.z); return; }
    // hedef yan yer öncüyle birlikte ilerler: hız ona uyar, fark yavaşça kapanır
    k.v = sik(L.v + (dx * s + dz * c) * 0.9, 0.25, L.v * 1.35 + 0.2); k.a += sik(fark(L.a + sik((dx * c - dz * s) * 1.2, -0.7, 0.7), k.a) * 4, -2.6, 2.6) * dt; this._koy(k, k.x + Math.sin(k.a) * k.v * dt, k.z + Math.cos(k.a) * k.v * dt);
  }
  _koy(k, x, z) { k.x = k.sx = x; k.z = k.sz = z; k.sa = k.a; }
}
