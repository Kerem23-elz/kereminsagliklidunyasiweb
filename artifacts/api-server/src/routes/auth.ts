import { Router, type IRouter } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "node:crypto";
import {
  SESSION_COOKIE,
  createSession,
  destroySession,
  getUserFromRequest,
  setSessionCookie,
  clearSessionCookie,
  isAdminEmail,
} from "../lib/auth";
import { sendPasswordResetEmail } from "../lib/mailer";

const router: IRouter = Router();

const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(200),
  name: z.string().min(2).max(80).optional(),
  kvkkAccepted: z.literal(true, { errorMap: () => ({ message: "KVKK metnini onaylamanız zorunludur." }) }),
});

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    const kvkkError = parsed.error.issues.find(i => i.path.includes("kvkkAccepted"));
    res.status(400).json({ error: kvkkError?.message ?? "E-posta, isim veya şifre geçersiz." });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  try {
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length) {
      res.status(409).json({ error: "Bu e-posta zaten kayıtlı. Giriş yapabilirsin." });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const [user] = await db
      .insert(usersTable)
      .values({ email, name: parsed.data.name ?? null, passwordHash, authProvider: "email", kvkkAcceptedAt: new Date() })
      .returning();
    const sid = await createSession(user.id);
    setSessionCookie(res, sid);
    res.json({ user: publicUser(user) });
  } catch (error) {
    req.log.error({ err: error }, "register failed");
    res.status(500).json({ error: "Kayıt tamamlanamadı." });
  }
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "E-posta veya şifre geçersiz." });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    const user = rows[0];
    if (!user || !user.passwordHash) {
      res.status(401).json({ error: "E-posta ya da şifre hatalı." });
      return;
    }
    const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: "E-posta ya da şifre hatalı." });
      return;
    }
    const sid = await createSession(user.id);
    setSessionCookie(res, sid);
    res.json({ user: publicUser(user) });
  } catch (error) {
    req.log.error({ err: error }, "login failed");
    res.status(500).json({ error: "Giriş tamamlanamadı." });
  }
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  const sid = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (sid) await destroySession(sid);
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const user = await getUserFromRequest(req);
  if (!user) {
    res.json({ user: null });
    return;
  }
  res.json({ user: publicUser(user) });
});

/**
 * Google ile giriş — tarayıcı Google'dan aldığı ID token'ı buraya gönderir.
 * Token tokeninfo endpoint'inde doğrulanır. Yeni kullanıcıysa oluşturulur.
 * Not: Üretimde GOOGLE_CLIENT_ID env var set edilmeli.
 */
router.post("/auth/google", async (req, res): Promise<void> => {
  const idToken = String(req.body?.idToken || "");
  if (!idToken) {
    res.status(400).json({ error: "Google token eksik." });
    return;
  }
  const expectedAudience = process.env.GOOGLE_CLIENT_ID;
  if (!expectedAudience) {
    res.status(503).json({ error: "Google girişi henüz yapılandırılmamış. GOOGLE_CLIENT_ID env var eksik." });
    return;
  }
  try {
    const verifyResp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!verifyResp.ok) {
      res.status(401).json({ error: "Google token doğrulanamadı." });
      return;
    }
    const info = await verifyResp.json() as { aud?: string; email?: string; email_verified?: string; name?: string };
    if (info.aud !== expectedAudience) {
      res.status(401).json({ error: "Geçersiz Google istemcisi." });
      return;
    }
    if (info.email_verified !== "true" || !info.email) {
      res.status(401).json({ error: "Google hesabının e-postası doğrulanmamış." });
      return;
    }
    const email = info.email.toLowerCase();
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    let user = existing[0];
    if (!user) {
      [user] = await db
        .insert(usersTable)
        .values({ email, name: info.name ?? null, authProvider: "google" })
        .returning();
    }
    const sid = await createSession(user.id);
    setSessionCookie(res, sid);
    res.json({ user: publicUser(user) });
  } catch (error) {
    req.log.error({ err: error }, "google auth failed");
    res.status(500).json({ error: "Google girişi tamamlanamadı." });
  }
});

const forgotSchema = z.object({ email: z.email() });

router.post("/auth/forgot-password", async (req, res): Promise<void> => {
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Geçersiz e-posta." });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  // Kullanıcı var mı yok mu söyleme (güvenlik için her zaman aynı mesaj).
  res.json({ ok: true, message: "E-posta adresin kayıtlıysa sıfırlama linki gönderildi." });
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    const user = rows[0];
    if (!user || user.authProvider !== "email") return;
    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 saat
    await db.update(usersTable).set({ resetToken: token, resetTokenExpiry: expiry }).where(eq(usersTable.id, user.id));
    const origin = process.env.FRONTEND_URL || req.headers.origin || "https://kereminsagliklidunyasi.vercel.app";
    const resetUrl = `${origin}/sifre-sifirla?token=${token}`;
    await sendPasswordResetEmail(email, resetUrl);
  } catch (error) {
    req.log.error({ err: error }, "forgot-password failed");
  }
});

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(200),
});

router.post("/auth/reset-password", async (req, res): Promise<void> => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Geçersiz token veya şifre çok kısa (en az 8 karakter)." });
    return;
  }
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.resetToken, parsed.data.token)).limit(1);
    const user = rows[0];
    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      res.status(400).json({ error: "Link geçersiz veya süresi dolmuş. Lütfen yeniden şifre sıfırlama isteği gönder." });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await db.update(usersTable).set({ passwordHash, resetToken: null, resetTokenExpiry: null }).where(eq(usersTable.id, user.id));
    res.json({ ok: true, message: "Şifren başarıyla güncellendi. Şimdi giriş yapabilirsin." });
  } catch (error) {
    req.log.error({ err: error }, "reset-password failed");
    res.status(500).json({ error: "Şifre sıfırlanamadı." });
  }
});

function publicUser(user: { id: number; email: string; name: string | null; authProvider: string; avatarDataUrl: string | null; preferences: Record<string, unknown> | null }) {
  return {
    id: user.id, // "Sağlıklı Yaşam ID" olarak gösterilir
    email: user.email,
    name: user.name,
    authProvider: user.authProvider,
    avatarDataUrl: user.avatarDataUrl,
    preferences: user.preferences ?? {},
    isAdmin: isAdminEmail(user.email),
  };
}

export default router;
