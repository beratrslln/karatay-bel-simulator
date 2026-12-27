// Anadolu çalgıları, ikinci bölük: kabak kemane, kemençe, keman takımı, mey, zurna, kaval, kanun, ud, cura, divan, elektro bağlama, bas; davul, kudüm, def, kaşık; hurdanın sacı ve yayı.
// calgi.js ile aynı yol: kayıt yoktur; yay teli sürter, kamış borunun ağzını açıp kapar, mızrap teli iter, tokmak deriyi çöktürür. Her üreteç (function*) işi parçalara böler, uret(…) Float32Array döndürür.
import { Suz, bitir, dondur, govde, kayip, kipler, mizrap, ney, saz, sent, sinir, tane, tel, yum, zar, NEY_T } from './calgi.js';
const { PI, sin, cos, exp, sqrt, abs, max, min, floor, ceil, atan2, log2, pow, tanh, round } = Math, TAU = 2 * PI, PAR = 4096;

// ---------------------------------------------------------------- icra: notadan ele ve nefese
/** Çalanın eli. hiz: titreme (Hz), der: derinliği (sent), bek: titremenin gelişi (sn), kay/uzkay: bağlı notada yakın ve uzak geçiş (sn), gir: başlarken alttan geliş (sent), ac/kis: açılış ve kapanış (sn), sal: elin durmayan küçük oynayışı, yayDon: yay dönüşündeki boşluk (0…1), vur: baştaki vurgu */
export const TARZ = {
  kabak: { hiz: 5.7, der: 27, bek: 0.2, kay: 0.1, uzkay: 0.15, gir: 60, ac: 0.055, kis: 0.09, sal: 1.3, yayDon: 0.55, vur: 0.2, dus: 20 },
  kemence: { hiz: 5.9, der: 22, bek: 0.22, kay: 0.08, uzkay: 0.12, gir: 45, ac: 0.05, kis: 0.08, sal: 1.1, yayDon: 0.5, vur: 0.16, dus: 12 },
  keman: { hiz: 5.8, der: 20, bek: 0.14, kay: 0.075, uzkay: 0.12, gir: 30, ac: 0.07, kis: 0.09, sal: 0.8, yayDon: 0.35, vur: 0.12, dus: 6 },
  mey: { hiz: 5.1, der: 26, bek: 0.3, kay: 0.11, uzkay: 0.15, gir: 85, ac: 0.075, kis: 0.11, sal: 1.2, yayDon: 1, vur: 0.12, dus: 26 },
  zurna: { hiz: 5.6, der: 17, bek: 0.16, kay: 0.045, uzkay: 0.07, gir: 50, ac: 0.02, kis: 0.05, sal: 1, yayDon: 1, vur: 0.1, dus: 12 },
  kaval: { hiz: 4.6, der: 17, bek: 0.32, kay: 0.06, uzkay: 0.05, gir: 50, ac: 0.07, kis: 0.12, sal: 1.1, yayDon: 1, vur: 0.22, dus: 22 }
};
/** N: [{ c: sent, t, u, g: güç, bag: önceki sese bağlı, kay: geçiş (sn), kayan: alttan kayarak (sent), carp: çarpma (sent), tril: [sent, Hz], hic: sonda hıçkırık (sent), dus, sis, vib, ac, kis }] → [perde (sent), güç] eğrileri; adim: sn */
export function* icra(N, sure, adim, r, S) {
  const n = ceil(sure / adim) + 2, C = new Float32Array(n), G = new Float32Array(n), son = N.length - 1, H = N.map(() => ({ v: 0.8 + r() * 0.45, g: 0.8 + r() * 0.5, i: (r() - 0.5) * 6, h: 0.94 + r() * 0.12 })); let j = 0, fz = r() * 6, hh = 0, sal = 0, sg = 0;
  for (let i = 0; i < n; i++) {
    if (!(i & PAR - 1)) yield; const t = i * adim; while (j < son && t >= N[j + 1].t) j++; const a = N[j], b = N[j + 1], o = N[j - 1], q = t - a.t, h = H[j], uz = a.u; let c = a.c + h.i * (uz > 0.5 ? 1 : 0.5);
    if (a.kayan) c -= a.kayan * (1 - yum(uz * 0.02, min(0.34, uz * 0.6), q)); else if (!a.bag) c -= (a.gir ?? S.gir) * (1 - yum(0, 0.11, q)); else if (o) { const L = a.kay ?? (abs(a.c - o.c) > 320 ? S.uzkay : S.kay) * (0.85 + 0.3 * h.v); if (q < L) c += (o.c + (o.hicSon || 0) - a.c) * (1 - yum(0, L, q)); }
    if (a.carp && q < 0.1) c += a.carp * (yum(0.004, 0.022, q) - yum(0.058, 0.096, q)); // parmak üst perdeye bir kez değer
    if (a.tril && q > 0.05 && q < uz - 0.06) { const w = sin(TAU * a.tril[1] * (q - 0.05) * (1 + 0.12 * yum(0, uz, q)) - 1.2); c += a.tril[0] * (0.5 + 0.5 * tanh(w * 3)) * yum(0.05, 0.09, q); }
    if (a.hic && q > uz - 0.2) c += a.hic * (yum(uz - 0.2, uz - 0.13, q) - 0.75 * yum(uz - 0.09, uz - 0.01, q)); // hıçkırık: ses yukarı kırılır, geri düşer
    const dus = a.dus ?? (b?.bag ? 0 : S.dus); if (dus && !a.hic && q > uz * 0.7) c -= dus * yum(uz * 0.7, uz, q);
    const v = uz > 0.36 && !a.tril ? yum(S.bek * h.g, S.bek * h.g + min(1, uz * 0.45), q) * (1 - 0.5 * yum(uz - 0.22, uz, q)) * (a.vib ?? 1) * h.v : 0; hh += (r() - 0.5) * 0.02 - hh * 0.004; fz += TAU * (S.hiz * h.h + 0.5 * yum(0, 2.5, q) + hh) * adim; sal += (r() - 0.5) * 0.4 * S.sal - sal * 0.006; sg += (r() - 0.5) * 0.007 - sg * 0.01;
    c += v * S.der * (sin(fz) + 0.12 * sin(2 * fz + 0.6)) + sal; let g = a.g * (1 + 0.13 * v * sin(fz + 0.7) + sg); if (a.sis) g *= 1 + a.sis * (yum(0.15, uz * 0.55, q) - 1.15 * yum(uz * 0.55, uz, q));
    if (!a.bag) g *= yum(0, a.ac ?? S.ac, q) * (1 + S.vur * exp(-(((q - S.ac * 1.2) / 0.05) ** 2))); else { g = o.g + (g - o.g) * yum(0, 0.09, q); if (S.yayDon < 1 && a.yay) g *= 1 - S.yayDon * exp(-(((q - 0.004) / 0.016) ** 2)); }
    if (a.hic) g *= 1 - 0.55 * yum(uz - 0.12, uz - 0.02, q); if (!b || !b.bag) g *= 1 - yum(uz - (a.kis ?? S.kis), uz, q); C[i] = c; G[i] = max(0, g);
  } return [C, G];
}
/** 4 noktalı gecikme okuma ağırlıkları (D ≥ 2): tam sayı kısmı m, ağırlıklar w'ya */
const LG = (D, w) => { const m = floor(D) - 1, q = D - m, a = q - 1, b = q - 2, c = q - 3; w[0] = -a * b * c / 6; w[1] = q * b * c / 2; w[2] = -q * a * c / 2; w[3] = q * a * b / 6; return m; };

