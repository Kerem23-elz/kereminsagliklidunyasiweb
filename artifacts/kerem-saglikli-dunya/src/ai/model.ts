// Sıfırdan Türkçe NLP asistanı — 3 katmanlı algı:
//   (1) Kelime tokenları (TF-IDF ağırlıklı, hafif kök bulma)
//   (2) Karakter n-gramları (3-4 harf; yazım hataları, çekim ekleri)
//   (3) Eş anlamlı kümeleri (sinonim genişletme; kavramsal yakınlık)
// + olumsuzlama algısı + güven marjı tabanlı "net değil" fallback.

import { intents, type Intent } from './intents';
import { expandSynonyms } from './synonyms';

const NGRAM_MIN = 3;
const NGRAM_MAX = 4;
const WORD_WEIGHT = 1.0;
const CHAR_WEIGHT = 0.6;
const SYN_WEIGHT = 1.3; // Kavramsal sinyal güçlü olsun.

function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeWords(text: string): string[] {
  return normalize(text).split(/\s+/).filter(Boolean).map(stem);
}

function stem(word: string): string {
  if (word.length <= 3) return word;
  const suffixes = [
    'lerinizdeki', 'larınızdaki', 'lerimizdeki', 'larımızdaki',
    'lerinizden', 'larınızdan', 'lerimizden', 'larımızdan',
    'leriniz', 'larınız', 'lerimiz', 'larımız',
    'maktayım', 'mektedir', 'maktadır', 'mektesin', 'maktasın',
    'lerinde', 'larında', 'lerine', 'larına', 'lerini', 'larını',
    'leriyle', 'larıyla', 'ebilir', 'abilir',
    'miyor', 'muyor', 'müyor', 'mıyor',
    'dığım', 'diğim', 'duğum', 'düğüm',
    'ların', 'lerin', 'ları', 'leri', 'lara', 'lere',
    'dan', 'den', 'tan', 'ten', 'nın', 'nin', 'nun', 'nün',
    'lar', 'ler', 'cık', 'cik', 'cuk', 'cük',
    'siz', 'suz', 'süz', 'sız',
    'sun', 'sın', 'sin', 'sün',
    'mek', 'mak', 'yor',
    'ım', 'im', 'um', 'üm', 'ın', 'in', 'un', 'ün',
    'ı', 'i', 'u', 'ü', 'a', 'e',
  ];
  for (const suffix of suffixes) {
    if (word.length > suffix.length + 2 && word.endsWith(suffix)) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

function charNgrams(text: string): string[] {
  const normalized = normalize(text);
  const ngrams: string[] = [];
  for (const word of normalized.split(/\s+/)) {
    if (!word) continue;
    const padded = `_${word}_`;
    for (let n = NGRAM_MIN; n <= NGRAM_MAX; n++) {
      if (padded.length < n) continue;
      for (let i = 0; i <= padded.length - n; i++) {
        ngrams.push(`§${padded.slice(i, i + n)}`);
      }
    }
  }
  return ngrams;
}

/** Olumsuzlama algısı: "değil", "yok", "me/ma" olumsuzluk ekleri. */
function detectNegation(text: string): boolean {
  const normalized = ' ' + normalize(text) + ' ';
  if (/ değil /.test(normalized)) return true;
  if (/ yok /.test(normalized) || / hayır /.test(normalized)) return true;
  // "istemiyorum", "yapmıyorum", "yemiyorum" gibi fiil olumsuzluğu
  if (/\b\w+m[ıiuü]yor\w*\b/.test(normalized)) return true;
  return false;
}

/** Hibrit özellik çıkarımı: kelimeler + n-gram + sinonimler, ayrı ağırlıkla. */
function featurize(text: string): Map<string, number> {
  const features = new Map<string, number>();
  for (const word of tokenizeWords(text)) {
    features.set(word, (features.get(word) ?? 0) + WORD_WEIGHT);
  }
  for (const ngram of charNgrams(text)) {
    features.set(ngram, (features.get(ngram) ?? 0) + CHAR_WEIGHT);
  }
  for (const syn of expandSynonyms(text)) {
    features.set(syn, (features.get(syn) ?? 0) + SYN_WEIGHT);
  }
  return features;
}

type TrainingExample = {
  intentIndex: number;
  vector: Map<string, number>;
  magnitude: number;
};

export type TrainedModel = {
  intents: Intent[];
  examples: TrainingExample[];
  vocabulary: Map<string, number>;
  /** Mutlak alt eşik: bunun altı net fallback. */
  threshold: number;
  /** Güven marjı: top-1 ile top-2 intent'in skor farkı bu kadar yoksa kararsız. */
  marginThreshold: number;
};

function buildVector(raw: Map<string, number>, idf: Map<string, number>): Map<string, number> {
  const vector = new Map<string, number>();
  for (const [term, count] of raw) {
    const idfValue = idf.get(term);
    if (idfValue === undefined) continue;
    vector.set(term, (1 + Math.log(count)) * idfValue);
  }
  return vector;
}

function magnitude(vector: Map<string, number>): number {
  let sum = 0;
  for (const value of vector.values()) sum += value * value;
  return Math.sqrt(sum);
}

function cosineSimilarity(a: Map<string, number>, aMag: number, b: Map<string, number>, bMag: number): number {
  if (aMag === 0 || bMag === 0) return 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [term, value] of small) {
    const other = large.get(term);
    if (other !== undefined) dot += value * other;
  }
  return dot / (aMag * bMag);
}

export function trainModel(): TrainedModel {
  const perExampleRaw: { raw: Map<string, number>; intentIndex: number }[] = [];
  intents.forEach((intent, intentIndex) => {
    for (const pattern of intent.patterns) {
      perExampleRaw.push({ raw: featurize(pattern), intentIndex });
    }
  });

  const documentCount = perExampleRaw.length;
  const docFreq = new Map<string, number>();
  for (const example of perExampleRaw) {
    for (const term of example.raw.keys()) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }
  const vocabulary = new Map<string, number>();
  for (const [term, df] of docFreq) {
    vocabulary.set(term, Math.log((1 + documentCount) / (1 + df)) + 1);
  }

  const examples: TrainingExample[] = perExampleRaw.map(({ raw, intentIndex }) => {
    const vector = buildVector(raw, vocabulary);
    return { intentIndex, vector, magnitude: magnitude(vector) };
  });

  return { intents, examples, vocabulary, threshold: 0.18, marginThreshold: 0.08 };
}

export type Prediction = {
  intent: Intent;
  confidence: number;
  response: string;
  isFallback: boolean;
  /** Top-2 intent çok yakınsa: kullanıcıya hangisini kastettiğini sorar. */
  disambiguation?: { tag: string; title: string }[];
  /** Bağlam kullanıldıysa: önceki intent'in devamı mı? */
  usedContext?: boolean;
  /** Bu soruyu yerel veri çözemedi, internetten (Wikipedia TR) bakılmalı. */
  shouldWebLookup?: boolean;
};

export type HistoryTurn = { role: 'user' | 'assistant'; content: string; intentTag?: string };

export type PersonalContext = {
  name?: string | null;
  preferences?: { yas?: string; hedefler?: string; alerjiler?: string; notlar?: string } | null;
};

/** Türkiye saatine göre selamlama parçası. */
export function timeAwareGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 11) return 'Günaydın';
  if (hour >= 11 && hour < 17) return 'İyi günler';
  if (hour >= 17 && hour < 22) return 'İyi akşamlar';
  return 'İyi geceler';
}

