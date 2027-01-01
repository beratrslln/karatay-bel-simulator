// Oyunu yayınlar. Güncelleme: node araclar/yayinla.mjs "ne değişti" · yalnız depoya: --yalniz-gonder · Azure'u ilk kez kurmak: --kur · kariyer kaydının kalıcı deposunu kurmak (bir kez): --kayit · bu ayki ücretsiz hak: --kota (sınıra yaklaşınca oyunu durdurur) · yeniden açmak: --ac
import { spawnSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { mkdtempSync, readFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const KOK = fileURLToPath(new URL('..', import.meta.url)), DEPO = 'beratrslln/karatay-bel-simulator', IMAJ = 'ghcr.io/' + DEPO;
const GRUP = 'konya-simulasyon', ORTAM = 'konya-ortam', UYG = 'konya-simulasyon', BOLGE = 'austriaeast';   // öğrenci aboneliğinin izin verdiği bölgelerden
const GIRER = ['public', 'test', 'araclar', '.github', 'oda.mjs', 'stun.mjs', 'sunucu.mjs', 'kariyer.mjs', 'kariyer-depo.mjs', 'is-gorev.mjs', 'is-yer.json', 'kariyer-yer.bin', 'package.json', 'README.md', '.gitignore', 'Dockerfile', '.dockerignore'];
const YASAK = [
  ['anahtar', /AIza[\w-]{30}|gh[pousr]_\w{30}|github_pat_\w{20}|sk-[\w-]{30}|\bAKIA[A-Z0-9]{16}\b|AccountKey=\w|-----BEGIN [A-Z ]*PRIVATE/],
  ['parola', /\b(api[_-]?key|parola|password|passwd|secret|şifre)["']?\s*[:=]\s*["'][^"'\s]{6,}["']/i],
  ['bilgisayar yolu', /[a-z]:[\\/]+Users[\\/]+\w/i],
  ['e-posta', /[\w.%+-]+@(?!users\.noreply\.github\.com)[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}\b/i]
];
const dur = m => { console.error('DURDU: ' + m); process.exit(1); }, bekle = ms => new Promise(r => setTimeout(r, ms));
// giriş penceresi açılmaz: kayıtlı giriş yoksa komut hatayla döner
const ORTAMI = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
const git = (...a) => { const s = spawnSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: KOK, encoding: 'utf8', env: ORTAMI, maxBuffer: 1 << 26 }); if (s.status) dur(`git ${a[0]}: ${s.stderr || s.stdout}`); return s.stdout.trim(); };
const az = (komut, olabilir) => { const s = spawnSync('az ' + komut + ' -o tsv', { shell: true, encoding: 'utf8' }); if (s.status && !olabilir) dur(`az ${komut}\n${s.stderr}`); return s.status ? null : s.stdout.trim(); };

// Gönderilecek dosyaların birebir kopyası üstünde çalışır: o sırada klasörde süren iş sonucu etkilemez
async function kopyada(is) { const d = mkdtempSync(join(tmpdir(), 'konya-yayin-')); try { git('checkout-index', '-a', '-f', '--prefix=' + d.replaceAll('\\', '/') + '/'); return await is(d); } finally { rmSync(d, { recursive: true, force: true }); } }
const surumu = d => import(pathToFileURL(join(d, 'araclar/dosya-listesi.mjs'))).then(m => m.surum());
function tara(d) {
  const bulunan = [];
  for (const f of git('ls-files').split('\n')) {
    if (!GIRER.includes(f.split('/')[0])) { bulunan.push(f + ': listede olmayan dosya'); continue; }
    const b = readFileSync(join(d, f)), ikili = b.subarray(0, 8000).includes(0), m = b.toString(ikili ? 'latin1' : 'utf8');
    // hazır kitaplıklarda yazarın e-postası, ikili dosyada rastgele harf olur
    for (const [ad, k] of YASAK) if (k.test(m) && !(ad === 'e-posta' && (ikili || f.startsWith('public/vendor/')))) bulunan.push(f + ': ' + ad);
  }
  return bulunan;
}

// İmaj herkese açıksa parolasız okunur; Azure da aynı yoldan çeker
async function imajVar(etiket) {
  try {
    const j = await (await fetch(`https://ghcr.io/token?service=ghcr.io&scope=repository:${DEPO}:pull`)).json(); if (!j.token) return false;
    return (await fetch(`https://ghcr.io/v2/${DEPO}/manifests/${etiket}`, { method: 'HEAD', headers: { Authorization: 'Bearer ' + j.token, Accept: 'application/vnd.oci.image.index.v1+json, application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json' } })).ok;
  } catch { return false; }
}
async function imajBekle(etiket) {
  console.log('İmaj bekleniyor (en çok 12 dk)');
  for (const son = Date.now() + 720000; Date.now() < son; await bekle(15000)) if (await imajVar(etiket)) return;
  dur(`imaj görünmedi. Ya Actions hata verdi (https://github.com/${DEPO}/actions) ya da imaj paketi hâlâ gizli.`);
}
async function canliBak(surum) {
  const alan = az(`containerapp show -g ${GRUP} -n ${UYG} --query properties.configuration.ingress.fqdn`); let canli = null;
  for (const son = Date.now() + 300000; Date.now() < son; await bekle(5000)) {
    try { canli = (await (await fetch(`https://${alan}/dosyalar.js`, { cache: 'no-store' })).text()).match(/SURUM = '(\w+)'/)?.[1]; } catch { /* yeni kopya açılıyor */ }
    if (canli === surum) { console.log(`YAYINDA: https://${alan}  sürüm ${surum}`); return; }
  }
  dur(`canlı sürüm ${canli}, beklenen ${surum}: https://${alan}`);
}

// Ücretsiz hak ayda 180.000 vCPU-sn: çeyrek işlemciyle 200 saat. Çıkış hakkı 100 GB ve abonelikteki öbür uygulamayla ortaktır.
// Ölçüm en çok bir saat geriden gelir ve yukarı yuvarlanır (açık görülen her 5 dakika tam sayılır).
const SAAT_SINIR = 165, GB_SINIR = 50;
function kota() {
  const kimlik = az(`containerapp show -g ${GRUP} -n ${UYG} --query id`), b = new Date(), bas = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 1)).toISOString().slice(0, 19) + 'Z', son = b.toISOString().slice(0, 19) + 'Z';
  const olc = (ad, tur, ara) => (az(`monitor metrics list --resource ${kimlik} --metric ${ad} --aggregation ${tur} --interval ${ara} --start-time ${bas} --end-time ${son} --query "value[0].timeseries[0].data[].${tur.toLowerCase()}"`) || '').split(/\s+/).map(Number).filter(v => v > 0);
  const saat = olc('Replicas', 'Maximum', 'PT5M').reduce((t, v) => t + v, 0) / 12, gb = olc('TxBytes', 'Total', 'PT1H').reduce((t, v) => t + v, 0) / 1e9;
  console.log(`Bu ay: ${saat.toFixed(1)} / 200 saat açık, ${gb.toFixed(2)} / 100 GB çıkış`); if (saat < SAAT_SINIR && gb < GB_SINIR) return true;
  az(`rest --method post --url https://management.azure.com${kimlik}/stop?api-version=2024-03-01`); console.log('SINIRA YAKLAŞILDI: canlı oyun durduruldu. Ay başında: node araclar/yayinla.mjs --ac'); return false;
}

