/* Konya Simülasyonu: internetsiz açılış (service worker).
   Bağlantı varken dosyalar hep sunucudan gelir, güncelleme hemen görünür. Bağlantı yokken son alınan kopyayla açılır.
   Kopya her açılıştan sonra topluca yenilenir; biri bile alınamazsa eskisi kalır, eski ve yeni dosyalar karışmaz.
   Araba ve insan modelleri, fizik, ses kayıtları ve menünün saatli resimleri büyüktür: açılışta indirilmez, ilk kullanıldıklarında kopyaya eklenir.
   Dosya listesi dosyalar.js içindedir, "npm run liste" üretir. */
'use strict';
importScripts('dosyalar.js');
const DEPO = 'konya-dosyalar-v1', ARA = 'konya-dosyalar-ara', BEKLE = 4000, LISTE = new Set(self.DOSYALAR), KOK = new URL('./', self.location.href).pathname;
const AGIR = /^(model|ses|medya\/saat|vendor\/rapier)\/|^veri\/sivil\.bin$/;
let kopuk = false, suren = null; // kopuk: sayfa kopyadan açıldı, öteki dosyalar da kopyadan gelsin
async function esitle() {
  const depo = await caches.open(DEPO); await caches.delete(ARA); const ara = await caches.open(ARA), sira = [...LISTE, 'dosyalar.js'], yeni = [];
  const isle = async () => { for (let d; (d = sira.shift());) { if (AGIR.test(d) && !await depo.match(d)) continue; const y = await fetch(d, { cache: 'no-cache' }); if (!y.ok) throw new Error(d + ' alınamadı: ' + y.status); const etiket = y.headers.get('ETag'), eski = await depo.match(d); if (eski && etiket && eski.headers.get('ETag') === etiket) { y.body?.cancel(); continue; } const h = { 'Content-Type': y.headers.get('Content-Type') || '' }; if (etiket) h.ETag = etiket; await ara.put(d, new Response(y.body, { headers: h })); yeni.push(d); } };
  await Promise.all([1, 2, 3, 4].map(isle)); for (const d of yeni) await depo.put(d, await ara.match(d)); await caches.delete(ARA);
  const gecerli = new Set([...LISTE, 'dosyalar.js'].map(d => new URL(d, self.location.href).href)); for (const k of await depo.keys()) if (!gecerli.has(k.url)) await depo.delete(k);
}
const tekEsitle = () => suren ||= esitle().finally(() => { suren = null; });
self.addEventListener('install', e => e.waitUntil(tekEsitle().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'tazele' && !self.registration?.installing) e.waitUntil(tekEsitle().catch(() => { /* bağlantı yok: eski kopya kalır */ })); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(KOK)) return; let ad = decodeURIComponent(u.pathname.slice(KOK.length)); if (!ad || ad === 'index.html') ad = './'; if (LISTE.has(ad)) e.respondWith(getir(e.request, ad)); else if (ad === 'dosyalar.js') e.respondWith((kopuk && e.request.destination === 'script' ? Promise.reject() : fetch(e.request)).catch(async () => await (await caches.open(DEPO)).match('dosyalar.js') || new Response(`self.SURUM = '${self.SURUM}';`, { headers: { 'Content-Type': 'text/javascript' } }))); }); // sayfa kopyadan açıldıysa kopyanın sürümü söylenir: hazır yapılar doğru sürümle okunur ve saklanır
async function sakla(ad, y) { try { const depo = await caches.open(DEPO), h = { 'Content-Type': y.headers.get('Content-Type') || '' }, etiket = y.headers.get('ETag'); if (etiket) { if ((await depo.match(ad))?.headers.get('ETag') === etiket) return y.body?.cancel(); h.ETag = etiket; } await depo.put(ad, new Response(y.body, { headers: h })); } catch { /* yer yok: internetsizken bu parça açılmaz */ } }
async function getir(istek, ad) {
  const sayfa = istek.mode === 'navigate', kopya = async () => (await caches.open(DEPO)).match(ad); if (kopuk && !sayfa) { const k = await kopya(); if (k) return k; }
  const ag = fetch(istek);
  try { const y = await (sayfa ? Promise.race([ag, new Promise((_, h) => setTimeout(() => h(new Error('yanıt gecikti')), BEKLE))]) : ag); if (y.status >= 500) throw new Error('sunucu hatası ' + y.status); if (sayfa) kopuk = false; if (y.status === 200 && AGIR.test(ad)) sakla(ad, y.clone()); return y; }
  catch { ag.catch(() => {}); const k = await kopya(); if (!k) return ag; if (sayfa) kopuk = true; return k; }
}
