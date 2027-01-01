// Camilerin dokuları: desenleri cami-ic-resim.js çizer. İşçi varsa resim arka planda çizilip hazır gelir (cami-ic-kur.js), yoksa istendiği anda burada çizilir.
import * as THREE from 'three'; import { desenAdi, desenBilgi, desenCiz, noktalar } from './cami-ic-resim.js';
export class CamiDoku {
  /** bekle: resimler sonradan koy() ile gelecek; al() boş doku verir, eksikler this.istek'te durur */
  constructor({ hafif = false, aniso = 8, bekle = false } = {}) { this.k = hafif ? 0.5 : 1; this.aniso = hafif ? 2 : aniso; this.bekle = bekle; this.m = new Map(); this.istek = []; }
  al(ad, o = {}) { const A = desenAdi(ad, o); let t = this.m.get(A); if (t) return t; const s = desenBilgi(ad); if (this.bekle) { t = new THREE.DataTexture(null, 1, 1); this.istek.push([ad, o]); } else t = new THREE.CanvasTexture(desenCiz(ad, o, this.k)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = s.tek ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = this.aniso; t.userData = { delik: !!s.delik }; this.m.set(A, t); return t; }
  /** Çizilmiş resim gelir (noktalar(): alt satırdan başlar). Ekran kartına gidince bellekten bırakılır */
  koy(A, w, h, d) { const t = this.m.get(A), i = this.istek.findIndex(([ad, o]) => desenAdi(ad, o) === A); if (!t || i < 0) return; this.istek.splice(i, 1); t.image = { data: d, width: w, height: h }; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; }
  /** İşçi yoksa eksiklerden biri burada çizilir. Dönüş: eksik kalmadı mı */
  birer() { if (this.istek.length) { const [ad, o] = this.istek[0], e = desenCiz(ad, o, this.k); this.koy(desenAdi(ad, o), e.width, e.height, noktalar(e)); } return !this.istek.length; }
  yik() { for (const t of this.m.values()) t.dispose(); this.m.clear(); }
}
