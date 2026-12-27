// Masadakilerin elleri: yüzleri ve bedenleri görünmez, elleri görünür. İşçinin iskeleti ve ağı kullanılır; ağdan yalnız ön kol ile el çizilir (dirsekten yukarısı hiç yoktur).
// Eldivenin yerini çıplak el alır: boğum kırışığı, tırnak, yüzük; kol ağzı kişiye göredir. Yeni gölgelendirici bir tanedir, üç kişi onu paylaşır.
//   const e = new MasaEli('mudur', { isci: d.isci, isle: d.isle });  grup.add(e.grup);  e.otur(x, y, z, bas);  e.el('sag', yer, { avuc, boru, sik, r, parmak });  her karede e.adim(dt)
import * as THREE from 'three'; import { Isci } from '../isci/isci.js'; import { isciMalzeme, isciGolge } from '../isci/isci-malzeme.js'; import { PARMAK, BASPARMAK, parmakYol, elNokta, K } from '../isci/isci-durus.js'; import { bedenEk } from './beden.js';
const VK = (l = [0, 0, 0]) => new THREE.Vector3(...l), A = VK(), B = VK(), D = value => ({ value }), f = v => v.toFixed(5), koy = (s, a, b) => { if (!s.includes(a)) throw new Error('el malzemesi: ' + a.slice(0, 40)); return s.replace(a, b); };
/** Tırnağın yeri: parmağın son boğumunun sırtı. [u, m] düzleminde yön ve orta; başparmakta üç boyutlu */
const TIRNAK = PARMAK.map(p => { const n = parmakYol(p), a = n[2], b = n[3], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { o: [a[0] + t[0] * L * 0.72, a[1] + t[1] * L * 0.72, p.f], t: [t[0], t[1], 0], n: [t[1], -t[0], 0], en: p.L[0] > 0.04 ? 0.0056 : 0.0046, boy: p.L[0] > 0.04 ? 0.0066 : 0.0054 }; });
{ const a = BASPARMAK[1], b = BASPARMAK[2], d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), t = d.map(v => v / L), h = [0.10, -0.62, 0.78], k = h[0] * t[0] + h[1] * t[1] + h[2] * t[2], n = h.map((v, i) => v - k * t[i]), N = Math.hypot(...n); TIRNAK.push({ o: a.map((v, i) => v + t[i] * L * 0.80), t, n: n.map(v => v / N), en: 0.0068, boy: 0.0078 }); }
/** Boğumların u yeri: kök ve iki eklem; sırtta enine kırışık */
const BOGUM = PARMAK.map(p => parmakYol(p).slice(0, 3).map(q => q[0]));
const vec = l => `vec3(${l.map(f).join(', ')})`;
const DERI_BAS = /* glsl */`
uniform vec3 eDeri, eKol, eManset; uniform vec4 eIs, eTel; // eIs: kir, yaş, yüzük, kol dokusu
float iTirnak(vec3 e, vec3 o, vec3 t, vec3 n, vec2 b, out float ay) { vec3 d = e - o; float a = dot(d, t), h = dot(d, n), w = dot(d, cross(t, n)); vec2 q = abs(vec2(w, a)) / b; float r = pow(pow(q.x, 3.2) + pow(q.y, 3.2), 0.3125); ay = a / b.y; return smoothstep(1.06, 0.94, r) * smoothstep(0.0006, 0.0022, h); }
float iBogum(vec3 e) { float s = 0.0; ${PARMAK.map((p, i) => `if (abs(e.z - ${f(p.f)}) < 0.0112) { ${BOGUM[i].map((u, k) => `s = max(s, exp(-pow((e.x - ${f(u + (k ? 0.001 : -0.004))}) / ${f(k ? 0.0062 : 0.0095)}, 2.0)) * ${k ? '1.0' : '0.45'});`).join(' ')} }`).join(' else ')} return s * smoothstep(0.004, -0.003, e.y - 0.10 * max(0.0, e.x - 0.10)); }
float iDeriH(vec3 p) { vec3 e = iElT(p); float b = iBogum(e), k = sin(e.x * 1750.0 + 1.6 * sin(e.z * 520.0) + 2.0 * iG(p * 260.0)); return -0.00028 * b * (0.5 + 0.5 * k) * (0.6 + eIs.y) + 0.00016 * iG(p * vec3(520.0, 760.0, 520.0)) + 0.00012 * iG(p * 1500.0) + 0.0006 * eIs.y * smoothstep(0.35, 0.75, iG(vec3(e.x * 26.0, 3.0, e.z * 150.0))) * smoothstep(0.004, -0.004, e.y) * smoothstep(0.10, 0.06, e.x); }
`;
const BOYA6 = /* glsl */`{ vec3 e = iElT(p); float bg = iBogum(e), ic = smoothstep(-0.003, 0.006, e.y), ay = 0.0, tr = 0.0, a1;
    vec3 dr = eDeri * (0.86 + 0.22 * n1 + 0.10 * n2); dr = mix(dr, eDeri * vec3(1.16, 0.80, 0.70), 0.55 * bg + 0.40 * smoothstep(0.150, 0.190, e.x) + 0.25 * ic); dr = mix(dr, eDeri * vec3(1.10, 0.98, 0.92), ic * 0.5);
    float lk = smoothstep(0.62, 0.74, iG(p * 170.0)) * smoothstep(0.004, -0.004, e.y) * eIs.y; dr *= 1.0 - 0.34 * lk;                                                                  // yaşın lekeleri
    dr *= mix(0.50, 1.0, smoothstep(-0.004, 0.022, e.x)); /* kol ağzının dibi */ dr *= 1.0 - 0.42 * bg * (0.5 + 0.5 * sin(e.x * 1750.0 + 1.6 * sin(e.z * 520.0) + 2.0 * iG(p * 260.0)));
    ${TIRNAK.map(t => `a1 = 0.0; { float q = iTirnak(e, ${vec(t.o)}, ${vec(t.t)}, ${vec(t.n)}, vec2(${f(t.en)}, ${f(t.boy)}), a1); if (q > tr) { tr = q; ay = a1; } }`).join('\n    ')}
    vec3 tk = mix(eDeri * vec3(1.42, 1.06, 0.94), vec3(0.62, 0.52, 0.42), smoothstep(0.62, 0.78, ay)); tk = mix(tk, eDeri * vec3(1.6, 1.36, 1.24), smoothstep(-0.62, -0.80, ay) * 0.7); dr = mix(dr, tk, tr); dr *= 1.0 - 0.55 * smoothstep(0.02, 0.5, tr) * smoothstep(0.98, 0.5, tr);
    float kr = eIs.x * (smoothstep(0.35, 0.8, n2) * 0.45 + 0.8 * smoothstep(0.75, 0.95, ay) * tr + 0.7 * bg * (1.0 - n1)); dr = mix(dr, vec3(0.030, 0.026, 0.022), clamp(kr, 0.0, 0.85));   // işçinin elinde yağ, tırnağın altında kir
    iRenk = dr; iPuruz = mix(0.56 - 0.10 * ic, 0.24, tr); iTuy = 0.35; S = 0.0;
    float yz = eIs.z * smoothstep(0.0024, 0.0020, abs(e.x - ${f(PARMAK[2].u + 0.021)})) * step(abs(e.z - ${f(PARMAK[2].f)}), 0.0125); if (yz > 0.5) { iRenk = vec3(0.62, 0.40, 0.13); iMetal = 1.0; iPuruz = 0.22; iTuy = 0.0; } }`;
