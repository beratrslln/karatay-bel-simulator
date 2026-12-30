// Gökyüzü kubbesi, bulutlar, güneş, yıldızlar ve ışık.
import { evren, sisRenk, gunHesapla, evrenAyarla, SIS_GLSL, isik } from './atmosfer.js';
import * as THREE from 'three';
import { rastgele } from './ortak.js';

function gurultuDoku(N = 256) {                  // döşenebilir çok katmanlı gürültü
  const r = rastgele(77), d = new Uint8Array(N * N * 4), kat = f => { const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { x *= f; y *= f; const i = x | 0, j = y | 0, u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), a = (i % f), b = (i + 1) % f, c = (j % f) * f, e = ((j + 1) % f) * f; return (g[c + a] * (1 - s) + g[c + b] * s) * (1 - t) + (g[e + a] * (1 - s) + g[e + b] * s) * t; }; };
  const A = [4, 8, 16, 32, 64, 128].map(kat), C = [8, 16, 32, 64, 128].map(kat);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, o = (y * N + x) * 4; let a = 0, w = 0, g = 0.5; for (const k of A) { a += k(u, v) * g; w += g; g *= 0.55; } let c = 0, w2 = 0; g = 0.5; for (const k of C) { c += k(u, v) * g; w2 += g; g *= 0.6; } d[o] = a / w * 255; d[o + 1] = c / w2 * 255; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// Gölge haritasını three kendisi kurunca kullanılmayan 4 baytlık renk katmanı da açar; burada tek baytlık açılır ve aynı boydaki haritalar onu paylaşır (hiç yazılmaz).
// Derinlik 16 bittir: bir basamak (yakında 2, genişte 8, bütün şehirde 24 cm) o haritanın sapma payının sekizde birini geçmez; bellek ve okuma yarıya iner.
const renkler = new Map(), golgeHaritasi = (l, ters, duz) => { const n = l.shadow.mapSize.x, h = l.shadow.map = new THREE.WebGLRenderTarget(n, n, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), d = h.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedShortType); if (renkler.has(n)) h.texture = renkler.get(n); else renkler.set(n, h.texture); d.name = h.texture.name = l.name + '.shadowMap'; d.format = THREE.DepthFormat; if (duz) d.minFilter = d.magFilter = THREE.NearestFilter; else { d.compareFunction = ters ? THREE.GreaterEqualCompare : THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; }
  l.shadow.camera._reversedDepth = ters; l.shadow.camera.updateProjectionMatrix(); }; // three bunu yalnız haritayı kendisi kurarken yapar

