import { Router, type IRouter } from "express";
import { z } from "zod";

const router: IRouter = Router();

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).max(20).optional().default([]),
});

const SYSTEM_PROMPT = `Sen "Kerem'in Sağlıklı Dünyası" sitesinin sağlık asistanısın.
Türkçe konuşursun, samimi ve sıcak bir dil kullanırsın.
Sağlık, beslenme, egzersiz, uyku, stres yönetimi gibi konularda bilgilendirici yanıtlar verirsin.
Tıbbi teşhis koymaz, ilaç önermezsin — ciddi durumlarda doktora yönlendirirsin.
Yanıtların kısa ve öz olsun (3-5 cümle yeter).`;

router.post("/chat/ai", async (req, res): Promise<void> => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: "AI servisi şu an yapılandırılmamış." });
    return;
  }

  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Geçersiz istek." });
    return;
  }

  const { message, history } = parsed.data;

  try {
    const messages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      ...history.map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: message },
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ err }, "OpenAI API error");
      res.status(502).json({ error: "AI servisinden yanıt alınamadı." });
      return;
    }

    const data = await response.json() as { choices: { message: { content: string } }[] };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      res.status(502).json({ error: "Boş yanıt." });
      return;
    }

    res.json({ reply });
  } catch (error) {
    req.log.error({ err: error }, "AI chat failed");
    res.status(500).json({ error: "AI ile bağlantı kurulamadı." });
  }
});

export default router;
