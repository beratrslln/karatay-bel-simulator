// İş araçlarının ve sokak eşyalarının ortak yüzeyi: tek gölgelendirici bütün malzemeleri çizer (boya, sac, lastik, bant, lamba…), böylece bir aracın katı yüzeyi tek çizimdir.
// Ayrıntı (kir, akıntı, çizik, pas, kaynak izi, cıvata altı, baklavalı sac, lastik deseni) ağdan değil buradan gelir. Dokular kodla üretilir, hepsi kartta 4,3 MB'tır ve bütün araçlarca paylaşılır.
import * as THREE from 'three'; import { ayrinti } from '../../ortak.js';

/** Oyunun ortamı: gece 0..1, zaman sn. Oyunda evren dizisi verilir (ortamBagla), kendiliğinden okunur */
export const ORTAM = { gece: { value: 0 }, zaman: { value: 0 }, evren: null, retro: { value: new THREE.Vector4(0, 0, 0, 0) } };
export const ortamBagla = evren => { ORTAM.evren = evren; };
export const ortamGuncelle = dt => { const e = ORTAM.evren; if (e) { ORTAM.gece.value = e[3]; ORTAM.zaman.value = e[6]; } else ORTAM.zaman.value += dt; };

// ---------------------------------------------------------------- dokular (doku.js üretir)
import { DAMGA } from './doku.js'; export { DAMGA };
let DOKU = null; const dokuYap = ({ d, w, h, ad, sabit }) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = sabit ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = ad; t.onUpdate = () => { t.onUpdate = null; t.image.data = null; }; return t; };
/** İşçiden gelen ham dokular bir kez karta verilir, bütün araçlar paylaşır. (Karta gidince bellekteki kopya bırakılır) */
export function dokularKur(h) { return DOKU ||= { kir: dokuYap(h.kir), dalga: dokuYap(h.dalga), damga: dokuYap(h.damga) }; }
export const dokuVar = () => !!DOKU;

// ---------------------------------------------------------------- gölgelendirici
const KOSE_BAS = /* glsl */`
  attribute vec4 yuz, mal; attribute vec2 damga; varying vec3 vP, vNb; varying vec4 vYz, vMl; varying vec2 vDm;`;
const KOSE = /* glsl */`
  vP = position; vNb = normal; vYz = yuz * 0.0005; vMl = vec4( mal.xy, mal.z / 255.0, mal.w ); vDm = damga;`;
const TEK_KEMIK = [['#include <skinbase_vertex>', '#ifdef USE_SKINNING\n mat4 boneMatX = getBoneMatrix( skinIndex.x );\n#endif'], ['#include <skinnormal_vertex>', '#ifdef USE_SKINNING\n objectNormal = mat3( boneMatX ) * objectNormal;\n#endif'], ['#include <skinning_vertex>', '#ifdef USE_SKINNING\n transformed = ( boneMatX * vec4( transformed, 1.0 ) ).xyz;\n#endif']];
const ORTAK_GLSL = /* glsl */`
  varying vec3 vP, vNb; varying vec4 vYz, vMl; varying vec2 vDm;
  uniform sampler2D tKir, tDalga, tDamga; uniform float uGece, uZaman, uYuk, uKir, uPas, uTepe, uHiz; uniform vec4 uTepeY[ 4 ]; uniform float uLamba[ 11 ]; uniform vec4 uSerit, uSerit2, uRetro; uniform vec3 uRenk1, uRenk2, uKirRenk;
  // kir ve aşınma bölümünde yumuşak basamağın yerine düz rampa: her pikselde yirmi kez hesaplanır, gözle ayırt edilmez ama beşte bir işlemdir (sınırlar sabit olmalı)
  #define RAMPA( a, b, x ) clamp( ( x ) * ( 1.25 / ( ( b ) - ( a ) ) ) - ( 1.25 * ( a ) / ( ( b ) - ( a ) ) + 0.125 ), 0.0, 1.0 )
  // baklavalı sac: çapraz duran mercimek kabartmalar
  float baklava( vec2 p ) { p /= 0.03; vec2 k = floor( p ), f = fract( p ) - 0.5; float s = mod( k.x + k.y, 2.0 ) * 2.0 - 1.0; f = vec2( f.x + f.y * s, f.y - f.x * s ) * 0.7071; return smoothstep( 1.0, 0.45, length( f * vec2( 1.75, 7.0 ) ) ); }
  // kamyon lastiği: dört çevresel oluk, omuzda enine dişler
  float dis( vec2 p ) { float x = p.y * 5.0, o = abs( fract( x ) - 0.5 ), g = smoothstep( 0.4, 0.44, o ); float k = floor( x ), y = p.x * 26.0 + ( k - 2.0 ) * 0.35 + sin( x * 6.2832 ) * 0.12, om = step( 1.5, abs( x - 2.5 ) ); float e = smoothstep( om > 0.5 ? 0.36 : 0.45, om > 0.5 ? 0.42 : 0.485, abs( fract( y * ( om > 0.5 ? 0.6 : 1.0 ) ) - 0.5 ) ); return 1.0 - max( g, e ); }`;
/** Araçta boya düzeni: turuncu kuşak, altında ince çizgi. uSerit: (alt y, üst y, arka yükselme, yükselmenin başladığı z) uSerit2: (ince çizgi altı, üstü, ucun z'si, eğim) */
const BOYA_GLSL = /* glsl */`
  float gYp;   // düşey adımın piksel boyu. Türev dalların dışında alınır: dalın içinde türev ya da kendiliğinden düzeyli doku olursa derleyici bütün dalları düzleştirir, her piksel 30 malzemenin hepsini hesaplar
  vec3 boyaRengi( float ton, float yat, out float folyo ) {
    folyo = 0.0; vec3 b = uRenk1; if ( ton > 0.5 && ton < 1.5 ) { float yk = uSerit.z * smoothstep( uSerit.w, uSerit.w + 1.5, vP.z ), y = vP.y - yk, w = gYp; float s = smoothstep( uSerit.x - w, uSerit.x + w, y ) * smoothstep( uSerit.y + w, uSerit.y - w, y ), i = smoothstep( uSerit2.x - w, uSerit2.x + w, y ) * smoothstep( uSerit2.y + w, uSerit2.y - w, y ); s *= yat; i *= yat; b = mix( b, uRenk2, s ); b = mix( b, vec3( 0.035, 0.05, 0.075 ), i ); folyo = max( s, i ); } else if ( ton > 1.5 && ton < 2.5 ) b = uRenk2; else if ( ton > 2.5 && ton < 3.5 ) b = vec3( 0.02 ); else if ( ton > 3.5 && ton < 4.5 ) b = vec3( 0.3, 0.3, 0.29 ); else if ( ton > 4.5 && ton < 5.5 ) b = vec3( 0.62, 0.4, 0.02 ); return b; }`;
