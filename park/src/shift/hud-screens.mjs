// The full cards of a shift, as HTML: the start, the pause and the summary. Buttons name an action in data-do.
/** Seconds as minutes and seconds, rounded up. */
export const mmss = t => {
  const s = Math.max(0, Math.ceil(t))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** ready: whether the park is built and a way can be chosen. best: this device's personal bests. */
export function introScreen({touch, ready, best = {}}) {
  const k = touch
    ? [['Left stick', 'walk'], ['Drag', 'look'], ['Gold button', 'do the job'], ['Cart', 'take or leave it']]
    : [
        ['W A S D', 'walk'],
        ['Mouse', 'look'],
        ['E', 'do the job'],
        ['1 – 4', 'choose'],
        ['Shift', 'run'],
        ['C', 'take or leave the cart'],
        ['Tab', 'map and jobs'],
        ['Esc', 'pause'],
      ]
  const way = (id, name, text, b) =>
    `<button data-do="start:${id}"${id === 'shift' ? ' class="first"' : ''}${ready ? '' : ' disabled'}><b>${name}</b><span>${text}</span><em>${b}</em></button>`
  return `<span class="cap">Wonder Wheel crew</span><h1>Work a shift</h1><p>Guests order ahead. You pick, pack, stage and hand over. The line on the floor always leads to the next job.</p><div class="ways">${way('day', 'A day at work', 'Pick, ride, crash and keep the guests happy', 'New')}${way('shift', 'Shift', 'One working day in twelve minutes, lights on to lights off', best.shift != null ? 'Best ' + best.shift : '12 min')}${way('practice', 'Practice', 'One order, no clock, every step explained', best.practice != null ? 'Best ' + mmss(best.practice) : 'No clock')}${way('4471', 'Order 4471', 'Beat a guest to the last ◆ Flashfold', best['4471'] != null ? 'Best ' + best['4471'].toFixed(1) + ' s' : 'Race')}</div><div class="keys">${k.map(([a, b]) => `<kbd>${a}</kbd><span>${b}</span>`).join('')}</div><div class="go"><button data-do="leave">Back to the tour</button>${ready ? '' : '<span>Setting up…</span>'}</div>`
}
export const pauseScreen =
  '<span class="cap">Shift</span><h1>Paused</h1><div class="go"><button class="first" data-do="begin">Carry on</button><button data-do="restart">Start again</button><button data-do="choose">Other ways to play</button><button data-do="leave">Back to the tour</button></div>'

/** s: a finished shift's summary; old and better: how it did against the best before it. */
export function summaryScreen(s, {old, better} = {}) {
  const again = (t = 'Again') =>
      `<div class="go"><button class="first" data-do="restart">${t}</button><button data-do="choose">Other ways to play</button><button data-do="leave">Back to the tour</button></div>`,
    rows = r => `<table>${r.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`
  if (s.mode === '4471') {
    const pb =
      better && s.onTime
        ? old != null
          ? `Your best yet, ${(old - s.seconds).toFixed(1)} s quicker. `
          : 'Your first time on the board. '
        : old != null
          ? `Your best is ${old.toFixed(1)} s. `
          : ''
    return `<span class="cap">Order 4471</span><h1>${s.reserve ? 'The guest got there first. The order still made it' : 'You beat the guest to it'}</h1><p><span class="score">${s.seconds.toFixed(1)} s</span>${pb}</p>${rows(
      [
        ['Last ◆ on the shelf', s.reserve ? 'Guest took it' : 'Yours'],
        ['Shelf to bay clock', `${s.pickup.toFixed(1)} s of 30`],
        ['Wrong scans', s.slips],
      ],
    )}<p class="advice">${s.reserve ? 'Run to the stand in a straight line. The ◆ is on the right.' : s.slips ? 'Check the shape before you scan. ◆ is on the right, ● on the left.' : 'Turn for the drive up while you scan. The line is already there.'}</p>${again()}`
  }
  if (s.mode === 'practice')
    return `<span class="cap">Practice</span><h1>That is the whole job</h1><p>You picked, packed, staged and handed over an order in ${mmss(s.seconds)}${s.slips ? `, with ${s.slips} thing${s.slips > 1 ? 's' : ''} to look at twice` : ', without a slip'}.</p><p class="advice">On a shift you carry up to four orders at once. Each has its own tote, and the numbers match your keys.</p><div class="go"><button class="first" data-do="start:shift">Work a shift</button><button data-do="restart">Practice again</button><button data-do="leave">Back to the tour</button></div>`
  const tip = s.missed
    ? 'Open the job list with Tab when two guests wait. The one who came first goes first.'
    : s.rightItems < 92
      ? 'If a shelf is empty, reserve usually has one. It beats a refund.'
      : s.onTime < 90
        ? 'Leave the cart by the staging shelves when a guest pulls in. Your hands are quicker.'
        : s.clean < 85
          ? 'Small spills sit near the line. Mop as you pass and the floor stays dry.'
          : s.refills < 1
            ? 'A refill between orders saves you a trip to reserve later.'
            : 'Load four orders before you set off. The line finds the shortest round.'
  const said = s.handed
    ? `${s.handed} guest${s.handed > 1 ? 's' : ''} went home with the right thing in their hands${s.helped ? `, and ${s.helped} more found their way because of you` : ''}.`
    : 'It was a hard one. The park is still glad you came.'
  return `<span class="cap">The lights are down</span><h1>${s.score >= 90 ? 'A shift to remember' : s.score >= 75 ? 'A strong shift' : s.score >= 55 ? 'A good day’s work' : 'The park got through it'}</h1><p><span class="score">${s.score}</span>${better && old != null ? `Your best yet, up from ${old}. ` : old != null ? `Your best is ${old}. ` : ''}${said}</p>${rows(
    [
      ['Orders handed over', `${s.handed} of ${s.orders}`],
      ['On time', s.onTime + '%'],
      ['Right items', s.rightItems + '%'],
      ['Clean floor', s.clean + '%'],
      ['Jobs on the floor', s.chores + s.refills + s.returns + s.power + s.helped],
      ['Distance walked', (s.metres / 1000).toFixed(1) + ' km'],
    ],
  )}<p class="advice">${tip}</p>${again('Work another shift').replace('<button data-do="leave">', '<button data-do="show">Watch the fireworks</button><button data-do="leave">')}`
}
