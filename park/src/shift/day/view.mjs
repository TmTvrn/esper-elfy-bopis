// The picture of a day that the device, the sounds and the people read. Plain values, made fresh when asked, never kept.
import {PLAN} from './day-plan.mjs'
import {liters, sizeOf} from './day-orders.mjs'

/**
 * @typedef {object} OrderView
 * @property {number} no
 * @property {string} guest
 * @property {string} code            three letters, compared at the window
 * @property {'offered'|'carted'|'packed'|'staged'|'walking'|'done'|'lost'} state
 * @property {number} tote            0..3, or -1
 * @property {boolean} flash
 * @property {string} promised        '10:15'
 * @property {number} left            seconds of play until the promise; negative when late
 * @property {number|null} melt       0..1 for an order with frozen things on the cart, else null
 * @property {number} pay             seconds of spree it is worth
 * @property {number|null} open          for an offer: seconds until a colleague takes it, else null
 * @property {boolean} theirs         picked by the others; only the bag concerns you
 * @property {string[]} temps         the shelves its bags are on or will go to, for example ['ambient', 'frozen']
 * @property {LineView[]} lines
 * @property {{bay:string, since:number, left:number, who:'runner'|'you'|null, mood:0|1|2|3}|null} car   mood 0 is happy, 3 is leaving
 * @property {number|null} near       seconds until the guest pulls in, once they said they are on the way
 *
 * @typedef {object} LineView
 * @property {string} key
 * @property {string} name
 * @property {number} qty
 * @property {number} got
 * @property {string} land            land id, a key of LANDS
 * @property {string} landName
 * @property {string} level           '0','1','2','B','G'
 * @property {string} shelf           what is written on the shelf: 'B 3'
 * @property {'S'|'M'|'L'} size
 * @property {'ambient'|'chilled'|'frozen'} temp
 * @property {number} believed        how many the computer thinks are there
 * @property {boolean} now            the line the player has chosen, or the first open one
 * @property {'open'|'got'|'dented'|'out'|'swapped'|'dropped'} state   dented: in the tote, but act('drop') swaps it for a fresh one
 * @property {boolean} reserve       it comes from stock control; shelf is the bin
 *
 * @typedef {object} DayView
 * @property {string} clock           '9:40'
 * @property {{id:string,name:string,at:number}} phase   at: 0..1 through the phase
 * @property {number} sun             0..1 through the whole day
 * @property {{day:number,name:string,relaxed:boolean}} week
 * @property {OrderView[]} orders     on the cart, staged or at a car; most urgent first
 * @property {OrderView[]} offers     waiting to be taken
 * @property {{held:boolean,l:string,x:number,z:number,place:string,fill:number,weight:number,damage:{front:number,left:number,right:number,wheel:number},lit:number,room:number[],loose:number}} cart   lit: the tote E puts things in; room: how full each tote is, 0..1; loose: boxes on top
 * @property {{kind:'pack'|'bags',key?:string,name?:string,size?:string,scanned?:boolean,right?:boolean|null,codes?:string[]}|null} hand   right is null until it is scanned
 * @property {{title:string,options:{id:any,label:string}[]}|null} choice   answered with act('choose', i)
 * @property {{ready:number,until:number,line:LineView|null}} ping   ready 0..1
 * @property {{vehicle:string,on:boolean,speed:number,top:number,charge:number,tier:0|1|2|3,boost:number,line:boolean,drift:number}} drive   on: riding, not pushing or walking
 * @property {number} smile           0..100
 * @property {number} writeUps        0..3
 * @property {number} sorries         "five more minutes" left today
 * @property {{id:string,name:string,role:string,here:boolean,doing:string}[]} crew
 * @property {{from:string,name:string,text:string,t:number,id?:number,reply?:{id:string,label:string}[]}[]} messages   newest first
 * @property {number} spree           seconds earned so far
 * @property {{verb:string,text:string}|null} prompt   what E does here
 */

const STATE = {offered: 'offered', carted: 'carted', packed: 'packed', staged: 'staged', walking: 'walking', done: 'done', missed: 'lost'},
  WORKDAY = [7.5, 18]

function lineView(day, line, now, bag) {
  const a = day.by.get(line.key),
    {land, landName, level, shelf} = day.placeOfLine(line)
  return {
    key: line.key,
    name: a.name,
    qty: line.qty,
    got: line.got,
    land,
    landName,
    level,
    shelf,
    size: sizeOf(a),
    temp: a.temp,
    believed: line.from === 'reserve' ? day.ledger.of(line.key).reserve : day.believed.get(line.key),
    now: line === now,
    state: line.got && bag?.some(b => b.key === line.key && b.dented) ? 'dented' : line.state,
    reserve: line.from === 'reserve',
  }
}

