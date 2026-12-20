import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const postsDir = path.join(root, 'src/content/posts');
const outPosts = path.join(root, 'public/images/posts');
const outOg = path.join(root, 'public/og');
const outImages = path.join(root, 'public/images');
const outProjects = path.join(root, 'public/images/projects');

for (const dir of [outPosts, outOg, outImages, outProjects]) {
  fs.mkdirSync(dir, { recursive: true });
}

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const TAG_COLORS = {
  AI: '#f472b6',
  Cloud: '#38bdf8',
  DevOps: '#6ee7a8',
  Kubernetes: '#6ee7a8',
  Terraform: '#a78bfa',
  'CI/CD': '#60a5fa',
  Security: '#fbbf24',
  Interviews: '#fb923c',
  Career: '#2dd4bf',
};

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapText(text, maxChars, maxLines = 3) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    trimmed[maxLines - 1] = `${trimmed[maxLines - 1].slice(0, maxChars - 1)}…`;
    return trimmed;
  }
  return lines;
}

function dots(width, height, spacing, color) {
  let out = '';
  for (let y = spacing; y < height; y += spacing) {
    for (let x = spacing; x < width; x += spacing) {
      out += `<circle cx="${x}" cy="${y}" r="1.6" fill="${color}" opacity="0.22"/>`;
    }
  }
  return out;
}

