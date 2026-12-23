// The passport as a book: a page each for stamps, friends, prizes and buttons, and the seal that comes with the last stamp.
import {voice} from '../../style/land-letters.mjs'
import {escapeHtml} from '../html.mjs'
import {keepPointerFree, releasePointer} from '../dialogs.mjs'
import {createStampPress, hash} from './stamp-drawing.mjs'

const GOLD = '#e2ac4f',
  KIND_KEYS = ['stamp', 'friend', 'prize', 'button']
// The first page before anything is stamped: a post with its stamp, and where to begin.
const START =
  '<div class="nothing"><svg viewBox="0 0 88 88" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="44" cy="79" rx="26" ry="5" fill="#d9c49a"/><path d="M34 78 38 44H50L54 78Z" fill="#8d5a2b" stroke="#241242" stroke-width="2.5"/><path d="M20 34q0-6 6-6H62q6 0 6 6v4q0 6-6 6H26q-6 0-6-6Z" fill="#e2ac4f" stroke="#241242" stroke-width="2.5"/><path d="M37 28q3-6 0-12a7.5 7.5 0 1 1 14 0q-3 6 0 12Z" fill="#c4544c" stroke="#241242" stroke-width="2.5"/><path d="M41 10q2-3 5-2" fill="none" stroke="#fff4da" stroke-width="2.5"/><path d="M12 14l5 4M9 27h6M76 14l-5 4M79 27h-6" stroke="#17839a" stroke-width="3" fill="none"/></svg><b>Your first stamp is waiting</b><p>Every land has a stamp post. Choose a land on the map and follow the line on the floor.</p><button data-map class="primary">Open the map</button></div>'

