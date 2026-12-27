// Bina cepheleri ve çatıları: doku dizileri (renk + cam payı, kabartma) ve bütün binaların paylaştığı gölgelendirici.
// Dokuları cephe-isci.js çizer; bu dosya işçileri başlatır, sonucu ekran kartına verir ve ışığı hesaplar.
import { isik, evren, sisRenk, TON_GLSL, SONME_GLSL, sonme } from './atmosfer.js';
import * as THREE from 'three';
import { KAT, KATMAN } from './cephe-katman.js';

const bosDizi = (...r) => { const t = new THREE.DataArrayTexture(new Uint8Array(r), 1, 1, 1); t.needsUpdate = true; return t; };
const doku = { cepheler: { value: bosDizi(190, 184, 172, 0) }, kabartma: { value: bosDizi(128, 128, 0, 0) } };

/** Ekran kartı sıkıştırılmış dokuyu tanıyor mu (masaüstünde hep var, telefonda çoğunlukla yok) */
function sikistirmaVar() {
  try { const g = document.createElement('canvas').getContext('webgl2'), v = ['WEBGL_compressed_texture_s3tc', 'WEBGL_compressed_texture_s3tc_srgb', 'EXT_texture_compression_rgtc'].every(a => g.getExtension(a)); g.getExtension('WEBGL_lose_context')?.loseContext(); return v; } catch { return false; }
}
async function dokulariUret(depo = null, boy = (navigator.deviceMemory || 8) > 4 ? 1024 : 512) {
  const sikistir = sikistirmaVar(); if (!sikistir) boy >>= 1; const kademe = [], var_ = new Set();
  for (let q = boy; q >= 1; q = sikistir ? q >> 1 : 0) { const b = sikistir ? Math.max(1, q >> 2) ** 2 * 16 : q * q * 4; kademe.push({ q, b, renk: new Uint8Array(b * KATMAN), kab: new Uint8Array(sikistir ? b * KATMAN : b / 2 * KATMAN) }); }
  const isle = m => { let p = 0, s = 0; for (const k of kademe) { const kb = k.kab.length / KATMAN; k.renk.set(m.renk.subarray(p, p + k.b), m.no * k.b); k.kab.set(m.kab.subarray(s, s + kb), m.no * kb); p += k.b; s += kb; } var_.add(m.no); };
  const calis = liste => new Promise(tamam => {
    const w = new Worker(new URL('./cephe-isci.js', import.meta.url), { type: 'module' }), bit = () => { w.terminate(); tamam(); };
    w.onerror = e => { e.preventDefault(); console.warn('Cephe işçisi yeniden denenecek:', e.message || 'yüklenemedi'); bit(); }; w.onmessage = e => { if (e.data.is !== 'katman') return bit(); depo?.sakla(ANAHTAR + e.data.no, e.data); isle(e.data); }; w.postMessage({ is: 'uret', liste, sikistir, boy });
  });
  const ANAHTAR = `cephe:${boy}${sikistir ? 's' : 'h'}:`; if (depo) for (let i = 0; i < KATMAN; i += 6) { const l = await Promise.all(Array.from({ length: Math.min(6, KATMAN - i) }, (_, j) => depo.oku(ANAHTAR + (i + j)))); if (!l.every(Boolean)) break; l.forEach(isle); }
  // iki işçi yeter: şehir verisi zaten daha uzun sürer. Bellek darlığında düşen işçinin kalanı tek işçiyle tamamlanır.
  const kalan = () => Array.from({ length: KATMAN }, (_, i) => i).filter(i => !var_.has(i)); if (kalan().length) await Promise.all([0, 1].map(p => calis(kalan().filter(i => i % 2 === p))));
  for (let d = 0; d < 4 && var_.size < KATMAN; d++) { await new Promise(r => setTimeout(r, 700 * (d + 1))); await calis(kalan()); }
  if (var_.size < KATMAN) throw new Error('Cephe dokuları üretilemedi: ' + var_.size + '/' + KATMAN);
  const yap = (ad, bicim) => {
    let t; if (sikistir) { t = new THREE.CompressedArrayTexture(kademe.map(k => ({ data: k[ad], width: k.q, height: k.q })), boy, boy, KATMAN, bicim); t.onUpdate = () => { for (const k of t.mipmaps) k.data = null; t.onUpdate = null; }; }
    else { t = new THREE.DataArrayTexture(kademe[0][ad], boy, boy, KATMAN); t.format = ad === 'renk' ? THREE.RGBAFormat : THREE.RGFormat; t.generateMipmaps = true; }
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = sikistir ? 8 : 4; if (ad === 'renk') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const a = yap('renk', THREE.RGBA_S3TC_DXT5_Format), b = yap('kab', THREE.RED_GREEN_RGTC2_Format); kademe.length = 0;
  doku.cepheler.value.dispose(); doku.kabartma.value.dispose(); doku.cepheler.value = a; doku.kabartma.value = b;
}
// yer yoksa yarı boyda bir kez daha
const dokuKur = (depo, boy) => dokulariUret(depo, boy).catch(h => { console.warn(h.message); return dokulariUret(null, 512); }).catch(h => console.error(h));

// Binaların ikinci rengi (bant, balkon korkuluğu, düşey şerit): Konya'da sık görülen boya renkleri
const VURGU = ['#efe9dc', '#e9e4d8', '#8e3b34', '#a4552f', '#c98d4e', '#d8b45c', '#7c6a58', '#5e6266', '#93a07e', '#b9a184', '#c77f63', '#6f8596', '#d9c6a4', '#b5574a', '#e3cf9f', '#a9a59c'];

/** Yansıma için göğün tepe rengi: ışık değerlerinden geri hesaplanır */
const gokUst = { get value() {
  const c = isik.gok.value, gz = 1 - evren[3], k = Math.PI / ((0.35 + 1.05 * gz) * 1.75), r = c.r * k, g = c.g * k, b = c.b * k, p = r * 0.2126 + g * 0.7152 + b * 0.0722, o = 0.48 * gz, ac = (v, i) => Math.max(0.12 * v, 2 * (v - p * o) / (1 - o) - sisRenk[i]);
  return this.v.set(ac(r, 0), ac(g, 1), ac(b, 2));
}, v: new THREE.Vector3() };

const KOSE = /* glsl */`
  attribute vec2 mUv; attribute vec4 bRenk; attribute vec4 bKat; uniform vec3 vurgular[16];
  varying vec3 vSisIsin; varying vec2 vMu; varying vec3 vN; varying vec4 vRenk; flat varying vec3 vKat; flat varying vec3 vVurgu;
  void main() {
    vec4 d = modelMatrix * vec4(position, 1.0); vSisIsin = d.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * d;
    vMu = mUv * 0.02; vN = normal; vRenk = vec4(bRenk.rgb * bRenk.rgb, bKat.z / 255.0); vKat = vec3(bKat.x, bRenk.a * 255.0, bKat.w / 255.0); int by = int(bKat.y + 0.5); vVurgu = vurgular[by & 15];
    // sırt kiremidi, saçak alnı, çanak direği gibi küçük parçalar uzaktaki çeyreklerde çizilmez: ekranda bir pikselin altında kalır, titreşir
    if (by >> 6 == 2) { vec3 o = modelMatrix[3].xyz + vec3((by & 16) != 0 ? 125.0 : -125.0, 0.0, (by & 32) != 0 ? 125.0 : -125.0) - cameraPosition; if (length(vec3(max(abs(o.x) - 125.0, 0.0), o.y, max(abs(o.z) - 125.0, 0.0))) > 420.0) gl_Position = vec4(0.0, 0.0, 2.0, 1.0); }
  }`;

const PIKSEL = /* glsl */`#define LAMBERT
  #include <common>
  precision highp sampler2DArray; uniform sampler2DArray cepheler, kabartma; uniform vec3 isikYon, isikRenk, isikGok, isikYer, gokUst;
  varying vec2 vMu; varying vec3 vN; varying vec4 vRenk; flat varying vec3 vKat; flat varying vec3 vVurgu;
  #include <fog_pars_fragment>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  ${TON_GLSL}
  #ifdef FOG_EXP2
  ${SONME_GLSL.replace('float yanik(', 'float elektrik(')}
  #endif
  #if !(defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0)
    #define SADE
  #endif
  // UZAK: bir pikselin yarım metreyi geçtiği binalar; oda içi, pencere gölgesi ve kabartma orada zaten görünmez
  #if defined( SADE ) || defined( UZAK )
    #define YALIN
  #endif
  #ifdef UZAK
    #define YAK 0.0
  #else
    #define YAK (1.0 - clamp(fw * 1.6 - 0.25, 0.0, 1.0))
  #endif
  float karma(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  // Camın gördüğü çevre: yukarıda gökyüzü, ufka yakın karşı sıradaki binalar
  // yum: geniş cam cephede yansıma camdan cama zıplamasın diye karşı binaların sınırı yumuşar ve alçalır (0-1)
  vec3 cevre(vec3 y, float id, float yum) {
    float g = max(dot(y, vec3(evren[0], evren[1], evren[2])), 0.0), h = max(y.y, 0.0), gz = 1.0 - evren[3];
    vec3 cevreGunes = vec3(sisRenk[3], sisRenk[4], sisRenk[5]), uf = mix(vec3(sisRenk[0], sisRenk[1], sisRenk[2]), cevreGunes, pow(g, 6.0) * 0.75 * evren[7]);
    vec3 gok = mix(uf, gokUst, 1.0 - exp(-h * 4.2)) + cevreGunes * pow(g, 90.0) * 0.55 * gz;
    float a = atan(y.z, y.x) * 5.0 + id, k = karma(vec2(floor(a), id)), ust = (0.03 + 0.2 * k) * (1.0 - 0.65 * yum);
    vec3 bina = (isikGok * 0.42 + isikYer * 0.5 + isikRenk * 0.3) * mix(vec3(0.5, 0.45, 0.38), vec3(0.3, 0.31, 0.33), k) * (0.82 + 0.25 * (1.0 - yum) * (step(0.45, fract(a * 6.0)) * step(0.5, fract(y.y * 26.0)) - 0.28));
    // ufkun altında sokak ve bahçeler: düz, desensiz bir zemin tonu
    vec3 yerR = (isikGok * 0.9 + isikRenk * 0.42 * max(isikYon.y, 0.0)) * vec3(0.25, 0.24, 0.22); bina = mix(yerR, bina, smoothstep(-0.16, 0.02, y.y));
    return mix(bina, gok, smoothstep(ust - 0.015 - 0.07 * yum, ust + 0.03 + 0.1 * yum, y.y));
  }
  // Pencerenin ardındaki oda: bakış ışını kutunun hangi yüzüne çarpıyor (z içeri doğru). rgb yüzey rengi, a derinlik
  vec4 oda(vec2 p, vec3 d, float k) {
    vec3 b = vec3(3.2, 3.05, 3.7); d = mix(d, vec3(1e-4), lessThan(abs(d), vec3(1e-4)));
    vec3 t = (step(0.0, d) * b - vec3(p, 0.0)) / d; float m = min(min(t.x, t.y), t.z); vec3 h = vec3(p, 0.0) + d * m;
    vec3 duv = mix(vec3(0.66, 0.6, 0.5), mix(vec3(0.5, 0.56, 0.6), vec3(0.7, 0.66, 0.6), fract(k * 7.0)), fract(k * 3.7));
    vec3 r = m == t.y ? (d.y > 0.0 ? vec3(0.78) : vec3(0.24, 0.16, 0.1)) : duv;
    if (m == t.z) { r = mix(r, vec3(0.2, 0.13, 0.08), step(h.y, 0.95 + fract(k * 11.0) * 1.1) * step(abs(h.x - 1.0 - k), 0.75)); r = mix(r, vec3(0.42, 0.3, 0.2), step(abs(h.y - 1.9), 0.3) * step(abs(h.x - 2.3), 0.35)); }
    return vec4(r, h.z);
  }
  void main() {
    float kt = vKat.x, id = vKat.y; bool duvar = kt < ${KAT.kiremit}.0 - 0.5; vec2 mu = vMu, duv = mu / vec2(12.8, 12.2); float fw = max(fwidth(mu.x), fwidth(mu.y));
    vec4 ck = texture(cepheler, vec3(duv, kt)); 
    #ifdef UZAK
      const vec2 kb = vec2(0.0);
    #else
      vec2 kb = texture(kabartma, vec3(duv, kt)).xy * 2.0 - 1.004;
    #endif
    vec3 N0 = normalize(vN); bool yatay = abs(N0.y) > 0.985; vec3 T = yatay ? vec3(1.0, 0.0, 0.0) : normalize(vec3(N0.z, 0.0, -N0.x)), B = yatay ? vec3(0.0, 0.0, 1.0) : cross(N0, T);
    vec3 N = normalize(T * kb.x + B * kb.y + N0 * sqrt(max(0.05, 1.0 - dot(kb, kb))));
    // ikinci renk: dokuda mor boyanan yer
    float par = min(ck.r, ck.b), vu = clamp((par - ck.g) / max(par, 0.02) * 1.08 - 0.05, 0.0, 1.0); ck.g = mix(ck.g, par, vu); if (vu > 0.0) ck.rgb = mix(ck.rgb, vec3(par), vu);
    float camM = ck.a, ao = vRenk.a; vec3 r = ck.rgb * mix(vRenk.rgb, vVurgu, vu);
    #ifndef SADE
      vec4 kr = texture(cepheler, vec3((duvar ? mu * vec2(0.0243, 0.043) : mu * 0.0171) + vec2(id * 0.137, id * 0.211), ${KAT.kir}.0));
      r *= 1.0 + (kr.g - 0.5) * (duvar ? 0.24 : 0.44) * (0.5 + vKat.z); if (duvar) r *= mix(vec3(1.0), vec3(0.68, 0.65, 0.61), kr.a * vKat.z * 0.6);
    #endif
    if (duvar) r *= mix(vec3(0.7, 0.665, 0.61), vec3(1.0), smoothstep(0.42, 0.74, ao));
    r = duvar ? koyult(r, 1.3, 0.8, 1.12) : koyult(r, 1.12, 0.8, 0.94);
    #ifdef FOG_EXP2
    // kar: çatı bütün örtülür, duvarda yalnız denizlik ve silmelerin üstü tutar
    float krP = 0.0; vec3 krE = vec3(0.0), krY = vSisIsin + cameraPosition; krL = log2(max(length(fwidth(krY.xz)), 1e-4) * 13.6);
    if (karD[0] > 0.0) { krP = duvar ? smoothstep(0.3, 0.62, N.y) * karD[0] * 0.9 : karPay(N0, krY); if (krP > 0.0) { r = mix(r, karRenk(krY), krP); krE = r * vec3(0.86, 0.96, 1.2) * (krP * karD[3]); N = normalize(mix(N, N0 + vec3(0.0, 0.4, 0.0), krP * 0.7)); camM *= 1.0 - krP; } }
    #endif
    float gz = dot(N0, isikYon), g = max(dot(N, isikYon), 0.0) * smoothstep(-0.03, 0.1, gz), gk = 1.0;
    #ifndef SADE
      if (receiveShadow && gz > -0.03) gk = golgeHesapla(vSisIsin + cameraPosition, vec3(0.0, 1.0, 0.0) * step(0.5, N0.y) + isikYon * 0.35);
    #endif
    #ifdef BULUT_GOLGE
      gk *= bulutGolgesi(vSisIsin + cameraPosition);
    #endif
    vec3 ortam = mix(isikYer, isikGok, N.y * 0.5 + 0.5) * ao, renk = r * (isikRenk * (g * gk * mix(0.82, 1.0, ao)) + ortam), ek = vec3(0.0), V = normalize(vSisIsin);
    // sac, kurşun ve metal parçalarda hafif parlaklık
    if (!duvar) { float pr = kt == ${KAT.sac}.0 ? 0.3 : kt == ${KAT.kursun}.0 ? 0.2 : kt == ${KAT.sacPas}.0 ? 0.12 : kt == ${KAT.membran}.0 ? 0.12 : 0.0; 
      #ifdef FOG_EXP2
        pr *= 1.0 - krP;
      #endif
      if (pr > 0.0) { vec3 R = reflect(V, N); float F = pr * (0.25 + 0.75 * pow(1.0 - max(-dot(V, N), 0.0), 4.0)); renk = mix(renk, cevre(vec3(R.x, abs(R.y), R.z), id, 0.5) * ao, F); renk += isikRenk * gk * step(0.0, gz) * pr * (pow(max(dot(R, isikYon), 0.0), 46.0) * 0.9); } }
    if (camM > 0.01) {
      vec2 hc = floor(mu / vec2(0.8, 3.05)), ho = floor(mu / vec2(3.2, 3.05)); float yak = YAK, ph = karma(hc + id * 7.3), pk = karma(hc.yx * 1.7 + id * 3.1), k = karma(ho + id * 517.0); bool ofis = kt == ${KAT.ofisCam}.0, dukkan = kt == ${KAT.dukkan1}.0 || kt == ${KAT.dukkan2}.0;
      // camlar birbirine tam paralel değildir: her kanat biraz farklı yöne bakar, cam yüzeyi hafif dalgalıdır
      vec3 Ng = normalize(N0 + (T * (ph - 0.5 + 0.12 * sin(mu.y * 5.0 + ph * 40.0)) + B * (pk - 0.5 + 0.1 * sin(mu.x * 6.0 + pk * 40.0))) * (ofis ? 0.006 : 0.05) * yak); float co = clamp(-dot(V, Ng), 0.02, 1.0), F0 = ofis ? 0.4 : dukkan ? 0.2 : duvar ? 0.09 : 0.06, F = F0 + (1.0 - F0) * pow(1.0 - co, 5.0);
      vec3 R = reflect(V, Ng), cv = cevre(R, id, ofis ? 1.0 : dukkan ? 0.5 : 0.0) * (ofis ? vec3(0.78, 0.92, 1.06) : vec3(1.0)); float gc = max(gz, 0.0) * gk;
      #ifndef YALIN
        // pencere boşluğunun kenarı cama gölge düşürür: güneşe doğru kaydırılan örnek duvardaysa cam gölgededir
        if (gc > 0.0 && yak > 0.0 && duvar) { vec2 ky = vec2(dot(isikYon, T), dot(isikYon, B)) / max(gz, 0.18) * 0.15; gc *= mix(1.0, smoothstep(0.1, 0.75, textureLod(cepheler, vec3(duv + ky / vec2(12.8, 12.2), kt), log2(max(fw, 0.0126) * 80.0)).a), yak * 0.9); }
      #endif
      vec3 ic = ck.rgb; if (dukkan) ic = mix(ic, vec3(dot(ic, vec3(0.3, 0.6, 0.1))), 0.4) * 1.3; float perde = duvar ? smoothstep(0.045, 0.2, dot(ic, vec3(0.3, 0.6, 0.1))) : 1.0, yanik = step(k, 0.44 * smoothstep(0.03, 0.75, evren[3])), oran = 0.44 * smoothstep(0.03, 0.75, evren[3]); vec3 lamba = k < 0.27 ? vec3(1.0, 0.6, 0.26) : k < 0.38 ? vec3(1.0, 0.78, 0.5) : vec3(0.86, 0.92, 1.0); lamba *= 0.7 + 0.6 * fract(k * 37.0);
      if (dukkan) { yanik = step(k, 0.7) * smoothstep(0.03, 0.5, evren[3]); oran = 0.7 * smoothstep(0.03, 0.5, evren[3]); lamba = (fract(k * 13.0) < 0.45 ? vec3(1.0, 0.78, 0.5) : fract(k * 13.0) < 0.8 ? vec3(1.0, 0.9, 0.74) : vec3(0.84, 0.92, 1.0)) * (0.45 + 0.4 * fract(k * 29.0)); }
      if (ofis) { float kat = karma(vec2(ho.y, id)) < 0.22 ? 0.75 : 0.09, on = smoothstep(0.03, 0.7, evren[3]); yanik = step(karma(hc + id), kat) * on; oran = 0.2 * on; lamba = mix(vec3(1.0, 0.86, 0.64), vec3(0.86, 0.94, 1.0), step(0.6, karma(vec2(ho.y + 3.0, id)))) * (0.32 + 0.3 * pk); }
      float gece = smoothstep(0.02, 0.5, evren[3]); vec3 yan = lamba * (0.25 + 0.95 * ic) * 0.9;
      #ifndef YALIN
        float yo = duvar && !dukkan ? 1.0 - smoothstep(0.05, 0.16, fw) : 0.0;
        if (yo > 0.0 && perde < 0.99) { vec4 o = oda(vec2(mod(mu.x, 3.2), mod(mu.y, 3.05)), vec3(dot(V, T), dot(V, B), max(-dot(V, N0), 0.05)), fract(k * 91.7)); ic = mix(ic, mix(o.rgb * (0.5 * exp(-o.a * 0.75) + 0.05), ic, perde), yo); yan = mix(yan, mix(lamba * o.rgb * (1.25 - 0.17 * o.a), yan, perde), yo); }
      #endif
      vec3 cam = ic * (isikRenk * gc * 0.62 + ortam * 0.6) * (1.0 - F) + cv * F * mix(0.55, 1.0, ao);
      float us = mix(160.0, 1500.0, yak), pl = max(dot(R, isikYon), 0.0); cam += isikRenk * gk * step(0.0, gz) * F * (pow(pl, us) * us * 0.055 + pow(pl, 40.0) * 0.5);
      renk = mix(renk, cam, camM);
      if (duvar && evren[3] > 0.02) ek = camM * gece * mix(lamba * oran * 0.62, yan * yanik, clamp(yak * 1.4, 0.0, 1.0));
      #ifdef FOG_EXP2
        if (sonme < 0.0) ek *= elektrik(vSisIsin.xz + cameraPosition.xz);
      #endif
    }
    // gece sokak lambasının alt katlara vuran sıcak ışığı
    ek += r * vec3(1.0, 0.64, 0.34) * evren[3] * (duvar ? 0.022 + max(0.0, 1.0 - ao) * 0.42 : 0.012);
    #ifdef FOG_EXP2
    // sokak lambaları; aracın kehribar, ambulansın mavi tepe ışığı cepheleri yalar
    float krW = krLamba(krY); if (krW > 0.001) ek += r * vec3(1.0, 0.7, 0.4) * (krW * (max(dot(krLy, N), 0.0) * 0.279 * smoothstep(-0.12, 0.7, krLy.y) + max(krLy.y, 0.0) * karD[0] * 0.05 * (1.0 - N.y)));   // ikinci pay: yerdeki karın geri verdiği ışık
    if (evren[3] > 0.03) for (int i = 0; i < 2; i++) { vec4 l = i == 0 ? vec4(tepeD[0], tepeD[1], tepeD[2], tepeD[3]) : vec4(karD[4], karD[5], karD[6], karD[7]); if (l.w <= 0.0) continue; vec3 tv = krY - l.xyz; float t2 = dot(tv, tv); if (t2 > 3600.0) continue; vec3 tn = tv * inversesqrt(max(t2, 0.01)); float ny = max(-dot(tn, N), 0.0), tc = abs(dot(tn.xz, i == 0 ? vec2(tepeD[4], tepeD[5]) : vec2(karD[8], karD[9]))); ek += r * (i == 0 ? vec3(1.0, 0.43, 0.06) : vec3(0.03, 0.16, 1.0)) * ny * (0.32 * min(520.0 * (exp((tc - 1.0) * 22.0) + 0.1 * exp((tc - 1.0) * 4.0)) / (t2 + 5.0) * l.w * evren[3] * smoothstep(3600.0, 900.0, t2), 30.0)); }
    ek += krE;
    #endif
    gl_FragColor = vec4(renk + ek, 1.0);
    #include <fog_fragment>
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Işık pikselde hesaplanır: kabartma, gölge, cam yansıması, oda derinliği, kir ve gece pencereleri tek gölgelendiricidedir. */
export function binaMalzemeleri(depo = null, hafif = null) {   // hafif: sade gölgelendiriciyi kuran işlev (hafif-dunya.js); verilirse yakın ve uzak binalar onu paylaşır, dokular yarı boydadır
  const boy = hafif ? 512 : undefined;
  // Dokular ayrı iş parçacıklarında hazırlanır; şehir işçisi yüklemeyi bitirmeden önce bu kanaldan hazır olup olmadığını sorar.
  const kanal = new BroadcastChannel('konya-cephe'); let hazir = false; kanal.onmessage = e => { if (e.data === 'soru' && hazir) kanal.postMessage('hazir'); };
  dokuKur(depo, boy).then(() => { hazir = true; kanal.postMessage('hazir'); });
  // Ekran kartı bağlamı koparsa (sürücü yenilenmesi, bellek darlığı) dokular yeniden çizilir; bellekte yedek tutulmaz.
  addEventListener('webglcontextrestored', () => dokuKur(depo, boy), true);
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff' }), vurgular = { value: VURGU.map(c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); }) };
  if (hafif) { const h = hafif(doku.cepheler, vurgular, KAT.kiremit); return [h, h]; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { cepheler: doku.cepheler, kabartma: doku.kabartma, isikYon: isik.yon, isikRenk: isik.renk, isikGok: isik.gok, isikYer: isik.yer, gokUst, vurgular, sonme });
    s.vertexShader = KOSE; s.fragmentShader = PIKSEL;
  };
  const uzak = new THREE.MeshLambertMaterial({ color: '#ffffff' }); uzak.defines = { UZAK: 1, GOLGE_TEK: 1 }; uzak.onBeforeCompile = m.onBeforeCompile; return [m, uzak];
}
