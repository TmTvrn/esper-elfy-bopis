// The first morning, and the choices a player makes about how to play.
import {loadSettings, saveSettings} from './settings.mjs'
import {LESSONS, createLessons} from './lessons.mjs'
import {createObserver} from './observe.mjs'
import {createLessonCard} from './lesson-card.mjs'
import {createPauseScreen} from './pause-screen.mjs'
import {createThumbs} from './thumbs.mjs'
import {createFloorLine} from './floor-line.mjs'
import {addStyle} from './style.mjs'

const LEARNED = 'park.day.lessons'
// Actions the shift's own handler does not know; the day takes them directly.
const TO_DAY = new Set(['scan', 'bell', 'ping', 'sorry'])
const STANDING = 1.62

const readLearned = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(LEARNED))
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}
const keepLearned = ids => {
  try {
    localStorage.setItem(LEARNED, JSON.stringify(ids))
  } catch {
    // Storage is optional: the lessons are then given again next time.
  }
}

export function createTrainingPart(kit) {
  const input = kit.controls.input,
    settings = Object.assign(kit.settings, loadSettings()),
    standing = kit.eyeHeight || STANDING
  input.use(settings)
  kit.eyeHeight = settings.seated ? Math.min(1.05, standing) : standing
  let day = null,
    card = null,
    lessons = null,
    observer = null,
    pause = null,
    thumbs = null,
    line = null,
    hudPause = null,
    note = null,
    noteTimer = 0,
    look = 0

  /** A few words at the top that go away by themselves. */
  function say(text, seconds = 4) {
    note.textContent = text
    note.hidden = false
    clearTimeout(noteTimer)
    noteTimer = setTimeout(() => (note.hidden = true), seconds * 1000)
  }
  const tellRules = () => day.act('settings', {relaxed: settings.relaxed, pace: settings.pace, assist: settings.assist})
  function lens() {
    kit.cam.fov = innerWidth < innerHeight ? Math.max(settings.fov, 82) : settings.fov
    kit.cam.updateProjectionMatrix()
  }
  function changed(id) {
    saveSettings(settings)
    if (id === 'keys') input.rekey()
    if (id === 'fov') lens()
    if (id === 'seated') kit.eyeHeight = settings.seated ? Math.min(1.05, standing) : standing
    if (id === 'relaxed' || id === 'pace' || id === 'assist') tellRules()
    thumbs?.wear()
    card?.refresh()
  }
  function action(a) {
    if (pause.open) {
      if (a !== 'pause') return false
      pause.carryOn()
      return true
    }
    if (TO_DAY.has(a)) day.act(a)
    return false
  }
  function device(what) {
    card?.refresh()
    if (what !== 'unplugged') return
    if (pause.open) return
    input.fire('pause') // stops the clock, and the shift puts up the pause card
    pause.show('The gamepad came unplugged. Nothing moved without you.')
  }
  const turned = () => {
    lens()
    if (kit.touch && innerWidth < innerHeight) say('Sideways works best, if you can.')
  }

  return {
    name: 'training',
    begin(d) {
      day = d
      addStyle()
      note = document.createElement('div')
      note.className = 'tr tr-note'
      note.setAttribute('role', 'status')
      note.hidden = true
      document.body.append(note)
      input.day(true)
      input.on(action)
      input.watch(device)
      const monday = (day.view().week?.day ?? 1) === 1
      card = createLessonCard({settings, still: kit.still, label: a => input.label(a)})
      lessons = createLessons({learned: monday ? readLearned() : LESSONS.map(l => l.id), keep: keepLearned, show: card.show})
      observer = createObserver()
      pause = createPauseScreen({
        hud: kit.hud,
        input,
        settings,
        still: kit.still,
        changed,
        lessons: () => (lessons.finished ? null : lessons),
      })
      thumbs = createThumbs({input, settings, still: kit.still})
      thumbs.wear()
      line = createFloorLine(kit.scene, kit.world)
      kit.hud.root.classList.add('tr-day')
      hudPause = kit.hud.pause
      kit.hud.pause = text => {
        thumbs.frame(false, false)
        card.show(null)
        pause.show(text)
      }
      addEventListener('resize', turned)
      turned()
      tellRules()
    },
    frame(d, eye, dt, now) {
      pause.close() // frames only come while the day runs
      if (kit.eyeHeight < standing) kit.cam.position.y -= standing - kit.eyeHeight
      thumbs.frame(!!day.me.ride?.on, true)
      line.frame(day, now, settings.relaxed)
      // The facts are read a few times a second; a lesson does not need more.
      look += dt
      if (look < 0.2 || lessons.finished) return
      const facts = observer.see(day, look)
      lessons.update(facts, look)
      look = 0
    },
    event(e) {
      if (!observer) return
      observer.event(e)
      if (!lessons.finished) lessons.event({}, e)
      if (e.kind === 'dayOver') {
        card.show(null)
        thumbs.frame(false, false)
        line.frame(day, 0, false)
      }
    },
    end() {
      removeEventListener('resize', turned)
      clearTimeout(noteTimer)
      pause?.close()
      if (hudPause) kit.hud.pause = hudPause
      kit.hud.root.classList.remove('tr-day')
      card?.remove()
      thumbs?.remove()
      line?.remove()
      note?.remove()
      input.day(false)
    },
    /** The key or button for an action, on whatever was last touched. */
    prompt: a => input.label(a),
  }
}
