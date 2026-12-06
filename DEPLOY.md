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

## 6. Frontend on Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → Create → **Pages** → connect the
   same GitHub repo.
2. Settings:
   - **Framework preset**: Vite
   - **Root directory**: `web`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. **Environment variables** (both Production and Preview):
   - `VITE_API_URL` = `https://your-api.onrender.com` (no trailing slash)
4. Deploy, then **Custom domains** → add your domain. Cloudflare already runs your
   DNS, so it wires itself up.

`web/public/_redirects` is already in the repo. It sends every path to
`index.html` so that refreshing on `/saree/abc` does not 404.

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

## Running it on your own computer

```bash
# terminal 1
cd server
cp .env.example .env        # then fill in the real values
npm install
npm run dev                 # http://localhost:4000

# terminal 2
cd web
echo "VITE_API_URL=http://localhost:4000" > .env.local
npm install
npm run dev                 # http://localhost:5173
```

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
