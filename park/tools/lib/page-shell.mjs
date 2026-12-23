// index.html as a browser gets it: its styles, its letters and the park's name put in, so that the page is one file and the first
// picture stands before any code has arrived. The server and the build both ask here.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {PARK} from './paths.mjs'
import {wordmark} from '../../src/guest/wordmark.mjs'

const read = p => readFileSync(resolve(PARK, p), 'utf8')
export function pageShell() {
  const fredoka = /600: '([^']+)'/.exec(read('src/style/lettering.mjs'))[1],
    css = read('src/guest/page.css').replace('fredoka-600', () => 'data:font/woff2;base64,' + fredoka)
  return read('index.html')
    .replace('<link rel="stylesheet" href="src/guest/page.css">', () => `<style>\n${css}</style>`)
    .replace('<!--wordmark-->', wordmark)
}
