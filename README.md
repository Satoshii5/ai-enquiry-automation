# AI Enquiry Automation — website and lead intake foundation

A responsive landing page and simulated workflow demo for residential cleaning businesses, plus an optional Cloudflare Worker + D1 lead intake backend.

## Live website
- https://satoshii5.github.io/ai-enquiry-automation/

## Current live website
- Responsive landing page, service overview, packages and FAQ.
- Interactive opportunity calculator (browser-only).
- Local rule-based demo (simulated; not a live AI).
- Contact form sends enquiries to the configured FormSubmit mailbox.
- The form has been tested by the site owner and email delivery was confirmed after correcting Gmail spam handling.

## Backend foundation (not yet deployed or connected)
The `backend/` folder contains:
- `worker.js` — Cloudflare Worker API for validated lead intake, D1 storage, basic origin checks, honeypot and rate limiting.
- `schema.sql` — D1 tables for leads, event history and hashed-IP rate limiting.
- `wrangler.toml.example` — deployment template.
- `README.md` — deployment and verification instructions.

The backend is **not live** until a Cloudflare Worker and D1 database are created, configured and deployed. The current website form continues to use FormSubmit and is not connected to D1. The Worker performs deterministic triage only; no AI provider is connected.

## Files
- `index.html` — landing page, calculator, local demo, packages and enquiry form.
- `demo.html` — standalone local demo.
- `privacy.html` — draft template requiring operator-specific details.
- `terms.html` — draft outline requiring a reviewed client agreement.
- `sales-kit.md` — positioning, qualification, demo script and sales process.
- `backend/` — optional Cloudflare Worker + D1 backend foundation.
- `.github/workflows/pages.yml` — GitHub Pages deployment.

## Before connecting the backend to real customer enquiries
1. Create the Cloudflare Worker and D1 database following `backend/README.md`.
2. Complete the privacy notice with the actual operator, contact details, providers, retention and deletion process.
3. Restrict Cloudflare account access and keep all credentials in Worker secrets, never in browser code.
4. Test valid, invalid, duplicate, spam and rate-limited submissions.
5. Add authenticated lead review and operator notifications before relying on the database operationally.
6. Keep quote, discount, availability and booking decisions under human approval.

## Indicative packages (not validated market pricing)
- Starter: $500 setup + $149/month.
- Growth: $1,000 setup + $399/month.
- Pro: $2,000 setup + $799/month.

Third-party software, messaging, AI usage and hosting fees are excluded unless expressly included in a written proposal. Final scope and pricing follow discovery.

## Delivery guardrails
Use client-approved facts only; escalate uncertainty and sensitive requests. Respect opt-outs and communication preferences. Do not claim live AI, CRM integrations, client results, testimonials or measured outcomes unless verified.

A published website is not a live automation service. Production delivery requires client-owned accounts, credentials, channel approvals, CRM integration, testing, monitoring and an agreed data-handling process.
