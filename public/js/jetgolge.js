// Jetlerin yerdeki gölgesi: güneş yönünden küçük bir siluet çizilir, araziye serilen tek ızgaraya yapıştırılır.
// Şehrin gölge haritası metre çözünürlüğündedir ve aralıklarla yenilenir; jet orada hem bulanık hem geride kalırdı.
import * as THREE from 'three';
const N = 14, C = new THREE.Vector3(), SAG = new THREE.Vector3(), UST = new THREE.Vector3(), P = new THREE.Vector3(), M = new THREE.Matrix4(), RENK = new THREE.Color();
export class JetGolge {
  constructor(sahne, zemin, boy = 512, yaricap = 11, pay = 0.42, goz = N) {
    this.zemin = zemin; this.yaricap = yaricap; this.pay = pay; this.rt = new THREE.WebGLRenderTarget(boy, boy, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400); this.kam.matrixAutoUpdate = false; this.sahne = new THREE.Scene(); this.sahne.matrixWorldAutoUpdate = false; this.es = new Map(); this.siluet = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide, fog: false, depthTest: false });
    const g = new THREE.PlaneGeometry(2, 2, goz, goz); this.uv = g.attributes.uv; const m = this.ag = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { t: { value: this.rt.texture }, koyu: { value: 0 }, yum: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; uniform sampler2D t; uniform float koyu, yum; void main() { float a = texture2D(t, vU, yum).r * koyu; if (a < 0.004) discard; gl_FragColor = vec4(0.012, 0.018, 0.035, a); }' }));
    m.frustumCulled = false; m.renderOrder = 7; m.visible = false; sahne.add(m);
  }
  /** Uçak bellekten atılınca silueti de bırakılır */
  unut(q) { const e = this.es.get(q); if (e) { this.sahne.remove(e); this.es.delete(q); } }
  /** jetler: gölgesi düşecek gruplar (userData.cap: jetten büyük ya da küçük uçağın yarıçapı, userData.govde: gölgesi alınacak ağ); ilk sıradaki oyuncu. isik: güneşe doğru birim yön. gunduz: 0-1 */
  guncelle(cizer, jetler, isik, gunduz) {
    const j = jetler[0], ag = this.ag; ag.visible = false; if (!j || gunduz < 0.05 || isik.y < 0.08) return; const h = j.position.y - this.zemin(j.position.x, j.position.z), koyu = 0.62 * Math.min(1, gunduz * 1.4) * Math.min(1, Math.max(0, 1 - (h - 40) / 260)); if (koyu < 0.02) return;
    const cap = q => q.userData?.cap ? q.userData?.cap + 0.5 : this.yaricap; let R = cap(j); C.copy(j.position); if (jetler.length > 1) { for (const q of jetler) R = Math.max(R, q.position.distanceTo(C) + cap(q)); } SAG.set(0, 1, 0).cross(isik).normalize(); UST.copy(isik).cross(SAG);
    for (const e of this.es.values()) e.visible = false; for (const q of jetler) { let e = this.es.get(q); if (e && q.userData?.govde && e.kay !== q.userData?.govde) { this.unut(q); e = null; } if (!e) { let k = q.userData?.govde || null; if (!k) q.traverse(o => { if (o.name === 'govde') k = o; }); if (!k) continue; if (k.isSkinnedMesh) { e = new THREE.SkinnedMesh(k.geometry, this.siluet); e.bindMode = k.bindMode; e.bind(k.skeleton, k.bindMatrix); } else e = new THREE.Mesh(k.geometry, this.siluet); e.matrixAutoUpdate = e.matrixWorldAutoUpdate = false; e.frustumCulled = false; e.kay = k; this.es.set(q, e); this.sahne.add(e); } q.updateMatrixWorld(); e.matrixWorld.copy(e.kay.matrixWorld); e.visible = true; }
    const k = this.kam; k.left = k.bottom = -R; k.right = k.top = R; k.updateProjectionMatrix(); P.copy(C).addScaledVector(isik, 200); M.makeBasis(SAG, UST, isik).setPosition(P); k.matrix.copy(M); k.matrixWorld.copy(M); k.matrixWorldInverse.copy(M).invert();
    const eski = cizer.getRenderTarget(), al = cizer.getClearAlpha(); cizer.getClearColor(RENK); cizer.setRenderTarget(this.rt); cizer.setClearColor(0x000000, 0); cizer.clear(); cizer.render(this.sahne, k); cizer.setRenderTarget(eski); cizer.setClearColor(RENK, al);
    const d = ag.geometry.attributes.position; for (let i = 0; i < d.count; i++) { const a = (this.uv.getX(i) * 2 - 1) * R, b = (this.uv.getY(i) * 2 - 1) * R; P.copy(C).addScaledVector(SAG, a).addScaledVector(UST, b); for (let t = 0; t < 2; t++) P.addScaledVector(isik, (this.zemin(P.x, P.z) + this.pay - P.y) / isik.y); d.setXYZ(i, P.x - C.x, P.y - C.y, P.z - C.z); } d.needsUpdate = true; ag.position.copy(C); ag.updateMatrixWorld();
    ag.material.uniforms.koyu.value = koyu; ag.material.uniforms.yum.value = Math.min(4, h / 45); ag.visible = true;
  }
}
