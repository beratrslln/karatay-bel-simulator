// Lokanta dokularının işçisi: resimleri arka planda çizer, oyuncu lokantaya yaklaşırken görüntü takılmaz.
import { KatCiz, SIRA } from './firin-resim.js';
self.onmessage = e => { const K = new KatCiz(e.data.boy, b => new OffscreenCanvas(b, b)); for (let i = 0; i < SIRA.length; i++) { const d = K.ciz(i); self.postMessage({ i, d }, [d.buffer]); } };
