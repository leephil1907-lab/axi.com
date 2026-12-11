import { localAuthRouter } from "./local-auth-router";
import { accountRouter } from "./account-router";
import { adminRouter } from "./admin-router";
import { supportRouter } from "./support-router";
import { createRouter, publicQuery } from "./middleware";

/**
 * Only the routes the site really serves are mounted here.
 *
 * There is no demo trading router, no mock news or calendar feed and no
 * simulated price endpoint: market quotes on the public pages come from real
 * feeds in the browser (src/lib/market.tsx).
 */
export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: localAuthRouter,
  localAuth: localAuthRouter,
  admin: adminRouter,
  account: accountRouter,
  support: supportRouter,
});

export type AppRouter = typeof appRouter;