/** Yanıtın başına kişisel + saat farkındalığı ekler. */
export function personalizeResponse(
  response: string,
  intent: Intent,
  message: string,
  personal?: PersonalContext,
): string {
  // Selamlama tespit edildiyse: saate göre başla.
  if (intent.tag === 'selamlama') {
    const greet = timeAwareGreeting();
    const nameBit = personal?.name ? `, ${personal.name}` : '';
    return `${greet}${nameBit}! ${response.replace(/^(Merhaba[!]?\s*|Selam[!]?\s*)/, '')}`;
  }
  // Kullanıcının alerjilerinde geçen bir şey yanıtta geçiyorsa ek uyarı.
  const alerji = (personal?.preferences?.alerjiler ?? '').trim();
  if (alerji && alerji.length < 100) {
    const parts = alerji.split(/[,;\s]+/).filter(p => p.length > 2);
    const hit = parts.find(p => response.toLocaleLowerCase('tr').includes(p.toLocaleLowerCase('tr')));
    if (hit) {
      return `${response}\n\n⚠️ Not: Profilinde "${hit}" alerjisi/kısıtı var; yukarıdaki önerileri bu bilgiye göre uyarla.`;
    }
  }
  return response;
}

/**
 * Takip sorusu algısı: kısa, konu-dışı anahtar kelime yok, genellikle
 * önceki intent'e referans veren işaretler içerir (neden, nasıl, peki, bunun, onun, daha).
 */
