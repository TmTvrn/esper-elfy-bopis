// The lessons against the real rules: a worker plays Monday and the cards are written down as they come and go.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {world} from '../../sim/test/load.mjs'
import {Day} from '../../day/day.mjs'
import {playDay} from '../../day/bot.mjs'
import {createLessons} from '../lessons.mjs'
import {createObserver} from '../observe.mjs'

test('a new hand is taught the job during Monday morning, one card at a time', () => {
  const day = new Day(world(), {seed: 3, weekday: 0}),
    observer = createObserver(),
    shown = [],
    learned = new Map()
  let since = 0,
    seen = 0
  const lessons = createLessons({
    keep: ids => ids.forEach(id => learned.has(id) || learned.set(id, day.t)),
    show: (l, done) => l && !done && shown.push(l.id),
  })
  playDay(day, 'careful', {
    each() {
      for (; seen < day.events.length; seen++) {
        observer.event(day.events[seen])
        lessons.event({}, day.events[seen])
      }
      seen = 0
      if ((since += 1 / 60) < 0.2) return
      lessons.update(observer.see(day, since), since)
      since = 0
    },
  })
  console.log('shown', shown.join(' '), '| learned', [...learned].map(([id, t]) => `${id}@${Math.round(t)}`).join(' '))
  for (const id of new Set(shown)) assert.ok(shown.filter(x => x === id).length <= 3, `${id} nags`)
  // Whatever the worker does before being asked is learned and never shown; a runner takes Monday's first cars.
  for (const id of ['cuff', 'order', 'cart', 'take']) assert.ok(shown.includes(id), `${id} was never shown`)
  for (const id of ['cuff', 'order', 'cart', 'take', 'tote', 'car']) assert.ok(learned.has(id), `${id} was never done`)
})
