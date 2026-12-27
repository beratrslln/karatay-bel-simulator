// Müzik çalıcı: repertuvar.js'teki notaları ses saatine dizer. İki yolu vardır: film(sahne, t) ara sahnenin saatine kilitlenir; cal(ad) oynanışta kendi ölçüsüyle döner, guc(v) ile çalgı eklenir çıkar.
// Her ara sahnenin kendi parçası vardır: sahnenin kesmeleri ve sözleri okunur (cizelge.js), notalar onlara göre dizilir. Sahne sürerken gelen cal, sus ve işaret istekleri sahne bitene dek bekletilir.
// Örnekler calgi.js'te hesaplanır: önce Worker'da, o açılmazsa 6 ms'lik dilimlerle kare aralarında. Hepsi 16 bitte bekler, ilk çalınacağı an açılır; nefesli ve yaylı cümleler çalınınca yeniden kapanır. Sıradaki parça beklerken böylece yarı yer tutar.
import { FILM, KESIK, FINAL, HEMEN, KANAL, MASA, ORNEK, PARCA, gerekenAdim, katAc, sahneParca, tavan, vurgu, vurguGereken } from './repertuvar.js'; import { avlu, sent, sikistir, sinir } from './calgi.js'; import { cizelge, imza } from './cizelge.js'; import { gorevMuzik } from './gorev-muzik.js'; import { sahneKur } from '../sinema.js';
export { FILM, KESIK, FINAL, KANAL, PARCA };
const { max, min, abs, floor } = Math, ILERI = 0.42, TAVAN_BAYT = 11.4e6; // açılmış örnekler sayılır; bir örnek en çok 0,6 MB: toplam 12 MB'ı geçmez
const bosta = () => new Promise(r => globalThis.document && !document.hidden && globalThis.requestAnimationFrame ? requestAnimationFrame(() => setTimeout(r, 0)) : setTimeout(r, 0));

