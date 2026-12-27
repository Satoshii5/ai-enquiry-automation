# AI Enquiry Automation — lead intake backend

This Worker is a separate, optional backend for the GitHub Pages site. It is not live until deployed to a Cloudflare account and connected to the form.

## What it does

- Accepts JSON submissions at `POST /api/leads`.
- Stores lead details and a small event history in Cloudflare D1.
- Applies origin allowlisting, a honeypot, payload limits, input validation and a basic per-IP rate limit.
- Stores only a salted hash of the connecting IP for rate limiting.
- Assigns a deterministic triage hint and a human-review next action. This is **not an AI model** and it does not quote, schedule or book.
- Exposes `GET /health` without exposing lead data.

There is deliberately no public endpoint to list, read, update or delete leads. Do not add one without authentication and an access-control review.

## Deploy

1. Create a Cloudflare Worker named `ai-enquiry-intake`.
2. Create a D1 database named `ai-enquiry-intake`.
3. Run `schema.sql` against that D1 database.
4. Copy `wrangler.toml.example` to `wrangler.toml`, replace the database ID and keep the allowed origin restricted to the published site.
5. Set a long random secret:
   `npx wrangler secret put RATE_LIMIT_SALT`
6. Deploy from this directory with Wrangler after authenticating to the intended Cloudflare account.
7. Check `https://YOUR-WORKER.workers.dev/health`. It should return `ok: true`.

The Worker requires the D1 binding named `DB`, variable `ALLOWED_ORIGINS`, and secret `RATE_LIMIT_SALT`.

## Connect the website

Do not change the live form endpoint until the Worker has been deployed and tested. Then set a Worker endpoint in the website's form handler and test:
- valid submission creates exactly one D1 lead;
- the returned lead ID is shown to the browser;
- invalid email is rejected;
- honeypot submission is ignored;
- disallowed origins are rejected;
- more than five submissions in a 15-minute window are rate-limited.

The current live website continues to send enquiries directly through FormSubmit. This backend is not connected to it yet.

## Email and AI

The current FormSubmit email path remains the active notification route. This Worker currently stores leads only; it does not send email or call an AI provider. An authenticated operator notification and optional AI qualification can be added after the endpoint is deployed, privacy disclosures are completed, and the chosen providers/data handling are approved.

## Data handling

The D1 database will contain names, business details, email addresses and enquiry text. Before enabling it for real customer submissions, complete the privacy notice, define retention/deletion, restrict Cloudflare account access, and test deletion/export procedures. Never expose D1 credentials or API tokens in browser JavaScript or GitHub Pages.
