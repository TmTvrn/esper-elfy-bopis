// The first morning, and the choices a player makes about how to play.
import {loadSettings} from './settings.mjs'

// Actions the shift's own handler does not know; the day takes them directly.
const TO_DAY = new Set(['scan', 'bell', 'ping', 'sorry'])

export function createTrainingPart(kit) {
  const input = kit.controls.input
  Object.assign(kit.settings, loadSettings())
  input.use(kit.settings)

  return {
    name: 'training',
    begin(day) {
      input.day(true)
      input.on(action => {
        if (TO_DAY.has(action)) day.act(action)
      })
    },
    end() {
      input.day(false)
    },
    prompt: action => input.label(action),
  }
}
