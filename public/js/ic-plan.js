// İç mekânın planı: yer, eksen, döşeme kotu, duvarlar, eşya kutuları, kapılar ve kapının önündeki geçit (merdiven, revak). DOM ve three bilmez; oyun, sunucu ve testler aynı planı okur.
// Yerel eksen dış modellerle birdir: x doğuya, z kıbleye (güneye), y yukarı; metre. don: yerel eksenin dönüşü (Yapici.it ile aynı yön). kot: iç döşemenin dünyadaki yüksekliği, yerel y = 0.
// Kutu: { x, z, a, b, y0, h, don, ad }  a, b: yarı boylar; y0 ve h: altı ve üstü (yerel). Üstü yarım metreden alçaksa kişi üstüne çıkar, altı 1,78 m'den yüksekse altından geçer (yaya.js).
// Kapı: { x, z, yon, en, boy, ic, dis, disKot, gecit }  x, z: kanadın yeri; yon: içeri bakan yön [x, z]; ic, dis: içeri ve dışarı çıkınca durulan uzaklık; disKot: önündeki yerin yüksekliği (yerel); gecit: { alan: çokgen, kutu: [...] } dışarıda, dış modelin kutuları yerine geçen yürünür yer; yol: kapıdan sokağa yürünecek noktalar (basamak yana iniyorsa).
// disSinir: dış duvar çizgisi (yalnız çarpışması olmayan genel yapılarda); oradan ince duvar kutuları çıkar: disKutu. disEsya: dışarıda bu yapıya ait kutular (çeşme gibi).
const { cos, sin, hypot, atan2, PI, abs, max, min } = Math;
export const KALIN = 0.7;   // m: çarpışma duvarının kalınlığı
const icte = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], [bx, bz] = p[i]; if (bz > z !== az > z && x < (ax - bx) * (z - bz) / (az - bz) + bx) c = !c; } return c; };
const alanIsareti = p => p.reduce((t, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return t + x * b - a * z; }, 0) > 0 ? 1 : -1;

/** Dikdörtgen çokgen */
export const dort = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Merdiven basamakları: (x, z) alt ucun ortası, yon: çıkılan yön, en: genişlik, n basamak, k: basamak boyu, h0 → h1 */
export function basamaklar(x, z, [ux, uz], en, n, k, h0, h1, alt = h0 - 1) { const l = [], d = atan2(ux, uz); for (let i = 0; i < n; i++) l.push({ x: x + ux * (i + 0.5) * k, z: z + uz * (i + 0.5) * k, a: en / 2, b: k / 2 + 0.01, y0: alt, h: h0 + (h1 - h0) * (i + 1) / n, don: d, ad: 'basamak' }); return l; }

