// Görüntü hattı: sahne yüksek dinamik aralıkta çizilir, üstüne sırayla ortam karartması, hacimli bulut,
// saydamlar (duman, ışık noktası, cam), güneş huzmesi, parlama, hareket bulanıklığı ve ton eşleme gelir.
//
//   A (HDR) + derinlik  ->  karartma (yarım boy), bulut  ->  B (HDR + saydamlık kanalında uzaklık, aynı derinlik)
//   B + katman 1 (saydamlar)  ->  hazırlık (iç boy: komşuluk ve hareket)  ->  birikim (tam boy)  ->  parlama zinciri  ->  ekran
//
// Zayıf ekran kartında yükü bellek değil piksel başına işlem belirler: ekran boyundaki geçişler kısa tutulur, ağır işler iç boyda bir kez yapılır.
// Dallanan yerde doku textureLod ile okunur; texture2D türev ister, Direct3D o dalı her pikselde çalıştırır.
//
// Kenar yumuşatma zamanla birikir: kamera her karede piksel içinde biraz kayar, kareler hareketi izleyerek üst üste toplanır.
// Büyük ekranda sahne biraz küçük çizilir, birikim onu tam boya çıkarır (ayar.pikselButce).
//
// Katman 0: katı yüzeyler. Katman 1: saydamlar (saydamYap ile işaretlenir).
import { evren, bulutG, bulutKat } from './atmosfer.js';
import { BULUT_GLSL } from './bulut.js';
import { HAR, HAR_OKU, hareketBasla, hareketBitir } from './hareket.js';
import * as THREE from 'three';

const UCGEN = new THREE.BufferGeometry(); UCGEN.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); UCGEN.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
const KAM = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const KOSE = 'out vec2 u; void main() { u = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** Tek üçgenle bütün ekranı kaplayan geçiş */
class Gecis {
  constructor(frag, uniforms, tanim = {}) {
    this.f = frag; this.u = uniforms; this.m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: KOSE, uniforms, defines: tanim, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, fragmentShader: 'layout(location = 0) out highp vec4 cikis; in vec2 u;\n' + frag });

    this.s = new THREE.Scene(); this.s.matrixWorldAutoUpdate = false; const o = new THREE.Mesh(UCGEN, this.m); o.frustumCulled = false; this.s.add(o);
  }
  ciz(cizer, hedef, katman = 0) { cizer.setRenderTarget(hedef, katman); cizer.render(this.s, KAM); }
}
const hedef = (gen, yuk, { tur = THREE.HalfFloatType, bicim = THREE.RGBAFormat, suz = THREE.LinearFilter, ...d } = {}) => new THREE.WebGLRenderTarget(gen, yuk, { type: tur, format: bicim, minFilter: suz, magFilter: suz, depthBuffer: false, generateMipmaps: false, ...d });
const D = v => ({ value: v }), YARIM = { tur: THREE.HalfFloatType, suz: THREE.NearestFilter }, ONLUK = { type: 'UNSIGNED_INT_2_10_10_10_REV', internalFormat: 'RGB10_A2' }, TON = 64;
const TONAD = { [THREE.ACESFilmicToneMapping]: 'ACESFilmic', [THREE.AgXToneMapping]: 'AgX', [THREE.NeutralToneMapping]: 'Neutral', [THREE.CineonToneMapping]: 'Cineon', [THREE.ReinhardToneMapping]: 'Reinhard' };

/** Işığa ekleneni, dumanı, camı katı yüzeylerden sonra çizdirir */
export function saydamYap(nesne) { nesne?.traverse?.(o => { const m = o.material; if (m && [].concat(m).some(q => q.transparent && !q.depthWrite)) o.layers.set(1); }); return nesne; }

// Birikim renkleri sıkışık uzayda karıştırır: s = ışık / (1 + en parlak kanal); parlak nokta komşularını ezmez.
// Birikim dokusunda s'nin karekökü 10 bitle durur, ışık en çok 60: basamağı gözün ayırdığından küçüktür, yarı kayan sayıya göre bellek yükü yarıdır.
const SIKI = /* glsl */`
  #define EB(c) max(c.r, max(c.g, c.b))
  vec3 ac(vec3 e) { e *= e; return e / max(1.0 - EB(e), 1e-3); }`;
// Derinlik dokusundan bakış doğrultusundaki uzaklık (metre); gökyüzünde 1e7
const DERIN = ters => /* glsl */`uniform sampler2D derinlik; uniform vec2 pz; float zOku(float d) { ${ters ? 'return d <= 0.0 ? 1e7 : pz.y / (d + pz.x);' : 'return d >= 1.0 ? 1e7 : pz.y / (d * 2.0 - 1.0 + pz.x);'} }`;

