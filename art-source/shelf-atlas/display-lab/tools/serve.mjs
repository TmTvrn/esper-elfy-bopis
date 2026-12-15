// Local static server for the Display Lab (no dependencies). node tools/serve.mjs [port]
// Serves only art-source/shelf-atlas/ and game/node_modules/three/ from the repo, on 127.0.0.1.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const allow = ['art-source/shelf-atlas/', 'game/node_modules/three/']
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/plain' }
const port = +process.argv[2] || 5199
http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '')
  const file = path.resolve(root, rel) + (rel.endsWith('/') ? '/index.html' : '')
  if (!file.startsWith(root + path.sep) || !allow.some(a => rel.startsWith(a))) { res.writeHead(404); return res.end('not found') }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found') }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(data)
  })
}).listen(port, '127.0.0.1', () => console.log(`Display Lab: http://127.0.0.1:${port}/art-source/shelf-atlas/display-lab/`))
