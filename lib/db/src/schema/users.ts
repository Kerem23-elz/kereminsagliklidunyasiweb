import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// "Sağlıklı Yaşam ID" = kullanıcı tablosundaki serial id (kullanıcıya gösterilir).
export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  // bcrypt hash. Google ile giriş yapanlarda null olabilir.
  passwordHash: text("password_hash"),
  // 'email' | 'google'
  authProvider: text("auth_provider").default("email").notNull(),
  // Kişiselleştirme için opsiyonel: yaş aralığı, hedefler, alerjiler vs.
  preferences: jsonb("preferences").$type<Record<string, unknown>>(),
  avatarDataUrl: text("avatar_data_url"), // base64 avatar
  resetToken: text("reset_token"),
  resetTokenExpiry: timestamp("reset_token_expiry", { withTimezone: true }),
  kvkkAcceptedAt: timestamp("kvkk_accepted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type User = typeof usersTable.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Oturum tokenları (cookie'de tutulan opak id). Kullanıcı başına çok oturum olabilir.
export const sessionsTable = pgTable("sessions", {
  id: text("id").primaryKey(), // crypto.randomUUID()
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export type Session = typeof sessionsTable.$inferSelect;

// İletişim formu: siteden gelen gerçek mesajlar (admin paneli bunları gösterir).
export const contactSubmissionsTable = pgTable("contact_submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  // 'pending' | 'sent' | 'failed'
  emailStatus: text("email_status").default("pending").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertContactSchema = createInsertSchema(contactSubmissionsTable).omit({
  id: true,
  createdAt: true,
  emailStatus: true,
});
export type ContactSubmission = typeof contactSubmissionsTable.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
