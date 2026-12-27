// Küme elemesi: büyük ağların üçgenleri yere ve baktığı yöne göre kümelenir, her karede yalnız görünebilecek kümeler çizilir.
// Görüntü değişmez: atılan her üçgen ya görüş dışındadır, ya göze sırtını dönmüştür, ya da öndeki binaların tamamen arkasındadır.
// Bu dosya three.js kullanmaz; işçide (sehir-isci.js) ve testte de çalışır. Çizen sınıf eleme.js içindedir.

/** Küme satırı: [ilk dizin, dizin sayısı, kutu x0 y0 z0 x1 y1 z1, eksen x y z, koninin kosinüsü, sinüsü, içindeki en büyük parçanın boyu] */
export const KS = 14;
/** Hücre satırı: [ilk küme, küme sayısı, ayrıntı kümelerinin ilki, kutu x0 y0 z0 x1 y1 z1, çeyreğin ortası x y z (ayrıntının uzaklığı buna göre ölçülür)] */
export const HS = 12;
// yön kovaları: 0 aşağı bakan | 1-8 duvarlar | 9-12 eğik çatılar | 13 düz dam ve zemin | 14 yönü sayılmayan (iki yüzü de görünen) üçgen
const KOVA = 15, TAU = Math.PI * 2;
// parça boyu sınıfları (m): ekranda yarım pikselin altında kalan parçalar atlanabilsin diye küçükler ayrı kümelenir
const BOYLAR = [0.4, 0.8, 1.6, 3.2, 6.4], BOYSAY = BOYLAR.length + 1;
const kova = (x, y, z) => y <= -0.2 ? 0 : y >= 0.97 ? 13 : y < 0.2 ? 1 + ((Math.atan2(z, x) / TAU + 1) * 8 + 0.5 | 0) % 8 : 9 + ((Math.atan2(z, x) / TAU + 1) * 4 + 0.5 | 0) % 4;

const boySinif = b => { let k = 0; while (k < BOYLAR.length && b > BOYLAR[k]) k++; return k; };

/**
 * Üçgenleri hücre + sınıf + yön sırasına dizer. İki üçgeni aynı köşeyle başlayan dörtgenler bölünmez.
 * p: konumlar, adim: konumun dizideki adımı, olcek: metreye çeviren çarpan, i: dizin
 * hucre(x, z, üçgen): hücre sırası (0 … hucreSay-1), sinif(ilk köşe): 1 ise yalnız yakında çizilen ayrıntı, tek(üçgen): yönüne göre elenebilir mi
 * boy(üçgen): üçgenin ait olduğu parçanın boyu (m)
 * orta(hücre): hücrenin çeyreğinin ortası [x, y, z]
 * Dönüş: { i: yeni dizin, k: Float32Array kümeler, h: Float32Array hücreler }
 */
