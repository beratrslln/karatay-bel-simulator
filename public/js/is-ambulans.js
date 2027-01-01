// Ambulans işi: araç gövdesi (hikaye/alet/ambulans.js; arka kapıları açılır, içi vardır), sedye, hasta, yakını, sağlık görevlisi ve acildeki hemşire. Yönetimi is-oyun.js, sürüşü is-arac.js yapar.
// Akış: çağrıya gidilir, hasta sedyeye alınır, sedye araca biner, hastaneye sarsmadan gidilir, acil kapısında teslim edilir. Aracın ve sedyenin ekseni aynıdır: -z ileri, +x sağ.
import * as THREE from 'three'; import { kay } from './is-kural.js'; import { AracliSahne } from './is-yol.js'; import { Ambulans, OLCU } from './hikaye/alet/ambulans.js'; import { geceIsi, Yapi, agYap, mal } from './is-orgu.js'; import { SEDYE_ALT, YAT_SN, YURU_M, YURU_SN, yatisYer } from './is-durus.js'; import { evren, farD } from './atmosfer.js'; import { hareketli } from './hareket.js';
const { PI, sin, cos, atan2, hypot, max, min, floor } = Math, kir = (v, a = 0, b = 1) => max(a, min(b, v)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, sar = a => atan2(sin(a), cos(a)), yonu = (a, b) => atan2(b.x - a.x, a.z - b.z), ara = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------- araç
const ESIK = 0.56, IC = { x: 0.86, a: 0.6, u: 2.22, g: -0.5, o: 2.93 }, KAPI_X = 0.965, AC = 1.83;   // arka kapının altı; içerinin eni, döşemesi, tavanı, önü ve arkası; menteşe; kapının açıldığı açı
const kesit = (p, u) => { const s = new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q)))), a = s.attributes.position, t = s.attributes.uv; for (let i = 0; i < a.count; i++) u(a.getX(i), a.getY(i), (x, y) => t.setXY(i, x, y)); return s; };
const arkaUv = (x, y, f) => f((512 + (x + 1.05) * 160) / 1024, 1 - (800 + (2.6 - y) * 160) / 1536);   // ambulans.js'in arka yüz dokusu
function icYapi(y) {
  const { x, a, u, g, o } = IC; y.renk('#3b4146').dort([-x, a, o], [x, a, o], [x, a, g], [-x, a, g]).renk('#d9dcda').dort([-x, u, g], [x, u, g], [x, u, o], [-x, u, o]).renk('#c9cecd').dort([-x, a, o], [-x, a, g], [-x, u, g], [-x, u, o]).dort([x, a, g], [x, a, o], [x, u, o], [x, u, g]).renk('#bcc3c3').dort([-x, a, g], [x, a, g], [x, u, g], [-x, u, g]);
  y.renk('#e4e6e3').kutu(0.3, 0.62, 2.5, -x + 0.15, u - 0.36, 1.1, { pah: 0.01 }).renk('#9aa3a6'); for (let i = 0; i < 4; i++) y.kutu(0.008, 0.52, 0.55, -x + 0.304, u - 0.36, 0.2 + i * 0.61); y.renk('#2c3136'); for (let i = 0; i < 4; i++) y.kutu(0.02, 0.03, 0.14, -x + 0.314, u - 0.56, 0.2 + i * 0.61);   // dolaplar
  y.renk('#dfe2df').kutu(0.26, 0.44, 1.5, -x + 0.13, a + 0.22, 0.4, { pah: 0.01 }).renk('#c23b2c').kutu(0.2, 0.24, 0.34, -x + 0.14, a + 0.57, 0.1, { pah: 0.02 }).renk('#eceeea').kutu(0.202, 0.12, 0.035, -x + 0.14, a + 0.57, 0.1).kutu(0.202, 0.035, 0.12, -x + 0.14, a + 0.57, 0.1);   // alt dolap ve ilk yardım çantası
  y.renk('#2f5d74').kutu(0.4, 0.1, 1.55, x - 0.21, a + 0.45, 0.75, { pah: 0.03 }).kutu(0.09, 0.5, 1.55, x - 0.06, a + 0.78, 0.75, { pah: 0.03 }).renk('#8a9194').kutu(0.34, 0.4, 1.4, x - 0.2, a + 0.2, 0.75, { pah: 0.01 });   // refakatçi sırası
  y.renk('#4d8a5c').donel([[0.0001, 0], [0.09, 0], [0.09, 0.72], [0.06, 0.8], [0.03, 0.83]], 12, { x: x - 0.14, y: a, z: -0.3 }).renk('#c9b04a').silindir(0.028, 0.028, 0.08, 8, x - 0.14, a + 0.83, -0.3);   // oksijen tüpü
  y.renk('#c9cdce').boru([0.12, u - 0.09, -0.2], [0.12, u - 0.09, 2.6], 0.016, 7); for (const z of [-0.2, 1.2, 2.6]) y.boru([0.12, u, z], [0.12, u - 0.09, z], 0.01, 6); y.renk('#6d7478').kutu(0.05, 0.02, 2.4, -0.42, a + 0.01, 1.6).kutu(0.05, 0.02, 2.4, 0.12, a + 0.01, 1.6);   // tavan tutamağı, sedye rayları
}
/** Sürülen ambulans: araba modelinin arayüzü (araba-model.js çıktısı gibi kullanılır), açılan arka kapılar ve içi */
export class AmbulansGovde {
  constructor(isle = () => {}) {
    const A = this.A = new Ambulans({ isle: g => g }); this.ad = 'ambulans'; const g = this.grup = A.grup; g.name = 'is-ambulans'; this.kapi = this.kHedef = 0; this.ek = { tepe: 0, calisma: 0, sinyal: 0 }; this.tekerler = A.tekerler; this.tekerYer = OLCU.tekerler.map(([x, z]) => [x, 0.345, z]); A.durum.far = A.durum.tepe = 0; this._arka();
    this.golgeler = [A.govde]; this.olcu = { en: OLCU.en, boy: OLCU.boy, yukseklik: OLCU.yukseklik, on: OLCU.on, arka: OLCU.arka, yaricap: OLCU.yaricap, tekerYerleri: this.tekerYer, goz: [-0.3, 1.62, -2.45], kaput: [0, 1.32, -2.7] }; this._kanat(); isle(g); hareketli(g);
  }
  /** Gövdenin arka yüzü ikiye bölünüp kapı olur; çevresinde çerçeve, arkasında kabin kalır */
  _arka() {
    const q = this.A.govde.geometry, p = q.attributes.position, kal = [], H = []; for (let i = 0; i < p.count; i += 3) if (p.getZ(i) > 2.949 && p.getZ(i + 1) > 2.949 && p.getZ(i + 2) > 2.949) H.push([p.getX(i + 1), p.getY(i + 1)]); else kal.push(i, i + 1, i + 2); q.setIndex(kal);
    const sag = H.filter(v => v[0] > 0.004), u = sag.filter(v => v[1] > ESIK), a = sag.filter(v => v[1] <= ESIK), tepe = max(...H.map(v => v[1])), b = a.at(-1) || u[0], w = b[0] + (u[0][0] - b[0]) * (ESIK - b[1]) / max(0.001, u[0][1] - b[1]), yan = s => { const l = [[w, ESIK], ...u, [0.004, tepe], [0.004, ESIK]].map(([x, y]) => [x * s, y]); return s < 0 ? l.reverse() : l; }, ters = l => l.map(([x, y]) => [-x, y]).reverse(), G = this.arkaG = new THREE.Group(), gm = geceIsi(this.A.govde.material, 0.06); this.oz = [];
    const ekle = (geo, m, ust = G) => { const n = new THREE.Mesh(geo, m); n.receiveShadow = true; ust.add(n); this.oz.push(geo); return n; }; const alt = ekle(kesit([...a, [w, ESIK], [-w, ESIK], ...ters(a)], arkaUv), gm); alt.position.z = 2.95;
    const cer = new THREE.Shape([[w, ESIK], ...u, ...ters(u), [-w, ESIK]].map(v => new THREE.Vector2(...v))); cer.holes.push(new THREE.Path([[-IC.x, IC.a], [-IC.x, IC.u], [IC.x, IC.u], [IC.x, IC.a]].map(v => new THREE.Vector2(...v)))); const cg = new THREE.ShapeGeometry(cer), n = cg.attributes.position.count, r = new Float32Array(n * 3); for (let i = 0; i < n; i++) r.set([0.028, 0.03, 0.033], i * 3); cg.setAttribute('color', new THREE.BufferAttribute(r, 3)); cg.deleteAttribute('uv'); ekle(cg, mal('mat')).position.z = 2.935;
    this.kanat = [1, -1].map(s => { const k = new THREE.Group(), L = yan(s), ic = new Yapi(); k.position.set(KAPI_X * s, 0, 2.95); ekle(kesit(L, arkaUv), gm, k).position.x = -KAPI_X * s; ic.renk('#cfd3d1').levha(L.map(([x, y]) => [x * 0.985 + 0.006 * s, y]), 0.045, 0, 0, -0.047).renk('#23272a').kutu(0.5, 0.52, 0.01, 0.42 * s, 1.82, -0.05).renk('#8b9296').kutu(0.05, 0.3, 0.03, 0.1 * s, 1.2, -0.062, { pah: 0.008 }).renk('#a93226').kutu(0.7, 0.09, 0.006, 0.46 * s, 0.82, -0.05); const i = ekle(ic.geo(), mal('parlak'), k); i.position.x = -KAPI_X * s; i.castShadow = true; k.userData.s = s; G.add(k); return k; });
    this.icMal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, emissive: '#fff4e2', emissiveIntensity: 0 }); const y = new Yapi(); icYapi(y); this.icA = ekle(y.geo(), this.icMal); this.tavan = new THREE.MeshStandardMaterial({ color: '#f4f2ea', emissive: '#fff6e6', emissiveIntensity: 0 }); const t = new Yapi(); t.kutu(0.24, 0.02, 0.9, -0.12, IC.u - 0.012, 0.3).kutu(0.24, 0.02, 0.9, -0.12, IC.u - 0.012, 1.9); this.lambaA = ekle(t.geo(), this.tavan); this.grup.add(G);
  }
  _kanat() { const v = yum(this.kapi); for (const k of this.kanat) k.rotation.y = AC * v * k.userData.s; this.icA.visible = this.lambaA.visible = this.kapi > 0.01; }
  boya() {} soluk() {} ic(v) { const A = this.A; for (const n of this.grup.children) if (!this.tekerler.includes(n) && n.name !== 'temas') n.visible = !v; A.govde.visible = !v; if (!v) this._kanat(); }
  isik(I) { const D = this.A.durum; D.far = I.far ? 1 : 0; D.fren = I.fren ? 1 : 0; D.tepe = this.ek.tepe; this.farAcik = D.far; }
  hareket(ad, v) { if (ad === 'kapi') this.kHedef = v; }
  teker(don, dir, yay) { for (let i = 0; i < 4; i++) { const t = this.tekerler[i]; t.position.y = this.tekerYer[i][1] + (yay?.[i] || 0); t.rotation.set(-((don?.[i] || 0) % (2 * PI)), i < 2 ? -(dir || 0) : 0, 0); } }
  adim(dt) { if (this.kapi !== this.kHedef) { this.kapi += kir(this.kHedef - this.kapi, -dt / 0.75, dt / 0.75); this._kanat(); } const g = evren[3]; this.icMal.emissiveIntensity = 0.2 * g; this.tavan.emissiveIntensity = 0.5 + 1.6 * g; this.A.durum.tepe = this.ek.tepe; this.A.adim(dt, 1); }
  farYaz(o = 0) { this.grup.updateMatrixWorld(true); this.A.farYaz(farD, o); farD[o + 3] = this.farAcik || 0; }
  /** Araçtaki yer → dünya */
  yer(x, y, z, v = new THREE.Vector3()) { return v.set(x, y, z).applyMatrix4(this.grup.matrixWorld); }
  temizle() { this.arkaG.removeFromParent(); for (const g of this.oz) g.dispose(); this.icMal.dispose(); this.tavan.dispose(); this.A.birak(); }
}

