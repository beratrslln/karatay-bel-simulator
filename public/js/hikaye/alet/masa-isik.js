// Masanın ışığı: güneş gölge haritasının gözünden küçük eşyanın (bardak, tabak, defter) gölgesi burada hesapla bulunur. Çaydan geçen ışık kızıl düşer, camın ortasında toplanır.
import * as THREE from 'three';
const D = value => ({ value }), V4 = n => Array.from({ length: n }, () => new THREE.Vector4(9, 9, 0, 0)), M = new THREE.Matrix4();

/** Bir masanın paylaşılan değerleri. bar: bardak [x, taban y, z, çayın üst yüzü]; tab: tabak [x, y, z, var mı]; def: defter [x, taban y, z, açı]. Hepsi masanın yerelinde (y yerden) */
export const masaIsigi = () => ({ mTers: D(new THREE.Matrix4()), mBar: D(V4(5)), mTab: D(V4(5)), mDef: D(new THREE.Vector4(9, 0, 9, 0)) });
/** grup: masanın yereli */
export const masaIsigiYaz = (U, grup) => { U.mTers.value.copy(M.copy(grup.matrixWorld).invert()); };

export const MASA_ISIK = /* glsl */`
  uniform mat4 mTers; uniform vec4 mBar[5]; uniform vec4 mTab[5]; uniform vec4 mDef;
  float bardakR(float y) { return 0.0222 - 0.0034 * smoothstep(0.006, 0.0, y) - 0.0036 * smoothstep(0.021, 0.042, y) + 0.0090 * smoothstep(0.044, 0.088, y); }
  // defterin kenarına uzaklık (içerisi eksi)
  float defterU(vec2 p) { vec2 d = p - mDef.xz; float s = sin(mDef.w), c = cos(mDef.w); d = vec2(d.x * c - d.y * s, d.x * s + d.y * c); d = abs(d) - vec2(0.1085, 0.0785); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
  /** w noktasına gelen güneşin rengi (1: engelsiz). g: güneşe doğru, dünya */
  vec3 masaGunes(vec3 w, vec3 gw) {
    vec3 p = (mTers * vec4(w, 1.0)).xyz, g = normalize(mat3(mTers) * gw), T = vec3(1.0); if (g.y < 0.05 || abs(p.x) > 1.1 || abs(p.z) > 0.7) return T; vec2 e = g.xz / g.y; float L2 = max(dot(e, e), 1e-4), L = sqrt(L2);
    for (int i = 0; i < 5; i++) { vec4 b = mBar[i]; vec2 d = p.xz - b.xz; float yan = abs(d.x * e.y - d.y * e.x) / L, h0 = p.y - b.y;
      if (yan < 0.029 && h0 < 0.0855) { float tm = -dot(d, e) / L2, a = max(max(tm - 0.030 / L, 0.0004), 0.0010 - h0), z = min(tm + 0.030 / L, 0.0855 - h0);
        if (z > a) { float dt = (z - a) / 12.0, cay = 0.0, cam = 0.0; for (int k = 0; k < 12; k++) { float t = a + dt * (float(k) + 0.5), y = h0 + t, r = bardakR(y), u = length(d + e * t); if (u < r) { cam = 1.0; if (y < b.w && y > 0.0075 && u < r - 0.0013) cay += dt; } }
          float o = clamp(yan / 0.0222, 0.0, 1.0), top = 0.30 + 1.9 * pow(1.0 - o, 2.2), yol = cay * sqrt(1.0 + L2); vec3 sz = exp(-yol * vec3(8.0, 44.0, 190.0));
          T *= mix(vec3(1.0), mix(vec3(mix(0.42, 1.12, smoothstep(0.95, 0.45, o))) * vec3(0.94, 0.97, 0.95), sz * top, smoothstep(0.0, 0.006, yol)), cam * smoothstep(1.0, 0.94, yan / 0.0225 * 0.82)); } }
      vec4 q = mTab[i]; if (q.w > 0.5) { bool ic = p.y > q.y + 0.0026 && length(p.xz - q.xz) < 0.0575; float t = q.y + (ic ? 0.0143 : 0.0125) - p.y; if (t > 0.0006) { float u = length(p.xz - q.xz + e * t); T *= ic ? smoothstep(0.0563 + t * 0.06, 0.0545 - t * 0.06, u) : smoothstep(0.0548, 0.0572 + t * 0.10, u); } } }   // tabağın içi: güneş kenarı aşarsa girer; altı: tabak örter
    float t = mDef.y + 0.0068 - p.y; if (t > 0.0009 && p.y < mDef.y - 0.0004) T *= smoothstep(-0.0004, 0.0008 + t * 0.10, defterU(p.xz + e * t));
    return T; }
  /** Dar aralıkta kalan yerin göğü az gördüğü: tabağın, defterin ve bardağın dibi */
  float masaOrtam(vec3 w) { vec3 p = (mTers * vec4(w, 1.0)).xyz; float a = 1.0; for (int i = 0; i < 5; i++) { vec4 q = mTab[i], b = mBar[i]; if (q.w > 0.5) { float u = length(p.xz - q.xz), y = p.y - q.y; if (y < 0.0025) a *= u < 0.0555 ? mix(0.16, 0.62, smoothstep(0.026, 0.0555, u)) : 1.0 - 0.38 * exp(-(u - 0.0555) / 0.010); } float v = length(p.xz - b.xz), k = p.y - b.y; if (k < 0.004 && k > -0.03) a *= (1.0 - 0.74 * exp(-max(v - 0.0185, 0.0) / 0.0062) * exp(-max(-k, 0.0) / 0.012)) * (1.0 - 0.22 * exp(-max(v - 0.0185, 0.0) / 0.022)); }
    float k = mDef.y - p.y; if (k > -0.001) a *= 1.0 - 0.45 * exp(-max(defterU(p.xz), 0.0) / 0.007) * exp(-max(k, 0.0) / 0.05); return a; }`;

