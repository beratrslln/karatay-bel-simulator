// Simge yapıları ekransız kurar: tuval taklit edilir, yalnız köşe dizileri kullanılır. ekle.mjs ile { ad, x, y, z, r, agac: [ağ] } listesi döner
import fs from 'node:fs'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { registerHooks } from 'node:module';
export async function yapilar(OYUN) {
  const kok = pathToFileURL(OYUN.replace(/\\/g, '/').replace(/\/?$/, '/') + 'public/').href, eski = globalThis.fetch;
  registerHooks({ resolve: (ad, b, s) => ad === 'three' ? { url: kok + 'vendor/three/three.module.js', shortCircuit: true } : s(ad, b) });
  globalThis.fetch = async (u, o) => { const h = String(u?.href || u); if (!h.startsWith('file:')) return eski(u, o); const b = fs.readFileSync(fileURLToPath(h)); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), json: async () => JSON.parse(b), text: async () => b.toString() }; };
  const bos = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4) : k === 'width' ? 10 : bos, apply: () => bos, set: () => true });
  globalThis.document ??= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => bos, toDataURL: () => '', addEventListener() {} }), fonts: { load: async () => [] } };
  globalThis.Path2D ??= class {}; const al = y => import(kok + 'js/' + y), { YAPILAR } = await al('yapi-liste.js'), { xz } = await al('cografya.js'), { yapiKur } = await al('ortak.js'), { paketAc } = await al('paket.js'), { yukseklikci } = await al('izgara.js');
  const b = fs.readFileSync(fileURLToPath(kok + 'veri/arazi.bin')), arazi = yukseklikci(paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))), l = [];
  for (const y of YAPILAR) { const m = await al(`yapilar/${y.ad}.js`), [x, z] = xz(y.enlem, y.boylam), { g } = yapiKur(m.kur, null, true), ag = []; g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.material.userData?.led) ag.push(o); }); l.push({ ...y, m, x, z, y: arazi(x, z) + 0.05, ag }); }
  yapilar.son = { l, arazi, kok, al }; return yapilar.son;
}
