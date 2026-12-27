// Şeb-i Arus kalabalığı: meydandaki sıradan insanlar ekranın önünde toplanır. Kürenen yoldan yürür, yol verir, su birikintisinin kıyısında durur, oyuncunun önünden çekilir.
// Yakındakiler meydan.js'in kendi insanlarıdır (yenisi üretilmez, işi bitince yerlerine döner); arkadaki sıralar aynı çizimin (js/kalabalik.js) ikinci takımıdır: görünmeyen çizilmez, uzaktaki kendiliğinden yalındır.
import { Vector4 } from 'three'; import { insanlar } from '../insan.js'; import { Kalabalik as Cizim } from '../kalabalik.js'; import { rastgele } from '../ortak.js';
const HIZ = 1.15, sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** Oturma düzeni: ekrana dönük, eğri sıralar. DOM ve three bilmez. bos(x, z): orada durulur mu. Dönüş: [[x, z, bakış]…] yakından uzağa */
export function siralar({ x, z, bas, yakin = 6, uzak = 30, acik = 0.85, n = 300, tohum = 7, bos = () => true, sik: sk = 0.95 }) {
  const r = rastgele(tohum), l = []; for (let u = yakin; u < uzak && l.length < n * 1.6; u += sk * (1 + (u - yakin) * 0.012)) { const en = acik * (1 - 0.15 * Math.abs(Math.sin(u))), m = Math.floor(en * 2 * u / (sk * 0.92)); for (let i = 0; i <= m; i++) { const a = -en + 2 * en * (i + (r() - 0.5) * 0.55) / m, q = u + (r() - 0.5) * 0.5, X = x + Math.sin(bas + a) * q, Z = z - Math.cos(bas + a) * q; if (r() < 0.13 || !bos(X, Z)) { continue; } l.push([X, Z, Math.atan2(x - X, z - Z) + (r() - 0.5) * 0.35]); } } return l.slice(0, n);
}

/** Meydanın kendi gezginlerini bir işin çevresinden uzak tutar: çembere giren kıyısına konur, dışarı döner. M: meydan */
export function uzakTut(M, x, z, r) { for (const k of M?.k || []) { const dx = k.x - x, dz = k.z - z, u = Math.hypot(dx, dz); if (u >= r) continue; const a = u > 0.1 ? Math.atan2(dx, dz) : k.a; k.x = x + Math.sin(a) * r; k.z = z + Math.cos(a) * r; k.a = a; } }

