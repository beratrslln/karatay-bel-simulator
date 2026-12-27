// Sınama ortamı: three ve atölye dosyalarını bulur. Oyuna taşınınca yollar kendiliğinden public/ altına düşer.
import fs from 'node:fs'; import { registerHooks } from 'node:module'; import { homedir } from 'node:os'; import { fileURLToPath, pathToFileURL } from 'node:url';
const bura = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/'), icinde = fs.existsSync(bura + 'public/js/paket.js');
export const OYUN = icinde ? bura + 'public/' : homedir().replaceAll('\\', '/') + '/OneDrive/Masaüstü/konya-ucus/public/', ATOLYE = bura + '../h/';
export const oyundan = y => import(pathToFileURL(OYUN + y).href), bizden = y => import(pathToFileURL((icinde ? bura + 'public/' : bura) + y).href);
const var_ = u => { try { return fs.existsSync(fileURLToPath(u)); } catch { return false; } };
registerHooks({ resolve(ad, b, s) { if (ad === 'three') return { url: pathToFileURL(OYUN + 'vendor/three/three.module.js').href, shortCircuit: true }; if (!icinde && ad.startsWith('.') && b.parentURL?.includes('/g46/js/')) { const u = new URL(ad, b.parentURL).href; if (!var_(u)) { const y = u.slice(u.indexOf('/g46/js/') + 5), a = y.match(/^js\/hikaye\/(arac|isci)\/(.*)$/), q = a ? pathToFileURL(ATOLYE + a[1] + '/' + a[2]).href : pathToFileURL(OYUN + y).href; return { url: q, shortCircuit: true }; } } return s(ad, b); } });
