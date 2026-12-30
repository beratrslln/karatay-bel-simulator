// Araba yolu bulma: trafiğin yol ağında (trafik.js dugum) iki nokta arasındaki en kısa yol, tek yönlere uyarak (A*); çıkmazda kalan tek yönden TERS katı pahasına geri dönülür. Taksi ve yarış haritaya bunu çizer. Sahne ve DOM bilmez.
const KARE = 80, TERS = 8, an = (x, z) => Math.round(x * 10) * 4194304 + Math.round(z * 10);

/** Küçükten büyüğe öncelik sırası */
class Sira { constructor() { this.k = []; this.v = []; } get n() { return this.k.length; } koy(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const u = (i - 1) >> 1; if (K[u] <= k) break; K[i] = K[u]; V[i] = V[u]; i = u; } K[i] = k; V[i] = v; } al() { const K = this.k, V = this.v, y = V[0], k = K.pop(), v = V.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; } return y; } }

export class YolBul {
  /** dugum: trafik.js yol ağı: Map → [[yol, sıra]]; yol: { n: x, y, z dizisi, L: birikmiş uzunluk, boy, tek, oto } */
  constructor(dugum) {
    this.yol = [...new Set([...dugum.values()].flatMap(l => l.map(q => q[0])))].filter(o => !o.oto); this.d = new Map(); this.kare = new Map(); const dug = (x, z) => { const k = an(x, z); let y = this.d.get(k); if (!y) this.d.set(k, y = { x, z, cik: [], g: 0, son: -1, once: null, kapali: -1 }); return y; }; this.sayac = 0; this.i = 0; this.dug = dug;
  }
  /** Ağ kare kare kurulur, oyun takılmaz: ms kadar çalışır, bitince true. Arama gelirse kalanı hemen kurulur */
  adim(ms = 1e9) {
    const dug = this.dug, son = performance.now() + ms; while (this.i < this.yol.length) { if (this.i % 24 === 0 && performance.now() > son) return false; const o = this.yol[this.i++]; const n = o.n, m = n.length / 3; o.bA = dug(n[0], n[2]); o.bB = dug(n[m * 3 - 3], n[m * 3 - 1]); o.bA.cik.push([o, 1, o.bB]); o.bB.cik.push([o, -1, o.bA]); for (let i = 1; i < m; i++) { const ax = n[i * 3 - 3], az = n[i * 3 - 1], bx = n[i * 3], bz = n[i * 3 + 2]; for (let a = Math.floor(Math.min(ax, bx) / KARE); a <= Math.floor(Math.max(ax, bx) / KARE); a++) for (let b = Math.floor(Math.min(az, bz) / KARE); b <= Math.floor(Math.max(az, bz) / KARE); b++) { const s = a + ',' + b, l = this.kare.get(s); l ? l.push(o, i) : this.kare.set(s, [o, i]); } } } return true;
  }
  /** En yakın yol: { o, i (parça), s (metre), x, z, u (uzaklık) } ya da null */
  yakin(x, z, en = 160) {
    if (this.i < this.yol.length) this.adim();
    let b = null; const R = Math.ceil(en / KARE), a0 = Math.floor(x / KARE), b0 = Math.floor(z / KARE); for (let r = 0; r <= R; r++) { for (let a = a0 - r; a <= a0 + r; a++) for (let c = b0 - r; c <= b0 + r; c++) { if (Math.max(Math.abs(a - a0), Math.abs(c - b0)) !== r) continue; const l = this.kare.get(a + ',' + c); if (!l) continue; for (let q = 0; q < l.length; q += 2) { const o = l[q], i = l[q + 1], n = o.n, ax = n[i * 3 - 3], az = n[i * 3 - 1], dx = n[i * 3] - ax, dz = n[i * 3 + 2] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = ax + dx * t, pz = az + dz * t, u = Math.hypot(px - x, pz - z); if (u < en) { en = u; b = { o, i, s: o.L[i - 1] + (o.L[i] - o.L[i - 1]) * t, x: px, z: pz, u }; } } } if (b && en < r * KARE) break; } return b;
  }
  /** { n: [x, z, …], boy (m) } ya da null. Varış yolunun iki ucundan da gelinebilir */
  bul(x0, z0, x1, z1) {
    const A = this.yakin(x0, z0), B = this.yakin(x1, z1); if (!A || !B) return null; const ara = (o, s0, s1) => { const l = [], n = o.n, m = n.length / 3; if (s0 <= s1) { for (let i = 0; i < m; i++) if (o.L[i] > s0 && o.L[i] < s1) l.push(n[i * 3], n[i * 3 + 2]); } else for (let i = m - 1; i >= 0; i--) if (o.L[i] < s0 && o.L[i] > s1) l.push(n[i * 3], n[i * 3 + 2]); return l; };
    if (A.o === B.o && (!A.o.tek || B.s >= A.s)) return { n: [A.x, A.z, ...ara(A.o, A.s, B.s), B.x, B.z], boy: Math.abs(B.s - A.s) };
    const say = ++this.sayac, S = new Sira(), h = q => Math.hypot(q.x - B.x, q.z - B.z), ac = (q, g, once) => { if (q.kapali === say || q.son === say && q.g <= g) return; q.son = say; q.g = g; q.once = once; S.koy(g + h(q), q); }; ac(A.o.bB, A.o.boy - A.s, [null, A.o, 1]); ac(A.o.bA, A.s * (A.o.tek ? TERS : 1), [null, A.o, -1]);
    let en = 1e12, son = null; while (S.n) { const q = S.al(); if (q.kapali === say) continue; if (q.g + h(q) >= en) break; q.kapali = say; if (q === B.o.bA && q.g + B.s < en) { en = q.g + B.s; son = [q, 1]; } const gb = q.g + (B.o.boy - B.s) * (B.o.tek ? TERS : 1); if (q === B.o.bB && gb < en) { en = gb; son = [q, -1]; } for (const [o, yon, y] of q.cik) ac(y, q.g + o.boy * (o.tek && yon < 0 ? TERS : 1), [q, o, yon]); }
    if (!son) return null; const P = []; let q = son[0]; while (q) { const [once, o, yon] = q.once; P.push(once ? yon > 0 ? [q.x, q.z, ...ters(ara(o, 0, o.boy))] : [q.x, q.z, ...ters(ara(o, o.boy, 0))] : [q.x, q.z, ...ters(yon > 0 ? ara(o, A.s, o.boy) : ara(o, A.s, 0))]); q = once; }
    const l = ters(P.flat()); const n = [A.x, A.z, ...l, ...(son[1] > 0 ? ara(B.o, 0, B.s) : ara(B.o, B.o.boy, B.s)), B.x, B.z]; let boy = 0; for (let i = 2; i < n.length; i += 2) boy += Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1]); return { n, boy };
  }
}
/** Nokta sırasını çevirir (x, z çiftleri) */
function ters(l) { const y = []; for (let i = l.length - 2; i >= 0; i -= 2) y.push(l[i], l[i + 1]); return y; }

