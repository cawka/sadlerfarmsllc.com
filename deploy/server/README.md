# Private deployment on your own server

Serves the built site with a password (HTTP Basic Auth) and automatic HTTPS,
using Caddy in Docker. Works on any Linux box with Docker: a VPS (SSDNodes,
DigitalOcean, ...) or a home server.

## One-time setup on the server

1. Install Docker with the compose plugin.
2. Point a DNS name at the server, e.g. an A record
   `preview.sadlerfarmsllc.com` -> server IP (in Cloudflare: "DNS only",
   grey cloud). Open ports 80 and 443.
3. Create the folder and settings:
   ```
   sudo mkdir -p /opt/sadlerfarms && sudo chown $USER /opt/sadlerfarms
   ```
   Copy `.env.example` from this folder to `/opt/sadlerfarms/.env` and fill
   it in. Make the password hash with:
   ```
   docker run --rm caddy:2.10-alpine caddy hash-password --plaintext 'the-password'
   ```

## Deploy (from your Mac)

```
tools/deploy-server.sh user@server
```

It builds the site, copies `dist/` and the Caddy files to
`/opt/sadlerfarms`, and starts or reloads Caddy. Run it again for every
update. The footer shows the deployed commit.

## Home server notes

Caddy needs ports 80/443 forwarded from the router for its certificate. If
that is not possible (no public IP, CGNAT), run a Cloudflare Tunnel instead
and drop the ports from `docker-compose.yml`; ask and the config can be
adjusted.

## Changing the password

Make a new hash, put it in `.env`, then on the server:
`cd /opt/sadlerfarms && docker compose up -d --force-recreate`.
