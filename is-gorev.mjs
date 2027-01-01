// Mesleklerin vardiyalarını kurar (kariyer.mjs çağırır): hangi kapıya paket, hangi sokakta çöp, hangi duraklar. Yerler is-yer.json'dadır (araclar/is-yer.mjs üretir), adımların anlamı is-kural.js'tedir.
import { readFileSync } from 'node:fs'; import { VARDIYA, aciFarki, kay } from './public/js/is-kural.js';
const DURAK = 4, UZUN = 3200, { hypot, atan2, round } = Math, u = (a, b) => hypot(a.x - b.x, a.z - b.z), y1 = v => round(v * 10) / 10, y2 = v => round(v * 100) / 100, yuvarla = a => { for (const k in a) if (typeof a[k] === 'number') a[k] = k === 'b' || k[0] === 'k' ? y2(a[k]) : y1(a[k]); return a; };
let hepsi = null; export function isYerOku(dosya = new URL('is-yer.json', import.meta.url)) { return hepsi ||= (() => { const d = JSON.parse(readFileSync(dosya)); return { kapi: d.kapi.map(([x, z, b]) => ({ x, z, b })), yol: d.yol.map(([x, z, b, kx, kz, sol]) => ({ x, z, b, kx, kz, sol })), sinav: d.sinav.map(([x, z, b]) => ({ x, z, b })), hat: d.hat.map(h => ({ ...h, durak: h.durak.map(([x, z, b, kx, kz, m, ad]) => ({ x, z, b, kx, kz, m, ad })) })) }; })(); }
/** Hastanelerin acil girişi: ambulansın durduğu yer ve yönü; kx, kz: acil kapısının 1,5 m önü, kb: kapıya bakan yön */
export const HASTANE = [{ ad: 'Numune Hastanesi', x: -624.8, z: -947.2, b: 2.43, kx: -647.1, kz: -931.4, kb: -2.01 }, { ad: 'Taşkapı yanındaki hastane', x: 79.2, z: 544.7, b: 1.84, kx: 74.7, kz: 552.2, kb: -2.8 }];

