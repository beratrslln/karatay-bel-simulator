// Kar: tek kapı. karAc(d).kar(0…1) bütün şehri karlar (atmosfer.js'teki tek katsayı), havaya yağan karı, puslu geceyi ve karın geri yansıttığı ışığı açar; 0 hepsini kapatır.
// Işık sayısı değişmez. Kapalıyken bedeli yoktur: yağan kar gizlidir, malzemeler oyunun kendi programlarına döner (hava-ac.js). d: hikâye ya da yönetmen (sahne, kam, gok, isle).
import * as THREE from 'three'; import { evren, sisRenk, farD, tepeD, karD, karL, havaG, isik } from '../../atmosfer.js'; import { havaAc } from './hava-ac.js';
/** Havadaki tanenin aldığı ışık: gökyüzü, sokak lambaları, farlar, turuncu ve mavi tepe ışığı (serpinti.js de kullanır) */
export const TANE_ISIK = /* glsl */`uniform float evren[8]; uniform float farD[24]; uniform float tepeD[12]; uniform float karD[24]; uniform float karL[24]; uniform sampler2D havaG[2];
  vec3 taneIsik(vec3 p) {
    vec3 r = vec3(0.27, 0.285, 0.31) * (0.16 + 0.84 * karD[0]) + vec3(0.5, 0.52, 0.55) * (1.0 - evren[3]);
    if (karD[18] > 0.0) { vec2 q = (p.xz - vec2(karD[16], karD[17])) * karD[18]; if (max(abs(q.x), abs(q.y)) < 0.495) { vec4 h = textureLod(havaG[0], q + 0.5, 0.0); vec3 l = vec3(h.x, h.a + karD[20] - p.y, h.y); float d = dot(l, l); r += vec3(1.0, 0.74, 0.46) * h.b * 0.181 * smoothstep(-0.05, 0.6, l.y * inversesqrt(d + 0.01)) / (d + 5.0); } }   // lamba haritası: tane başına tek okuma
    else for (int i = 0; i < 6; i++) { if (float(i) >= karD[2]) break; vec3 l = p - vec3(karL[i * 4], karL[i * 4 + 1], karL[i * 4 + 2]); float d = dot(l, l); r += vec3(1.0, 0.74, 0.46) * 78.0 * smoothstep(-0.05, 0.6, -l.y * inversesqrt(d + 0.01)) / (d + 5.0) * karL[i * 4 + 3]; }
    for (int i = 0; i < 24; i += 8) if (farD[i + 3] > 0.0) { vec3 l = p - vec3(farD[i], farD[i + 1], farD[i + 2]), y = vec3(farD[i + 4], farD[i + 5], farD[i + 6]); float f = dot(l, y), d = dot(l, l); if (f > 0.2) { float a = f * inversesqrt(d); r += vec3(1.0, 0.94, 0.82) * 190.0 * exp((a - 1.0) * 26.0) / (d + 14.0) * farD[i + 3] * evren[3]; } }
    if (tepeD[3] > 0.0) { vec3 l = p - vec3(tepeD[0], tepeD[1], tepeD[2]); float d = dot(l, l), c = abs(dot(l.xz * inversesqrt(d + 0.01), vec2(tepeD[4], tepeD[5]))); r += vec3(1.0, 0.43, 0.06) * 60.0 * (exp((c - 1.0) * 14.0) + 0.08) / (d + 6.0) * tepeD[3]; }
    if (karD[7] > 0.0) { vec3 l = p - vec3(karD[4], karD[5], karD[6]); float d = dot(l, l), c = abs(dot(l.xz * inversesqrt(d + 0.01), vec2(karD[8], karD[9]))); r += vec3(0.05, 0.2, 1.0) * 70.0 * (exp((c - 1.0) * 10.0) + 0.1) / (d + 6.0) * karD[7]; }
    return min(r, vec3(1.6));
  }`, taneDuzen = () => ({ evren: { value: evren }, farD: { value: farD }, tepeD: { value: tepeD }, karD: { value: karD }, karL: { value: karL }, havaG: { value: havaG } });
