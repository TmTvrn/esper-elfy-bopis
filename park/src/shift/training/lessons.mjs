// Monday morning teaches by doing: one sentence and one key, when it is needed, gone once done, and remembered.

// linger: a card can be read before its moment passing takes it away. rest and tries: a lesson not taken up is offered
// again only after a while, and not for ever.
const TUNE = {linger: 4, praise: 1, gap: 0.7, lost: 6, rest: 30, tries: 3}

// when(s): the moment has come. done(s, e): it has been done, asked for or not. The first that wants to speak does.
// stay: it keeps its place while this holds, when the moment itself is brief. soft: a tip that gives way to real work.
// s: {clocked, offers, orders, held, riding, turning, hand, picks, open, near, far, ready, staged, coming, waiting}
export const LESSONS = [
  {
    id: 'cuff',
    who: 'Ottaline',
    say: 'New face! Good.',
    text: 'Clock in at the machine to get your cuff.',
    action: 'use',
    when: s => !s.clocked,
    done: (s, e) => e?.kind === 'clockIn',
  },
  {
    id: 'order',
    who: 'Ottaline',
    say: 'First one is waiting.',
    text: 'Look at your cuff and take the order.',
    action: 'cuff',
    when: s => s.clocked && s.offers && !s.orders,
    done: (s, e) => e?.kind === 'taken',
  },
  {
    id: 'cart',
    who: 'Pim',
    say: 'You will want wheels.',
    text: 'Take a cart.',
    action: 'cart',
    when: s => s.orders && !s.held && !s.hand && !s.coming,
    done: s => s.held,
  },
  {
    id: 'kick',
    soft: true,
    who: 'Pim',
    say: 'Do not push it. Ride it.',
    text: 'On a straight, kick off and hold on.',
    action: 'run',
    when: s => s.held && !s.riding && s.near > 7,
    done: s => s.riding,
  },
  {
    id: 'drift',
    soft: true,
    stay: s => s.riding,
    who: 'Pim',
    say: 'Corner coming.',
    text: 'Hold drift into the bend, then let go.',
    action: 'drift',
    when: s => s.riding && s.turning,
    done: (s, e) => e?.kind === 'drift' && !e.on,
  },
  {
    id: 'bell',
    soft: true,
    stay: s => s.riding,
    who: 'Pim',
    say: 'They love a warning.',
    text: 'Ring the bell and most guests move.',
    action: 'bell',
    when: s => s.riding && s.bumped,
    done: (s, e) => e?.kind === 'bell',
  },
  {
    id: 'scan',
    who: 'Ottaline',
    say: 'Colors can fool you here.',
    text: 'Scan the pack before you drop it in.',
    action: 'scan',
    when: s => s.hand && s.picks > 0,
    done: (s, e) => e?.kind === 'scanned',
  },
  {
    id: 'take',
    who: 'Ottaline',
    say: 'This is the shelf.',
    text: 'Look at a pack and take it.',
    action: 'use',
    when: s => s.open && !s.hand && s.near < 2.6,
    done: s => s.hand,
  },
  {
    id: 'tote',
    who: 'Ottaline',
    say: 'One tote for each order.',
    text: 'Drop it in the lit tote.',
    action: 'use',
    when: s => s.hand,
    done: (s, e) => e?.kind === 'picked',
  },
  {
    id: 'ping',
    soft: true,
    who: 'Ottaline',
    say: 'Lost already? Everybody is.',
    text: 'Ping the shelf and it shows through the walls.',
    action: 'ping',
    when: s => s.open && s.far > TUNE.lost,
    done: (s, e) => e?.kind === 'ping',
  },
  {
    id: 'bench',
    who: 'Ottaline',
    say: 'All there. Nicely done.',
    text: 'Pack it at the crew bench.',
    action: 'use',
    when: s => s.ready,
    done: (s, e) => e?.kind === 'packed' || e?.kind === 'staged',
  },
  {
    id: 'car',
    who: 'Pim',
    say: 'A car is on its way!',
    text: 'Check your cuff for the bay.',
    action: 'cuff',
    when: s => s.coming,
    done: (s, e) => e?.kind === 'arrived',
  },
  {
    id: 'handoff',
    who: 'Ottaline',
    say: 'Big smile. Bigger bags.',
    text: 'Take the bags to the window.',
    action: 'use',
    when: s => s.waiting,
    done: (s, e) => e?.kind === 'handed' && e.by === 'you',
  },
]

/** learned: ids already known. keep(ids): save them. show(lesson|null, learnt): the card. */
export function createLessons({learned = [], keep = () => {}, show = () => {}} = {}) {
  const known = new Set(learned)
  let current = null,
    age = 0,
    closing = 0,
    gap = 0,
    clock = 0
  const offered = new Map() // id -> {times, at}

  const ready = l => {
    const o = offered.get(l.id)
    return !known.has(l.id) && (!o || (o.times < TUNE.tries && clock - o.at > TUNE.rest))
  }
  function put(lesson) {
    offered.set(current.id, {times: (offered.get(current.id)?.times || 0) + 1, at: clock})
    current = lesson
    gap = TUNE.gap
    show(null)
  }

  function learn(id) {
    if (known.has(id)) return
    known.add(id)
    keep([...known])
    if (current?.id !== id) return
    closing = TUNE.praise
    show(current, true)
  }
  function check(s, e) {
    for (const lesson of LESSONS) if (!known.has(lesson.id) && lesson.done(s, e)) learn(lesson.id)
  }
  return {
    get current() {
      return current
    },
    get finished() {
      return LESSONS.every(l => known.has(l.id))
    },
    knows: id => known.has(id),
    event: (s, e) => check(s, e),
    skip() {
      for (const l of LESSONS) known.add(l.id)
      keep([...known])
      current = null
      show(null)
    },
    update(s, dt) {
      clock += dt
      check(s)
      if (closing > 0) {
        closing -= dt
        if (closing > 0) return
        current = null
        gap = TUNE.gap
        return show(null)
      }
      if (current) {
        age += dt
        const work = current.soft && LESSONS.find(l => !l.soft && ready(l) && l.when(s))
        // Put away unfinished: its moment has passed, or there is real work to talk about.
        if (work || (age > TUNE.linger && !(current.stay || current.when)(s))) put(null)
        if (!work) return
        gap = 0
      }
      if ((gap -= dt) > 0) return
      current = LESSONS.find(l => ready(l) && l.when(s)) || null
      age = 0
      if (current) show(current)
    },
  }
}
