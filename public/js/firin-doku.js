// Etliekmek lokantalarının içi için dokular: 16 kare resim tek dizide durur, bütün iç mekân tek çizim çağrısıyla gider. Resimler firin-resim.js içindedir.
import * as THREE from 'three'; import { rastgele } from './ortak.js'; import { KatCiz, SIRA } from './firin-resim.js';
export { GOZ, KATLAR, KATNO, SIRA } from './firin-resim.js';
const { PI, min, max, floor, sin, cos } = Math;
const daire = (g, x, y, r, renk) => { g.fillStyle = renk; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/** Dokuyu hazırlar: resimleri işçi çizer. İşçi açılamazsa her adımda bir resim burada çizilir. adim(): bitti mi */
export class DokuKur {
  constructor(boy) { this.boy = boy; this.var_ = new Set(); this.veri = new Uint8Array(boy * boy * 4 * SIRA.length); try { const w = this.w = new Worker(new URL('./firin-isci.js', import.meta.url), { type: 'module' }); w.onmessage = e => this._al(e.data.i, e.data.d); w.onerror = e => { e.preventDefault?.(); this._bit(); }; w.postMessage({ boy }); } catch { this.w = null; } }
  _al(i, d) { if (!this.veri) return; this.veri.set(d, i * d.length); this.var_.add(i); if (this.var_.size === SIRA.length) this._bit(); }
  _bit() { this.w?.terminate(); this.w = null; }
  adim() { if (!this.w && this.var_.size < SIRA.length) { this.k ||= new KatCiz(this.boy, b => { const c = document.createElement('canvas'); c.width = c.height = b; return c; }); const i = SIRA.findIndex((_, i) => !this.var_.has(i)); this._al(i, this.k.ciz(i)); } return this.var_.size === SIRA.length; }
  bitir(yonlu = 4) { const t = new THREE.DataArrayTexture(this.veri, this.boy, this.boy, SIRA.length); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = yonlu; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; this.k = this.veri = null; return t; }
}
/** Uzaktan görünen vitrin resmi: camın ardında sıcak ışıklı salon */
export function perdeResmi() {
  const c = document.createElement('canvas'), W = c.width = 512, H = c.height = 256, g = c.getContext('2d'), r = rastgele(77), d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#3a2414'); d.addColorStop(0.5, '#6d4727'); d.addColorStop(0.72, '#4a2f1b'); d.addColorStop(1, '#241710'); g.fillStyle = d; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const x = (i + 0.5) * W / 9, y = 52 + (i % 3) * 12, q = g.createRadialGradient(x, y, 0, x, y, 70); q.addColorStop(0, 'rgba(255,206,130,.75)'); q.addColorStop(0.25, 'rgba(240,170,90,.28)'); q.addColorStop(1, 'rgba(240,170,90,0)'); g.fillStyle = q; g.fillRect(x - 70, y - 70, 140, 140); daire(g, x, y, 4.5, '#ffe6b4'); }
  g.fillStyle = 'rgba(30,17,9,.85)'; for (let i = 0; i < 12; i++) { const x = r() * W, w = 26 + r() * 26; g.fillRect(x, 176 + r() * 18, w, 6); g.fillRect(x + w / 2 - 2, 180, 4, 60); } for (let i = 0; i < 9; i++) { const x = r() * W, y = 118 + r() * 20; daire(g, x, y, 9, '#2a1a10'); g.fillRect(x - 13, y + 8, 26, 60); } g.fillStyle = 'rgba(255,240,214,.05)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(150, 0); g.lineTo(40, H); g.lineTo(-50, H); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

