// Haritadaki altı ışığın sokaktaki karşılığı: araç oyuncunun görüş uzaklığına girince gerçek gövdesiyle görünür, haritadaki yerinde yürür, işi başındaysa çalışır.
// Yer, yön ve hız canli.js'ten gelir; burası yalnız gövdeyi yola oturtur ve ışıklarını yakar.
import * as THREE from 'three'; import { SIRA } from './canli.js';
const A = {}, B = {}, sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Araç gövdesi az kar tutar (atmosfer.js KAR_AZ) */
export const azKar = g => { g.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial && !m.defines?.KAR_AZ) { m.defines = { ...m.defines, KAR_AZ: 1 }; m.needsUpdate = true; } }); return g; };
/** Aracı iki dingiliyle yere oturtur. x, z: ortası */
export function otur(d, a, x, z, bas, yol = 0, dir = 0) { const D = (a.olcu.dingil || 4.4) / 2, sn = Math.sin(bas), cs = Math.cos(bas), yo = d.zemin(x + sn * D, z - cs * D), ya = d.zemin(x - sn * D, z + cs * D), sa = d.zemin(x + cs, z + sn), so = d.zemin(x - cs, z - sn), g = a.grup; g.position.set(x, (yo + ya) / 2 + 0.02, z); g.rotation.set(0, 0, 0); g.rotateY(-bas); g.rotateX(Math.atan2(yo - ya, D * 2)); g.rotateZ(Math.atan2(sa - so, 2)); g.updateMatrixWorld(true); const r = a.olcu.yaricap || 0.5; a.teker(a.tekerler.map(() => yol / r), dir); a.hiz(0); return a; }

/** (x, y, z)'ye asılı çalışma lambası: yonetmen.calisma'nın beklediği biçimde */
export const isLambasi = (x, y, z, guc = 4) => ({ guc, olcu: { arka: -0.55 }, grup: { matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y - 2.75, z, 1] } } });
export class CanliSokak {
  /** sahip: görevin kendi sürdüğü araçlar (haritadan alınmaz); lamba: işin başına çevrilmiş çalışma lambası (isLambasi çıktısı) */
  constructor(d, canli, { uzak = 210 } = {}) { this.d = d; this.canli = canli; this.uzak = uzak; this.sahip = new Set(); this.yol = {}; this.dir = {}; this.t = 0; for (const t of SIRA) { const a = d.araclar[t] || d.arac(t); azKar(a.grup); a.kir(0.55); a.grup.visible = false; this.yol[t] = 0; this.dir[t] = 0; } }
  adim(dt) {
    this.t += dt; const { d, canli } = this, k = d.kam.position, G = []; for (const tur of SIRA) {
      const a = d.araclar[tur]; if (!a) continue; const s = canli?.arac[tur], ben = this.sahip.has(tur); if (!ben) { if (!s || s.kilit) { a.grup.visible = false; continue; } const u = Math.hypot(s.x - k.x, s.z - k.z), gor = u < this.uzak && s.durum !== 'gizli'; a.grup.visible = gor; if (!gor) continue;
        let x = s.x, z = s.z, bas = s.bas, dir = 0; if (s.yol) { const D = (a.olcu.dingil || 4.4) / 2; if (s.u > D && s.u < s.yol.boy - D) { canli.yerinde(s, s.u + D, A); canli.yerinde(s, s.u - D, B); x = (A.x + B.x) / 2; z = (A.z + B.z) / 2; bas = Math.atan2(A.x - B.x, -(A.z - B.z)); dir = sik(Math.atan2(Math.sin(A.bas - bas), Math.cos(A.bas - bas)) * 1.3, -0.5, 0.5); } } this.dir[tur] += (dir - this.dir[tur]) * Math.min(1, dt * 5); this.yol[tur] += s.hiz * dt; otur(d, a, x, z, bas, this.yol[tur], this.dir[tur]); s.bx = x; s.bz = z; s.bb = bas; const dur = s.durum === 'calisiyor' || s.durum === 'gidiyor' && s.hiz < 0.4; a.isik({ far: 1, park: 1, tepe: s.durum !== 'bos' ? 1 : 0, calisma: s.durum === 'calisiyor' ? 1 : 0, fren: dur ? 1 : 0 }); this._calis(tur, a, s); }
      if (a.grup.visible) G.push([Math.hypot(a.grup.position.x - k.x, a.grup.position.z - k.z), a, tur]);
    }
    G.sort((p, q) => p[0] - q[0]); const Y = d.yonet; Y.farBirak(); if (this.farSay !== 0) for (const [u, a] of G.slice(0, this.farSay ?? 2)) if (u < 160) Y.far(a); const t = G.find(q => q[1].durum.tepe); if (t && t[0] < 120) Y.tepe(t[1]); const c = G.find(q => q[1].durum.calisma); if (this.lamba) Y.calisma(this.lamba, this.lamba.guc); else if (c && c[0] < 60) Y.calisma(c[1]);
  }
  /** İş başındaki araç kımıldar: bom kalkar, bıçak iner */
  _calis(tur, a, s) { const p = s.durum === 'calisiyor' ? 1 - s.kalan / (s.top || 1) : 0, kub = Math.sin(sik(p) * Math.PI), H = a.hareketAdlari; if (tur === 'kar') a.hareket('bicak', s.durum === 'bos' ? 1 : 0.02); else if (tur === 'sepet' && H.includes('alt')) { a.hareket('alt', 0.75 * kub); a.hareket('ust', 0.6 * kub); } else if (tur === 'vinc' && H.includes('ana')) { a.hareket('ana', 0.6 * kub); a.hareket('kule', 0.25 * kub); } }
  gizle() { for (const t of SIRA) if (this.d.araclar[t]) this.d.araclar[t].grup.visible = false; }
}
