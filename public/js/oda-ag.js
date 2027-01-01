// Oda bağlantısı: sunucuyla konuşur, saati eşitler, kopunca aynı yere döner; öteki oyuncuların yolunu pürüzsüz ara değerler. DOM ve sahne bilmez.
// Durum iki yoldan birden gider: oyuncular arası doğrudan kanal (oda-dogrudan.js) ve sunucu. İlk gelen kullanılır; biri kapanırsa öteki sürdürür.
import { SURUM, HIZ, durumYaz, durumOku, durumBoyu, paketOku } from './oda-paket.js';

const U32 = 4294967296, ARA = 1000 / HIZ, SEYREK = 500, SESSIZ = 1600;           // değişmeyen durum bu aralıkla yollanır (ms); bu kadar susan oyuncu, sunucu duymasa da kopmuş sayılır
const YANIT = 8000, SAKLA = 95000, PING = 1000, OLU = 6000;       // yanıt bekleme, yeniden bağlanmayı deneme süresi (sunucu yeri 90 sn saklar), ping aralığı, yanıtsız ping sınırı
const ILERDE = 250, BAYAT = 1500;                                 // damgası bundan ileri ya da geri olan pakette saatlerden biri atlamıştır (ms)
const EN_AZ = 50, EN_COK = 180, AKIS = 0.05, SICRAMA = 60, YAYA_SICRAMA = 15;  // görüntü gecikmesi: en az, yolun süresine en çok eklenen (ms); değişirken zamanın en çok hızlanma payı; ışınlanma sayılan sapma (m)
const ARABA_DUZ = 0.45, ARABA_SICRAMA = 15;                        // araba yolunu belli eder: daha uzun ileri götürülür (sn); bir anda kapatılan sapma (m, hızın 0,3 sn'lik yolu eklenir)
const DUZ = 0.18, KUYRUK = 0.07, TOPAR = 0.3;                     // ileri götürme: 180 ms tam hızla, sonra yumuşayıp 250 ms'de durur; sapmanın en çok kapanma süresi (sn)
const METIN = { zaman: 'Sunucu yanıt vermiyor. İnternetini kontrol edip yeniden dene.', ag: 'Sunucuya bağlanılamadı. İnternetini kontrol edip yeniden dene.', kopuk: 'Bağlantı koptu, yeniden deneniyor', bitti: 'Bağlantı koptu. Kodla yeniden gir.', vazgec: 'Vazgeçildi.' };
const hataYap = (metin, kod) => Object.assign(new Error(metin), { kod });
const sinir = (v, a, b) => v < a ? a : v > b ? b : v, sar = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), fark = (a, b, e) => Math.abs(a - b) > e;
const yolYeri = () => ({ p: new Float64Array(3), v: new Float64Array(3), q: new Float64Array(4), w: new Float64Array(3), y: new Float64Array(4), yv: new Float64Array(4), yaya: false, a: null, b: null, u: 0, an: 0, kis: 1, hiz: 0 }), HA = yolYeri(), HB = yolYeri(), DQ = new Float64Array(4);

// ---- dönüş: [x, y, z, w] ----
function carp(a, b, s) { const ax = a[0], ay = a[1], az = a[2], aw = a[3], bx = b[0], by = b[1], bz = b[2], bw = b[3]; s[0] = aw * bx + ax * bw + ay * bz - az * by; s[1] = aw * by - ax * bz + ay * bw + az * bx; s[2] = aw * bz + ax * by - ay * bx + az * bw; s[3] = aw * bw - ax * bx - ay * by - az * bz; }
/** b · a⁻¹ dönüşünün ekseni × açısı (dünya ekseninde, en kısa yol) */
function aradaki(a, b, s) {
  const ax = -a[0], ay = -a[1], az = -a[2], aw = a[3], x = b[3] * ax + b[0] * aw + b[1] * az - b[2] * ay, y = b[3] * ay - b[0] * az + b[1] * aw + b[2] * ax, z = b[3] * az + b[0] * ay - b[1] * ax + b[2] * aw, w = b[3] * aw - b[0] * ax - b[1] * ay - b[2] * az;
  const n = Math.hypot(x, y, z), k = n < 1e-9 ? 2 * (w < 0 ? -1 : 1) : 2 * Math.atan2(n, Math.abs(w)) / n * (w < 0 ? -1 : 1); s[0] = x * k; s[1] = y * k; s[2] = z * k;
}
/** q'yu eksen × açı kadar döndürür (dünya ekseninde) */
function dondur(x, y, z, q, s) { const a = Math.hypot(x, y, z), k = a < 1e-9 ? 0.5 : Math.sin(a / 2) / a; DQ[0] = x * k; DQ[1] = y * k; DQ[2] = z * k; DQ[3] = Math.cos(a / 2); carp(DQ, q, s); const b = Math.hypot(s[0], s[1], s[2], s[3]) || 1; for (let i = 0; i < 4; i++) s[i] /= b; }

/** Gösterilenle hesaplanan arasındaki fark: yer, hız ve ivme kesilmeden belli sürede tam sıfıra iner (beşinci derece eğri) */
class Fark {
  constructor(n) { this.n = n; for (const k of ['p', 'v', 'a', 'p0', 'v0', 'a0']) this[k] = new Float64Array(n); this.t0 = this.t = 0; this.sure = 0; }
  sil() { this.sure = 0; for (let i = 0; i < this.n; i++) this.p[i] = this.v[i] = this.a[i] = 0; }
  ilerle(t) {
    if (t <= this.t) return; this.t = t; if (!this.sure) return; const T = this.sure, u = (t - this.t0) / T; if (u >= 1) return this.sil(); const u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u;
    const a = 1 - 10 * u3 + 15 * u4 - 6 * u5, b = (u - 6 * u3 + 8 * u4 - 3 * u5) * T, c = (u2 - 3 * u3 + 3 * u4 - u5) * T * T / 2, da = (-30 * u2 + 60 * u3 - 30 * u4) / T, db = 1 - 18 * u2 + 32 * u3 - 15 * u4, dc = (u - 4.5 * u2 + 6 * u3 - 2.5 * u4) * T, ea = (-60 * u + 180 * u2 - 120 * u3) / (T * T), eb = (-36 * u + 96 * u2 - 60 * u3) / T, ec = 1 - 9 * u + 18 * u2 - 10 * u3;
    for (let i = 0; i < this.n; i++) { const p = this.p0[i], v = this.v0[i], g = this.a0[i]; this.p[i] = p * a + v * b + g * c; this.v[i] = p * da + v * db + g * dc; this.a[i] = p * ea + v * eb + g * ec; }
  }
  kaydir(s) { this.t += s; this.t0 += s; }
  /** p ve v değiştirildikten sonra: kalan yol yeniden çizilir. en: istenen süre (sn) */
  yenile(en) { this.sure = Math.max(this.sure ? this.t0 + this.sure - this.t : 0, Math.min(TOPAR, en)); this.t0 = this.t; for (let i = 0; i < this.n; i++) { this.p0[i] = this.p[i]; this.v0[i] = this.v[i]; this.a0[i] = this.a[i]; } }
}

