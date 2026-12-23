module.exports = {
  layout: "detail.njk",
  schemaType: "Service",
  contentType: "package",
  contentTypeLabel: "Package",
  enquiryType: "package",
  relatedCollectionName: "packages",
  relatedHeading: "Packages",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "detail.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/packages/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Packages", url: "/packages/" },
      { label: data.title, url: `/packages/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
