// Yakındaki sivillerin yerdeki gölgesi ve ayak dibi karaltısı. Oyunun gölge haritaları kişi için kabadır (bir göz 'yüksek' düzeyde 90, 'gerçek' düzeyde 18 cm): kişiler gölgesiz, havada duruyor gibi kalırdı.
// En yakın 32 kişinin güneşten görünen karaltısı tek dokunun gözlerine çizilir (bir göz yaklaşık 1,3 cm), sonra yere birer dörtgenle serilir. Gövdeden uzaklaştıkça kenar yumuşar; binanın gölgesinde kalan yerde yalnız ayak dibi kararır.
import * as THREE from 'three';
import { isik, tepeD } from './atmosfer.js'; import { SivilAg, SIVIL_DEGER, KOSE, ISLE, TEK_GOLGE } from './sivil.js';
export const GOLGE_KISI = 32, GOLGE_UZAK = 36; const GX = 16, GY = 2, EN = 128, BOY = 192, YAN = 0.86, ALT = -0.62, UST = 1.98;
const D = v => ({ value: v }), S3 = new THREE.Vector3(), RENK = new THREE.Color(), say = v => v.toFixed(4);
const DIP = /* glsl */`uniform highp usampler2D liste; uniform highp sampler2D veri; uniform vec4 egim[${GOLGE_KISI}]; uniform vec3 sag, ust, yon; `;
export class SivilGolge {
  /** veri: kişilerin karttaki dizisi; n: kişi sayısı; grup: dörtgenlerin ekleneceği yer */
  constructor(veri, n, grup) {
    this.rt = null; this.sahne = new THREE.Scene(); this.sahne.matrixWorldAutoUpdate = false; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.kam.matrixWorldAutoUpdate = false; this.no = []; this.uz = [];
    const U = this.u = { sag: D(new THREE.Vector3(1, 0, 0)), ust: D(new THREE.Vector3(0, 1, 0)), yon: D(isik.yon.value), kalan: D(new THREE.Vector3(1, 1, 1)), guc: D(0), t: D(null), veri: D(veri), liste: D(null), egim: D(Array.from({ length: GOLGE_KISI }, () => new THREE.Vector4())) };
    const s = this.siluet = new SivilAg(veri, new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, uniforms: { ...SIVIL_DEGER, sag: U.sag, ust: U.ust },
      vertexShader: `#include <common>\n#include <batching_pars_vertex>\n${KOSE}\nuniform vec3 sag, ust; varying vec2 vH;\nvoid main() { ${ISLE}\n vec3 d = mat3(batchingMatrix) * sP; vH = vec2(dot(d, sag) / ${say(YAN)}, (dot(d, ust) - ${say(ALT)}) / ${say(UST - ALT)} * 2.0 - 1.0); vec2 g = vec2(gl_DrawID % ${GX}, gl_DrawID / ${GX}); gl_Position = vec4((g + vH * 0.5 + 0.5) / vec2(${say(GX)}, ${say(GY)}) * 2.0 - 1.0, 0.5, 1.0); }`,
      fragmentShader: 'varying vec2 vH; void main() { if (max(abs(vH.x), abs(vH.y)) > 0.97) discard; gl_FragColor = vec4(1.0); }' }), n, () => {}); s.receiveShadow = false; s.name = 'sivil-siluet'; U.liste.value = s._indirectTexture; this.sahne.add(s);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; const lu = THREE.UniformsUtils.clone(THREE.UniformsLib.lights);
    const m = this.ag = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'sivil-golge', lights: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...lu, ...SIVIL_DEGER, ...U, tepeD: D(tepeD) },
      vertexShader: `#include <common>\n${DIP}uniform highp sampler2D sHar; uniform vec2 sBoy; uniform vec3 sAyak[20]; varying vec3 vYer; varying vec2 vB, vG; flat varying vec4 vA0, vA1; flat varying vec3 vK; flat varying vec2 vY;
vec3 kemik(vec4 a, float k, vec3 p) { vec3 r = vec3(0.0); vec2 u = 1.0 / sBoy; float x = a.x + k * 3.0; for (int i = 0; i < 2; i++) { float w = i == 0 ? 1.0 - a.w : a.w; if (w < 0.001) continue; float y = i == 0 ? a.y : a.z; for (int j = 0; j < 3; j++) r[j] += w * dot(texture2D(sHar, vec2(x + float(j) + 0.5, y) * u), vec4(p, 1.0)); } r.y += 1.0; return r; }
void main() {
  int n = textureSize(liste, 0).x, i = int(texelFetch(liste, ivec2(gl_InstanceID % n, gl_InstanceID / n), 0).r); mat4 M = mat4(texelFetch(veri, ivec2(0, i), 0), texelFetch(veri, ivec2(1, i), 0), texelFetch(veri, ivec2(2, i), 0), texelFetch(veri, ivec2(3, i), 0)); vec4 A = texelFetch(veri, ivec2(4, i), 0), E = egim[gl_InstanceID]; int b = int(texelFetch(veri, ivec2(5, i), 0).w) * 4;
  // köşe: ışığa dik düzlemdeki yerinden ışık boyunca yere iner; yer eğimli olabilir
  vB = vec2(position.x * ${say(YAN)}, mix(${say(ALT)}, ${say(UST)}, position.y * 0.5 + 0.5)); vec3 o = sag * vB.x + ust * vB.y; float t = (o.y - dot(E.xy, o.xz)) / max(0.03, yon.y - dot(E.xy, yon.xz)); o -= yon * t; vG = o.xz; vYer = o + M[3].xyz; vY = vec2(gl_InstanceID % ${GX}, gl_InstanceID / ${GX}); vK = vec3(E.z, 1.0 / max(0.05, yon.y * length(yon.xz)), 0.0);
  mat3 R = mat3(M); vec3 a0 = R * kemik(A, sAyak[b].x, sAyak[b + 1]), a1 = R * kemik(A, sAyak[b].y, sAyak[b + 2]), z = R[2]; float bo = sAyak[b].z; vA0 = vec4(a0.xz, max(0.0, a0.y - sAyak[b + 3].x), bo); vA1 = vec4(a1.xz, max(0.0, a1.y - sAyak[b + 3].x), bo); vK.z = atan(z.x, z.z);
  vec4 v = viewMatrix * vec4(vYer, 1.0), p = projectionMatrix * v; v.z += 0.05 + 0.008 * length(v.xyz); vec4 q = projectionMatrix * v; gl_Position = vec4(p.xy, q.z / q.w * p.w, p.w);
}`,
      fragmentShader: `#include <common>\n#include <packing>\n#include <lights_pars_begin>\nuniform float tepeD[12];\n#include <shadowmap_pars_fragment>\n${TEK_GOLGE}\nuniform sampler2D t; uniform vec3 kalan; uniform float guc; varying vec3 vYer; varying vec2 vB, vG; flat varying vec4 vA0, vA1; flat varying vec3 vK; flat varying vec2 vY;
float al(vec2 b, float l) { vec2 h = vec2(b.x / ${say(YAN * 2)} + 0.5, (b.y - ${say(ALT)}) / ${say(UST - ALT)}); vec2 k = step(abs(h - 0.5), vec2(0.485)); return k.x * k.y * textureLod(t, (vY + h) / vec2(${say(GX)}, ${say(GY)}), l).r; }
float ayak(vec4 a) { vec2 d = vG - a.xy, y = vec2(sin(vK.z), cos(vK.z)); float u = clamp(dot(d, y), -0.04, a.w); d -= y * u; return exp(-dot(d, d) * 190.0) * exp(-a.z * 16.0); }
void main() {
  float s = 0.0, yk = dot(vG, vG); vec2 hK = clamp(vec2(vB.x / ${say(YAN * 2)} + 0.5, (vB.y - ${say(ALT)}) / ${say(UST - ALT)}), 0.0, 1.0); bool dolu = guc > 0.01 && textureLod(t, (vY + hK) / vec2(${say(GX)}, ${say(GY)}), 4.0).r > 0.002; if (!dolu && yk > 0.5) discard;   // karaltının ve ayağın değmediği yer tek kaba okumayla geçilir
  if (dolu) {
   float r = 0.006 + 0.005 * max(0.0, vB.y) * vK.y, l = clamp(log2(r * ${say(EN / YAN / 2)}), 0.0, 3.0); s = al(vB, l) * 0.28 + (al(vB + vec2(r, 0.4 * r), l) + al(vB - vec2(r, 0.4 * r), l) + al(vB + vec2(-0.4 * r, r), l) + al(vB + vec2(0.4 * r, -r), l)) * 0.18; }
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    if (s > 0.004) s *= sGolge(vYer);   // binanın gölgesinde ikinci kez kararmasın; yumuşak hesap burada görülmez
  #endif
  float d = 1.0 - (1.0 - 0.62 * ayak(vA0)) * (1.0 - 0.62 * ayak(vA1)); d = 1.0 - (1.0 - d) * (1.0 - 0.2 * max(0.0, 1.0 - yk * 3.3)); if (s * guc + d < 0.004) discard;
  vec3 k = mix(vec3(1.0), kalan, s * guc) * (1.0 - d * 0.8);
  #ifdef TONE_MAPPING
    k = pow(k, vec3(0.6));   // çizim doğrudan ekrana: renkler ton eğrisinden geçmiş durur, oran da oraya taşınır
  #endif
  gl_FragColor = vec4(mix(vec3(1.0), k, vK.x), 1.0);
}` })); m.name = 'sivil-yer-golgesi'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.renderOrder = 7; m.visible = false; grup.add(m); m.onBeforeRender = (c, sh, k) => { if (k.layers.mask & 1) this._ciz(c); };
  }
  /** Bu karede gölgesi görünecek kişiler: m kişilerin dizeyleri, icinde(x, y, z): görünür mü, kat(i): çizilecek yalın biçim; zemin: varsa yerin yüksekliği (eğim için), en: en çok kaç gölge */
  sec(goz, m, n, icinde, kat, zemin, en = GOLGE_KISI) {
    const L = this.no, u = this.uz; L.length = 0; for (let i = 0, o = 0; i < n; i++, o += 16) { const x = m[o + 12], z = m[o + 14], dx = x - goz.x, dz = z - goz.z; if (dx > GOLGE_UZAK || dx < -GOLGE_UZAK || dz > GOLGE_UZAK || dz < -GOLGE_UZAK) continue; const d = u[i] = Math.hypot(dx, m[o + 13] - goz.y, dz); if (d < GOLGE_UZAK && icinde(x, m[o + 13], z)) L.push(i); }
    let uz = GOLGE_UZAK, pay = 9; if (L.length > en) { L.sort((a, b) => u[a] - u[b]); uz = u[L[en]]; pay = Math.max(0.5, uz * 0.12); L.length = en; }   // sıradan çıkanın gölgesi birden yok olmaz, söner
    const s = this.siluet, E = this.u.egim.value; s.bosalt(); for (let j = 0; j < L.length; j++) { const i = L[j], o = i * 16, x = m[o + 12], z = m[o + 14], e = E[j]; s.ekle(i, kat(i, u[i])); if (zemin) { e.x = (zemin(x + 0.8, z) - zemin(x - 0.8, z)) / 1.6; e.y = (zemin(x, z + 0.8) - zemin(x, z - 0.8)) / 1.6; } else e.x = e.y = 0; if (!(Math.abs(e.x) < 0.3 && Math.abs(e.y) < 0.3)) e.x = e.y = 0; e.z = Math.min(1, (uz - u[i]) / pay, (GOLGE_UZAK - u[i]) / 9); }
    s.bitir(); this.ag.geometry.instanceCount = L.length; this.ag.visible = L.length > 0; return L.length;
  }
  hedef() { return this.rt ||= new THREE.WebGLRenderTarget(GX * EN, GY * BOY, { format: THREE.RedFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); }
  /** Oyuna girmeden: karaltı gölgelendiricisi bir üçgenle bir kez çizilir, sürücünün ilk çizimdeki işi bu kareye düşer. Dörtgen de bir kişilik çizilir (verisi boşken görünmez) */
  isit(c, aralik) { const s = this.siluet; s.bosalt(); s.ekle(0, aralik); s.bitir(); this.ag.geometry.instanceCount = 1; this.ag.visible = true; this._doku(c); }
  /** Karaltılar kendi dokusuna; ana çizimin içinde, dörtgenlerden hemen önce */
  _ciz(c) {
    const y = isik.yon.value, U = this.u, g = U.guc.value = Math.min(1, Math.max(0, (y.y - 0.05) / 0.08)); S3.set(0, 1, 0); if (Math.abs(y.y) > 0.999) S3.set(0, 0, 1); U.sag.value.crossVectors(S3, y).normalize(); U.ust.value.crossVectors(y, U.sag.value);
    const a = isik.renk.value, b = isik.gok.value, or = (d, e) => e / Math.max(1e-6, d * y.y + e); U.kalan.value.set(or(a.r, b.r), or(a.g, b.g), or(a.b, b.b)); if (g > 0) this._doku(c);
  }
  _doku(c) {
    this.u.t.value = this.hedef().texture;
    const e = c.getRenderTarget(), al = c.getClearAlpha(), si = c.autoClear, f = c.getActiveCubeFace?.() ?? 0, mp = c.getActiveMipmapLevel?.() ?? 0; c.getClearColor(RENK); c.autoClear = true; c.setRenderTarget(this.rt); c.setClearColor(0, 0); c.render(this.sahne, this.kam); c.setRenderTarget(e, f, mp); c.setClearColor(RENK, al); c.autoClear = si;
  }
  dispose() { this.rt?.dispose(); this.siluet.material.dispose(); this.siluet.dispose(); this.ag.geometry.dispose(); this.ag.material.dispose(); this.ag.removeFromParent(); }
}
