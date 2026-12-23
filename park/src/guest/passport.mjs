// The park passport: a stamp for each land, the friends greeted, the prizes found and the buttons pressed. No score, only a reason to walk.
//   park.passport.add(kind,key)  kind 'stamp' (land key), 'friend' (figure slug), 'prize' (number) or 'button' (a repair in props/mended-places.mjs). True when new.
//   park.passport.has(kind,key), .count(kind), .open()
// The page keeps it (passport/passport-store.mjs) and draws it (passport/passport-book.mjs).
import {createPassportStore} from './passport/passport-store.mjs'
import {createPassportBook} from './passport/passport-book.mjs'

export function passport({lands, friends = [], prizes = [], buttons = [], painter, dialog, show, finale, faces, openMap}) {
  const all = {
    stamp: Object.keys(lands),
    friend: friends.map(f => f.slug),
    prize: prizes.map((_, i) => String(i)),
    button: buttons.map(q => q.key),
  }
  const store = createPassportStore(all)
  // the two buttons behind the crew doors are extra: guests need the twelve on their own side
  const ours = buttons.filter(q => !q.crew),
    sewn = () => ours.filter(q => store.has('button', q.key)).length

  // ---- the toast, up top where it never covers the E prompt ----
  const toast = document.createElement('div')
  toast.id = 'stamped'
  toast.className = 'glass'
  toast.setAttribute('role', 'status')
  toast.hidden = true
  document.body.append(toast)
  let fade = 0
  const say = text => {
    toast.textContent = text
    toast.hidden = false
    clearTimeout(fade)
    fade = setTimeout(() => {
      toast.hidden = true
    }, 3200)
  }
  const words = (kind, key) => {
    const n = `${store.count(kind)} of ${all[kind].length}`
    if (kind === 'stamp') return `Stamp ${n}: ${lands[key].name}`
    if (kind === 'friend') return `Friend greeted, ${n}: ${friends.find(f => f.slug === key).name}`
    if (kind === 'button') {
      const q = buttons.find(q => q.key === key)
      return q.crew ? `A crew button: ${q.name}` : `Button ${sewn()} of ${ours.length}: ${q.name}`
    }
    return `Prize found, ${n}: ${prizes[+key]}`
  }

  const book = createPassportBook({store, lands, friends, prizes, buttons, ours, sewn, painter, faces, dialog, show, openMap})
  return {
    add(kind, key) {
      key = String(key)
      if (!store.add(kind, key)) return false
      say(words(kind, key))
      if (kind === 'stamp' && store.celebrate()) finale?.()
      store.keep()
      book.refresh()
      return true
    },
    has: store.has,
    count: store.count,
    open: book.open,
  }
}
