// Orkestra: Yazici'nın büyüğü. Yeni çalgıların örnekleri, nefesli ve yaylıların cümle cümle üretimi, vurmalı desenleri ve ara sahnenin saatine oturma (Cizelge) buradadır. Ses üretmez, nota dizer.
import { koy, Yazici, ORNEK, MASA, U } from './beste.js'; import { ney, saz, sent, sinir, yum, zar } from './calgi.js'; import { bas, bip, davul, def, elektro, kanun, kasik, kaval, kudum, maden, mey, takim, tirtir, ud, yay, zurna } from './calgi-ek.js'; import { MAKAM, oku, perdeler } from './makam.js';
const { abs, floor, max, min, round, sin, PI } = Math, RE = 146.83, dizi = n => Array.from({ length: n }, (_, i) => i);

// ---------------------------------------------------------------- örnekler
/** Mızraplılar: P kayıtlı perdeler (sent), v kaç ayrı vuruş, uret(f, v): üreteç. Aradaki perdeler en yakın iki kayıttan hız değiştirerek çalınır */
const TEL = {
  divan: { P: [-1200, -702, -204, 294, 702], v: 2, hz: 22050, uret: (f, v, i) => saz({ f, hz: 22050, sure: 2.3, gv: 0.74, sert: v ? 0.42 : 0.7, yer: v ? 0.18 : 0.13, alt: i > 2 ? 0.4 : 0, tohum: 131 + i * 5 + v, bos: [146.83, 110.2, 73.4] }) },
  cura: { P: [1200, 1698, 2196, 2700], v: 2, hz: 26000, uret: (f, v, i) => saz({ f, hz: 26000, sure: 1.1, gv: 1.5, sn: 0.62, sert: v ? 0.6 : 0.85, yer: 0.12, tohum: 161 + i * 5 + v, bos: [293.66, 220.4] }) },
  selpe: { P: [-498, 0, 498, 996, 1498, 1902], v: 2, hz: 24000, uret: (f, v, i) => saz({ f, hz: 24000, sure: 1.9, sert: v ? 0.06 : 0.2, yer: v ? 0.26 : 0.21, cift: 1.4, alt: i > 1 ? 0.25 : 0, tohum: 191 + i * 5 + v }) },
  kanun: { P: [-498, 0, 498, 996, 1498, 2002, 2500], v: 1, hz: 26000, uret: (f, v, i) => kanun({ f, hz: 26000, sure: 1.9 - i * 0.08, tohum: 221 + i }) }, isik: { P: [1200, 1902], v: 1, hz: 24000, uret: (f, v, i) => kanun({ f, hz: 24000, sure: 1.8, armonik: 1, sert: 0.3, tohum: 241 + i }) },
  ud: { P: [-1200, -702, -204, 294, 792], v: 2, hz: 22050, uret: (f, v, i) => ud({ f, hz: 22050, sure: 1.5, sert: v ? 0.45 : 0.72, tohum: 251 + i * 5 + v }) }, elek: { P: [-498, 0, 498, 996, 1498, 2002], v: 1, hz: 26000, uret: (f, v, i) => elektro({ f, hz: 26000, sure: 2, kir: 0.55, tohum: 281 + i }) }, bas: { P: [-2400, -1902, -1404], v: 1, hz: 14000, uret: (f, v, i) => bas({ f, hz: 14000, sure: 1.6, tohum: 301 + i }) }
};
for (const ad in TEL) { const T = TEL[ad]; T.P.forEach((c, i) => { for (let v = 0; v < T.v; v++) koy(ad + i + v, T.hz, c, () => T.uret(RE * sent(c), v, i)); }); }
/** Vurmalı takımları: harf → [örnek adı, kaç ayrı kayıt, düzey]. Desende büyük harf güçlü vuruştur */
export const VURMA = {
  davul: { d: ['davD', 2, 1], t: ['davT', 2, 0.5], k: ['davK', 1, 0.42] }, kudum: { d: ['kudD', 2, 1], t: ['kudT', 2, 0.85] }, def: { d: ['defD', 2, 1], t: ['defT', 2, 0.6], s: ['defS', 2, 0.42] }, kasik: { a: ['kasA', 3, 0.8], k: ['kasK', 2, 0.9], c: ['kasC', 2, 0.75] }, takim: { k: ['tkK', 1, 1], s: ['tkS', 2, 0.72], z: ['tkZ', 2, 0.3], o: ['tkO', 1, 0.34] }, maden: { b: ['mdB', 2, 0.6], a: ['mdA', 2, 0.5], t: ['mdT', 2, 0.7], c: ['mdC', 2, 0.55], s: ['mdS', 1, 0.7], v: ['mdV', 2, 0.6], p: ['mdP', 1, 0.3] }, bendir: { d: ['dum', 2, 1], t: ['tek', 2, 1], f: ['fis', 2, 1], z: ['zil', 2, 1] }
};
const V = (ad, n, hz, f, ek) => dizi(n).forEach(v => koy(ad + v, hz, 0, () => f(v), ek));
V('davD', 2, 24000, v => davul({ tohum: 311 + v, sert: 0.75 - v * 0.1 })); V('davT', 2, 24000, v => davul({ vur: 'tek', sure: 0.3, tohum: 315 + v })); V('davK', 1, 24000, () => davul({ vur: 'kenar', sure: 0.18, tohum: 319 })); V('kudD', 2, 22050, v => kudum({ tohum: 321 + v })); V('kudT', 2, 22050, v => kudum({ vur: 'tek', sure: 0.55, tohum: 325 + v })); V('defD', 2, 28000, v => def({ hz: 28000, tohum: 331 + v })); V('defT', 2, 28000, v => def({ vur: 'tek', hz: 28000, sure: 0.4, tohum: 335 + v })); V('defS', 2, 28000, v => def({ vur: 'sal', hz: 28000, sure: 0.36, tohum: 339 + v }));
V('kasA', 3, 36000, v => kasik({ tohum: 341 + v })); V('kasK', 2, 36000, v => kasik({ vur: 'kapali', tohum: 345 + v })); V('kasC', 2, 36000, v => kasik({ vur: 'cift', tohum: 349 + v })); V('tkK', 1, 28000, () => takim({ vur: 'kik', tohum: 351 })); V('tkS', 2, 28000, v => takim({ vur: 'tram', tohum: 353 + v })); V('tkZ', 2, 28000, v => takim({ vur: 'zil', tohum: 357 + v })); V('tkO', 1, 28000, () => takim({ vur: 'acik', tohum: 359 }));
V('mdB', 2, 30000, v => maden({ tur: 'boru', f: 880 * (v ? 0.7492 : 1), tohum: 361 + v })); V('mdA', 2, 30000, v => maden({ tur: 'anahtar', f: 1174.66 * (v ? 1.3348 : 1), tohum: 365 + v })); V('mdT', 2, 28000, v => maden({ tur: 'teneke', hz: 28000, tohum: 369 + v })); V('mdC', 2, 30000, v => maden({ tur: 'civata', tohum: 373 + v })); V('mdS', 1, 26000, () => maden({ tur: 'sac', hz: 26000, f: 220, tohum: 377 })); V('mdV', 2, 28000, v => tirtir({ hz: 28000, tohum: 379 + v })); V('mdP', 1, 22050, () => bip({}));
Object.assign(MASA, { zurnaY: { g: 0.3, pan: 0.14, y: 0.2 }, zurnaD: { g: 0.14, pan: -0.3, y: 0.3 }, neyS: { g: 0.26, pan: 0.1, y: 0.85 }, kudumU: { g: 0.75, pan: 0.05, y: 0.8, al: 2600 },
  divan: { g: 0.62, pan: -0.24, y: 0.16 }, selpe: { g: 0.62, pan: -0.12, y: 0.2 }, kanun: { g: 0.46, pan: 0.34, y: 0.26 }, isik: { g: 0.55, pan: 0.2, y: 0.5 }, ud: { g: 0.7, pan: -0.3, y: 0.16 }, elek: { g: 0.3, pan: -0.2, y: 0.12 }, bas: { g: 0.7, pan: 0, y: 0.04 }, kabak: { g: 0.36, pan: 0.18, y: 0.3 }, kemence: { g: 0.3, pan: 0.26, y: 0.28 }, keman: { g: 0.36, pan: 0.3, y: 0.34 }, kemanP: { g: 0.36, pan: -0.34, y: 0.34 }, mey: { g: 0.34, pan: -0.08, y: 0.34 }, zurna: { g: 0.2, pan: 0.36, y: 0.3 }, kaval: { g: 0.29, pan: 0.14, y: 0.34 }, uzakta: { g: 0.3, pan: 0.4, y: 0.95, al: 1700 },
  davul: { g: 0.78, pan: -0.05, y: 0.16 }, kudum: { g: 0.85, pan: 0.08, y: 0.3 }, def: { g: 1.15, pan: 0.3, y: 0.16 }, kasL: { g: 1.7, pan: -0.42, y: 0.12 }, kasR: { g: 1.7, pan: 0.46, y: 0.12 }, takim: { g: 0.62, pan: 0.02, y: 0.08 }, maden: { g: 0.7, pan: 0.22, y: 0.22 }
});

