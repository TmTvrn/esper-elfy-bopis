// Two pages about people: what they wrote, and who is here today.
import {make, pod, button, bubble} from './kit.mjs'

export function createMessagesPage(ask) {
  const box = make('div', 'talks'),
    el = make('div', 'page messages dw-scroll', box)
  let was = ''
  return {
    el,
    read(v) {
      const key = JSON.stringify(v.messages.map(m => [m.id, m.text, !!m.reply?.length]))
      if (key === was) return
      const first = !was
      was = key
      box.replaceChildren(
        ...v.messages.slice(0, 12).map((m, i) => {
          const b = bubble({
            from: m.name || m.from,
            text: m.text,
            replies: m.reply,
            answer: id => ask.act('reply', m.id != null ? {message: m.id, id} : id),
          })
          b.style.setProperty('--i', i)
          return b
        }),
      )
      if (!v.messages.length) box.append(make('p', 'dw-dim', 'Nobody has said anything yet. Savor it.'))
      if (!first) ask.light?.(null)
    },
  }
}
const HUES = ['#ff8f7a', '#7fd6ff', '#c7a4ff', '#ffd25e', '#7fe3b4', '#ff9fcb', '#9fb4ff']
export function createCrewPage(ask) {
  const box = make('div', 'crewlist dw-arrive'),
    el = make('div', 'page crew dw-scroll', box)
  let was = ''
  return {
    el,
    read(v) {
      const key = JSON.stringify([v.crew, v.orders.some(o => o.car && !o.car.who)])
      if (key === was) return
      const first = !was
      was = key
      const waiting = v.orders.find(o => o.car && !o.car.who)
      box.replaceChildren(
        ...v.crew.map((c, i) => {
          const own = ask.portrait?.(c.id),
            face = make('div', 'who', own || make('b', '', c.name[0])),
            e = pod(
              [
                face,
                make('div', 'grow', [make('b', '', c.name), make('small', '', c.role), make('div', 'doing', c.doing)]),
                c.here &&
                  /runner/i.test(c.role) &&
                  waiting &&
                  button({label: `Bay ${waiting.car.bay}, please`, icon: 'runner', press: () => ask.act('runner', waiting.no)}),
              ],
              {shape: 'bean', cls: 'crewcard ' + (c.here ? '' : 'away'), flat: !c.here},
            )
          face.style.setProperty('--hue', HUES[i % HUES.length])
          e.style.setProperty('--i', i)
          return e
        }),
      )
      if (!v.crew.length) box.append(make('p', 'dw-dim', 'It is you. You are the crew.'))
      if (!first) ask.light?.(null)
    },
  }
}