/** Parmak uçları: son kemikten uca (kemiğin takımında). 0 işaret … 3 serçe, 4 baş */
const UCY = [-1, 1].map(s => [...PARMAK.map(p => { const n = parmakYol(p); return VK(elNokta(s, n[3][0], n[3][1], p.f)).sub(VK(elNokta(s, n[2][0], n[2][1], p.f))); }), VK(elNokta(s, ...BASPARMAK[2])).sub(VK(elNokta(s, ...BASPARMAK[1])))]);
/** İşçinin parmak ucunun dünyadaki yeri */
export function ucYeri(isci, yan, p, o = VK()) { const i = yan === 'sag' ? 1 : 0; isci.iskelet.update(); isci.grup.updateWorldMatrix(true, false); return o.copy(UCY[i][p]).applyMatrix4(isci.iskelet.zincir[p === 4 ? K.parmak[i][13] : K.parmak[i][p * 3 + 2]]).applyMatrix4(isci.grup.matrixWorld); }
/** Parmak uçlarıyla tutar: uc'taki parmakların ortası noktaya gelir. Avucun yeri her karede ölçülüp düzeltilir; isci.adim'dan ÖNCE çağrılır. durum: boş nesne ile başlar */
export function ucla(isci, yan, nokta, { uc = [0, 4], parmak = null, ...o } = {}, durum) { if (durum.once) { ucYeri(isci, yan, uc[0], A); for (const q of uc.slice(1)) A.add(ucYeri(isci, yan, q, B)); A.divideScalar(uc.length); A.subVectors(durum.once, A); if (A.length() < 0.3) durum.of.addScaledVector(A, 0.85).clampLength(0, 0.28); } else durum.of = VK(); isci.elHedef(yan, B.copy(nokta).add(durum.of), o); if (parmak) bedenEk(isci).parmaklar(yan, parmak); (durum.once ||= VK()).copy(nokta); }

