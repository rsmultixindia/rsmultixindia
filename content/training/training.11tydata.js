module.exports = {
  layout: "detail.njk",
  schemaType: "Course",
  contentType: "training",
  contentTypeLabel: "Training",
  enquiryType: "training",
  relatedCollectionName: "training",
  relatedHeading: "Courses",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "detail.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/training/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Training", url: "/training/" },
      { label: data.title, url: `/training/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
