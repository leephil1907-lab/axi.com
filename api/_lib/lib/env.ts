import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

function optional(name: string): string {
  return process.env[name] ?? "";
}

export const env = {
  // Required
  databaseUrl: required("DATABASE_URL"),

  // Optional - for local auth only (no Kimi OAuth)
  appId: optional("APP_ID"),
  appSecret: optional("APP_SECRET"),

  // Admin settings. Never invent a fallback address: an empty value must stay
  // empty, or mail would go to a stranger.
  adminEmail: optional("ADMIN_EMAIL"),
  ownerUnionId: optional("OWNER_UNION_ID"),

  // Notifications
  telegramBotToken: optional("TELEGRAM_BOT_TOKEN"),
  telegramChatId: optional("TELEGRAM_CHAT_ID"),
  // Override only for tests. Leave it unset to use the real Telegram API.
  telegramApiUrl: optional("TELEGRAM_API_URL") || "https://api.telegram.org",
  whatsappNumber: optional("WHATSAPP_NUMBER"),

  // Transactional email (Resend)
  resendApiKey: optional("RESEND_API_KEY"),
  // Override only for local tests. Leave it unset to use the real Resend API.
  resendApiUrl: optional("RESEND_API_URL") || "https://api.resend.com/emails",
  emailFrom: optional("EMAIL_FROM") || "Axi <no-reply@axi.com>",

  // Session signing. A missing secret is fatal: a default value would let
  // anyone mint a session for any account.
  localAuthSecret: optional("LOCAL_AUTH_SECRET"),

  // Runtime
  isProduction: process.env.NODE_ENV === "production",
};
