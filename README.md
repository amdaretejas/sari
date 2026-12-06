# Kappat — sarees online

<https://kappat.in>

An online saree marketplace where offline shop owners list their stock, customers buy
with UPI, and the platform collects the payment and settles with the shop.

## Layout

```
server/   Node + Express + MongoDB API   → Render
web/      React + Vite single page app   → Cloudflare Pages
DESIGN.md Design system and screen specs
DEPLOY.md Step-by-step go-live guide
```

One React app serves three areas:

| Path      | Who it is for | What they do |
|-----------|---------------|--------------|
| `/`       | Customers     | Browse, inspect, buy, pay by UPI, track the order |
| `/seller` | Shop owners   | List sarees with photos, see their orders and their money |
| `/admin`  | You           | Approve shops, verify payments, move orders along, pay shops |

## How the money works

1. Customer pays **your** UPI ID the full amount.
2. They enter the UPI reference number; the order sits as *payment being checked*.
3. You confirm the money arrived in `/admin/orders`. The order is confirmed and
   the customer is emailed.
4. `/admin/payouts` shows what you owe each shop, net of your commission.
   You pay them by UPI and mark it settled.

Commission is per shop (default 10%, editable in `/admin/shops`). All money is
stored as whole paise; prices and commission are always recomputed on the server
from the database, never trusted from the browser.

> **Before real trade:** collecting customer money into your own account and
> forwarding it to third-party sellers is payment-aggregator activity under RBI
> rules. Take professional advice, and move to a licensed split-settlement
> gateway (Razorpay Route, Cashfree Easy Split) as soon as volume justifies it.
> The payment code is deliberately isolated so that swap is small.

## Looking at it locally

Two terminals, nothing to sign up for:

```bash
cd server && npm install && npm run demo   # API + temporary database + demo sarees
cd web    && npm install && npm run dev    # http://localhost:5173
```

Sign-in offers customer, shop owner and admin buttons in local mode.
Full detail in [DEPLOY.md](DEPLOY.md#looking-at-the-site-on-your-own-computer).

## Tests

```bash
cd server && npm test     # pricing, commission split, UPI link
```
