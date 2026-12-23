// The page round the park. This file puts its parts together: the opening card, the map, the Places list, the passport,
// the control bar's panels and the name of each land as you cross into it. The page draws nothing in the park itself.
// `park` is the running park: its shows, hour, picture settings and walk.
import {picture} from '../style/painted-surfaces.mjs'
import {FACE} from '../people/friend-portraits.mjs'
import {BUTTONS} from '../props/mended-places.mjs'
import {passport} from './passport.mjs'
import {emblems} from './map/map-drawings.mjs'
import {createParkMap} from './map/park-map.mjs'
import {createParkPlan} from './park-plan.mjs'
import {createVisitorPosition} from './visitor-position.mjs'
import {createTravel} from './travel.mjs'
import {createDialogs} from './dialogs.mjs'
import {createWelcomeCard} from './welcome-card.mjs'
import {createPlacesList} from './places-list.mjs'
import {createPictureSettings} from './picture-settings.mjs'
import {createDayControls} from './day-controls.mjs'
import {createLandBanner} from './land-banner.mjs'
import {byId} from './html.mjs'
import {LANDS} from '../core/lands.mjs'

export function page({ctx, cam, views, levels, choose, state, shore, painter, friends, prizes, park = window.study}) {
  const query = new URLSearchParams(location.search)
  // ?guest shows the page as a visitor would have it. Jumps, cutaways and studio looks are for design review (the guide's “Guest trip”).
  const GUEST = query.has('guest')
  document.body.classList.toggle('guest', GUEST)
  const coarse = matchMedia('(pointer:coarse)').matches
  const plan = createParkPlan(ctx),
    {landAt} = plan
  const {walker, where} = createVisitorPosition({park, cam, state, plan})
  const travel = createTravel({park, views, levels, choose, walker, plan})
  const dialogs = createDialogs({closePanels: () => more(false)}),
    {dialog, show, busy} = dialogs
  const page = {openMap: null, day: null} // for the card, which stands first in the page but calls these
  const {showCard, seen} = createWelcomeCard({page, park, cam, views, choose, state, query, dialogs})
  const {openMap} = createParkMap({
    park,
    ctx,
    plan,
    views,
    levels,
    signs: emblems(painter, LANDS),
    shore,
    where,
    travel,
    guest: GUEST,
    dialogs,
  })
  page.openMap = openMap
  const places = createPlacesList({views, levels, state, plan, visit: travel.visit, dialogs})

  // ---- the passport ----
  const book = passport({
    lands: LANDS,
    friends,
    prizes,
    buttons: BUTTONS,
    painter,
    dialog,
    show,
    openMap: () => openMap(),
    finale: () => park.finale?.(),
    faces: () =>
      picture('friends').then(im => (c, slug) => {
        const f = FACE[slug]
        if (f) c.getContext('2d').drawImage(im, f[0] + 3, f[1] + 3, f[2] - 6, f[2] - 6, 0, 0, c.width, c.height)
      }),
  })
  park.passport = book
  dispatchEvent(new Event('passport'))
  byId('passbtn').onclick = () => book.open()
  addEventListener('keydown', e => {
    // P is also the walk's mouse capture, which a click does; in a shift it stays the shift's
    if (e.code !== 'KeyP' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || busy() || e.target.matches?.('input,select,textarea')) return
    if (document.body.classList.contains('working') && !document.body.classList.contains('strolling')) return
    e.stopImmediatePropagation()
    e.preventDefault()
    book.open()
  })

  // ---- the bar and More ----
  const panel = byId('more'),
    moreButton = byId('morebtn')
  function more(open = panel.hidden) {
    if (open) byId('times').hidden = true
    panel.hidden = !open
    moreButton.setAttribute('aria-expanded', String(open))
  }
  moreButton.onclick = () => more()
  panel.addEventListener('click', e => {
    if (e.target.closest('#tours button,#decks button')) more(false)
  })
  byId('view').addEventListener('pointerdown', () => more(false))
  byId('mapbtn').onclick = () => openMap()
  byId('placesbtn').onclick = () => {
    places.open(!coarse)
  }
  byId('home').onclick = () => {
    park.work?.stroll?.(false)
    choose('Arrival')
    showCard()
    byId('walk').focus()
  }
  byId('view').tabIndex = 0
  addEventListener('keydown', e => {
    if (document.body.classList.contains('working') || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'KeyM' && !e.repeat && !busy() && !e.target.matches?.('input,select,textarea')) openMap()
    if (e.code === 'Escape' && !busy()) {
      if (!panel.hidden) {
        more(false)
        moreButton.focus()
      }
      if (!day.times.hidden) {
        day.timesOpen(false)
        day.button.focus()
      }
    }
  })
  createPictureSettings({park, query, moreButton})
  const day = (page.day = createDayControls({park, views, choose, closeMore: () => more(false)})),
    {golden} = day
  // toggles say what they are to a screen reader, and Night offers the way back
  for (const id of ['night', 'motion', 'eye', 'gray', 'shafts', 'plain', 'doors', 'people']) {
    const b = byId(id),
      sync = () => {
        if (id === 'night' && park.hour) return day.nameButton()
        b.setAttribute('aria-pressed', String(b.classList.contains('active')))
        if (id === 'night') day.nameButton()
      }
    sync()
    new MutationObserver(sync).observe(b, {attributes: true, attributeFilter: ['class']})
  }
  createLandBanner({where, landAt, busy, beforeCheck: day.nameButton})

  // ---- first visit ----
  byId('reset').addEventListener('click', golden) // after the viewer has reset everything else
  if (!query.has('still')) golden()
  const first = !query.has('still') && !query.has('shift') && !location.hash
  if (first) choose('Arrival')
  byId('view').addEventListener('webglcontextlost', () =>
    window.parkFailed?.('The graphics card stopped drawing the park. Reload the page to carry on.'),
  )
  // The park is built by now; the loading screen stays until the characters are in and the first frame is drawn.
  const veil = byId('loading')
  function open() {
    if (!veil || veil.classList.contains('done')) return
    veil.classList.add('done')
    setTimeout(() => {
      veil.hidden = true
    }, 1200)
    if (first && !seen() && !busy()) {
      showCard()
      if (window === top) byId('walk').focus()
    }
  }
  Promise.all([park.ready, park.opened]).then(open, e =>
    window.parkFailed?.('Some of the park did not arrive. Reload the page to try again.', e?.message || ''),
  )
}
