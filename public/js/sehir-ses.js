// Şehrin sesleri: trafik, tramvay, kalabalık, kuş, böcek, yaprak, ezan; binilen arabanın ve tramvayın sesi. Hepsi gerçek kayıttır (ses-kayit.js); yer, uzaklık ve çalma işi three.js'in ses sınıflarındadır, burada neyin ne kadar duyulacağı hesaplanır.
// Kaydı olmayan ses sessiz kalır. Ses sayısı sabittir: araç ve tramvay sesleri havuzdadır, en yakındakilere verilir. Kayıtlar gerektikçe, oyun açıldıktan sonra sırayla yüklenir. Ana hat ses.js içindedir.
import { AudioContext as Baglam, AudioListener, AudioLoader, Audio as Calar, LoadingManager, PositionalAudio } from 'three'; import { KAYIT, adimAdim, dosyalari } from './ses-kayit.js'; import { xz } from './cografya.js';

/** Ezan kaydı public/ses/ içine konunca (ezan.mp3 ya da vakit vakit: ezan-sabah, ezan-ogle, ezan-ikindi, ezan-aksam, ezan-yatsi; mp3, ogg, m4a) kendiliğinden bulunur. Kayıt yoksa ezan duyulmaz, taklidi üretilmez. L: oyunun dosya listesi (dosyalar.js) */
export function ezanKayit(L = globalThis.DOSYALAR || []) { const E = {}; for (const d of L) { const m = /^ses\/ezan(?:-(sabah|ogle|ikindi|aksam|yatsi))?\.(?:mp3|ogg|m4a)$/.exec(d); if (m) E[m[1] || 'hepsi'] = d; } return Object.keys(E).length ? E : null; }

