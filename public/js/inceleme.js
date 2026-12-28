// Tek yapıyı oyundaki ışıkla gösterir. Adres: inceleme.html?yapi=mevlana&aci=30&egim=20&mesafe=120&saat=10&taban=1
// aci: kameranın yapıya göre yönü (0 = güneyden bakar, 90 = doğudan, 180 = kuzeyden, 270 = batıdan)
import { evren, gunHesapla, evrenAyarla } from './atmosfer.js';
import * as THREE from 'three'; import { YapiIsik, sinirBul } from './yapi-isik.js';
import { ayrinti, kabartmaCiz } from './ortak.js'; import { Sikistirici } from './sikistir.js'; import { YAPILAR } from './yapi-liste.js'; import { xz } from './cografya.js'; ayrinti.yuksek = true;
let egimli = false; // eğimli yerdeki yapı gerçek arazinin ve haritadaki yolların üstünde gösterilir
async function arazili(x0, z0) {
  const [{ paketAc }, { yukseklikci }] = await Promise.all([import('./paket.js'), import('./izgara.js')]), al = async f => paketAc(await (await fetch(`./veri/${f}.bin`)).arrayBuffer()), [a, y] = [await al('arazi'), await al('yol')], h = yukseklikci(a), t0 = h(x0, z0) + 0.05, N = 320, D = 4, bx = Math.round(x0 / D) * D, bz = Math.round(z0 / D) * D;
  const g = new THREE.PlaneGeometry(N * D, N * D, N, N).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + bx - x0, h(p.getX(i) + bx, p.getZ(i) + bz) - t0, p.getZ(i) + bz - z0); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#7d7152' })); m.receiveShadow = true; sahne.add(m);
  const v = [], n = []; y.sinif.forEach((s, i) => { let x = y.ilk[i * 2], z = y.ilk[i * 2 + 1], on = null; for (let k = y.bas[i]; k < y.bas[i + 1]; k++) { x += y.fark[k * 2]; z += y.fark[k * 2 + 1]; const b = [x / 10, z / 10]; if (on && !y.yk[k] && Math.abs(b[0] - x0) < 600 && Math.abs(b[1] - z0) < 600) { const L = Math.hypot(b[0] - on[0], b[1] - on[1]) || 1, w = y.gen[i] / 8, nx = -(b[1] - on[1]) / L * w, nz = (b[0] - on[0]) / L * w, S = Math.max(1, Math.ceil(L / 3)); for (let q = 0; q < S; q++) { const c = t => { const X = on[0] + (b[0] - on[0]) * t, Z = on[1] + (b[1] - on[1]) * t; return [[X + nx, Z + nz], [X - nx, Z - nz]].map(([a2, b2]) => [a2 - x0, h(a2, b2) - t0 + 0.12, b2 - z0]); }, [A, B] = c(q / S), [C, E] = c((q + 1) / S); v.push(...A, ...C, ...B, ...B, ...C, ...E); } } on = b; } }); void n;
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); r.computeVertexNormals(); const rm = new THREE.Mesh(r, new THREE.MeshLambertMaterial({ color: '#4c4a47', side: THREE.DoubleSide })); rm.receiveShadow = true; sahne.add(rm);
}
const q = new URLSearchParams(location.search), ad = q.get('yapi'), bilgi = document.getElementById('b');
const cizer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
cizer.setPixelRatio(1); cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 0.95; cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(cizer.domElement);
const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(42, 1, 0.5, 6000);
sahne.fog = new THREE.Fog(0xffffff, 1, 1e5);
const gunes = new THREE.DirectionalLight(), gok = new THREE.HemisphereLight(); sahne.add(gunes, gunes.target, gok);
gunes.castShadow = true; gunes.shadow.mapSize.set(4096, 4096); gunes.shadow.normalBias = 0.25; gunes.shadow.bias = -0.0002;
let tabanlar = null, kok = null, boy = 60;
function saat(s) {
  const g = gunHesapla(s); evrenAyarla(g);
  gunes.color.copy(g.isikRenk); gunes.intensity = g.isikGuc; gok.color.copy(g.gokUst).lerp(g.ufuk, 0.45); gok.groundColor.copy(g.yer); gok.intensity = g.ortamGuc * 1.5;
  gunes.position.copy(g.isik).multiplyScalar(boy * 4); const c = gunes.shadow.camera, b = boy * 1.3; c.left = c.bottom = -b; c.right = c.top = b; c.near = 1; c.far = boy * 9; c.updateProjectionMatrix();
  sahne.background = g.ufuk.clone();
  const p = new THREE.PMREMGenerator(cizer), ks = new THREE.Scene(); ks.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: g.gokUst }, b: { value: g.ufuk }, c: { value: g.yer } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b,c;varying vec3 v;void main(){gl_FragColor=vec4(v.y>0.?mix(b,a,pow(v.y,.5)):mix(b,c,min(1.,-v.y*6.)),1.);}' })));
  sahne.environment = p.fromScene(ks).texture; sahne.environmentIntensity = 0.35;
}
function ciz() { cizer.setSize(innerWidth, innerHeight); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); cizer.render(sahne, kam); }
/** Kamerayı kurar ve çizer. hedef: bakılan nokta (yerel metre) */
window.__bak = (aci, egim, mesafe, hx = 0, hy = 8, hz = 0) => { const a = aci * Math.PI / 180, e = egim * Math.PI / 180; kam.position.set(hx + Math.sin(a) * Math.cos(e) * mesafe, Math.max(egimli ? -1e3 : 1.6, hy + Math.sin(e) * mesafe), hz + Math.cos(a) * Math.cos(e) * mesafe); kam.lookAt(hx, hy, hz); ciz(); bilgi.textContent = `${ad}  üçgen ${kok?.userData.ucgen ?? '-'}  ağ ${kok?.userData.ag ?? '-'}\naçı ${aci} eğim ${egim} mesafe ${mesafe} hedef ${hx},${hy},${hz}`; return true; };
window.__sahne = sahne; window.__saat = s => { saat(s); return true; };
window.__taban = v => { if (tabanlar) tabanlar.visible = v; return true; };
window.__ince = v => { if (kok) kok.userData.ince.visible = v; return true; };
try {
  const yer = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#a89f8c' })); yer.position.y = -0.06; yer.receiveShadow = true; { const k = YAPILAR.find(k => k.ad === ad); if (k?.egimli) { egimli = true; await arazili(...Object.values(xz(k.enlem, k.boylam))); } else sahne.add(yer); }
  const mod = await import(`./yapilar/${ad}.js?z=${Date.now()}`);
  kok = mod.kur(); { const i = new YapiIsik(); i.ekle(0, 0, kok.userData, sinirBul(kok)); i.bitir(); } kabartmaCiz(cizer); if (q.get('ham') !== '1') { const s = new Sikistirici(cizer); s.nesne(kok); s.bitir(); } sahne.add(kok);
  const kutu = new THREE.Box3().setFromObject(kok); boy = Math.max(20, kutu.getSize(new THREE.Vector3()).length() / 2);
  const c = await fetch(`./veri/referans/${ad}.json`); if (c.ok) {
    const j = await c.json(); tabanlar = new THREE.Group();
    for (const f of j.sekiller) { if (!f.n || f.n.length < 2) continue; const g = new THREE.BufferGeometry().setFromPoints(f.n.map(a => new THREE.Vector3(a[0], 0.35, a[1]))); tabanlar.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: f.t.building || f.t['building:part'] ? '#ff2030' : '#1040ff', depthTest: false, fog: false }))); }
    tabanlar.visible = q.get('taban') === '1'; sahne.add(tabanlar);
  }
  saat(+(q.get('saat') || 10));
  window.__bak(+(q.get('aci') || 30), +(q.get('egim') || 18), +(q.get('mesafe') || boy * 2.4), 0, +(q.get('hy') || kutu.max.y * 0.35), 0);
  let bas = null, d = { a: 30, e: 18, m: boy * 2.4 };
  addEventListener('pointerdown', e => bas = [e.clientX, e.clientY, d.a, d.e]); addEventListener('pointerup', () => bas = null);
  addEventListener('pointermove', e => { if (bas) { d.a = bas[2] - (e.clientX - bas[0]) * 0.4; d.e = Math.max(1, Math.min(89, bas[3] + (e.clientY - bas[1]) * 0.3)); window.__bak(d.a, d.e, d.m, 0, kutu.max.y * 0.35, 0); } });
  addEventListener('wheel', e => { d.m *= Math.exp(e.deltaY * 0.001); window.__bak(d.a, d.e, d.m, 0, kutu.max.y * 0.35, 0); });
  window.__hazir = 'tamam';
} catch (h) { bilgi.textContent = 'HATA ' + h.stack; window.__hazir = 'HATA ' + h.stack; }
