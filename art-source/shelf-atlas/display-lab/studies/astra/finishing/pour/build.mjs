// Write a single private HTML file. Include the die, artwork, WebGL renderer and license.
import {readFileSync} from 'node:fs'
const read=rel=>readFileSync(new URL(rel,import.meta.url),'utf8')
const three='../../../../../../../archive/gray-store/node_modules/three/'
const data={sheet:read('cup-carton.svg'),core:read(three+'build/three.core.js'),
  renderer:read(three+'build/three.module.js'),license:read(three+'LICENSE')}
process.stdout.write(read('fold.html')
 .replace('<!--SHEET-->',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
 .replace('<!--SCENE-->',()=>read('fold.js')))