/** Malzemenin gölgelendiricisine masanın ışığını katar. ek: güneşle çarpılacak GLSL ifadesi; ortam: dip karartması */
export function isikla(s, U, { ortam = true } = {}) {
  Object.assign(s.uniforms, U); const C = THREE.ShaderChunk.lights_fragment_begin;   // güneşin değeri alındığı yere eklenir; nokta ışıklarının döngüsü ondan önce gelir
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + MASA_ISIK).replace('#include <lights_fragment_begin>', C.replace(/getDirectionalLightInfo\([^)]*\);/, a => a + `
    #ifdef USE_FOG
      directLight.color *= masaGunes( vSisIsin + cameraPosition, ( vec4( directLight.direction, 0.0 ) * viewMatrix ).xyz );
    #endif
    `));
  if (ortam) s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
    #ifdef USE_FOG
      { float mo = masaOrtam( vSisIsin + cameraPosition ); reflectedLight.indirectDiffuse *= mo * vec3( 1.12, 0.97, 0.70 ); reflectedLight.indirectSpecular *= mo * mo; }   // tentenin altı: göğün mavisi kısılır, yerden seken ışık girer
    #endif`);
  return s;
}
/** Çayın içinden geçen güneş (dünya konumu, görüş yönü): arkadan vurunca bardak yanar. Malzemede 'us', 'kn' yoktur; ham güç döner (0…1), gölgeyi de bilir */
export const SUZME = /* glsl */`
  float suzme(vec3 bak, bool alir) { float k = 0.0;
    #if NUM_DIR_LIGHTS > 0
      vec3 gd = directionalLights[ 0 ].direction; float geri = max( dot( -bak, gd ), 0.0 ); k = 0.30 + 1.25 * geri * geri * geri;
      #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 ) && defined( USE_FOG )
        if ( alir ) { vec3 gw = ( vec4( gd, 0.0 ) * viewMatrix ).xyz; k *= golgeHesapla( vSisIsin + cameraPosition + gw * 0.03, gw ); }
      #endif
    #endif
    return k; }
  vec3 gunesRenk() {
    #if NUM_DIR_LIGHTS > 0
      return directionalLights[ 0 ].color;
    #else
      return vec3( 0.0 );
    #endif
  }`;
