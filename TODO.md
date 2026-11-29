# PharmaFlow roadmap

Updated: 29 November 2026.

## Implemented

- Customer storefront, search, aisle filters, Eco-Sale, cart and order tracking.
- Batch inventory entry, expiry eligibility, a compact prioritised alert queue, prescription review and packing.
- Rider shift controls, available and active missions, route navigation and delivery completion.
- Admin operational summaries, pharmacy approvals, network views and ledger verification.
- Pooled purchasing and rule-based dealer negotiation with conversation replay.
- Email-based role account selection; server mode adds password authentication.
- Collapsed sample-address help and up to three demo shortcuts per role.
- Browser persistence and server persistence, PWA support, and partial multilingual UI.
- Medicine return and sponsorship prototype flows. Blood booking UI removed; historical events retained.

## Next priorities

1. Validate the near-expiry buying journey with pharmacists and customers: discount, remaining shelf life, availability and order fulfilment.
2. Add spreadsheet inventory import with preview, validation and duplicate-batch handling.
3. Complete English, Kannada and Hindi coverage for newer screens.
4. Improve batch-level expiry visibility throughout the customer journey and validate purchase quantities against intended use.
5. Measure actual customer savings and pharmacy value recovered without presenting simulated figures as measured outcomes.

## Authentication and deployment gaps

- No customer registration, email ownership verification, password reset, or Google sign-in.
- Addresses currently map to seeded identities; a production account directory needs persisted, unique email records and controlled role assignment.
- Offline mode is a demonstration, not an access-control boundary.
- Shared sample passwords must be replaced with individual account provisioning for a real deployment.
- Server event sharing currently supports the demo's common dataset. Per-user data visibility, prescription access controls, and least-privilege responses need a dedicated review before real customer data is used.
- Add production backup, recovery, monitoring, deployment configuration and credential rotation procedures.

## Operations and business gaps

- Payments are recorded only; no gateway, real settlement or refunds.
- Delivery costs, service coverage, inventory reconciliation, cancellation and failed delivery operations need pilot validation.
- Medicine donation, disposal, product schedules, storage history and prescription processes require qualified operational and regulatory review.
- Household-return redistribution must not be presented as an approved consequence of a visual inspection.
- NGO fund spending and NGO account workflows are not implemented.
- Negotiation is deterministic. If an LLM is introduced, enforce prices and permissions in code and measure improvement against the existing baseline.

## Maintenance

Keep [README.md](README.md), [WORKFLOW.md](WORKFLOW.md), and [ARCHITECTURE.md](ARCHITECTURE.md) aligned with implemented behaviour. Avoid fixed test counts that become stale. Preserve seeded IDs while old event logs depend on them.
