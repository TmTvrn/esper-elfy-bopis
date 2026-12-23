// The passport as a book: a page each for stamps, friends, prizes and buttons, and the seal that comes with the last stamp.
import {voice} from '../../style/land-letters.mjs'
import {escapeHtml} from '../html.mjs'
import {keepPointerFree, releasePointer} from '../dialogs.mjs'
import {createStampPress, hash} from './stamp-drawing.mjs'

const GOLD = '#e2ac4f'

/** ours: the buttons on the guests' side; sewn(): how many of them are found. faces(): paints the friends' portraits. */
export function createPassportBook({store, lands, friends, prizes, buttons, ours, sewn, painter, faces, dialog, show}) {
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
  book.innerHTML = `<div class="cover">${wheel}<div><h2>Park Passport</h2><small>Wonder Wheel · The Sixth Berth</small></div><span class="sealed"></span><button class="x" data-close aria-label="Close passport">×</button></div>
  <div role="tablist" aria-label="Pages">${[['stamp', 'Stamps'], ['friend', 'Friends'], ['prize', 'Prizes'], ['button', 'Buttons']]
    .map(([k, n]) => `<button role="tab" data-page="${k}">${n} <span></span></button>`)
    .join('')}</div>
  <div class="leaf" tabindex="0"></div>`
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
  const leaf = book.querySelector('.leaf')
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
    const {has} = store
    if (page === 'stamp')
      leaf.innerHTML = `<p>Find the stamp post in each land.</p><ul class="stamps">${all.stamp.map(k => `<li class="${has('stamp', k) ? 'got' : ''}">${has('stamp', k) ? `<img src="${press(k)}" alt="Stamped:">` : '<i aria-hidden="true"></i>'}<b${own(k)}>${escapeHtml(lands[k].name)}</b></li>`).join('')}</ul>`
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
    if (page === 'prize')
      leaf.innerHTML += asking
        ? `<div class="again"><span>Clear every stamp, friend, prize and button?</span><button data-yes>Yes, clear them</button><button data-no>Keep them</button></div>`
        : `<div class="again"><button data-again>Start again</button></div>`
  }
  book.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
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
    if (b.hasAttribute('data-again')) leaf.querySelector('[data-no]').focus()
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
