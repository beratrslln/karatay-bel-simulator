// Simge yapıların gece aydınlatması: her yapının çevresindeki projektör ve lambaların ışığı küçük bir üç boyutlu haritaya bir kez yazılır, yüzey geceleyin haritayı okur.
// Böylece ışık kaynağından yayılır, uzaklaştıkça söner ve kaynağa bakmayan yüz karanlık kalır; piksel başına yalnız bir doku okunur.
import * as THREE from 'three'; import { HS } from './kume.js';
const SIRA = 4, ENCOK = 4, YUVA = 1021;   // haritada yan yana ve üst üste yuva sayısı; sıkıştırılan en büyük ışık; çizelgedeki yer sayısı: asal ve bol, yüzden çok yapıda da çakışmasız çarpan bulunur
/** Birleşik ağlardaki (yapi-ag.js) yapıların yeri: [x, y, z (ağın ortak noktasından, m), gece ışığı çizelgesindeki sırası ya da -1]. 0. satır boştur */
export const TABLO_YER = 128;
/** three.js malzeme kurarken değerleri kopyalar; bunlar ortaktır, kopyası kendisidir */
const tek = o => Object.assign(o, { clone() { return this; } });
const harita = tek(new THREE.Data3DTexture(new Uint8Array([128, 128, 128, 0]), 1, 1, 1)), cizelge = tek(new THREE.DataTexture(new Float32Array(YUVA * 3 * 4), YUVA, 3, THREE.RGBAFormat, THREE.FloatType)); harita.minFilter = harita.magFilter = THREE.LinearFilter; harita.needsUpdate = cizelge.needsUpdate = true;
const tablo = tek(new THREE.DataTexture(new Float32Array(TABLO_YER * 4), TABLO_YER, 1, THREE.RGBAFormat, THREE.FloatType)); tablo.needsUpdate = true;
/** Bütün simge yapı malzemelerinin paylaştığı değerler */
export const YAPI_ISIK = { yapiIsik: { value: harita }, yapiYer: { value: cizelge }, yapiKar: { value: tek(new THREE.Vector2(1, 1)) }, yapiBol: { value: tek(new THREE.Vector3(1, 1, 1)) }, yapiTablo: { value: tablo } };
/** YAPI_TABLO tanımlı malzemede (ortak.js) rengin dördüncü değeri yapının çizelgedeki sırasıdır: 65535 (1,0) ayrı duran ağ, 65535 - n birleşik ağda n. yapı. Bu değer görüntüye geçmez */
const TABLO_VAR = 'defined( YAPI_TABLO ) && defined( USE_COLOR_ALPHA )';
export const TABLO_BAS = `\n#ifdef YAPI_TABLO\n  uniform highp sampler2D yapiTablo;\n#endif`;
export const TABLO_RENK = `\n#if ${TABLO_VAR}\n  vColor.a = 1.0;\n#endif\n`;
export const TABLO_DUNYA = `\n#if ${TABLO_VAR}\n  worldPosition.xyz += yapiT.xyz;\n#endif\n`;
export const TABLO_KOSE = `\n#if ${TABLO_VAR}\n  vec4 yapiT = vec4( 0.0, 0.0, 0.0, -2.0 ); { int yn = int( ( 1.0 - color.a ) * 65535.0 + 0.5 ); if ( yn > 0 ) yapiT = texelFetch( yapiTablo, ivec2( yn, 0 ), 0 ); } mvPosition.xyz += yapiT.xyz;\n#endif\n`;
/** Köşe: yapının haritadaki yeri, yapının dünyadaki yerinden bulunur (malzeme paylaşıldığı için ağ başına değer verilemez) */
export const YAPI_KOSE_BAS = 'varying vec3 vYapi; flat varying vec4 vYuva; uniform highp sampler2D yapiYer; uniform vec2 yapiKar; uniform float evren[8];';
export const YAPI_KOSE = p => `vYuva = vec4(-1.0); vYapi = vec3(0.0); if (evren[3] > 0.004) { vec2 yo = floor(modelMatrix[3].xz + 0.5); int yi = (int(yo.x) * int(yapiKar.x) + int(yo.y) * int(yapiKar.y)) % ${YUVA}; if (yi < 0) yi += ${YUVA}; bool yt = false;
#if ${TABLO_VAR}
  if (yapiT.w > -1.5) { yt = true; yi = int(floor(yapiT.w + 0.5)); }
#endif
  vec4 y0 = texelFetch(yapiYer, ivec2(max(yi, 0), 0), 0); if (y0.w > 0.5 && (yt ? yi >= 0 : abs(y0.x - yo.x) + abs(y0.y - yo.y) < 0.5)) { vYapi = (${p}) * texelFetch(yapiYer, ivec2(yi, 1), 0).xyz + texelFetch(yapiYer, ivec2(yi, 2), 0).xyz; vYuva = vec4(float(int(y0.z) % ${SIRA}), float(int(y0.z) / ${SIRA} % ${SIRA}), float(int(y0.z) / ${SIRA * SIRA}), 1.0); } }`;
