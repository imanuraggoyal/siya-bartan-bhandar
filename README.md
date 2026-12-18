# Siya Bartan Bhandar — website starter

A responsive React + Vite business website for a utensil and kitchenware shop, with retail and wholesale enquiry sections. Designed to deploy on Vercel.

## Run locally

1. Install Node.js (LTS): https://nodejs.org/
2. Open this folder in VS Code or a terminal.
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Deploy to GitHub + Vercel

1. Create a public GitHub repository named `siya-bartan-bhandar`.
2. Upload/push all files in this folder to the repository.
3. Sign in at https://vercel.com/ and choose **Add New → Project**.
4. Import the GitHub repository.
5. Vercel should detect Vite automatically. Use:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
6. Select **Deploy**. Vercel will provide a preview URL.

## Before sharing the site publicly

Update the following in `src/main.jsx`:

- Add the actual shop phone / WhatsApp number to the `waLink` function. Use country code + number without `+`, spaces or dashes. Example format: `919876543210`.
- Replace the placeholder store address with the full shop address.
- Confirm the trademark wording. The brief said “trademark in ML”; this is currently shown as a note to confirm, not as a verified registration claim.
- Replace illustrative product photos with actual shop/product photos.
- Add real product names, availability, prices and delivery/pickup details before accepting orders.

## Current scope

This is a launch-ready **catalogue and enquiry website**, not a checkout system. Product enquiries open WhatsApp, but the WhatsApp destination is not configured until you add the shop number. There is no cart, payment collection, customer login or order database yet.
