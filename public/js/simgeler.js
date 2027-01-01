// Simge yapıların şehre yerleştirilmesi: yükleme, uzaklığa göre ayrıntı, çarpışma ve gece lambaları.
import * as THREE from 'three';
import { xz } from './cografya.js'; import { YAPILAR } from './yapi-liste.js'; import { isikEkle } from './isiklar.js'; import { yapiKur } from './ortak.js'; import { goz, golgeMi } from './eleme.js'; import { agacEkle } from './agac.js'; import { KumeAg } from './eleme.js'; import { kaydir } from './kume.js'; import { YapiIsik, sinirBul } from './yapi-isik.js'; import { YapiAglari } from './yapi-ag.js'; import { evren } from './atmosfer.js';
const BIRIM = new THREE.Matrix4();
/** Yapının ağları kümeli ağa çevrilir: görüş dışında, bir binanın arkasında ya da göze ters kalan parçaları çizilmez */
function kumeleriKur(g, y) {
  const l = [], sade = o => { for (let u = o; u !== g; u = u.parent) { if (u.matrixAutoUpdate) u.updateMatrix(); if (!u.matrix.equals(BIRIM)) return false; } return !Object.hasOwn(o, 'onBeforeRender'); }; g.traverse(o => { if (o.isMesh && o.geometry.userData.kume && !o.material.transparent && sade(o)) l.push(o); });   // döndürülmüş, saydam (three.js iki geçişte çizer) ya da kendi çizim işi olan parça olduğu gibi kalır
  for (const o of l) { const a = new KumeAg(o.geometry, o.material, kaydir(o.geometry.userData.kume, y.x, y.y, y.z)); a.name = o.name; a.castShadow = o.castShadow; a.receiveShadow = o.receiveShadow; a.renderOrder = o.renderOrder; a.matrixAutoUpdate = false; o.geometry.userData = {}; const u = o.parent, k = u.children.indexOf(o); u.remove(o); u.add(a); u.children.splice(k, 0, u.children.pop()); }
}
/** LED çizgilerinin gölgelendiricisi gündüz hiçbir şey boyamaz (evren[3] < 0,01); o sırada çizim çağrısı da yapılmaz. Gölge haritasına eskisi gibi girer */
export function ledGorunur(f) { return (evren[3] >= 0.01 || golgeMi(f)) && THREE.Mesh.prototype.intersectsFrustum.call(this, f); }
/** Komşu yapının binası içinde kalan ağaçları ayıklar. l: [ağaç, yapının adı, ...]; kutu: 60 m'lik karelerde çarpışma kutuları. Yapının kendi ağaçlarına karışılmaz: avludaki ve saçak altındaki ağaç bilerek konmuştur */
export function agacSec(l, kutu) {
  const s = []; for (let i = 0; i < l.length; i += 2) { const a = l[i], ad = l[i + 1], [x, y, z] = a; let ic = false; for (const q of kutu.get(Math.floor(x / 60) + ',' + Math.floor(z / 60)) || []) { if (q.ad === ad || q.h < y + 3 || q.y0 > y + 2) continue; const dx = x - q.x, dz = z - q.z; if (Math.abs(dx * q.cs - dz * q.sn) < q.a - 0.3 && Math.abs(dx * q.sn + dz * q.cs) < q.b - 0.3) { ic = true; break; } } if (!ic) s.push(a); }
  return s;
}
export class Simgeler {
  constructor() { this.grup = new THREE.Group(); this.grup.name = 'simgeler'; this.liste = []; this.haric = []; this.kutu = new Map(); }
  async yukle(ilerle = () => {}) {
    await Promise.all(YAPILAR.map(async t => { try { const m = await import(`./yapilar/${t.ad}.js`).catch(() => import(`./yapilar/${t.ad}.js?yeniden`)); this.liste.push({ ...t, m }); if (m.OSM) this.haric.push(...m.OSM); } catch (h) { console.warn('yapı yüklenemedi:', t.ad, h.message); } ilerle(); }));
    this.liste.sort((a, b) => YAPILAR.findIndex(y => y.ad === a.ad) - YAPILAR.findIndex(y => y.ad === b.ad)); for (const y of this.liste) [y.x, y.z] = xz(y.enlem, y.boylam); return this;
  }
  /** Yapının kendi çizdiği, haritadan çizilmeyecek köprüler: [x, z, yarıçap] */
  get yolYok() { return this.liste.flatMap(y => y.m.YOL_YOK || []); }
  get agacYok() { return this.liste.map(y => [y.x, y.z, y.r * (y.m.AGAC_YOK ?? 0.9)]).concat(this.yolYok); }
  async kur(yukseklik, isikD, ilerle = () => {}) {
    const oku = y => y && this.hazir ? this.hazir.oku('yapi:' + y.ad) : null; const once = []; for (let i = 0; i < 3; i++) once.push(oku(this.liste[i]));   // sıradaki üç kayıt önden okunur
    const IS = new YapiIsik(!!this.isikKucuk); let onceki = null; const agac = []; for (const [i, y] of this.liste.entries()) {
      const sakli = await once.shift(); once.push(oku(this.liste[i + 3])); let g, ag; try { ({ g, ag } = yapiKur(y.m.kur, sakli?.ag, !!sakli?.doku && !!this.dokuErtele)); } catch (h) { console.error('Yapı kurulamadı:', y.ad, h); y.g = new THREE.Group(); y.y = yukseklik(y.x, y.z); y.tepe = 12; ilerle(y); continue; } // tek bir yapıdaki hata oyunu durdurmasın
      await onceki?.(); const yeni = {}, dokular = this.dokuGonder?.(g, ag ? null : sakli.doku, yeni);   // dokular kartta sıkışırken sıradaki yapı kurulur
      onceki = async () => { await dokular?.(); const u = g.userData, isik = IS.ekle(y.x, y.z, u, sinirBul(g), sakli?.isik); if (ag && this.hazir) this.hazir.sakla('yapi:' + y.ad, { ag, doku: yeni, isik }); /* ışık haritası da saklanır: hesabı uzundur */ y.y = yukseklik(y.x, y.z) + 0.05; g.position.set(y.x, y.y, y.z); y.isik = isik; kumeleriKur(g, y); g.updateMatrixWorld(true); g.traverse(o => { o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; }); y.g = g; y.ince = u.ince; y.tepe = 12;
      for (const c of u.carpisma || []) { const k = { x: c.x + y.x, z: c.z + y.z, a: c.gen / 2, b: c.der / 2, h: y.y + c.yuk, y0: y.y + (c.y0 || 0), cs: Math.cos(c.don || 0), sn: Math.sin(c.don || 0), ad: y.ad }; y.tepe = Math.max(y.tepe, c.yuk); if (y.egimli && !c.asili) { /* yapı merkezinden alçakta duran duvarlar da engel olsun: kutu altındaki en alçak zemine iner (havada asılı kutunun tabanı yerinde kalır, altından yürünür) */ for (const [p, q] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) k.y0 = Math.min(k.y0, yukseklik(k.x + p * k.a * k.cs + q * k.b * k.sn, k.z - p * k.a * k.sn + q * k.b * k.cs) - 0.3); } const R = Math.hypot(k.a, k.b); for (let i = Math.floor((k.x - R) / 60); i <= Math.floor((k.x + R) / 60); i++) for (let j = Math.floor((k.z - R) / 60); j <= Math.floor((k.z + R) / 60); j++) { const s = i + ',' + j; if (!this.kutu.has(s)) this.kutu.set(s, []); this.kutu.get(s).push(k); } }
      for (const a of u.agaclar || []) agac.push([a[0] + y.x, a[1] + y.y, a[2] + y.z, ...a.slice(3)], y.ad);
      for (const l of u.isiklar || []) isikEkle(isikD, l.x + y.x, l.y + y.y, l.z + y.z, l.renk, l.boy * 1.4, 0, 1);
      this.grup.add(g); this.derle?.(g); g.traverse(o => { if (o.material?.userData?.led || o.material?.name === 'hafif-led') o.intersectsFrustum = ledGorunur; }); ilerle(y); }; await new Promise(r => setTimeout(r));
    } await onceki?.(); this.isik = IS.bitir(); agacEkle(agacSec(agac, this.kutu));
    const a = this.liste.find(y => y.ad === 'alaeddin'); if (a?.m.tepeYuksekligi) this.tepeOku = (x, z) => { const h = a.m.tepeYuksekligi(x - a.x, z - a.z); return h > 0 ? a.y + h : -1e9; };
  }
  /** Aynı malzemeli yapı parçalarını ortak ağlarda toplar: bütün yapılar kurulduktan sonra, ilk çizimden önce. Hafif düzeylerde çağrılmaz, uzaktaki yapılar orada zaten tek ağdır */
  birlestir() { const B = this.birlesik = new YapiAglari().kur(this.liste, y => this.isik.satir(y.x, y.z)); this.grup.add(B.grup); this.derle?.(B.grup); return B; }
  /** Isıtma: verilen yapıların bütün ağları, görüş alanına ve uzaklığa bakılmadan çizilir (köşeler ve dokular ekran kartına gider); ötekiler kapanır. liste null: eski hâline döner, görünürlük sonraki guncelle() ile kurulur */
  isit(liste) {
    for (const y of this.liste) { y.g.visible = !liste || liste.includes(y); if (y.ince) y.ince.visible = true; }
    this.grup.traverse(o => { if (o instanceof KumeAg) o.tam = !!liste; else if (o.isLOD) { o.autoUpdate = !liste; for (const c of o.children) c.visible = true; } else if (o.isMesh) { if (liste) o.userData.elenir ??= o.frustumCulled; o.frustumCulled = liste ? false : o.userData.elenir ?? o.frustumCulled; } });
  }
  /** Çarpışma: nokta bir yapının içindeyse yapının adını verir */
  carp(x, y, z) { for (const k of this.kutu.get(Math.floor(x / 60) + ',' + Math.floor(z / 60)) || []) { if (y > k.h || y < k.y0 - 2) continue; const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a && Math.abs(dx * k.sn + dz * k.cs) < k.b) return k.ad; } return null; }
  /** Hafif düzeyler: yanına gelinen yapı kendi ağından, ötekiler tek ağdaki kaba hâlinden çizilir (hafif-dunya.js). yakin, ince: yapının kenarına uzaklık (m) */
  _hafif(kam, yakin, ince) { for (const y of this.liste) { const d = Math.hypot(kam.x - y.x, kam.y - y.y, kam.z - y.z) - y.r, v = d < yakin * (y.g.visible ? 1.15 : 1); y.g.visible = v; if (y.ince) y.ince.visible = d < ince; const k = v ? 1 : 0; if (this.uzakAg.kapaliH[y.uzakNo] !== k) { this.uzakAg.kapaliH[y.uzakNo] = k; goz.bayat(); } } }
  guncelle(kam, incelik) { if (this.uzakAg) return this._hafif(kam, this.yakin, this.inceUzak); this.birlesik?.yerles(kam.x, kam.y, kam.z); for (const y of this.liste) { const d = Math.hypot(kam.x - y.x, kam.y - y.y, kam.z - y.z) - y.r; if (y.ince) y.ince.visible = d < incelik * (y.r > 100 ? 1.25 : 1); y.g.visible = d < 14000; } }
  get ucgen() { return this.liste.reduce((t, y) => t + (y.g?.userData.ucgen || 0), 0); }
}
