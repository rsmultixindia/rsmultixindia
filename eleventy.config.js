const fs = require("fs");
const path = require("path");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");

module.exports = function (eleventyConfig) {
  // Markdown configuration with clean heading anchors for AEO & Table of Contents
  const md = markdownIt({
    html: true,
    breaks: false,
    linkify: true,
    typographer: true,
  }).use(markdownItAnchor, {
    permalink: false,
    slugify: (s) => {
      const slug = String(s)
        .trim()
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      return /^[a-z]/i.test(slug) ? slug : `sec-${slug}`;
    },
  });

  eleventyConfig.setLibrary("md", md);

  // Passthrough static assets
  eleventyConfig.addPassthroughCopy({ public: "/" });
  eleventyConfig.addPassthroughCopy({ "src/styles": "assets/css" });
  eleventyConfig.addPassthroughCopy({ "src/scripts": "assets/js" });
  eleventyConfig.addPassthroughCopy({ admin: "admin" });

  // Watch targets
  eleventyConfig.addWatchTarget("src/styles/");
  eleventyConfig.addWatchTarget("src/scripts/");
  eleventyConfig.addWatchTarget("content/");

  // Helper: filter out drafts
  const isPublished = (item) => !item.data.draft;

  // Collections
  const makeCollection = (name, glob, sortFn) => {
    eleventyConfig.addCollection(name, (api) => {
      const items = api.getFilteredByGlob(glob).filter(isPublished);
      return sortFn ? items.sort(sortFn) : items;
    });
  };

  makeCollection("services", "content/services/*.md", (a, b) => (a.data.order || 99) - (b.data.order || 99));
  makeCollection("packages", "content/packages/*.md", (a, b) => (a.data.order || 99) - (b.data.order || 99));
  makeCollection("products", "content/products/*.md", (a, b) => (a.data.order || 99) - (b.data.order || 99));
  makeCollection("training", "content/training/*.md", (a, b) => (a.data.order || 99) - (b.data.order || 99));
  makeCollection("projects", "content/projects/*.md", (a, b) => (a.data.order || 99) - (b.data.order || 99));
  makeCollection("careers", "content/careers/*.md", (a, b) => (a.data.order || 99) - (b.data.order || 99));
  makeCollection("blogs", "content/blogs/*.md", (a, b) => {
    const da = new Date(a.data.publishedDate || a.date || 0).getTime();
    const db = new Date(b.data.publishedDate || b.date || 0).getTime();
    return db - da;
  });

  // Blog categories & tags collections
  eleventyConfig.addCollection("blogCategories", (api) => {
    const posts = api.getFilteredByGlob("content/blogs/*.md").filter(isPublished);
    const map = new Map();
    for (const post of posts) {
      const cat = post.data.category;
      if (!cat) continue;
      const slug = slugify(cat);
      if (!map.has(slug)) map.set(slug, { name: cat, slug, posts: [] });
      map.get(slug).posts.push(post);
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  });

  eleventyConfig.addCollection("blogTags", (api) => {
    const posts = api.getFilteredByGlob("content/blogs/*.md").filter(isPublished);
    const map = new Map();
    for (const post of posts) {
      const tags = Array.isArray(post.data.tags) ? post.data.tags : [];
      for (const tag of tags) {
        const slug = slugify(tag);
        if (!map.has(slug)) map.set(slug, { name: tag, slug, posts: [] });
        map.get(slug).posts.push(post);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  });

  // Filters
  function slugify(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
  }

  eleventyConfig.addFilter("slugify", slugify);

  eleventyConfig.addFilter("isoDate", (dateVal) => {
    if (!dateVal) return new Date().toISOString().split("T")[0];
    const d = new Date(dateVal);
    return Number.isNaN(d.getTime()) ? String(dateVal) : d.toISOString();
  });

  eleventyConfig.addFilter("shortDate", (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    return d.toISOString().split("T")[0];
  });

  eleventyConfig.addFilter("readableDate", (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "Asia/Kolkata",
    });
  });

  eleventyConfig.addFilter("readingTime", (content) => {
    const text = String(content || "").replace(/<[^>]*>/g, " ");
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
  });

  eleventyConfig.addFilter("extractToc", (htmlContent) => {
    const html = String(htmlContent || "");
    const regex = /<h([23])\s+id="([^"]+)"[^>]*>(.*?)<\/h\1>/gi;
    const headings = [];
    let match;
    while ((match = regex.exec(html)) !== null) {
      const text = match[3].replace(/<[^>]+>/g, "").trim();
      if (text) {
        headings.push({
          level: Number(match[1]),
          id: match[2],
          text,
        });
      }
    }
    return headings;
  });

  eleventyConfig.addFilter("relatedItems", (collection, currentUrl, category, tags = [], limit = 3) => {
    if (!Array.isArray(collection)) return [];
    const tagSet = new Set((Array.isArray(tags) ? tags : []).map((t) => String(t).toLowerCase()));
    return collection
      .filter((item) => item.url !== currentUrl)
      .map((item) => {
        let score = 0;
        if (category && item.data.category === category) score += 3;
        const itemTags = Array.isArray(item.data.tags) ? item.data.tags : [];
        for (const t of itemTags) {
          if (tagSet.has(String(t).toLowerCase())) score += 2;
        }
        if (item.data.featured) score += 1;
        return { item, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.item);
  });

  eleventyConfig.addFilter("featuredFirst", (collection, limit = 6) => {
    if (!Array.isArray(collection)) return [];
    const featured = collection.filter((i) => i.data.featured);
    const rest = collection.filter((i) => !i.data.featured);
    return [...featured, ...rest].slice(0, limit);
  });

  eleventyConfig.addFilter("limit", (arr, count) => (Array.isArray(arr) ? arr.slice(0, count) : []));

  eleventyConfig.addFilter("where", (arr, key, val) =>
    Array.isArray(arr) ? arr.filter((i) => i?.data?.[key] === val || i?.[key] === val) : []
  );

  eleventyConfig.addFilter("absoluteUrl", (urlPath, baseUrl = "https://rsmultixindia.com") => {
    if (!urlPath) return baseUrl + "/";
    if (/^https?:\/\//i.test(urlPath)) return urlPath;
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const cleanPath = urlPath.startsWith("/") ? urlPath : `/${urlPath}`;
    return `${cleanBase}${cleanPath}`;
  });

  eleventyConfig.addFilter("jsonEncode", (value) => {
    return JSON.stringify(value, null, 2).replace(/<\//g, "<\\/");
  });

  eleventyConfig.addFilter("urlencode", (str) => encodeURIComponent(String(str || "")));

  eleventyConfig.addFilter("prevItem", (collection, url) => {
    if (!Array.isArray(collection)) return null;
    const idx = collection.findIndex((i) => i.url === url);
    return idx > 0 ? collection[idx - 1] : null;
  });

  eleventyConfig.addFilter("nextItem", (collection, url) => {
    if (!Array.isArray(collection)) return null;
    const idx = collection.findIndex((i) => i.url === url);
    return idx >= 0 && idx < collection.length - 1 ? collection[idx + 1] : null;
  });

  // Shortcode: Responsive optimized image (<picture> with AVIF + WebP + fallback)
  let imagesManifest = {};
  const manifestPath = path.join(__dirname, "src", "_data", "images.json");
  if (fs.existsSync(manifestPath)) {
    try {
      imagesManifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch {
      imagesManifest = {};
    }
  }

  eleventyConfig.addShortcode("respImg", function (src, alt = "", className = "", eager = false, sizes = "(max-width: 768px) 100vw, 600px") {
    const cleanSrc = src || "/images/service-digital-solutions.jpg";
    const meta = imagesManifest[cleanSrc] || {};
    const width = meta.width || 1200;
    const height = meta.height || 800;
    const loadingAttr = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    const escAlt = String(alt || "").replace(/"/g, "&quot;");
    const clsAttr = className ? ` class="${className}"` : "";

    const avifSrcset = meta.avifSrcset || "";
    const webpSrcset = meta.webpSrcset || "";
    const fallbackSrc = meta.fallback || cleanSrc;

    let sources = "";
    if (avifSrcset) {
      sources += `<source type="image/avif" srcset="${avifSrcset}" sizes="${sizes}">`;
    }
    if (webpSrcset) {
      sources += `<source type="image/webp" srcset="${webpSrcset}" sizes="${sizes}">`;
    }

    return `<picture>${sources}<img src="${fallbackSrc}" alt="${escAlt}" width="${width}" height="${height}"${clsAttr} ${loadingAttr} decoding="async"></picture>`;
  });

  return {
    dir: {
      input: ".",
      includes: "src/_includes",
      layouts: "src/_layouts",
      data: "src/_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
  };
};
