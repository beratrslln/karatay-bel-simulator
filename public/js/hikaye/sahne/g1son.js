// 1. görevin kapanışı, 34 saniye: kamyon susar, çay gelir. Kamera yükselir; defterdeki işaretler bu kez caddenin kendisine çizilir.
import * as THREE from 'three'; import { araciKoy, sik } from '../yonetmen.js'; import { Buhar } from '../buhar.js'; import { rota, DUR, KAP, tur } from '../gorev/g1.js'; const SON = DUR.at(-1);

const V = new THREE.Vector3(), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
const yolda = (s, yan = 0) => { const y = rota.yol(s); return { x: y.x + Math.cos(y.bas) * yan, z: y.z + Math.sin(y.bas) * yan, bas: y.bas }; };
const OTUR = yolda(SON - 6.3, 4.75), YON = OTUR.bas - Math.PI / 2;           // kaldırımın kenarı, kamyonun hemen arkası; yüzü caddeye dönük
/** Oturana göre yer: ön (caddeye doğru), sağ, yukarı */
export const goz = (on, sag, y) => [OTUR.x + Math.sin(YON) * on + Math.cos(YON) * sag, y, OTUR.z - Math.cos(YON) * on + Math.sin(YON) * sag];
const ISARET = KAP.filter(k => tur(k) !== 'dolu').sort((a, b) => b.no - a.no).map((k, i, l) => ({ ...k, s: DUR[k.durak] - (k.durak === DUR.length - 1 ? 34 : 0) - (l[i - 1]?.durak === k.durak ? 23 : 0) }));    // yakından uzağa çizilir; aynı duraktakiler cadde boyunca aralıklı

/** Tebeşirle çizilmiş gibi duran işaret: çarpı boş, dolu nokta taşan. ciz(p) 0…1 */
class Isaret {
  constructor(d, k) {
    const c = this.c = document.createElement('canvas'); c.width = c.height = 512; this.g = c.getContext('2d'); this.bos = tur(k) === 'bos'; this.p = -1; this.tohum = k.no * 31 + 7; this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8; this.t.userData.canli = true;
    const B = 30, N = 24, g = new THREE.PlaneGeometry(B, B, N, N), y = rota.yol(k.s), a = g.attributes.position, cs = Math.cos(y.bas + Math.PI), sn = Math.sin(y.bas + Math.PI), mx = y.x - Math.cos(y.bas) * 1.2, mz = y.z - Math.sin(y.bas) * 1.2; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * -1, w = a.getY(i), x = u * -cs + w * sn, z = u * -sn - w * cs; a.setXYZ(i, x, d.zemin(mx + x, mz + z) - d.zemin(mx, mz) + 0.16, z); } g.computeBoundingSphere();
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, fog: true })); this.m.position.set(mx, d.zemin(mx, mz), mz); this.m.renderOrder = 6; this.m.name = 'isaret'; this.m.visible = false;
  }
  ciz(p) {
    if (p === this.p) return; this.p = p; this.m.visible = p > 0; const g = this.g; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 256, 256); let h = this.tohum; const r = () => (h = (h * 16807 + 11) % 2147483647) / 2147483647; g.fillStyle = '#efe9da';
    const cizgi = (x0, y0, x1, y1, p) => { const n = Math.round(2400 * p); for (let i = 0; i < 2400; i++) { const u = i / 2400, e = (r() + r() + r() - 1.5) * 9, f = (r() - 0.5) * 3, s = 0.5 + r() * 1.1, a = 0.3 + r() * 0.65; if (i >= n) continue; const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, b = Math.sin(u * 7 + this.tohum) * 1.8 + e; g.globalAlpha = a; g.fillRect(x0 + (x1 - x0) * u + nx * b + f, y0 + (y1 - y0) * u + ny * b + f, s, s); } };
    if (this.bos) { cizgi(62, 58, 196, 200, sik(p * 2)); cizgi(198, 62, 58, 196, sik(p * 2 - 1)); } else { const n = Math.round(9000 * p); for (let i = 0; i < 9000; i++) { const a = i * 0.0235, R = Math.abs(62 * Math.sqrt(i / 9000) + (r() - 0.5) * 9), s = 0.5 + r() * 1.2, al = 0.3 + r() * 0.65; if (i >= n) continue; g.globalAlpha = al; g.fillRect(128 + Math.cos(a) * R, 128 + Math.sin(a) * R, s, s); } } g.globalAlpha = 1; this.t.needsUpdate = true;
  }
  boz() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.t.dispose(); }
}