// ---------- gölge haritalarının çizim düzeni ----------
// Haritayı yine three çizer; burada yalnız neyin hangi karede çizileceği seçilir. Yer değişince harita arkada birkaç karede parça parça çizilir, bitince öne alınır:
// yürürken dönmek ya da uçmak tek karede bütün şehri yeniden çizdirmez. Yakın haritada hareketliler (araba, tramvay, insan) durağan haritanın kopyası üstüne eklenir.
const DURAGAN = new Set(['zemin', 'sehir', 'simgeler', 'havaalani', 'mezarlik', 'uzakyol', 'altgecitler']), KAT0 = new THREE.Layers(), KAPALI = { test: () => false }, PARCA = 260000;   // PARCA: bir karede çizilecek en çok üçgen
const sahte = children => ({ visible: true, layers: KAPALI, children }), ciplak = new WeakMap(), sadeler = new WeakMap(), tekBasi = o => { if (!o.children.length) return o; let k = ciplak.get(o); if (!k) ciplak.set(o, k = Object.create(o, { children: { value: [] } })); return k; };
// Kalabalık insan topluluğunun gölgesi sade ağından çizilir: haritada bir insan zaten birkaç noktadır
const sade = o => { if (!o.userData.uzak?.isInstancedMesh) return o; let k = sadeler.get(o); if (!k) sadeler.set(o, k = Object.create(o.userData.uzak, { visible: { value: true }, children: { value: [] }, count: { get: () => o.count } })); return k; };
/** Görünür ve gölge düşüren ağları l'ye ekler */
const topla = (o, l) => { if (!o.visible) return l; if (o.isMesh && o.castShadow && o.layers.test(KAT0)) l.push(sade(o)); for (const c of o.children) topla(c, l); return l; };
const yuk = o => { if (o.golgeYuk !== undefined) return o.golgeYuk; /* birleşik yapı ağı (yapi-ag.js): yalnız haritaya giren yapıların üçgenleri */ const g = o.geometry, t = Array.isArray(o.material) ? g.groups.reduce((a, q) => a + q.count, 0) : (g.index || g.attributes.position)?.count || 0; return t / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e5) : 1); };
const yerinde = (o, sahne) => { for (let k = o; k; k = k.parent) { if (!k.visible) return false; if (k === sahne) return true; } return false; };
/** Topluluktan biri merkezin R yakınında mı */
const icinde = (o, m, R) => { const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) if (Math.abs(a[i * 16 + 12] - m.x) < R && Math.abs(a[i * 16 + 14] - m.z) < R) return true; return false; };
const kesisir = (o, f, m, R) => Object.hasOwn(o, 'intersectsFrustum') || (o.frustumCulled ? o.intersectsFrustum(f) : !o.isInstancedMesh || icinde(o, m, R));   // ağaç ve mezar ağları kendi seçimini çizim sırasında yapar

/** Durağan haritayı olduğu gibi yakın haritaya yazan üçgen. Ekran kartının kendi derinlik kopyası (blitFramebuffer) aynı işi dört katı sürede yapıyordu */
const kopyaAgi = () => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); o.name = 'golge-kopya'; o.castShadow = true; o.frustumCulled = false;
  o.customDepthMaterial = new THREE.ShaderMaterial({ uniforms: { d: { value: null } }, depthFunc: THREE.AlwaysDepth, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.5, 1.0); }', fragmentShader: 'uniform highp sampler2D d; void main() { gl_FragDepth = texelFetch(d, ivec2(gl_FragCoord.xy), 0).r; gl_FragColor = vec4(0.0); }' }); o.material.side = THREE.DoubleSide; return o;
};

/** Arkada parça parça çizilen harita. basla() yerini kurar, adim() her karede bir parça çizer; bitince true döner */
class GolgeIsi {
  constructor(duzen, asil, kokler, R, duz) { this.d = duzen; this.kokler = kokler; this.R = R * 1.5; const l = this.l = new THREE.DirectionalLight('#fff', 0), s = l.shadow, a = asil.shadow; l.castShadow = true; l.name = asil.name; s.mapSize.copy(a.mapSize); s.autoUpdate = false; for (const k of ['left', 'right', 'top', 'bottom', 'near', 'far']) s.camera[k] = a.camera[k]; golgeHaritasi(l, a.camera._reversedDepth, duz); this.surer = false; this.on = new THREE.Vector3(1e9, 0, 0); this.odak = new THREE.Vector3(); }
  /** odak: haritanın ortası; on: öndeki (kullanılan) haritanın ortası; hemen: tek karede bitir */
  basla(yer, odak, hemen) { this.odak.copy(odak); yer(this.l); this.l.updateMatrixWorld(true); this.l.target.updateMatrixWorld(true); this.l.shadow.updateMatrices(this.l); this.surer = this.ilk = true; this.hemen = hemen; this.cizilen = new Set(); this.sira = []; }
  /** Öndeki harita, istenen yerden kendi boyuna göre ne kadar uzakta */
  geri() { return this.on.distanceTo(this.odak) / this.R; }
  _yeni() { const f = this.l.shadow.getFrustum(0), l = []; for (const k of this.kokler()) topla(k, l); return l.filter(o => !this.cizilen.has(o) && kesisir(o, f, this.l.target.position, this.R)); }
  /** Çizim sürerken yüklenen yapılar sona eklenir: bitmiş haritada eksik kalmaz */
  adim(kam) {
    const l = [], sinir = this.hemen ? 1e12 : PARCA; let top = 0; if (!this.sira.length) this.sira = this._yeni().reverse();
    while (this.sira.length && (!l.length || top + yuk(this.sira.at(-1)) <= sinir)) { const o = this.sira.pop(); this.cizilen.add(o); if (!yerinde(o, this.d.sahne)) continue; top += yuk(o); l.push(tekBasi(o)); }
    if (l.length || this.ilk) { this.d.ciz(this.l, l, kam, this.ilk); this.ilk = false; if (!this.hemen) return false; }   // bitiş sonraki karede anlaşılır: öne alma ve yakın haritanın kopyası son parçayla aynı kareye yığılmaz
    if (this.sira.length || (this.sira = this._yeni().reverse()).length) return false; this.surer = false; return true;
  }
}

