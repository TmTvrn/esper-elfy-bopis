import { assetUrl, canTurn } from '../lab/api.js'
import { ITEMS } from '../lab/items.js'
import { ORIGINAL_ITEMS } from './originals.js'
import { STOCK } from '../catalog/catalog.js'
import { hiddenByBuilding } from './visibility.js'

const catalog = new Map(STOCK.map(item => [item.id, item]))
const range = 6.35

// Transform the center ray into each nearby printed face's coordinates. The
// billboard pivot is the front of the pack, not the center of its carton.
export function inspectionTarget(bays, player, eye, turning) {
  let best = Infinity, hit
  const pitch = player.pitch, tilt = Math.cos(pitch)
  const wdx = -Math.sin(player.yaw)*tilt, wdy = Math.sin(pitch), wdz = -Math.cos(player.yaw)*tilt
  const eyePt = { x: player.x, y: player.y + eye, z: player.z }
  const hitPt = { x: 0, y: 0, z: 0 }, hitBox = { min: hitPt, max: hitPt }
  for (const bay of bays) {
    const x = player.x - bay.x, z = player.z - bay.z
    const radius = range + (bay.radius || 0)
    if (Math.abs(player.y - bay.y) > 0.5 || x*x + z*z > radius*radius) continue
    const c = Math.cos(bay.ry), s = Math.sin(bay.ry), yaw = player.yaw - bay.ry
    const px = x*c - z*s, py = player.y + eye - bay.y, pz = x*s + z*c
    const dx = -Math.sin(yaw)*tilt, dy = Math.sin(pitch), dz = -Math.cos(yaw)*tilt
    for (const p of bay.prims) {
      if (!p.img) continue
      const cr = Math.cos(p.ry), sr = Math.sin(p.ry)
      const ox = px - p.x, oz = pz - p.z
      let a = ox*cr - oz*sr, b = py - p.y - p.h/2, f = ox*sr + oz*cr
      let u = dx*cr - dz*sr, v = dy, w = dx*sr + dz*cr
      let depth = (p.d || 0.004) / 2
      const turn = p.bill || (turning && canTurn(p) ? 35 : 0)
      if (turn) {
        f -= p.kind === 'card' ? 0 : depth
        depth = 0
        const limit = turn * Math.PI/180
        const angle = Math.max(-limit, Math.min(limit, Math.atan2(a,f)))
        const ct = Math.cos(angle), st = Math.sin(angle)
        ;[a,f] = [a*ct - f*st, a*st + f*ct]
        ;[u,w] = [u*ct - w*st, u*st + w*ct]
      } else {
        if (p.rx) {
          const ct = Math.cos(p.rx), st = Math.sin(p.rx)
          ;[b,f] = [b*ct + f*st, f*ct - b*st]
          ;[v,w] = [v*ct + w*st, w*ct - v*st]
        }
        if (p.rz) {
          const ct = Math.cos(p.rz), st = Math.sin(p.rz)
          ;[a,b] = [a*ct + b*st, b*ct - a*st]
          ;[u,v] = [u*ct + v*st, v*ct - u*st]
        }
      }
      const top = p.face === 'top', normal = top ? v : w
      if (Math.abs(normal) < 0.04 || (normal > 0 && !p.back && !turn)) continue
      const plane = (normal > 0 ? -1 : 1) * (top ? p.h/2 : depth)
      const distance = (plane - (top ? b : f)) / normal
      if (distance < 0.09 || distance > range) continue
      const left = Math.max(0, Math.abs(a + u*distance) - p.w/2)
      const above = Math.max(0, top ? Math.abs(f + w*distance) - depth : Math.abs(b + v*distance) - p.h/2)
      const miss = Math.hypot(left, above)
      if (miss > 0.035 + distance*0.023) continue
      // A direct hit on a visible front wins over an adjacent near miss.
      const score = miss ? range + miss / distance + distance*0.002 : distance
      if (score >= best) continue
      hitPt.x = eyePt.x + wdx*distance; hitPt.y = eyePt.y + wdy*distance; hitPt.z = eyePt.z + wdz*distance
      if (hiddenByBuilding(eyePt, hitBox)) continue
      best = score; hit = { bay, p, miss, distance }
    }
  }
  return hit
}