/** Odadaki öteki oyuncu: gelen durumlar ve onlardan geçen yol */
class Uzak {
  constructor(o) {
    this.no = o.no; this.d = []; this.basladi = false; this.gec = 100; this.gecHiz = 0; this.hedef = 100; this.ort = 80; this.sap = 12; this.taban = 20; this.gAn = 0; this.saatBozuk = this.koptu = false; this.kopAn = 0; this.jDevre = this.yDevre = 0; this.yer = new Fark(3); this.don = new Fark(3); this.yay = new Fark(4);
    this.yaya = { x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 0, kos: false, yerde: true, hx: 0, hy: 0, hz: 0, binek: null }; this.binek = {};
    this.cikti = { no: o.no, ad: o.ad, renk: o.renk, bekliyor: false, jet: { x: 0, y: 0, z: 0, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ucak: 0 }, yaya: null, yas: 0, pay: this.yer.p };
  }
  sifirla() { this.d.length = 0; this.basladi = false; this._duz(); this._yayaDuz(); }
  _duz() { this.yer.sil(); this.don.sil(); } _yayaDuz() { this.yay.sil(); }

  /** Yeni durum. T: sunucu saati (ms). Aynı durum iki yoldan gelir: damgası eldekinden yeni olmayan atılır, false döner */
  ekle(o, T) {
    const d = this.d, dur = o.bekliyor || o.jet.kaza, z0 = ((T % U32) + U32) % U32; let f = o.z - z0; if (f > U32 / 2) f -= U32; else if (f < -U32 / 2) f += U32; const z = T + f; let son = d[d.length - 1];
    const yas = T - z; this.saatBozuk = yas < -ILERDE || yas > BAYAT; if (yas < -ILERDE) return false; if (!this.saatBozuk && son && son.z > T + ILERDE) { while (d.length && d[d.length - 1].z > T + ILERDE) d.pop(); son = d[d.length - 1]; if (!son) this.sifirla(); }   // gönderenin saati düzelmiş: ileri damgalı kalanlar atılır
    if (son && z - son.z < 0.5) return false; if (this.koptu && z > this.kopAn) this.koptu = false;
    // hiç ileri götürmeden gösterebilmek için gereken gecikme: yeni paket geldiğinde eldeki en yeni durumun yaşı. Titreme artınca çabuk, azalınca yavaş uyulur.
    // Üst sınır yolun kendi süresinin (taban) üstüne en çok EN_COK bekletir: yol uzunken daha azı hep ileri götürmek, yani titremek olurdu. Donup açılan hatta (sapma büyük) daha çok pay bırakılır
    if (son && z - son.z < 300 && !this.saatBozuk) { const y = sinir(yas, 0, 300); this.taban += (y - this.taban) * (y < this.taban ? 0.05 : 0.02); const g = sinir(T - son.z, 0, 500), k = g > this.ort ? 0.08 : 0.05; this.ort += (g - this.ort) * k; this.sap += (Math.abs(g - this.ort) - this.sap) * k; const h = sinir(this.ort + 0.8 * this.sap + 1.2 * Math.max(0, this.sap - 30), EN_AZ, this.taban + EN_COK); if (Math.abs(h - this.hedef) > 4) this.hedef = h; }
    const t = T - this.gec, varmi = this.basladi; if (varmi) { this._ilerle(T); this._yol(t, HA); }
    d.push({ z, bekliyor: o.bekliyor, jet: o.jet, yaya: o.yaya, hx: dur ? 0 : o.jet.hx, hy: dur ? 0 : o.jet.hy, hz: dur ? 0 : o.jet.hz, w: new Float64Array(3), k: 1, jSic: false, ySic: false, jDevre: this.jDevre, yDevre: this.yDevre }); if (son) this._bagla(son, d[d.length - 1]); if (d.length > 40) d.shift(); if (!varmi) return true;
    this._yol(t, HB); this._yumusat(); return true;
  }
  /** Sunucu saati kestirimi T iken f kadar düzeldi */
  kaydir(T, f) { this.gAn += f; for (const F of [this.yer, this.don, this.yay]) F.kaydir(f / 1000); if (!this.basladi || !this.d.length) return; this._yol(T - this.gec, HA); this._yol(T + f - this.gec, HB); this._yumusat(); }
  /** Yol HA'dan HB'ye değişti: gösterilen yer yerinde kalır, aradaki fark yumuşakça kapanır */
  _yumusat() {
    const Y = this.yer, D = this.don; let u = 0, w = 0, e = 0; for (let k = 0; k < 3; k++) { const p = HA.p[k] - HB.p[k], v = HA.v[k] - HB.v[k]; Y.p[k] += p; Y.v[k] += v; u += p * p; w += v * v; e += Y.p[k] ** 2; }
    if (HA.a.jDevre !== HB.a.jDevre || Math.sqrt(e) > SICRAMA + 0.3 * Math.hypot(HB.v[0], HB.v[1], HB.v[2])) this._duz(); else if (u + w > 1e-9) { Y.yenile(0.14 + 0.05 * Math.sqrt(u) + 0.015 * Math.sqrt(w)); dondur(D.p[0], D.p[1], D.p[2], HA.q, HA.q); aradaki(HB.q, HA.q, D.p); D.yenile(0.2); }
    if (!HA.yaya || !HB.yaya || HA.a.yDevre !== HB.a.yDevre) this._yayaDuz(); else { const A = this.yay, V = suruyor(HB.a.yaya) ? Math.hypot(HB.yv[0], HB.yv[2]) : -1; let n = 0; for (let k = 0; k < 4; k++) { const p = k === 3 ? sar(HA.y[k] - HB.y[k]) : HA.y[k] - HB.y[k], v = HA.yv[k] - HB.yv[k]; A.p[k] += p; A.v[k] += v; n += p * p + v * v; } if (V >= 0 && Math.hypot(A.p[0], A.p[2]) > ARABA_SICRAMA + 0.3 * V) this._yayaDuz(); else if (n > 1e-9) A.yenile(0.2); }
  }
  /** Yeni durumun (b) bir öncekiyle (a) ilişkisi: ışınlanma, dönüş hızı, kare atlayan göndericide hız payı */
  _bagla(a, b) {
    const dt = (b.z - a.z) / 1000, A = a.jet, B = b.jet, x = B.x - A.x, y = B.y - A.y, z = B.z - A.z, ox = (a.hx + b.hx) / 2 * dt, oy = (a.hy + b.hy) / 2 * dt, oz = (a.hz + b.hz) / 2 * dt, L = Math.hypot(ox, oy, oz);
    b.jSic = Math.hypot(x - ox, y - oy, z - oz) > SICRAMA + L * Math.max(0, dt - 0.25) || A.kaza && !B.kaza; b.jDevre = a.jDevre + (b.jSic ? 1 : 0);
    let k = L > 1 && !b.jSic ? sinir(Math.hypot(x, y, z) / L, 0.2, 1.3) : 1; if (Math.abs(k - 1) < 0.04) k = 1; b.k = L > 1 ? a.k + (k - a.k) * 0.35 : 1; if (Math.abs(b.k - 1) < 0.004) b.k = 1;
    aradaki(A.q, B.q, b.w); for (let j = 0; j < 3; j++) b.w[j] = dt < 0.3 && !b.jSic ? b.w[j] / dt : 0;
    b.ySic = !a.yaya || !b.yaya || a.yaya.binek?.tur !== b.yaya.binek?.tur || Math.hypot(b.yaya.x - a.yaya.x, b.yaya.y - a.yaya.y, b.yaya.z - a.yaya.z) > YAYA_SICRAMA + (a.yaya.binek ? 50 : 7) * Math.max(0, dt - (a.yaya.binek ? 0.1 : 0.25)); b.yDevre = a.yDevre + (b.ySic ? 1 : 0);
  }
  /** t anındaki yer, hız ve dönüş */
  _yol(t, H) {
    const d = this.d; let i = d.length - 1; while (i > 0 && d[i].z > t) i--; const a = d[i], b = d[i + 1] || null, once = d[i - 1], A = a.jet; H.a = a; H.b = null; H.u = 0; H.kis = 1;
    const s = Math.max(0, t - a.z) / 1000, duz = suruyor(a.yaya) ? ARABA_DUZ : DUZ, asim = s - duz, kis = asim > 0 ? Math.exp(-asim / KUYRUK) : 1, e = asim > 0 ? duz + KUYRUK * (1 - kis) : s; H.an = a.z + e * 1000;
    if (b && !b.jSic) {
      const B = b.jet, T = (b.z - a.z) / 1000, u = sinir((t - a.z) / (b.z - a.z), 0, 1), u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = (u3 - 2 * u2 + u) * T * a.k, h2 = 3 * u2 - 2 * u3, h3 = (u3 - u2) * T * b.k, g0 = (6 * u2 - 6 * u) / T, g1 = (3 * u2 - 4 * u + 1) * a.k, g3 = (3 * u2 - 2 * u) * b.k; H.b = b; H.u = u; H.an = t;
      H.p[0] = h0 * A.x + h1 * a.hx + h2 * B.x + h3 * b.hx; H.p[1] = h0 * A.y + h1 * a.hy + h2 * B.y + h3 * b.hy; H.p[2] = h0 * A.z + h1 * a.hz + h2 * B.z + h3 * b.hz;
      H.v[0] = g0 * (A.x - B.x) + g1 * a.hx + g3 * b.hx; H.v[1] = g0 * (A.y - B.y) + g1 * a.hy + g3 * b.hy; H.v[2] = g0 * (A.z - B.z) + g1 * a.hz + g3 * b.hz; aradaki(A.q, B.q, H.w); dondur(H.w[0] * u, H.w[1] * u, H.w[2] * u, A.q, H.q);
    } else {
      // paket gecikti: son hız ve ivmeyle kısa bir süre ileri
      const T = once && !a.jSic ? (a.z - once.z) / 1000 : 0, iv = T > 0.01 && T < 0.3 ? 1 / T : 0; let x = (a.hx - (once?.hx || 0)) * iv, y = (a.hy - (once?.hy || 0)) * iv, z = (a.hz - (once?.hz || 0)) * iv; const g = Math.hypot(x, y, z); if (g > 90) { x *= 90 / g; y *= 90 / g; z *= 90 / g; } if (!a.hx && !a.hy && !a.hz) x = y = z = 0;
      const k = a.k, e2 = e * e / 2; H.p[0] = A.x + (a.hx * e + x * e2) * k; H.p[1] = A.y + (a.hy * e + y * e2) * k; H.p[2] = A.z + (a.hz * e + z * e2) * k; H.v[0] = (a.hx + x * e) * kis * k; H.v[1] = (a.hy + y * e) * kis * k; H.v[2] = (a.hz + z * e) * kis * k; if (s < 0.5) H.kis = kis;
      const r = 0.15 * (1 - Math.exp(-e / 0.15)); dondur(a.w[0] * r, a.w[1] * r, a.w[2] * r, A.q, H.q);
    }
    const P = a.yaya; H.yaya = !!P; if (!P) return;
    if (b && b.yaya && !b.ySic) {
      const R = b.yaya, T = (b.z - a.z) / 1000, u = sinir((t - a.z) / (b.z - a.z), 0, 1), u2 = u * u, u3 = u2 * u, o = once && !a.ySic && a.z - once.z < 300 ? once.yaya : null, c = d[i + 2], n = c && !c.ySic && c.z - b.z < 300 ? c.yaya : null, To = o ? (b.z - once.z) / 1000 : 1, Tn = n ? (c.z - a.z) / 1000 : 1;
      for (let j = 0; j < 4; j++) { const p0 = al(P, j), D = j === 3 ? sar(R.bas - p0) : al(R, j) - p0, m0 = o ? (D + (j === 3 ? sar(p0 - o.bas) : p0 - al(o, j))) / To : D / T, m1 = n ? (D + (j === 3 ? sar(n.bas - R.bas) : al(n, j) - al(R, j))) / Tn : D / T; H.y[j] = p0 + (3 * u2 - 2 * u3) * D + (u3 - 2 * u2 + u) * T * m0 + (u3 - u2) * T * m1; H.yv[j] = (6 * u - 6 * u2) * D / T + (3 * u2 - 4 * u + 1) * m0 + (3 * u2 - 2 * u) * m1; }
      H.b = b; H.u = u; H.an = Math.max(H.an, t);
    } else if (suruyor(P)) this._surus(a, once, e, kis, H); else { const o = once && !a.ySic && a.z - once.z < 300 && !a.bekliyor ? once.yaya : null, T = o ? (a.z - once.z) / 1000 : 1; for (let j = 0; j < 4; j++) { const p = al(P, j), v = !o || j === 1 && P.yerde && !P.binek ? 0 : (j === 3 ? sar(p - o.bas) * 0.5 : p - al(o, j)) / T; H.y[j] = p + v * e; H.yv[j] = v * kis; } }
  }
  /** Arabanın paketi gecikti: son hızı ve ivmesiyle, direksiyonun çizdirdiği yayda ileri. Fren yapan durur, geri kaçmaz */
  _surus(a, once, e, kis, H) {
    const P = a.yaya, v = a.bekliyor ? 0 : P.binek.hiz, O = once && !a.ySic && a.z - once.z < 300 && !a.bekliyor ? once.yaya : null; let iv = 0, egri = 0, yan = 0, dik = 0;
    if (O) { const T = (a.z - once.z) / 1000, w = sar(P.bas - O.bas), b = P.bas - w / 2, vo = (v + O.binek.hiz) / 2; iv = sinir((v - O.binek.hiz) / T, -12, 12); if (Math.abs(vo) > 1) egri = sinir(w / T / vo, -0.3, 0.3); yan = ((P.x - O.x) * Math.cos(b) + (P.z - O.z) * Math.sin(b)) / T; dik = (P.y - O.y) / T; }
    const dur = v * iv < 0 && -v / iv < e, t = dur ? -v / iv : e, S = v * t + iv * t * t / 2, y = egri * S / 2, kiris = Math.abs(y) < 1e-4 ? S : S * Math.sin(y) / y, b = P.bas + y, c = P.bas + 2 * y, V = dur ? 0 : (v + iv * t) * kis, Y = dur ? 0 : yan * kis;
    H.y[0] = P.x + Math.sin(b) * kiris + Math.cos(b) * yan * t; H.y[1] = P.y + dik * t; H.y[2] = P.z - Math.cos(b) * kiris + Math.sin(b) * yan * t; H.y[3] = c; H.yv[0] = Math.sin(c) * V + Math.cos(c) * Y; H.yv[1] = dur ? 0 : dik * kis; H.yv[2] = Math.sin(c) * Y - Math.cos(c) * V; H.yv[3] = egri * V; H.hiz = V;
  }
  _ilerle(T) { const t = T / 1000; this.yer.ilerle(t); this.don.ilerle(t); this.yay.ilerle(t); }

