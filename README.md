# Bechedaw.com 
Frontend (`bechedaw-client`)

Admin: *****

Pass: ****

A full-stack pre-owned marketplace web application built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**, supporting light/dark themes, role-based dashboards, Stripe webhook-backed checkout, and live multi-table order/bill synchronization.

- **Live Deployment:** https://bechedaw-client-ruby.vercel.app

## Key Features

- **Marketplace & Role Dashboards:** Browse listings, categories, wishlists, customer reviews, seller listing management, admin approval/rejection workflows, and dedicated Buyer, Seller, and Admin dashboards.
- **Order Lifecycle UI (`Waiting` → `Confirmed` → `Shipped` → `Received` / `Delivered`):**
  - **Seller (`Sales / Orders`):** `Waiting` (`Confirm` / `Cancel`), re-confirm support on `Cancelled`, locked `Confirmed` state with green `Ship` button, locked `Shipped` badge (`Seller shipped the product`), and final `Delivered` state (`Buyer received the product`).
  - **Buyer (`My Orders`) & Seller (`My Purchases`):** Displays a green `Received` button beside `Shipped` with the `Seller shipped the product` caption; clicking `delivered` removes the button, updates status to `Received`, and displays `Buyer received the product`.
  - **Admin (`Orders`):** Live order status synchronization with delivery captions (`Seller shipped the product` / `Buyer received the product`) without altering `Transactions` routes.
- **4-View Bill & Pay Details Sync:** Synchronizes live order status and lower delivery comments across:
  1. Admin Orders (`Pay Details`)
  2. Seller Sales & Orders (`Pay Details`)
  3. Seller My Purchases (`Bill`)
  4. Buyer My Orders (`Bill`)
- **Admin Profile & Cancelled Popover Sync:** Editable `Name`, `Phone`, `Address`, and avatar in Admin Profile (read-only `Email`) synced to the floating `Contact to your admin` popover on cancelled orders (with copyable phone and security note).

## Payment Notes

- **Stripe:** Primary card checkout with webhook-verified `paid` status.
- **SSLCommerz:** Marked as *Under Development / Coming Soon*.
- **Cash on Delivery (COD):** Intentionally omitted; order completion guards rely on `paymentStatus === "paid"`.

## Local Setup

```bash
npm install
npm run dev
```

## Verification Checklist

- Confirm `Confirmed` orders cannot be cancelled from the UI.
- Verify green `Ship` (Seller) and green `Received` (Buyer / My Purchases) transitions.
- Confirm all 4 Bill / Pay Details modals show the latest status and matching delivery comment.
- Confirm Admin Profile edits immediately reflect in the cancelled-order popover.
