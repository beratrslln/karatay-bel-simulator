// Direksiyondaki eller. Direksiyon birkaç tur döner, el dönemez: el çemberle bir süre gider, sonra bırakır ve geriden yeniden kavrar. İki el aynı anda bırakmaz.
import * as THREE from 'three'; const { sin, cos } = Math, V = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), HAL = new WeakMap();
/** El düz yoldayken durduğu yerden en çok bu kadar (rad) gider; aşınca `geri` kadar geriden tutar */
const EL = [['sag', 0.15, 0.62, 1.05, 1], ['sol', Math.PI - 0.15, 0.86, 1.4, -1]];
/** Açının elde kalan payı: el çemberle −en … +en arasında gider. kay: elin çemberde kaydırdığı toplam */
export function pay(z, kay, en, geri) { let e = z + kay; while (e > en) { kay -= geri; e -= geri; } while (e < -en) { kay += geri; e += geri; } return [e, kay]; }
/** dir: direksiyonun düğümü; çember kendi z ekseninde döner, +z sürücüye bakar. r: çemberin yarıçapı, kal: çemberin kalınlığı */
export function direksiyonTut(isci, dir, { r = 0.155, kal = 0.014, y = 0 } = {}) {
  dir.updateWorldMatrix(true, false); const m = dir.matrixWorld, z = dir.rotation.z; let k = HAL.get(isci); if (!k || k.dir !== dir || !isci.hedef[0].var) HAL.set(isci, k = { dir, kay: [0, 0] });
  EL.forEach(([ad, yer, en, geri, s], n) => { const [e, kay] = pay(z, k.kay[n], en, geri); k.kay[n] = kay; const a = yer + e - z, c = cos(a), q = sin(a); isci.elHedef(ad, V.set(c * r, q * r + y, 0).applyMatrix4(m), { avuc: A.set(-c * 0.62, -q * 0.62, -0.78).transformDirection(m), boru: B.set(-q * s, c * s, 0).transformDirection(m), sik: 0.85, r: kal }); });
}
