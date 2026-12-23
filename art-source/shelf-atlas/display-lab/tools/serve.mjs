// Local static server for the Display Lab (no dependencies). node tools/serve.mjs [port]
// Serve only the viewer, its photo references and the installed Three modules on loopback.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
import {openModelCache} from './model-cache.mjs'
import {isLfsPointerFile} from '../../../../tools/lfs-pointer.mjs'
import {layeredCasts} from '../floor/companion-casts.js'
import {files as huntFiles} from '../floor/finders-pages.js'
import {files as workshopFiles} from '../floor/riftwick-lock.js'
import {printIds} from '../floor/vendor-prints.js'
import {stageFile} from '../floor/jawbox-site.js'
import {cabinetCasts,batch2,batch3,batch5,gallery,polished,approved,studyPath} from '../floor/cabinet-casts.js'
const root = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'))
const lab = 'art-source/shelf-atlas/display-lab/'
const photos = 'art-source/shelf-atlas/research/photos/'
const study=file=>lab+studyPath(file)
const cabinetFiles=new Set(Object.values(cabinetCasts).flatMap(pair=>Object.values(pair).map(study)))
for(const series of [batch2,batch3,batch5,gallery,polished,approved])for(const file of Object.values(series))cabinetFiles.add(study(file))
cabinetFiles.add(study(stageFile))
for(const {shelf,full} of Object.values(layeredCasts)){
  cabinetFiles.add(lab+shelf)
  if(full)cabinetFiles.add(lab+full)
}
const vendorPrint=id=>lab+'prints/vendors/'+id+'.webp'
const vendorFiles=new Set(printIds.map(vendorPrint))
const rainfilm=lab+'prints/motion/sipzip.webm'
vendorFiles.add(rainfilm)
const sailfilm=lab+'prints/motion/blueberry.webm'
vendorFiles.add(sailfilm)
const moonfilm=lab+'prints/motion/moonmilk.webm'
vendorFiles.add(moonfilm)
vendorFiles.add(vendorPrint('moon-sign'))
vendorFiles.add(vendorPrint('goowells-kit'))
vendorFiles.add(vendorPrint('gunkworks-kit'))
vendorFiles.add(vendorPrint('monster-maker'))
vendorFiles.add(vendorPrint('gearbench'))
vendorFiles.add(vendorPrint('traildeck'))
vendorFiles.add(vendorPrint('powerbay'))
vendorFiles.add(vendorPrint('softcourse'))
vendorFiles.add(vendorPrint('glidebay'))
vendorFiles.add(vendorPrint('patchjam'))
vendorFiles.add(vendorPrint('pocketjam'))
vendorFiles.add(vendorPrint('ridecharge'))
vendorFiles.add(vendorPrint('foodline'))
const jobFace=(key,plate='face')=>vendorFiles.add(lab+
  'studies/claude/vendor-production/derivatives/game/faces/'+key+'/'+plate+'-512.webp')
for(const key of ['studies__matts-latch-hideout','retail__sector-13-puzzle-vault',
  'studies__fort-collins-turn-gate','toys__renewal-portal'])jobFace(key)
jobFace('studies__matts-latch-hideout','face-2')
jobFace('studies__jireh-updraft')
jobFace('studies__jireh-updraft','face-2')
jobFace('toys__wingman-pilot-duo')
for(const id of ['studies__junk-ops-cloud-stack','studies__junk-ops-rock-drop']){
  jobFace(id)
  jobFace(id,'mark')
}
for(const id of ['daytide-scent-pair','sewer-mermaid-valve-mist','velvet-chainsaw-scent-trio'])
  jobFace('retail__'+id)
