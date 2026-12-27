// Çalgılar: her ses, çalgının titreşen parçaları örnek örnek hesaplanarak üretilir (tel, hava sütunu, deri, sac). Hazır kayıt, ezgi, dosya yoktur; tarayıcıda, Worker'da ve Node'da aynı sonucu verir.
// Yöntemler genel akustik bilgisidir (dalga kılavuzu, kip toplamı, tanecikli çarpışma); kod buraya özgü yazıldı, başka kaynaktan alınmadı.
// Her çalgı bir üreteçtir (function*): iş küçük parçalara bölünür, çağıran aralarda kareye yol verir. uret(…) ara vermeden bitirir ve Float32Array döndürür.
const { PI, sin, cos, tan, exp, sqrt, abs, max, min, floor, ceil, atan2, log2, pow, tanh, round } = Math, TAU = 2 * PI;
export const uret = g => { for (;;) { const s = g.next(); if (s.done) return s.value; } };
/** Tohumlu rastgele (0…1): aynı tohum her yerde aynı sesi verir */
export const zar = t => { t = t * 2654435761 >>> 0; return () => { t = t + 0x6d2b79f5 | 0; let v = Math.imul(t ^ t >>> 15, 1 | t); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; }; };
export const sent = c => pow(2, c / 1200), yum = (a, b, v) => { const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return t * t * (3 - 2 * t); }, sinir = (v, a, b) => v < a ? a : v > b ? b : v;
const PAR = 4096; // bir parçada işlenen örnek
/** İkinci dereceden süzgeç. tip: 'al' alçak geçiren, 'yu' yüksek, 'ba' bant (tepe 1), 'te' tepe (kz dB), 'ra' yüksek raf (kz dB) */
export class Suz {
  constructor(tip, f, q, hz, kz = 0) { this.z1 = this.z2 = 0; this.tip = tip; this.hz = hz; this.kur(f, q, kz); }
  kur(f, q, kz = 0) {
    const w = TAU * min(f, this.hz * 0.49) / this.hz, c = cos(w), s = sin(w), a = s / (2 * q), A = pow(10, kz / 40); let b0, b1, b2, a0, a1, a2;
    if (this.tip === 'al') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; } else if (this.tip === 'yu') { b1 = -1 - c; b0 = b2 = -b1 / 2; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; } else if (this.tip === 'ba') { b0 = a; b1 = 0; b2 = -a; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; } else if (this.tip === 'te') { b0 = 1 + a * A; b1 = a1 = -2 * c; b2 = 1 - a * A; a0 = 1 + a / A; a2 = 1 - a / A; } else { const k = 2 * sqrt(A) * a; b0 = A * (A + 1 + (A - 1) * c + k); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - k); a0 = A + 1 - (A - 1) * c + k; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - k; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; return this;
  }
  is(x) { const y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; }
  hepsi(x) { for (let i = 0; i < x.length; i++) x[i] = this.is(x[i]); return x; }
}
/** Kip bankası: x uyarımını kiplere verir, y'ye ekler. K: [[f, t60, g], …]. Çarpan her cismin tınısı budur */
export function* kipler(x, y, K, hz, son = x.length) { for (const [f, t, g] of K) { if (f > hz * 0.46) continue; const r = pow(10, -3 / (t * hz)), a1 = 2 * r * cos(TAU * f / hz), a2 = -r * r, b = g * sin(TAU * f / hz); let y1 = 0, y2 = 0; for (let i = 0; i < y.length; i++) { const v = (i < son ? x[i] * b : 0) + a1 * y1 + a2 * y2; y2 = y1; y1 = v; y[i] += v; } yield; } }
/** Gövde: geniş rezonanslar (Q'lu bant süzgeçleri) koşut; dogru: süzülmeden geçen pay */
export function* govde(x, K, dogru, hz) { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * dogru; for (const [f, q, g] of K) { const s = new Suz('ba', f, q, hz); for (let i = 0; i < x.length; i++) y[i] += s.is(x[i]) * g; yield; } return y; }
/** alt Hz'nin altını süzer (ortalama çıkarılmaz: kısa vuruşun ardında sabit kalırdı), en yüksek noktayı v'ye getirir, uçları yumuşatır (sn) */
export function bitir(y, hz, v = 0.8, ac = 0.0005, kis = 0.02, alt = 28) { let m = 1e-9; const H = new Suz('yu', alt, 0.7, hz); for (let i = 0; i < y.length; i++) { y[i] = H.is(y[i]); if (abs(y[i]) > m) m = abs(y[i]); } const a = ac * hz | 0, k = kis * hz | 0, n = y.length; for (let i = 0; i < n; i++) y[i] *= v / m; for (let i = 0; i < a && i < n; i++) y[i] *= i / a; for (let i = 0; i < k && i < n; i++) { const u = i / k; y[n - 1 - i] *= u * u * (3 - 2 * u); } return y; }
/** Beyaz gürültü */
export const gurultu = (n, r) => { const y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = r() * 2 - 1; return y; };

