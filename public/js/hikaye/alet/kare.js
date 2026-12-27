// Oyun kamerası ile ara sahne arasındaki kesmesiz geçiş: sahnenin ilk karesi oyunun son karesi, son karesi oyunun ilk karesidir.
import * as THREE from 'three';
const V = new THREE.Vector3(), H = new THREE.Vector3();
/** Dikey görüş açısından mercek (mm): yonetmen.js merceKtenAci'nin tersi */
export const acidanMercek = fov => 18 * innerHeight / innerWidth / Math.tan(fov * Math.PI / 360);
/** Şu anki kamera → sahne anahtarı [t, x, y, z, hx, hy, hz, mercek] */
export function simdiki(kam, t = 0, uz = 6) { kam.getWorldDirection(H); V.copy(kam.position); return [t, V.x, V.y, V.z, V.x + H.x * uz, V.y + H.y * uz, V.z + H.z * uz, acidanMercek(kam.fov)]; }
/** Kişi (x, z)'de, kamera ky yönüne bakarken oyuncu.js'in kuracağı kare */
export function oyunKaresi(zemin, x, z, ky, t = 0, { ke = 0.1, uz = 3.3, omuz = 0.42, fov = 50 } = {}) { const c = Math.cos(ke), s = Math.sin(ke), X = Math.sin(ky), Z = -Math.cos(ky), ox = x + Math.cos(ky) * omuz, oz = z + Math.sin(ky) * omuz, oy = zemin(x, z) + 1.52; return [t, ox - X * c * uz, oy + s * uz, oz - Z * c * uz, ox + X * c * 6, oy - s * 6, oz + Z * c * 6, acidanMercek(fov)]; }
/** Sahne menüden de izlenebilir: görev açık değilse dünyası yüklenir, kişi ve kamera görevdeki yerine konur. Dönüş: görevin kaydı; görev açık değilse verilen örnek */
export async function sahneHazir(d, no, kisi, ornek) { const h = d.hik, tek = !h.acik; for (const a of Object.keys(d.v)) delete d.v[a]; d.v.tek = tek; h.konusma = null; h.sira = []; if (h.e?.telsiz) h.e.telsiz.style.opacity = 0; h.f?.hava?.kesme?.(); /* oyunda yarım kalan söz sahnenin altında asılı kalmasın */ if (!tek) return h.g.v; await h.hazirla(no); h.isci.grup.visible = true; h.oyuncu.koy(kisi.x, kisi.z, kisi.bas, kisi.ky ?? kisi.bas); const k = h.oyuncu.kamera(1, h.kam); h.kam.fov = k.fov; h.kam.updateProjectionMatrix(); h.kam.updateMatrixWorld(true); return ornek; }
/** Sahnenin topla'sında: menüden izlenen sahnenin dünyası kalkar */
export const sahneBitti = d => { d.hik.f?.hava?.kesme?.(); if (d.v.tek) { d.v.tek = false; d.hik.topla(); } };
/** Sahnenin ilk çekimini oyunun o anki karesinden başlatır (kur içinde çağrılır) */
export function karedenBasla(d, kam = d.kam) { const c = d.simdi.cekim[0]; c.kam[0] = [...simdiki(kam, 0, Math.hypot(c.kam[1][4] - c.kam[1][1], c.kam[1][6] - c.kam[1][3]) || 6), 0]; return c; }
/** Son çekimi oyunun ilk karesinde bitirir. kisi: { x, z, bas, ky } */
export function kareyeBitir(d, kisi) { const c = d.simdi.cekim.at(-1), k = c.kam.at(-1); c.kam[c.kam.length - 1] = [...oyunKaresi(d.zemin, kisi.x, kisi.z, kisi.ky ?? kisi.bas, k[0]), 0]; return c; }
