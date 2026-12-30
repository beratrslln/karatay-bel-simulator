// Görüntü düzeyinin kendiliğinden seçimi (duzey.js): kart sınıfı, açılış ölçümü, oynarken kademeler ve düzenli kare aralığı.
import test from 'node:test'; import assert from 'node:assert/strict'; import { bizden } from './ortam.js';
const { kartGucu, ilkDuzey, olcumDuzeyi, acilisDuzeyi, Tempo, Uyarla, SIRA, COZUNURLUK, YUK } = await bizden('js/duzey.js');

test('zayıf telefonlar baştan Çok hafif düzeyde açılır, güçlüler düşükte kalmaz', () => {
  const D = [['ANGLE (ARM, Mali-G57 MC2, OpenGL ES 3.2 v1.r38p1)', 8, 'hafif'], ['Mali-G52 MC2', 4, 'hafif'], ['Mali-G57', 8, 'hafif'], ['PowerVR Rogue GE8320', 4, 'hafif'], ['ANGLE (Qualcomm, Adreno (TM) 610, OpenGL ES 3.2)', 8, 'hafif'], ['Adreno (TM) 619', 8, 'hafif'], ['Mali-G68 MC4', 8, 'dusuk'], ['Adreno (TM) 710', 8, 'dusuk'], ['Adreno (TM) 740', 8, 'orta'], ['Mali-G710 MC10', 8, 'orta'], ['ANGLE (Samsung Xclipse 920)', 8, 'orta'], ['Apple GPU', undefined, 'dusuk'], ['Mali-G715', 4, 'dusuk'], ['Adreno (TM) 740', 2, 'hafif'], ['Bilinmeyen kart', 8, 'dusuk'], ['', undefined, 'dusuk']];
  for (const [k, b, d] of D) assert.equal(ilkDuzey(k, b), d, `${k} ${b} GB`); assert.ok(kartGucu('Mali-G57 MC2') < kartGucu('Mali-G68 MC4') && kartGucu('Adreno (TM) 660') > kartGucu('Adreno (TM) 642L'));
});
test('ölçüm düzeyi bir basamak değiştirir; bir kez yetişemeyen düzeye geri çıkılmaz', () => {
  assert.equal(olcumDuzeyi('orta', 12), 'orta'); assert.equal(olcumDuzeyi('orta', 40), 'dusuk'); assert.equal(olcumDuzeyi('dusuk', 40), 'hafif'); assert.equal(olcumDuzeyi('hafif', 90), 'hafif'); assert.equal(olcumDuzeyi('hafif', 4), 'dusuk'); assert.equal(olcumDuzeyi('hafif', 14), 'hafif'); assert.equal(olcumDuzeyi('dusuk', 14.3), 'dusuk'); assert.equal(olcumDuzeyi('dusuk', 5), 'orta'); assert.equal(olcumDuzeyi('hafif', 4, 'hafif'), 'hafif'); assert.equal(olcumDuzeyi('dusuk', NaN), 'dusuk');
  // açılış açılış: hangi hızda olursa olsun en çok birkaç açılışta oturur ve orada kalır
  for (const oran of [[1.38, 2.5], [1.2, 1.9], [1.8, 4], [2.8, 5]]) for (let hiz = 0.5; hiz < 60; hiz *= 1.13) { const SURE = { hafif: hiz, dusuk: hiz * oran[0], orta: hiz * oran[1] }; let k = { duzey: 'orta', enCok: 'orta' }; const iz = []; for (let i = 0; i < 12; i++) { const y = olcumDuzeyi(k.duzey, SURE[k.duzey], k.enCok); k = { duzey: y, enCok: SIRA.indexOf(y) < SIRA.indexOf(k.duzey) ? y : k.enCok }; iz.push(y); } assert.equal(new Set(iz.slice(4)).size, 1, `${hiz.toFixed(1)} ms: ${iz}`); }
});
test('saklanan sonuç yalnız aynı kartta geçerlidir, bozuk kayıt oyunu durdurmaz', () => {
  const y = JSON.stringify({ surum: 1, kart: 'Mali-G68 MC4', duzey: 'hafif', enCok: 'hafif' }); assert.deepEqual(acilisDuzeyi(y, 'Mali-G68 MC4', 8), { duzey: 'hafif', enCok: 'hafif', enAn: 0, yarim: 0 }); assert.equal(acilisDuzeyi(y, 'Adreno (TM) 740', 8).duzey, 'orta'); assert.equal(acilisDuzeyi('{bozuk', 'Mali-G57 MC2', 8).duzey, 'hafif'); assert.equal(acilisDuzeyi(null, 'Mali-G57 MC2', 8).enCok, 'orta'); assert.equal(acilisDuzeyi('{"surum":1,"kart":"a","duzey":"gercek"}', 'a', 8).duzey, 'dusuk');
});
test('açılışı iki kez yarıda kalan düzey iner; yetişemediği düzey bir hafta sonra yeniden denenir', () => {
  const GUN = 864e5, k = o => JSON.stringify({ surum: 1, kart: 'Apple GPU', duzey: 'orta', enCok: 'orta', ...o }); assert.equal(acilisDuzeyi(k({ yarim: 1 }), 'Apple GPU').duzey, 'orta'); assert.deepEqual(acilisDuzeyi(k({ yarim: 2 }), 'Apple GPU', undefined, 5), { duzey: 'dusuk', enCok: 'dusuk', enAn: 5, yarim: 0 }); assert.equal(acilisDuzeyi(k({ duzey: 'hafif', yarim: 9 }), 'Apple GPU').duzey, 'hafif');
  const d = k({ duzey: 'dusuk', enCok: 'dusuk', enAn: 100 * GUN }); assert.equal(acilisDuzeyi(d, 'Apple GPU', undefined, 103 * GUN).enCok, 'dusuk'); assert.equal(acilisDuzeyi(d, 'Apple GPU', undefined, 108 * GUN).enCok, 'orta');
});
test('saniyede 4-5 kareye düşen telefonda da kademe iner; tek uzun duraklama sayılmaz', () => {
  const u = new Uyarla({ otuz: true }); let t = 0; for (let i = 0; i < 40; i++) u.al(230 + i % 3 * 40, 200, t += 270); assert.ok(u.is >= 2, 'inmedi: ' + u.is); const v = new Uyarla({ otuz: true }); for (let i = 0; i < 300; i++) v.al(i % 100 === 99 ? 4000 : 33, 5, t += 33); assert.equal(v.is + v.kart, 0);
});
test('30 kare her ekranda düzenli aralıkla çizilir', () => {
  for (const [hz, bekle] of [[60, 33.3], [90, 33.3], [120, 33.3], [144, 34.7]]) { const T = new Tempo(), v = 1000 / hz, c = []; let tohum = 7; for (let i = 0; i < hz * 6; i++) { tohum = tohum * 16807 % 2147483647; const t = 1000 + i * v + (tohum / 2147483647 - 0.5) * 1.2; if (T.gec(t, 30)) c.push(t); } const a = c.slice(20).map((t, i, l) => i ? t - l[i - 1] : bekle); for (const q of a) assert.ok(Math.abs(q - bekle) < 2, `${hz} Hz: ${q.toFixed(1)}`); }
  const T = new Tempo(); let n = 0; for (let i = 0; i < 100; i++) if (T.gec(i * 16.7, 0)) n++; assert.equal(n, 100);
});
/** Benzetim: yuk(u, t) → [js, kart] süreleri (ms, tam düzeyde); ekran 60 Hz */
const oyna = (u, sn, yuk) => { let t = 1000; const iz = [], son = 1000 + sn * 1000; while (t < son) { const [j, g] = yuk(t / 1000), js = j * (0.35 + 0.65 * u.yuk), kart = g * (0.3 + 0.7 * u.cozunurluk ** 2) * (0.6 + 0.4 * u.yuk), en = Math.max(js, kart), k = Math.max(u.otuz ? 2 : 1, Math.ceil(en / 16.7)); const ara = k * 16.7; t += ara; if (u.al(ara, js, t)) iz.push([t / 1000, u.kart, u.is, u.otuz]); } return iz; };
test('kasılınca darboğaza göre iner: işlemci boğuluyorsa uzaklıklar, ekran kartı boğuluyorsa çözünürlük', () => {
  const a = new Uyarla({ otuz: true }); oyna(a, 20, () => [45, 10]); assert.ok(a.is > 0 && a.kart === 0, `iş ${a.is}, kart ${a.kart}`); const b = new Uyarla({ otuz: true }); oyna(b, 20, () => [8, 45]); assert.ok(b.kart > 0); assert.ok(b.cozunurluk >= COZUNURLUK.at(-1) && b.yuk >= YUK.at(-1));
});
test('git-gel yapmaz: sınırda duran yükte basamak değişimi giderek seyrekleşir', () => {
  for (const y of [[34, 12], [40, 12], [10, 38], [30, 36], [20, 30], [36, 40]]) for (const otuz of [true, false]) { const u = new Uyarla({ otuz }), iz = oyna(u, 900, () => y), son = iz.filter(q => q[0] > 300); assert.ok(son.length <= 8, `${y} ${otuz}: son 10 dakikada ${son.length} değişim`); }
});
test('yük geçince geri çıkar, tek seferlik takılma basamak düşürmez', () => {
  const u = new Uyarla({ otuz: true }); oyna(u, 30, () => [60, 20]); const dip = u.is + u.kart; assert.ok(dip > 0); let t0 = 0; const iz = []; { let t = 40000; while (t < 340000) { t += 33.4; if (u.al(33.4, 8, t)) iz.push(t); } } assert.equal(u.is + u.kart, 0); void t0;
  const v = new Uyarla({ otuz: true }); let t = 0; for (let i = 0; i < 2000; i++) { const a = i % 100 === 50 ? 120 : i % 400 === 0 ? 400 : 33.4; t += a; assert.equal(v.al(a, 10, t), false); } assert.equal(v.kart + v.is, 0);
});
test('60 kareye yetişemeyen Hızlı düzey 30 kareye oturur; hiç yetişemeyen bir alt düzeye iner', () => {
  const u = new Uyarla(); oyna(u, 120, () => [30, 14]); assert.ok(u.otuz && !u.yetmiyor); const v = new Uyarla(); oyna(v, 120, () => [140, 60]); assert.ok(v.yetmiyor); const w = new Uyarla(); oyna(w, 60, () => [8, 8]); assert.ok(!w.otuz && w.kart + w.is === 0);
});
test('düzeyi kullanıcı seçtiyse yalnız çözünürlük, en çok iki basamak iner', () => { const u = new Uyarla({ elle: true }); oyna(u, 60, () => [8, 90]); assert.equal(u.is, 0); assert.equal(u.kart, 2); assert.equal(u.otuz, false); const v = new Uyarla({ elle: true }); oyna(v, 60, () => [90, 20]); assert.equal(v.kart + v.is, 0); });
test('aynı kuruluşu paylaşan düzeyler oyun açıkken değişir, kuruluş alanlarına dokunulmaz', async () => {
  const { canliMi, canliAyar } = await bizden('js/duzey.js'); for (const [a, b, v] of [['yuksek', 'orta', true], ['orta', 'yuksek', true], ['gercek', 'yuksek', true], ['gercek', 'gercek', true], ['yuksek', 'gercek', false], ['orta', 'dusuk', false], ['hafif', 'dusuk', false], ['dusuk', 'orta', false]]) assert.equal(canliMi(a, b), v, a + ' > ' + b);
  const T = { orta: { golge: 1024, golgeSabit: 2048, golgeR: 700, trafik: 180, pr: 1.25, kenar: true, filo: 4 }, yuksek: { golge: 2048, trafik: 280, kenar: true }, gercek: { golge: 4096, golgeYakin: 2048, efekt: true, kenar: false, pikselButce: 1.15e6, karartma: 1, bulutOlcek: 0.5 } }, g = { ...T.gercek };
  Object.assign(g, canliAyar(g, T, 'orta')); assert.ok(g.efekt && g.kenar === false && g.golgeYakin > 0 && g.golge === 1024 && g.pikselButce < 1.15e6); Object.assign(g, canliAyar(g, T, 'gercek')); assert.deepEqual([g.golge, g.golgeYakin, g.pikselButce, g.karartma, g.bulutOlcek], [4096, 2048, 1.15e6, 1, 0.5]);
});
test('bilgisayarda Yüksek seçiliyse şehir En gerçekçi için hazır kurulur; telefonda ve kendiliğinden seçimde kurulmaz', async () => {
  const { kurulus } = await bizden('js/duzey.js'); for (const [s, d, t, b] of [['yuksek', 'yuksek', false, 'gercek'], ['yuksek', 'yuksek', true, 'yuksek'], ['oto', 'yuksek', false, 'yuksek'], ['orta', 'orta', false, 'orta'], ['gercek', 'gercek', false, 'gercek'], ['hafif', 'hafif', true, 'hafif']]) assert.equal(kurulus(s, d, t), b, s);
});
