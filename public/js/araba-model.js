// Binilen arabalar: Prius (CC0, Open Robotics) ve spor araba (Car Concept, CC BY 4.0, Darmstadt Graphics Group). Dosyaları araclar/araba-hazirla.mjs hazırlar.
// Eksen: ileri -Z, sağ +X, yukarı +Y; başlangıç yerde, iki dingilin ortasında. Tekerlekler: ön sol, ön sağ, arka sol, arka sağ.
// Dosyalar ilk istekte yüklenir ve bir kez çözülür; sonraki arabalar ağı ve dokuyu paylaşır, yalnız malzeme değerleri kendilerinindir.
import * as THREE from 'three'; import { evren, farD } from './atmosfer.js'; import { hizKodu, kare, kartBitsin, nefes, ondenDerle } from './arac.js'; import { isikNoktalari } from './isiklar.js'; import { SOLUK_GLSL } from './insan.js'; import { Sikistirici } from './sikistir.js';

const y3 = (iz, y, dz) => [[-iz[0], y, -dz], [iz[0], y, -dz], [-iz[1], y, dz], [iz[1], y, dz]];
/** en: gövde (aynalar hariç). goz: sürücünün gözü; kaput: kaput kamerası. dir: direksiyonun yeri ve ekseninin sürücüye doğru yatıklığı (rad) */
export const OLCU = {
  prius: { en: 1.824, boy: 4.66, yukseklik: 1.545, dingil: 2.8648, iz: 1.537, yaricap: 0.31265, tekerYerleri: y3([0.7685, 0.7685], 0.31265, 1.4324), goz: [-0.36, 1.2, 0], kaput: [0, 1.17, -1.22], dir: [-0.3604, 0.9746, -0.6412, 0.26] },
  spor: { en: 2.06, boy: 4.36, yukseklik: 1.15, dingil: 2.7988, iz: 1.805, yaricap: 0.3843, tekerYerleri: y3([0.9007, 0.9044], 0.3843, 1.3994), goz: [0, 0.97, -0.27], kaput: [0, 1.03, -1.5], dir: [-0.0014, 0.6417, -0.8438, 0.3784] }
};
/** Spor arabanın park ettiği yerler. bas: baktığı yön (rad, 0 kuzey, saat yönünde) */
export const SPOR_YERLER = [
  { ad: 'Mevlana Meydanı', x: 504, z: 230, bas: 1.149 }, { ad: 'Karatay Belediyesi', x: 381, z: 649, bas: -2.012 }, { ad: 'Alaaddin Tepesi', x: -452, z: -331, bas: 0.101 },
  { ad: 'Stadyum', x: -1096.4, z: -8227.43, bas: -1.569 }, { ad: 'Otogar', x: 985.2, z: -8655.3, bas: 1.601 }, { ad: 'M1 AVM', x: -206.7, z: -8665.7, bas: -0.015 }
];

// ---------------------------------------------------------------- lamba yerleri (parıltı noktaları): x sağdaki lamba, soldaki onun eşi. far, stop, geri, ön sinyal, arka sinyal
const LAMBA = { prius: { far: [0.6, 0.735, -2.1], stop: [0.82, 0.97, 2.27], geri: [0.84, 0.8, 2.31], sinyal: [[0.74, 0.82, -1.86], [0.86, 0.88, 2.29]] }, spor: { far: [0.58, 0.66, -2.16], stop: [0.44, 0.955, 1.74], geri: [0.3, 0.945, 1.74], sinyal: [[0.7, 0.665, -2.06], [0.73, 0.98, 1.53]] } };
// kabinin iç yüzü: yan cam x, bel çizgisi y, tavan y, ön cam z (alt, üst), tavanın sonu z, orta direk z. Güneş içeri yalnız camlardan girer
const KABIN = { prius: [0.7, 0.97, 1.44, -1.02, -0.3, 0.95, 0.2], spor: [0.68, 0.84, 1.07, -1.45, -0.32, 0.5, 9] };
const UZ_ORTA = 9, UZ_KALABALIK = 8, UZ_KABIN = 30, UZ_SADE = 60, GOLGE_MENZIL = 260, FAR_SAY = farD.length / 8;

// ---------------------------------------------------------------- malzeme
const KOSE_BAS = /* glsl */`
  varying vec3 vAy; uniform vec3 kay;
  #ifdef RENKLI
    attribute vec4 _renk, _ozel; varying vec4 vRk; varying vec4 vOz;
  #endif
  #ifdef KABIN
    varying vec3 vGl; uniform float evren[8];
  #endif`;
const KOSE = /* glsl */`
  vAy = position + kay;
  #ifdef RENKLI
    vRk = _renk; vOz = _ozel;
  #endif
  #ifdef KABIN
    vGl = vec3( evren[0], evren[1], evren[2] ) * mat3( modelMatrix );
  #endif`;
