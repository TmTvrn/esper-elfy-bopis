// Runs a list of character sources through the thinner in the browser. Used by the street-size and the shelf-size bake.
import {existsSync, realpathSync, statSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {inPark} from './browser.mjs'
import {PARK, REPO} from './paths.mjs'
const LFS_POINTER = 300 // bytes: a file smaller than this has not been fetched yet

/** Rows as described in tools/bakes/figures.mjs. Code casts come from the repository; models may live in FIG_SRC. */
export const bakeFigures = rows =>
  inPark('/blank', async page => {
    const baked = [],
      models = resolve(process.env.FIG_SRC || REPO)
    for (const [slug, name, source, ...rest] of rows) {
      const [file, maker] = source.split('#'),
        path = resolve(maker ? REPO : models, file)
      if (!existsSync(path) || statSync(path).size < LFS_POINTER) {
        console.error('missing', slug, file)
        continue
      }
      const row = [slug, name, realpathSync(path) + (maker ? '#' + maker : ''), ...rest]
      const figure = await page.evaluate(async row => (await import('/tools/bakes/figure-thinner.mjs')).bake(row, ''), row)
      baked.push(figure)
      console.log(
        slug,
        figure.was,
        '->',
        figure.nt,
        'glow',
        figure.ng,
        `${figure.w}x${figure.h}x${figure.d}`,
        Math.round(figure.data.length / 1024) + 'k',
      )
    }
    return baked
  })

export const saveFigures = (file, list, tool, figures) =>
  writeFileSync(
    resolve(PARK, file),
    `// Written by ${tool}. Do not edit.\nexport const ${list}=[\n` +
      figures.map(({was, ...figure}) => JSON.stringify(figure)).join(',\n') +
      '\n]\n',
  )
