// Köşedeki küçük haritanın yol katmanı: koyu zeminde yollar. Oyuncunun çevresi ara tuvale çizilir, her karede yalnız döndürülüp kopyalanır.
// Sınıflar: 0 ana yol, 1 cadde, 2 ara cadde, 3 sokak → [en az px, renk, bundan uzakta çizilmez (px/m)]
export const ZEMIN = '#1b1e21', YOL = [[3, '#b9b9b5', 0], [2.3, '#94979a', 0], [1.5, '#696d71', 0.03], [1.1, '#4a4e52', 0.075]], RAY = '#3fb8ab';
const HUCRE = 800;

export class YolKatmani {
  /** cizgiler: sehir.cizgiler [{ s, gen, n: [x, y, z, …] }], tramlar: [[x, y, z, …]] */
  constructor(cizgiler, tramlar = []) { this.l = [...cizgiler.filter(c => c.s <= 3), ...tramlar.map(n => ({ s: 4, gen: 2, n }))]; this.h = null; this.x = this.z = this.men = this.px = 0; this.t = null; }
  _dizin() { const h = this.h = new Map(); this.l.forEach((c, k) => { const n = c.n; let e = null, d = null; for (let i = 0; i + 5 < n.length; i += 3) { const q = Math.floor((n[i] + n[i + 3]) / 2 / HUCRE) * 1000 + Math.floor((n[i + 2] + n[i + 5]) / 2 / HUCRE); if (q !== e) { let o = h.get(q); if (!o) h.set(q, o = { p: [], yol: null }); o.p.push(d = [k, i, i + 3]); e = q; } else d[2] = i + 3; } }); }
  /** Hücrenin yolları ilk görüldüğünde kurulur: bütün şehir bir karede işlenmez */
  _yol(o) { if (o.yol) return o.yol; const Y = o.yol = []; for (const [k, a, b] of o.p) { const c = this.l[k], n = c.n, y = Y[c.s] ||= { p: new Path2D(), gen: c.gen }; y.gen = Math.max(y.gen, c.gen); y.p.moveTo(n[a], n[a + 2]); for (let i = a + 3; i <= b; i += 3) y.p.lineTo(n[i], n[i + 2]); } o.p = null; return Y; }
  /** (x, z) çevresini hazır tutar. men: görünen yarı genişlik (m), px: haritanın eni (piksel). Dönüş { t, x0, z0, boy } ya da null */
  al(x, z, men, px) {
    if (typeof Path2D === 'undefined' || typeof document === 'undefined') return null; if (!this.h) this._dizin(); const pay = this.yari - men * 1.32;
    if (!this.t || this.px !== px || Math.abs(men / this.men - 1) > 0.16 || Math.abs(x - this.x) > pay || Math.abs(z - this.z) > pay) this._ciz(x, z, men, px);
    return this.son;
  }
  _ciz(x, z, men, px) {
    const R = this.yari = men * 2, o = px / (men * 2), B = Math.min(2048, Math.ceil(R * 2 * o)), q = B / (R * 2); this.x = x; this.z = z; this.men = men; this.px = px; const t = this.t ||= document.createElement('canvas'); if (t.width !== B) t.width = t.height = B; const g = this.g ||= t.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = ZEMIN; g.fillRect(0, 0, B, B); g.setTransform(q, 0, 0, q, (R - x) * q, (R - z) * q); g.lineJoin = g.lineCap = 'round'; const L = []; for (let i = Math.floor((x - R) / HUCRE); i <= Math.floor((x + R) / HUCRE); i++) for (let k = Math.floor((z - R) / HUCRE); k <= Math.floor((z + R) / HUCRE); k++) { const h = this.h.get(i * 1000 + k); if (h) L.push(this._yol(h)); }
    for (let s = 3; s >= 0; s--) { const [en, renk, ne] = YOL[s]; if (o < ne) continue; g.strokeStyle = renk; for (const y of L) if (y[s]) { g.lineWidth = Math.max(en * (px > 400 ? 1.6 : 1) / q, Math.min(y[s].gen, 17)); g.stroke(y[s].p); } }
    if (o > 0.12) { g.strokeStyle = RAY; g.globalAlpha = 0.55; g.lineWidth = Math.max(1.2 / q, 1.6); for (const y of L) if (y[4]) g.stroke(y[4].p); g.globalAlpha = 1; } this.son = { t, x0: x - R, z0: z - R, boy: R * 2 };
  }
}
/** Merkezden (x, y) yönüne giderken a × b yarı boylu dikdörtgenin kenarı: dışındaysa kenara çekilir → [x, y, dışında mı] */
export function kenaraCek(x, y, a, ust, alt) { const k = Math.max(Math.abs(x) / a, y < 0 ? -y / ust : y / alt); return k > 1 ? [x / k, y / k, true] : [x, y, false]; }