// 3. çekim: oturanın omzundan caddenin üstüne yükselir, geri açılır; batıya, gelinen yola bakar
const DOG = (b => ({ x: Math.sin(b), z: -Math.cos(b) }))(rota.yol(SON - 20).bas), SURE3 = 19, kam3 = (() => { const l = []; for (let t = 0; t <= SURE3 + 1e-6; t += 0.5) { const w = yum(0.6, 16.5, t), q = yolda(SON - 3.4, kar(6.1, -1, yum(0.5, 9, t))), geri = 92 * w, h = yolda(kar(SON - 11, SON - 122, yum(0.4, 12, t)), kar(3.4, -1, yum(0, 7, t))); l.push([t, q.x + DOG.x * geri, 1.05 + 76 * Math.pow(w, 1.5), q.z + DOG.z * geri, h.x, kar(0.75, 0.5, w), h.z, kar(30, 28, w)]); } return l; })();

export default {
  ad: 'g1son', muzik: false,
  async kur(d) { const v = d.v, h = d.hik; await h.hazirla(1); v.kamyon = h.arac('cop'); v.isci = h.isci; v.isci.grup.visible = true; v.isci.elHedef('sag', null).elHedef('sol', null); v.isaret = ISARET.map(k => { const i = new Isaret(d, k); d.ekle(i.m); return i; }); v.son = -1; const k = v.kamyon; araciKoy(d, k, rota, SON, {}); k.isik({ park: 1, far: 0, tepe: 0, calisma: 0, fren: 0 }); d.farBirak(); k.sus = true; h.muzik?.guc(0); },
  topla(d) { if (d.v.kamyon) d.v.kamyon.sus = false; for (const i of d.v.isaret || []) i.boz(); d.v.buhar?.boz(); d.v.buhar = null; d.farBirak(); },
  cekim: [
    { sure: 8, zemin: true, yakin: 0.04, el: 0.3, kam: [[0, ...goz(1.55, 1.25, 0.62), ...goz(0.1, -0.1, 0.62), 34], [8, ...goz(1.35, 1.4, 0.7), ...goz(0.12, -0.05, 0.64), 38]],
      gir(d) { const i = d.v.isci; i.durus('cay', { gecis: 0 }); i.git(OTUR.x, d.zemin(OTUR.x, OTUR.z), OTUR.z, YON); d.v.buhar = new Buhar(); d.ekle(d.v.buhar.ag); }, her(d, t, dt) { const i = d.v.isci; i.adim(dt); d.isciGor(i); d.v.buhar.koy(i.kemik('bardak').getWorldPosition(V).setY(V.y + 0.05), dt); }, cik(d) { d.v.buhar.boz(); d.v.buhar = null; } },
    { sure: 7, zemin: true, yakin: 0.04, el: 0.25, kam: [[0, ...goz(0.3, -0.78, 1.16), ...goz(0.26, 0.02, 0.56), 42], [7, ...goz(0.38, -0.68, 1.1), ...goz(0.26, 0.02, 0.56), 52]],
      gir(d) { const i = d.v.isci; i.durus('defter', { gecis: 0 }); }, her(d, t, dt) { d.v.isci.adim(dt); d.isciGor(d.v.isci); } },
    { sure: SURE3, zemin: true, bag: true, kam: kam3, her(d, t, dt) {
      const i = d.v.isci; i.adim(dt); d.isciGor(i); d.v.isaret.forEach((q, n) => { const b = 6.4 + n * 1.25, p = sik((t - b) / 0.75); if (p > 0 && d.v.son < n) { d.v.son = n; d.hik.ses1(q.bos ? 'kalem-cizgi' : 'kalem-nokta', { g: 1.6 }); } q.ciz(p); });
    } }
  ],
  yazi: [[1.2, 4.2, 'Çayın soğumasın Acemi. Ne yazıyon oraya?', 'Cemal Usta'], [5.0, 7.4, 'Hiç. Sokağı.', 'Acemi'], [9, 12.6, 'Boşsa boş. Biz listeye bakarız kuzum.', 'Cemal Usta'], [21.4, 25.4, 'Kamyon bile arkasındaki boşluğu biliyor.'], [28, 31.6, 'Biz bilmiyoruz. Listeyi kim yazdı?']],
  iz: { perde: [[0, 0], [32, 0], [34, 1]], serit: [[0, 0], [1.2, 1], [34, 1]], saat: [[0, 6.95], [15, 7.05], [34, 7.6]], poz: [[0, 1.5], [8, 1.5], [8.001, 3], [15, 3], [15.001, 1.5], [20, 1.12], [34, 1.12]], bulut: [[0, 0.5], [15, 0.5], [21, 0.1], [34, 0.1]], sokak: [[0, 0.02], [15, 0.1], [34, 0.5]], akis: [[0, 1], [34, 1]] }
};
