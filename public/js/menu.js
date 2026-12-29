// Ana menü: üç kip (Hikâye, Online, Serbest) altta üç kart, arkada seçili kipin büyük resmi; görev ve uçuş listeleri, görev bitti ekranı.
// Menüde üç boyutlu sahne durur, yerinde oyundan çekilmiş kareler vardır. Yalnız saat ya da hava denenirken canlı sahne görünür (canli).
import { KANCA } from './hikaye/kopru.js';
import { Ilerleme } from './hikaye/is.js'; import { RESIM, isit } from './resimler.js'; import { sahneKur } from './menu-sahne.js'; import { BILGI } from './bilgi.js'; import { bantAc, otur } from './akis.js';
const $ = s => document.querySelector(s), yap = (ad, sinif, m) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (m) e.textContent = m; return e; }, dugme = (m, is, sinif = '') => { const b = yap('button', sinif, m); b.type = 'button'; b.onclick = is; return b; };
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, bek = ms => new Promise(r => setTimeout(r, ms));
/** Bölümün resmi: menüde ve bölüm açılırken perdede */
export const BOLUM_RESMI = ['', 'kamyon', 'yol', 'cay', 'carsi', 'kar', 'agac', 'tanker', 'meydan', 'belediye', 'isikli'];
const UCUS = { tur: 'alaeddin', gez: 'hadra', serbest: 'safak', gosteri: 'kol', yaris: 'stad', inis: 'inis' }, IS = BOLUM_RESMI, YEDEK = 'su';
/** Online'da sırayla dönen yerler: her birinin üstünde iki uçak */
export const ONLINE = ['stadyum', 'bilim', 'kulesite', 'kombassan', 'selcuker', 'kelebek', 'sehirhast', 'uygulamali', 'alaeddin', 'aziziye'].map(ad => 'o-' + ad);
/** Menüdeki görev yazısı: ne yapılacağını söyler, hikâyeyi bozmaz */
export const OZET = ['', 'Çöp kamyonunun arkasında ilk günün. Sokak sokak konteynerleri boşalt, sabaha yetiş.', 'Aynı çukur yine açılmış. Yolu kapat, asfaltı ser, silindirle bastır.', 'Kaldırım taşları kamyondan inecek. İşi bitir, çayın yanında aklındakini söyle.', 'Mesai bitti, asıl iş şimdi başlıyor. Hurdadan parça topla, çarşının gecesine karış.', 'Şehir uyurken kar bastırdı. Küreme aracıyla yolları aç, ambulansa yol ver.', 'Rüzgâr ağacı tramvay yoluna devirdi. Son tramvay gelmeden rayları temizle.', 'Pazar toplandı, geriye sen kaldın. Bütün alanı sabaha kadar yıka.', 'Meydanda yılın en kalabalık gecesi. Şehrin aksamadan işlemesi sana bağlı.', 'Defterdeki çizimler gün yüzüne çıkıyor. Projeni bütün şehrin önünde anlat.', 'Şehrin haritası artık sende. İstediğin işe git, Karatay’ı canlı tut.'];
const SAHNE = { acilis: [1, 'Açılışı izle'], ben: [1, 'Tanışmayı izle'], g1son: [1, 'Sonunu izle'], g2ac: [2, 'Açılışı izle'], g2iz: [2, 'Haritayı izle'], g2son: [2, 'Sonunu izle'], g3ac: [3, 'Açılışı izle'], g3cay: [3, 'Çay molasını izle'], 'hurda-ac': [4, 'Hurdalığı izle'], 'hurda-kurgu': [4, 'Sekiz gözü izle'], g4acilis: [4, 'Başını izle'], g4son: [4, 'Sonunu izle'], 'kar-gecesi': [5, 'Başını izle'], 'kar-sonu': [5, 'Doğumu izle'], 'kar-donus': [5, 'Dönüşü izle'], 'kar-agac': [5, 'Sonunu izle'], g6acilis: [6, 'Başını izle'], g6isaret: [6, 'İşareti izle'], g6son: [6, 'Sonunu izle'], g6gec: [6, 'Öbür sonu izle'], surgun: [7, 'Başını izle'], birlik: [7, 'Sonunu izle'], g8ac: [8, 'Başını izle'], sema: [8, 'Sonunu izle'], g9yol: [9, 'Yolu izle'], cekmece: [9, 'Çekmeceyi izle'], perde: [9, 'Perdeyi izle'], 'son-masa': [9, 'Masa sonunu izle'], 'son-saha': [9, 'Saha sonunu izle'] };
/** Görev süresi: 434 → '7 dk 14 sn' */
export const sureYaz = s => { s = Math.round(s); const d = Math.floor(s / 60); return d ? `${d} dk${s % 60 ? ` ${s % 60} sn` : ''}` : `${s} sn`; };
/** Görevin menüdeki hâli. k: Ilerleme, g: { no, hazir } → 'surer' | 'bitti' | 'acik' | 'yakinda' | 'kilitli' */
export const gorevHali = (k, g) => !g.hazir ? 'yakinda' : k.k.acik?.no === g.no ? 'surer' : k.bitti(g.no) ? 'bitti' : k.acikMi(g.no) ? 'acik' : 'kilitli';
/** Yön tuşuyla gidilecek öğe. l: [{ x, y, w, h }], s: şimdiki kutu, yon: [dx, dy]. Dönüş: sıra ya da -1 */
export function komsu(l, s, [dx, dy]) {
  let en = Infinity, k = -1; l.forEach((q, i) => { const ileri = dx ? dx > 0 ? q.x - (s.x + s.w) : s.x - (q.x + q.w) : dy > 0 ? q.y - (s.y + s.h) : s.y - (q.y + q.h); if (ileri < -4) return; const yan = dx ? Math.max(0, q.y - (s.y + s.h), s.y - (q.y + q.h)) : Math.max(0, q.x - (s.x + s.w), s.x - (q.x + q.w)), orta = dx ? Math.abs(q.y + q.h / 2 - s.y - s.h / 2) : Math.abs(q.x + q.w / 2 - s.x - s.w / 2), p = Math.max(0, ileri) + yan * 3 + orta * 0.15; if (p < en) { en = p; k = i; } }); return k;
}
/** Ekran geçişi: tarayıcı destekliyorsa eski ve yeni görünüş birbirine akar. ad: iki yanda aynı parça sayılacak öğeler { ad: [önce, sonra] } */
export function gecis(degis, ortak = {}, sinif = '') {
  const koy = i => { for (const [ad, l] of Object.entries(ortak)) for (let k = 0; k < 2; k++) { const e = l[k]?.(); if (e) e.style.viewTransitionName = k === i ? ad : ''; } };
  if (!document.startViewTransition || sakin || document.hidden) { degis(); return Promise.resolve(); }
  koy(0); document.documentElement.dataset.gecis = sinif; const t = document.startViewTransition(async () => { koy(1); await degis(); }); return t.finished.catch(() => {}).finally(() => { koy(2); if (document.documentElement.dataset.gecis === sinif) delete document.documentElement.dataset.gecis; });
}

