// Bölümler arası köprü: görev yüklenirken defterden bir yaprak açılır, dün ne olduğu ve bugünün neden geldiği el yazısıyla yazılır. Metinler tasarim/hikaye-bag.md'deki sıraya bağlıdır.
const DEFTERLE = s => s.kar !== 'liste';
/** no → satırlar | (seçimler) → satırlar */
export const KOPRU = {
  2: ['Beş konteyner. Üçü boş, ikisi taşmış.', 'Listeyi kim yazdı, soramadım.', 'Zehra Teyze yine arıyormuş. Aynı çukur.'],
  3: ['Gece yağmur yağdı. Yama durdu.', 'Zehra Teyze ilk kez aramadı.', 'Müdür sormuş: “Kim yapmış onu?” Çaya geliyor.'],
  4: ['“Kapağını açmadan nerden bileceksin?” dedi Müdür.', 'Güldüler. Biri çayını içmedi, o da güldü.', 'Cevabı biliyorum aslında. Kamyon geri gelirken ötüyor ya… ordan.'],
  5: ['Ölçerler Nermin’in açtığı yedinci kanaldan sesleniyor.', 'Defterin resmini telefona koydum, noktalar üstünde yanıyor.', '“Canlı bu” dedi Nermin. Adı öyle kaldı: Canlı Karatay.', 'Dün gece kanalda biri daha vardı. Dinliyordu.', 'Kar başladı. Rampaya astırdığım sekizinci, eksi altı yazıyor.'],
  6: s => [DEFTERLE(s) ? 'Bebek yetişti. Yolu defter bildi.' : 'Bebek yetişti. Zar zor. Defter biliyordu, ben dinlemedim.', 'Canlı Karatay’a artık yirmi üç kişi bakıyor. Kamyon boşa gitmiyor.', 'Raylara eğilmiş bir ağaç var. Üçgen çizdim.', 'Dilekçeyi verdim. İki hafta oldu, ses yok.'],
  7: ['“Bana öyle bir kâğıt gelmedi” dedi Müdür. İnanmadım.', 'Ölçerleri de biliyorlar. Biri söylemiş. Kim?', 'Yedinci kanal kapanacak. Ölçerler susunca Canlı Karatay da söner.', 'Bu akşam bir görev yazısı geldi. İmza yeri boş.'],
  8: ['Söyleyen Cemal Usta’ymış. Başıma iş gelir diye korkmuş. Çok kızdım.', 'Sonra herkesi tek tek aramış. Ölçerler sustu, insanlar yazdı.', 'Büro kış planı yapmış. Altında Tuncay’ın adı. Bu gece ona uyacağız.', 'Bu gece Şeb-i Arus. On binler geliyor.'],
  9: ['Şehir bir gece ayakta durdu.', 'Onun planında da çay izi var. Benim bardağımın izi.', 'Müdür “Sabah belediyenin önüne gel” dedi. Sesi ilk kez alçaktı.']
};
/** Görev bitince ekranda kalan tek satır: kapanan sorunun ardından açılan (tasarim/hikaye-bag.md, Merak). Seçime göre değişebilir */
export const KANCA = {
  1: 'Listeyi kim yazıyor? Bir de… o eski Acemi’ye ne oldu?', 2: 'Müdür adımı sormuş. Neden?', 3: 'Masada bir anahtar kaldı. Kimse unutmaz anahtarını.', 4: 'Şehir uyuyor. Yedinci kanalda biri uyumuyor.',
  5: '“Yedi ölçer” dediler. Kim saydı onları?', 6: '“Bana öyle bir kâğıt gelmedi.” O zaman kimde?', 7: '“Bir kere daha susmuştum ben.” Kime?', 8: 'Müdür o çay izini nerden biliyor?', 9: ''
};
export const kopruSatir = (no, secim = {}) => { const k = KOPRU[no]; return typeof k === 'function' ? k(secim) : k || null; };
/** Yaprağı açar. Dönüş: { bekle(): en az okunacak kadar durur, sonra kapanır }. Dokunma ya da tuş yalnız yükleme bitince geçer */
export function kopruAc(no, secim, { kok = document.body, ses } = {}) {
  const L = kopruSatir(no, secim); if (!L) return null; const e = document.createElement('div'); e.className = 'kopru'; e.setAttribute('role', 'status'); const s = document.createElement('div'); s.className = 'kSayfa'; e.append(s); let t = 0.5; const TT = [];
  for (const m of L) { const p = document.createElement('p'); let i = 0; for (const h of m.split(' ')) { const w = document.createElement('span'); w.textContent = h + ' '; w.style.animationDelay = (t + i).toFixed(2) + 's'; i += 0.07 + h.length * 0.026; p.append(w); } TT.push(t); t += i + 0.42; s.append(p); }
  kok.append(e); requestAnimationFrame(() => e.classList.add('acik')); ses?.('defter-kapak'); const zam = TT.map(a => setTimeout(() => ses?.('kalem-cizgi'), a * 1000)), bas = performance.now(), sure = t + 1.5; let gec = null, hazir = false; const bas2 = q => { if (q.type === 'keydown' && q.repeat) return; if (hazir) gec?.(); };
  addEventListener('keydown', bas2); e.addEventListener('pointerdown', bas2);
  const kapat = () => { zam.forEach(clearTimeout); removeEventListener('keydown', bas2); e.classList.remove('acik'); setTimeout(() => e.remove(), 700); };
  return { e, kapat, async bekle() { hazir = true; const kal = sure * 1000 - (performance.now() - bas); if (kal > 0) await new Promise(r => { gec = r; setTimeout(r, kal); }); kapat(); } };
}