class GolgeDuzeni {
  constructor(gok) {
    this.gok = gok; this.sahne = gok.sahne; const c = this.cizer = gok.cizer, y = gok.yakin; this.esas = c.shadowMap.render; const durgun = () => this.sahne.children.filter(o => DURAGAN.has(o.name)); this.genis = new GolgeIsi(this, gok.gunes, () => this.sahne.children, gok.R);
    if (y) { this.yakin = new GolgeIsi(this, y, durgun, gok.RY, true); this.durgun = new THREE.DirectionalLight(); this.durgun.shadow.mapSize.copy(y.shadow.mapSize); golgeHaritasi(this.durgun, y.shadow.camera._reversedDepth, true); this.sayi = 0; this.kopya = kopyaAgi(); }
    c.shadowMap.render = (l, s, kam) => { if (s !== this.sahne) return this.esas.call(c.shadowMap, l, s, kam); if (kam.layers.test(KAT0)) this.kare(kam); };
  }
  /**
   * Bir ışığın haritasına yalnız verilen ağları çizer. sil: önce harita boşaltılır. Renk yazılmaz: kart yalnız derinlik çizerken daha hızlıdır.
   * Bu sırada başka çizim araya girebilir (ağaçların uzak görüntüsü ilk elde edildikleri anda pişirilir): renk bu yüzden bütün çiziciden değil yalnız gölge malzemesinden kapatılır, boşaltma yalnız bir kez atlanır.
   */
  ciz(l, aglar, kam, sil) {
    const c = this.cizer, bosalt = c.clear, dogru = c.renderBufferDirect; l.shadow.needsUpdate = true; if (!sil) c.clear = () => { c.clear = bosalt; }; c.renderBufferDirect = (k, s, g, m, o, q) => { if (s === null) m.colorWrite = false; dogru.call(c, k, s, g, m, o, q); };
    try { this.esas.call(c.shadowMap, [l], sahte(aglar), kam); } finally { c.clear = bosalt; c.renderBufferDirect = dogru; }
  }
  _one(is, asil, kap) { is.on.copy(is.odak); const h = kap.shadow.map; kap.shadow.map = is.l.shadow.map; is.l.shadow.map = h; asil.position.copy(is.l.position); asil.target.position.copy(is.l.target.position); asil.target.updateMatrixWorld(); asil.updateMatrixWorld(); asil.shadow.updateMatrices(asil); }
  /** Her karede bir kez, sahne çizilmeden önce. Bir karede tek parça çizilir; ikisi de yenilenecekse kendi boyuna göre daha geride kalan harita öne geçer: hızlı dönerken yakın harita durmadan yenilenir, geniş olan sıra beklemesin */
  kare(kam) {
    const { gunes: g, sabit: s, yakin: y } = this.gok, Y = this.yakin, G = this.genis, bit = is => { do if (is.adim(kam)) return true; while (is.hemen); return false; };
    if (s.shadow.needsUpdate) { const l = []; for (const k of this.sahne.children) if (DURAGAN.has(k.name)) topla(k, l); this.ciz(s, l.map(tekBasi), kam, true); }   // yalnız saat değişince
    const n = Y?.surer && (Y.hemen || !G.surer || Y.geri() >= G.geri()); if (n && bit(Y)) { this._one(Y, y, this.durgun); this.sayi = -1; }
    if (G.surer && (G.hemen || !n) && bit(G)) this._one(G, g, g);
    if (y && this.gok.merkezY.x < 1e8 && (y.shadow.needsUpdate || this.sayi < 0)) this._hareket(y, kam);
  }
  /** Yakın harita = durağan haritanın kopyası + o anki hareketliler */
  _hareket(y, kam) {
    y.shadow.needsUpdate = false; const l = [], f = y.shadow.getFrustum(0); for (const k of this.sahne.children) if (!DURAGAN.has(k.name)) topla(k, l); const v = this.isindi ? l.filter(o => kesisir(o, f, y.target.position, this.gok.RY * 1.5)) : l; this.isindi = true;   // ilk seferde hepsi: gölge programları açılışta derlenir, oyunda ilk araba yaklaşınca takılmaz
    if (!v.length && !this.sayi) return;   // hareketli yok, önceki sefer de yoktu: harita zaten doğru
    this.kopya.customDepthMaterial.uniforms.d.value = this.durgun.shadow.map.depthTexture; this.ciz(y, [this.kopya, ...v.map(tekBasi)], kam, false); this.sayi = v.length;
  }
}

