# NMC — Binary MLM + E-commerce Platform

Unani · Ayurveda · Agro — a hybrid Binary MLM + E-commerce platform.

## Stack
- **Frontend:** React 18 + Vite + Tailwind CSS v4 (dark/light theme, fully responsive — mobile/tablet/desktop)
- **Backend:** Node.js + Express (REST API, single monolith service)
- **Database:** MongoDB + Mongoose ODM
- **Scheduled jobs:** node-cron (weekly matching income, level sponsor income, leader rank, reward processing)

## Project structure
```
nmc-platform/
├── frontend/          React + Vite + Tailwind storefront + distributor dashboard
└── backend/
    └── src/
        ├── models/    Mongoose schemas (User, Wallet, Product, Order, ...)
        ├── seed/      seed.js — populates categories/packages/rank config
        └── ...        controllers, routes, cron
```

## Getting started

### 1. MongoDB
Install and run MongoDB locally (or use MongoDB Atlas):
```bash
mongod --dbpath /path/to/data
```
No manual schema creation needed — Mongoose creates collections on first write.

### 2. Backend
```bash
cd backend
cp .env.example .env    # set MONGO_URI + JWT_SECRET
npm install
npm run seed              # populates categories, packages, rank/level config
npm run dev                # http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```
The frontend currently ships with **mock product data** in `src/data/products.js`
so the storefront works standalone. To go fully live, point `ProductCard`,
`Shop.jsx`, and `Home.jsx` at `GET /api/products` via `src/api.js` instead —
the backend endpoint already exists and returns the same shape.

## Data model notes (MongoDB)
- IDs are Mongo `ObjectId`s (24-char hex strings) — the frontend/API contracts use them as opaque strings.
- The binary tree is stored **inline on the `User` document** (`parentId`, `position`, `leftChildId`, `rightChildId`) rather than a separate join table — simpler reads for a tree that's always traversed from a user outward.
- Order line items are **embedded** in the `Order` document (no separate `order_items` collection) since they're always read/written together with the order.
- Checkout and the weekly cron currently run as **sequential writes**, not a multi-document transaction — this keeps the app compatible with a standalone `mongod`. If you deploy MongoDB as a **replica set** (recommended for production), wrap `placeOrder` and `processUserMatching` in `mongoose.startSession()` / `session.withTransaction()` for full atomicity.

## What's implemented

**Frontend**
- Responsive storefront: hero, categories (Unani/Ayurveda/Agro), product grid, filters/search, product detail, cart drawer, checkout flow
- Dark/light theme toggle (persisted, respects system preference)
- Auth pages (login/register with sponsor ID + placement side for distributor signup)
- Distributor dashboard: BV wallet, income wallet, weekly matching income, binary leg BV, rank, binary tree preview, income history

**Backend**
- JWT auth (register with binary-tree BFS placement under sponsor, login, me)
- Products/categories CRUD (admin-only writes)
- Cart, checkout → order creation, BV credit on purchase, stock deduction
- Wallets (BV + income), BV/income transaction history, withdrawal requests
- Binary tree read API + dashboard summary
- Franchise management (admin) + franchise stock/orders (franchise role)
- Stock/inventory: stock-in, low-stock alerts, ledger
- **Weekly cron job** (`src/cron/weeklyProcessing.js`) implementing the full
  flow from the spec: matching income (1:1, smaller-leg matched, carry-forward),
  weekly capping per package, level sponsor income (upward sponsor-tree
  traversal, admin-defined % per level), leader performance rank (1 point =
  99 BV, one-time credit, tracks `currentLeaderRankId`), and reward income
  (lifetime matching-count thresholds, one-time per rank)

## Still to build out (next steps)
- Admin panel UI (categories/products/banners/coupons/packages management)
- Franchise panel UI (assigned stock, order fulfillment, offline POS entry)
- Payment gateway integration (Razorpay/PayU) — checkout currently simulates payment
- File storage wiring for KYC docs + product images (S3/local)
- Order tracking / invoice generation UI
- Real order history + BV/income history wired into the dashboard (endpoints exist, frontend currently shows placeholders)

## Open point from the spec (needs a decision before going live)
Matching Income weekly capping — once the cap is hit, does the *excess matched
BV* carry forward, or is it simply lost (BV still matches, income for that
excess is capped)? The current cron implementation caps the **income** but
does not carry forward the excess as unmatched BV — confirm this is the
intended behaviour before production use.
