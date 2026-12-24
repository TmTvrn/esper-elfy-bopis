// Two pages about people: what they wrote, and who is here today.
import {make, button, bubble, createFace, nothing, showMore, whoFace} from './kit.mjs'
import {thicken, faced, orb, HUE} from './thick-glass.mjs'

/** A face that looks to the side, for a page with nobody on it. */
const somebody = smile => {
  const f = createFace(smile, 'alone')
  f.look(0.7, -0.2)
  f.step(0.4)
  return f.el
}
const HUES = ['#ff8f7a', '#7fd6ff', '#c7a4ff', '#ffd25e', '#7fe3b4', '#ff9fcb', '#9fb4ff']
/** The crew have their own colors; a stranger's comes from the name, the same every time. */
const hueOf = (id, name) => HUE[id] || HUES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length]
/** ask: {act, portrait(id), when(message): what the clock said, fresh(message): not seen until now}. */
export function createMessagesPage(ask) {
  const box = make('div', 'talks'),
    el = showMore(make('div', 'page messages', box))
  let was = ''
  /** The newest on top. What still waits for an answer has a warm edge. */
  function talk(m, i) {
    const name = m.name || m.from,
      b = bubble({
        text: m.text,
        replies: m.reply,
        answer: id => ask.act('reply', m.id != null ? {message: m.id, id} : id),
      }),
      e = make('div', `talk ${m.reply?.length ? 'asks' : ''} ${ask.fresh?.(m) ? 'fresh' : ''}`, [
        orb(whoFace(name, ask.portrait?.(m.from)), hueOf(m.from, name)),
        thicken(b),
      ])
    b.querySelector('p').before(make('div', 'by', [make('b', '', name), make('small', '', ask.when?.(m) || '')]))
    e.style.setProperty('--i', i)
    return e
  }
  return {
    el,
    opened() {
      was = ''
    },
    read(v) {
      const key = JSON.stringify(v.messages.map(m => [m.id, m.text, !!m.reply?.length]))
      if (key === was) return
      const first = !was
      was = key
      box.classList.toggle('new', first)
      box.replaceChildren(
        ...(v.messages.length
          ? v.messages.slice(0, 12).map(talk)
          : [nothing({art: somebody(80), title: 'Nobody has said anything yet', line: 'Savor it.'})]),
      )
      if (!first) ask.light?.(null)
    },
  }
}
// Light on the water under the cards: threads that cross, and a warm star where two of them meet.
const LIGHT = [
  ['M-10 30C70 8 120 14 190 26S330 52 410 38 560 14 640 30 800 58 880 40 960 14 1012 22', 2.4],
  ['M-10 46C60 30 130 34 205 40S350 26 430 34 590 50 670 38 790 20 860 32 970 52 1012 44', 1.8],
  ['M150 60C200 34 262 20 330 30S470 58 545 46M600 60C680 44 730 24 812 26S930 40 1012 8', 1.2],
],
  STARS = [[84, 22, 56], [214, 36, 40], [418, 37, 48], [655, 35, 38], [850, 34, 64], [940, 28, 30]]
const crewLight = `<svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="cl-star"><stop stop-color="#fff"/><stop offset=".3" stop-color="#fffbe8" stop-opacity=".9"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></radialGradient></defs>${LIGHT.map(([d, w]) => [[9, 0.1], [4.5, 0.14], [2.2, 0.3], [1, 0.85]].map(([k, o]) => `<path d="${d}" stroke-width="${(w * k).toFixed(1)}" stroke-opacity="${o}"/>`).join('')).join('')}${STARS.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 0.3).toFixed(1)}"/><ellipse cx="${x}" cy="${y}" rx="${(r * 0.36).toFixed(1)}" ry="${(r * 0.36).toFixed(1)}"/>`).join('')}</svg>`
export function createCrewPage(ask) {
  const box = make('div', 'crewlist'),
    el = showMore(make('div', 'page crew', [box, make('i', 'crew-light', {html: crewLight})]))
  let was = ''
  return {
    el,
    opened() {
      was = ''
    },
    read(v) {
      const waiting = v.orders.find(o => o.car && !o.car.who),
        key = JSON.stringify([v.crew, waiting?.no])
      if (key === was) return
      const first = !was
      was = key
      box.classList.toggle('dw-arrive', first)
      const cards = v.crew.map((c, i) => {
        const e = make('div', 'crewcard ' + (c.here ? '' : 'away'), [
          orb(whoFace(c.name, ask.portrait?.(c.id)), hueOf(c.id, c.name)),
          make('div', 'grow', [
            make('div', 'words', [
              make('small', '', [make('b', '', c.role ? c.name + ',' : c.name), c.role && ` ${c.role.toLowerCase()}`]),
              make('div', 'doing', c.doing),
            ]),
            c.here &&
              /runner/i.test(c.role) &&
              waiting &&
              button({label: `Bay ${waiting.car.bay}, please`, icon: 'runner', small: true, press: () => ask.act('runner', waiting.no)}),
          ]),
        ])
        thicken(e, {path: faced})
        e.style.setProperty('--i', i)
        return [!c.here, e]
      })
      // Who is not here stands at the end.
      box.replaceChildren(
        ...(cards.length
          ? cards.sort((a, b) => a[0] - b[0]).map(c => c[1])
          : [nothing({art: somebody(55), title: 'It is you', line: 'You are the crew.'})]),
      )
      if (!first) ask.light?.(null)
    },
  }
}
