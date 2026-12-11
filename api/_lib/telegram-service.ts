import { env } from "./lib/env";

/**
 * Optional Telegram admin alerts.
 *
 * Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID as secrets on the host. There is
 * no built-in token and no fallback chat: when either value is missing the
 * alert is written to the server log and skipped. A failed Telegram call never
 * breaks the client request that triggered it.
 */
const MAX_LENGTH = 3800;

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Removes HTML from an email body and keeps the readable text. */
function toPlainText(html: string) {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type TelegramResult = { status: "sent" | "skipped" | "failed"; error?: string };

export async function sendTelegramAlert(subject: string, htmlBody: string): Promise<TelegramResult> {
  const token = env.telegramBotToken;
  const chatId = env.telegramChatId;

  if (!token || !chatId) {
    console.info(`[telegram] skipped "${subject}": TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set.`);
    return { status: "skipped", error: "Telegram is not configured." };
  }

  const text = `<b>${escapeHtml(subject)}</b>\n\n${escapeHtml(toPlainText(htmlBody))}`.slice(0, MAX_LENGTH);
  const base = env.telegramApiUrl.replace(/\/+$/, "");

  try {
    const res = await fetch(`${base}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { description?: string };
      const error = payload.description || `Telegram returned ${res.status}`;
      // Never log the token or the full URL: both contain the bot token.
      console.error(`[telegram] failed "${subject}": ${error}`);
      return { status: "failed", error };
    }
    return { status: "sent" };
  } catch (e) {
    const error = e instanceof Error ? e.message : "Network error";
    console.error(`[telegram] failed "${subject}": ${error}`);
    return { status: "failed", error };
  }
}