function coverSvg({ title, tag, index, width, height, brand = 'Tharuka Dilshara', badge = 'SAMPLE POST' }) {
  const accent = TAG_COLORS[tag] ?? '#6ee7a8';
  const isOg = height === 630;
  const scale = isOg ? 0.94 : 1;
  const titleSize = isOg ? 60 : 62;
  const lines = wrapText(title, isOg ? 26 : 24, 3);
  const titleStartY = isOg ? 260 : 270;
  const lineHeight = titleSize * 1.16;
  const num = String(index + 1).padStart(2, '0');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07110c"/>
      <stop offset="55%" stop-color="#06100b"/>
      <stop offset="100%" stop-color="#0a1712"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.2" r="0.75">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  ${dots(width, height, 28, accent)}
  <circle cx="${width - 170}" cy="${height - 60}" r="230" fill="none" stroke="${accent}" stroke-opacity="0.16" stroke-width="2"/>
  <circle cx="${width - 170}" cy="${height - 60}" r="150" fill="none" stroke="${accent}" stroke-opacity="0.12" stroke-width="2"/>
  <text x="${width - 56}" y="${height - 26}" text-anchor="end" font-family="${FONT}" font-size="${isOg ? 190 : 220}" font-weight="700" fill="#ffffff" opacity="0.045">${num}</text>

  <g transform="translate(64, 58)">
    <rect x="0" y="0" width="${Math.max(150, tag.length * 14 + 46)}" height="42" rx="21" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.6"/>
    <circle cx="22" cy="21" r="5" fill="${accent}"/>
    <text x="38" y="27" font-family="${FONT}" font-size="17" font-weight="600" fill="${accent}">${esc(tag)}</text>
    <text x="${Math.max(150, tag.length * 14 + 46) + 20}" y="27" font-family="${FONT}" font-size="16" font-weight="600" letter-spacing="2" fill="#98a6a0">${esc(badge)}</text>
  </g>

  <g transform="translate(64, ${titleStartY - titleSize})">
    ${lines
      .map(
        (line, i) =>
          `<text x="0" y="${i * lineHeight}" font-family="${FONT}" font-size="${titleSize}" font-weight="700" fill="#f1f5f3" letter-spacing="-1.2">${esc(line)}</text>`,
      )
      .join('\n    ')}
  </g>

  <g transform="translate(64, ${height - 74})">
    <rect x="0" y="-22" width="${width - 128}" height="1" fill="#ffffff" opacity="0.1"/>
    <rect x="0" y="4" width="38" height="38" rx="12" fill="#0c1210" stroke="${accent}" stroke-width="1.5"/>
    <text x="19" y="29" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="700" fill="${accent}">&gt;_</text>
    <text x="54" y="29" font-family="${FONT}" font-size="19" font-weight="600" fill="#f1f5f3">${esc(brand)}</text>
    <text x="${width - 152}" y="29" text-anchor="end" font-family="${FONT}" font-size="16" fill="#98a6a0">DevOps · Cloud · Automation</text>
  </g>
  <rect x="0" y="${height - 6}" width="${width}" height="6" fill="${accent}"/>
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#fade)"/>
</svg>`;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  const fm = match ? match[1] : '';
  const get = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
    return m ? m[1].trim() : '';
  };
  const title = get('title').replace(/^["']|["']$/g, '');
  const coverTitle = get('coverTitle').replace(/^["']|["']$/g, '') || get('seoTitle').replace(/^["']|["']$/g, '') || title;
  const cover = get('cover').replace(/^["']|["']$/g, '');
  const tagLine = get('tag');
  const tags = [...tagLine.matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
  const draft = get('draft') === 'true';
  const sample = get('sample') === 'true';
  return { title, coverTitle, cover, tag: tags[0] ?? 'DevOps', draft, sample };
}

async function generatePosts() {
  const files = fs
    .readdirSync(postsDir)
    .filter((file) => file.endsWith('.md'))
    .sort();
  const manifest = [];

  for (const [index, file] of files.entries()) {
    const slug = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
    const { coverTitle, cover, tag, sample } = parseFrontmatter(raw);
    const title = coverTitle;
    const badge = sample ? 'SAMPLE POST' : 'ARTICLE';

    const coverPath = cover || `/images/posts/${slug}.webp`;
    const coverOut = path.join(root, 'public', coverPath.replace(/^\//, ''));
    fs.mkdirSync(path.dirname(coverOut), { recursive: true });

    await sharp(Buffer.from(coverSvg({ title, tag, index, width: 1200, height: 675, badge })))
      .webp({ quality: 84 })
      .toFile(coverOut);

    const smallCoverOut = coverOut.replace(/\.webp$/, '-640.webp');
    await sharp(Buffer.from(coverSvg({ title, tag, index, width: 1200, height: 675, badge })))
      .resize(640, 360)
      .webp({ quality: 82 })
      .toFile(smallCoverOut);

    const ogSvg = coverSvg({ title, tag, index, width: 1200, height: 630, badge });
    await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(path.join(outOg, `${slug}.png`));

    manifest.push({ slug, title, tag, cover: coverPath });
    console.log(`cover+og: ${slug}`);
  }

  return manifest;
}

async function generateAvatar() {
  const sourcePath = path.join(root, 'assets/tharuka.jpeg');
  let pipeline;

  if (fs.existsSync(sourcePath)) {
    pipeline = () => sharp(sourcePath).rotate();
  } else {
    const make = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f2b20"/>
      <stop offset="100%" stop-color="#0a1a14"/>
    </linearGradient>
    <radialGradient id="r" cx="0.7" cy="0.25" r="0.8">
      <stop offset="0%" stop-color="#6ee7a8" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#6ee7a8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="400" fill="url(#g)"/>
  <rect width="400" height="400" fill="url(#r)"/>
  <circle cx="200" cy="200" r="168" fill="none" stroke="#6ee7a8" stroke-opacity="0.2" stroke-width="3"/>
  <circle cx="200" cy="158" r="58" fill="#6ee7a8" fill-opacity="0.86"/>
  <path d="M84 356c0-70 52-122 116-122s116 52 116 122" fill="#6ee7a8" fill-opacity="0.86"/>
</svg>`;
    pipeline = () => sharp(Buffer.from(make(400)));
  }

  await pipeline().resize(128, 128, { fit: 'cover' }).webp({ quality: 88 }).toFile(path.join(outImages, 'avatar-small.webp'));
  await pipeline().resize(256, 256, { fit: 'cover' }).webp({ quality: 88 }).toFile(path.join(outImages, 'avatar.webp'));
  await pipeline().resize(512, 512, { fit: 'cover' }).webp({ quality: 88 }).toFile(path.join(outImages, 'avatar-large.webp'));
  console.log(`avatar-small.webp + avatar.webp + avatar-large.webp (source: ${fs.existsSync(sourcePath) ? 'assets/tharuka.jpeg' : 'placeholder'})`);
}

