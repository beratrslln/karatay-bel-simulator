// Telefonda oyun yatay ve tam ekran oynanır. Dik tutulunca uçuş durur ve "yan çevir" ekranı çıkar.
// Android'de ilk dokunuşta tam ekrana geçilir, yön kilitlenir. iPhone tarayıcısı sayfaya tam ekran vermez; orada oyun ana ekrana
// eklenince tam ekran açılır (kurulum.js).
const belge = document.documentElement, tamAc = belge.requestFullscreen || belge.webkitRequestFullscreen, tamKapat = document.exitFullscreen || document.webkitExitFullscreen;
/** Oyun ana ekrandaki simgesinden açıldı: adres çubuğu zaten yok */
export const uygulamada = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
export const tamVar = !!tamAc && !uygulamada;
export function yatayKur(kok, { dikOldu = () => {} } = {}) {
  const telefon = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600, dik = matchMedia('(orientation: portrait)'), e = document.getElementById('cevir');
  const acik = () => !!(document.fullscreenElement || document.webkitFullscreenElement), yonKilit = !!screen.orientation?.lock;
  const tam = async () => { if (tamVar && !acik()) try { await tamAc.call(belge, { navigationUI: 'hide' }); } catch { return false; } if (telefon) try { await screen.orientation.lock('landscape'); } catch { /* yön kilidi yoksa oyuncu kendisi çevirir */ } return acik() || uygulamada; };
  const dugmeler = () => { for (const b of document.querySelectorAll('[data-tam]')) { b.hidden = !tamVar || (b.id === 'dTam' && (!telefon || acik())); if (b.id !== 'dTam') b.textContent = acik() ? 'Tam ekrandan çık' : 'Tam ekran'; } };
  for (const o of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(o, dugmeler); dugmeler();
  for (const b of document.querySelectorAll('[data-tam]')) b.addEventListener('click', () => { b.blur(); if (acik()) tamKapat.call(document); else tam(); });
  if (!telefon) { e.remove(); return { telefon, iste() {}, get dik() { return false; } }; }
  kok.classList.add('telefon'); if (tamVar) document.addEventListener('click', o => { if (!o.target.closest('[data-tam]')) tam(); }, { once: true, capture: true });
  const bak = () => { e.hidden = !dik.matches; if (dik.matches) dikOldu(); }, kilit = tamVar && yonKilit;
  const d = e.querySelector('button'); d.hidden = !kilit; d.onclick = tam; e.querySelector('p').textContent = kilit ? 'Oyun yatay ekranda oynanıyor.' : 'Oyun yatay ekranda oynanıyor. Ekran dönmüyorsa telefonun dönüş kilidini kapat.';
  dik.addEventListener('change', bak); bak(); return { telefon, iste: tam, get dik() { return dik.matches; } };
}
