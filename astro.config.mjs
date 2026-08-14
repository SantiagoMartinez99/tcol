import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://SantiagoMartinez99.github.io',
  base: '/tcol',
  integrations: [react()],
});
