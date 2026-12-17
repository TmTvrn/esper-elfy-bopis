// Earth-animal package faces on the Display Lab floor. No browser.
//   node coordination/claude/round-3/tools/animal-faces.mjs --root <worktree> [--archive] [--json out.json]
// Every textured prim (pack or card) on the 47 bays and the extras is one
// face. Its picture key is the atlas `source` ID, or `img#x,y,w,h` (just
// `img` for a whole-image pack). flagged-cells.json holds the contact-sheet
// review: the flagged keys with their category and every reviewed key.
// The floor renders presentStock(buildFloor()) when presentation.js exists;
// --archive counts the unpresented plan, as `?archive=1` does.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
export const review = JSON.parse(readFileSync(path.join(here, 'flagged-cells.json'), 'utf8'))

export const pictureKey = p => p.source || (p.crop ? p.img + '#' + p.crop.join(',') : p.img)

export async function animalFaces(root, { archive = false } = {}) {
  const L = path.join(root, 'art-source/shelf-atlas/display-lab/floor/')
  const { buildFloor } = await import(pathToFileURL(L + 'plan.js').href)
  let plan = buildFloor()
  if (!archive && existsSync(L + 'presentation.js')) {
    const { presentStock } = await import(pathToFileURL(L + 'presentation.js').href)
    plan = presentStock(plan)
  }
  const reviewed = new Set(review.reviewed), flagged = review.flagged
  const fixtures = new Map(), pictures = new Map(), unreviewed = new Map()
  let faces = 0, flaggedFaces = 0
  for (const [kind, list] of [['bay', plan.bays], ['extra', plan.extras]]) for (const b of list) for (const p of b.prims || []) {
    if (!p.img) continue
    faces++
    const key = pictureKey(p), fixture = `${kind} ${b.id} ${b.title} L${b.level}`
    if (!reviewed.has(key)) unreviewed.set(key, (unreviewed.get(key) || new Set()).add(fixture))
    if (!flagged[key]) continue
    flaggedFaces++
    fixtures.set(fixture, (fixtures.get(fixture) || 0) + 1)
    const pic = pictures.get(key) || { key, cat: flagged[key][0], animal: flagged[key][1], faces: 0, fixtures: new Set() }
    pic.faces++; pic.fixtures.add(fixture); pictures.set(key, pic)
  }
  return {
    faces, flaggedFaces, flaggedPictures: pictures.size,
    fixtures: [...fixtures].sort((a, b) => b[1] - a[1]),
    pictures: [...pictures.values()].sort((a, b) => b.faces - a.faces).map(p => ({ ...p, fixtures: [...p.fixtures] })),
    unreviewed: [...unreviewed].map(([key, f]) => ({ key, fixtures: [...f] })),
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opt = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined }
  const root = path.resolve(opt('--root') || '.')
  const r = await animalFaces(root, { archive: process.argv.includes('--archive') })
  console.log(`${r.flaggedFaces} flagged faces of ${r.faces}, ${r.flaggedPictures} flagged pictures, ${r.unreviewed.length} unreviewed pictures`)
  for (const [f, n] of r.fixtures) console.log(String(n).padStart(5) + '  ' + f)
  for (const u of r.unreviewed) console.log('unreviewed  ' + u.key + '  ' + u.fixtures.join('; '))
  if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(r, null, 1))
}
