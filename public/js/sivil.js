// Sivillerin çizimi: 16 ayrı kişi (kış ve ılık hava giyimi), yüzleri, giysileri ve hareketleriyle. Modeller bizim üretimimizdir; veri/sivil.bin'den ayrı iş parçacığında açılır (sivil-isci.js).
// Kalabalığın hepsi tek çağrıyla çizilir: ortak köşe dizisi, kişi başına bir aralık. Kemikler karttadır: hareketler bir dokuda hazır durur, kişi yalnız hangi karede olduğunu söyler.
import * as THREE from 'three';
import { isik, SIS_GLSL } from './atmosfer.js'; import { meydanIsik } from './insan.js';
const D = v => ({ value: v }), bos3 = () => { const t = new THREE.DataArrayTexture(new Uint8Array([128, 128, 255, 255]), 1, 1, 1); t.needsUpdate = true; return t; };
/** Bütün sivil malzemelerinin paylaştığı değerler */
const U = { sMeydan: meydanIsik, sHar: D(null), sNorT: D(null), sTonT: D(null), sBoy: D(new THREE.Vector2(1, 1)), sBas: D(Array.from({ length: 5 }, () => new THREE.Vector3())), sAyakK: D(new THREE.Vector2(-9, -9)), sGunes: D(isik.yon.value), /* 1 m'nin 1 m uzaktan kaç piksel olduğu ve giysi dokusunda kaç göz olduğu: uzaktakinin doku katı bundan seçilir */ sPiks: D(1158), sDoku: D(520), sAyak: D(Array.from({ length: 20 }, () => new THREE.Vector3())) };
export const EN = 10;   // kişi başına veri: 4 dizey, 2 hareket, 2 renk (24 bitlik sayılar), 1 ayakların hızı, 1 yedek
/** durum: 0 açılmadı, 1 yükleniyor, 2 hazır, -1 açılamadı */
/** kapali: zayıf telefon. Yeni kişiler ve 9 MB'lık dosyaları hiç açılmaz, sade kişiler kalır */
export const sivil = { kapali: false, durum: 0, bas: null, kat: null, geo: null, har: null, sat: null, mevsim: 'ilik', hazirMi: () => sivil.durum === 2 };
const MEVSIM = { kis: ['kabanli', 'montlu', 'mantolu', 'sacliKadin', 'ogrenci', 'teyze', 'dede', 'cocukMont', 'kizMont', 'kapusonlu'], ilik: ['hirkali', 'tunikli', 'kotCeketli', 'kapusonlu', 'teyzeIlik', 'ceketli', 'cocukIlik', 'ogrenci', 'montlu'] };
let isci = null, katman = null, sira = [], gidecek = [], bekleyen = new Set(), dinle = new Set(), yer = new Map();
const cagir = () => { for (const f of [...dinle]) f(); };
/** Yüklemeyi başlatır; birden çok çağrı tek yüklemedir. f: hazır olunca (ve mevsim değişince) çağrılır. cizer verilirse sıkıştırılmış doku desteği ona sorulur (yoksa bunun için ayrı bir çizim yüzeyi açılır, o da kareyi uzatır) */
export function sivilAc(f, cizer) {
  if (sivil.kapali) return; if (f) dinle.add(f); if (sivil.durum === 2) { f?.(); return; } if (sivil.durum || typeof Worker === 'undefined' || typeof document === 'undefined') return; sivil.durum = 1; const boz = h => { console.warn('siviller açılamadı:', h); sivil.durum = sivil.geo ? sivil.durum : -1; isci?.terminate(); isci = null; };
  try { const g = cizer ? cizer.getContext() : document.createElement('canvas').getContext('webgl2'), bptc = !!g?.getExtension('EXT_texture_compression_bptc'); if (!cizer) g?.getExtension('WEBGL_lose_context')?.loseContext(); sivil.bicim = bptc ? 'bc7' : 'rgba'; isci = new Worker(new URL('./sivil-isci.js', import.meta.url), { type: 'module' }); isci.onerror = e => boz(e.message); isci.onmessage = ({ data }) => { if (data.tur === 'ag') { kur(data); } else if (data.tur === 'tamam') iste(); else if (data.tur === 'doku') sira.push(data); else boz(data.hata); }; isci.postMessage({ url: new URL('../veri/sivil.bin', import.meta.url).href, bicim: sivil.bicim }); } catch (h) { boz(h); }
}
export const sivilBirak = f => dinle.delete(f);
/** Karta gidecek doku bekliyor mu */
export const sivilBekler = () => sira.length > 0 || !!katman || gidecek.length > 0;
function kur({ bas, ag, har }) {
  sivil.bas = bas; sivil.kat = ag.kat; sivil.sat = har.sat; bas.kisiler.forEach((k, i) => yer.set(k.ad, i)); const g = new THREE.BufferGeometry(), ek = (ad, d, n, nor) => g.setAttribute(ad, new THREE.BufferAttribute(d, n, nor)); ek('position', ag.P, 4, true); ek('sUv', ag.U, 2, true); ek('sKem', ag.S, 4, true); ek('sAg', ag.W, 4, true); ek('sNor', ag.E, 4, true); ek('sTon', ag.R, 4, true); g.setIndex(new THREE.BufferAttribute(ag.I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); g.dispose = () => {}; gidecek = [...Object.values(g.attributes), g.index]; for (const a of gidecek) a.onUpload(function () { this.array = null; }); sivil.geo = g;
  const t = new THREE.DataTexture(har.D, har.en, har.boy, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; U.sHar.value = t; gidecek.push(t); U.sBoy.value.set(har.en, har.boy); U.sAyakK.value.fromArray(bas.ayak); bas.bedenler.forEach((b, i) => { U.sBas.value[i].fromArray(b.P[bas.bas]); const [s, g] = bas.ayak, A = U.sAyak.value; A[i * 4].set(s, g, b.taban); A[i * 4 + 1].fromArray(b.P[s]); A[i * 4 + 2].fromArray(b.P[g]); A[i * 4 + 3].set(b.P[s][1] + 1, 0, 0); });
}
const liste = m => MEVSIM[m].filter(a => yer.has(a)).map(a => yer.get(a));
function dokuYap(n) {
  U.sDoku.value = sivil.bicim === 'bc7' ? 520 : 260; const N = sivil.bas.boyut >> (sivil.bicim === 'bc7' ? 0 : 1), yap = () => { const mip = []; for (let w = N; ; w >>= 1) { const b = sivil.bicim === 'bc7' ? w * w : w * w * 4; mip.push({ data: new Uint8Array(b * n), width: w, height: w }); if (w <= 4) break; } let t; if (sivil.bicim === 'bc7') t = new THREE.CompressedArrayTexture(mip, N, N, n, THREE.RGBA_BPTC_Format, THREE.UnsignedByteType); else { t = new THREE.DataArrayTexture(mip[0].data, N, N, n); t.mipmaps = mip; } t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 2; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace; return t; };
  return { n, nor: yap(), ton: yap(), say: 0 };
}
/** Mevsimin kişilerini iş parçacığından ister */
function iste() { if (!isci || !sivil.bas) return; const l = liste(sivil.mevsim); if (!l.length) return; katman = { ...dokuYap(l.length), no: new Map(l.map((i, q) => [i, q])), kisiler: l, mevsim: sivil.mevsim }; sira = []; bekleyen = new Set(l); isci.postMessage({ liste: l }); }
/** Köşe dizilerini ve hareket dokusunu karta birer birer gönderir; hepsi ilk çizime kalsaydı o kare uzardı. Diziyi boş yükleyici ağ (yuk) sahiplenir: three onu bir sonraki karede yollar, gidince dizi boşalır */
function gonder(cizer, yuk) {
  const g = yuk.geometry; if (g.attributes.gelen?.array === null) g.deleteAttribute('gelen'); if (g.index?.array === null) g.setIndex(null); while (gidecek.length && gidecek[0].array === null) gidecek.shift(); const a = gidecek[0]; if (!a) return false;
  if (a.isTexture) { cizer.initTexture(a); gidecek.shift(); } else if (a === sivil.geo.index) g.setIndex(a); else g.setAttribute('gelen', a); return true;
}
/** Yükleyici ağ bırakılmadan önce: ortak diziler onunla birlikte karttan silinmesin */
export const sivilEmanet = yuk => { yuk.geometry.deleteAttribute('gelen'); yuk.geometry.setIndex(null); };
/** Karede en çok bir dizi ya da bir kişinin tek dokusu karta gider; hepsi bitince yeni çizim başlar */
export function sivilAdim(cizer, yuk) {
  if (gonder(cizer, yuk) || !sira.length || !katman) return; const e = sira[0], q = katman.no.get(e.i); if (q === undefined || !bekleyen.has(e.i)) { sira.shift(); return; }
  const v = e.n || e.t, d = e.n ? katman.nor : katman.ton; let y = 0; for (const m of d.mipmaps) { const u = m.data.length / katman.n; m.data.set(v.subarray(y, y + u), q * u); y += u; } if (d.isCompressedArrayTexture) d.addLayerUpdate(q); d.needsUpdate = true; if (sivil.bicim === 'bc7' || bekleyen.size === 1) cizer.initTexture(d);
  if (e.n) { e.n = null; return; } sira.shift(); bekleyen.delete(e.i); if (bekleyen.size) return;
  const eski = [U.sNorT.value, U.sTonT.value]; U.sNorT.value = katman.nor; U.sTonT.value = katman.ton; for (const o of eski) o?.dispose(); for (const o of [katman.nor, katman.ton]) for (const m of o.mipmaps) m.data = new Uint8Array(0); sivil.secili = katman; sivil.durum = 2; katman = null; cagir();
}
/** 'kis' ya da 'ilik'. Yeni takım hazır olana dek eski görünüş sürer */
export function sivilMevsim(m) { if (!MEVSIM[m] || m === sivil.mevsim) return; sivil.mevsim = m; if (sivil.bas) iste(); }

// ---- malzeme ----
export const KOSE = /* glsl */`
uniform highp sampler2D sHar; uniform vec2 sBoy; uniform vec3 sBas[5]; attribute vec2 sUv; attribute vec4 sKem, sAg, sNor, sTon; vec4 sX, sY, sZ;
void sEkle(float x0, float y, float w) { vec2 u = vec2(1.0, 1.0) / sBoy; sX += texture2D(sHar, vec2(x0 + 0.5, y) * u) * w; sY += texture2D(sHar, vec2(x0 + 1.5, y) * u) * w; sZ += texture2D(sHar, vec2(x0 + 2.5, y) * u) * w; }
void sKemik(vec4 a, vec4 k, vec4 w) { sX = sY = sZ = vec4(0.0); for (int i = 0; i < 4; i++) { if (w[i] <= 0.0) break; float x = a.x + k[i] * 3.0; if (a.w < 0.999) sEkle(x, a.y, w[i] * (1.0 - a.w)); if (a.w > 0.001) sEkle(x, a.z, w[i] * a.w); } }
vec3 sDon(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }`;
/** Kemik numarası (sKem) karta 0-1 arası gider, burada tam sayıya döner: tam sayı olarak bağlansa Windows'ta sürücü köşe gölgelendiricisini ilk çizimde bir daha derler, oyun takılır.
 *  Köşe işi: kişinin dizeyi ve iki hareketin karışımı; baş ve boyun ayrıca bakılan yana döner. Sonuç sP (yer) ve sX, sY, sZ */
export const ISLE = /* glsl */`
int sNo = int(getIndirectIndex(gl_DrawID)); mat4 batchingMatrix = mat4(texelFetch(batchingTexture, ivec2(0, sNo), 0), texelFetch(batchingTexture, ivec2(1, sNo), 0), texelFetch(batchingTexture, ivec2(2, sNo), 0), texelFetch(batchingTexture, ivec2(3, sNo), 0));
vec4 sA = texelFetch(batchingTexture, ivec2(4, sNo), 0), sE = texelFetch(batchingTexture, ivec2(5, sNo), 0); vec4 sKm = floor(sKem * 255.0 + 0.5); sKemik(sA, sKm, sAg); vec4 sO = vec4(position.xyz * 1.2000366, 1.0); vec3 sP = vec3(dot(sX, sO), dot(sY, sO), dot(sZ, sO)); float sBk = 0.0;
if (abs(sE.y) > 0.002) { for (int i = 0; i < 4; i++) sBk += sAg[i] * (sKm[i] == 4.0 ? 1.0 : sKm[i] == 3.0 ? 0.42 : 0.0); if (sBk > 0.01) { vec4 x0 = sX, y0 = sY, z0 = sZ; sKemik(sA, vec4(4.0), vec4(1.0, 0.0, 0.0, 0.0)); vec4 b = vec4(sBas[int(sE.w)], 1.0); vec3 m = vec3(dot(sX, b), dot(sY, b), dot(sZ, b)); sP = m + sDon(sP - m, sE.y * sBk); float c = cos(sE.y * sBk), s = sin(sE.y * sBk); sX = c * x0 + s * z0; sY = y0; sZ = c * z0 - s * x0; } }
sP.y += 1.0;`;
/** Binanın gölgesi köşede okunur: yerden yansıyan ışık yumuşaktır, uzaktaki kişide ise piksel piksel bakmanın karşılığı görünmez. Güneşe doğru bir adım ileriden bakılır, kişi kendi gölgesine düşmez */
// uzaktakinin havası da köşede hesaplanır (renge eklenen ve renkten kalan pay): kişinin boyunca değişmez
const SIS_KOSE = `
#if defined( S_UZAK ) && defined( USE_FOG )
uniform float evren[8]; uniform float sisRenk[6]; varying vec4 vsSis;
${SIS_GLSL}
#endif
`;
const KOSE_GOLGE = /* glsl */`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#endif
`;
/** sGolge(yer): binaların gölgesi, haritadan tek okuma */
export const TEK_GOLGE = /* glsl */`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
float sGolgeOku(sampler2DShadow h, vec3 k, float b) {
#ifdef USE_REVERSED_DEPTH_BUFFER
float z = k.z - b; if (z <= 0.0) return 1.0;
#else
float z = k.z + b; if (z >= 1.0) return 1.0;
#endif
return texture(h, vec3(k.xy, z)); }   // köşede düz okuma sıfırıncı kattır; textureLod gölge dokusunda Windows sürücüsünde derlenmez
float sGolge(vec3 p) { vec3 k = (directionalShadowMatrix[0] * vec4(p, 1.0)).xyz; vec2 e = abs(k.xy - 0.5) * 2.0; float d = smoothstep(0.86, 0.98, max(e.x, e.y)), g = 1.0; if (d < 1.0) g = sGolgeOku(directionalShadowMap[0], k, directionalLightShadows[0].shadowBias);
#if NUM_DIR_LIGHT_SHADOWS > 1
if (d > 0.0) { k = (directionalShadowMatrix[1] * vec4(p, 1.0)).xyz; g = mix(g, all(lessThan(abs(k.xy - 0.5), vec2(0.498))) ? sGolgeOku(directionalShadowMap[1], k, directionalLightShadows[1].shadowBias) : 1.0, d); }
#else
g = mix(g, 1.0, d);
#endif
return g; }
#endif`;
const koy = (s, a, b) => { if (!s.includes(a)) throw new Error('sivil: ' + a); return s.replace(a, () => b); };
function kisiYama(s) {
  Object.assign(s.uniforms, U); let v = s.vertexShader, f = s.fragmentShader; const bulut = THREE.ShaderChunk.shadowmap_pars_fragment.match(/#define BULUT_GOLGE[\s\S]*?\n}\n/)?.[0] || ''; v = koy(v, '#include <common>', '#include <common>\n#define S_KISI\nuniform vec2 sAyakK; uniform vec3 sGunes; uniform float sPiks, sDoku; varying vec3 vsA, vsB, vsC; varying vec4 vsU, vsR; varying float vsG; flat varying float vsH, vsL;'); v = koy(v, '#include <shadowmap_pars_vertex>', '#include <shadowmap_pars_vertex>' + KOSE_GOLGE + TEK_GOLGE + SIS_KOSE + bulut); v = koy(v, '#include <batching_pars_vertex>', '#include <batching_pars_vertex>\n' + KOSE);
  v = koy(v, '#include <batching_vertex>', ISLE); v = koy(v, '#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(dot(sX.xyz, sNor.xyz), dot(sY.xyz, sNor.xyz), dot(sZ.xyz, sNor.xyz)));');
  v = koy(v, '#include <begin_vertex>', /* glsl */`vec3 transformed = sP; { mat3 m = normalMatrix * mat3(batchingMatrix); vsA = m * vec3(sX.x, sY.x, sZ.x); vsB = m * vec3(sX.y, sY.y, sZ.y); vsC = m * vec3(sX.z, sY.z, sZ.z); int y = int(sNor.w * 127.0 + 0.5); vec3 r = vec3(1.0); if (y < 8) { uint p = uint(texelFetch(batchingTexture, ivec2(6 + y / 4, sNo), 0)[y % 4]); r = vec3(float(p >> 16u), float(p >> 8u & 255u), float(p & 255u)) / 255.0; r = r * r * 0.985 + 0.012; } vsU = vec4(sUv, sE.x, float(y)); vsH = sE.z; { vec2 b = sKm.xx - sAyakK; vec2 a = texelFetch(batchingTexture, ivec2(8, sNo), 0).xy; if (b.x > -0.5 && b.x < 1.5) vsH = a.x; else if (b.y > -0.5 && b.y < 1.5) vsH = a.y; } vsR = vec4(sTon.w > 0.5 ? r * sTon.rgb * sTon.rgb * 3.25 : r, sTon.w); vsG = 1.0; vsL = 0.0;
#ifdef S_UZAK
// uzaktakinin dokusu kişi başına tek kattan okunur: üçgenleri küçük, dokudaki yerleri dağınıktır; kartın iki kat arasında karıştırması ve yönlü süzmesi belleği boşuna yorardı
{ float l = max(0.0, log2(sDoku * length((viewMatrix * (batchingMatrix[3] + vec4(0.0, 0.9, 0.0, 0.0))).xyz) / sPiks)), k = floor(l); vsL = k + smoothstep(0.3, 0.7, l - k); }
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
vsG = sGolge((batchingMatrix * vec4(sP, 1.0)).xyz + sGunes * 0.9 + vec3(0.0, 0.25, 0.0));
#endif
#ifdef BULUT_GOLGE
vsG *= bulutGolgesi((batchingMatrix * vec4(sP, 1.0)).xyz);
#endif
#if defined( S_UZAK ) && defined( USE_FOG )
{ vec3 y = (batchingMatrix * vec4(sP, 1.0)).xyz - cameraPosition, a = sisUygula(vec3(0.0), y, cameraPosition.y); vsSis = vec4(a, sisUygula(vec3(1.0), y, cameraPosition.y).x - a.x); }
#endif
}`);
  f = koy(f, '#include <common>', '#include <common>\n#define S_KISI\nuniform float sMeydan;\nuniform highp sampler2DArray sNorT, sTonT; varying vec3 vsA, vsB, vsC; varying vec4 vsU, vsR; varying float vsG; flat varying float vsH, vsL;\n#if defined( S_UZAK ) && defined( USE_FOG )\nvarying vec4 vsSis;\n#endif\nfloat sTen = 0.0, sParlak = 0.02, sUs = 10.0;');
  // kumaş ve ten ışığı sınırda biraz içine alır (tüy, deri altı); ayakkabı, saç ve tende ince bir parlama vardır
  f = koy(f, '#include <lights_lambert_pars_fragment>', /* glsl */`#include <lights_lambert_pars_fragment>
void RE_Direct_Sivil(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 CN, const in LambertMaterial M, inout ReflectedLight R) { float d = dot(N, L.direction); vec3 w = mix(vec3(0.07), vec3(0.15, 0.075, 0.05), sTen), k = clamp((d + w) / (1.0 + w), 0.0, 1.0) * smoothstep(-w.x, 0.12, d); R.directDiffuse += k * L.color * BRDF_Lambert(M.diffuseColor); 
#ifdef S_UZAK
// kumaşın parlaması orta uzaklıkta da görülmez; deri ayakkabı, saç ve tende görülür
if (d > 0.0 && sParlak > 0.03) {
#else
if (d > 0.0) {
#endif
vec3 H = normalize(L.direction + V); float h = clamp(dot(N, H), 0.0, 1.0), g = 1.0 - clamp(dot(N, V), 0.0, 1.0); g *= g; R.directDiffuse += L.color * d * (sParlak * (sUs + 2.0) * 0.04 * pow(h, sUs) * (1.0 + 3.0 * g * g) + 0.012 * g * g);
} }
#undef RE_Direct
#define RE_Direct RE_Direct_Sivil`);
  f = koy(f, '#include <color_fragment>', /* glsl */`#include <color_fragment>
{
#ifdef S_UZAK
vec3 t = vsR.w > 0.7 ? vec3(0.5547) : textureLod(sTonT, vsU.xyz, vsL).rgb;
#else
vec3 t = texture(sTonT, vsU.xyz).rgb;
#endif
diffuseColor.rgb = vsR.rgb * t * t * 3.25; if (!gl_FrontFacing) diffuseColor.rgb *= 0.4; float y = vsU.w; sTen = step(4.5, y) * step(y, 5.5); if (sTen > 0.5) { sParlak = 0.05; sUs = 22.0; } else if (y > 2.5 && y < 3.5) { sParlak = 0.09; sUs = 38.0; } else if (y > 3.5 && y < 4.5) { sParlak = 0.045; sUs = 20.0; } }`);
  // uzaktakiler: güneşin gölgesi de köşeden gelir. Oyunun ışık parçası tanınmazsa olduğu gibi kalır (piksel piksel gölge, yalnız biraz daha pahalı)
  { let I = THREE.ShaderChunk.lights_fragment_begin; const tek = r => { const y = I.match(r); return y?.length === 1 && y[0]; }, y = tek(/directLight\.color \*= golgeHesapla\([^\n]*;/g), b = bulut && tek(/directLight\.color \*= bulutGolgesi\([^\n]*;/g); if (y) { I = I.replace(y, () => '\n#ifdef S_UZAK\ndirectLight.color *= vsG;\n#else\n' + y + '\n#endif\n'); if (b) I = I.replace(b, () => '\n#ifndef S_UZAK\n' + b + '\n#endif\n'); f = koy(f, '#include <lights_fragment_begin>', I); } }
  f = koy(f, '#include <fog_fragment>', '#if defined( S_UZAK ) && defined( USE_FOG )\ngl_FragColor.rgb = gl_FragColor.rgb * vsSis.w + vsSis.xyz;\n#else\n#include <fog_fragment>\n#endif');
  // güneşli döşemeden yansıyan ışık: güneşe sırtını dönen yüz kapkara kalmaz; binanın gölgesinde yoktur
  f = koy(f, '#include <lights_fragment_end>', /* glsl */`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0 && defined( USE_FOG )
{ vec3 yu = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; float gy = max(0.0, dot(directionalLights[0].direction, yu)), g = vsG;
reflectedLight.indirectDiffuse += directionalLights[0].color * vec3(1.0, 0.95, 0.87) * (gy * g * (0.5 - 0.5 * dot(normal, yu)) * 0.34) * BRDF_Lambert(diffuseColor.rgb); }
#endif`);
  f = koy(f, '#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
#ifdef S_UZAK
if (vsR.w < 0.2) { vec3 n = textureLod(sNorT, vsU.xyz, vsL).xyz * 2.0 - 1.0; normal = normalize(vsA * n.x + vsB * n.y + vsC * n.z); }   // en sade katta kıvrım dokusu okunmaz
#else
{ vec3 n = texture(sNorT, vsU.xyz).xyz * 2.0 - 1.0; normal = normalize(vsA * n.x + vsB * n.y + vsC * n.z) * (gl_FrontFacing ? 1.0 : -1.0); }
#endif
#ifdef USE_FOG
#ifdef FOG_EXP2
#define S_GECE 0.6
#else
#define S_GECE 1.0
#endif
totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.76, 0.5) * evren[3] * (S_GECE * (0.08 + 0.05 * dot(normal, viewMatrix[1].xyz)) + sMeydan * (0.34 + 0.24 * dot(normal, viewMatrix[1].xyz)));   // gece: çevredeki sokak lambalarının ışığı, park etmiş arabalardaki gibi. Hikâye havasında yakın lambalar ayrıca tek tek hesaplanır
#endif`);
  // hikâye kalabalığı eski kişilerin açık renklerini burada koyulaştırır; bu kişilerin renkleri zaten koyudur, yüzleri kararmasın
  f = koy(f, '#include <emissivemap_fragment>', 'vec3 sRenk = diffuseColor.rgb;\n#include <emissivemap_fragment>'); f = koy(f, '#include <lights_lambert_fragment>', 'diffuseColor.rgb = sRenk;\n#include <lights_lambert_fragment>');
  s.vertexShader = v; s.fragmentShader = koy(f, '#include <dithering_fragment>', '#include <dithering_fragment>\n if (vsH > 1.5) gl_FragColor.a = floor(vsH + 0.5);');
}
/** insan.js'in malzemesine yeni çizimi ekler; eski (örnekli) ağlar eski görünüşüyle çizilmeye devam eder. Hikâyenin üstüne eklediği yamalar korunur.
 *  three malzemenin değerlerini tek listede tutar: iki çizimin değerleri de listede durmazsa giriş sürerken eski kişilerin yürüyüşü donardı */
export function sivilMalzeme(m) { if (m.userData.sivil) return m; m.userData.sivil = true; const e = m.onBeforeCompile, k = m.customProgramCacheKey; const ek = {}; m.onBeforeCompile = function (s, c) { const o = new Set(Object.keys(s.uniforms)); if (s.batching) kisiYama(s); else e.call(this, s, c); for (const a in s.uniforms) if (!o.has(a)) ek[a] = s.uniforms[a]; for (const a in ek) s.uniforms[a] ??= ek[a]; }; m.customProgramCacheKey = function () { return 'sivil' + k.call(this); }; m.needsUpdate = true; return m; }
/** Uzaktakilerin malzemesi: m ile aynı görünüş, daha az iş (kumaş parlamaz, gölge, bulut gölgesi ve hava köşede, doku tek kattan, arka yüz yok). m'nin sonradan aldığı yamalar (hikâyenin karı) ve tanımlar ona da geçer */
const UZAK = new WeakMap(); export function uzakMalzeme(m) {
  let u = UZAK.get(m); if (u) return u; UZAK.set(m, u = m.clone()); u.name = (m.name || 'insan') + '-uzak'; u.userData = {}; u.side = THREE.FrontSide; for (const [ad, al] of [['version', () => m.version], ['defines', () => m.defines]]) Object.defineProperty(u, ad, { get: al, set() {}, configurable: true });
  u.onBeforeCompile = (s, c) => { m.onBeforeCompile(s, c); s.vertexShader = '#define S_UZAK\n' + s.vertexShader; s.fragmentShader = '#define S_UZAK\n' + s.fragmentShader; }; u.customProgramCacheKey = () => 'uzak' + m.customProgramCacheKey(); m.addEventListener('dispose', () => { UZAK.delete(m); u.dispose(); }); return u;
}

// ---- ağ ----
/** Tek çağrıda çok kişi: three'nin toplu ağ yolunu kullanır (isBatchedMesh), listeyi kendimiz tutarız. sec(f): görünenleri ekle() ile doldurur */
export class SivilAg extends THREE.Mesh {
  constructor(veri, malz, n, sec) {
    super(sivil.geo, malz); this.isBatchedMesh = true; this.sec = sec; this._multiDrawStarts = new Int32Array(n); this._multiDrawCounts = new Int32Array(n); this._multiDrawCount = 0; this._matricesTexture = veri; this._colorsTexture = null; const k = Math.max(4, Math.ceil(Math.sqrt(n))), t = this._indirectTexture = new THREE.DataTexture(new Uint32Array(k * k), k, k, THREE.RedIntegerFormat, THREE.UnsignedIntType); t.needsUpdate = true; this.ucgen = 0;
    this.matrixAutoUpdate = false; this.receiveShadow = true; this.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  }
  intersectsFrustum(f) { this.sec(this, f); return this._multiDrawCount > 0; }
  raycast() {}
  bosalt() { this._multiDrawCount = 0; this.ucgen = 0; }
  /** i: kişinin verideki sırası, aralik: [başlangıç (bayt), sayı] */
  ekle(i, aralik) { const n = this._multiDrawCount++; this._multiDrawStarts[n] = aralik[0]; this._multiDrawCounts[n] = aralik[1]; this._indirectTexture.image.data[n] = i; this.ucgen += aralik[1] / 3; }
  bitir() { if (this._multiDrawCount) this._indirectTexture.needsUpdate = true; }
  dispose() { this._indirectTexture.dispose(); this.dispatchEvent({ type: 'dispose' }); this.birak?.(); }
}
export { U as SIVIL_DEGER, MEVSIM };
