import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { db, chatMessagesTable } from "@workspace/db";
import { desc, eq, and } from "drizzle-orm";
import { getUserFromRequest } from "../lib/auth";

const router: IRouter = Router();

const logBodySchema = z.object({
  sessionId: z.string().min(8).max(128),
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
  intentTag: z.string().max(80).nullable().optional(),
  confidence: z.number().min(0).max(1).nullable().optional(),
  isFallback: z.boolean().optional(),
  usedContext: z.boolean().optional(),
  attachmentDataUrl: z.string().max(5_000_000).nullable().optional(),
  attachmentType: z.enum(["image", "file"]).nullable().optional(),
  attachmentName: z.string().max(200).nullable().optional(),
});

router.post("/chat/log", async (req, res): Promise<void> => {
  const parsed = logBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Geçersiz mesaj biçimi." });
    return;
  }
  try {
    const user = await getUserFromRequest(req);
    const { isFallback, usedContext, ...rest } = parsed.data;
    await db.insert(chatMessagesTable).values({
      ...rest,
      userId: user?.id ?? null,
      intentTag: rest.intentTag ?? null,
      confidence: rest.confidence ?? null,
      attachmentDataUrl: rest.attachmentDataUrl ?? null,
      attachmentType: rest.attachmentType ?? null,
      attachmentName: rest.attachmentName ?? null,
      isFallback: isFallback ? 1 : 0,
      usedContext: usedContext ? 1 : 0,
    });
    res.status(204).end();
  } catch (error) {
    req.log.error({ err: error }, "Chat log insert failed");
    res.status(500).json({ error: "Kaydedilemedi." });
  }
});

/** Giriş yapmış kullanıcının TÜM cihazlardaki geçmişi, yoksa sadece bu session'ınki. */
router.get("/chat/history/:sessionId", async (req, res): Promise<void> => {
  const sessionId = String(req.params.sessionId || "");
  if (sessionId.length < 8 || sessionId.length > 128) {
    res.status(400).json({ error: "Geçersiz oturum." });
    return;
  }
  try {
    const user = await getUserFromRequest(req);
    const condition = user
      ? eq(chatMessagesTable.userId, user.id)
      : and(eq(chatMessagesTable.sessionId, sessionId));
    const rows = await db
      .select()
      .from(chatMessagesTable)
      .where(condition)
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(200);
    res.json({ items: rows.reverse() });
  } catch (error) {
    req.log.error({ err: error }, "Chat history query failed");
    res.status(500).json({ error: "Geçmiş okunamadı." });
  }
});

/** Tüm geçmişi sil (giriş yapmış kullanıcı için tüm cihazlarda, yoksa sadece bu session). */
router.delete("/chat/history/:sessionId", async (req, res): Promise<void> => {
  const sessionId = String(req.params.sessionId || "");
  if (sessionId.length < 8) {
    res.status(400).json({ error: "Geçersiz oturum." });
    return;
  }
  const user = await getUserFromRequest(req);
  const condition = user
    ? eq(chatMessagesTable.userId, user.id)
    : eq(chatMessagesTable.sessionId, sessionId);
  await db.delete(chatMessagesTable).where(condition);
  res.status(204).end();
});

export default router;
