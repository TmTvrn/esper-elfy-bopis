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
  picked: 'picked', // {order, line, key, right, scanned, tote, loose} right is the truth: do not show or sound it, the guest's face will. line is null if nobody asked for it
  scanned: 'scanned', // {key, right, tote}
  empty: 'empty', // {order, line} the shelf has none although the computer says so
  soft: 'soft', // {order, melt} frozen things begin to warm, drip, and are lost: melt 0.4, 0.75, 1
  packed: 'packed', // {order}
  staged: 'staged', // {order, temp}
  passed: 'passed', // {order, who} an offer nobody answered: who took it, or null
  hand: 'hand', // {key} a pack is in the hand now
  putBack: 'putBack', // {key}
  packing: 'packing', // {order} three presses of E: fold, tape, label
  // guests and cars
  nearby: 'nearby', // {order, seconds}
  arrived: 'arrived', // {order, bay}
  waiting: 'waiting', // {order, mood: 1..3} a guest in a bay loses patience: tapping, cross, engine running
  bag: 'bag', // {order} a bag is in your hands
  refuse: 'refuse', // {order, shown} the guest reads the wrong code on the bag and hands it back
  swapped: 'swapped', // {order, with} the guest did not notice, and drives off with somebody else's things
  runner: 'runner', // {who, order, state: 'out'|'back'|'called'}
  sorry: 'sorry', // {order, left} "five more minutes" was sent
  handed: 'handed', // {order, by, onTime, mood: 0..3, wrong: [{key, name, why: 'wrong'|'short'|'extra'|'melted', got?}], dented: [{key, name, refused}], tip} by: 'you' or who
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
  hit: 'hit', // {contact, force: 'brush'|'knock'|'crash', power, bill, falls: [ids that come down], rattles}
  dented: 'dented', // {key, line, order} a hard hit or a fall squared a corner of something on the cart
  dropped: 'dropped', // {key, line, l, x, z} something fell off the cart
  damage: 'damage', // {part: 'front'|'left'|'right'|'wheel', level: 0..1}
  incident: 'incident', // {id, who: crew id or null, name, x, z, bill} the ambulance is on its way and a form is waiting
  // people and scores
  smile: 'smile', // {score, by, why}
  crew: 'crew', // {who, mood, why}
  writeUp: 'writeUp', // {step: 1..4, why}
  message: 'message', // {from, name, text, t, id?, reply?: [{id, label}]} from: a crew id, or a guest's name
  // ways
  door: 'door', // {id, open}
  tube: 'tube', // {line, order, state: 'sent'|'there'}
  ping: 'ping', // {line, until}
  // shopping spree
  spree: 'spree', // {state: 'ready'|'go'|'horn'|'over', left}
  grab: 'grab', // {key, value}
  say: 'say', // {text, tone} words with nothing else to them
  play: 'play', // {cue, value?} something on a break made a noise
}
