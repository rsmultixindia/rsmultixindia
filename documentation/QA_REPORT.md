# QA Report — RSMultiXIndia Static Web Platform

**Build Version:** `2.0.0`  
**Verified Date:** December 23, 2026  
**Local Build Output:** `_site/` (88 files written by Eleventy v3.2.0 + 294 passthrough assets)

---

## 1. Automated Build & Validation Results (`npm test` + `tests/run-e2e-checks.js`)

| Check | Scope | Observed Result |
| --- | --- | --- |
| `npm run validate:content` | All 43 Markdown entries across 7 modules (`services`, `packages`, `products`, `training`, `projects`, `blogs`, `careers`) | **PASSED** (`43 Markdown entries verified`) |
| `npm run build` | `optimize-assets.js` (50 source images → WebP/AVIF variants + PNG favicons), Eleventy build, CSS/JS minification | **PASSED** (`Wrote 88 files in 1.46 seconds`) |
| `npm run validate:html` | `html-validate` across all generated `_site/**/*.html` files | **PASSED** (`0 errors`) |
| `npm run validate:seo` | Titles, descriptions, canonicals, robots, JSON-LD parsing, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/search-index.json`, draft exclusion | **PASSED** (`85 HTML pages` verified) |
| `npm run validate:links` | Internal `href` and `src` resolution across `_site/` | **PASSED** (`6218 internal links/assets verified across 85 pages`) |
| `npm run validate:images` | `<img>` `alt`, `width`, and `height` checks | **PASSED** (`433 <img> elements verified`) |
| `npm run validate:security` | Static scan across `src/`, `public/`, `content/`, `admin/`, and `_site/` | **PASSED** (`194 files scanned with zero exposed secrets`) |
| `node tests/run-e2e-checks.js` | Live HTTP checks against `tests/preview-server.js` across 29 routes, 404 fallback, draft exclusion, sitemap, robots, llms.txt, search index, and content manifest | **PASSED** |

---

## 2. Live Browser QA (`http://127.0.0.1:4175`)

Verified using the local static preview server and automated browser inspection prior to the final 1-line CSS padding refinement in `.top-bar__inner` (after which `npm test` and `run-e2e-checks.js` were re-executed and passed):

- **Homepage (`/`):** HTTP 200, 0 console errors, 0 failed network requests, Second Generation UI (`#FFFFFF`, `#F7F8FA`, `#171717`, `#2563EB`) verified.
- **Services Filtering (`/services/`):** 9 service cards displayed; `"Web & E-commerce"` filter reduced view to 2 cards (`Website Development`, `E-commerce Development`); `"All Services"` restored all 9 cards.
- **Site Search (`/search/`):** Searching `"plotter"` returned 8 relevant pages across Products, Blog, Services, Projects, and Careers.
- **Blog Pagination & Article View (`/blog/`):** Page 1 displayed 6 posts with pagination link to `/blog/page/2/` (1 post); article view rendered Table of Contents and share links (`WhatsApp`, `LinkedIn`, `X / Twitter`, `Email`).
- **Contact Form (`/contact/`):** Validated inputs and rendered transparent static-hosting notice routing to WhatsApp (`+91 70042 70485`) and Email (`rsmultixindia@gmail.com`).
- **Read-Only Content Studio (`/admin/`):** Populated live table with 42 published items from `/content-manifest.json`.
- **Mobile Responsiveness (`390×844`):** Zero horizontal overflow; mobile `"Menu"` drawer toggled cleanly with all navigation links accessible.

---

## 3. Pending External Production Steps (Not Yet Executed Locally)

- **GitHub Remote Push & GitHub Pages Activation:** Push local Git repository to GitHub and enable **Settings → Pages → Source: GitHub Actions**.
- **Custom Domain & DNS:** Configure `A` / `CNAME` records for `rsmultixindia.com` at the domain registrar and enable **Enforce HTTPS**.
- **Live Lighthouse Audit:** Run Lighthouse against the deployed `https://rsmultixindia.com` URL after DNS & HTTPS propagation (target benchmarks: Performance 90+, Accessibility 90+, Best Practices 90+, SEO 95+).
