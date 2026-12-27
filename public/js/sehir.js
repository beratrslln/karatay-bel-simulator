// Şehir: binalar, yollar, ağaçlar. Uzak binalar 2 km'lik karolarda birleşik, yakın 500 m'lik parçalar ayrıntılı ağ olarak çizilir.
import { isik, SONME_GLSL, sonme } from './atmosfer.js';
import * as THREE from 'three';
import { binaMalzemeleri } from './cephe.js';
import { Agaclar } from './agac.js';
import { yuzeyDoku, YUZEY_GLSL, DOSEME_GLSL } from './yuzey.js';
import { ayrinti, veriBirak } from './ortak.js';
import { KumeAg, GozDugumu, goz } from './eleme.js';
import { kaydir, HS } from './kume.js';
import { binaHafif, yolHafif, kutuAg, yolAgKur } from './hafif-dunya.js';

function binaGeo(g) {
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(g.p, 4)); q.setAttribute('normal', new THREE.BufferAttribute(g.nr, 4, true)); q.setAttribute('mUv', new THREE.BufferAttribute(g.u, 2)); q.setAttribute('bRenk', new THREE.BufferAttribute(g.c, 4, true)); q.setAttribute('bKat', new THREE.BufferAttribute(g.k, 4)); q.setIndex(new THREE.BufferAttribute(g.i, 1)); return q;
}
const BOS = [], OL = 0.02, V0 = new THREE.Vector3();

