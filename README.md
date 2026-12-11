# Axi Trading Platform

Axi-branded marketing site with a working client account service: sign up, sign in, KYC review, deposits and withdrawals that an admin approves, plus a standalone admin console. React 19, Vite, Hono, tRPC 11, Drizzle ORM, MySQL/MariaDB.

## What is real

- **Accounts.** Email and password only (bcrypt + JWT). No social login, no OAuth flow.
- **KYC.** A client uploads identity details and a document. Status stays `pending` until an admin approves or rejects it. Only then does the dashboard read "KYC verified".
- **Money.** Every new account starts at a zero balance. A deposit is `pending` and credits nothing until an admin approves it. Withdrawals need an approved KYC and enough balance, and are also admin-approved.
- **Email.** One Resend sender for every event: welcome, sign-in, KYC received/approved/rejected, deposit requested/approved/rejected, withdrawal requested/approved/rejected, password reset, support message. Each attempt is written to `email_log` with its true status (`sent`, `failed`, `skipped`) and the provider id.
- **Market quotes.** The public market pages read live feeds in the browser: CoinGecko for crypto, Frankfurter for FX, gold-api.com for metals, Twelve Data for shares and indices when `VITE_TWELVEDATA_KEY` is set. A quote with no feed stays empty; nothing is generated.

## What is not in the app

There is no demo trading account, no simulated price tick, no mock economic calendar, no mock analysis, no fake copy-trading and no pre-approved KYC or deposit. Those endpoints and tables were removed on purpose.

## Environment

Copy `.env.example` to `.env` and fill it. The API needs:

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | MySQL/MariaDB connection |
| `LOCAL_AUTH_SECRET` | Signing sessions (32+ random characters) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin login that `db:migrate-local` creates |
| `RESEND_API_KEY`, `EMAIL_FROM` | Real email delivery; without them sends log as `skipped` |
| `APP_URL` | Links inside emails |
| `CORS_ORIGIN` | Only if the API runs on another host; exact origins, never `*` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional Telegram admin alerts |

## Admin alerts on Telegram

1. Open @BotFather in Telegram, send `/newbot`, and copy the token it gives you.
2. Send one message to the bot, open `https://api.telegram.org/bot<TOKEN>/getUpdates`, and copy `message.chat.id`. For a group, add the bot to the group and use the negative id.
3. Save the two values as secrets on the host:
   - Freebuff: Settings → Project settings → Secrets.
   - Vercel: Project → Settings → Environment Variables.
   Never put them in the repository or a committed file.
4. The server sends an alert on signup, KYC submission, deposit request and withdrawal request. If either value is missing, the server logs `skipped` and the client request still succeeds.

## Local run

```bash
bash scripts/local-db.sh start     # MariaDB on 127.0.0.1:3306, data in .localdb/
npm install
npm run db:migrate-local
npm run dev                        # Vite on :3000, /api served by the same server
```

`/api/trpc` is served by `@hono/vite-dev-server` in development and by the Vercel function in production.

## Checks

```bash
npx tsc -p tsconfig.app.json --noEmit
npx tsc -p tsconfig.server.json --noEmit
npm run build
```
