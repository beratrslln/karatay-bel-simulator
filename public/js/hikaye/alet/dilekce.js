// Acemi'nin dilekçesi: defterden koparılmış yaprak, altında ağacın krokisi ve boş kayıt kutusu. 5. görevde yazılır, büronun kutusuna düşer; 8. görevde bir dosyanın arasından çıkan kâğıdın aynısıdır (sözü, krokisi, titremesi is/dosya.js dilekceCiz ile aynı kalmalı).
//   const D = new Dilekce(ad); D.ciz(0…1); isci.defterDoku(D.t, { sayfa: 'sag' });  D.kagit() → sahneye konan yaprak
import * as THREE from 'three';
const W = 1024, H = 1452, EN = 630, BOY = 893, YAZI = '"Playpen Sans", "Segoe Print", cursive', KURSUN = '#2c2e35';
const rast = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/** Yazılar [söz, x, y, boy, eğim] ve kroki çizgileri [kalınlık, noktalar]; sıra elin sırasıdır */
function kur(ad) {
  const r = rast(31), S = [['Müdürlüğe,', 86, 168, 56, -0.012]], C = [], c = (k, ...p) => C.push([k, p.map(([x, y]) => [x + (r() - 0.5) * 5, y + (r() - 0.5) * 5])]);
  ['Tramvay yolunun kenarında', 'bir ağaç raya eğilmiş.', 'Üstüne kar binerse düşer.', 'Yerini aşağıya çizdim.', 'Bağlansın istiyorum.'].forEach((m, i) => S.push([m, 86 + r() * 8, 292 + i * 92, 51, (r() - 0.5) * 0.02]));
  S.push([ad || 'Üç Yedi', 640, 1010, 54, -0.04]); if (ad) S.push(['Üç Yedi', 676, 1076, 40, -0.03]);
  c(6, [110, 1100], [560, 980]); c(6, [128, 1160], [580, 1038]); for (let i = 0; i < 7; i++) c(6, [140 + i * 62, 1088 - i * 16.5], [164 + i * 62, 1152 - i * 16.5]);
  c(6, [250, 850], [262, 930], [330, 1010]); c(6, [262, 930], [214, 900]); c(6, [300, 975], [352, 936]); c(8, [400, 868], [446, 790], [492, 866], [398, 872]); return { S, C };
}
export class Dilekce {
  constructor(ad = '') { const c = this.t = document.createElement('canvas'); c.width = EN; c.height = BOY; this.g = c.getContext('2d'); Object.assign(this, kur(ad)); this.n = this.S.reduce((a, q) => a + q[0].length, 0); this.u = -1; this.zemin = this._zemin(); this.ciz(0); }
  _zemin() { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = EN; c.height = BOY; g.scale(EN / W, EN / W); g.fillStyle = '#e6dfcd'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(96,132,170,.34)'; g.lineWidth = 2; g.beginPath(); for (let x = 30; x < W; x += 46) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 26; y < H; y += 46) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); return c; }
  /** u: yazılmış oranı. 0,7'ye dek söz, 0,97'ye dek kroki (en son üçgen), sonra kayıt kutusu: içi boş kalır */
  ciz(u) {
    u = Math.min(1, Math.max(0, u)); if (u === this.u || (Math.abs(u - this.u) < 0.004 && u < 1)) return false; this.u = u; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.zemin, 0, 0); g.scale(EN / W, EN / W); g.fillStyle = g.strokeStyle = KURSUN; g.textBaseline = 'alphabetic'; g.lineCap = 'round';
    let kal = Math.round(Math.min(1, u / 0.7) * this.n); for (const [m, x, y, b, a] of this.S) { if (kal <= 0) break; g.save(); g.translate(x, y); g.rotate(a); g.font = `500 ${b}px ${YAZI}`; g.fillText(m.slice(0, kal), 0, 0); g.restore(); kal -= m.length; }
    let q = Math.min(1, Math.max(0, (u - 0.7) / 0.27)) * this.C.length; for (const [k, p] of this.C) { if (q <= 0) break; const v = Math.min(1, q) * (p.length - 1); g.lineWidth = k; g.beginPath(); g.moveTo(...p[0]); for (let i = 0; i < v; i++) { const w = Math.min(1, v - i); g.lineTo(p[i][0] + (p[i + 1][0] - p[i][0]) * w, p[i][1] + (p[i + 1][1] - p[i][1]) * w); } g.stroke(); q--; }
    if (u > 0.97) { g.strokeStyle = 'rgba(40,42,48,.75)'; g.lineWidth = 3; g.strokeRect(86, 1262, 460, 118); g.fillStyle = 'rgba(40,42,48,.8)'; g.font = '400 27px Arial, Helvetica, sans-serif'; g.fillText('Kayıt no:', 106, 1310); g.fillText('Tarih:', 106, 1358); } return true;
  }
  /** Koparılmış yaprak: 10,5 × 14,8 cm, hafif kıvrık. Başlangıcı ortası, yüzü +Z */
  kagit() { const G = new THREE.PlaneGeometry(0.105, 0.148, 10, 12), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.6 * x * x + 0.0035 * Math.sin(y * 40) + (y < -0.05 ? (y + 0.05) ** 2 * 3 : 0)); } G.computeVertexNormals(); const d = this.doku = new THREE.CanvasTexture(this.t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; d.userData.canli = true; const m = new THREE.MeshStandardMaterial({ map: d, roughness: 0.93, side: THREE.DoubleSide }); m.defines = { ...m.defines, KARSIZ: 1 }; const o = this.ag = new THREE.Mesh(G, m); o.castShadow = o.receiveShadow = true; o.name = 'dilekce'; return o; }
  boz() { this.ag?.removeFromParent(); this.ag?.geometry.dispose(); this.ag?.material.dispose(); this.doku?.dispose(); this.t.width = this.zemin.width = 0; }
}
/** El yazısı yüklenmeden çizilirse tuvalde başka harf kalır */
export const dilekceHazir = () => document.fonts?.load?.('500 33px "Playpen Sans"', 'Müdürlüğeşışçğı').catch(() => {}) ?? Promise.resolve();
