// One Vite server for the park, shared by the dev page and every tool that needs a browser.
import {createServer} from 'vite'
import {PARK, REPO, threeAlias} from './paths.mjs'
import {pageShell} from './page-shell.mjs'
import {enginePack} from './engine-pack.mjs'

/** The page shell with the viewer loaded as a module, for a server that knows Vite. */
export const page = (code = 'src/main.mjs') =>
  pageShell().replace(
    '<script>/*viewer*/</script>',
    `<script type="module" src="/${code}"></script>`,
  )
const BLANK = '<!doctype html><title>bake</title>'
/** /lab/drive opens src/shift/drive/lab.mjs on an empty page: a small room to try one part of the game without the park. */
const lab = name =>
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name} lab</title><style>html,body{margin:0;height:100%;overflow:hidden}</style><script type="module" src="/src/shift/${name}/lab.mjs"></script>`

/** /scene/little-lagoon opens one room alone on the workbench of studio/scene. */
const scene = () =>
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Workbench</title><script type="module" src="/@fs${REPO}/studio/scene/page.mjs"></script>`

/** Serves the park at / and an empty page at /blank. With `watch` the page reloads when a file changes. */
export async function servePark({port = 0, watch = false, cacheDir} = {}) {
  const server = await createServer({
    root: PARK,
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    appType: 'custom',
    ...(cacheDir && {cacheDir}),
    resolve: {alias: threeAlias},
    optimizeDeps: {noDiscovery: true, include: []},
    server: {port, host: '127.0.0.1', fs: {strict: false}, ...(watch ? {} : {hmr: false, watch: null})},
    plugins: [
      enginePack(),
      {
        name: 'park-page',
        configureServer(s) {
          s.middlewares.use(async (request, response, next) => {
            const path = request.url.split('?')[0],
              html =
                path === '/blank'
                  ? BLANK
                  : path === '/page-lab'
                    ? await s.transformIndexHtml(request.url, page('src/guest/lab.mjs'))
                  : /^\/lab\/[\w-]+$/.test(path)
                    ? await s.transformIndexHtml(request.url, lab(path.slice(5)))
                    : /^\/scene\/[\w-]+$/.test(path)
                      ? await s.transformIndexHtml(request.url, scene())
                    : path === '/' || path === '/index.html'
                      ? await s.transformIndexHtml(request.url, page())
                      : null
            if (html === null) return next()
            response.setHeader('content-type', 'text/html')
            response.end(html)
          })
        },
      },
    ],
  })
  return server.listen()
}