/** Piksel: yapiIsigi(n) dünyadaki yüzey yönüne düşen ışık; haritası olmayan parçada eski düz değer */
export const YAPI_PIKSEL = `varying vec3 vYapi; flat varying vec4 vYuva; uniform highp sampler3D yapiIsik; uniform vec3 yapiBol;
  float yapiIsigi(vec3 n) { if (vYuva.w < 0.0) return mix(1.0, 0.12, smoothstep(0.4, 0.85, n.y)); vec4 t = texture(yapiIsik, (clamp(vYapi, 0.02, 0.98) + vYuva.xyz) * yapiBol); vec3 y = (t.xyz * 255.0 - 128.0) / 127.0; return t.w * t.w * ${ENCOK}.0 * (max(dot(y, n), 0.0) + 0.05 + 0.2 * (1.0 - min(1.0, length(y)))); }`;

const KIRMIZI = r => { const c = new THREE.Color(r); return c.r > 0.5 && c.g < 0.15; };   // uçak uyarı lambası duvarı aydınlatmaz
/** Yapının çarpışma kutularının dibine, daha alçak bir bölümün üstünden yükselen kısımlarda o bölümün damına projektör dizer: [x, y, z, içe yön x, z, duvardan uzaklık, erim, güç] */
export function projektorler(kutular) {
  const l = [], K = kutular.filter(k => k.yuk - (k.t || 0) >= 4 && Math.min(k.gen, k.der) > 0.5), dam = (x, z, ben) => K.reduce((en, k) => { if (k === ben) return en; const c = Math.cos(k.don || 0), s = Math.sin(k.don || 0), dx = x - k.x, dz = z - k.z; return Math.abs(dx * c - dz * s) < k.gen / 2 + 0.2 && Math.abs(dx * s + dz * c) < k.der / 2 + 0.2 ? Math.max(en, k.yuk) : en; }, -1e9);
  for (const k of K) { const H = k.yuk - (k.t || 0), c = Math.cos(k.don || 0), s = Math.sin(k.don || 0); for (const [nx, nz, en, uz] of [[1, 0, k.der, k.gen], [-1, 0, k.der, k.gen], [0, 1, k.gen, k.der], [0, -1, k.gen, k.der]]) {
    const d = Math.min(1.2 + H * 0.12, 6, 1.2 + en * 0.5), ara = Math.max(7, Math.min(16, d * 2.6)), n = Math.max(1, Math.round(en / ara)); for (let i = 0; i < n; i++) { const b = ((i + 0.5) / n - 0.5) * en, X = nx * (uz / 2 + d) + (nx ? 0 : b), Z = nz * (uz / 2 + d) + (nz ? 0 : b), x = k.x + X * c + Z * s, z = k.z - X * s + Z * c; const ust = dam(x, z, k), y = Math.max(k.t || 0, ust); if (k.yuk - y < 3) continue; const h = k.yuk - y; l.push([x, y + 0.4, z, -(nx * c + nz * s), nx * s - nz * c, d, Math.min(70, 8 + h * 1.6), 1 + 0.12 * Math.sin(l.length * 2.4)]); } } }
  return l;
}
/** Yapının ışık haritası: { m: yerel → 0-1 ölçek, o: kayma, d: RGBA8, X, Y, Z } ya da aydınlatacak bir şey yoksa null */
export function haritaYap(u, sinir, [X, Y, Z]) {
  const P = projektorler(u.carpisma || []), L = (u.isiklar || []).filter(l => !KIRMIZI(l.renk)); if (!P.length && !L.length) return null;
  const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], kat = (x, y, z, r, yu) => { a[0] = Math.min(a[0], x - r); b[0] = Math.max(b[0], x + r); a[2] = Math.min(a[2], z - r); b[2] = Math.max(b[2], z + r); a[1] = Math.min(a[1], y - 2); b[1] = Math.max(b[1], y + yu); };
  for (const p of P) kat(p[0], p[1], p[2], 9, 6); for (const l of L) kat(l.x, l.y, l.z, 12, 5); for (const k of u.carpisma || []) if (k.yuk >= 4) { const r = Math.hypot(k.gen, k.der) / 2 + 3; kat(k.x, k.t || 0, k.z, r, k.yuk - (k.t || 0) + 8); }
  if (sinir) for (let i = 0; i < 3; i++) { a[i] = Math.max(a[i], sinir[i] - 1.5); b[i] = Math.min(b[i], sinir[i + 3] + 1.5); } const B = [X, Y, Z], h = B.map((n, i) => Math.max(0.1, b[i] - a[i]) / n), S = new Float32Array(X * Y * Z), V = new Float32Array(X * Y * Z * 3), yat = Math.max(h[0], h[2]);
  // Hücre ortasının ışığa uzaklığı eksen eksen önden hesaplanır; satırın küreye girmeyen uçları ve koninin dışı hiç hesaplanmaz (binlerce projektör var, açılışın en uzun işlerinden biriydi)
  const DX = new Float64Array(X), KX = new Float64Array(X), ekle = (n, e, dx, dy, dz, q) => { const g = e / Math.sqrt(q + 0.3); S[n] += e; V[n * 3] -= dx * g; V[n * 3 + 1] -= dy * g; V[n * 3 + 2] -= dz * g; }, son = (n, v, i) => Math.min(n - 1, Math.floor((v - a[i]) / h[i])), bas = (v, i) => Math.max(0, Math.floor((v - a[i]) / h[i]));
  const isit = (x, y, z, R, satir) => { const i0 = bas(x - R, 0), i1 = son(X, x + R, 0), j0 = bas(y - R, 1), j1 = son(Y, y + R, 1), k0 = bas(z - R, 2), k1 = son(Z, z + R, 2), RR = R * R; for (let i = i0; i <= i1; i++) { const d = DX[i] = a[0] + (i + 0.5) * h[0] - x; KX[i] = d * d; }
    for (let k = k0; k <= k1; k++) { const dz = a[2] + (k + 0.5) * h[2] - z; for (let j = j0; j <= j1; j++) { const dy = a[1] + (j + 0.5) * h[1] - y; if (dy * dy + dz * dz >= RR) continue; let p = i0, r = i1; while (p <= r && KX[p] + dy * dy + dz * dz >= RR) p++; while (r >= p && KX[r] + dy * dy + dz * dz >= RR) r--; if (p <= r) satir((k * Y + j) * X, p, r, dy, dz, R); } } };
  // projektör: yukarıya ve duvara dönük geniş koni; aydınlattığı duvarın arkasına geçmez
  let nx = 0, nz = 0, d = 0, w = 0, guc = 0; const projektor = (n, p, r0, dy, dz, R) => { const ust = Math.max(0, dy), ab = 3 + 0.3 * ust, yb = ust * 0.42 + d * 0.8 + 0.4 * yat; for (let i = p; i <= r0; i++) { const dx = DX[i], q = KX[i] + dy * dy + dz * dz, ic = dx * nx + dz * nz, r = Math.sqrt(q) + 0.01, c = (dy * 0.85 + ic * 0.53) / r, koni = Math.max(0, Math.min(1, c * 1.7 - 0.1)); if (koni === 0) continue; const ark = Math.max(0, 1 - Math.max(0, ic - d - 1.2 * yat) / ab); if (ark === 0) continue;
    const yan = Math.abs(dx * nz - dz * nx) / yb, e = guc * 4.4 * w / (q * 0.4 + w) * koni * ark * Math.exp(-yan * yan * 0.9) * (1 - q / R / R); if (e > 0) ekle(n + i, e, dx, dy, dz, q); } };
  for (const p of P) { [, , , nx, nz, d, , guc] = p; w = (d + 0.45 * yat) ** 2; isit(p[0], p[1], p[2], p[6], projektor); }
  let parlak = 0; const lamba = (n, p, r, dy, dz, R) => { for (let i = p; i <= r; i++) { const q = KX[i] + dy * dy + dz * dz, e = parlak * 7 / (q + 5) * (1 - q / R / R); if (e > 0) ekle(n + i, e, DX[i], dy, dz, q); } };
  for (const l of L) { parlak = Math.min(1.6, 0.35 + 0.3 * (l.boy || 3)); isit(l.x, l.y, l.z, 10 + 3 * (l.boy || 3), lamba); }
  const D = new Uint8Array(X * Y * Z * 4); for (let n = 0; n < S.length; n++) { const s = S[n], o = n * 4; for (let e = 0; e < 3; e++) D[o + e] = Math.round(128 + 127 * (s > 1e-5 ? V[n * 3 + e] / s : 0)); D[o + 3] = Math.round(255 * Math.sqrt(Math.min(1, s / ENCOK))); }
  return { olcek: h.map((q, i) => 1 / (q * B[i])), kayma: a.map((q, i) => -q / (h[i] * B[i])), D, X, Y, Z };
}
/** Haritadan yerel noktadaki ışık (telefonda uzaktan görünen kaba yapı köşede aydınlanır) */
export function haritaOku(H, x, y, z, nx, ny, nz) {
  const t = [x, y, z].map((q, i) => Math.min(0.98, Math.max(0.02, q * H.olcek[i] + H.kayma[i]))), n = (Math.floor(t[2] * H.Z) * H.Y + Math.floor(t[1] * H.Y)) * H.X + Math.floor(t[0] * H.X), D = H.D, o = n * 4, v = [0, 1, 2].map(e => (D[o + e] - 128) / 127), s = D[o + 3] / 255; return s * s * ENCOK * (Math.max(0, v[0] * nx + v[1] * ny + v[2] * nz) + 0.05 + 0.2 * (1 - Math.min(1, Math.hypot(...v))));
}
/** Ağların yerel sınırı: yakınlık kümelerinden (köşe verisi kayıttan gelince bellekte kalmaz) */
export function sinirBul(kok) { const s = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let var_ = false; kok.traverse(o => { const h = o.geometry?.userData.kume?.h; if (!h) return; for (let i = 0; i < h.length; i += HS) { if (!h[i + 1]) continue; var_ = true; for (let e = 0; e < 3; e++) { s[e] = Math.min(s[e], h[i + 3 + e]); s[e + 3] = Math.max(s[e + 3], h[i + 6 + e]); } } }); return var_ ? s : null; }

