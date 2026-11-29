# PharmaFlow

**Buy near-expiry pharmacy products at transparent discounts, and help pharmacies recover value from unsold stock.**

PharmaFlow is an academic prototype built around a pilot scenario in **Mangaluru, Karnataka**. It connects customers, medical stores, delivery riders, dealers, and administrators in one workflow.

## The problem

Pharmacies can have usable stock approaching expiry while customers are looking for affordable products. PharmaFlow connects them through Eco-Sale listings with batch tracking and discounted prices. Inventory, delivery, returns, and pooled purchasing support that main customer journey.

## What we are building

- **Expiry-aware inventory:** track batches and identify stock approaching expiry.
- **Eco-Sale:** offer near-expiry stock at discounted prices through the customer storefront.
- **Medicine returns:** coordinate donation and disposal requests, pickup, pharmacist review, and tracking.
- **Pooled purchasing:** combine requests from several medical stores into one bulk order.
- **Agent negotiation:** let PharmaFlow and dealer agents exchange offers, then let an administrator review and award an agreed quote.
- **Shared visibility:** connect orders, deliveries, inventory updates, and an auditable event history.

## Five connected roles

| Role | Main features | Route |
|---|---|---|
| Customer | Browse products, search and filter, view Eco-Sale offers, upload prescriptions, track orders, and request medicine returns | `/customer` |
| Chemist | Manage batches and expiry, review prescriptions, pack orders, review returns, and request bulk stock | `/chemist` |
| Rider | Accept delivery and pickup missions, view routes, and complete deliveries with OTP | `/rider` |
| Dealer | Submit bulk quotes with price limits and delivery times, view negotiations, and fulfil awarded orders | `/dealer` |
| Admin | Review stores, monitor orders, run negotiations, award bulk orders, and verify the audit ledger | `/admin` |

The `/presenter` page shows customer, chemist, rider, and admin screens together. Open `/dealer` separately for the negotiation demo.

## How agent negotiation works

Two agents represent different pricing goals: PharmaFlow seeks a competitive purchase price, while each dealer works within its quoted price range.

1. **Pool demand.** At least two approved stores request the same item.
2. **Request quotes.** The admin sets a target price and maximum purchase price.
3. **Dealer quotes.** Dealers enter an asking price, minimum price, and delivery time.
4. **Exchange offers.** The admin starts negotiation. Each pair of agents responds to previous offers for up to three rounds, respecting the buyer ceiling and dealer floor.
5. **Compare results.** Agreed quotes are ranked using price, delivery time, and dealer rating. Open **Agent conversation** to inspect or replay the exchange.
6. **Admin decides.** The admin awards an agreed quote. The dealer delivers each store's allocation, and the app records payment status.

**Implementation:** these are deterministic, rule-based agents running offline. They do not call an LLM or require an AI API key. The recommendation is the best-ranked agreed quote among those submitted, not a guarantee of the lowest market price. An administrator makes the final award.

Payment actions record the prototype's workflow; they do not transfer real money.

## Interface

The customer storefront uses a dark green hero, prominent search, product imagery, and aisle filters. Shared role screens use neutral surfaces, consistent cards, and restrained status colours. Negotiation conversations and payment details can be expanded when needed to keep the main workflow readable.

The returns interface focuses on **medicine donation and disposal**. Blood donation and appointment booking have been removed from the active UI.

