// İç mekânların boyası ve ağı: ışığı köşelere işlenmiş örgüyü (ic-orgu.js) çizer. Güneş, gölge haritası ve sis kullanmaz.
import * as THREE from 'three';
/** Bütün iç malzemelerin ortak değişkenleri: gun (pencere ışığının rengi), lamba (avizenin), yansi (seken ışığın), cam (dışarının parlaklığı), kam (kameranın yerel yeri), avize (parıltı için dört nokta) */
export const icDegisken = () => ({ gun: { value: new THREE.Color(1, 1, 1) }, lamba: { value: new THREE.Color(1, 0.8, 0.55) }, yansi: { value: new THREE.Color(0.9, 0.62, 0.45) }, taban: { value: new THREE.Color(0.03, 0.03, 0.035) }, cam: { value: new THREE.Color(1, 1, 1) }, kam: { value: new THREE.Vector3() }, avize: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 6, 0)) }, ampul: { value: 1 } });
const KOSE = /* glsl */`attribute vec3 renk; attribute vec4 isik; varying vec2 vU; varying vec3 vR, vP, vN; varying vec4 vI; void main() { vU = uv; vR = renk * renk; vI = isik; vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const PARCA = /* glsl */`uniform sampler2D map; uniform vec3 gun, lamba, yansi, taban, cam, kam; uniform vec3 avize[4]; uniform float ampul, parlak, metal; varying vec2 vU; varying vec3 vR, vP, vN; varying vec4 vI;
void main() {
  vec4 t = texture2D(map, vU);
  #ifdef DELIK
  if (t.a < 0.5) discard;
  #endif
  vec3 a = t.rgb * vR; vec4 I = vI * vI * 4.0;
  #if defined( CAM )
  vec3 c = a * cam + a * lamba * 0.02;
  #elif defined( AMPUL )
  vec3 c = a * (0.12 + ampul);
  #else
  vec3 isi = gun * (I.x + I.z * yansi) + lamba * (I.y + I.w * yansi) + taban, c = a * isi;
  #ifdef PARLAK
  vec3 N = normalize(vN), V = normalize(kam - vP); N *= sign(dot(N, V) + 1e-5); vec3 R = reflect(-V, N); float F = mix(0.04 + 0.6 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0), 1.0, metal), us = mix(28.0, 220.0, parlak), s = 0.0;
  for (int i = 0; i < 4; i++) s += pow(max(dot(normalize(avize[i] - vP), R), 0.0), us);
  float y = R.y * 0.5 + 0.5; vec3 oda = (gun * (I.x + I.z + 0.12) + lamba * (I.y + I.w + 0.12)) * mix(yansi * 0.55, vec3(1.0), smoothstep(0.25, 0.8, y)), ek = oda * parlak * 0.8 + lamba * s * (0.5 + 3.0 * parlak);
  c = c * (1.0 - metal * 0.75) + ek * F * mix(vec3(1.0), a * 1.5, metal);
  #endif
  #endif
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** tur: 'mat' | 'parlak' | 'cam' | 'ampul'; parlak 0–1; metal 0–1; delik: dokunun saydam yeri çizilmez */
export function icMalzeme(D, map, { tur = 'mat', parlak = 0, metal = 0, delik = false, yuz = THREE.DoubleSide } = {}) {
  const d = {}; if (tur === 'cam') d.CAM = 1; else if (tur === 'ampul') d.AMPUL = 1; else if (parlak || metal) d.PARLAK = 1; if (delik) d.DELIK = 1; const m = new THREE.ShaderMaterial({ defines: d, uniforms: { ...D, map: { value: map }, parlak: { value: parlak }, metal: { value: metal } }, vertexShader: KOSE, fragmentShader: PARCA, side: yuz }); m.name = 'ic-' + tur; return m;
}
/** Boyanın bütün çeşitleri: biri elde tutulursa gölgelendiriciler bir kez derlenir, sonraki iç mekânlar beklemez */
export const IC_CESIT = [{}, { delik: true }, { parlak: 0.2 }, { parlak: 0.2, delik: true }, { tur: 'cam' }, { tur: 'ampul' }, { tur: 'ampul', delik: true }];
/** Ağ verisini (agVerisi) çizilecek ağa çevirir */
export function agYap(v, malzeme) {
  const g = new THREE.BufferGeometry(), A = (ad, d, n, bir) => g.setAttribute(ad, new THREE.BufferAttribute(d, n, bir)); A('position', v.p, 3); A('normal', v.n, 3, true); A('uv', v.u, 2); A('renk', v.r, 3, true); A('isik', v.s, 4, true); g.setIndex(new THREE.BufferAttribute(v.i, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(v.k[0], v.k[1], v.k[2]), v.k[3]); const m = new THREE.Mesh(g, malzeme); m.name = v.ad; m.matrixAutoUpdate = false; return m;
}
