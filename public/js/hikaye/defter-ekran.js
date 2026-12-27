// Defterin oyun içi sayfası: görev sonunda sahada görülenler kurşun kalemle işlenir. Bir yere dokununca sırayla "taşmış", "boş" ve hiçbiri olur.
// Doğru sayılmaz, ceza yoktur: unutulan yer deftere işlenmez, oyuncu ertesi sabah aynı sokağa bakmayı öğrenir.
import { DefterVeri, DefterSayfa } from './defter.js';
const kalem = (e, s, ...c) => { const o = document.createElement(e); if (s) o.className = s; o.append(...c); return o; }, ADI = { dolu: 'taşmış', bos: 'boş' }, SIRA = [null, 'dolu', 'bos'];
let veri = null;
export const defterVeri = al => veri ||= DefterVeri.oku(al).catch(h => { veri = null; throw h; });

export class DefterEkran {
  /** o: { kok, al, ses(ad) } */
  constructor(o) { Object.assign(this, o); this.acik = false; }
  /** yerler: [{ x, z, no, grup }], isaret: { no: 'dolu' | 'bos' }. Dönüş: işaretlenenler */
  async ac({ ad, yerler, isaret = {}, soru, merkez = null, dugme = 'Defteri kapat' }) {
    this.acik = true; const v = await defterVeri(this.al), en = Math.min(innerWidth * 0.94, innerHeight * 1.62, 1500), boy = Math.min(innerHeight * 0.9, en / 1.45), pd = Math.min(2, devicePixelRatio || 1), W = Math.round(en * pd), H = Math.round(boy * pd); if (!this.acik) return null;
    const xs = yerler.map(y => y.x), zs = yerler.map(y => y.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), olcek = Math.min(W * 0.80 / Math.max(60, x1 - x0), H * 0.42 / Math.max(30, z1 - z0)), [mx, mz] = merkez || [(x0 + x1) / 2, (z0 + z1) / 2 + H * 0.06 / olcek], s = this.sayfa = new DefterSayfa(v, W, H, { x: mx, z: mz, olcek, tohum: yerler.length * 7 + 3 });
    const e = this.e = kalem('div', 'dEkran'), k = kalem('div', 'dSayfa'), b = kalem('header', '', kalem('h2', '', ad), kalem('p', '', soru)), l = kalem('div', 'dYerler'), son = kalem('button', 'dKapat', dugme); son.type = 'button'; k.style.width = en + 'px'; k.style.height = boy + 'px'; k.append(s.t, b, l, son); e.append(k); this.kok.append(e); const D = Math.max(46, Math.min(60, en * 0.042)) * 1.04;
    // aynı duraktakiler üst üste gelmesin: işaretler yolun altına sıralanır, ince bir çizgiyle yerine bağlanır
    const grup = new Map(); for (const y of yerler) { const g = grup.get(y.grup ?? y.no) || []; g.push(y); grup.set(y.grup ?? y.no, g); } this.is = {}; const bag = [];
    for (const g of grup.values()) { const [px, py] = s.px(g.reduce((t, q) => t + q.x, 0) / g.length, g.reduce((t, q) => t + q.z, 0) / g.length); g.forEach((y, i) => { const X = px / pd, Y = py / pd + D * (0.95 + i * 1.04), d = kalem('button', 'dYer'); d.type = 'button'; d.style.cssText = `left:${X}px;top:${Y}px;width:${D}px;height:${D}px`; const n = s.noktaKoy({ x: (X * pd - W / 2) / olcek + mx, z: (Y * pd - H / 2) / olcek + mz, tur: 'olcer', v: 0, boy: D * pd * 0.27 / (W / 96) }); this.is[y.no] = { y, d, n, deger: isaret[y.no] || null }; if (!i) bag.push([px, py, X * pd, Y * pd - D * pd * 0.4]); d.onclick = () => { const q = this.is[y.no]; q.deger = SIRA[(SIRA.indexOf(q.deger) + 1) % 3]; this._isle(q); }; l.append(d); }); }
    const bagCiz = () => { const g = s.kagit.getContext('2d'); g.fillStyle = '#2b2c30'; for (const [a, c, p, q] of bag) { g.globalAlpha = 0.5; s._cizgi(g, new Float32Array([a, c, p, q]), 1.5 * pd, (a | 0) + 3, 0, 1); g.globalAlpha = 0.9; g.beginPath(); g.arc(a, c, 3 * pd, 0, 7); g.fill(); } g.globalAlpha = 1; }; bagCiz();
    for (const q of Object.values(this.is)) this._isle(q, true); this.ses?.('defter-kapak'); let t = 0, once = performance.now(); const kare = n => { if (!this.acik || this.e !== e) return; const dt = Math.min(0.05, (n - once) / 1000); once = n; let c = false; if (t < 1) { t = Math.min(1, t + dt / 2.2); s.ilerlet(1 - (1 - t) ** 1.8); c = true; } for (const q of Object.values(this.is)) if (q.n.v < 1 && q.deger) { q.n.v = Math.min(1, q.n.v + dt / 0.34); c = true; } if (c || this.kirli) { this.kirli = false; s.birlestir({ cay: this.cay?.() || null }); } requestAnimationFrame(kare); }; requestAnimationFrame(kare); requestAnimationFrame(() => e.classList.add('acik'));
    return new Promise(r => { this.coz = r; son.onclick = () => { this.ses?.('defter-kapak'); const o = {}; for (const q of Object.values(this.is)) if (q.deger) o[q.y.no] = q.deger; this.kapat(o); }; son.focus({ preventScroll: true }); });
  }
  _isle(q, ilk) { const a = q.deger; q.n.tur = a || 'olcer'; q.n.v = a ? ilk ? 1 : 0 : 0; q.d.classList.toggle('dolu', !!a); q.d.setAttribute('aria-label', `${+q.y.no + 1}. konteyner: ${a ? ADI[a] : 'işaretsiz'}`); this.kirli = true; if (!ilk) this.ses?.(a ? 'kalem-nokta' : 'kalem-cizgi'); }
  kapat(sonuc = null) { if (!this.acik) return; this.acik = false; const e = this.e, s = this.sayfa; e.classList.remove('acik'); setTimeout(() => { e.remove(); s.boz(); }, 320); const c = this.coz; this.coz = null; c?.(sonuc); }
}
