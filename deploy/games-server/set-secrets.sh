#!/usr/bin/env bash
# Asks for the games server's keys ON the server, so they never pass through a chat or a local file, and keeps them in
# /opt/tradfal/.env (only root can read it). From your terminal:
#   ssh -t root@<ip> /opt/tradfal/app/deploy/games-server/set-secrets.sh worker     R2 key of the worker + database password
#   ssh -t root@<ip> /opt/tradfal/app/deploy/games-server/set-secrets.sh gateway    R2 key of the gateway (read only)
set -euo pipefail

ENV_FILE=/opt/tradfal/.env
touch "$ENV_FILE"
chmod 600 "$ENV_FILE"

current() { grep -E "^$1=" "$ENV_FILE" | tail -1 | cut -d= -f2- || true; }

store() {
  local tmp
  tmp=$(mktemp)
  grep -vE "^$1=" "$ENV_FILE" > "$tmp" || true
  printf '%s=%s\n' "$1" "$2" >> "$tmp"
  install -m 600 "$tmp" "$ENV_FILE"
  rm -f "$tmp"
}

# Asks until the value has the expected shape (R2 keys are hexadecimal: 32 characters the id, 64 the secret).
ask_hex() {
  local name=$1 label=$2 length=$3 value
  while true; do
    read -rsp "$label: " value
    echo
    value=$(printf '%s' "$value" | tr -d '[:space:]')
    if [[ "$value" =~ ^[0-9a-f]{$length}$ ]]; then
      store "$name" "$value"
      echo "  ✔ guardada ($length caracteres)"
      return
    fi
    echo "  ✘ tiene ${#value} caracteres o letras que no corresponden; se esperaban $length (0-9 y a-f). Probá de nuevo."
  done
}

case "${1:-}" in
  worker)
    ask_hex WORKER_S3_ACCESS_KEY_ID "Access Key ID del token tradfal-worker" 32
    ask_hex WORKER_S3_SECRET_ACCESS_KEY "Secret Access Key del token tradfal-worker" 64
    if [ -z "$(current WORKER_DB_PASSWORD)" ]; then
      store WORKER_DB_PASSWORD "$(openssl rand -hex 24)"
    fi
    echo
    echo "Último paso: en Supabase → SQL Editor → New query, pegá esta línea y tocá Run (habilita al worker a entrar a la base):"
    echo
    echo "  alter role game_worker with login password '$(current WORKER_DB_PASSWORD)';"
    echo
    ;;
  gateway)
    ask_hex GATEWAY_S3_ACCESS_KEY_ID "Access Key ID del token tradfal-gateway" 32
    ask_hex GATEWAY_S3_SECRET_ACCESS_KEY "Secret Access Key del token tradfal-gateway" 64
    ;;
  *)
    echo "Uso: set-secrets.sh worker | gateway" >&2
    exit 2
    ;;
esac