export class IcPlan {
  /** t: { ad, x, z, don, kot, sinir, kapi, kutu, tavan, kible } — x, z: yerel sıfırın dünyadaki yeri; sinir: iç duvar çizgisi; tavan: kameranın çıkabileceği en yüksek yer, sayı ya da (x, z) → sayı */
  constructor(t) {
    Object.assign(this, t); this.c = cos(t.don); this.s = sin(t.don); this.kible = t.kible ?? PI - t.don; this.kapi = t.kapi.map(k => { const [x, z] = this.dunya(k.x, k.z), [ax, az] = this.dunya(k.x - k.yon[0] * k.dis, k.z - k.yon[1] * k.dis); return { ...k, X: x, Z: z, bas: this.bas(k.yon), onX: ax, onZ: az, dis: k.dis, gecit: k.gecit && { alan: k.gecit.alan.map(p => this.dunya(...p)), kutu: (k.gecit.kutu || []).map(q => this.kutuDunya(q)) } }; });
    this.kutular = [...this._duvarlar(), ...(t.kutu || []).map(k => this.kutuDunya(k))]; this.disKutu = [...(t.disSinir ? this._disDuvar(t.disSinir) : []), ...(t.disEsya || []).map(q => this.kutuDunya(q))]; if (!this.disKutu.length) this.disKutu = null; this.zemin = Object.assign(() => this.kot, { ic: true }); this.al = () => this.kutular;
  }
  dunya(x, z) { return [this.x + x * this.c + z * this.s, this.z - x * this.s + z * this.c]; }
  yerel(X, Z) { const a = X - this.x, b = Z - this.z; return [a * this.c - b * this.s, a * this.s + b * this.c]; }
  /** Yerel yönün dünyadaki bakışı (radyan, kuzeyden saat yönünde) */
  bas([x, z]) { return atan2(x * this.c + z * this.s, x * this.s - z * this.c); }
  kutuDunya(k) { const d = this.don + (k.don || 0), [x, z] = this.dunya(k.x, k.z); return { x, z, a: k.a, b: k.b, h: this.kot + k.h, y0: this.kot + (k.y0 ?? 0), cs: cos(d), sn: sin(d), ad: k.ad || this.ad }; }
  /** Duvarların kutuları: iç çizginin dışına KALIN kadar; kapı boşlukları açık kalır, kanadın arkası kapalıdır */
  _duvarlar() {
    const p = this.sinir, n = p.length, yon = alanIsareti(p), l = [], Y = this.duvarUst ?? 30; for (let i = 0; i < n; i++) {
      const [ax, az] = p[i], [bx, bz] = p[(i + 1) % n], L = hypot(bx - ax, bz - az); if (L < 0.05) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz * yon, nz = -ux * yon, kose = (q, r, s) => ((q[0] - r[0]) * (s[1] - r[1]) - (q[1] - r[1]) * (s[0] - r[0])) * yon < 0;   // dış köşede duvar uzar
      const bas = kose(p[(i + n - 1) % n], p[i], p[(i + 1) % n]) ? -KALIN : 0, son = kose(p[i], p[(i + 1) % n], p[(i + 2) % n]) ? L + KALIN : L, bosluk = this.kapi.map(k => { const d = (k.x - ax) * nx + (k.z - az) * nz, u = (k.x - ax) * ux + (k.z - az) * uz; return abs(k.yon[0] * nx + k.yon[1] * nz) > 0.7 && d > -0.3 && d < 4 && u > 0 && u < L ? [u - k.en / 2, u + k.en / 2, d] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]); let u0 = bas; const ek = (a, b, d = 0) => { if (b - a > 0.02) l.push(this.kutuDunya({ x: ax + ux * (a + b) / 2 + nx * (d + KALIN / 2), z: az + uz * (a + b) / 2 + nz * (d + KALIN / 2), a: (b - a) / 2, b: KALIN / 2, y0: -1, h: Y, don: atan2(-uz, ux), ad: 'duvar' })); };
      for (const [a, b, d] of bosluk) { ek(u0, a); ek(a, b, max(0, d)); if (d > 0.1) for (const u of [a - 0.15, b + 0.15]) l.push(this.kutuDunya({ x: ax + ux * u + nx * d / 2, z: az + uz * u + nz * d / 2, a: 0.15, b: d / 2, y0: -1, h: Y, don: atan2(-uz, ux), ad: 'söve' })); u0 = b; } ek(u0, son);
    } return l;
  }
  _disDuvar(p) { const n = p.length, yon = alanIsareti(p); return p.map(([ax, az], i) => { const [bx, bz] = p[(i + 1) % n], L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * yon, nz = ux * yon; return this.kutuDunya({ x: (ax + bx) / 2 + nx * 0.3, z: (az + bz) / 2 + nz * 0.3, a: L / 2, b: 0.3, y0: -12, h: 12, don: atan2(-uz, ux), ad: 'dış duvar' }); }); }
  /** Nokta iç duvar çizgisinin içinde mi (kapı nişleri dâhil) */
  icinde(X, Z) { const [x, z] = this.yerel(X, Z); if (icte(this.sinir, x, z)) return true; return this.kapi.some(k => { const s = (x - k.x) * k.yon[0] + (z - k.z) * k.yon[1], u = (x - k.x) * k.yon[1] - (z - k.z) * k.yon[0]; return s > -0.05 && s < k.ic + 1 && abs(u) <= k.en / 2; }); }
  /** Kapıya göre yer: s içeri doğru uzaklık, u kapının ortasından yana kayma */
  kapida(k, X, Z) { const [x, z] = this.yerel(X, Z), dx = x - k.x, dz = z - k.z; return [dx * k.yon[0] + dz * k.yon[1], dx * k.yon[1] - dz * k.yon[0]]; }
  /** Dışarıdaki kişinin bastığı geçidin kutuları; geçitte değilse null */
  gecit(X, Z) { for (const k of this.kapi) if (k.gecit && icte(k.gecit.alan, X, Z)) return k.gecit.kutu; return null; }
  /** İçeride, tavanın altında ve duvarların arasında mı (kameranın sınaması için) */
  hacimde(X, Y, Z) { const [x, z] = this.yerel(X, Z), y = Y - this.kot; return y > 0 && this.icinde(X, Z) && y < (typeof this.tavan === 'function' ? this.tavan(x, z) : this.tavan ?? 30); }
  /** Kişi buraya basabilir mi: duvardan ve eşyadan pay kadar açıkta (yerel; y: bastığı kat) */
  bos(x, z, pay = 0.36, y = 0) { const [X, Z] = this.dunya(x, z); for (const k of this.kutular) { if (this.kot + y + 0.5 >= k.h || this.kot + y + 1.78 < k.y0) continue; const dx = X - k.x, dz = Z - k.z; if (abs(dx * k.cs - dz * k.sn) < k.a + pay && abs(dx * k.sn + dz * k.cs) < k.b + pay) return false; } return this.icinde(X, Z); }
  /** (x, z)'den bütün boş yerlere yürüme uzaklığı: 0,4 m'lik kareler */
  alanYolu(x, z) { const g = this.alanAdim(x, z); let r; do r = g.next(); while (!r.done); return r.value; }
  /** Aynısı, kareye bölünerek */
  *alanAdim(x, z, A = 0.4) { const X = this.sinir.map(p => p[0]), Z = this.sinir.map(p => p[1]), x0 = min(...X, x) - 1, z0 = min(...Z, z) - 1, n = Math.ceil((max(...X, x) + 1 - x0) / A), m = Math.ceil((max(...Z, z) + 1 - z0) / A), u = new Float32Array(n * m).fill(1e9), acik = new Uint8Array(n * m), q = []; for (let j = 0; j < m; j++) { if (j % 8 === 7) yield; for (let i = 0; i < n; i++) acik[j * n + i] = this.icinde(...this.dunya(x0 + i * A, z0 + j * A)) ? 1 : 0; } yield; /* kutular yalnız kendi çevrelerindeki karelere bakar: bütün cami birkaç ms */ for (const k of this.kutular) { if (this.kot + 0.5 >= k.h || this.kot + 1.78 < k.y0) continue; const [kx, kz] = this.yerel(k.x, k.z), r = hypot(k.a + 0.3, k.b + 0.3); for (let j = max(0, Math.floor((kz - r - z0) / A)); j < m && z0 + j * A <= kz + r + A; j++) for (let i = max(0, Math.floor((kx - r - x0) / A)); i < n && x0 + i * A <= kx + r + A; i++) { const q = j * n + i; if (!acik[q]) continue; const [X, Z] = this.dunya(x0 + i * A, z0 + j * A), dx = X - k.x, dz = Z - k.z; if (abs(dx * k.cs - dz * k.sn) < k.a + 0.3 && abs(dx * k.sn + dz * k.cs) < k.b + 0.3) acik[q] = 0; } } yield; const bas = Math.round((z - z0) / A) * n + Math.round((x - x0) / A); u[bas] = 0; q.push(bas); for (let b = 0; b < q.length; b++) { if (b % 1500 === 1499) yield; const c = q[b], i = c % n, j = (c - i) / n; for (const [d, e, w] of KOMSU) { const I = i + d, J = j + e, k = J * n + I; if (I < 0 || J < 0 || I >= n || J >= m || !acik[k] || d && e && (!acik[j * n + I] || !acik[J * n + i])) continue; if (u[c] + w * A < u[k] - 1e-4) { u[k] = u[c] + w * A; q.push(k); } } } return { x0, z0, n, m, A, u, x, z }; }
  /** Alandan hedefe giden yol: [[x, z], ...] başlangıçtan hedefe, köşeleri kesilmiş; ulaşılmıyorsa null */
  yol(F, x, z) { const { x0, z0, n, m, A, u } = F; let i = Math.round((x - x0) / A), j = Math.round((z - z0) / A), en = null; for (let r = 0; r < 3 && en === null; r++) for (let d = -r; d <= r; d++) for (let e = -r; e <= r; e++) { const k = (j + e) * n + i + d; if (u[k] < 1e8 && (en === null || u[k] < u[en])) en = k; } if (en === null) return null; const l = [[x, z]]; let c = en; for (let g = 0; g < 4000 && u[c] > 0; g++) { i = c % n; j = (c - i) / n; l.push([x0 + i * A, z0 + j * A]); let b = c; for (const [d, e] of KOMSU) { const I = i + d, J = j + e, k = J * n + I; if (I >= 0 && J >= 0 && I < n && J < m && u[k] < u[b] && !(d && e && (u[j * n + I] > 1e8 || u[J * n + i] > 1e8))) b = k; } if (b === c) return null; c = b; } l.push([F.x, F.z]); l.reverse();
    const gor = (a, b) => { const L = hypot(b[0] - a[0], b[1] - a[1]), s = Math.ceil(L / 0.25); for (let k = 1; k < s; k++) if (!this.bos(a[0] + (b[0] - a[0]) * k / s, a[1] + (b[1] - a[1]) * k / s, 0.28)) return false; return true; }, o = [l[0]]; for (let a = 0; a < l.length - 1;) { let b = l.length - 1; while (b > a + 1 && !gor(l[a], l[b])) b--; o.push(l[b]); a = b; } return o; }
}
const KOMSU = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
