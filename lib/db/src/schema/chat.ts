import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

/** Sohbet mesajları (kullanıcı ve asistan). Tarayıcıda çalışan AI'ın ürettiği
 *  her etkileşim buraya yazılır — analiz ve iyileştirme için. */
export const chatMessagesTable = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  // Giriş yapmış kullanıcının id'si. Anonim sohbetler için null.
  userId: integer("user_id"),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  // İsteğe bağlı: kullanıcının yüklediği görsel/dosya (base64 data URL).
  attachmentDataUrl: text("attachment_data_url"),
  attachmentType: text("attachment_type"), // 'image' | 'file'
  attachmentName: text("attachment_name"),
  intentTag: text("intent_tag"),
  confidence: real("confidence"),
  isFallback: integer("is_fallback").default(0).notNull(),
  usedContext: integer("used_context").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessagesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;
