# Architecture and API

## Design

A React/TypeScript interface and Express 5 API run on one origin. Vite supplies frontend middleware in development; production Express serves the built `dist/` assets. Admin is a lazy-loaded bundle. Public and admin interfaces share product types and UI utilities, while all authorisation decisions happen on the server.

SQLite is provided by Node's built-in `node:sqlite`. Products are JSON documents in a keyed table; sessions, administrators and enquiries have separate tables. WAL mode and a busy timeout are enabled. SQL values use prepared statement parameters. A metadata flag prevents seed data from being reinserted on every restart or after a product is deleted. There is no destructive automatic reset.

`server/app.js` exports an app factory with injectable storage/configuration for isolated integration tests. `server/index.js` adds static/Vite serving and process lifecycle. `server/auth.js` contains scrypt password hashing, session generation and lookup; `server/db.js` defines initial tables.

## Authentication and input boundaries

- Admin accounts are provisioned by local/server CLI, never a public registration endpoint.
- Passwords use per-password random salts and scrypt. Unknown-user login performs a dummy hash comparison to reduce timing differences.
- A login generates 256-bit opaque cookie tokens; only SHA-256 token hashes are stored server-side. Logging in replaces the presented session. Sessions are absolute eight-hour sessions and do not slide indefinitely.
- Cookies are HttpOnly and SameSite=Strict; production HTTPS also enables Secure.
- Every mutating API request must carry the configured exact Origin. Admin mutations additionally need a session-specific CSRF header from `/api/auth/me`.
- The API has general, login and enquiry rate limits. Enquiry and login limits count failed submissions too; retries are deliberately bounded.
- Zod validates all user data; React escapes displayed text. Public quote submissions validate consent, quantity and referenced published products. Product descriptions are plain text, not arbitrary HTML.
- Admin uploads accept one file up to 5 MB, inspect actual image data, restrict formats and pixel count, strip metadata through re-encoding, and save a random WebP filename. SVG and path traversal are rejected. Uploads/supplied photos are public resources.
- Helmet supplies response security headers and production CSP. HTTPS is configured at the deployment proxy. No secrets are shipped to the frontend.
- Enquiry CSV values are quoted/escaped and leading formula characters neutralised.

## API summary

| Method | Route                      | Purpose                                             |
| ------ | -------------------------- | --------------------------------------------------- |
| GET    | `/api/health`              | Process/database readiness                          |
| GET    | `/api/products`            | Published catalogue only                            |
| GET    | `/api/products/:slug`      | Published product, 404 for drafts/missing           |
| POST   | `/api/enquiries`           | Save validated customer quote request               |
| POST   | `/api/auth/login`          | Authenticate and set cookie                         |
| GET    | `/api/auth/me`             | Current admin email + CSRF token                    |
| POST   | `/api/auth/logout`         | Revoke session and clear cookie                     |
| GET    | `/api/admin/products`      | All products including drafts                       |
| POST   | `/api/admin/products`      | Create product (server-generated ID/slug)           |
| PUT    | `/api/admin/products/:id`  | Update product, preserving slug                     |
| DELETE | `/api/admin/products/:id`  | Delete product; retain enquiry snapshot             |
| POST   | `/api/admin/uploads`       | Multipart `image` field; return uploaded image path |
| GET    | `/api/admin/enquiries`     | Private customer enquiry inbox                      |
| PATCH  | `/api/admin/enquiries/:id` | Change status                                       |
| DELETE | `/api/admin/enquiries/:id` | Permanently remove live enquiry                     |

All `/api/admin/*` routes require a valid admin cookie. Admin mutations and logout require `X-CSRF-Token`. Mutations require `Origin: <PUBLIC_URL origin>`. API responses are not cached. Successful quote creation returns `{ id: 'SF-…' }`. Standard failures use `{ error: 'human-readable explanation' }`. Missing authentication is 401, forbidden origin/token 403, validation 400, not found 404, limits 429.

Product fields: `name`, `category`, `summary`, `description`, `image`, `price` (number or null), `featured`, `published`, `specifications` (label/value array). Categories are defined in `server/seed.js` and mirrored in `src/lib.ts`; edit both if adding a category in source. Category management is not an admin feature in this version.

Enquiry body: `name`, `phone`, `email` (empty string allowed), `company` (empty string allowed), optional `productId`, integer `quantity`, `message`, `consent: true`, optional empty `website` honeypot. Product name is snapshotted at submission so editing/deleting the panel does not rewrite the customer's original enquiry.

## Extending the project

- **Online payments/orders:** add server-generated orders and verified gateway webhooks; do not trust browser prices or redirect success alone. Stock, tax, shipping, refunds and order lifecycle need explicit business decisions.
- **Email notifications:** configure an email provider on the server with environment secrets, delivery handling and retries. The current delivery has no SMTP/API key dependency.
- **Scale:** replace local filesystem/SQLite with shared managed storage and database, shared session/rate-limit stores, pagination and migrations before multiple instances.
- **SEO:** current HTML contains general business metadata and client-side route titles. Product content is client-rendered; use SSR/prerendering, canonical URLs, a sitemap and verified structured data for stronger product search indexing after the domain/content are approved.
- **Languages:** public copy is currently English. Translate approved business copy before adding language switching.

No external analytics, third-party font service, map iframe or tracking pixel is loaded. External WhatsApp/maps links are user initiated.
