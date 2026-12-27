// Rüzgâr: hamle hamle eser. Aynı sayı ağaçları eğer, yağmuru yatırır, asılı yükü iter, sesi kabartır. Yalnız zamana bağlıdır.

const yum = u => u * u * (3 - 2 * u), ses = (t, s) => Math.sin(t * 0.61 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.3) * 0.3 + Math.sin(t * 2.9 + s * 0.7) * 0.2;
/** t anındaki hamle 0…1: uzun soluklu dalganın üstünde kısa çırpıntı */
export const hamle = t => { const a = Math.max(0, Math.sin(t * 0.43) * 0.6 + Math.sin(t * 0.27 + 1.3) * 0.5); return Math.min(1, yum(Math.min(1, a)) * 0.85 + 0.15 * (ses(t, 2) * 0.5 + 0.5)); };

/** Ağaçlara giden sayılar: x z eğilme (boyun oranı), çırpınma, zaman payı */
const U = { value: [0, 0, 0, 0] };
/** Oyunun yakın ağaç malzemesine rüzgâr ekler (bir kez derlenir; sıfırken oyunun kendi hafif salınımı kalır) */
export function agacaRuzgar(sehir) {
  const L = new Set(); sehir.grup.traverse(o => { const m = o.material; if (m?.customProgramCacheKey && !Array.isArray(m) && m.customProgramCacheKey().startsWith('agac-yakin')) L.add(m); });
  for (const m of L) { if (m.userData.ruzgar) continue; m.userData.ruzgar = true; const eski = m.onBeforeCompile, ad = m.customProgramCacheKey.bind(m); m.onBeforeCompile = function (s, r) { eski.call(this, s, r); s.uniforms.agRuz = U; const once = s.vertexShader; s.vertexShader = once.replace('uniform vec4 agUzak;', 'uniform vec4 agUzak; uniform float agRuz[4];').replace('transformed.xz += w * (0.011 * vec2(', 'transformed.xz += w * (vec2(agRuz[0], agRuz[1]) * (0.72 + 0.28 * sin(t * 2.6 + f.x * 5.0 + f.y * 3.0)) * mix(0.5, 1.2, kP.y) + agRuz[2] * (0.017 * vec2(sin(t * 3.1 + f.x * 7.0 + kP.y * 4.0), cos(t * 2.7 + f.y * 7.0 + kP.x * 5.0)) + 0.0085 * vec2(sin(t * 9.3 + kP.y * 23.0 + kP.x * 41.0), cos(t * 8.1 + kP.x * 29.0 + kP.z * 37.0))) + 0.011 * vec2('); if (once === s.vertexShader) console.warn('rüzgâr: ağaç gölgelendiricisi değişmiş'); }; m.customProgramCacheKey = () => ad() + '|ruzgar'; m.needsUpdate = true; }
  return U;
}

export class Ruzgar {
  /** yon: estiği yer (rad, 0 kuzeye doğru eser, saat yönünde); guc: 0 durgun … 1 fırtına */
  constructor({ yon = 1.9, guc = 1 } = {}) { this.yon = yon; this.guc = guc; this.t = 0; this.h = 0; this.x = this.z = 0; }
  /** x, z: o andaki rüzgâr hızı (m/sn) */
  adim(dt) { this.t += dt; const h = this.h = hamle(this.t) * this.guc, v = 3 * this.guc + 9 * h, a = this.yon + 0.16 * Math.sin(this.t * 0.5); this.x = Math.sin(a) * v; this.z = -Math.cos(a) * v; const e = 0.012 * this.guc + 0.052 * h; U.value[0] = Math.sin(a) * e; U.value[1] = -Math.cos(a) * e; U.value[2] = this.guc * (0.35 + 0.9 * h); return this; }
  boz() { U.value.fill(0); }
}
