// Otobüs duraklarının sokaktaki hâli: yazılı direk ve kaldırım genişse camlı bekleme yeri. Yalnız yakındaki on durak çizilir; yerleri otobus-durak.js'tedir.
// ÖLÇÜLÜ: durağın yeri ve adı, duran hatlar. TAHMİN: direğin ve bekleme yerinin biçimi (tramvay duraklarıyla aynı renkler); belediye arması konmadı.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { Yapi, mal } from './is-orgu.js';
const ADET = 10, UZAK = 300, DIREK = 2.75, { hypot, min, max, abs } = Math, W = 3.3, D = 1.25, TAVAN = 2.45; let ORTAK = null;
/** Modelin ekseni: x sağ (yoldan kaldırıma), -z gidiş yönü; sıfır noktası yolun kenarı */
function parca() {
  if (ORTAK) return ORTAK; const d = new Yapi(); d.renk('#34383c').boru([0.5, 0, 0], [0.5, DIREK, 0], 0.035, 10).renk('#55595c').silindir(0.09, 0.07, 0.05, 12, 0.5, 0, 0).renk('#23384f').kutu(0.62, 0.9, 0.035, 0.84, DIREK - 0.5, 0, { pah: 0.01 });
  const k = new Yapi(), c = new Yapi(), x0 = 0.95, x1 = x0 + D; k.renk('#34383c'); for (const s of [-1, 1]) { k.kutu(0.07, TAVAN, 0.07, x1 - 0.04, TAVAN / 2, s * (W / 2 - 0.05)); k.kutu(0.05, 0.06, W, x1 - 0.04, s > 0 ? TAVAN - 0.06 : 0.16, 0); } k.kutu(0.05, TAVAN, 0.05, x1 - 0.04, TAVAN / 2, 0).kutu(D + 0.35, 0.07, W + 0.3, x0 + D / 2 - 0.12, TAVAN + 0.035, 0, { pah: 0.02 }).renk('#8b9195').kutu(D + 0.25, 0.02, W + 0.2, x0 + D / 2 - 0.12, TAVAN + 0.08, 0); for (const s of [-1, 1]) k.renk('#34383c').kutu(D - 0.15, 0.05, 0.05, x0 + D / 2, TAVAN - 0.05, s * (W / 2 - 0.05));
  k.renk('#6b4a33'); for (const q of [-0.1, 0.08]) k.kutu(0.13, 0.045, W - 0.9, x1 - 0.36 + q, 0.46, 0, { pah: 0.008 }); k.renk('#34383c'); for (const s of [-1, 0, 1]) k.kutu(0.3, 0.44, 0.05, x1 - 0.36, 0.22, s * (W / 2 - 0.75)); k.renk('#77756f').kutu(D + 0.1, 0.03, W + 0.05, x0 + D / 2, 0.005, 0);
  c.renk('#b9cdd0').kutu(0.012, TAVAN - 0.34, W - 0.18, x1 - 0.04, TAVAN / 2 + 0.06, 0); c.kutu(0.75, TAVAN - 0.5, 0.012, x1 - 0.46, TAVAN / 2 + 0.06, W / 2 - 0.05);
  const cam = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }); return ORTAK = { direk: d.geo(), kabin: k.geo(), camGeo: c.geo(), cam };
}
function yazi(d) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 464; const g = c.getContext('2d'), F = b => `700 ${b}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; g.fillStyle = '#1d3a57'; g.fillRect(0, 0, 320, 464); g.fillStyle = '#eef0ee'; g.fillRect(0, 176, 320, 288); g.textBaseline = 'middle'; g.textAlign = 'center';
  // otobüs simgesi
  g.fillStyle = '#eef0ee'; g.beginPath(); g.roundRect(98, 26, 124, 118, 16); g.fill(); g.fillStyle = '#1d3a57'; g.beginPath(); g.roundRect(111, 54, 98, 44, 6); g.fill(); g.fillRect(132, 36, 56, 8); for (const x of [124, 196]) { g.beginPath(); g.arc(x, 120, 8, 0, 7); g.fill(); } g.fillStyle = '#eef0ee'; g.fillRect(110, 140, 24, 18); g.fillRect(186, 140, 24, 18);
  const S = d.ad.split(' '), l = ['']; g.font = F(50); for (const k of S) { const y = (l.at(-1) + ' ' + k).trim(); if (g.measureText(y).width > 292 && l.at(-1)) l.push(k); else l[l.length - 1] = y; } const n = min(3, l.length), b = n > 2 ? 40 : 50; g.fillStyle = '#16212c'; l.slice(0, 3).forEach((m, i) => { g.font = F(b); const w = g.measureText(m).width, k = min(1, 292 / w); g.save(); g.translate(160, 236 + (i - (n - 1) / 2) * b); g.scale(k, 1); g.fillText(m, 0, 0); g.restore(); });
  const H = [...d.hat].sort((a, b) => a.h.no - b.h.no), en = min(76, 300 / H.length); H.forEach((q, i) => { const x = 160 + (i - (H.length - 1) / 2) * en; g.fillStyle = '#a01a1c'; g.beginPath(); g.roundRect(x - en / 2 + 4, 352, en - 8, 74, 8); g.fill(); g.fillStyle = '#fff'; g.font = F(min(56, en * 0.8)); g.fillText(q.h.no, x, 391); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class DurakSahne {
  /** o: { sahne, isle, yaya, zemin(x, z), liste: duraklar } */
  constructor(o) { this.o = o; this.t = 0; this.yuva = []; this.bos = []; this.kare = new Map(); this.soz = null; this.grup = new THREE.Group(); this.grup.name = 'otobus-durak'; o.sahne.add(this.grup); parca(); }
  _yuva() {
    const G = parca(), g = new THREE.Group(), ek = (geo, m, golge) => { const n = new THREE.Mesh(geo, m); n.castShadow = golge; n.receiveShadow = true; g.add(n); return n; }; const levha = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0 }), y = { g, d: null, direk: ek(G.direk, mal('parlak'), true), kabin: ek(G.kabin, mal('parlak'), true), cam: ek(G.camGeo, G.cam, false), levha, on: [1, -1].map(s => { const n = ek(new THREE.PlaneGeometry(0.58, 0.84), levha, false); n.position.set(0.84, DIREK - 0.5, s * 0.02); n.rotation.y = s > 0 ? 0 : Math.PI; return n; }) };
    this.o.isle?.(g); this.grup.add(g); this.yuva.push(y); return y;
  }
  /** Yer bir kez ölçülür: direk kaldırımda boş yere, bekleme yeri sığıyorsa */
  _olc(d) {
    if (d.olcu) return d.olcu; const Y = this.o.yaya, Z = this.o.zemin, al = (sag, geri) => [d.x - d.dz * (d.kenar + sag) - d.dx * geri, d.z + d.dx * (d.kenar + sag) - d.dz * geri]; let geri = 0, direk = false; for (const g of [-3.1, -2.6, -3.6, 3.2, 4.4, -7, 6.5]) { const [x, z] = al(0.6, g); if (!Y._dolu(x, z, 0.25)) { geri = g; direk = true; break; } } const p = al(0, geri), y = Z(...al(0.5, geri)); let yer = null;
    for (const g of [-0.2, 0.9, 2.6, 4.6]) { if (abs(g - geri) < W / 2 + 0.45) continue; const ic = [0.9, 1.6, 2.3].flatMap(s => [-W / 2, 0, W / 2].map(q => al(s, g + q))), H = ic.map(q => Z(...q)); if (max(...H) - min(...H) < 0.28 && ic.every(q => !Y._dolu(q[0], q[1], 0.3)) && !this.o.yol?.(...al(1.6, g))) { yer = { g, y: min(...H) + 0.02 }; break; } }
    return d.olcu = { geri, p, y, yer, direk };
  }
  _koy(v, d) {
    const q = this._olc(d); v.d = d; v.g.position.set(q.p[0], q.y, q.p[1]); v.g.rotation.y = -d.b; const k = q.yer; for (const n of [v.direk, ...v.on]) n.visible = q.direk; for (const n of [v.kabin, v.cam]) { n.visible = !!k; if (k) n.position.set(0, k.y - q.y, k.g - q.geri); } v.levha.map?.dispose(); v.levha.map = v.levha.emissiveMap = yazi(d); v.levha.needsUpdate = true; v.g.visible = true; v.g.updateMatrixWorld(true);
    const s = -Math.sin(Math.PI - d.b), c = Math.cos(Math.PI - d.b), nokta = (sag, geri) => [d.x - d.dz * (d.kenar + sag) - d.dx * geri, d.z + d.dx * (d.kenar + sag) - d.dz * geri], kutu = (sag, geri, a, b, y0, h) => { const [x, z] = nokta(sag, geri); return { x, z, a, b, y0, h: y0 + h, cs: c, sn: -s }; }; v.kutu = q.direk ? [kutu(0.5, q.geri, 0.07, 0.07, q.y - 0.3, 3)] : []; if (k) v.kutu.push(kutu(0.95 + D - 0.04, k.g, 0.05, W / 2, k.y - 0.3, 2.8), kutu(0.95 + D - 0.36, k.g, 0.16, W / 2 - 0.45, k.y - 0.3, 0.78), kutu(0.95 + D - 0.46, k.g + W / 2 - 0.05, 0.38, 0.04, k.y - 0.3, 2.8));
  }
  /** Yarım saniyede bir en yakın duraklar yuvalara yerleşir; karede en çok bir durak kurulur */
  guncelle(kam, dt) {
    for (const v of this.yuva) v.levha.emissiveIntensity = 0.3 * evren[3]; if (this.sira?.length) { const d = this.sira.shift(); if (this.yuva.some(v => v.d === d)) return; const v = this.yuva.find(v => !v.d) || (this.yuva.length < ADET ? this._yuva() : null); if (v) this._koy(v, d); return; } if ((this.t -= dt) > 0) return; this.t = 0.5;
    const l = this.o.liste.map(d => [hypot(d.x - kam.x, d.z - kam.z), d]).filter(q => q[0] < UZAK).sort((a, b) => a[0] - b[0]).slice(0, ADET).map(q => q[1]); for (const v of this.yuva) if (v.d && !l.includes(v.d)) { v.d = null; v.kutu = null; v.g.visible = false; } this.sira = l.filter(d => !this.yuva.some(v => v.d === d));
  }
  kutular(x, z) { const l = this.bos; l.length = 0; for (const v of this.yuva) if (v.kutu && abs(v.d.x - x) < 14 && abs(v.d.z - z) < 14) l.push(...v.kutu); return l; }
}
