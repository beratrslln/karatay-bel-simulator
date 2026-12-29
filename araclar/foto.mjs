// Yerel sayfaların ekran görüntüsünü başsız Chrome ile alır. Aynı anda tek Chrome çalışsın diye kilit kullanır (bilgisayar yorulmasın).
// Yapı:  node araclar/foto.mjs yapi=mevlana cikti=C:/.../klasor bak="30,18,120;90,10,60,0,8,0" [saat=10] [taban=1] [ince=0] [boyut=1100x720]
//        bak: aci,egim,mesafe[,hedefX,hedefY,hedefZ] ; ile birden çok görüntü. Dosyalar: <cikti>/<yapi>_1.jpg ...
// klasor=<yol>: tarayıcı kaydı silinmez, sonraki açılış kayıtlı şehirden hızlı başlar
// profil=<n>: n. kod çalışırken işlemcide en çok süre alan işlevleri yazar; profilYaz=<dosya> ham kaydı saklar
// iz=<n>: n. kod çalışırken Chrome'un iz kaydını alır, iş parçacığı başına en uzun işleri yazar
// bayrak="--x --y": Chrome'a ek açılış seçenekleri
// on=<dosya>: sayfa açılmadan önce çalışacak betik
// gunluk=1: tarayıcının kendi uyarılarını (ekran kartı hataları) da yazar
// takil=<sn>: bu kadar saniye sonra sayfayı durdurup o an çalışan satırı yazar (sonsuz döngü bulmak için)
// Sayfa: node araclar/foto.mjs adres=http://localhost:5190/... cikti=... js="kod1;;kod2" bekle=ms   (her kod için bir görüntü; "dokun:x,y" gerçek dokunuş, "parmak:x,y x,y" o noktalarda parmakları basılı tutar, "parmak:" hepsini kaldırır, "boyut:GxY" ekran boyunu değiştirir, "yenile" sayfayı yeniler ve açılmasını bekler)
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync, statSync, mkdtempSync, utimesSync, readdirSync } from 'node:fs';
import { tmpdir, freemem } from 'node:os';
import { join } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; }));
const [W, H] = (a.boyut || '1100x720').split('x').map(Number), bekle = ms => new Promise(r => setTimeout(r, ms));
const kilit = join(tmpdir(), 'konya-foto.kilit'); let kilitli = false;
const bas = Date.now(); const adim = 200, sahip = join(kilit, 'sahip');
// Kilidin sahibi kapandıysa kilit hemen, sahibi bilinmiyorsa 45 sn boyunca tazelenmediği görülünce kaldırılır. Yalnız yaşına bakılmaz: bilgisayar uykudan kalkınca her kilit eski görünür ve birden çok Chrome açılırdı
const kilidim = () => { try { return Number(readFileSync(sahip, 'utf8')) === process.pid; } catch { return false; } }, birak = () => { if (kilidim()) rmSync(kilit, { recursive: true, force: true }); };
const oldu = () => { try { const no = Number(readFileSync(sahip, 'utf8')); if (no) process.kill(no, 0); return false; } catch (h) { return h.code === 'ESRCH'; } };
// Sıra: her çekim bir numara bırakır, kilidi yalnız en öndeki alabilir. ivedi=1 altı, ivedi=40 kırk dakika öne geçirir; hiçbir çekim 15 dakikadan uzun sürmez; çok bekleyen yine de öne çıkar, kimse sırasız kalmaz
const sira = join(tmpdir(), 'konya-foto.sira'), fis = `${bas - (a.ivedi ? Math.max(6, Number(a.ivedi) || 0) * 60000 : 0)}-${process.pid}`; try { mkdirSync(sira, { recursive: true }); writeFileSync(join(sira, fis), ''); } catch {} process.on('exit', () => rmSync(join(sira, fis), { force: true })); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { try { ch.kill(); } catch {} birak(); process.exit(3); });
const yasar = no => { try { process.kill(no, 0); return true; } catch (h) { return h.code !== 'ESRCH'; } }, benim = () => { try { const l = readdirSync(sira).map(q => [q, ...q.split('-').map(Number)]).sort((p, q) => p[1] - q[1] || p[2] - q[2]); for (const [ad, , no] of l) { if (no === process.pid) return true; if (yasar(no)) return false; rmSync(join(sira, ad), { force: true }); } } catch {} return true; };
let damga = 0, ayni = 0; while (Date.now() - bas < 5400000) { if (!benim()) { await bekle(adim); continue; } try { mkdirSync(kilit); writeFileSync(sahip, String(process.pid)); kilitli = true; break; } catch { try { const m = statSync(kilit).mtimeMs; ayni = m === damga ? ayni + adim : 0; damga = m; if (oldu() || ayni > 45000) { rmSync(kilit, { recursive: true, force: true }); ayni = 0; continue; } } catch {} await bekle(adim); } }
const tazele = setInterval(() => { try { utimesSync(kilit, new Date(), new Date()); } catch {} }, 30000); tazele.unref();   // uzun süren çekimde kilit eskimiş sayılmasın
if (!kilitli) { console.error('Kilit alınamadı'); process.exit(1); } rmSync(join(sira, fis), { force: true });
// Boş bellek 0,4 GB altındaysa Chrome'u açmadan önce en çok 10 sn beklenir (bellek biterse Chrome çöker, deneme boşa gider)
for (let i = 0; i < 10 && freemem() < 4e8; i++) await bekle(1000);
const profil = a.klasor || mkdtempSync(join(tmpdir(), 'konya-foto-')), kapi = 9300 + Math.floor(Math.random() * 600);
const ac = () => spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${kapi}`, `--user-data-dir=${profil}`, `--window-size=${W},${H}`, '--no-first-run', '--disk-cache-size=104857600', '--no-default-browser-check', ...(a.bayrak ? a.bayrak.split(' ') : []), ...(a.sinirsiz === '1' ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []), '--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' }); let ch = ac();
let cik = 0; if (Date.now() - bas > 1500) console.log(`sıra bekledi: ${((Date.now() - bas) / 1000).toFixed(0)} sn`);
// kilit alındıktan sonra en çok bu kadar sürer; takılırsa Chrome'u da kapatıp çıkar
const dur = setTimeout(() => { console.log('SÜRE DOLDU'); ch.kill(); setTimeout(() => { try { if (!a.klasor) rmSync(profil, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch {} birak(); process.exit(2); }, 600); }, Math.min(900, Number(a.enfazla || 110)) * 1000); dur.unref();
try {
  let hedef; for (let i = 0; i < 240 && !hedef; i++) { if (i % 80 === 79) { ch.kill(); await bekle(2500); ch = ac(); } /* aynı klasörle önceki Chrome kapanmaktaysa yenisi açılmadan çıkar: yeniden dene */ await bekle(200); try { hedef = (await (await fetch(`http://127.0.0.1:${kapi}/json`)).json()).find(t => t.type === 'page'); } catch {} }
  if (!hedef) throw new Error('Chrome açılmadı'); const ws = new WebSocket(hedef.webSocketDebuggerUrl); await new Promise((r, h) => { ws.onopen = r; ws.onerror = h; });
  let no = 0; const bek = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Debugger.paused') { console.log('TAKILDIĞI YER:\n' + m.params.callFrames.slice(0, 9).map(f => `  ${f.functionName || '(adsız)'} ${f.url.split('/').pop()}:${f.location.lineNumber + 1}:${f.location.columnNumber}`).join('\n')); return; } if (m.id) { bek.get(m.id)?.(m); bek.delete(m.id); } else if (m.method === 'Log.entryAdded') console.log('GÜNLÜK', m.params.entry.level, m.params.entry.text.slice(0, 500)); else if (m.method === 'Runtime.exceptionThrown') console.log('SAYFA HATASI:', (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 700)); else if (m.method === 'Runtime.consoleAPICalled' && (['error', 'warning'].includes(m.params.type) || a.konsol)) console.log('KONSOL', m.params.type, m.params.args.map(x => x.value ?? x.description).join(' ').slice(0, 900)); };
  const g = (method, params = {}) => new Promise(r => { const id = ++no; bek.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const calistir = async k => { const c = await g('Runtime.evaluate', { expression: k, awaitPromise: true, returnByValue: true }); if (c.result?.exceptionDetails) return 'HATA ' + (c.result.exceptionDetails.exception?.description || c.result.exceptionDetails.text); return c.result?.result?.value; };
  const izAc = async () => {
    const u = (await (await fetch(`http://127.0.0.1:${kapi}/json/version`)).json()).webSocketDebuggerUrl, w = new WebSocket(u); await new Promise(r => { w.onopen = r; }); const olay = []; let bitti; const son = new Promise(r => { bitti = r; }); let ilk; const basla = new Promise(r => { ilk = r; });
    w.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) ilk(m); if (m.method === 'Tracing.dataCollected') olay.push(...m.params.value); if (m.method === 'Tracing.tracingComplete') bitti(); };
    w.send(JSON.stringify({ id: 1, method: 'Tracing.start', params: { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordUntilFull', includedCategories: ['gpu', 'toplevel', 'viz', 'gpu.angle', 'disabled-by-default-gpu.service', 'disabled-by-default-gpu.angle', '__metadata'] } } })); await basla;
    return async () => {
      w.send(JSON.stringify({ id: 2, method: 'Tracing.end' })); await son; w.close(); const adP = {}, adT = {}; for (const e of olay) { if (e.ph !== 'M') continue; if (e.name === 'process_name') adP[e.pid] = e.args.name; if (e.name === 'thread_name') adT[e.pid + '/' + e.tid] = e.args.name; }
      const X = new Map(); for (const e of olay) { if (e.ph !== 'X' || !e.dur) continue; const k = e.pid + '/' + e.tid; if (!X.has(k)) X.set(k, []); X.get(k).push(e); }
      const ozet = []; for (const [k, l] of X) { l.sort((p, q) => p.ts - q.ts || q.dur - p.dur); const T = new Map(), yig = []; let ust = 0, ustC = 0; for (const e of l) { while (yig.length && yig.at(-1).ts + yig.at(-1).dur <= e.ts) yig.pop(); if (yig.length) { const b = T.get(yig.at(-1).name); b.oz -= e.dur; b.ozc -= e.tdur || 0; } else { ust += e.dur; ustC += e.tdur || 0; } if (!T.has(e.name)) T.set(e.name, { oz: 0, ozc: 0, n: 0 }); const b = T.get(e.name); b.oz += e.dur; b.ozc += e.tdur || 0; b.n++; yig.push(e); } ozet.push({ k, ust, ustC, sure: l.at(-1).ts - l[0].ts, T }); }
      ozet.sort((p, q) => q.ust - p.ust); for (const o of ozet.slice(0, 7)) console.log(`iz ${adP[o.k.split('/')[0]]} / ${adT[o.k]}: dolu %${(o.ust / o.sure * 100).toFixed(0)} işlemci %${(o.ustC / o.sure * 100).toFixed(0)} (${(o.sure / 1000).toFixed(0)} ms)\n` + [...o.T].sort((p, q) => q[1].oz - p[1].oz).slice(0, 9).map(([n, b]) => `    ${(b.oz / 1000).toFixed(0)} ms (işlemci ${(b.ozc / 1000).toFixed(0)}) x${b.n} ${n}`).join('\n'));
    };
  };
  if (a.takil) { await g('Debugger.enable'); setTimeout(() => g('Debugger.pause'), Number(a.takil) * 1000).unref(); }
  await g('Runtime.enable'); await g('Page.enable'); if (a.gunluk) await g('Log.enable'); await g('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: a.mobil === '1' }); if (a.mobil === '1') await g('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const sesler = new Set(); if (a.sesyuk) { const eski = ws.onmessage; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'WebAudio.contextCreated') sesler.add(m.params.context.contextId); eski(e); }; await g('WebAudio.enable'); }
  if (+a.yavas > 1) await g('Emulation.setCPUThrottlingRate', { rate: +a.yavas });
  if (a.on) await g('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(a.on, 'utf8') });
  const adres = a.adres || `http://localhost:5190/inceleme.html?yapi=${a.yapi}&saat=${a.saat || 10}&taban=${a.taban || 0}`;
  await g('Page.navigate', { url: adres });
  let hz; const sinir = Number(a.sure || 60) * 1000, t0 = Date.now(); while (Date.now() - t0 < sinir) { await bekle(200); hz = await calistir('window.__hazir'); if (hz && !String(hz).startsWith('HATA Cannot')) break; }
  console.log('durum:', hz, ((Date.now() - t0) / 1000).toFixed(1) + ' sn');
  if (String(hz).startsWith('HATA')) cik = 1;
  mkdirSync(a.cikti, { recursive: true });
  const kodlar = a.js ? a.js.split(';;') : (a.bak || '30,18,150').split(';').map(b => `window.__bak(${b})`);
  if (a.ince === '0') await calistir('window.__ince(false)');
  let parmaklar = []; for (let i = 0; i < kodlar.length; i++) {
    const pr = a.profil && Number(a.profil) === i + 1; if (pr) { await g('Profiler.enable'); await g('Profiler.setSamplingInterval', { interval: 400 }); await g('Profiler.start'); }
    const iz = a.iz && Number(a.iz) === i + 1 ? await izAc() : null;
    const by = kodlar[i].match(/^boyut:(\d+)x(\d+)$/); if (by) { await g('Emulation.setDeviceMetricsOverride', { width: +by[1], height: +by[2], deviceScaleFactor: 1, mobile: a.mobil === '1' }); await bekle(700); kodlar[i] = '1'; }
    if (kodlar[i] === 'yenile') { await calistir('window.__hazir = null'); await g('Page.reload'); for (let n = 0; n < 500; n++) { await bekle(200); if (await calistir('window.__hazir')) break; } kodlar[i] = "'yenilendi '+window.__hazir"; }
    const dk = kodlar[i].match(/^dokun:([\d.]+),([\d.]+)$/), nok = dk && [{ x: +dk[1], y: +dk[2] }]; if (dk) { await g('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: nok }); await g('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await bekle(900); }
    const pk = kodlar[i].match(/^parmak:(.*)$/); if (pk) { const l = pk[1].trim() ? pk[1].trim().split(' ').map((q, id) => { if (q === '-') return null; const [x, y] = q.split(',').map(Number); return { x, y, id }; }).filter(Boolean) : [], ek = l.filter(q => !parmaklar.some(p => p.id === q.id)), git = parmaklar.filter(p => !l.some(q => q.id === p.id)); for (const p of git) { const r = await g('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: git.length === parmaklar.length ? [] : [p] }); if (r.error) console.log('parmak:', r.error.message); } if (ek.length) await g('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: l }); else if (l.length) await g('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: l }); parmaklar = l; await bekle(400); kodlar[i] = '"' + pk[0] + '"'; }
    const sesOlc = []; let sesZ = null; if (a.sesyuk) sesZ = setInterval(async () => { for (const id of sesler) { const r = (await g('WebAudio.getRealtimeData', { contextId: id })).result?.realtimeData; if (r) sesOlc.push(r); } }, 500);
    const d = dk ? 'dokunuldu' : await calistir(kodlar[i]); if (iz) await iz();
    if (sesZ) { clearInterval(sesZ); const y = sesOlc.map(r => r.renderCapacity).sort((p, q) => p - q); if (y.length) console.log(`ses yükü: ortanca %${(y[y.length >> 1] * 100).toFixed(1)} en çok %${(y.at(-1) * 100).toFixed(1)} aralık ${(sesOlc.at(-1).callbackIntervalMean * 1000).toFixed(1)} ms ±${(Math.sqrt(sesOlc.at(-1).callbackIntervalVariance) * 1000).toFixed(1)}`); }
    if (pr) { const p = (await g('Profiler.stop')).result.profile; if (a.profilYaz) writeFileSync(a.profilYaz, JSON.stringify(p)); const T = new Map(), S = new Map(p.nodes.map(n => [n.id, n])); const top = p.samples.length; for (const n of p.samples) { const f = S.get(n).callFrame, k = `${f.functionName || '(adsız)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`; T.set(k, (T.get(k) || 0) + 1); } console.log('işlemci payı:\n' + [...T].sort((x, y) => y[1] - x[1]).slice(0, 22).map(([k, v]) => `  ${(v / top * 100).toFixed(1)}%  ${k}`).join('\n')); } if (a.js) console.log('js', i + 1, '->', typeof d === 'object' ? JSON.stringify(d) : d);
    await bekle(Number(a.bekle || 120));
    let r; for (let n = 0; n < 40 && !(r = await g('Page.captureScreenshot', { format: 'jpeg', quality: +a.jpg || 86 })).result?.data; n++) await bekle(250); const yol = join(a.cikti, `${a.ad || a.yapi || 'sayfa'}_${i + 1}.jpg`);
    writeFileSync(yol, Buffer.from(r.result.data, 'base64')); console.log(yol);
  }
  if (a.yapi) console.log(await calistir('document.getElementById("b").textContent.split("\\n")[0]'));
  await g('Browser.close').catch(() => {});
} catch (h) { console.error('foto hatası', h); cik = 1; } finally { await bekle(400); if (ch.exitCode === null) ch.kill(); await bekle(300); try { if (!a.klasor) rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} birak(); process.exit(cik); }