jobFace('retail__velvet-chainsaw-scent-trio','face-2')
for(const id of ['retail__bad-apple-fragrance','retail__dead-battery-society-fragrance','gear__chrome-fang-atomizer']){
  jobFace(id)
  jobFace(id,'mark')
}
jobFace('retail__common-scent-gift-set')
jobFace('retail__common-scent-gift-set','face-2')
for(const id of ['lunar-vine','root-rising','ember-glass','fern-spiral','clearspace','glass-grove','prana-pulse']){
  const name='retail__'+id+'-grove'
  jobFace(name)
  jobFace(name,'mark')
  if(['ember-glass','fern-spiral','prana-pulse'].includes(id))jobFace(name,'face-2')
  if(id==='fern-spiral')jobFace(name,'face-3')
}
const toyFace=(toy,plate)=>jobFace('toys__'+toy,plate)
for(const id of ['toys__juanitos-furrow','toys__noahs-ark-terrace']){
  jobFace(id)
  jobFace(id,'mark')
}
for(const id of ['mudberry-garden-club-clay-letters','neat-and-green-flock-roller',
  'vibrance-balance-tree','garden-eden','yard-solutions-turning-tree',
  'plant-room-trail-display','tom-neff-tile-mist-alcove'])jobFace('gear__'+id)
jobFace('gear__garden-eden','face-2')
jobFace('retail__tulip-turbo-seed-race')
for(const id of ['gear__arrowhead-ranch-trail-shelter','gear__campoodle-nesting-flask',
  'gear__bunker-boy-trail-beacon','gear__ravine-club-trail-pack','retail__buck-wild-camp-kitchen',
  'studies__field-office-press-pocket-guide','studies__nightcrawler-field-lamp'])jobFace(id)
for(const id of ['gear__pogoform-play-furniture','gear__bloblight-lamp-pair','studies__snugbug-nook',
  'toys__peppermoon-crescent-light','toys__phantom-picnic-pouch','toys__plushtosh-pillow-wrap']){
  jobFace(id)
  jobFace(id,'mark')
  if(id!=='gear__pogoform-play-furniture')jobFace(id,'face-2')
}
for(const id of ['gear__basement-ufo-star-jacket','gear__cloudberry-rain-loop-cape',
  'retail__velvet-zip-letter-pockets','gear__blinkcase-orbit-charm','retail__velvet-comet-orbit-pouch']){
  jobFace(id)
  jobFace(id,'face-2')
  jobFace(id,'mark')
}
for(const id of ['retail__bohemian-blends-hangtag','gear__clink-club-chime-bracelet','toys__loopie-charm-stand']){
  jobFace(id)
  jobFace(id,'mark')
}
jobFace('retail__odd-orchid-apparel','mark')
jobFace('gear__charmstorm-letter-studio')
jobFace('studies__static-bloom-ear-cuffs')
jobFace('studies__static-bloom-ear-cuffs','face-2')
vendorFiles.add(lab+'studies/claude/vendor-production/derivatives/faces/gear__charmstorm-letter-studio/mark-small-outlined.svg')
for(const key of ['packier','packier-card'])vendorFiles.add(lab+'studies/astra/finishing/packier/'+key+'.webp')
for(const id of ['gear__coat-field-folding-room','gear__precision-finish-craft-paints','toys__kiln-and-line-light-tiles',
  'toys__doodlevolt-stroke-kit','toys__paintpuddle-studio-roller-pods','toys__scribblepop-star-stamps'])jobFace(id)
