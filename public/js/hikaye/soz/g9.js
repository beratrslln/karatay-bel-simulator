// 9. görev, "Yeni adet": sabah sessizliği. Kimse bağırmaz; Zehra Teyze pencereden, Müdür telsizden, alçak sesle konuşur. Ağız: tasarim/agiz.md. İpler: yama, 1998 haritası, çay halkası, yelek.
// Olay adı "adım-ne": bos (bekliyor), uzak (başka yana gidiyor). g9.js oyunun genel "bos" ve "uzak" sözlerinin yerine bunları çağırır.
const C = 'Cemal Usta', Z = 'Zehra Teyze', M = 'Müdür';
export default {
  kim: M,
  olay: {
    'sokak-bos': { kim: Z, bek: 16, ofke: 0, kademe: [['Ne dikiliyon kuzum? Yama yerinde, korkma.', 'Pencereden görüyom seni. Eğil de bak hadi.'], ['Üşüteceksin orda. Bi elle, dokun.'], ['Yamaya küs müsün kuzum? O sana küs değil.']] },
    'sokak-uzak': { kim: Z, bek: 16, ofke: 0, kademe: [['Nereye kuzum? Çukuru mu arıyon? Yok artık.', 'Geçtin geçtin. Arkanda kaldı.'], ['Dön hele. Eserin burda.'], ['Gitme yavrum, çayı ocağa koydum.']] },
    'cicek-bos': { kim: Z, bek: 16, ofke: 0, kademe: [['Kovadaki üşüdü kuzum. Karını alıver.', 'Kapının yanındaki. Kar şapkası takmış.'], ['Azıcık silkele, gözünü açsın.'], ['İçim gidiyor yavrum, donacak.']], duzel: ['Hah. Rengi göründü.'] },
    'cicek-uzak': { kim: Z, bek: 16, ofke: 0, kademe: [['Çiçek bu yanda kuzum.', 'Bi çiçeğe bakmadan mı gideceksin?'], ['Yine gidiyor. Hep böyle, hep aceleniz var.'], ['Hiç ellemesen de olur. Bi bak yeter.']] },
    'kasa-bos': { bek: 16, ofke: 0, kademe: [['Kâğıt kasada. Al, senin o.', 'Çayın soğuyor. Kâğıt da bekliyor.'], ['Açsana. Yirmi sekiz yıldır açan olmadı.'], ['Ben… Neyse. Sen bilirsin. Duruyor orda.']] },
    'kasa-uzak': { bek: 16, ofke: 0, kademe: [['Kapıya gelme. Kâğıda bak sen.', 'Orda değil. Kamyonetin kasasında.'], ['Gitme. Bir kâğıt için çağırdım seni.'], ['Geri gel. Rica ediyorum. Bak, yine dedim.']] },
    'hiza-kacti': { bek: 7, ofke: 0, kademe: [['Yaklaşmıştın. Geri getir.', 'Geçtin. Azıcık geri.'], ['Halkayı halkaya getir. Kolayı bu.', 'Kubbeden başla. Ben hep ordan başlardım.'], ['Yırtma yalnız. Yedeği yok onun.'], ['Acele etme. Bu kâğıt beklemeyi bilir.']] },
    'hiza-ters': { bek: 10, ofke: 0, kademe: [['Eğri tutuyorsun. Döndür biraz.'], ['Kuzey yukarda. İki kâğıtta da öyle.'], ['Döndür, döndür. Bulur o yerini.']] },
    'hiza-bos': { bek: 11, ofke: 0, kademe: [['Kaydır üstüne. Korkma.', 'Güneşe tut. Alttaki çizgi görünür.'], ['Aynı elden çıkmış gibi, değil mi?'], ['Ben de öyle bakakalmıştım. Sonra katlayıp koydum.']] },
    'yelek-bos': { bek: 17, ofke: 0, kademe: [['Askı orda. Acelesi yok.', [[C, 'As artık. Omzunda tuz lekesi kaldı onun.']]], [[[C, 'O yeleğin cebinde benim tebeşirim var. Al da as.']], 'Ben yeleği asalı yirmi yıl oldu. Zor gelir insana.'], [[[C, 'Asmıyor. Bak asmıyor. Bizimki işte.']]]] },
    'sec-bos': { bek: 17, ofke: 0, kademe: [['Acele etme. Yirmi sekiz yıl bekledik.', [[C, 'Masanın dört ayağı var, kamyonun altı tekeri. Sen seç.']]], [[[C, 'İkisi de senin. Birini seç, öbürü kaçmaz.']]], [[[C, 'Bana sorma. Ben sorulmayı yeni öğrendim.']]]] }
  }
};