// ---------------------------------------------------------------- tel
/** Tel döngüsünün kaybı: temelde t60, fT'de t60T saniyede 60 dB sönecek tek kutuplu süzgeç; gec: temelde getirdiği gecikme (örnek) */
export function kayip(f, hz, t60, t60T, fT = 3500) { const w0 = TAU * f / hz, wT = TAU * max(fT, f * 1.5) / hz, gl = pow(10, -3 / (t60 * f)), gh = pow(10, -3 / (t60T * f)), or = a => sqrt((1 + a * a - 2 * a * cos(w0)) / (1 + a * a - 2 * a * cos(wT))); let a = 0, b = 0.98; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (or(m) > gh / gl) a = m; else b = m; } return { a, G: gl * sqrt(1 + a * a - 2 * a * cos(w0)) / (1 - a), gec: atan2(a * sin(w0), 1 - a * cos(w0)) / w0 }; }
/** Tek tel, tek titreşim düzlemi. x: köprüye yakın verilen uyarım; y'ye eklenir. kay: vuruşta gerilen telin birkaç sentlik tizliği (sent), 70 ms'de iner. sert: çelik telin üst doğuşkanlarını hafif tizleştiren tümgeçiren katsayısı */
export function* tel(y, x, { f, hz, t60, t60T, g = 1, bas = 0, kay = 0, sert = 0 }) {
  const k = kayip(f, hz, t60, t60T), B = 8192, M = B - 1, h = new Float64Array(B), w0 = TAU * f / hz; let s = 0, p1 = 0, q1 = 0, p = 0;
  // tümgeçirenin temeldeki gecikmesi düşülür, perde kaymaz
  const as = -sert, fg = sert ? (atan2(sin(w0), as + cos(w0)) - atan2(as * sin(w0), 1 + as * cos(w0))) / w0 : 0; let c0 = 0, c1 = 0, c2 = 0, c3 = 0, i0 = 0;
  const n = y.length - bas; for (let i = 0; i < n; i++) {
    if (!(i & 31)) { const d = hz / (f * sent(kay * exp(-i / hz / 0.07))) - k.gec - fg, m = floor(d) - 1, D = d - m; i0 = m; c0 = -(D - 1) * (D - 2) * (D - 3) / 6; c1 = D * (D - 2) * (D - 3) / 2; c2 = -D * (D - 1) * (D - 3) / 2; c3 = D * (D - 1) * (D - 2) / 6; if (!(i & PAR - 1)) yield; }
    let v = c0 * h[p - i0 & M] + c1 * h[p - i0 - 1 & M] + c2 * h[p - i0 - 2 & M] + c3 * h[p - i0 - 3 & M];
    s = k.G * (1 - k.a) * v + k.a * s; v = s; if (sert) { const u = as * v + p1 - as * q1; p1 = v; q1 = u; v = u; } if (i < x.length) v += x[i]; h[p] = v; y[i + bas] += v * g; p = p + 1 & M;
  }
}
/** Mızrabın tele verdiği itme: w örneklik yumuşak vuruş, yer: köprüden uzaklık (telin payı) → doğuşkanları tarayan eksi kopya; tiz: sürtünme pürüzü */
export function mizrap(P, w, yer, tiz, r) { const d = P * yer, n = ceil(d + w * 2 + 60), x = new Float32Array(n), koy = (o, g) => { for (let i = 0; i < w; i++) { const v = g * (1 - cos(TAU * (i + 0.5) / w)) / w, q = o + i, j = floor(q), u = q - j; if (j + 1 < n) { x[j] += v * (1 - u); x[j + 1] += v * u; } } }; koy(0, 1); koy(d, -1); let l = 0; for (let i = 0; i < n; i++) { const v = r() * 2 - 1; x[i] += (v - l) * tiz * exp(-i / (w + 14)); l = v; } return x; }
// Bağlama teknesi: ince ladin göğüs, derin dut kase. Üst sıradaki dar tepeler teknenin havası ve göğsüdür, 2–4 kHz'deki geniş yükselti çalgının "tın"ıdır
const SAZ_G = [[178, 9, 0.5], [262, 13, 1], [405, 15, 0.95], [578, 16, 0.75], [845, 13, 0.7], [1230, 9, 0.75], [1840, 6, 0.7], [2750, 4, 0.75], [3900, 4, 0.55], [5600, 3, 0.3]];
/** Bağlama: çift tel. f: Hz, sert: 0 (parmak) … 1 (tezene), yer: tezenenin köprüden uzaklığı, alt: bam teli gibi oktav altı eşlik (0…1), hafif çift telin sent farkı. gv: teknenin boyu (1 bağlama, 0,74 divan, 1,5 cura: göğsün tepeleri buna göre kayar), bos: çalınmadan tınlayan teller, sn: sönme katı */
export function* saz({ f, sure = 2.4, hz = 32000, sert = 0.6, yer = 0.13, tohum = 1, cift = 2.4, alt = 0, gv = 1, bos = [146.83, 110.2, 220.3], sn = 1 }) {
  const n = sure * hz | 0, r = zar(tohum), k = new Float32Array(n), P = hz / f, uz = 1 + 0.5 * (1 - yum(110, 440, f)), t60 = (2.9 + r() * 0.4) * uz * sn, t60T = 0.5 + 0.25 * sert, w = max(3, round(hz * (0.00042 - 0.00028 * sert)));
  const T = [[0, -cift / 2, 1], [0.0007 + r() * 0.0014, cift / 2 + r() * 0.6, 0.82 + r() * 0.12]]; if (alt) T.push([0.0016 + r() * 0.001, -1200, alt]);
  for (const [gec, c, g] of T) { const F = f * sent(c), x = mizrap(hz / F, w, yer * (0.94 + r() * 0.12), 0.05 + 0.1 * sert, r); for (const [q, tq, dc] of [[0.8, 0.55, 0], [0.42, 1.25, 0.45]]) yield* tel(k, x, { f: F * sent(dc), hz, t60: t60 * tq, t60T: t60T * (tq > 1 ? 1.35 : 1), g: g * q, bas: gec * hz | 0, kay: 7 * sert * sert, sert: 0.1 }); }
  // boş teller: çalınmayan karar ve beşli telleri köprüden beslenip arkada tınlar
  const y0 = new Float32Array(n), bes = new Float32Array(n); for (let i = 0; i < n; i++) bes[i] = k[i] * 0.0022; for (const F of bos) if (abs(log2(F / f)) > 0.02) yield* tel(y0, bes, { f: F, hz, t60: 1.8, t60T: 0.5 }); for (let i = 0; i < n; i++) k[i] += y0[i];
  // tezenenin göğse değen tıkı
  const tk = hz * 0.006 | 0; for (let i = 0; i < tk; i++) k[i] += (r() * 2 - 1) * 0.16 * sert * (1 - i / tk) ** 2;
  const y = yield* govde(k, gv === 1 ? SAZ_G : SAZ_G.map(([a, q, g]) => [a * gv, q, g]), 0.3, hz), H = new Suz('yu', 85 * min(1, gv), 0.7, hz); H.hepsi(y);
  yield; return bitir(y, hz, 0.8, 0.0003, sure * 0.3);
}

