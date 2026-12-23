// What you hear of a shift: the park's own cue where there is one, else the scanner's; and the small sounds of the work itself.
import {cue} from '../sound/index.mjs'

const SCANNER = {scan: 'correct', good: 'complete', bad: 'wrong', warn: 'empty', order: 'arrival', car: 'arrival'}
const CUES = {scan: 'scan', good: 'done', bad: 'wrong', warn: 'wrong', order: 'order', car: 'bell'}
const WORKING = {mop: 'mop', wind: 'wind', bin: 'bin'}
// in a day at work the day's own sound part speaks instead, and hands itself in here
let dayVoice = null
export const setDayVoice = fn => {
  dayVoice = fn
}

/** audio: the scanner's sounds; feel: work-sounds.mjs. */
export function createShiftSounds({audio, feel}) {
  let doing = null,
    taped = 0 // taped: 1 once the tape is on, 2 with the label
  function say(tone, text) {
    if (audio.muted) return
    const name = /^In tote/.test(text) ? 'tote' : /late$/.test(text) ? 'late' : CUES[tone]
    if (!cue(name)) audio.play(SCANNER[tone])
  }
  return {
    /** Something happened: how it was said, and the words. */
    event(e) {
      if (dayVoice) {
        if (!audio.muted) dayVoice(e)
        return
      }
      if (e.tone === 'morning' && !audio.muted) cue('bell')
      if (e.tone === 'beep') say('scan', '')
      else if (e.tone === 'tap' && !e.text) feel.tap()
      if (SCANNER[e.tone]) say(e.tone, e.text)
    },
    /** Mopping, winding and bagging sound for as long as they start anew. */
    work(shift) {
      if (shift.busy === doing) return
      doing = shift.busy
      const k = doing && (/^Mop/.test(doing.label) ? 'mop' : /bag|Compact/.test(doing.label) ? 'bin' : WORKING[shift.job?.task?.site?.word])
      if (k && !audio.muted) cue(k)
    },
    /** Tape and label, in time with the packing seen on the bench. */
    pack(shift, stage) {
      const at = stage.packed
      if (shift.toy?.kind !== 'pack') {
        taped = 0
        stage.nothingPacked()
        return
      }
      if (at > 0.58 && !taped) {
        taped = 1
        feel.tape()
      }
      if (at > 0.86 && taped === 1) {
        taped = 2
        feel.label()
      }
    },
    toggleMute() {
      audio.muted = !audio.muted
      audio.setMuted(audio.muted)
      feel.muted = audio.muted
      return audio.muted
    },
  }
}
