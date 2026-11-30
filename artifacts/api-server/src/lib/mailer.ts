import nodemailer from "nodemailer";
import { logger } from "./logger";

/**
 * SMTP mailer. Yayına almak için şu env var'ları set et:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
 *
 * Gmail için: https://myaccount.google.com/apppasswords → App Password al →
 *   SMTP_HOST=smtp.gmail.com SMTP_PORT=465 SMTP_USER=senin@gmail.com SMTP_PASS=16karakterlikapppass SMTP_FROM="Kerem'in Sağlıklı Dünyası <senin@gmail.com>"
 */
export const CONTACT_RECIPIENTS = [
  "kereminsagliklidunyasi@gmail.com",
  "keremdemir.krmdmr@gmail.com",
];

function getTransporter(): nodemailer.Transporter | null {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass },
  });
}

export async function sendContactEmail(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const t = getTransporter();
  if (!t) {
    logger.warn({ payload }, "SMTP yapılandırılmamış — e-posta gönderilmedi (fakat DB'ye kayıt yapıldı)");
    return { sent: false, reason: "SMTP env var eksik" };
  }
  const from = process.env.SMTP_FROM || "Kerem'in Sağlıklı Dünyası <noreply@example.com>";
  try {
    await t.sendMail({
      from,
      to: CONTACT_RECIPIENTS.join(", "),
      replyTo: payload.email,
      subject: `[İletişim] ${payload.subject}`,
      text: `Ad: ${payload.name}\nE-posta: ${payload.email}\n\n${payload.message}`,
      html: `<p><strong>Ad:</strong> ${escape(payload.name)}<br/><strong>E-posta:</strong> ${escape(payload.email)}</p><p>${escape(payload.message).replace(/\n/g, "<br/>")}</p>`,
    });
    return { sent: true };
  } catch (error) {
    logger.error({ err: error }, "E-posta gönderilemedi");
    return { sent: false, reason: String(error) };
  }
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<{ sent: boolean }> {
  const t = getTransporter();
  if (!t) return { sent: false };
  const from = process.env.SMTP_FROM || "Kerem'in Sağlıklı Dünyası <noreply@example.com>";
  try {
    await t.sendMail({
      from,
      to,
      subject: "Şifre Sıfırlama — Kerem'in Sağlıklı Dünyası",
      text: `Şifreni sıfırlamak için aşağıdaki linke tıkla (1 saat geçerli):\n\n${resetUrl}\n\nBu isteği sen yapmadıysan bu e-postayı yoksay.`,
      html: `<p>Şifreni sıfırlamak için aşağıdaki butona tıkla (1 saat geçerli):</p><p><a href="${resetUrl}" style="background:#22c55e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">Şifremi Sıfırla</a></p><p style="color:#888;font-size:12px">Bu isteği sen yapmadıysan bu e-postayı yoksay.</p>`,
    });
    return { sent: true };
  } catch (error) {
    logger.error({ err: error }, "Şifre sıfırlama e-postası gönderilemedi");
    return { sent: false };
  }
}

function escape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
