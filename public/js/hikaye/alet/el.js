// Elde iş gören uzun saplı aletler: süpürge, tırmık, kürek, levye. Alet dünyada bir yerde durur, eller ona gider.
// Süpürge ve tırmıkta düğme basılıyken çubuk aletin başını yürütür; gövde başın peşinden adım atar, çukura basmaz.
import * as THREE from 'three'; import { bedenEk } from './beden.js';
const V = () => new THREE.Vector3(), A = V(), B = V(), C = V(), X = V(), N = V(), Y = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), QC = new THREE.Quaternion(), DUZ = new THREE.Quaternion(), sik = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { v = sik((v - a) / (b - a)); return v * v * (3 - 2 * v); }, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const UC = { kurek: -1.0, tirmik: -0.87, supurge: -0.83, levye: -0.53 }, UST = { kurek: 0.555, tirmik: 0.48, supurge: 0.5, levye: 0.32 };

/** Dünyada duran tek alet: baş (uç) ve sapın yönüyle konur */
export class Alet {
  /** erken: çukurun içine giren alet yoldan önce çizilir */
  constructor(d, tur, { erken = false } = {}) { this.d = d; this.tur = tur; this.uc = UC[tur]; this.ust = UST[tur]; const o = this.o = d.E.tekil(tur); o.matrixAutoUpdate = false; o.frustumCulled = false; if (erken) o.renderOrder = -51; d.isle?.(o); d.grup.add(o); this.bas = V(); this.e = V().set(0, 1, 0); this.yuz = V(); this.ham = null; this.kt = 0; this.kp = V(); this.sp = V(); this.yer = V(); this.kq = new THREE.Quaternion(); this.sq = new THREE.Quaternion(); }
  goster(v) { this.o.visible = v; if (!v) this.ham = null; return this; }
  /** bas: ağzın ucu (dünya), e: ağızdan sapa birim yön, yuz: ağzın sırtının baktığı yön (+Z) */
  koy(bas, e, yuz) {
    this.bas.copy(bas); this.e.copy(e).normalize(); N.copy(yuz).addScaledVector(this.e, -yuz.dot(this.e)).normalize(); X.crossVectors(this.e, N); QA.setFromRotationMatrix(M.makeBasis(X, this.e, N)); this._kaydir(); this.e.set(0, 1, 0).applyQuaternion(QA); this.yuz.set(0, 0, 1).applyQuaternion(QA); this.o.matrix.makeRotationFromQuaternion(QA).setPosition(this.yer); this.bas.copy(this.yer).addScaledVector(this.e, this.uc); this.o.matrixWorldNeedsUpdate = true; return this;
  }
  /** İş değişince aletin yeri birden değişir (omuzdan yere, yerden kucağa). Alet oraya atlamaz: üçte bir saniyede, tutulduğu yerden dönerek geçer, eller de onunla gider */
  _kaydir() {
    const dt = this.d.sonDt || 0, h = this.ham, k = this.d.isci, o = A.copy(this.bas).addScaledVector(this.e, -this.uc), kq = QC.setFromAxisAngle(Y, -(k?.bas || 0)), kp = B.set(k?.x || 0, k?.y || 0, k?.z || 0); QB.copy(kq).invert(); o.sub(kp).applyQuaternion(QB); QA.premultiply(QB);   // kişinin ekseninde: kişi dönünce alet geride kalmaz
    if (h && dt > 0) { const u = h.p.distanceTo(o); if (u > 1.6) this.kt = 0; else if (u > Math.max(0.1, 5 * dt) || h.q.angleTo(QA) > 0.4) { this.kp.subVectors(this.sp, o); this.kq.copy(QA).invert().premultiply(this.sq); this.kt = 1; } } else this.kt = 0;
    this.ham ||= { p: V(), q: new THREE.Quaternion() }; this.ham.p.copy(o); this.ham.q.copy(QA); if (this.kt > 0) { this.kt = Math.max(0, this.kt - dt / 0.34); const w = yum(0, 1, this.kt); o.addScaledVector(this.kp, w); QA.premultiply(QB.slerpQuaternions(DUZ, this.kq, w)); } this.sp.copy(o); this.sq.copy(QA); QA.premultiply(kq); this.yer.copy(o.applyQuaternion(kq).add(kp));
  }
  /** Sap üzerinde, ağızdan u metre ötede bir yer */
  sapta(u, o) { return o.copy(this.bas).addScaledVector(this.e, u); }
  /** Sağ el üstte, sol el altta. bas: gövdenin yönü; sag, sol: ağızdan uzaklık (m) */
  eller(isci, bas, { sag = this.ust - this.uc, sol = -this.uc, ters = false } = {}) {
    sag = this._kay(isci, bas, 1, sag); sol = Math.min(this._kay(isci, bas, 0, sol), sag - (this.tur === 'levye' ? 0.16 : 0.24));
    const s = Math.sin(bas), c = Math.cos(bas), dun = (x, y, f, o) => o.set(c * x + s * f, y, s * x - c * f); isci.elHedef('sag', this.sapta(sag, A), { boru: B.copy(this.e).multiplyScalar(ters ? -1 : 1), avuc: dun(-0.75, -0.25, 0.35, C), sik: 0.9, r: 0.016, cift: true }); isci.elHedef('sol', this.sapta(sol, A), { boru: B.copy(this.e).negate(), avuc: dun(0.85, 0.1, 0.2, C), sik: 0.9, r: 0.016, cift: true }); return this;
  }
  /** El sapın üzerinde kolun rahat yetiştiği yere kayar: gövdenin arkasına ya da kolun boyundan uzağa gitmez */
  _kay(isci, bas, i, u) {
    const o = isci.D?.om?.[i]; if (!o) return u; const s = Math.sin(bas), c = Math.cos(bas), y = isci.grup.position, e = this.e, q = X.set(y.x + c * o.x - s * o.z, y.y + o.y, y.z + s * o.x + c * o.z).sub(this.bas), u0 = q.dot(e), p2 = q.lengthSq() - u0 * u0, h = Math.sqrt(Math.max(0, 0.55 * 0.55 - p2)); let a = u0 - h, b = u0 + h;
    const ge = -(s * e.x - c * e.z), z0 = -(s * (this.bas.x - y.x) - c * (this.bas.z - y.z)); if (ge > 0.05) { const yan = c * (this.bas.x - y.x) + s * (this.bas.z - y.z) + (c * e.x + s * e.z) * -z0 / ge; b = Math.min(b, Math.max(a, (-0.21 + yum(0.19, 0.28, Math.abs(yan)) * (i ? 0.27 : 0.17) - z0) / ge)); } u = sik(u, a, b); const g = 0.31 * 0.31 - p2; if (g > 0 && Math.abs(u - u0) < Math.sqrt(g)) u = Math.max(a, u0 - Math.sqrt(g)); return sik(u, 0.12, this.ust - this.uc - 0.03);
  }
  /** Yalnız sağ el, sap boyunca u metrede */
  tek(isci, bas, u) { const s = Math.sin(bas), c = Math.cos(bas); isci.elHedef('sag', this.sapta(u, A), { boru: B.copy(this.e).negate(), avuc: C.set(-c * 0.98 + s * 0.1, -0.12, -s * 0.98 - c * 0.1), sik: 0.9, r: 0.016, cift: true }); isci.elHedef('sol', null); return this; }
  boz() { this.o.removeFromParent(); }
}

