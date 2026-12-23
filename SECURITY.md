# Security Policy — RSMultiXIndia

## Supported Platform

The public website (`https://rsmultixindia.com`) is a static Eleventy site deployed via GitHub Actions to GitHub Pages.

## Security Boundaries

- No GitHub Personal Access Tokens, OAuth client secrets, or external API keys may be committed to the repository or embedded in client-side JavaScript.
- No customer form submissions or personal records are stored inside Git repository files.
- GitHub Actions workflows use least-privilege `permissions` (`contents: read` by default; `pages: write` and `id-token: write` scoped strictly to the Pages deployment job).

## Reporting a Vulnerability

If you discover a security concern affecting `rsmultixindia.com` or this repository, please report it privately to **Ritesh Kumar Soni** at [rsmultixindia@gmail.com](mailto:rsmultixindia@gmail.com) instead of opening a public issue.
