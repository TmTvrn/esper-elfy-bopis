// Bakes modelled characters into assets/figures.bin.mjs: a few thousand flat one-colour triangles each.
//   node tools/bakes/figures.mjs            all of LIST
//   node tools/bakes/figures.mjs brine vug  only these; the others stay as they are
//   FIG_SRC=<folder>  where the LFS files have been fetched, laid out like the repository (default: the repository)
// To add a figure, add a row to LIST, fetch its file (git lfs pull --include=<path>) and run this again.
// A finished low-poly model takes over from the row's source: put it at art-source/final-models/<slug>.glb, one flat color a
// triangle (material color or vertex color, emissive for glow). It keeps every triangle, up to the number in MOST.
// Left out on looking: patchgrowl (reads as a cat), globule (reads as a person), scenery/fort (studded bricks, another maker's),
// hatch (a dragon), spume (reads as a bear), groundkeep (chest marks read as letters).
// A row: slug, name, source (.glb or a cast module#export), height in metres, triangles, and extras
// { w: widest it may be, turn: quarter turns to bring its front to the south }.
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {bakeFigures, saveFigures} from '../lib/bake-figures.mjs'
import {PARK, REPO} from '../lib/paths.mjs'

const LAB = 'art-source/shelf-atlas/display-lab/',
  N = LAB + 'studies/neon/'
const vendor = n => N + `vendor-art/sculpts/${n}/${n}.glb`,
  cast = (f, e) => LAB + `floor/${f}.js#${e}`
const G = 2000,
  C = 1600,
  H = 4000
const LIST = [
  // gallery characters, street size
  ['nova_twinkle', 'Nova Twinkle', vendor('nova_twinkle'), 1.45, G],
  ['pluvia_grey', 'Pluvia Grey', vendor('rain_belle'), 1.6, G],
  ['vitreel', 'Vitreel', N + 'batch-4/vitreel/vitreel_b4.glb', 1.6, G],
  ['puffpet', 'Puffpet', vendor('gem_grinner'), 1.2, G],
  ['trunkle', 'Trunkle', vendor('maw_chest'), 1.25, G],
  ['bow_spectra', 'Bow Spectra', vendor('prism_titan'), 1.8, G],
  ['lullabane', 'Lullabane', N + 'batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb', 1.75, G],
  ['lanterngrin', 'Lanterngrin', vendor('lanterngrin'), 1.6, G],
  ['orbitot', 'Orbitot', vendor('orbitot'), 1.2, G],
  ['periscout', 'Periscout', vendor('goggle_strider'), 1.4, G],
  ['buzzglow', 'Buzzglow', vendor('neon_box'), 1.3, G],
  ['crinkleton', 'Crinkleton', N + 'batch-4/crinkleton/crinkleton_b4.glb', 1.4, G],
  ['scoreblaze', 'Scoreblaze', N + 'batch-5/scoreblaze/scoreblaze_b5.glb', 1.5, G],
  ['tidebauble', 'Tidebauble', vendor('tidebauble'), 1.3, G],
  ['isolde_coldfire', 'Isolde Coldfire', vendor('frost_puff'), 1.55, G],
  ['countess_driftbell', 'Countess Driftbell', vendor('jelly_ballerina'), 1.65, G],
  ['snorkmaw', 'Snorkmaw', vendor('hazard_ogre'), 1.7, G],
  ['drizzle_bead', 'Drizzle Bead', vendor('drip_harpist'), 1.5, G],
  ['dahl_ironbloom', 'Dahl Ironbloom', vendor('jet_knuckle'), 1.7, G],
  ['hush_behind', 'Hush-Behind', N + 'batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb', 1.8, 2400],
  ['sporelight_drifter', 'Sporelight Drifter', N + 'batch-2/sporelight-drifter/sporelight_drifter_b2.glb', 1.6, G],
  ['thornwail', 'Thornwail', N + 'batch-4/thornwail/thornwail_b4.glb', 1.7, G],
  ['boggleflop', 'Boggleflop', vendor('boggleflop'), 1.2, G],
  ['chalkfiend', 'Chalkfiend', vendor('chalkfiend'), 1.35, G],
  ['quillbreach', 'Quillbreach', vendor('quillbreach'), 1.45, G],
  // water, goo and stone casts built in code
  ['drainspout', 'Drainspout', cast('wave-cast', 'waveCast'), 1.5, C],
  ['brine', 'Brine', cast('brine-cast', 'brineCast'), 1.5, C],
  ['polyp', 'Polyp', cast('polyp-cast', 'polypCast'), 1.25, C],
  ['lagoon', 'Lagoon', cast('lagoon-cast', 'lagoonCast'), 1.3, C],
  ['geyser', 'Geyser', cast('geyser-cast', 'geyserCast'), 1.5, C],
  ['puddle', 'Puddle', cast('puddle-cast', 'puddleCast'), 1.2, C],
  ['wrack', 'Wrack', cast('wrack-cast', 'wrackCast'), 1.4, C],
  ['plasmo', 'Plasmo', cast('plasmo-cast', 'plasmoCast'), 1.3, C],
  ['shardling', 'Shardling', cast('shardling', 'shardling'), 1.2, C],
  ['vug', 'Vug', cast('vug-cast', 'vugCast'), 1.3, C],
  // oversized department pieces
  ...[
    ['compact', 'Giant Mirror Box', 2.2],
    ['windup', 'Giant Wind-up', 2.4],
    ['crayons', 'Giant Crayons', 2.4],
    ['rail', 'Giant Toy Engine', 2.0],
    ['harp', 'Giant Locket', 2.7],
    ['gloop', 'Giant Star Press', 2.2],
    ['drums', 'Giant Block Castle', 2.2],
  ].map(([s, n, h]) => ['big_' + s, n, LAB + `scenery/${s}.glb`, h, H, {w: 2.3}]),
  ...[['tread', 'Giant Tread', 2.3], ['skate', 'Giant Skate', 2.0], ['oven', 'Giant Oven', 2.4]].map(([s, n, h]) => ['big_' + s, n, `art-source/departments/${s}.glb`, h, H, {w: 2.3}]),
  // walk-up landmarks and the greeter
  ['wander_stage', 'Wander Stage', 'art-source/landmarks/wander-stage.glb', 3, 5000, {w: 3.6}],
  ['sighing_arch', 'Sighing Arch', 'art-source/landmarks/sighing-arch.glb', 3, 5000, {w: 3.6}],
  ['the_forgotten', 'The Forgotten', 'art-source/landmarks/the-forgotten.glb', 2.8, 5000, {w: 3.6}],
  ['hushery', 'Hushery', 'art-source/landmarks/hushery.glb', 3, 5000, {w: 3.6}],
  ['ollo', 'Ollo', 'art-source/ollo/ollo.glb', 1.5, G],
]

