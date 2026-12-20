import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { formatDate, readingTime, toISODate } from './site';

// If the posts folder has no Markdown files yet, return an empty list without
// querying the collection (Astro logs a warning for empty collections).
function hasPostFiles(): boolean {
  const dir = path.resolve('src/content/posts');
  return fs.existsSync(dir) && fs.readdirSync(dir).some((file) => file.endsWith('.md'));
}

export interface PostView {
  slug: string;
  title: string;
  description: string;
  dateLabel: string;
  dateISO: string;
  updatedISO?: string;
  tags: string[];
  cover: string;
  coverAlt: string;
  featured: boolean;
  likes: number;
  readingMinutes: number;
  sample: boolean;
}

export type PostEntry = CollectionEntry<'posts'>;

export function toPostView(entry: PostEntry): PostView {
  return {
    slug: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    dateLabel: formatDate(entry.data.date),
    dateISO: toISODate(entry.data.date),
    updatedISO: entry.data.updated ? toISODate(entry.data.updated) : undefined,
    tags: entry.data.tag,
    cover: entry.data.cover,
    coverAlt: entry.data.coverAlt,
    featured: entry.data.featured,
    likes: entry.data.likes,
    readingMinutes: readingTime(entry.body),
    sample: entry.data.sample,
  };
}

export async function getPublishedPostEntries(): Promise<PostEntry[]> {
  if (!hasPostFiles()) return [];
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedPosts(): Promise<PostView[]> {
  const entries = await getPublishedPostEntries();
  return entries.map(toPostView);
}

export function paginate<T>(items: T[], page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * perPage;
  return {
    pageItems: items.slice(start, start + perPage),
    totalPages,
    currentPage,
    totalItems: items.length,
  };
}
