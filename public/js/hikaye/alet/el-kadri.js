// İki el, iki bardak, aralarında halkalı defter. Çay sahnesinin (sahne/g3cay.js) durduğu karedir; 9. görev aynı açıya döner. Sayılar buradadır ki iki sahne aynı kareyi kursun.
// Hepsi masanın yerelindedir: x masanın uzun kenarı, y yerden, z kahramana doğru (m). Yön vektörleri de öyledir.
export const EL_KADRI = {
  kam: [-0.42, 1.18, 0.66, 0.035, 0.762, 0.035], mercek: 38,
  defter: { x: -0.03, z: 0.05, yon: -0.05, halka: [0.046, 0.030] },      // halka: sayfanın yereli
  bardak: { mudur: { x: -0.235, z: -0.215, seviye: 0.12 }, cemal: { x: 0.285, z: 0.235, seviye: 0.05 } },
  /** Durunca ellerin yeri. yer: avucun kavradığı nokta; parmak: [işaret, orta, yüzük, serçe, baş] */
  el: {
    mudur: { yan: 'sag', yer: [-0.242, 0.752, -0.058], avuc: [0.05, -1, 0.05], boru: [0.80, 0.05, -0.60], sik: 0.30, r: 0.03, parmak: [0.20, 0.26, 0.32, 0.38, 0.22] },
    cemal: { yan: 'sag', yer: [0.285, 0.803, 0.235], avuc: [-1, 0, 0.05], boru: [0, 1, 0], sik: 0.55, r: 0.026, parmak: null }
  }
};
