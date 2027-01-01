// Zayıf telefon için hafif dünya: zemin, uzak binalar, uzak yollar ve simge yapılar az sayıda büyük ağda toplanır, ışık köşede hesaplanır.
// Çizim çağrısı işlemciyi, üçgen ve ağır gölgelendirici ekran kartını yorar; ikisi de burada azalır. Yalnız "Çok hafif" ve "Hızlı" düzeyler kullanır.
import { evren, sisRenk, isik, karD, karL, havaG, KAR_GLSL, SONME_GLSL, sonme, TON_GLSL } from './atmosfer.js';
import * as THREE from 'three'; import { YAPI_ISIK, YAPI_KOSE_BAS, YAPI_KOSE, YAPI_PIKSEL, haritaOku } from './yapi-isik.js';
import { KumeAg, goz } from './eleme.js';
import { KS, HS, disarida } from './kume.js';

/** Aralık ekler; yalnız bitişik olanı birleştirir. Aralik.ekle küçük boşluğu da çizdirir: burada boşluk, aynı yerin öteki dilimi ya da kapalı hücredir */
const koy = (a, b, s) => { const n = a.n; if (n && a.bas[n - 1] + a.say[n - 1] === b) a.say[n - 1] += s; else { a.bas[n] = b; a.say[n] = s; a.n++; } a.top += s; };
/**
 * Hücrelere bölünmüş tek ağ: bir çizim çağrısıyla gider, yalnız görünen hücreleri ve o uzaklığın dilimi çizilir.
 * kutu: hücre başına [x0, y0, z0, x1, y1, z1] (dünya, m); bas: hücre başına ilk dilim (n + 1 sayı); dilim: [ilk dizin, dizin sayısı, en yakın, en uzak (m)]
 * ust: çok hücreli ağda öbekler: { kutu: öbek kutuları, bas: öbek başına ilk hücre (n + 1) }. Seçim biraz geniş açıyla yapılır (goz.duz) ve bakış az değiştikçe birkaç kare aynı kalır (goz.sec)
 */
export class HucreAg extends KumeAg {
  constructor(geo, malz, { kutu, bas, dilim, ust = null }) {
    super(geo, malz, { k: new Float32Array(KS * (dilim.length / 4 + 1)), h: new Float32Array(HS) }); const n = bas.length - 1; this.kutular = kutu; this.bas = bas; this.dilim = dilim; this.kapaliH = new Uint8Array(n); this.kat = 1; this.no = -1; this.ust = ust; this.enUzak = new Float32Array(n); for (let i = 0; i < n; i++) for (let s = bas[i]; s < bas[i + 1]; s++) this.enUzak[i] = Math.max(this.enUzak[i], dilim[s * 4 + 3]); this.matrixAutoUpdate = false;
  }
  intersectsFrustum() {
    const { ana, ust, kat } = this; if (this.no === goz.sec) return ana.n > 0; this.no = goz.sec; ana.bosalt();
    if (!ust) this._bak(0, this.kapaliH.length); else { const B = ust.kutu, U = this.enCok ||= this.enUzak.reduce((a, b) => Math.max(a, b), 0); for (let u = 0, b = 0; u + 1 < ust.bas.length; u++, b += 6) { const dx = Math.max(0, B[b] - goz.x, goz.x - B[b + 3]), dz = Math.max(0, B[b + 2] - goz.z, goz.z - B[b + 5]); if (dx * dx + dz * dz < (U * kat) ** 2 && !disarida(goz.duz, B[b], B[b + 1], B[b + 2], B[b + 3], B[b + 4], B[b + 5])) this._bak(ust.bas[u], ust.bas[u + 1]); } }
    for (let i = 1; i < ana.n; i++) ana.bas[i] *= 4; return ana.n > 0;   // ilk aralığı three.js çizer (dizin sırası), gerisi çoklu çağrıyla gider (bayt)
  }
  _gerisi(cizer, g, a) {
    g.drawRange.start = 0; g.drawRange.count = Infinity; const n = a.n - 1; if (n < 1) return; const gl = cizer.getContext(), cok = cizer.extensions.get('WEBGL_multi_draw'); if (cok) cok.multiDrawElementsWEBGL(gl.TRIANGLES, a.say, 1, gl.UNSIGNED_INT, a.bas, 1, n); else for (let i = 1; i <= n; i++) gl.drawElements(gl.TRIANGLES, a.say[i], gl.UNSIGNED_INT, a.bas[i]); cizer.info.update(a.top - a.say[0], gl.TRIANGLES, 1);
  }
  _bak(i0, i1) {
    const { kutular: B, bas, dilim: D, kapaliH, enUzak, kat, ana } = this, { x, y, z, duz: DUZ } = goz;
    for (let i = i0, b = i0 * 6; i < i1; i++, b += 6) {
      if (kapaliH[i]) continue; const x0 = B[b], y0 = B[b + 1], z0 = B[b + 2], x1 = B[b + 3], y1 = B[b + 4], z1 = B[b + 5], dx = x0 > x ? x0 - x : x > x1 ? x - x1 : 0, dy = y0 > y ? y0 - y : y > y1 ? y - y1 : 0, dz = z0 > z ? z0 - z : z > z1 ? z - z1 : 0, d = Math.sqrt(dx * dx + dy * dy + dz * dz) / kat;
      if (d >= enUzak[i] || disarida(DUZ, x0, y0, z0, x1, y1, z1) || goz.gizli(x0, y0, z0, x1, y1, z1)) continue; for (let s = bas[i] * 4, e = bas[i + 1] * 4; s < e; s += 4) if (d >= D[s + 2] && d < D[s + 3]) koy(ana, D[s], D[s + 1]);
    }
  }
}
/** Dizinleri dilim dilim biriktirir */
class Dilimler {
  constructor() { this.i = []; this.n = 0; this.kutu = []; this.bas = [0]; this.dilim = []; }
  ekle(ix, yakin, uzak) { if (!ix.length) return; this.dilim.push(this.n, ix.length, yakin, uzak); this.i.push(ix); this.n += ix.length; }
  hucre(...k) { this.kutu.push(...k); this.bas.push(this.dilim.length / 4); }
  dizin() { const d = new Uint32Array(this.n); let o = 0; for (const q of this.i) { d.set(q, o); o += q.length; } this.i = null; return d; }
  get veri() { return { kutu: Float32Array.from(this.kutu), bas: Int32Array.from(this.bas), dilim: Float64Array.from(this.dilim) }; }
}