/** Çalan bir parça: kendi masası (kanallar) ve kendi çıkışı vardır; söndürülünce iz bırakmadan toplanır */
class Calan {
  constructor(m, ad, T0, kat = 1) { const k = m.k, p = PARCA[ad] || { g: 1, u: 0.25, esik: [0] }; this.m = m; this.p = p; this.T0 = T0; this.K = new Map(); this.S = new Set(); this.kz = p.esik.map(e => katAc(e, 0)); this.kd = new Map(); this.kuru = k.createGain(); this.kuru.gain.value = p.g * kat; this.kuru.connect(m.kapi); this.yas = k.createGain(); this.yas.gain.value = p.g * kat; this.yas.connect(m.yGir); this.uz = new Set(); this.sira = []; this.i = 0; this.n = 0; this.olcu = 0; this.son = Infinity; }
  _kanal(ad) { let c = this.K.get(ad); if (c) return c; const k = this.m.k, a = { ...MASA[ad], ...this.p.masa?.[ad] }; c = k.createGain(); c.gain.value = a.g; let u = c; if (a.al) { const f = k.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = a.al; f.Q.value = -3.0103; u.connect(f); u = f; } const p = k.createStereoPanner(), y = k.createGain(); p.pan.value = a.pan; y.gain.value = a.y; u.connect(p); p.connect(this.kuru); p.connect(y); y.connect(this.yas); this.K.set(ad, c); return c; }
  /** Katmanlı parçada her katman, girdiği her kanalda ayrı bir düğmeden geçer: uzun sesler çalarken de açılıp kapanır */
  _kat(i, ad) { if (this.p.esik.length < 2) return this._kanal(ad); const a = i + ad; let g = this.kd.get(a); if (!g) { g = this.m.k.createGain(); g.gain.value = this.kz[i]; g.kat = i; g.connect(this._kanal(ad)); this.kd.set(a, g); } return g; }
  /** Bir olayı çalar. T: parçanın 0 anının ses saatindeki yeri. Geç kalınmışsa ya da film ortasından girilmişse uzun ses kaldığı yerden sürer, kısa ses atlanır */
  ver(e, T) {
    const m = this.m, k = m.k, an = k.currentTime; if (e.a === 'kes') { m._kes(T + e.t, e.u); return; } if (e.a === 'kis') { m._kis(T + e.t, e.u, e.g); return; } if (e.u < 3 && this.kz[e.kat] < 1e-3 && this.p.esik.length > 1) return; const b = m._tampon(e.a); if (!b) { m.eksik++; return; } const O = ORNEK[e.a]; let t = T + e.t, bas = e.bas || 0, gir = e.gir || 0; const bit = t + e.u, gec = an + 0.004 - t;
    if (gec > 0) { if (gec > 0.03 && e.u - gec < 0.4 || !O.dongu && gec * e.h > b.duration - 0.05) return; if (gec > 0.03) { bas += gec * e.h; gir = max(0.06, gir - gec); } t = an + 0.004; }
    const s = k.createBufferSource(), g = k.createGain(), P = s.playbackRate, z = g.gain; s.buffer = b; P.value = e.h; if (e.kay && gec <= 0.03) { const [a, q, u] = e.kay; P.setValueAtTime(e.h * sent(a), t); P.setValueAtTime(e.h * sent(a), t + q); P.linearRampToValueAtTime(e.h, t + q + u); }
    if (O.dongu) { s.loop = true; bas %= b.duration; } if (gir) { z.value = 0; z.setValueAtTime(0, t); z.linearRampToValueAtTime(e.g, t + gir); } else z.value = e.g; const cik = e.cik || 0.05; let son = 0; if (O.dongu || b.duration / e.h > e.u) { if (gir) z.setValueAtTime(e.g, max(bit, t + gir)); z.setTargetAtTime(0, max(bit, t + gir), cik); son = max(bit, t + gir) + cik * 7; }
    s.connect(g); g.connect(this._kat(e.kat, e.k)); s.start(t, bas); if (son) s.stop(son); const r = O.dongu && e.u > 1 && { s, z, e, bit: max(bit, t + gir), alt: t + gir, cik }; if (r) this.uz.add(r); m.calinan++; this.S.add(s); s.onended = () => { g.disconnect(); this.S.delete(s); if (r) this.uz.delete(r); if (O.cumle) m._birak(e.a); }; if (O.cumle) m._tut(e.a);
  }
  /** Döngülü parça: ölçü başlarında katmanları ayarlar, sırası gelen notaları dizer */
  isle(simdi) {
    const p = this.p, m = this.m; if (!p.tur) return; const uc = simdi + ILERI + m.gecPay;
    for (let T = this.T0 + this.olcu * p.olcu; T < uc && T < this.son; T = this.T0 + ++this.olcu * p.olcu) p.esik.forEach((e, i) => { const h = katAc(e, m.g), v = this.kz[i] + sinir(h - this.kz[i], -0.5, 0.55); if (v === this.kz[i]) return; this.kz[i] = v; for (const g of this.kd.values()) if (g.kat === i) g.gain.setTargetAtTime(v, max(T, simdi), 0.12); });
    while ((!this.n || p.dongu) && this.T0 + this.n * p.sure < uc + 1.4) { const T = this.T0 + this.n * p.sure; for (const e of (!p.dongu && m.N[p.ad]) || p.tur(this.n)) this.sira.push({ e, T, t: T + e.t }); this.sira.splice(0, this.i); this.i = 0; this.sira.sort((a, b) => a.t - b.t); this.n++; }
    while (this.i < this.sira.length && this.sira[this.i].t < uc) { const o = this.sira[this.i++]; if (o.t < this.son - 0.002) this.ver(o.e, o.T); } if (!p.dongu && this.i >= this.sira.length && simdi > this.T0 + p.sure + 1) this.bitti = 1;
  }
  /** Film saati ses saatinin gerisinde kaldıkça (yavaş kare) çalan uzun seslerin sonunu filmin yeni yerine taşır */
  uzat(T) { const an = this.m.k.currentTime; for (const r of this.uz) { const y = T + r.e.t + r.e.u; if (r.bit < an + 0.03 || y < r.bit + 0.02 || r.bit <= r.alt) continue; r.z.cancelScheduledValues(r.bit); r.z.setValueAtTime(r.e.g, y); r.z.setTargetAtTime(0, y, r.cik); r.s.stop(y + r.cik * 7); r.bit = y; } }
  /** Geç kalan parça yumuşak girer */
  gir(sn) { const t = this.m.k.currentTime; for (const g of [this.kuru.gain, this.yas.gain]) { const v = g.value; g.setValueAtTime(0, t); g.linearRampToValueAtTime(v, t + sn); } }
  sondur(sn, t = this.m.k.currentTime) { this.son = min(this.son, t); this.sonen = 1; for (const g of [this.kuru.gain, this.yas.gain]) { g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + sn); } clearTimeout(this.z); this.z = setTimeout(() => this.topla(), max(0, t - this.m.k.currentTime + sn) * 1000 + 150); }
  topla() { for (const s of this.S) try { s.stop(); } catch { /* başlamamış */ } this.S.clear(); this.kuru.disconnect(); this.yas.disconnect(); this.bitti = 1; this.m.L = this.m.L.filter(c => c !== this); }
}

