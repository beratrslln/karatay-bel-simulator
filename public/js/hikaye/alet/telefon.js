// Kahramanın telefonu: ekranında o an önündeki görüntü durur. İkinci çizim yoktur: dünya çizildikten sonra, el ve telefon çizilmeden hemen önce ekranın bir parçası kopyalanır.
// Bunun için fotoğraf çekilirken işçi ile telefon saydamların katmanında (1) çizilir; ac() ve kapat() katmanı değiştirir.
import * as THREE from 'three';
const D = value => ({ value }), B2 = new THREE.Vector2(), YER = new THREE.Vector2(), yuvarlak = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
export const TEL = { en: 0.0735, boy: 0.156, kal: 0.0088 };
export class Telefon {
  /** pay: görüntünün ne kadarı kareye girer (yüksekliğe oranı). Telefon yan tutulur: deklanşör sağdadır */
  constructor(d, { pay = 1 } = {}) {
    this.d = d; this.pay = pay; this.dondu = false; this.flas = 0; const g = this.grup = new THREE.Group(); g.name = 'telefon'; const { en, boy, kal } = TEL, gov = new THREE.ExtrudeGeometry(yuvarlak(en - 0.003, boy - 0.003, 0.0085), { depth: kal - 0.003, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -kal / 2 + 0.0015); this.gov = new THREE.Mesh(gov, new THREE.MeshStandardMaterial({ color: '#141619', roughness: 0.42, metalness: 0.35 })); g.add(this.gov);
    const eg = new THREE.ShapeGeometry(yuvarlak(en - 0.005, boy - 0.006, 0.0068), 10), p = eg.attributes.position, uv = eg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (en - 0.005) + 0.5, p.getY(i) / (boy - 0.006) + 0.5); this.bos = new THREE.DataTexture(new Uint8Array([20, 22, 24, 255]), 1, 1); this.bos.needsUpdate = true; this.doku = null;
    const m = this.mal = new THREE.ShaderMaterial({ uniforms: { goz: D(this.bos), sr: D(0), flas: D(0), t: D(0), parla: D(1), cekti: D(0) }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform sampler2D goz; uniform float sr, flas, t, parla, cekti; varying vec2 u;
      float kut(vec2 p, vec2 b, float r) { vec2 d = abs(p) - b + r; return length(max(d, 0.0)) - r; } vec3 ac(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
      void main() { vec2 s = vec2(u.x, u.y * 2.18); float w = fwidth(s.x) * 1.2; vec3 r = vec3(0.004); float G = kut(s - vec2(0.5, 1.16), vec2(0.5, 0.67), 0.0); vec2 q = vec2(u.x, (s.y - 0.49) / 1.34); vec3 c = texture2D(goz, clamp(vec2(1.0 - q.y, q.x), 0.002, 0.998)).rgb; if (sr > 0.5) c = ac(c); c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.12) * parla;
        r = mix(r, c, 1.0 - smoothstep(0.0, w, G)); float k = 0.0; vec2 a = abs(vec2(s.x - 0.5, s.y - 1.16)); k = max(k, (1.0 - smoothstep(0.002, 0.002 + w, abs(a.x - 0.1667))) * step(a.y, 0.67)); k = max(k, (1.0 - smoothstep(0.002, 0.002 + w, abs(a.y - 0.2233))) * step(a.x, 0.5)); r = mix(r, r + 0.10, k * 0.55 * (1.0 - cekti));
        float b = length(s - vec2(0.5, 0.235)); r = mix(r, vec3(0.62), (1.0 - smoothstep(0.088, 0.088 + w, b)) * smoothstep(0.076 - w, 0.076, b)); r = mix(r, vec3(0.70), 1.0 - smoothstep(0.066 - 0.012 * flas, 0.066 - 0.012 * flas + w, b)); float kc = kut(s - vec2(0.17, 0.235), vec2(0.062, 0.062), 0.014); r = mix(r, cekti > 0.5 ? c * 0.9 : vec3(0.05), 1.0 - smoothstep(0.0, w, kc));   // son çekilenin küçüğü
        r += flas * 0.9 * step(G, 0.0); float cv = smoothstep(0.86, 1.0, 1.0 - abs(u.x * 0.8 + u.y * 0.35 - 0.92)) * 0.035; r += cv * vec3(0.75, 0.85, 1.0); gl_FragColor = vec4(r, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); this.ekran = new THREE.Mesh(eg, m); this.ekran.position.z = kal / 2 + 0.0001; this.ekran.renderOrder = 2; g.add(this.ekran);
    // kopyayı alan görünmez nokta: katman 1'in en başında çizilir
    const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); this.kop = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false })); this.kop.frustumCulled = false; this.kop.renderOrder = -90; this.kop.onBeforeRender = r => this._kopya(r); g.add(this.kop); this.acik = false; d.isle?.(g); d.grup.add(g); g.visible = false;
  }
  _kopya(c) {
    if (this.dondu) return; const h = c.getRenderTarget(), gen = h ? h.width : c.getDrawingBufferSize(B2).x, yuk = h ? h.height : B2.y, H = Math.max(64, Math.round(yuk * this.pay)), W = Math.round(H * 1.34), tur = h ? THREE.HalfFloatType : THREE.UnsignedByteType; if (!this.doku || this.doku.image.width !== W || this.doku.image.height !== H || this.doku.type !== tur) { this.doku?.dispose(); const t = this.doku = new THREE.FramebufferTexture(W, H); t.type = tur; t.format = THREE.RGBAFormat; if (tur === THREE.HalfFloatType) t.internalFormat = 'RGBA16F'; t.minFilter = t.magFilter = THREE.LinearFilter; this.mal.uniforms.goz.value = t; this.mal.uniforms.sr.value = h ? 0 : 1; this.mal.toneMapped = !!h; }
    YER.set(Math.round((gen - W) * (this.mer?.x ?? 0.5)), Math.round((yuk - H) * (this.mer?.y ?? 0.5))); try { c.copyFramebufferToTexture(this.doku, YER); } catch { this.dondu = true; }
  }
  ac() { this.acik = true; this.dondu = false; this.mal.uniforms.cekti.value = 0; this.grup.visible = true; this.grup.traverse(o => o.layers.set(1)); this.d.isci.grup.traverse(o => { if (o.isMesh) { (this.eski ||= new Map()).set(o, o.layers.mask); o.layers.set(1); } }); return this; }
  kapat() { if (!this.acik) return this; this.acik = false; this.grup.visible = false; for (const [o, m] of this.eski || []) o.layers.mask = m; this.eski = null; return this; }
  /** Çek: ekran donar, kısa bir parlama */
  cek() { this.dondu = true; this.flas = 1; this.mal.uniforms.cekti.value = 1; }
  adim(dt) { this.flas = Math.max(0, this.flas - dt * 4.5); this.mal.uniforms.flas.value = this.flas * this.flas; }
  boz() { this.kapat(); this.grup.removeFromParent(); this.gov.geometry.dispose(); this.gov.material.dispose(); this.ekran.geometry.dispose(); this.mal.dispose(); this.kop.geometry.dispose(); this.kop.material.dispose(); this.doku?.dispose(); this.bos.dispose(); }
}
