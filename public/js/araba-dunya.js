// Arabanın çarpışma dünyası: Rapier'in içine çevredeki zemini, binaları, köprüleri ve öteki araçları koyar. Dünya arabayla birlikte 20 m'lik karolar hâlinde yenilenir.
// DOM ve sahne bilmez. Rapier'i çağıran verir: R = await rapierYukle() ya da (await import('../vendor/rapier/rapier.mjs')).default; await R.init().
import { KARO } from './yolyuzey.js'; import earcut from './earcut.js';
export const H = 1 / 60; const LASTIK = 6.6, EL_FREN = 3.4, MENZIL = 2, TUT = 3, SABIT = 1, HAREKET = 2, ARABA = 4, SERBEST = 8, ZEMIN = 16, grup = (u, k) => (u << 16) | k;
const SIFIR = { x: 0, y: 0, z: 0 }, DUZ = { x: 0, y: 0, z: 0, w: 1 }, aciF = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2; return d; }, no = (i, j) => i * 73856 + j, sure = () => performance.now();

export class ArabaDunya {
  /** yuzey: YolYuzey; tabanlar: yaya.js Tabanlar; kutular(x, z): önemli yapıların kutuları; agac(x0, x1, z0, z1, is(x, z, boy, çizilir)): ağaç gövdeleri; sinir: [batı, kuzey, doğu, güney] */
  constructor(R, { yuzey, tabanlar = null, kutular = null, sinir = null, agac = null }) {
    Object.assign(this, { R, yuzey, tabanlar, kutular, agac }); const w = this.w = new R.World({ x: 0, y: -9.81, z: 0 }); w.timestep = H; w.numSolverIterations = 6; this.yer = w.createRigidBody(R.RigidBodyDesc.fixed()); this.karolar = new Map(); this.bina = new Map(); this.kutu = new Map(); this.sira = []; this.oyuk = []; this.kose = new Map(); this.kareNo = 0;
    if (sinir) { const [a, b, c, d] = sinir, X = (a + c) / 2, Z = (b + d) / 2; for (const [x, z, p, q] of [[a + 4, Z, 2, (d - b) / 2], [c - 4, Z, 2, (d - b) / 2], [X, b + 4, (c - a) / 2, 2], [X, d - 4, (c - a) / 2, 2]]) this._sabit(R.ColliderDesc.cuboid(p, 3000, q).setTranslation(x, 0, z)); }
  }
  /** Yoğunluk 0 olmalı: Rapier'in araç freni, duran zeminin kütlesini hesaba katıyor */
  _sabit(d) { return this.w.createCollider(d.setDensity(0).setFriction(0.18).setRestitution(0.12).setCollisionGroups(grup(SABIT, ARABA)), this.yer); }
  _ag(V, I, bay = 0) { return this._sabit(this.R.ColliderDesc.trimesh(Float32Array.from(V), Uint32Array.from(I), bay)); }
  // ---------------------------------------------------------------- karolar
  /** (x, z) çevresini hazırlar. butce: bu karede harcanacak süre (ms). hemen: altındaki ve bitişik karolar bütçeye bakmadan kurulur; arabaya daha binilmemişken gerekmez */
  guncelle(x, z, butce = 2, hemen = true) {
    const i0 = Math.floor(x / KARO), j0 = Math.floor(z / KARO), t0 = sure(); if (i0 !== this.i0 || j0 !== this.j0) {
      this.i0 = i0; this.j0 = j0; for (const [k, o] of this.karolar) if (Math.abs(o.i - i0) > TUT || Math.abs(o.j - j0) > TUT) this._karoSil(k, o); this.sira.length = 0;
      for (let r = 0; r <= MENZIL; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.max(Math.abs(i), Math.abs(j)) === r && !this.karolar.has(no(i0 + i, j0 + j))) this.sira.push(i0 + i, j0 + j);
    }
    while (this.sira.length) { const i = this.sira[0], j = this.sira[1], yakin = hemen && Math.abs(i - i0) <= 1 && Math.abs(j - j0) <= 1; if (!yakin && sure() - t0 > butce) break; this.sira.splice(0, 2); this._karoKur(i, j); if (sure() - t0 > butce && !(hemen && this.sira.length && Math.abs(this.sira[0] - i0) <= 1 && Math.abs(this.sira[1] - j0) <= 1)) break; }
  }
  /** Yürürken yanından geçilen arabanın çevresini kare başına birkaç karoyla kurar: binince iş kalmaz. Döner: bitti mi */
  onden(x, z, butce = 1.2) { const n = this.karolar.size; this.guncelle(x, z, butce, false); if (this.karolar.size !== n) this.taze = true; if (this.sira.length) return false; if (this.taze && !this.kose.size) { this.taze = false; this.w.step(); return false; } return true; }
  _karoKur(i, j) {
    const k = no(i, j); if (this.karolar.has(k)) return; const Y = this.yuzey, x0 = i * KARO, z0 = j * KARO, N = KARO, o = { i, j, c: [], bina: [], kutu: [] }; this.karolar.set(k, o);
    const V = new Float32Array((N + 1) * (N + 1) * 3), I = []; let q = 0; for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) { V[q++] = x0 + a; V[q++] = Y.taban(x0 + a, z0 + b); V[q++] = z0 + b; }
    for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const A = b * (N + 1) + a, B = A + 1, C = A + N + 1, D = C + 1, y = V[A * 3 + 1] + V[B * 3 + 1] + V[C * 3 + 1] + V[D * 3 + 1]; if (y === y) I.push(A, C, B, B, C, D); } for (let a = 1; a < V.length; a += 3) if (V[a] !== V[a]) V[a] = 0;
    if (I.length) { const c = this._ag(V, I); c.setCollisionGroups(grup(ZEMIN, ARABA)); o.c.push(c); }
    this._yukselen(o, Y.sKare.get(k)); this._dalis(o, i, j);
    if (this.agac) this._agaclar(o, x0, z0); const T = this.tabanlar; if (T) for (const b of T.kare.get(Math.floor((x0 + 1) / 40) * 100003 + Math.floor((z0 + 1) / 40)) || []) { o.bina.push(b); const e = this.bina.get(b); if (e) e.n++; else this.bina.set(b, { n: 1, c: this._bina(b) }); }
    if (this.kutular) for (const b of this.kutular(x0 + KARO / 2, z0 + KARO / 2)) { const R = Math.hypot(b.a, b.b) + 15; if (Math.abs(b.x - x0 - 10) > R || Math.abs(b.z - z0 - 10) > R || o.kutu.includes(b)) continue; o.kutu.push(b); const e = this.kutu.get(b); if (e) e.n++; else this.kutu.set(b, { n: 1, c: this.kutuKoy(b) }); }
  }
  /** Ağaç gövdeleri. Ayara göre çizilmeyen ağaca ve yolun üstüne düşmüş ağaca çarpılmaz */
  _agaclar(o, x0, z0) { const Y = this.yuzey, R = this.R; this.agac(x0, x0 + KARO - 0.001, z0, z0 + KARO - 0.001, (x, z, boy, var1) => { if (!var1) return; const y = Y.kot(x, z, 1e9); if (Y.s.tur !== 0) return; o.c.push(this._sabit(R.ColliderDesc.cylinder(2.2, Math.min(0.34, Math.max(0.09, boy * 0.02))).setTranslation(x, y + 1.8, z))); }); }
  _karoSil(k, o) { const w = this.w; for (const c of o.c) w.removeCollider(c, false); for (const [M, l] of [[this.bina, o.bina], [this.kutu, o.kutu]]) for (const b of l) { const e = M.get(b); if (--e.n) continue; if (e.c) w.removeCollider(e.c, false); M.delete(b); } this.karolar.delete(k); }
  /** Döndürülmüş kutu (yaya.js kutular biçimi); alçak eşik ve kaldırım taşı kutuları tekere bırakılır */
  kutuKoy(b) { const h = (b.h - b.y0) / 2; if (!(h > 0.02) || !(b.a > 0.01) || !(b.b > 0.01)) return null; const t = Math.atan2(b.sn, b.cs) / 2; return this._sabit(this.R.ColliderDesc.cuboid(b.a, h, b.b).setTranslation(b.x, b.y0 + h, b.z).setRotation({ x: 0, y: Math.sin(t), z: 0, w: Math.cos(t) })); }
  /** Binanın kapalı gövdesi */
  _bina(i) {
    const D = this.tabanlar.D, X = D.mer[i * 2] / 10, Z = D.mer[i * 2 + 1] / 10, p = []; for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { const x = X + D.kos[k * 2] / 10, z = Z + D.kos[k * 2 + 1] / 10, n = p.length; if (n && Math.hypot(p[n - 2] - x, p[n - 1] - z) < 0.02 || n > 2 && Math.hypot(p[0] - x, p[1] - z) < 0.02) continue; p.push(x, z); }
    const n = p.length / 2; if (n < 3) return null; let al = 0, y0 = 1e9, y1 = -1e9; for (let k = 0, j = n - 1; k < n; j = k++) { al += p[j * 2] * p[k * 2 + 1] - p[k * 2] * p[j * 2 + 1]; const y = this.yuzey.arazi(p[k * 2], p[k * 2 + 1]); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } y0 -= 7; y1 += Math.max(2.6, D.yuk[i] / 10);   // y0: yanındaki alt geçit de görsün
    const V = [], I = [], sol = al > 0; for (let k = 0; k < n; k++) V.push(p[k * 2], y0, p[k * 2 + 1], p[k * 2], y1, p[k * 2 + 1]); const uc = (a, b, c) => sol ? I.push(a, c, b) : I.push(a, b, c); for (let k = 0; k < n; k++) { const j = (k + 1) % n; uc(k * 2, j * 2, k * 2 + 1); uc(j * 2, j * 2 + 1, k * 2 + 1); }
    const U = earcut(p); let ters = 0; for (let k = 0; k < U.length; k += 3) { const [a, b, c] = [U[k], U[k + 1], U[k + 2]]; ters += (p[b * 2] - p[a * 2]) * (p[c * 2 + 1] - p[a * 2 + 1]) - (p[c * 2] - p[a * 2]) * (p[b * 2 + 1] - p[a * 2 + 1]); } for (let k = 0; k < U.length; k += 3) { const a = U[k], b = ters > 0 ? U[k + 1] : U[k + 2], c = ters > 0 ? U[k + 2] : U[k + 1]; I.push(a * 2 + 1, c * 2 + 1, b * 2 + 1, a * 2, b * 2, c * 2); }
    return this._ag(V, I, this.R.TriMeshFlags.FIX_INTERNAL_EDGES);
  }
  /** Rampa ve köprü: üst yüz, yan duvarlar, köprünün altı ve boş kenarında korkuluk */
  _yukselen(o, L) {
    if (!L) return; const V = [], I = [], dort = (a, b, c, d) => { const n = V.length / 3; V.push(...a, ...b, ...c, ...d); I.push(n, n + 1, n + 2, n, n + 2, n + 3); }, Y = this.yuzey;
    for (const no of L) { const { a, b, w, kopru, kork } = Y.serit[no], nk = (c, u, y) => [c.x + c.nx * u, c.y + y, c.z + c.nz * u], alt = c => -(kopru ? 1.1 : c.h + 1.5); dort(nk(a, w, 0), nk(a, -w, 0), nk(b, -w, 0), nk(b, w, 0)); if (kopru && Math.min(a.h, b.h) > 1.3) dort(nk(a, w, -1.1), nk(a, -w, -1.1), nk(b, -w, -1.1), nk(b, w, -1.1));
      for (const y of [-1, 1]) { dort(nk(a, w * y, -0.02), nk(b, w * y, -0.02), nk(b, w * y, alt(b)), nk(a, w * y, alt(a))); if (!kork || Math.min(a.h, b.h) < 0.6) continue; const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, nx: (a.nx + b.nx) / 2, nz: (a.nz + b.nz) / 2, y: (a.y + b.y) / 2 }; let bos = true; for (const [q, u] of [[c, 0.7], [a, 0.7], [b, 0.7], [c, 0.15]]) if (Y.kot(q.x + q.nx * (w + u) * y, q.z + q.nz * (w + u) * y, q.y + 1) > q.y - 0.9) { bos = false; break; } if (bos) dort(nk(a, w * y, -0.02), nk(b, w * y, -0.02), nk(b, w * y, 1.3), nk(a, w * y, 1.3)); } }
    o.c.push(this._ag(V, I));
  }
  /** Alt geçidin tabanı, duvarları ve üstü açık yerde iki yanındaki düz pay */
  _dalis(o, ti, tj) {
    const Y = this.yuzey, x0 = ti * KARO, z0 = tj * KARO, x1 = x0 + KARO, z1 = z0 + KARO; if (!Y.dalis.length) return; const V = [], I = [], dort = (a, b, c, d) => { const n = V.length / 3; V.push(...a, ...b, ...c, ...d); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    for (const s of this._yakin(Y.dKare, x0, z0)) { const { a, b, w, t } = Y.dalis[s], X = (a.x + b.x) / 2, Z = (a.z + b.z) / 2; if (X < x0 || X >= x1 || Z < z0 || Z >= z1) continue; const nk = (c, u) => { const f = (u / w + 1) / 2; return [c.x + c.nx * u, c.ys + (c.yg - c.ys) * f + 0.3 - c.d, c.z + c.nz * u]; }; dort(nk(a, w), nk(a, -w), nk(b, -w), nk(b, w)); if (t === 0) continue; for (const y of [-1, 1]) { const pay = (c, u) => { const x = c.x + c.nx * u * y, z = c.z + c.nz * u * y, h = Y.taban(x, z); return [x, h === h ? h : (y < 0 ? c.ys : c.yg) + 0.05, z]; }; dort(pay(a, w + 0.05), pay(b, w + 0.05), pay(b, w + 1.6), pay(a, w + 1.6)); } }
    for (const s of this._yakin(Y.wKare, x0, z0)) { const [ax, az, bx, bz, alt, ust] = Y.duvar[s], X = (ax + bx) / 2, Z = (az + bz) / 2; if (X < x0 || X >= x1 || Z < z0 || Z >= z1 || ust <= alt) continue; dort([ax, alt, az], [bx, alt, bz], [bx, ust, bz], [ax, ust, az]); }
    if (I.length) o.c.push(this._ag(V, I));
  }
  _yakin(M, x0, z0) { const S = new Set(); for (const x of [x0, x0 + KARO - 0.01]) for (const z of [z0, z0 + KARO - 0.01]) for (const v of M.get(no(Math.floor(x / 32), Math.floor(z / 32))) || []) S.add(v); return S; }
  // ---------------------------------------------------------------- hareketli araçlar
  /** Bu karede çevrede duran ve giden araçlar: { x, y, z, aci, egim?, L, W (yarı en), H, m? (kg) }. Nesne aynı kaldıkça kutusu da aynı kalır.
   *  m verilirse vurulunca itilir ve lastikleri kilitli kayar (itilenler); m yoksa (tramvay, öteki oyuncu) yerinden oynamaz */
  araclar(liste) {
    const K = this.kose, w = this.w, R = this.R; this.kareNo++; for (const a of liste) {
      let s = K.get(a); if (!s) { s = a.m ? this._agirlik(a) : this.oyuk.pop(); if (!s) { const g = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()); s = { g, c: w.createCollider(R.ColliderDesc.cuboid(1, 1, 1).setDensity(0).setFriction(0.25).setRestitution(0.1).setCollisionGroups(grup(HAREKET, ARABA)), g), a: { x: 0, y: 0, z: 0, q: 0, e: 0 }, b: { x: 0, y: 0, z: 0, q: 0, e: 0 } }; } K.set(a, s); s.kim = a; s.yeni = true; s.g.setEnabled(true); s.c.setHalfExtents({ x: a.W, y: a.H / 2 - 0.1, z: a.L / 2 }); }
      s.kare = this.kareNo; if (s.serbest) continue; const e = s.a, y = s.b; e.x = y.x; e.y = y.y; e.z = y.z; e.q = y.q; e.e = y.e; y.x = a.x; y.y = a.y + a.H / 2 + 0.1; y.z = a.z; y.q = a.aci; y.e = a.egim || 0; if (s.yeni || Math.abs(e.x - y.x) + Math.abs(e.z - y.z) > 6) { s.yeni = false; Object.assign(e, y); s.durgun = true; this._otur(s); } else s.durgun = Math.abs(e.x - y.x) + Math.abs(e.z - y.z) + Math.abs(e.y - y.y) < 1e-5;
    }
    for (const [a, s] of K) if (s.kare !== this.kareNo) { K.delete(a); s.g.setEnabled(false); if (s.m) { this._birak(s, false); this.oyukM.push(s); } else this.oyuk.push(s); }
  }
  /** Gövdeyi yerine koyar ve durdurur: havuzdan gelen ya da başka yere taşınan gövdede eski hız kalmasın */
  _otur(s) { const y = s.b; s.g.setTranslation(y, false); s.g.setRotation(this._don(y.q, y.e), false); s.it = 0; if (s.m) { SIFIR.x = SIFIR.y = SIFIR.z = 0; s.g.setLinvel(SIFIR, false); s.g.setAngvel(SIFIR, false); s.dingin = true; } }
  /** İtilebilen araç kutusu: yalnız yatayda kayar ve döner */
  _agirlik(a) {
    const R = this.R, w = this.w; let s = (this.oyukM ||= []).pop(); if (!s) { const g = w.createRigidBody(R.RigidBodyDesc.dynamic().setGravityScale(0).enabledTranslations(true, false, true).enabledRotations(false, true, false).setCanSleep(false)); s = { g, c: w.createCollider(R.ColliderDesc.cuboid(1, 1, 1).setDensity(0).setFriction(0.25).setRestitution(0.1).setCollisionGroups(grup(HAREKET, ARABA | SERBEST)), g), a: { x: 0, y: 0, z: 0, q: 0, e: 0 }, b: { x: 0, y: 0, z: 0, q: 0, e: 0 }, m: 1, serbest: false, durdu: 0 }; }
    const J = a.m * (a.L * a.L + 4 * a.W * a.W) / 12; s.m = a.m; s.g.setAdditionalMassProperties(a.m, { x: 0, y: 0, z: 0 }, { x: J, y: J, z: J }, { x: 0, y: 0, z: 0, w: 1 }, true); return s;
  }
  _birak(s, v) { if (s.serbest === v) return; s.serbest = v; s.yeni = v; s.durdu = 0; s.ic = v && this._ic(s); this._grupla(s); }
  _grupla(s) { s.c.setCollisionGroups(!s.serbest ? grup(HAREKET, ARABA | SERBEST) : s.ic ? grup(HAREKET, ARABA | SABIT) : grup(HAREKET | SERBEST, ARABA | SABIT | HAREKET | SERBEST)); }
  /** Araç başka bir aracın içinde mi. Trafikte kavşakta iç içe geçen araçlar olur; biri vurulunca ötekiyle çarpışmaya başlarsa fizik ikisini de fırlatır. İç içeyken birbirlerine değmezler, ayrılınca değerler */
  _ic(s) { const k = this.icS ||= new this.R.Cuboid(1, 1, 1), e = k.halfExtents, h = s.c.halfExtents(); e.x = h.x - 0.08; e.y = h.y - 0.08; e.z = h.z - 0.08; return !!this.w.intersectionWithShape(s.g.translation(), s.g.rotation(), k, undefined, grup(HAREKET | SERBEST | ARABA, HAREKET | SERBEST), s.c); }
  /** Adımdan önce: yolundaki aracı yerine götüren hız; itilmiş araçta lastiğin freni. Park etmiş araba boyuna yalnız el freniyle, yana dört lastikle direnir. agir: çarpmayla değil, dayanıp sürekli itmeyle oynayan araç ağır ağır kayar */
  _yurut(s, x, z, q) {
    s.dingin = false; const g = s.g, L = this.hv ||= { x: 0, y: 0, z: 0 }, A = this.ha ||= { x: 0, y: 0, z: 0 }; if (s.serbest) { const v = g.linvel(), w = g.angvel(), h = Math.hypot(v.x, v.z), q = this._yon(g), S = Math.sin(q), C = Math.cos(q), u = v.x * S + v.z * C, n = v.x * C - v.z * S, ag = s.agir ? 1.2 + h * 4 : 99, f = H / Math.max(1e-6, h), a = u * Math.max(0, 1 - Math.min(ag, s.kim.tur === 'trafik' ? LASTIK : EL_FREN) * f), b = n * Math.max(0, 1 - Math.min(ag, LASTIK) * f); L.x = a * S + b * C; L.z = a * C - b * S; A.y = w.y * Math.max(0, 1 - 4.5 * H / Math.max(1e-6, Math.abs(w.y))); s.durdu = h < 0.15 && Math.abs(w.y) < 0.12 ? s.durdu + 1 : 0; }
    else { const p = g.translation(); L.x = (x - p.x) / H; L.z = (z - p.z) / H; A.y = aciF(q, this._yon(g)) / H; if (Math.hypot(L.x, L.z) > 45) { const y = this.yo ||= { x: 0, y: 0, z: 0 }; y.x = x; y.y = p.y; y.z = z; g.setTranslation(y, true); g.setRotation(this._don(q, 0), true); L.x = L.z = A.y = 0; } } g.setLinvel(L, true); g.setAngvel(A, true);
  }
  _yon(g) { const r = g.rotation(); return 2 * Math.atan2(r.y, r.w); }
  /** İtilmiş araçların yeri: f(nesne, x, z, aci, ilk, bitti). bitti: durdu, bundan sonra yine verilen yerde durur */
  itilenler(f) { for (const [a, s] of this.kose) { if (!s.serbest) continue; const p = s.g.translation(), q = this._yon(s.g), son = s.durdu > (s.agir ? 40 : 12); f(a, p.x, p.z, q, s.yeni, son); s.yeni = false; if (son) { this._birak(s, false); s.b.x = p.x; s.b.z = p.z; s.b.q = q; s.durgun = true; } } }
  _don(q, e) { const r = this.dn ||= { x: 0, y: 0, z: 0, w: 1 }, s = Math.sin(q / 2), c = Math.cos(q / 2), a = Math.sin(-e / 2), b = Math.cos(e / 2); r.x = c * a; r.y = s * b; r.z = -s * a; r.w = c * b; return r; }
  /** Bir sabit adım. t: bu karedeki adımların kaçta kaçı bitti (0..1); öteki araçlar kare içinde eşit ilerler */
  adim(t = 1) { const p = this.yr ||= { x: 0, y: 0, z: 0 }; const X = this.i0 * KARO + 10, Z = this.j0 * KARO + 10; for (const s of this.kose.values()) { if (s.durgun && !s.m) continue; const { a, b } = s, d = aciF(b.q, a.q); if (s.m) { s.yakin = Math.abs(b.x - X) < 32 && Math.abs(b.z - Z) < 32; if (!s.serbest && !s.yakin && s.durgun) { if (!s.dingin) this._otur(s); } else this._yurut(s, s.hx = s.durgun ? b.x : a.x + (b.x - a.x) * t, s.hz = s.durgun ? b.z : a.z + (b.z - a.z) * t, s.hq = s.durgun ? b.q : a.q + d * t); continue; } p.x = a.x + (b.x - a.x) * t; p.y = a.y + (b.y - a.y) * t; p.z = a.z + (b.z - a.z) * t; s.g.setNextKinematicTranslation(p); s.g.setNextKinematicRotation(this._don(a.q + d * t, a.e + (b.e - a.e) * t)); } this.w.step();
    for (const s of this.kose.values()) if (s.m && s.serbest) { if (s.ic && !this._ic(s)) { s.ic = false; this._grupla(s); } } else if (s.m && s.yakin) { const p = s.g.translation(); const sap = Math.abs(p.x - s.hx) + Math.abs(p.z - s.hz); if (sap > 0.02 || Math.abs(aciF(this._yon(s.g), s.hq)) > 0.01) { this._birak(s, true); s.agir = false; } else if (s.durgun && sap > 1e-4) { if ((s.it = (s.it || 0) + H) > 0.35) { this._birak(s, true); s.agir = true; s.it = 0; } } else if (s.it) s.it = Math.max(0, s.it - H * 2); } }
  /** Yaylı kamera kolu: r yarıçaplı küre a'dan b'ye taranır; yapıya, zemine ya da araca ilk değdiği oran (değmezse 1) */
  supur(ax, ay, az, bx, by, bz, r) { const k = this.kure ||= new this.R.Ball(r), p = this.kp ||= { x: 0, y: 0, z: 0 }, v = this.kv ||= { x: 0, y: 0, z: 0 }; k.radius = r; p.x = ax; p.y = ay; p.z = az; v.x = bx - ax; v.y = by - ay; v.z = bz - az; const h = this.w.castShape(p, DUZ, v, k, 0, 1, false, undefined, grup(ARABA, SABIT | ZEMIN | HAREKET)); return h ? Math.max(0, h.time_of_impact) : 1; }
  /** Çevredeki yapıları ve araçları hemen kurar: binerken yer sınamak için. liste boşsa araçları kaldırır */
  hazirla(x, z, liste) { this.guncelle(x, z, 1e9); this.araclar(liste); if (liste.length) this.adim(); }
  /** Yarı eni W, yarı boyu L olan araba burada bir yapıya ya da araca değer mi. atla: hesaba katılmayan araç türü */
  deger(x, y, z, bas, W, L, atla) { const k = this.kasaS ||= new this.R.Cuboid(1, 0.45, 1), e = k.halfExtents, p = this.kp ||= { x: 0, y: 0, z: 0 }; e.x = W; e.z = L; p.x = x; p.y = y + 0.7; p.z = z; const T = this.atlanan ||= new Set(); return !!this.w.intersectionWithShape(p, this._don(Math.PI - bas, 0), k, undefined, grup(ARABA, SABIT | HAREKET), undefined, undefined, T.size && atla ? c => !T.has(c.handle) : undefined); }
  /** Yer sınamasında yok sayılacak araçlar */
  atlaKur(tur) { const T = this.atlanan ||= new Set(); T.clear(); for (const [a, s] of this.kose) if (a.tur === tur) T.add(s.c.handle); }
  bitir() { this.w.free(); this.karolar.clear(); this.kose.clear(); }
}
export const GRUP = grup(ARABA, SABIT | HAREKET | ZEMIN);

