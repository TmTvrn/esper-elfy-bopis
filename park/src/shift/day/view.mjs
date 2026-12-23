// The picture of a day that the device, the sounds and the people read. Plain values, made fresh when asked, never kept.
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
 * @property {'open'|'got'|'out'|'swapped'|'dropped'} state
 *
 * @typedef {object} DayView
 * @property {string} clock           '9:40'
 * @property {{id:string,name:string,at:number}} phase   at: 0..1 through the phase
 * @property {number} sun             0..1 through the whole day
 * @property {{day:number,name:string,relaxed:boolean}} week
 * @property {OrderView[]} orders     on the cart, staged or at a car; most urgent first
 * @property {OrderView[]} offers     waiting to be taken
 * @property {{held:boolean,l:string,x:number,z:number,place:string,fill:number,weight:number,damage:{front:number,left:number,right:number,wheel:number}}} cart
 * @property {{ready:number,until:number,line:LineView|null}} ping   ready 0..1
 * @property {{vehicle:string,on:boolean,speed:number,top:number,charge:number,tier:0|1|2|3,boost:number,line:boolean,drift:number}} drive   on: riding, not pushing or walking
 * @property {number} smile           0..100
 * @property {number} writeUps        0..3
 * @property {number} sorries         "five more minutes" left today
 * @property {{id:string,name:string,role:string,here:boolean,doing:string}[]} crew
 * @property {{from:string,text:string,t:number,reply?:{id:string,label:string}[]}[]} messages   newest first
 * @property {number} spree           seconds earned so far
 * @property {{verb:string,text:string}|null} prompt   what E does here
 */

/** @param {import('./day.mjs').Day} day @returns {DayView} */
export function viewOf(day) {
  const blank = {front: 0, left: 0, right: 0, wheel: 0},
    c = day.cart
  return {
    clock: day.clock(),
    phase: {id: 'morning', name: day.phase, at: 0},
    sun: Math.min(1, Math.max(0, day.t / day.options.length)),
    week: {day: 1, name: 'Monday', relaxed: false},
    orders: [],
    offers: [],
    cart: {held: c.held, l: c.l, x: c.x, z: c.z, place: '', fill: 0, weight: 0, damage: blank},
    ping: {ready: 1, until: 0, line: null},
    drive: driveOf(day),
    smile: 70,
    writeUps: 0,
    sorries: 3,
    crew: [],
    messages: [],
    spree: 0,
    prompt: null,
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
