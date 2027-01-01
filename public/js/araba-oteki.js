// Aynı odadaki öteki oyuncuların arabaları. Yer ve duruş oda-ag.js oku() çıktısından gelir; ağ ve doku araba-model.js içinde ortaktır.
// Sürücü çizilmez: oyundaki pilotun oturan duruşu yoktur, camlar koyudur. İş araçları (biçim 2-7) is-arac.js'ten gelir; sahibi inmişse is-oyun.js duran'a yazar, burada çizilir.
import * as THREE from 'three'; import { arabaModeli } from './araba-model.js';
export const EN_COK = 7, GORUNUR = 1500; const TUR = ['prius', 'spor'], tipi = b => b.b === 1 ? 1 : b.b >= 2 && b.b <= 7 ? b.b : 0, isModeli = (b, o) => import('./is-arac.js').then(m => m.isModeli(b, o)), DURAN = 1000, sinir = (v, a, b) => Math.min(b, Math.max(a, v)), sayi = (v, y = 0) => Number.isFinite(v) ? v : y, IKI = Math.PI * 2, Z1 = new THREE.Vector3(0, 0, 1), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), BEYAZ = [200, 200, 205];

const UZ = new Float64Array(64);
/** Araba süren oyunculardan kameraya en yakın `en` tanesi. sonuc dizisi yeniden kullanılır */
export function arabalilar(liste, kam, sonuc = [], en = EN_COK) {
  sonuc.length = 0; for (const o of liste) { const y = o?.yaya; if (y?.binek?.tur !== 'araba' || !Number.isFinite(y.x + y.y + y.z + y.bas)) continue; const u = (y.x - kam.x) ** 2 + (y.y - kam.y) ** 2 + (y.z - kam.z) ** 2; if (u > GORUNUR * GORUNUR) continue; let i = sonuc.length; if (i === en) { if (u >= UZ[i - 1]) continue; i--; } while (i > 0 && UZ[i - 1] > u) { UZ[i] = UZ[i - 1]; sonuc[i] = sonuc[i - 1]; i--; } UZ[i] = u; sonuc[i] = o; } return sonuc;
}

let leke = null;
/** Arabanın altındaki yumuşak koyuluk: gölge haritası düşmese de araba yere basar */
function lekeKur(o) { if (!leke) { const n = 64, d = new Uint8Array(n * n * 4), y = t => sinir((1 - Math.abs(t)) / 0.42, 0, 1); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = y(i / (n - 1) * 2 - 1) * y(j / (n - 1) * 2 - 1); d[(j * n + i) * 4 + 3] = 205 * a * a * (3 - 2 * a); } const t = new THREE.DataTexture(d, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; leke = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); leke.name = 'araba-leke'; } const m = new THREE.Mesh(new THREE.PlaneGeometry(o.en * 1.32, o.boy * 1.14).rotateX(-Math.PI / 2), leke); m.position.y = 0.04; m.renderOrder = 6; return m; }

class Yuva {
  constructor(tip, m) { this.tip = tip; this.m = m; this.no = -1; this.gor = 0; this.r1 = [-1, 0, 0]; this.r2 = [-1, 0, 0]; this.isik = { far: false, fren: false, geri: false, sinyal: 0 }; this.leke = lekeKur(m.olcu); m.grup.add(this.leke); m.grup.visible = false; const o = m.olcu; this.engel = { no: 0, x: 0, y: 0, z: 0, aci: 0, egim: 0, L: o.boy, W: o.en / 2, H: o.yukseklik, v: 0, vx: 0, vz: 0, ard: { 2: 4, 4: 3, 7: 5 }[tip] || 0 /* is-kural.js ARAC ard */ }; }
  al(no) { this.no = no; this.gor = 0; for (const t of this.m.tekerler) t.rotation.set(0, 0, 0); }
  kur(o, dt) {
    const y = o.yaya, b = y.binek, m = this.m, g = m.grup, bekler = !!o.bekliyor, hiz = bekler ? 0 : sayi(b.hiz), dir = sinir(sayi(b.direksiyon), -0.75, 0.75); g.position.set(y.x, y.y, y.z); g.quaternion.setFromEuler(E.set(sinir(sayi(b.egim), -0.7, 0.7), -y.bas, 0)); const yat = sinir(sayi(b.yatis), -0.7, 0.7); if (yat) g.quaternion.multiply(Q.setFromAxisAngle(Z1, yat));
    const don = hiz * dt / m.olcu.yaricap; if (m.teker) { const D = this.don ||= [0, 0, 0, 0]; for (let i = 0; i < 4; i++) D[i] += don; m.teker(D, dir); m.adim?.(dt); } else for (let i = 0; i < 4; i++) { const r = m.tekerler[i].rotation; if (i < 2) r.y = -dir; if (!(b.el && i > 1)) r.x = (r.x - don) % IKI; } if (!m.teker) m.direksiyon.rotation.z = -dir * 9;
    const c1 = b.r1 || BEYAZ, c2 = b.r2 || c1, a = this.r1, k = this.r2; if (a[0] !== c1[0] || a[1] !== c1[1] || a[2] !== c1[2] || k[0] !== c2[0] || k[1] !== c2[1] || k[2] !== c2[2]) { for (let i = 0; i < 3; i++) { a[i] = c1[i]; k[i] = c2[i]; } m.boya(a, k); }
    const I = this.isik; I.far = !!b.far; I.fren = !!b.fren || !!b.el; I.geri = !!b.geri; m.isik(I); this.gor += ((bekler ? 0.45 : 1) - this.gor) * Math.min(1, dt * 6); m.soluk(this.gor > 0.985 ? 1 : this.gor); g.visible = true;
    const e = this.engel; e.no = o.no; e.x = y.x; e.y = y.y; e.z = y.z; e.aci = Math.PI - y.bas; e.egim = sayi(b.egim); e.v = Math.abs(hiz); e.vx = Math.sin(y.bas) * hiz; e.vz = -Math.cos(y.bas) * hiz;
  }
  birak() { this.no = -1; this.m.grup.visible = false; this.isik.far = this.isik.fren = this.isik.geri = false; this.m.isik(this.isik); }
}

