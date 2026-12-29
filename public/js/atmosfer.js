// Bütün malzemelerin paylaştığı ışık, sis ve gece ayarı.
// three.js'in hazır gölgelendirici parçaları burada bir kez değiştirilir; malzemelere tek tek dokunmak gerekmez.
// Bu dosya, ilk malzeme oluşturulmadan önce içe aktarılmalıdır.
import * as THREE from 'three'; import { YAPI_ISIK, YAPI_KOSE_BAS, YAPI_KOSE, YAPI_PIKSEL, TABLO_BAS, TABLO_RENK, TABLO_KOSE, TABLO_DUNYA } from './yapi-isik.js';

// Float32Array bilerek seçildi: three.js bunu kopyalamaz, bütün malzemeler aynı belleği okur.
//  0-2 güneş yönü (dünya) | 3 gece (0 gündüz, 1 gece) | 4 sis yoğunluğu | 5 sis yükseklik düşüşü | 6 zaman (sn) | 7 güneş saçılımı
export const evren = new Float32Array([0.4, 0.7, 0.3, 0, 0.000035, 0.0011, 0, 1]);
// ufuk rengi (3), güneş çevresi rengi (3)
export const sisRenk = new Float32Array([0.62, 0.72, 0.84, 1.0, 0.85, 0.62]);
// Gece yola düşen araba farları: araba başına 8 sayı: yer (3), güç (0 kapalı), yön (3), iki farın orta çizgiye uzaklığı. araba-model.js yazar
export const farD = new Float32Array(24);
// İş aracının ışıkları: dönen tepe lambası: yer (3), güç (0 kapalı), dönen ışığın yatay yönü (x, z), 2 boş; arkadaki çalışma lambası: yer (3), güç. hikaye/yonetmen.js yazar
export const tepeD = new Float32Array(12);
// Hikâye havası (hikaye/hava/kar.js, hava-ac.js, alet/direk.js, alet/ambulans.js yazar). Kodu yalnız hava açıkken derlenir (FOG_EXP2).
//  0 kar örtüsü | 1 örtüsüz yerin üst kotu | 2 karL'deki lamba sayısı (havadaki taneler için) | 3 karın gece parıltısı | 4-6 mavi tepe ışığının yeri, 7 gücü, 8-9 dönen ışığın yatay yönü | örtüsüz yer (köprü altı): 10-11 ortası, 12-13 boyunun yönü, 14 yarı boy, 15 yarı en
//  lamba haritası: 16-17 ortası, 18 1/eni (0 kapalı), 20 başlıkların ortak kotu | 19 ıslak taşın tek tek hesapladığı lamba sayısı (karL'nin başından)
export const karD = new Float32Array(24);
// En yakın sokak lambaları (en çok 6): yer (3), güç
export const karL = new Float32Array(24);
// 0 lamba haritası, 1 gürültü dokusu; ilk hava açılınca dolar. Dizi gibi davranan düz nesne: three dokuyu malzeme başına kopyalamaz
export const havaG = { 0: null, 1: null, length: 2 };
/** Yüzeyi karla örter: n dünya normali, yer dünya konumu. Dönüş: örtme payı 0…1. KAR_AZ: hareketli ya da korunaklı şeyler az tutar. krL: gürültü dokusunun kademesi, dallanmadan önce hesaplanır */
export const KAR_GLSL = /* glsl */`
  uniform float karD[24]; uniform float karL[24]; uniform sampler2D havaG[2]; float krD = 0.5, krL = 0.0; vec3 krLy = vec3(0.0, 1.0, 0.0);
  float karPay(vec3 n, vec3 yer) {
    if (n.y <= 0.0) return 0.0;   // aşağı ve yana bakan yüz kar tutmaz
    float d = krD = textureLod(havaG[1], (yer.xz + yer.y * vec2(0.53, -0.38)) * 0.053125, krL).r;
    #ifdef KAR_AZ
      float p = smoothstep(0.62, 0.96, n.y + (d - 0.55) * 0.75) * karD[0] * 0.85;
    #else
      float p = smoothstep(0.18, 0.52, n.y + (d - 0.5) * 0.36) * clamp(karD[0] * 1.6 - d * 0.6, 0.0, 1.0);
    #endif
    if (karD[14] > 0.0 && yer.y < karD[1]) { vec2 q = yer.xz - vec2(karD[10], karD[11]); float b = abs(dot(q, vec2(karD[12], karD[13]))) - karD[14], e = abs(dot(q, vec2(-karD[13], karD[12]))) - karD[15]; p *= smoothstep(-1.6, 0.6, max(b, e) + (d - 0.5) * 2.4); }
    return p;
  }
  vec3 karRenk(vec3 yer) { return vec3(0.46, 0.485, 0.53) * (0.86 + 0.16 * textureLod(havaG[1], yer.xz * 0.0065625, 0.0).g + 0.08 * krD); }
  // Yeri aydınlatan eş lamba: yönü krLy'ye yazar, uzaklığa göre gücünü döndürür (açı payı çağıranda)
  float krLamba(vec3 yer) {
    if (karD[18] <= 0.0) return 0.0; vec2 q = (yer.xz - vec2(karD[16], karD[17])) * karD[18]; float kn = 1.0 - smoothstep(0.43, 0.495, max(abs(q.x), abs(q.y))); if (kn <= 0.0) return 0.0;
    vec4 h = textureLod(havaG[0], q + 0.5, 0.0); vec3 l = vec3(h.x, h.a + karD[20] - yer.y, h.y); float l2 = dot(l, l); krLy = l * inversesqrt(max(l2, 0.04)); return h.b * kn / (l2 + 9.0);
  }`;