  /** Çizilecek durum; henüz gösterilecek veri yoksa null */
  oku(T) {
    const d = this.d, c = this.cikti, j = c.jet; if (!d.length) return null;
    if (!this.basladi) { this.gec = this.hedef; if (T - this.gec < d[0].z) return null; this.basladi = true; this.gAn = T; this.jDevre = d[0].jDevre; this.yDevre = d[0].yDevre; }
    const g = sinir(T - this.gAn, 0, 100); if (g > 0) { this.gAn = T; this.gecHiz += (sinir((this.hedef - this.gec) / 600, -AKIS, AKIS) - this.gecHiz) * Math.min(1, g / 200); this.gec += this.gecHiz * g; }
    const t = T - this.gec, H = HA, E = this.yer, R3 = this.don.p, G = this.yay; this._ilerle(T); this._yol(t, H); const a = H.a, b = H.b, A = a.jet, B = b ? b.jet : A, u = H.u;
    if (a.jDevre !== this.jDevre) { this.jDevre = a.jDevre; this._duz(); } if (a.yDevre !== this.yDevre) { this.yDevre = a.yDevre; this._yayaDuz(); }
    c.bekliyor = a.bekliyor || this.koptu || T - d[d.length - 1].z > SESSIZ; j.x = H.p[0] + E.p[0]; j.y = H.p[1] + E.p[1]; j.z = H.p[2] + E.p[2]; j.hx = H.v[0] / H.kis; j.hy = H.v[1] / H.kis; j.hz = H.v[2] / H.kis;   // hız gösterilen anınkidir: çarpışma yas kadar ileri götürürken görüntünün yavaşlaması karışmaz
    dondur(R3[0], R3[1], R3[2], H.q, j.q);
    j.devir = A.devir + (B.devir - A.devir) * u; j.ay = A.ay + (B.ay - A.ay) * u; j.takim = A.takim + (B.takim - A.takim) * u; j.duman = A.duman; j.yerde = A.yerde; j.askida = A.askida; j.kaza = A.kaza; j.ucak = A.ucak || 0;
    if (H.yaya) { const y = c.yaya = this.yaya, P = a.yaya, R = b?.yaya || P; y.x = H.y[0] + G.p[0]; y.y = H.y[1] + G.p[1]; y.z = H.y[2] + G.p[2]; y.bas = sar(H.y[3] + G.p[3]); y.hx = H.yv[0] + G.v[0]; y.hy = H.yv[1] + G.v[1]; y.hz = H.yv[2] + G.v[2]; y.egim = P.egim + (R.egim - P.egim) * u; y.surat = P.surat + (R.surat - P.surat) * u; y.kos = P.kos; y.yerde = P.yerde; y.binek = P.binek ? binekAra(P.binek, R.binek, u, this.binek) : null; if (suruyor(P) && (!b?.yaya || b.ySic)) { y.binek.hiz = H.hiz; y.surat = Math.abs(H.hiz); } } else c.yaya = null;
    // duran oyuncu seyrek yollar: verisi eski sayılmaz
    const durgun = !b && T - a.z < SEYREK * 3 && Math.abs(a.hx) + Math.abs(a.hy) + Math.abs(a.hz) < 0.1 && !(a.yaya?.surat > 0.1); c.yas = durgun ? this.gec : T - H.an;
    while (d.length > 3 && d[2].z < t) d.shift(); return c;
  }
}
/** İki durum arasındaki binek: sayılar ara değerlenir, tür ya da tramvay bölümü değiştiyse öncekinde kalır */
function binekAra(a, b, u, s) {
  for (const k in s) if (!(k in a)) delete s[k]; Object.assign(s, a); if (!b || b.tur !== a.tur) return s;
  if (a.tur === 'tram' || a.tur === 'otobus') { if (a.no === b.no && a.bol === b.bol) { s.lx += (b.lx - a.lx) * u; s.lz += (b.lz - a.lz) * u; } } else if (a.tur === 'araba') for (const k of ARABA_ARA) s[k] += (b[k] - a[k]) * u; return s;
}
const ARABA_ARA = ['egim', 'yatis', 'hiz', 'direksiyon', 'kayma', 'devir'];
const suruyor = y => y?.binek?.tur === 'araba';
const al = (y, j) => j === 0 ? y.x : j === 1 ? y.y : j === 2 ? y.z : y.bas;

