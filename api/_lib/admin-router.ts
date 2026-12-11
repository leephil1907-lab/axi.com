import { z } from "zod";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  emailLog,
  kycSubmissions,
  localUsers,
  positions,
  systemSettings,
  tradeHistory,
  tradingAccounts,
  transactions,
  instruments,
} from "@db/schema";
import { ensureAccount, money } from "./account-service";
import { sendEmail, templates } from "./email-service";

async function userFor(userId: number) {
  const db = getDb();
  const rows = await db.select().from(localUsers).where(eq(localUsers.id, userId)).limit(1);
  return rows[0] ?? null;
}

export const adminRouter = createRouter({
  overview: adminQuery.query(async () => {
    const db = getDb();
    const [users] = await db.select({ count: count() }).from(localUsers);
    const [pendingDeposits] = await db
      .select({ count: count() })
      .from(transactions)
      .where(and(eq(transactions.type, "deposit"), eq(transactions.status, "pending")));
    const [pendingWithdrawals] = await db
      .select({ count: count() })
      .from(transactions)
      .where(and(eq(transactions.type, "withdrawal"), eq(transactions.status, "pending")));
    const [pendingKyc] = await db
      .select({ count: count() })
      .from(kycSubmissions)
      .where(eq(kycSubmissions.status, "pending"));
    const [wallet] = await db
      .select({ total: sql<string>`COALESCE(SUM(${tradingAccounts.balance}), 0)` })
      .from(tradingAccounts);
    const [emails] = await db.select({ count: count() }).from(emailLog);
    const [failedEmails] = await db
      .select({ count: count() })
      .from(emailLog)
      .where(eq(emailLog.status, "failed"));

    const recentUsers = await db
      .select({
        id: localUsers.id,
        name: localUsers.name,
        email: localUsers.email,
        role: localUsers.role,
        isActive: localUsers.isActive,
        createdAt: localUsers.createdAt,
        lastSignInAt: localUsers.lastSignInAt,
      })
      .from(localUsers)
      .orderBy(desc(localUsers.createdAt))
      .limit(8);

    const recentTransactions = await db
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amount,
        status: transactions.status,
        method: transactions.paymentMethod,
        createdAt: transactions.createdAt,
        email: localUsers.email,
        name: localUsers.name,
      })
      .from(transactions)
      .leftJoin(localUsers, eq(transactions.userId, localUsers.id))
      .orderBy(desc(transactions.createdAt))
      .limit(8);

    return {
      counts: {
        users: users.count,
        pendingDeposits: pendingDeposits.count,
        pendingWithdrawals: pendingWithdrawals.count,
        pendingKyc: pendingKyc.count,
        emails: emails.count,
        failedEmails: failedEmails.count,
      },
      totalWalletBalance: money(wallet?.total),
      recentUsers,
      recentTransactions,
    };
  }),

  users: adminQuery
    .input(
      z
        .object({ page: z.number().default(1), limit: z.number().default(25), search: z.string().optional() })
        .optional(),
    )
    .query(async ({ input }) => {
      const db = getDb();
      const page = input?.page ?? 1;
      const limit = Math.min(input?.limit ?? 25, 100);
      const search = input?.search?.trim();

      const where = search
        ? sql`(${localUsers.email} LIKE ${`%${search}%`} OR ${localUsers.name} LIKE ${`%${search}%`})`
        : undefined;

      const list = await db
        .select({
          id: localUsers.id,
          name: localUsers.name,
          email: localUsers.email,
          role: localUsers.role,
          isActive: localUsers.isActive,
          country: localUsers.country,
          createdAt: localUsers.createdAt,
          lastSignInAt: localUsers.lastSignInAt,
          balance: tradingAccounts.balance,
          accountNumber: tradingAccounts.accountNumber,
          kycStatus: sql<string | null>`(
            SELECT k.status FROM kyc_submissions k
            WHERE k.userId = ${localUsers.id}
            ORDER BY k.submittedAt DESC LIMIT 1
          )`,
        })
        .from(localUsers)
        .leftJoin(tradingAccounts, eq(tradingAccounts.userId, localUsers.id))
        .where(where)
        .orderBy(desc(localUsers.createdAt))
        .limit(limit)
        .offset((page - 1) * limit);

      const [total] = await db.select({ count: count() }).from(localUsers).where(where);
      return { users: list, total: total.count, page, limit };
    }),

  userDetail: adminQuery.input(z.object({ userId: z.number() })).query(async ({ input }) => {
    const db = getDb();
    const user = await userFor(input.userId);
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });

    const kyc = await db
      .select()
      .from(kycSubmissions)
      .where(eq(kycSubmissions.userId, input.userId))
      .orderBy(desc(kycSubmissions.submittedAt));
    const txs = await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, input.userId))
      .orderBy(desc(transactions.createdAt))
      .limit(50);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        country: user.country,
        createdAt: user.createdAt,
        lastSignInAt: user.lastSignInAt,
      },
      kyc,
      transactions: txs,
    };
  }),

  setUserActive: adminQuery
    .input(z.object({ userId: z.number(), isActive: z.boolean() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(localUsers).set({ isActive: input.isActive }).where(eq(localUsers.id, input.userId));
      return { success: true };
    }),

  setUserRole: adminQuery
    .input(z.object({ userId: z.number(), role: z.enum(["user", "admin"]) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(localUsers).set({ role: input.role }).where(eq(localUsers.id, input.userId));
      return { success: true };
    }),

  // ── KYC review ────────────────────────────────────────
  kycQueue: adminQuery
    .input(z.object({ status: z.enum(["pending", "approved", "rejected", "all"]).default("pending") }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const status = input?.status ?? "pending";
      const rows = await db
        .select({
          id: kycSubmissions.id,
          userId: kycSubmissions.userId,
          fullName: kycSubmissions.fullName,
          dateOfBirth: kycSubmissions.dateOfBirth,
          country: kycSubmissions.country,
          address: kycSubmissions.address,
          idType: kycSubmissions.idType,
          idNumber: kycSubmissions.idNumber,
          document: kycSubmissions.document,
          status: kycSubmissions.status,
          reviewNote: kycSubmissions.reviewNote,
          submittedAt: kycSubmissions.submittedAt,
          reviewedAt: kycSubmissions.reviewedAt,
          email: localUsers.email,
          name: localUsers.name,
        })
        .from(kycSubmissions)
        .leftJoin(localUsers, eq(kycSubmissions.userId, localUsers.id))
        .where(status === "all" ? undefined : eq(kycSubmissions.status, status))
        .orderBy(desc(kycSubmissions.submittedAt))
        .limit(100);
      return rows;
    }),

  reviewKyc: adminQuery
    .input(
      z.object({
        kycId: z.number(),
        action: z.enum(["approve", "reject"]),
        note: z.string().max(1000).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const rows = await db.select().from(kycSubmissions).where(eq(kycSubmissions.id, input.kycId)).limit(1);
      const submission = rows[0];
      if (!submission) throw new TRPCError({ code: "NOT_FOUND", message: "Submission not found." });
      if (submission.status !== "pending") {
        throw new TRPCError({ code: "CONFLICT", message: "This submission was already reviewed." });
      }

      const status = input.action === "approve" ? "approved" : "rejected";
      await db
        .update(kycSubmissions)
        .set({
          status,
          reviewNote: input.note || null,
          reviewedAt: new Date(),
          reviewedBy: ctx.localUser!.id,
        })
        .where(eq(kycSubmissions.id, input.kycId));

      const user = await userFor(submission.userId);
      if (user) {
        const mail =
          status === "approved"
            ? templates.kycApproved(user.name || "trader")
            : templates.kycRejected(user.name || "trader", input.note || "");
        await sendEmail({
          to: user.email,
          subject: mail.subject,
          html: mail.html,
          template: `kyc_${status}`,
          userId: user.id,
        });
      }

      return { success: true, status };
    }),

  // ── Deposits and withdrawals ──────────────────────────
  transactions: adminQuery
    .input(
      z
        .object({
          type: z.enum(["deposit", "withdrawal", "all"]).default("all"),
          status: z.enum(["pending", "completed", "failed", "cancelled", "all"]).default("all"),
          limit: z.number().default(100),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const db = getDb();
      const type = input?.type ?? "all";
      const status = input?.status ?? "all";
      const filters = [];
      if (type !== "all") filters.push(eq(transactions.type, type));
      if (status !== "all") filters.push(eq(transactions.status, status));
      const where = filters.length ? and(...filters) : undefined;

      const rows = await db
        .select({
          id: transactions.id,
          userId: transactions.userId,
          type: transactions.type,
          amount: transactions.amount,
          currency: transactions.currency,
          status: transactions.status,
          method: transactions.paymentMethod,
          reference: transactions.reference,
          metadata: transactions.metadata,
          createdAt: transactions.createdAt,
          completedAt: transactions.completedAt,
          email: localUsers.email,
          name: localUsers.name,
          accountNumber: tradingAccounts.accountNumber,
          balance: tradingAccounts.balance,
        })
        .from(transactions)
        .leftJoin(localUsers, eq(transactions.userId, localUsers.id))
        .leftJoin(tradingAccounts, eq(transactions.accountId, tradingAccounts.id))
        .where(where)
        .orderBy(desc(transactions.createdAt))
        .limit(Math.min(input?.limit ?? 100, 200));
      return rows;
    }),

  reviewTransaction: adminQuery
    .input(
      z.object({
        id: z.number(),
        action: z.enum(["approve", "reject"]),
        note: z.string().max(1000).optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const rows = await db.select().from(transactions).where(eq(transactions.id, input.id)).limit(1);
      const tx = rows[0];
      if (!tx) throw new TRPCError({ code: "NOT_FOUND", message: "Transaction not found." });
      if (tx.status !== "pending") {
        throw new TRPCError({ code: "CONFLICT", message: "This request was already reviewed." });
      }

      const user = await userFor(tx.userId);
      const amount = money(tx.amount);
      const account = await ensureAccount(tx.userId);
      const balance = money(account.balance);

      if (input.action === "approve") {
        if (tx.type === "withdrawal" && amount > balance) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "The wallet balance is lower than this withdrawal. Reject it or ask the client to reduce the amount.",
          });
        }
        const next = tx.type === "withdrawal" ? balance - amount : balance + amount;
        await db
          .update(tradingAccounts)
          .set({
            balance: next.toFixed(8),
            equity: next.toFixed(8),
            marginAvailable: next.toFixed(8),
          })
          .where(eq(tradingAccounts.id, account.id));
        await db
          .update(transactions)
          .set({
            status: "completed",
            completedAt: new Date(),
            metadata: {
              ...(typeof tx.metadata === "object" && tx.metadata ? tx.metadata : {}),
              reviewNote: input.note ?? null,
              reviewedBy: "admin",
            },
          })
          .where(eq(transactions.id, tx.id));
      } else {
        await db
          .update(transactions)
          .set({
            status: "cancelled",
            metadata: {
              ...(typeof tx.metadata === "object" && tx.metadata ? tx.metadata : {}),
              reviewNote: input.note ?? null,
              reviewedBy: "admin",
            },
          })
          .where(eq(transactions.id, tx.id));
      }

      if (user) {
        const name = user.name || "trader";
        const mail =
          tx.type === "deposit"
            ? input.action === "approve"
              ? templates.depositApproved(name, amount.toFixed(2))
              : templates.depositRejected(name, amount.toFixed(2), input.note || "")
            : input.action === "approve"
              ? templates.withdrawalApproved(name, amount.toFixed(2))
              : templates.withdrawalRejected(name, amount.toFixed(2), input.note || "");
        await sendEmail({
          to: user.email,
          subject: mail.subject,
          html: mail.html,
          template: `${tx.type}_${input.action === "approve" ? "approved" : "rejected"}`,
          userId: user.id,
        });
      }

      return { success: true };
    }),

  // ── Trades and positions ──────────────────────────────
  allPositions: adminQuery
    .input(z.object({ status: z.enum(["open", "closed", "liquidated"]).optional(), limit: z.number().default(100) }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const where = input?.status ? eq(positions.status, input.status) : undefined;
      return db
        .select({
          id: positions.id,
          userId: positions.userId,
          direction: positions.direction,
          volume: positions.volume,
          openPrice: positions.openPrice,
          currentPrice: positions.currentPrice,
          realizedPnl: positions.realizedPnl,
          status: positions.status,
          openedAt: positions.openedAt,
          closedAt: positions.closedAt,
          symbol: instruments.symbol,
          email: localUsers.email,
        })
        .from(positions)
        .leftJoin(instruments, eq(positions.instrumentId, instruments.id))
        .leftJoin(localUsers, eq(positions.userId, localUsers.id))
        .where(where)
        .orderBy(desc(positions.openedAt))
        .limit(Math.min(input?.limit ?? 100, 200));
    }),

  allTrades: adminQuery
    .input(z.object({ limit: z.number().default(100) }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: tradeHistory.id,
          userId: tradeHistory.userId,
          direction: tradeHistory.direction,
          volume: tradeHistory.volume,
          openPrice: tradeHistory.openPrice,
          closePrice: tradeHistory.closePrice,
          netPnl: tradeHistory.netPnl,
          closedAt: tradeHistory.closedAt,
          symbol: instruments.symbol,
          email: localUsers.email,
        })
        .from(tradeHistory)
        .leftJoin(instruments, eq(tradeHistory.instrumentId, instruments.id))
        .leftJoin(localUsers, eq(tradeHistory.userId, localUsers.id))
        .orderBy(desc(tradeHistory.closedAt))
        .limit(Math.min(input?.limit ?? 100, 200));
    }),

  // ── Email log ─────────────────────────────────────────
  emailLog: adminQuery
    .input(z.object({ limit: z.number().default(100) }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      return db.select().from(emailLog).orderBy(desc(emailLog.createdAt)).limit(Math.min(input?.limit ?? 100, 200));
    }),

  emailStatus: adminQuery.query(() => ({
    configured: Boolean(process.env.RESEND_API_KEY),
    from: process.env.EMAIL_FROM || "Axi <no-reply@axi.com>",
  })),

  // ── Settings ──────────────────────────────────────────
  settings: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(systemSettings).orderBy(systemSettings.key);
  }),

  updateSetting: adminQuery
    .input(z.object({ key: z.string().min(1).max(255), value: z.string().max(4000) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.select().from(systemSettings).where(eq(systemSettings.key, input.key)).limit(1);
      if (existing[0]) {
        await db.update(systemSettings).set({ value: input.value }).where(eq(systemSettings.key, input.key));
      } else {
        await db.insert(systemSettings).values({ key: input.key, value: input.value });
      }
      return { success: true };
    }),
});
