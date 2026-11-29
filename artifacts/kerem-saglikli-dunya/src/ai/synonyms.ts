// Türkçe sağlık/yaşam alanında eş anlamlı ve ilgili terim kümeleri.
// Model bu kümelerdeki bir kelimeyi görünce o kümenin "kanonik" temsilcisini
// de özellik olarak ekler — algıyı ve çağrışımı güçlendirir.

const groups: string[][] = [
  // Beslenme
  ['beslenme', 'diyet', 'yemek', 'öğün', 'gıda', 'besin', 'yiyecek'],
  ['kilo', 'zayıflamak', 'incelmek', 'kilovermek', 'form', 'fit'],
  ['şişman', 'obez', 'fazla kilolu', 'obezite'],
  ['sağlıklı', 'faydalı', 'iyi', 'güvenli'],
  ['zararlı', 'kötü', 'sakıncalı', 'tehlikeli'],

  // Hareket
  ['egzersiz', 'spor', 'hareket', 'antrenman', 'çalışma', 'kardio', 'kardiyo'],
  ['koşu', 'yürüyüş', 'jogging', 'tempolu yürüyüş'],
  ['kas', 'direnç', 'fitness', 'ağırlık'],

  // Uyku ve dinlenme
  ['uyku', 'uyumak', 'dinlenme', 'istirahat', 'yatmak'],
  ['uykusuzluk', 'insomnia', 'uyuyamama'],

  // Ruh sağlığı
  ['stres', 'gerginlik', 'baskı', 'kaygı', 'anksiyete', 'endişe', 'panik'],
  ['depresyon', 'çökkünlük', 'moralsizlik', 'kedersiz', 'üzgün', 'mutsuz'],
  ['motivasyon', 'istek', 'heves', 'iştah'],

  // Belirti
  ['ağrı', 'sızı', 'zonklama', 'sancı'],
  ['yorgun', 'bitkin', 'halsiz', 'enerjisiz', 'tükenmiş'],
  ['bulantı', 'mide bulantısı', 'kusma'],
  ['ateş', 'yüksek ateş', 'ısı'],
  ['öksürük', 'boğaz ağrısı', 'nezle', 'grip', 'soğuk algınlığı'],

  // Sistemler
  ['kalp', 'kardiyak', 'damar', 'tansiyon', 'hipertansiyon'],
  ['şeker', 'diyabet', 'insülin', 'kan şekeri'],
  ['kolesterol', 'lipid', 'ldl', 'hdl', 'trigliserit'],
  ['bağırsak', 'sindirim', 'mide', 'gastrit', 'reflü'],
  ['böbrek', 'idrar', 'üriner'],
  ['tiroid', 'guatr', 'hashimoto'],

  // Besin bileşenleri
  ['protein', 'amino asit', 'proteinli'],
  ['karbonhidrat', 'karb', 'nişasta', 'şekerli'],
  ['yağ', 'lipit', 'yağlı'],
  ['lif', 'posa', 'selüloz'],
  ['vitamin', 'mineral', 'mikrobesin', 'mikro besin'],

  // Meslekler
  ['doktor', 'hekim', 'uzman'],
  ['diyetisyen', 'beslenme uzmanı'],
  ['psikolog', 'terapist', 'psikiyatr'],
  ['fizyoterapist', 'fizyoterapi', 'fizik tedavi'],
  ['antrenör', 'koç', 'spor koçu', 'eğitmen'],

  // Yaşam
  ['alışkanlık', 'rutin', 'düzen'],
  ['sigara', 'tütün', 'nikotin', 'puro'],
  ['alkol', 'içki', 'bira', 'şarap', 'rakı'],
  ['su', 'hidrasyon', 'sıvı'],
];

/** Kelime -> küme kanonik etiketi eşlemesi (hızlı lookup için). */
const canonical = new Map<string, string>();
for (const group of groups) {
  const anchor = `~${group[0]}`;
  for (const term of group) {
    canonical.set(term.toLocaleLowerCase('tr'), anchor);
  }
}

/** Tek ve çok kelimeli terimleri bul; kanonik etiket listesi döndür. */
export function expandSynonyms(text: string): string[] {
  const lower = text.toLocaleLowerCase('tr');
  const hits: string[] = [];
  // Çok kelimeli terimleri önce dene (uzundan kısaya).
  for (const [term, anchor] of canonical) {
    if (term.includes(' ')) {
      if (lower.includes(term)) hits.push(anchor);
    }
  }
  // Sonra tek kelime; kelime sınırları için basit split.
  const words = lower.split(/[^\p{L}\p{N}]+/u);
  for (const word of words) {
    const anchor = canonical.get(word);
    if (anchor) hits.push(anchor);
  }
  return hits;
}
