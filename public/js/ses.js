// Uçağın sesleri tarayıcıda üretilir: motor, art yakıcı, rüzgâr, uyarılar ve neyle çalınan sakin bir taksim. Şehrin sesleri gerçek kayıttır, sehir-ses.js içindedir ve aynı ana hatta bağlanır.
const lin = (p, v, c, s = 0.08) => p.setTargetAtTime(v, c.currentTime, s);
/** Uçağa göre tını (ucaklar.js ses alanı). [boşta, tam gazda eklenen]: gG gövde gürültüsünün gücü, gF süzgeci (Hz), tG/tF tıslama, vin türbin ıslığı (Hz), vG ıslığın gücü, guc toplam ses. pal: pervanenin gücü; tek sesli kanat vuruşu, [Hz boşta, tam gazda eklenen] */
const TINI = {
  jet: { gG: [0.3, 0.5], gF: [260, 900], tG: [0.1, 0.22], tF: [1500, 2600], vin: [1150, 2300], vG: 1, guc: 1, pal: 0 },
  fan: { gG: [0.3, 0.62], gF: [150, 380], tG: [0.035, 0.09], tF: [850, 1250], vin: [390, 900], vG: 0.7, guc: 0.85, pal: 0 },
  pervane: { gG: [0.12, 0.16], gF: [170, 330], tG: [0.012, 0.04], tF: [1900, 1300], vin: [1500, 800], vG: 0.2, guc: 0.7, pal: 0.62, palF: [84, 74] }
};
export class Ses {
  /** hafif: telefon. Ses daha uzun tamponla ve daha az örnekle işlenir: işlemci bir an yetişemeyince çıtırdamaz */
  constructor({ hafif = false } = {}) { this.hafif = hafif; this.bagli = true; this.susAn = 0; this.acik = true; this.muzik = true; this.k = null; }
  baslat() {
    if (this.k) { this.duraklat(false); return; } if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; /* tarayıcı sesi ancak ilk dokunuştan sonra açar */ const K = window.AudioContext || window.webkitAudioContext; if (!K) return; let k; try { k = new K(this.hafif ? { latencyHint: 0.12, ...(/Android/.test(navigator.userAgent) ? { sampleRate: 32000 } : {}) } : undefined); } catch { k = new K(); } this.k = k; const ana = this.ana = k.createGain(); ana.gain.value = this.acik ? 0.7 : 0; const sik = k.createDynamicsCompressor(); sik.threshold.value = -16; sik.ratio.value = 5; const kis = this.kis = k.createGain(); /* duraklatınca kısılır */ ana.connect(kis); kis.connect(sik); const pay = k.createGain(), tavan = k.createWaveShaper(); pay.gain.value = 0.5; tavan.curve = Float32Array.from({ length: 2049 }, (_, i) => { const v = i / 512 - 2, a = Math.abs(v); return a < 0.7 ? v : Math.sign(v) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); }); sik.connect(pay); pay.connect(tavan); tavan.connect(k.destination); /* tavan: art yakıcıda tepe +5 dB'e çıkıp kırpılıyordu, yumuşakça sınırlanır */
    const n = k.createBuffer(1, k.sampleRate * 3, k.sampleRate), d = n.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.03; b1 = 0.96 * b1 + w * 0.11; b2 = 0.7 * b2 + w * 0.3; d[i] = (b0 + b1 + b2) * 0.9; } this.gur = n;
    const kaynak = hiz => { const s = k.createBufferSource(); s.buffer = n; s.loop = true; s.playbackRate.value = hiz; s.start(0, Math.random() * 2); return s; }, suz = (t, f, q = 0.7) => { const s = k.createBiquadFilter(); s.type = t; s.frequency.value = f; s.Q.value = q; return s; }, kz = v => { const g = k.createGain(); g.gain.value = v; return g; };
    this.dis = suz('lowpass', 9000); this.motorKz = kz(0); this.dis.connect(this.motorKz); this.motorKz.connect(ana);
    this.govde = kaynak(0.8); this.gF = suz('lowpass', 500, 0.6); this.gG = kz(0); this.govde.connect(this.gF); this.gF.connect(this.gG); this.gG.connect(this.dis);
    this.tis = kaynak(1.5); this.tF = suz('bandpass', 2600, 1.1); this.tG = kz(0); this.tis.connect(this.tF); this.tF.connect(this.tG); this.tG.connect(this.dis);
    this.ay = kaynak(0.5); this.aF = suz('lowpass', 190, 1.2); this.aG = kz(0); this.ay.connect(this.aF); this.aF.connect(this.aG); this.aG.connect(this.dis); const lf = k.createOscillator(); lf.frequency.value = 27; const lg = kz(0.25); lf.connect(lg); lg.connect(this.aG.gain); lf.start(); this.lg = lg;
    this.vin = [1, 1.503, 2.01].map((o, i) => { const s = k.createOscillator(); s.type = i ? 'sine' : 'triangle'; const g = kz(0); s.connect(g); g.connect(this.dis); s.start(); return { s, g, o, v: [0.05, 0.028, 0.016][i] }; });
    this.ruz = kaynak(1.1); this.rF = suz('bandpass', 700, 0.5); this.rG = kz(0); this.ruz.connect(this.rF); this.rF.connect(this.rG); this.rG.connect(ana);
    this.muzKz = kz(this.muzik ? 0.5 * (this.mKat || 1) : 0); this.soyKz = kz(1); this.muzKz.connect(this.soyKz); this.soyKz.connect(ana);
  }
  /** Pervane: kanat vuruşu ve katları, iki testere dalgası az akortsuz; gövdenin titremesi için yavaş dalgalanma. İlk pervaneli uçakta kurulur */
  _pervane() {
    const k = this.k, z = this.pG = k.createGain(), f = this.pF = k.createBiquadFilter(), n = k.createGain(), l = k.createOscillator(), lg = k.createGain(); z.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.8; n.gain.value = 0.8; l.frequency.value = 6.3; lg.gain.value = 0.16; l.connect(lg); lg.connect(n.gain); l.start(); n.connect(f); f.connect(z); z.connect(this.dis);
    return this.pal = [[1, 'sawtooth', 0.5], [1.006, 'sawtooth', 0.36], [0.2, 'triangle', 0.55], [2.004, 'square', 0.1]].map(([o, tip, g]) => { const s = k.createOscillator(), y = k.createGain(); s.type = tip; y.gain.value = g; s.connect(y); y.connect(n); s.start(); return { s, o }; });
  }
  /** d: {devir, ay, surat, kokpit, uzak, doppler, calis, tur: 'jet' | 'fan' | 'pervane'} */
  guncelle(d) {
    const k = this.k; if (!k || k.state !== 'running') return; const u = d.kokpit ? 0.42 : 1 / (1 + Math.max(0, d.uzak - 18) / 150), dp = Math.min(1.7, Math.max(0.55, d.doppler || 1)), v = d.calis ? 1 : 0, r = d.devir, T = TINI[d.tur] || TINI.jet; this.jetGuc = v * u * (0.3 + 0.7 * r + d.ay) * T.guc; this.jetIc = !!(v && d.kokpit); /* şehir sesi motorun altında kalsın */
    if (v) { this.susAn = 0; if (!this.bagli) { this.bagli = true; this.motorKz.connect(this.ana); this.rG.connect(this.ana); } } else if (this.bagli) { this.susAn ||= k.currentTime; if (k.currentTime - this.susAn > 1) { this.bagli = false; this.motorKz.disconnect(); this.rG.disconnect(); } } if (!this.bagli) return;   /* yürürken susan jetin sesi boşuna hesaplanmaz */
    lin(this.motorKz.gain, v * u * 1.05, k); lin(this.dis.frequency, d.kokpit ? 1100 : 600 + 11000 * u, k); lin(this.gG.gain, T.gG[0] + r * T.gG[1], k); lin(this.gF.frequency, (T.gF[0] + r * T.gF[1]) * dp, k); lin(this.tG.gain, T.tG[0] + r * T.tG[1], k); lin(this.tF.frequency, (T.tF[0] + r * T.tF[1]) * dp, k); lin(this.aG.gain, d.ay * 1.7, k); lin(this.lg.gain, d.ay * 0.4, k); lin(this.aF.frequency, 210 * dp, k); lin(this.govde.playbackRate, 0.8 * dp, k);
    for (const o of this.vin) { lin(o.s.frequency, (T.vin[0] + r * T.vin[1]) * o.o * dp, k); lin(o.g.gain, o.v * (0.35 + 0.65 * r) * (d.kokpit ? 0.6 : 1) * T.vG, k); }
    if (T.pal || this.pal) { const P = this.pal || this._pervane(); lin(this.pG.gain, T.pal * (0.35 + 0.65 * r), k); if (T.pal) { lin(this.pF.frequency, (d.kokpit ? 420 : 520) + r * 700, k); for (const o of P) lin(o.s.frequency, (T.palF[0] + r * T.palF[1]) * o.o * dp, k, 0.16); } } const h = Math.min(1.3, d.surat / 260); lin(this.rG.gain, v * h * h * (d.kokpit ? 0.34 : 0.13 * u), k); lin(this.rF.frequency, 420 + h * 900, k);
  }
  /** Biri konuşurken müzik geri çekilir */
  soylerken(v) { if (this.k) lin(this.soyKz.gain, v ? 0.5 : 1, this.k, v ? 0.12 : 0.5); }
  sesAc(a) { this.acik = a; if (this.k) lin(this.ana.gain, a ? 0.7 : 0, this.k); } muzikAc(a) { this.muzik = a; if (this.k) lin(this.muzKz.gain, a ? 0.5 * (this.mKat || 1) : 0, this.k, 0.4); } /** Müziğin öne çıkma payı: ara sahnede yüksek, oyunda 1 */ muzikKat(v) { this.mKat = v; if (this.k && this.muzik) lin(this.muzKz.gain, 0.5 * v, this.k, 0.8); } duraklat(d) { const k = this.k; if (!k) return; clearTimeout(this.durZ); this.sehir?.duraklat?.(d); if (d) { lin(this.kis.gain, 0, k, 0.02); this.durZ = setTimeout(() => k.suspend(), 130); } else { k.resume(); lin(this.kis.gain, 1, k, 0.04); } }
  _ton(f, sn, g = 0.2, tip = 'sine', gec = 0, hedef = this.ana) { const k = this.k; if (!k || k.state !== 'running') return; const s = k.createOscillator(), z = k.createGain(), t = k.currentTime + gec; s.type = tip; s.frequency.value = f; z.gain.setValueAtTime(0, t); z.gain.linearRampToValueAtTime(g, t + 0.008); z.gain.exponentialRampToValueAtTime(0.0005, t + sn); s.connect(z); z.connect(hedef); s.start(t); s.stop(t + sn + 0.05); }
  halka() { [587, 880, 1174].forEach((f, i) => { this._ton(f, 1.1, 0.13, 'triangle', i * 0.07); this._ton(f * 2.01, 0.6, 0.04, 'sine', i * 0.07); }); }
  basari() { [440, 554, 659, 880].forEach((f, i) => this._ton(f, 1.5, 0.13, 'triangle', i * 0.13)); }
  uyari() { this._ton(950, 0.11, 0.1, 'square'); this._ton(950, 0.11, 0.1, 'square', 0.16); }
  /** Oyun sayacı: say (3, 2, 1), basla, kapi, cagri */
  sayac(ad) { if (ad === 'basla') this._ton(880, 0.5, 0.13, 'triangle'); else if (ad === 'say') this._ton(440, 0.16, 0.13, 'triangle'); else if (ad === 'cagri') { this._ton(587, 0.25, 0.1, 'triangle'); this._ton(784, 0.4, 0.1, 'triangle', 0.16); } else { this._ton(660, 0.14, 0.09, 'triangle'); this._ton(990, 0.22, 0.09, 'triangle', 0.08); } }
  tik() { this._ton(1300, 0.05, 0.05, 'sine'); }
  _gur(sn, f0, f1, g, tip = 'lowpass') { const k = this.k; if (!k || k.state !== 'running') return; const s = k.createBufferSource(), f = k.createBiquadFilter(), z = k.createGain(), t = k.currentTime; s.buffer = this.gur; f.type = tip; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sn); z.gain.setValueAtTime(g, t); z.gain.exponentialRampToValueAtTime(0.001, t + sn); s.connect(f); f.connect(z); z.connect(this.ana); s.start(t, Math.random()); s.stop(t + sn); }
  /** Ayak sesi: toprakta boğuk, taşta tok */
  adim(kos, sert) { if (this.sehir?.adim?.(kos, sert)) return; this._gur(kos ? 0.13 : 0.1, sert ? 1500 : 620, sert ? 240 : 130, (kos ? 0.34 : 0.2) * (0.8 + Math.random() * 0.4)); }
  carpma(s = 0.5) { this._gur(0.18 + s * 0.3, 1900, 260, 0.5 + s, 'bandpass'); } patlama() { this._gur(2.8, 1400, 50, 2.4); this._gur(0.5, 5000, 300, 1); } teker() { this._gur(0.55, 2600, 900, 0.7, 'bandpass'); } sesDuvari() { this._gur(1.1, 260, 40, 2.6); setTimeout(() => this._gur(0.9, 220, 40, 1.8), 130); }
}
