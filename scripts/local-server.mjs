// Local "Cloudflare Pages" preview: serves the built dist/ folder AND runs the
// Pages Functions from functions/api/ so the newsletter and contact forms work
// with your .env secrets on your machine.
//
// Usage: npm run preview:pages   (builds, then serves on http://localhost:8789)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT ?? 8789);
const host = process.env.HOST ?? '127.0.0.1';

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};

const apiDir = path.join(root, 'functions', 'api');
const apiRoutes = new Map();
if (fs.existsSync(apiDir)) {
  for (const file of fs.readdirSync(apiDir)) {
    if (!/\.(ts|js|mjs)$/.test(file)) continue;
    const name = file.replace(/\.(ts|js|mjs)$/, '');
    const mod = await import(pathToFileURL(path.join(apiDir, file)).href);
    apiRoutes.set(name, mod);
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function serveFile(res, file) {
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${host}:${port}`);

  if (url.pathname.startsWith('/api/')) {
    const routeName = url.pathname.replace(/^\/api\//, '').replace(/\/+$/, '');
    const mod = apiRoutes.get(routeName);
    if (!mod) return sendJson(res, 404, { ok: false, message: 'Not found.' });
    const handlerName = `onRequest${(req.method ?? 'GET').charAt(0)}${(req.method ?? 'GET').slice(1).toLowerCase()}`;
    const handler = mod[handlerName] ?? mod.onRequest;
    if (typeof handler !== 'function') return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const request = new Request(url.toString(), {
      method: req.method,
      headers: {
        'Content-Type': req.headers['content-type'] ?? 'application/json',
        'CF-Connecting-IP': req.headers['cf-connecting-ip'] ?? '127.0.0.1',
      },
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
    });
    try {
      const response = await handler({ request, env: process.env });
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      res.end(await response.text());
    } catch (error) {
      console.error(`[api/${routeName}] error`, error);
      sendJson(res, 500, { ok: false, message: 'Internal error.' });
    }
    return;
  }

  let pathname = decodeURIComponent(url.pathname);
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let file = path.join(dist, safePath);
  if (!file.startsWith(dist)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return serveFile(res, file);
  if (fs.existsSync(`${file}.html`)) return serveFile(res, `${file}.html`);
  if (fs.existsSync(path.join(file, 'index.html'))) return serveFile(res, path.join(file, 'index.html'));

  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(dist, '404.html')).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Local Pages preview running at http://${host}:${port}`);
  console.log(`API routes: ${[...apiRoutes.keys()].map((k) => `/api/${k}`).join(', ') || '(none)'}`);
  console.log(`Secrets loaded from env: BREVO_API_KEY=${process.env.BREVO_API_KEY ? 'yes' : 'no'}, BREVO_LIST_ID=${process.env.BREVO_LIST_ID ?? '—'}`);
});
