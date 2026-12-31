// Oyuncular arası çarpışma: jet jete, jet yayaya, yaya yayaya; bir de öndeki jetin hava akımı. DOM ve sahne bilmez, saf hesap.
// Herkes yalnız kendine düşen itmeyi uygular; karşınınki `veri` ile bildirilir, karşı taraf aynı çarpmayı kendi gördüyse bildirim atlanır.
// Gövde ekseni: ileri -Z, sağ +X, yukarı +Y. Kapsüller jet.js ölçülerindendir (burundan lüleye 14,4 m, depodan depoya 7,7 m).
const JET = 6300, INSAN = 75, KAZA_HIZI = 25, SEKME = 0.25, TEKER = 1.42;   // kg, kg, m/s, geri sekme payı, gövde ekseninden tekere
const DOGUS = 3, YENIDEN = 0.12, BILDIRIM = 1, TEPKI = 0.1, GEC = 0.3;     // sn: doğuş dokunulmazlığı, iki itme arası, aynı çarpma sayılan süre, karşının geç görme payı, verisinde tepkisi görünmediyse en çok
const ILERI = 0.4, ESKI = 400, AYRIL = 5, SAVUR = 14, YARI = 0.36, BOY = 1.78, BASAMAK = 0.5;
const KAPSUL = [   // [x, y, z, x, y, z, yarıçap]
  [0, -0.15, -7.4, 0, 0, -3.6, 0.38], [0, 0.1, -3.2, 0, 0.1, 5, 0.72], [0, 0.6, 3.6, 0, 2.45, 4.4, 0.15],                                                                                             // burun, gövde, dikey kuyruk
  ...[-1, 1].flatMap(s => [[s * 0.8, -0.2, -0.9, s * 3.5, -0.2, 0.75, 0.2], [s * 0.8, -0.2, 0.3, s * 3.5, -0.2, 1, 0.2], [s * 0.8, -0.2, 1.5, s * 3.5, -0.2, 1.3, 0.2], [s * 3.72, -0.2, -0.65, s * 3.72, -0.2, 2.15, 0.16], [s * 0.7, -0.17, 3.9, s * 2, -0.25, 4.4, 0.14]])   // kanat (önü, ortası, arkası), uç deposu, yatay kuyruk
];
const JET_R = 8.2, sin = (v, a, b) => v < a ? a : v > b ? b : v, yum = (v, a, b) => { const t = sin((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sonlu = (...l) => l.every(Number.isFinite), yuvar = v => Math.round(v * 1000) / 1000 || 0;

/** Uçak türleri, ağdaki sırayla (ucaklar.js): kütle, kapsülleri saran yarıçap, tekerin yere uzaklığı, yürüyeni durduran gövde kutusu (ileri kayma, yarı en, yarı boy, yükseklik), kapsüller. İlki ve sonuncusu NF-5'in gövdesidir */
const NF5 = { kutle: JET, R: JET_R, teker: TEKER, kay: 1.39, a: 0.95, b: 7.2, h: 2.4, kapsul: KAPSUL };
const TUR = [NF5, { kutle: 58000, R: 21.5, teker: 3.3, kay: -1.8, a: 1.98, b: 18.6, h: 5.9, kapsul: [[0, 0.5, -15, 0, 0.6, 11, 2], [0, 1.1, 12, 0, 1.9, 19.6, 1], [0, 3.6, 12.6, 0, 8.1, 17.4, 0.35], ...[-1, 1].flatMap(s => [[s * 2, -1.35, -2.6, s * 16.4, 0.1, 6, 0.4], [s * 2, -1.35, 2, s * 16.4, 0.1, 7, 0.35], [s * 5.75, -1.45, -5.6, s * 5.75, -1.45, -2.2, 1.1], [s * 0.8, 1.7, 15.4, s * 6, 2.2, 17.9, 0.3]])] },
  { kutle: 2700, R: 6.6, teker: 1.6, kay: -0.7, a: 0.6, b: 5.2, h: 2.4, kapsul: [[0, 0.22, -4, 0, 0.35, 2.6, 0.5], [0, 0.45, 2.6, 0, 0.6, 5.6, 0.25], [0, 0.6, 4.6, 0, 1.95, 5.3, 0.12], [0, -0.9, -4.1, 0, 1.3, -4.1, 0.1], ...[-1, 1].flatMap(s => [[s * 0.4, -0.26, -0.5, s * 5, 0.16, -0.1, 0.13], [s * 0.4, -0.26, 0.8, s * 5, 0.16, 0.55, 0.1], [s * 0.2, 0.6, 4.8, s * 1.9, 0.62, 5, 0.1]])] }, NF5];
const turu = j => TUR[j?.ucak] || NF5;

/** Şekil: merkeze göre dünya ekseninde kapsüller. u: uçlar, m: orta nokta, L: yarı boy */
const sekil = n => ({ n, u: new Float64Array(n * 6), m: new Float64Array(n * 3), L: new Float64Array(n), r: new Float64Array(n) }), sekiller = () => new Map([NF5, TUR[1], TUR[2]].map(T => { const S = sekil(T.kapsul.length); T.kapsul.forEach((k, i) => { S.r[i] = k[6]; S.L[i] = Math.hypot(k[3] - k[0], k[4] - k[1], k[5] - k[2]) / 2; }); return [T, S]; })), SA = sekiller(), SB = sekiller(), SY = sekil(1);
SY.u.set([0, YARI, 0, 0, BOY - YARI, 0]); SY.m[1] = BOY / 2; SY.L[0] = BOY / 2 - YARI; SY.r[0] = YARI;
function dondur(q, x, y, z, s, k) { const a = 2 * (q[1] * z - q[2] * y), b = 2 * (q[2] * x - q[0] * z), c = 2 * (q[0] * y - q[1] * x), w = q[3]; s[k] = x + w * a + q[1] * c - q[2] * b; s[k + 1] = y + w * b + q[2] * a - q[0] * c; s[k + 2] = z + w * c + q[0] * b - q[1] * a; }
function jetSekli(q, T, M) { const S = M.get(T); for (let i = 0; i < S.n; i++) { const k = T.kapsul[i]; dondur(q, k[0], k[1], k[2], S.u, i * 6); dondur(q, k[3], k[4], k[5], S.u, i * 6 + 3); for (let j = 0; j < 3; j++) S.m[i * 3 + j] = (S.u[i * 6 + j] + S.u[i * 6 + 3 + j]) / 2; } return S; }

/** En yakın kapsül çifti (A, B'ye göre d kadar uzakta). E.d: aradaki boşluk (iç içeyse eksi), n: B'den A'ya, p: B merkezine göre değme noktası */
const E = { d: 0, nx: 0, ny: 0, nz: 0, px: 0, py: 0, pz: 0 };
function enYakin(A, B, dx, dy, dz) {
  E.d = 1e9; for (let i = 0; i < A.n; i++) for (let j = 0; j < B.n; j++) {
    const ry = A.r[i] + B.r[j], sinir = A.L[i] + B.L[j] + ry + E.d, mx = A.m[i * 3] + dx - B.m[j * 3], my = A.m[i * 3 + 1] + dy - B.m[j * 3 + 1], mz = A.m[i * 3 + 2] + dz - B.m[j * 3 + 2]; if (sinir < 0 || mx * mx + my * my + mz * mz > sinir * sinir) continue;
    // iki doğru parçasının en yakın noktaları
    const a = i * 6, b = j * 6, px = A.u[a] + dx, py = A.u[a + 1] + dy, pz = A.u[a + 2] + dz, ux = A.u[a + 3] + dx - px, uy = A.u[a + 4] + dy - py, uz = A.u[a + 5] + dz - pz, qx = B.u[b], qy = B.u[b + 1], qz = B.u[b + 2], vx = B.u[b + 3] - qx, vy = B.u[b + 4] - qy, vz = B.u[b + 5] - qz, wx = px - qx, wy = py - qy, wz = pz - qz;
    const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, uw = ux * wx + uy * wy + uz * wz, vw = vx * wx + vy * wy + vz * wz, D = uu * vv - uv * uv; let s = D > 1e-9 * uu * vv ? sin((uv * vw - uw * vv) / D, 0, 1) : 0.5, t = (uv * s + vw) / vv; if (t < 0) { t = 0; s = sin(-uw / uu, 0, 1); } else if (t > 1) { t = 1; s = sin((uv - uw) / uu, 0, 1); }
    const cx = qx + vx * t, cy = qy + vy * t, cz = qz + vz * t, x = px + ux * s - cx, y = py + uy * s - cy, z = pz + uz * s - cz, L = Math.sqrt(x * x + y * y + z * z), d = L - ry; if (d >= E.d) continue; E.d = d; if (L > 1e-6) { E.nx = x / L; E.ny = y / L; E.nz = z / L; } else E.nx = E.ny = E.nz = 0; const g = B.r[j]; E.px = cx + E.nx * g; E.py = cy + E.ny * g; E.pz = cz + E.nz * g;
  } return E.d;
}
/** Süpürmeli denetim: A, B'ye göre r0'dan r1'e giderken değiyor mu. Dönüş: değme anı 0–1, değmiyorsa -1 */
function supur(A, B, R, x0, y0, z0, x1, y1, z1) {
  const X = x1 - x0, Y = y1 - y0, Z = z1 - z0, L = Math.sqrt(X * X + Y * Y + Z * Z), h = L > 1e-9 ? sin(-(x0 * X + y0 * Y + z0 * Z) / (L * L), 0, 1) : 1, hx = x0 + X * h, hy = y0 + Y * h, hz = z0 + Z * h; if (hx * hx + hy * hy + hz * hz > R * R) return -1;
  if (L > 1e-6 && enYakin(A, B, x0, y0, z0) >= 0) { let s = 0, d = E.d; for (let i = 0; i < 64 && s < 1; i++) { s = Math.min(1, s + Math.max(d, 0.02) / L); d = enYakin(A, B, x0 + X * s, y0 + Y * s, z0 + Z * s); if (d < 0.005) return s; } if (s >= 1) return -1; }
  return enYakin(A, B, x1, y1, z1) < 0 ? 1 : -1;
}

/** Bir oyuncunun kareden kareye izi: bir önceki yer, ivme, dokunulmazlık. Yer ve hız "şimdi"ye götürülmüş olandır */
class Iz {
  constructor(t) { this.T = NF5; this.var = this.yayaVar = this.bekliyor = this.kaza = this.yerde = false; this.jetAc = t + DOGUS; this.yayaAc = t; this.oynakAc = -9; this.kare = 0; this.uzak = 1e9; this.hx = this.hy = this.hz = 0; this.ax = this.ay = this.az = 0; this.gx = this.gy = this.gz = 0; this.x = this.y = this.z = this.vx = this.vy = this.vz = 0; this.ox = this.oy = this.oz = 0; this.q = null; this.yx = this.yy = this.yz = this.yvx = this.yvy = this.yvz = 0; this.wx = this.wy = this.wz = 0; this.sx = this.sy = this.sz = 0; this.yYerde = true; this.tAn = -9; this.tYaya = false; this.tx = this.ty = this.tz = 0; this.bx = this.by = this.bz = 0; this.tUzun = false; this.sonJet = this.sonYaya = -9; this.ayrik = true; this.jeton = []; this.ilkKare = false; this.icSure = 0; this.icAn = -9; this.yas = 0; }
  /** o: durum, t: şimdi (sn), yas: verinin yaşı (sn), oynadi: verinin yaşı birden değişti. false: sayı bozuk */
  izle(o, t, dt, yas, oynadi = false) {
    const j = o.jet; if (!j || !Number.isFinite(j.x + j.y + j.z + j.hx + j.hy + j.hz + j.q[0] + j.q[1] + j.q[2] + j.q[3])) return false; this.T = turu(j); const i = Math.min(yas, ILERI), ilk = !this.var, S = o.pay, X = S ? j.x - S[0] : j.x, Y = S ? j.y - S[1] : j.y, Z = S ? j.z - S[2] : j.z;   // yumuşatılmış görüntü değil, verinin kendisi
    let tepki = t - this.tAn < 1 && t - yas < this.tAn + TEPKI;
    if (!tepki && this.tUzun && t - this.tAn < 1) { const h = this.tYaya ? o.yaya : j, g = h ? ((h.hx || 0) - this.bx) * this.tx + (this.tYaya ? 0 : ((h.hy || 0) - this.by) * this.ty) + ((h.hz || 0) - this.bz) * this.tz : 1e9, T = this.tx ** 2 + (this.tYaya ? 0 : this.ty ** 2) + this.tz ** 2; tepki = t - yas < this.tAn + GEC && g < T / 2; if (!tepki) this.tUzun = false; }   // bildirim yavaş yoldan gidiyor: çarptığını daha öğrenmemiş
    if (!ilk) {
      const ex = X - this.gx - j.hx * dt, ey = Y - this.gy - j.hy * dt, ez = Z - this.gz - j.hz * dt, esik = 30 + (oynadi ? Math.hypot(j.hx, j.hy, j.hz) * Math.max(yas, this.yas / 1000) : 0); if (oynadi) this.ilkKare = true; let dx = (j.hx - this.hx) / dt, dy = (j.hy - this.hy) / dt, dz = (j.hz - this.hz) / dt; const g = Math.hypot(dx, dy, dz);
      if (ex * ex + ey * ey + ez * ez > esik * esik || this.kaza && !j.kaza) { this.jetAc = t + DOGUS; this.ax = this.ay = this.az = 0; this.ilkKare = true; } else if (this.bekliyor && !o.bekliyor) this.jetAc = Math.max(this.jetAc, t + 1);
      if (t - this.tAn < 0.8 || g > 400) this.ax = this.ay = this.az = 0; else { if (g > 70) { dx *= 70 / g; dy *= 70 / g; dz *= 70 / g; } const k = 1 - Math.exp(-dt / 0.1); this.ax += (dx - this.ax) * k; this.ay += (dy - this.ay) * k; this.az += (dz - this.az) * k; }
    }
    this.ox = this.x; this.oy = this.y; this.oz = this.z; const e = i * i / 2; this.gx = X; this.gy = Y; this.gz = Z; this.hx = j.hx; this.hy = j.hy; this.hz = j.hz; this.q = j.q; this.yerde = !!j.yerde; this.kaza = !!j.kaza; this.bekliyor = !!o.bekliyor;
    this.x = X + j.hx * i + this.ax * e; this.y = Y + j.hy * i + this.ay * e; this.z = Z + j.hz * i + this.az * e; this.vx = j.hx + this.ax * i; this.vy = j.hy + this.ay * i; this.vz = j.hz + this.az * i;
    if (tepki && !this.tYaya) { const s = t - this.tAn; this.vx += this.tx; this.vy += this.ty; this.vz += this.tz; this.x += this.tx * s; this.y += this.ty * s; this.z += this.tz * s; }   // çarptığını bizden geç öğrenecek: tepkisini şimdiden hesaba kat
    if (ilk || this.ilkKare) { this.ox = this.x - this.vx * dt; this.oy = this.y - this.vy * dt; this.oz = this.z - this.vz * dt; this.ilkKare = false; }
    const y = o.yaya; if (!y || !Number.isFinite(y.x + y.y + y.z)) { this.yayaVar = false; this.var = true; return !y; }
    const dogdu = !this.yayaVar || Math.hypot(y.x - this.sx, y.y - this.sy, y.z - this.sz) > 5 + 12 * dt; if (dogdu) { this.yayaAc = t + DOGUS; this.yvx = y.hx || 0; this.yvy = y.hy || 0; this.yvz = y.hz || 0; } else if (Number.isFinite(y.hx)) { this.yvx = y.hx; this.yvy = y.hy || 0; this.yvz = y.hz || 0; } else { this.yvx = (y.x - this.sx) / dt; this.yvy = (y.y - this.sy) / dt; this.yvz = (y.z - this.sz) / dt; }
    this.sx = y.x; this.sy = y.y; this.sz = y.z; this.wx = this.yx; this.wy = this.yy; this.wz = this.yz; this.yx = y.x; this.yy = y.y; this.yz = y.z;   // yaya ileri götürülmez: herkes ötekine kendi ekranında gördüğü yerde değer
     this.yYerde = y.yerde !== false; if (tepki && this.tYaya) { this.yvx += this.tx; this.yvz += this.tz; }   // yeri değil yalnız hızı: arkası duvarsa savrulmaz, varsayılan boşluktan içinden geçilirdi
     if (dogdu) { this.wx = this.yx; this.wy = this.yy; this.wz = this.yz; }
    this.yayaVar = this.var = true; return true;
  }
}

/** Park etmiş jetin gövdesi: yaya.js içindeki `ucak` kutusuyla aynı biçim */
export function jetKutusu(jet) { const q = jet.q, fx = -2 * (q[0] * q[2] + q[3] * q[1]), fz = -(1 - 2 * (q[0] * q[0] + q[1] * q[1])), L = Math.hypot(fx, fz) || 1, s = L > 1e-6 ? fx / L : 0, c = L > 1e-6 ? -fz / L : 1, T = turu(jet), y0 = jet.y - T.teker; return { x: jet.x + s * T.kay, z: jet.z - c * T.kay, a: T.a, b: T.b, h: y0 + T.h, y0, cs: -c, sn: s }; }

export class Carpisma {
  constructor() { this.sifirla(); }
  /** Odadan çıkınca: bütün izler silinir */
  sifirla() { this.t = 0; this.kare = 0; this.ben = null; this.kayit = new Map(); this.liste = []; }

  /** Bu karede bana düşen itmeler. ben: { no, jet, yaya }, otekiler: OdaAg.oku() çıktısı. Dizi her karede yeniden kullanılır.
   *  Sonuç: it (yer, m) ve hiz (hız değişimi, m/s) bana; karsi ona. siddet 0–1. veri doluysa ona 'carpma' olayıyla yollanır */
  adim(dt, ben, otekiler) {   // sakin(no): halayda, masada ya da namazda duran (0: ben); öyleleri itişmez
    const l = this.liste; l.length = 0; if (!(dt > 0) || !ben) return l; this.t += dt; this.kare++; const t = this.t, B = this.ben ||= new Iz(t); this.no = ben.no; if (!B.izle(ben, t, dt, 0) || B.bekliyor || B.kaza || ben.yaya?.binek) return l;   // arabadaki ya da tramvaydaki oyuncuyu aracı korur
    for (const o of otekiler) {
      let k = this.kayit.get(o.no); if (!k) this.kayit.set(o.no, k = new Iz(t)); k.kare = this.kare; const yas = Math.max(0, o.yas || 0), oyna = Math.abs(yas - k.yas) > 100 * dt + 0.5, iyi = k.izle(o, t, dt, yas / 1000, oyna); k.yas = yas; if (oyna || yas > ESKI) k.oynakAc = t + 0.2; if (!iyi || k.bekliyor) continue;
      const P = B.yayaVar, R = k.yayaVar && !o.yaya.binek; k.uzak = Math.hypot((P ? B.yx : B.x) - (R ? k.yx : k.x), (P ? B.yy : B.y) - (R ? k.yy : k.y), (P ? B.yz : B.z) - (R ? k.yz : k.z));
      if (yas > ESKI) continue;
      if (P) { if (!k.kaza) this._yayaJet(B, k, o.no, dt, false); if (R && !this.sakin?.(0) && !this.sakin?.(o.no)) this._yayaYaya(B, k, o.no, dt); } else if (!k.kaza) { this._jetJet(B, k, o.no, dt); if (R) this._yayaJet(k, B, o.no, dt, true); }
    }
    if (this.kare % 120 === 0) for (const [no, k] of this.kayit) if (this.kare - k.kare > 120) this.kayit.delete(no); return l;
  }
  _sonuc(kime, tur, siddet, kaza, k) { const s = { kime, tur, it: [0, 0, 0], hiz: [0, 0, 0], karsi: [0, 0, 0], siddet, kaza, nokta: [yuvar(k.x + E.px), yuvar(k.y + E.py), yuvar(k.z + E.pz)], veri: null }; this.liste.push(s); return s; }
  _bildirim(s) { s.veri = { tur: s.tur, hiz: s.karsi, siddet: yuvar(s.siddet), kaza: s.kaza, nokta: s.nokta }; }
  _tepki(k, v, yaya, an = this.t) { k.tAn = an; k.tYaya = yaya; k.tx = v[0]; k.ty = v[1]; k.tz = v[2]; k.tUzun = an === this.t; k.bx = yaya ? k.yvx : k.hx; k.by = k.hy; k.bz = yaya ? k.yvz : k.hz; }

  _jetJet(B, k, no, dt) {
    const t = this.t; if (t < B.jetAc || t < k.jetAc) return; if (t < k.oynakAc && Math.hypot(B.vx - k.vx, B.vy - k.vy, B.vz - k.vz) < KAZA_HIZI) return;   // hattı takılanın yeri birkaç metre şaşar: yakın uçarken ona değilmiş sayılmaz, hızlı karşılaşma yine sayılır
    const park = k.yayaVar;                      // sahibi yürüyen jet yerinden oynamaz
    // iki taraf da aynı sırayla hesaplar: küçük numaralı oyuncu hep A
    const ters = this.no > no, A = ters ? k : B, C = ters ? B : k, x0 = A.ox - C.ox, y0 = A.oy - C.oy, z0 = A.oz - C.oz, x1 = A.x - C.x, y1 = A.y - C.y, z1 = A.z - C.z, X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
    const h = X * X + Y * Y + Z * Z, u = h > 1e-12 ? sin(-(x0 * X + y0 * Y + z0 * Z) / h, 0, 1) : 1; if ((x0 + X * u) ** 2 + (y0 + Y * u) ** 2 + (z0 + Z * u) ** 2 > (A.T.R + C.T.R) ** 2) return;
    const s = supur(jetSekli(A.q, A.T, SA), jetSekli(C.q, C.T, SB), A.T.R + C.T.R, x0, y0, z0, x1, y1, z1); if (s < 0) return;
    let nx = E.nx, ny = E.ny, nz = E.nz; if (A.yerde && C.yerde) ny = 0; let L = Math.hypot(nx, ny, nz); if (L < 0.1) { nx = x1; ny = A.yerde && C.yerde ? 0 : y1; nz = z1; L = Math.hypot(nx, ny, nz); } if (L < 0.01) { dondur(A.q, 1, 0, 0, V, 0); nx = V[0]; ny = 0; nz = V[2]; L = Math.hypot(nx, nz); if (L < 0.1) { nx = L = 1; nz = 0; } } 
    // uzun süre iç içe kaldılarsa (üst üste doğma) en yakın kapsül değil, merkezden merkeze yatay yön ayırır
    k.icSure = E.d < -0.05 && s >= 1 ? t - k.icAn < 0.1 ? k.icSure + dt : 0 : 0; k.icAn = t; if (k.icSure > 0.25) { dondur(A.q, 1, 0, 0, V, 0); const yan = x1 * V[0] + z1 * V[2], m = Math.hypot(x1, z1); if (m > 1.5) { nx = x1; nz = z1; } else { const S = yan < -0.05 ? -1 : 1; nx = V[0] * S; nz = V[2] * S; } ny = 0; L = Math.hypot(nx, nz); if (L < 0.05) { nx = L = 1; nz = 0; } }
    nx /= L; ny /= L; nz /= L;
    const wx = A.vx - C.vx, wy = (A.yerde ? 0 : A.vy) - (C.yerde ? 0 : C.vy), wz = A.vz - C.vz, bagil = Math.hypot(wx, wy, wz), vn = wx * nx + wy * ny + wz * nz, tersA = park && A === k ? 0 : 1 / A.T.kutle, tersC = park && C === k ? 0 : 1 / C.T.kutle, yA = A.yerde ? 0 : tersA, yC = C.yerde ? 0 : tersC, K = (nx * nx + nz * nz) * (tersA + tersC) + ny * ny * (yA + yC); if (K <= 0) return;
    // iç içe geçme payı: süpürmede değdikten sonra fazladan gidilen yol, yoksa kapsüllerin derinliği
    const girik = s < 1 ? Math.max(0, -(X * nx + Y * ny + Z * nz) * (1 - s)) + 0.02 : Math.max(0, -E.d), ayir = Math.min(girik, Math.sqrt(h) + AYRIL * dt), yon = ters ? -1 : 1, pay = ters ? tersC : tersA, payY = ters ? yC : yA, kaza = bagil >= KAZA_HIZI && vn < 0;
    const vur = vn < -0.15 && t - k.sonJet > YENIDEN; if (!vur && !girik) return; const r = this._sonuc(no, 'jet-jet', vur ? kaza ? 1 : sin(bagil / KAZA_HIZI, 0, 1) : 0, vur && kaza, C);
    if (!r.kaza) { const g = yon * ayir / K; r.it[0] = nx * g * pay; r.it[1] = ny * g * payY; r.it[2] = nz * g * pay; B.x += r.it[0]; B.y += r.it[1]; B.z += r.it[2]; } if (!vur) return;
    const J = -(1 + SEKME) * vn / K, oA = ters ? tersA : tersC, oY = ters ? yA : yC; r.hiz[0] = yon * nx * J * pay; r.hiz[1] = yon * ny * J * payY; r.hiz[2] = yon * nz * J * pay; r.karsi[0] = yuvar(-yon * nx * J * oA); r.karsi[1] = yuvar(-yon * ny * J * oY); r.karsi[2] = yuvar(-yon * nz * J * oA);
    k.sonJet = t; if (r.kaza) B.kaza = true; if (park) return; k.jeton.push({ t, yaya: false, kaza: r.kaza }); if (k.jeton.length > 6) k.jeton.shift(); this._tepki(k, r.karsi, false); this._bildirim(r);
  }

  /** Y: yürüyen, J: jet. benJet: jet benim. Duran jet kutu gibi engeldir, yürüyen jet savurur */
  _yayaJet(Y, J, no, dt, benJet) {
    const t = this.t, dx = Y.yx - J.x, dy = Y.yy - J.y, dz = Y.yz - J.z, hiz = Math.hypot(J.vx, J.vy, J.vz), k = benJet ? Y : J; if (Math.hypot(dx, dy, dz) > 40 + hiz * dt) return; const T = J.T;
    if (hiz > 1 && t >= Y.yayaAc && t >= J.jetAc && t >= J.oynakAc && t - k.sonYaya > 1) {
      const s = supur(SY, jetSekli(J.q, T, SA), T.R + 2, Y.wx - J.ox, Y.wy - J.oy, Y.wz - J.oz, dx, dy, dz), wx = Y.yvx - J.vx, wy = Y.yvy - J.vy, wz = Y.yvz - J.vz;
      if (s >= 0 && (wx * E.nx + wy * E.ny + wz * E.nz < 0 || E.d < -0.1)) {
        // jetin yolunun yanına, biraz da gidiş yönüne savrulur
        const H = Math.hypot(J.vx, J.vz); let ux = H > 0.3 ? J.vx / H : 0, uz = H > 0.3 ? J.vz / H : 0; if (H <= 0.3) { ux = E.nx; uz = E.nz; } const yan = -uz * dx + ux * dz, S = Math.abs(yan) > 0.05 ? Math.sign(yan) : (benJet ? no : this.no) & 1 ? 1 : -1; let x = ux * 0.5 - uz * S * 0.85, z = uz * 0.5 + ux * S * 0.85; const L = Math.hypot(x, z) || 1; x /= L; z /= L; if (!Number.isFinite(x + z)) { x = 1; z = 0; }
        const bagil = Math.hypot(wx, wy, wz), D = sin(bagil * 1.2, 1.5, SAVUR), yuk = D > 3 ? Math.min(4.5, D * 0.32) : 0, g = D * INSAN / T.kutle, r = this._sonuc(no, benJet ? 'jet-yaya' : 'yaya-jet', sin(bagil / 20, 0.05, 1), false, J), W = [yuvar(x * D), yuvar(yuk), yuvar(z * D)], V2 = [-x * g, 0, -z * g];
        if (benJet) { r.hiz = V2; r.karsi = W; } else { r.hiz = W; r.karsi = V2.map(yuvar4); r.it[0] = x * 0.25; r.it[2] = z * 0.25; } k.sonYaya = t; k.jeton.push({ t, yaya: true, kaza: false }); if (k.jeton.length > 6) k.jeton.shift(); this._tepki(k, r.karsi, benJet); this._bildirim(r); return;
      }
    }
    if (benJet || hiz > 4 || hiz > 1 && t - k.sonYaya > 1) return;                                             // duran jette yalnız yürüyen kendini çeker
    const q = J.q, fx = -2 * (q[0] * q[2] + q[3] * q[1]), fz = -(1 - 2 * (q[0] * q[0] + q[1] * q[1])), L = Math.hypot(fx, fz); if (L < 0.3) return; const f = fx / L, c = fz / L, alt = J.y - (J.yerde ? T.teker : 0.6); if (Y.yy + BASAMAK >= J.y - T.teker + T.h || Y.yy + BOY < alt) return;
    const X = dx - f * T.kay, Z = dz - c * T.kay; let u = -c * X + f * Z, v = f * X + c * Z; const A = T.a + YARI - 0.02, U = T.b + YARI - 0.02, a = A - Math.abs(u), b = U - Math.abs(v); if (a <= 0 || b <= 0) return;
    const en = Math.min(Math.min(a, b), 9 * dt); if (a < b) { v = 0; u = en * (u < 0 ? -1 : 1); } else { u = 0; v = en * (v < 0 ? -1 : 1); } E.px = dx; E.py = dy + 1; E.pz = dz; const r = this._sonuc(no, 'yaya-jet', 0, false, J); r.it[0] = -c * u + f * v; r.it[2] = f * u + c * v; Y.yx += r.it[0]; Y.yz += r.it[2];
  }

  _yayaYaya(B, k, no, dt) {
    const t = this.t; if (t < B.yayaAc || t < k.yayaAc || Math.abs(B.yy - k.yy) > BOY - 0.1) return; const R = YARI * 2, x0 = B.wx - k.wx, z0 = B.wz - k.wz, x1 = B.yx - k.yx, z1 = B.yz - k.yz, X = x1 - x0, Z = z1 - z0, h = X * X + Z * Z, s = h > 1e-12 ? sin(-(x0 * X + z0 * Z) / h, 0, 1) : 1, d = Math.hypot(x0 + X * s, z0 + Z * s), son = Math.hypot(x1, z1), d0 = Math.hypot(x0, z0); if (son > R + 0.6 && t - k.sonYaya > 0.8) k.ayrik = true; if (d >= R || son >= R && (d > R * 0.6 || d0 < R)) return;
    const icinden = son >= R; let nx = icinden ? x0 : x1, nz = icinden ? z0 : z1, L = Math.hypot(nx, nz); if (L < 0.02) { nx = this.no < no ? -1 : 1; nz = 0; L = 1; } nx /= L; nz /= L;
    const vn = (B.yvx - k.yvx) * nx + (B.yvz - k.yvz) * nz, girik = R - (x1 * nx + z1 * nz), vur = vn < -3.5 && k.ayrik;   // ayrılıp yeniden koşmadıkça ikinci çarpma sayılmaz, yalnız iter
     E.px = nx * YARI; E.py = 1.1; E.pz = nz * YARI; const r = this._sonuc(no, 'yaya-yaya', vur ? sin(-vn / 9, 0, 1) : 0, false, YER); r.nokta = [yuvar(k.yx + E.px), yuvar(k.yy + 1.1), yuvar(k.yz + E.pz)];
    // yumuşak itme: ikisi de ötekini geriden gördüğü için sert ayrılsa itilen yerinden kımıldamazdı; omuz payını (PAY) aşan kısım hemen geri alınır, kimse kimsenin içinden geçemez
    const g = icinden ? girik / 2 : Math.min(Math.max(girik / 2, girik - PAY), girik * 6 * dt + Math.max(0, girik - PAY), 4.5 * dt + Math.sqrt(h)); r.it[0] = nx * g; r.it[2] = nz * g; B.yx += r.it[0]; B.yz += r.it[2]; if (!vur) return;
    const J = -vn * 0.65; r.hiz[0] = yuvar(nx * J); r.hiz[2] = yuvar(nz * J); r.karsi[0] = -r.hiz[0]; r.karsi[2] = -r.hiz[2]; k.sonYaya = t; k.ayrik = false; k.jeton.push({ t, yaya: true, kaza: false }); if (k.jeton.length > 6) k.jeton.shift(); this._tepki(k, r.karsi, true); this._bildirim(r);
  }

  /** Karşının bildirdiği çarpma: bana düşen itme. Aynı çarpmayı kendim gördüysem null (o düşmüş, ben sekmişsem yalnız kaza) */
  gelen(kim, veri) {
    const B = this.ben, k = this.kayit.get(kim), t = this.t, T = TERS.get(veri?.tur); if (!B?.var || !k || !T || B.bekliyor || B.yayaVar !== T.startsWith('yaya') || k.uzak > 250) return null;
    const yaya = B.yayaVar, h = Array.isArray(veri.hiz) && veri.hiz.length === 3 && sonlu(...veri.hiz) ? veri.hiz : null, kaza = veri.kaza === true && T === 'jet-jet'; if (!h || !yaya && B.kaza || t < (yaya ? B.yayaAc : B.jetAc) - 0.5) return null; let L = Math.hypot(...h); if (L < 0.0005 && !kaza) return null;
    while (k.jeton.length && t - k.jeton[0].t > BILDIRIM) k.jeton.shift(); const i = k.jeton.findIndex(j => j.yaya === (T !== 'jet-jet')), gordum = i >= 0, j = gordum ? k.jeton.splice(i, 1)[0] : null; if (gordum && (!kaza || j.kaza)) return null;
    const enCok = yaya ? 16 : 60, c = gordum ? 0 : L > enCok ? enCok / L : 1, hiz = [h[0] * c, h[1] * c, h[2] * c]; if (yaya) hiz[1] = Math.max(0, hiz[1]); else if (B.yerde) hiz[1] = 0; const n = Array.isArray(veri.nokta) && veri.nokta.length === 3 && sonlu(...veri.nokta) ? [...veri.nokta] : yaya ? [B.yx, B.yy + 1, B.yz] : [B.x, B.y, B.z];
    const mB = yaya ? INSAN : B.T.kutle, mK = T === 'yaya-yaya' || T === 'jet-yaya' ? INSAN : k.T.kutle, karsi = [-hiz[0] * mB / mK, yaya || k.yerde ? 0 : -hiz[1] * mB / mK, -hiz[2] * mB / mK]; if (!gordum) this._tepki(k, karsi, mK === INSAN, t - 0.15); if (T === 'jet-jet') k.sonJet = t; else k.sonYaya = t; if (T === 'yaya-yaya') k.ayrik = false; if (kaza) B.kaza = true;
    return { kime: kim, tur: T, it: [0, 0, 0], hiz, karsi, siddet: sin(Number(veri.siddet) || 0, 0, 1), kaza, nokta: n, veri: null };
  }

  /** Öndeki jetin bıraktığı hava akımı: 0 (yok) – 1. Yürürken yakından geçen jet de sarsar */
  akim(ben, otekiler) {
    let en = 0; const p = ben.yaya || ben.jet; for (const o of otekiler) {
      const j = o.jet; if (!j || o.bekliyor || j.kaza || j.yerde && j.devir < 0.3) continue; const i = Math.min(Math.max(0, o.yas || 0) / 1000, ILERI), V = Math.hypot(j.hx, j.hy, j.hz), x = p.x - j.x - j.hx * i, y = p.y - j.y - j.hy * i, z = p.z - j.z - j.hz * i; if (x * x + y * y + z * z > 32400) continue;
      let ux, uy, uz; if (V > 15) { ux = j.hx / V; uy = j.hy / V; uz = j.hz / V; } else { dondur(j.q, 0, 0, -1, V3, 0); ux = V3[0]; uy = V3[1]; uz = V3[2]; }
      const arka = -(x * ux + y * uy + z * uz), boy = 25 + Math.min(V, 220) * 0.55; if (arka < 3 || arka > boy) continue; const yan = Math.sqrt(Math.max(0, x * x + y * y + z * z - arka * arka)), r = 3 + arka * 0.05, guc = Math.min(1, 0.25 * j.devir + 0.35 * j.ay + V / 160);
      en = Math.max(en, guc * (1 - yum(yan, r * 0.6, r * 2)) * (1 - yum(arka, boy * 0.35, boy)) * yum(arka, 3, 8));
    } return Number.isFinite(en) ? en : 0;
  }
}
const PAY = 0.16, V = new Float64Array(3), V3 = new Float64Array(3), YER = { x: 0, y: 0, z: 0 }, yuvar4 = v => Math.round(v * 1e5) / 1e5 || 0, TERS = new Map([['jet-jet', 'jet-jet'], ['jet-yaya', 'yaya-jet'], ['yaya-jet', 'jet-yaya'], ['yaya-yaya', 'yaya-yaya']]);
