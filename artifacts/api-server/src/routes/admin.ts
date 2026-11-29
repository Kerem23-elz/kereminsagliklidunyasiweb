import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { z } from "zod/v4";
import { db, usersTable, chatMessagesTable, contactSubmissionsTable } from "@workspace/db";
import { desc, sql } from "drizzle-orm";
import {
  getUserFromRequest,
  isAdminEmail,
  ADMIN_PANEL_PASSWORD,
  createSession,
  setSessionCookie,
  clearSessionCookie,
  SESSION_COOKIE,
  destroySession,
} from "../lib/auth";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

/**
 * Admin paneline giriş: ya bu iki e-postadan birinin kayıtlı hesabı + şifresi,
 * ya da herhangi bir Google oturumlu kullanıcı bu iki e-postaya sahipse.
 * HER DURUMDA ek admin paneli şifresi (ADMIN_PANEL_PASSWORD) girilmelidir.
 */
router.post("/admin/login", async (req, res): Promise<void> => {
  const schema = z.object({
    email: z.email(),
    panelPassword: z.string().min(1),
    accountPassword: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Geçersiz form." });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  if (!isAdminEmail(email)) {
    res.status(403).json({ error: "Bu e-posta admin paneli için yetkili değil." });
    return;
  }
  if (parsed.data.panelPassword !== ADMIN_PANEL_PASSWORD) {
    res.status(401).json({ error: "Admin panel şifresi yanlış." });
    return;
  }
  // Hesap var mı?
  const rows = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  let user = rows[0];
  if (!user) {
    res.status(401).json({ error: "Önce bu e-postayla bir hesap oluşturman veya Google ile girmen gerekir." });
    return;
  }
  // E-posta tabanlı hesap: şifresini de doğrula.
  if (user.authProvider === "email") {
    if (!parsed.data.accountPassword || !user.passwordHash) {
      res.status(401).json({ error: "Hesap şifresi gerekli." });
      return;
    }
    const ok = await bcrypt.compare(parsed.data.accountPassword, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: "Hesap şifresi hatalı." });
      return;
    }
  }
  // Google tabanlı: bu uçta ek şifre istemiyoruz; Google ile ayrıca /auth/google üzerinden giriş yapılmalı.
  const sid = await createSession(user.id);
  setSessionCookie(res, sid);
  res.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, isAdmin: true } });
});

router.post("/admin/logout", async (req, res): Promise<void> => {
  const sid = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (sid) await destroySession(sid);
  clearSessionCookie(res);
  res.json({ ok: true });
});

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = await getUserFromRequest(req);
  if (!user || !isAdminEmail(user.email)) {
    res.status(401).json({ error: "Yetkiniz yok." });
    return;
  }
  next();
}

router.get("/admin/overview", requireAdmin, async (_req, res): Promise<void> => {
  const [[u], [m], [c]] = await Promise.all([
    db.select({ count: sql<number>`cast(count(*) as int)` }).from(usersTable),
    db.select({ count: sql<number>`cast(count(*) as int)` }).from(chatMessagesTable),
    db.select({ count: sql<number>`cast(count(*) as int)` }).from(contactSubmissionsTable),
  ]);
  const topIntents = await db
    .select({
      tag: chatMessagesTable.intentTag,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(chatMessagesTable)
    .groupBy(chatMessagesTable.intentTag)
    .orderBy(sql`count(*) desc`)
    .limit(15);
  res.json({
    users: u?.count ?? 0,
    messages: m?.count ?? 0,
    contactSubmissions: c?.count ?? 0,
    topIntents,
  });
});

router.get("/admin/contact-submissions", requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(contactSubmissionsTable)
    .orderBy(desc(contactSubmissionsTable.createdAt))
    .limit(200);
  res.json({ items: rows });
});

router.get("/admin/users", requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db
    .select({ id: usersTable.id, email: usersTable.email, name: usersTable.name, authProvider: usersTable.authProvider, createdAt: usersTable.createdAt })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt))
    .limit(500);
  res.json({ items: rows });
});

router.get("/admin/recent-messages", requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(200);
  res.json({ items: rows });
});

export default router;
