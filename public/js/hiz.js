// Teşhis yazısı: adresin sonuna ?hiz eklenince köşede kare hızı, işlemci ve ekran kartı süresi, çizim sayısı, düzey ve cihaz yazar. Bu adres kullanılmadıkça dosya indirilmez.
const PENCERE = 10000, DUZEY = { gercek: 'En gerçekçi', yuksek: 'Yüksek', orta: 'Dengeli', dusuk: 'Hızlı', hafif: 'Çok hafif', oto: 'Kendiliğinden' };
const orta = (l, p = 0.5) => { if (!l.length) return NaN; const s = l.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
export const duzeyAdi = (secili, acik) => secili === 'oto' ? `${DUZEY.oto} (${DUZEY[acik] || acik})` : DUZEY[secili] || secili;
/** "ANGLE (ARM, Mali-G57 MC2, OpenGL ES 3.2 v1.r38…)" → "Mali-G57 MC2" */
export const kartAdi = ad => { const m = /^ANGLE \((.*)\)$/.exec(ad || ''); if (!m) return (ad || 'bilinmiyor').slice(0, 60); const p = m[1].split(', '); return (p[1] || p[0]).replace(/ \(0x.*$| Direct3D.*$/, '').slice(0, 60); };
export const bin = n => n >= 1e6 ? (n / 1e6).toFixed(2).replace('.', ',') + ' milyon' : n >= 1000 ? Math.round(n / 1000) + ' bin' : String(n);
/** Son on saniyenin kareleri. al(an, js, gpu): çizilmiş bir kare. ozet(an): kare/sn, en uzun kare, JS süresi, 50 ms'yi geçen kare sayısı */
export class Sayac {
  constructor() { this.l = []; this.son = 0; }
  al(an, js) { if (this.son && an - this.son < 2000) this.l.push({ an, ara: an - this.son, js }); this.son = an; while (this.l.length && this.l[0].an < an - PENCERE) this.l.shift(); }
  ozet(an) { const yakin = this.l.filter(k => k.an > an - 2000), t = yakin.reduce((s, k) => s + k.ara, 0), js = yakin.map(k => k.js), en = l => l.reduce((a, b) => Math.max(a, b), 0); return { hiz: t ? yakin.length * 1000 / t : 0, enKare: en(this.l.map(k => k.ara)), js: orta(js), enJs: en(this.l.map(k => k.js)), takilma: this.l.filter(k => k.ara > 50).length, enKisa: orta(this.l.map(k => k.ara), 0.05) }; }
}
/** Ekran kartı süresi: destekleyen tarayıcıda her sekizinci kare ölçülür */
class Kart {
  constructor(gl) { this.gl = gl; this.x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.sira = []; this.l = []; this.n = 0; this.acik = null; }
  bas() { if (this.acik) this.bit(); /* önceki kare yarıda kalmış */ if (!this.x || this.n++ % 8 || this.sira.length > 3) return; const q = this.gl.createQuery(); try { this.gl.beginQuery(this.x.TIME_ELAPSED_EXT, q); this.acik = q; } catch { this.x = null; } }
  bit() { const { gl, x } = this; if (this.acik) { gl.endQuery(x.TIME_ELAPSED_EXT); this.sira.push(this.acik); this.acik = null; } while (this.sira.length && gl.getQueryParameter(this.sira[0], gl.QUERY_RESULT_AVAILABLE)) { const q = this.sira.shift(); if (!gl.getParameter(x.GPU_DISJOINT_EXT)) { this.l.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); if (this.l.length > 12) this.l.shift(); } gl.deleteQuery(q); } }
  get ms() { return this.l.length ? orta(this.l) : NaN; }
}
/** Tarayıcının bildirdiği uzun kareler: en uzun işin dosyası ve işlevi */
const uzunlar = l => { try { if (!PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) return; new PerformanceObserver(g => { for (const e of g.getEntries()) { let b = null; for (const s of e.scripts || []) if (!b || s.duration > b.duration) b = s; l.push({ an: e.startTime + e.duration, ms: e.duration, is: b ? `${(b.sourceURL || '').split('/').pop().split('?')[0] || b.invoker || ''} ${b.sourceFunctionName || ''} ${Math.round(b.duration)}`.trim() : 'betik dışı' }); } while (l.length > 40) l.shift(); }).observe({ type: 'long-animation-frame' }); } catch { /* bu tarayıcıda yok */ } };
/** Döner: { bas(): karenin başında, bit(t): sonunda }. bilgi(): { secili, acik, oran, durum, sesK } */
export function hizKur({ cizer, bilgi }) {
  const gl = cizer.getContext(), e = document.createElement('pre'), S = new Sayac(), K = new Kart(gl), U = [], u = gl.getExtension('WEBGL_debug_renderer_info'), ad = kartAdi(u ? gl.getParameter(u.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); uzunlar(U);
  e.id = 'hiz'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:fixed;left:calc(6px + env(safe-area-inset-left, 0px));top:calc(6px + env(safe-area-inset-top, 0px));z-index:9999;margin:0;padding:5px 8px;font:600 10px/1.4 ui-monospace,Menlo,Consolas,monospace;color:#f3f1ec;background:rgb(12 13 15 / .72);border-radius:5px;pointer-events:none;white-space:pre-wrap;max-width:min(320px,60vw);'; document.body.append(e);
  let kare = -1, a = 0, yazAn = 0; const ms = v => v === v ? v < 10 ? v.toFixed(1).replace('.', ',') : String(Math.round(v)) : '?';
  return { bas() { a = performance.now(); K.bas(); }, bit(t) {
    const js = performance.now() - a, i = cizer.info; K.bit(); if (i.render.frame !== kare) { kare = i.render.frame; S.al(t, js); } if (t - yazAn < 500) return; yazAn = t; const o = S.ozet(t), b = bilgi(), c = cizer.domElement, h = performance.memory?.usedJSHeapSize; while (U.length && U[0].an < t - PENCERE) U.shift(); let uz = null; for (const q of U) if (!uz || q.ms > uz.ms) uz = q;
    e.textContent = [`${o.hiz ? ms(o.hiz) + ' kare/sn' : 'sahne çizilmiyor'}   en uzun ${ms(o.enKare)} ms   takılma ${o.takilma}`, `JS ${ms(o.js)} ms (en çok ${ms(o.enJs)})   kart ${K.x ? ms(K.ms) + ' ms' : 'ölçülemiyor'}`, `${i.render.calls} çizim   ${bin(i.render.triangles)} üçgen   ${i.programs?.length ?? '?'} program`, `${duzeyAdi(b.secili, b.acik)}   ${b.durum}`, `${c.width}×${c.height} (${Math.round(b.oran * 100)}%)   ekran ${innerWidth}×${innerHeight} ×${(devicePixelRatio || 1).toFixed(2).replace('.', ',')}   ~${Math.round(1000 / (o.enKisa || 16.7))} Hz`, `${ad}   ${navigator.deviceMemory || '?'} GB   ${navigator.hardwareConcurrency || '?'} çekirdek${h ? '   JS bellek ' + Math.round(h / 1048576) + ' MB' : ''}`, b.sesK ? `ses ${b.sesK.state} ${b.sesK.sampleRate} Hz   gecikme ${ms((b.sesK.baseLatency || 0) * 1000)}+${ms((b.sesK.outputLatency || 0) * 1000)} ms` : '', uz ? `en uzun iş ${ms(uz.ms)} ms: ${uz.is}` : ''].filter(Boolean).join('\n');
  } };
}
