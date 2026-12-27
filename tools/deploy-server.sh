#!/usr/bin/env bash
# Build the site and copy it to a private server running deploy/server/.
#
# Usage: tools/deploy-server.sh user@host [remote-dir]
#   remote-dir defaults to /opt/sadlerfarms (must already hold .env, see
#   deploy/server/README.md). Uses your normal ssh setup for that host.
set -euo pipefail

host="${1:?usage: tools/deploy-server.sh user@host [remote-dir]}"
dir="${2:-/opt/sadlerfarms}"
case "$dir" in /?*) ;; *) echo "remote-dir must be an absolute path" >&2; exit 1 ;; esac

cd "$(dirname "$0")/.."
SITE_SHA="$(git rev-parse HEAD)" npm run build

ssh "$host" "mkdir -p '$dir/site'"
rsync -az --delete dist/ "$host:$dir/site/"
rsync -az deploy/server/Caddyfile deploy/server/docker-compose.yml "$host:$dir/"
ssh "$host" "cd '$dir' && docker compose up -d && docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile"

echo "Deployed $(git rev-parse --short HEAD) to $host:$dir"
