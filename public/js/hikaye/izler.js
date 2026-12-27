// Hikâyenin şehirde bıraktığı izler: 2. görevde dökülen yama oyunun geri kalanında da yerinde durur (9. görev oraya döner).
// Kayıtta yama yoksa hiçbir şey yüklenmez. Görevin kendisi oynanırken gizlenir: aynı yerde yeniden çukur vardır.
let su = null;
/** o: { sahne, zemin, isle, secim } secim: kayit.k.secim. Yama değişmişse yeniden kurar */
export async function izleriKur({ sahne, zemin, isle, secim }) {
  const v = secim?.yama; if (!v) return su; const ozet = typeof v === 'string' ? v : JSON.stringify(v); if (su?.ozet === ozet) return su;
  const { yamaKur } = await import('./yuzey/asfalt.js'), y = yamaKur({ zemin, isle }, v), gizli = !!su?.gizli; su?.y.grup.removeFromParent(); su?.y.boz(); y.grup.visible = !gizli; sahne.add(y.grup); return su = { y, ozet, gizli };
}
/** Görev kendi çukurunu kazarken eski yama görünmez */
export function izGizle(v) { if (!su) return; su.gizli = v; su.y.grup.visible = !v; }