/** o: { ucuslar: [[ad, isim, açıklama]], ucus(ad), ucak: { liste, simdi(), degis(ad) }, hikaye: { basla(no), izle(ad) } (söz döner), oku(anahtar), tik() } */
export function menuKur(o) {
  const kok = $('#menu'), perde = $('#perde'), resim = $('#resim'), paneller = [...kok.querySelectorAll('.panel')], kartlar = [...kok.querySelectorAll('.kart')], ekranlar = { ana: $('#paneller'), hikaye: $('#hikayeEkran'), ucak: $('#ucakEkran'), bitti: $('#bitti') };
  let ekran = 'ana', liste = [], ilerleme = null, canli = false, sec = 0, ucusSec = o.ucuslar[0][0], isSec = 0, sonOdak = null, mesgul = false, canliZ = 0;
  const kayitTaze = () => ilerleme = new Ilerleme({ oku: () => o.oku('hikaye'), yaz: () => {} }), acik = () => !kok.hidden, penceresi = () => perde.hidden ? '' : [...perde.children].find(p => !p.hidden)?.id.slice(2) || '';

  // ---- arkadaki büyük resim ----
  const zayif = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600, sahneA = () => ({ duzey: o.oku('menu-gecis') === '0' ? 'duz' : zayif ? 'az' : 'tam', kucuk: zayif }), onlineYer = $('#onlineYer');
  const sahne = sahneKur(resim, { ayar: sahneA, degisti: ad => { const y = BILGI[ad.replace(/^o-/, '')]; if (ad.startsWith('o-') && y) { onlineYer.textContent = y.ad; if (!sakin) onlineYer.animate([{ opacity: 0 }, { opacity: 1 }], 600); } } });
  const resimKoy = (ad, hemen = false) => sahne.goster(ad, { hemen, duz: ekran !== 'ana', sure: ekran === 'ana' ? 0 : 420 });
  /** Resim yalnız görünen yere oturur: liste ya da pencere açıkken sütunun sağına */
  const yerlestir = () => { const p = penceresi(), y = p ? $('#p-' + p).classList.contains('genis') ? 'genis' : 'sag' : ekran === 'hikaye' || ekran === 'ucak' ? 'sag' : ''; if (acik() && resim.dataset.yer !== y) resim.dataset.yer = y; };
  /** Canlı sahne: resim söner, arkadaki uçuş görünür. Resim geri gelince çizim yine durur */
  function canliYap(v) { clearTimeout(canliZ); if (v) { canli = true; canliZ = setTimeout(() => resim.classList.add('saydam'), 90); } else { resim.classList.remove('saydam'); canliZ = setTimeout(() => { canli = false; }, 460); } }

  // ---- kartlar ve sağdaki yazı ----
  const resimIs = no => RESIM[IS[no]] ? IS[no] : YEDEK, sonrakiIs = () => { const k = ilerleme, a = k.k.acik?.no; if (a) return a; const s = liste.find(g => g.no === k.siradaki); return s?.hazir ? s.no : Math.max(1, ...liste.filter(g => g.hazir).map(g => g.no)); };
  const UCAK = o.ucak || { liste: [{ ad: 'nf5', isim: 'NF-5', metin: 'Türk Yıldızları’nın gösteri jeti', hiz: '' }], simdi: () => 'nf5', degis() {} }, kipResmi = { hikaye: () => resimIs(sonrakiIs()), online: () => ONLINE, ucak: () => 'u-' + ucakAdi() }, KART = { hikaye: () => 'k-belediye', online: () => 'k-mevlana', ucak: () => 'u-' + ucakAdi() }, KIP = { hikaye: 'Hikâye', online: 'Online', ucak: 'Serbest' };
  const anaResim = (hemen = false) => { if (ekran === 'ana' && acik()) resimKoy(kipResmi[paneller[sec].dataset.kip](), hemen); };
  /** Kartın küçük resmi: seçilince geceden gündüze döner, seçili değilken gri ve durgundur */
  const kartSahne = kartlar.map(k => sahneKur(k.querySelector('i'), { ayar: () => ({ ...sahneA(), kucuk: true }) })), kartResmi = i => kartSahne[i].goster(KART[kartlar[i].dataset.kip](), { duz: i !== sec, sure: 500 });
  function panelSec(i, odak = false) { i = (i + paneller.length) % paneller.length; const yeni = sec !== i || !kartlar[i].hasAttribute('aria-current'); sec = i; if (yeni) { kok.dataset.kip = paneller[i].dataset.kip; $('#menuKip').textContent = KIP[paneller[i].dataset.kip]; paneller.forEach((p, k) => { p.hidden = k !== i; }); kartlar.forEach((p, k) => { p.toggleAttribute('aria-current', k === i); kartResmi(k); }); anaResim(); if (acik()) otur(paneller[i].children, { dx: 26, ara: 0.035, sure: 0.42 }); } if (odak) kartlar[i].focus({ preventScroll: true }); }
  /** Karta ilk basış seçer, seçili karta basış başlatır */
  kartlar.forEach((k, i) => { let once = false; k.addEventListener('pointerdown', () => { once = sec !== i; }); k.addEventListener('focus', () => { if (k.matches(':focus-visible') && sec !== i) panelSec(i); }); k.addEventListener('click', () => { if (sec !== i || once) { once = false; o.tik(); panelSec(i); return; } paneller[i].querySelector('.ana').click(); }); });
  $('#menuKip').onclick = () => { o.tik(); kartlar[sec].focus({ preventScroll: true }); };

  // ---- uçak seçimi ----
  let ucakIstek = ''; function ucakAdi() { return ucakIstek || UCAK.simdi(); } function ucakYaz() { const u = UCAK.liste.find(q => q.ad === ucakAdi()) || UCAK.liste[0]; $('#ucakAd').textContent = u.isim; $('#ucakMetin').textContent = u.metin || ''; $('#ucakHiz').textContent = u.hiz || ''; for (const b of kok.querySelectorAll('#ucakSec .ok')) b.hidden = UCAK.liste.length < 2; }
  /** Yazı ve resim hemen değişir, uçağın kendisi arkada hazırlanır; açılamazsa seçim eskisine döner */
  function ucakGec(yon) { o.tik(); const l = UCAK.liste, i = Math.max(0, l.findIndex(q => q.ad === ucakAdi())), ad = l[(i + yon + l.length) % l.length].ad, goster = () => { ucakYaz(); anaResim(); kartResmi(2); }; ucakIstek = ad; goster(); otur([$('#ucakAd'), $('#ucakHiz'), $('#ucakMetin')], { dx: yon * 34, ara: 0.03, sure: 0.38 }); Promise.resolve(UCAK.degis(ad)).catch(h => { console.error(h); }).then(() => { if (ucakIstek !== ad) return; ucakIstek = ''; if (UCAK.simdi() !== ad) goster(); }); }
  $('#ucakOnce').onclick = () => ucakGec(-1); $('#ucakSonra').onclick = () => ucakGec(1); $('#ucakUc').onclick = () => ucusBasla(ucusSec); ucakYaz();

  // ---- çıkış: sekme kapanabiliyorsa kapanır, kapanmıyorsa kapanış yazısı durur ----
  const cikis = $('#cikis'), cikisAc = v => { cikis.hidden = !v; for (const e of [kok.querySelector('header'), ekranlar.ana]) e.inert = v; if (v) { sahne.dur(); cikis.querySelector('.ana').focus(); } else { anaResim(); odakla(); } }; $('#menuCik').onclick = () => { o.tik(); window.close(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); cikisAc(true); }; cikis.querySelector('.ana').onclick = () => { o.tik(); cikisAc(false); };

  // ---- Hikâye ----
  const isler = $('#isler'), isAyr = $('#hikayeEkran .ayrinti'), HAL = { yakinda: 'Yakında', kilitli: 'Kilitli', surer: 'Kaldığın görev' };
  function isleriYaz() {
    kayitTaze(); const n = sonrakiIs(), g = liste.find(q => q.no === n), h = g ? gorevHali(ilerleme, g) : 'acik', ana = $('#hikayeSur'); ana.textContent = h === 'surer' ? 'Sürdür' : h === 'acik' ? 'Başla' : 'Görevler'; ana.dataset.hal = h; $('#hikayeNo').textContent = g ? `${g.no}. görev` : ''; $('#hikayeAd').textContent = g?.ad || 'Canlı Karatay'; $('#hikayeNot').textContent = g ? h === 'bitti' ? 'Sıradaki görev yakında' : g.yer : ''; $('#hikayeMetin').textContent = OZET[n] || ''; $('#hikayeListe').hidden = h === 'bitti';
    isler.replaceChildren(...liste.map(q => { const hal = gorevHali(ilerleme, q), b = dugme('', () => isBasla(q.no), 'satirD'), l = yap('li'); b.dataset.no = q.no; b.dataset.hal = hal; b.setAttribute('aria-disabled', hal === 'yakinda' || hal === 'kilitli'); b.append(yap('i', 'no', String(q.no)), yap('b', '', q.ad), yap('span', '', hal === 'bitti' ? ilerleme.k.sure[q.no] ? sureYaz(ilerleme.k.sure[q.no]) : 'Bitti' : HAL[hal] || '')); l.append(b); return l; }));
    satirKur([...isler.querySelectorAll('button')], b => isGoster(+b.dataset.no)); if (!isSec) isSec = n; isGoster(isSec, true); anaResim();
  }
  function satirYak(kap, b) { for (const q of kap.querySelectorAll('.satirD')) q.toggleAttribute('aria-current', q === b); }
  function isGoster(no, sessiz = false) {
    const g = liste.find(q => q.no === no); if (!g) return; isSec = no; const hal = gorevHali(ilerleme, g); satirYak(isler, isler.querySelector(`[data-no="${no}"]`)); isAyr.querySelector('h3').textContent = g.ad; isAyr.querySelector('p').textContent = g.yer; if (!sessiz || ekran === 'hikaye') resimKoy(resimIs(no)); const l = [];
    if (hal === 'surer') l.push(dugme('Sürdür', () => isBasla(no), 'ana'), dugme('Baştan başla', () => isBasla(no, true), 'cizgili')); else if (hal === 'acik') l.push(dugme('Başla', () => isBasla(no), 'ana')); else if (hal === 'bitti') l.push(dugme('Yeniden oyna', () => isBasla(no), 'ana'));
    for (const [ad, [n, m]] of Object.entries(SAHNE)) if (n === no && (ilerleme.k.izlenen.includes(ad) || ilerleme.bitti(no))) l.push(dugme(m, () => calis(() => o.hikaye.izle(ad)), 'cizgili')); isAyr.querySelector('.satir').replaceChildren(...l);
  }
  const isBasla = (no, bastan = false) => { const g = liste.find(q => q.no === no), hal = g && gorevHali(ilerleme, g); if (!g || hal === 'yakinda' || hal === 'kilitli') { o.tik(); return; } calis(() => o.hikaye.basla(hal === 'surer' && !bastan ? 0 : no)); };
  /** Uzun hazırlık: menü sönüp yalnız resim kalır, köşede hazırlandığı yazar */
  async function calis(is) { if (mesgul) return; mesgul = true; o.tik(); kok.classList.add('bekler2'); kok.inert = true; try { await is(); } catch (h) { console.error(h); $('#menuHata').textContent = 'Görev açılamadı. Yeniden dene.'; setTimeout(() => { $('#menuHata').textContent = ''; }, 5000); } finally { mesgul = false; kok.inert = false; kok.classList.remove('bekler2'); if (acik()) odakla(); } }
  $('#hikayeSur').onclick = () => { if ($('#hikayeSur').dataset.hal === 'bitti') ekranAc('hikaye'); else isBasla(sonrakiIs()); }; $('#hikayeListe').onclick = () => { isSec = sonrakiIs(); ekranAc('hikaye'); };

  // ---- Uçak ----
  const ucuslar = $('#gorevler'), ucusAyr = $('#ucakEkran .ayrinti'), REKOR = { gosteri: v => `${(+v).toLocaleString('tr-TR')} puan`, inis: v => `${v} puan`, yaris: v => `${Math.floor(v / 60)}.${String(Math.floor(v % 60)).padStart(2, '0')}` };
  for (const [ad, isim] of o.ucuslar) { const b = dugme('', () => ucusBasla(ad), 'satirD'); b.dataset.gorev = ad; b.append(yap('b', '', isim), yap('span')); ucuslar.append(b); }
  const ucusBasla = ad => { if (ad !== ucusSec) ucusGoster(ad); o.tik(); o.ucus(ad); };
  function ucusGoster(ad) { ucusSec = ad; const [, isim, m] = o.ucuslar.find(q => q[0] === ad); satirYak(ucuslar, ucuslar.querySelector(`[data-gorev=${ad}]`)); ucusAyr.querySelector('h3').textContent = isim; ucusAyr.querySelector('p').textContent = m; ucusAyr.querySelector('.satir').replaceChildren(dugme(ad === 'gez' ? 'Gez' : 'Uç', () => ucusBasla(ad), 'ana')); if (ekran === 'ucak') { canliYap(false); resimKoy(UCUS[ad]); } }
  /** Satır: fareyle üstüne gelince ve odaklanınca seçilir. Parmakla ilk dokunuş seçer, seçiliye dokununca başlar */
  function satirKur(l, goster) { let ilkDokunus = false; for (const b of l) { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && document.activeElement !== b) b.focus({ preventScroll: true }); }); b.addEventListener('pointerdown', e => { ilkDokunus = e.pointerType !== 'mouse' && !b.hasAttribute('aria-current'); }, true); b.addEventListener('click', e => { if (ilkDokunus) { ilkDokunus = false; e.stopImmediatePropagation(); o.tik(); goster(b); } }, true); b.addEventListener('focus', () => { if (!ilkDokunus && !b.hasAttribute('aria-current')) goster(b); }); } }
  satirKur([...ucuslar.children], b => ucusGoster(b.dataset.gorev)); $('#ucakAc').onclick = () => ekranAc('ucak');
  const rekorYaz = () => { for (const b of ucuslar.children) { const r = REKOR[b.dataset.gorev], v = r && o.oku(b.dataset.gorev); b.querySelector('span').textContent = v ? r(v) : ''; } };
  for (const e of ['#gunes', '#havaSec']) { $(e).addEventListener('pointerdown', () => ekran === 'ucak' && canliYap(true)); $(e).addEventListener('keydown', q => { if (ekran === 'ucak' && /^(Arrow(Left|Right)|Page|Home|End|Enter| )/.test(q.key)) canliYap(true); }); $(e).addEventListener('wheel', () => ekran === 'ucak' && canliYap(true), { passive: true }); }

  // ---- ekranlar arası ----
  const odakYeri = () => ekran === 'ana' ? cikis.hidden ? kartlar[sec] : cikis.querySelector('.ana') : ekran === 'hikaye' ? isler.querySelector('[aria-current]') : ekran === 'ucak' ? ucuslar.querySelector('[aria-current]') : ekranlar.bitti.querySelector('.ana'), odakla = () => { if (acik() && !kok.inert && !penceresi()) odakYeri()?.focus({ preventScroll: true }); };
  function koy(ad) { ekran = ad; kok.dataset.ekran = ad; for (const k in ekranlar) ekranlar[k].hidden = k !== ad; if (ad !== 'ucak') canliYap(false); $('#menuGeri').hidden = ad !== 'hikaye' && ad !== 'ucak'; yerlestir(); if (ad === 'ucak') { rekorYaz(); ucusGoster(ucusSec); isit(Object.values(UCUS)); } if (ad === 'hikaye') { isGoster(isSec); isit(liste.map(g => IS[g.no])); } }
  /** Liste açılınca satırlar ve sağdaki yazı sırayla oturur */
  const listeGir = ad => { const e = ekranlar[ad]; otur(e.querySelectorAll('.satirD'), { dx: -26, ara: 0.022, bekle: 0.08, sure: 0.42 }); otur([...e.querySelectorAll('.ayrinti > *')], { dy: 18, ara: 0.05, bekle: 0.16, sure: 0.5 }); };
  async function ekranAc(ad) {
    if (ad === ekran) { odakla(); return; } o.tik(); await Promise.race([gecis(() => { koy(ad); if (ad === 'ana') { anaResim(true); otur(paneller[sec].children, { dx: 26, ara: 0.035, sure: 0.42 }); } else listeGir(ad); odakla(); }, {}, ad === 'ana' ? 'kapa' : 'ac'), bek(700)]);
  }
  const geri = () => { const p = penceresi(); if (p) { perde.querySelector(`#p-${p} [data-is=${p === 'dur' ? 'devam' : p === 'sonuc' ? 'menu' : 'kapat'}]`)?.click(); return true; } if (acik() && ekran !== 'ana') { ekranAc('ana'); return true; } if (acik() && !cikis.hidden) { cikisAc(false); return true; } return false; };
  $('#menuGeri').onclick = geri;

  // ---- görev bitti ----
  function gorevBitti(no) { kayitTaze(); const g = liste.find(q => q.no === no), s = liste.find(q => q.no === no + 1), b = ekranlar.bitti; isSec = no; koy('bitti'); resimKoy(resimIs(no), true); b.querySelector('h2').textContent = g?.ad || `${no}. görev`; const t = ilerleme.k.sure[no]; b.querySelector('.sure').textContent = t ? `En iyi süren ${sureYaz(t)}` : ''; { let k = b.querySelector('.kanca'); if (!k) { k = document.createElement('p'); k.className = 'kanca'; b.querySelector('.sure').before(k); } k.textContent = s?.hazir ? KANCA[no] || '' : ''; } b.querySelector('.satir').replaceChildren(...[s?.hazir && dugme('Sıradaki görev', () => isBasla(s.no), 'ana'), dugme('Görevler', () => { isleriYaz(); ekranAc('hikaye'); }, s?.hazir ? 'cizgili' : 'ana'), dugme('Ana menü', () => { isleriYaz(); ekranAc('ana'); }, 'cizgili')].filter(Boolean)); const bant = b.querySelector('.bant'); bantAc(bant); otur(bant.children, { dx: -34, ara: 0.07, bekle: 0.26, sure: 0.55 }); odakla(); }

  // ---- pencereler menüde de aynı dilde: solda sütun, sağda resim ----
  const bak = () => { const p = acik() ? penceresi() : ''; if ((kok.dataset.pencere || '') === p) return; if (p) kok.dataset.pencere = p; else delete kok.dataset.pencere; yerlestir(); if (p) { canliYap(false); if (ekran === 'ana' && !resim.childElementCount) anaResim(true); } else if (acik()) (sonOdak?.isConnected && kok.contains(sonOdak) ? sonOdak : odakYeri())?.focus({ preventScroll: true }); };
  new MutationObserver(bak).observe(perde, { subtree: true, attributes: true, attributeFilter: ['hidden'] }); kok.addEventListener('focusin', e => { if (!penceresi()) sonOdak = e.target; });
  // Oyuna geçiş: menü kapanınca resim, sahne birkaç kare çizilene kadar durur, sonra söner
  let gitZ = 0; const gorunum = () => { clearTimeout(gitZ); if (acik()) { resim.classList.remove('git', 'yok'); return; } sahne.dur(); canliYap(false); resim.classList.add('git'); gitZ = setTimeout(() => { resim.classList.add('yok'); sahne.bosalt(); kartSahne.forEach(s => s.bosalt()); }, 900); }; new MutationObserver(gorunum).observe(kok, { attributes: true, attributeFilter: ['hidden'] }); gorunum();

  // ---- klavye ve oyun kolu ----
  const alan = () => { const p = penceresi(); return p ? $('#p-' + p) : acik() && !kok.inert ? kok : null; }, gorunur = e => !e.disabled && e.tabIndex >= 0 && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true })) && e.getClientRects().length && !(e.type === 'radio' && !e.checked);
  function tasi(yon) {
    const a = alan(); if (!a) return false; const s = document.activeElement; if (a === kok && ekran === 'ana' && !cikis.hidden) return true;
    if (a === kok && ekran === 'ana' && s?.closest('.kart')) { if (yon[0]) panelSec(sec + yon[0], true); else (yon[1] < 0 ? paneller[sec].querySelector('.ana') : null)?.focus(); o.tik(); return true; }
    if (a === kok && ekran === 'ana' && s?.closest('.panel')) { const kom = [...paneller[sec].querySelectorAll(s.closest('#ucakSec') ? '#ucakSec button' : '.satir button')].filter(gorunur), i = kom.indexOf(s) + yon[0]; if (yon[0]) { if (kom[i]) kom[i].focus(); } else if (yon[1] > 0) (s.closest('#ucakSec') ? paneller[sec].querySelector('.ana') : kartlar[sec]).focus({ preventScroll: true }); else (s.closest('.satir') && sec === 2 && gorunur($('#ucakSonra')) ? $('#ucakSonra') : $('#menuKip')).focus(); o.tik(); return true; }
    if (a === kok && yon[0] < 0 && s?.closest('.ayrinti') && s === s.parentNode.firstElementChild) { odakYeri()?.focus({ preventScroll: true }); o.tik(); return true; }
    if (a === kok && ekran === 'ana' && yon[1] > 0 && s?.closest('header')) { paneller[sec].querySelector('.ana').focus({ preventScroll: true }); o.tik(); return true; }
    const l = [...a.querySelectorAll('button, input, a[href], [role=slider]')].filter(gorunur); if (!l.includes(s)) { (a === kok ? odakYeri() : l[0])?.focus({ preventScroll: true }); return true; }
    const kutu = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, d = l.filter(e => e !== s), k = komsu(d.map(kutu), kutu(s), yon); if (k < 0) return true; const e = d[k], satir = e.closest('#isler, #gorevler'); (satir && !s.closest('#isler, #gorevler') ? satir.querySelector('[aria-current]') || e : e).focus(); document.activeElement.scrollIntoView?.({ block: 'nearest' }); o.tik(); return true;
  }
  const YON = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || !alan()) return; const h = e.target;
    if (e.key === 'Escape' && !penceresi() && ekran !== 'ana') { e.preventDefault(); e.stopPropagation(); if (ekran === 'bitti') isleriYaz(); ekranAc('ana'); return; }
    if (e.key === 'Escape' && !penceresi() && acik() && !kok.inert) { e.preventDefault(); e.stopPropagation(); if (cikis.hidden) $('#menuCik').click(); else cikisAc(false); return; }
    const y = YON[e.key]; if (!y || (y[0] && (h.matches?.('input[type=text], input[type=radio]') || h.getAttribute?.('role') === 'slider'))) return; if (tasi(y)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // Oyun kolu: yön tuşları ya da sol çubuk gezer, A seçer, B geri döner
  let kolVar = false, kolOnce = {}, tekrar = 0; function kolBak(t) {
    requestAnimationFrame(kolBak); if (!alan() || document.hidden) { kolOnce = { bek: true }; return; } const k = [...navigator.getGamepads()].find(g => g?.connected && g.axes.length >= 2); if (!k) return; const B = i => !!k.buttons[i]?.pressed, dx = B(15) || k.axes[0] > 0.6 ? 1 : B(14) || k.axes[0] < -0.6 ? -1 : 0, dy = B(13) || k.axes[1] > 0.6 ? 1 : B(12) || k.axes[1] < -0.6 ? -1 : 0, yon = dx ? `${dx},0` : dy ? `0,${dy}` : ''; if (kolOnce.bek) { kolOnce = { a: B(0), b: B(1), yon }; tekrar = t + 420; return; }
    if (yon && (yon !== kolOnce.yon || t > tekrar)) { tekrar = t + (yon !== kolOnce.yon ? 380 : 110); kok.classList.add('kol'); const s = document.activeElement; if (dx && s?.getAttribute('role') === 'slider') s.dispatchEvent(new KeyboardEvent('keydown', { key: dx > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true })); else tasi(yon.split(',').map(Number)); } if (B(0) && !kolOnce.a) { const s = document.activeElement; if (s && alan()?.contains(s) && s.matches('button, input, a')) s.click(); } if (B(1) && !kolOnce.b) geri(); kolOnce = { a: B(0), b: B(1), yon };
  }
  const kolAc = () => { if (!kolVar) { kolVar = true; requestAnimationFrame(kolBak); } }; addEventListener('gamepadconnected', kolAc); if ([...navigator.getGamepads?.() || []].some(Boolean)) kolAc();

  // ---- başlangıç ----
  kayitTaze(); panelSec(0); const hazir = import('./hikaye/hikaye.js').then(m => { liste = m.LISTE; isleriYaz(); }).catch(h => console.warn('görev listesi:', h.message));
  return { get canli() { return canli; }, get ekran() { return ekran; }, hazir, ekranAc, gorevBitti,
    /** Oyun menüye dönünce: kayıt tazelenir, son kalınan liste açık kalır */
    goster() { if (ekran === 'bitti') koy('ana'); isleriYaz(); ucakYaz(); kartlar.forEach((_, i) => kartResmi(i)); if (ekran === 'ucak') { rekorYaz(); ucusGoster(ucusSec); } else if (ekran === 'hikaye') resimKoy(resimIs(isSec), true); requestAnimationFrame(odakla); },
    /** Açılıştan sonraki ilk geliş */
    giris() { kok.inert = false; otur(paneller[sec].children, { dx: 34, ara: 0.05, bekle: 0.3, sure: 0.6 }); otur([$('#kartlar')], { dy: 60, bekle: 0.15, sure: 0.65 }); /* kartın kendi eğimi dönüşümdedir, tek tek oynatılmaz */ otur([...$('#menuUst').children], { dy: -14, ara: 0.03, bekle: 0.4, sure: 0.45 }); odakla(); }, odakla };
}