/** sec(n): 0…n-1 rastgele tam sayı; nokta(x, z, enAz, enCok, haric, ara): kaldırım noktası; yok(): iş kurulamadı (yok.Red: başka gerekçeyle geri çevirmek için) */
export function vardiyaKur(ad, y, { sec, nokta, yok, yer = isYerOku() }) {
  const biri = l => l.length ? l[sec(l.length)] : null, halka = (L, p, a, b) => L.filter(q => { const d = u(q, p); return d >= a && d <= b; }), kapiAdim = (tur, k) => yuvarla({ tur, ...kay(k.x, k.z, k.b, 1.5), b: k.b, kx: k.x, kz: k.z });
  // ---- yaya işleri
  if (ad === 'kurye') {
    const a = biri(halka(yer.kapi, y, 25, 150)) || biri(halka(yer.kapi, y, 150, 430)), b = a && biri(halka(yer.kapi, a, 210, 470)); if (!b) return yok(); const m = u(a, b), adim = [kapiAdim('al', a), kapiAdim('birak', b)]; return { adim, m, sure: (u(y, a) + m) * 1.4 / 4 + 40 };
  }
  if (ad === 'temizlik' || ad === 'park') {
    const T = ad === 'temizlik' ? ['cop', 'cop', 'supur', 'cop', 'cop', 'konteyner'] : ['doldur', 'sula', 'sula', 'sula', 'sula'], cop = ad === 'temizlik', n = cop ? 5 : 4, o = nokta(y.x, y.z, 20, 110) || nokta(y.x, y.z, 110, 320); if (!o) return yok(); const N = [o];
    while (N.length < n) { const s = N.at(-1), q = nokta(s.x, s.z, 9, cop ? 45 : 60, N, 8); if (!q) return yok(); N.push(q); } let p = y; for (let i = 0; i < n; i++) { let e = i; for (let j = i + 1; j < n; j++) if (u(N[j], p) < u(N[e], p)) e = j; [N[i], N[e]] = [N[e], N[i]]; p = N[i]; }   // en yakından başlanır, ileri geri gidilmez
    if (cop) { const k = nokta(p.x, p.z, 12, 70, N, 8); if (!k) return yok(); N.push(k); } else { const k = nokta(N[0].x, N[0].z, 9, 45, N, 8) || nokta(N[0].x, N[0].z, 9, 90, N, 5); if (!k) return yok(); N.unshift(k); }
    let m = u(y, N[0]); for (let i = 1; i < N.length; i++) m += u(N[i], N[i - 1]); return { adim: N.map((q, i) => ({ tur: T[i], x: q.x, z: q.z })), m, sure: m * 1.4 / 3.6 + N.length * 7 + 20 };
  }
  // ---- araçlı işler: ilk durma yeri oyuncunun yakınında, sonrakiler yolun gidiş yönünde
  const sonraki = (p, once, a, b) => { for (const [aci, don, pay] of [[0.9, 0.7, 1], [1.4, 1.8, 1], [2.2, 3.2, 0.8], [4, 4, 0.7]]) { const l = halka(yer.yol, p, a * pay, b).filter(q => aciFarki(atan2(q.x - p.x, p.z - q.z), p.b) < aci && aciFarki(q.b, p.b) < don && !once.some(o => u(o, q) < a * 0.7)); if (l.length) return l[sec(l.length)]; } return null; };
  const zincir = (p, n, a, b) => { const l = [p]; while (l.length < n) { const q = sonraki(l.at(-1), l, a, b); if (!q) return null; l.push(q); } return l; }, basla = (L, a, b) => biri(halka(L, y, a, b)), V = VARDIYA[ad];
  const kur = (P, adim, hiz, ek, uzun = 0) => { let m = 0, q = P; for (const a of adim) { m += u(q, a); q = a; } return { arac: yuvarla({ tur: V.arac, x: P.x, z: P.z, b: P.b }), adim: [yuvarla({ tur: 'bin', x: P.x, z: P.z }), ...adim.map(yuvarla)], m, sure: u(y, P) * 1.4 / 3.6 + m * 1.35 / hiz + ek, uzun }; };
  if (ad === 'copcu') for (let d = 0; d < 6; d++) {
    const P = basla(yer.yol, 14, 130) || basla(yer.yol, 130, 420), l = P && zincir(P, 6, 110, 330); if (!l) continue; const adim = []; for (const q of l.slice(1, 5)) { const t = kay(q.x, q.z, q.b, 5.6), arka = kay(t.x, t.z, t.b = q.b, -6); adim.push({ tur: 'yanas', x: t.x, z: t.z, b: q.b }, { tur: 'cek', x: q.kx, z: q.kz, b: q.b }, { tur: 'kaldir', ...arka, b: q.b }, { tur: 'yerine', x: q.kx, z: q.kz, b: q.b }); } const s = l[5]; adim.push({ tur: 'garaj', x: s.x, z: s.z, b: s.b }); return kur(P, adim, 8.5, 4 * 32 + 30);
  }
  if (ad === 'yol') for (let d = 0; d < 6; d++) {
    const P = basla(yer.yol, 14, 130) || basla(yer.yol, 130, 420), l = P && zincir(P, 5, 120, 360); if (!l) continue; const adim = []; l.slice(1, 4).forEach((q, i) => { const c = kay(q.x, q.z, q.b, 3), t = kay(q.x, q.z, q.b, -6.5); adim.push({ tur: 'dur', ...t, b: q.b }, ...['duba', 'temizle', 'asfalt'].map(tur => ({ tur, ...c, b: q.b })), { tur: i === 2 ? 'silindir' : 'tokmak', ...c, b: q.b }, { tur: 'topla', ...c, b: q.b }); }); const s = l[4]; adim.push({ tur: 'garaj', x: s.x, z: s.z, b: s.b }); return kur(P, adim, 8.5, 3 * 38 + 40);
  }
  if (ad === 'kar') for (let d = 0; d < 6; d++) {
    const P = basla(yer.yol, 14, 130) || basla(yer.yol, 130, 420), l = P && zincir(P, 12, 90, 240); if (!l) continue; return kur(P, l.slice(1).map((q, i) => ({ tur: i === 10 ? 'garaj' : 'buz', x: q.x, z: q.z, b: q.b })), 8, 40);
  }
  if (ad === 'otobus') for (let d = 0; d < 6; d++) {   // garajdan çıkar gibi: otobüs yakında park hâlindedir, hattın en yakın duraklarından birine boş gidilir
    const P = basla(yer.yol, 14, 150) || basla(yer.yol, 150, 420); if (!P) return yok(); const l = yer.hat.flatMap(h => h.durak.map((q, i) => ({ h, i, u: u(q, P) }))), en = Math.min(...l.map(q => q.u)); if (en > 2600) throw new (yok.Red || Error)('Otobüs hattı buradan uzak. Alaaddin tarafına git.', 'uzak'); const { h, i, u: bos } = biri(l.filter(q => q.u < en + 380)), D = Array.from({ length: DURAK }, (_, k) => h.durak[(i + k) % h.durak.length]), adim = [], ara = (q, o) => ((q.m - o.m) % h.boy + h.boy) % h.boy; if (D.reduce((s, q, k) => s + (k ? ara(q, D[k - 1]) : bos), 0) > UZUN) D.pop(); /* duraklar seyrekse sefer bir durak kısalır */ let m = bos, t = bos * 1.4 / 8.5 + 25;
    D.forEach((q, k) => { if (k) { const a = ara(q, D[k - 1]); m += a; t += a / 7.5 + 17; } adim.push({ tur: k === D.length - 1 ? 'son' : 'durak', ad: q.ad, m: q.m, x: q.x, z: q.z, b: q.b, kx: q.kx, kz: q.kz, t: round(t), n: k === D.length - 1 ? 0 : 1 + sec(4), i: k ? sec(4) : 0 }); }); if (m > 4800) continue; const G = kur(P, adim, 8, 0); return { ...G, m, sure: u(y, P) * 1.4 / 3.6 + t * 1.1 + 40, hat: h.no, hatAd: h.ad, hatM: [round(D[0].m), round(D.at(-1).m)] };
  }
  if (ad === 'ambulans') for (let d = 0; d < 8; d++) {
    const P = basla(yer.yol, 14, 130) || basla(yer.yol, 130, 420), C = P && biri(halka(yer.yol, P, 350, 1100)); if (!C) continue; const H = HASTANE.reduce((a, b) => u(b, C) < u(a, C) ? b : a); if (u(H, C) > 5000) throw new (yok.Red || Error)('Buraya yakın acil servis yok. Alaaddin tarafına git.', 'uzak'); const D = kay(C.x, C.z, C.b, 6.5), arka = kay(D.x, D.z, C.b, -5);   // hasta, aracın durduğu yerin gerisindeki banktadır
    return { ...kur(P, [{ tur: 'cagri', ...D, b: C.b }, { tur: 'sedye', x: C.kx, z: C.kz, b: C.b }, { tur: 'yukle', ...arka, b: C.b }, { tur: 'hastane', x: H.x, z: H.z, b: H.b }, { tur: 'teslim', x: H.kx, z: H.kz, b: H.b, kb: H.kb }], 11, 45), hastane: H.ad };
  }
  if (V?.sinav) {
    const P = yer.sinav.reduce((a, b) => !a || u(b, y) < u(a, y) ? b : a, null); if (!P || u(P, y) > 6000) return yok(); const p = (i, s) => kay(P.x, P.z, P.b, i, s), g = (i, s) => ({ tur: 'gecit', ...p(i, s), b: P.b }), adim = V.arac === 'cop' ? [g(24, 0), g(46, -2.6), g(68, 0), g(90, -2.6), g(112, 0), { tur: 'park', ...p(146, -0.4), b: P.b }, { tur: 'geri', ...p(126, -0.4), b: P.b }] : [g(28, 0), g(54, -2.6), g(80, 0), { tur: 'park', ...p(112, 0), b: P.b }, g(140, -2.4), { tur: 'park', ...p(172, 0), b: P.b }];
    return { ...kur(P, adim, 5, 60), sinav: V.sinav };
  }
  return yok();
}