jobFace('toys__doodlevolt-stroke-kit','face-2')
jobFace('toys__scribblepop-star-stamps','face-2')
for(const id of ['retail__windveil-makers','retail__virelight-grove']){
  jobFace(id)
  jobFace(id,'face-2')
  jobFace(id,'mark')
}
jobFace('retail__sunpogo-portrait','face-2')
jobFace('retail__think-drip-makers')
jobFace('retail__think-drip-makers','mark')
jobFace('retail__tideform-makers')
jobFace('retail__tideform-makers','face-2')
jobFace('studies__finish-iridescent-serif')
jobFace('studies__finish-orange-blue-flock')
jobFace('studies__finish-orange-blue-flock','face-2')
jobFace('studies__finish-double-slime')
jobFace('studies__finish-bloblight')
jobFace('studies__finish-bloblight','mark')
vendorFiles.add(vendorPrint('jarbar'))
vendorFiles.add(vendorPrint('personal-gifts'))
vendorFiles.add(vendorPrint('three-trails'))
vendorFiles.add(vendorPrint('glideprints'))
vendorFiles.add(vendorPrint('duetprints'))
vendorFiles.add(vendorPrint('enamel-tide'))
vendorFiles.add(vendorPrint('forecourt-post'))
vendorFiles.add(vendorPrint('lobby-post'))
vendorFiles.add(vendorPrint('crew-post'))
vendorFiles.add(vendorPrint('grins-fit'))
vendorFiles.add(vendorPrint('finders-shelf'))
vendorFiles.add(vendorPrint('sky-nectar'))
vendorFiles.add(vendorPrint('night-labels'))
vendorFiles.add(vendorPrint('keepsakes'))
vendorFiles.add(vendorPrint('keepsake-scenes'))
for(const sheet of ['hidden-folds','boatyard-currents','counter-paper'])vendorFiles.add(vendorPrint(sheet))
for(const sheet of [...workshopFiles,'bench'])vendorFiles.add(vendorPrint('riftwick/'+sheet))
for(const sheet of ['windows','textiles','shelf'])vendorFiles.add(vendorPrint('reelroom/'+sheet))
for(const key of huntFiles)vendorFiles.add(vendorPrint('finders/'+key))
vendorFiles.add(lab+'studies/claude/vendor-production/derivatives/surfaces/workshop-threshold/plate-game.webp')
vendorFiles.add(vendorPrint('rideprints'))
vendorFiles.add(vendorPrint('first-play'))
jobFace('studies__gritvow-plate')
jobFace('studies__gritvow-sweepvolt','mark')
jobFace('retail__rh-hvac-access-panel','mark')
jobFace('retail__vitra-floor-track-tiles')
jobFace('retail__vitra-floor-track-tiles','mark')
vendorFiles.add(vendorPrint('moonmilk'))
vendorFiles.add(vendorPrint('dipper'))
for(const id of ['earth-love-rootlight','spartan-pod-guard','relax-ripple'])toyFace(id)
toyFace('spartan-pod-guard','mark')
toyFace('nibbin-letter-board','face-2')
toyFace('fuzzy-theory-plush-and-clip','face-2')
for(const toy of ['fuzzy-theory-plush-and-clip','baby-muscles-grip-rattle','nibbin-letter-board','oddbean-learning-goods-slider-panel',
  'crush-protocol-heart-lock','ghoul-patrol-searchlight']){
  toyFace(toy)
  toyFace(toy,'mark')
}
for(const toy of ['parasite-picnic-pack-comparison','rotten-cherry-arcade-mystery-pack']){
  toyFace(toy)
  toyFace(toy,'face-2')
}
toyFace('cryptid-department-evidence')
toyFace('hazard-berry-charm-set')
vendorFiles.add(vendorPrint('tide-stock'))
vendorFiles.add(lab+'studies/claude/vendor-production/derivatives/game/faces/retail__plume-shard-makers/face-512.webp')
vendorFiles.add(study('vendor-art/structural/crystal-cradle/crystal-cradle-front.webp'))
for(const key of ['mab','hushlurk','tallowgob','mirebelly','madame-devoura','gorehusk'])
  vendorFiles.add(lab+'studies/claude/vendor-production/derivatives/lettering/split-grins/'+key+'/'+key+'-name-outlined.svg')
