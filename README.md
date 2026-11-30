# Satyam Fabrication

A complete, responsive electrical-panel catalogue and quotation website for **Satyam Fabrication**, owned by **Ripu Singh**, Ahmedabad. Includes a real server, persistent database and protected admin workspace.

**Deployment is intentionally left for later.** This repository is ready to clone, configure, test and run on another device. Creating the GitHub repository does not make the website live.

## What is included

- Public homepage, searchable/filterable panel collection, grid or simple list view, individual product pages, about, contact and privacy pages.
- Your supplied logo and 11 panel/reference photos: 10 initial published products and one unpublished third-party screenshot reference.
- Product-specific and custom quote requests, saved in the database with reference numbers and customer consent.
- Floating WhatsApp contact box using **+91 9824807690**, editable message, click-to-call, email and Google Maps links.
- Admin sign-in at `/admin`; create, edit, publish/unpublish, feature and delete panels; optional prices, category, descriptions, specifications and image uploads.
- Admin enquiry inbox: search, statuses (new/contacted/quoted/closed), CSV export and permanent deletion.
- Password hashing, server-side sessions, HttpOnly cookies, CSRF/origin checks, rate limiting, input validation and image byte validation/re-encoding.
- Integration tests, automated browser verification, GitHub Actions and Docker configuration.

**Sales model:** catalogue + quote requests. This version does not collect payments, calculate shipping, maintain stock or confirm an order online. Prices, electrical scope, taxes, delivery and payment terms must be agreed with the owner. There are no invented ratings, certifications, stock claims, client testimonials or warranties.

## Run on a different computer

### 1. Install prerequisites

- **Node.js 24.13 or newer in the 24.x line is recommended** (the project also accepts Node 25/26). `.nvmrc` selects major 24. npm is included with Node.
- Git.
- A current browser.
- No separately installed database, cloud account, paid service or API key is needed for local use.

Use `node --version`, `npm --version` and `git --version` to check. On Windows, if PowerShell blocks `npm.ps1`, use `npm.cmd` in the commands below instead of `npm`.

### 2. Clone and install

```sh
git clone https://github.com/Raja-Jha-07/satyam-fabrication.git
cd satyam-fabrication
npm ci
```

For a private repository, sign into GitHub with an account that has access. `npm ci` uses the committed lockfile for reproducible dependency versions. Never copy `node_modules` from a different operating system: `sharp` has platform-specific binaries.

### 3. Create the local environment file

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```sh
cp .env.example .env
```

Default settings:

```dotenv
PORT=3000
PUBLIC_URL=http://localhost:3000
DATA_DIR=./data
NODE_ENV=development
TRUST_PROXY=0
```

