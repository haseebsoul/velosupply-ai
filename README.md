# VeloSupply AI — Stateless Prototype

VeloSupply AI is a Pakistan-first hardware commerce and fulfilment workspace. This branch packages the product as a **browser-only prototype** so the storefront, roles and workflows can be reviewed before reconnecting any live infrastructure.

## Run it on Windows

Install Node.js 20 or newer, then open PowerShell in the extracted project folder:

```powershell
npm run setup
npm run dev
```

Open **http://localhost:5173**.

The default start command runs only the Vite frontend. It does not start Express, connect to MongoDB Atlas, read backend credentials, or contact any application API. No backend environment file is required.

## What is included

- **500 sample product listings** across 24 categories, with 500 distinct product image URLs, product cards, detail view, search, filtering, sorting and progressive loading.
- A cart and checkout walkthrough that adds a sample order to the current browser session.
- Four role views: **Buyer, Operations team, Deliverer and Administrator**.
- Role-specific navigation and demo workspace screens for orders, inventory, hub network, stock alerts, deliveries, reports, team/access, activity and account settings.
- Zod validation on the demo registration and checkout forms.
- Warm alabaster / white / navy / terracotta visual system, responsive layouts and reduced-motion support.
- The existing landing image slots under `frontend/public/images/landing/`.

## Enter the demo

On the sign-in page choose a role. For quick access, select **Continue with sample ...**. Alternatively, enter any valid email and any non-empty demo password.

You can also create a profile from the registration screen. Buyer is open; the other role forms accept the prototype-only key:

```text
DEMO-STAFF-ACCESS
```

This key is not secure and must never be reused in a real system. Switching roles in the workspace is a visual evaluation control, not an authentication action.

## Stateless means stateless

All interactive records live only in React memory in the current tab. Refreshing the page resets the cart, demo orders, stock adjustments, role/session and toast messages. No localStorage, sessionStorage, cookies, database writes, API calls, WebSocket connection or external transaction is used by the prototype.

The original Express/Zod/JWT/MongoDB backend source remains in `backend/` for later integration, but it is **not launched** by the default commands.

The integrated developer workflow is retained separately:

- `npm run setup:integrated` — install frontend and backend dependencies.
- `npm run dev:integrated` — start the original frontend + backend launcher.
- `npm run check:integrated` — run backend tests, palette guard and frontend build.

Do not use the integrated workflow while evaluating this stateless prototype.

## Product pictures and sample data

The 500 product listings are generated from the [DummyJSON](https://github.com/Ovi/DummyJSON) sample catalogue. Product images are mapped to 24 category-specific local asset slots under `frontend/public/images/products/` so product cards, cart, product details and inventory use the same category image and do not fall back to one generic battery placeholder. These photo slots are reserved for curated Adobe Stock product photography; files are added after the exact Stock assets are licensed and downloaded. Until that licensing step is completed, the UI displays a clean category-specific fallback instead of a broken or unrelated image.

The DummyJSON sample data is MIT licensed. Its license notice is included in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt). Adobe Stock photos carry their own applicable license terms. More details are in [docs/PROTOTYPE_DATA.md](docs/PROTOTYPE_DATA.md).

Names, prices in PKR, stock levels, suppliers, hub assignments, ratings displayed in the generated catalogue, orders, customer identities, performance charts, alerts and activity entries are sample data. They are not real offers, verified inventory, actual supplier commitments, customer records or measured operating performance.

## Karachi pilot and safety boundaries

- `HUB-KHI` is labelled **proposed / unverified**. Other hub locations and their capacity figures are demonstration fixtures.
- There is no payment gateway, escrow custody, bank transfer, JazzCash, Easypaisa, Raast or card charge.
- There is no courier booking, live tracking, independent proof of delivery, CNIC/NADRA check, email verification, live FX feed or official FBR tariff source.
- "Delivered", inventory, GMV, SLA and reliability indicators in the screens are simulated.
- This is a UI/product evaluation build, not a production deployment or a pilot-readiness sign-off.

See the existing [real vs simulated behaviour](docs/REAL_VS_SIMULATED.md) and [external dependencies](docs/EXTERNAL_DEPENDENCIES.md) notes for the original integration boundaries.

## Build

```powershell
npm run build
npm run check
```

`npm run build` runs the TypeScript project build and Vite production build. `npm run check` also verifies the 500 product records, 500 distinct image URLs, 24 categories and the shared palette rule.
