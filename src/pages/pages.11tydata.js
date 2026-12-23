module.exports = {
  eleventyComputed: {
    permalink: (data) => {
      if (data.permalink) return data.permalink;
      if (data.page.filePathStem === "/src/pages/index") return "/index.html";
      if (data.page.fileSlug === "404") return "/404.html";
      return `/${data.page.fileSlug}/index.html`;
    },
  },
};