| Variable      | Meaning                                                                                                                                                                            |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`        | HTTP listener port; local default 3000.                                                                                                                                            |
| `PUBLIC_URL`  | Exact browser origin, including scheme and port, without a path. Must match where you open the site. Required to set correctly in production; cross-origin writes are rejected.    |
| `DATA_DIR`    | Directory containing `satyam.sqlite` and `uploads/`. An absolute, private persistent path is recommended in production. Relative paths resolve from the project working directory. |
| `NODE_ENV`    | `development` locally, `production` when deployed. `npm start` also explicitly enables production mode.                                                                            |
| `TRUST_PROXY` | `0` for direct local use; `1` only behind exactly one trusted reverse proxy. Other topologies need explicit Express configuration.                                                 |

There are **no passwords in `.env.example`**. `.env`, database files, uploads, backups and dependencies are excluded from Git.

### 4. Create your admin account

```sh
npm run admin:setup
```

Enter your chosen admin email, a strong **14–128 character password**, and confirm it. Password entry is hidden in a terminal. This creates an account in your local database. The email is an account identifier; it does not have to be the business contact email.

There is deliberately **no default admin password**, public registration or browser account-creation endpoint. Do not commit credentials. You can rerun this command with the same email to reset its password; this invalidates that account's existing sessions. Running it with a new email adds another administrator with the same permissions. Administrative account removal currently requires a trusted database operator.

Run this command against the same `DATA_DIR` used by the server. If you use a different database on another computer, create an admin there or securely transfer the existing database.

### 5. Start development

```sh
npm run dev
```

Open **http://localhost:3000** and **http://localhost:3000/admin**. Keep the terminal running. Stop with Ctrl+C. Public pages work without an admin account, but admin sign-in requires step 4.

The single Node server serves both API and Vite development middleware. No second terminal or frontend proxy configuration is needed. If you use `127.0.0.1`, another port or a LAN IP instead of `localhost`, update `PUBLIC_URL` to that exact origin and restart. Do not expose the development server to the internet.

### 6. Test the production build locally

```sh
npm run check
npm start
```

`check` builds the frontend and runs server integration tests. `start` serves the built frontend and API from the same process. Build again after frontend code changes. An installed browser or browser extension is not required for these backend checks.

## Admin: daily use

1. Sign in at `/admin`.
2. Open **Panel catalogue**. Choose **Add panel** or the pencil beside an existing panel.
3. Enter the panel name, category, short summary and full description. Add only specifications you can confirm.
4. Choose a supplied photo or upload a JPG/PNG/WebP (maximum 5 MB and 25 megapixels). Uploads are decoded and converted to WebP on the server.
5. Leave price blank for **Price on request**, or enter the unit price in rupees. The site explains that the final quote needs confirmation.
6. Select **Publish to website** when ready. **Feature on homepage** controls the first four featured published items; if none are featured, the first four published items are shown.
7. Save. Changes are available to visitors on their next page load, without rebuilding or pushing code. A page already open in another browser needs refreshing.
8. Use **Enquiries** to review requests, call/email customers, change follow-up status, export CSV or delete customer data.

Editing a panel name preserves its existing URL. Hiding a panel removes its public details endpoint. Deleting a panel keeps historical enquiry details, including the product name recorded at submission. Deletion asks for confirmation. Draft status does not make a product image a confidential asset: all catalogue image files are public resources.

Enquiries **are not automatically emailed** to the owner. Check the inbox, or add an email provider/webhook later. A WhatsApp click only opens WhatsApp with a draft; the customer must send it there. It is not an embedded WhatsApp API bot or a live presence indicator. CSV exports contain customer data and should be handled privately.

## Content supplied by the business

| Field            | Value                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Business         | Satyam Fabrication                                                                                    |
| Owner            | Ripu Singh                                                                                            |
| Work             | Panel fabrication                                                                                     |
| Email            | cadcamtoturial88@gmail.com                                                                            |
| Phone / WhatsApp | +91 9824807690                                                                                        |
| Address          | B4, Ramdev Nagar Society, B/S Amar Panjab Hotel, Near Hathila Hanuman Mandir, Odhav, Ahmedabad 382415 |

Contact text is configured in `src/lib.ts`; document title/meta tags are in `index.html`; logo and original supplied photos are in `public/images/`. Initial catalogue data is in `server/seed.js` and is inserted only once per new database. Editing seed data does not overwrite admin edits in an existing database. Add future schema changes as explicit migrations.

Product names/categories were inferred from the supplied images and filenames; owner review is needed before launch. Photos illustrate panel formats, not verified electrical specifications or proof that every pictured unit was manufactured by this business. Some supplied images show other companies' branding. **Confirm permission to use each photo/logo and replace third-party images where necessary before going live.** The IndiaMART screenshot is retained as an unpublished reference; the price visible inside it is not a Satyam offer. Source filenames are mapped in [docs/ASSETS.md](docs/ASSETS.md). Images and business branding are supplied assets; no third-party rights are granted by this repository.

## Data, backups and moving to another device

Application data is stored in `DATA_DIR`:

```text
data/
  satyam.sqlite       # products, enquiries, password hashes, session records
  satyam.sqlite-wal   # SQLite runtime journal, when present
  satyam.sqlite-shm   # SQLite runtime shared-memory file, when present
  uploads/            # admin-uploaded images