// A direct hit beats assistance near a silhouette. When both are on
// target, pick the nearer object so a box cannot claim the toy in front.
export function nearestExhibit(pack,figure){
  if(!pack||!figure)return pack||figure
  if(!pack.miss&&figure.miss)return pack
  if(!figure.miss&&pack.miss)return figure
  if(pack.miss&&figure.miss){
    return figure.miss/figure.distance<pack.miss/pack.distance?figure:pack
  }
  return figure.distance<pack.distance?figure:pack
}

// A shelf's exact center sometimes lands in the gap between two packages.
// Nudge only the initial shortcut view, never the player's free aim.
export function shelfAim(bay, point, eye, turning) {
  const aim = { ...point, yaw: bay.ry, pitch: .025 }
  for (const tilt of [0, -.028, .028, -.06, .06]) {
    for (const turn of [0, .03, -.03, .06, -.06]) {
      aim.yaw = bay.ry + turn
      aim.pitch = .025 + tilt
      if (inspectionTarget([bay], aim, eye, turning)) return aim
    }
  }
  // A large working display can occupy the middle of a shelf. Choose
  // the nearest adjacent carton for the keyboard shortcut in that case.
  if(bay.opening){
    const depth=Math.hypot(point.x-bay.x,point.z-bay.z)
    let best=Infinity
    for(const p of bay.prims){
      if(!p.source)continue
      const d=depth-p.z-p.d/2
      const yaw=Math.atan2(p.x,d),pitch=Math.atan2(p.y+p.h/2-eye,Math.hypot(d,p.x))
      const offset=Math.hypot(yaw,pitch-.025)
      if(offset<best){
        best=offset
        aim.yaw=bay.ry-yaw
        aim.pitch=pitch
      }
    }
    if(Number.isFinite(best))return aim
  }
  return { ...point, yaw: bay.ry, pitch: .025 }
}

const css = `
#study { position:fixed; inset:0; pointer-events:none; z-index:6; color:#fff1d4; display:grid; place-items:center }
#study .reticle { position:absolute; width:10px; height:10px; border:2px solid #1d173a; box-shadow:0 0 0 1px #fff1d4; background:#ffd265; border-radius:50% }
#study .prompt { position:absolute; top:calc(50% + 24px); font-weight:750; font-size:14px; background:#1d173af2; border-radius:30px; padding:7px 12px 7px 7px; box-shadow:0 3px 8px #1d173a40 }
#study.shopping .prompt { top:auto; bottom:clamp(62px,12vh,110px); max-width:calc(100vw - 24px); display:flex; align-items:center }
#study kbd { display:inline-block; border-radius:14px; padding:1px 7px; font:bold 14px system-ui; background:#ffd265; color:#1d173a; margin-right:4px }
#study.figure canvas { background:radial-gradient(ellipse at center,#5a487d,#2d244d); border:1px solid #75699b }
#study .rotate { display:none }
#study.figure .rotate { display:inline-block; margin-right:1em }
#study.open { background:#120c2b80 }
#study.open .reticle,#study.open .prompt,#study:not(.open) article { display:none }
#study article { width:min(90vw,530px,78vh); text-align:center; padding:clamp(10px,2.3vh,22px); border:3px solid #ffd265; background:#21193e; box-shadow:0 10px 0 #130c2d,0 12px 46px #0f0a2e99; border-radius:26px }
#study .shelf { color:#ffd265; font-weight:850; letter-spacing:.06em; font-size:clamp(12px,2vh,16px); text-transform:uppercase; margin-bottom:1.4vh }
#study canvas { display:block; width:100%; height:min(43vh,385px); background:#fff1d4; border-radius:14px; object-fit:contain; padding:12px }
#study h3 { margin:1.7vh 0 .6vh; font-size:clamp(17px,3.2vh,27px); line-height:1.14; text-wrap:balance; overflow-wrap:anywhere; max-height:19vh; overflow:auto }
#study .source { color:#87e7d3; font-size:clamp(12px,2vh,16px); font-weight:650 }
#study .close { font-size:14px; font-weight:650; margin-top:1.8vh }
`

