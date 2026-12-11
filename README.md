# Launchroom Studio

Self-service studio for turning a business description into an approved brand and a published website. The founder supplies the facts and approvals. Launchroom produces the mark, the pages and the live URL.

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
- Immutable versions, approval of an exact version, launch checks, publish, rollback and brand-kit download
- Enquiry messages stored on the project
- Contact messages stored in the support inbox

Published sites are served at `/s/[slug]` on this same server. Custom domains, card payments and a separate database are not connected.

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
| `CONTACT_INBOX` | Required with Resend. Where contact-form copies are sent. |
| `OPERATOR_EMAIL` | Optional. The account email that can open `/app/support`. |
| `BILLING_ENABLED` | Set to `true` only when a payment provider exists. Publishing then stays closed, because this build does not take payment. |

Data is stored in `data/db.json` and `data/uploads/`. That directory is local to one server and is not committed. It is not a multi-instance or serverless database. PostgreSQL is the intended production store and is not wired in this build.

## Owner decisions still open

- Approved prices, currency, refunds and renewal terms
- A payment provider
- The operator email, mail from-address and support inbox
- Governing law and any Nigeria Data Protection Act registration
- Custom domain hosting
- A production database and object store

Prices are intentionally unpublished. Checkout is closed.