// Yolun, kaldırımın, refüjün ve rayın yüzeyi. Köşe verisinin anlamı sehir-isci.js içindeki yollar() başında yazılıdır.
// uzakyol.js de bu malzemeyi kullanır: `kavsak` niteliği olmayan ağda bütün kavşaklar uzak sayılır.
const YOL_TANIM = `varying vec4 vSer; varying vec3 vKav, vYp; varying vec2 vParca; ${DOSEME_GLSL}`;
const YOL_RENK = /* glsl */`
  float u = vSer.x, v = vSer.y, w = vSer.z, k = floor(vSer.w + 0.5), ek = vSer.w - k, au = abs(u), f = max(fwidth(u), 0.02), fv = max(fwidth(v), 0.02), fm = max(f, fv), son = 1.0 - smoothstep(0.25, 0.9, f), uz = length(vViewPosition);
  vec2 yer = vYp.xz + vParca; vec3 r = vec3(0.07); vec4 yz = vec4(0.5, 0.0, 0.0, 0.5); float yk = 0.0, nk = 0.0, egim = 0.4;
  bool asf = k < 6.5 || k == 21.0, cim = k == 22.0 && ek < 0.2 && w > 1.1;
  #ifdef ZENGIN
    yk = 1.0 - smoothstep(700.0, 2600.0, uz); nk = 1.0 - smoothstep(110.0, 420.0, uz);
    if (yk > 0.0) yz = yuzeyOku(asf ? 3.0 : cim ? 0.0 : k == 10.0 || k == 15.0 || k == 16.0 || k == 17.0 || k == 20.0 ? 1.0 : 2.0, yer, uz);
  #endif
  if (asf) {
    // asfalt: yeni ve işlek yol koyu, sokak arası yıpranmış
    r = vec3(1.03, 1.0, 0.965) * (k < 0.5 || k == 6.0 ? 0.058 : k < 1.5 ? 0.062 : k < 2.5 ? 0.066 : k < 3.5 ? 0.071 : k < 4.5 || k == 21.0 ? 0.078 : 0.086);
    r *= (0.9 + 0.2 * mix(0.5, yn(yer * 0.045), 1.0)) * (1.0 + (yz.r - 0.5) * 1.45 * yk);
    bool cizgili = k < 3.5 || k == 6.0, tek = ek < 0.2, kent = mod(ek + 0.001, 0.25) > 0.06;
    float ns = max(1.0, floor((2.0 * w - 1.0) / 3.2 + 0.45)), sg = (2.0 * w - 1.0) / ns, a = mod(u + w - 0.5, sg), sno = floor((u + w - 0.5) / sg);
    if (k != 21.0) {
      // tekerlek izi, şerit ortasında yağ
      float an = a / sg, iz = exp(-pow((an - 0.24) * 8.0, 2.0)) + exp(-pow((an - 0.76) * 8.0, 2.0)), yag = exp(-pow((an - 0.5) * 7.0, 2.0)); if (cizgili) r *= 1.0 + (0.12 * iz - 0.15 * yag) * max(yk, 0.4);
      // kazı yaması: şerit içinde dikdörtgen, çevresi koyu dikişli
      vec2 h = vec2(floor(v / 13.0), sno); float s1 = yh(h + w), s2 = yh(h + 3.7);
      if (s1 > (k < 1.5 ? 0.9 : 0.76) && son > 0.0) { vec2 m = vec2(mod(v, 13.0) - 6.5 - (s2 - 0.5) * 4.0, a - sg * 0.5), b = vec2(0.8 + 3.2 * fract(s1 * 37.0), sg * (0.18 + 0.3 * fract(s2 * 53.0))), d = abs(m) - b; float ic = max(d.x, d.y); r *= mix(1.0, s2 > 0.45 ? 0.7 : 1.2, 1.0 - smoothstep(0.0, fm, ic)); r *= 1.0 - 0.4 * cz(ic, 0.05, fm) * son; }
      // ziftle kapatılmış çatlak: enine ve boyuna
      if (nk > 0.0) { float dal = (yn(vec2(u * 0.9, floor(v / 19.0))) - 0.5) * 1.8, e = cz(mod(v + dal, 19.0) - 9.5, 0.035, fv) * step(0.45, yh(vec2(floor((v + dal) / 19.0), w))) * step(yh(vec2(floor(v / 19.0), 2.0)) * 1.2 - 0.6, u / w + 0.3), b = cz(a - 0.12 + (yn(vec2(v * 0.35, sno)) - 0.5) * 0.3, 0.03, f) * step(0.6, yn(vec2(v * 0.03, sno + 5.0))); r *= 1.0 - 0.5 * max(e, b) * nk;
        // rögar kapağı
        vec2 ro = vec2(mod(v, 34.0) - 17.0 - 6.0 * yh(vec2(floor(v / 34.0), w)), u - w * (yh(vec2(floor(v / 34.0), 9.0)) - 0.5)); float rd = length(ro); if (k < 5.5 && rd < 0.8) r = mix(r, vec3(0.05, 0.047, 0.044) * (0.8 + 0.5 * step(0.5, fract(ro.x * 9.0))), (1.0 - smoothstep(0.32, 0.32 + fm, rd)) * nk) * (1.0 - 0.35 * cz(rd - 0.38, 0.05, fm) * nk); }
      // kenarda biriken toz
      r = mix(r, vec3(0.085, 0.072, 0.056), 0.45 * smoothstep(w - 0.9, w - 0.05, au) * (0.5 + 0.5 * yn(vec2(v * 0.4, u))));
      if (k < 0.5 && au > w) r = mix(r, vec3(0.074, 0.067, 0.058), 0.55);          // emniyet şeridi daha az geçilir
    } else { r = mix(r, vec3(0.085, 0.072, 0.056), 0.4 * (1.0 - smoothstep(0.0, 1.2, u))); r = mix(r, vec3(0.215, 0.208, 0.195), 1.0 - smoothstep(0.17, 0.17 + f, u)); }
    if (cizgili) {
      float g = vKav.z, asn = 1.0; 
      #ifdef ZENGIN
        asn = mix(1.0, smoothstep(0.24, 0.6, yz.r * 0.55 + yn(yer * 2.3) * 0.3 + yn(vec2(v * 0.06, sno)) * 0.25), 0.8);
      #endif
      vec3 boya = vec3(0.45, 0.44, 0.41); float cl = 0.0;
      float sag = u < 0.0 ? vKav.y : vKav.x, orta = max(vKav.x, vKav.y), kd = (k < 0.5 ? 0.075 : 0.06);
      // kenar çizgisi: çevre yolunda düz, katılma ağzında kısa kesikli; bordürlü sokakta yok
      float kn = cz(au - (w - 0.3), kd, f) * max(smoothstep(0.0, 1.2, sag), k < 0.5 ? step(fract(v / 2.0), 0.5) * step(-43.0, sag) : 0.0); if (kent && k > 0.5) kn *= k < 1.5 ? 0.55 : 0.0;
      if (tek && u > 0.0 && k < 1.5) boya = mix(boya, vec3(0.46, 0.35, 0.12), step(w - 1.0, u));     // refüj yanında sarımsı iç çizgi
      cl = kn;
      // şerit çizgisi: kesik; yaya geçidine yaklaşırken düz. İki yönlü ana yolun ortası çift düz çizgi
      float per = k < 0.5 ? 12.0 : k < 2.5 ? 9.0 : 8.0, dolu = max(mix(step(fract(v / per), 0.38), 0.38, smoothstep(per * 0.15, per * 0.5, fv)), step(g, 26.0)), ks = smoothstep(0.0, 1.0, orta) * step(4.9, g), se = cz(min(a, sg - a), 0.055, f) * step(au, w - 0.5 - sg * 0.5) * dolu;
      if (!tek && k < 2.5) se = max(se * step(0.6, au), cz(au - 0.13, 0.055, f));
      cl = max(cl, se * ks);
      // yaya geçidi ve dur çizgisi
      if (g > 0.6 && g < 6.5) { float yn1 = dFdx(g) * dFdx(v) + dFdy(g) * dFdy(v), bant = smoothstep(0.9, 0.9 + fv, g) * (1.0 - smoothstep(3.9, 3.9 + fv, g)) * step(au, w - 0.25), b = abs(fract(u / 1.0) - 0.5); cl = max(cl, bant * mix(1.0 - smoothstep(0.25, 0.25 + f, b), 0.5, smoothstep(0.4, 1.0, f))); float yan = yn1 < 0.0 ? step(u, tek ? w : -0.1) : tek ? 0.0 : step(0.1, u); cl = max(cl, cz(g - 5.1, 0.2, fv) * yan * step(au, w - 0.3)); }
      r = mix(r, boya, cl * asn * son * 0.9);
    }
  } else if (k == 14.0) {
    // kaldırım: bordür taşı, karo, ana caddede sarı hissedilebilir şerit
    float en = ek * 10.0, q = au - w, sc = yh(vec2(floor(v / 47.0), floor(w * 7.0) + step(0.0, u) * 3.0)); vec3 kr = mix(vec3(0.15, 0.145, 0.137), mix(vec3(0.178, 0.161, 0.138), vec3(0.166, 0.121, 0.1), step(0.8, sc)), smoothstep(0.35, 0.5, sc));
    r = kr * karo(vec2(v, q), sc > 0.5 ? 0.4 : 0.3, fm) * (0.86 + 0.28 * yn(yer * 0.35)) * (1.0 + (yz.r - 0.5) * 1.1 * yk);
    vec2 yh1 = floor(vec2(v / 5.0, 0.0)); float ym = yh(yh1 + w); if (ym > 0.84) r *= mix(1.0, ym > 0.92 ? 0.66 : 1.16, son);
    if (en > 3.0) { float s = cz(q - 1.05, 0.17, f); r = mix(r, vec3(0.2, 0.135, 0.032) * (1.0 - 0.3 * derz(v, 0.35, 0.02, fv)), s * 0.75 * son); }
    r = mix(r, vec3(0.215, 0.208, 0.195) * (1.0 - 0.45 * derz(v, 0.8, 0.018, fv)) * (0.8 + 0.4 * yh(vec2(floor(v / 0.8), 1.0)) * son + 0.2 * (1.0 - son)), 1.0 - smoothstep(0.2, 0.2 + f, q)); r *= 1.0 - 0.5 * cz(q + 0.02, 0.05, f); r *= 1.0 - 0.3 * smoothstep(en - 0.35, en, q);
  } else if (k == 22.0) {
    // kent refüjü: bordürlü çimen; dar olan ya da içinden tramvay geçen taş döşeli
    if (cim) { float ta = yn(vec2(v * 0.13, w)); r = mix(vec3(0.036, 0.06, 0.017), vec3(0.075, 0.066, 0.032), smoothstep(0.55, 0.85, yn(yer * 0.21) * 0.6 + yz.a * 0.5)) * (1.0 + (yz.r - 0.5) * 1.5 * yk); egim = 0.8; if (w > 1.7) { float cal = smoothstep(0.62, 0.7, ta) * (1.0 - smoothstep(0.35, 0.45, abs(u - w + 0.7) / 1.4 + (yn(yer * 1.7) - 0.5) * 0.3)); r = mix(r, mix(vec3(0.03, 0.052, 0.018), vec3(0.16, 0.03, 0.035), step(0.72, yh(floor(yer * 1.6))) * step(0.8, ta)) * (0.6 + 0.8 * yn(yer * 3.0)), cal); } }
    else r = vec3(0.155, 0.147, 0.135) * karo(vec2(v, u), 0.4, fm) * (0.85 + 0.3 * yn(yer * 0.4)) * (1.0 + (yz.r - 0.5) * 1.1 * yk);
    r = mix(r, vec3(0.215, 0.208, 0.195) * (1.0 - 0.45 * derz(v, 0.8, 0.018, fv)) * (0.85 + 0.3 * yh(vec2(floor(v / 0.8), 4.0))), 1.0 - smoothstep(0.24, 0.24 + f, u)); r *= 1.0 - 0.45 * cz(u, 0.05, f);
  } else if (k == 17.0 || k == 20.0) {
    float ot = smoothstep(0.42, 0.68, yn(yer * 0.17) * 0.55 + yz.a * 0.45 + (k == 20.0 ? 0.08 : 0.0)); r = mix(vec3(0.142, 0.112, 0.08), vec3(0.098, 0.094, 0.043), ot) * (0.84 + 0.32 * yn(yer * 0.6)) * (1.0 + (yz.r - 0.5) * 1.5 * yk); egim = 0.8; if (k == 17.0) r = mix(vec3(0.112, 0.1, 0.084) * (0.8 + 0.4 * yn(yer * 5.0) * son), r, smoothstep(0.1, 0.8, au - w - (yn(yer * 0.7) - 0.5) * 0.8));
  } else if (k == 16.0) {
    // dolgu şevi: üstte banket tozu, aşağıda kuru ot; yağmur eğim boyunca iz açar. u üst kenardan uzaklık, w şevin yüksekliği
    float as = smoothstep(0.1, 0.9, u / max(w, 0.4) + (yn(yer * 0.45) - 0.5) * 0.7) * step(0.01, w), oy = smoothstep(0.62, 0.86, yn(vec2(v * 0.75, u * 0.09))) * smoothstep(0.4, 2.0, w); r = mix(vec3(0.212, 0.16, 0.106), mix(vec3(0.224, 0.154, 0.07), vec3(0.176, 0.136, 0.058), smoothstep(0.45, 0.75, yn(yer * 0.13))), as); r = mix(r, vec3(0.184, 0.122, 0.072), oy * 0.6); r *= (0.84 + 0.32 * yn(yer * 1.1)) * (1.0 + (yz.r - 0.5) * 1.5 * yk); egim = 0.8;
  } else if (k == 15.0) {
    // yapımı süren yol: sıkıştırılmış stabilize, kamyon izleri; kenarda gevşek toprak yığını
    float ge = smoothstep(w - 0.6, w + 0.9, au + (yn(yer * 0.5) - 0.5) * 1.4), dal = (yn(vec2(v * 0.02, w)) - 0.5) * 2.2, iz = 0.0; for (int i = 0; i < 4; i++) { float o = (float(i) - 1.5) * w * 0.44 + dal * (i == 1 ? -0.6 : 1.0); iz = max(iz, max(cz(u - o - 0.95, 0.24, 0.3 + f), cz(u - o + 0.95, 0.24, 0.3 + f)) * (0.45 + 0.55 * yn(vec2(v * 0.03, float(i) * 7.0)))); }
    r = vec3(0.178, 0.136, 0.094) * (0.86 + 0.28 * yn(yer * 0.06)); r *= 1.0 - 0.3 * iz; r = mix(r, vec3(0.15, 0.134, 0.11), 0.6 * smoothstep(0.55, 0.75, yn(vec2(v * 0.012, u * 0.12)))); r = mix(r, vec3(0.142, 0.094, 0.057) * (0.72 + 0.56 * yn(yer * 0.9)), ge); r *= 1.0 + (yz.r - 0.5) * 1.6 * yk; egim = 0.7;
  } else if (k == 7.0) { r = vec3(0.178, 0.161, 0.136) * karo(vec2(v, u), 0.5, fm) * (1.0 + (yz.r - 0.5) * yk); r = mix(r, vec3(0.1, 0.09, 0.078), cz(au - (w - 0.35), 0.14, f) * son * 0.7); }
  else if (k == 8.0) { r = vec3(0.176, 0.158, 0.132) * karo(vec2(v, u), 0.4, fm) * (1.0 + (yz.r - 0.5) * yk) * (1.0 - 0.35 * cz(au - w + 0.06, 0.05, f)); }
  else if (k == 9.0) { r = vec3(0.158, 0.056, 0.041) * (0.9 + 0.2 * yn(yer * 0.4)) * (1.0 + (yz.r - 0.5) * yk); float kn = max(cz(au - w + 0.12, 0.05, f), cz(u, 0.045, f) * step(fract(v / 3.0), 0.4)); r = mix(r, vec3(0.4, 0.39, 0.36), kn * son * 0.6); }
  else if (k == 10.0) { r = mix(vec3(0.165, 0.128, 0.088), vec3(0.1, 0.092, 0.045), 0.7 * cz(u, 0.3, 0.4) + 0.5 * smoothstep(w - 0.6, w, au)) * (1.0 + (yz.r - 0.5) * 1.5 * yk); egim = 0.8; }
  else if (k == 11.0 || k == 12.0) { r = k < 11.5 ? vec3(0.165, 0.143, 0.12) : vec3(0.15, 0.143, 0.133); r *= (0.85 + 0.3 * mix(yh(floor(yer * 7.0)), 0.5, smoothstep(0.05, 0.2, fm))) * (1.0 + (yz.r - 0.5) * yk); float tr = step(fract(v / 0.65), 0.4) * cz(u, 1.25, f) * son; r = mix(r, k < 11.5 ? vec3(0.215, 0.2, 0.18) : r * 0.86, tr); r = mix(r, vec3(0.27, 0.262, 0.255), cz(au - 0.72, 0.05, f) * (0.35 + 0.65 * son)); }
  else if (k == 18.0) r = vec3(0.27, 0.275, 0.28) * (u < 0.1 ? 0.55 : 0.62 + 0.5 * abs(sin((u - 0.42) * 19.0))) * (0.9 + 0.2 * yh(vec2(floor(v / 4.0), 2.0)));
  else if (k == 19.0) r = vec3(0.205, 0.2, 0.19) * (0.78 + 0.34 * yn(vec2(v * 1.3, u * 4.0))) * (1.0 - 0.5 * derz(v, 4.0, 0.03, fv)) * (0.7 + 0.4 * smoothstep(0.0, 0.5, u));
  else r = vec3(0.225, 0.22, 0.208) * (0.85 + 0.3 * yn(vYp.xy * 0.7 + vYp.z));
  #ifdef ZENGIN
    yEgim = yz.gb * egim * yk * (1.0 - smoothstep(60.0, 420.0, uz));
  #endif
  diffuseColor.rgb = r;`;