// Sokak lambaları mahalle mahalle söner: 0 hepsi yanar, 13,5 hepsi söner. Lamba noktaları, yol ve zemin parıltısı aynı sırayı kullanır
export const sonme = { value: 0 };
export const SONME_GLSL = `uniform float sonme; float lmh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float lmSira(vec2 p) { vec2 q = p / 620.0, i = floor(q); float en = 9.0, s = 0.0; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 c = i + vec2(float(a), float(b)), k = c + 0.15 + 0.7 * vec2(lmh(c), lmh(c + 7.3)); float u = length(q - k); if (u < en) { en = u; s = lmh(c + 3.1) * 3.4 + 13.0 - length((c + 0.5) * 620.0 - vec2(150.0, 60.0)) / 520.0; } } return clamp(s, 0.6, 13.0); }
  float yanik(vec2 p) {
  #if defined( FOG_EXP2 ) || ! defined( USE_FOG )
    if (sonme < 0.0) return smoothstep(-6.0, 6.0, distance(p, vec2(641.0, 417.0)) + 110.0 * lmh(floor(p / 31.0)) + 830.0 * sonme);   // eksi değer: pazar yerinin çevresinde elektrik kesiktir (-1: 800 m), sıfıra giderken ışıklar uzaktan yakına ev ev geri gelir
  #endif
    if (sonme <= 0.0) return 1.0; return clamp((lmSira(p) - sonme) * 9.0, 0.0, 1.0); }`;

for (const ad of ['basic', 'lambert', 'phong', 'standard', 'physical', 'points', 'sprite', 'dashed']) {
  const s = THREE.ShaderLib[ad];
  if (!s) continue;
  s.uniforms.evren = { value: evren }; s.uniforms.farD = { value: farD }; s.uniforms.tepeD = { value: tepeD }; s.uniforms.karD = { value: karD }; s.uniforms.karL = { value: karL }; s.uniforms.havaG = { value: havaG };
  s.uniforms.sisRenk = { value: sisRenk }; if (ad === 'standard' || ad === 'physical') Object.assign(s.uniforms, YAPI_ISIK);
}

const C = THREE.ShaderChunk;

// Birleşik yapı ağları (yapi-ag.js): köşe, yapının yerine çizelgeden taşınır; gölge haritasına yazan derinlik gölgelendiricisi de aynı kodu kullanır
THREE.ShaderLib.depth.uniforms.yapiTablo = YAPI_ISIK.yapiTablo; C.common += TABLO_BAS; C.color_vertex += TABLO_RENK;
for (const [ad, satir, ek] of [['project_vertex', 'vec4 mvPosition = vec4( transformed, 1.0 );', TABLO_KOSE], ['worldpos_vertex', 'vec4 worldPosition = vec4( transformed, 1.0 );', TABLO_DUNYA]]) { if (!C[ad].includes(satir)) throw new Error('atmosfer: ' + ad); C[ad] = C[ad].replace(satir, satir + ek); }

export const SIS_GLSL = /* glsl */`
  vec3 sisUygula(vec3 renk, vec3 isin, float kameraY) {
    float d = length(isin);
    vec3 yon = isin / max(d, 1e-3);
    float k = evren[5];
    // yükseklikle seyrelen sisin ışın boyunca birikimi
    float dy = isin.y * k;
    float katman = exp(-max(kameraY, 0.0) * k) * (abs(dy) > 1e-3 ? (1.0 - exp(-dy)) / dy : 1.0 - dy * 0.5);
    float yog = 1.0 - exp(-d * evren[4] * clamp(katman, 0.0, 6.0));
    float g = max(dot(yon, vec3(evren[0], evren[1], evren[2])), 0.0);
    vec3 sis = mix(vec3(sisRenk[0], sisRenk[1], sisRenk[2]), vec3(sisRenk[3], sisRenk[4], sisRenk[5]), pow(g, 6.0) * 0.75 * evren[7]);
    return mix(renk, sis, clamp(yog, 0.0, 1.0));
  }`;

