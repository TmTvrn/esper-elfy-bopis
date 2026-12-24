// After a day: the creature waits for the number behind its desk, the number rolls up in the folder of the day, and what it means is said at once.
// Then whatever has a consequence, the facts, the moments and the gifts. All of it is there after two seconds; any key or tap ends the wait.
import {openScreen, make, pod, button, createFace, numeral, meter, icon, badge, voice, addCss, calm, everyFrame, showMore} from './kit.mjs'
import {gift} from '../guests/gifts.mjs'
import {resultScene, stamp, CLIP, fibers} from './result-scene.mjs'
import {resultCss} from './result-style.mjs'

const FAIL = 50, // the rule of the week (day-plan.mjs): under this a write-up, over GREAT one is torn up
  GREAT = 80
const ROUND = {r: [0.5, 0.5, 0.5, 0.5], bow: 0} // plate and buttons: long drops
const COUNT = 1.1 // seconds the number takes to roll up
const say = s =>
  s.letGo
    ? 'You\u00a0have\u00a0been\u00a0let\u00a0go. See\u00a0you\u00a0Monday.'
    : s.score >= 90
      ? 'They will talk about today'
      : s.score >= 80
        ? 'A very good day'
        : s.score >= 65
          ? 'A good day, all in all'
          : s.score >= 50
            ? 'The park got through it'
            : 'Well. It is over'