export function describePrint(p) {
  // A spine is the same product. Show the front in the inspector.
  if (p.game) return {title:p.game.title,kind:'Z-PIX 64',detail:p.game.publisher,uv:p.game.cover.uv}
  if (p.edition) return {title:p.title,kind:p.edition.kind,detail:p.edition.detail,uv:p.uv}
  if (p.gallery) return {title:p.title,kind:'Save Sparky',detail:'Gallery '+p.gallery,uv:p.uv}
  const stock = catalog.get(p.source), original = ORIGINAL_ITEMS[p.img]
  const meta = stock || original || ITEMS[p.img]
  if (!meta) return
  const kind = original ? 'Original package' : stock && stock.kind !== 'research' ? 'Concept crop' : 'Collector photo'
  const detail = meta.id?.replace(/^research-/, '') || meta.year || p.img.replace(/\.webp$/, '')
  return {title:meta.title, kind, detail, uv:p.uv, stock}
}

export function addInspection({ player, controls, cameras, bays, bus, loop, lab, study, shop }) {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const ui = document.createElement('div')
  ui.id = 'study'
  ui.hidden = true
  ui.innerHTML = '<div class="reticle"></div><div class="prompt"><kbd>E</kbd><span>Inspect</span></div>' +
    '<article aria-live="polite"><div class="shelf"></div><canvas></canvas><h3></h3><div class="source"></div>' +
    '<div class="close"><span class="rotate"><kbd> , </kbd> <kbd> . </kbd> Turn</span><kbd>E</kbd> Put back</div>'+
    '<div class="turn-actions" hidden><button type="button" aria-label="Turn left">↶</button>'+
    '<button type="button" class="return">Put back</button><button type="button" aria-label="Turn right">↷</button></div></article>'+
    '<button type="button" class="touch-scan" hidden></button>'
  document.body.append(ui)
  const menu = document.getElementById('start'), canvas = ui.querySelector('canvas')
  const turnActions=ui.querySelector('.turn-actions'),scan=ui.querySelector('.touch-scan')
  const promptText=ui.querySelector('.prompt span')
  const [left,putBack,right]=turnActions.children
  left.onclick=()=>turn(-1)
  right.onclick=()=>turn(1)
  putBack.onclick=scan.onclick=()=>bus.emit('action','scan')
  let browsing = false, opened, request, target, last, settled
  const eligible = () => browsing && controls.active && menu.hidden && cameras.active === cameras.eyes
  const ray = () => {
    const offer=shop?.target()
    if(offer)return {offer}
    const eye=cameras.eyes.position.y
    return nearestExhibit(inspectionTarget(bays, player, eye, lab.sprites.visible),study.hit(player,eye))
  }
  function close() {
    if(opened?.model)study.dismiss?.()
    if (request) { request.onload = request.onerror = null; request.removeAttribute('src'); request = null }
    ui.hidden = true
    ui.classList.remove('open','figure','shopping')
    promptText.textContent = scan.textContent = ''
    opened = last = target = null
  }

  function reveal(hit){
    ui.hidden=false
    ui.classList.add('open')
    const {x,y,z,yaw,pitch}=player
    opened={x,y,z,yaw,pitch,height:cameras.eyes.position.y,model:hit.model,angle:0}
  }
  function turn(step){
    if(!opened?.model||!eligible())return
    opened.angle+=step
    study.draw(canvas,opened.model,opened.angle)
  }
  window.addEventListener('keydown',e=>{
    if(!opened?.model||e.repeat||e.metaKey||e.ctrlKey||e.altKey||!eligible())return
    if(e.code!=='Comma' && e.code!=='Period')return
    e.preventDefault()
    turn(e.code==='Comma'?-1:1)
  })
  function inspect(hit) {
    if(hit.offer)return shop.scan(hit.offer)
    if(hit.model){
      if(!study.draw(canvas,hit.model))return
      const {name,shelf,source}=study.describe(hit)
      ui.querySelector('.shelf').textContent=shelf
      ui.querySelector('h3').textContent=name
      ui.querySelector('.source').textContent=source
      ui.classList.add('figure')
      return reveal(hit)
    }
    const { bay, p }=hit
    const meta = describePrint(p)
    if (!meta) return
    const {stock, kind, detail} = meta
    ui.querySelector('.shelf').textContent = bay.id + '   /   ' + bay.title
    ui.querySelector('h3').textContent = meta.title
    ui.querySelector('.source').textContent = kind + '   ·   ' + detail
    canvas.width = canvas.height = 1
    reveal(hit)
    function load(full) {
      const image = request = new Image()
      image.decoding = 'async'
      image.onerror = () => {
        if (request !== image) return
        if (full) load(false)
        else ui.querySelector('.source').textContent += '   ·   Image unavailable'
      }
      image.onload = () => {
        if (request !== image) return
        const w = image.naturalWidth, h = image.naturalHeight
        const [u0,v0,u1,v1] = meta.uv
        const cut = full ? stock.crop : [w*u0,h*(1-v1),w*(u1-u0),h*(v1-v0)]
        // Printed tiles are square. Restore the original proportions on the card.
        const aspect = stock ? stock.crop[2]/stock.crop[3] : cut[2]/cut[3]
        canvas.width = Math.max(1,Math.round(Math.min(1024,1024*aspect)))
        canvas.height = Math.max(1,Math.round(Math.min(1024,1024/aspect)))
        canvas.getContext('2d').drawImage(image,...cut,0,0,canvas.width,canvas.height)
        request = null
      }
      image.src = full ? new URL('../../' + stock.img, import.meta.url) : assetUrl(p.img)
    }
    load(stock && stock.w * stock.h <= 8e6)
  }

  bus.on('start', ({ mode }) => { close(); browsing = mode === 'browse' })
  bus.on('control:active', on => {
    if (!on) close()
    turnActions.hidden=scan.hidden=!on||controls.pointerLook?.mode!=='touch'
    ui.querySelector('.prompt').hidden=!scan.hidden
  })
  bus.on('action', action => {
    if (!browsing) return
    if (action === 'toggleView') return close()
    if (action !== 'scan' || !eligible()) return
    if (opened) return close()
    const hit = ray()
    if (hit) inspect(hit)
  })
  loop.add({ frame() {
    if (!eligible()) { if (!ui.hidden) close(); return }
    const { x,y,z,yaw,pitch } = player, height = cameras.eyes.position.y
    if (opened) {
      const input = controls.intent()
      if (input.x || input.z || input.turn || input.tilt || opened.height !== height ||
        Math.hypot(x-opened.x,y-opened.y,z-opened.z) > 0.08 ||
        Math.hypot(yaw-opened.yaw,pitch-opened.pitch) > (opened.model?.13:.025)) close()
      return
    }
    const key = [x,y,z,yaw,pitch,height,lab.sprites.visible,study.version,shop?.version].join()
    // Visibility is updated at render time, after this system. Recheck
    // once at rest so a jump from the lobby cannot cache the lobby's cull.
    if (key === last && settled) return
    settled = key === last
    last = key
    target = ray()
    ui.classList.toggle('shopping',!!target?.offer)
    ui.hidden = !target
    if(target){
      const name=target.model?study.describe(target).name:'Inspect'
      promptText.textContent=target.offer?.label??name
      scan.textContent=target.offer?.label??(target.model?'Inspect '+name:'Inspect package')
    }else promptText.textContent=scan.textContent=''
  } })
}