// ---------- köşede aydınlanan sade malzemeler ----------
const D = value => ({ value });
/** Bütün hafif malzemelerin ortak ışığı. isikli(n): güneş ve gök; sisKose(): rgb sisin rengi, a yüzeyin payı */
const ISIK = /* glsl */`
  uniform vec3 isikYon, isikRenk, isikGok, isikYer; uniform float evren[8]; uniform float sisRenk[6]; uniform float karD[24];
  vec3 isikli(vec3 n, float ao) { return isikRenk * (max(dot(n, isikYon), 0.0) * mix(0.82, 1.0, ao)) + mix(isikYer, isikGok, n.y * 0.5 + 0.5) * ao; }
  vec4 sisKose(vec3 isin) {
    float d = length(isin), k = evren[5], dy = isin.y * k; vec3 yon = isin / max(d, 1e-3); float katman = exp(-max(cameraPosition.y, 0.0) * k) * (abs(dy) > 1e-3 ? (1.0 - exp(-dy)) / dy : 1.0 - dy * 0.5), g = max(dot(yon, vec3(evren[0], evren[1], evren[2])), 0.0), y = clamp(1.0 - exp(-d * evren[4] * clamp(katman, 0.0, 6.0)), 0.0, 1.0); g *= g * g;
    return vec4(mix(vec3(sisRenk[0], sisRenk[1], sisRenk[2]), vec3(sisRenk[3], sisRenk[4], sisRenk[5]), g * g * 0.75 * evren[7]) * y, 1.0 - y);
  }
  // kar örtüsü: çatı ve yer ağarır, duvar az tutar
  float karPayi(vec3 n) { return smoothstep(0.2, 0.7, n.y) * min(1.0, karD[0] * 1.3); }
  vec3 karla(vec3 r, vec3 n) { return karD[0] > 0.0 ? mix(r, vec3(0.46, 0.485, 0.53), karPayi(n)) : r; }`;
const TEKDUZE = () => ({ karL: D(karL), havaG: D(havaG), isikYon: isik.yon, isikRenk: isik.renk, isikGok: isik.gok, isikYer: isik.yer, evren: D(evren), sisRenk: D(sisRenk), karD: D(karD), sonme });
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const malzemeKur = (ad, o) => { const m = new THREE.ShaderMaterial({ ...o, uniforms: { ...TEKDUZE(), ...o.uniforms } }); m.name = ad; return m; };

/** Uzak simge yapılar ve uzak yollar: renk köşededir. color.a: gece aydınlatması (0-0,5 projektör, 0,5-1 pencere) */
export const sadeMalzeme = ({ kaldir = 0 } = {}) => malzemeKur('hafif-sade', { side: THREE.DoubleSide, defines: kaldir ? { KALDIR: kaldir.toFixed(4) } : {},
  vertexShader: `attribute vec4 color; varying vec3 vR; varying vec4 vS; ${ISIK}
    void main() { vec3 isin = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition, n = dot(normal, isin) > 0.0 ? -normal : normal, r = karla(color.rgb * color.rgb, n); vS = sisKose(isin); /* iki yüzlü yüzey bakana döner */ float pr = min(color.a, 0.5) * 2.0, cm = max(color.a - 0.5, 0.0) * 2.0;
      vR = r * isikli(n, 1.0) + evren[3] * (color.a > 0.5 ? vec3(1.0, 0.72, 0.38) * cm : r * vec3(1.0, 0.74, 0.44) * pr);
      #ifdef KALDIR
        isin *= 1.0 - KALDIR;   // uzak yol, kabalaşan zeminin içinde kalmasın: göze doğru azıcık çekilir, ekrandaki yeri değişmez
      #endif
      gl_Position = projectionMatrix * viewMatrix * vec4(isin + cameraPosition, 1.0); }`,
  fragmentShader: `varying vec3 vR; varying vec4 vS; void main() { gl_FragColor = vec4(vR * vS.a + vS.rgb, 1.0);${SON}` });