const bosDurum = () => ({ z: 0, bekliyor: false, jet: { x: 0, y: 0, z: 0, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ucak: 0 }, yaya: null });
function kopyala(d, s, yaya) {
  const j = d.jet, k = s.jet; s.bekliyor = !!d.bekliyor; k.x = j.x; k.y = j.y; k.z = j.z; for (let i = 0; i < 4; i++) k.q[i] = j.q[i]; k.devir = j.devir; k.ay = j.ay; k.takim = j.takim; k.duman = !!j.duman; k.yerde = !!j.yerde; k.askida = !!j.askida; k.kaza = !!j.kaza; k.ucak = j.ucak | 0;
  const dur = s.bekliyor || k.kaza; k.hx = dur ? 0 : j.hx; k.hy = dur ? 0 : j.hy; k.hz = dur ? 0 : j.hz;                                   // duran oyun hız bildirmez, yoksa ötekilerde titrer
  if (d.yaya) { const y = d.yaya; s.yaya = yaya; yaya.x = y.x; yaya.y = y.y; yaya.z = y.z; yaya.bas = y.bas; yaya.egim = y.egim || 0; yaya.surat = dur ? 0 : y.surat || 0; yaya.kos = !!y.kos; yaya.yerde = !!y.yerde; const b = y.binek; if (b) { const h = yaya.binekYeri ||= {}; for (const k in h) if (!(k in b)) delete h[k]; const r1 = h.r1, r2 = h.r2; Object.assign(h, b); if (b.tur === 'araba') { h.r1 = renkAl(b.r1, r1); h.r2 = renkAl(b.r2, r2); if (dur) h.hiz = h.kayma = 0; } yaya.binek = h; } else yaya.binek = null; } else s.yaya = null;
}
/** Araç rengini kendi dizisine kopyalar: oyun aynı diziyi yerinde değiştirse de fark görülür */
const renkAl = (k, h) => { h ||= [0, 0, 0]; for (let i = 0; i < 3; i++) h[i] = k?.[i] ?? 0; return h; }, renkFark = (a, b) => a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2];
function degisti(a, b) {
  const j = a.jet, k = b.jet; if (a.bekliyor !== b.bekliyor || !a.yaya !== !b.yaya || j.duman !== k.duman || j.yerde !== k.yerde || j.askida !== k.askida || j.kaza !== k.kaza || j.ucak !== k.ucak) return true;
  if (fark(j.x, k.x, 0.01) || fark(j.y, k.y, 0.01) || fark(j.z, k.z, 0.01) || fark(j.hx, k.hx, 0.05) || fark(j.hy, k.hy, 0.05) || fark(j.hz, k.hz, 0.05) || fark(j.devir, k.devir, 0.01) || fark(j.ay, k.ay, 0.01) || fark(j.takim, k.takim, 0.01)) return true;
  for (let i = 0; i < 4; i++) if (fark(j.q[i], k.q[i], 0.0008)) return true;
  const y = a.yaya, w = b.yaya; return !!y && (fark(y.x, w.x, 0.01) || fark(y.y, w.y, 0.01) || fark(y.z, w.z, 0.01) || fark(y.bas, w.bas, 0.01) || fark(y.egim, w.egim, 0.02) || fark(y.surat, w.surat, 0.05) || y.kos !== w.kos || y.yerde !== w.yerde || binekDegisti(y.binek, w.binek));
}
function binekDegisti(a, b) {
  if (!a !== !b) return true; if (!a) return false; if (a.tur !== b.tur) return true; if (a.tur === 'tram' || a.tur === 'otobus') return a.no !== b.no || a.bol !== b.bol || fark(a.lx, b.lx, 0.01) || fark(a.lz, b.lz, 0.01); if (a.tur === 'yolcu') return a.no !== b.no || a.koltuk !== b.koltuk || a.arac !== b.arac;
  return a.b !== b.b || a.fren !== b.fren || a.far !== b.far || a.geri !== b.geri || a.el !== b.el || a.taksi !== b.taksi || fark(a.egim, b.egim, 0.002) || fark(a.yatis, b.yatis, 0.002) || fark(a.hiz, b.hiz, 0.05) || fark(a.direksiyon, b.direksiyon, 0.02) || fark(a.kayma, b.kayma, 0.05) || fark(a.devir, b.devir, 0.03) || renkFark(a.r1, b.r1) || renkFark(a.r2, b.r2);
}

