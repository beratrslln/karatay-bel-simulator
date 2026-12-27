// Araba sürüşü. Fizik Rapier'in hazır araç denetleyicisidir (DynamicRayCastVehicleController); DOM ve sahne bilmez.
// Vites, gaz, geri, hıza göre direksiyon açısı ve doğrulma: Sketchbook (Car.ts, Vehicle.ts), © 2020 swift502, MIT; public/vendor/sketchbook/LICENSE. Hızlar ve kuvvetler gerçek arabaya göre ayarlandı.
// Yön: bas 0 kuzey, saat yönünde (rad). İleri (sin, -cos), sağ (cos, sin). egim > 0 burun yukarı, yatis > 0 sağ yan yukarı. Gövdenin kendi ekseni: +z ileri, +y yukarı, +x sol.
import { GRUP, H } from './araba-dunya.js';
const kir = (v, a, b) => Math.min(b, Math.max(a, v)), PI2 = Math.PI * 2;
export const aciFark = (a, b) => { let d = (a - b) % PI2; if (d > Math.PI) d -= PI2; else if (d < -Math.PI) d += PI2; return d; };

// prius: kütle, atalet, ağırlık merkezi, tekerlek yerleri, sürtünme ve gövde kutuları public/model/prius kaynağındaki prius.sdf'ten (Open Robotics, CC0). kutu: [x, y, z, yarı en, yarı yükseklik, yarı boy, öne eğim]
// itme: tekerdeki en büyük itme (N), guc W, vites: [0, 1. vitesin en yüksek hızı, …] m/sn (Car.ts gearsMaxSpeeds)
export const TIP = [
  { ad: 'prius', m: 1326, com: [0, 0.48, 0.266], atalet: [2581.13, 2681.95, 591.31], r: 0.31265, teker: [[0.76, 0.3, 1.41], [-0.76, 0.3, 1.41], [0.786, 0.3, -1.45], [-0.786, 0.3, -1.45]], mu: [0.9, 1.1], L: 4.62, W: 0.88, H: 1.5, on: 2.27, arka: -2.35, itme: 6200, guc: 66000, vites: [0, 14, 25, 36, 45, 52], tepe: 47.2, yanal: 7.2, yatma: 0.0062, dalma: 0.0021, cda: 0.62, fren: 1.02, cekis: [1, 0], yay: 1.45, donus: 0.62,
    kutu: [[0, 0.625, -0.05, 0.8763, 0.475, 1.05, 0], [0, 0.458, 2, 0.6686, 0.2833, 0.24, 0], [0, 0.676, 1.9008, 0.799, 0.1327, 0.2466, 0.3412], [0, 1.0323, 0.8751, 0.5842, 0.1362, 0.8271, 0.3355], [0, 1.386, -0.1612, 0.6396, 0.0859, 0.313, 0.135], [0, 1.36, -0.8177, 0.6426, 0.1133, 0.3856, -0.069], [0, 1.1751, -1.6405, 0.6339, 0.1221, 0.5582, -0.262], [0, 0.8882, -1.6371, 0.894, 0.2414, 0.5695, 0], [0, 0.5779, -2.0545, 0.8908, 0.2907, 0.256, 0]] },
  { ad: 'spor', m: 1460, com: [0, 0.42, 0.02], atalet: [2550, 2800, 560], r: 0.3843, teker: [[0.9025, 0.3843, 1.3994], [-0.9025, 0.3843, 1.3994], [0.9025, 0.3843, -1.3994], [-0.9025, 0.3843, -1.3994]], mu: [1.15, 1.3], L: 4.36, W: 1.03, H: 1.15, on: 2.18, arka: -2.18, itme: 13000, guc: 300000, vites: [0, 19, 32, 45, 57, 72], tepe: 66, yanal: 9.2, yatma: 0.0036, dalma: 0.0013, cda: 0.62, fren: 1.2, cekis: [0.35, 0.65], yay: 1.9, donus: 0.58, kutu: [[0, 0.5, 0, 1.0, 0.27, 2.14, 0], [0, 0.93, -0.2, 0.66, 0.2, 0.95, 0]] }
];