function carView(day, o) {
  const c = o.car
  if (!c || c.state !== 'in') return null
  const waited = day.waited(c)
  return {
    bay: c.bay.tag,
    since: waited,
    left: Math.max(0, PLAN.car.gone - waited),
    who: c.who || (day.inHand(o) ? 'you' : null),
    mood: c.mood,
  }
}

function orderView(day, o, now) {
  const near = !o.bay && o.said ? Math.max(0, o.comes - day.t) : null,
    cold = o.tote >= 0 && o.temp !== 'ambient' && o.bag.some(b => day.by.get(b.key).temp !== 'ambient')
  return {
    no: o.no,
    guest: o.guest,
    code: o.code,
    state: STATE[o.state],
    tote: o.tote,
    flash: o.flash,
    theirs: o.theirs,
    promised: day.clock(o.due),
    left: o.due - day.t,
    open: o.state === 'offered' ? o.until - day.t : null,
    melt: cold ? o.melt : null,
    pay: day.pay(o),
    temps: o.parts.length ? o.parts.map(p => p.temp) : [...new Set(o.lines.map(l => day.by.get(l.key).temp))],
    lines: o.lines.map(l => lineView(day, l, now, o.bag)),
    car: carView(day, o),
    near,
  }
}

/** Cars first, longest waiting first; then those on their way; then by promise. */
const urgency = o => (o.car ? o.car.left - 1000 : o.near != null ? o.near - 500 : o.left)

function handView(day) {
  const h = day.hand
  if (!h) return null
  if (h.type === 'order') return {kind: 'bags', codes: [h.order, ...h.more].map(o => o.code)}
  const a = day.by.get(h.key)
  return {kind: 'pack', key: h.key, name: a.name, size: sizeOf(a), scanned: h.scanned, right: h.scanned ? h.right : null}
}

function cartView(day) {
  const c = day.cart,
    room = c.totes.map(o =>
      o ? Math.min(1, o.bag.reduce((n, b) => n + (b.loose || b.tube ? 0 : liters(day.by.get(b.key))), 0) / PLAN.tote) : 0,
    ),
    {loose} = day,
    zone = day.world.roomAt(c.l, c.x, c.z)
  return {
    held: c.held,
    l: c.l,
    x: c.x,
    z: c.z,
    place: day.world.rooms[zone]?.name || '',
    fill: Math.min(1, (room[0] + room[1] + room[2] + room[3]) / 4 + (0.25 * loose) / PLAN.loose),
    weight: day.load,
    damage: {...day.damage},
    lit: day.lit,
    room,
    loose,
  }
}

/** @param {import('./day.mjs').Day} day @returns {DayView} */
export function viewOf(day) {
  const {me, t} = day,
    line = day.now(),
    now = line?.line,
    pinged = day.pinged && t < day.pinged.until ? day.pinged : null,
    show = day.orders.filter(o => o.state !== 'done' && o.state !== 'missed' && (!o.theirs || o.said)),
    here = day.here(),
    p = day.phaseNow
  return {
    clock: day.clock(),
    phase: {id: day.phaseId, name: p.name, at: p.secs ? Math.min(1, (t - day.phaseFrom) / p.secs) : 0},
    sun: Math.min(1, (day.hour - WORKDAY[0]) / (WORKDAY[1] - WORKDAY[0])),
    week: {day: day.weekday + 1, name: day.plan.name, relaxed: day.relaxed},
    orders: show.map(o => orderView(day, o, now)).sort((a, b) => urgency(a) - urgency(b)),
    offers: day.offers.map(o => orderView(day, o, null)),
    cart: cartView(day),
    hand: handView(day),
    choice: day.choice && {title: day.choice.title, options: day.choice.options.map(({id, label}) => ({id, label}))},
    ping: {
      ready: t >= day.pingAt ? 1 : Math.max(0, (t - day.pingFrom) / (day.pingAt - day.pingFrom)),
      until: pinged ? pinged.until : 0,
      line: pinged ? lineView(day, pinged.line, now, pinged.order.bag) : null,
    },
    drive: driveOf(day),
    smile: day.smile,
    writeUps: day.week.writeUps,
    sorries: day.sorries,
    crew: day.crew.map(({id, name, role, here, doing}) => ({id, name, role, here, doing})),
    messages: day.messages.map(m => ({
      from: m.from,
      name: day.person(m.from)?.name || m.from,
      text: m.text,
      t: m.t,
      ...(m.reply && {id: m.id, reply: m.reply.map(({id, label}) => ({id, label}))}),
    })),
    spree: day.week.spree + day.spree,
    prompt: here && {verb: here.verb, text: here.text},
  }
}
const driveOf = ({me: {ride: r}}) => ({
  vehicle: r.vehicle,
  on: r.on,
  speed: Math.abs(r.speed),
  top: r.top,
  charge: r.charge,
  tier: r.tier,
  boost: r.boost,
  line: r.onLine,
  drift: r.drift,
})