export class OdaAg {
  /** Dogrudan: OdaDogrudan sınıfı; verilmezse oda-dogrudan.js denenir, yoksa ya da null ise yalnız sunucu yolu. simdi, zamanla, birak: testte sahte saat için. an alan işlevlere karenin zamanı (requestAnimationFrame) verilirse hareket daha pürüzsüz olur */
  constructor({ adres, WS = globalThis.WebSocket, simdi = () => performance.now(), zamanla = (f, ms) => setTimeout(f, ms), birak = z => clearTimeout(z), Dogrudan } = {}) {
    Object.assign(this, { adres, WS, simdi, zamanla, birak }); this._Dog = Dogrudan; this._dog = null; this._isaretler = []; this._stun = null; this._sunucuGec = 0; this.durum = 'kapali'; this.kod = null; this.no = 0; this.kurucu = this.ortak = false; this.dunya = null; this.oyuncular = new Map(); this.liste = [];
    this._uzak = new Map(); this._dinleyen = new Map(); this._ws = null; this._bekleyen = null; this._anahtar = null; this._kimlik = null; this._dongu = this._yeniden = null; this._dene = this._kopukAn = 0;
    this._fark = this._farkH = 0; this._sAn = 0; this._sonAn = -1e9; this._baslaAn = 0; this._ornek = []; this._enIyiG = Infinity; this._kalan = this._dunyaZ = null; this._dunyaAn = this._dunyaSec = -1e9; this._dunyaKop = false; this._pingAn = this._pingBek = 0; this._sira = this._cagri = this._gitti = 0; this._sakin = 0; this._var = false; this._yeni = bosDurum(); this._yeniYaya = { ...bosYaya }; this._eski = bosDurum(); this._eskiYaya = { ...bosYaya };
  }
  /** Aynı yere dönmek için gereken: { kod, anahtar }, odada değilken null. Anahtar her bağlanışta yenilenir */
  get kimlik() { return this.kod && this._anahtar ? { kod: this.kod, anahtar: this._anahtar, ...(this.ortak ? { ortak: true } : null) } : null; }
  on(ad, f) { const l = this._dinleyen.get(ad) || []; l.push(f); this._dinleyen.set(ad, l); return () => { const i = l.indexOf(f); if (i >= 0) l.splice(i, 1); }; }
  _bildir(ad, veri) { for (const f of [...this._dinleyen.get(ad) || []]) try { f(veri); } catch (h) { console.error(h); } }
  _durumYap(durum, metin = '') { if (this.durum === durum) return; this.durum = durum; this._bildir('durum', { durum, metin }); }