export function kumele({ p, adim = 4, olcek = 1, i, hucre = () => 0, hucreSay = 1, sinif = null, tek = null, orta = null, boy = null }) {
  const U = i.length / 3, SB = boy ? KOVA * BOYSAY : KOVA, S = SB * 2, no = new Uint32Array(U), say = new Uint32Array(hucreSay * S + 1), N = new Float32Array(U * 3);
  for (let t = 0; t < U; t++) {
    const a = i[t * 3], A = a * adim, b = i[t * 3 + 1] * adim, c = i[t * 3 + 2] * adim, ax = p[A], ay = p[A + 1], az = p[A + 2], ux = p[b] - ax, uy = p[b + 1] - ay, uz = p[b + 2] - az, vx = p[c] - ax, vy = p[c + 1] - ay, vz = p[c + 2] - az;
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; N[t * 3] = x; N[t * 3 + 1] = y; N[t * 3 + 2] = z;
    const k = hucre(ax * olcek, az * olcek, t) * S + (sinif && sinif(a) ? SB : 0) + (boy ? boySinif(boy(t)) * KOVA : 0) + (tek && !tek(t) ? KOVA - 1 : kova(x, y, z)); no[t] = k; say[k + 1]++;
  }
  for (let k = 0; k < say.length - 1; k++) say[k + 1] += say[k];
  const bas = say.slice(), sira = new Uint32Array(U); for (let t = 0; t < U; t++) sira[bas[no[t]]++] = t;
  const y = new i.constructor(i.length), K = [], H = [];
  for (let h = 0; h < hucreSay; h++) {
    if (say[h * S] === say[(h + 1) * S]) continue; const ilk = K.length / KS, B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let ayr = -1;
    for (let s = 0; s < S; s++) {
      const q = h * S + s, a = say[q], b = say[q + 1]; if (s === SB) ayr = K.length / KS; if (a === b) continue;
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, nx = 0, ny = 0, nz = 0;
      for (let j = a; j < b; j++) { const t = sira[j]; nx += N[t * 3]; ny += N[t * 3 + 1]; nz += N[t * 3 + 2]; for (let e = 0; e < 3; e++) { const v = y[j * 3 + e] = i[t * 3 + e], o = v * adim, X = p[o], Y = p[o + 1], Z = p[o + 2]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z; } }
      const l = Math.hypot(nx, ny, nz); let c = -1; if (s % KOVA !== KOVA - 1 && l > 1e-6) { nx /= l; ny /= l; nz /= l; c = 1; for (let j = a; j < b; j++) { const t = sira[j] * 3, d = N[t] * nx + N[t + 1] * ny + N[t + 2] * nz; if (d < c && (N[t] || N[t + 1] || N[t + 2])) c = d; } c = Math.max(-1, c - 1e-7); }
      x0 *= olcek; y0 *= olcek; z0 *= olcek; x1 *= olcek; y1 *= olcek; z1 *= olcek; K.push(a * 3, (b - a) * 3, x0, y0, z0, x1, y1, z1, nx, ny, nz, c, Math.sqrt(Math.max(0, 1 - c * c)), boy ? BOYLAR[(s % SB) / KOVA | 0] ?? 1e9 : 1e9);
      B[0] = Math.min(B[0], x0); B[1] = Math.min(B[1], y0); B[2] = Math.min(B[2], z0); B[3] = Math.max(B[3], x1); B[4] = Math.max(B[4], y1); B[5] = Math.max(B[5], z1);
    }
    const son = K.length / KS; H.push(ilk, son - ilk, ayr < 0 ? son : ayr, ...B, ...(orta ? orta(h) : [0, 0, 0]));
  }
  return { i: y, k: Float32Array.from(K), h: Float32Array.from(H) };
}

/**
 * Üçgenleri birbirine değen parçalara ayırır ve kapalı parçaları (dışa bakan, deliksiz kabuk) bulur: dışarıdan bakınca kapalı parçanın arka yüzü görünemez.
 * Dönüş: { no: üçgenin parçası, kapali: parça başına 1/0, x, z: parçanın ortası, boy: parçanın köşegeni (m) }
 */