// ---------------------------------------------------------------- yaylılar
// Kabak: su kabağının ağzına gerili deri; tepeleri keman gövdesinden pes ve geniştir, 0,5–1,7 kHz arası burundan konuşur. Kemençe: armut tekne, küçük ve keskin. Keman: ladin göğüs, 2,5 kHz'de köprü tepesi
const GOVDE = {
  kabak: { K: [[268, 6, 0.55], [395, 7, 1], [545, 8, 1], [770, 7, 1.05], [1120, 6, 1.05], [1620, 5, 0.95], [2350, 4, 0.6], [3400, 3.5, 0.34], [5200, 3, 0.14]], d: 0.16, al: 6200, hav: 0.5, yer: 0.13 },
  kemence: { K: [[335, 8, 0.8], [520, 9, 1], [745, 8, 0.9], [1060, 7, 1], [1500, 6, 1.05], [2250, 5, 0.9], [3100, 4, 0.75], [4600, 3, 0.35]], d: 0.2, al: 7600, hav: 0.34, yer: 0.11 },
  keman: { K: [[276, 11, 0.85], [452, 13, 0.95], [540, 12, 1], [810, 8, 0.62], [1180, 7, 0.68], [1750, 6, 0.62], [2500, 3.4, 0.82], [3600, 4, 0.4]], d: 0.2, al: 6800, hav: 0.2, yer: 0.12 }
};
/** Yayın telle yapışıp kayması (Helmholtz). Baskı yüksek, yay ağırdır: tel her periyotta bir kez kayar; çok kaymalı ıslık bütün perde ve güçlerde taranıp ayıklandı. kok: 0 sentin Hz karşılığı, kisi: kaç kişi aynı ezgiyi çeker (keman takımı 3: herkesin eli ayrı oynar) */
export function* yay({ nota, sure, kok = 146.83, hz = 22050, tohum = 1, tur = 'kabak', kisi = 1 }) {
  const T = GOVDE[tur], S = TARZ[tur], H = hz * 2, n = sure * hz | 0, top = new Float32Array(n), AD = 32;
  for (let ks = 0; ks < kisi; ks++) {
    const r = zar(tohum + ks * 101), nt = kisi > 1 ? nota.map(q => ({ ...q, t: max(0, q.t + (r() - 0.5) * 0.024) })) : nota, [C, G] = yield* icra(nt, sure, AD / H, r, S), B = 2048, M = B - 1, u = new Float64Array(B), k = new Float64Array(B), w = new Float64Array(4), w2 = new Float64Array(4), al = new Suz('al', hz * 0.43, 0.62, H), ak = kisi > 1 ? (ks - (kisi - 1) / 2) * 5 + (r() - 0.5) * 3 : 0, L = new Float32Array(n), yer = T.yer * (0.93 + r() * 0.14);
    let p = 0, s = 0, gu = 0, m = 0, m2 = 0, D = 0, Dh = 0, d2 = 0, yv = 0, yh = 0, ks_ = null, yon = 1, gz = 0;
    for (let i = 0; i < n * 2; i++) {
      if (!(i & AD - 1)) { const q = i / AD, f = kok * sent(C[q] + ak), g = G[q]; if (!(i & 255) || !ks_) ks_ = kayip(f, H, 0.9, 0.075, 2800); /* sağır deri göğüs teli çabuk söndürür */ Dh = H / (f * sent(-1.2 - 1.6 * g)) - ks_.gec; if (!i) D = Dh; d2 = Dh * yer; m2 = LG(max(2, d2), w2); yv = 0.05 + 0.07 * g; if (g < 0.02) yv *= g / 0.02; gz = g; if (!(i & PAR - 1)) yield; }
      D += (Dh - D) / AD; m = LG(D - d2, w); const a = w2[0] * k[p - m2 & M] + w2[1] * k[p - m2 - 1 & M] + w2[2] * k[p - m2 - 2 & M] + w2[3] * k[p - m2 - 3 & M]; s = ks_.G * (1 - ks_.a) * a + ks_.a * s; const kp = -s, es = -(w[0] * u[p - m & M] + w[1] * u[p - m - 1 & M] + w[2] * u[p - m - 2 & M] + w[3] * u[p - m - 3 & M]);
      const z = r() * 2 - 1; gu += 0.06 * (z - gu); yh += (yv - yh) * 0.004; const dv = yh * (1 + gu * 0.9) - (kp + es); let bt = abs(dv * (2 - 0.6 * gz)) + 0.75; bt *= bt; bt = 1 / (bt * bt); if (bt > 0.98) bt = 0.98; const nv = dv * bt; u[p] = kp + nv; k[p] = es + nv; p = p + 1 & M; const e = al.is(a + z * T.hav * 0.018 * gz * (0.4 + abs(dv) * 5)); if (i & 1) L[i >> 1] = e * (0.45 + 0.75 * gz);
    }
    for (let i = 0; i < n; i++) top[i] += L[i] * (ks ? 0.9 : 1);
  }
  const y = yield* govde(top, T.K, T.d, hz), A = new Suz('al', T.al, 0.6, hz), Y = new Suz('yu', max(90, kok * 0.6), 0.7, hz); for (let i = 0; i < n; i++) y[i] = Y.is(A.is(y[i])); yield; return bitir(y, hz, 0.8, 0.003, 0.03);
}