const YUZEY = /* glsl */`
  float puruz = 0.5, metal = 0.0; vec3 c = vec3( 0.5 ), isima = vec3( 0.0 ); vec2 egim = vec2( 0.0 ), egimQ = vec2( 0.0 ); float kap = vMl.z; vec2 qx, qy, ux = dFdx( vYz.xy ), uy = dFdy( vYz.xy );
  {
    int id = int( vMl.x + 0.5 ), lm = int( vMl.w + 0.5 ); float tk = floor( vMl.y + 0.5 ), ek = floor( tk / 16.0 ), ton = tk - ek * 16.0; vec2 uv = vYz.xy, wh = vYz.zw; float yP = vP.y + uYuk, kirC = 1.0;
    #ifdef ORNEKLI
      yP += vColor.b * 4.0; kirC = vColor.g;
    #endif
    vec3 N = normalize( vNb ), an = abs( N ), px = dFdx( vP ), py = dFdy( vP );
    float ken = wh.x < -0.0001 ? 1.0 : wh.x < 0.0002 ? 0.0 : min( min( uv.x, wh.x - uv.x ), min( uv.y, wh.y - uv.y ) ), dik = 1.0 - smoothstep( 0.45, 0.85, an.y ), pk = length( px ) + length( py ), yatay = step( 0.35, an.x ) * step( 0.0, vP.x * N.x ); if ( vDm.x + vDm.y > 0.0 ) ken = 1.0; vec2 q; if ( an.x > max( an.y, an.z ) ) { q = vP.zy; qx = px.zy; qy = py.zy; } else if ( an.y > an.z ) { q = vP.xz; qx = px.xz; qy = py.xz; } else { q = vP.xy; qx = px.xy; qy = py.xy; }
    #ifdef ORNEKLI
      vec2 kay = vec2( vOrn, fract( vOrn * 7.31 ) );
    #else
      const vec2 kay = vec2( 0.0 );
    #endif
    // düzey bir kez bulunur: yüz değişince türev sıçramaz, textureGrad'dan çok ucuzdur
    float lx = dot( qx, qx ), ly = dot( qy, qy ), lod = 0.5 * log2( mix( min( lx, ly ), max( lx, ly ), 0.4 ) + 1e-12 );
    #define KK( s, o ) textureLod( tKir, q * s + o + kay, lod + 9.0 + log2( s ) )
    #define KW( s, o ) textureLod( tDalga, q * s + o + kay, lod + 8.0 + log2( s ) )
    vec2 dx = dFdx( vDm ) * vec2( 1024.0, 512.0 ), dy = dFdy( vDm ) * vec2( 1024.0, 512.0 ); float lodU = 0.5 * log2( max( dot( ux, ux ), dot( uy, uy ) ) + 1e-12 ), pd = sqrt( max( dot( dx, dx ), dot( dy, dy ) ) + 1e-8 ), lodD = log2( pd ) - 0.4; gYp = max( abs( px.y ) + abs( py.y ), 0.0008 );
    vec4 a = KK( 0.41, vec2( 0.13, 0.57 ) );
    #ifdef SADE
      vec4 b = a; float akn = a.b; vec4 d2 = vec4( 0.5 );
    #else
      vec4 b = KK( 2.7, vec2( 0.31, 0.77 ) ); vec4 d2 = KW( 1.3, vec2( 0.2 ) ); float akn = textureLod( tKir, q * vec2( 1.15, 0.24 ) + kay, lod + 8.4 ).b;
    #endif
    float boyali = 0.0, asin = 0.0, pasT = 0.35, kirT = 1.0, isTut = 1.0;   // boyali: çizilince altı görünür; asin: kenar aşınması; pasT: pasa yatkınlık; kirT: kir tutma
    // Seçim if zinciri değil switch: Direct3D derleyicisi uzun if zincirini düzleştirip her piksele 30 malzemenin hepsini hesaplatır, switch gerçekten dallanır
    switch ( id ) {
    case 0: case 1: { float fo; c = id == 1 ? uRenk2 : boyaRengi( ton, yatay, fo ); puruz = mix( 0.3, 0.38, fo ) + b.r * 0.06; boyali = 1.0; asin = 1.0;
      #ifndef SADE
        egimQ += ( d2.rg - 0.5 ) * 0.022 * ( ton > 3.5 ? 0.3 : 1.0 );   // sacın hafif bombesi yansımayı dalgalandırır
      #endif
    } break;
    case 2: { c = vec3( 0.019, 0.0185, 0.018 ); puruz = 0.5 + b.r * 0.2; boyali = 0.8; asin = 1.0; pasT = 0.6; } break;
    case 3: { c = vec3( 0.019, 0.0185, 0.018 ); puruz = 0.88; kirT = 0.8; pasT = 0.0;
      #ifndef SADE
        if ( ek > 0.5 ) { vec2 t = vec2( uv.x, uv.y / 0.29 ); float w = clamp( pk * 60.0, 0.0, 1.0 ), h = dis( t ); vec2 e = vec2( 0.0015, 0.006 ); egim += vec2( dis( t + vec2( e.x, 0.0 ) ) - h, ( dis( t + vec2( 0.0, e.y ) ) - h ) ) * vec2( 1.2, 1.0 ) * ( 1.0 - w ); c *= mix( mix( 0.25, 1.1, h ), 0.85, w ); kirT *= 0.5 + 0.6 * ( 1.0 - h ); } else { float hl = smoothstep( 0.002, 0.0, abs( fract( uv.y * 28.0 ) - 0.5 ) * 0.036 - 0.0012 ); egim.y += hl * 0.35 * sign( fract( uv.y * 28.0 ) - 0.5 ); }
      #endif
    } break;
    case 4: { float ci = KW( 3.6, vec2( 0.55 ) ).b; c = vec3( 0.36, 0.37, 0.375 ) * ( 0.88 + 0.2 * ci ) * ( 0.72 + 0.42 * a.r ); metal = 0.62; puruz = 0.44 + 0.12 * ci + 0.14 * a.r; pasT = 0.45; asin = 0.35;
      #ifndef SADE
        egimQ += ( d2.rg - 0.5 ) * 0.05;
      #endif
    } break;
    case 5: { c = vec3( 0.72, 0.73, 0.74 ); metal = 1.0; puruz = 0.09 + 0.06 * b.r; kirT = 0.25; pasT = 0.0; } break;
    case 6: { c = vec3( 0.024 ) * ( 1.0 + 0.8 * smoothstep( 0.3, 0.9, N.y ) ); puruz = 0.58 + 0.12 * d2.a; pasT = 0.0; asin = 0.4; egimQ += ( d2.ar - 0.5 ) * 0.03; if ( ton > 0.5 ) c = ton < 1.5 ? vec3( 0.13, 0.135, 0.14 ) : vec3( 0.5, 0.02, 0.012 ); } break;
    case 7: { c = vec3( 0.014 ); puruz = 0.72; pasT = 0.0; kirT = 0.7; if ( ek > 0.5 ) { float s = sin( uv.y * 900.0 ) * ( 1.0 - clamp( pk * 300.0, 0.0, 1.0 ) ); egim.y += s * 0.25; } } break;
    case 8: { float d = KW( 9.0, vec2( 0.0 ) ).a; c = mix( vec3( 0.03, 0.036, 0.05 ), vec3( 0.075, 0.08, 0.09 ), ton > 0.5 ? 1.0 : 0.25 ) * ( 0.7 + 0.6 * d ); puruz = 0.92; pasT = 0.0; kirT = 0.25; float dk = abs( ken - 0.03 ); c *= mix( 0.45, 1.0, smoothstep( 0.0, 0.003, dk ) ); } break;
    case 9: { c = ton > 0.5 ? vec3( 0.3, 0.31, 0.32 ) : vec3( 0.56, 0.55, 0.53 ); puruz = 0.42; metal = ton > 0.5 ? 0.6 : 0.0; boyali = 1.0; asin = 0.6; pasT = 0.7; } break;
    case 10: case 18: { // yansıtıcı bant: kırmızı-beyaz bloklar, çapraz şeritler ya da düz gümüş. Arı peteği gözleri yakından seçilir
      float t = ton < 0.5 ? step( 0.5, fract( uv.y / 0.3 ) ) : ton < 1.5 ? step( 0.5, fract( ( uv.x + uv.y ) / 0.2 ) ) : ton < 2.5 ? step( 0.5, fract( ( uv.y - uv.x ) / 0.2 ) ) : 1.0; vec3 k1 = ek > 1.5 ? vec3( 0.72, 0.4, 0.01 ) : vec3( 0.52, 0.016, 0.012 ), k2 = ek > 0.5 && ek < 1.5 ? vec3( 0.72, 0.4, 0.01 ) : vec3( 0.68, 0.69, 0.7 ); c = mix( k1, k2, t );
      vec2 h = uv / 0.0045; h.x += 0.5 * mod( floor( h.y ), 2.0 ); vec2 f = abs( fract( h ) - 0.5 ); float ag = smoothstep( 0.4, 0.47, max( f.x, f.y ) ) * ( 1.0 - clamp( pk * 500.0, 0.0, 1.0 ) ); c *= 1.0 - 0.3 * ag; puruz = 0.24; pasT = 0.0; kirT = 0.75;
      vec3 vV = normalize( cameraPosition - vDunya ), lV = uRetro.xyz - vDunya; float ld = length( lV ); isima += c * ( uGece * 0.16 + uRetro.w * pow( max( dot( vV, lV / max( ld, 0.1 ) ), 0.0 ), 40.0 ) * 60.0 / ( 12.0 + ld * ld * 0.05 ) ) * smoothstep( 0.1, 0.5, dot( normalize( vNormal ), normalize( vViewPosition ) ) ); isTut = 0.4; } break;
    case 11: { // lamba merceği: kanal rengini ve gücünü verir. ek 1: içi krom yansıtıcı kâse, ek 2: düz ampul
      float g = uLamba[ lm ]; vec2 m = wh.x > 0.001 ? uv / wh - 0.5 : vec2( 0.0 ); vec2 pz = uv / vec2( 0.011, 0.008 ); float pr = ( abs( fract( pz.x ) - 0.5 ) + abs( fract( pz.y ) - 0.5 ) ) * ( 1.0 - clamp( pk * 160.0, 0.0, 1.0 ) ); vec3 rk = lm == 3 ? vec3( 1.0, 0.035, 0.015 ) : lm == 4 || lm == 5 || lm == 7 || lm == 10 ? vec3( 1.0, 0.36, 0.02 ) : vec3( 1.0, 0.95, 0.86 );
      c = lm == 3 ? vec3( 0.2, 0.006, 0.005 ) : lm == 4 || lm == 5 || lm == 7 || lm == 10 ? vec3( 0.42, 0.12, 0.006 ) : vec3( 0.55 ); puruz = 0.12; pasT = 0.0; kirT = 0.5; float sc = exp( -dot( m, m ) * 9.0 ); if ( ek < 0.5 ) { egim += ( fract( pz ) - 0.5 ) * 0.5 * ( 1.0 - clamp( pk * 160.0, 0.0, 1.0 ) ); isima += rk * g * mix( 1.8, 3.6, uGece ) * ( 0.45 + 0.75 * sc + 0.35 * pr ); } 
      #ifdef ORNEKLI
      else if ( ek > 2.5 ) { vec3 or = mix( vec3( 0.02, 1.0, 0.12 ), vec3( 1.0, 0.04, 0.02 ), smoothstep( 0.45, 0.9, vColor.b ) ); or = mix( or, vec3( 1.0, 0.45, 0.02 ), smoothstep( 0.35, 0.0, abs( vColor.b - 0.66 ) ) * 0.8 ); c = or * 0.25; isima += or * vColor.r * mix( 2.6, 5.0, uGece ); }
      #endif
      else if ( ek < 1.5 ) { c = vec3( 0.75 ); metal = 1.0; puruz = 0.08; kirT = 0.0; isima += rk * g * mix( 1.4, 4.5, uGece ); } else isima += rk * g * mix( 3.0, 9.0, uGece );
      if ( lm == 7 && ek < 1.5 ) { vec2 yn = normalize( N.xz + 1e-4 ); float ta = uTepe + step( vP.x, -0.01 ) * 3.14159265, d = dot( yn, vec2( sin( ta ), -cos( ta ) ) ); isima = rk * g * ( 0.25 + 5.0 * pow( max( d, 0.0 ), 18.0 ) ) * mix( 1.1, 2.4, uGece ); } } break;
    case 12: { c = vec3( 0.23, 0.235, 0.24 ); metal = 0.75; puruz = 0.46; pasT = 0.55; asin = 0.4;
      #ifndef SADE
        float h = baklava( uv ), w = 1.0 - clamp( pk * 90.0, 0.0, 1.0 ); egim += vec2( baklava( uv + vec2( 0.0007, 0.0 ) ) - h, baklava( uv + vec2( 0.0, 0.0007 ) ) - h ) * 1.6 * w; c *= mix( 0.8, mix( 0.62, 1.25, h ), w ); puruz = mix( puruz, mix( 0.62, 0.32, h ), w );
      #endif
      if ( ton > 0.5 ) { metal = 0.0; c *= 0.12; } } break;
    case 13: { c = vec3( 0.006 ); puruz = 0.2; pasT = 0.0; kirT = 0.0; vec4 t = textureLod( tDamga, vDm, lodD ); isima += ( vec3( 0.75, 0.9, 1.0 ) * t.r + vec3( 1.0, 0.25, 0.05 ) * t.g + vec3( 0.1, 1.0, 0.35 ) * t.b ) * mix( 0.12, 0.7, uGece ) * uLamba[ 9 ]; } break;
    case 14: { c = vec3( 0.8 ); metal = 1.0; puruz = 0.03; pasT = 0.0; kirT = 0.35; } break;
    case 15: { float x = uv.x / max( wh.x, 0.001 ) * 2.0 - 1.0, w = clamp( pk / max( wh.x, 0.001 ) * 1.5, 0.0, 1.0 ), g = smoothstep( 0.62, 0.42, abs( x ) ), fo; c = mix( boyaRengi( ton, yatay, fo ), vec3( 0.003 ), g ); puruz = mix( 0.34, 0.9, g ); egim.x += sign( x ) * smoothstep( 0.98, 0.7, abs( x ) ) * ( 1.0 - g ) * 0.7 * ( 1.0 - w ); kap *= 1.0 - g * 0.8; pasT = 0.5; asin = 0.0; } break;
    case 16: { float x = uv.x / max( wh.x, 0.001 ) * 2.0 - 1.0, fo; vec3 hm = vec3( 0.21, 0.2, 0.19 ); c = ton > 5.5 ? hm : boyaRengi( ton, yatay, fo ); metal = ton > 5.5 ? 0.6 : 0.0; puruz = 0.42; float w = clamp( pk * 260.0, 0.0, 1.0 ); egim += vec2( x * -1.1 * smoothstep( 1.0, 0.7, abs( x ) ), sin( uv.y * 900.0 + b.r * 9.0 - x * x * 2.2 ) * 0.42 ) * ( 1.0 - w ); kap *= 0.8; pasT = 0.85; boyali = 0.6; asin = 0.0; } break;
    case 17: { c = vec3( 0.25, 0.24, 0.23 ) * ( 0.75 + 0.5 * b.r ); metal = 0.8; puruz = 0.34 + 0.3 * a.r; pasT = 0.75; asin = 0.0; egimQ += ( d2.rg - 0.5 ) * 0.09; c *= 1.0 + 0.8 * a.a; puruz -= 0.12 * a.a; } break;
    case 19: { c = ( ton > 0.5 ? vec3( 0.16, 0.155, 0.145 ) : vec3( 0.045, 0.047, 0.05 ) ) * ( 0.85 + 0.3 * d2.a ); puruz = 0.72; pasT = 0.0; kirT = 0.35; } break;
    case 20: { c = vec3( 0.006 ); puruz = 0.9; pasT = 0.0; kirT = 0.3; if ( ek > 0.5 ) { vec2 f = abs( fract( uv / 0.016 ) - 0.5 ); float g = smoothstep( 0.33, 0.4, max( f.x, f.y ) ), w = clamp( pk * 40.0, 0.0, 1.0 ); c = mix( mix( vec3( 0.002 ), vec3( 0.03 ), g ), vec3( 0.012 ), w ); } } break;
    case 21: { // sıkışmış çöp: her göz ayrı bir torba, kutu ya da bez; araları karanlıktır
      vec2 r1 = q * 6.5 + ( d2.rg - 0.5 ) * 1.1, k0 = floor( r1 ), f0 = r1 - k0, en = vec2( 0.0 ), eh = vec2( 0.0 ); float m1 = 9.0, m2 = 9.0; for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) { vec2 g = vec2( float( i ), float( j ) ), h = fract( sin( vec2( dot( k0 + g, vec2( 127.1, 311.7 ) ), dot( k0 + g, vec2( 269.5, 183.3 ) ) ) ) * 43758.5 ), l = g + h * 0.9 - f0; float s = length( l ) * ( 0.75 + 0.5 * h.x ); if ( s < m1 ) { m2 = m1; m1 = s; en = l; eh = h; } else m2 = min( m2, s ); }
      float kk = smoothstep( 0.0, 0.2, m2 - m1 ), cs = fract( eh.x * 7.0 + eh.y * 3.0 ); c = cs < 0.46 ? vec3( 0.016, 0.016, 0.018 ) : cs < 0.6 ? vec3( 0.42, 0.4, 0.37 ) : cs < 0.72 ? vec3( 0.03, 0.06, 0.13 ) : cs < 0.86 ? vec3( 0.2, 0.135, 0.075 ) : cs < 0.94 ? vec3( 0.07, 0.11, 0.045 ) : vec3( 0.26, 0.05, 0.03 );
      c *= ( 0.55 + 0.75 * b.r ) * ( 0.25 + 0.75 * kk ); c = mix( c, vec3( 0.07, 0.055, 0.04 ), smoothstep( 0.5, 0.75, a.r ) * 0.55 ); puruz = cs < 0.72 ? 0.34 + 0.3 * b.r : 0.85; kap *= 0.35 + 0.65 * kk; egimQ += en * 0.75 * kk + ( d2.rg - 0.5 ) * 0.7 + ( b.rb - 0.5 ) * 0.45; pasT = 0.0; kirT = 0.35; } break;
    case 22: { vec2 l = wh.x > wh.y ? uv.yx : uv.xy; vec4 t = textureLod( tKir, l * vec2( 3.1, 0.31 ) + kay, lodU + 10.0 ); c = mix( vec3( 0.2, 0.1, 0.042 ), vec3( 0.34, 0.2, 0.095 ), t.b ) * ( 0.75 + 0.35 * a.r ); if ( ton > 0.5 ) c = mix( c, vec3( 0.24, 0.225, 0.2 ), 0.75 ); if ( ton > 1.5 ) c = mix( vec3( 0.42, 0.25, 0.11 ), vec3( 0.55, 0.36, 0.17 ), t.b ); puruz = 0.68; egim += wh.x > wh.y ? vec2( 0.0, ( t.b - 0.5 ) * 0.35 ) : vec2( ( t.b - 0.5 ) * 0.35, 0.0 ); pasT = 0.0; boyali = 0.0; } break;
    case 23: { float o = sin( ( wh.x > wh.y ? uv.x : uv.y ) * 900.0 ) * ( 1.0 - clamp( pk * 260.0, 0.0, 1.0 ) ); c = vec3( 0.36, 0.235, 0.125 ) * ( 0.8 + 0.25 * a.r ); puruz = 0.88; egim += ( wh.x > wh.y ? vec2( o, 0.0 ) : vec2( 0.0, o ) ) * 0.05; if ( ken < 0.004 ) c *= 0.75; pasT = 0.0; kirT = 0.35; } break;
    case 24: { c = ton < 0.5 ? vec3( 0.012, 0.012, 0.014 ) : ton < 1.5 ? vec3( 0.02, 0.05, 0.13 ) : ton < 2.5 ? vec3( 0.55, 0.56, 0.57 ) : vec3( 0.23, 0.2, 0.15 ); puruz = ton > 2.5 ? 0.8 : 0.24 + 0.2 * b.r; egimQ += ( d2.rg - 0.5 ) * 0.8 + ( KW( 4.1, vec2( 0.0 ) ).rg - 0.5 ) * 0.9; pasT = 0.0; kirT = 0.35; } break;
    case 25: { c = vec3( 0.52, 0.5, 0.47 ) * ( 0.8 + 0.3 * d2.a ); puruz = 0.85; egimQ += ( d2.ab - 0.5 ) * 0.5; pasT = 0.0; kirT = 0.4; } break;
    #ifdef ORNEKLI
    case 26: { c = mix( vec3( 0.2, 0.195, 0.185 ), vec3( 0.29, 0.28, 0.265 ), a.r ) * ( 0.7 + 0.5 * d2.a ); if ( ton > 0.5 ) c *= vec3( 1.0, 0.55, 0.42 ); puruz = 0.93; egimQ += ( d2.ab - 0.5 ) * 0.35 + ( b.gr - 0.5 ) * 0.12; pasT = 0.0; kirT = 0.6; } break;
    #endif
    case 27: { vec4 t = KW( 5.0, vec2( 0.4 ) ); c = mix( vec3( 0.012 ), vec3( 0.06, 0.058, 0.055 ), t.b * t.a ) * ( ton > 0.5 ? 7.0 : 1.0 ) * ( ton > 1.5 ? vec3( 0.42, 0.29, 0.19 ) : ton > 0.5 ? vec3( 1.0, 0.86, 0.66 ) : vec3( 1.0 ) ); puruz = ton > 0.5 ? 0.95 : 0.55 + 0.35 * t.a; egimQ += ( t.ba - 0.5 ) * ( ton > 0.5 ? 0.35 : 0.9 ); pasT = 0.0; kirT = 0.0; } break;
    #ifdef ORNEKLI
    case 28: { vec4 t = textureLod( tKir, vec2( uv.x * 2.3, uv.y * 0.55 ) + kay, lodU + 9.7 ); c = mix( vec3( 0.085, 0.064, 0.047 ), vec3( 0.2, 0.16, 0.12 ), smoothstep( 0.2, 0.7, t.r ) ) * ( 0.7 + 0.55 * b.r ); if ( ton > 1.5 ) c = vec3( 0.1, 0.066, 0.042 ) * ( 0.6 + 0.8 * a.r ); else if ( ton > 0.5 ) { float rr = length( uv - 0.5 * wh ); c = mix( vec3( 0.42, 0.27, 0.13 ), vec3( 0.55, 0.4, 0.22 ), 0.5 + 0.5 * sin( rr * 520.0 + a.r * 6.0 ) ); } puruz = 0.92; egim += ( t.rb - 0.5 ) * ( ton > 0.5 ? 0.2 : 1.4 ); pasT = 0.0; kirT = 0.3; } break;
    case 29: { c = mix( vec3( 0.045, 0.085, 0.016 ), vec3( 0.11, 0.155, 0.03 ), a.r ) * ( 0.7 + 0.5 * b.r ); puruz = 0.6; pasT = 0.0; kirT = 0.2; kap = 0.4 + 0.6 * kap; } break;
    case 31: { c = ton < 0.5 ? vec3( 0.75, 0.13, 0.012 ) : vec3( 0.7 ); puruz = 0.42; pasT = 0.0; asin = 0.3; kirT = 0.5; if ( ton > 0.5 ) { vec3 vV = normalize( cameraPosition - vDunya ), lV = uRetro.xyz - vDunya; isima += c * ( uGece * 0.12 + uRetro.w * pow( max( dot( vV, normalize( lV ) ), 0.0 ), 40.0 ) * 2.0 ); } } break;
    case 32: { // kuyu: düz yüzün arkasında, bakış ışınının içeride vurduğu yer bulunur. ton 0 yuvarlak baca, 1 kare ızgara çukuru
      vec3 d = normalize( vBk ), p = vec3( vP.x, 0.0, vP.z ), v; d.y = min( d.y, -0.02 ); float D = ton > 0.5 ? 0.62 : 1.7, t, u; vec3 n;
      if ( ton > 0.5 ) { vec2 k = ( sign( d.xz ) * 0.252 - p.xz ) / ( d.xz + vec2( 1e-5 ) ); t = min( k.x, k.y ); v = p + d * t; n = k.x < k.y ? vec3( -sign( d.x ), 0.0, 0.0 ) : vec3( 0.0, 0.0, -sign( d.z ) ); u = k.x < k.y ? v.z : v.x; } else { float A = dot( d.xz, d.xz ) + 1e-6, B = dot( p.xz, d.xz ), Q = dot( p.xz, p.xz ) - 0.1011; t = ( -B + sqrt( max( B * B - A * Q, 0.0 ) ) ) / A; v = p + d * t; n = -vec3( v.x, 0.0, v.z ) / 0.318; u = atan( v.x, v.z ) * 0.318; }
      float su = step( v.y, -D ); if ( su > 0.5 ) { t = -D / d.y; v = p + d * t; n = vec3( 0.0, 1.0, 0.0 ); } vec4 w = textureLod( tKir, su > 0.5 ? v.xz * 1.3 : vec2( u, v.y ) * vec2( 0.9, 0.5 ), lod + 8.6 ); float ek2 = smoothstep( 0.012, 0.0, abs( fract( v.y / 0.3 + 0.12 ) - 0.5 ) * 0.3 - 0.0 );
      c = su > 0.5 ? mix( vec3( 0.006, 0.007, 0.006 ), vec3( 0.03, 0.026, 0.018 ), smoothstep( 0.5, 0.8, w.r ) ) : mix( vec3( 0.15, 0.14, 0.12 ), vec3( 0.05, 0.047, 0.036 ), clamp( w.b * 0.9 - v.y * 0.25, 0.0, 1.0 ) ) * ( 1.0 - 0.55 * ek2 );
      if ( ton < 0.5 && su < 0.5 ) { float bs = step( abs( u ), 0.13 ) * step( abs( fract( v.y / 0.28 ) - 0.5 ), 0.045 ); c = mix( c, vec3( 0.09, 0.045, 0.022 ) * ( 0.6 + 0.8 * w.g ), bs ); } // basamak demirleri
      float isk = exp( v.y * ( ton > 0.5 ? 3.0 : 1.9 ) ) * ( 0.35 + 0.65 * max( n.y, 0.35 ) ); c *= isk; puruz = 0.95; pasT = 0.0; kirT = 0.0; asin = 0.0; boyali = 0.0; kap = 0.75 * isk + 0.05; if ( su > 0.5 ) isima += vec3( 0.03, 0.036, 0.045 ) * ( 1.0 - uGece ) * smoothstep( 0.62, 0.4, w.r ) * 0.5; } break;
    #endif
    default: break;
    }
    if ( vDm.x + vDm.y > 0.0 && id != 13 ) { vec4 t = textureLod( tDamga, vDm, lodD ); vec3 m1 = ek < 0.5 ? vec3( 0.025, 0.04, 0.07 ) : ek < 1.5 ? vec3( 0.75 ) : ek < 2.5 ? vec3( 0.012 ) : vec3( 0.45, 0.02, 0.01 ), m2 = ek > 1.5 && ek < 2.5 ? vec3( 0.72, 0.46, 0.02 ) : vec3( 0.55, 0.02, 0.012 ); float s = clamp( pd * 0.42, 0.06, 0.5 ); if ( id == 18 ) m1 = vec3( 0.012 ); if ( id <= 1 || id == 2 || id == 6 || id == 18 ) { c = mix( c, m2, smoothstep( 0.4, 0.6, t.g ) ); c = mix( c, vec3( 0.02, 0.05, 0.3 ), smoothstep( 0.4, 0.6, t.b ) ); c = mix( c, m1, smoothstep( 0.5 - s, 0.5 + s, t.r ) ); boyali *= 0.6; } }
    // ---- aşınma: kenarda ve çiziklerde boya kalkar, altından astar, sonra pas çıkar
    float yas = uKir * kirC;
    #ifndef SADE
      if ( boyali > 0.0 || asin > 0.0 ) { float e = ( 1.0 - smoothstep( 0.0, 0.004 + 0.016 * b.r, ken ) ) * asin, yk = 1.0 - clamp( pk * 45.0 - 0.15, 0.0, 1.0 ), s = max( RAMPA( 0.55, 1.0, b.a * ( 0.3 + yas * 0.6 ) + a.a * 0.22 ), RAMPA( 1.12, 1.2, b.r * 0.62 + a.r * 0.36 + e * 0.42 + yas * 0.16 ) ) * mix( 0.35, 1.0, yk ); vec3 alt = mix( vec3( 0.27, 0.26, 0.25 ), vec3( 0.17, 0.075, 0.032 ), RAMPA( 0.35, 0.6, a.r * 0.6 + b.r * 0.4 ) ); c = mix( c, alt, s * max( boyali, asin * 0.4 ) * 0.9 ); puruz = mix( puruz, 0.7, s * boyali ); egimQ += ( vec2( b.r, b.g ) - 0.4 ) * s * boyali * 0.12; }
    #endif
    // ---- pas: köşede, kapalı yerde ve lekelerde. Altına akıntı bırakır
    if ( pasT > 0.0 ) { float e = 1.0 - RAMPA( 0.0, 0.03, ken ), p = RAMPA( 0.0, 0.16, ( a.r * 0.55 + b.r * 0.35 + e * 0.12 * step( 0.0, wh.x ) + ( 1.0 - kap ) * 0.2 ) * ( 0.62 + pasT * 0.5 ) * ( 0.72 + uPas * 0.6 ) - 0.72 ); vec3 pr = mix( vec3( 0.105, 0.036, 0.013 ), vec3( 0.24, 0.092, 0.028 ), b.r ); c = mix( c, pr, p ); puruz = mix( puruz, 0.93, p ); metal *= 1.0 - p; float ak = RAMPA( 0.62, 0.95, akn ) * dik * pasT * uPas * RAMPA( 0.35, 0.7, a.r ); c = mix( c, pr * 1.6, ak * 0.32 ); }
    // ---- kir: yoldan sıçrayan alttadır, tozu yatay yüz tutar, köşede birikir, yağmur aşağı akıtır
    { float yerT = RAMPA( 1.55, 0.2, yP ), kov = 1.0 - RAMPA( 0.25, 0.85, kap ), ak = RAMPA( 0.5, 0.95, akn ) * dik * RAMPA( 0.32, 0.72, a.r ), ust = RAMPA( 0.55, 0.95, N.y ); float k = clamp( yerT * ( 0.28 + 0.75 * a.r ) + kov * ( 0.2 + 0.5 * a.r ) + ak * 0.26 + ust * ( 0.18 + 0.3 * a.r ), 0.0, 1.0 ) * kirT * yas; vec3 kr = mix( uKirRenk, vec3( 0.028, 0.024, 0.02 ), clamp( kov * 0.45 + ak * 0.5, 0.0, 1.0 ) ); c = mix( c, kr, k * 0.9 ); puruz = mix( puruz, 0.93, k * 0.95 ); metal *= 1.0 - k * 0.8; isima *= 1.0 - k * isTut * 0.75;
      #ifndef SADE
        float sp = 0.75 * RAMPA( 0.6, 0.78, b.g * ( 0.2 + 0.85 * RAMPA( 1.15, 0.25, yP ) ) + a.r * 0.14 ) * kirT * RAMPA( 0.05, 0.45, yas ) * step( yP, 1.6 ); c = mix( c, uKirRenk * ( 0.75 + 0.4 * a.r ), sp * 0.85 ); puruz = mix( puruz, 0.95, sp ); metal *= 1.0 - sp; egimQ += ( b.rg - 0.5 ) * sp * 0.25; isima *= 1.0 - sp * 0.6;
      #endif
    }
    diffuseColor.rgb = c; isima += c * ( 1.0 - metal ) * vec3( 1.0, 0.74, 0.46 ) * uGece * ( 0.05 + 0.035 * N.y ) * kap;
    #if ! defined( SADE ) && ! defined( ORNEKLI )
      // tepe lambalarının süpüren ışığı aracın kendi sacına düşer
      if ( uLamba[ 7 ] * uGece > 0.02 ) for ( int i = 0; i < 4; i++ ) if ( uTepeY[ i ].w > -0.5 ) { vec3 l = uTepeY[ i ].xyz - vP; float d3 = dot( l, l ), ta = uTepe + uTepeY[ i ].w * 3.14159; float h = dot( normalize( -l.xz + 1e-4 ), vec2( sin( ta ), -cos( ta ) ) ); isima += c * ( 1.0 - metal ) * vec3( 1.0, 0.4, 0.03 ) * uLamba[ 7 ] * uGece * kap * ( 0.05 + 1.5 * pow( max( h, 0.0 ), 10.0 ) ) * max( dot( N, l ) / sqrt( d3 ) + 0.15, 0.0 ) / ( 0.12 + d3 ); }
    #endif
  }`;
