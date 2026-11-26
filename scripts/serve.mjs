import http from 'node:http';
import { readFile, stat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm' };
const csp = ["default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self'", "worker-src 'self' blob:", 'frame-src https:', "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join('; ');
function inside(base, target) {
  const relative = path.relative(base, target);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}
export function resolvePath(url) {
  try {
    const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
    if (/[\\:\x00-\x1f]/.test(pathname)) return null;
    const target = path.resolve(root, '.' + pathname);
    if (!inside(root, target)) return null;
    return target === root ? path.join(root, 'index.html') : target;
  } catch { return null; }
}
export function createServer() {
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const host = `127.0.0.1:${req.socket.localPort}`;
    // Loopback binding alone does not prevent DNS rebinding or cross-site requests.
    if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== `http://${host}`) || (req.headers['sec-fetch-site'] === 'cross-site' && req.headers['sec-fetch-mode'] !== 'navigate')) {
      res.writeHead(403); res.end('Origen no permitido'); return;
    }
    if (!['GET', 'HEAD'].includes(req.method)) { res.setHeader('Allow', 'GET, HEAD'); res.writeHead(405); res.end(); return; }
    if (req.url === '/trazo-health') {
      res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ app: 'trazo-local' })); return;
    }
    try {
      const file = resolvePath(req.url);
      if (!file || !types[path.extname(file)]) { res.writeHead(404); res.end(); return; }
      const realRoot = await realpath(root);
      const realFile = await realpath(file);
      if (!inside(realRoot, realFile)) { res.writeHead(403); res.end(); return; }
      if (!(await stat(realFile)).isFile()) { res.writeHead(404); res.end(); return; }
      res.setHeader('Content-Type', types[path.extname(file)]);
      res.setHeader('Cache-Control', file.includes(path.sep + 'assets' + path.sep) ? 'public, max-age=31536000, immutable' : 'no-cache');
      res.setHeader('Vary', 'Accept-Encoding');
      let servedFile = realFile;
      if (/\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
        try {
          const compressed = await realpath(file + '.gz');
          if (inside(realRoot, compressed) && (await stat(compressed)).isFile()) { servedFile = compressed; res.setHeader('Content-Encoding', 'gzip'); }
        } catch { /* Precompressed representation is optional. */ }
      }
      const body = req.method === 'HEAD' ? undefined : await readFile(servedFile);
      res.writeHead(200); res.end(body);
    } catch { if (!res.headersSent) res.writeHead(404); res.end('Archivo no encontrado'); }
  });
  server.requestTimeout = 15_000; server.headersTimeout = 10_000; server.maxRequestsPerSocket = 100;
  return server;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer();
  server.on('error', err => { console.error(err.code === 'EADDRINUSE' ? 'El puerto 4173 ya esta en uso. No se ha iniciado otro servidor.' : err.message); process.exitCode = 1; });
  server.listen(4173, '127.0.0.1', () => console.log('Trazo listo en http://127.0.0.1:4173 — Ctrl+C para cerrar.'));
}
