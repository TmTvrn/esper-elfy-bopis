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
export function createCrewPage(ask) {
  const box = make('div', 'crewlist'),
    el = showMore(make('div', 'page crew', box))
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