export class OtekiArabalar {
  /** sahne: arabaların ekleneceği yer. isle(nesne): dokuları sıkıştıran, saydamları işaretleyen işlev. cizer, kam, g verilirse gölgelendirici önceden derlenir */
  constructor({ sahne, isle = () => {}, cizer = null, kam = null, g = null, kur = arabaModeli }) { this.sahne = sahne; this.o = { isle, cizer, kam, sahne, g }; this.kurucu = kur; this.yuvalar = []; this.olan = new Map(); this.secim = []; this.engeller = []; this.uretilen = [null, null]; this.bitti = false; this.duran = new Map(); this.durDepo = new Map(); }
  _uret(tip) { return this.uretilen[tip] ||= (tip > 1 ? isModeli(tip, this.o) : this.kurucu(TUR[tip], this.o)).then(m => { this.uretilen[tip] = null; if (this.bitti) { m.temizle?.(); return; } const y = new Yuva(tip, m); this.o.isle(y.leke); this.sahne.add(m.grup); this.yuvalar.push(y); }).catch(h => { console.warn('öteki araba:', h); this.uretilen[tip] = null; this.bekle = performance.now() + 8000; }); }
  /** Odaya girince çağrılır: iki arabanın dosyası da yüklenir, ilk karşılaşmada beklenmez */
  async hazirla() { for (const t of [0, 1]) if (!this.yuvalar.some(y => y.tip === t)) await this._uret(t); }
  /** liste: oda-ag.js oku(). engeller: çizilen arabalar { no, x, y, z, aci, egim, L, W, H, v, vx, vz }; trafik ve sürülen araba bunlara çarpar */
  guncelle(liste, kam, dt) {
    if (this.duran.size) liste = this._duranli(liste);
    const s = arabalilar(liste, kam.position, this.secim), M = this.olan, E2 = this.engeller; E2.length = 0; for (const [no, y] of M) { let var1 = false; for (const o of s) if (o.no === no) { var1 = tipi(o.yaya.binek) === y.tip; break; } if (!var1) { y.birak(); M.delete(no); } }
    let sirada = 0; for (const o of s) { const tip = tipi(o.yaya.binek); let y = M.get(o.no); if (!y) { for (const q of this.yuvalar) if (q.no < 0 && q.tip === tip) { y = q; break; } if (!y) { if (!(performance.now() < this.bekle)) this._uret(tip); continue; } y.al(o.no); M.set(o.no, y); } y.kur(o, dt); y.m.model?.kalabalik(sirada++ > 1); E2.push(y.engel); }
    for (let i = this.yuvalar.length - 1; i >= 0; i--) { const y = this.yuvalar[i]; if (y.tip < 2) continue; y.bos = y.no < 0 ? (y.bos || 0) + dt : 0; if (y.bos > 20) { y.m.temizle?.(); y.leke.geometry.dispose(); this.yuvalar.splice(i, 1); } }   // iş aracı ağırdır: iş bitince bellekten gider
  }
  /** Sahibi inmiş iş araçları listeye duran araba gibi eklenir (no: 1000 + oyuncu) */
  _duranli(liste) { const l = [...liste]; for (const [no, d] of this.duran) { const s = liste.find(o => o.no === no); if (!s?.yaya || s.yaya.binek?.tur === 'araba') continue; let q = this.durDepo.get(no); if (!q) this.durDepo.set(no, q = { no: DURAN + no, bekliyor: false, yaya: { x: 0, y: 0, z: 0, bas: 0, binek: { tur: 'araba', b: 0, hiz: 0, direksiyon: 0, el: true } } }); Object.assign(q.yaya, { x: d.x, y: d.y, z: d.z, bas: d.bas }); q.yaya.binek.b = d.b; q.bekliyor = !!s.bekliyor; l.push(q); } return l; }
  temizle() { this.bitti = true; for (const y of this.yuvalar) { y.m.temizle?.(); y.leke.geometry.dispose(); } this.yuvalar.length = this.engeller.length = 0; this.olan.clear(); }
}
