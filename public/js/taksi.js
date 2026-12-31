// Serbest ve online gezide arabayla yolcu taşıma: yol kenarında el eden kişinin yanında durulur, biner, gideceği yeri söyler; varınca ücret ve yıldız verir.
// Kimi yolcu tramvaya yetişmek ister: süre, o durağa gerçekten gelen tramvayın tarifesidir (tram-tarife.js). Yolcular temsilîdir, ücret oyun içindir.
// Taksi sınıfı kuralları yürütür ve sahne bilmez; kişileri TaksiYolcu çizer (meydandaki kalabalığın aynısı).
import { gelis, YON } from './tram-tarife.js'; import { kentKur } from './yolyuzey.js'; import { peronYeri } from './duraklar.js'; import { Rota } from './yol-bul.js';
const KISI = 4, GOR = 95, DUR = 7.5, VAR = 16, YAKIN = 90, UZAK = 560, BIRAK = 800, YURU = 1.5, KOS = 3.4, ACILIS = 40, KM = 32;
const kir = (v, a, b) => Math.min(b, Math.max(a, v)), sec = (l, r) => l[Math.floor(r() * l.length) % l.length];
const SOZ = {
  yer: ['Kolay gelsin. {0}, lütfen.', '{0} tarafına gidiyorum.', 'Beni {0} önünde bırakır mısın?', 'İyi ki durdun. {0} lütfen.'], acele: ['{0}, ama biraz acelem var.', 'Geç kaldım. {0}, hızlı gidelim.'], tram: ['{0} durağına yetişmem lazım. {1} tramvayı kaçmasın.', 'Tramvaya binecektim, uzakta kaldım. {0} durağına yetişelim.'],
  yol: ['Bugün yollar sakin.', 'Bu caddeyi severim, ağaçları güzel.', 'Akşama misafir var, çabuk dönmem lazım.', 'Çocukluğum bu sokaklarda geçti.', 'Radyoyu açabilirsin, bana uyar.', 'İyi kullanıyorsun, rahat geldik.'], carp: ['Aman, dikkat et!', 'Yavaş, önünü gör!', 'Kemerim iyi ki takılı.'], son: ['Eline sağlık.', 'Sağ ol, hayırlı işler.', 'Rahat bir yolculuktu, sağ ol.'], kotu: ['Geldik ama yüreğim ağzımda.', 'Bir daha biraz yavaş gidelim.'], gec: ['Geç kaldık, neyse.'], yetis: ['Tramvay kaçmadı, sağ ol!'], kacti: ['Tramvay gitti. Sonrakini beklerim.']
};
const doldur = (m, l) => m.replace(/\{(\d)\}/g, (_, i) => l[i]);
export const lira = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') + ' TL';
export const sureKisa = sn => { const s = Math.max(0, Math.ceil(sn)); return s < 60 ? `${s} sn` : `${Math.floor(s / 60)} dk ${s % 60} sn`; };

/** Yolcunun bekleyebileceği yerler: kent içindeki geniş yolların iki kenarı. cizgiler: sehir.js (x, yükseklik, z) */
export function kenarlar(cizgiler, kent, adim = 60) {
  const l = []; for (const c of cizgiler) { if (c.s < 1 || c.s > 3 || c.uzak) continue; const n = c.n; let kal = adim * 0.5; for (let i = 3; i < n.length; i += 3) { const dx = n[i] - n[i - 3], dz = n[i + 2] - n[i - 1], L = Math.hypot(dx, dz); if (L < 0.5) continue; while (kal < L) { const t = kal / L, x = n[i - 3] + dx * t, z = n[i - 1] + dz * t; kal += adim; if (n[i - 2] > 0.2 || n[i + 1] > 0.2 || !kent(x, z)) continue; for (const s of [-1, 1]) { const u = c.gen / 2 + 1.5; l.push({ x: x - dz / L * u * s, z: z + dx / L * u * s, yx: x - dz / L * (c.gen / 2 - 1.6) * s, yz: z + dx / L * (c.gen / 2 - 1.6) * s, a: Math.atan2(dz / L * s, -dx / L * s) }); } } kal -= L; } } return l;
}

