// Lets Node resolve the bare name 'three' the way the park's build does. Import this first, then load park modules with import().
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import {threeFile} from './paths.mjs'
const url = pathToFileURL(threeFile).href
registerHooks({resolve: (id, context, next) => (id === 'three' ? {url, shortCircuit: true} : next(id, context))})