/** Yakındaki simge yapı: kendi dokusu kalır, ışık köşede. ay: gece projektörü, cam: pencere ışığı, parla: göğün yansıması */
function dokuluMalzeme(m) {
  if (m.userData.led) { const y = malzemeKur('hafif-led', { side: m.side, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { map: D(m.map), guc: D(m.userData.led) },   // LED çizgisi: gece ışığını arkasındakine ekler, gündüz çizilmez
    vertexShader: 'attribute vec4 color; varying vec3 vR; varying vec2 vU; uniform float evren[8]; uniform float guc; void main() { vU = uv; vR = color.rgb * evren[3] * guc; vec3 i = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; i *= 1.0 - 0.022 * smoothstep(120.0, 320.0, length(i)); gl_Position = evren[3] < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(i + cameraPosition, 1.0); }',
    fragmentShader: `uniform sampler2D map; varying vec3 vR; varying vec2 vU; void main() { gl_FragColor = vec4(texture2D(map, vU).rgb * vR, 1.0);${SON}` }); y.esas = m; y.dokusu = m.map; return y; }
  const kes = m.alphaTest > 0, y = malzemeKur('hafif-dokulu', { side: m.side, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, transparent: m.transparent, depthWrite: m.depthWrite, defines: { ...(kes ? { KES: m.alphaTest.toFixed(2) } : {}), ...(m.side === THREE.DoubleSide ? { CIFT: 1 } : {}), ...(m.map ? { DOKU: 1 } : {}) }, uniforms: { ...YAPI_ISIK, map: D(m.map), renk: D(m.color), ay: D(Number(m.defines?.AYDINLATMA) || 0), cam: D(Number(m.defines?.CAM_ISIK) || 0), parla: D(Math.min(0.5, (m.metalness || 0) * 0.4 + Math.max(0, 0.6 - (m.roughness ?? 1)) * 0.35)), saydam: D(m.opacity) },
    vertexShader: `attribute vec4 color; uniform vec3 renk; uniform float ay, parla; varying vec3 vR, vP, vGe, vGn; varying vec4 vS; varying vec2 vU; ${ISIK} ${YAPI_KOSE_BAS.replace('uniform float evren[8];', '')}
      void main() { vU = uv; ${YAPI_KOSE('position')} vec3 n = normalize(mat3(modelMatrix) * normal), isin = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
        #ifdef CIFT
          if (dot(n, isin) > 0.0) n = -n;
        #endif
        vS = sisKose(isin); vec3 r = color.rgb * renk, L = isikli(n, 1.0); float kr = karPayi(n); vR = r * (1.0 - kr) * L; vGe = r * (1.0 - kr) * vec3(1.0, 0.74, 0.44) * (evren[3] * ay); vGn = n;
        float f = 1.0 - max(-dot(normalize(isin), n), 0.0); vP = mix(isikYer, isikGok, clamp(reflect(normalize(isin), n).y + 0.6, 0.0, 1.0)) * (parla * (0.35 + 0.65 * f * f) * (1.0 - kr)) + vec3(0.46, 0.485, 0.53) * L * kr; gl_Position = projectionMatrix * viewMatrix * vec4(isin + cameraPosition, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform float cam, saydam; uniform float evren[8]; varying vec3 vR, vP, vGe, vGn; varying vec4 vS; varying vec2 vU; ${YAPI_PIKSEL}
      void main() { vec4 t = vec4(1.0);
        #ifdef DOKU
          t = texture2D(map, vU);
        #endif
        #ifdef KES
          if (t.a < KES) discard;
        #endif
        vec3 isk = vR; if (evren[3] > 0.004) isk += vGe * yapiIsigi(vGn); gl_FragColor = vec4((t.rgb * isk + vP + vec3(1.0, 0.72, 0.38) * (evren[3] * cam)) * vS.a + vS.rgb, t.a * saydam);${SON}` }); y.esas = m; y.dokusu = m.map; /* tuvalBirak dokuyu bulsun */ return y;
}

