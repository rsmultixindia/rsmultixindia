/**
 * Content Schema Validator for content/* Markdown modules
 */
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content");
const MODULES = ["services", "packages", "products", "training", "projects", "blogs", "careers"];

let errors = 0;
let checked = 0;

function fail(msg) {
  console.error("CONTENT ERROR:", msg);
  errors++;
}

for (const mod of MODULES) {
  const dir = path.join(CONTENT_DIR, mod);
  if (!fs.existsSync(dir)) {
    fail(`Missing content module directory: content/${mod}`);
    continue;
  }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  const seenSlugs = new Set();

  for (const file of files) {
    checked++;
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) {
      fail(`${mod}/${file}: Missing YAML frontmatter block.`);
      continue;
    }

    let data;
    try {
      data = yaml.load(match[1]) || {};
    } catch (e) {
      fail(`${mod}/${file}: Invalid YAML frontmatter (${e.message}).`);
      continue;
    }

    for (const reqField of ["title", "slug", "description", "featuredImage", "imageAlt"]) {
      if (!data[reqField] || String(data[reqField]).trim() === "") {
        fail(`${mod}/${file}: Missing required frontmatter field '${reqField}'.`);
      }
    }

    if (data.slug) {
      if (seenSlugs.has(data.slug)) {
        fail(`${mod}/${file}: Duplicate slug '${data.slug}'.`);
      }
      seenSlugs.add(data.slug);
    }

    if (mod === "blogs" && !data.publishedDate) {
      fail(`${mod}/${file}: Blog post missing 'publishedDate'.`);
    }

    if (data.featuredImage) {
      const imgRel = String(data.featuredImage).replace(/^\/+/, "");
      const imgPath = path.join(ROOT, "public", imgRel);
      if (!fs.existsSync(imgPath)) {
        fail(`${mod}/${file}: featuredImage not found at public/${imgRel}`);
      }
    }
  }
}

if (errors > 0) {
  console.error(`Content validation failed with ${errors} error(s) across ${checked} file(s).`);
  process.exit(1);
}
console.log(`Content validation passed: ${checked} Markdown entries verified.`);