/** Kişiler: deri, kol kumaşı, kol ağzı; is: [kir, yaş, yüzük, kol dokusu (0 dimi, 1 çizgili gömlek)] */
export const ELLER = {
  mudur: { deri: '#b98a6c', kol: '#141824', manset: '#d9d6cc', is: [0, 1, 1, 0] }, cemal: { deri: '#8e5f42', kol: '#1b2536', manset: '#151d2b', is: [0.75, 0.8, 0, 0] }, tuncay: { deri: '#c39474', kol: '#8fa3b4', manset: '#a9bac8', is: [0, 0.15, 0, 1] }, nermin: { deri: '#c79a7c', kol: '#4a2430', manset: '#4a2430', is: [0, 0.1, 0, 0] } };
/** Elde ya da kucakta duran telefonun ekranı: soğuk, küçük bir ışık. eTel: dünyadaki yeri, gücü (0: yok). Oyunun ışık listesine girmez, yalnız bu malzemelere işlenir */
export const TEL_ISIK = 'if (eTel.w > 0.0) { vec3 tl = (viewMatrix * vec4(eTel.xyz, 1.0)).xyz + vViewPosition; float tu = dot(tl, tl); outgoingLight += diffuseColor.rgb * vec3(0.20, 0.42, 1.0) * eTel.w * max(dot(normal, tl) / sqrt(tu), 0.0) / (1.0 + tu * 260.0); }';
export function elMalzeme(u, doku) {
  const m = isciMalzeme(u, doku, false), ana = m.onBeforeCompile; m.name = 'masa-eli'; m.customProgramCacheKey = () => 'masa-eli-5'; m.onBeforeCompile = s => {
    ana(s); let q = koy(s.fragmentShader, 'iBoya(); diffuseColor', `if (iElT(vB).x < ${f(KESIK)}) discard; iBoya(); diffuseColor`); /* kolun ucu düz kesilir: üçgenlerin sınırı testere gibi görünüyordu */ const a = q.indexOf('else if (b == 6) { vec3 e'), b = q.indexOf('else if (b == 7) { iRenk'), c = q.indexOf('else if (b == 8) { vec3 d = iBotD(p); float as'); if (a < 0 || b < 0 || c < 0) throw new Error('el malzemesi: eldiven');
    q = q.slice(0, a) + 'else if (b == 6) ' + BOYA6 + '\n  else if (b == 7) { iRenk = eManset * (0.86 + 0.2 * n1) * (0.93 + 0.07 * sin(vU.x * 4200.0)); iRenk *= 1.0 - 0.45 * smoothstep(0.0011, 0.0, abs(vU.y - 0.058)); iPuruz = 0.9; S = 0.1; }\n  ' + q.slice(c);
    q = koy(q, 'if (b == 7) { float c = abs(fract(u.x / 0.0034)', 'if (b == 7) return 0.00012 * sin(u.y * 5200.0) + 0.00010 * sin(u.x * 5200.0) - 0.0005 * smoothstep(0.0014, 0.0, abs(u.y - 0.058)); if (b == 77) { float c = abs(fract(u.x / 0.0034)'); q = koy(q, 'if (b == 6) { vec3 e = iElT(p);', 'if (b == 6) return iDeriH(p); if (b == 66) { vec3 e = iElT(p);');
    /* yerden seken ışık derinin üstünde turuncuya dönüyordu: gölgedeki rengi kısılır */ q = koy(q, 'reflectedLight.indirectDiffuse *= ao * (1.0 + 0.9 * kn);', 'reflectedLight.indirectDiffuse *= ao * (1.0 + 0.9 * kn); { vec3 dk = max(diffuseColor.rgb, vec3(0.004)), sk = reflectedLight.indirectDiffuse / dk; reflectedLight.indirectDiffuse = mix(sk, vec3(dot(sk, vec3(0.3, 0.6, 0.1))), 0.72) * dk; }');
    q = koy(q, '/** Dokusuz parçaların yüksekliği', DERI_BAS + '/** Dokusuz parçaların yüksekliği');
    q = koy(q, '#ifndef ISCI_UZAK\n  float toz', 'if (b == 0) { float g = dot(iRenk, vec3(0.3, 0.6, 0.1)); iRenk = eKol * mix(0.80, 1.16, smoothstep(0.02, 0.30, g)) * (0.9 + 0.16 * sin((vU.x + vU.y) * 2900.0) * (1.0 - eIs.w)); if (eIs.w > 0.5) { vec3 ce = iElT(vB); /* çizgi kol boyunca iner: 42 tane, dikişte kırılmaz */ iRenk *= 1.0 - 0.42 * smoothstep(0.30, 0.20, abs(fract(atan(ce.y, ce.z) * 6.684507) - 0.5)); } iGeri = 0.0; iPuruz = 0.93; iTuy = 1.0; S *= eIs.x; }\n  #ifndef ISCI_UZAK\n  float toz'); q = koy(q, '#include <opaque_fragment>', TEL_ISIK + '\n#include <opaque_fragment>'); s.fragmentShader = q;
  }; return m;
}
/** İşçinin eli eldivenlidir: çıplak elde bilek yassılır, kol ağzı daralır, parmaklar incelir. Kol boyunca olan yer (u) değişmez, boya ve kemikler tutar. Yalnız köşe yerleri kopyalanır; üç kişi ile iki yan aynı kopyayı kullanır */
const PYOL = PARMAK.map(parmakYol);
function ciplak(g) {
  const p = g.attributes.position, ek = g.attributes.ek, q = p.clone(), yum = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, S = 0.7882, C = 0.6154;
  for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), X = Math.abs(x) - 0.520455, Y = y - 0.970515, u = X * C - Y * S; if (Math.abs(x) < 0.30 || y < 0.6 || u < -0.09) continue; const b = Math.round(ek.getX(j) * 255), h = X * S + Y * C, e = 0.012 - z; let dh = 0, de = 0;   // h: elin sırtına doğru, e: işaret parmağından serçeye
    if (b === 7) { dh = -0.17 * h; de = -0.09 * e; } else if (b === 6) { const w = 1 - yum(0.012, 0.075, u); dh = -0.33 * w * h; de = -0.12 * w * e;
      if (u > 0.096) { let i = 0; for (let k = 1; k < 4; k++) if (Math.abs(e - PARMAK[k].f) < Math.abs(e - PARMAK[i].f)) i = k; const n = PYOL[i]; if (Math.abs(e - PARMAK[i].f) < 0.0135) { let k = 0; while (k < 2 && n[k + 1][0] < u) k++; const t = Math.min(1, (u - n[k][0]) / (n[k + 1][0] - n[k][0])), m = n[k][1] + (n[k + 1][1] - n[k][1]) * t, v = 0.15 * yum(0.096, 0.128, u); dh += -v * (h + m); de += -v * (e - PARMAK[i].f); } } }
    if (dh || de) q.setXYZ(j, x + Math.sign(x) * dh * S, y + dh * C, z - de); }
  return q;
}
/** Ön kol ve el: ağın dizininden süzülür. yan: 1 sağ, −1 sol, 0 ikisi */
const KESIK = -0.25, AG = new WeakMap(); function elAg(g, yan) { let l = AG.get(g); if (!l) AG.set(g, l = {}); if (l[yan]) return l[yan]; l.yer ||= ciplak(g); const p = g.attributes.position, ix = g.index.array, I = [], boy = j => (Math.abs(p.getX(j)) - 0.520455) * 0.6154 - (p.getY(j) - 0.970515) * 0.7882; for (let i = 0; i < ix.length; i += 3) { const x = [p.getX(ix[i]), p.getX(ix[i + 1]), p.getX(ix[i + 2])]; if (Math.min(...x.map(Math.abs)) < 0.30 || Math.max(boy(ix[i]), boy(ix[i + 1]), boy(ix[i + 2])) < KESIK || yan && Math.sign(x[0]) !== yan || p.getY(ix[i]) < 0.6) continue; I.push(ix[i], ix[i + 1], ix[i + 2]); } const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, k === 'position' ? l.yer : g.attributes[k]); q.setIndex(I); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; return l[yan] = q; }

