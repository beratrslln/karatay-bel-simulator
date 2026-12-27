// Telsizdeki altı ekip: aracı, süreni, sesinin rengi. 7. görevin sonunda "Adlarını bilmiyom" denir; 8. görevde her biri ilk çağrıda adını söyler, sonra telsizde hep o adla görünür.
// Ağız kişiye göre değişir: Rıza ağırdan alır, Duran az konuşur, İsmail kaygılıdır, Sadık titizdir, Elif hızlı ve neşelidir, Kamil kendinden üçüncü kişi gibi söz eder.
export const EKIP = {
  cop: { ad: 'Rıza', is: 'Çöp kamyonu', renk: '#dba35c' }, kar: { ad: 'Duran', is: 'Kar aracı', renk: '#a9cbe2' }, tanker: { ad: 'İsmail', is: 'Tanker', renk: '#5fd0c4' },
  kamyonet: { ad: 'Sadık', is: 'Tamir ekibi', renk: '#ea8250' }, sepet: { ad: 'Elif', is: 'Sepet', renk: '#f0da82' }, vinc: { ad: 'Kamil', is: 'Vinç', renk: '#a3c48f' }
};
const RENK = Object.fromEntries(Object.values(EKIP).flatMap(e => [[e.ad, e.renk], [e.is, e.renk]]));
/** Konuşanın adının rengi; ekipten değilse boş (oyunun kendi rengi kalır) */
export const sesRengi = kim => RENK[kim] || '';