export function parcala(p, adim, i) {
  const n = p.length / adim, U = i.length / 3, m = 2 << 32 - Math.clz32(n), tablo = new Int32Array(m).fill(-1), esas = new Int32Array(n), q = new Int32Array(n * 3); for (let a = 0; a < n; a++) for (let e = 0; e < 3; e++) q[a * 3 + e] = Math.round(p[a * adim + e] * 500);   // 2 mm'den yakın köşeler tek sayılır
  for (let a = 0; a < n; a++) { const x = q[a * 3], y = q[a * 3 + 1], z = q[a * 3 + 2]; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)); h = (h ^ h >>> 15) & m - 1; for (;;) { const b = tablo[h]; if (b < 0) { tablo[h] = esas[a] = a; break; } if (q[b * 3] === x && q[b * 3 + 1] === y && q[b * 3 + 2] === z) { esas[a] = b; break; } h = h + 1 & m - 1; } }
  const ust = new Int32Array(n); for (let a = 0; a < n; a++) ust[a] = a; const bul = a => { while (ust[a] !== a) a = ust[a] = ust[ust[a]]; return a; };
  for (let t = 0; t < U; t++) { const a = bul(esas[i[t * 3]]), b = bul(esas[i[t * 3 + 1]]); if (a !== b) ust[a] = b; const c = bul(esas[i[t * 3 + 2]]); if (c !== b) ust[c] = b; }
  // her kenar iki yönde eşit sayıda geçiyorsa kabuk kapalıdır: kenarların karma sayıları yönüne göre toplanır, kapalıda toplam sıfırdır
  const sira = new Int32Array(n).fill(-1), no = new Int32Array(U), T1 = [], T2 = [], H = [], K = [], kar = (a, b, c) => { let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b + c, 0x85ebca77); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return (h ^ h >>> 15) >>> 0; };
  for (let t = 0; t < U; t++) {
    const a = esas[i[t * 3]], b = esas[i[t * 3 + 1]], c = esas[i[t * 3 + 2]], k = bul(a); let s = sira[k]; if (s < 0) { s = sira[k] = H.length; T1.push(0); T2.push(0); H.push(0); K.push(1e9, 1e9, -1e9, -1e9, k, 1e9, -1e9); } no[t] = s;
    for (let e = 0; e < 3; e++) { const o = e ? e === 1 ? b : c : a, x = q[o * 3], y = q[o * 3 + 1], z = q[o * 3 + 2], j = s * 7; if (x < K[j]) K[j] = x; if (z < K[j + 1]) K[j + 1] = z; if (x > K[j + 2]) K[j + 2] = x; if (z > K[j + 3]) K[j + 3] = z; if (y < K[j + 5]) K[j + 5] = y; if (y > K[j + 6]) K[j + 6] = y; }
    if (a === b || b === c || a === c) continue; for (let e = 0; e < 3; e++) { const u = e ? e === 1 ? b : c : a, w = e ? e === 1 ? c : a : b, ters = u > w, x = ters ? w : u, y = ters ? u : w, f = ters ? -1 : 1; T1[s] += f * kar(x, y, 1); T2[s] += f * kar(x, y, 7919); }
    const r = K[s * 7 + 4] * 3, X = q[r], Y = q[r + 1], Z = q[r + 2], ax = q[a * 3] - X, ay = q[a * 3 + 1] - Y, az = q[a * 3 + 2] - Z, bx = q[b * 3] - X, by = q[b * 3 + 1] - Y, bz = q[b * 3 + 2] - Z, cx = q[c * 3] - X, cy = q[c * 3 + 1] - Y, cz = q[c * 3 + 2] - Z; H[s] += ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
  }
  const N = H.length, kapali = new Uint8Array(N), x = new Float32Array(N), z = new Float32Array(N), boy = new Float32Array(N); for (let s = 0; s < N; s++) { kapali[s] = T1[s] === 0 && T2[s] === 0 && H[s] > 0 ? 1 : 0; const j = s * 7; x[s] = (K[j] + K[j + 2]) / 1000; z[s] = (K[j + 1] + K[j + 3]) / 1000; boy[s] = Math.sqrt((K[j + 2] - K[j]) ** 2 + (K[j + 6] - K[j + 5]) ** 2 + (K[j + 3] - K[j + 1]) ** 2) / 500; } return { no, kapali, x, z, boy };
}
/** Simge yapı ağının kümeleri: 40 m'lik hücreler; kapalı parçalar bütün olarak tek hücreye girer. seffaf: ardı görünen malzeme, arka yüzü elenmez */
export function yapiKumele(p, i, seffaf) {
  const { no, kapali, x, z, boy } = parcala(p, 3, i); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let a = 0; a < p.length; a += 3) { const X = p[a], Z = p[a + 2]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z; }
  const n = i.length < 900 ? 1 : Math.max(1, Math.min(9, Math.ceil(Math.max(x1 - x0, z1 - z0) / 40))), wx = (x1 - x0) / n || 1, wz = (z1 - z0) / n || 1, H = (v, a, w) => Math.max(0, Math.min(n - 1, Math.floor((v - a) / w)));
  return kumele({ p, adim: 3, i, hucreSay: n * n, hucre: (X, Z, t) => { const s = no[t]; return kapali[s] ? H(z[s], z0, wz) * n + H(x[s], x0, wx) : H(Z, z0, wz) * n + H(X, x0, wx); }, tek: t => !seffaf && kapali[no[t]] === 1, boy: t => boy[no[t]] });
}

