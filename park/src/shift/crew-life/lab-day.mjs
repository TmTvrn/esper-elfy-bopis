// A scripted day for the lab: enough of a kit, a world and a day to play the roster, an ambulance and the office.
import {createClockIn} from './clockin.mjs'
import {createOfficeScreen} from './office/index.mjs'
import {createIncidents} from './incident/index.mjs'
import {createCrew} from './at-work.mjs'
import {createTalk} from './bubbles.mjs'

export function fakeDay({scene, cam, renderer, draw}) {
  // open floor everywhere
  const nav = {
      stand: (x, z) => [x, z],
      field: s => ({to: [s[0][0], s[0][1]]}),
      trace: (F, x, z) => [[x, z], F.to],
      at: () => 0,
      clear: [1],
    },
    world = {levels: {0: 0}, nav: {0: nav}},
    kit = {scene, cam, renderer, world, draw, still: false, parts: {}, rest: () => () => {}, action: () => {}},
    talk = createTalk(cam, null),
    crew = createCrew({scene, world, still: false, talk})
  const view = {week: {day: 2, name: 'Tuesday'}, crew: ['pim', 'gutter', 'ottaline', 'desk'].map(id => ({id, here: true}))}
  const summary = {
    name: 'Tuesday',
    score: 46,
    onTime: 5,
    late: 2,
    lost: 1,
    wrong: 1,
    bills: [
      {what: 'person', name: 'Tumbo', cost: 60, incident: 1},
      {what: 'display', name: 'Ball pyramid', cost: 25},
      {what: 'display', name: 'Ball pyramid', cost: 25},
      {what: 'shelf', name: 'Plush shelf', cost: 40},
      {what: 'cart', name: 'Front wheel', cost: 15},
    ],
    bill: 165,
    incidents: [{id: 1, name: 'Tumbo', bill: 60}],
    writeUp: {step: 2, name: 'written', why: 'An incident on the floor'},
    letGo: false,
  }
  const day = {
    phaseId: 'clockin',
    options: {seed: 4},
    me: {l: '0', x: 0, z: -4, yaw: 0},
    cart: {l: '0', x: 0, z: 0, yaw: 0},
    standing: [],
    view: () => view,
    summary: () => summary,
    act(name, v) {
      if (name === 'excuse') {
        const i = summary.incidents.find(i => i.id === v.id)
        i.bill = Math.round(i.bill * v.delta)
        summary.bills[0].cost = i.bill
        summary.bill = summary.bills.reduce((n, b) => n + b.cost, 0)
      }
    },
  }
  crew.begin(day)
  return {
    kit,
    day,
    crew,
    talk,
    clockIn: createClockIn({kit, crew}),
    office: createOfficeScreen({kit}),
    incidents: createIncidents({scene, world, still: false, crew, sound: null}),
    summary,
  }
}
