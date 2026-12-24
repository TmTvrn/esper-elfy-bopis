// The studio's page and files. `node studio/server.mjs` opens it for a person; look.mjs starts its own.
import {createReadStream, existsSync, readdirSync, readFileSync, watch, writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {dirname, extname, join, normalize, sep} from 'node:path'
import {fileURLToPath} from 'node:url'

export const STUDIO = dirname(fileURLToPath(import.meta.url)),
  ROOT = dirname(STUDIO),
  MODELS = join(STUDIO, 'models')
export const slugs = () => readdirSync(MODELS).filter(s => existsSync(join(MODELS, s, 'info.json'))).sort()
export const info = slug => ({slug, ...JSON.parse(readFileSync(join(MODELS, slug, 'info.json')))})

const TYPE = {'.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.css': 'text/css'},
  OPEN = ['studio', 'park/src/core', 'park/node_modules/three'].map(p => join(ROOT, p) + sep)

/** onSaved(slug, report) runs when a page has saved a sheet. */
export function serveStudio({port = 0, live = false, onSaved = () => {}} = {}) {
  const pages = new Set()
  if (live)
    watch(MODELS, {recursive: true}, (_, file) => {
      if (/model\.(mjs|glb)$|\.mjs$/.test(file || '')) for (const p of pages) p.write('data: again\n\n')
    })
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname),
      send = (code, type, body) => response.writeHead(code, {'content-type': type, 'cache-control': 'no-store'}).end(body)
    try {
      if (path === '/') return send(200, 'text/html', readFileSync(join(STUDIO, 'page/index.html')))
      if (path === '/models.json')
        return send(
          200,
          'application/json',
          JSON.stringify(slugs().map(s => ({...info(s), files: readdirSync(join(MODELS, s))}))),
        )
      if (path === '/changes') {
        response.writeHead(200, {'content-type': 'text/event-stream', 'cache-control': 'no-store'})
        pages.add(response)
        return request.on('close', () => pages.delete(response))
      }
      if (request.method === 'POST' && path.startsWith('/save/')) {
        const slug = path.slice(6)
        if (!slugs().includes(slug)) return send(404, 'text/plain', 'no such model')
        let body = ''
        for await (const part of request) body += part
        const {picture, report} = JSON.parse(body)
        if (picture) writeFileSync(join(MODELS, slug, 'sheet.webp'), Buffer.from(picture.split(',')[1], 'base64'))
        onSaved(slug, report)
        return send(200, 'text/plain', 'saved')
      }
      const file = normalize(join(ROOT, path))
      if (!OPEN.some(p => file.startsWith(p)) || !existsSync(file)) return send(404, 'text/plain', 'not found')
      response.writeHead(200, {'content-type': TYPE[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'})
      createReadStream(file).pipe(response)
    } catch (e) {
      send(500, 'text/plain', e.message)
    }
  })
  return new Promise((done, failed) => server.once('error', failed).listen(port, '127.0.0.1', () => done(server)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serveStudio({port: 5190, live: true})
  console.log('Studio: http://127.0.0.1:5190/  Saving a model.mjs or model.glb redraws the page.')
}