function yolMalzemesi() {
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), Z = ayrinti.yuksek; m.customProgramCacheKey = () => 'yol' + Z;
  m.onBeforeCompile = s => {
    if (Z) s.uniforms.yuzeyD = { value: yuzeyDoku() }; s.uniforms.sonme = sonme;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 serit; attribute vec4 kavsak; varying vec4 vSer; varying vec3 vKav, vYp; varying vec2 vParca;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSer = serit; vKav = 600.0 - kavsak.xyz * 0.04; vYp = position; vParca = modelMatrix[3].xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (Z ? '#define ZENGIN\n' + YUZEY_GLSL + ' vec2 yEgim = vec2(0.0);\n' : '') + SONME_GLSL + YOL_TANIM).replace('#include <map_fragment>', YOL_RENK)
      // yatay yüzeyde normal yukarıdır; duvar, korkuluk ve toprak yığınında yüzeyin kendisinden bulunur
      .replace('#include <normal_fragment_begin>', `float faceDirection = 1.0; vec3 normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); if (k == 13.0 || k == 16.0 || k == 18.0 || k == 19.0 || (k == 15.0 && au > w)) normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); ${Z ? 'normal = normalize(normal + (viewMatrix * vec4(yEgim.x, 0.0, yEgim.y, 0.0)).xyz);' : ''} vec3 nonPerturbedNormal = normal;`)
      // gece: yol lambalarının ışığı
      .replace('#include <emissivemap_fragment>', '{ float lg = k < 3.5 || k == 6.0 ? 2.6 : k < 7.5 || k == 21.0 ? 1.5 : k == 12.0 || k == 14.0 || k == 22.0 ? 1.3 : 0.0; if (lg > 0.0) { float a = mod(vSer.y, 32.0) - 16.0; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.68, 0.34) * evren[3] * yanik(vSisIsin.xz + cameraPosition.xz) * (exp(-(a * a) / 60.0) * 0.5 + 0.35) * lg; } }');
  };
  return m;
}

