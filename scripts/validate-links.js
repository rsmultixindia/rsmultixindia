/**
 * Internal Link & Asset Path Checker across _site/
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "_site");

let errors = 0;
let linksChecked = 0;

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, list);
    else if (entry.name.endsWith(".html")) list.push(p);
  }
  return list;
}

function targetExists(rawUrl) {
  const clean = rawUrl.split("#")[0].split("?")[0];
  if (!clean || clean === "/") return fs.existsSync(path.join(SITE_DIR, "index.html"));
  if (!clean.startsWith("/")) return true;
  const rel = clean.replace(/^\/+/, "");
  const direct = path.join(SITE_DIR, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return true;
  if (fs.existsSync(path.join(direct, "index.html"))) return true;
  return false;
}

const htmlFiles = walkHtml(SITE_DIR);
for (const file of htmlFiles) {
  const rel = "/" + path.relative(SITE_DIR, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");
  const attrRegex = /\b(?:href|src)="([^"]+)"/gi;
  let m;
  while ((m = attrRegex.exec(html)) !== null) {
    const url = m[1];
    if (
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("mailto:") ||
      url.startsWith("tel:") ||
      url.startsWith("#") ||
      url.startsWith("data:")
    ) {
      continue;
    }
    linksChecked++;
    if (!targetExists(url)) {
      console.error(`BROKEN LINK in ${rel}: ${url}`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`Link check failed with ${errors} broken internal link(s).`);
  process.exit(1);
}
console.log(`Link check passed: ${linksChecked} internal links/assets verified across ${htmlFiles.length} pages.`);
