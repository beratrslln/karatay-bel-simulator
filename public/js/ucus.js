// Uçuş fiziği: gerçekçi model ile kolay kumandanın sade modeli. DOM ve sahne bilmez; testler doğrudan çağırır.
// Gövde ekseni: ileri -Z, sağ +X, yukarı +Y. Değerler NF-5A'dan alınıp oyun için itki ve kaldırma biraz artırıldı.
import { Vector3, Quaternion, Euler, MathUtils } from 'three';
const G = 9.81;
/**
 * Uçak türleri. 'jet' NF-5'in değerleridir ve değişmez; ötekiler yalnız ondan ayrılan yerleri yazar.
 * itki/itkiAy: kuru ve art yakıcılı itki (N), bos: rölanti, guc: pervanede faydalı güç (W; itki süratle düşer), azalma: fanlı motorda sürate göre itki kaybı, cla/clMaks/flapCl/flapAci: kaldırma, cd*: sürükleme, dalga*: ses hızına yaklaşınca artan sürükleme
 * ol: sürat eşiklerinin katı (kalkış, tutunma, toparlanma), tepki: kumandanın çabukluğu, yuvA/yuvB: yuvarlanma hızı, qMaks: en çabuk burun dönüşü (rad/s), yatSin/yunSin: yatış ve burun açısı sınırı (derece), bak/pay: öne bakış süresi ve yüksekliği, uclar: çarpma için gövde ekseninde ek noktalar
 * sade: kolay kumanda { v0 + vK · gaz, ay, don: dönüş katı, yat: en çok yatış, tir/dal: en dik tırmanış ve dalış (rad), hizlan: m/s² }
 */
const JET = { kutle: 6300, alan: 17.3, itki: 33000, itkiAy: 56000, bos: 1600, guc: 0, azalma: 0, cla: 4.6, clMaks: 1.55, flapCl: 0.4, flapAci: 0.04, gMaks: 9, gEksi: 4.5, cd0: 0.031, cdi: 0.075, cdTakim: 0.03, cdFren: 0.085, cdFlap: 0.025, dalga: 0.045, dalgaA: 0.93, dalgaB: 1.06, ol: 1, tepki: 1, yuvA: 1.2, yuvB: 3.1, qMaks: 0.85, yatSin: 0, yunSin: null, yunYer: 11, yerDon: 1, bak: 1, pay: 1, uclar: [], sade: { v0: 32, vK: 98, ay: 70, don: 1, yat: 1.02, tir: 0.66, dal: 0.56, hizlan: 13, tepki: 1 }, oto: { yat: 74, g: 3.4, w: 0.5, tir: 37.8, dal: 32 } };
export const UCUS_TURU = {
  jet: JET,
  yolcu: { ...JET, kutle: 58000, alan: 122.6, itki: 236000, itkiAy: 236000, bos: 11000, azalma: 0.55, cla: 5.2, clMaks: 1.5, flapCl: 1.1, flapAci: 0.2, gMaks: 2.5, gEksi: 1, cd0: 0.021, cdi: 0.042, cdTakim: 0.018, cdFren: 0.05, cdFlap: 0.045, dalgaA: 0.7, dalgaB: 0.92, ol: 1.2, tepki: 0.42, yuvA: 0.22, yuvB: 0.34, qMaks: 0.17, yatSin: 62, yunSin: [-18, 28], yunYer: 9.5, yerDon: 0.5, bak: 2.2, pay: 2.6, uclar: [[-16.5, 1, 6], [16.5, 1, 6], [0, 0.5, -15], [0, 4, 17]], sade: { v0: 55, vK: 74, ay: 0, don: 0.3, yat: 0.6, tir: 0.3, dal: 0.22, hizlan: 5.5, tepki: 0.42 }, oto: { yat: 44, g: 0.95, w: 0.13, tir: 17.2, dal: 12.6 } },
  egitim: { ...JET, kutle: 2700, alan: 16.3, itki: 14500, itkiAy: 14500, bos: 260, guc: 690000, cla: 5, clMaks: 1.5, flapCl: 0.6, flapAci: 0.12, gMaks: 7, gEksi: 3.5, cd0: 0.0235, cdi: 0.058, cdTakim: 0.022, cdFren: 0.06, cdFlap: 0.035, dalgaA: 0.7, dalgaB: 0.9, ol: 0.66, tepki: 1.1, yuvA: 0.9, yuvB: 2, qMaks: 1.05, yunYer: 11, yerDon: 1.25, bak: 1.1, pay: 0.9, sade: { v0: 25, vK: 72, ay: 0, don: 1.32, yat: 1.05, tir: 0.55, dal: 0.55, hizlan: 9, tepki: 1.1 }, oto: { yat: 66, g: 2.2, w: 0.7, tir: 31.5, dal: 31.5 } }
};
const sinirla = MathUtils.clamp, yum = MathUtils.smoothstep;
const DER = Math.PI / 180, sar = a => Math.atan2(Math.sin(a), Math.cos(a)), Qh = new Quaternion();
const X = new Vector3(), Y = new Vector3(), Z = new Vector3(), F = new Vector3(), T = new Vector3(), Hb = new Vector3(), Q = new Quaternion(), Qi = new Quaternion(), E = new Euler();
export const SES_HIZI = 336;                     // m/s, ~1000-2000 m irtifa

