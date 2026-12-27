// Her görevde geçerli tepkiler: boş durmak, işten uzaklaşmak. Görev kendi soz/gN.js dosyasında aynı adla olay verirse o geçer. Ağız kuralları: tasarim/agiz.md
export default {
  olay: {
    bos: { bek: 22, ofke: 0.08, kademe: [
      ['Ne dikiliyon orda Acemi? İş kendi kendine yürümez.', 'Acemi, uyudun mu len? Ses ver.', 'Şimdi mi geldi düşünmek aklına? Yürü hele.'],
      ['Sana dedim, gördün mü hâlâ dikiliyor!', 'Hadi kalk artık, gün bitiyor.', 'Direk misin Acemi? Direksen lamba takayım.'],
      ['Yeter artık! Ben mi geleyim oraya?', 'Bak söylenirim şimdi. Kıpırda!', 'Sen dur, ben emekli olayım bari.'],
      ['…İyi. Dikil orda. Ben de çay koyayım.', 'Hiç bi şey demiyom. Hiç.'] ], duzel: ['Hah. Şöyle.', 'Canlandı. Çok şükür.'] },
    uzak: { bek: 26, ofke: 0.12, kademe: [
      ['Nereye gidiyon Acemi? İş bu yanda.', 'O yan boş yan. Dön hele.', 'Gezmeye mi geldin kuzum? Geri gel.'],
      ['Ben iş burda diyom, o oraya gidiyor!', 'Alaaddin’i dolanıp mı geleceksin? Dön artık!', 'Yolu mu şaşırdın, işi mi? İkisi de kötü.'],
      ['Koş gel buraya! Bi daha demeyeceğim!', 'Tüh! Gitti yine. Acemi! ACEMİ!'],
      ['Git git. Meram’dan bana da gözleme al.', 'Haritayı sen çizdin, yolu bilmiyorsun.'] ], duzel: ['Buldun yolu. Aferin.', 'Geldi bizimki.'] }
  }
};
