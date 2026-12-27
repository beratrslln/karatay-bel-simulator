// Olaya göre konuşma: hata yapınca kızan, düzeltince barışan, boş durana laf atan, uzun işte sohbet açan ses. Sözler soz/gN.js ve soz/ortak.js içindedir; burada yalnız ne zaman, kim, hangi kademe konuşur kararı verilir. DOM ve three bilmez.
// Söz dosyası: { kim: 'Cemal Usta', olay: { ad: Olay }, sohbet: [Söz, …] }
// Olay: { kademe: [[Söz, …], …], duzel?: [Söz, …], bek?: 7 (sn), ofke?: 0.2, kim? }   kademe: ilk hata, ikinci, üçüncü… son kademe tekrarlanır ama aynı söz bir görevde iki kez duyulmaz
// Söz: 'metin' | ['Kim', 'metin'] | [['Kim', 'metin'], ['Acemi', 'metin'], …] (karşılıklı). Kim '' ise iç sestir.
const dizi = Array.isArray;
export const satirlar = (s, kim = '') => typeof s === 'string' ? [[kim, s]] : dizi(s[0]) ? s : [s];
/** Seslendirilen sözler: her kademenin ilk sözü (kademesi az olayda ikisi) ve tek barışma sözü. Her sözün sesi olsun, aynı uyarı uzayıp gitmesin */
export const kisalt = s => { if (!s?.olay) return s || {}; const olay = {}; for (const [ad, o] of Object.entries(s.olay)) olay[ad] = { ...o, kademe: o.kademe.slice(0, 3).map(k => k.slice(0, o.kademe.length < 3 ? 2 : 1)), ...(o.duzel ? { duzel: o.duzel.slice(0, 1) } : {}) }; return { ...s, olay }; };
export const okuma = (metin, kim) => Math.max(1.8, metin.length / 15 + (kim ? 0.9 : 0.8));
/** Kararsız kalmasın diye rastgelelik dışarıdan verilebilir (test) */
export class Tepki {
  /** soyle(kim, metin, { tur, sert, bekle }), sus(turler): sıradaki ve süren o türden sözleri keser; mesgul() → null | 'soz' | 'tepki' | 'sohbet' */
  constructor({ soyle, sus, mesgul, rast = Math.random }) { Object.assign(this, { soyle, sus, mesgul, rast }); this.yukle(null); }
  yukle(soz, ortak = null) { this.soz = soz || {}; this.ortak = ortak || {}; this.say = {}; this.son = {}; this.kul = new Set(); this.t = 0; this.sessiz = 0; this.ofke = 0; this.sohbetNo = 0; this.araSohbet = 16; this.durgun = 0; this.enYakin = Infinity; this.uzakT = 0; this.hedef = ''; this.bekleyen = null; }
  _olay(ad) { return this.soz.olay?.[ad] || this.ortak.olay?.[ad] || null; }
  _sec(l) { const b = (l || []).filter(s => !this.kul.has(s)); if (!b.length) return null; const s = b[Math.floor(this.rast() * b.length) % b.length]; this.kul.add(s); return s; }
  _konus(s, kim, tur, sert = 0, bekle = 0) { satirlar(s, kim).forEach(([k, m], i) => this.soyle(k, m, { tur, sert: k && k !== 'Acemi' ? sert : 0, bekle: i ? 0.25 : bekle })); this.sessiz = 0; }
  /** Bir olay oldu. acil: söyleneni bekletmez (yol, tehlike). Dönüş: söz çıktı mı */
  tepki(ad, { acil = false, kim } = {}) {
    const o = this._olay(ad); if (!o || this.t - (this.son[ad] ?? -1e9) < (o.bek ?? 7)) return false; const m = this.mesgul(); this.durgun = 0;
    if (m === 'soz' && !acil) { this.bekleyen = { ad, kim, t: this.t }; return false; } if (m === 'tepki' && !acil) return false;
    let n = Math.min(this.say[ad] || 0, o.kademe.length - 1), s = null; for (let k = n; k < o.kademe.length && !s; k++) { s = this._sec(o.kademe[k]); if (s) n = k; } for (let k = n - 1; k >= 0 && !s; k--) s = this._sec(o.kademe[k]);
    this.say[ad] = (this.say[ad] || 0) + 1; this.son[ad] = this.t; this.ofke = Math.min(1, this.ofke + (o.ofke ?? 0.2)); if (!s) return false;   /* söyleyecek sözü kalmadı: susar */
    this.sus(acil ? ['sohbet', 'tepki'] : ['sohbet']); this._konus(s, kim ?? o.kim ?? this.soz.kim ?? '', 'tepki', Math.min(3, n)); return true;
  }
  /** Aynı iş bu kez iyi gitti: kızan kişi kısa kısa barışır. Hiç kızmadıysa konuşmaz */
  duzeldi(ad) { const o = this._olay(ad); if (!o || !this.say[ad] || this.mesgul() === 'soz') return false; const s = this._sec(o.duzel); this.say[ad] = 0; this.ofke = Math.max(0, this.ofke - 0.25); if (!s) return false; this.sus(['sohbet']); this._konus(s, o.kim ?? this.soz.kim ?? '', 'tepki'); return true; }
  /** Hata sayılmayan olay: övgü, haber, şaşma. Aynı bekleme ve seçim kuralı */
  an(ad, o2) { const e = this.ofke, v = this.tepki(ad, o2); this.ofke = Math.max(0, e - (v ? 0.12 : 0)); return v; }
  /** hal: { oynar: çubuk ya da düğme kullanılıyor, uzak: hedefe metre | null, hedef: yazı, kos, sahne } */
  adim(dt, { oynar = false, uzak = null, hedef = '' } = {}) {
    this.t += dt; this.ofke = Math.max(0, this.ofke - dt * 0.004); const m = this.mesgul(); this.sessiz = m ? 0 : this.sessiz + dt; const b = this.bekleyen; if (b && !m) { this.bekleyen = null; if (this.t - b.t < 4) this.tepki(b.ad, b); }
    if (hedef !== this.hedef) { if (hedef.replace(/[\d%.,]/g, '') !== this.hedef.replace(/[\d%.,]/g, '')) { this.enYakin = Infinity; this.uzakT = 0; this.durgun = 0; } this.hedef = hedef; }
    this.durgun = oynar || m ? 0 : this.durgun + dt; if (this.durgun > 15) { this.durgun = 0; this.tepki('bos'); }
    if (uzak !== null) { this.enYakin = Math.min(this.enYakin, uzak); this.uzakT = uzak > this.enYakin + 9 && uzak > 14 && oynar ? this.uzakT + dt : 0; if (this.uzakT > 4) { this.uzakT = -10; this.enYakin = uzak; this.tepki('uzak'); } }
    const l = this.soz.sohbet; if (l && this.sohbetNo < l.length && this.sessiz > this.araSohbet) { this.araSohbet = 20 + this.rast() * 14; this._konus(l[this.sohbetNo++], this.soz.kim ?? '', 'sohbet'); }
  }
}
