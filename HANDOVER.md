# Maintainer handover

Start with [README.md](README.md): it contains prerequisites, exact install/start commands, every environment variable, creating/resetting admin access, daily admin use, data transfer, backups, troubleshooting and project boundaries.

- **Public site:** `/`
- **Admin workspace:** `/admin`
- **Create/reset credentials:** `npm run admin:setup` on the machine hosting the database.
- **Local development:** `npm ci`, copy `.env.example` to `.env`, `npm run admin:setup`, `npm run dev`.
- **Production:** `npm run build`, configure destination `PUBLIC_URL` and persistent `DATA_DIR`, create admin there, then `npm start` behind HTTPS.
- **Deployment guide:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
- **Data:** never in Git. Securely transfer a database + uploads backup when moving existing content.
- **Verification and screenshots:** [docs/VERIFICATION.md](docs/VERIFICATION.md).

Hosting, domain, HTTPS, actual admin credentials, confirmed business/product information and image permissions must be supplied on the deployment device. The repository includes no live customer database, passwords, payment keys or third-party service credentials. Sales currently happen through quotations, phone and WhatsApp; the website does not collect payment.
