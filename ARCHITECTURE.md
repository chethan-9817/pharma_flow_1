# PharmaFlow architecture

Updated: 29 November 2026.

## Product focus

Eco-Sale is the primary journey: a pharmacist identifies an eligible batch approaching expiry, lists it at a discount, and a customer buys it through PharmaFlow. Delivery, inventory, returns, and pooled purchasing support this workflow.

## Application structure

| Area | Responsibility |
|---|---|
| `src/App.tsx` | Role routes and the four-pane presenter |
| `src/components/RoleGate.tsx` | Role session, login page, and logout |
| `src/components/ServerLogin.tsx` | Email form, server password form, errors, and sample addresses |
| `src/lib/accountEmail.ts` | Stable seeded-account email mapping and normalized lookup |
| `src/roles/customer` | Storefront, Eco-Sale, cart, orders, medicine returns |
| `src/roles/chemist` | Inventory entry, expiry queue, prescription review, packing, bulk requests |
| `src/roles/rider` | Shift status, missions, route navigation, completion |
| `src/roles/admin` | Operations summary, pharmacy approvals, orders, bulk purchasing, audit |
| `src/roles/dealer` | Quotes, negotiation results, delivery |
| `src/domain` | Events, reducer, handlers, rules, selectors, ledger |
| `src/store` | Zustand state, persistence, cross-tab or server transport |
| `src/seed` | Sample users, stores, catalogue, batches, and starting date |
| `server` | Hono API, SQLite, passwords, tokens, event storage, WebSocket |

## State and event flow

A screen dispatches an event with the acting user ID. Domain handlers check role permissions and business rules before producing the next state. Accepted events enter a SHA-256 hash-chained log. Selectors derive stock views, alerts, orders, and metrics from state. Replaying the log rebuilds the application state.

The hash chain supports integrity checks; it is not a blockchain or an independent proof that an operator cannot rewrite data.

## Two execution modes

| Behaviour | Browser demo | Server mode |
|---|---|---|
| Start | `npm run dev` | `npm run server` plus `npm run dev:server` |
| Persistence | IndexedDB through Dexie | SQLite on the server |
| Updates | BroadcastChannel between tabs on the same origin | WebSocket |
| Login | Email selects a sample identity | Account password checked using bcrypt |
| Security boundary | None: local demonstration | Server validates credentials, tokens, actors, and domain actions |

## Email and sessions

The email form resolves an address within the current role's seeded accounts. Addresses are trimmed and compared case-insensitively. The pharmacy demo account uses `chethanksks4@gmail.com`; other accounts use their user ID without `u-`, followed by `@pharmaflow.demo`.

This mapping does not change user IDs, event history, or database credential rows. It is not a user registration directory. Server login passes the resolved user ID and password to the existing `/api/login` endpoint; changing client data cannot bypass the server password check.

Server passwords are bcrypt hashes. Successful login returns a JWT and an HttpOnly cookie. Browser tokens are associated with individual user IDs. Sessions select a user per role. Logout clears the role session and, in server mode, the relevant browser token and cookie. The login limiter throttles repeated incorrect passwords.

The offline form has no password field and explicitly identifies itself as a demo. Up to three quick accounts per role are inside a collapsed section. All existing seed identities remain available by their mapped email, preserving old data and multi-store scenarios.

## Eco-Sale rules

`src/domain/rules/ecoSale.ts` determines eligibility and suggested discounts. Eligibility includes the expiry window and enough time for the modelled course; restricted products may be blocked. Suggestions deepen closer to expiry. `ExpiryAlerts` displays eligible batches first, orders them by expiry, and initially shows three entries. Expanding shows the full queue, including blocked batches.

Customers can search by brand or salt, filter aisles, and browse Eco-Sale. Search updates as they type; submitting clears the aisle restriction and moves to results. Checkout and prescription review continue to use domain rules. These prototype rules require validation before real pharmacy operations.

## Supporting workflows

- Rider missions connect packing, collection, delivery, and pickup states. Route estimates come from the application's route model.
- Dealer and PharmaFlow agents negotiate using deterministic rules for up to three rounds. Admin awards an agreed quote; chat replay displays recorded rounds. No LLM API is used.
- Payment actions record status; there is no real payment gateway.
- Medicine returns and sponsorship remain prototype flows. Blood donation booking has been removed from the active UI; historical event types remain replayable.

## Design and accessibility

Shared primitives are in `src/components/ui.tsx`; tokens are in `src/index.css`. White surfaces, muted backgrounds, dark green banners, and restrained status colours connect the storefront and dashboards. Role layouts adapt to mobile and presenter frames. Search has readable dark text, an explicit submit button, and keyboard submission.

Translations are in `src/i18n`. Some newer login and operations text is English-only; complete translation coverage remains on the roadmap.

## Configuration and tests

Server settings: `PORT`, `HOST`, `PHARMAFLOW_DB`, `PHARMAFLOW_DEMO_PASSWORD`, `PHARMAFLOW_JWT_SECRET`, and `PHARMAFLOW_SECURE_COOKIE`. Credentials are created only when absent; changing the initial-password setting does not rotate existing passwords.

Use `npm test`, `npm run typecheck`, and `npm run build` for local checks. Playwright exercises customer search, role workflows, negotiation, responsive dashboards, languages, PWA, and server mode. See [WORKFLOW.md](WORKFLOW.md) for commands and [TODO.md](TODO.md) for limitations.