// ---------------------------------------------------------------- sedye
export const SEDYE_BOY = 1.95, TUTMA = 1.66, YUKSEK = 0.88, ICTE = 1.72;   // boyu; itenin sedyenin ortasına uzaklığı; döşeğin iterkenki yüksekliği; araçta sedyenin ortası (arkaya)
const KATLI = IC.a + 0.3, SIRT = 0.73;
/** Döşeğin üstü yerel sıfırdadır. Baş -z'dedir, iten +z'dedir */
function sedyeUst(y) {
  y.renk('#d0a21c').yol([[-0.27, -0.13, 0.96], [-0.27, -0.13, -0.96], [0.27, -0.13, -0.96], [0.27, -0.13, 0.96], [-0.27, -0.13, 0.96]], 0.02, 8).boru([-0.27, -0.13, 0.5], [0.27, -0.13, 0.5], 0.014, 7).boru([-0.27, -0.13, -0.5], [0.27, -0.13, -0.5], 0.014, 7); for (const s of [-1, 1]) y.yol([[s * 0.2, -0.13, 0.96], [s * 0.2, 0.08, 1.06], [s * 0.2, 0.13, 1.12]], 0.016, 7); y.renk('#1d2023').boru([-0.25, 0.13, 1.12], [0.25, 0.13, 1.12], 0.02, 8);   // çerçeve ve itme kolu
  y.renk('#a8462a').kutu(0.55, 0.075, 1.12, 0, -0.04, 0.4, { pah: 0.025 }).yer(0, -0.005, -0.15, [SIRT, 0, 0], q => q.kutu(0.55, 0.075, 0.8, 0, -0.038, -0.39, { pah: 0.025 }).renk('#e7e5dc').kutu(0.42, 0.075, 0.24, 0, 0.025, -0.66, { pah: 0.03 }).renk('#9aa0a3').kutu(0.5, 0.012, 0.76, 0, -0.084, -0.39)); y.renk('#9aa0a3').boru([-0.18, -0.13, -0.62], [-0.18, 0.28, -0.52], 0.012, 6).boru([0.18, -0.13, -0.62], [0.18, 0.28, -0.52], 0.012, 6);   // döşek, kalkık sırt, yastık
  y.renk('#c3c8ca'); for (const s of [-1, 1]) y.yol([[s * 0.305, -0.11, -0.3], [s * 0.305, 0.16, -0.24], [s * 0.305, 0.16, 0.34], [s * 0.305, -0.11, 0.4]], 0.011, 6).boru([s * 0.305, 0.03, -0.27], [s * 0.305, 0.03, 0.37], 0.008, 6);   // yan korkuluk
}
/** Hastanın bacaklarını örten battaniye ve iki kemer */
function ortu(y) {
  const g = new THREE.PlaneGeometry(0.62, 1.06, 16, 22).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 0.44, u = Math.abs(x) / 0.31, L = z < 0.36 ? ara(0.25, 0.3, yum((z + 0.09) / 0.45)) : ara(0.3, 0.19, yum((z - 0.36) / 0.36)), ayak = 0.11 * Math.exp(-(((z - 0.8) / 0.08) ** 2)), iki = 0.02 * cos(u * PI * 1.1), k = 1 - u ** 3.2; p.setXYZ(i, x * (1 - 0.04 * k), (L + ayak + iki) * k - 0.07 * (1 - k) + 0.006 * sin(x * 31 + z * 17) + 0.005 * sin(z * 43), z); } g.computeVertexNormals(); y.renk('#4a6b80').ekle(g);
  for (const [z, h] of [[0.12, 0.292], [0.55, 0.272]]) { y.renk('#1b1e21'); for (let i = 0; i < 8; i++) { const e = j => { const x = -0.3 + 0.6 * j / 8, u = Math.abs(x) / 0.31; return [x, h * (1 - u ** 3.2) - 0.05 * u ** 3.2 + 0.024]; }, [a, b] = e(i), [c, d] = e(i + 1); y.dort([a, b, z + 0.022], [c, d, z + 0.022], [c, d, z - 0.022], [a, b, z - 0.022]); } y.renk('#b9bec0').kutu(0.05, 0.012, 0.055, 0.04, h + 0.028, z); }
}
let kalip = null; const X3 = new THREE.Vector3(), Y3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export class Sedye {
  constructor(isle = () => {}) {
    const ag = (f, m) => { const y = new Yapi(); f(y); return [y.geo(), m]; }; kalip ||= { ust: ag(sedyeUst, 'parlak'), ortu: ag(ortu, 'mat'), cubuk: ag(y => y.renk('#c3c8ca').boru([0, 0, 0], [0, 1, 0], 0.014, 7), 'metal'), teker: ag(y => y.renk('#141516').donel([[0.03, -0.016], [0.068, -0.016], [0.074, 0], [0.068, 0.016], [0.03, 0.016]], 16, { aci: [0, 0, PI / 2] }).renk('#a9aeb1').donel([[0.0001, -0.012], [0.032, -0.012], [0.032, 0.012], [0.0001, 0.012]], 10, { aci: [0, 0, PI / 2] }), 'parlak') };
    const g = this.grup = new THREE.Group(), M = ([geo, m]) => { const n = new THREE.Mesh(geo, mal(m)); n.castShadow = n.receiveShadow = true; g.add(n); return n; }; g.name = 'is-sedye'; g.rotation.order = 'YXZ'; M(kalip.ust); this.ortu = M(kalip.ortu); this.ortu.visible = false; this.cubuk = Array.from({ length: 6 }, () => M(kalip.cubuk)); this.teker = Array.from({ length: 4 }, () => M(kalip.teker)); this.yol = 0; isle(g); hareketli(g);
  }
  /** Ortası (x, z), yer y; h: döşeğin yerden yüksekliği; f: ayakların katlanması (0 yerde, 1 altına toplanmış); yol: teker dönüşü */
  koy(x, y, z, bas, h, f = 0, egim = 0) {
    this.grup.position.set(x, y + h, z); this.grup.rotation.set(egim, -bas, 0); const cub = (n, a, b) => { Y3.set(...b).sub(X3.set(...a)); const L = Y3.length(); n.position.copy(X3); n.scale.set(1, L, 1); n.quaternion.setFromUnitVectors(UP, Y3.divideScalar(L)); }, r = 0.074, ty = ara(-h + r, -0.25, f); let i = 0;
    for (const s of [-1, 1]) { for (const e of [-1, 1]) { const z0 = e * 0.42, z1 = e * ara(0.66 - 0.16 * kir((h - 0.4) / 0.5), 0.84, f); cub(this.cubuk[i], [s * 0.25, -0.13, z0], [s * 0.25, ty, z1]); const t = this.teker[i++]; t.position.set(s * 0.25, ty, z1); t.rotation.x = -this.yol / r; } } for (const e of [0, 1]) { const t = this.teker[e]; cub(this.cubuk[4 + e], [-0.25, t.position.y, t.position.z], [0.25, t.position.y, t.position.z]); }
  }
  temizle() { this.grup.removeFromParent(); }
}