// ---------------------------------------------------------------- hesaplar (ses düğümü bilmez)
const TAU = Math.PI * 2, { min, max, abs, sqrt, hypot } = Math, sinir = (v, a, b) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { const t = sinir((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sar = a => a - TAU * Math.round(a / TAU), SES_HIZI = 343;
/** Kalabalık yerler: [x, z, yarıçap, güç, güvercin, pazar mı] */
export const YERLER = [[545, 150, 125, 1, 1], [60, -15, 45, 0.75, 0.8], [130, 245, 120, 0.9, 0.4, 1], [250, 60, 60, 0.45, 0.2], [-120, 10, 55, 0.4, 0.1], ...[[37.88920, 32.49400, 90, 0.5, 0.1], [37.95106, 32.49621, 120, 0.4, 0.1], [37.95049, 32.50946, 80, 0.55, 0.2], [37.86688, 32.47631, 60, 0.4, 0.5], [37.86940, 32.51599, 80, 0.25, 0.5]].map(([e, b, ...k]) => [...xz(e, b), ...k])];
const TEPE = xz(37.87320, 32.49255);
/** Günün saatine göre 0..1: sokaktaki insan. Gece yarısından sonra biter, öğleden akşama en çoktur */
export const insanSaat = s => { const N = [[0, 0.06], [1.5, 0], [6, 0.02], [8, 0.35], [11, 0.85], [13, 1], [18.5, 1], [20.5, 0.7], [22, 0.38], [24, 0.06]]; let i = 1; while (N[i][0] < s && i < N.length - 1) i++; const [a, x] = N[i - 1], [b, y] = N[i]; return x + (y - x) * sinir((s - a) / (b - a), 0, 1); };
/** Kuşlar gün doğarken ve batarken coşar, gece susar */
export const kusSaat = (s, gunduz) => sinir(gunduz * 3, 0, 1) * (0.5 + 0.5 * Math.exp(-(((s - 6.8) / 1.2) ** 2)) + 0.35 * Math.exp(-(((s - 18.4) / 0.9) ** 2)));
/** Yerin kalabalığı: { g: 0..1, x, z: kaynağın yeri, uz: kenarına uzaklık, guv: güvercin, pz: pazar uğultusu } */
export function kalabalikYer(x, z, c = {}) { c.g = c.guv = 0; c.x = x; c.z = z; c.uz = 0; c.pz = 0; for (const [a, b, r, g, k, pz] of YERLER) { const d = hypot(x - a, z - b), u = max(0, d - r), p = g * (1 - yum(0, 170, u)) * (1 - 0.35 * yum(0, r, d)); if (p > c.g) { c.g = p; c.x = a; c.z = b; c.uz = u; c.pz = pz; } c.guv = max(c.guv, k * (1 - yum(0, 60, u))); } return c; }
/** Yerden yükseldikçe şehir sesinin payı: 1 → 0 */
export const yukseklikPayi = y => 1 / (1 + (max(0, y - 3) / 75) ** 2) * (1 - yum(500, 1100, y));
/** Hızdan motor devri: ustaca vites değiştiren bir sürücü. h: { vites } önceki vitesi tutar, sınırda gidip gelmez */
const VITES = [0, 4.6, 8.8, 13.5, 19.5, 99]; export function vitesDevir(v, h) { let g = h.vites || 1; while (g < 5 && v > VITES[g]) g++; while (g > 1 && v < VITES[g - 1] * 0.82) g--; h.vites = g; return v < 0.4 ? 820 : max(950, [0, 500, 260, 170, 120, 98][g] * v); }
/** Bir araç cinsinin en yakın n üyesi, yakından uzağa. L: önceden açılmış { a, d } listesi; dönen: dolu sayısı */
export function enYakin(dizi, x, y, z, R, uygun, L) { let n = 0; for (const a of dizi) { if (!uygun(a)) continue; const dx = a.x - x, dy = (a.y || 0) - y, dz = a.z - z, d = dx * dx + dy * dy + dz * dz; if (!(d < R * R)) continue; let i = min(n, L.length - 1); if (n === L.length && d >= L[i].d) continue; if (n < L.length) n++; while (i > 0 && L[i - 1].d > d) { L[i].a = L[i - 1].a; L[i].d = L[i - 1].d; i--; } L[i].a = a; L[i].d = d; } for (let i = n; i < L.length; i++) { L[i].a = null; L[i].d = Infinity; } return n; }
const VAKIT = ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'];
/** Ezan vakitleri (saat), güneşin yüksekliğinden: imsak −18°, ikindi gölge boyu + 1, akşam gün batımı, yatsı −17°; öğle, ikindi ve akşama birkaç dakika temkin eklenir. Varsayılan güneş, oyunun gökyüzüyle aynıdır (atmosfer.js gunHesapla: eğim 8°, tepe noktası 12,6) */
export function ezanVakitleri({ enlem = 37.87, egim = 8, ogle = 12.6 } = {}) { const r = Math.PI / 180, f = enlem * r, e = egim * r, aci = h => Math.acos(sinir((Math.sin(h) - Math.sin(f) * Math.sin(e)) / (Math.cos(f) * Math.cos(e)), -1, 1)) / r / 15; return { sabah: ogle - aci(-18 * r), ogle: ogle + 5 / 60, ikindi: ogle + aci(Math.atan(1 / (1 + Math.tan(abs(f - e))))) + 4 / 60, aksam: ogle + aci(-0.833 * r) + 7 / 60, yatsi: ogle + aci(-17 * r) }; }
/** Şu an okunacak vakit: oyun saati vakte 8 dakikadan yakınsa adı, değilse null (oyunda saat çeyrek çeyrek seçilir) */
export const ezanVakti = (saat, V) => VAKIT.find(v => abs(saat - V[v]) <= 0.135) || null;
/** En yakın n cami: [{ x, z, d, gec }] yakından uzağa. gec: ses hızından gelen gecikme ve hoparlör payı (sn) */
export function ezanSirasi(camiler, x, z, n = 5, R = 1500) { return camiler.map(c => ({ x: c.x, z: c.z, d: hypot(c.x - x, c.z - z) })).filter(c => c.d < R).sort((a, b) => a.d - b.d).slice(0, n).map((c, i) => ({ ...c, gec: min(7.5, c.d / SES_HIZI + i * 0.45) })); }
/** Kırlangıç: gün batarken en çok, sabah biraz */
export const kirlangicSaat = (s, gunduz) => sinir(gunduz * 4, 0, 1) * (Math.exp(-(((s - 18.8) / 1.1) ** 2)) + 0.5 * Math.exp(-(((s - 7) / 1) ** 2)));

// ---------------------------------------------------------------- düğüm yardımcıları
/** Yumuşak ayarlanan değer: hedef belirgin değişmedikçe ses iş parçacığına yazmaz */
class Par { constructor(p, v = p.value, pay = 0.015) { this.p = p; this.v = v; this.pay = pay; p.value = v; } koy(v, t, s = 0.07) { if (v === this.v || v !== 0 && abs(v - this.v) < abs(this.v) * this.pay) return; this.v = v; this.p.setTargetAtTime(v, t, s); } hemen(v, t) { this.v = v; this.p.cancelScheduledValues(t); this.p.setValueAtTime(v, t); } }
const yaz3 = (o, ad, x, y, z) => { o[ad + 'X'].value = x; o[ad + 'Y'].value = y; o[ad + 'Z'].value = z; };
/** three.js konumu her adımda geçişle (ramp) yazar; Chrome'da geçişi süren yön düğümü her örneği yeniden hesaplar ve on kat pahalıya gelir (ölçüm: 12 ses çekirdeğin %30'u, geçişsiz %3'ü). Burada konum geçişsiz ama her karede yazılır */
class Yonlu extends PositionalAudio { updateMatrixWorld() { const p = this.panner, v = this.position; if (p.positionX) yaz3(p, 'position', v.x, v.y, v.z); else p.setPosition(v.x, v.y, v.z); } }
class Kulak extends AudioListener { updateMatrixWorld() { const L = this.context.listener, v = this.position, { x, y, z, w } = this.quaternion, a = -2 * (x * z + w * y), b = -2 * (y * z - w * x), c = -(1 - 2 * (x * x + y * y)), e = 2 * (x * y - w * z), f = 1 - 2 * (x * x + z * z), g = 2 * (y * z + w * x); if (L.positionX) { yaz3(L, 'position', v.x, v.y, v.z); yaz3(L, 'forward', a, b, c); yaz3(L, 'up', e, f, g); } else { L.setPosition(v.x, v.y, v.z); L.setOrientation(a, b, c, e, f, g); } } }
/** Döngülü kayıt: duyulacağı zaman başlar, susunca durur. giris: bağlanacağı düğüm. Tek kanallı geniş ses (genis) iki kulağa kaydın ayrı yerlerinden çalınır, kafanın ortasında toplanmaz */
class Dongu {
  constructor(s, ad, giris) { this.s = s; this.ad = ad; this.son = 0; this.kat = 1; const k = s.k, yap = g => { const a = new Calar({ context: k, getInput: () => g }); a.setLoop(true); return { a, g: new Par(a.gain.gain, 0), h: null }; }; if (KAYIT[ad].genis && !s.o.zayif) { const m = k.createChannelMerger(2); m.connect(giris); this.L = [yap(m), yap(m)]; const g = this.L[1].a.gain; g.disconnect(); g.connect(m, 0, 1); } else this.L = [yap(giris)]; this.a = this.L[0].a; this.g = this.L[0].g; }
  koy(g, hiz = 1, tau = 0.1) {
    const a = this.a, t = this.s.t; if (g > 1e-3) { this.son = t; if (!a.isPlaying) { const p = this.s._al(this.ad)?.[0]; if (!p) return; this.kat = p.g; const u = p.son - p.bas, r = Math.random(); this.L.forEach((c, i) => { c.a.setBuffer(p.b).setLoopStart(p.bas).setLoopEnd(p.son); c.a.offset = p.bas + (r + i * 0.47) % 1 * u * 0.98; c.a.playbackRate = hiz; c.a.play(); c.h = new Par(c.a.source.playbackRate, c.a.source.playbackRate.value, 0.004); c.h.v = hiz; }); } } else { g = 0; if (!a.isPlaying) return; if (t - this.son > 0.1 + tau * 11) { /* kalan ses −95 dB: durunca tık olmasın */ for (const c of this.L) c.a.stop(); return; } }
    for (const c of this.L) { c.g.koy(g * this.kat, t, tau); if (hiz !== c.a.playbackRate) { c.a.playbackRate = hiz; c.h.koy(hiz, t, min(0.08, tau)); } }
  }
  /** Kaydı bırakır, bellek boşalsın */
  birak() { for (const c of this.L) c.a.buffer = c.a.source = null; }
}
const ADIM = 0.055, CINS = [0, 0, 1, 1, 2], MENZIL = [120, 150, 190], YON = 8, BOSLUK = [7, 16, 34], bosta = () => new Promise(r => globalThis.requestIdleCallback ? requestIdleCallback(r, { timeout: 150 }) : setTimeout(r, 0));
/** Küçük kayıtlar şehir duyulur duyulmaz sırayla yüklenir; geniş sesler ve binilen araçların içi yalnız gerekince */
// motor kayıtlarının kendi devri (4 zamanlı çevrim özilintiyle ölçüldü: 138, 20,1 ve 121 ms). Çalma hızı = istenen devir / kaydın devri: iki katman aynı motor gibi duyulur, vites atışı ve gaz bırakma seçilir
const DEVIR = { motor: 870, gaz: 5970, dizel: 990 };
const ONCE = ['adim-tas', 'gecis-1', 'motor', 'araba-kapi', 'mars', 'gaz', 'gecis-2', 'gecis-kamyon', 'dizel', 'tram', 'korna-araba', 'carpma', 'fren', 'lastik', 'korna', 'kapi-zili', 'tram-kalkis', 'kanat', 'adim-cim'];

export class SehirSes {
  /** o: { ses, trafik, sehir, meydan, zemin(x, z), camiler: [{ x, z, ad }], acik, zayif (telefon: küçük havuz, geniş sesler tek kanal) }. Testler için: yukle(dosya) → AudioBuffer, ezan (ezanKayit yerine), ezanOge */
  constructor(o) {
    this.o = o; this.acik = o.acik !== false; this.havuz = o.zayif ? [3, 2, 1] : [5, 4, 1]; this.k = null; this.hazir = false; this.T = new Map(); this.kuyruk = []; this.istek = new Set(); this.acil = new Set(); this.geciken = new Map(); this.yok = new Map(); this.bir = 0; this.kare = 0; this.t = 0; this.calan = 0;
    this.kul = { x: 0, y: 0, z: 0, sx: 1, sy: 0, sz: 0, fx: 0, fz: -1 }; this.K = {}; this.L = this.havuz.map(n => Array.from({ length: n + 2 }, () => ({ a: null, d: Infinity }))); this.LT = Array.from({ length: 3 }, () => ({ a: null, d: Infinity })); this.yakinlik = new Float32Array(YON * 3); this.bak = 0; this.sokak = 0; this.acikAlan = 1;
    this.agac = 0; this.dal = new Float32Array(16); this.dalSay = 0; this.agacT = 0; this.son = {}; this.sira = { kanat: 9, korna: 12 }; this.gez = [{ k: null, t: 0 }, { k: null, t: 0 }]; this.esinti = 0.4; this.motorBek = 0; this.motorKapali = false; this.vakitler = ezanVakitleri(); this.okunan = null;
  }
  ac(a) { this.acik = a; }

  // ---- kuruluş: bir kez, tarayıcı sese izin verince. Dört adıma bölünür, ilk dokunuşta kare takılmaz
  *_kur(k) {
    this.k = k; this.t = k.currentTime; Baglam.setContext(k); const kz = v => { const g = k.createGain(); g.gain.value = v; return g; }, suz = f => { const s = k.createBiquadFilter(); s.type = 'lowpass'; s.frequency.automationRate = 'k-rate'; /* örnek örnek hesaplanmasın */ s.frequency.value = f; s.Q.value = 0.5; return s; }; this.kz = kz; this.suz = suz; /* kanal sayısı sabit: iki kanallı kayıt susunca arkadaki süzgeç kanal değiştirip tık yapmasın */ const sabit = this.sabit = (n, c) => { n.channelCount = c; n.channelCountMode = 'explicit'; return n; };
    // iki dinleyici: dışarısı (yönlü, arabanın içinde boğuklaşır) ve binilen aracın içi. three.js bunları doğrudan çıkışa bağlar; burada oyunun ana hattına alınır
    this.dis = new Kulak(); this.ic = new Kulak(); this.cikis = kz(0); this.cikisP = new Par(this.cikis.gain, 0); this.cikis.connect(this.o.ses.ana); this.cevre = kz(0); this.cevreP = new Par(this.cevre.gain, 0); this.cevre.connect(this.cikis); this.perde = suz(16000); this.perdeP = new Par(this.perde.frequency); this.perde.connect(this.cevre); this.dis.gain.disconnect(); sabit(this.dis.gain, 2).connect(this.perde); this.ic.gain.disconnect(); sabit(this.ic.gain, 2).connect(this.cikis);
    if (!this.o.yukle) { const y = new AudioLoader(new LoadingManager()).setPath(new URL('../ses/', import.meta.url).href); this.o.yukle = d => y.loadAsync(d); }
    yield; this.arac = this.havuz.flatMap((n, c) => Array.from({ length: n }, (_, i) => { const s = this._uc(3); s.c = c; s.a = null; s.bos = 0; s.ort = 0; s.h = {}; s.ton = 0.93 + ((i * 7 + c * 3) % 11) / 11 * 0.15; s.motor = new Dongu(this, c ? 'dizel' : 'motor', s.mix); s.lastik = new Dongu(this, c === 2 ? 'gecis-kamyon' : i % 2 ? 'gecis-2' : 'gecis-1', s.mix); return s; }));
    yield; this.tram = [0, 1].map(() => { const s = this._uc(3.5); s.a = null; s.bos = 0; s.ort = 0; s.ray = new Dongu(this, 'tram', s.mix); s.kalk = this._tekUc(s.mix); return s; });
    this.yatak = Object.fromEntries(['sehir', 'meydan', 'pazar', 'kuslar', 'kirlangic', 'yaprak', 'circir'].map(ad => { const f = suz(8000), p = k.createStereoPanner?.(); if (p) { f.connect(p); p.connect(this.dis.getInput()); } else f.connect(this.dis.getInput()); return [ad, { ses: new Dongu(this, ad, f), f: new Par(f.frequency), p: p ? new Par(p.pan, 0) : null }]; }));
    yield; this.tek = Array.from({ length: this.o.zayif ? 5 : 9 }, () => { const s = new Yonlu(this.dis); this._yonlu(s, 7); return this._suzgecli(s); }); this.tekIc = Array.from({ length: 6 }, () => this._tekUc(this.ic.getInput()));
    const o = this.oto = { mix: sabit(kz(1), 2), f: suz(9000), g: kz(0), basi: 0, dv: 0 }; o.mix.connect(o.f); o.f.connect(o.g); o.g.connect(this.ic.getInput()); o.fP = new Par(o.f.frequency); o.gP = new Par(o.g.gain, 0); for (const ad of ['motor', 'gaz']) o[ad] = new Dongu(this, ad, o.mix); for (const ad of ['fren', 'kabin']) o[ad] = new Dongu(this, ad, this.ic.getInput());
    const vf = suz(6000); vf.connect(this.ic.getInput()); this.vagon = { f: new Par(vf.frequency), ses: new Dongu(this, 'tram-ici', vf) };
    this.ezanlar = this.o.ezan !== undefined ? this.o.ezan : ezanKayit();
  }
  _yonlu(s, ref, us = 1, model = 'inverse') { s.panner.panningModel = 'equalpower'; /* HRTF ses başına çekirdeğin %1'i */ return s.setDistanceModel(model).setRefDistance(ref).setRolloffFactor(us); }
  /** Yeri olan sürekli ses: karışım girişi (mix) → süzgeç → yön ve uzaklık → kazanç */
  _uc(ref, us, model, giris) { const f = this.suz(12000), mix = giris || this.sabit(this.kz(1), 1), p = this._yonlu(new Yonlu(this.dis), ref, us, model); p.setFilters([f]).setNodeSource(mix); return { p, mix, f: new Par(f.frequency), g: new Par(p.gain.gain, 0), uz: 0, arka: 0 }; }
  _suzgecli(a) { const f = this.suz(12000); a.setFilters([f]); return { a, f: new Par(f.frequency), g: new Par(a.gain.gain, 0) }; }
  _tekUc(giris) { return this._suzgecli(new Calar({ context: this.k, getInput: () => giris })); }

  // ---- kayıtlar: istenen ses sıraya girer; dosyalar tek tek iner, hazırlık boş ana bırakılır. Şu an çalınmak istenen (acil) önden yüklenenlerin önüne geçer
  _al(ad) { const T = this.T.get(ad); if (!T) { this.acil.add(ad); this._iste(ad); } return T || null; }
  _iste(ad) { if (this.T.has(ad) || this.istek.has(ad) || this.yok.get(ad) > this.t) return; this.istek.add(ad); this.kuyruk.push(ad); if (!this.yukluyor) this.yukluyor = this._sirayla().finally(() => { this.yukluyor = null; }); }
  async _sirayla() { for (let ad; ad = this.kuyruk.splice(max(0, this.kuyruk.findIndex(a => this.acil.has(a))), 1)[0];) { try { const B = {}; for (const d of dosyalari(ad)) B[d] = await this.o.yukle(d); const a = adimAdim(this.k, ad, B); for (let s = {}; !s.done;) { await bosta(); const t = performance.now(); do s = a.next(); while (!s.done && performance.now() - t < 4); /* kare başına 4 ms'lik pay */ if (s.done) this.T.set(ad, s.value); } this._gecikenler(); } catch (h) { console.warn('ses kaydı açılamadı:', ad, h?.message || h); this.yok.set(ad, h?.name === 'EncodingError' ? Infinity : this.t + 60); /* tarayıcı bu türü çözemiyorsa (eski iPhone, Ogg) bir daha denenmez */ } this.istek.delete(ad); this.acil.delete(ad); } }

  // ---- yer hesabı
  /** Sesi yerine koyar: s.uz uzaklık, s.arka (0..1) ne kadar arkada kaldığı */
  _yer(s, x, y, z) { const q = this.kul, dx = x - q.x, dy = y - q.y, dz = z - q.z, d = hypot(dx, dy, dz) || 0.01; s.uz = d; s.arka = max(0, -(dx * q.fx + dz * q.fz) / d) * min(1, d / 2.5); const p = s.p || s.a; p.position.set(x, y, z); p.updateMatrixWorld(); return d; }
  /** Bina arkasında mı: aradaki üç noktada bina görüş çizgisinden yüksekse kapalı */
  _kapali(x, y, z) { const S = this.o.sehir, q = this.kul; if (!S?.tepe) return 0; for (const t of [0.3, 0.55, 0.8]) if (S.tepe(q.x + (x - q.x) * t, q.z + (z - q.z) * t) > q.y + (y - q.y) * t + 1.5) return 1; return 0; }
  _cevreBak() { // her adımda tek nokta: 8 yön, 3 uzaklık
    const S = this.o.sehir, i = this.bak = (this.bak + 1) % (YON * 3), a = (i % YON) / YON * TAU, u = BOSLUK[i / YON | 0], q = this.kul; this.yakinlik[i] = S?.tepe && S.tepe(q.x + Math.cos(a) * u, q.z + Math.sin(a) * u) > q.y + 2 ? 1 : 0; let dar = 0, var2 = 0; for (let y = 0; y < YON; y++) { const n = this.yakinlik[y] || this.yakinlik[y + YON]; dar += n; var2 += n || this.yakinlik[y + YON * 2]; } this.sokak = yum(0.25, 0.75, dar / YON); this.acikAlan = 1 - var2 / YON;
  }
  _agacBak() { const A = this.o.sehir?.agaclar, q = this.kul, R = 45; let n = 0; this.dalSay = 0; if (A?.kutuda && A.F && q.y - this.zeminY < 120) A.kutuda(q.x - R, q.x + R, q.z - R, q.z + R, (x, z) => { n++; const j = this.dalSay < 8 ? this.dalSay++ : Math.random() * n | 0; if (j < 8) { this.dal[j * 2] = x; this.dal[j * 2 + 1] = z; } }); this.agac = min(1, n / 32); }
  /** Ayağın altı çim mi: yüzey kaydı işlemcide yok; ağaçlı açıklık (park) ve şehir dışı çim sayılır */
  get cimde() { return this.acikAlan > 0.7 && !(this.K.g > 0.3) && (this.agac > 0.55 || !(this.kent > 0.05) && this.acikAlan === 1); }

  // ---- her kare
  /** Kulak ve yakındaki araçlar her karede yerine konur: hızlı geçişte ve başını çevirince basamak duyulmaz */
  _izle(kam) { const D = this.dis; if (!kam?.position) return; D.position.copy(kam.position); if (kam.quaternion) D.quaternion.copy(kam.quaternion); D.updateMatrixWorld(); for (const L of [this.arac, this.tram]) for (const s of L) if (s.a && s.uz < 45) { s.p.position.set(s.a.x + s.ex, s.p.position.y, s.a.z + s.ez); s.p.updateMatrixWorld(); } }
  /** d: { kam, yer (kameranın yerden yüksekliği), durum, binek, yaya, saat (0-24), hava, gunduz (0..1), dur, ic (halı serili bir yapının içinde) } */
  guncelle(dt, d) {
    const S = this.o.ses, k = S?.k; if (!k || k.state !== 'running' || S.acik === false) return; this.bir += dt; if (this.hazir) this._izle(d.kam); if (this.bir < ADIM) return; const h = this.bir; this.bir = 0; if (!this.hazir) { this.kurulus ||= this._kur(k); if (!this.kurulus.next().done) return; this.hazir = true; } this.t = k.currentTime; this.kare++;
    const q = this.kul, p = d.kam?.position, u = d.kam?.quaternion; if (!p) return; const zipla = hypot(p.x - q.x, p.y - q.y, p.z - q.z) > 60; q.x = p.x; q.y = p.y; q.z = p.z; if (u) { q.sx = 1 - 2 * (u.y * u.y + u.z * u.z); q.sy = 2 * (u.x * u.y + u.w * u.z); q.sz = 2 * (u.x * u.z - u.w * u.y); q.fx = -2 * (u.x * u.z + u.w * u.y); q.fz = -(1 - 2 * (u.x * u.x + u.y * u.y)); }
    const yer = max(0, d.yer ?? 2); this.zeminY = q.y - yer; const saat = d.saat ?? 12, gunduz = d.gunduz ?? 1, ucus = d.durum === 'ucus' || d.durum === 'menu' || d.durum === 'sonuc', dur = !!d.dur || d.durum === 'dur' || d.durum === 'yukle';
    const b = this._binek(d.binek, h), jet = ucus ? 1 / (1 + 7 * (S.jetGuc || 0)) * (1 - yum(25, 170, yer)) * (S.jetIc ? 0.45 : 1) : 1; this.cikisP.koy(dur ? 0 : this.kat ?? 1, this.t, dur ? 0.03 : 0.25); this.halida = !!d.ic; this.cevreP.koy(this.acik ? b.gec * jet * (d.ic ? 0.22 : 1) : 0, this.t, d.ic ? 0.35 : 0.12); const boguk = min(b.f, d.ic ? 620 : 2e4, 17000 / (1 + yer / 45), S.jetIc && ucus ? 900 : 2e4); this.perdeP.koy(max(180, boguk), this.t, 0.1); this.yer = yer;
    const duyar = this.acik && jet > 0.001 && !dur; this.duyar = duyar; if ((duyar || d.binek) && !this.basladi) { this.basladi = true; for (const ad of ONCE) this._iste(ad); }
    this._trafik(h, duyar, zipla, d.binek); this._tramlar(h, duyar, zipla, d.binek); if (this.kare % 2) this._yataklar(saat, gunduz, duyar, d); else if (duyar) { this._cevreBak(); this._perdeBak(); } if (this.t > this.agacT) { this.agacT = this.t + 1.1; if (duyar) this._agacBak(); } if (duyar) this._olaylar(h, saat, gunduz, d); this._ezan(saat, duyar && d.durum !== 'menu', d.akis);
  }
  _perdeBak() { const L = this.arac, n = L.length + 2, s = (this.pb = ((this.pb || 0) + 1) % n) < L.length ? L[this.pb] : this.tram[this.pb - L.length]; if (s.a) s.ort = this._kapali(s.a.x, (s.a.y || 0) + 1, s.a.z); }
  /** Bina arkası, menzil sonu ve arkada kalma payı; uzaklıkla azalma three.js'te */
  _yaz(s, g, menzil, f = 15000) { const d = s.uz, ort = s.ortY = (s.ortY || 0) + (s.ort - (s.ortY || 0)) * 0.2; s.g.koy(g * (1 - yum(0.7, 1, d / menzil)) * (1 - 0.62 * ort), this.t, 0.06); s.f.koy(max(250, f / (1 + d / 38) * (1 - 0.35 * s.arka) * (1 - 0.72 * ort)), this.t, 0.09); }
  _doppler(s, d, h, zipla) { const v = s.once && !zipla ? (d - s.once) / h : 0; s.once = d; return abs(v) > 160 ? 1 : sinir(SES_HIZI / (SES_HIZI + v), 0.7, 1.45); }
  _trafik(h, duyar, zipla, binek) {
    const T = this.o.trafik, A = !duyar || !T?.a ? [] : T.sesli?.length ? T.a.concat(T.sesli) : T.a, q = this.kul; let enerji = 0, say = 0; for (let c = 0; c < 3; c++) enYakin(A, q.x, q.y, q.z, MENZIL[c], a => a.o !== null && a.x < 1e8 && CINS[a.b] === c && a !== binek?.a, this.L[c]);
    for (const a of A) { if (a.o === null || !(a.x < 1e8)) continue; const d2 = (a.x - q.x) ** 2 + (a.z - q.z) ** 2 + 400; if (d2 < 490000) say++; const v = (a.v || 0) / 13.9; enerji += (0.2 + v * v) * 56 / d2 * yum(70, 150, sqrt(d2)); } this.uzakTrafik = sqrt(enerji); this.kent = min(1, say / 45);
    this.calan = 0; for (const s of this.arac) {
      const L = this.L[s.c]; if (s.a && (!L.some(l => l.a === s.a) || hypot(s.a.x - s.sx, s.a.z - s.sz) > 9 + 60 * h)) { s.a = null; s.bos = this.t + 0.28; }
      if (!s.a && this.t >= s.bos) { let n = 0; for (const l of L) { if (!l.a || n++ >= this.havuz[s.c]) break; if (!this.arac.some(o => o.a === l.a)) { s.a = l.a; s.once = 0; s.ort = 0; s.ortY = 0; s.h.vites = 0; s.v = l.a.v || 0; s.yuk = 0; break; } } }
      if (!s.a) { s.g.koy(0, this.t, 0.06); s.motor.koy(0, 1, 0.06); s.lastik.koy(0, 1, 0.06); continue; } const a = s.a, v = a.v || 0; s.sx = a.x; s.sz = a.z; s.ex = s.ez = 0; const d = this._yer(s, a.x, (a.y || 0) + 0.7, a.z), dop = this._doppler(s, d, h, zipla), iv = sinir((v - s.v) / h, -4, 4); s.v = v; s.yuk += (sinir(iv / 1.8, 0, 1) - s.yuk) * min(1, h * 5); this.calan++;
      const o = v / 13.9, dev = vitesDevir(v, s.h) * (1 + s.yuk * 0.12); s.motor.koy([0.55, 0.7, 1.3][s.c] * (0.42 + 0.35 * min(1.2, o) + 0.6 * s.yuk), (s.c ? (650 + 0.7 * (dev - 820)) / DEVIR.dizel : min(2.6, dev / DEVIR.motor)) * s.ton * dop, 0.1); s.lastik.koy([1.15, 1.25, 1.9][s.c] * min(1.8, o) ** 1.5, (0.72 + 0.28 * min(1.6, o)) * s.ton * dop, 0.1); this._yaz(s, 3.5, MENZIL[s.c], s.c === 2 ? 6500 : 15000); /* otobüs kaydındaki ince fren ıslığı kısa döngüde yinelenmesin */
    }
  }
  _tramlar(h, duyar, zipla, binek) {
    const T = duyar && this.o.trafik?.tram?.t || [], q = this.kul; let kendi = null; if (binek?.tur === 'tram') { kendi = [binek.t, binek.tram, this.kendiTram].find(t => t && typeof t === 'object' && T.includes(t)); if (!kendi) { let en = 900; for (const t of T) { const u = (t.x - binek.x) ** 2 + (t.z - binek.z) ** 2; if (u < en) { en = u; kendi = t; } } } } this.kendiTram = kendi;
    enYakin(T, q.x, q.y, q.z, 270, t => t !== kendi, this.LT); for (const s of this.tram) {
      if (s.a && (!this.LT.some(l => l.a === s.a) || hypot(s.a.x - s.sx, s.a.z - s.sz) > 9 + 40 * h)) { s.a = null; s.bos = this.t + 0.3; } if (!s.a && this.t >= s.bos) for (let i = 0; i < 2; i++) { const l = this.LT[i]; if (l.a && !this.tram.some(o => o.a === l.a)) { s.a = l.a; s.once = 0; s.ort = s.ortY = 0; s.v = l.a.v || 0; s.kapi = l.a.kapi || 0; s.uyari = true; break; } } if (!s.a) { s.g.koy(0, this.t, 0.08); s.ray.koy(0, 1, 0.08); if (s.kalk.a.isPlaying && this.t > s.bos) s.kalk.a.stop(); continue; }
      const t = s.a, B = t.b, v = t.v || 0; s.sx = t.x; s.sz = t.z; let x = t.x, z = t.z, en = 1e18; if (B?.length >= 25) for (let i = 0; i < 25; i += 5) { const u = (B[i] - q.x) ** 2 + (B[i + 2] - q.z) ** 2; if (u < en) { en = u; x = B[i]; z = B[i + 2]; } } s.ex = x - t.x; s.ez = z - t.z; // uzun gövdenin en yakın bölümü duyulur
      const y = (t.y || 0) + 1, d = this._yer(s, x, y, z), dop = this._doppler(s, d, h, zipla), o = v / 10; s.ray.koy(1.7 * min(1.8, o) ** 1.3, (0.7 + 0.3 * min(1.7, o)) * dop, 0.1); this._yaz(s, 2.8, 270);
      const kp = t.kapi || 0; if (kp > 0.01 && s.kapi <= 0.01) s.uyari = false; if (!s.uyari && (t.bek > 3.2 && t.bek < 4.3 || kp < s.kapi - 0.01)) { s.uyari = true; this._tek('kapi-zili', { g: 0.7, x, y: y + 0.5, z, f: 9000 }); } s.kapi = kp; if (v > 0.3 && s.v <= 0.3) this._cal(s.kalk, 'tram-kalkis', 0.8); s.v = v;
    }
  }
  _yataklar(saat, gunduz, duyar, d) {
    const q = this.kul, yer = this.yer, yp = duyar ? yukseklikPayi(yer) : 0, t = this.t, K = kalabalikYer(q.x, q.z, this.K), ins = insanSaat(saat), sakin = 1 - yum(150, 260, hypot(q.x - TEPE[0], q.z - TEPE[1])), yakin = 1 - yum(18, 70, yer), gece = 1 - gunduz, ucus = d.durum === 'ucus' || d.durum === 'menu';
    const yaz = (ad, g, f, yan = 0) => { const s = this.yatak[ad], D = s.ses; D.koy(duyar ? g : 0, 1, 0.5); s.f.koy(f, t, 0.4); s.p?.koy(yan, t, 0.3); if (!D.a.isPlaying && D.a.buffer && t - D.son > 60) { D.birak(); this.T.delete(ad); } /* bir dakikadır duyulmayan geniş ses bellekten atılır */ };
    this.esinti = sinir(this.esinti + (Math.random() - 0.5) * 0.09 + (0.42 - this.esinti) * 0.03, 0, 1); const es = this.esinti * (d.hava === 'bulutlu' ? 1.25 : d.hava === 'puslu' ? 0.7 : 1);
    yaz('sehir', (0.3 * this.kent * (1 - 0.35 * gece) + 2.2 * (this.uzakTrafik || 0)) * (1 - 0.5 * sakin) * yp, 700 + 2500 * min(1, (this.uzakTrafik || 0) * 3) / (1 + yer / 40));
    let ya = 0; for (let i = 0; i < this.dalSay; i++) { const x = this.dal[i * 2] - q.x, z = this.dal[i * 2 + 1] - q.z, l = hypot(x, z) || 1; ya += (x * q.sx + z * q.sz) / l; } ya = this.dalSay ? ya / this.dalSay : 0; const yp2 = this.agac ** 0.7 * (0.06 + 0.42 * es * es + 0.12 * sakin) * yakin, ruz = (0.03 + 0.14 * es * this.acikAlan + 0.3 * yum(10, 90, yer) * (1 - yum(200, 700, yer))) * (ucus ? 0.2 : 1); yaz('yaprak', yp2 + ruz, 900 + (4500 + 5000 * es) * yp2 / (yp2 + ruz), ya * 0.6);
    const kus = kusSaat(saat, gunduz); this.kus = kus * yakin; yaz('kuslar', kus * (0.05 + 0.42 * this.agac * (0.6 + 0.4 * sakin)) * yakin, 12000, ya * 0.4); yaz('kirlangic', kirlangicSaat(saat, gunduz) * 0.3 * (1 - yum(40, 120, yer)) * (0.4 + 0.6 * this.kent), 12000); yaz('circir', yum(0.5, 0.95, gece) * (0.05 + 0.2 * this.agac + 0.12 * this.acikAlan) * (1 - 0.6 * K.g) * yakin, 8500, -ya * 0.3);
    const kg = K.g * ins * (1 - yum(15, 160, yer)) * (d.durum === 'ucus' ? 0.6 : 1), l = hypot(K.x - q.x, K.z - q.z) || 1, uy = K.uz > 0 ? ((K.x - q.x) * q.sx + (K.z - q.z) * q.sz) / l * min(1, K.uz / 40) : 0; this.kalabalik = kg; for (const ad of ['meydan', 'pazar']) yaz(ad, (ad === 'pazar') === !!K.pz ? kg * 1.1 : 0, 900 + 9000 / (1 + K.uz / 25), uy * 0.7);
  }
  // ---- arada bir duyulanlar
  /** Hazır bir çaları tek sesle çalar. Dönen: çalabildi mi */
  _cal(s, ad, g = 1, { hiz = 1, f = 14000, i = -1, gec = 0 } = {}) { const P = this._al(ad); if (!P || s.a.isPlaying) return false; const p = P[i < 0 ? Math.random() * P.length | 0 : i % P.length]; s.f.hemen(f, this.t); s.g.hemen(g * p.g, this.t); s.a.setBuffer(p.b); s.a.playbackRate = hiz; s.a.play(gec); this.atim = (this.atim || 0) + 1; return true; }
  /** Yeri olan tek ses; ses hızı kadar geç gelir. Havuz doluysa atlanır, çalan kesilmez */
  _tek(ad, { g = 1, x, y, z, hiz = 1, f = 14000, i = -1, ref = 7, menzil = 400 }) { const s = this.tek.find(s => !s.a.isPlaying), q = this.kul, d = hypot(x - q.x, y - q.y, z - q.z), pay = 1 - yum(0.6, 1, d / menzil); if (!s || pay <= 0) return false; s.a.setRefDistance(ref); if (!this._cal(s, ad, g * pay, { hiz, i, f: max(300, f / (1 + d / 60)), gec: sinir(d / SES_HIZI, 0.06, 1.5) })) return false; this._yer(s, x, y, z); return true; }
  /** Yeri olmayan tek ses: binilen aracın sesi, kendi adımın */
  _icTek(ad, g, e) { const s = this.tekIc.find(s => !s.a.isPlaying); return !!s && this._cal(s, ad, g, e); }
  _olaylar(h, saat, gunduz, d) {
    const S = this.sira, q = this.kul, R = Math.random, gelir = (ad, ort) => { if ((S[ad] -= h) > 0) return false; S[ad] = -Math.log(1 - R() * 0.95) * ort + 0.15; return true; }, ucus = d.durum === 'ucus' || d.durum === 'menu';
    const guv = this.K.guv * sinir(gunduz * 2, 0, 1) * (1 - yum(15, 50, this.yer)); if (guv > 0.05 && !ucus && gelir('kanat', 17 / guv)) { const a = R() * TAU, u = 5 + R() * 20; this._tek('kanat', { g: 0.6, x: q.x + Math.cos(a) * u, z: q.z + Math.sin(a) * u, y: this.zeminY + 1 + R() * 6, hiz: 0.93 + R() * 0.14, ref: 6, menzil: 70 }); }
    if (this.kent > 0.2 && this.yer < 90 && gelir('korna', 26 / this.kent / (0.25 + 0.75 * insanSaat(saat)))) { const a = R() * TAU, u = 110 + R() * 190; this._tek('korna', { g: 1.5, x: q.x + Math.cos(a) * u, y: this.zeminY + 1, z: q.z + Math.sin(a) * u, hiz: 0.96 + R() * 0.08, f: 6500, ref: 9, menzil: 420 }); }
    // yanından geçenlerin adımları: meydandaki en yakın iki yürüyen
    const I = this.o.meydan?.k; if (I && this.yer < 6 && !d.binek) { const G = this.gez; if (this.kare % 6 === 0) { let a = null, b = null, da = 150, db = 150; for (const k of I) { if (!k.v) continue; const u = (k.x - q.x) ** 2 + (k.z - q.z) ** 2; if (u < da) { b = a; db = da; a = k; da = u; } else if (u < db) { b = k; db = u; } } if (G[0].k !== a && G[1].k !== a) G[G[0].k === b ? 1 : 0].k = a; if (b && G[0].k !== b && G[1].k !== b) G[G[0].k === a ? 1 : 0].k = b; for (const g of G) if (g.k !== a && g.k !== b) g.k = null; } for (const g of G) if (g.k && (g.t -= h) <= 0) { g.t = 0.72 / g.k.v * (0.95 + R() * 0.1); this._tek('adim-tas', { g: 0.3 + 0.12 * R(), x: g.k.x, y: this.zeminY, z: g.k.z, hiz: 0.92 + R() * 0.2, ref: 2.2, menzil: 16, f: 9000 }); } }
  }

  // ---- binilen araba ve tramvay
  /** Dönen: dışarının sesi ne kadar geçer (gec) ve nereye kadar tiz (f). Araba kendi sayılarını b.ses = { devir, gaz, kayma (0-1), hiz (m/sn) } ile verir */
  _binek(b, h) {
    const o = this.oto, r = this.vagon, t = this.t, C = this.C ||= { gec: 1, f: 20000 }; C.gec = 1; C.f = 20000; const oto = b?.tur === 'araba' || b?.tur === 'otobus', tram = b?.tur === 'tram', q = this.kul, s = b?.ses || b, ic = b ? b.ic ?? b.icten ?? (hypot((b.x ?? q.x) - q.x, (b.z ?? q.z) - q.z) < (oto ? 2.3 : 17) && abs((b.y ?? q.y) - q.y) < 4.5) : false; this.icte = ic; const v = b ? abs(s.hiz ?? b.surat ?? b.hiz ?? 0) || 0 : 0;
    if (!oto) { o.gP.koy(0, t, 0.1); for (const ad of ['motor', 'gaz', 'fren', 'kabin']) o[ad].koy(0, 1, 0.1); this.motorKapali = o.basladi = o.kaydi = false; } else {
      if (!o.basladi) { o.basladi = true; if (t > this.motorBek + 1) this.motorBek = t; } const gz = sinir(s.gaz || 0, 0, 1); if (this.motorKapali && t > this.motorBek + 1.2 && gz > 0.05) this.motorKapali = false; o.basi += (gz - o.basi) * min(1, h * 7); const dv = sinir(s.devir ?? v / 45, 0, 1), cal = !this.motorKapali && t >= this.motorBek; o.dv = cal ? o.dv + (dv - o.dv) * min(1, h * 12) : o.dv * 0.8;
      const n = 330 + 4700 * o.dv, w = sinir(Math.log(n / 950) / Math.log(2200 / 950), 0, 1) * Math.PI / 2, hz = n / DEVIR.motor; /* rölantide motor, 2200 devirden sonra gaz kaydı */ o.motor.koy(cal ? Math.cos(w) * (0.7 + 0.3 * o.basi) + 1e-4 : 0, cal ? hz : hz * 0.6, 0.07); o.gaz.koy(cal ? 2.6 * Math.sin(w) * (0.5 + 0.5 * o.basi) * sqrt(n / 3000) : 0, n / DEVIR.gaz, 0.07); o.gP.koy(ic ? 0.9 : 1.2, t, 0.1); o.fP.koy(ic ? 1100 + 1600 * o.basi + 1500 * dv : 5000 + 5000 * o.basi, t, 0.08);
      const kay = sinir(abs(s.kayma || 0), 0, 1); o.fren.koy(yum(0.18, 0.75, kay) * (ic ? 0.7 : 1.4) * yum(0.2, 2, v + kay * 3), 0.88 + 0.14 * min(1.4, v / 14) + 0.06 * kay, 0.06); if (kay > 0.7 && v > 5 && !o.kaydi) { o.kaydi = true; this._icTek('lastik', ic ? 0.6 : 1.2, { f: ic ? 3500 : 12000 }); } else if (kay < 0.2) o.kaydi = false; o.kabin.koy((ic ? 1.5 : 0.7) * min(1.7, v / 22) ** 1.2, 0.8 + 0.25 * min(1.6, v / 22), 0.12); if (ic) { C.gec = 0.34; C.f = 750; }
    }
    if (!tram) { r.ses.koy(0, 1, 0.15); r.kapi = r.v = undefined; } else {
      const kp = sinir(b.kapi || 0, 0, 1), u = v / 10; r.ses.koy((0.28 + 1.25 * min(1.7, u) ** 1.2) * (ic ? 1 : 1.2), 0.82 + 0.2 * min(1.6, u), 0.15); r.f.koy(ic ? 2500 + 6000 * min(1, u + kp) : 9000, t, 0.2); if (ic) { C.gec = 0.42 + 0.45 * kp; C.f = 1000 + 9000 * kp; }
      if (kp < 0.98 && (r.kapi ?? kp) >= 0.98) this._zil(1); if (v > 0.3 && (r.v ?? v) <= 0.3) this._icTek('tram-kalkis', ic ? 0.55 : 0.9, { f: ic ? 2600 : 9000 }); r.kapi = kp; r.v = v;
    } return C;
  }
  /** Kapı uyarısı hem çağrıdan hem kapının hareketinden gelirse bir kez duyulur */
  _zil(guc) { if (this.t - (this.son.zil ?? -9) < 3.5) return false; if (!this._icTek('kapi-zili', 0.5 * guc, { f: this.icte ? 7000 : 11000 })) return false; this.son.zil = this.t; return true; }
  /** Bir kerelik sesler: 'korna', 'motor-ac', 'motor-kapa', 'araba-kapi', 'carpma', 'tram-kapi-kapa'. Kaydı olmayanlar ('tram-zil', 'tram-kapi-ac', 'anons') sessizdir. Dönen: ses çıktı mı */
  cal(ad, guc = 1) {
    if (!this.hazir || this.k.state !== 'running') return false; this.t = this.k.currentTime; guc = sinir(guc, 0, 2); const ic = this.icte; if (ad === 'tram-kapi-kapa') return this._zil(guc); if (ad === 'motor-kapa') { this.motorKapali = true; this.motorBek = this.t; return true; }
    const A = { korna: ['korna-araba', 1.5, ic ? 4500 : 11000], 'motor-ac': ['mars', 0.9, ic ? 2600 : 8000], 'araba-kapi': ['araba-kapi', 1.1, 8000], carpma: ['carpma', 1.8, 10000] }[ad]; if (!A) return false; const r = this._icTek(A[0], A[1] * guc, { f: A[2], hiz: ad === 'carpma' ? 0.92 + Math.random() * 0.16 : 1 }); if (!r && !this.T.has(A[0])) this.geciken.set(ad, [guc, this.t + 0.9]); if (ad === 'motor-ac') { this.motorKapali = false; this.motorBek = r ? this.t + 1.1 : this.t; } return r;
  }
  /** Kaydı o an yolda olan kapı, marş, korna sesi 0,9 sn içinde inerse yine çalınır */
  _gecikenler() { for (const [ad, [guc, son]] of [...this.geciken]) { if (this.k.currentTime > son) this.geciken.delete(ad); else if (this.cal(ad, guc)) this.geciken.delete(ad); } }
  /** Kendi adımın (ses.js çağırır); kayıt inene kadar sessizdir */
  adim(kos, sert) { if (!this.hazir) return true; this.t = this.k.currentTime; if (this.halida) { this._icTek('adim-cim', 0.13 * (0.85 + Math.random() * 0.3), { hiz: 0.8 + Math.random() * 0.08, f: 1300 }); return true; } this._icTek(sert && !this.cimde ? 'adim-tas' : 'adim-cim', (kos ? 0.62 : 0.36) * (0.85 + Math.random() * 0.3), { hiz: (kos ? 1.06 : 1) * (0.94 + Math.random() * 0.12), f: 11000 }); return true; }

  // ---- ezan: yalnız kayıt varsa. Tek okuyuş bütün minarelerden, her birinden uzaklığı kadar geç gelir
  _ezan(saat, duyar, akis = false) {
    const E = this.ezanlar; if (!E) return; const v = ezanVakti(saat, this.vakitler), e = this.ez; if (v !== this.okunan) { this.okunan = v; if (e && e.vakit !== v && !akis) { e.bit = true; this.ezanT = 0; } /* odada saat hızlı akar: başlayan ezan sonuna dek okunur */ if (v) this.ezanT = this.t + 3; } if (v && this.ezanT && this.t > this.ezanT && duyar) { this.ezanT = 0; const d = E[v] || E.hepsi; if (d) this._ezanBasla(v, d); }
    if (!this.ez?.vakit) return; const z = this.ez, q = this.kul; if (z.bit || z.oge.ended) { z.kz.gain.setTargetAtTime(0, this.t, 0.6); if (!z.kapa) z.kapa = this.t + (z.oge.ended ? 9 : 3); if (this.t > z.kapa) { z.oge.pause(); z.vakit = null; for (const m of z.ses) m.g.koy(0, this.t, 0.3); } if (z.bit) return; }
    for (const m of z.ses) { if (!m.c) { m.g.koy(0, this.t, 0.3); continue; } const d = this._yer(m, m.c.x, (this.o.zemin?.(m.c.x, m.c.z) || 0) + 28, m.c.z); m.g.koy(0.9 * (1 - yum(1100, 1600, d)), this.t, 0.4); m.f.koy(max(700, 9000 / (1 + d / 260)), this.t, 0.4); m.gec.koy(min(7.8, d / SES_HIZI + m.no * 0.45), this.t, 0.8); }
  }
  _ezanBasla(vakit, adres) {
    const k = this.k; let e = this.ez; if (!e) { if (typeof globalThis.Audio === 'undefined' && !this.o.ezanOge) return; e = this.ez = { oge: this.o.ezanOge?.() || new globalThis.Audio(), kz: this.kz(1), ses: [] }; k.createMediaElementSource(e.oge).connect(e.kz); for (let i = 0; i < 5; i++) { const g = k.createDelay(8), s = this._uc(60, 0.85, 'exponential', g); e.kz.connect(g); s.gec = new Par(g.delayTime, 0); s.no = i; e.ses.push(s); } }
    e.vakit = vakit; e.bit = false; e.kapa = 0; e.kz.gain.cancelScheduledValues(this.t); e.kz.gain.setTargetAtTime(1, this.t, 0.3); const C = ezanSirasi(this.o.camiler || [], this.kul.x, this.kul.z); e.ses.forEach((s, i) => { s.c = C[i] || null; if (s.c) s.gec.hemen(s.c.gec, this.t); }); if (e.adres !== adres) { e.adres = adres; e.oge.src = adres; } try { e.oge.currentTime = 0; } catch { /* henüz yüklenmedi */ } const s = e.oge.play(); s?.catch?.(h => { console.warn('ezan kaydı çalınamadı:', h.message); e.bit = true; });
  }
  /** ses.js duraklatınca: akan kayıt da durur */
  duraklat(d) { const e = this.ez; if (!e?.vakit) return; if (d) e.oge.pause(); else if (!e.bit && !e.oge.ended) e.oge.play()?.catch?.(() => {}); }
}
