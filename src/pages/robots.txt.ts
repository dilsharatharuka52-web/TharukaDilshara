import type { APIContext } from 'astro';
import { siteUrl } from '../lib/site';

export function GET(context: APIContext) {
  const base = siteUrl(context.site).replace(/\/+$/, '');
  const body = ['User-agent: *', 'Allow: /', '', `Sitemap: ${base}/sitemap-index.xml`, ''].join(
    '\n',
  );

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
