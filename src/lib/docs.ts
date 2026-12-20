import { getCollection } from 'astro:content';

export interface DocNavItem {
  id: string;
  title: string;
  description: string;
  category: string;
  order: number;
  updated?: Date;
  sample: boolean;
  pdf?: string;
  pdfPages?: number;
}

export interface DocGroup {
  category: string;
  items: DocNavItem[];
}

export async function getDocGroups(): Promise<{ docs: DocNavItem[]; groups: DocGroup[] }> {
  const entries = (await getCollection('docs')).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );

  const docs: DocNavItem[] = entries.map((entry) => ({
    id: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    category: entry.data.category,
    order: entry.data.order,
    updated: entry.data.updated,
    sample: entry.data.sample,
    pdf: entry.data.pdf,
    pdfPages: entry.data.pdfPages,
  }));

  const groups: DocGroup[] = [];
  for (const doc of docs) {
    const existing = groups.find((group) => group.category === doc.category);
    if (existing) {
      existing.items.push(doc);
    } else {
      groups.push({ category: doc.category, items: [doc] });
    }
  }

  return { docs, groups };
}
