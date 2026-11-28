// Local static dev server for TURKEY RUN: THANKSGIVING BREAKOUT (Node 22+, zero dependencies).
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('./game', import.meta.url));
const port = Number(process.env.PORT ?? 4173);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

const server = createServer((req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0];
  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = normalize(join(rootDir, relPath));
  if (!fullPath.startsWith(rootDir)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const st = statSync(fullPath);
    if (!st.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    const ext = extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' });
    res.end(readFileSync(fullPath));
  } catch {
    res.writeHead(404).end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`TURKEY RUN serving on http://127.0.0.1:${port}/`);
});
