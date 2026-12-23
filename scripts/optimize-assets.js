/**
 * Asset Optimization & Responsive Image Pipeline for RSMultiXIndia
 * - Generates PNG favicons from public/brand/icon-rsmultixindia.svg
 * - Generates bespoke Second Generation SVG->WebP/AVIF/JPG visuals for individual module cards
 *   so no two cards share identical repeated visuals and no misleading hardware stock photos are used
 * - Produces responsive WebP & AVIF variants (480w, 800w, full) for every image in public/images/
 * - Writes src/_data/images.json with exact width, height, and srcset metadata
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..");
const IMAGES_DIR = path.join(ROOT, "public", "images");
const VARIANTS_DIR = path.join(IMAGES_DIR, "optimized");
const FAVICON_DIR = path.join(ROOT, "public", "favicon");
const BRAND_ICON = path.join(ROOT, "public", "brand", "icon-rsmultixindia.svg");
const MANIFEST_OUT = path.join(ROOT, "src", "_data", "images.json");

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Bespoke Second Generation visual specs (#FFFFFF, #F7F8FA, #171717, #2563EB, #EFF6FF, #E5E7EB)
const GENERATED_VISUALS = [
  // Services
  { file: "service-website-development.jpg", title: "WEB", accent: "UI / SEO", motif: "browser", ratio: [800, 500] },
  { file: "service-software-crm-erp.jpg", title: "SYS", accent: "CRM / ERP", motif: "grid", ratio: [800, 500] },
  { file: "service-mobile-apps.jpg", title: "APP", accent: "iOS / Android", motif: "mobile", ratio: [800, 500] },
  { file: "service-ecommerce.jpg", title: "SHOP", accent: "Catalog / Pay", motif: "store", ratio: [800, 500] },
  { file: "service-seo-aeo.jpg", title: "SEO", accent: "GEO / AEO", motif: "chart", ratio: [800, 500] },
  { file: "service-digital-marketing.jpg", title: "GROW", accent: "Campaigns", motif: "signal", ratio: [800, 500] },
  { file: "service-graphic-branding.jpg", title: "BRAND", accent: "Logo / UI", motif: "layers", ratio: [800, 500] },
  { file: "service-it-hardware-support.jpg", title: "IT", accent: "Setup / AMC", motif: "nodes", ratio: [800, 500] },
  { file: "service-printing-signage.jpg", title: "PRINT", accent: "Signage", motif: "print", ratio: [800, 500] },
  // Packages
  { file: "package-website-launch.jpg", title: "WEB", accent: "Launch Pack", motif: "browser", ratio: [800, 500] },
  { file: "package-ecommerce-store.jpg", title: "STORE", accent: "Commerce Pack", motif: "store", ratio: [800, 500] },
  { file: "package-seo-growth.jpg", title: "RANK", accent: "SEO + GEO", motif: "chart", ratio: [800, 500] },
  { file: "package-marketing-suite.jpg", title: "REACH", accent: "Marketing", motif: "signal", ratio: [800, 500] },
  { file: "package-brand-identity.jpg", title: "ID", accent: "Brand Kit", motif: "layers", ratio: [800, 500] },
  { file: "package-it-amc.jpg", title: "AMC", accent: "IT Support", motif: "nodes", ratio: [800, 500] },
  { file: "package-training-cohort.jpg", title: "LEARN", accent: "Institute", motif: "academy", ratio: [800, 500] },
  // Products (clean technical hardware schematic illustrations, never misleading stock)
  { file: "product-desktop-workstations.jpg", title: "PC", accent: "Desktops", motif: "tower", ratio: [800, 500] },
  { file: "product-business-laptops.jpg", title: "LAPTOP", accent: "Workbooks", motif: "laptop", ratio: [800, 500] },
  { file: "product-accessories.jpg", title: "GEAR", accent: "Peripherals", motif: "grid", ratio: [800, 500] },
  { file: "product-printing-machines.jpg", title: "PRINT", accent: "Printers", motif: "print", ratio: [800, 500] },
  { file: "product-cutting-plotters.jpg", title: "PLOT", accent: "Cutters", motif: "plotter", ratio: [800, 500] },
  { file: "product-networking.jpg", title: "NET", accent: "LAN / Wi-Fi", motif: "nodes", ratio: [800, 500] },
  { file: "product-office-supplies.jpg", title: "SUPPLY", accent: "Media / Ink", motif: "layers", ratio: [800, 500] },
  // Training
  { file: "training-fundamentals-office.jpg", title: "CORE", accent: "Office & Tally", motif: "academy", ratio: [800, 500] },
  { file: "training-graphic-multimedia.jpg", title: "DESIGN", accent: "Graphics", motif: "layers", ratio: [800, 500] },
  { file: "training-web-programming.jpg", title: "CODE", accent: "Web & DB", motif: "browser", ratio: [800, 500] },
  { file: "training-digital-marketing-seo.jpg", title: "MARKETING", accent: "SEO & Growth", motif: "chart", ratio: [800, 500] },
  { file: "training-business-it.jpg", title: "OPS", accent: "Business IT", motif: "grid", ratio: [800, 500] },
  // Projects
  { file: "project-static-web-platform.jpg", title: "ARCH", accent: "GitHub Pages", motif: "browser", ratio: [800, 500] },
  { file: "project-inventory-workflow.jpg", title: "ERP", accent: "Inventory UI", motif: "grid", ratio: [800, 500] },
  { file: "project-local-seo-system.jpg", title: "AEO", accent: "JSON-LD / GEO", motif: "chart", ratio: [800, 500] },
  { file: "project-signage-print-studio.jpg", title: "SIGN", accent: "Print System", motif: "plotter", ratio: [800, 500] },
  // Blogs
  { file: "blog-github-pages-architecture.jpg", title: "GUIDE", accent: "11ty + Pages", motif: "browser", ratio: [1200, 675] },
  { file: "blog-seo-geo-aeo-ranchi.jpg", title: "AEO", accent: "AI Search", motif: "chart", ratio: [1200, 675] },
  { file: "blog-business-digitization.jpg", title: "OPS", accent: "CRM / Billing", motif: "grid", ratio: [1200, 675] },
  { file: "blog-print-signage-buying.jpg", title: "HARDWARE", accent: "Plotter Guide", motif: "plotter", ratio: [1200, 675] },
  // Careers
  { file: "career-web-developer-intern.jpg", title: "INTERN", accent: "Web / Frontend", motif: "browser", ratio: [800, 500] },
  { file: "career-design-marketing.jpg", title: "ROLE", accent: "Design / SEO", motif: "layers", ratio: [800, 500] },
  { file: "career-it-support-technician.jpg", title: "TECH", accent: "Hardware / IT", motif: "nodes", ratio: [800, 500] },
];

function motifSvg(motif, w, h) {
  const cx = Math.round(w * 0.56);
  const cy = Math.round(h * 0.5);
  switch (motif) {
    case "browser":
      return `
        <rect x="${cx - 190}" y="${cy - 115}" width="380" height="230" rx="14" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx - 190}" y="${cy - 115}" width="380" height="36" rx="14" fill="#F7F8FA"/>
        <circle cx="${cx - 164}" cy="${cy - 97}" r="5" fill="#CBD5E1"/>
        <circle cx="${cx - 146}" cy="${cy - 97}" r="5" fill="#CBD5E1"/>
        <circle cx="${cx - 128}" cy="${cy - 97}" r="5" fill="#2563EB"/>
        <rect x="${cx - 160}" y="${cy - 54}" width="180" height="16" rx="4" fill="#171717"/>
        <rect x="${cx - 160}" y="${cy - 26}" width="300" height="10" rx="4" fill="#E5E7EB"/>
        <rect x="${cx - 160}" y="${cy - 8}" width="240" height="10" rx="4" fill="#E5E7EB"/>
        <rect x="${cx - 160}" y="${cy + 22}" width="100" height="34" rx="6" fill="#2563EB"/>
        <rect x="${cx - 46}" y="${cy + 22}" width="100" height="34" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
        <rect x="${cx + 68}" y="${cy + 22}" width="92" height="34" rx="6" fill="#F7F8FA" stroke="#E5E7EB" stroke-width="1.5"/>`;
    case "grid":
      return `
        <rect x="${cx - 180}" y="${cy - 115}" width="170" height="105" rx="10" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx + 10}" y="${cy - 115}" width="170" height="105" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
        <rect x="${cx - 180}" y="${cy + 10}" width="170" height="105" rx="10" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx + 10}" y="${cy + 10}" width="170" height="105" rx="10" fill="#171717"/>
        <rect x="${cx - 158}" y="${cy - 92}" width="72" height="12" rx="4" fill="#171717"/>
        <rect x="${cx - 158}" y="${cy - 68}" width="120" height="10" rx="4" fill="#CBD5E1"/>
        <rect x="${cx + 32}" y="${cy - 92}" width="84" height="12" rx="4" fill="#2563EB"/>
        <rect x="${cx + 32}" y="${cy - 68}" width="120" height="10" rx="4" fill="#93C5FD"/>
        <rect x="${cx + 32}" y="${cy + 36}" width="96" height="12" rx="4" fill="#FFFFFF"/>
        <rect x="${cx + 32}" y="${cy + 60}" width="124" height="10" rx="4" fill="#64748B"/>`;
    case "chart":
      return `
        <rect x="${cx - 190}" y="${cy - 115}" width="380" height="230" rx="14" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <line x1="${cx - 150}" y1="${cy + 75}" x2="${cx + 150}" y2="${cy + 75}" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx - 130}" y="${cy + 20}" width="36" height="55" rx="5" fill="#E5E7EB"/>
        <rect x="${cx - 72}" y="${cy - 15}" width="36" height="90" rx="5" fill="#93C5FD"/>
        <rect x="${cx - 14}" y="${cy - 48}" width="36" height="123" rx="5" fill="#2563EB"/>
        <rect x="${cx + 44}" y="${cy - 75}" width="36" height="150" rx="5" fill="#171717"/>
        <rect x="${cx + 102}" y="${cy - 90}" width="36" height="165" rx="5" fill="#2563EB"/>
        <circle cx="${cx + 120}" cy="${cy - 90}" r="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="3"/>`;
    case "mobile":
      return `
        <rect x="${cx - 75}" y="${cy - 125}" width="150" height="250" rx="22" fill="#171717"/>
        <rect x="${cx - 63}" y="${cy - 108}" width="126" height="216" rx="14" fill="#FFFFFF"/>
        <rect x="${cx - 24}" y="${cy - 118}" width="48" height="6" rx="3" fill="#334155"/>
        <rect x="${cx - 46}" y="${cy - 86}" width="92" height="52" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
        <rect x="${cx - 46}" y="${cy - 20}" width="92" height="12" rx="4" fill="#171717"/>
        <rect x="${cx - 46}" y="${cy + 2}" width="72" height="10" rx="4" fill="#CBD5E1"/>
        <rect x="${cx - 46}" y="${cy + 28}" width="92" height="36" rx="8" fill="#2563EB"/>`;
    case "store":
      return `
        <rect x="${cx - 185}" y="${cy - 110}" width="370" height="220" rx="14" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx - 155}" y="${cy - 82}" width="96" height="100" rx="8" fill="#F7F8FA" stroke="#E5E7EB" stroke-width="1.5"/>
        <rect x="${cx - 45}" y="${cy - 82}" width="96" height="100" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
        <rect x="${cx + 65}" y="${cy - 82}" width="96" height="100" rx="8" fill="#F7F8FA" stroke="#E5E7EB" stroke-width="1.5"/>
        <rect x="${cx - 155}" y="${cy + 36}" width="190" height="44" rx="8" fill="#171717"/>
        <rect x="${cx + 50}" y="${cy + 36}" width="111" height="44" rx="8" fill="#2563EB"/>`;
    case "signal":
      return `
        <circle cx="${cx}" cy="${cy}" r="110" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="74" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="36" fill="#171717"/>
        <circle cx="${cx}" cy="${cy}" r="14" fill="#2563EB"/>
        <circle cx="${cx + 96}" cy="${cy - 54}" r="14" fill="#2563EB"/>
        <circle cx="${cx - 96}" cy="${cy + 54}" r="12" fill="#171717"/>`;
    case "layers":
      return `
        <rect x="${cx - 140}" y="${cy - 95}" width="220" height="145" rx="12" fill="#E5E7EB"/>
        <rect x="${cx - 105}" y="${cy - 65}" width="220" height="145" rx="12" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
        <rect x="${cx - 70}" y="${cy - 35}" width="220" height="145" rx="12" fill="#171717"/>
        <rect x="${cx - 42}" y="${cy - 6}" width="64" height="64" rx="10" fill="#2563EB"/>
        <rect x="${cx + 38}" y="${cy - 6}" width="84" height="16" rx="4" fill="#FFFFFF"/>
        <rect x="${cx + 38}" y="${cy + 20}" width="64" height="12" rx="4" fill="#94A3B8"/>`;
    case "nodes":
      return `
        <line x1="${cx - 120}" y1="${cy - 65}" x2="${cx}" y2="${cy}" stroke="#CBD5E1" stroke-width="3"/>
        <line x1="${cx + 120}" y1="${cy - 65}" x2="${cx}" y2="${cy}" stroke="#CBD5E1" stroke-width="3"/>
        <line x1="${cx - 120}" y1="${cy + 65}" x2="${cx}" y2="${cy}" stroke="#2563EB" stroke-width="3"/>
        <line x1="${cx + 120}" y1="${cy + 65}" x2="${cx}" y2="${cy}" stroke="#2563EB" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="34" fill="#171717"/>
        <circle cx="${cx}" cy="${cy}" r="14" fill="#2563EB"/>
        <circle cx="${cx - 120}" cy="${cy - 65}" r="22" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="3"/>
        <circle cx="${cx + 120}" cy="${cy - 65}" r="22" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="3"/>
        <circle cx="${cx - 120}" cy="${cy + 65}" r="22" fill="#EFF6FF" stroke="#2563EB" stroke-width="3"/>
        <circle cx="${cx + 120}" cy="${cy + 65}" r="22" fill="#EFF6FF" stroke="#2563EB" stroke-width="3"/>`;
    case "print":
    case "plotter":
      return `
        <rect x="${cx - 170}" y="${cy - 30}" width="340" height="84" rx="12" fill="#171717"/>
        <rect x="${cx - 115}" y="${cy - 105}" width="230" height="80" rx="6" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx - 115}" y="${cy + 36}" width="230" height="78" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
        <rect x="${cx - 85}" y="${cy + 58}" width="120" height="12" rx="4" fill="#2563EB"/>
        <rect x="${cx - 85}" y="${cy + 80}" width="170" height="10" rx="4" fill="#93C5FD"/>
        <circle cx="${cx + 132}" cy="${cy + 8}" r="7" fill="#2563EB"/>`;
    case "tower":
      return `
        <rect x="${cx - 135}" y="${cy - 95}" width="190" height="130" rx="10" fill="#171717"/>
        <rect x="${cx - 121}" y="${cy - 81}" width="162" height="102" rx="6" fill="#EFF6FF"/>
        <rect x="${cx - 60}" y="${cy + 35}" width="40" height="28" fill="#CBD5E1"/>
        <rect x="${cx - 95}" y="${cy + 63}" width="110" height="10" rx="5" fill="#171717"/>
        <rect x="${cx + 80}" y="${cy - 95}" width="78" height="168" rx="10" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx + 96}" y="${cy - 70}" width="46" height="10" rx="4" fill="#2563EB"/>
        <circle cx="${cx + 119}" cy="${cy + 40}" r="10" fill="#171717"/>`;
    case "laptop":
      return `
        <rect x="${cx - 145}" y="${cy - 95}" width="290" height="175" rx="12" fill="#171717"/>
        <rect x="${cx - 131}" y="${cy - 81}" width="262" height="147" rx="6" fill="#FFFFFF"/>
        <rect x="${cx - 105}" y="${cy - 55}" width="140" height="16" rx="4" fill="#2563EB"/>
        <rect x="${cx - 105}" y="${cy - 25}" width="210" height="10" rx="4" fill="#E5E7EB"/>
        <rect x="${cx - 105}" y="${cy - 5}" width="170" height="10" rx="4" fill="#E5E7EB"/>
        <path d="M${cx - 175} ${cy + 84}h350l-18 22H${cx - 157}z" fill="#CBD5E1"/>`;
    case "academy":
    default:
      return `
        <rect x="${cx - 175}" y="${cy - 105}" width="350" height="210" rx="14" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="${cx - 145}" y="${cy - 75}" width="110" height="150" rx="8" fill="#171717"/>
        <rect x="${cx - 125}" y="${cy - 52}" width="70" height="12" rx="4" fill="#2563EB"/>
        <rect x="${cx - 125}" y="${cy - 28}" width="70" height="8" rx="3" fill="#64748B"/>
        <rect x="${cx - 125}" y="${cy - 10}" width="54" height="8" rx="3" fill="#64748B"/>
        <rect x="${cx - 12}" y="${cy - 75}" width="155" height="68" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
        <rect x="${cx - 12}" y="${cy + 7}" width="155" height="68" rx="8" fill="#F7F8FA" stroke="#E5E7EB" stroke-width="1.5"/>`;
  }
}

function escXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildVisualSvg({ title, accent, motif, ratio }) {
  const [w, h] = ratio;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#F7F8FA"/>
  <defs>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="#E5E7EB"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#dots)"/>
  <rect x="36" y="36" width="140" height="32" rx="16" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.5"/>
  <text x="106" y="57" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#2563EB" letter-spacing="1">${escXml(accent)}</text>
  <text x="36" y="${h - 46}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#111111" letter-spacing="0.5">RSMultiXIndia · ${escXml(title)}</text>
  ${motifSvg(motif, w, h)}
</svg>`;
}

async function generateFavicons() {
  ensureDir(FAVICON_DIR);
  if (!fs.existsSync(BRAND_ICON)) return;
  const svgBuffer = fs.readFileSync(BRAND_ICON);
  await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(FAVICON_DIR, "favicon-32.png"));
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(FAVICON_DIR, "apple-touch-icon.png"));
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(FAVICON_DIR, "icon-192.png"));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(FAVICON_DIR, "icon-512.png"));
}

async function generateMissingVisuals() {
  ensureDir(IMAGES_DIR);
  for (const spec of GENERATED_VISUALS) {
    const outPath = path.join(IMAGES_DIR, spec.file);
    if (!fs.existsSync(outPath)) {
      const svg = buildVisualSvg(spec);
      await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(outPath);
    }
  }
}

async function buildImageVariants() {
  ensureDir(VARIANTS_DIR);
  ensureDir(path.dirname(MANIFEST_OUT));
  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => /\.(jpe?g|png)$/i.test(f));

  const manifest = {};
  const widths = [480, 800];

  const force = process.argv.includes("--force");
  for (const file of files) {
    const inputPath = path.join(IMAGES_DIR, file);
    const inputStat = fs.statSync(inputPath);
    const baseName = file.replace(/\.[^.]+$/, "");
    const meta = await sharp(inputPath).metadata();
    const origW = meta.width || 1200;
    const origH = meta.height || 800;

    const webpList = [];
    const avifList = [];

    for (const targetW of widths) {
      if (targetW < origW) {
        const webpFile = `${baseName}-${targetW}w.webp`;
        const avifFile = `${baseName}-${targetW}w.avif`;
        const webpOut = path.join(VARIANTS_DIR, webpFile);
        const avifOut = path.join(VARIANTS_DIR, avifFile);
        if (force || !fs.existsSync(webpOut) || fs.statSync(webpOut).mtimeMs < inputStat.mtimeMs) {
          await sharp(inputPath).resize(targetW).webp({ quality: 82 }).toFile(webpOut);
        }
        if (force || !fs.existsSync(avifOut) || fs.statSync(avifOut).mtimeMs < inputStat.mtimeMs) {
          await sharp(inputPath).resize(targetW).avif({ quality: 62 }).toFile(avifOut);
        }
        webpList.push(`/images/optimized/${webpFile} ${targetW}w`);
        avifList.push(`/images/optimized/${avifFile} ${targetW}w`);
      }
    }

    const fullWebp = `${baseName}.webp`;
    const fullAvif = `${baseName}.avif`;
    const fullWebpOut = path.join(VARIANTS_DIR, fullWebp);
    const fullAvifOut = path.join(VARIANTS_DIR, fullAvif);
    if (force || !fs.existsSync(fullWebpOut) || fs.statSync(fullWebpOut).mtimeMs < inputStat.mtimeMs) {
      await sharp(inputPath).webp({ quality: 84 }).toFile(fullWebpOut);
    }
    if (force || !fs.existsSync(fullAvifOut) || fs.statSync(fullAvifOut).mtimeMs < inputStat.mtimeMs) {
      await sharp(inputPath).avif({ quality: 64 }).toFile(fullAvifOut);
    }
    webpList.push(`/images/optimized/${fullWebp} ${origW}w`);
    avifList.push(`/images/optimized/${fullAvif} ${origW}w`);

    manifest[`/images/${file}`] = {
      width: origW,
      height: origH,
      fallback: `/images/${file}`,
      webpSrcset: webpList.join(", "),
      avifSrcset: avifList.join(", "),
    };
  }

  fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifest, null, 2));
  console.log(`Optimized ${files.length} images -> ${MANIFEST_OUT}`);
}

async function run() {
  await generateFavicons();
  await generateMissingVisuals();
  await buildImageVariants();
}

run().catch((err) => {
  console.error("Asset optimization failed:", err);
  process.exit(1);
});