// ---------------------------------------------------------------- cümle: nefesli ve yaylı
const SOLUK = { ney: [ney, 22050, 0.11, 0.068], kaval: [kaval, 22050, 0.11, 0.068], mey: [mey, 18000, 0.08, 0.035], zurna: [zurna, 24000, 0.05, 0.012], kabak: [yay, 20000, 0.07, 0.03], kemence: [yay, 22050, 0.07, 0.028], keman: [yay, 22050, 0.08, 0.035] }, OKT = { ney: 1200, kaval: 1200, zurna: 1200 }; // üflemelilerin yazıldığı yerden bir sekizli tiz duyulması gerekir: 'D' sazda re3, neyde re4'tür
const ozet = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
/** Cümleyi örnek olarak kaydeder, adını döndürür. Aynı cümle hep aynı adı ve aynı sesi alır; perde, süre ve güç nota yazısından gelir */
function cumleKoy(calgi, N, { b, g, son, vib = 1, kisi, nefes }) {
  const [f, hz, ON, geri] = SOLUK[calgi], t0 = N[0].t, e = N.at(-1), sure = ON + (e.t + e.u - t0) * b + son, im = [calgi, b.toFixed(4), g.toFixed(2), son, vib, kisi || 1, ...N.map(n => [n.c, n.t - t0, n.u, n.bag, n.carp || 0, n.kay || 0, n.sis || 0, n.tril || 0, n.hic || 0, n.vur || 0, n.g || 0].join())].join(';'), ad = calgi + '-' + ozet(im); if (ORNEK[ad]?.uret) return ad;
  koy(ad, hz, 0, () => { const tohum = parseInt(ozet(im), 36) % 9973 + 1, r = zar(tohum), top = e.t + e.u - t0, nota = N.map((n, i) => { const q = N[i + 1], yk = yum(-300, 1300, n.c), yer = (n.t - t0) / max(1, top), kemer = 0.88 + 0.2 * sin(PI * min(1, yer * 0.9 + 0.08)); return { c: n.c, t: max(0, ON + (n.t - t0) * b - (n.bag ? geri : geri + 0.006) + (n.bag ? (r() - 0.5) * 0.016 : 0)), u: n.u * b - (q && !q.bag ? 0.06 : 0), g: min(1.05, (n.g ?? g) * kemer * (0.9 + 0.16 * yk) * (n.vur ? 1.18 : 1) * (0.96 + 0.08 * r())), bag: n.bag, carp: n.carp || 0, kayan: n.kay ? 130 + 60 * r() : 0, tril: n.tril ? [n.tril, 6.2 + r()] : null, hic: n.hic ? n.hic * 0.8 : 0, sis: n.sis, vib, yay: n.bag && (n.u * b > 0.3 || i % 2) ? 1 : 0, dus: calgi === 'ney' ? (q?.bag ? 0 : 14) : undefined, kis: i === N.length - 1 ? min(0.5, n.u * b * 0.4) : undefined }; }); return f({ nota, sure, kok: RE * sent(OKT[calgi] || 0), hz, tohum, tur: calgi, kisi: kisi || 1, nefes: nefes || 1 }); }, { cumle: 1, sure, on: ON }); return ad;
}

