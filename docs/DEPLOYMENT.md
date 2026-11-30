# Deployment guide

The site has not been deployed. Use this guide when you are ready on the other device. It needs a persistent Node server; static-only hosting cannot run the API/admin/database.

## Before launch

1. Confirm business spelling, contact details, WhatsApp number and address with Ripu Singh.
2. Review all seeded products in the admin area. Names/categories are inferred from reference photos; no electrical ratings are verified. Confirm image rights, especially photos with other companies' logos. Replace the unpublished IndiaMART screenshot before publishing that entry.
3. Agree product scope, prices, taxes, quotation/payment terms, delivery coverage and business privacy/retention practices. Add owner-approved content where needed.
4. Choose a domain, a host with persistent disk and HTTPS. Keep application backups separately from the hosting disk.
5. Create real admin accounts on the destination. There are no default credentials. Do not reuse a browser-test password (those are generated and discarded).

## Option A: Node service on a VPS/persistent-disk host

Use Node 24.13+ and one instance/replica. Run these from the repository root:

```sh
npm ci
cp .env.example .env
```

PowerShell: use `Copy-Item .env.example .env` instead of `cp`.

Configure `.env`, for example:

```dotenv
PORT=3000
PUBLIC_URL=https://panels.your-domain.example
DATA_DIR=/var/lib/satyam-fabrication
NODE_ENV=production
TRUST_PROXY=1
```

Replace the example domain/path. Create the data directory and grant read/write permission to the dedicated service user. Keep it outside the code checkout. Set `TRUST_PROXY=1` only if exactly one trusted reverse proxy is between the public internet and Node. Place a firewall in front of the Node port so clients cannot bypass the proxy and spoof forwarding headers.

```sh
npm run build
npm run admin:setup
npm start
```

Use a process supervisor/systemd or the hosting provider's service manager to restart the process after crashes or reboots. Set its working directory to the repository root, service user to an unprivileged user and its environment to the same values used during admin setup. Do not rely on a terminal left open.

Terminate HTTPS in your host's proxy or Caddy/Nginx, forwarding to `127.0.0.1:3000`. An illustrative Caddy configuration:

```caddyfile
panels.your-domain.example {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

Point DNS at your server, open the proxy's HTTP/HTTPS ports, replace the hostname and configure Caddy according to its official deployment instructions. The application itself speaks HTTP internally. Set `PUBLIC_URL` to the external **HTTPS** origin so secure cookies and origin checks are correct. The app rejects a non-local production origin using HTTP.

If using a platform with a managed reverse proxy and disk: configure the build command `npm ci && npm run build`, start command `npm start`, mount the disk at the absolute `DATA_DIR`, and run admin setup in the platform's console with the same environment. Set the platform replica count to one. Confirm the provider's proxy topology before setting `TRUST_PROXY`.

## Option B: Docker Compose

Requires Docker Engine/Desktop with Compose. Docker configuration is included but was not executed in the original delivery environment; validate it on the destination before publishing.

```sh
cp .env.example .env
```

For a local container test, keep `PUBLIC_URL=http://localhost:3000`, use `PORT=3000`, `TRUST_PROXY=0`. Compose sets the container's internal `DATA_DIR=/app/data`, `PORT=3000` and `NODE_ENV=production`.

```sh
docker compose up -d --build
docker compose exec web npm run admin:setup
docker compose logs --tail=100 web
```

Open `http://localhost:3000`. The host port is bound to loopback intentionally. For public deployment use a host reverse proxy, domain and HTTPS as above; update `PUBLIC_URL` to the real HTTPS origin and `TRUST_PROXY` for the actual topology, then recreate the service:

```sh
docker compose up -d
```

The `satyam-data` named volume stores the database and uploaded images independently of the image/container. `docker compose down` retains the volume. **Do not run `docker compose down -v` on a live installation unless you intentionally want to erase its data.**

Create and copy a container backup onto the host:

```sh
docker compose exec web npm run backup
docker compose cp web:/app/backups ./backups
```

Move that host backup to private off-server storage. Container backups inside `/app/backups` alone are not durable when a container is replaced. To restore, stop the web service and restore `satyam.sqlite` and `uploads/` into an empty persistent data location with ownership appropriate for the image's `node` user. Do not mix restored databases with old `-wal`/`-shm` files. Use a temporary helper container or the destination host's volume tooling; verify the intended volume before copying anything.

## Production checks

- `/api/health` returns `{"status":"ok"}`.
- Open public pages, panel detail and all images over HTTPS on desktop and mobile.
- Submit a real test enquiry; sign in and confirm the reference, contact details and requirement appear.
- Publish a temporary test panel, check it from a signed-out browser, then remove it.
- Upload a photo and restart/recreate the application. Confirm photo, panel and enquiry still exist.
- Sign out; admin APIs should return 401 without the session cookie.
- Check the session cookie has `HttpOnly`, `SameSite=Strict` and `Secure` over HTTPS.
- Check browser console for blocked resources or origin errors.
- Test WhatsApp on a phone using the actual business account. A link opening correctly does not verify account availability.
- Test phone/email/maps links. Maps uses a search link from the supplied address, not verified coordinates.
- Run a backup, restore it in an isolated environment and verify a login and catalogue.
- Set up host disk, process and health monitoring and an off-server backup schedule using your own infrastructure.

## Releases and rollback

1. Back up live data before deploying any version that changes data/schema.
2. Record the current Git commit and keep the previous built image/release.
3. Pull the reviewed commit, run `npm ci`, `npm run check`, then rebuild and restart. Keep `DATA_DIR` and volume names unchanged.
4. Smoke-test before routing public traffic.
5. Roll back code/image to the previous commit if necessary. No schema migration is needed for this initial version. Future versions must document migration compatibility; a code rollback does not automatically undo database changes.

Use a staging copy of data for destructive tests. Avoid printing credentials, session cookies or customer details in logs. Patch dependencies regularly (`npm audit`, review updates, rerun checks).

## Deliberate boundaries

- One Node process with local SQLite/uploads; no horizontal scaling, multi-region replication or managed object storage integration.
- In-memory rate limits reset on restart and are not shared across replicas.
- Sessions expire after eight hours. No MFA, password reset email, RBAC beyond equal administrator accounts, audit trail, email notification service, automatic image cleanup or payment integration is configured.
- Enquiry/product lists are currently loaded in full. Introduce server pagination/search before using this for a high-volume operation.
- Backup execution, retention, hosting, DNS, SSL, email delivery and uptime monitoring remain deployment/operator responsibilities.

Official references: [Node SQLite](https://nodejs.org/api/sqlite.html), [Express production security](https://expressjs.com/en/advanced/best-practice-security/), [Vite production build](https://vite.dev/guide/build.html), [Caddy reverse proxy](https://caddyserver.com/docs/quick-starts/reverse-proxy).
