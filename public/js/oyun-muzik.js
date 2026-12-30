// Hikâye dışındaki müzik ve araç radyosu: oyunun hâline bakar, parçayı seçer. Çalan hikaye/muzik/muzik.js'tir; hikâye de aynı örneği kullanır (ses.muzikAl), böylece iki müzik üst üste binmez ve bir çalgı iki kez üretilmez.
//   const M = new OyunMuzik({ ses, ayar, sakla, yaz });   her karede M.bak(durum, d);   T tuşu ve düğme: M.kanal()
//   d: { binek: 'araba' | 'tram'…, hikaye: açık mı, serbest: terfiden sonraki serbest oyun mu, gunduz: 0…1, surat: m/sn }   yaz({ ad, parca }): kanalın ekrandaki yazısı, null: sil
const { min, max } = Math, lin = (p, v, t, sn) => { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + sn); };
/** Serbest dolaşmada müzik arada susar, şehir yalnız kalır: [çalma, susma] saniye */
export const DINLEN = { ucus: [190, 40], yuruyus: [150, 70], tramvay: [150, 50], sabah: [150, 60], gece: [150, 60] };
/** Oyunun hâli → parça; arabada 'radyo'. undefined: olduğu gibi kalsın (duraklatma, harita), null: müzik hikâyenindir */
export const parcaSec = (durum, { binek, hikaye, serbest, gunduz = 1 } = {}) => durum === 'film' ? null : hikaye ? serbest && durum === 'yaya' ? gunduz > 0.3 ? 'sabah' : 'gece' : serbest && durum !== 'yaya' ? undefined : null : durum === 'menu' || durum === 'gez' ? 'menu' : durum === 'ucus' ? 'ucus' : durum === 'yaya' ? binek ? binek === 'araba' ? 'radyo' : binek === 'ucak' ? 'ucus' : 'tramvay' : 'yuruyus' : undefined;
const getir = () => Promise.all([import('./hikaye/muzik/muzik.js'), import('./hikaye/muzik/repertuvar.js')]).then(([a, b]) => ({ Muzik: a.Muzik, PARCA: b.PARCA, KANAL: b.KANAL }));

export class OyunMuzik {
  constructor({ ses, ayar = {}, sakla = () => {}, yaz = () => {}, yukle = getir }) { Object.assign(this, { ses, ayar, sakla, yaz, yukle, h: undefined, m: null, Z: null, no: 0, sira: [], bit: Infinity }); ses.muzikAl = M => this._kur(M); }
  /** Tek müzik örneği. Çıkışı ikiye ayrılır: düz yol ve arabanın hoparlörü (pes ve tiz ucu kesik, ortası hafif önde) */
  _kur(M) {
    const k = this.ses.k; if (this.m || !k || !M) return this.m; const kz = v => { const g = k.createGain(); g.gain.value = v; return g; }, sz = (type, f, Q, g = 0) => { const s = k.createBiquadFilter(); s.type = type; s.frequency.value = f; s.Q.value = Q; if (g) s.gain.value = g; return s; }, son = this.ses.muzKz;
    const gir = kz(1), h = [sz('highpass', 130, 0.7), sz('peaking', 1500, 0.8, 3), sz('lowpass', 6800, 0.7)]; this.duz = kz(1); this.rad = kz(0); gir.connect(this.duz); this.duz.connect(son); gir.connect(h[0]); h[0].connect(h[1]); h[1].connect(h[2]); h[2].connect(this.rad); this.rad.connect(son); return this.m = new M({ k, cikis: gir, hafif: !!this.ses.hafif });
  }
  /** Çalıcıyı verir, daha kurulmadıysa kurar. Ses açılmadıysa null: ara sahne müziği beklemeden açılır */
  async al() { if (!this.ses.k) return null; this.Z ||= await this.yukle(); return this._kur(this.Z.Muzik); }
  /** Her karede: hâl değiştiyse parçayı değiştirir, değişmediyse yalnız saate bakar */
  bak(durum, d = {}) {
    const k = this.ses.k; if (!k || k.state !== 'running') return; if (durum === 'film' && d.yonet?.acik && !d.yonet.muzik && !this.ist) { this.ist = true; this.al().then(m => { if (d.yonet.acik) d.yonet.muzik = m; }).catch(() => {}).then(() => { this.ist = false; }); } /* ses film sürerken açıldıysa müzik filme sonradan katılır */ const h = this.ses.muzik === false && (!d.hikaye || d.serbest) ? '' : parcaSec(durum, d); if (h === undefined) return; const t = k.currentTime; if (h !== this.h) { this._gec(h, t); return; } if (!h) return;
    if (h === 'radyo') { if (t > this.bit) this._parca(1); else if (t > this.bit - 12 && !this.on) { this.on = 1; this.m?.hazirla(this._yer(1)[0]).catch(() => {}); } return; }
    const D = DINLEN[h]; if (D && this.calar && t > this.z + D[0]) { this.calar = false; this.z = t; this.m?.sus(7); } else if (D && !this.calar && t > this.z + D[1]) { this.calar = true; this.z = t; this._cal(h, 5); }
    if (D && t > this.gt) { this.gt = t + 0.6; this.m?.guc(h === 'ucus' ? min(1, max(0, ((d.surat || 0) - 70) / 170)) : t > this.z + 45 ? 0.7 : 0.2); }   // uçuşta sürat, yürürken zaman çalgı ekler
  }
  _gec(h, t) {
    const once = this.h; this.h = h; this.no++; if (h) this.m?.gorev?.(); this.bit = Infinity; if (once === 'radyo') { this._cizirti(0); this.yaz(null); } if (this.m) { const c = this.ses.k.currentTime, r = h === 'radyo'; lin(this.duz.gain, r ? 0 : 1, c, r ? 0.1 : 0.5); lin(this.rad.gain, r ? 1.1 : 0, c, r ? 0.1 : 0.5); }
    if (!h) { const a = this.m?.simdiki?.p.ad; if (a && !this.m.f && (h === '' || a === this.benim)) this.m.sus(1.2); return; }   // hikâye kendi parçasını başlattıysa dokunulmaz
    if (h === 'radyo') { this._ac(true); return; } this.calar = true; this.z = t; this.gt = t + 1; this._cal(h, once === undefined ? 0.1 : 2.5, { guc: h === 'menu' ? 1 : 0.2 });
  }
  /** Parçayı hazırlayıp çalar. Bu arada başka bir şey istendiyse false */
  async _cal(ad, gecis, ek) { const no = ++this.no; this.benim = ad; try { this.Z ||= await this.yukle(); } catch (e) { console.warn('müzik:', e.message); return false; } if (no !== this.no) return false; const m = this._kur(this.Z.Muzik); if (!m) return false; if (this.h === 'radyo' && this.rad.gain.value === 0) { const t = this.ses.k.currentTime; lin(this.duz.gain, 0, t, 0.05); lin(this.rad.gain, 1.1, t, 0.05); } await m.cal(ad, { gecis, ...ek }); return no === this.no; }