// ---------------------------------------------------------------- iş
const V3 = new THREE.Vector3(), kisi = (cins, kiyafet, renk, ten, sac) => ({ cins, kiyafet, renk, ten, sac });
const GOREVLI = kisi('erkek', 'montlu', 8, 1, 0), HEMSIRE = kisi('kadin', 'tunikli', 9, 0, 1);
/** Çağrılar: hasta, yakını, kısa haber, yakının ve hastanın sözü */
const VAKA = [
  { h: kisi('erkek', 'ceketli', 4, 1, 4), y: kisi('kadin', 'kotCeketli', 1, 1, 1), haber: 'Tansiyonu düşmüş', soz: 'İyi ki geldiniz. Babamın başı döndü, ayakta duramıyor.', sag: 'Sağ olun çocuklar, zahmet verdim size.' }, { h: kisi('kadin', 'teyzeIlik', 2, 1, 1), y: kisi('erkek', 'hirkali', 0, 1, 0), haber: 'Merdivende ayağı kaymış', soz: 'Annemin ayağı kaydı, bileğinin üstüne basamıyor.', sag: 'Allah razı olsun evladım, yavaş yavaş gidelim.' },
  { h: kisi('erkek', 'kapusonlu', 1, 1, 1), y: kisi('erkek', 'hirkali', 3, 1, 0), haber: 'Maçta dizini incitmiş', soz: 'Halı sahada dizi döndü, basamıyor.', sag: 'Teşekkür ederim, ağrısı biraz geçti.' }, { h: kisi('kadin', 'tunikli', 4, 0, 1), y: kisi('kadin', 'kotCeketli', 0, 1, 2), haber: 'Halsiz düşmüş', soz: 'Sabahtan beri halsizdi, birden oturup kaldı.', sag: 'Sağ olun, daha iyiyim.' }
];
const INDIR = 4.3, YURU = 2.3, KIY = 0.64;   // inen sedyenin ortası aracın bu kadar gerisindedir; görevlinin hızı; sedyenin hastaya uzaklığı
/** Sedyede yatan kişinin yeri ve duruşu */
const yatan = (x, y, z, bas, h, t) => ({ ...kay(x, z, bas, 0.06), y: y + h - SEDYE_ALT, bas: bas + PI, surat: 0, ad: 'isYat', faz: t % YAT_SN });
export function hastaDur(K, no, x, y, z, bas, h, t) { const p = yatan(x, y, z, bas, h, t); K?.koy(no, p, VAKA[0].h, p.ad, p.faz); }
export class AmbulansSahne extends AracliSahne {
  constructor(o, g) {
    super(o, g); const c = g.adim.find(a => a.tur === 'sedye'), k = g.adim.find(a => a.tur === 'teslim'); this.v = VAKA[g.no % VAKA.length]; this.c = { x: c.x, z: c.z, b: c.b }; this.k = k; this.S = new Sedye(); this.ekle(this.S.grup); this.sed = { hal: 'ic', x: 0, z: 0, b: 0, h: YUKSEK, f: 1, dolu: false, tut: false }; this.kutuS = null;
    const bank = this.bank = agYap(y => { y.renk('#5b4630'); for (const z of [-0.13, 0, 0.13]) y.kutu(1.5, 0.035, 0.11, 0, 0.385, z, { pah: 0.008 }); for (const h of [0.6, 0.74]) y.yer(0, h, 0.23 + (h - 0.6) * 0.25, [0.2, 0, 0], q => q.kutu(1.5, 0.1, 0.03, 0, 0, 0, { pah: 0.008 })); y.renk('#2a2e31'); for (const s of [-0.6, 0.6]) y.kutu(0.05, 0.37, 0.05, s, 0.185, -0.14).yer(s, 0.41, 0.2, [0.14, 0, 0], q => q.kutu(0.05, 0.86, 0.05)).kutu(0.05, 0.03, 0.4, s, 0.355, 0.02); }), q = kay(c.x, c.z, c.b, 0, 0.3); bank.position.set(q.x, o.zemin(q.x, q.z), q.z); bank.rotation.y = PI / 2 - c.b; this.ekle(bank); this.kutu(q.x, q.z, 0.75, 0.26, c.b + PI / 2, 0.8);
    this.gor = null; this.sira = []; this.hem = { ...kay(k.x, k.z, k.kb, 0.8, 0.75), b: k.kb + PI, v: 0 }; this.sars = 0; this.v0 = 0;
  }
  /** Aracın o anki yeri: sürülürken de dururken de */
  get X() { const b = this.surus(), d = this.d; return b ? { x: b.x, z: b.z, b: b.bas } : d ? { x: d.x, z: d.z, b: d.b } : null; }
  _x(i, s) { const X = this.X; return kay(X.x, X.z, X.b, i, s); }
  gec(i) {
    const S = this.sed, once = this.i0 ?? -1; this.i0 = i; const T = this.d?.m; if (T) this._tepe(); if (i < 2) return;
    if (i === 2) { this._indir(false); if (once === 1) this.o.soz(this.v.soz); }
    if (i === 3) { S.dolu = true; S.hal = 'yer'; S.f = 0; if (once !== 2) { Object.assign(S, this._yani(), { h: YUKSEK }); this.gor = { ...kay(this.c.x, this.c.z, this.c.b, 0.92, -0.06), b: this.c.b + PI, v: 0 }; } this.yukseliyor = true; this.sira = [dt => this._esli(dt)]; }
    if (i === 4) { S.dolu = true; S.hal = 'ic'; S.tut = false; this.sira = this.gor ? [dt => this._kapi(0), dt => this._git(this._x(-3.4, 1.75), dt), dt => this._git(this._x(1.1, 1.5), dt), () => { this.gor = null; return true; }] : []; if (!this.gor) T?.hareket('kapi', 0); }
    if (i === 5) { S.dolu = true; S.tut = false; this._indir(true); }
  }
  _tepe() { const m = this.d?.m; if (m) { m.ek.tepe = this.i0 >= 1 && this.i0 <= 4 ? 1 : 0; m.isik({}); } }
  /** Hastanın yanında bekleyen sedyenin yeri */
  _yani() { const q = kay(this.c.x, this.c.z, this.c.b, -0.06, -KIY); return { x: q.x, z: q.z, b: this.c.b }; }

