// Which sounds an event of the day makes, and what music the day calls for. Plain: no page, no audio.

// kinds that are one sound each, whatever their data
const PLAIN = {
  hand: 'grab',
  putBack: 'back',
  clockIn: 'confirm',
  offer: 'message',
  flash: 'flash',
  taken: 'take',
  empty: 'empty',
  packed: 'tote',
  staged: 'confirm',
  nearby: 'nearby',
  arrived: 'arrived',
  sorry: 'confirm',
  lost: 'lost',
  bell: 'bell',
  refuse: 'deny',
}
// the phases the loudspeaker calls out, and what it says
const CALLS = {break: 'Break time, everybody', rush: 'All hands, here comes the rush', closing: 'The park is closing soon'}
// what something on a break asks for, in our sounds
const PLAYED = {
  coin: 'coin',
  drop: 'bounce',
  peg: 'tick',
  wall: 'bounce',
  star: 'tier',
  cup: 'coin',
  wind: 'tick',
  strain: 'creak',
  go: 'count',
  sproing: 'balloon',
  light: 'count',
  gate: 'grab',
  lap: 'confirm',
  grind: 'rattle',
  buzz: 'runningOut',
  best: 'best',
  finish: 'finish',
  stop: 'stop',
  barrel: 'barrel',
  mud: 'mud',
}

/** [[name, options], ...] for one event. `me` is where the player is; addressOf(key) finds a shelf. */
export function cuesFor(e, {me = null, addressOf = () => null} = {}) {
  if (PLAIN[e.kind]) return [[PLAIN[e.kind], {}]]
  switch (e.kind) {
    case 'phase':
      return CALLS[e.id] ? [['speak', {who: 'tannoy', text: CALLS[e.id], speaker: true}]] : [['phase', {}]]
    case 'message':
      // the chime, and then whoever wrote it, murmuring
      return [['message', {}], ['speak', {who: String(e.from || 'crew'), text: e.text || '', delay: 0.5}]]
    case 'bag':
      return [['land', {size: 'S'}]]
    case 'waiting':
      return e.mood >= 3 ? [['runningOut', {}]] : []
    case 'say':
      return e.tone === 'warn' ? [['runningOut', {}]] : []
    case 'play': {
      const name = PLAYED[e.cue],
        step = typeof e.value === 'number' ? e.value : 0
      return name
        ? [
            [
              name,
              {
                at: Math.min(1, step / 8),
                tier: Math.min(3, step),
                go: e.cue === 'go',
                force: typeof e.value === 'number' ? e.value : undefined,
              },
            ],
          ]
        : []
    }
    case 'picked':
      return [['grab', {at: Math.min(1, (e.line?.got || 1) / 4)}]]
    case 'scanned':
      return [[e.right ? 'right' : 'wrong', {delay: 0.05}]]
    case 'soft':
      return [[e.melt >= 0.75 ? 'runningOut' : 'bounce', {}]]
    case 'runner':
      return e.state === 'called' ? [['confirm', {}]] : e.state === 'back' ? [['coin', {at: 0.5}]] : []
    case 'vehicle':
      return [['toggle', {on: e.id !== 'foot'}]]
    case 'tier':
      return [['tier', {tier: e.tier}]]
    case 'boost':
      return e.power > 0.05 ? [['boost', {power: e.power}]] : []
    case 'hit':
      return hitCues(e)
    case 'dropped':
      return [['land', {size: e.line?.size || 'M'}]]
    case 'damage':
      return e.level > 0.6 ? [['sign', {}]] : []
    case 'writeUp':
      return [['writeUp', {delay: 0.2}]]
    case 'door':
      return [['door', {open: e.open}]]
    case 'tube':
      return [['tube', {state: e.state}]]
    case 'ping': {
      // the answer comes back later the farther off the shelf is
      const spot = e.line && addressOf(e.line.key),
        at = spot?.at || spot?.spot || spot,
        distance = me && at?.x != null ? Math.hypot(at.x - me.x, at.z - me.z) + (String(at.l) === String(me.l) ? 0 : 25) : 25
      return [['ping', {}], ['pong', {distance, delay: 0.3 + Math.min(1.3, distance / 50)}]]
    }
    case 'spree':
      return e.state === 'horn' ? [['horn', {}]] : e.state === 'go' ? [['count', {go: true}]] : []
    case 'grab':
      return [['grab', {at: Math.min(1, (e.value || 0) / 20)}]]
    default:
      return []
  }
}

function hitCues({contact = {}, force}) {
  const {what, speed = 0} = contact,
    hard = force === 'crash',
    soft = force === 'brush',
    strength = Math.min(1, speed / 9),
    body = soft ? ['brush', {}] : [hard ? 'crunch' : 'thud', {force: strength}]
  if (speed < 0.8) return []
  if (what === 'person') {
    const who = contact.at?.name || contact.at?.id || `${Math.round(contact.x)}.${Math.round(contact.z)}`
    return [body, ['oof', {who: String(who), delay: 0.04}]]
  }
  if (what === 'shelf' || what === 'display') return hard ? [body, ['rattle', {speed}]] : [['rattle', {speed}]]
  return [body]
}

/** Promises about to break: once at 30 s for each order. `seen` remembers. */
export function warnings(view, seen) {
  let due = false
  for (const o of view.orders || []) {
    if (o.state === 'done' || o.state === 'lost' || o.left > 30 || o.left <= 0 || seen.has(o.no)) continue
    seen.add(o.no)
    due = true
  }
  return due ? ['runningOut'] : []
}

// words in a phase's id or name, and the music for it
const PHASES = [
  [/clock/, 'clockin'],
  [/office/, 'office'],
  [/spree/, 'spree'],
  [/break/, 'break'],
  [/rush/, 'rush'],
  [/clos|evening/, 'closing'],
  [/midday|noon/, 'midday'],
  [/morning|opening/, 'morning'],
]

/** [mood, {tension, lift}] for the day as it stands. */
export function musicFor(view, {spree = null, over = false} = {}) {
  if (spree?.state === 'go' || spree?.state === 'horn') return ['spree', {lift: (view.spreeLeft ?? spree.left) <= 10}]
  if (spree) return ['clockin', {}]
  if (over) return ['office', {}]
  const id = `${view.phase?.id}`.toLowerCase(),
    name = `${view.phase?.name}`.toLowerCase(),
    mood = (PHASES.find(([re]) => re.test(id)) || PHASES.find(([re]) => re.test(name)) || [null, 'morning'])[1],
    close = (view.orders || []).filter(o => o.state !== 'done' && o.state !== 'lost' && o.left < 60).length
  // in thirds, so the band does not change its mind every second
  return [mood, {tension: Math.min(3, close) / 3}]
}