/** Yürürken alet sağ elde, kol yanda sarkar: sap yere yakın yatık, ağzı önde aşağıda. Sol kol yürüyüşte serbesttir */
export function tasi(al, d, t = 0, { x = 0.285, y = 0.845, f = 0.07, ex = 0.05, ey = 0.36, ef = -0.93, u = Math.min(0.68, (al.ust - al.uc) * 0.5), yuz = 1 } = {}) {
  const i = d.isci, b = d.oyuncu.don, s = Math.sin(b), c = Math.cos(b), hiz = d.oyuncu.mod ? 0 : Math.min(1, Math.hypot(d.oyuncu.yaya.vx, d.oyuncu.yaya.vz) / 1.5), sal = Math.sin(t * 5.4) * hiz, ff = f + sal * 0.035; al.e.set(c * ex + s * ef, ey, s * ex - c * ef).normalize(); A.set(i.x + c * x + s * ff, i.y + y + Math.abs(sal) * 0.012, i.z + s * x - c * ff).addScaledVector(al.e, -u); al.koy(A.clone(), al.e.clone(), yuz > 0 ? Y : V().set(0, -1, 0)); return al.tek(i, b, u);
}

/** Süpürge ve tırmık: başı sen yürütürsün */
export class YerAleti {
  /** yuzey: YamaYuzey (kot, yerel), is(sonra: {u0, v0, u1, v1, hiz}, dt) → direnç 0…1, sinir: başın çukurun ortasından en çok uzaklığı (m) */
  constructor(d, al, { yuzey, is, sinir = 1.7, hiz = 0.85, uz = [0.74, 1.2], vurus = 0 }) { Object.assign(this, { d, al, yuzey, is, sinir, hiz, uz, vurus }); this.h = V(); this.vx = this.vz = 0; this.b = { x: 0, y: 0, z: 0, bas: 0 }; this.acik = false; this.direnc = 0; this.w = 0; this.kal = 0; this.t = 0; this.don = 0; }
  basla() {
    const { d } = this, o = d.oyuncu, b = o.don, y = this.yuzey; this.acik = true; this.b = { x: o.x, z: o.z, y: o.y, bas: b }; this.h.set(o.x + Math.sin(b) * 0.92, 0, o.z - Math.cos(b) * 0.92); const L = Math.hypot(this.h.x - y.yer[0], this.h.z - y.yer[1]); if (L > this.sinir) { this.h.x = y.yer[0] + (this.h.x - y.yer[0]) / L * this.sinir; this.h.z = y.yer[1] + (this.h.z - y.yer[1]) / L * this.sinir; } this.vx = this.vz = 0; this.kal = 1; this.son = null; this.kamera0 = { ky: o.ky };
    bedenEk(d.isci).iste('egil', 1, { a: 0.42, m: 0.05 }, 0.35); o.is({ durus: 'dur', gecis: 0.3, yer: dt => this._yer(dt || 0), kamera: this.kamera && ((k, dt) => this.kamera(k, dt, this)) }); return this;
  }
  bitir() { if (!this.acik) return; this.acik = false; bedenEk(this.d.isci).iste('egil', 0); this.d.oyuncu.birak(0.3); this.son?.(); }
  /** Çubuk aletin başını kameraya göre yürütür */
  adim(dt, g) {
    if (!this.acik) return; const { d, h, b, yuzey: y } = this, ky = d.oyuncu.ky, s = Math.sin(ky), c = Math.cos(ky), L = Math.min(1, Math.hypot(g.ileri, g.yan)), hz = this.hiz * (1 - 0.62 * this.direnc), ix = (s * g.ileri + c * g.yan) * hz, iz = (-c * g.ileri + s * g.yan) * hz, k = 1 - Math.exp(-dt * (L > 0.05 ? 8 : 14)); this.vx += (ix - this.vx) * k; this.vz += (iz - this.vz) * k; const x0 = h.x, z0 = h.z; h.x += this.vx * dt; h.z += this.vz * dt; const dx = h.x - y.yer[0], dz = h.z - y.yer[1], u = Math.hypot(dx, dz); if (u > this.sinir) { h.x = y.yer[0] + dx / u * this.sinir; h.z = y.yer[1] + dz / u * this.sinir; }
    // gövde: başla arası [yakın, uzak] aralığında kalır; çukura ve engele basmaz
    let gx = h.x - b.x, gz = h.z - b.z, r = Math.hypot(gx, gz) || 1; const f = r > this.uz[1] ? r - this.uz[1] : r < this.uz[0] ? r - this.uz[0] : 0; let nx = b.x + gx / r * f * Math.min(1, dt * 7), nz = b.z + gz / r * f * Math.min(1, dt * 7); const yon = Math.atan2(gx, -gz), sap = fark(yon, b.bas); if (Math.abs(sap) > 0.5) { const w = Math.sign(sap) * Math.min(1, (Math.abs(sap) - 0.5) * 2.2) * dt * 0.7; nx += -gz / r * w * r * -0.55; nz += gx / r * w * r * -0.55; }
    { const [a, w] = y.yerel(nx, nz), p = a / 0.92, q = w / 0.74, l = Math.hypot(p, q); if (l < 1) { const [ex, ez] = y.dunya(a / (l || 1), w / (l || 1)); nx = ex; nz = ez; } } if (d.dolu(nx, nz, 0.26)) { if (!d.dolu(nx, b.z, 0.26)) nz = b.z; else if (!d.dolu(b.x, nz, 0.26)) nx = b.x; else { nx = b.x; nz = b.z; } } const yol = Math.hypot(nx - b.x, nz - b.z) / Math.max(dt, 1e-3); b.x = nx; b.z = nz; b.bas += fark(yon, b.bas) * Math.min(1, dt * 5); b.y = d.zemin(b.x, b.z); d.isci.durus(yol > 0.16 ? 'yuru' : 'dur', { gecis: 0.3 }); this.kal = Math.max(0, this.kal - dt * 4);
    const p0 = y.yerel(x0, z0), p1 = y.yerel(h.x, h.z), hiz = Math.hypot(h.x - x0, h.z - z0) / Math.max(dt, 1e-3); this.surat = hiz; this.t += dt; if (this.kal < 0.4) this.direnc += (this.is({ u0: p0[0], v0: p0[1], u1: p1[0], v1: p1[1], hiz }, dt) - this.direnc) * Math.min(1, dt * 12);
  }
  _yer() { return this.b; }
  /** Aleti ve elleri yerine koyar; adim'dan sonra çağrılır */
  koy(dt) {
    const { d, h, b, al } = this, i = d.isci, s = Math.sin(b.bas), c = Math.cos(b.bas), vr = this.vurus && this.surat > 0.08 ? Math.sin(this.t * this.vurus) : 0, y = this.yuzey.kot(h.x, h.z) + 0.012 + this.kal * 0.16 + Math.max(0, vr) * 0.03; void dt; A.set(h.x + c * vr * 0.05, y, h.z + s * vr * 0.05); const uz = al.ust - al.uc, L = Math.hypot(h.x - b.x, h.z - b.z), hy = 1.2 - 0.18 * sik((L - 0.7) / 0.5), sx = 0.17, sf = 0.10 + 0.12 * sik((L - 0.75) / 0.45); B.set(b.x + c * sx + s * sf, b.y + hy, b.z + s * sx - c * sf).sub(A).normalize(); al.koy(A.clone(), B.clone(), Y); al.eller(i, b.bas, { sag: uz - 0.03 + 0.02 * vr, sol: -al.uc - 0.02 }); bedenEk(i).iste('egil', 1, { a: 0.24 + 0.34 * sik((L - 0.7) / 0.5), don: 0.1 + vr * 0.12 }, 0.35);
  }
}

