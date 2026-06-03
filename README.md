# TechCognify ERP

Professional retail ERP built with **Next.js 15** and **MongoDB Atlas**, styled like **Notion** for client demos.

## Client features included

| # | Requirement | Module |
|---|-------------|--------|
| 1 | Easy price list (cost prices on the spot) | `/price-list` |
| 2 | Customer notes & contact history | `/customers` |
| 3 | Biometric attendance | `/attendance` (WebAuthn + demo scanner) |
| 4 | Quotation create & print | `/quotations`, `/quotations/new` |
| 5 | Expired product pop-up alerts | Auto on load via `AlertProvider` |
| 6 | Low stock pop-up alerts | Auto on load |
| 7 | Personal + business expenses | `/expenses` |
| 8 | Document renewal reminders | `/documents` + pop-ups |
| 9 | Extra retail tools | Quick POS, inventory, reports, 3 locations |

## Quick start (demo without MongoDB)

Works out of the box with **in-memory demo data** — ideal for presentations.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Alert pop-ups appear on first load (expired stock, low stock, document renewals).

## MongoDB Atlas setup

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Copy connection string → create `.env.local`:

```env
MONGODB_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/techcognify_erp?retryWrites=true&w=majority
```

3. Seed demo data:

```bash
npm run seed
```

4. Restart dev server.

## Demo script for client

1. **Dashboard** — overview and quick links.
2. **Price List** — search SKU, show cost vs sell margin instantly.
3. **Customers** — select Sarah Mitchell, log a new interaction.
4. **Quotations** — create quote → Save & Print.
5. **Inventory** — show expired / low stock badges.
6. Refresh home — **pop-up alerts** queue (expiry, low stock, documents).
7. **Attendance** — select employee → Punch In (biometric animation).
8. **Expenses** — add personal vs business entry.
9. **Documents** — renewal due dates.
10. **Quick POS** — fast sale demo.

## Tech stack

- Next.js 15 (App Router)
- React 19
- Tailwind CSS 4
- Mongoose + MongoDB Atlas
- Lucide icons

## Project structure

```
src/
  app/          # Pages & API routes
  components/   # UI, sidebar, alerts
  models/       # Mongoose schemas
  lib/          # DB, demo data, utils
scripts/seed.ts # Atlas seed script
```

## Production

```bash
npm run build
npm start
```

Deploy to Vercel; set `MONGODB_URI` in project environment variables.
