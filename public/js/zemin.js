// Arazi: üç halka (şehir 120 m, çevre 240 m, uzak dağlar 2400 m aralıklı ağ) ve uydu + harita dokuları.
import { TON_GLSL, SONME_GLSL, sonme } from './atmosfer.js';
import * as THREE from 'three';
import { yamalar, yukseklikci } from './izgara.js';
import { ayrinti, veriBirak } from './ortak.js';
import { paketAc } from './paket.js';
import { yuzeyDoku, YUZEY_GLSL, DOSEME_GLSL } from './yuzey.js';
import { zeminKap, zeminKaro, zeminAg } from './hafif-dunya.js';

/** g ızgara, a yükseklik dizisi (birim metre karşılığı), delikler: çizilmeyecek dikdörtgenler */
function ag(g, a, delikler, parca, birim = 0.1) {
  const kok = [], W = g.nx + 1;
  for (let pj = 0; pj < g.nz; pj += parca) for (let pi = 0; pi < g.nx; pi += parca) {
    const n = Math.min(parca, g.nx - pi), m = Math.min(parca, g.nz - pj), p = new Float32Array((n + 1) * (m + 1) * 3), nr = new Int8Array((n + 1) * (m + 1) * 4), ix = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const I = pi + i, J = pj + j, k = j * (n + 1) + i, o = J * W + I; p[k * 3] = g.x0 + I * g.adim; p[k * 3 + 1] = a[o] * birim; p[k * 3 + 2] = g.z0 + J * g.adim;
      const dx = (a[J * W + Math.max(0, I - 1)] - a[J * W + Math.min(g.nx, I + 1)]) * birim, dz = (a[Math.max(0, J - 1) * W + I] - a[Math.min(g.nz, J + 1) * W + I]) * birim, L = Math.hypot(dx, dz, 2 * g.adim);
      nr[k * 4] = dx / L * 127; nr[k * 4 + 1] = 2 * g.adim / L * 127; nr[k * 4 + 2] = dz / L * 127;
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = g.x0 + (pi + i) * g.adim, z = g.z0 + (pj + j) * g.adim; if (delikler.some(d => x >= d[0] - 0.1 && z >= d[1] - 0.1 && x + g.adim <= d[2] + 0.1 && z + g.adim <= d[3] + 0.1)) continue; const A = j * (n + 1) + i, C = A + 1, D = A + n + 1, E = D + 1; ix.push(A, D, C, E, C, D); }
    if (!ix.length) continue;
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.BufferAttribute(nr, 4, true)); q.setIndex(ix); q.computeBoundingSphere(); kok.push(veriBirak(q));
  }
  return kok;
}
// Kent içi: her binanın çevresi parsel kaydından (parsel.bin; araclar/raster-uret.html, is=kent) çizilir. Kayıt, yola dönük dik bir kutudur:
// avlu, otopark, bahçe ve bordür kenarları binaya koşut düz çizgi çıkar, yaklaşınca bozulmaz. Üç küçük tam sayı dokusu: göz (16 m) -> liste -> kayıt.
const GOZ = 16;
function parselDoku({ meta, k }) {
  const nx = Math.ceil((meta.x1 - meta.x0) / GOZ), nz = Math.ceil((meta.z1 - meta.z0) / GOZ), say = new Uint32Array(nx * nz + 1), n = k.length / 4;
  const gez = f => { for (let i = 0; i < n; i++) {
    const p = k[i * 4], q = k[i * 4 + 1], u = (k[i * 4 + 2] & 4095) / 4096 * Math.PI * 2, r = k[i * 4 + 3], a = (q & 4095) / 10, b = (q >> 12 & 4095) / 10, C = Math.cos(u), S = Math.sin(u), f0 = -a - (r >> 8 & 255) / 4, f1 = a + (r & 255) / 4, g0 = -b - (r >>> 24) / 4, g1 = b + (r >> 16 & 255) / 4;
    // parsel kutusunun merkezi ve yarı boyları; göz karesiyle ayıran eksen denemesi
    const fm = (f0 + f1) / 2, gm = (g0 + g1) / 2, A = (f1 - f0) / 2, B = (g1 - g0) / 2, x = (p & 65535) * meta.ADIM + fm * C - gm * S, z = (p >>> 16) * meta.ADIM + fm * S + gm * C, ac = Math.abs(C), as = Math.abs(S), ex = A * ac + B * as, ez = A * as + B * ac, y = GOZ / 2 * (ac + as);
    for (let j = Math.max(0, Math.floor((z - ez) / GOZ)); j <= Math.min(nz - 1, Math.floor((z + ez) / GOZ)); j++) for (let h = Math.max(0, Math.floor((x - ex) / GOZ)); h <= Math.min(nx - 1, Math.floor((x + ex) / GOZ)); h++) { const dx = (h + 0.5) * GOZ - x, dz = (j + 0.5) * GOZ - z; if (Math.abs(dx * C + dz * S) < A + y && Math.abs(dz * C - dx * S) < B + y) f(j * nx + h, i); }
  } };
  gez(g => { say[g]++; }); let t = 0; for (let g = 0; g < nx * nz; g++) { const v = say[g]; say[g] = t; t += v; } const W = 2048, liste = new (n > 65535 ? Uint32Array : Uint16Array)(W * Math.ceil(t / W)), son = say.slice(); gez((g, i) => { liste[son[g]++] = i; });
  const goz = new Uint32Array(nx * nz); for (let g = 0; g < goz.length; g++) goz[g] = son[g] > say[g] ? say[g] * 256 + Math.min(255, son[g] - say[g]) : 0; const kw = 256, kayit = new Uint32Array(kw * Math.ceil(n / kw) * 4); kayit.set(k);
  const doku = (d, w, h, b, t) => { const o = new THREE.DataTexture(d, w, h, b, t); o.needsUpdate = true; return { value: o }; };
  return { boy: [nx, nz], u: { pG: doku(goz, nx, nz, THREE.RedIntegerFormat, THREE.UnsignedIntType), pL: doku(liste, W, liste.length / W, THREE.RedIntegerFormat, n > 65535 ? THREE.UnsignedIntType : THREE.UnsignedShortType), pK: doku(kayit, kw, kayit.length / kw / 4, THREE.RGBAIntegerFormat, THREE.UnsignedIntType) } };
}
const sy = v => { const s = String(v); return /[.e]/.test(s) ? s : s + '.0'; };
// Bütün düzeylerde geçerli arsa tonu
const ARSA = /* glsl */`
  // Boş arsa: güneşte ağarmış yer toprağa çekilir (kent açık renk görünmesin); doymuş kırmızı ile yeşil kısılır
  vec3 arsa(vec3 r, float ag) {
    vec3 h = r; h.r -= max(h.r - 1.75 * h.g, 0.0) * 0.8; h.g -= max(h.g - 1.35 * max(h.r, h.b), 0.0) * 0.8; float l = dot(h, vec3(0.3, 0.55, 0.15)), ye = smoothstep(0.0, 0.03, h.g - h.r), m = l < 0.11 ? l : 0.11 + (l - 0.11) / (1.0 + (l - 0.11) * 6.5);
    h = mix(h, l * vec3(1.2, 0.97, 0.68), smoothstep(0.09, 0.26, l) * 0.6 * (1.0 - ye)) * (m / max(l, 1e-3)) * mix(0.97, 1.0, ye); return mix(r, h, ag);
  }
`;
// Spor sahaları: çizgiler gerçek ölçülerdedir, saha kutusuna oranlanır. ko: yan yana saha sayısı (4 + 4 bit) ve yönü.
const SAHA = /* glsl */`
  float kn(vec2 a, vec2 h) { vec2 d = a - h; return abs(max(d.x, d.y)); }
  vec3 saha(uint tr, vec2 l, vec2 ab, uint ko, float fp, vec4 y, inout float ks) {
    vec3 cim = mix(vec3(0.108, 0.148, 0.056), vec3(0.086, 0.124, 0.045), smoothstep(-0.2, 0.2, sin(l.x * 0.5712))) * (0.85 + 0.3 * yn(l * 0.11)), c, tartan = vec3(0.158, 0.09, 0.072), beyaz = vec3(0.4, 0.39, 0.37); float s = 1.0, d = 9.0, ag = 9.0; vec2 p = l, a = abs(l);
    if (tr == 8u) { s = ab.x / 52.5; p = l / s; a = abs(p); float B = ab.y / s - 2.0; float yip = exp(-dot((a - vec2(49.0, 0.0)) * vec2(0.17, 0.12), (a - vec2(49.0, 0.0)) * vec2(0.17, 0.12))) * 0.7 + smoothstep(0.55, 0.95, yn(l * 0.07 + 3.0)) * 0.6; c = mix(cim, vec3(0.2, 0.162, 0.1), clamp(yip, 0.0, 0.8));
      d = min(min(kn(a, vec2(50.5, B)), max(a.x, a.y - B)), min(abs(length(p) - 9.15), min(kn(vec2(abs(a.x - 42.25), a.y), vec2(8.25, 20.15)), kn(vec2(abs(a.x - 47.75), a.y), vec2(2.75, 9.16))))); }
    else if (tr == 11u) { float sd = length(vec2(max(a.x - ab.x + ab.y, 0.0), a.y)) - ab.y; ks *= clamp(0.5 - sd / fp, 0.0, 1.0); float r = clamp((sd + 9.76) / fp + 0.5, 0.0, 1.0); c = mix(cim, tartan * (0.9 + 0.2 * yn(l * 0.2)), r); d = mix(9.0, 0.61 - abs(mod(-sd, 1.22) - 0.61), step(0.5, r)); }
    else if (tr == 12u) { c = tartan * (0.9 + 0.2 * yn(l * 0.2)); d = 0.61 - abs(mod(l.y + ab.y, 1.22) - 0.61); }
    else { vec2 n = vec2(ko & 15u, ko >> 4 & 15u), C = 2.0 * ab / n; p = (fract((l + ab) / C) - 0.5) * C; if ((ko & 256u) != 0u) { p = p.yx; C = C.yx; } vec2 h = tr == 10u ? vec2(11.885, 5.485) : tr == 13u ? vec2(9.0, 4.5) : vec2(14.0, 7.5); s = min(min(C.x / (h.x * 2.0 + 3.0), C.y / (h.y * 2.0 + 2.0)), 1.15); p /= s; a = abs(p);
      float ic_ = clamp(0.5 - max(a.x - h.x, a.y - h.y) * s / fp, 0.0, 1.0); c = mix(vec3(0.098, 0.124, 0.1), tr == 10u ? vec3(0.168, 0.1, 0.074) : vec3(0.15, 0.102, 0.086), ic_); d = min(kn(a, h), max(a.x, a.y - h.y));
      if (tr == 10u) { d = min(kn(a, h), min(max(abs(a.y - 4.115), a.x - h.x), min(max(abs(a.x - 6.4), a.y - 4.115), max(a.y, a.x - 6.4)))); ag = max(a.x, a.y - 6.4); } else if (tr == 13u) d = min(d, max(abs(a.x - 3.0), a.y - 4.5));
      else { vec2 k = vec2(a.x - 11.1, a.y); c = mix(c, vec3(0.098, 0.124, 0.1), clamp(0.5 - max(abs(k.x) - 2.9, k.y - 2.45) * s / fp, 0.0, 1.0)); d = min(d, min(kn(abs(k), vec2(2.9, 2.45)), min(abs(length(p) - 1.8), a.x < 14.0 ? abs(length(vec2(a.x - 12.4, a.y)) - 6.75) : 9.0))); } }
    c *= 0.9 + (y.r - 0.5) * 0.9 + 0.1; c = mix(c, beyaz, cz(d * s, 0.055, fp) * min(1.0, 0.2 / fp) * (0.6 + 0.4 * yn(l * 0.9))); return mix(c, vec3(0.05), cz(ag * s, 0.05, fp) * min(1.0, 0.2 / fp));
  }
  // arsanın üstüne seyrek ot, ayak ve teker izi
  vec3 arsaIz(vec3 h, vec2 q, float fp, float ag) {
    float yk = (1.0 - smoothstep(1.2, 5.0, fp)) * ag, ye = smoothstep(0.0, 0.03, h.g - h.r);
    if (yk > 0.0) { float g = yn(q * 0.034) * 0.6 + yn(q * 0.13) * 0.4, ot = smoothstep(0.5, 0.72, g) * (1.0 - ye), iz = 1.0 - smoothstep(0.35, 0.8 + fp, abs(yn(q * 0.0125 + 7.0) - 0.5) * 80.0); h = mix(h, h * vec3(0.74, 0.88, 0.56), ot * 0.8 * yk); h *= 1.0 + (0.2 * iz * (1.0 - ot) + (yn(q * 0.4) - 0.5) * 0.16) * yk; }
    return h;
  }`;