const PIKSEL = /* glsl */`
  varying vec3 vAy; uniform vec3 r1, r2; uniform vec4 lamba, ek; uniform float kabin[7];   // lamba: far, fren, geri, sinyal (-1 sol, 1 sağ, 2 iki yan). ek: hız kodu, soluk, cam koyuluğu, içeriden bakış
  #ifdef RENKLI
    varying vec4 vRk; varying vec4 vOz;
  #endif
  #ifdef DIKIS
    uniform sampler2D dikis;
  #endif
  // yansımada ufuk: 26 m ötedeki bina ve ağaç dizisi. y: yansıyan yön, d: noktanın dünyadaki yeri. yay: pürüzlü katın yayvanlığı. Döner: cilanın çarpanı, yum: altındaki katın çarpanı
  vec3 ufuk( vec3 y, vec3 d, float yay, out vec3 yum ) {
    vec2 v = ( d.xz + normalize( y.xz + 1e-5 ) * 26.0 ) / 7.0, k = floor( v ); float w = smoothstep( 0.25, 1.2, fwidth( v.x ) + fwidth( v.y ) ), a = fract( sin( dot( k, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ), e = mix( 0.05 + 0.13 * a, 0.11, w ), t = y.y / max( length( y.xz ), 1e-3 ), s = max( fwidth( t ) * 1.2, 0.012 + 0.05 * w ), g = s + yay;
    vec3 bina = mix( vec3( 0.62, 0.57, 0.5 ), vec3( 0.42, 0.45, 0.37 ), step( 0.6, fract( a * 13.0 ) ) ) * mix( 0.75 + 0.4 * fract( a * 7.0 ), 0.95, w ); yum = mix( vec3( 0.32, 0.36, 0.42 ), mix( bina, vec3( 1.0 ), smoothstep( e - g, e + g, t ) ), smoothstep( -0.05 - g, 0.01 + g, t ) ); return mix( vec3( 0.32, 0.36, 0.42 ), mix( bina, vec3( 1.0 ), smoothstep( e - s, e + s, t ) ), smoothstep( -0.05 - s, 0.01 + s, t ) );
  }
  float sinyalYak( float x ) { return lamba.w != 0.0 && ( lamba.w > 1.5 || lamba.w * x > 0.0 ) ? step( fract( evren[6] * 1.45 ), 0.52 ) : 0.0; }
  #ifdef KABIN
    varying vec3 vGl;
    float iceride( vec3 p ) { return KABIN > 1 ? 1.0 : ( 1.0 - smoothstep( kabin[0] - 0.05, kabin[0] - 0.01, abs( p.x ) ) ) * ( 1.0 - smoothstep( kabin[2] - 0.05, kabin[2] - 0.02, p.y ) ) * smoothstep( kabin[3], kabin[3] + 0.1, p.z ) * ( 1.0 - smoothstep( 1.0, 1.1, p.z ) ); }
    // noktadan güneşe giden ışın kabinden cam yerine tavandan ya da kapıdan çıkıyorsa güneş gelmez
    float camGunes( vec3 p ) {
      vec3 g = normalize( vGl ); if ( g.y < 0.01 ) return 0.0; float tx = ( ( g.x < 0.0 ? -kabin[0] : kabin[0] ) - p.x ) / ( abs( g.x ) < 1e-3 ? 1e-3 : g.x ), ty = ( kabin[2] - p.y ) / g.y, tz = g.z < -1e-3 ? ( kabin[3] - p.z ) / g.z : 99.0; tx = max( tx, 0.0 ); ty = max( ty, 0.0 );
      if ( ty < min( tx, tz ) ) { float z = p.z + g.z * ty; return max( 1.0 - smoothstep( kabin[4] - 0.03, kabin[4] + 0.01, z ), smoothstep( kabin[5], kabin[5] + 0.04, z ) ) * 0.7; }
      if ( tz < tx ) return smoothstep( kabin[1], kabin[1] + 0.03, p.y + g.y * tz ) * 0.7;
      float z = p.z + g.z * tx; return smoothstep( kabin[1], kabin[1] + 0.02, p.y + g.y * tx ) * smoothstep( 0.05, 0.08, abs( z - kabin[6] ) ) * 0.55;
    }
  #endif`;
