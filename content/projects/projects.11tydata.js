module.exports = {
  layout: "detail.njk",
  schemaType: "WebPage",
  contentType: "project",
  contentTypeLabel: "Project",
  enquiryType: "service",
  relatedCollectionName: "projects",
  relatedHeading: "Projects",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "detail.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/projects/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Projects", url: "/projects/" },
      { label: data.title, url: `/projects/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
