// Şehir dışındaki ana yollar: yeni Konya Çevre Yolu, şehirden çıkan devlet yolları, kavşak kolları ve şantiye kesimleri.
// Boy kesiti veri hazırlanırken çıkarılır (araclar/veri-hazirla.mjs); burada şerit, toprak dolgu, köprü ve korkuluk ağı kurulur.
import * as THREE from 'three';
import { veriBirak } from './ortak.js';
const PARCA = 4000, UST = 0.42, GORUS = 30000;

/** @param Y paketAc edilmiş yol_uzak.bin @param zemin yükseklik işlevi @param malz şehir yollarının malzemesi (serit niteliği) */
export function uzakYolKur(Y, zemin, malz, gorus = GORUS) {
  const kap = new Map(), cizgiler = [];
  for (let i = 0; i < Y.sinif.length; i++) {
    const s = Y.sinif[i], w = Y.gen[i] / 8, kopru = Y.bayrak[i] & 2, tek = !!(Y.bayrak[i] & 1), n = []; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1];
    for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; if (n.length && Math.hypot(x / 10 - n.at(-1)[0], z / 10 - n.at(-1)[1]) < 0.3) continue; n.push([x / 10, z / 10, Y.yk[k] / 10]); }
    if (n.length < 2) continue; if (s <= 2 || s === 6) cizgiler.push({ s: s === 6 ? 2 : s, gen: w * 2, tek, uzak: true, kol: s === 6, n: Float32Array.from(n.flatMap(p => [p[0], p[2], p[1]])) });
    const kat = (s === 11 ? 15 : s) + (tek ? 0 : 0.25), kal = UST - Math.min(s, 6) * 0.018; let yol = 0, on = null, K = null, ad = '';
    for (let k = 0; k < n.length; k++) {
      const a = n[Math.max(0, k - 1)], b = n[k], c = n[Math.min(n.length - 1, k + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; if (k) yol += Math.hypot(b[0] - a[0], b[1] - a[1]);
      const y = zemin(b[0], b[1]) + b[2], q = { x: b[0], z: b[1], y, nx, nz, yol, h: b[2] };
      if (on) {
        const yeni = Math.floor((on.x + q.x) / 2 / PARCA) + ',' + Math.floor((on.z + q.z) / 2 / PARCA); if (yeni !== ad) { ad = yeni; K = kap.get(ad); if (!K) kap.set(ad, K = { p: [], b: [], i: [], n: 0 }); }
        const yuz = (p, b2) => { for (let t = 0; t < 4; t++) K.p.push(...p[t]); for (let t = 0; t < 4; t++) K.b.push(...b2[t]); K.i.push(K.n, K.n + 2, K.n + 1, K.n + 1, K.n + 2, K.n + 3); K.n += 4; };
        const nok = (r, d, dy) => [r.x + r.nx * d, r.y + dy, r.z + r.nz * d];
        yuz([nok(on, -w, kal), nok(on, w, kal), nok(q, -w, kal), nok(q, w, kal)], [[-w, on.yol, w, kat], [w, on.yol, w, kat], [-w, q.yol, w, kat], [w, q.yol, w, kat]]);
        for (const yn of [-1, 1]) {
          if (kopru) { // köprü tabliyesinin yanı ve korkuluğu
            yuz([nok(on, yn * w, kal + 0.9), nok(on, yn * w, -1.3), nok(q, yn * w, kal + 0.9), nok(q, yn * w, -1.3)], Array(4).fill([0, 0, 0, 13]));
          } else { // dolgu şevi: yol kenarından zemine 1/1,7 eğimle iner
            const et = r => { const ex = r.x + r.nx * yn * (w + 0.9), ez = r.z + r.nz * yn * (w + 0.9), f = Math.max(0, r.y + kal - zemin(ex, ez)), d = yn * (w + 0.9 + f * 1.7), px = r.x + r.nx * d, pz = r.z + r.nz * d; return [[ex, r.y + kal - 0.07, ez], [px, Math.min(r.y + kal - 0.08, zemin(px, pz) - 0.15), pz], f]; }, A = et(on), B = et(q);
            yuz([nok(on, yn * w, kal - 0.01), A[0], nok(q, yn * w, kal - 0.01), B[0]], Array(4).fill([0, 0, 0, 16]));
            if (A[2] > 0.25 || B[2] > 0.25) yuz([A[0], A[1], B[0], B[1]], [[0, on.yol, A[2], 16], [A[2], on.yol, A[2], 16], [0, q.yol, B[2], 16], [B[2], q.yol, B[2], 16]]);
            if (s === 0 && (tek ? yn : 1) && (A[2] > 1.4 || B[2] > 1.4)) yuz([nok(on, yn * (w + 0.45), kal + 0.78), nok(on, yn * (w + 0.45), kal + 0.46), nok(q, yn * (w + 0.45), kal + 0.78), nok(q, yn * (w + 0.45), kal + 0.46)], Array(4).fill([0, 0, 0, 13]));
          }
        }
        if (kopru) { yuz([nok(on, -w, -1.3), nok(on, w, -1.3), nok(q, -w, -1.3), nok(q, w, -1.3)], Array(4).fill([0, 0, 0, 13]));
          if (q.h > 3 && k < n.length - 1) for (const yn of w > 5 ? [-0.55, 0.55] : [0]) { const cx = q.x + q.nx * w * yn, cz = q.z + q.nz * w * yn, r = 0.8, yb = zemin(cx, cz) - 0.6, yt = q.y - 1.2, ko = [[-r, -r], [r, -r], [r, r], [-r, r]]; for (let t = 0; t < 4; t++) { const u = ko[t], v = ko[(t + 1) % 4]; yuz([[cx + u[0], yt, cz + u[1]], [cx + u[0], yb, cz + u[1]], [cx + v[0], yt, cz + v[1]], [cx + v[0], yb, cz + v[1]]], Array(4).fill([0, 0, 0, 13])); } }
        }
      }
      on = q;
    }
  }
  const grup = new THREE.Group(); grup.name = 'uzakyol'; const liste = []; let ucgen = 0;
  for (const K of kap.values()) {
    let x = 0, y = 0, z = 0; for (let i = 0; i < K.p.length; i += 3) { x += K.p[i]; y += K.p[i + 1]; z += K.p[i + 2]; } x = Math.round(x / K.n); y = Math.round(y / K.n); z = Math.round(z / K.n); const p = new Float32Array(K.p.length); for (let i = 0; i < p.length; i += 3) { p[i] = K.p[i] - x; p[i + 1] = K.p[i + 1] - y; p[i + 2] = K.p[i + 2] - z; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('serit', new THREE.BufferAttribute(new Float32Array(K.b), 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(K.i), 1)); g.computeBoundingSphere(); veriBirak(g); ucgen += K.i.length / 3;
    const o = new THREE.Mesh(g, malz); o.position.set(x, y, z); o.receiveShadow = true; o.renderOrder = 1; o.updateMatrix(); o.matrixAutoUpdate = false; o.name = 'uzakyol'; grup.add(o); liste.push(o);
  }
  return { grup, cizgiler, ucgen, guncelle(kam) { for (const o of liste) o.visible = o.position.distanceTo(kam) - o.geometry.boundingSphere.radius < gorus; } };
}