// ---------------------------------------------------------------- ney
/** Ney ölçü eğrileri: notalardan zaman içindeki perde (sent) ve nefes (0…1). N: [{ c: sent, t, u: süre, g: nefes, bag: önceki notaya bağlı (nefes kesilmez), kay: geçiş süresi, vib: titreme payı, carp: üst perdeden çarpma (sent), dus: sona doğru düşüş (sent) }] */
export function* neyEgri(N, sure, adim, r) {
  const n = ceil(sure / adim) + 2, C = new Float32Array(n), G = new Float32Array(n), son = N.length - 1; let j = 0, hiz = 4.7 + r() * 0.4, fz = 0, sal = 0, sg = 0, hh = 0; const H = N.map(() => ({ v: 0.8 + r() * 0.5, g: 0.25 + r() * 0.12, i: (r() - 0.5) * 5 }));
  for (let i = 0; i < n; i++) {
    if (!(i & PAR - 1)) yield; const t = i * adim; while (j < son && t >= N[j + 1].t) j++; const a = N[j], b = N[j + 1], o = N[j - 1], q = t - a.t, h = H[j]; let c = a.c + h.i * (a.u > 0.4 ? 1 : 0.5);
    // giriş: üfleme oturana dek perde alttan gelir; bağlı notada parmak kayar
    if (!a.bag) c -= (a.gir ?? 42) * (1 - yum(0, 0.16, q)); else if (o) { const L = a.kay ?? (abs(a.c - o.c) > 320 ? 0.045 : 0.085); if (q < L) c += (o.c - a.c) * (1 - yum(0, L, q)); }
    if (a.carp && q < 0.085) c += (a.carp) * (yum(0, 0.018, q) - yum(0.05, 0.085, q)); // parmak çarpması
    if (a.dus && q > a.u * 0.7) c -= a.dus * yum(a.u * 0.7, a.u, q);
    // titreme geç gelir, büyür; hızı ve derinliği oturmaz
    const v = a.u > 0.45 ? yum(h.g + 0.12, h.g + 0.12 + min(1.1, a.u * 0.45), q) * (1 - 0.6 * yum(a.u - 0.25, a.u, q)) * (a.vib ?? 1) * h.v : 0; hh += (r() - 0.5) * 0.02 - hh * 0.004; fz += TAU * (hiz + 0.5 * yum(0, 3, q) + hh) * adim; sal += (r() - 0.5) * 0.35 - sal * 0.006; sg += (r() - 0.5) * 0.006 - sg * 0.01;
    c += v * 23 * sin(fz) + sal; let g = a.g * (1 + 0.1 * v * sin(fz + 0.6) + sg);
    if (a.sis) g *= 1 + a.sis * (yum(0.2, a.u * 0.55, q) - yum(a.u * 0.55, a.u, q)); // nefes şişer, iner
    if (!a.bag) g *= yum(0, a.ac ?? 0.075, q) * (1 + 0.18 * exp(-(((q - 0.09) / 0.05) ** 2))); else { g = o.g + (g - o.g) * yum(0, 0.1, q); g *= 1 - 0.2 * exp(-(((q - 0.02) / 0.022) ** 2)); }
    if (!b || !b.bag) g *= 1 - yum(a.u - (a.kis ?? 0.13), a.u, q); C[i] = c; G[i] = max(0, g);
  } return [C, G];
}
/** Hava dilinin yarım periyottan erken varması perdeyi tizleştirir; sapma üflemeye bağlıdır, özilintiyle ölçüldü (arac/a2.mjs: 1 → 15,8, 0,6 → 19,1, 0,3 → 25,6 sent, her perdede aynı) ve borunun boyundan düşülür */
const neyDuzelt = g => 10.85 + 4.95 / max(0.28, g);
/** Açık borunun tınısı. dil: hava dilinin boruya oranı, oran: dilin eşikten uzaklığı (çift doğuşkanlar), sicak/tepe/kz/ust: dışarı ses veren ucun süzmesi, hv: dudaktaki fışırtı, tek: temelin payı, duz: perde düzeltmesi */
export const NEY_T = { dil: 0.42, oran: 1, sicak: 640, sq: 0.5, tepe: 640, kz: 4, ust: -5, hv: 0.18, hf: 2300, tek: 1, duz: neyDuzelt };
/** Ney: açık boru + dudaktan ağza yarım periyotta varan hava dili. Üfleme gürültüsü borunun içinden geçer, ses gürültüden doğar. kok: 0 sentin Hz karşılığı. tin: tını (kaval için calgi-ek.js) */
export function* ney({ nota, sure, kok = 293.66, hz = 22050, tohum = 1, nefes = 1, tin = NEY_T, egri = null }) {
  const H = hz * 2, n = sure * hz | 0, r = zar(tohum), AD = 16, [C, G] = egri || (yield* neyEgri(nota, sure, AD / H, r)), y = new Float32Array(n), B = 1024, M = B - 1, bo = new Float64Array(B), je = new Float64Array(B), hv1 = new Suz('ba', tin.hf, 0.8, H), hv2 = new Suz('ba', 5600, 0.9, H), a1 = new Suz('al', hz * 0.42, 0.541, H), a2 = new Suz('al', hz * 0.42, 1.307, H), yu = new Suz('yu', tin.sicak, tin.sq, H), ka = new Suz('te', tin.tepe, 1.3, H, tin.kz), dm = new Suz('ra', 2600, 0.7, H, tin.ust);
  let p = 0, lp = 0, g1 = 0, jl = 0, jk = 1, gj = 0, d = 0, dd = 0, P = 0, dP = 0, y0 = tin.oran, ku = 2.6, kay = 0, hs = 0, hy = 0, Ph = 0;
  for (let i = 0; i < n * 2; i++) {
    if (!(i & AD - 1)) { const k = i / AD, f = kok * sent(C[k]), f2 = kok * sent(C[k + 1]), T = (x, g) => H / (x * sent(-tin.duz(g, x))); if (!i) d = T(f, G[0]); dd = (T(f2, G[k + 1]) - d) / AD; dP = (G[k + 1] - P) / AD; hs += (r() - 0.5) * 0.24 - hs * 0.022; hy += (r() - 0.5) * 0.05 - hy * 0.0025; /* hava düz akmaz, dalgalanır; ses kesilince de biraz daha sürer */ /* pes perdede ikinci doğuşkan öne çıkar, ses nefeslenir; tizde sadeleşir */ /* hava dili tizleri büyütemez: üst kiplere sıçramayı bu önler */ { const w = TAU * f * 1.6 / H; jk = 1 - exp(-w); gj = atan2((1 - jk) * sin(TAU / d), 1 - (1 - jk) * cos(TAU / d)) / (TAU / d); } if (!(i & PAR - 1)) yield; }
    d += dd; P += dP; Ph += (P - Ph) * (P > Ph ? 0.01 : 0.00028); const A = 0.5, w0 = TAU / d, gec = atan2(A * sin(w0), 1 - A * cos(w0)) / w0;
    // boru: açık uçtan dönen dalga, duvarda ve uçta tizleri yitirir
    let D = d - gec, m = floor(D) - 1, q = D - m, u = q - 1, v = q - 2, z = q - 3; let b = -u * v * z / 6 * bo[p - m & M] + q * v * z / 2 * bo[p - m - 1 & M] - q * u * z / 2 * bo[p - m - 2 & M] + q * u * v / 6 * bo[p - m - 3 & M]; lp = 0.985 * (1 - A) * b + A * lp; b = lp;
    const w = r() * 2 - 1; g1 += 0.5 * (w - g1); D = d * tin.dil - gj; m = floor(D); q = D - m; jl += (je[p - m & M] * (1 - q) + je[p - m - 1 & M] * q - jl) * jk; const j = jl; je[p] = -b + g1 * P * 0.3 * nefes * (1 + 0.5 * hy); const x = P * (tanh(ku * j + y0) - tanh(y0)); bo[p] = x + 0.8 * b; p = p + 1 & M; kay = 0.5 + 0.5 * sinir(x * 1.6, -1, 1);
    // dışarı: ağızdaki dalga + dudakta kırılan havanın fışırtısı (dalgayla birlikte açılıp kapanır)
    const hv = (hv1.is(w) * 0.8 + hv2.is(w) * 0.36) * Ph * exp(0.55 * hs + 0.7 * hy) * (0.35 + 0.65 * kay) * tin.hv * nefes, e = a2.is(a1.is(dm.is(ka.is(yu.is((x + 0.55 * b) * 0.5))) + hv)); if (i & 1) y[i >> 1] = e;
  }
  yield; return bitir(y, hz, 0.8, 0.002, 0.03);
}

