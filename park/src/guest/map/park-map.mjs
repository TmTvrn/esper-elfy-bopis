// The park map: a sheet for every floor and one for the grounds. A name on it offers the way there first, and the jump second.
// During a shift it carries the shift's own pins and jobs.
import {FLOORS} from '../park-plan.mjs'
import {keepPointerFree, releasePointer} from '../dialogs.mjs'
import {element, escapeHtml} from '../html.mjs'
import {outsideBounds, outsideSheet} from './map-drawings.mjs'
import {createFloorSheet, youAreHere} from './floor-sheet.mjs'
import {createGrounds} from './grounds.mjs'

const YOU =
  '<span><svg viewBox="-9 -9 18 18" aria-hidden="true"><g class="you"><path d="M0-8 6 6 0 3-6 6Z"/></g></svg><span>You<i>, and the way you face</i></span></span>'

export function createParkMap({park, ctx, plan, views, levels, signs, shore, where, travel, guest, dialogs: {dialog, show}}) {
  const {P, D, Y, rooms} = plan,
    {bounds, drawFloor} = createFloorSheet({plan, views, levels, signs, where}),
    {outdoors, named, grounds} = createGrounds({ctx, plan, shore})
  const map = dialog('map', 'Park map')
  map.innerHTML = `<div class="head"><h2>Park map</h2><div role="tablist" aria-label="Floors">${FLOORS.filter(l => l in Y)
    .map(l => `<button role="tab" data-level="${l}">${escapeHtml(levels[l])}</button>`)
    .join('')}<button role="tab" data-level="out">Outside</button></div>
 <div class="zoom"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="1" aria-label="Zoom in">+</button></div></div>
 <div class="jobs" hidden></div><div class="sheet" tabindex="0" aria-label="Map. Choose a room, land or stop to go there."></div><div class="foot"><button class="back" data-close>Back</button><div class="tip"></div><details class="signs"><summary>What the signs mean</summary><div class="legend"></div></details></div>`
  const sheet = map.querySelector('.sheet'),
    jobs = map.querySelector('.jobs'),
    tip = map.querySelector('.tip'),
    signsMean = map.querySelector('.signs')
  let tab = '0',
    zoom = 0,
    drawn = null,
    crew = null // crew: the shift's own pins while somebody works
  let spots = []
  // Pixels a metre: enough for names, and the whole floor where there is room for it.
  const scale = B =>
    Math.max(innerWidth < 700 ? 7.5 : 6, Math.min(sheet.clientWidth / B.w, sheet.clientHeight / B.h)) * Math.pow(1.35, zoom)
  function drawMap() {
    if (tab === 'out') return drawOutside()
    const level = tab,
      B = bounds(level),
      ppm = scale(B),
      {drawing, legend} = drawFloor(level, B, ppm, crew)
    sheet.innerHTML = drawing
    map.querySelector('.legend').innerHTML = legend
    tip.innerHTML = YOU
    signsMean.hidden = false
    drawn = {level, B, ppm}
    map.classList.toggle('crew', !!crew)
    jobs.hidden = !crew
    if (crew) {
      const at = new Set(
        crew.pins()
          .filter(p => p.kind !== 'cart')
          .map(p => p.l),
      )
      for (const b of map.querySelectorAll('[role=tab]')) b.classList.toggle('has', at.has(b.dataset.level))
      jobs.innerHTML = crew.jobs()
        .map((j, i) => `<button data-job="${j.id}" aria-pressed="${!!j.now}"><kbd>${i + 1}</kbd>${escapeHtml(j.title)}</button>`)
        .join('')
    }
    for (const b of map.querySelectorAll('[role=tab]')) b.setAttribute('aria-selected', String(b.dataset.level === level))
    place()
  }
  function drawOutside() {
    spots = grounds()
    const B = outsideBounds(spots),
      ppm = Math.max(innerWidth < 700 ? 5 : 4, Math.min(sheet.clientWidth / B.w, sheet.clientHeight / B.h)) * Math.pow(1.35, zoom),
      px = n => n / ppm
    const you = youAreHere(px)
    sheet.innerHTML = `<svg width="${Math.round(B.w * ppm)}" height="${Math.round(B.h * ppm)}" viewBox="0 0 ${B.w} ${B.h}" role="group" aria-label="The grounds outside">${outsideSheet({B, ppm, D, P, shore, spots, named, esc: escapeHtml})}${you}</svg>`
    signsMean.hidden = true
    tip.innerHTML = `${YOU}<span>Choose a name to go there</span>`
    drawn = {level: 'out', B, ppm}
    for (const b of map.querySelectorAll('[role=tab]')) b.setAttribute('aria-selected', String(b.dataset.level === 'out'))
    place()
  }
  function lit() {
    const w = where(),
      mine = w.level === 'G' ? 'G' : w.level
    for (const b of map.querySelectorAll('[role=tab]')) {
      const me = !w.cut && !w.whole && (outdoors(w) ? b.dataset.level === 'out' : b.dataset.level === mine)
      b.classList.toggle('me', me)
      b.setAttribute('aria-description', me ? 'You are here' : '')
    }
  }
  function place() {
    lit()
    const g = sheet.querySelector('[data-you]')
    if (!g || !drawn) return
    const w = where(),
      on = drawn.level === 'out' ? w.level === '0' && !w.cut && !w.whole : w.level === drawn.level && !w.cut && !w.whole
    g.style.display = on ? '' : 'none'
    if (on)
      g.setAttribute(
        'transform',
        `translate(${(w.x - drawn.B.x0).toFixed(2)} ${(drawn.B.z1 - w.z).toFixed(2)}) rotate(${((w.heading * 180) / Math.PI).toFixed(1)})`,
      )
  }
  function centre() {
    const w = where(),
      {B, ppm, level} = drawn,
      [x, z] =
        (level === 'out' ? w.level === '0' : w.level === level) && !w.cut && !w.whole ? [w.x, w.z] : [(B.x0 + B.x1) / 2, (B.z0 + B.z1) / 2]
    sheet.scrollLeft = (x - B.x0) * ppm - sheet.clientWidth / 2
    sheet.scrollTop = (B.z1 - z) * ppm - sheet.clientHeight / 2
  }
  let ticking = 0
  function openMap(work) {
    if (map.open) return
    crew = work?.pins ? work : null
    releasePointer()
    const w = where()
    tab = outdoors(w) ? 'out' : FLOORS.includes(w.level) ? w.level : '0'
    zoom = 0
    signsMean.open = false
    show(map)
    drawMap()
    centre()
    clearInterval(ticking)
    ticking = setInterval(place, 100)
  }
  keepPointerFree(map)
  map.addEventListener('close', () => {
    clearInterval(ticking)
    const c = crew
    crew = null
    c?.closed()
  })
  park.map = openMap // M in a walk and the map boards in the park call this
  function jump(act) {
    const [kind, id] = act.split(':')
    if (kind === 'spot') {
      const s = spots[id]
      return s.view ? travel.visit(s.view) : travel.go(s.name, '0', s.x, s.z, s.tx, s.tz)
    }
    if (kind === 'room') travel.goRoom(rooms.find(r => r.id === id))
    else if (kind === 'land') travel.goLand(id, tab)
    else travel.goStop(id)
  }
  // A name on the map offers the way there first, and the jump second.
  const choice = element(
    'div',
    {class: 'choice', hidden: ''},
    '<b></b><button data-way class="first">Show the way</button>' + (guest ? '' : '<button data-jump>Jump there</button>'),
  )
  sheet.after(choice)
  let chosen = null
  function offer(act) {
    if (!park.work?.guide) {
      map.close()
      return jump(act)
    }
    const found = travel.destinationOf(() => jump(act))
    chosen = {act, goal: found}
    choice.hidden = false
    const name = sheet.querySelector(`[data-go="${act}"]`)?.getAttribute('aria-label') || found?.name || ''
    choice.firstChild.textContent = name
    if (found) found.name = name.replace(/^./, c => c.toUpperCase())
    choice.querySelector('[data-way]').hidden = !found
    choice.querySelector(found ? '[data-way]' : '[data-jump]')?.focus()
  }
  choice.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    const {act, goal} = chosen
    map.close()
    if (b.hasAttribute('data-way') && park.work.guide(goal)) return
    jump(act)
  })
  map.addEventListener('close', () => {
    choice.hidden = true
  })
  map.addEventListener('click', e => {
    const t = e.target.closest('[data-level],[data-zoom],[data-go],[data-job]')
    if (!t) return
    if (t.dataset.job) {
      crew?.pick(t.dataset.job)
      map.close()
      return
    }
    if (t.dataset.level) {
      choice.hidden = true
      tab = t.dataset.level
      drawMap()
      centre()
    } else if (t.dataset.zoom) {
      zoom = Math.max(-2, Math.min(4, zoom + +t.dataset.zoom))
      drawMap()
      centre()
    } else offer(t.dataset.go)
  })
  map.addEventListener('keydown', e => {
    if (!crew) return
    const n = /^Digit([1-9])$/.exec(e.code),
      t = e.target.closest?.('g[data-job]'),
      j = n ? crew.jobs()[n[1] - 1]?.id : t && /^(Enter|Space)$/.test(e.code) ? t.dataset.job : null
    if (j) {
      e.preventDefault()
      crew.pick(j)
      map.close()
    } else if (e.code === 'Tab' && !e.shiftKey && !e.repeat) {
      e.preventDefault()
      map.close()
    }
  })
  map.addEventListener('keydown', e => {
    const t = e.target.closest?.('[data-go]')
    if (t && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault()
      offer(t.dataset.go)
    }
  })
  return {openMap}
}
