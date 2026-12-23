/**
 * Automated HTTP & E2E Route Verification for RSMultiXIndia
 */
const http = require("http");
const assert = require("assert");
const { spawn } = require("child_process");
const path = require("path");

const PORT = 4179;
const BASE = `http://127.0.0.1:${PORT}`;

function get(route) {
  return new Promise((resolve, reject) => {
    http
      .get(`${BASE}${route}`, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
      })
      .on("error", reject);
  });
}

async function run() {
  const serverProc = spawn(process.execPath, [path.join(__dirname, "preview-server.js"), String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Preview server startup timeout")), 5000);
    serverProc.stdout.on("data", (chunk) => {
      if (String(chunk).includes("running at")) {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  try {
    const routes = [
      "/",
      "/about/",
      "/services/",
      "/services/website-development/",
      "/packages/",
      "/packages/business-website-package/",
      "/products/",
      "/products/cutting-plotters/",
      "/training/",
      "/training/web-development-programming-database/",
      "/projects/",
      "/projects/rsmultixindia-github-web-platform/",
      "/blog/",
      "/blog/page/2/",
      "/blog/category/web-architecture/",
      "/blog/tag/seo/",
      "/blog/static-eleventy-github-pages-business-websites/",
      "/careers/",
      "/careers/web-development-intern/",
      "/contact/",
      "/testimonials/",
      "/faq/",
      "/privacy-policy/",
      "/terms-and-conditions/",
      "/cancellation-policy/",
      "/refund-policy/",
      "/disclaimer/",
      "/search/",
      "/admin/",
    ];

    for (const r of routes) {
      const res = await get(r);
      assert.strictEqual(res.status, 200, `Expected 200 for ${r}, got ${res.status}`);
      assert.ok(res.body.includes("RSMultiXIndia"), `Missing brand name on ${r}`);
      assert.ok(res.body.includes("application/ld+json"), `Missing JSON-LD on ${r}`);
    }

    // Check 404 handling
    const notFound = await get("/non-existent-route-check/");
    assert.strictEqual(notFound.status, 404, "Missing 404 status on invalid route");
    assert.ok(notFound.body.includes("Page Not Found"), "Missing custom 404 message");

    // Check draft exclusion via HTTP
    const draft = await get("/blog/internal-draft-2027-schedule/");
    assert.strictEqual(draft.status, 404, "Draft blog post must return 404");

    // Check static SEO/platform endpoints
    const sitemap = await get("/sitemap.xml");
    assert.strictEqual(sitemap.status, 200);
    assert.ok(sitemap.body.includes("https://rsmultixindia.com/services/website-development/"));
    assert.ok(!sitemap.body.includes("internal-draft"));
    assert.ok(!sitemap.body.includes("/admin/"));

    const robots = await get("/robots.txt");
    assert.strictEqual(robots.status, 200);
    assert.ok(robots.body.includes("Sitemap: https://rsmultixindia.com/sitemap.xml"));

    const llms = await get("/llms.txt");
    assert.strictEqual(llms.status, 200);
    assert.ok(llms.body.includes("RSMultiXIndia"));

    const searchIdx = await get("/search-index.json");
    assert.strictEqual(searchIdx.status, 200);
    const parsedSearch = JSON.parse(searchIdx.body);
    assert.ok(Array.isArray(parsedSearch) && parsedSearch.length >= 30);

    const manifest = await get("/content-manifest.json");
    assert.strictEqual(manifest.status, 200);
    const parsedManifest = JSON.parse(manifest.body);
    assert.strictEqual(parsedManifest.counts.services, 9);
    assert.strictEqual(parsedManifest.counts.packages, 7);
    assert.strictEqual(parsedManifest.counts.products, 7);
    assert.strictEqual(parsedManifest.counts.training, 5);
    assert.strictEqual(parsedManifest.counts.projects, 4);
    assert.strictEqual(parsedManifest.counts.blogs, 7);
    assert.strictEqual(parsedManifest.counts.careers, 3);

    console.log(`E2E route verification passed across ${routes.length} HTML routes + 404 + SEO/JSON endpoints.`);
  } finally {
    serverProc.kill();
  }
}

run().catch((err) => {
  console.error("E2E checks failed:", err);
  process.exit(1);
});