/**
 * Köşeleri dizinde ilk geçtikleri sıraya dizer; dizin yerinde yeniden numaralanır, üçgenlerin sırası ve biçimi değişmez. Kümeleme yalnız dizini karıştırır, köşeler yapılış sırasında kalırdı:
 * yan yana üçgenlerin köşeleri bellekte dağınık olunca ekran kartı her köşe için ayrı satır okur (300 m'de üçgen başına 0,46 satır, dizilince 0,14). Yöntem: meshoptimizer'ın "vertex fetch" sıralaması (Arseny Kapoulkine, MIT)
 * l: [dizi, köşe başına sayı] ikilileri. Dönüş: aynı sırayla yeni diziler
 */
export function koseDiz(i, ...l) {
  const n = l[0][0].length / l[0][1], yer = new Int32Array(n).fill(-1); let s = 0; for (let k = 0; k < i.length; k++) { const a = i[k]; let y = yer[a]; if (y < 0) y = yer[a] = s++; i[k] = y; }
  for (let a = 0; a < n; a++) if (yer[a] < 0) yer[a] = s++;   // hiçbir üçgene girmeyen köşeler sona
  return l.map(([d, w]) => { const y = new d.constructor(d.length); for (let a = 0, k = 0; a < n; a++) for (let e = 0, o = yer[a] * w; e < w; e++) y[o + e] = d[k++]; return y; });
}

/** Kümelerin ve hücrelerin yerini kaydırır; dizinlerin başını da (ağ birleştirilirken) */
export function kaydir({ k, h }, x, y, z, dizin = 0, kume = 0) {
  const K = k.slice(), H = h.slice(); for (let a = 0; a < K.length; a += KS) { K[a] += dizin; K[a + 2] += x; K[a + 5] += x; K[a + 3] += y; K[a + 6] += y; K[a + 4] += z; K[a + 7] += z; }
  for (let a = 0; a < H.length; a += HS) { H[a] += kume; H[a + 2] += kume; H[a + 3] += x; H[a + 6] += x; H[a + 4] += y; H[a + 7] += y; H[a + 5] += z; H[a + 8] += z; H[a + 9] += x; H[a + 10] += y; H[a + 11] += z; } return { k: K, h: H };
}

/** Kutu düzlemlerin (görüş ya da ışık kutusu) tamamen dışında mı; pl: [nx, ny, nz, d] * n */
export function disarida(pl, x0, y0, z0, x1, y1, z1) {
  for (let q = 0; q < pl.length; q += 4) { const a = pl[q], b = pl[q + 1], c = pl[q + 2]; if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + pl[q + 3] < 0) return true; } return false;
}
/** Kümedeki bütün üçgenler göze sırtını dönmüş mü. K[a…]: küme satırı */
export const sirtDonuk = (K, a, ex, ey, ez) => sirtPayi(K, a, ex, ey, ez) < 0;
/** Aynı sınamanın payı (m): eksi ise küme sırtını dönmüştür ve göz bu kadar kıpırdayana dek dönük kalır */
export function sirtPayi(K, a, ex, ey, ez) {
  const c = K[a + 11]; if (c <= 0) return 1; const s = K[a + 12], nx = K[a + 8], ny = K[a + 9], nz = K[a + 10], hx = (K[a + 5] - K[a + 2]) / 2, hy = (K[a + 6] - K[a + 3]) / 2, hz = (K[a + 7] - K[a + 4]) / 2, dx = ex - K[a + 2] - hx, dy = ey - K[a + 3] - hy, dz = ez - K[a + 4] - hz;
  // koninin içindeki n için en büyük n·d: d'nin eksene izdüşümü ile eksene dik kesimin toplamı; kutunun yarı boyları da aynı biçimde eklenir
  const e = nx * dx + ny * dy + nz * dz, dik = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - e * e)); if (e * s > dik * c) return 1;   // göz koninin içinde
  return e * c + dik * s + Math.abs(nx) * hx + Math.abs(ny) * hy + Math.abs(nz) * hz + s * (hx + hy + hz);
}
/** Işığa sırtını dönmeyen (gölgeye girmeyecek) küme: gölge haritasına yalnız arka yüzler çizilir. L: ışığa doğru birim yön */
export const isigaBakar = (K, a, x, y, z, pay = 0) => { const c = K[a + 11]; if (c <= 0) return false; const s = K[a + 12], e = K[a + 8] * x + K[a + 9] * y + K[a + 10] * z; return e * c - Math.sqrt(Math.max(0, 1 - e * e)) * s > 0.002 + pay; };

