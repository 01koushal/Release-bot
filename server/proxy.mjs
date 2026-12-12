// Optional production server: serves ./dist and proxies the releases endpoint to n8n,
// adding the auth header server-side so no secret reaches the browser.
// Usage: set VITE_API_BASE_URL=same-origin, then `npm run build && npm start`.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist');
const upstream = (process.env.N8N_BASE_URL || '').replace(/\/+$/, '');
const PATH = '/webhook/releaseradar/releases';
const port = Number(process.env.PORT || 8080);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };

if (!upstream) console.warn('N8N_BASE_URL is not set: the releases endpoint will return 500.');

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === PATH && req.method === 'GET') {
    try {
      const headers = { Accept: 'application/json' };
      if (process.env.N8N_AUTH_HEADER_NAME && process.env.N8N_AUTH_HEADER_VALUE) headers[process.env.N8N_AUTH_HEADER_NAME] = process.env.N8N_AUTH_HEADER_VALUE;
      const r = await fetch(upstream + PATH, { headers, signal: AbortSignal.timeout(15000) });
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' });
      res.end(Buffer.from(await r.arrayBuffer()));
    } catch { res.writeHead(502).end('Upstream unavailable'); }
    return;
  }
  let file = normalize(join(root, url.pathname === '/' ? 'index.html' : url.pathname));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try { if (!(await stat(file)).isFile()) throw 0; } catch { file = join(root, 'index.html'); }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
}).listen(port, () => console.log(`ReleaseRadar on http://localhost:${port}`));
