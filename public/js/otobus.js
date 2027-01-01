// Belediye otobüsleri: gerçek numarasıyla, gerçek güzergâhında dolaşan hatlar (veri: araclar/otobus-hazirla.mjs).
// Uzaktaki otobüs yalnız bir sayıdır: saate göre hattının kaçıncı metresinde olduğu. Kameraya yaklaşınca trafiğin bir aracı olur; şeridinde gider, durakta durur, ışıkta ve öndekinin arkasında bekler (trafik.js, _sur). Uzaklaşınca yeniden saate döner.
import * as THREE from 'three'; import { BICIM } from './arac.js';
const an = (x, z) => Math.round(x * 4) * 1048576 + Math.round(z * 4), sin = (v, a, b) => v < a ? a : v > b ? b : v;
const HIZ = [10.5, 10, 8.2, 6.6, 5.6, 5, 7], DURAK = 14, KAVSAK = 1.6;   // yol sınıfına göre ortalama hız (m/sn), durakta geçen süre ve dönüş başına kayıp (sn): duraklar ve ışıklarla birlikte yolda ölçülen hıza yakındır
const RENK = [[[176, 24, 26], [176, 24, 26]], [[240, 241, 238], [240, 186, 22]]];

/** otobus.bin'in içi: { yollar: trafiğin ağına eklenecek yollar, hat: [{ sira, no, ad, adet, dugum, durak (m), durakAd, bas (yönlerin ilk durakları) }], adet: toplam otobüs } */
export function otobusAc(d) {
  const yollar = [], hat = []; let q = 0, t = 0, r = 0;
  for (let i = 0; i < d.ekBoy.length; i++) { const m = d.ekBoy[i], n = new Float32Array(m * 3); let x = d.ekIlk[i * 2], z = d.ekIlk[i * 2 + 1]; for (let k = 0; k < m; k++, q += 3) { x += d.ekNokta[q]; z += d.ekNokta[q + 1]; n[k * 3] = x / 10; n[k * 3 + 1] = d.ekNokta[q + 2] / 10; n[k * 3 + 2] = z / 10; } yollar.push({ s: d.ekTur[i * 3], gen: d.ekTur[i * 3 + 1] / 4, tek: !!d.ekTur[i * 3 + 2], oto: true, n }); }
  d.meta.hat.forEach((h, i) => { let { x, z } = h, m = 0; const dugum = new Float32Array(h.n * 2), durak = new Float32Array(h.d); for (let k = 0; k < h.n; k++, t += 2) { x += d.dugum[t]; z += d.dugum[t + 1]; dugum[k * 2] = x / 10; dugum[k * 2 + 1] = z / 10; } for (let k = 0; k < h.d; k++) durak[k] = m += d.durak[r++]; hat.push({ sira: i + 1, no: h.no, ad: h.ad, adet: h.adet, dugum, durak, durakAd: h.da || [], bas: h.db || [0] }); });
  return { yollar, hat, adet: hat.reduce((n, h) => n + h.adet, 0) };
}
/** Kavşak dizisini trafiğin yol parçalarına çevirir: { P: [{ o, yon, u (baştan metre) }], boy }. İki kavşak arasında birden çok yol varsa en kısası */
export function hatCoz(dugum, h) {
  const D = h.dugum, n = D.length / 2, P = []; let boy = 0;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, hedef = an(D[j * 2], D[j * 2 + 1]); let en = null; for (const [o, k] of dugum.get(an(D[i * 2], D[i * 2 + 1])) || []) for (const yon of [1, -1]) { if (o.tek && yon < 0 || k !== (yon > 0 ? 0 : o.m - 1)) continue; const s = yon > 0 ? o.m - 1 : 0; if (an(o.n[s * 3], o.n[s * 3 + 2]) === hedef && (!en || o.boy < en.o.boy)) en = { o, yon, u: boy }; } if (!en) throw new Error(`${h.no} hattı ${i}. kavşakta kopuk`); P.push(en); boy += en.o.boy; }
  return { P, boy };
}

