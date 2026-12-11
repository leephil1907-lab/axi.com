import { getDb } from "./queries/connection";
import { emailLog } from "@db/schema";
import { env } from "./lib/env";
import { sendTelegramAlert } from "./telegram-service";

/**
 * One transactional email sender for the whole platform.
 *
 * The provider is Resend (plain HTTPS, no extra dependency). Set
 * RESEND_API_KEY and EMAIL_FROM. When the key is missing every message is
 * recorded as "skipped" in the email log so an admin can see what was not
 * delivered. Nothing is faked: the log shows the true delivery result.
 */
type SendInput = {
  to: string;
  subject: string;
  html: string;
  template: string;
  userId?: number | null;
};

export type SendResult = { status: "sent" | "failed" | "skipped"; error?: string };

const BRAND = "#0b0f14";
const ACCENT = "#0ea5b7";

function wrap(title: string, body: string, cta?: { label: string; href: string }) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4f7fa;font-family:Inter,Arial,sans-serif;color:#0b0f14">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e3e8ef;border-radius:16px;overflow:hidden">
        <tr><td style="background:${BRAND};padding:20px 26px">
          <span style="font-size:20px;font-weight:800;letter-spacing:-.4px;color:#fff">axi</span>
          <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${ACCENT};margin-left:6px;vertical-align:middle"></span>
        </td></tr>
        <tr><td style="padding:26px">
          <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3">${title}</h1>
          <div style="font-size:14px;line-height:1.65;color:#3c4858">${body}</div>
          ${
            cta
              ? `<p style="margin:24px 0 4px"><a href="${cta.href}" style="display:inline-block;background:${BRAND};color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:600">${cta.label}</a></p>`
              : ""
          }
        </td></tr>
        <tr><td style="padding:16px 26px;border-top:1px solid #e3e8ef;font-size:11px;line-height:1.6;color:#7d8a99">
          This message was sent because of activity on your Axi account. CFDs are leveraged products and carry a high risk of loss.
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

export function appUrl(path = "") {
  const base = (process.env.APP_URL || "https://www.axi.com").replace(/\/+$/, "");
  return `${base}${path}`;
}

