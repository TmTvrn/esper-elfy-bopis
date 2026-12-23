// Everything that can happen in a day, by name. day.tell(kind, data) sends one; each part hears it in event(e, day).
// The comment beside a kind is its data. Every event also has t, the second of the day it happened.
export const KINDS = {
  // the day
  phase: 'phase', // {id, name} a new phase of the day begins
  clockIn: 'clockIn', // {}
  dayOver: 'dayOver', // {summary}
  // orders
  offer: 'offer', // {order} an order is waiting to be taken
  flash: 'flash', // {order} the same, in a hurry
  taken: 'taken', // {order, tote}
  picked: 'picked', // {order, line, key, right, scanned}
  scanned: 'scanned', // {key, right}
  empty: 'empty', // {line} the shelf has none although the computer says so
  soft: 'soft', // {order, melt} frozen things begin to warm, drip, and are lost: melt 0.4, 0.75, 1
  packed: 'packed', // {order}
  staged: 'staged', // {order, temp}
  // guests and cars
  nearby: 'nearby', // {order, seconds}
  arrived: 'arrived', // {order, bay}
  runner: 'runner', // {who, order, state: 'out'|'back'|'called'}
  sorry: 'sorry', // {order, left} "five more minutes" was sent
  handed: 'handed', // {order, by, onTime, mood: 0..3, wrong: [lines], tip}
  lost: 'lost', // {order, why: 'left'|'late'|'refused'}
  gift: 'gift', // {from, id, name}
  // moving
  vehicle: 'vehicle', // {id, was}
  drift: 'drift', // {on, side}
  line: 'line', // {on, id} a wheel is on a line, or has left it
  boost: 'boost', // {power: 0..1}
  tier: 'tier', // {tier: 1..3} the charge reached the next step
  bell: 'bell', // {}
  // trouble
  hit: 'hit', // {contact, force: 'brush'|'knock'|'crash'}
  dropped: 'dropped', // {line} something fell off the cart
  damage: 'damage', // {part: 'front'|'left'|'right'|'wheel', level: 0..1}
  incident: 'incident', // {id, who, bill} the ambulance is on its way and a form is waiting
  // people and scores
  smile: 'smile', // {score, by, why}
  crew: 'crew', // {who, mood, why}
  writeUp: 'writeUp', // {step: 1..4, why}
  message: 'message', // {from, text, reply?: [{id, label}]}
  // ways
  door: 'door', // {id, open}
  tube: 'tube', // {line, state: 'sent'|'there'}
  ping: 'ping', // {line, until}
  // shopping spree
  spree: 'spree', // {state: 'ready'|'go'|'horn'|'over', left}
  grab: 'grab', // {key, value}
  say: 'say', // {text, tone} words with nothing else to them
  play: 'play', // {cue, value?} something on a break made a noise
}
