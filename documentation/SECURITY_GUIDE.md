# Security Guide — RSMultiXIndia

## 1. Static Threat Model & Core Safeguards

- **Zero Exposed Credentials:** `scripts/validate-security.js` scans `src/`, `public/`, `content/`, `admin/`, and `_site/` on every CI run for leaked GitHub PATs, AWS keys, or private key blocks.
- **No Fake Browser Auth:** `/admin/` is explicitly read-only (`robots: noindex, nofollow`) and delegates edits to GitHub's native authenticated web editor or an OAuth-backed Decap CMS proxy.
- **No Customer Data in Git:** Enquiry forms post only to an explicitly configured external form service or compose client-side WhatsApp/mailto links—never committing personal customer records to the repository.

## 2. GitHub Actions Permissions

- Read-only workflows (`build.yml`, `html-validation.yml`, `link-check.yml`, `seo-validation.yml`, `image-validation.yml`, `security-check.yml`, `scheduled-content-check.yml`) declare `permissions: contents: read`.
- `deploy.yml` restricts `pages: write` and `id-token: write` to the deployment workflow and runs `npm test` before uploading the Pages artifact.

## 3. Dependency & Repository Governance

- `.github/dependabot.yml` checks `npm` and `github-actions` weekly for security updates.
- `security-check.yml` runs `npm audit --audit-level=high` alongside `npm run validate:security`.
- External integrations (form endpoint, analytics, OAuth proxy) must use HTTPS and never store secrets in client JavaScript.
