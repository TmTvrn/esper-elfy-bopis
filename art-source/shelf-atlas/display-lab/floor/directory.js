// The same coordinates as the 3D floor, with the front doors at the bottom.
// A ramp appears on both connected plans. Never join two plans across the page.
import { levelOf, levels, ramps, rampAt, STEP } from './levels.js'
import { half, rampPoint, run, stations as curveStations } from './curve.js'
import { staffStops as crewStops } from './staff.js'
import { holdingStop } from './holding.js'
import { shaft } from './lift-shaft.js'
import { freightShaft } from './freight.js'
import { guestStop } from './guest.js'
import { till } from './checkout.js'
import { snackStop } from './snacks.js'
import { arrivalStops } from './arrival.js'
import { stage, shuttleStop } from './site.js'
import { items, stops as pickupStops } from './pickup-route.js'

const grounds = [...arrivalStops,shuttleStop]
const staffStops = [...crewStops,holdingStop,freightShaft]
const galleries = ['Crew & shipping','Abyss Club','Palace Charms']
const groundsView = p => p.z < 0 || (p.x < -30 && levelOf(p) === 0)

export function directoryAddress(player) {
  const i = levelOf(player)
  if (player.z < 0) return 'Forecourt'
  const lift = Math.abs(player.x-freightShaft.x) <= 1.75 && Math.abs(player.z-freightShaft.z) <= 1.6
  if (!lift && groundsView(player)) return galleries[0]
  const name = lift ? freightShaft.name : player.x < -30 ? galleries[i] : levels[i].name
  return '0'+(i+1)+'   '+levels[i].mark+'   '+name
}

const ink = '#1d173a', paper = '#fff1d4', gold = '#ffd265', red = '#df3552'
const width = 1344, height = 756, card = 416
const siteUnit = 6.14, galleryEdge = -42.6
const cardUnit = (card - 28) / (30 - galleryEdge)
const stops = { shelf: 'Pick  ·  23 Hatchwood', reserve: 'Reserve  ·  R1', stage: 'Stage  ·  03', bay: 'Pickup  ·  Bay 03' }

