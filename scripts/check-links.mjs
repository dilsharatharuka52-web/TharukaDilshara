import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind') continue;
      out.push(...walk(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function resolvesToFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  if (!clean || clean === '/') return fs.existsSync(path.join(dist, 'index.html'));
  const candidates = [
    path.join(dist, clean),
    path.join(dist, `${clean}.html`),
    path.join(dist, clean, 'index.html'),
  ];
  return candidates.some((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

const files = walk(dist);
const broken = [];
const placeholderLinks = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const page = '/' + path.relative(dist, file).replace(/index\.html$/, '').replace(/\\/g, '/');

  const refs = new Set();
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    refs.add(match[1]);
  }
  for (const match of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) refs.add(url);
    }
  }

  for (const ref of refs) {
    if (!ref || ref.startsWith('mailto:') || ref.startsWith('tel:')) continue;
    if (ref.startsWith('[')) {
      placeholderLinks.push(`${page} -> ${ref}`);
      continue;
    }
    if (ref.startsWith('#')) continue;
    if (/^https?:\/\//.test(ref)) {
      try {
        const url = new URL(ref);
        if (url.origin !== 'https://your-name.example') continue;
        if (!resolvesToFile(url.pathname)) broken.push(`${page} -> ${ref}`);
      } catch {
        broken.push(`${page} -> ${ref}`);
      }
      continue;
    }
    if (ref.startsWith('//')) continue;
    if (!resolvesToFile(ref)) broken.push(`${page} -> ${ref}`);
  }
}

if (placeholderLinks.length) {
  console.error('Placeholder links found in rendered HTML:');
  for (const item of placeholderLinks) console.error('  ' + item);
}
if (broken.length) {
  console.error('Broken internal links:');
  for (const item of broken) console.error('  ' + item);
}

if (broken.length || placeholderLinks.length) process.exit(1);
console.log(`Checked ${files.length} HTML files: all internal links and assets resolve.`);
