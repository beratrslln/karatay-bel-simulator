// Mesleklerin alet sesleri: süpürge, torba, konteyner kapağı, hidrolik kol, kürek, tokmak, silindir, tuz, su, kart okuyucu. Yeni ses üretilmez: hikâyenin iş sesleri (hikaye/muzik/is-ses.js, alet/ek-ses.js, hava/ek-ses.js) ortak şehirde de çalınır.
// Dosyalar ilk işte iner, yalnız o işin sesleri hazırlanır. Tek vuruş: cal(ad, güç, hız). Süren: suren(ad, güç, hız) her karede çağrılır, çağrılmayınca kendiliğinden susar.
const BIRAK = 5;   // sn: bu kadar susan döngü kapatılır
/** ad: [kaynak, oradaki adı, ses payı, hız, ayar]; kaynak: is, alet, hava */
export const TEK = {
  supur: ['alet', 'supurge', 0.75], torba: ['alet', 'cuval', 0.4, 1.45], cuval: ['alet', 'cuval', 0.95], kagit: ['alet', 'sayfa', 0.45, 1.15], kapak: ['is', 'konteyner-kapak', 0.6], gicir: ['alet', 'gicir', 0.4, 0.8], vur: ['alet', 'salla', 1.2, 1.2], kilit: ['alet', 'kilit', 0.4, 1.15],
  catal: ['is', 'catal-dolu', 0.7], catalBos: ['is', 'catal-bos', 0.6], hidrolikDur: ['is', 'hidrolik-dur', 0.7], koni: ['alet', 'koni', 0.9], sapla: ['is', 'kurek-sapla', 0.6], asfalt: ['is', 'asfalt-at', 0.9], tokmak: ['hava', 'tokmak', 0.6], bip: ['is', 'bip', 0.55], geriBip: ['is', 'bip', 0.6, 0.56], havaKapi: ['is', 'hidrolik-dur', 0.55, 1.2]
};
/** ad: [döngünün adı, ses payı, ayar] */
export const DONGU = { su: ['su', 0.6], hidrolik: ['hidrolik', 0.7], teker: ['teker-asfalt', 0.8, { bos: 0.4 }], cizirti: ['cizirti', 0.5], silindir: ['silindir', 0.8], tuz: ['tuz', 0.8] };
/** İşin baştan hazırlanan sesleri; öteki sesler ilk çalınışta hazırlanır */
export const ISIN = { kurye: ['vur', 'kilit', 'torba'], temizlik: ['kagit', 'torba', 'supur', 'cuval', 'gicir', 'kapak'], park: ['+su'], copcu: ['catal', 'catalBos', 'cuval', 'kapak', 'hidrolikDur', '+hidrolik', '+teker'], yol: ['koni', 'supur', 'sapla', 'asfalt', 'tokmak', '+cizirti', '+silindir'], kar: ['+tuz'], otobus: ['havaKapi', 'bip'], ambulans: ['kilit', 'vur', '+teker'], sinavIs: ['koni'], sinavUzman: ['koni'] };

export class IsSesi {
  /** al: () => Ses (ses.js): k ses saati, ana çıkış hattı */
  constructor(al, ac = () => Promise.all([import('./hikaye/muzik/is-ses.js'), import('./hikaye/alet/ek-ses.js'), import('./hikaye/hava/ek-ses.js')])) { this.al = al; this.ac = ac; this.K = null; this.D = new Map(); this.liste = new Set(); }
  /** Kaynaklar açıldıysa döner; açılmadıysa açmaya başlar */
  _kay() {
    const s = this.al?.(), k = s?.k; if (!k) return null; if (this.K && this.k === k) return this.K; if (this.acan || this.kapali) return null;
    this.acan = this.ac().then(([I, A, H]) => { this.k = k; this.SD = I.SurenSes; this.cikis = s.ana; this.K = { is: new I.IsSes({ k, cikis: s.ana }), alet: new A.EkSes({ ses: s }), hava: new H.EkSes(s) }; for (const a of this.liste) this._hazir(a); }).catch(h => { this.kapali = true; console.warn('iş sesleri:', h); }).finally(() => { this.acan = null; }); return null;
  }
  _hazir(ad) { const K = this.K; if (ad[0] === '+') { this._don(ad.slice(1)); return; } const t = TEK[ad]; if (t) K[t[0]].hazirla([t[4] ? [t[1], t[4]] : t[1]]); }
  hazirla(meslek) { this.liste = new Set(ISIN[meslek] || []); if (this._kay()) for (const a of this.liste) this._hazir(a); }
  cal(ad, g = 1, hiz = 1, pan = 0) { const K = this._kay(), t = TEK[ad]; if (!t || !K) return false; if (t[0] === 'alet' && !K.alet.D?.get(t[1])?.length) { this._hazir(ad); return false; } K[t[0]].cal(t[1], { g: g * t[2], hiz: hiz * (t[3] || 1), pan, ...(t[4] ? { ayar: t[4] } : null) }); return true; }
  _don(ad) { let d = this.D.get(ad); if (!d) { const t = DONGU[ad]; this.D.set(ad, d = { s: new this.SD({ k: this.k, cikis: this.cikis, ad: t[0], ayar: t[2] || {} }), bos: 0, yeni: false }); } return d; }
  suren(ad, guc, hiz = 1) { if (!DONGU[ad] || !(guc > 0.01) && !this.D.has(ad) || !this._kay()) return; const d = this._don(ad); d.yeni = true; d.s.guc(Math.min(1, Math.max(0, guc)) * DONGU[ad][1]).hiz(hiz); if (guc > 0.01) d.bos = 0; }
  /** Her karenin başında: geçen karede çağrılmayan döngü susar */
  adim(dt) { for (const [ad, d] of this.D) { if (!d.yeni) d.s.guc(0); d.yeni = false; if ((d.bos += dt) > BIRAK && !this.liste.has('+' + ad)) { d.s.dur(); this.D.delete(ad); } } }
  /** İş bitti: döngüler kapanır */
  sus() { this.liste.clear(); for (const d of this.D.values()) d.s.dur(0.5); this.D.clear(); }
}
/** t, T anını geçince sesi bir kez çalar. L: [[T, ad, güç, hız], …]; o.once: önceki t */
export function anlar(sesi, o, t, L) { const e = t < (o.once ?? -1) ? -1 : o.once ?? -1; o.once = t; if (sesi) for (const [T, ad, g, hiz] of L) if (e < T && t >= T) sesi.cal(ad, g, hiz); }