export class Muzik {
  /** k: AudioContext, cikis: bağlanacağı düğüm. yanki verilmezse müzik kendi yankısını (taş avlu) kurar; filmdeki sessizlik ancak böyle gerçekten sessizdir, dışarıdan verilen yankının kuyruğu kesilemez. isci: false → Worker kullanma */
  constructor({ k, cikis, yanki = null, isci = true, hafif = false }) {
    this.hafif = hafif; /* telefon: yankı 1 saniyede söner, notalar daha erken dizilir */ this.k = k; this.isci = isci; this.L = []; this.g = 0; this.D = new Map(); this.tutulan = new Map(); this.bek = new Map(); this.say = {}; this.f = null; this.calinan = this.eksik = 0; this.enUzunDilim = 0; this.gecPay = 0; this.korunan = []; this.ger = {}; this.N = {}; this.Cz = {}; this.im = {}; this.cozum = new WeakMap(); this.ertelenen = null;
    const kz = v => { const g = k.createGain(); g.gain.value = v; return g; }; this.ana = kz(0.5); this.kapi = kz(1); const t = k.createWaveShaper(); t.curve = Float32Array.from({ length: 4097 }, (_, i) => tavan(i / 1024 - 2)); this.kisK = kz(1); this.kapi.connect(this.kisK); this.kisK.connect(this.ana); this.ana.connect(t); this.son = kz(1); t.connect(this.son); this.son.connect(cikis || k.destination); this.yGir = kz(1); if (yanki) this.yGir.connect(yanki); this.disYanki = yanki;
  }
  /** Müziğin genel düzeyi (ayarlardaki sürgü) */
  duzey(v, sn = 0.3) { this.son.gain.setTargetAtTime(v, this.k.currentTime, sn / 3); }
  /** Örneklerin bellekteki yeri (MB) */
  bellek() { return this._sakli() / 1e6; }
  _sakli() { let b = 0; for (const o of this.D.values()) b += (o.x ? o.x.byteLength : 0) + (o.b ? o.b.length * 4 : 0); return b; }
  hazirMi(ad) { const G = this.ger[ad]; return !!G && G.every(a => this.D.has(a)); }
  /** Parça adı ya da ara sahnenin kendisi → { ad, C: çizelge, im }. Kendi parçası olmayan sahne muzik alanındakini, o da yoksa filmi çalar */
  _coz(s) { if (typeof s === 'string') return { ad: s }; let q = this.cozum.get(s); if (!q) { const ad = sahneParca(s.ad); let C = null; if (ad) try { C = cizelge(s.cekim[0].bas === undefined ? sahneKur(s) : s, s.ad); } catch (h) { C = null; console.warn('müzik:', s.ad, h.message); } /* çizelgesi okunamayan sahne müziksiz sürer */ q = C ? { ad, C, im: imza(C) } : { ad: ad || s.muzik === false ? null : PARCA[s.muzik] ? s.muzik : 'film' }; this.cozum.set(s, q); } if (q.C && this.im[q.ad] !== q.im) { this.im[q.ad] = q.im; this.Cz[q.ad] = q.C; delete this.N[q.ad]; delete this.ger[q.ad]; } return q; }
  /** Ara sahne şu an oynuyor mu? */
  _sahnede() { const f = this.f; return this.kurulan ||  !!f && !f.bit && !!PARCA[f.ad].sahne && this.k.currentTime - f.an < 0.3; }
  /** Sıradaki sahnenin müziğini oyun sürerken hazırlar; sahne açılınca beklenmez */
  sahneIste(ad) { return import(`../sahne/${ad}.js`).then(m => this.hazirla(m.default)).catch(() => {}); }
  /** Yönetmen sahneyi açarken, kurmadan önce çağırır: oynanışın müziği çekilir; sahne kurulurken istenen parça sahnenin sonunu bekler */
  sahneBasla(s) { const { ad } = this._coz(s); if (!ad || !PARCA[ad].sahne) return; this._sus(1.2); this.kurulan = true; this.hazirla(s, { acil: true }).catch(() => {}); }
  /** Parçanın çalgılarını üretir. s: parça adı ya da sahne. Oyun sürerken çağrılabilir; aynı parça iki kez istenirse aynı söz döner */
  hazirla(sahne, { dilim = 6, acil = false } = {}) { const { ad } = this._coz(sahne); if (!ad) return Promise.resolve(); if (acil) this.acil = ad; let s = this.bek.get(ad); if (s) return s; this.korunan = [ad, ...this.korunan.filter(a => a !== ad)].slice(0, 2); s = this.zincir = (this.zincir || Promise.resolve()).catch(() => {}).then(() => this._hazirla(ad, dilim)); s = s.finally(() => this.bek.delete(ad)); this.bek.set(ad, s); return s; }
  async _hazirla(ad, dilim) {
    const yk = () => !this.disYanki && !this.konv; if (this.hazirMi(ad) && !yk()) return; await (this.isci && globalThis.Worker ? this._isciyle(ad, yk()).catch(() => this._dilimle(ad, yk(), dilim)) : this._dilimle(ad, yk(), dilim));
  }
  _isciyle(ad, yk) { return new Promise((r, h) => { let w; try { w = new Worker(new URL('./calgi-isci.js', import.meta.url), { type: 'module' }); } catch (e) { h(e); return; } let n = 1; const bit = () => { if (!--n) { w.terminate(); r(); } }; w.onerror = e => { w.terminate(); h(e); }; w.onmessage = ({ data: o }) => { if (o.a === 'nota') { this.ger[ad] = o.G; if (o.N) this.N[ad] = o.N; n += o.n; for (const a in o.M) ORNEK[a] ||= o.M[a]; } else if (o.a === 'avlu') { this._yankiKur([o.x, o.y]).then(bit, h); return; } else this._koy(o.a, o.x); bit(); }; w.postMessage({ ad, C: this.Cz[ad], var: [...this.D.keys()], hz: yk ? this.k.sampleRate : 0 }); }); }
  async _dilimle(ad, yk, dilim) {
    let t0 = performance.now(); const calis = async g => { for (;;) { const s = g.next(); if (s.done) return s.value; const t = performance.now(); if (dilim && t - t0 > dilim) { this.enUzunDilim = max(this.enUzunDilim, t - t0); await bosta(); t0 = performance.now(); } } };
    const p = PARCA[ad]; if (!p.dongu) this.N[ad] = p.adim ? await calis(p.adim()) : p.tur(0, this.Cz[ad]); this.vg ||= vurguGereken(); const L = this.ger[ad] ||= [...new Set([...await calis(gerekenAdim(ad, this.N[ad])), ...this.vg])]; if (yk) { await this._yankiKur(await calis(avlu({ hz: this.k.sampleRate }))); t0 = performance.now(); } for (const a of L) { if (this.D.has(a)) continue; const x = await calis(ORNEK[a].uret()); this._koy(a, sikistir(x)); }
  }
  /** Yankı birer saniyelik parçalarla kurulur: Chrome 3 saniyelik yankıyı tek seferde 17–27 ms'de hazırlıyor, o karede oyun takılırdı. Gecikmeler tam saniye olduğundan parçalar örneği örneğine birleşir */
  async _yankiKur(X) { if (this.konv) return; const k = this.k, hz = k.sampleRate; if (this.hafif && X[0].length > hz) X = X.map(x => { const y = x.slice(0, hz), n = Math.round(hz * 0.35); for (let i = 0; i < n; i++) y[hz - n + i] *= 0.5 + 0.5 * Math.cos(Math.PI * i / n); return y; }); const L = X[0].length, d = k.createGain(); this.konv = []; d.gain.value = 0.9; d.connect(this.kapi); for (let i = 0; i * hz < L; i++) { if (i) await bosta(); const n = min(hz, L - i * hz), b = k.createBuffer(2, n, hz); X.forEach((x, j) => b.copyToChannel(x.subarray(i * hz, i * hz + n), j)); const c = k.createConvolver(); c.normalize = false; c.buffer = b; if (i) { const g = k.createDelay(i + 1); g.delayTime.value = i; this.yGir.connect(g); g.connect(c); } else this.yGir.connect(c); c.connect(d); this.konv.push(c); } }
  _koy(a, x) { this.D.set(a, { x, b: null }); this._yerAc(); }
  _tampon(a) { const o = this.D.get(a); if (!o) return null; if (!o.b) { const b = o.b = this.k.createBuffer(1, o.x.length, ORNEK[a].hz), y = b.getChannelData(0); for (let i = 0; i < y.length; i++) y[i] = o.x[i] / 32767; o.x = null; this._yerAc(); return b; } return o.b; }
  /** Açılmış örneği yeniden 16 bite indirir (gidiş dönüş kayıpsızdır); çalmakta olan kaynak kendi tamponunu tutar */
  _indir(a) { const o = this.D.get(a); if (!o?.b || this.tutulan.get(a) > 0) return; if (!o.x) { const X = o.b.getChannelData(0), y = o.x = new Int16Array(X.length); for (let i = 0; i < y.length; i++) y[i] = Math.round(X[i] * 32767); } o.b = null; }
  /** Sahnenin çalgıları ne zaman lazım: kul: her örneğin [ilk, son] saniyeleri, son: uzun süre (6 sn) ya da bir daha çalmayacağı anlar */
  _zaman(f, L) { const S = new Map(), A = f.son = [], K = f.kul = new Map(); f.si = 0; f.biten = new Set(); for (const e of L) { if (!ORNEK[e.a]) continue; const z = S.get(e.a), b = e.t + e.u + (e.cik || 0) * 7; if (z !== undefined && e.t - z > 6) A.push([z + 0.3, e.a]); S.set(e.a, max(z ?? 0, b)); if (!K.has(e.a)) K.set(e.a, []); K.get(e.a).push(e.t, b); } for (const [a, z] of S) A.push([z + 0.3, a, 1]); A.sort((a, b) => a[0] - b[0]); }
  /** Boşta kalan örnek 16 bite iner, çağrı başına bir tane; bir daha çalmayacak olan yer daralınca bırakılır */
  _kapat(f, t) { while (f.si < f.son.length && f.son[f.si][0] < t) { const [, a, biten] = f.son[f.si++]; if (biten) f.biten.add(a); if (this.D.get(a)?.b && !this.L.some(c => c !== f.c && !c.sonen && this.ger[c.p.ad]?.includes(a))) { this._indir(a); return; } } }
  _calan(ad, T0) { const c = new Calan(this, ad, T0); this.L.push(c); return c; }
  _tut(a) { this.tutulan.set(a, (this.tutulan.get(a) || 0) + 1); }
  _birak(a) { const n = this.tutulan.get(a) - 1; this.tutulan.set(a, n); if (!n) this._indir(a); }
  /** Bellek sınırı. Sırayla: hiçbir parçada geçmeyenler atılır (önce uzun cümleler); çalmayan parçaların açık kalmış örnekleri 16 bite iner; yine sığmazsa önceki hazırlanan parça bırakılır, sırası gelince yeniden üretilir. Çalan, açılmak üzere olan (acil) ve en son istenen parçaya dokunulmaz */
  _yerAc() {
    const dolu = () => this._sakli() >= TAVAN_BAYT; if (!dolu()) return; const al = L => { const S = new Set(this.vg ||= vurguGereken()); for (const ad of L) { const B = this.f?.c && ad === this.f.ad ? this.f.biten : null; for (const a of this.ger[ad] || []) if (!B?.has(a)) S.add(a); } return S; }, calan = [...this.L.filter(c => !c.sonen && !(c === this.f?.c && this.f.bit)).map(c => c.p.ad), this.f && !this.f.bit ? this.f.ad : null], at = kal => { for (const c of [1, 0]) for (const a of [...this.D.keys()]) if (!kal.has(a) && !!ORNEK[a].cumle === !!c && !(this.tutulan.get(a) > 0)) { this.D.delete(a); if (!dolu()) return true; } };
    if (at(al([...this.korunan, ...calan, this.acil]))) return; const C = al(calan); for (const a of this.D.keys()) if (!C.has(a)) { this._indir(a); if (!dolu()) return; }
    if (this.f?.c) for (const [a, K] of this.f.kul) { if (!this.D.get(a)?.b || this.vg.includes(a) || this.L.some(c => c !== this.f.c && !c.sonen && this.ger[c.p.ad]?.includes(a))) continue; let yakin = false; for (let i = 0; i < K.length && !yakin; i += 2) yakin = K[i] < this.f.t + 2 && K[i + 1] > this.f.t - 0.3; if (!yakin) { this._indir(a); if (!dolu()) return; } }
    for (const ad of this.korunan.slice(1).reverse()) if (!calan.includes(ad) && ad !== this.acil && !this.bek.has(ad)) { this.korunan = this.korunan.filter(q => q !== ad); if (at(al([...this.korunan, ...calan, this.acil]))) return; }
    const c = this.simdiki; if (this.istek && c && !c.sonen && c.p.ad !== this.istek) { c.sondur(1.2); this._yerAc(); } /* ikisi birden sığmıyorsa çalan, yerine geleceği beklemeden söner */
  }