// ---------------------------------------------------------------- yaylı dem
// Göğüs: çello boyunda sandık; 1,2 kHz üstü yumuşak iner, zemin sıcak kalır
const YAY_G = [[98, 5, 0.8], [185, 6, 0.9], [240, 7, 0.7], [410, 5, 0.7], [620, 4, 0.55], [1050, 3, 0.4], [2100, 2, 0.16]];
/** Döngü eki: N'den sonraki fazla parça başa karışır (eşit güç, benzerlik ölçülerek); dönen parça dikişsizdir */
export function* dondur(y, N) { const e = y.length - N, z = y.slice(0, N); let xy = 0, xx = 1e-9, yy = 1e-9; for (let i = 0; i < e; i++) { xy += y[i] * y[N + i]; xx += y[i] ** 2; yy += y[N + i] ** 2; } yield; const c = max(-0.5, xy / sqrt(xx * yy)); for (let i = 0; i < e; i++) { const w = i / e * PI / 2, a = sin(w), b = cos(w); z[i] = (y[i] * a + y[N + i] * b) / sqrt(1 + 2 * c * a * b); } return z; }
/** Yaylı dem: üç kişi aynı sesi çeker (yay telle yapışıp kayar; her birinin perdesi, titremesi, yayı ayrı). Döngü için baştaki ek süre sona karıştırılır: dönen veri dikişsizdir. sicak: 0 parlak … 1 boğuk */
export function* yayli({ f, sure = 5, hz = 22050, tohum = 1, sicak = 0.6, kisi = 3, basi = 0.55, titre = 5, ek = 0.9 }) {
  const n = (sure + ek) * hz | 0, on = hz * 0.7 | 0, t = new Float32Array(n), r = zar(tohum);
  for (let kis = 0; kis < kisi; kis++) {
    const B = 1024, M = B - 1, u = new Float64Array(B), k = new Float64Array(B), F = f * sent((kis - (kisi - 1) / 2) * 3.4 + (r() - 0.5) * 2), ks = kayip(F, hz, 1.6, 0.16, 2500), T = hz / F - ks.gec + 0.06, dk = T * (0.115 + r() * 0.03), g = [1, 0.6, 0.5][kis % 3] * (0.9 + r() * 0.2); let p = 0, s = 0, fz = r() * 9, fy = r() * 9, gu = 0, yv = 0.12; const vh = 4.4 + r() * 1.1, vy = 0.11 + r() * 0.08, eg = 5 - 4 * basi;
    for (let i = -on; i < n; i++) {
      if (!(i & PAR - 1)) yield; fz += TAU * vh / hz; fy += TAU * vy / hz; const D = (T - dk) * (1 - titre * (0.6 + 0.4 * sin(fy)) * 0.00058 * sin(fz)), m = floor(D), q = D - m, m2 = floor(dk), q2 = dk - m2;
      const a = k[p - m2 & M] * (1 - q2) + k[p - m2 - 1 & M] * q2; s = ks.G * (1 - ks.a) * a + ks.a * s; const kp = -s, es = -(u[p - m & M] * (1 - q) + u[p - m - 1 & M] * q); gu += 0.02 * ((r() * 2 - 1) - gu); const yh = yv * (1 + 0.12 * sin(fy * 1.7) + gu * 0.7) * min(1, (i + on) / (hz * 0.12)), dv = yh - (kp + es); let bt = abs(dv * eg) + 0.75; bt *= bt; bt = 1 / (bt * bt); if (bt > 0.98) bt = 0.98; const nv = dv * bt; u[p] = kp + nv; k[p] = es + nv; p = p + 1 & M; if (i >= 0) t[i] += a * g;
    }
  }
  const al = new Suz('al', 2600 - 1700 * sicak, 0.6, hz), y = yield* govde(t, YAY_G, 0.25, hz), H = new Suz('yu', max(42, f * 0.62), 0.7, hz); for (let i = 0; i < n; i++) y[i] = H.is(al.is(y[i]));
  const N = sure * hz | 0, z = yield* dondur(y, N);
  let m = 1e-9, o = 0; for (const v of z) o += v; o /= N; for (const v of z) m = max(m, abs(v - o)); for (let i = 0; i < N; i++) z[i] = (z[i] - o) * 0.8 / m; return z;
}

