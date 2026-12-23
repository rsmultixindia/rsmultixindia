module.exports = {
  layout: "detail.njk",
  schemaType: "Product",
  contentType: "product",
  contentTypeLabel: "Product",
  enquiryType: "product",
  relatedCollectionName: "products",
  relatedHeading: "Products",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => Boolean(data.draft),
    layout: (data) => (data.draft ? false : "detail.njk"),
    permalink: (data) => {
      if (data.draft) return false;
      const slug = data.slug || data.page.fileSlug;
      return `/products/${slug}/index.html`;
    },
    breadcrumbs: (data) => [
      { label: "Home", url: "/" },
      { label: "Products", url: "/products/" },
      { label: data.title, url: `/products/${data.slug || data.page.fileSlug}/` },
    ],
  },
};
