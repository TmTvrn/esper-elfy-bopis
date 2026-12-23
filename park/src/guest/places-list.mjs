// The Places list: every view in the park, grouped by floor and land, with a search. It also keeps the title's tag line right.
import {placeName} from '../style/place-names.mjs'
import {byId, element, escapeHtml} from './html.mjs'
import {FLOORS} from './park-plan.mjs'
import {showMore} from '../shift/wrist/kit.mjs'
import {LANDS} from '../core/lands.mjs'

// A signpost whose arms are still blank.
const LOST =
  '<svg viewBox="0 0 88 88" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="44" cy="79" rx="24" ry="5" fill="#432a78"/><path d="M44 78V14" stroke="#8d5a2b" stroke-width="8"/><path d="M44 78V14" stroke="#e2ac4f" stroke-width="4"/><path d="M20 20H62L72 29 62 38H20Z" fill="#432a78" stroke="#e2ac4f" stroke-width="3"/><path d="M70 45H28L17 53 28 62H70Z" fill="#2b1756" stroke="#e2ac4f" stroke-width="3"/><path d="M41 26q4-4 7 0t-3 6M37 53h20" stroke="#7ef0ff" stroke-width="3"/><circle cx="44" cy="10" r="5" fill="#ffd98a" stroke="#8d5a2b" stroke-width="1.5"/></svg>'

export function createPlacesList({views, levels, state, plan: {landAt, roomAt}, visit, dialogs: {dialog, show}}) {
  const places = dialog('places', 'Places')
  places.innerHTML = `<div class="head"><h2>Places</h2><label class="find"><input type="search" id="find" autocomplete="off" placeholder="Search places" aria-label="Search places" autofocus></label></div><div class="list"></div><div class="foot"><button class="back" data-close>Back</button><span class="count" role="status"></span></div>`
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
    list.append(element(
        'div',
        {class: 'nothing', hidden: ''},
        `${LOST}<b>No place by that name</b><p>Try part of it, or the land it is in, such as “Pipe” or “Orchard”.</p><button data-all>Show every place</button>`,
      ),
    )
  }
  showMore(list)
  find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase()
    let any = 0
    for (const s of list.querySelectorAll('section')) {
      let n = 0
      const head = s.querySelector('h3').textContent.toLowerCase().includes(q)
      for (const b of s.querySelectorAll('button')) {
        b.hidden = !(head || b.textContent.toLowerCase().includes(q))
        n += !b.hidden
      }
      s.hidden = !n
      any += n
    }
    list.querySelector('.nothing').hidden = !!any
    places.querySelector('.count').textContent = any === 1 ? '1 place' : `${any} places`
  })
  list.addEventListener('click', e => {
    if (e.target.closest('[data-all]')) {
      find.value = ''
      find.dispatchEvent(new Event('input'))
      return find.focus()
    }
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
