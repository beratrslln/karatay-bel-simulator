// Bosna Hersek Meydanı'nda akşam: kırmızı parkede kurulan halay, davul ve zurna, çevresinde izleyenler. Meydanın yapıları yapilar/bosna.js'te, içine girilen dükkânları bosna-oyun.js'tedir.
// Halay oyunun etkinliğidir; meydanda gerçekte de düğün ve asker uğurlaması kurulur, yeri tahmindir. Oyuncu mahalleye yaklaşınca kurulur.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { insanlar, meydanIsik } from './insan.js'; import { Kalabalik } from './kalabalik.js'; import { rastgele } from './ortak.js'; import { sivil } from './sivil.js'; import { SADE_DURUS, SADE_M, SadeDurus } from './sade-durus.js';
import { HALAY, HALAY_KISI, halayVar, halayYeri } from './mekan-kural.js'; import { HALAY_SURE, VURUS, halayYol } from './halay-durus.js';
const { PI, sin, cos, abs, max, min, hypot, floor } = Math, GOR = 900, KISI = 230, DUYUM = 110, IZLEYEN = 12, SAYI = HALAY_KISI + 2 + IZLEYEN, TAS = 0.105;   // m: parkenin araziden yüksekliği

/** Renkli köşeli parçaları tek ağda toplayan küçük yazıcı */
class Yigin {
  constructor() { this.p = []; this.n = []; this.c = []; this.r = new THREE.Color(); }
  ek(g, renk, m) { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(m); const P = q.attributes.position, N = q.attributes.normal; this.r.set(renk); for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(this.r.r, this.r.g, this.r.b); } q.dispose(); }
  bitir() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return g; }
}
const D = new THREE.Object3D(), yer = (x, y, z, ry = 0, rx = 0, sx = 1, sy = 1, sz = 1) => { D.position.set(x, y, z); D.rotation.set(rx, ry, 0, 'YXZ'); D.scale.set(sx, sy, sz); D.updateMatrix(); return D.matrix; };

/** Halay havası: dört turluk ezgi (sent, sekizlik sayısı); oyunun kendi ezgisidir */
const EZGI = [[0, 2], [150, 1], [300, 1], [500, 2], [300, 1], [500, 1], [700, 2], [500, 1], [300, 1], [500, 4], [700, 2], [500, 1], [700, 1], [850, 2], [700, 1], [500, 1], [700, 2], [500, 1], [300, 1], [500, 2], [300, 2], [500, 2], [300, 1], [500, 1], [700, 2], [500, 1], [300, 1], [150, 2], [300, 1], [150, 1], [0, 4], [300, 2], [150, 1], [300, 1], [500, 2], [300, 1], [150, 1], [0, 2], [-200, 1], [150, 1], [0, 4]], TUR = 4;
/** Davul ve zurnayı tek kanala işler; uzun iştir, arada durur. Bitince Float32Array döner */
export function* havaKur(calgi, hz = 24000) {
  const boy = TUR * HALAY_SURE, y = new Float32Array(boy * hz | 0), koy = (o, t, g) => { const b = t * hz | 0; for (let i = 0; i < o.length; i++) { y[(b + i) % y.length] += o[i] * g; } }, V = {}; for (const v of ['dum', 'tek']) V[v] = yield* calgi.davul({ vur: v, hz, sure: v === 'dum' ? 1 : 0.3, tohum: 311, sert: 0.75 });
  for (let o = 0; o < TUR * 2; o++) { const t = o * 4 * VURUS; for (const [b, g] of [[0, 1], [1.5, 0.75], [2, 0.95]]) koy(V.dum, t + b * VURUS, g); for (const [b, g] of [[1, 0.5], [3, 0.55], [3.5, 0.4], ...(o % 4 === 3 ? [[2.5, 0.4], [2.75, 0.35]] : [])]) koy(V.tek, t + b * VURUS, g); yield; }
  let t = 0; const nota = EZGI.map(([c, n], i) => { const u = n * VURUS / 2, s = EZGI[i + 1], q = { c, t, u: u - (s ? 0 : 0.08), g: n > 1 ? 0.85 : 0.72, bag: i > 0 && EZGI[i - 1][1] < 4 && n < 3, carp: n === 2 ? 150 : 0 }; t += u; return q; });
  koy(yield* calgi.zurna({ nota, sure: boy, hz, tohum: 7 }), 0, 0.42); let en = 0; for (const v of y) en = max(en, abs(v)); for (let i = 0; i < y.length; i++) y[i] *= 0.9 / (en || 1); return { y, hz };
}