- Shared styling: `src/index.css`
- Shared components: `src/components/ui.tsx`
- [Figma storefront design](https://www.figma.com/design/h7QSbAidVEjCAneN5kfPyd?node-id=15-10)

## Run locally

Install **Node.js 22 or newer** and npm. Use a recent Chrome or Edge browser.

```bash
git clone https://github.com/chethan-9817/pharma_flow_1.git
cd pharma_flow_1
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. Choose a role and enter its account email. Offline mode labels this as demo account selection. Server mode also requires a password. Keep the terminal running while you use the app.

For a specific port:

```bash
npm run dev -- --host 127.0.0.1 --port 5175 --strictPort
```

Then open `http://127.0.0.1:5175/customer`. If the port is occupied, choose another port. Use the same hostname and port in all demo tabs so they share browser data.

Windows users can also use the included `Start PharmaFlow.cmd` launcher.

### Optional server mode

Run these commands in separate terminals:

```bash
# Terminal 1: API and database
npm run server
```

```bash
# Terminal 2: frontend with API proxy
npm run dev:server
```

The API defaults to port `8787`. Server mode uses SQLite persistence and WebSocket updates; browser demo mode uses IndexedDB and cross-tab updates. See [WORKFLOW.md](WORKFLOW.md#developer-workflow) for login and configuration details.

## Email login

Every role opens an email login page. Sample login addresses and quick demo accounts are collapsed by default. Only three customer shortcuts are displayed; additional seeded users remain to preserve existing records.

| Portal | Email |
|---|---|
| Pharmacy / chemist | `chethanksks4@gmail.com` |
| Customer Asha | `asha@pharmaflow.demo` |
| Customer Ravi | `ravi@pharmaflow.demo` |
| Customer Meera | `meera@pharmaflow.demo` |
| Rider Kiran | `rider@pharmaflow.demo` |
| Administrator | `admin@pharmaflow.demo` |
| Dealer Ramesh | `dealer-coastal@pharmaflow.demo` |

In offline mode, **Continue to demo** selects the matching sample account for that role; this is not authentication. In server mode, **Sign in** checks the account password on the server. The initial demo password is `pharmaflow` unless configured differently when credentials were created. Use a separate demo password, never your email-provider password. Entering an email does not sign in to Gmail or send an OTP.

Self-registration, email verification, password recovery, and Google sign-in are not implemented. See [WORKFLOW.md](WORKFLOW.md) for account selection and [ARCHITECTURE.md](ARCHITECTURE.md) for authentication details.

## Demo for judges

### Show the customer and inventory experience

1. Open `/customer` and explore search, product categories, and Eco-Sale.
2. Open `/chemist` to show batch inventory, expiry status, and order handling.
3. Show **Medicine returns** to explain how pickups and pharmacist review fit into the workflow.

### Show agents negotiating a bulk order

1. Open `/chemist` in two tabs. Use `chethanksks4@gmail.com` and `chemist-surathkal@pharmaflow.demo` respectively.
2. Request the same item from both stores using **Bulk orders with other stores**.
3. Open `/admin`, select **Bulk orders**, and choose **Ask dealers for quotes**. Set the target and ceiling.
4. Open `/dealer`, sign in with `dealer-coastal@pharmaflow.demo`, and submit an asking price, minimum price, and delivery time.
5. Return to admin and select **Start agent negotiation**.
6. Expand **Agent conversation** and use **Replay chat** to show the exchange.
7. Explain the recommendation and award an agreed quote. If price limits do not overlap, the negotiation may finish without an agreement.

More scenarios: [WORKFLOW.md](WORKFLOW.md).

## Technology

| Layer | Tools |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| State and browser storage | Zustand, Dexie / IndexedDB, BroadcastChannel |
| Server | Hono, SQLite through `node:sqlite`, WebSocket, bcrypt, JWT |
| Validation | Zod and shared domain rules |
| Barcode and prescription capture | ZXing, Tesseract.js |
| Maps, charts, and documents | Leaflet, OpenStreetMap, Recharts, jsPDF, QR codes |
| Languages and installation | react-i18next (English, Kannada, Hindi), PWA / Workbox |
| Testing | Vitest and Playwright |

Actions are represented as events. Domain rules validate transitions, and a hash-chained event ledger supports replay and integrity checks. See [ARCHITECTURE.md](ARCHITECTURE.md) for implementation details.

## Development checks

```bash
npm run typecheck       # TypeScript checks
npm test                # Unit tests
npm run build           # Type check and production build
npm run test:e2e         # Browser workflows
npm run test:e2e:server  # Server-mode browser workflows
npm run test:e2e:pwa     # PWA browser checks
```

Browser tests require the browser configured in the Playwright configuration files. For a built preview, run `npm run build` followed by `npm run preview` and open the printed URL.

## Project scope

This is a demonstration prototype, not a production pharmacy service. Product data, prescription rules, financial records, and impact figures are demo models. Prescription OCR assists data capture; pharmacist review remains part of the workflow. Real deployment would require validated operating processes, regulatory review, and integrations for payments and fulfilment.

## Documentation

- [Workflow and demo guide](WORKFLOW.md)
- [Architecture](ARCHITECTURE.md)
- [Remaining work](TODO.md)

**Author:** Chethan K S — [@chethan-9817](https://github.com/chethan-9817)
