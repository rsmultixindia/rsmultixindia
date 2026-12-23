# SEO & AI Visibility Guide (Technical SEO • GEO • AEO)

## 1. Technical SEO Architecture

- **Unique Metadata:** Every page sets `<title>`, `<meta name="description">`, `<link rel="canonical">`, `<meta name="robots">`, Open Graph, and Twitter Card tags in `src/_layouts/base.njk`.
- **Clean URLs:** All sections resolve to clean trailing-slash URLs (`/services/website-development/`, `/blog/article-slug/`).
- **XML Sitemap (`/sitemap.xml`):** Auto-generated from published indexable pages; excludes `draft: true`, `noindex`, `/admin/`, and `404.html`.
- **`robots.txt`:** Allows public pages and assets, disallows `/admin/`, and declares `Sitemap: https://rsmultixindia.com/sitemap.xml`.
- **Custom `404.html`:** Styled Second Generation 404 page served automatically by GitHub Pages for missing URLs.

## 2. GEO & AEO Implementation

- **Consistent NAP:** `RSMultiXIndia`, `Ratu, Ranchi, Jharkhand – 835222, India`, `+91 70042 70485`, `rsmultixindia@gmail.com`.
- **Answer-First Structure:** Blog guides and `/faq/` use question-based headings and direct factual summaries.
- **Structured Data (`src/_includes/jsonld.njk`):** Emits valid JSON-LD graphs (`Organization`, `LocalBusiness`, `WebSite`, `WebPage`, `BreadcrumbList`, `Service`, `Product`, `Course`, `BlogPosting`, `JobPosting`, and `FAQPage` only where FAQs are rendered). Zero fabricated ratings or prices are emitted.
- **`/llms.txt`:** Provides a clean markdown overview of canonical URLs for AI crawlers/assistants. Note: neither `/llms.txt` nor schema guarantees rankings or AI citations.

## 3. Search Console, Bing & Analytics Setup

1. Verify `https://rsmultixindia.com` in **Google Search Console** (DNS TXT record or `analytics.searchConsoleVerification` in `src/_data/site.json`) and submit `https://rsmultixindia.com/sitemap.xml`.
2. Import or verify the property in **Bing Webmaster Tools** (`analytics.bingVerification`).
3. If enabling Google Analytics or a privacy-friendly analytics tool (such as Plausible), configure it deliberately in `src/_data/site.json` and update `/privacy-policy/` accordingly.
