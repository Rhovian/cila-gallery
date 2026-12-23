import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  // The public address, for canonical links, sharing and the sitemap.
  site: process.env.SITE_URL || 'https://cila-gallery.pages.dev',
  integrations: [
    vue(),
    tailwind({ applyBaseStyles: false })
  ],
  output: 'static',
  build: {
    assets: 'assets'
  }
});
