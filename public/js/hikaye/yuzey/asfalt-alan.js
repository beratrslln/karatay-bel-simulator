// Sıcak asfaltın yükseklik alanı: küreğin attığı yerde yığılır, tırmık çektiği yöne taşır, silindir geçtiği yeri sıkıştırır, ısısı düşer.
// DOM ve three bilmez; testler doğrudan çağırır. Yerel eksen: u yol boyunca, v enine (metre, alanın ortası 0). Yükseklikler yol yüzüne göredir (0: yolla bir hizada).
//   h0 çukurun tabanı, k serilen asfaltın sıkışmış kalınlığı, s sıkışma 0…1, T ısı (°C). Yüzey = h0 + k · (1 + KABAR · (1 − s))
const { min, max, abs, exp, hypot, floor, sqrt, sin, cos } = Math, sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { v = sik((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const KABAR = 0.28, SICAK = 158, HAVA = 11, DERIN = 0.066, PAY = 0.0185;   // PAY: tırmığın bıraktığı fazlalık (KABAR · DERIN): silindir geçince yolla bir hizaya iner
/** Isıya göre sıkışabilirlik: çok sıcakken kayar, soğuyunca taş kesilir. En iyisi 95–135 °C */
export const kivam = T => yum(68, 98, T) * (1 - 0.72 * yum(136, 156, T));
/** Tekrarlanabilir gürültü (çukurun kenarı her açılışta aynıdır) */
const h2 = (a, b) => { const x = sin(a * 127.1 + b * 311.7) * 43758.5453; return x - floor(x); }, gur = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (h2(i, j) * (1 - p) + h2(i + 1, j) * p) * (1 - q) + (h2(i, j + 1) * (1 - p) + h2(i + 1, j + 1) * p) * q; };
/** Çukurun kenarına uzaklık (m): içeride eksi. İki eski yamanın birleştiği yerde açılmış, eğri büğrü */
export const kenar = (u, v) => { const a = Math.atan2(v / 0.48, u / 0.66), r = hypot(u / 0.66, v / 0.48), d = 1 + 0.10 * sin(a * 3 + 0.7) + 0.06 * sin(a * 5 + 2.1) + 0.10 * (gur(cos(a) * 3.1 + 9, sin(a) * 3.1 + 4) - 0.5) * 2; return (r - d) * 0.54 + (gur(u * 11 + 3, v * 11 + 7) - 0.5) * 0.028; };
export const CUKUR = [0.66, 0.48];

export class AsfaltAlan {
  constructor({ n = 64, boy = 1.92 } = {}) {
    this.n = n; this.boy = boy; this.d = boy / n; const N = n * n; for (const a of ['h0', 'k', 's', 'T', 'toz']) this[a] = new Float32Array(N); this.ic = new Uint8Array(N); this.H = new Float32Array(N); this.nIc = 0; this.surum = 0; this.canli = 0; this.gecen = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [u, v] = this.yer(i, j), q = kenar(u, v), c = j * n + i; this.T[c] = HAVA; this.toz[c] = q < 0 ? 0.55 + 0.45 * gur(u * 6, v * 6 + 40) : 0; if (q < 0) { this.ic[c] = 1; this.nIc++; this.h0[c] = -DERIN * yum(0, 0.06, -q) * (0.86 + 0.28 * gur(u * 5 + 20, v * 5)) - 0.008 * (gur(u * 26, v * 26) - 0.5); } }
    this.hacim = -this.h0.reduce((t, v) => t + v, 0) * this.d * this.d; this._yuz();
  }
  yer(i, j) { return [(i + 0.5) * this.d - this.boy / 2, (j + 0.5) * this.d - this.boy / 2]; }
  _yuz() { const { H, h0, k, s } = this; for (let c = 0; c < H.length; c++) H[c] = h0[c] + k[c] * (1 + KABAR * (1 - s[c])); }
  _ust(c) { return this.H[c] = this.h0[c] + this.k[c] * (1 + KABAR * (1 - this.s[c])); }
  /** Yüzeyin yüksekliği, dört komşudan (m) */
  yuk(u, v) { const n = this.n, x = sik((u + this.boy / 2) / this.d - 0.5, 0, n - 1.001), y = sik((v + this.boy / 2) / this.d - 0.5, 0, n - 1.001), i = x | 0, j = y | 0, p = x - i, q = y - j, H = this.H, c = j * n + i; return (H[c] * (1 - p) + H[c + 1] * p) * (1 - q) + (H[c + n] * (1 - p) + H[c + n + 1] * p) * q; }
  /** Taşınan malzemeyi c hücresine koyar: ısı ve sıkışma kütleyle karışır */
  _koy(c, dk, T, s = 0) { const k = this.k[c], t = k + dk; if (t < 1e-7) return; this.T[c] = (this.T[c] * k + T * dk) / t; this.s[c] = (this.s[c] * k + s * dk) / t; this.k[c] = t; this._ust(c); }
  _al(c, dk) { dk = min(dk, this.k[c]); this.k[c] -= dk; if (this.k[c] < 1e-6) { this.k[c] = 0; this.s[c] = 0; } this._ust(c); return dk; }
  /** Yöre üzerinde dolaşır: f(c, u, v) */
  _yore(u, v, r, f) { const { n, d, boy } = this, i0 = max(0, floor((u - r + boy / 2) / d)), i1 = min(n - 1, floor((u + r + boy / 2) / d)), j0 = max(0, floor((v - r + boy / 2) / d)), j1 = min(n - 1, floor((v + r + boy / 2) / d)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * n + i, (i + 0.5) * d - boy / 2, (j + 0.5) * d - boy / 2); }

  /** Kürekten dökülen: hacim (m³, kabarık), (u, v) düştüğü yer, (yu, yv) savrulma yönü: döküntü o yöne uzar */
  dok(u, v, hacim, { r = 0.17, T = SICAK, yu = 0, yv = 0 } = {}) {
    const L = hypot(yu, yv), a = L > 1e-6 ? yu / L : 1, b = L > 1e-6 ? yv / L : 0, uz = L > 0.01 ? 1.35 : 1, w = [], R = r * 2.6; let t = 0; this._yore(u, v, R, (c, x, y) => { const p = (x - u) * a + (y - v) * b, q = -(x - u) * b + (y - v) * a, g = exp(-(p * p / (uz * uz) + q * q) / (r * r)) * (0.72 + 0.56 * gur(x * 21 + this.surum, y * 21)); if (g > 0.012) { w.push(c, g); t += g; } }); if (!t) return 0;
    const dk = hacim / (this.d * this.d) / (1 + KABAR); for (let i = 0; i < w.length; i += 2) this._koy(w[i], dk * w[i + 1] / t, T); this.canli = 1.4; this.surum++; return hacim;
  }
  /** Yığın kendi eğiminde oturur; soğudukça diker. Yalnız dökülünce ve taranınca birkaç saniye çalışır */
  yigil(dt) {
    if (this.canli <= 0) return false; this.canli -= dt; const { n, d, H, k, T, s } = this, tur = max(1, min(4, Math.round(dt / 0.012))); let oldu = false;
    for (let t = 0; t < tur; t++) for (let r = 0; r < 4; r++) { const [di, dj] = [[1, 0], [0, 1], [1, 1], [1, -1]][(r + this.surum) & 3], uz = d * (di && dj ? 1.4142 : 1), o = dj * n + di; for (let j = dj < 0 ? 1 : 0; j < n - (dj > 0 ? 1 : 0); j++) for (let i = 0; i < n - di; i++) { const a = j * n + i, b = a + o, f = H[a] - H[b], y = f > 0 ? a : b, z = f > 0 ? b : a; if (k[y] < 1e-5) continue; const lim = (0.42 + 0.5 * yum(120, 70, T[y]) + s[y] * 0.9) * uz, q = abs(f) - lim; if (q <= 0.0004) continue; const dk = this._al(y, q * 0.22 / (1 + KABAR * (1 - s[y]))); this._koy(z, dk, T[y], s[y] * 0.5); oldu = true; } }
    if (oldu) this.surum++; else this.canli = min(this.canli, 0.05); return oldu;
  }

  /** Tırmık başı (u0, v0) → (u1, v1) çekilir. bas: başın eni bu yöne diktir. t: { tasi: Float32Array(gz) } başın önünde sürüklenen. seviye: başın yerden yüksekliği. Dönüş: direnç 0…1 */
  tirmik(t, u0, v0, u1, v1, { en = 0.42, seviye = PAY, guc = 1 } = {}) {
    const uz = hypot(u1 - u0, v1 - v0); if (uz < 1e-5) return t.direnc || 0; const a = (u1 - u0) / uz, b = (v1 - v0) / uz, G = t.tasi ||= new Float32Array(12), Gt = t.isi ||= new Float32Array(12).fill(SICAK), g = G.length, { n, d, boy } = this, adim = max(1, Math.ceil(uz / (d * 0.5))); let yuk = 0, sog = 0, say = 0;
    for (let q = 1; q <= adim; q++) { const x = u0 + a * uz * q / adim, y = v0 + b * uz * q / adim; for (let i = 0; i < g; i++) for (let m = 0; m < 2; m++) { const w = ((i + 0.25 + m * 0.5) / g - 0.5) * en, X = x - b * w, Y = y + a * w, ci = floor((X + boy / 2) / d), cj = floor((Y + boy / 2) / d); if (ci < 0 || cj < 0 || ci >= n || cj >= n) continue; const c = cj * n + ci, f = this.H[c] - seviye, T = this.T[c]; if (this.k[c] > 1e-5) { sog += T; say++; }
        const yumusak = yum(62, 112, T) * (1 - this.s[c]) * guc; if (f > 0 && this.k[c] > 0) { const dk = this._al(c, min(f, 0.03) * 0.62 * yumusak / (1 + KABAR * (1 - this.s[c]))); if (dk > 0) { Gt[i] = (Gt[i] * G[i] + T * dk) / (G[i] + dk); G[i] += dk; } } else if (f < 0 && G[i] > 0 && (this.ic[c] || this.k[c] > 0)) { const dk = min(-f * 0.5 / (1 + KABAR), G[i] * 0.42); G[i] -= dk; this._koy(c, dk, Gt[i]); } }
      for (let i = 0; i < g - 1; i++) { const f = (G[i] - G[i + 1]) * 0.10; G[i] -= f; G[i + 1] += f; } }
    // dişlerin çevresi de kıpırdar: tepeden çukura akar, aynı yeri birkaç kez taramak düzler
    const D = min(0.2, uz / d * 0.17) * guc, H = this.H, r = en * 0.62; for (let m = 0; m < 2; m++) this._yore(u1, v1, r, (c, x, y) => { if (this.k[c] < 1e-5 || hypot(x - u1, y - v1) > r) return; const w = D * yum(62, 112, this.T[c]) * (1 - this.s[c]); if (w < 0.002) return; for (const q of m ? [c - 1, c - n] : [c + 1, c + n]) { if (q < 0 || q >= n * n) continue; const f = H[c] - max(H[q], this.ic[q] ? -1 : 0.004); if (f > 0.0012 && (this.ic[q] || this.k[q] > 0)) this._koy(q, this._al(c, f * w / (1 + KABAR)), this.T[c], this.s[c]); } });
    for (const v of G) yuk += v; this.canli = max(this.canli, 0.25); this.surum++; t.direnc = sik(yuk * 1.3 + (say ? 0.55 * (1 - yum(60, 105, sog / say)) : 0)); return t.direnc;
  }
  /** Tırmık, çukurun dışına saçılanı ve tepede kalanı başın altındaki alçak yere toplar; malzeme eksilmez. Böylece uğraşılan yer mutlaka düzelir */
  toparla(u, v, dt, { r = 0.27, hiz = 0.007 } = {}) {
    const { ic, k, H, T } = this, az = [], N = k.length; let ist = 0; this._yore(u, v, r, (c, x, y) => { if (!ic[c] || hypot(x - u, y - v) > r) return; const f = min(PAY - H[c], hiz * dt * yum(62, 100, k[c] > 1e-4 ? T[c] : SICAK)); if (f > 1e-5) { az.push(c, f / (1 + KABAR * (1 - this.s[c]))); ist += az.at(-1); } }); if (!ist) return 0;
    let dis = 0, tepe = 0; for (let c = 0; c < N; c++) if (k[c] > 1e-5) { if (!ic[c]) dis += k[c]; else if (H[c] > PAY) tepe += min(k[c], (H[c] - PAY) / (1 + KABAR)); } const al = min(ist, dis + tepe * 0.9); if (al < 1e-6) return 0; const a = min(1, al / max(dis, 1e-9)), b = al > dis ? (al - dis) / tepe : 0; let top = 0, isi = 0;
    for (let c = 0; c < N; c++) if (k[c] > 1e-5) { const q = !ic[c] ? k[c] * a : b && H[c] > PAY ? min(k[c], (H[c] - PAY) / (1 + KABAR)) * b : 0; if (q) { isi += q * T[c]; top += this._al(c, q); } } isi /= top || 1; for (let i = 0; i < az.length; i += 2) this._koy(az[i], az[i + 1] / ist * top, isi, 0); this.surum++; return top;
  }
  /** Tırmığın en çok gerektiği yer: çukurun içinde, çevresiyle birlikte en alçak kalan nokta (u, v) */
  alcak() { const { n, ic, H } = this; let en = 0, u = 0, v = 0; for (let j = 3; j < n - 3; j += 2) for (let i = 3; i < n - 3; i += 2) { let t = 0; for (let y = -3; y <= 3; y += 3) for (let x = -3; x <= 3; x += 3) { const c = (j + y) * n + i + x; if (ic[c]) t += max(0, PAY - H[c]); } if (t > en) { en = t; [u, v] = this.yer(i, j); } } return [u, v]; }
  /** Tırmık kalkınca önünde kalan olduğu yere çöker */
  tirmikKalk(t, u, v, a = 0, en = 0.42) { const G = t.tasi; if (!G) return; const top = G.reduce((x, y) => x + y, 0); if (top > 1e-5) { const g = G.length, l = []; for (let i = 0; i < g; i++) { const w = ((i + 0.5) / g - 0.5) * en, x = u - sin(a) * w, y = v + cos(a) * w; this._yore(x, y, this.d * 1.5, c => l.push(c, G[i], t.isi[i])); } const say = l.length / 3; for (let i = 0; i < l.length; i += 3) this._koy(l[i], l[i + 1] / (say / g), l[i + 2]); this.canli = 0.5; this.surum++; } G.fill(0); t.direnc = 0; }

  /** Tambur (u, v)'de, yon: ilerleme yönü (rad, u ekseninden), en: tambur eni. Yol yüzüne oturan katı silindirdir: alçakta kalan yere değmez. titre: titreşim açık. Dönüş: bastığı malzeme payı */
  silindir(u, v, yon, dt, { en = 0.9, r = 0.075, titre = false, hiz = 1 } = {}) {
    const a = cos(yon), b = sin(yon), l = this._l ||= []; l.length = 0; let ust = 0; this._yore(u, v, hypot(en / 2, r), (c, x, y) => { const p = (x - u) * a + (y - v) * b, q = -(x - u) * b + (y - v) * a; if (abs(p) > r || abs(q) > en / 2 || this.k[c] < 1e-5) return; l.push(c); if (this.H[c] > ust) ust = this.H[c]; }); if (!l.length) return 0;
    let ort = 0, m = 0; for (const c of l) if (this.H[c] > 0) { ort += this.H[c]; m++; } ort = m ? ort / m : 0; const hd = max(0, ort + (ust - ort) * 0.42), bas = dt * (titre ? 7.5 : 2.6) * sik(1.25 / max(0.35, hiz), 0.4, 1.6); let iz = 0;
    for (const c of l) { const deg = max(titre ? 0.16 : 0.05, yum(-0.004, 0.004, this.H[c] - hd + 0.003)), kv = kivam(this.T[c]); if (deg <= 0) continue; iz += deg; const ds = min(1 - this.s[c], bas * deg * kv * (1.05 - this.s[c])); this.s[c] += ds; this._ust(c);   // sıcak ve yumuşakken tepeler yana akar
      const f = this.H[c] - hd; if (f > 0 && this.T[c] > 74) { const dk = this._al(c, f * min(0.6, dt * 9) * yum(70, 105, this.T[c])), n = this.n, k = [c - n, c + n, c - 1, c + 1].filter(q => q >= 0 && q < n * n && this.H[q] < this.H[c] && (this.ic[q] || this.k[q] > 0)); if (k.length) for (const q of k) this._koy(q, dk / k.length, this.T[c], this.s[c] * 0.6); else this._koy(c, dk, this.T[c], this.s[c]); } }
    this.surum++; return iz / l.length;
  }

  /** Soğuma: ince yer çabuk, kalın yer yavaş. Güneşli ama serin sabah */
  sogu(dt, taban = HAVA) { this.gecen += dt; if ((this._sb = (this._sb || 0) + dt) < 0.2) return; const g = this._sb; this._sb = 0; const { k, T } = this; for (let c = 0; c < k.length; c++) if (k[c] > 1e-5) T[c] = max(min(T[c], taban), T[c] + (HAVA - T[c]) * (1 - exp(-g / (170 + 3300 * min(0.09, k[c]))))); this.surum++; }
  /** Malzemenin ortalama ısısı */
  get isi() { let t = 0, m = 0; for (let c = 0; c < this.k.length; c++) { t += this.k[c] * this.T[c]; m += this.k[c]; } return m > 1e-4 ? t / m : HAVA; }
  /** Çukura giren kabarık hacim ihtiyacına göre doluluk 0…1+ */
  get dolu() { let t = 0; for (const v of this.k) t += v; return t * this.d * this.d / this.hacim; }
  get sikisma() { let t = 0, m = 0; for (let c = 0; c < this.k.length; c++) if (this.ic[c]) { t += this.k[c] * this.s[c]; m += this.k[c]; } return m ? t / m : 0; }
  /** Silindirin altında kalmamış, hâlâ gevşek duran pay (çukurun içinde) */
  get gevsek() { let t = 0; for (let c = 0; c < this.k.length; c++) if (this.ic[c] && this.s[c] < 0.6) t++; return t / this.nIc; }
  /** Düzlük: yola göre sapma (mm, etkin değer), en derin göl ve puan 0…100 */
  duzluk() { let e = 0, cu = 0, tu = 0; for (let c = 0; c < this.H.length; c++) if (this.ic[c]) { const f = this.H[c]; e += f * f; cu = min(cu, f); tu = max(tu, f); } const rms = sqrt(e / this.nIc) * 1000, puan = Math.round(100 * exp(-((max(0, rms - 2) / 15) ** 1.4)) * (0.45 + 0.55 * yum(0.25, 0.9, this.sikisma))); return { rms, cukur: -cu * 1000, tumsek: tu * 1000, puan }; }

  /** Süpürge (u, v)'de, (yu, yv) yönünde: tozu ve kırıntıyı önüne katar */
  supur(u, v, yu, yv, dt, { en = 0.42 } = {}) { const L = hypot(yu, yv) || 1, a = yu / L, b = yv / L; let al = 0; this._yore(u, v, en / 2 + 0.05, (c, x, y) => { const p = (x - u) * a + (y - v) * b, q = -(x - u) * b + (y - v) * a; if (abs(p) > 0.09 || abs(q) > en / 2) return; const t = this.toz[c], dk = t * min(1, dt * 6.5); this.toz[c] = t - dk; al += dk; }); if (al > 0) this.surum++; return al; }
  get tozlu() { let t = 0; for (let c = 0; c < this.toz.length; c++) if (this.ic[c]) t += this.toz[c]; return t / this.nIc; }

  /** Kayda sığan biçim: 32×32 yükseklik (90 tabanında iki harf) ve sıkışma (bir harf). Görev yenilenince ve 9. görevde aynı yama kurulur */
  yaz() { const m = 32, q = this.n / m, L = []; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let h = 0, s = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const c = (j * q + y) * this.n + i * q + x; h += this.H[c]; s += this.s[c]; } const a = sik(Math.round((h / q / q + 0.08) / 0.3 * 8099), 0, 8099); L.push(35 + floor(a / 90), 35 + a % 90, 35 + sik(Math.round(s / q / q * 89), 0, 89)); } return String.fromCharCode(...L).replaceAll('\\', '!'); }
  /** yaz() ile saklananı kurar; verilmezse düzgün, sıkışmış bir yama. isi: malzemenin ısısı (°C) */
  oku(y = null, isi = HAVA) {
    const { n, ic, h0 } = this, m = 32, var1 = y?.length === m * m * 3, kod = i => { const c = y.charCodeAt(i); return c === 33 ? 57 : c - 35; }, al = (i, j) => { const c = (sik(j, 0, m - 1) * m + sik(i, 0, m - 1)) * 3; return [(kod(c) * 90 + kod(c + 1)) / 8099 * 0.3 - 0.08, kod(c + 2) / 89]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = j * n + i; let h = ic[c] ? 0.0012 : 0, s = ic[c] ? 1 : 0; if (var1) { const x = (i + 0.5) / n * m - 0.5, z = (j + 0.5) / n * m - 0.5, a = floor(x), b = floor(z), p = x - a, q = z - b, A = al(a, b), B = al(a + 1, b), C = al(a, b + 1), E = al(a + 1, b + 1), t = k => (A[k] * (1 - p) + B[k] * p) * (1 - q) + (C[k] * (1 - p) + E[k] * p) * q; h = t(0); s = sik(t(1)); }
      const k = max(0, h - h0[c]) / (1 + KABAR * (1 - s)); this.k[c] = k > 0.0012 ? k : 0; this.s[c] = this.k[c] ? s : 0; this.T[c] = this.k[c] ? isi : HAVA; this._ust(c); } this.toz.fill(0); this.canli = 0; this.surum++; return this;
  }
  /** Tırmık işi bitti mi: yüzeyin olması gereken fazlalıktan sapması (mm) */
  get tarama() { let e = 0; for (let c = 0; c < this.H.length; c++) if (this.ic[c]) { const f = this.H[c] - PAY; e += f * f; } return sqrt(e / this.nIc) * 1000; }
}