export class Orkestra extends Yazici {
  constructor(tohum = 1, makam = 'ussak', kok = 0) { super(tohum); this.P = MAKAM[makam]; this.kok = kok; this.el = 0; }
  makam(ad, kok = this.kok) { this.P = MAKAM[ad]; this.kok = kok; return this; }
  n(s) { return typeof s === 'string' ? oku(s, this.P) : s; }
  /** Tek mızrap. calgi: TEL'deki ad. c: karardan sent. u: el çekilene dek (sn) */
  vurTel(calgi, c, t, u, g = 0.6, { kay, tin = 0.08, k = calgi, ince = 0, sis = 1 } = {}) { const T = TEL[calgi], p = c + this.kok, [i, v] = this.sec(T.P, p, calgi, T.v > 1 ? g > 0.5 ? [0, 1] : [1, 0] : [0]); return this.ek({ t: t + ince, u, a: calgi + i + v, k, h: sent(p - T.P[i] + this.s(1.8 * sis)), g: g * (1 + this.s(0.06)), cik: tin, kay }); }
  /** Yazılı ezgi, mızraplıyla. okt: kaç oktav yukarı. olcu: güçlü vuruşların yerleri, tavir: 'konya' (kısa notalar dolu tezene), bos: boş tel (sent) */
  tel(calgi, s, t0, b = U, { g = 0.6, okt = 0, olcu = [0, 3, 5], boy = 7, oynak = 0.006, tin = 0.1, tavir, bos, son = 1e9 } = {}) {
    for (const n of this.n(s)) { const q = n.t % boy, t = t0 + n.t * b; if (t > son - 0.05) break; const v = g * (q === olcu[0] ? 1.1 : olcu.includes(q) ? 1 : 0.85) * (n.vur ? 1.2 : 1), c = n.c + okt * 1200, uz = min(n.u * b, son - t);
      if (n.tril && uz > 0.3) { const m = max(3, round(uz * (calgi === 'kanun' ? 10.5 : 9.5))), a = uz / m; for (let i = 0; i < m; i++) this.vurTel(calgi, c, t + i * a, a * 1.4, v * (0.5 + 0.42 * sin(PI * (i + 1) / (m + 1))) * (i % 2 ? 0.8 : 1), { tin: 0.09, ince: i ? this.s(0.006) : 0 }); continue; } // tarama: tezene gidip gelir
      if (tavir === 'konya' && n.u >= 1) { const a = b / 2, m = round(n.u * 2); for (let i = 0; i < m; i++) { const guc = [1, 0.42, 0.66, 0.4][i % 4]; if (i % 4 === 3 && bos !== undefined) this.vurTel(calgi, bos, t + i * a, a, v * 0.4, { tin: 0.05 }); else this.vurTel(calgi, c, t + i * a, a * 1.1, v * guc, { tin: 0.06, ince: i ? this.s(0.004) : 0, kay: !i && n.carp ? [n.carp, 0.05, 0.014] : undefined }); } continue; }
      this.vurTel(calgi, c, t, uz, v, { tin, ince: n.t ? this.s(oynak) : 0, kay: n.carp ? [n.carp, 0.052, 0.014] : n.kay ? [-150, 0.015, 0.08] : undefined }); if (bos !== undefined && (q === olcu[0] || olcu.includes(q))) this.vurTel(calgi, bos, t + 0.006, uz + 0.4, v * 0.34, { tin: 0.25 }); }
    return this;
  }
  /** Akor teller: L'deki perdeleri aşağıdan yukarı sürer. ara: teller arası (sn) */
  tara(calgi, L, t, u, g = 0.5, { ara = 0.018, tin = 0.3 } = {}) { perdeler(L, this.P).forEach((c, i) => this.vurTel(calgi, c, t + i * ara, u, g * (1 - 0.07 * i), { tin })); return this; }
  /** Kırık desen: L'deki perdelerden d dizisiyle gezer. d: "0 1 2 1" → sıra, '-' sus; adim: vuruş */
  gez(calgi, L, d, t0, b, { n, adim = 1, g = 0.36, tin = 0.2, okt = 0, son = 1e9 } = {}) { const P = perdeler(L, this.P), D = d.trim().split(/\s+/), m = round((n ?? D.length * adim) / adim); for (let i = 0; i < m; i++) { const h = D[i % D.length]; if (h === '-') continue; const j = +h, t = t0 + i * adim * b; if (t > son - 0.04) break; this.vurTel(calgi, P[j % P.length] + 1200 * (floor(j / P.length) + okt), t, adim * b * 1.6 + 0.12, g * (i % D.length ? 0.8 + this.s(0.08) : 1.08), { tin, ince: i ? this.s(0.006) : 0 }); } return this; }
  /** Nefesli ya da yaylı cümle. Her nefes (/) ayrı örnektir. t0: ilk vuruşun anı, son: bu andan sonrası çalınmaz (kesmeye taşmasın) */
  agiz(calgi, s, t0, b = U, { g = 0.7, gz = 1, okt = 0, k = calgi, kuyruk = 0.28, vib = 1, kisi, nefes, son = 1e9, gir = 0 } = {}) {
    let N = this.n(s).map(n => ({ ...n, c: n.c + okt * 1200 + this.kok })), par = []; if (son < 1e8) N = N.filter(n => t0 + n.t * b < son - 0.12).map(n => ({ ...n, u: min(n.u, (son - t0) / b - n.t) })); for (const n of N) { if (!n.bag || !par.length) par.push([]); par.at(-1).push(n); }
    for (const p of par) { p[0].bag = 0; const a = cumleKoy(calgi, p, { b, g, son: kuyruk, vib, kisi, nefes }), O = ORNEK[a], t = t0 + p[0].t * b, tg = max(...p.map(n => n.g ?? g)); this.ek({ t: t - O.on, u: O.sure, a, k, h: 1, g: gz * (0.5 + 0.6 * tg), cik: 0.05, gir }); } return this;
  }
  /** Serbest cümleyi iki an arasına sığdırır: vuruş b'nin 0,78–1,3 katı içinde esner; yine sığmazsa sondaki nefesler söylenmez, hiç sığmıyorsa susar */
  sigdir(calgi, s, a, z, b = 0.3, o = {}) { const P = s.split('/'); for (let m = P.length; m > 0; m--) { const q = P.slice(0, m).join('/'), boy = oku(q, this.P).boy, v = (z - a) / boy; if (v >= b * 0.78) return this.agiz(calgi, q, a, min(v, b * 1.3), { son: z + 0.12, ...o }); } return this; }
  /** Zemin: perdeler harfle ya da sentle */
  zem(L, t, u, g = 0.4, { pay = [1, 0.7, 0.55, 0.45], ...o } = {}) { perdeler(L, this.P).forEach((c, i) => this.dem(c + this.kok, t, u, g * (pay[i] ?? 0.4), o)); return this; }
  /** Vurmalı desen: takım adı VURMA'da. n vuruşa yayılır. Kaşıklar iki ele dağılır */
  desen(ad, d, t0, b, { n = 7, g = 0.6, oynak = 0.005, son = 1e9, k = ad, h = 1 } = {}) { const a = n * b / d.length, K = VURMA[ad]; for (let i = 0; i < d.length; i++) { const c = d[i], o = K[c.toLowerCase()], t = t0 + i * a; if (!o || t > son - 0.03) continue; const [ornek, m, dz] = o; this.ek({ t: t + (i ? this.s(oynak) : 0), u: 1.2, a: ornek + this.sira(ornek, m), k: ad === 'kasik' ? (this.el ^= 1) ? 'kasL' : 'kasR' : k, h: h * (1 + this.s(0.016)), g: g * dz * (c === c.toLowerCase() ? 0.58 : 1) * (1 + this.s(0.09)), cik: 0.05 }); } return this; }
  /** Bir ölçü sayacı: bölüm boyunca f(t, i, b, kalan) çağırır; son ölçü kesmede yarım kalabilir */
  olcu(B, boy, f, { bas = 0, son = B.n } = {}) { for (let i = 0, v = bas; v < son - 0.01; v += boy, i++) f(B.t + v * B.b, i, B.b, min(boy, son - v)); return this; }
  dami(s, t0, b, g = 0.4, u = 2.4) { for (const n of this.n(s)) this.damla(n.c + this.kok, t0 + n.t * b, g, u); return this; }
  /** Tam sessizlik (yankısıyla). Öncesinde başlayan sesler de kesilir */
  kes(t, u) { this.L = this.L.filter(o => o.t < t || o.t >= t + u); this.L.push({ t, u, a: 'kes', k: '', g: 1, kat: this.kat }); return this; }
}

