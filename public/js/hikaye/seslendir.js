// Konuşmaların sesi. Sözler paket paket durur (ses/soz/<paket>.bin: art arda ogg kayıtları); hangi söz nerede, liste.json söyler. Söz, metninin özetiyle bulunur: metin değişirse sesi susar, yazısı kalır.
// Sesi hazır olmayan söz hiçbir şeyi bekletmez: cal() null döner, oyun yalnız yazıyı gösterir.
/** Metin → kısa ad. Aynı metni iki kişi söylüyorsa liste "kişi|metin" özetini de taşır */
export const ozet = m => { let a = 0x811c9dc5, b = 0x9e3779b9; for (let i = 0; i < m.length; i++) { const c = m.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); b ^= b >>> 15; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
/** Yanında duranlar düz duyulur; ötekilerin sesi telsizin hoparlöründen gelir */
const YANINDA = new Set(['', 'Acemi', 'Cemal Usta', 'Zehra Teyze', 'Müdür', 'Müdür Saffet', 'Mahalleli', 'Komşu', 'Bekçi', 'Bir baba', 'Bekleyen teyze', 'Yeni gelen', 'Şoför']);
export const telsizMi = (kim, metin = '') => kim === 'Tuncay' ? /büro|Üç Yedi|Program|Plan/i.test(metin) : !YANINDA.has(kim);
const EGRI = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.4) / Math.tanh(2.4));

export class Seslendir {
  /** ses: oyunun Ses nesnesi. acik(): ayar */
  constructor({ ses, acik = () => true, al = yol => fetch(new URL('../../ses/soz/' + yol, import.meta.url)) }) { Object.assign(this, { ses, acik, al }); this.L = null; this.paket = new Map(); this.simdi = null; }
  /** Listeyi ve adı verilen paketleri önden getirir; bekletmez */
  async hazirla(...adlar) { this.listeSoz ||= this.al('liste.json').then(r => r.ok ? r.json() : null).catch(() => null).then(l => { this.L = new Map(); for (const [p, s] of Object.entries(l || {})) for (const [k, bas, boy, ms] of s) { const e = { p, bas, boy, sure: ms / 1000 }; this.L.set(k, e); this.L.set(p + ':' + k, e); } this.adlar = new Set(Object.keys(l || {})); }); await this.listeSoz; await Promise.all(adlar.map(a => this._paket(a))); }
  _paket(ad) { if (!this.adlar?.has(ad)) return null; let p = this.paket.get(ad); if (!p) { p = { ham: null }; p.soz = this.al(ad + '.bin').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { p.ham = b; return b; }).catch(() => { this.paket.delete(ad); return null; }); this.paket.set(ad, p); } return p.soz; }
  /** Sözün kaydı ya da null */
  bul(kim, metin) { return this.L?.get(ozet(kim + '|' + metin)) || this.L?.get(ozet(metin)) || null; }
  /** Sözü söyler: { sure, dur(sn) }. Kayıt yoksa, ses kapalıysa ya da paket daha gelmediyse null. bekle: kaç saniye sonra başlasın */
  cal(kim, metin, { bekle = 0, telsiz = telsizMi(kim, metin) } = {}) {
    const k = this.ses?.k, e = this.bul(kim, metin); if (!e || !k || k.state !== 'running' || !this.acik() || this.ses.acik === false) return null; const p = this.paket.get(e.p); if (!p?.ham) { this._paket(e.p); return null; }
    this.sus(); const cik = k.createGain(), t0 = k.currentTime + bekle, q = { sure: e.sure, bit: t0 + e.sure, dur: (sn = 0.12) => { if (q.son) return; q.son = true; const t = k.currentTime; cik.gain.cancelScheduledValues(t); cik.gain.setValueAtTime(cik.gain.value, t); cik.gain.linearRampToValueAtTime(0, t + sn); try { q.s?.stop(t + sn + 0.02); } catch { /* başlamadan kesildi */ } if (this.simdi === q) { this.simdi = null; this.ses.soylerken?.(false); } } };
    this.simdi = q; this.ses.soylerken?.(true); this._yol(k, kim, telsiz, cik); cik.gain.value = 0;
    k.decodeAudioData(p.ham.slice(e.bas, e.bas + e.boy)).then(b => { if (q.son) return; const s = q.s = k.createBufferSource(); s.buffer = b; s.connect(cik.bas); const t = Math.max(t0, k.currentTime + 0.005); q.bit = t + b.duration; cik.gain.setValueAtTime(1, k.currentTime); s.onended = () => { q.son = true; cik.cikis.disconnect(); if (this.simdi === q) { this.simdi = null; this.ses.soylerken?.(false); } }; s.start(t); }).catch(() => q.dur(0)); return q;
  }
  /** Süren sözü yumuşakça keser */
  sus(sn = 0.12) { this.simdi?.dur(sn); }
  /** Sesin yolu: kaynak → (telsizin dar bandı ve hoparlörü) → cik (sönme) → ana hat */
  _yol(k, kim, telsiz, cik) {
    const suz = (t, f, q = 0.7, g = 0) => { const s = k.createBiquadFilter(); s.type = t; s.frequency.value = f; s.Q.value = q; s.gain.value = g; return s; }, son = cik.cikis = k.createGain(); let l;
    if (telsiz) { const b = k.createWaveShaper(); b.curve = EGRI; l = [suz('highpass', 330), suz('lowpass', 3400), suz('peaking', 1700, 0.9, 5), b]; son.gain.value = 0.85; } else if (!kim) { l = [suz('highpass', 90), suz('highshelf', 5200, 0.7, -5)]; son.gain.value = 1.05; } /* iç ses: yakın ve yumuşak */ else { l = [suz('highpass', 70)]; son.gain.value = 1.25; }
    l.push(cik, son, this.ses.ana); for (let i = 1; i < l.length; i++) l[i - 1].connect(l[i]); cik.bas = l[0];
  }
}
