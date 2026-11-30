const markdownItAnchor = require("markdown-it-anchor");
const tocPlugin = require("eleventy-plugin-toc");
const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");

const formatBlogDate = (date) => {
  return date.toLocaleDateString("en-US", { timeZone: "UTC" });
};

module.exports = function (eleventyConfig) {
  eleventyConfig.addWatchTarget("static/");
  eleventyConfig.addPassthroughCopy("static/");

  eleventyConfig.addNunjucksFilter("formatBlogDate", formatBlogDate);

  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItAnchor));

  eleventyConfig.addPlugin(tocPlugin, {
    tags: ["h1", "h2", "h3", "h4"],
    wrapper: "nav",
    wrapperClass: "toc",
    ul: false,
    flat: false,
  });

  eleventyConfig.addPlugin(syntaxHighlight);
};