// ---------------------------------------------------------------- kamışlılar
/** Mey: bir ucu kamışla kapalı silindir boru, geniş yassı kamış. Temel ve tek doğuşkanlar baskındır, 3 kHz üstü iner; ses koyu ve genizden gelir. */
export function* mey({ nota, sure, kok = 146.83, hz = 20000, tohum = 1, nefes = 1 }) {
  const H = hz * 2, n = sure * hz | 0, r = zar(tohum), AD = 32, [C, G] = yield* icra(nota, sure, AD / H, r, TARZ.mey), y = new Float32Array(n), B = 2048, M = B - 1, bo = new Float64Array(B), w = new Float64Array(4), al = new Suz('al', hz * 0.42, 0.6, H), hv = new Suz('ba', 1700, 0.7, H); let p = 0, lp = 0, D = 0, Dh = 0, m = 0, P = 0, Ph = 0, g1 = 0, ds = 0, dk = 0;
  for (let i = 0; i < n * 2; i++) {
    if (!(i & AD - 1)) { const q = i / AD, f = kok * sent(C[q]), g = G[q], a = 0.55, w0 = TAU * f / H, gec = atan2(a * sin(w0), 1 - a * cos(w0)) / w0; Dh = H / (2 * f) - gec - 0.12; if (!i) D = Dh; Ph = g <= 0 ? 0 : 0.62 + 0.2 * min(1.2, g); if (g < 0.1) Ph *= g / 0.1; if (!(i & PAR - 1)) yield; }
    D += (Dh - D) / AD; P += (Ph - P) * 0.0025; m = LG(D, w); const b = w[0] * bo[p - m & M] + w[1] * bo[p - m - 1 & M] + w[2] * bo[p - m - 2 & M] + w[3] * bo[p - m - 3 & M]; lp = 0.965 * 0.45 * b + 0.55 * lp; const z = r() * 2 - 1; g1 += 0.3 * (z - g1); const ag = P * (1 + 0.05 * nefes * g1), pd = -lp - ag; // borudan dönen dalga ile ağzın basıncı kamışı kapatır
    const R = sinir(0.7 - 0.34 * pd, -0.98, 1), x = ag + pd * R; bo[p] = x; p = p + 1 & M; ds += 0.12 * (x - ds); dk += 0.3 * (x - dk); const v = x - ds * 0.4, e = al.is(v + 2.1 * abs(x - dk) * (0.5 + 0.7 * P) + hv.is(z) * 0.06 * nefes * P * (0.5 + 0.7 * abs(pd))); // geniş kamış açılırken de kapanırken de hava iter: çift doğuşkanlar buradan gelir
    if (i & 1) y[i >> 1] = e;
  }
  const z = yield* govde(y, [[175, 1, 0.55], [330, 1.6, 0.7], [560, 2.4, 1], [980, 2.6, 0.8], [1500, 2.6, 0.62], [2300, 3, 0.36], [3300, 3, 0.16]], 0.1, hz), A = new Suz('al', 3600, 0.55, hz), Y = new Suz('yu', 95, 0.7, hz); for (let i = 0; i < n; i++) z[i] = Y.is(A.is(z[i])); yield; return bitir(z, hz, 0.8, 0.003, 0.04);
}
/** Zurna: konik boru, sert çift kamış. Her periyotta kamış kısa bir an kapanır; bütün doğuşkanlar güçlüdür, 1–3,5 kHz bağırır. */
export function* zurna({ nota, sure, kok = 293.66, hz = 26000, tohum = 1 }) {
  const H = hz * 2, n = sure * hz | 0, r = zar(tohum), AD = 32, [C, G] = yield* icra(nota, sure, AD / H, r, TARZ.zurna), y = new Float32Array(n), al = new Suz('al', hz * 0.42, 0.6, H); let fz = 0, f = kok * sent(C[0]), fh = f, g = 0, gh = 0, od = 0, jt = 0, sh = 1; const hv = new Suz('ba', 3200, 0.8, H);
  // konik kamışlı, yaylı tel gibi iki parçalı devinir: açık (uzun) ve kapalı (kısa) evre. Kapanışın keskinliği üflemeyle artar
  for (let i = 0; i < n * 2; i++) {
    if (!(i & AD - 1)) { const q = i / AD; fh = kok * sent(C[q]); gh = G[q]; if (!(i & PAR - 1)) yield; } f += (fh - f) * 0.05; g += (gh - g) * 0.004; fz += f * (1 + jt) / H; if (fz >= 1) { fz -= 1; jt = (r() - 0.5) * 0.0035; sh = 1 + (r() - 0.5) * 0.05; }
    const kp = 0.17 + 0.05 * (1 - g), ks = 0.018 + 0.03 * (1 - g); let v = fz < kp ? -(1 - kp) / kp * (0.5 - 0.5 * cos(TAU * fz / kp)) * 1.9 : (0.5 + 0.5 * tanh((fz - kp) / ks - 1.2)) * (1 - 0.28 * (fz - kp)); v *= sh; const z = r() * 2 - 1, e = al.is((v - od) * 3.2 + v * 0.35 + hv.is(z) * (0.22 + 0.5 * (fz > kp ? 0.3 : 1)) * 0.35) * g; od += (v - od) * 0.32; if (i & 1) y[i >> 1] = e;
  }
  const z = yield* govde(y, [[520, 3, 0.5], [1050, 4, 1], [1580, 5, 1], [2350, 5, 0.95], [3300, 5, 0.8], [4700, 4, 0.45], [7000, 3, 0.2]], 0.16, hz), Y = new Suz('yu', 260, 0.7, hz); for (let i = 0; i < n; i++) z[i] = Y.is(z[i]); yield; return bitir(z, hz, 0.8, 0.002, 0.03);
}
/** Kaval: dilsiz çoban kavalı. Neyle aynı boru; ağız kenarı keskindir, gövde uzundur: soluk sesle karışır, oktav ve beşli doğuşkanı öndedir. */
const KAVAL_T = { ...NEY_T, dil: 0.47, oran: 0.62, sicak: 420, sq: 0.6, tepe: 1150, kz: 5, ust: -2, hv: 0.36, hf: 1900, duz: g => NEY_T.duz(g) - 7.6 - 7.8 * pow(max(0, 1 - g) / 0.6, 1.4) };
export function* kaval({ nota, sure, kok = 293.66, hz = 22050, tohum = 1, nefes = 1.25 }) { const r = zar(tohum), e = yield* icra(nota, sure, 16 / (hz * 2), r, TARZ.kaval); return yield* ney({ nota, sure, kok, hz, tohum, nefes, tin: KAVAL_T, egri: e }); }

