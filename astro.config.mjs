import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const fileEnv = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = process.env.SITE_URL || fileEnv.SITE_URL || 'https://your-name.example';

// Collect real "updated" dates from Markdown frontmatter for sitemap lastmod.
const lastmodByPath = new Map();
for (const [collection, urlPrefix] of [
  ['posts', '/posts/'],
  ['docs', '/docs/'],
]) {
  const dir = path.join(process.cwd(), 'src/content', collection);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const updated = raw.match(/^updated:\s*(\d{4}-\d{2}-\d{2})/m);
    const date = raw.match(/^date:\s*(\d{4}-\d{2}-\d{2})/m);
    const stamp = updated?.[1] ?? date?.[1];
    if (stamp) {
      lastmodByPath.set(`${urlPrefix}${file.replace(/\.md$/, '')}`, `${stamp}T00:00:00.000Z`);
    }
  }
}

export default defineConfig({
  site,
  trailingSlash: 'never',
  compressHTML: true,
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return !pathname.startsWith('/404') && !pathname.startsWith('/page/');
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname.replace(/\/+$/, '') || '/';
        const lastmod = lastmodByPath.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
});
