// After a day: the creature waits for the number with you, the number rolls up, and what the day means stands beside it at once.
// Then whatever has a consequence, the facts, the moments and the gifts. All of it is there after two seconds; any key or tap ends the wait.
import {openScreen, make, pane, pod, button, createFace, numeral, meter, icon, badge, voice, addCss, calm, everyFrame, showMore} from './kit.mjs'
import {gift} from '../guests/gifts.mjs'

const FAIL = 50, // the rule of the week (day-plan.mjs): under this a write-up, over GREAT one is torn up
  GREAT = 80
const css = `
.dw-result{display:grid;place-items:center;padding:var(--s-16);background:radial-gradient(circle at 34% 40%,color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--deep) 74%,transparent) 78%)}
.dw-result .sheet{width:min(calc(1010*var(--u)),100%);max-height:calc(100dvh - 2*var(--s-16));display:grid;grid-template:minmax(0,1fr) auto/calc(270*var(--u)) minmax(0,1fr);gap:var(--s-24) var(--s-48);padding:var(--s-32) var(--s-40);animation:dwin var(--open) both}
.dw-result .left{grid-row:1/3;display:grid;align-content:center;justify-items:center;gap:var(--s-8);text-align:center}
.dw-result .left .dw-face{width:calc(190*var(--u));height:calc(190*var(--u));filter:drop-shadow(0 calc(8*var(--u)) calc(9*var(--u)) color-mix(in srgb,var(--deep) 40%,transparent))}
.dw-result .count{font:var(--f-giant)}.dw-result .what{font:var(--f-label);color:var(--dim)}
.dw-result .gauge{width:calc(230*var(--u));margin-top:var(--s-8);position:relative}
.dw-result .gauge .ends{position:relative;height:1.35em;font:var(--f-key);color:var(--dim)}
.dw-result .gauge .ends i{position:absolute;left:calc(var(--at)*1%);translate:-50%;font-style:normal;padding-top:var(--s-4)}
.dw-result .gauge .ends i:before{content:"";position:absolute;left:50%;bottom:100%;width:2px;height:calc(18*var(--u));translate:-50%;background:var(--ink)}
.dw-result .rule{font:var(--f-note);color:var(--dim)}.dw-result .rule span{display:block}
.dw-result .left .dw-badge{margin-top:var(--s-8)}
/* The glass of a slip reaches out by --inset, so its words begin on the same line as all the others. */
.dw-result .right{display:grid;align-content:start;gap:var(--s-24);margin:0 calc(-1*var(--inset));padding:0 var(--inset)}
.dw-result .head{display:grid;gap:var(--s-2)}.dw-result .day{font:var(--f-body);color:var(--dim)}
.dw-result .slip{display:flex;align-items:center;gap:var(--s-12);margin:calc(-1*var(--s-8)) calc(-1*var(--inset)) 0;padding:var(--s-12) var(--inset) calc(var(--s-12) + var(--sink))}
.dw-result .slip>div{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--s-2) var(--s-16)}.dw-result .slip p{font:var(--f-body)}.dw-result h1{text-wrap:balance}
.dw-result .facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(225*var(--t))),1fr));gap:0 var(--s-32)}
.dw-result .fact,.dw-result .moment,.dw-result .gifts>div{display:flex;align-items:center;gap:var(--s-12)}
.dw-result .fact{padding:var(--s-6) 0;border-bottom:1.5px solid color-mix(in srgb,var(--rim-b) 38%,transparent)}
.dw-result .fact span{flex:1;color:var(--dim)}.dw-result .fact b{font:var(--f-label);font-variant-numeric:tabular-nums}
.dw-result .dw-icon{width:calc(22*var(--t));height:calc(22*var(--t))}
/* The moments hang on one stem, a bead for each. */
.dw-result .moments,.dw-result .gifts{display:grid;gap:var(--s-8)}
.dw-result .moment{position:relative;align-items:baseline;font:var(--f-label)}
.dw-result .moment:before{content:"";flex:none;align-self:center;width:calc(22*var(--t));height:calc(14*var(--u));background:radial-gradient(circle closest-side,var(--b) 58%,var(--rim-b) 66% 94%,transparent)}
.dw-result .moment:not(:last-child):after{content:"";position:absolute;left:calc(11*var(--t) - 1.5px);top:calc(50% + 7*var(--u));height:calc(100% + var(--s-8) - 14*var(--u));width:3px;background:color-mix(in srgb,var(--rim-b) 55%,transparent)}
.dw-result .moment time{flex:none;width:2.8em;text-align:right;color:var(--dim);font-variant-numeric:tabular-nums}
.dw-result .gifts b{font:var(--f-label)}
.dw-result .dw-actions{grid-column:2;margin-top:0}
.dw-result .in{animation:dwin var(--pop) both;animation-delay:calc(var(--when)*1s)} /* own: --when is counted in the code */
.dw-result .all .in{animation-delay:0s;animation-duration:.01s} /* own: at once */
.dw-result .tide{position:absolute;inset:0;overflow:hidden;pointer-events:none}.dw-result .tide i{position:absolute;bottom:calc(-60*var(--u));width:calc(var(--s)*var(--u));height:calc(var(--s)*var(--u));border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff 0 9%,#fff0 16%),radial-gradient(circle,#fff0 58%,#ffffff9c 70%,#ffffff30);animation:rise var(--d) linear var(--w) both}
@keyframes rise{to{transform:translateY(-115vh) translateX(30px)}}
@media(max-height:520px){.dw-result{padding:var(--s-12)}.dw-result .sheet{width:min(780px,100%);max-height:calc(100dvh - 2*var(--s-12));grid-template-columns:calc(90px + 80px*var(--size)) minmax(0,1fr);gap:var(--s-20) var(--s-40);padding:var(--s-24) var(--s-32)}
.dw-result .left{gap:var(--s-4)}.dw-result .left .dw-face{width:calc(140*var(--u));height:calc(140*var(--u))}.dw-result .count{font:var(--f-sign)}.dw-result .gauge{width:140px}.dw-result h1{font:var(--f-head)}.dw-result .right{gap:var(--s-20)}.dw-result .dw-button:not(.action) .dw-icon{display:none}}
`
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
  addCss('dw-result-css', css)
  const face = createFace(50, 'huge'),
    n = numeral('0'),
    kept = s.best?.better && s.best.old != null,
    facts = [
      ['orders', 'Handed over', `${s.handed} of ${s.orders}`],
      ['hourglass', 'On time', String(s.onTime)],
      s.wrong ? ['swap', 'Something wrong inside', String(s.wrong)] : s.handed ? ['check', 'Packed right', 'All of them'] : null,
      s.lost ? ['gone', 'Went home without', String(s.lost)] : null,
      s.bumped ? ['alert', 'People you ran into', String(s.bumped)] : null,
      ['race', 'You covered', `${(s.metres / 1000).toFixed(1)} km`],
      s.bill ? ['shelf', 'Damage bill', `${s.bill}`] : null,
      s.spree != null && !s.relaxed ? ['spree', 'Earned for the spree', `+${s.spree} s`] : null,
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
  const lines = facts.map(([ic, words, end], i) =>
    at(make('div', 'fact', [{html: icon(ic)}, make('span', '', words), make('b', '', end)]), 0.95, i),
  )
  const moments = (s.moments || []).map((m, i) => at(make('div', 'moment', [make('time', '', m.clock), make('span', '', m.text)]), 1.35, i * 2))
  const gifts = notes.map((q, i) => at(make('div', '', [{html: icon(q.icon)}, make(q.big ? 'b' : 'span', '', q.words)]), 1.65, i))
  const buttons = choices.map((c, j) => button({tone: j ? 'plain' : 'action', big: !j, ...c}))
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
  const sheet = pane(
    [
      showMore(
        make('div', 'left', [
          face.el,
          make('div', 'count', n),
          make('div', 'what', 'Smile Score'),
          make('div', 'gauge', [gauge, !s.relaxed && make('div', 'ends', [mark(FAIL), mark(GREAT)])]),
          // the numbers have a consequence, so they say which
          !s.relaxed && make('p', 'rule', [make('span', '', `Under ${FAIL} is a write\u2011up.`), ' ', make('span', '', `Over ${GREAT} tears one up.`)]),
          kept && badge(`Your best ${s.name}`, 'good', 'star'),
        ]),
      ),
      showMore(
        make('div', 'right', [
          make('div', 'head', [make('div', 'day', `${s.name || 'Today'}${s.relaxed ? ', relaxed' : ''}`), make('h1', '', say(s))]),
          ...slips,
          group('facts', lines),
          group('moments', moments),
          group('gifts', gifts),
        ]),
      ),
      make('div', 'dw-actions', buttons),
    ],
    'sheet',
  )
  const screen = openScreen({cls: 'dw-result', inside: [tide, sheet], first: buttons[0], back: () => (buttons.at(-1).click(), true), hour})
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