export class Araba {
  /** tip: TIP sırası. dunya: ArabaDunya */
  constructor(tip, dunya) {
    const T = this.T = TIP[tip], R = dunya.R; this.tip = tip; this.dunya = dunya; const D = R.RigidBodyDesc.dynamic().setCanSleep(false).setCcdEnabled(true).setAngularDamping(0.35).setAdditionalMassProperties(T.m, { x: T.com[0], y: T.com[1], z: T.com[2] }, { x: T.atalet[0], y: T.atalet[1], z: T.atalet[2] }, { x: 0, y: 0, z: 0, w: 1 }), g = this.g = dunya.w.createRigidBody(D); g.setAdditionalSolverIterations?.(4);
    for (const [x, y, z, a, b, c, e] of T.kutu) dunya.w.createCollider(R.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setRotation({ x: Math.sin(e / 2), y: 0, z: 0, w: Math.cos(e / 2) }).setDensity(0).setFriction(0.2).setRestitution(0.1).setCollisionGroups(GRUP), g);
    const c = this.c = dunya.w.createVehicleController(g); c.indexUpAxis = 1; c.setIndexForwardAxis = 2; const k = this.k = (PI2 * T.yay) ** 2 / 4, sn = Math.sqrt(k * 4) / 2, dA = T.teker[0][2] - T.teker[2][2], onP = (T.com[2] - T.teker[2][2]) / dA; this.boyDin = dA; this.rest = 0.32;   // k: Rapier yayı kütleyle çarpar
    T.teker.forEach(([x, y, z], i) => { const cok = 9.81 * (i < 2 ? onP : 1 - onP) / 2 / k; c.addWheel({ x, y: y + this.rest - cok, z }, { x: 0, y: -1, z: 0 }, { x: -1, y: 0, z: 0 }, this.rest, T.r); c.setWheelSuspensionStiffness(i, k); c.setWheelSuspensionCompression(i, sn * 0.72); c.setWheelSuspensionRelaxation(i, sn * 0.95); c.setWheelMaxSuspensionTravel(i, 0.26); c.setWheelMaxSuspensionForce(i, 60000); c.setWheelFrictionSlip(i, T.mu[i >> 1]); c.setWheelSideFrictionStiffness(i, 1); });
    this.x = this.y = this.z = this.bas = 0; this.egim = this.yatis = 0; this.u = this.s = 0; this.w = 0; this.vites = 1; this.degis = 0; this.dir = this.dirV = 0; this.yol = this.yolArka = 0; this.devir = 0; this.kayma = 0; this.bir = 0; this.vurus = 0; this.gazR = this.frenR = 0; this.yat = this.yatV = this.one = this.oneV = 0; this.darbe = 0; this.susO = new Float64Array(4); this.havada = false; this.ters = 0; this.bekle = 0; this.sab = null; this.sus = new Float64Array(4);
    g.recomputeMassPropertiesFromColliders();   // kütle ilk adımda hesaplanır; tekerler ondan önce kütlesiz gövdeye dokunursa Rapier gövdeyi devre dışı bırakıyor
    this.a = this._bos(); this.b = this._bos(); this.cizim = this._bos(); this.v0 = { x: 0, y: 0, z: 0 }; this.imp = { x: 0, y: 0, z: 0 };
  }
  _bos() { return { x: 0, y: 0, z: 0, q: [0, 0, 0, 1], teker: [0, 0, 0, 0], dir: 0, yol: 0, yolArka: 0, yat: 0, one: 0 }; }
  /** Duran arabayı koyar. y: hangi kata (köprü üstü ya da altı) konacağı */
  koy(x, z, bas, y = null) {
    const Y = this.dunya.yuzey; this.dunya.guncelle(x, z, 1e9); const T = this.T, s = Math.sin(bas), c = Math.cos(bas), ust = y === null ? Y.kot(x, z, 1e9) : y + 0.9, k = (f, r) => Y.kot(x + s * f + c * r, z - c * f + s * r, ust + 0.35), on = (k(T.teker[0][2], -0.76) + k(T.teker[0][2], 0.76)) / 2, ar = (k(T.teker[2][2], -0.76) + k(T.teker[2][2], 0.76)) / 2, e = Math.atan2(on - ar, this.boyDin), yy = (on * -T.teker[2][2] + ar * T.teker[0][2]) / this.boyDin;
    const t = (Math.PI - bas) / 2, sy = Math.sin(t), cy = Math.cos(t), sx = Math.sin(-e / 2), cx = Math.cos(e / 2); this.g.setTranslation({ x, y: yy + 0.02, z }, true); this.g.setRotation({ x: cy * sx, y: sy * cx, z: -sy * sx, w: cy * cx }, true); this.g.setLinvel({ x: 0, y: 0, z: 0 }, true); this.g.setAngvel({ x: 0, y: 0, z: 0 }, true); this.vites = 1; this.dir = this.dirV = 0; this.u = this.s = 0; this.yat = this.yatV = this.one = this.oneV = 0; this.bir = 0; this.sab = null; this.bas = bas; this._oku(); this.susO.set(this.sus); this._yaz(this.b); this._yaz(this.a); this._ciz(1); return this;
  }
  /** v hızında tekerin en çok döndüğü açı (rad) */
  enDar(v) { const T = this.T; return Math.min(T.donus, this.boyDin * T.yanal / Math.max(1, v * v) + 0.002); }
  /** dt: kare süresi. k: { gaz, fren (0..1; durunca geri), yon (−1..1), el } */
  adim(dt, k) {
    this.bir += Math.min(0.1, dt); this.vurus = this.darbe = 0; const n = Math.floor(this.bir / H + 1e-6); for (let i = 0; i < n; i++) { const t = this.a; this.a = this.b; this.b = t; this._adim(k, (i + 1) / n); this._yaz(this.b); } this.bir = Math.max(0, this.bir - n * H); this._ciz(this.bir / H); return n;
  }
  _adim(k, t) {
    const { T, c, g } = this, v = this.u, hz = Math.abs(v), gazT = kir(k.gaz || 0, 0, 1), frenT = kir(k.fren || 0, 0, 1), el = !!k.el;
    // ---- geri: durunca fren pedalı geri vites olur (Car.ts'te S)
    let gaz = gazT, fren = frenT; if (this.vites < 0) { gaz = frenT; fren = gazT; if (gazT > 0.05 && v > -0.6) { this.vites = 1; gaz = gazT; fren = 0; } } else if (frenT > 0.05 && gazT < 0.05 && v < 0.5) { this.bekle += H; if (this.bekle > 0.2) { this.vites = -1; gaz = frenT; fren = 0; } } else this.bekle = 0;
    this.gazR += kir(gaz - this.gazR, -H * 8, H * 4); this.frenR += kir(fren - this.frenR, -H * 12, H * 7);
    // ---- vites (Car.ts update): her vitesin hızı dolunca bir üstüne, düşünce bir altına
    const V = T.vites; let F = 0; if (this.degis > 0) this.degis -= H; else if (this.vites < 0) F = -T.itme * (0.55 * kir((8 + v) / 8, 0, 1) + 0.35 * kir(1 + v, 0, 1)) * this.gazR; else { const p = (V[this.vites] - v) / (V[this.vites] - V[this.vites - 1]); if (p < 0.1 && this.vites < 5) { this.vites++; this.degis = 0.2; } else if (this.vites > 1 && p > 1.2) { this.vites--; this.degis = 0.12; } else F = Math.min(T.itme, T.guc / Math.max(1, v)) * kir(p * 2 + 0.35, 0, 1) * this.gazR; }
    F *= kir((T.tepe + 0.5 - hz) / 2, 0, 1); if (this.frenR > 0.02) F = 0;   // Rapier itme varken freni saymaz
    // ---- direksiyon: hız arttıkça açı daralır, kayarken kayma yönüne kırılabilir (Car.ts physicsPreStep). Dönme hızı elle çevrilen direksiyonunki gibi sınırlıdır: Car.ts'in yayı hızlıyken arabayı yana atıyordu
    const enD = this.enDar(v), s2 = T.donus / enD, kay = hz > 4 && v > 0 ? Math.atan2(this.s, hz) : 0, yon = kir(k.yon || 0, -1, 1); let hedef = yon * T.donus / s2; if (Math.abs(kay) > 0.06) hedef = yon > 0 ? Math.max(hedef, Math.min(kay, T.donus) * yon) : yon < 0 ? Math.min(hedef, Math.max(kay, -T.donus) * -yon) : hedef; hedef = kir(hedef, -T.donus, T.donus);
    { const ar = hedef - this.dir, sn = (Math.abs(kay) > 0.06 ? T.donus * 4 : T.donus / s2 * (Math.abs(hedef) > Math.abs(this.dir) && hedef * this.dir >= 0 ? 3.5 : 6)) + 0.02; this.dirV += (kir(ar * 14, -sn, sn) - this.dirV) * 0.35; this.dir += this.dirV * H; } for (let i = 0; i < 2; i++) c.setWheelSteering(i, -this.dir);
    // ---- kuvvetler
    const dur = gaz < 0.03 && hz < 0.35 && Math.abs(this.s) < 0.4, top = T.fren * T.m * 9.81 * H, Fr = this.frenR * top; for (let i = 0; i < 4; i++) { const on = i < 2, b = on ? Fr * 0.33 : Fr * 0.17; c.setWheelEngineForce(i, el && !on ? 0 : F * (on ? T.cekis[0] : T.cekis[1]) / 2); c.setWheelBrake(i, el && !on ? 1e6 : dur ? top : b); c.setWheelFrictionSlip(i, el && !on && hz > 2 ? T.mu[1] * 0.55 : T.mu[i >> 1]); }
    const m = g.linvel(), sur = Math.hypot(m.x, m.y, m.z), I = this.imp, f = -(0.6 * T.cda * sur + (this.gazR < 0.03 && !this.havada ? T.m * 0.4 / Math.max(4, sur) : 0)) * H;   // hava direnci; gaz bırakılınca motor da yavaşlatır
    I.x = m.x * f; I.y = 0; I.z = m.z * f; g.applyImpulse(I, true); const v0 = this.v0; v0.x = m.x; v0.y = m.y; v0.z = m.z;
    c.updateVehicle(H, undefined, GRUP); this.dunya.adim(t);
    const q = g.linvel(), dv = Math.hypot(q.x - v0.x, q.z - v0.z); if (dv > 0.75 && dv > this.vurus) this.vurus = dv; this._oku();
    // ---- durunca yerinde kalır; devrilirse kendiliğinden doğrulur (Car.ts: üçten az teker değiyorsa)
    if (dur && !this.havada && Math.hypot(this.u, this.s) < 0.12 && this.vurus < 0.3) { const p = g.translation(); const S = this.sab ||= { x: p.x, z: p.z, n: 0, q: null }; p.x = S.x; p.z = S.z; g.setTranslation(p, true); if (++S.n > 50) g.setRotation(S.q ||= g.rotation(), true); g.setLinvel({ x: 0, y: q.y, z: 0 }, true); const w = g.angvel(); g.setAngvel({ x: w.x, y: 0, z: w.z }, true); } else this.sab = null;
    let yerde = 0; for (let i = 0; i < 4; i++) if (c.wheelIsInContact(i)) yerde++; this.havada = yerde < 2; this.ters = yerde < 3 && Math.hypot(q.x, q.y, q.z) < 0.7 && (this.yukari < 0.75 || yerde === 0) ? this.ters + H : 0; if (this.ters > 1.2) { this.ters = 0; this.koy(this.x, this.z, this.bas, this.y); }
    const Y = this.dunya.yuzey; if (this.y < Y.arazi(this.x, this.z) - 14 || !(this.y < 1e5)) this.koy(this.x, this.z, this.bas);
    // ---- virajda dışa yatma, frende öne dalma, kalkışta arkaya çökme: denetleyici gövdeyi dik tuttuğu için kalanı görüntüye eklenir; yaylar gerçek arabadaki gibi bir kez salınıp durur
    const ay = kir(this.u * this.w, -9, 9), ax = kir((this.u - v) / H, -10, 10); this.yatV += ((ay * T.yatma - this.yat) * 90 - this.yatV * 8) * H; this.yat += this.yatV * H; this.oneV += ((ax * T.dalma - this.one) * 85 - this.oneV * 6) * H; this.one += this.oneV * H;
    let db = 0; for (let i = 0; i < 4; i++) { db = Math.max(db, Math.abs(this.sus[i] - this.susO[i]) / H); this.susO[i] = this.sus[i]; } if (db > this.darbe) this.darbe = db;
    // ---- gösterge ve ses için: devir, lastik kayması
    const vm = this.vites < 0 ? 8 : V[this.vites], hd = this.degis > 0 ? 0.35 : kir(0.12 + 0.86 * hz / vm + (hz < 3 ? this.gazR * 0.3 : 0), 0, 1); this.devir += (hd - this.devir) * Math.min(1, H * 9); const wA = this.w, on = Math.abs(this.s + wA * T.teker[0][2] - Math.tan(this.dir) * hz) - 0.25, ar = Math.abs(this.s + wA * T.teker[2][2]) - 0.25; let kf = kir(Math.max(on * 0.45, ar) / 3, 0, 1); if (el && hz > 2) kf = Math.max(kf, 0.7); if (this.frenR > 0.92 && hz > 7) kf = Math.max(kf, 0.3); if (this.havada) kf = 0; this.kayma += (kf - this.kayma) * Math.min(1, H * 14);
    this.yol += this.u * H / T.r; if (!(el && hz > 0.4)) this.yolArka += this.u * H / T.r;
  }
  _oku() {
    const g = this.g, p = g.translation(), q = g.rotation(), v = g.linvel(), w = g.angvel(); this.x = p.x; this.y = p.y; this.z = p.z; const fx = 2 * (q.x * q.z + q.w * q.y), fy = 2 * (q.y * q.z - q.w * q.x), fz = 1 - 2 * (q.x * q.x + q.y * q.y), sy = 2 * (q.x * q.y + q.w * q.z); this.yukari = 1 - 2 * (q.x * q.x + q.z * q.z); if (Math.hypot(fx, fz) > 0.05) { const b = Math.atan2(fx, -fz); this.bas += aciFark(b, this.bas); } this.egim = Math.asin(kir(fy, -1, 1)); this.yatis = Math.asin(kir(-sy, -1, 1)); this.dq = q;
    this.u = v.x * fx + v.y * fy + v.z * fz; const S = Math.sin(this.bas), C = Math.cos(this.bas); this.s = v.x * C + v.z * S; this.w = -w.y; for (let i = 0; i < 4; i++) { const l = this.c.wheelSuspensionLength(i), b = this.c.wheelChassisConnectionPointCs(i); this.sus[i] = l > 0.02 && b ? b.y - l : this.T.teker[i][1]; }
  }
  _yaz(o) { const q = this.dq; o.x = this.x; o.y = this.y; o.z = this.z; o.q[0] = q.x; o.q[1] = q.y; o.q[2] = q.z; o.q[3] = q.w; for (let i = 0; i < 4; i++) o.teker[i] = this.sus[i]; o.yat = this.yat; o.one = this.one; o.dir = this.dir; o.yol = this.yol; o.yolArka = this.yolArka; }
  /** Çizilecek duruş: iki sabit adımın arası; ekran hızı ne olursa olsun titremez. teker: her tekerleğin gövdeye göre merkez yüksekliği */
  _ciz(t) { const { a, b, cizim: c } = this, k = (p, q) => p + (q - p) * t, y = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3] < 0 ? -1 : 1; c.x = k(a.x, b.x); c.y = k(a.y, b.y); c.z = k(a.z, b.z); let L = 0; for (let i = 0; i < 4; i++) { c.q[i] = k(a.q[i] * y, b.q[i]); L += c.q[i] ** 2; c.teker[i] = k(a.teker[i], b.teker[i]); } L = Math.sqrt(L) || 1; for (let i = 0; i < 4; i++) c.q[i] /= L; c.yat = k(a.yat, b.yat); c.one = k(a.one, b.one); c.dir = k(a.dir, b.dir); c.yol = k(a.yol, b.yol); c.yolArka = k(a.yolArka, b.yolArka); }
  bitir() { this.dunya.w.removeVehicleController(this.c); this.dunya.w.removeRigidBody(this.g); }
  get kmh() { return Math.abs(this.u) * 3.6; }
  get vitesAd() { return this.vites < 0 ? 'R' : String(this.vites); }
}