const STOP = 'vec3( 1.0, 0.03, 0.015 ) * max( lamba.x * mix( 0.5, 1.4, gece ), lamba.y * mix( 1.8, 3.8, gece ) )', FAR = 'vec3( 1.0, 0.95, 0.86 ) * mix( 0.05, mix( 2.2, 6.0, gece ), lamba.x )', SINYAL = 'vec3( 1.0, 0.36, 0.02 ) * mix( 2.2, 4.0, gece )';
const BOYAMA = {
  // Prius gövdesi: dokunun saydamlık kanalı boyanın yumuşatılmış maskesidir, burada eşiklenir (kenar yakından da düzgün); boya dışında kalan yer kendi rengindedir. dikis: kapı ve kaput aralıkları, gövdenin kendi gölgesi. Lambalar dokudaki yerlerinden bulunur
  govde: /* glsl */`
    vec4 T = texture2D( map, vMapUv ); vec2 dk = texture2D( dikis, vMapUv ).rg; float mw = max( fwidth( T.a ) * 0.8, 0.02 ), m = smoothstep( 0.5 - mw, 0.5 + mw, T.a ), l = dot( T.rgb, vec3( 0.3, 0.59, 0.11 ) ); vec2 p = vMapUv * 1024.0; c = mix( T.rgb * mix( 1.0, 0.12, smoothstep( 0.2, 0.42, T.a ) ), r1 * mix( 0.12, 1.0, dk.r ) * mix( 0.6, 1.0, dk.g ), m ); kat = m * mix( 0.1, 1.0, dk.r ); puruz = mix( 0.62, 0.36, m ); metal = 0.3 * m;
    if ( abs( p.x - 727.0 ) < 26.0 && abs( p.y - 299.0 ) < 13.0 && m < 0.5 ) { c = vec3( 0.62 ); metal = 1.0; puruz = 0.05; }   // yan aynanın camı
    float on = step( abs( p.x - 320.5 ), 46.0 ) * step( abs( p.y - 876.0 ), 60.0 ) * step( vAy.z, -1.2 ) * ( 1.0 - m ), ar = max( step( abs( p.x - 184.0 ), 56.0 ) * step( abs( p.y - 68.0 ), 54.0 ), step( abs( p.x - 677.0 ), 30.0 ) * step( abs( p.y - 979.0 ), 46.0 ) ) * step( 1.3, vAy.z ) * ( 1.0 - m );
    float dm = smoothstep( 0.9, 0.97, vAy.y ) * ( 1.0 - m ) * step( on + ar, 0.5 ) * step( metal, 0.9 ); c *= mix( 1.0, 0.22, dm ); puruz = mix( puruz, 0.16, dm ); kat = max( kat, dm );   // cam direkleri ve arka bant parlak siyahtır
    if ( on + ar > 0.0 ) { puruz = 0.16; kat = 1.0; float s = sinyalYak( vAy.x ); if ( on > 0.0 ) { float tu = smoothstep( 0.1, 0.3, T.r - T.b * 1.4 ), mr = smoothstep( 9.0, 5.0, distance( p, vec2( 313.5, 897.5 ) ) ); isima = ${FAR} * ( mr * 1.3 + smoothstep( 0.18, 0.75, l ) * ( 1.0 - tu ) * 0.35 ) + ${SINYAL} * tu * s; } else { float k = smoothstep( 0.06, 0.25, T.r - T.g * 1.3 ), b = smoothstep( 0.12, 0.4, l ) * ( 1.0 - k ); isima = ${STOP} * k * ( 0.35 + T.r * 1.3 ) + b * ( vAy.y < 0.86 ? vec3( 1.0, 0.96, 0.9 ) * lamba.z * mix( 1.6, 2.6, gece ) : ${SINYAL} * s ); } }
    c *= mix( 0.62, 1.0, smoothstep( 0.12, 0.55, vAy.y ) );`,
  // Prius tekerleği: jant ve yanak dokuda (383,6; 124,5) çevresindedir, kalanı sırt. Deliklerin içi koyulaşır
  teker: /* glsl */`
    vec4 T = texture2D( map, vMapUv ); float d = distance( vMapUv * 512.0, vec2( 383.6, 124.5 ) ), j = step( d, 98.5 ), l = smoothstep( 0.06, 0.3, T.g ) * j, der = mix( 1.0, smoothstep( 0.035, 0.1, -vAy.x ), j ); c = T.rgb * mix( 0.5, mix( 0.8, 0.95, l ), j ) * mix( 0.3, 1.0, der ); puruz = mix( 0.84, mix( 0.32, 0.27, l ), j ); metal = 0.7 * l * der; `,
  ic: 'c = texture2D( map, vMapUv ).rgb * 0.8; puruz = 0.62; vec2 p = vMapUv * 1024.0; if ( p.x < 40.0 && abs( p.y - 127.5 ) < 16.0 ) isima = c * mix( 0.4, 1.6, gece );',   // orta ekran kendi ışığını verir
  renk: /* glsl */`
    float kn = floor( vOz.z * 2.0 + 0.5 ), lm = vOz.w; c = kn < 0.5 ? vRk.rgb * vRk.rgb : kn < 1.5 ? r1 : r2;
    #if defined( KABIN )
      c = max( c, vec3( 0.021, 0.0205, 0.02 ) * iceride( vAy ) );   // siyah döşeme de ışık alır
    #endif
    #if defined( KABIN )
      isima += c * vec3( 0.75, 0.88, 1.0 ) * gece * 0.55 * iceride( vAy );   // gösterge ışığı
    #endif
    puruz = vOz.x; metal = kn < 0.5 ? vOz.y : kn < 1.5 ? 0.7 : 0.8; kat = step( 0.5, kn ); if ( kn > 0.5 ) c *= mix( 0.62, 1.0, smoothstep( 0.12, 0.5, vAy.y ) );
    if ( lm > 0.1 ) { isima = lm < 0.3 ? ${FAR} : lm < 0.5 ? ${STOP} + vec3( 1.0, 0.96, 0.9 ) * lamba.z * mix( 1.6, 2.6, gece ) * step( abs( vAy.x ), 0.36 ) : ${SINYAL} * sinyalYak( vAy.x ); }`,
  gosterge: 'c = vec3( 0.006 ); puruz = 0.18; isima = texture2D( map, vMapUv ).rgb * mix( 1.5, 0.8, gece );',
  lastik: 'c = vec3( 0.012 ); puruz = 0.8;',
  cam: /* glsl */`
    vec3 yN = normalize( cross( dFdx( vAy ), dFdy( vAy ) ) ); c = vec3( 0.004, 0.005, 0.006 ); puruz = 0.03; float onCam = smoothstep( 0.25, 0.45, abs( yN.y ) ) * step( vAy.z, -0.1 ); diffuseColor.a = mix( ek.z * mix( 1.0, 0.66, onCam ), 0.07, ek.w );`
};
/** ad: BOYAMA anahtarı. secenek: { fiziksel, kabin (1: yalnız kabinin içi, 2: hep içeride), u (arabanın değerleri), ...malzeme alanları } */
function malzeme(ad, tur, u, { fiziksel = false, kabin = 0, isim = ad, kay = null, dikis = null, ...x } = {}) {
  const m = new (fiziksel ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(x); m.name = 'araba-' + isim; m.defines = { ...m.defines, ...(ad === 'renk' ? { RENKLI: '' } : {}), ...(kabin ? { KABIN: kabin } : {}), ...(dikis ? { DIKIS: '' } : {}), ...(/^(orta|sade)$/.test(isim) ? { GOLGE_TEK: '' } : {}) }; m.customProgramCacheKey = () => 'araba-' + ad + kabin + fiziksel + !!x.transparent; const saydam = !!x.transparent, ortak = { ...u, kabin: { value: KABIN[tur] }, kay: { value: new THREE.Vector3(...(kay || [0, 0, 0])) }, ...(dikis ? { dikis: { value: dikis } } : {}) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ortak); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + KOSE_BAS).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + KOSE);
    let f = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', '#include <clipping_planes_pars_fragment>\n' + PIKSEL).replace('#include <map_fragment>', '').replace('#include <color_fragment>', `float oSoluk = ek.y; ${SOLUK_GLSL} float puruz = 0.5, metal = 0.0, kat = 0.0, gece = evren[3]; vec3 c = vec3( 0.0 ), isima = vec3( 0.0 ); { ${BOYAMA[ad]} } isima += c * ( 1.0 - metal ) * vec3( 1.0, 0.74, 0.46 ) * gece * ${kabin > 1 ? '0.13' : '( 0.08 + 0.05 * normalize( ( vec4( vNormal, 0.0 ) * viewMatrix ).xyz ).y )'}; diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = puruz;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += isima;');
    if (fiziksel) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat *= kat;');
    if (kabin) f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometryPosition', 'directLight.color *= mix( 1.0, camGunes( vAy ), iceride( vAy ) );\n RE_Direct( directLight, geometryPosition'));
    // yere bakan yansıma koyu asfalttır, ufukta binalar görünür; kabinin içi gökyüzünün yalnız bir bölümünü görür
    f = f.replace('#include <aomap_fragment>', `#include <aomap_fragment>\n ${ad === 'lastik' ? '' : kabin > 1 ? 'if ( ek.w > 0.5 )' : ''} ${ad === 'lastik' ? '' : `{ vec3 yr = inverseTransformDirection( reflect( -normalize( vViewPosition ), nonPerturbedNormal ), viewMatrix ), yd = cameraPosition - ( vec4( vViewPosition, 0.0 ) * viewMatrix ).xyz, yum, net = ufuk( yr, yd, roughnessFactor * roughnessFactor * 1.3, yum ); reflectedLight.indirectSpecular *= yum;\n #ifdef USE_CLEARCOAT\n clearcoatSpecularIndirect *= net;\n #endif\n }`}\n { ${kabin ? `float ici = iceride( vAy ); reflectedLight.indirectDiffuse *= mix( 1.0, ${ad === 'ic' ? 1.15 : 3.4}, ici ); reflectedLight.indirectSpecular *= mix( 1.0, 0.3, ici );` : ''} ${ad === 'teker' || ad === 'lastik' ? 'reflectedLight.indirectDiffuse *= 0.7;' : ''} }`);
    // koyu camın ardındaki döşemenin ve mat lastiğin parlak yansıması seçilmez: dışarıdan bakarken hesaplanmaz
    if (kabin > 1 || ad === 'lastik') f = f.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', kabin > 1 ? 'vec3 iblRadiance = vec3( 0.0 ); if ( ek.w > 0.5 ) iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );' : 'vec3 iblRadiance = vec3( 0.0 );'));
    if (saydam) f = f.replace('#include <opaque_fragment>', 'outgoingLight *= mix( 1.0, 0.35, ek.w );\n#include <opaque_fragment>'); else f = f.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if ( ek.x > 1.5 ) gl_FragColor.a = floor( ek.x + 0.5 );');   // hareketli araba kendi hızını yazar (goruntu.js birikimi okur)
    s.fragmentShader = f;
  }; return m;
}

