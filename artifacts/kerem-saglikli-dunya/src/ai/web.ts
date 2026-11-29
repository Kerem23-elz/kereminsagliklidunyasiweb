// İnternet desteği: model çok emin değilse Wikipedia TR'den özet çeker.
// Kaynak gösterilir, cevap "genel bilgi" diye etiketlenir.
// MediaWiki REST API CORS destekler — tarayıcıdan doğrudan çağrılabilir.

const SEARCH_ENDPOINT = 'https://tr.wikipedia.org/w/api.php';
const SUMMARY_ENDPOINT = 'https://tr.wikipedia.org/api/rest_v1/page/summary/';

export type WebAnswer = {
  text: string;
  source: string;
  title: string;
};

/** Soruyu arama sorgusuna çevir: soru kelimelerini ve ekleri temizle. */
function toSearchQuery(raw: string): string {
  const stopWords = new Set([
    'nedir', 'ne', 'nasıl', 'niçin', 'niye', 'neden', 'kim', 'kimdir',
    'kaç', 'hangi', 'ne demek', 'mi', 'mı', 'mu', 'mü',
    'bir', 'bu', 'şu', 'o', 've', 'veya', 'ya', 'da', 'de',
    'için', 'ile', 'gibi', 'olan', 'olarak',
  ]);
  const words = raw
    .toLocaleLowerCase('tr')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(w => w && !stopWords.has(w));
  return words.join(' ').trim();
}

/** Sorudan bir Wikipedia maddesi bulup kısa özetini döner. */
export async function webLookup(query: string, signal?: AbortSignal): Promise<WebAnswer | null> {
  const cleaned = toSearchQuery(query);
  if (cleaned.length < 2) return null;

  try {
    // 1. Arama: en alakalı maddeyi bul.
    const searchUrl = `${SEARCH_ENDPOINT}?action=opensearch&format=json&limit=1&search=${encodeURIComponent(cleaned)}&origin=*`;
    const searchResponse = await fetch(searchUrl, { signal });
    if (!searchResponse.ok) return null;
    const searchData = await searchResponse.json() as [string, string[], string[], string[]];
    const title = searchData?.[1]?.[0];
    const link = searchData?.[3]?.[0];
    if (!title) return null;

    // 2. Özet: ilk paragrafı al.
    const summaryResponse = await fetch(`${SUMMARY_ENDPOINT}${encodeURIComponent(title)}`, { signal });
    if (!summaryResponse.ok) return null;
    const summary = await summaryResponse.json() as { extract?: string; content_urls?: { desktop?: { page?: string } } };
    const extract = summary.extract?.trim();
    if (!extract || extract.length < 20) return null;

    // Çok uzunsa kısalt.
    const text = extract.length > 600 ? extract.slice(0, 600).replace(/\s+\S*$/, '') + '…' : extract;
    const source = summary.content_urls?.desktop?.page ?? link ?? `https://tr.wikipedia.org/wiki/${encodeURIComponent(title)}`;
    return { text, source, title };
  } catch {
    return null;
  }
}
