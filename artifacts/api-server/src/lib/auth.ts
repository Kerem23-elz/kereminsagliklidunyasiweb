import type { Request, Response, NextFunction } from "express";
import { db, sessionsTable, usersTable, type User } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { randomUUID } from "crypto";

export const SESSION_COOKIE = "ksd_sess";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 gün

// Admin erişimi: bu iki e-posta Google veya e-posta ile girince admin sayılır.
export const ADMIN_EMAILS = new Set([
  "kereminsagliklidunyasi@gmail.com".toLowerCase(),
  "keremdemir.krmdmr@gmail.com".toLowerCase(),
]);
// Admin paneli için ek şifre. Kullanıcıya ait admin hesabı olsa bile ek doğrulama.
export const ADMIN_PANEL_PASSWORD = process.env.ADMIN_PANEL_PASSWORD || "admin2323";

export async function createSession(userId: number): Promise<string> {
  const id = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessionsTable).values({ id, userId, expiresAt });
  return id;
}

export async function getUserFromRequest(req: Request): Promise<User | null> {
  const sid = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!sid) return null;
  const now = new Date();
  const rows = await db
    .select({ user: usersTable })
    .from(sessionsTable)
    .innerJoin(usersTable, eq(usersTable.id, sessionsTable.userId))
    .where(and(eq(sessionsTable.id, sid), gt(sessionsTable.expiresAt, now)))
    .limit(1);
  return rows[0]?.user ?? null;
}

export async function destroySession(sid: string): Promise<void> {
  await db.delete(sessionsTable).where(eq(sessionsTable.id, sid));
}

export function setSessionCookie(res: Response, sid: string): void {
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export async function requireUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const user = await getUserFromRequest(req);
  if (!user) {
    res.status(401).json({ error: "Giriş yapmalısınız." });
    return;
  }
  (req as Request & { user?: User }).user = user;
  next();
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.has(email.toLowerCase());
}