  // ---- radyo
  /** Sonraki kanal; sondan sonra kapalı, sonra yine ilki */
  kanal() { if (this.h !== 'radyo' || !this.Z) return; const n = this.Z.KANAL.length, i = this.ayar.kanal ?? 0; this.ayar.kanal = i + 1 >= n ? -1 : i + 1; this.sakla(); this._ac(); }
  /** Kanaldaki sıra: [parça, ekrandaki adı, dönüş sayısı]. Radyo hep yayındadır: ilk açılışta hangi parçaya denk geleceğini saat söyler */
  _yer(ilerle = 0) { const i = this.ayar.kanal ?? 0, L = this.Z.KANAL[i].L; this.sira[i] ??= Math.floor(Date.now() / 150000) % L.length; return L[(this.sira[i] + ilerle) % L.length]; }
  async _ac(binince) {
    const no = ++this.no; this.bit = Infinity; try { this.Z ||= await this.yukle(); } catch { return; } if (no !== this.no) return; const kn = this.Z.KANAL[this.ayar.kanal ?? 0]; if (!kn) { this.m?.sus(0.3); this._cizirti(0); this.yaz(binince ? null : { ad: 'Radyo kapalı' }); return; }
    this._kur(this.Z.Muzik); this.yaz({ ad: kn.ad }); this._cizirti(binince ? 0.6 : 1); this.m?.sus(0.12); await this._parca(0);
  }
  async _parca(ilerle) { this.bit = Infinity; this.on = 0; const [ad, isim, n] = this._yer(ilerle), i = this.ayar.kanal ?? 0; this.sira[i] = (this.sira[i] + ilerle) % this.Z.KANAL[i].L.length; if (!await this._cal(ad, ilerle ? 2.5 : 0.15, { hemen: !ilerle, guc: 1 })) return; this.bit = this.ses.k.currentTime + n * this.Z.PARCA[ad].sure; this._cizirti(0); this.yaz({ ad: this.Z.KANAL[i].ad, parca: isim }); }
  /** Kanal arası cızırtı: parça hazır olana dek sürer, uzarsa fısıltıya iner */
  _cizirti(g) {
    const k = this.ses.k, t = k.currentTime; if (!this.ciz) { if (!g) return; const n = k.sampleRate * 1.7 | 0, b = k.createBuffer(1, n, k.sampleRate), x = b.getChannelData(0); let c = 0.4; for (let i = 0; i < n; i++) { if (!(i % 900)) c = 0.25 + 0.75 * Math.random() ** 2; x[i] = (Math.random() * 2 - 1) * c * 0.4 + (Math.random() < 0.0004 ? 0.5 * (Math.random() - 0.5) : 0); } const s = k.createBufferSource(), f = k.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 0.45; this.ciz = k.createGain(); this.ciz.gain.value = 0; s.connect(f); f.connect(this.ciz); this.ciz.connect(this.ses.muzKz); s.start(); }
    const p = this.ciz.gain; lin(p, 0.2 * g, t, g ? 0.04 : 0.35); if (g) { p.setValueAtTime(0.2 * g, t + 0.55); p.linearRampToValueAtTime(0.05 * g, t + 1.1); p.setValueAtTime(0.05 * g, t + 3.5); p.linearRampToValueAtTime(0, t + 5); }
  }
}
