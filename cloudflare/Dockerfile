# Whole perps stack in one Cloudflare Container (build context = repo root).
# nginx :8080 routes API paths to the backend (:3000) and the rest to Next.js (:3001),
# same rules as deploy/nginx/perps.conf on the old droplet.
FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      postgresql redis-server nginx ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/* \
    && npm i -g bun@1.3.2

WORKDIR /app
COPY . .
RUN bun install --frozen-lockfile \
    && (cd packages/db && bunx prisma generate) \
    && (cd apps/web && NEXT_PUBLIC_API_URL="" bun run build)

COPY cloudflare/nginx.conf /etc/nginx/conf.d/perps.conf
RUN rm -f /etc/nginx/sites-enabled/default

ENV NODE_ENV=production \
    PORT=3000 \
    REDIS_URL=redis://127.0.0.1:6379 \
    BACKEND_QUEUE_ID=00000000-0000-4000-8000-cf0000000001 \
    INCOMING_QUEUE=backend-to-engine-broker \
    ENGINE_EVENTS_STREAM=engine-events \
    NEXT_PUBLIC_API_URL=""

EXPOSE 8080
CMD ["bash", "cloudflare/start.sh"]
