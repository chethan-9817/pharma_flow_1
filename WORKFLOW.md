# PharmaFlow workflow and demo guide

Updated: 29 November 2026. The main demonstration is discounted near-expiry purchasing.

## Start the app

```bash
npm install
npm run dev
```

Open the URL Vite prints. Keep the terminal running. Each role has its own route: `/customer`, `/chemist`, `/rider`, `/admin`, `/dealer`. `/presenter` embeds the first four roles. Use the same hostname and port in all browser-demo tabs.

On Windows, the included `Start PharmaFlow.cmd`, `pharmaflow.cmd`, and `run.ps1` provide launch shortcuts.

## Login

Each role starts with an email form. In browser demo mode, entering an existing account email selects that sample identity. In server mode, the form also requires the account password. It does not authenticate with your email provider or send an email.

| Role | Example address |
|---|---|
| Customer | `asha@pharmaflow.demo`, `ravi@pharmaflow.demo`, `meera@pharmaflow.demo` |
| Pharmacy | `chethanksks4@gmail.com` |
| Second pharmacy | `chemist-surathkal@pharmaflow.demo` |
| Rider | `rider@pharmaflow.demo` |
| Admin | `admin@pharmaflow.demo` |
| Dealer | `dealer-coastal@pharmaflow.demo` |

Open **Login addresses** for sample addresses. Offline users can also expand **Demo accounts** for up to three shortcuts. Additional seeded accounts remain accessible through their mapped email: remove `u-` from the seed ID and append `@pharmaflow.demo`, except for the primary pharmacy address above.

Use the account pill at the bottom to sign out. An email belonging to another role cannot select an account in the current portal. A returning signed-in tab goes directly to its dashboard.

## Main demo: near-expiry products

1. Open the pharmacy portal and enter `chethanksks4@gmail.com`.
2. Review expiry alerts. Eligible batches come first and the earliest expiry is prioritised. Expand the queue when needed.
3. Review the suggested customer price and store proceeds, then put an eligible batch on Eco-Sale.
4. Open the customer portal with `asha@pharmaflow.demo` and select Deals. The listing appears through shared state updates.
5. Add the batch to the cart and complete checkout. Prescription items require the existing review flow.
6. In the pharmacy dashboard, approve a valid prescription when required and pack the order.
7. Sign in to the rider portal, go online, accept the mission, collect it, and complete delivery with the customer's OTP.
8. Review delivered orders and recovered revenue in the admin portal. Explain that demo payments are recorded, not transferred.

To enter additional stock, use Add inventory: scan a barcode, type a barcode, or choose a product. Barcode presets support demonstrations without a camera. Confirm batch, expiry, and quantity before saving. Spreadsheet import is not implemented.

## Customer search

Type a brand or salt. Results filter immediately. Click the search icon button or press Enter to search across all aisles. Clear filters restores the catalogue after an empty result.

## Pooled bulk orders and dealer negotiation

Two approved pharmacies request the same item. Admin opens the pool for quotes with a target and ceiling. A dealer submits an asking price, floor, and delivery time. Admin starts negotiation, reviews or replays the agents' conversation, and awards an agreed quote. Delivery adds stock to the requesting stores. The admin and stores then record their respective payments.

Agents are offline rules, not language models. A quote outside acceptable bounds may never reach agreement. Ranking includes delivery time and dealer rating; the admin retains the award decision.

## Returns and sponsorship

Medicine returns supports demo donation and disposal workflows with pickup and pharmacist review. Sponsorship is available for eligible OTC batches. These are prototype flows requiring operational review; do not represent household returns as approved for redistribution. Blood donation booking is absent from the current UI.

## Server mode

```bash
# Terminal 1
npm run server
# Terminal 2
npm run dev:server
```

The API defaults to `http://localhost:8787`. Vite proxies API and WebSocket traffic. The initial sample password is `pharmaflow`, unless `PHARMAFLOW_DEMO_PASSWORD` was set when credentials were first created. This is a demo application password, not your Gmail password.

For a single server serving built pages, run `npm run build:server` followed by `npm run server`. SQLite defaults to `data/pharmaflow.db`. Passwords already stored in that database are not changed by modifying the initial-password setting.

## Developer workflow

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:e2e:server
npm run test:e2e:pwa
```

Playwright uses the browser specified in its configuration. Server-mode and PWA suites use separate configurations. Prefer small commits with an accurate description of the change and the checks performed.

## Troubleshooting

| Symptom | Action |
|---|---|
| Site cannot be reached | Start the server and open its printed URL; keep its terminal open |
| Port already occupied | Choose another port, for example `npm run dev -- --port 5175` |
| Account not found | Check the portal and its sample address; arbitrary addresses do not register accounts |
| Incorrect password | Use the configured application password, not your email password |
| Login throttled | Wait for the limiter's timeout before retrying |
| Tabs do not share changes | Use the same origin in browser mode, or use server mode across devices |
| Old user already logged in | Sign out with the account pill before testing the login page |
| Empty rider dashboard | Pack an order or create a pickup, then go online and accept it |
| Time travel changed the state | Reset demo only when you intend to discard demonstration events |

See [ARCHITECTURE.md](ARCHITECTURE.md) for the implementation and [TODO.md](TODO.md) for remaining work.
