import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { db, usersTable, type User } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireUser } from "../lib/auth";

const router: IRouter = Router();

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  avatarDataUrl: z.string().max(500_000).nullable().optional(),
  preferences: z.record(z.string(), z.unknown()).optional(),
});

router.patch("/me", requireUser, async (req, res): Promise<void> => {
  const user = (req as typeof req & { user: User }).user;
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Geçersiz güncelleme." });
    return;
  }
  const patch: Partial<typeof usersTable.$inferInsert> = {};
  if (parsed.data.name !== undefined) patch.name = parsed.data.name;
  if (parsed.data.avatarDataUrl !== undefined) patch.avatarDataUrl = parsed.data.avatarDataUrl;
  if (parsed.data.preferences !== undefined) patch.preferences = parsed.data.preferences;
  await db.update(usersTable).set(patch).where(eq(usersTable.id, user.id));
  const [updated] = await db.select().from(usersTable).where(eq(usersTable.id, user.id)).limit(1);
  res.json({ user: {
    id: updated.id,
    email: updated.email,
    name: updated.name,
    avatarDataUrl: updated.avatarDataUrl,
    preferences: updated.preferences ?? {},
  }});
});

export default router;
