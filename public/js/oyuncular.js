// Aynı odadaki öteki oyuncular: jetleri, yürüyen pilotları, dumanları ve gölgeleri. Durumlar oda-ag.js'den ara değerlenmiş gelir.
// Yakındaki jet oyuncunun kendi jetiyle aynı ağı kullanır (takım, kanatçık, lüle oynar), uzaktaki yalın ağa geçer. Renk ve numara gölgelendiricide değişir:
// bütün jetler tek geometriyi ve tek dokuyu paylaşır, yeni oyuncu gelince bir şey üretilmez.
import './atmosfer.js'; import * as THREE from 'three';
import { jetKur } from './jet.js'; import { UCAK, ucakYukle } from './ucaklar.js'; import { Pilot, pilotHazirla, SOLUK_GLSL } from './insan.js'; import { Serit } from './izler.js'; import { JetGolge } from './jetgolge.js'; import { RENKLER, KISI } from './oda-paket.js';

const PI = Math.PI, sikis = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, yum = (a, b, v) => { v = sikis((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), C = new THREE.Color(), HIZ = new THREE.Vector3(), XE = new THREE.Vector3(1, 0, 0), ZE = new THREE.Vector3(0, 0, 1);
const YAKIN = 340, KOYU = '#1d2530', BEYAZ = '#f1eee6', AF_KIRMIZI = '#c8101f';
export const oyuncuRengi = i => RENKLER[((i | 0) % RENKLER.length + RENKLER.length) % RENKLER.length];
/** Açık renkli oyuncuda amblem ve şeritler koyu olur, yoksa beyaz üstünde kaybolur */
export const acikMi = r => { C.set(r); return C.r * 0.2126 + C.g * 0.7152 + C.b * 0.0722 > 0.5; }, beyazMi = r => { C.set(r); return Math.min(C.r, C.g, C.b) > 0.55; };

// ---- boya: jet.js dokusundaki kırmızı oyuncunun rengine döner; kamburdaki numara ve seri numarası dokuda yana kaydırılır ----
const BOYA_GLSL = /* glsl */`
  uniform vec3 oRenk, oIki; uniform float oSoluk, oNo, oUst;
  vec3 oBoya() {
    vec2 k = vec2(vMapUv.x, 1.0 - vMapUv.y) * 2048.0, q = vMapUv; if (k.y > 1868.0 && k.y < 1956.0 && k.x < 1078.0) q.x += oNo * 134.0 / 2048.0; else if (k.y > 1957.0 && k.y < 1996.0 && k.x < 838.0) q.x += oNo * 104.0 / 2048.0;
    vec3 c = textureGrad(map, q, dFdx(vMapUv), dFdy(vMapUv)).rgb; const vec3 K = vec3(KIRMIZI_L);
    bool kare = k.x > 1679.0 && k.y > 1418.0 && k.y < 1600.0; if (kare && (k.y > 1462.0 || k.x > 1767.0)) return c;   // düz renk kareleri: yalnız iki kırmızı boyanır, ten ve lastik kalır
    float t = clamp((c.r - max(c.g, c.b)) / (K.r - max(K.g, K.b)), 0.0, 1.0), ak = smoothstep(0.45, 0.8, min(c.g, c.b)) * (1.0 - t);
    bool amblem = k.x > 1546.0 && k.y > 554.0 && k.y < 912.0 || k.x > 546.0 && k.x < 1087.0 && k.y > 1401.0 && k.y < 1868.0;
    c += t * (oRenk - K); return mix(c, oIki, ak * (amblem ? 1.0 : oUst));
  }`;
function jetBoya(asil, u) {
  const m = asil.clone(), once = asil.onBeforeCompile, kl = C.set(AF_KIRMIZI).toArray().map(v => v.toFixed(5)).join(', '); m.name = 'jet-oyuncu'; m.customProgramCacheKey = () => 'jet-oyuncu';
  m.onBeforeCompile = (s, r) => {
    once.call(asil, s, r); Object.assign(s.uniforms, u);
    // pilot indiyse koltuk boş kalır: gövdesi kokpit kemiğinin koltuk önündeki köşeleridir
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n uniform float oBos;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_SKINNING
        if (oBos > 0.5 && abs(skinIndex.x - 14.0) < 0.5 && abs(position.x) < 0.325 && position.y > 0.012 && position.z > -3.485 && position.z < -2.762) transformed = vec3(0.0, 0.0, -3.0);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>' + BOYA_GLSL.replace('KIRMIZI_L', kl)).replace('#include <map_fragment>', `${SOLUK_GLSL} diffuseColor.rgb *= oBoya(); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)) + 0.05), (1.0 - oSoluk) * 0.6);`);
  };
  return m;
}

// ---- jetin kemikleri: jet.js içindeki kurulum sırası (test/oyuncular.test.js duruşları jet.js ile karşılaştırır) ----
const B = { flap: [1, 2], kanatcik: [3, 4], kuyruk: [5, 6], dumen: 7, fren: 8, ana: [9, 10], burun: 11, burunKapak: 12, kuyu: 13, lule: [15, 16], anaTeker: [17, 18], burunTeker: 19 };
const EKS = { flap: [-1, 1].map(x => new THREE.Vector3(1, 0, 0.0627 * x).normalize()), kuyruk: [-1, 1].map(x => new THREE.Vector3(1, -0.07 * x, 0.12 * x).normalize()), dumen: new THREE.Vector3(0, 1, -0.0407).normalize() };
/** y: { yatis, burun, sapma, takim, fren, flap, lule, teker } */
export function jetDurus(k, y) {
  const don = (n, e, a) => k[n].quaternion.setFromAxisAngle(e, a), tk = y.takim, kat = 1 - tk, gor = tk > 0.03 ? 1 : 1e-4;
  for (let i = 0; i < 2; i++) { const x = i ? 1 : -1, s = 0.93 + y.lule * 0.32; don(B.kanatcik[i], EKS.flap[i], -x * y.yatis * 0.52 + y.flap * 0.12); don(B.flap[i], EKS.flap[i], y.flap * 0.44); don(B.kuyruk[i], EKS.kuyruk[i], -y.burun * 0.24 - x * y.yatis * 0.03); k[B.lule[i]].scale.set(s, s, 1); don(B.ana[i], ZE, -x * kat * PI / 2); k[B.ana[i]].scale.setScalar(gor); don(B.anaTeker[i], XE, -y.teker / 0.28 % (2 * PI)); }
  don(B.dumen, EKS.dumen, y.sapma * 0.44); don(B.fren, XE, y.fren * 0.78); don(B.burun, XE, kat * PI / 2); k[B.burun].scale.setScalar(gor); don(B.burunTeker, XE, -y.teker / 0.23 % (2 * PI));
  k[B.kuyu].position.y = tk > 0.03 ? k[B.kuyu].userData.yer.y : 9; k[B.kuyu].scale.setScalar(gor); don(B.burunKapak, ZE, Math.min(1, Math.min(tk, 1 - tk) * 6) * 1.5); k[0].updateMatrixWorld(true);
}
function iskeletKopyala(asil) {
  const e = asil.bones, k = e.map(b => { const n = new THREE.Bone(); n.userData.yer = (b.userData.yer || b.position).clone(); return n; });
  e.forEach((b, i) => { const u = e.indexOf(b.parent); k[i].position.copy(k[i].userData.yer); if (u >= 0) { if (u > 0) k[i].position.sub(k[u].userData.yer); k[u].add(k[i]); } }); return new THREE.Skeleton(k, asil.boneInverses);
}

/** Yürüyenin ayağının altındaki yumuşak gölge: gölge haritası olmayan düzeyde de yere basar */
let lekeG = null, lekeM = null; export const lekeKur = () => { lekeG ||= new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2); lekeM ||= new THREE.ShaderMaterial({ name: 'leke', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; void main() { float a = pow(max(0.0, 1.0 - dot(vU, vU)), 1.6) * 0.4; if (a < 0.004) discard; gl_FragColor = vec4(0.01, 0.014, 0.025, a); }' }); const l = new THREE.Group(); l.name = 'leke'; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(lekeG, lekeM); m.renderOrder = 7; l.add(m); } return l; };   // iki ayak ve gövde

const PILOT = 14;   // pilotun ve koltuğun kemiği (jet.js)
/** Havuzdaki yer: bir jet, bir pilot, iki kanat ucu buharı. Oyuncu gelince boyanır, gidince gizlenip geri konur */
class Yuva {
  constructor(o, sira) {
    const K = o.kaynak, j = this.j = jetKur({ sade: true, no: sira + 2 }), g = this.grup = j.grup, al = ad => g.children.find(c => c.name === ad); this.o = o; this.no = 0; g.visible = false;
    this.u = { oRenk: { value: new THREE.Color(AF_KIRMIZI) }, oIki: { value: new THREE.Color(BEYAZ) }, oSoluk: { value: 1 }, oNo: { value: 0 }, oUst: { value: 0 }, oBos: { value: 0 } };
    const uz = this.uzak = al('govde'), ilk = o.yalin ||= { g: uz.geometry, no: sira + 2, isik: al('isiklar').geometry }; if (uz.geometry !== ilk.g) { uz.geometry.dispose(); uz.geometry = ilk.g; al('isiklar').geometry.dispose(); al('isiklar').geometry = ilk.isik; } uz.name = 'govde-uzak'; uz.castShadow = false; uz.material = jetBoya(K.govde.material, this.u);
    this.isiklar = al('isiklar'); this.alev = al('alev'); this.alev.geometry.dispose(); this.alev.geometry = K.alev.geometry; if (K.alev.geometry.boundingSphere) this.alev.geometry.boundingSphere = K.alev.geometry.boundingSphere;
    const y = this.yakin = new THREE.SkinnedMesh(K.govde.geometry, jetBoya(K.govde.material, this.u)); y.name = 'govde'; y.bindMode = THREE.DetachedBindMode; y.bind(iskeletKopyala(K.govde.skeleton), new THREE.Matrix4()); y.boundingSphere = K.govde.boundingSphere; y.receiveShadow = true; y.matrixAutoUpdate = false; g.add(y);
    if (K.cam) { const c = this.cam = new THREE.Mesh(K.cam.geometry, K.cam.material); c.name = 'cam'; c.renderOrder = 25; c.matrixAutoUpdate = false; g.add(c); }
    this.y = { yatis: 0, burun: 0, sapma: 0, takim: 1, fren: 0, flap: 0, lule: 0, teker: 0 }; this.d = { gaz: 0, artYakici: 0 }; this.once = new THREE.Quaternion(); this.dy = new THREE.Vector3(); this.kal = 0; this.izler = j.izler; this.tur = -1; this.baska = null; this.koyu = false;
    this.iz = new THREE.Group(); this.serit = j.izler.kanatUcu.map(k => { const s = new Serit(); s.k = k; this.iz.add(s.ag); return s; }); o.isle(this.iz); o.isle(g); o.sahne.add(g, this.iz);
    const p = this.pilot = new Pilot(); p.grup.visible = false; p.yeniAg = a => o.isle(a); this.leke = lekeKur(); this.leke.visible = false; o.isle(this.leke); o.sahne.add(p.grup, this.leke);
  }
  al(no, renk) {
    this.no = no; const r = oyuncuRengi(renk), k = acikMi(r) ? KOYU : BEYAZ; this.renkNo = renk; this.renk = r; this.u.oRenk.value.set(r); this.u.oIki.value.set(k); this.u.oUst.value = beyazMi(r) ? 1 : 0; this.pilot.renk(r, k); this.pilot.sifirla(); this.ilk = true; this.koyu = false; this.dumanVar = false; this.soluk = 1; this.gorunur = false; this.yakinda = false;
    this.uzakNo = no; this.grup.scale.setScalar(1); this.pilot.grup.scale.setScalar(1); return this;
  }
  /** Oyuncunun uçağı NF-5 değilse yerine o uçağın sade modeli konur; dosyası inene kadar NF-5 görünür. Gece jeti NF-5'in koyu boyalısıdır */
  _turKur(j, o) {
    const t = UCAK[j.ucak] ? j.ucak : 0, b = t && UCAK[t].tur !== 'jet' ? t : 0, koyu = t && !b; if (koyu !== this.koyu) { this.koyu = koyu; const r = this.renk, k = acikMi(r) ? KOYU : BEYAZ; this.u.oRenk.value.set(koyu ? '#0c1829' : r); this.u.oIki.value.set(koyu ? '#343b43' : k); this.u.oUst.value = koyu || beyazMi(r) ? 1 : 0; }
    if (b === this.tur) return; const g = this.grup; if (this.baska) { o.oyuncular._modelBirak(this.tur, this.baska); this.baska = null; } const m = b ? o.oyuncular._modelAl(b) : null; this.tur = m ? b : 0; if (m) { this.baska = m; g.add(m.grup); } g.userData.cap = m ? UCAK[b].cap : undefined; g.userData.govde = m ? m.grup.getObjectByName('govde') : this.yakin; this.izler = m ? m.izler : this.j.izler; this.serit.forEach((s, i) => { s.k = this.izler.kanatUcu[i]; s.temizle(g.position); });
  }
  birak() { if (this.baska) { this.o._modelBirak(this.tur, this.baska); this.baska = null; this.tur = -1; } this.no = 0; this.gorunur = false; this.grup.visible = this.pilot.grup.visible = this.leke.visible = false; for (const s of this.serit) { s.temizle(this.grup.position); s.ag.visible = false; } }
  guncelle(p, kam, dt, o, olcek, seyrek) {
    const j = p.jet, g = this.grup, y = this.y, u = this.u; if (!j) { this.gorunur = g.visible = false; return; } const yk = 1 - Math.exp(-dt * 9), v = Math.hypot(j.hx, j.hy, j.hz), ilk = this.ilk || Math.hypot(j.x - g.position.x, j.y - g.position.y, j.z - g.position.z) > 60 + v * dt * 3;
    u.oNo.value = ((this.uzakNo - 1) % 8 + 8) % 8 - (this.yakinda ? this.o.kaynak.no - 1 : (this.o.yalin.no - 1) % 8);
    this.soluk += ((p.bekliyor ? 0.5 : 1) - this.soluk) * (1 - Math.exp(-dt * 4)); if (this.ilk) this.soluk = p.bekliyor ? 0.5 : 1; u.oSoluk.value = this.pilot.u.oSoluk.value = this.soluk;
    // dönüş hızından kumanda yüzeyleri
    g.position.set(j.x, j.y, j.z); g.quaternion.set(j.q[0], j.q[1], j.q[2], j.q[3]); Q.copy(this.once).conjugate().multiply(g.quaternion); if (Q.w < 0) Q.set(-Q.x, -Q.y, -Q.z, -Q.w); this.once.copy(g.quaternion);
    const wx = ilk ? 0 : 2 * Q.x / dt, wy = ilk ? 0 : 2 * Q.y / dt, wz = ilk ? 0 : 2 * Q.z / dt, kmh = v * 3.6, iv = ilk ? 0 : (v - this.v) / dt; this.v = v; this.iv = ilk ? 0 : (this.iv || 0) + (iv - (this.iv || 0)) * (1 - Math.exp(-dt * 4));
    const git = (ad, h, k) => { y[ad] = ilk ? h : y[ad] + (h - y[ad]) * k; }; git('yatis', sikis(-wz / 2.2, -1, 1), yk); git('burun', sikis(wx / 0.7, -1, 1), yk); git('sapma', sikis(-wy / 0.5, -1, 1), yk); git('takim', sikis(j.takim), 1 - Math.exp(-dt * 6)); git('flap', kmh > 25 && !j.askida && (j.takim > 0.5 || kmh < 330) ? 1 : 0, 1 - Math.exp(-dt * 2.5)); git('fren', !j.yerde && !j.askida && kmh > 250 ? yum(6, 14, -this.iv) : 0, 1 - Math.exp(-dt * 4)); git('lule', Math.max(j.ay, 0.42 * (1 - sikis(j.devir))), 1 - Math.exp(-dt * 5)); if (j.yerde) y.teker = (y.teker + v * dt) % 1000;
    // kaza: jet gizlenir, patlama bir kez
    if (j.kaza && !this.kaza && !this.ilk) o.duman?.patlat(g.position); this.kaza = j.kaza; g.visible = !j.kaza; this.gorunur = g.visible;
    const uz = kam.position.distanceTo(g.position), e = uz * olcek; this.uz = uz; this.yakinda = e < (this.yakinda ? YAKIN * 1.08 : YAKIN);
    if (g.visible) this._turKur(j, o); if (g.visible && this.baska) {
      for (const a of [this.yakin, this.uzak, this.cam, this.alev, this.isiklar]) if (a) a.visible = false; const D = this.d; D.gaz = j.devir; D.takim = j.takim; D.yerde = j.yerde; D.kmh = kmh; this.baska.guncelle(D, dt); g.userData.alt = j.yerde ? -this.izler.tekerY - 0.2 : 0;
    } else if (g.visible) {
      const n = this.yakinda; this.yakin.visible = n; this.uzak.visible = !n; if (this.cam) this.cam.visible = n; u.oBos.value = p.yaya ? 1 : 0; const ic = !!p.icinde; if (ic && this.cam) this.cam.visible = false; this.yakin.skeleton.bones[PILOT].scale.setScalar(ic ? 1e-4 : 1); /* içinde yolcuyum: camı, pilotu ve koltuğu kokpit modeli çizer */ if (n || (o.kare + this.no) % 8 === 0) /* uzaktakinin duruşu yalnız gölgesi için */ jetDurus(this.yakin.skeleton.bones, y);
      this.d.gaz = j.devir; this.d.artYakici = j.ay; this.j.guncelle(this.d, dt); this.alev.visible = this.alev.material.uniforms.art.value > 0.01 || n && j.devir > 0.04; this.isiklar.visible = j.devir > 0.03 || !j.yerde; this.isiklar.material.uniforms.takim.value = y.takim > 0.9 ? 1 : 0;
    }
    this._izler(j, dt, o, ilk, v, Math.hypot(wx, wy), seyrek); this._yaya(p, dt, o, olcek, kam); this.ilk = false;
  }
  _izler(j, dt, o, ilk, v, w, seyrek) {
    const D = o.duman, g = this.grup, var1 = j.duman && !j.yerde && !j.kaza && D; V2.copy(this.izler.duman).applyQuaternion(g.quaternion).add(g.position);
    if (var1) { if (this.dumanVar && !ilk) { const L = this.dy.distanceTo(V2); if (L < 160) { const ar = 3.4 * seyrek * (this.uz > 2500 ? 1.8 : 1), renk = Math.floor((o.zaman + this.no * 0.8) / 2.5) % 2 ? '#ffffff' : this.renk; this.kal += L; while (this.kal > ar) { this.kal -= ar; D.ekle(V.copy(V2).lerp(this.dy, sikis(this.kal / Math.max(L, 0.01))), renk, 1.05 * (ar > 5 ? 1.35 : 1), 10, DUMAN); } } } else this.kal = 0; this.dy.copy(V2); } this.dumanVar = !!var1;
    if (j.yerde && this.havadaydi && !ilk && v > 35 && D) for (let i = 0; i < 8; i++) D.ekle(V.set((i % 2 - 0.5) * 3.2, this.izler.tekerY + 0.4, 0.5 + i * 0.35).applyQuaternion(g.quaternion).add(g.position), '#d8d6d2', 0.7 + (i * 0.37) % 1, 1.7, TEKER); this.havadaydi = !j.yerde;
    const nem = ilk || j.kaza || this.uz > 1500 ? 0 : sikis((v * w / 9.81 - 4.2) / 2.2); HIZ.set(j.hx, j.hy, j.hz); for (const s of this.serit) { if (ilk) s.temizle(g.position); s.guncelle(V.copy(s.k).applyQuaternion(g.quaternion).add(g.position), HIZ, nem * 0.75, dt); }
  }
  _yaya(p, dt, o, olcek, kam) {
    const y = p.yaya, P = this.pilot, var1 = !!y && y.binek?.tur !== 'araba' && y.binek?.tur !== 'yolcu'; if (!var1) { if (P.grup.visible) { P.grup.visible = this.leke.visible = false; P.sifirla(); } return; } const e = Math.hypot(kam.position.x - y.x, kam.position.y - y.y, kam.position.z - y.z) * olcek;
    P.gorunum(e < 13 ? 0 : e < 52 ? 1 : 2); P.grup.visible = P.duzey >= 0 && P.duzey < 3; if (!P.grup.visible) return; P.guncelle(y, dt); this.yayaUz = e; const L = this.leke; L.visible = e < 90 && P.hava < 0.97; L.position.set(y.x, y.y + 0.035, y.z); if (!L.visible) return; const c = Math.cos(P.yon), n = Math.sin(P.yon); for (let i = 0; i < 2; i++) { const f = P.ayak[i], m = L.children[i]; m.position.set(f.bx * c + (f.bf + 0.05) * n, 0, f.bx * n - (f.bf + 0.05) * c); m.scale.setScalar(Math.max(0.01, 0.5 * (1 - sikis((f.by - 0.1) * 2.6)))); } L.children[2].scale.setScalar(0.95 + P.hava * 0.35);
  }
}
const DUMAN = { yay: 0.8, yuk: -0.05 }, TEKER = { yay: 1.6, yuk: 0.5 };

export class Oyuncular {
  /** isle: doku sıkıştırma ve saydamlık sırası; her yeni ağ için bir kez çağrılır. jet: oyuncunun kendi jeti (verilmezse sahnede aranır) */
  constructor({ sahne, isle = () => {}, jet = null, golgeBoy = 512 }) { Object.assign(this, { sahne, isle, jet, golgeBoy }); this.yuvalar = []; this.bos = []; this.olan = new Map(); this.jetler = []; this.izlenen = [null, null, null, null]; this.golgeler = []; this.kare = 0; this.isinma = 0; }
  /** Ayrıntılı gövdenin ağı oyuncunun kendi jetinden alınır; o yoksa bir kez kurulur */
  _kaynak() {
    if (this.kaynak) return; const bul = g => { const k = { no: 1 }; g?.traverse?.(o => { if (o.isSkinnedMesh && o.name === 'govde' && o.skeleton.bones.length === 20) k.govde = o; else if (o.name === 'cam' && o.isMesh) k.cam = o; else if (o.name === 'alev') k.alev = o; }); return k.govde && k.alev ? k : null; };
    this.kaynak = bul(this.jet?.grup || this.jet) || bul(this.sahne.getObjectByName?.('jet-1')); if (!this.kaynak) { const j = jetKur({ sade: false, no: 1 }); this.isle(j.grup); this.kaynak = bul(j.grup); }
  }
  /** Öteki uçakların sade modelleri: türü ilk görülünce iner, odadan çıkınca bırakılır. İnene kadar null */
  _modelAl(t) {
    const k = (this.modeller ||= {})[t] ||= { bos: [], kur: null, soz: null }; if (!k.kur) { k.soz ||= ucakYukle(UCAK[t].ad).then(f => { k.kur = f; }).catch(h => console.warn('uçak:', h.message)); return null; }
    let m = k.bos.pop(); if (!m) { m = k.kur({ sade: true }); m.grup.traverse(a => { a.castShadow = false; }); this.isle(m.grup); } return m;
  }
  _modelBirak(t, m) { m.grup.removeFromParent(); this.modeller?.[t]?.bos.push(m); }
  _yuva() { this._kaynak(); const y = new Yuva(this, this.yuvalar.length); this.yuvalar.push(y); return y; }
  /** Bütün yerleri kurar, pilot ağını örer ve gölgelendiricileri derler: odaya girince çağrılırsa ilk karşılaşmada takılma olmaz. hedef: sahnenin çizildiği doku (Goruntu.A) */
  async hazirla(cizer = null, kam = null, hedef = null) {
    while (this.yuvalar.length < KISI - 1) { this.bos.push(this._yuva()); await new Promise(c => setTimeout(c)); } await pilotHazirla(); const P = this.yuvalar[0].pilot, d = P.duzey; for (const i of [2, 1, 0]) P.gorunum(i); if (d >= 0) P.gorunum(d);
    if (cizer?.compileAsync) { const eski = cizer.getRenderTarget(); if (hedef) cizer.setRenderTarget(hedef); const s = [this.yuvalar[0].grup, P.grup, this.yuvalar[0].leke, this.yuvalar[0].iz].map(g => cizer.compileAsync(g, kam, this.sahne)); cizer.setRenderTarget(eski); await Promise.all(s).catch(() => {}); }
  }
  /** liste: ag.oku(); o: { gece, zaman, duman } */
  guncelle(liste, kam, dt, o = {}) {
    dt = sikis(dt, 1e-3, 0.1); this.kare++; O.duman = o.duman || null; O.zaman = o.zaman || 0; O.kare = this.kare; O.oyuncular = this; const olcek = Math.tan((kam.fov || 60) * PI / 360) / 0.6, M = this.olan; pilotHazirla();
    // boş yerler her karede bir tane kurulur: odaya girişte yük yayılır
    if (this.yuvalar.length < KISI - 1) this.bos.push(this._yuva());
    let duman = 0; for (const p of liste) { let y = M.get(p.no); if (!y) M.set(p.no, y = (this.bos.pop() || this._yuva()).al(p.no, p.renk)); else if (y.renkNo !== p.renk) y.al(p.no, p.renk); y.gor = this.kare; if (p.jet?.duman) duman++; }
    for (const [no, y] of M) if (y.gor !== this.kare) { M.delete(no); y.birak(); this.bos.push(y); }
    const seyrek = Math.max(1, duman / 4); this.jetler.length = 0; for (const p of liste) { const y = M.get(p.no); y.guncelle(p, kam, dt, O, olcek, seyrek); if (y.gorunur) this.jetler.push(y.grup); } this._izle(); if (this.isinma < 14) this._isit(kam);
  }
  /** Ekran kartına ilk çizim uzun sürer: odaya girince boş bir yer, noktadan küçük ölçekte parça parça çizdirilir, ilk karşılaşma takılmaz */
  _isit(kam) {
    const y = this.bos[0]; if (!y || this.yuvalar.length < KISI - 1) return; const P = y.pilot, g = y.grup, L = y.leke; if (!this.isinma) { P.gorunum(0); if (P.duzey !== 0) return; } const n = this.isinma++ >> 1;
    kam.getWorldDirection(V).multiplyScalar(20).add(kam.position); for (const a of [g, P.grup]) { a.position.copy(V); a.scale.setScalar(1e-3); } L.position.copy(V); if (n > 1 && n < 5) P.gorunum(4 - n); for (const a of L.children) a.scale.setScalar(1e-3);
    g.visible = n < 2; y.yakin.visible = n === 0; y.uzak.visible = n === 1; y.alev.visible = y.isiklar.visible = true; if (y.cam) y.cam.visible = n === 0; P.grup.visible = n > 1 && n < 5; L.visible = n === 5; if (n > 5) { g.scale.setScalar(1); P.grup.scale.setScalar(1); }
  }
  /** Birikimin (goruntu.js) hareketini izleyeceği en yakın dört jet. Yer değiştiren jet bir kare boş bırakılır ki eski yeriyle karışmasın */
  _izle() {
    const z = this.izlenen, M = this.olan; for (let i = 0; i < 4; i++) { const g = z[i]; if (!g) continue; let y = null; for (const q of M.values()) if (q.grup === g) y = q; if (!y || !y.gorunur || y.uz > 1600) z[i] = null; }
    let en = null; for (const y of M.values()) if (y.gorunur && y.uz < 1300 && !z.includes(y.grup) && (!en || y.uz < en.uz)) en = y; if (!en) return; const b = z.indexOf(null); if (b >= 0) { if (this.bosKare !== this.kare - 1 || this.bosYer !== b) { this.bosKare = this.kare; this.bosYer = b; } else z[b] = en.grup; return; }
    let u = -1, uz = en.uz * 1.3; for (let i = 0; i < 4; i++) for (const y of M.values()) if (y.grup === z[i] && y.uz > uz) { uz = y.uz; u = i; } if (u >= 0) { z[u] = null; this.bosKare = this.kare; this.bosYer = u; }
  }
  /** Yere yakın en yakın üç jetin gölgesi; her biri kendi küçük siluetini kullanır (tek siluet uzak jetlere yayılınca bulanır) */
  golge(cizer, zemin, isik, gunduz) {
    const L = this.golgeler; let n = 0; for (const y of this.olan.values()) { if (n >= 3 || !y.gorunur || y.uz > 1800 || y.grup.position.y - zemin(y.grup.position.x, y.grup.position.z) > 300) continue; const G = L[n] ||= new JetGolge(this.sahne, zemin, this.golgeBoy); GL[0] = y.grup; G.guncelle(cizer, GL, isik, gunduz); n++; } for (; n < L.length; n++) L[n].ag.visible = false;
  }
  /** Yakında yürüyen var mı: yakın gölge haritası bunun için sık yenilenir */
  get yuruyenVar() { for (const y of this.olan.values()) if (y.pilot.grup.visible && y.yayaUz < 150) return true; return false; }
  temizle() { if (this.isinma < 14 && this.bos[0]) this.bos[0].birak(); for (const [no, y] of this.olan) { this.olan.delete(no); y.birak(); this.bos.push(y); } this.jetler.length = 0; this.izlenen.fill(null); for (const g of this.golgeler) g.ag.visible = false; if (this.modeller) { for (const k of Object.values(this.modeller)) for (const m of k.bos) m.birak?.(); this.modeller = null; } }
}
const O = { duman: null, zaman: 0, kare: 0 }, GL = [null];