// ---------------------------------------------------------------- mızraplılar
// Kanun: köprünün altında oğlak derisi; tel kalın naylon, üç telli. Ses parlak açılır, göğüs çabuk konuşur, öteki teller arkada ışır
const KANUN_G = [[165, 4, 0.4], [315, 5, 0.8], [520, 5, 1], [860, 5, 1], [1420, 4, 0.95], [2300, 3, 0.85], [3700, 2.5, 0.55], [5600, 2, 0.25]];
/** Kanun: üç tel bir perde. parmak: yüksüksüz, yumuşak. armonik: telin ortasına değen parmak (oktav doğuşkanı) */
export function* kanun({ f, sure = 2, hz = 26000, tohum = 1, sert = 0.7, armonik = 0 }) {
  const n = sure * hz | 0, r = zar(tohum), k = new Float32Array(n), t60 = 2.7 * pow(293 / f, 0.42) * (0.95 + r() * 0.1), w = max(3, round(hz * (0.0005 - 0.0003 * sert))), Fn = armonik ? f / 2 : f; for (const [gec, c, g] of [[0, -1.1, 1], [0.0009 + r() * 0.001, 0.2 + r() * 0.5, 0.9], [0.0019 + r() * 0.0012, 1.3 + r() * 0.6, 0.8]]) { const F = Fn * sent(c), P = hz / F; let x = mizrap(P, w, 0.085 * (0.92 + r() * 0.16), 0.05 + 0.09 * sert, r); if (armonik) { const z = new Float32Array(x.length + ceil(P / 2) + 2), h = P / 2, q = floor(h), u = h - q; for (let i = 0; i < x.length; i++) { z[i] += x[i] * 0.5; z[i + q] += x[i] * 0.5 * (1 - u); z[i + q + 1] += x[i] * 0.5 * u; } x = z; } for (const [q, tq, dc] of [[0.75, 0.6, 0], [0.4, 1.3, 0.4]]) yield* tel(k, x, { f: F * sent(dc), hz, t60: t60 * tq, t60T: 0.42 * (tq > 1 ? 1.3 : 1), g: g * q, bas: gec * hz | 0, kay: 3 * sert, sert: 0.05 }); }
  const y0 = new Float32Array(n), bes = new Float32Array(n); for (let i = 0; i < n; i++) bes[i] = k[i] * 0.0016; for (const o of [0.5, 0.75, 1.5, 2]) { const F = f * o; if (F > 90 && F < 1500) yield* tel(y0, bes, { f: F * sent((r() - 0.5) * 4), hz, t60: 1.7, t60T: 0.45 }); } for (let i = 0; i < n; i++) k[i] += y0[i];
  const tk = hz * 0.004 | 0; for (let i = 0; i < tk; i++) k[i] += (r() * 2 - 1) * 0.12 * sert * (1 - i / tk) ** 2; const y = yield* govde(k, KANUN_G, 0.26, hz); yield; return bitir(y, hz, 0.8, 0.0003, sure * 0.32, min(120, f * 0.5));
}
// Ud: derin armut tekne, ince göğüs. Bağırsak/naylon tel tizini çabuk yitirir: kuru, sıcak, tok
const UD_G = [[97, 7, 0.9], [186, 8, 1], [243, 8, 0.7], [392, 7, 0.72], [560, 6, 0.55], [820, 5, 0.46], [1300, 4, 0.36], [2200, 3, 0.26], [3600, 2.5, 0.1]];
export function* ud({ f, sure = 1.7, hz = 22050, tohum = 1, sert = 0.6 }) {
  const n = sure * hz | 0, r = zar(tohum), k = new Float32Array(n), t60 = 1.75 * pow(147 / f, 0.35) * (0.94 + r() * 0.12), w = max(4, round(hz * (0.0011 - 0.0006 * sert))); for (const [gec, c, g] of [[0, -1.2, 1], [0.0012 + r() * 0.0016, 1 + r() * 0.8, 0.85]]) { const F = f * sent(c), x = mizrap(hz / F, w, 0.17 * (0.92 + r() * 0.16), 0.05 * sert, r); for (const [q, tq, dc] of [[0.85, 0.5, 0], [0.38, 1.3, 0.6]]) yield* tel(k, x, { f: F * sent(dc), hz, t60: t60 * tq, t60T: 0.16 * (tq > 1 ? 1.4 : 1), g: g * q, bas: gec * hz | 0, kay: 9 * sert, sert: 0.02 }); }
  const tk = hz * 0.007 | 0; for (let i = 0; i < tk; i++) k[i] += (r() * 2 - 1) * 0.1 * sert * (1 - i / tk) ** 2; const y = yield* govde(k, UD_G, 0.22, hz); yield; return bitir(y, hz, 0.8, 0.0004, sure * 0.35, min(60, f * 0.5));
}
/** Elektro bağlama: manyetik göz telin bir noktasını dinler (tarak süzgeci), lambalı yükselteç doyar. kir: 0 temiz … 1 bağıran */
export function* elektro({ f, sure = 2.2, hz = 26000, tohum = 1, kir = 0.6 }) {
  const n = sure * hz | 0, r = zar(tohum), k = new Float32Array(n), w = max(3, round(hz * 0.00022)); for (const [gec, c, g] of [[0, -1.6, 1], [0.0008 + r() * 0.001, 1.7 + r() * 0.8, 0.85]]) { const F = f * sent(c), x = mizrap(hz / F, w, 0.12, 0.08, r); yield* tel(k, x, { f: F, hz, t60: 4.2 * pow(220 / f, 0.3), t60T: 1, g, bas: gec * hz | 0, kay: 5, sert: 0.12 }); }
  const P = hz / f * 0.21, m = floor(P), u = P - m, y = new Float32Array(n), Y = new Suz('yu', 150, 0.7, hz), T = new Suz('te', 1250, 0.9, hz, 5), A = new Suz('al', 4300, 0.75, hz), A2 = new Suz('al', 5200, 0.6, hz); let en = 1e-9; for (let i = 0; i < n; i++) { const v = k[i] - 0.72 * ((k[i - m] || 0) * (1 - u) + (k[i - m - 1] || 0) * u); y[i] = T.is(Y.is(v)); en = max(en, abs(y[i])); } yield; const d = (2 + 16 * kir) / en; for (let i = 0; i < n; i++) y[i] = A2.is(A.is(tanh(y[i] * d + 0.22 * kir) - tanh(0.22 * kir))); yield; return bitir(y, hz, 0.8, 0.0006, sure * 0.35, 90);
}
/** Bas: kalın tel, parmakla; sesin gövdesi, ucu yok */
export function* bas({ f, sure = 1.5, hz = 14000, tohum = 1 }) { const n = sure * hz | 0, r = zar(tohum), k = new Float32Array(n), x = mizrap(hz / f, round(hz * 0.0022), 0.2, 0.02, r); yield* tel(k, x, { f, hz, t60: 3.4, t60T: 0.3, fT: 1500, kay: 10, sert: 0.03 }); const y = yield* govde(k, [[90, 1, 0.8], [240, 1.2, 0.5], [700, 1.5, 0.25]], 0.4, hz); let en = 1e-9; for (const v of y) en = max(en, abs(v)); for (let i = 0; i < n; i++) y[i] = tanh(y[i] / en * 1.5); yield; return bitir(y, hz, 0.8, 0.001, sure * 0.3, 32); }

