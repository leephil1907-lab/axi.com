import { desc } from "drizzle-orm";
import { getDb } from "../api/_lib/queries/connection";
import { emailLog } from "@db/schema";
import { sendEmail, templates } from "../api/_lib/email-service";
import { env } from "../api/_lib/lib/env";

/**
 * Sends one real welcome email and prints the stored email_log row.
 *
 *   npx tsx scripts/send-welcome.ts you@example.com
 *
 * It uses the same sender as the site, so the printed row is the true result:
 * "sent" with a Resend provider id, or "failed" with the provider message.
 */
async function main() {
  const to = process.argv[2];
  if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
    console.error("Usage: npx tsx scripts/send-welcome.ts you@example.com");
    process.exit(2);
  }
  if (!env.resendApiKey) {
    console.error("RESEND_API_KEY is not set. Save it as a project secret first.");
    process.exit(3);
  }

  const mail = templates.welcome("Haryas");
  const result = await sendEmail({ to, subject: mail.subject, html: mail.html, template: "welcome" });
  console.log(`send result: ${result.status}${result.error ? ` — ${result.error}` : ""}`);

  const db = getDb();
  const rows = await db.select().from(emailLog).orderBy(desc(emailLog.id)).limit(1);
  console.log("latest email_log row:");
  console.log(JSON.stringify(rows[0], null, 2));
  process.exit(result.status === "sent" ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
