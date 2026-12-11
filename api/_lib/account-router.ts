import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { kycSubmissions, transactions } from "@db/schema";
import { ensureAccount, money } from "./account-service";
import { sendEmail, templates, notifyAdmin } from "./email-service";

const amountInput = z.union([z.string(), z.number()]).refine(
  (value) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0;
  },
  { message: "Enter an amount greater than zero." },
);

async function latestKyc(userId: number) {
  const db = getDb();
  const rows = await db
    .select()
    .from(kycSubmissions)
    .where(eq(kycSubmissions.userId, userId))
    .orderBy(desc(kycSubmissions.submittedAt))
    .limit(1);
  return rows[0] ?? null;
}

function activityFrom(rows: (typeof transactions.$inferSelect)[]) {
  return rows.map((row) => ({
    id: String(row.id),
    label:
      row.type === "deposit"
        ? "Deposit"
        : row.type === "withdrawal"
          ? "Withdrawal"
          : row.type.replace("_", " "),
    detail: `${row.paymentMethod ?? "Bank transfer"} · ${row.status}`,
    amount: row.type === "withdrawal" ? -money(row.amount) : money(row.amount),
    date: new Date(row.createdAt).toISOString(),
    kind: row.type === "deposit" ? ("deposit" as const) : ("withdrawal" as const),
  }));
}

export const accountRouter = createRouter({
  summary: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const user = ctx.localUser!;
    const account = await ensureAccount(user.id);
    const kyc = await latestKyc(user.id);
    const rows = await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, user.id))
      .orderBy(desc(transactions.createdAt))
      .limit(40);

    const balance = money(account.balance);
    return {
      user: { name: user.name ?? "", email: user.email, role: user.role },
      accountNumber: account.accountNumber,
      balance,
      openPnl: 0,
      equity: balance,
      kyc: kyc
        ? {
            status: kyc.status,
            submittedAt: new Date(kyc.submittedAt).toISOString(),
            reviewedAt: kyc.reviewedAt ? new Date(kyc.reviewedAt).toISOString() : null,
            reviewNote: kyc.reviewNote,
            fullName: kyc.fullName,
          }
        : null,
      transactions: rows.map((row) => ({
        id: row.id,
        type: row.type,
        amount: money(row.amount),
        currency: row.currency,
        status: row.status,
        method: row.paymentMethod,
        reference: row.reference,
        createdAt: new Date(row.createdAt).toISOString(),
        completedAt: row.completedAt ? new Date(row.completedAt).toISOString() : null,
      })),
      activity: activityFrom(rows),
      copied: [] as string[],
    };
  }),

  submitKyc: authedQuery
    .input(
      z.object({
        fullName: z.string().min(3).max(255),
        dateOfBirth: z.string().min(8).max(20),
        country: z.string().min(2).max(100),
        address: z.string().min(8).max(500),
        idType: z.enum(["passport", "national_id", "drivers_license"]),
        idNumber: z.string().min(4).max(120),
        document: z.string().max(8_000_000).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const user = ctx.localUser!;
      const current = await latestKyc(user.id);
      if (current?.status === "pending") {
        throw new TRPCError({ code: "CONFLICT", message: "Your documents are already under review." });
      }
      if (current?.status === "approved") {
        throw new TRPCError({ code: "CONFLICT", message: "Your identity is already verified." });
      }

      await db.insert(kycSubmissions).values({
        userId: user.id,
        fullName: input.fullName,
        dateOfBirth: input.dateOfBirth,
        country: input.country,
        address: input.address,
        idType: input.idType,
        idNumber: input.idNumber,
        document: input.document ?? null,
        status: "pending",
      });

      const mail = templates.kycReceived(user.name || "trader");
      await sendEmail({
        to: user.email,
        subject: mail.subject,
        html: mail.html,
        template: "kyc_received",
        userId: user.id,
      });
      await notifyAdmin(
        "KYC submitted — review needed",
        `<p><strong>${input.fullName}</strong> (${user.email}) submitted identity documents.</p><p>Review them in the admin panel.</p>`,
        "kyc_submitted",
      );

      return { success: true, status: "pending" as const, message: "Documents submitted. An admin must approve them." };
    }),

  requestDeposit: authedQuery
    .input(
      z.object({
        amount: amountInput,
        method: z.string().min(2).max(100),
        reference: z.string().max(255).optional(),
        note: z.string().max(500).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const user = ctx.localUser!;
      const account = await ensureAccount(user.id);
      const amount = Number(input.amount).toFixed(2);

      await db.insert(transactions).values({
        userId: user.id,
        accountId: account.id,
        type: "deposit",
        amount,
        currency: account.currency,
        status: "pending",
        paymentMethod: input.method,
        reference: input.reference || null,
        metadata: { note: input.note ?? null, source: "client_request" },
      });

      const mail = templates.depositRequested(user.name || "trader", amount, input.method);
      await sendEmail({
        to: user.email,
        subject: mail.subject,
        html: mail.html,
        template: "deposit_requested",
        userId: user.id,
      });
      await notifyAdmin(
        `Deposit request — $${amount}`,
        `<p>${user.name || user.email} (${user.email}) requested a deposit of <strong>$${amount}</strong> by ${input.method}.</p>`,
        "deposit_requested",
      );

      return {
        success: true,
        message: "Deposit submitted. Your wallet is credited only after an admin approves it.",
      };
    }),

  requestWithdrawal: authedQuery
    .input(
      z.object({
        amount: amountInput,
        method: z.string().min(2).max(100),
        details: z.string().max(500).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const user = ctx.localUser!;
      const kyc = await latestKyc(user.id);
      if (kyc?.status !== "approved") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Identity verification must be approved before a withdrawal." });
      }

      const account = await ensureAccount(user.id);
      const amount = Number(input.amount);
      if (amount > money(account.balance)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "The amount is higher than your available balance." });
      }

      await db.insert(transactions).values({
        userId: user.id,
        accountId: account.id,
        type: "withdrawal",
        amount: amount.toFixed(2),
        currency: account.currency,
        status: "pending",
        paymentMethod: input.method,
        reference: input.details || null,
        metadata: { source: "client_request" },
      });

      const mail = templates.withdrawalRequested(user.name || "trader", amount.toFixed(2));
      await sendEmail({
        to: user.email,
        subject: mail.subject,
        html: mail.html,
        template: "withdrawal_requested",
        userId: user.id,
      });
      await notifyAdmin(
        `Withdrawal request — $${amount.toFixed(2)}`,
        `<p>${user.name || user.email} (${user.email}) requested a withdrawal of <strong>$${amount.toFixed(2)}</strong>.</p>`,
        "withdrawal_requested",
      );

      return { success: true, message: "Withdrawal submitted. An admin must approve it before funds leave your wallet." };
    }),

  transactions: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const rows = await db
      .select()
      .from(transactions)
      .where(and(eq(transactions.userId, ctx.localUser!.id)))
      .orderBy(desc(transactions.createdAt))
      .limit(100);
    return rows;
  }),
});