async function generateDefaultOg() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07110c"/>
      <stop offset="100%" stop-color="#0a1712"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.8" cy="0.15" r="0.8">
      <stop offset="0%" stop-color="#6ee7a8" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#6ee7a8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  ${dots(1200, 630, 28, '#6ee7a8')}
  <circle cx="1010" cy="560" r="250" fill="none" stroke="#6ee7a8" stroke-opacity="0.16" stroke-width="2"/>
  <circle cx="1010" cy="560" r="160" fill="none" stroke="#6ee7a8" stroke-opacity="0.12" stroke-width="2"/>
  <g transform="translate(72, 92)">
    <rect x="0" y="0" width="292" height="44" rx="22" fill="#6ee7a8" fill-opacity="0.14" stroke="#6ee7a8" stroke-opacity="0.55"/>
    <circle cx="24" cy="22" r="5" fill="#6ee7a8"/>
    <text x="40" y="28" font-family="${FONT}" font-size="17" font-weight="600" fill="#6ee7a8">CEO &amp; Founder at Zoy</text>
    <text x="0" y="150" font-family="${FONT}" font-size="86" font-weight="700" letter-spacing="-2.5" fill="#6ee7a8">Tharuka Dilshara</text>
    <text x="0" y="222" font-family="${FONT}" font-size="36" font-weight="600" fill="#f1f5f3">DevOps Engineer &amp; AI Automation Specialist</text>
    <text x="0" y="292" font-family="${FONT}" font-size="26" fill="#98a6a0">Driving scalable infrastructure, automation, and AI workflows.</text>
    <text x="0" y="404" font-family="${FONT}" font-size="22" fill="#98a6a0">Cloud · Kubernetes · Terraform · CI/CD · AI Infrastructure</text>
  </g>
  <rect x="0" y="624" width="1200" height="6" fill="#6ee7a8"/>
</svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(outOg, 'default.png'));
  console.log('og/default.png');
}

