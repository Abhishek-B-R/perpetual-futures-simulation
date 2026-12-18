#!/usr/bin/env bash
set -euo pipefail
cd /app

redis-server --daemonize yes --save '' --appendonly no

# shortcut: no DATABASE_URL secret = throwaway Postgres inside the container, wiped
# whenever the container sleeps. Set DATABASE_URL (e.g. Neon) to keep accounts.
if [ -z "${DATABASE_URL:-}" ]; then
  PGBIN=$(ls -d /usr/lib/postgresql/*/bin | head -1)
  mkdir -p /var/lib/pg && chown postgres /var/lib/pg
  su postgres -c "$PGBIN/initdb -D /var/lib/pg -A trust -U postgres" >/dev/null
  su postgres -c "$PGBIN/pg_ctl -D /var/lib/pg -l /tmp/pg.log -o '-k /tmp -c listen_addresses=127.0.0.1' -w start"
  su postgres -c "$PGBIN/createdb -h 127.0.0.1 cex"
  export DATABASE_URL=postgresql://postgres@127.0.0.1:5432/cex
fi

rand() { head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n'; }
export JWT_SECRET=${JWT_SECRET:-$(rand)}
export ADMIN_SECRET=${ADMIN_SECRET:-$(rand)}

(cd packages/db && bunx prisma migrate deploy)
bun apps/backend/scripts/seed-markets.ts

nginx
bun apps/engine/index.ts &
bun apps/poller/index.ts &
bun apps/backend/index.ts &
(cd apps/web && exec node_modules/.bin/next start --port 3001) &

# Any process dying takes the container down so Cloudflare restarts it clean.
wait -n
exit 1