/**
 * Bardaktaki çayın rengi, ışın izlenerek: bakış camın önünde kırılır, çayın içinden geçer, arkada bir daha kırılır. Arkada tabağı, masayı ya da göğü ters görür; yol uzadıkça kızarır.
 * w: nokta, n: yüzü, v: bakış (kameradan noktaya), mer: bardağın dibinin ortası, sin: çayın altı ve üstü (dipten), E0: gölgede ak yüzün rengi, gl: güneş alıyor mu. SUZME'den sonra, main'den önce eklenir.
 */
export const CAY_ISIK = /* glsl */`
  vec3 cayGok(vec3 y) { vec3 r = vec3(0.30, 0.34, 0.40);
    #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
      r = textureCubeUV( envMap, envMapRotation * y, 0.22 ).rgb * envMapIntensity;
    #endif
    r = mix( vec3( dot( r, vec3( 0.3, 0.5, 0.2 ) ) ), r, 0.45 ) * vec3( 1.04, 1.0, 0.92 ); float a = atan( y.z, y.x ), uf = 0.075 + 0.045 * sin( a * 3.0 + 0.8 ) + 0.030 * sin( a * 7.0 + 2.1 ); return r * mix( 1.0, 0.30, smoothstep( 0.10, 0.52, y.y ) ) * mix( 0.40, 1.0, smoothstep( uf - 0.05, uf + 0.05, y.y ) ); }
  vec3 cayIsik(vec3 w, vec3 n, vec3 v, vec3 mer, vec2 sin2, vec3 E0, float gl) {
    const vec3 SG = vec3( 21.0, 88.0, 240.0 ); vec3 gun = gunesRenk() * gl, gw = vec3( 0.0, 1.0, 0.0 );
    #if NUM_DIR_LIGHTS > 0
      gw = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;
    #endif
    vec2 d = w.xz - mer.xz; float R = max( length( d ), 1e-4 ), y = w.y - mer.y; vec3 t = refract( v, n, 0.752 ); if ( dot( t, t ) < 0.1 ) t = v;
    float s = max( -2.0 * dot( d, t.xz ) / max( dot( t.xz, t.xz ), 1e-3 ), 0.0 ), alt = 0.0, ust = 0.0; if ( t.y < -1e-3 ) { float q = max( y - sin2.x, 0.0 ) / -t.y; if ( q < s ) { s = q; alt = 1.0; } } if ( t.y > 1e-3 ) { float q = max( sin2.y - y, 0.0 ) / t.y; if ( q < s ) { s = q; ust = 1.0; } }
    vec3 p2 = vec3( d.x + t.x * s, y + t.y * s, d.y + t.z * s ), n2 = alt > 0.5 ? vec3( 0.0, -1.0, 0.0 ) : ust > 0.5 ? vec3( 0.0, 1.0, 0.0 ) : normalize( vec3( p2.x / R, n.y, p2.z / R ) ), e = refract( t, -n2, 1.33 ); if ( dot( e, e ) < 0.1 ) e = reflect( t, n2 );
    float u = max( p2.y - 0.001, 0.0 ) / max( -e.y, 0.02 ), rr = length( p2.xz + e.xz * u ); vec3 ak = E0 + gun * 0.318 * max( gw.y, 0.0 ) * 0.8, yer = mix( vec3( 0.62, 0.57, 0.49 ), vec3( 0.150, 0.100, 0.062 ), smoothstep( 0.0550, 0.0585, rr ) ) * ak * ( 1.0 - 0.55 * smoothstep( 0.026, 0.018, rr ) );
    vec3 cev = mix( yer, cayGok( e ), smoothstep( -0.045, 0.015, e.y ) ); float fo = max( dot( e, gw ), 0.0 ); cev += gun * ( 0.42 * pow( fo, 48.0 ) + 0.030 * pow( fo, 5.0 ) );
    float ic = s * 0.42 + R * ( 1.05 - 0.55 * dot( n.xz, gw.xz ) ); vec3 r = cev * exp( -SG * s ) * vec3( 0.95, 0.88, 0.72 ) + ( gun * 0.040 + E0 * 0.08 ) * exp( -SG * ic ) * vec3( 1.0, 0.86, 0.6 );
    return r * 0.72 + ak * vec3( 0.020, 0.0050, 0.0016 ); }`;
