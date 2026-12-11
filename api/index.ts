import { Hono } from "hono";
import { cors } from "hono/cors";
import { bodyLimit } from "hono/body-limit";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./_lib/router";
import { createContext } from "./_lib/context";

export const app = new Hono().basePath("/api");

/**
 * Cross-origin access is closed by default: the site and the API share an
 * origin. CORS_ORIGIN takes a comma-separated list of exact origins for a
 * split deployment. A wildcard is never used, so a foreign page cannot read
 * account responses.
 */
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin) => (origin && allowedOrigins.includes(origin) ? origin : ""),
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "x-local-auth-token"],
    maxAge: 600,
  }),
);

app.use(bodyLimit({ maxSize: 12 * 1024 * 1024 }));

// tRPC handler
app.use("/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});

// Health check
app.get("/health", (c) => c.json({ status: "ok", time: Date.now() }));

// 404 for unmatched API routes
app.all("/*", (c) => c.json({ error: "Not Found" }, 404));

// Export for both Vercel serverless AND Node.js
export default app;