/** Işıktan kaçan küme: iki yüzü de gölge düşüren kapalı parçada ışığa bakan yüz zaten öndedir */
export const isiktanDonuk = (K, a, x, y, z, pay = 0) => { const c = K[a + 11]; if (c <= 0) return false; const s = K[a + 12], e = K[a + 8] * x + K[a + 9] * y + K[a + 10] * z; return e * c + Math.sqrt(Math.max(0, 1 - e * e)) * s < -0.002 - pay; };

// ---------- ufuk: öndeki binaların örttüğü yükseklik ----------
const DIL = 1024, YX = new Float64Array(DIL + 1), YZ = new Float64Array(DIL + 1); for (let i = 0; i <= DIL; i++) { YX[i] = Math.cos(i / DIL * TAU); YZ[i] = Math.sin(i / DIL * TAU); }
const aci = (x, z) => { const a = Math.atan2(z, x) / TAU; return (a < 0 ? a + 1 : a) * DIL; };
/**
 * Gözün çevresi eşit açılı dilimlere bölünür; her dilimde binaların kesin örttüğü en yüksek eğim (yükseklik / uzaklık) tutulur.
 * Dilim ancak baştan sona örtülüyse dolar: yandaki sokaktan görünecek hiçbir şey elenmez.
 */
export class Ufuk {
  constructor() { this.e = new Float64Array(DIL); this.solU = new Float64Array(DIL); this.solE = new Float64Array(DIL); this.sagU = new Float64Array(DIL); this.sagE = new Float64Array(DIL); this.tam = new Float64Array(DIL); this.yarim = new Float64Array(DIL); this.ez = new Float64Array(DIL / 16); this.kirli = true; this.temizle(0, 0, 0); }
  temizle(x, y, z) { this.x = x; this.y = y; this.z = z; this.kirli = true; this.e.fill(-1e9); this.solU.fill(-1); this.sagU.fill(2); }
  /** n: taban çokgeni [x, z] * adet (dünya), ust: duvarın tepesi */
  ekle(n, bas, son, ust) {
    const H = ust - this.y; if (H <= 0.05) return; this.kirli = true; const { x, z, tam, yarim } = this, m = son - bas; if (m < 3) return;
    // çokgenin açı aralığı: ilk köşeye göre açılarak sürer, göz çokgenin içindeyse toplam tur olur
    let a0 = aci(n[bas * 2] - x, n[bas * 2 + 1] - z), en = a0, ks = a0, son0 = a0; const A = this.A ||= []; A.length = 0; A.push(a0);
    for (let i = 1; i < m; i++) { let a = aci(n[(bas + i) * 2] - x, n[(bas + i) * 2 + 1] - z), d = a - (son0 - Math.floor(son0 / DIL) * DIL); if (d > DIL / 2) d -= DIL; else if (d < -DIL / 2) d += DIL; a = son0 + d; A.push(a); if (a > en) en = a; if (a < ks) ks = a; son0 = a; }
    if (en - ks > DIL * 0.45) return; const b0 = Math.floor(ks), b1 = Math.floor(en); for (let b = b0; b <= b1; b++) { tam[b & DIL - 1] = -1e9; yarim[b & DIL - 1] = 1e9; }
    let alan = 0; for (let i = 0; i < m; i++) { const j = (i + 1) % m; alan += n[(bas + i) * 2] * n[(bas + j) * 2 + 1] - n[(bas + j) * 2] * n[(bas + i) * 2 + 1]; }
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, px = n[(bas + i) * 2] - x, pz = n[(bas + i) * 2 + 1] - z, qx = n[(bas + j) * 2] - x, qz = n[(bas + j) * 2 + 1] - z, c0 = px * qz - pz * qx; if (c0 * alan >= 0 || Math.abs(c0) < 1e-6) continue;   // yalnız göze bakan duvarlar
      const a = Math.min(A[i], A[j]), b = Math.max(A[i], A[j]), ex = qx - px, ez = qz - pz, K = H / c0, eg = (ux, uz) => K * (ux * ez - uz * ex), e1 = H / Math.hypot(px, pz), e2 = H / Math.hypot(qx, qz), ea = A[i] < A[j] ? e1 : e2, eb = A[i] < A[j] ? e2 : e1;
      for (let t = Math.floor(a), s = Math.floor(b); t <= s; t++) { const w = t & DIL - 1, s0 = t >= a ? eg(YX[w], YZ[w]) : ea, s1 = t + 1 <= b ? eg(YX[w + 1], YZ[w + 1]) : eb, e = Math.min(s0, s1); if (t >= a && t + 1 <= b) { if (e > tam[w]) tam[w] = e; } else if (e < yarim[w]) yarim[w] = e; }
    }
    for (let b = b0; b <= b1; b++) {
      const w = b & DIL - 1, e = Math.max(tam[w], yarim[w] < 1e8 ? yarim[w] : -1e9);
      if (b >= ks && b + 1 <= en) { if (e > this.e[w]) this.e[w] = e; continue; } if (e < 0 || b0 === b1) continue;
      // dilimin bir yanını örtüyor: öbür yanını komşu bina kapatıyorsa birlikte doldururlar (bitişik nizam)
      if (b < ks) { const u = ks - b; if (u < this.sagU[w] || this.sagU[w] > 1) { this.sagU[w] = u; this.sagE[w] = e; } } else { const u = en - b; if (u > this.solU[w] || this.solU[w] < 0) { this.solU[w] = u; this.solE[w] = e; } }
      if (this.solU[w] >= this.sagU[w] - 1e-3) { const q = Math.min(this.solE[w], this.sagE[w]); if (q > this.e[w]) this.e[w] = q; }
    }
  }
  /** On altışarlı dilim öbeklerinin en alçağı: geniş kutular dilim dilim gezilmez */
  _ozet() { const { e, ez } = this; for (let i = 0; i < ez.length; i++) { let m = e[i * 16]; for (let k = i * 16 + 1; k < i * 16 + 16; k++) if (e[k] < m) m = e[k]; ez[i] = m; } this.kirli = false; }
  /** Kutunun hiçbir yeri ufkun üstünde değilse true */
  gizli(x0, y0, z0, x1, y1, z1) {
    const { e } = this, X0 = x0 - this.x, X1 = x1 - this.x, Z0 = z0 - this.z, Z1 = z1 - this.z, H = y1 - this.y, sx = X0 > 0 ? 1 : X1 < 0 ? -1 : 0, sz = Z0 > 0 ? 1 : Z1 < 0 ? -1 : 0, dx = sx > 0 ? X0 : sx < 0 ? -X1 : 0, dz = sz > 0 ? Z0 : sz < 0 ? -Z1 : 0, d2 = dx * dx + dz * dz; if (d2 < 1) return false;
    let eg; if (H > 0) eg = H / Math.sqrt(d2); else { const u = Math.max(-X0, X1), v = Math.max(-Z0, Z1); eg = H / Math.sqrt(u * u + v * v); }
    const a = aci((X0 + X1) / 2, (Z0 + Z1) / 2); if (e[Math.floor(a) & DIL - 1] < eg) return false;   // ortası görünüyorsa kenarlara bakılmaz
    // gözün gördüğü iki uç köşe, kutunun hangi yanında durduğundan bellidir
    const ux = sz * sx > 0 ? X1 : X0, uz = sx === 0 ? sz > 0 ? Z0 : Z1 : Z0, vx = sx === 0 || sz * sx < 0 ? X1 : sz ? X0 : sx > 0 ? X0 : X1, vz = sx === 0 ? uz : Z1; let ks = aci(sx < 0 && !sz ? X1 : ux, uz) - a, en = aci(vx, vz) - a;
    if (ks > DIL / 2) ks -= DIL; else if (ks < -DIL / 2) ks += DIL; if (en > DIL / 2) en -= DIL; else if (en < -DIL / 2) en += DIL; if (ks > en) { const t = ks; ks = en; en = t; } if (ks > 0) ks = 0; if (en < 0) en = 0;
    if (en - ks > DIL * 0.45) return false; if (this.kirli) this._ozet(); const { ez } = this; for (let b = Math.floor(a + ks), s = Math.floor(a + en); b <= s;) { const w = b & DIL - 1; if (!(w & 15) && b + 15 <= s && ez[w >> 4] >= eg) { b += 16; continue; } if (e[w] < eg) return false; b++; } return true;
  }
}
