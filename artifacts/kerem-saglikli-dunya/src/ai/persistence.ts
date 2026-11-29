// Sohbet mesajlarını backend'e kaydetme + sayfa yenilenince geçmişi yükleme.
// Backend (api-server) bu verileri PostgreSQL'e yazar.

const SESSION_KEY = 'ksd:chat-session-id';

/** Tarayıcıda kalıcı anonim oturum kimliği. Cihaz başına tek. */
export function getSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const fresh = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, fresh);
    return fresh;
  } catch {
    // Özel sekme veya storage kapalıysa: geçici bir id dön.
    return 'ephemeral-' + Math.random().toString(36).slice(2, 10);
  }
}

export type LogPayload = {
  role: 'user' | 'assistant';
  content: string;
  intentTag?: string;
  confidence?: number;
  isFallback?: boolean;
  usedContext?: boolean;
  attachmentDataUrl?: string;
  attachmentType?: 'image' | 'file';
  attachmentName?: string;
};

/** Fire-and-forget: hata olsa da sohbet UI'ı etkilenmez. */
export function logMessage(payload: LogPayload): void {
  const body = { sessionId: getSessionId(), ...payload };
  void fetch('/api/chat/log', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => { /* Sessiz yut — kayıt başarısız olsa bile sohbet devam etsin. */ });
}

export type HistoryItem = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  intentTag: string | null;
  createdAt: string;
};

/** Sayfa açıldığında daha önceki konuşmayı geri yükler. */
export async function fetchHistory(): Promise<HistoryItem[]> {
  try {
    const response = await fetch(`/api/chat/history/${encodeURIComponent(getSessionId())}`, { credentials: 'include' });
    if (!response.ok) return [];
    const payload = await response.json() as { items?: HistoryItem[] };
    return payload.items ?? [];
  } catch {
    return [];
  }
}
