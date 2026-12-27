// Sivillerin davranışı: kim olduğu, ne giydiği, ne zaman ne yaptığı. Çizimden bağımsızdır (three ve DOM bilmez); her karede kişi başına bir satır veri yazar, gerisini kart yapar.
// Yürüme evresi saatle değil gerçekten alınan yolla ilerler: hızı kim verirse versin ayak kaymaz. Yanında duran varsa konuşur, yoksa durduğu yerde duruşunu değiştirir.
const PI2 = Math.PI * 2, sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { v = sik((v - a) / (b - a)); return v * v * (3 - 2 * v); }, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Kişiye bağlı, her açılışta aynı 0…1 sayısı */
export const karma = (i, t) => { let h = Math.imul(i + 1, 374761393) + Math.imul(t + 7, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Yön ve hızı 'gercek' düzeyinin iz gideren geçişine anlatan kod (arac.js ile aynı) */
/** Adımın bu kadarında ayak yerdedir (uret/hareket.mjs, yuruyus) */
const BASMA = 0.63;
export const hizKodu = (vx, vz) => { const v = Math.hypot(vx, vz); return v < 0.05 ? 0 : 2 + (Math.round(Math.atan2(vz, vx) / 0.10471976) + 60) % 60 * 32 + Math.min(31, Math.round(v / 1.25)); };
// kişinin kalabalıkta görülme sıklığı; yazılmayan 1'dir. Çocuk az, yaşlı biraz az
const SIKLIK = { cocukMont: 0.35, kizMont: 0.35, cocukIlik: 0.6, dede: 0.8, teyze: 0.8, ogrenci: 0.8, teyzeIlik: 0.8, ceketli: 0.8 };
// duruşlar ve ağırlıkları; elinde çantası olan yalnız çantalı olanları yapar
const DURUS = {
  erkek: [['bekle', 3], ['cep', 3], ['kolbag', 1.5], ['telefon', 2], ['onde', 0.8], ['arkada', 0.7]], kadin: [['bekle', 2.5], ['onde', 2.5], ['cep', 1.4], ['kolbag', 1.5], ['telefon', 2]],
  yasliE: [['arkada', 3], ['onde', 2], ['bekle', 1.5], ['cep', 0.8]], yasliK: [['onde', 3], ['bekle', 1.2]], cocuk: [['bekle', 3], ['cep', 1], ['onde', 0.6]]
};
export class Davranis {
  /** n: kişi sayısı; k: kişinin [evre, hız, giysi] üçlüleri (insan.js); tohum: takımın sayısı (iki kalabalık birbirine benzemesin) */
  constructor(n, tohum = 0) {
    this.n = n; this.tohum = tohum; this.s = Array.from({ length: n }, (_, i) => ({ i, x: NaN, z: 0, y: 0, a: 0, v: 0, vx: 0, vz: 0, w: 0, evre: karma(i, tohum), d0: null, d1: 'bekle', g: 1, k0: 0, k1: karma(i, tohum + 1) * 9, yur: 'yuru', sonra: 0, sira: null, es: -1, soz: 0, bak: 0, bakHiz: 0, istek: null, hedef: null, zorla: null, tur: 0, beden: 0, canta: false, sirt: false, olcek: 1, renk: new Float64Array(8), katman: 0 }));
    this.t = NaN; this.bas = null; this.sayac = 0;
  }
  /** bas: dosyanın başlığı (kisiler, hareket, bedenler), sat: hareketin dokudaki ilk satırı, katman: Map kişi → doku katmanı (yalnız bu mevsimin kişileri) */
  kur(bas, sat, katman) {
    this.bas = bas; this.sat = sat; this.katman = katman; const l = [...katman.keys()], w = l.map(q => SIKLIK[bas.kisiler[q].ad] ?? 1), top = w.reduce((a, b) => a + b, 0); this.liste = l; this.oran = []; w.reduce((a, b, i) => this.oran[i] = a + b / top, 0); for (const s of this.s) this._giydir(s);
  }
  _giydir(s) {
    const { i } = s, T = this.tohum, B = this.bas; let q = -1; if (s.zorla) { const l = [].concat(s.zorla).map(ad => B.kisiler.findIndex(k => k.ad === ad)).filter(e => this.katman.has(e)); if (l.length) q = l[Math.floor(karma(i, T + 11) * l.length)]; }
    if (q < 0) { const b = i - i % 8, p = karma(i, T + 3); let r = 0; for (let e = b; e < b + 8; e++) if (karma(e, T + 3) < p) r++; const u = (r + karma(i, T + 4)) / 8;   // ardışık sekiz kişi ayrı dilimlerden gelir: yan yana aynı kişi az düşer
      let j = 0; while (j < this.liste.length - 1 && this.oran[j] < u) j++; q = this.liste[j]; }
    const K = B.kisiler[q]; s.tur = q; s.katman = this.katman.get(q); s.beden = K.beden; s.canta = K.canta; s.sirt = K.sirt; s.tip = B.bedenler[K.beden].ad; s.olcek = 0.955 + 0.09 * karma(i, T + 5); s.adim = B.bedenler[K.beden].adim * s.olcek;
    // renk takımı kişinin kendisinindir; kumaşın açıklığı ve sıcaklığı bir parça oynar
    const R = K.renk[Math.floor(karma(i, T + 6) * K.renk.length) % K.renk.length]; for (let j = 0; j < 8; j++) { const o = j === 5 ? 0.16 : j === 4 ? 0.2 : j === 2 || j === 3 ? 0.26 : 0.4, p = 1 + (karma(i, T + 20 + j) - 0.5) * o, c = (karma(i, T + 30 + j) - 0.5) * (j === 5 ? 0.03 : 0.1); let v = 0; for (let e = 0; e < 3; e++) v = v * 256 + Math.round(Math.sqrt(sik(R[j][e] * p * (e === 0 ? 1 + c : e === 2 ? 1 - c : 1))) * 255); s.renk[j] = v; }
    s.d0 = null; s.g = 1; s.es = -1; s.d1 = this.uygun(s, s.istek || this._sec(s)); s.yur = this._yuruyus(s);
  }
  /** Kişinin yapabileceği en yakın hareket: çantalı olan çantalı biçimini yapar */
  uygun(s, ad) { const H = this.bas.hareket, h = H[ad]; if (!h) return s.canta ? 'cantali' : 'bekle'; if (s.canta && !h.canta) return H[ad + 'C'] ? ad + 'C' : 'cantali'; if (!s.canta && h.canta === 1) { const y = ad.replace(/C$/, ''); return H[y] && y !== ad ? y : 'bekle'; } return ad; }
  _yuruyus(s) { return s.canta ? 'yuruC' : karma(s.i, this.tohum + 40 + this.sayac++) < (s.tip === 'cocuk' ? 0.1 : s.tip === 'kadin' ? 0.18 : 0.3) ? 'yuruCep' : 'yuru'; }
  _sec(s) { if (s.canta) return s.tip !== 'yasliK' && karma(s.i, this.sayac++) < 0.25 ? 'telefonC' : 'cantali'; const l = DURUS[s.tip].filter(([a]) => a !== s.d1 && !(s.sirt && a === 'arkada')); let u = karma(s.i, 100 + this.sayac++) * l.reduce((t, e) => t + e[1], 0); for (const [a, w] of l) if ((u -= w) <= 0) return a; return l[0][0]; }
  /** Yanında durup konuşacak biri: bakışı boynu zorlamamalı */
  _esBul(s) {
    let en = 1.75, es = null, say = 0; for (const o of this.s) { if (o === s || o.i >= this.say) continue; const dx = o.x - s.x, dz = o.z - s.z; if (!(Math.abs(dx) < 1.75 && Math.abs(dz) < 1.75)) continue; const u = Math.hypot(dx, dz); if (u > 1.75) continue; say++; if (o.w > 0.02 || o.istek || o.es >= 0 || u >= en || o.hedef) continue; const y = Math.atan2(dx, dz); if (Math.abs(fark(y, s.a)) > 1.25 || Math.abs(fark(y + Math.PI, o.a)) > 1.25) continue; en = u; es = o; }
    return es && karma(s.i, 300 + this.sayac++) < (say > 3 ? 0.22 : 0.85) ? es : null;
  }
  _gec(s, ad, t) { ad = this.uygun(s, ad); if (s.g < 1 && s.d0 && s.w < 0.98) { s.sira = ad === s.d1 ? null : ad; return; } s.sira = null; if (ad === s.d1) return; if (s.w < 0.98) { s.d0 = s.d1; s.k0 = s.k1; s.g = 0; } s.d1 = ad; s.k1 = karma(s.i, 500 + this.sayac++) * this.bas.hareket[ad].sure - t; }
  _ayril(s) { if (s.es < 0) return; const o = this.s[s.es]; s.es = -1; if (o.es === s.i) { o.es = -1; o.sonra = Math.min(o.sonra, this.t + 0.8 + karma(o.i, this.sayac++) * 2); } }
  /** Dışarıdan istek: hareketin adı ya da null (kendi hâline döner). hemen: geçişsiz (sahne kurulurken) */
  hareket(i, ad, hemen = false) { const s = this.s[i]; if (!s || s.istek === ad) return; s.istek = ad || null; if (!this.bas) return; this._ayril(s); const t = Number.isFinite(this.t) ? this.t : 0; this._gec(s, ad || this._sec(s), t); s.sonra = t + 8 + karma(i, this.sayac++) * 14; if (hemen) { if (s.sira) { s.d1 = s.sira; s.k1 = karma(i, 500 + this.sayac++) * this.bas.hareket[s.d1].sure - t; s.sira = null; } s.g = 1; s.d0 = null; } }
  bak(i, x, z) { const s = this.s[i]; if (s) s.hedef = x == null ? null : [x, z]; }
  tur(i, ad) { const s = this.s[i]; if (!s || String(s.zorla) === String(ad)) return; s.zorla = ad || null; if (this.bas) this._giydir(s); }
  /** m: kişilerin dizeyleri (16'şar sayı, ölçeksiz). say: kaçı var. Yer değiştikçe adım atılır */
  ilerle(t, m, say, bakan = null) {
    const ilk = !(t >= this.t && t - this.t < 1), dt = ilk ? 0 : t - this.t; this.t = t; this.say = say; const H = this.bas.hareket;
    for (let i = 0, o = 0; i < say; i++, o += 16) {
      const s = this.s[i], x = m[o + 12], z = m[o + 14], a = Math.atan2(m[o + 8], m[o]), dx = x - s.x, dz = z - s.z, yol = Math.hypot(dx, dz); s.x = x; s.z = z; s.a = a; if (x > 9e4) { s.w = 0; continue; }
      if (!(yol < 2)) { s.v = s.vx = s.vz = 0; s.w = 0; this._ayril(s); s.sonra = t + karma(i, this.sayac++) * 12; s.bak = 0; }   // yeni konmuş ya da taşınmış: yürümedi
      else if (dt > 0) { const e = Math.min(1, dt * 7); s.vx += (dx / dt - s.vx) * e; s.vz += (dz / dt - s.vz) * e; s.v = Math.hypot(s.vx, s.vz); }
      // yavaşlayınca adım küçülür: yürüyüşün payı ve evrenin hızı birlikte değişir, ayak yerinde kalır
      const w0 = s.istek && H[s.istek]?.otur ? 0 : yum(0.08, 0.62, s.v), ys = s.w; s.w += sik(w0 - s.w, -dt * 3.2, dt * 4.2); if (yol < 2) s.evre = (s.evre + yol / (s.adim * Math.max(0.45, s.w))) % 1;
      if (ys === 0 && s.w > 0) { this._ayril(s); if (s.g < 0.5 && s.d0) { s.d1 = s.d0; s.k1 = s.k0; } s.g = 1; s.d0 = null; } else if (ys < 1 && s.w >= 1) { if (!s.istek) this._gec(s, this._sec(s), t); s.sonra = t + 5 + karma(i, this.sayac++) * 10; } if (s.w === 0 && ys > 0) s.yur = this._yuruyus(s);
      if (s.g < 1) { s.g = Math.min(1, s.g + dt / 0.75); if (s.g >= 1) { s.d0 = null; if (s.sira) this._gec(s, s.sira, t); } }
      if (s.w < 0.02 && !s.istek && t > s.sonra && s.g >= 1) this._karar(s, t);
      // baş: konuştuğuna, istenen yere ya da yanından geçene bakar
      let h = 0; const es = s.es >= 0 ? this.s[s.es] : null, y = s.hedef || (es ? [es.x, es.z] : bakan && s.w < 0.5 && (bakan.x - x) ** 2 + (bakan.z - z) ** 2 < 12 && karma(i, this.tohum + 60) < 0.6 ? [bakan.x, bakan.z] : null); if (y) { h = fark(Math.atan2(y[0] - x, y[1] - z), a); h = Math.abs(h) > 1.9 ? 0 : sik(h, -1.05, 1.05); } const iv = (h - s.bak) * 14 - s.bakHiz * 6.5; s.bakHiz += iv * Math.min(dt, 0.05); s.bak += s.bakHiz * Math.min(dt, 0.05);
    }
  }
  _karar(s, t) {
    if (s.es >= 0) { const o = this.s[s.es]; if (t < s.soz) { // söz sırası değişir
        const ben = s.d1.startsWith('konus'); this._gec(s, ben ? 'dinle' : karma(s.i, this.sayac++) < 0.6 ? 'konus' : 'konus2', t); if (o.g >= 1) this._gec(o, ben ? karma(o.i, this.sayac++) < 0.6 ? 'konus' : 'konus2' : 'dinle', t); s.sonra = o.sonra = t + 5 + karma(s.i, this.sayac++) * 6; return; } this._ayril(s); }
    const es = this._esBul(s); if (es) { s.es = es.i; es.es = s.i; s.soz = es.soz = t + 16 + karma(s.i, this.sayac++) * 40; this._gec(s, 'konus', t); if (es.g >= 1) this._gec(es, 'dinle', t); s.sonra = es.sonra = t + 5 + karma(s.i, this.sayac++) * 6; return; }
    this._gec(s, this._sec(s), t); s.sonra = t + 11 + karma(s.i, this.sayac++) * 18;
  }
  _satir(ad, k, t) { const h = this.bas.hareket[ad]; let u = (t + k) % h.sure; if (u < 0) u += h.sure; return this.sat[ad] + u / h.sure * h.kare + 0.5; }
  /** Kişi i'nin verisini D'nin i'nci satırına yazar (EN × 4 sayı) */
  yaz(D, i, m, EN) {
    const s = this.s[i], o = i * EN * 4, q = i * 16, e = s.olcek, t = Number.isFinite(this.t) ? this.t : 0; for (let j = 0; j < 12; j++) D[o + j] = m[q + j] * e; D[o + 12] = m[q + 12]; D[o + 13] = m[q + 13]; D[o + 14] = m[q + 14]; D[o + 15] = 1;
    const A = this._satir(s.d1, s.k1, t); let B = A, w = 0; if (s.w > 0) { const h = this.bas.hareket[s.yur]; B = this.sat[s.yur] + s.evre * h.kare + 0.5; w = s.w * s.w * (3 - 2 * s.w); } else if (s.d0) { B = this._satir(s.d0, s.k0, t); w = 1 - s.g * s.g * (3 - 2 * s.g); }
    D[o + 16] = s.beden * this.bas.NK * 3; D[o + 17] = A; D[o + 18] = B; D[o + 19] = w; D[o + 20] = s.katman; D[o + 21] = Math.abs(s.bak) < 0.003 ? 0 : s.bak; D[o + 22] = hizKodu(s.vx, s.vz); D[o + 23] = s.beden; for (let j = 0; j < 2; j++) { const u = ((s.evre + j * 0.5) % 1 - BASMA) / (1 - BASMA), m = s.w > 0.3 ? u > 0 ? 6 * u * (1 - u) / (1 - BASMA) : 0 : 1; D[o + 32 + j] = m === 1 ? D[o + 22] : hizKodu(s.vx * m, s.vz * m); } for (let j = 0; j < 8; j++) D[o + 24 + j] = s.renk[j];
  }
}
void PI2;
