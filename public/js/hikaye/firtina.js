// Fırtınanın yeri: Mevlana Caddesi'nde tramvay yoluna devrilen ağaç, vinçli kamyon, son tramvay ve hava. 6. görev de ara sahneleri de aynı nesneyi kullanır; arada hiçbir şey yeniden kurulmaz.
//   const f = firtina(d, v)      varsa kurulu olanı, yoksa v'den yenisini verir;  her karede f.adim(dt);  f.boz()
import * as THREE from 'three'; import { evren } from '../atmosfer.js'; import { sik } from './yonetmen.js'; import { Hava } from './hava/hava.js'; import { Takim, TESTERE } from './alet/takim.js'; import { SonTramvay } from './alet/tram.js'; import { govdeEk } from './alet/govde.js'; import { Gosterge } from './alet/gosterge.js'; import { Talas, SuPerdesi } from './alet/sacilan.js'; import { BUYUK, KUTLE, ALT, eksen, kalinlik, zdenT, dalDurusu, dalNoktasi, DAL_YER, Tebesir } from './alet/kutuk.js'; import { Yuk, egim } from './alet/yuk.js'; import { Yuzey } from './alet/yuzey.js';

const V = new THREE.Vector3(), W = new THREE.Vector3(), W2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), BIR = new THREE.Vector3(1, 1, 1), EU = new THREE.Euler(0, 0, 0, 'YXZ'), don = a => Math.atan2(Math.sin(a), Math.cos(a)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Doğuya giden rayın ortası (z) */
export const RAY = x => 31.6 + (x - 120) * 0.17826, RAY_YON = 1.747;
export const AGAC = { x: 122.5, z: 36.0, yon: 0.16 }, KAMYON = { x: 128.7, z: 37.75, bas: 281 * Math.PI / 180 };
/** Gövdenin konacağı yer; vinç kumandasının başı */
export const YERI = { x: 123.4, z: 41.6, r: 1.25 }, KUMANDA = { x: 127.9, z: 44.3, bas: -1.08 }, BASLA = { x: 124.9, z: 40.1, bas: -0.62 };
/** Raylardaki tepe dalları: tutulan ucu ve duruşu */
export const TEPE = { x: 121.75, z: 33.35, yon: Math.PI / 2 + 0.42, boy: 2.75 };
const SAPAN_BOY = 0.46, KANCA = 0.3;                                           // gövde ekseninden kancanın içine; kancanın boyu

/** Işığın saati. Saat 18.40'tır ama kapalı gökte hava erken kararır: lambalar ve farlar baştan yanar, son tramvay gelirken karanlık çökmüş olur */
const ISIK_BAS = 18.98, ISIK_SON = 19.2, KALKIS = 200;

export class Firtina {
  constructor(d, v = {}) {
    this.d = d; this.v = v; this.t = 0; this.saatI = this.saatT = 0; this.lambaH = null; this.gunAk(); this.yuzey = new Yuzey(d, 124, 37, 42).bagla(d); const S = { Hava, Takim, Gosterge, ...d.sinama }, y = d.yonet, E = this.E = d.esyalar(AGAC.x, AGAC.z); this.yuzer = (x, z) => d.zemin(x, z);
    d.trafikAz(0); y.sokak(0); this.bosPark = d.parkBosalt([[112, 34], [120, 37], [128, 38], [136, 39], [144, 40], [122, 27], [132, 28], [142, 30], [104, 33]], 7.5); this.bosPark();
    // kamyon: farları ağaca bakar, ayakları açık
    const k = this.k = d.arac('vinc'), g = k.grup; g.position.set(KAMYON.x, d.zemin(KAMYON.x, KAMYON.z), KAMYON.z); g.rotation.set(0, -KAMYON.bas, 0); k.teker([0, 0, 0, 0], 0); k.kir(0.6); k.hareket('ayak', 1); k.hareket('bas', 1); k.hareket('kirma', 1); k.isik({ far: 1, park: 1, tepe: 1, calisma: 1 }); g.updateMatrixWorld(true);
    k.hareket('ana', 0); this.A1 = k.kemik('ana').rotation.z; this.kuleY = new THREE.Vector3().setFromMatrixPosition(k.kemik('kule').matrixWorld); this.P1y = k.kemik('ana').position.y; this.L0 = k.olcu.vinc.anaBoy + k.olcu.vinc.kirmaBoy + 0.12; this.vinc = { yon: 0, R: 5.3, H: 5.0, ip: 0.6, sal: [0, 0] };
    // ağaç
    const A = this.A = E.agac({ yer: [AGAC.x, d.zemin(AGAC.x, AGAC.z), AGAC.z], yon: AGAC.yon }); this.gov = new THREE.Group(); this.gov.name = 'kutuk'; d.isle(this.gov); d.grup.add(this.gov); this.gov.scale.setScalar(BUYUK); this.dallar = A.dal.map((e, i) => ({ e, i, d: 0, m: dalDurusu(i), hal: 'dur', t: 0 }));
    this.teb = new Tebesir(); d.isle(this.teb.ag); this.gov.add(this.teb.ag); this.teb.ag.visible = false;
    // rayların üstündeki tepe dalları
    this.tepe = [['dal0', 1.28, 0, 0, 0, 0.06], ['dal1', 1.2, 0.34, 0.05, 0.1, 0.52], ['dal1', 1.12, 0.5, 0.06, -0.06, -0.5], ['dal0', 0.9, 0.9, 0.12, 0.0, 0.12]].map(([tur, o, x, yy, z, a]) => { const e = E.ekle(tur); return { e, m: new THREE.Matrix4().compose(new THREE.Vector3(x, yy, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(o, o, o)) }; }); this.dal = { x: TEPE.x, z: TEPE.z, yon: TEPE.yon, kalk: 0 };
    // aletler
    const T = this.T = new S.Takim(d); this.testere = T.al('testere'); this.halka = T.al('halka', { ust: this.gov }); this.halka.visible = false; this.kumanda = T.al('kumanda'); this.kumanda.visible = false; this.talasY = T.al('talas'); this.talasY.visible = false; this.talasY2 = T.al('talas'); this.talasY2.visible = false;
    this.koni = [[110.5, 34.2], [109.6, 36.6], [109.2, 38.9]].map(([x, z], i) => E.ekle('koni', { yer: [x, d.zemin(x, z), z], yon: i * 1.7 }));
    this.talas = new Talas({ zemin: d.zemin }); this.su = new SuPerdesi({}); for (const o of [this.talas.ag, this.su.ag]) { d.isle(o); d.grup.add(o); }
    this.gos = new S.Gosterge(d.e.kok); this.B = govdeEk(d.isci); this.elde = null; this.kesim = null;
    this.hava = new S.Hava(d, { yer: [122, 36], yagis: 1, ruzgar: 1, nem: 1, su: 0.4, yon: 1.9 }); for (const o of [k.grup, E.grup, d.isci.grup, this.gov]) this.hava.ekle(o); this.tramlar = d.trafik?.tram?.grup; if (this.tramlar) this.hava.ekle(this.tramlar);
    this.tram = d.trafik?.tram ? new SonTramvay(d.trafik.tram, { x: AGAC.x - 1.2, z: RAY(AGAC.x - 1.2) }) : null; if (this.tram) this.tram.kal = v.kal ?? 900;
    this.yuk = new Yuk({ kutle: KUTLE.govde }); this.sapan = KUTLE.z; this.govdeYatir(); this.durumdan(v); this.vincBasla(); this.engelle(); d.isci.islak?.(0.9);
    const eski = d.temizlik; d.temizlik = () => { eski?.(); this.boz(); y.sokak(null); };
  }
  /** Kayıttan: kesilen dallar, taşınan gövde, açılan ray */
  durumdan(v) {
    for (const i of v.kesik || []) { const q = this.dallar[i]; q.hal = 'yerde'; q.t = 9; } this.dalKoy(); if (v.kondu) { this.govdeKoy(YERI.x, YERI.z, this.sonYon(), 0); this.halka.visible = false; } if (v.acik) { this.dal.x = TEPE.x + 0.5; this.dal.z = 37.4; this.dal.yon = Math.PI / 2 + 0.2; this.dal.cekildi = 1; this.takil(); } this.tepeKoy(); if (v.isaret) { this.teb.ag.visible = true; this.teb.ciz(1); }
  }
  sonYon() { return AGAC.yon + 0.78; }

  // ---- gövde ----
  govdeYatir() { this.govdeKoy(AGAC.x, AGAC.z, AGAC.yon, 0); }
  /** Yere yatık gövde. yon: three açısı (0: uç kuzeyde) */
  govdeKoy(x, z, yon, yatma = 0) { this.gov.position.set(x, this.d.zemin(x, z), z); this.gov.quaternion.setFromEuler(EU.set(yatma, yon, 0)); this.gov.updateMatrixWorld(true); this.A.govde.koy(this.gov.matrixWorld); this.yon = yon; }
  /** Gövdenin ekseninde z (ağ ölçüsü) → dünya */
  govdede(z, o = V, pay = 0) { const t = zdenT(z), p = eksen(t); return o.set(p[0], p[1] + pay, p[2]).applyMatrix4(this.gov.matrixWorld); }
  /** Dünyadaki noktaya en yakın gövde yeri (ağ ölçüsü z) */
  yakinZ(x, z) { W.set(x, this.gov.position.y, z).applyMatrix4(M.copy(this.gov.matrixWorld).invert()); return { z: sik(W.z, -2.3, 2.25), yan: W.x * BUYUK, uz: Math.hypot(W.x * BUYUK, (W.z - sik(W.z, -2.5, 2.5)) * BUYUK) }; }

  // ---- dallar ----
  dalKoy() { for (const q of this.dallar) { M.copy(q.m).premultiply(this.gov.matrixWorld); if (q.hal !== 'dur') this._dusuk(q, M); q.e.koy(M); } }
  /** Kopan dal: kesik ucu yere iner, dışarı kayar, bir kez sekip durur */
  _dusuk(q, m) { const t = q.t, s = DAL_YER[q.i][1], in_ = Math.min(1, t / 0.42), y0 = dalNoktasi(q.i)[1] * BUYUK - 0.075, y = y0 * (1 - in_ * in_) + (t > 0.42 ? 0.07 * Math.sin(Math.min(1, (t - 0.42) / 0.3) * Math.PI) : 0), k = yum(0.1, 1.5, t) * (0.34 + 0.1 * (q.i % 3)); m.decompose(V, Q, W); W2.set(s, 0, 0).applyQuaternion(this.gov.quaternion); V.y -= y0 - y; V.x += W2.x * k; V.z += W2.z * k; Q.premultiply(Q2.setFromAxisAngle(W2.set(0, 0, -1).applyQuaternion(this.gov.quaternion), s * -0.1 * in_)); return m.compose(V, Q, W); }
  dalKopar(i) { const q = this.dallar[i]; q.hal = 'dusuyor'; q.t = 0; }
  /** Kesim: levhanın girdiği yer ve işçinin duracağı yer */
  kesimYeri(i) {
    const s = DAL_YER[i][1], p = dalNoktasi(i); V.set(p[0] + s * 0.17, p[1] + 0.03, p[2]).applyMatrix4(this.gov.matrixWorld); W.set(s, 0, 0).applyQuaternion(this.gov.quaternion); const uc = W2.set(0, 0, -1).applyQuaternion(this.gov.quaternion), bas = Math.atan2(uc.x, -uc.z); return { i, s, x: V.x, y: V.y, z: V.z, dx: W.x, dz: W.z, bas, px: V.x - uc.x * 0.98 + W.x * 0.22, pz: V.z - uc.z * 0.98 + W.z * 0.22 };
  }

  // ---- testere ----
  /** m: 'tasi' | 'kes' | 'yerde' | null */
  testereTut(m) { this.elde = m; this.testere.visible = m !== null; if (m !== 'tasi' && m !== 'kes') this.d.isci.elHedef('sag', null).elHedef('sol', null); if (m === 'yerde') { this.testere.position.set(125.0, this.d.zemin(125, 39.6) + 0.085, 39.6); this.testere.rotation.set(0, 0.9, 0); } }
  _tasi() {
    const i = this.d.isci, s = Math.sin(i.bas), c = -Math.cos(i.bas), rx = Math.cos(i.bas), rz = Math.sin(i.bas), h = Math.sin(this.adimEvre || 0) * 0.018; W.set(i.x + rx * 0.31 + s * 0.0, i.y + 0.76 + h, i.z + rz * 0.31 + c * 0.0); const m = this.testere; m.rotation.set(0.32, -i.bas + Math.PI, 0.06, 'YXZ'); V.set(...TESTERE.on).applyEuler(m.rotation); m.position.copy(W).sub(V); i.elHedef('sag', W, { boru: W2.set(-rx, 0, -rz), sik: 0.86, r: 0.0125 });
  }
  /** Kesimdeki testere: c kesimYeri, d 0…1 derinlik, aci yan yatış, tit titreme */
  testereKes(c, d, aci, tit = 0, kalk = 0) {
    const m = this.testere, i = this.d.isci, cap = 0.13, sar = (Math.random() - 0.5) * tit * 0.006; m.rotation.set(-0.1 - d * 0.06 + sar, -c.bas, aci * 0.55, 'YXZ'); const iner = cap * (0.5 - d) + 0.05 + kalk; V.set(TESTERE.uc[0], TESTERE.uc[1] - 0.036, TESTERE.uc[2]).applyEuler(m.rotation); m.position.set(c.x - V.x + sar, c.y + iner - V.y + sar, c.z - V.z); m.updateMatrixWorld(true);
    i.elHedef('sag', W.set(0, 0.012, 0.0).applyMatrix4(m.matrixWorld), { boru: W2.set(0, 0.42, -0.9).applyQuaternion(m.quaternion).normalize(), sik: 0.9, r: 0.0165 }); i.elHedef('sol', W.set(...TESTERE.on).applyMatrix4(m.matrixWorld), { boru: W2.set(1, 0, 0).applyQuaternion(m.quaternion), sik: 0.9, r: 0.0125 });
  }
  /** Zincirin attığı talaş */
  talasSac(c, guc, dt) { this.talKal = (this.talKal || 0) + guc * dt * 90; const n = Math.floor(this.talKal); if (!n) return; this.talKal -= n; const u = W.set(Math.sin(c.bas), 0, -Math.cos(c.bas)); V.set(c.x - u.x * 0.2, c.y + 0.0, c.z - u.z * 0.2); W2.set(-u.x * 0.8 + c.dx * 0.25, -0.05, -u.z * 0.8 + c.dz * 0.25); this.talas.at(V, W2, n); }

  // ---- vinç ----
  kancaDunya(o = V) { return this.k.nokta('kolUcu').getWorldPosition(o); }
  /** Kolu dünyadaki (x, z) noktasının üstüne, H yüksekliğe götürür */
  kolKoy(x, z, H) { const K = this.kuleY, c = this.vinc; c.yon = Math.atan2(x - K.x, -(z - K.z)); c.R = Math.hypot(x - K.x, z - K.z); c.H = H; this.kolUygula(); }
  kolUygula() {
    const k = this.k, c = this.vinc, L = Math.min(this.L0 + 2.5, Math.max(this.L0, Math.hypot(c.R, c.H - this.P1y - (this.kuleY.y - k.grup.position.y)))), R = Math.min(c.R, L - 0.02), ac = Math.acos(sik(R / L, 0, 1)); k.hareket('kule', 0.5 - (KAMYON.bas + Math.PI / 2 - c.yon) / (2 * Math.PI)); k.hareket('ana', sik((ac - this.A1) / (75 * Math.PI / 180 - this.A1))); k.hareket('uzat', sik((L - this.L0) / 2.5)); k.grup.updateMatrixWorld(true); this.ipCiz();
  }
  /** Halatı ve kancayı salınıma göre çizer: sal = kancanın kol ucuna göre yatay sapması */
  ipCiz() {
    const k = this.k, c = this.vinc, h = k.kemik('halat'), q = k.kemik('kanca'), u = k.kemik('uzat2'), ip = c.ip, dx = c.sal[0], dz = c.sal[1], dy = -Math.sqrt(Math.max(0.01, ip * ip - dx * dx - dz * dz)); k.deger.ip = (ip - 0.1) / 5; this.kancaDunya(W2); V.set(dx, dy, dz).normalize(); Q.setFromUnitVectors(W.set(0, -1, 0), V); u.getWorldQuaternion(Q2).invert(); Q3.setFromAxisAngle(Y, this.gov && this.halka?.visible ? this.yon : -c.yon); h.quaternion.copy(Q2).multiply(Q); h.scale.y = ip; q.quaternion.copy(Q2).multiply(Q).multiply(Q3); W2.x += dx; W2.y += dy; W2.z += dz; this.kancaY = W2.y; this.kx = W2.x; this.kz = W2.z; q.position.copy(u.worldToLocal(W2)); k.kirli = true; k.grup.updateMatrixWorld(true);
  }
  vincBasla() { this.govdede(this.v.kondu ? KUTLE.z : 0.2, V); const y = this.k.grup.position.y; this.vinc.ip = 1.25; this.vinc.sal = [0, 0]; this.kolKoy(V.x, V.z, 4.4); void y; }
  /** Sapanı z yerine oturtur (ağ ölçüsü) */
  sapanKoy(z, gor = true) { this.sapan = z; const t = zdenT(z), p = eksen(t), r = kalinlik(t) * 1.09, h = this.halka; h.position.set(p[0], p[1], p[2]); h.scale.set(r, r, r); const a = eksen(t + 0.05), b = eksen(t - 0.05); h.rotation.set(Math.atan2(a[1] - b[1], Math.hypot(a[0] - b[0], a[2] - b[2])), Math.atan2(b[0] - a[0], b[2] - a[2]), 0, 'YXZ'); h.visible = gor; }
  /** Bağlı gövdeyi kancaya göre yerleştirir. Dönüş: 'yerde' | 'yarim' (bir ucu yerde) | 'havada' */
  govdeAs(dt, { ruz, donme = 0 }) {
    const g = this.gov, y = this.yuk, c = this.vinc, d = this.d; y.boy = c.ip + SAPAN_BOY; const e = egim(this.sapan * BUYUK, KUTLE.z * BUYUK, 0.95), t = zdenT(this.sapan), p = eksen(t); this.kancaDunya(W2); const Tx = W2.x, Ty = W2.y, Tz = W2.z; y.havada = this.asili === 'havada'; y.adim(dt, Tx, Tz, c.ip + SAPAN_BOY, { ruz, hedefYatma: e, donme }); const ip = c.ip + KANCA + SAPAN_BOY; let sx = y.dx, sz = y.dz; if (this.asili !== 'havada') { sx = this.bagX - Tx; sz = this.bagZ - Tz; } const s2 = Math.hypot(sx, sz), en = ip * 0.8; if (s2 > en) { sx *= en / s2; sz *= en / s2; } const oran = c.ip / ip; c.sal = [sx * oran, sz * oran]; const Sy = Ty - Math.sqrt(ip * ip - sx * sx - sz * sz), Sx = Tx + sx, Sz = Tz + sz;
    const dene = a => { Q.setFromEuler(EU.set(a, y.yon, 0)); V.set(p[0], p[1], p[2]).multiplyScalar(BUYUK).applyQuaternion(Q); const gx = Sx - V.x, gy = Sy - V.y, gz = Sz - V.z; let en = 1e9; for (const q of ALT) { W.set(...q).multiplyScalar(BUYUK).applyQuaternion(Q); en = Math.min(en, W.y + gy - d.zemin(W.x + gx, W.z + gz)); } this.gy = [gx, gy, gz]; return en; };
    const a = this.asili === 'havada' ? y.yatma : e; let en2 = dene(a), hal = 'havada'; this.yuksek = en2; if (en2 < 0) { const duz = dene(0); if (duz <= 0.002) { hal = 'yerde'; this.gy[1] -= duz; y.yatma = 0; y.vy = 0; } else { let p0 = 0, p1 = a; for (let i = 0; i < 12; i++) { const m = (p0 + p1) / 2; dene(m) > 0 ? p0 = m : p1 = m; } dene(p0); y.yatma = p0; y.vy = 0; hal = 'yarim'; } } else dene(a);
    if (hal === 'havada' && this.asili !== 'havada') { y.dx = sx; y.dz = sz; y.vx = y.vz = 0; y.hx = Tx; y.hz = Tz; y.w = 0; } if (hal !== 'havada') { this.bagX = Sx; this.bagZ = Sz; } g.position.set(...this.gy); g.quaternion.setFromEuler(EU.set(hal === 'yerde' ? 0 : hal === 'havada' ? a : y.yatma, y.yon, 0)); g.updateMatrixWorld(true); this.A.govde.koy(g.matrixWorld); this.yon = y.yon; this.asili = hal; this.gerili = hal !== 'yerde' || Sy > d.zemin(Sx, Sz) + p[1] * BUYUK - 0.05; this.ipCiz(); return hal;
  }
  /** Gövdenin iki ucu (dünya) */
  uclar() { return [this.govdede(2.6, new THREE.Vector3()), this.govdede(-2.55, new THREE.Vector3())]; }
  /** Uçlardan biri kamyona değiyor mu */
  kamyonaDegdi() { M.copy(this.k.grup.matrixWorld).invert(); for (const u of this.uclar()) { u.applyMatrix4(M); if (Math.abs(u.x) < 1.35 && u.z > -3.5 && u.z < 3.4 && u.y < 2.9) return u; } return null; }

  // ---- raydaki dal ----
  /** Raya düşen kesik dallar tepe dalına dolanmıştır, onunla sürüklenir. Yerleri hep ağacın ilk duruşundan hesaplanır */
  takil() { if (this.takilan) return; const G = new THREE.Matrix4().compose(new THREE.Vector3(AGAC.x, this.d.zemin(AGAC.x, AGAC.z), AGAC.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, AGAC.yon, 0)), new THREE.Vector3().setScalar(BUYUK)), T = new THREE.Matrix4().compose(new THREE.Vector3(TEPE.x, this.d.zemin(TEPE.x, TEPE.z) + 0.05, TEPE.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, TEPE.yon, 0)), BIR).invert(), g = this.gov.quaternion.clone(); this.gov.quaternion.setFromEuler(EU.set(0, AGAC.yon, 0)); this.takilan = this.dallar.filter(q => q.i >= 2).map(q => ({ q, m: this._dusuk({ ...q, t: 9 }, new THREE.Matrix4().multiplyMatrices(G, q.m)).clone().premultiply(T) })); this.gov.quaternion.copy(g); }
  tepeKoy() { const q = this.dal, y = this.d.zemin(q.x, q.z) + 0.05 + q.kalk * 0.7; M.compose(V.set(q.x, y, q.z), Q.setFromEuler(EU.set(0, q.yon, 0)).multiply(Q2.setFromAxisAngle(Z, -q.kalk * 0.26)), BIR); for (const p of this.tepe) p.e.koy(M2.copy(p.m).premultiply(M)); if (!this.takilan) return; q.cekildi = Math.max(q.cekildi || 0, q.kalk); M.compose(V.set(q.x, this.d.zemin(q.x, q.z) + 0.05, q.z), Q.setFromEuler(EU.set(0, q.yon, 0)), BIR); /* takılanlar yerde sürünür, kesik uçları çekenin ayağından açılır */ for (const p of this.takilan) { M2.copy(p.m); M2.elements[12] += Math.max(0, 0.55 - M2.elements[12]) * q.cekildi; p.q.e.koy(M2.premultiply(M)); } }
  /** Dalın tutulan ucu (nx, nz)'ye gelir; ağırlığı arkadan sürüklenir */
  dalCek(nx, nz) { const q = this.dal, k = 1.25, cx = q.x + Math.cos(q.yon) * k, cz = q.z - Math.sin(q.yon) * k; q.x = nx; q.z = nz; q.yon = Math.atan2(-(cz - nz), cx - nx); this.tepeKoy(); }
  /** Dalın raya en yakın yeri: artı ise ray açıktır */
  get dalPay() { const q = this.dal; let en = 1e9; for (const [u, a] of [[1, 0], [0.94, 0.42], [0.94, -0.42], [0, 0]]) { const x = q.x + Math.cos(q.yon + a) * TEPE.boy * u, z = q.z - Math.sin(q.yon + a) * TEPE.boy * u; en = Math.min(en, z - RAY(x) - 1.55); } if (this.takilan) for (const p of this.takilan) for (const u of [0, 1.7]) { const e = p.q.e.mat.elements, x = e[12] + e[0] * u, z = e[14] + e[2] * u; en = Math.min(en, z - RAY(x) - 1.75); } return en; }

  // ---- ışık ----
  /** Gün son tramvaya doğru kararır; geri gitmez */
  gunAk() { const v = this.v, h = v.acik ? ISIK_SON : v.kal == null ? ISIK_BAS : ISIK_BAS + (ISIK_SON - ISIK_BAS) * sik(1 - v.kal / KALKIS); if (this.saatI && (h - this.saatI < 0.002 || this.t - this.saatT < 0.1)) return; this.saatT = this.t; this.saatI = this.saatI ? Math.min(h, this.saatI + 0.003) : h; this.d.saat(this.saatI, 'bulutlu'); }
  /** İş başındayken vincin çalışma lambası oraya çevrilir: (x, z) işin yeri. null: yine kancanın altını aydınlatır */
  isikVer(x, z, guc = 1, uz = 1.9, yuk = 2.5) { if (x === null) { this.lambaH = null; return; } const dx = KAMYON.x - x, dz = KAMYON.z - z, L = Math.hypot(dx, dz) || 1, p = Math.min(uz, L * 0.6); this.lambaH = [x + dx / L * p, this.d.zemin(x, z) + yuk, z + dz / L * p, guc]; }
  _lamba(dt) { const y = this.d.yonet, L = this.lambaS; this.kancaDunya(V); const h = this.lambaH || [V.x, V.y - 0.15, V.z, this.isik ?? 1.15]; if (!L) this.lambaS = [...h]; else { const k = 1 - Math.exp(-dt * 3); for (let i = 0; i < 4; i++) L[i] += (h[i] - L[i]) * k; } const [a, b, c, g] = this.lambaS; y.lambaKoy(a, b, c, g * sik(0.62 / Math.max(0.05, evren[3]), 1, 2.6)); }   // alacakaranlıkta oyunun lamba katı düşüktür: iş ışığı yine de iş görür

  // ---- çevre ----
  engelle() { const d = this.d, l = d.aracKutu(this.k), g = this.gov, y = d.zemin(g.position.x, g.position.z); if (this.asili !== 'havada') l.push({ x: g.position.x, z: g.position.z, cs: Math.cos(this.yon), sn: Math.sin(this.yon), a: 0.21, b: 3.3, h: y + 0.75, y0: y }); d.engel(l); }
  adim(dt) {
    const d = this.d, y = d.yonet, v = this.v; this.t += dt; this.bosPark(); this.adimEvre = (this.adimEvre || 0) + dt * 6 * Math.min(1.6, Math.hypot(d.oyuncu?.yaya?.vx || 0, d.oyuncu?.yaya?.vz || 0));
    if (this.tram) { if (v.kal != null) { this.tram.adim(dt, { engel: !v.acik, hizli: this.hizli || 1 }); v.kal = this.tram.kal; } this.tram.guc = this.tram.uzak < 420 && this.tram.uzak > -60 ? 1 : 0; y.far(this.tram); this._tramSu(dt); }
    y.far(this.k); y.tepe(this.k, 0.8); this._lamba(dt); this.gunAk(); for (const q of this.dallar) if (q.hal === 'dusuyor') { const once = q.t; q.t += dt; if (once < 0.42 && q.t >= 0.42) { this.hava.ses.cal('dal-dus'); d.titret?.(0.25); } if (q.t > 1.6) q.hal = 'yerde'; this.dalKoy(); }
    if (this.elde === 'tasi') this._tasi(); this.talas.adim(dt, this.hava.yel); this.su.adim(dt); this.hava.adim(dt);
  }
  /** Önünden geçerken tekerin yardığı su: ağacın düştüğü yerdeki uzun birikinti */
  _tramSu(dt) { const t = this.tram, u = t.uzak, b = t.t.b; if (u > 26 || u < -40 || !(dt > 0)) { this.oncekiUzak = u; return; } const hz = Math.max(0, ((this.oncekiUzak ?? u) - u) / dt); this.oncekiUzak = u; if (hz < 1.5) return; const sx = Math.cos(RAY_YON), sz = Math.sin(RAY_YON); { const q = AGAC.x - 1.2, i = this.su.u; i.pay.value = 1; i.yerel.value.set(q + sx * 1.5, this.d.zemin(q, RAY(q)) + 1.9, RAY(q) + sz * 1.5); i.yerelG.value = 1.5 * sik((6 - u) / 6) * sik((u + 36) / 6); /* geçen vagonun penceresi suyu aydınlatır */ } for (const geri of [2.2, 12.5, 22.8]) { const s = -u - geri; if (s > -24 && s < 18) { const x = AGAC.x - 1.2 + Math.sin(RAY_YON) * s, z = RAY(x); this.su.dog(x, this.d.zemin(x, z) + 0.05, z, sx, sz, hz, dt); } } void b; }
  boz() { if (this.bozuk) return; this.bozuk = true; if (this.d.f === this) this.d.f = null; this.yuzey.birak(); this.d.isci.elHedef('sag', null).elHedef('sol', null); this.d.isci.islak?.(0); this.B.sil(); this.tram?.boz(); this.hava.boz(); this.talas.boz(); this.su.boz(); this.teb.boz(); this.T.boz(); this.gos.boz(); this.gov.removeFromParent(); }
}
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1); void don;
/** Kurulu fırtına; yoksa kayıttan kurar */
export const firtina = (d, v) => { if (d.f instanceof Firtina && !d.f.bozuk && d.E === d.f.E) { d.f.v = v; return d.f; } d.f?.boz?.(); return d.f = new Firtina(d, v); };
