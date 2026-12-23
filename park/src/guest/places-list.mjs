// The Places list: every view in the park, grouped by floor and land, with a search. It also keeps the title's tag line right.
import {placeName} from '../style/place-names.mjs'
import {byId, element, escapeHtml} from './html.mjs'
import {FLOORS} from './park-plan.mjs'
import {LANDS} from '../core/lands.mjs'

export function createPlacesList({views, levels, state, plan: {landAt, roomAt}, visit, dialogs: {dialog, show}}) {
  const places = dialog('places', 'Places')
  places.innerHTML = `<div class="head"><h2>Places</h2><button class="x" data-close aria-label="Close places">×</button></div><label class="find">Search places<input type="search" id="find" autocomplete="off" autofocus></label><div class="list"></div>`
  function group(id, [, level, at, tgt]) {
    if (id.startsWith('deck')) return ['Cutaways', 9]
    if (level === 'all') return ['Whole site', 8]
    const spot = [tgt, at].map(([x, , z]) => ({x, z}))
    const land = spot.map(p => landAt(level, p.x, p.z)).find(Boolean)
    const room = spot.map(p => roomAt(level, p.x, p.z)).find(Boolean)
    const name = land
      ? placeName(land, level)
      : room && ['CREW', 'WORK', 'BRIEF', 'HUSH', 'CAFE', 'PLAY', 'PERF'].includes(room.p) && level !== 'B'
        ? LANDS.crew.name
        : null
    return [levels[level] + (name && name !== levels[level] ? ' · ' + name : ''), FLOORS.indexOf(level)]
  }
  const list = places.querySelector('.list'),
    find = places.querySelector('input')
  function retag() {
    const found = Object.entries(views).find(([k, v]) => k !== 'here' && v[0] === byId('title').textContent)
    if (!found || state().cut) return
    const text = group(...found)[0]
    if (byId('tag').textContent !== text) byId('tag').textContent = text
  }
  new MutationObserver(retag).observe(byId('title'), {childList: true})
  retag()
  {
    const groups = new Map()
    for (const [id, v] of Object.entries(views))
      if (id !== 'here') {
        const [g, rank] = group(id, v)
        if (!groups.has(g)) groups.set(g, {rank, items: []})
        groups.get(g).items.push([id, v[0]])
      }
    for (const [g, {items}] of [...groups].sort((a, b) => a[1].rank - b[1].rank || a[0].localeCompare(b[0]))) {
      const s = element('section', {}, `<h3>${escapeHtml(g)}</h3>`)
      for (const [id, name] of items.sort((a, b) => a[1].localeCompare(b[1])))
        s.append(element('button', {'data-view': id}, escapeHtml(name)))
      list.append(s)
    }
    list.append(element('p', {class: 'none', hidden: ''}, 'No place by that name.'))
  }
  find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase()
    let any = false
    for (const s of list.querySelectorAll('section')) {
      let n = 0
      const head = s.querySelector('h3').textContent.toLowerCase().includes(q)
      for (const b of s.querySelectorAll('button')) {
        b.hidden = !(head || b.textContent.toLowerCase().includes(q))
        n += !b.hidden
      }
      s.hidden = !n
      any ||= !!n
    }
    list.querySelector('.none').hidden = any
  })
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-view]')
    if (b) {
      places.close()
      visit(b.dataset.view)
    }
  })
  return {
    open(focus) {
      show(places)
      find.value = ''
      find.dispatchEvent(new Event('input'))
      if (focus) find.focus()
    },
  }
}