// ---------------------------------------------------------------- tek tek düşen tını
/** Damla: keçe tokmakla vurulan üç tel; uzun, yumuşak, tek başına duran nota */
export function* damla({ f, sure = 3.2, hz = 22050, tohum = 1, yumus = 0.6 }) {
  const n = sure * hz | 0, r = zar(tohum), k = new Float32Array(n), w = max(4, round(hz * (0.0011 + 0.0021 * yumus) * pow(293 / f, 0.35))), L = 6.5 * pow(293 / f, 0.35);
  for (const [c, g, gec] of [[-0.9, 0.9, 0], [0.25 + r() * 0.3, 1, 0], [1.3 + r() * 0.4, 0.8, 1]]) { const F = f * sent(c), P = hz / F, x = new Float32Array(ceil(P) + w + 4); for (let i = 0; i < w; i++) { const v = sin(PI * (i + 0.5) / w) / w; x[i] += v; x[i + round(P * 0.118)] -= v * 0.92; } yield* tel(k, x, { f: F, hz, t60: L * 0.45, t60T: 0.55, g: g * 0.75, bas: gec, sert: 0.16 }); yield* tel(k, x, { f: F * sent(0.5), hz, t60: L * 1.3, t60T: 0.9, g: g * 0.3, bas: gec, sert: 0.16 }); }
  const t = new Float32Array(n), vur = new Float32Array(w * 2); for (let i = 0; i < w * 2; i++) vur[i] = sin(PI * i / w / 2) * (0.7 + 0.6 * r()) / w; yield* kipler(vur, t, [[92, 0.1, 0.05], [178, 0.09, 0.06], [310, 0.07, 0.06]], hz); for (let i = 0; i < n; i++) k[i] += t[i];
  const y = yield* govde(k, [[210, 3, 0.4], [430, 2.5, 0.5], [900, 1.6, 0.45], [2100, 1.2, 0.3]], 0.5, hz); yield; return bitir(y, hz, 0.8, 0.0004, sure * 0.45, min(120, f * 0.4));
}

