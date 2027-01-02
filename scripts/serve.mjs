// Opens the game on this computer: npm start, then http://localhost:5181
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
const dir = new URL('../public/', import.meta.url), type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2' };
createServer(async (q, a) => {
  const f = basename(q.url.split('?')[0]) || 'index.html';
  try { const b = await readFile(new URL(f, dir)); a.writeHead(200, { 'Content-Type': type[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); a.end(b); }
  catch { a.writeHead(404); a.end('Not found'); }
}).listen(5181, '127.0.0.1', () => console.log('Open http://localhost:5181'));
