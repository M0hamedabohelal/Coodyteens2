# Operations guide

## Runtime and environment

- Use Node.js 22.13 or newer; the application uses the built-in `node:sqlite` module (stable without a flag only from Node 22.13).
- Set `SESSION_SECRET` (at least 32 characters), `ADMIN_EMAILS`, and either `ADMIN_PASSWORD_HASH` or `ADMIN_PASSWORD` before starting production.
- Set `CODYTEENS_DATA_DIR` to a persistent volume when the default project `data/` directory is not appropriate.
- Payment gateways are enabled only when their provider credentials are configured. Do not put test credentials in a production environment.

## Payment gateways

- Paymob requires all four variables: `PAYMOB_API_KEY`, `PAYMOB_HMAC_SECRET` (webhook HMAC), `PAYMOB_INTEGRATION_ID`, and `PAYMOB_IFRAME_ID`. If any is missing, the gateway reports as not enabled and `POST /api/payments/orders` returns `501 gateway_not_configured`.
- Fawry requires `FAWRY_MERCHANT_CODE` and `FAWRY_SECURITY_KEY`.
- `PAYMOB_VERIFY_VIA_API`: Paymob transaction confirmation via the Paymob API is **on by default** in production. Set it to exactly `false` to disable it (not recommended). Unit tests skip the live lookup.
- Pending orders expire 24h after creation (`payment_orders.expires_at`); an expired pending order cannot be fulfilled and a fresh checkout creates a new one. Stale pending orders can be purged with `purgeExpiredPendingOrders()` in `src/lib/server/payments/orders.ts` (run it from a maintenance script/job, not from a request handler).
- No live gateway credentials exist in this repo: the Paymob/Fawry hand-off is implemented in code only and has not been verified against a live gateway. Before enabling a gateway in production, verify the Paymob intention/payment-key flow and the Fawry charge signature field order against the providers' live documentation, and test with the providers' sandbox/test credentials.

## TRUST_PROXY

`TRUST_PROXY` controls how `getClientIp` (in `src/lib/server/security.ts`) reads the client IP used for rate limiting, including the webhook signature-failure limiter:

| Value | Meaning |
| ----- | ------- |
| `false` (default) | Ignore all forwarding headers; use the runtime IP or `127.0.0.1`. |
| `cloudflare` | Trust `cf-connecting-ip` only when `CF-Ray` is present. |
| `nginx` | Trust `x-real-ip` from the reverse proxy. |
| `vercel` | Trust `x-forwarded-for` with one trusted hop. |

Set it to match the proxy actually in front of the app. With the default `false` behind a proxy, every webhook failure keys on the single fallback IP `127.0.0.1`, so 10 failed signatures from anywhere rate-limit all legitimate webhooks for 15 minutes. Never enable a proxy mode unless that proxy is really deployed — trusting `X-Forwarded-For` from the open internet lets attackers rotate IPs and dodge rate limits. Any other value falls back to `false`.

## Application and quality checks

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

`npm run test:e2e` expects a production build, configured E2E credentials, and the isolated server lifecycle in `playwright.config.ts` / `scripts/start-e2e-server.mjs`. The E2E server clears its own `.data/e2e-db` directory before launch; do not point `CODYTEENS_DATA_DIR` at production data.

## Operational scripts (`scripts/*.mjs`)

Run these from the repository root unless noted:

| Script                            | Purpose                                                                                                 | Safety notes                                                                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check-env.mjs`                   | Load environment using Next's loader and validate required authentication/admin settings.               | Reads `.env.local`; does not print secret values.                                                                                                                                |
| `hash-admin-password.mjs`         | Produce a scrypt hash suitable for `ADMIN_PASSWORD_HASH`.                                               | The optional command-line password argument may be visible in shell history/process listings; interactive entry is safer. Store the resulting hash as a secret.                  |
| `backup-and-disable-vouchers.mjs` | Back up `data/codyteens.db` and `.data/store.json`, then disable known demo vouchers.                   | Mutates the database and creates backups. Verify `process.cwd()` and backup paths first; use during a controlled maintenance window.                                             |
| `disable-demo-vouchers.mjs`       | Disable known demo vouchers in `data/codyteens.db`.                                                     | Directly mutates the database and does not create a backup. Back up first.                                                                                                       |
| `make-icons.mjs`                  | Generate `public/icon-192.png` and `public/icon-512.png` from `public/logo-mascot-badge.png`.           | Overwrites the generated icon files. Requires the project's `sharp` runtime dependency.                                                                                          |
| `start-e2e-server.mjs`            | Prepare and launch the built standalone app for Playwright; resets the isolated E2E database directory. | Invoked by the Playwright config. Never use production data for its `CODYTEENS_DATA_DIR`.                                                                                        |
| `seed-test-db.mjs`                | Create a disposable, migrated test SQLite database with a test student and voucher.                     | Defaults to `.data/test-seed`; accepts an optional destination path. Never use the generated database in production. The seed student's password hash is intentionally unusable. |

`seed-test-db.mjs` can be run as `npm run seed` or `npm run seed -- /absolute/path/to/test.db`. It does not modify the normal application database.

## Database backups and release operations

- Persist and back up the SQLite database and its associated WAL state using a SQLite-aware backup operation; coordinate backups with the host/storage provider.
- Before any manual voucher maintenance, verify the target database path and take a fresh backup.
- Run release checks and manual payment/webhook/authentication audits in a staging environment first. This guide does not authorize deploying or changing live data.
