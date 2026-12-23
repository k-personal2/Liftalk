// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { copyFile } from "node:fs/promises";
import { PHRASES } from "./src/data/phrases.ts";
import { isIndexable, phraseUrl } from "./src/lib/phrases.ts";

// Phrase pages without a `detail` are noindex (see src/lib/phrases.ts), so they stay out of the sitemap too.
const NOINDEX_PHRASES = new Set(PHRASES.filter((p) => !isIndexable(p)).map(phraseUrl));

export default defineConfig({
  // The only place the public origin is set: canonical, OGP, JSON-LD, sitemap and robots.txt derive from it.
  site: "https://liftalk.pages.dev",
  trailingSlash: "always",
  integrations: [
    sitemap({
      // Search results, Saved and Study depend on the visitor's input/storage — nothing to index (all noindex).
      filter: (page) => !/\/(search|saved|study)\/$/.test(page) && !NOINDEX_PHRASES.has(new URL(page).pathname),
    }),
    // Also serve the index at the conventional /sitemap.xml (what robots.txt and Search Console point to).
    // A copy, not a redirect: crawlers get a plain 200, and it always matches what @astrojs/sitemap wrote.
    // Must stay after sitemap(): build:done hooks run in integration order.
    {
      name: "sitemap-xml",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          await copyFile(new URL("sitemap-index.xml", dir), new URL("sitemap.xml", dir));
        },
      },
    },
  ],
  // Self-host Archivo at build time: no third-party request, metric-matched fallback (less CLS).
  // Zen Kaku is not here: its ~360 @font-face rules would be inlined into every page.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Archivo",
      cssVariable: "--font-archivo",
      weights: ["500", "600", "700", "800", "900"],
      styles: ["normal"],
      subsets: ["latin"],
      // Japanese glyphs fall through to Zen Kaku (loaded via @fontsource in global.css).
      fallbacks: ["Zen Kaku Gothic New", "sans-serif"],
    },
  ],
  vite: {
    build: {
      // Never base64-inline font chunks into the CSS; unicode-range only works if they stay separate files.
      assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
    },
  },
});
