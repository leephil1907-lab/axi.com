# API

The API is a tRPC 11 router mounted at `/api/trpc` on the same origin as the site. The client sends `x-local-auth-token` with the JWT from `auth.login` or `auth.register`. There are no cookies and no OAuth providers.

Queries use `GET /api/trpc/<route>?input={"json":…}`. Mutations use `POST /api/trpc/<route>` with `{"json":…}`. Responses use the superjson envelope.

## `ping`

| Route | Auth | Notes |
| --- | --- | --- |
| `ping` | public | `{ ok, ts }`. |

## `auth` (also mounted as `localAuth`)

| Route | Auth | Notes |
| --- | --- | --- |
| `auth.register` | public | `email`, `password` (8+), `name`, `acceptedTerms: true`. Creates the user, emails a welcome notice, notifies the admin. |
| `auth.login` | public | `email`, `password`. Updates `lastSignInAt`, emails a sign-in notice, returns a 30-day token. |
| `auth.me` | token | The current user, or `null`. |
| `auth.logout` | public | The client drops the token. |
| `auth.forgotPassword` | public | `email`. Always the same answer. Sends a one-hour reset link when the account exists. |
| `auth.resetPassword` | public | `token`, `password` (8+). Single use. |

## `account` (token required)

| Route | Notes |
| --- | --- |
| `account.summary` | User, account number, balance, KYC state and the last 40 transactions. A new account is created at balance 0. |
| `account.submitKyc` | Refused while a submission is pending or already approved. Stores the form and a document, emails the client and the admin. |
| `account.requestDeposit` | Creates a `pending` deposit. Credits nothing. |
| `account.requestWithdrawal` | Needs an approved KYC and enough balance. Creates a `pending` withdrawal. |
| `account.transactions` | The last 100 transactions. |

## `admin` (admin role required)

| Route | Notes |
| --- | --- |
| `admin.overview` | Counters, wallet total, recent users and transactions. |
| `admin.users`, `admin.userDetail` | Search and inspect clients. |
| `admin.setUserActive`, `admin.setUserRole` | Suspend, enable, promote. |
| `admin.kycQueue`, `admin.reviewKyc` | Approve or reject a pending submission once; emails the client. |
| `admin.transactions`, `admin.reviewTransaction` | Approve or reject a pending deposit or withdrawal once; moves the balance and emails the client. |
| `admin.allPositions`, `admin.allTrades` | Read-only. Empty until real trading exists. |
| `admin.emailLog`, `admin.emailStatus` | Every send attempt with status and provider id. |
| `admin.settings`, `admin.updateSetting` | Key/value settings. |

## `support`

| Route | Auth | Notes |
| --- | --- | --- |
| `support.sendMessage` | public | `name`, `email`, `message`. Emails the support inbox (escaped). Reports when email is not configured. |

## Not present

No demo account creation, no simulated quotes, no mock calendar or analysis, no copy-trading actions, no social sign-in. Removed endpoints return `404`.
