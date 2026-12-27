// Köşedeki defter haritası: çarşının sokakları kurşun kalemle taranmıştır, takılan her ölçer yeşil bir nokta olur. Oyunun yuvarlak haritasının yerine geçer.
//   const h = new GeceHarita(d.e.kok, { dolu(x, z) }); h.ciz({ x, z, bas }, noktalar, hedef, t);  h.boz()
const BOY = 352, ORTA = [138, 184], YARI = 60, KAGIT = '#cfc4a6', KALEM = '#3a342c', YESIL = '#2f9e55';
export const pikselden = (x, z, w = BOY) => [(x - ORTA[0] + YARI) / (2 * YARI) * w, (z - ORTA[1] + YARI) / (2 * YARI) * w];
/** Sokakların taranmış hâli: dolu(x, z) bina mı */
export function taban(g, w, dolu) {
  g.fillStyle = KAGIT; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(70,92,120,.2)'; g.lineWidth = 1; g.beginPath(); for (let i = 11; i < w; i += 22) { g.moveTo(i, 0); g.lineTo(i, w); g.moveTo(0, i); g.lineTo(w, i); } g.stroke();
  const n = 176, k = w / n, m = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) m[j * n + i] = dolu(ORTA[0] - YARI + (i + 0.5) / n * 2 * YARI, ORTA[1] - YARI + (j + 0.5) / n * 2 * YARI) ? 1 : 0; const al = (i, j) => i < 0 || j < 0 || i >= n || j >= n ? 1 : m[j * n + i];
  g.fillStyle = 'rgba(58,52,44,.17)'; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (al(i, j)) g.fillRect(i * k, j * k, k, k); g.strokeStyle = 'rgba(58,52,44,.34)'; g.lineWidth = 1; g.beginPath(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (al(i, j) && (i + j) % 5 === 0) { g.moveTo(i * k, (j + 1) * k); g.lineTo((i + 1) * k, j * k); } g.stroke();
  g.strokeStyle = KALEM; g.lineWidth = 1.7; g.beginPath(); const tit = (i, j) => Math.sin(i * 1.7 + j * 2.3) * 0.7; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (al(i, j)) { const x = i * k + tit(i, j), y = j * k + tit(j, i); if (!al(i, j - 1)) { g.moveTo(x, y); g.lineTo(x + k, y); } if (!al(i, j + 1)) { g.moveTo(x, y + k); g.lineTo(x + k, y + k); } if (!al(i - 1, j)) { g.moveTo(x, y); g.lineTo(x, y + k); } if (!al(i + 1, j)) { g.moveTo(x + k, y); g.lineTo(x + k, y + k); } } g.stroke();
}
export class GeceHarita {
  constructor(kok, { dolu }) {
    this.t = document.createElement('canvas'); this.t.width = this.t.height = BOY; this.g = this.t.getContext('2d'); this.b = document.createElement('canvas'); this.b.width = this.b.height = BOY; taban(this.b.getContext('2d'), BOY, dolu); this.asil = document.querySelector('#harita'); this.t.style.cssText = 'position:absolute;border-radius:3px;box-shadow:0 2px 14px rgb(0 0 0/.6);filter:brightness(.82);rotate:-1.6deg;transition:opacity .5s;opacity:0'; kok.append(this.t); this.vis = this.asil?.style.visibility; if (this.asil) this.asil.style.visibility = 'hidden'; this._yer(); this._b = () => this._yer(); addEventListener('resize', this._b);
  }
  /** Oyun haritasının köşesine, onun ölçüsünde oturur */
  _yer() { const r = this.asil?.getBoundingClientRect(), s = this.t.style, en = r?.width ? r.width : Math.min(176, innerHeight * 0.24); s.width = s.height = en + 'px'; if (r?.width) { s.left = r.left + 'px'; s.top = r.top + 'px'; } else { s.left = '20px'; s.bottom = '20px'; } this.olcu = r?.width || 0; }
  goster(v) { this.t.style.opacity = v ? 1 : 0; }
  /** k: kişi { x, z, bas }; l: [{ x, z, isik 0…1, takili }]; hedef: [x, z] | null */
  ciz(k, l, hedef, t) {
    if (!this.olcu && this.asil?.getBoundingClientRect().width) this._yer(); const g = this.g; g.drawImage(this.b, 0, 0);
    for (const q of l) { const [x, y] = pikselden(q.x, q.z); if (q.takili) { const n = q.isik ?? 1, s = g.createRadialGradient(x, y, 1, x, y, 30); s.addColorStop(0, `rgba(64,220,120,${0.75 * n})`); s.addColorStop(1, 'rgba(64,220,120,0)'); g.fillStyle = s; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.fillStyle = YESIL; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = `rgba(220,255,230,${n})`; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } else { g.strokeStyle = KALEM; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8, 0.2, 6.6); g.stroke(); } }
    if (hedef) { const [x, y] = pikselden(...hedef), r = 11 + 3 * Math.sin(t * 5); g.strokeStyle = '#b3541e'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); }
    const [x, y] = pikselden(k.x, k.z); g.save(); g.translate(Math.min(BOY - 10, Math.max(10, x)), Math.min(BOY - 10, Math.max(10, y))); g.rotate(k.bas); g.fillStyle = '#1d1a16'; g.beginPath(); g.moveTo(0, -15); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fill(); g.restore();
  }
  boz() { this.t.remove(); removeEventListener('resize', this._b); if (this.asil) this.asil.style.visibility = this.vis || ''; }
}