export class Sehir {
  /** hazir: önceki açılıştan kalan veriler (hazir.js); varsa bina, yol ve ağaçlar yeniden hesaplanmaz */
  constructor(ayar, hazir = null) {
    this.grup = new THREE.Group(); this.grup.name = 'sehir'; this.grup.add(new GozDugumu()); this.ayar = ayar; this.hazir = hazir; [this.malz, this.malzUzak] = binaMalzemeleri(hazir, ayar.hafif ? binaHafif : null); this.ince = new Map(); this.bekleyen = 0; this.cizgiler = []; this.tramlar = []; this.sayac = 0;
  }
  async kur({ kok = new URL('../veri/', import.meta.url).href, haric = [], agacYok = [], yolYok = [], ilerle = () => {} }) {
    const hafif = !!this.ayar.hafif, ON = hafif ? 'sehir-hafif:' : 'sehir:', AD = ['binalar', ...(hafif ? ['kutular'] : []), 'yollar', 'agaclar', 'carpisma'], isle = m => { if (m.is === 'kutular') { this.kutular = kutuAg(m, this.malzUzak, this.ayar.kutuUzak); this.grup.add(this.kutular); } else if (m.is === 'binalar') this._binalar(m); else if (m.is === 'yollar') this._yollar(m); else if (m.is === 'agaclar') this._agaclar(m.s); else this._carpisma(m.c); }, h = this.hazir;
    if (h) { this.agacSakli = await h.oku('agac'); const l = await Promise.all(AD.map(a => h.oku(ON + a))); if (l.every(Boolean)) { for (const m of l) { isle(m); await new Promise(r => setTimeout(r)); } ilerle(1); this._isciAc(e => { if (e.data.is === 'ince') this._ince(e.data); }); this.isci.postMessage({ is: 'kur', kok, haric, agacYok, yolYok, yalnizInce: true }); return this; } }
    this._isciAc(null); return new Promise((tamam, hata) => {
      let kalan = AD.length; const bitti = () => { if (!--kalan) tamam(this); };
      this.isci.onerror = e => hata(new Error('Şehir işçisi: ' + (e.message || 'yüklenemedi')));
      this.isci.onmessage = e => {
        const m = e.data;
        if (m.is === 'ilerle') ilerle(m.oran); else if (AD.includes(m.is)) { h?.sakla(ON + m.is, m); isle(m); bitti(); } else if (m.is === 'ince') this._ince(m);
      };
      this.isci.postMessage({ is: 'kur', kok, haric, agacYok, yolYok, hafif });
    });
  }
  _isciAc(al) { this.isci = new Worker(new URL('./sehir-isci.js', import.meta.url), { type: 'module' }); this.isci.onmessage = al; }
  _binalar({ karolar, ufuk }) {
    goz.ortucu(ufuk); this.parca = new Map(); this.karolar = [];
    for (const k of karolar) { const karo = { o: this._binaAg(k, k, 0.04, this.malzUzak), uzak: null }; for (const p of k.parca) this.parca.set(p.no, { karo, x: p.x, y: p.y, z: p.z, bas: p.bas, adet: p.adet }); if (k.uzak) { karo.uzak = this._binaAg(k.uzak, k.uzak, 0.04, this.malzUzak); karo.uzak.visible = false; } this.karolar.push(karo); }
  }
  /** g: işçinin köşe verisi ve kümeleri (dünya konumunda), yer: ağın sıfır noktası, olcek: konum birimi (m) */
  _binaAg(g, { x, y, z }, olcek, malz) {
    const q = binaGeo(g), H = g.hucre, B = q.boundingBox = new THREE.Box3(); for (let a = 0; a < H.length; a += HS) { B.min.min(V0.fromArray(H, a + 3)); B.max.max(V0.fromArray(H, a + 6)); } B.min.sub(V0.set(x, y, z)).divideScalar(olcek); B.max.sub(V0).divideScalar(olcek); q.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
    const o = new KumeAg(q, malz, { k: g.kume, h: H }, { ayrintiUzak: 420, arka: true }); veriBirak(q); o.scale.setScalar(olcek); o.position.set(x, y, z); o.updateMatrix(); o.matrixAutoUpdate = false; o.castShadow = o.receiveShadow = true; this.grup.add(o); if (this.ayar.hafif) o.updateMatrixWorld(true); return o;
  }
  _yollar({ parcalar, cizgiler, tramlar }) {
    this.cizgiler = cizgiler; this.tramlar = tramlar; const m = this.yolMalz = this.ayar.hafif ? yolHafif() : yolMalzemesi(); this.yolParca = []; if (this.ayar.hafif) { this.yolAg = yolAgKur(parcalar, m, this.ayar.yolAna[0]); this.grup.add(this.yolAg); return; }
    for (const p of parcalar) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.p, 3)); g.setAttribute('serit', new THREE.BufferAttribute(p.b, 4)); if (p.k) g.setAttribute('kavsak', new THREE.BufferAttribute(p.k, 4)); g.setIndex(new THREE.BufferAttribute(p.i, 1)); g.computeBoundingSphere(); veriBirak(g); const o = new KumeAg(g, m, { k: p.kume, h: p.hucre }); o.position.set(p.ox, p.oy, p.oz); o.updateMatrix(); o.matrixAutoUpdate = false; o.receiveShadow = true; o.renderOrder = p.k ? 1 : 1.5; this.grup.add(o); this.yolParca.push(o); }
  }
  _agaclar(s) { this.agaclar = new Agaclar(this.grup, this.ayar, this.agacSakli, this.hazir && (v => this.hazir.sakla('agac', v))); this.agaclar.kur(s); }
  _carpisma(c) { this.carp = c; this.carpKare = new Map(); for (let i = 0; i < c.length / 7; i++) { if (c[i * 7] > 1e8) continue; const k = Math.floor(c[i * 7] / 100) * 65536 + Math.floor(c[i * 7 + 1] / 100); let l = this.carpKare.get(k); if (!l) this.carpKare.set(k, l = []); l.push(i); } }
  /** (x,z) üstündeki en yüksek bina tepesi; yoksa -Infinity */
  tepe(x, z) { let h = -Infinity; const a = Math.floor(x / 100), b = Math.floor(z / 100), c = this.carp; if (!c) return h; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of this.carpKare.get((a + i) * 65536 + b + j) || BOS) { const o = k * 7, dx = x - c[o], dz = z - c[o + 1]; if (c[o + 5] <= h || dx * dx + dz * dz > c[o + 2] * c[o + 2] + c[o + 3] * c[o + 3]) continue; const cs = Math.cos(c[o + 4]), sn = Math.sin(c[o + 4]); if (Math.abs(dx * cs + dz * sn) < c[o + 2] && Math.abs(-dx * sn + dz * cs) < c[o + 3]) h = Math.max(h, c[o + 5]); } return h; }
  _ince({ no, g }) {
    this.bekleyen--; const k = this.ince.get(no); if (!k) return; if (!g) { k.bos = true; return; }
    const w = kaydir({ k: g.kume, h: g.hucre }, g.ox, g.oy, g.oz); g.kume = w.k; g.hucre = w.h; k.o = this._binaAg(g, { x: g.ox, y: g.oy, z: g.oz }, OL, this.malz); if (this.ayar.hafif) k.o.visible = false; /* bir sonraki seçimde kaba parçayla aynı anda değişir */ else this._goster(no, true); this.golgeYenile ||= true;
  }
  /** Ayrıntılısı çizilen parçanın kaba hücreleri karoda kapanır */
  _goster(no, ince) { const k = this.ince.get(no), p = this.parca.get(no); if (k?.o) k.o.visible = ince; if (p) { const o = p.karo.o; o.kapali ||= new Uint8Array(o.H.length / HS); o.kapali.fill(ince && k?.o ? 1 : 0, p.bas, p.bas + p.adet); } }
  /** Hafif düzeyler: yakındaki 500 m'lik parçalar çatılı ve pencereli ağdan (en yakındakiler istenirse ayrıntılı), gerisi tek ağdaki kutulardan çizilir */
  _hafifGuncelle(kam) {
    const { x, z, y } = kam.position, a = this.ayar, R = a.incelik, adaylar = []; let enY = 1e9, yer = 0; for (const k of this.karolar) { k.ac = false; k.o.kapali ||= new Uint8Array(k.o.H.length / HS).fill(1); }
    for (const [no, p] of this.parca) {
      const d = Math.hypot(p.x - x, p.z - z, (p.y - y) * 0.7); if (d < enY) { enY = d; yer = p.y; } let k = this.ince.get(no); if (R > 0 && d < R) { if (!k) adaylar.push([d, no]); } else if (k && d > R * 1.35) { if (k.o) { this.grup.remove(k.o); k.o.geometry.dispose(); } this.ince.delete(no); k = null; }
      const ince = !!k?.o, yakin = !ince && d < a.binaYakin * (p.yakin ? 1.08 : 1); if (k?.o) k.o.visible = true; if (yakin !== p.yakin) { p.yakin = yakin; p.karo.o.kapali.fill(yakin ? 0 : 1, p.bas, p.bas + p.adet); } if (yakin) p.karo.ac = true; const s = this.kutular?.sira.get(no); if (s !== undefined) { const v = yakin || ince ? 1 : 0; if (this.kutular.kapaliH[s] !== v) { this.kutular.kapaliH[s] = v; goz.bayat(); } }
    }
    adaylar.sort((p, q) => p[0] - q[0]); for (const [, no] of adaylar) { if (this.bekleyen >= 1) break; this.bekleyen++; this.ince.set(no, { o: null }); this.isci.postMessage({ is: 'ince', no }); }
    for (const k of this.karolar) k.o.visible = k.ac; const K = this.kutular, u = Math.round(Math.min(1, Math.max(0, (y - yer - 60) / 200)) * 4) / 4; if (K && K.yuksek !== u) { K.yuksek = u; for (let s = 11; s < K.dilim.length; s += 12) K.dilim[s] = a.kutuUzak[2] * (1 + u); goz.bayat(); } this.agaclar?.guncelle(kam.position, a);
  }
  /** Her karede çağrılır; işi karelere böler */
  guncelle(kam) {
    const { x, z, y } = kam.position, a = this.ayar; if (!this.parca || this.sayac++ % 6) return; if (a.hafif) return this._hafifGuncelle(kam);
    const R = a.incelik, adaylar = [];
    for (const [no, p] of this.parca) { const d = Math.hypot(p.x - x, p.z - z, (p.y - y) * 0.7), k = this.ince.get(no); if (k?.o) k.o.material = d - 150 > R * 0.4 ? this.malzUzak : this.malz; if (d < R) { if (!k) adaylar.push([d, no]); else k.son = this.sayac; } else if (k && d > R * 1.35) { if (k.o) { this._goster(no, false); this.grup.remove(k.o); k.o.geometry.dispose(); } this.ince.delete(no); } }
    adaylar.sort((p, q) => p[0] - q[0]); for (const [, no] of adaylar) { if (this.bekleyen >= 2) break; this.bekleyen++; this.ince.set(no, { o: null }); this.isci.postMessage({ is: 'ince', no }); }
    for (const k of this.karolar) { const s = k.o.geometry.boundingSphere, d = Math.hypot(k.o.position.x - x, k.o.position.y - y, k.o.position.z - z) - s.radius * 0.04; const u = d > a.binaUzak && !!k.uzak; k.o.visible = !u; if (k.uzak) k.uzak.visible = u && d < a.binaSon; }
    for (const o of this.yolParca) { const d = Math.hypot(o.position.x - x, o.position.y - y, o.position.z - z) - o.geometry.boundingSphere.radius; o.visible = d < a.yolUzak; }
    this.agaclar?.guncelle(kam.position, a);
  }
}
