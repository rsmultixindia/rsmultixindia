module.exports = {
  layout: "detail.njk",
  schemaType: "Service",
  contentType: "service",
  contentTypeLabel: "Service",
  enquiryType: "service",
  relatedCollectionName: "services",
  relatedHeading: "Services",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "detail.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/services/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Services", url: "/services/" },
      { label: data.title, url: `/services/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
