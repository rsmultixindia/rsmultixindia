/**
 * Image Accessibility & Responsive Variant Validator
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "_site");

let errors = 0;
let imgsChecked = 0;

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, list);
    else if (entry.name.endsWith(".html")) list.push(p);
  }
  return list;
}

const htmlFiles = walkHtml(SITE_DIR);
for (const file of htmlFiles) {
  const rel = "/" + path.relative(SITE_DIR, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");
  const imgRegex = /<img\s+([^>]+)>/gi;
  let m;
  while ((m = imgRegex.exec(html)) !== null) {
    imgsChecked++;
    const attrs = m[1];
    if (!/\balt="[^"]+"/i.test(attrs)) {
      console.error(`IMAGE ERROR in ${rel}: <img> missing non-empty alt attribute (${attrs})`);
      errors++;
    }
    if (!/\bwidth="\d+"/i.test(attrs) || !/\bheight="\d+"/i.test(attrs)) {
      console.error(`IMAGE ERROR in ${rel}: <img> missing explicit width/height (${attrs})`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`Image validation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log(`Image validation passed: ${imgsChecked} <img> elements verified with alt, width, and height.`);