// ---------------------------------------------------------------- bendir
// Yuvarlak derinin kipleri (temel = 1) ve kenarda / ortada vurunca aldıkları pay
const DERI = [[1, 1, 0.25], [1.59, 0.5, 0.9], [2.14, 0.22, 1], [2.3, 0.55, 0.35], [2.65, 0.1, 0.85], [2.92, 0.22, 0.6], [3.16, 0.06, 0.7], [3.5, 0.12, 0.6], [3.6, 0.28, 0.3], [4.06, 0.06, 0.5], [4.6, 0.09, 0.4], [5.13, 0.04, 0.35], [5.9, 0.04, 0.25], [6.7, 0.03, 0.2]];
/** Bendir. vur: 'dum' (orta, avuç) | 'tek' (kenar, parmak) | 'fis' (parmak ucu). kiris: derinin altındaki bağırsak tellerin vızıltısı, zil: kasnaktaki pullar */
export function* bendir({ vur = 'dum', f = 74, sure = 0.95, hz = 32000, tohum = 1, sert = 0.7, kiris = 0.5, zil = 0 }) {
  const n = sure * hz | 0, r = zar(tohum), w = new Float32Array(n), kn = vur === 'dum' ? 0 : vur === 'tek' ? 0.85 : 0.6, dk = (vur === 'dum' ? 0.0052 - 0.0024 * sert : vur === 'tek' ? 0.0011 : 0.0024), sn = vur === 'dum' ? 0.62 : vur === 'tek' ? 0.34 : 0.22;
  for (const [o, a, b] of DERI) { const F = f * o * (1 + (r() - 0.5) * 0.02), G = (a * (1 - kn) + b * kn) * (0.8 + r() * 0.4) * exp(-((F * dk * 1.1) ** 2)), T = sn * pow(o, -0.75) * (0.85 + r() * 0.3) / 6.9; let fz = 0; if (G < 1e-4) continue; for (let i = 0; i < n; i++) { const t = i / hz; fz += TAU * F * (1 + 0.07 * sert * exp(-t / 0.045)) / hz; w[i] += G * exp(-t / T) * (1 - exp(-t / dk * 2.2)) * sin(fz); } yield; }
  // kiriş: deri yukarı itince tellere çarpar, her salınımda kısa bir hışırtı bırakır
  const y = new Float32Array(n), kb = new Suz('ba', 1500, 0.6, hz), kt = new Suz('al', 5200, 0.7, hz); let m = 1e-9; for (const v of w) m = max(m, abs(v)); let zf = 0; for (let i = 0; i < n; i++) { const v = w[i] / m, c = max(0, v - 0.1) * (r() * 2 - 1); zf += 0.35 * (c - zf); y[i] = v + kt.is(kb.is(c + zf)) * kiris * 3.4; }
  yield; // kasnak: avucun ve parmağın tahtaya geçen vuruşu
  const c = new Float32Array(n), v = new Float32Array(hz * dk * 1.4 + 6 | 0); for (let i = 0; i < v.length; i++) v[i] = sin(PI * i / v.length) * (0.5 + r()) * 8 / v.length; yield* kipler(v, c, [[212, 0.05, 0.16], [455, 0.045, 0.24], [930, 0.034, 0.34], [1720, 0.026, 0.4], [2900, 0.018, 0.36], [4700, 0.012, 0.26]], hz); const kg = vur === 'dum' ? 0.9 : vur === 'tek' ? 8 : 2.4; for (let i = 0; i < n; i++) y[i] += c[i] * kg;
  if (zil) { const z = new Float32Array(n), u = new Float32Array(n); for (let p = 0; p < 4; p++) { let t = 0.001 + r() * 0.004, g = 1; for (let q = 0; q < 7 && t < sure * 0.6; q++) { const i = t * hz | 0; u[i] += g * (r() < 0.5 ? -1 : 1); g *= 0.45 + r() * 0.3; t += 0.012 + r() * 0.03; } } yield* kipler(u, z, Array.from({ length: 11 }, () => [3100 * pow(3.4, r()), 0.09 + r() * 0.22, 0.12 + r() * 0.12]), hz); for (let i = 0; i < n; i++) y[i] += z[i] * zil; }
  yield; return bitir(y, hz, 0.8, 0.0003, sure * 0.35);
}