function looksLikeFollowUp(message: string): boolean {
  const normalized = normalize(message);
  if (normalized.length > 60) return false;
  const words = normalized.split(/\s+/).filter(Boolean);
  if (words.length === 0) return false;
  if (words.length <= 6) {
    const cues = [
      'neden', 'niçin', 'niye', 'nasıl', 'peki', 'ya', 'daha', 'biraz',
      'bunu', 'bunun', 'bunlar', 'onun', 'onu', 'şunu', 'devam', 'örnek',
      'anlat', 'açıkla', 'detay', 'başka', 'yani', 'ama', 'tamam',
      'evet', 'olur', 'hayır', 'kim', 'kaç', 'ne kadar',
    ];
    if (cues.some(cue => normalized.includes(cue))) return true;
    if (words.length <= 3) return true; // çok kısa cevaplar genelde takip
  }
  return false;
}

/** Geçmiş yanıtı yeniden üretmemek için basit bir "tekrar etme" seçici. */
function pickResponseAvoiding(intent: Intent, lastAssistantText?: string): string {
  if (intent.responses.length === 1) return intent.responses[0];
  const choices = lastAssistantText
    ? intent.responses.filter(r => !lastAssistantText.includes(r.slice(0, 40)))
    : intent.responses;
  const pool = choices.length ? choices : intent.responses;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Intent tag -> kısa başlık eşlemesi (disambiguation için). */
const tagTitles: Record<string, string> = {
  beslenme_dengeli: 'Dengeli beslenme',
  beslenme_kahvalti: 'Kahvaltı',
  beslenme_atistirmalik: 'Atıştırmalık',
  beslenme_su: 'Su tüketimi',
  beslenme_protein: 'Protein',
  beslenme_seker: 'Şeker',
  cikolata: 'Çikolata',
  fast_food: 'Fast food',
  kirmizi_et: 'Kırmızı et',
  meyve_sebze: 'Meyve ve sebze',
  karbonhidrat: 'Karbonhidrat',
  sut_urunleri: 'Süt ürünleri',
  kahve: 'Kahve',
  intermittent_fasting: 'Aralıklı oruç',
  hareket_baslangic: 'Egzersize başlamak',
  hareket_gunluk: 'Günlük hareket',
  hareket_kilo: 'Kilo verme',
  uyku_kalitesi: 'Uyku kalitesi',
  uyku_sure: 'Uyku süresi',
  uyku_kafein: 'Kafein ve uyku',
  stres_yonetimi: 'Stres',
  motivasyon: 'Motivasyon',
  bagisiklik: 'Bağışıklık',
  yorgunluk: 'Yorgunluk',
  bas_agrisi: 'Baş ağrısı',
  sirt_bel_agrisi: 'Bel/sırt ağrısı',
  sigara_birakma: 'Sigara bırakma',
  alkol: 'Alkol',
  alkol_tuketimi: 'Alkol',
  vitamin: 'Vitamin',
  kronik_hastalik: 'Kronik hastalık',
  hamilelik: 'Hamilelik',
  cocuk_beslenme: 'Çocuk beslenmesi',
  yasli_saglik: 'Yaşlı sağlığı',
  sindirim_bagirsak: 'Sindirim',
  kadin_sagligi_regl: 'Regl / kadın sağlığı',
  ekran_suresi: 'Ekran süresi',
  diyetisyen_perspektif: 'Diyetisyen gözüyle',
  spor_kocu_perspektif: 'Spor koçu gözüyle',
  psikolog_perspektif: 'Psikolog gözüyle',
  fizyoterapi_perspektif: 'Fizyoterapist gözüyle',
  dahiliye_perspektif: 'Dahiliye hekimi gözüyle',
  kardiyoloji_perspektif: 'Kalp sağlığı (kardiyoloji)',
  dermatoloji_perspektif: 'Cilt sağlığı (dermatoloji)',
  goz_dis_sagligi: 'Göz ve diş sağlığı',
};

export function predict(model: TrainedModel, message: string, history: HistoryTurn[] = [], personal?: PersonalContext): Prediction {
  // Takip sorusu algılandıysa son user mesajının içeriğini şimdiki ile birleştir
  // (eski mesaj 0.4 ağırlıklı) ve önceki intent'i boost'la.
  const previousUser = [...history].reverse().find(h => h.role === 'user');
  const previousAssistant = [...history].reverse().find(h => h.role === 'assistant');
  const previousIntentTag = [...history].reverse().find(h => h.role === 'user' && h.intentTag)?.intentTag;
  const isFollowUp = looksLikeFollowUp(message) && Boolean(previousUser);

  const raw = featurize(message);
  if (isFollowUp && previousUser) {
    // Önceki kullanıcı mesajının özelliklerini düşük ağırlıkla ekle.
    for (const [term, count] of featurize(previousUser.content)) {
      raw.set(term, (raw.get(term) ?? 0) + count * 0.4);
    }
  }
  const vector = buildVector(raw, model.vocabulary);
  const mag = magnitude(vector);

  // Acil durum anahtar kelimeleri — önceliklidir.
  const urgentPatterns = [
    'intihar', 'kendime zarar', 'göğüs ağrı', 'nefes al', 'bayıl',
    'kalp kriz', 'felç', '112', 'anafilaks',
  ];
  const normalized = message.toLocaleLowerCase('tr');
  if (urgentPatterns.some(p => normalized.includes(p))) {
    const urgentIntent = model.intents.find(i => i.tag === 'acil_durum');
    if (urgentIntent) {
      return { intent: urgentIntent, confidence: 1, response: pickResponse(urgentIntent), isFallback: false };
    }
  }

  const topScores: { intentIndex: number; score: number }[] = [];
  for (const example of model.examples) {
    const score = cosineSimilarity(vector, mag, example.vector, example.magnitude);
    if (score <= 0) continue;
    topScores.push({ intentIndex: example.intentIndex, score });
  }
  topScores.sort((a, b) => b.score - a.score);
  const topN = topScores.slice(0, 5);

  // Intent başına ağırlıklı oylama + örnek sayısı normalizasyonu.
  const intentScores = new Map<number, number>();
  for (const { intentIndex, score } of topN) {
    intentScores.set(intentIndex, (intentScores.get(intentIndex) ?? 0) + score);
  }

  // Takip sorusuysa, önceki intent'i boost'la (devamlılık biasi).
  if (isFollowUp && previousIntentTag) {
    const prevIdx = model.intents.findIndex(i => i.tag === previousIntentTag);
    if (prevIdx >= 0) {
      const existing = intentScores.get(prevIdx) ?? 0;
      intentScores.set(prevIdx, existing + 0.3);
    }
  }

  const ranked = [...intentScores.entries()].sort((a, b) => b[1] - a[1]);
  const topSimilarity = topN[0]?.score ?? 0;

  // Zayıf güven (eşik altı veya orta zayıf): web'den bakmaya işaret ver.
  // intent sayısı arttıkça n-gram parazitleri çoğaldığı için bu eşik yüksek tutuluyor.
  const WEAK_CONFIDENCE = 0.5;
  if (!ranked.length || topSimilarity < WEAK_CONFIDENCE) {
    const unknown = model.intents.find(i => i.tag === 'bilinmiyor');
    if (unknown) {
      return {
        intent: unknown,
        confidence: topSimilarity,
        response: pickResponse(unknown),
        isFallback: true,
        shouldWebLookup: message.trim().length >= 3,
      };
    }
  }

  const [bestIndex, bestScore] = ranked[0];
  const second = ranked[1];
  const bestIntent = model.intents[bestIndex];

  // Güven marjı: top-1 ile top-2 çok yakınsa kullanıcıya hangisini sor.
  // Ama topSim çok düşükse (konuyla ilgisiz olabilir) disambiguation yerine fallback'e bırak.
  if (second && bestScore - second[1] < model.marginThreshold && topSimilarity >= 0.28 && topSimilarity < 0.45) {
    const options = ranked.slice(0, 3).map(([idx]) => {
      const tag = model.intents[idx].tag;
      return { tag, title: tagTitles[tag] ?? tag };
    });
    const list = options.map((o, i) => `${i + 1}. ${o.title}`).join('\n');
    return {
      intent: bestIntent,
      confidence: topSimilarity,
      response: `Birden fazla konu bu soruyla örtüşüyor. Hangisini kastettin?\n\n${list}\n\nBu seçeneklerden birini biraz daha açarak tekrar yazabilirsin.`,
      isFallback: false,
      disambiguation: options,
    };
  }

  // Olumsuzlama varsa cevaba ufak bir not ekle.
  let response = pickResponseAvoiding(bestIntent, previousAssistant?.content);
  if (detectNegation(message) && !bestIntent.tag.startsWith('acil')) {
    response = `Sorunda bir olumsuzluk sezdim — yanıtı o çerçevede okuman faydalı olur.\n\n${response}`;
  }

  // Takip sorusuysa ve aynı intent'te kalındıysa cevabın başına kısa bir "devam" tonu ekle.
  if (isFollowUp && previousIntentTag === bestIntent.tag) {
    response = `Konuyu biraz daha açayım:\n\n${response}`;
  }

  // Kişiselleştirme (isim, saat, alerji uyarısı).
  response = personalizeResponse(response, bestIntent, message, personal);

  return { intent: bestIntent, confidence: topSimilarity, response, isFallback: false, usedContext: isFollowUp };
}

function pickResponse(intent: Intent): string {
  return intent.responses[Math.floor(Math.random() * intent.responses.length)];
}

let cachedModel: TrainedModel | null = null;
export function getModel(): TrainedModel {
  if (!cachedModel) cachedModel = trainModel();
  return cachedModel;
}
