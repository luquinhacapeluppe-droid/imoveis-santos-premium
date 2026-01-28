export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/uploads": "uploads" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });

  // Create a collection for properties (imóveis)
  eleventyConfig.addCollection("imoveis", (collectionApi) => {
    return collectionApi.getFilteredByGlob("src/imoveis/*.md").sort((a,b) => {
      const da = new Date(a.data.updated || a.data.date || 0).getTime();
      const db = new Date(b.data.updated || b.data.date || 0).getTime();
      return db - da;
    });
  });

  // Simple filters
  eleventyConfig.addFilter("brl", (value) => {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (Number.isNaN(n)) return String(value);
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  });

  eleventyConfig.addFilter("slugify", (s) => {
    return String(s || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  });

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk"
  };
};