// ---------------------------------------------------------------- dosyalar: her tür bir kez
const SOZ = {};
/** Oyunun doku sıkıştırıcısı bir dokuyu tek seferde işler; 2048'lik dokuda oyun yarım saniye durur. Burada aynı iş karelere bölünür ve sonuç işlemciye hiç inmez: kartın belleğinde dokuya aktarılır. Okumak, karttaki bütün sıranın bitmesini bekletip oyunu 0,2-0,7 saniye durduruyordu */
class YavasSikistirici extends Sikistirici {
  async hazirla(en) { if (!this.acik) return; const b = en / 4; this.h = new THREE.WebGLRenderTarget(b + b / 2, b + 14, { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedIntType, internalFormat: 'RGBA32UI', depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); await this._hedefte(() => this.cizer.compileAsync(this.s, this.k)); await kartBitsin(this.cizer); this.h.scissorTest = true; this.h.scissor.set(0, 0, 1, 1); this._hedefte(() => this.cizer.render(this.s, this.k)); }   // ilk çizim kartı bekletir: doku yüklenmeden, tek noktaya yapılır
  _hedefte(f) { const c = this.cizer, eski = c.getRenderTarget(), oto = c.autoClear, g = c.shadowMap.autoUpdate; c.autoClear = false; c.shadowMap.autoUpdate = false; c.setRenderTarget(this.h); try { return f(); } finally { c.setRenderTarget(eski); c.autoClear = oto; c.shadowMap.autoUpdate = g; } }
  /** Resmi karta 128 satırlık şeritlerle verir: 2048'lik doku tek seferde oyunu 0,3 saniyeye kadar durduruyordu; 256 satır da kart geride kalmışken aktarım belleğini doldurup bekletiyordu */
  async _ver(t, W, H) {
    const c = this.cizer, r = t.image; if (H < 512 || typeof ImageBitmap === 'undefined' || !(r instanceof ImageBitmap) || t.flipY) { c.initTexture(t); return kare(); }
    t.source.dataReady = false; c.initTexture(t); t.source.dataReady = true; t.mipmapsAutoUpdate = false; const yer = new THREE.Vector2(), gl = c.getContext(); for (const k of ['UNPACK_ROW_LENGTH', 'UNPACK_IMAGE_HEIGHT', 'UNPACK_SKIP_PIXELS', 'UNPACK_SKIP_ROWS', 'UNPACK_SKIP_IMAGES']) c.state.pixelStorei(gl[k], 0);   // three bunları ilk kopyada karta sorar ve sıranın bitmesini bekler; baştan yazılırsa sormaz
    for (let y = 0; y < H; y += 128) { const q = Math.min(128, H - y), b = await createImageBitmap(r, 0, y, W, q, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), s = new THREE.Texture(b); s.flipY = false; if (y + q >= H) t.mipmapsAutoUpdate = true; c.copyTextureToTexture(s, t, null, yer.set(0, y)); b.close(); await kare(); }
  }
  async yavas(t) {
    const W = t.image?.width || 0, H = t.image?.height || 0, c = this.cizer, u = this.u; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; await this._ver(t, W, H); if (!this.acik || W % 4 || H % 4 || Math.min(W, H) < 128) return t;
    const bw = W / 4, N = Math.floor(Math.log2(Math.max(W, H))) + 1, h = this.h, rw = bw + Math.ceil(bw / 2), rh = H / 4 + 14, yer = []; let y = 0; h.scissorTest = true;
    for (let i = 0; i < N; i++) { const w = Math.max(1, W >> i), q = Math.max(1, H >> i), kw = Math.ceil(w / 4), kh = Math.ceil(q / 4), x = i ? bw : 0, yy = i ? y : 0; if (i) y += kh; yer.push([x, yy, kw, kh, w, q]); for (let a = 0; a < kh; a += 128) { u.kaynak.value = t; u.tur.value = t.colorSpace === THREE.SRGBColorSpace ? 1 : 0; u.lod.value = i; u.boy.value.set(w, q); u.kose.value.set(x, yy); h.viewport.set(x, yy, kw, kh); h.scissor.set(x, yy + a, kw, Math.min(128, kh - a)); this._hedefte(() => c.render(this.s, this.k)); if (kw * kh > 9000) await kare(); } }
    u.kaynak.value = null; return this._aktar(t, yer, W, H);
  }
  /** Sıkışmış blokları kart içinde yeni dokuya taşır: her parça kendi tamponuna yazılır, kart bitirince oradan dokuya gider */
  async _aktar(t, yer, W, H) {
    const c = this.cizer, gl = c.getContext(), ek = c.extensions.get('EXT_texture_compression_bptc'), bicim = t.colorSpace === THREE.SRGBColorSpace ? ek.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : ek.COMPRESSED_RGBA_BPTC_UNORM_EXT, P = [];
    try {
      this._hedefte(() => { yer.forEach(([x, yy, kw, kh, w, q], kat) => { for (let a = 0; a < kh; a += 128) { const n = Math.min(128, kh - a), b = gl.createBuffer(); P.push({ b, kat, y: a * 4, w, h: Math.min(n * 4, q - a * 4), boy: kw * n * 16 }); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, kw * n * 16, gl.STREAM_COPY); gl.readPixels(x, yy + a, kw, n, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); } }); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); });
      await kartBitsin(c);
      const n = new THREE.CompressedTexture(yer.map(q => ({ data: null, width: q[4], height: q[5] })), W, H, THREE.RGBA_BPTC_Format, THREE.UnsignedByteType, t.mapping, t.wrapS, t.wrapT, THREE.LinearFilter, THREE.LinearMipmapLinearFilter, Math.max(t.anisotropy, 4), t.colorSpace);
      n.repeat.copy(t.repeat); n.offset.copy(t.offset); n.center.copy(t.center); n.rotation = t.rotation; n.channel = t.channel; n.name = t.name; n.userData = { ...t.userData, hedef: undefined }; n.source.dataReady = false; n.needsUpdate = true; c.initTexture(n); n.source.dataReady = true;   // yalnız yer ayrılır, içi aşağıda dolar
      const no = c.properties.get(n).__webglTexture; for (const p of P) { c.state.bindTexture(gl.TEXTURE_2D, no); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, p.b); gl.compressedTexSubImage2D(gl.TEXTURE_2D, p.kat, 0, p.y, p.w, p.h, bicim, p.boy, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); c.state.unbindTexture(); if (p.boy > 150000) { await kare(); if (gl.isContextLost()) throw new Error('ekran kartı bağlantısı koptu'); } }
      this.kazanc += W * H * 4; this.depo.set(t, n); return n;
    } finally { for (const p of P) gl.deleteBuffer(p.b); }
  }
}
/** Dosyayı yükler, dokuları ve ağları ekran kartına teker teker verir: hiçbir kare uzun sürmez. Döner: { geo, doku } */
function kaynak(tur, o) { return SOZ[tur] ||= yukle(tur, o).catch(h => { SOZ[tur] = null; throw h; }); }
async function yukle(tur, { isle, cizer }) {
  const sik = cizer?.compileAsync ? new YavasSikistirici(cizer) : null, sikHazir = sik?.hazirla(2048);
  const { GLTFLoader } = await import('../vendor/three/addons/loaders/GLTFLoader.js'), g = await new GLTFLoader().loadAsync(new URL(`../model/${tur}/${tur}.glb`, import.meta.url).href), geo = {}, doku = {}, ham = {}; await nefes();
  g.scene.traverse(o => { if (!o.isMesh) return; geo[o.name] = o.geometry; const m = o.material, a = m.name; for (const [k, ek] of [['map', ''], ['normalMap', '-kabartma'], ['aoMap', '-kararma'], ['emissiveMap', m.map ? '-dikis' : '']]) if (m[k]) ham[a + ek] ||= m[k]; if (m.map && m.emissiveMap) m.emissiveMap.colorSpace = THREE.NoColorSpace; });
  const gecen = new Map(); for (const [ad, t] of Object.entries(ham)) { const asil = t.source; if (!gecen.has(asil)) { const m = new THREE.MeshBasicMaterial({ map: t }); m.name = 'araba-' + tur + '-' + ad; t.anisotropy = 8; if (sik) { await sikHazir; let n = t; try { n = await sik.yavas(t); } catch (h) { console.warn('araba dokusu:', h); } if (n !== t) { t.dispose(); t.image?.close?.(); m.map = n; } } else isle?.(new THREE.Mesh(new THREE.BufferGeometry(), m)); gecen.set(asil, m.map); m.dispose(); await nefes(); } doku[ad] = gecen.get(asil); }
  if (sik) { const rt = new THREE.WebGLRenderTarget(1, 1), s = new THREE.Scene(), k = new THREE.OrthographicCamera(), m = new THREE.MeshBasicMaterial({ colorWrite: false }), a = new THREE.Mesh(undefined, m); a.frustumCulled = false; s.add(a); await ondenDerle(a, { cizer, kam: k, sahne: s }, rt); for (const q of Object.values(geo)) { a.geometry = q; const eski = cizer.getRenderTarget(), oto = cizer.shadowMap.autoUpdate; cizer.shadowMap.autoUpdate = false; cizer.setRenderTarget(rt); cizer.render(s, k); cizer.setRenderTarget(eski); cizer.shadowMap.autoUpdate = oto; await kare(); } rt.dispose(); m.dispose(); sik.bitir(); }
  for (const q of Object.values(geo)) q.computeBoundingSphere(); return { geo, doku };
}

