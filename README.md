# Lauunchroom

Self-service studio for turning a business description into an approved brand and a website you can download. The founder supplies the facts and approvals. Lauunchroom produces the mark, the pages and the files. You deploy them yourself.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## What works

- Light, dark and system themes
- Public pages for the product, how it works, pricing, about, contact, privacy and terms
- Accounts, sessions and password reset
- A project brief extracted from plain language, then edited and saved
- Original SVG marks, palette, type direction and page plan
- A responsive website built only from the saved brief
- Natural-language revisions for palette, symbol, price emphasis, product order, about length and quoted headlines
- Immutable versions, approval of an exact version, launch checks, and a static website download
- Brand-kit files inside that download, and a separate brand-kit download
- Contact messages stored in the support inbox

The website zip is HTML, CSS, the images used on the site, and a README. It does not call Lauunchroom. The contact form sends only after `formEndpoint` is set in `site.config.js`. Hosting, domain registration and DNS are not part of the product. Paid plans are requested from the pricing page. A separate database is not connected.

## Environment

No secret has a default value in the repository. If a variable is unset, the related feature stays off or uses the local file store.

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | Signs session cookies. At least 32 characters. If unset, one secret is written to `data/session.secret` for a single server. |
| `OPENAI_API_KEY` | Optional. Sends a revision instruction to an OpenAI-compatible chat API when the built-in revision rules do not match. |
| `OPENAI_BASE_URL` | Optional API base. Defaults to `https://api.openai.com/v1`. |
| `OPENAI_MODEL` | Optional model name. Defaults to `gpt-4o-mini`. |
| `RESEND_API_KEY` | Optional email delivery. |
| `MAIL_FROM` | Required with Resend. The from address Resend will accept. |
| `CONTACT_INBOX` | Unused. Contact messages are addressed to support@lauunchroom.com. |
| `OPERATOR_EMAIL` | Optional. The account email that can open `/app/support`. |
| `BILLING_ENABLED` | Set to `true` when a subscription provider is connected. Website download stays paused until then. |

Data is stored in `data/db.json` and `data/uploads/`. That directory is local to one server and is not committed. It is not a multi-instance or serverless database. PostgreSQL is the intended production store and is not wired in this build.

## Owner decisions still open

- Refunds and renewal terms for Professional ($29/month) and Business ($79/month)
- A subscription provider for paid plans
- The operator email and the mail from-address Resend will accept
- Governing law and any Nigeria Data Protection Act registration
- A production database and object store

Published prices: Starter is free, Professional is $29/month, Business is $79/month. Paid plans are confirmed through the plan request form.
