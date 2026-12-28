// Dokuları yüklenirken ekran kartında BC7'ye (kip 6) sıkıştırır: bellek dörtte bire iner, kart dokuyu daha hızlı okur.
// Kart bu biçimi tanımıyorsa (çoğu telefon) dokular olduğu gibi kalır.
import * as THREE from 'three'; import { dokuGeldi, kabartmaCiz } from './ortak.js';

const KOSE = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';
const RENK = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D kaynak; uniform float lod; uniform vec2 boy; uniform ivec2 kose; uniform int tur; layout(location = 0) out uvec4 cikis;
vec3 srgb(vec3 c) { return mix(12.92 * c, 1.055 * pow(max(c, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec4 p[16]; int ix[16];
// 7 bit + ortak alt bit; saydamsız blokta alt bit 1 seçilir ki saydamlık tam 255 kalsın
void nicele(vec4 e, bool dolu, out ivec4 q, out int pb, out vec4 d) {
  vec4 e8 = clamp(e, 0.0, 1.0) * 255.0; ivec4 q0 = clamp(ivec4(floor(e8 * 0.5 + 0.5)), 0, 127), q1 = clamp(ivec4(floor((e8 - 1.0) * 0.5 + 0.5)), 0, 127); vec4 d0 = vec4(q0 * 2), d1 = vec4(q1 * 2 + 1), h0 = d0 - e8, h1 = d1 - e8;
  if (dolu || dot(h1, h1) < dot(h0, h0)) { q = q1; pb = 1; d = d1 / 255.0; } else { q = q0; pb = 0; d = d0 / 255.0; }
}
float agirlik(int i) { return float((i * 64 + 7) / 15) / 64.0; }
void dizinle(vec4 a, vec4 b) { vec4 d = b - a; float n = dot(d, d); for (int i = 0; i < 16; i++) ix[i] = n < 1e-9 ? 0 : clamp(int(floor(dot(p[i] - a, d) / n * 15.0 + 0.5)), 0, 15); }
void main() {
  ivec2 b = ivec2(gl_FragCoord.xy) - kose; vec4 ort = vec4(0.0), mn = vec4(1.0), mx = vec4(0.0);
  for (int i = 0; i < 16; i++) { vec2 t = min(vec2(b * 4 + ivec2(i & 3, i >> 2)), boy - 1.0); vec4 c = textureLod(kaynak, (t + 0.5) / boy, lod); if (tur == 1) c.rgb = srgb(c.rgb); else if (tur == 2) c = vec4(normalize(c.rgb * 2.0 - 1.0) * 0.5 + 0.5, 1.0); p[i] = c; ort += c; mn = min(mn, c); mx = max(mx, c); }
  ort /= 16.0; bool dolu = mn.a > 0.998; mat4 K = mat4(0.0); for (int i = 0; i < 16; i++) { vec4 d = p[i] - ort; K += outerProduct(d, d); }
  vec4 ek = mx - mn + 1e-5; for (int i = 0; i < 5; i++) { ek = K * ek; float m = max(max(abs(ek.x), abs(ek.y)), max(abs(ek.z), abs(ek.w))); if (m < 1e-9) { ek = vec4(1.0, 1.0, 1.0, 0.0); break; } ek /= m; } ek = normalize(ek);
  float t0 = 1e9, t1 = -1e9; for (int i = 0; i < 16; i++) { float t = dot(p[i] - ort, ek); t0 = min(t0, t); t1 = max(t1, t); }
  ivec4 qa, qb; int pa, pb; vec4 da, db; nicele(ort + ek * t0, dolu, qa, pa, da); nicele(ort + ek * t1, dolu, qb, pb, db); dizinle(da, db);
  // en küçük kareler: seçilen dizinlere en uygun uç renkler
  for (int k = 0; k < 2; k++) {
    float aa = 0.0, ab = 0.0, bb = 0.0; vec4 ax = vec4(0.0), bx = vec4(0.0); for (int i = 0; i < 16; i++) { float w = agirlik(ix[i]), v = 1.0 - w; aa += v * v; ab += v * w; bb += w * w; ax += p[i] * v; bx += p[i] * w; }
    float det = aa * bb - ab * ab; if (abs(det) < 1e-4) break; nicele((ax * bb - bx * ab) / det, dolu, qa, pa, da); nicele((bx * aa - ax * ab) / det, dolu, qb, pb, db); dizinle(da, db);
  }
  if (ix[0] > 7) { ivec4 q = qa; qa = qb; qb = q; int t = pa; pa = pb; pb = t; for (int i = 0; i < 16; i++) ix[i] = 15 - ix[i]; }
  uvec4 A = uvec4(qa), B = uvec4(qb), c = uvec4(0u);
  c.x = 0x40u | (A.r << 7) | (B.r << 14) | (A.g << 21) | ((B.g & 15u) << 28); c.y = (B.g >> 4) | (A.b << 3) | (B.b << 10) | (A.a << 17) | (B.a << 24) | (uint(pa) << 31);
  c.z = uint(pb) | (uint(ix[0]) << 1); for (int i = 1; i < 8; i++) c.z |= uint(ix[i]) << (4 * i); for (int i = 8; i < 16; i++) c.w |= uint(ix[i]) << (4 * (i - 8));
  cikis = c;
}`;

export class Sikistirici {
  constructor(cizer) {
    this.cizer = cizer; this.acik = !!cizer.extensions.get('EXT_texture_compression_bptc'); this.kazanc = 0; this.depo = new WeakMap(); if (!this.acik) return;
    const D = value => ({ value }); this.u = { kaynak: D(null), lod: D(0), boy: D(new THREE.Vector2()), kose: D(new THREE.Vector2()), tur: D(0) };
    this.m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, vertexShader: KOSE, fragmentShader: RENK, depthTest: false, depthWrite: false, toneMapped: false }); this.s = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.s.add(this.o); this.k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this._hedef(4, 4); const e = cizer.getRenderTarget(); cizer.setRenderTarget(this.h); cizer.compile(this.s, this.k); cizer.setRenderTarget(e);   // ilk doku inerken derlenir
  }
  _hedef(rw, rh) { if (this.h && this.h.width >= rw && this.h.height >= rh) return; const w = Math.max(rw, this.h?.width || 0), h = Math.max(rh, this.h?.height || 0); this.h?.dispose(); this.h = new THREE.WebGLRenderTarget(w, h, { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedIntType, internalFormat: 'RGBA32UI', depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
  _uygun(t) {
    if (!this.acik || !t?.isTexture || t.isCompressedTexture || t.isDataTexture || t.isData3DTexture || t.isDataArrayTexture || t.isCubeTexture || t.isDepthTexture || t.isVideoTexture || t.userData.canli) return false;
    const en = t.image?.width || 0, yuk = t.image?.height || 0; return Math.max(en, yuk) >= 128 && Math.min(en, yuk) >= 4;
  }
  /** Tek dokunun sıkıştırılmış halini verir; uygun değilse kendisini. Eski dokuyu silmez. al: sıkıştırılan veriyi saklamak için alan işlev */
  doku(t, al = null) { return !this._uygun(t) ? t : this.depo.get(t) || this._al(this._gonder(t, false), al); }
  /** Dokuyu karta sıkıştırtır. ayri: sonuç kartta bir ara belleğe konur, okumak için kart beklenmez */
  _gonder(t, ayri) {
    const en = t.image.width, yuk = t.image.height, W = Math.round(en / 4) * 4, H = Math.round(yuk / 4) * 4, bw = W / 4, bh = H / 4, N = Math.floor(Math.log2(Math.max(W, H))) + 1, c = this.cizer, u = this.u;
    if (!t.isRenderTargetTexture && !(t.generateMipmaps && t.minFilter === THREE.LinearMipmapLinearFilter)) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; }
    const rw = bw + Math.max(1, Math.ceil(bw / 2)), rh = bh + 14; this._hedef(rw, rh);
    const h = this.h, eski = c.getRenderTarget(), oto = c.autoClear, golge = c.shadowMap.autoUpdate; c.autoClear = false; c.shadowMap.autoUpdate = false; u.kaynak.value = t; u.tur.value = t.userData.kabartma ? 2 : t.colorSpace === THREE.SRGBColorSpace ? 1 : 0;
    const yer = []; let y = 0; for (let i = 0; i < N; i++) { const w = Math.max(1, W >> i), q = Math.max(1, H >> i), kw = Math.ceil(w / 4), kh = Math.ceil(q / 4), x = i ? bw : 0, yy = i ? y : 0; if (i) y += kh; yer.push([x, yy, kw, kh, w, q]); u.lod.value = i; u.boy.value.set(w, q); u.kose.value.set(x, yy); h.viewport.set(x, yy, kw, kh); c.setRenderTarget(h); c.render(this.s, this.k); }
    const gl = c.getContext(), is = { t, W, H, rw, rh, yer, ham: null, ara: null };
    if (ayri) { is.ara = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, is.ara); gl.bufferData(gl.PIXEL_PACK_BUFFER, rw * rh * 16, gl.STREAM_READ); gl.readPixels(0, 0, rw, rh, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); } else gl.readPixels(0, 0, rw, rh, gl.RGBA_INTEGER, gl.UNSIGNED_INT, is.ham = new Uint32Array(rw * rh * 4));
    c.setRenderTarget(eski); c.autoClear = oto; c.shadowMap.autoUpdate = golge; u.kaynak.value = null; return is;
  }
  /** Gönderilen işin sonucundan sıkıştırılmış doku */
  _al({ t, W, H, rw, rh, yer, ham, ara }, al) {
    const gl = this.cizer.getContext(); if (ara) { ham = new Uint32Array(rw * rh * 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, ara); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, ham); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(ara); } if (gl.isContextLost()) throw new Error('ekran kartı bağlantısı koptu');
    const kat = yer.map(([x, yy, kw, kh, w, q]) => { const d = new Uint32Array(kw * kh * 4); for (let j = 0; j < kh; j++) d.set(ham.subarray(((yy + j) * rw + x) * 4, ((yy + j) * rw + x + kw) * 4), j * kw * 4); return { data: new Uint8Array(d.buffer), width: w, height: q }; });
    al?.({ W, H, kat: kat.map(k => k.data) }); return this._kur(t, kat, W, H);
  }
  /** Saklanan sıkıştırılmış veriden doku; t'nin döşeme ve süzme ayarlarını alır */
  hazir(t, { W, H, kat }) { return this.depo.get(t) || this._kur(t, kat.map((data, i) => ({ data, width: Math.max(1, W >> i), height: Math.max(1, H >> i) })), W, H); }
  _kur(t, kat, W, H) {
    const c = this.cizer, n = new THREE.CompressedTexture(kat, W, H, THREE.RGBA_BPTC_Format, THREE.UnsignedByteType, t.mapping, t.wrapS, t.wrapT, THREE.LinearFilter, THREE.LinearMipmapLinearFilter, Math.max(t.anisotropy, 4), t.colorSpace);
    n.repeat.copy(t.repeat); n.offset.copy(t.offset); n.center.copy(t.center); n.rotation = t.rotation; n.channel = t.channel; n.name = t.name; n.userData = { ...t.userData, hedef: undefined }; n.needsUpdate = true; n.onUpdate = () => { n.onUpdate = null; for (const k of n.mipmaps) k.data = null; }; this.kazanc += W * H * 4; c.initTexture(n); this.depo.set(t, n); return n;
  }
  /** Nesnedeki bütün malzemelerin dokularını sıkıştırır, eskilerini karttan ve bellekten siler.
      sakli: önceki açılıştan kalan dokular { ad: {W, H, kat} }; yaz: yeni üretilenlerin ekleneceği nesne. Ad: malzeme, kullanıldığı yer ve sıra */
  nesne(kok, sakli = null, yaz = null) { this._nesne(kok, sakli, yaz, false)(); }
  /** nesne() ile aynı iş, ama kart beklenmez: dokular karta gönderilir, dönen işlev kart bitirince yerlerine koyar. O bitmeden yeni nesne gönderilmez */
  nesneGonder(kok, sakli = null, yaz = null) {
    const bitir = this._nesne(kok, sakli, yaz, true), gl = this.cizer.getContext(), f = this.acik && gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    return async () => { while (f && !gl.isContextLost() && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise(r => setTimeout(r, 2)); if (f) gl.deleteSync(f); bitir(); };
  }
  _nesne(kok, sakli, yaz, ayri) {
    if (!this.acik) { kabartmaCiz(this.cizer); return () => {}; } const degis = new Map(), gor = new Set(), say = new Map(), adlar = new Map(); kok.traverse(o => { for (const m of [].concat(o.material || [])) gor.add(m); });
    for (const m of gor) for (const k in m) { const t = m[k]; if (!t?.isTexture || adlar.has(t)) continue; const a = m.name + ':' + k, n = say.get(a) || 0; say.set(a, n + 1); adlar.set(t, n ? a + '#' + n : a); }
    if (sakli) for (const [t, a] of adlar) if (sakli[a] && !this.depo.has(t) && !t.isCompressedTexture) { degis.set(t, this.hazir(t, sakli[a])); dokuGeldi(t); }
    kabartmaCiz(this.cizer, new Set([...adlar.keys()].filter(t => !degis.has(t)))); const isler = []; for (const [t, a] of adlar) if (!degis.has(t)) { if (this.depo.has(t)) degis.set(t, this.depo.get(t)); else if (this._uygun(t)) isler.push([this._gonder(t, ayri), a]); }
    return () => { for (const [i, a] of isler) degis.set(i.t, this._al(i, yaz && (v => { yaz[a] = v; }))); this._degistir(gor, degis); };
  }
  _degistir(gor, degis) {
    for (const m of gor) for (const k in m) { const n = degis.get(m[k]); if (n && n !== m[k]) m[k] = n; }
    this._birak([...degis].filter(([t, n]) => n !== t).map(([t]) => t));
  }
  /** Yerine sıkışmışı geçen dokuları karttan, resimlerini bellekten siler */
  _birak(l) { for (const t of l) { t.dispose(); t.userData.hedef?.dispose(); const r = t.image; if (r instanceof HTMLCanvasElement) r.width = r.height = 1; else if (typeof ImageBitmap !== 'undefined' && r instanceof ImageBitmap && !t.userData.sakla) r.close(); } }
  /** kalsin: gölgelendirici durur. Yüklemeden sonra atılınca hikâyenin ilk modeli onu baştan derletiyor, oyun 3-4 saniye donuyordu */
  bitir({ kalsin = false } = {}) { kabartmaCiz(this.cizer); this.h?.dispose(); this.h = null; if (kalsin) return; this.m?.dispose(); this.o?.geometry.dispose(); }
}