/** Işıklı tabelalar: hat başına bir satır, 448 piksel numara ile ad (ön ve yan), 128 piksel yalnız numara (arka). Uzun ad iki satıra bölünür */
export function tabelaDoku(hat) {
  const W = 576, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H * hat.length; const g = c.getContext('2d', { willReadFrequently: true }), F = b => `bold ${b}px "Arial Narrow", Arial, sans-serif`; g.fillStyle = '#000'; g.fillRect(0, 0, W, c.height); g.fillStyle = '#fff'; g.textBaseline = 'middle';
  const yaz = (s, x, y, b, en) => { g.font = F(b); const w = g.measureText(s).width, k = Math.min(1, en / w); g.save(); g.translate(x, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); return w * k; };
  hat.forEach((h, i) => { const y = i * H + H / 2 + 2, ad = h.ad.toLocaleUpperCase('tr'); g.textAlign = 'center'; yaz(h.no, 512, y, 62, 112); g.textAlign = 'left'; const x = 10 + yaz(h.no, 10, y, 60, 90) + 20, en = 438 - x; g.font = F(46); if (g.measureText(ad).width * 0.66 <= en) { const w = Math.min(en, g.measureText(ad).width); yaz(ad, x + (en - w) / 2, y, 46, en); return; }
    const S = ad.split(' '); let k = 1, f = 1e9; for (let j = 1; j < S.length; j++) { const d = Math.abs(S.slice(0, j).join(' ').length - S.slice(j).join(' ').length); if (d < f) { f = d; k = j; } } yaz(S.slice(0, k).join(' '), x, y - 15, 31, en); yaz(S.slice(k).join(' '), x, y + 15, 31, en); });
  const A = g.getImageData(0, 0, W, c.height).data, d = new Uint8Array(W * c.height); for (let i = 0; i < d.length; i++) { const x = i % W, y = i / W | 0; d[i] = A[i * 4] * (x % 4 === 3 || y % 4 === 3 ? 0.62 : 1); }   // led ızgarası
  const t = new THREE.DataTexture(d, W, c.height, THREE.RedFormat); t.unpackAlignment = 1; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = 'hat-tabela'; return t;
}