  // ---- film saati
  /** Her karede çağrılır: ad parçası, filmin t. saniyesindedir. Önündeki ~0,4 saniyeyi dizer. Film durur, atlar ya da film() çağrılmaz olursa susar; saat yeniden yürüyünce o andaki yerinden yumuşak girer, hiçbir nota iki kez çalmaz.
   *  Zayıf telefonda filmin saati gerçek saatten yavaş yürür (oyun karesi en çok 0,05 sn sayar): müzik kesilmez, sahnenin saatine uyup ağırlaşır, uzun seslerin sonu uzar */
  film(sahne, t) {
    const { ad } = this._coz(sahne), k = this.k, an = k.currentTime; if (!ad || typeof sahne === 'string' && this._sahnede() && ad !== this.f?.ad) return false; /* sahnenin içinden istenen parça, sahnenin müziğinde zaten vardır */ if (k.state === 'suspended') return false; if (!this.hazirMi(ad) && !(this.f?.ad === ad && this.f.c)) { if (this.gecen !== ad) { this.gecen = ad; this.hazirla(sahne).catch(() => {}); } return false; } let f = this.f; if (!f || f.ad !== ad) { this._sus(0.25); this.kurulan = false; f = this.f = { ad, c: null, t, an, F: 0, yum: this.gecen === ad && t > 1 }; this.gecen = null; this.N[ad] ||= PARCA[ad].tur(0, this.Cz[ad]); } // ekran da kareyi biraz geç gösterir, hoparlörün gecikmesinden o kadarı düşülür
    const pay = min(0.12, max(0, (k.outputLatency || 0) - 0.016)), F = an - t - pay, ara = an - f.an, adim = t - f.t, yurudu = adim > 0 && adim < ara + 0.35 && ara > 0; f.t = t; f.an = an; f.ara = max(min(ara, 1), (f.ara || 0) * 0.95); if (yurudu) f.agir = (f.agir || 1) * 0.9 + 0.1 * min(4, ara / adim); if (f.c && yurudu && F - f.F > 0.06 && F - f.F < 0.9) { f.F = F - 0.06; f.c.uzat(f.F); for (const [e, n] of [[f.kis, '_kis'], [f.kes, '_kes']]) if (e && f.F + e.t + e.u > an + 0.05) { (n === '_kis' ? this.kisK : this.kapi).gain.cancelScheduledValues(an); this[n](f.F + e.t, e.u, e.g); } }
    if (f.c && abs(F - f.F) > 0.09) { f.c.sondur(0.04); this._kapiAc(an + 0.05); this._kisAc(); f.c = null; f.bek = an + 0.03; }
    if (!f.c) { f.kis = f.kes = null; if (!yurudu && t > 0.05 || an < (f.bek || 0)) return false; f.c = new Calan(this, ad, F); f.F = F; f.bit = 0; if (t > 0.3) f.c.gir(f.yum ? 0.9 : 0.25); f.yum = 0; this._zaman(f, this.N[ad]); this.L.push(f.c); const L = this.N[ad]; f.i = 0; while (f.i < L.length && L[f.i].t < t - 0.03) { const e = L[f.i++]; if (e.a === 'kis' ? e.t + e.u > t : e.t + e.u > t + 0.4 && (e.u > 1.5 || e.a === 'kes')) this._ver(e, F); } this._bak(); } else f.F += (F - f.F) * 0.04;
    const L = this.N[ad]; const uc = t + max(ILERI, min(1.4, f.ara * 1.6 + 0.2)); const ag = f.agir > 1.06 ? f.agir - 1 : 0; /* film ağır yürüyorsa öndeki notalar o hızla dizilir: kesmeye vuruş yine denk gelir */ while (f.i < L.length && L[f.i].t < uc) { const e = L[f.i++]; this._ver(e, f.F + ag * max(0, e.t - t)); } this._kapat(f, t); return true;
  }
  /** Filmin bir olayı; son çekilme ve susuş, saat kayarsa yeniden kurulsun diye akılda tutulur */
  _ver(e, T) { if (e.a === 'kis' || e.a === 'kes') this.f[e.a] = e; this.f.c.ver(e, T); }
  _kes(T, u) { const g = this.kapi.gain, an = this.k.currentTime; if (T + u <= an) return; if (T <= an) g.setValueAtTime(0, an); else { g.setValueAtTime(1, T); g.linearRampToValueAtTime(0, T + 0.02); } g.setValueAtTime(1, T + u); this.kesik = T + u; }
  /** Söz varken müziği yumuşakça çeker (kat: g), söz bitince bırakır */
  _kis(T, u, g) { const p = this.kisK.gain, an = this.k.currentTime; if (T + u <= an) return; p.setTargetAtTime(g, max(T, an), 0.12); p.setTargetAtTime(1, T + u, 0.3); }
  _kisAc() { const p = this.kisK.gain, an = this.k.currentTime; p.cancelScheduledValues(an); p.setTargetAtTime(1, an, 0.15); }
  _kapiAc(t) { if (!(this.kesik > this.k.currentTime)) return; const g = this.kapi.gain; g.cancelScheduledValues(this.k.currentTime); g.setValueAtTime(1, t); this.kesik = 0; }