C.fog_pars_vertex = /* glsl */`
#ifdef AYDINLATMA
  ${YAPI_KOSE_BAS}
#endif
#ifdef USE_FOG
  varying vec3 vSisIsin;
#endif`;
C.fog_vertex = /* glsl */`
#ifdef AYDINLATMA
  ${YAPI_KOSE('transformed')}
#endif
#ifdef USE_FOG
  vSisIsin = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;
#endif`;
C.fog_pars_fragment = /* glsl */`
uniform float evren[8];
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying vec3 vSisIsin; uniform float farD[24]; uniform float tepeD[12];
  uniform float sisRenk[6];
  ${SIS_GLSL}
  #ifdef FOG_EXP2
  ${KAR_GLSL}
  #endif
#endif`;
C.fog_fragment = /* glsl */`
#ifdef USE_FOG
  gl_FragColor.rgb = sisUygula(gl_FragColor.rgb, vSisIsin, cameraPosition.y);
#endif`;

// Sis karışımı doğrusal renkte yapılmalı: ton eşlemeden önceye al.
for (const ad of ['basic', 'lambert', 'phong', 'standard', 'physical', 'points', 'sprite']) {
  const s = THREE.ShaderLib[ad];
  s.fragmentShader = s.fragmentShader
    .replace('#include <fog_fragment>', '')
    .replace('#include <tonemapping_fragment>', '#include <fog_fragment>\n#include <tonemapping_fragment>');
}

// Kar örtüsü: rengi ve normali belli olmuş yüzey, ışık hesabından hemen önce karlanır
const KAR_ORT = /* glsl */`
#if defined( USE_FOG ) && defined( FOG_EXP2 ) && ! defined( KARSIZ )
  float krP = 0.0; vec3 krY = vSisIsin + cameraPosition; krL = log2( max( length( fwidth( krY.xz ) ), 1e-4 ) * 13.6 );
  if ( karD[ 0 ] > 0.0 ) {
    krP = karPay( vec3( 0.0, dot( normal, viewMatrix[ 1 ].xyz ), 0.0 ), krY );
    if ( krP > 0.0 ) {
      diffuseColor.rgb = mix( diffuseColor.rgb, karRenk( krY ), krP ); normal = normalize( mix( normal, viewMatrix[ 1 ].xyz, krP * 0.8 ) );
      #ifdef STANDARD
        roughnessFactor = mix( roughnessFactor, 0.82, krP ); metalnessFactor *= 1.0 - krP;
      #endif
      totalEmissiveRadiance = totalEmissiveRadiance * ( 1.0 - 0.66 * krP ) + diffuseColor.rgb * vec3( 0.86, 0.96, 1.2 ) * ( krP * karD[ 3 ] );   // yolun kendi lamba yamaları beyaz yüzeyde parlamasın; ışığı direkler verir
    }
  }
#endif
`;
for ( const ad of [ 'lights_physical_fragment', 'lights_lambert_fragment' ] ) C[ ad ] = KAR_ORT + C[ ad ];

// Gece projektörü: AYDINLATMA tanımlı malzemeler (simge yapılar) çevresindeki projektör ve lambalardan sıcak ışık alır (yapi-isik.js); CAM_ISIK pencereyi yakar.
C.emissivemap_pars_fragment += `
#ifdef AYDINLATMA
  ${YAPI_PIKSEL}
#endif`;
C.emissivemap_fragment += /* glsl */`
#ifdef AYDINLATMA_U
  { vec2 ayd = totalEmissiveRadiance.rg; totalEmissiveRadiance = vec3( 0.0 ); if ( evren[3] > 0.004 ) totalEmissiveRadiance = ( diffuseColor.rgb * vec3(1.0, 0.74, 0.44) * ayd.x * yapiIsigi( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ) + vec3(1.0, 0.72, 0.38) * ayd.y ) * evren[3]; }
#elif defined( AYDINLATMA )
  if ( evren[3] > 0.004 ) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.74, 0.44) * evren[3] * float(AYDINLATMA) * yapiIsigi( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
#endif
#ifdef CAM_ISIK
  totalEmissiveRadiance += vec3(1.0, 0.72, 0.38) * evren[3] * float(CAM_ISIK);
#endif`;

