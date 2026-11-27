// A small static server that compresses text the way GitHub Pages does, for realistic
// performance tests.   node tools/dev/serve.js [port]   (default 8001)
const http = require('http'); const fs = require('fs'); const path = require('path'); const zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..');
const port = Number(process.argv[2] || 8001);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.mjs': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain', '.md': 'text/markdown', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(ROOT, '404.html')));
  }
  const ext = path.extname(file);
  const body = fs.readFileSync(file);
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=600' };
  if (/\.(html|css|js|mjs|json|svg|xml|txt|md)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) {
    headers['Content-Encoding'] = 'gzip';
    return res.writeHead(200, headers).end(zlib.gzipSync(body));
  }
  res.writeHead(200, headers).end(body);
}).listen(port, '127.0.0.1', () => console.log(`Serving ${ROOT} with gzip at http://localhost:${port}`));
