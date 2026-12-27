// Kendi hareketi olan yakın nesneler (işçi, iş araçları, elindekiler). Birikimli kenar yumuşatma (goruntu.js) bir pikselin önceki karedeki yerini yalnız kameradan
// bilir: kamerayla birlikte giden kamyon ve yürüyen işçi yere yapışık sanılır, üstünde tarak gibi izler kalırdı.
//
// Sert parça saydamlık kanalına yalnız sıra numarasını yazar; o sıradaki dizey "şimdiki görüş yeri → önceki karedeki ekran yeri" işini yuvarlamadan yapar (yuvarlanan hareket
// birikimde büyür, kamyonun düz kenarı dalgalanırdı). Kemikli ağ da kökünün dizeyini kullanır, kemiklerin payını (kolun sallanması) ekran pikseli olarak ekler; bu payın
// yuvarlaması her karede başka yöne düşer (kum), böylece birikimde toplanmaz.
//
// Kod: kanal 16 bitlik ondalıktır, eksi sayıların bit dizisi kullanılır. 1024 + sıra (0…253) sert parça; 1280 + yuva * 123 * 123 + pay kemikli ağ (iki yuva, dizeyi 254 ve 255. sırada).
// Eksi sayı kanalda başka anlama gelmez: 0…1 sıradan yüzey, 2…1999 trafikteki araç, 2000+ içinde gezilen tramvay.
import * as THREE from 'three';

const MENZIL = 48, KAT = 61, YAN = KAT * 2 + 1, SERT = 254, YUVA = 2, D = value => ({ value }), SATIR = new Float32Array(256 * 16);
const satir = new THREE.DataTexture(SATIR, 4, 256, THREE.RGBAFormat, THREE.FloatType); satir.needsUpdate = true;
export const HAR = { ac: D(0), boy: D(new THREE.Vector2(1, 1)), kum: D(new THREE.Vector2(0.5, 0.5)), satir: D(satir) }, liste = new Set();
/** im: kanalın eksi değeri, is: görüş uzayındaki yer, boy: ekran (piksel) → önceki karedeki yeri (0…1), z: 0 ise yok */
export const HAR_OKU = /* glsl */`uniform highp sampler2D hSatir; vec3 harOnce(float im, vec3 is, vec2 boy) { int n = int(packHalf2x16(vec2(im, 0.0)) & 0x7FFFu) - 1024, m = n - 256; vec2 pay = vec2(0.0);
        if (m >= 0) { n = ${SERT} + m / ${YAN * YAN}; m = m % ${YAN * YAN}; vec2 k = vec2(m % ${YAN}, m / ${YAN}) - ${KAT}.0; pay = sign(k) * k * k * ${(MENZIL / KAT / KAT).toFixed(9)} / boy; }
        vec4 e = mat4(texelFetch(hSatir, ivec2(0, n), 0), texelFetch(hSatir, ivec2(1, n), 0), texelFetch(hSatir, ivec2(2, n), 0), texelFetch(hSatir, ivec2(3, n), 0)) * vec4(is, 1.0); return e.w > 0.0 ? vec3(e.xy / e.w * 0.5 + 0.5 + pay, 1.0) : vec3(0.0); }`;
const SERT_YAZ = 'if (hAc > 0.5 && hNo > 0) gl_FragColor.a = unpackHalf2x16(0x8000u | uint(hNo)).x;';
const KEMIK_YAZ = /* glsl */`if (hAc > 0.5 && hNo > 0) { vec2 r = (hFark.xy - hYer.xy / hYer.z * hFark.z) / (hYer.z + hFark.z) * 0.5 * hBoy; vec2 k = clamp(floor(sign(r) * sqrt(abs(r) * ${(KAT * KAT / MENZIL).toFixed(6)}) + hKum), -${KAT}.0, ${KAT}.0) + ${KAT}.0; gl_FragColor.a = hYer.z + hFark.z > 0.0 ? unpackHalf2x16(0x8000u | uint(int(k.x) + int(k.y) * ${YAN} + hNo)).x : 1.0; }`;
const koy = (s, a, b) => { if (!s.includes(a)) throw new Error('hareket: ' + a); return s.replace(a, () => b); };

