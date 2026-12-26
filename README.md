# AI Enquiry Automation — website and sales launch kit

A responsive landing page and local simulated demo for residential cleaning businesses.

## Live website
- https://satoshii5.github.io/ai-enquiry-automation/

## Website features
- Responsive navigation and mobile menu.
- Service overview, workflow explanation, package comparison and FAQ.
- Interactive opportunity calculator. Inputs remain in the browser and are not submitted.
- Local rule-based enquiry demo. It is not a live AI, CRM or inbox connection.
- Discovery form that prepares/copies an enquiry brief. It does not transmit data until a verified contact email is configured.
- Accessibility basics: keyboard focus states, semantic labels, live status messages and reduced-motion support.

## Files
- `index.html` — landing page, calculators, demo, packages and discovery form.
- `demo.html` — standalone local demo.
- `privacy.html` — draft template requiring operator-specific details.
- `terms.html` — draft outline requiring a reviewed client agreement.
- `sales-kit.md` — positioning, qualification, demo script and sales process.
- `.github/workflows/pages.yml` — GitHub Pages deployment.

## Before accepting enquiries or promoting publicly
1. Add a verified, monitored business email to the `CONTACT_EMAIL` constant near the bottom of `index.html`. The form currently prepares/copies a brief locally and does not send data.
2. Complete `privacy.html` and `terms.html` with the actual operator, contact details, processors, retention, scope, fees and applicable terms.
3. Confirm the company identity, brand and contact route.
4. Do not claim live integrations, client results, testimonials, response-time guarantees or measured outcomes unless verified.
5. Do not collect real customer data until secure intake, privacy disclosures, access controls, retention/deletion and opt-out handling are implemented and tested.

## Indicative packages (not validated market pricing)
- Starter: $500 setup + $149/month.
- Growth: $1,000 setup + $399/month.
- Pro: $2,000 setup + $799/month.

Third-party software, messaging, AI usage and hosting fees are excluded unless expressly included in a written proposal. Final scope and pricing follow discovery.

## Delivery guardrails
The default proposed workflow captures, acknowledges, qualifies, organises and routes enquiries. A human approves prices, discounts, availability and bookings. Use client-approved facts only; escalate uncertainty and sensitive requests. Respect opt-outs and communication preferences.

## Important
A published website is not a live automation service. Production delivery requires client-owned accounts, credentials, channel approvals, CRM integration, testing, monitoring and an agreed data-processing arrangement.
