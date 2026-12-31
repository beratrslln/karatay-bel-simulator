// Kariyer ekranlarının ortak parçaları: küçük DOM kurucu, oyuncunun çizimi (kimlik kartı, mağaza, profil) ve görünüş seçici.
import { KIYAFET, RENK, SAC, TEN, SEMT, lira, sahip, urunFiyat, urunKiyafet, urunRenk } from './kariyer-kural.js';
/** e('button', { sinif, metin, on: { click }, …öznitelik }, …çocuklar) */
export function e(ad, o = {}, ...cocuk) {
  const d = document.createElement(ad); if (ad === 'button') d.type = 'button'; for (const [k, v] of Object.entries(o)) { if (v === undefined || v === null || v === false) continue; if (k === 'sinif') d.className = v; else if (k === 'metin') d.textContent = v; else if (k === 'tikla') d.addEventListener('click', v); else if (k === 'stil') for (const [a, b] of Object.entries(v)) d.style.setProperty(a, b); else d.setAttribute(k, v === true ? '' : v); }
  d.append(...cocuk.flat().filter(c => c !== null && c !== undefined && c !== false)); return d;
}
const ORTULU = new Set(['tunikli', 'teyzeIlik']);
/** Oyuncunun yarım boy çizimi; renkler seçimden gelir, metin girmez */
export function figur(g) {
  const u = RENK[g.renk][1], t = TEN[g.ten], s = SAC[g.sac], kadin = g.cins === 'kadin', ort = ORTULU.has(g.kiyafet), K = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); K.setAttribute('viewBox', '0 0 96 96'); K.setAttribute('aria-hidden', 'true'); K.setAttribute('class', 'kFigur');
  const omuz = kadin ? 'M16 96c0-20 12-29 32-29s32 9 32 29z' : 'M9 96c0-21 15-31 39-31s39 10 39 31z', yaka = { kapusonlu: '<path d="M27 70c4 10 38 10 42 0l-6-9H33z" fill="#000" opacity=".22"/><path d="M42 74v13M54 74v13" stroke="#e8e4da" stroke-width="2"/>', ceketli: '<path d="M37 66l11 22 11-22z" fill="#eeeae0"/><path d="M48 72l-4 6 4 16 4-16z" fill="#2b2f36"/>', montlu: '<path d="M48 68v28M14 82h68" stroke="#000" stroke-opacity=".25" stroke-width="2.5"/>', hirkali: '<path d="M38 66l10 18 10-18z" fill="#dcd7cb"/><path d="M48 84v12" stroke="#000" stroke-opacity=".3" stroke-width="2"/>', ogrenci: '<path d="M25 70l5 26M71 70l-5 26" stroke="#20242a" stroke-width="7"/>', kotCeketli: '<path d="M38 67l10 14 10-14z" fill="#f0ece2"/><path d="M48 81v15" stroke="#000" stroke-opacity=".3" stroke-width="2"/>' }[g.kiyafet] || '';
  const bas = ort ? `<path d="M48 14c-17 0-23 12-22 27 1 14 5 25 10 32 6 5 18 5 24 0 5-7 9-18 10-32 1-15-5-27-22-27z" fill="${s}"/><ellipse cx="48" cy="42" rx="14" ry="18" fill="${t}"/>` : kadin ? `<path d="M48 13c-19 0-25 14-24 30 0 12-1 22-4 29 10 5 46 5 56 0-3-7-4-17-4-29 1-16-5-30-24-30z" fill="${s}"/><path d="M41 58h14v12c-3 5-11 5-14 0z" fill="${t}"/><ellipse cx="48" cy="42" rx="16" ry="20" fill="${t}"/><path d="M31 40c2-14 12-18 18-18 8 0 15 6 16 18-8-2-16-6-19-11-3 5-9 9-15 11z" fill="${s}"/>` : `<path d="M41 56h14v13c-3 5-11 5-14 0z" fill="${t}"/><ellipse cx="48" cy="40" rx="16.5" ry="20" fill="${t}"/><path d="M30 40c-3-17 6-26 19-26 12 0 20 8 17 26-2-7-4-10-7-13-8 2-18 2-23-1-3 3-5 7-6 14z" fill="${s}"/>`;
  K.innerHTML = `${kadin && !ort ? '' : `<path d="${omuz}" fill="${u}"/>${yaka}`}${bas}${kadin && !ort ? `<path d="${omuz}" fill="${u}"/><path d="M41 62h14v7c-3 4-11 4-14 0z" fill="${t}"/>${yaka}` : ''}`; return K;
}
/** Görünüş seçici. g: şimdiki; urunler: elindekiler; degis(yeni); al(urun): verilirse satın alma düğmesi olur, verilmezse yalnız açık olanlar görünür */
export function gorunumSec({ g, urunler = [], degis, al = null, cinsDegisir = true }) {
  const kutu = e('div', { sinif: 'kGorunum' }), ciz = () => {
    const sec = y => { g = { ...g, ...y }; ciz(); degis(g); }, bolum = (ad, ...l) => e('fieldset', {}, e('legend', { metin: ad }), e('div', { sinif: 'kSira' }, ...l));
    const boya = (l, ad, isim) => l.map((r, i) => e('button', { sinif: 'kBoya', 'aria-label': isim(i), 'aria-pressed': String(g[ad] === i), stil: { '--b': r }, tikla: () => sec({ [ad]: i }) }));
    const urun = (u, secili, sinif, icerik, giy, o = {}) => { const var_ = sahip(u, urunler), f = urunFiyat(u); return !var_ && !al ? null : e('button', { sinif: sinif + (var_ ? '' : ' kKilit'), 'aria-pressed': String(secili), ...o, tikla: () => var_ ? giy() : al(u, giy) }, icerik, !var_ && e('small', { metin: lira(f) })); };
    kutu.replaceChildren(...[
      cinsDegisir && bolum('Karakter', e('div', { sinif: 'secim' }, ...[['kadin', 'Kadın'], ['erkek', 'Erkek']].map(([c, m]) => e('button', { metin: m, 'aria-pressed': String(g.cins === c), tikla: () => { if (g.cins !== c) sec({ cins: c, kiyafet: Object.keys(KIYAFET).find(k => KIYAFET[k].cins === c && sahip(urunKiyafet(k), urunler)) }); } })))),
      bolum('Kıyafet', ...Object.entries(KIYAFET).filter(([, k]) => k.cins === g.cins).map(([ad, k]) => urun(urunKiyafet(ad), g.kiyafet === ad, 'kUrun', e('b', { metin: k.ad }), () => sec({ kiyafet: ad })))),
      bolum('Kıyafetin rengi', ...RENK.map(([ad, r], i) => urun(urunRenk(i), g.renk === i, 'kBoya', null, () => sec({ renk: i }), { 'aria-label': ad, stil: { '--b': r } }))), bolum('Ten', ...boya(TEN, 'ten', i => `Ten ${i + 1}`)), bolum(ORTULU.has(g.kiyafet) ? 'Başörtüsü' : 'Saç', ...boya(SAC, 'sac', i => `Renk ${i + 1}`))
    ].filter(Boolean));
  }; ciz(); return kutu;
}
/** Kimlik kartı */
export function kimlikKarti(p, meslek) {
  const semt = SEMT.find(s => s[0] === p.semt)?.[1] || '', satir = (a, b) => [e('dt', { metin: a }), e('dd', { metin: b })];
  return e('div', { sinif: 'kKart' }, e('header', {}, e('b', { metin: 'Karataylı kartı' }), e('span', { metin: 'Konya Simülasyonu' })), figur(p.gorunum), e('div', {}, e('h3', { metin: p.ad }), e('dl', {}, ...satir('Meslek', meslek), ...satir('Seviye', String(p.seviye)), ...satir('Semt', semt), ...satir('Kayıt', new Date(p.acilis).toLocaleDateString('tr-TR')))));
}
/** İlk girişte profil penceresi (#p-profil). bitti(oldu): oluşturuldu mu, geçildi mi */
export function profilPenceresi({ k, pencere, tik, tamam }) {
  const P = document.querySelector('#p-profil'), form = P.querySelector('#profilForm'), hata = P.querySelector('#profilHata'), dugme = P.querySelector('#profilTamam'); let g = { cins: 'kadin', kiyafet: 'kotCeketli', renk: 0, ten: 1, sac: 1 }, bitti = null, mesgul = false;
  const ad = e('input', { id: 'profilAd', type: 'text', maxlength: 16, autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' }), semt = e('select', { id: 'profilSemt' }, ...SEMT.map(([d, m]) => e('option', { value: d, metin: m }))), res = e('div', { sinif: 'kResim' }, figur(g));
  form.replaceChildren(e('div', { sinif: 'kUst' }, res, e('div', {}, e('label', { for: 'profilAd', metin: 'Takma adın' }), ad, e('p', { sinif: 'kNot', metin: 'Gerçek adını, soyadını yazma.' }), e('label', { for: 'profilSemt', metin: 'Semtin' }), semt)), gorunumSec({ g, degis: y => { g = y; res.replaceChildren(figur(g)); } }));
  // başka cihazdan dönen: kurtarma kodu
  const kod = e('input', { id: 'profilKodu', type: 'text', maxlength: 20, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX' }), kodYer = P.querySelector('#profilKod'), kodAc = e('button', { sinif: 'ikincil', metin: 'Kurtarma kodum var', tikla: () => { tik(); kodYer.replaceChildren(e('label', { for: 'profilKodu', metin: 'Kurtarma kodun' }), e('div', { sinif: 'tAlan' }, kod, e('button', { sinif: 'cizgili', metin: 'Profilime dön', tikla: don }))); kod.focus(); } }); kodYer.replaceChildren(kodAc);
  async function don() { if (mesgul) return; tik(); mesgul = true; hata.textContent = ''; try { const { profil } = await k.iste('kurtar', { kod: kod.value }); tamam(profil); kod.value = ''; kodYer.replaceChildren(kodAc); son(true); } catch (h) { hata.textContent = h.message; } finally { mesgul = false; } } kod.addEventListener('keydown', t => { if (t.key === 'Enter') { t.preventDefault(); don(); } });
  const son = oldu => { const f = bitti; bitti = null; f?.(oldu); };
  dugme.addEventListener('click', async () => { if (mesgul) return; tik(); hata.textContent = ''; if ([...ad.value.trim()].length < 2) { hata.textContent = 'Takma ad en az iki harf olsun.'; ad.focus(); return; } mesgul = true; dugme.textContent = 'Kaydediliyor'; try { const { profil } = await k.iste('olustur', { ad: ad.value, semt: semt.value, gorunum: g }); tamam(profil); son(true); } catch (h) { hata.textContent = h.message; } finally { mesgul = false; dugme.textContent = 'Kartımı çıkar'; } });
  ad.addEventListener('keydown', t => { if (t.key === 'Enter') { t.preventDefault(); dugme.click(); } }); P.querySelector('#profilGec').addEventListener('click', () => { tik(); son(false); });
  return { /** f(oldu) çağrılır; ad: önerilen */ ac(f, oneri = '') { bitti = f; hata.textContent = ''; if (!ad.value) ad.value = oneri; pencere('profil'); } };
}
