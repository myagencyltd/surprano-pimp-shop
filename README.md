# Surprano Pimp Shop

Web app where customers send clothes for upcycling. They sign in, upload one photo per item, pick a tie-dye (₦3,000) or
batik (₦5,000) design for each, choose free drop-off or pickup and delivery priced by area, then pay.

Plain HTML, CSS and JavaScript, with no build step. Open it through any web server.

## Two versions

- **Preview** (now): `js/config.js` has no Supabase details. Accounts and orders stay in the visitor's browser and payment is pretend.
- **Live**: real accounts, private photo storage, orders in a database and Paystack payments. This part is written but has not been run against real Supabase and Paystack accounts yet.

## Before launch

1. Confirm the delivery areas and fees. The current ones are placeholders.
2. Add the collection centre address and opening hours in `js/config.js`.
3. Check with the designers that every listed design can be made.

## Going live

1. Create a Supabase project. In SQL Editor, run `supabase/schema.sql`.
2. In Authentication > URL Configuration, set the Site URL and Redirect URL to the web address of this app.
3. In Edge Functions > Secrets, add `PAYSTACK_SECRET_KEY` (start with the `sk_test_` key) and `SITE_ORIGIN` (for example `https://shop.example.com`, with no slash at the end).
4. Deploy both functions: `supabase functions deploy checkout paystack-webhook --project-ref YOUR_REF`.
5. In Paystack > Settings > API Keys & Webhooks, set the webhook URL to `https://YOUR_REF.supabase.co/functions/v1/paystack-webhook`.
6. Put the project URL and publishable key in `js/config.js`.
7. Place a test order with a Paystack test card and check that it changes to "Payment received". Then swap in the live key.

Never put the Paystack secret key or the Supabase service role key in this repository.

## Everyday running

- Move an order along: Supabase > Table Editor > orders, change `status` (`received`, `with_designer`, `finishing`, `ready`, `completed`). The customer sees it on their order page.
- Change delivery fees: Table Editor > `delivery_zones`.
- Change design prices: `js/config.js` **and** `supabase/functions/checkout/index.ts`.
- Add a design: `img/designs/`, `js/data.js` **and** the `DESIGNS` list in `supabase/functions/checkout/index.ts`.