/**
 * İnce belli bardağın camı. Ortası görünmez; kenarında kırılan ışık koyu bir şerit ve parlak ince bir çizgi olur, ağzı kalınlığıyla ışığı yakalar, kalın dibi çayın kızılını ve altındaki yüzü içine alır.
 * by: dipten yükseklik. Dönen: renk (önceden çarpılmış), örtme. CAY_ISIK'tan sonra eklenir.
 */
export const CAM_ISIK = /* glsl */`
  vec4 camIsik(vec3 v, vec3 n, float by, float on, vec3 E0, float gl) {
    vec3 gun = gunesRenk() * gl, gw = vec3( 0.0, 1.0, 0.0 );
    #if NUM_DIR_LIGHTS > 0
      gw = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;
    #endif
    float kn = 1.0 - abs( dot( n, v ) ), fr = 0.035 + 0.965 * pow( kn, 5.0 ), serit = smoothstep( 0.70, 0.93, kn ), yn = n.x * gw.z - n.z * gw.x, yanda = 0.22 + 0.78 * smoothstep( 0.1, 0.9, yn ), cizgi = smoothstep( 0.925, 0.985, kn ) * mix( 0.45, 1.0, on ) * yanda;
    vec3 ya = cayGok( reflect( v, n ) ), ki = cayGok( normalize( v - n * 0.85 + vec3( 0.0, 0.10, 0.0 ) ) ), ak = E0 + gun * 0.318 * max( gw.y, 0.0 ) * 0.8;
    float agiz = smoothstep( 0.0828, 0.0842, by ), a = 0.010 + 0.40 * serit * ( 1.0 - 0.6 * cizgi ) + 0.30 * agiz;
    vec3 r = ya * mix( fr, min( fr, 0.045 ) + 0.09 * yanda * fr, serit ) * mix( 0.6, 1.0, on ) + ki * ( 0.012 * serit + 0.62 * cizgi ) + ( ya * 0.30 + ki * 0.28 + gun * 0.05 ) * agiz + ak * vec3( 0.009, 0.013, 0.011 ) * serit; float ps = max( dot( reflect( v, n ), gw ), 0.0 ); r += gun * ( 2.6 * smoothstep( 0.9988, 0.9997, ps ) + 0.045 * pow( ps, 260.0 ) + 0.010 * pow( ps, 28.0 ) ) * mix( 0.35, 1.0, on );
    float dp = ( 1.0 - smoothstep( 0.0068, 0.0084, by ) ) * on; if ( dp > 0.0 ) { float h = clamp( by / 0.0078, 0.0, 1.0 ), ic = exp( -pow( ( h - 0.40 ) / 0.16, 2.0 ) ); vec3 kz = ak * vec3( 0.300, 0.034, 0.005 ) + gun * vec3( 0.42, 0.060, 0.008 ) * 0.10 * pow( max( dot( v, gw ), 0.0 ), 2.0 );
      vec3 dip = mix( ak * vec3( 0.20, 0.165, 0.125 ), kz, smoothstep( 0.42, 0.90, h ) ) * ( 1.0 - 0.72 * smoothstep( 0.30, 0.0, h ) ) + ic * ( ki * 0.16 + kz * 0.5 ); dip *= 1.0 - 0.35 * kn; r = mix( r, dip + ya * fr + ki * 0.25 * cizgi, dp ); a = mix( a, 0.93, dp ); }
    return vec4( r, clamp( a, 0.0, 1.0 ) ); }`;
