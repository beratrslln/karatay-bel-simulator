// Dokuyu oyunu durdurmadan sıkıştırır: iş karelere bölünür, sonuç kartın belleğinden çıkmaz. Arabalar (araba-model.js) ve hikâyenin modelleri (hikaye/hazirlik.js) kullanır.
import * as THREE from 'three'; import { kare, kartBitsin } from './arac.js'; import { Sikistirici } from './sikistir.js';

/** Oyunun doku sıkıştırıcısı bir dokuyu tek seferde işler; 2048'lik dokuda oyun yarım saniye durur. Burada aynı iş karelere bölünür ve sonuç işlemciye hiç inmez: kartın belleğinde dokuya aktarılır. Okumak, karttaki bütün sıranın bitmesini bekletip oyunu 0,2-0,7 saniye durduruyordu */
export class YavasSikistirici extends Sikistirici {
  async hazirla(en) { if (!this.acik) return; const b = en / 4; this.h = new THREE.WebGLRenderTarget(b + b / 2, b + 14, { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedIntType, internalFormat: 'RGBA32UI', depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); await this._hedefte(() => this.cizer.compileAsync(this.s, this.k)); await kartBitsin(this.cizer); this.h.scissorTest = true; this.h.scissor.set(0, 0, 1, 1); this._hedefte(() => this.cizer.render(this.s, this.k)); }   // ilk çizim kartı bekletir: doku yüklenmeden, tek noktaya yapılır
  _hedefte(f) { const c = this.cizer, eski = c.getRenderTarget(), oto = c.autoClear, g = c.shadowMap.autoUpdate; c.autoClear = false; c.shadowMap.autoUpdate = false; c.setRenderTarget(this.h); try { return f(); } finally { c.setRenderTarget(eski); c.autoClear = oto; c.shadowMap.autoUpdate = g; } }
  /** Resmi karta 128 satırlık şeritlerle verir: 2048'lik doku tek seferde oyunu 0,3 saniyeye kadar durduruyordu; 256 satır da kart geride kalmışken aktarım belleğini doldurup bekletiyordu */
  async _ver(t, W, H) {
    const c = this.cizer, r = t.image; if (H < 512 || typeof ImageBitmap === 'undefined' || !(r instanceof ImageBitmap) || t.flipY) { c.initTexture(t); return kare(); }
    t.source.dataReady = false; c.initTexture(t); t.source.dataReady = true; t.mipmapsAutoUpdate = false; const yer = new THREE.Vector2(), gl = c.getContext(); for (const k of ['UNPACK_ROW_LENGTH', 'UNPACK_IMAGE_HEIGHT', 'UNPACK_SKIP_PIXELS', 'UNPACK_SKIP_ROWS', 'UNPACK_SKIP_IMAGES']) c.state.pixelStorei(gl[k], 0);   // three bunları ilk kopyada karta sorar ve sıranın bitmesini bekler; baştan yazılırsa sormaz
    for (let y = 0; y < H; y += 128) { const q = Math.min(128, H - y), b = await createImageBitmap(r, 0, y, W, q, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), s = new THREE.Texture(b); s.flipY = false; if (y + q >= H) t.mipmapsAutoUpdate = true; c.copyTextureToTexture(s, t, null, yer.set(0, y)); b.close(); await kare(); }
  }
  /** gorunur: doku ekrandaki bir modelde duruyor. Karttaki resmine dokunulmaz, kartta değilse bir kerede verilir: şerit şerit verilse model o arada boş görünürdü */
  async yavas(t, gorunur = false) {
    const W = t.image?.width || 0, H = t.image?.height || 0, c = this.cizer, u = this.u, katli = t.generateMipmaps && t.minFilter === THREE.LinearMipmapLinearFilter, var_ = katli && c.properties.get(t).__version === t.version && t.version > 0; if (!t.isRenderTargetTexture && !(gorunur && var_)) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; if (gorunur) { c.initTexture(t); await kare(); } else await this._ver(t, W, H); } if (!this.acik || W % 4 || H % 4 || Math.min(W, H) < 128) return t;
    this._hedef(W / 4 + Math.ceil(W / 8), H / 4 + 14); const bw = W / 4, N = Math.floor(Math.log2(Math.max(W, H))) + 1, h = this.h, rw = bw + Math.ceil(bw / 2), rh = H / 4 + 14, yer = []; let y = 0; h.scissorTest = true;
    for (let i = 0; i < N; i++) { const w = Math.max(1, W >> i), q = Math.max(1, H >> i), kw = Math.ceil(w / 4), kh = Math.ceil(q / 4), x = i ? bw : 0, yy = i ? y : 0; if (i) y += kh; yer.push([x, yy, kw, kh, w, q]); for (let a = 0; a < kh; a += 128) { u.kaynak.value = t; u.tur.value = t.userData.kabartma ? 2 : t.colorSpace === THREE.SRGBColorSpace ? 1 : 0; u.lod.value = i; u.boy.value.set(w, q); u.kose.value.set(x, yy); h.viewport.set(x, yy, kw, kh); h.scissor.set(x, yy + a, kw, Math.min(128, kh - a)); this._hedefte(() => c.render(this.s, this.k)); if (kw * kh > 9000) await kare(); } }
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
