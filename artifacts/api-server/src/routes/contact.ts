import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { db, contactSubmissionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sendContactEmail } from "../lib/mailer";

const router: IRouter = Router();

const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.email(),
  subject: z.string().min(2).max(140),
  message: z.string().min(5).max(5000),
  // Basit honeypot: bot doldurursa reddet.
  website: z.string().max(0).optional().default(""),
});

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Lütfen tüm alanları doğru doldur." });
    return;
  }
  if (parsed.data.website) {
    // honeypot doldurulmuş → sessizce başarılı dön.
    res.json({ ok: true });
    return;
  }
  try {
    const [record] = await db
      .insert(contactSubmissionsTable)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
      })
      .returning();
    const result = await sendContactEmail(parsed.data);
    await db
      .update(contactSubmissionsTable)
      .set({ emailStatus: result.sent ? "sent" : "failed" })
      .where(eq(contactSubmissionsTable.id, record.id));
    res.json({
      ok: true,
      emailed: result.sent,
      note: result.sent
        ? "Mesajın alındı ve e-posta ile iletildi."
        : "Mesajın kaydedildi; e-posta gönderimi henüz yapılandırılmamış ama sahipler panelden görecek.",
    });
  } catch (error) {
    req.log.error({ err: error }, "contact submission failed");
    res.status(500).json({ error: "Mesaj gönderilemedi." });
  }
});

export default router;
