// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { codeTheme, codeFrame } from "./src/lib/shiki.mjs";

export default defineConfig({
  site: "https://andreih.com",
  trailingSlash: "ignore",
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      theme: codeTheme,
      transformers: [codeFrame()],
    },
  },
  redirects: {
    // URLs from the old Gatsby blog
    "/plotting-a-line-chart-with-gtk-bindings-in-rust": "/blog/plotting-a-line-chart-with-gtk-bindings-in-rust",
  },
});
