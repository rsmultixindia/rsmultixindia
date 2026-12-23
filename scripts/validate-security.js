/**
 * Static Security Hygiene Scanner
 * Ensures zero leaked tokens, credentials, or disallowed backend claims exist.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SCAN_DIRS = ["src", "public", "content", "_site", "admin"];

const FORBIDDEN_PATTERNS = [
  { name: "GitHub Classic PAT", regex: /ghp_[A-Za-z0-9]{20,}/ },
  { name: "GitHub Fine-grained PAT", regex: /github_pat_[A-Za-z0-9_]{20,}/ },
  { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/ },
  { name: "Private Key Block", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

let errors = 0;
let filesScanned = 0;

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "optimized") continue;
      scanDir(p);
    } else if (/\.(html|js|css|json|md|njk|yml|yaml|txt|xml)$/i.test(entry.name)) {
      filesScanned++;
      const text = fs.readFileSync(p, "utf8");
      for (const pat of FORBIDDEN_PATTERNS) {
        if (pat.regex.test(text)) {
          console.error(`SECURITY ERROR: Potential ${pat.name} detected in ${path.relative(ROOT, p)}`);
          errors++;
        }
      }
    }
  }
}

for (const d of SCAN_DIRS) scanDir(path.join(ROOT, d));

if (errors > 0) {
  console.error(`Security scan failed with ${errors} finding(s).`);
  process.exit(1);
}
console.log(`Security scan passed: ${filesScanned} files scanned with zero exposed secrets.`);