// ---------------------------------------------------------------- kürek
/** Tek tane: çarpıp sönen küçük tınlama */
export function tane(y, hz, t, f, t60, g) { const i0 = t * hz | 0, n = min(y.length - i0, t60 * hz * 1.1 | 0), k = pow(10, -3 / (t60 * hz)); if (n <= 0 || i0 < 0) return; const w = TAU * f / hz, c = 2 * cos(w) * k, d = k * k; let a = 0, b = sin(w) * g; for (let i = 0; i < n; i++) { y[i0 + i] += b; const v = c * b - d * a; a = b; b = v; } }
// Küreğin sacı (Hz, sönme, pay): yere basarken el ve zemin boğar, havada uzun tınlar
const SAC = [[318, 0.16, 0.5], [527, 0.15, 0.7], [804, 0.13, 0.9], [1190, 0.12, 1], [1655, 0.1, 1], [2270, 0.085, 0.9], [3010, 0.07, 0.75], [3950, 0.055, 0.6], [5170, 0.045, 0.45], [6700, 0.035, 0.3], [8600, 0.028, 0.18]];
/** Sürtünme: ağız, asfaltın taşlarına tek tek takılır; her takılma sacı çınlatır. Hız arttıkça sıklaşır ve parlar, sonunda birden durur. sure: sürtmenin boyu (saplanma bunun sonuna gelir) */
export function* kurekSurt({ sure = 0.5, hz = 32000, tohum = 1, guc = 0.7, kuyruk = 0.18 }) {
  const n = (sure + kuyruk) * hz | 0, N = sure * hz | 0, r = zar(tohum), u = new Float32Array(n), h = new Float32Array(n), tp = 0.62 + r() * 0.16, b1 = new Suz('ba', 2100 + r() * 500, 0.7, hz), b2 = new Suz('ba', 5200, 0.8, hz), al = new Suz('al', 2500, 0.6, hz); let d = 0.5, dv = 0, py = 1;
  for (let i = 0; i < N; i++) { if (!(i & PAR - 1)) yield; const t = i / N; if (!(i & 63)) { dv += (r() - 0.5) * 0.5 - dv * 0.12; d = max(0, (0.3 + 0.7 * yum(0, tp, t)) * min(1, i / (hz * 0.03)) * (1 - 0.35 * yum(tp, 1, t)) * (1 + dv * 0.5)) * (0.55 + 0.45 * guc); al.kur(1500 + 7000 * d, 0.6); }
    const s = d * 1500 / hz; if (r() < s) { py = r() < 0.05 ? 3.2 : 1; u[i] = -Math.log(1 - r() * 0.98) * py * (0.15 + d) * (r() < 0.5 ? -1 : 1); } const w = r() * 2 - 1; h[i] = al.is(b1.is(w) + 0.45 * b2.is(w)) * d * d * (1 + dv); }
  u[0] += 2.6; u[hz * 0.011 | 0] -= 1.4; const y = new Float32Array(n); yield* kipler(u, y, SAC.map(([f, t, g]) => [f * (0.985 + r() * 0.03), t * 0.45, g * 0.16]), hz); const sp = new Float32Array(n), a2 = new Suz('al', 420, 0.7, hz); for (let i = 0; i < n; i++) sp[i] = a2.is(u[i]); yield* kipler(sp, y, [[147, 0.09, 0.12], [262, 0.07, 0.1]], hz); /* sap: sürtünme avuca kadar titrer */ for (let i = 0; i < n; i++) y[i] = y[i] * 0.8 + h[i] * 1.5;
  yield; return bitir(y, hz, 0.8, 0.0005, kuyruk * 0.7, 130);
}
/** Saplanma: ağız yığına girer. Tok (yığın), çatırtı (taneler), sacın çınısı ve sapın tınısı. ton: sapın perdesi (Hz); karara akort edilince vuruş, dinleyen fark etmeden müziğe karışır. akort: bu perdenin payı 0…1 */
export function* kurekSapla({ sure = 0.75, hz = 32000, tohum = 1, guc = 0.7, ton = 146.83, akort = 0.4, cin = 0.35 }) {
  const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n), v = new Float32Array(hz * 0.004 | 0); for (let i = 0; i < v.length; i++) v[i] = sin(PI * i / v.length) * (0.6 + r() * 0.8) * 9 / v.length;
  let fz = 0; for (let i = 0; i < n; i++) { const t = i / hz; fz += TAU * (62 + 46 * exp(-t / 0.018)) / hz; y[i] += sin(fz) * exp(-t / 0.036) * (1 - exp(-t / 0.0015)) * 0.3; } yield;
  yield* kipler(v, y, [[ton, 0.16 + 0.3 * akort, 0.16 + 0.12 * akort], [ton * 2.76, 0.07, 0.12], [ton * 1.5, 0.12 + 0.12 * akort, 0.14 * akort], [ton * 5.4, 0.035, 0.14], [ton * 8.9, 0.022, 0.12]], hz); const s = new Float32Array(n); yield* kipler(v, s, SAC.map(([f, t, g]) => [f * (0.99 + r() * 0.02), t * 2.4, g * 0.055]), hz); for (let i = 0; i < n; i++) y[i] += s[i] * cin * 6;
  const T = 70 + 60 * guc | 0; for (let k = 0; k < T; k++) { const t = -Math.log(1 - r()) * 0.028; tane(y, hz, t, 700 * pow(9, r()), 0.004 + r() * 0.012, (0.06 + 0.42 * r() * r()) * exp(-t / 0.05)); if (!(k & 31)) yield; } yield; return bitir(y, hz, 0.8, 0.0004, sure * 0.4);
}
/** Atma: kürekten savrulan taneler yere dökülür: önce toplu bir pat, ardından seyrelen çıtırtı */
export function* kurekAt({ sure = 0.6, hz = 32000, tohum = 1, guc = 0.6 }) {
  const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n), T = 150 + 160 * guc | 0; for (let k = 0; k < T; k++) { const t = 0.012 + (-Math.log(1 - r()) - Math.log(1 - r())) * 0.036, b = r(); tane(y, hz, t, (b < 0.12 ? 260 : 900) * pow(b < 0.12 ? 2.5 : 7, r()), 0.004 + r() * 0.011, (0.03 + 0.24 * r() ** 3) * (1 + (b < 0.12 ? 1.6 : 0))); if (!(k & 31)) yield; }
  let fz = 0; for (let i = 0; i < n; i++) { const t = i / hz - 0.03; if (t > 0) { fz += TAU * (95 + 30 * exp(-t / 0.02)) / hz; y[i] += sin(fz) * exp(-t / 0.035) * (1 - exp(-t / 0.004)) * 0.5 * guc; } } yield; return bitir(y, hz, 0.8, 0.003, sure * 0.35);
}

