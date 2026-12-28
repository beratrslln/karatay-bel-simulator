// Hikâyenin yeni modellerini ve sahnelerini ekran kartına oyunu durdurmadan hazırlar.
//   isle(kok)  modelin kabartması çizilir, dokuları arka planda sıkışır; sıkışan doku bütün malzemelerde birden değişir
//              Oyun sürerken eklenen modelin yeni malzemesi, programı hazır olana dek (çoğu yarım saniyeden kısa) çizilmez: ilk karede derlense oyun bir saniyeden uzun dururdu
//   derle()    sahnedeki yeni malzemelerin programları: her seferinde bir program gönderilir, hepsi hazır olunca değişkenleri de okunur. İlk çizimde sorulsa oyun kartın bütün sırasını beklerdi
import { kabartmaCiz } from '../ortak.js'; import { kartBitsin, nefes } from '../arac.js'; import { YavasSikistirici } from '../yavas-sikistir.js';
const DILIM = 10, simdi = () => performance.now(), malzeme = o => Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
/** Aynı malzeme bunlardan biri değişince başka program ister */
const tur = o => { const g = o.geometry, a = g?.attributes || {}, m = g?.morphAttributes || {}; return `${+!!o.isInstancedMesh}${+!!o.instanceColor}${+!!o.isSkinnedMesh}${+!!o.isBatchedMesh}${+!!o.receiveShadow}${+!!o.castShadow}${+!!o.isPoints}${+!!a.tangent}${a.color?.itemSize || 0}${+!!a.uv1}${+!!a.uv2}${m.position?.length || 0}`; };

export class Hazirlik {
  /** hedef(): oyunun çizdiği hedef; golge(nesneler): gölge programlarını gönderir, malzemelerini verir; ortulu(): perde inik mi; acele(): arkasında kare de çizilmiyor, dokular beklemeden verilir; sikistir: kart destekliyorsa dokular sıkışır */
  constructor({ cizer, sahne, kam, hedef = () => null, golge = null, ortulu = () => false, acele = ortulu, sikistir = true }) { Object.assign(this, { cizer, sahne, kam, hedef, golge, ortulu, acele }); this.sik = sikistir ? new YavasSikistirici(cizer) : null; if (!this.sik?.acik) this.sik = null; this.sira = new Set(); this.mal = new Set(); this.is = null; this.bilinen = new WeakSet(); this.gizli = new Set(); this.zincir = Promise.resolve(); }

  // ---- dokular ----
  /** hep: hazır olmasa da görünür (oyuncunun kendisi) */
  isle(kok, hep = false) {
    const M = new Set(), T = new Set(); kok.traverse(o => { for (const m of malzeme(o)) M.add(m); }); for (const m of M) for (const k in m) if (m[k]?.isTexture) T.add(m[k]); kabartmaCiz(this.cizer, T); if (!hep && !this.ortulu()) this._beklet(kok, M); const s = this.sik; if (!s) return;
    const degis = new Map(); for (const t of T) if (s.depo.has(t)) degis.set(t, s.depo.get(t)); else if (s._uygun(t)) this.sira.add(t); if (degis.size) this._tak(M, degis); if (this.sira.size) { for (const m of M) this.mal.add(m); this.is ||= this._sikistir(); }
  }
  _beklet(kok, M) {
    const l = []; for (const m of M) if (m.visible && !m.userData.sivil && !this.cizer.properties?.get(m).currentProgram) { m.visible = false; this.gizli.add(m); l.push(m); } if (!l.length) return;
    this.zincir = this.zincir.then(nefes).then(() => this._derle(this._liste(kok), 8000)).catch(h => console.warn('ısınma:', h.message)).then(() => this._goster(l));
  }
  _goster(l) { for (const m of l) if (this.gizli.delete(m)) m.visible = true; }
  _tak(M, degis) { for (const m of M) for (const k in m) { const n = degis.get(m[k]); if (n) m[k] = n; } }
  async _sikistir() {
    const s = this.sik, biten = []; await nefes(); try { this.hz ||= s.hazirla(2048); await this.hz; while (this.sira.size) { const t = this.sira.values().next().value; this.sira.delete(t); let n = t; try { n = await (this.simdiki = s.yavas(t, !this.acele())); } catch (h) { if (this.cizer.getContext().isContextLost()) throw h; console.warn('hikâye dokusu:', h.message); } if (n !== t) { this._tak(this.mal, new Map([[t, n]])); biten.push(t); } } } catch (h) { console.warn('doku sıkıştırma:', h.message); this.sira.clear(); } finally { this.is = this.simdiki = null; this.mal.clear(); s._birak(biten); }   // resimler en sonda kapanır: aynı resmi iki doku paylaşabilir
  }
  /** Bekleyen dokuları bekler, en çok ms kadar */
  dokular(ms) { return this.is ? Promise.race([this.is, new Promise(r => setTimeout(r, ms))]) : Promise.resolve(); }

  /** Karta verilmekte olan doku bitince: perde kalkarken model yarım dokuyla görünmesin */
  suan() { return Promise.race([Promise.resolve(this.simdiki).catch(() => {}), new Promise(r => setTimeout(r, 1500))]); }

  // ---- gölgelendiriciler ----
  /** Her malzemenin her biçiminden bir nesne */
  _liste(kok) {
    const gor = new Map(), L = []; kok.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isLine && !o.isSprite) return; const a = tur(o); let yeni = false; for (const m of malzeme(o)) { let s = gor.get(m); if (!s) gor.set(m, s = new Set()); if (!s.has(a)) { s.add(a); yeni = true; } } if (yeni) L.push(o); }); return L;
  }
  /** sis(f): programlar sahnenin sisi yerine bununla derlenir (hava-ac.js); sur(): yanlış dönünce kalanı bırakılır */
  async derle({ enCok = 25000, sis = null, sur = () => true } = {}) { await this._derle(this._liste(this.sahne), enCok, sis, sur); this._goster([...this.gizli]); }
  async _derle(L, enCok, sis = null, sur = () => true) {
    const c = this.cizer, bas = simdi(), P = c.info.programs;
    for (let i = 0; i < L.length && simdi() - bas < enCok && sur();) { const n = P.length, t = simdi(), eski = c.getRenderTarget(), f0 = this.sahne.fog; c.setRenderTarget(this.hedef()); if (sis) this.sahne.fog = sis(f0); try { c.compile({ traverseVisible() {}, traverse: f => { do f(L[i++]); while (i < L.length && P.length === n && simdi() - t < DILIM); } }, this.kam, this.sahne); } finally { c.setRenderTarget(eski); this.sahne.fog = f0; } if (P.length > n) await kartBitsin(c); else await nefes(); }
    if (this.golge) { const n = P.length, eski = c.getRenderTarget(); try { this.golge(L); } finally { c.setRenderTarget(eski); } if (P.length > n) await kartBitsin(c); }
    let bek = P.filter(p => !this.bilinen.has(p)); while (bek.length && simdi() - bas < enCok && sur()) { await kartBitsin(c); bek = bek.filter(p => { if (!p.isReady()) return true; this.bilinen.add(p); (this.oku ||= []).push(p); return false; }); }
    let t = simdi(); for (const p of this.oku || []) { p.getUniforms(); p.getAttributes(); if (simdi() - t > DILIM) { await nefes(); t = simdi(); } } this.oku = null;
  }
}