export class MasaEli {
  /** isci: oyunun işçisi (ağ ve doku ondan alınır); yan: 'sag' | 'sol' | 'iki' */
  constructor(ad, { isci, yan = 'sag', isle = null, golge = true } = {}) {
    const K = this.K = ELLER[ad], i = this.i = new Isci({ ayrinti: 2, esya: false, kir: K.is[0] * 0.7, geri: 0 }), kay = isci?.ag?.[0] || isci?.ag?.[1] || i.ag[2], y = this.yan = { sag: 1, sol: -1, iki: 0 }[yan]; this.kaynak = isci || i; Object.assign(i.u, { eDeri: D(new THREE.Color(K.deri)), eKol: D(new THREE.Color(K.kol)), eManset: D(new THREE.Color(K.manset)), eIs: D(new THREE.Vector4(...K.is)), eTel: D(new THREE.Vector4()) }); this.uc = { sag: null, sol: null }; this.hed = { sag: null, sol: null };
    const km = this._km(); this.mal = elMalzeme(i.u, { renk: km.map, kabartma: km.roughnessMap }); this.golge = isciGolge(i.u); i.ag[2].visible = false; const a = this.ag = new THREE.SkinnedMesh(elAg(kay.geometry, y), this.mal); a.name = 'masa-eli-' + ad; a.bindMode = THREE.DetachedBindMode; a.bind(i.iskelet, new THREE.Matrix4()); a.raycast = () => {}; a.castShadow = golge; a.receiveShadow = true; a.customDepthMaterial = this.golge; a.frustumCulled = false; i.grup.add(a); this.grup = i.grup; this.grup.name = 'el-' + ad; isle?.(i.grup); i.durus('otur', { yukseklik: 0.42, gecis: 0 });
  }
  _km() { const k = this.kaynak; return k.m?.[0] || k.m?.[1]; }
  /** Oturduğu yer (dünya) ve baktığı yön */
  otur(x, y, z, bas) { this.yer = [x, y, z, bas]; this.i.git(x, y, z, bas); return this; }
  /** Uzanan kişi masaya eğilir: beden görünmediği için eğilme yerine kök, kolun yeteceği kadar öne kayar */
  _egil() { const L = this.yer; if (!L) return; let ux = 0, uz = 0; for (const yan of ['sag', 'sol']) { const p = this.hed[yan]; if (!p) continue; const x = p.x - L[0], z = p.z - L[2], u = Math.hypot(x, z), k = Math.max(0, u - (this.ulas ?? 0.52)); if (k > Math.hypot(ux, uz)) { ux = x / u * k; uz = z / u * k; } } this.i.git(L[0] + ux, L[1] + (this.yuk || 0), L[2] + uz, L[3]); }
  goster(v) { this.grup.visible = v; return this; }
  /** yer: avucun kavradığı nokta (dünya). parmak: [işaret, orta, yüzük, serçe, baş] 0 düz … 1 yumruk */
  el(yan, yer, o = {}) { this.uc[yan] = null; this.hed[yan] = yer ? (this.hed[yan] || VK()).copy(yer) : null; if (!yer) { this.i.elHedef(yan, null); return this; } this.i.elHedef(yan, yer, o); bedenEk(this.i).parmaklar(yan, o.parmak || null); return this; }
  /** Parmak uçlarıyla tutar (ucla) */
  tut(yan, yer, o = {}) { const u = this.uc[yan] ||= { d: {}, y: VK() }; u.y.copy(yer); u.o = o; this.hed[yan] = u.y; return this; }
  /** Telefonun ışığı: yer (Vector3), guc */
  telefon(yer, guc) { this.i.u.eTel.value.set(yer.x, yer.y, yer.z, guc); return this; }
  /** El hedefe hemen varır (kesmeden sonra) */
  otursun(n = 16) { for (let k = 0; k < n; k++) this.adim(0.05); return this; }
  adim(dt) { const k = this._km(); if (k && this.mal.map !== k.map) { this.mal.map = k.map; this.mal.roughnessMap = k.roughnessMap; } this._egil(); for (const yan of ['sag', 'sol']) { const u = this.uc[yan]; if (u) ucla(this.i, yan, u.y, u.o, u.d); } this.i.adim(dt); this.i.ag[2].visible = false; }
  boz() { this.grup.removeFromParent(); this.mal.dispose(); this.golge.dispose(); this.i.boz(); }
}