export class Goruntu {
  constructor(cizer, ayar) {
    this.cizer = cizer; this.ayar = ayar; const T = this.t = new THREE.Vector2(4, 4), Y = this.y = new THREE.Vector2(2, 2), egik = this.egik = new THREE.Vector2(1, 1);
    this.derinlik = new THREE.DepthTexture(4, 4, THREE.FloatType); this.derinlik.minFilter = this.derinlik.magFilter = THREE.NearestFilter;
    this.A = hedef(4, 4, { samples: 0, depthBuffer: true, depthTexture: this.derinlik });
    this.B = hedef(4, 4, { ...YARIM, depthBuffer: true, depthTexture: this.derinlik });
    this.D = hedef(2, 2, { tur: THREE.FloatType, bicim: THREE.RedFormat, suz: THREE.NearestFilter });   // küçültülmüş derinlikler, alt alta
    this.K1 = hedef(2, 2, { ...YARIM, bicim: THREE.RGFormat }); this.K2 = hedef(2, 2, { bicim: THREE.RGFormat });   // karartma, uzaklık
    this.N = hedef(4, 4, { ...YARIM, count: 4 }); const n = this.N.textures; for (let i = 0; i < 3; i++) Object.assign(n[i], ONLUK); n[3].format = THREE.RGFormat; n[0].minFilter = n[0].magFilter = THREE.LinearFilter;   // renk | komşuluk ortalaması | yayılımı | hareket
    this.T = [hedef(4, 4), hedef(4, 4)]; for (const t of this.T) Object.assign(t.texture, ONLUK); this.kay = new THREE.Vector2(); this.r = new THREE.Vector2(4, 4); this.rP = new THREE.Vector2(); this.tP = new THREE.Vector2(); this.kare = 0; this.P = hedef(2, 2, { tur: THREE.UnsignedByteType, bicim: THREE.RedFormat }); this.H = hedef(2, 2, { tur: THREE.UnsignedByteType, bicim: THREE.RedFormat }); this.zincir = Array.from({ length: 7 }, () => [0, 1].map(() => hedef(2, 2, { tur: THREE.UnsignedInt101111Type, bicim: THREE.RGBFormat }))); this.bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.bosDoku.needsUpdate = true;
    const rP = this.rP, tP = this.tP, pz = this.pz = new THREE.Vector2(), DZ = DERIN(cizer.capabilities.reversedDepthBuffer), dz = { derinlik: D(this.derinlik), pz: D(pz) };
    // Yarım boydan başlayıp her katta yarıya inen dört derinlik, tek dokuda alt alta. Karartma uzak örneğini kaba kattan okur: geniş yarıçapta (duvar dibi) bellek önbelleği taşmaz.
    // Her göz tek bir gerçek pikselin derinliğidir; ortalama alınsa kenarlarda olmayan yüzeyler doğardı.
    this.gKat = new Gecis(/* glsl */`${DZ} uniform vec2 piksel; uniform float katY;
      void main() { vec2 p = floor(gl_FragCoord.xy); float k = p.y < katY ? 2.0 : p.y < katY * 1.5 ? 4.0 : p.y < katY * 1.75 ? 8.0 : 16.0; vec2 q = (vec2(p.x, p.y - katY * (2.0 - 4.0 / k)) * k + (k > 2.0 ? k * 0.5 : 0.0) + 0.5) * piksel; if (q.x > 1.0 + 16.0 * piksel.x) discard; cikis = vec4(zOku(textureLod(derinlik, q, 0.0).r)); }`, { ...dz, piksel: D(rP), katY: D(8) });
    // Ortam karartması: ufuk açısına dayalı (GTAO); yarıçap uzaklıkla büyür, yakında pencere ve saçağı, uzakta sokak aralarını karartır
    this.gKar = new Gecis(/* glsl */`${DZ} uniform sampler2D kat; uniform vec2 egik, kay, piksel, boy; uniform float kareNo, katY;
      #define PI 3.14159265
      #define YER(i, j) vec3((q + vec2(i, j) * piksel) * 2.0 * egik + kB, -1.0) * zOku(textureLodOffset(derinlik, q, 0.0, ivec2(i, j)).r)
      void main() {
        vec2 px = floor(gl_FragCoord.xy) * 2.0 + 0.5, q = px * piksel, kA = 2.0 * piksel * egik, kB = (kay - 1.0) * egik; float z = texelFetch(kat, ivec2(gl_FragCoord.xy), 0).r; if (z > 4200.0) { cikis = vec4(1.0, 6e4, 0.0, 1.0); return; }
        vec3 P = vec3(px * kA + kB, -1.0) * z; float uz = length(P); vec3 V = -P / uz, a = YER(1, 0) - P, b = P - YER(-1, 0), c = YER(0, 1) - P, d = P - YER(0, -1); vec3 N = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); if (dot(N, V) < 0.0) N = -N; P += N * uz * 0.0006;
        float R = clamp(uz * 0.034, 0.22, 13.0), rp = R / uz / kA.y; ivec2 k = ivec2(gl_FragCoord.xy) & 3; float g1 = float((k.x * 5 + k.y * 11 + k.x * k.y * 3) & 15) / 16.0, g2 = float((k.x * 7 + k.y * 3 + 5) & 15) / 16.0, top = 0.0; g1 = fract(g1 + kareNo * 0.618034); g2 = fract(g2 + kareNo * 0.754878);
        vec4 KY[ADIM]; float KU[ADIM];   // adımların uzaklığı ve okunacağı kat bütün dilimlerde aynıdır
        for (int j = 0; j < ADIM; j++) { float s = (float(j) + g2 + 0.06) / float(ADIM); KU[j] = rp * s * s + 1.6; float e = float(1 << clamp(int(log2(KU[j]) - 2.5), 1, 4)); KY[j] = vec4(1.0 / e, e, e > 3.0 ? e * 0.5 + 0.5 : 0.5, katY * (2.0 - 4.0 / e) + 0.01); }
        vec2 en = boy - 1.0; float iR = 2.0 / R, NV = dot(N, V);
        for (int i = 0; i < DILIM; i++) {
          // Dilim düzlemine düşen normal: ln boyu, cn ve sn bakışla açısının kosinüsü ve sinüsü. Açının kendisi hesaplanmaz, toplam da çift açı bağıntısıyla ters kosinüs dışında çarpmaya iner
          float f = (float(i) + g1) * PI / float(DILIM); vec2 w = vec2(cos(f), sin(f)); float wv = dot(w, V.xy), ne = (V.z * (w.y * N.x - w.x * N.y) + N.z * (w.x * V.y - w.y * V.x)) * inversesqrt(max(1.0 - wv * wv, 1e-8)), ln = sqrt(max(1.0 - ne * ne, 1e-8)), cn = min(NV / ln, 1.0), sn = sqrt(1.0 - cn * cn); if (dot(w, N.xy) < wv * NV) sn = -sn;
          vec2 h = vec2(-sn, sn), hb = h;
          for (int j = 0; j < ADIM; j++) {
            vec4 m = KY[j]; vec4 g = floor(clamp(px.xyxy + vec4(w, -w) * KU[j], vec4(0.0), en.xyxy) * m.x), n0 = (g * m.y + m.z) * kA.xyxy + kB.xyxy; ivec4 t = ivec4(g + vec4(0.0, m.w, 0.0, m.w));
            float z0 = texelFetch(kat, t.xy, 0).r, z1 = texelFetch(kat, t.zw, 0).r; vec3 d0 = vec3(n0.xy * z0, -z0) - P, d1 = vec3(n0.zw * z1, -z1) - P; vec2 l = vec2(dot(d0, d0), dot(d1, d1)), r = inversesqrt(l), o = clamp(2.0 - l * r * iR, 0.0, 1.0) * clamp(vec2(dot(d0, N), dot(d1, N)) * r * YUZ, 0.0, 1.0);   // yüzeyin kendi düzlemindeki örnek karartmaz: kaba gözler dilimin dışına kayar, düz yer çizgi çizgi kararırdı
            h = max(h, mix(hb, vec2(dot(d0, V), dot(d1, V)) * r, o)); }
          h = min(h, 1.0); vec2 a = min(abs(h), 1.0), s = sqrt(1.0 - a), t = s * (1.5707288 + a * (-0.2121144 + a * (0.074261 - 0.0187293 * a))); t = mix(t, PI - t, lessThan(h, vec2(0.0))) - h * s * sqrt(1.0 + a); top += ln * (cn * (2.0 - dot(h, h)) + sn * (t.x - t.y));
        }
        top *= 0.5;
        cikis = vec4(mix(clamp(top / float(DILIM), 0.0, 1.0), 1.0, smoothstep(1800.0, 4200.0, uz)), z, 0.0, 1.0);
      }`, { ...dz, kat: D(this.D.texture), egik: D(egik), kay: D(this.kay), kareNo: D(0), piksel: D(rP), boy: D(this.r), katY: this.gKat.u.katY }, { DILIM: Math.min(2, ayar.aoDilim ?? 2), ADIM: ayar.aoAdim ?? 5, YUZ: '12.0' });   // iki dilim: 4x4 süzgeç ve birikim 32 yönü toplar, üçüncüsü görünmez
    this.gKarSuz = new Gecis(/* glsl */`uniform sampler2D doku;
      void main() { ivec2 p = ivec2(gl_FragCoord.xy), en = textureSize(doku, 0) - 1; float z = texelFetch(doku, p, 0).g, t = 0.0, w = 0.0, e = 1.0 / (z * 0.03 + 0.05); if (z > 5e4) { cikis = vec4(1.0, z, 0.0, 1.0); return; } for (int j = -2; j < 2; j++) for (int i = -2; i < 2; i++) { vec2 k = texelFetch(doku, clamp(p + ivec2(i, j), ivec2(0), en), 0).rg; float a = max(0.0, 1.0 - abs(k.g - z) * e) + 1e-4; t += k.r * a; w += a; } cikis = vec4(t / w, z, 0.0, 1.0); }`, { doku: D(this.K1.texture) });
    // Birleştirme: karartma ortam ışığını kısar (güneşli yüzeyde daha az), bulut önceden çarpılmış gelir. Saydamlık kanalına uzaklık yazılır: hazırlık geçişi rengi ve uzaklığı tek okumada alır
    this.gBir = new Gecis(/* glsl */`${DZ} uniform sampler2D sahne, karart, bulut, bulutYer; uniform float karartma, bulutVar; uniform vec2 kay, egik, bBoy; ${BULUT_GLSL}
      void main() { ivec2 p = ivec2(gl_FragCoord.xy); vec3 r = min(texelFetch(sahne, p, 0).rgb, vec3(60.0)); float z = zOku(texelFetch(derinlik, p, 0).r); vec2 is = (u * 2.0 - 1.0 + kay) * egik; float uz = z * sqrt(1.0 + dot(is, is));
        if (z < 4200.0) { vec2 kz = textureLod(karart, u, 0.0).rg; float ao = kz.r, e = 1.0 / (z * 0.04 + 0.05);
          if (abs(kz.g - z) * e > 0.12) {   // kenar: dört komşu uzaklığa göre tartılır. Düz yüzeyde doğrusal tek okuma aynı sonucu verir
          vec2 s = vec2(textureSize(karart, 0)), q = u * s - 0.5, m = floor(q) + 0.5, f = q - m + 0.5; s = 1.0 / s; m *= s; vec2 k0 = textureLod(karart, m, 0.0).rg, k1 = textureLod(karart, m + vec2(s.x, 0.0), 0.0).rg, k2 = textureLod(karart, m + vec2(0.0, s.y), 0.0).rg, k3 = textureLod(karart, m + s, 0.0).rg;
          vec4 a = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y) * (max(vec4(0.0), 1.0 - abs(vec4(k0.g, k1.g, k2.g, k3.g) - z) * e) + 1e-3); float t = dot(a, vec4(k0.r, k1.r, k2.r, k3.r)), w = dot(a, vec4(1.0));
          ao = t / w; }
          float L = dot(r, vec3(0.2126, 0.7152, 0.0722)); ao = mix(1.0, ao, karartma * mix(1.0, 0.55, smoothstep(0.22, 0.75, L))); vec3 c = clamp(r, 0.0, 0.85); r *= max(vec3(ao), ((ao * (2.0404 * c - 0.3324) + (-4.7951 * c + 0.6417)) * ao + (2.7552 * c + 0.6903)) * ao); }
        if (bulutVar > 0.5) { vec4 b = bulutOku(bulut, bulutYer, uz, u + kay * 0.5, bBoy); r = r * (1.0 - b.a) + b.rgb; }
        cikis = vec4(r, z > 1e6 ? 65504.0 : min(z, 65000.0)); }`, { ...dz, sahne: D(this.A.texture), karart: D(this.K2.texture), bulut: D(this.bosDoku), bulutYer: D(this.bosDoku), kay: D(this.kay), egik: D(egik), bBoy: D(new THREE.Vector2(1, 1)), karartma: D(ayar.karartma ?? 1), bulutVar: D(0) });

    // Hazırlık (iç boy): her pikselin 3x3 komşuluğundaki renk ortalaması ve yayılımı, en yakın yüzeyin önceki kareye göre hareketi. Birikim bunları ekran boyunda yeniden hesaplamaz.
    // Renk uzayı ölçeklenmiş YCoCg: (r + 2g + b, r - b, 2g - r - b). Hareketli araç ile tramvayın içi saydamlık kanallarında işaretlenir
    this.gHaz = new Gecis(/* glsl */`layout(location = 1) out highp vec4 ortC; layout(location = 2) out highp vec4 yayC; layout(location = 3) out highp vec4 hizC;
      uniform sampler2D sahne, isaret, bulut, bulutYer; uniform float kareNo; uniform vec2 piksel, egik, kay; uniform mat4 tasi, onceki, kamera; uniform vec3 kamYer; uniform vec4 jetYer[5]; uniform vec2 jetCap[5]; uniform mat4 jetTasi[5]; uniform int jetN; uniform float bulutVar, sure; uniform vec2 hTam; ${SIKI}
      ${HAR_OKU}
      vec3 o, o2; float uz; vec2 yk;
      vec3 komsu(vec4 r, vec2 y) { vec3 s = r.rgb / (1.0 + EB(r)); float t = s.r + s.b, g = s.g + s.g; vec3 c = vec3(t + g, s.r - s.b, g - t); o += c; o2 += c * c; if (r.a < uz) { uz = r.a; yk = y; } return s; }
      #define AL(i, j) komsu(textureLodOffset(sahne, u, 0.0, ivec2(i, j)), vec2(i, j))
      void main() {
        o = o2 = vec3(0.0); uz = 1e9; yk = vec2(0.0); vec3 orta = AL(0, 0); AL(-1, -1); AL(0, -1); AL(1, -1); AL(-1, 0); AL(1, 0); AL(-1, 1); AL(0, 1); AL(1, 1);
        o /= 9.0; vec3 sp = sqrt(max(o2 / 9.0 - o * o, 0.0));
        vec2 q = u + yk * piksel; float im = texelFetch(isaret, clamp(ivec2(gl_FragCoord.xy + yk), ivec2(0), textureSize(isaret, 0) - 1), 0).a; vec3 is = vec3((q * 2.0 - 1.0 + kay) * egik, -1.0);
        if (uz > 250.0 && bulutVar > 0.5) { float bd = textureLod(bulutYer, q + kay * 0.5, 0.0).r * 1000.0; if (bd > 250.0 && textureLod(bulut, q + kay * 0.5, 0.0).a > 0.35) uz = min(uz, bd * inversesqrt(dot(is, is))); }
        is *= uz; vec4 e = tasi * vec4(is, 1.0); float gider = 0.0; vec2 kendi = vec2(0.0); if (im < -1e-5) { vec3 h = harOnce(im, is, hTam); if (h.z > 0.0 && e.w > 0.0) { kendi = h.xy - (e.xy / e.w * 0.5 + 0.5); gider = min(1.0, 2.0 * length(kendi * hTam)); } }   // eksi: nesne kendi hareketini yazdı (hareket.js)
        // Hareketli araç saydamlık kanalına 2 + yön * 32 + hız yazar (yön 60 dilim, hız 1,25 m/sn adım): önceki karedeki yeri buradan bulunur; içinde gezilen tramvayın içi 2000 + bölüm yazar, o bölümün kendi taşınışıyla geri gidilir
        if (jetN > 0 || im > 1.5) {
          vec3 yer = kamYer + mat3(kamera) * is, once = yer; for (int i = 0; i < jetN; i++) if (abs(jetYer[i].w - 1.0) < 0.5 && distance(yer, jetYer[i].xyz) < jetCap[i].x && yer.y > jetYer[i].y - jetCap[i].y) { once = (jetTasi[i] * vec4(yer, 1.0)).xyz; break; }
          if (im > 1999.5) { int i = int(im - 1999.5); if (jetYer[i].w > 1.5) once = (jetTasi[i] * vec4(yer, 1.0)).xyz; } else if (im > 1.5) { gider = 1.0; float k = floor(im - 1.5), a = floor(k / 32.0) * 0.10471976; once.xz -= vec2(cos(a), sin(a)) * mod(k, 32.0) * 1.25 * sure; }
          e = onceki * vec4(once, 1.0); }
        float r = fract(52.9829189 * fract(dot(gl_FragCoord.xy + kareNo * 5.588238, vec2(0.06711056, 0.00583715))));   // on bitin basamağı kumla dağıtılır, birikim ortalar
        cikis = vec4(orta + (fract(r + vec3(0.0, 0.33, 0.67)) - 0.5) / 1023.0, 1.0); ortC = vec4(o * vec3(0.25, 0.5, 0.25) + vec3(0.0, 0.5, 0.5), im > 1999.5 ? 0.0 : 1.0); yayC = vec4(sp * vec3(0.5, 1.0, 0.5), 1.0 - gider); hizC = vec4(e.w > 0.0 ? q + kay * 0.5 - (e.xy / e.w * 0.5 + 0.5) - kendi : vec2(9.0), 0.0, 1.0);
      }`, { sahne: D(this.B.texture), isaret: D(this.A.texture), sure: D(0), hTam: D(T), hSatir: HAR.satir, kareNo: D(0), bulut: D(this.bosDoku), bulutYer: D(this.bosDoku), bulutVar: D(0), piksel: D(rP), egik: D(egik), kay: D(this.kay), tasi: D(new THREE.Matrix4()), onceki: D(new THREE.Matrix4()), kamera: D(new THREE.Matrix4()), kamYer: D(new THREE.Vector3()), jetN: D(0), jetYer: D(Array.from({ length: 5 }, () => new THREE.Vector4())), jetCap: D(Array.from({ length: 5 }, () => new THREE.Vector2(10.5, 1e3))), jetTasi: D(Array.from({ length: 5 }, () => new THREE.Matrix4())) });
    this.jetOnce = Array.from({ length: 5 }, () => new THREE.Matrix4()); this.jetVar = [0, 0, 0, 0, 0];

    // Birikim: kaydırılmış kareyi tam boya çıkarır; eski kare hareketi izleyerek alınır, komşu renklerin dışına taşarsa kırpılır
    this.gTop = new Gecis(/* glsl */`uniform sampler2D renk, ort, yay, hiz, gecmis; uniform vec2 boy, tam, piksel, pikselT, kayP; uniform float sifir, icte, kareNo; ${SIKI}
      vec3 yc(vec3 c) { float t = c.r + c.b, g = c.g + c.g; return vec3(t + g, c.r - c.b, g - t); } vec3 rg(vec3 c) { c *= vec3(0.25, 0.5, 0.25); float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
      vec3 eski(vec2 q) { vec2 p = q * tam, c = floor(p - 0.5) + 0.5, f = p - c, t = 1.0 - f, s = f * t * -0.5, w0 = s * t, w3 = s * f, w = 1.0 - s, b = (c + f * (0.5 + f * (2.0 - 1.5 * f)) / w) * pikselT, a = (c - 1.0) * pikselT, d = (c + 2.0) * pikselT;   // beş okumayla Catmull-Rom
        return max((textureLod(gecmis, vec2(b.x, a.y), 0.0).rgb * (w.x * w0.y) + textureLod(gecmis, vec2(a.x, b.y), 0.0).rgb * (w0.x * w.y) + textureLod(gecmis, b, 0.0).rgb * (w.x * w.y) + textureLod(gecmis, vec2(d.x, b.y), 0.0).rgb * (w3.x * w.y) + textureLod(gecmis, vec2(b.x, d.y), 0.0).rgb * (w.x * w3.y)) / (w.x + w.y - w.x * w.y), 0.0); }
      void main() {
        vec2 p = u * boy + kayP, m = clamp(floor(p), vec2(0.0), boy - 1.0) + 0.5, f = p - m; ivec2 k = ivec2(m);
        vec3 yeni = textureLod(renk, (m + f * (0.73 + 1.03 * f * f)) * piksel, 0.0).rgb;   // exp(-2,4 d²) süzgecinin ağırlık merkezinden tek okuma
        vec4 O = texelFetch(ort, k, 0), Y = texelFetch(yay, k, 0); O.rgb = O.rgb * vec3(4.0, 2.0, 4.0) - vec3(0.0, 1.0, 2.0); vec2 gn = 0.5 - abs(f); yeni = mix(yc(yeni), O.rgb, 0.48 * dot(gn, gn));   // tek okumanın veremediği yayılım komşuluk ortalamasından gelir: ince ayrıntı titremez
        vec2 v = texelFetch(hiz, k, 0).rg, g = u - v;   // O.a: tramvayın içinde 0. Y.a: hareketli araçta 0
        if (sifir > 0.5 || g.x < 0.0 || g.y < 0.0 || g.x > 1.0 || g.y > 1.0 || icte > 0.5 && O.a > 0.5 && textureLod(gecmis, g, 0.0).a < 0.8) { cikis = vec4(sqrt(max(rg(yeni), 0.0)), O.a); return; }   // tramvayın içinden görünen dışarı: direğin arkasından yeni açılan yer eskisinden renk almaz
        float n = length(v * tam); vec3 h; if (n < 0.004) h = texelFetch(gecmis, ivec2(gl_FragCoord.xy), 0).rgb; else h = eski(g);   // duran görüntüde eski kare piksele tam oturur, süzmek gerekmez
        h = yc(h * h); vec3 y0 = Y.rgb * (vec3(2.0, 1.0, 2.0) * mix(1.6, 1.0, min(n / 24.0, 1.0))) + vec3(0.008, 0.004, 0.008), d = h - O.rgb, a = abs(d) / y0; float kr = max(a.x, max(a.y, a.z)); if (kr > 1.0) h = O.rgb + d / kr;
        h = clamp(rg(mix(h, yeni, 0.085 + 0.08 * exp(-2.4 * dot(f, f)) + min(n / 60.0, 1.0) * 0.06 - Y.a * 0.05)), 0.0, 0.98361);
        float r = fract(52.9829189 * fract(dot(gl_FragCoord.xy + kareNo * 5.588238, vec2(0.06711056, 0.00583715)))); cikis = vec4(sqrt(h) * 1.0003 + (fract(r + vec3(0.0, 0.33, 0.67)) - 0.5) / 1023.0, O.a);   // kum: birikim on bitin basamağına takılıp kalmaz. Çarpan: kart yazarken hep aşağı yuvarlar, birikim bunu katlayıp görüntüyü karartırdı
      }`, { renk: D(n[0]), ort: D(n[1]), yay: D(n[2]), hiz: D(n[3]), gecmis: D(null), boy: D(this.r), tam: D(T), piksel: D(rP), pikselT: D(tP), kayP: D(new THREE.Vector2()), sifir: D(1), icte: D(0), kareNo: this.gHaz.u.kareNo });
    // Parlama: eşiksiz, 7 basamaklı küçült-büyüt zinciri (son basamağı ekran geçişi katar). İlk basamak birikimi ışığa çevirir; tek parlak nokta titremesin diye parlaklıkla ters ağırlıklı ortalama alır
    this.gKuc0 = new Gecis(/* glsl */`uniform sampler2D doku; ${SIKI}
      void main() { ivec2 p = ivec2(gl_FragCoord.xy) * 2, en = textureSize(doku, 0) - 1; vec4 t = vec4(0.0); for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec3 e = texelFetch(doku, min(p + ivec2(i, j), en), 0).rgb; e *= e; float m = EB(e), d = max(1.0 - m, m * 0.025); t += vec4(e, d) / (d + dot(e, vec3(0.2126, 0.7152, 0.0722))); } cikis = vec4(t.rgb / t.a, 1.0); }`, { doku: D(null) });
    this.gKuc = new Gecis(/* glsl */`uniform sampler2D doku; uniform vec2 piksel; vec3 al(float x, float y) { return textureLod(doku, u + piksel * vec2(x, y), 0.0).rgb; }
      void main() { vec3 a = al(-2.0, 2.0) + al(2.0, 2.0) + al(-2.0, -2.0) + al(2.0, -2.0), b = al(0.0, 2.0) + al(-2.0, 0.0) + al(2.0, 0.0) + al(0.0, -2.0), c = al(-1.0, 1.0) + al(1.0, 1.0) + al(-1.0, -1.0) + al(1.0, -1.0); cikis = vec4(c * 0.125 + a * 0.03125 + b * 0.0625 + al(0.0, 0.0) * 0.125, 1.0); }`, { doku: D(null), piksel: D(new THREE.Vector2()) });
    // Büyütme: alttakini 3x3 çadırla yumuşatıp üsttekine katar (dört okuma aynı yayılımı verir)
    this.gBuy = new Gecis(/* glsl */`uniform sampler2D doku, ust; uniform vec2 piksel;
      void main() { vec2 p = piksel * 0.7071; cikis = vec4(mix(textureLod(ust, u, 0.0).rgb, (textureLod(doku, u + p, 0.0).rgb + textureLod(doku, u - p, 0.0).rgb + textureLod(doku, u + vec2(p.x, -p.y), 0.0).rgb + textureLod(doku, u + vec2(-p.x, p.y), 0.0).rgb) * 0.25, 0.62), 1.0); }`, { doku: D(null), ust: D(null), piksel: D(new THREE.Vector2()) });
    // Güneş huzmesi: gökyüzünün açık kısmından güneşe doğru toplanan ışık. Önce küçük bir perde çıkarılır (açık gök x bulutsuz x güneşe yakın, kenarı kara), huzme yalnız onu okur
    this.gPer = new Gecis(/* glsl */`uniform sampler2D sahne, bulut; uniform vec2 gunes, boy, kay; uniform float bulutVar, oran;
      void main() { vec2 p = gl_FragCoord.xy; if (p.x < 1.0 || p.y < 1.0 || p.x > boy.x - 1.0 || p.y > boy.y - 1.0) { cikis = vec4(0.0); return; } vec2 d = 0.25 / boy, m = (u - gunes) * vec2(oran, 1.0); float a = dot(step(vec4(65200.0), vec4(textureLod(sahne, u + d, 0.0).a, textureLod(sahne, u - d, 0.0).a, textureLod(sahne, u + vec2(d.x, -d.y), 0.0).a, textureLod(sahne, u + vec2(-d.x, d.y), 0.0).a)), vec4(0.25));
        if (a > 0.0 && bulutVar > 0.5) a *= 1.0 - textureLod(bulut, u + kay * 0.5, 0.0).a; cikis = vec4(a * exp(-dot(m, m) * 9.0)); }`, { sahne: D(this.B.texture), bulut: D(this.bosDoku), gunes: D(new THREE.Vector2()), boy: D(new THREE.Vector2()), kay: D(this.kay), bulutVar: D(0), oran: D(1) });
    this.gHuz = new Gecis(/* glsl */`uniform sampler2D perde; uniform vec2 gunes;
      void main() { vec2 d = (gunes - u) / 28.0; float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), t = 0.0, w = 1.0, tw = 0.0; vec2 q = u + d * g; for (int i = 0; i < 28; i++) { t += textureLod(perde, q, 0.0).r * w; tw += w; w *= 0.965; q += d; } cikis = vec4(t / tw); }`, { perde: D(this.P.texture), gunes: this.gPer.u.gunes });

    // Ton eşleme, doygunluk, ekran eğrisi ve S eğrisi yalnız renge bağlıdır: bir kez üç boyutlu tabloya yazılır, son geçiş tek okumayla alır. Eksenler kök(ışık / (1 + ışık)): çıktı bu eksende neredeyse doğrudur, ara değer hatası göze çarpmaz
    this.tonH = new THREE.WebGL3DRenderTarget(TON, TON, TON, { ...ONLUK, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
    this.gTon = new Gecis(/* glsl */`uniform float katman;
      #include <tonemapping_pars_fragment>
      void main() { vec3 e = vec3(gl_FragCoord.xy - 0.5, katman) / ${TON - 1}.0; e *= e; vec3 r = ${TONAD[cizer.toneMapping] || 'Linear'}ToneMapping(e / max(1.0 - e, 1e-3));
        r = sRGBTransferOETF(vec4(mix(vec3(dot(r, vec3(0.2126, 0.7152, 0.0722))), r, 1.15), 1.0)).rgb;
        vec3 k = clamp(r, 0.0, 1.0); cikis = vec4(mix(k, k * k * (3.0 - 2.0 * k), 0.22), 1.0); }`, { katman: D(0), toneMappingExposure: D(1) });   // hafif S eğrisi: gölgeler derin, açıklar yanmadan

    // Son: hareket bulanıklığı, sıcak hava dalgası, parlama, huzme, ton eşleme, hafif keskinlik, köşe kararması, bantlanmayı önleyen kum
    this.gSon = new Gecis(/* glsl */`uniform sampler2D sahne, parlak, parlak2, uzak, huzme, hiz, yay; uniform highp sampler3D ton; uniform vec2 piksel, tam, egik; uniform mat4 tasi; uniform vec3 kamYer, jetYer; uniform vec3 huzRenk; uniform float keskin, parlama, bulanik, zaman; uniform vec4 isi; uniform float isiGuc; ${SIKI}
      vec3 oku(vec2 q) { return textureLod(sahne, q, 0.0).rgb; } float bz(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 q = u;
        if (isiGuc > 0.0) { vec2 e = isi.zw - isi.xy, oran = vec2(egik.x / egik.y, 1.0), a = (u - isi.xy) * oran, b = e * oran; float t = clamp(dot(a, b) / max(dot(b, b), 1e-6), 0.0, 1.0), m = length(a - b * t), r = length(b) * (0.09 + t * 0.2) + 0.004; float k = smoothstep(r, 0.0, m) * smoothstep(0.0, 0.12, t) * (1.0 - t); if (k > 0.0 && textureLod(uzak, u, 0.0).a > length(jetYer - kamYer) + 2.0) { vec2 s = u * oran * 60.0 / max(length(b) * 9.0, 0.2); q += vec2(sin(s.y * 3.1 + zaman * 31.0) + sin(s.x * 4.3 - zaman * 23.0), sin(s.x * 3.7 + zaman * 27.0) + sin(s.y * 5.1 + zaman * 37.0)) * k * isiGuc * 0.0011; } }
        // keskinlik: komşularla fark saklanan rengin karesinde alınır, ışığa eğimiyle çevrilir (tek bölme)
        vec3 s = oku(q), k0 = oku(q + vec2(piksel.x, 0.0)), k1 = oku(q - vec2(piksel.x, 0.0)), k2 = oku(q + vec2(0.0, piksel.y)), k3 = oku(q - vec2(0.0, piksel.y)), o = (k0 * k0 + k1 * k1 + k2 * k2 + k3 * k3) * 0.25; s *= s; float m = EB(s), a = 1.0 / max(1.0 - m, 1e-3); vec3 ham = s * a, r = max(ham + clamp((s - o + ham * (m - EB(o))) * a * keskin, -0.09, 0.09), 0.0);
        #ifdef BULANIK
        {   // önceki kareye göre hareket hazırlık geçişinden gelir; hareketli araç yalnız kameranın hareketiyle bulanır
          vec2 v = textureLod(hiz, u, 0.0).rg; if (dot(v * tam, v * tam) * bulanik * bulanik > 0.8 && v.x < 4.0) { float z = textureLod(uzak, u, 0.0).a;
            if (z > 40.0) { if (textureLod(yay, u, 0.0).a < 0.5) { vec4 e = tasi * vec4(vec3((u * 2.0 - 1.0) * egik, -1.0) * z, 1.0); v = u - (e.xy / e.w * 0.5 + 0.5); }
              v *= bulanik; r = ham; v *= min(1.0, 34.0 / max(length(v * tam), 1e-3)); float g = bz(gl_FragCoord.xy) - 0.5, w = 1.0; for (int i = 0; i < 9; i++) { vec2 p = q + v * ((float(i) + g) / 8.0 - 0.5); float k = step(40.0, textureLod(uzak, p, 0.0).a); r += ac(oku(p)) * k; w += k; } r /= w; } }
        }
        #endif
        r = mix(r, mix(textureLod(parlak, u, 0.0).rgb, textureLod(parlak2, u, 0.0).rgb, 0.62), parlama); if (huzRenk.r > 0.0) r += huzRenk * textureLod(huzme, u, 0.0).r;
        vec2 c = u - 0.5; r = max(r * (1.0 - dot(c, c) * 0.34), 0.0);
        cikis = vec4(textureLod(ton, r * inversesqrt(r * r + r + 1e-9) * ${((TON - 1) / TON).toFixed(7)} + ${(0.5 / TON).toFixed(7)}, 0.0).rgb + (bz(gl_FragCoord.xy + fract(zaman) * 91.0) - 0.5) / 160.0, 1.0);
      }`, { ton: D(this.tonH.texture), sahne: D(null), parlak: D(this.zincir[0][0].texture), parlak2: D(this.zincir[1][1].texture), uzak: D(this.B.texture), huzme: D(this.H.texture), hiz: D(n[3]), yay: D(n[2]), piksel: D(tP), tam: D(T), egik: D(egik), tasi: D(new THREE.Matrix4()), kamYer: D(new THREE.Vector3()), jetYer: D(new THREE.Vector3()), huzRenk: D(new THREE.Color(0, 0, 0)), keskin: D(0.6), parlama: D(0.05), bulanik: D(0), zaman: D(0), isi: D(new THREE.Vector4()), isiGuc: D(0) });
    this.gSonB = new Gecis(this.gSon.f, this.gSon.u, { BULANIK: 1 });   // kamera hızlıyken: hareket bulanıklığı da var
    this.vp = new THREE.Matrix4(); this.oncekiVp = new THREE.Matrix4(); this.V = new THREE.Vector4(); this.V4 = new THREE.Vector4(); this.bulut = null; this.ilk = true;
  }
  boyut() {
    const s = this.cizer.getDrawingBufferSize(this.V2 ||= new THREE.Vector2()), w = Math.max(8, s.x), h = Math.max(8, s.y); const b0 = (this.ayar.pikselButce || 1.15e6) * (this.pay ?? 1), ayni = this.t.x === w && this.t.y === h; if (ayni && this.b0 === b0) return; this.t.set(w, h); this.b0 = b0;
    const o = Math.max(0.58, Math.min(1, Math.sqrt(b0 / (w * h)))), rw = Math.round(w * o), rh = Math.round(h * o), yw = Math.ceil(rw / 2), yh = Math.ceil(rh / 2); this.r.set(rw, rh); this.y.set(yw, yh); this.oran = o;
    for (const q of [this.A, this.B, this.N]) q.setSize(rw, rh); for (const q of [this.K1, this.K2]) q.setSize(yw, yh); for (const q of this.T) q.setSize(w, h); const ky = Math.ceil(yh / 8) * 8; this.D.setSize(yw, ky * 2); this.gKat.u.katY.value = ky;
    const hw = Math.ceil(w / 4), hh = Math.ceil(h / 4); this.H.setSize(hw, hh); this.P.setSize(hw, hh); this.gPer.u.boy.value.set(hw, hh); let a = Math.ceil(w / 2), b = Math.ceil(h / 2); for (const z of this.zincir) { z[0].setSize(a, b); z[1].setSize(a, b); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); }
    this.rP.set(1 / rw, 1 / rh); this.tP.set(1 / w, 1 / h); this.gPer.u.oran.value = w / h; if (this.bulut) { this.bulut.boyut(rw, rh); this.gBir.u.bBoy.value.set(this.bulut.bGen, this.bulut.bYuk); } if (!ayni) this.ilk = true;
  }
  /** Bulanıklık bir pikseli bulur mu: 40 metredeki ve sonsuzdaki yüzeyin ekranın dokuz yerindeki kayması. Bulmuyorsa son geçiş kısa hâliyle çizilir */
  hizli(s) {
    const e = this.egik, t = this.t, M = s.tasi.value.elements; let en = 0;
    for (let i = 0; i < 18; i++) { const x = i % 3 - 1, y = Math.floor(i / 3) % 3 - 1, z = i < 9 ? 40 : 1e5, a = x * e.x * z, b = y * e.y * z, w = M[3] * a + M[7] * b - M[11] * z + M[15]; if (w <= 0) return true; en = Math.max(en, Math.hypot((x - (M[0] * a + M[4] * b - M[8] * z + M[12]) / w) * t.x, (y - (M[1] * a + M[5] * b - M[9] * z + M[13]) / w) * t.y)); }
    return en * 0.5 * s.bulanik.value > 0.7;
  }
  /** Geçişlerin gölgelendiricilerini beklemeden derlemeye gönderir; son geçiş ekrana, ötekiler ara hedefe çizer */
  derle() { const c = this.cizer, e = c.getRenderTarget(); for (const k in this) if (this[k] instanceof Gecis) { c.setRenderTarget(k.startsWith('gSon') ? null : this.H); c.compile(this[k].s, KAM); } c.setRenderTarget(e); }
  /** Yalnız bazen çizilen geçişleri (güneş huzmesi, hareket bulanıklığı) açılışta bir kez çizer; oyunda ilk görünüşleri kareyi bekletmesin */
  isit() { const c = this.cizer, e = c.getRenderTarget(), a = c.autoClear; c.autoClear = false; this.gPer.ciz(c, this.P); this.gHuz.ciz(c, this.H); this.gSonB.ciz(c, null); c.autoClear = a; c.setRenderTarget(e); }
  /** d: { zaman, dt, gunes: Vector3 (yön), gunesRenk, jet: Vector3, isi: [Vector3, Vector3, güç] | null, bulanik, kes } */
  ciz(sahne, kam, d) {
    this.boyut(); const c = this.cizer, P = kam.projectionMatrix.elements, eskiAuto = c.autoClear, sifir = this.ilk || d.kes; this.vp.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
    // piksel içi kaydırma (Halton dizisi)
    const n = this.kare++ % 32 + 1, hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r - 0.5; }, jx = hal(n, 2), jy = hal(n, 3), p8 = P[8], p9 = P[9]; P[8] = p8 - 2 * jx / this.r.x; P[9] = p9 - 2 * jy / this.r.y; this.kay.set(P[8], P[9]); this.gKar.u.kareNo.value = this.kare % 64;
    // 1) katı yüzeyler
    kam.layers.set(0); c.setRenderTarget(this.A); c.autoClear = true; if (!kam.parent) kam.updateMatrixWorld(); hareketBasla(sahne, sifir ? this.vp : this.oncekiVp, kam.matrixWorld, this.gTop.u.tam.value, sifir); c.render(sahne, kam); hareketBitir(); c.autoClear = false;
    if (this.poz !== c.toneMappingExposure) { this.poz = this.gTon.u.toneMappingExposure.value = c.toneMappingExposure; for (let i = 0; i < TON; i++) { this.gTon.u.katman.value = i; this.gTon.ciz(c, this.tonH, i); } }
    this.egik.set(1 / P[0], 1 / P[5]); this.pz.set(P[10], P[14]); this.gKat.ciz(c, this.D);
    // 2) karartma, bulut
    if (this.ayar.karartma !== 0) { this.gKar.ciz(c, this.K1); this.gKarSuz.ciz(c, this.K2); } const b = this.gBir.u, q = this.gHaz.u, z = this.gTop.u; b.karartma.value = this.ayar.karartma ?? 1;
    if (this.bulut) { const w = this.bulut; w.ciz(kam, this.D.texture, d.zaman); for (const g of [b, q, this.gPer.u]) { g.bulut.value = w.ham || this.bosDoku; g.bulutVar.value = w.ham ? 1 : 0; } b.bulutYer.value = q.bulutYer.value = w.derinlik || this.bosDoku; b.bBoy.value.set(w.bGen, w.bYuk); const B = w.golge.uniforms, A = B.bulutGolgeA.value; bulutG[0] = A.x; bulutG[1] = A.y; bulutG[2] = A.z; bulutG[3] = A.w * bulutKat.value; bulutG[4] = B.bulutGolgeY.value.x; bulutG[5] = B.bulutGolgeY.value.y; c.autoClear = false; }
    // derinlik B'ye bağlıyken okunamaz: birleştirme sürerken çözülür, saydamlar için geri bağlanır
    const gl = c.getContext(), maske = c.state.buffers.color, bagla = v => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, v, 0); c.setRenderTarget(this.B); bagla(null); this.gBir.ciz(c, this.B); bagla(c.properties.get(this.derinlik).__webglTexture);
    // 3) saydamlar, katı yüzeylerin derinliğiyle. Saydamlık kanalı uzaklığı taşır, bu çizimde yazılmaz
    kam.layers.set(1); maske.setMask(true); gl.colorMask(true, true, true, false); maske.setLocked(true); c.render(sahne, kam); maske.setLocked(false); gl.colorMask(true, true, true, true); kam.layers.enable(0); P[8] = p8; P[9] = p9;
    // 3b) birikim
    const yazT = this.T[this.kare & 1], okuT = this.T[1 - (this.kare & 1)]; z.gecmis.value = okuT.texture; z.kayP.value.set(jx, jy); z.sifir.value = sifir ? 1 : 0; z.icte.value = d.jetler?.[0]?.binek ? 1 : 0; q.kareNo.value = this.kare % 64; q.sure.value = d.dt || 0; q.kamera.value.copy(kam.matrixWorld); q.kamYer.value.setFromMatrixPosition(kam.matrixWorld); q.onceki.value.copy(sifir ? this.vp : this.oncekiVp); q.tasi.value.multiplyMatrices(q.onceki.value, kam.matrixWorld); q.jetN.value = 0;
    for (let i = 0; i < 5; i++) { const j = d.jetler?.[i], v = q.jetYer.value[i]; if (!j) { v.w = 0; this.jetVar[i] = 0; continue; } j.updateMatrixWorld(); v.setFromMatrixPosition(j.matrixWorld); v.w = j.binek ? 2 : 1; if (!j.binek) { const cap = Math.max(10.5, j.userData.cap || 0), pay = cap + 0.5; q.jetCap.value[i].set(cap, j.userData.alt || 1e3); /* büyük uçak: yarıçap ve yerdeyken altındaki zemini dışarıda tutan sınır */ const e = this.V4.set(v.x, v.y, v.z, 1).applyMatrix4(this.vp); if (e.w > -pay && Math.abs(e.x) < e.w + pay * Math.hypot(1, P[0]) && Math.abs(e.y) < e.w + pay * Math.hypot(1, P[5])) q.jetN.value = i + 1; else v.w = 0; }   // görüntüde olmayan jet piksel başına aranmaz
      const m = q.jetTasi.value[i]; if (this.jetVar[i]) m.copy(j.matrixWorld).invert().premultiply(this.jetOnce[i]); else m.identity(); this.jetOnce[i].copy(j.matrixWorld); this.jetVar[i] = 1; }
    this.gHaz.ciz(c, this.N); this.gTop.ciz(c, yazT); this.gSon.u.sahne.value = yazT.texture;
    // 4) parlama
    const Z = this.zincir, k = this.gKuc; this.gKuc0.u.doku.value = yazT.texture; this.gKuc0.ciz(c, Z[0][0]); for (let i = 1; i < Z.length; i++) { const g = Z[i - 1][0]; k.u.doku.value = g.texture; k.u.piksel.value.set(1 / g.width, 1 / g.height); k.ciz(c, Z[i][0]); }
    for (let i = Z.length - 2, y = this.gBuy; i > 0; i--) { const alt = i === Z.length - 2 ? Z[i + 1][0] : Z[i + 1][1]; y.u.doku.value = alt.texture; y.u.ust.value = Z[i][0].texture; y.u.piksel.value.set(1 / alt.width, 1 / alt.height); y.ciz(c, Z[i][1]); }
    // 5) güneş huzmesi
    const s = this.gSon.u, V = this.V.set(d.gunes.x, d.gunes.y, d.gunes.z, 0).applyMatrix4(this.vp); s.huzRenk.value.setRGB(0, 0, 0);
    if (V.w > 0.05 && d.gunes.y > -0.03 && evren[3] < 0.9) { const x = V.x / V.w * 0.5 + 0.5, yy = V.y / V.w * 0.5 + 0.5, uz = Math.max(Math.abs(x - 0.5), Math.abs(yy - 0.5)), gc = Math.max(0, Math.min(1, (1.35 - uz) / 0.6)); if (gc > 0) { this.gPer.u.gunes.value.set(x, yy); this.gPer.ciz(c, this.P); this.gHuz.ciz(c, this.H); s.huzRenk.value.copy(d.gunesRenk).multiplyScalar(gc * (0.16 + 0.3 * (1 - Math.min(1, d.gunes.y * 2.2))) * (1 - evren[3])); } }
    // 6) ekran
    s.tasi.value.copy(q.tasi.value); s.kamYer.value.setFromMatrixPosition(kam.matrixWorld); if (d.jet) s.jetYer.value.copy(d.jet); s.bulanik.value = this.ilk || d.kes ? 0 : Math.min(1.4, (d.bulanik ?? 0) * (1 / 60) / Math.max(d.dt, 0.004)); s.zaman.value = d.zaman; s.parlama.value = 0.05 + 0.05 * evren[3]; this.oncekiVp.copy(this.vp); this.ilk = false;
    s.isiGuc.value = 0; if (d.isi) { const e = [0, 1].map(i => { const v = new THREE.Vector4(d.isi[i].x, d.isi[i].y, d.isi[i].z, 1).applyMatrix4(this.vp); return v.w > 0.3 ? [v.x / v.w * 0.5 + 0.5, v.y / v.w * 0.5 + 0.5] : null; }); if (e[0] && e[1]) { s.isi.value.set(...e[0], ...e[1]); s.isiGuc.value = d.isi[2]; } }
    (s.bulanik.value > 0 && this.hizli(s) ? this.gSonB : this.gSon).ciz(c, null); c.autoClear = eskiAuto; kam.layers.enable(0); kam.layers.enable(1);
  }
}
