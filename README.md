# RSMultiXIndia — GitHub-Powered Static Website & Content Platform

**Canonical Website:** [https://rsmultixindia.com](https://rsmultixindia.com)  
**Founder:** Ritesh Kumar Soni  
**Location:** Ratu, Ranchi, Jharkhand – 835222, India  
**WhatsApp / Phone:** +91 70042 70485  
**Email:** [rsmultixindia@gmail.com](mailto:rsmultixindia@gmail.com)  
**Brand Message:** *"Learn, Build, Grow with Us."* • *We Build • We Install • We Promote • We Support • We Train*

---

## Overview

RSMultiXIndia is a lightweight, responsive, SEO-ready, and Git-versioned static business website platform built with **Eleventy (11ty)**, **Second Generation UI**, **Vanilla JavaScript**, **sharp** image optimization, and **GitHub Actions + GitHub Pages**.

### Why Eleventy (11ty)?
After evaluating Eleventy, Astro static output, Hugo, and Jekyll:
- **Eleventy** requires zero client-side JavaScript framework runtime, outputs clean HTML5/CSS3/Vanilla JS, runs directly on Node.js (`>=20`), supports Markdown + YAML/JSON data cascades natively, and pairs cleanly with automated CI validation.
- Hugo requires a Go/Hugo binary; Jekyll requires Ruby/Bundler; Astro adds component-framework overhead unnecessary for a text-first Second Generation corporate site.

### Modules Included
- **Core Pages:** Home (`/`), About Us (`/about/`), Contact Us (`/contact/`), FAQs (`/faq/`), Testimonials Standards (`/testimonials/`), Search (`/search/`), Read-Only Content Studio (`/admin/`), Custom `404.html`
- **Legal & Policy Pages:** Privacy Policy, Terms and Conditions, Cancellation Policy, Refund Policy, Disclaimer
- **Business Modules:** Services (`/services/`), Packages (`/packages/`), IT & Printing Products (`/products/`), Training & Courses (`/training/`), Projects Portfolio (`/projects/`), Blog & Technical Guides (`/blog/` with pagination, categories, tags, TOC, reading time, prev/next, related posts), Careers & Internships (`/careers/`)

---

## Quick Start

```bash
npm install
npm run dev      # Build and watch locally at http://localhost:8080
npm run build    # Optimize images/favicons, build _site/, minify CSS/JS
npm test         # Content schema + build + HTML + SEO + links + images + security
```

---

## Project Structure

- `content/` — Git-versioned Markdown modules (`services`, `packages`, `products`, `training`, `projects`, `blogs`, `careers`)
- `src/_layouts/`, `src/_includes/`, `src/_data/`, `src/pages/`, `src/styles/`, `src/scripts/` — Eleventy templates, Second Generation UI CSS, and Vanilla JS
- `public/` — Static root assets (`CNAME`, `.nojekyll`, `robots.txt`, `llms.txt`, `manifest.json`, `brand/`, `images/`, `favicon/`)
- `admin/` — Decap CMS `config.yml` (Option A) alongside read-only `/admin/` inventory
- `scripts/` — Build asset optimization, post-build minification, and CI validators
- `.github/` — GitHub Actions CI/CD workflows, Dependabot, Issue Templates, and PR Template
- `documentation/` — Deployment, Content Management, SEO/GEO/AEO, Security, Apache `.htaccess.example`, and QA Report

---

## Documentation Index

- [Deployment Guide](documentation/DEPLOYMENT_GUIDE.md)
- [Content Management Guide](documentation/CONTENT_MANAGEMENT_GUIDE.md)
- [SEO & AI Visibility Guide](documentation/SEO_AI_VISIBILITY_GUIDE.md)
- [Security Guide](documentation/SECURITY_GUIDE.md)
- [QA Report](documentation/QA_REPORT.md)
