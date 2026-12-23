module.exports = {
  layout: "detail.njk",
  schemaType: "JobPosting",
  contentType: "career",
  contentTypeLabel: "Career",
  enquiryType: "career",
  relatedCollectionName: "careers",
  relatedHeading: "Openings",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "detail.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/careers/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Careers", url: "/careers/" },
      { label: data.title, url: `/careers/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
