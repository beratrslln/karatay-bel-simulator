// Lokantanın sesi: odun çıtırtısı, tabak-çatal ve konuşma uğultusu. Çıtırtı ve tabak kodla üretilir; uğultu depodaki yaya meydanı kaydının (ses/meydan.ogg, KAYNAK.txt) boğuklaştırılmış hâlidir.
const { max, min, random } = Math;
export class FirinSes {
  /** ses: oyunun ses nesnesi (ses.js): k bağlam, ana çıkış */
  constructor(ses) { this.ses = ses; this.guc = 0; this.cit = 0; this.cat = 0; this.son = 0; }
  _kur() {
    const S = this.ses, k = S?.k; if (!k || k.state !== 'running') return false; if (this.k === k) return true; this.k = k; this.cik = k.createGain(); this.cik.gain.value = 0; this.cik.connect(S.ana); const n = k.sampleRate; this.gur = k.createBuffer(1, n, n); const d = this.gur.getChannelData(0); for (let i = 0; i < n; i++) d[i] = random() * 2 - 1;
    // közün hışırtısı: alçak, süzülmüş gürültü
    this.atesKz = k.createGain(); this.atesKz.gain.value = 0; const s = k.createBufferSource(), f = k.createBiquadFilter(); s.buffer = this.gur; s.loop = true; f.type = 'lowpass'; f.frequency.value = 260; s.connect(f).connect(this.atesKz).connect(this.cik); s.start();
    this.ugKz = k.createGain(); this.ugKz.gain.value = 0.55; const g = k.createBiquadFilter(); g.type = 'lowpass'; g.frequency.value = 900; g.connect(this.ugKz).connect(this.cik); fetch('ses/meydan.ogg').then(y => y.arrayBuffer()).then(b => k.decodeAudioData(b)).then(b => { if (this.k !== k) return; const u = k.createBufferSource(); u.buffer = b; u.loop = true; u.connect(g); u.start(0, random() * b.duration); }).catch(() => {}); return true;
  }
  _vur(f0, sn, g, tip = 'bandpass', q = 4) { const k = this.k, t = k.currentTime, s = k.createBufferSource(), f = k.createBiquadFilter(), z = k.createGain(); s.buffer = this.gur; f.type = tip; f.frequency.value = f0; f.Q.value = q; z.gain.setValueAtTime(g, t); z.gain.exponentialRampToValueAtTime(0.0001, t + sn); s.connect(f).connect(z).connect(this.cik); s.start(t, random() * 0.8, sn + 0.02); }
  _cin(f0, g) { const k = this.k, t = k.currentTime; for (const [o, a, sn] of [[1, 1, 0.16], [2.76, 0.5, 0.09], [5.4, 0.25, 0.05]]) { const s = k.createOscillator(), z = k.createGain(); s.frequency.value = f0 * o; z.gain.setValueAtTime(g * a, t); z.gain.exponentialRampToValueAtTime(0.0001, t + sn); s.connect(z).connect(this.cik); s.start(t); s.stop(t + sn + 0.02); } }
  /** Tahtanın masaya, küreğin taşa değmesi */
  tok(g = 0.3) { if (this.guc > 0.02 && this._kur()) this._vur(420, 0.09, g, 'lowpass', 1); }
  catal() { if (this.guc > 0.02 && this._kur()) this._cin(1900 + random() * 900, 0.018); }
  /** ic: içeride olma payı (0–1), ates: fırına yakınlık (0–1) */
  guncelle(dt, ic, ates) {
    this.guc += (ic - this.guc) * min(1, dt * 3); if (this.guc < 0.01 && !this.k) return; if (!this._kur()) return; const t = this.k.currentTime; if (t - this.son > 0.1) { this.son = t; this.cik.gain.setTargetAtTime(this.guc * 0.5, t, 0.15); this.atesKz.gain.setTargetAtTime(0.22 * ates, t, 0.2); } if (this.guc < 0.02) return;
    if ((this.cit -= dt) < 0) { this.cit = 0.05 + random() ** 2 * 0.7; this._vur(1400 + random() * 3200, 0.012 + random() * 0.03, (0.05 + random() * 0.25) * max(0.12, ates), 'bandpass', 2); } if ((this.cat -= dt) < 0) { this.cat = 0.6 + random() * 2.8; this._cin(1700 + random() * 1500, 0.006 + random() * 0.012); }
  }
}
