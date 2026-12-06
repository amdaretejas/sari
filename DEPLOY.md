# Going live

Four accounts, about an hour. Do them in this order — each step needs something
from the one before it.

---

## 1. MongoDB Atlas (the database) — free

1. Sign up at <https://www.mongodb.com/cloud/atlas>, create a **free M0 cluster**.
   Pick the region closest to your customers (Mumbai: `ap-south-1`).
2. **Database Access** → Add New Database User. Username and a long password.
   Save the password; you cannot see it again.
3. **Network Access** → Add IP Address → **Allow access from anywhere**
   (`0.0.0.0/0`). Render does not give you a fixed IP, so this is required.
4. **Connect** → Drivers → copy the connection string. It looks like:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   Put `/saree` before the `?` so it uses a named database:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/saree?retryWrites=true&w=majority`

This is your `MONGODB_URI`.

---

## 2. Cloudinary (photos and video) — free tier is plenty to start

1. Sign up at <https://cloudinary.com>.
2. Dashboard shows **Cloud name**, **API Key**, **API Secret**. Copy all three.

These are `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

> The API secret stays on the server only. The browser gets a short-lived
> signature instead, so nobody can upload to your account from outside the site.

---

## 3. Brevo (emails) — free tier covers 300 emails a day

1. Sign up at <https://www.brevo.com>.
2. **SMTP & API** → **API Keys** → Generate a new API key. That is `BREVO_API_KEY`.
3. **Senders & Domains** → add your domain and add the DNS records Brevo gives you
   to Cloudflare. Until the domain is verified, order emails will land in spam.
4. `MAIL_FROM_EMAIL` must be an address on that verified domain.

---

## 4. Google sign-in

1. <https://console.cloud.google.com> → create a project.
2. **APIs & Services** → **OAuth consent screen** → External → fill in app name,
   support email, your domain. Publish it (while in Testing, only test users can
   sign in).
3. **Credentials** → Create Credentials → **OAuth client ID** → **Web application**.
4. Under **Authorised JavaScript origins** add, exactly, with no trailing slash:
   - `http://localhost:5173`
   - `https://yourdomain.com`
   - `https://www.yourdomain.com`
   - your `*.pages.dev` preview URL
5. Leave **Authorised redirect URIs** empty — this site uses Google's one-tap
   script, which does not redirect.
6. Copy the **Client ID**. That is `GOOGLE_CLIENT_ID`.

> Every time you add a new domain you must come back and add it here, or sign-in
> silently stops working on that domain.

---

## 5. Backend on Render

1. <https://render.com> → New → **Web Service** → connect the GitHub repo.
2. Settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
   - Instance type: Free works for testing. **Move to the paid Starter plan before
     taking real orders** — the free instance sleeps after 15 minutes and the first
     visitor then waits ~50 seconds for a cold start.
3. **Environment** → add every variable from `server/.env.example` with your real
   values. `CORS_ORIGINS` must list your site's domains, comma separated,
   no trailing slashes:
   `https://yourdomain.com,https://www.yourdomain.com,http://localhost:5173`
4. Deploy. When it is live, open `https://your-api.onrender.com/health` — it must
   return `{"ok":true}`.

---

## 6. Website on Cloudflare

Cloudflare now deploys static sites as a Worker with assets, not as classic
Pages. The repo already carries `web/wrangler.jsonc`, so the settings come from
the file rather than from you.

1. Cloudflare dashboard → **Workers & Pages** → Create → **Import a repository**
   → pick `amdaretejas/sari`.
2. Settings:
   - **Root directory**: `web`
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
3. **Variables and Secrets** → add, for Production and Preview:
   - `VITE_API_URL` = `https://your-api.onrender.com` (no trailing slash)
4. Deploy, then **Custom domains** → add `kappat.in`. Cloudflare already runs
   your DNS, so it wires itself up.

`wrangler.jsonc` sets `not_found_handling: "single-page-application"`, which is
what makes refreshing on `/saree/abc` work instead of returning 404.

**`VITE_API_URL` is not optional.** The build fails on purpose if it is missing,
because a site built without it looks fine and then says "We could not reach the
shop" on every page. Deploy the Render API first and use its address here.

**Attaching `kappat.in`.** Your nameservers already point at Cloudflare, but if
the domain still shows a parked page then DNS is pointing somewhere else. Open
the Worker → **Settings** → **Domains & Routes** → **Add** → **Custom domain** →
`kappat.in`, and again for `www.kappat.in`. Cloudflare replaces the old record
itself; delete any leftover A or CNAME for `@` or `www` that points at a parking
or hosting service.

