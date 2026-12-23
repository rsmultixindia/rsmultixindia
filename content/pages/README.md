# Content Architecture Overview (`content/`)

RSMultiXIndia stores all modular business content as Git-versioned Markdown files with consistent YAML frontmatter:

- `content/services/` — Services catalog detail pages (`/services/<slug>/`)
- `content/packages/` — Packages catalog detail pages (`/packages/<slug>/`)
- `content/products/` — IT & Printing products (`/products/<slug>/`)
- `content/training/` — Training & course syllabi (`/training/<slug>/`)
- `content/projects/` — Portfolio & engineering case studies (`/projects/<slug>/`)
- `content/blogs/` — Blog posts & technical guides (`/blog/<slug>/`)
- `content/careers/` — Career & internship listings (`/careers/<slug>/`)
- `content/faqs/` — FAQ content notes (structured FAQ data lives in `src/_data/siteFaqs.json`)
- `content/testimonials/` — Client standards notes (structured policy data lives in `src/_data/testimonials.json`)
- `content/pages/` — Static page governance & editorial guidelines (compiled templates live in `src/pages/`)

Set `draft: true` in any Markdown frontmatter to keep an article out of production builds, `/sitemap.xml`, and `/search-index.json`.