const OYNAYAN = ['montlu', 'sacliKadin', 'kapusonlu', 'kotCeketli', 'hirkali', 'ogrenci', 'tunikli', 'montlu', 'kapusonlu'], CALAN = ['ceketli', 'hirkali'], SEYREDEN = ['ogrenci', 'mantolu', 'kapusonlu', 'kotCeketli', 'dede', 'sacliKadin', 'cocukMont', 'montlu'];
export class Bosna {
  /** o: { sahne, meydan, zemin(x, z), isle, ses, saat(), ortak() → bütün oyuncularda aynı saat (sn), vakitler } */
  constructor(o) { this.o = o; this.kuruldu = false; this.halay = false; }
  _kur() {
    this.kuruldu = true; const G = this.G = new THREE.Group(), sl = new THREE.CylinderGeometry(1, 1, 1, 14); G.name = 'bosna'; const mal = this.mal = { boya: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide }) }; mal.boya.customProgramCacheKey = () => 'bosna-boya'; mal.boya.onBeforeCompile = s => { s.uniforms.sMeydan = meydanIsik; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sMeydan;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.76, 0.5) * sMeydan * 0.42;'); };
    { const S = new Yigin(), Q = new Yigin(); S.ek(sl, '#9c4a22', yer(0, 0, 0, 0, 0, 0.27, 0.34, 0.27)); for (const a of [-1, 1]) { S.ek(sl, '#efe3c6', yer(0, a * 0.175, 0, 0, 0, 0.268, 0.012, 0.268)); S.ek(sl, '#3b2415', yer(0, a * 0.15, 0, 0, 0, 0.285, 0.035, 0.285)); } Q.ek(new THREE.CylinderGeometry(0.018, 0.05, 0.34, 10), '#5b3118', yer(0, 0, 0)); Q.ek(new THREE.CylinderGeometry(0.004, 0.006, 0.06, 6), '#d8b46a', yer(0, 0.19, 0)); this.davul = new THREE.Mesh(S.bitir(), mal.boya); this.zurna = new THREE.Mesh(Q.bitir(), mal.boya); this.davul.castShadow = true; G.add(this.davul, this.zurna); }
    sl.dispose(); this.o.isle(G); this.o.sahne.add(G); this._kisiKur();
  }
  _kisiKur() {
    const r = rastgele(83), ins = insanlar(SAYI, r), M = this.o.meydan.ins.material; ins.material.dispose(); ins.material = M; const K = this.K = new Kalabalik(ins); K.zemin = this.o.zemin; K.grup.name = 'bosna-kisi'; [...OYNAYAN, ...CALAN, ...Array.from({ length: IZLEYEN }, (_, i) => SEYREDEN[i * 5 % 8])].forEach((ad, i) => K.tur(i, ad)); for (let i = 0; i < SAYI; i++) K.koy(i, 1e5, 0, 0, 0); this.o.isle(K.grup); this.o.sahne.add(K.grup);
    // izleyenler halkanın dışında ikişer üçer durur
    this.yerler = Array.from({ length: IZLEYEN }, (_, i) => { const a = floor(i / 3) * 1.57 + 0.5 + (i % 3) * 0.13 + r() * 0.03, R = HALAY.r + 2.3 + r() * 0.7; return { x: HALAY.x + sin(a) * R, z: HALAY.z - cos(a) * R, bas: a + PI + (r() - 0.5) * 0.4 }; });
  }
  // ---------------------------------------------------------------- her karede
  guncelle(kam, zaman, dt) {
    const u = hypot(kam.x - HALAY.x, kam.z - HALAY.z), g = evren[3], O = this.o; if (u > GOR) { meydanIsik.value = 0; if (this.kuruldu) { this.G.visible = false; this.K.grup.visible = false; } this._muzik(1e9, dt); return; } if (!this.kuruldu) this._kur(); this.G.visible = true;
    /* meydanın direk ışığı yakındaki kişileri aydınlatır */ meydanIsik.value = g * max(0, min(1, (190 - u) / 80)); this.halay = halayVar(O.saat(), O.vakitler); const T = O.ortak(); this._kisiler(u, zaman, T); this._muzik(this.halay ? u : 1e9, dt, T);
  }
  _kisiler(u, zaman, T) {
    const K = this.K, Z = (x, z) => this.o.zemin(x, z) + TAS; if (u > KISI) { K.grup.visible = false; this.davul.visible = this.zurna.visible = false; return; } K.grup.visible = true; const sade = sivil.kapali, bo = sade ? SADE_M : 1, poz = sade || !!K.canli && sivil.hazirMi(), h = this.halay, yol = halayYol(T); let i = 0; const koy = (x, z, bas, har, faz = null) => { if (sade && SADE_DURUS[har]) { (this.sade ||= new SadeDurus(K.yakin.geometry, K.grup, this.o.isle)).koy(i, { x, y: Z(x, z) - 0.02, z, bas }, K.k.subarray(i * 3, i * 3 + 3), K.c.subarray(i * 3, i * 3 + 3), har, faz || 0); K.koy(i++, 1e5, 0, 0, 0); return; } K.hareket(i, har); const s = K.dav.s[i]; if (faz !== null && s.d1 === har) s.k1 = faz - (K.dav.t || 0); K.koy(i, x, Z(x, z), z, PI - bas); i++; }, yok = () => { K.koy(i++, 1e5, 0, 0, 0); };
    for (let k = 0; k < HALAY_KISI; k++) if (h) { const y = halayYeri(k, yol); koy(y.x, y.z, y.bas, 'halay', T % HALAY_SURE); } else yok();
    for (let k = 0; k < 2; k++) if (h) { const x = HALAY.x + (k ? 0.75 : -0.75), z = HALAY.z + 0.3, orta = halayYeri(4, yol), bas = Math.atan2(orta.x - x, z - orta.z); /* çalgıcılar oynayanların ortasına bakar, halayla birlikte döner */ koy(x, z, bas, k ? 'zurnaCal' : 'davulCal', T % (VURUS * 4)); const s = sin(bas), c = -cos(bas), y = Z(x, z), n = k ? this.zurna : this.davul; n.visible = poz; if (k) { n.position.set(x + s * 0.4, y + 1.36 * bo, z + c * 0.4); n.rotation.set(-1.2, PI - bas, 0, 'YXZ'); } else { n.position.set(x + s * 0.36, y + 0.98 * bo, z + c * 0.36); n.rotation.set(0, PI - bas, 0, 'YXZ'); n.rotateZ(PI / 2 - 0.25); } } else { yok(); (k ? this.zurna : this.davul).visible = false; }
    for (const y of this.yerler) if (h) koy(y.x, y.z, y.bas, 'bekle'); else yok(); this.sade?.bitir(); K.zaman.value = zaman; K.olcek = max(0.6, innerHeight * min(2, devicePixelRatio || 1) / 1080);
  }
  // ---- halay havası: herkeste aynı saatten çalar, uzaklaşınca susar
  _muzik(u, dt, T = 0) {
    const S = this.o.ses, k = S?.k, yakin = u < DUYUM; if (yakin !== !!this.kisik && k) { this.kisik = yakin; S.muzikKat?.(yakin ? 0.12 : 1); }
    if (!yakin || !k) { if (this.kay) { const g = this.kz.gain; g.setTargetAtTime(0, k.currentTime, 0.25); const s = this.kay; this.kay = null; s.stop(k.currentTime + 1.5); s.onended = () => s.disconnect(); } return; }
    if (!this.tampon) { if (this.is === undefined) { this.is = null; import('./hikaye/muzik/calgi-ek.js').then(m => { this.is = havaKur(m); }).catch(h => console.warn('halay havası:', h.message)); } if (!this.is) return; const son = performance.now() + 3; let e; do e = this.is.next(); while (!e.done && performance.now() < son); if (!e.done) return; const b = this.tampon = k.createBuffer(1, e.value.y.length, e.value.hz); b.copyToChannel(e.value.y, 0); this.is = null; }
    const sure = TUR * HALAY_SURE; if (!this.kz) { this.kz = k.createGain(); this.kz.gain.value = 0; this.sz = k.createBiquadFilter(); this.sz.type = 'lowpass'; this.sz.frequency.value = 9000; this.sz.connect(this.kz); this.kz.connect(S.ana); }
    if (!this.kay) { const s = this.kay = k.createBufferSource(); s.buffer = this.tampon; s.loop = true; s.connect(this.sz); this.bas = k.currentTime + 0.05 - T % sure; s.start(k.currentTime + 0.05, T % sure); }
    const hiz = S.ana && dt > 0 ? 1 : 0; this.kz.gain.setTargetAtTime(hiz * 0.34 * min(1, 9 / max(9, u)) * (1 - max(0, u - 75) / (DUYUM - 75)), k.currentTime, 0.2); this.sz.frequency.setTargetAtTime(max(1500, 9500 - u * 75), k.currentTime, 0.2);
    // kare atlayınca ya da sekme uyuyunca kayan müzik yeniden hizalanır
    const f = ((k.currentTime - this.bas - T) % sure + sure * 1.5) % sure - sure / 2; if (abs(f) > 0.12 && (this.say_ = (this.say_ || 0) + 1) > 30) { this.say_ = 0; const s = this.kay; this.kay = null; s.stop(); s.disconnect(); }
  }
}