  // ---- görevlinin işleri: sırayla yapılır, her biri bitince true döner
  _git(q, dt, h = YURU, bas = null) { const g = this.gor, dx = q.x - g.x, dz = q.z - g.z, u = hypot(dx, dz), a = min(u, h * dt); g.v = u > 0.03 ? h : 0; if (u > 0.03) { g.x += dx / u * a; g.z += dz / u * a; g.b += sar((bas ?? atan2(dx, -dz)) - g.b) * min(1, dt * 9); } return u - a < 0.04; }
  _don(b, dt) { const g = this.gor, f = sar(b - g.b); g.v = 0; g.b += f * min(1, dt * 8); return Math.abs(f) < 0.12; }
  _kapi(v) { const m = this.d?.m; if (!m) return false; if (m.kHedef !== v) { m.hareket('kapi', v); this.T.A.cal?.('araba-kapi', 0.6); } return m.kapi === v; }
  /** Araçtan iner, kapıları açar, sedyeyi çıkarır; hastada yanına götürür, hastanede arkada bırakır */
  _indir(hastane) {
    const S = this.sed; S.hal = 'ic'; S.f = 1; S.h = KATLI; this.gor = null; const it = t => { const u = yum(t), i = ara(-ICTE, -INDIR, u), q = this._x(i, 0), b = this.X.b, y = kir((-i - 2.4) / 1.3); Object.assign(S, q, { b, h: ara(KATLI, YUKSEK, y), f: 1 - y, hal: 'cik' }); const g = this.gor, p = kay(q.x, q.z, b, -TUTMA); g.geri = (g.geri || 0) + hypot(p.x - g.x, p.z - g.z); g.x = p.x; g.z = p.z; g.b = b; g.it = true; g.v = 0; }; let t = 0, A = null, B = null;
    this.sira = [() => { if (!this.X) return false; this.gor = { ...this._x(1.1, 1.5), b: this.X.b + PI, v: 0 }; return true; }, dt => this._git(this._x(-3.3, 1.75), dt), dt => this._git(this._x(-4.4, 1.3), dt), dt => (this._don(this.X.b, dt), this._kapi(1)), dt => this._git(this._x(-ICTE - TUTMA, 0), dt, 1.8, this.X.b), dt => { t += dt / 1.6; it(t); return t >= 1; }];
    if (!hastane) this.sira.push(dt => { A ||= { ...S, t: 0 }; B ||= this._yani(); S.hal = 'yer'; const L = hypot(B.x - A.x, B.z - A.z); A.t = min(1, A.t + dt * 1.25 / max(0.4, L)); const u = yum(A.t); S.x = ara(A.x, B.x, u); S.z = ara(A.z, B.z, u); S.b = A.b + sar(B.b - A.b) * u; S.h = ara(YUKSEK, SEDYE_ALT, yum(A.t * 1.6 - 0.6)); const g = this.gor, p = kay(S.x, S.z, S.b, -TUTMA), y = hypot(p.x - g.x, p.z - g.z); g.geri += y; S.yol = (S.yol || 0) - y; g.x = p.x; g.z = p.z; g.b = S.b; if (A.t >= 1) this.hazir = true; return A.t >= 1; }, dt => { this.gor.it = false; return this._git(kay(this.c.x, this.c.z, this.c.b, -0.2, -KIY - 0.75), dt, 2.4); }, dt => this._git(kay(this.c.x, this.c.z, this.c.b, 1.35, -0.8), dt, 2.4), dt => this._git(kay(this.c.x, this.c.z, this.c.b, 0.92, -0.06), dt), dt => (this._don(yonu(this.gor, this.c), dt), false));
    else this.sira.push(() => { S.hal = 'yer'; this.gor.it = false; this.hazir = true; return true; }, dt => this._git(kay(S.x, S.z, S.b, -1.5, -0.85), dt), dt => this._esli(dt)); this.hazir = false;
  }
  /** Sedyenin yanında yürür, araca bindirilirken açık kapının dışında durur */
  _esli(dt) { const S = this.sed, q = S.hal === 'yer' && !(S.is && this.i0 === 3) ? kay(S.x, S.z, S.b, 0.35, this.i0 === 5 ? -0.8 : 0.8) : this._x(-4.3, 1.75), u = hypot(q.x - this.gor.x, q.z - this.gor.z); if (u > 0.18 || this.gor.v && u > 0.05) this._git(q, dt, min(2.2, 0.6 + u * 2.4)); else { this.gor.v = 0; this._don(S.hal === 'yer' ? S.b : this.X.b, dt); } return false; }