// ---------------------------------------------------------------- sahnenin saati
/** Ara sahnenin çizelgesi (cizelge.js): { sure, kes: [sn], soz: [[a, b, kim]], sessiz: [[a, b]], an: { ad: sn } } */
export class Cizelge {
  constructor(V) { Object.assign(this, { sure: V.sure, kes: V.kes, soz: V.soz || [], sessiz: V.sessiz || [], anlar: V.an || {} }); }
  /** i. çekimin başı; çekim sayısı azalmışsa sahnenin sonu */
  k(i) { return i < 0 ? 0 : this.kes[i] ?? this.sure; }
  /** Adlandırılmış an, yoksa yedek: [çekim, çekimin yüzdesi] */
  an(ad, i, p = 0) { return this.anlar[ad] ?? this.k(i) + (this.k(i + 1) - this.k(i)) * p; }
  /** Kişinin i. sözü [başı, sonu]; i < 0 sondan sayar. kim: m c n t z a (Acemi), '' herkes. O söz yoksa en yakını, hiç konuşmuyorsa yedek */
  der(kim, i = 0, yedek) { const L = kim ? this.soz.filter(q => q[2] === kim) : this.soz; if (!L.length) return yedek || this.soz.at(i) || [this.sure, this.sure]; return L[sinir(i < 0 ? L.length + i : i, 0, L.length - 1)]; }
  /** Metinden bulunan söz [başı, sonu]; yoksa yedek */
  soyle(ad, yedek) { const a = this.anlar[ad]; return a === undefined ? yedek : [a, this.anlar[ad + 'Son'] ?? a]; }
  /** İki an arası bölüm: vuruş b'ye en yakın olacak biçimde tam sayıda vuruşa bölünür → { t, son, n, b }. kat: vuruş sayısı bunun katı olsun */
  bol(t, son, b, kat = 1) { const n = max(kat, round((son - t) / b / kat) * kat); return { t, son, n, b: (son - t) / n }; }
  /** i. çekim, bölüm olarak */
  cek(i, b, kat, j = i + 1) { return this.bol(this.k(i), this.k(j), b, kat); }
  /** a…b arasındaki bütün sözsüz aralar (en az uz sn) */
  bosluklar(a, b, uz = 1) { const L = []; let t = a; for (const [x, y] of [...this.soz.filter(q => q[1] > a && q[0] < b), [b, b]]) { if (x - t >= uz) L.push([t, min(x, b)]); t = max(t, y); } return L; }
  /** a…b arasında sözsüz en uzun boşluk → [başı, sonu] */
  bosluk(a, b) { let t = a, en = [a, a]; for (const [x, y] of [...this.soz.filter(q => q[1] > a && q[0] < b), [b, b]]) { if (x - t > en[1] - en[0]) en = [t, x]; t = max(t, y); } return en; }
}
/** Söz varken müziği çeker: sözlerin üstüne kısma olayları ekler. kis: söz sırasındaki kat */
export const sozdeKis = (L, C, kis = 0.56) => { let bit = -9; for (const [a, b] of C.soz) { if (a - bit < 0.9 && L.kis) L.kis.u = b + 0.25 - L.kis.t; else { L.kis = { t: max(0, a - 0.3), u: b - a + 0.55, a: 'kis', k: '', g: kis, kat: 0 }; L.push(L.kis); } bit = b; } delete L.kis; return L; };
/** Bitmiş nota dizisini yeni kesmelere yayar: eski[i] anı yeni[i]'ye oturur, arası doğrusal */
export const esnet = (L, eski, yeni) => { const f = t => { let i = 0; while (i < eski.length - 2 && t >= eski[i + 1]) i++; return yeni[i] + (t - eski[i]) * (yeni[i + 1] - yeni[i]) / (eski[i + 1] - eski[i]); }; return L.map(o => ({ ...o, t: f(o.t), u: o.u > 1.6 || o.a === 'kes' ? f(o.t + o.u) - f(o.t) : o.u })); };
export { dizi, perdeler, MAKAM };
