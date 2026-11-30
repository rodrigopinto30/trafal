#!/usr/bin/env bash
# Uploads what the games server builds (worker, gateway and the shared upload rules) and starts it with Docker Compose.
#   deploy/games-server/deploy.sh root@<ip>
# It sends the files as they are in this working copy. The settings and keys stay on the server (/opt/tradfal/.env).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

target="${1:?Uso: deploy/games-server/deploy.sh root@<ip>}"
paths=(
  package.json pnpm-workspace.yaml pnpm-lock.yaml .dockerignore
  apps/gateway/package.json apps/gateway/src
  worker/requirements.lock worker/src
  packages/shared/upload-rules.json
  docker/gateway.Dockerfile docker/worker.Dockerfile
  deploy/games-server
)

tar --exclude='__pycache__' -czf - "${paths[@]}" |
  ssh "$target" 'set -e; rm -rf /opt/tradfal/app.new; mkdir -p /opt/tradfal/app.new; tar -xzf - --no-same-owner -C /opt/tradfal/app.new; rm -rf /opt/tradfal/app; mv /opt/tradfal/app.new /opt/tradfal/app'

ssh "$target" 'bash -s' <<'REMOTE'
set -euo pipefail
cd /opt/tradfal
[ -s supabase-ca.crt ] || curl -fsS -o supabase-ca.crt https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt
chmod +x app/deploy/games-server/*.sh
touch .env && chmod 600 .env
if ! grep -q '^WORKER_DB_PASSWORD=' .env; then
  echo "Código subido. Faltan las claves del worker: ssh -t <servidor> /opt/tradfal/app/deploy/games-server/set-secrets.sh worker"
  exit 0
fi
compose() { docker compose -f app/deploy/games-server/compose.yml --env-file .env "$@"; }
compose up -d --build --remove-orphans
compose ps
REMOTE