/** Kürek: boşken önde taşınır, dolarken yığına girer, atarken öne savrulur. Zamanlar saniyedir */
const kare = (l, t) => { if (t <= l[0][0]) return l[0].slice(1); for (let i = 1; i < l.length; i++) if (t <= l[i][0]) { const a = l[i - 1], b = l[i], w = yum(a[0], b[0], t); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * w); } return l.at(-1).slice(1); };
//            sn   ağız: sağa, yukarı, ileri | sapın yönü: sağa, yukarı, geri | burulma | gövde eğimi
const BOS = [-0.10, 0.46, 0.78, 0.24, 0.74, 0.62, 0, 0.04], DOLU = [0.0, 0.66, 0.92, 0.30, 0.34, 0.90, 0, 0.12];
const kasadan = y => [[0, ...BOS], [0.38, 0.05, y + 0.34, 0.72, 0.12, 0.12, 0.99, 0, 0.08], [0.72, 0.03, y + 0.05, 1.16, 0.10, 0.10, 0.99, 0, 0.42], [0.86, 0.03, y + 0.06, 1.20, 0.10, 0.04, 0.99, 0, 0.44], [1.15, 0.04, y + 0.36, 1.06, 0.11, 0.02, 0.99, 0, 0.18], [1.6, ...DOLU]], yerden = [[0, ...BOS], [0.4, 0.05, 0.30, 0.78, 0.14, 0.55, 0.80, 0, 0.3], [0.7, 0.03, 0.03, 1.10, 0.14, 0.50, 0.85, 0, 0.62], [0.9, 0.03, 0.08, 1.08, 0.13, 0.36, 0.92, 0, 0.55], [1.5, ...DOLU]], at = [[0, ...DOLU], [0.30, 0.14, 0.50, 0.70, 0.12, 0.42, 0.90, 0, 0.30], [0.52, 0.04, 0.44, 1.16, 0.10, 0.44, 0.88, 0.1, 0.42], [0.66, 0.02, 0.36, 1.26, 0.09, 0.50, 0.84, 1.7, 0.46], [0.86, 0.04, 0.40, 1.16, 0.09, 0.50, 0.84, 2.0, 0.36], [1.25, ...BOS]];
export const ATIS = 0.62, KEPCE = 0.8, UZAK = 1.24;                      // yükün kürekten çıktığı an, yığına girdiği an, düştüğü yerin uzaklığı
export class KurekIsi {
  constructor(d, al) { this.d = d; this.al = al; this.dolu = false; this.k = null; this.t = 0; this.w = 0; this.s = 0; const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, C2 = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 9.1 + z * 5.3) * Math.sin(y * 8.3 + x * 3.1) * 0.10 + Math.sin(x * 23 + y * 19) * Math.sin(z * 27 - x * 11) * 0.07; p.setXYZ(i, x * 0.125 * (1 + n), z * 0.165 * (1 + n) + 0.16, Math.max(-0.012, y * 0.082 * (1 + n * 1.6))); const c = 0.5 + 0.5 * Math.sin(x * 61 + y * 47) * Math.sin(z * 53 + x * 31); C2.push(c, c, c); } g.setAttribute('color', new THREE.Float32BufferAttribute(C2, 3)); g.computeVertexNormals(); this.yuk = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#1f1e1d', roughness: 0.62, vertexColors: true })); this.yuk.castShadow = this.yuk.receiveShadow = true; this.yuk.visible = false; this.yuk.name = 'kurek-yuku'; this.yuk.position.set(0, al.uc, 0.022); al.o.add(this.yuk); d.isle?.(this.yuk); }
  get mesgul() { return !!this.k; }
  /** ne: 'kasa' (yük yüksekte), 'yer', 'at'. an(): malzemenin yer değiştirdiği an; bitti(): hareket bitince */
  oynat(ne, { y = 1.0, an, bitti } = {}) { this.k = { l: ne === 'kasa' ? kasadan(y) : ne === 'yer' ? yerden : at, sn: ne === 'at' ? ATIS : KEPCE, an, bitti, ne }; this.t = 0; }
  adim(dt) {
    const { d, al } = this, i = d.isci, b = d.oyuncu.mod ? i.bas : d.oyuncu.don, k = this.k; this.s += dt; let q; if (k) { const once = this.t; this.t += dt; q = kare(k.l, this.t); if (once < k.sn && this.t >= k.sn) { this.dolu = k.ne !== 'at'; k.an?.(); } if (this.t >= k.l.at(-1)[0]) { this.k = null; k.bitti?.(); } } else { const y = this.dolu ? DOLU : BOS, h = Math.min(1.4, Math.hypot(d.oyuncu.yaya.vx, d.oyuncu.yaya.vz)), n = Math.sin(this.s * 5.9) * 0.022 * h; q = y.slice(); q[1] += n; q[0] += Math.sin(this.s * 2.95) * 0.018 * h; } this.q ||= q.slice(); const w = k ? 1 - Math.exp(-dt * 26) : 1 - Math.exp(-dt * 10); for (let j = 0; j < 8; j++) this.q[j] += (q[j] - this.q[j]) * w; q = this.q.slice(); /* yatık sap gövdenin sağından geçer, gövde sağa döner; dik sap önde durur */ const yat = 1 - yum(0.5, 0.72, q[4] / Math.hypot(q[3], q[4], q[5])); q[3] += Math.max(0, (0.29 - q[0]) * q[5] / q[2] - q[3]) * yat;
    const s = Math.sin(b), c = Math.cos(b), dun = (x, y, f, o) => o.set(c * x + s * f, y, s * x - c * f), bas = dun(q[0], q[1], q[2], new THREE.Vector3()).add(A.set(i.x, i.y, i.z)), e = dun(q[3], q[4], -q[5], new THREE.Vector3()).normalize(), y2 = new THREE.Vector3(0, 1, 0).addScaledVector(e, -e.y).normalize(); if (Math.abs(q[6]) > 0.01) y2.applyAxisAngle(e, -q[6]); al.koy(bas, e, y2); al.eller(i, b, { sag: 1.45, sol: this.dolu || k ? 0.72 : 0.85 }); bedenEk(i).iste('egil', 1, { a: q[7], m: q[7] * 0.14, don: 0.5 * yat }, 0.12); this.yuk.visible = this.dolu;
  }
  birak() { bedenEk(this.d.isci).iste('egil', 0); this.k = null; }
}
