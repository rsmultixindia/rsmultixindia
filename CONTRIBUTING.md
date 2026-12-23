# Contributing to RSMultiXIndia

Thank you for helping improve the RSMultiXIndia website platform.

## Branch & Pull Request Workflow

1. Create a feature or content branch from `main` (for example `content/new-blog-guide` or `fix/mobile-nav-focus`).
2. Make changes inside `content/`, `src/`, or `public/`.
3. Run the complete automated test suite before opening a PR:
   ```bash
   npm test
   ```
4. Open a Pull Request targeting `main`. All GitHub Actions quality checks (HTML validation, SEO metadata, link checking, image validation, security scan) must pass before merging.

## Content Accuracy Rules

- Publish only verified services, product specifications, training details, and business facts.
- Never fabricate prices, stock counts, reviews, or placement guarantees.
- Keep unpublished work marked `draft: true`.
- Never commit API keys, GitHub tokens, or private customer enquiry data.