const allow = [
  /^art-source\/shelf-atlas\/display-lab\/rally\/(?:index\.html|rally\.(?:css|js)|cards\.js|cards\/[a-z]+-[123]\.webp)$/,
  /^art-source\/shelf-atlas\/display-lab\/casting\/(?:roster\.tsv|index\.html|homes\.(?:js|css)|refs\/[a-z0-9_-]+\.jpg)$/,
  /^art-source\/shelf-atlas\/media\/scenes\/\d{3}\.jpg$/,
  /^art-source\/shelf-atlas\/(?:atlas\.css|collectors\.md|packaging\.md)$/,
  /^art-source\/shelf-atlas\/research\/(?:index\.html|catalog\.js|[\w-]+\.csv|photos\/[\w-]+\/manifest\.csv)$/,
  /^art-source\/shelf-atlas\/display-lab\/(?:(?:catalog|staging)\/(?:index\.html|[\w-]+\.(?:js|css))|prints\/(?:\d\d|sofubi-0[1-6])\.webp|scenery\/[a-z]+\.glb)$/,
  /^art-source\/shelf-atlas\/media\/isolated\/\d{3}-\d{2}-[a-z0-9-]+\.(?:jpg|png)$/,
  /^archive\/gray-store\/node_modules\/three\/examples\/jsm\/(?:loaders\/GLTFLoader|utils\/(?:SkeletonUtils|BufferGeometryUtils))\.js$/,
  /^art-source\/shelf-atlas\/display-lab\/(?:index\.html|(?:lab|displays|floor)\/[\w-]+\.(?:js|css))$/,
  /^art-source\/shelf-atlas\/pack-study\/(?:2k|cutouts|study-02\/\d\d)\/\d{3}-\d\d\.png$/,
  /^archive\/gray-store\/src\/(?:[\w-]+\/)*[\w-]+\.(?:js|css|webp)$/,
  /^archive\/gray-store\/data\/layout\/(?:areas\/)?[\w-]+\.(?:js|json)$/,
  /^archive\/gray-store\/node_modules\/three\/build\/three\.(?:core|module)\.js$/,
]
// Serve the game's existing menu and HUD with the private entry module.
// The public entry point has no import or URL pointing back at this folder.
function installed(file, isPointer = isLfsPointerFile) {
  const name = path.join(root, file)
  try { return fs.realpathSync(name) === name && !isPointer(name) }
  catch { return false }
}

