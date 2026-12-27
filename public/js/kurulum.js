// Oyunun telefona (ya da bilgisayara) uygulama gibi yüklenmesi ve internetsiz açılması.
// Tarayıcı yüklemeye izin verince isteği index.html başındaki küçük betik window.__kur içinde saklar.
/** Yükleme nasıl yapılır: cihazına göre adımlar. ua: tarayıcı kimliği, guvenli: adres https mi */
export function kurYolu({ ua = '', guvenli = true, dokunmatik = false } = {}) {
  const elma = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && dokunmatik);
  if (/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(ua)) return { baslik: 'Önce tarayıcıda aç', adim: ['Bu sayfa başka bir uygulamanın içinde açılmış.', `Menüden “Tarayıcıda aç”ı seç, oyunu ${elma ? 'Safari' : 'Chrome'} ile aç.`, 'Sonra yeniden bu düğmeye bas.'] };
  if (elma) return { baslik: 'Tam ekran için yükle', adim: ['Safari’de Paylaş düğmesine bas. Görünmüyorsa üç nokta menüsündedir.', '“Ana Ekrana Ekle”yi seç.', 'Oyunu ana ekrandaki simgesinden aç. Adres çubuğu görünmez.'] };
  if (!guvenli) return { baslik: 'Bu adresten yüklenmez', adim: ['Tarayıcı yalnız güvenli (https) adresten yüklemeye izin verir.', 'Oyun yüklenmeden de oynanır: “Tam ekran” düğmesine bas.'] };
  return { baslik: 'Oyunu yükle', adim: ['Tarayıcının üç nokta menüsünü aç.', dokunmatik ? '“Ana ekrana ekle”ye, sonra “Yükle”ye bas.' : 'Yükleme satırına bas.', 'Oyunu simgesinden aç. İnternet olmadan da çalışır.'] };
}
export function kurulumKur({ uygulamada, pencere }) {
  const dokunmatik = matchMedia('(pointer: coarse)').matches, dugme = document.querySelectorAll('[data-kur]'), elma = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const goster = () => { for (const b of dugme) { b.hidden = uygulamada || !(window.__kur || dokunmatik); b.textContent = elma ? 'Tam ekran için yükle' : dokunmatik ? 'Telefona yükle' : 'Bilgisayara yükle'; } };
  addEventListener('beforeinstallprompt', () => setTimeout(goster)); addEventListener('appinstalled', () => { window.__kur = null; uygulamada = true; goster(); }); goster();
  for (const b of dugme) b.addEventListener('click', async () => { const i = window.__kur; if (i) { window.__kur = null; i.prompt(); await i.userChoice.catch(() => {}); goster(); return; } const y = kurYolu({ ua: navigator.userAgent, guvenli: isSecureContext, dokunmatik }), p = document.querySelector('#p-kur'); p.querySelector('h2').textContent = y.baslik; p.querySelector('ol').replaceChildren(...y.adim.map(m => { const l = document.createElement('li'); l.textContent = m; return l; })); pencere('kur'); });
}
/** İnternetsiz açılış: oyun yüklendikten sonra dosyaların kopyası alınır. Güvenli olmayan adreste tarayıcı buna izin vermez */
export function kopyaAl() { if (!('serviceWorker' in navigator) || !isSecureContext) return; setTimeout(() => { const eski = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('cevrimdisi.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(r => { if (eski) r.active.postMessage('tazele'); }).catch(() => {}); }, 6000); }