export class YapiIsik {
  /** kucuk: telefon düzeyi (harita sekizde bir) */
  constructor(kucuk = false) { this.boy = kucuk ? [32, 14, 32] : [64, 28, 64]; this.liste = []; }
  /** x, z: yapının dünyadaki yeri; u: kurulan yapının verisi (carpisma, isiklar); hazir: önceki açılışta saklanan harita (null: ışığı yok, undefined: saklı değil) */
  ekle(x, z, u, sinir, hazir) { const H = hazir === null || hazir?.X === this.boy[0] ? hazir : haritaYap(u, sinir, this.boy); if (H) this.liste.push({ x: Math.floor(x + 0.5), z: Math.floor(z + 0.5), H }); return H; }
  /** Yapının yer çizelgesindeki sırası (bitir() sonrasında); haritası yoksa -1 */
  satir(x, z) { x = Math.floor(x + 0.5); z = Math.floor(z + 0.5); const { x: A, y: B } = YAPI_ISIK.yapiKar.value, i = (((x * A + z * B) % YUVA) + YUVA) % YUVA, q = cizelge.image.data; return q[i * 4 + 3] && q[i * 4] === x && q[i * 4 + 1] === z ? i : -1; }
  /** Haritaları tek dokuda toplar ve yer çizelgesini kurar */
  bitir() {
    const L = this.liste, [X, Y, Z] = this.boy, kat = Math.ceil(L.length / SIRA / SIRA); if (!L.length) return this; const W = X * SIRA, H = Y * SIRA, D = new Uint8Array(W * H * Z * kat * 4), kalan = (v, A, B) => (((v.x * A + v.z * B) % YUVA) + YUVA) % YUVA;
    L.forEach((l, no) => { const ox = no % SIRA * X, oy = (no / SIRA | 0) % SIRA * Y, oz = (no / SIRA / SIRA | 0) * Z; for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) D.set(l.H.D.subarray((k * Y + j) * X * 4, ((k * Y + j) * X + X) * 4), (((k + oz) * H + j + oy) * W + ox) * 4); });
    let kar = null; for (let A = 1; A < YUVA && !kar; A++) for (let B = 1; B < YUVA; B++) if (new Set(L.map(l => kalan(l, A, B))).size === L.length) { kar = [A, B]; break; } if (!kar) { console.error('Yapı ışığı: yer çizelgesi kurulamadı'); return this; }
    const q = cizelge.image.data; q.fill(0); L.forEach((l, no) => { const i = kalan(l, ...kar); q.set([l.x, l.z, no, 1], i * 4); q.set(l.H.olcek, (YUVA + i) * 4); q.set(l.H.kayma, (2 * YUVA + i) * 4); });
    harita.dispose(); harita.image = { data: D, width: W, height: H, depth: Z * kat }; harita.needsUpdate = cizelge.needsUpdate = true; YAPI_ISIK.yapiKar.value.set(...kar); YAPI_ISIK.yapiBol.value.set(1 / SIRA, 1 / SIRA, 1 / kat); return this;
  }
}