export function addDirectory({ player, bays, job, loop, cameras, bus, world, stations = [] }) {
  // The opaque directory fills the viewport. Keep the shift clock running
  // without drawing a second copy of the store underneath the map.
  cameras.overview.layers.disableAll()
  // Fit both galleries on the tickets without reducing label or pointer size.
  // The crew map and magnified pickup route retain their original projection.
  let unit = siteUnit, origin = card/2
  const X = x => origin - unit*x
  const Y = z => 471 - unit*z
  const canvas = document.createElement('canvas')
  canvas.hidden = true
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;z-index:12;pointer-events:none'
  canvas.setAttribute('role', 'img')
  const description = 'BOPIS store directory. Each level has a circuit around the wheel. From The Station, climb the left ramp. Turn behind the wheel on The Loop and follow the right ramp toward the front to reach The Attic. Explore visitors can take the Lantern Lift at the front of the atrium. Find checkout under the upper ramp, snacks and a family restroom beside the entrance, dining on the front balcony of The Loop and the pickup room in the crew wing. F marks the Freight Lift at the rear of the crew wing on 01, beside Abyss Club on 02 and Palace Charms on 03. Enter from the front side of the lift.'
  canvas.setAttribute('aria-label',description)
  document.body.append(canvas)
  const ctx = canvas.getContext('2d', { alpha: false })
  const menu = document.getElementById('start'), clock = document.getElementById('clock')
  const floors = levels.map((_, i) => bays.filter(b => b.level === i).sort((a, b) => +a.id - +b.id))
  const walls = levels.map((_, i) => (world?.solids || []).filter(s =>
    s.minY < STEP*i + 1.8 && s.maxY > STEP*i + .05))
  let path = [], order = false, last = '', destination, pickup = false, nextStop = ''
  bus.on('start', ({ mode }) => {
    order = mode === 'order'
    pickup = mode === 'pickup'
    nextStop = ''
    canvas.setAttribute('aria-label',description)
    if (!order) { path = []; destination = undefined }
    last = ''
  })
  bus.on('pickup:path', ({points, label, destination:station}) => {
    if (!pickup) return
    path = points
    destination = station?.key
    nextStop = label || station?.label || ''
    last = ''
  })
  bus.on('path', points => {
    last = ''
    path = points
    const end = points.at(-1)
    const distance = key => {
      const s = job.stations[key]
      return Math.hypot(end.x - s.x, end.z - s.z, (end.y || 0) - (s.y || 0))
    }
    destination = end && Object.keys(stops).sort((a,b) => distance(a) - distance(b))[0]
  })
  // The game loop sleeps while the menu is open. Hide synchronously on pause.
  bus.on('control:active', on => { if (!on) canvas.hidden = true })

  function box(x, y, w, h, r, fill) {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function dot(x,y,r,fill) { box(x-r, y-r, r*2, r*2, r, fill) }
  function text(value, x, y, size, color, align = 'center', weight = 800, max = width) {
    ctx.fillStyle = color
    ctx.font = weight + ' ' + size + 'px system-ui, sans-serif'
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillText(value, x, y, max)
  }
  function line(pts, color, size, dash = []) {
    ctx.beginPath()
    for (const [x,y] of pts) ctx.lineTo(x,y)
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.setLineDash(dash)
    ctx.stroke()
  }
  function pointer(x,y,yaw) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(Math.PI - yaw)
    dot(0,0,14,ink)
    dot(0,0,11,paper)
    ctx.fillStyle = red
    ctx.beginPath()
    ctx.moveTo(0,-10)
    ctx.lineTo(8,7)
    ctx.lineTo(0,4)
    ctx.lineTo(-8,7)
    ctx.fill()
    ctx.restore()
  }
  function wheel(i) {
    const x = X(0), y = Y(20)
    if (i) {
      box(X(10.8), Y(26), 21.6*unit, 20*unit, 5, '#312750')
      for (let k = 0; k < 17; k++) dot(x - 39 + (k*37)%78, Y(8) - (k*47)%94, 1.15, '#776699')
    }
    box(x-36, y-21, 72, 42, 18, ink)
    dot(x,y,18,gold)
    dot(x,y,15,ink)
    for (let k = 0; k < 8; k++) {
      const a = Math.PI * k / 4, u = x + 17*Math.sin(a), v = y + 17*Math.cos(a)
      line([[x,y],[u,v]], paper, 1.2)
      dot(u,v,3.8,k%2 ? '#70e5cf' : '#ff7984')
    }
    dot(x,y,5,gold)
    text('WHEEL', x, y+31, 11, i ? gold : ink)
  }
  function slope(r, i) {
    const up = r.i === i
    const color = levels[up ? i+1 : i-1].dark
    const samples = curveStations(r.i, .65)
    // Follow the two actual deck edges through both tangencies. Butt ends
    // meet the Loop transfer without painting over its landing.
    ctx.beginPath()
    for (const edge of [-half,half]) {
      for (const s of edge<0 ? samples : samples.toReversed()) {
        const p = rampPoint(r.i,s,edge)
        ctx.lineTo(X(p.x),Y(p.z))
      }
    }
    ctx.fillStyle = color
    ctx.fill()
    for (const s of [1.55,run-1.55]) {
      const tip = rampPoint(r.i,s + (up ? .57 : -.57))
      const tail = offset => {
        const p = rampPoint(r.i,s + (up ? -.48 : .48),offset)
        return [X(p.x),Y(p.z)]
      }
      line([tail(-.85),[X(tip.x),Y(tip.z)],tail(.85)],paper,2.5)
    }
    // Place the destination on the outside of the straight so the
    // timed route can run down the centre without obscuring its name.
    const p = rampPoint(r.i,r.i ? run-8 : 8, order ? 1.85 : 0)
    ctx.save()
    ctx.translate(X(p.x),Y(p.z))
    ctx.rotate(-Math.PI/2)
    if (order) box(-39,-7,78,14,4,color)
    text((up ? 'UP TO 0' : 'DOWN TO 0') + (up ? i+2 : i),0,0,11,paper,'center',800,73)
    ctx.restore()
  }
  function route(i, zoom = 1) {
    if ((!order && !pickup) || !path.length) return
    const stroke=zoom===1 ? 1 : 1.65/zoom
    let previous = player
    for (const point of path) {
      const a = levelOf(previous), b = levelOf(point)
      const slope = rampAt(previous)
      // Only a real sloped segment spans two plans. A level landing still
      // belongs on its own plan when the player steps away from the ramp.
      if (a === i || b === i || (slope && (i === slope.i || i === slope.i + 1))) {
        const segment = [[X(previous.x), Y(previous.z)], [X(point.x), Y(point.z)]]
        line(segment,ink,6*stroke)
        line(segment,gold,3.2*stroke)
        const [[x,y],[u,v]] = segment
        const count = Math.ceil(Math.hypot(u-x,v-y)/(13*stroke))
        for (let j=0; j<count; j++) dot(x+(u-x)*j/count,y+(v-y)*j/count,2.35*stroke,paper)
      }
      previous = point
    }
    const end = path.at(-1)
    if (levelOf(end) === i) {
      dot(X(end.x),Y(end.z),9/zoom,ink)
      dot(X(end.x),Y(end.z),6/zoom,gold)
      dot(X(end.x),Y(end.z),2.5/zoom,ink)
    }
  }
  function counters(i) {
    const mark = (key, label, w, offset) => {
      const s = job.stations[key]
      if (levelOf(s) !== i) return
      const x = X(s.x) + (key==='stage' ? 10 : 0), y = Y(s.z) + offset
      const active = order && destination === key
      box(x-w/2,y-10,w,20,5,active ? gold : ink)
      text(label,x,y,12,active ? ink : paper)
    }
    mark('stage','STAGE',46,24)
    mark('bay','03',23,5)
    mark('wrongBay','06',23,5)
    mark('reserve','R1',25,-7)
    if (order) mark('shelf','PICK',39,-8)
  }
  function clipPlan() {
    ctx.beginPath()
    ctx.rect(X(30)-3,Y(46)-3,60*unit+6,46*unit+6)
    if (unit===cardUnit) ctx.rect(X(-30),Y(46),(-30-galleryEdge)*unit,9*unit)
    ctx.clip()
  }

  // Project the footprint of the actual counters, columns and walls. Keep
  // the same scale for the map of the grounds and the three indoor tickets.
  function trace(i) {
    for (const s of walls[i]) {
      const w=Math.max(2,(s.maxX-s.minX)*unit), h=Math.max(2,(s.maxZ-s.minZ)*unit)
      const color = s.area==='Motor' ? '#574568' : (w<=2 || h<=2) ? '#9d7f67' : '#dcc096'
      box(X(s.maxX),Y(s.maxZ),w,h,Math.min(w/2,h/2,3),color)
    }
  }
  function demo(x,y,r) {
    dot(x,y,r,ink)
    dot(x,y,r-2,gold)
    text('✦',x,y,13,ink)
  }
  function freightBadge(x,y) {
    dot(x,y,10,ink)
    dot(x,y,8.5,'#542783')
    text('F',x,y,12,paper)
  }
  function store(i) {
    const { dark } = levels[i]
    box(X(30)-3,Y(46)-3,60*unit+6,46*unit+6,10,dark)
    box(X(30),Y(46),60*unit,46*unit,7,'#fff9e8')
    if(unit===cardUnit){
      const span=(-30-galleryEdge)*unit
      box(X(-30),Y(46)-3,span+3,9*unit+6,6,dark)
      box(X(-30),Y(46),span,9*unit,4,i?'#fff9e8':'#f4dbb6')
    }
    ctx.save()
    clipPlan()
    trace(i)
    ctx.restore()
    for (const z of i ? [40.7] : [4.7,40.7]) {
      box(X(-30)-5,Y(z)-9,12,18,2,gold)
      text('›',X(-30),Y(z)-2,20,ink)
    }
    if (unit===cardUnit) {
      // Draw the open sill on the lower (-Z) side of the shaft.
      freightBadge(X(freightShaft.x),Y(freightShaft.z))
      box(X(-30.7),Y(42.6),2.4*unit,.45*unit,1,gold)
      const x=X(-38.15)
      box(x-21,Y(40.7)-8,42,16,4,ink)
      text(['DOCK','ABYSS','CHARMS'][i],x,Y(40.7),11,gold,'center',800,39)
    }
    if (!i) {
      box(X(2.15),Y(0)-4,4.3*unit,9,2,gold)
      text('ENTRY',X(0),Y(0)+14,11,ink)
      box(X(snackStop.x)-29,Y(0)+5,58,18,5,ink)
      text('SNACKS',X(snackStop.x),Y(0)+14,11,gold)
      box(X(guestStop.x)-14,Y(2.4)-8,28,16,5,ink)
      text('WC',X(guestStop.x),Y(2.4),11,gold)
      // Keep the labels off the adjacent toy demo and the back row of bays.
      const pay=X(till.x)-4, show=Y(stage.z)+5
      box(pay-19,Y(till.z)-9,38,18,5,ink)
      text('PAY',pay,Y(till.z),11,gold)
      box(X(stage.x)-21,show-9,42,18,5,ink)
      text('SHOW',X(stage.x),show,11,gold)
    }
    if (i===1) {
      box(X(0)-29,Y(1.8)-9,58,18,5,ink)
      text('PICNIC',X(0),Y(1.8),11,gold)
    }
    wheel(i)
    if (i===1) {
      const landing = rampPoint(0,run)
      box(X(landing.x),Y(26),2*landing.x*unit,(26-landing.z+half)*unit,0,gold)
    }
    for (const r of ramps) if (i === r.i || i === r.i+1) slope(r,i)
    if(!order&&!pickup){
      box(X(shaft.x)-8,Y(shaft.z)-8,36,16,5,'#542783')
      text('LIFT',X(shaft.x)+10,Y(shaft.z),11,paper)
    }
    for (const p of stations) if (p.level === i) demo(X(p.x),Y(p.z),p.r*unit)
  }

  function panel(i) {
    const { dark, name, mark } = levels[i], current = levelOf(player) === i
    const rows = floors[i], n = Math.ceil(rows.length/2)
    ctx.save()
    ctx.translate(32 + i * (card + 16), 0)
    if (current) box(-4,82,card+8,618,24,gold)
    box(0,86,card,610,20,paper)
    box(0,86,card,60,[20,20,0,0],dark)
    box(15,97,48,38,10,current ? gold : paper)
    text('0'+(i+1),39,116,23,ink)
    text(name,77,115,27,paper,'left',850)
    if (current) text('YOU ARE HERE',card-19,116,13,gold,'right')
    else text(mark,card-24,116,21,paper)
    text(['GROUND   /   Entrance & pickup', 'MEZZANINE   /   Turn behind the wheel', 'TOP FLOOR   /   Hatchwood & reserve R1'][i],
      card/2,165,13,dark)
    unit=cardUnit
    origin=14+30*unit
    freightBadge(41,194)
    text(freightShaft.name,58,194,14,ink,'left')
    text((i?'Gallery   /   ':'Dock   /   ')+galleries[i],card-28,194,14,dark,'right')
    store(i)
    counters(i)
    line([[14,501],[card-14,501]],'#c3a984',1.5,[3,5])
    dot(0,501,6,ink)
    dot(card,501,6,ink)
    for (const [k,b] of rows.entries()) {
      const side = Math.abs(Math.sin(b.ry)) > 0.5
      const w = side ? 24 : 32, h = side ? 35 : 23
      const x = X(b.x - 0.75*Math.sin(b.ry)), y = Y(b.z - 0.75*Math.cos(b.ry))
      const target = pickup ? b.id === destination : b.id === '23' && order && destination === 'shelf'
      const near = current && Math.hypot(player.x - b.x,player.z - b.z) < 5
      const fill = target ? gold : near ? ink : dark
      box(x-w/2,y-h/2,w,h,6,fill)
      text(b.id,x,y,14,target ? ink : paper)
      const a = 17 + Math.floor(k/n)*196, base = 521 + (k%n)*19.5
      if (near || target) box(a-5, base-9, 188, 18, 6, target ? gold : '#f4d49e')
      text(b.id,a,base,13.5,dark,'left',850)
      text(b.title,a+26,base,14,ink,'left',650,154)
    }
    ctx.save()
    clipPlan()
    route(i)
    ctx.restore()
    if (current) pointer(X(player.x),Y(player.z),player.yaw)
    unit=siteUnit
    origin=card/2
    ctx.restore()
  }
  function site() {
    const crew = player.z >= 0
    const places = [...grounds,...staffStops]
    const near = (crew ? staffStops : grounds).reduce((a,b) => {
      const dist = p => Math.hypot(p.x-player.x,p.z-player.z)
      return dist(a)<dist(b) ? a : b
    })
    const badge = (s,x,y,r) => {
      const crewId = staffStops.indexOf(s)+1
      const key = s===freightShaft ? 'F' : crewId || 'ABCD'[grounds.indexOf(s)]
      const bg = crewId ? levels[2].dark : levels[0].dark
      dot(x,y,r+1.5,paper)
      dot(x,y,r,near===s ? gold : bg)
      text(key,x,y,r+2,near===s ? ink : paper)
    }
    box(32,86,646,610,20,paper)
    text('Grounds & crew',73,124,28,ink,'left')
    text('01    /    Ground level',74,154,15,levels[0].dark,'left')
    ctx.save()
    // Fit the extended west roads and the airship pier into the grounds map.
    ctx.translate(49,87)
    ctx.scale(.82,.82)
    box(X(-78),Y(-12),6*unit,8*unit,2,'#93b8b6')
    box(X(-50),Y(55),15*unit,6*unit,2,'#c8abdc')
    box(X(6),Y(-31),12*unit,10*unit,3,'#8abaaf')
    box(X(30),Y(0),108*unit,31*unit,5,'#c4dad7')
    box(X(2.7),Y(0),5.4*unit,31*unit,1,'#8abaaf')
    box(X(-31.8),Y(0),2*unit,10*unit,1,'#8abaaf')
    box(X(10.6),Y(-3),2*unit,7*unit,1,'#8abaaf')
    for(let z=-11;z>-21;z-=1.3)box(X(2.55),Y(z),5.1*unit,3,0,paper)
    for (const z of [-12,-19.8]) line([[X(30),Y(z)],[X(-78),Y(z)]],paper,1.5,[5,7])
    box(X(-30),Y(58),20*unit,58*unit,4,'#f4dbb6')
    box(X(-30),Y(58),20*unit,12*unit,4,'#d3bbe5')
    trace(0)
    store(0)
    route(0)
    text('WEST LOT',X(-62),Y(-15.9),13,ink)
    box(X(-42.2)-24,Y(-6.5)-9,48,18,4,ink)
    text('CREW',X(-42.2),Y(-6.5),11,gold)
    text('AIR',X(0),Y(-38.2),12,ink)
    for (const s of places) badge(s,X(s.x),Y(s.z),9.5)
    pointer(X(player.x),Y(player.z),player.yaw)
    ctx.restore()
    box(696,86,616,610,20,paper)
    const bar = (y,title,color,current) => {
      box(696,y,616,58,y===86?[20,20,0,0]:0,color)
      text(title,724,y+29,24,paper,'left')
      if (current) text('YOU ARE HERE',1282,y+29,14,gold,'right')
    }
    bar(86,'Forecourt',levels[0].dark,!crew)
    bar(296,'Crew & freight',levels[2].dark,crew)
    function row(s,x,y) {
      if (near===s) box(x-22,y-18,266,36,10,'#f4d49e')
      badge(s,x,y,15)
      text(s.name,x+29,y,18,ink,'left',720,206)
    }
    grounds.forEach((s,k)=>row(s,k<3 ? 740 : 1038,174+44*(k%3)))
    staffStops.forEach((s,k)=>row(s,k<7 ? 740 : 1038,378+40*(k%7)))
    line([[719,648],[1288,648]],'#c3a984',1.5,[3,5])
    text(crew ? 'The gold side doors lead back to the shop.' : 'Follow the central walkway to the gold entrance.',724,672,16,ink,'left',680)
  }
  // Show the front door and both outdoor pickup posts on the same plan
  // as the three shelves. Use the full directory beyond this part of 01.
  function pickupPlan() {
    const zoom=2.95, px=x=>183-zoom*unit*x, py=z=>489-zoom*unit*z
    const dark=levels[0].dark
    box(32,86,762,610,20,paper)
    ctx.save()
    ctx.clip()
    box(32,py(0),762,225,0,'#b8deda')
    box(px(2.4),py(0),4.8*unit*zoom,225,0,'#91c1b7')
    const {stage,retrieve,bay,wrongBay}=pickupStops
    for(const s of [bay,wrongBay]){
      const color=s===bay?dark:'#674f7c'
      box(px(s.x)-35,py(-3.81),70,110,6,color)
      box(px(s.x)-32,py(-3.81)+3,64,104,4,paper)
      box(px(s.x)-29,py(-3.81)+6,58,98,3,color)
    }
    ctx.save()
    ctx.translate(px(0)-zoom*X(0),py(0)-zoom*Y(0))
    ctx.scale(zoom,zoom)
    trace(0)
    route(0,zoom)
    ctx.restore()
    function mark(s,title,x,y,w){
      const active=destination===s.key
      box(x-w/2,y-17,w,34,7,active?ink:dark)
      if(active)box(x-w/2+3,y-14,w-6,28,5,gold)
      text(title,x,y,16,active?ink:paper)
    }
    for(const {station:s,key} of items)mark(s,key,px(s.x)+20,py(s.z),40)
    const slot=destination==='retrieve'?retrieve:stage
    mark(slot,slot===stage?'STAGE 03':'BAG 1',px(slot.x)+7,py(slot.z)+31,113)
    for(const s of [bay,wrongBay])mark(s,s.label,px(s.x),py(s.z)+57,72)
    text('ENTRY',px(2.6)-6,py(0)+19,16,ink,'right')
    pointer(px(player.x),py(player.z),player.yaw)
    ctx.restore()
    box(818,86,494,610,20,paper)
    box(818,86,494,64,[20,20,0,0],dark)
    text('01   /   Pickup route',848,118,27,paper,'left')
    const rows=[...items.map(i=>[i.key,i.section,i.label]),
      ['stage','Stage 03','Scan the rack to store the bag'],
      ['retrieve','Retrieve bag 1','Right side of the rack'],
      ['bay','Bay 03','Exit the front doors for the gold car']]
    for (const [i,[key,title,hint]] of rows.entries()){
      const y=197+i*87, active=key===destination
      if(active)box(833,y-36,464,79,12,gold)
      dot(861,y,15,active?ink:dark)
      text(active?'▶':String(i+1),861,y,16,active?gold:paper)
      text(title,889,y-10,21,ink,'left')
      text(hint,889,y+16,18,dark,'left',600,383)
    }
  }
  function paint() {
    const dpr = Math.min(2, devicePixelRatio || 1)
    const w = Math.round(innerWidth*dpr), h = Math.round(innerHeight*dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    const scale = Math.min(w/width,h/height)
    ctx.setTransform(1,0,0,1,0,0)
    ctx.fillStyle = ink
    ctx.fillRect(0,0,w,h)
    ctx.setTransform(scale,0,0,scale,(w-width*scale)/2,(h-height*scale)/2)
    ctx.lineCap = ctx.lineJoin = 'round'
    for (const [k,letter] of [...'BOPIS'].entries()) {
      ctx.save()
      ctx.translate([46,74,102,122,143][k],43)
      ctx.rotate((k%2 ? 1 : -1)*0.09)
      text(letter,0,3,39,'#100e22','center',1000)
      text(letter,0,0,39,['#ff7166', gold, '#70e5cf','#87adff','#ff97cb'][k],'center',1000)
      ctx.restore()
    }
    text('Store directory',179,44,29,paper,'left')
    if (pickup) {
      text('NEXT STOP',495,44,14,gold,'left')
      text(nextStop,603,44,21,paper,'left',800,496)
      canvas.setAttribute('aria-label','Pickup route on floor 01. Next stop, '+nextStop+'. Exit through the front doors for Bay 03. Tab to return.')
    } else if (order) {
      if (destination) {
        text('NEXT STOP',539,44,13,gold,'left')
        text('0'+(levelOf(job.stations[destination])+1)+'   /   '+stops[destination],643,44,20,paper,'left',800,274)
      }
      // Reading the map doesn't stop the race. Keep its existing clock visible.
      text(clock?.textContent || '',1021,44,16,gold,'center',750,164)
    }
    if (!cameras.fixed) {
      box(1128,26,58,34,8,gold)
      text('TAB',1157,43,15,ink)
      text('Back to store',1198,43,17,paper,'left')
    }
    const outside = groundsView(player)
    const close=pickup && levelOf(player)===0 && player.x>=-30 && player.x<=7 && player.z>=-10 && player.z<=21
    if (close) pickupPlan()
    else if (outside) site()
    else levels.forEach((_, i) => panel(i))
    pointer(47,727,Math.PI)
    text('You',71,727,16,paper,'left')
    if (pickup) {
      line([[147,727],[193,727]],gold,4)
      text('Follow the gold route',210,727,16,paper,'left')
      text(close?'All three shelves are on floor 01.':'Return to the front of floor 01 to see your pickup route.',490,727,16,paper,'left',650)
      return
    }
    demo(154,727,10)
    text('Demo',173,727,16,paper,'left')
    if (order) {
      text('01   /   Stage & pickup by the entrance',280,727,16,paper,'left',650)
      text('02   /   Turn behind the wheel',667,727,16,paper,'left',650)
      text('03   /   Hatchwood & R1',1056,727,16,paper,'left',650)
    } else {
      const shortcuts = [['4','Wander Stage'],['5','Lot'],['6','Crew'],['7','Dock'],['U','Pickup room'],['X','Snacks'],['Q','Checkout'],['N','Next stop']]
      for (const [k,[key,name]] of shortcuts.entries()) {
        const x = [260,442,530,635,736,902,1022,1169][k]
        box(x,714,26,26,6,gold)
        text(key,x+13,727,15,ink)
        text(name,x+37,727,16,paper,'left')
      }
    }
  }
  loop.add({ frame() {
    const show = cameras.active === cameras.overview && menu.hidden
    if (!show) { if (!canvas.hidden) canvas.hidden = true; return }
    const key = [innerWidth, innerHeight, devicePixelRatio, player.x, player.z, player.y, player.yaw, destination, order && clock?.textContent].join()
    if (canvas.hidden || last !== key) {
      canvas.hidden = false
      paint()
      last = key
    }
  } })
}