export class Ucus {
  /** zemin(x,z): arazi kotu; engel(x,y,z): çarpma varsa adı; pist(x,z): pist üstünde mi */
  constructor({ zemin, engel = () => null, pist = () => false, tekerY = -1.9, tur = 'jet' }) {
    Object.assign(this, { zemin, engel, pist, tekerY }); this.turAyarla(tur); this.konum = new Vector3(); this.hiz = new Vector3(); this.yon = new Quaternion(); this.donus = new Vector3();
    this.devir = 0.6; this.ay = 0; this.takim = 0; this.flap = 0; this.fren = 0; this.g = 1; this.aoa = 0; this.kayma = 0; this.yerde = false; this.kaza = null; this.destek = false; this.sonInis = null; this.bosta = 0; this.tutAci = null; this.askida = false; this.cikis = false; this.kalkti = false; this.r = null; this.sav = new Vector3(); this.sarsinti = 0;
  }
  yerlestir(x, y, z, bas, hiz, { takim = 0, yerde = false, gaz = 0.7 } = {}) {
    this.konum.set(x, y, z); this.yon.setFromEuler(E.set(0, -bas * Math.PI / 180, 0, 'YXZ')); this.hiz.set(0, 0, -hiz).applyQuaternion(this.yon); this.donus.set(0, 0, 0); this.devir = gaz; this.ay = 0; this.takim = takim; this.flap = yerde ? 0.5 : 0; this.fren = 0; this.yerde = yerde; this.kaza = null; this.g = 1; this.sonInis = null; this.bosta = 0; this.tutAci = null; this.askida = false; this.cikis = false; this.kalkti = false; this.r = null; this.sav.set(0, 0, 0); this.sarsinti = 0;
    if (yerde) this.konum.y = this.zemin(x, z) - this.tekerY;
    return this;
  }
  /** Uçağın türü değişince (UCUS_TURU); konum ve sürat olduğu gibi kalır */
  turAyarla(tur, tekerY = this.tekerY) { this.tur = UCUS_TURU[tur] ? tur : 'jet'; this.o = UCUS_TURU[this.tur]; this.tekerY = tekerY; this.uc = 0; return this; }
  /** Jet için yazılmış bir sürat ya da eşik (m/s ya da km/sa) bu uçakta kaça denk gelir */
  olcekle(v) { return v * this.o.ol; }
  /** Kanat ucu, burun ve kuyruk da çarpar; her adımda sırayla biri bakılır */
  _ucCarp(p) { const l = this.o.uclar; if (!l.length) return null; const n = l[this.uc = (this.uc + 1) % l.length]; Hb.set(n[0], n[1], n[2]).applyQuaternion(this.yon); return this.engel(p.x + Hb.x, p.y + Hb.y, p.z + Hb.z); }
  get surat() { return this.hiz.length(); }
  get kmh() { return this.surat * 3.6; }
  get irtifa() { return this.konum.y + this.tekerY - this.zemin(this.konum.x, this.konum.z); }
  get acilar() { E.setFromQuaternion(this.yon, 'YXZ'); return { bas: ((-E.y * 180 / Math.PI) % 360 + 360) % 360, yunus: E.x * 180 / Math.PI, yatis: -E.z * 180 / Math.PI }; }

