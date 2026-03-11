# POS UI

Simple React + Vite + Tailwind frontend for a POS system. Connects to the backend at `http://localhost:60748` using the API paths you provided.

Quick start:

1. Install dependencies

```bash
npm install
```

2. Start dev server

```bash
npm run dev
```

Credentials (hard-coded):
- Username: `admin`
- Password: `1234`

Notes:
- Barcode lookup uses `GET /Product/GetProductById?prd_barcode=`
- Checkout will call `Invoice/InvoiceHeader`, `Invoice/AddproductToInvoice` per item, then `Invoice/PrintInvoice`

Dev preview tip:
- If you haven't installed dependencies or built Tailwind yet, the app now includes a Tailwind CDN fallback so styles show up immediately. For full production styles, run `npm install` and `npm run dev` to use the local build.