```

GitHub contains code and the supplied seed assets, **not your live database or uploaded product photos**. A fresh clone starts a fresh catalogue with no enquiries/admins.

Create a consistent SQLite snapshot:

```sh
npm run backup
```

This writes a timestamped directory under `backups/`, containing `satyam.sqlite` plus `uploads/`. It uses SQLite's online backup API. Pause admin image changes during backup if you need an exact point-in-time match between files and database. Store backups off the application server, encrypted with restricted access. Backup directories include password hashes and personal information.

To restore/move existing content:

1. Back up the source and securely transfer that timestamped backup directory to the other device.
2. Stop the destination server. Preserve its current data separately if needed.
3. Restore `satyam.sqlite` and `uploads/` into a **new empty directory** and set destination `DATA_DIR` to its absolute path. This avoids mixing old SQLite journal files with a restored database.
4. Keep the original supplied `public/images/` files from the Git clone.
5. Start the destination, verify products and an admin login, then reset the admin password if the backup has changed hands. Sessions in the snapshot can remain valid until expiry; password reset revokes sessions for that account.

Do not copy only a live SQLite `.sqlite` file while ignoring its WAL journal. Do not store customer data, database backups, passwords or `.env` in GitHub. Deleting an enquiry removes it from the live database; remove it from retained backup copies according to your business retention policy too. Deleted/replaced product images are retained on disk to avoid breaking another panel using the same image. Orphan-image cleanup and disk quota monitoring are operator tasks.

## Browser verification and previews

```sh
npx playwright install chromium
npm run build
npm run test:browser
```

The browser script starts its own isolated server on a free port, uses a temporary database and random test credentials, performs the quote/admin flow and deletes its temporary data. It saves previews and `docs/browser-verification.json`. It never uses your real business database. To use an existing Chrome installation, set `PLAYWRIGHT_EXECUTABLE_PATH` to its absolute executable path. `E2E_ARTIFACT_DIR` optionally changes the screenshot/report directory.

- [Desktop preview](docs/preview-desktop.png)
- [Mobile preview](docs/preview-mobile.png)
- [Admin preview](docs/preview-admin.png)
- [Verification report](docs/VERIFICATION.md)

## Deployment later

Read [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Node/Docker deployment, persistent storage, HTTPS, reverse proxy, admin setup, backups, smoke checks and rollback. No domain, hosting subscription, live credentials or deployment has been created for this delivery.

This is a **single-instance Node + SQLite application**. Use a host with persistent disk, or a small VPS. Uploading only `dist/` to GitHub Pages or another static host will not provide the admin/API/database. Ephemeral serverless filesystems are unsuitable without replacing SQLite/uploads with managed storage. Run one replica until session/rate-limit/storage architecture is redesigned.

## Project structure

```text
src/                  React + TypeScript public/admin interface
server/               Express API, SQLite schema/seed, password/session helpers
public/images/        supplied panel photographs and business logo
scripts/              admin setup, database backup, isolated browser verification
tests/                API/security/persistence integration tests
docs/                 deployment, asset mapping, verification and previews
.github/workflows/    build, tests, audit and browser checks
Dockerfile            multi-stage, non-root production container
compose.yaml          single service with persistent data volume
.env.example          documented non-secret configuration
```

Technical details and API are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Dependencies are pinned in `package-lock.json`; use `npm ci` on another device. Run `npm run check` and `npm audit` after dependency changes. Source formatting uses `npm run format` / `npm run format:check`.

## Common problems

| Symptom                                       | What to check                                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Node cannot import `node:sqlite`              | Install supported Node 24.13+ and reopen the terminal.                                                  |
| `npm.ps1` cannot run                          | Use `npm.cmd` in PowerShell.                                                                            |
| Request origin is not allowed                 | `PUBLIC_URL` must exactly match the browser's scheme/hostname/port. Restart after editing `.env`.       |
| Sign-in fails on fresh clone                  | Run `npm run admin:setup` against that server's `DATA_DIR`. There are no default credentials.           |
| Login works but session expires               | Sessions last 8 hours; sign in again. Password reset also revokes sessions.                             |
| 429 response                                  | Wait for the sign-in/enquiry rate limit window; configure trusted proxy correctly.                      |
| Photos/enquiries disappeared after deployment | Ensure `DATA_DIR` is on persistent storage and the same volume is mounted.                              |
| Panel edit not visible                        | Save, enable Publish, then reload the public page. Homepage only shows four panels.                     |
| Site returns blank on `npm start`             | Run `npm run build`; start from the project root; inspect server logs.                                  |
| sharp installation fails                      | Reinstall with `npm ci` on the target OS/CPU; allow npm optional dependencies and check supported Node. |
| Port already in use                           | Choose another `PORT` and update `PUBLIC_URL` accordingly.                                              |

## Useful commands

```sh
npm run dev           # development server with live frontend updates
npm run admin:setup   # create/reset an admin interactively
npm run build         # TypeScript check + production frontend
npm start             # production Node server
npm test              # backend integration/security checks
npm run check         # build + backend tests
npm run test:browser  # isolated end-to-end browser checks
npm run backup        # database snapshot + uploaded images
npm run format        # format source/docs
npm run format:check  # verify formatting
```
