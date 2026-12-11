import { localAuthRouter } from "./local-auth-router";
import { accountRouter } from "./account-router";
import { marketRouter } from "./market-router";
import { tradingRouter } from "./trading-router";
import { adminRouter } from "./admin-router";
import { socialRouter } from "./social-router";
import { newsRouter } from "./news-router";
import { supportRouter } from "./support-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: localAuthRouter,
  localAuth: localAuthRouter,
  market: marketRouter,
  trading: tradingRouter,
  admin: adminRouter,
  account: accountRouter,
  social: socialRouter,
  news: newsRouter,
  support: supportRouter,
});

export type AppRouter = typeof appRouter;
