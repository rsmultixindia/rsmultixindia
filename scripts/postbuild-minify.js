/**
 * Post-build CSS & JS minification for _site/assets/
 */
const fs = require("fs");
const path = require("path");
const CleanCSS = require("clean-css");
const { minify } = require("terser");

const ROOT = path.resolve(__dirname, "..");
const CSS_DIR = path.join(ROOT, "_site", "assets", "css");
const JS_DIR = path.join(ROOT, "_site", "assets", "js");

async function run() {
  if (fs.existsSync(CSS_DIR)) {
    const cssMinifier = new CleanCSS({ level: 2 });
    for (const file of fs.readdirSync(CSS_DIR).filter((f) => f.endsWith(".css"))) {
      const p = path.join(CSS_DIR, file);
      const src = fs.readFileSync(p, "utf8");
      const out = cssMinifier.minify(src);
      if (out.errors && out.errors.length) {
        throw new Error(`CSS minification error in ${file}: ${out.errors.join("; ")}`);
      }
      fs.writeFileSync(p, out.styles);
    }
  }

  if (fs.existsSync(JS_DIR)) {
    for (const file of fs.readdirSync(JS_DIR).filter((f) => f.endsWith(".js"))) {
      const p = path.join(JS_DIR, file);
      const src = fs.readFileSync(p, "utf8");
      const out = await minify(src, { compress: true, mangle: true });
      if (out.code) {
        fs.writeFileSync(p, out.code);
      }
    }
  }
  console.log("Post-build CSS/JS minification complete.");
}

run().catch((err) => {
  console.error("Post-build minify failed:", err);
  process.exit(1);
});