async function generatePrReviewAgentDiagram() {
  const width = 1200;
  const height = 675;
  const accent = '#6ee7a8';
  const line = '#2a3d34';

  const pill = (x, y, w, h, label) => {
    const lines = label.split('\n');
    const fs = lines.length > 1 ? 15 : 17;
    const lh = fs * 1.3;
    const startY = y + h / 2 + fs * 0.35 - ((lines.length - 1) * lh) / 2;
    return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#0c1210" stroke="${line}" stroke-width="1.5"/>
    <rect x="${x}" y="${y}" width="${w}" height="5" rx="2.5" fill="${accent}"/>
    ${lines
      .map(
        (text, i) =>
          `<text x="${x + w / 2}" y="${startY + i * lh}" text-anchor="middle" font-family="${FONT}" font-size="${fs}" font-weight="600" fill="#f1f5f3">${esc(text)}</text>`,
      )
      .join('\n    ')}`;
  };

  const arrow = (x1, y1, x2, y2) => {
    const mid = (x1 + x2) / 2;
    if (y1 === y2) {
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${accent}" stroke-width="2.5"/>
        <path d="M${mid - 4} ${y1 - 7} L${mid + 6} ${y1} L${mid - 4} ${y1 + 7}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    const ymid = (y1 + y2) / 2;
    return `<line x1="${x1}" y1="${y1}" x2="${x1}" y2="${ymid}" stroke="${accent}" stroke-width="2.5"/>
      <line x1="${x1}" y1="${ymid}" x2="${x2}" y2="${ymid}" stroke="${accent}" stroke-width="2.5"/>
      <line x1="${x2}" y1="${ymid}" x2="${x2}" y2="${y2}" stroke="${accent}" stroke-width="2.5"/>
      <path d="M${x2 - 7} ${y2 - 10} L${x2} ${y2} L${x2 + 7} ${y2 - 10}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  };

  // Row 1: trigger -> analyze -> orchestrator -> tools -> artifact
  const r1y = 232;
  const r1h = 80;
  const r1 = [
    { x: 48, w: 180, label: 'GitHub PR event' },
    { x: 258, w: 190, label: 'pr-analyze.yml\n(no secrets)' },
    { x: 478, w: 190, label: 'DeepSeek\norchestrator' },
    { x: 698, w: 250, label: 'Code review · security scan\nrelease notes · risk score' },
    { x: 978, w: 174, label: 'analysis.json\nartifact' },
  ];
  // Row 2: respond -> GitHub comment / Slack alert
  const r2y = 468;
  const r2h = 80;
  const r2 = [
    { x: 48, w: 200, label: 'pr-respond.yml\n(secrets)' },
    { x: 320, w: 230, label: 'GitHub PR comment' },
    { x: 630, w: 220, label: 'Slack alert\n(medium / high risk)' },
  ];

  let shapes = '';
  let arrows = '';
  for (let i = 0; i < r1.length; i += 1) {
    const b = r1[i];
    shapes += pill(b.x, r1y, b.w, r1h, b.label);
    if (i < r1.length - 1) arrows += arrow(b.x + b.w + 6, r1y + r1h / 2, r1[i + 1].x - 10, r1y + r1h / 2);
  }
  for (let i = 0; i < r2.length; i += 1) {
    const b = r2[i];
    shapes += pill(b.x, r2y, b.w, r2h, b.label);
    if (i < r2.length - 1) arrows += arrow(b.x + b.w + 6, r2y + r2h / 2, r2[i + 1].x - 10, r2y + r2h / 2);
  }
  // analysis.json artifact (row 1 last) drops into pr-respond.yml (row 2 first)
  arrows += arrow(1065, r1y + r1h + 8, 148, r2y - 10);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07110c"/>
      <stop offset="100%" stop-color="#0a1712"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  ${dots(width, height, 28, accent)}
  <text x="48" y="66" font-family="${FONT}" font-size="16" font-weight="600" letter-spacing="2" fill="#98a6a0">ARCHITECTURE</text>
  <text x="48" y="118" font-family="${FONT}" font-size="42" font-weight="700" letter-spacing="-1" fill="#f1f5f3">DeepSeek PR Review Agent</text>
  <text x="48" y="156" font-family="${FONT}" font-size="20" fill="#98a6a0">AI-powered pull request review: analyze without secrets, respond from an artifact.</text>
  ${arrows}
  ${shapes}
  <text x="604" y="606" text-anchor="middle" font-family="${FONT}" font-size="16" fill="#98a6a0">Semgrep (OWASP Top Ten) + OSV.dev provide security evidence; DeepSeek summarizes and posts findings.</text>
  <rect x="0" y="${height - 6}" width="${width}" height="6" fill="${accent}"/>
</svg>`;

  await sharp(Buffer.from(svg))
    .webp({ quality: 86 })
    .toFile(path.join(outProjects, 'pr-review-agent.webp'));
  console.log('project: pr-review-agent.webp');
}

function buildIco(pngBuffers, sizes) {
  const count = pngBuffers.length;
  const headerSize = 6 + 16 * count;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  let offset = headerSize;
  pngBuffers.forEach((png, i) => {
    const entry = 6 + i * 16;
    header.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], entry);
    header.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });

  return Buffer.concat([header, ...pngBuffers]);
}

async function generateFavicons() {
  const sourcePath = path.join(root, 'assets/tharuka.jpeg');
  if (!fs.existsSync(sourcePath)) {
    console.log('favicons skipped (assets/tharuka.jpeg not found)');
    return;
  }

  const publicDir = path.join(root, 'public');
  const photo = await sharp(sourcePath)
    .rotate()
    .resize(320, 320, { fit: 'cover' })
    .jpeg({ quality: 85 })
    .toBuffer();
  const photoB64 = photo.toString('base64');
  const photoSmall = await sharp(sourcePath)
    .rotate()
    .resize(128, 128, { fit: 'cover' })
    .jpeg({ quality: 82 })
    .toBuffer();
  const photoSmallB64 = photoSmall.toString('base64');

  // One design for every icon: your photo in a circle with the brand green ring.
  // "none" = transparent outside the circle (browser favicons),
  // "square" = dark rounded tile behind the circle (touch / install icons),
  // "circle" = dark circular backing.
  const iconSvg = (variant, b64 = photoB64) => {
    const tile = variant === 'square';
    const bgShape = tile
      ? '<rect width="64" height="64" rx="14" fill="#050706"/>'
      : variant === 'circle'
        ? '<circle cx="32" cy="32" r="32" fill="#050706"/>'
        : '';
    const r = tile ? 24 : 30;
    const box = r * 2;
    const pos = 32 - r;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  ${bgShape}
  <defs><clipPath id="clip"><circle cx="32" cy="32" r="${r}"/></clipPath></defs>
  <image href="data:image/jpeg;base64,${b64}" width="${box}" height="${box}" x="${pos}" y="${pos}" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip)"/>
  <circle cx="32" cy="32" r="${r}" fill="none" stroke="#6ee7a8" stroke-width="${tile ? 2.5 : 3}"/>
</svg>
`;
  };

  const faviconSvg = iconSvg('none');
  const tileSvg = iconSvg('square');
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), iconSvg('none', photoSmallB64));

  const render = async (svg, size) =>
    sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

  const icoSizes = [16, 32, 48];
  const icoPngs = [];
  for (const size of icoSizes) icoPngs.push(await render(faviconSvg, size));
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), buildIco(icoPngs, icoSizes));

  fs.writeFileSync(path.join(publicDir, 'favicon-16x16.png'), await render(faviconSvg, 16));
  fs.writeFileSync(path.join(publicDir, 'favicon-32x32.png'), await render(faviconSvg, 32));
  fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), await render(tileSvg, 180));
  fs.writeFileSync(path.join(publicDir, 'icon-192.png'), await render(tileSvg, 192));
  fs.writeFileSync(path.join(publicDir, 'icon-512.png'), await render(tileSvg, 512));

  const manifest = {
    name: 'Tharuka Dilshara',
    short_name: 'Tharuka',
    description: 'DevOps Engineer & AI Automation Specialist. CEO & Founder at Zoy.',
    start_url: '/',
    display: 'standalone',
    background_color: '#050706',
    theme_color: '#050706',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
  fs.writeFileSync(
    path.join(publicDir, 'site.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
  );
  console.log('favicon.ico + favicon.svg + png icons + site.webmanifest (same photo design)');
}

async function generatePageOgImages() {
  const pages = [
    { file: 'about.png', title: 'About Tharuka Dilshara', tag: 'DevOps', badge: 'ABOUT' },
    { file: 'certifications.png', title: 'Certifications & Credentials', tag: 'Cloud', badge: 'CERTIFIED' },
    { file: 'projects.png', title: 'Projects & Architecture', tag: 'DevOps', badge: 'PROJECTS' },
    { file: 'career.png', title: 'Career Timeline', tag: 'Career', badge: 'CAREER' },
    { file: 'docs.png', title: 'Docs & Learning Notes', tag: 'Terraform', badge: 'DOCS' },
    { file: 'posts.png', title: 'Posts & Guides', tag: 'DevOps', badge: 'BLOG' },
    { file: 'tags.png', title: 'Browse by Topic', tag: 'AI', badge: 'TAGS' },
    { file: 'contact.png', title: 'Get in Touch', tag: 'DevOps', badge: 'CONTACT' },
  ];
  for (const [i, page] of pages.entries()) {
    const svg = coverSvg({
      title: page.title,
      tag: page.tag,
      index: i + 10,
      width: 1200,
      height: 630,
      badge: page.badge,
    });
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(outOg, page.file));
  }

  // One OG image per docs entry (e.g. the DevOps roadmap PDF note)
  const docsDir = path.join(root, 'src/content/docs');
  if (fs.existsSync(docsDir)) {
    for (const file of fs.readdirSync(docsDir).filter((f) => f.endsWith('.md'))) {
      const raw = fs.readFileSync(path.join(docsDir, file), 'utf8');
      const title = raw.match(/^title:\s*"(.*)"/m)?.[1] ?? file.replace(/\.md$/, '');
      const category = raw.match(/^category:\s*"(.*)"/m)?.[1] ?? 'Docs';
      const svg = coverSvg({
        title,
        tag: category,
        index: 20,
        width: 1200,
        height: 630,
        badge: 'DOCS',
      });
      await sharp(Buffer.from(svg))
        .png({ compressionLevel: 9 })
        .toFile(path.join(outOg, `${file.replace(/\.md$/, '')}.png`));
    }
  }
  console.log('page OG images: ' + (pages.length + 1) + '+');
}

await generatePosts();
await generateAvatar();
await generateDefaultOg();
await generateFavicons();
await generatePrReviewAgentDiagram();
await generatePageOgImages();
console.log('Done.');