export async function sendEmail(input: SendInput): Promise<SendResult> {
  const key = env.resendApiKey;
  const from = env.emailFrom;
  let status: SendResult["status"] = "skipped";
  let error: string | undefined;
  let providerId: string | undefined;

  if (!key) {
    error = "RESEND_API_KEY is not set, so the message was not sent.";
    console.warn(`[email] skipped "${input.template}" to ${input.to}: ${error}`);
  } else {
    try {
      const res = await fetch(env.resendApiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
      if (res.ok) {
        status = "sent";
        providerId = payload.id;
      } else {
        status = "failed";
        error = payload.message || `Provider returned ${res.status}`;
      }
    } catch (e) {
      status = "failed";
      error = e instanceof Error ? e.message : "Network error";
    }
    if (status !== "sent") console.error(`[email] ${status} "${input.template}": ${error}`);
  }

  try {
    const db = getDb();
    await db.insert(emailLog).values({
      userId: input.userId ?? null,
      toEmail: input.to,
      template: input.template,
      subject: input.subject,
      status,
      providerId: providerId ?? null,
      error: error ?? null,
    });
  } catch (e) {
    console.error("[email] could not write the email log", e);
  }

  return { status, error };
}

export async function notifyAdmin(subject: string, body: string, template: string) {
  // Telegram is best-effort: it never blocks the request that triggered it.
  void sendTelegramAlert(subject, body).catch((e) => {
    console.error("[telegram] alert failed", e);
  });
  if (env.adminEmail) {
    await sendEmail({
      to: env.adminEmail,
      subject,
      html: wrap(subject, body),
      template: `admin:${template}`,
    });
  }
}

// ── Templates ────────────────────────────────────────────────────────────
export const templates = {
  welcome: (name: string) => ({
    subject: "Welcome to Axi — your account is open",
    html: wrap(
      `Welcome, ${name}`,
      `<p>Your Axi account has been created. You can log in now and complete identity verification.</p>
       <p>Trading and withdrawals stay locked until an Axi reviewer approves your KYC documents. Deposits also stay pending until an admin approves them.</p>`,
      { label: "Open your client area", href: appUrl("/account") },
    ),
  }),
  login: (name: string, when: string) => ({
    subject: "New sign-in to your Axi account",
    html: wrap(
      `New sign-in, ${name}`,
      `<p>A sign-in to your Axi account was recorded on <strong>${when}</strong>.</p>
       <p>If this was not you, reset your password immediately and contact support.</p>`,
      { label: "Review your account", href: appUrl("/account") },
    ),
  }),
  reset: (link: string) => ({
    subject: "Reset your Axi password",
    html: wrap(
      "Reset your password",
      `<p>Use the button below to choose a new password. The link expires in 60 minutes and works once.</p>
       <p style="font-size:12px;color:#7d8a99;word-break:break-all">${link}</p>`,
      { label: "Choose a new password", href: link },
    ),
  }),
  kycReceived: (name: string) => ({
    subject: "We received your verification documents",
    html: wrap(
      `Thanks, ${name}`,
      `<p>Your identity documents are with our review team. Verification usually completes within one business day.</p>
       <p>Your dashboard shows <strong>KYC pending</strong> until a reviewer approves it.</p>`,
      { label: "View status", href: appUrl("/account") },
    ),
  }),
  kycApproved: (name: string) => ({
    subject: "Your identity is verified",
    html: wrap(
      `You are verified, ${name}`,
      `<p>An Axi reviewer approved your documents. Your account now shows <strong>KYC verified</strong> and withdrawals are unlocked.</p>`,
      { label: "Go to your account", href: appUrl("/account") },
    ),
  }),
  kycRejected: (name: string, note: string) => ({
    subject: "Action needed on your verification",
    html: wrap(
      `We could not verify your documents, ${name}`,
      `<p>Reason from the reviewer:</p><p style="padding:12px;background:#f4f7fa;border-radius:8px">${note || "The documents were unclear or incomplete."}</p>
       <p>You can submit new documents from your account page.</p>`,
      { label: "Submit again", href: appUrl("/account") },
    ),
  }),
  depositRequested: (name: string, amount: string, method: string) => ({
    subject: `Deposit request received — $${amount}`,
    html: wrap(
      `Deposit received, ${name}`,
      `<p>We received your deposit request of <strong>$${amount}</strong> by <strong>${method}</strong>.</p>
       <p>An admin reviews every deposit. Your wallet is credited only after that approval, and we email you when it happens.</p>`,
      { label: "View your account", href: appUrl("/account") },
    ),
  }),
  depositApproved: (name: string, amount: string) => ({
    subject: `Deposit approved — $${amount} credited`,
    html: wrap(
      `Funds added, ${name}`,
      `<p>An admin approved your deposit. <strong>$${amount}</strong> is now in your trading wallet.</p>`,
      { label: "View balance", href: appUrl("/account") },
    ),
  }),
  depositRejected: (name: string, amount: string, note: string) => ({
    subject: `Deposit not approved — $${amount}`,
    html: wrap(
      `Deposit not approved, ${name}`,
      `<p>Your deposit request of <strong>$${amount}</strong> was not approved.</p><p style="padding:12px;background:#f4f7fa;border-radius:8px">${note || "No reason was given."}</p>`,
      { label: "Contact support", href: appUrl("/support") },
    ),
  }),
  withdrawalRequested: (name: string, amount: string) => ({
    subject: `Withdrawal request received — $${amount}`,
    html: wrap(
      `Withdrawal requested, ${name}`,
      `<p>We received your withdrawal request of <strong>$${amount}</strong>. An admin reviews it before any money leaves your wallet.</p>`,
      { label: "View your account", href: appUrl("/account") },
    ),
  }),
  withdrawalApproved: (name: string, amount: string) => ({
    subject: `Withdrawal approved — $${amount}`,
    html: wrap(
      `Withdrawal approved, ${name}`,
      `<p>An admin approved your withdrawal of <strong>$${amount}</strong>. It is on its way to your payment method.</p>`,
      { label: "View your account", href: appUrl("/account") },
    ),
  }),
  withdrawalRejected: (name: string, amount: string, note: string) => ({
    subject: `Withdrawal not approved — $${amount}`,
    html: wrap(
      `Withdrawal not approved, ${name}`,
      `<p>Your withdrawal request of <strong>$${amount}</strong> was not approved.</p><p style="padding:12px;background:#f4f7fa;border-radius:8px">${note || "No reason was given."}</p>`,
      { label: "Contact support", href: appUrl("/support") },
    ),
  }),
};
