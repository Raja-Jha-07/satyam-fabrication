# Verification record

Verified on 30 November 2026. This record distinguishes completed local checks from deployment work left for later.

## Passed

- Production TypeScript/Vite build (`npm run build`).
- All **10 backend integration/security checks** on the installed Node 25.9.0 runtime and again on Node 24 from the official npm Node distribution.
- Eight end-to-end browser check groups using local Chrome controlled by Playwright. The script launches an isolated temporary server/database and generates random disposable test credentials.
- Public homepage and four featured panels; catalogue filters/search; grid/list view; panel detail; successful quote submission and saved reference.
- WhatsApp composer targets the supplied business phone with the entered message.
- Admin login, saved customer enquiry, status update, panel creation, price edit, public visibility from a separate visitor context, confirmed deletion and logout.
- Public pages, signed-in admin workspace and panel editor fit a 390px-wide mobile viewport with no page-level horizontal overflow.
- No page JavaScript exceptions were detected in those browser checks.
- Security checks cover draft exclusion, unauthorised admin access, cross-origin and CSRF rejection, hashed passwords, protected session cookies, logout/reset invalidation, login throttling, SVG/fake-image rejection, valid image upload, invalid data rejection and database persistence.
- Real `server/index.js` startup smoke checks passed for production and Vite development. Public/admin routes, logo delivery, health endpoint and 404 status were checked.
- Real backup script produced a readable SQLite snapshot with all 11 seed entries from isolated data. Temporary sample data was removed.
- `npm run format:check` passed after formatting.
- `npm audit` reported **0 known vulnerabilities** for the installed lockfile at verification time. This is a point-in-time dependency check, not a security certification.

Browser details are in [browser-verification.json](browser-verification.json). Desktop, mobile and admin screenshots are included in this directory. Screenshots show demonstration/test state; test accounts and customer data are not included in the repository's live application database.

## Not yet verified

- Public deployment, DNS, hosting persistence, HTTPS termination, certificates and production reverse-proxy topology.
- Docker image build/start on the destination (Docker configuration is included; Docker was not run here).
- Receipt of a WhatsApp message, delivery of a phone call or availability of the business mailbox. Links are wired to the supplied details; contacting the business was not part of testing.
- Owner confirmation of product names, specifications, image usage rights, actual pricing, lead times and order terms.
- Online payment processing or automatic email notifications, which are not implemented in this quote-based version.
- Exhaustive accessibility, cross-browser, load testing or independent penetration testing.

GitHub Actions is configured to repeat formatting, build, backend checks, production dependency audit and the browser flow on pushes and pull requests. Its actual run result is shown on GitHub, independently of this local record.