  // ---- bağlantı ----
  kur({ ad, renk, dunya } = {}) { return this._gir({ t: 'kur', surum: SURUM, ad, renk, dunya }); }
  /** Ortak şehir: sunucu yeri olan bir şehre koyar */
  sehir({ ad, renk } = {}) { return this._gir({ t: 'sehir', surum: SURUM, ad, renk }); }
  /** anahtar: önceki `kimlik`ten; sunucu tanırsa aynı numarayla dönülür, tanımazsa yeni oyuncu olunur */
  gir(kod, { ad, renk, anahtar } = {}) { anahtar ||= this._kalan?.kod === kod ? this._kalan.anahtar : undefined; this._kalan = null; return this._gir({ t: 'gir', surum: SURUM, kod, ad, renk, ...(anahtar ? { anahtar } : null) }); }
  async _gir(istek) {
    this.cik(); this._kimlik = { ad: istek.ad, renk: istek.renk }; this._durumYap('baglaniyor');
    const s = this._ac(istek, YANIT); try { await s.soz; return { kod: this.kod, no: this.no }; } catch (h) { if (this._son === s) { this._kapat(); this._durumYap('kapali', h.message); } throw h; }
  }
  cik() { if (this.durum === 'kopuk') this._kalan = this.kimlik;   /* çıktığı sunucuya ulaşmadı: aynı odaya girerse kendi yerine döner */ if (this._ws && this.durum === 'bagli') this._json({ t: 'cik' }); this._bekleyen?.(hataYap(METIN.vazgec, 'vazgec')); this._kapat(); this._durumYap('kapali'); }
  /** Soketi açar, isteği yollar, 'oda' gelince çözülür */
  _ac(istek, sure) {
    const s = this._son = {}; s.soz = new Promise((tamam, red) => {
      let ws, bitti = false, z = null; const son = h => { if (bitti) return; bitti = true; this.birak(z); if (this._bekleyen === son) this._bekleyen = null; if (h) { if (this._ws === ws) this._ws = null; sus(ws); red(h); } else tamam(); };
      this._bekleyen = son; if (!this.WS) return son(hataYap(METIN.ag, 'ag')); try { ws = new this.WS(this.adres); } catch { return son(hataYap(METIN.ag, 'ag')); }
      this._ws = ws; ws.binaryType = 'arraybuffer'; z = this.zamanla(() => son(hataYap(METIN.zaman, 'zaman')), sure); let an = this.simdi();
      ws.onopen = () => { if (this._ws !== ws) return; an = this.simdi(); ws.send(JSON.stringify(istek)); };
      ws.onmessage = e => {
        if (this._ws !== ws) return; if (bitti) return this._ileti(e.data); const m = coz(e.data); if (m?.t === 'hata') son(hataYap(String(m.metin || METIN.ag), m.kod)); else if (m?.t === 'oda') { this._odaAl(m, an); son(); }
      };
      ws.onerror = () => { if (!bitti) son(hataYap(METIN.ag, 'ag')); };
      ws.onclose = e => { if (!bitti) son(hataYap(METIN.ag, 'ag')); else if (this._ws === ws) { if (e?.code === 4000) this._bitir(METIN.bitti); else this._koptu(); } };
    }); return s;
  }
  _odaAl(m, an) {
    const t = this.simdi(), f = m.zaman - (an + t) / 2, ilk = this.kod !== m.kod; if (ilk || this.no !== m.no) this._dogKapat(); this._stun = m.stun || null; this._ornek.length = 0; if (ilk) this._enIyiG = Infinity; if (ilk || Math.abs(f - this._fark) > 1000) { this._fark = f; this._baslaAn = t; for (const u of this._uzak.values()) u.sifirla(); } if (ilk || Math.abs(f - this._farkH) > (t - an) / 2 + 15) this._farkH = f; this._sAn = t; this._pingBek = 0;
    this.kod = m.kod; this.no = m.no; this._anahtar = m.anahtar; const kurucuydu = !ilk && this.kurucu; this.kurucu = m.kurucu === m.no; this.ortak = !!m.ortak; this._baska = false; this._sakin = 0; this._sira = 0; const eski = this.dunya; this.dunya = m.dunya;
    const kalan = new Set(); for (const o of m.oyuncular || []) if (o.no !== m.no) { kalan.add(o.no); this._geldi(o, ilk); } for (const no of [...this.oyuncular.keys()]) if (!kalan.has(no)) this._gittiAl(no);
    this._durumYap('bagli', ilk ? '' : 'Yeniden bağlandın'); if (kurucuydu && this.kurucu && eski && (this._dunyaKop || t - this._dunyaSec < 20000) && JSON.stringify(eski) !== JSON.stringify(m.dunya)) this.dunyaYolla(eski); this._dunyaKop = false;   // bağ kopukken değiştirdiği saat ve hava
    if (!this.kurucu && (ilk || JSON.stringify(eski) !== JSON.stringify(m.dunya))) this._bildir('dunya', m.dunya); if (!this._ws) return; this._ping(t); this._dongule(); if (this._dog) for (const no of this.oyuncular.keys()) this._dog.oyuncu(no, this.no < no); else this._dogAc();   // dönüşte açık kanal sürer, kapalı olan hemen denenir
  }
  _koptu() { if (this._ws) { const w = this._ws; this._ws = null; sus(w); } this._kopukAn = this.simdi(); this._dene = 0; this._durumYap('kopuk', METIN.kopuk); if (this.durum === 'kopuk') this._sirala(); }
  _sirala() {
    const g = Math.min(4000, 300 * 2 ** this._dene++) * (0.85 + Math.random() * 0.3); if (this.simdi() + g - this._kopukAn > SAKLA) return this._bitir(METIN.bitti);
    this._yeniden = this.zamanla(() => { this._ac(this._baska ? { t: 'sehir', surum: SURUM, ...this._kimlik } : { t: 'gir', surum: SURUM, kod: this.kod, ...this._kimlik, anahtar: this._anahtar }, 5000).soz.catch(h => { if (this.durum !== 'kopuk' || h.kod === 'vazgec') return; if (this.ortak && !this._baska && (h.kod === 'yok' || h.kod === 'dolu')) { this._baska = true; return this._sirala(); }   /* sunucu yenilendi: şehir gitti, oyuncu yenisine geçer */ ['yok', 'dolu', 'surum', 'istek'].includes(h.kod) ? this._bitir(h.message) : this._sirala(); }); }, g);
  }
  _bitir(metin) { this._kapat(); this._durumYap('kapali', metin); }
  _kapat() { const w = this._ws; this._ws = null; if (w) sus(w); this._dogKapat(); this.birak(this._dongu); this.birak(this._yeniden); this.birak(this._dunyaZ); this._dongu = this._yeniden = this._dunyaZ = null; this.oyuncular.clear(); this._uzak.clear(); this.liste.length = 0; this.kod = this._anahtar = this.dunya = null; this.no = 0; this.kurucu = this.ortak = this._baska = false; this._sunucuGec = 0; this._var = false; }
  _json(o) { if (this._ws?.readyState !== 1) return false; try { this._ws.send(JSON.stringify(o)); return true; } catch { return false; } }
  /** Kariyer profilini sunucuya tanıtır (kariyer.js); null: profilim yok, yalnız ötekilerin kartlarını ver */
  kariyerYolla(jeton) { return this._json({ t: 'kariyer', jeton }); }
  olayYolla(ad, veri, kime) { return this._json(kime == null ? { t: 'olay', ad, veri } : { t: 'olay', ad, kime, veri }); }
  dunyaYolla({ saat, hava }) { if (!this.kurucu) return; this.dunya = { saat, hava }; this._dunyaSec = this.simdi(); if (this.durum !== 'bagli') this._dunyaKop = true; if (this._dunyaZ) return; const yolla = () => { this._dunyaZ = null; this._dunyaAn = this.simdi(); if (this.kurucu && this.dunya) this._json({ t: 'dunya', ...this.dunya }); }; if (this.simdi() - this._dunyaAn >= 120) yolla(); else this._dunyaZ = this.zamanla(yolla, 120); }   // güneş sürüklenirken saniyede yüzlerce ileti olmasın, sonuncusu hep gitsin