const EGIM = /* glsl */`
  { vec3 sx = dFdx( -vViewPosition ), sy = dFdy( -vViewPosition ); vec2 dh = vec2( dot( egim, ux ) + dot( egimQ, qx ), dot( egim, uy ) + dot( egimQ, qy ) ); vec3 R1 = cross( sy, normal ), R2 = cross( normal, sx ); float dt = dot( sx, R1 ); normal = normalize( abs( dt ) * normal - sign( dt ) * ( dh.x * R1 + dh.y * R2 ) ); }`;
const KAPALI = /* glsl */`
  { float k = kap * 0.94 + 0.06; reflectedLight.indirectDiffuse *= k; vec3 yr = inverseTransformDirection( reflect( -normalize( vViewPosition ), normal ), viewMatrix ); reflectedLight.indirectSpecular *= smoothstep( 0.05, 0.75, kap ) * mix( 0.3, 1.0, smoothstep( -0.12, 0.2, yr.y ) ); reflectedLight.directDiffuse *= smoothstep( 0.02, 0.4, kap ); reflectedLight.directSpecular *= smoothstep( 0.1, 0.5, kap ); }`;

const VARS = { kirRenk: [0.17, 0.142, 0.108], renk1: [0.78, 0.785, 0.77], renk2: [0.74, 0.17, 0.012] };
/** Bir aracın (ya da eşya takımının) kendi değerleri */
export function yuzeyDegerleri(o = {}) {
  const V4 = v => ({ value: new THREE.Vector4(...v) }), V3 = v => ({ value: new THREE.Vector3(...v) }); return { tKir: { value: DOKU.kir }, tDalga: { value: DOKU.dalga }, tDamga: { value: DOKU.damga }, uGece: ORTAM.gece, uZaman: ORTAM.zaman, uRetro: ORTAM.retro, uYuk: { value: 0 }, uKir: { value: 0.5 }, uPas: { value: 0.5 }, uTepe: { value: 0 }, uHiz: { value: 0 }, uTepeY: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, -1)) }, uLamba: { value: new Float32Array(11) }, uSerit: V4(o.serit || [9, 9, 0, 99]), uSerit2: V4(o.serit2 || [9, 9, 0, 0]), uRenk1: V3(o.renk1 || VARS.renk1), uRenk2: V3(o.renk2 || VARS.renk2), uKirRenk: V3(o.kirRenk || VARS.kirRenk), uIceri: { value: 0 }, uSil: { value: (o.sil || [[9, 9, 0], [9, 9, 0]]).map(v => new THREE.Vector3(...v)) } };
}
/** Katı yüzey malzemesi. sade: uzak ağ için ayrıntısız; ornekli: InstancedMesh (örnek başına kir farkı) */
export function yuzeyMalzemesi(u, { sade = false, ornekli = false, ad = 'is-yuzey' } = {}) {
  if (ayrinti.hafif) sade = true;   // hafif düzeyde yakındaki araç da ayrıntısız boyanır
  const m = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 }); m.name = ad; m.defines = { ...m.defines, ...(sade ? { SADE: '', GOLGE_TEK: '' } : {}), ...(ornekli ? { ORNEKLI: '' } : {}) }; m.customProgramCacheKey = () => 'is-yuzey' + sade + ornekli;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); let v = s.vertexShader.replace('#include <common>', `#include <common>\n${KOSE_BAS}\n varying vec3 vDunya;\n#ifdef ORNEKLI\n varying float vOrn; varying vec3 vBk;\n#endif`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${KOSE}`); for (const [a, b] of TEK_KEMIK) v = v.replace(a, b); v = v.replace('#include <project_vertex>', '#include <project_vertex>\n { vec4 dn = vec4( transformed, 1.0 );\n#ifdef USE_BATCHING\n dn = batchingMatrix * dn;\n#endif\n#ifdef USE_INSTANCING\n dn = instanceMatrix * dn;\n#endif\n#ifdef ORNEKLI\n vOrn = fract( getIndirectIndex( gl_DrawID ) * 0.61803 ); vBk = vec3( 0.0, -1.0, 0.0 ); if ( mal.x > 31.5 ) vBk = position - ( inverse( modelMatrix * batchingMatrix ) * vec4( cameraPosition, 1.0 ) ).xyz;\n#endif\n vDunya = ( modelMatrix * dn ).xyz; }'); s.vertexShader = v;
    s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n varying vec3 vDunya;\n#ifdef ORNEKLI\n varying float vOrn; varying vec3 vBk;\n#endif\n${ORTAK_GLSL}\n${BOYA_GLSL}`).replace('#include <map_fragment>', '').replace('#include <color_fragment>', `#ifdef ORNEKLI
 float solukluk = vColor.a; if ( solukluk < 0.99 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) > solukluk ) discard;\n#endif\n${ayrinti.hafif ? YUZEY.replace('vec4 b = a;', 'vec4 b = mix( vec4( 0.45 ), a, 0.3 );') : YUZEY}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( puruz, 0.03, 1.0 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;').replace('#include <normal_fragment_maps>', sade ? '' : EGIM).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += isima;').replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${KAPALI}`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if ( uHiz > 1.5 ) gl_FragColor.a = floor( uHiz + 0.5 );');   // hareketli araç hızını saydamlık kanalına yazar (oyunun goruntu.js birikimi okur)
  }; return m;
}
/** Cam: ton 0 ön cam (silecek izli), 1 yan cam, 2 lamba kapağı, 3 koyu güneşlik */
export function camMalzemesi(u) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide }); m.name = 'is-cam'; m.customProgramCacheKey = () => 'is-cam';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); let v = s.vertexShader.replace('#include <common>', `#include <common>\n${KOSE_BAS}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${KOSE}`); for (const [a, b] of TEK_KEMIK) v = v.replace(a, b); s.vertexShader = v;
    s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n${ORTAK_GLSL}\n uniform float uIceri; uniform vec3 uSil[ 2 ];`).replace('#include <map_fragment>', '').replace('#include <color_fragment>', /* glsl */`
      float puruz = 0.04, kirli = 0.0; { float ton = floor( mod( floor( vMl.y + 0.5 ), 16.0 ) + 0.5 ); vec3 an = abs( vNb ); vec2 q = an.x > max( an.y, an.z ) ? vP.zy : vP.xy; vec4 a = texture2D( tKir, q * 0.6 ), b = texture2D( tKir, q * 3.1 + 0.4 ); float sil = 1.0; if ( ton < 0.5 && vNb.z < -0.3 ) for ( int i = 0; i < 2; i++ ) { vec2 f = vP.xy - uSil[ i ].xy; float r = length( f ), ac = atan( f.x, f.y ); sil *= 1.0 - smoothstep( uSil[ i ].z + 0.004, uSil[ i ].z - 0.004, r ) * smoothstep( 0.14, 0.15, r ) * smoothstep( 1.22, 1.2, abs( ac + 0.32 ) ); }
        kirli = uKir * clamp( 0.1 + 0.55 * a.r * a.r + 0.25 * smoothstep( 0.55, 0.9, a.b ) + 0.5 * smoothstep( 0.55, 0.7, b.g ), 0.0, 1.0 ) * mix( 0.22, 1.0, sil ) * ( ton > 1.5 ? 0.4 : 1.0 ); float koyu = ton < 0.5 ? 0.3 : ton < 1.5 ? 0.42 : ton < 2.5 ? 0.05 : 0.82; if ( uIceri > 0.5 ) koyu *= 0.25; if ( ton > 1.5 && ton < 2.5 ) koyu = 0.2 + 0.12 * abs( fract( vP.x * 62.0 ) - 0.5 ); vec3 cr = ton > 2.5 ? vec3( 0.006 ) : ton > 1.5 ? vec3( 0.36, 0.38, 0.39 ) : vec3( 0.004, 0.007, 0.006 ); float sa = clamp( koyu + kirli * 0.55, 0.0, 0.95 ); diffuseColor.rgb = mix( cr, uKirRenk * 1.4, clamp( kirli * 1.1, 0.0, 1.0 ) ); diffuseColor.a = sa; puruz = mix( 0.035, 0.5, clamp( kirli * 1.2, 0.0, 1.0 ) ); }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = puruz;').replace('#include <normal_fragment_maps>', 'if ( abs( mod( floor( vMl.y + 0.5 ), 16.0 ) - 2.0 ) < 0.5 ) { float yv = fract( vP.x * 62.0 ) - 0.5; normal = normalize( normal + vec3( yv * 0.9, 0.0, 0.0 ) ); }').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n { vec3 yr = inverseTransformDirection( reflect( -normalize( vViewPosition ), normal ), viewMatrix ); reflectedLight.indirectSpecular *= mix( 0.3, 1.0, smoothstep( -0.12, 0.2, yr.y ) ); reflectedLight.indirectDiffuse *= diffuseColor.a; reflectedLight.directDiffuse *= diffuseColor.a; if ( uIceri > 0.5 ) reflectedLight.indirectSpecular *= 0.3; }');
  }; return m;
}
/** Parıltı noktaları (yanan lambaların halesi). d: nokta başına 8 sayı: x y z  r g b  boy  - */
export function parilti(d) {
  const g = new THREE.BufferGeometry(), t = new THREE.InterleavedBuffer(d, 8); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.InterleavedBufferAttribute(t, 3, 0)); g.setAttribute('renk', new THREE.InterleavedBufferAttribute(t, 3, 3)); g.setAttribute('boy', new THREE.InterleavedBufferAttribute(t, 1, 6));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { olcek: { value: 700 }, uGece: ORTAM.gece }, vertexShader: 'attribute vec3 renk; attribute float boy; uniform float olcek, uGece; varying vec3 vR; void main() { vec4 m = modelViewMatrix * vec4( position, 1.0 ); m.xyz *= max( 0.3, 1.0 - 0.35 / max( length( m.xyz ), 0.01 ) ); gl_Position = projectionMatrix * m; float s = boy * olcek / max( -m.z, 0.1 ), k = max( s, 1.6 ); vR = renk * mix( 0.25, 1.0, uGece ) * min( 1.0, s * s / ( k * k ) * 2.0 + 0.1 ); gl_PointSize = min( k, 220.0 ); if ( renk.r + renk.g + renk.b < 0.004 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }', fragmentShader: 'varying vec3 vR; void main() { float d = length( gl_PointCoord - 0.5 ) * 2.0; if ( d > 1.0 ) discard; float a = 1.0 - d; gl_FragColor = vec4( vR * ( a * a * a * 0.55 + smoothstep( 0.22, 0.0, d ) * 0.8 ), 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }); m.name = 'is-parilti';
  const o = new THREE.Points(g, m); o.name = 'is-parilti'; o.frustumCulled = false; o.renderOrder = 15; o.userData.tampon = t; const B = new THREE.Vector2(); o.onBeforeRender = (c, _s, k) => { const h = (c.getRenderTarget()?.height || c.getDrawingBufferSize(B).y) * 0.5 * k.projectionMatrix.elements[5]; if (m.uniforms.olcek.value !== h) { m.uniforms.olcek.value = h; m.uniformsNeedUpdate = true; } }; return o;
}
/** Tepe lambalarının tozda görünen ışık kolları: parıltı dizisini paylaşır, lamba başına bir dörtgen. Yalnız gece ve lamba açıkken çizilir */
export function huzme(t, n, u) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const t2 = new THREE.InstancedInterleavedBuffer(t.array, 8); t2.setUsage(THREE.DynamicDrawUsage); g.setAttribute('yer', new THREE.InterleavedBufferAttribute(t2, 3, 0)); g.setAttribute('faz', new THREE.InterleavedBufferAttribute(t2, 1, 7)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTepe: u.uTepe, uGece: ORTAM.gece, guc: { value: 1 } }, vertexShader: 'attribute vec3 yer; attribute float faz; uniform float uTepe; varying vec2 u; void main() { u = position.xy; float a = uTepe + faz * 3.14159265; vec3 A = ( modelViewMatrix * vec4( yer, 1.0 ) ).xyz, D = normalize( mat3( modelViewMatrix ) * vec3( sin( a ), -0.05, -cos( a ) ) ), s = cross( D, normalize( A ) ); float l = length( s ); s /= max( l, 0.05 ); A += D * ( 0.05 + 8.0 * u.x ) + s * u.y * ( 0.07 + 1.25 * u.x ); gl_Position = faz < -0.5 ? vec4( 2.0, 2.0, 2.0, 1.0 ) : projectionMatrix * vec4( A, 1.0 ); }', fragmentShader: 'uniform float guc, uGece; varying vec2 u; void main() { float k = 1.0 - u.y * u.y, x = u.x, f = k * k * ( 1.0 - x ) * ( 1.0 - x ) / ( 1.0 + 9.0 * x ); gl_FragColor = vec4( vec3( 1.0, 0.4, 0.045 ) * f * guc * uGece * 0.32, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }); m.name = 'is-huzme';
  const o = new THREE.Mesh(g, m); o.name = 'is-huzme'; o.frustumCulled = false; o.renderOrder = 14; o.userData.tampon = t2; return o;
}
/** Dizilerden geometri */
export function geometri(d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.N, 4, true)); g.setAttribute('yuz', new THREE.BufferAttribute(d.U, 4)); g.setAttribute('mal', new THREE.BufferAttribute(d.B, 4)); g.setAttribute('damga', new THREE.BufferAttribute(d.T, 2, true)); if (d.kemikli !== false) { g.setAttribute('skinIndex', new THREE.BufferAttribute(d.K, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(d.W, 4, true)); } g.setIndex(new THREE.BufferAttribute(d.I, 1)); return g; }