const TANE = /* glsl */`${TANE_ISIK}
  uniform vec3 kutu, akis; uniform float t, olcek, yagis, tur, serit; attribute vec4 tohum; varying vec4 vR;
  void main() {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; vR = vec4(0.0); if (tohum.w > yagis) return;   // görünmeyecek tanenin ışığı hiç hesaplanmaz
    float h = 0.75 + tohum.w * 0.6; vec3 p = position * kutu; p += akis * t * vec3(h, 1.0, h); p.y -= t * (1.05 + tohum.x * 0.75); vec3 mrk = cameraPosition - vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) * kutu * 0.32; float son_ = 1.0;   // kutu bakılan yöne kayık durur: taneler arkada boşa düşmez, dünyadaki yerleri değişmez
    #ifdef LAMBA
      int li = gl_VertexID % LAMBA; if (float(li) >= karD[2]) return; mrk = vec3(karL[li * 4], karL[li * 4 + 1] - 3.2, karL[li * 4 + 2]);
    #endif
   
    p.x += sin(t * (0.9 + tohum.y) + tohum.z * 40.0) * 0.28; p.z += cos(t * (0.7 + tohum.z) + tohum.y * 40.0) * 0.28; p = mod(p - mrk, kutu) - kutu * 0.5 + mrk;
    vec3 k = p - cameraPosition; float u = length(k); vec4 m = viewMatrix * vec4(p, 1.0), kl = projectionMatrix * m; if (m.z > -0.3 || max(abs(kl.x), abs(kl.y)) > kl.w * 1.04) return; vec3 e = abs(p - mrk) / (kutu * 0.5);
    #ifdef LAMBA
      e.y = 0.0; son_ = smoothstep(75.0, 30.0, u);
    #endif
    float kn = 1.0 - smoothstep(0.72, 1.0, max(e.x, max(e.y, e.z)));
    float s = olcek * (0.014 + 0.028 * tohum.x * tohum.x) * tur / max(-m.z, 0.05), b = max(s, 1.5);
    float a = min(1.0, (s * s) / (b * b) * 1.25) * kn * son_ * smoothstep(0.35, 1.3, u); if (karD[14] > 0.0 && p.y < karD[1]) { vec2 q = p.xz - vec2(karD[10], karD[11]); if (max(abs(dot(q, vec2(karD[12], karD[13]))) - karD[14], abs(dot(q, vec2(-karD[13], karD[12]))) - karD[15]) < 0.4) a = 0.0; }
    if (a < 0.012) return; gl_Position = kl; gl_PointSize = min(b, 0.03 * olcek + 3.0); vR = vec4(taneIsik(p), a * (0.9 - 0.45 * smoothstep(4.0, 0.5, u)));
  }`, TANE_P = /* glsl */`varying vec4 vR; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = 1.0 - smoothstep(0.25, 1.0, d); if (a < 0.02) discard; gl_FragColor = vec4(vR.rgb, vR.a * a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
let TEK = null;
class Kar {
  constructor(d) {
    this.d = d; this.v = 0; this.t = 0; this.akis = new THREE.Vector3(1.3, 0, 0.5); this.grup = new THREE.Group(); this.grup.name = 'kar'; this.grup.visible = false; this.guc = 1; this.parla = 0.085; let k = 91; const r = () => (k = k * 16807 % 2147483647) / 2147483647;
    const az = globalThis.matchMedia?.('(pointer: coarse)').matches ? 0.45 : 1, katman = (n, kutu, tur, lamba = 0) => { n = Math.round(n * az); const q = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 4); for (let i = 0; i < n * 3; i++) p[i] = r(); for (let i = 0; i < n * 4; i++) s[i] = r(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('tohum', new THREE.BufferAttribute(s, 4)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: TANE, fragmentShader: TANE_P, defines: lamba ? { LAMBA: lamba } : {}, uniforms: { ...taneDuzen(), kutu: { value: new THREE.Vector3(...kutu) }, akis: { value: this.akis }, t: this.ut ||= { value: 0 }, olcek: this.uo ||= { value: 540 }, yagis: this.uy ||= { value: 1 }, tur: { value: tur }, serit: { value: 0 } } }), o = new THREE.Points(q, m); o.frustumCulled = false; o.renderOrder = 18; this.grup.add(o); return o; };
    this.yakin = katman(9000, [19, 13, 19], 1); this.orta = katman(21000, [68, 30, 68], 1.4); this.lamba = katman(27000, [15, 9.4, 15], 1.15, 6); d.isle?.(this.grup); d.sahne.add(this.grup);
  }
  /** Tek kapı. v 0…1: örtü, yağış ve pus birlikte. secenek: { yagis } yağış ayrı verilirse */
  kar(v, { yagis = v } = {}) { this.v = v; this.yag = yagis; karD[0] = v; this.uy.value = Math.min(1, yagis); this.grup.visible = yagis > 0.01; havaAc(this.d, this, v > 0); if (v <= 0 && yagis <= 0) this._hava(false); else this.adim(0); return this; }
  /** Rüzgâr (m/sn) */
  ruzgar(x, z) { this.akis.x += (x - this.akis.x) * 0.02; this.akis.z += (z - this.akis.z) * 0.02; }
  /** Köprü altı, sundurma: x, z ortası; bas boyunun yönü; boy, en yarım ölçüler; ust: örtünün başladığı kot. null kaldırır */
  ortusuz(o) { if (!o) { karD[14] = 0; return; } karD[1] = o.ust; karD[10] = o.x; karD[11] = o.z; karD[12] = Math.sin(o.bas); karD[13] = -Math.cos(o.bas); karD[14] = o.boy; karD[15] = o.en; }
  adim(dt) { if (!this.grup.visible && !this.v) return; this.t += dt; this.ut.value = this.t; const k = this.d.kam; this.uo.value = (this.d.boy?.() || innerHeight) * 0.5 * k.projectionMatrix.elements[5]; this._hava(true); }
  /** Pus: karda uzak silinir; gece gök karın geri verdiği ışıkla kömür grisidir */
  _hava(a) {
    const g = this.d.gok; if (!a) { karD[3] = 0; if (this.eski) { evren[4] = this.eski.sis; sisRenk.set(this.eski.renk); if (g.gokIsik) { g.gokIsik.intensity = this.eski.gok; isik.gok.value.copy(this.eski.ig); } this.eski = null; } return; }
    const s = this.son; if (!this.eski || !s || Math.abs(evren[4] - s.sis) > 1e-7 || sisRenk[0] !== s.r) this.eski = { sis: evren[4], renk: sisRenk.slice(), gok: g.gokIsik?.intensity ?? 1, ig: isik.gok.value.clone() };   // saat değişmiş: yeni temelden kur
    const e = this.eski, v = Math.max(this.v * 0.35, this.yag), n = evren[3]; evren[4] = e.sis + 0.0052 * v * this.guc; const kr = [0.040, 0.041, 0.047], gr = [0.52, 0.55, 0.6]; for (let i = 0; i < 6; i++) sisRenk[i] = e.renk[i] + ((kr[i % 3] * n + gr[i % 3] * (1 - n)) - e.renk[i]) * Math.min(1, v * 1.2); if (g.gokIsik) { g.gokIsik.intensity = e.gok * (1 + 2.2 * v * n); isik.gok.value.copy(e.ig).multiplyScalar(1 + 2.2 * v * n); } karD[3] = this.parla * this.v * n; this.son = { sis: evren[4], r: sisRenk[0] };
  }
  birak() { this.kar(0); this.ortusuz(null); }
}
/** Oyun boyunca tek kar vardır; ilk istendiğinde kurulur */
export function karAc(d) { TEK ||= new Kar(d); TEK.d = d; return TEK; }
