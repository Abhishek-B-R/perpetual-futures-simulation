# Perps on Cloudflare Containers

Replaces the DigitalOcean droplet (pm2 + nginx). Runs on the **Social0** Cloudflare account
(wrangler profile `social0`, bound to this repo with `wrangler auth activate`).

One container runs nginx (`nginx.conf`, same routes as `deploy/nginx/perps.conf`), Redis,
backend, engine, poller and the Next.js app. It sleeps after 15 idle minutes.

```bash
cd cloudflare
npm install
npx wrangler deploy
npx wrangler secret put DATABASE_URL   # hosted Postgres (e.g. Neon); without it data resets on sleep
npx wrangler secret put JWT_SECRET     # optional, random per boot if unset (logs everyone out)
npx wrangler secret put ADMIN_SECRET
```

Boot (`start.sh`) runs `prisma migrate deploy` and the market seed every time; both are idempotent.
