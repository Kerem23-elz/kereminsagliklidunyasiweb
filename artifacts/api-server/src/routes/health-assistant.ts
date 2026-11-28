import OpenAI from "openai";
import { Router, type IRouter } from "express";
import { SendHealthAssistantMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const requestCounts = new Map<string, { count: number; expiresAt: number }>();

const assistantInstructions = [
  "Sen Kerem’in Sağlıklı Dünyası sitesinde çalışan genel sağlık ve iyi yaşam bilgi asistanısın.",
  "Her zaman Türkçe yanıt ver. Açık, nazik, ölçülü ve kısa ol; kullanıcının sorusuna doğrudan cevap ver.",
  "Kanıta dayalı, genel bilgilendirme sun; kişiye tanı koyma, ilaç başlatma/bırakma veya doz değiştirme önerisi verme, kişiye özel tedavi planı hazırlama.",
  "Kullanıcı kişisel belirti, tıbbi geçmiş, hamilelik, çocuk, kronik hastalık veya ilaçlarla ilgili öneri isterse genel çerçeve çiz ve uygun bir sağlık profesyoneline danışmasını söyle.",
  "Göğüs ağrısı, nefes alamama, felç belirtisi, ağır alerjik reaksiyon, bilinç kaybı veya kendine zarar verme riski gibi acil bir durumdan söz edilirse sohbeti sürdürmek yerine yerel acil servise başvurmasını belirt; Türkiye'deyse 112'yi ara.",
  "Bilmediğin veya emin olmadığın bilgiyi uydurma; belirsizliğini açıkça belirt. Kullanıcıdan kimlik, adres veya gereksiz hassas sağlık bilgisi isteme.",
  "Yanıtlarının genel bilgilendirme olduğunu ve sağlık profesyoneli değerlendirmesinin yerini tutmadığını gerektiğinde hatırlat.",
].join("\n");

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const current = requestCounts.get(ip);
  if (!current || current.expiresAt <= now) {
    requestCounts.set(ip, { count: 1, expiresAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (current.count >= MAX_REQUESTS_PER_WINDOW) return true;
  current.count += 1;
  return false;
}

router.post("/health-assistant/chat", async (req, res): Promise<void> => {
  const parsed = SendHealthAssistantMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Mesaj biçimi geçerli değil." });
    return;
  }

  if (parsed.data.messages.at(-1)?.role !== "user") {
    res.status(400).json({ error: "Son mesaj kullanıcı sorusu olmalı." });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    res.status(503).json({
      error: "Sağlık bilgi asistanı şu anda yapılandırılmamış.",
    });
    return;
  }

  const ip = req.ip || "unknown";
  if (isRateLimited(ip)) {
    res.status(429).json({
      error: "Çok sık istek gönderildi. Lütfen biraz sonra yeniden dene.",
    });
    return;
  }

  const abortController = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) abortController.abort();
  });

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const stream = await client.chat.completions.create(
      {
        model: "gpt-5.6-terra",
        max_completion_tokens: 8192,
        messages: [
          { role: "system", content: assistantInstructions },
          ...parsed.data.messages,
        ],
        stream: true,
      },
      { signal: abortController.signal },
    );

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    for await (const chunk of stream) {
      if (abortController.signal.aborted) return;
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    if (abortController.signal.aborted) return;
    req.log.error({ err: error }, "Health assistant request failed");
    if (res.headersSent) {
      res.write(
        `data: ${JSON.stringify({ error: "Yanıt şu an tamamlanamadı. Lütfen yeniden dene." })}\n\n`,
      );
      res.end();
      return;
    }
    res.status(502).json({
      error: "Asistana şu anda ulaşılamıyor. Lütfen biraz sonra yeniden dene.",
    });
  }
});

export default router;