  // ---- işaret, düğme, yazı
  _tutYer() { const S = this.sed; return { ...kay(S.x, S.z, S.b, -TUTMA), r: 0.85, ad: 'Sedye', is: false }; }
  hedef(a) {
    const S = this.sed; if (a.tur === 'sedye') return { ...kay(this.c.x, this.c.z, this.c.b, -0.95, -0.1), r: 0.95, is: this.hazir }; if (S.hal === 'ic' && a.tur === 'yukle' && this.X) return { ...this._x(-INDIR - TUTMA, 0), r: 1.05 }; if (S.hal !== 'yer' && !S.is) return { ...(this.X ? this._x(-INDIR - TUTMA - 0.9, 0) : a), r: 0.95, ad: 'Sedye', is: false }; if (!S.tut && !S.is) return this._tutYer();
    return a.tur === 'yukle' ? { ...(this.X ? this._x(-INDIR - TUTMA, 0) : a), r: 1.05 } : { ...kay(this.k.x, this.k.z, this.k.kb, -2.2), r: 1.05 };
  }
  yazi(a) { const S = this.sed; if (a.tur === 'cagri') return `${this.v.haber}, yetiş`; if (a.tur === 'hastane') return `${this.g.hastane}: sarsmadan yetiş`; if (a.tur === 'sedye') return this.hazir ? 'Hastayı sedyeye al' : 'Hastanın yanına git, sedye geliyor'; if (a.tur === 'yukle') return S.tut || S.is ? '' : 'Sedyeyi arkasından tut'; if (a.tur === 'teslim') return S.hal !== 'yer' && !S.is ? 'Arkadaşın sedyeyi indiriyor' : S.tut || S.is ? 'Sedyeyi acil kapısına götür' : 'Sedyeyi arkasından tut'; return ''; }
  basla(a, i, y) {
    const S = this.sed; if (a.tur === 'sedye') { if (!this.hazir) return null; const q = kay(this.c.x, this.c.z, this.c.b, -0.88, -0.05); return { ...q, bas: yonu(q, kay(this.c.x, this.c.z, this.c.b, 0, -0.22)) }; }
    if (a.tur === 'yukle' && S.hal === 'ic' && this.X) { Object.assign(S, this._x(-INDIR, 0), { b: this.X.b, hal: 'yer', h: YUKSEK, f: 0 }); S.tut = true; } if (!S.tut) return null; S.tut = false; S.is = { x: S.x, z: S.z, b: S.b }; if (a.tur === 'yukle') { if (!this.d?.m || this.d.m.kHedef !== 1) this.d?.m?.hareket('kapi', 1); return { ...this._x(-INDIR - TUTMA, 0), bas: this.X.b }; } const q = kay(this.k.x, this.k.z, this.k.kb, -2.2); this.hem.git = true; this.o.soz('Hoş geldiniz. Hastayı biz alıyoruz, elinize sağlık.', 3.6); return { ...q, bas: this.k.kb };
  }
  elde(i, calisiyor) { const S = this.sed; return S.tut || S.is && !calisiyor ? { e: 'sedye', v: S.dolu ? 1 : 0 } : null; }
  poz(a, i, t) { if (a.tur === 'sedye') return ['isDestek', t]; if (a.tur === 'yukle') return t < 1.75 ? ['isItYuru', (this.iterM || 0) / YURU_M * YURU_SN % YURU_SN] : ['isItDur', t]; return ['isItDur', t]; }
  yap(a, i, t, u) {
    const S = this.sed; if (a.tur === 'sedye') { this.yatT = t; if (t > 0.3 && !this.dedi) { this.dedi = true; this.o.mesaj('“Yavaşça. Üç deyince kaldırıyoruz.”', 2.4); } return; } if (a.tur === 'teslim') { const A = S.is, h = kay(this.k.x, this.k.z, this.k.kb, TUTMA - 2.2), k = yum(t / 0.6); if (A) { S.x = ara(A.x, h.x, k); S.z = ara(A.z, h.z, k); S.b = A.b + sar(this.k.kb - A.b) * k; } return; } if (!this.X) return;
    this.sesler(t, [[0.5, 'kilit', 0.8], [1.3, 'kilit'], [2.2, 'vur', 0.7]]); const k = yum(t / 0.6), m = kir((t - 0.35) / 1.9), A = S.is, h = this._x(-INDIR, 0), b = this.X.b; if (k < 1 && m <= 0) { S.x = ara(A.x, h.x, k); S.z = ara(A.z, h.z, k); S.b = A.b + sar(b - A.b) * k; return; }
    const v = yum(m), il = ara(-INDIR, -ICTE, v), q = this._x(il, 0), y = kir((-il - 2.4) / 1.3); Object.assign(S, q, { b, h: ara(KATLI, YUKSEK, y), f: 1 - y }); const p = this._x(max(-INDIR - TUTMA, min(-3.55, il - TUTMA)), 0), Y = this.o.yaya(); if (Y) { this.iterM = (this.iterM || 0) + hypot(p.x - Y.x, p.z - Y.z); Y.x = p.x; Y.z = p.z; }
  }
  bitir(i) { const a = this.g.adim[i], S = this.sed; if (a.tur === 'sedye') { this.yatT = null; S.dolu = true; this.yukseliyor = true; } if (a.tur === 'yukle') { S.is = null; S.hal = 'ic'; S.f = 1; S.h = KATLI; this.o.soz(this.v.sag, 3.2); } if (a.tur === 'teslim') { S.gir = 0; this.d?.m?.hareket('kapi', 0); } }
  agHal() { const m = this.d?.m; return m?.kHedef ? 'kapi' : null; }
  puan() { return max(1, 5 - floor(this.sars / 2)); }

