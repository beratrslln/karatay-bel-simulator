// Karatay'ın yön ve cadde levhaları. Yazılar gerçek adlardır (tasarim/karatay.md); marka ve kurum adı yoktur.
//   const g = tabelalar(d, [{ x, z, y, bas, satir: [['sol', 'Ereğli', 'İsmil'], …], boy, en, h }]);  bas: levhanın yüzünün baktığı yön.  satir[0]: ok ('sol' | 'sag' | 'duz' | 'capSol' | 'capSag' | '')
import * as THREE from 'three'; import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
const OK = { sol: -Math.PI / 2, sag: Math.PI / 2, duz: 0, capSol: -0.62, capSag: 0.62 };
function yuz(satir, en, boy, kar) {
  const c = document.createElement('canvas'), W = c.width = 768, H = c.height = Math.round(768 * boy / en), g = c.getContext('2d'); g.fillStyle = '#0d3268'; g.fillRect(0, 0, W, H); const r = k => { const s = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  g.strokeStyle = '#d9dcd8'; g.lineWidth = 9; g.beginPath(); g.roundRect?.(13, 13, W - 26, H - 26, 26); g.stroke(); const h = (H - 40) / satir.length; g.fillStyle = '#e4e6e2'; g.textBaseline = 'middle';
  satir.forEach(([ok, ...ad], i) => { const y = 20 + h * (i + 0.5); if (i) { g.fillRect(26, 20 + h * i - 2, W - 52, 4); } let x = 52; if (ok) { const b = Math.min(h * 0.62, 118); g.save(); g.translate(26 + b * 0.62, y); g.rotate(OK[ok]); g.beginPath(); g.moveTo(0, -b * 0.5); g.lineTo(b * 0.36, -b * 0.06); g.lineTo(b * 0.13, -b * 0.06); g.lineTo(b * 0.13, b * 0.5); g.lineTo(-b * 0.13, b * 0.5); g.lineTo(-b * 0.13, -b * 0.06); g.lineTo(-b * 0.36, -b * 0.06); g.closePath(); g.fill(); g.restore(); x = 26 + b * 1.3; } const n = ad.length, p = Math.min(h * 0.62 / n, 104); g.font = `600 ${p}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'left'; ad.forEach((m, k) => g.fillText(m, x, y + (k - (n - 1) / 2) * p * 1.16, W - x - 34)); });
  // eskimiş levha: çizik, pas, dibinde kar
  for (let i = 0; i < 160; i++) { g.globalAlpha = 0.05 + 0.1 * r(i + 9); g.fillStyle = r(i) < 0.7 ? '#0a1c38' : '#6b4a2e'; g.fillRect(r(i + 50) * W, r(i + 90) * H, 2 + r(i + 3) * 26, 1 + r(i + 7) * 3); } g.globalAlpha = 1;
  if (kar) { g.fillStyle = '#dfe6ee'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, H - 13 - 15 * Math.sin(x * 0.013 + 1) - 7 * Math.sin(x * 0.05)); g.lineTo(W, H); g.fill(); for (let i = 0; i < 90; i++) { const x = r(i + 200) * W, y = H * (0.2 + 0.8 * r(i + 300)); g.globalAlpha = 0.5; g.beginPath(); g.arc(x, y, 2 + r(i + 400) * 7, 0, 7); g.fill(); } g.globalAlpha = 1; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function tabelalar(d, liste, { kar = false } = {}) {
  const G = new THREE.Group(), D = []; G.name = 'tabela'; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), B = new THREE.Vector3(1, 1, 1);
  for (const q of liste) {
    const en = q.en || 2.3, boy = q.boy || 0.62 * q.satir.length, h = q.h || 3.1, l = []; for (const s of en > 1.4 ? [-1, 1] : [0]) l.push(new THREE.CylinderGeometry(0.038, 0.038, h + boy * 0.9, 10).translate(s * en * 0.32, (h + boy * 0.9) / 2, -0.055)); l.push(new THREE.BoxGeometry(en, boy, 0.016).translate(0, h + boy / 2, -0.012)); M.compose(V.set(q.x, q.y, q.z), Q.setFromAxisAngle(Y, Math.PI - q.bas), B); D.push(...l.map(g => g.applyMatrix4(M).toNonIndexed()));
    const t = yuz(q.satir, en, boy, kar), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.05, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.035 }); m.defines = { ...m.defines, KARSIZ: 1 }; const o = new THREE.Mesh(new THREE.PlaneGeometry(en, boy).translate(0, h + boy / 2, 0.001).applyMatrix4(M), m); o.receiveShadow = true; G.add(o);
    if (kar) { const k = new THREE.CapsuleGeometry(0.045, en - 0.12, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.62, 1).translate(0, h + boy + 0.012, -0.02).applyMatrix4(M), n = new THREE.MeshStandardMaterial({ color: '#dfe6ee', roughness: 0.85 }); n.defines = { ...n.defines, KARSIZ: 1 }; G.add(new THREE.Mesh(k, n)); }
  }
  const o = new THREE.Mesh(mergeGeometries(D), new THREE.MeshStandardMaterial({ color: '#5a6064', roughness: 0.5, metalness: 0.6 })); o.castShadow = o.receiveShadow = true; G.add(o); G.birak = () => { G.removeFromParent(); G.traverse(k => { k.geometry?.dispose(); k.material?.map?.dispose(); k.material?.dispose?.(); }); }; return G;
}