/** Sürerken izlenen yol: geçilen kısım düşer, yoldan çıkılınca yeniden aranır */
export class Rota {
  constructor(bul) { this.bul = bul; this.n = null; this.kal = 0; this.bek = 0; this.x = this.z = 0; }
  kur(x, z, hx, hz) { const y = this.bul.bul(x, z, hx, hz); this.x = hx; this.z = hz; this.n = y ? y.n : null; this.kal = y ? y.boy + Math.hypot(y.n.at(-2) - hx, y.n.at(-1) - hz) : Math.hypot(x - hx, z - hz) * 1.35; this.bek = 2.5; return y; }
  birak() { this.n = null; }
  adim(dt, x, z) {
    this.bek -= dt; const n = this.n; if (!n) { if (this.bek <= 0 && (this.x || this.z)) this.kur(x, z, this.x, this.z); return; } let en = 1e9, k = 0, px = 0, pz = 0; for (let i = 0; i + 3 < n.length && i < 60; i += 2) { const dx = n[i + 2] - n[i], dz = n[i + 3] - n[i + 1], t = Math.min(1, Math.max(0, ((x - n[i]) * dx + (z - n[i + 1]) * dz) / (dx * dx + dz * dz || 1))), X = n[i] + dx * t, Z = n[i + 1] + dz * t, u = Math.hypot(X - x, Z - z); if (u < en - 0.5) { en = u; k = i; px = X; pz = Z; } }
    if (en > 45 && this.bek <= 0) { this.kur(x, z, this.x, this.z); return; } if (en < 45) { if (k) n.splice(0, k); n[0] = px; n[1] = pz; } let boy = 0; for (let i = 0; i + 3 < n.length; i += 2) boy += Math.hypot(n[i + 2] - n[i], n[i + 3] - n[i + 1]); this.kal = boy;
  }
}
