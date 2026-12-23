// After a day: the creature waits for the number with you, the number rolls up, and then the facts come one by one, good ones first.
import {openScreen, make, pane, pod, button, createFace, numeral, icon, badge, voice, addCss, calm, everyFrame} from './kit.mjs'
import {gift} from '../guests/gifts.mjs'

const css = `
.dw-result{display:grid;place-items:center;padding:16px;background:radial-gradient(circle at 34% 40%,color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--deep) 74%,transparent) 78%)}
.dw-result .sheet{width:min(calc(1010*var(--u)),100%);display:grid;grid-template-columns:calc(330*var(--u)) 1fr;gap:calc(10*var(--u)) calc(34*var(--u));padding:calc(28*var(--u)) calc(36*var(--u)) calc(26*var(--u));animation:dwin var(--open) both}
.dw-result .left{text-align:center;display:grid;align-content:start;justify-items:center;gap:calc(4*var(--u))}
.dw-result .left .dw-face{width:calc(230*var(--u));height:calc(230*var(--u));filter:drop-shadow(0 calc(8*var(--u)) calc(9*var(--u)) color-mix(in srgb,var(--deep) 40%,transparent))}
.dw-result .big{font-size:calc(78*var(--t));line-height:1}.dw-result .big+small{font-size:calc(15*var(--t))}
.dw-result .dw-actions{grid-column:2;margin-top:0}.dw-result h1{margin-bottom:calc(4*var(--u))}.dw-result .facts{display:grid;grid-template-columns:1fr 1fr;gap:0 calc(26*var(--u));margin:calc(14*var(--u)) 0 calc(10*var(--u))}
.dw-result .moments{display:grid;gap:calc(9*var(--u));margin-top:calc(12*var(--u))}.dw-result .moment{display:flex;align-items:center;gap:calc(14*var(--u));padding:calc(10*var(--u)) calc(20*var(--u)) calc(11*var(--u)) calc(15*var(--u));font:600 calc(17*var(--t))/1.25 Fredoka,system-ui;animation:dwin var(--pop) both;animation-delay:calc(var(--i)*380ms + 1.5s)}.dw-result .moment .dw-num{font-size:calc(17*var(--t));color:var(--dim);min-width:2.7em}.dw-result .moment:nth-child(2){margin-left:calc(22*var(--u))}.dw-result .moment:nth-child(3){margin-left:calc(8*var(--u))}
.dw-result .fact{display:flex;align-items:center;gap:calc(12*var(--u));padding:calc(7*var(--u)) calc(4*var(--u));border-bottom:1.5px solid color-mix(in srgb,var(--rim-b) 38%,transparent);animation:dwin var(--pop) both;animation-delay:calc(var(--i)*110ms + 2.7s)}
.dw-result .fact span{flex:1}.dw-result .fact b{font-size:calc(19*var(--t))}
.dw-result .notes{display:grid;gap:calc(7*var(--u))}.dw-result .notes>div{display:flex;gap:calc(10*var(--u));align-items:center;animation:dwin var(--pop) both;animation-delay:calc(var(--i)*110ms + 2.7s)}
.dw-result .slip{--a:#ffe9e2;--b:#ffc2b2;--c:#ff9480;--rim-b:#c23a2b;--ink:#470b05;--dim:#7a2115;--deep:#5e0f0a;padding:calc(10*var(--u)) calc(18*var(--u))}
.dw-result .tide{position:absolute;inset:0;overflow:hidden;pointer-events:none}.dw-result .tide i{position:absolute;bottom:-60px;width:calc(var(--s)*var(--u));height:calc(var(--s)*var(--u));border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff 0 9%,#fff0 16%),radial-gradient(circle,#fff0 58%,#ffffff9c 70%,#ffffff30);animation:rise var(--d) linear var(--w) infinite}
@keyframes rise{to{transform:translateY(-115vh) translateX(30px)}}
@media(max-height:520px){.dw-result .sheet{grid-template-columns:auto 1fr;padding:14px 20px}.dw-result{padding:6px}.dw-result .left .dw-face{width:96px;height:96px}.dw-result .fact{padding:3px 2px}.dw-result .big{font-size:44px}.dw-result h1{font-size:22px}.dw-result .facts{gap:0 18px;margin:4px 0}.dw-result .moments{gap:4px;margin-top:4px}.dw-result .moment{padding:4px 14px 5px;font-size:14px}.dw-result .sheet{grid-template-columns:150px 1fr;padding:12px 20px}.dw-result .notes{grid-template-columns:1fr 1fr;gap:2px 18px}.dw-result .notes b,.dw-result .fact b{font-size:15px}.dw-result .right{grid-row:1/3;grid-column:2;overflow-y:auto;max-height:calc(100dvh - 40px);scrollbar-width:thin}.dw-result .dw-actions{grid-column:1;flex-direction:column;align-items:stretch;gap:7px}.dw-result .dw-actions .dw-button{padding:8px 10px;font-size:14px}.dw-result .left .dw-badge{font-size:12px}}
`
const COUNT = 1.1 // seconds the number takes to roll up
const say = s =>
  s.letGo
    ? 'You have been let go. See you Monday.'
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
      s.earned && {html: `${icon(s.earned.kind === 'key' ? 'key' : 'gift')}<b>You earned ${s.earned.name || 'something'}</b>`},
      ...(s.gifts || []).map(g => ({html: `${icon('gift')}<span></span>`, words: `A present: ${gift(g)?.name || 'something nice'}`})),
      s.cleared && {html: `${icon('star')}<span>One write-up torn up. Well earned.</span>`},
    ].filter(Boolean)
  const moments = (s.moments || []).map((m, i) => {
    const e = pod([numeral(m.clock), make('span', '', m.text)], {shape: i % 2 ? 'bean' : 'drop', cls: 'moment', flat: true})
    e.style.setProperty('--i', i)
    return e
  })
  let i = 0
  const lines = facts.map(([ic, words, end]) => {
    const e = make('div', 'fact', [{html: icon(ic)}, make('span', '', words), make('b', '', end)])
    e.style.setProperty('--i', i++)
    return e
  })
  const extra = notes.map(q => {
    const e = make('div', '', {html: q.html})
    if (q.words) e.querySelector('span').textContent = q.words
    e.style.setProperty('--i', i++)
    return e
  })
  const slip =
    s.writeUp &&
    pane(
      [
        make('h3', '', s.writeUp.name || 'A write-up'),
        make('p', 'dw-dim', s.writeUp.why ? `${s.writeUp.why}. ` + (s.letGo ? '' : `${4 - s.writeUp.step} more and you are out.`) : ''),
      ],
      'slip',
    )
  const buttons = choices.map((c, j) => button({tone: j ? 'plain' : 'action', ...c}))
  const tide = make(
    'div',
    'tide',
    Array.from({length: 14}, (_, j) => {
      const b = make('i')
      b.style.cssText = `left:${(j * 37) % 100}%;--s:${14 + ((j * 23) % 46)};--d:${9 + ((j * 7) % 11)}s;--w:${-((j * 5) % 13)}s`
      return b
    }),
  )
  const sheet = pane(
    [
      make('div', 'left', [
        face.el,
        make('div', 'big', n),
        make('small', '', 'Smile Score'),
        kept && badge(`Your best ${s.name}`, 'good', 'star'),
      ]),
      make('div', 'right', [
        make('small', '', `${s.name || 'Today'}${s.relaxed ? ', relaxed' : ''}`),
        make('h1', '', say(s)),
        moments.length && make('div', 'moments', moments),
        make('div', 'facts', lines),
        make('div', 'notes', extra),
        slip,
      ]),
      make('div', 'dw-actions', buttons),
    ],
    'sheet',
  )
  const screen = openScreen({cls: 'dw-result', inside: [tide, sheet], first: buttons[0], back: () => (buttons.at(-1).click(), true), hour})
  let t = 0,
    shown = 0,
    said = false
  const stop = everyFrame(dt => {
    t += dt
    const k = calm() ? 1 : Math.min(1, Math.max(0, t - 0.35) / COUNT),
      v = Math.round(s.score * (1 - (1 - k) ** 3))
    if (v !== shown) {
      if (Math.floor(v / 8) !== Math.floor(shown / 8)) voice('coin', {at: v / 100})
      n.dw.set((shown = v))
      face.set(v)
    }
    if (k === 1 && !said) {
      said = true
      face.start(s.score >= 50 ? 'joy' : 'hurt')
      voice('stamp')
    }
    face.step(dt)
  })
  return {
    ...screen,
    close() {
      stop()
      screen.close()
    },
  }
}