// ---------------------------------------------------------------- yola düşen far ışığı: atmosfer.js içindeki farD'ye yazılır, bütün yüzeyler oradan aydınlanır
const FARLI = new Array(FAR_SAY).fill(null), FY = new THREE.Vector3();
/** Işığı yanan arabalardan kameraya en yakın olanlar yer alır; binilen araba hep öndedir */
function farYer(a) { let k = FARLI.indexOf(a); if (k >= 0) return k; const uz = a.kendi ? -1 : a.uzak; let en = uz + 4; FARLI.forEach((b, i) => { const u = b ? b.kendi ? -1 : b.uzak : 1e9; if (u > en) { en = u; k = i; } }); if (k < 0) return -1; if (FARLI[k]) farD[k * 8 + 3] = 0; FARLI[k] = a; return k; }
function farBirak(a) { const k = FARLI.indexOf(a); if (k >= 0) { FARLI[k] = null; farD[k * 8 + 3] = 0; } }

// ---------------------------------------------------------------- araba
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), BIR = new THREE.Vector3(1, 1, 1), DON = new THREE.Matrix4().makeRotationY(Math.PI), BALATA = [new THREE.Matrix4(), new THREE.Matrix4().makeRotationY(Math.PI).multiply(new THREE.Matrix4().makeRotationX(Math.PI))], ONCE = new THREE.Vector3();
/** Araba zeminden ve binalardan önce, dışı da içinden önce çizilir: arkada kalan yerin rengi boşuna hesaplanmaz */
const sira = (ad, m) => m.transparent ? 0 : /^(ic|dir|deri|gosterge|orta_ic)/.test(ad) ? -1 : /^duz/.test(ad) ? -2 : -3;
class Grup extends THREE.Group {
  updateMatrixWorld(z) { super.updateMatrixWorld(z); this.userData.araba?.yerles(); }
}
class Model {
  constructor(tur, K) {
    this.tur = tur; const o = OLCU[tur], g = this.grup = new Grup(); g.name = 'araba-' + tur; g.userData.araba = this; this.uzak = 1e9; this.kendi = false; this.yak = false; this.far = this.fren = this.geri = false; this.sinyal = 0; this.zaman = -1; this.once = new THREE.Vector3(1e9, 0, 0);
    const u = this.u = { r1: { value: new THREE.Vector3(0.5, 0.5, 0.5) }, r2: { value: new THREE.Vector3(0.02, 0.02, 0.022) }, lamba: { value: new THREE.Vector4(0, 0, 0, 0) }, ek: { value: new THREE.Vector4(0, 1, tur === 'spor' ? 0.86 : 0.8, 0) } }; this.mal = [];
    const mal = (ad, x) => { const m = malzeme(ad, tur, u, x); this.mal.push(m); return m; }, ag = (ad, m, ust, isim = ad) => { const q = new THREE.Mesh(K.geo[ad], m); q.name = isim; q.renderOrder = sira(ad, m); q.receiveShadow = !m.transparent; q.matrixAutoUpdate = false; ust.add(q); return q; };
    this.tekerler = o.tekerYerleri.map((p, i) => { const t = new THREE.Object3D(); t.name = 'teker-' + i; t.rotation.order = 'YXZ'; t.position.set(...p); g.add(t); return t; }); this.tk = new Float32Array(16).fill(1e9);
    const ornek = () => { const a = new THREE.InstancedBufferAttribute(new Float32Array(64), 16); a.setUsage(THREE.DynamicDrawUsage); return a; }; this.don = ornek(); this.sabit = ornek(); const kure = new THREE.Sphere(new THREE.Vector3(0, 0.4, 0), 2.2), dort = (ad, m, ust, d = this.don) => { const q = new THREE.InstancedMesh(K.geo[ad], m, 4); q.name = ad; q.renderOrder = sira(ad, m); q.instanceMatrix = d; q.boundingSphere = kure; q.receiveShadow = true; q.matrixAutoUpdate = false; ust.add(q); return q; };
    const L = this.lod = new THREE.LOD(); L.name = 'araba-duzey'; L.matrixAutoUpdate = false; g.add(L); const duzey = (u2) => { const d = new THREE.Group(); d.matrixAutoUpdate = false; L.addLevel(d, u2, 0.06); return d; }; const eskiD = L.update; L.update = k => { eskiD.call(L, k); this._bak(k); };
    const cam = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, dirAci = o.dir[3], dirKok = u2 => { const k = new THREE.Object3D(); k.position.set(o.dir[0], o.dir[1], o.dir[2]); k.rotation.x = -dirAci; k.updateMatrix(); k.matrixAutoUpdate = false; u2.add(k); return k; };
    this.direksiyon = new THREE.Object3D(); this.direksiyon.name = 'direksiyon';
    if (tur === 'prius') {
      const D = K.doku, B = mal('govde', { fiziksel: true, map: D.govde, dikis: D['govde-dikis'], specularIntensity: 0.55, clearcoat: 1, clearcoatRoughness: 0.03 }), T = mal('teker', { map: D.teker }); this.govde = ag('govde', B, g); this.govde.castShadow = true; dort('teker', T, g);
      const a = duzey(0), b = duzey(UZ_SADE); this.ici = [ag('ic', mal('ic', { map: D.ic, kabin: 2 }), a)]; dirKok(a).add(this.direksiyon); ag('dir', mal('ic', { map: D.ic, kabin: 2, isim: 'dir', kay: o.dir.slice(0, 3) }), this.direksiyon); this.camM = mal('cam', cam); this.camlar = ag('cam', this.camM, a); const ku = mal('cam', { isim: 'uzak-cam' }); const uc = ag('cam', ku, b, 'uzak-cam'); this.camlar.castShadow = uc.castShadow = true; this.golgeler = [this.govde, this.camlar, uc];
    } else {
      const D = K.doku, ao = D['duz-kararma']; ao.channel = 1; const B = mal('renk', { isim: 'boya', fiziksel: true, specularIntensity: 0.6, clearcoat: 1, clearcoatRoughness: 0.03, normalMap: D['boya-kabartma'], normalScale: new THREE.Vector2(0.16, 0.16) }), Z = mal('renk', { isim: 'duz', kabin: 1, aoMap: ao, aoMapIntensity: 0.8 }), R = mal('renk', { isim: 'deri', kabin: 2, aoMap: ao, aoMapIntensity: 0.8, normalMap: D['deri-kabartma'], normalScale: new THREE.Vector2(0.5, 0.5) }), J = mal('renk', { isim: 'jant', aoMap: ao, aoMapIntensity: 0.8 }), S = mal('renk', { isim: 'sade' }), I = mal('renk', { isim: 'isik' });
      const a = duzey(0), b = duzey(UZ_ORTA), c = duzey(UZ_SADE); for (const [n, m] of [['boya', B], ['duz', Z], ['deri', R], ['gosterge', mal('gosterge', { map: D.gosterge })], ['isik', I]]) ag(n, m, a); this.camM = mal('cam', cam); this.camlar = ag('cam', this.camM, a); dirKok(a).add(this.direksiyon); const kay = o.dir.slice(0, 3); ag('dir_duz', mal('renk', { isim: 'dir-duz', kabin: 2, aoMap: ao, aoMapIntensity: 0.8, kay }), this.direksiyon); ag('dir_deri', mal('renk', { isim: 'dir-deri', kabin: 2, aoMap: ao, aoMapIntensity: 0.8, normalMap: D['deri-kabartma'], kay }), this.direksiyon);
      dort('teker_duz', J, a); dort('teker_yanak', mal('lastik', { isim: 'yanak', normalMap: D['yanak-kabartma'] }), a); dort('teker_dis', mal('lastik', { isim: 'dis', normalMap: D['dis-kabartma'] }), a); dort('balata', J, a, this.sabit);
      ag('orta_boya', mal('renk', { isim: 'orta', fiziksel: true, specularIntensity: 0.6, clearcoat: 1, clearcoatRoughness: 0.03 }), b); ag('orta_ic', S, b); ag('isik', I, b); ag('orta_cam', this.camM, b); dort('orta_teker', S, b); const s = this.sade = ag('sade', S, g); s.castShadow = true; void c; s.onBeforeRender = () => { s.geometry.drawRange.count = L._currentLevel === 2 ? Infinity : 0; }; s.onAfterRender = () => { s.geometry.drawRange.count = Infinity; }; this.golgeler = [s];
    }
    // gölge: yalnız en yakın haritaya düşer (geniş haritalar seyrek yenilenir); binilen arabanın gölgesini JetGolge verir. İki yüzü de çizilir: modellerin tabanı açıktır, yalnız arka yüzle gölge arabadan kopuk kalır
    for (const q of this.golgeler) { q.material.shadowSide = THREE.DoubleSide; q.onBeforeShadow = (_c, _o, _k, gk) => { q.geometry.drawRange.count = this.kendi || gk.right > GOLGE_MENZIL ? 0 : Infinity; }; q.onAfterShadow = () => { q.geometry.drawRange.count = Infinity; }; }
    const Y = LAMBA[tur], d = this.nk = new Float32Array(12 * 8), yaz = (i, p, boy, gun) => { for (const s of [0, 1]) { const k = (i * 2 + s) * 8; d[k] = s ? p[0] : -p[0]; d[k + 1] = p[1]; d[k + 2] = p[2]; d[k + 6] = boy; d[k + 7] = gun; } }; yaz(0, Y.far, 1.15, 0.22); yaz(1, Y.stop, 0.62, 0.35); yaz(2, Y.geri, 0.45, 0.5); yaz(3, Y.sinyal[0], 0.4, 0.6); yaz(4, Y.sinyal[1], 0.4, 0.6);
    const n = this.nokta = isikNoktalari(d, { tazelenir: true }); n.name = 'araba-isik'; n.geometry.setDrawRange(0, 10); n.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 3); n.frustumCulled = true; n.matrixAutoUpdate = false; n.visible = false; g.add(n); n.onBeforeRender = (cz, _s, k) => { const q = n.material.uniforms.olcek, h = (cz.getRenderTarget()?.height || cz.domElement.height) * 0.5 * k.projectionMatrix.elements[5] * Math.min(1, 0.14 + this.uzak / 60);   // yakından lambanın kendisi görünür, parıltı küçülür
       if (q.value !== h) { q.value = h; n.material.uniformsNeedUpdate = true; } };
    this.boya([200, 200, 205], [22, 22, 24]); this.isik({});
  }
  /** r: [r, g, b], 0-255. İkinci renk yalnız spor arabada vardır (kaput ağzı, etek) */
  boya(r1, r2) { const y = (v, r) => v.set((r[0] / 255) ** 2, (r[1] / 255) ** 2, (r[2] / 255) ** 2); if (r1) y(this.u.r1.value, r1); if (r2) y(this.u.r2.value, r2); }
  /** far, fren, geri: açık mı. sinyal: -1 sol, 1 sağ, 2 iki yan, 0 kapalı; yanıp sönmesi kendiliğindendir */
  isik({ far = false, fren = false, geri = false, sinyal = 0 } = {}) { sinyal = +sinyal || 0; if (this.far === !!far && this.fren === !!fren && this.geri === !!geri && this.sinyal === sinyal) return; this.far = !!far; this.fren = !!fren; this.geri = !!geri; this.sinyal = sinyal; this.u.lamba.value.set(far ? 1 : 0, fren ? 1 : 0, geri ? 1 : 0, sinyal); this._nokta(); if (!far) farBirak(this); }
  _nokta() {
    const d = this.nk, yan = this.yak, s = this.sinyal, w = (i, r, g, b, q) => { d[i * 8 + 3] = r * q; d[i * 8 + 4] = g * q; d[i * 8 + 5] = b * q; }; for (const e of [0, 1]) { w(e, 1, 0.94, 0.82, this.far ? 0.75 : 0); w(2 + e, 1, 0.04, 0.02, this.fren ? 1.25 : this.far ? 0.5 : 0); w(4 + e, 1, 0.96, 0.88, this.geri ? 0.6 : 0); const q = yan && (s === 2 || s === (e ? 1 : -1)) ? 0.9 : 0; w(6 + e, 1, 0.42, 0.03, q); w(8 + e, 1, 0.42, 0.03, q); } this.nokta.userData.tampon.needsUpdate = true; this.nokta.visible = this.far || this.fren || this.geri || s !== 0;
  }
  /** Sürücü gözünden bakış: camlar içeriden saydamdır */
  ic(v) { this.u.ek.value.w = v ? 1 : 0; }
  /** 0 görünmez, 1 tam: odada yanıtı gecikenler soluktur */
  soluk(v) { this.u.ek.value.y = v; }
  /** Kalabalıkta en yakın birkaç araba dışındakiler sade görünüme daha erken geçer */
  /** Çevrede üçten çok araba varken: ayrıntı biraz daha erken bırakılır, kabin koyu camın ardında çizilmez */
  kalabalik(v) { this.lod.levels[1].distance = this.tur === 'spor' ? v ? UZ_KALABALIK : UZ_ORTA : v ? UZ_KABIN : UZ_SADE; }
  _bak(k) { ONCE.setFromMatrixPosition(k.matrixWorld); const e = this.grup.matrixWorld.elements; this.uzak = Math.hypot(ONCE.x - e[12], ONCE.y - e[13], ONCE.z - e[14]); }
  /** Dünya yeri belli olunca: tekerlek örnekleri, hız kodu, far ışığı. Kare başına bir kez iş yapar */
  yerles() {
    const T = this.tekerler, k = this.tk; let degis = false; for (let i = 0; i < 4; i++) { const t = T[i], p = t.position, r = t.rotation; if (k[i * 4] === p.y && k[i * 4 + 1] === Math.fround(r.y) && k[i * 4 + 2] === Math.fround(r.x) && k[i * 4 + 3] === 1) continue; degis = true; k[i * 4] = p.y; k[i * 4 + 1] = r.y; k[i * 4 + 2] = r.x; k[i * 4 + 3] = 1; M.copy(t.matrix); if (i & 1) M.multiply(DON); M.toArray(this.don.array, i * 16); M.compose(p, Q.setFromEuler(E.set(0, r.y, 0)), BIR).multiply(BALATA[i & 1]).toArray(this.sabit.array, i * 16); } if (degis) this.don.needsUpdate = this.sabit.needsUpdate = true;
    const g = this.grup, e = g.matrixWorld.elements, dt = evren[6] - this.zaman, x = e[12], z = e[14]; this.kendi = !!g.binek; if (dt !== 0) { this.u.ek.value.x = this.kendi ? 2000 : dt > 0 && dt < 0.25 && Math.abs(x - this.once.x) + Math.abs(z - this.once.z) < 100 * dt ? hizKodu((x - this.once.x) / dt, (z - this.once.z) / dt) : 0; this.zaman = evren[6]; this.once.set(x, 0, z); if (this.sinyal) { const y = (evren[6] * 1.45) % 1 < 0.52; if (y !== this.yak) { this.yak = y; this._nokta(); } } }
    if (!this.far) return; if (!g.visible || !g.parent || this.uzak > 220 || evren[3] < 0.03) { farBirak(this); return; } const s = farYer(this); if (s < 0) return; const o = s * 8, p = LAMBA[this.tur].far; FY.set(0, p[1], p[2]).applyMatrix4(g.matrixWorld); farD[o] = FY.x; farD[o + 1] = FY.y; farD[o + 2] = FY.z; farD[o + 3] = this.u.ek.value.y; farD[o + 4] = -e[8]; farD[o + 5] = -e[9]; farD[o + 6] = -e[10]; farD[o + 7] = p[0];
  }
  temizle() { farBirak(this); this.grup.removeFromParent(); for (const m of this.mal) m.dispose(); this.nokta.geometry.dispose(); this.nokta.material.dispose(); }
}

let derlenen = {};
/** tur: 'prius' | 'spor'. o: { isle(nesne), cizer?, kam?, sahne?, g? } (cizer verilirse gölgelendirici önceden derlenir, ilk görünüşte takılmaz) */
export async function arabaModeli(tur, o = {}) {
  if (!OLCU[tur]) throw new Error('araba türü yok: ' + tur); const K = await kaynak(tur, o), m = new Model(tur, K); await nefes(); o.isle?.(m.grup);
  if (o.cizer?.compileAsync && o.kam && o.sahne) await (derlenen[tur] ||= ondenDerle(m.grup, o).catch(h => { console.warn('araba derleme:', h); }));
  return { grup: m.grup, tekerler: m.tekerler, direksiyon: m.direksiyon, olcu: OLCU[tur], golgeler: m.golgeler, boya: (a, b) => m.boya(a, b), isik: d => m.isik(d), ic: v => m.ic(v), soluk: v => m.soluk(v), temizle: () => m.temizle(), model: m };
}
