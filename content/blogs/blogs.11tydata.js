module.exports = {
  layout: "post.njk",
  schemaType: "BlogPosting",
  contentType: "blog",
  contentTypeLabel: "Blog",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "post.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/blog/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Blog", url: "/blog/" },
      { label: data.title, url: `/blog/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