// Gölge: birinci yönlü ışığın yakın haritası oyuncuyu izler; ikinci ışık yalnızca bütün şehrin durağan gölge haritasını taşır.
// Koordinat köşede değil pikselde, sis ışınından bulunur: zayıf ekran kartında asıl yük köşe verisidir.
C.shadowmap_vertex = C.shadowmap_vertex.replace(/#if NUM_DIR_LIGHT_SHADOWS > 0[\s\S]*?#pragma unroll_loop_end\s*#endif/, '');
C.shadowmap_pars_vertex = C.shadowmap_pars_vertex.replace('varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];', '');
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];', 'uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];') + /* glsl */`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  // Donanımın kendi 2x2 yumuşatmasıyla tek örnek
  float golgeTek( sampler2DShadow harita, vec3 k, float sapma ) {
    #ifdef USE_REVERSED_DEPTH_BUFFER
      float z = k.z - sapma; if ( z <= 0.0 ) return 1.0;
    #else
      float z = k.z + sapma; if ( z >= 1.0 ) return 1.0;
    #endif
    return texture( harita, vec3( k.xy, z ) );
  }
  // Beş örnekli yumuşak kenar: yalnız üç gölge haritalı (en yüksek) düzeyde. GOLGE_TEK: uzak yüzeyde kenar bir pikselin altındadır, tek örnek yeter
  float golgeYumusak( sampler2DShadow harita, vec3 k, float sapma ) {
    #if NUM_DIR_LIGHT_SHADOWS > 2 && ! defined( GOLGE_TEK )
      vec2 t = 0.85 / vec2( textureSize( harita, 0 ) ); float d = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 1.5708; vec2 a = vec2( cos( d ), sin( d ) ) * t, b = vec2( -a.y, a.x );
      return ( golgeTek( harita, k, sapma ) + golgeTek( harita, k + vec3( a, 0.0 ), sapma ) + golgeTek( harita, k - vec3( a, 0.0 ), sapma ) + golgeTek( harita, k + vec3( b, 0.0 ), sapma ) + golgeTek( harita, k - vec3( b, 0.0 ), sapma ) ) * 0.2;
    #else
      return golgeTek( harita, k, sapma );
    #endif
  }
  float golgeHesapla( vec3 yer, vec3 n ) {
    float g = 1.0, g2 = 1.0, d2 = 1.0;
    #if NUM_DIR_LIGHT_SHADOWS > 2 && ! defined( GOLGE_TEK )
      vec3 k2 = ( directionalShadowMatrix[ 2 ] * vec4( yer + n * directionalLightShadows[ 2 ].shadowNormalBias, 1.0 ) ).xyz; vec2 e2 = abs( k2.xy - 0.5 ) * 2.0; d2 = tepeD[ 7 ] > 0.0 ? 1.0 : smoothstep( 0.82, 0.97, max( e2.x, e2.y ) );   // lamba yakın haritayı ödünç aldıysa güneş onu okumaz
      if ( d2 < 1.0 ) g2 = golgeYumusak( directionalShadowMap[ 2 ], k2, directionalLightShadows[ 2 ].shadowBias );
    #endif
    if ( d2 > 0.0 ) {
      vec3 k0 = ( directionalShadowMatrix[ 0 ] * vec4( yer + n * directionalLightShadows[ 0 ].shadowNormalBias, 1.0 ) ).xyz;
      vec2 e = abs( k0.xy - 0.5 ) * 2.0; float disari = smoothstep( 0.86, 0.98, max( e.x, e.y ) );
      if ( disari < 1.0 ) g = golgeYumusak( directionalShadowMap[ 0 ], k0, directionalLightShadows[ 0 ].shadowBias );
      #if NUM_DIR_LIGHT_SHADOWS > 1
        if ( disari > 0.0 ) {
          vec3 k1 = ( directionalShadowMatrix[ 1 ] * vec4( yer + n * directionalLightShadows[ 1 ].shadowNormalBias, 1.0 ) ).xyz;
          g = mix( g, all( lessThan( abs( k1.xy - 0.5 ), vec2( 0.498 ) ) ) ? golgeTek( directionalShadowMap[ 1 ], k1, directionalLightShadows[ 1 ].shadowBias ) : 1.0, disari );
        }
      #else
        g = mix( g, 1.0, disari );
      #endif
    }
    return mix( g2, g, d2 );
  }
  // Elde ya da askıda duran tek lambanın gölgesi (hikaye/alet/lamba-golge.js): yakın harita ödünç alınır, lambadan dik aşağı bakan çok geniş açılı bir kamerayla çizilir. Lambadan yukarıda ve haritanın dışında kalan yer gölgesizdir
  float lambaGolgesi( vec3 yer, vec3 n ) {
    #if NUM_DIR_LIGHT_SHADOWS > 2
      vec4 q = directionalShadowMatrix[ 2 ] * vec4( yer + n * 0.008, 1.0 ); if ( q.w < 0.06 ) return 1.0; vec3 k = q.xyz / q.w; vec2 e = abs( k.xy - 0.5 ) * 2.0; float d = smoothstep( 0.90, 0.99, max( e.x, e.y ) ); if ( d >= 1.0 ) return 1.0;
      return mix( golgeYumusak( directionalShadowMap[ 2 ], k, -0.00025 ), 1.0, d );
    #else
      return 1.0;
    #endif
  }