  // ---- her kare
  adim(dt, y, i) {
    super.adim(dt, y, i); const S = this.sed, d = this.d, m = d?.m, b = this.surus(), bin = !!this.o.binek(); if (i < 99 && m && !this.tepeT) { this.tepeT = true; this._tepe(); } if (m && !b) m.adim(dt);
    if (i === 4 && b) { const v = b.a?.u || 0, iv = (v - this.v0) / max(dt, 0.001); this.v0 = v; this.iv = (this.iv || 0) + (iv - (this.iv || 0)) * min(1, dt * 6); this.sT = (this.sT || 0) - dt; if (this.iv < -5 && this.sT <= 0) { this.sT = 4; this.sars++; this.o.mesaj('Yavaş fren yap, hasta sarsılıyor', 2); } if (b.surat > 1.5) { m?.hareket('kapi', 0); if (this.gor) { this.gor = null; this.sira = []; } } }
    if (this.sira.length && this.X && !(b && b.surat > 1) && this.sira[0](dt)) this.sira.shift();   // görevli sıradaki işini yapar
    if (S.gir >= 0) this._teslim(dt); if (i < 99) this._sedye(dt, y, i, bin); this._ciz(dt, i);
  }
  _sedye(dt, y, i, bin) {
    const S = this.sed; if (this.yukseliyor && S.hal === 'yer') { S.h = min(YUKSEK, S.h + dt * 0.42); if (S.h >= YUKSEK) this.yukseliyor = false; } if (this.hem.git) { const h = this.hem, q = kay(S.x, S.z, S.b, TUTMA - 0.2), dx = q.x - h.x, dz = q.z - h.z, u = hypot(dx, dz), a = min(u, dt * 1.3); h.v = u > 0.05 ? 1.3 : 0; if (u > 0.05) { h.x += dx / u * a; h.z += dz / u * a; } h.b += sar(S.b + PI - h.b) * min(1, dt * 6); h.tut = u < 0.08; }
    if (S.is && i === 5 && this.o.is?.d === 'bos') S.is = null; if (S.tut && (bin || !y)) S.tut = false; const el = (i === 3 || i === 5) && S.hal === 'yer' && !S.is; if (el && !S.tut && !bin && y && S.h > YUKSEK - 0.02) { const q = kay(S.x, S.z, S.b, -TUTMA); if (hypot(q.x - y.x, q.z - y.z) < 0.95) { S.tut = true; S.gel = { k: 1, x: S.x, z: S.z, b: S.b }; this.o.tik(); } }
    if (i === 5 && S.hal === 'yer' && this.X && hypot(S.x - this.X.x, S.z - this.X.z) > 8) this.d?.m?.hareket('kapi', 0);
  }
  /** Hemşire sedyeyi acilin içine çeker */
  _teslim(dt) { const S = this.sed, h = this.hem, a = 1.15 * dt; S.is = null; S.hal = 'yer'; S.gir += a; S.b += sar(this.k.kb - S.b) * min(1, dt * 5); const q = kay(S.x, S.z, this.k.kb, a); S.x = q.x; S.z = q.z; S.yol = (S.yol || 0) + a; const p = kay(S.x, S.z, S.b, TUTMA - 0.2); h.x = p.x; h.z = p.z; h.b = S.b + PI; h.v = 0; h.geri = (h.geri || 0) + a; h.tut = true; if (S.gir > 5.2) { S.gir = -1; S.hal = 'yok'; this.hem.yok = true; } }
  _ciz(dt, i) {
    const S = this.sed, m = this.d?.m, L = this.kisiler, z = this.o.zemin, icte = S.hal === 'ic'; L.length = 0; let gorunur = S.hal !== 'yok', x = S.x, zz = S.z, y = 0, bas = S.b, h = S.h, egim = 0; if (S.hal === 'ic' || S.hal === 'cik' || S.is && i === 3) { if (!m) gorunur = false; else { m.grup.updateMatrixWorld(true); if (icte) { const p = m.yer(0, KATLI, ICTE, V3); x = p.x; zz = p.z; y = p.y - KATLI; h = KATLI; bas = this.X.b; gorunur = m.kapi > 0.01; } else { const k = this.X, il = (x - k.x) * sin(k.b) - (zz - k.z) * cos(k.b), p = m.yer(0, 0, -il, V3); y = ara(z(x, zz), p.y, kir((3.9 + il) / 1.2)); } } } else y = z(x, zz);
    const kut = this.kutuS; if (S.hal === 'yer' && !S.tut && !S.is && !(S.gir >= 0)) { if (!kut) { this.kutu(x, zz, 0.32, 0.98, bas, 1); this.kutuS = this.kutular.at(-1); this.kutuS.X = x; } else if (hypot(kut.x - x, kut.z - zz) > 0.05) { const t = PI - bas; Object.assign(kut, { x, z: zz, cs: cos(t), sn: sin(t), y0: y - 0.3, h: y + 1 }); } } else if (kut) { this.kutular.splice(this.kutular.indexOf(kut), 1); this.kutuS = null; }
    this.S.grup.visible = gorunur; if (gorunur) { this.S.yol = S.yol || 0; this.S.ortu.visible = S.dolu && this.yatT == null; this.S.koy(x, y, zz, bas, h, S.f, egim); }
    // hasta: bankta oturur, sedyeye alınır, sonra sedyeyle gider
    const C = this.c, v = this.v, T = this.t; if (!S.dolu) { const t = this.yatT || 0, q = yatisYer(t), s = ara(0.26, -0.1, q.kalk), sB = ara(s, -KIY + 0.14 * (1 - q.yat), q.uzan), p = kay(C.x, C.z, C.b, 0, sB), bs = C.b - PI / 2 + PI * q.don + PI / 2 * q.yat; L.push({ no: 'h', x: p.x, y: z(p.x, p.z) + 0.03 * (1 - q.kalk), z: p.z, bas: this.yatT ? bs : C.b - PI / 2, surat: 0, ad: this.yatT ? 'isYatis' : 'isOtur', faz: this.yatT || T % 4, gorunum: v.h }); }
    else if (gorunur) L.push({ no: 'h', ...yatan(x, y, zz, bas, h, T), gorunum: v.h });
    if (i < 99 && i <= 4) { const q = kay(C.x, C.z, C.b, 1.75, 0.12), Y = this.o.yaya(), X = this.X, u = X ? hypot(X.x - C.x, X.z - C.z) : 99; if (Y && hypot(q.x - Y.x, q.z - Y.z) < 160) L.push({ no: 'y', x: q.x, y: z(q.x, q.z), z: q.z, bas: i < 2 && X && u < 90 ? yonu(q, X) : i < 3 ? yonu(q, C) : S.hal === 'yer' ? yonu(q, S) : X ? yonu(q, X) : C.b, surat: 0, ad: i === 1 && u < 70 ? 'selam' : i === 2 ? 'konus' : null, gorunum: v.y }); }
    const G = this.gor, geri = n => { const f = -(n || 0) / YURU_M * YURU_SN % YURU_SN; return f < 0 ? f + YURU_SN : f; }; if (G) L.push({ no: 'g', x: G.x, y: z(G.x, G.z), z: G.z, bas: G.b, surat: G.it ? 0 : G.v, ad: this.yatT && G.v < 0.1 ? 'isDestek' : G.it ? 'isItYuru' : null, faz: this.yatT && G.v < 0.1 ? this.yatT : geri(G.geri), gorunum: GOREVLI });
    const H = this.hem; if ((i >= 4 || i === 99) && !H.yok) L.push({ no: 'n', x: H.x, y: z(H.x, H.z), z: H.z, bas: H.b, surat: H.tut ? 0 : H.v, ad: H.tut ? S.gir >= 0 ? 'isItYuru' : 'isItDur' : null, faz: S.gir >= 0 ? geri(H.geri) : T % 3, gorunum: HEMSIRE });
  }
  /** Tutulan sedye itenin önünde gider; ilk tutuşta yerinden kayarak eline gelir */
  ciz(y, E, ben, zaman, kam, dt = 0.016) { const S = this.sed; if (!S.tut || !ben?.P) return; const P = ben.P, q = kay(P.x, P.z, P.bas, TUTMA); let b = P.bas; if (S.gel) { const G = S.gel; G.k -= dt * 2.6; if (G.k <= 0) S.gel = null; else { const k = yum(1 - G.k); q.x = ara(G.x, q.x, k); q.z = ara(G.z, q.z, k); b = G.b + sar(b - G.b) * k; } } const u = hypot(q.x - S.x, q.z - S.z), v = min(3, u / max(dt, 0.004)); this.o.sesi?.suren('teker', v > 0.15 ? 0.15 + v * 0.2 : 0, 0.95 + v * 0.15); S.x = q.x; S.z = q.z; S.b = b; S.yol = (S.yol || 0) + min(0.4, u); this._ciz(0, this.i0); }
  aracHedef(a) { return super.aracHedef(a); }
  boz() { super.boz(); this.S.temizle(); this.bank.geometry.dispose(); }
}