// Kariyer kaydı (kariyer-depo.mjs): depo hesabı, kap, kapsayıcının kimliği ve yalnız o kaba yazma izni. Parola ya da anahtar üretilmez, herkese açık erişim kapalıdır. Yeniden çalıştırmak zararsızdır.
const KAP = 'kariyer', KIMLIK = 'konya-kayit', depoAdresi = () => az(`containerapp show -g ${GRUP} -n ${UYG} --query "properties.template.containers[0].env[?name=='KARIYER_DEPO'].value | [0]"`);
async function kayitKur() {
  if (az('provider show -n Microsoft.Storage --query registrationState') !== 'Registered') dur('önce şu çalıştırılmalı: az provider register --namespace Microsoft.Storage --wait');
  const hesap = 'konyakayit' + createHash('sha256').update(az('account show --query id')).digest('hex').slice(0, 10);
  if (az(`storage account show -g ${GRUP} -n ${hesap} --query name`, true) === null) az(`storage account create -g ${GRUP} -n ${hesap} -l ${BOLGE} --sku Standard_LRS --kind StorageV2 --access-tier Hot --min-tls-version TLS1_2 --https-only true --allow-blob-public-access false --allow-shared-key-access false`);
  if (az(`storage container-rm show -g ${GRUP} --storage-account ${hesap} -n ${KAP} --query name`, true) === null) az(`storage container-rm create -g ${GRUP} --storage-account ${hesap} -n ${KAP}`);
  // kimlik ayrı kurulur: "express" ortamı kapsayıcının kendi (system-assigned) kimliğini desteklemez
  if (az(`identity show -g ${GRUP} -n ${KIMLIK} --query name`, true) === null) az(`identity create -g ${GRUP} -n ${KIMLIK} -l ${BOLGE}`);
  const kimlik = alan => az(`identity show -g ${GRUP} -n ${KIMLIK} --query ${alan}`), kim = kimlik('principalId'), kapsam = az(`storage account show -g ${GRUP} -n ${hesap} --query id`) + '/blobServices/default/containers/' + KAP;
  // yeni kimlik dizinde birkaç saniye sonra görünür
  for (let i = 0; az(`role assignment create --assignee-object-id ${kim} --assignee-principal-type ServicePrincipal --role "Storage Blob Data Contributor" --scope ${kapsam} --query id`, i < 5) === null; i++) await bekle(10000);
  az(`containerapp identity assign -g ${GRUP} -n ${UYG} --user-assigned ${kimlik('id')}`);
  az(`containerapp update -g ${GRUP} -n ${UYG} --set-env-vars KARIYER_KIMLIK=${kimlik('clientId')} KARIYER_DEPO=https://${hesap}.blob.core.windows.net/${KAP}/kariyer.db.gz --query name`); console.log('Kariyer kaydının deposu hazır: ' + hesap);
}

