// Arkadaşla oynama ekranı: oda kurma, kodla girme, odadaki oyuncular ve uçarken köşede duran liste.
import { RENKLER } from './oda-paket.js';
const RENKAD = ['Kırmızı', 'Turkuaz', 'Sarı', 'Mavi', 'Turuncu', 'Mor', 'Yeşil', 'Beyaz'], KOD = 4, LISTE_SN = 9;
export const KOPUK = 'Bağlantı koptu, yeniden deneniyor', YEREL = 'Bu adres yalnız bu bilgisayarda açılır. Oyuna ağ adresiyle gir.';
const AGYOK = 'Sunucuya bağlanılamadı. İnternetini kontrol edip yeniden dene.';
const HATA = { yok: 'Bu kodla açık oda yok. Kodu arkadaşınla karşılaştır.', dolu: 'Bu oda dolu. Arkadaşların çıkınca gir ya da yeni oda kur.', surum: 'Oyun yenilendi. Sayfayı yenileyip yeniden gir.', istek: 'Oda açılamadı. Yeniden dene.', sunucu: 'Sunucu dolu. Biraz sonra yeniden dene.', vazgec: '' };

// ---- saf işlevler ----
/** Yazılan ya da yapıştırılan metinden oda kodu: küçük ve Türkçe harf, boşluk, tam bağlantı düzeltilir */
export function kodTemizle(m) { const s = String(m ?? ''), b = s.match(/[?&]oda=([^&#\s]*)/i); return (b ? b[1] : s).toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '').slice(0, KOD); }
export const adTemizle = m => String(m ?? '').replace(/[\p{Cc}\p{Cf}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
export const baglanti = (kod, yer = location) => `${yer.origin}${yer.pathname}?oda=${kod}`;
/** Adresteki ?oda=KOD; kod eksikse boş */
export function davetKodu(arama) { const k = kodTemizle(new URLSearchParams(arama || '').get('oda')); return k.length === KOD ? k : ''; }
/** Bu adres başka cihazdan açılmaz mı */
export const yerelAdres = ad => /^(localhost|127(\.\d+){3}|\[?::1\]?|.+\.localhost)$/i.test(ad || '');
/** Oyuncuya gösterilecek hata: bilinen kodun cümlesi, yoksa sunucununki, o da yoksa bağlantı hatası. yol: 'kur' | 'gir' */
export const hataMetni = (h, yol) => HATA[yol === 'kur' && h?.kod === 'dolu' ? 'sunucu' : h?.kod] ?? (h?.metin || (h?.name === 'Error' && h.message) || AGYOK);
/** Pencerenin durumu: 'dis' (girmeden önce), 'bekliyor', 'ic' (odada) */
export const gorunum = (odada, bekleyen) => odada ? 'ic' : bekleyen ? 'bekliyor' : 'dis';
export const uzaklik = m => m >= 950 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : (m < 100 ? Math.round(m) : Math.round(m / 10) * 10) + ' m';
/** Panoya yazar. http adreste pano yoktur: gizli kutudan seçip kopyalanır. Olmazsa false */
export async function kopyala(metin) {
  if (navigator.clipboard) try { await navigator.clipboard.writeText(metin); return true; } catch { /* izin yok: eski yol denenir */ }
  const k = document.createElement('textarea'), once = document.activeElement; k.value = metin; k.className = 'gizliYazi'; k.setAttribute('readonly', ''); document.body.append(k); let oldu = false;
  try { k.select(); k.setSelectionRange(0, metin.length); oldu = document.execCommand('copy'); } catch { /* desteklemiyor */ } k.remove(); once?.focus?.({ preventScroll: true }); return oldu;
}

// ---- ekran ----
/** dunya: () => ({ saat, hava }), oda kurulurken yollanır. cik: odadan isteyerek çıkınca da bağlantı bitince de çağrılır */
export function odaEkrani({ ag, pencere, ses, mesaj = () => {}, oku = () => null, yaz = () => {}, basla = () => {}, cik = () => {}, yanina = () => {}, binilir = () => false, dunya = () => undefined }) {
  const $ = s => document.querySelector(s), p = $('#p-oda'), perde = $('#perde'), adK = $('#odaAd'), kodK = $('#odaKod'), kur = $('#odaKur'), gir = $('#odaGir'), gonder = $('#odaGonder'), oyna = $('#odaOyna'), kapatD = p.querySelector('[data-is=kapat]'), kose = $('#odaListe'), koseAc = $('#odaListeAc'), koseNot = kose.querySelector('p'), koseUl = kose.querySelector('ul');
  const davet = davetKodu(location.search), yerelde = yerelAdres(location.hostname); let agYeri = null, yerel = yerelde, odada = false, bekleyen = '', sonKod = '';
  let renk = Number.parseInt(oku('oda-renk') ?? '', 10); if (!(renk >= 0 && renk < RENKLER.length)) renk = Math.floor(Math.random() * RENKLER.length);
  // Bilgisayarda localhost ile açılmışsa arkadaşa gidecek bağlantıda ağ adresi yazar; adresi oyunun sunucusu söyler
  if (yerelde && globalThis.fetch) fetch('./ag-adresi').then(y => y.ok ? y.json() : null).then(y => { if (!y?.adres) return; agYeri = { origin: y.adres, pathname: location.pathname }; yerel = false; if (odada) ciz(); }).catch(() => {});
  const yazi = (e, m) => { if (e.textContent !== m) e.textContent = m; }, gizle = (e, v) => { if (e.hidden !== v) e.hidden = v; }, tik = () => ses?.tik?.(), kod = () => kodTemizle(kodK.value), hata = m => yazi($('#odaHata'), m), acikMi = () => !p.hidden && !perde.hidden;
  const yap = (ad, sinif, m) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (m) e.textContent = m; return e; }, yildiz = r => { const e = yap('i', 'yildiz'); e.style.color = RENKLER[r] || RENKLER[0]; return e; };

  adK.value = adTemizle(oku('oda-ad')); kodK.value = davet; $('#odaYerel').textContent = YEREL;
  const renkler = RENKLER.map((r, i) => { const e = yap('input'); e.type = 'radio'; e.name = 'odaRenk'; e.value = String(i); e.style.color = r; e.checked = i === renk; e.setAttribute('aria-label', RENKAD[i]); e.addEventListener('change', () => { renk = i; yaz('oda-renk', String(i)); tik(); }); return e; }); $('#odaRenk').append(...renkler);

  function ciz() {
    const g = gorunum(odada, bekleyen), tam = kod().length === KOD, dur = g === 'bekliyor'; gizle($('#odaDis'), odada); gizle($('#odaIc'), !odada); yazi($('#odaBaslik'), odada ? ag.ortak ? 'Şehrin kodu' : 'Oda kodu' : 'Arkadaşınla oyna'); p.dataset.kod = tam ? 'tam' : '';
    yazi(kur, bekleyen === 'kur' ? 'Oda kuruluyor' : 'Oda kur'); yazi(gir, bekleyen === 'gir' ? 'Giriliyor' : 'Odaya gir'); gir.disabled = !tam && !dur;
    for (const [b, ad] of [[kur, 'kur'], [gir, 'gir']]) { b.classList.toggle('ana', (tam ? 'gir' : 'kur') === ad); b.classList.toggle('cizgili', (tam ? 'gir' : 'kur') !== ad); b.classList.toggle('bekler', bekleyen === ad); b.setAttribute('aria-disabled', dur); b.setAttribute('aria-busy', bekleyen === ad); } adK.readOnly = kodK.readOnly = dur; for (const r of renkler) r.disabled = dur;
    const k = odada ? ag.kod || '' : ''; const yer = ag.ortak ? 'Şehir' : 'Oda'; yazi($('#menuOda'), odada ? `${yer} ${k}` : 'Arkadaşınla oyna'); gizle($('#durOda'), !odada); yazi($('#durOda b'), k); yazi($('#durOda span'), yer); for (const s of ['#odaCik', '#durOdaCik']) yazi($(s), ag.ortak ? 'Şehirden çık' : 'Odadan çık');
    if (odada) { yazi($('#odaKodu'), k); $('#odaKodu').setAttribute('aria-label', [...k].join(' ')); gizle(gonder, yerel); gizle($('#odaYerel'), !yerel); kisiler(); const surer = $('#menu').hidden; yazi(oyna, surer ? 'Oyuna dön' : 'Oyuna gir'); if (surer) oyna.dataset.is = 'devam'; else delete oyna.dataset.is; } else { gizle($('#odaBag'), true); koseKapa(); gizle(kose, true); }
    const kopuk = odada && ag.durum !== 'bagli'; yazi($('#odaBagNot'), kopuk ? KOPUK : ''); gizle($('#odaBagNot'), !kopuk);
  }
  let imza = null; function kisiler() { const oyunda = $('#menu').hidden;
    const l = [...ag.oyuncular.values()].filter(o => o.no !== ag.no); l.unshift(ag.oyuncular.get(ag.no) || { no: ag.no, ad: adTemizle(adK.value) || 'Pilot', renk }); const s = l.map(o => `${o.no},${o.renk},${o.ad}`).join('|') + oyunda; if (s === imza) return; imza = s;
    $('#odaKisiler').classList.toggle('oyunda', oyunda); $('#odaKisiler').replaceChildren(...l.map(o => { const e = yap('li'); e.append(yildiz(o.renk), yap('b', '', o.ad)); if (o.no === ag.no) e.append(yap('span', '', 'sen')); else if (oyunda) { const b = yap('button', 'cizgili', 'Yanına git'); b.type = 'button'; b.setAttribute('aria-label', `${o.ad} yanına git`); b.addEventListener('click', () => { tik(); yanina(o.no); }); e.append(b); } return e; }));
  }
  const odakla = () => (odada ? oyna : kod().length === KOD ? gir : kur).focus({ preventScroll: true });
  function ac() { ciz(); pencere('oda'); klavye(); odakla(); }

  /** Ortak şehre girer. Hata olursa cümlesini döndürür, girdiyse boş */
  async function sehir() {
    if (bekleyen || odada) return odada && ag.ortak ? '' : 'Önce odadan çık.'; bekleyen = 'sehir'; ciz(); let h = null; try { await ag.sehir({ ad: adTemizle(adK.value), renk }); } catch (e) { h = e || {}; }
    bekleyen = ''; if (!h) { odada = true; sonKod = ag.kod; imza = null; kodK.value = ''; } ciz(); return h ? hataMetni(h, 'kur') : '';
  }
  async function baglan(yol) {
    if (bekleyen || odada || (yol === 'gir' && kod().length !== KOD)) return; const ad = adTemizle(adK.value); adK.value = ad; yaz('oda-ad', ad); yaz('oda-renk', String(renk)); bekleyen = yol; hata(''); tik(); ciz(); let h = null;
    try { await (yol === 'kur' ? ag.kur({ ad, renk, dunya: dunya() }) : ag.gir(kod(), { ad, renk })); } catch (e) { h = e || {}; }
    bekleyen = ''; if (h) hata(hataMetni(h, yol)); else { odada = true; sonKod = ag.kod; imza = null; kodK.value = ''; adK.blur(); kodK.blur(); } ciz(); if (acikMi() && (!h || !yaziyor())) odakla();
  }
  /** Sayfa yenilenince aynı odaya, aynı oyuncu olarak döner. Oda kapanmışsa sessizce menüde kalır */
  async function don({ kod: k, anahtar, ortak }) { if (bekleyen || odada) return false; bekleyen = 'gir'; ciz();
    // tek bir bağlantı hatası odadan düşürmez: sunucu yeri bir süre tutar, birkaç kez daha denenir
    for (let i = 0; i < 4 && !odada; i++) try { await ag.gir(k, { ad: adTemizle(oku('oda-ad')), renk, anahtar }); odada = true; sonKod = ag.kod; imza = null; kodK.value = ''; } catch (h) { kodK.value = k; if (h?.kod !== 'ag' && h?.kod !== 'zaman') break; if (i < 3) await new Promise(r => setTimeout(r, 1200)); else mesaj('Odaya dönülemedi. Kodla yeniden gir.', 4); }
    if (!odada && ortak) try { await ag.sehir({ ad: adTemizle(oku('oda-ad')), renk }); odada = true; sonKod = ag.kod; imza = null; kodK.value = ''; } catch { /* menüye dönülür */ }   // şehir bu arada kapanmış: başkasına girilir
    bekleyen = ''; ciz(); return odada; }
  /** Odadan çıkış. metin varsa bağlantı kendiliğinden bitmiştir, kod yeniden girmek için kutuda kalır */
  function ayril(metin) { if (!odada) return; if (metin) kodK.value = sonKod; odada = false; hata(metin || ''); cik(); if (ag.durum !== 'kapali') ag.cik(); ciz(); if (metin) mesaj(metin, 4); else if (!perde.hidden) (p.hidden ? $('#p-dur').querySelector('button.ana') : kur).focus({ preventScroll: true }); }
  async function gonderBas() {
    tik(); const adres = baglanti(ag.kod, agYeri || location); if (navigator.share) try { await navigator.share({ title: 'Konya Simülasyonu', text: `Konya Simülasyonu’nda odama gel. Kod: ${ag.kod}`, url: adres }); return; } catch (h) { if (h?.name === 'AbortError') return; }
    if (await kopyala(adres)) { yazi(gonder, 'Bağlantı kopyalandı'); clearTimeout(gonderBas.z); gonderBas.z = setTimeout(() => yazi(gonder, 'Bağlantıyı gönder'), 2600); return; }
    const b = $('#odaBag'); b.value = adres; b.hidden = false; b.focus({ preventScroll: true }); b.select();
  }

  // ---- düğmeler ve klavye ----
  $('#menuOda').addEventListener('click', () => { tik(); ac(); }); $('#durOdaAc').addEventListener('click', () => { tik(); ac(); }); for (const s of ['#odaCik', '#durOdaCik']) $(s).addEventListener('click', () => { tik(); ayril(); });
  kur.addEventListener('click', () => baglan('kur')); gir.addEventListener('click', () => baglan('gir')); gonder.addEventListener('click', gonderBas); oyna.addEventListener('click', () => { if (oyna.dataset.is) return; tik(); pencere(null); basla(); });
  kodK.addEventListener('input', e => { const k = kod(); if (kodK.value !== k && !(e.isComposing && k.length < KOD)) kodK.value = k; hata(''); ciz(); }); kodK.addEventListener('compositionend', () => { const k = kod(); if (kodK.value !== k) kodK.value = k; ciz(); }); adK.addEventListener('input', () => hata(''));
  const yaziyor = () => document.activeElement === adK || document.activeElement === kodK;
  p.addEventListener('keydown', e => {   // pencere açıkken oyun tuşları çalışmaz
    e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Escape') { e.preventDefault(); kapatD.click(); return; } if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || e.target.readOnly) return; e.preventDefault(); if (kod().length === KOD) baglan('gir'); else if (e.target !== kodK) baglan('kur');
  });
  // Telefonda klavye ekranın yarısını kapatır: pencere kalan yere taşınır, yer darsa yalnız yazılan kutu ve düğmesi kalır
  const vv = globalThis.visualViewport; let kutu = ''; function klavye() {
    const e = document.activeElement; if (e === adK) kutu = 'ad'; else if (e === kodK) kutu = 'kod'; const boy = vv ? vv.height * (vv.scale || 1) : innerHeight, tum = document.documentElement.clientHeight, dar = !!kutu && !p.hidden && (tum - boy > 120 || boy < 250); perde.classList.toggle('klavye', dar); p.dataset.yaz = dar && boy < 400 ? kutu : ''; if (dar) { perde.style.setProperty('--gu', `${Math.round(vv?.offsetTop || 0)}px`); perde.style.setProperty('--gy', `${Math.round(boy)}px`); } else if (!yaziyor()) kutu = '';
  }
  adK.addEventListener('focus', klavye); kodK.addEventListener('focus', klavye); vv?.addEventListener('resize', klavye); vv?.addEventListener('scroll', klavye);

  // ---- uçarken köşedeki liste ----
  const satir = new Map(); let koseZ = 0; const koseKapa = () => { clearTimeout(koseZ); if (!kose.classList.contains('acik')) return; kose.classList.remove('acik'); koseAc.setAttribute('aria-expanded', 'false'); };
  const koseSay = () => { clearTimeout(koseZ); koseZ = setTimeout(koseKapa, LISTE_SN * 1000); };
  koseAc.addEventListener('click', () => { koseAc.blur(); tik(); kose.classList.add('acik'); koseAc.setAttribute('aria-expanded', 'true'); koseSay(); }); kose.addEventListener('scroll', () => { if (kose.classList.contains('acik')) koseSay(); }, { passive: true }); document.addEventListener('pointerdown', e => { if (!kose.contains(e.target)) koseKapa(); }, true);
  function satirYap(o) { const e = yap('li'), s = { e, y: yildiz(o.renk), ad: yap('b'), uz: yap('span'), git: yap('button', 'cizgili', 'Yanına git'), bin: yap('button', 'cizgili', 'Aracına bin'), renk: o.renk, uzMetin: '', bekler: false, tur: 0 }; s.git.type = 'button'; s.git.addEventListener('click', () => { s.git.blur(); tik(); koseKapa(); yanina(o.no); }); s.bin.type = 'button'; s.bin.hidden = true; s.bin.addEventListener('click', () => { s.bin.blur(); tik(); koseKapa(); yanina(o.no, true); }); e.append(s.y, s.ad, s.uz, s.git, s.bin); koseUl.append(e); satir.set(o.no, s); return s; }
  let tur = 0;
  function guncelle(liste, ben) {
    if (!odada) { gizle(kose, true); return; } tur++; let n = 0;
    for (const o of ag.oyuncular.values()) {
      if (o.no === ag.no) continue; n++; const s = satir.get(o.no) || satirYap(o); s.tur = tur; let d = null; for (const q of liste) if (q.no === o.no) { d = q; break; } const y = d && (d.yaya || d.jet), bekler = !!d?.bekliyor, m = bekler ? 'bekliyor' : d?.sakli ? 'saklı' : y && ben ? uzaklik(Math.hypot(y.x - ben.x, y.z - ben.z)) : '';
      yazi(s.ad, o.ad); if (s.renk !== o.renk) { s.renk = o.renk; s.y.style.color = RENKLER[o.renk]; } if (s.uzMetin !== m) s.uz.textContent = s.uzMetin = m; if (s.bekler !== bekler) { s.bekler = bekler; s.e.classList.toggle('bekliyor', bekler); } gizle(s.git, !y); gizle(s.bin, !d || !binilir(d));
    }
    for (const [i, s] of satir) if (s.tur !== tur) { s.e.remove(); satir.delete(i); }
    const kopuk = ag.durum !== 'bagli', not = kopuk ? KOPUK : n ? '' : `${ag.ortak ? 'Şehir' : 'Oda'} ${ag.kod}`; yazi(koseNot, not); gizle(koseNot, !not); koseNot.classList.toggle('kopuk', kopuk); gizle(koseAc, !n); if (!n) koseKapa(); gizle(kose, false);
  }

  for (const o of ['geldi', 'gitti']) ag.on(o, () => { if (odada) ciz(); });
  ag.on('durum', d => { if (!odada) return; if ((d?.durum ?? ag.durum) === 'kapali') ayril(d?.metin); else { ciz(); if (d?.metin && ag.durum === 'bagli') mesaj(d.metin, 2); } }); ciz();
  return { ac, don, sehir, cikis: () => ayril(), guncelle, kapat() { if (acikMi()) kapatD.click(); }, davet, get odada() { return odada; } };
}
