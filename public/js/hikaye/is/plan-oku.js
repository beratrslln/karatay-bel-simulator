// Büronun planını okuma: karton dosya açılır, tarih, sonra ortadaki halka. Halka kahramanın kendi çay izidir; plan onun defterinden çekilmiştir. Dosya kapanırken arasından bir kâğıt düşer: Müdür'e hiç gitmeyen dilekçe.
// Hiçbiri açıklanmaz: kamera ipucunda bir an fazla durur, telsizde biri basar ama konuşmaz.
import * as THREE from 'three'; import { Dosya, elde, HALKA_YER, DILEKCE } from './dosya.js'; import { bedenEk } from '../alet/beden.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), { sin, cos, PI, min, max, exp } = Math, sik = (v, a = 0, b = 1) => min(b, max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
/** Nermin'in cevabı: 7. görevde kimden şüphelenildiyse ona göre (secim.suphe) */
export const NERMIN = { nermin: 'Biliyorum ne sandığını. İşimize bakalım.', tuncay: 'Sen bilmişsin kimin olduğunu. Şimdi yol lazım.', cemal: 'Kim çizdiyse çizdi. Bana yol lazım.' };
export class PlanOku {
  constructor(d, { kot = d.zemin } = {}) { this.d = d; this.kot = kot; this.a = 'bekle'; this.t = 0; this.soz = new Set(); this.D = new Dosya(d, { dilekce: true, ad: '' }); this.D.gor(false); this.p = new THREE.Vector3(); this.h = new THREE.Vector3(); this.fov = 42; this.ilk = true; }
  yazi() { return { bekle: 'Büronun planına bak', halka: 'Telsize bas', dustu: 'Düşen kâğıdı al' }[this.a] || ''; }
  _de(ad, ...a) { if (this.soz.has(ad)) return false; this.soz.add(ad); this.d.telsiz(...a); return true; }
  _gec(a) { this.a = a; this.t = 0; }
  isler() {
    const d = this.d, o = d.oyuncu, l = []; if (this.a === 'bekle' && !d.konusuyor) l.push({ x: o.x, z: o.z, r: 9, ad: 'Planı aç', is: () => this._ac() });
    if (this.a === 'halka' && this.t > 0.6 && !d.konusuyor) l.push({ x: o.x, z: o.z, r: 9, ad: 'Telsize bas', is: () => { this._gec('sor'); d.ses1('telsiz-ac'); d.telsiz('Acemi', 'Bu planın ortasında çay halkası var.', 0.1); } }); if (this.a === 'dustu' && !d.konusuyor) l.push({ x: o.x, z: o.z, r: 9, ad: 'Düşen kâğıdı al', is: () => { this._gec('al'); bedenEk(d.isci).iste('egil', 1, { a: 1.0, m: 0.24 }, 0.6); } }); return l;
  }
  _ac() { const d = this.d, o = d.oyuncu, x = o.x, z = o.z, b = this.bas = o.don; this.x = x; this.z = z; this._gec('oku'); this.D.gor(true).kapakAci(0); d.ses1('defter-kapak', { g: 0.7 }); bedenEk(d.isci).iste('egil', 1, { a: 0.24, m: 0.01 }, 0.6); d.muzik?.guc?.(0.12); o.is({ durus: 'dur', gecis: 0.4, yakin: 0.03, yer: () => ({ x, y: this.kot(x, z), z, bas: b }), kamera: (k, dt) => this._kamera(dt) }); }
  /** Kişiye göre yer: önü, sağı, yerden yüksekliği */
  _yer(on, sag, y, o) { const s = sin(this.bas), c = cos(this.bas); return o.set(this.x + s * on + c * sag, this.kot(this.x, this.z) + y, this.z - c * on + s * sag); }
  _kamera(dt) {
    const D = this.D, a = this.a, t = this.t; let fov = 40, hiz = 3.2; if (a === 'oku' || a === 'halka' || a === 'sor') { const k = a === 'oku' ? yum(3.6, 7.4, t) : a === 'halka' ? 1 : 1 - yum(3.2, 5.5, t); this._yer(-0.16, 0.23, 1.72, V); D.nokta(0, 0, 0, W); D.nokta(HALKA_YER[0] + 0.012, HALKA_YER[1] + 0.052, 0.175, Q1); V.lerp(Q1, k); D.nokta(...HALKA_YER, 0, Q2); W.lerp(Q2, k); fov = kar(38, 34, k); hiz = 5; }
    else if (a === 'kapa' || a === 'dustu' || a === 'al') { this._yer(-0.42, 1.12, 1.66, V); this._yer(0.50, 0.12, 0.50, W); fov = 44; hiz = 2.6; }
    else { D.dil.updateMatrixWorld(); D.dil.localToWorld(V.set(0.006, 0.355, 0.03)); D.dil.localToWorld(W.set(0, 0, 0.002)); fov = 50; /* göğsün önünden: gövde kadraja girmez */ hiz = 3; }
    if (this.ilk) { this.ilk = false; this.p.copy(V); this.h.copy(W); this.fov = fov; } const w = 1 - exp(-dt * hiz); this.p.lerp(V, w); this.h.lerp(W, w); this.fov += (fov - this.fov) * w; return { p: this.p, h: this.h, fov: this.fov };
  }
  /** Dönüş: bitti mi */
  adim(dt) {
    const d = this.d, D = this.D, i = d.isci; this.t += dt; const t = this.t, c = d.suren('cizirti'); if (this.a === 'bekle') return false;
    if (D.dus) this._dus(dt);
    if (this.a === 'oku' || this.a === 'halka' || this.a === 'sor') { D.kapakAci(this.a === 'oku' ? yum(0.35, 1.5, t) : 1).tut(i, { sal: d.t || 0 }); d.yonet?.lambaKoy?.(...D.nokta(0.05, -0.1, 0.75, V).toArray(), 0.16); }
    if (this.a === 'oku') { if (t > 1.7) this._de('a', '', '“17 Eylül.” Üç aylık bu.', 0.1); if (t > 7.0) d.muzik?.guc?.(0); if (t > 8.6 && !d.konusuyor && this._de('b', '', 'Bu halka… benim defterimdeki.', 0.1)) this.d.titret?.(0.1); if (this.soz.has('b') && !d.konusuyor && t > 10) { this._de('c', '', 'Çizim sanmış. Çay izi o.', 0.4); if (t > 11 && !d.konusuyor) this._gec('halka'); } }
    else if (this.a === 'sor') { if (d.konusuyor && !this.soz.has('n')) this.t = 0; c?.guc(this.soz.has('n') ? 0 : 0.3 * yum(0.2, 0.8, t) * (1 - yum(2.4, 2.9, t))); if (t > 3.2 && !this.soz.has('n')) { this._de('n', 'Nermin', NERMIN[d.kayit.k.secim.suphe] || NERMIN.cemal, 0.2); d.kayit.sec('halka', 1); d._iz?.bildir?.('Büronun planında benim çay halkam var.'); } if (this.soz.has('n') && !d.konusuyor && t > 5.6) { this._gec('kapa'); d.ses1('defter-kapak', { g: 0.8 }); } }
    else if (this.a === 'kapa') { D.kapakAci(1 - yum(0, 0.7, t)).tut(i, { eg: kar(0.66, 1.15, yum(0.3, 1.1, t)), yuk: kar(1.13, 1.05, yum(0, 1, t)) }); if (t > 0.8 && !D.dus && !this.dustu) { d.grup.attach(D.dil); D.dus = { t: 0, a: D.dil.position.clone(), q: D.dil.quaternion.clone(), b: this._yer(0.62, 0.10, 0.02, new THREE.Vector3()) }; d.ses1('defter-kapak', { g: 0.25, hiz: 1.5 }); } if (this.dustu && t > 2.6) this._gec('dustu'); }
    else if (this.a === 'dustu') D.tut(i, { eg: 1.15, yuk: 1.05 });
    else if (this.a === 'al') { if (t < 0.55) i.elHedef('sol', null); i.elHedef('sag', V.copy(D.dil.position).setY(D.dil.position.y + 0.03)); if (t > 0.35) D.gor(false); if (t > 0.95) { this._gec('dilekce'); this.g0 = { p: D.dil.position.clone(), q: D.dil.quaternion.clone() }; bedenEk(i).iste('egil', 1, { a: 0.08, m: 0.01 }, 0.7); d.ses1('kalem-cizgi', { g: 0.5 }); } }
    else if (this.a === 'dilekce') { const k = yum(0, 0.9, t); elde(i, D.dil, DILEKCE[0] / 2 + 0.010, { on: 0.43, yuk: 1.20, eg: 0.42, sal: d.t || 0, bas: this.g0, k, alt: 0.008, asagi: 0.070 }); d.yonet?.lambaKoy?.(D.dil.position.x, D.dil.position.y + 0.75, D.dil.position.z, 0.16 * k); if (t > 1.6) this._de('d', '', 'Benim yazım bu. Ağacın dilekçesi.', 0.1); if (this.soz.has('d') && !d.konusuyor) this._de('e', '', 'Kayıt yeri boş. Müdür doğru demiş.', 0.6); if (this.soz.has('e') && !d.konusuyor && !this.bas1) { this.bas1 = t; d.ses1('telsiz-ac'); } if (this.bas1) c?.guc(0.12 * (t - this.bas1 < 1.9 ? 1 : 0)); if (this.bas1 && t > this.bas1 + 0.5) this._de('f', 'Tuncay', '…', 0.1); if (this.bas1 && t > this.bas1 + 2.6 && !d.konusuyor) { d.ses1('telsiz-kapa'); return true; } }
    return false;
  }
  _dus(dt) { const D = this.D, q = D.dus; q.t = min(1, q.t + dt / 1.5); const u = q.t; D.dil.scale.y = min(1, 0.04 + u * 4); const s = sin(u * 10.5) * (1 - u) * 0.13 * min(1, u * 5), b = this.bas; D.dil.position.lerpVectors(q.a, q.b, u).add(V.set(cos(b) * s, 0.10 * sin(u * 21) * (1 - u) * u, sin(b) * s)); D.dil.position.y = kar(q.a.y, q.b.y, 0.35 * u + 0.65 * u * u) + 0.02 * sin(u * 21) * (1 - u); Q.setFromEuler(E.set(sin(u * 10.5 + 1) * 0.5 * (1 - u), -b + 0.6 * u, cos(u * 10.5) * 0.45 * (1 - u))); D.dil.quaternion.copy(q.q).slerp(Q, min(1, u * 3)); if (u >= 1) { D.dus = null; this.dustu = true; } }
  birak() { const d = this.d; this.D.dil?.removeFromParent(); this.D.dil?.traverse(o => o.geometry?.dispose()); this.D.boz(); d.isci?.elHedef('sag', null).elHedef('sol', null); bedenEk(d.isci).iste('egil', 0, {}, 0.5); d.suren('cizirti')?.guc(0); if (d.oyuncu.mod) d.oyuncu.birak(0.4); }
}
const Q1 = new THREE.Vector3(), Q2 = new THREE.Vector3(); void PI;