  // ---- doğrudan yol ----
  /** Odadayken kanalları kurar. Modül yüklenene kadar gelen işaretler bekletilir */
  _dogAc() {
    if (this._dog || this._Dog === null || !this.no) return; if (this._Dog === undefined) { this._yukle ||= import('./oda-dogrudan.js').then(m => m.OdaDogrudan || null, () => null).then(D => { this._Dog = D; this._dogAc(); }); return; }
    try { this._dog = new this._Dog({ isaret: (kime, veri) => this._json({ t: 'isaret', kime, veri }), durumGeldi: (no, tampon) => this._dogrudanGeldi(no, tampon), buz: () => this._buz(), simdi: this.simdi, zamanla: this.zamanla, birak: this.birak }); for (const no of this.oyuncular.keys()) this._dog.oyuncu(no, this.no < no); for (const [kim, veri] of this._isaretler.splice(0)) this._dog.isaretGeldi(kim, veri); } catch (h) { console.warn('Doğrudan yol:', h); this._Dog = null; this._dogKapat(); }
  }
  _dogKapat() { const g = this._dog; this._dog = null; this._isaretler.length = 0; try { g?.kapat(); } catch { /* zaten kapalı */ } }
  /** Adres bulma yalnız kendi sunucumuzdan sorulur */
  _buz() { if (!this._stun) return []; try { return [{ urls: `stun:${new URL(this.adres).hostname}:${this._stun}` }]; } catch { return []; } }
  _dogrudanGeldi(no, tampon) { const u = this._uzak.get(no); if (!u) return; const v = ArrayBuffer.isView(tampon) ? new DataView(tampon.buffer, tampon.byteOffset, tampon.byteLength) : tampon instanceof ArrayBuffer ? new DataView(tampon) : null; if (!v || durumBoyu(v) !== v.byteLength || !v.byteLength) return; const an = this._simdi(); this._durumAl(no, durumOku(v).d, an); this._is(an); }
  _durumAl(no, d, an) { const u = this._uzak.get(no); if (!u || no === this.no) return; u.ekle(d, this.saat(an)); if (u.saatBozuk && an - this._pingAn > 300) this._ping(an); }   // iki saat tutmuyor: bizimki mi diye hemen ölçülür
  /** Bu oyuncunun durumu hangi yoldan geliyor: 'dogrudan' | 'sunucu' */
  yol(no) { return this._dog?.acik(no) ? 'dogrudan' : 'sunucu'; }
  gecikmesi(no) { const g = this._dog?.acik(no) ? this._dog.gecikme(no) : null; return g == null ? this._sunucuGec : Math.round(g); }
  /** Gidiş dönüş süresi (ms): doğrudan yol açıksa onunki. Birden çok oyuncuda en yavaşı */
  get gecikme() { let en = -1; for (const no of this.oyuncular.keys()) en = Math.max(en, this.gecikmesi(no)); return en < 0 ? this._sunucuGec : en; }

  // ---- gelen iletiler ----
  _geldi(o, sessiz) { const u = this._uzak.get(o.no), yeni = { no: o.no, ad: o.ad, renk: o.renk }; this.oyuncular.set(o.no, yeni); if (u) { u.cikti.ad = o.ad; u.cikti.renk = o.renk; this._dog?.oyuncu(o.no, this.no < o.no); return; } this._uzak.set(o.no, new Uzak(yeni)); this._dog?.oyuncu(o.no, this.no < o.no); if (!sessiz) this._bildir('geldi', { oyuncu: yeni }); }
  _gittiAl(no) { const oyuncu = this.oyuncular.get(no); this.oyuncular.delete(no); this._uzak.delete(no); this._dog?.gitti(no); if (oyuncu) this._bildir('gitti', { oyuncu }); }
  _ileti(veri) {
    const an = this._simdi(); if (typeof veri !== 'string') { let l = null; try { l = paketOku(veri); } catch { /* bozuk paket */ } if (l) for (const { no, d } of l) this._durumAl(no, d, an); this._is(an); return; }
    const m = coz(veri); switch (m?.t) {
      case 'pong': this._pong(m, an); break;
      case 'geldi': if (m.oyuncu && m.oyuncu.no !== this.no) this._geldi(m.oyuncu, m.dondu === true); break;   // dondu: aynı oyuncu geri geldi
      case 'bekle': { const u = this._uzak.get(m.no); if (u) { u.koptu = true; u.kopAn = this.saat(an); } break; }     // bağı koptu: yeni durumu gelene kadar soluk bekler
      case 'gitti': this._gittiAl(m.no); break;
      case 'kurucu': this.kurucu = m.no === this.no; break;
      case 'dunya': this.dunya = { saat: m.saat, hava: m.hava }; this._bildir('dunya', this.dunya); break;
      case 'isaret': if (this._dog) this._dog.isaretGeldi(m.kim, m.veri); else if (this._Dog !== null && this._isaretler.length < 100) this._isaretler.push([m.kim, m.veri]); break;
      case 'kariyer': this._bildir('kariyer', m); break;
      case 'olay': this._bildir('olay', { kim: m.kim, ad: m.ad, veri: m.veri }); break;
    } if (this._ws) this._is(an);
  }

