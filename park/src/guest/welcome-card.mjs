// The opening card and what follows it: the golden hour view turning behind the card, and the flight down to the front door.
import {Vector3} from 'three'
import {WELCOME} from './land-stories.mjs'
import {wordmark} from './wordmark.mjs'
import {byId} from './html.mjs'

const KEY = 'wonder-wheel-welcomed'

/** `page` is the finished page: its map and time of day are used when a button is pressed. */
export function createWelcomeCard({page, park, cam, views, choose, state, query, dialogs: {dialog, show, shut}}) {
  const touch = matchMedia('(pointer:coarse)').matches
  const card = dialog('welcome', 'Welcome to Wonder Wheel')
  card.innerHTML = `${wordmark()}<h2>The Sixth Berth</h2><p>${WELCOME}</p>
 <div class="choices"><button id="walk" class="primary"${window === top ? ' autofocus' : ''}>Walk the park</button><button id="go-shift">Work a shift</button><button id="go-tour">Watch the tour</button><button id="go-map">Open the map</button></div>
 <div class="controls">${touch ? '<span>Drag to look</span><span>Map and Places to move about</span>' : '<span>Drag to look</span><span><kbd>W A S D</kbd>Walk</span><span><kbd>Shift</kbd>Hurry</span><span><kbd>M</kbd>Map</span>'}</div>
 <button class="look" data-close>Just look around</button>`
  const remember = () => {
    try {
      localStorage.setItem(KEY, '1')
    } catch {}
  }
  const seen = () => {
    try {
      return localStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  }
  card.addEventListener('close', remember)
  // Behind the card: the golden hour view of the bay, moved aside so the card covers none of it.
  // Leaving the card puts the visitor at the front at dusk; "Walk the park" flies there first.
  const DUSK = 20.4,
    GLIDE = 5000,
    calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const point = ([x, y, z]) => new Vector3(x, y, -z),
    ease = k => k * k * (3 - 2 * k)
  let titled = false,
    turning = 0,
    gliding = null,
    titleAim = null
  function aside(k) {
    if (!k) return cam.clearViewOffset()
    const r = card.getBoundingClientRect(),
      W = innerWidth,
      H = innerHeight,
      left = r.right < W * 0.7
    cam.setViewOffset(W, H, left ? (-r.right / 2) * k : 0, left ? 0 : ((H - r.top) / 2) * k, W, H)
  }
  function showCard() {
    show(card)
    const v = views.bayGolden
    if (!v || query.has('still')) return
    titled = true
    choose('bayGolden')
    // a tall screen is too narrow for the whole bay: it takes a wider lens, turned to the store
    const tall = innerWidth < innerHeight
    titleAim = point(tall ? [24, 6, -20] : v[3])
    if (tall) {
      cam.fov = 84
      cam.lookAt(titleAim)
    }
    aside(1)
    park.reset?.()
    if (calm()) return
    const to = titleAim,
      from = cam.position.clone().sub(to),
      up = new Vector3(0, 1, 0),
      t0 = performance.now()
    const turn = t => {
      cam.position.copy(from).applyAxisAngle(up, 0.06 * Math.sin((t - t0) / 14000)).add(to)
      cam.lookAt(to)
      park.draw?.()
      turning = requestAnimationFrame(turn)
    }
    turning = requestAnimationFrame(turn)
  }
  const stopTurn = () => {
    cancelAnimationFrame(turning)
    turning = 0
  }
  function arrive() {
    if (!titled) return
    titled = false
    gliding = null
    document.body.classList.remove('gliding')
    stopTurn()
    aside(0)
    choose('Arrival')
    park.hour?.(DUSK)
    page.day.marked(null)
  }
  const shutCard = card.close.bind(card)
  card.close = () => {
    shutCard()
    if (!gliding) arrive()
  }
  card.addEventListener('cancel', () =>
    setTimeout(() => {
      if (!gliding) arrive()
    }, 0),
  )
  function walkOn() {
    const s = park.work
    if (!s?.stroll) return
    const [, level, at, to, fov] = views.Arrival,
      dx = to[0] - at[0],
      dz = to[2] - at[2]
    const up = Math.atan2(to[1] - at[1], Math.hypot(dx, dz))
    byId('view').focus()
    s.stroll(true)
    s.go?.(level, at[0], at[2], Math.atan2(dx, dz), up)
    // ease from the picture's lens to the walking one
    const wide = cam.fov,
      t0 = performance.now()
    const widen = t => {
      const k = Math.min(1, (t - t0) / 900)
      cam.fov = fov + (wide - fov) * ease(Math.max(0, k))
      cam.updateProjectionMatrix()
      if (k < 1) requestAnimationFrame(widen)
    }
    if (!calm()) widen(t0)
  }
  function glide() {
    if (!titled || calm()) {
      card.close()
      if (state().cut) choose('Arrival')
      return walkOn()
    }
    const [, , at, to, fov] = views.Arrival,
      p0 = cam.position.clone(),
      a0 = titleAim.clone(),
      p1 = point(at),
      a1 = point(to),
      f0 = cam.fov,
      h0 = park.hour?.() ?? DUSK,
      off = cam.view ? {...cam.view} : null
    const aim = new Vector3(),
      t0 = performance.now()
    let hour = h0,
      raf = 0
    const done = () => {
      if (!gliding) return
      cancelAnimationFrame(raf)
      removeEventListener('keydown', skip, true)
      removeEventListener('pointerdown', skip, true)
      arrive()
      walkOn()
    }
    const skip = e => {
      e.preventDefault()
      e.stopPropagation()
      done()
    }
    gliding = done
    stopTurn()
    card.close()
    document.body.classList.add('gliding')
    addEventListener('keydown', skip, true)
    addEventListener('pointerdown', skip, true)
    const step = t => {
      const u = Math.max(0, Math.min(1, (t - t0) / GLIDE)),
        k = ease(u)
      cam.position.lerpVectors(p0, p1, k)
      aim.lerpVectors(a0, a1, ease(Math.min(1, u * 1.25)))
      cam.fov = f0 + (fov - f0) * k
      if (off) cam.setViewOffset(off.fullWidth, off.fullHeight, off.offsetX * (1 - k), off.offsetY * (1 - k), off.width, off.height)
      cam.lookAt(aim)
      cam.updateProjectionMatrix()
      const h = h0 + (DUSK - h0) * k
      if (Math.abs(h - hour) > 0.12) {
        hour = h
        park.hour?.(h)
      }
      park.draw?.()
      if (u < 1) raf = requestAnimationFrame(step)
      else done()
    }
    raf = requestAnimationFrame(step)
  }
  addEventListener('resize', () => {
    if (titled && card.open) aside(1)
  })
  // while the card is up, its own buttons and key line are enough
  new MutationObserver(() => document.body.classList.toggle('carded', card.open)).observe(card, {
    attributes: true,
    attributeFilter: ['open'],
  })
  // A shift or the film can also start without the card's own buttons. They have the camera by then, so the card only steps aside.
  new MutationObserver(() => {
    if (!card.open || !['working', 'film'].some(c => document.body.classList.contains(c))) return
    if (titled) {
      titled = false
      stopTurn()
      aside(0)
    }
    shutCard()
  }).observe(document.body, {attributes: true, attributeFilter: ['class']})
  byId('walk').onclick = glide
  byId('go-shift').onclick = () => {
    card.close()
    byId('work-start')?.click()
  }
  byId('go-map').onclick = () => page.openMap()
  // The park as a film (film-tour.mjs), from the card or from More.
  const watch = () => {
    const {day} = page
    day.run(false)
    day.timesOpen(false)
    shut()
    park.work?.stroll?.(false)
    park.film?.play()
  }
  byId('go-tour').onclick = byId('tourbtn').onclick = watch
  return {showCard, seen}
}
