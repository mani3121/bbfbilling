# bbfBilling — BBF Burmese Food POS App

A Material Design billing application for **BBF Burmese Food** built with **React**, **TypeScript**, **Vite**, and **Material UI (`@mui/material`)**.

## Features Included

- **BBF Burmese & Asian Menu + Parcel Rules**
  - Preloaded with all 36 items from the BBF menu cards across **Starter**, **Burmese Atho**, **Banga**, **Mohinga**, **Momos (6 Pcs)**, **Chowmein**, and **French Fries**.
  - Automatic `₹10` per-item parcel packing charge when **Parcel** is selected (for eligible items, toggleable on the bill).

- **Billing Counter**
  - **Quick Billing Input**: Enter any custom item name, quantity, and unit price (`₹`) to add straight to the current bill (with optional `+ Menu` save).
  - **Quick Menu Grid**: Searchable, category-filtered starter items with one-tap add and live quantity badges.
  - **Bill Cart & Controls**: Dine-In / Parcel toggle, quantity steppers, discount (`₹`), and order notes.
  - **Cash & UPI Checkout**:
    - **Cash**: Quick denomination pills (`Exact`, `₹100`, `₹200`, `₹500`), Cash Received input, and live Change Return calculation.
    - **UPI**: Shop UPI ID display and optional UPI reference / last 4 digits field.
- **Order Token Numbers & Token Board**
  - Sequential daily token numbers (`#001`, `#002`, ...) assigned automatically on each completed bill.
  - Live Token Board grouped by **Preparing**, **Ready for Pickup**, and **Served** with one-tap status updates.
  - Printable thermal-style **Bill & Order Token Slip** modal.
- **Daily Share & Day Summary**
  - Total daily sales, Cash collection (`₹` and `%`), UPI collection (`₹` and `%`), and average bill value.
  - Configurable **Daily Share Split** slider (e.g., `70%` Shop Counter / `30%` Partner or Stock Reserve) with Cash/UPI breakdown.
  - One-click **Share Daily Report** (copies WhatsApp-ready summary), **Export CSV**, **Print**, and **Start Fresh Day** (resets tokens back to `#001`).
  - All data persists locally in `localStorage`.

## Run Locally

```bash
cd d:\bbfBilling
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```
