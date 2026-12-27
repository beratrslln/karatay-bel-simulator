// Gece görevinin yükünü hafifletir: görüş dışındaki parıltı çizilmez, diz çökerken Koş düğmesi saklanır.
import * as THREE from 'three';
/** Tepe lambasının parıltısı ile ışık kolları görüş dışındayken çizilmez. 9 m: kolların boyu */
export function gorusle(k) { for (const o of [k.nokta0, k.huz]) if (o && !o.frustumCulled) { o.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (k.olcu.yukseklik || 3) / 2, 0), k.olcu.boy + 9); o.frustumCulled = true; } return k; }
let gizli = false;
/** Dokunmatikteki Koş düğmesi: yer değiştirilemeyen işte saklanır, basılı kaldıysa bırakılır */
export function kosGizle(v) { v = !!v; if (v === gizli) return; const b = globalThis.document?.querySelector?.('#dKos'); if (!b?.style) return; gizli = v; b.style.display = v ? 'none' : ''; if (v) b.setAttribute('aria-pressed', 'false'); }