// ---------------------------------------------------------------- Rapier'in yüklenmesi
// Rapier 4 MB'lık tek dosyadır. Ana iş parçacığında çözülmesi ve ilk adımda derlenmesi oyunu çeyrek saniye durdurur; ikisi de bu dosyanın işçi olarak açılan kopyasında yapılır.
// Çözülmüş modül ana iş parçacığına geçer; işçide derlenen kod da onunla gelir, ilk adım orada zaten atılmıştır.
const RAPIER = new URL('../vendor/rapier/rapier.mjs', import.meta.url).href, ISCI = 'rapier-isci', duzden = async () => { const R = (await import('../vendor/rapier/rapier.mjs')).default; await R.init(); return R; };
let rapierSoz = null;
/** Kullanıma hazır Rapier. İşçi açılamaz ya da işini bitiremezse bilinen yoldan yüklenir */
export function rapierYukle() { return rapierSoz ||= (typeof Worker === 'undefined' || typeof document === 'undefined' ? duzden() : iscide().catch(h => { console.warn('rapier işçisi:', h.message || h); return duzden(); })).catch(h => { rapierSoz = null; throw h; }); }
async function iscide() {
  const w = new Worker(import.meta.url, { type: 'module', name: ISCI }); try {
    const { kod, modul } = await new Promise((t, h) => { const z = setTimeout(() => h(new Error('süre doldu')), 20000); w.onmessage = e => { clearTimeout(z); e.data.hata ? h(new Error(e.data.hata)) : t(e.data); }; w.onerror = e => { clearTimeout(z); h(new Error(e.message || 'açılmadı')); }; });
    return await modulden(kod, modul);
  } finally { w.terminate(); }
}
/** kod: içindeki gömülü ikili çıkarılmış Rapier betiği */
async function modulden(kod, modul) { const u = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })); globalThis.rapierModul = modul; try { const R = (await import(u)).default; await R.init(); return R; } finally { delete globalThis.rapierModul; URL.revokeObjectURL(u); } }
/** Betikten gömülü ikiliyi ayırır: { kod, ikili (base64) } */
export function rapierAyir(s) { const c = 'toByteArray("', k = 'module_or_path:', i = s.indexOf(c), a = s.lastIndexOf(k, i) + k.length, j = s.indexOf('").buffer', i); if (i < 0 || a < k.length || j < 0 || i - a > 12) throw new Error('rapier.mjs beklenen biçimde değil'); return { kod: s.slice(0, a) + 'globalThis.rapierModul' + s.slice(j + 9), ikili: s.slice(i + c.length, j) }; }
/** Sürüşte kullanılan bütün yolları bir kez çalıştırır: derleme burada olur */
export async function rapierIsit(R) {
  const { Araba } = await import('./araba.js'), yer = () => 0, D = new ArabaDunya(R, { yuzey: { arazi: yer, taban: yer, kot: yer, s: { tur: 0 }, sKare: new Map(), dKare: new Map(), wKare: new Map(), dalis: [], serit: [], duvar: [] }, agac: (x0, x1, z0, z1, f) => f(x0 + 3, z0 + 3, 9, true), kutular: () => [{ x: 6, z: 0, a: 1, b: 1, h: 2, y0: 0, cs: 1, sn: 0 }] });
  D._ag([-9, 0, -9, 9, 0, -9, 0, 3, -9], [0, 1, 2], R.TriMeshFlags.FIX_INTERNAL_EDGES); const L = [{ x: 0, y: 0, z: -9, aci: 0, L: 4, W: 0.9, H: 1.5, m: 1400 }, { x: 4, y: 0, z: -14, aci: 0, L: 7, W: 1.3, H: 3.3 }]; D.hazirla(0, 0, L); for (const tip of [0, 1]) { const a = new Araba(tip, D).koy(0, 0, 0); for (let i = 0; i < 90; i++) { D.guncelle(a.x, a.z, 9); L[1].z += 0.05; D.araclar(L); a.adim(H, { gaz: 1, fren: i > 70 ? 1 : 0, yon: i > 40 ? 0.5 : 0, el: i > 80 }); D.itilenler(() => {}); D.supur(a.x, 1.6, a.z, a.x + 5, 2, a.z + 5, 0.2); } D.deger(0, 0, 0, 0, 0.9, 2.2, false); a.bitir(); } D.araclar([]); D.bitir();
}
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope && globalThis.name === ISCI) (async () => {
  try { const c = await fetch(RAPIER); if (!c.ok) throw new Error('rapier.mjs ' + c.status); const { kod, ikili } = rapierAyir(await c.text()), b = atob(ikili), d = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) d[i] = b.charCodeAt(i); const modul = await WebAssembly.compile(d); await rapierIsit(await modulden(kod, modul)); postMessage({ kod, modul }); } catch (h) { postMessage({ hata: String(h?.message || h) }); }
})();
