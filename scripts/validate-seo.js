/**
 * Technical SEO, JSON-LD, Sitemap, Robots & Draft-Exclusion Validator
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "_site");

let errors = 0;
function fail(msg) {
  console.error("SEO ERROR:", msg);
  errors++;
}

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, list);
    else if (entry.name.endsWith(".html")) list.push(p);
  }
  return list;
}

if (!fs.existsSync(SITE_DIR)) {
  console.error("Build output _site/ does not exist.");
  process.exit(1);
}

const htmlFiles = walkHtml(SITE_DIR);
const seenTitles = new Map();
const seenCanonicals = new Map();

for (const file of htmlFiles) {
  const rel = "/" + path.relative(SITE_DIR, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    fail(`${rel}: Missing or empty <title>.`);
  } else {
    const t = titleMatch[1].trim();
    if (seenTitles.has(t) && !rel.startsWith("/blog/page/")) {
      fail(`${rel}: Duplicate <title> "${t}" (also on ${seenTitles.get(t)}).`);
    }
    seenTitles.set(t, rel);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || !descMatch[1].trim()) {
    fail(`${rel}: Missing or empty meta description.`);
  }

  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonMatch || !canonMatch[1].startsWith("https://rsmultixindia.com/")) {
    fail(`${rel}: Missing or invalid canonical URL.`);
  } else {
    const c = canonMatch[1];
    if (seenCanonicals.has(c)) {
      fail(`${rel}: Duplicate canonical "${c}" (also on ${seenCanonicals.get(c)}).`);
    }
    seenCanonicals.set(c, rel);
  }

  if (!/<meta\s+name="robots"\s+content="[^"]+"/i.test(html)) {
    fail(`${rel}: Missing robots meta tag.`);
  }

  // Validate every JSON-LD block parses cleanly
  const ldRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let ldMatch;
  let ldCount = 0;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    ldCount++;
    try {
      const parsed = JSON.parse(ldMatch[1]);
      if (!parsed["@context"] || !parsed["@graph"]) {
        fail(`${rel}: JSON-LD missing @context or @graph.`);
      }
    } catch (e) {
      fail(`${rel}: Invalid JSON-LD syntax (${e.message}).`);
    }
  }
  if (ldCount === 0) {
    fail(`${rel}: No JSON-LD structured data found.`);
  }
}

// Verify Draft exclusion
if (fs.existsSync(path.join(SITE_DIR, "blog", "internal-draft-2027-schedule"))) {
  fail("Draft blog post 'internal-draft-2027-schedule' was mistakenly built into _site/!");
}

// Verify sitemap.xml
const sitemapPath = path.join(SITE_DIR, "sitemap.xml");
if (!fs.existsSync(sitemapPath)) {
  fail("Missing _site/sitemap.xml");
} else {
  const sm = fs.readFileSync(sitemapPath, "utf8");
  if (!sm.includes("<urlset") || !sm.includes("<loc>https://rsmultixindia.com/</loc>")) {
    fail("sitemap.xml missing valid <urlset> or homepage <loc>.");
  }
  if (sm.includes("/admin/") || sm.includes("404.html") || sm.includes("internal-draft")) {
    fail("sitemap.xml includes excluded /admin/, 404.html, or draft URL.");
  }
}

// Verify robots.txt, llms.txt, CNAME, search-index.json
for (const reqFile of ["robots.txt", "llms.txt", "CNAME", ".nojekyll", "search-index.json"]) {
  if (!fs.existsSync(path.join(SITE_DIR, reqFile))) {
    fail(`Missing _site/${reqFile}`);
  }
}

const searchIdxPath = path.join(SITE_DIR, "search-index.json");
if (fs.existsSync(searchIdxPath)) {
  const idx = JSON.parse(fs.readFileSync(searchIdxPath, "utf8"));
  if (!Array.isArray(idx) || idx.length < 15) {
    fail("search-index.json has unexpectedly few entries.");
  }
  if (idx.some((x) => x.url.includes("internal-draft") || x.url.startsWith("/admin"))) {
    fail("search-index.json contains draft or admin URLs.");
  }
}

if (errors > 0) {
  console.error(`SEO validation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log(`SEO validation passed across ${htmlFiles.length} HTML pages, sitemap.xml, robots.txt, llms.txt, and search-index.json.`);
