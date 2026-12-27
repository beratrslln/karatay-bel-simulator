// Ara sahnede elde ya da masada duran telefon: ekranında verilen tuval görünür (harita-telefon.js'in çizdiği Canlı Karatay).
//   const t = new EldeTelefon(d, tuval);  t.grup'u yerleştir (+Y telefonun üstü, +Z ekran);  t.ciz() her karede;  t.elde(isci, 'sag');  t.boz()
import * as THREE from 'three'; import { TEL } from './telefon.js';
const V = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
export const EKRAN = { en: TEL.en - 0.006, boy: (TEL.en - 0.006) / 0.75 };
export class EldeTelefon {
  constructor(d, tuval, { parla = 1 } = {}) {
    const g = this.grup = new THREE.Group(), w = TEL.en / 2, h = TEL.boy / 2, r = 0.0085, s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); g.name = 'elde-telefon';
    this.gov = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: TEL.kal - 0.002, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -TEL.kal / 2 + 0.001), new THREE.MeshStandardMaterial({ color: '#0b0c0d', roughness: 0.28, metalness: 0.35 })); this.gov.castShadow = this.gov.receiveShadow = true; g.add(this.gov); const t = this.t = new THREE.CanvasTexture(tuval); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canli = true;
    this.ekran = new THREE.Mesh(new THREE.PlaneGeometry(EKRAN.en, EKRAN.boy), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(parla, parla, parla) })); this.ekran.position.z = TEL.kal / 2 + 0.0003; g.add(this.ekran); d.isle?.(this.gov); (d.ekle ? d.ekle(g) : d.grup.add(g));
  }
  ciz() { this.t.needsUpdate = true; }
  /** Telefonu yerine koyar: yer, baktığı yön (ekranın normali) ve üstü */
  koy(x, y, z, normal, ust) { B.copy(normal).normalize(); V.copy(ust).addScaledVector(B, -B.dot(ust)).normalize(); A.crossVectors(V, B); this.grup.position.set(x, y, z); this.grup.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A, V, B)); this.grup.updateMatrixWorld(true); return this; }
  /** El telefonu arkadan kavrar: avuç yanda, parmaklar arkada, başparmağın ucu çerçevede kalır, haritayı örtmez. alt: avucun telefonun ortasına göre yüksekliği (m) */
  elde(isci, el = 'sag', alt = -0.052) { const q = this.grup.quaternion, y = el === 'sag' ? 1 : -1; isci.elHedef(el, V.set(y * 0.041, alt, -0.014).applyQuaternion(q).add(this.grup.position).clone(), { avuc: new THREE.Vector3(-y * 0.55, 0.1, 0.83).applyQuaternion(q), boru: new THREE.Vector3(-y * 0.15, 0.98, 0).applyQuaternion(q), sik: 0.3, r: 0.02 }); }
  /** Ekrandaki yer (tuval pikseli) → dünya */
  ekranda(px, py, o = new THREE.Vector3()) { return o.set((px / this.t.image.width - 0.5) * EKRAN.en, (0.5 - py / this.t.image.height) * EKRAN.boy, TEL.kal / 2 + 0.0004).applyMatrix4(this.grup.matrixWorld); }
  boz() { this.grup.removeFromParent(); this.gov.geometry.dispose(); this.gov.material.dispose(); this.ekran.geometry.dispose(); this.ekran.material.dispose(); this.t.dispose(); }
}