export class Taksi {
  /** o: { yaya, tram (Tramvaylar), duraklar, yerler: [{ ad, isim, x, z, r }], cizgiler, bul (YolBul, istenirse), soyle(metin, sn), kazan(), oku(), yaz(tl), r?, ses?(ad) } */
  constructor(o) { this.o = o; this.r = o.r || Math.random; this.k = Array.from({ length: KISI }, (_, no) => ({ no, var: false, x: 0, z: 0, a: 0, durum: 'bekle', hiz: 0, el: false, t: 0 })); this.is = null; this.kazanc = +(o.oku?.() || 0) || 0; this.t = 0; this.hedef = null; this.ipucu = false; this.carpT = 0; this.rota = o.bul ? new Rota(o.bul) : null; }
  _hazirla() { if (this.nokta) return; const T = this.o.yaya.tabanlar; this.nokta = kenarlar(this.o.cizgiler, T?.D ? kentKur(T.D) : () => true); this.yer = this.o.yerler.map(y => ({ ad: y.isim, p: this._enYakin(y.x, y.z, (y.r || 0) + 140) })).filter(y => y.p); this.durakYer = (this.o.duraklar?.l || []).filter(P => P.sefer.length).map(P => ({ ad: P.ad, P, p: this._enYakin(P.x, P.z, 75) })).filter(y => y.p); }
  _enYakin(x, z, en) { let b = null; for (const p of this.nokta) { const d = Math.hypot(p.x - x, p.z - z); if (d < en) { en = d; b = p; } } return b; }
  /** Bekleyen yolcuların yeri: yakında dört kişi bulunur, göz önünde belirmez */
  _dagit(x, z) {
    for (const k of this.k) if (k.var && k !== this.is?.k && Math.hypot(k.x - x, k.z - z) > (k.durum === 'git' ? 140 : BIRAK)) k.var = false; const bos = this.k.find(k => !k.var); if (!bos || this.k.filter(k => k.var && k.durum === 'bekle').length >= KISI - 1) return;
    const l = this.nokta.filter(p => { const d = Math.hypot(p.x - x, p.z - z); return d > YAKIN && d < UZAK && !this.k.some(k => k.var && Math.hypot(k.x - p.x, k.z - p.z) < 130); }); for (let i = 0; i < 6 && l.length; i++) { const p = sec(l, this.r); if (this.o.yaya._dolu(p.x, p.z, 0.35)) continue; Object.assign(bos, { var: true, x: p.x, z: p.z, a: p.a, p, durum: 'bekle', hiz: 0, el: false, t: 0 }); return; }
  }
  /** Yolcunun gideceği yer: kimi durağa, kimi bilinen bir yere */
  _isSec(k) {
    const zaman = this.o.tram?.zaman ?? 0, uz = p => Math.hypot(p.x - k.x, p.z - k.z), yol = d => d * 1.35, gercek = is => { const y = this.o.bul?.bul(k.p.yx, k.p.yz, is.p.yx, is.p.yz); if (y) is.yol = y.boy; return is; }; if (this.r() < 0.4) { const l = []; for (const y of this.durakYer) { const d = uz(y.p); if (d < 500 || d > 2800) continue; const en = yol(d) / 10 + 35; for (const { h, d: q } of y.P.sefer) { let g = gelis(h, q.no, zaman); if (g < en) g = (g > 0 ? g : gelis(h, q.no, zaman + 60) + 60) + (g > 0 ? h.aralik : 0); if (g >= en && g < en + 200) l.push({ tur: 'tram', ad: y.ad + ' durağı', kisa: y.ad, p: y.p, P: y.P, yol: yol(d), son: zaman + g + 8, yon: YON[h.ad][q.s >= h.tepe - 1 ? 1 : 0] }); } } if (l.length) { const is = gercek(sec(l, this.r)); if (is.son - zaman > is.yol / 14 + 20) return is; } }
    const l = this.yer.filter(y => { const d = uz(y.p); return d > 700 && d < 4600; }); if (!l.length) return null; const y = sec(l, this.r), d = gercek({ p: y.p, yol: yol(uz(y.p)) }).yol, acele = this.r() < 0.35; return { tur: acele ? 'acele' : 'yer', ad: y.ad, kisa: y.ad, p: y.p, yol: d, son: acele ? zaman + d / 10.5 + 30 : null };
  }
  _soyle(tur, l = [], sn = 3.6) { this.o.soyle('Yolcu: ' + doldur(sec(SOZ[tur], this.r), l), sn); }
  /** Her karede: araba, sürülen binek ya da null (yürürken); saat ilerler */
  adim(dt, araba) {
    this._hazirla(); const Y = this.o.yaya, x = araba ? araba.x : Y.x, z = araba ? araba.z : Y.z, zaman = this.o.tram?.zaman ?? 0; this.t += dt; this.carpT -= dt; if ((this.bek = (this.bek ?? 0) - dt) < 0) { this.bek = 0.7; this._dagit(x, z); }
    for (const k of this.k) { if (!k.var) continue; k.t += dt; const d = Math.hypot(k.x - x, k.z - z); k.hiz = 0; if (k.durum === 'bekle') { k.el = !!araba && !this.is && d < GOR; if (k.el) k.a = Math.atan2(x - k.x, z - k.z); if (k.el && !this.ipucu && d < 70) { this.ipucu = true; this.o.soyle('El eden yolcunun yanında dur', 3.5); } if (k.el && d < DUR && araba.surat < 0.7) { const is = this._isSec(k); if (is) { this.is = { ...is, k, durum: 'gel', puan: 5, bas: zaman, soz: 0 }; k.durum = 'gel'; k.t = 0; } } } else if (k.durum === 'git') { const q = k.git; if (this._yuru(k, q[0], q[1], k.kos ? KOS : YURU, dt) < 0.4 && k.git.length > 2) k.git = k.git.slice(2); if (k.t > 26 && d > 45) k.var = false; } }
    const is = this.is; if (!is) { this.hedef = null; return; } const k = is.k;
    if (is.durum === 'gel') { if (!araba) return this._birak(); const c = Math.cos(araba.bas), s = Math.sin(araba.bas), yan = (k.x - x) * c + (k.z - z) * s >= 0 ? 1 : -1, kx = x + c * 1.35 * yan, kz = z + s * 1.35 * yan; if (Math.hypot(k.x - x, k.z - z) > DUR + 6) { this.is = null; k.durum = 'bekle'; return; } if (araba.surat < 1.2 && (this._yuru(k, kx, kz, YURU, dt) < 0.3 || k.t > 7)) { k.var = false; is.durum = 'yol'; is.bas = zaman; this.o.bindi?.(is); this.o.ses?.('kapi'); this.hedef = { v: { x: is.p.yx, y: 0, z: is.p.yz }, ad: is.kisa }; this.rota?.kur(x, z, is.p.yx, is.p.yz); this._soyle(is.tur, [is.tur === 'tram' ? is.kisa : is.ad, is.yon], 5); } return; }
    const kal = Math.hypot(is.p.yx - x, is.p.yz - z); is.kal = kal; if (!araba) { if (Math.hypot(Y.x - is.ax, Y.z - is.az) > 12) { this.o.soyle('Yolcu başka araca bindi', 2.5); this.is = this.hedef = null; } return; } is.ax = x; is.az = z; if (this.rota) { this.rota.adim(dt, x, z); is.kalan = this.rota.kal; }
    if (araba.sars > 0.3 && this.carpT <= 0) { this.carpT = 2.2; is.puan = Math.max(1, is.puan - (araba.sars > 0.65 ? 1.2 : 0.6)); this._soyle('carp', [], 2); } if (!is.soz && kal < is.yol * 0.4 && araba.surat > 4 && this.carpT < -3) { is.soz = 1; this._soyle('yol'); }
    if (kal < VAR && araba.surat < 0.8) this._varis(araba, zaman);
  }
  _yuru(k, x, z, v, dt) { const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz); if (d < 0.05) return d; const u = Math.min(d, v * dt); k.x += dx / d * u; k.z += dz / d * u; k.a = Math.atan2(dx, dz); k.hiz = v; return d - u; }
  _varis(araba, zaman) {
    const is = this.is, k = is.k, gec = is.son !== null && zaman > is.son, km = is.yol / 1000, ham = ACILIS + km * KM; let puan = is.puan - (gec ? 1.5 : 0); puan = kir(Math.round(puan), 1, 5); let tl = ham * (0.7 + puan * 0.08); if (is.son !== null) tl *= gec ? 0.7 : is.tur === 'tram' ? 1.6 : 1.35; tl = Math.round(tl / 5) * 5; if (!this.o.online?.()) { this.kazanc += tl; this.o.yaz?.(this.kazanc); }
    const c = Math.cos(araba.bas), s = Math.sin(araba.bas), yan = (is.p.x - araba.x) * c + (is.p.z - araba.z) * s >= 0 ? 1 : -1; Object.assign(k, { var: true, durum: 'git', x: araba.x + c * 1.4 * yan, z: araba.z + s * 1.4 * yan, t: 0, el: false, kos: is.tur === 'tram' && !gec }); if (is.P) { const P = is.P, e = [-1, 1].map(q => peronYeri(P, q * (P.boy / 2 + 1), 1.2)).sort((a, b) => Math.hypot(a[0] - k.x, a[2] - k.z) - Math.hypot(b[0] - k.x, b[2] - k.z))[0], m = peronYeri(P, 0, 1.2); k.git = [e[0], e[2], m[0], m[2]]; } else k.git = [is.p.x, is.p.z, is.p.x + Math.sin(is.p.a) * -0.8 + Math.cos(is.p.a) * 40, is.p.z + Math.cos(is.p.a) * -0.8 - Math.sin(is.p.a) * 40];
    this._soyle(is.tur === 'tram' ? gec ? 'kacti' : 'yetis' : gec ? 'gec' : puan < 4 ? 'kotu' : 'son', [], 2.6); this.sonuc = { tl, puan, gec, t: this.t }; this.o.ses?.('kapi'); this.o.kazan?.(this.sonuc, this.kazanc); this.is = this.hedef = null; this.k.forEach(q => { if (q !== k && q.durum === 'gel') q.durum = 'bekle'; });
  }
  _birak() { const is = this.is; if (!is) return; if (is.durum === 'gel') is.k.durum = 'bekle'; this.is = this.hedef = null; }
  /** Üstteki kısa yazı */
  ust() { const is = this.is; if (!is || is.durum === 'gel') return ''; const kalan = is.son === null ? null : is.son - (this.o.tram?.zaman ?? 0); return `Yolcu: ${is.ad}` + (kalan === null ? '' : kalan > 0 ? `\n${is.tur === 'tram' ? is.yon + ' tramvayına' : 'Kalan'} ${sureKisa(kalan)}` : is.tur === 'tram' ? '\nTramvay kaçtı' : '\nGeç kaldın'); }
  /** Haritaya çizilecek yol: [x, z, …] ya da null */
  get yol() { return this.is?.durum === 'yol' ? this.rota?.n || null : null; }
  /** Haritada ve ekranda gösterilecek bekleyenler */
  get bekleyen() { return this.is ? [] : this.k.filter(k => k.var && k.durum === 'bekle'); }
  temizle() { this.is = this.hedef = null; for (const k of this.k) k.var = false; }
}
