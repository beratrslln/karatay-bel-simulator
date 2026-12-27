// İşçinin malzemesi: tek malzeme, tek çizim. Kumaşlar dokudan, bot, eldiven, örgü ve kauçuk gölgelendiricide biçimlenir.
// Gümüş bantlar gerçekten geri yansıtır: her ışık için ışığın geldiği yön ile gözün yönü arasındaki açıya bakılır (RE_Direct sarılır; oyunun far dizisi de aynı yoldan geçer).
import * as THREE from 'three'; import { DOKU_EN, DOKU_BOY } from './isci-yerlesim.js';
/** Tepe noktası: kumaş üç oturmuş biçim arasında, kemiklerin büküldüğü kadar karışır */
const TEPE_BAS = /* glsl */`
attribute vec3 fark1, fark2; attribute vec4 norm12, bol, ek; uniform vec2 oAg[5]; uniform float oFark; vec2 iW;
void iAgirlik() { iW = oAg[0] * bol.x + oAg[1] * bol.y + oAg[2] * bol.z + oAg[3] * bol.w + oAg[4] * max(0.0, 1.0 - dot(bol, vec4(1.0))); }`;
const TEPE_YER = 'vec3 transformed = position + (fark1 * iW.x + fark2 * iW.y) * oFark;';
// oUc hep 3'tür. Döngü sınırı değişken olunca Windows'taki derleyici (D3D) döngüyü açmaz; açınca bu gölgelendirici 25 saniyede derleniyor, ekran o sürede donuyordu.
// Türev ve doku okumaları da aynı nedenle dalların dışındadır.
const BAS = /* glsl */`
uniform int oUc; uniform sampler2D oInce; uniform float oKir, oIslak, oSoluk, oHiz, oGeri; uniform vec3 oBere, oAtki, oEldiven;
flat varying float vPar; varying vec3 vB; varying vec2 vU; varying float vAo;
float iPuruz, iMetal, iGeri, iTuy; vec3 iRenk;
float iS(vec3 p) { p = fract(p * vec3(0.1031, 0.11369, 0.13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
float iG(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(iS(i), iS(i + vec3(1, 0, 0)), f.x), mix(iS(i + vec3(0, 1, 0)), iS(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(iS(i + vec3(0, 0, 1)), iS(i + vec3(1, 0, 1)), f.x), mix(iS(i + vec3(0, 1, 1)), iS(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float iF(vec3 p) { float t = 0.0; for (int i = 0; i < oUc; i++) t += iG(i == 0 ? p : i == 1 ? p * 2.13 + 7.1 : p * 4.7 + 3.7) * (i == 0 ? 0.5 : i == 1 ? 0.28 : 0.22); return t; }
/** Dikiş: d eğriye uzaklık, s eğri boyunca yer (m). x yükseklik, y iplik payı */
vec2 iDik(float d, float s) { float o = smoothstep(0.0022, 0.0004, abs(d)), t = abs(fract(s / 0.0042) - 0.5) * 2.0, ip = smoothstep(0.0009, 0.0004, abs(d)) * smoothstep(0.92, 0.7, t); return vec2(ip * 0.0008 - o * 0.0005, ip); }
vec3 iElT(vec3 p) { float X = abs(p.x) - 0.520455, Y = p.y - 0.970515; return vec3(X * 0.6154 - Y * 0.7882, -(X * 0.7882 + Y * 0.6154), 0.012 - p.z); }
/** Botun dikiş eğrileri: burun, yan parça, topuk, boğaz. x yükseklik, y iplik, z çukur (renk koyulur) */
vec3 iBotD(vec3 p) {
  float X = abs(p.x) - 0.106; vec3 r = vec3(0.0); vec2 a; float d;
  d = p.z + (p.y - 0.05) * 0.5 + 0.0835; a = iDik(d - 0.0045, X + p.y); r.xy += a; a = iDik(d - 0.0085, X + p.y); r.xy += a; r.z += smoothstep(0.0035, 0.0, abs(d));
  float yb = 0.062 + 0.09 * smoothstep(-0.075, 0.015, p.z) + 0.07 * smoothstep(0.02, 0.06, p.z); d = p.y - yb; if (p.z > -0.082 && abs(X) > 0.012) { a = iDik(d + 0.0035, p.z * 1.4 + p.y); r.xy += a; a = iDik(d + 0.0075, p.z * 1.4 + p.y); r.xy += a; r.z += smoothstep(0.0025, 0.0, abs(d)) * 0.8; r.x += 0.0007 * smoothstep(0.0012, -0.0012, d); }
  d = p.z - 0.046 - (p.y - 0.06) * 0.12; if (p.y < 0.13) { a = iDik(d - 0.004, p.y); r.xy += a; r.z += smoothstep(0.0025, 0.0, abs(d)) * 0.7; }
  for (int i = 0; i < 3; i++) { d = p.y - 0.222 - float(i) * 0.0125; a = iDik(d, atan(X, p.z - 0.022) * 0.055); r.xy += a; r.x -= 0.0011 * smoothstep(0.004, 0.0, abs(d)); r.z += 0.4 * smoothstep(0.003, 0.0, abs(d)); }
  if (abs(X) < 0.0325 && p.z < 0.0) { d = abs(X) - 0.0285; if (p.y > 0.075) { a = iDik(d, p.y); r.xy += a; r.z += 0.6 * smoothstep(0.002, 0.0, abs(d + 0.0145)); r.x += 0.0009 * smoothstep(-0.0145, -0.0133, d); } }
  return r;
}
/** Dokusuz parçaların yüksekliği (m): kabartma bunun ekrandaki değişiminden çıkar */
float iH(vec3 p, vec2 u, int b) {
  if (b == 5) { float k = u.x / 0.0062, c = abs(fract(k) - 0.5) * 2.0, r = 1.0 - c * c, v = u.y / 0.0042 + abs(fract(k * 2.0) - 0.5) * 0.9 * (fract(k) < 0.5 ? 1.0 : 1.0); return r * 0.0017 + 0.0006 * abs(sin(v * 3.14159)) * (0.35 + 0.65 * r); }
  if (b == 7) { float c = abs(fract(u.x / 0.0034) - 0.5) * 2.0; return (1.0 - c * c) * 0.0008 + 0.00015 * sin(u.y * 2600.0); }
  if (b == 4) { float k = u.x / 0.0021, v = u.y / 0.0019 + abs(fract(k) - 0.5); return 0.00022 * abs(sin(v * 3.14159)) + 0.0002 * abs(sin(k * 3.14159)); }
  if (b == 6) { vec3 e = iElT(p); float kap = smoothstep(-0.0035, 0.0015, e.y + 0.007 * (iG(p * 90.0) - 0.5) + max(0.0, e.x - 0.105) * 0.2), c = abs(fract((e.z + 0.2) / 0.0024) - 0.5) * 2.0, og = (1.0 - c * c) * 0.00035 + 0.00012 * sin(e.x * 3400.0); return mix(og, 0.0007 + 0.0011 * iG(p * 330.0) + 0.0005 * iG(p * 900.0), kap); }
  if (b == 8) { vec3 d = iBotD(p); return d.x + 0.0009 * iF(p * 210.0) + 0.0016 * iG(p * vec3(60.0, 120.0, 90.0)) * smoothstep(0.03, 0.0, abs(p.z + 0.06)); }
  if (b == 9) return 0.0006 * iF(p * 260.0) - 0.001 * smoothstep(0.0012, 0.0, abs(p.y - 0.0212));
  if (b == 10) return 0.0004 * abs(sin(u.y * 1500.0 + u.x * 180.0)) + 0.0004 * abs(sin(u.y * 1500.0 - u.x * 180.0));
  if (b == 13) { vec3 q = p - vec3(-0.112, 1.318, -0.152); return -0.0012 * step(abs(q.x), 0.018) * step(abs(q.y + 0.012), 0.024) * step(0.5, fract(q.y * 230.0)); }
  return 0.0;
}
void iBoya() {
  int b = int(vPar + 0.5); vec3 p = vB; iMetal = 0.0; iGeri = 0.0; iTuy = 1.0; float n1 = iF(p * 23.0), n2 = iF(p * 95.0 + 4.0), S = 0.0;   // S: çamura açıklık
  vec4 t = texture2D(map, vU / vec2(${DOKU_EN.toFixed(2)}, ${DOKU_BOY.toFixed(2)}));
  if (b < 4) {
    iRenk = t.rgb; iGeri = t.a; iPuruz = b == 1 ? 0.62 : 0.86; if (b != 1) iRenk *= 0.86 + 0.3 * n1; else iRenk *= 0.9 + 0.2 * n1;
    iPuruz = mix(iPuruz, 0.42, iGeri); iTuy = 1.0 - iGeri; if (b == 2) S = smoothstep(0.62, 0.02, p.y) * 0.95 + 0.22 * smoothstep(0.13, 0.0, abs(p.y - 0.52)) * smoothstep(0.0, -0.05, p.z); else if (b == 0) S = 0.3 * smoothstep(1.02, 0.84, p.y) + 0.3 * smoothstep(0.4, 0.55, abs(p.x)); else if (b == 1) S = 0.36 * smoothstep(1.12, 0.9, p.y) + 0.12; }
  else if (b == 4) { iRenk = oAtki * (0.7 + 0.5 * n1) * (0.82 + 0.3 * abs(sin(vU.x * 1496.0))); iPuruz = 0.95; }
  else if (b == 5) { float c = abs(fract(vU.x / 0.0062) - 0.5) * 2.0; iRenk = oBere * (0.75 + 0.4 * n1) * (1.0 - 0.6 * c * c * c) * (0.9 + 0.25 * iS(floor(vec3(vU / vec2(0.0062, 0.0042), 1.0)))); iPuruz = 0.95; iTuy = 1.6; }
  else if (b == 6) { vec3 e = iElT(p); float kap = smoothstep(-0.0035, 0.0015, e.y + 0.007 * (iG(p * 90.0) - 0.5) + max(0.0, e.x - 0.105) * 0.2); iRenk = mix(oEldiven * (0.7 + 0.5 * n2), vec3(0.022, 0.024, 0.027) * (0.7 + 0.7 * n2), kap); iPuruz = mix(0.93, 0.62, kap); iTuy = 1.0 - kap; S = 0.27 + 0.12 * kap; }
  else if (b == 7) { iRenk = mix(oEldiven * 0.8, vec3(0.42, 0.07, 0.012), smoothstep(0.0005, 0.0, abs(abs(vU.y - 0.066) - 0.003) - 0.001)); iPuruz = 0.95; S = 0.25; }
  else if (b == 8) { vec3 d = iBotD(p); float as = smoothstep(0.5, 0.78, iF(p * 46.0 + 9.0)); iRenk = mix(vec3(0.105, 0.052, 0.022), vec3(0.175, 0.09, 0.038), n1); iRenk = mix(iRenk, vec3(0.27, 0.165, 0.09), as * (0.35 + 0.5 * smoothstep(-0.12, -0.18, p.z))); iRenk *= 1.0 - 0.62 * clamp(d.z, 0.0, 1.0); iRenk = mix(iRenk, vec3(0.34, 0.24, 0.1), clamp(d.y, 0.0, 1.0) * 0.85); if (p.y > 0.226) iRenk *= vec3(0.5, 0.5, 0.55); iPuruz = 0.56 + 0.2 * n2 + 0.1 * as; iTuy = 0.25; S = 0.95 * smoothstep(0.25, 0.015, p.y) + 0.12; }
  else if (b == 9) { iRenk = vec3(0.02, 0.018, 0.017) * (0.7 + 0.7 * n2); float w = smoothstep(0.0016, 0.0008, abs(p.y - 0.0262)) * step(0.45, fract((p.z + p.x) * 190.0)); iRenk = mix(iRenk, vec3(0.3, 0.19, 0.06), w * 0.8); iPuruz = 0.78; iTuy = 0.1; S = 1.15; }
  else if (b == 10) { iRenk = mix(vec3(0.17, 0.105, 0.035), vec3(0.025, 0.02, 0.018), step(0.72, fract(vU.y * 120.0 + vU.x * 28.0))) * (0.7 + 0.6 * n2); iPuruz = 0.9; S = 0.5; }
  else if (b == 11) { iRenk = vec3(0.3, 0.27, 0.21); iMetal = 0.9; iPuruz = 0.42; iTuy = 0.0; S = 0.3; }
  else if (b == 12) { iRenk = vec3(0.2, 0.1, 0.062) * (0.8 + 0.3 * n1); iPuruz = 0.6; iTuy = 0.2; }
  else { iRenk = vec3(0.014, 0.015, 0.017); iPuruz = 0.5; iTuy = 0.1; vec3 q = p - vec3(-0.112, 1.318, -0.152); iRenk = mix(iRenk, vec3(0.05, 0.055, 0.05), step(abs(q.x), 0.012) * step(abs(q.y - 0.032), 0.0075) * step(q.z, -0.012)); S = 0.15; }
  // toz ve çamur: ince toz her yere, kurumuş çamur sıçrama biçiminde aşağıya
  #ifndef ISCI_UZAK
  float toz = clamp(S * 1.1 + 0.1, 0.0, 1.0) * oKir * (0.45 + 0.75 * n1), si = iF(p * 58.0 + 2.0) * 0.62 + iG(p * 210.0) * 0.38, ca = smoothstep(0.0, 0.11, S * S * (0.35 + oKir * 0.85) * smoothstep(0.0, 0.12, oKir) + (n1 - 0.5) * 0.55 * min(1.0, S * 1.6) - si * 0.92 + 0.08 * oKir);
  #else
  float toz = S * oKir * 0.8, ca = smoothstep(0.35, 0.8, S * oKir * 1.3);
  #endif
  vec3 cr = mix(vec3(0.2, 0.145, 0.092), vec3(0.115, 0.078, 0.046), n2); cr = mix(cr, cr * vec3(0.42, 0.4, 0.38), oIslak); iRenk = mix(iRenk, vec3(0.235, 0.19, 0.14) * (0.8 + 0.3 * n2), min(0.62, toz * 0.6) * (1.0 - oIslak * 0.7)); iRenk = mix(iRenk, cr, ca * 0.94); iGeri *= (1.0 - ca) * (1.0 - 0.45 * toz); iPuruz = mix(iPuruz, 0.95, max(ca, toz * 0.5)); iKir = ca;
  // ıslaklık: kumaş koyulaşır, yüzü parlar; omuz ve sırt daha çok
  float is = oIslak * smoothstep(-0.25, 0.35, oIslak * 1.25 - 0.55 * n1 + 0.2 * smoothstep(0.7, 1.4, p.y)) * (1.0 - iMetal); float em = b == 9 || b == 13 || b == 12 ? 0.15 : b == 1 ? 0.35 : 0.6; iRenk *= mix(1.0, 1.0 - em, is * (1.0 - iGeri)); iPuruz = mix(iPuruz, b == 1 ? 0.24 : 0.34, is * 0.85); iTuy *= 1.0 - 0.8 * is; iIsl = is;
}`;
const KABARTMA = /* glsl */`
{ vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); int b = int(vPar + 0.5); float uz = smoothstep(7.0, 2.2, vViewPosition.z);
  vec2 s0 = dFdx(vU), s1 = dFdy(vU), dk = texture2D(roughnessMap, vU / vec2(${DOKU_EN.toFixed(2)}, ${DOKU_BOY.toFixed(2)})).xy;
  #ifndef ISCI_UZAK
  vec3 e0 = dFdx(vB), e1 = dFdy(vB); vec2 di = texture2D(oInce, vU * (b == 1 ? 44.0 : 27.0)).xy;
  #endif
  if (b < 4) { vec3 a = cross(q1, normal), c = cross(normal, q0), T = a * s0.x + c * s1.x, B = a * s0.y + c * s1.y; float d = max(dot(T, T), dot(B, B)), k = d < 1e-14 ? 0.0 : inversesqrt(d) * faceDirection;
    vec2 m = (dk - 0.5) * 2.0; m *= (1.0 - 0.35 * iIsl) * (1.0 - 0.7 * iKir) * (1.0 - 0.6 * iGeri);
    #ifndef ISCI_UZAK
    m += (di - 0.5) * 2.0 * (b == 1 ? 0.3 : 0.75) * (1.0 - iGeri) * (1.0 - 0.75 * iKir) * uz; if (iKir > 0.01) { float h = 0.0, hx = 0.0, hy = 0.0, g = dot(q0, a); for (int i = 0; i < oUc; i++) { float v = iF((i == 0 ? vB : i == 1 ? vB + e0 : vB + e1) * 240.0); if (i == 0) h = v; else if (i == 1) hx = v - h; else hy = v - h; } normal = normalize(abs(g) * normal - sign(g) * (a * hx + c * hy) * 0.0012 * iKir * uz * faceDirection); }
    #endif
    normal = normalize(normal + (T * m.x + B * m.y) * k); }
  #ifndef ISCI_UZAK
  else if (uz > 0.0 && b != 12) { float h = 0.0, hx = 0.0, hy = 0.0, kc = iKir; for (int i = 0; i < oUc; i++) { vec3 pp = i == 0 ? vB : i == 1 ? vB + e0 : vB + e1; float v = iH(pp, i == 0 ? vU : i == 1 ? vU + s0 : vU + s1, b); if (kc > 0.01) v = mix(v, iF(pp * 170.0) * 0.0017, kc * 0.8); if (i == 0) h = v; else if (i == 1) hx = v - h; else hy = v - h; }
    float en = length(e0) + length(e1); uz *= smoothstep(0.0032, 0.0008, en * (b == 5 ? 0.45 : 1.0)); vec3 a = cross(q1, normal), c = cross(normal, q0); float d = dot(q0, a); normal = normalize(abs(d) * normal - sign(d) * (hx * a + hy * c) * uz * faceDirection); }
  #endif
}`;
const GERI = /* glsl */`
void RE_Direct_Isci(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  if (iGeri > 0.004) { float a = acos(clamp(dot(directLight.direction, geometryViewDir), -1.0, 1.0)), n = max(dot(geometryNormal, directLight.direction), 0.0); reflectedLight.directSpecular += directLight.color * iGeri * smoothstep(0.03, 0.62, n) * oGeri * (16.0 * exp(-a * 26.0) + 3.2 * exp(-a * 9.0) + 2.2 * exp(-a * 1.8) / (1.0 + 2.2 * dot(directLight.color, vec3(0.3, 0.6, 0.1)))); }   // geniş pay sokak lambasında bandı seçtirir, güneşte kısılır
}
#undef RE_Direct
#define RE_Direct RE_Direct_Isci`;
const koy = (s, a, b) => { if (!s.includes(a)) throw new Error('işçi malzemesi: ' + a); return s.replace(a, b); };
/** u: işçiye özel değişkenler; uzak: ince ayrıntısı olmayan ucuz sürüm */
export function isciMalzeme(u, doku, uzak = false) {
  const m = new THREE.MeshStandardMaterial({ map: doku.renk, roughnessMap: doku.kabartma, roughness: 1, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }); m.name = 'isci'; m.customProgramCacheKey = () => 'isci' + (uzak ? 'U' : 'Y');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { oUc: { value: 3 } }); let v = s.vertexShader, f = s.fragmentShader; v = koy(v, '#include <common>', '#include <common>\nflat varying float vPar; varying vec3 vB; varying vec2 vU; varying float vAo;' + TEPE_BAS); v = koy(v, '#include <beginnormal_vertex>', /* glsl */`iAgirlik(); vec3 objectNormal; { vec4 o = norm12; vec3 a = vec3(o.xy, 1.0 - abs(o.x) - abs(o.y)), b = vec3(o.zw, 1.0 - abs(o.z) - abs(o.w)); float t = max(-a.z, 0.0); a.xy += mix(vec2(t), vec2(-t), step(0.0, a.xy)); t = max(-b.z, 0.0); b.xy += mix(vec2(t), vec2(-t), step(0.0, b.xy)); objectNormal = normalize(normal * (1.0 - iW.x - iW.y) + normalize(a) * iW.x + normalize(b) * iW.y); }`);
    v = koy(v, '#include <begin_vertex>', TEPE_YER + ' vB = position; vU = uv * 2.0; vPar = floor(ek.x * 255.0 + 0.5); vAo = dot(ek.yzw, vec3(1.0 - iW.x - iW.y, iW));'); s.vertexShader = v;
    f = koy(f, '#include <roughnessmap_pars_fragment>', '#include <roughnessmap_pars_fragment>\nfloat iKir, iIsl;' + (uzak ? '\n#define ISCI_UZAK\n' : '') + BAS + GERI); f = koy(f, '#include <map_fragment>', 'if (oSoluk < 0.995 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > oSoluk) discard; iBoya(); diffuseColor.rgb = iRenk;');
    f = koy(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = iPuruz;'); f = koy(f, '#include <metalnessmap_fragment>', 'float metalnessFactor = iMetal;'); f = koy(f, '#include <normal_fragment_maps>', KABARTMA);
    f = koy(f, '#include <aomap_fragment>', /* glsl */`{ float ao = vAo * vAo * 0.55 + vAo * 0.45, kn = pow(1.0 - clamp(dot(normal, geometryViewDir), 0.0, 1.0), 3.0) * iTuy; reflectedLight.indirectDiffuse *= ao * (1.0 + 0.9 * kn); reflectedLight.directDiffuse *= mix(0.62, 1.0, smoothstep(0.0, 0.55, vAo)) * (1.0 + 0.55 * kn); reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directSpecular *= smoothstep(0.02, 0.4, vAo); }`);
    f = koy(f, '#include <dithering_fragment>', '#include <dithering_fragment>\n if (oHiz > 1.5) gl_FragColor.a = floor(oHiz + 0.5);'); s.fragmentShader = f;
  }; return m;
}
/** Gölge haritasına çizilirken de kumaş aynı biçimi alır */
export function isciGolge(u) { const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.name = 'isci-golge'; m.customProgramCacheKey = () => 'isci-golge'; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = koy(koy(s.vertexShader, '#include <common>', '#include <common>' + TEPE_BAS), '#include <begin_vertex>', 'iAgirlik(); ' + TEPE_YER); }; return m; }