// ---------------------------------------------------------------- vurmalılar
/** Deri: kipler listesi [oran, pay, sönme katı]; perde vuruşta gerilip iner (dus: pay, sn: iniş) */
function* deri(y, { f, K, t60, hz, r, dk, dus = 0.1, sn = 0.045 }) { for (const [o, a, q = 1] of K) { const F = f * o * (1 + (r() - 0.5) * 0.015), g = a * (0.85 + r() * 0.3) * exp(-((F * dk * 1.15) ** 2)); if (g < 2e-4 || F > hz * 0.45) continue; const T = t60 * q / 6.9; let fz = 0; for (let i = 0; i < y.length; i++) { const t = i / hz; fz += TAU * F * (1 + dus * exp(-t / sn)) / hz; y[i] += g * exp(-t / T) * (1 - exp(-t / dk * 2.4)) * sin(fz); } yield; } }
/** Kısa vuruş: cismin tahtasına, sacına geçen darbe */
const vurus = (hz, dk, r) => { const v = new Float32Array(max(3, dk * hz | 0)); for (let i = 0; i < v.length; i++) v[i] = sin(PI * (i + 0.5) / v.length) * (0.6 + r() * 0.8) * 8 / v.length; return v; };
/** Davul. dum: tokmakla kalın deri (yere iner, uzar), tek: ince çubukla öbür yüz (şakırdar), kenar: çubuk kasnağa */
export function* davul({ vur = 'dum', hz = 24000, sure = 1.1, tohum = 1, sert = 0.7 }) {
  const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n);
  if (vur === 'dum') { yield* deri(y, { f: 61, K: [[1, 1, 1], [1.62, 0.75, 0.6], [2.2, 0.6, 0.45], [2.9, 0.45, 0.34], [3.6, 0.34, 0.27], [4.5, 0.26, 0.22], [5.7, 0.16, 0.16]], t60: 1.05, hz, r, dk: 0.0052 - 0.0025 * sert, dus: 0.22 * sert, sn: 0.05 }); yield* kipler(vurus(hz, 0.006, r), y, [[118, 0.12, 0.22], [205, 0.09, 0.26], [410, 0.05, 0.22], [900, 0.02, 0.12], [1900, 0.012, 0.06]], hz); }
  else { const T = vur === 'tek'; yield* deri(y, { f: 178, K: [[1, 0.5, 1], [1.59, 0.8, 0.8], [2.14, 0.8, 0.65], [2.65, 0.7, 0.55], [3.16, 0.55, 0.45], [3.9, 0.45, 0.35], [4.8, 0.35, 0.28], [6.1, 0.25, 0.2], [7.6, 0.16, 0.16], [9.4, 0.1, 0.12]], t60: T ? 0.24 : 0.1, hz, r, dk: 0.00065, dus: 0.03 }); if (!T) for (let i = 0; i < n; i++) y[i] *= 0.35; yield* kipler(vurus(hz, 0.0011, r), y, [[640, 0.03, 0.4], [1250, 0.024, 0.5], [2150, 0.018, 0.5], [3600, 0.012, 0.4], [5600, 0.008, 0.25]], hz); const b = new Suz('ba', 3100, 0.7, hz); for (let i = 0; i < hz * 0.05; i++) y[i] += b.is(r() * 2 - 1) * exp(-i / hz / 0.012) * (T ? 0.5 : 0.3); }
  yield; return bitir(y, hz, 0.8, 0.0003, sure * 0.35, vur === 'dum' ? 30 : 90);
}
/** Kudüm: bakır tas üstünde kalın deri, yumuşak zahme. İçteki hava halka kipleri uyumlu sıraya çeker (1 : 1,5 : 2 : 2,44). dum: pes tas, tek: tiz tas */
export function* kudum({ vur = 'dum', hz = 22050, sure = 0.75, tohum = 1, sert = 0.5 }) { const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n), D = vur === 'dum'; yield* deri(y, { f: D ? 98 : 147, K: [[1, 1, 1], [1.5, 0.62, 0.85], [1.98, 0.36, 0.65], [2.44, 0.2, 0.5], [2.95, 0.12, 0.4], [3.6, 0.07, 0.3]], t60: D ? 0.62 : 0.42, hz, r, dk: 0.0042 - 0.0016 * sert, dus: 0.045, sn: 0.03 }); yield* kipler(vurus(hz, 0.003, r), y, [[D ? 270 : 360, 0.05, 0.1], [610, 0.03, 0.1], [1350, 0.016, 0.07], [2600, 0.01, 0.03]], hz); yield; return bitir(y, hz, 0.8, 0.0004, sure * 0.4, 45); }
/** Def: küçük kasnak, gergin deri, çift pul. dum: ortaya parmaklar, tek: kenara yüzük parmağı, sal: yalnız pullar */
export function* def({ vur = 'dum', hz = 30000, sure = 0.5, tohum = 1, pul = 1 }) {
  const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n); if (vur !== 'sal') { const D = vur === 'dum'; yield* deri(y, { f: D ? 172 : 176, K: D ? [[1, 1, 1], [1.59, 0.35, 0.8], [2.14, 0.2, 0.6], [2.3, 0.3, 0.6], [2.9, 0.12, 0.45], [3.6, 0.08, 0.3]] : [[1, 0.2, 0.6], [1.59, 0.75, 0.9], [2.14, 0.85, 0.8], [2.65, 0.8, 0.65], [3.16, 0.7, 0.55], [3.5, 0.5, 0.5], [4.06, 0.45, 0.4], [4.6, 0.4, 0.35], [5.9, 0.25, 0.25], [7.2, 0.16, 0.2]], t60: D ? 0.34 : 0.26, hz, r, dk: D ? 0.0026 : 0.0008, dus: 0.05 }); yield* kipler(vurus(hz, D ? 0.0025 : 0.001, r), y, [[480, 0.03, 0.18], [1080, 0.022, 0.24], [2100, 0.015, 0.24], [3900, 0.01, 0.16]], hz); let m = 1e-9; for (const v of y) m = max(m, abs(v)); for (let i = 0; i < n; i++) y[i] /= m; }
  // pullar: her biri iki ince pirinç tas; birbirine çarpar, seker, çınlar
  const u = new Float32Array(n), z = new Float32Array(n), G = vur === 'sal' ? 1 : vur === 'dum' ? 0.3 : 0.62; for (let p = 0; p < 5; p++) { let t = 0.0012 + r() * (vur === 'sal' ? 0.022 : 0.005), g = 0.6 + r() * 0.4; for (let q = 0; q < 9 && t < sure * 0.7; q++) { u[t * hz | 0] += g * (r() < 0.5 ? -1 : 1); g *= 0.52 + r() * 0.26; t += 0.008 + r() * 0.026; } } yield* kipler(u, z, Array.from({ length: 16 }, (_, i) => [2900 * pow(3.6, (i + r() * 0.8) / 16), 0.07 + r() * 0.22, 0.1 + r() * 0.1]), hz); let m = 1e-9; for (const v of z) m = max(m, abs(v)); for (let i = 0; i < n; i++) y[i] += z[i] / m * G * pul * 0.8; yield; return bitir(y, hz, 0.8, 0.0003, sure * 0.4, 70);
}
// Kaşık: sırt sırta iki şimşir kaşık. Sapı parmak arasında, çukuru avuçta: tahta çok çabuk susar, avucun boşluğu tek bir pes tepe verir
const KASIK = [[1180, 0.03, 0.55], [1960, 0.026, 1], [2870, 0.02, 0.95], [4050, 0.015, 0.8], [5600, 0.011, 0.5], [7600, 0.008, 0.3]];
/** vur: 'acik' (avuç açık, çınlar), 'kapali' (tok), 'cift' (geçerken iki kez değer) */
export function* kasik({ vur = 'acik', hz = 36000, sure = 0.16, tohum = 1 }) { const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n), x = new Float32Array(n), ak = vur !== 'kapali', bo = 0.985 + r() * 0.03; const vr = (t, g) => { const v = vurus(hz, 0.00022 + r() * 0.0001, r), o = t * hz | 0; for (let i = 0; i < v.length; i++) x[o + i] += v[i] * g; }; vr(0.0004, 1); vr(0.0017 + r() * 0.0012, 0.35 + r() * 0.2); if (vur === 'cift') vr(0.034 + r() * 0.006, 0.7); yield* kipler(x, y, KASIK.map(([f, t, g]) => [f * bo * (0.99 + r() * 0.02) * (ak ? 1 : 0.94), t * (ak ? 1 : 0.62), g * 0.4]), hz); yield* kipler(x, y, [[ak ? 760 : 540, ak ? 0.034 : 0.026, ak ? 0.5 : 0.85]], hz); yield; return bitir(y, hz, 0.8, 0.0001, 0.05, 300); }
/** Bozkır rock'unun davulu: 'kik' (keçe tokmak, kısa), 'tram' (altında yay telli trampet), 'zil' (kapalı), 'acik' (açık zil) */
export function* takim({ vur = 'kik', hz = 28000, sure, tohum = 1 }) {
  sure ||= { kik: 0.42, tram: 0.36, zil: 0.09, acik: 0.42 }[vur]; const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n); if (vur === 'kik') { yield* deri(y, { f: 54, K: [[1, 1, 1], [1.7, 0.3, 0.4], [2.6, 0.12, 0.25]], t60: 0.36, hz, r, dk: 0.004, dus: 0.9, sn: 0.022 }); yield* kipler(vurus(hz, 0.0016, r), y, [[150, 0.06, 0.3], [330, 0.03, 0.24], [1700, 0.01, 0.16], [3400, 0.006, 0.1]], hz); }
  else if (vur === 'tram') { yield* deri(y, { f: 186, K: [[1, 1, 1], [1.6, 0.6, 0.8], [2.2, 0.4, 0.6], [2.9, 0.25, 0.4]], t60: 0.2, hz, r, dk: 0.001, dus: 0.1, sn: 0.02 }); const b = new Suz('ba', 2500, 0.5, hz), c = new Suz('ba', 6200, 0.7, hz); for (let i = 0; i < n; i++) { const w = r() * 2 - 1, t = i / hz; y[i] += (b.is(w) * 1.3 + c.is(w) * 0.8) * exp(-t / 0.05) * min(1, t / 0.0015); } }
  else { const u = new Float32Array(n), T = vur === 'zil' ? 0.05 : 0.5; for (let i = 0; i < min(n, hz * (vur === 'zil' ? 0.004 : 0.03)); i++) u[i] = (r() * 2 - 1) * (1 - i / hz / 0.03); yield* kipler(u, y, Array.from({ length: 22 }, (_, i) => [3300 * pow(3.6, (i + r()) / 22), T * (0.6 + r() * 0.8), 0.12]), hz); }
  yield; return bitir(y, hz, 0.8, 0.0002, sure * 0.4, vur === 'kik' ? 32 : vur === 'tram' ? 110 : 1800);
}