// Renkler koyult() öncesidir. ks: parselin örttüğü pay, kr: rengi.
const KENT = /* glsl */`
  float ks = 0.0, kGece = 0.0, fp = max(length(dFdx(vYer.xz)), length(dFdy(vYer.xz))); vec3 kr = vec3(0.0); vec2 kEg = vec2(0.0); ivec2 gz = ivec2(floor((vYer.xz - PB.xy) / GOZ)); uint gc = gz.x < 0 || gz.y < 0 || gz.x >= PN.x || gz.y >= PN.y ? 0u : texelFetch(pG, gz, 0).r; r = arsa(r, max(ia, ib));
  if (gc != 0u) {
    float uy = mix(1.0, clamp(dot(r, vec3(0.333)) * 6.6, 0.66, 1.12), 0.5), uzak = smoothstep(3.5, 11.0, fp); vec3 ort = vec3(0.212, 0.198, 0.16) * uy;
    if (uzak >= 1.0) { ks = 0.85; kr = ort; kGece = 0.12; }
    else {
      // bu gözdeki parsellerden binasına en yakın olan ve ikincisi. Ölçü iki eksenlidir: yan yana binaların arkasında sınır, araların ortasından düz iner
      float e1 = 1e3, m1 = 1e3, m2 = 1e3, di = 0.0; vec2 g1 = vec2(0.0), g2_ = vec2(0.0); vec2 l = vec2(0.0), ab = vec2(1.0); uvec4 K = uvec4(0u); int id = 0, id2 = 0, n = int(gc & 255u), b0 = int(gc >> 8);
      for (int i = 0; i < n; i++) {
        int m = b0 + i, d = int(texelFetch(pL, ivec2(m & 2047, m >> 11), 0).r); uvec4 k = texelFetch(pK, ivec2(d & 255, d >> 8), 0); float a = float(k.z & 4095u) * 0.00153398; vec2 c = vec2(cos(a), sin(a)), p = vYer.xz - PB.xy - vec2(k.x & 65535u, k.x >> 16) * PB.z, q = vec2(dot(p, c), dot(p, vec2(-c.y, c.x))), h = vec2(k.y & 4095u, k.y >> 12 & 4095u) * 0.1, o = abs(q) - h;
        vec2 de = vec2(q.x > 0.0 ? k.w & 255u : k.w >> 8 & 255u, q.y > 0.0 ? k.w >> 16 & 255u : k.w >> 24) * 0.25 - o; float ic_ = min(de.x, de.y), mi = min(o.x, o.y), e = max(o.x, o.y) + 0.5 * max(mi, -6.0); if (ic_ < -0.5 * fp) continue; vec2 eg = o.x > o.y ? vec2(1.0, mi > -6.0 ? 0.5 : 0.0) : vec2(mi > -6.0 ? 0.5 : 0.0, 1.0); eg *= sign(q); eg = vec2(eg.x * c.x - eg.y * c.y, eg.x * c.y + eg.y * c.x);
        if (e < m1) { m2 = m1; id2 = id; g2_ = g1; m1 = e; g1 = eg; e1 = max(o.x, o.y); di = ic_; l = q; ab = h; K = k; id = d; } else if (e < m2) { m2 = e; id2 = d; g2_ = eg; }
      }
      if (e1 < 900.0 && (K.z >> 12 & 15u) > 7u) { float uzk = length(vViewPosition); ks = clamp(di / fp + 0.5, 0.0, 1.0); kr = mix(saha(K.z >> 12 & 15u, l, ab, K.z >> 16, fp, yuzeyOku((K.z >> 12 & 15u) == 8u ? 0.0 : 3.0, vYer.xz, uzk), ks), ort, uzak); }
      else if (e1 < 900.0) {
        ks = clamp(di / fp + 0.5, 0.0, 1.0);
        float bs = (m2 - m1) / max(length(g2_ - g1), 0.35), on = l.x - ab.x, ar = -l.x - ab.x, ge = yn(vYer.xz * 0.05), g2 = 0.5, yki = 1.0 - smoothstep(0.25, 0.9, fp), uzk = length(vViewPosition), yy = 1.0 - smoothstep(900.0, 3600.0, uzk), tp = float(K.y >> 24 & 15u) / 15.0, tb = float(K.y >> 28) / 15.0, to = yh(vec2(float(id) * 0.37, 3.1));
        uint tr = K.z >> 12 & 15u, kd = K.z >> 16; vec4 re = vec4(K.w & 255u, K.w >> 8 & 255u, K.w >> 16 & 255u, K.w >> 24) * 0.25; float ap = tr == 0u ? 0.8 : tr == 6u ? 0.0 : 1.2, g0 = (to - 0.5) * ab.y, sg;
        // cephe: ön ve arka bahçe parselin bütün eninde, yan bahçe yalnız bina boyunca
        float enY = min(l.y + ab.y + re.w, ab.y + re.z - l.y) - 0.25; vec2 p = l;
        if (on > 0.0) { kd = kd & 15u; sg = min(min(on - ap, min(re.x - 0.2, ap + 4.6 + 2.5 * to) - on), enY); if (tr != 0u || tb < 0.7) sg = min(sg, abs(l.y - g0) - 1.05); }
        else if (ar > 0.0) { kd = kd >> 4 & 15u; sg = min(min(ar - ap, re.y - 0.25 - ar), enY); p.x = ar - ap; }
        else { bool sa = l.y > 0.0; kd = sa ? kd >> 8 & 15u : kd >> 12; float y = abs(l.y) - ab.y; sg = min(min(y - ap, (sa ? re.z : re.w) - 0.25 - y), ab.x - 0.4 - abs(l.x)); p = vec2(y - ap, l.x); }
        if (tr == 6u) p = ab.x > ab.y ? vec2(l.y + ab.y, l.x + ab.x) : l + ab; sg = min(sg, bs - 0.25); bool yesil = kd >= 5u; if (e1 < ap && tr != 6u) kd = 4u; float bh = 0.0; if (yesil) { g2 = yn(vYer.xz * 0.23); if (kd != 4u && kd < 7u) sg += (g2 - 0.5) * 0.9; bh = clamp(sg / fp + 0.5, 0.0, 1.0); if (e1 >= ap && bh < 1.0) kd = tr == 3u ? 4u : 1u; }
        vec4 bos = vec4(0.5, 0.0, 0.0, 0.5); vec3 c = vec3(0.0); uint yk_ = K.z >> 16; if (on > 0.0) yk_ = yk_ & 15u; else if (ar > 0.0) yk_ = yk_ >> 4 & 15u; else yk_ = l.y > 0.0 ? yk_ >> 8 & 15u : yk_ >> 12;
        if (bh < 1.0) {
          if (kd <= 1u) { // kilitli parke: gri, gri-bej, kızıl ya da bej
            vec4 y = yy > 0.0 ? yuzeyOku(2.0, vYer.xz, uzk) : bos; c = tp < 0.35 ? mix(vec3(0.222, 0.216, 0.208), vec3(0.285, 0.264, 0.236), tp / 0.35) : tp < 0.7 ? mix(vec3(0.285, 0.264, 0.236), vec3(0.272, 0.206, 0.172), (tp - 0.35) / 0.35) : mix(vec3(0.272, 0.206, 0.172), vec3(0.318, 0.288, 0.246), (tp - 0.7) / 0.3);
            float h = yh(floor(l / vec2(5.4, 4.2)) + float(id & 63)); c *= karo(l, 0.3, fp) * mix(1.0, h > 0.95 ? 0.84 : h < 0.05 ? 1.1 : 1.0, yki); float sr = to > 0.55 ? cz(abs(sg) - 0.3, 0.16, fp) * step(e1, 40.0) : 0.0; c *= 1.0 - 0.2 * sr * yki; c *= 1.2 * (0.86 + 0.28 * ge) * (1.0 + (y.r - 0.5) * 1.3 * yy); kEg = y.gb * 0.35;
          } else if (kd == 4u) { // derzli beton; bina dibinde tretuvar
            vec4 y = yy > 0.0 ? yuzeyOku(2.0, vYer.xz, uzk) : bos; float dz = e1 < ap ? 1.5 : 4.0; c = mix(vec3(0.262, 0.254, 0.24), vec3(0.33, 0.316, 0.29), to) * (1.0 - 0.3 * max(derz(l.x + ab.x, dz, 0.025, fp), derz(l.y + ab.y, dz, 0.025, fp))) * (0.93 + 0.14 * mix(0.5, yh(floor((l + ab) / dz)), yki)) * (0.86 + 0.28 * ge) * (1.0 + (y.r - 0.5) * 1.3 * yy); kEg = y.gb * 0.4;
          } else { // asfalt ve çizgili otopark
            vec4 y = yy > 0.0 ? yuzeyOku(3.0, vYer.xz, uzk) : bos; c = (kd == 3u ? vec3(0.226, 0.219, 0.207) : vec3(0.186, 0.18, 0.171)) * (0.92 + 0.16 * to); vec2 m = mod(p, vec2(9.0, 6.0)) - vec2(4.5, 3.0); float h = yh(floor(p / vec2(9.0, 6.0)) + float(id & 63)); if (h > 0.78) c *= mix(1.0, h > 0.89 ? 0.76 : 1.18, clamp(0.5 - max(abs(m.x) - 1.0 - 3.0 * fract(h * 31.0), abs(m.y) - 0.6 - 2.0 * fract(h * 57.0)) / fp, 0.0, 1.0) * yki);
            if (kd == 3u) { float x = mod(p.x, 17.0); x = min(x, 16.0 - x); float s = step(0.0, x) * step(x, 5.0), a = mod(p.y, 2.5) - 1.25, q = max(cz(1.25 - abs(a), 0.065, fp) * s, cz(x - 5.0, 0.065, fp) * step(abs(x - 8.0), 3.4)) * min(1.0, 0.34 / fp); c *= 1.0 - 0.3 * exp(-(a * a) * 2.2) * s * smoothstep(0.2, 0.7, yn(p * vec2(0.2, 0.4) + 9.0)); if (s < 0.5 && fp < 3.0) c *= 1.0 - 0.5 * smoothstep(0.3, 0.62, yn(p * vec2(0.9, 0.05)) * yn(p * vec2(0.24, 0.03) + 5.0)) * (1.0 - smoothstep(1.0, 3.0, fp)); c = mix(c, vec3(0.47, 0.46, 0.435), q * smoothstep(0.02, 0.4, yn(vYer.xz * 0.6) * 0.6 + y.r * 0.4)); }
            c *= (0.86 + 0.28 * ge) * (1.0 + (y.r - 0.5) * 1.4 * yy); kEg = y.gb * 0.4;
          }
        }
        if (bh > 0.0) { // bahçe: toprak, otlu toprak ya da çimen; bazılarının kenarında çit bitkisi
          float ot = yk_ == 5u ? 0.12 + 0.3 * smoothstep(0.62, 0.8, g2) : 0.85, ci = yk_ == 7u ? smoothstep(0.12, 0.5, tb * 0.7 + 0.28 + (g2 - 0.5) * 0.6) : yk_ == 6u ? smoothstep(0.55, 0.8, g2) * 0.6 : 0.0; vec4 y = yy > 0.0 ? yuzeyOku(ot > 0.5 ? 0.0 : 1.0, vYer.xz, uzk) : bos; vec3 q = mix(mix(vec3(0.24, 0.18, 0.122), vec3(0.2, 0.184, 0.092), ot * (0.55 + 0.45 * y.a)), mix(vec3(0.132, 0.154, 0.068), vec3(0.102, 0.133, 0.054), tb), ci);
          q *= (0.8 + 0.4 * ge) * (1.0 + (y.r - 0.5) * 1.6 * yy); if (yk_ == 7u && to > 0.45) q = mix(q, vec3(0.05, 0.08, 0.026) * (0.7 + 0.6 * yn(vYer.xz * 1.7)), clamp((0.42 - abs(sg - 0.75)) / max(fp, 0.12) + 0.5, 0.0, 1.0) * min(1.0, 0.9 / fp)); c = mix(c, q, bh); kEg = mix(kEg, y.gb * 0.8, bh);
          if (yk_ == 7u) { float kb = cz(sg + 0.02, 0.08, fp) * min(1.0, 0.3 / fp); c = mix(c, vec3(0.37, 0.36, 0.335), kb); c *= 1.0 - 0.3 * cz(sg - 0.2, 0.06, fp) * min(1.0, 0.2 / fp); }
        }
        { uint ks_ = l.y > 0.0 ? K.z >> 24 & 15u : K.z >> 28, kf = l.x > 0.0 ? K.z >> 16 & 15u : K.z >> 20 & 15u; if (ks_ != kf && tr != 6u && e1 > ap) c = mix(c, vec3(0.33, 0.32, 0.295), cz(abs(l.x) - ab.x, 0.09, fp) * min(1.0, 0.3 / fp)); } // yan ile ön/arka döşemenin birleştiği bordür
        // komşu parselle arada alçak bahçe duvarı (merkezde yalnız derz)
        float dk = min(bs, di - 0.12); if (dk < bs && tr < 4u && !(on > 0.0 && on > re.x - 1.0)) { float q = cz(dk, 0.12, fp) * min(1.0, 0.4 / fp); c = mix(c, vec3(0.32, 0.305, 0.28), q); } else if (m2 < 900.0) { float dv = tr < 2u && yh(vec2(float(min(id, id2)), float(max(id, id2))) * 0.013) > 0.3 ? 1.0 : 0.0; float q = cz(bs, 0.13, fp) * min(1.0, 0.4 / fp); c = mix(c, dv > 0.5 ? vec3(0.335, 0.318, 0.29) * (0.9 + 0.2 * to) : c * 0.72, q); c *= 1.0 - 0.32 * dv * cz(bs - 0.3, 0.12, fp) * min(1.0, 0.4 / fp); }
        c *= 1.0 - 0.42 * exp(-max(e1, 0.0) * 1.15) * (tr == 6u ? 0.0 : 1.0) * (1.0 - uzak); // bina dibinde temas gölgesi
        if (evren[3] > 0.0) { vec2 la = mod(l + vec2(4.0, 9.0), vec2(26.0, 22.0)) - vec2(13.0, 11.0); kGece = (0.07 + (tr == 6u ? 0.0 : (on > 0.0 ? (tr == 2u ? 1.0 : 0.6) : 0.32) * exp(-max(e1, 0.0) * 0.17)) + (tr == 6u || kd == 3u ? 0.75 : to > 0.5 ? 0.3 : 0.0) * exp(-dot(la, la) / 42.0)) * (1.0 - uzak * 0.6); } // pencere, dükkân ve avlu lambası
        kr = mix(c * uy, ort, uzak); ks = mix(ks, 0.85, uzak); kEg *= yy * (1.0 - smoothstep(120.0, 900.0, uzk));
      }
    }
  }`;