/** s: day.summary(). choices: [{label, tone, press}], the first is the one to press. */
export function openResult(s, choices, {hour = 19.3} = {}) {
  addCss('dw-result-css', resultCss)
  const face = createFace(50, 'huge'),
    n = numeral('0'),
    kept = s.best?.better && s.best.old != null,
    facts = [
      ['Handed over', `${s.handed} of ${s.orders}`],
      ['On time', String(s.onTime)],
      s.wrong ? ['Something wrong inside', String(s.wrong)] : s.handed ? ['Packed right', 'All of them'] : null,
      s.lost ? ['Went home without', String(s.lost)] : null,
      s.bumped ? ['People you ran into', String(s.bumped)] : null,
      ['You covered', `${(s.metres / 1000).toFixed(1)} km`],
      s.bill ? ['Damage bill', `${s.bill}`] : null,
      s.spree != null && !s.relaxed ? ['Earned for the spree', `+${s.spree} s`] : null,
    ].filter(Boolean),
    notes = [
      s.earned && {icon: s.earned.kind === 'key' ? 'key' : 'gift', words: `You earned ${s.earned.name || 'something'}`, big: true},
      ...(s.gifts || []).map(g => ({icon: 'gift', words: `A present: ${gift(g)?.name || 'something nice'}`})),
    ].filter(Boolean)
  /** What arrives, and when: seconds after the screen opens. */
  const at = (e, when, i = 0) => (e.classList.add('in'), e.style.setProperty('--when', (when + i * 0.045).toFixed(3)), e)
  const group = (cls, list) => list.length > 0 && make('div', cls, list)
  const slips = [
    s.writeUp && {
      tone: s.letGo ? 't-alarm bold' : 't-alarm',
      icon: 'alert',
      title: s.writeUp.name || 'A write-up',
      text: s.writeUp.why ? `${s.writeUp.why}. ` + (s.letGo ? '' : `${4 - s.writeUp.step} more and you are out.`) : '',
    },
    s.cleared && {tone: 't-good', icon: 'star', title: 'One write-up torn up', text: 'Well earned.'},
  ]
    .filter(Boolean)
    .map(q =>
      at(
        pod([{html: icon(q.icon)}, make('div', '', [make('h3', '', q.title), q.text && make('p', 'dw-dim', q.text)])], {
          shape: 'slab',
          cls: 'slip ' + q.tone,
        }),
        0.7,
      ),
    )
  const lines = facts.map(([words, end], i) =>
    at(make('div', 'fact', [make('span', '', words), make('b', '', end)]), 0.95, i),
  )
  const moments = (s.moments || []).map((m, i) => at(make('div', 'moment', [make('time', '', m.clock), make('span', '', m.text)]), 1.35, i * 2))
  const gifts = notes.map((q, i) => at(make('div', '', [{html: icon(q.icon)}, make(q.big ? 'b' : 'span', '', q.words)]), 1.65, i))
  const buttons = choices.map((c, j) => button({tone: j ? 'plain' : 'action', big: !j, shape: ROUND, ...c}))
  // a good day lets bubbles go, once
  const tide =
    s.score >= 65 &&
    !s.letGo &&
    make(
      'div',
      'tide',
      Array.from({length: 14}, (_, j) => {
        const b = make('i')
        b.style.cssText = `left:${(j * 37) % 100}%;--s:${14 + ((j * 23) % 46)};--d:${6 + ((j * 7) % 8)}s;--w:${1.3 + ((j * 5) % 13) * 0.2}s`
        return b
      }),
    )
  const gauge = meter({value: 0, label: 'Smile Score'})
  const mark = v => {
    const i = make('i', '', String(v))
    i.style.setProperty('--at', v)
    return i
  }
  const front = make('div', 'front', [
    showMore(
      make('div', '', [
        make('div', 'top', [
          make('div', 'count', n),
          make('div', 'how', [
            make('div', 'what', 'Smile Score'),
            make('div', 'gauge', [gauge, !s.relaxed && make('div', 'ends', [mark(FAIL), mark(GREAT)])]),
            // the numbers have a consequence, so they say which
            !s.relaxed && make('p', 'rule', [make('span', '', `Under ${FAIL} is a write\u2011up.`), ' ', make('span', '', `Over ${GREAT} tears one up.`)]),
          ]),
          {html: stamp(s.score >= FAIL && !s.letGo)},
        ]),
        ...slips,
        group('facts', lines),
        group('moments', moments),
        group('gifts', gifts),
      ]),
    ),
  ])
  front.style.setProperty('--fibers', fibers())
  const sheets = make('div', 'sheets', [make('b'), make('i'), make('i')])
  ;[[10, 8], [4, 20]].forEach(([at, up], i) => (sheets.children[i + 1].style.cssText = `--at:calc(${at}*var(--u));--up:calc(${up}*var(--u))`))
  const sheet = make('div', 'folder', [
    sheets,
    make('div', 'tab', [make('h2', '', `${s.name || 'Today'}${s.relaxed ? ', relaxed' : ''}`), kept && badge(`Your best ${s.name}`, 'good', 'star')]),
    front,
    {html: CLIP},
  ])
  const plate = pod(make('h1', '', say(s)), {shape: ROUND, cls: 'plate', lift: 2})
  const screen = openScreen({
    cls: 'dw-result' + (s.letGo ? ' out' : ''),
    inside: [resultScene(face.el), tide, plate, sheet, make('div', 'dw-actions', buttons)],
    first: buttons[0],
    back: () => (buttons.at(-1).click(), true),
    hour,
  })
  let t = 0,
    shown = 0,
    said = false
  /** Any key, tap or pad button ends the count. A button that was meant still does what it says. */
  const hurry = () => {
    t = Math.max(t, 0.35 + COUNT)
    sheet.classList.add('all')
  }
  const act = screen.focus.act
  screen.focus.act = a => (hurry(), act(a))
  addEventListener('keydown', hurry, true)
  screen.el.addEventListener('pointerdown', hurry, true)
  const stop = everyFrame(dt => {
    t += dt
    const k = calm() ? 1 : Math.min(1, Math.max(0, t - 0.35) / COUNT),
      v = Math.round(s.score * (1 - (1 - k) ** 3))
    if (v !== shown) {
      if (Math.floor(v / 8) !== Math.floor(shown / 8)) voice('coin', {at: v / 100})
      n.dw.set((shown = v))
      gauge.dw.set(v / 100, v > GREAT ? 'good' : '')
      face.set(v)
    }
    if (k === 1 && !said) {
      said = true
      if (s.score < FAIL && !s.relaxed) gauge.dw.set(s.score / 100, 'alarm')
      face.start(s.score >= FAIL ? 'joy' : 'hurt')
      voice('stamp')
    }
    face.step(dt)
  })
  return {
    ...screen,
    close() {
      stop()
      removeEventListener('keydown', hurry, true)
      screen.close()
    },
  }
}