export function floorPage(html, { isPointer = isLfsPointerFile } = {}) {
  // The numbered reference photos are local-only. List just those hydrated IDs
  // so a fresh checkout can open any tour without requesting missing or pointer art.
  const dir=path.join(root,'art-source/shelf-atlas/media/scenes')
  const scenes=fs.existsSync(dir) ? fs.readdirSync(dir,{withFileTypes:true})
    .filter(entry=>entry.isFile() && /^\d{3}\.jpg$/.test(entry.name) && installed('art-source/shelf-atlas/media/scenes/'+entry.name, isPointer))
    .map(entry=>entry.name.slice(0,3)) : []
  const has=file=>installed(file, isPointer)
  const companions=Object.keys(layeredCasts).filter(id=>{
    const {shelf,full}=layeredCasts[id]
    return has(lab+shelf)&&(!full||has(lab+full))
  })
  const toys=Object.keys(approved).filter(id=>has(study(approved[id])))
  const pair=Object.values(cabinetCasts.neon3).every(file=>has(study(file)))
  const withHead = html.replace('<head>', `<head>
    <base href="/archive/gray-store/">
    <meta name="lab-cabinet" content="${pair?'neon3':'source'}">
    ${has(study(stageFile))?'<meta name="lab-jawbox" content="installed">':''}
    ${has(rainfilm)?'<meta name="lab-rainfilm" content="installed">':''}
    ${has(moonfilm)?'<meta name="lab-moonfilm" content="installed">':''}
    ${has(sailfilm)?'<meta name="lab-sailfilm" content="installed">':''}
    <meta name="lab-companions" content="${companions.join(',')}">
    <meta name="lab-toys" content="${toys.join(',')}">
    <meta name="lab-vendors" content="${printIds.filter(id=>has(vendorPrint(id))).join(',')}">
    <meta name="lab-scenes" content="${scenes.join(',')}">
    <link rel="icon" href="data:,">
    <link rel="stylesheet" href="/${lab}floor/floor.css">
    <script type="importmap">{"imports":{"three":"/archive/gray-store/node_modules/three/build/three.module.js","three/addons/":"/archive/gray-store/node_modules/three/examples/jsm/"}}</script>`)
  if (withHead === html) throw new Error('floorPage: missing <head> marker')
  const withPlay = withHead.replace(/src="\.?\/src\/main\.js"/, `src="/${lab}floor/play.js"`)
  if (withPlay === withHead) throw new Error('floorPage: missing main.js script marker')
  if (!withPlay.includes('./src/assets/flashfold.webp')) throw new Error('floorPage: missing flashfold.webp hero marker')
  return has('art-source/shelf-atlas/pack-study/2k/039-02.png')
    ? withPlay.replaceAll('./src/assets/flashfold.webp', '/art-source/shelf-atlas/pack-study/2k/039-02.png')
    : withPlay
}
const types = { '.tsv': 'text/tab-separated-values; charset=utf-8', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/plain', '.csv': 'text/csv' }
// Build only on the first guide request. Other pages still work when
// the optional casting study is absent or the placements need review.
let homes
async function castingGuide(){
  const rosterFile=path.join(root,lab,'casting/roster.tsv')
  if(fs.realpathSync(rosterFile)!==rosterFile)throw Error('Invalid roster path')
  const {casting}=await import('./casting.mjs')
  const {toyHomes}=await import('./toy-homes.mjs')
  const roster=casting()
  const {summary,ledger,substitutions}=toyHomes(roster)
  return Buffer.from(JSON.stringify({summary,ledger,substitutions,roster}))
}

const dirRedirects = new Set([
  lab.slice(0, -1),
  lab + 'floor',
  lab + 'rally',
  lab + 'catalog',
  lab + 'staging',
  lab + 'casting',
])

const serveCachedModel=openModelCache(process.env.BOPIS_MODEL_CACHE)
export function createLabServer({ port = +process.argv[2] || 5199, floorHtml, isPointer = isLfsPointerFile } = {}) {
  const server = http.createServer(async (req, res) => {
    const activePort = server.address()?.port ?? port
    function miss() { res.writeHead(404); res.end('not found') }
    if (!['GET', 'HEAD'].includes(req.method) || !['127.0.0.1:' + activePort, 'localhost:' + activePort].includes(req.headers.host)) return miss()
    let parsed, rel
    try {
      parsed = new URL(req.url, 'http://localhost')
      rel = decodeURIComponent(parsed.pathname).slice(1)
    } catch { return miss() }
    if (!rel) { res.writeHead(302, { location: '/' + lab + '?lowmem' }); return res.end() }
    if (dirRedirects.has(rel)) { res.writeHead(302, { location: '/' + rel + '/' + parsed.search }); return res.end() }
    if (rel === lab || rel === lab + 'rally/' || rel === lab + 'catalog/' || rel === lab + 'staging/' || rel === lab + 'casting/') rel += 'index.html'
    if (rel === lab + 'casting/homes.json') {
      if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) return miss()
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', types['.json'])
      try {
        const body=await (homes ??= castingGuide())
        res.setHeader('Content-Length', body.length)
        return res.end(req.method==='HEAD' ? undefined : body)
      } catch (error) {
        homes=undefined
        console.error('Casting guide unavailable',error)
        res.writeHead(500)
        return res.end('{"error":"Casting guide unavailable"}')
      }
    }
    const floor = rel === lab + 'floor/'
    const archive=rel==='art-source/shelf-atlas/research/index.html'
    if (floor) rel = 'archive/gray-store/index.html'
    else if (!cabinetFiles.has(rel) && !vendorFiles.has(rel) && !allow.some(re => re.test(rel)) && !(rel.startsWith(photos) && /^[\w-]+\/[\w .-]+\.webp$/.test(rel.slice(photos.length)))) return miss()
    const file = path.join(root, rel)
    try { if (fs.realpathSync(file) !== file) return miss() } catch { return miss() }
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (!floor && !archive && isPointer(file)) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'x-lfs-pointer': '1', 'cache-control': 'no-store' })
      return res.end(req.method === 'HEAD' ? undefined : 'LFS pointer not hydrated')
    }
    if(rel.endsWith('.svg'))res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'")
    if(rel===rainfilm||rel===sailfilm||rel===moonfilm){
      const {size}=fs.statSync(file)
      const range=req.headers.range
      let start=0,end=size-1
      res.setHeader('accept-ranges','bytes')
      if(range){
        const match=/^bytes=(\d*)-(\d*)$/.exec(range)
        if(match){
          start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
          if(match[1]&&match[2])end=Math.min(end,Number(match[2]))
        }
        if(!match||start>end){
          res.writeHead(416,{'content-range':'bytes */'+size})
          return res.end()
        }
        res.setHeader('content-range','bytes '+start+'-'+end+'/'+size)
      }
      res.writeHead(range?206:200,{'content-type':'video/webm','content-length':end-start+1,'cache-control':'private, max-age=300'})
      if(req.method==='HEAD')return res.end()
      const stream=fs.createReadStream(file,{start,end})
      stream.on('error',()=>res.destroy())
      res.on('close',()=>stream.destroy())
      return stream.pipe(res)
    }
    // Cast packs get rebuilt between reviews. Validate the file on refresh
    // and stream large meshes directly, including their exact byte length.
    if (rel.endsWith('.glb')) {
      if(serveCachedModel(req,res,file))return
      const info=fs.statSync(file)
      const tag='"'+info.size+'-'+Math.round(info.mtimeMs)+'"'
      res.setHeader('cache-control','private, no-cache')
      res.setHeader('etag',tag)
      if (req.headers['if-none-match']===tag) { res.writeHead(304); return res.end() }
      res.writeHead(200,{'content-type':'model/gltf-binary','content-length':info.size})
      if(req.method==='HEAD')return res.end()
      const stream=fs.createReadStream(file)
      stream.on('error',()=>res.destroy())
      res.on('close',()=>stream.destroy())
      return stream.pipe(res)
    }
    if (!floor && !archive) {
      const info = fs.statSync(file)
      const tag = '"' + info.size + '-' + Math.round(info.mtimeMs) + '"'
      res.setHeader('etag', tag)
      if (req.headers['if-none-match'] === tag) {
        res.writeHead(304)
        return res.end()
      }
    }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('not found') }
      if (floor) {
        let body
        try { body = floorPage(floorHtml ?? data.toString('utf8'), { isPointer }) }
        catch (error) {
          console.error(error.message)
          res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
          return res.end('floor template error')
        }
        res.writeHead(200, { 'content-type': types['.html'], 'cache-control': 'no-cache' })
        return res.end(req.method === 'HEAD' ? undefined : body)
      }
      res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': /\.(webp|png|jpg)$/.test(file) ? 'private, max-age=300' : 'no-cache' })
      if (archive) return res.end(req.method === 'HEAD' ? undefined : data.toString('utf8').replace('href="../index.html"', 'href="../display-lab/floor/"')
        .replace('href="../pack-study/index.html">Original designs', 'href="../display-lab/catalog/">Other concept crops'))
      res.end(req.method === 'HEAD' ? undefined : data)
    })
  })
  return server
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const port = +process.argv[2] || 5199
  const approvedIds = Object.keys(approved)
  const hydratedToys = approvedIds.filter(id => installed(study(approved[id]))).length
  createLabServer({ port }).listen(port, '127.0.0.1', () => {
    console.log(`Display Lab:   http://127.0.0.1:${port}/art-source/shelf-atlas/display-lab/`)
    console.log(`Explore floor: http://127.0.0.1:${port}/art-source/shelf-atlas/display-lab/floor/`)
    console.log(`Hydrated toys: ${hydratedToys}/${approvedIds.length}`)
  })
}