/** ours: the buttons on the guests' side; sewn(): how many of them are found. faces(): paints the friends' portraits. */
export function createPassportBook({store, lands, friends, prizes, buttons, ours, sewn, painter, faces, dialog, show, openMap}) {
  const {all, complete, count} = store,
    press = createStampPress({lands, painter})
  const tab = k => (k === 'button' ? `${sewn()} of ${ours.length}` : `${count(k)} of ${all[k].length}`)
  const own = k => {
    const v = voice(k, lands[k].name)
    return v ? ` style="${v.css};font-size:${Math.round((13.5 * 0.74) / v.cap + 1)}px"` : ''
  } // each land's name in its own letters
  const book = dialog('passport', 'Park passport')
  const wheel = `<svg viewBox="-20 -20 40 40" aria-hidden="true" fill="none" stroke="${GOLD}" stroke-width="2"><circle r="15"/><circle r="4"/>${[
    0, 1, 2, 3, 4, 5, 6, 7,
  ]
    .map(i => {
      const a = (i * Math.PI) / 4
      return `<path d="M0 0L${15 * Math.cos(a)} ${15 * Math.sin(a)}"/><circle cx="${15 * Math.cos(a)}" cy="${15 * Math.sin(a)}" r="2.6" fill="#39d8e6"/>`
    })
    .join('')}</svg>`
  const star = (n, R, r) =>
    Array.from({length: n * 2}, (_, i) => {
      const a = (i * Math.PI) / n,
        q = i & 1 ? r : R
      return `${(q * Math.cos(a)).toFixed(1)},${(q * Math.sin(a)).toFixed(1)}`
    }).join(' ')
  const seal = () =>
    complete()
      ? `<svg class="seal" viewBox="-30 -30 60 60" role="img" aria-label="Gold seal: every land stamped"><polygon points="${star(18, 29, 24)}" fill="${GOLD}"/><circle r="21" fill="#ffd98a" stroke="#8d5a2b" stroke-width="1.5"/><polygon points="${star(8, 15, 6)}" fill="#8d5a2b"/></svg>`
      : `<svg class="seal" viewBox="-30 -30 60 60" role="img" aria-label="The seal comes with the last stamp"><circle r="24" fill="none" stroke="${GOLD}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="3 4"/></svg>`
  book.innerHTML = `<div class="cover">${wheel}<div><h2>Park Passport</h2><small>Wonder Wheel · The Sixth Berth</small></div><span class="sealed"></span></div>
  <div role="tablist" aria-label="Pages">${[['stamp', 'Stamps'], ['friend', 'Friends'], ['prize', 'Prizes'], ['button', 'Buttons']]
    .map(([k, n]) => `<button role="tab" data-page="${k}">${n} <span></span></button>`)
    .join('')}</div>
  <div class="leaf" tabindex="0"></div>
  <div class="foot"><button class="back" data-close>Back</button><div class="again"></div></div>`
  // a strip of cloth with a hole for every button; a found one is sewn on in its own colors
  const hole = q => {
    const on = store.has('button', q.key),
      land = lands[q.land]?.name || ''
    return `<li class="${on ? 'got' : ''}"><svg viewBox="-30 -30 60 60" aria-hidden="true">${on ? `<circle r="24" fill="${q.c}" stroke="#241242" stroke-opacity=".35" stroke-width="1.5"/><circle r="18.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><path d="M-9-9L9 9M9-9L-9 9" stroke="${q.thread}" stroke-width="4.5" stroke-linecap="round"/>` : '<path d="M0-15V15" stroke="#241242" stroke-width="3.5" stroke-linecap="round"/><path d="M-6-19H6M-6-13H6M-6-7H6M-6-1H6M-6 5H6M-6 11H6M-6 17H6" stroke="#9a86a8" stroke-width="2.5" stroke-linecap="round"/>'}</svg><b${q.crew ? '' : own(q.land)}>${escapeHtml(q.crew ? 'Crew side' : land)}</b><small>${on ? escapeHtml(q.name) : '<span aria-hidden="true">?</span>'}</small><em>${on ? ', found' : ', not yet found'}</em></li>`
  }
  const mending = () => {
    const done = sewn() === ours.length
    return `<h3>Mended with love</h3><p class="${done ? 'done' : ''}">${done ? 'All twelve. The last patch of the star quilt in Tumble Grove is sewn on with them.' : 'Nobody here throws a thing away. Find the repair in each land and press its button.'}</p><ul class="buttons">${ours.map(hole).join('')}</ul><p class="extra">Two more hold things together on the crew side. They are a bonus.</p><ul class="buttons crew">${buttons
      .filter(q => q.crew)
      .map(hole)
      .join('')}</ul>`
  }
  const leaf = book.querySelector('.leaf'),
    again = book.querySelector('.again')
  let page = 'stamp',
    asking = false
  function draw() {
    book.querySelector('.sealed').innerHTML = seal()
    book.classList.toggle('complete', complete())
    for (const t of book.querySelectorAll('[role=tab]')) {
      const k = t.dataset.page
      t.setAttribute('aria-selected', String(k === page))
      t.querySelector('span').textContent = tab(k)
    }
    const {has} = store,
      fresh = all[KIND_KEYS.find(k => k === page)].every(k => !has(page, k))
    again.innerHTML = asking
      ? `<span>Clear every stamp, friend, prize and button?</span><button data-no>Keep them</button><button data-yes>Clear them all</button>`
      : page === 'prize' && KIND_KEYS.some(count)
        ? `<button data-again>Start again</button>`
        : ''
    if (page === 'stamp')
      leaf.innerHTML = `${fresh ? START : '<p>Find the stamp post in each land.</p>'}<ul class="stamps">${all.stamp.map(k => `<li class="${has('stamp', k) ? 'got' : ''}">${has('stamp', k) ? `<img src="${press(k)}" alt="Stamped:">` : '<i aria-hidden="true"></i>'}<b${own(k)}>${escapeHtml(lands[k].name)}</b></li>`).join('')}</ul>`
    else if (page === 'button') leaf.innerHTML = mending()
    else {
      const rows = page === 'friend' ? friends.map(f => [f.slug, f.name]) : prizes.map((n, i) => [String(i), n])
      if (page === 'friend' && faces) {
        // an album: everyone's portrait, in color once you have met
        leaf.innerHTML = `<p>Say hello to the characters round the park. Thirty-five of them hang in the Hall of Friends by the Sky Gate, each with a line that leads the way.</p><ul class="album">${rows
          .map(([key, name]) => {
            const on = has(page, key)
            return `<li class="${on ? 'got' : ''}"><canvas width="192" height="192" data-face="${key}" aria-hidden="true"></canvas><span>${escapeHtml(name)}</span><em>${on ? ', met' : ', not yet met'}</em></li>`
          })
          .join('')}</ul>`
        faces()
          .then(paint => {
            for (const c of leaf.querySelectorAll('[data-face]')) paint(c, c.dataset.face)
          })
          .catch(() => {})
        return
      }
      leaf.innerHTML = `<p>${page === 'friend' ? 'Say hello to the characters round the park.' : 'The small things the park gives away.'}</p><ul class="names ${page}">${rows
        .map(([key, name]) => {
          const on = has(page, key)
          return `<li class="${on ? 'got' : ''}"><i aria-hidden="true" style="${on ? `--hue:${hash(key) % 360}` : ''}">${on ? escapeHtml(name[0]) : ''}</i><span>${escapeHtml(name)}</span><em>${on ? ', found' : ', not yet'}</em></li>`
        })
        .join('')}</ul>`
    }
  }
  book.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    if ('map' in b.dataset) return openMap()
    if (b.dataset.page) {
      page = b.dataset.page
      asking = false
      leaf.scrollTop = 0
    } else if ('again' in b.dataset) asking = true
    else if ('no' in b.dataset) asking = false
    else if ('yes' in b.dataset) {
      store.clear()
      asking = false
    } else return
    draw()
    if (b.hasAttribute('data-again')) again.querySelector('[data-no]').focus()
    else if (!b.isConnected) leaf.focus()
  })
  book.addEventListener('keydown', e => {
    if (e.code === 'KeyP' && !e.repeat) book.close()
  })
  keepPointerFree(book)
  return {
    refresh() {
      if (book.open) draw()
    },
    open() {
      if (book.open) return
      releasePointer()
      asking = false
      draw()
      show(book)
    },
  }
}