// the most triangles a finished model may have, by the budget its row had for a thinned one
const MOST = {[C]: 2400, [G]: 2600, 2400: 2800, [H]: 4000, 5000: 5000}
const rows = LIST.map(row => {
  const [slug, name, , height, budget, extras] = row,
    done = `art-source/final-models/${slug}.glb`
  return existsSync(resolve(REPO, done)) ? [slug, name, resolve(REPO, done), height, MOST[budget], {...extras, turn: 0, made: true}] : row
})
const only = process.argv.slice(2),
  strange = only.filter(s => !LIST.some(([slug]) => slug === s))
if (strange.length) throw Error(`not in LIST: ${strange.join(', ')}`)
const chosen = only.length ? rows.filter(([slug]) => only.includes(slug)) : rows,
  baked = await bakeFigures(chosen)
if (baked.length < chosen.length)
  throw Error(`${chosen.length - baked.length} sources are missing, so nothing was written. Fetch them with git lfs pull, or set FIG_SRC.`)
// the figures not asked for keep the line they had
const before = only.length
  ? readFileSync(resolve(PARK, 'assets/figures.bin.mjs'), 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l.replace(/,$/, '')))
  : []
const figures = LIST.map(([slug]) => [...baked, ...before].find(f => f.slug === slug))
saveFigures('assets/figures.bin.mjs', 'FIGURES', 'tools/bakes/figures.mjs', figures)
// floor sizes for the walking checks of the plan
writeFileSync(
  resolve(PARK, 'data/figure-sizes.json'),
  JSON.stringify(Object.fromEntries(figures.map(f => ['fig_' + f.slug, [f.w, f.d]]))) + '\n',
)
console.log(
  figures.length,
  'figures',
  figures.reduce((n, f) => n + f.nt, 0),
  'triangles',
)
