import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { sendEmail, appUrl } from "./email-service";
import { env } from "./lib/env";

/** Keeps client text as text inside the HTML notification. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const supportRouter = createRouter({
  sendMessage: publicQuery
    .input(
      z.object({
        name: z.string().min(2).max(120),
        email: z.string().email(),
        message: z.string().min(10).max(4000),
      }),
    )
    .mutation(async ({ input }) => {
      const to = process.env.SUPPORT_EMAIL || env.adminEmail;
      if (!to) {
        return { success: false, message: "No support inbox is configured. Set SUPPORT_EMAIL." };
      }

      const result = await sendEmail({
        to,
        subject: `Support request from ${input.name}`.slice(0, 200),
        template: "support_message",
        html: `<!doctype html><html><body style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">
          <p><strong>${escapeHtml(input.name)}</strong> &lt;${escapeHtml(input.email)}&gt; wrote:</p>
          <p style="padding:12px;background:#f4f7fa;border-radius:8px;white-space:pre-wrap">${escapeHtml(input.message)}</p>
          <p style="font-size:12px;color:#7d8a99">Reply directly to the client email above. Sent from ${appUrl("/support")}</p>
        </body></html>`,
      });

      if (result.status === "sent") {
        return { success: true, message: "Message sent. The team will reply to your email address." };
      }
      return {
        success: false,
        message:
          result.status === "skipped"
            ? "The support inbox is not connected yet. Email support@axi.com while we finish setup."
            : "The message could not be delivered. Email support@axi.com while we fix the mail service.",
      };
    }),
});