export class Kalabalik {
  /** d: hikâye ya da yönetmen; yerler: siralar() çıktısı; ek: arka sıralar için insan sayısı */
  constructor(d, { yerler, ek = 260, tohum = 41 }) {
    this.d = d; const Y = d.yonet || d, M = this.M = Y.meydan, I = M.ins; this.eskiM = [M.mevsim, M.bakar]; if ('mevsim' in M) M.mevsim = 'kis'; if ('bakar' in M) M.bakar = false; /* sivil.js varsa: kışlık giyinirler, ekrana bakan başını kameraya çevirmez */ this.isle = o => (d.isle ? d.isle(o) : o); this.zemin = d.zemin; this.r = rastgele(tohum); this.t = 0; this.eski = M.k.map(k => ({ ...k })); this.eskiV = Float32Array.from(I.userData.kisi); this.mal = I.material; this.eskiMal = [this.mal.onBeforeCompile, this.mal.defines, Object.hasOwn(this.mal, 'customProgramCacheKey') && this.mal.customProgramCacheKey]; this.geri = { value: 0.07 }; this.perde = { value: new Vector4(0, 0, 0, 0) }; this._karli(this.mal);
    this.itici = []; this.k = []; const N = M.k.length; yerler.forEach(([x, z, a], i) => { if (i >= N + ek) return; this.k.push({ no: i, x, z, a, hx: x, hz: z, ha: a, v: 0, dur: true, rota: null, hiz: HIZ * (0.82 + this.r() * 0.4), sab: this.r() * 3, yakin: i < N }); });
    for (let i = this.k.length; i < N; i++) M.k[i].x = 1e5; const n = Math.max(0, this.k.length - N); if (n) { const g = insanlar(n, rastgele(tohum + 1)); g.material.dispose(); g.material = this.mal; this.ek = new Cizim(g); this.ek.zemin = (x, z) => this.zemin(x, z); this.ek.grup.name = 'arka-sira'; this.isle(this.ek.grup); (Y.grup || d.grup).add(this.ek.grup); }
    this.k.forEach(k => this._yaz(k));
  }
  /** Giysi az kar tutar. Yerdeki kar ışığı kişiye geri verir, gölgede kalan büsbütün kara görünmez; perdeye karşı duranın kenarı ışır. Yalnız malzemeye eklenir, kişinin ağına bakmaz */
  _karli(m) { const e = m.onBeforeCompile, ek = m.customProgramCacheKey?.() ?? '', geri = this.geri, perde = this.perde; m.defines = { ...m.defines, KAR_AZ: 1 }; m.onBeforeCompile = (s, c) => { e.call(m, s, c); s.uniforms.karGeri = geri; s.uniforms.perdeK = perde; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float karGeri; uniform vec4 perdeK;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float kL = dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(kL), diffuseColor.rgb, 0.78) * mix(0.80, 0.24, smoothstep(0.06, 0.55, kL)); } // kış giysisi: açık ve parlak renkler koyulaşır\ntotalEmissiveRadiance += (diffuseColor.rgb + 0.03) * vec3(1.0, 0.86, 0.7) * karGeri;\n#ifdef USE_FOG\nif (perdeK.w > 0.0) { vec3 kB = normalize(vViewPosition), kL = (viewMatrix * vec4(perdeK.xyz - vSisIsin - cameraPosition, 0.0)).xyz; float kU = length(kL); kL /= max(kU, 0.01); float kN = 1.0 - clamp(dot(normal, kB), 0.0, 1.0); totalEmissiveRadiance += (diffuseColor.rgb * 0.8 + 0.12) * vec3(1.0, 0.74, 0.46) * kN * kN * kN * smoothstep(-0.2, 0.9, dot(kL, -kB)) * smoothstep(-0.5, 0.6, dot(normal, kL)) * perdeK.w / (1.0 + kU * kU * 0.0025); }\n#endif'); }; m.customProgramCacheKey = () => 'insan-karli' + ek; m.needsUpdate = true; }
  _yaz(k) {
    if (k.yakin) { const q = this.M.k[k.no], K = this.M.ins.userData.kisi; q.x = k.giz ? 1e5 : k.x; q.z = k.z; q.a = k.a; q.v = 0; const v = k.dur ? 0 : k.hiz; K[k.no * 3 + 1] = v; return; }
    const i = k.no - this.M.k.length; this.ek.k[i * 3 + 1] = k.dur ? 0 : k.hiz; this.ek.koy(i, k.giz ? 1e5 : k.x, this.zemin(k.x, k.z) + 0.02, k.z, k.a);
  }
  /** Durulmayan yerler: { x, z, r } daire ya da { x, z, x2, z2, r } şerit. Boş dizi hepsini kaldırır */
  engel(l) { this.itici = l; for (const k of this.k) k.sab = Math.min(k.sab, 0.2 + this.r() * 0.5); }
  /** Kişileri yeni yerlerine yürütür. rota: önce geçecekleri noktalar */
  yolla(kisiler, yerler, rota = null, aralik = 0.7) { kisiler.forEach((k, i) => { const y = yerler[i % yerler.length]; k.hx = y[0]; k.hz = y[1]; k.ha = y[2]; k.rota = rota ? rota.map(([x, z]) => [x + (this.r() - 0.5) * 0.7, z + (this.r() - 0.5) * 0.5]) : null; k.sab = i * aralik + this.r() * 0.6; }); }
  /** Yerinde durulabilir mi: engellerin dışına itilmiş hedef */
  _hedef(k, o) {
    o.x = k.hx; o.z = k.hz; for (let tur = 0, it = 1; tur < 6 && it; tur++) { it = 0; for (const e of this.itici) { let cx = e.x, cz = e.z; if (e.x2 !== undefined) { const dx = e.x2 - e.x, dz = e.z2 - e.z, t = sik(((o.x - e.x) * dx + (o.z - e.z) * dz) / (dx * dx + dz * dz || 1)); cx += dx * t; cz += dz * t; } const dx = o.x - cx, dz = o.z - cz, u = Math.hypot(dx, dz), R = e.r + (k.no * 37 % 10) * 0.05; if (u < R) { const q = u > 0.05 ? 1 / u : 0, a = k.no * 2.4; o.x = cx + (q ? dx * q : Math.cos(a)) * R; o.z = cz + (q ? dz * q : Math.sin(a)) * R; if (tur) { const y = (k.no & 1 ? 1 : -1) * 0.35 * tur; o.x += -(q ? dz * q : 0) * y; o.z += (q ? dx * q : 0) * y; } it = 1; } } } return o;
  }
  /** ben: { x, z } oyuncu; ona çarpılmaz, bir adım yana çekilinir */
  adim(dt, ben = null) {
    this.t += dt; if (this.ek) this.ek.olcek = this.M.kalabalik.olcek; const o = this._o ||= {}, kp = this.d.kam?.position, gx = kp?.x ?? 1e6, gz = kp?.z ?? 1e6, yk = kp && ben && kp.y - this.zemin(gx, gz) < 3; for (const k of this.k) {
      // kamera ile oyuncunun arasına giren yana çekilir; kameraya 1,5 m'den yakın olan çizilmez, 1,85 m'yi geçince döner (sınırda yanıp sönmesin)
      if (kp) { const g = yk && (k.x - gx) ** 2 + (k.z - gz) ** 2 < (k.giz ? 3.4 : 2.4); if ((g || !!k.yol) !== !!k.giz) { k.giz = g || !!k.yol; this._yaz(k); } if (yk) { const ax = gx - ben.x, az = gz - ben.z, L = ax * ax + az * az; if (L > 0.5 && L < 40) { const t = ((k.x - ben.x) * ax + (k.z - ben.z) * az) / L, nx = k.x - ben.x - ax * t, nz = k.z - ben.z - az * t, u = Math.hypot(nx, nz); if (t > 0.05 && t < 1.1 && u < 0.75) { const p = dt * 2.2 / (u || 0.01); k.x += nx * p; k.z += nz * p; k.dur = false; } } } }
      if (ben) { const dx = k.x - ben.x, dz = k.z - ben.z, u = dx * dx + dz * dz; if (u < 0.52) { const q = Math.sqrt(u) || 0.01, p = Math.min(0.72 - q, dt * 2.6); k.x += dx / q * p; k.z += dz / q * p; k.dur = false; k.git = 0.4; k.hz2 = 1; } }
      if (k.dur) { k.sab -= dt; if (k.sab > 0) { if (Math.abs(fark(k.ha, k.a)) > 0.02) { k.a += fark(k.ha, k.a) * Math.min(1, dt * 3); this._yaz(k); } continue; } k.sab = 0.25 + this.r() * 0.4; }
      let tx, tz; if (k.rota) { [tx, tz] = k.rota[0]; if (Math.hypot(tx - k.x, tz - k.z) < 0.7) { k.rota.shift(); if (!k.rota.length) k.rota = null; continue; } } else { this._hedef(k, o); tx = o.x; tz = o.z; } const dx = tx - k.x, dz = tz - k.z, u = Math.hypot(dx, dz);
      if (k.dur && u < 0.42) continue; if (u < 0.12) { k.dur = true; k.sab = 0.4 + this.r() * 0.8; this._yaz(k); continue; } k.dur = false; const h = k.hiz * Math.min(1, 0.35 + u), hd = Math.atan2(dx, dz); k.x += dx / u * h * dt; k.z += dz / u * h * dt; const ge = u < 1.1 && Math.abs(fark(hd, k.ha)) > 1.6 ? k.ha : hd; k.a += fark(ge, k.a) * Math.min(1, dt * 6); this._yaz(k);   // kısa yol verirken yüzünü ekrandan çevirmez
    }
  }
  /** Sahne kamerasının (ax, az) → (bx, bz) yolunda r metreden yakın duranlar o çekim boyunca çizilmez: kimse merceğe yapışmaz, çekimin içinde kaybolan olmaz */
  kameraYolu(ax, az, bx, bz, r = 2.2) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; for (const k of this.k) { const t = sik(((k.x - ax) * dx + (k.z - az) * dz) / l); k.yol = Math.hypot(k.x - ax - dx * t, k.z - az - dz * t) < r; } }
  /** Verilen noktanın r metre çevresinde kaç kişi var */
  say(x, z, r) { let n = 0; for (const k of this.k) if ((k.x - x) ** 2 + (k.z - z) ** 2 < r * r) n++; return n; }
  birak() { const [ob, df, an] = this.eskiMal; this.mal.onBeforeCompile = ob; this.mal.defines = df; if (an) this.mal.customProgramCacheKey = an; else delete this.mal.customProgramCacheKey; this.mal.needsUpdate = true; const M = this.M, K = M.ins.userData.kisi; M.k.forEach((k, i) => Object.assign(k, this.eski[i])); K.set(this.eskiV); if ('mevsim' in M) M.mevsim = this.eskiM[0]; if ('bakar' in M) M.bakar = this.eskiM[1]; if (this.ek) { const g = this.ek.grup; g.removeFromParent(); for (const a of g.children) { a.geometry.dispose(); a.dispose(); } this.ek = null; } this.k = []; }
}