#endif`;
C.lights_fragment_begin = C.lights_fragment_begin.replace(
  /#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/,
  /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  {
    DirectionalLight gunes = directionalLights[ 0 ];
    getDirectionalLightInfo( gunes, directLight );
    #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 ) && defined( USE_FOG )
      #ifdef AGAC_GOLGE   // yaprak arkadan gelen ışığı da geçirir: gölge iki yüzde de okunur (agac.js)
      if ( receiveShadow )
      #else
      if ( receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 )
      #endif
        directLight.color *= golgeHesapla( vSisIsin + cameraPosition, ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );
    #endif
    #if defined( BULUT_GOLGE ) && defined( USE_FOG )
      directLight.color *= bulutGolgesi( vSisIsin + cameraPosition );
    #endif
    RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  }
  #ifdef USE_FOG
    // Kısa far: üstü kesik, sağ yanı biraz yukarı kalkık ışık kümesi; yalnız gece ve yakında arabanın farı açıkken çalışır
    if ( evren[ 3 ] > 0.03 ) for ( int i = 0; i < 24; i += 8 ) if ( farD[ i + 3 ] > 0.0 ) {
      vec3 fv = vSisIsin + cameraPosition - vec3( farD[ i ], farD[ i + 1 ], farD[ i + 2 ] ), fy = vec3( farD[ i + 4 ], farD[ i + 5 ], farD[ i + 6 ] ); float fi = dot( fv, fy ), f2 = dot( fv, fv );
      if ( fi > 0.15 && f2 < 4900.0 ) {
        vec3 fs = normalize( vec3( - fy.z, 0.0, fy.x ) ), yn = - fv * inversesqrt( f2 ); float yan = dot( fv, fs ), ya = farD[ i + 7 ]; vec2 fa = vec2( yan - ya, yan + ya ) / fi, fk = 0.4 * exp( - fa * fa * 11.0 ) + 0.5 * exp( - fa * fa * 2.2 ); float fe = dot( fv, cross( fs, fy ) ) / fi, kes = mix( 0.012, 1.0, smoothstep( 0.012, -0.022, fe - clamp( yan / fi, 0.0, 0.25 ) * 0.16 ) );
        float fd = abs( fe ) / 0.035, ay = 11000.0 * ( fk.x + fk.y ) * kes / ( 1.0 + fd * fd * fd ) / f2 * farD[ i + 3 ] * evren[ 3 ] * smoothstep( 4900.0, 1600.0, f2 ); directLight.direction = ( viewMatrix * vec4( yn, 0.0 ) ).xyz; directLight.color = vec3( 1.0, 0.94, 0.83 ) * min( ay / ( 1.0 + ay * max( dot( geometryNormal, directLight.direction ), 0.0 ) * 0.2 ), 40.0 );
        if ( dot( directLight.direction, geometryNormal ) > 0.0 ) { directLight.direction = normalize( directLight.direction + geometryNormal * 0.03 ); RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }
      }
    }
    if ( tepeD[ 11 ] > 0.0 && evren[ 3 ] > 0.03 ) {   // çalışma lambası: aracın arkasını, kabı ve başındaki kişiyi aydınlatan geniş, sıcak ışık
      vec3 cv = vSisIsin + cameraPosition - vec3( tepeD[ 8 ], tepeD[ 9 ], tepeD[ 10 ] ); float c2 = dot( cv, cv );
      if ( c2 < 196.0 ) { vec3 cn = cv * inversesqrt( max( c2, 0.04 ) ); directLight.direction = ( viewMatrix * vec4( - cn, 0.0 ) ).xyz; directLight.color = vec3( 1.0, 0.86, 0.66 ) * 15.0 * smoothstep( -0.35, 0.75, - cn.y ) / ( c2 + 1.6 ) * tepeD[ 11 ] * evren[ 3 ] * smoothstep( 196.0, 60.0, c2 );
        #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 )
          if ( tepeD[ 7 ] > 0.0 && receiveShadow && dot( directLight.direction, geometryNormal ) > 0.0 ) directLight.color *= mix( 1.0, lambaGolgesi( vSisIsin + cameraPosition, ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz ), tepeD[ 7 ] ); if ( tepeD[ 7 ] > 0.5 ) reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( 1.0, 0.82, 0.60 ) * ( 0.75 - 0.35 * ( vec4( geometryNormal, 0.0 ) * viewMatrix ).y ) * tepeD[ 11 ] * evren[ 3 ] * smoothstep( 196.0, 60.0, c2 ) / ( c2 + 3.0 );   // yerden seken ışık: gölgede kalan yüz büsbütün kararmaz
        #endif
        if ( dot( directLight.direction, geometryNormal ) > 0.0 ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }
    }
    // Tepe lambası: sırt sırta iki kehribar ışık kümesi döner, cepheleri ve yolu yalar
    if ( tepeD[ 3 ] > 0.0 && evren[ 3 ] > 0.03 ) {
      vec3 tv = vSisIsin + cameraPosition - vec3( tepeD[ 0 ], tepeD[ 1 ], tepeD[ 2 ] ); float t2 = dot( tv, tv );
      if ( t2 < 3600.0 ) {
        vec3 tn = tv * inversesqrt( max( t2, 0.01 ) ); float tc = abs( dot( tn.xz, vec2( tepeD[ 4 ], tepeD[ 5 ] ) ) ), ty = exp( ( tc - 1.0 ) * 26.0 ) + 0.10 * exp( ( tc - 1.0 ) * 4.0 );
        directLight.direction = ( viewMatrix * vec4( - tn, 0.0 ) ).xyz; directLight.color = vec3( 1.0, 0.43, 0.06 ) * min( 520.0 * ty / ( t2 + 5.0 ) * tepeD[ 3 ] * evren[ 3 ] * smoothstep( 3600.0, 900.0, t2 ), 30.0 );
        if ( dot( directLight.direction, geometryNormal ) > 0.0 ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
      }
    }
  #endif
  #if defined( USE_FOG ) && defined( FOG_EXP2 )
  {
    // Sokak lambaları ve ambulansın mavi ışığı. Yaygın ışık hepsinden toplanıp bir kez yansıtılır; parlama yalnız en güçlü ışıktan hesaplanır (göz ayırmaz, hesap altıda bire iner). KAR_TAM: ıslak taş, her ampul ayrı parlar. Kar mattır, parlamaz
    vec3 krG = vSisIsin + cameraPosition, krN = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz, krI = vec3( 0.0 ), krK = vec3( 0.0, 1.0, 0.0 ), krC = vec3( 0.0 ); float krB = 0.0;
    #if defined( KAR_TAM ) && defined( STANDARD )
      vec3 krV = -normalize( vSisIsin ); float kra = pow( material.roughness, 4.0 );   // aynı parlama eğrisinin kısa yazılışı (D / (4 LH² (pürüz + 0,5)))
      #define KAR_PAR( YON, R ) { vec3 krh = normalize( YON + krV ); float krn_ = max( dot( krN, krh ), 0.0 ), krl_ = max( dot( YON, krh ), 0.12 ), krq = krn_ * krn_ * ( kra - 1.0 ) + 1.0; reflectedLight.directSpecular += R * material.specularColor * ( 0.0796 * kra / ( krq * krq * krl_ * krl_ * ( material.roughness + 0.5 ) ) ); }
    #else
      #define KAR_PAR( YON, R ) { float krb = R.r + R.g + R.b; if ( krb > krB ) { krB = krb; krK = YON; krC = R; } }
    #endif
    #define KAR_ISIK( YON, RENK ) { vec3 kyy = YON; float knl = dot( kyy, krN ); if ( knl > 0.0 ) { vec3 krr = ( RENK ) * knl; krI += krr; KAR_PAR( kyy, krr ) } }
    vec3 krY2 = vec3( 0.0 ); 
    #ifdef KAR_TAM
      float krW = 0.0;
    #else
      float krW = krLamba( krG ) * smoothstep( 0.02, 0.75, krLy.y );
    #endif   // krY2: yerdeki karın geri verdiği ışık; lambaya dönük olmayan yan yüzler de onunla aydınlanır
    if ( krW > 0.001 ) { krY2 = vec3( 1.0, 0.72, 0.44 ) * ( krW * krLy.y * karD[ 0 ] * 0.24 * ( 1.0 - krN.y ) ); KAR_ISIK( krLy, vec3( 1.0, 0.7, 0.4 ) * krW ) }
    #ifdef KAR_TAM   // ıslak taş ampulleri tek tek görür (7. görev); öteki yüzeyler haritadan okur
    for ( int i = 0; i < 6; i ++ ) { if ( float( i ) >= karD[ 19 ] ) break;
      vec3 lv = vec3( karL[ i * 4 ], karL[ i * 4 + 1 ], karL[ i * 4 + 2 ] ) - krG; float l2 = dot( lv, lv ), le = 120.0 + 1480.0 * karL[ i * 4 + 3 ]; if ( l2 > le ) continue; lv *= inversesqrt( max( l2, 0.04 ) );   // le: ışığın erimi gücüyle artar
      KAR_ISIK( lv, vec3( 1.0, 0.7, 0.4 ) * ( 430.0 * smoothstep( 0.02, 0.75, lv.y ) / ( l2 + 9.0 ) * karL[ i * 4 + 3 ] * smoothstep( le, le * 0.31, l2 ) ) )
    }
    #endif
    if ( karD[ 7 ] > 0.0 ) {   // mavi tepe ışığı: karda uzağa yayılır
      vec3 mv = vec3( karD[ 4 ], karD[ 5 ], karD[ 6 ] ) - krG; float m2 = dot( mv, mv );
      if ( m2 < 2500.0 ) { mv *= inversesqrt( max( m2, 0.01 ) ); float mc = abs( dot( mv.xz, vec2( karD[ 8 ], karD[ 9 ] ) ) ) - 1.0; KAR_ISIK( mv, vec3( 0.0, 0.34, 1.0 ) * min( 560.0 * ( exp( mc * 18.0 ) + 0.16 * exp( mc * 3.0 ) ) / ( m2 + 6.0 ) * karD[ 7 ] * evren[ 3 ] * smoothstep( 2500.0, 700.0, m2 ), 26.0 ) ) }
    }
    #if defined( KAR_TAM ) && defined( STANDARD )
      reflectedLight.directSpecular /= 1.0 + 0.3 * max( reflectedLight.directSpecular.r, reflectedLight.directSpecular.g );   // karşıdan gelen far ıslak taşı bembeyaz yakmasın
    #endif
    #ifdef STANDARD
      reflectedLight.directDiffuse += ( krI + krY2 ) * BRDF_Lambert( material.diffuseContribution );
      #if ! defined( KAR_TAM ) && ! defined( KAR_DUZ )
        #ifndef KARSIZ
          krC *= 1.0 - krP; krB *= 1.0 - krP;   // karlı yüzeyde parlama hiç hesaplanmaz
        #endif
        if ( krB > 0.02 ) reflectedLight.directSpecular += krC * BRDF_GGX( ( viewMatrix * vec4( krK, 0.0 ) ).xyz, geometryViewDir, geometryNormal, material );
      #endif
    #else
      reflectedLight.directDiffuse += ( krI + krY2 ) * BRDF_Lambert( diffuseColor.rgb );
    #endif
  }
  #endif
#endif`);
/** Hacimli bulutun yere düşen gölgesi: x, z kayması, 1/alan, güç, ışığın yatay eğimi (x, z). Her kare güncellenir. */
/** Şehir dokusunun tonu: açık renkleri bastırır, orta tonları koyultur, doygunluğu artırır (doğrusal renkte) */
export const TON_GLSL = 'vec3 koyult(vec3 r, float us, float k, float dy) { r = pow(max(r, vec3(1e-4)), vec3(us)) * k; return max(mix(vec3(dot(r, vec3(0.2126, 0.7152, 0.0722))), r, dy), 0.0); }';
export const bulutG = new Float32Array(6);
/** Bulut gölgesinin payı: 1 olağan, 0 gölgesiz. Ara sahneler şehri güneşe çıkarmak için kısar. */
export const bulutKat = { value: 1 };
/** Bulut gölgesini bütün ışık alan malzemelere açar; malzemeler derlenmeden önce çağrılmalı. three dizi ve dokuları malzeme başına kopyalar; dizi gibi davranan düz nesne kopyalanmadan paylaşılır. */
export function bulutGolgeAc(doku, taban) {
  for (const ad of ['lambert', 'phong', 'standard', 'physical']) { const u = THREE.ShaderLib[ad].uniforms; u.bulutG = { value: bulutG }; u.bulutGolgeD = { value: { 0: doku, length: 1 } }; }
  C.shadowmap_pars_fragment = /* glsl */`
#define BULUT_GOLGE
uniform sampler2D bulutGolgeD[ 1 ]; uniform float bulutG[ 6 ];
float bulutGolgesi( vec3 yer ) {
  vec2 q = yer.xz + vec2( bulutG[ 4 ], bulutG[ 5 ] ) * max( ${taban.toFixed(1)} - yer.y, 0.0 ) - vec2( bulutG[ 0 ], bulutG[ 1 ] );
  return mix( 1.0, texture2D( bulutGolgeD[ 0 ], q * bulutG[ 2 ] ).r, bulutG[ 3 ] * 0.7 * ( 1.0 - smoothstep( ${taban.toFixed(1)}, ${(taban + 500).toFixed(1)}, yer.y ) ) );
}
` + C.shadowmap_pars_fragment;
}
if (!C.lights_fragment_begin.includes('DirectionalLight gunes') || !C.shadowmap_pars_fragment.includes('uniform mat4 directionalShadowMatrix')) console.error('Gölge yaması uygulanamadı: three.js sürümü değişmiş olabilir.');
// Ortam ışığının yayınık payı yarım küre ışığından gelir; yansıma payı tam güçte kalır (metal, cam ve kurşun gökyüzünü gösterir).
C.lights_fragment_maps = C.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', 'irradiance += getIBLIrradiance( geometryNormal ) * 0.4;').replace('radiance += iblRadiance;', 'radiance += iblRadiance * ( 0.35 + 0.65 * smoothstep( -0.35, 0.25, dot( ( vec4( reflect( - geometryViewDir, geometryNormal ), 0.0 ) * viewMatrix ).xyz, vec3( 0.0, 1.0, 0.0 ) ) ) );');
if (!C.lights_fragment_maps.includes('* 0.4;')) console.error('Yansıma yaması uygulanamadı');
// Simge yapıların yüzeyi: dünya konumuna bağlı geniş ton farkı, doku tekrarını kırar
C.color_pars_fragment += `
#ifdef AYDINLATMA_U
  uniform sampler2D ysDoku;
#endif`;
C.color_fragment += `
#if defined( AYDINLATMA_U ) && defined( USE_FOG )
  { vec3 yk = vSisIsin + cameraPosition; float yn = texture2D( ysDoku, vec2( yk.x + yk.z * 0.83, yk.y * 1.1 + yk.z * 0.21 ) * 0.011 ).r * 0.55 + texture2D( ysDoku, vec2( yk.x * 0.9 - yk.z, yk.y * 0.28 + yk.x * 0.1 ) * 0.052 ).g * 0.45; diffuseColor.rgb *= 0.8 + 0.4 * yn; }
#endif`;
/** Köşede aydınlatılan özel gölgelendiriciler için ışık (dünya uzayı) */
export const isik = { yon: { value: new THREE.Vector3(0.4, 0.7, 0.3) }, renk: { value: new THREE.Color(1, 1, 1) }, gok: { value: new THREE.Color(1, 1, 1) }, yer: { value: new THREE.Color(0.4, 0.4, 0.4) } };

// Güneşin yüksekliğine göre ışık ve gökyüzü renkleri. saat: 0-24
export function gunHesapla(saat) {
  const a = (saat - 12.6) / 12 * Math.PI;                      // Konya'da güneş yaklaşık 12:50'de tepede; bahar günü
  const enlem = 37.87 * Math.PI / 180, egim = 8 * Math.PI / 180;
  const y = Math.sin(enlem) * Math.sin(egim) + Math.cos(enlem) * Math.cos(egim) * Math.cos(a);
  const dogu = -Math.cos(egim) * Math.sin(a);
  const kuzey = Math.cos(enlem) * Math.sin(egim) - Math.sin(enlem) * Math.cos(egim) * Math.cos(a);
  const gunes = new THREE.Vector3(dogu, y, -kuzey).normalize();
  const s = (a0, b0, t) => { t = Math.min(1, Math.max(0, (t - a0) / (b0 - a0))); return t * t * (3 - 2 * t); };
  const gunduz = s(-0.09, 0.2, y), alcak = s(-0.12, 0.02, y) * (1 - s(0.1, 0.42, y)), gece = 1 - s(-0.12, 0.06, y);
  const kar = (...r) => { const c = new THREE.Color(0, 0, 0); for (const [h, w] of r) { const k = new THREE.Color(h); c.r += k.r * w; c.g += k.g * w; c.b += k.b * w; } return c; };
  const isik = gunes.clone();
  if (y < 0.03) isik.set(-0.35, 0.62, 0.45).normalize();       // gece: ay ışığı
  return {
    saat, gunes, isik, gunduz, alcak, gece,
    isikRenk: gece > 0.75 ? new THREE.Color('#8fa8d8') : kar(['#fff3df', gunduz * (1 - alcak * 0.75)], ['#ffae6e', alcak]),
    isikGuc: gece > 0.75 ? 0.35 : 3.1 * Math.max(s(-0.02, 0.22, y), 0.12),
    gokUst: kar(['#1f58ac', gunduz * (1 - alcak * 0.55)], ['#2c567c', alcak * 0.55], ['#050a18', gece]),
    ufuk: kar(['#8fb2d6', gunduz * (1 - alcak)], ['#e8b273', alcak * 0.78], ['#141d33', gece]),
    gunesCevre: kar(['#ffe9c4', gunduz * (1 - alcak)], ['#ffa04c', alcak * 0.9], ['#1a2440', gece]),
    yer: kar(['#7c7467', gunduz], ['#6b5040', alcak * 0.4], ['#0e1322', gece]),
    ortamGuc: 0.35 + 1.05 * gunduz
  };
}

export function evrenAyarla(g, sisYogunluk = 0.000035) {
  evren[0] = g.gunes.x; evren[1] = g.gunes.y; evren[2] = g.gunes.z; evren[3] = g.gece; evren[4] = sisYogunluk; evren[7] = 1 - g.gece * 0.8;
  sisRenk.set([g.ufuk.r, g.ufuk.g, g.ufuk.b, g.gunesCevre.r, g.gunesCevre.g, g.gunesCevre.b]);
}
