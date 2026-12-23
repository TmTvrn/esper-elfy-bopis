// The shopping spree as rules. ownsScreen: it draws its own screen, so the shift's HUD and stage stay out of it.
import {Day} from '../day/day.mjs'

export class Spree extends Day {
  constructor(world, options = {}) {
    super(world, {...options, clockIn: false})
    this.options.mode = 'spree'
    this.ownsScreen = true
  }
  // A spree has no orders, shifts or jobs.
  schedule() {
    this.agenda = []
    this.waves = []
  }
  think() {}
  guide() {
    return {idle: true, path: null}
  }
}
