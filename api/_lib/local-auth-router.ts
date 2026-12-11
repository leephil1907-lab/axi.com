import { z } from "zod";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { localUsers, passwordResets } from "@db/schema";
import { sendEmail, templates, notifyAdmin, appUrl } from "./email-service";

const JWT_SECRET = new TextEncoder().encode(
  process.env.LOCAL_AUTH_SECRET || process.env.JWT_SECRET || "axi-local-auth-secret-key-2024-change-me",
);

export async function verifyLocalToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, { clockTolerance: 60 });
    return payload as { userId: number; email: string; role: string };
  } catch {
    return null;
  }
}

async function signToken(user: { id: number; email: string; role: string }) {
  return new SignJWT({ userId: user.id, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(JWT_SECRET);
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const localAuthRouter = createRouter({
  // ── Email/password login ──────────────────────────────
  login: publicQuery
    .input(z.object({ email: z.string().email(), password: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const email = input.email.trim().toLowerCase();
      const rows = await db.select().from(localUsers).where(eq(localUsers.email, email));
      const user = rows[0];
      if (!user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password." });
      }
      if (!user.isActive) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This account is suspended. Contact support." });
      }
      const valid = await bcrypt.compare(input.password, user.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password." });
      }

      await db.update(localUsers).set({ lastSignInAt: new Date() }).where(eq(localUsers.id, user.id));
      const token = await signToken({ id: user.id, email: user.email, role: user.role });

      const mail = templates.login(user.name || "trader", new Date().toUTCString());
      await sendEmail({
        to: user.email,
        subject: mail.subject,
        html: mail.html,
        template: "login",
        userId: user.id,
      });

      return {
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        message: "Signed in. A sign-in notice was sent to your email.",
      };
    }),

  // ── Registration ──────────────────────────────────────
  register: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(2),
        country: z.string().optional(),
        acceptedTerms: z.literal(true),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const email = input.email.trim().toLowerCase();
      const existing = await db.select().from(localUsers).where(eq(localUsers.email, email));
      if (existing[0]) {
        throw new TRPCError({ code: "CONFLICT", message: "An account with this email already exists." });
      }

      const hash = await bcrypt.hash(input.password, 12);
      await db.insert(localUsers).values({
        email,
        passwordHash: hash,
        name: input.name.trim(),
        country: input.country || null,
        role: "user",
        isActive: true,
      });

      const rows = await db.select().from(localUsers).where(eq(localUsers.email, email));
      const user = rows[0];
      const token = await signToken({ id: user.id, email: user.email, role: user.role });

      const welcome = templates.welcome(user.name || "trader");
      await sendEmail({
        to: user.email,
        subject: welcome.subject,
        html: welcome.html,
        template: "welcome",
        userId: user.id,
      });
      await notifyAdmin(
        "New Axi account created",
        `<p>A new client registered.</p><p><strong>${user.name}</strong><br>${user.email}<br>Country: ${user.country || "not given"}</p>`,
        "signup",
      );

      return {
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        message: "Account created. Check your email for the welcome message.",
      };
    }),

  me: publicQuery.query(async ({ ctx }) => {
    const token = ctx.req.headers.get("x-local-auth-token");
    if (!token) return null;
    const payload = await verifyLocalToken(token);
    if (!payload) return null;
    const db = getDb();
    const rows = await db.select().from(localUsers).where(eq(localUsers.id, payload.userId));
    const user = rows[0];
    if (!user || !user.isActive) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      country: user.country,
    };
  }),

  logout: publicQuery.mutation(async () => ({ success: true })),

  // ── Password reset ────────────────────────────────────
  forgotPassword: publicQuery
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const email = input.email.trim().toLowerCase();
      const rows = await db.select().from(localUsers).where(eq(localUsers.email, email));
      const user = rows[0];

      // Always answer the same way so the form cannot be used to list accounts.
      if (!user) {
        return { success: true, message: "If an account exists, a reset email is on its way." };
      }

      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await db.insert(passwordResets).values({
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt,
      });

      const link = appUrl(`/account?mode=reset&token=${token}`);
      const mail = templates.reset(link);
      await sendEmail({
        to: user.email,
        subject: mail.subject,
        html: mail.html,
        template: "password_reset",
        userId: user.id,
      });

      return { success: true, message: "If an account exists, a reset email is on its way." };
    }),

  resetPassword: publicQuery
    .input(z.object({ token: z.string().min(10), password: z.string().min(8) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const rows = await db
        .select()
        .from(passwordResets)
        .where(eq(passwordResets.tokenHash, hashToken(input.token)));
      const reset = rows[0];
      if (!reset || reset.usedAt || new Date(reset.expiresAt).getTime() < Date.now()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This reset link is invalid or has expired." });
      }
      const hash = await bcrypt.hash(input.password, 12);
      await db.update(localUsers).set({ passwordHash: hash }).where(eq(localUsers.id, reset.userId));
      await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, reset.id));
      return { success: true, message: "Password updated. You can log in now." };
    }),

  // ── OAuth callback (kept for the configured providers) ─
  oauthCallback: publicQuery
    .input(
      z.object({
        provider: z.enum(["google", "apple", "facebook"]),
        token: z.string(),
        email: z.string().email(),
        name: z.string().optional(),
        avatar: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const email = input.email.trim().toLowerCase();
      let rows = await db.select().from(localUsers).where(eq(localUsers.email, email));
      if (!rows[0]) {
        const hash = await bcrypt.hash(randomBytes(24).toString("hex"), 12);
        await db.insert(localUsers).values({
          email,
          passwordHash: hash,
          name: input.name || email.split("@")[0],
          role: "user",
        });
        rows = await db.select().from(localUsers).where(eq(localUsers.email, email));
      }
      const user = rows[0];
      if (!user.isActive) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This account is suspended." });
      }
      await db.update(localUsers).set({ lastSignInAt: new Date() }).where(eq(localUsers.id, user.id));
      const token = await signToken({ id: user.id, email: user.email, role: user.role });
      return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
    }),
});
