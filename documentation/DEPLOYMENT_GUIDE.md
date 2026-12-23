# Deployment Guide — GitHub Pages & Custom Domain (`rsmultixindia.com`)

## 1. GitHub Repository Setup

1. Create or connect the GitHub repository (`rsmultixindia/rsmultixindia` or your target repo) and push the `main` branch.
2. Under **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` runs `npm test` (content validation, image optimization, Eleventy build, HTML validation, SEO check, link check, image check, security scan) and deploys `_site/` using `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4`.

## 2. Custom Domain & CNAME

- `public/CNAME` outputs `rsmultixindia.com` directly to `_site/CNAME`.
- `public/.nojekyll` ensures GitHub Pages serves generated directories without Jekyll interference.
- In **Settings → Pages → Custom domain**, enter `rsmultixindia.com`, wait for DNS verification, and enable **Enforce HTTPS**.

## 3. DNS Configuration (At Your Domain Registrar)

GitHub repositories cannot modify registrar DNS records directly. Configure these records at your DNS provider:

| Record Type | Host / Name | Target / Value |
| --- | --- | --- |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `<your-github-username>.github.io` |

Optional IPv6 `AAAA` records:
`2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.

With `rsmultixindia.com` configured as the primary custom domain, GitHub Pages redirects `www.rsmultixindia.com` and HTTP requests to `https://rsmultixindia.com/`.

## 4. Backend & Form Hosting Reality

GitHub Pages serves static files only—no PHP, MySQL, MariaDB, server sessions, or server-side form handlers exist.
- Set `contact.formEndpoint` in `src/_data/site.json` to a verified external form endpoint (e.g., Formspree or Web3Forms) to enable direct form POSTs.
- Even without an external form endpoint, validated enquiries open directly via WhatsApp (`+91 70042 70485`) and Email (`rsmultixindia@gmail.com`).

## 5. Optional Apache Hosting Note

GitHub Pages ignores `.htaccess`. If you mirror `_site/` onto an Apache server, adapt `documentation/apache/.htaccess.example` manually for Apache only.
