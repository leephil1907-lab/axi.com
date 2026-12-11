import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { getDb } from "./queries/connection";
import { tradingAccounts } from "@db/schema";

/**
 * Returns the user's live trading account, creating it on first use with a
 * zero balance. No funds are ever added here: only an approved deposit does.
 */
export async function ensureAccount(userId: number) {
  const db = getDb();
  const existing = await db
    .select()
    .from(tradingAccounts)
    .where(eq(tradingAccounts.userId, userId))
    .limit(1);
  if (existing[0]) return existing[0];

  const accountNumber = `AXI${randomBytes(4).toString("hex").toUpperCase()}`;
  await db.insert(tradingAccounts).values({
    userId,
    accountNumber,
    accountType: "standard",
    balance: "0",
    equity: "0",
    marginUsed: "0",
    marginAvailable: "0",
    leverage: 100,
    currency: "USD",
    isActive: true,
  });
  const created = await db
    .select()
    .from(tradingAccounts)
    .where(eq(tradingAccounts.accountNumber, accountNumber))
    .limit(1);
  return created[0];
}

export function money(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}