export class Gok {
  constructor(sahne, cizer, ayar) {
    this.sahne = sahne; this.cizer = cizer; this.ayar = ayar; const g = this.gurultu = gurultuDoku();
    this.u = { evren: { value: evren }, sisRenk: { value: sisRenk }, ust: { value: new THREE.Color() }, gur: { value: g }, bulut: { value: 0.45 } };
    this.kubbe = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec3 vY; void main() { vY = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 500.0, 1.0);\n#ifdef USE_REVERSED_DEPTH_BUFFER\n p.z = 0.0;\n#else\n p.z = p.w * 0.9999999;\n#endif\n gl_Position = p; }',
      fragmentShader: `varying vec3 vY; uniform float evren[8]; uniform float sisRenk[6]; uniform vec3 ust; uniform sampler2D gur; uniform float bulut; ${SIS_GLSL}
        void main() {
          vec3 y = normalize(vY), gn = vec3(evren[0], evren[1], evren[2]); float g = max(dot(y, gn), 0.0), h = max(y.y, 0.0);
          vec3 uf = mix(vec3(sisRenk[0], sisRenk[1], sisRenk[2]), vec3(sisRenk[3], sisRenk[4], sisRenk[5]), pow(g, 6.0) * 0.75 * evren[7]);
          float al = smoothstep(-0.13, -0.01, evren[1]) * (1.0 - smoothstep(0.1, 0.4, evren[1])), bant = (h - 0.27) / 0.2;
          vec3 r = mix(uf, ust, 1.0 - exp(-h * mix(4.2, 5.6, al))) + al * vec3(0.0, 0.052, 0.046) * exp(-bant * bant); float gece = evren[3];   // şafakta turuncu ile mavinin arası mora dönmesin: arada soluk yeşil sarı kuşak olur
          r += vec3(sisRenk[3], sisRenk[4], sisRenk[5]) * (pow(g, 90.0) * 0.55 + pow(g, 900.0) * 1.2) * (1.0 - gece);
          r += vec3(1.0, 0.93, 0.8) * smoothstep(0.99985, 0.99993, g) * 14.0 * (1.0 - gece);
          vec3 ay = normalize(vec3(-0.35, 0.62, 0.45)); float m = max(dot(y, ay), 0.0); r += gece * vec3(0.75, 0.82, 1.0) * (smoothstep(0.99988, 0.99992, m) * 1.6 + pow(m, 260.0) * 0.12);
          if (gece > 0.05 && h > 0.02) { vec3 q = floor(y * 210.0); float n = fract(sin(dot(q, vec3(12.98, 78.23, 37.7))) * 43758.5); vec3 e = fract(y * 210.0) - 0.5; r += gece * step(0.9925, n) * smoothstep(0.35, 0.05, length(e)) * (0.35 + fract(n * 917.0)) * smoothstep(0.02, 0.25, h); }
          if (h > 0.015 && bulut > 0.0) { vec2 p = y.xz / (y.y + 0.12); float t = evren[6] * 0.0006; float a = texture2D(gur, p * 0.06 + t).r, b = texture2D(gur, p * vec2(0.21, 0.13) - t * 1.7).g; float d = smoothstep(1.0 - bulut, 1.35 - bulut, a * 0.68 + b * 0.5) * smoothstep(0.015, 0.22, h) * 0.72; vec3 br = mix(uf * 1.12 + 0.08 * (1.0 - gece), vec3(sisRenk[3], sisRenk[4], sisRenk[5]) * 1.25, pow(g, 3.0) * 0.6); r = mix(r, br, d); }
          gl_FragColor = vec4(r, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.kubbe.frustumCulled = false; this.kubbe.renderOrder = 10; sahne.add(this.kubbe);
    // küme bulutlar: içinden geçilebilen yumuşak yığınlar
    const r = rastgele(5), n = ayar.bulutSayi, p = []; for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 30000, z = -4000 + (r() - 0.5) * 30000, y = 1500 + r() * 900, b = 260 + r() * 460, m = 5 + (r() * 5 | 0); for (let k = 0; k < m; k++) { const a = r() * 6.28, u = Math.sqrt(r()) * b * 1.5; p.push([x + Math.cos(a) * u, y + (r() - 0.3) * b * 0.35, z + Math.sin(a) * u * 0.7, b * (0.7 + r() * 0.8), r()]); } }
    const q = new THREE.InstancedBufferGeometry(), d = new THREE.PlaneGeometry(2, 2); q.index = d.index; q.setAttribute('position', d.attributes.position); q.setAttribute('uv', d.attributes.uv); q.setAttribute('yer', new THREE.InstancedBufferAttribute(new Float32Array(p.flatMap(a => a.slice(0, 4))), 4)); q.setAttribute('tohum', new THREE.InstancedBufferAttribute(new Float32Array(p.map(a => a[4])), 1)); q.instanceCount = p.length;
    this.bulutlar = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.u, isik: { value: new THREE.Color() }, golge: { value: new THREE.Color() } },
      vertexShader: 'attribute vec4 yer; attribute float tohum; varying vec2 vU; varying float vT; varying vec3 vI; void main() { vU = uv; vT = tohum; vec4 m = viewMatrix * vec4(yer.xyz, 1.0); m.xy += position.xy * vec2(yer.w, yer.w * 0.62); vI = (vec4(m.xyz, 0.0) * viewMatrix).xyz; gl_Position = projectionMatrix * m; }',
      fragmentShader: `varying vec2 vU; varying float vT; varying vec3 vI; uniform float evren[8]; uniform float sisRenk[6]; uniform vec3 isik, golge; uniform sampler2D gur; ${SIS_GLSL}
        void main() { vec2 c = vU * 2.0 - 1.0; float n = texture2D(gur, vU * 0.42 + vT * 7.0).r, k = texture2D(gur, vU * 0.95 + vT * 3.0).g; float a = smoothstep(1.0, 0.15, length(c) + (0.62 - n) * 1.5 + (0.5 - k) * 0.35) * (1.0 - smoothstep(0.66, 0.99, length(c))); float uz = length(vI); a *= smoothstep(40.0, 420.0, uz) * (1.0 - smoothstep(17000.0, 24000.0, uz)) * 0.86; if (a < 0.01) discard;
          float ay = clamp(c.y * 0.5 + 0.55 + (n - 0.5) * 0.9, 0.0, 1.0); vec3 r = mix(golge, isik, ay); gl_FragColor = vec4(sisUygula(r, vI, cameraPosition.y), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.bulutlar.frustumCulled = false; this.bulutlar.renderOrder = 20; sahne.add(this.bulutlar);
    // ışıklar: birinci güneş oyuncuyu izleyen gölgeyi, ikincisi bütün şehrin durağan gölgesini taşır (ışık vermez)
    const s = this.gunes = new THREE.DirectionalLight('#fff', 3), s2 = this.sabit = new THREE.DirectionalLight('#fff', 0); this.gokIsik = new THREE.HemisphereLight('#fff', '#888', 1); sahne.add(s, s.target, s2, s2.target, this.gokIsik);
    sahne.fog = new THREE.Fog('#fff', 1, 1e6);
    if (ayar.golge) { s.castShadow = s2.castShadow = true; s.shadow.mapSize.setScalar(ayar.golge); s2.shadow.mapSize.setScalar(ayar.golgeSabit); s.shadow.autoUpdate = s2.shadow.autoUpdate = false; const R = this.R = ayar.golgeR; const c = s.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 5200; s.shadow.normalBias = 0.9; s.shadow.bias = -0.0003; const k = s2.shadow.camera; k.left = k.bottom = -4300; k.right = k.top = 4300; k.near = 10; k.far = 16000; s2.shadow.normalBias = 3; s2.shadow.bias = -0.0004; }
    if (ayar.golgeYakin) { const y = this.yakin = new THREE.DirectionalLight('#fff', 0); sahne.add(y, y.target); y.castShadow = true; y.shadow.mapSize.setScalar(ayar.golgeYakin); y.shadow.autoUpdate = false; const r = this.RY = ayar.golgeYakinR || 180, k = y.shadow.camera; k.left = k.bottom = -r; k.right = k.top = r; k.near = 10; k.far = 1400; y.shadow.normalBias = 0.22; y.shadow.bias = -0.00012; s.shadow.normalBias = 0.6; s.shadow.bias = -0.00016; for (const q of [s, s2, y]) q.layers.enable(1); }
    if (ayar.golge) { const e = cizer.getRenderTarget(); for (const l of [s, s2, this.yakin]) if (l) { golgeHaritasi(l, cizer.capabilities.reversedDepthBuffer); cizer.setRenderTarget(l.shadow.map); cizer.clear(false, true, false); } cizer.setRenderTarget(e); }   // boş harita da ekran kartında hazır olmalı: yoksa ilk karelerin çizimleri reddedilir, açılıştaki ısınma boşa gider
    this.gokIsik.layers.enable(1); s.layers.enable(1); s2.layers.enable(1); if (ayar.golge) this.duzen = new GolgeDuzeni(this);
    this.merkez = new THREE.Vector3(1e9, 0, 0); this.merkezY = new THREE.Vector3(1e9, 0, 0);
  }
  saatKur(saat, hava = 'acik') {
    const g = this.g = gunHesapla(saat), sis = { acik: 0.000022, puslu: 0.0001, bulutlu: 0.00005 }[hava] ?? 0.000022; if (hava !== 'acik') { const k = hava === 'puslu' ? 0.45 : 0.62; const gri = new THREE.Color().setScalar((g.ufuk.r + g.ufuk.g + g.ufuk.b) / 3); g.gokUst.lerp(gri, k); g.ufuk.lerp(gri, k * 0.7); g.isikGuc *= hava === 'bulutlu' ? 0.55 : 0.8; }
    evrenAyarla(g, sis); this.u.ust.value.copy(g.gokUst); this.u.bulut.value = { acik: 0.5, puslu: 0.56, bulutlu: 0.86 }[hava] ?? 0.5; if (this.hacim) { this.u.bulut.value = 0; this.bulutlar.visible = false; }
    if (this.ayar.hafif) { this.gunes.position.copy(g.isik); this.gunes.updateMatrixWorld(); } /* gölgesiz düzeyde güneşin yeri hiç kurulmuyordu: bütün gün tepeden vuruyordu */ this.gunes.color.copy(g.isikRenk); this.gunes.intensity = g.isikGuc; this.gokIsik.color.copy(g.gokUst).lerp(g.ufuk, 0.5); { const c = this.gokIsik.color, p = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722, o = 0.48 * g.gunduz; c.setRGB(c.r + (p - c.r) * o, c.g + (p - c.g) * o, c.b + (p - c.b) * o); const mor = Math.min(c.r, c.b) - c.g; if (mor > 0) c.g += mor * 0.9; }   // mavi gökle turuncu ufkun karışımı gölgeyi mora boyamasın
    this.gokIsik.groundColor.copy(g.yer); this.gokIsik.intensity = g.ortamGuc * 1.75;
    isik.yon.value.copy(g.isik); isik.renk.value.copy(g.isikRenk).multiplyScalar(this.gunes.intensity / Math.PI); isik.gok.value.copy(this.gokIsik.color).multiplyScalar(this.gokIsik.intensity / Math.PI); isik.yer.value.copy(this.gokIsik.groundColor).multiplyScalar(this.gokIsik.intensity / Math.PI);
    const b = this.bulutlar.material.uniforms; b.isik.value.copy(g.isikRenk).multiplyScalar(0.35 + 0.62 * g.gunduz).lerp(g.ufuk, 0.25); b.golge.value.copy(g.ufuk).multiplyScalar(0.78);
    this._yansima(g);
    this.sabitYenile();
  }
  /** Metal, cam ve kurşunun yansıttığı küre: gök, güneş çevresi, ince bulut, ufukta koyu şehir şeridi ve yer */
  _yansima(g) {
    if (this.yans) { const u = this.yans.u; u.a.value = g.gokUst; u.b.value = g.ufuk; u.c.value = g.yer; u.gn.value = g.gunes; u.gc.value = g.gunesCevre; u.gece.value = g.gece; return this._yansiCiz(); }
    const pm = new THREE.PMREMGenerator(this.cizer), ks = new THREE.Scene(), d = v => ({ value: v });   // üretici saklanır: atılsa her yenilemede programları baştan derlenir, saat akarken görüntü takılırdı
    ks.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: d(g.gokUst), b: d(g.ufuk), c: d(g.yer), gn: d(g.gunes), gc: d(g.gunesCevre), gece: d(g.gece), gur: this.u.gur, ort: this.u.bulut },
      vertexShader: 'varying vec3 v; void main() { v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 a, b, c, gn, gc; uniform float gece, ort; uniform sampler2D gur; varying vec3 v; void main() { vec3 y = normalize(v); float g = max(dot(y, gn), 0.0); vec3 r = mix(b, a, 1.0 - exp(-max(y.y, 0.0) * 4.2)); r += gc * (pow(g, 8.0) * 0.35 + pow(g, 90.0) * 1.6) * (1.0 - gece);
        if (y.y > 0.02) { vec2 p = y.xz / (y.y + 0.25); float n = texture2D(gur, p * 0.11).r * 0.65 + texture2D(gur, p * 0.37).g * 0.45; r = mix(r, mix(b, vec3(dot(b, vec3(0.33))), 0.4) * 1.35, smoothstep(1.02 - ort * 0.5, 1.2 - ort * 0.5, n + 0.18) * smoothstep(0.02, 0.2, y.y) * 0.8); }
        float sk = smoothstep(0.045, 0.0, y.y + (texture2D(gur, vec2(atan(y.x, y.z) * 1.6, 0.3)).g - 0.5) * 0.05); r = mix(r, mix(c, b, 0.35) * 0.8, sk * 0.75); if (y.y < 0.0) r = mix(mix(c, b, 0.3), c, min(1.0, -y.y * 5.0)); gl_FragColor = vec4(r, 1.0); }` })));
    this.yans = { pm, ks, u: ks.children[0].material.uniforms, hedef: null }; this._yansiCiz();
  }
  _yansiCiz() { const y = this.yans, h = y.pm.fromScene(y.ks, 0.01); this.sahne.environment = h.texture; this.sahne.environmentIntensity = 1; y.hedef?.dispose(); y.hedef = h; }
  /** Işığın yönü değişti: bütün haritalar bir sonraki karede baştan çizilir */
  /** Oyun açıkken gölge boyu değişir: haritalar yeni boyda kurulur, gölgelendirici aynı kalır. Ayar (golge, golgeSabit, golgeYakin, golgeR) önceden yazılmış olmalı */
  golgeBoy() {
    const a = this.ayar, D = this.duzen; if (!a.golge || !D) return false; const c = this.cizer, ters = c.capabilities.reversedDepthBuffer, R = this.R = a.golgeR, eski = [], e = c.getRenderTarget(); renkler.clear(); for (const l of [this.gunes, D.genis.l]) { const k = l.shadow.camera; k.left = k.bottom = -R; k.right = k.top = R; k.updateProjectionMatrix(); } D.genis.R = R * 1.5;
    for (const [l, n, duz] of [[this.gunes, a.golge], [D.genis.l, a.golge, false], [this.sabit, a.golgeSabit], ...(this.yakin ? [[this.yakin, a.golgeYakin], [D.yakin.l, a.golgeYakin, true], [D.durgun, a.golgeYakin, true]] : [])]) { eski.push(l.shadow.map); l.shadow.mapSize.setScalar(n); golgeHaritasi(l, ters, duz); c.setRenderTarget(l.shadow.map); c.clear(false, true, false); }
    c.setRenderTarget(e); for (const h of eski) { h?.depthTexture?.dispose(); h?.dispose(); } if (D.yakin) D.sayi = 0; this.sabitYenile(); return true;
  }
  sabitYenile() { if (!this.ayar.golge) return; this.merkez.x = this.merkezY.x = 1e9; for (const is of [this.duzen.genis, this.duzen.yakin]) if (is) { is.on.x = 1e9; is.surer = false; } const g = this.g, s = this.sabit; s.target.position.set(0, 0, -400); s.position.copy(g.isik).multiplyScalar(8000).add(s.target.position); s.target.updateMatrixWorld(); s.shadow.needsUpdate = true; }
  /** odak: gölgenin toplanacağı nokta; zorla: içerik değişti, yeniden çiz; yakin: en keskin gölgenin ortası (yoksa olduğu gibi kalır) */
  guncelle(zaman, odak, zorla, yakin) {
    evren[6] = zaman; if (!this.ayar.golge) return; const D = this.duzen, yer = (R, uzak, o) => l => { const bir = 2 * R / l.shadow.mapSize.x, y = this.g.isik, sag = new THREE.Vector3(0, 1, 0).cross(y).normalize(), ust = y.clone().cross(sag); l.target.position.set(0, 0, 0).addScaledVector(sag, Math.round(o.dot(sag) / bir) * bir).addScaledVector(ust, Math.round(o.dot(ust) / bir) * bir).addScaledVector(y, o.dot(y)); l.position.copy(l.target.position).addScaledVector(y, uzak); };
    // Öndeki haritanın dışına atlayınca (oyun başı, haritadan yer seçme) harita aynı karede çizilir. Yalnız dönmek odağı en çok iki kat ileri uzaklığı kadar kaydırır: harita arkada parça parça yenilenir, o sırada dışta kalan yer daha geniş haritayı kullanır.
    const baslat = (is, merkez, R, uzak, o) => { const at = is.on.distanceTo(o) > R * 1.2; if ((zorla || merkez.distanceTo(o) > R * (is === D.genis ? 0.09 : 0.1)) && (!is.surer || at && !is.hemen)) { merkez.copy(o); is.basla(yer(R, uzak, o), o, at); } };
    baslat(D.genis, this.merkez, this.R, 2600, odak);
    if (this.yakin && !yakin && this.merkezY.x > 1e8) yakin = odak;   // yüksekten başlayınca da bir kez kurulmalı: haritası boş gölge bütün yeri siler
    if (this.yakin && yakin) baslat(D.yakin, this.merkezY, this.RY, 700, yakin);
  }
}