  adim(dt, k) { const n = Math.max(1, Math.ceil(dt / 0.0085)); for (let i = 0; i < n && !this.kaza; i++) { this._alt(dt / n, k); if (this.sav.x || this.sav.y || this.sav.z) this._savrul(dt / n); } }
  /** Dışarıdan gelen itme (başka oyuncunun uçağı): hız değişimi m/s, yana yatırma kuvvetiyle birlikte. Gerçekçi uçuşta doğrudan hıza eklenir; sade uçuşta hızı kumanda belirlediği için sönen bir savrulma olur */
  itki(x, y, z) { if (this.yerde) y = 0; if (this.r) this.sav.set(this.sav.x + x, this.sav.y + y, this.sav.z + z).clampLength(0, 60); else this.hiz.set(this.hiz.x + x, this.hiz.y + y, this.hiz.z + z); X.set(1, 0, 0).applyQuaternion(this.yon); const s = x * X.x + y * X.y + z * X.z; this.sarsinti = Math.min(1, this.sarsinti + Math.hypot(x, y, z) / 14); if (!this.yerde) this.yon.multiply(Q.setFromAxisAngle(T.set(0, 0, -1), sinirla(s * 0.03, -0.5, 0.5))).normalize(); }
  _savrul(dt) { const p = this.konum, s = this.sav, x = p.x, z = p.z; p.addScaledVector(s, dt); if (this.engel(p.x, p.y, p.z)) { p.x = x; p.z = z; s.set(0, 0, 0); return; } const y = this.zemin(p.x, p.z) - this.tekerY; if (p.y < y) { p.y = y + 0.05; s.y = 0; } s.multiplyScalar(Math.exp(-dt * 1.7)); if (s.lengthSq() < 0.01) s.set(0, 0, 0); }
  /** Sade uçuş mu çalışıyor (kolay kumanda, havada asılı kalma ya da asılıdan hızlanma) */
  get sade() { return !!this.r; }
  /** Havada asılı kal: açılınca uçak durur, kapanınca yeniden hızlanır */
  asil(v) { if (this.kaza || v === this.askida) return; this.askida = v; this.cikis = !v; }
  _alt(dt, k) {
    if (this.askida || !this.yerde && (k.rahat || this.cikis)) return this._sade(dt, k); this.r = null;
    const p = this.konum, v = this.hiz, w = this.donus, V = Math.max(v.length(), 0.01), o = this.o, ol = o.ol, KUTLE = o.kutle, G_MAKS = o.gMaks;
    let yatis = sinirla(k.yatis || 0, -1, 1), burun = sinirla(k.burun || 0, -1, 1); const sapma = sinirla(k.sapma || 0, -1, 1);
    // motor, takım, flap. Kolay kumandada gaz kapalıyken yerde fren kendiliğinden tutar
    const frenli = k.fren || k.rahat && this.yerde && k.gaz < 0.05; const git = (a, h, hz) => a + sinirla(h - a, -hz * dt, hz * dt);
    this.devir = git(this.devir, k.gaz ?? 0.7, 0.45); this.ay = git(this.ay, k.artYakici && o.itkiAy > o.itki && this.devir > 0.82 ? 1 : 0, 1.6); this.takim = git(this.takim, k.takim ? 1 : 0, 0.42); this.flap = git(this.flap, k.flap ? 1 : 0, 0.6); this.fren = git(this.fren, frenli ? 1 : 0, 2.2);
    X.set(1, 0, 0).applyQuaternion(this.yon); Y.set(0, 1, 0).applyQuaternion(this.yon); Z.set(0, 0, -1).applyQuaternion(this.yon);
    Hb.copy(v).applyQuaternion(Qi.copy(this.yon).invert()); const u = -Hb.z, aoa = this.aoa = V > 4 ? Math.atan2(-Hb.y, Math.max(u, 0.5)) : 0, kay = this.kayma = V > 4 ? Math.atan2(Hb.x, Math.max(u, 0.5)) : 0;
    const ro = 1.1 * Math.exp(-Math.max(0, p.y) / 9000), qS = 0.5 * ro * V * V * o.alan, mach = V / SES_HIZI;
    // kaldırma eğrisi ve tutunma kaybı
    const clM = o.clMaks + this.flap * o.flapCl, a0 = clM / o.cla, isa = Math.sign(aoa + this.flap * o.flapAci), aa = Math.abs(aoa + this.flap * o.flapAci); let cl = aa < a0 ? o.cla * aa : clM * (1 - 0.55 * yum(aa, a0 * 1.15, a0 * 2.1)); cl *= isa; if (mach > 1.02) cl *= 0.9;
    this.tutunma = aa / a0;
    const cd = o.cd0 + o.cdi * cl * cl + this.takim * o.cdTakim + this.fren * o.cdFren + this.flap * o.cdFlap + o.dalga * yum(mach, o.dalgaA, o.dalgaB) + (aa > a0 ? 0.35 * (aa - a0) : 0) + Math.abs(kay) * 0.12;
    const enItki = o.guc ? Math.min(o.itki, o.guc / V) : o.itki * (1 - o.azalma * Math.min(1, V / 250)), itki = (this.devir < 0.05 ? 0 : o.bos + (enItki - o.bos) * Math.pow(this.devir, 1.5)) + this.ay * (o.itkiAy - o.itki);
    F.set(0, -KUTLE * G, 0).addScaledVector(Z, itki * (0.86 + 0.14 * ro) * (k.rahat && this.yerde ? 1.6 : 1)); T.copy(v).divideScalar(V); F.addScaledVector(T, -qS * cd);
    const L = sinirla(qS * cl, -KUTLE * G * o.gEksi, KUTLE * G * (G_MAKS + 0.5)); T.crossVectors(X, T).normalize(); if (V > 4) F.addScaledVector(T, L); F.addScaledVector(X, -qS * 0.85 * kay);
    this.g += ((L / (KUTLE * G)) - this.g) * Math.min(1, dt * 9);

    // ---- kumanda ----
    const a = this.acilar, yk = p.y + this.tekerY - this.zemin(p.x, p.z), et = sinirla((V - 28 * ol) / (75 * ol), 0, 1); this.destek = false;
    // yolcu uçağı: kumanda aşırı yatışa ve dik burna izin vermez
    if (!this.yerde && o.yatSin) { yatis = sinirla(yatis, (-o.yatSin - a.yatis) / 14, (o.yatSin - a.yatis) / 14); burun = sinirla(burun, (o.yunSin[0] - a.yunus) / 9, (o.yunSin[1] - a.yunus) / 9); }
    if (k.kolay && !this.yerde) {
      // yere ya da binaya gidiyorsa kendiliğinden toparla
      if (V > 60 * ol && !(this.takim > 0.5 && this.pist(p.x + v.x * 2, p.z + v.z * 2))) { let en = 1e9; for (const s of [0.7, 1.5, 2.6]) { const t = s * o.bak; en = Math.min(en, p.y + v.y * t - this.zemin(p.x + v.x * t, p.z + v.z * t)); } const sin = 16 * o.pay + Math.max(0, -v.y) * 0.75 * o.pay; if (en < sin && v.y < 14) { this.destek = true; const s = sinirla((sin - en) / 24, 0.35, 1); yatis = sinirla(-a.yatis / 28, -1, 1) * s + yatis * (1 - s); if (Math.abs(a.yatis) < 75) burun = Math.max(burun, s); } }
      this.bosta = Math.abs(k.yatis || 0) + Math.abs(k.burun || 0) < 0.04 ? this.bosta + dt : 0;
      if (this.bosta > 0.5 && !this.destek && Math.abs(a.yatis) < 100) yatis = sinirla(-a.yatis / 40, -0.32, 0.32) * Math.min(1, (this.bosta - 0.5) * 1.6);
    }
    const nM = Math.min(G_MAKS, qS * clM / (KUTLE * G)), qM = Math.min(o.qMaks, 1.25 * G * Math.max(1.2, nM) / Math.max(V, 60 * ol));
    let q = (burun > 0 ? burun * qM * (1 - yum(aoa, a0 * 0.72, a0 * 1.02)) : burun * qM * 0.55 * (1 - yum(-aoa, a0 * 0.4, a0 * 0.8))), r = sapma * 0.22 + kay * 1.5; const pR = yatis * (o.yuvA + o.yuvB * et);
    if (k.kolay && !this.yerde && Math.abs(a.yatis) < 80 && V > 60 * ol) { const f = a.yatis * Math.PI / 180, d = G * Math.tan(f) / V; q += d * Math.sin(f) * (burun < -0.1 ? 0.3 : 1); r += d * Math.cos(f); }
    // kol bırakılınca o anki tırmanma açısı korunur; düze yakınsa tam düze oturur
    if (k.kolay && !this.yerde && Math.abs(k.burun || 0) < 0.04 && !this.destek && V > 85 * ol && Math.abs(a.yatis) < 75) { const gama = Math.asin(sinirla(v.y / V, -1, 1)); if (this.tutAci === null) this.tutAci = Math.abs(gama) < 0.09 ? 0 : sinirla(gama, -0.5, 0.6); q += sinirla((this.tutAci - gama) * 1.3, -0.12, 0.12) * Math.max(0.2, Math.cos(a.yatis * Math.PI / 180)); } else this.tutAci = null;
    if (this.tutunma > 1.05 || V < 62 * ol && !this.yerde) { q -= 0.35 * sinirla((68 * ol - V) / (30 * ol) + (this.tutunma - 1), 0, 1); }
    w.x += (q * Math.max(et, 0.12) - w.x) * Math.min(1, dt * 5.2 * o.tepki); w.z += (-pR * Math.max(et, 0.06) - w.z) * Math.min(1, dt * 7.5 * o.tepki); w.y += (-r * Math.max(et, 0.05) - w.y) * Math.min(1, dt * 3.4 * o.tepki);

    if (this.yerde) {
      if (k.rahat && V > 64 * ol && this.devir > 0.6 && !k.fren) burun = Math.max(burun, 0.6);
      const pistte = this.pist(p.x, p.z), yunus = a.yunus, ks = sinirla(-(sapma || 0) - (k.yatis || 0) * 0.8, -1, 1);
      w.z = -w.z * 0 + a.yatis * Math.PI / 180 * 5; w.y = ks * 0.62 * o.yerDon * Math.min(1, V / 7) / (1 + V / 32); w.x = sinirla((burun > 0.05 && V > 48 * ol ? burun * 0.22 : -0.16) , -0.25, 0.25); if (yunus <= 0.2 && w.x < 0) w.x = (0.2 - yunus) * 0.05; if (yunus > o.yunYer && w.x > 0) w.x = 0;
      const surt = (pistte ? 0.018 : 0.11) + (frenli ? 0.55 : 0); T.set(v.x, 0, v.z); const h = T.length(); if (h > 0.02) F.addScaledVector(T, -Math.min(KUTLE * G * surt / h, KUTLE * h / (h * dt * 1.01))); const yan = v.dot(X); F.addScaledVector(X, -KUTLE * yan * Math.min(1 / dt, 6));
      if (F.y < 0) { F.y = 0; v.y = 0; } else if (V > 60 * ol) this.yerde = false;
    }
    v.addScaledVector(F, dt / KUTLE); p.addScaledVector(v, dt);
    const aci = w.length() * dt; if (aci > 1e-7) this.yon.multiply(Q.setFromAxisAngle(T.copy(w).normalize(), aci)).normalize();

    // ---- temas ----
    const z = this.zemin(p.x, p.z) - this.tekerY;
    if (this.yerde) p.y = z;
    else if (p.y < z) {
      const c = this.acilar, dus = -v.y, uygun = this.takim > 0.9 && Math.abs(c.yatis) < 14 && c.yunus > -4 && c.yunus < 17 && dus < 6.5;
      if (uygun && (this.pist(p.x, p.z) || V < 95 * ol)) { this.yerde = true; p.y = z; v.y = 0; this.sonInis = { dus, kmh: V * 3.6, pist: this.pist(p.x, p.z), yatis: c.yatis }; } else { p.y = z; this.kaza = this.takim > 0.9 ? 'sert' : 'yer'; }
    } else if (yk < 1200) { const e = this.engel(p.x, p.y, p.z) || this._ucCarp(p); if (e) this.kaza = e; }
    if (p.y > 13500) v.y -= (p.y - 13500) * 0.02 * dt;
  }

