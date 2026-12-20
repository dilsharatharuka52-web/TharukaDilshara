import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPostEntries } from '../lib/posts';
import { siteConfig, readingTime } from '../lib/site';

export async function GET(context: APIContext) {
  const entries = await getPublishedPostEntries();
  const site = context.site ?? new URL('https://your-name.example');

  return rss({
    title: siteConfig.brand,
    description: siteConfig.tagline,
    site,
    trailingSlash: false,
    customData: `<language>en-us</language><copyright>© ${new Date().getFullYear()} ${siteConfig.name}</copyright>`,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.date,
      link: `/posts/${entry.id}`,
      categories: entry.data.tag,
      content: `<p><strong>${entry.data.title}</strong> — ${readingTime(entry.body)} min read. Read the full post at ${new URL(`/posts/${entry.id}`, site).toString()}.</p>`,
    })),
  });
}