const arg = process.argv.slice(2), KUR = arg.includes('--kur'), YALNIZ = arg.includes('--yalniz-gonder'), ileti = arg.filter(a => !a.startsWith('--')).join(' ').trim();
if (arg.includes('--kota')) { kota(); process.exit(0); }
if (arg.includes('--kayit')) { await kayitKur(); process.exit(0); }
if (arg.includes('--ac')) { if (kota()) az(`rest --method post --url https://management.azure.com${az(`containerapp show -g ${GRUP} -n ${UYG} --query id`)}/start?api-version=2024-03-01`); process.exit(0); }
if (!KUR && !ileti) dur('ne değiştiğini yaz: node araclar/yayinla.mjs "ne değişti"');
if (git('branch', '--show-current') !== 'main') dur('dal main değil');
let surum;
if (KUR) {
  if (az('provider show -n Microsoft.App --query registrationState') !== 'Registered') dur('önce şu çalıştırılmalı: az provider register --namespace Microsoft.App --wait');
  if (git('status', '--porcelain')) console.log('Not: gönderilmemiş değişiklik var, son gönderilen sürüm kurulacak');
} else {
  git('add', '-A', '--', ...GIRER);
  const kotu = await kopyada(async d => { surum = await surumu(d); return tara(d); });
  if (kotu.length) dur('gönderilmedi, önce bunlara bak:\n' + kotu.join('\n'));
  if (git('diff', '--cached', '--name-only')) git('commit', '-m', ileti, '-m', 'Co-Authored-By: Claude Opus 5.6 <noreply@' + 'anthropic.com>'); else console.log('Yeni değişiklik yok');
  git('push', '-u', 'origin', 'main'); console.log('Gönderildi: ' + git('rev-parse', '--short', 'HEAD') + '  sürüm ' + surum);
  if (YALNIZ) process.exit(0);
}
const etiket = git('rev-parse', 'HEAD');
if (KUR) {
  surum = await kopyada(surumu); await imajBekle(etiket);
  if (az(`group show -n ${GRUP} --query name`, true) === null) az(`group create -n ${GRUP} -l ${BOLGE}`);
  if (az(`containerapp env show -g ${GRUP} -n ${ORTAM} --query name`, true) === null) az(`containerapp env create -g ${GRUP} -n ${ORTAM} -l ${BOLGE} --logs-destination none`);
  az(`containerapp create -g ${GRUP} -n ${UYG} --environment ${ORTAM} --image ${IMAJ}:${etiket} --ingress external --target-port 8080 --cpu 0.25 --memory 0.5Gi --min-replicas 0 --max-replicas 1 --env-vars YAYIN=deneme`); await kayitKur();
} else {
  if (az(`containerapp show -g ${GRUP} -n ${UYG} --query name`, true) === null) dur('depoya gönderildi ama Azure kurulu değil ya da az girişi kapalı. İlk kurulum: node araclar/yayinla.mjs --kur');
  if (!depoAdresi()) dur('depoya gönderildi ama canlıya geçilmedi: kariyer kaydının kalıcı yeri yok, profiller silinirdi. Bir kez: node araclar/yayinla.mjs --kayit');
  if (!kota()) dur('ücretsiz hak bitmek üzere, canlıya geçilmedi'); await imajBekle(etiket); az(`containerapp update -g ${GRUP} -n ${UYG} --image ${IMAJ}:${etiket}`);
}
await canliBak(surum);