/** Binalar: cephe dokusu kalır; ışık, sis ve ikinci renk köşede, cam ve gece penceresi sade. cephe: cephe.js'in malzemesine verilen değişkenler */
export function binaHafif(cepheler, vurgular, KIREMIT) {
  return malzemeKur('hafif-bina', { uniforms: { cepheler, vurgular },
    vertexShader: `attribute vec2 mUv; attribute vec4 bRenk; attribute vec4 bKat; uniform vec3 vurgular[16]; varying vec4 vR, vI, vS; varying vec2 vMu; flat varying vec3 vKat, vVur; ${ISIK} ${SONME_GLSL}
      void main() { vec3 yer = (modelMatrix * vec4(position, 1.0)).xyz, isin = yer - cameraPosition, n = normalize(normal); bool arka = dot(n, isin) > 0.0; if (arka) n = -n; float ao = bKat.z / 255.0; bool duvar = bKat.x < ${KIREMIT}.0 - 0.5; if (arka && duvar && abs(n.y) < 0.3) yer.y = -1000.0;   // iki yüzü çizilen malzemede duvarın arkası görünmez: kaba binanın dolu zemin katına giren kişi sokağı görür. Dört köşe aynı kota iner, yüzey yok olur
        vS = sisKose(isin); vMu = mUv * 0.02;
        vec3 kir = duvar ? mix(vec3(0.7, 0.665, 0.61), vec3(1.0), smoothstep(0.42, 0.74, ao)) : vec3(1.0); vR = vec4(bRenk.rgb * bRenk.rgb * kir, duvar ? 1.0 : -karPayi(n)); int by = int(bKat.y + 0.5); vVur = vurgular[by & 15] * kir; float el = sonme < 0.0 ? yanik(yer.xz) : 1.0;
        vI = vec4(isikli(n, ao), max(-dot(normalize(isin), n), 0.0)); vI.rgb += vec3(1.0, 0.64, 0.34) * (evren[3] * (duvar ? 0.022 + max(0.0, 1.0 - ao) * 0.42 : 0.012));
        vKat = vec3(bKat.x, bRenk.a * 255.0, el * smoothstep(0.03, 0.75, evren[3])); gl_Position = projectionMatrix * viewMatrix * vec4(yer, 1.0);
        if (by >> 6 == 2) { vec3 o = modelMatrix[3].xyz + vec3((by & 16) != 0 ? 125.0 : -125.0, 0.0, (by & 32) != 0 ? 125.0 : -125.0) - cameraPosition; if (length(vec3(max(abs(o.x) - 125.0, 0.0), o.y, max(abs(o.z) - 125.0, 0.0))) > 420.0) gl_Position = vec4(0.0, 0.0, 2.0, 1.0); }   // cephe.js ile aynı ölçü
      }`,
    fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray cepheler; uniform vec3 isikGok; varying vec4 vR, vI, vS; varying vec2 vMu; flat varying vec3 vKat, vVur; ${TON_GLSL}
      float karma(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
      void main() { vec4 c = texture(cepheler, vec3(vMu / vec2(12.8, 12.2), vKat.x)); float par = min(c.r, c.b), vu = clamp((par - c.g) / max(par, 0.02) * 1.08 - 0.05, 0.0, 1.0); c.rgb = mix(vec3(c.r, mix(c.g, par, vu), c.b), vec3(par), vu); bool duvar = vR.a > 0.5;
        vec3 r = c.rgb * mix(vR.rgb, vVur, vu); r = duvar ? koyult(r, 1.3, 0.8, 1.12) : koyult(r, 1.12, 0.8, 0.94); vec3 k = r * vI.rgb;
        if (c.a > 0.01) { float f = 1.0 - vI.a; f = 0.06 + 0.6 * f * f * f; k = mix(k, c.rgb * vI.rgb * 0.8 * (1.0 - f) + isikGok * f * 0.62, c.a); if (vKat.z > 0.0 && duvar) { float h = karma(floor(vMu / vec2(3.2, 3.05)) + vKat.y * 517.0); k += c.a * step(h, 0.44) * vKat.z * (h < 0.27 ? vec3(1.0, 0.6, 0.26) : h < 0.38 ? vec3(1.0, 0.78, 0.5) : vec3(0.86, 0.92, 1.0)) * (0.35 + c.rgb) * 0.7; } }
        if (vR.a < 0.0) k = mix(k, vec3(0.46, 0.485, 0.53) * vI.rgb, -vR.a);
        gl_FragColor = vec4(k * vS.a + vS.rgb, 1.0);${SON}` });
}

/** Yakın yol: sınıfına göre renk, şerit ve kenar çizgisi, yaya geçidi, bordür. Yama, çatlak ve taş dokusu hesaplanmaz. nemli: ıslaklığı kendi hesaplar, islak.js yalnız islakD'yi bağlar */
export const yolHafif = () => Object.assign(malzemeKur('hafif-yol', { uniforms: { islakD: D(new Float32Array(8)) }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  vertexShader: `attribute vec4 serit; attribute vec4 kavsak; varying vec4 vSer, vS; varying vec3 vKav, vI; varying vec2 vG; varying vec3 vYer; ${ISIK} ${SONME_GLSL}
    void main() { vSer = serit; vYer = (modelMatrix * vec4(position, 1.0)).xyz; vKav = 600.0 - kavsak.xyz * 0.04; vec3 yer = (modelMatrix * vec4(position, 1.0)).xyz, isin = yer - cameraPosition; vS = sisKose(isin); vI = isikli(vec3(0.0, 1.0, 0.0), 1.0); vG = vec2(evren[3] > 0.0 ? evren[3] * (sonme < 0.0 ? yanik(yer.xz) : 1.0) : 0.0, min(1.0, karD[0] * 1.3)); gl_Position = projectionMatrix * viewMatrix * vec4(yer, 1.0); }`,
  fragmentShader: `varying vec4 vSer, vS; varying vec3 vKav, vI, vYer; varying vec2 vG; uniform float islakD[8], sisRenk[6]; ${KAR_GLSL}
    float cz(float d, float y, float f) { return 1.0 - smoothstep(y, y + f, abs(d)); }
    void main() { float u = vSer.x, v = vSer.y, w = vSer.z, k = floor(vSer.w + 0.5), ek = vSer.w - k, au = abs(u), f = max(fwidth(u), 0.02), fv = max(fwidth(v), 0.02), son = 1.0 - smoothstep(0.25, 0.9, f); vec3 r;
      if (k < 6.5 || k == 21.0) {
        r = vec3(1.03, 1.0, 0.965) * (k < 0.5 || k == 6.0 ? 0.058 : k < 2.5 ? 0.064 : k < 3.5 ? 0.071 : 0.08);
        if (k < 3.5 || k == 6.0) { bool tek = ek < 0.2, kent = mod(ek + 0.001, 0.25) > 0.06; float ns = max(1.0, floor((2.0 * w - 1.0) / 3.2 + 0.45)), sg = (2.0 * w - 1.0) / ns, a = mod(u + w - 0.5, sg), an = a / sg - 0.5, g = vKav.z, orta = max(vKav.x, vKav.y); r *= 1.0 - 0.12 * max(0.0, 1.0 - 36.0 * an * an);
          float kn = cz(au - (w - 0.3), 0.065, f) * smoothstep(0.0, 1.2, u < 0.0 ? vKav.y : vKav.x); if (kent && k > 0.5) kn *= k < 1.5 ? 0.55 : 0.0; float per = k < 0.5 ? 12.0 : k < 2.5 ? 9.0 : 8.0, dolu = max(mix(step(fract(v / per), 0.38), 0.38, smoothstep(per * 0.15, per * 0.5, fv)), step(g, 26.0)), se = cz(min(a, sg - a), 0.055, f) * step(au, w - 0.5 - sg * 0.5) * dolu; if (!tek && k < 2.5) se = max(se * step(0.6, au), cz(au - 0.13, 0.055, f));
          float cl = max(kn, se * smoothstep(0.0, 1.0, orta) * step(4.9, g)); if (g > 0.6 && g < 4.5) cl = max(cl, smoothstep(0.9, 0.9 + fv, g) * (1.0 - smoothstep(3.9, 3.9 + fv, g)) * step(au, w - 0.25) * mix(1.0 - smoothstep(0.25, 0.25 + f, abs(fract(u) - 0.5)), 0.5, smoothstep(0.4, 1.0, f))); r = mix(r, vec3(0.45, 0.44, 0.41), cl * son * 0.85); }
      } else if (k == 14.0) { float q = au - w, sc = fract(sin(dot(vec2(floor(v / 47.0), floor(w * 7.0) + step(0.0, u) * 3.0), vec2(12.98, 78.23))) * 43758.5); r = mix(mix(vec3(0.15, 0.145, 0.137), sc > 0.8 ? vec3(0.166, 0.121, 0.1) : vec3(0.178, 0.161, 0.138), smoothstep(0.35, 0.5, sc)), vec3(0.215, 0.208, 0.195), 1.0 - smoothstep(0.2, 0.2 + f, q)) * (1.0 - 0.45 * cz(q + 0.02, 0.05, f)); }
      else if (k == 22.0) r = mix(ek < 0.2 && w > 1.1 ? vec3(0.045, 0.063, 0.02) : vec3(0.155, 0.147, 0.135), vec3(0.2, 0.193, 0.18), 1.0 - smoothstep(0.24, 0.24 + f, u));
      else if (k == 11.0 || k == 12.0) { r = k < 11.5 ? vec3(0.165, 0.143, 0.12) : vec3(0.15, 0.143, 0.133); r = mix(r, vec3(0.27, 0.262, 0.255), cz(au - 0.72, 0.05, f) * (0.35 + 0.65 * son)); }
      else r = k == 9.0 ? vec3(0.158, 0.056, 0.041) : k == 10.0 || k == 15.0 ? vec3(0.165, 0.128, 0.088) : k == 16.0 ? vec3(0.19, 0.145, 0.07) : k == 17.0 || k == 20.0 ? vec3(0.125, 0.105, 0.065) : k == 18.0 ? vec3(0.21, 0.215, 0.22) : vec3(0.178, 0.161, 0.136);
      if (k > 6.5 && k < 8.5 || k == 14.0) { vec2 q = abs(fract(vec2(v, u) * 2.0) - 0.5); float fm = max(f, fv) * 2.0; r *= 1.0 - 0.34 * smoothstep(0.47 - fm, 0.48, max(q.x, q.y)) * (1.0 - smoothstep(0.2, 0.7, fm)); }   // taş döşeme
      vec3 r0 = r; r = mix(r, vec3(0.46, 0.485, 0.53), vG.y); float lg = k < 3.5 || k == 6.0 ? 2.6 : k < 7.5 || k == 21.0 ? 1.5 : k == 12.0 || k == 14.0 || k == 22.0 ? 1.3 : 0.0, a = mod(v, 32.0) - 16.0;
      vec3 lb = vec3(0.0); if (karD[18] > 0.0) { float g = krLamba(vYer); lb = vec3(1.0, 0.72, 0.4) * g * smoothstep(0.02, 0.75, krLy.y); }
      vec3 c = r * (vI + lb) + r0 * (1.0 - 0.66 * vG.y) * vec3(1.0, 0.68, 0.34) * (vG.x * lg * (exp(-(a * a) / 60.0) * 0.5 + 0.35));   // lamba yaması karın üstünde parlamaz
      if (islakD[0] > 0.0) { vec3 b = normalize(vYer - cameraPosition); float nv = 1.0 - clamp(-b.y, 0.0, 1.0), su = smoothstep(0.3, 0.75, sin(vYer.x * 0.31 + sin(vYer.z * 0.23) * 1.7) * sin(vYer.z * 0.27 + sin(vYer.x * 0.19) * 1.9)), F = 0.02 + 0.98 * nv * nv * nv * nv * nv; c = mix(c * mix(1.0, 0.62, islakD[0]), vec3(sisRenk[0], sisRenk[1], sisRenk[2]) * 0.7, F * mix(0.4, 0.95, su) * islakD[0]); }
      gl_FragColor = vec4(c * vS.a + vS.rgb, 1.0);${SON}` }), { nemli: true });

// ---------- zemin ----------
/**
 * Izgara, karolara bölünür; her karonun yakından uzağa giderek seyrelen dizinleri vardır. Karolar arasında açıklık kalmasın diye kenarlarından aşağı etek iner.
 * g: ızgara, a: yükseklikler, delik: çizilmeyecek dikdörtgenler, karo: karonun kare sayısı, seviye: [[adım, bu uzaklığa kadar (m)], ...], etek: derinliği (m)
 */
export function zeminKaro(k, g, a, { birim = 0.1, delik = [], karo = 16, seviye, etek = 6 }) {
  const W = g.nx + 1, y = (i, j) => a[j * W + i] * birim, kose = (i, j, dus) => { const o = j * W + i, dx = (a[j * W + Math.max(0, i - 1)] - a[j * W + Math.min(g.nx, i + 1)]) * birim, dz = (a[Math.max(0, j - 1) * W + i] - a[Math.min(g.nz, j + 1) * W + i]) * birim, L = Math.hypot(dx, dz, 2 * g.adim); k.p.push(g.x0 + i * g.adim, a[o] * birim - dus, g.z0 + j * g.adim); k.n.push(dx / L * 127, 2 * g.adim / L * 127, dz / L * 127, 0); return k.say++; };
  const icte = (i, j, q) => delik.some(d => { const x = g.x0 + i * g.adim, z = g.z0 + j * g.adim; return x >= d[0] - 0.1 && z >= d[1] - 0.1 && x + q * g.adim <= d[2] + 0.1 && z + q * g.adim <= d[3] + 0.1; }), keser = (i0, j0, i1, j1) => delik.some(d => g.x0 + i1 * g.adim > d[0] + 0.1 && g.x0 + i0 * g.adim < d[2] - 0.1 && g.z0 + j1 * g.adim > d[1] + 0.1 && g.z0 + j0 * g.adim < d[3] - 0.1);
  for (let j0 = 0; j0 < g.nz; j0 += karo) for (let i0 = 0; i0 < g.nx; i0 += karo) {
    const i1 = Math.min(g.nx, i0 + karo), j1 = Math.min(g.nz, j0 + karo), yer = new Map(), al = (i, j) => { const o = j * W + i; let q = yer.get(o); if (q === undefined) yer.set(o, q = kose(i, j, 0)); return q; }, alt = new Map(), al2 = (i, j) => { const o = j * W + i; let q = alt.get(o); if (q === undefined) alt.set(o, q = kose(i, j, etek)); return q; };
    let y0 = 1e9, y1 = -1e9; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h = y(i, j); if (h < y0) y0 = h; if (h > y1) y1 = h; } const kes = keser(i0, j0, i1, j1); let yakin = 0;
    for (const [adim, uzak] of kes ? [[1, 1e9]] : seviye) { const ix = [], q = Math.min(adim, karo), I = [], J = []; for (let i = i0; i < i1; i += q) I.push(i); I.push(i1); for (let j = j0; j < j1; j += q) J.push(j); J.push(j1);
      for (let v = 0; v + 1 < J.length; v++) for (let u = 0; u + 1 < I.length; u++) { if (kes && icte(I[u], J[v], 1)) continue; const A = al(I[u], J[v]), C = al(I[u + 1], J[v]), E = al(I[u], J[v + 1]), F = al(I[u + 1], J[v + 1]); ix.push(A, E, C, F, C, E); }
      if (ix.length && etek) { const s = (p, r, d, e) => { const a1 = al2(p, r), a2 = al2(d, e), u1 = al(p, r), u2 = al(d, e); ix.push(u1, u2, a1, a1, u2, a2); }; for (let u = 0; u + 1 < I.length; u++) { s(I[u], j0, I[u + 1], j0); s(I[u + 1], j1, I[u], j1); } for (let v = 0; v + 1 < J.length; v++) { s(i0, J[v + 1], i0, J[v]); s(i1, J[v], i1, J[v + 1]); } }
      k.d.ekle(ix, yakin, uzak); yakin = uzak; }
    k.d.hucre(g.x0 + i0 * g.adim, y0 - etek, g.z0 + j0 * g.adim, g.x0 + i1 * g.adim, y1, g.z0 + j1 * g.adim);
  }
}
export const zeminKap = () => ({ p: [], n: [], say: 0, d: new Dilimler() });
export function zeminAg(k, malz) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(k.p), 3)); q.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(k.n), 4, true)); q.setIndex(new THREE.BufferAttribute(k.d.dizin(), 1)); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const o = new HucreAg(q, malz, k.d.veri); o.renderOrder = 3; return o; }

// ---------- uzak binalar ----------
/** İşçinin birleşik kutuları (sehir-isci.js, kutular). uzak: [büyük, orta, küçük] binanın çizildiği en uzak yer (m) */
export function kutuAg(m, malz, uzak) {
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(m.p, 4)); q.setAttribute('normal', new THREE.BufferAttribute(m.nr, 4, true)); q.setAttribute('mUv', new THREE.BufferAttribute(m.u, 2)); q.setAttribute('bRenk', new THREE.BufferAttribute(m.c, 4, true)); q.setAttribute('bKat', new THREE.BufferAttribute(m.k, 4)); q.setIndex(new THREE.BufferAttribute(m.i, 1)); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const n = m.no.length, bas = new Int32Array(n + 1), dilim = new Float64Array(n * 12); for (let i = 0; i < n; i++) { bas[i + 1] = (i + 1) * 3; for (let s = 0; s < 3; s++) dilim.set([m.dilim[i * 6 + s * 2], m.dilim[i * 6 + s * 2 + 1], 0, uzak[s]], i * 12 + s * 4); }
  const o = new HucreAg(q, malz, { kutu: m.kutu, bas, dilim }); o.scale.set(...m.olcek); o.position.set(...m.orta); o.updateMatrix(); o.name = 'uzak-binalar'; o.sira = new Map(Array.from(m.no, (v, i) => [v, i])); return o;
}

// ---------- simge yapılar ----------
const KUC = 16, SIRA = 32;
/** Dokuların 16x16'ya küçültülmüş hâli (sRGB): resim → piksel. Hepsi tek tuvale yan yana çizilip bir kerede okunur: tek tek okumak her seferinde ekran kartını bekletir, yüzlerce dokuda açılışı 40 sn uzatıyordu */
function dokulariOku(resimler) {
  const l = [...new Set(resimler)].filter(g => g && g.width > 0), son = new Map(); if (!l.length) return son; let c; try { c = new OffscreenCanvas(KUC * SIRA, KUC * Math.ceil(l.length / SIRA)).getContext('2d'); } catch { return son; } c.imageSmoothingQuality = 'high';
  const olan = l.map((g, i) => { try { c.drawImage(g, i % SIRA * KUC, Math.floor(i / SIRA) * KUC, KUC, KUC); return true; } catch { return false; } }), W = c.canvas.width, D = c.getImageData(0, 0, W, c.canvas.height).data;
  l.forEach((g, i) => { if (!olan[i]) return; const d = new Uint8ClampedArray(KUC * KUC * 4), x = i % SIRA * KUC, y = Math.floor(i / SIRA) * KUC; for (let k = 0; k < KUC; k++) { const b = ((y + k) * W + x) * 4; d.set(D.subarray(b, b + KUC * 4), k * KUC * 4); } son.set(g, d); }); return son;
}
const srgb = v => v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055, dogru = v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
/** Malzemenin renk okuyucusu: (u, v) → doğrusal renk çarpanı. Döşenen dokunun ortalaması, yapıya özel dokunun o yeri okunur */
function renkOkur(m, dokular) {
  const d = dokular.get(m.map?.image), c = m.color; if (!d) return () => [c.r, c.g, c.b]; const T = []; for (let i = 0; i < KUC * KUC; i++) T.push([dogru(d[i * 4] / 255) * c.r, dogru(d[i * 4 + 1] / 255) * c.g, dogru(d[i * 4 + 2] / 255) * c.b]);
  if (m.userData.olcek) { const o = [0, 0, 0]; for (const t of T) for (let e = 0; e < 3; e++) o[e] += t[e] / T.length; return () => o; } const f = v => v - Math.floor(v); return (u, v) => T[Math.min(KUC - 1, f(m.map.flipY ? 1 - v : v) * KUC | 0) * KUC + Math.min(KUC - 1, f(u) * KUC | 0)];
}
/**
 * Ağı kabalaştırır: göz boyu içindeki köşeler tek yerde toplanır, çöken üçgenler atılır. Kalanlar kap'a eklenir, yeni dizin döner.
 * l: [{ p, n, u, c, i, K, renk(u, v), ek }] ağlar (yapının kendi ekseninde), x, y, z: yapının yeri
 */
export function kabalastir(l, goz_, kap, x, y, z) {
  const say = l.reduce((t, q) => t + q.p.length / 3, 0), m = 2 << 32 - Math.clz32(Math.max(8, say)), T = new Int32Array(m).fill(-1), T2 = new Int32Array(m).fill(-1), A = [], Y = [], S = [], ix = []; let kn = 0;
  const kar = (a, b, c, e) => { let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(e, 0x9e3779b1); return (h ^ h >>> 15) & m - 1; };
  l.forEach((q, no) => {
    const { p, n, c, u, i, K, renk, ek, isik } = q, kc = c instanceof Float32Array ? 1 : 1 / 65535, esle = new Int32Array(p.length / 3).fill(-1), yer = new Int32Array(p.length / 3);
    const al = a => { if (esle[a] >= 0) return esle[a]; const X = Math.floor(p[a * 3] / goz_), Yy = Math.floor(p[a * 3 + 1] / goz_), Z = Math.floor(p[a * 3 + 2] / goz_); let h = kar(X, Yy, Z, 0), g; for (;; h = h + 1 & m - 1) { g = T[h]; if (g < 0) { g = T[h] = A.length / 6; A.push(X, Yy, Z, p[a * 3], p[a * 3 + 1], p[a * 3 + 2]); break; } if (A[g * 6] === X && A[g * 6 + 1] === Yy && A[g * 6 + 2] === Z) break; } yer[a] = g;
      const nx = n[a * 4], ny = n[a * 4 + 1], nz = n[a * 4 + 2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), yon = ay >= ax && ay >= az ? ny > 0 ? 0 : 1 : ax >= az ? nx > 0 ? 2 : 3 : nz > 0 ? 4 : 5; let t = kar(g, yon, no, 7); for (;; t = t + 1 & m - 1) { const v = T2[t]; if (v < 0) { T2[t] = kn; S.push(g, yon, no); const r = renk(u[a * 2], u[a * 2 + 1]); kap.p.push(A[g * 6 + 3] + x, A[g * 6 + 4] + y, A[g * 6 + 5] + z); kap.n.push(nx, ny, nz, 0); for (let e = 0; e < 3; e++) kap.c.push(Math.min(255, Math.round(Math.sqrt(Math.max(0, r[e] * c[a * 4 + e] * kc)) * 255))); kap.c.push(isik ? Math.min(126, Math.round(ek * isik(p[a * 3], p[a * 3 + 1], p[a * 3 + 2], nx / 127, ny / 127, nz / 127))) : ek); Y.push(kap.say++); esle[a] = kn++; break; } if (S[v * 3] === g && S[v * 3 + 1] === yon && S[v * 3 + 2] === no) { esle[a] = v; break; } } return esle[a]; };
    for (let s = 0; s < K.length; s += KS) { if (K[s + 13] <= goz_ * 0.8) continue; for (let t = K[s], e = K[s] + K[s + 1]; t < e; t += 3) { const a = al(i[t]), b = al(i[t + 1]), d = al(i[t + 2]), ya = yer[i[t]], yb = yer[i[t + 1]], yd = yer[i[t + 2]]; if (ya !== yb && yb !== yd && ya !== yd) ix.push(Y[a], Y[b], Y[d]); } }
  });
  return ix;
}
/** Bütün simge yapıların uzaktan görünen kaba hâli tek ağda. seviye: [[göz boyu, bu uzaklığa kadar], ...] */
export function simgeUzakKur(liste, seviye) {
  const kap = { p: [], n: [], c: [], say: 0 }, d = new Dilimler(), okur = new Map(), oku = m => { let r = okur.get(m); if (!r) okur.set(m, r = renkOkur(m, dokular)); return r; };
  const resim = []; for (const yp of liste) (yp.g.userData.kaba || yp.g).traverse(o => { if (o.isMesh && o.K) { const m = o.material.esas || o.material; if (m.map) resim.push(m.map.image); } }); const dokular = dokulariOku(resim);
  for (const yp of liste) {
    const l = [], kaba = yp.g.userData.kaba || yp.g; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    kaba.traverse(o => { const g = o.geometry, a = g?.attributes; if (!o.isMesh || !a?.position?.array || !g.index?.array || o.material.transparent || (o.material.esas || o.material).alphaTest > 0 || !o.K) return; const m = o.material.esas || o.material, cam = Number(m.defines?.CAM_ISIK) || 0, ay = Number(m.defines?.AYDINLATMA) || 0; l.push({ p: a.position.array, n: a.normal.array, u: a.uv.array, c: a.color.array, i: g.index.array, K: o.K, renk: oku(m), ek: cam ? 128 + Math.round(cam * 127) : Math.round(Math.min(1, ay) * 126), isik: !cam && yp.isik ? (...a) => haritaOku(yp.isik, ...a) : null }); for (let h = 0; h < o.H.length; h += HS) { x0 = Math.min(x0, o.H[h + 3]); y0 = Math.min(y0, o.H[h + 4]); z0 = Math.min(z0, o.H[h + 5]); x1 = Math.max(x1, o.H[h + 6]); y1 = Math.max(y1, o.H[h + 7]); z1 = Math.max(z1, o.H[h + 8]); } });
    let yakin = 0; if (l.length) for (const [gz, uzak] of seviye) { d.ekle(kabalastir(l, gz, kap, yp.x, yp.y, yp.z), yakin, uzak); yakin = uzak; } d.hucre(x0, y0, z0, x1, y1, z1); yp.uzakNo = d.bas.length - 2; yp.isik = null; const led = []; yp.g.traverse(o => { if (o.material?.name === 'hafif-led') led.push(o); }); for (const o of led) yp.g.parent?.add(o);   // LED çizgileri kaba hâlin üstünde de yanar
  }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(kap.p), 3)); q.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(kap.n), 4, true)); q.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(kap.c), 4, true)); q.setIndex(new THREE.BufferAttribute(d.dizin(), 1)); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const o = new HucreAg(q, Object.assign(sadeMalzeme(), { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), d.veri); o.name = 'uzak-simgeler'; return o;
}
/** Yapının ağır malzemeleri aynı dokuyu kullanan hafif eşleriyle değişir (yalnız bu yapılarda; paylaşılan malzemenin kendisi bozulmaz) */
export function malzemeHafiflet(kok, es = new Map()) { kok.traverse(o => { if (!o.isMesh || !o.geometry.attributes.color || o.geometry.attributes.color.itemSize !== 4) return; const deg = m => { if (!m.isMeshStandardMaterial) return m; let y = es.get(m); if (!y) es.set(m, y = dokuluMalzeme(m)); return y; }; o.material = Array.isArray(o.material) ? o.material.map(deg) : deg(o.material); }); return es; }

// ---------- yollar ----------
/** Yakın yollar tek ağdır: 1 km'lik öbekler, içinde işçinin 125 m'lik hücreleri. parcalar: işçinin yol parçaları, uzak: çizildiği en uzak yer (m) */
export function yolAgKur(parcalar, malz, uzak) {
  const L = [...parcalar.filter(p => p.k), ...parcalar.filter(p => !p.k)]; let v = 0, n = 0; for (const p of L) { v += p.p.length / 3; n += p.i.length; } const P = new Float32Array(v * 3), S = new Float32Array(v * 4), K = new Int16Array(v * 4), I = new Uint32Array(n), kutu = [], bas = [0], dilim = [], ust = { kutu: [], bas: [0] }; v = n = 0;
  for (const p of L) {
    const m = p.p.length / 3; for (let i = 0; i < m; i++) { P[(v + i) * 3] = p.p[i * 3] + p.ox; P[(v + i) * 3 + 1] = p.p[i * 3 + 1] + p.oy; P[(v + i) * 3 + 2] = p.p[i * 3 + 2] + p.oz; } S.set(p.b, v * 4); if (p.k) K.set(p.k, v * 4); for (let i = 0; i < p.i.length; i++) I[n + i] = p.i[i] + v; const H = p.hucre, Q = p.kume, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let h = 0; h < H.length; h += HS) { if (!H[h + 1]) continue; const a = H[h] * KS, e = (H[h] + H[h + 1] - 1) * KS; dilim.push(n + Q[a], Q[e] + Q[e + 1] - Q[a], 0, uzak); bas.push(dilim.length / 4); for (let c = 0; c < 6; c++) { const s = H[h + 3 + c]; kutu.push(s); b[c] = c < 3 ? Math.min(b[c], s) : Math.max(b[c], s); } }
    ust.kutu.push(...b); ust.bas.push(kutu.length / 6); v += m; n += p.i.length;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('serit', new THREE.BufferAttribute(S, 4)); g.setAttribute('kavsak', new THREE.BufferAttribute(K, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const o = new HucreAg(g, malz, { kutu: Float32Array.from(kutu), bas: Int32Array.from(bas), dilim: Float64Array.from(dilim), ust }); o.name = 'yakin-yollar'; o.renderOrder = 1; return o;
}

/** Ana yollar uzakta tek renk şerittir: 250 m'lik kareler, yakın yolla biraz üst üste biner. cizgiler: sehir.cizgiler; yakin: yakın yolların bittiği uzaklık, uzak: [ana cadde, çevre yolu ve bulvar] için en uzak yer */
export function yolUzakKur(cizgiler, yakin, uzak) {
  const kare = new Map(), p = [], n = [], c = []; let say = 0; const RENK = [0.062, 0.064, 0.068, 0.074].map(v => Math.round(Math.sqrt(v) * 255));
  for (const y of cizgiler) { if (y.s > 3 || y.oto) continue; const w = y.gen / 2, N = y.n, m = N.length / 3, sn = y.s <= 1 || y.uzak ? 0 : 1, r = RENK[Math.min(3, y.s)]; let on = null, onk = null;
    for (let i = 0; i < m; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(m - 1, i + 1) * 3, dx = N[b] - N[a], dz = N[b + 2] - N[a + 2], L = Math.hypot(dx, dz) || 1, X = N[i * 3], Y = N[i * 3 + 1] + 0.35, Z = N[i * 3 + 2]; if (on !== null && i < m - 1 && Math.hypot(X - onk[0], Z - onk[2]) < 22) continue; const e = say; for (const t of [-1, 1]) { p.push(X - dz / L * w * t, Y, Z + dx / L * w * t); n.push(0, 127, 0, 0); c.push(r, r, r - 2, 30); say++; }
      if (on !== null) { const k = Math.floor((X + onk[0]) / 500) + ',' + Math.floor((Z + onk[2]) / 500); let q = kare.get(k); if (!q) kare.set(k, q = { i: [[], []], b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }); q.i[sn].push(on, on + 1, e, e, on + 1, e + 1); for (const [xx, yy, zz] of [[X, Y, Z], onk]) { q.b[0] = Math.min(q.b[0], xx - w); q.b[1] = Math.min(q.b[1], yy - 1); q.b[2] = Math.min(q.b[2], zz - w); q.b[3] = Math.max(q.b[3], xx + w); q.b[4] = Math.max(q.b[4], yy + 1); q.b[5] = Math.max(q.b[5], zz + w); } } on = e; onk = [X, Y, Z]; } }
  const d = new Dilimler(), bas = Math.max(0, yakin - 360); for (const q of kare.values()) { d.ekle(q.i[0], bas, uzak[1]); d.ekle(q.i[1], bas, uzak[0]); d.hucre(...q.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(n), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(c), 4, true)); g.setIndex(new THREE.BufferAttribute(d.dizin(), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const o = new HucreAg(g, sadeMalzeme({ kaldir: 0.004 }), d.veri); o.name = 'uzak-yollar'; o.renderOrder = 1.6; return o;
}
/** Dağınık duran tek ağ (altgeçitler) karelere bölünür: her karede yalnız görünen ve yakın olan parçası çizilir */
export function karele(o, boy, uzak) {
  const g = o.geometry, p = g.attributes.position.array, i = g.index.array, K = new Map(); for (let t = 0; t < i.length; t += 3) { const a = i[t] * 3, k = Math.floor(p[a] / boy) + ',' + Math.floor(p[a + 2] / boy); let q = K.get(k); if (!q) K.set(k, q = { i: [], b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }); for (let e = 0; e < 3; e++) { const v = i[t + e] * 3; q.i.push(i[t + e]); for (let c = 0; c < 3; c++) { const s = p[v + c]; if (s < q.b[c]) q.b[c] = s; if (s > q.b[c + 3]) q.b[c + 3] = s; } } }
  const d = new Dilimler(); for (const q of K.values()) { d.ekle(q.i, 0, uzak); d.hucre(...q.b); } g.setIndex(new THREE.BufferAttribute(d.dizin(), 1)); const y = new HucreAg(g, o.material, d.veri); y.name = o.name; y.renderOrder = o.renderOrder; y.receiveShadow = o.receiveShadow; const u = o.parent; u.remove(o); u.add(y); return y;
}

/** Durağan grubun dünya konumu bir kez hesaplanır; three.js her karede altındaki yüzlerce ağı yeniden gezmez. Sonradan eklenen ağ kendi konumunu kendisi hesaplar */
export const dondur = kok => { kok.updateMatrixWorld(true); kok.updateMatrixWorld = () => {}; };
