// The first morning, and the choices a player makes about how to play.
import {saveSettings} from './settings.mjs'
import {createLessons} from './lessons.mjs'
import {askForTips, keepLearned, learnedToday} from './learned.mjs'
import {createObserver} from './observe.mjs'
import {createLessonCard} from './lesson-card.mjs'
import {createPauseScreen} from './pause-screen.mjs'
import {createThumbs} from './thumbs.mjs'
import {addStyle} from './style.mjs'
import {place, pod} from '../wrist/kit.mjs'

// Actions the shift's own handler does not know; the day takes them directly.
const TO_DAY = new Set(['scan', 'bell', 'ping', 'sorry'])
const STANDING = 1.62

export function createTrainingPart(kit) {
  const input = kit.controls.input,
    settings = kit.settings, // one live object for the whole visit; a relaxed day's line on the floor is the rules' own
    standing = kit.eyeHeight || STANDING
  input.use(settings)
  // No camera motion is reduced motion for every part, and this one is made first.
  kit.still ||= settings.motion === 'none'
  kit.eyeHeight = settings.seated ? Math.min(1.05, standing) : standing
  let day = null,
    card = null,
    lessons = null,
    observer = null,
    pause = null,
    thumbs = null,
    hudPause = null,
    note = null,
    leaveNote = null,
    noteTimer = 0,
    look = 0,
    waiting = false,
    ran = -1e9 // when the day last ran a frame

  /** A few words at the top that go away by themselves. */
  function say(text, seconds = 4) {
    note.lastChild.textContent = text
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
    card?.refresh()
  }
  function action(a) {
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
  /** Nobody looks: a covered window, another app, a locked phone. The day waits, whatever it is played with. */
  function away() {
    // Frames only come while the day runs; a scene that holds the clock itself needs no pause.
    if (!document.hidden || performance.now() - ran > 1000) return
    if (!pause.open) input.fire('pause')
    pause.show('Welcome back. Nothing moved without you.')
  }
  const startLessons = learned => (lessons = createLessons({learned, keep: keepLearned, show: card.show}))
  const turned = () => {
    lens()
    if (kit.touch && innerWidth < innerHeight) say('Sideways works best, if you can.')
  }

  return {
    name: 'training',
    begin(d) {
      day = d
      addStyle()
      note = pod('', {cls: 'tr-note', lift: 2})
      note.setAttribute('role', 'status')
      note.append(document.createElement('span'))
      note.hidden = true
      leaveNote = place('banner', note)
      input.day(true)
      input.on(action)
      input.watch(device)
      const monday = (day.view().week?.day ?? 1) === 1
      card = createLessonCard({label: a => input.label(a), face: id => kit.parts.crew?.portrait?.(id)})
      startLessons(learnedToday(monday))
      observer = createObserver()
      pause = createPauseScreen({
        input,
        settings,
        action(how) {
          if (how === 'restart') day.forget?.()
          kit.action(how)
        },
        kept: () => day.kept,
        changed,
        lessons: () => (lessons.finished ? null : lessons),
        tips() {
          askForTips()
          startLessons([])
        },
      })
      thumbs = createThumbs({input})
      kit.hud.root.classList.add('tr-day')
      hudPause = kit.hud.pause
      kit.hud.pause = text => {
        thumbs.frame(false, false)
        card.show(null)
        pause.show(text)
      }
      addEventListener('resize', turned)
      document.addEventListener('visibilitychange', away)
      turned()
      tellRules()
    },
    frame(d, eye, dt) {
      ran = performance.now()
      pause.close() // frames only come while the day runs
      if (kit.eyeHeight < standing) kit.cam.position.y -= standing - kit.eyeHeight
      thumbs.frame(!!day.me.ride?.on, !kit.parts.wrist?.up, waiting)
      // The facts are read a few times a second; the thumbs and a lesson do not need more.
      look += dt
      if (look < 0.2) return
      waiting = day.sorries > 0 && !!day.view().orders?.some(o => o.car && !o.car.who)
      if (lessons.finished) return void (look = 0)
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
      }
    },
    end() {
      removeEventListener('resize', turned)
      document.removeEventListener('visibilitychange', away)
      clearTimeout(noteTimer)
      pause?.close()
      if (hudPause) kit.hud.pause = hudPause
      kit.hud.root.classList.remove('tr-day')
      card?.remove()
      thumbs?.remove()
      leaveNote?.()
      input.day(false)
    },
    /** The key or button for an action, on whatever was last touched. */
    prompt: a => input.label(a),
  }
}
