// Gece jeti: NF-5'in ağı ve dokusu, başka boya. Renk gölgelendiricide değişir: kırmızı laciverte, beyaz ve gümüş koyu griye döner; gösteri takımının yazıları silinir. Yeni doku yüklenmez.
import * as THREE from 'three';
import { jetKur } from './jet.js';

const l = r => new THREE.Color(r).toArray().map(v => v.toFixed(5)).join(', '), LACIVERT = '#0c1829', GRI = '#30363d', ACIK = '#6f7982';
const BOYA = /* glsl */`
  vec3 geceBoya(vec3 c) {
    vec2 k = vec2(vMapUv.x, 1.0 - vMapUv.y) * 2048.0; const vec3 K = vec3(${l('#c8101f')});
    if (k.x > 1679.0 && k.y > 1462.0 && k.y < 1600.0) return min(c.r, min(c.g, c.b)) > 0.42 ? c * 0.24 : c;   // düz renk kareleri: ten, lastik kalır, beyaz antenler ve jantlar koyulaşır
    float t = clamp((c.r - max(c.g, c.b)) / (K.r - max(K.g, K.b)), 0.0, 1.0), en = max(c.r, max(c.g, c.b)), ek = min(c.r, min(c.g, c.b));
    // takım yazıları: ince yamalar ve gövde haritasındaki kopyaları
    bool a = k.x > 1645.0 && k.y > 1040.0 && k.y < 1258.0 || k.x > 864.0 && k.x < 1012.0 && k.y > 137.0 && k.y < 173.0 || k.x > 1036.0 && k.x < 1184.0 && k.y > 413.0 && k.y < 449.0;
    bool b = k.x > 1079.0 && k.x < 1729.0 && k.y > 1869.0 || k.x > 867.0 && k.x < 1156.0 && k.y > 654.0 && k.y < 685.0 || k.x > 382.0 && k.x < 671.0 && k.y > 898.0 && k.y < 929.0;
    if (a) return vec3(${l(LACIVERT)}); if (b) return mix(vec3(${l(GRI)}), vec3(${l(LACIVERT)}), smoothstep(0.35, 0.75, t));
    bool amblem = k.x > 1546.0 && k.y > 554.0 && k.y < 912.0 || k.x > 546.0 && k.x < 1087.0 && k.y > 1401.0 && k.y < 1868.0;
    // kırmızının altındaki renk ayrılır, ikisi ayrı boyanıp yeniden karışır: kenarlarda açık çizgi kalmaz
    vec3 r = max((c - t * K) / max(1.0 - t, 0.04), 0.0); en = max(r.r, max(r.g, r.b)); ek = min(r.r, min(r.g, r.b)); float gri = 1.0 - smoothstep(0.25, 0.6, (en - ek) / max(en, 0.03));
    vec3 g = vec3(${l(GRI)}) * (1.4 * smoothstep(0.0, 0.26, ek) - 0.4 * smoothstep(0.35, 0.85, ek)); if (amblem) g = mix(g, vec3(${l(ACIK)}), smoothstep(0.45, 0.9, ek)); r = mix(r * 0.6, min(g, r + 0.004), gri);
    return mix(r, vec3(${l(LACIVERT)}), t);
  }`;
function geceMalzeme(asil) {
  const m = asil.clone(), once = asil.onBeforeCompile; m.name = 'jet-gece'; m.envMapIntensity = 0.95; m.customProgramCacheKey = () => 'jet-gece';
  m.onBeforeCompile = (s, r) => { once.call(asil, s, r); s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>' + BOYA).replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = geceBoya(diffuseColor.rgb);').replace('totalEmissiveRadiance += diffuseColor.rgb * vec3(0.5, 0.62, 1.0) * evren[3] * 0.075;', 'totalEmissiveRadiance += (diffuseColor.rgb + 0.02) * vec3(0.5, 0.62, 1.0) * evren[3] * 0.13;'); };
  return m;
}
export function geceKur({ sade = false } = {}) {
  const j = jetKur({ sade, no: 1 }); j.grup.name = 'gece-jeti'; let mz; j.grup.traverse(o => { if (o.name === 'govde') o.material = mz = geceMalzeme(o.material); });
  return Object.assign(j, { birak() { j.grup.removeFromParent(); j.grup.traverse(o => { o.geometry?.dispose(); o.skeleton?.dispose(); if (o.name === 'alev' || o.name === 'isiklar') o.material.dispose(); }); j.kokpit?.removeFromParent(); j.kokpit?.traverse(o => o.geometry?.dispose()); mz.dispose(); } });
}