function malzemeyeEk(m, u, kemikli, tek) {
  const once = m.onBeforeCompile, ad = m.customProgramCacheKey; m.customProgramCacheKey = function () { return ad.call(this) + 'hareketli' + kemikli + tek; }; m.onBeforeCompile = function (s, c) {
    once?.call(this, s, c); Object.assign(s.uniforms, u, { hAc: HAR.ac, hBoy: HAR.boy, hKum: HAR.kum }); let v = s.vertexShader; const f = s.fragmentShader, son = f.lastIndexOf('}');
    s.fragmentShader = koy(f.slice(0, son) + (kemikli ? KEMIK_YAZ : SERT_YAZ) + f.slice(son), '#include <common>', '#include <common>\nuniform float hAc; uniform int hNo;' + (kemikli ? ' uniform vec2 hBoy, hKum; varying vec3 hYer, hFark;' : '')); if (!kemikli) return;
    v = koy(v, '#include <common>', `#include <common>\nuniform mat4 hKare, hGecis; varying vec3 hYer, hFark; uniform highp sampler2D hKemik; mat4 hKem(float i) { int n = textureSize(hKemik, 0).x, j = int(i) * 4, x = j % n, y = j / n; return mat4(texelFetch(hKemik, ivec2(x, y), 0), texelFetch(hKemik, ivec2(x + 1, y), 0), texelFetch(hKemik, ivec2(x + 2, y), 0), texelFetch(hKemik, ivec2(x + 3, y), 0)); }`);
    v = koy(v, '#include <displacementmap_vertex>', '#include <displacementmap_vertex>\nvec4 hHam = vec4(transformed, 1.0);');
    v = koy(v, '#include <project_vertex>', `#include <project_vertex>\n{ vec3 oyna = ${tek ? '((hKem(skinIndex.x) - boneMatX) * hHam).xyz' : '((hKem(skinIndex.x) - boneMatX) * hHam).xyz * skinWeight.x + ((hKem(skinIndex.y) - boneMatY) * hHam).xyz * skinWeight.y + ((hKem(skinIndex.z) - boneMatZ) * hHam).xyz * skinWeight.z + ((hKem(skinIndex.w) - boneMatW) * hHam).xyz * skinWeight.w'};\n hYer = (hKare * vec4(transformed, 1.0)).xyw; hFark = (hKare * vec4(oyna, 0.0)).xyw + (hGecis * vec4(transformed + oyna, 1.0)).xyw; }`);
    s.vertexShader = v;
  }; m.needsUpdate = true;
}