// ---------------------------------------------------------------- yankı
/** Taş avlu: yüksek duvarlı, üstü açık bir revak. İlk yansımalar duvarlardan ayrı ayrı gelir, kuyruk uzun ama pesi temizdir; tizler taşta çabuk söner. [sol, sağ] döner. Güç toplamı 1'e getirilir (ConvolverNode.normalize = false ile kullanılır) */
export function* avlu({ hz = 48000, sure = 2.9, tohum = 11 } = {}) {
  const n = sure * hz | 0, X = []; for (let c = 0; c < 2; c++) {
    const r = zar(tohum + c * 7), y = new Float32Array(n), G = gurultu(n, r); yield;
    // kuyruk: dört banda ayrılmış gürültü, her bandın kendi sönmesi
    for (const [tip, f, q, t60, g] of [['al', 260, 0.7, 2.3, 0.7], ['ba', 640, 0.6, 2.5, 1], ['ba', 1900, 0.6, 1.8, 0.8], ['ba', 4600, 0.7, 0.9, 0.34], ['yu', 7600, 0.7, 0.45, 0.12]]) { const s = new Suz(tip, f, q, hz), k = pow(10, -3 / (t60 * hz)); let z = g; for (let i = 0; i < n; i++) { const t = i / hz; y[i] += s.is(G[i]) * z * (t < 0.055 ? yum(0.008, 0.055, t) : 1); z *= k; if (!(i & 16383)) yield; } }
    const ilk = new Float32Array(n); for (let k = 0; k < 15; k++) { const t = 0.009 + 0.082 * pow((k + r() * 0.8) / 15, 1.25), i = t * hz | 0; ilk[i] += (r() < 0.5 ? -1 : 1) * 3.4 * exp(-t / 0.045); } const a = new Suz('al', 5200, 0.6, hz), h = new Suz('yu', 140, 0.6, hz); let e = 0; for (let i = 0; i < n; i++) { if (i < hz * 0.12) y[i] += a.is(ilk[i]) * 1.6; y[i] = h.is(y[i]) * (1 - yum(0.8 * n, n, i)); e += y[i] * y[i]; } const k = 1 / sqrt(e); for (let i = 0; i < n; i++) y[i] *= k; X.push(y); yield;
  } return X;
}

// ---------------------------------------------------------------- kalem
/** Kurşun kalemin noktası: uç kâğıda değer (tık), altındaki defter tok verir, uç yerinde hafifçe döner (grafit hışırtısı), kalkar */
export function* kalemNokta({ hz = 32000, sure = 0.32, tohum = 1 }) {
  const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n), v = new Float32Array(hz * 0.0012 | 0); for (let i = 0; i < v.length; i++) v[i] = sin(PI * i / v.length) * (0.5 + r()) * 6 / v.length;
  yield* kipler(v, y, [[176, 0.045, 0.5], [318, 0.03, 0.42], [690, 0.016, 0.34], [1850, 0.008, 0.5], [3600, 0.005, 0.5], [6200, 0.004, 0.3]], hz); const b = new Suz('ba', 3400, 0.7, hz), b2 = new Suz('yu', 1400, 0.7, hz); let g = 1;
  for (let i = 0; i < n; i++) { const t = i / hz; if (!(i % 23)) g = 0.35 + 1.3 * r() * r(); y[i] += b2.is(b.is(r() * 2 - 1)) * g * 0.34 * yum(0.018, 0.05, t) * (1 - yum(0.09, 0.17, t)); } tane(y, hz, 0.178, 2600, 0.006, 0.09); tane(y, hz, 0.179, 420, 0.012, 0.06); yield; return bitir(y, hz, 0.8, 0.0002, 0.06, 90);
}
/** Uzun cümleler bellekte 16 bit durur (yarı yer), çalınacağı an açılır */
export const sikistir = x => { const y = new Int16Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * 32767; return y; };
