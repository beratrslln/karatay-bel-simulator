// Cephe doku dizisinin katman numaraları ve ölçüleri. Doku işçisi, şehir işçisi ve gölgelendirici ortak kullanır.
// Her katman 12,8 m x 12,2 m'dir: 4 pencere aksı (3,2 m) x 4 kat (3,05 m). v yukarı doğru artar.
export const DG = 12.8, DY = 12.2, AKS = 3.2, KATY = 3.05;
const ADLAR = [
  // balkonlu cepheler çift tutulur: U uzak (balkon boyalı), Y yakın (balkon gerçek geometri, arkasında kapı ve pencere)
  'parapetU', 'parapetY', 'demirU', 'demirY', 'camU', 'camY', 'eskiU', 'eskiY',
  'bantli', 'seritli', 'kapali', 'yan', 'yanVurgu', 'sagir', 'sagirTugla',
  'ev', 'evEski', 'ofisCam', 'ofisBant', 'han',
  'dukkan1', 'dukkan2', 'giris',
  'sanayi', 'sanayiBeton', 'kamu', 'kamuTas', 'cami',
  // buradan sonrası duvar değil: gece pencere yanmaz
  'kiremit', 'kiremitEski', 'sap', 'membran', 'sac', 'sacPas', 'sera', 'kursun', 'tas', 'detay', 'kir'
];
export const KAT = Object.fromEntries(ADLAR.map((a, i) => [a, i])), KATMAN_ADI = ADLAR, KATMAN = ADLAR.length;
/** Balkonlu cephelerin aks düzeni: P pencere, p küçük pencere, B balkon */
export const AKSLAR = { parapet: 'PBBP', demir: 'PBpB', cam: 'PPBB', eski: 'BPPp' };
/** Ayrıntı atlasındaki parçalar: [u0, v0, u1, v1] (doku metresi) */
export const ATLAS = {
  kParapet: [0, 0, 12.8, 1.25], kDemir: [0, 1.25, 12.8, 2.5], kCam: [0, 2.5, 12.8, 3.75], kFerforje: [0, 3.75, 12.8, 5], kParapetDemir: [0, 5, 12.8, 6.25], kCamasir: [0, 6.25, 12.8, 7.5],
  tente: [0, 7.5, 12.8, 8.3],
  panel: [0, 8.5, 2, 10.5], depo: [2.1, 8.5, 4.1, 9.1], klima: [2.1, 9.2, 3, 9.8], canak: [3.1, 9.2, 4.1, 10.2], tugla: [4.2, 8.5, 5.7, 10.5], kapi: [5.8, 8.5, 6.8, 10.6],
  menfez: [6.9, 8.5, 7.9, 9.5], duz: [8, 8.5, 9, 9.5], beton: [9.1, 8.5, 10.1, 9.5], siva: [10.2, 8.5, 12.7, 10.5], velux: [0.1, 10.7, 1.3, 12.1], metal: [6.9, 9.6, 7.9, 10.6], mahya: [1.4, 10.8, 12.7, 11.2]
};