  // ---- oynanış
  /** Parçayı döndürmeye başlar. Çalan varsa onun ölçü başını bekler, gecis saniyede yer değiştirir. hemen: beklemeden */
  /** Hikâyenin adımı değişince, adım kurulmadan önce çağrılır: o adımın müziği başlar, görevin genel adları kendi parçasına çevrilir, yaklaşan sahnenin müziği hazırlanır. Görevsiz çağrılınca çeviri biter */
  gorev(g, i) { if (!g) { this.takma = null; return; } const q = gorevMuzik(g, i); if (!i) this.basaAl(); this.takma = q.takma; if (q.cal) this.cal(q.cal[0], { gecis: 3, guc: q.cal[1] }); if (q.sahne) this.sahneIste(q.sahne); }
  cal(ad, { gecis = 1.5, hemen = false, guc } = {}) { ad = this.takma?.[ad] || ad; if (guc !== undefined) this.g = guc; if (this._sahnede()) { this.ertelenen = [ad, { gecis, guc }]; return this.hazirla(ad).catch(() => {}); } if (this.simdiki?.p.ad === ad && !this.simdiki.sonen) { this.no = (this.no || 0) + 1; this.istek = null; return Promise.resolve(); } const no = this.no = (this.no || 0) + 1; this.istek = ad; return this.hazirla(ad).then(() => { if (no !== this.no) return; this.istek = null; const an = this.k.currentTime, e = this.simdiki; let T = an + 0.08; if (this.f) { const c = this.f.c, zf = c?.p.izgara, z = typeof zf === 'function' ? zf(this.Cz[c.p.ad]) : zf; if (z && !hemen) { T = this.f.F + z + Math.ceil((an + 0.6 - this.f.F - z) / c.p.olcu) * c.p.olcu; } /* filmin sonundaki kürek, ölçüsü bozulmadan oynanışın küreğine döner */ c?.sondur(gecis, T); this._kapiAc(an); this._kisAc(); this.f = null; } if (e && !e.sonen && !e.bitti) { if (!hemen) T = e.T0 + Math.ceil((an + 0.15 - e.T0) / e.p.olcu) * e.p.olcu; e.sondur(gecis, T); } const c = this.simdiki = new Calan(this, ad, T); c.kz = c.p.esik.map(x => katAc(x, this.g)); this.L.push(c); this._bak(); }).catch(h => console.warn('müzik:', ad, h.message)); }
  /** Oynanışın gerginliği 0…1: katmanlar ölçü başında girer çıkar */
  guc(v) { this.g = sinir(v, 0, 1); }
  /** Yönetmen sahneyi kapatınca çağırır: sahne sürerken istenen parça şimdi başlar */
  dur() { this.kurulan = false; this.acil = null; if (this.f) this.f.bit = 1; const e = this.ertelenen; this.ertelenen = null; if (e) this.cal(...e); }
  /** Bir sonraki vuruşa oturan işaret: nokta (ezginin sıradaki notası), basari, olmadi, bolum, kurek. O an çalanlar (HEMEN): iz (ipucu yazıldı), olcer ve olcer-son ({ i: 0…6 }: haritanın cümlesi ses ses kurulur, eksile eksile biter), canli (cümlenin tamamı). i: sıradaki yerine bu ses. 'kes' müziği o an keser */
  vurgu(ad, { i } = {}) { if (ad === 'kes') { this.sus(0.03); return; } if (!HEMEN.has(ad) && this._sahnede()) return; const c = this.f?.c || this.simdiki, an = this.k.currentTime, u = c?.p.u || 0.25, T0 = this.f?.c ? this.f.F : c?.T0 ?? an; this.vg ||= vurguGereken(); if (this.vg.some(a => !this.D.has(a))) return; const T = !HEMEN.has(ad) && c && !c.bitti && !c.sonen ? T0 + Math.ceil((an + 0.02 - T0) / u) * u : an + 0.02; if (!this.v || this.v.bitti) { this.v = new Calan(this, null, 0, 1.15); this.L.push(this.v); } const n = this.say[ad] = i ?? (this.say[ad] ?? -1) + 1; for (const e of vurgu(ad, n)) this.v.ver(e, T); return T; }
  /** Sayaçları başa alır (yeni görevde ezgi ilk notadan başlasın) */
  basaAl() { this.say = {}; }
  /** Her şeyi sn saniyede susturur */
  sus(sn = 1) { this.ertelenen = null; if (!this._sahnede()) this._sus(sn); } // sahne kendi susuşunu bilir
  _sus(sn) { this.no = (this.no || 0) + 1; this.istek = null; for (const c of this.L) if (!c.sonen) c.sondur(sn); this.f = null; this.simdiki = null; this.v = null; this._kapiAc(this.k.currentTime + sn); this._kisAc(); }
  /** Kendi saati: 90 ms'de bir önündeki notaları dizer; film() 0,3 sn çağrılmazsa filmi susturur */
  _bak() {
    clearTimeout(this.z); if (!this.L.length) return; const an = this.k.currentTime; this.gecPay = globalThis.document?.hidden ? 1.2 : this.hafif ? 0.5 : 0; if (this.f?.c && an - this.f.an > max(0.3, min(1.3, this.f.ara * 2.2))) { this.f.c.sondur(this.f.bit ? 1.4 : 0.05); this._kapiAc(an + 0.06); this._kisAc(); this.f.c = null; }
    for (const c of this.L) if (c === this.simdiki || c.p.tur && c !== this.f?.c && !c.sonen) c.isle(an); if (this.simdiki?.bitti) { this.simdiki.topla(); this.simdiki = null; } this.z = setTimeout(() => this._bak(), 90);
  }
}