const KENT_GECE = 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.7, 0.38) * (evren[3] * yanik(vYer.xz) * (kGece * ks * 1.5 + (gc != 0u ? 0.09 * (1.0 - ks) : 0.0)));';
const KENT_RENK = 'if (ks > 0.0) { r = mix(r, kr, ks); yEgim = mix(yEgim, kEg, ks); }';
const sinir = g => [g.x0, g.z0, g.x0 + g.nx * g.adim, g.z0 + g.nz * g.adim];

export async function zeminKur(arazi, dokuYukle, ilerle = () => {}) {
  const { MER, ORT, UZK } = arazi.meta, yama = yamalar(arazi), grup = new THREE.Group(); grup.name = 'zemin';
  const [merkez, sehir, orta, uzak] = await Promise.all(['zemin_merkez.jpg', 'zemin_sehir.jpg', 'zemin_orta.jpg', 'zemin_uzak.jpg'].map(async a => { const t = await dokuYukle(a); ilerle(); return t; }));
  // kent içi parseller (orta ve üstü düzeylerde); dosya bulunamazsa eski görünüş kalır
  let kent = null; if (ayrinti.zemin) try { const y = await fetch(new URL('../veri/parsel.bin', import.meta.url)); if (!y.ok) throw 0; const v = paketAc(await y.arrayBuffer()), d = parselDoku(v); kent = { u: d.u, tanim: `\n#define GOZ ${sy(GOZ)}\n#define PB vec3(${sy(v.meta.x0)}, ${sy(v.meta.z0)}, ${sy(v.meta.ADIM)})\n#define PN ivec2(${d.boy.join(', ')})\nuniform highp usampler2D pG, pL, pK;\n${SAHA}` }; } catch { console.warn('parsel.bin yok'); }
  // yakın plan için döşenen ince ayrıntı dokusu
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14000; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.13})`; const b = 1 + Math.random() * 3; g.fillRect(Math.random() * 256, Math.random() * 256, b, b); }
  const ayr = new THREE.CanvasTexture(c); ayr.wrapS = ayr.wrapT = THREE.RepeatWrapping; ayr.anisotropy = 4;
  const malz = (u, frag, renkKod) => {
    const m = new THREE.MeshLambertMaterial({ color: '#ffffff' }); m.customProgramCacheKey = () => 'zemin' + frag + renkKod;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { ayr: { value: ayr }, sonme }); const zengin = ayrinti.zemin && renkKod.includes('yEgim'); if (zengin) s.uniforms.yuzeyD = { value: yuzeyDoku() };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vYer; uniform sampler2D ayr; ${SONME_GLSL} ${TON_GLSL} ${zengin ? YUZEY_GLSL + DOSEME_GLSL + ' vec2 yEgim = vec2(0.0);' : ''} ${frag}`).replace('#include <map_fragment>', renkKod + '\n diffuseColor.rgb = koyult(diffuseColor.rgb, 1.28, 0.78, 1.16);');
      if (renkKod.includes('kGece')) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', KENT_GECE);
      if (zengin) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + (viewMatrix * vec4(yEgim.x, 0.0, yEgim.y, 0.0)).xyz);');
    };
    return m;
  };
  const S = [-8000, -15000, 10000, 5600], MK = [-4000, -4400, 4000, 3600];
  const kutu = k => ({ value: new THREE.Vector4(k[0], k[1], 1 / (k[2] - k[0]), 1 / (k[3] - k[1])) });
  const ORTAK = 'uniform sampler2D dA, dB, dC; uniform vec4 kA, kB, kC; vec2 konum(vec4 k){ vec2 q = (vYer.xz - k.xy) * k.zw; return vec2(q.x, 1.0 - q.y); } float ic(vec2 q, float p){ vec2 e = smoothstep(vec2(0.0), vec2(p), q) * smoothstep(vec2(0.0), vec2(p), 1.0 - q); return e.x * e.y; }';
  // En yüksek düzeyde: uydu rengine göre çimen, bozkır ya da sıkışmış zemin dokusu seçilir; eğimi ışığı kırar
  const ZENGIN = `float uz = length(vViewPosition), yk = 1.0 - smoothstep(900.0, 3600.0, uz); if (yk > 0.0) { float en = max(r.r, max(r.g, r.b)), dn = min(r.r, min(r.g, r.b)), dy = (en - dn) / max(en, 1e-3), ye = smoothstep(0.02, 0.16, (r.g - max(r.r, r.b)) / max(en, 1e-3) + 0.06), be = (1.0 - smoothstep(0.16, 0.34, dy)) * (1.0 - ye); vec4 y = vec4(0.5, 0.0, 0.0, 0.5) * 0.0; if (ye > 0.01) y += yuzeyOku(0.0, vYer.xz, uz) * ye; if (be > 0.01) y += yuzeyOku(2.0, vYer.xz, uz) * be; float kl = 1.0 - ye - be; if (kl > 0.01) y += yuzeyOku(1.0, vYer.xz, uz) * kl;
    vec3 ton = mix(vec3(1.0), mix(vec3(1.12, 1.03, 0.8), vec3(0.86, 1.0, 0.86), y.a), (0.25 + 0.55 * ye) * yk); r *= ton * (1.0 + (y.r - 0.5) * 1.55 * yk); yEgim = y.gb * yk * (1.0 - smoothstep(120.0, 900.0, uz)) * mix(0.35, 0.8, ye + kl); }`;
  const AYR = ayrinti.zemin ? ZENGIN : 'float uz = length(vViewPosition); float yk = 1.0 - smoothstep(150.0, 1500.0, uz); if (yk > 0.0) { float n = texture2D(ayr, vYer.xz * 0.09).r * 0.6 + texture2D(ayr, vYer.xz * 0.013).r * 0.4; r *= 1.0 + (n - 0.5) * 1.3 * yk; }';
  const u = { dA: { value: merkez }, dB: { value: sehir }, dC: { value: orta }, kA: kutu(MK), kB: kutu(S), kC: kutu(sinir(ORT)) };
  const mSehir = malz(kent ? { ...u, ...kent.u } : u, ORTAK + ARSA + (kent ? kent.tanim : ''), `vec2 qa = konum(kA), qb = konum(kB); float ia = ic(qa, 0.02), ib = ic(qb, 0.03); vec3 r = vec3(0.0); if (ib < 1.0 && ia < 1.0) r = texture2D(dC, konum(kC)).rgb; if (ib > 0.0 && ia < 1.0) r = mix(r, texture2D(dB, qb).rgb, ib); if (ia > 0.0) r = mix(r, texture2D(dA, qa).rgb, ia); ${kent ? KENT + ' if (ks < 0.995) { r = arsaIz(r, vYer.xz, fp, max(ia, ib)); ' + AYR + ' } ' + KENT_RENK : 'r = arsa(r, max(ia, ib)); ' + AYR} diffuseColor.rgb = r;`);
  const mOrta = malz({ dC: u.dC, kC: u.kC }, ORTAK.replace('dA, dB, dC', 'dC').replace('kA, kB, kC', 'kC'), `vec3 r = texture2D(dC, konum(kC)).rgb; ${AYR} diffuseColor.rgb = r;`);
  const mUzak = malz({ dC: { value: uzak }, kC: kutu(sinir(UZK)) }, ORTAK.replace('dA, dB, dC', 'dC').replace('kA, kB, kC', 'kC'), 'diffuseColor.rgb = texture2D(dC, konum(kC)).rgb;');
  if (ayrinti.hafif) { // zayıf telefon: uzaklaştıkça seyrelen karolar, üç çizim. Yakındaki 1 km aynı ağdır: yol ve bina yere tam oturur
    const s = zeminKap(), o = zeminKap(), z = zeminKap(); zeminKaro(s, MER, arazi.merkez, { delik: yama.map(sinir), seviye: [[1, 1000], [2, 3200], [4, 1e9]], etek: 8 }); for (const y of yama) zeminKaro(s, y, y.d, { birim: 0.01, karo: 30, seviye: [[1, 220], [2, 500], [5, 1300], [15, 1e9]], etek: 3 }); zeminKaro(o, ORT, arazi.orta, { delik: [sinir(MER)], karo: 8, seviye: [[1, 7000], [2, 18000], [4, 1e9]], etek: 40 }); zeminKaro(z, UZK, arazi.uzak, { delik: [sinir(ORT)], karo: 8, seviye: [[1, 50000], [2, 1e9]], etek: 300 });
    for (const [k, m] of [[s, mSehir], [o, mOrta], [z, mUzak]]) grup.add(zeminAg(k, m)); return { grup, yukseklik: yukseklikci(arazi) };
  }
  for (const [q, m, golge] of [...ag(MER, arazi.merkez, yama.map(sinir), 44).map(q => [q, mSehir, true]), ...yama.flatMap(y => ag(y, y.d, [], 60, 0.01)).map(q => [q, mSehir, true]), ...ag(ORT, arazi.orta, [sinir(MER)], 65).map(q => [q, mOrta, false]), ...ag(UZK, arazi.uzak, [sinir(ORT)], 63).map(q => [q, mUzak, false])]) { const o = new THREE.Mesh(q, m); o.receiveShadow = golge; o.renderOrder = 3; o.matrixAutoUpdate = false; grup.add(o); }
  return { grup, yukseklik: yukseklikci(arazi) };
}
