// Local static server for the Display Lab (no dependencies). node tools/serve.mjs [port]
// Serve only the viewer, its photo references and the installed Three modules on loopback.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const lab = 'art-source/shelf-atlas/display-lab/'
const photos = 'art-source/shelf-atlas/research/photos/'
const allow = [
  /^art-source\/shelf-atlas\/display-lab\/(?:index\.html|(?:lab|displays)\/[\w-]+\.(?:js|css))$/,
  /^game\/node_modules\/three\/build\/three\.(?:core|module)\.js$/,
]
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/plain' }
const port = +process.argv[2] || 5199
http.createServer((req, res) => {
  function miss() { res.writeHead(404); res.end('not found') }
  if (!['GET', 'HEAD'].includes(req.method) || !['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) return miss()
  let rel
  try { rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) }
  catch { return miss() }
  if (!rel) { res.writeHead(302, { location: '/' + lab + '?lowmem' }); return res.end() }
  if (rel === lab) rel += 'index.html'
  if (!allow.some(re => re.test(rel)) && !(rel.startsWith(photos) && /^[\w-]+\/[\w .-]+\.webp$/.test(rel.slice(photos.length)))) return miss()
  const file = path.join(root, rel)
  try { if (fs.realpathSync(file) !== file) return miss() } catch { return miss() }
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found') }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(data)
  })
}).listen(port, '127.0.0.1', () => console.log(`Display Lab: http://127.0.0.1:${port}/art-source/shelf-atlas/display-lab/`))
