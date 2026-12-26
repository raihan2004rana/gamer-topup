# Gamer Topup

A complete, responsive, full-stack **Game Top-Up** web application branded as **Gamer Topup**, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM (SQLite)**, and **JWT authentication**.

All prices and wallet balances are denominated in **BDT (`৳`)** with support for instant **Gamer Topup Wallet** checkout as well as manual **bKash / Nagad / Rocket** payments.

## Demo Credentials

After running the database seed (`npm run db:seed`), you can log in with:

| Role | Email | Password | Starting Wallet Balance |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@gamertopup.com` | `Admin@12345` | `৳ 5,000.00` |
| **Demo User** | `demo@gamertopup.com` | `User@12345` | `৳ 1,500.00` |

> Tip: The `/login` page includes quick **Demo User** and **Demo Admin** fill buttons for local testing.

## Features

- **Storefront (`/`, `/topup`)**: Scrolling announcement marquee (editable from Admin), 3-slide hero carousel, searchable & filterable Popular Games grid (Free Fire UID, Free Fire Membership, PUBG Mobile UC, Mobile Legends Diamonds, Valorant VP, Gift Cards), 3-step How to Order guide, Trust & Stats section, floating WhatsApp/Telegram support launcher, and sticky mobile bottom navigation.
- **Game Top-Up Checkout (`/topup/[slug]`)**: Selectable package cards with bonus tags & BDT pricing, Player UID (plus Zone/Server ID when required), Gamer Topup Wallet payment (with live balance validation) or bKash/Nagad/Rocket manual pay (with copyable number, SVG QR code, sender number & TrxID), confirmation modal, and instant order receipt.
- **Wallet & Add Money (`/wallet`)**: Live balance overview, Add Money request form (bKash / Nagad / Rocket, copy number, QR placeholder, quick amount pills, duplicate TrxID protection), Deposit Requests tracker, and Wallet Transaction History ledger.
- **User Dashboard (`/orders`, `/profile`)**: Searchable/filterable order history (Pending, Processing, Completed, Cancelled) with responsive desktop table and mobile cards, profile update, and password change.
- **Protected Admin Dashboard (`/admin`)**:
  - **Overview (`/admin`)**: Total Revenue, Pending Orders, Pending Add Money Requests, Total Users, and recent queues.
  - **Orders (`/admin/orders`)**: Update statuses (`PENDING → PROCESSING → COMPLETED / CANCELLED`) with optional admin note/code. Cancelling a Wallet-paid order **atomically refunds** the user's wallet balance.
  - **Add Money (`/admin/deposits`)**: Approve (atomically credits wallet & records a ledger entry) or Reject deposit requests with a note.
  - **Games & Packages (`/admin/games`)**: Full CRUD for games, packages, BDT prices, bonus tags, and stock/active toggles.
  - **Site Settings (`/admin/settings`)**: Edit announcement text/toggle, bKash/Nagad/Rocket numbers & types, WhatsApp/Telegram URLs, support email, and hours.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Next.js Route Handlers (`/api/**`), Server Components, Zod validation
- **Database**: Prisma ORM v6 + SQLite (`prisma/dev.db`)
- **Authentication**: Stateless HS256 JWT (`jose`) stored in `HttpOnly`, `SameSite=Lax` cookies with `bcryptjs` password hashing and RBAC (`USER` / `ADMIN`)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   `.env` is pre-configured for local SQLite development (see `.env.example` for production keys):
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="replace-with-a-strong-random-secret-key"
   ```

3. **Generate Prisma client, push schema & seed sample data**
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Useful Scripts

- `npm run dev` — Start Next.js dev server
- `npm run build` — Generate Prisma client & build production bundle
- `npm run start` — Start production server
- `npm run db:push` — Sync Prisma schema with SQLite
- `npm run db:seed` — Seed games, packages, demo accounts & sample orders (idempotent)
- `npm run db:reset` — Force-reset database and re-seed
- `npm run db:studio` — Open Prisma Studio GUI
