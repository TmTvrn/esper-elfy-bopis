// Picks what to say: the guest's own lines first, then anyone's, never the same one twice in a day while others are left.
import {ANYONE, OWN} from './lines.mjs'

export function createSayer(random = Math.random) {
  const used = new Set()
  return function say(who, moment, code = '') {
    const own = OWN[who]?.[moment] || [],
      any = ANYONE[moment] || []
    let pool = own.filter(l => !used.has(l))
    if (!pool.length || (random() < 0.25 && any.length)) pool = any.filter(l => !used.has(l))
    if (!pool.length) pool = own.length ? own : any
    const line = pool[Math.floor(random() * pool.length)] || ''
    used.add(line)
    return line.replaceAll('{code}', code)
  }
}