> Do **not** add a `_redirects` file with `/* /index.html 200`. That was the
> old Pages way. Under Workers assets it is read as a redirect that points at
> itself, and the deploy fails with "Infinite loop detected in this rule".

---

## 7. Make yourself the admin

1. In Render, set `ADMIN_EMAILS` to your Google account's email address.
2. Redeploy the backend.
3. Open your site, sign in with that Google account, then go to
   `https://yourdomain.com/admin`.

If you signed in before setting `ADMIN_EMAILS`, sign out and in again — the role
is granted at sign-in.

---

## 8. Check the whole flow before telling anyone

Do this with real accounts, in this order:

1. Sign in as a shop owner from a **different** Google account → `/sell` → register.
2. From your admin account → `/admin/shops` → approve that shop.
3. As the shop owner → `/seller/new` → add one saree with all six photos → publish.
4. As a customer (a third account, or an incognito window) → buy it.
5. Pay the small amount to your own UPI ID for real, enter the reference number.
6. As admin → `/admin/orders` → check your bank, then press **I found this payment**.
7. Confirm the customer gets the confirmation email.
8. `/admin/payouts` → pay the shop owner → **Mark as paid**.

Only after all eight steps work should you give the link to a real customer.

---

## Looking at the site on your own computer

Nothing to sign up for and nothing to configure. You need two terminals.

**Terminal 1 — the API and a temporary database**

```bash
cd server
npm install
npm run demo
```

It starts a throwaway database inside itself, fills it with 12 demo sarees from
two demo shops, and prints `Demo API ready`.

**Terminal 2 — the website**

```bash
cd web
npm install
npm run dev
```

Open **<http://localhost:5173>**.

### Looking around

Google sign-in is not set up locally, so **Sign in** shows three buttons instead:

| Button | Takes you to |
|---|---|
| Look around as a customer | Buy a saree, pay, enter a UPI reference, track the order |
| Open the shop owner panel | Add a saree with photos, see orders and your money |
| Open the admin panel | Approve shops, verify payments, pay shop owners |

Try this path to see the whole business in five minutes:

1. Browse the home page, open any saree, **tap a photo to magnify it**.
2. Buy now → Place order → you reach the UPI payment screen with a live QR.
3. Type any 12 digits as the reference and press **I have paid**.
4. Sign out → sign in as **admin** → Orders and payments → **I found this payment**.
5. Payouts → see what the shop is owed after your commission.

### Things that will not work locally

- **Photo upload** in the seller panel needs Cloudinary. The demo sarees use
  placeholder photographs, so the layout and feel are real but the pictures are
  not sarees. Add your Cloudinary keys (step 2 above) to upload real ones.
- **Emails** need Brevo. Orders still work; no email is sent.
- **The UPI QR** is a real, scannable QR, but it points at a dummy UPI id.
- Everything is wiped when you stop Terminal 1. That is deliberate.

### If something goes wrong

**"We could not reach the shop" on the home page.** Terminal 1 is not running, or
you started Terminal 2 before Terminal 1. Stop both, start Terminal 1 first, wait
for `Demo API ready`, then start Terminal 2.

**Ports.** You do not need to pick one. The API takes the first free port from
4000 upwards and writes it to `.demo-port`; the website reads that file. If you
had the site open before, **close both terminals and start again** so the website
picks up the new port.

---

## Switching from demo data to your own

Once you have the accounts above, you stop using `npm run demo` and run the real
thing against your own database.

1. Open `server/.env` — it is already there, with every value blank and a comment
   above it saying exactly where to get it. Fill it in and save.
2. Put the demo sarees into your real database so the site is not empty:
   ```bash
   cd server
   npm run seed
   ```
   This refuses to do anything if the database already has products, so it can
   never overwrite real stock.
3. Run it for real:
   ```bash
   # terminal 1
   cd server
   npm run dev

   # terminal 2
   cd web
   npm run dev
   ```

Now Google sign-in, photo upload and emails all work, exactly as they will on the
live site. Delete the demo sarees from the seller panel when you have real ones.

---

## Costs when you start

| Service | Free tier | When you must pay |
|---|---|---|
| MongoDB Atlas | 512 MB | Around 50,000 products |
| Cloudinary | 25 GB storage, 25 GB/month bandwidth | ~2,000 sarees with 6 photos each |
| Brevo | 300 emails/day | ~150 orders/day |
| Render | 750 hours/month, sleeps when idle | **Immediately** — pay $7/month before real orders |
| Cloudflare Pages | Unlimited bandwidth | Not for a long time |

Budget about **₹600/month** at the start, almost all of it Render.