/** Yan yana sığmayan iki aracın şerit farkı: otobüs geniştir, dar yolda yanından araba geçemez, arkasında bekler */
export const yanyana = (a, b) => a.hat || b.hat ? BICIM[a.b].W + BICIM[b.b].W + 0.1 : 1.5;
export class Otobusler {
  /** T: trafik (yol ağı kurulmuş); veri: otobusAc çıktısı */
  constructor(T, veri) {
    this.T = T; this.zaman = Date.now() / 1000; this.sayac = 0; this.hepsi = true; this.a = []; this.hat = veri.hat.map(h => ({ ...h, ...hatCoz(T.dugum, h) })); T.ag.tabela(tabelaDoku(this.hat)); let no = 100000;
    for (const h of this.hat) {
      h.m = [0]; h.t = [0]; let m = 0, t = 0, d = 0; const ek = (a, b) => { h.m.push(m = a); h.t.push(t = b); };   // sefer çizelgesi: hangi saniyede kaçıncı metrede
      h.P.forEach((p, i) => { const v = HIZ[p.o.s], son = p.u + p.o.boy, q = h.P[(i + 1) % h.P.length], [ax, az] = uc(p, 1), [bx, bz] = uc(q, 0); while (d < h.durak.length && h.durak[d] < son) { ek(h.durak[d], t + (h.durak[d] - m) / v); ek(m, t + DURAK); d++; } ek(son, t + (son - m) / v + (ax * bx + az * bz < 0.8 ? KAVSAK * 3 : T.dugum.get(an(q.o.n[q.yon > 0 ? 0 : q.o.m * 3 - 3], q.o.n[q.yon > 0 ? 2 : q.o.m * 3 - 1])).length > 2 ? KAVSAK : 0)); });
      h.sure = t; for (let i = 0; i < h.adet; i++) { const [r1, r2] = RENK[(i + h.sira) % 3 ? 0 : 1]; this.a.push(Object.assign(T._yeniArac(no++), { b: 4, taksi: false, r1, r2, hat: h, sira: i, pi: 0, di: 0, fark: 0, ux: 1e9, uz: 1e9, huy: 1 })); }
    }
  }
  /** OTOBÜSÜN YERİ TEK BURADAN GELİR: hattın sira'ncı otobüsü o saatte (sn) baştan kaçıncı metrede. Şimdi hayalî tarifedir (otobüsler hatta eşit aralıklıdır); belediye izin verirse canlı konum yalnız bu işlevin döndürdüğü metreyi değiştirir */
  konum(h, sira, zaman) {
    const f = zaman / h.sure + sira / h.adet, t = (f - Math.floor(f)) * h.sure, Z = h.t; let a = 0, b = Z.length - 1; while (b - a > 1) { const k = (a + b) >> 1; Z[k] <= t ? a = k : b = k; } const l = Z[b] - Z[a]; return h.m[a] + (l > 0 ? (h.m[b] - h.m[a]) * (t - Z[a]) / l : 0);
  }
  /** Otobüsün şeridi (yolun ortasından sağa, m): en sağ şerit. Gövdesi arabadan geniş olduğundan park etmişlerin yanından geçerken biraz sola, park yalnız karşı yandaysa karşıdan gelene yer açmak için biraz sağa kayar */
  serit(o, yon) { const k = yon > 0 ? 'otoSag' : 'otoSol', yan = yon > 0 ? 1 : 2; if (o[k] !== undefined) return o[k]; const u = (yon > 0 ? o.sag : o.sol)[0]; return o[k] = o.kenar & yan ? Math.min(u, o.w - 2.1 - BICIM[4].W - 0.3) : o.kenar && !o.tek ? Math.min(u + 0.4, Math.max(u, o.w - 0.35 - BICIM[4].W)) : u; }
  /** Hattın m'nci metresindeki parça; c verilirse o noktayı da yazar */
  parca(h, m, c) { const P = h.P; m = ((m % h.boy) + h.boy) % h.boy; let a = 0, b = P.length; while (b - a > 1) { const k = (a + b) >> 1; P[k].u <= m ? a = k : b = k; } const { o, yon, u } = P[a], s = yon > 0 ? m - u : o.boy - (m - u); if (c) this.T._nokta(o, sin(s, 0, o.boy), this.serit(o, yon), yon, c, true); return [a, s]; }
  /** Yoldaki otobüsün hattaki metresi */
  metre(a) { const p = a.hat.P[a.pi]; return p.u + (a.yon > 0 ? a.s : p.o.boy - a.s) - (a.gec ? a.gec.boy - a.gec.u : 0); }
  /** Yoldaki otobüs saatinden kaç metre ileride (eksi: geride) */
  _sapma(a) { const L = a.hat.boy, d = this.metre(a) - this.konum(a.hat, a.sira, this.zaman); return d - Math.round(d / L) * L; }
  /** Kare başı: saat. Odada odanın saatine uyar, herkes aynı otobüsü aynı yerde görür */
  kare(dt) {
    this.sayac++; this.hepsi = !this.T.ilk; this.zaman += dt; const o = this.T.tram.odaSaat?.() ?? null; if (o === null) return;
    const d = o - this.zaman; if (Math.abs(d) < 3) { this.zaman += d * Math.min(1, dt * 3); return; } this.zaman = o; this.hepsi = true; for (const a of this.a) { if (a.o) this.birak(a); a.fark = 0; }
  }
  /** Saat sn kadar ileri alınır (haritadan durağa gidilince beklenmesin diye). Odada saat ortaktır, alınmaz */
  ileri(sn) { if (!(sn > 0) || this.T.tram.odaSaat?.() != null) return false; this.zaman += sn; for (const a of this.a) { if (a.o) this.birak(a); a.fark = 0; a.ux = 1e9; a.ara = 0; } return true; }
  /** Otobüsün karesi. M2: trafiğin görünme uzaklığının karesi. Döner: yolda ve çizilecek mi */
  adim(a, dt, kam, uz2, M2) {
    const T = this.T, h = a.hat; if (a.o) {
      if (uz2 > M2 * 1.2) return this.birak(a); if (!(dt > 0)) return true; const o = a.o; if (this.sayac % 30 === a.no % 30) a.huy = sin(1 - this._sapma(a) / 500, 0.85, 1.15);   // geciken biraz hızlı, erken giden yavaş
      if (!T._sur(a, dt, kam, uz2)) return false; if (a.o !== o) a.pi = (a.pi + 1) % h.P.length; return true;
    }
    if (a.ara > 0) a.ara--; if (!this.hepsi && (this.sayac + a.no) % 8) return false;
    a.fark -= sin(a.fark, -2, 2); const m = this.konum(h, a.sira, this.zaman) + a.fark, c = this.c ||= {}; this.parca(h, m, c); a.ux = c.x; a.uz = c.z; const d = (c.x - kam.x) ** 2 + (c.z - kam.z) ** 2;
    return d < M2 && !(a.ara > 0) && (this.hepsi || d > 48400) && this._koy(a, m);   // yanı başında belirmez; ışınlanınca hemen yerindedir
  }
  /** Saatteki yerinden yola iner; yeri doluysa sonra dener */
  _koy(a, m) {
    const h = a.hat, [pi, s] = this.parca(h, m), { o, yon } = h.P[pi], ser = this.serit(o, yon); if (o.a.some(b => b.yon === yon && Math.abs(b.ser - ser) < yanyana(a, b) && Math.abs(b.s - s) < 18)) return false; if (this.T.onumde.some(b => Math.abs(b.x - a.ux) < 14 && Math.abs(b.z - a.uz) < 14)) return false;
    this.T._yolaKoy(a, o); a.pi = pi; a.s = s; a.yon = yon; a.ser = ser; a.sonra = null; a.sab = a.dur = a.bek = a.fren = 0; a.v = a.hiz * 0.7; m = this.metre(a); a.di = h.durak.findIndex(d => d > m - 1); if (a.di < 0) a.di = 0; if (h.durak[a.di] - m < 8 && h.durak[a.di] > m - 1) a.v = 0; return true;
  }
  /** Yoldan kalkar, saate döner. Sıkışmışsa (dur) saatindeki yerine geçer, değilse aradaki farkı yavaş yavaş kapatır */
  birak(a) { a.fark = a.o && a.dur < 20 ? this._sapma(a) : 0; this.T._yolaKoy(a, null); a.dur = 0; a.x = 1e9; return false; }
  /** Sıradaki yol: rastgele değil, hattın sonraki parçası; hep en sağ şeritte */
  sonraki(a) {
    const o = a.o, h = a.hat, p = h.P[a.pi], q = h.P[(a.pi + 1) % h.P.length], i = a.yon > 0 ? o.m - 1 : 0, l = this.T.dugum.get(an(o.n[i * 3], o.n[i * 3 + 2])), [ax, az] = uc(p, 1), [bx, bz] = uc(q, 0); if (!l.ic) this.T._kavsak(l, o.n[i * 3], o.n[i * 3 + 2]);
    return { o: q.o, s: q.yon > 0 ? 0 : q.o.boy, yon: q.yon, cs: ax * bx + az * bz, l, ser: this.serit(q.o, q.yon) };
  }
  /** Hattın kendine özgü engelleri: durak ve yürüyen. Yürüyene, burnun baktığı yöne göre değil güzergâha göre bakılır; dönel kavşakta kavisin ucunda duranı da önceden görür */
  engel(a, dt) {
    let d = this.durak(a, dt); const y = this.T.yaya; if (!y || (y.x - a.x) ** 2 + (y.z - a.z) ** 2 > 1600) return d; const m = this.metre(a), W = BICIM[4].W + 1, L = BICIM[4].L / 2, c = this.c4 ||= {};
    for (let u = L - 1; u < L + 30; u += 1.5) { this.parca(a.hat, m + u, c); if ((c.x - y.x) ** 2 + (c.z - y.z) ** 2 < W * W) return Math.min(d, Math.max(0.3, u - L - 2)); } return d;
  }
  /** Sıradaki durağa kalan boşluk (yoksa 1e9). Erken gelen durakta oyalanır, geciken kısa durur */
  durak(a, dt) {
    const h = a.hat, D = h.durak; if (a.bek > 0) { a.bek -= dt; if (a.bek <= 0) a.di = (a.di + 1) % D.length; return 0.5; }
    let d = D[a.di] - this.metre(a); d -= Math.round(d / h.boy) * h.boy; if (d < -4) { a.di = (a.di + 1) % D.length; return 1e9; } if (d > 30) return 1e9; if (d < 1 || a.v < 0.15 && d < 6) a.bek = sin(DURAK + this._sapma(a) / 7, 6, 45); return Math.max(0.5, d + 2);
  }
  /** Uzun gövde köşede bir karede dönmez: burnun dönüşü saniyede 1,5 radyanı geçmez */
  yumusat(a, dt) { const e = a.eAci, d = Math.atan2(Math.sin(a.aci - e), Math.cos(a.aci - e)), k = 1.5 * dt; if (a.eT === a.tasinma && Math.abs(d) > k && Math.abs(d) < 0.6) a.aci = e + (d > 0 ? k : -k); a.eAci = a.aci; a.eT = a.tasinma; }
  /** Bütün otobüslerin şimdiki yeri: { hat, x, z }. Harita için; yolda olan gerçek yerinde, öteki saatindeki yerde */
  yerler() { const c = this.c3 ||= {}, L = this.L ||= this.a.map(a => ({ hat: a.hat, a, x: 0, z: 0 })), z = this.T.tram.odaSaat?.() ?? this.zaman; for (const y of L) { const a = y.a; if (a.o && a.x < 1e8) { y.x = a.x; y.z = a.z; } else { this.parca(a.hat, this.konum(a.hat, a.sira, z) + a.fark, c); y.x = c.x; y.z = c.z; } } return L; }
  /** Güzergâh çizgisi: [x, z, ...], gidiş sırasıyla (haritada çizilir) */
  cizgi(h) { if (h.cizgi) return h.cizgi; const L = []; for (const { o, yon } of h.P) for (let i = 0; i < o.m - 1; i++) { const k = (yon > 0 ? i : o.m - 1 - i) * 3; L.push(o.n[k], o.n[k + 2]); } return h.cizgi = Float32Array.from(L); }
}
/** Parçanın başındaki (son = 0) ya da sonundaki (son = 1) gidiş yönü */
function uc({ o, yon }, son) { const i = (yon > 0) === !!son ? o.m - 1 : 0; return [o.T[i * 2] * yon, o.T[i * 2 + 1] * yon]; }
