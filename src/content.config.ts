import fs from 'node:fs';
import path from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const postsDir = path.resolve('src/content/posts');
const projectsDir = path.resolve('src/content/projects');

const hasMarkdown = (dir: string) =>
  fs.existsSync(dir) && fs.readdirSync(dir).some((file) => file.endsWith('.md'));

const emptyLoader = (name: string) => ({
  name,
  load: async ({ store }: { store: { clear: () => void } }) => {
    store.clear();
  },
});

const posts = defineCollection({
  loader: hasMarkdown(postsDir)
    ? glob({ pattern: '**/*.md', base: './src/content/posts' })
    : emptyLoader('empty-posts'),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    coverTitle: z.string().optional(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tag: z.array(z.string()).min(1),
    cover: z.string(),
    coverAlt: z.string(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    likes: z.number().int().nonnegative().default(0),
    sample: z.boolean().default(false),
  }),
});

const career = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/career' }),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    period: z.string(),
    type: z.enum(['role', 'milestone', 'update']).default('role'),
    location: z.string().optional(),
    summary: z.string(),
    order: z.number(),
    placeholder: z.boolean().default(false),
  }),
});

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string().default('Guides'),
    order: z.number().default(0),
    updated: z.coerce.date().optional(),
    sample: z.boolean().default(false),
    pdf: z.string().optional(),
    pdfPages: z.number().int().positive().optional(),
  }),
});

const certs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/certs' }),
  schema: z.object({
    name: z.string(),
    issuer: z.string(),
    year: z.string(),
    verifyUrl: z.string().optional(),
    badge: z.string().optional(),
    certificate: z.string().optional(),
    certificateWidth: z.number().int().positive().optional(),
    certificateHeight: z.number().int().positive().optional(),
    inProgress: z.boolean().default(false),
    targetDate: z.string().optional(),
    placeholder: z.boolean().default(false),
    order: z.number().default(0),
  }),
});

const projects = defineCollection({
  // The projects folder can legitimately be empty; skip the glob loader then
  // so the build does not warn about zero matching files.
  loader: hasMarkdown(projectsDir)
    ? glob({ pattern: '**/*.md', base: './src/content/projects' })
    : emptyLoader('empty-projects'),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tech: z.array(z.string()).min(1),
    repoUrl: z.string().optional(),
    liveUrl: z.string().optional(),
    diagram: z.string(),
    diagramAlt: z.string(),
    order: z.number().default(0),
    sample: z.boolean().default(false),
  }),
});

export const collections = { posts, career, docs, certs, projects };