  // ---- saat ----
  /** Kestirilen sunucu saati (ms). Düzeltme yavaş yapılır: kimsenin hareketi sıçramaz */
  saat(an = this.simdi()) { const g = an - this._sAn; if (g > 0) { this._sAn = an; const f = this._farkH - this._fark, atla = Math.abs(f) > 300 || an - this._baslaAn < 1500, h = Math.abs(f) > 40 ? 0.08 : 0.01; if (atla && Math.abs(f) > 15) for (const u of this._uzak.values()) u.kaydir(an + this._fark, f); this._fark += atla ? f : sinir(f * Math.min(1, g / 1500), -h * g, h * g); } return an + this._fark; }
  /** Şimdi. Cihazın saati geri giderse zamanlayıcılar baştan başlar, uykudan uyanınca saat hemen yeniden ölçülür */
  _simdi() {
    const t = this.simdi(), g = t - this._sonAn; this._sonAn = t; if (g < -50) { this._fark -= g; this._farkH -= g; this._ornek.length = 0; this._enIyiG = Infinity; this._sAn = this._cagri = this._gitti = this._sira = t; this._pingBek = 0; this._pingAn = -1e9; } else if (g > 1500) { if (this._pingBek) this._pingBek = Math.max(this._pingBek, t - OLU / 2); this._pingAn = -1e9; } return t;
  }
  _ping(an) { this._pingAn = an; if (!this._pingBek) this._pingBek = an; this._json({ t: 'ping', a: an }); }
  _pong(m, an) {
    this._pingBek = 0; const g = an - m.a; if (!(g >= 0 && g < 10000) || !Number.isFinite(m.z)) return; const l = this._ornek, f = m.z - (an + m.a) / 2; let iyi = null; for (const o of l) if (!iyi || o.g < iyi.g) iyi = o;
    if (iyi && Math.abs(f - iyi.f) > (g + iyi.g) / 2 + 15) { l.length = 0; this._baslaAn = an; this._enIyiG = Infinity; }   // yolun açıklayamadığı fark: cihazın saati atlamış, eski örnekler geçersiz
    l.push({ g, f }); if (l.length > 12) l.shift();
    const s = [...l].sort((a, b) => a.g - b.g).slice(0, 5).filter((o, i, h) => o.g <= h[0].g * 1.5 + 8); this._sunucuGec = Math.round(s[s.length >> 1].g); const g0 = s[0].g; this._enIyiG = Math.min(g0, this._enIyiG + 0.5); s.sort((a, b) => a.f - b.f);
    // hat sıkışık: ölçüm bir yana kayıktır. İyi hatta bulunan saat, yeni ölçümlerin sınırları içinde kaldıkça korunur
    let alt = -Infinity, ust = Infinity; if (g0 > this._enIyiG * 1.5 + 60) for (const o of l) { alt = Math.max(alt, o.f - o.g / 2); ust = Math.min(ust, o.f + o.g / 2); }
    if (alt > -Infinity && alt <= ust) this._farkH = sinir(this._farkH, alt, ust); else this._farkH = s.length & 1 ? s[s.length >> 1].f : (s[s.length / 2 - 1].f + s[s.length / 2].f) / 2; if (l.length < 6) this._ping(an);
  }
  _dongule() { this.birak(this._dongu); this._dongu = this.zamanla(() => { if (!this._icerde()) return; this._is(this._simdi()); if (this._icerde()) this._dongule(); }, 250); }
  _icerde() { return this.durum === 'bagli' || this.durum === 'kopuk'; }
  /** Kare çizilmese de (sekme gizli) sürmesi gerekenler: ping, ölü bağlantı denetimi, bekliyor durumu */
  _is(an) {
    if (!this._icerde()) return; if (this.durum === 'bagli') { if (this._pingBek && an - this._pingBek > OLU) return this._koptu(); if (an - this._pingAn > PING) this._ping(an); }
    if (this._var && an - this._cagri > 400 && an - this._gitti >= SEYREK - 20) { this._yeni.bekliyor = true; const j = this._yeni.jet, y = this._yeni.yaya; j.hx = j.hy = j.hz = 0; if (y) { y.surat = 0; if (suruyor(y)) y.binek.hiz = y.binek.kayma = 0; } this._gonder(an); }
  }

  // ---- durum yollama ve okuma ----
  /** Her karede çağrılır; saniyede HIZ kez, değişmeyen durum saniyede 2 kez, iki yoldan birden gider. Sunucuyla bağ koptuysa doğrudan yol sürer */
  yolla(d, an = this.simdi()) {
    const j = d.jet, y = d.yaya; this._cagri = this._simdi(); if (!Number.isFinite(j.x + j.y + j.z + j.hx + j.hy + j.hz + (y ? y.x + y.y + y.z + y.bas : 0))) return; kopyala(d, this._yeni, this._yeniYaya); this._var = true; if (!this._icerde() || an < this._sira - 5) return;
    if (this._sakin >= 3 && !degisti(this._yeni, this._eski) && an - this._gitti < SEYREK - 5) return; this._sira = Math.max(this._sira + ARA, an + ARA / 2); this._gonder(an);
  }
  _gonder(an) {
    const ws = this._ws, s = this._yeni, acik = this.durum === 'bagli' && ws?.readyState === 1 && !(ws.bufferedAmount > 2048); if (!acik && !this._dog) return; this._sakin = this._gitti && !degisti(s, this._eski) ? this._sakin + 1 : 0;
    kopyala(s, this._eski, this._eskiYaya); const j = s.jet, T = this.saat(an), z = Math.round(T), g = (z - T) / 1000; s.z = ((z % U32) + U32) % U32; j.x += j.hx * g; j.y += j.hy * g; j.z += j.hz * g;   // tam ms'ye yuvarlanan saatin payı yere eklenir
    const y = s.yaya, yol = suruyor(y) ? y.binek.hiz * g : 0; if (yol) { y.x += Math.sin(y.bas) * yol; y.z -= Math.cos(y.bas) * yol; } const t = durumYaz(s); if (yol) { y.x = this._eskiYaya.x; y.z = this._eskiYaya.z; } j.x = this._eski.jet.x; j.y = this._eski.jet.y; j.z = this._eski.jet.z; this._gitti = an; try { this._dog?.yolla(t); } catch { /* kanal kapanıyor */ } if (acik) try { ws.send(t); } catch { /* kapanıyor */ }
  }
  /** Öteki oyuncuların ara değerlenmiş durumu. pay: jetin gösterildiği yerin veriden sapması (yumuşatma), çarpışma hesabı bunu çıkarır. Dizi ve nesneler her karede yeniden kullanılır. yas: gösterilen anın şimdiden ne kadar geride olduğu (ms) */
  oku(an = this.simdi()) { const l = this.liste; l.length = 0; if (!this._icerde()) return l; const T = this.saat(an); for (const u of this._uzak.values()) { const c = u.oku(T); if (c) l.push(c); } return l; }
}
const bosYaya = { x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 0, kos: false, yerde: true };
const coz = v => { if (typeof v !== 'string') return null; try { return JSON.parse(v); } catch { return null; } };
function sus(ws) { if (!ws) return; ws.onopen = ws.onmessage = ws.onclose = null; ws.onerror = () => {}; try { ws.close(); } catch { /* zaten kapalı */ } }