/** Nesneyi izlemeye alır: saydam olmayan her ağın malzemesi önceki duruşu da hesaplar. Malzemesini başka ağla paylaşan durağan parçanın malzemesi çoğaltılır. isle() sonrasında çağrılır */
export function hareketli(kok) {
  kok.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.userData.har || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || o.material.transparent || o.customProgram) return; let m = o.material;
    if (m.userData.har && m.userData.har.iskelet !== o.skeleton || m.userData.har && !o.isSkinnedMesh) { const e = m, k = e.userData.har; m = e.clone(); m.onBeforeCompile = k.ham; m.customProgramCacheKey = k.ad; m.userData = { ...e.userData, har: null }; o.material = m; }
    let h = m.userData.har; if (!h) { const u = { hNo: D(0) }; h = { u, iskelet: o.skeleton, ham: m.onBeforeCompile, ad: m.customProgramCacheKey, eski: new THREE.Matrix4(), var: false, aglar: [], toJSON: () => undefined }; if (o.isSkinnedMesh) Object.assign(u, { hKare: D(new THREE.Matrix4()), hGecis: D(new THREE.Matrix4()), hKemik: D(null) }); m.userData.har = h; malzemeyeEk(m, u, !!o.isSkinnedMesh, !!(o.skeleton && o.skeleton.ust)); liste.add(h); m.addEventListener('dispose', () => { liste.delete(h); u.hKemik?.value?.dispose(); }); }
    h.aglar.push(o); o.userData.har = true;
  }); return kok;
}
const gorunur = o => { for (; o; o = o.parent) { if (!o.visible) return null; if (o.isScene) return o; } return null; };
const R = new THREE.Matrix4(), T = new THREE.Matrix4(), YUVALAR = Array.from({ length: YUVA }, () => ({ kok: null, R: new THREE.Matrix4() })); let sira = 0, uyar = false;
const yazSatir = (n, vp, R, kam) => { T.multiplyMatrices(vp, R).multiply(kam); SATIR.set(T.elements, n * 16); };
/** Katı yüzeyler çizilmeden önce: her nesnenin önceki karedeki yeri. vp: önceki karenin görüş × izdüşüm dizeyi; kam: kameranın dünya dizeyi; kes: kesme, önceki kare yok */
export function hareketBasla(sahne, vp, kam, boy, kes) {
  if (!liste.size) return; HAR.boy.value.copy(boy); HAR.ac.value = 1; sira = (sira + 1) % 4096; HAR.kum.value.set(sira * 0.6180339887 % 1, (sira * 0.6180339887 + 0.5) % 1); let n = 0, y = 0;
  for (const h of liste) {
    const o = h.aglar.find(q => gorunur(q) === sahne); if (!o) { h.var = false; h.simdi = null; continue; } h.simdi = o; o.updateWorldMatrix(true, false); const M = o.matrixWorld, { hNo, hKare, hGecis, hKemik } = h.u, dur = !h.var || kes; if (dur) h.eski.copy(M);
    if (!hKemik) { if (n >= SERT) { hNo.value = 0; if (!uyar) { uyar = true; console.warn('hareket: ' + SERT + ' parçadan çoğu izlenmiyor'); } continue; } R.copy(M).invert().premultiply(h.eski); yazSatir(n, vp, R, kam); hNo.value = 1024 + n++; continue; }
    // kemikli ağ: aynı iskeletin parçaları bir yuvayı paylaşır; ikiden çok iskelet varsa fazlası son yuvanın taşınışına göre yazılır
    let j = 0; while (j < y && YUVALAR[j].kok !== o.skeleton) j++; if (j === y && y < YUVA) { const q = YUVALAR[y++]; q.kok = o.skeleton; q.R.copy(M).invert().premultiply(h.eski); yazSatir(SERT + j, vp, q.R, kam); } else if (j === y) j = YUVA - 1;
    hNo.value = 1280 + j * YAN * YAN; T.multiplyMatrices(YUVALAR[j].R, M); hKare.value.multiplyMatrices(vp, T); const e = hGecis.value.elements, a = h.eski.elements, b = T.elements; for (let i = 0; i < 16; i++) { const f = a[i] - b[i]; e[i] = Math.abs(f) < 1e-8 ? 0 : f; } hGecis.value.premultiply(vp);
    const s = o.skeleton; if (!s.boneTexture) s.computeBoneTexture(); if (!hKemik.value) { const t = s.boneTexture; hKemik.value = new THREE.DataTexture(new Float32Array(t.image.data.length), t.image.width, t.image.height, t.format, t.type); } if (dur) { s.update(); hKemik.value.image.data.set(s.boneMatrices); hKemik.value.needsUpdate = true; }
  }
  for (const q of YUVALAR) q.kok = null; satir.needsUpdate = true;
}
/** Katı yüzeyler çizildikten sonra: bu karenin duruşu saklanır */
export function hareketBitir() {
  if (!HAR.ac.value) return; HAR.ac.value = 0; for (const h of liste) { const o = h.simdi; if (!o) continue; h.eski.copy(o.matrixWorld); h.var = true; const t = h.u.hKemik?.value; if (t) { t.image.data.set(o.skeleton.boneMatrices); t.needsUpdate = true; } }
}