// ---------------------------------------------------------------- hurda
// Maden parçalarının kipleri: [oran, sönme (sn), pay]. Serbest çubuk 1 : 2,76 : 5,40 : 8,93; teneke sık ve dağınık; yay çınlar, sallanır
const MADEN = { boru: [660, [[1, 0.9, 1], [2.76, 0.55, 0.7], [5.4, 0.3, 0.4], [8.93, 0.16, 0.2]]], anahtar: [1480, [[1, 0.5, 1], [2.71, 0.3, 0.6], [5.2, 0.16, 0.3]]], teneke: [410, [[1, 0.16, 0.7], [1.47, 0.15, 0.9], [1.93, 0.13, 1], [2.6, 0.12, 0.9], [3.31, 0.1, 0.8], [4.4, 0.08, 0.6], [5.9, 0.06, 0.45], [7.8, 0.05, 0.3]]], civata: [2650, [[1, 0.09, 1], [1.62, 0.07, 0.8], [2.4, 0.05, 0.5]]], sac: [196, [[1, 1.1, 0.8], [1.37, 1, 0.8], [2.11, 0.9, 1], [2.83, 0.8, 0.9], [3.9, 0.6, 0.7], [5.3, 0.45, 0.5], [7.4, 0.3, 0.35], [10.2, 0.2, 0.2]]] };
export function* maden({ tur = 'boru', hz = 30000, sure, tohum = 1, f }) { const [f0, K] = MADEN[tur], F = f || f0, r = zar(tohum); sure ||= min(1.4, K[0][1] * 1.3 + 0.08); const n = sure * hz | 0, y = new Float32Array(n), x = new Float32Array(n), v = vurus(hz, tur === 'sac' || tur === 'teneke' ? 0.0007 : 0.0003, r); x.set(v); if (tur === 'civata') { let t = 0.05, g = 0.6; for (let i = 0; i < 4; i++) { const o = t * hz | 0; for (let q = 0; q < v.length && o + q < n; q++) x[o + q] += v[q] * g; t += 0.035 * pow(0.72, i); g *= 0.6; } } yield* kipler(x, y, K.map(([o, t, g]) => [F * o * (0.995 + r() * 0.01), t, g * 0.3]), hz); yield; return bitir(y, hz, 0.8, 0.0002, sure * 0.3, 90); }
/** Geri sensörünün bip'i: küçük piezo; karara akortlu (tiz re) */
export function* bip({ f = 1174.66, hz = 22050, sure = 0.12 }) { const n = sure * hz | 0, y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / hz; y[i] = (sin(TAU * f * t) + 0.2 * sin(TAU * 3 * f * t)) * min(1, t / 0.002) * (1 - yum(0.075, 0.085, t)); } yield; return bitir(y, hz, 0.8, 0.0005, 0.01, 200); }
/** Tornavidanın dişte dönüşü: tırtırlı, kısa sürtme */
export function* tirtir({ hz = 30000, sure = 0.34, tohum = 1 }) { const n = sure * hz | 0, r = zar(tohum), y = new Float32Array(n); let t = 0.004; while (t < sure * 0.72) { tane(y, hz, t, 1500 + 1700 * r(), 0.006, 0.4 + 0.5 * r()); tane(y, hz, t, 520 * (1 + 0.1 * r()), 0.014, 0.5); t += 0.013 + 0.006 * r() + 0.02 * (t / sure) ** 3; } yield; return bitir(y, hz, 0.8, 0.001, 0.06, 200); }
