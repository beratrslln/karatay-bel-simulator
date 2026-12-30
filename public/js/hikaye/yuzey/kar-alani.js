// Yoldaki kar: şerit boyunca gerçek bir yükseklik alanı. Bıçak keser, önünde biriktirir, açısı yönünde yana döker; yığın kendi eğiminde durur, teker karı ezer.
// Yalnız sayıdır: çizim kar-ortu.js'tedir, sınamada Node'da çalışır. Birimler metre; hücre 0,25 (boyuna) × 0,2 (enine).
export const EN = 56, HEN = 0.2, SIKI = 0.52, YATAK = 0.8;   // sütun sayısı, eni, kürenince sıkışma, yığının durduğu eğim (yükseklik/yatay)
const kir = (v, a, b) => Math.min(b, Math.max(a, v));
const kar = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, gur = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); return (kar(i, j) * (1 - a) + kar(i + 1, j) * a) * (1 - b) + (kar(i, j + 1) * (1 - a) + kar(i + 1, j + 1) * a) * b; };
export const sutunY = j => (j - (EN - 1) / 2) * HEN;
export class KarAlani {
  /** serit: Serit; derin(s, y) → kar derinliği (m) */
  constructor(serit, derin = () => 0.14) {
    this.serit = serit; const n = this.n = serit.n; this.h = new Float32Array(n * EN); this.iz = new Float32Array(n * EN);   // iz: 0 taze, 1 ezilmiş ya da kazınmış
    for (let i = 0; i < n; i++) for (let j = 0; j < EN; j++) { const s = i * serit.ds, y = sutunY(j), k = kir((5.6 - Math.abs(y)) / 1.3, 0, 1); this.h[i * EN + j] = derin(s, y) * (0.82 + 0.36 * gur(s * 0.45, y * 0.9 + 40)) * k * k * (3 - 2 * k); }
    this.a = n; this.b = 0; this.yuk = new Float32Array(29); this.alinan = 0; this._o = {}; this._p = {};
  }
  _kirli(i) { if (i < this.a) this.a = i; if (i > this.b) this.b = i; }
  /** Son çizimden beri değişen satırlar; okununca sıfırlanır */
  kirli() { if (this.b < this.a) return null; const r = [Math.max(0, this.a), Math.min(this.n - 1, this.b)]; this.a = this.n; this.b = 0; return r; }
  al(s, y) { const i = Math.round(s / this.serit.ds), j = Math.round(y / HEN + (EN - 1) / 2); return i < 0 || j < 0 || i >= this.n || j >= EN ? 0 : this.h[i * EN + j]; }
  /** Yumuşak okuma: dört hücre arası */
  oku(s, y) { const a = kir(s / this.serit.ds, 0, this.n - 1.001), b = kir(y / HEN + (EN - 1) / 2, 0, EN - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = i * EN + j, h = this.h; return (h[k] * (1 - v) + h[k + 1] * v) * (1 - u) + (h[k + EN] * (1 - v) + h[k + EN + 1] * v) * u; }
  /** İki teker izinde kalan kar (m): arkadan gelen aracı yavaşlatan budur */
  kalan(s, y, iz = 0.82) { let t = 0; for (const d of [-0.4, 0, 0.4]) t += this.oku(s + d, y - iz) + this.oku(s + d, y + iz); return t / 6; }
  _ekle(s, y, v) { const i = Math.round(s / this.serit.ds), j = Math.round(y / HEN + (EN - 1) / 2); if (i < 0 || j < 0 || i >= this.n || j >= EN) return; const k = i * EN + j; this.h[k] += v / (this.serit.ds * HEN); this.iz[k] *= 0.8; this._kirli(i); }
  /** Bıçağı a'dan b'ye sürer. a, b: { x, z, bas } bıçağın ortası; aci: rad, + ise kar sağa dökülür; kesim: bıçak ağzının yoldan yüksekliği (m); en: bıçağın eni; tasan(bin, hacim): önüne taşan kar.
   *  Dönüş: { hacim: alınan (m³), yuk: bıçaktaki (m³), direnc (N), don: dökülen hacim ve yeri } */
  kure(a, b, { aci = 0, kesim = 0.02, en = 2.9, yakin = 0 } = {}) {
    const S = this.serit, B = this.yuk, N = B.length, bin = en / N, dx = b.x - a.x, dz = b.z - a.z, yol = Math.hypot(dx, dz), F = [Math.sin(b.bas), -Math.cos(b.bas)], ileri = dx * F[0] + dz * F[1], R = this.r ||= { hacim: 0, yuk: 0, direnc: 0, dokulen: 0, sagDok: 0, solDok: 0 }; R.hacim = R.dokulen = R.sagDok = R.solDok = 0; if (yol < 1e-4) { R.yuk = this._topla(); R.direnc = 0; return R; }
    const m = Math.max(1, Math.ceil(yol / 0.1)), ca = Math.cos(aci), sa = Math.sin(aci), o = this._o, KAP = 0.032, hucre = S.ds * HEN;
    for (let q = 1; q <= m; q++) {
      const t = q / m, x = a.x + dx * t, z = a.z + dz * t, bas = a.bas + (b.bas - a.bas) * t, fx = Math.sin(bas), fz = -Math.cos(bas); let i0 = 1e9, i1 = -1;
      if (ileri > 0) for (let k = 0; k < N; k++) {   // kes: ağzın altından yukarısı bıçağa girer
        const u = (k + 0.5) * bin - en / 2, px = x - fz * u * ca - fx * u * sa, pz = z + fx * u * ca - fz * u * sa; S.bul(px, pz, yakin, o); const i = Math.round(o.s / S.ds), j = Math.round(o.y / HEN + (EN - 1) / 2); if (i < 0 || j < 0 || i >= this.n || j >= EN) continue; const c = i * EN + j; if (i < i0) i0 = i; if (i > i1) i1 = i; const f = this.h[c] - kesim; if (f > 0) { const v = f * hucre * SIKI; this.h[c] = kesim; B[k] += v; R.hacim += v; } if (kesim < 0.035) this.iz[c] = Math.max(this.iz[c], 1 - kesim * 14); this._kirli(i);
      }
      // bıçak boyunca kayma: açı ne kadar büyükse kar o kadar çabuk yana gider; dolu bıçak iki uçtan taşar
      const ds = yol / m, kay = kir(Math.tan(Math.abs(aci)) * ds * 0.95 / bin, 0, 0.92), yon = aci >= 0 ? 1 : -1; let dokS = 0, dokZ = 0; if (kay > 0) { if (yon > 0) { dokS += B[N - 1] * kay; for (let k = N - 1; k > 0; k--) B[k] += B[k - 1] * kay - B[k] * kay; B[0] *= 1 - kay; } else { dokZ += B[0] * kay; for (let k = 0; k < N - 1; k++) B[k] += B[k + 1] * kay - B[k] * kay; B[N - 1] *= 1 - kay; } }
      for (let g = 0; g < 2; g++) for (let k = 0; k < N; k++) { const f = B[k] - KAP; if (f <= 0) continue; const v = f * 0.45; B[k] -= v * 2; if (k > 0) B[k - 1] += v; else dokZ += v; if (k < N - 1) B[k + 1] += v; else dokS += v; }
      for (const [v, e] of [[dokS, 1], [dokZ, -1]]) if (v > 1e-7) { R.dokulen += v; if (e > 0) R.sagDok += v; else R.solDok += v; const u = e * en / 2, px = x - fz * u * ca - fx * u * sa, pz = z + fx * u * ca - fz * u * sa; S.bul(px, pz, yakin, o); const s = o.s, y = o.y; for (let k = 0; k < 6; k++) { const r = 0.16 + k * 0.17; this._ekle(s - 0.1 - (k % 3) * 0.12, y + e * r, v * [0.2, 0.24, 0.21, 0.16, 0.11, 0.08][k]); } const i = Math.round(s / S.ds); i0 = Math.min(i0, i - 2); i1 = Math.max(i1, i + 1); }
      if (i1 >= 0) this._otur(Math.max(1, i0 - 1), Math.min(this.n - 2, i1 + 1), kesim);
    }
    R.yuk = this._topla(); const v = b.hiz ?? 3, kesit = this.kesit = (this.kesit || 0) + ((ileri > 0 ? R.hacim / SIKI / yol : 0) - (this.kesit || 0)) * Math.min(1, yol / 0.7);   // hücre hücre alınan kar yumuşatılır
    R.direnc = ileri > 0 ? kesit * (9500 + 650 * v * v) + R.yuk * 6200 + (kesim < 0.012 ? 2600 : 0) : 0; return R;
  }
  _topla() { let t = 0; for (const v of this.yuk) t += v; return t; }
  /** Kürenmiş sıra: ortadaki yari eninde kar kalmaz, yandan geri dökülen iki kenara çekilir */
  serbest(i, yari) { if (i < 0 || i >= this.n) return; const L = []; let t = 0; for (let j = 0; j < EN; j++) { const u = Math.abs(sutunY(j)), k = i * EN + j; if (u < yari + 0.01) { const z = 0.006 + 0.01 * gur(i * 0.21, j * 0.6), f = this.h[k] - z; if (f > 0.004) { t += f; this.h[k] = z; this.iz[k] = Math.max(this.iz[k], 0.8); } } else if (u < yari + 0.85) L.push(k); } if (t < 1e-4) return; for (const k of L) this.h[k] += t * SIKI / L.length; this._kirli(i); }
  /** Bıçak kalkınca önündeki yığın yerde kalır */
  birak(x, z, bas, yakin, en = 2.9) { const B = this.yuk, N = B.length, o = this._o; let i0 = 1e9, i1 = 0; for (let k = 0; k < N; k++) { if (B[k] < 1e-6) continue; const u = (k + 0.5) / N * en - en / 2; for (let q = 0; q < 4; q++) { const f = 0.15 + q * 0.2; this.serit.bul(x + Math.cos(bas) * u + Math.sin(bas) * f, z + Math.sin(bas) * u - Math.cos(bas) * f, yakin, o); this._ekle(o.s, o.y, B[k] / 4); const i = Math.round(o.s / this.serit.ds); i0 = Math.min(i0, i); i1 = Math.max(i1, i); } B[k] = 0; } if (i1) for (let t = 0; t < 3; t++) this._otur(Math.max(1, i0 - 3), Math.min(this.n - 2, i1 + 3), 0); }
  /** Yığın dik duramaz: komşu hücreler arasındaki fark eğim sınırını aşınca akar */
  _otur(i0, i1) { const h = this.h, ME = YATAK * HEN, MB = YATAK * this.serit.ds; for (let t = 0; t < 2; t++) for (let i = i0; i <= i1; i++) { const r = i * EN; for (let j = 0; j < EN - 1; j++) { const k = r + j, d = h[k] - h[k + 1]; if (d > ME) { const v = (d - ME) * 0.42; h[k] -= v; h[k + 1] += v; } else if (d < -ME) { const v = (-d - ME) * 0.42; h[k] += v; h[k + 1] -= v; } const e = h[k] - h[k + EN]; if (e > MB) { const v = (e - MB) * 0.3; h[k] -= v; h[k + EN] += v; } else if (e < -MB) { const v = (-e - MB) * 0.3; h[k] += v; h[k + EN] -= v; } } } this._kirli(i0); this._kirli(i1 + 1); }
  /** Teker izi: kar ezilir, sıkışır */
  ez(x, z, yakin, en = 0.32, oran = 0.45) { const o = this.serit.bul(x, z, yakin, this._p), i = Math.round(o.s / this.serit.ds), c = (EN - 1) / 2; if (i < 1 || i >= this.n - 1) return; const j0 = Math.ceil((o.y - en / 2) / HEN + c), j1 = Math.floor((o.y + en / 2) / HEN + c); for (let j = Math.max(0, j0); j <= Math.min(EN - 1, j1); j++) { const k = i * EN + j; if (this.iz[k] < 0.75 && this.h[k] > 0.004) { this.h[k] *= oran; this.iz[k] = 0.8; this._kirli(i); } } }
  /** Kaldığı yerden: s metresine kadar bir kez küreli yol (kayıttan dönünce) */
  acik(s0, s1, y = 0, en = 2.9, yana = 1) { const i0 = Math.max(0, Math.round(s0 / this.serit.ds)), i1 = Math.min(this.n - 1, Math.round(s1 / this.serit.ds)); for (let i = i0; i <= i1; i++) { let t = 0; for (let j = 0; j < EN; j++) { const q = sutunY(j) - y; if (Math.abs(q) < en / 2) { const k = i * EN + j; t += this.h[k]; this.h[k] = 0.006 + 0.012 * gur(i * 0.21, j * 0.6); this.iz[k] = 0.8; } } t *= SIKI; const w = Math.sqrt(t * HEN * 2 / YATAK) * 0.75, H = w * YATAK; for (let j = 0; j < EN; j++) { const q = (sutunY(j) - y) * yana - en / 2 - w, k = i * EN + j; if (Math.abs(q) < w) this.h[k] += Math.max(0, H - Math.abs(q) * YATAK) * (0.86 + 0.28 * gur(i * 0.3, j)); } } this._kirli(i0); this._kirli(i1); }
}
