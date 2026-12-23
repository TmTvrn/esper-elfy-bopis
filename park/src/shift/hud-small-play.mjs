// The small play of a floor job on the handheld: strokes, a turning ring, a belt, a box to pack, three packs, or three crates.
import {BINS} from './sim/work-terms.mjs'

/** box: the card it sits in. Returns draw(shift), called every frame; it writes to the page only when words change. */
export function createSmallPlay({box, touch}) {
  const E = document.createElement('div')
  E.className = 'toy'
  box.append(E)
  let shown = ''
  const write = html => {
    if (shown !== html) {
      shown = html
      E.innerHTML = html
    }
  }
  const how = touch
    ? {
        strokes: 'Swipe left and right',
        ring: 'Tap in the bright part',
        nudge: 'Tap each crooked pack',
        pack: 'Tap to pack',
        sort: 'Tap the crate',
      }
    : {
        strokes: 'A and D, or swing the mouse',
        ring: 'E in the bright part',
        nudge: '1, 2, 3 push each pack straight',
        pack: 'Tap E',
        sort: '1, 2 or 3 for the crate',
      }
  return function draw(s) {
    const q = s.toy
    E.hidden = !q
    if (!q) {
      shown = ''
      return
    }
    if (q.kind === 'strokes') {
      write(`<div class="rub"><b></b></div><span>${how.strokes}</span>`)
      const r = E.firstChild
      r.style.setProperty('--p', (100 * q.got) / q.need + '%')
      r.style.setProperty('--x', q.way > 0 ? '174px' : '8px')
    } else if (q.kind === 'ring') {
      write(`<button data-do="scan" class="dial" style="border:0"><i></i></button><span></span>`)
      E.querySelector('i').style.transform = `rotate(${s.dial * 360}deg)`
      E.lastChild.textContent = `${how.ring} · ${Math.floor(q.got + 0.02)} of ${q.need}`
    } else if (q.kind === 'belt') {
      write(`<button data-do="scan" class="belt"><u></u><i></i><i></i><i></i></button><span></span>`)
      E.querySelectorAll('i').forEach((e, i) => {
        e.style.left = (s.dial + i - 1) * 50 + 14 + '%'
      })
      E.lastChild.textContent = `${touch ? 'Tap' : 'E'} in the light · guest ${Math.min(4, 1 + Math.floor(q.got / 5))}/4 · ${q.got % 5}/5`
    } else if (q.kind === 'pack')
      write(
        `<button data-do="scan">${how.pack}</button>` +
          Array.from(
            {length: q.need},
            (_, i) =>
              `<b class="step${i < q.got ? ' ok' : ''}">${i === q.need - 1 ? 'Label' : i === q.need - 2 ? 'Tape' : 'Item ' + (i + 1)}</b>`,
          ).join(''),
      )
    else if (q.kind === 'nudge')
      write(
        q.set.map((ok, i) => `<button data-pick="${i}" class="${ok ? 'ok' : 'off'}">${i + 1}</button>`).join('') +
          `<span>${how.nudge}</span>`,
      )
    else
      write(
        `<strong style="font-size:22px">${BINS[q.right]}</strong>` +
          BINS.map((b, i) => `<button data-pick="${i}">${i + 1} ${b.split(' ')[0]}</button>`).join(''),
      )
  }
}
