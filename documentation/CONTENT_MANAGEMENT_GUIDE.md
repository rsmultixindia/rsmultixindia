# Content Management Guide — RSMultiXIndia

All business modules live inside `content/` as Git-versioned Markdown files.

## 1. Content Modules & URL Mapping

| Directory | Output URL | Schema Type |
| --- | --- | --- |
| `content/services/*.md` | `/services/<slug>/` | `Service` |
| `content/packages/*.md` | `/packages/<slug>/` | `Service` |
| `content/products/*.md` | `/products/<slug>/` | `Product` |
| `content/training/*.md` | `/training/<slug>/` | `Course` |
| `content/projects/*.md` | `/projects/<slug>/` | `WebPage` |
| `content/blogs/*.md` | `/blog/<slug>/` | `BlogPosting` |
| `content/careers/*.md` | `/careers/<slug>/` | `JobPosting` |

## 2. Required Frontmatter Fields

Every Markdown file must include:
```yaml
title: Descriptive Title
slug: url-safe-slug
description: Clear factual summary (120–160 characters ideal)
featuredImage: /images/your-image.jpg
imageAlt: Descriptive accessibility alt text
```
Blog posts also require `publishedDate: YYYY-MM-DD`, `author`, `category`, and `tags`.

## 3. Drafts & Scheduled Publishing

- Add `draft: true` to any file to exclude it from `_site/`, `/sitemap.xml`, `/search-index.json`, and listing grids.
- For scheduled publication, open a Pull Request or use a scheduled GitHub Actions workflow / branch merge at your target time; remember GitHub Pages rebuilds when changes land on `main`.

## 4. Managing Images

1. Place source `.jpg` or `.png` visuals inside `public/images/` using descriptive filenames (no spaces).
2. Run `npm run build` (or `node scripts/optimize-assets.js`) so `sharp` generates responsive `-480w.webp`, `-800w.webp`, full `.webp`, and `.avif` variants plus `src/_data/images.json` dimensions.
3. Reference `/images/<filename>.jpg` in `featuredImage` and always set meaningful `imageAlt`.

## 5. Admin CMS Options

- **Option A — Decap CMS (`admin/config.yml`):** Ready for editorial Markdown & media workflows once paired with an authenticated GitHub OAuth proxy (`base_url`).
- **Option B — Read-Only Content Studio (`/admin/`):** Displays live published counts, SEO metadata coverage, and direct links to GitHub's native authenticated web editor without exposing any token in browser JavaScript.