  // ---- sade uçuş ----
  // Yatış komutu doğrudan dönüş, burun komutu doğrudan tırmanma demektir; kol bırakılınca uçak kendiliğinden düze gelir. Sürat yalnız gaza bağlıdır, tutunma kaybı yoktur.
  // Asılıyken yatış yerinde döndürür, burun yükseltir / alçaltır, sapma yana kaydırır.
  _sade(dt, k) {
    const p = this.konum, v = this.hiz, V0 = v.length(), git = (a, h, hz) => a + sinirla(h - a, -hz * dt, hz * dt), yak = (a, h, hz) => a + (h - a) * (1 - Math.exp(-hz * dt)), aski = this.askida, o = this.o, ol = o.ol, sd = o.sade; let x = sinirla(k.yatis || 0, -1, 1), y = sinirla(k.burun || 0, -1, 1); const s = sinirla(k.sapma || 0, -1, 1);
    if (!this.r) { const a = this.acilar, H = Math.hypot(v.x, v.z); this.r = { bas: H > 15 ? Math.atan2(v.x, -v.z) : a.bas * DER, V: V0, gama: V0 > 15 ? Math.asin(sinirla(v.y / V0, -1, 1)) : 0, w: 0, yan: 0, dik: v.y, yatis: 0, kalk: this.yerde ? this.zemin(p.x, p.z) - this.tekerY + 40 : null, tirman: !aski && this.takim > 0.9 && this.devir > 0.6 && p.y + this.tekerY - this.zemin(p.x, p.z) < 6 }; this.yerde = false; }
    const r = this.r; this.devir = git(this.devir, aski ? 0.72 : k.gaz ?? 0.5, 0.6); this.ay = git(this.ay, !aski && k.artYakici && sd.ay && this.devir > 0.82 ? 1 : 0, 1.6); this.takim = git(this.takim, k.takim ? 1 : 0, 0.42); this.fren = git(this.fren, k.fren && !aski ? 1 : 0, 2.2); this.flap = git(this.flap, aski || r.V < 62 * ol ? 1 : 0, 0.6); this.tutunma = 0.3; this.kayma = 0;
    const alt = this.zemin(p.x, p.z), h = p.y + this.tekerY - alt, tk = this.takim > 0.9, inis = tk && !aski, dikInis = tk && aski && k.dikInis !== false && r.kalk === null; this.destek = false; let yunus, istYatis;
    // önündeki yükselti ya da bina: çarpmadan üstünden aşır
    let onde = 0; if (!inis) for (const s of aski ? [0.5, 1.1] : [0.5, 1.1, 1.9, 2.8]) { const t = s * o.bak, X1 = p.x + v.x * t, Z1 = p.z + v.z * t, Y1 = p.y + Math.min(0, v.y) * t, pay = aski ? 5 : 16 * o.pay; let var_ = Y1 - this.zemin(X1, Z1) < pay || this.engel(X1, Y1 - 5, Z1); if (!var_ && o.uclar.length && V0 > 1) { const e = 17 / V0, dx = -v.z * e, dz = v.x * e; var_ = this.engel(X1 + dx, Y1 - 8, Z1 + dz) || this.engel(X1 - dx, Y1 - 8, Z1 - dz); } if (var_) onde = Math.max(onde, 1 - s / 4.5); }
    if (aski) {
      r.w = yak(r.w, x * 0.85, 4); r.yan = yak(r.yan, s * 14, 2.2); r.V = Math.max(0, r.V - Math.min(r.V * 1.25 + 0.6, 26) * dt); if (r.V < 0.05) r.V = 0; r.gama = yak(r.gama, 0, 2);
      let d = y * 15; if (r.kalk !== null) { if (p.y < r.kalk && y > -0.1) d = Math.max(d, sinirla((r.kalk - p.y) * 0.7 + 0.6, 0, 11)); else { r.kalk = null; this.kalkti = true; } } if (dikInis && d < 0) d = Math.max(d, -(0.9 + Math.max(0, h) * 0.25)); else if (h < 14 && d < 0) d *= sinirla((h - 4) / 10, 0, 1); if (h < 3.5 && r.kalk === null && !dikInis) d = Math.max(d, 1.5); if (onde && r.V > 3) d = Math.max(d, 15 * onde + 4);
      r.dik = yak(r.dik, d, 2.4); r.bas += r.w * dt; const S = Math.sin(r.bas), C = -Math.cos(r.bas), T0 = p.x, T2 = p.z; v.set(S * r.V - C * r.yan, r.dik, C * r.V + S * r.yan); r.kal = r.dik - Math.sin(r.gama) * r.V; p.addScaledVector(v, dt);
      if (this.engel(p.x, p.y, p.z)) { p.x = T0; p.z = T2; r.V = 0; r.yan = 0; p.y += 3 * dt; if (this.engel(p.x, p.y, p.z) && r.dik < 0) p.y -= r.dik * dt; r.dik = Math.max(0, r.dik); }   // asılıyken binaya değen uçak kırılmaz, durur
      yunus = 0.05 + sinirla(r.V * 0.0042, 0, 0.27) + r.dik * 0.004; istYatis = x * 0.16 + r.yan * 0.016;
    } else {
      const ist = k.hizIste ?? (this.cikis && !k.rahat ? 140 * ol : (sd.v0 + sd.vK * this.devir + this.ay * sd.ay) * (1 - this.fren * 0.55) * (1 - this.takim * 0.12)); r.V += sinirla((ist - r.V) * 0.75, -(16 + this.fren * 14) * (sd.hizlan / 13), sd.hizlan) * dt; r.dik = v.y;
      const wM = sinirla(0.72 - r.V * 0.0016, 0.34, 0.62) * sd.don; let g = y > 0 ? y * sd.tir : y * sd.dal; g *= sinirla((r.V - 8) / 24, 0, 1);
      if (inis) { const enCok = 1 + Math.max(0, h) * 0.2; g = Math.max(g, -Math.asin(sinirla(enCok / Math.max(r.V, 10), 0, 0.6))); } else if (h < 40 * o.pay && g < 0) g *= sinirla((h - 14 * o.pay) / (26 * o.pay), 0, 1);
      if (onde) { this.destek = true; g = Math.max(g, 0.2 + onde * 0.62 * Math.min(1, 0.4 + sd.tir)); } if (!inis && h < 12) g = Math.max(g, 0.12);
      if (this.cikis && !k.rahat) g = Math.max(g, 0.05); if (r.tirman) { if (h > 45) { r.tirman = false; this.kalkti = true; } else g = Math.max(g, 0.17); } if (p.y > 6000) g = Math.min(g, 0);
      r.w = yak(r.w, x * wM + s * 0.16 * Math.min(1, sd.don), 4.2 * sd.tepki); r.gama = yak(r.gama, g, onde > 0.5 ? 4.5 : inis ? 3.4 : 2.6 * sd.tepki); r.bas += r.w * dt; const c = Math.cos(r.gama); v.set(Math.sin(r.bas) * c, Math.sin(r.gama), -Math.cos(r.bas) * c).multiplyScalar(r.V);
      if (r.kal || r.yan) { r.kal = Math.abs(r.kal) < 0.02 ? 0 : yak(r.kal || 0, 0, 2.6); r.yan = Math.abs(r.yan) < 0.02 ? 0 : yak(r.yan, 0, 2.6); v.x += Math.cos(r.bas) * r.yan; v.y += r.kal; v.z += Math.sin(r.bas) * r.yan; }   // asılıdan çıkarken yükselme ve yana kayma birden kesilmez, sönümlenir
      p.addScaledVector(v, dt); r.kalk = null;
      yunus = r.gama + 0.035 + sinirla((95 * ol - r.V) * 0.0016, 0, 0.1); istYatis = sinirla(r.w / wM, -1.1, 1.1) * sd.yat;
      if (this.cikis && r.V > (k.rahat ? 60 : 128) * ol) this.cikis = false;
    }
    r.bas = sar(r.bas); this.aoa = yunus - r.gama; const oy = r.yatis; r.yatis = yak(r.yatis, istYatis, 6); this.donus.set((r.gama - (r.og ?? r.gama)) / dt, -r.w, -(r.yatis - oy) / dt); this.g = yak(this.g, Math.hypot(1, r.V * r.w / G) + r.V * this.donus.x / G, 6); r.og = r.gama;
    this.yon.slerp(Qh.setFromEuler(E.set(yunus, -r.bas, -r.yatis, 'YXZ')), 1 - Math.exp(-dt * 10)).normalize();
    // ---- temas ----
    const z = this.zemin(p.x, p.z) - this.tekerY; if (p.y < z) { if (inis || dikInis) { this.yerde = true; this.askida = false; p.y = z; this.sonInis = { dus: Math.max(0, -v.y), kmh: v.length() * 3.6, pist: this.pist(p.x, p.z), yatis: this.acilar.yatis }; v.y = 0; this.cikis = false; if (dikInis) { v.set(0, 0, 0); this.devir = 0; } } else { p.y = z + 0.05; r.dik = Math.max(0, r.dik); r.gama = Math.max(r.gama, 0.1); } }
    else if (!aski && h < 1200) { const e = this.engel(p.x, p.y, p.z) || this._ucCarp(p); if (e) this.kaza = e; }
  }
}
